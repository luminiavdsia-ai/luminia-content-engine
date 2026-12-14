// Vídeo de Luminia: «Así sería la web de una veterinaria de guardia» (Cierzo, concepto ficticio).
// Hecho con el motor de los anuncios de Luminia (luminia-apple): voz colocada sobre el compás de una música
// compuesta para el vídeo (96 BPM), noche que amanece, móvil y navegador realistas y cierre de marca.
// La web se ve grabada de verdad (scripts/grabar-web.mjs a 60 fps) dentro de los marcos.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { F } from "../lib/fonts";
import { E, mix, p, springy, useT } from "../lib/motion";
import { LayoutCtx, Place, PHONE_H, PHONE_W } from "../ui/Scene";
import { Browser, Phone } from "../ui/Frames";
import { Words, headline, ws } from "../ui/Text";
import { Sky, LockScreen } from "../noche/Night";
import { EndCard } from "../calma/End";
import TL from "../timeline/cierzo.json";

const FPS = 60;
const wt = (id: string, shift = -0.05): number[] => TL.clips.find((c) => c.id === id)!.words.map((w) => w.t + shift);
const fr = (s: number) => Math.round(s * FPS);
const tapK = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.18);

const K = {
  unlock: 2.0,
  typeA: 2.7,
  results: 4.05,
  pick: 4.55,
  site: 4.7,
  call: 0, // se calcula con la palabra «toque»
  dayFrom: 7.0,
  web: 8.0,
  cita: 10.75,
  gatos: 13.35,
  end: 16.2,
};
const QUERY = "veterinario urgencias";
const URL_CONCEPTO = "concepto-cierzo.luminiadesign.com";

// ——— pantallas del móvil ———

const Busqueda: React.FC<{ t: number }> = ({ t }) => {
  const n = Math.max(0, Math.min(QUERY.length, Math.floor((t - K.typeA) / 0.057)));
  const caret = Math.floor(t * 2.2) % 2 === 0 && t < K.results;
  const res = p(t, K.results, 0.45, E.out);
  const pick = tapK(t, K.pick);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F2F2F7", fontFamily: F.ui }}>
      <div style={{ position: "absolute", left: 16, right: 16, top: 62, height: 48, borderRadius: 14, background: "#fff", display: "flex", alignItems: "center", gap: 10, padding: "0 14px", boxShadow: "0 1px 0 rgba(0,0,0,0.04)" }}>
        <svg width="18" height="18" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" stroke="#8E8E93" strokeWidth="2.4" fill="none" /><path d="M15.5 15.5 L21 21" stroke="#8E8E93" strokeWidth="2.4" strokeLinecap="round" /></svg>
        <span style={{ fontSize: 18, color: "#1D1D1F", fontWeight: 500 }}>{QUERY.slice(0, n)}</span>
        {caret && <span style={{ width: 2, height: 22, background: "#0A84FF", marginLeft: -8 }} />}
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, top: 128, opacity: res, transform: `translateY(${(1 - res) * 24}px)` }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: "16px 16px 18px", transform: `scale(${1 - 0.03 * pick})`, boxShadow: pick > 0.01 ? `0 0 0 3px rgba(10,132,255,${0.5 * pick})` : "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: "#0F1412", display: "grid", placeItems: "center", color: "#E9A83A", fontWeight: 800, fontSize: 16 }}>C</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1D1D1F" }}>Cierzo · Clínica veterinaria</div>
              <div style={{ fontSize: 12, color: "#6E6E73" }}>Delicias, Zaragoza</div>
            </div>
          </div>
          <div style={{ marginTop: 10, fontSize: 19, fontWeight: 650, color: "#1A4FD0", letterSpacing: "-0.01em" }}>Urgencias veterinarias 24 h</div>
          <div style={{ marginTop: 4, fontSize: 14, color: "#3A3A3C", lineHeight: 1.35 }}>Abiertos toda la noche. Llama y te atiende alguien del equipo que está en la clínica.</div>
          <div style={{ marginTop: 10, display: "inline-block", fontSize: 12.5, fontWeight: 600, color: "#1E7D3A", background: "#E7F5EA", borderRadius: 99, padding: "4px 10px" }}>Abierto ahora</div>
        </div>
        {[0, 1].map((i) => (
          <div key={i} style={{ marginTop: 12, background: "#fff", borderRadius: 16, padding: 16 }}>
            <div style={{ width: 170, height: 12, borderRadius: 6, background: "#E5E5EA" }} />
            <div style={{ marginTop: 10, width: 260, height: 16, borderRadius: 6, background: "#D9D9DE" }} />
            <div style={{ marginTop: 10, width: 300, height: 10, borderRadius: 5, background: "#ECECF0" }} />
          </div>
        ))}
      </div>
      {pick > 0.01 && <div style={{ position: "absolute", left: 160, top: 196, width: 60, height: 60, borderRadius: 99, background: `rgba(0,0,0,${0.12 * pick})`, transform: `scale(${0.6 + 0.6 * pick})` }} />}
    </div>
  );
};

