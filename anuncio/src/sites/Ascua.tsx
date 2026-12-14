import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Ascua · Asador a la brasa (Bilbao) — charcoal, ember, gold, cream.
const C = {
  bg: "#0F0B09",
  panel: "#19120F",
  cream: "#F3E9DB",
  ember: "#E4572E",
  gold: "#D4A15A",
  smoke: "#8F8377",
  line: "rgba(243,233,219,0.12)",
};

const Logo: React.FC<{ m?: boolean }> = ({ m }) => (
  <div style={{ lineHeight: 1, color: C.cream, textAlign: "center" }}>
    <div style={{ fontFamily: F.bodoni, fontStyle: "italic", fontSize: m ? 30 : 38, letterSpacing: "-0.01em" }}>Ascua</div>
    <div style={{ fontFamily: F.tight, fontSize: m ? 8 : 9.5, letterSpacing: "0.44em", marginTop: 4, color: C.gold, fontWeight: 600 }}>ASADOR · BILBAO</div>
  </div>
);

const menu = [
  ["Chuletón de vaca vieja", "Madurado 45 días · 1 kg aprox.", "68"],
  ["Txuleta de buey", "Brasa de encina · para compartir", "74"],
  ["Pimientos de Gernika", "Sal en escamas y aceite de oliva", "9"],
  ["Rodaballo salvaje", "A la parrilla con refrito de ajos", "32"],
  ["Tarta de queso", "Horneada al momento", "8"],
];

