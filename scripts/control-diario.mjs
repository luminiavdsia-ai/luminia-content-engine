// Control diario: comprueba que la producción de hoy terminó y que las dos franjas están programadas en todas las
// redes activas. Si falta algo, avisa por Telegram con lo que hay que mirar. Uso: node scripts/control-diario.mjs [dia]
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ } from './lib/env.mjs';
import { horarios } from './calendario.mjs';
import * as tg from './lib/telegram.mjs';
import { latido } from './lib/planeta.mjs';

const dia = process.argv[2] ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
const cfg = horarios();
const redes = Object.entries(cfg.redes).filter(([, r]) => r.activa).map(([n]) => n);
const leer = (r, d) => (existsSync(join(RAIZ, r)) ? JSON.parse(readFileSync(join(RAIZ, r), 'utf8')) : d);
const problemas = [];

const reg = leer('data/publicaciones.json', { publicaciones: [] }).publicaciones;
const franjas = cfg.modo.videos_al_dia >= 2 ? ['A', 'B'] : ['A'];
for (const f of franjas) {
  const p = reg.find((x) => x.clave === `${dia}-${f}`);
  for (const r of redes) {
    const e = p?.redes?.[r]?.estado;
    if (!['programado', 'publicado'].includes(e)) problemas.push(`franja ${f} · ${r}: ${e ?? 'sin programar'}${p?.redes?.[r]?.error ? ` (${p.redes[r].error.slice(0, 120)})` : ''}`);
  }
}
// La producción solo se mira si falta algo por programar (un día puede haberse programado a mano).
if (problemas.length) {
  const estado = leer(`data/produccion/${dia}/estado.json`, null);
  if (!estado) problemas.unshift('no hay producción de hoy (¿falló el flujo «producir»?)');
  else if (!estado.pasos.registro?.hecho) problemas.unshift(`la producción se quedó a medias (último paso hecho: ${Object.keys(estado.pasos).filter((k) => estado.pasos[k].hecho).at(-1) ?? 'ninguno'})`);
}
if (problemas.length) {
  latido({ actor: 'vigia', tipo: 'recado', texto: `Control del ${dia}: ${problemas.join(' · ').slice(0, 400)}. Si no se arregla antes de la franja, publica a mano el vídeo que te llegó anoche.`, dia, nivel: 'urgente' });
  await tg.mensaje([`⚠️ <b>Control del ${dia}</b>`, ...problemas.map((p) => `• ${tg.escapar(p)}`), '', 'Si no se arregla antes de la franja, publica a mano el vídeo que te llegó anoche.'].join('\n'));
  console.log(problemas.join('\n'));
  process.exit(1);
}
latido({ actor: 'vigia', tipo: 'termina', texto: `Ronda de control: todo programado (${franjas.join(', ')} en ${redes.join(', ')})`, dia });
console.log(`${dia}: todo programado (${franjas.join(', ')} en ${redes.join(', ')})`);
