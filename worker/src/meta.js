// Lectura de mensajes y comentarios de Instagram y Facebook (Graph API de Meta).
// Dos vías que acaban en el mismo formato de aviso:
//  1. Webhooks (instantáneos).
//  2. Sondeo de la API de conversaciones cada 5 minutos, de respaldo, porque hay
//     cuentas con acceso estándar que no reciben webhooks de mensajes reales.

const BANDEJA = {
  instagram: 'https://www.instagram.com/direct/inbox/',
  facebook: 'https://business.facebook.com/latest/inbox/all',
};

// Convierte "2026-12-12T18:00:00+0000" en milisegundos.
export function aMs(fecha) {
  if (typeof fecha === 'number') return fecha;
  if (!fecha) return NaN;
  return Date.parse(String(fecha).replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
}

export function tieneIntencion(texto, palabras) {
  if (!texto) return false;
  const t = texto.toLocaleLowerCase('es');
  return palabras.some((p) => p && t.includes(p.toLocaleLowerCase('es')));
}

// Normaliza el cuerpo de un webhook de Meta en una lista de avisos.
// Un aviso: { id, red, tipo: 'mensaje'|'comentario', remitenteId, remitente, texto, enlace, ms }
export function avisosDesdeWebhook(cuerpo, { instagramUserId, facebookPageId, palabrasIntencion = [] }) {
  const avisos = [];
  const red = cuerpo?.object === 'instagram' ? 'instagram' : cuerpo?.object === 'page' ? 'facebook' : null;
  if (!red) return avisos;
  const propio = red === 'instagram' ? String(instagramUserId) : String(facebookPageId);

  for (const entrada of cuerpo.entry ?? []) {
    for (const ev of entrada.messaging ?? []) {
      const m = ev.message;
      if (!m || m.is_echo || m.is_deleted) continue;
      if (String(ev.sender?.id) === propio) continue;
      avisos.push({
        id: m.mid,
        red,
        tipo: 'mensaje',
        remitenteId: String(ev.sender?.id ?? ''),
        remitente: null,
        texto: m.text ?? describirAdjuntos(m.attachments),
        enlace: BANDEJA[red],
        ms: ev.timestamp ?? Date.now(),
      });
    }

    for (const cambio of entrada.changes ?? []) {
      const v = cambio.value ?? {};
      if (red === 'instagram' && cambio.field === 'comments') {
        if (String(v.from?.id) === propio) continue;
        if (!tieneIntencion(v.text, palabrasIntencion)) continue;
        avisos.push({
          id: `c_${v.id}`,
          red,
          tipo: 'comentario',
          remitenteId: String(v.from?.id ?? ''),
          remitente: v.from?.username ? `@${v.from.username}` : null,
          texto: v.text ?? '',
          enlace: 'https://www.instagram.com/',
          ms: Date.now(),
        });
      }
      if (red === 'facebook' && cambio.field === 'feed' && v.item === 'comment' && v.verb === 'add') {
        if (String(v.from?.id) === propio) continue;
        if (!tieneIntencion(v.message, palabrasIntencion)) continue;
        avisos.push({
          id: `c_${v.comment_id}`,
          red,
          tipo: 'comentario',
          remitenteId: String(v.from?.id ?? ''),
          remitente: v.from?.name ?? null,
          texto: v.message ?? '',
          enlace: v.post_id ? `https://www.facebook.com/${v.post_id}` : BANDEJA.facebook,
          ms: (v.created_time ? v.created_time * 1000 : Date.now()),
        });
      }
    }
  }
  return avisos;
}

function describirAdjuntos(adjuntos) {
  if (!adjuntos?.length) return '(mensaje sin texto)';
  const tipos = [...new Set(adjuntos.map((a) => a.type).filter(Boolean))];
  return `(adjunto: ${tipos.join(', ') || 'archivo'})`;
}

async function graph(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'luminia-avisos' } });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok || datos.error) {
    const e = new Error(datos.error?.message ?? `HTTP ${r.status}`);
    e.codigo = datos.error?.code;
    throw e;
  }
  return datos;
}

