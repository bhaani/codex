import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import {
  IconAlert,
  IconBank,
  IconChart,
  IconCheck,
  IconDoc,
  IconGavel,
  IconHourglass,
  IconLock,
  IconRefresh,
  IconShield,
  IconUser,
  IconX,
} from "../ui";
import { BACK, Beat, Disc, P, Paper, PaperIn, Strip, T, Tape, clamp, prog, useBoil, useStep } from "./ui";

/* ===================== 1. HOOK (420) ===================== */
export const S1: React.FC = () => {
  const f = useStep();
  const shake = f > 150 && f < 176 ? Math.sin(f * 2.2) * 12 : 0;
  const wob = Math.sin(f / 5) * 4;
  return (
    <AbsoluteFill>
      <Beat from={0} dur={140}>
        <PaperIn from="pop" dur={14}>
          <div style={{ rotate: `${wob}deg` }}>
            <Disc seed="siren" color={P.red} size={210}>
              <IconAlert s={120} c={P.white} />
            </Disc>
          </div>
        </PaperIn>
        <PaperIn delay={12} spin={-6}>
          <Strip seed="h1" text="عندك باتيندة" size={130} rot={-2} />
        </PaperIn>
        <PaperIn delay={26} spin={5}>
          <Strip seed="h2" color={P.mustard} text="وتخلّص في الأداءات من سنين؟" size={68} rot={1.5} />
        </PaperIn>
      </Beat>

      <Beat from={140} dur={120}>
        <PaperIn spin={-4}>
          <Strip seed="h3" text="أما ماكش مرسّم في" size={86} rot={-1.5} />
        </PaperIn>
        <PaperIn delay={10} from="pop" dur={14}>
          <div style={{ translate: `${shake}px 0px`, position: "relative" }}>
            <Strip seed="rne" color={P.red} ink={P.white} size={230} rot={3} pad="20px 70px 0">
              RNE؟
            </Strip>
            <Tape style={{ top: -20, right: 40 }} rot={12} />
            <Tape style={{ bottom: -14, left: 30 }} rot={-10} />
          </div>
        </PaperIn>
        <PaperIn delay={26}>
          <T size={58} color={P.inkSoft} body weight={700}>
            السجل الوطني للمؤسسات
          </T>
        </PaperIn>
      </Beat>

      <Beat from={260} dur={160} gap={34}>
        <PaperIn from="pop" dur={14}>
          <Disc seed="hg" color={P.white} size={230}>
            <IconHourglass s={150} c={P.ink} sand={interpolate(f, [260, 420], [0, 1], clamp)} />
          </Disc>
        </PaperIn>
        <PaperIn delay={10}>
          <T size={84}>عندك</T>
        </PaperIn>
        <PaperIn delay={16} from="pop" dur={16}>
          <Strip seed="6m" color={P.mustard} size={250} rot={-3} pad="20px 60px 0">
            6 شهور
          </Strip>
        </PaperIn>
        <PaperIn delay={32}>
          <Strip seed="h4" color={P.teal} ink={P.white} size={66} rot={1.5}>
            باش تنقذ روحك من غير خطايا
          </Strip>
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};

/* ===================== 2. PROBLEM (480) ===================== */
export const S2: React.FC = () => {
  const f = useStep();
  const flip = prog(f, 150, 10);
  return (
    <AbsoluteFill>
      <Beat from={0} dur={230} gap={30}>
        <PaperIn>
          <Strip seed="p1" text="برشا تجّار وأصحاب مشاريع" size={78} rot={-1} />
        </PaperIn>
        <PaperIn delay={12}>
          <T size={60} color={P.inkSoft}>
            يعتقدو إلّي…
          </T>
        </PaperIn>
        <PaperIn delay={34} from="right" spin={-10}>
          <Strip seed="c1" color={P.mustard} text="الباتيندة" size={80} rot={-3} />
        </PaperIn>
        <PaperIn delay={50} from="pop">
          <T size={110}>+</T>
        </PaperIn>
        <PaperIn delay={62} from="left" spin={10}>
          <Strip seed="c2" color={P.mustard} text="خلاص القباضة" size={80} rot={2.5} />
        </PaperIn>
        <PaperIn delay={90} from="pop">
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <T size={100}>=</T>
            <div style={{ position: "relative", width: 150, height: 150, transform: `rotateY(${flip * 180}deg)` }}>
              {flip < 0.5 ? (
                <Disc seed="ok" color={P.green} size={150}>
                  <IconCheck s={90} />
                </Disc>
              ) : (
                <div style={{ transform: "rotateY(180deg)" }}>
                  <Disc seed="ko" color={P.red} size={150}>
                    <IconX s={90} />
                  </Disc>
                </div>
              )}
            </div>
            <T size={100}>يكفيو؟</T>
          </div>
        </PaperIn>
      </Beat>

      <Beat from={230} dur={250} gap={36}>
        <PaperIn>
          <T size={74} color={P.inkSoft}>
            ويفاجؤوا بعد سنين…
          </T>
        </PaperIn>
        <TicketPile start={10} />
        <PaperIn delay={64} from="pop">
          <Strip seed="heavy" color={P.red} ink={P.white} size={100} rot={-2}>
            بخطايا ثقيلة
          </Strip>
        </PaperIn>
        <PaperIn delay={80}>
          <T size={52} body weight={700} color={P.inkSoft}>
            في السجل الوطني للمؤسسات (RNE)
          </T>
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};

const TicketPile: React.FC<{ start: number }> = ({ start }) => {
  const f = useStep();
  const years = ["2021", "2022", "2023", "2024", "2025"];
  return (
    <div style={{ position: "relative", width: 820, height: 500 }}>
      {years.map((y, i) => {
        const p = prog(f, start + i * 10, 16, BACK);
        const rot = [-7, 6, -4, 8, -3][i];
        return (
          <div
            key={y}
            style={{
              position: "absolute",
              left: 120 + ((i % 2) * 2 - 1) * 40,
              bottom: i * 92,
              opacity: f >= start + i * 10 ? 1 : 0,
              translate: `0px ${(1 - p) * -700}px`,
            }}
          >
            <Paper seed={`t${y}`} color={i % 2 ? P.pink : P.white} rot={rot}>
              <div
                style={{
                  width: 560,
                  height: 96,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 40px",
                  borderRight: `18px solid ${P.red}`,
                }}
              >
                <T size={58} color={P.redDark}>
                  خطية تأخير
                </T>
                <T size={48} color={P.inkSoft} body weight={900}>
                  {y}
                </T>
              </div>
            </Paper>
          </div>
        );
      })}
    </div>
  );
};

/* ===================== 3. OPPORTUNITY (300) ===================== */
export const S3: React.FC = () => {
  const f = useStep();
  const open = prog(f, 70, 36);
  const spin = f * 0.4;
  return (
    <AbsoluteFill>
      <Beat from={0} dur={300} gap={44}>
        <PaperIn from="up">
          <div style={{ position: "relative" }}>
            <Paper seed="law" color={P.white} rot={-2}>
              <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "14px 50px 4px" }}>
                <IconDoc s={90} c={P.red} />
                <T size={84}>قانون المالية 2027</T>
              </div>
            </Paper>
            <Tape style={{ top: -22, left: "40%" }} rot={-4} />
          </div>
        </PaperIn>
        <PaperIn delay={24} from="pop">
          <div style={{ position: "relative", width: 640, height: 640, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {/* paper sunburst */}
            <svg
              width={640}
              height={640}
              viewBox="-100 -100 200 200"
              style={{ position: "absolute", inset: 0, opacity: open, scale: String(0.6 + 0.4 * open), rotate: `${spin}deg` }}
            >
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                const b = a + Math.PI / 16;
                return (
                  <path
                    key={i}
                    d={`M0 0 L${Math.cos(a) * 100} ${Math.sin(a) * 100} L${Math.cos(b) * 100} ${Math.sin(b) * 100}Z`}
                    fill={i % 2 ? P.mustard : "#F7C66B"}
                  />
                );
              })}
            </svg>
            {/* door frame */}
            <div style={{ position: "relative", width: 360, height: 500, perspective: 1400 }}>
              <Paper seed="frame" color={P.tealDark} style={{ position: "absolute", inset: -24 }} inner={{ width: "100%", height: "100%" }} />
              <div style={{ position: "absolute", inset: 0, background: "#FFF3C9", boxShadow: `inset 0 0 80px ${P.mustard}` }} />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transformOrigin: "right center",
                  rotate: `0 1 0 ${-105 * open}deg`,
                }}
              >
                <Paper seed="door" color={P.red} style={{ width: "100%", height: "100%" }} inner={{ width: "100%", height: "100%" }} boil={false}>
                  <div style={{ position: "relative", width: "100%", height: "100%" }}>
                    <div style={{ position: "absolute", inset: "40px 40px 270px", border: `6px solid ${P.redDark}`, borderRadius: 10 }} />
                    <div style={{ position: "absolute", inset: "270px 40px 40px", border: `6px solid ${P.redDark}`, borderRadius: 10 }} />
                    <div style={{ position: "absolute", left: 30, top: 240, width: 36, height: 36, borderRadius: 36, background: P.mustard }} />
                  </div>
                </Paper>
              </div>
            </div>
          </div>
        </PaperIn>
        <PaperIn delay={100}>
          <Strip seed="door-t" color={P.white} size={78} rot={-1.5}>
            فتحلك <span style={{ color: P.red }}>باب استثنائي</span> للتسوية
          </Strip>
        </PaperIn>
        <PaperIn delay={130}>
          <T size={60} color={P.inkSoft}>
            أما بشروط ووقت محدّد
          </T>
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};

