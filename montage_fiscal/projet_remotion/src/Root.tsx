import React from "react";
import { Composition } from "remotion";
import { Montage } from "./Composition";
import { FPS, H, TOTAL, W } from "./timeline";
import "./theme";

export const RemotionRoot: React.FC = () => {
  return <Composition id="Montage" component={Montage} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />;
};
