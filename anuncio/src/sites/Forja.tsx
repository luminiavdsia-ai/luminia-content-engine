import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// FORJA · Boxing Club (Valencia) — black, white, signal red.
const C = {
  bg: "#080808",
  panel: "#131313",
  white: "#FFFFFF",
  red: "#F2201A",
  gray: "#8F8F8F",
  line: "rgba(255,255,255,0.1)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ fontFamily: F.anton, fontSize: m ? 28 : 36, letterSpacing: "0.03em", color: C.white, lineHeight: 1 }}>FORJA</div>
    <div style={{ width: m ? 8 : 10, height: m ? 8 : 10, background: C.red }} />
    {!m && <div style={{ fontFamily: F.barlow, fontWeight: 600, fontSize: 13, letterSpacing: "0.2em", color: C.gray, lineHeight: 1.2 }}>BOXING CLUB<br />VALENCIA</div>}
  </div>
);

const schedule = [
  ["06:30", "Boxeo técnico", "Iván", "MAÑANA"],
  ["09:00", "Boxeo fitness", "Sara", "MAÑANA"],
  ["18:00", "Sparring", "Iván", "TARDE"],
  ["19:30", "Funcional + saco", "Dani", "TARDE"],
  ["21:00", "Boxeo técnico", "Sara", "NOCHE"],
];

