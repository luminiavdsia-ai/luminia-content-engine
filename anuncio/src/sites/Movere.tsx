import React from "react";
import { F } from "../lib/fonts";
import { E, p } from "../lib/motion";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, Star, reveal } from "./kit";

// Movere · Fisioterapia y readaptación (Zaragoza) — cool white, deep teal, mint.
export const MOV = {
  bg: "#F3F7F6",
  ink: "#0E2A2F",
  teal: "#17807A",
  mint: "#D3EDE7",
  coral: "#FF8A65",
  line: "rgba(14,42,47,0.1)",
};
const C = MOV;

const Mark: React.FC<{ size?: number; color?: string }> = ({ size = 34, color = C.teal }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M6 30 C 10 8, 18 8, 20 22 C 22 8, 30 8, 34 30" stroke={color} strokeWidth="4.2" fill="none" strokeLinecap="round" />
    <circle cx="20" cy="33" r="3.2" fill={C.coral} />
  </svg>
);

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <Mark size={m ? 30 : 36} />
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: m ? 23 : 27, color: C.ink, letterSpacing: "-0.04em" }}>movere</div>
      <div style={{ fontFamily: F.figtree, fontSize: m ? 10 : 11.5, color: C.teal, fontWeight: 600, marginTop: 2, letterSpacing: "0.02em" }}>fisioterapia · readaptación</div>
    </div>
  </div>
);

