import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useT } from "../lib/motion";
import { DarkStage } from "../ui/Fx";
import { LayoutCtx } from "../ui/Scene";
import { EndCard } from "../calma/End";
import { Opening } from "./Opening";
import { Montage } from "./Montage";
import { Middle } from "./Middle";
import { Slams } from "./Slams";
import { wt } from "./tl";

export const Intenso: React.FC<{ v: boolean }> = ({ v }) => {
  const t = useT();
  const W = v ? 1080 : 1920;
  const H = v ? 1920 : 1080;
  const b9 = wt("b9", -0.05);
  const b10 = wt("b10", -0.05);
  return (
    <LayoutCtx.Provider value={{ W, H, v }}>
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <DarkStage t={t} intensity={t > 22.4 ? 1 : 0.8} />
        <Opening t={t} />
        <Montage t={t} />
        <Middle t={t} />
        <Slams t={t} />
        <EndCard
          t={t}
          dark
          start={22.42}
          logoAt={22.52}
          tag={{ text: v ? "Webs que no se parecen \n a ninguna otra." : "Webs que no se parecen a ninguna otra.", times: b9.slice(1), grad: [6, 7] }}
          cta={{ text: "Pide tu presupuesto gratis", times: [25.95, 26.02, 26.09, 26.16] }}
          ctaAt={25.95}
          pillAt={b10[0] - 0.1}
          clickAt={27.95}
        />
        <Audio src={staticFile("audio-intenso.wav")} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
