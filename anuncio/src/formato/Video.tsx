// Vídeo genérico de Luminia guiado por un plan (tipos.ts). Estilo aprobado el 14-12-2026 (Cierzo intensa y suave):
// textos con desenfoque y degradado lila, fondo claro u oscuro, móvil y navegador realistas, planos que cambian
// en el compás de la música. La intensidad cambia cómo entran y salen los planos.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { F } from "../lib/fonts";
import { E, mix, p, springy, useT } from "../lib/motion";
import { LayoutCtx, Place } from "../ui/Scene";
import { Browser } from "../ui/Frames";
import { DarkStage, LightStage } from "../ui/Fx";
import { Words, headline, ws } from "../ui/Text";
import { EndCard } from "../calma/End";
import type { Ficha as TFicha, Intensidad, Frase as TFrase, Plano, PlanVideo } from "./tipos";

const FPS = 60;
const fr = (s: number) => Math.round(s * FPS);

type Ctx = { plan: PlanVideo; oscuro: boolean; ink: string; muted: string; modo: Intensidad };

// ——— movimiento según la intensidad ———
const entra = (t: number, at: number, modo: Intensidad) =>
  modo === "intensa" ? Math.min(1.04, springy(t, at, { freq: 2.4, damping: 0.68 })) : modo === "media" ? Math.min(1.02, springy(t, at, { freq: 1.6, damping: 0.8 })) : p(t, at, 1.1, E.outSoft);
const sale = (t: number, at: number, modo: Intensidad) =>
  modo === "intensa" ? p(t, at - 0.16, 0.3, E.in) : modo === "media" ? p(t, at - 0.28, 0.45, E.inOut) : p(t, at - 0.4, 0.6, E.inOut);
// la intensa sale en barrido lateral; la media y la suave, en profundidad
const salida = (o: number, modo: Intensidad) => (modo === "intensa" ? { dx: -o * 1300, ry: o * 25, op: 1 } : { dx: 0, ry: 0, op: 1 - o });

const Frase: React.FC<{ t: number; f: TFrase; hasta: number; top?: number; color?: string; dark?: boolean }> = ({ t, f, hasta, top = 330, color, dark }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, ...headline(f.tam ?? 78, color ?? "#1D1D1F") }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
      <Words t={t} out={hasta - 0.28} dark={dark} words={ws(f.pantalla ?? f.texto, (f.t ?? []).map((x) => x - 0.06), { grad: f.grad })} />
    </div>
  </div>
);

const Numero: React.FC<{ t: number; n: string; at: number; hasta: number; c: Ctx }> = ({ t, n, at, hasta, c }) => {
  const k = Math.min(1.05, springy(t, at, { freq: 2.2, damping: 0.7 }));
  const o = 1 - p(t, hasta - 0.3, 0.3);
  return (
    <div style={{ position: "absolute", left: 540 - 52, top: 236, width: 104, height: 104, borderRadius: 99, display: "grid", placeItems: "center", background: c.oscuro ? "#F5F5F7" : "#1D1D1F", color: c.oscuro ? "#000" : "#fff", fontFamily: F.ui, fontWeight: 750, fontSize: 58, letterSpacing: "-0.04em", opacity: Math.min(1, k) * o, transform: `scale(${mix(0.6, 1, Math.min(1, k))})` }}>
      {n}
    </div>
  );
};

// Etiqueta honesta «Concepto de diseño»: pastilla con fondo para que se lea sobre cualquier web (revisor, 16-12-2026).
const Etiqueta: React.FC<{ t: number; at: number; hasta: number; top: number; c: Ctx; sobreWeb?: boolean }> = ({ t, at, hasta, top, c, sobreWeb }) => {
  const oscura = sobreWeb ? true : c.oscuro;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: p(t, at, 0.4) * (1 - p(t, hasta - 0.3, 0.3)), zIndex: 6 }}>
      <div style={{ fontFamily: F.ui, fontWeight: 550, fontSize: 26, padding: "10px 22px", borderRadius: 999, color: oscura ? "rgba(255,255,255,0.92)" : "#1D1D1F", background: oscura ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.8)", backdropFilter: "blur(10px)", boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
        Concepto de diseño · {c.plan.negocio}
      </div>
    </div>
  );
};

