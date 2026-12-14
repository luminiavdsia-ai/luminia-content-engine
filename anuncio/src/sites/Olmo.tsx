import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, Star, reveal } from "./kit";

// Casa Olmo · Casa rural (La Rioja) — linen, olive, terracotta.
const C = {
  linen: "#F2EDE3",
  olive: "#3D4A31",
  terra: "#B35C38",
  stone: "#D8CFBF",
  ink: "#23261F",
  line: "rgba(35,38,31,0.14)",
};

const Logo: React.FC<{ light?: boolean; m?: boolean }> = ({ light, m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, color: light ? "#fff" : C.ink }}>
    <svg width={m ? 26 : 32} height={m ? 26 : 32} viewBox="0 0 32 32">
      <path d="M16 3c5 4 8 8.5 8 13.5a8 8 0 0 1-16 0C8 11.5 11 7 16 3z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 9v20M16 17l-4-3M16 21l4-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.gloock, fontSize: m ? 23 : 29, letterSpacing: "-0.01em" }}>Casa Olmo</div>
      <div style={{ fontFamily: F.karla, fontSize: m ? 8.5 : 10, letterSpacing: "0.34em", marginTop: 4, opacity: 0.8, fontWeight: 700 }}>CASA RURAL · LA RIOJA</div>
    </div>
  </div>
);

const Field: React.FC<{ label: string; value: string; m?: boolean; last?: boolean }> = ({ label, value, m, last }) => (
  <div style={{ flex: 1, padding: m ? "12px 16px" : "0 28px", borderRight: !m && !last ? `1px solid ${C.line}` : undefined, borderBottom: m && !last ? `1px solid ${C.line}` : undefined }}>
    <div style={{ fontSize: m ? 11 : 12, letterSpacing: "0.2em", fontWeight: 700, opacity: 0.55 }}>{label}</div>
    <div style={{ fontFamily: F.gloock, fontSize: m ? 20 : 24, marginTop: 4 }}>{value}</div>
  </div>
);