const Llamada: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = p(t, at, 0.45, E.out);
  const dots = ".".repeat(1 + (Math.floor((t - at) * 3) % 3));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k, background: "linear-gradient(180deg, #2B3A33 0%, #121815 100%)", fontFamily: F.ui, color: "#fff", textAlign: "center" }}>
      <div style={{ marginTop: 150, transform: `translateY(${(1 - k) * 20}px)` }}>
        <div style={{ width: 96, height: 96, borderRadius: 99, margin: "0 auto", background: "#E9A83A", color: "#0F1412", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 44 }}>C</div>
        <div style={{ marginTop: 22, fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em" }}>Cierzo · Urgencias</div>
        <div style={{ marginTop: 8, fontSize: 19, color: "rgba(255,255,255,0.65)" }}>llamando{dots}</div>
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 90, marginLeft: -38, width: 76, height: 76, borderRadius: 99, background: "#FF3B30", display: "grid", placeItems: "center" }}>
        <svg width="34" height="34" viewBox="0 0 24 24"><path d="M3 14c5-4 13-4 18 0l-2 3-4-1v-2a10 10 0 0 0-6 0v2l-4 1z" fill="#fff" /></svg>
      </div>
    </div>
  );
};

// ——— escenas ———

const Gancho: React.FC<{ t: number; toque: number; ink: string; noche: boolean }> = ({ t, toque, ink, noche }) => {
  if (t > 8.9) return null;
  const k1 = wt("k1");
  k1[0] = -0.5;
  const k2 = wt("k2");
  const k3 = wt("k3");
  const wake = p(t, 0.15, 0.4);
  const unlock = p(t, K.unlock, 0.55, E.inOut);
  const site = p(t, K.site, 0.55, E.inOut);
  const exitK = p(t, 7.85, 0.85, E.inOut);
  const py = mix(1235, 2750, exitK);
  const ps = 1.34 * mix(1, 1.03, p(t, 0, 7, E.linear));
  const tap = tapK(t, toque);
  const textOut = 1 - p(t, 7.85, 0.35, E.in);
  const box: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" };
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, ...headline(76, ink), opacity: textOut }}>
        <div style={box}><Words t={t} out={k2[0] - 0.2} words={ws("Son las tres \n de la madrugada.", k1, { grad: [5] })} dark={noche} /></div>
        <div style={box}><Words t={t} out={k3[0] - 0.15} words={ws("Tu perro no está bien… \n y buscas una urgencia \n en el móvil.", k2, { grad: [8] })} dark={noche} /></div>
        <div style={box}><Words t={t} words={ws("En esta web, \n llamas con \n un solo toque.", k3, { grad: [6, 7] })} dark={noche} /></div>
      </div>
      <Place x={540} y={py} w={PHONE_W} h={PHONE_H} scale={ps} rx={4} ry={mix(0, -10, exitK)}>
        <Phone statusDark={unlock > 0.5 && site < 0.5} bg="#0A0F2C" shadow time="3:00">
          <div style={{ position: "relative", width: 390, height: 844, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, transform: `translateY(${-unlock * 844}px)` }}>
              <LockScreen t={t} wake={wake} fecha="lunes, 14 de diciembre" />
            </div>
            {unlock > 0.001 && (
              <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - unlock) * 844}px)` }}>
                <Busqueda t={t} />
              </div>
            )}
            {site > 0.001 && (
              <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - site) * 844}px)`, background: "#0F1412" }}>
                <Sequence from={fr(K.site)} layout="none">
                  <OffthreadVideo src={staticFile("clips/movil-hero.mp4")} muted style={{ width: 390, height: 844, display: "block" }} />
                </Sequence>
                {tap > 0.01 && <div style={{ position: "absolute", left: 137 - 34, top: 759 - 34, width: 68, height: 68, borderRadius: 99, background: `rgba(255,255,255,${0.35 * tap})`, transform: `scale(${0.6 + 0.7 * tap})` }} />}
              </div>
            )}
            {t > toque + 0.12 && <Llamada t={t} at={toque + 0.12} />}
          </div>
        </Phone>
      </Place>
    </>
  );
};

