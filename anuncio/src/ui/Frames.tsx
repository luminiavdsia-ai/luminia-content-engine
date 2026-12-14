import React from "react";
import { F } from "../lib/fonts";

/** Safari-like window. The page inside is rendered at `vw`×`vh` CSS px and scrolled by `scroll`. */
export const Browser: React.FC<{
  url: string;
  vw?: number;
  vh?: number;
  scroll?: number;
  dark?: boolean;
  shadow?: boolean;
  radius?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ url, vw = 1440, vh = 900, scroll = 0, dark, shadow = true, radius = 16, children, style }) => {
  const bar = 52;
  const chrome = dark ? "#1C1C1E" : "#F4F4F6";
  const pill = dark ? "#2C2C2E" : "#E6E6EA";
  const txt = dark ? "rgba(235,235,245,0.75)" : "#3A3A3C";
  const icon = dark ? "rgba(235,235,245,0.45)" : "#8E8E93";
  return (
    <div
      style={{
        width: vw,
        height: vh + bar,
        borderRadius: radius,
        overflow: "hidden",
        background: chrome,
        boxShadow: shadow
          ? dark
            ? "0 0 0 1px rgba(255,255,255,0.09), 0 60px 120px -30px rgba(0,0,0,0.9), 0 30px 60px -30px rgba(0,0,0,0.7)"
            : "0 0 0 1px rgba(0,0,0,0.06), 0 70px 120px -40px rgba(28,30,60,0.32), 0 30px 60px -30px rgba(0,0,0,0.22)"
          : undefined,
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          height: bar,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)"}`,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.12)" }} />
          ))}
        </div>
        <svg width="56" height="16" viewBox="0 0 56 16" style={{ marginLeft: 26 }}>
          <path d="M9 3 L4 8 L9 13" stroke={icon} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 3 L36 8 L31 13" stroke={icon} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            width: Math.min(560, vw * 0.42),
            height: 32,
            borderRadius: 9,
            background: pill,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            fontFamily: F.ui,
            fontSize: 13.5,
            fontWeight: 500,
            color: txt,
            letterSpacing: "-0.01em",
          }}
        >
          <svg width="10" height="12" viewBox="0 0 10 12">
            <rect x="1" y="5" width="8" height="6.5" rx="1.5" fill={txt} />
            <path d="M2.8 5V3.6a2.2 2.2 0 0 1 4.4 0V5" stroke={txt} strokeWidth="1.3" fill="none" />
          </svg>
          {url}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 18 }}>
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 2v8M5 5l3-3 3 3M3 8v5.5h10V8" stroke={icon} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M8 3v10M3 8h10" stroke={icon} strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <svg width="16" height="16" viewBox="0 0 16 16">
            <rect x="2" y="4" width="9" height="9" rx="2" stroke={icon} strokeWidth="1.5" fill="none" />
            <path d="M5 2h7a2 2 0 0 1 2 2v7" stroke={icon} strokeWidth="1.5" fill="none" />
          </svg>
        </div>
      </div>
      <div style={{ width: vw, height: vh, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: vw, transform: `translateY(${-scroll}px)` }}>{children}</div>
      </div>
    </div>
  );
};

