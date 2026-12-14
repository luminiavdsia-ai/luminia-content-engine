import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useT } from "../lib/motion";
import { LightStage } from "../ui/Fx";
import { LayoutCtx } from "../ui/Scene";
import { Hook } from "./Hook";
import { SerenoScene } from "./SerenoScene";
import { Carousel } from "./Carousel";
import { Features } from "./Features";
import { EndCard } from "./End";
import { wt } from "./tl";

export const Calma: React.FC<{ v: boolean }> = ({ v }) => {
  const t = useT();
  const W = v ? 1080 : 1920;
  const H = v ? 1920 : 1080;
  const a6 = wt("a6", -0.05);
  const a7 = wt("a7", -0.05);
  return (
    <LayoutCtx.Provider value={{ W, H, v }}>
      <AbsoluteFill style={{ background: "#F5F5F7", overflow: "hidden" }}>
        <LightStage t={t} />
        <Hook t={t} />
        <SerenoScene t={t} />
        <Carousel t={t} />
        <Features t={t} />
        <EndCard
          t={t}
          start={27.15}
          logoAt={27.36}
          tag={{ text: v ? "Diseño de páginas web \n a medida." : "Diseño de páginas web a medida.", times: [a6[1], a6[2], a6[3], a6[4], a6[5], a6[6]], grad: [3, 4, 5] }}
          cta={{ text: "Pide tu presupuesto gratis", times: [a7[0], a7[1], a7[2], a7[3]] }}
          ctaAt={a7[0]}
          pillAt={a7[5] - 0.1}
          clickAt={34.6}
        />
        <Audio src={staticFile("audio-calma.wav")} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
