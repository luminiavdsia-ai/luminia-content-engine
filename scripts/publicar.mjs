// Publica (o simula, en modo prueba) el vídeo de una franja en las redes.
//   node scripts/publicar.mjs <AAAA-MM-DD> <A|B> [--redes instagram,facebook,tiktok] [--prueba] [--forzar] [--reemplazar]
// Lee el vídeo y los pies de data/cola/<dia>-<franja>.json:
//   { "video": "p7-clarea-sector", "archivo": "anuncio/out/p7-clarea-sector.mp4", "pies": { "instagram": "…", "facebook": "…", "tiktok": "…" } }
// - Facebook y TikTok quedan programados en origen (se pueden lanzar horas antes).
// - Instagram publica al momento: lo lanza el Worker a la hora exacta.
// - Registro en data/publicaciones.json; nunca publica dos veces la misma franja en la misma red.
// - Tres intentos en 30 minutos; si fallan, el vídeo, el pie y el error llegan a Telegram para publicarlo a mano.
// - DRY_RUN (config/horarios.json o --prueba): todo menos publicar; el resultado llega a Telegram.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { RAIZ } from './lib/env.mjs';
import { horarios, horasDe } from './calendario.mjs';
import { ADAPTADORES, retirar, yaHay } from './lib/redes.mjs';
import * as tg from './lib/telegram.mjs';

const args = process.argv.slice(2);
const [dia, franja] = args;
if (!/^\d{4}-\d{2}-\d{2}$/.test(dia ?? '') || !['A', 'B'].includes(franja)) {
  console.error('Uso: node scripts/publicar.mjs <AAAA-MM-DD> <A|B> [--redes instagram,facebook,tiktok] [--prueba] [--forzar]');
  process.exit(1);
}
const opt = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args[i + 1]; };
const cfg = horarios();
const prueba = args.includes('--prueba') || process.env.DRY_RUN === 'true' || (process.env.DRY_RUN !== 'false' && cfg.modo.DRY_RUN);
const forzar = args.includes('--forzar') || args.includes('--reemplazar');
const reemplazar = args.includes('--reemplazar');
const clave = `${dia}-${franja}`;

const rutaCola = join(RAIZ, 'data', 'cola', `${clave}.json`);
if (!existsSync(rutaCola)) {
  await tg.mensaje(`⚠️ No hay vídeo en la cola para ${clave}. Revisa la producción de esta noche.`);
  throw new Error(`Falta ${rutaCola}`);
}
const cola = JSON.parse(readFileSync(rutaCola, 'utf8'));
const archivo = join(RAIZ, cola.archivo);
const { horas, local } = horasDe(dia, franja, cfg);
// Vídeo que llega tarde a su hora (16-12): hasta 3 h de retraso sale en 10 min, con el mismo escalonado entre redes;
// con más retraso no se publica (chocaría con la franja siguiente) y el control diario lo avisa.
{
  const primera = Math.min(...Object.values(horas).map((h) => new Date(h).getTime()));
  const retraso = Date.now() + 5 * 60000 - primera;
  if (retraso > 3 * 3600000) { console.error(`${dia} ${franja}: su hora pasó hace más de 3 h; no se publica`); process.exit(3); }
  if (retraso > 0) for (const r of Object.keys(horas)) horas[r] = new Date(new Date(horas[r]).getTime() + retraso + 5 * 60000).toISOString();
}
const redes = (opt('--redes') ?? Object.keys(horas).join(',')).split(',').filter((r) => horas[r]);

const rutaReg = join(RAIZ, 'data', 'publicaciones.json');
const reg = existsSync(rutaReg) ? JSON.parse(readFileSync(rutaReg, 'utf8')) : { publicaciones: [] };
let entrada = reg.publicaciones.find((p) => p.clave === clave);
if (!entrada) reg.publicaciones.push((entrada = { clave, dia, franja, video: cola.video, redes: {} }));
const guardar = () => { mkdirSync(dirname(rutaReg), { recursive: true }); writeFileSync(rutaReg, JSON.stringify(reg, null, 1) + '\n'); };
const hecho = (r) => ['publicado', 'programado'].includes(entrada.redes[r]?.estado) || (prueba && entrada.redes[r]?.estado === 'prueba');
const horaMadrid = (iso) => new Date(iso).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const pendientes = redes.filter((r) => forzar || !hecho(r));
if (!pendientes.length) {
  console.log(`${clave}: ya estaba hecho en ${redes.join(', ')}`);
  process.exit(0);
}

