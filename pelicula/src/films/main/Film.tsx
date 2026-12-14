// Prototipo 4 de Luminia: «Así sería la web de tu clínica veterinaria», con la gramática de los vídeos de producto de Apple.
// - Frases cortas a dos tonos (gris + tinta) que aparecen subiendo y se van rápido; cada una es un golpe.
// - Dispositivos genéricos en 3D que suben inclinados (35° → 8°) y se asientan, con una órbita lenta.
// - Piezas reales de la interfaz (recortadas de la web) que se despegan de la pantalla, con el fondo apagado y desenfocado.
// - Cortes limpios en cada frase; dentro de cada plano todo se mueve despacio.
// Dos fondos: negro (Pro) y gris claro. La web es lo único con color.
import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fonts, mix, Music, Sfx } from '../../kit';
import { sfx } from '../../sfx';
import palabras from './palabras.json';

type Tema = { fondo: string; tinta: string; gris: string; claro: boolean };
export const OSCURO: Tema = { fondo: '#000000', tinta: '#F5F5F7', gris: '#86868B', claro: false };
export const CLARO: Tema = { fondo: '#F5F5F7', tinta: '#1D1D1F', gris: '#86868B', claro: true };

const VO = 6;
const fv = (s: number) => Math.round(s * 30) + VO;
const pal = (i: number) => fv(palabras[i].inicio) - 3;

// Planos (fotograma de inicio).
const P = { gancho: 0, pregunta: 68, portatil: 100, urgencias: 228, cita: 296, gatos: 378, cierre: 450, fin: 668 } as const;

export const JOINS: ({ at: number; len: number } | number)[] = [P.pregunta, { at: P.portatil, len: 30 }, P.urgencias, P.cita, P.gatos, P.cierre];

const llega = (f: number, de: number, dur = 14) => ease.out(clamp((f - de) / dur));
const muelle = (f: number, de: number) => spring({ frame: f - de, fps: 30, config: { damping: 15, stiffness: 140, mass: 0.9 } });

