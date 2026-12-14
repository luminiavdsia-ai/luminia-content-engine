import React from "react";
import { E, mix, p, track } from "../lib/motion";
import { Notif } from "../ui/Fx";
import { Phone } from "../ui/Frames";
import { Browser } from "../ui/Frames";
import { PHONE_H, PHONE_W, useLayout } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { Sereno } from "../sites/Sereno";
import { ResultRow, ToothTile, pulse, searchGeo } from "./Hook";
import { wt } from "./tl";

const VH = 840;
const WIN = { w: 1440, h: VH + 52 };

// measured in the booking card (desktop / mobile)
const PTS = {
  d: { day: [354, 150], slot: [260, 274], go: [260, 417], scroll: 1828 },
  m: { day: [232.6, 113.5], slot: [171, 210], go: [171, 322], scroll: 814 },
};

/** Booking interaction state + in-card cursor for a given time. */
const booking = (t: number, m: boolean) => {
  const P = m ? PTS.m : PTS.d;
  const cx = track(t, [
    [10.95, m ? 250 : 430],
    [11.24, P.day[0], E.inOutSoft],
    [11.4, P.day[0]],
    [11.9, P.slot[0], E.inOutSoft],
    [12.05, P.slot[0]],
    [12.55, P.go[0], E.inOutSoft],
    [12.7, P.go[0]],
    [13.3, P.go[0] + 70, E.inOutSoft],
  ]);
  const cy = track(t, [
    [10.95, m ? 420 : 540],
    [11.24, P.day[1], E.inOutSoft],
    [11.4, P.day[1]],
    [11.9, P.slot[1], E.inOutSoft],
    [12.05, P.slot[1]],
    [12.55, P.go[1], E.inOutSoft],
    [12.7, P.go[1]],
    [13.3, P.go[1] + 60, E.inOutSoft],
  ]);
  const press = Math.max(pulse(t, 11.3), pulse(t, 11.95), pulse(t, 12.6));
  let co = p(t, 10.95, 0.25) * (1 - p(t, 13.2, 0.3));
  if (m) {
    // touch: only visible around each tap
    const near = (a: number) => Math.max(0, 1 - Math.abs(t - a - 0.02) / 0.22);
    co = Math.max(near(11.3), near(11.95), near(12.6));
  }
  return { day: p(t, 11.3, 0.28), slot: p(t, 11.95, 0.28), btn: pulse(t, 12.6), done: p(t, 12.75, 0.35), cx, cy, cp: press, co };
};

