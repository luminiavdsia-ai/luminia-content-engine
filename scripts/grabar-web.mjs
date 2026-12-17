// Graba una web de sites/ fotograma a fotograma, con el reloj controlado por Playwright,
// para que las animaciones (GSAP, three.js, scroll suave) salgan perfectas a 30 o 60 fps.
//
// Uso: node scripts/grabar-web.mjs <toma.json> <salida.mp4>
//
// toma.json:
// {
//   "carpeta": "sites/2026-12-15-b",       // web servida desde la raíz del repositorio
//   "consulta": "?estado=enviada",          // opcional
//   "dispositivo": "escritorio" | "movil",  // 1440x900 o 390x844
//   "escala": 1.5,                          // densidad de píxeles de la grabación
//   "fps": 30,
//   "duracion": 6,                          // segundos
//   "inicio": 0,                            // segundos de reloj que pasan antes del primer fotograma
//   "scroll": [ { "t": 0, "y": 0 }, { "t": 4, "y": "#servicios", "curva": "suave" } ],
//   "acciones": [ { "t": 2, "tipo": "hover" | "click", "selector": "#reservar" } ],
//   "ocultar": [".cookies"]                 // selectores que no deben salir
// }
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { RAIZ } from './lib/env.mjs';
import { servir } from './servir.mjs';

const curvas = {
  lineal: (x) => x,
  suave: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  salida: (x) => 1 - (1 - x) ** 4,
  entrada: (x) => x ** 3,
};

export async function grabar(toma, salida) {
  const fps = toma.fps ?? 30;
  const total = Math.round((toma.duracion ?? 5) * fps);
  const viewport = toma.dispositivo === 'movil' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  // el lado largo no pasa de 4096 px: más grande, el codificador H.264 no lo admite (falló así en GitHub el 16-12)
  const escala = Math.min(toma.escala ?? (toma.dispositivo === 'movil' ? 2 : 1.5), 4096 / Math.max(viewport.width, viewport.height));
  const puerto = 4500 + Math.floor(Math.random() * 400);
  const servidor = await servir(puerto);
  const navegador = await chromium.launch({ args: ['--use-gl=angle', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
  const contexto = await navegador.newContext({ viewport, deviceScaleFactor: escala, reducedMotion: 'no-preference', isMobile: toma.dispositivo === 'movil', hasTouch: toma.dispositivo === 'movil' });
  const pagina = await contexto.newPage();
  await pagina.clock.install({ time: new Date('2026-12-15T10:00:00+01:00') });
  const url = `http://127.0.0.1:${puerto}/${relative(RAIZ, join(RAIZ, toma.carpeta)).replace(/\\/g, '/')}/${toma.consulta ?? ''}`;
  await pagina.goto(url, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  if (toma.ocultar?.length) await pagina.addStyleTag({ content: `${toma.ocultar.join(',')}{visibility:hidden!important}` });
  if (toma.inicio) await pagina.clock.runFor(Math.round(toma.inicio * 1000));

  // Resuelve los puntos de scroll (números o selectores) a píxeles.
  const puntos = [];
  for (const p of toma.scroll ?? [{ t: 0, y: 0 }]) {
    const y = typeof p.y === 'number' ? p.y : await pagina.evaluate((s) => {
      const el = document.querySelector(s); return el ? el.getBoundingClientRect().top + window.scrollY : 0;
    }, p.y);
    puntos.push({ t: p.t, y: y + (p.desfase ?? 0), curva: curvas[p.curva ?? 'suave'] ?? curvas.suave });
  }
  const yEn = (t) => {
    if (t <= puntos[0].t) return puntos[0].y;
    for (let i = 1; i < puntos.length; i++) {
      const a = puntos[i - 1], b = puntos[i];
      if (t <= b.t) return a.y + (b.y - a.y) * b.curva((t - a.t) / (b.t - a.t));
    }
    return puntos.at(-1).y;
  };

  mkdirSync(dirname(salida), { recursive: true });
  const par = (n) => Math.round(n / 2) * 2;
  const [w, h] = [par(viewport.width * escala), par(viewport.height * escala)];
  const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
    '-vf', `scale=${w}:${h}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-movflags', '+faststart', salida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const terminado = new Promise((ok, mal) => ffmpeg.on('close', (c) => (c === 0 ? ok() : mal(new Error(`ffmpeg ${c}`)))));
  const pendientes = [...(toma.acciones ?? [])].sort((a, b) => a.t - b.t);

  for (let f = 0; f < total; f++) {
    const t = f / fps;
    while (pendientes.length && pendientes[0].t <= t) {
      const a = pendientes.shift();
      if (a.tipo === 'click') await pagina.click(a.selector, { noWaitAfter: true }).catch(() => {});
      if (a.tipo === 'hover') await pagina.hover(a.selector).catch(() => {});
    }
    await pagina.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), yEn(t));
    await pagina.clock.runFor(Math.round(1000 / fps));
    // Las escenas WebGL pesadas a veces hacen fallar o colgar una captura: se reintenta con un tiempo máximo.
    let png;
    for (let intento = 1; ; intento++) {
      try {
        png = await pagina.screenshot({ type: 'png', animations: 'allow', caret: 'hide', timeout: 15000 });
        break;
      } catch (e) {
        if (intento >= 4) throw e;
        await new Promise((r) => setTimeout(r, 400 * intento));
      }
    }
    if (!ffmpeg.stdin.write(png)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  }
  ffmpeg.stdin.end();
  await terminado;
  await navegador.close(); servidor.close();
  return { salida, fotogramas: total, ancho: w, alto: h };
}

if (process.argv[1]?.endsWith('grabar-web.mjs')) {
  const [archivoToma, salida] = process.argv.slice(2);
  if (!archivoToma || !salida) { console.error('Uso: node scripts/grabar-web.mjs <toma.json> <salida.mp4>'); process.exit(2); }
  const r = await grabar(JSON.parse(readFileSync(archivoToma, 'utf8')), salida);
  console.log(`✓ ${r.fotogramas} fotogramas ${r.ancho}×${r.alto} → ${relative(RAIZ, r.salida)}`);
}
