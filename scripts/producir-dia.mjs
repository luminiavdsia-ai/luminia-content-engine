// Producción de un día completo: una web nueva y sus dos vídeos (franja A y B), publicados en las tres redes.
//   node scripts/producir-dia.mjs <AAAA-MM-DD> [--hasta <paso>] [--sin-publicar]
// Pasos (cada uno guarda su estado en data/produccion/<dia>/estado.json y se salta si ya está hecho):
//   eleccion → musica → web → critica → planes → guion → fotos → revision → render → publicar → registro
// Lo creativo lo hacen los agentes de .claude/agents con `claude -p --agent`; lo demás, scripts.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, leerEnv } from './lib/env.mjs';
import * as tg from './lib/telegram.mjs';
import { latido, PASO_ACTOR } from './lib/planeta.mjs';

const args = process.argv.slice(2);
const dia = args[0];
if (!/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '')) { console.error('Uso: node scripts/producir-dia.mjs <AAAA-MM-DD> [--hasta <paso>] [--sin-publicar]'); process.exit(1); }
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args[i + 1]; };
const hasta = opt('--hasta');
const DIR = join(RAIZ, 'data', 'produccion', dia);
mkdirSync(DIR, { recursive: true });
const rutaEstado = join(DIR, 'estado.json');
const estado = existsSync(rutaEstado) ? JSON.parse(readFileSync(rutaEstado, 'utf8')) : { dia, pasos: {}, uso: [] };
const guardar = () => writeFileSync(rutaEstado, JSON.stringify(estado, null, 1) + '\n');
const leer = (r) => JSON.parse(readFileSync(join(RAIZ, r), 'utf8'));
const escribir = (r, d) => writeFileSync(join(RAIZ, r), JSON.stringify(d, null, 1) + '\n');
const node = (...a) => execFileSync(process.execPath, a, { cwd: RAIZ, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64 << 20 }).toString();
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);

// Entorno limpio para el CLI de Claude: solo la sesión de la suscripción (CLAUDE_CODE_OAUTH_TOKEN, de `claude
// setup-token`). Nunca una clave de API de pago ni las variables de otra sesión de Claude que lo lance.
function entornoClaude() {
  const env = leerEnv();
  if (!env.CLAUDE_CODE_OAUTH_TOKEN) throw new Error('Falta CLAUDE_CODE_OAUTH_TOKEN (sesión de la suscripción de Claude)');
  const limpio = {};
  for (const k of ['PATH', 'HOME', 'LANG', 'TMPDIR', 'USER', 'SHELL', 'CI', 'GITHUB_ACTIONS']) if (process.env[k]) limpio[k] = process.env[k];
  return { ...limpio, CLAUDE_CODE_OAUTH_TOKEN: env.CLAUDE_CODE_OAUTH_TOKEN };
}

// Lanza un agente de .claude/agents sin interfaz y registra lo que gasta.
// «resets 5:30pm (UTC)» → segundos hasta esa hora (+3 min); sin hora legible, 60 min. Como mucho 4 h 50 min.
function esperaHastaRenovar(texto) {
  const m = /resets\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(texto);
  if (!m) return 3600;
  let hora = Number(m[1]) % 12 + (/pm/i.test(m[3] ?? '') ? 12 : 0);
  if (!m[3]) hora = Number(m[1]);
  const ahora = new Date();
  const fin = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), ahora.getUTCDate(), hora, Number(m[2] ?? 0)));
  if (fin <= ahora) fin.setUTCDate(fin.getUTCDate() + 1);
  return Math.min(Math.round((fin - ahora) / 1000) + 180, 17400);
}