export const Olmo: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 2);
  if (m) {
    return (
      <div style={{ width: 390, background: C.linen, fontFamily: F.karla, color: C.ink }}>
        <div style={{ position: "relative", height: 640 }}>
          <Photo src="olmo/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="30% 50%" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,24,14,0.5) 0%, rgba(20,24,14,0.05) 35%, rgba(20,24,14,0.15) 60%, rgba(20,24,14,0.7) 100%)" }} />
          <div style={{ position: "absolute", top: 54, left: 0, right: 0, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
            <Logo light m />
            <Menu color="#fff" />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 40, color: "#fff" }}>
            <div style={{ fontFamily: F.gloock, fontSize: 52, lineHeight: 1, letterSpacing: "-0.005em", textShadow: "0 4px 30px rgba(0,0,0,0.35)" }}>
              <MaskLine t={t} d={0.25}>El lujo de</MaskLine>
              <MaskLine t={t} d={0.35}>no tener prisa.</MaskLine>
            </div>
            <Rise t={t} d={0.5}>
              <div style={{ fontSize: 15.5, marginTop: 12, opacity: 0.9 }}>Seis habitaciones entre viñedos.</div>
            </Rise>
          </div>
        </div>
        <Rise t={t} d={0.6} style={{ margin: "-24px 16px 0", position: "relative" }}>
          <div style={{ background: "#fff", borderRadius: 18, boxShadow: "0 30px 50px -25px rgba(0,0,0,0.35)", overflow: "hidden" }}>
            <div style={{ display: "flex" }}>
              <Field m label="LLEGADA" value="Vie 17 oct" />
              <Field m label="SALIDA" value="Dom 19 oct" last />
            </div>
            <div style={{ borderTop: `1px solid ${C.line}` }}>
              <Field m label="HUÉSPEDES" value="2 adultos" last />
            </div>
            <div style={{ background: C.olive, color: "#fff", padding: "17px 0", textAlign: "center", fontWeight: 700, fontSize: 15 }}>Ver disponibilidad</div>
          </div>
        </Rise>
        <div style={{ padding: "34px 22px 40px" }}>
          <div style={{ fontFamily: F.gloock, fontSize: 34, lineHeight: 1.05 }}>Habitaciones</div>
          {[
            ["olmo/bedroom", "La Bodega", "145 €"],
            ["olmo/bath", "El Pajar", "165 €"],
          ].map(([src, n, pr]) => (
            <div key={n} style={{ marginTop: 18 }}>
              <Photo src={src} style={{ height: 220, borderRadius: 16 }} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, alignItems: "baseline" }}>
                <div style={{ fontFamily: F.gloock, fontSize: 24 }}>{n}</div>
                <div style={{ fontSize: 14 }}>
                  desde <b>{pr}</b> / noche
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.linen, fontFamily: F.karla, color: C.ink }}>
      <div style={{ position: "relative", height: 900 }}>
        <Photo src="olmo/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="50% 55%" />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 55% 38% at 50% 42%, rgba(20,24,14,0.5) 0%, rgba(20,24,14,0) 100%), linear-gradient(180deg, rgba(20,24,14,0.55) 0%, rgba(20,24,14,0.08) 30%, rgba(20,24,14,0.12) 60%, rgba(20,24,14,0.6) 100%)" }} />
        <Rise t={t} d={0.1} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 100, display: "flex", alignItems: "center", padding: "0 72px", color: "#fff" }}>
            <Logo light />
            <div style={{ display: "flex", gap: 38, marginLeft: "auto", fontSize: 16, fontWeight: 500 }}>
              {["La casa", "Habitaciones", "Experiencias", "Cómo llegar"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div style={{ marginLeft: 44, padding: "14px 26px", borderRadius: 999, background: "#fff", color: C.ink, fontSize: 15, fontWeight: 700 }}>Reservar</div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", color: "#fff" }}>
          <Rise t={t} d={0.25}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14, letterSpacing: "0.3em", fontWeight: 700 }}>
              <Star size={13} color="#fff" /> VALORACIÓN 9,7 EN RESERVAS DIRECTAS
            </div>
          </Rise>
          <div style={{ fontFamily: F.gloock, fontSize: 124, lineHeight: 1, letterSpacing: "-0.008em", marginTop: 26, textShadow: "0 4px 40px rgba(0,0,0,0.35)" }}>
            <MaskLine t={t} d={0.3}>El lujo de</MaskLine>
            <MaskLine t={t} d={0.42}>no tener prisa.</MaskLine>
          </div>
          <Rise t={t} d={0.6}>
            <div style={{ fontSize: 21, marginTop: 24, opacity: 0.92 }}>Seis habitaciones entre viñedos, a 20 minutos de Logroño.</div>
          </Rise>
        </div>
        <Rise t={t} d={0.8} style={{ position: "absolute", left: "50%", bottom: 70, transform: "translateX(-50%)" }}>
          <div style={{ width: 1080, height: 104, background: "#fff", borderRadius: 24, display: "flex", alignItems: "center", padding: "0 12px 0 0", boxShadow: "0 40px 70px -30px rgba(0,0,0,0.45)" }}>
            <Field label="LLEGADA" value="Vie, 17 oct" />
            <Field label="SALIDA" value="Dom, 19 oct" />
            <Field label="HUÉSPEDES" value="2 adultos" last />
            <div style={{ padding: "0 34px", height: 76, borderRadius: 16, background: C.olive, color: "#fff", display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 17 }}>
              Ver disponibilidad <Arrow color="#fff" />
            </div>
          </div>
        </Rise>
      </div>
      <div style={{ padding: "110px 72px 60px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ fontFamily: F.gloock, fontSize: 72, lineHeight: 1, letterSpacing: "-0.02em", maxWidth: 700 }}>
            Habitaciones con <span style={{ color: C.terra }}>alma de piedra.</span>
          </div>
          <div style={{ fontSize: 18, lineHeight: 1.6, maxWidth: 380, opacity: 0.7 }}>Muros centenarios, madera restaurada y desayuno casero con productos de la huerta.</div>
        </div>
        <div style={{ display: "flex", gap: 24, marginTop: 56 }}>
          {[
            ["olmo/bedroom", "La Bodega", "Cama king · Vistas al viñedo", "145 €"],
            ["olmo/bath", "El Pajar", "Bañera exenta · Chimenea", "165 €"],
            ["olmo/window", "La Higuera", "Terraza privada · Piscina", "185 €"],
          ].map(([src, n, d, pr]) => (
            <div key={n} style={{ flex: 1 }}>
              <Photo src={src} style={{ height: 420, borderRadius: 22 }} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18, alignItems: "baseline" }}>
                <div style={{ fontFamily: F.gloock, fontSize: 30 }}>{n}</div>
                <div style={{ fontSize: 16 }}>
                  desde <b>{pr}</b> / noche
                </div>
              </div>
              <div style={{ fontSize: 15.5, opacity: 0.6, marginTop: 6 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, padding: "50px 72px 100px" }}>
        <div style={{ flex: 1.3, position: "relative", height: 520, borderRadius: 26, overflow: "hidden" }}>
          <Photo src="olmo/pool" style={{ position: "absolute", inset: 0 }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(20,24,14,0.7) 0%, rgba(20,24,14,0) 45%)" }} />
          <div style={{ position: "absolute", left: 36, bottom: 32, color: "#fff", fontFamily: F.gloock, fontSize: 46, lineHeight: 1 }}>Piscina entre cipreses</div>
        </div>
        <div style={{ flex: 1, position: "relative", height: 520, borderRadius: 26, overflow: "hidden" }}>
          <Photo src="olmo/sunset" style={{ position: "absolute", inset: 0 }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(20,24,14,0.7) 0%, rgba(20,24,14,0) 45%)" }} />
          <div style={{ position: "absolute", left: 36, bottom: 32, color: "#fff", fontFamily: F.gloock, fontSize: 46, lineHeight: 1 }}>Atardeceres de vino</div>
        </div>
      </div>
    </div>
  );
};
