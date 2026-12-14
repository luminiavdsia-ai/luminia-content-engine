import React from "react";
import { E, mix, p, springy } from "../lib/motion";
import { Place, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { F } from "../lib/fonts";
import { GRAD_HOT, wt } from "./tl";

const HotWords: React.FC<{ t: number; words: { w: string; t: number; hot?: boolean; br?: boolean }[]; out?: number; size: number; align: "left" | "center" }> = ({ t, words, out, size, align }) => (
  <div style={{ fontFamily: F.ui, fontWeight: 750, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1.02, color: "#fff", textAlign: align }}>
    {words.map((w, i) => {
      if (w.br) return <br key={i} />;
      const k = p(t, w.t, 0.22, E.out);
      const o = out !== undefined ? p(t, out, 0.2, E.in) : 0;
      const vis = k * (1 - o);
      return (
        <React.Fragment key={i}>
          <span
            style={{
              display: "inline-block",
              opacity: vis,
              transform: `scale(${mix(1.35, 1, k)}) translateY(${-o * 20}px)`,
              filter: vis < 0.99 ? `blur(${(1 - k) * 22 + o * 14}px)` : undefined,
              ...(w.hot ? { backgroundImage: GRAD_HOT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.08em" } : null),
            }}
          >
            {w.w}
          </span>{" "}
        </React.Fragment>
      );
    })}
  </div>
);
export { HotWords };

/** 0 – 4.75 s: the original site, then grey copies surround it; then it outshines them. */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t > 4.85) return null;
  const d1 = wt("d1", -0.04);
  const d2 = wt("d2", -0.04);
  d1[0] = -0.3;

  const cx = W / 2;
  const cy = v ? 1080 : 650;
  const base = v ? 0.64 : 0.42;
  const grow = p(t, 2.35, 1.6, E.inOutSoft);
  const push = p(t, 3.9, 0.85, E.in);
  const S = base * mix(1, v ? 1.25 : 1.55, grow) * mix(1, 1.6, push);
  const shake = Math.exp(-t * 7) * 10;
  const flash = Math.max(0, 1 - t / 0.16) * 0.06 + p(t, 4.55, 0.18, E.in) * 0.5;

  // clone grid around the original
  const gx = v ? 640 : 640;
  const gy = v ? 420 : 400;
  const recede = p(t, 2.5, 0.7, E.inOut);
  const sweep = p(t, 3.0, 0.9, E.inOut);

  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(t * 90) * shake}px, ${Math.cos(t * 70) * shake * 0.7}px)` }}>
      {Array.from({ length: 9 }).map((_, i) => {
        if (i === 4) return null;
        const r = Math.floor(i / 3) - 1;
        const c = (i % 3) - 1;
        const at = 1.45 + [0, 1, 2, 3, 0, 4, 5, 6, 7][i] * 0.06;
        const k = Math.min(1.06, springy(t, at, { freq: 2.6, damping: 0.62 }));
        if (k <= 0.001) return null;
        return (
          <Place
            key={i}
            x={cx + c * gx * Math.min(1, k) * mix(1, 1.25, recede)}
            y={cy + r * gy * Math.min(1, k) * mix(1, 1.25, recede)}
            w={WIN_W}
            h={winH(840)}
            scale={base * mix(0.6, 0.92, Math.min(1, k)) * mix(1, 0.8, recede)}
            z={-200 * recede}
            opacity={Math.min(1, k * 1.5) * mix(0.55, 0, recede)}
            blur={recede * 8}
            style={{ filter: `grayscale(1) brightness(0.55) contrast(0.9)${recede > 0.01 ? ` blur(${recede * 8}px)` : ""}` }}
          >
            <div style={{ position: "relative" }}>
              <SiteWindow id="obsidiana" t={10} />
              <div style={{ position: "absolute", left: 60, top: 120, padding: "16px 30px", border: "6px solid rgba(255,80,80,0.9)", color: "rgba(255,80,80,0.95)", fontFamily: F.mono, fontWeight: 700, fontSize: 70, letterSpacing: "0.2em", transform: "rotate(-8deg)" }}>COPIA</div>
            </div>
          </Place>
        );
      })}
      {/* the original */}
      <Place x={cx} y={cy} w={WIN_W} h={winH(840)} scale={S} rx={mix(8, 0, grow)} ry={mix(-10, 0, grow)} zIndex={5} blur={push * 10}>
        <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", boxShadow: `0 0 ${140 * grow}px rgba(255,106,61,${0.35 * grow})` }}>
          <SiteWindow id="obsidiana" t={t + 0.4} />
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 360, left: mix(-400, 1800, sweep), background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0) 100%)", transform: "skewX(-18deg)", opacity: Math.sin(sweep * Math.PI) }} />
        </div>
      </Place>
      {/* lines */}
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 330 : 165, transform: "translateY(-50%)", zIndex: 8 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <HotWords
            t={t}
            out={2.28}
            size={v ? 92 : 96}
            align="center"
            words={[
              { w: "Haz", t: d1[0] },
              { w: "que", t: d1[1] },
              { w: "tu", t: d1[2] },
              { w: "competencia", t: d1[3] },
              { w: "", t: 0, br: true },
              { w: "quiera", t: d1[4] },
              { w: "copiarte.", t: d1[5], hot: true },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <HotWords
            t={t}
            out={4.42}
            size={v ? 92 : 96}
            align="center"
            words={[
              { w: "Con", t: d2[0] },
              { w: "una", t: d2[1] },
              { w: "web", t: d2[2] },
              { w: "que", t: d2[3] },
              { w: "no", t: d2[4] },
              { w: "", t: 0, br: true },
              { w: "pasa", t: d2[5] },
              { w: "desapercibida.", t: d2[6], hot: true },
            ]}
          />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash, zIndex: 9, pointerEvents: "none" }} />
      {void H}
    </div>
  );
};
