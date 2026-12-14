import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, track } from "../lib/motion";
import { Ascua } from "../sites/Ascua";
import { Forja } from "../sites/Forja";
import { TorqueQuote } from "../sites/Torque";
import { InCursor } from "../sites/Sereno";
import { Place, SiteWindow, useLayout } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { pulse } from "../calma/Hook";
import { wt } from "./tl";

/** A page region shown frameless and magnified: page point (fx, fy) is placed at screen (cx, cy). */
const Macro: React.FC<{ cx: number; cy: number; fx: number; fy: number; scale: number; children: React.ReactNode; w?: number }> = ({ cx, cy, fx, fy, scale, children, w = 1440 }) => (
  <div style={{ position: "absolute", left: cx - fx, top: cy - fy, width: w, transform: `scale(${scale})`, transformOrigin: `${fx}px ${fy}px` }}>{children}</div>
);

const Guide: React.FC<{ y: number; label: string; k: number; W: number; color?: string }> = ({ y, label, k, W, color = "rgba(212,161,90,0.9)" }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: W, height: 0 }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 1.5, background: color, transform: `scaleX(${k})`, transformOrigin: "0 50%", opacity: 0.8 }} />
    <div style={{ position: "absolute", right: 40, top: -30, fontFamily: F.mono, fontSize: 18, letterSpacing: "0.16em", color, opacity: k }}>{label}</div>
  </div>
);

