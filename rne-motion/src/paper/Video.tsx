import React from "react";
import { AbsoluteFill, Sequence, interpolate, random, useVideoConfig } from "remotion";
import { BODY, GRAIN, GRAIN_STRONG, P, Paper, T, clamp, useStep } from "./ui";
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10 } from "./scenes";

export const PAPER_SCENES: [React.FC, number][] = [
  [S1, 420], [S2, 480], [S3, 300], [S4, 660], [S5, 540],
  [S6, 600], [S7, 600], [S8, 480], [S9, 420], [S10, 300],
];
export const PAPER_TOTAL = PAPER_SCENES.reduce((a, [, d]) => a + d, 0);

const wave = (w: number, base: number, amp: number, freq: number, phase: number, h: number) => {
  let d = `M0 ${h} L0 ${base}`;
  for (let x = 0; x <= w; x += 20) d += ` L${x} ${base + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.35}`;
  return d + ` L${w} ${h} Z`;
};

const Hills: React.FC = () => {
  const f = useStep();
  const t = f / 30;
  const layers = [
    { c: P.sky, base: 1560, amp: 40, fr: 0.006, sp: 0.25 },
    { c: P.teal, base: 1640, amp: 46, fr: 0.008, sp: -0.35 },
    { c: P.mustard, base: 1730, amp: 34, fr: 0.01, sp: 0.45 },
    { c: P.red, base: 1815, amp: 28, fr: 0.012, sp: -0.55 },
  ];
  return (
    <AbsoluteFill>
      {layers.map((l, i) => (
        <svg key={i} width={1080} height={1920} style={{ position: "absolute", inset: 0,
          filter: "drop-shadow(0 -8px 10px rgba(60,35,15,0.25))" }}>
          <path d={wave(1080, l.base, l.amp, l.fr, i * 2 + t * l.sp, 1920)} fill={l.c} />
        </svg>
      ))}
    </AbsoluteFill>
  );
};

const Confetti: React.FC = () => {
  const f = useStep();
  const shapes = Array.from({ length: 14 }).map((_, i) => {
    const x = random(`cx${i}`) * 1000 + 40;
    const y0 = random(`cy${i}`) * 1300 + 220;
    const s = 22 + random(`cs${i}`) * 30;
    const col = [P.red, P.mustard, P.teal, P.pink, P.sky][i % 5];
    const y = y0 + Math.sin(f / 40 + i) * 30;
    const r = f * (random(`cr${i}`) - 0.5) * 2;
    const kind = i % 3;
    return (
      <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, rotate: `${r}deg`, opacity: 0.55,
        background: col, borderRadius: kind === 0 ? s : 4,
        clipPath: kind === 2 ? "polygon(50% 0, 100% 100%, 0 100%)" : undefined,
        filter: "drop-shadow(0 4px 3px rgba(60,35,15,0.25))" }} />
    );
  });
  return <AbsoluteFill>{shapes}</AbsoluteFill>;
};

const Header: React.FC = () => {
  const f = useStep();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 70, left: 70, right: 70, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Paper seed="tag1" color={P.red} rot={-3}>
          <div style={{ padding: "4px 30px 0" }}><T size={46} color={P.white}>عفو RNE</T></div>
        </Paper>
        <Paper seed="tag2" color={P.white} rot={2}>
          <div style={{ padding: "4px 30px 0" }}><T size={40} color={P.ink}>قانون المالية 2027</T></div>
        </Paper>
      </div>
      <div style={{ position: "absolute", top: 180, left: 70, right: 70, height: 22, background: "rgba(90,60,30,0.15)", borderRadius: 12 }}>
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${p * 100}%` }}>
          <Paper seed="prog" color={P.teal} boil={false} inner={{ height: 22 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const RnePaperVideo: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{ fontFamily: BODY, direction: "rtl", backgroundColor: P.kraft, backgroundImage: GRAIN_STRONG }}>
      {/* soft vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,250,238,0.7) 0%, rgba(255,250,238,0) 60%, rgba(90,60,30,0.18) 100%)" }} />
      <Confetti />
      <Hills />
      {PAPER_SCENES.map(([Comp, d], i) => {
        const from = at;
        at += d;
        return (
          <Sequence key={i} from={from} durationInFrames={d} name={`Paper ${i + 1}`}>
            <Comp />
          </Sequence>
        );
      })}
      <Header />
      {/* global paper grain on top */}
      <AbsoluteFill style={{ backgroundImage: GRAIN, mixBlendMode: "multiply", opacity: 0.6, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
