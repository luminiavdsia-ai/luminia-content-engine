// Miradas sueltas al relieve: node taller/prueba.mjs salida ancho alto '{"r1":..}' ...
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const [sal, w, h, ...est] = process.argv.slice(2); const s = await servir(4999); const b = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
for (let i = 0; i < est.length; i++) { const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', (e) => console.log(e.message)); await p.goto('http://127.0.0.1:4999/sites/2026-12-29-a/taller/prueba.html#' + encodeURIComponent(est[i])); await p.waitForTimeout(500); await p.screenshot({ path: `${sal}-${i}.png` }); console.log(await p.title()); await p.close(); }
await b.close(); s.close();
