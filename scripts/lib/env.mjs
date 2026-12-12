// Lectura y escritura del archivo .env local (nunca se sube a git).
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const RUTA = join(RAIZ, '.env');

export function leerEnv() {
  if (!existsSync(RUTA)) copyFileSync(join(RAIZ, '.env.ejemplo'), RUTA);
  const valores = {};
  for (const linea of readFileSync(RUTA, 'utf8').split('\n')) {
    const m = /^([A-Z0-9_]+)=([^#\n]*?)\s*(#.*)?$/.exec(linea.trim());
    if (m) valores[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  return { ...valores, ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k in valores && process.env[k])) };
}

// Escribe o sustituye claves en .env conservando comentarios y orden.
export function escribirEnv(cambios) {
  leerEnv();
  let texto = readFileSync(RUTA, 'utf8');
  for (const [k, v] of Object.entries(cambios)) {
    const re = new RegExp(`^${k}=.*$`, 'm');
    texto = re.test(texto) ? texto.replace(re, `${k}=${v}`) : `${texto.trimEnd()}\n${k}=${v}\n`;
  }
  writeFileSync(RUTA, texto, { mode: 0o600 });
}

// Muestra solo el principio y el final de un secreto.
export const ocultar = (v) => (!v ? '(vacío)' : v.length <= 10 ? '••••' : `${v.slice(0, 4)}…${v.slice(-3)}`);

export const GRAPH = 'v26.0';

export async function json(url, init) {
  const r = await fetch(url, init);
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error || d.ok === false || d.errors?.length) {
    const msg = d.error?.message ?? d.description ?? d.errors?.[0]?.message ?? `HTTP ${r.status}`;
    throw new Error(msg);
  }
  return d;
}
