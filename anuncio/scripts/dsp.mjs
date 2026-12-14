// Offline synthesis + mixing toolkit (44.1 kHz, stereo Float32 buses).
// Everything is deterministic so renders are reproducible.
import fs from "node:fs";

export const SR = 44100;
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const db = (x) => Math.pow(10, x / 20);

let _seed = 12345;
export const rnd = () => ((_seed = (_seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
export const seed = (s) => (_seed = s >>> 0);

export class Bus {
  constructor(n) {
    this.n = n;
    this.L = new Float32Array(n);
    this.R = new Float32Array(n);
  }
  add(i, l, r = l) {
    if (i >= 0 && i < this.n) {
      this.L[i] += l;
      this.R[i] += r;
    }
  }
  mixInto(dst, g = 1) {
    for (let i = 0; i < this.n; i++) {
      dst.L[i] += this.L[i] * g;
      dst.R[i] += this.R[i] * g;
    }
  }
}

const panLR = (pan) => {
  const a = ((pan + 1) * Math.PI) / 4;
  return [Math.cos(a) * 1.4142, Math.sin(a) * 1.4142];
};

// ---------------------------------------------------------------- filters
export class Biquad {
  constructor(type, f, q = 0.707, gainDb = 0) {
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
    this.set(type, f, q, gainDb);
  }
  set(type, f, q = 0.707, gainDb = 0) {
    const w = (2 * Math.PI * Math.min(Math.max(f, 10), SR * 0.47)) / SR;
    const c = Math.cos(w);
    const s = Math.sin(w);
    const al = s / (2 * q);
    const A = Math.pow(10, gainDb / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === "lp") [b0, b1, b2, a0, a1, a2] = [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + al, -2 * c, 1 - al];
    else if (type === "hp") [b0, b1, b2, a0, a1, a2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2, 1 + al, -2 * c, 1 - al];
    else if (type === "bp") [b0, b1, b2, a0, a1, a2] = [al, 0, -al, 1 + al, -2 * c, 1 - al];
    else if (type === "peak") [b0, b1, b2, a0, a1, a2] = [1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A];
    else if (type === "ls") {
      const sq = 2 * Math.sqrt(A) * al;
      [b0, b1, b2, a0, a1, a2] = [A * (A + 1 - (A - 1) * c + sq), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - sq), A + 1 + (A - 1) * c + sq, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - sq];
    } else if (type === "hs") {
      const sq = 2 * Math.sqrt(A) * al;
      [b0, b1, b2, a0, a1, a2] = [A * (A + 1 + (A - 1) * c + sq), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - sq), A + 1 - (A - 1) * c + sq, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - sq];
    }
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = a1 / a0;
    this.a2 = a2 / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

/** Run a filter chain over a bus in place. */
export const filterBus = (bus, mk, from = 0, to = bus.n) => {
  const fl = mk();
  const fr = mk();
  for (let i = from; i < to; i++) {
    bus.L[i] = fl.run(bus.L[i]);
    bus.R[i] = fr.run(bus.R[i]);
  }
};

// ---------------------------------------------------------------- oscillators
const blep = (p, dt) => {
  if (p < dt) {
    p /= dt;
    return p + p - p * p - 1;
  }
  if (p > 1 - dt) {
    p = (p - 1) / dt;
    return p * p + p + p + 1;
  }
  return 0;
};

// ---------------------------------------------------------------- instruments

/** FM electric piano (DX7-style tine + body), with gentle stereo tremolo. */
export const rhodes = (bus, t0, midi, dur, vel = 0.6, { pan = 0, send = null, sendAmt = 0.25, bright = 1 } = {}) => {
  const f = mtof(midi);
  const rel = 0.45;
  const len = Math.floor((dur + rel + 0.05) * SR);
  const s0 = Math.floor(t0 * SR);
  const decay = 0.9 + Math.max(0, midi - 48) * 0.035;
  const [gl, gr] = panLR(pan);
  const trem = 4.2 + (midi % 5) * 0.13;
  const det = 1 + 0.0012 * ((midi * 7) % 3 - 1);
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    const off = t > dur ? Math.exp(-(t - dur) / (rel * 0.35)) : 1;
    const amp = (1 - Math.exp(-t / 0.0025)) * Math.exp(-t * decay) * off * vel;
    if (amp < 1e-5 && t > 0.1) break;
    const I1 = (0.9 + 1.4 * vel * bright) * Math.exp(-t * 2.6) + 0.25;
    const body = Math.sin(2 * Math.PI * f * t + I1 * Math.sin(2 * Math.PI * f * det * t));
    const I2 = 2.2 * vel * bright * Math.exp(-t * 32);
    const tine = Math.sin(2 * Math.PI * f * t + I2 * Math.sin(2 * Math.PI * f * 14 * t)) * Math.exp(-t * 7);
    const v = (body * 0.78 + tine * 0.32) * amp;
    const tr = Math.sin(2 * Math.PI * trem * t) * 0.18;
    bus.add(s0 + j, v * gl * (1 - tr), v * gr * (1 + tr));
    if (send) send.add(s0 + j, v * sendAmt * gl, v * sendAmt * gr);
  }
};

/** Karplus–Strong plucked string (harp / muted guitar / kalimba-ish). */
export const pluck = (bus, t0, midi, vel = 0.5, { pan = 0, decay = 0.9965, bright = 0.55, dur = 2.5, send = null, sendAmt = 0.3 } = {}) => {
  const f = mtof(midi);
  const period = SR / f;
  const N = Math.floor(period);
  const frac = period - N;
  const buf = new Float32Array(N + 2);
  let lp = 0;
  for (let i = 0; i < buf.length; i++) {
    lp = lp + bright * (rnd() - lp);
    buf[i] = lp;
  }
  // remove DC
  let m = 0;
  for (let i = 0; i < buf.length; i++) m += buf[i];
  m /= buf.length;
  for (let i = 0; i < buf.length; i++) buf[i] -= m;
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const [gl, gr] = panLR(pan);
  let idx = 0;
  let prev = 0;
  const ap = (1 - frac) / (1 + frac);
  let apx = 0;
  let apy = 0;
  for (let j = 0; j < len; j++) {
    const y = buf[idx];
    const avg = decay * 0.5 * (y + prev);
    prev = y;
    // fractional-delay allpass for tuning
    const o = ap * avg + apx - ap * apy;
    apx = avg;
    apy = o;
    buf[idx] = o;
    idx = (idx + 1) % N;
    const fade = j < 40 ? j / 40 : 1;
    const end = j > len - 2000 ? (len - j) / 2000 : 1;
    const v = y * vel * fade * end;
    bus.add(s0 + j, v * gl, v * gr);
    if (send) send.add(s0 + j, v * sendAmt * gl, v * sendAmt * gr);
  }
};

/** Mallet / bell (inharmonic additive). */
export const bell = (bus, t0, midi, vel = 0.3, { pan = 0, decay = 1.6, send = null, sendAmt = 0.5, glock = false } = {}) => {
  const f = mtof(midi);
  const parts = glock
    ? [[1, 1, 1], [2.76, 0.45, 2.2], [5.4, 0.22, 3.4], [8.93, 0.1, 5]]
    : [[1, 1, 1], [2.0, 0.28, 1.6], [3.0, 0.12, 2.4], [4.16, 0.08, 3.5], [5.43, 0.05, 4.6]];
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor((decay * 4) * SR);
  const [gl, gr] = panLR(pan);
  for (let j = 0; j < len; j++) {
    const t = j / SR;
    let v = 0;
    for (const [r, a, d] of parts) v += Math.sin(2 * Math.PI * f * r * t) * a * Math.exp((-t * d) / decay);
    v *= vel * (1 - Math.exp(-t / 0.0015));
    bus.add(s0 + j, v * gl, v * gr);
    if (send) send.add(s0 + j, v * sendAmt * gl, v * sendAmt * gr);
  }
};

/** Warm pad: detuned saws through a lowpass, slow attack/release. fc can be a function of absolute time. */
export const pad = (bus, notes, t0, t1, gain, { fc = 1600, q = 0.6, attack = 0.8, release = 1.4, voices = 4, detune = 0.11, send = null, sendAmt = 0.35, width = 1 } = {}) => {
  const s0 = Math.floor(t0 * SR);
  const s1 = Math.floor((t1 + release) * SR);
  const osc = [];
  notes.forEach((n, k) => {
    for (let v = 0; v < voices; v++) {
      const d = voices === 1 ? 0 : (v / (voices - 1) - 0.5) * 2 * detune;
      osc.push({ f: mtof(n + d), p: Math.abs(rnd()), pan: (voices === 1 ? 0 : (v / (voices - 1) - 0.5) * 1.6 * width) * (k % 2 ? -1 : 1) });
    }
  });
  const fl = new Biquad("lp", 1000, q);
  const fr = new Biquad("lp", 1000, q);
  const norm = gain / Math.sqrt(osc.length);
  for (let i = s0; i < s1; i++) {
    const t = i / SR;
    if ((i - s0) % 64 === 0) {
      const c = typeof fc === "function" ? fc(t) : fc;
      fl.set("lp", c, q);
      fr.set("lp", c, q);
    }
    let l = 0;
    let r = 0;
    for (const o of osc) {
      const dt = o.f / SR;
      o.p += dt;
      if (o.p >= 1) o.p -= 1;
      const s = 2 * o.p - 1 - blep(o.p, dt);
      l += s * (1 - o.pan) * 0.5;
      r += s * (1 + o.pan) * 0.5;
    }
    const a = Math.min(1, (t - t0) / attack);
    const env = (a * a * (3 - 2 * a)) * (t > t1 ? Math.max(0, 1 - (t - t1) / release) ** 2 : 1);
    const yl = fl.run(l) * norm * env;
    const yr = fr.run(r) * norm * env;
    bus.add(i, yl, yr);
    if (send) send.add(i, yl * sendAmt, yr * sendAmt);
  }
};

/** Short saw stab / pluck chord with a filter envelope (EDM pluck). */
export const sawPluck = (bus, notes, t0, gain, { len = 0.22, fcPeak = 5000, fcBase = 400, decay = 14, voices = 3, detune = 0.12, send = null, sendAmt = 0.3, pan = 0 } = {}) => {
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor((len + 0.15) * SR);
  const osc = [];
  notes.forEach((m) => {
    for (let v = 0; v < voices; v++) {
      const d = voices === 1 ? 0 : (v / (voices - 1) - 0.5) * 2 * detune;
      osc.push({ f: mtof(m + d), p: Math.abs(rnd()), pan: voices === 1 ? pan : (v / (voices - 1) - 0.5) * 1.4 });
    }
  });
  const fl = new Biquad("lp", fcPeak, 1.1);
  const fr = new Biquad("lp", fcPeak, 1.1);
  const norm = gain / Math.sqrt(osc.length);
  for (let j = 0; j < n; j++) {
    const t = j / SR;
    if (j % 32 === 0) {
      const c = fcBase + (fcPeak - fcBase) * Math.exp(-t * decay);
      fl.set("lp", c, 1.1);
      fr.set("lp", c, 1.1);
    }
    let l = 0;
    let r = 0;
    for (const o of osc) {
      const dt = o.f / SR;
      o.p += dt;
      if (o.p >= 1) o.p -= 1;
      const s = 2 * o.p - 1 - blep(o.p, dt);
      l += s * (1 - o.pan) * 0.5;
      r += s * (1 + o.pan) * 0.5;
    }
    const env = Math.min(1, t / 0.002) * (t < len ? 1 : Math.max(0, 1 - (t - len) / 0.15)) * Math.exp(-t * 2.5);
    const yl = fl.run(l) * norm * env;
    const yr = fr.run(r) * norm * env;
    bus.add(s0 + j, yl, yr);
    if (send) send.add(s0 + j, yl * sendAmt, yr * sendAmt);
  }
};

/** Sine sub / 808 with optional pitch glide and saturation. */
export const sub = (bus, t0, midi, dur, gain, { glideFrom = null, glideTime = 0.04, drive = 1, attack = 0.004, release = 0.08 } = {}) => {
  const f1 = mtof(midi);
  const f0 = glideFrom ? mtof(glideFrom) : f1;
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor((dur + release) * SR);
  let ph = 0;
  for (let j = 0; j < n; j++) {
    const t = j / SR;
    const f = f1 + (f0 - f1) * Math.exp(-t / glideTime);
    ph += (2 * Math.PI * f) / SR;
    const env = Math.min(1, t / attack) * (t > dur ? Math.max(0, 1 - (t - dur) / release) : 1);
    let v = Math.sin(ph) + 0.12 * Math.sin(2 * ph);
    if (drive > 1) v = Math.tanh(v * drive) / Math.tanh(drive);
    v *= env * gain;
    bus.add(s0 + j, v, v);
  }
};

/** Generic noise burst with filters and an envelope function. */
export const noise = (bus, t0, dur, gain, { hp = 0, lp = 0, bp = 0, bq = 1, env = null, decay = 10, attack = 0.001, pan = 0, send = null, sendAmt = 0, width = 0.15 } = {}) => {
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  const h = hp ? [new Biquad("hp", hp), new Biquad("hp", hp)] : null;
  const l = lp ? [new Biquad("lp", lp), new Biquad("lp", lp)] : null;
  const b = bp ? [new Biquad("bp", bp, bq), new Biquad("bp", bp, bq)] : null;
  const [gl, gr] = panLR(pan);
  for (let j = 0; j < n; j++) {
    const t = j / SR;
    const e = env ? env(t / dur, t) : Math.min(1, t / attack) * Math.exp(-t * decay);
    const c = rnd();
    let xl = c + width * rnd();
    let xr = c + width * rnd();
    if (h) {
      xl = h[0].run(xl);
      xr = h[1].run(xr);
    }
    if (l) {
      xl = l[0].run(xl);
      xr = l[1].run(xr);
    }
    if (b) {
      xl = b[0].run(xl);
      xr = b[1].run(xr);
    }
    const vl = xl * e * gain * gl;
    const vr = xr * e * gain * gr;
    bus.add(s0 + j, vl, vr);
    if (send) send.add(s0 + j, vl * sendAmt, vr * sendAmt);
  }
};

/** Sine "tone" with pitch sweep (blips, kicks, toms, risers). */
export const tone = (bus, t0, f0, f1, dur, gain, { curve = 6, decay = 0, attack = 0.002, pan = 0, send = null, sendAmt = 0, env = null } = {}) => {
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  const [gl, gr] = panLR(pan);
  let ph = 0;
  for (let j = 0; j < n; j++) {
    const t = j / SR;
    const k = t / dur;
    const f = f1 + (f0 - f1) * Math.exp(-k * curve);
    ph += (2 * Math.PI * f) / SR;
    const e = env ? env(k, t) : Math.min(1, t / attack) * (decay ? Math.exp(-t * decay) : 1) * (1 - k) ** 0.5;
    const v = Math.sin(ph) * e * gain;
    bus.add(s0 + j, v * gl, v * gr);
    if (send) send.add(s0 + j, v * sendAmt * gl, v * sendAmt * gr);
  }
};

// ---------------------------------------------------------------- drums
export const kickSoft = (bus, t, g = 0.7) => {
  tone(bus, t, 118, 46, 0.42, g, { curve: 9, decay: 7.5 });
  noise(bus, t, 0.012, g * 0.12, { hp: 1500, lp: 6000, decay: 300 });
};
export const kickHard = (bus, t, g = 0.85) => {
  const s0 = Math.floor(t * SR);
  const n = Math.floor(0.5 * SR);
  let ph = 0;
  for (let j = 0; j < n; j++) {
    const tt = j / SR;
    const f = 48 + 150 * Math.exp(-tt * 38) + 30 * Math.exp(-tt * 8);
    ph += (2 * Math.PI * f) / SR;
    const e = Math.min(1, tt / 0.0015) * Math.exp(-tt * 6.5);
    const v = (Math.tanh(Math.sin(ph) * 2.2) / Math.tanh(2.2)) * e * g;
    bus.add(s0 + j, v, v);
  }
  noise(bus, t, 0.008, g * 0.35, { hp: 3000, decay: 500 });
};
export const snap = (bus, t, g = 0.18, send = null) => {
  noise(bus, t, 0.09, g, { bp: 2100, bq: 1.4, decay: 55, send, sendAmt: 0.5 });
  tone(bus, t, 1900, 1500, 0.02, g * 0.25, { decay: 200 });
};
export const clap = (bus, t, g = 0.3, send = null) => {
  for (const o of [0, 0.009, 0.018]) noise(bus, t + o, 0.025, g * 0.8, { bp: 1300, bq: 0.9, decay: 140 });
  noise(bus, t + 0.027, 0.22, g, { bp: 1200, bq: 0.8, decay: 18, send, sendAmt: 0.45 });
};
export const snare = (bus, t, g = 0.35, send = null) => {
  tone(bus, t, 240, 180, 0.12, g * 0.7, { decay: 30 });
  noise(bus, t, 0.25, g, { hp: 1400, lp: 9000, decay: 17, send, sendAmt: 0.35 });
  clap(bus, t, g * 0.45, send);
};
const HAT_F = [205.3, 304.4, 369.6, 522.7, 540, 800];
export const hat = (bus, t, g = 0.06, { open = false, pan = 0.25 } = {}) => {
  const s0 = Math.floor(t * SR);
  const dur = open ? 0.32 : 0.055;
  const n = Math.floor(dur * SR);
  const hp = new Biquad("hp", 7200, 0.8);
  const bp = new Biquad("bp", 10000, 0.9);
  const [gl, gr] = panLR(pan);
  const ph = HAT_F.map(() => Math.random() * 0 + 0);
  for (let j = 0; j < n; j++) {
    const tt = j / SR;
    let x = 0;
    for (let k = 0; k < HAT_F.length; k++) {
      ph[k] += (HAT_F[k] * 1.8) / SR;
      x += ph[k] % 1 < 0.5 ? 1 : -1;
    }
    x = x / 6 + rnd() * 0.5;
    const e = Math.min(1, tt / 0.0008) * Math.exp(-tt * (open ? 9 : 75));
    const v = bp.run(hp.run(x)) * e * g;
    bus.add(s0 + j, v * gl, v * gr);
  }
};
export const shaker = (bus, t, g = 0.05, pan = -0.3) =>
  noise(bus, t, 0.09, g, { hp: 5500, bp: 9000, bq: 0.7, pan, env: (k, tt) => Math.min(1, tt / 0.012) * Math.exp(-tt * 45) });
export const crash = (bus, t, g = 0.12, len = 2.4, send = null) =>
  noise(bus, t, len, g, { hp: 4200, lp: 14000, env: (k, tt) => Math.min(1, tt / 0.002) * Math.exp(-tt * (2.6 / len) * 1.6), send, sendAmt: 0.4, width: 0.6 });

// ---------------------------------------------------------------- fx
export const riser = (bus, t0, t1, g, { f0 = 300, f1 = 9000, send = null } = {}) => {
  const dur = t1 - t0;
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor(dur * SR);
  const bl = new Biquad("bp", f0, 2.5);
  const br = new Biquad("bp", f0, 2.5);
  for (let j = 0; j < n; j++) {
    const k = j / n;
    if (j % 32 === 0) {
      const f = f0 * Math.pow(f1 / f0, k * k);
      bl.set("bp", f, 2.2);
      br.set("bp", f, 2.2);
    }
    const c = rnd();
    const e = Math.pow(k, 2.4) * g;
    const vl = bl.run(c + 0.4 * rnd()) * e;
    const vr = br.run(c + 0.4 * rnd()) * e;
    bus.add(s0 + j, vl, vr);
    if (send) send.add(s0 + j, vl * 0.4, vr * 0.4);
  }
};
export const whoosh = (bus, t, dur, g, { f0 = 400, f1 = 3500, pan0 = -0.7, pan1 = 0.7, peak = 0.55, send = null } = {}) => {
  const s0 = Math.floor(t * SR);
  const n = Math.floor(dur * SR);
  const bl = new Biquad("bp", f0, 1.2);
  const br = new Biquad("bp", f0, 1.2);
  for (let j = 0; j < n; j++) {
    const k = j / n;
    if (j % 32 === 0) {
      const f = k < peak ? f0 * Math.pow(f1 / f0, k / peak) : f1 * Math.pow(f0 / f1, (k - peak) / (1 - peak)) * 1.3;
      bl.set("bp", f, 1.1);
      br.set("bp", f, 1.1);
    }
    const e = (k < peak ? Math.pow(k / peak, 2) : Math.pow(1 - (k - peak) / (1 - peak), 1.6)) * g;
    const pan = pan0 + (pan1 - pan0) * k;
    const [gl, gr] = panLR(pan);
    const c = rnd();
    const vl = bl.run(c + 0.3 * rnd()) * e * gl;
    const vr = br.run(c + 0.3 * rnd()) * e * gr;
    bus.add(s0 + j, vl, vr);
    if (send) send.add(s0 + j, vl * 0.3, vr * 0.3);
  }
};
export const impact = (bus, t, g = 1, send = null) => {
  tone(bus, t, 90, 32, 1.8, 0.9 * g, { curve: 4, decay: 1.8 });
  noise(bus, t, 1.4, 0.35 * g, { lp: 2200, decay: 4, send, sendAmt: 0.7 });
  noise(bus, t, 0.05, 0.4 * g, { hp: 2000, decay: 80 });
};
/** Reverse swell: noise + pitched shimmer rising into t1. */
export const swell = (bus, t0, t1, g, { notes = [], send = null } = {}) => {
  noise(bus, t0, t1 - t0, g * 0.5, { hp: 900, lp: 9000, env: (k) => Math.pow(k, 3), send, sendAmt: 0.5 });
  for (const m of notes) tone(bus, t0, mtof(m), mtof(m), t1 - t0, g * 0.15, { env: (k) => Math.pow(k, 2.5), send, sendAmt: 0.6 });
};

// ---------------------------------------------------------------- effects

/** In-place iterative radix-2 FFT. */
const fft = (re, im, inv) => {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inv ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const ar = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci;
        const ai = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j + len / 2] = re[i + j] - ar;
        im[i + j + len / 2] = im[i + j] - ai;
        re[i + j] += ar;
        im[i + j] += ai;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) {
    re[i] /= n;
    im[i] /= n;
  }
};