// Una frase de Apple: parte en gris y parte en tinta; cada parte entra subiendo y la frase se va deprisa.
const Frase: React.FC<{ partes: { texto: string; gris?: boolean; at: number; nueva?: boolean }[]; top: number; tam: number; sale?: number; tema: Tema; tinta?: string; gris?: string }> = ({ partes, top, tam, sale, tema, tinta, gris }) => {
  const f = useCurrentFrame();
  const fuera = sale === undefined ? 0 : ease.in(clamp((f - sale) / 8));
  if (sale !== undefined && f > sale + 9) return null;
  return (
    <div style={{ position: 'absolute', left: 56, right: 56, top, textAlign: 'center', fontFamily: fonts.inter, fontWeight: 600, fontSize: tam, lineHeight: 1.06, letterSpacing: tam >= 120 ? '-0.035em' : '-0.025em', opacity: 1 - fuera, transform: `translateY(${-24 * fuera}px)` }}>
      {partes.map((p, i) => {
        const v = llega(f, p.at, 16);
        return (
          <React.Fragment key={i}>
          {p.nueva && <br />}
          <span style={{ display: 'inline-block', color: p.gris ? (gris ?? tema.gris) : (tinta ?? tema.tinta), opacity: v, transform: `translateY(${mix(v, 34, 0)}px)`, marginRight: i < partes.length - 1 ? '0.25em' : 0 }}>
            {p.texto}
          </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

const Etiqueta: React.FC<{ top: number; desde: number; tema: Tema }> = ({ top, desde, tema }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: fonts.inter, fontWeight: 500, fontSize: 26, color: tema.gris, opacity: llega(f, desde, 12) }}>
      Concepto de diseño · Veterinaria Cierzo
    </div>
  );
};

// Pantalla con vídeo de la web.
const Video: React.FC<{ src: string; desde?: number; radio: number }> = ({ src, desde = 0, radio }) => (
  <div style={{ position: 'absolute', inset: 0, borderRadius: radio, overflow: 'hidden', background: '#0F1412' }}>
    <OffthreadVideo src={staticFile(src)} trimBefore={desde} muted style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
    {/* reflejo del cristal, casi imperceptible */}
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 38%)' }} />
  </div>
);

// Portátil genérico (sin marca): tapa con marco fino y base de aluminio vista en perspectiva.
const Portatil: React.FC<{ src: string; desde?: number; rx: number; ry: number; s: number; y: number; tema: Tema }> = ({ src, desde, rx, ry, s, y, tema }) => {
  const W = 820, H = 522, borde = 13;
  return (
    <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: '50% 40%' }}>
      <div style={{ position: 'absolute', left: 540 - W / 2, top: 1180 - H + y, width: W, height: H, transformStyle: 'preserve-3d', transformOrigin: '50% 100%', transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})` }}>
        {/* sombra en el suelo */}
        <div style={{ position: 'absolute', left: -60, right: -60, top: H - 10, height: 300, transform: 'rotateX(90deg)', transformOrigin: '50% 0', background: `radial-gradient(50% 50% at 50% 40%, rgba(0,0,0,${tema.claro ? 0.22 : 0.6}), rgba(0,0,0,0))`, filter: 'blur(18px)' }} />
        {/* base */}
        <div style={{ position: 'absolute', left: -34, width: W + 68, top: H, height: 400, transformOrigin: '50% 0', transform: 'rotateX(90deg)', borderRadius: '6px 6px 26px 26px', background: 'linear-gradient(180deg, #3a3a3d 0%, #2b2b2e 60%, #232325 100%)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.10)' }}>
          <div style={{ position: 'absolute', left: 70, right: 70, top: 36, height: 190, borderRadius: 10, background: '#18181a' }} />
          <div style={{ position: 'absolute', left: '50%', width: 300, marginLeft: -150, top: 246, height: 132, borderRadius: 12, background: '#323235', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)' }} />
        </div>
        {/* tapa */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 26, background: '#0b0b0c', boxShadow: 'inset 0 0 0 2px #3c3c3f, inset 0 0 0 3px #0b0b0c' }}>
          <div style={{ position: 'absolute', inset: borde }}>
            <Video src={src} desde={desde} radio={12} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Móvil genérico: marco con canto iluminado y pantalla con esquinas grandes.
const Movil: React.FC<{ src: string; desde?: number; rx: number; ry: number; s: number; y: number; tema: Tema; children?: React.ReactNode }> = ({ src, desde, rx, ry, s, y, tema, children }) => {
  const W = 440, H = 900;
  return (
    <AbsoluteFill style={{ perspective: 2400 }}>
      <div style={{ position: 'absolute', left: 540 - W / 2, top: 1090 - H / 2 + y, width: W, height: H, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})` }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 72, background: '#121214', boxShadow: `inset 0 0 0 3px #4a4a4e, inset 0 0 0 5px #121214, 0 60px 120px rgba(0,0,0,${tema.claro ? 0.28 : 0.7})` }}>
          <div style={{ position: 'absolute', inset: 14 }}>
            <Video src={src} desde={desde} radio={58} />
          </div>
          <div style={{ position: 'absolute', left: '50%', top: 30, width: 26, height: 26, marginLeft: -13, borderRadius: 13, background: '#050506' }} />
        </div>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Pieza real de la interfaz que sale de la pantalla.