/* ===================== 4. CALENDAR (660) ===================== */
const MONTHS = ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان"];

export const S4: React.FC = () => {
  const f = useStep();
  return (
    <AbsoluteFill>
      <Beat from={0} dur={340} gap={40}>
        <PaperIn>
          <T size={70} color={P.inkSoft}>
            الرزنامة واضحة
          </T>
        </PaperIn>
        <PaperIn delay={8} from="pop">
          <Strip seed="6exact" color={P.mustard} size={120} rot={-2}>
            6 شهور بالضبط
          </Strip>
        </PaperIn>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 270px)", gap: 30 }}>
          {MONTHS.map((m, i) => {
            const lit = f >= 170 + i * 14;
            return (
              <PaperIn key={m} delay={46 + i * 12} from="pop" dur={12}>
                <div style={{ position: "relative" }}>
                  <Paper seed={`m${i}`} color={lit ? P.teal : P.white} rot={[-3, 2, -1, 3, -2, 1][i]}>
                    <div style={{ height: 180, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                      <T size={34} body weight={700} color={lit ? "#CFEDEA" : P.inkSoft}>
                        2027
                      </T>
                      <T size={70} color={lit ? P.white : P.ink} style={{ lineHeight: 1.1 }}>
                        {m}
                      </T>
                    </div>
                  </Paper>
                  {lit ? (
                    <div style={{ position: "absolute", top: -18, left: -10 }}>
                      <Disc seed={`chk${i}`} color={P.green} size={70}>
                        <IconCheck s={42} />
                      </Disc>
                    </div>
                  ) : null}
                </div>
              </PaperIn>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 30, marginTop: 10 }}>
          <PaperIn delay={120} spin={-8}>
            <DateTag seed="start" label="يبدأ العفو" date="1 جانفي 2027" color={P.green} />
          </PaperIn>
          <PaperIn delay={140} spin={8}>
            <DateTag seed="end" label="يوفى نهار" date="30 جوان 2027" color={P.red} />
          </PaperIn>
        </div>
      </Beat>

      <Beat from={340} dur={320} gap={40}>
        <PaperIn>
          <Strip seed="cov1" text="يشمل كل الإجراءات" size={84} rot={-1.5} />
        </PaperIn>
        <PaperIn delay={12}>
          <T size={64} color={P.inkSoft}>
            إلّي فات أجلها القانوني
          </T>
        </PaperIn>
        <PaperIn delay={28}>
          <T size={56} color={P.red}>
            على أقصى تقدير
          </T>
        </PaperIn>
        <PaperIn delay={44} from="pop" dur={18}>
          <CalendarPage />
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};

const DateTag: React.FC<{ seed: string; label: string; date: string; color: string }> = ({ seed, label, date, color }) => (
  <Paper seed={seed} color={P.white} rot={seed === "start" ? -2 : 2}>
    <div style={{ padding: "18px 34px 10px", borderTop: `16px solid ${color}`, minWidth: 380 }}>
      <T size={38} body weight={700} color={P.inkSoft}>
        {label}
      </T>
      <T size={60} color={color}>
        {date}
      </T>
    </div>
  </Paper>
);

const CalendarPage: React.FC = () => {
  const f = useStep();
  const boil = useBoil("cal", 1);
  return (
    <div style={{ position: "relative", rotate: `${-3 + boil}deg` }}>
      {/* sheets stacked behind */}
      <Paper seed="cal-b2" color={P.cream} style={{ position: "absolute", inset: 0, translate: "22px 22px" }} inner={{ width: "100%", height: "100%" }} />
      <Paper seed="cal-b1" color={P.white} style={{ position: "absolute", inset: 0, translate: "11px 11px" }} inner={{ width: "100%", height: "100%" }} />
      <Paper seed="cal" color={P.white}>
        <div style={{ width: 460 }}>
          <div style={{ background: P.red, padding: "14px 0 4px" }}>
            <T size={62} color={P.white}>
              ديسمبر 2026
            </T>
          </div>
          <T size={240} style={{ lineHeight: 1.35 }}>
            31
          </T>
        </div>
      </Paper>
      <div style={{ position: "absolute", top: -26, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 26, height: 70, borderRadius: 14, background: P.inkSoft, boxShadow: "0 4px 6px rgba(0,0,0,0.25)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: f > 100 ? 1 : 0 }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
          <ellipse cx="50" cy="64" rx="34" ry="24" fill="none" stroke={P.red} strokeWidth="2.2" strokeDasharray="220" strokeDashoffset={220 * (1 - prog(f, 100, 24))} />
        </svg>
      </div>
    </div>
  );
};

/* ===================== 5. SCOPE (540) ===================== */
const ITEMS: { t: string; sub?: string; icon: React.ReactNode; c: string }[] = [
  { t: "الترسيم", icon: <IconDoc s={70} c={P.white} />, c: P.teal },
  { t: "تحيين المعطيات", icon: <IconRefresh s={70} c={P.white} />, c: P.green },
  { t: "التصريح بالمستفيد الحقيقي", icon: <IconUser s={70} c={P.white} />, c: P.mustard },
  { t: "إيداع القوائم المالية 2025", sub: "إلّي كان آخر أجل ليها 31 جويلية 2026", icon: <IconChart s={70} c={P.white} />, c: P.red },
];

export const S5: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} dur={540} gap={36}>
      <PaperIn>
        <Strip seed="what" color={P.mustard} size={104} rot={-2}>
          شنوّة يشمل؟
        </Strip>
      </PaperIn>
      <div style={{ display: "flex", flexDirection: "column", gap: 30, width: "100%" }}>
        {ITEMS.map((it, i) => (
          <PaperIn key={it.t} delay={40 + i * 70} from={i % 2 ? "left" : "right"} spin={i % 2 ? 6 : -6} dur={18}>
            <div style={{ position: "relative" }}>
              <Paper seed={`it${i}`} color={P.white} rot={[1, -1, 1.2, -0.8][i]}>
                <div style={{ display: "flex", alignItems: "center", gap: 34, padding: "26px 36px", textAlign: "right" }}>
                  <Disc seed={`itd${i}`} color={it.c} size={120}>
                    {it.icon}
                  </Disc>
                  <div>
                    <T size={64} style={{ lineHeight: 1.3 }}>
                      {it.t}
                    </T>
                    {it.sub ? (
                      <T size={38} body weight={700} color={P.red}>
                        {it.sub}
                      </T>
                    ) : null}
                  </div>
                </div>
              </Paper>
              <Tape style={{ top: -16, left: 30 }} rot={i % 2 ? 8 : -8} w={130} />
            </div>
          </PaperIn>
        ))}
      </div>
    </Beat>
  </AbsoluteFill>
);

/* ===================== 6. AMNESTY (600) ===================== */
export const S6: React.FC = () => {
  const f = useStep();
  const pct = Math.round(interpolate(f, [20, 110], [0, 100], clamp));
  return (
    <AbsoluteFill>
      <Beat from={0} dur={240} gap={40}>
        <PaperIn>
          <Strip seed="drop" text="طرح خطايا التأخير" size={88} rot={-1.5} />
        </PaperIn>
        <PaperIn delay={6} from="pop">
          <div style={{ position: "relative", width: 520, height: 520 }}>
            <Paper seed="pie-base" color={P.cream} round={520} inner={{ width: 520, height: 520, borderRadius: 520, clipPath: "none" }} />
            <div
              style={{
                position: "absolute",
                inset: 30,
                borderRadius: 999,
                background: `conic-gradient(${P.green} ${pct * 3.6}deg, transparent 0deg)`,
                filter: "drop-shadow(0 6px 4px rgba(60,35,15,0.3))",
              }}
            />
            <div style={{ position: "absolute", inset: 110 }}>
              <Disc seed="pie-c" color={P.white} size={300}>
                <T size={130} style={{ direction: "ltr", lineHeight: 1 }}>
                  {pct}%
                </T>
              </Disc>
            </div>
          </div>
        </PaperIn>
        <PaperIn delay={110}>
          <T size={58} color={P.inkSoft}>
            الدولة تتنازل على كل خطايا التأخير
          </T>
        </PaperIn>
      </Beat>

      <Beat from={240} dur={170} gap={34}>
        <PaperIn>
          <T size={60} color={P.inkSoft}>
            في القانون العادي، الخطية توصل لـ
          </T>
        </PaperIn>
        <PaperIn delay={10} from="pop">
          <Strip seed="50" color={P.red} ink={P.white} size={96} rot={-2}>
            50% على كل شهر تأخير
          </Strip>
        </PaperIn>
        <PaperIn delay={18}>
          <T size={46} body weight={700} color={P.inkSoft}>
            من معلوم الإجراء
          </T>
        </PaperIn>
        <PaperBars start={28} />
      </Beat>

      <Beat from={410} dur={190} gap={36}>
        <PaperIn from="pop">
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Disc seed="warn" color={P.mustard} size={130}>
              <IconAlert s={80} c={P.ink} />
            </Disc>
            <Strip seed="notfree" color={P.ink} ink={P.mustard} size={110} rot={-2}>
              أما موش بلاش!
            </Strip>
          </div>
        </PaperIn>
        <PaperIn delay={24} from="right">
          <Note seed="n1" color={P.mustard} icon={<IconLock s={60} c={P.white} />} text="المعاليم الأصلية متاع الإجراءات تبقى لازمة الخلاص" />
        </PaperIn>
        <PaperIn delay={60} from="left">
          <Note seed="n2" color={P.red} icon={<IconX s={60} c={P.white} />} text="الخطايا إلّي خلّصتها قبل ما ترجعش" />
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};

const Note: React.FC<{ seed: string; color: string; icon: React.ReactNode; text: string }> = ({ seed, color, icon, text }) => (
  <div style={{ position: "relative" }}>
    <Paper seed={seed} color={P.white} rot={seed === "n1" ? 1 : -1}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "26px 36px", textAlign: "right" }}>
        <Disc seed={`${seed}d`} color={color} size={110}>
          {icon}
        </Disc>
        <T size={56} body weight={900} style={{ lineHeight: 1.35 }}>
          {text}
        </T>
      </div>
    </Paper>
    <Tape style={{ top: -18, right: "45%" }} rot={-5} w={140} />
  </div>
);

const PaperBars: React.FC<{ start: number }> = ({ start }) => {
  const f = useStep();
  const strike = prog(f, start + 90, 14);
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 34, height: 420, direction: "ltr" }}>
        {[1, 2, 3, 4, 5].map((m, i) => {
          const h = prog(f, start + i * 10, 16, BACK) * (m * 74);
          return (
            <div key={m} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Paper seed={`bar${m}`} color={i % 2 ? P.red : P.redDark} inner={{ width: 110, height: Math.max(1, h) }} />
              <T size={38} body weight={700} color={P.inkSoft}>
                ش{m}
              </T>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: -50, right: -50, top: "42%", scale: `${strike} 1`, transformOrigin: "left" }}>
        <Paper seed="strike" color={P.green} rot={-14} inner={{ height: 46 }} />
      </div>
    </div>
  );
};

/* ===================== 7. PATENTE ≠ RNE (600) ===================== */
const IdCard: React.FC<{ seed: string; title: string; role: string; where: string; color: string; icon: React.ReactNode; rot: number }> = ({
  seed,
  title,
  role,
  where,
  color,
  icon,
  rot,
}) => (
  <div style={{ position: "relative" }}>
    <Paper seed={seed} color={P.white} rot={rot}>
      <div style={{ display: "flex", alignItems: "center", gap: 34, width: 880, padding: "28px 40px", textAlign: "right", borderRight: `26px solid ${color}` }}>
        <Disc seed={`${seed}d`} color={color} size={150}>
          {icon}
        </Disc>
        <div>
          <T size={80} style={{ lineHeight: 1.2 }}>
            {title}
          </T>
          <T size={54} color={color}>
            {role}
          </T>
          <T size={38} body weight={700} color={P.inkSoft}>
            {where}
          </T>
        </div>
      </div>
    </Paper>
    <Tape style={{ top: -20, left: 60 }} rot={-10} />
  </div>
);

export const S7: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} dur={300} gap={36}>
      <PaperIn>
        <T size={80} style={{ lineHeight: 1.35 }}>
          الباتيندة حاجة
          <br />
          والـ RNE حاجة أخرى
        </T>
      </PaperIn>
      <PaperIn delay={30} from="right" spin={-6}>
        <IdCard seed="pat" title="الباتيندة" role="هويتك الجبائية" where="القباضة" color={P.mustard} icon={<IconBank s={86} c={P.white} />} rot={-1.5} />
      </PaperIn>
      <PaperIn delay={56} from="pop">
        <Disc seed="neq" color={P.red} size={140}>
          <T size={110} color={P.white} body weight={900} style={{ lineHeight: 1 }}>
            ≠
          </T>
        </Disc>
      </PaperIn>
      <PaperIn delay={72} from="left" spin={6}>
        <IdCard seed="rnec" title="الـ RNE" role="هويتك القانونية" where="السجل الوطني للمؤسسات" color={P.teal} icon={<IconShield s={86} c={P.white} />} rot={1.5} />
      </PaperIn>
    </Beat>

    <Beat from={300} dur={300} gap={34}>
      <PaperIn>
        <T size={66} color={P.inkSoft}>
          حتى كانك تاجر في النظام التقديري
        </T>
      </PaperIn>
      <PaperIn delay={8}>
        <Strip seed="forf" color={P.mustard} size={62} rot={2} body>
          <span style={{ direction: "ltr", display: "inline-block" }}>Forfaitaire</span>
        </Strip>
      </PaperIn>
      <PaperIn delay={24}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Disc seed="ok2" color={P.green} size={90}>
            <IconCheck s={54} />
          </Disc>
          <T size={64}>وتخلّص في أداءاتك بانتظام</T>
        </div>
      </PaperIn>
      <PaperIn delay={56} from="pop">
        <Strip seed="noexempt" color={P.red} ink={P.white} size={86} rot={-2}>
          هذا ما يعفيكش من الترسيم
        </Strip>
      </PaperIn>
      <PaperIn delay={110} from="down">
        <div style={{ position: "relative", marginTop: 10 }}>
          <Paper seed="postit" color="#FFE89A" rot={1.5}>
            <div style={{ padding: "30px 40px", textAlign: "right" }}>
              <T size={42} body weight={700} style={{ lineHeight: 1.55 }}>
                <span style={{ color: P.red, fontWeight: 900 }}>الفرق الوحيد: </span>
                كشخص طبيعي في النظام التقديري، موش بالضرورة مطالب بإيداع القوائم المالية (États financiers) كيف الشركات SARL / SUARL
              </T>
            </div>
          </Paper>
          <Tape style={{ top: -22, left: "42%" }} rot={3} />
        </div>
      </PaperIn>
    </Beat>
  </AbsoluteFill>
);

