import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

for (const w of ["400", "700", "900"]) {
  loadFont({ family: "CairoAr", url: staticFile(`fonts/cairo-arabic-${w}-normal.woff2`), weight: w });
  loadFont({ family: "CairoLa", url: staticFile(`fonts/cairo-latin-${w}-normal.woff2`), weight: w });
}

export const FONT = `"CairoAr", "CairoLa", "Noto Color Emoji", sans-serif`;

export const C = {
  bg: "#0A0F24",
  bg2: "#141B3D",
  red: "#E70013",
  red2: "#FF3B4E",
  gold: "#FFB627",
  green: "#22C55E",
  blue: "#3B82F6",
  white: "#FFFFFF",
  dim: "rgba(255,255,255,0.72)",
  card: "rgba(255,255,255,0.07)",
  stroke: "rgba(255,255,255,0.16)",
};

export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const BACK = Easing.bezier(0.34, 1.56, 0.64, 1);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const prog = (frame: number, start: number, dur = 18, easing = EASE) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing });

/** Fade + rise from a delay (frame-relative to the current Sequence). */
export const Appear: React.FC<{
  delay?: number;
  dur?: number;
  y?: number;
  pop?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, dur = 18, y = 50, pop = false, style, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, delay, dur, pop ? BACK : EASE);
  const o = prog(frame, delay, dur * 0.7);
  return (
    <div
      style={{
        opacity: o,
        translate: `0px ${(1 - p) * y}px`,
        scale: pop ? String(0.6 + 0.4 * p) : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A timed beat: a centered column that fades in and out. */
export const Beat: React.FC<{
  from: number;
  dur: number;
  children: React.ReactNode;
  gap?: number;
  style?: React.CSSProperties;
}> = ({ from, dur, children, gap = 48, style }) => (
  <Sequence from={from} durationInFrames={dur}>
    <BeatInner dur={dur} gap={gap} style={style}>
      {children}
    </BeatInner>
  </Sequence>
);

const BeatInner: React.FC<{
  dur: number;
  gap: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ dur, gap, style, children }) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [dur - 14, dur], [1, 0], clamp);
  const outScale = interpolate(frame, [dur - 14, dur], [1, 0.96], clamp);
  return (
    <AbsoluteFill
      style={{
        opacity: out,
        scale: String(outScale),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap,
        padding: "260px 90px 200px",
        textAlign: "center",
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const H: React.FC<{
  size?: number;
  color?: string;
  weight?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ size = 96, color = C.white, weight = 900, children, style }) => (
  <div
    style={{
      fontSize: size,
      fontWeight: weight,
      color,
      lineHeight: 1.3,
      textShadow: "0 6px 30px rgba(0,0,0,0.45)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const Mark: React.FC<{ color?: string; children: React.ReactNode; textColor?: string }> = ({
  color = C.red,
  textColor = C.white,
  children,
}) => (
  <span
    style={{
      background: color,
      color: textColor,
      padding: "0 22px",
      borderRadius: 18,
      display: "inline-block",
      lineHeight: 1.35,
    }}
  >
    {children}
  </span>
);

export const Card: React.FC<{
  children: React.ReactNode;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ children, accent = C.stroke, style }) => (
  <div
    style={{
      background: C.card,
      border: `3px solid ${accent}`,
      borderRadius: 40,
      padding: "40px 48px",
      boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
      backdropFilter: "blur(6px)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Round icon badge. */
export const Badge: React.FC<{
  color: string;
  size?: number;
  children: React.ReactNode;
}> = ({ color, size = 120, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size,
      background: color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      boxShadow: `0 0 50px ${color}88`,
      color: C.white,
      fontWeight: 900,
      fontSize: size * 0.5,
    }}
  >
    {children}
  </div>
);

/* ---------- simple SVG icons ---------- */

export const IconCheck: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12.5l5 5L20 6.5" />
  </svg>
);
export const IconX: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={3.2} strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const IconAlert: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3L2 20h20L12 3z" />
    <path d="M12 10v4.5M12 17.5v.01" />
  </svg>
);
export const IconDoc: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9l-6-6z" />
    <path d="M14 3v6h6M8 13h8M8 17h6" />
  </svg>
);
export const IconUser: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);
export const IconRefresh: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 11a8 8 0 00-14.5-4.5L3 9M4 13a8 8 0 0014.5 4.5L21 15" />
    <path d="M3 4v5h5M21 20v-5h-5" />
  </svg>
);
export const IconChart: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round">
    <path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />
  </svg>
);
export const IconLock: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </svg>
);
export const IconBank: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18" />
  </svg>
);
export const IconGavel: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 4l6 6M11 7l6 6M12.5 5.5l-4 4 6 6 4-4M9.5 12.5L3 19l2 2 6.5-6.5M3 21h9" />
  </svg>
);
export const IconShield: React.FC<{ s?: number; c?: string }> = ({ s = 64, c = C.white }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5l8-3z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </svg>
);
export const IconHourglass: React.FC<{ s?: number; c?: string; sand?: number }> = ({
  s = 64,
  c = C.white,
  sand = 0,
}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2h12M6 22h12M7 2c0 5 10 5 10 10S7 17 7 22M17 2c0 5-10 5-10 10s10 5 10 10" />
    <path d={`M8.5 ${4 + sand * 3}h7l-3.5 ${4 - sand * 3}z`} fill={C.gold} stroke="none" />
    <path d={`M8 ${21 - sand * 3}h8v${sand * 3}H8z`} fill={C.gold} stroke="none" />
  </svg>
);