const Pieza: React.FC<{ src: string; w: number; h: number; radio: number; x: number; y: number; de: number; desdeX?: number; desdeY?: number; giro?: number }> = ({ src, w, h, radio, x, y, de, desdeX = 0, desdeY = 0, giro = 0 }) => {
  const f = useCurrentFrame();
  const m = muelle(f, de);
  if (f < de) return null;
  return (
    <div style={{ position: 'absolute', left: mix(m, desdeX, x) - w / 2, top: mix(m, desdeY, y) - h / 2, width: w, height: h, borderRadius: radio, overflow: 'hidden', opacity: clamp(m * 2), transform: `translateZ(${mix(m, 0, 140)}px) scale(${mix(m, 0.7, 1)}) rotate(${mix(m, 0, giro)}deg)`, boxShadow: `0 ${mix(m, 4, 40)}px ${mix(m, 10, 80)}px rgba(0,0,0,0.45)` }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};

// ——— Planos ———

const Gancho: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.04 * clamp(f / 68)})` }}>
      <Frase tema={tema} top={760} tam={128} partes={[{ texto: 'Tu clínica abre', gris: true, at: -8 }, { texto: 'toda la noche.', at: pal(3) }]} />
    </AbsoluteFill>
  );
};

const Pregunta: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  const g = f + P.pregunta;
  const subir = ease.inOut(clamp((g - P.portatil + 4) / 18));
  return (
    <AbsoluteFill style={{ transform: `translateY(${-470 * subir}px) scale(${1 + 0.03 * clamp(f / 32) - 0.4 * subir})`, opacity: 1 - clamp((g - P.portatil - 4) / 10) }}>
      <Frase tema={tema} top={820} tam={170} partes={[{ texto: '¿Y tu web?', at: pal(6) - P.pregunta }]} />
    </AbsoluteFill>
  );
};

const PlanoPortatil: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  const sube = ease.out(clamp(f / 42));
  const orbita = ease.glide(clamp(f / (P.urgencias - P.portatil)));
  const r = (g: number) => g - P.portatil;
  return (
    <AbsoluteFill>
      <Portatil tema={tema} src="clips/cierzo-hero.mp4" rx={mix(sube, 40, 19) - 3 * orbita} ry={mix(orbita, -9, 7)} s={mix(sube, 0.82, 1) + 0.04 * orbita} y={mix(sube, 900, 0)} />
      <Frase tema={tema} top={300} tam={104} sale={r(P.urgencias - 6)} partes={[{ texto: 'Así sería la web', at: r(pal(9)) }]} />
      <Frase tema={tema} top={430} tam={46} sale={r(P.urgencias - 6)} partes={[{ texto: 'de una veterinaria de guardia en Zaragoza.', gris: true, at: r(pal(13)) }]} />
      <Etiqueta tema={tema} top={1360} desde={40} />
    </AbsoluteFill>
  );
};

// Macro: la cámara está dentro de la pantalla; el botón real se despega y se pulsa.
const PlanoUrgencias: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  const r = (g: number) => g - P.urgencias;
  const t = clamp(f / (P.cita - P.urgencias));
  const Wv = mix(ease.glide(t), 3250, 3600);
  const Hv = Wv * 0.625;
  const cy = 1120;
  const apaga = ease.out(clamp((f - 8) / 16));
  const bw = Wv * 0.157 * 1.04, bh = (bw * 171) / 678;
  const toque = r(fv(8.94) - 2);
  const pulsa = f < toque ? 1 : 1 - 0.05 * Math.sin(clamp((f - toque) / 8) * Math.PI);
  const onda = clamp((f - toque) / 22);
  return (
    <AbsoluteFill style={{ background: '#0F1412' }}>
      <div style={{ position: 'absolute', left: 540 - 0.147 * Wv, top: cy - 0.637 * Hv, width: Wv, height: Hv }}>
        <OffthreadVideo src={staticFile('clips/cierzo-hero.mp4')} trimBefore={110} muted style={{ width: '100%', height: '100%', filter: `brightness(${1 - 0.62 * apaga}) blur(${9 * apaga}px)` }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 820, background: 'linear-gradient(180deg, #0F1412 0%, #0F1412 55%, rgba(15,20,18,0) 100%)', opacity: apaga }} />
      {f >= toque && <div style={{ position: 'absolute', left: 540 - bw / 2 - 60 * onda, top: cy - bh / 2 - 60 * onda, width: bw + 120 * onda, height: bh + 120 * onda, borderRadius: 999, border: '3px solid rgba(233,168,58,0.8)', opacity: 1 - onda }} />}
      <div style={{ position: 'absolute', left: 540 - bw / 2, top: cy - bh / 2, width: bw, height: bh, borderRadius: 999, overflow: 'hidden', transform: `translateY(${-14 * apaga}px) scale(${(1 + 0.1 * apaga) * pulsa})`, boxShadow: `0 ${40 * apaga}px ${90 * apaga}px rgba(0,0,0,0.6)` }}>
        <Img src={staticFile('ui/boton-urgencias.png')} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
      <Frase tema={tema} tinta="#F5F5F7" gris="#A3ABA4" top={330} tam={120} sale={r(P.cita - 6)} partes={[{ texto: 'Urgencias,', gris: true, at: r(pal(20)) }, { texto: 'a un toque.', at: r(pal(21)), nueva: true }]} />
    </AbsoluteFill>
  );
};

const PlanoCita: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  const r = (g: number) => g - P.cita;
  const sube = ease.out(clamp(f / 32));
  const orbita = ease.glide(clamp(f / (P.gatos - P.cita)));
  return (
    <AbsoluteFill>
      <Movil tema={tema} src="clips/cierzo-c.mp4" desde={24} rx={mix(sube, 35, 6) - 2 * orbita} ry={mix(orbita, 10, -8)} s={mix(sube, 0.8, 1) + 0.03 * orbita} y={mix(sube, 800, 0)}>
        <Pieza src="ui/chip-dia.png" w={176} h={219} radio={34} x={-60} y={330} desdeX={170} desdeY={560} de={21} giro={-4} />
        <Pieza src="ui/chip-hora.png" w={288} h={139} radio={36} x={480} y={600} desdeX={120} desdeY={760} de={63} giro={3} />
      </Movil>
      <Frase tema={tema} top={330} tam={120} sale={r(P.gatos - 6)} partes={[{ texto: 'La cita,', gris: true, at: r(pal(24)) }, { texto: 'en dos.', at: r(pal(26)) }]} />
      <Etiqueta tema={tema} top={1580} desde={30} />
    </AbsoluteFill>
  );
};

const PlanoGatos: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  const r = (g: number) => g - P.gatos;
  const t = ease.glide(clamp(f / (P.cierre - P.gatos)));
  const entra = ease.out(clamp(f / 20));
  return (
    <AbsoluteFill>
      <Portatil tema={tema} src="clips/cierzo-d.mp4" rx={mix(entra, 22, 18)} ry={mix(t, 22, 12)} s={mix(t, 0.94, 1.02)} y={mix(entra, 60, 0)} />
      <Frase tema={tema} top={300} tam={96} sale={r(P.cierre - 6)} partes={[{ texto: 'Una sala de espera', gris: true, at: 0 }, { texto: 'solo para gatos.', at: r(pal(33)), nueva: true }]} />
      <Etiqueta tema={tema} top={1360} desde={10} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{ tema: Tema }> = ({ tema }) => {
  const f = useCurrentFrame();
  const r = (g: number) => g - P.cierre;
  const p = clamp(f / (P.fin - P.cierre));
  const url = r(fv(17.25) + 4);
  const gratis = r(fv(18.93) - 3);
  const web = r(pal(43));
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * p})`, willChange: 'transform' }}>
      <Frase tema={tema} top={600} tam={88} partes={[{ texto: '¿Quieres una web así', gris: true, at: r(pal(36)) }, { texto: 'para tu clínica?', at: r(pal(40)), nueva: true }]} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 900, textAlign: 'center', fontFamily: fonts.inter, fontWeight: 600, fontSize: 56, letterSpacing: '-0.02em', color: tema.tinta, opacity: llega(f, web), transform: `translateY(${mix(llega(f, web), 24, 0)}px)` }}>
        Escríbenos «WEB»
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', opacity: llega(f, url), transform: `translateY(${mix(llega(f, url), 24, 0)}px)` }}>
        <div style={{ padding: '22px 44px', borderRadius: 999, background: tema.tinta, color: tema.fondo, fontFamily: fonts.inter, fontWeight: 600, fontSize: 40, letterSpacing: '-0.01em' }}>luminiadesign.com</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', fontFamily: fonts.inter, fontWeight: 500, fontSize: 32, color: tema.gris, opacity: llega(f, gratis) }}>
        La primera llamada es gratis
      </div>
      <Img src={staticFile(tema.claro ? 'luminia-logo-oscuro.svg' : 'luminia-logo.svg')} style={{ position: 'absolute', left: 540 - 130, top: 1330, width: 260, opacity: llega(f, gratis + 12, 18) }} />
    </AbsoluteFill>
  );
};

