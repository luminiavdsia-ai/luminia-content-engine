import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p } from "../lib/motion";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";
import { InCursor } from "./Sereno";

// Torque · Taller & Detailing (Barcelona) — graphite, steel, electric orange.
const C = {
  bg: "#0A0C0F",
  panel: "#12161B",
  panel2: "#1A1F26",
  text: "#F2F4F7",
  muted: "#8B95A5",
  orange: "#FF5A1F",
  line: "rgba(255,255,255,0.08)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ fontFamily: F.unbounded, fontWeight: 800, fontSize: m ? 20 : 25, letterSpacing: "0.02em", color: C.text, display: "flex", alignItems: "center" }}>
      TORQUE<span style={{ width: m ? 7 : 9, height: m ? 7 : 9, background: C.orange, borderRadius: 2, marginLeft: 5, display: "inline-block" }} />
    </div>
    {!m && <div style={{ fontFamily: F.jet, fontSize: 10.5, letterSpacing: "0.18em", color: C.muted, borderLeft: `1px solid ${C.line}`, paddingLeft: 12, lineHeight: 1.4 }}>GARAGE &<br />DETAILING · BCN</div>}
  </div>
);

const services = [
  ["Cambio de aceite y filtros", "45 min"],
  ["Pastillas y discos de freno", "2 h"],
  ["Detailing Premium", "1 día"],
  ["Pre-ITV completa", "1 h"],
];

/** Instant quote card; s.sel (0..1) selects the first service, s.price animates the total. */
export const TorqueQuote: React.FC<{ s?: Record<string, number>; m?: boolean }> = ({ s = {}, m }) => {
  const sel = s.sel ?? 1;
  const price = Math.round(mix(0, 189, s.price ?? 1));
  return (
    <div data-k="quote" style={{ width: m ? 346 : 600, background: C.panel, border: `1px solid ${C.line}`, borderRadius: m ? 18 : 22, padding: m ? 20 : 32, fontFamily: F.ui, color: C.text, position: "relative" }}>
      <InCursor c={s.co ? { x: s.cx, y: s.cy, press: s.cp ?? 0, o: s.co, touch: m } : undefined} />
      <div style={{ display: "flex", gap: 8 }}>
        {["1 · Vehículo", "2 · Servicio", "3 · Cita"].map((x, i) => (
          <div key={x} style={{ flex: 1, height: 4, borderRadius: 4, background: i < 2 ? C.orange : C.line }} />
        ))}
      </div>
      <div style={{ fontFamily: F.jet, fontSize: m ? 10 : 11.5, color: C.muted, letterSpacing: "0.14em", marginTop: m ? 16 : 22 }}>TU VEHÍCULO</div>
      <div style={{ marginTop: 8, padding: m ? "12px 14px" : "16px 18px", borderRadius: 12, background: C.panel2, display: "flex", justifyContent: "space-between", fontSize: m ? 14 : 16, fontWeight: 500 }}>
        <span>SEAT León 1.5 TSI · 2019</span>
        <span style={{ color: C.muted }}>87.400 km</span>
      </div>
      <div style={{ fontFamily: F.jet, fontSize: m ? 10 : 11.5, color: C.muted, letterSpacing: "0.14em", marginTop: m ? 16 : 22 }}>SERVICIO</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: m ? 8 : 10, marginTop: 8 }}>
        {services.map(([n, d], i) => {
          const on = i === 0 ? sel : 0;
          return (
            <div
              key={n}
              data-k={`svc${i}`}
              style={{
                padding: m ? "12px 12px" : "16px 16px",
                borderRadius: 12,
                border: `1px solid ${on > 0.5 ? C.orange : C.line}`,
                background: `rgba(255,90,31,${0.1 * on})`,
                transform: `scale(${1 - 0.04 * Math.sin(on * Math.PI)})`,
                position: "relative",
              }}
            >
              <div style={{ fontSize: m ? 12.5 : 15, fontWeight: 600, paddingRight: 18, lineHeight: 1.25 }}>{n}</div>
              <div style={{ fontSize: m ? 11 : 13, color: C.muted, marginTop: 4 }}>{d}</div>
              <div style={{ position: "absolute", right: 12, top: 12, width: 18, height: 18, borderRadius: 9, border: `1.5px solid ${on > 0.5 ? C.orange : "rgba(255,255,255,0.25)"}`, background: on > 0.5 ? C.orange : "transparent", display: "grid", placeItems: "center" }}>
                {on > 0.5 && <Check size={11} color="#fff" stroke={2.6} />}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: m ? 18 : 26 }}>
        <div>
          <div style={{ fontFamily: F.jet, fontSize: m ? 10 : 11.5, color: C.muted, letterSpacing: "0.14em" }}>PRECIO CERRADO</div>
          <div style={{ fontFamily: F.unbounded, fontWeight: 700, fontSize: m ? 38 : 54, letterSpacing: "-0.02em", marginTop: 4 }}>
            {(s.price ?? 1) < 0.01 ? "— " : price} €<span style={{ fontFamily: F.ui, fontSize: m ? 12 : 14, fontWeight: 500, color: C.muted, marginLeft: 8 }}>IVA incl.</span>
          </div>
        </div>
        <div style={{ padding: m ? "14px 16px" : "18px 24px", borderRadius: 12, background: C.orange, fontWeight: 700, fontSize: m ? 14 : 16, display: "flex", gap: 8, alignItems: "center" }}>
          Reservar <Arrow color="#fff" size={14} />
        </div>
      </div>
    </div>
  );
};

