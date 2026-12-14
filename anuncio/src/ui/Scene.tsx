import React, { createContext, useContext } from "react";
import { AbsoluteFill } from "remotion";
import { SITES } from "../sites";
import { Browser, Phone } from "./Frames";

export type LayoutInfo = { W: number; H: number; v: boolean };
export const LayoutCtx = createContext<LayoutInfo>({ W: 1920, H: 1080, v: false });
export const useLayout = () => useContext(LayoutCtx);

/** Pick a value for horizontal vs vertical layouts. */
export const hv = <T,>(L: LayoutInfo, h: T, v: T): T => (L.v ? v : h);

/** Absolutely positioned element centred on (x, y) with a full 3D transform. */
export const Place: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  scale?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  z?: number;
  opacity?: number;
  blur?: number;
  persp?: number;
  origin?: string;
  zIndex?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, y, w, h, scale = 1, rx = 0, ry = 0, rz = 0, z = 0, opacity = 1, blur = 0, persp = 2400, origin = "50% 50%", zIndex, children, style }) => {
  if (opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `perspective(${persp}px) translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
        transformOrigin: origin,
        opacity,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        zIndex,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A concept site inside a Safari window. */
export const SiteWindow: React.FC<{
  id: string;
  t: number;
  scroll?: number;
  s?: Record<string, number>;
  vh?: number;
  shadow?: boolean;
}> = ({ id, t, scroll = 0, s, vh = 840, shadow }) => {
  const S = SITES[id];
  return (
    <Browser url={S.url} vw={1440} vh={vh} scroll={scroll} dark={S.dark} shadow={shadow}>
      <S.C t={t} s={s} />
    </Browser>
  );
};
export const WIN_W = 1440;
export const winH = (vh = 840) => vh + 52;

/** A concept site (mobile layout) inside an iPhone. */
export const SitePhone: React.FC<{ id: string; t: number; scroll?: number; s?: Record<string, number>; shadow?: boolean }> = ({ id, t, scroll = 0, s, shadow }) => {
  const S = SITES[id];
  return (
    <Phone scroll={scroll} statusDark={S.statusDark && scroll < 400 ? true : S.statusDark} bg={S.bg} shadow={shadow}>
      <S.C t={t} m s={s} />
    </Phone>
  );
};
export const PHONE_W = 416;
export const PHONE_H = 870;

export const Fill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ overflow: "hidden", ...style }}>{children}</AbsoluteFill>
);
