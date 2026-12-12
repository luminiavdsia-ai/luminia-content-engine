// Suscribe la página de Facebook a los webhooks de la app (mensajes y comentarios).
import { GRAPH, json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const campos = 'messages,messaging_postbacks,feed';
await json(`https://graph.facebook.com/${GRAPH}/${env.FACEBOOK_PAGE_ID}/subscribed_apps?subscribed_fields=${campos}&access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`, { method: 'POST' });
const { data } = await json(`https://graph.facebook.com/${GRAPH}/${env.FACEBOOK_PAGE_ID}/subscribed_apps?access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`);
console.log('Suscripciones de la página:', JSON.stringify(data.map((a) => ({ app: a.name, campos: a.subscribed_fields }))));
