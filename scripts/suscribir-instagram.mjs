// Suscribe la cuenta de Instagram a los webhooks de la app (Unified Login).
import { GRAPH, json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const t = encodeURIComponent(env.INSTAGRAM_TOKEN);
await json(`https://graph.facebook.com/${GRAPH}/${env.INSTAGRAM_USER_ID}/subscribed_apps?subscribed_fields=messages,comments&access_token=${t}`, { method: 'POST' });
const { data } = await json(`https://graph.facebook.com/${GRAPH}/${env.INSTAGRAM_USER_ID}/subscribed_apps?access_token=${t}`);
console.log('Suscripciones de Instagram:', JSON.stringify(data));
