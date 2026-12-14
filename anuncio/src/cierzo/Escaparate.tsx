// Formato «sector» de Luminia: la web nueva de un negocio ficticio, en dos intensidades.
// Estilo de los anuncios de Luminia (letras con desenfoque y degradado lila, fondo claro, móvil y navegador realistas);
// cada plano cambia en el compás de la música y la voz cae sobre él (src/timeline/<nombre>.json).
//   intensa: 120 BPM, gancho que nombra al público, entradas con muelle y barridos rápidos.
//   suave:   100 BPM, gancho «si tu negocio tuviera esta web…», entradas lentas y fundidos con profundidad.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { F } from "../lib/fonts";
import { E, mix, p, springy, useT } from "../lib/motion";
import { LayoutCtx, Place, PHONE_H, PHONE_W } from "../ui/Scene";
import { Browser, Phone } from "../ui/Frames";
import { LightStage } from "../ui/Fx";
import { Words, headline, ws } from "../ui/Text";
import { EndCard } from "../calma/End";
import TLI from "../timeline/cierzo-intensa.json";
import TLS from "../timeline/cierzo-suave.json";

const FPS = 60;
const fr = (s: number) => Math.round(s * FPS);
const URL_CONCEPTO = "concepto-cierzo.luminiadesign.com";
type Modo = "intensa" | "suave";

type Plan = {
  tl: typeof TLI;
  planos: { hook: number; web?: number; urg: number; cita: number; gatos: number; end: number };
  frases: Record<string, { texto: string; grad: number[]; tam?: number }>;
  ids: { hook: string[]; web?: string; urg: string; cita: string; gatos: string; tag: string; cta: string };
  toqueIdx: number;
  citaTrim: number; // fotogramas a 60 fps
  fichas: [number, number];
  click: number;
};

const PLANES: Record<Modo, Plan> = {
  intensa: {
    tl: TLI,
    planos: { hook: 0, web: 2.0, urg: 4.0, cita: 6.0, gatos: 8.0, end: 11.9 },
    frases: {
      i1: { texto: "¿Tienes una \n clínica veterinaria?", grad: [2, 3] },
      i2: { texto: "Mira esta web.", grad: [2], tam: 124 },
      i3: { texto: "Urgencias, \n a un solo toque.", grad: [3, 4] },
      i4: { texto: "La cita, \n en dos pasos.", grad: [3, 4] },
      i5: { texto: "Y una sala de espera… \n solo para gatos.", grad: [7] },
    },
    ids: { hook: ["i1"], web: "i2", urg: "i3", cita: "i4", gatos: "i5", tag: "i6", cta: "i7" },
    toqueIdx: 4,
    citaTrim: 72,
    fichas: [6.35, 7.75],
    click: 16.6,
  },
  suave: {
    tl: TLS as typeof TLI,
    planos: { hook: 0, urg: 2.4, cita: 5.2, gatos: 7.6, end: 10.6 },
    frases: {
      s1: { texto: "Si tu veterinaria \n tuviera esta web…", grad: [5] },
      s2: { texto: "tus clientes te llamarían \n de urgencias \n con un solo toque.", grad: [8, 9] },
      s3: { texto: "Pedir cita \n les llevaría dos pasos.", grad: [4, 5] },
      s4: { texto: "Y los gatos tendrían \n su propia sala de espera.", grad: [2] },
    },
    ids: { hook: ["s1"], urg: "s2", cita: "s3", gatos: "s4", tag: "s5", cta: "s6" },
    toqueIdx: 9,
    citaTrim: 36,
    fichas: [6.1, 7.5],
    click: 17.2,
  },
};


// Entrada y salida de un plano: la intensa entra con muelle y sale en barrido; la suave entra lenta y sale en profundidad.
const entra = (t: number, at: number, modo: Modo) => (modo === "intensa" ? Math.min(1.04, springy(t, at, { freq: 2.4, damping: 0.68 })) : p(t, at, 1.1, E.outSoft));
const sale = (t: number, at: number, modo: Modo) => p(t, at - (modo === "intensa" ? 0.16 : 0.4), modo === "intensa" ? 0.3 : 0.6, modo === "intensa" ? E.in : E.inOut);

const Frase: React.FC<{ t: number; id: string; plan: Plan; hasta: number; top?: number; color?: string }> = ({ t, id, plan, hasta, top = 330, color = "#1D1D1F" }) => {
  const f = plan.frases[id];
  const times = plan.tl.clips.find((c) => c.id === id)!.words.map((w) => w.t - 0.06);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, ...headline(f.tam ?? 78, color) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
        <Words t={t} out={hasta - 0.28} words={ws(f.texto, times, { grad: f.grad })} />
      </div>
    </div>
  );
};

