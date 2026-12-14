import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p } from "../lib/motion";
import { Browser } from "../ui/Frames";
import { useLayout } from "../ui/Scene";
import { Words, headline, ws } from "../ui/Text";
import { NavajaHero } from "../sites/Navaja";
import { wt } from "./tl";

/** Pose of the montage browser (shared with Montage so the hand-off at 4.5 s is seamless). */
export const MONTAGE_POSE = {
  h: { x: 1250, y: 540, s: 0.72, ry: -9, rx: 2 },
  v: { x: 540, y: 600, s: 0.74, ry: 0, rx: 5 },
};

type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number };
const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  s: mix(a.s, b.s, k),
  rx: mix(a.rx, b.rx, k),
  ry: mix(a.ry, b.ry, k),
  rz: mix(a.rz, b.rz, k),
});

const PERSP = 2400;
const rad = (d: number) => (d * Math.PI) / 180;
/** Screen position of a point on a layer (local px from the plane centre) – mirrors the CSS transform below. */
const project = (x: number, y: number, z: number, P: Pose) => {
  let X = x * P.s;
  let Y = y * P.s;
  let Z = z;
  const cz = Math.cos(rad(P.rz));
  const sz = Math.sin(rad(P.rz));
  [X, Y] = [X * cz - Y * sz, X * sz + Y * cz];
  const cx = Math.cos(rad(P.rx));
  const sx = Math.sin(rad(P.rx));
  [Y, Z] = [Y * cx - Z * sx, Y * sx + Z * cx];
  const w = 1 - Z / PERSP;
  return { x: P.x + X / w, y: P.y + Y / w };
};

const LABELS = ["Retícula", "Fotografía", "Tipografía", "Interacción"];

