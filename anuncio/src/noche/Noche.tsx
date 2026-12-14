import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { useT } from "../lib/motion";
import { LayoutCtx } from "../ui/Scene";
import { EndCard } from "../calma/End";
import { Sky } from "./Night";
import { Hook } from "./Hook";
import { Showcase } from "./Showcase";
import { Deck } from "./Deck";
import { Bento } from "./Bento";
import { wt } from "./tl";

export const Noche: React.FC<{ v: boolean }> = ({ v }) => {
  const t = useT();
  const W = v ? 1080 : 1920;
  const H = v ? 1920 : 1080;
  const c7 = wt("c7", -0.05);
  const c8 = wt("c8", -0.05);
  return (
    <LayoutCtx.Provider value={{ W, H, v }}>
      <AbsoluteFill style={{ background: "#F5F5F7", overflow: "hidden" }}>
        <Sky t={t} W={W} H={H} />
        <Hook t={t} />
        <Showcase t={t} />
        <Deck t={t} />
        <Bento t={t} />
        <EndCard
          t={t}
          start={24.95}
          logoAt={25.05}
          tag={{ text: "Webs que trabajan por ti.", times: c7.slice(1), grad: [3, 4] }}
          cta={{ text: "Pide tu presupuesto gratis", times: c8.slice(0, 4) }}
          ctaAt={c8[0]}
          pillAt={c8[5] - 0.1}
          clickAt={32.75}
        />
        <Audio src={staticFile("audio-noche.wav")} />
      </AbsoluteFill>
    </LayoutCtx.Provider>
  );
};
