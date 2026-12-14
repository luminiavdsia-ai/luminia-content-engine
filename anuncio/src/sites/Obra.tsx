import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, Check, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Obra Prima · Reformas integrales (Valencia) — graphite, concrete, safety yellow.
const C = {
  bg: "#111111",
  panel: "#1B1B1B",
  yellow: "#FFC72C",
  text: "#F4F4F2",
  muted: "#9A9A96",
  line: "rgba(255,255,255,0.1)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <div style={{ width: m ? 30 : 36, height: m ? 30 : 36, background: C.yellow, display: "grid", placeItems: "center" }}>
      <svg width={m ? 18 : 22} height={m ? 18 : 22} viewBox="0 0 24 24">
        <path d="M3 21V10l9-7 9 7v11h-6v-7H9v7z" fill={C.bg} />
      </svg>
    </div>
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.oswald, fontWeight: 700, fontSize: m ? 21 : 25, color: C.text, letterSpacing: "0.04em" }}>OBRA PRIMA</div>
      <div style={{ fontFamily: F.archivo, fontSize: m ? 8.5 : 10, color: C.muted, letterSpacing: "0.26em", marginTop: 3 }}>REFORMAS INTEGRALES</div>
    </div>
  </div>
);

/** Before / after slider. split 0..1 = position of the handle from the left. */
export const BeforeAfter: React.FC<{ w: number; h: number; split: number; m?: boolean }> = ({ w, h, split, m }) => {
  const x = w * split;
  return (
    <div style={{ width: w, height: h, position: "relative", overflow: "hidden", borderRadius: m ? 14 : 4 }}>
      <Photo src="obra/hero" style={{ position: "absolute", inset: 0 }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: x, overflow: "hidden" }}>
        <Photo src="obra/frame" style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} filter="grayscale(0.55) contrast(1.05) brightness(0.9)" />
      </div>
      <div style={{ position: "absolute", left: x - 1.5, top: 0, bottom: 0, width: 3, background: C.yellow }} />
      <div style={{ position: "absolute", left: x - (m ? 22 : 28), top: h / 2 - (m ? 22 : 28), width: m ? 44 : 56, height: m ? 44 : 56, borderRadius: 99, background: C.yellow, display: "grid", placeItems: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
        <svg width="26" height="14" viewBox="0 0 26 14">
          <path d="M8 2L3 7l5 5M18 2l5 5-5 5" stroke={C.bg} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 16, top: 16, fontFamily: F.oswald, fontWeight: 600, fontSize: m ? 13 : 16, letterSpacing: "0.12em", background: "rgba(17,17,17,0.75)", padding: "6px 12px", opacity: Math.min(1, split * 4) }}>ANTES</div>
      <div style={{ position: "absolute", right: 16, top: 16, fontFamily: F.oswald, fontWeight: 600, fontSize: m ? 13 : 16, letterSpacing: "0.12em", background: C.yellow, color: C.bg, padding: "6px 12px", opacity: Math.min(1, (1 - split) * 4) }}>DESPUÉS</div>
    </div>
  );
};