/** iPhone-like frame. Screen is 390×844 CSS px. */
export const Phone: React.FC<{
  scroll?: number;
  statusDark?: boolean;
  bg?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  shadow?: boolean;
  time?: string;
}> = ({ scroll = 0, statusDark = true, bg = "#fff", children, style, shadow = true, time = "9:41" }) => {
  const sw = 390;
  const sh = 844;
  const bez = 13;
  const sc = statusDark ? "#000" : "#fff";
  return (
    <div
      style={{
        width: sw + bez * 2,
        height: sh + bez * 2,
        borderRadius: 66,
        background: "linear-gradient(145deg, #3A3A3F 0%, #1A1A1D 30%, #0E0E10 60%, #2B2B30 100%)",
        padding: 3,
        boxShadow: shadow
          ? "0 80px 120px -40px rgba(0,0,0,0.45), 0 40px 60px -30px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.08)"
          : "inset 0 0 0 1px rgba(255,255,255,0.08)",
        position: "relative",
        ...style,
      }}
    >
      <div style={{ width: "100%", height: "100%", borderRadius: 63, background: "#050505", padding: bez - 3 }}>
        <div style={{ width: sw, height: sh, borderRadius: 54, overflow: "hidden", position: "relative", background: bg }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: sw, transform: `translateY(${-scroll}px)` }}>{children}</div>
          {/* status bar */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 54,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "6px 34px 0 42px",
              fontFamily: F.ui,
              fontWeight: 600,
              fontSize: 16.5,
              color: sc,
              zIndex: 5,
            }}
          >
            <span>{time}</span>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <svg width="18" height="12" viewBox="0 0 18 12">
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={i * 4.6} y={9 - i * 2.6} width="3.2" height={3 + i * 2.6} rx="0.8" fill={sc} />
                ))}
              </svg>
              <svg width="16" height="12" viewBox="0 0 16 12">
                <path d="M8 11.2l2.2-2.6a3.2 3.2 0 0 0-4.4 0z M3.9 6.5a6 6 0 0 1 8.2 0l1.4-1.6a8.2 8.2 0 0 0-11 0z M1 3.2a10.4 10.4 0 0 1 14 0L16.4 1.6a12.5 12.5 0 0 0-16.8 0z" fill={sc} />
              </svg>
              <svg width="27" height="13" viewBox="0 0 27 13">
                <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke={sc} strokeOpacity="0.4" fill="none" />
                <rect x="2.5" y="2.5" width="19" height="8" rx="2.2" fill={sc} />
                <path d="M25 4.5v4a2 2 0 0 0 0-4z" fill={sc} fillOpacity="0.45" />
              </svg>
            </div>
          </div>
          {/* dynamic island */}
          <div style={{ position: "absolute", top: 11, left: "50%", transform: "translateX(-50%)", width: 122, height: 36, borderRadius: 20, background: "#000", zIndex: 6 }} />
          {/* home indicator */}
          <div style={{ position: "absolute", bottom: 9, left: "50%", transform: "translateX(-50%)", width: 136, height: 5, borderRadius: 3, background: sc, opacity: 0.85, zIndex: 6 }} />
        </div>
      </div>
    </div>
  );
};

/** macOS pointer with a press animation. */
export const Cursor: React.FC<{ x: number; y: number; press?: number; opacity?: number; scale?: number; hand?: boolean }> = ({
  x,
  y,
  press = 0,
  opacity = 1,
  scale = 1,
  hand,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      opacity,
      transform: `scale(${scale * (1 - 0.14 * press)})`,
      transformOrigin: "4px 4px",
      zIndex: 50,
      pointerEvents: "none",
      filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.28))",
    }}
  >
    {press > 0.01 && (
      <div
        style={{
          position: "absolute",
          left: 4 - 26,
          top: 4 - 26,
          width: 52,
          height: 52,
          borderRadius: 26,
          background: "rgba(120,130,255,0.25)",
          transform: `scale(${0.3 + press * 0.9})`,
          opacity: 1 - press * 0.3,
        }}
      />
    )}
    {hand ? (
      <svg width="30" height="32" viewBox="0 0 30 32">
        <path
          d="M10 2.5c1.4 0 2.5 1.1 2.5 2.5v8.2l1.1-.2c1.2-.2 2.3.3 2.8 1.3 1.1-.5 2.4-.2 3.1.8 1.1-.4 2.4 0 3 1 .9-.2 1.9.1 2.5.9.6.7.8 1.7.6 2.6l-1.4 6.4C23.6 29 21.6 30.5 19.3 30.5h-6.5c-1.9 0-3.6-1-4.6-2.6L3.6 20.4c-.7-1.2-.3-2.7.9-3.4 1.1-.6 2.5-.4 3.3.6l-.1-12.6C7.5 3.6 8.6 2.5 10 2.5z"
          fill="#fff"
          stroke="#000"
          strokeWidth="1.4"
        />
      </svg>
    ) : (
      <svg width="26" height="34" viewBox="0 0 26 34">
        <path d="M2 2 L2 27 L8.2 21.4 L12.4 31 L16.6 29.2 L12.5 19.8 L21 19.8 Z" fill="#000" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);
