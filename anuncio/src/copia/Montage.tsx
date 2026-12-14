import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, springy } from "../lib/motion";
import { MotionBlur } from "../ui/Fx";
import { PHONE_H, PHONE_W, Place, SitePhone, useLayout } from "../ui/Scene";
import { SITES } from "../sites";
import { GRAD_HOT, bar, BAR } from "./tl";

const ITEMS = [
  { id: "obsidiana", word: "Atrevida.", name: "OBSIDIANA TATTOO · BARCELONA" },
  { id: "compas", word: "Con ritmo.", name: "COMPÁS DANCE STUDIO · SEVILLA" },
  { id: "obra", word: "Sólida.", name: "OBRA PRIMA REFORMAS · VALENCIA" },
  { id: "ambar", word: "Irresistible.", name: "ÁMBAR COCTELERÍA · MADRID" },
];

/** Full-bleed page for one bar: land, push, snare-scroll, phone pop. */
const Bleed: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  const it = ITEMS[i];
  const S = bar(i);
  const u = t - S;
  const S0 = SITES[it.id];
  const land = p(u, -0.12, 0.35, E.out);
  const push = mix(1, 1.06, p(u, 0, BAR, E.linear));
  const beatPh = (((u % (BAR / 4)) + BAR / 4) % (BAR / 4));
  const pulse = it.id === "compas" && u > 0 ? 1 + 0.02 * Math.min(1, beatPh / 0.035) * Math.max(0, 1 - beatPh / 0.2) : 1;
  const scrollK = p(u, BAR * 0.5 - 0.04, 0.26, E.inOutStrong);
  const scrollPrev = p(u - 1 / 60, BAR * 0.5 - 0.04, 0.26, E.inOutStrong);
  const pageW = v ? 390 : 1440;
  const sc = (v ? W / 390 : W / 1440) * mix(1.14, 1, land) * push * pulse;
  const scroll = scrollK * (v ? 520 : 640);
  const dy = (scrollK - scrollPrev) * (v ? 520 : 640) * sc;
  const dof = 1 - p(u, BAR * 0.5 - 0.08, 0.22, E.inOut);
  const st = it.id === "obra" ? { split: mix(0.85, 0.12, p(u, 0.1, BAR * 0.8, E.inOutSoft)) } : undefined;
  return (
    <MotionBlur dx={0} dy={dy} style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: S0.bg }}>
        <div style={{ position: "absolute", left: W / 2 - (pageW * sc) / 2, top: -scroll * sc + (v ? 0 : 0), width: pageW, transform: `scale(${sc})`, transformOrigin: "0 0", filter: (1 - land) * 10 + dof * 7 > 0.2 ? `blur(${(1 - land) * 10 + dof * 7}px)` : undefined }}>
          <S0.C t={6 + u} m={v} s={st} />
        </div>
        {/* darken for the word slam */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.35) 75%)", opacity: dof }} />
      </div>
      {void H}
    </MotionBlur>
  );
};

export const Montage: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < bar(0) || t >= bar(4) + 0.12) return null;
  const idx = Math.max(0, Math.min(3, Math.floor((t - bar(0) + 0.12) / BAR)));
  const prevIdx = idx - 1;
  // diagonal wipe into idx over [bar(idx)-0.12, bar(idx)+0.10]
  const wk = idx === 0 ? 1 : p(t, bar(idx) - 0.12, 0.22, E.inOut);
  const tilt = v ? 260 : 340;
  const edge = mix(W + tilt, -tilt, wk);
  const clip = `polygon(${edge}px 0, ${W + tilt + 400}px 0, ${W + tilt + 400}px ${H}px, ${edge - tilt}px ${H}px)`;

  const it = ITEMS[idx];
  const u = t - bar(idx);
  const wordK = p(u, -0.03, 0.2, E.out);
  const wordOut = p(u, BAR * 0.5 - 0.06, 0.14, E.in);
  const wo = wordK * (1 - wordOut);
  const phoneK = Math.min(1.06, springy(t, bar(idx, 3) - 0.02, { freq: 2.6, damping: 0.65 }));
  const exitAll = p(t, bar(4) - 0.1, 0.2, E.in);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - exitAll }}>
      {prevIdx >= 0 && wk < 1 && <Bleed i={prevIdx} t={t} />}
      <div style={{ position: "absolute", inset: 0, clipPath: wk < 1 ? clip : undefined }}>
        <Bleed i={idx} t={t} />
      </div>
      {wk < 1 && wk > 0 && <div style={{ position: "absolute", top: -50, bottom: -50, left: edge - tilt / 2 - 6, width: 12, background: GRAD_HOT, transform: `skewX(${-Math.atan(tilt / H) * (180 / Math.PI)}deg)`, boxShadow: "0 0 40px rgba(255,106,61,0.8)", transformOrigin: "50% 50%" }} />}
      {/* word slam */}
      {wo > 0.001 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: H / 2, transform: `translateY(-50%) scale(${mix(1.3, 1, wordK)}) translateY(${-wordOut * 60}px)`, textAlign: "center", opacity: wo, filter: wo < 0.99 ? `blur(${(1 - wo) * 20}px)` : undefined, fontFamily: F.ui, fontWeight: 800, fontSize: v ? 150 : 210, letterSpacing: "-0.05em", color: "#fff", textShadow: "0 10px 60px rgba(0,0,0,0.55)" }}>
          {it.word}
        </div>
      )}
      {/* phone pop on beat 4 (desktop only) */}
      {!v && phoneK > 0.001 && (
        <Place x={W - 300} y={H - 330 + (1 - Math.min(1, phoneK)) * 600} w={PHONE_W} h={PHONE_H} scale={0.62} rz={mix(10, 4, Math.min(1, phoneK))} opacity={Math.min(1, phoneK * 2) * (1 - p(t, bar(idx + 1) - 0.12, 0.12))} zIndex={4}>
          <SitePhone id={it.id} t={10} />
        </Place>
      )}
      {/* label + progress */}
      <div style={{ position: "absolute", left: v ? 60 : 80, bottom: v ? 120 : 70, fontFamily: F.martian, fontSize: v ? 22 : 17, letterSpacing: "0.18em", color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.6)", opacity: p(u, 0.1, 0.3) }}>
        <span style={{ color: "#FF8A5B" }}>0{idx + 1}</span> — {it.name}
        <div style={{ display: "flex", gap: 6, marginTop: 14, width: v ? 360 : 300 }}>
          {[0, 1, 2, 3].map((j) => (
            <div key={j} style={{ flex: 1, height: 3, background: "rgba(255,255,255,0.25)" }}>
              <div style={{ height: "100%", width: `${j < idx ? 100 : j === idx ? Math.min(100, (u / BAR) * 100) : 0}%`, background: GRAD_HOT }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
