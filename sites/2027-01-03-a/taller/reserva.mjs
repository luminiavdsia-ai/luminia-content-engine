// Prueba la reserva en móvil y escritorio: errores, cambios y confirmación.
import { chromium } from 'playwright'; import { servir } from '../../../scripts/servir.mjs';
const sal = process.argv[2], s = await servir(4872), b = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
for (const [n, w, h] of [['esc', 1440, 900], ['mov', 390, 844]]) {
  const g = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 }); g.on('pageerror', (e) => console.log('ERR', e.message));
  await g.goto('http://127.0.0.1:4872/sites/2027-01-03-a/index.html', { waitUntil: 'networkidle' });
  await g.click(w < 800 ? '#barra .boton' : '#cab .boton'); await g.waitForTimeout(500);
  await g.click('.piezas label:nth-child(2)'); await g.click('[data-c=personas][data-d="1"]'); await g.click('#dias label:nth-child(4)'); await g.click('#enviar'); await g.waitForTimeout(600);
  await g.screenshot({ path: `${sal}-${n}-1.png` }); console.log(n, await g.textContent('#total'), await g.textContent('#enviar'), await g.evaluate(() => document.activeElement.id));
  await g.fill('#nombre', 'Carme'); await g.fill('#telefono', '600 000 000'); await g.click('#enviar'); await g.waitForTimeout(600); await g.screenshot({ path: `${sal}-${n}-2.png` }); await g.close();
}
await b.close(); s.close();