// Nombre o usuario del remitente; si la API no lo da, se usa un identificador corto.
export async function nombreRemitente(aviso, env, token) {
  if (aviso.remitente) return aviso.remitente;
  const v = env.GRAPH_VERSION;
  try {
    if (aviso.red === 'instagram') {
      const d = await graph(`https://graph.instagram.com/${v}/${aviso.remitenteId}?fields=name,username&access_token=${encodeURIComponent(token)}`);
      return d.username ? `@${d.username}${d.name ? ` (${d.name})` : ''}` : d.name ?? null;
    }
    const d = await graph(`https://graph.facebook.com/${v}/${aviso.remitenteId}?fields=name&access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`);
    return d.name ?? null;
  } catch {
    return null;
  }
}

// Mensajes recibidos en conversaciones actualizadas después de `desdeMs`.
export async function sondearInstagram(env, token, desdeMs) {
  const v = env.GRAPH_VERSION;
  const base = `https://graph.instagram.com/${v}/${env.INSTAGRAM_USER_ID}/conversations`;
  const campos = 'updated_time,messages.limit(5){id,created_time,from,message}';
  const d = await graph(`${base}?platform=instagram&fields=${encodeURIComponent(campos)}&limit=10&access_token=${encodeURIComponent(token)}`);
  const avisos = [];
  for (const conv of d.data ?? []) {
    if (aMs(conv.updated_time) <= desdeMs) continue;
    let mensajes = conv.messages?.data ?? [];
    // Si la API no expande los campos anidados, se piden mensaje a mensaje.
    if (mensajes.length && !mensajes[0].created_time) {
      mensajes = await Promise.all(
        mensajes.slice(0, 5).map((m) => graph(`https://graph.instagram.com/${v}/${m.id}?fields=id,created_time,from,message&access_token=${encodeURIComponent(token)}`).catch(() => null)),
      ).then((xs) => xs.filter(Boolean));
    }
    for (const m of mensajes) {
      if (String(m.from?.id) === String(env.INSTAGRAM_USER_ID)) continue;
      const ms = aMs(m.created_time);
      if (!(ms > desdeMs)) continue;
      avisos.push({
        id: m.id,
        red: 'instagram',
        tipo: 'mensaje',
        remitenteId: String(m.from?.id ?? ''),
        remitente: m.from?.username ? `@${m.from.username}` : null,
        texto: m.message || '(mensaje sin texto)',
        enlace: BANDEJA.instagram,
        ms,
      });
    }
  }
  return avisos;
}

export async function sondearFacebook(env, desdeMs) {
  const v = env.GRAPH_VERSION;
  const campos = 'updated_time,link,messages.limit(5){id,created_time,from,message}';
  const d = await graph(`https://graph.facebook.com/${v}/${env.FACEBOOK_PAGE_ID}/conversations?fields=${encodeURIComponent(campos)}&limit=10&access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`);
  const avisos = [];
  for (const conv of d.data ?? []) {
    if (aMs(conv.updated_time) <= desdeMs) continue;
    for (const m of conv.messages?.data ?? []) {
      if (String(m.from?.id) === String(env.FACEBOOK_PAGE_ID)) continue;
      const ms = aMs(m.created_time);
      if (!(ms > desdeMs)) continue;
      avisos.push({
        id: m.id,
        red: 'facebook',
        tipo: 'mensaje',
        remitenteId: String(m.from?.id ?? ''),
        remitente: m.from?.name ?? null,
        texto: m.message || '(mensaje sin texto)',
        enlace: conv.link ? `https://www.facebook.com${conv.link}` : BANDEJA.facebook,
        ms,
      });
    }
  }
  return avisos;
}

// Renueva el token de larga duración de Instagram (60 días). Debe tener más de 24 h.
export async function renovarTokenInstagram(token) {
  const d = await graph(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
  return { token: d.access_token, caducaMs: Date.now() + (d.expires_in ?? 0) * 1000 };
}
