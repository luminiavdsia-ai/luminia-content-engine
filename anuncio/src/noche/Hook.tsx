import React from "react";
import { E, mix, p, springy } from "../lib/motion";
import { Notif } from "../ui/Fx";
import { Phone } from "../ui/Frames";
import { Place, PHONE_H, PHONE_W, SiteWindow, WIN_W, useLayout, winH } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { Movere, MOV } from "../sites/Movere";
import { LockScreen, dayK } from "./Night";
import { wt } from "./tl";

const MovTile: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: MOV.ink, display: "grid", placeItems: "center" }}>
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 40 40">
      <path d="M6 30 C 10 8, 18 8, 20 22 C 22 8, 30 8, 34 30" stroke="#7FD6CC" strokeWidth="4.2" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="33" r="3.2" fill={MOV.coral} />
    </svg>
  </div>
);
export { MovTile };

/** 0 – 7.9 s: lock screen at 3 a.m. → booking notification → tap → sunrise → hand-off to the desktop site. */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t > 8.2) return null;
  const k = dayK(t);
  const c1 = wt("c1", -0.05);
  const c2 = wt("c2", -0.05);
  const c3 = wt("c3", -0.05);
  c1[0] = -0.5; // first word already visible on frame 0

  // text colour follows the sunrise
  const ink = `rgb(${Math.round(mix(255, 29, k))},${Math.round(mix(255, 29, k))},${Math.round(mix(255, 31, k))})`;
  const textBox: React.CSSProperties = v
    ? { position: "absolute", left: 0, right: 0, top: 330, transform: "translateY(-50%)", ...headline(76, ink) }
    : { position: "absolute", left: 150, width: 900, top: H / 2, transform: "translateY(-50%)", ...headline(92, ink) };
  const align = v ? "center" : "left";

  // phone pose
  const wake = p(t, 2.6, 0.4);
  const unlock = p(t, 5.02, 0.6, E.inOut);
  const exitK = p(t, 6.95, 0.85, E.inOut);
  const px = v ? mix(W / 2, W / 2, exitK) : mix(1300, 2400, exitK);
  const py = v ? mix(1230, 2700, exitK) : H / 2 + Math.sin(t * 0.6) * 6;
  const ps = (v ? 1.34 : 1.0) * mix(1, 1.03, p(t, 0, 5, E.linear));
  const notifK = Math.min(1.04, springy(t, 2.6, { freq: 2.2, damping: 0.7 }));
  const tap = Math.max(0, 1 - Math.abs(t - 4.97) / 0.18);

  // desktop browser rising in for the hand-off
  const bK = p(t, 7.05, 0.85, E.out);
  const bx = W / 2;
  const by = mix(H + 600, v ? 560 : H / 2, bK);
  const bs = (v ? 0.66 : 0.6) * mix(1, 0.97, p(t, 8.0, 4, E.linear));
  const textOut = 1 - p(t, 7.12, 0.35, E.in);

  return (
    <>
      {/* phrases */}
      <div style={{ ...textBox, opacity: textOut }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={2.38} align={align} words={ws(v ? "Son las tres \n de la madrugada." : "Son las tres \n de la madrugada.", c1, { grad: [5] })} dark={k < 0.5} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={4.98} align={align} words={ws("Y alguien acaba \n de pedir cita \n en tu web.", c2, { grad: [5] })} dark={k < 0.5} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} align={align} words={ws(v ? "Porque una buena web \n nunca duerme." : "Porque una \n buena web \n nunca duerme.", c3, { grad: [4, 5] })} dark={k < 0.5} />
        </div>
      </div>

      {/* phone */}
      <Place x={px} y={py} w={PHONE_W} h={PHONE_H} scale={ps} ry={v ? 0 : mix(-8, -18, exitK)} rx={v ? 4 : 2}>
        <div style={{ position: "relative" }}>
          <Phone statusDark={false} bg="#0A0F2C" shadow>
            <div style={{ position: "relative", width: 390, height: 844 }}>
              <div style={{ position: "absolute", inset: 0, transform: `translateY(${-unlock * 844}px)` }}>
                <LockScreen t={t} wake={wake} />
                {/* glow behind notification when it lands */}
                <div style={{ position: "absolute", left: 0, right: 0, top: 230, height: 200, background: "radial-gradient(ellipse at 50% 50%, rgba(140,200,255,0.35) 0%, rgba(140,200,255,0) 70%)", opacity: wake * (1 - p(t, 3.6, 1.2)) }} />
                <div style={{ position: "absolute", left: 10, right: 10, top: 270, transform: `translateY(${(1 - notifK) * -120}px) scale(${mix(0.9, 1, Math.min(1, notifK)) * (1 - 0.03 * tap)})`, opacity: Math.min(1, notifK * 1.5) }}>
                  <Notif dark icon={<MovTile size={42} />} app="Movere Fisioterapia" title="Nueva cita reservada" body="Lucía M. · Jueves 16, 10:00" width={370} />
                  {tap > 0.01 && <div style={{ position: "absolute", left: 160, top: 24, width: 60, height: 60, borderRadius: 99, background: `rgba(255,255,255,${0.35 * tap})`, transform: `scale(${0.6 + 0.6 * tap})` }} />}
                </div>
              </div>
              <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - unlock) * 844}px)`, background: MOV.bg }}>
                <Movere t={t - 5.3} m />
              </div>
            </div>
          </Phone>
        </div>
      </Place>

      {/* desktop site rising (hand-off to the showcase) */}
      {bK > 0.001 && t < 7.95 && (
        <Place x={bx} y={by} w={WIN_W} h={winH(840)} scale={bs} rx={mix(18, 0, bK)} opacity={bK}>
          <SiteWindow id="movere" t={t - 6.6} />
        </Place>
      )}
    </>
  );
};