export const SerenoScene: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t < 5.7 || t > 14.4) return null;
  const g = searchGeo(W, v);
  const siteT = t - 6.0;
  const morph = p(t, 5.74, 0.8, E.inOut);
  const rowFade = 1 - p(t, 5.82, 0.3, E.out);
  const st = booking(t, v);

  // ------------------------------------------------ geometry of the hero object after the morph
  let X: number, Y: number, S: number, RY: number, RX: number, O: number, BL: number;
  const exit = p(t, 13.72, 0.55, E.inOut);
  if (!v) {
    X = track(t, [
      [6.5, W / 2],
      [7.4, W / 2],
      [8.25, W / 2 + 250, E.inOut],
      [9.9, W / 2 + 262],
      [10.7, W / 2, E.inOut],
    ]);
    S = track(t, [
      [6.5, 0.98],
      [7.4, 1.0, E.inOutSoft],
      [8.25, 0.74, E.inOut],
      [9.9, 0.76],
      [10.7, 0.98, E.inOut],
      [13.7, 1.0],
    ]);
    RY = track(t, [
      [7.4, 0],
      [8.25, -17, E.inOut],
      [9.9, -15],
      [10.7, 0, E.inOut],
    ]);
    RX = track(t, [
      [7.4, 0],
      [8.25, 3, E.inOut],
      [9.9, 3],
      [10.7, 0, E.inOut],
    ]);
    Y = H / 2;
  } else {
    X = W / 2;
    Y = track(t, [
      [6.5, 1180],
      [9.9, 1170],
      [10.7, 1060, E.inOut],
    ]);
    S = track(t, [
      [6.5, 1.36],
      [9.9, 1.38],
      [10.7, 1.6, E.inOut],
      [13.7, 1.62],
    ]);
    RY = 0;
    RX = 0;
  }
  // carousel exit to the left
  X = mix(X, v ? -420 : -560, exit);
  S = mix(S, v ? 1.1 : 0.72, exit);
  RY = mix(RY, 38, exit);
  O = 1 - p(t, 13.95, 0.3, E.in);
  BL = exit * 8;

  const objW = v ? PHONE_W : WIN.w;
  const objH = v ? PHONE_H : WIN.h;
  // ------------------------------------------------ card → object morph (clip rect)
  const fw = objW * S;
  const fh = objH * S;
  const k = morph;
  const cw = mix(g.row1.w * 1.035, fw, k);
  const ch = mix(g.row1.h * 1.035, fh, k);
  const ccx = mix(g.row1.cx, X, k);
  const ccy = mix(g.row1.cy, Y, k);
  const rad = mix(20, v ? 66 * S : 16 * S, k);
  const inner = mix(cw / objW, S, Math.min(1, k * 1.2));
  const scroll = v
    ? track(t, [
        [10.1, 0],
        [11.0, PTS.m.scroll, E.inOut],
      ])
    : track(t, [
        [10.1, 0],
        [11.0, PTS.d.scroll, E.inOut],
      ]);

  const a3 = wt("a3", -0.05);
  const content = v ? (
    <Phone scroll={scroll} statusDark bg="#F7F4EE" shadow={false}>
      <Sereno t={siteT} m s={st} />
      {/* iOS notification on the phone itself */}
      <div
        style={{
          position: "absolute",
          left: 10,
          right: 10,
          top: 12 + scroll,
          transform: `translateY(${mix(-140, 0, p(t, 12.98, 0.6, E.outBack))}px)`,
          opacity: p(t, 12.98, 0.25),
          zIndex: 9,
        }}
      >
        <Notif icon={<ToothTile size={42} />} app="Clínica Sereno" title="Cita confirmada ✓" body="Jueves 16 oct · 10:30 · Primera visita" width={370} />
      </div>
    </Phone>
  ) : (
    <Browser url="clinicasereno.es" vw={1440} vh={VH} scroll={scroll} shadow={false}>
      <Sereno t={siteT} s={st} />
    </Browser>
  );

  return (
    <>
      {/* hero object with 3D pose */}
      <div
        style={{
          position: "absolute",
          left: ccx - cw / 2,
          top: ccy - ch / 2,
          width: cw,
          height: ch,
          transform: `perspective(2400px) rotateX(${RX}deg) rotateY(${RY}deg)`,
          opacity: O,
          filter: BL > 0.1 ? `blur(${BL}px)` : undefined,
          borderRadius: rad,
          overflow: "hidden",
          background: k < 0.98 ? "#fff" : "transparent",
          boxShadow: v
            ? `0 ${80 * S}px ${120 * S}px -${40 * S}px rgba(0,0,0,${0.42 * k}), 0 0 0 1px rgba(0,0,0,0.05)`
            : `0 ${60 * S}px ${110 * S}px -${40 * S}px rgba(28,30,60,${0.34 * k}), 0 ${24 * S}px ${50 * S}px -${26 * S}px rgba(0,0,0,${0.24 * k}), 0 0 0 1px rgba(0,0,0,0.06)`,
        }}
      >
        <div style={{ position: "absolute", left: cw / 2 - objW / 2, top: ch / 2 - objH / 2, width: objW, height: objH, transform: `scale(${inner})` }}>{content}</div>
        {rowFade > 0.01 && (
          <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: rowFade, padding: "4px 0" }}>
            <div style={{ height: g.row1.h, transform: `translateY(${(ch - g.row1.h) / 2}px)` }}>
              <ResultRow v={v} hover={1} />
            </div>
          </div>
        )}
      </div>

      {/* headline beside (H) / above (V) */}
      {!v ? (
        <div style={{ position: "absolute", left: 140, top: H / 2, transform: "translateY(-50%)", width: 700, ...headline(104, "#1D1D1F") }}>
          <Words t={t} out={9.85} align="left" words={ws("Confianza \n desde el primer \n segundo.", [a3[4], a3[5], a3[6], a3[7], a3[8]], { grad: [0] })} />
          <div style={{ fontFamily: "inherit", fontSize: 28, fontWeight: 500, letterSpacing: "-0.01em", color: "#6E6E73", marginTop: 34, opacity: p(t, 9.0, 0.6) * (1 - p(t, 9.85, 0.3)) }}>
            Clínica Sereno · Valencia
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, transform: "translateY(-50%)", ...headline(72, "#1D1D1F") }}>
          <Words t={t} out={9.85} words={ws("Una web que transmite \n confianza desde \n el primer segundo.", a3, { grad: [4] })} />
        </div>
      )}

      {/* desktop notification (H) */}
      {!v && (
        <div
          style={{
            position: "absolute",
            right: 44,
            top: 40,
            transform: `translateX(${mix(520, 0, p(t, 12.98, 0.7, E.outBack))}px)`,
            opacity: p(t, 12.98, 0.3) * (1 - p(t, 13.75, 0.3)),
          }}
        >
          <Notif icon={<ToothTile size={42} />} app="Clínica Sereno" title="Cita confirmada ✓" body="Jueves 16 oct · 10:30 · Primera visita" width={430} />
        </div>
      )}
    </>
  );
};
