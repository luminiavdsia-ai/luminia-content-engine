import React from "react";
import { AbsoluteFill } from "remotion";
import { F } from "../lib/fonts";
import { E, mix, p, rand } from "../lib/motion";
import { LightStage } from "../ui/Fx";

/** 0 = night, 1 = day (sunrise between 5.0 and 7.5 s). */
export const dayK = (t: number) => p(t, 5.0, 2.5, E.inOutSoft);

const lerpC = (a: number[], b: number[], k: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(",")})`;

/** Night sky with stars that dissolves into the light stage through a sunrise glow. */
export const Sky: React.FC<{ t: number; W: number; H: number; k?: number }> = ({ t, W, H, k: kk }) => {
  const k = kk ?? dayK(t);
  const glow = Math.sin(Math.min(1, k * 1.15) * Math.PI);
  return (
    <AbsoluteFill>
      <LightStage t={t} />
      {k < 0.999 && (
        <AbsoluteFill style={{ opacity: 1 - k }}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 90% at 50% 110%, ${lerpC([28, 36, 92], [255, 170, 120], k * 1.4)} 0%, ${lerpC([10, 14, 40], [60, 40, 80], k)} 45%, ${lerpC([4, 6, 18], [30, 30, 60], k)} 100%)` }} />
          {Array.from({ length: 90 }).map((_, i) => {
            const x = rand(i) * W;
            const y = rand(i + 300) * H * 0.85;
            const s = 1 + rand(i + 600) * 2.2;
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rand(i + 900) * 2) + i));
            return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: 9, background: "#fff", opacity: tw * (1 - k * 1.3), boxShadow: s > 2.6 ? "0 0 6px rgba(255,255,255,0.8)" : undefined }} />;
          })}
          {/* moon */}
          <div style={{ position: "absolute", left: W * (W > H ? 0.47 : 0.75), top: H * (W > H ? 0.1 : 0.06) - k * 200, width: 90, height: 90, borderRadius: 99, background: "radial-gradient(circle at 35% 35%, #FFFFFF 0%, #DDE3FF 60%, #B7C0F0 100%)", boxShadow: "0 0 80px 20px rgba(180,190,255,0.25)", opacity: 0.9 * (1 - k) }} />
        </AbsoluteFill>
      )}
      {/* sun glow rising */}
      {glow > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: W / 2 - W * 0.8,
            top: mix(H * 1.05, H * 0.35, k) - W * 0.4,
            width: W * 1.6,
            height: W * 0.8,
            background: "radial-gradient(ellipse at 50% 50%, rgba(255,214,150,0.85) 0%, rgba(255,170,130,0.45) 30%, rgba(255,170,130,0) 65%)",
            opacity: glow,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** iPhone lock screen at 3 a.m. */
export const LockScreen: React.FC<{ t: number; wake: number; fecha?: string }> = ({ t, wake, fecha = "martes, 14 de octubre" }) => {
  const flip = p(t, 0.85, 0.35, E.out);
  return (
    <div style={{ width: 390, height: 844, position: "relative", overflow: "hidden", fontFamily: F.ui, color: "#fff" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 90% 60% at 30% 80%, #3B2E8C 0%, rgba(59,46,140,0) 60%), radial-gradient(ellipse 80% 60% at 80% 20%, #1B4C8C 0%, rgba(27,76,140,0) 60%), linear-gradient(180deg, #0A0F2C 0%, #120B2E 100%)",
          filter: `brightness(${0.55 + 0.45 * wake})`,
        }}
      />
      <div style={{ position: "absolute", top: 92, left: 0, right: 0, textAlign: "center", fontSize: 20, fontWeight: 600, opacity: 0.85 }}>{fecha}</div>
      <div style={{ position: "absolute", top: 112, left: 0, right: 0, height: 120, overflow: "hidden", textAlign: "center", fontSize: 104, fontWeight: 600, letterSpacing: "-0.03em" }}>
        <div style={{ position: "absolute", left: 0, right: 0, transform: `translateY(${-flip * 100}%)`, opacity: 1 - flip }}>2:59</div>
        <div style={{ position: "absolute", left: 0, right: 0, transform: `translateY(${(1 - flip) * 100}%)`, opacity: flip }}>3:00</div>
      </div>
      {/* bottom controls */}
      {[48, 342].map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x - 25, bottom: 60, width: 50, height: 50, borderRadius: 99, background: "rgba(255,255,255,0.14)", backdropFilter: "blur(10px)", display: "grid", placeItems: "center" }}>
          <svg width="20" height="20" viewBox="0 0 24 24">
            {i === 0 ? (
              <path d="M9 2h6l-1 6h-4zM10 8h4v12a2 2 0 0 1-4 0z" fill="#fff" />
            ) : (
              <path d="M4 7h3l2-3h6l2 3h3v12H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z" fill="#fff" fillRule="evenodd" />
            )}
          </svg>
        </div>
      ))}
    </div>
  );
};
