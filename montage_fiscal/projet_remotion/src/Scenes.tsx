import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, clamp, enter, EASE_OUT, EASE_IN_OUT, BACK } from "./theme";

export const revealEnd = (q: string) => 10 + q.split(" ").length * 1.6 + 6;

/* ------------------------------------------------------------ question pause */
export const QuestionScene: React.FC<{ q: string; n: number; img: string; len: number }> = ({ q, n, img, len }) => {
  const f = useCurrentFrame();
  const inP = enter(f, 0, 10, EASE_OUT);
  const outP = enter(f, len - 9, 9, EASE_IN_OUT);
  const blur = 26 * inP * (1 - outP);
  const dark = 0.62 * inP * (1 - outP);
  const cardV = Math.min(enter(f, 3, 12), 1 - outP);
  const badge = enter(f, 4, 14, BACK);
  // split into tokens; keep consecutive latin words together (correct bidi order) and detach Arabic punctuation
  const words: string[] = [];
  q.split(" ").forEach((w) => {
    const m = w.match(/^(.*?)([؟،.]?)$/) as RegExpMatchArray;
    const core = m[1];
    const punct = m[2];
    const last = words[words.length - 1];
    if (/[A-Za-z]/.test(core) && last && /[A-Za-z]/.test(last) && !/[\u0600-\u06FF]/.test(last)) words[words.length - 1] = `${last} ${core}`;
    else words.push(core);
    if (punct) words[words.length - 1] += `\u2068${punct}`;
  });
  const holdStart = revealEnd(q);
  const prog = interpolate(f, [holdStart, len - 10], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <AbsoluteFill style={{ scale: String(1 + 0.05 * (f / len)), transformOrigin: "540px 600px" }}>
        <Img src={staticFile(img)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${blur}px) saturate(${1 - 0.3 * inP})` }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,26,51,${dark * 0.85}) 0%, rgba(10,26,51,${dark}) 50%, rgba(5,12,25,${dark * 1.1}) 100%)` }} />
      {/* decorative rings */}
      <AbsoluteFill style={{ opacity: cardV * 0.35 }}>
        <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 900, border: `3px solid ${C.gold}`, left: -420, top: 120, scale: String(0.8 + 0.2 * enter(f, 0, 40)) }} />
        <div style={{ position: "absolute", width: 600, height: 600, borderRadius: 600, border: `2px solid ${C.gold}`, right: -300, bottom: 160, scale: String(0.8 + 0.2 * enter(f, 4, 40)) }} />
      </AbsoluteFill>

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 70px", opacity: cardV, scale: String(interpolate(cardV, [0, 1], [0.94, 1])), direction: "rtl", fontFamily: FONT }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46, width: "100%" }}>
          {/* badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 22, scale: String(badge) }}>
            <div style={{ fontSize: 58, fontWeight: 900, color: C.white }}>السؤال</div>
            <div
              style={{
                width: 130, height: 130, borderRadius: 34, background: `linear-gradient(135deg, ${C.gold2}, ${C.gold})`,
                color: C.navy, fontSize: 92, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center",
                rotate: `${interpolate(badge, [0, 1], [-20, 0])}deg`, boxShadow: `0 12px 40px ${C.gold}55`,
              }}
            >
              {n}
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, color: "rgba(255,255,255,0.6)" }}>من 5</div>
          </div>

          {/* question */}
          <div
            style={{
              background: "rgba(255,255,255,0.06)",
              border: `2px solid rgba(245,184,46,0.4)`,
              borderRadius: 40,
              padding: "44px 46px",
              boxShadow: "0 30px 90px rgba(0,0,0,0.45)",
              width: "100%",
            }}
          >
            <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.62, color: C.white, textAlign: "center" }}>
              {words.map((w, i) => {
                const p = enter(f, 10 + i * 1.6, 7, EASE_OUT);
                const hot = /\d/.test(w) || /[A-Za-z]/.test(w);
                return (
                  <React.Fragment key={i}>
                    <span
                      style={{
                        display: "inline-block",
                        opacity: p,
                        translate: `0px ${interpolate(p, [0, 1], [24, 0])}px`,
                        color: hot ? C.gold : C.white,
                      }}
                    >
                      {/[A-Za-z]/.test(w) ? (
                        <>
                          <bdi dir="ltr">{w.split("\u2068")[0]}</bdi>
                          {w.split("\u2068")[1] ?? ""}
                        </>
                      ) : (
                        w.replace("\u2068", "")
                      )}
                    </span>{" "}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* reading timer */}
          <div style={{ width: "70%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: enter(f, holdStart - 6, 10) }}>
            <div style={{ width: "100%", height: 10, borderRadius: 5, background: "rgba(255,255,255,0.18)", overflow: "hidden" }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", background: C.gold, borderRadius: 5, marginRight: 0 }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "rgba(255,255,255,0.65)" }}>⏸ خوذ وقتك واقرا السؤال</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ end card */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const v = enter(f, 0, 12);
  const a = enter(f, 8, 16, BACK);
  const b = enter(f, 22, 14);
  const c = enter(f, 34, 14, BACK);
  const fadeOut = interpolate(f, [105, 122], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: v * fadeOut, background: `radial-gradient(circle at 50% 40%, ${C.navy2} 0%, ${C.navy} 55%, #050C19 100%)`, direction: "rtl", fontFamily: FONT, justifyContent: "center", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: "absolute", width: 500 + i * 260, height: 500 + i * 260, borderRadius: 2000, border: `2px solid ${C.gold}`, opacity: 0.18 - i * 0.04, scale: String(0.85 + 0.15 * enter(f, i * 5, 40) + f * 0.0008) }} />
      ))}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, textAlign: "center", padding: "0 80px" }}>
        <div style={{ fontSize: 36, color: C.gold2, fontWeight: 700, letterSpacing: 3, scale: String(a) }}>CONTRÔLE FISCAL</div>
        <div style={{ fontSize: 108, color: C.white, fontWeight: 900, lineHeight: 1.15, scale: String(a) }}>المراجعة الجبائية</div>
        <div style={{ fontSize: 56, color: C.gold, fontWeight: 900, opacity: b, translate: `0px ${interpolate(b, [0, 1], [30, 0])}px` }}>
          اعرف حقوقك… واحمي شركتك
        </div>
        <div style={{ marginTop: 40, display: "flex", gap: 24, scale: String(c) }}>
          <div style={{ background: C.gold, color: C.navy, borderRadius: 50, padding: "14px 40px", fontSize: 44, fontWeight: 900 }}>👍 لايك</div>
          <div style={{ background: "rgba(255,255,255,0.12)", color: C.white, borderRadius: 50, padding: "14px 40px", fontSize: 44, fontWeight: 900, border: "2px solid rgba(255,255,255,0.4)" }}>🔁 شارك</div>
          <div style={{ background: "rgba(255,255,255,0.12)", color: C.white, borderRadius: 50, padding: "14px 40px", fontSize: 44, fontWeight: 900, border: "2px solid rgba(255,255,255,0.4)" }}>💬 علّق</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
