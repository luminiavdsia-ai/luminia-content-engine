// Bot de Telegram: avisos a Luminia y panel de control por comandos.

const ICONO = { instagram: '📸', facebook: '💬' };
const NOMBRE_RED = { instagram: 'Instagram', facebook: 'Facebook' };

export function escaparHtml(t) {
  return String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function recortar(t, max = 300) {
  const s = String(t ?? '').trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

export function textoAviso(aviso) {
  const quien = aviso.remitente ?? `usuario ${aviso.remitenteId.slice(-6)}`;
  const tipo = aviso.tipo === 'comentario' ? 'Comentario con intención' : 'Mensaje nuevo';
  return [
    `${ICONO[aviso.red] ?? '🔔'} <b>${tipo} · ${NOMBRE_RED[aviso.red] ?? aviso.red}</b>`,
    `De: ${escaparHtml(quien)}`,
    '',
    `«${escaparHtml(recortar(aviso.texto))}»`,
    '',
    `<a href="${escaparHtml(aviso.enlace)}">Abrir bandeja</a>`,
  ].join('\n');
}

export async function enviar(env, texto, opciones = {}) {
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text: texto,
      parse_mode: 'HTML',
      link_preview_options: { is_disabled: true },
      ...opciones,
    }),
  });
  if (!r.ok) throw new Error(`Telegram ${r.status}: ${await r.text()}`);
}

export const AYUDA = [
  '<b>Luminia · panel de control</b>',
  '/estado: cómo está el sistema',
  '/cola: próximos vídeos',
  '/vetar: sustituir el próximo vídeo por uno del colchón',
  '/pausa: detener las publicaciones',
  '/reanudar: volver a publicar',
  '/informe: último informe semanal',
].join('\n');

// Extrae el comando de un mensaje ("/estado@luminia_bot extra" -> "estado").
export function comando(texto) {
  const m = /^\/([a-záéíóúñ]+)(?:@\S+)?/i.exec(String(texto ?? '').trim());
  return m ? m[1].toLowerCase() : null;
}