const Etiqueta: React.FC<{ t: number; at: number; out: number; top: number; color?: string }> = ({ t, at, out, top, color = "#6E6E73" }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: F.ui, fontWeight: 500, fontSize: 26, color, opacity: p(t, at, 0.4) * (1 - p(t, out - 0.3, 0.3)) }}>
    Concepto de diseño · Veterinaria Cierzo
  </div>
);

const Navegador: React.FC<{ src: string; desde: number; trim?: number }> = ({ src, desde, trim = 0 }) => (
  <Browser url={URL_CONCEPTO} vw={1440} vh={900} dark>
    <Sequence from={fr(desde)} layout="none">
      <OffthreadVideo src={staticFile(src)} trimBefore={trim} muted style={{ width: 1440, height: 900, display: "block" }} />
    </Sequence>
  </Browser>
);

const Movil: React.FC<{ src: string; desde: number; trim?: number; time?: string }> = ({ src, desde, trim = 0, time = "10:24" }) => (
  <Phone statusDark={false} bg="#0F1412" shadow time={time}>
    <Sequence from={fr(desde)} layout="none">
      <OffthreadVideo src={staticFile(src)} trimBefore={trim} muted style={{ width: 390, height: 844, display: "block" }} />
    </Sequence>
  </Phone>
);

// ——— planos ———

const Gancho: React.FC<{ t: number; plan: Plan; modo: Modo; hasta: number }> = ({ t, plan, modo, hasta }) => {
  if (t > hasta + 0.6) return null;
  const k = entra(t, -0.12, modo);
  const o = sale(t, hasta, modo);
  const id = plan.ids.hook[0];
  if (modo === "intensa") {
    // el móvil ya está entrando en el fotograma 0, con la web viva
    return (
      <>
        <Frase t={t} id={id} plan={plan} hasta={hasta} />
        <Place x={540} y={mix(2400, 1180, k) - o * 1700} w={PHONE_W} h={PHONE_H} scale={1.2 * mix(1, 1.04, p(t, 0, 2, E.linear))} rx={mix(24, 4, Math.min(1, k))} rz={mix(-6, 0, Math.min(1, k))} blur={o * 14}>
          <Movil src="clips/movil-hero.mp4" desde={0} trim={30} time="10:24" />
        </Place>
      </>
    );
  }
  return (
    <>
      <Frase t={t} id={id} plan={plan} hasta={hasta} />
      <Place x={540} y={mix(1500, 1000, k) - o * 200} w={1440} h={952} scale={0.68 * mix(0.94, 1.0, k) * mix(1, 1.05, p(t, 0, 3, E.linear)) * mix(1, 1.4, o)} rx={mix(16, 2, k)} opacity={Math.min(1, k * 1.6) * (1 - o)} blur={o * 10}>
        <Navegador src="clips/escritorio-hero.mp4" desde={0} trim={30} />
      </Place>
      <Etiqueta t={t} at={0.8} out={hasta} top={1380} />
    </>
  );
};

// solo en la intensa: «Mira esta web.» — el navegador entra de golpe en el compás
const PlanoMira: React.FC<{ t: number; plan: Plan; at: number; hasta: number }> = ({ t, plan, at, hasta }) => {
  if (t < at - 0.05 || t > hasta + 0.4) return null;
  const k = entra(t, at, "intensa");
  const o = sale(t, hasta, "intensa");
  return (
    <>
      <Frase t={t} id={plan.ids.web!} plan={plan} hasta={hasta} top={340} />
      <Place x={540 - o * 1300} y={mix(1700, 1010, Math.min(1, k))} w={1440} h={952} scale={0.7 * mix(1.25, 1, Math.min(1, k)) * mix(1, 1.04, p(t, at, 2, E.linear))} rx={mix(20, 2, Math.min(1, k))} ry={o * 25} blur={o * 16}>
        <Navegador src="clips/escritorio-hero.mp4" desde={at} trim={90} />
      </Place>
      <Etiqueta t={t} at={at + 0.4} out={hasta} top={1400} />
    </>
  );
};

