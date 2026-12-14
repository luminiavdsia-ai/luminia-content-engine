import React from 'react';
import { Video } from '@remotion/media';
import { staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Movimiento } from '../tipos';
import { tramo, entradaSalida } from '../movimiento';

// Grabación de la web dentro de un marco o a pantalla completa, con encuadre animado.
// caja: tamaño en píxeles del hueco donde va; aspecto: ancho/alto de la grabación.
export const Clip: React.FC<{ src: string; duracion: number; movimiento: Movimiento; caja: { w: number; h: number }; aspecto: number; enfoque?: { x: number; y: number; escala: number }; alinear?: 'arriba' | 'centro' }> = ({ src, duracion, movimiento, caja, aspecto, enfoque, alinear = 'arriba' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = duracion * fps;
  let escala = 1, x = 50, y = 50;
  if (movimiento === 'acercar' && enfoque) {
    const p = tramo(f, total * 0.15, total * 0.75, 0, 1, entradaSalida);
    escala = 1 + (enfoque.escala - 1) * p; x = 50 + (enfoque.x - 50) * p; y = 50 + (enfoque.y - 50) * p;
  } else if (movimiento === 'deriva') {
    escala = 1.04 + (f / total) * 0.05;
  }
  // Cálculo de "cover": el vídeo llena la caja sin deformarse.
  const ancho = Math.max(caja.w, caja.h * aspecto);
  const alto = ancho / aspecto;
  const izq = (caja.w - ancho) / 2;
  const arriba = alinear === 'arriba' ? 0 : (caja.h - alto) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: caja.w, height: caja.h, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: caja.w, height: caja.h, transform: `scale(${escala})`, transformOrigin: `${x}% ${y}%` }}>
        <Video src={staticFile(src)} muted style={{ position: 'absolute', left: izq, top: arriba, width: ancho, height: alto }} />
      </div>
    </div>
  );
};
