// Adaptadores de publicación. Cada uno recibe { archivo, pie, hora (ISO UTC) } y devuelve { id, estado, detalle }.
//   instagram: Instagram API con Unified Login (graph.facebook.com), Reels por subida reanudable. Publica al momento:
//              el Worker lanza el flujo a la hora exacta.
//   facebook:  Reels de la página programados en origen (video_state=SCHEDULED).
//   tiktok:    Buffer (subida directa por tus a uploads.buffer.com y createPost programado).
// Los adaptadores de Meta no se han podido probar en real: la cuenta de desarrollador está bloqueada desde el 14-12-2026.
import { readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import { GRAPH, leerEnv } from './env.mjs';

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function graph(ruta, { method = 'GET', params = {}, token } = {}) {
  const url = new URL(`https://graph.facebook.com/${GRAPH}/${ruta}`);
  const cuerpo = new URLSearchParams({ ...params, access_token: token });
  const r = method === 'GET' ? await fetch(`${url}?${cuerpo}`, { signal: AbortSignal.timeout(60000) }) : await fetch(url, { method, body: cuerpo, signal: AbortSignal.timeout(60000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw new Error(`Meta ${ruta}: ${d.error?.message ?? `HTTP ${r.status}`}`);
  return d;
}

async function subirRupload(url, archivo, token) {
  const datos = readFileSync(archivo);
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `OAuth ${token}`, offset: '0', file_size: String(datos.length) }, body: datos, signal: AbortSignal.timeout(600000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error || d.success === false) throw new Error(`Subida a Meta: ${d.error?.message ?? d.debug_info?.message ?? `HTTP ${r.status}`}`);
  return d;
}

// ——— Instagram ———
export async function instagram({ archivo, pie }) {
  const env = leerEnv();
  const ig = env.INSTAGRAM_USER_ID, token = env.INSTAGRAM_TOKEN;
  const cupo = await graph(`${ig}/content_publishing_limit`, { params: { fields: 'quota_usage,config' }, token });
  const usado = cupo.data?.[0]?.quota_usage ?? 0, total = cupo.data?.[0]?.config?.quota_total ?? 50;
  if (usado >= total) throw new Error(`Instagram: cupo de publicación agotado (${usado}/${total} en 24 h)`);
  const contenedor = await graph(`${ig}/media`, { method: 'POST', params: { media_type: 'REELS', upload_type: 'resumable', caption: pie, share_to_feed: 'true' }, token });
  await subirRupload(contenedor.uri ?? `https://rupload.facebook.com/ig-api-upload/${GRAPH}/${contenedor.id}`, archivo, token);
  for (let i = 0; i < 60; i++) {
    const e = await graph(contenedor.id, { params: { fields: 'status_code,status' }, token });
    if (e.status_code === 'FINISHED') break;
    if (e.status_code === 'ERROR' || e.status_code === 'EXPIRED') throw new Error(`Instagram procesó mal el vídeo: ${e.status}`);
    if (i === 59) throw new Error('Instagram: el vídeo no terminó de procesarse en 10 minutos');
    await espera(10000);
  }
  const pub = await graph(`${ig}/media_publish`, { method: 'POST', params: { creation_id: contenedor.id }, token });
  return { id: pub.id, estado: 'publicado' };
}

// ——— Facebook ———
export async function facebook({ archivo, pie, hora }) {
  const env = leerEnv();
  const pagina = env.FACEBOOK_PAGE_ID, token = env.FACEBOOK_PAGE_TOKEN;
  const inicio = await graph(`${pagina}/video_reels`, { method: 'POST', params: { upload_phase: 'start' }, token });
  await subirRupload(inicio.upload_url ?? `https://rupload.facebook.com/video-upload/${GRAPH}/${inicio.video_id}`, archivo, token);
  // Meta solo programa con al menos 10 minutos de margen; si la hora ya está cerca, publica al momento.
  const cuando = Math.floor(new Date(hora).getTime() / 1000);
  const programar = cuando - Date.now() / 1000 > 15 * 60;
  const fin = await graph(`${pagina}/video_reels`, { method: 'POST', token, params: { upload_phase: 'finish', video_id: inicio.video_id, description: pie, video_state: programar ? 'SCHEDULED' : 'PUBLISHED', ...(programar ? { scheduled_publish_time: String(cuando) } : {}) } });
  if (fin.success === false) throw new Error('Facebook no aceptó el Reel');
  return { id: inicio.video_id, estado: programar ? 'programado' : 'publicado' };
}

// ——— TikTok (Buffer) ———
async function buffer(query, variables, env) {
  const r = await fetch('https://api.buffer.com', { method: 'POST', headers: { Authorization: `Bearer ${env.BUFFER_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(60000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.errors?.length) throw new Error(`Buffer: ${d.errors?.[0]?.message ?? `HTTP ${r.status}`}`);
  return d.data;
}

export async function subirABuffer(archivo, env = leerEnv()) {
  const org = (await buffer('query { account { organizations { id } } }', {}, env)).account.organizations[0].id;
  const tam = statSync(archivo).size;
  if (tam > 95 * 1024 * 1024) throw new Error('Buffer: el vídeo pasa de 95 MB; hay que subirlo por partes (tus PATCH)');
  const meta = `filename ${Buffer.from(basename(archivo)).toString('base64')},organizationId ${Buffer.from(org).toString('base64')}`;
  const r = await fetch('https://uploads.buffer.com/uploads', { method: 'POST', headers: { Authorization: `Bearer ${env.BUFFER_API_KEY}`, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream', 'Upload-Length': String(tam), 'Upload-Metadata': meta }, body: readFileSync(archivo), signal: AbortSignal.timeout(600000) });
  const d = await r.json().catch(() => ({}));
  if (r.status !== 201 || !d.id) throw new Error(`Buffer: subida rechazada (HTTP ${r.status}${d.message ? `: ${d.message}` : ''})`);
  if (d.status === 'failed') throw new Error('Buffer no pudo procesar el vídeo');
  return d.id;
}

// Publicación programada en Buffer para cualquier canal (TikTok, e Instagram desde el 15-12-2026).
async function porBuffer({ archivo, pie, hora, canal, metadata }) {
  const env = leerEnv();
  const channelId = env[canal];
  if (!channelId) throw new Error(`Falta ${canal} en el entorno`);
  const asset = await subirABuffer(archivo, env);
  const d = await buffer(`mutation Crear($input: CreatePostInput!) { createPost(input: $input) { ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`, {
    input: { text: pie, channelId, schedulingType: 'automatic', mode: 'customScheduled', dueAt: new Date(hora).toISOString(), assets: [{ video: { id: asset } }], ...(metadata ? { metadata } : {}) },
  }, env);
  if (!d.createPost?.post) throw new Error(`Buffer: ${d.createPost?.message ?? 'no se creó la publicación'}`);
  return { id: d.createPost.post.id, estado: 'programado', detalle: `Buffer a las ${d.createPost.post.dueAt}` };
}

export const tiktok = (o) => porBuffer({ ...o, canal: 'BUFFER_TIKTOK_CHANNEL_ID' });
// Instagram por Buffer: Reel que también sale en el feed. Se programa en origen, como Facebook, así que no depende
// de un disparo a la hora exacta (la API de Meta no programa Reels de Instagram).
export const instagramBuffer = (o) => porBuffer({ ...o, canal: 'BUFFER_INSTAGRAM_CHANNEL_ID', metadata: { instagram: { type: 'reel', shouldShareToFeed: true } } });

// Cada red usa la vía de config/horarios.json → redes.<red>.via ("meta" o "buffer").
export const ADAPTADORES = { instagram: { meta: instagram, buffer: instagramBuffer }, facebook: { meta: facebook }, tiktok: { buffer: tiktok } };
export const REDES = { instagram, facebook, tiktok };

// Retira una publicación programada (para sustituir un vídeo ya programado).
export async function retirar(red, via, id) {
  const env = leerEnv();
  if (via === 'buffer') {
    const d = await buffer('mutation Borrar($input: DeletePostInput!) { deletePost(input: $input) { __typename } }', { input: { id } }, env);
    return d.deletePost?.__typename;
  }
  if (red === 'facebook') {
    const r = await fetch(`https://graph.facebook.com/${GRAPH}/${id}?access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`, { method: 'DELETE', signal: AbortSignal.timeout(60000) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.error) throw new Error(`Facebook no retiró ${id}: ${d.error?.message ?? `HTTP ${r.status}`}`);
    return 'retirado';
  }
  throw new Error(`No sé retirar de ${red} por ${via} (Instagram por la API de Meta publica al momento)`);
}

// ¿Ya hay algo publicado o programado en esa red cerca de esa hora? (21-12: dos intentos de GitHub publicaron la misma
// franja porque el primero no llegó a guardar el registro). Se mira en la propia red, que es la única fuente fiable.
// Devuelve { id, hora } de lo que haya a menos de `margen` minutos, o null.
export async function yaHay(red, via, hora, margen = 50) {
  const env = leerEnv();
  const t = new Date(hora).getTime();
  const cerca = (h) => h && Math.abs(new Date(h).getTime() - t) <= margen * 60000;
  if (via === 'buffer') {
    const canal = env[red === 'tiktok' ? 'BUFFER_TIKTOK_CHANNEL_ID' : 'BUFFER_INSTAGRAM_CHANNEL_ID'];
    const d = await buffer(`query { posts(first: 40, input: { organizationId: "${env.BUFFER_ORGANIZATION_ID ?? '6b1d92d4ebdeccd10379051b'}", filter: { status: [scheduled, sent, sending] } }) { edges { node { id dueAt channelId } } } }`, {}, env);
    const p = (d.posts?.edges ?? []).map((e) => e.node).find((n) => n.channelId === canal && cerca(n.dueAt));
    return p ? { id: p.id, hora: p.dueAt } : null;
  }
  if (red === 'facebook') {
    const token = env.FACEBOOK_PAGE_TOKEN, pagina = env.FACEBOOK_PAGE_ID;
    const reels = await graph(`${pagina}/video_reels`, { params: { fields: 'id,status', limit: 25 }, token });
    for (const v of reels.data ?? []) {
      const h = v.status?.publishing_phase?.publish_time;
      if (cerca(h)) return { id: v.id, hora: h };
    }
    const prog = await graph(`${pagina}/scheduled_posts`, { params: { fields: 'id,scheduled_publish_time', limit: 25 }, token });
    for (const p of prog.data ?? []) {
      const h = typeof p.scheduled_publish_time === 'number' ? new Date(p.scheduled_publish_time * 1000).toISOString() : p.scheduled_publish_time;
      if (cerca(h)) return { id: p.id, hora: h };
    }
  }
  return null;
}
