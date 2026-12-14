// Ad B "Intenso" — 120 BPM, F minor. Hard four-on-the-floor, saw stabs, impacts on every cut.
// Accents follow the scene grid from src/timeline/intenso.json (bars start at 0.5 + 2n).
import fs from "node:fs";
import {
  Bus, SR, Biquad, applyEnv, bell, clap, convolve, crash, filterBus, hat, impact, kickHard, makeIR, mtof, noise, pad, pingpong,
  pumpEnv, riser, sawPluck, seed, snare, sub, swell, tone, whoosh,
} from "./dsp.mjs";
import { mixdown, voiceBus } from "./mix.mjs";

const TL = JSON.parse(fs.readFileSync(new URL("../src/timeline/intenso.json", import.meta.url)));
const TOTAL = TL.total;
const N = Math.ceil((TOTAL + 0.2) * SR);
seed(120);

const BEAT = 0.5;
const BAR = 2;
const G = TL.grid; // 0.5
const B = (bar, beat = 0) => G + bar * BAR + beat * BEAT;

const drums = new Bus(N);
const synth = new Bus(N); // stabs, arps, leads (pumped)
const low = new Bus(N); // bass (pumped)
const fx = new Bus(N); // impacts / braams (not pumped)
const send = new Bus(N);
const dsend = new Bus(N);
const sfx = new Bus(N);
const sfxSend = new Bus(N);

const CH = {
  Fm: { bass: 29, v: [65, 68, 72, 75] },
  Db: { bass: 37, v: [61, 65, 68, 72] },
  Ab: { bass: 32, v: [63, 68, 72, 75] },
  Eb: { bass: 39, v: [63, 67, 70, 75] },
  Bbm: { bass: 34, v: [61, 65, 70, 73] },
  C: { bass: 36, v: [60, 64, 67, 72] },
};
const LOOP = ["Fm", "Db", "Ab", "Eb"];

const braam = (t, notes, len = 1.6, g = 0.5) =>
  pad(fx, notes, t, t + len * 0.55, g, {
    fc: (x) => 180 + 2200 * Math.min(1, (x - t) / 0.08) * Math.exp(-(x - t) * 1.6),
    q: 1.2,
    attack: 0.012,
    release: len * 0.45,
    voices: 6,
    detune: 0.2,
    send,
    sendAmt: 0.45,
  });

const kicks = [];
const K = (t, g = 0.85) => {
  kickHard(drums, t, g);
  kicks.push(t);
};

/** Full drop bar. */
const dropBar = (bar, chord, { lead = false, bright = 1, claps = true, open = true } = {}) => {
  const c = CH[chord];
  for (let b = 0; b < 4; b++) K(B(bar, b), b === 0 ? 0.9 : 0.82);
  if (claps) {
    clap(drums, B(bar, 1), 0.44, send);
    clap(drums, B(bar, 3), 0.44, send);
  }
  for (let s = 0; s < 16; s++) {
    const acc = s % 4 === 2 ? 1 : s % 2 ? 0.5 : 0.65;
    hat(drums, B(bar, s / 4), 0.11 * acc, { pan: s % 2 ? 0.3 : -0.2 });
  }
  if (open) for (let b = 0; b < 4; b++) hat(drums, B(bar, b + 0.5), 0.05, { open: true, pan: -0.25 });
  // off-beat bass
  for (let b = 0; b < 4; b++) {
    sub(low, B(bar, b + 0.5), c.bass + 12, BEAT * 0.42, 0.32, { drive: 2.2, release: 0.03 });
    sawPluck(low, [c.bass + 24], B(bar, b + 0.5), 0.22, { len: 0.16, fcPeak: 1400, fcBase: 250, decay: 18, voices: 3, detune: 0.18 });
  }
  // stabs (tresillo-ish)
  for (const b of [0, 0.75, 1.5, 2.5, 3.25]) sawPluck(synth, c.v, B(bar, b), 0.52 * bright, { len: 0.14, fcPeak: 3800 * bright, fcBase: 500, decay: 16, send, sendAmt: 0.3 });
  // chord bed
  pad(synth, c.v.map((n) => n - 12), B(bar), B(bar + 1) - 0.02, 0.1, { fc: 1500, attack: 0.02, release: 0.1, send, sendAmt: 0.3 });
  if (lead) {
    const tones = c.v.map((n) => n + 12);
    const pat = [3, -1, 2, 1, -1, 2, 3, -1, 0, -1, 1, 2, -1, 3, 2, 1];
    pat.forEach((ix, s) => {
      if (ix < 0) return;
      sawPluck(synth, [tones[ix]], B(bar, s / 4), 0.13, { len: 0.09, fcPeak: 5200, fcBase: 900, decay: 22, voices: 2, detune: 0.06, send: dsend, sendAmt: 0.6, pan: s % 2 ? 0.3 : -0.3 });
    });
  }
};

