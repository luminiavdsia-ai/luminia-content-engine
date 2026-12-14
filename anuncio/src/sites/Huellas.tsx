import React from "react";
import { F } from "../lib/fonts";
import { E, p } from "../lib/motion";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, Star, reveal } from "./kit";

// Huellas · Clínica Veterinaria (Sevilla) — cream, deep teal, coral, butter.
const C = {
  bg: "#FFF6EA",
  teal: "#0F3B38",
  coral: "#FF6B4A",
  butter: "#FFD27A",
  ink: "#11201F",
  sky: "#DCEDEB",
  line: "rgba(17,32,31,0.12)",
};

const Paw: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = C.coral }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <ellipse cx="16" cy="21.5" rx="7.4" ry="6.2" fill={color} />
    <ellipse cx="7.2" cy="13.5" rx="3.1" ry="3.9" fill={color} transform="rotate(-18 7.2 13.5)" />
    <ellipse cx="12.4" cy="7.6" rx="3.1" ry="4" fill={color} transform="rotate(-6 12.4 7.6)" />
    <ellipse cx="19.6" cy="7.6" rx="3.1" ry="4" fill={color} transform="rotate(6 19.6 7.6)" />
    <ellipse cx="24.8" cy="13.5" rx="3.1" ry="3.9" fill={color} transform="rotate(18 24.8 13.5)" />
  </svg>
);

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <div style={{ width: m ? 36 : 44, height: m ? 36 : 44, borderRadius: 14, background: C.teal, display: "grid", placeItems: "center", transform: "rotate(-8deg)" }}>
      <Paw size={m ? 22 : 26} color={C.butter} />
    </div>
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.bricolage, fontWeight: 800, fontSize: m ? 25 : 30, color: C.teal, letterSpacing: "-0.04em" }}>huellas</div>
      <div style={{ fontFamily: F.dmSans, fontSize: m ? 10 : 11.5, color: C.ink, opacity: 0.55, marginTop: 2, fontWeight: 500 }}>clínica veterinaria</div>
    </div>
  </div>
);

