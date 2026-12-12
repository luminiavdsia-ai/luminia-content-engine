// Worker de Luminia: recibe webhooks de Meta, sondea las bandejas de respaldo,
// avisa por Telegram y atiende los comandos del panel de control.
import { firmaValida } from './firma.js';
import {
  avisosDesdeWebhook,
  nombreRemitente,
  renovarTokenInstagram,
  sondearFacebook,
  sondearInstagram,
} from './meta.js';
import { AYUDA, comando, enviar, escaparHtml, textoAviso } from './telegram.js';

const DIA = 86_400_000;
const MARGEN_SONDEO = 60_000; // deja 1 min a los webhooks antes de que el sondeo mire
const ESCRIBIR_MARCA_CADA = 3_600_000; // marca de sondeo: como mucho una escritura por hora y red

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/meta/webhook' && request.method === 'GET') return verificarMeta(url, env);
      if (url.pathname === '/meta/webhook' && request.method === 'POST') return await webhookMeta(request, env, ctx);
      if (url.pathname === '/telegram/webhook' && request.method === 'POST') return await webhookTelegram(request, env, ctx);
      if (url.pathname === '/salud') return Response.json({ ok: true, servicio: 'luminia-avisos' });
      return new Response('No encontrado', { status: 404 });
    } catch (e) {
      console.error('Error en fetch', url.pathname, e.message);
      return new Response('Error', { status: 500 });
    }
  },

  async scheduled(evento, env, ctx) {
    ctx.waitUntil(tareasProgramadas(env));
  },
};

// ---------- Meta ----------

function verificarMeta(url, env) {
  const modo = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const reto = url.searchParams.get('hub.challenge');
  if (modo === 'subscribe' && env.META_VERIFY_TOKEN && token === env.META_VERIFY_TOKEN) {
    return new Response(reto ?? '', { status: 200 });
  }
  return new Response('Prohibido', { status: 403 });
}

async function webhookMeta(request, env, ctx) {
  const crudo = await request.arrayBuffer();
  const valida = await firmaValida(
    request.headers.get('x-hub-signature-256'),
    crudo,
    [env.INSTAGRAM_APP_SECRET, env.META_APP_SECRET],
  );
  if (!valida) return new Response('Firma no válida', { status: 401 });

  let cuerpo;
  try {
    cuerpo = JSON.parse(new TextDecoder().decode(crudo));
  } catch {
    return new Response('JSON no válido', { status: 400 });
  }
  const avisos = avisosDesdeWebhook(cuerpo, {
    instagramUserId: env.INSTAGRAM_USER_ID,
    facebookPageId: env.FACEBOOK_PAGE_ID,
    palabrasIntencion: palabras(env),
  });
  // Meta espera un 200 rápido; el aviso se envía en segundo plano.
  ctx.waitUntil(notificar(env, avisos));
  return new Response('EVENT_RECEIVED', { status: 200 });
}

function palabras(env) {
  return String(env.PALABRAS_INTENCION ?? '').split(',').map((p) => p.trim()).filter(Boolean);
}

async function tokenInstagram(env) {
  return (await env.ESTADO.get('ig:token')) ?? env.INSTAGRAM_TOKEN;
}

// Envía cada aviso una sola vez. La clave "visto:" se escribe solo cuando hay un aviso nuevo.
async function notificar(env, avisos) {
  if (!avisos.length) return 0;
  const token = await tokenInstagram(env);
  let enviados = 0;
  for (const aviso of avisos) {
    if (!aviso.id) continue;
    const clave = `visto:${aviso.red}:${aviso.id}`;
    if (await env.ESTADO.get(clave)) continue;
    aviso.remitente = await nombreRemitente(aviso, env, token);
    try {
      await enviar(env, textoAviso(aviso));
      await env.ESTADO.put(clave, '1', { expirationTtl: 7 * 24 * 3600 });
      enviados++;
    } catch (e) {
      console.error('No se pudo avisar por Telegram', e.message);
    }
  }
  return enviados;
}

// ---------- Tareas programadas (cada 5 minutos) ----------

async function tareasProgramadas(env) {
  const ahora = Date.now();
  const tareas = [];
  if (env.INSTAGRAM_USER_ID) tareas.push(sondear(env, 'instagram', ahora));
  if (env.FACEBOOK_PAGE_ID && env.FACEBOOK_PAGE_TOKEN) tareas.push(sondear(env, 'facebook', ahora));
  tareas.push(revisarTokenInstagram(env, ahora));
  // Fase 6: aquí se añade el disparo de las publicaciones de Instagram a su hora.
  await Promise.allSettled(tareas);
}

