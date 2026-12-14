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
import { Audio, Video } from "@remotion/media";
import { Img } from "remotion";
import timeline from "./timeline.json";
import { loadFont } from "@remotion/fonts";
import subs from "./subs.json";

export const FPS = 25;
export const DURATION_S = timeline.totalF / 25;
const SRC_DURATION = 191.92;

type Hold = { n: number; q: string; src: number; h0: number; h1: number; dur: number };
const HOLDS: Hold[] = timeline.holds.map((h) => ({ n: h.n, q: h.q, src: h.srcF / 25, h0: h.outF / 25, h1: (h.outF + h.durF) / 25, dur: h.durF / 25 }));
// source time -> output time
const outOf = (s: number) => s + HOLDS.filter((h) => h.src <= s + 1e-6).reduce((a, h) => a + h.dur, 0);
// output time -> source time (frozen inside holds)
const srcOf = (t: number): { ts: number; hold: Hold | null } => {
  let acc = 0;
  for (const h of HOLDS) {
    if (t < h.h0) break;
    if (t < h.h1) return { ts: h.src, hold: h };
    acc += h.dur;
  }
  return { ts: Math.min(t - acc, SRC_DURATION), hold: null };
};

const FONT = "Cairo";
for (const w of ["700", "900"]) {
  loadFont({ family: FONT, url: staticFile(`fonts/cairo-arabic-${w}-normal.woff2`), weight: w, unicodeRange: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200E" });
  loadFont({ family: FONT, url: staticFile(`fonts/cairo-latin-${w}-normal.woff2`), weight: w, unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+2000-206F, U+20AC, U+2212" });
}
const FF = `${FONT}, "Noto Color Emoji", sans-serif`;

// palette
const NAVY = "rgba(9,18,38,0.9)";
const YEL = "#FFC928";
const RED = "#FF3B4E";
const GRN = "#2EE07A";

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 0..1 entrance progress
const ap = (t: number, t0: number, d = 0.4) => interpolate(t, [t0, t0 + d], [0, 1], { ...cl, easing: EASE });
// 1..0 exit progress
const ex = (t: number, t1: number, d = 0.3) => interpolate(t, [t1 - d, t1], [1, 0], { ...cl, easing: Easing.in(Easing.cubic) });

/* ------------------------------------------------------------------ */
/* Timeline data                                                       */
/* ------------------------------------------------------------------ */


const SECTIONS = [
  { s: 0, label: "🚨 ردّ بالك" },
  { s: 33.16, label: "① التصريح بـ «صفر»" },
  { s: 61.96, label: "② خطايا التأخير" },
  { s: 107.52, label: "③ طريقة التصريح والآجال" },
  { s: 137.44, label: "④ العفو الجبائي" },
  { s: 165.0, label: "✅ الخلاصة" },
];

// zoom keyframes [time, scale]; punch = fast snap
const PHRASE_STARTS = [1.99, 5.57, 9.43, 13.55, 18.75, 22.1, 27.02, 33.39, 37.09, 44.65, 51.77, 56.58, 65.54, 71.85, 74.32, 81.47, 84.65, 89.95, 94.76, 96.6, 103.6, 110.32, 116.14, 123.08, 127.31, 134.67, 140.58, 148.05, 153.69, 160.46, 165.08, 168.84, 172.59, 177.26, 181.06, 188.98];
const PUNCH: Record<string, number> = { "4.1": 1.32, "70.14": 1.36, "92.4": 1.34, "94.76": 1.3, "103.6": 1.3, "116.14": 1.28, "150.41": 1.3, "177.26": 1.25 };
const PATTERN = [1.0, 1.14, 1.06, 1.22];
const ZOOMS: [number, number][] = (() => {
  const z: [number, number][] = [[0, 1.18]];
  PHRASE_STARTS.forEach((s, i) => z.push([s, PATTERN[i % PATTERN.length]]));
  Object.entries(PUNCH).forEach(([s, v]) => z.push([parseFloat(s), v]));
  z.sort((a, b) => a[0] - b[0]);
  return z;
})();

const zoomAt = (t: number) => {
  let i = 0;
  while (i + 1 < ZOOMS.length && ZOOMS[i + 1][0] <= t) i++;
  const [t0, z0] = ZOOMS[i];
  const prev = i > 0 ? ZOOMS[i - 1][1] : z0;
  const snap = interpolate(t, [t0, t0 + 0.28], [prev, z0], { ...cl, easing: EASE });
  const next = i + 1 < ZOOMS.length ? ZOOMS[i + 1][0] : DURATION_S;
  // slow push-in during the shot
  const drift = interpolate(t, [t0, next], [0, 0.035], cl);
  return snap + drift;
};

type Sfx = { t: number; src: string; v?: number };
const SFX: Sfx[] = [
  { t: 0, src: "alert", v: 0.35 },
  { t: 0.05, src: "impact", v: 0.6 },
  { t: 1.95, src: "whoosh", v: 0.5 },
  { t: 4.1, src: "impact", v: 0.55 },
  { t: 9.6, src: "pop", v: 0.5 },
  { t: 18.75, src: "whoosh", v: 0.4 },
  { t: 22.1, src: "pop", v: 0.5 },
  { t: 24.8, src: "alert", v: 0.25 },
  { t: 33.4, src: "pop", v: 0.5 },
  { t: 39.2, src: "pop", v: 0.5 },
  { t: 44.65, src: "pop", v: 0.55 },
  { t: 47.72, src: "pop", v: 0.55 },
  { t: 49.87, src: "pop", v: 0.55 },
  { t: 51.8, src: "whoosh", v: 0.4 },
  { t: 56.6, src: "riser", v: 0.35 },
  { t: 58.5, src: "cash", v: 0.5 },
  { t: 59.94, src: "pop", v: 0.45 },
  { t: 65.6, src: "whoosh", v: 0.4 },
  { t: 70.14, src: "impact", v: 0.6 },
  { t: 71.85, src: "whoosh", v: 0.4 },
  { t: 74.32, src: "pop", v: 0.5 },
  { t: 77.4, src: "pop", v: 0.5 },
  { t: 79.6, src: "pop", v: 0.5 },
  { t: 81.47, src: "whoosh", v: 0.4 },
  { t: 84.65, src: "riser", v: 0.3 },
  { t: 86.4, src: "cash", v: 0.45 },
  { t: 89.95, src: "riser", v: 0.35 },
  { t: 92.4, src: "impact", v: 0.6 },
  { t: 94.76, src: "alert", v: 0.4 },
  { t: 96.6, src: "pop", v: 0.5 },
  { t: 100.4, src: "pop", v: 0.5 },
  { t: 103.6, src: "impact", v: 0.6 },
  { t: 113.94, src: "pop", v: 0.5 },
  { t: 116.14, src: "alert", v: 0.35 },
  { t: 123.1, src: "whoosh", v: 0.4 },
  { t: 127.31, src: "ding", v: 0.4 },
  { t: 131.07, src: "ding", v: 0.4 },
  { t: 134.67, src: "ding", v: 0.4 },
  { t: 144.28, src: "pop", v: 0.5 },
  { t: 148.05, src: "pop", v: 0.5 },
  { t: 150.41, src: "impact", v: 0.5 },
  { t: 158.33, src: "whoosh", v: 0.4 },
  { t: 165.08, src: "whoosh", v: 0.45 },
  { t: 172.59, src: "ding", v: 0.35 },
  { t: 173.78, src: "ding", v: 0.35 },
  { t: 177.26, src: "ding", v: 0.35 },
  { t: 181.06, src: "whoosh", v: 0.45 },
  { t: 188.98, src: "pop", v: 0.5 },
];
// SFX in output time
const SFX_OUT: Sfx[] = [
  ...SFX.map((x) => ({ ...x, t: outOf(x.t) })),
  ...HOLDS.flatMap((h) => [
    { t: h.h0 - 0.1, src: "whoosh", v: 0.6 },
    { t: h.h0 + 0.3, src: "impact", v: 0.4 },
    { t: h.h0 + 0.5, src: "pop", v: 0.4 },
    { t: h.h1 - 1.3, src: "riser", v: 0.25 },
    { t: h.h1 - 0.4, src: "whoosh", v: 0.5 },
  ]),
];

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

const Card: React.FC<{
  t: number; s: number; e: number; children: React.ReactNode;
  top?: number; accent?: string; width?: number;
}> = ({ t, s, e, children, top = 980, accent = YEL, width = 900 }) => {
  if (t < s - 0.05 || t > e + 0.05) return null;
  const p = ap(t, s, 0.45);
  const o = ex(t, e, 0.3);
  return (
    <div
      style={{
        position: "absolute", top, left: (1080 - width) / 2, width,
        background: NAVY, borderRadius: 40, padding: "34px 40px",
        border: `4px solid ${accent}`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 40px ${accent}44`,
        opacity: Math.min(p, o),
        scale: interpolate(p, [0, 1], [0.8, 1]) * interpolate(o, [0, 1], [0.9, 1]),
        translate: `0px ${interpolate(p, [0, 1], [80, 0])}px`,
        direction: "rtl", fontFamily: FF, color: "white", textAlign: "center",
      }}
    >
      {children}
    </div>
  );
};

const Row: React.FC<{ t: number; s: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, s, children, style }) => {
  const p = ap(t, s, 0.35);
  return (
    <div style={{ opacity: p, translate: `${interpolate(p, [0, 1], [-60, 0])}px 0px`, scale: interpolate(p, [0, 0.6, 1], [0.7, 1.06, 1]), ...style }}>
      {children}
    </div>
  );
};

const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const Count: React.FC<{ t: number; s: number; d: number; from: number; to: number; suffix?: string }> = ({ t, s, d, from, to, suffix = "" }) => {
  const v = interpolate(t, [s, s + d], [from, to], { ...cl, easing: Easing.out(Easing.cubic) });
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(v)}{suffix}</span>;
};

const Big: React.FC<{ c?: string; size?: number; children: React.ReactNode }> = ({ c = YEL, size = 92, children }) => (
  <div style={{ fontSize: size, fontWeight: 900, color: c, lineHeight: 1.15, textShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>{children}</div>
);
const Txt: React.FC<{ size?: number; c?: string; children: React.ReactNode }> = ({ size = 50, c = "white", children }) => (
  <div style={{ fontSize: size, fontWeight: 700, color: c, lineHeight: 1.35 }}>{children}</div>
);
const Pill: React.FC<{ bg?: string; c?: string; children: React.ReactNode }> = ({ bg = YEL, c = "#111", children }) => (
  <span style={{ background: bg, color: c, padding: "4px 26px", borderRadius: 999, fontWeight: 900, display: "inline-block" }}>{children}</span>
);

/* ------------------------------------------------------------------ */
/* Overlays (motion graphics)                                          */
/* ------------------------------------------------------------------ */

const Overlays: React.FC<{ t: number }> = ({ t }) => {
  return (
    <>
      {/* HOOK */}
      {t < 5.4 && (
        <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: FF, direction: "rtl" }}>
          <div style={{ opacity: ex(t, 5.3), scale: interpolate(ap(t, 0.05, 0.5), [0, 1], [2.2, 1]) }}>
            <Pill bg={RED} c="white"><span style={{ fontSize: 52 }}>🚨 تنبيه جبائي</span></Pill>
          </div>
          <div style={{ marginTop: 26, opacity: Math.min(ap(t, 0.2), ex(t, 5.3)), translate: `0px ${interpolate(ap(t, 0.2), [0, 1], [60, 0])}px` }}>
            <div style={{ display: "inline-block", background: "rgba(0,0,0,0.6)", padding: "10px 36px", borderRadius: 28 }}>
              <Big size={84} c="white">عندك <span style={{ color: YEL }}>باتيندة</span> وما تخدمش؟</Big>
            </div>
          </div>
          {t > 4.0 && (
            <div style={{ marginTop: 20, opacity: ex(t, 5.3), scale: interpolate(ap(t, 4.1, 0.25), [0, 1], [2.5, 1]), rotate: `${interpolate(t, [4.1, 4.2, 4.3, 4.4, 4.5], [0, -4, 4, -2, 0], cl)}deg` }}>
              <Pill bg={YEL}><span style={{ fontSize: 60 }}>مديون للقباضة؟! 😳</span></Pill>
            </div>
          )}
        </div>
      )}

      {/* intro */}
      <Card t={t} s={9.6} e={13.2} top={1080} accent={RED} width={760}>
        <Txt>📉 النشاط متعطّل</Txt>
        <Big c={RED}>0 مليم دخل</Big>
      </Card>
      <Card t={t} s={18.75} e={26.7} top={960}>
        <Row t={t} s={18.9}><Pill bg={RED} c="white"><span style={{ fontSize: 46 }}>⚠️ الغلطة الغالية</span></Pill></Row>
        <Row t={t} s={22.1} style={{ marginTop: 22 }}><Txt size={54}>✅ الجباية تبدا من نهار <span style={{ color: YEL }}>تحلّ الباتيندة</span></Txt></Row>
        <Row t={t} s={24.82} style={{ marginTop: 10 }}><Txt size={50} c="#ffb3bb">❌ <s>موش من نهار أوّل ربح</s></Txt></Row>
      </Card>

      {/* section 1 */}
      <Card t={t} s={33.4} e={43.1}>
        <div style={{ direction: "ltr" }}><Big size={70}>Déclaration néant</Big></div>
        <Row t={t} s={34.7}><Txt>تصريح بـ «صفر» = <span style={{ color: RED }}>تخلّص زادة!</span></Txt></Row>
        {t > 39.1 && (
          <Row t={t} s={39.21} style={{ marginTop: 18 }}>
            <Pill bg={GRN}><span style={{ fontSize: 46, direction: "ltr", display: "inline-block" }}>Minimum de perception</span></Pill>
            <Txt size={42}>حدّ أدنى على كل تصريح شهري</Txt>
          </Row>
        )}
      </Card>
      <Card t={t} s={44.6} e={51.6}>
        <Txt size={44} c="#c8d3ff">الحدّ الأدنى / تصريح شهري</Txt>
        {[
          { s: 44.65, l: "شخص طبيعي – تقديري", v: 10 },
          { s: 47.72, l: "شخص طبيعي – حقيقي", v: 20 },
          { s: 49.87, l: "الشركات", v: 30 },
        ].map((r) => (
          <Row key={r.l} t={t} s={r.s} style={{ marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ flex: "0 0 360px", fontSize: 40, fontWeight: 700, textAlign: "right" }}>{r.l}</div>
              <div style={{ flex: 1, height: 64, background: "rgba(255,255,255,0.08)", borderRadius: 16, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${interpolate(t, [r.s, r.s + 0.6], [0, r.v / 30 * 100], { ...cl, easing: EASE })}%`, background: `linear-gradient(90deg, ${YEL}, #ff8a00)`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "flex-start", paddingRight: 18, fontSize: 40, fontWeight: 900, color: "#111" }}>{r.v} د</div>
              </div>
            </div>
          </Row>
        ))}
      </Card>
      <Card t={t} s={51.8} e={61.8} accent={RED}>
        <Txt>🏢 <span style={{ direction: "ltr", display: "inline-block" }}>SUARL</span> راقدة 12 شهر</Txt>
        <Row t={t} s={56.0} style={{ marginTop: 10 }}><Txt size={56}>30 د × 12 =</Txt></Row>
        <Row t={t} s={56.58}><Big size={130} c={RED}><Count t={t} s={56.6} d={1.9} from={0} to={360} /> د / العام</Big></Row>
        <Row t={t} s={59.94}><Txt size={42} c="#c8d3ff">➕ من غير خطايا ولا مصاريف أخرى</Txt></Row>
      </Card>

      {/* section 2 */}
      <Card t={t} s={62.3} e={71.6} accent={RED}>
        <Txt size={50}>تأخير خلاص القباضة = <span style={{ color: YEL }}>أغلى «قرض»</span></Txt>
        {t > 70 && <Row t={t} s={70.14}><Big size={120} c={RED}>الكلفة نار 🔥</Big></Row>}
      </Card>
      <Card t={t} s={71.9} e={81.4}>
        <Pill bg={GRN}><span style={{ fontSize: 42 }}>التسوية التلقائية (قبل المراقبة)</span></Pill>
        <Row t={t} s={74.32} style={{ marginTop: 16 }}><Big size={110}><span style={{ direction: "ltr", display: "inline-block" }}>1.25%</span> <span style={{ fontSize: 56, color: "white" }}>/ الشهر</span></Big></Row>
        <Row t={t} s={77.4}><Big size={86} c={RED}>+ <span style={{ direction: "ltr", display: "inline-block" }}>3%</span> <span style={{ fontSize: 50, color: "white" }}>خطية قارة</span></Big></Row>
        <Row t={t} s={79.6}><Txt size={44} c="#c8d3ff">⏱️ كان فتّ 60 يوم</Txt></Row>
      </Card>
      <Card t={t} s={81.5} e={94.6}>
        <Txt size={44} c="#c8d3ff">مثال: أصل دين 10.000 د</Txt>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 46, height: 380, marginTop: 20 }}>
          {[
            { s: 81.5, v: 10000, l: "اليوم", c: "#7aa2ff" },
            { s: 84.65, v: 11800, l: "بعد عام", c: YEL, tag: "+18%" },
            { s: 89.95, v: 14800, l: "بعد 3 سنين", c: RED, tag: "+48%" },
          ].map((b) => {
            const p = ap(t, b.s, 1.6);
            return (
              <div key={b.l} style={{ width: 230, opacity: ap(t, b.s, 0.3), textAlign: "center" }}>
                <div style={{ fontSize: 46, fontWeight: 900, color: b.c }}><Count t={t} s={b.s} d={1.6} from={b.v === 10000 ? 0 : 10000} to={b.v} /></div>
                {b.tag && <div style={{ fontSize: 34, fontWeight: 900, color: b.c, direction: "ltr" }}>{b.tag}</div>}
                <div style={{ height: (b.v / 14800) * 250 * p, background: `linear-gradient(180deg, ${b.c}, ${b.c}55)`, borderRadius: "18px 18px 6px 6px", marginTop: 8 }} />
                <div style={{ fontSize: 38, fontWeight: 700, marginTop: 8 }}>{b.l}</div>
              </div>
            );
          })}
        </div>
      </Card>
      <Card t={t} s={94.8} e={107.3} accent={RED}>
        <div style={{ scale: interpolate(t, [94.8, 95.0, 95.2, 95.4], [1, 1.08, 0.97, 1], cl) }}>
          <Pill bg={RED} c="white"><span style={{ fontSize: 56, direction: "ltr", display: "inline-block" }}>🚨 Contrôle fiscal</span></Pill>
        </div>
        <Row t={t} s={96.6} style={{ marginTop: 18 }}><Big size={96}><span style={{ direction: "ltr", display: "inline-block" }}>2.25%</span> <span style={{ fontSize: 52, color: "white" }}>/ الشهر</span></Big></Row>
        <Row t={t} s={100.4}><Big size={74} c="white">+ <span style={{ color: RED, direction: "ltr", display: "inline-block" }}>10% – 20%</span> <span style={{ fontSize: 46 }}>خطية قارة</span></Big></Row>
        <Row t={t} s={103.6} style={{ marginTop: 14 }}>
          <div style={{ background: RED, borderRadius: 26, padding: "8px 20px" }}>
            <Big size={88} c="white"><span style={{ direction: "ltr", display: "inline-block" }}>37% – 47%</span> <span style={{ fontSize: 48 }}>في العام</span></Big>
          </div>
          <Txt size={38} c="#c8d3ff">مقابل 18% في التسوية التلقائية</Txt>
        </Row>
      </Card>

      {/* section 3 */}
      <Card t={t} s={110.35} e={122.8}>
        <div style={{ display: "flex", gap: 24, justifyContent: "center" }}>
          <Row t={t} s={110.5} style={{ flex: 1 }}>
            <div style={{ border: `3px solid ${GRN}`, borderRadius: 26, padding: 18 }}>
              <div style={{ fontSize: 70 }}>💻</div>
              <div style={{ fontSize: 40, fontWeight: 900, direction: "ltr" }}>Télédéclaration</div>
              <div style={{ fontSize: 40, color: GRN, fontWeight: 900 }}>✅ عن بعد</div>
            </div>
          </Row>
          <Row t={t} s={113.94} style={{ flex: 1 }}>
            <div style={{ border: `3px solid ${RED}`, borderRadius: 26, padding: 18 }}>
              <div style={{ fontSize: 70 }}>📄</div>
              <div style={{ fontSize: 40, fontWeight: 900 }}>بالورق في القباضة</div>
              <div style={{ fontSize: 40, color: RED, fontWeight: 900 }}>❌ خطية</div>
            </div>
          </Row>
        </div>
        <Row t={t} s={116.14} style={{ marginTop: 22 }}>
          <Big size={78} c={RED}><span style={{ direction: "ltr", display: "inline-block" }}>0.1%</span> <span style={{ color: "white", fontSize: 50 }}>بحدّ أدنى</span> 200 د</Big>
        </Row>
        <Row t={t} s={121.05}><Txt size={40} c="#c8d3ff">حتى كان أصل الأداء صغير</Txt></Row>
      </Card>
      <Card t={t} s={123.1} e={137.25}>
        <Txt size={52}>📅 آجال التصريح – ديسمبر 2026</Txt>
        <div style={{ display: "flex", gap: 22, marginTop: 22 }}>
          {[
            { s: 127.31, d: 15, l: "الأشخاص الطبيعيين" },
            { s: 131.07, d: 21, l: "الشركات المنخرطة عن بعد" },
            { s: 134.67, d: 28, l: "الشركات موش منخرطين" },
          ].map((c) => (
            <Row key={c.d} t={t} s={c.s} style={{ flex: 1 }}>
              <div style={{ background: "white", borderRadius: 24, overflow: "hidden", color: "#111" }}>
                <div style={{ background: RED, color: "white", fontSize: 32, fontWeight: 900, padding: 6 }}>ديسمبر</div>
                <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1.1 }}>{c.d}</div>
                <div style={{ fontSize: 30, fontWeight: 700, padding: "0 8px 14px", lineHeight: 1.25 }}>{c.l}</div>
              </div>
            </Row>
          ))}
        </div>
      </Card>

      {/* section 4 */}
      <Card t={t} s={140.6} e={153.4}>
        <Big size={84}>⚖️ عفو جبائي 2027</Big>
        <Row t={t} s={144.28} style={{ marginTop: 14 }}><Txt size={44}>✅ صادق عليه البرلمان – 3 ديسمبر 2026</Txt></Row>
        <Row t={t} s={148.05} style={{ marginTop: 6 }}><Txt size={44} c={YEL}>⏳ مازال ما هبطش في الرائد الرسمي</Txt></Row>
        {t > 150 && (
          <Row t={t} s={150.41} style={{ marginTop: 16 }}>
            <div style={{ display: "inline-block", border: `6px solid ${RED}`, color: RED, borderRadius: 18, padding: "4px 26px", rotate: "-4deg", fontSize: 58, fontWeight: 900 }}>ما تعوّلش عليه!</div>
          </Row>
        )}
      </Card>
      <Card t={t} s={153.75} e={164.9}>
        <Row t={t} s={153.9}><Txt size={50}>🌐 تثبّت من وضعيتك <span style={{ color: YEL }}>عن بعد</span></Txt><Txt size={42} c="#c8d3ff">بوابة وزارة المالية</Txt></Row>
        <Row t={t} s={158.33} style={{ marginTop: 22 }}><Txt size={50}>🔒 بطّلت المشروع؟</Txt><Big size={70} c={RED}>سكّر الباتيندة قانونياً</Big></Row>
      </Card>

      {/* outro */}
      <Card t={t} s={165.1} e={172.4}>
        <Txt size={52}>الالتزام الجبائي موش مجرد أوراق…</Txt>
        <Row t={t} s={168.84}><Big size={80}>🛡️ هو حماية فلوسك</Big></Row>
      </Card>
      <Card t={t} s={172.6} e={181.0} accent={GRN}>
        {[
          { s: 172.59, l: "صرّح في وقتك" },
          { s: 173.78, l: "نظّم سيولتك" },
          { s: 177.26, l: "سوّي وضعيتك وإلا سكّر الباتيندة" },
        ].map((r) => (
          <Row key={r.l} t={t} s={r.s} style={{ textAlign: "right", marginTop: 8 }}>
            <Txt size={54}><span style={{ color: GRN }}>✔</span> {r.l}</Txt>
          </Row>
        ))}
      </Card>
      <Card t={t} s={181.1} e={DURATION_S + 1} top={900} accent={YEL}>
        <Big size={78}>💬 شاركونا تجاربكم</Big>
        <Txt size={42}>صارتلك مفاجأة مع القباضة؟</Txt>
        <div style={{ fontSize: 90, translate: `0px ${Math.sin(t * 6) * 14}px` }}>👇</div>
      </Card>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Question transition cards                                           */
