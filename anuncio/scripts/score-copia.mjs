// Ad D "Copia" — 130 BPM half-time phonk/trap, G minor: sliding distorted 808, cowbell riff, hat rolls.
// Bars start at D + n·BAR (D = drop, from src/timeline/copia.json).
import fs from "node:fs";
import {
  Biquad, Bus, SR, applyEnv, bell, clap, convolve, crash, filterBus, hat, impact, makeIR, mtof, noise, pad, pingpong, pumpEnv,
  riser, sawPluck, seed, snare, sub, swell, tone, whoosh,
} from "./dsp.mjs";
import { mixdown, voiceBus } from "./mix.mjs";

const TL = JSON.parse(fs.readFileSync(new URL("../src/timeline/copia.json", import.meta.url)));
const TOTAL = TL.total;
const N = Math.ceil((TOTAL + 0.2) * SR);
seed(130);

const BEAT = 60 / 130;
const BAR = BEAT * 4;
const D = TL.grid;
const B = (bar, beat = 0) => D + bar * BAR + beat * BEAT;

const drums = new Bus(N);
const low = new Bus(N);
const synth = new Bus(N);
const fx = new Bus(N);
const send = new Bus(N);
const dsend = new Bus(N);
const sfx = new Bus(N);
const sfxSend = new Bus(N);

// ---------------------------------------------------------------- instruments
/** Pitched 808 cowbell (two detuned squares through a band-pass). */
const cowbell = (bus, t, midi, g = 0.1, len = 0.22, pan = 0.15) => {
  const f1 = mtof(midi);
  const f2 = f1 * 1.4827;
  const s0 = Math.floor(t * SR);
  const n = Math.floor((len + 0.1) * SR);
  const bp = new Biquad("bp", f1 * 2.2, 1.6);
  const bp2 = new Biquad("bp", f1 * 2.2, 1.6);
  let p1 = 0;
  let p2 = 0;
  for (let j = 0; j < n; j++) {
    const tt = j / SR;
    p1 = (p1 + f1 / SR) % 1;
    p2 = (p2 + f2 / SR) % 1;
    const x = (p1 < 0.5 ? 1 : -1) + (p2 < 0.5 ? 0.8 : -0.8);
    const e = Math.min(1, tt / 0.001) * (Math.exp(-tt * 28) * 0.6 + Math.exp(-tt * 6) * 0.4) * (tt > len ? Math.max(0, 1 - (tt - len) / 0.1) : 1);
    const v = bp2.run(bp.run(x)) * e * g;
    bus.add(s0 + j, v * (1 - pan), v * (1 + pan));
    send.add(s0 + j, v * 0.25, v * 0.25);
  }
};
/** Distorted 808 that can glide from the previous note. */
const k808 = (t, midi, len, g = 0.55, from = null) => {
  sub(low, t, midi, len, g, { glideFrom: from, glideTime: from ? 0.07 : 0.03, drive: 3.2, attack: 0.002, release: 0.05 });
  noise(low, t, 0.008, g * 0.35, { hp: 3000, decay: 500 });
};
const kicks = [];
const K = (t, g = 0.8) => {
  tone(drums, t, 170, 50, 0.32, g, { curve: 10, decay: 9 });
  noise(drums, t, 0.006, g * 0.3, { hp: 3500, decay: 600 });
  kicks.push(t);
};

// G minor riff (cowbell) – 16 steps per bar, -1 = rest
const RIFF = [74, -1, 74, 70, -1, 72, 74, -1, 77, -1, 74, 72, -1, 70, 67, -1];
const RIFF2 = [74, -1, 74, 70, -1, 72, 74, -1, 79, -1, 77, 74, -1, 72, 70, -1];
// 808 roots per bar (Gm – E♭ – B♭ – F/D)
const ROOTS = [31, 27, 34, 26];

