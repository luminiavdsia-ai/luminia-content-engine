// Comprueba cada conexión de la fase 1 contra su API, sin mostrar secretos.
// Rellena en .env los identificadores que se pueden deducir (INSTAGRAM_USER_ID,
// BUFFER_TIKTOK_CHANNEL_ID). Solo hace peticiones de lectura.
import { escribirEnv, GRAPH, json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const resultados = [];
const anotar = (servicio, ok, detalle) => resultados.push({ servicio, ok, detalle });

async function comprobar(servicio, necesarias, fn) {
  const faltan = necesarias.filter((k) => !env[k]);
  if (faltan.length) return anotar(servicio, false, `faltan ${faltan.join(', ')}`);
  try {
    anotar(servicio, true, await fn());
  } catch (e) {
    anotar(servicio, false, e.message);
  }
}

await comprobar('Telegram', ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'], async () => {
  const base = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;
  const yo = await json(`${base}/getMe`);
  const chat = await json(`${base}/getChat?chat_id=${env.TELEGRAM_CHAT_ID}`);
  return `bot @${yo.result.username}, chat de ${chat.result.first_name ?? chat.result.title}`;
});

await comprobar('Instagram', ['INSTAGRAM_TOKEN'], async () => {
  // Instagram API con Unified Login: graph.facebook.com y el ID de la cuenta asignada.
  const t = encodeURIComponent(env.INSTAGRAM_TOKEN);
  const { data: cuentas } = await json(`https://graph.facebook.com/${GRAPH}/me/assigned_instagram_accounts?access_token=${t}`);
  if (!cuentas?.length) throw new Error('el token no tiene ninguna cuenta de Instagram asignada');
  const id = String(cuentas[0].id);
  if (env.INSTAGRAM_USER_ID !== id) {
    escribirEnv({ INSTAGRAM_USER_ID: id });
    env.INSTAGRAM_USER_ID = id;
  }
  const perfil = await json(`https://graph.facebook.com/${GRAPH}/${id}?fields=username&access_token=${t}`);
  const limite = await json(`https://graph.facebook.com/${GRAPH}/${id}/content_publishing_limit?fields=quota_usage,config&access_token=${t}`);
  const cuota = limite.data?.[0];
  const conv = await json(`https://graph.facebook.com/${GRAPH}/${id}/conversations?platform=instagram&limit=1&access_token=${t}`);
  let caduca = '?';
  if (env.META_APP_ID && env.META_APP_SECRET) {
    const info = await json(`https://graph.facebook.com/${GRAPH}/debug_token?input_token=${t}&access_token=${env.META_APP_ID}|${env.META_APP_SECRET}`);
    caduca = info.data?.expires_at ? new Date(info.data.expires_at * 1000).toLocaleDateString('es-ES') : 'nunca';
  }
  return `@${perfil.username}; token caduca: ${caduca}; publicaciones hoy: ${cuota?.quota_usage ?? '?'} de ${cuota?.config?.quota_total ?? '?'}; bandeja legible (${conv.data?.length ?? 0} conversación de muestra)`;
});

await comprobar('App de Meta', ['META_APP_ID', 'META_APP_SECRET'], async () => {
  const app = await json(`https://graph.facebook.com/${GRAPH}/${env.META_APP_ID}?fields=name&access_token=${env.META_APP_ID}|${env.META_APP_SECRET}`);
  return `«${app.name}»`;
});

await comprobar('Facebook', ['FACEBOOK_PAGE_ID', 'FACEBOOK_PAGE_TOKEN', 'META_APP_ID', 'META_APP_SECRET'], async () => {
  const pagina = await json(`https://graph.facebook.com/${GRAPH}/${env.FACEBOOK_PAGE_ID}?fields=name,link,category&access_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}`);
  const info = await json(`https://graph.facebook.com/${GRAPH}/debug_token?input_token=${encodeURIComponent(env.FACEBOOK_PAGE_TOKEN)}&access_token=${env.META_APP_ID}|${env.META_APP_SECRET}`);
  const necesarios = ['pages_manage_posts', 'pages_read_engagement', 'pages_messaging', 'pages_manage_metadata'];
  const faltan = necesarios.filter((p) => !(info.data?.scopes ?? []).includes(p));
  if (faltan.length) throw new Error(`al token de la página le faltan permisos: ${faltan.join(', ')}`);
  const caduca = info.data?.expires_at ? new Date(info.data.expires_at * 1000).toLocaleDateString('es-ES') : 'nunca';
  return `«${pagina.name}» (${pagina.category}); token caduca: ${caduca}`;
});

await comprobar('Buffer (TikTok)', ['BUFFER_API_KEY'], async () => {
  const gql = (query, variables) => json('https://api.buffer.com', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${env.BUFFER_API_KEY}` },
    body: JSON.stringify({ query, variables }),
  });
  const { data } = await gql('query { account { organizations { id name } } }');
  const orgs = data.account.organizations;
  const canales = [];
  for (const org of orgs) {
    const r = await gql('query($organizationId: OrganizationId!) { channels(input: { organizationId: $organizationId }) { id name service } }', { organizationId: org.id });
    canales.push(...r.data.channels);
  }
  const tiktok = canales.filter((c) => c.service === 'tiktok');
  if (!tiktok.length) throw new Error(`no hay ningún canal de TikTok conectado (canales: ${canales.map((c) => c.service).join(', ') || 'ninguno'})`);
  if (tiktok.length > 1) throw new Error(`hay ${tiktok.length} canales de TikTok; indica cuál en BUFFER_TIKTOK_CHANNEL_ID`);
  escribirEnv({ BUFFER_TIKTOK_CHANNEL_ID: tiktok[0].id });
  return `canal de TikTok «${tiktok[0].name}» guardado`;
});

await comprobar('Cloudflare', ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID'], async () => {
  const auth = { headers: { authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}` } };
  const t = await json(`https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/tokens/verify`, auth)
    .catch(() => json('https://api.cloudflare.com/client/v4/user/tokens/verify', auth));
  const sub = await json(`https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/workers/subdomain`, auth);
  return `token ${t.result.status}; subdominio ${sub.result?.subdomain ?? '(sin elegir)'}.workers.dev`;
});

await comprobar('Claves internas', ['META_VERIFY_TOKEN', 'TELEGRAM_WEBHOOK_SECRET'], async () => 'generadas');

console.log('\nConexiones de la fase 1\n');
for (const r of resultados) console.log(`${r.ok ? '✅' : '❌'} ${r.servicio.padEnd(16)} ${r.detalle}`);
const fallos = resultados.filter((r) => !r.ok).length;
console.log(fallos ? `\n${fallos} pendiente(s). Ver docs/conexion-redes.md` : '\nTodo conectado.');
process.exitCode = fallos ? 1 : 0;
