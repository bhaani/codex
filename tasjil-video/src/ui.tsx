import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";

export const FONT = "Cairo";
const ARABIC_RANGE =
  "U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC";
for (const w of ["400", "700", "900"]) {
  loadFont({
    family: FONT,
    url: staticFile(`fonts/cairo-arabic-${w}-normal.woff2`),
    weight: w,
    unicodeRange: ARABIC_RANGE,
  });
  loadFont({
    family: FONT,
    url: staticFile(`fonts/cairo-latin-${w}-normal.woff2`),
    weight: w,
  });
}

export const C = {
  bg1: "#0A1022",
  bg2: "#121C3B",
  text: "#F5F7FB",
  muted: "#9AA6C4",
  red: "#FF4D5E",
  gold: "#FFC53D",
  green: "#2EE6A8",
  blue: "#4C8DFF",
  card: "rgba(255,255,255,0.06)",
  line: "rgba(255,255,255,0.14)",
};

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const useAppear = (delay = 0, dur = 18) => {
  const f = useCurrentFrame();
  return interpolate(f, [delay, delay + dur], [0, 1], { ...clamp, easing: ease });
};

/** Element that fades / slides up into its layout slot. */
export const Appear: React.FC<{
  delay?: number;
  dur?: number;
  dy?: number;
  pop?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, dur = 18, dy = 40, pop = false, style, children }) => {
  const p = useAppear(delay, dur);
  return (
    <div
      style={{
        opacity: p,
        translate: `0px ${(1 - p) * dy}px`,
        scale: pop ? String(0.7 + 0.3 * p) : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Animated number with Tunisian-style dot thousands separator. */
export const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const Counter: React.FC<{
  to: number;
  from?: number;
  delay?: number;
  dur?: number;
  suffix?: string;
  style?: React.CSSProperties;
}> = ({ to, from = 0, delay = 0, dur = 40, suffix = "", style }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [delay, delay + dur], [from, to], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span style={{ fontVariantNumeric: "tabular-nums", ...style }}>
      {fmt(v)}
      {suffix}
    </span>
  );
};

/** A scene/beat: absolute fill, fades in and out at its edges. */
export const Beat: React.FC<{
  from: number;
  dur: number;
  children: React.ReactNode;
  fade?: number;
}> = ({ from, dur, children, fade = 12 }) => (
  <Sequence from={from} durationInFrames={dur}>
    <BeatInner dur={dur} fade={fade}>
      {children}
    </BeatInner>
  </Sequence>
);

const BeatInner: React.FC<{ dur: number; fade: number; children: React.ReactNode }> = ({
  dur,
  fade,
  children,
}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, fade, dur - fade, dur], [0, 1, 1, 0], clamp);
  const s = interpolate(f, [dur - fade, dur], [1, 0.96], clamp);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        scale: String(s),
        direction: "rtl",
        fontFamily: FONT,
        color: C.text,
        padding: "220px 90px 200px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 44,
        textAlign: "center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Background: React.FC<{ accent: string }> = ({ accent }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 80% at 50% 0%, ${C.bg2} 0%, ${C.bg1} 70%)`,
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          opacity: 0.18,
          translate: `0px ${(t * 12) % 90}px`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: accent,
          filter: "blur(220px)",
          opacity: 0.28,
          left: 200 + Math.sin(t / 3) * 220,
          top: 200 + Math.cos(t / 4) * 160,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: C.blue,
          filter: "blur(220px)",
          opacity: 0.18,
          left: -200 + Math.cos(t / 5) * 160,
          top: 1200 + Math.sin(t / 3.5) * 200,
        }}
      />
    </AbsoluteFill>
  );
};

export const Chip: React.FC<{
  color?: string;
  children: React.ReactNode;
  size?: number;
}> = ({ color = C.gold, children, size = 40 }) => (
  <div
    style={{
      display: "inline-block",
      padding: "10px 34px",
      borderRadius: 999,
      border: `3px solid ${color}`,
      color,
      fontSize: size,
      fontWeight: 700,
      background: "rgba(0,0,0,0.25)",
    }}
  >
    {children}
  </div>
);

export const Card: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  border?: string;
}> = ({ children, style, border = C.line }) => (
  <div
    style={{
      background: C.card,
      border: `3px solid ${border}`,
      borderRadius: 36,
      padding: "40px 48px",
      width: "100%",
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

export const H: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: number;
}> = ({ children, size = 92, color = C.text, weight = 900 }) => (
  <div style={{ fontSize: size, fontWeight: weight, lineHeight: 1.3, color }}>{children}</div>
);

export const P: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
}> = ({ children, size = 52, color = C.muted }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.45, color }}>{children}</div>
);

export const Latin: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = C.gold,
}) => (
  <span dir="ltr" style={{ color, unicodeBidi: "isolate" }}>
    {children}
  </span>
);

/** Section header shown at the top of each point. */
export const PointTag: React.FC<{ n: number; color: string }> = ({ n, color }) => (
  <div
    style={{
      position: "absolute",
      top: 120,
      right: 90,
      left: 90,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      direction: "rtl",
      fontFamily: FONT,
    }}
  >
    <div style={{ display: "flex", gap: 14 }}>
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            width: i === n ? 70 : 22,
            height: 22,
            borderRadius: 22,
            background: i <= n ? color : "rgba(255,255,255,0.2)",
          }}
        />
      ))}
    </div>
    <div style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>
      الخطر <span style={{ color }}>{n}</span> / 4
    </div>
  </div>
);

/** Horizontal bar that grows (RTL: from the right). */
export const Bar: React.FC<{
  pct: number;
  color: string;
  delay?: number;
  height?: number;
}> = ({ pct, color, delay = 0, height = 56 }) => {
  const p = useAppear(delay, 36);
  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: height,
        background: "rgba(255,255,255,0.08)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: `${pct * p}%`,
          background: color,
          borderRadius: height,
        }}
      />
    </div>
  );
};

/** Simple warning triangle icon. */
export const WarnIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 200,
  color = C.red,
}) => {
  const f = useCurrentFrame();
  const pulse = 1 + Math.sin(f / 5) * 0.04;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ scale: String(pulse) }}>
      <path
        d="M50 6 L96 90 H4 Z"
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <rect x={46} y={36} width={8} height={30} rx={4} fill={color} />
      <circle cx={50} cy={76} r={5} fill={color} />
    </svg>
  );
};

export const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 110, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.1)" }}>
      <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${(f / durationInFrames) * 100}%`, borderRadius: 8, background: C.gold }} />
    </div>
  );
};
