import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, track } from "../lib/motion";
import { Notif, Photo } from "../ui/Fx";
import { Place, PHONE_H, PHONE_W, SitePhone, useLayout } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { wt } from "./tl";

/** Lighthouse-style performance ring. */
export const Gauge: React.FC<{ t: number; start: number; size: number; dark?: boolean }> = ({ t, start, size, dark }) => {
  const k = p(t, start, 0.95, E.inOutSoft);
  const val = Math.round(100 * k);
  const r = size / 2 - 22;
  const C = 2 * Math.PI * r;
  return (
    <div style={{ width: size, height: size, position: "relative" }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
        <defs>
          <linearGradient id={`g${size}${dark ? "d" : "l"}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#30D158" />
            <stop offset="1" stopColor="#1FB45A" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={dark ? "rgba(255,255,255,0.1)" : "#E8E8ED"} strokeWidth={26} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#g${size}${dark ? "d" : "l"})`}
          strokeWidth={26}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${C * k} ${C}`}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.ui }}>
        <div style={{ fontSize: size * 0.33, fontWeight: 700, letterSpacing: "-0.05em", color: dark ? "#fff" : "#1D1D1F", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{val}</div>
        <div style={{ fontSize: size * 0.055, fontWeight: 600, color: dark ? "rgba(255,255,255,0.6)" : "#6E6E73", marginTop: size * 0.03, letterSpacing: "0.02em" }}>RENDIMIENTO</div>
      </div>
    </div>
  );
};

const AppIcon: React.FC<{ src: string; bg?: string }> = ({ src, bg }) => <Photo src={src} style={{ width: "100%", height: "100%", background: bg }} />;

export const NOTIFS_CALMA = [
  { icon: "olmo/hero", app: "Casa Olmo", title: "Nueva reserva · 2 noches", body: "Vie 17 – Dom 19 oct · 2 adultos" },
  { icon: "sereno/hero", app: "Clínica Sereno", title: "Nueva cita online", body: "Jueves 16 · 10:30 · Primera visita" },
  { icon: "huellas/hero", app: "Huellas", title: "Nuevo mensaje", body: "“¿Tenéis hueco mañana para vacunar?”" },
];

export const Features: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < 21.6 || t > 27.9) return null;
  const a5 = wt("a5", -0.06);
  const exitAll = p(t, 27.12, 0.5, E.inOut);
  const sceneO = 1 - exitAll;

  // phrases
  const ph1Out = 23.05;
  const ph2Out = 24.36;

  // gauge
  const gIn = p(t, 21.85, 0.6, E.out);
  const gOut = p(t, 23.05, 0.45, E.inOut);
  const gauge = (
    <div style={{ opacity: gIn * (1 - gOut), transform: `scale(${mix(0.88, 1, gIn) * mix(1, 1.18, gOut)})`, filter: gOut > 0.01 ? `blur(${gOut * 14}px)` : undefined }}>
      <Gauge t={t} start={22.05} size={v ? 560 : 440} />
      <div
        style={{
          margin: `${v ? 34 : 28}px auto 0`,
          width: "fit-content",
          padding: "12px 24px",
          borderRadius: 99,
          background: "#fff",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.05), 0 16px 30px -18px rgba(0,0,0,0.3)",
          fontFamily: F.ui,
          fontWeight: 600,
          fontSize: v ? 30 : 24,
          color: "#1D1D1F",
          opacity: p(t, 22.6, 0.4),
        }}
      >
        Carga en <span style={{ color: "#1FB45A" }}>0,8 s</span>
      </div>
    </div>
  );

  // phones
  const pIn = p(t, 23.12, 0.85, E.out);
  const pIn2 = p(t, 23.3, 0.85, E.out);
  const shift = p(t, 24.35, 0.7, E.inOut);
  const frontX = v ? mix(540, 600, shift) : mix(1390, 1590, shift);
  const frontY = v ? 1290 + (1 - pIn) * 900 : 560 + (1 - pIn) * 760;
  const frontS = v ? mix(1.12, 1.02, shift) : mix(0.98, 0.88, shift);
  const backX = v ? mix(810, 860, shift) : mix(1660, 1800, shift);
  const backY = v ? 1210 + (1 - pIn2) * 900 : 520 + (1 - pIn2) * 760;
  const scroll = track(t, [
    [23.6, 0],
    [26.8, 360, E.inOutSoft],
  ]);

  return (
    <div style={{ position: "absolute", inset: 0, opacity: sceneO, transform: `scale(${mix(1, 0.94, exitAll)})`, filter: exitAll > 0.01 ? `blur(${exitAll * 10}px)` : undefined }}>
      {/* phrases */}
      <div
        style={{
          position: "absolute",
          left: v ? 0 : 140,
          right: v ? 0 : undefined,
          width: v ? undefined : 820,
          top: v ? 330 : H / 2,
          transform: "translateY(-50%)",
          ...headline(v ? 104 : 118, "#1D1D1F"),
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={ph1Out} align={v ? "center" : "left"} words={ws("Rápida.", [a5[0]], { grad: [0] })} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={ph2Out} align={v ? "center" : "left"} words={ws("Perfecta \n en el móvil.", [a5[1], a5[2], a5[3], a5[4]], { grad: [3] })} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)", fontSize: v ? 92 : 100 }}>
          <Words
            t={t}
            align={v ? "center" : "left"}
            words={ws(v ? "Pensada para que \n te elijan a ti." : "Pensada para \n que te elijan \n a ti.", [a5[6], a5[7], a5[8], a5[9], a5[10], a5[11], a5[12]], { grad: [5, 6] })}
          />
        </div>
      </div>

      {/* gauge */}
      <div style={{ position: "absolute", left: (v ? W / 2 : 1390) - (v ? 280 : 220), top: v ? 860 : 270 }}>{gauge}</div>

      {/* phones */}
      <Place x={backX} y={backY} w={PHONE_W} h={PHONE_H} scale={(v ? 0.92 : 0.8) * mix(1, 0.94, shift)} ry={-12} opacity={pIn2 * 0.96} zIndex={1}>
        <SitePhone id="raiz" t={10 + t} scroll={scroll * 0.6} />
      </Place>
      <Place x={frontX} y={frontY} w={PHONE_W} h={PHONE_H} scale={frontS} ry={-4} opacity={pIn} zIndex={2}>
        <SitePhone id="olmo" t={10 + t} scroll={scroll} />
      </Place>

      {/* notifications */}
      {NOTIFS_CALMA.map((n, i) => {
        const at = a5[6] + i * 0.4;
        const k = p(t, at, 0.7, E.outBack);
        const o = p(t, at, 0.25);
        const x = v ? W / 2 - 420 : 830;
        const y = v ? 660 + i * 150 : 300 + i * 150;
        return (
          <div key={n.app} style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - k) * -40}px) scale(${mix(0.92, 1, k) * (v ? 1.2 : 1.18)})`, transformOrigin: "0 0", zIndex: 5 }}>
            <Notif icon={<AppIcon src={n.icon} />} app={n.app} title={n.title} body={n.body} width={v ? 700 : 480} />
          </div>
        );
      })}
    </div>
  );
};
