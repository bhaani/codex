import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "Lalezar", url: staticFile("fonts/lalezar-arabic-400-normal.woff2"), weight: "400" });
loadFont({ family: "LalezarLa", url: staticFile("fonts/lalezar-latin-400-normal.woff2"), weight: "400" });
for (const w of ["400", "700", "900"]) {
  loadFont({ family: "CairoAr", url: staticFile(`fonts/cairo-arabic-${w}-normal.woff2`), weight: w });
  loadFont({ family: "CairoLa", url: staticFile(`fonts/cairo-latin-${w}-normal.woff2`), weight: w });
}

export const DISPLAY = `"Lalezar", "LalezarLa", "CairoAr", sans-serif`;
export const BODY = `"CairoAr", "CairoLa", "Noto Color Emoji", sans-serif`;

/** Paper palette. */
export const P = {
  kraft: "#EADBC0",
  cream: "#FBF5E9",
  white: "#FFFDF8",
  ink: "#2A1E16",
  inkSoft: "#5B4A3D",
  red: "#D7263D",
  redDark: "#A3172A",
  mustard: "#F2A93B",
  teal: "#1B7F79",
  tealDark: "#125B57",
  sky: "#8CC7D6",
  green: "#4F9D4B",
  pink: "#F4A6A0",
};

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const BACK = Easing.bezier(0.34, 1.7, 0.64, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Stop-motion: the animation advances every 2 frames (≈15 fps feel). */
export const STEP = 2;
export const useStep = () => {
  const f = useCurrentFrame();
  return Math.floor(f / STEP) * STEP;
};

export const prog = (frame: number, start: number, dur = 18, easing = EASE) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing });

/** Subtle hand-made "boil": tiny rotation that changes every 6 frames. */
export const useBoil = (seed: string, amp = 0.7) => {
  const f = useCurrentFrame();
  const k = Math.floor(f / 6);
  return (random(`${seed}-${k}`) - 0.5) * 2 * amp;
};

/** Paper-grain texture as an SVG data URI. */
const grain = (op: number) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 ${op} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )}")`;
export const GRAIN = grain(0.18);
export const GRAIN_STRONG = grain(0.3);

