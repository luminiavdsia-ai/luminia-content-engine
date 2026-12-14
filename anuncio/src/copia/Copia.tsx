import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useT } from "../lib/motion";
import { DarkStage } from "../ui/Fx";
import { LayoutCtx } from "../ui/Scene";
import { EndCard } from "../calma/End";
import { Hook } from "./Hook";
import { Montage } from "./Montage";
import { Demos } from "./Demos";
import { Copies } from "./Copies";
import { bar, wt } from "./tl";

export const Copia: React.FC<{ v: boolean }> = ({ v }) => {
  const t = useT();
  const W = v ? 1080 : 1920;
  const H = v ? 1920 : 1080;
  const d8 = wt("d8", -0.05);
  const d10 = wt("d10", -0.05);
  return (
    <LayoutCtx.Provider value={{ W, H, v }}>
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <DarkStage t={t} glow={t > bar(9) - 0.2 ? "rgba(70,86,200,0.32)" : "rgba(255,90,60,0.2)"} intensity={0.9} />
        <Hook t={t} />
        <Montage t={t} />
        <Demos t={t} />
        <Copies t={t} />
        <EndCard
          t={t}
          dark
          start={bar(9) - 0.05}
          logoAt={bar(9) + 0.03}
          tag={{ text: v ? "Webs que otros \n quieren copiar." : "Webs que otros quieren copiar.", times: d8.slice(1), grad: [3, 4] }}
          cta={{ text: "Pide tu presupuesto gratis", times: [24.55, 24.62, 24.69, 24.76] }}
          ctaAt={24.55}
          pillAt={d10[0] - 0.1}
          clickAt={26.95}
        />
        <Audio src={staticFile("audio-copia.wav")} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
