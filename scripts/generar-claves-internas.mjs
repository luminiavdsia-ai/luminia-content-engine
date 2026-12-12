// Genera los secretos internos que no da ninguna plataforma (solo si están vacíos).
import { randomBytes } from 'node:crypto';
import { escribirEnv, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const nuevos = {};
for (const k of ['META_VERIFY_TOKEN', 'TELEGRAM_WEBHOOK_SECRET']) {
  if (!env[k]) nuevos[k] = randomBytes(24).toString('hex');
}
escribirEnv(nuevos);
console.log(Object.keys(nuevos).length ? `Generados: ${Object.keys(nuevos).join(', ')}` : 'Ya existían; no se ha cambiado nada.');
