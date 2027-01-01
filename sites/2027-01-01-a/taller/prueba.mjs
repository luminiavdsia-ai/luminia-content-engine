// Prueba la reserva (vacía y completa), el enlace de la caja y la versión sin movimiento. node taller/prueba.mjs <salida>
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const out = process.argv[2], s = await servir(4903), b = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
const url = 'http://127.0.0.1:4903/sites/2027-01-01-a/';
for (const [n, w, h] of [['e', 1440, 900], ['m', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => console.log(n, e.stack)); p.on('console', (m) => m.type() === 'error' && console.log(n, m.text()));
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => { const r = document.querySelector('#zonas').getBoundingClientRect(); scrollTo(0, r.bottom + scrollY - innerHeight - 5); }); await p.waitForTimeout(2500);
  await p.click('.c-rin'); await p.waitForTimeout(1500); console.log(n, 'zona', await p.textContent('#p-zona'), await p.textContent('#p-total'));
  await p.click('#enviar'); await p.waitForTimeout(600); console.log(n, 'errores', await p.$$eval('.error:not([hidden])', (e) => e.map((x) => x.textContent))); await p.screenshot({ path: `${out}-${n}1.png` });
  await p.click('#dias label:nth-child(3)'); await p.click('#horas label:nth-child(2)'); await p.fill('#nombre', 'Amaia'); await p.fill('#telefono', '600 000 000'); console.log(n, await p.textContent('#enviar'));
  await p.click('#enviar'); await p.waitForTimeout(800); console.log(n, await p.textContent('#h-texto')); await p.screenshot({ path: `${out}-${n}2.png` }); await p.close();
}
for (const [n, w, h] of [['qe', 1440, 900], ['qm', 390, 844]]) { const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); p.on('pageerror', (e) => console.log(n, e.stack)); await p.goto(url, { waitUntil: 'networkidle' }); await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); }); await p.screenshot({ path: `${out}-${n}.png`, fullPage: true }); await p.close(); }
await b.close(); s.close();
