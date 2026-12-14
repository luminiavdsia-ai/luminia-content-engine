import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p } from "../lib/motion";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, Star, reveal } from "./kit";

// Sereno · Clínica Dental (Valencia) — warm ivory, deep green ink, sage accents.
export const SERENO = {
  bg: "#F7F4EE",
  ink: "#1E2925",
  sage: "#56786A",
  sand: "#ECE4D7",
  mint: "#DCEBE1",
  line: "rgba(30,41,37,0.12)",
  url: "clinicasereno.es",
};
const C = SERENO;

const Tooth: React.FC<{ size?: number; color?: string }> = ({ size = 22, color = C.sage }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M7.5 3C5 3 3.5 5 3.5 7.6c0 2.2.9 3.6 1.6 5.3.6 1.5.8 3.4 1.2 5.3.4 1.8.9 2.8 1.8 2.8 1.6 0 1.4-5.6 3.9-5.6s2.3 5.6 3.9 5.6c.9 0 1.4-1 1.8-2.8.4-1.9.6-3.8 1.2-5.3.7-1.7 1.6-3.1 1.6-5.3C20.5 5 19 3 16.5 3c-1.9 0-2.9 1.1-4.5 1.1S9.4 3 7.5 3z"
      stroke={color}
      strokeWidth="1.6"
      fill="none"
      strokeLinejoin="round"
    />
  </svg>
);

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ width: m ? 30 : 36, height: m ? 30 : 36, borderRadius: 999, background: C.ink, display: "grid", placeItems: "center" }}>
      <Tooth size={m ? 17 : 20} color={C.bg} />
    </div>
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.newsreader, fontStyle: "italic", fontSize: m ? 25 : 29, color: C.ink, letterSpacing: "-0.02em" }}>Sereno</div>
      <div style={{ fontFamily: F.manrope, fontSize: m ? 8 : 9, letterSpacing: "0.28em", color: C.sage, fontWeight: 700, marginTop: 3 }}>CLÍNICA DENTAL</div>
    </div>
  </div>
);