export const Ascua: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 2);
  const flicker = 0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 3.7);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bg, fontFamily: F.tight, color: C.cream }}>
        <div style={{ position: "relative", height: 720 }}>
          <Photo src="ascua/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="42% 50%" filter={`brightness(${flicker})`} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(15,11,9,0.75) 0%, rgba(15,11,9,0.1) 30%, rgba(15,11,9,0.3) 60%, #0F0B09 100%)" }} />
          <div style={{ position: "absolute", top: 54, left: 0, right: 0, height: 70, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
            <Logo m />
            <Menu color={C.cream} />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 30, textAlign: "center" }}>
            <div style={{ fontFamily: F.bodoni, fontSize: 56, lineHeight: 0.98, letterSpacing: "-0.02em" }}>
              <MaskLine t={t} d={0.2}>Fuego lento.</MaskLine>
              <MaskLine t={t} d={0.3}>
                <i style={{ color: C.gold }}>Sabor eterno.</i>
              </MaskLine>
            </div>
            <Rise t={t} d={0.5}>
              <div style={{ fontSize: 15, color: "rgba(243,233,219,0.75)", marginTop: 14 }}>Brasa de encina desde 1987.</div>
            </Rise>
            <Rise t={t} d={0.6} style={{ marginTop: 20 }}>
              <div style={{ background: C.ember, padding: "17px 0", fontWeight: 600, fontSize: 15, letterSpacing: "0.04em" }}>Reservar mesa</div>
            </Rise>
          </div>
        </div>
        <div style={{ padding: "26px 22px 40px" }}>
          <div style={{ fontFamily: F.bodoni, fontStyle: "italic", fontSize: 34, textAlign: "center", color: C.gold }}>De la brasa</div>
          {menu.slice(0, 4).map(([n, d, pr]) => (
            <div key={n} style={{ padding: "16px 0", borderTop: `1px solid ${C.line}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontFamily: F.bodoni, fontSize: 21 }}>{n}</div>
                <div style={{ fontFamily: F.bodoni, fontSize: 21, color: C.gold }}>{pr} €</div>
              </div>
              <div style={{ fontSize: 12.5, color: C.smoke, marginTop: 4 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bg, fontFamily: F.tight, color: C.cream }}>
      <div style={{ position: "relative", height: 900, overflow: "hidden" }}>
        <Photo src="ascua/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="50% 55%" filter={`brightness(${flicker})`} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 60%, rgba(15,11,9,0.15) 0%, rgba(15,11,9,0.75) 75%), linear-gradient(180deg, rgba(15,11,9,0.7) 0%, rgba(15,11,9,0) 25%)" }} />
        <Rise t={t} d={0.05} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 72px" }}>
            <div style={{ display: "flex", gap: 38, fontSize: 14, letterSpacing: "0.16em", fontWeight: 500, width: 420 }}>
              {["CARTA", "BODEGA", "EVENTOS"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <Logo />
            <div style={{ display: "flex", gap: 30, alignItems: "center", justifyContent: "flex-end", width: 420, fontSize: 14, letterSpacing: "0.16em", fontWeight: 500 }}>
              <span>944 15 30 87</span>
              <div style={{ padding: "14px 24px", background: C.ember, letterSpacing: "0.1em" }}>RESERVAR MESA</div>
            </div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 0, right: 0, top: 255, textAlign: "center" }}>
          <Rise t={t} d={0.2}>
            <div style={{ fontSize: 14, letterSpacing: "0.42em", color: C.gold, fontWeight: 600 }}>BRASA DE ENCINA · DESDE 1987</div>
          </Rise>
          <div style={{ fontFamily: F.bodoni, fontSize: 150, lineHeight: 0.95, letterSpacing: "-0.03em", marginTop: 28 }}>
            <MaskLine t={t} d={0.25}>Fuego lento.</MaskLine>
            <MaskLine t={t} d={0.37}>
              <i data-k="l2" style={{ color: C.gold }}>Sabor eterno.</i>
            </MaskLine>
          </div>
        </div>
        <Rise t={t} d={0.7} style={{ position: "absolute", left: "50%", bottom: 70, transform: "translateX(-50%)" }}>
          <div style={{ width: 980, height: 96, display: "flex", alignItems: "center", background: "rgba(25,18,15,0.6)", backdropFilter: "blur(20px)", border: `1px solid ${C.line}` }}>
            {[
              ["FECHA", "Sábado, 18 oct"],
              ["HORA", "21:30"],
              ["PERSONAS", "4 comensales"],
            ].map(([a, b]) => (
              <div key={a} style={{ flex: 1, padding: "0 30px", borderRight: `1px solid ${C.line}` }}>
                <div style={{ fontSize: 11.5, letterSpacing: "0.3em", color: C.gold, fontWeight: 600 }}>{a}</div>
                <div style={{ fontFamily: F.bodoni, fontSize: 26, marginTop: 4 }}>{b}</div>
              </div>
            ))}
            <div style={{ height: "100%", padding: "0 38px", background: C.ember, display: "flex", alignItems: "center", gap: 10, fontSize: 15, letterSpacing: "0.12em", fontWeight: 600 }}>
              BUSCAR MESA <Arrow color="#fff" size={15} />
            </div>
          </div>
        </Rise>
      </div>
      <div style={{ display: "flex", padding: "120px 72px 100px", gap: 80 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, letterSpacing: "0.42em", color: C.gold, fontWeight: 600 }}>LA CARTA</div>
          <div style={{ fontFamily: F.bodoni, fontSize: 84, lineHeight: 0.95, letterSpacing: "-0.03em", marginTop: 18, marginBottom: 44 }}>
            De la <i style={{ color: C.gold }}>brasa</i> a tu mesa.
          </div>
          {menu.map(([n, d, pr]) => (
            <div key={n} style={{ padding: "24px 0", borderTop: `1px solid ${C.line}`, display: "flex", alignItems: "baseline" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: F.bodoni, fontSize: 32 }}>{n}</div>
                <div style={{ fontSize: 15, color: C.smoke, marginTop: 6 }}>{d}</div>
              </div>
              <div style={{ fontFamily: F.bodoni, fontSize: 32, color: C.gold }}>{pr} €</div>
            </div>
          ))}
        </div>
        <div style={{ width: 520, display: "flex", flexDirection: "column", gap: 20 }}>
          <Photo src="ascua/plate" style={{ height: 420 }} />
          <Photo src="ascua/ribs" style={{ height: 300 }} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 20, padding: "0 72px 110px" }}>
        <Photo src="ascua/dining" style={{ flex: 1.3, height: 460 }} />
        <Photo src="ascua/room" style={{ flex: 1, height: 460 }} />
      </div>
    </div>
  );
};
