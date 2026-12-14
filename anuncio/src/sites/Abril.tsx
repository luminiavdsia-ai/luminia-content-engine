import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Espacio Abril · Psicología (Madrid) — warm sand, apricot, sage, plum.
const C = {
  bg: "#FAF3EC",
  apricot: "#F2C6A0",
  sage: "#A9BA9C",
  plum: "#4A3550",
  ink: "#2E2430",
  line: "rgba(46,36,48,0.12)",
};

const Sun: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M6 28 A 14 14 0 0 1 34 28 Z" fill={C.apricot} />
    <path d="M2 31 H38" stroke={C.plum} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M9 35 H31" stroke={C.sage} strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <Sun size={m ? 30 : 36} />
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.youngSerif, fontSize: m ? 22 : 26, color: C.plum, letterSpacing: "-0.01em" }}>Espacio Abril</div>
      <div style={{ fontFamily: F.jakarta, fontSize: m ? 10 : 11.5, color: C.ink, opacity: 0.6, marginTop: 3, fontWeight: 500 }}>psicología sanitaria</div>
    </div>
  </div>
);

const Chip: React.FC<{ children: React.ReactNode; bg: string; rot?: number; style?: React.CSSProperties }> = ({ children, bg, rot = 0, style }) => (
  <div style={{ padding: "11px 18px", borderRadius: 99, background: bg, color: C.ink, fontFamily: F.jakarta, fontWeight: 600, fontSize: 15, transform: `rotate(${rot}deg)`, boxShadow: "0 14px 30px -16px rgba(74,53,80,0.45)", whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);

export const Abril: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0.1, 1.6);
  const fl = (ph: number) => Math.sin(t * 1.2 + ph) * 6;
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.jakarta, color: C.ink, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.plum} />
        </div>
        <div style={{ padding: "16px 22px 0", fontFamily: F.youngSerif, fontSize: 46, lineHeight: 1.02, color: C.plum, letterSpacing: "-0.02em" }}>
          <MaskLine t={t} d={0.1}>Un lugar seguro</MaskLine>
          <MaskLine t={t} d={0.2}>para volver</MaskLine>
          <MaskLine t={t} d={0.3}>a ti.</MaskLine>
        </div>
        <Rise t={t} d={0.4}>
          <div style={{ padding: "14px 22px 0", fontSize: 15.5, lineHeight: 1.6, opacity: 0.72 }}>Terapia para adultos y parejas en Chamberí y online. Sin juicios, a tu ritmo.</div>
        </Rise>
        <div style={{ position: "relative", margin: "24px 22px 0", height: 400 }}>
          <Photo src="abril/cozy" style={{ position: "absolute", inset: 0, borderRadius: "180px 180px 24px 24px", opacity: img.k }} zoom={img.scale} />
          <Chip bg="#fff" rot={-5} style={{ position: "absolute", left: -6, top: 150 }}>Ansiedad</Chip>
          <Chip bg={C.apricot} rot={4} style={{ position: "absolute", right: -4, top: 230 }}>Autoestima</Chip>
        </div>
        <Rise t={t} d={0.5} style={{ padding: "24px 22px 40px" }}>
          <div style={{ background: C.plum, color: "#fff", borderRadius: 18, padding: "17px 0", textAlign: "center", fontWeight: 700, fontSize: 15 }}>Primera sesión gratis · 20 min</div>
        </Rise>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.jakarta, color: C.ink }}>
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 96, display: "flex", alignItems: "center", padding: "0 72px" }}>
          <Logo />
          <div style={{ display: "flex", gap: 34, marginLeft: 80, fontSize: 15.5, fontWeight: 500 }}>
            {["Terapia individual", "Pareja", "Online", "Sobre mí", "Blog"].map((x) => (
              <span key={x} style={{ opacity: 0.75 }}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: "auto", padding: "13px 22px", borderRadius: 16, background: C.plum, color: "#fff", fontWeight: 650, fontSize: 15 }}>Primera sesión gratis</div>
        </div>
      </Rise>
      <div style={{ display: "flex", padding: "30px 72px 0", gap: 60, height: 760, boxSizing: "border-box" }}>
        <div style={{ width: 640, paddingTop: 60 }}>
          <Rise t={t} d={0.08}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14.5, fontWeight: 600, color: C.plum }}>
              <span style={{ width: 34, height: 2, background: C.sage }} /> Psicóloga sanitaria · Col. M-31245
            </div>
          </Rise>
          <div style={{ fontFamily: F.youngSerif, fontSize: 80, lineHeight: 1.04, color: C.plum, letterSpacing: "-0.025em", marginTop: 26 }}>
            <MaskLine t={t} d={0.14}>Un lugar seguro</MaskLine>
            <MaskLine t={t} d={0.24}>para volver</MaskLine>
            <MaskLine t={t} d={0.34}>
              a ti<span style={{ color: "#D98E5B" }}>.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.5}>
            <div style={{ fontSize: 19.5, lineHeight: 1.65, opacity: 0.72, marginTop: 28, maxWidth: 520 }}>Terapia para adultos y parejas en Chamberí y online. Un espacio sin juicios, a tu ritmo, para entender lo que te pasa y avanzar.</div>
          </Rise>
          <Rise t={t} d={0.6} style={{ display: "flex", gap: 12, marginTop: 34 }}>
            <div style={{ padding: "18px 28px", borderRadius: 18, background: C.plum, color: "#fff", fontWeight: 700, fontSize: 16.5, display: "flex", gap: 10, alignItems: "center" }}>
              Reservar primera sesión <Arrow color="#fff" />
            </div>
            <div style={{ padding: "18px 28px", borderRadius: 18, background: "#fff", border: `1px solid ${C.line}`, fontWeight: 700, fontSize: 16.5 }}>Cómo trabajo</div>
          </Rise>
          <Rise t={t} d={0.75} style={{ display: "flex", gap: 18, marginTop: 44, fontSize: 14.5, opacity: 0.8 }}>
            {["Sesiones de 50 min", "Online o presencial", "Total confidencialidad"].map((x) => (
              <div key={x} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Check size={15} color={C.plum} /> {x}
              </div>
            ))}
          </Rise>
        </div>
        <div style={{ flex: 1, position: "relative" }}>
          <Photo src="abril/cozy" style={{ position: "absolute", left: 40, right: 20, top: 0, height: 620, borderRadius: "300px 300px 32px 32px", opacity: img.k }} zoom={img.scale} />
          <Rise t={t} d={0.8} style={{ position: "absolute", left: 0, top: 210 }}>
            <Chip bg="#fff" rot={-6} style={{ transform: `rotate(-6deg) translateY(${fl(0)}px)` }}>Ansiedad</Chip>
          </Rise>
          <Rise t={t} d={0.9} style={{ position: "absolute", right: 0, top: 300 }}>
            <Chip bg={C.apricot} rot={5} style={{ transform: `rotate(5deg) translateY(${fl(1.5)}px)` }}>Autoestima</Chip>
          </Rise>
          <Rise t={t} d={1.0} style={{ position: "absolute", left: 30, top: 470 }}>
            <Chip bg={C.sage} rot={3} style={{ transform: `rotate(3deg) translateY(${fl(3)}px)` }}>Duelo</Chip>
          </Rise>
          <Rise t={t} d={1.1} style={{ position: "absolute", right: 40, top: 540 }}>
            <Chip bg="#fff" rot={-3} style={{ transform: `rotate(-3deg) translateY(${fl(4.5)}px)` }}>Terapia de pareja</Chip>
          </Rise>
        </div>
      </div>
      <div style={{ padding: "60px 72px 110px" }}>
        <div style={{ fontFamily: F.youngSerif, fontSize: 52, color: C.plum, letterSpacing: "-0.02em" }}>¿En qué te puedo acompañar?</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22, marginTop: 36 }}>
          {[
            ["abril/sun", "Ansiedad y estrés", "Herramientas reales para recuperar la calma."],
            ["abril/plants", "Autoestima", "Aprender a tratarte como a quien quieres."],
            ["abril/talk", "Terapia de pareja", "Volver a entenderos y a elegiros."],
          ].map(([src, a, b]) => (
            <div key={a} style={{ background: "#fff", borderRadius: 28, overflow: "hidden" }}>
              <Photo src={src} style={{ height: 250 }} />
              <div style={{ padding: "22px 24px 26px" }}>
                <div style={{ fontFamily: F.youngSerif, fontSize: 26, color: C.plum }}>{a}</div>
                <div style={{ fontSize: 15.5, opacity: 0.65, marginTop: 6 }}>{b}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
