// Capturas a posiciones de scroll concretas. node fotos.mjs <salida> <escritorio|movil> <y|#sel[+px]>...
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const [sal, disp, ...ys] = process.argv.slice(2); const m = disp === 'movil'; const pt = 4800 + Math.floor(Math.random() * 90);
const s = await servir(pt), n = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
const p = await n.newPage({ viewport: m ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: m, hasTouch: m });
p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (c) => c.type() === 'error' && console.log(c.text()));
await p.goto(`http://127.0.0.1:${pt}/sites/2026-12-28-a/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
let i = 0; for (const y of ys) { await p.evaluate((q) => { const [a, b] = q.split('+'); const t = a[0] === '#' ? document.querySelector(a).getBoundingClientRect().top + scrollY + (+b || 0) : +a; scrollTo({ top: t, behavior: 'instant' }); }, y); await p.waitForTimeout(2300); await p.screenshot({ path: `${sal}-${String(i++).padStart(2, '0')}.png` }); }
console.log('desborde', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await n.close(); s.close();