const Btn: React.FC<{ children: React.ReactNode; ghost?: boolean; big?: boolean; style?: React.CSSProperties }> = ({ children, ghost, big, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: big ? "18px 28px" : "12px 20px",
      borderRadius: 14,
      background: ghost ? "#fff" : C.teal,
      color: ghost ? C.ink : "#fff",
      border: ghost ? `1px solid ${C.line}` : "1px solid transparent",
      fontFamily: F.figtree,
      fontWeight: 650,
      fontSize: big ? 17 : 15,
      whiteSpace: "nowrap",
      boxShadow: ghost ? undefined : "0 10px 24px -12px rgba(23,128,122,0.7)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Range-of-motion dial drawn over the hero photo. */
const Dial: React.FC<{ t: number; size: number }> = ({ t, size }) => {
  const k = p(t, 0.9, 1.4, E.inOutSoft);
  const deg = Math.round(38 * k);
  const r = size / 2 - 10;
  const a0 = Math.PI * 0.85;
  const a1 = a0 + (Math.PI * 1.3 * k);
  const pt = (a: number) => [size / 2 + Math.cos(a) * r, size / 2 + Math.sin(a) * r];
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  return (
    <div style={{ width: size, height: size, borderRadius: 999, background: "rgba(255,255,255,0.88)", backdropFilter: "blur(12px)", boxShadow: "0 24px 50px -20px rgba(14,42,47,0.45)", position: "relative" }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={C.mint} strokeWidth="8" fill="none" />
        {k > 0.01 && <path d={`M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`} stroke={C.teal} strokeWidth="8" fill="none" strokeLinecap="round" />}
        <circle cx={x1} cy={y1} r="7" fill="#fff" stroke={C.teal} strokeWidth="3" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.sora, color: C.ink }}>
        <div style={{ fontSize: size * 0.26, fontWeight: 600, letterSpacing: "-0.04em" }}>+{deg}°</div>
        <div style={{ fontFamily: F.figtree, fontSize: size * 0.085, fontWeight: 600, color: C.teal }}>movilidad</div>
      </div>
    </div>
  );
};

const DAYS = [
  ["L", "13"],
  ["M", "14"],
  ["X", "15"],
  ["J", "16"],
  ["V", "17"],
  ["S", "18"],
];
const HOURS = ["09:00", "10:00", "11:30", "17:00", "18:30", "19:30"];

/** Booking card (also floated out of the page in the ad). s.day / s.slot / s.ok 0..1 */
export const MovereBooking: React.FC<{ s?: Record<string, number>; w?: number }> = ({ s = {}, w = 470 }) => {
  const sc = w / 470;
  return (
    <div style={{ width: w, background: "#fff", borderRadius: 26 * sc, padding: 26 * sc, boxShadow: "0 40px 80px -30px rgba(14,42,47,0.35), 0 0 0 1px rgba(14,42,47,0.05)", fontFamily: F.figtree, color: C.ink, boxSizing: "border-box" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: 22 * sc, letterSpacing: "-0.03em" }}>Reserva tu sesión</div>
        <div style={{ fontSize: 13 * sc, fontWeight: 650, color: C.teal, background: C.mint, padding: `${6 * sc}px ${10 * sc}px`, borderRadius: 99 }}>50 min · 45 €</div>
      </div>
      <div style={{ display: "flex", gap: 8 * sc, marginTop: 20 * sc }}>
        {DAYS.map(([d, n], i) => {
          const on = i === 3 ? s.day ?? 0 : 0;
          return (
            <div key={n} style={{ flex: 1, height: 70 * sc, borderRadius: 16 * sc, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: `1px solid ${on > 0.5 ? C.teal : C.line}`, background: `rgba(23,128,122,${on})`, color: on > 0.5 ? "#fff" : C.ink, transform: `scale(${1 - 0.05 * Math.sin(on * Math.PI)})` }}>
              <div style={{ fontSize: 12 * sc, fontWeight: 600, opacity: 0.6 }}>{d}</div>
              <div style={{ fontFamily: F.sora, fontSize: 21 * sc, fontWeight: 600 }}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 * sc, marginTop: 14 * sc }}>
        {HOURS.map((h, i) => {
          const on = i === 1 ? s.slot ?? 0 : 0;
          return (
            <div key={h} style={{ height: 44 * sc, borderRadius: 12 * sc, display: "grid", placeItems: "center", fontWeight: 650, fontSize: 15 * sc, border: `1px solid ${on > 0.5 ? C.teal : C.line}`, background: `rgba(211,237,231,${on})`, color: i === 4 ? "rgba(14,42,47,0.3)" : C.ink, textDecoration: i === 4 ? "line-through" : undefined }}>
              {h}
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 16 * sc, height: 52 * sc, borderRadius: 14 * sc, background: (s.ok ?? 0) > 0.5 ? "#1FA463" : C.teal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 * sc, fontWeight: 700, fontSize: 16 * sc }}>
        {(s.ok ?? 0) > 0.5 ? (
          <>
            <Check color="#fff" size={18 * sc} /> Cita confirmada · Jue 16, 10:00
          </>
        ) : (
          <>
            Confirmar cita <Arrow color="#fff" size={15 * sc} />
          </>
        )}
      </div>
    </div>
  );
};

/** Website assistant answering a FAQ. s.q (question in), s.typing, s.a (answer in) 0..1 */
export const MovereChat: React.FC<{ s?: Record<string, number>; w?: number }> = ({ s = {}, w = 400 }) => {
  const sc = w / 400;
  const q = s.q ?? 1;
  const ty = s.typing ?? 0;
  const a = s.a ?? 1;
  return (
    <div style={{ width: w, background: "#fff", borderRadius: 26 * sc, overflow: "hidden", boxShadow: "0 40px 80px -30px rgba(14,42,47,0.35), 0 0 0 1px rgba(14,42,47,0.05)", fontFamily: F.figtree, color: C.ink }}>
      <div style={{ background: C.ink, color: "#fff", padding: `${16 * sc}px ${18 * sc}px`, display: "flex", alignItems: "center", gap: 12 * sc }}>
        <div style={{ width: 38 * sc, height: 38 * sc, borderRadius: 99, background: C.mint, display: "grid", placeItems: "center" }}>
          <Mark size={24 * sc} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 * sc }}>Asistente Movere</div>
          <div style={{ fontSize: 12 * sc, opacity: 0.7, display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 7 * sc, height: 7 * sc, borderRadius: 9, background: "#3DDC84" }} /> En línea · responde al instante
          </div>
        </div>
      </div>
      <div style={{ padding: 18 * sc, display: "flex", flexDirection: "column", gap: 10 * sc, minHeight: 210 * sc, background: "#F7FAF9" }}>
        <div style={{ alignSelf: "flex-start", maxWidth: "80%", background: "#fff", border: `1px solid ${C.line}`, padding: `${10 * sc}px ${14 * sc}px`, borderRadius: `${16 * sc}px ${16 * sc}px ${16 * sc}px 4px`, fontSize: 14.5 * sc }}>
          ¡Hola! 👋 ¿En qué te puedo ayudar?
        </div>
        <div style={{ alignSelf: "flex-end", maxWidth: "80%", background: C.teal, color: "#fff", padding: `${10 * sc}px ${14 * sc}px`, borderRadius: `${16 * sc}px ${16 * sc}px 4px ${16 * sc}px`, fontSize: 14.5 * sc, opacity: q, transform: `translateY(${(1 - q) * 14}px) scale(${0.96 + 0.04 * q})`, transformOrigin: "100% 100%" }}>
          ¿Atendéis los sábados?
        </div>
        {ty > 0.01 && a < 0.01 && (
          <div style={{ alignSelf: "flex-start", background: "#fff", border: `1px solid ${C.line}`, padding: `${12 * sc}px ${16 * sc}px`, borderRadius: 16 * sc, display: "flex", gap: 5 * sc, opacity: ty }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 7 * sc, height: 7 * sc, borderRadius: 9, background: C.teal, opacity: 0.35 + 0.65 * Math.abs(Math.sin((s.tt ?? 0) * 6 - i * 0.8)) }} />
            ))}
          </div>
        )}
        <div style={{ alignSelf: "flex-start", maxWidth: "86%", background: "#fff", border: `1px solid ${C.line}`, padding: `${10 * sc}px ${14 * sc}px`, borderRadius: `${16 * sc}px ${16 * sc}px ${16 * sc}px 4px`, fontSize: 14.5 * sc, opacity: a, transform: `translateY(${(1 - a) * 14}px) scale(${0.96 + 0.04 * a})`, transformOrigin: "0 100%" }}>
          Sí, los sábados de 9:00 a 14:00. ¿Te reservo hueco este sábado? 🙂
        </div>
      </div>
    </div>
  );
};