const beatBar = (bar, { riff = RIFF, rollEnd = false, light = false, root = 31 } = {}) => {
  // kick + 808 pattern (half time: kicks on 1, "and of 2", 4-and)
  const hits = [[0, 1.4], [1.5, 0.9], [3.0, 0.5], [3.5, 0.45]];
  let prev = null;
  hits.forEach(([b, len], i) => {
    if (light && i > 1) return;
    K(B(bar, b), i === 0 ? 0.85 : 0.7);
    const note = i === 2 ? root + 3 : i === 3 ? root + 5 : root;
    k808(B(bar, b), note + 12, len * BEAT, 0.5, i > 1 ? prev : null);
    prev = note + 12;
  });
  // clap + snare on beat 3 (index 2)
  clap(drums, B(bar, 2), 0.42, send);
  snare(drums, B(bar, 2), 0.2, send);
  // hats: 8ths with 16th/32nd rolls
  for (let s = 0; s < 8; s++) hat(drums, B(bar, s / 2), 0.08 * (s % 2 ? 0.7 : 1), { pan: 0.25 });
  const rollStart = rollEnd ? 3 : 1.5;
  for (let r = 0; r < 6; r++) hat(drums, B(bar, rollStart + r / 12), 0.05 + r * 0.006, { pan: -0.25 });
  if (rollEnd) for (let r = 0; r < 8; r++) hat(drums, B(bar, 3.5 + r / 16), 0.05 + r * 0.008, { pan: 0.35 });
  // cowbell riff
  if (!light) riff.forEach((n, s) => {
    if (n < 0) return;
    cowbell(synth, B(bar, s / 4), n, 0.3 * (s % 4 === 0 ? 1 : 0.8));
    sawPluck(synth, [n], B(bar, s / 4), 0.07, { len: 0.08, fcPeak: 3800, fcBase: 600, decay: 24, voices: 2, detune: 0.08, send: dsend, sendAmt: 0.35 });
  });
  // dark pad
  pad(synth, [root + 31, root + 34, root + 38].map((x) => x), B(bar), B(bar + 1) - 0.02, 0.09, { fc: 1100, attack: 0.05, release: 0.2, send, sendAmt: 0.4, voices: 4, detune: 0.14 });
};

// ---------------------------------------------------------------- 0 – D  hook
impact(fx, 0.0, 0.9, send);
pad(fx, [43, 50, 55, 58], 0, D - 0.15, 0.13, { fc: (t) => 500 + 900 * (t / D), attack: 0.05, release: 0.1, send, sendAmt: 0.5, voices: 5, detune: 0.18 });
sub(low, 0, 43, D - 0.2, 0.22, { attack: 0.01, release: 0.1, drive: 2 });
// filtered cowbell teaser + clock ticks under the line
RIFF.forEach((n, s) => n > 0 && cowbell(synth, B(-2, s / 4), n, 0.05));
for (let b = 0; b < 8; b++) tone(drums, B(-2, b * 0.5), 2600, 2500, 0.015, 0.03, { decay: 250, pan: b % 2 ? 0.4 : -0.4 });
// "copiarte": clones pop
for (let i = 0; i < 6; i++) tone(sfx, 1.45 + i * 0.06, 700 + i * 90, 1100 + i * 90, 0.06, 0.05, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.003) * Math.exp(-tt * 40), pan: (i % 2 ? 0.5 : -0.5) });
whoosh(sfx, 2.25, 0.5, 0.08, { f0: 400, f1: 3500 });
// build into the drop
riser(fx, 2.7, D - 0.12, 0.32, { f0: 300, f1: 11000, send });
for (let t = B(-1), i = 0; t < D - 0.14; i++) {
  snare(drums, t, 0.08 + 0.22 * ((t - B(-1)) / BAR), send);
  t += t < B(-1, 2) ? BEAT / 2 : t < B(-1, 3) ? BEAT / 4 : BEAT / 8;
}
k808(B(-1), 43, BAR * 0.9, 0.3, 31);

// ---------------------------------------------------------------- D – D+4 bars  montage
for (let i = 0; i < 4; i++) {
  beatBar(i, { riff: i % 2 ? RIFF2 : RIFF, root: ROOTS[i], rollEnd: i === 3 });
  impact(fx, B(i), i === 0 ? 1.1 : 0.55, send);
  if (i === 0) crash(fx, B(i), 0.12, 2.0, send);
  whoosh(sfx, B(i) - 0.3, 0.34, 0.12, { f0: 400, f1: 6000, peak: 0.92, send: sfxSend });
  // beat-level camera snaps
  whoosh(sfx, B(i, 1) - 0.1, 0.2, 0.05, { f0: 1500, f1: 7000, peak: 0.8, pan0: -0.5, pan1: 0.5 });
  tone(sfx, B(i, 3), 520, 900, 0.07, 0.06, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.004) * Math.exp(-tt * 40) });
}

// ---------------------------------------------------------------- 4 – 7  "animaciones / textos / diseño que vende"
beatBar(4, { root: 31, light: false });
beatBar(5, { root: 27, riff: RIFF2 });
beatBar(6, { root: 34, rollEnd: true });
for (const bb of [4, 5, 6]) whoosh(sfx, B(bb) - 0.25, 0.3, 0.08, { f0: 500, f1: 5000, peak: 0.85 });
// typing for "textos que convencen"
for (let i = 0; i < 14; i++) tone(sfx, B(5, 0.3) + i * 0.055, 3200 + (i % 3) * 300, 2900, 0.01, 0.035, { decay: 300, pan: 0.2 });
// cha-ching for "diseño que vende"
[96, 100].forEach((n, k) => bell(sfx, B(6, 1.2) + k * 0.08, n, 0.07, { glock: true, decay: 0.6, send: sfxSend, sendAmt: 0.4 }));
riser(fx, B(6, 1), B(7) - 0.05, 0.26, { f0: 400, f1: 10000, send });

