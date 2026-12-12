// Registra en la app de Meta la URL de webhooks del Worker (objetos instagram y page).
// Uso: node scripts/configurar-webhooks-meta.mjs [instagram|page]
import { GRAPH, json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const URL_WORKER = env.WORKER_URL || 'https://luminia-avisos.luminiavdsia.workers.dev';
const objetos = process.argv[2] ? [process.argv[2]] : ['instagram'];
const CAMPOS = { instagram: 'messages,comments', page: 'messages,feed' };
const appToken = `${env.META_APP_ID}|${env.META_APP_SECRET}`;

for (const objeto of objetos) {
  const p = new URLSearchParams({
    object: objeto,
    callback_url: `${URL_WORKER}/meta/webhook`,
    verify_token: env.META_VERIFY_TOKEN,
    fields: CAMPOS[objeto],
    include_values: 'true',
    access_token: appToken,
  });
  await json(`https://graph.facebook.com/${GRAPH}/${env.META_APP_ID}/subscriptions`, { method: 'POST', body: p });
  console.log(`Webhook de ${objeto} registrado (${CAMPOS[objeto]}).`);
}
const { data } = await json(`https://graph.facebook.com/${GRAPH}/${env.META_APP_ID}/subscriptions?access_token=${encodeURIComponent(appToken)}`);
console.log(JSON.stringify(data.map((s) => ({ objeto: s.object, activo: s.active, campos: s.fields.map((f) => f.name) }))));