export const MovereReview: React.FC<{ w?: number }> = ({ w = 380 }) => {
  const sc = w / 380;
  return (
    <div style={{ width: w, background: "#fff", borderRadius: 24 * sc, padding: 22 * sc, boxShadow: "0 40px 80px -30px rgba(14,42,47,0.35), 0 0 0 1px rgba(14,42,47,0.05)", fontFamily: F.figtree, color: C.ink, boxSizing: "border-box" }}>
      <div style={{ display: "flex", gap: 3 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={18 * sc} />
        ))}
      </div>
      <div style={{ fontFamily: F.sora, fontSize: 18 * sc, fontWeight: 500, lineHeight: 1.4, marginTop: 12 * sc, letterSpacing: "-0.015em" }}>
        “Tres sesiones y volví a correr sin dolor de rodilla. Trato cercano y súper profesional.”
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 * sc, marginTop: 16 * sc }}>
        <div style={{ width: 36 * sc, height: 36 * sc, borderRadius: 99, background: C.mint, display: "grid", placeItems: "center", fontWeight: 700, color: C.teal, fontSize: 14 * sc }}>JR</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 * sc }}>Javier R.</div>
          <div style={{ fontSize: 12 * sc, opacity: 0.6 }}>Paciente · Google</div>
        </div>
      </div>
    </div>
  );
};