/* ===================== 8. SEPARATE + RISKS (480) ===================== */
const Road: React.FC<{ label: string; color: string; delay: number; seed: string }> = ({ label, color, delay, seed }) => {
  const f = useStep();
  const p = prog(f, delay, 30);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, width: 900 }}>
      <Strip seed={seed} color={color} ink={P.white} size={60} pad="4px 30px 0" body>
        <div style={{ width: 230, fontWeight: 900 }}>{label}</div>
      </Strip>
      <div style={{ flex: 1, height: 70, position: "relative" }}>
        <Paper seed={`${seed}r`} color={P.cream} inner={{ height: 70 }} boil={false} />
        <div style={{ position: "absolute", inset: "28px 20px", borderTop: `6px dashed ${color}`, clipPath: `inset(0 0 0 ${(1 - p) * 100}%)` }} />
        <div style={{ position: "absolute", top: 8, right: `calc(${p * 88}% )`, fontSize: 46 }}>
          <Disc seed={`${seed}car`} color={color} size={54}>
            <span />
          </Disc>
        </div>
      </div>
    </div>
  );
};

const RISKS: { t: string; sub?: string; icon: React.ReactNode }[] = [
  { t: "تعليق السجل", icon: <IconLock s={62} c={P.white} /> },
  { t: "تعطيل قرض بنكي", icon: <IconBank s={62} c={P.white} /> },
  { t: "خطايا قضائية", sub: "من 1.000 لـ 5.000 دينار في بعض المخالفات", icon: <IconGavel s={62} c={P.white} /> },
];