const Etiqueta: React.FC<{ t: number; at: number; out: number; top: number }> = ({ t, at, out, top }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: F.ui, fontWeight: 500, fontSize: 26, color: "#6E6E73", opacity: p(t, at, 0.5) * (1 - p(t, out, 0.3)) }}>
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

const PlanoWeb: React.FC<{ t: number }> = ({ t }) => {
  if (t < K.web - 0.1 || t > K.cita + 0.5) return null;
  const inK = p(t, K.web, 0.85, E.out);
  const out = p(t, K.cita - 0.25, 0.5, E.inOut);
  const k4 = wt("k4");
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, ...headline(76, "#1D1D1F") }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={K.cita - 0.3} words={ws("Así sería la web \n de una veterinaria \n de guardia.", k4, { grad: [7, 8] })} />
        </div>
      </div>
      <Place x={540} y={mix(2300, 980, inK) - out * 260} w={1440} h={952} scale={0.68 * mix(1, 1.04, p(t, K.web, 3, E.linear)) * mix(1, 0.85, out)} rx={mix(22, 3, inK)} opacity={1 - out} blur={out * 8}>
        <Navegador src="clips/escritorio-hero.mp4" desde={K.web} />
      </Place>
      <Etiqueta t={t} at={K.web + 0.6} out={K.cita - 0.3} top={1360} />
    </>
  );
};

const Ficha: React.FC<{ t: number; at: number; out: number; src: string; w: number; h: number; radio: number; from: [number, number]; to: [number, number]; ry: number }> = ({ t, at, out, src, w, h, radio, from, to, ry }) => {
  const k = Math.min(1.06, springy(t, at, { freq: 1.9, damping: 0.72 }));
  const o = p(t, at, 0.15) * (1 - p(t, out, 0.35, E.in));
  if (o <= 0.001) return null;
  const x = mix(from[0], to[0], k) + Math.sin(t * 0.9 + at) * 5;
  const y = mix(from[1], to[1], k) + Math.cos(t * 0.8 + at) * 6;
  return (
    <Place x={x} y={y} w={w} h={h} scale={mix(0.5, 1, Math.min(1, k))} ry={mix(ry * 3, ry, Math.min(1, k))} rx={mix(14, 3, Math.min(1, k))} z={mix(0, 60, Math.min(1, k))} opacity={o} zIndex={5}>
      <div style={{ width: w, height: h, borderRadius: radio, overflow: "hidden", boxShadow: "0 40px 70px -20px rgba(15,20,18,0.45), 0 0 0 1px rgba(0,0,0,0.05)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
    </Place>
  );
};

const PlanoCita: React.FC<{ t: number }> = ({ t }) => {
  if (t < K.cita - 0.1 || t > K.gatos + 0.5) return null;
  const inK = Math.min(1, springy(t, K.cita, { freq: 1.5, damping: 0.82 }));
  const out = p(t, K.gatos - 0.25, 0.5, E.inOut);
  const k5 = wt("k5");
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, ...headline(84, "#1D1D1F") }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={K.gatos - 0.3} words={ws("La cita, \n en dos pasos.", k5, { grad: [3, 4] })} />
        </div>
      </div>
      <Place x={540} y={mix(2500, 1160, inK) - out * 300} w={PHONE_W} h={PHONE_H} scale={1.16 * mix(1, 1.03, p(t, K.cita, 2.6, E.linear)) * mix(1, 0.85, out)} rx={mix(20, 3, inK)} ry={mix(-6, 4, p(t, K.cita, 2.6, E.inOutSoft))} opacity={1 - out} blur={out * 8}>
        <Phone statusDark={false} bg="#0F1412" shadow time="10:24">
          <Sequence from={fr(K.cita)} layout="none">
            <OffthreadVideo src={staticFile("clips/movil-cita.mp4")} trimBefore={48} muted style={{ width: 390, height: 844, display: "block" }} />
          </Sequence>
        </Phone>
      </Place>
      <Ficha t={t} at={11.5} out={K.gatos - 0.3} src="ui/chip-dia.png" w={170} h={212} radio={36} from={[540, 1200]} to={[205, 1080]} ry={6} />
      <Ficha t={t} at={12.9} out={K.gatos - 0.3} src="ui/chip-hora.png" w={280} h={135} radio={40} from={[540, 1300]} to={[860, 1330]} ry={-6} />
      <Etiqueta t={t} at={K.cita + 0.5} out={K.gatos - 0.3} top={1720} />
    </>
  );
};

