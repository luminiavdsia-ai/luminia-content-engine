// Recorta piezas reales de una web (botones, chips, tarjetas) como PNG transparentes a alta resolución,
// para que en el vídeo «salgan» de la pantalla. Uso: node scripts/recortar-ui.mjs <recortes.json> <carpeta-salida>
// recortes.json: { "carpeta": "sites/…", "dispositivo": "movil"|"escritorio", "escala": 3,
//   "piezas": [{ "nombre": "boton", "selector": "…", "antes": [{ "tipo": "click"|"hover", "selector": "…" }], "margen": 0 }] }
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { servir } from './servir.mjs';
import { RAIZ } from './lib/env.mjs';

const [archivo, salida] = process.argv.slice(2);
if (!archivo || !salida) { console.error('Uso: node scripts/recortar-ui.mjs <recortes.json> <carpeta-salida>'); process.exit(1); }
const cfg = JSON.parse(await readFile(archivo, 'utf8'));
await mkdir(salida, { recursive: true });
const movil = cfg.dispositivo === 'movil';
const puerto = 4500 + Math.floor(Math.random() * 400);
const servidor = await servir(puerto);
const navegador = await chromium.launch();
try {
  const contexto = await navegador.newContext({ viewport: movil ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: cfg.escala ?? 3, isMobile: movil, hasTouch: movil });
  const pagina = await contexto.newPage();
  await pagina.goto(`http://127.0.0.1:${puerto}/${relative(RAIZ, join(RAIZ, cfg.carpeta)).replace(/\\/g, '/')}/`, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  for (const p of cfg.piezas) {
    for (const a of p.antes ?? []) {
      const el = pagina.locator(a.selector).first();
      await el.scrollIntoViewIfNeeded();
      if (a.tipo === 'hover') await el.hover(); else await el.click();
      await pagina.waitForTimeout(400);
    }
    const el = pagina.locator(p.selector).first();
    // «scroll»: igual que en grabar-web (selector o píxeles + desfase), para que la posición coincida con la toma
    if (p.scroll !== undefined) {
      await pagina.evaluate(({ y, d }) => {
        const top = typeof y === 'number' ? y : document.querySelector(y).getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + d);
      }, { y: p.scroll, d: p.desfase ?? 0 });
    } else await el.scrollIntoViewIfNeeded();
    await pagina.waitForTimeout(500);
    await el.screenshot({ path: join(salida, `${p.nombre}.png`), omitBackground: true, animations: 'disabled' });
    const caja = await el.boundingBox();
    const vp = pagina.viewportSize();
    // posición del centro de la pieza en la pantalla (0-1), para el plano macro
    writeFileSync(join(salida, `${p.nombre}.json`), JSON.stringify({ x: (caja.x + caja.width / 2) / vp.width, y: (caja.y + caja.height / 2) / vp.height, w: caja.width, h: caja.height, escala: cfg.escala ?? 3 }));
    console.log(`✓ ${p.nombre}.png  centro ${((caja.x + caja.width / 2) / vp.width).toFixed(3)}, ${((caja.y + caja.height / 2) / vp.height).toFixed(3)}`);
  }
} finally {
  await navegador.close();
  servidor.close();
}