export const S8: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} dur={220} gap={40}>
      <PaperIn>
        <Strip seed="sep" text="العفو هذا منفصل" size={88} rot={-1.5} />
      </PaperIn>
      <PaperIn delay={10}>
        <T size={58} color={P.inkSoft}>
          على القباضة والـ CNSS
        </T>
      </PaperIn>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        <PaperIn delay={24} from="right">
          <Road seed="rd1" label="RNE" color={P.teal} delay={30} />
        </PaperIn>
        <PaperIn delay={38} from="right">
          <Road seed="rd2" label="الجباية" color={P.mustard} delay={44} />
        </PaperIn>
        <PaperIn delay={52} from="right">
          <Road seed="rd3" label="CNSS" color={P.green} delay={58} />
        </PaperIn>
      </div>
      <PaperIn delay={100} from="pop">
        <Strip seed="path" color={P.ink} ink={P.white} size={70} rot={1.5}>
          كل إدارة عندها مسارها
        </Strip>
      </PaperIn>
    </Beat>

    <Beat from={220} dur={260} gap={32}>
      <PaperIn>
        <T size={74}>
          التهاون ينجم يكلّفك <span style={{ color: P.red }}>أكثر</span>
        </T>
      </PaperIn>
      <PaperIn delay={8}>
        <T size={54} color={P.inkSoft}>
          من مجرد خطية تأخير
        </T>
      </PaperIn>
      <div style={{ display: "flex", flexDirection: "column", gap: 28, width: "100%" }}>
        {RISKS.map((r, i) => (
          <PaperIn key={r.t} delay={34 + i * 40} from="pop" dur={14}>
            <Paper seed={`risk${i}`} color={P.white} rot={[-1.2, 1, -0.6][i]}>
              <div style={{ display: "flex", alignItems: "center", gap: 30, padding: "24px 36px", textAlign: "right", borderRight: `22px solid ${P.red}` }}>
                <Disc seed={`riskd${i}`} color={P.red} size={110}>
                  {r.icon}
                </Disc>
                <div>
                  <T size={64} style={{ lineHeight: 1.3 }}>
                    {r.t}
                  </T>
                  {r.sub ? (
                    <T size={38} body weight={800} color={P.redDark}>
                      {r.sub}
                    </T>
                  ) : null}
                </div>
              </div>
            </Paper>
          </PaperIn>
        ))}
      </div>
    </Beat>
  </AbsoluteFill>
);

