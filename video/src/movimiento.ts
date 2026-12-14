import { Easing, interpolate, spring } from 'remotion';

// Curvas del sistema de movimiento de Luminia (las mismas de luminiadesign.com).
export const salida = Easing.bezier(0.16, 1, 0.3, 1);
export const entradaSalida = Easing.bezier(0.65, 0, 0.35, 1);
export const muelle = Easing.bezier(0.32, 0.72, 0, 1);

// Muelle suave, sin rebote apreciable.
export const muelleSuave = (frame: number, fps: number, retraso = 0, duracion = 26) =>
  spring({ frame: frame - retraso, fps, durationInFrames: duracion, config: { damping: 200, mass: 0.9 } });

export const tramo = (frame: number, desde: number, hasta: number, de = 0, a = 1, curva = salida) =>
  interpolate(frame, [desde, hasta], [de, a], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: curva });