/** Irregular hand-cut polygon (percent based). */
const cutPolygon = (seed: string, j = 0.9) => {
  const pts: string[] = [];
  const n = 7;
  const r = (i: number) => (random(`${seed}-${i}`) - 0.5) * 2 * j;
  let k = 0;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${Math.max(0, 0.6 + r(k++))}%`);
  for (let i = 1; i <= n; i++) pts.push(`${Math.min(100, 99.4 + r(k++))}% ${(i / n) * 100}%`);
  for (let i = n - 1; i >= 0; i--) pts.push(`${(i / n) * 100}% ${Math.min(100, 99.4 + r(k++))}%`);
  for (let i = n - 1; i >= 1; i--) pts.push(`${Math.max(0, 0.6 + r(k++))}% ${(i / n) * 100}%`);
  return `polygon(${pts.join(",")})`;
};

/** A cut sheet of paper with layered shadow, grain and boil. */
export const Paper: React.FC<{
  color?: string;
  seed: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  inner?: React.CSSProperties;
  depth?: number;
  rot?: number;
  round?: number;
  boil?: boolean;
}> = ({ color = P.white, seed, children, style, inner, depth = 1, rot = 0, round = 10, boil = true }) => {
  const b = useBoil(seed, boil ? 0.5 : 0);
  return (
    <div
      style={{
        filter: `drop-shadow(0 ${6 * depth}px ${3 * depth}px rgba(60,35,15,0.28)) drop-shadow(0 ${18 * depth}px ${
          22 * depth
        }px rgba(60,35,15,0.22))`,
        rotate: `${rot + b}deg`,
        ...style,
      }}
    >
      <div
        style={{
          clipPath: cutPolygon(seed),
          borderRadius: round,
          backgroundColor: color,
          backgroundImage: GRAIN,
          ...inner,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Masking tape. */
export const Tape: React.FC<{ style?: React.CSSProperties; rot?: number; w?: number }> = ({
  style,
  rot = -8,
  w = 170,
}) => (
  <div
    style={{
      position: "absolute",
      width: w,
      height: 52,
      background: "rgba(245,232,200,0.78)",
      backgroundImage: GRAIN,
      rotate: `${rot}deg`,
      boxShadow: "0 3px 6px rgba(60,35,15,0.18)",
      clipPath:
        "polygon(2% 8%, 6% 0, 12% 6%, 18% 0, 82% 0, 88% 7%, 94% 0, 98% 8%, 100% 92%, 94% 100%, 88% 93%, 82% 100%, 18% 100%, 12% 94%, 6% 100%, 0 92%)",
      ...style,
    }}
  />
);

/** Paper pops in like a stop-motion cut-out: drop + settle rotation. */
export const PaperIn: React.FC<{
  delay?: number;
  dur?: number;
  from?: "down" | "up" | "left" | "right" | "pop";
  spin?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, dur = 16, from = "down", spin = 8, style, children }) => {
  const f = useStep();
  const p = prog(f, delay, dur, from === "pop" ? BACK : EASE);
  const vis = f >= delay ? 1 : 0;
  const d = (1 - p) * 140;
  const tr =
    from === "down" ? `0px ${d}px` : from === "up" ? `0px ${-d}px` : from === "left" ? `${-d * 3}px 0px` : from === "right" ? `${d * 3}px 0px` : "0px 0px";
  return (
    <div
      style={{
        opacity: vis * Math.min(1, p * 3),
        translate: tr,
        rotate: `${(1 - p) * spin}deg`,
        scale: from === "pop" ? String(Math.max(0, p)) : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Timed beat: a centered column that slides away like paper pulled off. */
export const Beat: React.FC<{
  from: number;
  dur: number;
  children: React.ReactNode;
  gap?: number;
  style?: React.CSSProperties;
}> = ({ from, dur, children, gap = 44, style }) => (
  <Sequence from={from} durationInFrames={dur}>
    <BeatInner dur={dur} gap={gap} style={style}>
      {children}
    </BeatInner>
  </Sequence>
);

const BeatInner: React.FC<{ dur: number; gap: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  dur,
  gap,
  style,
  children,
}) => {
  const f = useStep();
  const out = prog(f, dur - 14, 12, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill
      style={{
        translate: `0px ${out * 1500}px`,
        rotate: `${out * -6}deg`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap,
        padding: "250px 80px 330px",
        textAlign: "center",
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Headline set in the display face. */
export const T: React.FC<{
  size?: number;
  color?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  body?: boolean;
  weight?: number;
}> = ({ size = 100, color = P.ink, children, style, body = false, weight = 900 }) => (
  <div
    style={{
      fontFamily: body ? BODY : DISPLAY,
      fontWeight: body ? weight : 400,
      fontSize: size,
      color,
      lineHeight: body ? 1.4 : 1.45,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Text on its own paper strip. */
export const Strip: React.FC<{
  seed: string;
  color?: string;
  text?: string;
  size?: number;
  ink?: string;
  rot?: number;
  pad?: string;
  body?: boolean;
  children?: React.ReactNode;
}> = ({ seed, color = P.white, size = 90, ink = P.ink, rot = 0, pad = "6px 44px 0", body = false, children, text }) => (
  <Paper seed={seed} color={color} rot={rot}>
    <div style={{ padding: pad }}>
      <T size={size} color={ink} body={body}>
        {children ?? text}
      </T>
    </div>
  </Paper>
);

/** Round paper badge holding an icon. */
export const Disc: React.FC<{ seed: string; color: string; size?: number; children: React.ReactNode; rot?: number }> = ({
  seed,
  color,
  size = 130,
  children,
  rot = 0,
}) => (
  <Paper seed={seed} color={color} rot={rot} round={size} inner={{ width: size, height: size, borderRadius: size, clipPath: "none" }}>
    <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {children}
    </div>
  </Paper>
);
