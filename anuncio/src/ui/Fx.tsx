import React, { useId } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { drift } from "../lib/motion";
import { F } from "../lib/fonts";

/**
 * Directional motion blur (anisotropic gaussian) – dx/dy are the per-frame displacement in px.
 * Emulates a 180° shutter: blur length ≈ half the travel per frame.
 */
export const MotionBlur: React.FC<{ dx: number; dy: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  dx,
  dy,
  children,
  style,
}) => {
  const id = useId().replace(/:/g, "");
  const sx = Math.min(60, Math.abs(dx) * 0.22);
  const sy = Math.min(60, Math.abs(dy) * 0.22);
  const on = sx > 0.35 || sy > 0.35;
  return (
    <>
      {on && (
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      <div style={{ ...style, filter: on ? `url(#${id})` : style?.filter }}>{children}</div>
    </>
  );
};

/** Film grain overlay – breaks up gradient banding in the 8-bit encode. */
export const Grain: React.FC<{ opacity?: number; t: number }> = ({ opacity = 0.035, t }) => {
  const k = Math.floor(t * 24);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("grain.png")})`,
        backgroundSize: "256px 256px",
        backgroundPosition: `${(k * 73) % 256}px ${(k * 151) % 256}px`,
        opacity,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

/** Soft, slowly drifting light for the light theme (Apple "studio white"). */
export const LightStage: React.FC<{ t: number; tint?: number }> = ({ t, tint = 1 }) => (
  <AbsoluteFill style={{ background: "#F5F5F7", overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        width: 1500,
        height: 1500,
        left: `calc(15% + ${drift(t, 60, 1)}px)`,
        top: `calc(-40% + ${drift(t, 50, 0.8, 2)}px)`,
        background: "radial-gradient(circle, rgba(196,202,255,0.55) 0%, rgba(196,202,255,0) 62%)",
        opacity: tint,
      }}
    />
    <div
      style={{
        position: "absolute",
        width: 1300,
        height: 1300,
        right: `calc(-12% + ${drift(t, 70, 0.9, 4)}px)`,
        bottom: `calc(-55% + ${drift(t, 50, 1.1, 1)}px)`,
        background: "radial-gradient(circle, rgba(255,214,196,0.5) 0%, rgba(255,214,196,0) 62%)",
        opacity: tint,
      }}
    />
    <Grain t={t} opacity={0.03} />
  </AbsoluteFill>
);

/** Deep black stage with a moving spotlight (Apple "Pro" dark). */
export const DarkStage: React.FC<{ t: number; glow?: string; intensity?: number }> = ({ t, glow = "rgba(70,86,200,0.32)", intensity = 1 }) => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        width: 1800,
        height: 1800,
        left: `calc(50% - 900px + ${drift(t, 120, 1.2)}px)`,
        top: `calc(50% - 900px + ${drift(t, 80, 1, 3)}px)`,
        background: `radial-gradient(circle, ${glow} 0%, rgba(0,0,0,0) 60%)`,
        opacity: intensity,
      }}
    />
    <Grain t={t} opacity={0.06} />
  </AbsoluteFill>
);

/** iOS-style notification banner. */
export const Notif: React.FC<{
  icon: React.ReactNode;
  app: string;
  title: string;
  body: string;
  dark?: boolean;
  width?: number;
  style?: React.CSSProperties;
}> = ({ icon, app, title, body, dark, width = 420, style }) => (
  <div
    style={{
      width,
      padding: "14px 16px",
      borderRadius: 24,
      background: dark ? "rgba(44,44,48,0.78)" : "rgba(255,255,255,0.78)",
      backdropFilter: "blur(30px) saturate(180%)",
      WebkitBackdropFilter: "blur(30px) saturate(180%)",
      boxShadow: dark
        ? "0 0 0 1px rgba(255,255,255,0.08), 0 30px 60px -20px rgba(0,0,0,0.6)"
        : "0 0 0 1px rgba(0,0,0,0.04), 0 24px 50px -18px rgba(30,30,70,0.28)",
      display: "flex",
      gap: 13,
      alignItems: "center",
      fontFamily: F.ui,
      color: dark ? "#fff" : "#1D1D1F",
      ...style,
    }}
  >
    <div style={{ width: 42, height: 42, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>{icon}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, opacity: 0.55, fontWeight: 500, letterSpacing: "-0.005em" }}>
        <span style={{ textTransform: "uppercase", letterSpacing: "0.02em" }}>{app}</span>
        <span>ahora</span>
      </div>
      <div style={{ fontSize: 16, fontWeight: 650, marginTop: 2, letterSpacing: "-0.015em" }}>{title}</div>
      <div style={{ fontSize: 14.5, opacity: 0.75, marginTop: 1, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {body}
      </div>
    </div>
  </div>
);

/** Cover-fit image block. */
export const Photo: React.FC<{
  src: string;
  style?: React.CSSProperties;
  pos?: string;
  zoom?: number;
  filter?: string;
}> = ({ src, style, pos = "50% 50%", zoom = 1, filter }) => (
  <div style={{ overflow: "hidden", position: "relative", ...style }}>
    <Img
      src={staticFile(`img/${src}.jpg`)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: pos,
        transform: zoom !== 1 ? `scale(${zoom})` : undefined,
        filter,
        display: "block",
      }}
    />
  </div>
);
