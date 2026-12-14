// Ad A "Calma" — 90 BPM, D major. Neo-soul electric piano, plucked arpeggio, soft groove.
// Every accent is placed on the scene grid from src/timeline/calma.json.
import fs from "node:fs";
import {
  Bus, SR, bell, convolve, crash, filterBus, Biquad, hat, kickSoft, makeIR, mtof, noise, pad, pingpong, pluck,
  pumpEnv, applyEnv, rhodes, riser, seed, shaker, snap, clap, sub, swell, tone, whoosh,
} from "./dsp.mjs";
import { mixdown, voiceBus } from "./mix.mjs";

const TL = JSON.parse(fs.readFileSync(new URL("../src/timeline/calma.json", import.meta.url)));
const TOTAL = TL.total;
const N = Math.ceil((TOTAL + 0.2) * SR);
seed(90);

const BEAT = 60 / 90;
const BAR = BEAT * 4;
const G = TL.grid; // 6.0 – first downbeat of the groove (the reveal)
const B = (bar, beat = 0) => G + bar * BAR + beat * BEAT;

const mus = new Bus(N); // dry instruments
const keys = new Bus(N); // rhodes + pluck (pumped lightly)
const drums = new Bus(N);
const bass = new Bus(N);
const send = new Bus(N); // reverb send
const dsend = new Bus(N); // delay send
const sfx = new Bus(N);
const sfxSend = new Bus(N);

// ---------------------------------------------------------------- harmony
const CH = {
  Bm9: { bass: 35, v: [62, 66, 69, 73] },
  A11: { bass: 33, v: [55, 59, 62, 64] },
  Dmaj9: { bass: 38, v: [54, 57, 61, 64] },
  Gmaj9: { bass: 31, v: [54, 57, 59, 62] },
  DF: { bass: 42, v: [57, 62, 64, 66] },
  Em9: { bass: 40, v: [55, 59, 62, 66] },
};
// [startTime, chord]
const prog = [
  [0, "Bm9"],
  [B(-1), "A11"],
  [B(0), "Dmaj9"],
  [B(1), "Gmaj9"],
  [B(2), "DF"],
  [B(3), "Em9"],
  [B(4), "Gmaj9"],
  [B(5), "Bm9"],
  [B(6), "Gmaj9"],
  [B(7), "A11"],
  [B(8), "Dmaj9"],
  [B(9), "Gmaj9"],
  [B(10), "Dmaj9"],
];
const chordAt = (t) => {
  let c = prog[0][1];
  for (const [s, k] of prog) if (t >= s - 1e-6) c = k;
  return CH[c];
};

// ---------------------------------------------------------------- pad (whole piece)
for (let i = 0; i < prog.length; i++) {
  const [s, k] = prog[i];
  const e = i + 1 < prog.length ? prog[i + 1][0] : TOTAL - 0.4;
  const c = CH[k];
  const fc = (t) => {
    if (t < G) return 900 + 1500 * Math.pow(Math.max(0, (t - 2.5) / (G - 2.5)), 2); // opens into the reveal
    if (t > B(6) && t < B(8)) return 2100 + 1300 * ((t - B(6)) / (B(8) - B(6)));
    return 2000;
  };
  pad(mus, c.v.map((n) => n - 12).concat([c.v[3]]), s, e, i === 0 ? 0.16 : 0.13, { fc, attack: i === 0 ? 1.0 : 0.35, release: 0.9, send, sendAmt: 0.5 });
}

// ---------------------------------------------------------------- rhodes
const comp = (bar, pattern, vel = 0.42) => {
  const c = chordAt(B(bar) + 0.01);
  for (const [beat, len, v = 1] of pattern) {
    c.v.forEach((n, k) => rhodes(keys, B(bar, beat) + k * 0.012, n, len * BEAT, vel * v * (k === 3 ? 1.05 : 0.9), { pan: (k - 1.5) * 0.25, send, sendAmt: 0.28, bright: 1.35 }));
  }
};
// intro: rolled chords
CH.Bm9.v.forEach((n, k) => rhodes(keys, 0.02 + k * 0.07, n, 3.1, 0.4, { pan: (k - 1.5) * 0.3, send, sendAmt: 0.4 }));
CH.A11.v.forEach((n, k) => rhodes(keys, B(-1) + k * 0.07, n, 2.5, 0.38, { pan: (k - 1.5) * 0.3, send, sendAmt: 0.4 }));
const P1 = [[0, 1.4], [1.5, 0.45, 0.7], [2.5, 1.3, 0.85]];
const P2 = [[0, 1.4], [1.75, 0.4, 0.7], [2.5, 0.45, 0.75], [3.25, 0.6, 0.6]];
for (let b = 0; b <= 7; b++) comp(b, b % 2 ? P2 : P1, b >= 6 ? 0.47 : 0.42);
// end card: open chord, then final long chord
comp(8, [[0, 2.8], [2.75, 1.0, 0.6]], 0.46);
comp(9, [[0, 3.6]], 0.4);
CH.Dmaj9.v.concat([69]).forEach((n, k) => rhodes(keys, B(10) + k * 0.05, n, 3.0, 0.42, { pan: (k - 2) * 0.25, send, sendAmt: 0.5 }));

