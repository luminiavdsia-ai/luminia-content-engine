import React from "react";
import { F } from "../lib/fonts";
import { Photo } from "../ui/Fx";
import { Arrow, MaskLine, Menu, Rise, SiteProps, reveal } from "./kit";

// Raíz · Pilates Studio (Madrid, Chamberí) — bone, sand, clay, cocoa. Editorial.
const C = {
  bone: "#F6F1EA",
  sand: "#EADFD0",
  clay: "#A65C3B",
  cocoa: "#3A2A22",
  olive: "#6F6D50",
  line: "rgba(58,42,34,0.14)",
};

const Logo: React.FC<{ light?: boolean; m?: boolean }> = ({ light, m }) => (
  <div style={{ lineHeight: 1, color: light ? C.bone : C.cocoa }}>
    <div style={{ fontFamily: F.jost, fontWeight: 500, fontSize: m ? 18 : 21, letterSpacing: "0.52em" }}>RAÍZ</div>
    <div style={{ fontFamily: F.jost, fontWeight: 400, fontSize: m ? 8 : 9, letterSpacing: "0.42em", marginTop: 5, opacity: 0.75 }}>PILATES STUDIO</div>
  </div>
);

const classes = [
  ["07:30", "Reformer Flow", "Marta", "Todos los niveles", 2],
  ["09:00", "Reformer Power", "Lucía", "Intermedio", 0],
  ["10:15", "Pilates Suelo", "Carla", "Iniciación", 5],
  ["18:30", "Reformer + Barre", "Marta", "Intermedio", 3],
  ["20:00", "Stretch & Release", "Inés", "Todos los niveles", 6],
] as const;

