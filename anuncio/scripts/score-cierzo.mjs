// Cierzo (veterinaria de guardia) — basado en «Noche», 96 BPM, E♭ major. Night intro (celesta, dark pad) that "sunrises" into a warm downtempo groove.
import fs from "node:fs";
import {
  Biquad, Bus, SR, applyEnv, bell, clap, convolve, filterBus, hat, kickSoft, makeIR, noise, pad, pingpong, pluck, pumpEnv,
  rhodes, riser, seed, shaker, snap, sub, swell, tone, whoosh,
} from "./dsp.mjs";
import { mixdown, voiceBus } from "./mix.mjs";

const TL = JSON.parse(fs.readFileSync(new URL("../src/timeline/cierzo.json", import.meta.url)));
const TOTAL = TL.total;
const PILL = TL.clips.find((c) => c.id === 'k8').words[2].t - 0.1; // «La primera llamada…»
const CLICK = 21.75;
const N = Math.ceil((TOTAL + 0.2) * SR);
seed(96);

const BEAT = 60 / 96;
const BAR = BEAT * 4;
const G = TL.grid; // 7.5 – sunrise downbeat; bar -3 starts at 0.0
const B = (bar, beat = 0) => G + bar * BAR + beat * BEAT;

const mus = new Bus(N);
const keys = new Bus(N);
const drums = new Bus(N);
const bass = new Bus(N);
const send = new Bus(N);
const dsend = new Bus(N);
const sfx = new Bus(N);
const sfxSend = new Bus(N);

const CH = {
  Cm9: { bass: 36, v: [55, 58, 62, 63] },
  Abmaj9: { bass: 44, v: [55, 58, 60, 63] },
  Bbsus: { bass: 46, v: [56, 60, 63, 65] },
  Ebmaj9: { bass: 39, v: [55, 58, 62, 65] },
  Fm9: { bass: 41, v: [56, 60, 63, 67] },
  EbG: { bass: 43, v: [55, 58, 62, 65] },
};
const prog = [
  [B(-3), "Cm9"],
  [B(-2), "Abmaj9"],
  [B(-1), "Bbsus"],
  [B(0), "Ebmaj9"],
  [B(1), "Cm9"],
  [B(2), "Abmaj9"],
  [B(3), "Fm9"],
  [B(4), "Bbsus"],
  [B(5), "Ebmaj9"],
];
const chordAt = (t) => {
  let c = prog[0][1];
  for (const [s, k] of prog) if (t >= s - 1e-6) c = k;
  return CH[c];
};

// ---------------------------------------------------------------- pad: dark at night, opening at sunrise
for (let i = 0; i < prog.length; i++) {
  const [s, k] = prog[i];
  const e = i + 1 < prog.length ? prog[i + 1][0] : TOTAL - 0.3;
  const c = CH[k];
  const fc = (t) => {
    if (t < B(-1)) return 650;
    if (t < G) return 650 + 3600 * Math.pow((t - B(-1)) / BAR, 2.2);
    return 2600;
  };
  pad(mus, c.v.map((n) => n - 12).concat([c.v[2] + 12]), s, e, i < 3 ? 0.17 : 0.12, { fc, attack: i === 0 ? 1.4 : 0.4, release: 0.9, send, sendAmt: 0.55, detune: 0.09 });
}

// ---------------------------------------------------------------- night: celesta twinkles + soft felt notes
const stars = [[0.15, 82], [0.9, 79], [1.55, 86], [2.2, 77], [3.0, 84], [3.7, 80], [4.35, 87], [5.05, 82], [5.6, 89], [6.2, 86], [6.75, 91]];
for (const [t, n] of stars) bell(mus, t, n, 0.075, { glock: true, decay: 1.3, pan: Math.sin(t * 3) * 0.6, send, sendAmt: 0.9 });
// felt piano motif in the intro (soft plucked strings)
const motif = [[0, 67], [0.75, 70], [1.5, 74], [2.25, 72]];
for (const bar of [-3, -2]) for (const [b, n] of motif) pluck(keys, B(bar, b), n, 0.16, { bright: 0.32, decay: 0.997, dur: 2.6, pan: -0.15, send, sendAmt: 0.5 });
// sunrise bar: accelerating arpeggio
{
  const arp = [63, 67, 70, 72, 75, 79, 82];
  let t = B(-1);
  let k = 0;
  while (t < G - 0.06) {
    const prog01 = (t - B(-1)) / BAR;
    pluck(keys, t, arp[k % arp.length] + (k > 8 ? 12 : 0), 0.1 + 0.12 * prog01, { bright: 0.5, decay: 0.995, dur: 1.4, pan: k % 2 ? 0.35 : -0.35, send: dsend, sendAmt: 0.45 });
    t += BEAT / 2 - (BEAT / 4) * prog01;
    k++;
  }
}
// heartbeat pulse at night
for (let b = 0; b < 8; b++) {
  const t = B(-3, b * 0.75 + 0.5);
  if (t > B(-1)) break;
  tone(bass, t, 60, 40, 0.3, 0.1, { curve: 6, decay: 10 });
}
sub(bass, 0.0, 36 + 12, B(-2) - 0.05, 0.12, { attack: 1.0, release: 0.3 });
sub(bass, B(-2), 44, BAR - 0.05, 0.14, { attack: 0.5, release: 0.2 });
sub(bass, B(-1), 46, BAR - 0.08, 0.16, { attack: 0.3, release: 0.05 });

