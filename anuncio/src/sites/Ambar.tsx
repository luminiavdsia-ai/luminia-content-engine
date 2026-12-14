import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Ámbar · Coctelería de autor (Madrid) — deep green-black, amber, cream. Art-deco.
const C = {
  bg: "#0D110F",
  panel: "#151A17",
  amber: "#E0A03A",
  cream: "#F1E6D2",
  muted: "rgba(241,230,210,0.62)",
  line: "rgba(224,160,58,0.28)",
};

const Deco: React.FC<{ w?: number }> = ({ w = 120 }) => (
  <svg width={w} height={w * 0.16} viewBox="0 0 120 19">
    <path d="M0 9.5H44M76 9.5H120" stroke={C.amber} strokeWidth="1" />
    <path d="M60 1L69 9.5L60 18L51 9.5Z" stroke={C.amber} strokeWidth="1" fill="none" />
    <circle cx="60" cy="9.5" r="2.2" fill={C.amber} />
  </svg>
);

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ textAlign: "center", lineHeight: 1, color: C.cream }}>
    <div style={{ fontFamily: F.italiana, fontSize: m ? 28 : 36, letterSpacing: "0.32em", paddingLeft: "0.32em" }}>ÁMBAR</div>
    <div style={{ fontFamily: F.josefin, fontSize: m ? 8 : 9.5, letterSpacing: "0.5em", color: C.amber, marginTop: 6, paddingLeft: "0.5em" }}>COCTELERÍA · MADRID</div>
  </div>
);

const MENU = [
  ["ambar/martini", "Martini Seco", "Ginebra de la casa, vermut, piel de limón", "13 €"],
  ["ambar/pour", "Ámbar Old Fashioned", "Bourbon, miel tostada, bitter de naranja", "14 €"],
  ["ambar/strain", "Negroni Velvet", "Campari, vermut rosso, cacao", "12 €"],
];

