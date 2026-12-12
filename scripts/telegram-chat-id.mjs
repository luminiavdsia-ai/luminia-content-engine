// Lee el último /start enviado al bot y guarda TELEGRAM_CHAT_ID en .env.
import { escribirEnv, json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
if (!env.TELEGRAM_BOT_TOKEN) throw new Error('Falta TELEGRAM_BOT_TOKEN en .env');
const base = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
const yo = await json(`${base}/getMe`);
// getUpdates no funciona si hay un webhook activo: se quita temporalmente.
await json(`${base}/deleteWebhook`);
const { result } = await json(`${base}/getUpdates`);
const privados = result.map((u) => u.message).filter((m) => m?.chat?.type === 'private');
if (!privados.length) {
  console.log(`No hay mensajes. Abre https://t.me/${yo.result.username}, envía /start y vuelve a ejecutar este script.`);
  process.exit(1);
}
const ultimo = privados.at(-1);
escribirEnv({ TELEGRAM_CHAT_ID: String(ultimo.chat.id) });
console.log(`Chat de ${ultimo.chat.first_name ?? 'Luminia'} guardado. El bot @${yo.result.username} solo obedecerá a ese chat.`);
await json(`${base}/sendMessage`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ chat_id: ultimo.chat.id, text: '✅ Bot de Luminia conectado. Aquí recibirás los avisos de mensajes y los resúmenes del sistema.' }),
});