function agente(nombre, prompt, que = '') {
  log(`agente ${nombre}…`);
  latido({ actor: nombre, tipo: 'empieza', paso: pasoActual, texto: que || `Trabaja en «${pasoActual}»`, dia });
  const lanzar = () => spawnSync('claude', ['-p', prompt, '--agent', nombre, '--output-format', 'json', '--permission-mode', 'acceptEdits', '--allowedTools', 'Bash,Read,Write,Edit,Glob,Grep'], {
    cwd: RAIZ, encoding: 'utf8', timeout: 90 * 60 * 1000, maxBuffer: 64 << 20, env: entornoClaude(),
  });
  let r = lanzar();
  let res = {};
  try { res = JSON.parse(r.stdout); } catch { /* salida no JSON */ }
  // Límite de uso de la suscripción (pasó el 16-12): esperar a que se renueve y seguir, en vez de perder el día.
  for (let intento = 0; intento < 2 && /hit your .*limit|usage limit|rate limit/i.test(`${res.result ?? ''} ${r.stderr ?? ''} ${r.stdout ?? ''}`); intento++) {
    const espera = esperaHastaRenovar(`${res.result ?? ''} ${r.stderr ?? ''}`);
    log(`límite de uso de Claude: espero ${Math.round(espera / 60)} min y sigo`);
    latido({ actor: nombre, tipo: 'nota', paso: pasoActual, texto: `Límite de uso: espera ${Math.round(espera / 60)} min`, dia });
    // En GitHub cada minuto de espera cuenta en la cuota del mes (se agotó el 19-12): allí no se espera,
    // se sale y el siguiente intento programado reanuda desde este paso.
    if (process.env.GITHUB_ACTIONS) throw new Error(`Límite de uso de Claude; se reanuda en el siguiente intento (renueva en ${Math.round(espera / 60)} min)`);
    spawnSync('sleep', [String(espera)]);
    r = lanzar(); res = {};
    try { res = JSON.parse(r.stdout); } catch { /* salida no JSON */ }
  }
  estado.uso.push({ agente: nombre, cuando: new Date().toISOString(), turnos: res.num_turns, coste_usd: res.total_cost_usd, entrada: res.usage?.input_tokens, salida: res.usage?.output_tokens, cache: res.usage?.cache_read_input_tokens, error: r.status !== 0 ? (r.stderr || '').slice(-400) : undefined });
  guardar();
  if (r.status !== 0 || res.is_error) {
    latido({ actor: nombre, tipo: 'falla', paso: pasoActual, texto: (res.result || r.stderr || 'sin salida').slice(-200), dia });
    throw new Error(`El agente ${nombre} falló: ${(res.result || r.stderr || '').slice(-300)}`);
  }
  latido({ actor: nombre, tipo: 'termina', paso: pasoActual, texto: String(res.result ?? '').trim().split('\n').slice(0, 3).join(' · ').slice(0, 280), dia, turnos: res.num_turns, coste_usd: res.total_cost_usd, tokens: (res.usage?.input_tokens ?? 0) + (res.usage?.output_tokens ?? 0) });
  return res.result ?? '';
}

let pasoActual = '';
async function paso(nombre, fn, que = '') {
  if (estado.pasos[nombre]?.hecho) { log(`${nombre}: ya hecho`); return estado.pasos[nombre].dato; }
  log(`— ${nombre}`);
  pasoActual = nombre;
  latido({ actor: PASO_ACTOR[nombre], tipo: 'empieza', paso: nombre, texto: que || `Empieza «${nombre}»`, dia });
  const dato = await fn();
  estado.pasos[nombre] = { hecho: true, cuando: new Date().toISOString(), dato };
  guardar();
  latido({ actor: PASO_ACTOR[nombre], tipo: 'termina', paso: nombre, texto: `«${nombre}» hecho`, dia });
  if (hasta === nombre) { log(`parado tras ${nombre} (--hasta)`); process.exit(0); }
  return dato;
}

if (estado.pasos.registro?.hecho) { log(`${dia}: producción ya completa`); process.exit(0); }

