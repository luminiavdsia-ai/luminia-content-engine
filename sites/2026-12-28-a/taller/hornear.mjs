// Hornea imágenes de la arena con el mismo shader. Uso: node hornear.mjs <trabajos.json> <salida>
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs'; import { readFileSync } from 'node:fs';
const [t, dir] = process.argv.slice(2); const s = await servir(4391);
const n = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
for (const j of JSON.parse(readFileSync(t))) { const p = await n.newPage({ viewport: { width: j.w, height: j.h } }); p.on('pageerror', (e) => console.log(e.message));
  await p.goto('http://127.0.0.1:4391/sites/2026-12-28-a/taller/arena.html'); await p.waitForFunction('window.listo'); const t0 = Date.now(); const e = await p.evaluate((o) => pinta(o), j.e); await p.screenshot({ path: `${dir}/${j.n}.png` }); console.log(j.n, 'gl', e, Date.now() - t0, 'ms'); await p.close(); }
await n.close(); s.close();