/** Synthetic room/hall impulse response (stereo decorrelated, darkening tail). */
export const makeIR = (rt60 = 2.4, { pre = 0.018, dark = 0.6, er = true } = {}) => {
  const n = Math.floor((rt60 * 1.1 + pre) * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const p0 = Math.floor(pre * SR);
  let ll = 0;
  let lr = 0;
  for (let i = p0; i < n; i++) {
    const t = (i - p0) / SR;
    const env = Math.exp((-6.91 * t) / rt60) * Math.min(1, t / 0.006);
    const k = 0.95 - dark * Math.min(0.9, t / rt60); // one-pole coefficient → darker over time
    ll = ll + (1 - k + 0.05) * (rnd() - ll);
    lr = lr + (1 - k + 0.05) * (rnd() - lr);
    L[i] = ll * env;
    R[i] = lr * env;
  }
  if (er) {
    const taps = [[0.011, 0.5], [0.019, 0.38], [0.027, 0.3], [0.037, 0.24], [0.049, 0.18], [0.061, 0.14]];
    taps.forEach(([d, a], k) => {
      const i = p0 + Math.floor(d * SR);
      L[i] += a * (k % 2 ? 0.7 : 1);
      R[i + 37] += a * (k % 2 ? 1 : 0.7);
    });
  }
  let e = 0;
  for (let i = 0; i < n; i++) e += L[i] * L[i] + R[i] * R[i];
  const g = 1 / Math.sqrt(e / 2);
  for (let i = 0; i < n; i++) {
    L[i] *= g;
    R[i] *= g;
  }
  return { L, R };
};

/** FFT convolution of a bus with a stereo IR, returning a new wet bus. */
export const convolve = (bus, ir, wet = 1) => {
  const n = bus.n + ir.L.length;
  let N = 1;
  while (N < n) N <<= 1;
  const out = new Bus(bus.n);
  for (const ch of ["L", "R"]) {
    const ar = new Float64Array(N);
    const ai = new Float64Array(N);
    const br = new Float64Array(N);
    const bi = new Float64Array(N);
    ar.set(bus[ch]);
    br.set(ir[ch]);
    fft(ar, ai, false);
    fft(br, bi, false);
    for (let i = 0; i < N; i++) {
      const r = ar[i] * br[i] - ai[i] * bi[i];
      const im = ar[i] * bi[i] + ai[i] * br[i];
      ar[i] = r;
      ai[i] = im;
    }
    fft(ar, ai, true);
    for (let i = 0; i < bus.n; i++) out[ch][i] = ar[i] * wet;
  }
  return out;
};

/** Tempo-synced ping-pong delay. */
export const pingpong = (bus, time, fb = 0.35, mix = 0.3, lpHz = 4500) => {
  const d = Math.floor(time * SR);
  const out = new Bus(bus.n);
  const bl = new Float32Array(d);
  const br = new Float32Array(d);
  const fl = new Biquad("lp", lpHz);
  const fr = new Biquad("lp", lpHz);
  let k = 0;
  for (let i = 0; i < bus.n; i++) {
    const yl = bl[k];
    const yr = br[k];
    bl[k] = fl.run(bus.R[i] + yr * fb);
    br[k] = fr.run(bus.L[i] + yl * fb);
    k = (k + 1) % d;
    out.L[i] = yl * mix;
    out.R[i] = yr * mix;
  }
  return out;
};

/** Gain envelope that ducks after each trigger time (kick sidechain pump). */
export const pumpEnv = (n, times, depth = 0.6, rel = 0.18) => {
  const g = new Float32Array(n).fill(1);
  for (const t of times) {
    const s0 = Math.floor(t * SR);
    const len = Math.floor(rel * 3 * SR);
    for (let j = 0; j < len && s0 + j < n; j++) {
      const tt = j / SR;
      const a = Math.min(1, tt / 0.004);
      const v = 1 - depth * a * Math.exp(-tt / rel) * (tt < 0.004 ? tt / 0.004 : 1);
      if (s0 + j >= 0) g[s0 + j] = Math.min(g[s0 + j], v);
    }
  }
  return g;
};
export const applyEnv = (bus, env) => {
  for (let i = 0; i < bus.n; i++) {
    bus.L[i] *= env[i];
    bus.R[i] *= env[i];
  }
};

/** Feed-forward RMS compressor (stereo linked). */
export const compress = (bus, { thr = -18, ratio = 3, attack = 0.005, release = 0.12, makeup = 0, knee = 6, key = null } = {}) => {
  const at = Math.exp(-1 / (attack * SR));
  const rl = Math.exp(-1 / (release * SR));
  let env = 0;
  const mk = db(makeup);
  for (let i = 0; i < bus.n; i++) {
    const kx = key ? Math.max(Math.abs(key.L[i]), Math.abs(key.R[i])) : Math.max(Math.abs(bus.L[i]), Math.abs(bus.R[i]));
    const x2 = kx * kx;
    env = x2 > env ? at * env + (1 - at) * x2 : rl * env + (1 - rl) * x2;
    const lvl = 10 * Math.log10(env + 1e-12);
    let over = lvl - thr;
    let gr = 0;
    if (over > knee / 2) gr = over * (1 - 1 / ratio);
    else if (over > -knee / 2) gr = ((over + knee / 2) ** 2 / (2 * knee)) * (1 - 1 / ratio);
    const g = db(-gr) * mk;
    bus.L[i] *= g;
    bus.R[i] *= g;
  }
};

/** Approximate integrated loudness (K-weighted, gated) in LUFS. */
export const lufs = (bus) => {
  const hs = [new Biquad("hs", 1500, 0.707, 4), new Biquad("hs", 1500, 0.707, 4)];
  const hp = [new Biquad("hp", 38, 0.5), new Biquad("hp", 38, 0.5)];
  const blk = Math.floor(0.4 * SR);
  const hop = Math.floor(0.1 * SR);
  const yl = new Float32Array(bus.n);
  const yr = new Float32Array(bus.n);
  for (let i = 0; i < bus.n; i++) {
    yl[i] = hp[0].run(hs[0].run(bus.L[i]));
    yr[i] = hp[1].run(hs[1].run(bus.R[i]));
  }
  const ms = [];
  for (let s = 0; s + blk < bus.n; s += hop) {
    let a = 0;
    for (let i = s; i < s + blk; i++) a += yl[i] * yl[i] + yr[i] * yr[i];
    ms.push(a / blk);
  }
  const L = (m) => -0.691 + 10 * Math.log10(m + 1e-12);
  let g = ms.filter((m) => L(m) > -70);
  const rel = L(g.reduce((a, b) => a + b, 0) / g.length) - 10;
  g = g.filter((m) => L(m) > rel);
  return L(g.reduce((a, b) => a + b, 0) / g.length);
};

/** Look-ahead brickwall limiter. */
export const limit = (bus, ceilingDb = -1.2, look = 0.004, release = 0.08) => {
  const ceil = db(ceilingDb);
  const la = Math.floor(look * SR);
  const n = bus.n;
  const need = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = Math.max(Math.abs(bus.L[i]), Math.abs(bus.R[i]));
    need[i] = p > ceil ? ceil / p : 1;
  }
  // running minimum over the look-ahead window, then smooth release
  const g = new Float32Array(n);
  let cur = 1;
  const rl = Math.exp(-1 / (release * SR));
  for (let i = n - 1; i >= 0; i--) {
    let m = need[i];
    for (let j = 1; j <= la && i + j < n; j++) m = Math.min(m, need[i + j] + (1 - need[i + j]) * (j / la) * 0);
    g[i] = m;
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let m = 1;
    for (let j = 0; j <= la && i + j < n; j++) m = Math.min(m, g[i + j]);
    cur = m < cur ? m : rl * cur + (1 - rl) * m;
    out[i] = cur;
  }
  const dl = new Float32Array(la);
  const dr = new Float32Array(la);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const l = dl[k];
    const r = dr[k];
    dl[k] = bus.L[i];
    dr[k] = bus.R[i];
    k = (k + 1) % la;
    bus.L[i] = Math.max(-ceil, Math.min(ceil, l * out[i]));
    bus.R[i] = Math.max(-ceil, Math.min(ceil, r * out[i]));
  }
};