try {
  // 1 · qué toca hoy
  const el = await paso('eleccion', () => JSON.parse(node('scripts/elegir-dia.mjs', dia)), 'Gira la ruleta: sector, ciudad y estilo del día');
  latido({ actor: 'elector', tipo: 'nota', texto: `Hoy toca ${el.web.sector} en ${el.web.ciudad}, estilo ${el.web.estilo}`, dia });
  const web = el.web;

  // 2 · música con licencia (Mixkit) para cada vídeo
  const traerMusica = (v) => {
    const salida = execFileSync(process.execPath, ['scripts/sfx.mjs', 'music', v.mixkit, '--as', v.mixkit], { cwd: join(RAIZ, 'pelicula'), encoding: 'utf8' });
    mkdirSync(join(RAIZ, 'anuncio', 'music'), { recursive: true });
    copyFileSync(join(RAIZ, 'pelicula', 'public', 'music', `${v.mixkit}.mp3`), join(RAIZ, 'anuncio', 'music', `${v.mixkit}.mp3`));
    return salida;
  };
  const musica = await paso('musica', () => {
    const datos = {};
    for (const v of el.videos) {
      const salida = traerMusica(v);
      const m = /startFrom=\{([\d.]+)\}.*?\(([\d.]+) BPM/s.exec(salida);
      datos[v.franja] = { archivo: `music/${v.mixkit}.mp3`, desde: m ? +m[1] : 0, bpm: m ? Math.round(+m[2]) : 120, mixkit: v.mixkit };
    }
    return datos;
  }, 'Busca música con licencia para los dos vídeos');

  // Al reanudar en otra máquina (GitHub), la música no está en git: se vuelve a descargar.
  for (const v of el.videos) if (!existsSync(join(RAIZ, 'anuncio', 'music', `${v.mixkit}.mp3`))) { log(`descargando de nuevo ${v.mixkit}`); traerMusica(v); }

  // 3 · la web
  await paso('web', () => {
    mkdirSync(join(RAIZ, web.carpeta), { recursive: true });
    const huellas = leer('data/registro-diseños.json').slice(-6).map((d) => `${d.nombre}: ${d.estructura}, ${d.paleta?.familia}, ${d.tipografias?.titulos}, hero ${d.hero?.slice?.(0, 60) ?? ''}`);
    escribir(`${web.carpeta}/brief.json`, {
      id: web.id, carpeta: web.carpeta, sector: web.sector, ciudad: web.ciudad,
      negocio: { nombre: 'elige tú un nombre corto y propio (ficticio, que no exista como marca)', ciudad: web.ciudad, propuesta: `Un negocio de ${web.sector.toLowerCase()} en ${web.ciudad} con un servicio diferencial concreto que tú defines y que la web hace evidente.` },
      estilo: `${web.estilo} (references/estilos-web-avanzados.md)`,
      formatos_video: el.videos.map((v) => v.formato),
      momentos_video: ['un momento «guau» en el hero que se vea al hacer scroll', 'la acción principal del negocio (reservar, pedir, llamar) en móvil con botones reales', el.videos.some((v) => v.formato === 'errores') ? 'tres decisiones de diseño que corrigen errores típicos de las webs del sector' : 'un detalle de diseño que vende, que se pueda enseñar en primer plano'],
      huellas_recientes: huellas,
      nota: 'Web de demostración para los vídeos de Luminia: carísima, futurista y de estudio premiado, nada que parezca hecho con IA. Respeta el modo grabación (sin Lenis si navigator.webdriver). Escenas WebGL: que funcionen grabadas a escala 1,5.',
    });
    agente('disenador-web', `Brief: ${web.carpeta}/brief.json (léelo entero). Construye la web en ${web.carpeta} con tu proceso completo, incluido el paso 1 (estilo y técnicas de scroll). Antes de entregar, grábala de arriba abajo con scripts/grabar-web.mjs (escritorio, escala 1, 30 fps) y revisa una hoja de fotogramas. Registra la huella con node scripts/variedad.mjs registrar. Responde con 3 líneas.`, `Construye la web de ${web.sector} en ${web.ciudad} (${web.estilo})`);
    return { carpeta: web.carpeta };
  });

  // 4 · crítica (dos rondas como máximo)
  await paso('critica', () => {
    for (let ronda = 1; ronda <= 2; ronda++) {
      agente('critico-diseno', `Revisa la web ${web.carpeta} (brief en ${web.carpeta}/brief.json), ronda ${ronda}. Incluye el criterio «nivel premium en movimiento». Escribe ${web.carpeta}/critica-ronda-${ronda}.json con aprobada (true/false), media, puntuaciones, veredicto y cambios concretos. Prioriza escribir el informe. Responde con 3 líneas.`, `Revisa la web con lupa, ronda ${ronda}`);
      const c = leer(`${web.carpeta}/critica-ronda-${ronda}.json`);
      latido({ actor: 'critico-diseno', tipo: 'nota', texto: `Ronda ${ronda}: nota media ${c.media} → ${c.aprobada ? 'aprobada' : 'pide cambios'}`, dia, media: c.media });
      if (!c.aprobada && ronda === 2) latido({ actor: 'critico-diseno', tipo: 'recado', texto: `La web ${web.carpeta} no aprueba en la ronda 2 (media ${c.media}). Mira ${web.carpeta}/critica-ronda-2.json y decide si se rehace o se aprueba a mano.`, dia, nivel: 'urgente' });
      if (c.aprobada) return { ronda, media: c.media };
      if (ronda === 2) throw new Error(`La web ${web.carpeta} no aprueba en la ronda 2 (media ${c.media})`);
      agente('disenador-web', `El crítico no aprueba ${web.carpeta} en la ronda 1. Lee ${web.carpeta}/critica-ronda-1.json y aplica los cambios en orden de prioridad sin tocar lo que ya funciona. Comprueba con capturas a 1440 y 390 px y responde con 3 líneas.`, 'Aplica los cambios que pidió el crítico');
    }
  });

  // 5 · planes de vídeo (director) y textos (guionista)
  const ids = el.videos.map((v) => `${v.id}`);
  await paso('planes', () => {
    const encargo = el.videos.map((v) => ({ ...v, plan: `anuncio/planes/${v.id}.json`, musica: musica[v.franja], negocio_web: web.carpeta }));
    writeFileSync(join(DIR, 'encargo-video.json'), JSON.stringify(encargo, null, 1));
    agente('director-video', `Haz los planes de los dos vídeos de hoy a partir de la web aprobada ${web.carpeta}. El encargo está en data/produccion/${dia}/encargo-video.json: formato, tipo de gancho, intensidad, tema, voz (id y nombre), música (archivo, desde, bpm) y la ruta de cada plan. Escribe cada plan en anuncio/planes/<id>.json con el esquema de anuncio/src/formato/tipos.ts (con "tomas" para grabar, sin "fichas"), "webOscura" según la web, "url": "concepto-<nombre>.luminiadesign.com" y etiquetas ["Diseño a medida","Desde 600 € + IVA","Primera llamada gratis"]. Mide la página con Playwright para poner bien los scroll de las tomas. Deja en cada frase "texto" con un borrador y su "tono"; el guionista lo pulirá. Responde con 3 líneas.`, `Hace el storyboard de ${ids.join(' y ')}`);
    for (const id of ids) leer(`anuncio/planes/${id}.json`);
    return { ids };
  });
  await paso('guion', () => {
    agente('guionista', `Pule los textos de los dos planes de hoy. Escribe el gancho del tipo indicado en el encargo (gancho_tipo, gancho_intensidad) con las reglas de .claude/skills/formatos-y-ganchos/SKILL.md: original y vendiendo webs al dueño del negocio, nunca anunciando el negocio ficticio. Planes: ${ids.map((i) => `anuncio/planes/${i}.json`).join(' y ')} (encargo en data/produccion/${dia}/encargo-video.json; si precio_en_voz es true, el cierre dice «Webs desde seiscientos euros más IVA»). En cada frase deja "texto" (lo que dice la voz), "pantalla" (con " \\n " para saltar de línea y el MISMO número de palabras que "texto"), "grad" (índices de palabras con degradado) y "tono" (las preguntas, "pregunta"). Después escribe el pie de cada vídeo en data/cola/${dia}-<franja>.json con {"video": "<id>", "archivo": "anuncio/out/<id>.mp4", "pies": {"instagram", "facebook", "tiktok"}} siguiendo la sección «Pie de publicación» de .claude/skills/cta-luminia/SKILL.md y data/hashtags.json (hashtags populares, 5 como máximo). Responde con 3 líneas.`, 'Escribe la voz, los textos en pantalla y los pies');
    for (const v of el.videos) leer(`data/cola/${dia}-${v.franja}.json`);
    return true;
  });

  // 6 · render 1080p60, informe técnico, fotogramas del vídeo real y revisión final.
  //     Si el revisor veta, el director aplica sus arreglos y se renderiza y revisa una vez más.
  const revisar = (id, intento) => {
    latido({ actor: 'render', tipo: 'nota', texto: `Funde ${id} a 1080p60 y saca su informe técnico`, dia });
    node('anuncio/scripts/producir.mjs', `planes/${id}.json`, '--render');
    const franja = id.slice(-1);
    agente('revisor-final', `Revisa el vídeo ${id} (intento ${intento}). Tienes: el informe técnico en anuncio/out/${id}-informe.json (duración, formato, negros, volumen, cierre, voz completa), 8 fotogramas del vídeo renderizado en anuncio/out/${id}-fotos/ (el último es el cierre, con la URL luminiadesign.com en el botón), el plan en anuncio/planes/${id}.json y los pies de cada red en data/cola/${dia}-${franja}.json. La web de los vídeos de hoy es ${web.carpeta} (concepto ficticio; la variedad ya la comprobó scripts/variedad.mjs al registrarla). La URL basta con que esté escrita en el botón del cierre; en voz se dice «Escríbenos web». Escribe anuncio/out/${id}-revision.json con {"publicar": true|false, "motivos": [...], "arreglos": [...]} (veta solo por problemas reales que vea un espectador o que incumplan la checklist) y responde con 3 líneas.`, `Revisa ${id} antes de publicar`);
    return JSON.parse(readFileSync(join(RAIZ, 'anuncio', 'out', `${id}-revision.json`), 'utf8'));
  };
  await paso('revision', async () => {
    const r = {};
    for (const id of ids) {
      r[id] = revisar(id, 1);
      if (r[id].publicar === false) {
        latido({ actor: 'director-video', tipo: 'nota', texto: `Arregla ${id} con lo que pide el revisor`, dia });
        agente('director-video', `El revisor final ha vetado el vídeo ${id}. Lee anuncio/out/${id}-revision.json y corrige el plan anuncio/planes/${id}.json aplicando sus arreglos (si hace falta otra toma, cámbiala en "tomas" y borra el clip viejo de anuncio/public/ para que se grabe de nuevo). Si un arreglo afecta al texto, ajusta también "texto" y "pantalla" (mismo número de palabras). No toques la web. Responde con 3 líneas.`, `Corrige ${id}`);
        r[id] = revisar(id, 2);
      }
      // Cada vídeo llega a Telegram en cuanto está aprobado (Luminia, 16-12-2026), sin esperar al final del día.
      const mp4 = join(RAIZ, 'anuncio', 'out', `${id}.mp4`);
      if (r[id].publicar !== false && existsSync(mp4)) await tg.video(mp4, `🎬 <b>${tg.escapar(id)}</b> listo y aprobado · ${tg.escapar(web.sector)} en ${tg.escapar(web.ciudad)}`).catch((e) => log(`Telegram: ${e.message}`));
      latido({ actor: 'revisor-final', tipo: r[id].publicar === false ? 'recado' : 'nota', texto: r[id].publicar === false ? `He vetado ${id} dos veces: ${(r[id].motivos ?? []).join('; ').slice(0, 300)}` : `${id}: aprobado para publicar`, dia });
    }
    const vetados = ids.filter((id) => r[id].publicar === false);
    if (vetados.length === ids.length) throw new Error(`El revisor vetó los dos vídeos dos veces. Motivos: ${vetados.map((id) => `${id}: ${(r[id].motivos ?? []).join('; ')}`).join(' | ').slice(0, 600)}`);
    return r;
  }, 'Renderiza y revisa los dos vídeos antes de publicar');
  await paso('render', () => true, 'Render hecho en la revisión');

  // 8 · publicar (Instagram y TikTok por Buffer, Facebook por la API de Meta; todo queda programado en origen)
  if (!args.includes('--sin-publicar')) {
    await paso('publicar', () => {
      const r = {};
      for (const v of el.videos) {
        if (estado.pasos.revision.dato[v.id]?.publicar === false) { r[v.franja] = 'vetado por el revisor'; continue; }
        const s = spawnSync(process.execPath, ['scripts/publicar.mjs', dia, v.franja], { cwd: RAIZ, encoding: 'utf8' });
        r[v.franja] = s.status === 0 ? 'programado' : `error: ${(s.stderr || '').slice(-200)}`;
        if (s.status === 0) latido({ actor: 'cartero', tipo: 'nota', texto: `Franja ${v.franja} programada en las redes`, dia, cohete: true });
        else latido({ actor: 'cartero', tipo: 'recado', texto: `No he podido programar la franja ${v.franja}: ${(s.stderr || '').slice(-220)}`, dia, nivel: 'urgente' });
      }
      return r;
    }, 'Lleva los vídeos a Instagram, TikTok y Facebook');
  }

  // 9 · registros para medir
  await paso('registro', () => {
    const ex = leer('data/experimentos-video.json');
    for (const v of el.videos) {
      const plan = leer(`anuncio/planes/${v.id}.json`);
      ex.videos = ex.videos.filter((x) => x.id !== v.id);
      ex.videos.push({ id: v.id, estado: 'publicado', publicado: dia, franja: v.franja, metricas: null, formato: v.formato, negocio: plan.negocio, gancho_tipo: v.gancho_tipo, gancho: plan.planos[0]?.frase?.texto, intensidad: v.intensidad, tema: v.tema, voz: v.voz.nombre, musica: v.mixkit, mixkit: v.mixkit, bpm: musica[v.franja].bpm, duracion: null, precio_en_voz: v.precio_en_voz, web_estilo: web.estilo });
    }
    escribir('data/experimentos-video.json', ex);
    const h = existsSync(join(RAIZ, 'data/produccion/historial.json')) ? leer('data/produccion/historial.json') : [];
    h.push({ dia, sector: web.sector_id, grupo: web.grupo, ciudad: web.ciudad, estilo: web.estilo, web: web.carpeta });
    escribir('data/produccion/historial.json', h);
    return true;
  }, 'Apunta el día en los registros');
  latido({ actor: 'archivera', tipo: 'dia-completo', texto: `Producción del ${dia} completa`, dia });

  const p = estado.pasos.publicar?.dato ?? {};
  await tg.mensaje([`✅ <b>Producción del ${dia}</b>`, `Web: ${tg.escapar(web.sector)} en ${tg.escapar(web.ciudad)} · ${tg.escapar(web.estilo)}`, ...el.videos.map((v) => `• Franja ${v.franja}: ${v.formato}, ${v.intensidad}, ${v.voz.nombre} → ${p[v.franja] ?? 'sin publicar'}`)].join('\n'));
  // los vídeos ya se enviaron uno a uno al aprobarse
} catch (e) {
  console.error(e);
  latido({ actor: PASO_ACTOR[pasoActual] ?? 'vigia', tipo: 'recado', texto: `Me he parado en «${pasoActual || 'inicio'}»: ${String(e.message).slice(0, 260)}. Se reanuda desde aquí en el siguiente intento.`, dia, nivel: 'urgente' });
  await tg.mensaje(`❌ <b>Producción del ${dia} parada</b>\n${tg.escapar(e.message).slice(0, 800)}\nSe reanuda desde ese paso en la siguiente ejecución.`).catch(() => {});
  process.exit(1);
}
