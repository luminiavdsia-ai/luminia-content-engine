import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, springy, track } from "../lib/motion";
import { Notif, Photo } from "../ui/Fx";
import { Cursor } from "../ui/Frames";
import { Place, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { pulse } from "../calma/Hook";
import { HotWords } from "./Hook";
import { GRAD_HOT, bar, wt } from "./tl";

const TYPED = "Tu casa, reformada sin sorpresas.";

/** 12.1 – 17.7 s: animation, copywriting and conversion demos, one per bar. */
export const Demos: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  const A = bar(4);
  const Bb = bar(5);
  const Cc = bar(6);
  const END = bar(7);
  if (t < A - 0.15 || t >= END + 0.05) return null;
  const d7a = wt("d7a", -0.04);
  const d7b = wt("d7b", -0.04);
  const d7c = wt("d7c", -0.04);
  const seg = t < Bb ? 0 : t < Cc ? 1 : 2;
  const segStart = [A, Bb, Cc][seg];
  const u = t - segStart;
  const enter = p(u, -0.1, 0.32, E.out);
  const exit = p(t, [Bb, Cc, END][seg] - 0.1, 0.12, E.in);
  const o = enter * (1 - exit);

  let content: React.ReactNode = null;
  if (seg === 0) {
    // replay the Compás entrance animation inside a tilted browser, then scroll
    const scrollK = p(u, 0.95, 0.5, E.inOut);
    content = (
      <Place x={W / 2} y={v ? 960 : H / 2 - 40} w={WIN_W} h={winH(840)} scale={(v ? 0.72 : 0.66) * mix(1.08, 1, enter)} rx={mix(12, 4, enter)} ry={v ? 0 : -8}>
        <div style={{ boxShadow: "0 0 120px rgba(255,46,147,0.35)", borderRadius: 16 }}>
          <SiteWindow id="compas" t={(u - 0.05) * 0.95} scroll={scrollK * 760} />
        </div>
      </Place>
    );
  } else if (seg === 1) {
    // copywriting: a generic headline gets struck out, a persuasive one is typed
    const strike = p(u, 0.12, 0.25, E.inOut);
    const typedN = Math.max(0, Math.min(TYPED.length, Math.round(((u - 0.32) / 0.8) * TYPED.length)));
    const caret = Math.floor(t * 4) % 2 === 0 ? 1 : 0.2;
    const size = v ? 84 : 112;
    content = (
      <div style={{ position: "absolute", left: v ? 70 : 220, right: v ? 70 : 220, top: v ? 700 : 220 }}>
        <div style={{ fontFamily: F.martian, fontSize: v ? 22 : 18, letterSpacing: "0.18em", color: "rgba(255,255,255,0.5)" }}>ANTES</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 10, fontFamily: "Times New Roman, serif", fontSize: v ? 54 : 64, color: "rgba(255,255,255,0.45)" }}>
          Bienvenidos a nuestra web
          <div style={{ position: "absolute", left: -6, right: -6, top: "55%", height: 5, background: "#FF3B30", transform: `scaleX(${strike})`, transformOrigin: "0 50%", boxShadow: "0 0 20px rgba(255,59,48,0.8)" }} />
        </div>
        <div style={{ fontFamily: F.martian, fontSize: v ? 22 : 18, letterSpacing: "0.18em", color: "#FFC72C", marginTop: v ? 60 : 56 }}>DESPUÉS</div>
        <div style={{ fontFamily: F.oswald, fontWeight: 700, fontSize: size, lineHeight: 1.0, textTransform: "uppercase", color: "#F4F4F2", marginTop: 12, minHeight: size * 2 }}>
          {TYPED.slice(0, Math.min(typedN, TYPED.indexOf("sin")))}
          {typedN > TYPED.indexOf("sin") && <span style={{ color: "#FFC72C" }}>{TYPED.slice(TYPED.indexOf("sin"), typedN)}</span>}
          <span style={{ display: "inline-block", width: size * 0.06, height: size * 0.82, background: "#FFC72C", marginLeft: 6, verticalAlign: "-0.08em", opacity: caret }} />
        </div>
      </div>
    );
  } else {
    // conversion: reserve a table → confirmation + bookings chart
    const press = pulse(t, Cc + 0.5);
    const cx = track(t, [
      [Cc + 0.05, W / 2 + (v ? 300 : 500)],
      [Cc + 0.45, W / 2 + (v ? 190 : 330), E.inOutSoft],
    ]);
    const cy = track(t, [
      [Cc + 0.05, (v ? 900 : 560) + 250],
      [Cc + 0.45, (v ? 900 : 560) + 18, E.inOutSoft],
    ]);
    const toast = Math.min(1.05, springy(t, Cc + 0.6, { freq: 2.4, damping: 0.68 }));
    const chart = p(u, 0.75, 0.8, E.out);
    const bars = [0.35, 0.42, 0.4, 0.55, 0.62, 0.78, 1.0];
    content = (
      <>
        <div style={{ position: "absolute", left: W / 2 - (v ? 470 : 640), top: (v ? 900 : 560) - 60, width: v ? 940 : 1280, transform: `scale(${mix(1.06, 1, enter)})` }}>
          {/* reservation bar (Ámbar style) */}
          <div style={{ height: 120, display: "flex", alignItems: "center", background: "rgba(21,26,23,0.92)", border: "1px solid rgba(224,160,58,0.35)", fontFamily: F.josefin, color: "#F1E6D2" }}>
            {[
              ["DÍA", "Viernes, 17"],
              ["HORA", "22:30"],
              ["PERSONAS", "Dos"],
            ].map(([a, b], i) => (
              <div key={a} style={{ flex: 1, padding: "0 30px", borderRight: "1px solid rgba(224,160,58,0.3)", display: v && i === 2 ? "none" : undefined }}>
                <div style={{ fontSize: 14, letterSpacing: "0.4em", color: "#E0A03A" }}>{a}</div>
                <div style={{ fontFamily: F.italiana, fontSize: 36, marginTop: 4 }}>{b}</div>
              </div>
            ))}
            <div style={{ height: "100%", padding: "0 44px", background: "#E0A03A", color: "#0D110F", display: "flex", alignItems: "center", fontSize: 18, letterSpacing: "0.26em", fontWeight: 600, transform: `scale(${1 - 0.04 * press})` }}>RESERVAR MESA</div>
          </div>
        </div>
        <Cursor x={cx} y={cy} press={press} opacity={p(t, Cc, 0.12) * (1 - p(t, Cc + 1.1, 0.2))} hand scale={v ? 1.5 : 1.3} />
        <div style={{ position: "absolute", left: W / 2 - (v ? 420 : 640), top: v ? 420 : 170, transform: `translateY(${(1 - Math.min(1, toast)) * -60}px) scale(${mix(0.9, 1, Math.min(1, toast)) * (v ? 1.2 : 1.25)})`, transformOrigin: "0 0", opacity: Math.min(1, toast * 1.4) }}>
          <Notif dark icon={<Photo src="ambar/hero" style={{ width: "100%", height: "100%" }} />} app="Ámbar Coctelería" title="Reserva confirmada ✓" body="Viernes 17 · 22:30 · 2 personas" width={v ? 700 : 460} />
        </div>
        {/* bookings chart card */}
        <div style={{ position: "absolute", left: W / 2 + (v ? -420 : 120), top: v ? 1110 : 140, width: v ? 840 : 520, padding: 28, borderRadius: 26, background: "rgba(28,28,30,0.9)", border: "1px solid rgba(255,255,255,0.1)", fontFamily: F.ui, color: "#fff", opacity: chart, transform: `translateY(${(1 - chart) * 30}px)` }}>
          <div style={{ fontSize: v ? 24 : 18, color: "rgba(235,235,245,0.6)", fontWeight: 600 }}>Reservas este mes</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <div style={{ fontSize: v ? 76 : 64, fontWeight: 750, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{Math.round(148 * chart)}</div>
            <div style={{ fontSize: v ? 30 : 24, fontWeight: 700, color: "#30D158" }}>↑ 32 %</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: v ? 160 : 120, marginTop: 10 }}>
            {bars.map((b, i) => (
              <div key={i} style={{ flex: 1, height: `${b * 100 * p(u, 0.8 + i * 0.05, 0.5, E.out)}%`, borderRadius: 8, background: i === bars.length - 1 ? GRAD_HOT : "rgba(255,255,255,0.18)" }} />
            ))}
          </div>
        </div>
      </>
    );
  }

  const capWords = [
    [
      { w: "Animaciones", t: d7a[0] },
      { w: "que", t: d7a[1] },
      { w: "atrapan.", t: d7a[2], hot: true },
    ],
    [
      { w: "Textos", t: d7b[0] },
      { w: "que", t: d7b[1] },
      { w: "convencen.", t: d7b[2], hot: true },
    ],
    [
      { w: "Un", t: d7c[0] },
      { w: "diseño", t: d7c[1] },
      { w: "que", t: d7c[2] },
      { w: "vende.", t: d7c[3], hot: true },
    ],
  ][seg];

  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, filter: o < 0.99 ? `blur(${(1 - o) * 12}px)` : undefined }}>
      {content}
      <div style={{ position: "absolute", left: v ? 0 : 110, right: v ? 0 : undefined, top: v ? (seg === 1 ? 300 : 300) : H - 150, transform: "translateY(-50%)" }}>
        <HotWords t={t} size={v ? 88 : 84} align={v ? "center" : "left"} words={capWords} />
      </div>
    </div>
  );
};
