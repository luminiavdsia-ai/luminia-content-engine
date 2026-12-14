import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, Star, reveal } from "./kit";

// Navaja · Barber Club (Madrid, Malasaña) — black, bone, brass.
const C = {
  bg: "#0D0C0B",
  panel: "#161412",
  bone: "#EEE6D8",
  brass: "#C9A35B",
  muted: "#8C857A",
  line: "rgba(238,230,216,0.12)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ lineHeight: 1, color: C.bone }}>
    <div style={{ fontFamily: F.dmSerif, fontSize: m ? 24 : 30, letterSpacing: "0.16em" }}>NAVAJA</div>
    <div style={{ fontFamily: F.mono, fontSize: m ? 8 : 9.5, letterSpacing: "0.2em", color: C.brass, marginTop: 5 }}>BARBER CLUB — EST. 2014</div>
  </div>
);

const prices = [
  ["Corte clásico", "Tijera y máquina · 30 min", "18"],
  ["Skin fade", "Degradado a piel · 40 min", "20"],
  ["Arreglo de barba", "Perfilado y toalla caliente · 20 min", "12"],
  ["Afeitado a navaja", "Ritual clásico · 30 min", "20"],
  ["Corte + barba", "El combo de la casa · 50 min", "27"],
  ["Ritual Navaja", "Corte, barba y masaje · 70 min", "39"],
];

