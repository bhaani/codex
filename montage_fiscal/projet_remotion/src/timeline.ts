export const FPS = 25;
export const W = 1080;
export const H = 1920;

// Cut points in SOURCE frames (all fall inside pauses between sentences)
export const CUTS = [0, 920, 1678, 2405, 3170, 4138, 5518];

export const QUESTIONS = [
  "شنوّة الفرق بين المراجعة الجبائية الأولية والمراجعة المحدودة والمراجعة المعمّقة، وشنوّة الحقوق متاع المواطن وقت اللي يجيه contrôle fiscal؟",
  "كان القباضة طالبت صاحب باتيندة بـ100 ألف دينار، هل يلزمو يخلّص المبلغ الكل وإلا عندو الحق يعترض؟ وكيفاش يتصرّف؟",
  "كان واحد شرى دار بـ400 مليون عن طريق كريدي بنكي وفلوس تسلّفهم من عايلتو، كيفاش يثبت للقباضة اللي الفلوس هاذي موش مداخيل ما صرّحش بيها؟",
  "كان المواطن يعترض على التوظيف الإجباري ويمشي للمحكمة، هل العقلة تتوقّف وحدها وإلا يلزمو يخلّص نسبة من الدين الجبائي؟",
  "شنوّة أهم الحاجات اللي يلزم صاحب المؤسسة يعملهم من توّة باش يحمي روحو من المشاكل الجبائية وما يلقاش روحو نهار آخر مطالب بمبالغ ما ينجمش يخلّصها؟",
];

// Pause length for each question (frames) — long enough to read comfortably
export const FREEZE_LEN = [225, 205, 235, 205, 240];
export const END_CARD = 110;

export type Segment = { srcStart: number; srcEnd: number; outStart: number };
export type Freeze = { index: number; outStart: number; len: number; srcFrame: number };

export const SEGMENTS: Segment[] = [];
export const FREEZES: Freeze[] = [];
let cursor = 0;
for (let i = 0; i < CUTS.length - 1; i++) {
  if (i > 0) {
    FREEZES.push({ index: i - 1, outStart: cursor, len: FREEZE_LEN[i - 1], srcFrame: CUTS[i] });
    cursor += FREEZE_LEN[i - 1];
  }
  SEGMENTS.push({ srcStart: CUTS[i], srcEnd: CUTS[i + 1], outStart: cursor });
  cursor += CUTS[i + 1] - CUTS[i];
}
export const VIDEO_END = cursor;
export const TOTAL = cursor + END_CARD;

/** Map a time in source seconds to an output frame */
export const srcToOut = (sec: number): number => {
  const f = Math.round(sec * FPS);
  for (const s of SEGMENTS) {
    if (f >= s.srcStart && f < s.srcEnd) return s.outStart + (f - s.srcStart);
  }
  const last = SEGMENTS[SEGMENTS.length - 1];
  return last.outStart + (f - last.srcStart);
};

// Answer ranges (source seconds) — used by the top chip
export const SECTIONS = [
  { from: 36.8, to: 67.12, n: 1, title: "الآجال القانونية" },
  { from: 67.12, to: 96.2, n: 2, title: "المحاسبة المنظّمة" },
  { from: 96.2, to: 126.8, n: 3, title: "إثبات مصدر الفلوس" },
  { from: 126.8, to: 165.52, n: 4, title: "العقلة وتوقيف التنفيذ" },
  { from: 165.52, to: 190.45, n: 5, title: "الوقاية الجبائية" },
  { from: 190.45, to: 207.0, n: 0, title: "الخلاصة" },
];
