// Fotogramas sueltos con el mismo reloj que grabar-web: node taller/miradas.mjs movil|escritorio salida.jpg columnas ancho y1 y2 #sel+px ...
import { chromium } from 'playwright'; import sharp from 'sharp'; import { servir } from '../../../scripts/servir.mjs';
const [disp, sal, cols, an, ...ys] = process.argv.slice(2), m = disp === 'movil', vp = m ? { width: 390, height: 844 } : { width: 1440, height: 900 }, pu = 4600 + Math.floor(Math.random() * 300);
const s = await servir(pu), b = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: vp, deviceScaleFactor: +(process.env.DPR ?? 1), isMobile: m, hasTouch: m })).newPage();
p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (e) => ['error', 'warning'].includes(e.type()) && console.log(e.text()));
await p.clock.install({ time: new Date('2026-12-29T10:00:00+01:00') }); await p.goto(`http://127.0.0.1:${pu}/sites/2026-12-29-a/`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.clock.runFor(1500);
const f = []; let yp = 0;
for (const y of ys) {
  const Y = await p.evaluate((q) => { const [a, d] = q.split('+'); return a.startsWith('#') ? document.querySelector(a).getBoundingClientRect().top + scrollY + +(d ?? 0) : +a; }, y), t0 = Date.now();
  for (const k of [0.5, 1]) { await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), yp + (Y - yp) * k); await p.clock.runFor(60); }
  await p.waitForTimeout(80); await p.clock.runFor(+(process.env.ESP ?? 120)); yp = Y; f.push(await p.screenshot(process.env.GUARDA ? { path: `tmp/f-${disp}-${f.length}.png` } : {})); process.stdout.write(`${Math.round(Y)}:${Date.now() - t0}ms `);
}
console.log('alto', await p.evaluate(() => document.documentElement.scrollHeight), 'desborde', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await b.close(); s.close(); const C = +cols, w = +an, h = Math.round(w * vp.height / vp.width), F = Math.ceil(f.length / C);
await sharp({ create: { width: C * (w + 6), height: F * (h + 6), channels: 3, background: '#f0f' } }).composite(await Promise.all(f.map(async (i, k) => ({ input: await sharp(i).resize(w, h).toBuffer(), left: (k % C) * (w + 6), top: Math.floor(k / C) * (h + 6) })))).jpeg({ quality: 88 }).toFile(sal);
