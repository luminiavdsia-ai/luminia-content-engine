import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Estudio Albar · Interiorismo (Málaga) — editorial, off-white, charcoal, terracotta.
const C = {
  bg: "#F6F4EF",
  ink: "#1C1B19",
  grey: "#8C877E",
  terra: "#B4552F",
  line: "rgba(28,27,25,0.14)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ lineHeight: 1, color: C.ink }}>
    <div style={{ fontFamily: F.tenor, fontSize: m ? 20 : 24, letterSpacing: "0.5em" }}>ALBAR</div>
    <div style={{ fontFamily: F.tenor, fontSize: m ? 8 : 9.5, letterSpacing: "0.34em", marginTop: 5, color: C.grey }}>ESTUDIO DE INTERIORISMO</div>
  </div>
);

const PROJECTS = [
  ["01", "Casa Mirador", "Vivienda unifamiliar · Málaga", "2025"],
  ["02", "Ático Soho", "Reforma integral · Málaga", "2025"],
  ["03", "Hotel Brisa", "Hospitality · Marbella", "2024"],
  ["04", "Estudio Lagar", "Oficina boutique · Ronda", "2024"],
];

export const Albar: React.FC<SiteProps> = ({ t, m, s }) => {
  const img = reveal(t, 0.15, 1.8);
  const hl = s?.hl ?? -1;
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.tenor, color: C.ink, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.ink} />
        </div>
        <div style={{ padding: "18px 22px 0", fontFamily: F.bellefair, fontSize: 50, lineHeight: 0.98 }}>
          <MaskLine t={t} d={0.1}>Espacios que</MaskLine>
          <MaskLine t={t} d={0.2}>cuentan</MaskLine>
          <MaskLine t={t} d={0.3}>
            <span style={{ color: C.terra }}>quién eres.</span>
          </MaskLine>
        </div>
        <div style={{ margin: "24px 22px 0", height: 420, position: "relative" }}>
          <Photo src="albar/hero" style={{ position: "absolute", inset: 0, opacity: img.k }} zoom={img.scale} />
        </div>
        <div style={{ padding: "10px 22px 0", fontSize: 11, letterSpacing: "0.2em", color: C.grey, display: "flex", justifyContent: "space-between" }}>
          <span>01 — CASA MIRADOR</span>
          <span>MÁLAGA 2025</span>
        </div>
        <div style={{ padding: "30px 22px 40px" }}>
          {PROJECTS.map(([n, a, b]) => (
            <div key={n} style={{ display: "flex", gap: 14, padding: "16px 0", borderTop: `1px solid ${C.line}`, alignItems: "baseline" }}>
              <span style={{ fontSize: 11, color: C.grey, letterSpacing: "0.1em" }}>{n}</span>
              <div>
                <div style={{ fontFamily: F.bellefair, fontSize: 28 }}>{a}</div>
                <div style={{ fontSize: 11, color: C.grey, letterSpacing: "0.12em", marginTop: 2 }}>{b.toUpperCase()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.tenor, color: C.ink }}>
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 100, display: "flex", alignItems: "center", padding: "0 72px" }}>
          <Logo />
          <div style={{ display: "flex", gap: 44, marginLeft: "auto", fontSize: 13, letterSpacing: "0.24em" }}>
            {["PROYECTOS", "ESTUDIO", "SERVICIOS", "PRENSA"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: 48, padding: "14px 24px", border: `1px solid ${C.ink}`, fontSize: 12.5, letterSpacing: "0.24em" }}>CONTACTO</div>
        </div>
      </Rise>
      <div style={{ padding: "40px 72px 0", display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
        <div style={{ fontFamily: F.bellefair, fontSize: 132, lineHeight: 0.92, letterSpacing: "-0.01em" }}>
          <MaskLine t={t} d={0.1}>Espacios que cuentan</MaskLine>
          <MaskLine t={t} d={0.22}>
            <span style={{ color: C.terra }}>quién eres.</span>
          </MaskLine>
        </div>
        <Rise t={t} d={0.5} style={{ width: 300, paddingBottom: 18 }}>
          <div style={{ fontFamily: F.mulish, fontSize: 16.5, lineHeight: 1.65, color: "#4A4740" }}>Interiorismo residencial y comercial en la Costa del Sol. Diseñamos casas que se viven, no que se miran.</div>
          <div style={{ marginTop: 20, fontSize: 12.5, letterSpacing: "0.24em", display: "flex", alignItems: "center", gap: 12 }}>
            VER PROYECTOS <Arrow size={14} />
          </div>
        </Rise>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 20, padding: "50px 72px 0", height: 640, boxSizing: "content-box" }}>
        <div style={{ position: "relative" }}>
          <Photo src="albar/hero" style={{ position: "absolute", inset: 0, opacity: img.k }} zoom={img.scale} />
          <div style={{ position: "absolute", left: 24, bottom: 22, color: "#fff", fontSize: 12, letterSpacing: "0.24em", textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}>01 — CASA MIRADOR · MÁLAGA 2025</div>
        </div>
        <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 20 }}>
          <div style={{ position: "relative" }}>
            <Photo src="albar/tub" style={{ position: "absolute", inset: 0, opacity: img.k }} />
          </div>
          <div style={{ position: "relative" }}>
            <Photo src="albar/wood" style={{ position: "absolute", inset: 0, opacity: img.k }} />
          </div>
        </div>
      </div>
      <div style={{ padding: "100px 72px 60px", display: "flex", gap: 80 }}>
        <div style={{ width: 300 }}>
          <div style={{ fontSize: 12.5, letterSpacing: "0.3em", color: C.terra }}>PROYECTOS</div>
          <div style={{ fontFamily: F.bellefair, fontSize: 54, lineHeight: 1, marginTop: 16 }}>Selección 2024 — 2025</div>
        </div>
        <div style={{ flex: 1 }}>
          {PROJECTS.map(([n, a, b, y], i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", padding: "26px 0", borderTop: `1px solid ${C.line}`, background: hl === i ? "rgba(180,85,47,0.06)" : undefined, position: "relative" }}>
              <span style={{ width: 70, fontSize: 13, color: C.grey, letterSpacing: "0.14em" }}>{n}</span>
              <span style={{ flex: 1, fontFamily: F.bellefair, fontSize: 44, transform: hl === i ? "translateX(16px)" : undefined }}>{a}</span>
              <span style={{ width: 320, fontSize: 12.5, color: C.grey, letterSpacing: "0.16em" }}>{b.toUpperCase()}</span>
              <span style={{ width: 70, textAlign: "right", fontSize: 13, letterSpacing: "0.14em" }}>{y}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, padding: "20px 72px 110px" }}>
        {["albar/living", "albar/corner", "albar/minimal"].map((src) => (
          <Photo key={src} src={src} style={{ height: 420 }} />
        ))}
      </div>
    </div>
  );
};
