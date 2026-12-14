import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type Ease = (t: number) => number;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Apple-style curves. Entrances use a long, soft deceleration ("out"),
 * camera moves use symmetric in-out curves, exits accelerate away ("in").
 */
export const E = {
  apple: Easing.bezier(0.25, 0.1, 0.25, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outSoft: Easing.bezier(0.22, 1, 0.36, 1),
  outBack: Easing.bezier(0.34, 1.32, 0.64, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  inOutStrong: Easing.bezier(0.83, 0, 0.17, 1),
  in: Easing.bezier(0.55, 0, 0.9, 0.45),
  linear: (t: number) => t,
};

/** Seconds since the start of the current <Sequence>. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/** 0→1 progress between start and start+dur. */
export const p = (t: number, start: number, dur: number, ease: Ease = E.out) =>
  dur <= 0 ? (t >= start ? 1 : 0) : interpolate(t, [start, start + dur], [0, 1], { ...clamp, easing: ease });

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Rises with `inP`, falls with `outP` – handy for things that appear then leave. */
export const inOut = (t: number, a: number, aDur: number, b: number, bDur: number, ein: Ease = E.out, eout: Ease = E.in) =>
  p(t, a, aDur, ein) * (1 - p(t, b, bDur, eout));

/** Keyframe track: [[time, value, easeIntoThisKey?], ...] – each segment eases into the next key. */
export type Key = [number, number, Ease?];
export const track = (t: number, keys: Key[]): number => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) {
      const k = (e ?? E.inOut)((t - t0) / Math.max(1e-6, t1 - t0));
      return v0 + (v1 - v0) * k;
    }
  }
  return keys[keys.length - 1][1];
};

/** Slow ambient drift so nothing is ever perfectly still. */
export const drift = (t: number, amp = 1, speed = 1, phase = 0) =>
  Math.sin(t * 0.37 * speed + phase) * amp * 0.6 + Math.sin(t * 0.21 * speed + phase * 1.7) * amp * 0.4;

/** Deterministic pseudo random in [0,1). */
export const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Damped spring response (no overshoot when damping ≥ 1). */
export const springy = (t: number, start: number, { freq = 2.2, damping = 0.72 } = {}) => {
  const x = t - start;
  if (x <= 0) return 0;
  const w = 2 * Math.PI * freq;
  if (damping >= 1) return 1 - (1 + w * x) * Math.exp(-w * x);
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * x) * (Math.cos(wd * x) + ((damping * w) / wd) * Math.sin(wd * x));
};
