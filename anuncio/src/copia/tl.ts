import TL from "../timeline/copia.json";

export const wt = (id: string, shift = 0): number[] => {
  const c = TL.clips.find((x) => x.id === id);
  if (!c) throw new Error(`clip ${id}`);
  return c.words.map((w) => w.t + shift);
};
export const COPIA = TL;
export const BAR = 240 / 130;
export const D = TL.grid;
export const bar = (n: number, beat = 0) => D + n * BAR + (beat * BAR) / 4;
/** Warm accent gradient for this ad. */
export const GRAD_HOT = "linear-gradient(92deg, #FFC15E 0%, #FF6A3D 45%, #FF2E7E 100%)";
