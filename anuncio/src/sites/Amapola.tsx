import React from "react";
import { F } from "../lib/fonts";
import { E, p } from "../lib/motion";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Amapola · Floristería (Granada) — cream, blush, wine, sage.
const C = {
  bg: "#FBF6F1",
  blush: "#F3DCD5",
  wine: "#6B1F35",
  sage: "#8DA48B",
  ink: "#2B1E1E",
  line: "rgba(43,30,30,0.12)",
};

const Poppy: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="20" cy="11" rx="7.5" ry="10" fill="#D7263D" opacity="0.92" transform={`rotate(${a} 20 20)`} />
    ))}
    <circle cx="20" cy="20" r="5" fill="#2B1E1E" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <circle key={a} cx="20" cy="13.5" r="1" fill="#2B1E1E" transform={`rotate(${a} 20 20)`} />
    ))}
  </svg>
);

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <Poppy size={m ? 28 : 34} />
    <div style={{ lineHeight: 1 }}>
      <div style={{ fontFamily: F.prata, fontSize: m ? 22 : 27, letterSpacing: "0.14em", color: C.ink }}>AMAPOLA</div>
      <div style={{ fontFamily: F.mulish, fontSize: m ? 9.5 : 11, letterSpacing: "0.32em", color: C.wine, marginTop: 4, fontWeight: 700 }}>FLORISTERÍA · GRANADA</div>
    </div>
  </div>
);

const PRODUCTS = [
  ["amapola/roses", "Ramo Aurora", "Rosas y lisianthus", "39 €"],
  ["amapola/lace", "Ramo Novia", "Peonías y rosas de jardín", "58 €"],
  ["amapola/wild", "Ramo Campo", "Flor silvestre de temporada", "32 €"],
  ["amapola/beige", "Ramo Arena", "Rosas café y eucalipto", "45 €"],
];

