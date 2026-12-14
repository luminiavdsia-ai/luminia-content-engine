import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Obsidiana · Tattoo Studio (Barcelona) — black, bone, blood red. Blackletter + grotesk.
const C = {
  bg: "#0A0A0A",
  panel: "#141414",
  bone: "#ECE6DB",
  red: "#D0142C",
  grey: "#7A756D",
  line: "rgba(236,230,219,0.12)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ lineHeight: 1, color: C.bone }}>
    <div style={{ fontFamily: F.fraktur, fontSize: m ? 30 : 38 }}>Obsidiana</div>
    <div style={{ fontFamily: F.martian, fontSize: m ? 7.5 : 9, letterSpacing: "0.22em", color: C.grey, marginTop: 4 }}>TATTOO STUDIO — BCN</div>
  </div>
);

const ARTISTS = [
  ["obsidiana/eye", "Mar Vidal", "Realismo"],
  ["obsidiana/hands", "Dani Roig", "Blackwork"],
  ["obsidiana/back", "Leo Sanz", "Neo-tradicional"],
  ["obsidiana/machine", "Iris Pons", "Fine line"],
];

export const Obsidiana: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 1.8);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.spaceG, color: C.bone, paddingTop: 54 }}>
        <div style={{ height: 70, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.bone} />
        </div>
        <div style={{ position: "relative", height: 420 }}>
          <Photo src="obsidiana/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="60% 40%" filter="contrast(1.1) saturate(0.85)" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,10,10,0) 45%, #0A0A0A 100%)" }} />
        </div>
        <div style={{ padding: "0 22px", marginTop: -90, position: "relative" }}>
          <div style={{ fontWeight: 700, fontSize: 48, lineHeight: 0.92, textTransform: "uppercase", letterSpacing: "-0.04em" }}>
            <MaskLine t={t} d={0.2}>Arte que</MaskLine>
            <MaskLine t={t} d={0.28}>llevas</MaskLine>
          </div>
          <div style={{ fontFamily: F.fraktur, fontSize: 64, color: C.red, lineHeight: 1, marginTop: 4 }}>
            <MaskLine t={t} d={0.36}>para siempre.</MaskLine>
          </div>
          <Rise t={t} d={0.5} style={{ marginTop: 18 }}>
            <div style={{ background: C.red, color: "#fff", padding: "16px 0", textAlign: "center", fontWeight: 700, fontSize: 15, letterSpacing: "0.04em" }}>RESERVAR CONSULTA</div>
          </Rise>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "26px 22px 40px" }}>
          {ARTISTS.map(([src, n, st]) => (
            <div key={n}>
              <Photo src={src} style={{ height: 180 }} filter="grayscale(0.3)" />
              <div style={{ fontWeight: 700, fontSize: 15, marginTop: 8 }}>{n}</div>
              <div style={{ fontFamily: F.martian, fontSize: 9.5, color: C.grey, letterSpacing: "0.12em" }}>{st.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.spaceG, color: C.bone }}>
      <div style={{ position: "relative", height: 900, overflow: "hidden" }}>
        <Photo src="obsidiana/hero" style={{ position: "absolute", left: 470, right: 0, top: 0, bottom: 0 }} zoom={img.scale} pos="50% 40%" filter="contrast(1.12) saturate(0.85)" />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0A0A0A 30%, rgba(10,10,10,0.7) 44%, rgba(10,10,10,0) 66%), linear-gradient(0deg, #0A0A0A 0%, rgba(10,10,10,0) 28%), linear-gradient(180deg, rgba(10,10,10,0.8) 0%, rgba(10,10,10,0) 18%)" }} />
        <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 106, display: "flex", alignItems: "center", padding: "0 72px" }}>
            <Logo />
            <div style={{ display: "flex", gap: 40, marginLeft: "auto", fontSize: 15, fontWeight: 500, color: "rgba(236,230,219,0.8)" }}>
              {["Artistas", "Portfolio", "Flash", "Cuidados"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div style={{ marginLeft: 44, padding: "14px 22px", background: C.red, color: "#fff", fontSize: 14.5, fontWeight: 700, letterSpacing: "0.06em" }}>PEDIR CITA</div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 72, top: 205 }}>
          <Rise t={t} d={0.15}>
            <div style={{ fontFamily: F.martian, fontSize: 12.5, letterSpacing: "0.22em", color: C.grey }}>EST. 2016 · GRÀCIA, BARCELONA</div>
          </Rise>
          <div style={{ fontWeight: 700, fontSize: 124, lineHeight: 0.9, textTransform: "uppercase", letterSpacing: "-0.05em", marginTop: 26 }}>
            <MaskLine t={t} d={0.2}>Arte que</MaskLine>
            <MaskLine t={t} d={0.3}>llevas</MaskLine>
          </div>
          <div style={{ fontFamily: F.fraktur, fontSize: 150, color: C.red, lineHeight: 1, marginTop: 6 }}>
            <MaskLine t={t} d={0.4}>para siempre.</MaskLine>
          </div>
          <Rise t={t} d={0.55}>
            <div style={{ fontSize: 19, lineHeight: 1.6, color: "rgba(236,230,219,0.66)", maxWidth: 470, marginTop: 22 }}>Cuatro artistas, un estudio privado y diseños únicos que no encontrarás en ningún catálogo.</div>
          </Rise>
          <Rise t={t} d={0.65} style={{ display: "flex", gap: 12, marginTop: 34 }}>
            <div style={{ padding: "18px 28px", background: C.red, color: "#fff", fontWeight: 700, fontSize: 16, letterSpacing: "0.05em", display: "flex", gap: 10, alignItems: "center" }}>
              RESERVAR CONSULTA <Arrow color="#fff" />
            </div>
            <div style={{ padding: "18px 28px", border: `1px solid rgba(236,230,219,0.3)`, fontWeight: 600, fontSize: 16, letterSpacing: "0.05em" }}>VER PORTFOLIO</div>
          </Rise>
        </div>
        <Rise t={t} d={0.85} style={{ position: "absolute", right: 72, bottom: 54, display: "flex", gap: 46, fontFamily: F.martian, fontSize: 12, letterSpacing: "0.14em", color: C.grey }}>
          {[
            ["+3.200", "TATUAJES"],
            ["4", "ARTISTAS"],
            ["100%", "DISEÑO PROPIO"],
          ].map(([a, b]) => (
            <div key={b} style={{ textAlign: "right" }}>
              <div style={{ fontFamily: F.spaceG, fontWeight: 700, fontSize: 36, color: C.bone, letterSpacing: "-0.03em" }}>{a}</div>
              {b}
            </div>
          ))}
        </Rise>
      </div>
      <div style={{ padding: "90px 72px 110px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ fontWeight: 700, fontSize: 72, textTransform: "uppercase", letterSpacing: "-0.04em", lineHeight: 0.95 }}>
            Nuestros <span style={{ fontFamily: F.fraktur, color: C.red, textTransform: "none", fontWeight: 400 }}>artistas</span>
          </div>
          <div style={{ fontFamily: F.martian, fontSize: 12, letterSpacing: "0.16em", color: C.grey }}>LISTA DE ESPERA: 3 SEMANAS</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, marginTop: 40 }}>
          {ARTISTS.map(([src, n, st]) => (
            <div key={n}>
              <Photo src={src} style={{ height: 420 }} filter="grayscale(0.25) contrast(1.05)" />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 22 }}>{n}</div>
                <div style={{ fontFamily: F.martian, fontSize: 10.5, color: C.grey, letterSpacing: "0.14em" }}>{st.toUpperCase()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
