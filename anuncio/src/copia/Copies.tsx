import React from "react";
import { E, mix, p, rand, springy } from "../lib/motion";
import { Place, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { TemplateCard } from "../intenso/Middle";
import { HotWords } from "./Hook";
import { bar, wt } from "./tl";

const ORIG = ["obsidiana", "compas", "obra", "ambar"];

/** 17.67 – 21.4 s: copies flood the screen… then crumble; the four originals remain. */
export const Copies: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  const S = bar(7);
  const P = bar(8) - 0.05; // "Pero…"
  const END = bar(9);
  if (t < S - 0.1 || t >= END + 0.05) return null;
  const d9 = wt("d9", -0.04);
  const enter = p(t, S - 0.08, 0.35, E.out);
  const exitAll = p(t, END - 0.35, 0.33, E.in);

  // grid of clones
  const cols = v ? 5 : 7;
  const rows = v ? 9 : 5;
  const cw = v ? 230 : 290;
  const ch = cw * 0.62;
  const gx = cw + (v ? 18 : 22);
  const gy = ch + (v ? 18 : 22);
  const fall = (i: number) => {
    const tt = t - P - rand(i) * 0.35;
    return tt > 0 ? tt : 0;
  };
  const crumble = p(t, P, 0.6, E.in);

  // originals 2×2
  const ow = v ? 470 : 560;
  const oScale = ow / WIN_W;
  const ox = v ? 250 : 300;
  const oy = v ? 175 : 185;
  const glow = p(t, P + 0.2, 0.6, E.out);
  const converge = p(t, END - 0.45, 0.42, E.inOut);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exitAll * 0.3 }}>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const r = Math.floor(i / cols) - (rows - 1) / 2;
        const c = (i % cols) - (cols - 1) / 2;
        // keep the centre 2×2 area free for the originals
        if (Math.abs(r) < (v ? 1.5 : 1) && Math.abs(c) < 1.5) return null;
        const dist = Math.hypot(r, c);
        const at = bar(7, 0.6) + dist * 0.07;
        const k = Math.min(1.05, springy(t, at, { freq: 2.6, damping: 0.65 }));
        if (k <= 0.001) return null;
        const f = fall(i);
        const y = H / 2 + r * gy + 0.5 * 2600 * f * f;
        const x = W / 2 + c * gx + (rand(i + 50) - 0.5) * 300 * f;
        const rot = (rand(i + 9) - 0.5) * 90 * f;
        const o = Math.min(1, k * 1.5) * (1 - p(t, P + 0.15, 0.8)) * 0.85;
        if (o <= 0.001) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x - cw / 2, top: y - ch / 2, transform: `scale(${mix(0.6, 1, Math.min(1, k))}) rotate(${rot}deg)`, opacity: o, filter: `grayscale(1) brightness(${mix(0.85, 0.5, crumble)})` }}>
            <TemplateCard w={cw} h={ch} seed={i} />
          </div>
        );
      })}
      {ORIG.map((id, i) => {
        const c = i % 2 ? 1 : -1;
        const r = i < 2 ? -1 : 1;
        const k = p(t, S - 0.05 + i * 0.05, 0.4, E.outBack);
        const x = W / 2 + c * ox * mix(1, 0, converge);
        const y = H / 2 + r * oy * mix(1, 0, converge) + (v ? 40 : 30);
        return (
          <Place key={id} x={x} y={y} w={WIN_W} h={winH(840)} scale={oScale * mix(0.8, 1, k) * mix(1, 1.06, glow) * mix(1, 0.5, converge)} opacity={Math.min(1, k * 1.4) * enter * (1 - converge)} zIndex={5}>
            <div style={{ borderRadius: 16, boxShadow: `0 0 ${110 * glow}px rgba(255,106,61,${0.45 * glow})` }}>
              <SiteWindow id={id} t={10} />
            </div>
          </Place>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 260 : 96, transform: "translateY(-50%)", zIndex: 8 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <HotWords t={t} out={P - 0.24} size={v ? 92 : 84} align="center" words={[{ w: "Te", t: d9[0] }, { w: "van", t: d9[1] }, { w: "a", t: d9[2] }, { w: "copiar.", t: d9[3], hot: true }]} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <HotWords
            t={t}
            out={END - 0.3}
            size={v ? 92 : 84}
            align="center"
            words={v ? [{ w: "Pero", t: d9[4] }, { w: "nunca", t: d9[5] }, { w: "", t: 0, br: true }, { w: "será", t: d9[6] }, { w: "lo", t: d9[7] }, { w: "mismo.", t: d9[8], hot: true }] : [{ w: "Pero", t: d9[4] }, { w: "nunca", t: d9[5] }, { w: "será", t: d9[6] }, { w: "lo", t: d9[7] }, { w: "mismo.", t: d9[8], hot: true }]}
          />
        </div>
      </div>
    </div>
  );
};