const PlanoGatos: React.FC<{ t: number }> = ({ t }) => {
  if (t < K.gatos - 0.1 || t > K.end + 0.5) return null;
  const inK = p(t, K.gatos, 0.8, E.out);
  const out = p(t, K.end - 0.3, 0.5, E.inOut);
  const k6 = wt("k6");
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, ...headline(76, "#1D1D1F") }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: "translateY(-50%)" }}>
          <Words t={t} out={K.end - 0.35} words={ws("Y una sala de espera \n solo para gatos.", k6, { grad: [7] })} />
        </div>
      </div>
      <Place x={540} y={mix(2300, 980, inK) - out * 260} w={1440} h={952} scale={0.68 * mix(1.0, 1.06, p(t, K.gatos, 3, E.linear)) * mix(1, 0.85, out)} rx={mix(22, 3, inK)} ry={mix(8, -4, p(t, K.gatos, 2.8, E.inOutSoft))} opacity={1 - out} blur={out * 8}>
        <Navegador src="clips/escritorio-gatos.mp4" desde={K.gatos} />
      </Place>
      <Etiqueta t={t} at={K.gatos + 0.6} out={K.end - 0.35} top={1360} />
    </>
  );
};

export const Cierzo: React.FC<{ v: boolean }> = () => {
  const t = useT();
  const W = 1080, H = 1920;
  const k3 = wt("k3", 0);
  const toque = k3[7] + 0.05; // «toque»
  const day = p(t, K.dayFrom, 1.5, E.inOutSoft);
  const c = Math.round(mix(255, 29, day));
  const ink = `rgb(${c},${c},${Math.round(mix(255, 31, day))})`;
  const k7 = wt("k7");
  const k8 = wt("k8");
  return (
    <LayoutCtx.Provider value={{ W, H, v: true }}>
      <AbsoluteFill style={{ background: "#F5F5F7", overflow: "hidden" }}>
        <Sky t={t} W={W} H={H} k={day} />
        <Gancho t={t} toque={toque} ink={ink} noche={day < 0.5} />
        <PlanoWeb t={t} />
        <PlanoCita t={t} />
        <PlanoGatos t={t} />
        <EndCard
          t={t}
          start={K.end}
          logoAt={K.end + 0.1}
          tag={{ text: "¿Tienes una clínica?", times: k7, grad: [2] }}
          cta={{ text: "Escríbenos «WEB»", times: k8.slice(0, 2) }}
          ctaAt={k8[0]}
          pillAt={k8[2] - 0.1}
          clickAt={21.75}
          chips={["Diseño a medida", "Desde 600 € + IVA", "Primera llamada gratis"]}
        />
        <Audio src={staticFile("audio-cierzo.wav")} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
