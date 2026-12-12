// Verificación de la firma X-Hub-Signature-256 de los webhooks de Meta.
// Meta firma el cuerpo tal como lo envía (bytes crudos) con HMAC-SHA256 y la
// clave secreta de la app. Instagram con inicio de sesión de Instagram firma con
// la clave secreta de la app de Instagram; las páginas, con la de la app de Meta.

const enc = new TextEncoder();

export async function hmacHex(secreto, cuerpo) {
  const clave = await crypto.subtle.importKey(
    'raw',
    enc.encode(secreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const datos = typeof cuerpo === 'string' ? enc.encode(cuerpo) : cuerpo;
  const firma = await crypto.subtle.sign('HMAC', clave, datos);
  return [...new Uint8Array(firma)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Comparación en tiempo constante para no filtrar información por la duración.
export function igualesSeguro(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Devuelve true si la cabecera coincide con alguno de los secretos dados.
export async function firmaValida(cabecera, cuerpo, secretos) {
  if (!cabecera || !cabecera.startsWith('sha256=')) return false;
  const recibida = cabecera.slice('sha256='.length).toLowerCase();
  for (const secreto of secretos.filter(Boolean)) {
    if (igualesSeguro(await hmacHex(secreto, cuerpo), recibida)) return true;
  }
  return false;
}
