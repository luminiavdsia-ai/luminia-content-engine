import { afterEach, describe, expect, it, vi } from 'vitest';
import { firmaValida, hmacHex } from '../src/firma.js';
import { aMs, avisosDesdeWebhook, tieneIntencion } from '../src/meta.js';
import { comando, escaparHtml, recortar, textoAviso } from '../src/telegram.js';
import worker from '../src/index.js';

const OPC = { instagramUserId: '111', facebookPageId: '222', palabrasIntencion: ['precio', 'info'] };

describe('firma de Meta', () => {
  it('acepta la firma correcta con cualquiera de los secretos', async () => {
    const cuerpo = '{"object":"instagram","entry":[]}';
    const firma = `sha256=${await hmacHex('secreto-ig', cuerpo)}`;
    expect(await firmaValida(firma, cuerpo, ['secreto-meta', 'secreto-ig'])).toBe(true);
  });
  it('rechaza firmas ausentes o incorrectas', async () => {
    expect(await firmaValida(null, '{}', ['x'])).toBe(false);
    expect(await firmaValida('sha256=00', '{}', ['x'])).toBe(false);
    expect(await firmaValida(`sha256=${await hmacHex('otro', '{}')}`, '{}', ['x'])).toBe(false);
  });
});

describe('avisos desde webhooks', () => {
  it('convierte un mensaje de Instagram e ignora los ecos', () => {
    const avisos = avisosDesdeWebhook({
      object: 'instagram',
      entry: [{ messaging: [
        { sender: { id: '999' }, recipient: { id: '111' }, timestamp: 1, message: { mid: 'm1', text: 'Hola, ¿precio?' } },
        { sender: { id: '111' }, recipient: { id: '999' }, timestamp: 2, message: { mid: 'm2', text: 'eco', is_echo: true } },
      ] }],
    }, OPC);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ id: 'm1', red: 'instagram', tipo: 'mensaje', remitenteId: '999' });
  });
  it('convierte un mensaje de página de Facebook', () => {
    const avisos = avisosDesdeWebhook({
      object: 'page',
      entry: [{ messaging: [{ sender: { id: '555' }, recipient: { id: '222' }, timestamp: 3, message: { mid: 'm_3', attachments: [{ type: 'image' }] } }] }],
    }, OPC);
    expect(avisos[0]).toMatchObject({ id: 'm_3', red: 'facebook', texto: '(adjunto: image)' });
  });
  it('solo avisa de comentarios con intención', () => {
    const cuerpo = (text) => ({ object: 'instagram', entry: [{ changes: [{ field: 'comments', value: { id: 'c9', text, from: { id: '7', username: 'ana' } } }] }] });
    expect(avisosDesdeWebhook(cuerpo('Qué bonito'), OPC)).toHaveLength(0);
    expect(avisosDesdeWebhook(cuerpo('¿Qué PRECIO tiene?'), OPC)[0]).toMatchObject({ id: 'c_c9', remitente: '@ana' });
  });
  it('ignora objetos desconocidos', () => {
    expect(avisosDesdeWebhook({ object: 'whatsapp_business_account' }, OPC)).toEqual([]);
  });
});

describe('utilidades', () => {
  it('lee fechas de Graph API con desfase sin dos puntos', () => {
    expect(aMs('2026-12-12T18:00:00+0000')).toBe(Date.UTC(2026, 11, 12, 18));
  });
  it('detecta intención sin distinguir mayúsculas', () => {
    expect(tieneIntencion('Más INFO por favor', ['info'])).toBe(true);
  });
  it('lee comandos de Telegram', () => {
    expect(comando('/estado')).toBe('estado');
    expect(comando('/Pausa@luminia_bot ahora')).toBe('pausa');
    expect(comando('hola')).toBeNull();
  });
  it('escapa HTML y recorta a 300 caracteres', () => {
    expect(escaparHtml('<b>&')).toBe('&lt;b&gt;&amp;');
    expect(recortar('a'.repeat(400))).toHaveLength(300);
  });
  it('compone el aviso con red, remitente, texto y enlace', () => {
    const t = textoAviso({ red: 'instagram', tipo: 'mensaje', remitente: '@ana', remitenteId: '1', texto: 'Hola <3', enlace: 'https://www.instagram.com/direct/inbox/' });
    expect(t).toContain('Instagram');
    expect(t).toContain('@ana');
    expect(t).toContain('Hola &lt;3');
    expect(t).toContain('href="https://www.instagram.com/direct/inbox/"');
  });
});

// ---------- Integración con KV y fetch simulados ----------

function kvFalso() {
  const m = new Map();
  return {
    m,
    async get(k, tipo) { const v = m.get(k); return v == null ? null : tipo === 'json' ? JSON.parse(v) : v; },
    async put(k, v) { m.set(k, v); },
    async delete(k) { m.delete(k); },
  };
}

function entorno() {
  return {
    ESTADO: kvFalso(),
    GRAPH_VERSION: 'v26.0',
    PALABRAS_INTENCION: 'precio,info',
    META_APP_SECRET: 'sm',
    INSTAGRAM_APP_SECRET: 'si',
    META_VERIFY_TOKEN: 'vt',
    INSTAGRAM_TOKEN: 'tok',
    INSTAGRAM_USER_ID: '111',
    FACEBOOK_PAGE_ID: '222',
    FACEBOOK_PAGE_TOKEN: 'ptok',
    TELEGRAM_BOT_TOKEN: 'bt',
    TELEGRAM_CHAT_ID: '42',
    TELEGRAM_WEBHOOK_SECRET: 'ts',
  };
}

