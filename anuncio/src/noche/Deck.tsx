import React from "react";
import { E, mix, p } from "../lib/motion";
import { MotionBlur } from "../ui/Fx";
import { Place, PHONE_H, PHONE_W, SitePhone, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { wt } from "./tl";

const CARDS = [
  { id: "amapola", land: 12.45, clip: "c5a", text: "Una web que florece.", grad: [3] },
  { id: "albar", land: 14.95, clip: "c5b", text: "Una que inspira.", grad: [2] },
  { id: "abril", land: 17.45, clip: "c5c", text: "Una que acompaña.", grad: [2] },
];

/** Wallet-style stack: each new site rises from below and lands on top; older cards step back. */
export const Deck: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < 12.2 || t > 20.6) return null;
  const exit = p(t, 19.75, 0.6, E.inOut);
  const cy = v ? 1240 : 650;
  const base = v ? 1.08 : 0.68;
  const stepY = v ? 78 : 66;

  return (
    <>
      {CARDS.map((c, i) => {
        const ins = p(t, c.land - 0.1, 0.75, E.out);
        const insPrev = p(t - 1 / 60, c.land - 0.1, 0.75, E.out);
        if (ins <= 0) return null;
        // how many newer cards have landed on top of this one
        const depth = CARDS.reduce((a, cc, j) => (j > i ? a + p(t, cc.land - 0.1, 0.75, E.out) : a), 0);
        const y0 = H + (v ? 1100 : 700);
        const y = mix(y0, cy, ins) - depth * stepY - exit * (v ? 1700 : 1000) * (1 + i * 0.12);
        const yPrev = mix(y0, cy, insPrev);
        const scale = base * (1 - 0.075 * depth) * mix(1.06, 1, ins);
        const rx = mix(-24, 0, ins) + depth * 4;
        const dim = Math.min(0.55, depth * 0.24);
        return (
          <MotionBlur key={c.id} dx={0} dy={(y - yPrev) * 0.8} style={{ position: "absolute", inset: 0, zIndex: 10 + i }}>
            <Place x={W / 2} y={y} w={v ? PHONE_W : WIN_W} h={v ? PHONE_H : winH(780)} scale={scale} rx={rx} persp={2200}>
              <div style={{ position: "relative" }}>
                {v ? <SitePhone id={c.id} t={t - c.land + 0.35} scroll={mix(0, 160, p(t, c.land + 0.6, 1.8, E.inOutSoft))} /> : <SiteWindow id={c.id} t={t - c.land + 0.35} vh={780} scroll={mix(0, 120, p(t, c.land + 0.6, 1.8, E.inOutSoft))} />}
                <div style={{ position: "absolute", inset: 0, borderRadius: v ? 66 : 16, background: `rgba(20,20,30,${dim})`, pointerEvents: "none" }} />
              </div>
            </Place>
          </MotionBlur>
        );
      })}
      {/* phrase per card */}
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 330 : 116, ...headline(v ? 84 : 76, "#1D1D1F"), opacity: 1 - exit }}>
        {CARDS.map((c, i) => {
          const times = wt(c.clip, -0.05);
          const next = i + 1 < CARDS.length ? CARDS[i + 1].land - 0.2 : 19.7;
          return (
            <div key={c.id} style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
              <Words t={t} out={next} outDur={0.3} words={ws(c.text, times, { grad: c.grad })} />
            </div>
          );
        })}
      </div>
    </>
  );
};
