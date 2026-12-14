import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, rand, springy } from "../lib/motion";
import { Notif, Photo } from "../ui/Fx";
import { PHONE_H, PHONE_W, Place, SitePhone, SiteWindow, useLayout, winH } from "../ui/Scene";
import { GRAD_DARK } from "../ui/Text";
import { Gauge } from "../calma/Features";

const SL = [
  { at: 18.5, text: "Diseño\núnico.", vis: "mosaic" },
  { at: 19.5, text: "Ultra\nrápida.", vis: "gauge" },
  { at: 20.5, text: "Perfecta\nen el móvil.", vis: "phones" },
  { at: 21.5, text: "Lista para\nvender.", vis: "notifs" },
] as const;
const END = 22.32;

const NOTIFS = [
  { icon: "ascua/hero", app: "Ascua", title: "Nueva reserva · Mesa para 4", body: "Sábado 18 · 21:30" },
  { icon: "navaja/cut", app: "Navaja Barber Club", title: "Nueva cita", body: "Hoy · 17:30 · Corte + barba" },
  { icon: "forja/hero", app: "Forja Boxing Club", title: "Nuevo socio", body: "Plan Ilimitado · 59 €/mes" },
];

export const Slams: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < 18.45 || t > END + 0.1) return null;
  const idx = SL.findIndex((s, i) => t >= s.at - 0.02 && (i === SL.length - 1 || t < SL[i + 1].at - 0.02));
  if (idx < 0) return null;
  const s = SL[idx];
  const u = t - s.at;
  const end = idx === SL.length - 1 ? END : SL[idx + 1].at;
  const k = p(u, -0.02, 0.22, E.out);
  const out = p(t, end - 0.09, 0.09, E.in);
  const o = k * (1 - out);
  const vx = v ? W / 2 : 1340;
  const vy = v ? 1180 : H / 2;

  let vis: React.ReactNode = null;
  if (s.vis === "mosaic") {
    const ids = ["navaja", "torque", "ascua", "forja"];
    vis = ids.map((id, i) => {
      const c = i % 2 ? 1 : -1;
      const r = i < 2 ? -1 : 1;
      const kk = p(u, i * 0.05, 0.4, E.out);
      const sc = v ? 0.33 : 0.3;
      const gx = v ? 250 : 236;
      const gy = v ? 165 : 150;
      return (
        <Place
          key={id}
          x={vx + c * gx * mix(2.2, 1, kk) + u * 20 * c}
          y={vy + r * gy * mix(2.2, 1, kk)}
          w={1440}
          h={winH(840)}
          scale={sc * mix(0.7, 1, kk)}
          rx={14}
          ry={-10}
          rz={-6}
          opacity={kk}
          blur={(1 - kk) * 10}
        >
          <SiteWindow id={id} t={10} vh={840} />
        </Place>
      );
    });
  } else if (s.vis === "gauge") {
    const size = v ? 560 : 460;
    vis = (
      <div style={{ position: "absolute", left: vx - size / 2, top: vy - size / 2 - 30, transform: `scale(${mix(0.85, 1, k)})` }}>
        <Gauge t={t} start={s.at + 0.02} size={size} dark />
        <div style={{ textAlign: "center", marginTop: 18, fontFamily: F.ui, fontWeight: 650, fontSize: v ? 38 : 32, color: "#fff" }}>
          Carga en <span style={{ color: "#30D158" }}>0,8 s</span>
        </div>
        {/* speed streaks */}
        {Array.from({ length: 10 }).map((_, i) => {
          const y = (rand(i) - 0.5) * size * 1.4;
          const len = 120 + rand(i + 9) * 260;
          const x = ((u * (900 + rand(i + 3) * 700)) % (size * 2.4)) - size * 1.2;
          return <div key={i} style={{ position: "absolute", left: size / 2 + x - len, top: size / 2 + y, width: len, height: 2, background: "linear-gradient(90deg, rgba(48,209,88,0), rgba(48,209,88,0.55))", opacity: 0.6 }} />;
        })}
      </div>
    );
  } else if (s.vis === "phones") {
    const ph = [
      { id: "ascua", dx: -1 },
      { id: "torque", dx: 1 },
      { id: "forja", dx: 0 },
    ];
    vis = ph.map((q, i) => {
      const sp = Math.min(1.05, springy(t, s.at + i * 0.06, { freq: 2.4, damping: 0.65 }));
      return (
        <Place
          key={q.id}
          x={vx + q.dx * (v ? 280 : 250) * sp}
          y={vy + (1 - Math.min(1, sp)) * 600 + (q.dx === 0 ? -20 : 30)}
          w={PHONE_W}
          h={PHONE_H}
          scale={v ? 0.82 : 0.7}
          rz={q.dx * 9 * sp}
          opacity={Math.min(1, sp * 2)}
          zIndex={q.dx === 0 ? 3 : 1}
        >
          <SitePhone id={q.id} t={10} scroll={u * 60} />
        </Place>
      );
    });
  } else {
    vis = NOTIFS.map((n, i) => {
      const kk = p(u, i * 0.12, 0.45, E.outBack);
      return (
        <div
          key={n.app}
          style={{
            position: "absolute",
            left: vx - (v ? 420 : 300),
            top: vy - (v ? 260 : 220) + i * (v ? 175 : 150),
            opacity: p(u, i * 0.12, 0.15),
            transform: `translateY(${(1 - kk) * -50}px) scale(${mix(0.9, 1, kk) * (v ? 1.2 : 1.3)})`,
            transformOrigin: "0 0",
          }}
        >
          <Notif dark icon={<Photo src={n.icon} style={{ width: "100%", height: "100%" }} />} app={n.app} title={n.title} body={n.body} width={v ? 700 : 460} />
        </div>
      );
    });
  }

  const lines = s.text.split("\n");
  const whiteIn = 0.55 * (1 - p(t, 18.5, 0.22, E.out));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out * 0.999 }}>
      {whiteIn > 0.001 && <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: whiteIn, zIndex: 9 }} />}
      <div style={{ position: "absolute", inset: 0, opacity: o, filter: out > 0.01 ? `blur(${out * 16}px)` : undefined }}>{vis}</div>
      <div
        style={{
          position: "absolute",
          left: v ? 0 : 110,
          right: v ? 0 : undefined,
          top: v ? 420 : H / 2,
          transform: `translateY(-50%) scale(${mix(1.18, 1, k)})`,
          transformOrigin: v ? "50% 50%" : "0% 50%",
          opacity: o,
          filter: o < 0.99 ? `blur(${(1 - o) * 20}px)` : undefined,
          fontFamily: F.ui,
          fontWeight: 750,
          fontSize: v ? 116 : 132,
          letterSpacing: "-0.045em",
          lineHeight: 1.0,
          color: "#fff",
          textAlign: v ? "center" : "left",
        }}
      >
        {lines.map((l, i) => (
          <div key={i}>
            {i === lines.length - 1 ? (
              <span style={{ backgroundImage: GRAD_DARK, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.08em" }}>{l}</span>
            ) : (
              l
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