async function sondear(env, red, ahora) {
  const claveMarca = `sondeo:${red}`;
  const guardada = await env.ESTADO.get(claveMarca, 'json');
  const hasta = ahora - MARGEN_SONDEO;
  if (!guardada) {
    // Primera ejecución: no se avisa del historial antiguo.
    await env.ESTADO.put(claveMarca, JSON.stringify({ hasta, escrita: ahora }));
    return;
  }
  try {
    const token = await tokenInstagram(env);
    const encontrados = red === 'instagram'
      ? await sondearInstagram(env, token, guardada.hasta)
      : await sondearFacebook(env, guardada.hasta);
    const enVentana = encontrados.filter((a) => a.ms <= hasta).sort((a, b) => a.ms - b.ms);
    const enviados = await notificar(env, enVentana);
    if (enviados > 0 || ahora - guardada.escrita > ESCRIBIR_MARCA_CADA) {
      await env.ESTADO.put(claveMarca, JSON.stringify({ hasta, escrita: ahora }));
    }
  } catch (e) {
    await alertarUnaVez(env, `error:sondeo:${red}`, `⚠️ No se pudo consultar la bandeja de ${red}: ${escaparHtml(e.message)}`);
  }
}

async function revisarTokenInstagram(env, ahora) {
  if (!env.INSTAGRAM_TOKEN) return;
  const renovado = Number(await env.ESTADO.get('ig:renovado')) || 0;
  if (ahora - renovado < 7 * DIA) return;
  try {
    const { token, caducaMs } = await renovarTokenInstagram(await tokenInstagram(env));
    await env.ESTADO.put('ig:token', token);
    await env.ESTADO.put('ig:renovado', String(ahora));
    await env.ESTADO.put('ig:caduca', String(caducaMs));
  } catch (e) {
    await alertarUnaVez(env, 'error:token-ig', `⚠️ No se pudo renovar el token de Instagram: ${escaparHtml(e.message)}. Caduca a los 60 días de su última renovación.`);
  }
}

// Evita repetir la misma alerta cada 5 minutos: una cada 6 horas.
async function alertarUnaVez(env, clave, texto) {
  if (await env.ESTADO.get(clave)) return;
  await env.ESTADO.put(clave, '1', { expirationTtl: 6 * 3600 });
  await enviar(env, texto).catch((e) => console.error('Alerta no enviada', e.message));
}

// ---------- Telegram ----------

async function webhookTelegram(request, env, ctx) {
  const secreto = request.headers.get('x-telegram-bot-api-secret-token');
  if (!env.TELEGRAM_WEBHOOK_SECRET || secreto !== env.TELEGRAM_WEBHOOK_SECRET) {
    return new Response('Prohibido', { status: 403 });
  }
  const update = await request.json().catch(() => ({}));
  const msg = update.message;
  // Solo obedece al chat de Luminia; el resto se ignora sin responder.
  if (!msg || String(msg.chat?.id) !== String(env.TELEGRAM_CHAT_ID)) return new Response('ok');
  ctx.waitUntil(atenderComando(env, comando(msg.text)));
  return new Response('ok');
}

async function atenderComando(env, cmd) {
  switch (cmd) {
    case 'start':
    case 'ayuda':
    case 'help':
      return enviar(env, AYUDA);
    case 'estado':
      return enviar(env, await textoEstado(env));
    case 'pausa':
      await env.ESTADO.put('pausa', String(Date.now()));
      return enviar(env, '⏸️ Publicaciones en pausa. Los avisos de mensajes siguen activos. Usa /reanudar para volver.');
    case 'reanudar':
      await env.ESTADO.delete('pausa');
      return enviar(env, '▶️ Publicaciones reanudadas.');
    case 'cola':
    case 'vetar':
    case 'informe':
      return enviar(env, `El comando /${cmd} estará disponible cuando el sistema empiece a producir vídeos (fases 6 y 7).`);
    default:
      return enviar(env, `No conozco ese comando.\n\n${AYUDA}`);
  }
}

async function textoEstado(env) {
  const [pausa, ig, fb, caduca] = await Promise.all([
    env.ESTADO.get('pausa'),
    env.ESTADO.get('sondeo:instagram', 'json'),
    env.ESTADO.get('sondeo:facebook', 'json'),
    env.ESTADO.get('ig:caduca'),
  ]);
  const hace = (ms) => (ms ? `hace ${Math.max(0, Math.round((Date.now() - ms) / 60000))} min` : 'sin datos');
  const fecha = (ms) => new Date(Number(ms)).toLocaleDateString('es-ES', { timeZone: 'Europe/Madrid' });
  return [
    '<b>Estado de Luminia</b>',
    `Publicaciones: ${pausa ? '⏸️ en pausa' : '▶️ activas'}`,
    `Bandeja de Instagram revisada hasta: ${hace(ig?.hasta)}`,
    `Bandeja de Facebook revisada hasta: ${hace(fb?.hasta)}`,
    `Token de Instagram: ${caduca ? `caduca el ${fecha(caduca)}` : 'sin renovar todavía'}`,
    'TikTok: los mensajes se atienden en la app (la API no funciona en el EEE).',
  ].join('\n');
}
