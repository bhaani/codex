import React from "react";
import { interpolate } from "remotion";
import { C, clamp, EASE_OUT } from "./theme";

type P = { size?: number; color?: string; draw?: number };

const Svg: React.FC<P & { children: React.ReactNode }> = ({ size = 72, color = C.gold, draw = 1, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    stroke={color}
    strokeWidth={3.2}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ overflow: "visible" }}
  >
    <g style={{ strokeDasharray: 1, strokeDashoffset: 1 - draw }}>{children}</g>
  </svg>
);

const p = (d: string) => <path d={d} pathLength={1} />;

export const IconCalendar: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M8 12h32v28H8z")}
    {p("M8 20h32")}
    {p("M16 6v10M32 6v10")}
    {p("M15 28h4M22 28h4M29 28h4M15 34h4M22 34h4")}
  </Svg>
);
export const IconDoc: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M12 4h17l9 9v31H12z")}
    {p("M29 4v9h9")}
    {p("M18 22h14M18 29h14M18 36h9")}
  </Svg>
);
export const IconBank: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M6 18L24 7l18 11z")}
    {p("M10 22v14M19 22v14M29 22v14M38 22v14")}
    {p("M6 41h36")}
  </Svg>
);
export const IconScale: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M24 6v36M14 42h20")}
    {p("M10 12h28")}
    {p("M10 12L4 26h12z")}
    {p("M38 12l-6 14h12z")}
  </Svg>
);
export const IconWarn: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M24 5L44 41H4z")}
    {p("M24 18v11")}
    {p("M24 35v1")}
  </Svg>
);
export const IconShield: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z")}
    {p("M16 24l6 6 11-12")}
  </Svg>
);
export const IconHouse: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M5 22L24 6l19 16")}
    {p("M10 18v24h28V18")}
    {p("M20 42V30h8v12")}
  </Svg>
);
export const IconHourglass: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M12 4h24M12 44h24")}
    {p("M14 4c0 12 20 12 20 20S14 32 14 44")}
    {p("M34 4c0 12-20 12-20 20s20 8 20 20")}
  </Svg>
);
export const IconChat: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M6 8h36v24H20l-9 8v-8H6z")}
    {p("M14 18h20M14 24h12")}
  </Svg>
);
export const IconUsers: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M17 22a7 7 0 1 0 0-14a7 7 0 1 0 0 14")}
    {p("M4 42c0-9 6-14 13-14s13 5 13 14")}
    {p("M32 22a6 6 0 1 0 0-12")}
    {p("M36 28c5 2 8 6 8 14")}
  </Svg>
);
export const IconChart: React.FC<P> = (pr) => (
  <Svg {...pr}>
    {p("M6 42h36")}
    {p("M10 34l9-10 7 6 14-16")}
    {p("M32 14h8v8")}
  </Svg>
);

/** Round badge with an animated check or cross */
export const Mark: React.FC<{ kind: "check" | "x" | "dot"; p: number; size?: number }> = ({ kind, p: prog, size = 58 }) => {
  const color = kind === "check" ? C.green : kind === "x" ? C.red : C.gold;
  const scale = interpolate(prog, [0, 0.6, 1], [0, 1.18, 1], clamp);
  const draw = interpolate(prog, [0.3, 1], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size,
        background: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        scale: String(scale),
        flexShrink: 0,
        boxShadow: `0 6px 18px ${color}66`,
      }}
    >
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.6} strokeLinecap="round">
        <g style={{ strokeDasharray: 1, strokeDashoffset: 1 - draw }}>
          {kind === "check" && <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />}
          {kind === "x" && (
            <>
              <path d="M6 6l12 12" pathLength={1} />
              <path d="M18 6L6 18" pathLength={1} />
            </>
          )}
          {kind === "dot" && <path d="M12 12h0.01" pathLength={1} strokeWidth={8} />}
        </g>
      </svg>
    </div>
  );
};