/** Grey "template" website card. */
export const TemplateCard: React.FC<{ w: number; h: number; seed: number }> = ({ w, h, seed }) => {
  const s = w / 560;
  return (
    <div style={{ width: w, height: h, borderRadius: 12 * s, overflow: "hidden", background: "#2A2A2D", boxShadow: "0 0 0 1px rgba(255,255,255,0.06)" }}>
      <div style={{ height: 22 * s, background: "#333336", display: "flex", alignItems: "center", gap: 5 * s, padding: `0 ${10 * s}px` }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 7 * s, height: 7 * s, borderRadius: 9, background: "#555" }} />
        ))}
      </div>
      <div style={{ padding: 18 * s }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ width: 70 * s, height: 14 * s, background: "#4A4A4E", borderRadius: 3 }} />
          <div style={{ display: "flex", gap: 8 * s }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ width: 34 * s, height: 8 * s, background: "#444448", borderRadius: 3 }} />
            ))}
          </div>
        </div>
        <div style={{ marginTop: 26 * s, textAlign: "center", fontFamily: "Times New Roman, serif", color: "#77777C", fontSize: 26 * s }}>{seed % 2 ? "Bienvenido a nuestra web" : "Bienvenidos"}</div>
        <div style={{ margin: `${10 * s}px auto 0`, width: 230 * s, height: 8 * s, background: "#444448", borderRadius: 3 }} />
        <div style={{ margin: `${18 * s}px auto 0`, width: 90 * s, height: 26 * s, background: "#555559", borderRadius: 4 }} />
        <div style={{ display: "flex", gap: 12 * s, marginTop: 26 * s }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 92 * s, background: "#38383B", borderRadius: 6 * s }} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const Middle: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < 12.5 - 1e-4 || t >= 18.5) return null;
  const b7 = wt("b7", -0.05);
  const b8 = wt("b8", -0.05);

  // ---------------------------------------------------------------- details (12.5 – 15.5)
  let shot: React.ReactNode = null;
  const settle = (start: number) => mix(1.07, 1, p(t, start, 0.45, E.out));
  if (t < 13.5) {
    // typography macro on Ascua
    const z = (v ? 1.5 : 2.05) * settle(12.5) * mix(1, 1.05, p(t, 12.5, 1, E.linear));
    const k = (d: number) => p(t, 12.62 + d, 0.4, E.inOutSoft);
    const cy = v ? 820 : 470;
    const toScreen = (py: number) => cy + (py - 530) * z;
    shot = (
      <>
        <Macro cx={W / 2} cy={cy} fx={720} fy={530} scale={z}>
          <div style={{ height: 900, overflow: "hidden" }}>
            <Ascua t={10} />
          </div>
        </Macro>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.65) 100%)" }} />
        <Guide y={toScreen(472)} label="ALTURA DE MAYÚSCULA" k={k(0)} W={W} />
        <Guide y={toScreen(512)} label="ALTURA X" k={k(0.08)} W={W} />
        <Guide y={toScreen(584)} label="LÍNEA BASE" k={k(0.16)} W={W} />
        <div style={{ position: "absolute", left: v ? 60 : 110, top: v ? 300 : 56, fontFamily: F.mono, fontSize: v ? 24 : 20, letterSpacing: "0.18em", color: "rgba(255,255,255,0.85)", opacity: p(t, 12.7, 0.4), padding: "10px 16px", borderRadius: 8, background: "rgba(0,0,0,0.55)", border: "1px solid rgba(212,161,90,0.5)" }}>
          BODONI MODA · ITÁLICA · 150 PT
        </div>
      </>
    );
  } else if (t < 14.5) {
    // instant quote close-up on Torque
    const sel = p(t, 13.68, 0.25, E.out);
    const z = (v ? 1.55 : 1.5) * settle(13.5);
    const cx = track(t, [
      [13.5, 420],
      [13.66, 164, E.inOutSoft],
    ]);
    const cyy = track(t, [
      [13.5, 360],
      [13.66, 214, E.inOutSoft],
    ]);
    shot = (
      <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, #1A1F26 0%, #0A0C0F 70%)" }} />
        <Macro cx={W / 2} cy={v ? 820 : H / 2 - 20} fx={300} fy={240} scale={z} w={600}>
          <TorqueQuote s={{ sel, price: p(t, 13.75, 0.6, E.outSoft), cx, cy: cyy, co: p(t, 13.5, 0.1) * (1 - p(t, 14.35, 0.1)), cp: pulse(t, 13.68) }} />
        </Macro>
      </>
    );
  } else {
    // pricing hover on Forja
    const hover = p(t, 14.62, 0.4, E.outBack);
    const z = (v ? 1.05 : 1.3) * settle(14.5);
    shot = (
      <>
        <div style={{ position: "absolute", inset: 0, background: "#080808" }} />
        <Macro cx={W / 2} cy={v ? 820 : H / 2 - 30} fx={720} fy={1790} scale={z}>
          <div style={{ position: "relative" }}>
            <Forja t={10} s={{ hover }} />
            <div style={{ position: "absolute", left: 0, top: 0 }}>
              <InCursor c={{ x: track(t, [[14.5, 1000], [14.62, 790, E.inOutSoft]]), y: track(t, [[14.5, 1950], [14.62, 1800, E.inOutSoft]]), press: 0, o: p(t, 14.5, 0.08) }} scale={1 / z} />
            </div>
          </div>
        </Macro>
      </>
    );
  }
  const detailsO = t < 15.5 ? 1 : 0;

  // ---------------------------------------------------------------- rivals (15.5 – 18.5)
  const rivals = t >= 15.5;
  const cols = 3;
  const cw = v ? 320 : 540;
  const chh = cw * (892 / 1440);
  const gx = v ? 350 : 600;
  const gy = v ? chh + 40 : chh + 50;
  const recede = p(t, b8[3] - 0.05, 1.1, E.inOut);
  const zoom = p(t, 17.15, 1.35, E.in);
  const camS = mix(1.12, 1, p(t, 15.5, 0.6, E.out)) * mix(1, v ? 4.6 : 3.4, zoom);
  const cyG = v ? 980 : 560;

  return (
    <>
      {detailsO > 0 && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          {shot}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: v ? 0 : 420, background: "linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)" }} />
          <div style={{ position: "absolute", left: v ? 0 : 110, right: v ? 0 : undefined, top: v ? 1420 : 820, ...headline(v ? 80 : 74, "#fff") }}>
            <Words t={t} dark align={v ? "center" : "left"} words={ws(v ? "Cada detalle, \n pensado para que \n tu negocio destaque." : "Cada detalle, pensado para \n que tu negocio destaque.", b7, { grad: [7] })} />
          </div>
        </div>
      )}
      {rivals && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${camS})`, transformOrigin: `${W / 2}px ${cyG}px`, filter: zoom > 0.3 ? `blur(${(zoom - 0.3) * 10}px)` : undefined }}>
            {Array.from({ length: 9 }).map((_, i) => {
              const r = Math.floor(i / cols) - 1;
              const c = (i % cols) - 1;
              const center = i === 4;
              const dist = Math.hypot(r, c);
              const k = mix(0.55, 1, p(t, 15.5 + dist * 0.04, 0.4, E.out));
              const x = W / 2 + c * gx;
              const y = cyG + r * gy;
              if (center) {
                const lift = p(t, b8[3], 1.0, E.inOut);
                return (
                  <Place key={i} x={x} y={y} w={1440} h={892} scale={(cw / 1440) * mix(1, 1.32, lift) * k} zIndex={5}>
                    <div style={{ borderRadius: 16, boxShadow: `0 0 ${120 * lift}px rgba(242,32,26,${0.45 * lift})` }}>
                      <SiteWindow id="forja" t={10} vh={840} />
                    </div>
                  </Place>
                );
              }
              return (
                <Place
                  key={i}
                  x={x + c * 60 * recede}
                  y={y + r * 40 * recede + 90 * recede}
                  w={cw}
                  h={chh}
                  scale={k * mix(1, 0.72, recede)}
                  z={-600 * recede}
                  opacity={mix(0.4, 1, (k - 0.55) / 0.45) * mix(1, 0.22, recede)}
                  blur={recede * 5}
                  zIndex={1}
                >
                  <TemplateCard w={cw} h={chh} seed={i} />
                </Place>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: v ? 330 : 96, ...headline(v ? 76 : 64, "#fff"), opacity: 1 - p(t, 17.6, 0.3) }}>
            <Words t={t} dark words={ws(v ? "y que tu competencia \n se quede atrás." : "y que tu competencia se quede atrás.", b8, { dim: [0, 1, 2, 3], grad: [5, 6] })} dimColor="rgba(235,235,245,0.55)" />
          </div>
          <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: 0.55 * p(t, 18.38, 0.12, E.in) }} />
        </div>
      )}
    </>
  );
};
