import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { TITULOS, TEXTO } from '../fuentes';
import { muelleSuave, tramo } from '../movimiento';

// Tarjeta final de Luminia con la llamada a la acción.
export const Cierre: React.FC<{ pantalla: string; url: string }> = ({ pantalla, url }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fondo = tramo(f, 0, 14);
  const logo = muelleSuave(f, fps, 4, 24);
  const texto = muelleSuave(f, fps, 10, 24);
  const boton = muelleSuave(f, fps, 18, 24);
  const brillo = 30 + Math.sin(f / 18) * 6;
  return (
    <AbsoluteFill style={{ opacity: fondo }}>
      <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% ${brillo}%, #1a2550 0%, #060E22 68%)` }} />
      <Img src={staticFile('marca/luminia-simbolo.svg')} style={{ position: 'absolute', right: -120, bottom: 220, width: 720, opacity: 0.12 * logo, transform: `rotate(${-8 + f * 0.05}deg) scale(${0.9 + logo * 0.1})`, borderRadius: 160 }} />
      <div style={{ position: 'absolute', left: 80, right: 150, top: 560 }}>
        <Img src={staticFile('marca/luminia-logo.svg')} style={{ width: 330, opacity: logo, transform: `translateY(${(1 - logo) * 30}px)` }} />
        <div style={{ marginTop: 70, fontFamily: TITULOS, fontWeight: 800, fontSize: 96, lineHeight: 1, letterSpacing: '-0.035em', color: '#F1F2F7', opacity: texto, transform: `translateY(${(1 - texto) * 40}px)` }}>{pantalla}</div>
        <div style={{ marginTop: 60, display: 'inline-flex', alignItems: 'center', gap: 18, padding: '26px 40px', borderRadius: 999, background: '#F1F2F7', color: '#060E22', fontFamily: TEXTO, fontWeight: 700, fontSize: 44, opacity: boton, transform: `scale(${0.92 + boton * 0.08})` }}>
          {url}
        </div>
        <div style={{ marginTop: 34, fontFamily: TEXTO, fontSize: 32, color: '#A6AEF0', opacity: boton }}>Llamada inicial gratis · 30 min</div>
      </div>
    </AbsoluteFill>
  );
};
