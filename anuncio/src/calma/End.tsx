import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, track } from "../lib/motion";
import { Cursor } from "../ui/Frames";
import { Logo } from "../ui/Logo";
import { useLayout } from "../ui/Scene";
import { Words, ws } from "../ui/Text";
import { pulse } from "./Hook";

/** Shared end card. dark = Intenso version. Times are absolute (seconds) for this ad. */
export const EndCard: React.FC<{
  t: number;
  dark?: boolean;
  start: number;
  logoAt: number;
  tag: { text: string; times: number[]; grad?: number[] };
  ctaAt: number;
  pillAt: number;
  clickAt: number;
  cta?: { text: string; times: number[] };
  chips?: string[];
}> = ({ t, dark, start, logoAt, tag, ctaAt, pillAt, clickAt, cta, chips = ["Diseño a medida", "Desde 600 €", "Respuesta en 24 h"] }) => {
  const L = useLayout();
  const { W, v } = L;
  if (t < start) return null;
  const ink = dark ? "#F5F5F7" : "#1D1D1F";
  const muted = dark ? "rgba(235,235,245,0.6)" : "#6E6E73";
  const cy = v ? 800 : 330;
  const logoW = v ? 620 : 540;
  const tagLines = tag.text.split("\n").length;
  const tagTop = v ? 1010 : 498;
  const tagLH = (v ? 64 : 56) * 1.12;
  const ctaTop = tagTop + tagLines * tagLH + (v ? 26 : 22);
  const pillY = Math.max(v ? 1330 : 740, ctaTop + (v ? 150 : 128));
  const pillIn = p(t, pillAt, 0.7, E.outBack);
  const press = pulse(t, clickAt);
  const hover = p(t, clickAt - 0.35, 0.25);
  const cursorX = track(t, [
    [clickAt - 0.9, W / 2 + (v ? 300 : 420)],
    [clickAt - 0.12, W / 2 + (v ? 120 : 150), E.inOutSoft],
  ]);
  const cursorY = track(t, [
    [clickAt - 0.9, pillY + (v ? 380 : 260)],
    [clickAt - 0.12, pillY + 12, E.inOutSoft],
  ]);
  const cO = p(t, clickAt - 0.9, 0.25);
  const glow = p(t, logoAt + 0.6, 1.2, E.out);
  // gentle continuous push on the whole card
  const push = mix(0.97, 1.0, p(t, start, 6, E.outSoft));

  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, opacity: p(t, start, 0.35) }}>
      <div
        style={{
          position: "absolute",
          left: W / 2 - 700,
          top: cy - 520,
          width: 1400,
          height: 1040,
          background: dark
            ? "radial-gradient(closest-side, rgba(110,124,240,0.28), rgba(110,124,240,0) 70%)"
            : "radial-gradient(closest-side, rgba(170,180,255,0.4), rgba(170,180,255,0) 70%)",
          opacity: glow,
        }}
      />
      <div style={{ position: "absolute", left: W / 2 - logoW / 2, top: cy - (logoW * 130) / 492 / 2 }}>
        <Logo width={logoW} t={t - logoAt} dark={dark} uid={dark ? "end-d" : "end-l"} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: tagTop, fontFamily: F.ui, fontWeight: 650, fontSize: v ? 64 : 56, letterSpacing: "-0.03em", lineHeight: 1.12, color: ink }}>
        <Words t={t} dark={dark} words={ws(tag.text, tag.times, { grad: tag.grad })} />
      </div>
      {cta && (
        <div style={{ position: "absolute", left: 0, right: 0, top: ctaTop, fontFamily: F.ui, fontWeight: 500, fontSize: v ? 38 : 30, letterSpacing: "-0.015em", color: muted }}>
          <Words t={t} words={ws(cta.text, cta.times)} blur={8} />
        </div>
      )}
      {/* URL pill */}
      <div
        style={{
          position: "absolute",
          left: W / 2,
          top: pillY,
          transform: `translate(-50%, -50%) scale(${mix(0.85, 1, pillIn) * (1 - 0.035 * press)})`,
          opacity: p(t, pillAt, 0.3),
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: v ? "26px 30px 26px 46px" : "22px 26px 22px 40px",
          borderRadius: 999,
          background: dark ? "#F5F5F7" : "#1D1D1F",
          color: dark ? "#0B0B0D" : "#fff",
          fontFamily: F.ui,
          fontWeight: 650,
          fontSize: v ? 48 : 40,
          letterSpacing: "-0.025em",
          boxShadow: dark
            ? `0 0 ${40 + 40 * hover}px rgba(150,160,255,${0.25 + 0.25 * hover}), 0 30px 60px -20px rgba(0,0,0,0.6)`
            : `0 30px 60px -24px rgba(20,20,60,${0.45 + 0.15 * hover})`,
          whiteSpace: "nowrap",
        }}
      >
        luminiadesign.com
        <div style={{ width: v ? 66 : 56, height: v ? 66 : 56, borderRadius: 99, background: dark ? "#0B0B0D" : "#fff", display: "grid", placeItems: "center", transform: `translateX(${hover * 4}px)` }}>
          <svg width="24" height="24" viewBox="0 0 16 16">
            <path d="M3 8h10M9 4l4 4-4 4" stroke={dark ? "#fff" : "#1D1D1F"} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: pillY + (v ? 104 : 84), textAlign: "center", fontFamily: F.ui, fontSize: v ? 34 : 27, fontWeight: 500, color: muted, opacity: p(t, pillAt + 0.45, 0.5), letterSpacing: "-0.01em" }}>
        info@luminiadesign.com
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: pillY + (v ? 178 : 146), display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", padding: "0 60px" }}>
        {chips.map((c, i) => {
          const k = p(t, pillAt + 0.75 + i * 0.1, 0.6, E.out);
          return (
            <div
              key={c}
              style={{
                padding: v ? "14px 24px" : "11px 20px",
                borderRadius: 99,
                border: `1px solid ${dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.1)"}`,
                background: dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.7)",
                fontFamily: F.ui,
                fontWeight: 550,
                fontSize: v ? 28 : 21,
                color: ink,
                opacity: k,
                transform: `translateY(${(1 - k) * 12}px)`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
      <Cursor x={cursorX} y={cursorY} press={press} opacity={cO} hand={hover > 0.5} scale={v ? 1.3 : 1.1} />
    </div>
  );
};