export const Torque: React.FC<SiteProps> = ({ t, m, s }) => {
  const img = reveal(t, 0, 1.8);
  const sweep = p(t, 0.4, 1.6, E.inOut);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.ui, color: C.text, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.text} />
        </div>
        <div style={{ position: "relative", height: 340 }}>
          <Photo src="torque/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="60% 50%" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,12,15,0.2) 0%, rgba(10,12,15,0) 40%, #0A0C0F 100%)" }} />
        </div>
        <div style={{ padding: "0 22px", marginTop: -40, position: "relative" }}>
          <div style={{ fontFamily: F.unbounded, fontWeight: 800, fontSize: 40, lineHeight: 1, textTransform: "uppercase", letterSpacing: "-0.01em" }}>
            <MaskLine t={t} d={0.2}>Tu coche,</MaskLine>
            <MaskLine t={t} d={0.28}>como el</MaskLine>
            <MaskLine t={t} d={0.36}>
              <span style={{ color: C.orange }}>primer día.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.5}>
            <div style={{ fontSize: 15, color: C.muted, marginTop: 14, lineHeight: 1.55 }}>Mecánica integral y detailing en Barcelona. Presupuesto cerrado, sin sorpresas.</div>
          </Rise>
          <Rise t={t} d={0.6} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
            {["DIAGNOSIS 24 H", "GARANTÍA 12 MESES"].map((x) => (
              <div key={x} style={{ fontFamily: F.jet, fontSize: 10.5, letterSpacing: "0.12em", padding: "8px 10px", border: `1px solid ${C.line}`, borderRadius: 8 }}>
                {x}
              </div>
            ))}
          </Rise>
        </div>
        <div style={{ padding: "28px 22px 40px" }}>
          <TorqueQuote m s={s} />
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.ui, color: C.text }}>
      <div style={{ position: "relative", height: 900, overflow: "hidden" }}>
        <Photo src="torque/hero" style={{ position: "absolute", left: 380, right: 0, top: 0, bottom: 0 }} zoom={img.scale} pos="55% 50%" />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0A0C0F 26%, rgba(10,12,15,0.7) 42%, rgba(10,12,15,0) 62%), linear-gradient(0deg, #0A0C0F 0%, rgba(10,12,15,0) 30%), linear-gradient(180deg, rgba(10,12,15,0.92) 0%, rgba(10,12,15,0) 22%)" }} />
        {/* light sweep across the car */}
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 260, left: mix(500, 1600, sweep), background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0) 100%)", transform: "skewX(-18deg)", opacity: Math.sin(sweep * Math.PI) }} />
        <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 96, display: "flex", alignItems: "center", padding: "0 72px", borderBottom: `1px solid ${C.line}` }}>
            <Logo />
            <div style={{ display: "flex", gap: 40, marginLeft: "auto", fontSize: 15, fontWeight: 500, color: "rgba(242,244,247,0.75)" }}>
              {["Mecánica", "Detailing", "Pre-ITV", "Presupuesto"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div style={{ marginLeft: 44, padding: "14px 22px", background: C.orange, borderRadius: 10, fontSize: 15, fontWeight: 700 }}>Cita previa</div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 72, top: 220 }}>
          <Rise t={t} d={0.15}>
            <div style={{ fontFamily: F.jet, fontSize: 13, letterSpacing: "0.2em", color: C.orange }}>● TALLER MULTIMARCA · POBLENOU</div>
          </Rise>
          <div style={{ fontFamily: F.unbounded, fontWeight: 800, fontSize: 96, lineHeight: 0.98, textTransform: "uppercase", letterSpacing: "-0.02em", marginTop: 26 }}>
            <MaskLine t={t} d={0.2}>Tu coche,</MaskLine>
            <MaskLine t={t} d={0.3}>como el</MaskLine>
            <MaskLine t={t} d={0.4}>
              <span style={{ color: C.orange }}>primer día.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.55}>
            <div style={{ fontSize: 19, lineHeight: 1.6, color: C.muted, maxWidth: 520, marginTop: 28 }}>
              Mecánica integral y detailing profesional. Diagnosis en 24 horas y presupuesto cerrado, sin sorpresas.
            </div>
          </Rise>
          <Rise t={t} d={0.65} style={{ display: "flex", gap: 14, marginTop: 36 }}>
            <div style={{ padding: "19px 28px", background: C.orange, borderRadius: 12, fontWeight: 700, fontSize: 17, display: "flex", gap: 10, alignItems: "center" }}>
              Pedir presupuesto <Arrow color="#fff" />
            </div>
            <div style={{ padding: "19px 28px", border: `1px solid rgba(255,255,255,0.2)`, borderRadius: 12, fontWeight: 600, fontSize: 17 }}>Ver servicios</div>
          </Rise>
        </div>
        <Rise t={t} d={0.8} style={{ position: "absolute", left: 72, right: 72, bottom: 44, display: "flex", gap: 12 }}>
          {["DIAGNOSIS EN 24 H", "GARANTÍA 12 MESES", "COCHE DE CORTESÍA", "RECOGIDA A DOMICILIO"].map((x) => (
            <div key={x} style={{ fontFamily: F.jet, fontSize: 12.5, letterSpacing: "0.14em", padding: "12px 16px", border: `1px solid ${C.line}`, borderRadius: 10, background: "rgba(18,22,27,0.6)", backdropFilter: "blur(10px)" }}>
              {x}
            </div>
          ))}
        </Rise>
      </div>
      <div style={{ display: "flex", padding: "110px 72px", gap: 80, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.jet, fontSize: 13, letterSpacing: "0.2em", color: C.orange }}>PRESUPUESTO ONLINE</div>
          <div style={{ fontFamily: F.unbounded, fontWeight: 700, fontSize: 60, lineHeight: 1.02, letterSpacing: "-0.02em", marginTop: 18, textTransform: "uppercase" }}>
            Precio cerrado en <span style={{ color: C.orange }}>30 segundos.</span>
          </div>
          <div style={{ fontSize: 18, lineHeight: 1.6, color: C.muted, marginTop: 24, maxWidth: 520 }}>Elige tu coche y el servicio. Sin llamadas, sin letra pequeña, sin sorpresas al recoger.</div>
        </div>
        <TorqueQuote s={s} />
      </div>
      <div style={{ display: "flex", gap: 20, padding: "0 72px 110px" }}>
        {[
          ["torque/foam", "Lavado detallado"],
          ["torque/polish", "Pulido y cerámico"],
          ["torque/wheel", "Llantas y neumáticos"],
          ["torque/interior", "Interior premium"],
        ].map(([src, n]) => (
          <div key={n} style={{ flex: 1, position: "relative", height: 420, borderRadius: 18, overflow: "hidden" }}>
            <Photo src={src} style={{ position: "absolute", inset: 0 }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(10,12,15,0.85) 0%, rgba(10,12,15,0) 50%)" }} />
            <div style={{ position: "absolute", left: 22, bottom: 20, fontFamily: F.unbounded, fontWeight: 600, fontSize: 19, textTransform: "uppercase" }}>{n}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