/* ===================== 9. CONCLUSION (420) ===================== */
export const S9: React.FC = () => {
  const f = useStep();
  const erase = prog(f, 260, 36);
  return (
    <AbsoluteFill>
      <Beat from={0} dur={210} gap={36}>
        <PaperIn>
          <T size={66} color={P.inkSoft}>
            الـ RNE موش مجرد ورقة إدارية زايدة
          </T>
        </PaperIn>
        <PaperIn delay={18} from="pop" dur={16}>
          <div style={{ position: "relative", width: 380, height: 420 }}>
            <Paper
              seed="shield"
              color={P.teal}
              style={{ position: "absolute", inset: 0 }}
              inner={{ width: 380, height: 420, clipPath: "path('M190 0 L380 70 L380 200 C380 320 300 390 190 420 C80 390 0 320 0 200 L0 70 Z')" }}
            />
            <Paper
              seed="shield2"
              color={P.white}
              style={{ position: "absolute", inset: 0, scale: "0.72" }}
              inner={{ width: 380, height: 420, clipPath: "path('M190 0 L380 70 L380 200 C380 320 300 390 190 420 C80 390 0 320 0 200 L0 70 Z')" }}
            />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <IconCheck s={170} c={P.teal} />
            </div>
          </div>
        </PaperIn>
        <PaperIn delay={40}>
          <Strip seed="guar" color={P.white} size={78} rot={-1.5}>
            هو <span style={{ color: P.teal }}>الضمانة</span> متاع مصداقية مشروعك
          </Strip>
        </PaperIn>
        <PaperIn delay={58}>
          <T size={58} color={P.inkSoft}>
            قدام البنوك والشركاء
          </T>
        </PaperIn>
      </Beat>

      <Beat from={210} dur={210} gap={50}>
        <PaperIn>
          <T size={86}>العفو يمسح</T>
        </PaperIn>
        <PaperIn delay={10}>
          <div style={{ position: "relative", width: "fit-content" }}>
            <div style={{ clipPath: `inset(-40px ${erase * 100}% -40px -40px)` }}>
              <Strip seed="past" color={P.red} ink={P.white} size={104} rot={-2}>
                خطايا الماضي
              </Strip>
            </div>
            {/* paper eraser */}
            <div
              style={{
                position: "absolute",
                top: -30,
                right: `calc(${erase * 100}% - 70px)`,
                opacity: erase > 0 && erase < 1 ? 1 : 0,
              }}
            >
              <Paper seed="eraser" color={P.pink} rot={-20} inner={{ width: 130, height: 200 }}>
                <div style={{ height: 70, background: P.sky }} />
              </Paper>
            </div>
          </div>
        </PaperIn>
        <PaperIn delay={90}>
          <T size={84}>
            أما <span style={{ color: P.green }}>التنظيم</span> هو إلّي يحميك
          </T>
        </PaperIn>
        <PaperIn delay={106} from="pop">
          <Strip seed="future" color={P.mustard} size={84} rot={2}>
            في المستقبل
          </Strip>
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};

/* ===================== 10. CTA (300) ===================== */
export const S10: React.FC = () => {
  const f = useStep();
  const bob = Math.sin(f / 6) * 18;
  return (
    <AbsoluteFill>
      <Beat from={0} dur={300} gap={40}>
        <PaperIn>
          <Paper seed="bubble" color={P.white} rot={-1}>
            <div style={{ padding: "30px 44px 20px" }}>
              <T size={70} style={{ lineHeight: 1.4 }}>
                سبقلك لقيت روحك مبلوكي في معاملة بنكية أو إدارية على خاطر الـ RNE؟
              </T>
            </div>
          </Paper>
        </PaperIn>
        <PaperIn delay={40}>
          <T size={60} color={P.redDark}>
            وشنوّة أكثر إجراء ملاقي فيه صعوبة اليوم؟
          </T>
        </PaperIn>
        <PaperIn delay={80} from="pop">
          <Strip seed="share" color={P.red} ink={P.white} size={78} rot={-2}>
            شاركنا تجربتك في التعليقات
          </Strip>
        </PaperIn>
        <PaperIn delay={96}>
          <div style={{ translate: `0px ${bob}px` }}>
            <svg width={150} height={170} viewBox="0 0 150 170" style={{ filter: "drop-shadow(0 10px 8px rgba(60,35,15,0.3))" }}>
              <path d="M45 0 H105 V90 H145 L75 170 L5 90 H45 Z" fill={P.mustard} />
            </svg>
          </div>
        </PaperIn>
        <PaperIn delay={130}>
          <Strip seed="dates" color={P.teal} ink={P.white} size={50} rot={1} body>
            العفو: 1 جانفي ← 30 جوان 2027
          </Strip>
        </PaperIn>
      </Beat>
    </AbsoluteFill>
  );
};