// ---------------------------------------------------------------- groove
const kicks = [];
const groove = (bar, { full = true, open = false } = {}) => {
  for (const b of [0, 2.5]) {
    kickSoft(drums, B(bar, b), b === 0 ? 0.6 : 0.42);
    kicks.push(B(bar, b));
  }
  if (full) {
    clap(drums, B(bar, 1), 0.13, send);
    snap(drums, B(bar, 1), 0.12, send);
    clap(drums, B(bar, 3), 0.13, send);
    snap(drums, B(bar, 3), 0.12, send);
  }
  for (let s = 0; s < 16; s++) {
    const acc = s % 4 === 2 ? 1 : s % 2 ? 0.55 : 0.75;
    shaker(drums, B(bar, s / 4) + (s % 2 ? 0.035 : 0), 0.14 * acc, s % 2 ? 0.35 : -0.25);
  }
  for (let s = 1; s < 8; s += 2) hat(drums, B(bar, s / 2) + 0.02, 0.07, { pan: 0.3 });
  if (open) hat(drums, B(bar, 3.5), 0.06, { open: true, pan: -0.2 });
};
for (let b = 0; b <= 3; b++) groove(b, { open: b === 1 || b === 3 });
groove(4, { full: true });
kickSoft(drums, B(5), 0.55);
kicks.push(B(5));
snap(drums, B(9, 1), 0.12, send);
for (let s = 0; s < 10; s++) shaker(drums, B(9, s / 4), 0.1 * (1 - s / 14), s % 2 ? 0.35 : -0.25);
// small fill before the end card
for (let s = 0; s < 4; s++) snap(drums, B(3, 1.25 + s / 4), 0.07 + s * 0.03, send);

// bass line
for (let b = 0; b <= 4; b++) {
  const c = chordAt(B(b) + 0.01);
  const r = c.bass + 12;
  sub(bass, B(b), r, BEAT * 1.6, 0.3, { drive: 1.3 });
  sub(bass, B(b, 2.5), r, BEAT * 0.9, 0.24, { drive: 1.3 });
  if (b < 4) sub(bass, B(b, 3.5), r + 7, BEAT * 0.4, 0.15, { drive: 1.3 });
}
sub(bass, B(5), 39 + 12, 2.0, 0.3, { release: 0.6 });

// rhodes comping
for (let b = 0; b <= 4; b++) {
  const c = chordAt(B(b) + 0.01);
  const pat = b % 2 ? [[0, 1.5], [2, 0.5, 0.7], [2.75, 1.0, 0.8]] : [[0, 1.4], [1.75, 0.5, 0.7], [2.5, 1.3, 0.85]];
  for (const [beat, len, v = 1] of pat) c.v.forEach((n, k) => rhodes(keys, B(b, beat) + k * 0.014, n, len * BEAT, 0.36 * v, { pan: (k - 1.5) * 0.25, send, sendAmt: 0.3, bright: 1.25 }));
}
CH.Ebmaj9.v.concat([70]).forEach((n, k) => rhodes(keys, B(5) + k * 0.05, n, 2.0, 0.38, { pan: (k - 2) * 0.25, send, sendAmt: 0.55 }));

// piano motif returns over the groove (felt piano) – answers each deck card
const hook = [[0, 79], [0.5, 77], [1, 75], [2, 74]];
for (const bar of [1, 2]) for (const [b, n] of hook) pluck(keys, B(bar, b), n - (bar === 3 ? 2 : 0), 0.13, { bright: 0.42, decay: 0.997, dur: 2.0, pan: 0.2, send: dsend, sendAmt: 0.45 });
// 8th-note pluck bed from the sunrise on
{
  const pat = [0, 1, 2, 3, 2, 1, 3, 2];
  let k = 0;
  for (let t = G; t < B(5) - 0.01; t += BEAT / 2, k++) {
    const c = chordAt(t + 0.02);
    pluck(keys, t, c.v[pat[k % 8]] + 12, 0.1 * (k % 2 ? 0.7 : 1), { bright: 0.55, decay: 0.9955, dur: 1.2, pan: k % 2 ? 0.4 : -0.4, send: dsend, sendAmt: 0.4 });
  }
}
applyEnv(keys, pumpEnv(N, kicks, 0.2, 0.17));
applyEnv(mus, pumpEnv(N, kicks, 0.3, 0.22));

