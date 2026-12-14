import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, track } from "../lib/motion";
import { Photo } from "../ui/Fx";
import { Cursor } from "../ui/Frames";
import { useLayout } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { wt } from "./tl";

/** Geometry of the search panel – shared with the Sereno scene for the card→page morph. */
export const searchGeo = (W: number, v: boolean) => {
  const PW = v ? 920 : 1000;
  const barH = 88;
  const rowH = 108;
  const top = v ? 860 : 440;
  return { PW, barH, rowH, top, cx: W / 2, row1: { cx: W / 2, cy: top + barH + 10 + rowH / 2, w: PW - 20, h: rowH - 8 } };
};
export const pulse = (t: number, at: number) => (t < at ? 0 : t < at + 0.06 ? (t - at) / 0.06 : Math.max(0, 1 - (t - at - 0.06) / 0.14));

const QUERY = "dentista en valencia";

const Skeleton: React.FC<{ w: number; h?: number; o?: number }> = ({ w, h = 14, o = 1 }) => (
  <div style={{ width: w, height: h, borderRadius: 8, background: `rgba(0,0,0,${0.07 * o})` }} />
);

const ToothTile: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.26, background: "#1E2925", display: "grid", placeItems: "center", flexShrink: 0 }}>
    <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24">
      <path
        d="M7.5 3C5 3 3.5 5 3.5 7.6c0 2.2.9 3.6 1.6 5.3.6 1.5.8 3.4 1.2 5.3.4 1.8.9 2.8 1.8 2.8 1.6 0 1.4-5.6 3.9-5.6s2.3 5.6 3.9 5.6c.9 0 1.4-1 1.8-2.8.4-1.9.6-3.8 1.2-5.3.7-1.7 1.6-3.1 1.6-5.3C20.5 5 19 3 16.5 3c-1.9 0-2.9 1.1-4.5 1.1S9.4 3 7.5 3z"
        stroke="#F7F4EE"
        strokeWidth="1.7"
        fill="none"
      />
    </svg>
  </div>
);
export { ToothTile };

/** Row content of the winning result – also drawn on top of the morph card in the next scene. */
export const ResultRow: React.FC<{ v: boolean; hover?: number }> = ({ v, hover = 0 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20, height: "100%", padding: "0 22px", background: `rgba(79,91,213,${0.07 * hover})`, borderRadius: 20 }}>
    <ToothTile size={58} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: F.ui, fontWeight: 650, fontSize: v ? 25 : 25, letterSpacing: "-0.02em", color: "#1D1D1F", whiteSpace: "nowrap" }}>Sereno · Clínica Dental en Valencia</div>
      <div style={{ fontFamily: F.ui, fontSize: 18, color: "#6E6E73", marginTop: 4, display: "flex", gap: 8, alignItems: "center", whiteSpace: "nowrap" }}>
        clinicasereno.es <span style={{ opacity: 0.5 }}>·</span> <span style={{ color: "#2F9E5B", fontWeight: 600 }}>Abierto</span> <span style={{ opacity: 0.5 }}>·</span> ★ 4,9
      </div>
    </div>
    {!v && <Photo src="sereno/hero" style={{ width: 132, height: 78, borderRadius: 12, flexShrink: 0 }} />}
  </div>
);