if (prueba) {
  const lineas = pendientes.map((r) => `• <b>${r}</b> · ${horaMadrid(horas[r])}`);
  await tg.video(archivo, [`🧪 <b>Modo prueba</b> · ${dia} franja ${franja} (${local})`, `Vídeo: ${tg.escapar(cola.video)}`, ...lineas, '', tg.escapar(cola.pies.instagram ?? cola.pies.tiktok ?? '')].join('\n'));
  for (const r of pendientes) entrada.redes[r] = { estado: 'prueba', hora: horas[r], cuando: new Date().toISOString() };
  guardar();
  console.log(`${clave}: modo prueba enviado a Telegram (${pendientes.join(', ')})`);
  process.exit(0);
}

// --reemplazar: retira lo que ya estaba programado en cada red antes de volver a programar el vídeo nuevo.
if (reemplazar) {
  for (const r of pendientes) {
    const prev = entrada.redes[r];
    if (!['programado'].includes(prev?.estado) || !prev.id) continue;
    await retirar(r, cfg.redes[r]?.via ?? 'meta', prev.id);
    console.log(`${clave} ${r}: retirado ${prev.id}`);
    entrada.redes[r] = { estado: 'retirado', id_anterior: prev.id, cuando: new Date().toISOString() };
    guardar();
  }
}

const ESPERAS = [0, 5, 15].map((m) => m * 60000); // tres intentos en unos 20-30 minutos
let fallos = 0;
for (const r of pendientes) {
  let error;
  for (const [i, ms] of ESPERAS.entries()) {
    if (ms) await new Promise((ok) => setTimeout(ok, ms));
    try {
      const via = cfg.redes[r]?.via ?? 'meta';
      const adaptador = ADAPTADORES[r]?.[via];
      if (!adaptador) throw new Error(`No hay adaptador para ${r} por ${via}`);
      // Antes de publicar, mirar en la propia red: si ya hay algo a esa hora, no se duplica (21-12).
      if (!forzar && !reemplazar) {
        const hay = await yaHay(r, via, horas[r]);
        if (hay) {
          entrada.redes[r] = { estado: 'programado', id: hay.id, hora: hay.hora, detalle: 'ya estaba en la red; no se duplica', cuando: new Date().toISOString() };
          guardar();
          console.log(`${clave} ${r}: ya había una publicación a las ${hay.hora} (${hay.id}); no se duplica`);
          error = null;
          break;
        }
      }
      const res = await adaptador({ archivo, pie: cola.pies[r] ?? cola.pies.instagram, hora: horas[r] });
      entrada.redes[r] = { ...res, hora: horas[r], cuando: new Date().toISOString(), intentos: i + 1 };
      guardar();
      console.log(`${clave} ${r}: ${res.estado} (${res.id})`);
      error = null;
      break;
    } catch (e) {
      error = e;
      entrada.redes[r] = { estado: 'error', error: e.message, hora: horas[r], cuando: new Date().toISOString(), intentos: i + 1 };
      guardar();
      console.error(`${clave} ${r}: intento ${i + 1} falló: ${e.message}`);
    }
  }
  if (error) {
    fallos++;
    await tg.video(archivo, [`❌ <b>No se pudo publicar en ${r}</b> · ${dia} franja ${franja}`, `Error: ${tg.escapar(error.message)}`, 'Publícalo a mano con este pie:', '', tg.escapar(cola.pies[r] ?? cola.pies.instagram ?? '')].join('\n')).catch((e) => console.error('Telegram:', e.message));
  }
}
process.exit(fallos ? 1 : 0);