// ---------------------------------------------------------------- 0.0 – 1.8  hook
impact(fx, 0.0, 1.1, send);
braam(0.0, [17, 24, 29, 32], 1.9, 0.55);
crash(fx, 0.0, 0.12, 2.6, send);
// tension pulse under the line
for (let t = B(0); t < 1.75; t += BEAT) tone(drums, t, 90, 45, 0.25, 0.32, { curve: 7, decay: 9 });
for (let s = 0; s < 10; s++) hat(drums, B(0, s / 4), 0.025 + s * 0.003, { pan: 0.2 });
// strike across "plantilla"
noise(sfx, 1.52, 0.26, 0.16, { bp: 2400, bq: 0.8, env: (k) => Math.sin(Math.PI * Math.min(1, k * 1.3)) * (1 - k * 0.5), pan: -0.4, width: 0.4 });
tone(sfx, 1.52, 900, 2400, 0.22, 0.05, { curve: -2, env: (k) => Math.sin(Math.PI * k) });

// ---------------------------------------------------------------- 1.8 – 4.5  exploded view / build
tone(fx, 1.82, 70, 40, 0.5, 0.4, { curve: 5, decay: 5 });
snare(drums, 1.82, 0.22, send);
whoosh(sfx, 1.85, 0.6, 0.12, { f0: 250, f1: 3200, pan0: -0.3, pan1: 0.3, peak: 0.7, send: sfxSend });
[2.25, 2.37, 2.49, 2.61].forEach((t, k) => tone(sfx, t, 2200 + k * 300, 1900 + k * 300, 0.03, 0.06, { decay: 120, pan: (k - 1.5) * 0.4 }));
// four-on-the-floor filtered kick from bar 1, opening up
for (let b = 0; b < 4; b++) K(B(1, b), 0.55 + b * 0.06);
{
  // rising 16th arp through an opening filter
  const arp = [65, 68, 72, 75, 77, 75, 72, 68];
  for (let s = 0; s < 16; s++) {
    const t = B(1, s / 4);
    const k = s / 16;
    if (t > 4.38) break;
    sawPluck(synth, [arp[s % 8]], t, 0.12 + 0.1 * k, { len: 0.08, fcPeak: 900 + 4000 * k * k, fcBase: 300, decay: 20, voices: 2, send: dsend, sendAmt: 0.4, pan: s % 2 ? 0.3 : -0.3 });
  }
}
pad(synth, [53, 56, 60, 63], 2.5, 4.38, 0.14, { fc: (t) => 300 + 3500 * Math.pow((t - 2.5) / 1.9, 2), attack: 0.4, release: 0.02, send, sendAmt: 0.3 });
riser(fx, 2.5, 4.42, 0.32, { f0: 300, f1: 11000, send });
for (let t = 3.5, i = 0; t < 4.38; i++) {
  snare(drums, t, 0.1 + 0.18 * ((t - 3.5) / 0.9), send);
  t += t < 4.0 ? 0.25 : t < 4.25 ? 0.125 : 0.0625;
}
whoosh(sfx, 3.28, 0.5, 0.1, { f0: 3000, f1: 400, pan0: 0.3, pan1: -0.3, peak: 0.3 });
tone(sfx, 3.8, 160, 60, 0.25, 0.35, { curve: 6, decay: 14 });
noise(sfx, 3.8, 0.03, 0.12, { hp: 1500, decay: 120 });

// ---------------------------------------------------------------- 4.5 – 12.5  montage (4 sites)
for (let i = 0; i < 4; i++) {
  const bar = 2 + i;
  dropBar(bar, LOOP[i], { lead: i >= 2 });
  const S = B(bar);
  impact(fx, S, i === 0 ? 1.1 : 0.7, send);
  crash(fx, S, i === 0 ? 0.13 : 0.09, 2.0, send);
  whoosh(sfx, S - 0.32, 0.36, 0.13, { f0: 400, f1: 6000, peak: 0.92, send: sfxSend });
  // beat-level camera moves
  whoosh(sfx, S + 0.5 - 0.12, 0.22, 0.06, { f0: 1200, f1: 7000, peak: 0.85, pan0: -0.5, pan1: 0.5 });
  whoosh(sfx, S + 1.0 - 0.15, 0.32, 0.05, { f0: 300, f1: 1600, peak: 0.6, pan0: 0, pan1: 0 });
  tone(sfx, S + 1.5, 520, 900, 0.07, 0.07, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.004) * Math.exp(-tt * 40) });
}
braam(B(2), [17, 24, 29], 1.2, 0.35);