export const Ambar: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 2);
  const glow = 0.94 + 0.06 * Math.sin(t * 2.2);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.josefin, color: C.cream }}>
        <div style={{ position: "relative", height: 720 }}>
          <Photo src="ambar/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="50% 50%" filter={`brightness(${glow})`} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(13,17,15,0.8) 0%, rgba(13,17,15,0.2) 35%, rgba(13,17,15,0.45) 60%, #0D110F 100%)" }} />
          <div style={{ position: "absolute", top: 54, left: 0, right: 0, height: 80, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
            <div style={{ width: 26 }} />
            <Logo m />
            <Menu color={C.cream} />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 36, textAlign: "center" }}>
            <Rise t={t} d={0.15} style={{ display: "flex", justifyContent: "center" }}>
              <Deco w={110} />
            </Rise>
            <div style={{ fontFamily: F.italiana, fontSize: 58, lineHeight: 1.0, marginTop: 14 }}>
              <MaskLine t={t} d={0.2}>Noches de</MaskLine>
              <MaskLine t={t} d={0.3}>
                <span style={{ color: C.amber }}>otro tiempo.</span>
              </MaskLine>
            </div>
            <Rise t={t} d={0.45} style={{ marginTop: 20 }}>
              <div style={{ border: `1px solid ${C.amber}`, color: C.amber, padding: "15px 0", fontWeight: 600, fontSize: 14, letterSpacing: "0.3em" }}>RESERVAR MESA</div>
            </Rise>
          </div>
        </div>
        <div style={{ padding: "10px 22px 40px" }}>
          {MENU.map(([src, n, d, pr]) => (
            <div key={n} style={{ display: "flex", gap: 14, alignItems: "center", padding: "14px 0", borderTop: `1px solid ${C.line}` }}>
              <Photo src={src} style={{ width: 70, height: 70, borderRadius: 99 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: F.italiana, fontSize: 22 }}>{n}</div>
                <div style={{ fontSize: 12, color: C.muted }}>{d}</div>
              </div>
              <div style={{ fontFamily: F.italiana, fontSize: 20, color: C.amber }}>{pr}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.josefin, color: C.cream }}>
      <div style={{ position: "relative", height: 900, overflow: "hidden" }}>
        <Photo src="ambar/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="50% 55%" filter={`brightness(${glow})`} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 60% 55% at 50% 50%, rgba(13,17,15,0.55) 0%, rgba(13,17,15,0.82) 100%), linear-gradient(180deg, rgba(13,17,15,0.7) 0%, rgba(13,17,15,0) 22%)" }} />
        <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 72px" }}>
            <div style={{ display: "flex", gap: 40, fontSize: 13.5, letterSpacing: "0.3em", width: 420 }}>
              <span>CARTA</span>
              <span>EVENTOS</span>
              <span>HISTORIA</span>
            </div>
            <Logo />
            <div style={{ display: "flex", justifyContent: "flex-end", width: 420 }}>
              <div style={{ padding: "14px 24px", border: `1px solid ${C.amber}`, color: C.amber, fontSize: 13, letterSpacing: "0.3em", fontWeight: 600 }}>RESERVAR</div>
            </div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 0, right: 0, top: 245, textAlign: "center" }}>
          <Rise t={t} d={0.2} style={{ display: "flex", justifyContent: "center" }}>
            <Deco w={170} />
          </Rise>
          <div style={{ fontFamily: F.italiana, fontSize: 150, lineHeight: 0.98, marginTop: 22, letterSpacing: "0.01em" }}>
            <MaskLine t={t} d={0.25}>Noches de</MaskLine>
            <MaskLine t={t} d={0.37}>
              <span style={{ color: C.amber }}>otro tiempo.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.55}>
            <div style={{ fontSize: 18, letterSpacing: "0.16em", marginTop: 26, color: C.muted }}>COCTELERÍA DE AUTOR EN MALASAÑA · JUEVES A SÁBADO HASTA LAS 3:00</div>
          </Rise>
        </div>
        <Rise t={t} d={0.7} style={{ position: "absolute", left: "50%", bottom: 70, transform: "translateX(-50%)" }}>
          <div style={{ width: 920, height: 92, display: "flex", alignItems: "center", background: "rgba(13,17,15,0.65)", backdropFilter: "blur(16px)", border: `1px solid ${C.line}` }}>
            {[
              ["DÍA", "Viernes, 17"],
              ["HORA", "22:30"],
              ["PERSONAS", "Dos"],
            ].map(([a, b]) => (
              <div key={a} style={{ flex: 1, padding: "0 30px", borderRight: `1px solid ${C.line}` }}>
                <div style={{ fontSize: 11, letterSpacing: "0.4em", color: C.amber }}>{a}</div>
                <div style={{ fontFamily: F.italiana, fontSize: 28, marginTop: 4 }}>{b}</div>
              </div>
            ))}
            <div style={{ height: "100%", padding: "0 40px", background: C.amber, color: C.bg, display: "flex", alignItems: "center", gap: 10, fontSize: 14, letterSpacing: "0.26em", fontWeight: 600 }}>
              RESERVAR MESA <Arrow color={C.bg} size={15} />
            </div>
          </div>
        </Rise>
      </div>
      <div style={{ padding: "110px 72px 70px", textAlign: "center" }}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Deco w={140} />
        </div>
        <div style={{ fontFamily: F.italiana, fontSize: 76, marginTop: 18 }}>
          La carta de <span style={{ color: C.amber }}>la casa</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26, marginTop: 50, textAlign: "left" }}>
          {MENU.map(([src, n, d, pr]) => (
            <div key={n} style={{ border: `1px solid ${C.line}`, padding: 14 }}>
              <Photo src={src} style={{ height: 380 }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 18, padding: "0 6px" }}>
                <div style={{ fontFamily: F.italiana, fontSize: 32 }}>{n}</div>
                <div style={{ fontFamily: F.italiana, fontSize: 28, color: C.amber }}>{pr}</div>
              </div>
              <div style={{ fontSize: 15, color: C.muted, marginTop: 6, padding: "0 6px 8px", lineHeight: 1.5 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 18, padding: "0 72px 110px" }}>
        {["ambar/lounge", "ambar/bottles", "ambar/bartender"].map((src) => (
          <Photo key={src} src={src} style={{ height: 460 }} />
        ))}
      </div>
    </div>
  );
};
