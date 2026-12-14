import React from 'react';
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import type { Plan } from './tipos';
import { Fondo } from './componentes/Fondo';
import { RenderEscena } from './componentes/Escenas';
import { Subtitulos, Etiqueta } from './componentes/Textos';
import { tramo } from './movimiento';

export const Pieza: React.FC<Plan> = (plan) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const cierre = plan.escenas.find((e) => e.tipo === 'cierre');
  const conWeb = plan.escenas.filter((e) => e.tipo === 'dispositivo' || e.tipo === 'pantalla');
  const enWeb = conWeb.some((e) => t >= e.inicio && t < e.fin);
  const etiqueta = plan.etiqueta !== false && enWeb ? tramo(f % 100000, 0, 1) : 0;
  return (
    <AbsoluteFill style={{ background: plan.paleta.fondo }}>
      <Fondo paleta={plan.paleta} />
      {plan.escenas.map((e, i) => (
        <Sequence key={i} from={Math.round(e.inicio * fps)} durationInFrames={Math.max(1, Math.round((e.fin - e.inicio) * fps))}>
          <RenderEscena escena={e} paleta={plan.paleta} />
        </Sequence>
      ))}
      {etiqueta > 0 && <Etiqueta visible={1} />}
      {!plan.escenas.some((e) => e.tipo === 'gancho' && t >= e.inicio && t < e.fin) && <Subtitulos palabras={plan.palabras} acento={plan.paleta.acento} ocultarDesde={cierre?.inicio} />}
      {plan.voz && <Audio src={staticFile(plan.voz.src)} volume={plan.voz.volumen ?? 1} />}
      {plan.musica && <Audio src={staticFile(plan.musica.src)} volume={plan.musica.volumen ?? 0.1} />}
    </AbsoluteFill>
  );
};