function ctxFalso() {
  const promesas = [];
  return { promesas, waitUntil: (p) => promesas.push(p), terminar: () => Promise.all(promesas) };
}

function fetchSimulado() {
  const enviados = [];
  const f = vi.fn(async (url, init) => {
    const u = String(url);
    if (u.includes('api.telegram.org')) {
      enviados.push(JSON.parse(init.body));
      return new Response('{"ok":true}');
    }
    if (u.includes('graph.instagram.com') && u.includes('fields=name,username')) {
      return Response.json({ username: 'cliente', name: 'Cliente' });
    }
    return Response.json({ data: [] });
  });
  return { f, enviados };
}

afterEach(() => vi.unstubAllGlobals());

describe('Worker', () => {
  it('responde al reto de verificación de Meta solo con el token correcto', async () => {
    const env = entorno();
    const ok = await worker.fetch(new Request('https://w/meta/webhook?hub.mode=subscribe&hub.verify_token=vt&hub.challenge=123'), env, ctxFalso());
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe('123');
    const mal = await worker.fetch(new Request('https://w/meta/webhook?hub.mode=subscribe&hub.verify_token=no&hub.challenge=123'), env, ctxFalso());
    expect(mal.status).toBe(403);
  });

  it('avisa una sola vez aunque Meta repita el webhook', async () => {
    const env = entorno();
    const { f, enviados } = fetchSimulado();
    vi.stubGlobal('fetch', f);
    const cuerpo = JSON.stringify({ object: 'instagram', entry: [{ messaging: [{ sender: { id: '999' }, timestamp: 1, message: { mid: 'mX', text: 'WEB' } }] }] });
    const firma = `sha256=${await hmacHex('si', cuerpo)}`;
    for (let i = 0; i < 2; i++) {
      const ctx = ctxFalso();
      const r = await worker.fetch(new Request('https://w/meta/webhook', { method: 'POST', body: cuerpo, headers: { 'x-hub-signature-256': firma } }), env, ctx);
      expect(r.status).toBe(200);
      await ctx.terminar();
    }
    expect(enviados).toHaveLength(1);
    expect(enviados[0].chat_id).toBe('42');
    expect(enviados[0].text).toContain('@cliente');
  });

  it('rechaza webhooks sin firma válida', async () => {
    const env = entorno();
    const r = await worker.fetch(new Request('https://w/meta/webhook', { method: 'POST', body: '{}', headers: { 'x-hub-signature-256': 'sha256=abc' } }), env, ctxFalso());
    expect(r.status).toBe(401);
  });

  it('ignora comandos de Telegram de otros chats', async () => {
    const env = entorno();
    const { f, enviados } = fetchSimulado();
    vi.stubGlobal('fetch', f);
    const ctx = ctxFalso();
    const peticion = (chat) => new Request('https://w/telegram/webhook', {
      method: 'POST',
      headers: { 'x-telegram-bot-api-secret-token': 'ts', 'content-type': 'application/json' },
      body: JSON.stringify({ message: { chat: { id: chat }, text: '/pausa' } }),
    });
    await worker.fetch(peticion(7), env, ctx);
    await ctx.terminar();
    expect(enviados).toHaveLength(0);
    expect(env.ESTADO.m.has('pausa')).toBe(false);
    await worker.fetch(peticion(42), env, ctx);
    await ctx.terminar();
    expect(env.ESTADO.m.has('pausa')).toBe(true);
    expect(enviados).toHaveLength(1);
  });

  it('el sondeo no avisa del historial en la primera ejecución y sí de lo nuevo después', async () => {
    const env = entorno();
    const enviados = [];
    let conversaciones = [];
    vi.stubGlobal('fetch', vi.fn(async (url, init) => {
      const u = String(url);
      if (u.includes('api.telegram.org')) { enviados.push(JSON.parse(init.body)); return new Response('{}'); }
      if (u.includes('/222/conversations')) return Response.json({ data: conversaciones });
      if (u.includes('refresh_access_token')) return Response.json({ access_token: 'tok2', expires_in: 5184000 });
      return Response.json({ data: [] });
    }));
    const correr = async () => { const ctx = ctxFalso(); await worker.scheduled({}, env, ctx); await ctx.terminar(); };

    const viejo = new Date(Date.now() - 3 * 3600_000).toISOString();
    conversaciones = [{ updated_time: viejo, messages: { data: [{ id: 'm_old', created_time: viejo, from: { id: '9', name: 'Viejo' }, message: 'antiguo' }] } }];
    await correr();
    expect(enviados).toHaveLength(0);

    // Simula que la marca quedó 10 minutos atrás y llega un mensaje nuevo.
    env.ESTADO.m.set('sondeo:facebook', JSON.stringify({ hasta: Date.now() - 600_000, escrita: Date.now() - 600_000 }));
    const nuevo = new Date(Date.now() - 120_000).toISOString();
    conversaciones = [{ updated_time: nuevo, link: '/luminia/inbox/1', messages: { data: [{ id: 'm_new', created_time: nuevo, from: { id: '9', name: 'Marta' }, message: 'Quiero una web' }] } }];
    await correr();
    await correr();
    const deFacebook = enviados.filter((e) => e.text.includes('Facebook'));
    expect(deFacebook).toHaveLength(1);
    expect(deFacebook[0].text).toContain('Marta');
    expect(env.ESTADO.m.get('ig:token')).toBe('tok2');
  });
});