const Medio: React.FC<{ src: string; desde: number; recorte?: number; w: number; h: number }> = ({ src, desde, recorte = 0, w, h }) =>
  /\.(png|jpe?g|webp)$/i.test(src) ? (
    <Img src={staticFile(src)} style={{ width: w, height: h, objectFit: "cover", objectPosition: "top center", display: "block" }} />
  ) : (
    <Sequence from={fr(desde)} layout="none">
      <OffthreadVideo src={staticFile(src)} trimBefore={fr(recorte)} muted style={{ width: w, height: h, display: "block", objectFit: "cover", objectPosition: "top center" }} />
    </Sequence>
  );

const Ficha: React.FC<{ t: number; f: TFicha; base: number; hasta: number }> = ({ t, f, base, hasta }) => {
  const at = base + f.en;
  const k = Math.min(1.06, springy(t, at, { freq: 2.1, damping: 0.7 }));
  const o = p(t, at, 0.12) * (1 - p(t, hasta - 0.2, 0.3, E.in));
  if (o <= 0.001) return null;
  const kk = Math.min(1, k);
  const from = f.desde ?? [540, 1200];
  return (
    <Place x={mix(from[0], f.a[0], k) + Math.sin(t * 0.9 + at) * 5} y={mix(from[1], f.a[1], k) + Math.cos(t * 0.8 + at) * 6} w={f.w} h={f.h} scale={mix(0.5, 1, kk)} ry={mix((f.giro ?? 0) * 3, f.giro ?? 0, kk)} rx={mix(14, 3, kk)} z={mix(0, 60, kk)} opacity={o} zIndex={5}>
      <div style={{ width: f.w, height: f.h, borderRadius: f.radio, overflow: "hidden", boxShadow: "0 40px 70px -20px rgba(15,20,18,0.45), 0 0 0 1px rgba(0,0,0,0.05)" }}>
        <Img src={staticFile(f.src)} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
    </Place>
  );
};

// La web móvil sin marco de teléfono (Luminia, 14-12-2026: el marco, la barra de estado y la isla quedan falsos).
// Solo la pantalla: esquinas redondeadas, un filo de luz y la misma sombra que la ventana del navegador.
const PantallaMovil: React.FC<{ oscuro: boolean; children: React.ReactNode }> = ({ oscuro, children }) => (
  <div
    style={{
      width: 390,
      height: 844,
      borderRadius: 40,
      overflow: "hidden",
      position: "relative",
      background: "#111",
      boxShadow: oscuro
        ? "0 0 0 1px rgba(255,255,255,0.12), 0 60px 120px -30px rgba(0,0,0,0.9), 0 30px 60px -30px rgba(0,0,0,0.7)"
        : "0 0 0 1px rgba(0,0,0,0.06), 0 70px 120px -40px rgba(28,30,60,0.32), 0 30px 60px -30px rgba(0,0,0,0.22)",
    }}
  >
    {children}
  </div>
);

// ——— planos ———

const PlanoMovil: React.FC<{ t: number; pl: Plano; c: Ctx; primero: boolean }> = ({ t, pl, c, primero }) => {
  const at = pl.inicio!, hasta = pl.fin!;
  const k = Math.min(1, entra(t, primero ? -0.12 : at, c.modo));
  const o = sale(t, hasta, c.modo);
  const s = salida(o, c.modo);
  return (
    <>
      {pl.frase && <Frase t={t} f={pl.frase} hasta={hasta} top={pl.numero ? 470 : 330} color={c.ink} dark={c.oscuro} />}
      {pl.numero && <Numero t={t} n={pl.numero} at={at} hasta={hasta} c={c} />}
      <Place x={540 + s.dx} y={mix(2500, 1170, k) - (c.modo === "intensa" ? 0 : o * 160)} w={390} h={844} scale={1.24 * mix(1, 1.04, p(t, at, hasta - at, E.linear)) * (c.modo === "intensa" ? 1 : mix(1, 0.9, o))} rx={mix(20, 3, k)} ry={mix(-6, 5, p(t, at, hasta - at, E.inOutSoft)) + s.ry} opacity={s.op} blur={o * 12}>
        <PantallaMovil oscuro={c.oscuro}>
          <Medio src={pl.clip!} desde={at} recorte={pl.recorte} w={390} h={844} />
        </PantallaMovil>
      </Place>
      {(pl.fichas ?? []).map((f, i) => <Ficha key={i} t={t} f={f} base={at} hasta={hasta} />)}
      <Etiqueta t={t} at={at + 0.4} hasta={hasta} top={1730} c={c} />
    </>
  );
};

