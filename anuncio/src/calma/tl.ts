import TL from "../timeline/calma.json";

/** Word reveal times (seconds) for a voice-over clip, optionally shifted. */
export const wt = (id: string, shift = 0): number[] => {
  const c = TL.clips.find((x) => x.id === id);
  if (!c) throw new Error(`clip ${id}`);
  return c.words.map((w) => w.t + shift);
};
export const CALMA = TL;
