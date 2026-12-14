import React from "react";
import { E, clamp, mix, p, track } from "../lib/motion";
import { interpolate } from "remotion";
import { MotionBlur } from "../ui/Fx";
import { Place, PHONE_H, PHONE_W, SitePhone, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { Words, headline, ws, GRAD_LIGHT } from "../ui/Text";
import { wt } from "./tl";
import { F } from "../lib/fonts";

const ITEMS = [
  { id: "huellas", noun: "clínica.", land: 14.27, label: "Clínica veterinaria · Sevilla" },
  { id: "raiz", noun: "estudio.", land: 16.75, label: "Estudio de pilates · Madrid" },
  { id: "olmo", noun: "casa rural.", land: 19.4, label: "Casa rural · La Rioja" },
];

/** Vertical "slot machine" roll between nouns, each centred on its own. */
const NounRoll: React.FC<{ t: number; times: number[]; nouns: string[]; size: number }> = ({ t, times, nouns, size }) => (
  <div style={{ position: "relative", height: size * 1.25, overflow: "hidden" }}>
    {nouns.map((n, i) => {
      const inK = p(t, times[i], 0.6, E.out);
      const outK = i + 1 < nouns.length ? p(t, times[i + 1] - 0.08, 0.5, E.inOut) : 0;
      if (inK <= 0) return null;
      const y = (1 - inK) * 70 - outK * 80;
      const o = inK * (1 - outK);
      return (
        <div
          key={n}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            textAlign: "center",
            transform: `translateY(${y}%)`,
            opacity: o,
            filter: o < 0.99 ? `blur(${(1 - o) * 12}px)` : undefined,
          }}
        >
          <span style={{ backgroundImage: GRAD_LIGHT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.1em" }}>{n}</span>
        </div>
      );
    })}
  </div>
);

export const Carousel: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, v } = L;
  if (t < 13.6 || t > 22.6) return null;
  const keys: [number, number, ((x: number) => number)?][] = [
    [13.72, -1],
    [14.27, 0, E.inOut],
    [16.25, 0],
    [16.75, 1, E.inOut],
    [18.9, 1],
    [19.4, 2, E.inOut],
    [21.72, 2],
    [22.27, 3.2, E.inOut],
  ];
  const a = track(t, keys);
  const aPrev = track(t - 1 / 60, keys);
  const a4 = wt("a4a", -0.05);
  const nounTimes = [wt("a4a")[5] - 0.05, wt("a4b")[1] - 0.12, wt("a4c")[1] - 0.12];
  const headO = 1 - p(t, 21.7, 0.4, E.in);

  const spacing = v ? 700 : 1260;
  const cy = v ? 1210 : 640;
  const base = v ? 1.24 : 0.8;

  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 250 : 70, opacity: headO, filter: headO < 0.99 ? `blur(${(1 - headO) * 10}px)` : undefined }}>
        <div style={{ ...headline(v ? 66 : 60, "#1D1D1F") }}>
          <Words t={t} words={ws(v ? "Diseñada a medida \n para tu" : "Diseñada a medida para tu", [a4[0], a4[1], a4[2], a4[3], a4[4]])} />
        </div>
        <div style={{ ...headline(v ? 104 : 92, "#1D1D1F"), marginTop: v ? 6 : 2 }}>
          <NounRoll t={t} times={nounTimes} nouns={ITEMS.map((x) => x.noun)} size={v ? 104 : 92} />
        </div>
      </div>
      {ITEMS.map((it, i) => {
        const d = i - a;
        const ad = Math.abs(d);
        if (ad > 1.75) return null;
        const x = W / 2 + d * spacing * (ad > 1 ? 1 + (ad - 1) * 0.25 : 1);
        const scale = base * (1 - 0.13 * Math.min(1, ad));
        const ry = interpolate(d, [-1.5, -1, 0, 1, 1.5], [44, 32, 0, -32, -44], clamp);
        const o = interpolate(ad, [0, 1, 1.6], [1, 0.75, 0], clamp);
        const blur = Math.min(1, ad) * 2.2;
        const dwell = p(t, it.land, 2.0, E.inOutSoft);
        const scroll = v ? mix(0, 260, dwell) : mix(0, 230, dwell);
        const siteT = 10 + (t - it.land);
        const w = v ? PHONE_W : WIN_W;
        const h = v ? PHONE_H : winH(780);
        return (
          <MotionBlur key={it.id} dx={(a - aPrev) * spacing * scale * 1.2} dy={0} style={{ position: "absolute", inset: 0, zIndex: 10 - Math.round(ad * 3) }}>
          <Place x={x} y={cy} w={w} h={h} scale={scale} ry={ry} opacity={o} blur={blur} zIndex={10 - Math.round(ad * 3)}>
            {v ? <SitePhone id={it.id} t={siteT} scroll={scroll} /> : <SiteWindow id={it.id} t={siteT} scroll={scroll} vh={780} />}
            {/* sector label */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: v ? -110 : -78,
                transform: `translateX(-50%) scale(${1 / scale * (v ? 0.9 : 0.62)})`,
                transformOrigin: "50% 0%",
                whiteSpace: "nowrap",
                padding: "12px 22px",
                borderRadius: 99,
                background: "rgba(255,255,255,0.8)",
                boxShadow: "0 0 0 1px rgba(0,0,0,0.05), 0 12px 30px -14px rgba(0,0,0,0.25)",
                fontFamily: F.ui,
                fontWeight: 600,
                fontSize: 26,
                color: "#1D1D1F",
                letterSpacing: "-0.01em",
                opacity: p(t, it.land - 0.1, 0.4) * (1 - Math.min(1, ad * 1.5)),
              }}
            >
              {it.label}
            </div>
          </Place>
          </MotionBlur>
        );
      })}
    </>
  );
};
