import React from "react";
import { E, p } from "../lib/motion";
import { F } from "../lib/fonts";

export type W = {
  /** the word (use "\n" for a line break) */
  w: string;
  /** reveal time in seconds (scene-local) */
  t: number;
  grad?: boolean;
  dim?: boolean;
  style?: React.CSSProperties;
};

export const GRAD_LIGHT = "linear-gradient(92deg, #4F5BD5 0%, #7B5CE6 45%, #C2569F 100%)";
export const GRAD_DARK = "linear-gradient(92deg, #9AA6FF 0%, #C3A3FF 48%, #FFB0D6 100%)";

/**
 * Apple-style word reveal: each word rises a little, sharpens from a blur and fades in,
 * timed to the voice-over. Optional synchronized exit.
 */
export const Words: React.FC<{
  words: W[];
  t: number;
  dur?: number;
  rise?: number;
  blur?: number;
  out?: number;
  outDur?: number;
  dark?: boolean;
  dimColor?: string;
  style?: React.CSSProperties;
  align?: "left" | "center" | "right";
}> = ({ words, t, dur = 0.75, rise = 0.32, blur = 16, out, outDur = 0.4, dark, dimColor, style, align = "center" }) => {
  const grad = dark ? GRAD_DARK : GRAD_LIGHT;
  return (
    <div style={{ textAlign: align, ...style }}>
      {words.map((wd, i) => {
        if (wd.w === "\n") return <br key={i} />;
        const k = p(t, wd.t, dur, E.out);
        const o = out !== undefined ? p(t, out + i * 0.015, outDur, E.in) : 0;
        const vis = k * (1 - o);
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: "inline-block",
                opacity: vis,
                transform: `translateY(${(1 - k) * rise - o * rise * 0.5}em) scale(${0.985 + 0.015 * k})`,
                filter: vis < 0.999 ? `blur(${(1 - k) * blur + o * blur * 0.6}px)` : undefined,
                color: wd.dim ? dimColor : undefined,
                ...(wd.grad
                  ? { backgroundImage: grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.08em" }
                  : null),
                ...wd.style,
              }}
            >
              {wd.w}
            </span>
            {i < words.length - 1 && words[i + 1].w !== "\n" && wd.w !== "\n" ? " " : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Helper: split a sentence ("\n" = line break) into words revealed at `times` (one per word, newlines excluded).
 *  `marks` indices count words only. */
export const ws = (text: string, times: number[], marks: { grad?: number[]; dim?: number[] } = {}): W[] => {
  let wi = 0;
  return text.split(" ").map((w) => {
    if (w === "\n") return { w, t: 0 };
    const out: W = { w, t: times[Math.min(wi, times.length - 1)], grad: marks.grad?.includes(wi), dim: marks.dim?.includes(wi) };
    wi++;
    return out;
  });
};

export const headline = (size: number, color: string): React.CSSProperties => ({
  fontFamily: F.ui,
  fontWeight: 700,
  fontSize: size,
  letterSpacing: "-0.038em",
  lineHeight: 1.04,
  color,
});