export const Raiz: React.FC<SiteProps> = ({ t, m }) => {
  const img = reveal(t, 0, 1.8);
  if (m) {
    return (
      <div style={{ width: 390, background: C.bone, fontFamily: F.jost, color: C.cocoa }}>
        <div style={{ position: "relative", height: 760 }}>
          <Photo src="raiz/hero" style={{ position: "absolute", inset: 0 }} zoom={img.scale} pos="62% 50%" />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(40,26,18,0.35) 0%, rgba(40,26,18,0) 25%, rgba(40,26,18,0.15) 50%, rgba(40,26,18,0.78) 100%)" }} />
          <div style={{ position: "absolute", top: 54, left: 0, right: 0, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px" }}>
            <Logo light m />
            <Menu color={C.bone} />
          </div>
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 34, color: C.bone }}>
            <Rise t={t} d={0.2}>
              <div style={{ fontSize: 11, letterSpacing: "0.32em", fontWeight: 500 }}>PILATES REFORMER · CHAMBERÍ</div>
            </Rise>
            <div style={{ fontFamily: F.cormorant, fontWeight: 300, fontSize: 64, lineHeight: 0.9, letterSpacing: "-0.02em", marginTop: 14 }}>
              <MaskLine t={t} d={0.25}>Fuerza que</MaskLine>
              <MaskLine t={t} d={0.35}>
                nace <i>desde</i>
              </MaskLine>
              <MaskLine t={t} d={0.45}>
                <i>dentro.</i>
              </MaskLine>
            </div>
            <Rise t={t} d={0.6} style={{ marginTop: 22 }}>
              <div style={{ background: C.bone, color: C.cocoa, padding: "17px 0", textAlign: "center", fontWeight: 500, fontSize: 14, letterSpacing: "0.2em" }}>RESERVA TU CLASE</div>
            </Rise>
          </div>
        </div>
        <div style={{ padding: "34px 22px 40px" }}>
          <div style={{ fontFamily: F.cormorant, fontSize: 38, fontWeight: 400, letterSpacing: "-0.01em" }}>
            Horario de <i>hoy</i>
          </div>
          <div style={{ marginTop: 16 }}>
            {classes.slice(0, 4).map(([h, n, who, lvl, spots]) => (
              <div key={h} style={{ display: "flex", alignItems: "center", padding: "16px 0", borderTop: `1px solid ${C.line}` }}>
                <div style={{ width: 62, fontSize: 15, fontWeight: 500 }}>{h}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: F.cormorant, fontSize: 23, fontWeight: 500 }}>{n}</div>
                  <div style={{ fontSize: 12, opacity: 0.6 }}>
                    {who} · {lvl}
                  </div>
                </div>
                <div style={{ fontSize: 11, letterSpacing: "0.14em", color: spots ? C.clay : "rgba(58,42,34,0.35)", fontWeight: 500 }}>{spots ? "RESERVAR" : "COMPLETA"}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ width: 1440, background: C.bone, fontFamily: F.jost, color: C.cocoa }}>
      <div style={{ position: "relative", height: 900 }}>
        <Photo src="raiz/hero" style={{ position: "absolute", left: 240, right: -60, top: 0, bottom: 0 }} zoom={img.scale} pos="50% 45%" />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(58,40,30,1) 12%, rgba(58,40,30,0.55) 30%, rgba(40,26,18,0.12) 55%, rgba(40,26,18,0) 70%), linear-gradient(180deg, rgba(40,26,18,0.35) 0%, rgba(40,26,18,0) 22%)" }} />
        <Rise t={t} d={0.1} y={-10} style={{ position: "absolute", top: 0, left: 0, right: 0 }}>
          <div style={{ height: 100, display: "flex", alignItems: "center", padding: "0 72px", color: C.bone }}>
            <Logo light />
            <div style={{ display: "flex", gap: 40, marginLeft: "auto", fontSize: 14, letterSpacing: "0.18em", fontWeight: 400 }}>
              {["CLASES", "HORARIOS", "ESTUDIO", "BONOS", "CONTACTO"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
            <div style={{ marginLeft: 48, padding: "15px 26px", background: C.bone, color: C.cocoa, fontSize: 13, letterSpacing: "0.2em", fontWeight: 500 }}>RESERVA TU CLASE</div>
          </div>
        </Rise>
        <div style={{ position: "absolute", left: 72, bottom: 96, color: C.bone }}>
          <Rise t={t} d={0.3}>
            <div style={{ fontSize: 13, letterSpacing: "0.36em", fontWeight: 500 }}>PILATES REFORMER · CHAMBERÍ, MADRID</div>
          </Rise>
          <div style={{ fontFamily: F.cormorant, fontWeight: 300, fontSize: 150, lineHeight: 0.88, letterSpacing: "-0.025em", marginTop: 24 }}>
            <MaskLine t={t} d={0.35}>Fuerza que nace</MaskLine>
            <MaskLine t={t} d={0.47}>
              <i>desde dentro.</i>
            </MaskLine>
          </div>
          <Rise t={t} d={0.7}>
            <div style={{ fontSize: 19, lineHeight: 1.6, maxWidth: 520, marginTop: 28, opacity: 0.9, fontWeight: 300 }}>
              Grupos reducidos de máximo seis personas, instructoras certificadas y un espacio pensado para desconectar.
            </div>
          </Rise>
        </div>
        <Rise t={t} d={0.9} style={{ position: "absolute", right: 72, bottom: 96 }}>
          <div style={{ width: 330, padding: 28, background: "rgba(246,241,234,0.16)", backdropFilter: "blur(22px) saturate(140%)", border: "1px solid rgba(246,241,234,0.3)", color: C.bone }}>
            <div style={{ fontSize: 12, letterSpacing: "0.3em" }}>PRIMERA VEZ</div>
            <div style={{ fontFamily: F.cormorant, fontSize: 44, marginTop: 10, lineHeight: 1 }}>
              Clase de prueba <i>15 €</i>
            </div>
            <div style={{ fontSize: 15, opacity: 0.85, marginTop: 10 }}>Reformer · 50 minutos</div>
            <div style={{ marginTop: 22, background: C.bone, color: C.cocoa, padding: "15px 0", textAlign: "center", fontSize: 13, letterSpacing: "0.2em", fontWeight: 500, display: "flex", justifyContent: "center", gap: 10, alignItems: "center" }}>
              RESERVAR <Arrow size={14} color={C.cocoa} />
            </div>
          </div>
        </Rise>
      </div>
      <div style={{ display: "flex", padding: "110px 72px 90px", gap: 70 }}>
        <div style={{ width: 340 }}>
          <div style={{ fontSize: 13, letterSpacing: "0.32em", color: C.clay, fontWeight: 500 }}>HORARIOS</div>
          <div style={{ fontFamily: F.cormorant, fontSize: 76, lineHeight: 0.95, letterSpacing: "-0.02em", marginTop: 18, fontWeight: 300 }}>
            Tu momento, <i>cada día.</i>
          </div>
          <div style={{ fontSize: 17, lineHeight: 1.6, opacity: 0.7, marginTop: 24, fontWeight: 300 }}>Reserva desde la web en segundos y gestiona tus bonos sin llamadas.</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
            {["LUN 13", "MAR 14", "MIÉ 15", "JUE 16", "VIE 17", "SÁB 18"].map((d, i) => (
              <div key={d} style={{ padding: "11px 18px", fontSize: 13, letterSpacing: "0.14em", background: i === 3 ? C.cocoa : "transparent", color: i === 3 ? C.bone : C.cocoa, border: `1px solid ${i === 3 ? C.cocoa : C.line}` }}>
                {d}
              </div>
            ))}
          </div>
          {classes.map(([h, n, who, lvl, spots]) => (
            <div key={h} style={{ display: "flex", alignItems: "center", padding: "22px 0", borderTop: `1px solid ${C.line}` }}>
              <div style={{ width: 84, fontSize: 18, fontWeight: 400 }}>{h}</div>
              <div style={{ flex: 1, fontFamily: F.cormorant, fontSize: 32, fontWeight: 500, whiteSpace: "nowrap" }}>{n}</div>
              <div style={{ width: 80, fontSize: 15, opacity: 0.7 }}>{who}</div>
              <div style={{ width: 150, fontSize: 15, opacity: 0.7 }}>{lvl}</div>
              <div style={{ width: 90, fontSize: 14, opacity: 0.7 }}>{spots ? `${spots} plazas` : "Completa"}</div>
              <div
                style={{
                  padding: "12px 20px",
                  fontSize: 12,
                  letterSpacing: "0.18em",
                  fontWeight: 500,
                  background: spots ? C.clay : "transparent",
                  color: spots ? C.bone : "rgba(58,42,34,0.35)",
                  border: spots ? "none" : `1px solid ${C.line}`,
                }}
              >
                {spots ? "RESERVAR" : "LISTA DE ESPERA"}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 20, padding: "0 72px 100px" }}>
        <Photo src="raiz/studio" style={{ flex: 1.4, height: 520 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
          <Photo src="raiz/side" style={{ flex: 1 }} />
          <div style={{ background: C.sand, padding: 32, flex: 0.7 }}>
            <div style={{ fontFamily: F.cormorant, fontSize: 40, lineHeight: 1.05 }}>
              “Salgo de cada clase <i>siendo otra.</i>”
            </div>
            <div style={{ fontSize: 13, letterSpacing: "0.2em", marginTop: 16, opacity: 0.7 }}>ANA · SOCIA DESDE 2023</div>
          </div>
        </div>
      </div>
    </div>
  );
};
