import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const s = await servir(4998), b = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
for (const [n, w, h] of [['escritorio', 1440, 900], ['movil', 390, 844]]) for (const rm of ['no-preference', 'reduce']) {
  const g = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: rm }); g.on('pageerror', (e) => console.log('ERR', e.message));
  await g.goto('http://127.0.0.1:4998/sites/2027-01-02-a/', { waitUntil: 'networkidle' }); await g.waitForTimeout(1200);
  if (rm === 'reduce') { await g.screenshot({ path: `tmp/quieto-${n}.png`, fullPage: true }); await g.close(); continue; }
  await g.evaluate(() => document.querySelector('.medidor').scrollIntoView({ block: 'center' })); await g.waitForTimeout(700);
  const r = await g.locator('#tira').boundingBox(); await g.mouse.move(r.x + r.width * .8, r.y + 30); await g.mouse.down(); await g.mouse.move(r.x + r.width * .3, r.y + 30, { steps: 12 }); await g.waitForTimeout(150); await g.mouse.up(); await g.waitForTimeout(1000);
  console.log(n, 'arrastre →', await g.textContent('#enviar')); await g.click('#mas'); await g.waitForTimeout(500); console.log('más →', await g.textContent('#enviar'));
  await g.click('#enviar'); console.log('vacío →', await g.locator('.error').allTextContents());
  await g.fill('#nombre', 'Marta'); await g.fill('#telefono', '600 000 000'); await g.click('#enviar'); await g.waitForTimeout(500); console.log('hecho →', await g.textContent('.hecho'));
  await g.screenshot({ path: `tmp/hecho-${n}.png` }); console.log('desborde', await g.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await g.close();
}
await b.close(); s.close();
