// Calcula las horas exactas de publicación (UTC) de un día y franja, con el escalonado por red y la variación
// aleatoria (determinista por fecha y franja, para que todos los procesos calculen la misma hora).
//   node scripts/calendario.mjs [AAAA-MM-DD] [A|B]   → imprime las horas de cada red
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ } from './lib/env.mjs';

export const horarios = () => JSON.parse(readFileSync(join(RAIZ, 'config', 'horarios.json'), 'utf8'));

// Desfase de Madrid respecto a UTC en una fecha (+60 en invierno, +120 en verano), sin dependencias.
export function desfaseMadrid(fechaUTC, zona = 'Europe/Madrid') {
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(fechaUTC);
  const v = Object.fromEntries(partes.map((p) => [p.type, p.value]));
  const local = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute);
  return Math.round((local - fechaUTC.getTime()) / 60000);
}

// Número pseudoaleatorio estable en [-1, 1] a partir de un texto.
function semilla(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) / 0xffffffff) * 2 - 1;
}

export function horasDe(dia, franja, cfg = horarios()) {
  const [a, m, d] = dia.split('-').map(Number);
  const mediodia = new Date(Date.UTC(a, m - 1, d, 12));
  const finde = [0, 6].includes(mediodia.getUTCDay());
  const hhmm = cfg.franjas[finde ? 'fin_de_semana' : 'laborable'][franja];
  const [h, min] = hhmm.split(':').map(Number);
  const desfase = desfaseMadrid(mediodia, cfg.zona);
  const base = Date.UTC(a, m - 1, d, h, min) - desfase * 60000;
  const variacion = Math.round(semilla(`${dia}-${franja}`) * cfg.variacion_minutos) * 60000;
  const salida = {};
  for (const [red, esc] of Object.entries(cfg.escalonado_minutos)) {
    if (!cfg.redes[red]?.activa) continue;
    salida[red] = new Date(base + variacion + esc[franja] * 60000).toISOString();
  }
  return { dia, franja, local: hhmm, fin_de_semana: finde, horas: salida };
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1] ?? '')) {
  const dia = process.argv[2] ?? new Date().toISOString().slice(0, 10);
  for (const f of process.argv[3] ? [process.argv[3]] : ['A', 'B']) {
    const r = horasDe(dia, f);
    console.log(`${dia} franja ${f} (${r.local} en Madrid${r.fin_de_semana ? ', fin de semana' : ''})`);
    for (const [red, iso] of Object.entries(r.horas)) console.log(`  ${red.padEnd(9)} ${new Date(iso).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' })} Madrid  (${iso})`);
  }
}