export const Opening: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, H, v } = L;
  if (t >= 4.5) return null;
  const b1 = wt("b1", -0.03);
  const b2 = wt("b2", -0.05);

  // ---------------------------------------------------------------- poses
  const hookPose: Pose = v
    ? { x: W / 2 + 20, y: 960 - t * 6, s: 0.68 + t * 0.014, rx: 12, ry: -20, rz: 4 }
    : { x: W / 2 + 40, y: H / 2 - t * 4, s: 0.9 + t * 0.015, rx: 10, ry: -18, rz: 2 };
  const isoPose: Pose = v ? { x: W / 2 - 110, y: 900, s: 0.47, rx: 56, ry: 0, rz: -34 } : { x: W / 2 - 60, y: 560, s: 0.64, rx: 55, ry: 0, rz: -35 };
  const flatPose: Pose = v ? { x: W / 2, y: 820, s: 0.72, rx: 0, ry: 0, rz: 0 } : { x: W / 2, y: 500, s: 0.82, rx: 0, ry: 0, rz: 0 };
  const M = v ? MONTAGE_POSE.v : MONTAGE_POSE.h;
  const montagePose: Pose = { x: M.x, y: M.y, s: M.s, rx: M.rx, ry: M.ry, rz: 0 };
  const kIso = p(t, 1.82, 0.75, E.inOut);
  const kFlat = p(t, 3.28, 0.55, E.inOut);
  const kPush = p(t, 3.83, 0.5, E.outSoft);
  const kHand = p(t, 4.3, 0.2, E.inOut);
  let pose = lerpPose(hookPose, isoPose, kIso);
  pose = lerpPose(pose, flatPose, kFlat);
  pose = { ...pose, s: pose.s * mix(1, 1.04, kPush) };
  pose = lerpPose(pose, montagePose, kHand);
  const sep = p(t, 2.0, 0.7, E.out) * (1 - p(t, 3.28, 0.5, E.inOut));
  const chrome = 1 - p(t, 1.82, 0.3) + p(t, 3.55, 0.3);
  const dim = mix(0.5, 0, p(t, 1.8, 0.4));

  // camera shake on the opening impact
  const shake = Math.exp(-t * 7);
  const sx = Math.sin(t * 93) * 16 * shake;
  const sy = Math.cos(t * 71) * 11 * shake;
  const flash = Math.max(0, 1 - t / 0.2) * 0.16 + Math.max(0, 1 - Math.abs(t - 3.82) / 0.18) * 0.18;

  const layerTf = (i: number) => {
    const z = (i - 1.5) * 150 * sep;
    return `perspective(${PERSP}px) rotateX(${pose.rx}deg) rotateY(${pose.ry}deg) rotateZ(${pose.rz}deg) translateZ(${z}px) scale(${pose.s})`;
  };
  const hookText = 1 - p(t, 1.8, 0.2, E.in);
  const strike = p(t, 1.5, 0.2, E.inOutSoft);

  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px)` }}>
      {/* object: browser chrome + 4 stacked layers */}
      <div style={{ position: "absolute", left: pose.x - 720, top: pose.y - 446, width: 1440, height: 892 }}>
        {/* chrome (frame) */}
        <div style={{ position: "absolute", inset: 0, transform: layerTf(-0.2), opacity: Math.min(1, chrome) }}>
          <Browser url="navajabarber.es" vw={1440} vh={840} dark>
            <div style={{ height: 840, background: "#0D0C0B" }} />
          </Browser>
        </div>
        {[1, 2, 3, 4].map((layer, i) => (
          <div
            key={layer}
            style={{
              position: "absolute",
              left: 0,
              top: 52,
              width: 1440,
              height: 840,
              overflow: "hidden",
              transform: layerTf(i),
              transformOrigin: "50% 46.9%",
              boxShadow: sep > 0.02 ? `0 0 0 ${2 / pose.s}px rgba(201,163,91,${0.35 * sep}), 0 ${40 * sep}px ${80 * sep}px rgba(0,0,0,${0.5 * sep})` : undefined,
              background: layer === 1 ? undefined : sep > 0.02 ? `rgba(255,255,255,${0.02 * sep})` : undefined,
            }}
          >
            <NavajaHero t={6 + t} layer={layer} />
          </div>
        ))}
      </div>
      {/* dimming behind the hook line */}
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${dim})` }} />

      {/* layer labels */}
      {LABELS.map((lab, i) => {
        const a = p(t, 2.25 + i * 0.12, 0.35, E.out) * (1 - p(t, 3.2, 0.2));
        if (a <= 0.01) return null;
        const z = (i - 1.5) * 150 * sep;
        const anchor = project(720, -250, z, pose);
        const off = v ? 40 : 60;
        return (
          <div key={lab} style={{ position: "absolute", left: anchor.x, top: anchor.y, opacity: a }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: off, height: 1.5, background: "rgba(255,255,255,0.6)", transformOrigin: "0 50%", transform: `scaleX(${a})` }} />
            <div style={{ position: "absolute", left: 0, top: 0, width: 9, height: 9, borderRadius: 9, background: "#C9A35B", transform: "translate(-50%,-50%)" }} />
            <div
              style={{
                position: "absolute",
                left: off + 12,
                top: 0,
                transform: "translate(0, -50%)",
                whiteSpace: "nowrap",
                fontFamily: F.ui,
                fontWeight: 600,
                fontSize: v ? 26 : 26,
                color: "#fff",
                padding: "8px 16px",
                borderRadius: 99,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                backdropFilter: "blur(10px)",
              }}
            >
              <span style={{ color: "#C9A35B", fontFamily: F.mono, fontSize: v ? 22 : 19, marginRight: 10 }}>0{i + 1}</span>
              {lab}
            </div>
          </div>
        );
      })}

      {/* hook line */}
      {hookText > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: v ? 900 : H / 2,
            transform: `translateY(-50%) scale(${mix(1, 1.06, 1 - hookText)})`,
            opacity: hookText,
            filter: hookText < 0.99 ? `blur(${(1 - hookText) * 14}px)` : undefined,
            ...headline(v ? 128 : 150, "#fff"),
            textAlign: "center",
          }}
        >
          {(v ? ["Esto", "no", "es", "\n", "una", "plantilla."] : ["Esto", "no", "es", "una", "plantilla."]).map((w, i) => {
            if (w === "\n") return <br key={i} />;
            const idx = v ? (i > 3 ? i - 1 : i) : i;
            const k = p(t, idx === 0 ? -0.12 : b1[idx], 0.24, E.out);
            const last = w === "plantilla.";
            return (
              <React.Fragment key={i}>
                <span
                  style={{
                    display: "inline-block",
                    position: "relative",
                    opacity: k,
                    transform: `scale(${mix(1.4, 1, k)})`,
                    filter: k < 0.99 ? `blur(${(1 - k) * 24}px)` : undefined,
                    color: last ? `rgba(255,255,255,${1 - 0.55 * strike})` : "#fff",
                  }}
                >
                  {w}
                  {last && (
                    <span
                      style={{
                        position: "absolute",
                        left: "-3%",
                        right: "-3%",
                        top: "54%",
                        height: "0.085em",
                        borderRadius: 99,
                        background: "#FF3B30",
                        transform: `rotate(-4deg) scaleX(${strike})`,
                        transformOrigin: "0 50%",
                        boxShadow: "0 0 30px rgba(255,59,48,0.75)",
                      }}
                    />
                  )}
                </span>{" "}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* captions under the exploded view */}
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 1560 : 975, ...headline(v ? 84 : 72, "#fff") }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} dark out={2.98} outDur={0.24} words={ws("Diseño a medida.", [b2[1], b2[2], b2[3]], { grad: [2] })} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} dark out={4.28} outDur={0.2} words={ws("Desde cero.", [b2[4], b2[5]], { grad: [1] })} />
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash, pointerEvents: "none" }} />
    </div>
  );
};

export { project };