// ---------------------------------------------------------------- melodic accents
// sunrise shimmer at the downbeat
[75, 79, 82, 86, 91].forEach((n, k) => bell(mus, G + 0.02 + k * 0.05, n, 0.075, { decay: 2.0, pan: (k - 2) * 0.35, send, sendAmt: 0.85 }));
// deck cards (florece / inspira / acompaña)
for (const [t0, n] of [[8.3, [79, 82, 87]], [11.0, [80, 84, 87]], [13.5, [80, 82, 89]]]) n.forEach((m, k) => bell(mus, t0 + k * 0.2, m, 0.08, { glock: true, decay: 1.2, pan: (k - 1) * 0.4, send, sendAmt: 0.6 }));
// logo chime
[75, 79, 82, 86, 89].forEach((n, k) => bell(mus, 16.3 + 0.04 + k * 0.07, n + 12, 0.1, { decay: 2.2, pan: (k - 2) * 0.35, send, sendAmt: 0.85 }));

// ---------------------------------------------------------------- sound design (scene-synced)
const W = (id, k) => TL.clips.find((c) => c.id === id).words[k].t;
const click = (t, g = 0.15) => {
  noise(sfx, t, 0.006, g, { hp: 1800, lp: 9000, decay: 700 });
  tone(sfx, t + 0.002, 1500, 1100, 0.025, g * 0.5, { decay: 160 });
};
const tink = (t, n = 93, g = 0.07) => bell(sfx, t, n, g, { glock: true, decay: 0.7, send: sfxSend, sendAmt: 0.4 });
// desbloqueo y búsqueda
click(2.02, 0.1);
whoosh(sfx, 2.05, 0.5, 0.04, { f0: 300, f1: 2500, peak: 0.6, send: sfxSend });
for (let i = 0; i < 21; i++) tone(sfx, 2.7 + i * 0.057, 2300 + (i % 3) * 120, 2200, 0.012, 0.022, { decay: 260 });
click(4.55, 0.12);
whoosh(sfx, 4.7, 0.6, 0.05, { f0: 250, f1: 3200, peak: 0.7, send: sfxSend });
// toque en «Llamar a urgencias» y tono de llamada
const TOQUE = W('k3', 7);
click(TOQUE, 0.14);
[0, 0.55].forEach((d) => { tone(sfx, TOQUE + 0.35 + d, 425, 425, 0.32, 0.035, { decay: 6 }); });
// amanecer
swell(sfx, 6.1, G, 0.08, { notes: [70, 74, 79], send: sfxSend });
tone(sfx, G, 70, 38, 1.0, 0.22, { curve: 4, decay: 2.5 });
// entradas de cada plano
for (const t of [8.0, 10.75, 13.35]) whoosh(sfx, t - 0.1, 0.5, 0.08, { f0: 300, f1: 4200, peak: 0.6, pan0: 0, pan1: 0, send: sfxSend });
// fichas que salen del móvil (día y hora)
for (const t of [11.5, 12.9]) { click(t - 0.05, 0.1); tink(t + 0.05, 94, 0.06); }
// cierre
riser(sfx, 15.3, 16.28, 0.05, { f0: 500, f1: 8000, send: sfxSend });
tone(sfx, 16.3, 80, 35, 1.6, 0.28, { curve: 4, decay: 2 });
tone(sfx, PILL, 620, 1000, 0.07, 0.07, { curve: -3, env: (k, tt) => Math.min(1, tt / 0.004) * Math.exp(-tt * 45), send: sfxSend, sendAmt: 0.3 });
click(CLICK, 0.13);

// ---------------------------------------------------------------- busses
const music = new Bus(N);
const dl = pingpong(dsend, BEAT * 0.75, 0.4, 0.55, 4200);
dl.mixInto(send, 0.4);
const wet = convolve(send, makeIR(3.0, { pre: 0.025, dark: 0.6 }), 0.55);
filterBus(wet, () => new Biquad("hp", 200, 0.7));
for (const b of [mus, keys, dl, drums, bass, wet]) b.mixInto(music, 1);
filterBus(music, () => new Biquad("peak", 420, 0.8, -3));
filterBus(music, () => new Biquad("peak", 3200, 0.9, 2.5));
filterBus(music, () => new Biquad("hs", 6000, 0.7, 2));
const sfxWet = convolve(sfxSend, makeIR(1.6, { pre: 0.015 }), 0.5);
sfxWet.mixInto(sfx, 1);

const vo = voiceBus(TL, N);
mixdown(new URL("../public/audio-cierzo.wav", import.meta.url), { music, sfx, vo, total: TOTAL, duckMid: 9, duckWide: 4, musicLufs: -20, master: -14 });
mixdown(new URL("../out/music-cierzo-ref.wav", import.meta.url), { music, sfx, vo: new Bus(N), total: TOTAL, musicLufs: -20, master: -16 });