const Product: React.FC<{ src: string; n: string; d: string; pr: string; m?: boolean; added?: number }> = ({ src, n, d, pr, m, added = 0 }) => (
  <div style={{ background: "#fff", borderRadius: m ? 18 : 22, overflow: "hidden", boxShadow: "0 0 0 1px rgba(43,30,30,0.05)" }}>
    <Photo src={src} style={{ height: m ? 190 : 300 }} />
    <div style={{ padding: m ? "12px 14px 14px" : "18px 20px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: F.prata, fontSize: m ? 18 : 24, color: C.ink }}>{n}</div>
        <div style={{ fontFamily: F.prata, fontSize: m ? 16 : 20, color: C.wine, whiteSpace: "nowrap" }}>{pr}</div>
      </div>
      <div style={{ fontFamily: F.mulish, fontSize: m ? 12 : 14.5, opacity: 0.6, marginTop: 4 }}>{d}</div>
      {!m && (
        <div
          style={{
            marginTop: 16,
            height: 46,
            borderRadius: 99,
            border: `1px solid ${added > 0.5 ? C.wine : C.line}`,
            background: added > 0.5 ? C.wine : "transparent",
            color: added > 0.5 ? "#fff" : C.ink,
            display: "grid",
            placeItems: "center",
            fontFamily: F.mulish,
            fontWeight: 700,
            fontSize: 14.5,
            transform: `scale(${1 - 0.05 * Math.sin(added * Math.PI)})`,
          }}
        >
          {added > 0.5 ? "Añadido ✓" : "Añadir al carrito"}
        </div>
      )}
    </div>
  </div>
);

export const Amapola: React.FC<SiteProps> = ({ t, m, s }) => {
  const img = reveal(t, 0.1, 1.6);
  const sway = Math.sin(t * 1.1) * 1.5;
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.mulish, color: C.ink, paddingTop: 54 }}>
        <div style={{ height: 34, background: C.wine, color: "#fff", display: "grid", placeItems: "center", fontSize: 11.5, fontWeight: 600 }}>Entrega hoy si pides antes de las 14:00</div>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.ink} />
        </div>
        <div style={{ position: "relative", height: 330, margin: "0 22px" }}>
          <Photo src="amapola/hero" style={{ position: "absolute", inset: 0, borderRadius: "160px 160px 20px 20px", opacity: img.k }} zoom={img.scale} />
        </div>
        <div style={{ padding: "22px 22px 0" }}>
          <div style={{ fontFamily: F.prata, fontSize: 44, lineHeight: 1.04, letterSpacing: "-0.01em" }}>
            <MaskLine t={t} d={0.2}>Flores que dicen</MaskLine>
            <MaskLine t={t} d={0.3}>
              <span style={{ color: C.wine }}>lo que sientes.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.45} style={{ marginTop: 18 }}>
            <div style={{ background: C.wine, color: "#fff", borderRadius: 99, padding: "16px 0", textAlign: "center", fontWeight: 700, fontSize: 15 }}>Comprar ramos</div>
          </Rise>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "26px 22px 40px" }}>
          {PRODUCTS.map(([src, n, d, pr]) => (
            <Product key={n} m src={src} n={n} d={d} pr={pr} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.mulish, color: C.ink }}>
      <div style={{ height: 40, background: C.wine, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontSize: 14, fontWeight: 600, letterSpacing: "0.02em" }}>
        Entrega en el día en Granada · Pide antes de las 14:00 <span style={{ opacity: 0.6 }}>|</span> Tarjeta dedicada gratis
      </div>
      <Rise t={t} d={0} y={-10} dur={0.8}>
        <div style={{ height: 96, display: "flex", alignItems: "center", padding: "0 72px", borderBottom: `1px solid ${C.line}` }}>
          <Logo />
          <div style={{ display: "flex", gap: 38, marginLeft: "auto", fontSize: 15, fontWeight: 600, letterSpacing: "0.04em" }}>
            {["Ramos", "Bodas", "Plantas", "Suscripción", "Talleres"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div style={{ marginLeft: 40, position: "relative", width: 46, height: 46, borderRadius: 99, border: `1px solid ${C.line}`, display: "grid", placeItems: "center" }}>
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M5 8h14l-1.4 11H6.4z M9 8V6a3 3 0 0 1 6 0v2" stroke={C.ink} strokeWidth="1.7" fill="none" strokeLinejoin="round" />
            </svg>
            <div style={{ position: "absolute", right: -4, top: -4, width: 20, height: 20, borderRadius: 99, background: C.wine, color: "#fff", fontSize: 11, fontWeight: 800, display: "grid", placeItems: "center", transform: `scale(${1 + 0.3 * Math.sin(Math.min(1, s?.add ?? 0) * Math.PI)})` }}>
              {(s?.add ?? 0) > 0.5 ? 2 : 1}
            </div>
          </div>
        </div>
      </Rise>
      <div style={{ display: "flex", padding: "50px 72px 0", gap: 60, height: 760, boxSizing: "border-box" }}>
        <div style={{ width: 600, paddingTop: 60 }}>
          <Rise t={t} d={0.1}>
            <div style={{ fontSize: 13.5, letterSpacing: "0.3em", fontWeight: 700, color: C.sage }}>FLORISTERÍA DE AUTOR DESDE 1998</div>
          </Rise>
          <div style={{ fontFamily: F.prata, fontSize: 96, lineHeight: 1.0, letterSpacing: "-0.015em", marginTop: 26 }}>
            <MaskLine t={t} d={0.15}>Flores que</MaskLine>
            <MaskLine t={t} d={0.25}>dicen lo que</MaskLine>
            <MaskLine t={t} d={0.35}>
              <span style={{ color: C.wine }}>sientes.</span>
            </MaskLine>
          </div>
          <Rise t={t} d={0.5}>
            <div style={{ fontSize: 19, lineHeight: 1.65, opacity: 0.7, marginTop: 28, maxWidth: 470 }}>Ramos hechos a mano cada mañana con flor fresca de temporada. Para regalar, celebrar o simplemente porque sí.</div>
          </Rise>
          <Rise t={t} d={0.6} style={{ display: "flex", gap: 14, marginTop: 34 }}>
            <div style={{ padding: "18px 30px", borderRadius: 99, background: C.wine, color: "#fff", fontWeight: 700, fontSize: 16.5, display: "flex", gap: 10, alignItems: "center" }}>
              Comprar ramos <Arrow color="#fff" />
            </div>
            <div style={{ padding: "18px 30px", borderRadius: 99, border: `1px solid ${C.line}`, fontWeight: 700, fontSize: 16.5 }}>Flores para bodas</div>
          </Rise>
        </div>
        <div style={{ flex: 1, position: "relative" }}>
          <Photo src="amapola/hero" style={{ position: "absolute", left: 40, right: 0, top: 0, height: 600, borderRadius: "300px 300px 28px 28px", opacity: img.k }} zoom={img.scale} />
          <Rise t={t} d={0.8} style={{ position: "absolute", left: -30, bottom: 70 }}>
            <div style={{ width: 230, height: 290, borderRadius: 22, overflow: "hidden", border: `8px solid ${C.bg}`, transform: `rotate(${-6 + sway}deg)`, boxShadow: "0 30px 60px -25px rgba(43,30,30,0.45)" }}>
              <Photo src="amapola/bouquet" style={{ width: "100%", height: "100%" }} />
            </div>
          </Rise>
          <Rise t={t} d={1.0} style={{ position: "absolute", right: 20, bottom: 120 }}>
            <div style={{ width: 150, height: 150, borderRadius: 99, background: C.blush, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${10 - sway * 2}deg)`, boxShadow: "0 20px 40px -20px rgba(107,31,53,0.4)" }}>
              <div style={{ fontSize: 11, letterSpacing: "0.2em", fontWeight: 800, color: C.wine }}>RAMO DE LA</div>
              <div style={{ fontFamily: F.prata, fontSize: 26, color: C.wine }}>semana</div>
              <div style={{ fontFamily: F.prata, fontSize: 22, color: C.ink }}>35 €</div>
            </div>
          </Rise>
        </div>
      </div>
      <div style={{ padding: "60px 72px 110px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ fontFamily: F.prata, fontSize: 56, letterSpacing: "-0.01em" }}>
            Los más <span style={{ color: C.wine }}>queridos</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {["Hoy", "Mañana", "Elegir día"].map((x, i) => (
              <div key={x} style={{ padding: "10px 18px", borderRadius: 99, border: `1px solid ${i === 0 ? C.wine : C.line}`, background: i === 0 ? C.wine : "transparent", color: i === 0 ? "#fff" : C.ink, fontWeight: 700, fontSize: 14 }}>
                {x}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22, marginTop: 36 }}>
          {PRODUCTS.map(([src, n, d, pr], i) => (
            <Product key={n} src={src} n={n} d={d} pr={pr} added={i === 1 ? p(s?.add ?? 0, 0, 1, E.linear) : 0} />
          ))}
        </div>
      </div>
    </div>
  );
};
