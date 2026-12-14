import TL from "../timeline/intenso.json";

export const wt = (id: string, shift = 0): number[] => {
  const c = TL.clips.find((x) => x.id === id);
  if (!c) throw new Error(`clip ${id}`);
  return c.words.map((w) => w.t + shift);
};
export const INTENSO = TL;