// ---------------------------------------------------------------- io
export const readWav = (file) => {
  const b = fs.readFileSync(file);
  let off = 12;
  let ch = 1;
  let sr = 44100;
  let bits = 16;
  let data = null;
  while (off < b.length) {
    const id = b.toString("ascii", off, off + 4);
    const len = b.readUInt32LE(off + 4);
    if (id === "fmt ") {
      ch = b.readUInt16LE(off + 10);
      sr = b.readUInt32LE(off + 12);
      bits = b.readUInt16LE(off + 22);
    } else if (id === "data") {
      data = b.subarray(off + 8, off + 8 + len);
      break;
    }
    off += 8 + len + (len % 2);
  }
  if (sr !== SR || bits !== 16) throw new Error(`${file}: need 44.1k/16-bit, got ${sr}/${bits}`);
  const n = data.length / (2 * ch);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    L[i] = data.readInt16LE(i * 2 * ch) / 32768;
    R[i] = ch > 1 ? data.readInt16LE(i * 2 * ch + 2) / 32768 : L[i];
  }
  return { L, R, n };
};

export const writeWav = (file, bus) => {
  const n = bus.n;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const dl = (Math.random() - Math.random()) / 32768; // TPDF dither
    const dr = (Math.random() - Math.random()) / 32768;
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, bus.L[i] + dl)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, bus.R[i] + dr)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
};

