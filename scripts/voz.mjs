// Locución con ElevenLabs: genera cada bloque del guion por separado (gancho, cuerpo, cierre) con sus
// propios ajustes para cuidar la entonación, los une con pausas reales y devuelve las marcas de tiempo
// por palabra para los subtítulos.
//
// Uso: node scripts/voz.mjs <guion.json> <carpeta-salida>
// guion.json:
// { "bloques": [ { "texto": "...", "tono": "gancho" | "cuerpo" | "cierre", "pausa_despues": 0.35 } ] }
// Salida: <carpeta>/voz.mp3, <carpeta>/palabras.json ([{ texto, inicio, fin }] en segundos) y voz.json (detalles).
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { leerEnv, RAIZ } from './lib/env.mjs';

const env = leerEnv();
const config = JSON.parse(readFileSync(join(RAIZ, 'config', 'voz.json'), 'utf8'));

// Ajustes por tono dentro de los rangos calibrados (config/voz.json).
const TONOS = {
  gancho: { stability: 0.38, style: 0.48, speed: 0.95 },
  cuerpo: { stability: 0.5, style: 0.3, speed: 0.93 },
  cierre: { stability: 0.46, style: 0.38, speed: 0.92 },
};

async function bloque(texto, tono, anterior, siguiente, voz = config.principal.id) {
  const ajustes = { ...config.ajustes_base, ...(TONOS[tono] ?? {}) };
  const cuerpo = { text: texto, model_id: config.modelo, language_code: config.idioma, voice_settings: ajustes };
  // Contexto para que la entonación de cada bloque encaje con el anterior y el siguiente.
  if (anterior) cuerpo.previous_text = anterior;
  if (siguiente) cuerpo.next_text = siguiente;
  for (let intento = 0; intento < 3; intento++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voz}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify(cuerpo),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) return d;
    if (r.status === 400 && intento === 0 && (cuerpo.previous_text || cuerpo.next_text)) { delete cuerpo.previous_text; delete cuerpo.next_text; continue; }
    if (r.status >= 500) { await new Promise((ok) => setTimeout(ok, 2000)); continue; }
    throw new Error(`ElevenLabs ${r.status}: ${JSON.stringify(d.detail ?? d).slice(0, 300)}`);
  }
  throw new Error('ElevenLabs no respondió');
}

// Convierte las marcas por carácter en palabras.
function aPalabras(al, desfase) {
  const out = []; let actual = null;
  al.characters.forEach((c, i) => {
    if (/\s/.test(c)) { if (actual) { out.push(actual); actual = null; } return; }
    if (!actual) actual = { texto: '', inicio: al.character_start_times_seconds[i] + desfase, fin: 0 };
    actual.texto += c; actual.fin = al.character_end_times_seconds[i] + desfase;
  });
  if (actual) out.push(actual);
  // Las comillas y signos sueltos se pegan a la palabra vecina.
  return out.filter((p) => p.texto.replace(/[«»"¿?¡!.,;:…]/g, '').length > 0 || (out.length === 1));
}

const duracion = (archivo) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', archivo]).stdout.toString().trim());

export async function generar(guion, salida) {
  mkdirSync(salida, { recursive: true });
  const tmp = join(salida, 'bloques'); mkdirSync(tmp, { recursive: true });
  const partes = []; const palabras = []; let t = 0;
  for (const [i, b] of guion.bloques.entries()) {
    const d = await bloque(b.texto, b.tono ?? 'cuerpo', guion.bloques[i - 1]?.texto, guion.bloques[i + 1]?.texto, guion.voz);
    const mp3 = join(tmp, `${String(i).padStart(2, '0')}.mp3`);
    writeFileSync(mp3, Buffer.from(d.audio_base64, 'base64'));
    palabras.push(...aPalabras(d.alignment, t));
    const dur = duracion(mp3);
    partes.push({ archivo: mp3, dur, pausa: b.pausa_despues ?? 0.3 });
    t += dur + (b.pausa_despues ?? 0.3);
  }
  // Une los bloques con silencios reales.
  const lista = []; const filtros = [];
  partes.forEach((p, i) => { lista.push('-i', p.archivo); filtros.push(`[${i}:a]apad=pad_dur=${p.pausa}[a${i}]`); });
  const concat = partes.map((_, i) => `[a${i}]`).join('') + `concat=n=${partes.length}:v=0:a=1[out]`;
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...lista, '-filter_complex', `${filtros.join(';')};${concat}`, '-map', '[out]', '-ar', '48000', '-b:a', '192k', join(salida, 'voz.mp3')]);
  if (r.status !== 0) throw new Error(r.stderr.toString());
  rmSync(tmp, { recursive: true, force: true });
  const total = duracion(join(salida, 'voz.mp3'));
  const n = palabras.length;
  writeFileSync(join(salida, 'palabras.json'), JSON.stringify(palabras, null, 1));
  writeFileSync(join(salida, 'voz.json'), JSON.stringify({ voz: guion.voz ?? config.principal.id, modelo: config.modelo, duracion: total, palabras: n, ppm: Math.round(n / (total / 60)), bloques: guion.bloques }, null, 2));
  return { total, n, ppm: Math.round(n / (total / 60)) };
}

if (process.argv[1]?.endsWith('voz.mjs')) {
  const [archivo, salida] = process.argv.slice(2);
  if (!archivo || !salida) { console.error('Uso: node scripts/voz.mjs <guion.json> <carpeta-salida>'); process.exit(2); }
  const r = await generar(JSON.parse(readFileSync(archivo, 'utf8')), salida);
  console.log(`✓ voz de ${r.total.toFixed(1)} s, ${r.n} palabras, ${r.ppm} palabras/min`);
}
