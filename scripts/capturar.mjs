// Captura una web de sites/ a 1440 px (2x) y 390 px (3x): página completa y cada sección.
// Uso: node scripts/capturar.mjs sites/AAAA-MM-DD-franja [--espera 4]
// Deja las imágenes en <carpeta>/capturas/ y un resumen en capturas/capturas.json.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { RAIZ } from './lib/env.mjs';
import { servir } from './servir.mjs';

const [carpeta, ...resto] = process.argv.slice(2);
if (!carpeta || !existsSync(join(RAIZ, carpeta, 'index.html'))) { console.error('Uso: node scripts/capturar.mjs sites/<carpeta>  (con index.html)'); process.exit(2); }
const espera = Number(resto[resto.indexOf('--espera') + 1] ?? 4) || 4;
const salida = join(RAIZ, carpeta, 'capturas'); mkdirSync(salida, { recursive: true });
const puerto = 4400 + Math.floor(Math.random() * 400);
const servidor = await servir(puerto);
const url = `http://127.0.0.1:${puerto}/${relative(RAIZ, join(RAIZ, carpeta)).replace(/\\/g, '/')}/`;
const navegador = await chromium.launch();
const resumen = { url, capturas: [], errores_consola: [] };

for (const [nombre, viewport, dpr] of [['escritorio', { width: 1440, height: 900 }, 2], ['movil', { width: 390, height: 844 }, 3]]) {
  const pagina = await navegador.newPage({ viewport, deviceScaleFactor: dpr, reducedMotion: 'no-preference' });
  pagina.on('console', (m) => { if (m.type() === 'error') resumen.errores_consola.push(`${nombre}: ${m.text()}`); });
  pagina.on('pageerror', (e) => resumen.errores_consola.push(`${nombre}: ${e.message}`));
  await pagina.goto(url, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  // Recorre la página para disparar animaciones con scroll y cargas diferidas
  await pagina.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
  await pagina.waitForTimeout(espera * 1000);
  const completa = join(salida, `${nombre}-completa.png`);
  await pagina.screenshot({ path: completa, fullPage: true });
  resumen.capturas.push(relative(RAIZ, completa));
  const secciones = await pagina.$$('header, section, footer');
  for (let i = 0; i < secciones.length; i++) {
    await secciones[i].scrollIntoViewIfNeeded(); await pagina.waitForTimeout(700);
    const f = join(salida, `${nombre}-seccion-${String(i + 1).padStart(2, '0')}.png`);
    try { await secciones[i].screenshot({ path: f }); resumen.capturas.push(relative(RAIZ, f)); } catch { /* sección invisible */ }
  }
  const desborde = await pagina.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (desborde) resumen.errores_consola.push(`${nombre}: hay desplazamiento horizontal`);
  await pagina.close();
}
await navegador.close(); servidor.close();
writeFileSync(join(salida, 'capturas.json'), `${JSON.stringify(resumen, null, 2)}\n`);
console.log(`${resumen.capturas.length} capturas en ${relative(RAIZ, salida)}${resumen.errores_consola.length ? `; avisos: ${resumen.errores_consola.length}` : ''}`);
