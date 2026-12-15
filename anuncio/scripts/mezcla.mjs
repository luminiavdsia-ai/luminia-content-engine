// Mezcla final de un vídeo: música con licencia (recortada desde musicFrom), voz colocada según la línea de tiempo,
// efectos sutiles en cortes y toques, y masterizado a −14 LUFS. Uso: node scripts/mezcla.mjs <nombre> <efectos.json>
// efectos.json: { "cortes": [s…], "toques": [s…], "fichas": [s…], "subida": [desde, hasta], "golpe": s, "final": s }
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Bus, SR, bell, convolve, makeIR, noise, readWav, riser, tone, whoosh } from "./dsp.mjs";
import { mixdown, voiceBus } from "./mix.mjs";
const bin = (n) => (fs.existsSync(`/opt/homebrew/bin/${n}`) ? `/opt/homebrew/bin/${n}` : n);

const [nombre, efectosArchivo] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync(new URL(`../src/timeline/${nombre}.json`, import.meta.url)));
const FX = efectosArchivo ? JSON.parse(fs.readFileSync(efectosArchivo, "utf8")) : {};
const TOTAL = TL.total;
const N = Math.ceil((TOTAL + 0.2) * SR);

// música: mp3 → wav 44,1 kHz y recorte desde musicFrom, con salida suave en el último segundo y medio
const wav = `/tmp/musica-${nombre}.wav`;
execFileSync(bin('ffmpeg'), ["-loglevel", "error", "-y", "-ss", String(TL.musicFrom), "-i", fileURLToPath(new URL(`../${TL.music}`, import.meta.url)), "-t", String(TOTAL + 0.3), "-ar", String(SR), "-ac", "2", "-c:a", "pcm_s16le", wav]);
const m = readWav(wav);
const music = new Bus(N);
for (let i = 0; i < Math.min(N, m.n); i++) {
  const t = i / SR;
  const g = Math.min(1, t / 0.05) * (t > TOTAL - 1.5 ? Math.max(0, (TOTAL - t) / 1.5) : 1);
  music.L[i] = m.L[i] * g;
  music.R[i] = m.R[i] * g;
}

// efectos (sutiles; la música manda)
const sfx = new Bus(N);
const send = new Bus(N);
const click = (t, g = 0.13) => {
  noise(sfx, t, 0.006, g, { hp: 1800, lp: 9000, decay: 700 });
  tone(sfx, t + 0.002, 1500, 1100, 0.025, g * 0.5, { decay: 160 });
};
for (const t of FX.cortes ?? []) whoosh(sfx, t - 0.12, 0.42, 0.06, { f0: 300, f1: 4200, peak: 0.6, pan0: 0, pan1: 0, send });
for (const t of FX.toques ?? []) click(t);
for (const t of FX.fichas ?? []) { click(t - 0.03, 0.08); bell(sfx, t + 0.04, 94, 0.05, { glock: true, decay: 0.6, send, sendAmt: 0.4 }); }
if (FX.subida) riser(sfx, FX.subida[0], FX.subida[1], 0.04, { f0: 500, f1: 8000, send });
if (FX.golpe) tone(sfx, FX.golpe, 80, 35, 1.4, 0.22, { curve: 4, decay: 2 });
if (FX.final) click(FX.final, 0.12);
convolve(send, makeIR(1.4, { pre: 0.015 }), 0.5).mixInto(sfx, 1);

const vo = voiceBus(TL, N);
mixdown(new URL(`../public/audio-${nombre}.wav`, import.meta.url), { music, sfx, vo, total: TOTAL, duckMid: 8, duckWide: 3.5, musicLufs: -18, master: -14 });