const Pelicula: React.FC<{ tema: Tema }> = ({ tema }) => (
  <AbsoluteFill style={{ background: tema.fondo }}>
    <Sequence from={P.gancho} durationInFrames={P.pregunta}><Gancho tema={tema} /></Sequence>
    <Sequence from={P.portatil} durationInFrames={P.urgencias - P.portatil}><PlanoPortatil tema={tema} /></Sequence>
    <Sequence from={P.pregunta} durationInFrames={P.portatil + 26 - P.pregunta}><Pregunta tema={tema} /></Sequence>
    <Sequence from={P.urgencias} durationInFrames={P.cita - P.urgencias}><PlanoUrgencias tema={tema} /></Sequence>
    <Sequence from={P.cita} durationInFrames={P.gatos - P.cita}><PlanoCita tema={tema} /></Sequence>
    <Sequence from={P.gatos} durationInFrames={P.cierre - P.gatos}><PlanoGatos tema={tema} /></Sequence>
    <Sequence from={P.cierre}><Cierre tema={tema} /></Sequence>
    <Sequence from={VO}><Audio src={staticFile('voz/cierzo.mp3')} /></Sequence>
    <Music src="music/bed.mp3" startFrom={3.95} volume={0.15} fadeIn={8} fadeOut={40} />
    <Sfx at={fv(8.94) - 2} {...sfx['mixkit-3124']} volume={0.45} />
    <Sfx at={P.cita + 21} {...sfx['mixkit-3124']} volume={0.3} />
    <Sfx at={P.cita + 63} {...sfx['mixkit-3124']} volume={0.3} />
  </AbsoluteFill>
);

export const Film: React.FC = () => <Pelicula tema={OSCURO} />;
export const FilmClaro: React.FC = () => <Pelicula tema={CLARO} />;
export const duration = P.fin;
