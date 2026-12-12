// Convierte un token de usuario corto (Explorador de la API Graph) en el token de
// la página de Luminia, que no caduca, y lo guarda en .env.
// Uso: node scripts/meta-token-pagina.mjs <token_de_usuario>
import { escribirEnv, GRAPH, json, leerEnv } from './lib/env.mjs';

const env = leerEnv();
const corto = process.argv[2];
if (!corto) throw new Error('Uso: node scripts/meta-token-pagina.mjs <token_de_usuario>');
for (const k of ['META_APP_ID', 'META_APP_SECRET']) if (!env[k]) throw new Error(`Falta ${k} en .env`);

const largo = await json(`https://graph.facebook.com/${GRAPH}/oauth/access_token?grant_type=fb_exchange_token&client_id=${env.META_APP_ID}&client_secret=${env.META_APP_SECRET}&fb_exchange_token=${encodeURIComponent(corto)}`);
const { data: paginas } = await json(`https://graph.facebook.com/${GRAPH}/me/accounts?fields=id,name,access_token,tasks&access_token=${encodeURIComponent(largo.access_token)}`);
if (!paginas?.length) throw new Error('El token no tiene acceso a ninguna página. Repite el permiso marcando la página de Luminia.');

let pagina = paginas[0];
if (paginas.length > 1) {
  const elegida = paginas.find((p) => /luminia/i.test(p.name));
  if (!elegida) {
    console.log('Hay varias páginas:', paginas.map((p) => `${p.name} (${p.id})`).join(', '));
    throw new Error('No encuentro una página llamada Luminia. Indica el ID con FACEBOOK_PAGE_ID en .env y repite.');
  }
  pagina = elegida;
}
const info = await json(`https://graph.facebook.com/${GRAPH}/debug_token?input_token=${encodeURIComponent(pagina.access_token)}&access_token=${env.META_APP_ID}|${env.META_APP_SECRET}`);
escribirEnv({ FACEBOOK_PAGE_ID: pagina.id, FACEBOOK_PAGE_TOKEN: pagina.access_token });
const caduca = info.data?.expires_at ? new Date(info.data.expires_at * 1000).toLocaleDateString('es-ES') : 'nunca';
console.log(`Página «${pagina.name}» guardada. Token de página: caduca ${caduca}. Permisos: ${(info.data?.scopes ?? []).join(', ')}`);
