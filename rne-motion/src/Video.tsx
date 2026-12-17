import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, clamp } from "./ui";
import {
  S1Hook, S2Problem, S3Opportunity, S4Calendar, S5Scope,
  S6Amnesty, S7PatenteRne, S8Separate, S9Conclusion, S10Cta,
} from "./scenes";

export const SCENES: [React.FC, number][] = [
  [S1Hook, 420],
  [S2Problem, 480],
  [S3Opportunity, 300],
  [S4Calendar, 660],
  [S5Scope, 540],
  [S6Amnesty, 600],
  [S7PatenteRne, 600],
  [S8Separate, 480],
  [S9Conclusion, 420],
  [S10Cta, 300],
];
export const TOTAL = SCENES.reduce((a, [, d]) => a + d, 0);

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg} 0%, ${C.bg2} 100%)` }}>
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 900,
        background: `radial-gradient(circle, ${C.red}55 0%, transparent 70%)`,
        left: -300 + Math.sin(t / 3) * 120, top: -200 + Math.cos(t / 4) * 120 }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: 1000,
        background: `radial-gradient(circle, ${C.blue}40 0%, transparent 70%)`,
        right: -400 + Math.cos(t / 3.5) * 140, bottom: -300 + Math.sin(t / 5) * 140 }} />
      <AbsoluteFill style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px)",
        backgroundSize: "90px 90px",
        backgroundPosition: `0px ${(f * 0.6) % 90}px`,
      }} />
    </AbsoluteFill>
  );
};

const Chrome: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 90, left: 90, right: 90, display: "flex",
        justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 22, height: 22, borderRadius: 22, background: C.red, boxShadow: `0 0 20px ${C.red}` }} />
          <div style={{ fontSize: 38, fontWeight: 900, color: C.white }}>عفو RNE</div>
        </div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.gold }}>قانون المالية 2027</div>
      </div>
      <div style={{ position: "absolute", top: 160, left: 90, right: 90, height: 8, borderRadius: 8,
        background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${p * 100}%`,
          background: `linear-gradient(270deg, ${C.red}, ${C.gold})` }} />
      </div>
    </AbsoluteFill>
  );
};

export const RneVideo: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ fontFamily: FONT, direction: "rtl" }}>
      <Background />
      {SCENES.map(([Comp, d], i) => {
        const from = at;
        at += d;
        return (
          <Sequence key={i} from={from} durationInFrames={d} name={`Scene ${i + 1}`}>
            <Comp />
          </Sequence>
        );
      })}
      <Chrome />
    </AbsoluteFill>
  );
};
