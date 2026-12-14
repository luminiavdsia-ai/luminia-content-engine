import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { TITULOS, TEXTO } from '../fuentes';
import { muelleSuave } from '../movimiento';
import type { Palabra } from '../tipos';

// Titular cinético: cada palabra sube desde una máscara, escalonada.
export const TituloCinetico: React.FC<{ texto: string; color: string; acento: string; tam?: number; retraso?: number }> = ({ texto, color, acento, tam = 104, retraso = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = texto.split(' ');
  return (
    <div style={{ fontFamily: TITULOS, fontWeight: 800, fontSize: tam, lineHeight: 0.98, letterSpacing: '-0.035em', color, display: 'flex', flexWrap: 'wrap', columnGap: tam * 0.24 }}>
      {palabras.map((p, i) => {
        const v = muelleSuave(f, fps, retraso + i * 3, 22);
        const resaltada = p.startsWith('*') && p.endsWith('*');
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: tam * 0.08 }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - v) * 105}%)`, color: resaltada ? acento : color }}>{resaltada ? p.slice(1, -1) : p}</span>
          </span>
        );
      })}
    </div>
  );
};

// Subtítulos palabra a palabra: bloques de hasta 6 palabras en 2 líneas, palabra activa resaltada.
export function agrupar(palabras: Palabra[], max = 6) {
  const grupos: Palabra[][] = [];
  let actual: Palabra[] = [];
  for (const p of palabras) {
    actual.push(p);
    const corte = /[.!?…]$/.test(p.texto) || (/[,;:]$/.test(p.texto) && actual.length >= 3) || actual.length >= max;
    if (corte) { grupos.push(actual); actual = []; }
  }
  if (actual.length) grupos.push(actual);
  return grupos;
}

export const Subtitulos: React.FC<{ palabras: Palabra[]; acento: string; ocultarDesde?: number }> = ({ palabras, acento, ocultarDesde }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (ocultarDesde !== undefined && t >= ocultarDesde) return null;
  const grupos = agrupar(palabras);
  const g = grupos.find((x) => t >= x[0].inicio - 0.05 && t <= x[x.length - 1].fin + 0.25);
  if (!g) return null;
  const entrada = muelleSuave(f, fps, Math.round(g[0].inicio * fps) - 2, 12);
  return (
    <div style={{ position: 'absolute', left: 80, right: 150, top: 1290, display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontFamily: TEXTO, fontWeight: 700, fontSize: 56, lineHeight: 1.15, letterSpacing: '-0.01em', opacity: entrada, transform: `translateY(${(1 - entrada) * 14}px)` }}>
      {g.map((p, i) => {
        const activa = t >= p.inicio && t < p.fin + 0.04;
        const dicha = t >= p.inicio;
        return (
          <span key={i} style={{ padding: '2px 12px', borderRadius: 12, background: activa ? acento : 'rgba(10,10,12,.55)', color: activa ? '#0b0b0d' : dicha ? '#fff' : 'rgba(255,255,255,.75)', boxShadow: '0 8px 24px rgba(0,0,0,.25)', transform: `scale(${activa ? 1.04 : 1})` }}>
            {p.texto}
          </span>
        );
      })}
    </div>
  );
};

// Etiqueta discreta mientras se ve la web.
export const Etiqueta: React.FC<{ visible: number }> = ({ visible }) => (
  <div style={{ position: 'absolute', left: 80, top: 286, opacity: visible, fontFamily: TEXTO, fontWeight: 600, fontSize: 26, letterSpacing: '0.02em', color: 'rgba(255,255,255,.9)', padding: '10px 18px', borderRadius: 999, background: 'rgba(10,10,12,.45)', border: '1px solid rgba(255,255,255,.18)', backdropFilter: 'blur(8px)' }}>
    Concepto de diseño
  </div>
);