const Btn: React.FC<{ children: React.ReactNode; kind?: "teal" | "ghost" | "coral"; big?: boolean; style?: React.CSSProperties }> = ({ children, kind = "teal", big, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: big ? "19px 30px" : "12px 20px",
      borderRadius: 16,
      background: kind === "teal" ? C.teal : kind === "coral" ? C.coral : "transparent",
      color: kind === "ghost" ? C.teal : "#fff",
      border: kind === "ghost" ? `2px solid ${C.teal}` : "2px solid transparent",
      fontFamily: F.dmSans,
      fontWeight: 700,
      fontSize: big ? 17 : 15,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Hand-drawn underline that draws itself. */
const Scribble: React.FC<{ t: number; d: number; w: number }> = ({ t, d, w }) => {
  const k = p(t, d, 0.9, E.inOutSoft);
  return (
    <svg width={w} height={w * 0.12} viewBox="0 0 300 36" style={{ position: "absolute", left: 0, bottom: -w * 0.05 }}>
      <path
        d="M4 22 C 60 8, 140 6, 296 16 M 30 30 C 110 20, 200 22, 270 26"
        stroke={C.coral}
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - k}
      />
    </svg>
  );
};

const BLOB = "58% 42% 52% 48% / 46% 54% 46% 54%";

export const Huellas: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0.1);
  const wob = Math.sin(t * 1.4) * 2.5;
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.dmSans, color: C.ink, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.teal} />
        </div>
        <div style={{ padding: "14px 22px 0" }}>
          <div style={{ fontFamily: F.bricolage, fontWeight: 800, fontSize: 52, lineHeight: 0.93, letterSpacing: "-0.05em", color: C.teal }}>
            <MaskLine t={t} d={0.1}>Cuidamos de</MaskLine>
            <MaskLine t={t} d={0.18}>quien más te</MaskLine>
            <MaskLine t={t} d={0.26}>
              <span style={{ position: "relative", color: C.coral }}>
                quiere.
                <Scribble t={t} d={0.7} w={170} />
              </span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.4}>
            <div style={{ fontSize: 16, lineHeight: 1.55, opacity: 0.72, marginTop: 18 }}>Veterinarios que tratan a tu mascota como si fuera suya. Urgencias 24 h.</div>
          </Rise>
          <Rise t={t} d={0.5} style={{ marginTop: 20 }}>
            <Btn big style={{ width: "100%", justifyContent: "center", boxSizing: "border-box" }}>
              Pedir cita online <Arrow color="#fff" />
            </Btn>
          </Rise>
        </div>
        <div style={{ position: "relative", height: 400, margin: "30px 22px 0" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: BLOB, background: C.butter, transform: `rotate(${wob}deg)` }} />
          <Photo src="huellas/hero" style={{ position: "absolute", inset: 14, borderRadius: BLOB, opacity: img.k }} zoom={img.scale} pos="50% 60%" />
          <Rise t={t} d={0.8} style={{ position: "absolute", right: -6, top: 20 }}>
            <div style={{ background: C.coral, color: "#fff", borderRadius: 14, padding: "9px 13px", fontWeight: 700, fontSize: 13, transform: "rotate(6deg)", display: "flex", gap: 6, alignItems: "center" }}>
              <Check size={14} color="#fff" /> Vacunas al día
            </div>
          </Rise>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "26px 22px 34px" }}>
          {["Medicina general", "Vacunas", "Cirugía", "Peluquería", "Urgencias 24 h"].map((x, i) => (
            <div key={x} style={{ padding: "10px 14px", borderRadius: 12, background: i === 4 ? C.teal : "#fff", color: i === 4 ? "#fff" : C.teal, fontWeight: 700, fontSize: 13.5 }}>
              {x}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.dmSans, color: C.ink }}>
      <div style={{ height: 40, background: C.teal, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 14, fontWeight: 500 }}>
        <Paw size={16} color={C.butter} /> Urgencias veterinarias 24 h en Sevilla · <b>954 22 81 30</b>
      </div>
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 96, display: "flex", alignItems: "center", padding: "0 72px" }}>
          <Logo />
          <div style={{ display: "flex", gap: 36, marginLeft: 80, fontSize: 16, fontWeight: 500 }}>
            {["Servicios", "Peluquería", "Equipo", "Tienda", "Blog"].map((x) => (
              <span key={x} style={{ opacity: 0.8 }}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 16px", borderRadius: 14, background: "rgba(255,107,74,0.12)", color: C.coral, fontWeight: 700, fontSize: 14.5 }}>
              <span style={{ width: 8, height: 8, borderRadius: 9, background: C.coral, boxShadow: `0 0 0 ${3 + 3 * Math.abs(Math.sin(t * 2.5))}px rgba(255,107,74,0.25)` }} /> Urgencias 24 h
            </div>
            <Btn>Pedir cita</Btn>
          </div>
        </div>
      </Rise>
      <div style={{ display: "flex", padding: "30px 72px 0", height: 760, boxSizing: "border-box" }}>
        <div style={{ width: 690, paddingTop: 40 }}>
          <Rise t={t} d={0.05}>
            <div style={{ display: "inline-flex", gap: 8, alignItems: "center", padding: "8px 14px", borderRadius: 999, background: "#fff", fontWeight: 700, fontSize: 14, color: C.teal, boxShadow: "0 8px 20px -10px rgba(15,59,56,0.3)" }}>
              <Star size={14} /> 4,9 · más de 600 familias nos recomiendan
            </div>
          </Rise>
          <div style={{ fontFamily: F.bricolage, fontWeight: 800, fontSize: 112, lineHeight: 0.92, letterSpacing: "-0.055em", color: C.teal, marginTop: 28 }}>
            <MaskLine t={t} d={0.12}>Cuidamos de</MaskLine>
            <MaskLine t={t} d={0.22}>quien más te</MaskLine>
            <MaskLine t={t} d={0.32}>
              <span style={{ position: "relative", color: C.coral }}>
                quiere.
                <Scribble t={t} d={0.8} w={360} />
              </span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.5}>
            <div style={{ fontSize: 20, lineHeight: 1.55, opacity: 0.72, marginTop: 30, maxWidth: 580 }}>
              Veterinarios que tratan a tu mascota como si fuera suya. Consultas, cirugía, peluquería y urgencias 24 horas.
            </div>
          </Rise>
          <Rise t={t} d={0.6} style={{ display: "flex", gap: 14, marginTop: 36 }}>
            <Btn big>
              Pedir cita online <Arrow color="#fff" />
            </Btn>
            <Btn big kind="ghost">
              Llamar ahora
            </Btn>
          </Rise>
        </div>
        <div style={{ flex: 1, position: "relative" }}>
          <div style={{ position: "absolute", left: 40, top: 10, width: 580, height: 600, borderRadius: BLOB, background: C.butter, transform: `rotate(${wob}deg)` }} />
          <Photo src="huellas/hero" style={{ position: "absolute", left: 62, top: 30, width: 540, height: 560, borderRadius: BLOB, opacity: img.k }} zoom={img.scale} pos="45% 60%" />
          <Rise t={t} d={0.75} style={{ position: "absolute", left: -10, top: 380 }}>
            <div style={{ width: 170, height: 170, borderRadius: 999, border: `8px solid ${C.bg}`, overflow: "hidden", boxShadow: "0 30px 50px -25px rgba(0,0,0,0.4)" }}>
              <Photo src="huellas/pom" style={{ width: "100%", height: "100%" }} pos="50% 35%" />
            </div>
          </Rise>
          <Rise t={t} d={0.9} style={{ position: "absolute", right: 0, top: 50 }}>
            <div style={{ background: C.coral, color: "#fff", borderRadius: 16, padding: "12px 18px", fontWeight: 700, fontSize: 16, transform: `rotate(${6 + wob * 0.6}deg)`, display: "flex", gap: 8, alignItems: "center", boxShadow: "0 20px 30px -15px rgba(255,107,74,0.6)" }}>
              <Check size={16} color="#fff" /> Vacunas al día
            </div>
          </Rise>
          <Rise t={t} d={1.0} style={{ position: "absolute", right: 10, bottom: 70 }}>
            <div style={{ background: "#fff", borderRadius: 20, padding: "14px 18px", display: "flex", gap: 12, alignItems: "center", boxShadow: "0 30px 50px -25px rgba(15,59,56,0.35)" }}>
              <div style={{ width: 46, height: 46, borderRadius: 14, background: C.sky, display: "grid", placeItems: "center" }}>
                <Paw size={26} color={C.teal} />
              </div>
              <div>
                <div style={{ fontFamily: F.bricolage, fontWeight: 800, fontSize: 24, color: C.teal, letterSpacing: "-0.03em" }}>+8.000</div>
                <div style={{ fontSize: 13.5, opacity: 0.6 }}>peludos felices</div>
              </div>
            </div>
          </Rise>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, padding: "10px 72px 0" }}>
        {[
          ["Medicina general", "Revisiones y diagnóstico"],
          ["Vacunación", "Calendario personalizado"],
          ["Cirugía", "Quirófano equipado"],
          ["Peluquería", "Baño, corte y spa"],
          ["Urgencias 24 h", "Siempre abiertos"],
        ].map(([a, b], i) => (
          <div key={a} style={{ flex: 1, padding: "22px 22px", borderRadius: 22, background: i === 4 ? C.teal : "#fff", color: i === 4 ? "#fff" : C.ink }}>
            <Paw size={24} color={i === 4 ? C.butter : C.coral} />
            <div style={{ fontFamily: F.bricolage, fontWeight: 700, fontSize: 20, marginTop: 12, letterSpacing: "-0.02em" }}>{a}</div>
            <div style={{ fontSize: 14, opacity: 0.6, marginTop: 4 }}>{b}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: "100px 72px 90px", display: "flex", gap: 24 }}>
        {[
          ["huellas/vet", "Medicina preventiva", "Chequeos completos para que viva más y mejor."],
          ["huellas/puppy", "Plan cachorro", "Vacunas, desparasitación y microchip en un solo pack."],
          ["huellas/grass", "Seguimiento cercano", "Te enviamos por WhatsApp cómo va tu mascota."],
        ].map(([src, a, b]) => (
          <div key={a} style={{ flex: 1, borderRadius: 28, overflow: "hidden", background: "#fff" }}>
            <Photo src={src} style={{ height: 320 }} pos="50% 40%" />
            <div style={{ padding: "24px 26px 28px" }}>
              <div style={{ fontFamily: F.bricolage, fontWeight: 800, fontSize: 26, letterSpacing: "-0.03em", color: C.teal }}>{a}</div>
              <div style={{ fontSize: 16, opacity: 0.65, marginTop: 8, lineHeight: 1.5 }}>{b}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
