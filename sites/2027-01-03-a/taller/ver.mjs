// node taller/ver.mjs <ruta relativa> <salida.png> [ancho] [alto] [y,y | #id@avance,...]
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const [ruta, sal, w = 1440, h = 900, ys = '0'] = process.argv.slice(2);
const p = 4900 + Math.floor(Math.random() * 90), s = await servir(p);
const b = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
const g = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: +w < 800, isMobile: +w < 800, reducedMotion: process.env.QUIETO ? 'reduce' : 'no-preference' });
g.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.text().slice(0, 900))); g.on('pageerror', (e) => console.log('ERR', e.message, e.stack?.slice(0, 300)));
await g.goto(`http://127.0.0.1:${p}/sites/2027-01-03-a/${ruta}`, { waitUntil: 'networkidle' }); await g.evaluate(() => document.fonts.ready); await g.waitForTimeout(+(process.env.ESPERA || 2600));
let i = 0;
for (const y of ys.split(',')) {
  const yy = /^\d+$/.test(y) ? +y : await g.evaluate((q) => { const [a, k = 0] = q.split('@'); const e = document.querySelector(a), r = e.getBoundingClientRect(); return r.top + scrollY + (r.height - innerHeight) * k; }, y);
  await g.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), yy); await g.waitForTimeout(1000);
  await g.screenshot({ path: sal.replace('.png', `-${String(i++).padStart(2, '0')}.png`), omitBackground: !!process.env.TRANS });
}
if (process.env.EVAL) console.log(JSON.stringify(await g.evaluate(process.env.EVAL)));
await b.close(); s.close();