// macro: el botón real de urgencias se despega de la web y se pulsa en «toque»
const PlanoUrgencias: React.FC<{ t: number; plan: Plan; modo: Modo; at: number; hasta: number; toque: number }> = ({ t, plan, modo, at, hasta, toque }) => {
  if (t < at - 0.05 || t > hasta + 0.5) return null;
  const k = modo === "intensa" ? p(t, at, 0.35, E.out) : p(t, at, 0.8, E.outSoft);
  const o = sale(t, hasta, modo);
  const Wv = mix(4400, 3400, k) * mix(1, 1.05, p(t, at, hasta - at, E.linear));
  const Hv = Wv * 0.625;
  const cy = 1130;
  const apaga = p(t, at + 0.15, 0.5, E.out);
  const bw = Wv * 0.157 * 1.03;
  const bh = (bw * 171) / 678;
  const pulsa = t < toque ? 1 : 1 - 0.06 * Math.sin(Math.min(1, (t - toque) / 0.14) * Math.PI);
  const onda = Math.min(1, Math.max(0, (t - toque) / 0.45));
  const lift = Math.min(1.05, springy(t, at + 0.2, { freq: 2, damping: 0.7 }));
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: modo === "suave" ? Math.min(1, k * 2) * (1 - o) : 1, transform: modo === "intensa" ? `translateX(${-o * 1200}px)` : `scale(${1 + o * 0.15})`, filter: o > 0.01 ? `blur(${o * 14}px)` : undefined }}>
      <AbsoluteFill style={{ background: "#0F1412" }} />
      <div style={{ position: "absolute", left: 540 - 0.147 * Wv, top: cy - 0.637 * Hv, width: Wv, height: Hv }}>
        <Sequence from={fr(at)} layout="none">
          <OffthreadVideo src={staticFile("clips/escritorio-hero.mp4")} trimBefore={150} muted style={{ width: "100%", height: "100%", filter: `brightness(${1 - 0.55 * apaga}) blur(${8 * apaga}px)` }} />
        </Sequence>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 940, background: "linear-gradient(180deg, #0F1412 0%, #0F1412 68%, rgba(15,20,18,0) 100%)", opacity: apaga }} />
      {t >= toque && (
        <div style={{ position: "absolute", left: 540 - bw / 2 - 70 * onda, top: cy - bh / 2 - 70 * onda, width: bw + 140 * onda, height: bh + 140 * onda, borderRadius: 999, border: "3px solid rgba(233,168,58,0.85)", opacity: 1 - onda }} />
      )}
      <div style={{ position: "absolute", left: 540 - bw / 2, top: cy - bh / 2, width: bw, height: bh, borderRadius: 999, overflow: "hidden", transform: `translateY(${-16 * Math.min(1, lift)}px) scale(${mix(1, 1.1, Math.min(1, lift)) * pulsa})`, boxShadow: `0 ${40 * apaga}px ${90 * apaga}px rgba(0,0,0,0.6)` }}>
        <Img src={staticFile("ui/boton-urgencias.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <Frase t={t} id={plan.ids.urg} plan={plan} hasta={hasta} color="#F5F5F7" />
    </AbsoluteFill>
  );
};

