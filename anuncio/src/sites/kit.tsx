import React from "react";
import { E, p } from "../lib/motion";

export type SiteProps = {
  /** seconds since the page "loaded" – drives the page's own entrance animations */
  t: number;
  /** mobile layout (390px wide) */
  m?: boolean;
  /** optional interaction state (hover/selection), site specific */
  s?: Record<string, number>;
};

/** Line that slides up from behind a mask – the classic premium-site headline entrance. */
export const MaskLine: React.FC<{ t: number; d: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({
  t,
  d,
  children,
  style,
  dur = 1.0,
}) => {
  const k = p(t, d, dur, E.out);
  return (
    <span style={{ display: "block", overflow: "hidden", padding: "0.16em 0 0.12em", margin: "-0.16em 0 -0.12em", ...style }}>
      <span style={{ display: "block", transform: `translateY(${(1 - k) * 105}%)` }}>{children}</span>
    </span>
  );
};

/** Fade + rise entrance. */
export const Rise: React.FC<{ t: number; d: number; y?: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  t,
  d,
  y = 24,
  dur = 0.9,
  children,
  style,
}) => {
  const k = p(t, d, dur, E.out);
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * y}px)`, ...style }}>{children}</div>;
};

/** Photo reveal: slight zoom-out while fading in. */
export const reveal = (t: number, d: number, dur = 1.4) => {
  const k = p(t, d, dur, E.outSoft);
  return { k, scale: 1.12 - 0.12 * k };
};

export const Arrow: React.FC<{ size?: number; color?: string; stroke?: number }> = ({ size = 16, color = "currentColor", stroke = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ display: "inline-block", verticalAlign: "middle" }}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Star: React.FC<{ size?: number; color?: string }> = ({ size = 14, color = "#F5B544" }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" style={{ display: "inline-block" }}>
    <path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.8l6.1-.7z" fill={color} />
  </svg>
);

export const Check: React.FC<{ size?: number; color?: string; stroke?: number }> = ({ size = 16, color = "currentColor", stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" style={{ display: "inline-block" }}>
    <path d="M3.5 8.5l3 3 6-7" stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Menu: React.FC<{ color: string }> = ({ color }) => (
  <svg width="26" height="18" viewBox="0 0 26 18">
    <path d="M2 4h22M2 14h22" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);
