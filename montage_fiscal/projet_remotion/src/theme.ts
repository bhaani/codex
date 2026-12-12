import { loadFont } from "@remotion/fonts";
import { staticFile, Easing, interpolate } from "remotion";

export const C = {
  navy: "#0A1A33",
  navy2: "#11284D",
  gold: "#F5B82E",
  gold2: "#FFD56B",
  white: "#FFFFFF",
  soft: "rgba(255,255,255,0.78)",
  red: "#EF4B4B",
  green: "#2FCB7A",
  glass: "rgba(10,26,51,0.82)",
};

export const FONT = "Cairo";

export const fontsReady = Promise.all([
  loadFont({ family: "Cairo", url: staticFile("fonts/Cairo.ttf"), weight: "200 1000" }),
]);

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const BACK = Easing.bezier(0.34, 1.56, 0.64, 1);

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0→1 progress for an entrance starting at frame `start` lasting `dur` frames */
export const enter = (frame: number, start: number, dur = 12, easing = EASE_OUT) =>
  interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing });

/** Entrance + exit visibility envelope */
export const life = (frame: number, start: number, end: number, inDur = 10, outDur = 8) =>
  Math.min(enter(frame, start, inDur), 1 - enter(frame, end - outDur, outDur, EASE_IN_OUT));

export const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/ | /g, ".");