// ---------------------------------------------------------------- 12.5 – 16.5  details (filtered)
for (let i = 0; i < 2; i++) {
  const bar = 6 + i;
  const c = CH[["Bbm", "Db"][i]];
  for (let b = 0; b < 4; b++) K(B(bar, b), 0.72);
  clap(drums, B(bar, 1), 0.2, send);
  clap(drums, B(bar, 3), 0.2, send);
  for (let s = 0; s < 16; s++) hat(drums, B(bar, s / 4), 0.05 * (s % 2 ? 0.5 : 0.8), { pan: s % 2 ? 0.3 : -0.2 });
  // precision ticks
  for (let s = 0; s < 16; s++) tone(drums, B(bar, s / 4) + 0.06, 3400, 3200, 0.012, s % 4 === 0 ? 0.05 : 0.025, { decay: 300, pan: s % 2 ? 0.5 : -0.5 });
  for (let b = 0; b < 4; b++) sub(low, B(bar, b + 0.5), c.bass + 12, BEAT * 0.4, 0.4, { drive: 1.6 });
  pad(synth, c.v, B(bar), B(bar + 1) - 0.02, 0.2, { fc: 700 + i * 300, attack: 0.05, release: 0.15, send, sendAmt: 0.4 });
  for (const b of [0, 1.5, 2.5]) sawPluck(synth, c.v, B(bar, b), 0.18, { len: 0.12, fcPeak: 1300, fcBase: 300, decay: 14, send, sendAmt: 0.35 });
}
// macro focus pulls
[12.5, 13.5, 14.5].forEach((t) => {
  whoosh(sfx, t - 0.1, 0.3, 0.06, { f0: 2000, f1: 8000, peak: 0.5, pan0: 0, pan1: 0 });
  tone(sfx, t + 0.08, 1800, 1700, 0.05, 0.04, { decay: 60 });
});

// ---------------------------------------------------------------- 16.5 – 18.5  build ("…se quede atrás")
{
  const c = CH.C;
  for (let t = B(8); t < 18.4; t += t < B(8, 2) ? 0.5 : t < B(8, 3) ? 0.25 : 0.125) K(t, 0.6 + 0.25 * ((t - B(8)) / 2));
  for (let t = B(8), i = 0; t < 18.4; i++) {
    snare(drums, t, 0.12 + 0.22 * ((t - B(8)) / 2), send);
    t += t < B(8, 2) ? 0.25 : t < B(8, 3) ? 0.125 : 0.0625;
  }
  pad(synth, c.v, B(8), 18.4, 0.2, { fc: (t) => 600 + 6000 * Math.pow((t - B(8)) / 1.9, 2), attack: 0.1, release: 0.02, send, sendAmt: 0.4 });
  sub(low, B(8), c.bass + 12, 1.9, 0.3, { glideFrom: c.bass, glideTime: 1.2, drive: 1.5 });
  riser(fx, 16.2, 18.45, 0.38, { f0: 250, f1: 12000, send });
}
// quote: click + price counter ticks
noise(sfx, 13.68, 0.006, 0.13, { hp: 1800, lp: 9000, decay: 700 });
noise(sfx, 13.735, 0.005, 0.06, { hp: 2500, decay: 800 });
for (let i = 0; i < 12; i++) tone(sfx, 13.76 + i * 0.045 * (1 + i * 0.06), 2600 + i * 60, 2500 + i * 60, 0.012, 0.03, { decay: 300, pan: 0.2 });
tone(sfx, 14.33, 1320, 1320, 0.25, 0.05, { decay: 14 });
// competition "falls behind" (visual push-back at ~16.0)
whoosh(sfx, 15.95, 0.9, 0.08, { f0: 2400, f1: 300, peak: 0.25, pan0: 0.4, pan1: -0.4 });

