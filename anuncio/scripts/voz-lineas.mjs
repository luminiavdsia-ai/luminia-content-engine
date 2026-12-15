// Genera cada frase de la locución por separado con ElevenLabs (voz de config/voz.json) y la deja como
// scripts/vo/<id>.wav + <id>.json ({ words: [[palabra, inicio, duración], ...] }), el formato que usa make-timeline.
// Uso: node scripts/voz-lineas.mjs <guion.json>   guion: { "modelo"?: "eleven_v3", "lineas": [{ "id", "texto", "tono"? }] }
// Tonos (ajustes de voz): gancho (más intención), cuerpo (tranquilo), pregunta (subida al final), cierre (cercano).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const bin = (n) => (existsSync(`/opt/homebrew/bin/${n}`) ? `/opt/homebrew/bin/${n}` : n);

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..');
const env = Object.fromEntries(readFileSync(join(RAIZ, '.env'), 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const cfg = JSON.parse(readFileSync(join(RAIZ, 'config', 'voz.json'), 'utf8'));
const guion = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const modelo = guion.modelo ?? cfg.modelo;
const v3 = modelo === 'eleven_v3';
const TONOS = {
  gancho: { stability: v3 ? 0.5 : 0.38, style: 0.5, speed: 0.95 },
  cuerpo: { stability: v3 ? 0.5 : 0.5, style: 0.3, speed: 0.95 },
  pregunta: { stability: v3 ? 0.5 : 0.4, style: 0.45, speed: 0.95 },
  cierre: { stability: v3 ? 0.5 : 0.46, style: 0.38, speed: 0.94 },
};
const OUT = join(AQUI, 'vo');
mkdirSync(OUT, { recursive: true });

for (const l of guion.lineas) {
  const ajustes = { ...cfg.ajustes_base, ...TONOS[l.tono ?? 'cuerpo'], ...(guion.ajustes ?? {}), ...(l.ajustes ?? {}) };
  if (v3) delete ajustes.speed;
  // v3 entiende etiquetas de emoción en inglés al principio ([excited], [warmly]…); no se leen en voz alta.
  const etiqueta = l.etiqueta ?? guion.etiqueta;
  const cuerpo = { text: (v3 && etiqueta ? `[${etiqueta}] ` : '') + l.texto, model_id: modelo, language_code: cfg.idioma, voice_settings: ajustes };
  let d;
  for (let i = 1; i <= 3; i++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${guion.voz ?? cfg.principal.id}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': env.ELEVENLABS_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify(cuerpo), signal: AbortSignal.timeout(90000),
    }).catch((e) => ({ ok: false, status: 0, json: async () => ({ detail: e.message }) }));
    d = await r.json();
    if (r.ok) break;
    if (i === 3) throw new Error(`ElevenLabs ${r.status}: ${JSON.stringify(d.detail ?? d).slice(0, 300)}`);
  }
  const mp3 = join(OUT, `${l.id}.mp3`);
  writeFileSync(mp3, Buffer.from(d.audio_base64, 'base64'));
  execFileSync(bin('ffmpeg'), ['-loglevel', 'error', '-y', '-i', mp3, '-ar', '44100', '-ac', '2', '-c:a', 'pcm_s16le', join(OUT, `${l.id}.wav`)]);
  // caracteres → palabras
  const a = d.alignment;
  const words = [];
  let w = '', ini = null, fin = 0;
  a.characters.forEach((c, i) => {
    if (/\s/.test(c)) { if (w) words.push([w, ini, fin - ini]); w = ''; ini = null; return; }
    if (ini === null) ini = a.character_start_times_seconds[i];
    w += c; fin = a.character_end_times_seconds[i];
  });
  if (w) words.push([w, ini, fin - ini]);
  const limpias = words.filter(([p]) => !/^\[.*\]$/.test(p));
  words.length = 0; words.push(...limpias);
  const r3 = (x) => Math.round(x * 1000) / 1000;
  writeFileSync(join(OUT, `${l.id}.json`), JSON.stringify({ texto: l.texto, modelo, words: words.map(([p, s, du]) => [p, r3(s), r3(du)]) }));
  console.log(`✓ ${l.id}  ${r3(fin)} s  ${l.texto}`);
}