const PlanoNavegador: React.FC<{ t: number; pl: Plano; c: Ctx; primero: boolean }> = ({ t, pl, c, primero }) => {
  const at = pl.inicio!, hasta = pl.fin!;
  const k = Math.min(1, entra(t, primero ? -0.12 : at, c.modo));
  const o = sale(t, hasta, c.modo);
  const s = salida(o, c.modo);
  const golpe = c.modo === "intensa" ? mix(1.22, 1, k) : 1;
  return (
    <>
      {pl.frase && <Frase t={t} f={pl.frase} hasta={hasta} top={pl.numero ? 470 : 330} color={c.ink} dark={c.oscuro} />}
      {pl.numero && <Numero t={t} n={pl.numero} at={at} hasta={hasta} c={c} />}
      <Place x={540 + s.dx} y={mix(2200, 1010, k) - (c.modo === "intensa" ? 0 : o * 200)} w={1440} h={952} scale={0.7 * golpe * mix(1, 1.06, p(t, at, hasta - at, E.linear)) * (c.modo === "intensa" ? 1 : mix(1, 0.86, o))} rx={mix(22, 2, k)} ry={mix(7, -5, p(t, at, hasta - at, E.inOutSoft)) + s.ry} opacity={s.op} blur={o * 12}>
        <Browser url={c.plan.url} vw={1440} vh={900} dark>
          <Medio src={pl.clip!} desde={at} recorte={pl.recorte} w={1440} h={900} />
        </Browser>
      </Place>
      {(pl.fichas ?? []).map((f, i) => <Ficha key={i} t={t} f={f} base={at} hasta={hasta} />)}
      <Etiqueta t={t} at={at + 0.4} hasta={hasta} top={1400} c={c} />
    </>
  );
};