// ---------------------------------------------------------------- 18.5 – 22.5  features drop
dropBar(9, "Fm", { lead: true, bright: 1.1 });
dropBar(10, "Db", { lead: true, bright: 1.1 });
for (const t of [18.5, 19.5, 20.5, 21.5]) {
  impact(fx, t, t === 18.5 ? 1.1 : 0.55, send);
  noise(sfx, t, 0.08, 0.1, { hp: 1200, lp: 7000, decay: 40 });
}
crash(fx, 18.5, 0.14, 2.4, send);
braam(18.5, [17, 24, 29, 32], 1.3, 0.4);
// cut the groove's last half bar for the blackout
for (let i = 0; i < N; i++) {
  const t = i / SR;
  if (t >= 22.05 && t < 22.5) {
    const g = Math.max(0, 1 - (t - 22.05) / 0.04);
    for (const b of [drums, synth, low]) {
      b.L[i] *= g;
      b.R[i] *= g;
    }
  }
}
swell(fx, 21.6, 22.5, 0.22, { notes: [65, 72, 77], send });

// ---------------------------------------------------------------- 22.5 – 29.5  end card
impact(fx, 22.5, 0.85, send);
crash(fx, 22.5, 0.07, 1.4, send);
braam(22.5, [13, 20, 25, 29], 2.0, 0.36);
[77, 80, 84, 89, 92].forEach((n, k) => bell(fx, 22.52 + k * 0.035, n, 0.035, { pan: (k - 2) * 0.35, decay: 2.2, send, sendAmt: 0.9 }));
const endProg = [
  [11, "Db"],
  [12, "Eb"],
  [13, "Fm"],
];
for (const [bar, ch] of endProg) {
  const c = CH[ch];
  K(B(bar), 0.85);
  K(B(bar, 2.5), 0.6);
  snare(drums, B(bar, 2), 0.3, send);
  for (let s = 0; s < 8; s++) hat(drums, B(bar, s / 2), 0.045 * (s % 2 ? 0.6 : 1), { pan: 0.25 });
  sub(low, B(bar), c.bass + 12, 1.2, 0.45, { drive: 1.8 });
  sub(low, B(bar, 2.5), c.bass + 12, 0.6, 0.35, { drive: 1.8 });
  pad(synth, c.v, B(bar), B(bar + 1) - 0.05, 0.2, { fc: 2400, attack: 0.08, release: 0.3, send, sendAmt: 0.45 });
  const tones = c.v.map((n) => n + 12);
  [0, 1, 2, 3, 2, 1, 3, 2].forEach((ix, s) => sawPluck(synth, [tones[ix]], B(bar, s / 2), 0.1, { len: 0.1, fcPeak: 4200, fcBase: 700, decay: 18, voices: 2, send: dsend, sendAmt: 0.6, pan: s % 2 ? 0.35 : -0.35 }));
}
// URL hit
tone(fx, 26.42, 85, 40, 0.9, 0.35, { curve: 5, decay: 3 });
tone(sfx, 26.42, 640, 1000, 0.08, 0.07, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.004) * Math.exp(-tt * 40) });
noise(sfx, 27.95, 0.006, 0.12, { hp: 1800, decay: 700 });
noise(sfx, 28.005, 0.005, 0.06, { hp: 2500, decay: 800 });
// final chord + boom
impact(fx, B(14), 0.8, send);
pad(fx, [53, 60, 63, 68, 72], B(14), TOTAL - 0.5, 0.22, { fc: 1800, attack: 0.02, release: 0.5, send, sendAmt: 0.6 });
sub(fx, B(14), 41, 0.8, 0.4, { release: 0.4 });

// ---------------------------------------------------------------- busses
applyEnv(synth, pumpEnv(N, kicks, 0.55, 0.13));
applyEnv(low, pumpEnv(N, kicks, 0.8, 0.09));
const dl = pingpong(dsend, BEAT * 0.75, 0.32, 0.5, 5000);
dl.mixInto(send, 0.3);
const wet = convolve(send, makeIR(2.0, { pre: 0.015, dark: 0.55 }), 0.45);
filterBus(wet, () => new Biquad("hp", 250, 0.7));
const music = new Bus(N);
drums.mixInto(music, 1);
synth.mixInto(music, 1);
low.mixInto(music, 1);
fx.mixInto(music, 1);
dl.mixInto(music, 1);
wet.mixInto(music, 1);
filterBus(music, () => new Biquad("hs", 3000, 0.6, 3));

const sfxWet = convolve(sfxSend, makeIR(1.2, { pre: 0.01 }), 0.5);
sfxWet.mixInto(sfx, 1);

const vo = voiceBus(TL, N);
mixdown(new URL("../public/audio-intenso.wav", import.meta.url), { music, sfx, vo, total: TOTAL, duckMid: 12, duckWide: 6, musicLufs: -18.5, master: -13.5, voGain: 0.8 });
mixdown(new URL("../out/music-intenso-ref.wav", import.meta.url), { music, sfx, vo: new Bus(N), total: TOTAL, musicLufs: -18.5, master: -15 });
void mtof;
