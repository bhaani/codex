import React from "react";
import { interpolate } from "remotion";
import subs from "./subs.json";
import { C, FONT, clamp, enter, life, EASE_OUT, BACK } from "./theme";
import { FPS, SECTIONS } from "./timeline";

type Word = { t: string; s: number; e: number };
type Chunk = { s: number; e: number; w: Word[] };
const CHUNKS = subs as Chunk[];
const isLatin = (t: string) => /[A-Za-zÀ-ÿ]/.test(t) && !/[؀-ۿ]/.test(t);

/* ------------------------------------------------------------ subtitles */
export const Subtitles: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  let idx = -1;
  for (let i = 0; i < CHUNKS.length; i++) {
    const c = CHUNKS[i];
    const next = CHUNKS[i + 1];
    const holdUntil = next ? Math.min(next.s, c.e + 0.5) : c.e + 0.6;
    if (t >= c.s - 0.04 && t < holdUntil) idx = i;
  }
  if (idx < 0) return null;
  const c = CHUNKS[idx];
  const sF = Math.round(c.s * FPS);
  const a = enter(f, sF - 1, 5, BACK);

  // group consecutive latin words so that bidi order stays correct inside RTL flex
  const groups: Word[][] = [];
  c.w.forEach((w) => {
    const last = groups[groups.length - 1];
    if (last && isLatin(w.t) && isLatin(last[0].t)) last.push(w);
    else groups.push([w]);
  });

  const renderWord = (w: Word, k: number) => {
    const active = t >= w.s && t < w.e + 0.02;
    const done = t >= w.e;
    const hp = enter(f, Math.round(w.s * FPS), 3);
    return (
      <span
        key={k}
        dir={/\d/.test(w.t) ? "ltr" : undefined}
        style={{
          display: "inline-block",
          color: active ? C.navy : C.white,
          opacity: active || done ? 1 : 0.92,
          background: active ? C.gold : "transparent",
          borderRadius: 14,
          padding: "0 12px",
          margin: "0 2px",
          scale: active ? String(interpolate(hp, [0, 1], [1, 1.07])) : "1",
          textShadow: active ? "none" : "0 3px 0 rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.7)",
          WebkitTextStroke: active ? "0px" : "2px rgba(0,0,0,0.85)",
          paintOrder: "stroke fill",
        }}
      >
        {w.t}
      </span>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        top: 1455,
        left: 60,
        right: 60,
        display: "flex",
        justifyContent: "center",
        opacity: interpolate(a, [0, 1], [0, 1], clamp),
        scale: String(interpolate(a, [0, 1], [0.88, 1])),
      }}
    >
      <div
        style={{
          direction: "rtl",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 70,
          lineHeight: 1.45,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          rowGap: 6,
        }}
      >
        {groups.map((g, gi) =>
          g.length > 1 || isLatin(g[0].t) ? (
            <span key={gi} dir="ltr" style={{ display: "inline-flex" }}>
              {g.map((w, k) => renderWord(w, k))}
            </span>
          ) : (
            renderWord(g[0], gi)
          ),
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ hook title */
export const IntroTitle: React.FC<{ f: number }> = ({ f }) => {
  const end = Math.round(6.7 * FPS);
  if (f > end + 2) return null;
  const v = life(f, 0, end, 1, 10);
  const a = enter(f, 2, 16, BACK);
  const b = enter(f, Math.round(4.54 * FPS), 12);
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: v, direction: "rtl", fontFamily: FONT }}>
      <div
        style={{
          background: `linear-gradient(135deg, ${C.navy2}, ${C.navy})`,
          borderRadius: 34,
          padding: "10px 46px 18px",
          border: `3px solid ${C.gold}`,
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          scale: String(interpolate(a, [0, 1], [0.5, 1])),
          rotate: `${interpolate(a, [0, 1], [-6, 0])}deg`,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700, color: C.gold2, letterSpacing: 2 }}>CONTRÔLE FISCAL</div>
        <div style={{ fontSize: 88, fontWeight: 900, color: C.white, lineHeight: 1.15 }}>المراجعة الجبائية</div>
      </div>
      <div
        style={{
          marginTop: 18,
          background: C.gold,
          color: C.navy,
          borderRadius: 22,
          padding: "4px 30px",
          fontSize: 46,
          fontWeight: 900,
          opacity: b,
          translate: `0px ${interpolate(b, [0, 1], [30, 0])}px`,
        }}
      >
        اعرف حقوقك قبل ما يفوت الفوت
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ section chip */
const TITLE_HOLD = 3.4; // seconds the big section card stays before the chip appears

export const TopChip: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const sec = SECTIONS.find((s) => t >= s.from && t < s.to);
  if (!sec) return null;
  const startF = Math.round((sec.from + TITLE_HOLD) * FPS);
  const endF = Math.round(sec.to * FPS);
  if (f < startF - 1) return null;
  const v = life(f, startF, endF, 10, 6);
  const a = enter(f, startF, 14, EASE_OUT);
  return (
    <div style={{ position: "absolute", top: 80, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: v, translate: `0px ${interpolate(a, [0, 1], [-40, 0])}px` }}>
      <div
        style={{
          direction: "rtl",
          fontFamily: FONT,
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: "rgba(10,26,51,0.88)",
          borderRadius: 60,
          padding: "10px 16px 10px 30px",
          border: `2px solid ${C.gold}66`,
          boxShadow: "0 12px 36px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ width: 64, height: 64, borderRadius: 64, background: C.gold, color: C.navy, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 900 }}>
          {sec.n || "✓"}
        </div>
        <div style={{ color: C.white, fontSize: 38, fontWeight: 800 }}>{sec.title}</div>
        <div style={{ display: "flex", gap: 8, marginRight: 8 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: i === sec.n ? 30 : 12, height: 12, borderRadius: 6, background: i <= sec.n || sec.n === 0 ? C.gold : "rgba(255,255,255,0.3)" }} />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ zoom curve */
type Key = { t: number; s: number; d: number };
const EMPH: Record<string, number> = { "22.54": 1.27, "97.22": 1.22, "130.32": 1.24, "181.98": 1.22, "207.18": 1.0 };
const KEYS: Key[] = (() => {
  const keys: Key[] = [{ t: 0, s: 1.0, d: 1 }];
  const cycle = [1.0, 1.11, 1.04, 1.15];
  let k = 0;
  CHUNKS.forEach((c, i) => {
    const prev = CHUNKS[i - 1];
    if (!prev || c.s - prev.e > 0.3) {
      keys.push({ t: c.s - 0.04, s: cycle[k++ % cycle.length], d: 6 });
    }
  });
  Object.entries(EMPH).forEach(([t, s]) => keys.push({ t: parseFloat(t) - 0.04, s, d: 5 }));
  keys.sort((a, b) => a.t - b.t);
  return keys;
})();

export const zoomAt = (f: number): number => {
  const t = f / FPS;
  let i = 0;
  while (i + 1 < KEYS.length && KEYS[i + 1].t <= t) i++;
  const cur = KEYS[i];
  const prev = KEYS[i - 1] ?? cur;
  const kf = cur.t * FPS;
  const base = interpolate(f, [kf, kf + cur.d], [prev === cur ? cur.s : prev.s + 0.025, cur.s], { ...clamp, easing: EASE_OUT });
  const next = KEYS[i + 1];
  const span = next ? (next.t - cur.t) * FPS : 100;
  const drift = interpolate(f, [kf, kf + span], [0, 0.025], clamp);
  return base + drift;
};
