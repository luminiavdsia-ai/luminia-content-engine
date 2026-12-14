import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Compás · Escuela de baile urbano (Sevilla) — near-black, magenta→violet gradient, lime.
const C = {
  bg: "#0B0714",
  panel: "#160F24",
  mag: "#FF2E93",
  vio: "#7B2FF7",
  lime: "#C6FF3D",
  text: "#FFFFFF",
  muted: "rgba(255,255,255,0.62)",
};
const GRAD = `linear-gradient(95deg, ${C.mag} 0%, #C23BE0 50%, ${C.vio} 100%)`;

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ fontFamily: F.syne, fontWeight: 800, fontSize: m ? 23 : 28, color: C.text, letterSpacing: "-0.02em" }}>COMPÁS</div>
    <div style={{ width: m ? 10 : 12, height: m ? 10 : 12, borderRadius: 99, background: GRAD }} />
  </div>
);

const CLASSES = [
  ["Hip Hop", "Lun · Mié 19:00", "Iniciación", C.mag],
  ["Commercial", "Mar · Jue 20:00", "Intermedio", C.vio],
  ["Heels", "Vie 19:30", "Todos los niveles", "#FF7A45"],
  ["Breaking", "Sáb 11:00", "Iniciación", C.lime],
] as const;

export const Compas: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 1.8);
  const marquee = (t * 90) % 900;
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.outfit, color: C.text }}>
        <div style={{ position: "relative", height: 720 }}>
          <Photo src="compas/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="50% 50%" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(11,7,20,0.7) 0%, rgba(11,7,20,0.1) 30%, rgba(11,7,20,0.35) 60%, #0B0714 100%)" }} />
          <div style={{ position: "absolute", top: 54, left: 0, right: 0, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
            <Logo m />
            <Menu color={C.text} />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 34 }}>
            <div style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 50, lineHeight: 0.95, textTransform: "uppercase", letterSpacing: "-0.03em" }}>
              <MaskLine t={t} d={0.15}>Baila</MaskLine>
              <MaskLine t={t} d={0.25}>
                <span style={{ backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent" }}>sin miedo.</span>
              </MaskLine>
            </div>
            <Rise t={t} d={0.45} style={{ marginTop: 18 }}>
              <div style={{ background: GRAD, padding: "16px 0", textAlign: "center", fontWeight: 700, fontSize: 15, borderRadius: 99 }}>Primera clase gratis</div>
            </Rise>
          </div>
        </div>
        <div style={{ padding: "6px 22px 40px", display: "flex", flexDirection: "column", gap: 10 }}>
          {CLASSES.map(([n, h, lv, col]) => (
            <div key={n} style={{ display: "flex", alignItems: "center", padding: "16px 16px", borderRadius: 18, background: C.panel, borderLeft: `4px solid ${col}` }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: F.syne, fontWeight: 700, fontSize: 20 }}>{n}</div>
                <div style={{ fontSize: 13, color: C.muted }}>{h} · {lv}</div>
              </div>
              <Arrow color={col} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.outfit, color: C.text }}>
      <div style={{ position: "relative", height: 840, overflow: "hidden" }}>
        <Photo src="compas/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="50% 50%" />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(11,7,20,0.92) 0%, rgba(11,7,20,0.55) 45%, rgba(11,7,20,0.1) 75%), linear-gradient(0deg, #0B0714 0%, rgba(11,7,20,0) 30%)" }} />
        <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 100, display: "flex", alignItems: "center", padding: "0 72px" }}>
            <Logo />
            <div style={{ display: "flex", gap: 38, marginLeft: "auto", fontSize: 16, fontWeight: 500 }}>
              {["Clases", "Horarios", "Profes", "Eventos", "Tarifas"].map((x) => (
                <span key={x} style={{ opacity: 0.85 }}>{x}</span>
              ))}
            </div>
            <div style={{ marginLeft: 40, padding: "14px 24px", borderRadius: 99, background: GRAD, fontWeight: 700, fontSize: 15 }}>Clase gratis</div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 72, top: 200 }}>
          <Rise t={t} d={0.12}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 99, background: "rgba(198,255,61,0.12)", color: C.lime, fontWeight: 700, fontSize: 14, letterSpacing: "0.06em" }}>
              ● NUEVO CURSO · OCTUBRE
            </div>
          </Rise>
          <div style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 124, lineHeight: 0.9, whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "-0.04em", marginTop: 28 }}>
            <MaskLine t={t} d={0.16} dur={0.8}>Baila</MaskLine>
            <MaskLine t={t} d={0.26} dur={0.8}>
              <span style={{ backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent", paddingRight: 10 }}>sin miedo.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.45}>
            <div style={{ fontSize: 20, lineHeight: 1.6, color: C.muted, maxWidth: 520, marginTop: 26 }}>Hip hop, commercial, heels y breaking para todas las edades. Profes que compiten y una comunidad que te empuja.</div>
          </Rise>
          <Rise t={t} d={0.55} style={{ display: "flex", gap: 12, marginTop: 32 }}>
            <div style={{ padding: "18px 30px", borderRadius: 99, background: GRAD, fontWeight: 700, fontSize: 17, display: "flex", gap: 10, alignItems: "center", boxShadow: "0 20px 40px -14px rgba(255,46,147,0.6)" }}>
              Reserva tu clase gratis <Arrow color="#fff" />
            </div>
            <div style={{ padding: "18px 30px", borderRadius: 99, border: "1px solid rgba(255,255,255,0.3)", fontWeight: 600, fontSize: 17 }}>Ver horarios</div>
          </Rise>
        </div>
      </div>
      <div style={{ height: 70, background: C.lime, color: C.bg, display: "flex", alignItems: "center", overflow: "hidden", whiteSpace: "nowrap", fontFamily: F.syne, fontWeight: 800, fontSize: 30, letterSpacing: "0.02em" }}>
        <div style={{ transform: `translateX(${-marquee}px)` }}>
          {Array.from({ length: 6 })
            .map(() => "HIP HOP ✸ COMMERCIAL ✸ HEELS ✸ DANCEHALL ✸ BREAKING ✸ ")
            .join("")}
        </div>
      </div>
      <div style={{ padding: "90px 72px 60px" }}>
        <div style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 70, textTransform: "uppercase", letterSpacing: "-0.03em" }}>
          Encuentra <span style={{ backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent" }}>tu estilo</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginTop: 36 }}>
          {CLASSES.map(([n, h, lv, col], i) => (
            <div key={n} style={{ borderRadius: 26, overflow: "hidden", background: C.panel, position: "relative" }}>
              <Photo src={["compas/spot", "compas/teal", "compas/jump", "compas/street"][i]} style={{ height: 300 }} />
              <div style={{ position: "absolute", left: 16, top: 16, padding: "6px 12px", borderRadius: 99, background: col, color: col === C.lime ? C.bg : "#fff", fontWeight: 700, fontSize: 13 }}>{lv}</div>
              <div style={{ padding: "18px 20px 22px" }}>
                <div style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 24 }}>{n}</div>
                <div style={{ fontSize: 15, color: C.muted, marginTop: 4 }}>{h}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