/** Voice chain: HP, de-mud, presence, compressor, gentle de-ess. Returns a new bus. */
export const processVoice = (src, { presence = 3, air = 2 } = {}) => {
  const b = new Bus(src.n);
  b.L.set(src.L);
  b.R.set(src.R);
  filterBus(b, () => new Biquad("hp", 85, 0.7));
  filterBus(b, () => new Biquad("peak", 280, 1.0, -2.5));
  filterBus(b, () => new Biquad("peak", 4200, 0.9, presence));
  filterBus(b, () => new Biquad("hs", 9000, 0.7, air));
  compress(b, { thr: -24, ratio: 3.2, attack: 0.004, release: 0.09, makeup: 5 });
  // de-ess: compress only when sibilance band is hot
  const key = new Bus(b.n);
  key.L.set(b.L);
  key.R.set(b.R);
  filterBus(key, () => new Biquad("bp", 7000, 1.2));
  compress(b, { thr: -26, ratio: 2.5, attack: 0.002, release: 0.05, key });
  return b;
};

/** Smoothed envelope follower (for ducking music under the voice). */
export const follower = (bus, attack = 0.02, release = 0.3) => {
  const at = Math.exp(-1 / (attack * SR));
  const rl = Math.exp(-1 / (release * SR));
  const out = new Float32Array(bus.n);
  let e = 0;
  for (let i = 0; i < bus.n; i++) {
    const x = Math.max(Math.abs(bus.L[i]), Math.abs(bus.R[i]));
    e = x > e ? at * e + (1 - at) * x : rl * e + (1 - rl) * x;
    out[i] = e;
  }
  return out;
};