// ---------------------------------------------------------------- 7 – 9  "te van a copiar… pero nunca será lo mismo"
impact(fx, B(7), 0.8, send);
beatBar(7, { root: 31, riff: RIFF });
// clones duplicating: stutter pops
for (let i = 0; i < 9; i++) tone(sfx, B(7, 0.6) + i * 0.07, 600 + i * 60, 950 + i * 60, 0.06, 0.045, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.003) * Math.exp(-tt * 40), pan: Math.sin(i * 2) * 0.6 });
// "Pero…": everything drops out → tape stop feel
{
  const t0 = B(8) - 0.05;
  for (let i = Math.floor(t0 * SR); i < N; i++) {
    const t = i / SR;
    if (t >= t0 && t < B(9)) {
      const g = Math.max(0, 1 - (t - t0) / 0.06);
      for (const b of [drums, low, synth]) {
        b.L[i] *= g;
        b.R[i] *= g;
      }
    }
  }
  // tape-stop sweep down
  tone(fx, t0, 400, 40, 0.6, 0.16, { curve: 1.5, env: (k) => 1 - k });
  pad(fx, [55, 58, 62, 67], B(8), B(9) - 0.1, 0.12, { fc: (t) => 2500 - 1500 * ((t - B(8)) / BAR), attack: 0.3, release: 0.2, send, sendAmt: 0.7 });
  // the copies crumble
  noise(sfx, B(8, 1.6), 0.9, 0.08, { hp: 1500, lp: 8000, env: (k) => Math.sin(Math.PI * k) * (1 - k * 0.5), send: sfxSend, sendAmt: 0.4, width: 0.6 });
  swell(fx, B(8, 2), B(9), 0.2, { notes: [67, 74, 79], send });
}

// ---------------------------------------------------------------- 9 – end  end card
impact(fx, B(9), 0.85, send);
crash(fx, B(9), 0.05, 1.0, send);
k808(B(9), 31 + 12, BAR * 1.6, 0.55, null);
[79, 82, 86, 91].forEach((n, k) => bell(fx, B(9) + 0.02 + k * 0.03, n, 0.025, { pan: (k - 1.5) * 0.4, decay: 2, send, sendAmt: 0.9 }));
for (let bar = 9; bar <= 11; bar++) {
  const root = [31, 27, 34][bar - 9];
  K(B(bar), 0.7);
  if (bar > 9) k808(B(bar), root + 12, BAR * 0.9, 0.42, null);
  clap(drums, B(bar, 2), 0.32, send);
  for (let s = 0; s < 8; s++) hat(drums, B(bar, s / 2), 0.05 * (s % 2 ? 0.7 : 1), { pan: 0.25 });
  RIFF.forEach((n, s) => n > 0 && s < 8 && cowbell(synth, B(bar, s / 4), n, 0.06));
  pad(synth, [root + 31, root + 34, root + 38], B(bar), B(bar + 1) - 0.02, 0.1, { fc: 1500, attack: 0.1, release: 0.4, send, sendAmt: 0.5 });
}
// URL pop + click
tone(fx, 25.33, 85, 40, 0.8, 0.3, { curve: 5, decay: 3 });
tone(sfx, 25.33, 640, 1000, 0.08, 0.07, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.004) * Math.exp(-tt * 40) });
noise(sfx, 26.95, 0.006, 0.12, { hp: 1800, decay: 700 });
// last hit
impact(fx, B(12), 0.7, send);
pad(fx, [43, 50, 55, 58, 62], B(12), TOTAL - 0.4, 0.18, { fc: 1600, attack: 0.02, release: 0.5, send, sendAmt: 0.6 });

// ---------------------------------------------------------------- busses
applyEnv(synth, pumpEnv(N, kicks, 0.35, 0.14));
const dl = pingpong(dsend, BEAT * 0.75, 0.3, 0.5, 5000);
dl.mixInto(send, 0.3);
const wet = convolve(send, makeIR(1.8, { pre: 0.012, dark: 0.55 }), 0.45);
filterBus(wet, () => new Biquad("hp", 250, 0.7));
const music = new Bus(N);
for (const b of [drums, low, synth, fx, dl, wet]) b.mixInto(music, 1);
filterBus(music, () => new Biquad("hs", 3000, 0.6, 2.5));
const sfxWet = convolve(sfxSend, makeIR(1.2, { pre: 0.01 }), 0.5);
sfxWet.mixInto(sfx, 1);

const vo = voiceBus(TL, N);
mixdown(new URL("../public/audio-copia.wav", import.meta.url), { music, sfx, vo, total: TOTAL, duckMid: 12, duckWide: 6, musicLufs: -18.5, master: -13.5, voGain: 0.8 });
mixdown(new URL("../out/music-copia-ref.wav", import.meta.url), { music, sfx, vo: new Bus(N), total: TOTAL, musicLufs: -18.5, master: -15 });
