// Renderiza los gráficos de perfil (HTML → PNG) con Playwright.
// Uso: node scripts/render-graficos.mjs
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RAIZ } from './lib/env.mjs';

const dir = join(RAIZ, 'perfiles', 'graficos');
const TAMANOS = {
  'foto-perfil': [1080, 1080],
  'portada-facebook': [1640, 624],
};
const navegador = await chromium.launch();
for (const archivo of readdirSync(join(dir, 'fuentes')).filter((f) => f.endsWith('.html'))) {
  const nombre = archivo.replace('.html', '');
  const [width, height] = TAMANOS[nombre] ?? [1080, 1920];
  const pagina = await navegador.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await pagina.goto(pathToFileURL(join(dir, 'fuentes', archivo)).href, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: join(dir, `${nombre}.png`) });
  console.log(`✓ ${nombre}.png (${width}×${height})`);
  await pagina.close();
}
await navegador.close();