export const Movere: React.FC<SiteProps> = ({ t, m, s }) => {
  const img = reveal(t, 0.1);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.figtree, color: C.ink, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.ink} />
        </div>
        <div style={{ padding: "16px 22px 0" }}>
          <Rise t={t} d={0.05}>
            <div style={{ display: "inline-flex", gap: 8, alignItems: "center", padding: "7px 12px", borderRadius: 99, background: C.mint, color: C.teal, fontSize: 12.5, fontWeight: 700 }}>Fisioterapia avanzada · Zaragoza</div>
          </Rise>
          <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: 46, lineHeight: 0.98, letterSpacing: "-0.055em", marginTop: 18 }}>
            <MaskLine t={t} d={0.1}>Vuelve a</MaskLine>
            <MaskLine t={t} d={0.18}>moverte</MaskLine>
            <MaskLine t={t} d={0.26}>
              <span style={{ color: C.teal }}>sin dolor.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.4}>
            <div style={{ fontSize: 16, lineHeight: 1.55, opacity: 0.7, marginTop: 14 }}>Fisioterapia deportiva y readaptación de lesiones con un plan hecho para ti.</div>
          </Rise>
          <Rise t={t} d={0.5} style={{ marginTop: 20 }}>
            <Btn big style={{ width: "100%", justifyContent: "center", boxSizing: "border-box" }}>
              Reservar cita <Arrow color="#fff" />
            </Btn>
          </Rise>
        </div>
        <div style={{ position: "relative", margin: "24px 22px 0", height: 380 }}>
          <Photo src="movere/hero" style={{ position: "absolute", inset: 0, borderRadius: 26, opacity: img.k }} zoom={img.scale} pos="50% 40%" />
          <div style={{ position: "absolute", right: 14, bottom: 14 }}>
            <Dial t={t} size={118} />
          </div>
        </div>
        <div style={{ padding: "24px 22px 10px", display: "flex", gap: 8, alignItems: "center", fontSize: 13.5 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={13} />
          ))}
          <b>4,9</b> <span style={{ opacity: 0.6 }}>· +2.300 pacientes</span>
        </div>
        <div style={{ padding: "16px 22px 30px" }}>
          <MovereBooking s={s} w={346} />
        </div>
        <div style={{ padding: "0 22px 40px" }}>
          <MovereChat s={s} w={346} />
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.figtree, color: C.ink }}>
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 92, display: "flex", alignItems: "center", padding: "0 72px" }}>
          <Logo />
          <div style={{ display: "flex", gap: 36, marginLeft: 86, fontSize: 15.5, fontWeight: 550 }}>
            {["Tratamientos", "Equipo", "Precios", "Opiniones", "Blog"].map((x) => (
              <span key={x} style={{ opacity: 0.75 }}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 12 }}>
            <Btn ghost>WhatsApp</Btn>
            <Btn>
              Reservar cita <Arrow color="#fff" size={14} />
            </Btn>
          </div>
        </div>
      </Rise>
      <div style={{ display: "flex", padding: "34px 72px 0", gap: 56, height: 760, boxSizing: "border-box" }}>
        <div style={{ width: 620, paddingTop: 50 }}>
          <Rise t={t} d={0.08}>
            <div style={{ display: "inline-flex", gap: 9, alignItems: "center", padding: "8px 14px", borderRadius: 99, background: C.mint, color: C.teal, fontSize: 14, fontWeight: 700 }}>
              <span style={{ width: 7, height: 7, borderRadius: 9, background: C.teal }} /> Fisioterapia avanzada · Zaragoza
            </div>
          </Rise>
          <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: 96, lineHeight: 0.98, letterSpacing: "-0.06em", marginTop: 30 }}>
            <MaskLine t={t} d={0.14}>Vuelve a</MaskLine>
            <MaskLine t={t} d={0.24}>moverte</MaskLine>
            <MaskLine t={t} d={0.34}>
              <span style={{ color: C.teal }}>sin dolor.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.5}>
            <div style={{ fontSize: 19.5, lineHeight: 1.6, opacity: 0.7, marginTop: 28, maxWidth: 500 }}>
              Fisioterapia deportiva, suelo pélvico y readaptación de lesiones. Un plan medible, hecho a tu medida.
            </div>
          </Rise>
          <Rise t={t} d={0.6} style={{ display: "flex", gap: 12, marginTop: 34 }}>
            <Btn big>
              Reservar cita <Arrow color="#fff" />
            </Btn>
            <Btn big ghost>
              Ver tratamientos
            </Btn>
          </Rise>
          <Rise t={t} d={0.75} style={{ display: "flex", gap: 40, marginTop: 48 }}>
            {[
              ["+2.300", "pacientes recuperados"],
              ["4,9 ★", "en Google"],
              ["48 h", "primera cita"],
            ].map(([a, b]) => (
              <div key={a}>
                <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: 32, letterSpacing: "-0.04em" }}>{a}</div>
                <div style={{ fontSize: 14, opacity: 0.6 }}>{b}</div>
              </div>
            ))}
          </Rise>
        </div>
        <div style={{ flex: 1, position: "relative" }}>
          <Photo src="movere/hero" style={{ position: "absolute", inset: "0 0 50px 0", borderRadius: 36, opacity: img.k }} zoom={img.scale} pos="50% 40%" />
          <Rise t={t} d={0.9} style={{ position: "absolute", left: -50, bottom: 110 }}>
            <Dial t={t} size={176} />
          </Rise>
          <Rise t={t} d={1.0} style={{ position: "absolute", right: 24, top: 24 }}>
            <div style={{ background: "rgba(255,255,255,0.9)", backdropFilter: "blur(14px)", borderRadius: 18, padding: "12px 16px", display: "flex", gap: 10, alignItems: "center", boxShadow: "0 20px 40px -20px rgba(0,0,0,0.3)", fontSize: 14.5, fontWeight: 650 }}>
              <span style={{ width: 9, height: 9, borderRadius: 9, background: "#1FA463" }} /> Hoy quedan 3 huecos
            </div>
          </Rise>
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, padding: "30px 72px 90px" }}>
        {[
          ["movere/band", "Fisioterapia deportiva", "Vuelve a entrenar más fuerte que antes."],
          ["movere/stretch", "Readaptación de lesiones", "Del dolor al rendimiento, paso a paso."],
          ["movere/arm", "Terapia manual", "Técnicas precisas, resultados que se notan."],
        ].map(([src, a, b]) => (
          <div key={a} style={{ flex: 1, background: "#fff", borderRadius: 26, overflow: "hidden", boxShadow: "0 0 0 1px rgba(14,42,47,0.05)" }}>
            <Photo src={src} style={{ height: 260 }} pos="50% 40%" />
            <div style={{ padding: "22px 24px 26px" }}>
              <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: 22, letterSpacing: "-0.03em" }}>{a}</div>
              <div style={{ fontSize: 15.5, opacity: 0.65, marginTop: 6 }}>{b}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", padding: "90px 72px", display: "flex", gap: 40, alignItems: "flex-start" }}>
        <div style={{ width: 360 }}>
          <div style={{ fontSize: 13, letterSpacing: "0.16em", fontWeight: 700, color: C.teal }}>SIEMPRE DISPONIBLES</div>
          <div style={{ fontFamily: F.sora, fontWeight: 600, fontSize: 52, lineHeight: 1.02, letterSpacing: "-0.05em", marginTop: 14 }}>
            Reserva y resuelve dudas <span style={{ color: C.teal }}>a cualquier hora.</span>
          </div>
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 12, fontSize: 16 }}>
            {["Cita online en 30 segundos", "Asistente que responde al instante", "Recordatorio automático por WhatsApp"].map((x) => (
              <div key={x} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 24, height: 24, borderRadius: 99, background: C.mint, display: "grid", placeItems: "center" }}>
                  <Check size={13} color={C.teal} />
                </div>
                {x}
              </div>
            ))}
          </div>
        </div>
        <div data-k="mv-booking">
          <MovereBooking s={s} />
        </div>
        <div data-k="mv-chat" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <MovereChat s={s} w={380} />
          <MovereReview w={380} />
        </div>
      </div>
    </div>
  );
};
