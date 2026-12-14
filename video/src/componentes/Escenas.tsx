import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Escena, Paleta } from '../tipos';
import { Clip } from './Clip';
import { Portatil, Movil } from './Marcos';
import { TituloCinetico } from './Textos';
import { Cierre } from './Cierre';
import { TEXTO } from '../fuentes';
import { muelleSuave, tramo, entradaSalida } from '../movimiento';

// Entrada común: la escena llega con un muelle (escala, desenfoque y opacidad) y sale con un fundido corto.
const Entrada: React.FC<{ duracion: number; children: React.ReactNode; variante?: 'escala' | 'subir' }> = ({ duracion, children, variante = 'escala' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = muelleSuave(f, fps, 0, 20);
  const salidaP = tramo(f, duracion * fps - 6, duracion * fps, 0, 1, entradaSalida);
  const transform = variante === 'subir' ? `translateY(${(1 - v) * 120}px)` : `scale(${0.94 + v * 0.06 + salidaP * 0.02})`;
  return <AbsoluteFill style={{ opacity: Math.min(v * 1.4, 1) * (1 - salidaP), filter: `blur(${(1 - v) * 14}px)`, transform }}>{children}</AbsoluteFill>;
};

const Rotulo: React.FC<{ texto: string; acento: string }> = ({ texto, acento }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = muelleSuave(f, fps, 10, 20);
  return (
    <div style={{ position: 'absolute', left: 80, top: 360, display: 'flex', alignItems: 'center', gap: 16, opacity: v, transform: `translateX(${(1 - v) * -30}px)`, fontFamily: TEXTO, fontWeight: 700, fontSize: 40, color: '#fff' }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: acento, boxShadow: `0 0 0 8px ${acento}33` }} />
      {texto}
    </div>
  );
};

export const RenderEscena: React.FC<{ escena: Escena; paleta: Paleta }> = ({ escena, paleta }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = escena.fin - escena.inicio;

  if (escena.tipo === 'gancho') {
    return (
      <AbsoluteFill>
        {escena.clip && (
          <Entrada duracion={dur} variante="subir">
            <div style={{ position: 'absolute', left: 60, top: 800, width: 960, height: 600, borderRadius: 28, overflow: 'hidden', boxShadow: '0 60px 120px -30px rgba(0,0,0,.6)', transform: `rotate(${-2 + muelleSuave(f, fps, 0, 30) * 2}deg)` }}>
              <Clip src={escena.clip} duracion={dur} movimiento="deriva" caja={{ w: 960, h: 600 }} aspecto={escena.aspecto ?? 1.6} />
              <div style={{ position: 'absolute', left: 20, bottom: 20, fontFamily: TEXTO, fontWeight: 600, fontSize: 24, color: '#fff', padding: '8px 16px', borderRadius: 999, background: 'rgba(10,10,12,.55)', border: '1px solid rgba(255,255,255,.18)' }}>Concepto de diseño</div>
            </div>
          </Entrada>
        )}
        <div style={{ position: 'absolute', left: 80, right: 150, top: 300 }}>
          <TituloCinetico texto={escena.texto} color={paleta.texto} acento={paleta.acento} tam={112} />
        </div>
      </AbsoluteFill>
    );
  }

  if (escena.tipo === 'dispositivo') {
    const v = muelleSuave(f, fps, 0, 30);
    const giro = escena.movimiento === 'girar' ? tramo(f, 0, dur * fps, -16, 10, entradaSalida) : 0;
    const flota = Math.sin(f / 30) * 8;
    const portatil = escena.marco === 'portatil';
    return (
      <Entrada duracion={dur} variante="subir">
        <AbsoluteFill style={{ perspective: 2400, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ transform: `translateY(${flota + (portatil ? -150 : 70)}px) rotateX(${(1 - v) * 22}deg) rotateY(${giro}deg) scale(${0.9 + v * 0.1})`, transformStyle: 'preserve-3d' }}>
            {portatil
              ? <Portatil ancho={940}><Clip src={escena.clip} duracion={dur} movimiento={escena.movimiento} enfoque={escena.enfoque} caja={{ w: 940 - 940 * 0.036, h: 940 * 0.625 }} aspecto={escena.aspecto ?? 1.6} /></Portatil>
              : <Movil ancho={440}><Clip src={escena.clip} duracion={dur} movimiento={escena.movimiento} enfoque={escena.enfoque} caja={{ w: 440 - 440 * 0.06, h: 440 * (844 / 390) }} aspecto={escena.aspecto ?? 390 / 844} /></Movil>}
          </div>
        </AbsoluteFill>
        {escena.rotulo && <Rotulo texto={escena.rotulo} acento={paleta.acento} />}
      </Entrada>
    );
  }

  if (escena.tipo === 'pantalla') {
    return (
      <Entrada duracion={dur}>
        <Clip src={escena.clip} duracion={dur} movimiento={escena.movimiento} enfoque={escena.enfoque} caja={{ w: 1080, h: 1920 }} aspecto={escena.aspecto ?? 1.6} />
        <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(0,0,0,.55) 0%, transparent 30%, transparent 75%, rgba(0,0,0,.35) 100%)' }} />
        {escena.rotulo && <Rotulo texto={escena.rotulo} acento={paleta.acento} />}
      </Entrada>
    );
  }

  if (escena.tipo === 'texto') {
    return (
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 150px 0 80px' }}>
        <TituloCinetico texto={escena.texto} color={paleta.texto} acento={paleta.acento} tam={112} />
        {escena.subtexto && <div style={{ marginTop: 40, fontFamily: TEXTO, fontSize: 40, color: paleta.texto, opacity: tramo(f, 12, 26) * 0.8 }}>{escena.subtexto}</div>}
      </AbsoluteFill>
    );
  }

  return <Cierre pantalla={escena.pantalla} url={escena.url} />;
};