// ---------------------------------------------------------------- plucked arpeggio (from the first second)
{
  const pat = [0, 1, 2, 3, 2, 1, 3, 2];
  const start = 0.0;
  const end = B(10) + BAR * 0.5;
  for (let t = start, k = 0; t < end - 0.01; t += BEAT / 2, k++) {
    const c = chordAt(t + 0.02);
    const note = c.v[pat[k % 8]] + 12;
    const intro = t < G ? 0.55 + 0.45 * (t / G) : 1;
    const accent = k % 2 === 0 ? 1 : 0.72;
    pluck(keys, t, note, 0.2 * intro * accent, { pan: k % 2 ? 0.35 : -0.35, decay: 0.9955, bright: 0.62, dur: 1.4, send: dsend, sendAmt: 0.5 });
  }
}

// ---------------------------------------------------------------- bass
const bassLine = (bar, hits) => {
  const c = chordAt(B(bar) + 0.01);
  for (const [beat, len, oct = 0, g = 1] of hits) sub(bass, B(bar, beat), c.bass + 12 + oct, len * BEAT, 0.3 * g, { drive: 1.3, release: 0.06 });
};
sub(bass, 0.0, 35 + 12, B(-1) - 0.05, 0.22, { attack: 1.2, release: 0.2 });
sub(bass, B(-1), 33 + 12, BAR - 0.08, 0.26, { attack: 0.6, release: 0.1 });
for (let b = 0; b <= 8; b++) bassLine(b, [[0, 1.5], [1.75, 0.6, 0, 0.75], [2.5, 1.0], [3.5, 0.45, 12, 0.55]]);
bassLine(9, [[0, 3.5]]);
sub(bass, B(10), 38 + 12, 3.0, 0.42, { release: 0.8 });

// ---------------------------------------------------------------- drums
const kicks = [];
const groove = (bar, { full = true, claps = false } = {}) => {
  const k = [0, 1.75, 2.5];
  for (const b of k) {
    kickSoft(drums, B(bar, b), b === 0 ? 0.5 : 0.38);
    kicks.push(B(bar, b));
  }
  if (full) {
    snap(drums, B(bar, 1), 0.2, send);
    snap(drums, B(bar, 3), 0.2, send);
    if (claps) {
      clap(drums, B(bar, 1), 0.12, send);
      clap(drums, B(bar, 3), 0.12, send);
    }
  }
  for (let s = 0; s < 16; s++) {
    const swing = s % 2 ? 0.045 : 0;
    const acc = s % 4 === 2 ? 1 : s % 2 ? 0.55 : 0.75;
    shaker(drums, B(bar, s / 4) + swing, 0.15 * acc, s % 2 ? 0.35 : -0.25);
  }
  if (full) for (let s = 1; s < 8; s += 2) hat(drums, B(bar, s / 2) + 0.03, 0.09, { pan: 0.3 });
};
for (let b = 0; b <= 7; b++) groove(b, { claps: b >= 6 });
// lift into the carousel and the end card
hat(drums, B(2, 3.5), 0.05, { open: true });
hat(drums, B(5, 3.5), 0.05, { open: true });
groove(8, { claps: true });
// bar 9: thinning out
kickSoft(drums, B(9), 0.6);
kicks.push(B(9));
snap(drums, B(9, 1), 0.16, send);
snap(drums, B(9, 3), 0.14, send);
for (let s = 0; s < 12; s++) shaker(drums, B(9, s / 4) + (s % 2 ? 0.045 : 0), 0.045 * (1 - s / 16), s % 2 ? 0.35 : -0.25);
// fill before end card
for (let s = 0; s < 4; s++) snap(drums, B(7, 3 + s / 4), 0.09 + s * 0.03, send);

// side-chain pump on keys/pad from the kicks (gentle)
applyEnv(keys, pumpEnv(N, kicks, 0.18, 0.16));
applyEnv(mus, pumpEnv(N, kicks, 0.25, 0.2));

// ---------------------------------------------------------------- melodic accents
// carousel bells – one figure per site
const fig = [
  [3, [71, 74, 78]],
  [4, [69, 74, 78]],
  [5, [69, 73, 78]],
];
for (const [bar, notes] of fig) notes.forEach((n, k) => bell(mus, B(bar, k * 0.5), n + 12, 0.11, { pan: (k - 1) * 0.4, decay: 1.2, send, sendAmt: 0.6, glock: true }));
// reveal shimmer (6.0)
[74, 78, 81, 85].forEach((n, k) => bell(mus, G + k * 0.045, n + 12, 0.07, { pan: (k - 1.5) * 0.4, decay: 1.6, send, sendAmt: 0.8 }));
// logo chime (end card)
[74, 78, 81, 85, 88].forEach((n, k) => bell(mus, B(8) + 0.04 + k * 0.07, n + 12, 0.11, { pan: (k - 2) * 0.35, decay: 2.2, send, sendAmt: 0.8 }));
bell(mus, B(10), 86, 0.08, { decay: 2.5, send, sendAmt: 0.9 });

