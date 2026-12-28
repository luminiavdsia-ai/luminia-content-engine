// Prueba de la reserva en 1440 y 390 px
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const s = await servir(4998), b = await chromium.launch({ args: ['--use-gl=angle'] });
for (const [n, w, h] of [['escritorio', 1440, 900], ['movil', 390, 844], ['tableta', 820, 1100]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => console.log('ERROR', e.message));
  await p.goto('http://127.0.0.1:4998/sites/2026-12-29-a/'); await p.waitForTimeout(1500);
  if (n === 'tableta') { await p.screenshot({ path: 'tmp/t-0.png' }); }
  await p.locator('#dial [value="17"]').click(); await p.waitForTimeout(6000); await p.screenshot({ path: `tmp/d-${n}.png` });
  await p.locator('#enviar').click(); console.log(n, await p.locator('.aviso').allTextContents()); 
  await p.locator('#nueve [value="21"]').click(); await p.locator('#noches [value="1"]').click();
  await p.fill('#nombre', 'Inés'); await p.fill('#telefono', '600 000 000'); await p.locator('#enviar').click(); await p.waitForTimeout(500);
  console.log(await p.textContent('#resumen'), await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.screenshot({ path: `tmp/q-${n}.png` }); await p.close();
}
await b.close(); s.close();
