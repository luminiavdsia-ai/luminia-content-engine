import React from 'react';
import { Composition } from 'remotion';
import { Pieza } from './Pieza';
import type { Plan } from './tipos';
import { fuentesListas } from './fuentes';
import demo from '../public/planes/demo.json';

fuentesListas.catch(() => {});

export const Root: React.FC = () => (
  <Composition
    id="Pieza"
    component={Pieza as unknown as React.FC<Record<string, unknown>>}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={30 * 25}
    defaultProps={demo as unknown as Record<string, unknown>}
    calculateMetadata={async ({ props }) => {
      await fuentesListas;
      const p = props as unknown as Plan;
      return { durationInFrames: Math.round(p.duracion * (p.fps ?? 30)), fps: p.fps ?? 30 };
    }}
  />
);
