import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CardsLayer } from "./Cards";
import { IntroTitle, Subtitles, TopChip, zoomAt } from "./Overlays";
import { EndCard, QuestionScene, revealEnd } from "./Scenes";
import { clamp } from "./theme";
import { END_CARD, FREEZES, FPS, QUESTIONS, SEGMENTS, Segment, VIDEO_END, srcToOut, TOTAL } from "./timeline";

/* ------------------------------------------------------------ one video segment + overlays */
const SegmentScene: React.FC<{ seg: Segment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const f = seg.srcStart + frame;
  const len = seg.srcEnd - seg.srcStart;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(zoomAt(f)), transformOrigin: "540px 600px" }}>
        <Video
          src={staticFile("video.mp4")}
          trimBefore={seg.srcStart}
          trimAfter={seg.srcEnd}
          volume={(fr) => interpolate(fr, [0, 3, len - 3, len], [0, 1, 1, 0], clamp)}
          style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.05) saturate(1.07)" }}
        />
      </AbsoluteFill>
      {/* vignette + readability gradient */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.38) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,0.5) 100%)" }} />
      <IntroTitle f={f} />
      <CardsLayer f={f} />
      <TopChip f={f} />
      <Subtitles f={f} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ sound design */
type S = [number, string, number]; // [source seconds, file, volume]
const SRC_SFX: S[] = [
  [0.05, "impact", 0.5], [0.1, "whoosh", 0.35], [3.1, "impact", 0.45], [4.54, "swipe", 0.25],
  [7.1, "swipe", 0.28], [7.48, "pop", 0.35], [8.66, "pop", 0.35], [9.86, "pop", 0.35],
  [11.8, "swipe", 0.28], [12.94, "click", 0.3], [14.08, "click", 0.3],
  [19.1, "swipe", 0.28], [22.54, "click", 0.4], [23.86, "ding", 0.22],
  [26.3, "alert", 0.3], [27.78, "click", 0.3], [29.82, "click", 0.3],
  [31.26, "riser", 0.35], [32.66, "impact", 0.45], [34.4, "click", 0.25],
  [37.0, "whoosh", 0.4], [42.0, "swipe", 0.28], [45.1, "pop", 0.4], [51.92, "pop", 0.4], [53.1, "swipe", 0.28],
  [56.14, "click", 0.35], [57.64, "click", 0.35], [59.0, "swipe", 0.28], [62.3, "pop", 0.4], [64.9, "pop", 0.4],
  [67.3, "whoosh", 0.4], [70.4, "alert", 0.3], [71.36, "click", 0.3], [73.92, "click", 0.3], [77.6, "swipe", 0.28],
  [79.86, "counter", 0.22], [82.4, "counter", 0.22], [86.52, "counter", 0.22], [88.56, "pop", 0.4], [93.88, "pop", 0.4], [94.46, "ding", 0.3],
  [96.4, "whoosh", 0.4], [97.22, "impact", 0.35], [100.6, "swipe", 0.28], [102.98, "click", 0.3], [106.56, "click", 0.3],
  [111.7, "swipe", 0.28], [112.5, "counter", 0.2], [114.38, "counter", 0.2], [116.48, "counter", 0.22],
  [119.1, "swipe", 0.28], [119.16, "click", 0.3], [122.28, "click", 0.3], [124.14, "click", 0.3],
  [126.9, "whoosh", 0.4], [130.3, "alert", 0.4], [132.68, "click", 0.3], [136.4, "click", 0.3],
  [139.4, "swipe", 0.28], [140.86, "click", 0.3], [145.58, "click", 0.3], [147.02, "click", 0.3],
  [149.0, "swipe", 0.28], [149.78, "pop", 0.4], [157.6, "pop", 0.4], [162.04, "alert", 0.25],
  [165.7, "whoosh", 0.4], [168.3, "swipe", 0.28], [169.56, "counter", 0.2], [171.4, "counter", 0.2], [173.16, "counter", 0.2],
  [175.3, "swipe", 0.28], [175.4, "counter", 0.18], [180.12, "counter", 0.22], [181.98, "impact", 0.4],
  [183.9, "swipe", 0.28], [186.46, "click", 0.3], [187.4, "click", 0.3], [188.44, "click", 0.3],
  [190.5, "whoosh", 0.4], [193.1, "swipe", 0.28], [194.8, "pop", 0.35], [195.52, "pop", 0.35], [197.5, "pop", 0.35],
  [200.9, "swipe", 0.28], [205.2, "ding", 0.22],
  [207.1, "whoosh", 0.35], [210.7, "pop", 0.35], [212.5, "pop", 0.35], [214.72, "click", 0.3], [215.86, "click", 0.3], [218.98, "ding", 0.28],
];

type OutSfx = { at: number; file: string; vol: number };
const OUT_SFX: OutSfx[] = [
  ...SRC_SFX.map(([t, file, vol]) => ({ at: srcToOut(t), file, vol: vol * 0.6 })),
  ...FREEZES.flatMap((fr) => [
    { at: fr.outStart - 4, file: "whoosh", vol: 0.36 },
    { at: fr.outStart + 5, file: "pop", vol: 0.34 },
    { at: fr.outStart + Math.round(revealEnd(QUESTIONS[fr.index])), file: "ding", vol: 0.18 },
    { at: fr.outStart + fr.len - 12, file: "whoosh_out", vol: 0.34 },
  ]),
  { at: VIDEO_END - 12, file: "whoosh", vol: 0.3 },
  { at: VIDEO_END + 8, file: "impact", vol: 0.28 },
  { at: VIDEO_END + 34, file: "pop", vol: 0.28 },
];

const SPEECH_MUSIC = 0.017;
const PAUSE_MUSIC = 0.07;
const musicVolume = (f: number) => {
  let v = SPEECH_MUSIC;
  for (const fr of FREEZES) {
    const up = interpolate(f, [fr.outStart - 4, fr.outStart + 10, fr.outStart + fr.len - 10, fr.outStart + fr.len + 4], [0, 1, 1, 0], clamp);
    v = Math.max(v, SPEECH_MUSIC + (PAUSE_MUSIC - SPEECH_MUSIC) * up);
  }
  const end = interpolate(f, [VIDEO_END - 10, VIDEO_END + 8], [0, 1], clamp);
  v = Math.max(v, SPEECH_MUSIC + (PAUSE_MUSIC - SPEECH_MUSIC) * end);
  return v * interpolate(f, [TOTAL - 25, TOTAL - 1], [1, 0], clamp);
};

export const Montage: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {SEGMENTS.map((seg, i) => (
        <Sequence key={`seg${i}`} from={seg.outStart} durationInFrames={seg.srcEnd - seg.srcStart} premountFor={FPS}>
          <SegmentScene seg={seg} />
        </Sequence>
      ))}
      {FREEZES.map((fr) => (
        <Sequence key={`q${fr.index}`} from={fr.outStart} durationInFrames={fr.len}>
          <QuestionScene q={QUESTIONS[fr.index]} n={fr.index + 1} img={`freeze/f${fr.srcFrame}.jpg`} len={fr.len} />
        </Sequence>
      ))}
      <Sequence from={VIDEO_END - 12} durationInFrames={END_CARD + 12}>
        <EndCard />
      </Sequence>

      <Audio src={staticFile("music.wav")} volume={musicVolume} />
      {OUT_SFX.map((s, i) => (
        <Sequence key={`sfx${i}`} from={Math.max(0, s.at)} durationInFrames={FPS * 3} layout="none">
          <Audio src={staticFile(`sfx/${s.file}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