export const Obra: React.FC<SiteProps> = ({ t, m, s }) => {
  const img = reveal(t, 0, 1.6);
  const split = s?.split ?? 0.5;
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.archivo, color: C.text, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.text} />
        </div>
        <div style={{ padding: "18px 22px 0", fontFamily: F.oswald, fontWeight: 700, fontSize: 50, lineHeight: 0.96, textTransform: "uppercase", whiteSpace: "nowrap" }}>
          <MaskLine t={t} d={0.1}>Tu casa,</MaskLine>
          <MaskLine t={t} d={0.18}>reformada</MaskLine>
          <MaskLine t={t} d={0.26}>
            <span style={{ color: C.yellow }}>sin sorpresas.</span>
          </MaskLine>
        </div>
        <Rise t={t} d={0.4}>
          <div style={{ padding: "14px 22px 0", fontSize: 15, lineHeight: 1.55, color: C.muted }}>Precio cerrado y plazo garantizado por contrato.</div>
        </Rise>
        <div style={{ padding: "22px 22px 0", opacity: img.k }}>
          <BeforeAfter w={346} h={300} split={split} m />
        </div>
        <Rise t={t} d={0.5} style={{ padding: "20px 22px 0" }}>
          <div style={{ background: C.yellow, color: C.bg, padding: "16px 0", textAlign: "center", fontFamily: F.oswald, fontWeight: 600, fontSize: 18, letterSpacing: "0.06em" }}>PRESUPUESTO GRATIS</div>
        </Rise>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "22px 22px 40px" }}>
          {[
            ["+480", "reformas"],
            ["5 años", "de garantía"],
          ].map(([a, b]) => (
            <div key={a} style={{ background: C.panel, padding: "16px 14px" }}>
              <div style={{ fontFamily: F.oswald, fontWeight: 700, fontSize: 30, color: C.yellow }}>{a}</div>
              <div style={{ fontSize: 12.5, color: C.muted }}>{b}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.archivo, color: C.text }}>
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 96, display: "flex", alignItems: "center", padding: "0 72px", borderBottom: `1px solid ${C.line}` }}>
          <Logo />
          <div style={{ display: "flex", gap: 38, marginLeft: "auto", fontFamily: F.oswald, fontWeight: 500, fontSize: 17, letterSpacing: "0.08em" }}>
            {["COCINAS", "BAÑOS", "VIVIENDAS", "PROYECTOS"].map((x) => (
              <span key={x} style={{ opacity: 0.85 }}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: 40, padding: "14px 22px", background: C.yellow, color: C.bg, fontFamily: F.oswald, fontWeight: 600, fontSize: 16, letterSpacing: "0.08em" }}>PRESUPUESTO GRATIS</div>
        </div>
      </Rise>
      <div style={{ display: "flex", padding: "60px 72px 0", gap: 50, height: 744, boxSizing: "border-box" }}>
        <div style={{ width: 640, paddingTop: 10 }}>
          <Rise t={t} d={0.1}>
            <div style={{ display: "inline-flex", gap: 10, alignItems: "center", fontFamily: F.oswald, fontWeight: 500, fontSize: 15, letterSpacing: "0.2em", color: C.yellow }}>
              <span style={{ width: 28, height: 3, background: C.yellow }} /> VALENCIA · DESDE 2013
            </div>
          </Rise>
          <div style={{ fontFamily: F.oswald, fontWeight: 700, fontSize: 96, lineHeight: 0.95, whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "-0.005em", marginTop: 24 }}>
            <MaskLine t={t} d={0.14} dur={0.8}>Tu casa,</MaskLine>
            <MaskLine t={t} d={0.22} dur={0.8}>reformada</MaskLine>
            <MaskLine t={t} d={0.3} dur={0.8}>
              <span style={{ color: C.yellow }}>sin sorpresas.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.48}>
            <div style={{ fontSize: 19, lineHeight: 1.6, color: C.muted, maxWidth: 500, marginTop: 24 }}>Proyecto, licencias y obra con un solo interlocutor. Precio cerrado y plazo garantizado por contrato.</div>
          </Rise>
          <Rise t={t} d={0.58} style={{ display: "flex", gap: 12, marginTop: 32 }}>
            <div style={{ padding: "18px 28px", background: C.yellow, color: C.bg, fontFamily: F.oswald, fontWeight: 600, fontSize: 19, letterSpacing: "0.06em", display: "flex", gap: 10, alignItems: "center" }}>
              PIDE TU PRESUPUESTO <Arrow color={C.bg} />
            </div>
            <div style={{ padding: "18px 28px", border: "1px solid rgba(255,255,255,0.25)", fontFamily: F.oswald, fontWeight: 500, fontSize: 19, letterSpacing: "0.06em" }}>VER OBRAS</div>
          </Rise>
          <Rise t={t} d={0.72} style={{ display: "flex", gap: 22, marginTop: 40, fontSize: 15, color: C.muted }}>
            {["Precio cerrado", "Garantía 5 años", "Plazos por contrato"].map((x) => (
              <div key={x} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Check size={15} color={C.yellow} /> {x}
              </div>
            ))}
          </Rise>
        </div>
        <div style={{ flex: 1, opacity: img.k }} data-k="obra-ba">
          <BeforeAfter w={678} h={600} split={split} />
        </div>
      </div>
      <div style={{ display: "flex", borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}` }}>
        {[
          ["+480", "reformas entregadas"],
          ["12", "años de experiencia"],
          ["98 %", "clientes que nos recomiendan"],
          ["5 años", "de garantía por escrito"],
        ].map(([a, b], i) => (
          <div key={a} style={{ flex: 1, padding: "34px 0 34px 40px", borderLeft: i ? `1px solid ${C.line}` : undefined }}>
            <div style={{ fontFamily: F.oswald, fontWeight: 700, fontSize: 54, color: C.yellow }}>{a}</div>
            <div style={{ fontSize: 15, color: C.muted, marginTop: 4 }}>{b}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, padding: "70px 72px 100px" }}>
        {[
          ["obra/wood", "Cocinas"],
          ["obra/bath", "Baños"],
          ["obra/marble", "Viviendas"],
          ["obra/roof", "Fachadas y cubiertas"],
        ].map(([src, n]) => (
          <div key={n} style={{ position: "relative", height: 400, overflow: "hidden" }}>
            <Photo src={src} style={{ position: "absolute", inset: 0 }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(17,17,17,0.85) 0%, rgba(17,17,17,0) 55%)" }} />
            <div style={{ position: "absolute", left: 22, bottom: 20, fontFamily: F.oswald, fontWeight: 600, fontSize: 28, textTransform: "uppercase", letterSpacing: "0.02em" }}>{n}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
