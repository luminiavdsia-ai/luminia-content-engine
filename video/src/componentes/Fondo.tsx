import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Paleta } from '../tipos';

// Fondo limpio con degradado sutil y grano fino; la luz deriva despacio para que nunca esté quieto.
export const Fondo: React.FC<{ paleta: Paleta }> = ({ paleta }) => {
  const f = useCurrentFrame();
  const x = 50 + Math.sin(f / 140) * 18;
  const y = 30 + Math.cos(f / 170) * 10;
  return (
    <AbsoluteFill style={{ background: paleta.fondo }}>
      <AbsoluteFill style={{ background: `radial-gradient(120% 70% at ${x}% ${y}%, ${paleta.fondo2} 0%, ${paleta.fondo} 62%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${100 - x}% 92%, ${paleta.acento}22 0%, transparent 70%)` }} />
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 6}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")` }} />
    </AbsoluteFill>
  );
};
