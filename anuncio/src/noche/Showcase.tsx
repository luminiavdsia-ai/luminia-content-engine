import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, springy } from "../lib/motion";
import { Place, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { MovereBooking, MovereChat, MovereReview } from "../sites/Movere";

/** A UI component that pops out of the page toward the camera and settles at (x, y). */
const FloatOut: React.FC<{
  t: number;
  at: number;
  from: [number, number];
  to: [number, number];
  scale: number;
  ry: number;
  out: number;
  children: React.ReactNode;
  w: number;
  h: number;
  phase: number;
}> = ({ t, at, from, to, scale, ry, out, children, w, h, phase }) => {
  const k = Math.min(1.06, springy(t, at, { freq: 1.9, damping: 0.74 }));
  const kk = Math.min(1, k);
  const o = p(t, at, 0.18) * (1 - p(t, out, 0.4, E.in));
  const back = p(t, out, 0.5, E.inOut);
  if (o <= 0.001) return null;
  const x = mix(mix(from[0], to[0], k), from[0], back) + Math.sin(t * 0.9 + phase) * 6;
  const y = mix(mix(from[1], to[1], k), from[1], back) + Math.cos(t * 0.8 + phase) * 7;
  return (
    <Place x={x} y={y} w={w} h={h} scale={scale * mix(0.45, 1, kk) * mix(1, 0.5, back)} ry={mix(ry * 3, ry, kk)} rx={mix(14, 3, kk)} z={mix(0, 60, kk)} opacity={o} zIndex={5}>
      <div style={{ filter: "drop-shadow(0 40px 60px rgba(14,42,47,0.25))" }}>{children}</div>
    </Place>
  );
};

/** 24-hour clock badge. */
const Clock: React.FC<{ t: number; size: number }> = ({ t, size }) => {
  const turn = p(t, 10.9, 1.25, E.inOutSoft);
  const hA = 90 + turn * 720;
  const mA = turn * 360 * 12;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.18, background: "rgba(255,255,255,0.86)", backdropFilter: "blur(20px)", padding: `${size * 0.12}px ${size * 0.3}px ${size * 0.12}px ${size * 0.12}px`, borderRadius: 999, boxShadow: "0 30px 60px -25px rgba(14,42,47,0.35), 0 0 0 1px rgba(0,0,0,0.05)" }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#fff" stroke="#E5E9E8" strokeWidth="3" />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1="50" y1="9" x2="50" y2={i % 3 ? 14 : 18} stroke="#0E2A2F" strokeWidth={i % 3 ? 2 : 3.5} transform={`rotate(${i * 30} 50 50)`} strokeLinecap="round" />
        ))}
        <line x1="50" y1="50" x2="50" y2="28" stroke="#0E2A2F" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hA} 50 50)`} />
        <line x1="50" y1="50" x2="50" y2="16" stroke="#17807A" strokeWidth="3" strokeLinecap="round" transform={`rotate(${mA} 50 50)`} />
        <circle cx="50" cy="50" r="4" fill="#FF8A65" />
      </svg>
      <div style={{ fontFamily: F.ui, lineHeight: 1.05 }}>
        <div style={{ fontWeight: 750, fontSize: size * 0.42, letterSpacing: "-0.04em", color: "#1D1D1F" }}>24/7</div>
        <div style={{ fontWeight: 550, fontSize: size * 0.16, color: "#6E6E73" }}>siempre abierta</div>
      </div>
    </div>
  );
};

/** 7.95 – 12.8 s: the Movere site; booking, assistant and review pop out of the page. */
export const Showcase: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < 7.55 || t > 12.9) return null;
  const exit = p(t, 12.25, 0.55, E.inOut);
  const bx = W / 2;
  const by = (v ? 560 : H / 2) + exit * 120;
  const bs = (v ? 0.66 : 0.6) * mix(1, 0.86, exit) * mix(1, 0.97, p(t, 8.0, 4, E.linear));
  const scrollK = p(t, 8.1, 1.6, E.inOutSoft);
  const dof = p(t, 7.95, 0.6) * 2.5;
  const center: [number, number] = [bx, by];

  const st = {
    day: p(t, 8.05, 0.25),
    slot: p(t, 8.25, 0.25),
    ok: p(t, 8.45, 0.2),
    q: p(t, 8.75, 0.35, E.outBack),
    typing: p(t, 8.95, 0.15) * (1 - p(t, 9.38, 0.05)),
    a: p(t, 9.4, 0.35, E.outBack),
    tt: t,
  };
  const tap = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.16);

  return (
    <>
      {t >= 7.95 && (
        <Place x={bx} y={by} w={WIN_W} h={winH(840)} scale={bs} opacity={1 - p(t, 12.4, 0.4)} blur={dof + exit * 6}>
          <SiteWindow id="movere" t={t - 6.6} scroll={mix(0, 300, scrollK)} />
        </Place>
      )}
      {/* veil to push the page back in depth while the cards float */}
      <div style={{ position: "absolute", inset: 0, background: "rgba(245,245,247,0.28)", opacity: p(t, 7.95, 0.6) * (1 - exit) }} />

      <FloatOut t={t} at={7.62} from={center} to={v ? [W / 2 - 230, 1260] : [470, 420]} scale={v ? 0.9 : 0.95} ry={v ? 4 : 10} out={12.2} w={470} h={420} phase={0}>
        <div style={{ position: "relative" }}>
          <MovereBooking s={st} />
          {[
            [8.05, 270, 109],
            [8.25, 235, 180],
            [8.45, 235, 296],
          ].map(([at, x, y]) => {
            const k = tap(at);
            return k > 0.01 ? <div key={at} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 99, background: `rgba(23,128,122,${0.25 * k})`, border: `2px solid rgba(255,255,255,${0.8 * k})`, transform: `scale(${0.6 + 0.6 * k})` }} /> : null;
          })}
        </div>
      </FloatOut>
      <FloatOut t={t} at={8.5} from={center} to={v ? [W / 2 + 255, 1360] : [1470, 450]} scale={v ? 0.9 : 0.95} ry={v ? -4 : -10} out={12.2} w={400} h={330} phase={1.7}>
        <MovereChat s={st} />
      </FloatOut>
      <FloatOut t={t} at={9.06} from={center} to={v ? [W / 2, 1700] : [W / 2 + 40, 880]} scale={v ? 0.95 : 0.92} ry={v ? 0 : -3} out={12.2} w={380} h={200} phase={3.1}>
        <MovereReview />
      </FloatOut>
      {/* 24 h */}
      {t > 10.6 && (
        <div
          style={{
            position: "absolute",
            left: W / 2,
            top: v ? 260 : 150,
            transform: `translate(-50%, -50%) scale(${mix(0.8, 1, Math.min(1, springy(t, 10.75, { freq: 2, damping: 0.7 })))})`,
            opacity: p(t, 10.75, 0.25) * (1 - p(t, 12.2, 0.35)),
            zIndex: 6,
          }}
        >
          <Clock t={t} size={v ? 120 : 104} />
        </div>
      )}
    </>
  );
};