const PriceRow: React.FC<{ n: string; d: string; pr: string; m?: boolean; hl?: number }> = ({ n, d, pr, m, hl = 0 }) => (
  <div style={{ padding: m ? "15px 0" : "22px 0", borderTop: `1px solid ${C.line}`, background: `rgba(201,163,91,${0.08 * hl})` }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
      <div style={{ fontFamily: F.dmSerif, fontSize: m ? 22 : 30, color: C.bone }}>{n}</div>
      <div style={{ flex: 1, borderBottom: `1px dotted rgba(238,230,216,0.3)`, transform: "translateY(-6px)" }} />
      <div style={{ fontFamily: F.dmSerif, fontSize: m ? 22 : 30, color: C.brass }}>{pr} €</div>
    </div>
    <div style={{ fontFamily: F.tight, fontSize: m ? 12.5 : 15, color: C.muted, marginTop: 4 }}>{d}</div>
  </div>
);

export const Navaja: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 1.8);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.tight, color: C.bone, paddingTop: 54 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
          <Logo m />
          <Menu color={C.bone} />
        </div>
        <div style={{ position: "relative", height: 430 }}>
          <Photo src="navaja/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="58% 40%" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(13,12,11,0) 40%, #0D0C0B 100%)" }} />
        </div>
        <div style={{ padding: "0 22px", marginTop: -70, position: "relative" }}>
          <div style={{ fontFamily: F.dmSerif, fontSize: 60, lineHeight: 0.92 }}>
            <MaskLine t={t} d={0.2}>El arte del</MaskLine>
            <MaskLine t={t} d={0.3}>
              <i style={{ color: C.brass }}>buen corte.</i>
            </MaskLine>
          </div>
          <Rise t={t} d={0.45}>
            <div style={{ fontSize: 15.5, color: C.muted, marginTop: 14, lineHeight: 1.55 }}>Barbería clásica en Malasaña. Tijera, navaja y toalla caliente.</div>
          </Rise>
          <Rise t={t} d={0.55} style={{ marginTop: 20 }}>
            <div style={{ background: C.brass, color: C.bg, padding: "17px 0", textAlign: "center", fontWeight: 600, fontSize: 15, display: "flex", justifyContent: "center", gap: 10, alignItems: "center" }}>
              Reservar silla <Arrow color={C.bg} />
            </div>
          </Rise>
        </div>
        <div style={{ padding: "34px 22px 40px" }}>
          <div style={{ fontFamily: F.mono, fontSize: 11, letterSpacing: "0.2em", color: C.brass, marginBottom: 10 }}>SERVICIOS Y PRECIOS</div>
          {prices.slice(0, 5).map(([n, d, pr]) => (
            <PriceRow key={n} m n={n} d={d} pr={pr} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.tight, color: C.bone }}>
      <NavajaHero t={t} />
      <div style={{ background: C.brass, color: C.bg, height: 62, display: "flex", alignItems: "center", overflow: "hidden", whiteSpace: "nowrap", fontFamily: F.mono, fontSize: 16, letterSpacing: "0.16em", fontWeight: 700 }}>
        <div style={{ transform: `translateX(${-(t * 60) % 700}px)` }}>
          {Array.from({ length: 6 })
            .map(() => "CORTE CLÁSICO ✦ SKIN FADE ✦ ARREGLO DE BARBA ✦ AFEITADO A NAVAJA ✦ ")
            .join("")}
        </div>
      </div>
      <div style={{ display: "flex", padding: "110px 72px", gap: 80 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: F.mono, fontSize: 13, letterSpacing: "0.22em", color: C.brass }}>SERVICIOS Y PRECIOS</div>
          <div style={{ fontFamily: F.dmSerif, fontSize: 76, lineHeight: 0.95, marginTop: 18, marginBottom: 40 }}>
            Precios claros. <i style={{ color: C.brass }}>Cortes impecables.</i>
          </div>
          {prices.map(([n, d, pr], i) => (
            <PriceRow key={n} n={n} d={d} pr={pr} hl={i === 4 ? 1 : 0} />
          ))}
        </div>
        <div style={{ width: 500, position: "relative" }}>
          <Photo src="navaja/hero" style={{ position: "absolute", inset: 0 }} pos="62% 50%" filter="brightness(1.25)" />
          <div style={{ position: "absolute", left: -40, bottom: 50, background: C.panel, border: `1px solid ${C.line}`, padding: "22px 26px", width: 300 }}>
            <div style={{ fontFamily: F.mono, fontSize: 11, letterSpacing: "0.2em", color: C.brass }}>PRÓXIMO HUECO</div>
            <div style={{ fontFamily: F.dmSerif, fontSize: 34, marginTop: 8 }}>Hoy, 17:30</div>
            <div style={{ fontSize: 14, color: C.muted, marginTop: 4 }}>con Álex · Corte + barba</div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 24, padding: "0 72px 110px" }}>
        {[
          ["navaja/cut", "Álex", "Fundador · Fades"],
          ["navaja/comb", "Rubén", "Tijera clásica"],
          ["navaja/tools", "Marco", "Barbas y navaja"],
        ].map(([src, n, d]) => (
          <div key={n} style={{ flex: 1 }}>
            <Photo src={src} style={{ height: 460 }} filter="grayscale(0.25) contrast(1.05)" />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, alignItems: "baseline" }}>
              <div style={{ fontFamily: F.dmSerif, fontSize: 32 }}>{n}</div>
              <div style={{ fontSize: 14, color: C.muted }}>{d}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Desktop hero (1440×900). `layer` 0 = everything; 1 grid/background, 2 photography, 3 typography, 4 interface. */
export const NavajaHero: React.FC<{ t: number; layer?: number }> = ({ t, layer = 0 }) => {
  const img = reveal(t, 0, 1.8);
  const show = (k: number) => (layer === 0 || layer === k ? 1 : 0);
  return (
  <div style={{ position: "relative", height: 900, width: 1440, background: show(1) ? C.bg : "transparent", fontFamily: F.tight, color: C.bone }}>
    {layer === 1 && <Grid />}
      {show(2) && <Photo src="navaja/shop" style={{ position: "absolute", left: 380, right: 0, top: 0, bottom: 0 }} zoom={img.scale} pos="50% 45%" filter="brightness(1.05)" />}
      {show(2) && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0D0C0B 27%, rgba(13,12,11,0.8) 40%, rgba(13,12,11,0.1) 62%, rgba(13,12,11,0) 75%), linear-gradient(0deg, #0D0C0B 0%, rgba(13,12,11,0) 25%), linear-gradient(180deg, rgba(13,12,11,0.7) 0%, rgba(13,12,11,0) 18%)" }} />}
      <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
        <div style={{ height: 100, display: "flex", alignItems: "center", padding: "0 72px" }}>
          <div style={{ opacity: show(3) }}><Logo /></div>
          <div style={{ opacity: show(3), display: "flex", gap: 40, marginLeft: "auto", fontSize: 15, fontWeight: 500, color: "rgba(238,230,216,0.8)" }}>
            {["Servicios", "Barberos", "Productos", "Club Navaja"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <div style={{ opacity: show(4), marginLeft: 46, padding: "15px 24px", background: C.brass, color: C.bg, fontSize: 15, fontWeight: 600 }}>Reservar silla</div>
        </div>
      </Rise>
      <div style={{ position: "absolute", left: 72, top: 230 }}>
        <Rise t={t} d={0.2} style={{ opacity: show(3) }}>
          <div style={{ fontFamily: F.mono, fontSize: 13, letterSpacing: "0.22em", color: C.brass }}>— C/ DEL PEZ 24 · MALASAÑA</div>
        </Rise>
        <div style={{ opacity: show(3), fontFamily: F.dmSerif, fontSize: 158, lineHeight: 0.9, letterSpacing: "-0.01em", marginTop: 26 }}>
          <MaskLine t={t} d={0.25}>El arte del</MaskLine>
          <MaskLine t={t} d={0.37}>
            <i style={{ color: C.brass }}>buen corte.</i>
          </MaskLine>
        </div>
        <Rise t={t} d={0.55} style={{ opacity: show(3) }}>
          <div style={{ fontSize: 20, lineHeight: 1.6, color: C.muted, maxWidth: 520, marginTop: 30 }}>
            Barbería clásica en Malasaña. Cortes a tijera, afeitado a navaja y toalla caliente. Sin prisas.
          </div>
        </Rise>
        <Rise t={t} d={0.65} style={{ display: "flex", gap: 14, marginTop: 38, opacity: show(4) }}>
          <div style={{ padding: "19px 30px", background: C.brass, color: C.bg, fontWeight: 600, fontSize: 17, display: "flex", gap: 12, alignItems: "center" }}>
            Reservar ahora <Arrow color={C.bg} />
          </div>
          <div style={{ padding: "19px 30px", border: `1px solid rgba(238,230,216,0.25)`, fontWeight: 500, fontSize: 17 }}>Ver precios</div>
        </Rise>
      </div>
      <Rise t={t} d={0.8} style={{ position: "absolute", left: 72, bottom: 60, display: "flex", gap: 56, opacity: show(3) }}>
        {[
          ["4,9", "valoración en Google"],
          ["15.000+", "cortes al año"],
          ["0 min", "de espera con cita"],
        ].map(([a, b]) => (
          <div key={a}>
            <div style={{ fontFamily: F.dmSerif, fontSize: 40, display: "flex", alignItems: "center", gap: 8 }}>
              {a} {a === "4,9" && <Star size={20} color={C.brass} />}
            </div>
            <div style={{ fontSize: 14, color: C.muted, marginTop: 2 }}>{b}</div>
          </div>
        ))}
      </Rise>
    </div>
  );
};

/** 12-column layout grid used in the exploded view. */
const Grid: React.FC = () => (
  <div style={{ position: "absolute", inset: 0 }}>
    <div style={{ position: "absolute", left: 72, right: 72, top: 0, bottom: 0, display: "flex", gap: 24 }}>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} style={{ flex: 1, background: "rgba(201,163,91,0.07)", borderLeft: "1px solid rgba(201,163,91,0.35)", borderRight: "1px solid rgba(201,163,91,0.35)" }} />
      ))}
    </div>
    {Array.from({ length: 11 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 100 + i * 72, height: 1, background: "rgba(201,163,91,0.18)" }} />
    ))}
    <div style={{ position: "absolute", left: 72, top: 30, fontFamily: F.mono, fontSize: 18, color: "rgba(201,163,91,0.9)", letterSpacing: "0.15em" }}>12 COL · 24 GUTTER · 72 MARGIN</div>
  </div>
);