/* ------------------------------------------------------------------ */


// merge consecutive Latin words so RTL layout keeps their order
const isLat = (w: string) => /[A-Za-zÀ-ÿ]/.test(w);
const mergeLatin = (ws: string[]) => ws.reduce<string[]>((a, w) => {
  if (a.length && isLat(w) && isLat(a[a.length - 1])) a[a.length - 1] += " " + w; else a.push(w);
  return a;
}, []).flatMap((w) => (isLat(w) && /[؟،]$/.test(w) ? [w.slice(0, -1), w.slice(-1)] : [w]));

const QuestionCard: React.FC<{ t: number }> = ({ t }) => {
  const q = HOLDS.find((x) => t >= x.h0 - 0.1 && t <= x.h1 + 0.1);
  if (!q) return null;
  const p = ap(t, q.h0 + 0.1, 0.45);
  const o = ex(t, q.h1, 0.35);
  const wipeIn = interpolate(t, [q.h0 - 0.1, q.h0 + 0.35], [-1600, 1600], cl);
  const wipeOut = interpolate(t, [q.h1 - 0.4, q.h1 + 0.02], [-1600, 1600], cl);
  const words = mergeLatin(q.q.split(" "));
  const read = interpolate(t, [q.h0 + 0.4, q.h1 - 0.4], [0, 100], cl);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(20,30,70,0.55), rgba(0,0,0,0.85))", opacity: Math.min(p, o) }} />
      <div style={{ position: "absolute", top: 480, left: 60, width: 960, direction: "rtl", fontFamily: FF, textAlign: "center", opacity: Math.min(p, o), scale: interpolate(p, [0, 1], [0.7, 1]) * interpolate(o, [0, 1], [1.15, 1]) * interpolate(t, [q.h0, q.h1], [1, 1.03], cl) }}>
        <div style={{ display: "inline-block", background: YEL, color: "#111", fontWeight: 900, fontSize: 54, padding: "6px 40px", borderRadius: 999, rotate: `${interpolate(p, [0, 1], [-10, -3])}deg` }}>
          ❓ سؤال {q.n} / 5
        </div>
        <div style={{ marginTop: 40, background: "rgba(255,255,255,0.97)", borderRadius: 44, padding: "48px 48px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", overflow: "hidden", position: "relative" }}>
          <div style={{ fontSize: 68, fontWeight: 900, color: "#0b1530", lineHeight: 1.45 }}>
            {words.map((w, i) => {
              const wp = ap(t, q.h0 + 0.35 + i * 0.09, 0.3);
              return (
                <span key={i} style={{ display: "inline-block", opacity: wp, translate: `0px ${interpolate(wp, [0, 1], [24, 0])}px`, marginLeft: 16, color: isLat(w) ? RED : undefined, direction: isLat(w) ? "ltr" : "rtl", unicodeBidi: "isolate" }}>
                  {w}
                </span>
              );
            })}
          </div>
          <div style={{ position: "absolute", bottom: 0, right: 0, height: 14, width: "100%", background: "#e8e8ee" }}>
            <div style={{ height: "100%", width: `${read}%`, background: YEL, marginLeft: "auto" }} />
          </div>
        </div>
      </div>
      {[wipeIn, wipeOut].map((x, i) => (
        <div key={i} style={{ position: "absolute", top: -400, left: 0, width: 520, height: 2800, background: i === 0 ? YEL : "white", translate: `${x}px 0px`, rotate: "18deg", opacity: x > -1599 && x < 1599 ? 0.95 : 0 }} />
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Subtitles                                                           */
/* ------------------------------------------------------------------ */

type W = { w: string; s: number; e: number; k: boolean };
type C = { s: number; e: number; words: W[] };

const Subtitles: React.FC<{ t: number }> = ({ t }) => {
  const c = (subs as C[]).find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const p = ap(t, c.s, 0.18);
  return (
    <div style={{ position: "absolute", top: 1560, left: 40, width: 1000, display: "flex", flexWrap: "wrap", justifyContent: "center", direction: "rtl", fontFamily: FF, gap: "6px 18px", scale: interpolate(p, [0, 1], [0.85, 1]), opacity: p }}>
      {c.words.reduce<W[]>((a, w) => {
        const l = a[a.length - 1];
        if (l && isLat(w.w) && isLat(l.w)) a[a.length - 1] = { ...l, w: l.w + " " + w.w, e: w.e, k: true }; else a.push(w);
        return a;
      }, []).map((w, i) => {
        const active = t >= w.s && t < w.e + 0.05;
        const latin = /[A-Za-z]/.test(w.w);
        return (
          <span
            key={i}
            style={{
              fontSize: 72, fontWeight: 900, lineHeight: 1.3,
              color: active ? "white" : w.k ? YEL : "white",
              background: active ? RED : "transparent",
              borderRadius: 18, padding: "0 14px",
              scale: active ? 1.08 : 1,
              direction: latin ? "ltr" : "rtl", unicodeBidi: "isolate",
              WebkitTextStroke: active ? "0px" : "3px #000",
              paintOrder: "stroke fill",
              textShadow: "0 6px 16px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Top bar                                                             */
/* ------------------------------------------------------------------ */

const TopBar: React.FC<{ t: number; ts: number }> = ({ t, ts }) => {
  let i = 0;
  while (i + 1 < SECTIONS.length && SECTIONS[i + 1].s <= ts) i++;
  const sec = SECTIONS[i];
  const p = ap(ts, sec.s + (i === 0 ? 5.2 : 0.2), 0.5);
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: "100%", background: "rgba(255,255,255,0.15)" }}>
        <div style={{ height: "100%", width: `${(t / DURATION_S) * 100}%`, background: `linear-gradient(270deg, ${YEL}, ${RED})`, marginLeft: "auto" }} />
      </div>
      {ts > 5.2 && (
        <div style={{ position: "absolute", top: 60, right: 50, direction: "rtl", fontFamily: FF, opacity: p, translate: `${interpolate(p, [0, 1], [200, 0])}px 0px` }}>
          <span style={{ background: "rgba(9,18,38,0.85)", color: "white", fontSize: 40, fontWeight: 900, padding: "8px 28px", borderRadius: 999, borderRight: `10px solid ${YEL}` }}>{sec.label}</span>
        </div>
      )}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { ts, hold } = srcOf(t);

  const qAmt = hold ? Math.min(ap(t, hold.h0, 0.4), ex(t, hold.h1, 0.35)) : 0;
  const zoom = zoomAt(ts) * (1 + 0.12 * qAmt) + (hold ? interpolate(t, [hold.h0, hold.h1], [0, 0.05], cl) * qAmt : 0);
  const shakeT = [4.1, 70.14, 92.4, 103.6, 150.41].find((s) => ts >= s && ts < s + 0.35);
  const shake = shakeT !== undefined && !hold ? Math.sin((ts - shakeT) * 90) * 10 * (1 - (ts - shakeT) / 0.35) : 0;
  const flash = Math.max(0, ...HOLDS.map((x) => interpolate(t, [x.h1 - 0.08, x.h1, x.h1 + 0.25], [0, 0.55, 0], cl)));

  // source segments between holds
  const cuts = [0, ...HOLDS.map((h) => Math.round(h.src * fps)), Math.round(SRC_DURATION * fps)];

  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ scale: zoom, transformOrigin: "50% 30%", translate: `${shake}px ${shake * 0.5}px`, filter: `blur(${qAmt * 16}px) saturate(${1.08 - qAmt * 0.4}) contrast(1.05)` }}>
        {cuts.slice(0, -1).map((c, i) => {
          const end = cuts[i + 1];
          const from = Math.round(outOf(c / fps - 1e-4) * fps) + (i > 0 ? HOLDS[i - 1].dur * fps : 0);
          return (
            <Sequence key={`v${i}`} from={Math.round(from)} durationInFrames={end - c}>
              <Video src={staticFile("video_hq.mp4")} trimBefore={c} trimAfter={end} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </Sequence>
          );
        })}
        {HOLDS.map((h) => (
          <Sequence key={`h${h.n}`} from={Math.round(h.h0 * fps)} durationInFrames={Math.round(h.dur * fps)}>
            <Img src={staticFile(`freeze/q${h.n}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 70%, rgba(0,0,0,0.55) 100%)" }} />

      {!hold && <Overlays t={ts} />}
      {!hold && <Subtitles t={ts} />}
      <QuestionCard t={t} />
      <TopBar t={t} ts={ts} />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />

      <Audio src={staticFile("music.wav")} volume={1} />
      {SFX_OUT.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))} durationInFrames={Math.round(2 * fps)} layout="none">
          <Audio src={staticFile(`sfx/${s.src}.wav`)} volume={s.v ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
