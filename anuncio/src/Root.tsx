import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import "./lib/fonts";
import { SITES } from "./sites";
import { Calma } from "./calma/Calma";
import { Intenso } from "./intenso/Intenso";
import { Noche } from "./noche/Noche";
import { Copia } from "./copia/Copia";
import { Cierzo } from "./cierzo/Cierzo";
import { Escaparate } from "./cierzo/Escaparate";
import { Video } from "./formato/Video";
import type { PlanVideo } from "./formato/tipos";
import { Forja } from "./sites/Forja";
import { TorqueQuote } from "./sites/Torque";
import { Ascua } from "./sites/Ascua";

const SitePreview: React.FC<{ site: string; m: boolean; scroll: number; t: number }> = ({ site, m, scroll, t }) => {
  const S = SITES[site];
  return (
    <AbsoluteFill style={{ background: "#ddd", overflow: "hidden" }}>
      <div style={{ transform: `translateY(${-scroll}px)` }}>
        <S.C t={t} m={m} s={{ day: 1, slot: 1, sel: 1, price: 1 }} />
      </div>
    </AbsoluteFill>
  );
};

const Measure: React.FC = () => (
  <AbsoluteFill style={{ background: "#222", flexDirection: "row", gap: 40 }}>
    <div data-root="forja" style={{ width: 1440 }}><Forja t={10} /></div>
    <div data-root="quote" style={{ width: 600 }}><TorqueQuote s={{ sel: 1, price: 1 }} /></div>
    <div data-root="ascua" style={{ width: 1440 }}><Ascua t={10} /></div>
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Video"
      component={Video}
      width={1080}
      height={1920}
      fps={60}
      durationInFrames={60}
      defaultProps={{ plan: { planos: [], total: 1 } as unknown as PlanVideo }}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, Math.ceil((props.plan.total ?? 1) * 60)) })}
    />
    <Composition id="Cierzo-intensa" component={Escaparate} width={1080} height={1920} fps={60} durationInFrames={1080} defaultProps={{ modo: "intensa" as const }} />
    <Composition id="Cierzo-suave" component={Escaparate} width={1080} height={1920} fps={60} durationInFrames={1104} defaultProps={{ modo: "suave" as const }} />
    <Composition id="Cierzo-9x16" component={Cierzo} width={1080} height={1920} fps={60} durationInFrames={1380} defaultProps={{ v: true }} />
    <Composition id="Calma-16x9" component={Calma} width={1920} height={1080} fps={60} durationInFrames={2160} defaultProps={{ v: false }} />
    <Composition id="Calma-9x16" component={Calma} width={1080} height={1920} fps={60} durationInFrames={2160} defaultProps={{ v: true }} />
    <Composition id="Intenso-16x9" component={Intenso} width={1920} height={1080} fps={60} durationInFrames={1770} defaultProps={{ v: false }} />
    <Composition id="Intenso-9x16" component={Intenso} width={1080} height={1920} fps={60} durationInFrames={1770} defaultProps={{ v: true }} />
    <Composition id="Noche-16x9" component={Noche} width={1920} height={1080} fps={60} durationInFrames={2070} defaultProps={{ v: false }} />
    <Composition id="Noche-9x16" component={Noche} width={1080} height={1920} fps={60} durationInFrames={2070} defaultProps={{ v: true }} />
    <Composition id="Copia-16x9" component={Copia} width={1920} height={1080} fps={60} durationInFrames={1710} defaultProps={{ v: false }} />
    <Composition id="Copia-9x16" component={Copia} width={1080} height={1920} fps={60} durationInFrames={1710} defaultProps={{ v: true }} />
    <Composition id="Measure" component={Measure} width={3600} height={3000} fps={60} durationInFrames={60} />
    <Composition id="SiteDesk" component={SitePreview} width={1440} height={2600} fps={60} durationInFrames={60} defaultProps={{ site: "sereno", m: false, scroll: 0, t: 10 }} />
    <Composition id="SiteMobile" component={SitePreview} width={390} height={2200} fps={60} durationInFrames={60} defaultProps={{ site: "sereno", m: true, scroll: 0, t: 10 }} />
  </>
);
