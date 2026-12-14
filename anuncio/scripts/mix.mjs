// Final mixdown shared by both ads: VO chain, spectral ducking, master bus, loudness.
import { Biquad, Bus, SR, compress, convolve, db, filterBus, follower, limit, lufs, makeIR, processVoice, readWav, writeWav } from "./dsp.mjs";

const VO_DIR = new URL("./vo/", import.meta.url);

/** Place VO clips (from the timeline JSON) on a bus, with tiny fades at the edges. */
export const voiceBus = (timeline, N) => {
  const raw = new Bus(N);
  for (const c of timeline.clips) {
    const w = readWav(new URL(`${c.file}.wav`, VO_DIR));
    const a = Math.floor(c.from * SR);
    const z = Math.min(w.n, Math.floor(c.to * SR));
    const s0 = Math.floor((c.at) * SR);
    const fade = Math.floor(0.012 * SR);
    for (let i = a; i < z; i++) {
      const k = Math.min(1, (i - a) / fade, (z - i) / fade);
      raw.add(s0 + (i - a), w.L[i] * k, w.R[i] * k);
    }
  }
  return processVoice(raw);
};

/**
 * music: un-ducked music bus; sfx: sound design bus; vo: processed voice bus.
 * Music is ducked harder in the 300 Hz – 5 kHz band (where the voice lives) than in lows/highs.
 */
export const mixdown = (out, { music, sfx, vo, total, duckMid = 9, duckWide = 4.5, voGain = 0, musicLufs = -19, master = -14, roomVo = 0.04 }) => {
  const N = music.n;
  // normalise music to a reference loudness so the balance is predictable
  const ml = lufs(music);
  const mg = db(musicLufs - ml);
  // split music into low / mid / high
  const low = new Bus(N);
  const mid = new Bus(N);
  const high = new Bus(N);
  low.L.set(music.L);
  low.R.set(music.R);
  high.L.set(music.L);
  high.R.set(music.R);
  filterBus(low, () => new Biquad("lp", 300, 0.707));
  filterBus(low, () => new Biquad("lp", 300, 0.707));
  filterBus(high, () => new Biquad("hp", 5000, 0.707));
  filterBus(high, () => new Biquad("hp", 5000, 0.707));
  for (let i = 0; i < N; i++) {
    mid.L[i] = music.L[i] - low.L[i] - high.L[i];
    mid.R[i] = music.R[i] - low.R[i] - high.R[i];
  }
  // voice envelope → ducking gains
  const env = follower(vo, 0.015, 0.35);
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, env[i]);
  const thr = peak * 0.08;
  const sum = new Bus(N);
  const vg = db(voGain);
  // a whisper of room on the voice so it sits in the same space as the music
  const room = convolve(vo, makeIR(0.6, { pre: 0.008, dark: 0.7 }), roomVo);
  for (let i = 0; i < N; i++) {
    const k = thr > 0 ? Math.min(1, env[i] / thr) : 0;
    const gm = db(-duckMid * k);
    const gw = db(-duckWide * k);
    const t = i / SR;
    const fade = t > total - 0.6 ? Math.max(0, (total - t) / 0.6) : 1;
    sum.L[i] = ((low.L[i] + high.L[i]) * gw + mid.L[i] * gm) * mg * fade + sfx.L[i] * fade + (vo.L[i] + room.L[i]) * vg;
    sum.R[i] = ((low.R[i] + high.R[i]) * gw + mid.R[i] * gm) * mg * fade + sfx.R[i] * fade + (vo.R[i] + room.R[i]) * vg;
  }
  // master: HP, gentle glue, loudness, limiter
  filterBus(sum, () => new Biquad("hp", 28, 0.7));
  compress(sum, { thr: -16, ratio: 1.8, attack: 0.012, release: 0.2 });
  const l0 = lufs(sum);
  const g = db(master - l0);
  for (let i = 0; i < N; i++) {
    sum.L[i] *= g;
    sum.R[i] *= g;
  }
  limit(sum, -1.2);
  writeWav(out, sum);
  console.log(String(out).split("/").pop(), "music in", ml.toFixed(1), "LUFS → final", lufs(sum).toFixed(1), "LUFS");
  return sum;
};