// Macro: zoom de cámara sobre la grabación real (nada de recortes pegados). La zona importante queda nítida en el
// centro, el resto se apaga en un foco suave; en la palabra «toque» se pulsa con una onda.
const PlanoMacro: React.FC<{ t: number; pl: Plano; c: Ctx }> = ({ t, pl, c }) => {
  const at = pl.inicio!, hasta = pl.fin!;
  const pz = pl.pieza!;
  const k = c.modo === "intensa" ? p(t, at, 0.5, E.out) : p(t, at, 1.0, E.outSoft);
  const o = sale(t, hasta, c.modo);
  // la cámara se acerca: de ver media página a que la pieza ocupe ~45 % del ancho
  const objetivo = Math.min(4600, (1080 * 0.45) / (pz.w / 2880));
  const Wv = mix(objetivo * 0.62, objetivo, k) * mix(1, 1.05, p(t, at, hasta - at, E.linear));
  const Hv = Wv * 0.625;
  const cy = 1130;
  const foco = p(t, at + 0.2, 0.6, E.out);
  const bw = Wv * (pz.w / 2880);
  const bh = Wv * (pz.h / 2880);
  const toque = pl.toque !== undefined && pl.frase?.t ? pl.frase.t[pl.toque] + 0.05 : Infinity;
  const pulsa = t < toque ? 1 : 1 - 0.025 * Math.sin(Math.min(1, (t - toque) / 0.16) * Math.PI);
  const onda = Math.min(1, Math.max(0, (t - toque) / 0.5));
  const webOscura = !!c.plan.webOscura;
  const velo = webOscura ? "#0F1412" : c.oscuro ? "#000000" : "#F5F5F7";
  const claro = !webOscura && !c.oscuro;
  const sombra = claro ? "245,245,247" : webOscura ? "15,20,18" : "0,0,0";
  const tr = c.modo === "intensa" ? `translateX(${-o * 1200}px)` : `scale(${1 + o * 0.15})`;
  const radio = Math.min(bh / 2, 28);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: c.modo === "intensa" ? 1 : Math.min(1, k * 2) * (1 - o), transform: tr, filter: o > 0.01 ? `blur(${o * 14}px)` : undefined }}>
      <AbsoluteFill style={{ background: velo }} />
      <div style={{ position: "absolute", left: 540 - pz.x * Wv, top: cy - pz.y * Hv, width: Wv, height: Hv, transform: `scale(${pulsa})`, transformOrigin: `${pz.x * 100}% ${pz.y * 100}%` }}>
        <Sequence from={fr(at)} layout="none">
          <OffthreadVideo src={staticFile(pl.clip!)} trimBefore={fr(pl.recorte ?? 2.5)} muted style={{ width: "100%", height: "100%" }} />
        </Sequence>
      </div>
      {/* foco: todo lo que no es la pieza se apaga suavemente */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${bw * 0.9 + 160}px ${bh * 0.9 + 140}px at 540px ${cy}px, rgba(${sombra},0) 0%, rgba(${sombra},0) 45%, rgba(${sombra},${claro ? 0.72 : 0.78}) 100%)`, opacity: foco }} />
      <div style={{ position: "absolute", left: 540 - bw / 2 - 10, top: cy - bh / 2 - 10, width: bw + 20, height: bh + 20, borderRadius: radio + 10, border: `2px solid ${claro ? "rgba(29,29,31,0.35)" : "rgba(255,255,255,0.45)"}`, opacity: foco * (t < toque ? 1 : 1 - onda) }} />
      {t >= toque && <div style={{ position: "absolute", left: 540 - bw / 2 - 10 - 80 * onda, top: cy - bh / 2 - 10 - 80 * onda, width: bw + 20 + 160 * onda, height: bh + 20 + 160 * onda, borderRadius: radio + 10 + 80 * onda, border: `3px solid ${claro ? "rgba(29,29,31,0.5)" : "rgba(255,255,255,0.75)"}`, opacity: 1 - onda }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 700, background: `linear-gradient(180deg, ${velo} 0%, ${velo} 60%, ${velo}00 100%)`, opacity: foco }} />
      {pl.frase && <Frase t={t} f={pl.frase} hasta={hasta} top={pl.numero ? 470 : 330} color={claro ? c.ink : "#F5F5F7"} dark={!claro} />}
      <Etiqueta t={t} at={at + 0.4} hasta={hasta} top={1460} c={c} sobreWeb={!claro} />
    </AbsoluteFill>
  );
};

const PlanoTexto: React.FC<{ t: number; pl: Plano; c: Ctx }> = ({ t, pl, c }) => {
  const at = pl.inicio!, hasta = pl.fin!;
  const empuje = mix(1, 1.06, p(t, at, hasta - at, E.linear));
  return (
    <AbsoluteFill style={{ transform: `scale(${empuje})` }}>
      {pl.numero && <Numero t={t} n={pl.numero} at={at} hasta={hasta} c={c} />}
      {pl.frase && <Frase t={t} f={{ ...pl.frase, tam: pl.frase.tam ?? 112 }} hasta={hasta} top={900} color={c.ink} dark={c.oscuro} />}
    </AbsoluteFill>
  );
};

const PlanoAntesDespues: React.FC<{ t: number; pl: Plano; c: Ctx; primero: boolean }> = ({ t, pl, c, primero }) => {
  const at = pl.inicio!, hasta = pl.fin!;
  const k = Math.min(1, entra(t, primero ? -0.12 : at, c.modo));
  const o = sale(t, hasta, c.modo);
  const s = salida(o, c.modo);
  const cambio = at + (pl.cambio ?? (hasta - at) / 2);
  const w = p(t, cambio, c.modo === "intensa" ? 0.5 : 0.9, E.inOut);
  const pill = (txt: string, vis: number, x: number, dark: boolean) => (
    <div style={{ position: "absolute", top: 70, left: x, padding: "12px 26px", borderRadius: 99, background: dark ? "#1D1D1F" : "#fff", color: dark ? "#fff" : "#1D1D1F", fontFamily: F.ui, fontWeight: 650, fontSize: 34, opacity: vis, boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>{txt}</div>
  );
  return (
    <>
      {pl.frase && <Frase t={t} f={pl.frase} hasta={hasta} top={pl.numero ? 470 : 330} color={c.ink} dark={c.oscuro} />}
      <Place x={540 + s.dx} y={mix(2200, 1010, k)} w={1440} h={952} scale={0.7 * mix(1, 1.05, p(t, at, hasta - at, E.linear))} rx={mix(22, 2, k)} ry={s.ry} opacity={s.op} blur={o * 12}>
        <Browser url={c.plan.url} vw={1440} vh={900} dark={w > 0.5}>
          <div style={{ position: "relative", width: 1440, height: 900 }}>
            <div style={{ position: "absolute", inset: 0, filter: `saturate(${1 - 0.3 * w})` }}>
              <Medio src={pl.antes!} desde={at} w={1440} h={900} />
            </div>
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}>
              <Medio src={pl.clip!} desde={cambio - 0.2} recorte={pl.recorte} w={1440} h={900} />
            </div>
            {w > 0.001 && w < 0.999 && <div style={{ position: "absolute", top: 0, bottom: 0, left: w * 1440 - 3, width: 6, background: "#fff", boxShadow: "0 0 30px rgba(255,255,255,0.9)" }} />}
            {pill("Antes", 1 - w, 40, false)}
            {pill("Después", w, 1440 - 260, true)}
          </div>
        </Browser>
      </Place>
      <Etiqueta t={t} at={at + 0.4} hasta={hasta} top={1400} c={c} />
    </>
  );
};

export const Video: React.FC<{ plan: PlanVideo }> = ({ plan }) => {
  const t = useT();
  const oscuro = plan.tema === "oscuro";
  const c: Ctx = { plan, oscuro, ink: oscuro ? "#F5F5F7" : "#1D1D1F", muted: oscuro ? "rgba(235,235,245,0.6)" : "#6E6E73", modo: plan.intensidad };
  const cierre = plan.planos.find((x) => x.tipo === "cierre");
  return (
    <LayoutCtx.Provider value={{ W: 1080, H: 1920, v: true }}>
      <AbsoluteFill style={{ background: oscuro ? "#000" : "#F5F5F7", overflow: "hidden" }}>
        {oscuro ? <DarkStage t={t} /> : <LightStage t={t} />}
        {plan.planos.map((pl, i) => {
          if (pl.tipo === "cierre" || t < pl.inicio! - 0.1 || t > pl.fin! + 0.7) return null;
          const primero = i === 0;
          if (pl.tipo === "movil") return <PlanoMovil key={i} t={t} pl={pl} c={c} primero={primero} />;
          if (pl.tipo === "navegador") return <PlanoNavegador key={i} t={t} pl={pl} c={c} primero={primero} />;
          if (pl.tipo === "macro") return <PlanoMacro key={i} t={t} pl={pl} c={c} />;
          if (pl.tipo === "texto") return <PlanoTexto key={i} t={t} pl={pl} c={c} />;
          if (pl.tipo === "antes-despues") return <PlanoAntesDespues key={i} t={t} pl={pl} c={c} primero={primero} />;
          return null;
        })}
        {cierre && (
          <EndCard
            t={t}
            dark={oscuro}
            start={cierre.inicio!}
            logoAt={cierre.inicio! + 0.1}
            tag={{ text: cierre.pregunta!.pantalla ?? cierre.pregunta!.texto, times: (cierre.pregunta!.t ?? []).map((x) => x - 0.05), grad: cierre.pregunta!.grad }}
            cta={{ text: "Escríbenos «WEB»", times: (cierre.cta!.t ?? []).slice(0, 2).map((x) => x - 0.05) }}
            ctaAt={cierre.cta!.t![0]}
            pillAt={cierre.cta!.t![2] - 0.1}
            clickAt={plan.total! - 1.4}
            chips={plan.etiquetas}
          />
        )}
        {plan.audio && <Audio src={staticFile(plan.audio)} />}
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