export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { v, W } = L;
  if (t > 6.7) return null;
  const g = searchGeo(W, v);

  // camera: slow push, then a dive into the first result (origin = its centre, so the morph lines up)
  const push = mix(1, 1.035, p(t, 0, 5.6, E.inOutSoft));
  const dive = p(t, 5.74, 0.85, E.inOut);
  const cam = push * mix(1, 1.85, dive);
  const sceneO = 1 - p(t, 5.82, 0.36, E.in);
  const diveBlur = dive * 9;

  const a1 = wt("a1", -0.05);
  a1[0] = -0.55; // first word already on screen at frame 0 (sound-off autoplay)
  const a2 = wt("a2", -0.05);
  const outA = 3.25;

  const typed = t < 0.35 ? 0 : Math.min(QUERY.length, Math.floor((t - 0.35) / 0.07) + 1);
  const caretOn = typed < QUERY.length ? 1 : Math.floor(t * 2.2) % 2 === 0 ? 1 : 0.15;
  const open = p(t, 1.86, 0.6, E.out);
  const panelH = g.barH + open * (14 + 3 * g.rowH);
  const hover = p(t, 5.35, 0.2, E.out);
  const press = pulse(t, 5.72);

  const hSize = v ? 76 : 80;
  const hy = v ? 470 : 258;

  // cursor path (composition coords)
  const cx = track(t, [
    [4.45, g.row1.cx + (v ? 300 : 420)],
    [5.4, g.row1.cx + (v ? 160 : 230), E.inOutSoft],
  ]);
  const cy = track(t, [
    [4.45, g.row1.cy + (v ? 420 : 300)],
    [5.4, g.row1.cy + 12, E.inOutSoft],
  ]);
  const cO = p(t, 4.45, 0.3) * (1 - p(t, 5.85, 0.2));

  return (
    <div style={{ position: "absolute", inset: 0, opacity: sceneO, transform: `scale(${cam})`, transformOrigin: `${g.row1.cx}px ${g.row1.cy}px`, filter: diveBlur > 0.1 ? `blur(${diveBlur}px)` : undefined }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - open) * (v ? 190 : 150)}px)` }}>
      {/* headline A */}
      <div style={{ position: "absolute", left: 0, right: 0, top: hy, transform: "translateY(-50%)", ...headline(hSize, "#1D1D1F") }}>
        <Words
          t={t}
          out={outA}
          words={
            v
              ? ws("Ahora mismo, \n alguien está buscando \n lo que tú ofreces.", a1, { grad: [7, 8] })
              : ws("Ahora mismo, alguien está \n buscando lo que tú ofreces.", a1, { grad: [7, 8] })
          }
        />
      </div>
      {/* headline B */}
      <div style={{ position: "absolute", left: 0, right: 0, top: hy, transform: "translateY(-50%)", ...headline(hSize * 1.08, "#1D1D1F") }}>
        <Words
          t={t}
          words={ws("La pregunta es… \n ¿qué encuentra?", a2, { grad: [3, 4], dim: [0, 1, 2] })}
          dimColor="#86868B"
        />
      </div>
      {/* search panel */}
      <div
        style={{
          position: "absolute",
          left: g.cx - g.PW / 2,
          top: g.top,
          width: g.PW,
          height: panelH,
          borderRadius: 34,
          background: "rgba(255,255,255,0.88)",
          backdropFilter: "blur(30px) saturate(160%)",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.05), 0 40px 80px -30px rgba(30,30,90,0.28), 0 12px 30px -16px rgba(0,0,0,0.12)",
          overflow: "hidden",
        }}
      >
        <div style={{ height: g.barH, display: "flex", alignItems: "center", padding: "0 30px", gap: 18 }}>
          <svg width="30" height="30" viewBox="0 0 24 24">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="#8E8E93" strokeWidth="2.2" fill="none" />
            <path d="M15.5 15.5L20 20" stroke="#8E8E93" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: F.ui, fontSize: 33, fontWeight: 450, letterSpacing: "-0.02em", color: "#1D1D1F", display: "flex", alignItems: "center" }}>
            {typed === 0 && <span style={{ color: "#AEAEB2", position: "absolute", marginLeft: 6 }}>Buscar</span>}
            {QUERY.slice(0, typed)}
            <span style={{ width: 3, height: 38, borderRadius: 2, background: "#4F5BD5", marginLeft: 2, opacity: caretOn }} />
          </div>
        </div>
        <div style={{ height: 1, background: "rgba(0,0,0,0.07)", margin: "0 24px", opacity: open }} />
        <div style={{ padding: "6px 10px" }}>
          {[0, 1, 2].map((i) => {
            const k = p(t, 1.95 + i * 0.08, 0.55, E.out);
            return (
              <div key={i} style={{ height: g.rowH, padding: "4px 0", boxSizing: "border-box", opacity: k, transform: `translateY(${(1 - k) * 18}px) scale(${i === 0 ? 1 - 0.012 * press : 1})` }}>
                {i === 0 ? (
                  <ResultRow v={v} hover={hover} />
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 20, height: "100%", padding: "0 22px", opacity: 0.85 }}>
                    <div style={{ width: 58, height: 58, borderRadius: 15, background: "rgba(0,0,0,0.06)" }} />
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                      <Skeleton w={v ? 420 : 470 - i * 60} h={16} />
                      <Skeleton w={v ? 260 : 300 - i * 40} h={12} o={0.7} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      </div>
      <Cursor x={cx} y={cy} press={press} opacity={cO} hand={hover > 0.5} />
    </div>
  );
};