// ---------------------------------------------------------------- sound design (scene-synced)
const tick = (t, g = 0.05) => {
  tone(sfx, t, 3200 + Math.random() * 900, 2600, 0.012, g, { decay: 300, pan: (Math.random() - 0.5) * 0.3 });
  noise(sfx, t, 0.006, g * 0.5, { hp: 3000, decay: 600 });
};
const click = (t, g = 0.16) => {
  noise(sfx, t, 0.006, g, { hp: 1800, lp: 9000, decay: 700 });
  tone(sfx, t + 0.002, 1500, 1100, 0.025, g * 0.5, { decay: 160 });
  noise(sfx, t + 0.055, 0.005, g * 0.5, { hp: 2500, decay: 800 });
};
const pop = (t, g = 0.09, f = 620) => tone(sfx, t, f, f * 1.6, 0.07, g, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.004) * Math.exp(-tt * 45), send: sfxSend, sendAmt: 0.3 });
const tink = (t, n = 93, g = 0.07) => bell(sfx, t, n, g, { glock: true, decay: 0.7, send: sfxSend, sendAmt: 0.4 });

// typing "dentista en valencia" — 20 chars
const query = "dentista en valencia";
for (let i = 0; i < query.length; i++) tick(0.35 + i * 0.07 + (i % 3) * 0.006, query[i] === " " ? 0.035 : 0.05);
[1.95, 2.03, 2.11].forEach((t, k) => pop(t, 0.06, 560 + k * 70));
whoosh(sfx, 3.4, 0.5, 0.05, { f0: 600, f1: 3000 });
click(5.72);
// reveal
whoosh(sfx, 5.55, 0.65, 0.12, { f0: 300, f1: 4500, pan0: 0, pan1: 0, peak: 0.75, send: sfxSend });
swell(sfx, 4.9, 6.0, 0.09, { notes: [69, 73, 76], send: sfxSend });
tone(sfx, 6.0, 70, 38, 1.1, 0.25, { curve: 4, decay: 2.5 });
whoosh(sfx, 7.3, 0.7, 0.06, { f0: 450, f1: 2600, pan0: -0.3, pan1: 0.4 });
whoosh(sfx, 9.95, 0.9, 0.05, { f0: 300, f1: 1800, pan0: 0.2, pan1: -0.2 });
// booking interaction
click(11.3);
click(11.95);
click(12.6);
[88, 95].forEach((n, k) => tink(12.95 + k * 0.11, n, 0.08));
// carousel transitions
for (const tt of [13.7, 16.2, 18.85]) whoosh(sfx, tt, 0.55, 0.1, { f0: 350, f1: 4200, send: sfxSend });
// features
whoosh(sfx, 21.75, 0.5, 0.09, { f0: 400, f1: 4000 });
for (let i = 0; i < 9; i++) tick(22.1 + i * 0.09, 0.025 + i * 0.003);
tink(22.92, 98, 0.07);
whoosh(sfx, 23.05, 0.55, 0.06, { f0: 300, f1: 2400, pan0: 0, pan1: 0 });
[24.55, 24.95, 25.35].forEach((t, k) => tink(t, [86, 90, 93][k], 0.065));
// end card
riser(sfx, 25.9, B(8) - 0.02, 0.05, { f0: 500, f1: 8000, send: sfxSend });
tone(sfx, B(8), 80, 35, 1.6, 0.3, { curve: 4, decay: 2 });
pop(33.28, 0.075, 700);
click(34.6, 0.13);

// ---------------------------------------------------------------- busses → music
const music = new Bus(N);
// delay on plucks
const dl = pingpong(dsend, BEAT * 0.75, 0.38, 0.55, 3800);
// reverb
const hall = makeIR(2.8, { pre: 0.022, dark: 0.65 });
dl.mixInto(send, 0.4);
const wet = convolve(send, hall, 0.55);
filterBus(wet, () => new Biquad("hp", 220, 0.7));
mus.mixInto(music, 1);
keys.mixInto(music, 1);
dl.mixInto(music, 1);
drums.mixInto(music, 1);
bass.mixInto(music, 1);
wet.mixInto(music, 1);
filterBus(music, () => new Biquad("hs", 2500, 0.6, 3.5));

const sfxWet = convolve(sfxSend, makeIR(1.6, { pre: 0.015 }), 0.5);
sfxWet.mixInto(sfx, 1);

const vo = voiceBus(TL, N);
mixdown(new URL("../public/audio-calma.wav", import.meta.url), { music, sfx, vo, total: TOTAL, duckMid: 9, duckWide: 4, musicLufs: -20, master: -14 });
// music-only reference (for checking the arrangement)
mixdown(new URL("../out/music-calma-ref.wav", import.meta.url), { music, sfx, vo: new Bus(N), total: TOTAL, musicLufs: -20, master: -16 });
void mtof;
void crash;
