// Apunta el bot de Telegram al Worker y registra los comandos del panel.
// Uso: node scripts/telegram-webhook.mjs https://luminia-avisos.<subdominio>.workers.dev
import { json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const urlWorker = (process.argv[2] ?? env.WORKER_URL ?? '').replace(/\/$/, '');
if (!urlWorker) throw new Error('Indica la URL del Worker: node scripts/telegram-webhook.mjs https://…workers.dev');
const base = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
const post = (metodo, cuerpo) => json(`${base}/${metodo}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuerpo) });

await post('setWebhook', {
  url: `${urlWorker}/telegram/webhook`,
  secret_token: env.TELEGRAM_WEBHOOK_SECRET,
  allowed_updates: ['message'],
  drop_pending_updates: true,
});
await post('setMyCommands', {
  commands: [
    { command: 'estado', description: 'Cómo está el sistema' },
    { command: 'cola', description: 'Próximos vídeos' },
    { command: 'vetar', description: 'Sustituir el próximo vídeo' },
    { command: 'pausa', description: 'Detener las publicaciones' },
    { command: 'reanudar', description: 'Volver a publicar' },
    { command: 'informe', description: 'Último informe semanal' },
  ],
});
const info = await json(`${base}/getWebhookInfo`);
console.log(`Webhook de Telegram: ${info.result.url} (pendientes: ${info.result.pending_update_count})`);
