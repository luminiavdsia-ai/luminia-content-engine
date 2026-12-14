import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, springy } from "../lib/motion";
import { MotionBlur } from "../ui/Fx";
import { PHONE_H, PHONE_W, Place, SitePhone, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { GRAD_DARK } from "../ui/Text";
import { MONTAGE_POSE } from "./Opening";

export const MONTAGE = [
  { id: "navaja", noun: "Barberías.", name: "Navaja Barber Club · Madrid", S: 4.5, focus: [420, 620], scroll2: 962 },
  { id: "torque", noun: "Talleres.", name: "Torque Garage · Barcelona", S: 6.5, focus: [560, 800], scroll2: 900 },
  { id: "ascua", noun: "Restaurantes.", name: "Ascua Asador · Bilbao", S: 8.5, focus: [720, 790], scroll2: 1010 },
  { id: "forja", noun: "Gimnasios.", name: "Forja Boxing Club · Valencia", S: 10.5, focus: [380, 420], scroll2: 960 },
];
const VH = 840;

/** Per-site camera state at local time u (seconds since its downbeat). */
const cam = (u: number, first: boolean, W: number) => {
  const enter = first ? 1 : p(u, -0.14, 0.32, E.out);
  const exit = p(u, 1.86, 0.26, E.in);
  const xOff = (1 - enter) * W * 0.85 - exit * W * 1.1;
  const zIn = p(u, 0.47, 0.25, E.inOutStrong);
  const zOut = p(u, 0.98, 0.26, E.inOutStrong);
  const z = 1 + 0.55 * zIn * (1 - zOut);
  const scroll = p(u, 1.0, 0.36, E.inOut);
  return { xOff, z, scroll, enter, exit };
};

export const Montage: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, v } = L;
  if (t < 4.36 || t >= 12.5 - 1e-4) return null;
  const M = v ? MONTAGE_POSE.v : MONTAGE_POSE.h;
  const flash = MONTAGE.reduce((a, s, i) => Math.max(a, i === 0 ? 0 : Math.max(0, 1 - Math.abs(t - s.S) / 0.1) * 0.12), 0);

  return (
    <>
      {MONTAGE.map((s, i) => {
        const u = t - s.S;
        if (u < (i === 0 ? 0 : -0.16) || u > 2.12) return null;
        const c = cam(u, i === 0, W);
        const cPrev = cam(u - 1 / 60, i === 0, W);
        const dx = c.xOff - cPrev.xOff;
        const dz = Math.abs(c.z - cPrev.z);
        const scroll = mix(0, s.scroll2, c.scroll);
        const fx = s.focus[0];
        const fy = s.focus[1] + 52;
        // phone pop on beat 3
        const pk = Math.min(1.08, springy(t, s.S + 1.5, { freq: 2.6, damping: 0.62 }));
        const pOut = p(u, 1.86, 0.26, E.in);
        const phoneX = v ? 830 : 1640;
        const phoneY = v ? 1610 : 720;
        return (
          <React.Fragment key={s.id}>
            <MotionBlur dx={dx} dy={0} style={{ position: "absolute", inset: 0, zIndex: 2 }}>
              <div style={{ position: "absolute", inset: 0, filter: dz > 0.004 ? `blur(${Math.min(8, dz * 260)}px)` : undefined }}>
                <Place x={M.x + c.xOff} y={M.y} w={WIN_W} h={winH(VH)} scale={M.s} rx={M.rx} ry={M.ry}>
                  <div style={{ transform: `scale(${c.z})`, transformOrigin: `${fx}px ${fy}px` }}>
                    <SiteWindow id={s.id} t={6 + u} scroll={scroll} vh={VH} />
                  </div>
                </Place>
              </div>
            </MotionBlur>
            {pk > 0.001 && (
              <Place
                x={phoneX + c.xOff * 1.1 - pOut * 200}
                y={phoneY + (1 - Math.min(1, pk)) * 700}
                w={PHONE_W}
                h={PHONE_H}
                scale={(v ? 0.66 : 0.6) * mix(0.9, 1, Math.min(1, pk))}
                rz={mix(8, 3, Math.min(1, pk))}
                opacity={Math.min(1, pk * 2) * (1 - pOut)}
                zIndex={3}
              >
                <SitePhone id={s.id} t={6 + u} scroll={mix(0, 180, p(u, 1.6, 0.5, E.inOutSoft))} />
              </Place>
            )}
          </React.Fragment>
        );
      })}
      {/* captions */}
      {MONTAGE.map((s, i) => {
        const u = t - s.S;
        if (u < -0.1 || u > 2.05) return null;
        const k = p(u, -0.03, 0.24, E.out);
        const out = p(u, 1.88, 0.16, E.in);
        const o = k * (1 - out);
        const left = v ? 80 : 110;
        const top = v ? 1080 : 360;
        return (
          <div key={s.id} style={{ position: "absolute", left, top, zIndex: 4, opacity: o, transform: `translateY(${-out * 40}px)` }}>
            <div style={{ fontFamily: F.mono, fontSize: v ? 28 : 22, letterSpacing: "0.2em", color: "rgba(255,255,255,0.5)", opacity: p(u, 0.05, 0.3) }}>
              0{i + 1} <span style={{ opacity: 0.4 }}>/ 04</span>
            </div>
            <div
              style={{
                fontFamily: F.ui,
                fontWeight: 750,
                fontSize: v ? 112 : 128,
                letterSpacing: "-0.045em",
                lineHeight: 1.02,
                marginTop: v ? 18 : 14,
                color: "#fff",
                transform: `scale(${mix(1.16, 1, k)})`,
                transformOrigin: "0 60%",
                filter: k < 0.99 ? `blur(${(1 - k) * 20}px)` : undefined,
              }}
            >
              <span style={{ backgroundImage: GRAD_DARK, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.08em" }}>{s.noun}</span>
            </div>
            <div style={{ fontFamily: F.ui, fontWeight: 500, fontSize: v ? 34 : 28, color: "rgba(235,235,245,0.62)", marginTop: v ? 14 : 10, letterSpacing: "-0.01em", opacity: p(u, 0.12, 0.35) }}>
              {s.name}
            </div>
            {/* segment progress */}
            <div style={{ display: "flex", gap: 8, marginTop: v ? 34 : 30, width: v ? 420 : 360 }}>
              {[0, 1, 2, 3].map((j) => (
                <div key={j} style={{ flex: 1, height: 4, borderRadius: 4, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
                  <div style={{ width: `${j < i ? 100 : j === i ? Math.min(100, Math.max(0, u / 2) * 100) : 0}%`, height: "100%", background: "#fff" }} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash, pointerEvents: "none", zIndex: 6 }} />
    </>
  );
};