const Btn: React.FC<{ children: React.ReactNode; ghost?: boolean; big?: boolean; style?: React.CSSProperties }> = ({ children, ghost, big, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: big ? "19px 30px" : "13px 22px",
      borderRadius: 999,
      background: ghost ? "transparent" : C.ink,
      color: ghost ? C.ink : C.bg,
      border: ghost ? `1px solid ${C.line}` : "1px solid transparent",
      fontFamily: F.manrope,
      fontWeight: 600,
      fontSize: big ? 16.5 : 14.5,
      letterSpacing: "-0.01em",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

const days = [
  ["Lun", "13"],
  ["Mar", "14"],
  ["Mié", "15"],
  ["Jue", "16"],
  ["Vie", "17"],
];
const slots = ["09:30", "10:30", "11:15", "12:30", "16:00", "17:30"];

/** The booking card – also used on its own for close-ups. s.day / s.slot / s.btn / s.done are 0..1 */
export type CursorSpec = { x: number; y: number; press: number; o: number; touch?: boolean };

/** Pointer (desktop) or touch ripple (mobile) drawn in the coordinate space of its parent. */
export const InCursor: React.FC<{ c?: CursorSpec; scale?: number }> = ({ c, scale = 1 }) => {
  if (!c || c.o <= 0.01) return null;
  if (c.touch) {
    return (
      <div style={{ position: "absolute", left: c.x - 30, top: c.y - 30, width: 60, height: 60, borderRadius: 99, background: `rgba(30,41,37,${0.18 * c.o})`, border: `2px solid rgba(255,255,255,${0.7 * c.o})`, transform: `scale(${0.7 + 0.5 * c.press})`, opacity: c.o, zIndex: 20, boxShadow: "0 6px 20px rgba(0,0,0,0.2)" }} />
    );
  }
  return (
    <div style={{ position: "absolute", left: c.x - 3, top: c.y - 3, opacity: c.o, transform: `scale(${scale * (1 - 0.14 * c.press)})`, transformOrigin: "3px 3px", zIndex: 20, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}>
      <svg width="26" height="34" viewBox="0 0 26 34">
        <path d="M2 2 L2 27 L8.2 21.4 L12.4 31 L16.6 29.2 L12.5 19.8 L21 19.8 Z" fill="#000" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

export const SerenoBooking: React.FC<{ s?: Record<string, number>; m?: boolean; cursor?: CursorSpec }> = ({ s = {}, m, cursor }) => {
  const day = s.day ?? 0;
  const slot = s.slot ?? 0;
  const btn = s.btn ?? 0;
  const done = s.done ?? 0;
  return (
    <div
      data-k="card"
      style={{
        width: m ? 342 : 520,
        background: "#fff",
        borderRadius: m ? 22 : 28,
        padding: m ? 20 : 30,
        boxShadow: "0 40px 80px -30px rgba(10,30,20,0.45)",
        fontFamily: F.manrope,
        color: C.ink,
        position: "relative",
      }}
    >
      <InCursor c={cursor} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: m ? 12 : 13, color: C.sage, fontWeight: 700, letterSpacing: "0.12em" }}>PRIMERA VISITA</div>
          <div style={{ fontFamily: F.newsreader, fontSize: m ? 24 : 30, marginTop: 4, letterSpacing: "-0.02em" }}>Octubre 2026</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["M10 4L6 8l4 4", "M6 4l4 4-4 4"].map((d) => (
            <div key={d} style={{ width: m ? 32 : 38, height: m ? 32 : 38, borderRadius: 99, border: `1px solid ${C.line}`, display: "grid", placeItems: "center" }}>
              <svg width="14" height="14" viewBox="0 0 16 16">
                <path d={d} stroke={C.ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: m ? 6 : 10, marginTop: m ? 16 : 24 }}>
        {days.map(([d, n], i) => {
          const sel = i === 3 ? day : 0;
          return (
            <div
              key={n}
              data-k={`day${i}`}
              style={{
                flex: 1,
                height: m ? 66 : 88,
                borderRadius: m ? 14 : 18,
                border: `1px solid ${sel > 0.5 ? "transparent" : C.line}`,
                background: `rgba(30,41,37,${sel})`,
                color: sel > 0.5 ? C.bg : C.ink,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${1 - 0.05 * Math.sin(sel * Math.PI)})`,
                opacity: i === 0 ? 0.35 : 1,
              }}
            >
              <div style={{ fontSize: m ? 11 : 13, opacity: 0.65, fontWeight: 600 }}>{d}</div>
              <div style={{ fontSize: m ? 20 : 26, fontWeight: 700, marginTop: 2, letterSpacing: "-0.02em" }}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: m ? 12 : 13, fontWeight: 700, marginTop: m ? 16 : 24, opacity: 0.55, letterSpacing: "0.04em" }}>HORAS DISPONIBLES · JUE 16</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: m ? 7 : 10, marginTop: m ? 10 : 12 }}>
        {slots.map((h, i) => {
          const sel = i === 1 ? slot : 0;
          const off = i === 3;
          return (
            <div
              key={h}
              data-k={`slot${i}`}
              style={{
                height: m ? 42 : 52,
                borderRadius: 999,
                display: "grid",
                placeItems: "center",
                fontSize: m ? 14 : 16,
                fontWeight: 600,
                border: `1px solid ${sel > 0.5 ? C.sage : C.line}`,
                background: sel > 0.02 ? `rgba(220,235,225,${sel})` : "transparent",
                color: off ? "rgba(30,41,37,0.3)" : C.ink,
                textDecoration: off ? "line-through" : undefined,
                transform: `scale(${1 - 0.06 * Math.sin(sel * Math.PI)})`,
              }}
            >
              {h}
            </div>
          );
        })}
      </div>
      <div
        data-k="confirm"
        style={{
          marginTop: m ? 16 : 24,
          height: m ? 52 : 62,
          borderRadius: 999,
          background: done > 0.5 ? C.sage : C.ink,
          color: C.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontWeight: 650,
          fontSize: m ? 15 : 17,
          transform: `scale(${1 - 0.04 * btn})`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <span style={{ opacity: 1 - done, position: "absolute", display: "flex", gap: 10, alignItems: "center" }}>
          Confirmar cita <Arrow color={C.bg} />
        </span>
        <span style={{ opacity: done, position: "absolute", display: "flex", gap: 10, alignItems: "center", transform: `translateY(${(1 - done) * 14}px)` }}>
          <Check color={C.bg} size={18} /> Cita confirmada
        </span>
      </div>
    </div>
  );
};

export const Sereno: React.FC<SiteProps> = ({ t, m, s }) => {
  const img = reveal(t, 0.15);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.manrope, color: C.ink, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.ink} />
        </div>
        <div style={{ padding: "18px 22px 0" }}>
          <Rise t={t} d={0.05}>
            <div style={{ display: "inline-flex", gap: 8, alignItems: "center", padding: "7px 13px", borderRadius: 99, background: "rgba(255,255,255,0.7)", border: `1px solid ${C.line}`, fontSize: 12.5, fontWeight: 600 }}>
              <span style={{ width: 7, height: 7, borderRadius: 9, background: "#3FA16B" }} /> Abierto hoy · 9:00 – 20:00
            </div>
          </Rise>
          <div style={{ fontFamily: F.newsreader, fontWeight: 300, fontSize: 50, lineHeight: 0.98, letterSpacing: "-0.03em", marginTop: 20 }}>
            <MaskLine t={t} d={0.1}>Sonreír nunca</MaskLine>
            <MaskLine t={t} d={0.2}>
              fue tan <i style={{ color: C.sage }}>sencillo.</i>
            </MaskLine>
          </div>
          <Rise t={t} d={0.35}>
            <div style={{ fontSize: 16, lineHeight: 1.55, opacity: 0.72, marginTop: 16 }}>Odontología de confianza en el centro de Valencia. Tecnología digital y trato cercano.</div>
          </Rise>
          <Rise t={t} d={0.45} style={{ marginTop: 22 }}>
            <Btn big style={{ width: "100%", justifyContent: "center", boxSizing: "border-box" }}>
              Reservar cita <Arrow color={C.bg} />
            </Btn>
          </Rise>
        </div>
        <div style={{ position: "relative", margin: "26px 22px 0", height: 420 }}>
          <Photo src="sereno/hero" style={{ position: "absolute", inset: 0, borderRadius: 26, opacity: img.k }} zoom={img.scale} pos="40% 50%" />
          <Rise t={t} d={0.7} style={{ position: "absolute", left: 14, bottom: 14, right: 60 }}>
            <div style={{ background: "#fff", borderRadius: 18, padding: "12px 14px", display: "flex", gap: 10, alignItems: "center", boxShadow: "0 20px 40px -20px rgba(0,0,0,0.35)" }}>
              <div style={{ width: 38, height: 38, borderRadius: 99, background: C.mint, display: "grid", placeItems: "center" }}>
                <Tooth size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Primera visita gratuita</div>
                <div style={{ fontSize: 12, opacity: 0.6 }}>Diagnóstico 3D incluido</div>
              </div>
            </div>
          </Rise>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "20px 22px", fontSize: 13.5 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={13} />
          ))}
          <b style={{ marginLeft: 4 }}>4,9</b> <span style={{ opacity: 0.6 }}>· 380 reseñas en Google</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "6px 22px 26px" }}>
          {[
            ["15", "años de experiencia"],
            ["12.000+", "pacientes felices"],
            ["0 %", "financiación"],
            ["24 h", "urgencias"],
          ].map(([a, b]) => (
            <div key={a} style={{ background: "#fff", borderRadius: 18, padding: "16px 16px" }}>
              <div style={{ fontFamily: F.newsreader, fontSize: 34, letterSpacing: "-0.03em" }}>{a}</div>
              <div style={{ fontSize: 12.5, opacity: 0.6 }}>{b}</div>
            </div>
          ))}
        </div>
        <div data-k="booking" style={{ background: C.ink, padding: "34px 22px 40px", color: C.bg }}>
          <div style={{ fontFamily: F.newsreader, fontSize: 36, lineHeight: 1.02, letterSpacing: "-0.03em", marginBottom: 22 }}>
            Reserva en <i style={{ color: "#A9C9B8" }}>un minuto.</i>
          </div>
          <SerenoBooking m s={s} cursor={s && s.co ? { x: s.cx, y: s.cy, press: s.cp ?? 0, o: s.co, touch: true } : undefined} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.manrope, color: C.ink }}>
      {/* nav */}
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 88, display: "flex", alignItems: "center", padding: "0 72px", borderBottom: `1px solid ${C.line}` }}>
          <Logo />
          <div style={{ display: "flex", gap: 38, marginLeft: 92, fontSize: 15, fontWeight: 500 }}>
            {["Tratamientos", "Equipo", "La clínica", "Precios", "Contacto"].map((x) => (
              <span key={x} style={{ opacity: 0.8 }}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 24 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>963 41 22 08</span>
            <Btn>
              Pedir cita <Arrow color={C.bg} size={14} />
            </Btn>
          </div>
        </div>
      </Rise>
      {/* hero */}
      <div style={{ display: "flex", padding: "60px 72px 0", gap: 56, height: 760, boxSizing: "border-box" }}>
        <div style={{ width: 640, paddingTop: 44 }}>
          <Rise t={t} d={0.1}>
            <div style={{ display: "inline-flex", gap: 9, alignItems: "center", padding: "8px 16px", borderRadius: 99, background: "rgba(255,255,255,0.7)", border: `1px solid ${C.line}`, fontSize: 14, fontWeight: 600 }}>
              <span style={{ width: 8, height: 8, borderRadius: 9, background: "#3FA16B", boxShadow: "0 0 0 4px rgba(63,161,107,0.18)" }} /> Abierto hoy · 9:00 – 20:00
            </div>
          </Rise>
          <div style={{ fontFamily: F.newsreader, fontWeight: 300, fontSize: 100, lineHeight: 0.96, letterSpacing: "-0.035em", marginTop: 34 }}>
            <MaskLine t={t} d={0.15}>Sonreír nunca</MaskLine>
            <MaskLine t={t} d={0.27}>
              fue tan <i style={{ color: C.sage }}>sencillo.</i>
            </MaskLine>
          </div>
          <Rise t={t} d={0.45}>
            <div style={{ fontSize: 19, lineHeight: 1.6, opacity: 0.72, marginTop: 30, maxWidth: 500 }}>
              Odontología de confianza en el centro de Valencia. Tecnología digital, trato cercano y cero esperas.
            </div>
          </Rise>
          <Rise t={t} d={0.55} style={{ display: "flex", gap: 14, marginTop: 38 }}>
            <Btn big>
              Reservar cita <Arrow color={C.bg} />
            </Btn>
            <Btn big ghost>
              Ver tratamientos
            </Btn>
          </Rise>
          <Rise t={t} d={0.7} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 48 }}>
            <div style={{ display: "flex" }}>
              {["#C9B8A3", "#9FB5A8", "#D9C6B5", "#B7AFA4"].map((c, i) => (
                <div key={c} style={{ width: 40, height: 40, borderRadius: 99, background: c, border: `3px solid ${C.bg}`, marginLeft: i ? -12 : 0, display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700, color: "#fff" }}>
                  {"MJAL"[i]}
                </div>
              ))}
            </div>
            <div>
              <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={14} />
                ))}
                <b style={{ marginLeft: 8, fontSize: 15 }}>4,9</b>
              </div>
              <div style={{ fontSize: 13.5, opacity: 0.6, marginTop: 2 }}>380 reseñas en Google</div>
            </div>
          </Rise>
        </div>
        <div style={{ flex: 1, position: "relative" }}>
          <Photo src="sereno/hero" style={{ position: "absolute", inset: "0 0 40px 0", borderRadius: 34, opacity: img.k }} zoom={img.scale} pos="45% 50%" />
          <Rise t={t} d={0.85} style={{ position: "absolute", left: -44, bottom: 96 }}>
            <div style={{ background: "#fff", borderRadius: 22, padding: "18px 22px", display: "flex", gap: 14, alignItems: "center", boxShadow: "0 30px 60px -25px rgba(20,40,30,0.4)" }}>
              <div style={{ width: 50, height: 50, borderRadius: 99, background: C.mint, display: "grid", placeItems: "center" }}>
                <Tooth size={26} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 17 }}>Primera visita gratuita</div>
                <div style={{ fontSize: 14, opacity: 0.6, marginTop: 2 }}>Diagnóstico 3D incluido</div>
              </div>
            </div>
          </Rise>
          <Rise t={t} d={1.0} style={{ position: "absolute", right: 26, top: 26 }}>
            <div style={{ background: "rgba(255,255,255,0.82)", backdropFilter: "blur(16px)", borderRadius: 999, padding: "8px 18px 8px 8px", display: "flex", gap: 12, alignItems: "center", boxShadow: "0 20px 40px -20px rgba(0,0,0,0.3)" }}>
              <Photo src="sereno/doctor" style={{ width: 44, height: 44, borderRadius: 99 }} pos="50% 25%" />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>Dr. Pablo Ferrer</div>
                <div style={{ fontSize: 12.5, opacity: 0.6 }}>Director médico · 15 años</div>
              </div>
            </div>
          </Rise>
        </div>
      </div>
      {/* stats */}
      <div style={{ display: "flex", margin: "0 72px", borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` }}>
        {[
          ["15", "años cuidando sonrisas"],
          ["12.000+", "pacientes felices"],
          ["0 %", "financiación sin intereses"],
          ["24 h", "urgencias dentales"],
        ].map(([a, b], i) => (
          <div key={a} style={{ flex: 1, padding: "34px 0 34px 34px", borderLeft: i ? `1px solid ${C.line}` : undefined }}>
            <div style={{ fontFamily: F.newsreader, fontSize: 56, letterSpacing: "-0.035em", lineHeight: 1 }}>{a}</div>
            <div style={{ fontSize: 15, opacity: 0.6, marginTop: 8 }}>{b}</div>
          </div>
        ))}
      </div>
      {/* treatments */}
      <div style={{ padding: "110px 72px 100px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div style={{ fontSize: 13, letterSpacing: "0.22em", fontWeight: 700, color: C.sage }}>TRATAMIENTOS</div>
            <div style={{ fontFamily: F.newsreader, fontWeight: 300, fontSize: 64, lineHeight: 1, letterSpacing: "-0.035em", marginTop: 16, maxWidth: 760 }}>
              Todo lo que tu sonrisa necesita, <i style={{ color: C.sage }}>en un solo lugar.</i>
            </div>
          </div>
          <Btn ghost>
            Ver todos <Arrow size={14} />
          </Btn>
        </div>
        <div style={{ display: "flex", gap: 28, marginTop: 56 }}>
          {[
            ["sereno/aligners", "Ortodoncia invisible", "Alineadores transparentes, cómodos y discretos.", "Desde 69 €/mes"],
            ["sereno/room", "Implantes dentales", "Cirugía guiada 3D. Recupera tu sonrisa en días.", "Desde 39 €/mes"],
            ["sereno/smile", "Estética dental", "Blanqueamiento y carillas con resultado natural.", "Desde 190 €"],
          ].map(([src, a, b, c]) => (
            <div key={a} style={{ flex: 1, background: "#fff", borderRadius: 28, overflow: "hidden" }}>
              <Photo src={src} style={{ height: 300 }} />
              <div style={{ padding: "26px 28px 28px" }}>
                <div style={{ fontWeight: 700, fontSize: 23, letterSpacing: "-0.02em" }}>{a}</div>
                <div style={{ fontSize: 15.5, opacity: 0.62, marginTop: 8, lineHeight: 1.5 }}>{b}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22 }}>
                  <span style={{ fontWeight: 700, color: C.sage, fontSize: 15 }}>{c}</span>
                  <div style={{ width: 40, height: 40, borderRadius: 99, background: C.sand, display: "grid", placeItems: "center" }}>
                    <Arrow size={14} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* booking */}
      <div data-k="booking" style={{ background: C.ink, color: C.bg, padding: "100px 72px", display: "flex", gap: 90, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, letterSpacing: "0.22em", fontWeight: 700, color: "#A9C9B8" }}>CITA ONLINE</div>
          <div style={{ fontFamily: F.newsreader, fontWeight: 300, fontSize: 72, lineHeight: 0.98, letterSpacing: "-0.035em", marginTop: 18 }}>
            Reserva tu cita en <i style={{ color: "#A9C9B8" }}>menos de un minuto.</i>
          </div>
          <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 16, fontSize: 17 }}>
            {["Confirmación inmediata", "Recordatorio por WhatsApp", "Cancela gratis hasta 24 h antes"].map((x) => (
              <div key={x} style={{ display: "flex", gap: 12, alignItems: "center", opacity: 0.88 }}>
                <div style={{ width: 26, height: 26, borderRadius: 99, background: "rgba(169,201,184,0.18)", display: "grid", placeItems: "center" }}>
                  <Check size={14} color="#A9C9B8" />
                </div>
                {x}
              </div>
            ))}
          </div>
        </div>
        <SerenoBooking s={s} cursor={s && s.co ? { x: s.cx, y: s.cy, press: s.cp ?? 0, o: s.co } : undefined} />
      </div>
    </div>
  );
};

/** Height helpers for camera work. */
export const SERENO_Y = { treatments: 980, booking: 1700 };
export const serenoScroll = (t: number, a: number, b: number, from: number, to: number) => mix(from, to, p(t, a, b - a, E.inOut));