const Ficha: React.FC<{ t: number; at: number; out: number; src: string; w: number; h: number; radio: number; from: [number, number]; to: [number, number]; ry: number }> = ({ t, at, out, src, w, h, radio, from, to, ry }) => {
  const k = Math.min(1.06, springy(t, at, { freq: 2.1, damping: 0.7 }));
  const o = p(t, at, 0.12) * (1 - p(t, out - 0.2, 0.3, E.in));
  if (o <= 0.001) return null;
  const kk = Math.min(1, k);
  return (
    <Place x={mix(from[0], to[0], k) + Math.sin(t * 0.9 + at) * 5} y={mix(from[1], to[1], k) + Math.cos(t * 0.8 + at) * 6} w={w} h={h} scale={mix(0.5, 1, kk)} ry={mix(ry * 3, ry, kk)} rx={mix(14, 3, kk)} z={mix(0, 60, kk)} opacity={o} zIndex={5}>
      <div style={{ width: w, height: h, borderRadius: radio, overflow: "hidden", boxShadow: "0 40px 70px -20px rgba(15,20,18,0.45), 0 0 0 1px rgba(0,0,0,0.05)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
    </Place>
  );
};

const PlanoCita: React.FC<{ t: number; plan: Plan; modo: Modo; at: number; hasta: number }> = ({ t, plan, modo, at, hasta }) => {
  if (t < at - 0.05 || t > hasta + 0.6) return null;
  const k = entra(t, at, modo);
  const o = sale(t, hasta, modo);
  const kk = Math.min(1, k);
  return (
    <>
      <Frase t={t} id={plan.ids.cita} plan={plan} hasta={hasta} />
      <Place x={540 - (modo === "intensa" ? o * 1300 : 0)} y={mix(2500, 1170, kk) - (modo === "suave" ? o * 160 : 0)} w={PHONE_W} h={PHONE_H} scale={1.16 * mix(1, 1.04, p(t, at, hasta - at, E.linear)) * (modo === "suave" ? mix(1, 0.9, o) : 1)} rx={mix(20, 3, kk)} ry={mix(-6, 5, p(t, at, hasta - at, E.inOutSoft)) + (modo === "intensa" ? o * 25 : 0)} opacity={modo === "suave" ? 1 - o : 1} blur={o * 12}>
        <Movil src="clips/movil-cita.mp4" desde={at} trim={plan.citaTrim} />
      </Place>
      <Ficha t={t} at={plan.fichas[0]} out={hasta} src="ui/chip-dia.png" w={170} h={212} radio={36} from={[540, 1200]} to={[205, 1080]} ry={6} />
      <Ficha t={t} at={plan.fichas[1]} out={hasta} src="ui/chip-hora.png" w={280} h={135} radio={40} from={[540, 1300]} to={[860, 1330]} ry={-6} />
      <Etiqueta t={t} at={at + 0.4} out={hasta} top={1730} />
    </>
  );
};

const PlanoGatos: React.FC<{ t: number; plan: Plan; modo: Modo; at: number; hasta: number }> = ({ t, plan, modo, at, hasta }) => {
  if (t < at - 0.05 || t > hasta + 0.6) return null;
  const k = Math.min(1, entra(t, at, modo));
  const o = sale(t, hasta, modo);
  return (
    <>
      <Frase t={t} id={plan.ids.gatos} plan={plan} hasta={hasta} />
      <Place x={540} y={mix(2300, 1000, k) - o * 220} w={1440} h={952} scale={0.7 * mix(1.0, 1.07, p(t, at, hasta - at, E.linear)) * mix(1, 0.86, o)} rx={mix(22, 3, k)} ry={mix(8, -5, p(t, at, hasta - at, E.inOutSoft))} opacity={1 - o} blur={o * 10}>
        <Navegador src="clips/escritorio-gatos.mp4" desde={at} />
      </Place>
      <Etiqueta t={t} at={at + 0.5} out={hasta} top={1390} />
    </>
  );
};

export const Escaparate: React.FC<{ modo: Modo }> = ({ modo }) => {
  const t = useT();
  const plan = PLANES[modo];
  const P = plan.planos;
  const words = (id: string, shift = -0.05) => plan.tl.clips.find((c) => c.id === id)!.words.map((w) => w.t + shift);
  const toque = words(plan.ids.urg, 0)[plan.toqueIdx] + 0.05;
  const tag = words(plan.ids.tag);
  const cta = words(plan.ids.cta);
  const tagText = modo === "intensa" ? "¿La quieres para \n tu clínica?" : "¿Te la imaginas \n con tu nombre?";
  return (
    <LayoutCtx.Provider value={{ W: 1080, H: 1920, v: true }}>
      <AbsoluteFill style={{ background: "#F5F5F7", overflow: "hidden" }}>
        <LightStage t={t} />
        <Gancho t={t} plan={plan} modo={modo} hasta={P.web ?? P.urg} />
        {P.web !== undefined && <PlanoMira t={t} plan={plan} at={P.web} hasta={P.urg} />}
        <PlanoUrgencias t={t} plan={plan} modo={modo} at={P.urg} hasta={P.cita} toque={toque} />
        <PlanoCita t={t} plan={plan} modo={modo} at={P.cita} hasta={P.gatos} />
        <PlanoGatos t={t} plan={plan} modo={modo} at={P.gatos} hasta={P.end} />
        <EndCard
          t={t}
          start={P.end}
          logoAt={P.end + 0.1}
          tag={{ text: tagText, times: tag, grad: modo === "intensa" ? [4] : [4, 5] }}
          cta={{ text: "Escríbenos «WEB»", times: cta.slice(0, 2) }}
          ctaAt={cta[0]}
          pillAt={cta[2] - 0.1}
          clickAt={plan.click}
          chips={["Diseño a medida", "Desde 600 € + IVA", "Primera llamada gratis"]}
        />
        <Audio src={staticFile(`audio-cierzo-${modo}.wav`)} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