export const Forja: React.FC<SiteProps> = ({ t, m, s }) => {
  const hov = s?.hover ?? 0;
  const img = reveal(t, 0, 1.6);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.ui, color: C.white }}>
        <div style={{ position: "relative", height: 760 }}>
          <Photo src="forja/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="55% 30%" filter="grayscale(1) contrast(1.15)" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,8,8,0.6) 0%, rgba(8,8,8,0) 30%, rgba(8,8,8,0.35) 55%, #080808 100%)" }} />
          <div style={{ position: "absolute", top: 54, left: 0, right: 0, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
            <Logo m />
            <Menu color={C.white} />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 34 }}>
            <div style={{ fontFamily: F.anton, fontSize: 84, lineHeight: 0.9, textTransform: "uppercase" }}>
              <MaskLine t={t} d={0.15}>Forja</MaskLine>
              <MaskLine t={t} d={0.23}>
                <span style={{ WebkitTextStroke: "2px #fff", color: "transparent" }}>tu</span>
              </MaskLine>
              <MaskLine t={t} d={0.31}>
                <span style={{ color: C.red }}>carácter.</span>
              </MaskLine>
            </div>
            <Rise t={t} d={0.5} style={{ marginTop: 20 }}>
              <div style={{ background: C.red, padding: "17px 0", textAlign: "center", fontFamily: F.barlow, fontWeight: 700, fontSize: 18, letterSpacing: "0.1em" }}>PRIMERA CLASE GRATIS</div>
            </Rise>
          </div>
        </div>
        <div style={{ padding: "20px 22px 40px" }}>
          <div style={{ fontFamily: F.anton, fontSize: 40, textTransform: "uppercase" }}>Tarifas</div>
          {[
            ["Básico", "39", "2 clases / semana"],
            ["Ilimitado", "59", "Todas las clases"],
          ].map(([n, pr, d], i) => (
            <div key={n} style={{ marginTop: 12, padding: "18px 18px", background: i ? C.red : C.panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: F.barlow, fontWeight: 700, fontSize: 22, letterSpacing: "0.06em", textTransform: "uppercase" }}>{n}</div>
                <div style={{ fontSize: 13, opacity: 0.75 }}>{d}</div>
              </div>
              <div style={{ fontFamily: F.anton, fontSize: 40 }}>
                {pr}€<span style={{ fontFamily: F.barlow, fontSize: 15 }}>/MES</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.ui, color: C.white }}>
      <div style={{ position: "relative", height: 900, overflow: "hidden" }}>
        <Photo src="forja/hero" style={{ position: "absolute", left: 330, right: 0, top: 0, bottom: 0 }} zoom={img.scale} pos="50% 30%" filter="grayscale(1) contrast(1.15)" />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #080808 22%, rgba(8,8,8,0.6) 42%, rgba(8,8,8,0) 65%), linear-gradient(0deg, #080808 0%, rgba(8,8,8,0) 30%), linear-gradient(270deg, rgba(8,8,8,0.85) 0%, rgba(8,8,8,0) 22%)" }} />
        <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 100, display: "flex", alignItems: "center", padding: "0 72px" }}>
            <Logo />
            <div style={{ display: "flex", gap: 40, marginLeft: "auto", fontFamily: F.barlow, fontWeight: 600, fontSize: 18, letterSpacing: "0.12em" }}>
              {["CLASES", "HORARIOS", "TARIFAS", "ENTRENADORES"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div style={{ marginLeft: 44, padding: "14px 22px", background: C.red, fontFamily: F.barlow, fontWeight: 700, fontSize: 18, letterSpacing: "0.1em" }}>PRIMERA CLASE GRATIS</div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 72, top: 165 }}>
          <div style={{ fontFamily: F.anton, fontSize: 196, lineHeight: 0.86, textTransform: "uppercase", letterSpacing: "0.005em" }}>
            <MaskLine t={t} d={0.1} dur={0.8}>Forja</MaskLine>
            <MaskLine t={t} d={0.18} dur={0.8}>
              <span style={{ WebkitTextStroke: "3px #fff", color: "transparent" }}>tu</span>
            </MaskLine>
            <MaskLine t={t} d={0.26} dur={0.8}>
              <span style={{ color: C.red }}>carácter.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.45}>
            <div style={{ fontSize: 19, lineHeight: 1.6, color: "rgba(255,255,255,0.7)", maxWidth: 500, marginTop: 28 }}>
              Boxeo para todos los niveles. Técnica, cardio y comunidad en el club más exigente de Valencia.
            </div>
          </Rise>
          <Rise t={t} d={0.55} style={{ display: "flex", gap: 14, marginTop: 34 }}>
            <div style={{ padding: "19px 30px", background: C.red, fontFamily: F.barlow, fontWeight: 700, fontSize: 20, letterSpacing: "0.1em", display: "flex", gap: 10, alignItems: "center" }}>
              EMPIEZA HOY <Arrow color="#fff" />
            </div>
            <div style={{ padding: "19px 30px", border: "1px solid rgba(255,255,255,0.25)", fontFamily: F.barlow, fontWeight: 600, fontSize: 20, letterSpacing: "0.1em" }}>VER HORARIOS</div>
          </Rise>
        </div>
        <Rise t={t} d={0.7} style={{ position: "absolute", right: 72, bottom: 60, display: "flex", flexDirection: "column", gap: 26, alignItems: "flex-end" }}>
          {[
            ["+600", "SOCIOS ACTIVOS"],
            ["6:30–22:00", "DE LUNES A SÁBADO"],
            ["4", "ENTRENADORES PRO"],
          ].map(([a, b]) => (
            <div key={b} style={{ textAlign: "right" }}>
              <div style={{ fontFamily: F.anton, fontSize: 48, lineHeight: 1 }}>{a}</div>
              <div style={{ fontFamily: F.barlow, fontWeight: 600, fontSize: 15, letterSpacing: "0.2em", color: C.gray, marginTop: 4 }}>{b}</div>
            </div>
          ))}
        </Rise>
      </div>
      <div style={{ padding: "110px 72px 80px", display: "flex", gap: 70 }}>
        <div style={{ width: 420 }}>
          <div style={{ fontFamily: F.barlow, fontWeight: 700, fontSize: 16, letterSpacing: "0.24em", color: C.red }}>HORARIOS</div>
          <div style={{ fontFamily: F.anton, fontSize: 92, lineHeight: 0.9, textTransform: "uppercase", marginTop: 16 }}>
            Sin excusas.
            <br />
            <span style={{ color: C.red }}>Sin horarios imposibles.</span>
          </div>
        </div>
        <div style={{ flex: 1 }}>
          {schedule.map(([h, n, who, slot]) => (
            <div key={h} style={{ display: "flex", alignItems: "center", padding: "22px 0", borderTop: `1px solid ${C.line}` }}>
              <div style={{ fontFamily: F.anton, fontSize: 34, width: 140 }}>{h}</div>
              <div style={{ flex: 1, fontFamily: F.barlow, fontWeight: 700, fontSize: 28, textTransform: "uppercase", letterSpacing: "0.03em" }}>{n}</div>
              <div style={{ width: 140, fontSize: 16, color: C.gray }}>con {who}</div>
              <div style={{ fontFamily: F.barlow, fontWeight: 600, fontSize: 14, letterSpacing: "0.18em", padding: "8px 12px", border: `1px solid ${C.line}` }}>{slot}</div>
            </div>
          ))}
        </div>
      </div>
      <div data-k="pricing" style={{ display: "flex", gap: 20, padding: "20px 72px 110px" }}>
        {[
          ["Básico", "39", ["2 clases por semana", "Acceso a sala", "App de reservas"]],
          ["Ilimitado", "59", ["Todas las clases", "Sparring guiado", "Plan de nutrición"]],
          ["Personal", "25", ["Sesión 1 a 1", "Plan a medida", "Seguimiento semanal"]],
        ].map(([n, pr, items], i) => (
          <div
            key={n as string}
            data-k={`price${i}`}
            style={{
              flex: 1,
              padding: 36,
              background: i === 1 ? C.red : C.panel,
              position: "relative",
              transform: i === 1 ? `translateY(${-18 * hov}px) scale(${1 + 0.04 * hov})` : undefined,
              boxShadow: i === 1 ? `0 ${30 * hov}px ${80 * hov}px -10px rgba(242,32,26,${0.55 * hov})` : undefined,
              zIndex: i === 1 ? 2 : 1,
            }}
          >
            {i === 1 && <div style={{ position: "absolute", right: 24, top: 24, fontFamily: F.barlow, fontWeight: 700, fontSize: 13, letterSpacing: "0.2em", background: "#000", padding: "6px 10px" }}>MÁS ELEGIDO</div>}
            <div style={{ fontFamily: F.barlow, fontWeight: 700, fontSize: 26, letterSpacing: "0.1em", textTransform: "uppercase" }}>{n}</div>
            <div style={{ fontFamily: F.anton, fontSize: 84, lineHeight: 1, marginTop: 16 }}>
              {pr}€<span style={{ fontFamily: F.barlow, fontSize: 20, fontWeight: 600 }}>{i === 2 ? "/SESIÓN" : "/MES"}</span>
            </div>
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12 }}>
              {(items as string[]).map((x) => (
                <div key={x} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 16, opacity: 0.9 }}>
                  <Check size={16} color="#fff" /> {x}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
