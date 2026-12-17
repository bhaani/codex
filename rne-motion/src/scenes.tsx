import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  Appear,
  BACK,
  Badge,
  Beat,
  C,
  Card,
  EASE,
  H,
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
  Mark,
  clamp,
  prog,
} from "./ui";

/* =========================================================
   1. HOOK  (14 s)
   ========================================================= */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(f / 4);
  const shake = f > 150 && f < 175 ? Math.sin(f * 2.2) * 10 : 0;
  return (
    <AbsoluteFill>
      <Beat from={0} dur={140}>
        <Appear pop dur={22}>
          <div style={{ scale: String(pulse) }}>
            <Badge color={C.red} size={190}>
              <IconAlert s={110} />
            </Badge>
          </div>
        </Appear>
        <Appear delay={14}>
          <H size={118}>عندك باتيندة</H>
        </Appear>
        <Appear delay={30}>
          <H size={72} weight={700} color={C.dim}>
            وتخلّص في الأداءات من سنين؟
          </H>
        </Appear>
      </Beat>

      <Beat from={140} dur={120}>
        <Appear dur={16}>
          <H size={84} weight={700}>أما ماكش مرسّم في</H>
        </Appear>
        <Appear delay={10} pop dur={20}>
          <div style={{ translate: `${shake}px 0px` }}>
            <H size={190}>
              <Mark>RNE</Mark>
            </H>
          </div>
        </Appear>
        <Appear delay={24}>
          <H size={56} weight={700} color={C.gold}>
            السجل الوطني للمؤسسات
          </H>
        </Appear>
      </Beat>

      <Beat from={260} dur={160} gap={30}>
        <Appear pop dur={22}>
          <IconHourglass s={200} c={C.gold} sand={interpolate(f, [260, 420], [0, 1], clamp)} />
        </Appear>
        <Appear delay={10}>
          <H size={80} weight={700}>عندك</H>
        </Appear>
        <Appear delay={18} pop>
          <H size={260} color={C.gold} style={{ lineHeight: 1 }}>
            6 شهور
          </H>
        </Appear>
        <Appear delay={34}>
          <H size={66} weight={700}>
            باش تنقذ روحك <span style={{ color: C.green }}>من غير خطايا</span>
          </H>
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

/* =========================================================
   2. THE PROBLEM  (16 s)
   ========================================================= */
const Chip: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <div
    style={{
      border: `4px solid ${color}`,
      color: C.white,
      fontSize: 58,
      fontWeight: 900,
      borderRadius: 30,
      padding: "18px 40px",
      background: `${color}22`,
    }}
  >
    {label}
  </div>
);

export const S2Problem: React.FC = () => {
  const f = useCurrentFrame();
  const flip = prog(f, 150, 16);
  return (
    <AbsoluteFill>
      <Beat from={0} dur={230}>
        <Appear>
          <H size={84}>برشا تجّار وأصحاب مشاريع</H>
        </Appear>
        <Appear delay={14}>
          <H size={60} weight={700} color={C.dim}>
            يعتقدو إلّي…
          </H>
        </Appear>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <Appear delay={36} pop>
            <Chip label="الباتيندة" color={C.gold} />
          </Appear>
          <Appear delay={52} pop>
            <H size={80}>+</H>
          </Appear>
          <Appear delay={64} pop>
            <Chip label="خلاص القباضة" color={C.gold} />
          </Appear>
          <Appear delay={90} pop>
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <H size={80}>=</H>
              <div style={{ position: "relative", width: 140, height: 140 }}>
                <div style={{ position: "absolute", inset: 0, opacity: 1 - flip }}>
                  <Badge color={C.green} size={140}>
                    <IconCheck s={84} />
                  </Badge>
                </div>
                <div style={{ position: "absolute", inset: 0, opacity: flip, scale: String(0.5 + 0.5 * flip) }}>
                  <Badge color={C.red} size={140}>
                    <IconX s={84} />
                  </Badge>
                </div>
              </div>
              <H size={80}>يكفيو؟</H>
            </div>
          </Appear>
        </div>
      </Beat>

      <Beat from={230} dur={250} gap={40}>
        <Appear>
          <H size={70} weight={700} color={C.dim}>
            ويفاجؤوا بعد سنين…
          </H>
        </Appear>
        <FinePile start={10} />
        <Appear delay={60}>
          <H size={84}>
            بـ<span style={{ color: C.red2 }}>خطايا ثقيلة</span>
          </H>
        </Appear>
        <Appear delay={76}>
          <H size={54} weight={700} color={C.dim}>
            في السجل الوطني للمؤسسات (RNE)
          </H>
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

const FinePile: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const years = ["2021", "2022", "2023", "2024", "2025"];
  return (
    <div style={{ position: "relative", width: 800, height: 470 }}>
      {years.map((y, i) => {
        const p = prog(f, start + i * 9, 20, BACK);
        const rot = [-6, 5, -3, 7, -2][i];
        return (
          <div
            key={y}
            style={{
              position: "absolute",
              left: 130 + ((i % 2) * 2 - 1) * 30,
              bottom: i * 92,
              width: 540,
              height: 78,
              background: C.red,
              borderRadius: 22,
              opacity: p > 0 ? 1 : 0,
              translate: `0px ${(1 - p) * -500}px`,
              rotate: `${rot}deg`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 40px",
              color: C.white,
              fontSize: 48,
              fontWeight: 900,
              boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
            }}
          >
            <span>خطية تأخير</span>
            <span style={{ opacity: 0.8 }}>{y}</span>
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================
   3. OPPORTUNITY  (10 s)
   ========================================================= */
export const S3Opportunity: React.FC = () => {
  const f = useCurrentFrame();
  const open = prog(f, 70, 40);
  return (
    <AbsoluteFill>
      <Beat from={0} dur={300} gap={56}>
        <Appear pop>
          <Card accent={C.gold} style={{ display: "flex", alignItems: "center", gap: 30, padding: "30px 50px" }}>
            <IconDoc s={90} c={C.gold} />
            <H size={74}>قانون المالية 2027</H>
          </Card>
        </Appear>
        <Appear delay={30}>
          <div style={{ position: "relative", width: 420, height: 520, perspective: 1200 }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 24,
                background: `radial-gradient(circle at 50% 50%, #FFF6D6 0%, ${C.gold} 45%, transparent 100%)`,
                opacity: open,
                boxShadow: `0 0 ${200 * open}px ${C.gold}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 24,
                background: `linear-gradient(160deg, ${C.bg2}, #232C5E)`,
                border: `6px solid ${C.stroke}`,
                transformOrigin: "right center",
                rotate: `0 1 0 ${-100 * open}deg`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  top: "50%",
                  width: 34,
                  height: 34,
                  borderRadius: 34,
                  background: C.gold,
                }}
              />
            </div>
          </div>
        </Appear>
        <Appear delay={100}>
          <H size={80}>
            فتحلك <span style={{ color: C.gold }}>باب استثنائي</span> للتسوية
          </H>
        </Appear>
        <Appear delay={140}>
          <H size={58} weight={700} color={C.dim}>
            أما بشروط ووقت محدّد
          </H>
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

/* =========================================================
   4. CALENDAR  (22 s)
   ========================================================= */
const MONTHS = ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان"];

const DateCard: React.FC<{ label: string; date: string; color: string }> = ({ label, date, color }) => (
  <Card accent={color} style={{ padding: "26px 40px", minWidth: 400 }}>
    <div style={{ fontSize: 40, fontWeight: 700, color: C.dim }}>{label}</div>
    <div style={{ fontSize: 66, fontWeight: 900, color }}>{date}</div>
  </Card>
);

export const S4Calendar: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Beat from={0} dur={340} gap={50}>
        <Appear>
          <H size={70} weight={700} color={C.dim}>
            الرزنامة واضحة
          </H>
        </Appear>
        <Appear delay={10} pop>
          <H size={120}>
            <Mark color={C.gold} textColor={C.bg}>
              6 شهور بالضبط
            </Mark>
          </H>
        </Appear>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 270px)", gap: 26 }}>
          {MONTHS.map((m, i) => {
            const p = prog(f, 50 + i * 16, 18, BACK);
            const lit = prog(f, 170 + i * 14, 10);
            return (
              <div
                key={m}
                style={{
                  height: 190,
                  borderRadius: 30,
                  opacity: p,
                  scale: String(0.6 + 0.4 * p),
                  background: lit > 0 ? `rgba(34,197,94,${0.2 + 0.6 * lit})` : C.card,
                  border: `4px solid ${lit > 0.5 ? C.green : C.stroke}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 700, color: C.dim }}>2027</div>
                <div style={{ fontSize: 62, fontWeight: 900, color: C.white }}>{m}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
          <Appear delay={120}>
            <DateCard label="يبدأ العفو" date="1 جانفي 2027" color={C.green} />
          </Appear>
          <Appear delay={140}>
            <DateCard label="يوفى نهار" date="30 جوان 2027" color={C.red2} />
          </Appear>
        </div>
      </Beat>

      <Beat from={340} dur={320} gap={44}>
        <Appear>
          <H size={78}>يشمل كل الإجراءات</H>
        </Appear>
        <Appear delay={12}>
          <H size={64} weight={700} color={C.dim}>
            إلّي فات أجلها القانوني
          </H>
        </Appear>
        <Appear delay={30}>
          <H size={54} weight={700} color={C.gold}>
            على أقصى تقدير
          </H>
        </Appear>
        <Appear delay={44} pop dur={24}>
          <CalendarPage day="31" month="ديسمبر" year="2026" />
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

const CalendarPage: React.FC<{ day: string; month: string; year: string }> = ({ day, month, year }) => (
  <div
    style={{
      width: 440,
      borderRadius: 36,
      overflow: "hidden",
      background: C.white,
      boxShadow: "0 40px 100px rgba(0,0,0,0.5)",
    }}
  >
    <div style={{ background: C.red, color: C.white, fontSize: 56, fontWeight: 900, padding: "18px 0" }}>
      {month} {year}
    </div>
    <div style={{ color: C.bg, fontSize: 220, fontWeight: 900, lineHeight: 1.25 }}>{day}</div>
  </div>
);

/* =========================================================
   5. WHAT IS COVERED  (18 s)
   ========================================================= */
const ITEMS: { t: string; sub?: string; icon: React.ReactNode }[] = [
  { t: "الترسيم", icon: <IconDoc s={70} /> },
  { t: "تحيين المعطيات", icon: <IconRefresh s={70} /> },
  { t: "التصريح بالمستفيد الحقيقي", icon: <IconUser s={70} /> },
  {
    t: "إيداع القوائم المالية 2025",
    sub: "إلّي كان آخر أجل ليها 31 جويلية 2026",
    icon: <IconChart s={70} />,
  },
];

export const S5Scope: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} dur={540} gap={40}>
      <Appear>
        <H size={96}>شنوّة يشمل؟</H>
      </Appear>
      <div style={{ display: "flex", flexDirection: "column", gap: 30, width: "100%" }}>
        {ITEMS.map((it, i) => (
          <Appear key={it.t} delay={40 + i * 70} y={0} dur={22}>
            <SlideIn delay={40 + i * 70}>
              <Card
                accent={C.stroke}
                style={{ display: "flex", alignItems: "center", gap: 36, padding: "32px 40px", textAlign: "right" }}
              >
                <Badge color={[C.blue, C.green, C.gold, C.red][i]} size={120}>
                  {it.icon}
                </Badge>
                <div>
                  <div style={{ fontSize: 58, fontWeight: 900, color: C.white, lineHeight: 1.3 }}>{it.t}</div>
                  {it.sub ? (
                    <div style={{ fontSize: 40, fontWeight: 700, color: C.gold, lineHeight: 1.4 }}>{it.sub}</div>
                  ) : null}
                </div>
              </Card>
            </SlideIn>
          </Appear>
        ))}
      </div>
    </Beat>
  </AbsoluteFill>
);

const SlideIn: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => {
  const f = useCurrentFrame();
  const p = prog(f, delay, 24);
  return <div style={{ translate: `${(1 - p) * -300}px 0px` }}>{children}</div>;
};

/* =========================================================
   6. 100% AMNESTY ... BUT NOT FREE  (20 s)
   ========================================================= */
export const S6Amnesty: React.FC = () => {
  const f = useCurrentFrame();
  const pct = Math.round(interpolate(f, [20, 110], [0, 100], { ...clamp, easing: EASE }));
  const R = 200;
  const circ = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Beat from={0} dur={240} gap={40}>
        <Appear>
          <H size={80}>طرح خطايا التأخير</H>
        </Appear>
        <Appear delay={6} pop>
          <div style={{ position: "relative", width: 480, height: 480 }}>
            <svg width={480} height={480} style={{ position: "absolute", inset: 0, rotate: "-90deg" }}>
              <circle cx={240} cy={240} r={R} stroke="rgba(255,255,255,0.1)" strokeWidth={36} fill="none" />
              <circle
                cx={240}
                cy={240}
                r={R}
                stroke={C.green}
                strokeWidth={36}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - pct / 100)}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 170,
                fontWeight: 900,
                color: C.white,
                direction: "ltr",
              }}
            >
              {pct}%
            </div>
          </div>
        </Appear>
        <Appear delay={110}>
          <H size={58} weight={700} color={C.dim}>
            الدولة تتنازل على 100% من خطايا التأخير
          </H>
        </Appear>
      </Beat>

      <Beat from={240} dur={170} gap={40}>
        <Appear>
          <H size={60} weight={700} color={C.dim}>
            في القانون العادي، الخطية توصل لـ
          </H>
        </Appear>
        <Appear delay={10} pop>
          <H size={110} color={C.red2}>
            50% <span style={{ fontSize: 64, color: C.white }}>على كل شهر تأخير</span>
          </H>
        </Appear>
        <Appear delay={20}>
          <H size={46} weight={700} color={C.dim}>
            من معلوم الإجراء
          </H>
        </Appear>
        <PenaltyBars start={30} />
      </Beat>

      <Beat from={410} dur={190} gap={36}>
        <Appear pop>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <IconAlert s={110} c={C.gold} />
            <H size={110} color={C.gold}>
              أما موش بلاش!
            </H>
          </div>
        </Appear>
        <Appear delay={24}>
          <Card accent={C.gold} style={{ display: "flex", alignItems: "center", gap: 30, textAlign: "right" }}>
            <Badge color={C.gold} size={110}>
              <IconLock s={60} />
            </Badge>
            <div style={{ fontSize: 54, fontWeight: 900, color: C.white, lineHeight: 1.35 }}>
              المعاليم الأصلية متاع الإجراءات تبقى لازمة الخلاص
            </div>
          </Card>
        </Appear>
        <Appear delay={60}>
          <Card accent={C.red2} style={{ display: "flex", alignItems: "center", gap: 30, textAlign: "right" }}>
            <Badge color={C.red} size={110}>
              <IconX s={60} />
            </Badge>
            <div style={{ fontSize: 54, fontWeight: 900, color: C.white, lineHeight: 1.35 }}>
              الخطايا إلّي خلّصتها قبل ما ترجعش
            </div>
          </Card>
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

const PenaltyBars: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const strike = prog(f, start + 90, 20);
  return (
    <div style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 30, height: 420, direction: "ltr" }}>
        {[1, 2, 3, 4, 5].map((m, i) => {
          const h = prog(f, start + i * 10, 20) * (m * 76);
          return (
            <div key={m} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ width: 110, height: h, background: C.red, borderRadius: 16 }} />
              <div style={{ fontSize: 36, fontWeight: 700, color: C.dim }}>ش{m}</div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: -40,
          right: -40,
          top: "45%",
          height: 22,
          background: C.green,
          borderRadius: 22,
          rotate: "-14deg",
          scale: `${strike} 1`,
          boxShadow: `0 0 40px ${C.green}`,
        }}
      />
    </div>
  );
};

/* =========================================================
   7. PATENTE ≠ RNE  (20 s)
   ========================================================= */
const IdCard: React.FC<{ title: string; role: string; where: string; color: string; icon: React.ReactNode }> = ({
  title,
  role,
  where,
  color,
  icon,
}) => (
  <Card accent={color} style={{ display: "flex", alignItems: "center", gap: 36, width: 880, textAlign: "right" }}>
    <Badge color={color} size={150}>
      {icon}
    </Badge>
    <div>
      <div style={{ fontSize: 70, fontWeight: 900, color: C.white, lineHeight: 1.25 }}>{title}</div>
      <div style={{ fontSize: 50, fontWeight: 700, color, lineHeight: 1.35 }}>{role}</div>
      <div style={{ fontSize: 40, fontWeight: 700, color: C.dim }}>{where}</div>
    </div>
  </Card>
);

export const S7PatenteRne: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} dur={300} gap={40}>
      <Appear>
        <H size={76}>
          الباتيندة حاجة <br />
          والـ RNE حاجة أخرى
        </H>
      </Appear>
      <Appear delay={30}>
        <IdCard title="الباتيندة" role="هويتك الجبائية" where="القباضة" color={C.gold} icon={<IconBank s={86} />} />
      </Appear>
      <Appear delay={56} pop>
        <H size={130} color={C.red2} style={{ lineHeight: 1 }}>
          ≠
        </H>
      </Appear>
      <Appear delay={72}>
        <IdCard
          title="الـ RNE"
          role="هويتك القانونية"
          where="السجل الوطني للمؤسسات"
          color={C.blue}
          icon={<IconShield s={86} />}
        />
      </Appear>
    </Beat>

    <Beat from={300} dur={300} gap={40}>
      <Appear>
        <H size={64} weight={700} color={C.dim}>
          حتى كانك تاجر في النظام التقديري
        </H>
      </Appear>
      <Appear delay={8}>
        <H size={60} color={C.gold} style={{ direction: "ltr" }}>
          (Forfaitaire)
        </H>
      </Appear>
      <Appear delay={24}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Badge color={C.green} size={90}>
            <IconCheck s={50} />
          </Badge>
          <H size={60} weight={700}>
            وتخلّص في أداءاتك بانتظام
          </H>
        </div>
      </Appear>
      <Appear delay={56} pop>
        <H size={84}>
          هذا <Mark>ما يعفيكش</Mark> من الترسيم
        </H>
      </Appear>
      <Appear delay={110}>
        <Card accent={C.stroke} style={{ padding: "30px 40px" }}>
          <div style={{ fontSize: 42, fontWeight: 700, color: C.dim, lineHeight: 1.5 }}>
            الفرق الوحيد: كشخص طبيعي في النظام التقديري، موش بالضرورة مطالب بإيداع القوائم المالية
            <span style={{ color: C.white }}> (États financiers)</span> كيف الشركات
            <span style={{ color: C.gold }}> SARL / SUARL</span>
          </div>
        </Card>
      </Appear>
    </Beat>
  </AbsoluteFill>
);

/* =========================================================
   8. SEPARATE PATHS + RISKS  (16 s)
   ========================================================= */
const Lane: React.FC<{ label: string; color: string; delay: number }> = ({ label, color, delay }) => {
  const f = useCurrentFrame();
  const p = prog(f, delay, 40);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30, width: 880 }}>
      <div
        style={{
          width: 300,
          fontSize: 56,
          fontWeight: 900,
          color: C.white,
          background: `${color}33`,
          border: `4px solid ${color}`,
          borderRadius: 26,
          padding: "14px 0",
        }}
      >
        {label}
      </div>
      <div style={{ flex: 1, height: 16, borderRadius: 16, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", background: color, marginRight: 0 }} />
      </div>
    </div>
  );
};

const RISKS: { t: string; sub?: string; icon: React.ReactNode }[] = [
  { t: "تعليق السجل", icon: <IconLock s={64} /> },
  { t: "تعطيل قرض بنكي", icon: <IconBank s={64} /> },
  { t: "خطايا قضائية", sub: "من 1.000 لـ 5.000 دينار في بعض المخالفات", icon: <IconGavel s={64} /> },
];

export const S8Separate: React.FC = () => (
  <AbsoluteFill>
    <Beat from={0} dur={220} gap={46}>
      <Appear>
        <H size={80}>العفو هذا منفصل</H>
      </Appear>
      <Appear delay={10}>
        <H size={56} weight={700} color={C.dim}>
          على القباضة والـ CNSS
        </H>
      </Appear>
      <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
        <Appear delay={26}>
          <Lane label="RNE" color={C.blue} delay={30} />
        </Appear>
        <Appear delay={40}>
          <Lane label="الجباية" color={C.gold} delay={44} />
        </Appear>
        <Appear delay={54}>
          <Lane label="CNSS" color={C.green} delay={58} />
        </Appear>
      </div>
      <Appear delay={100}>
        <H size={68}>كل إدارة عندها مسارها</H>
      </Appear>
    </Beat>

    <Beat from={220} dur={260} gap={36}>
      <Appear>
        <H size={70}>
          التهاون ينجم يكلّفك <span style={{ color: C.red2 }}>أكثر</span>
        </H>
      </Appear>
      <Appear delay={8}>
        <H size={52} weight={700} color={C.dim}>
          من مجرد خطية تأخير
        </H>
      </Appear>
      <div style={{ display: "flex", flexDirection: "column", gap: 26, width: "100%" }}>
        {RISKS.map((r, i) => (
          <Appear key={r.t} delay={36 + i * 40} pop>
            <Card
              accent={C.red2}
              style={{ display: "flex", alignItems: "center", gap: 32, padding: "28px 40px", textAlign: "right" }}
            >
              <Badge color={C.red} size={110}>
                {r.icon}
              </Badge>
              <div>
                <div style={{ fontSize: 58, fontWeight: 900, color: C.white, lineHeight: 1.3 }}>{r.t}</div>
                {r.sub ? (
                  <div style={{ fontSize: 40, fontWeight: 700, color: C.gold, lineHeight: 1.4 }}>{r.sub}</div>
                ) : null}
              </div>
            </Card>
          </Appear>
        ))}
      </div>
    </Beat>
  </AbsoluteFill>
);

/* =========================================================
   9. CONCLUSION  (14 s)
   ========================================================= */
export const S9Conclusion: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = prog(f, 260, 40);
  return (
    <AbsoluteFill>
      <Beat from={0} dur={210} gap={40}>
        <Appear>
          <H size={70} weight={700} color={C.dim}>
            الـ RNE موش مجرد ورقة إدارية زايدة
          </H>
        </Appear>
        <Appear delay={20} pop>
          <div style={{ filter: `drop-shadow(0 0 40px ${C.blue})` }}>
            <IconShield s={300} c={C.blue} />
          </div>
        </Appear>
        <Appear delay={40}>
          <H size={82}>
            هو <span style={{ color: C.blue }}>الضمانة</span> متاع مصداقية مشروعك
          </H>
        </Appear>
        <Appear delay={60}>
          <H size={56} weight={700} color={C.dim}>
            قدام البنوك والشركاء
          </H>
        </Appear>
      </Beat>

      <Beat from={210} dur={210} gap={60}>
        <Appear>
          <H size={80}>العفو يمسح</H>
        </Appear>
        <Appear delay={10}>
          <div style={{ position: "relative", clipPath: `inset(-20px ${wipe * 100}% -20px 0)` }}>
            <H size={100} color={C.red2}>
              خطايا الماضي
            </H>
          </div>
        </Appear>
        <Appear delay={90}>
          <H size={80}>
            أما <span style={{ color: C.green }}>التنظيم</span> هو إلّي يحميك
          </H>
        </Appear>
        <Appear delay={106}>
          <H size={70} color={C.gold}>
            في المستقبل
          </H>
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

/* =========================================================
   10. CTA  (10 s)
   ========================================================= */
export const S10Cta: React.FC = () => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 6) * 18;
  return (
    <AbsoluteFill>
      <Beat from={0} dur={300} gap={44}>
        <Appear>
          <H size={70}>سبقلك لقيت روحك مبلوكي في معاملة بنكية أو إدارية على خاطر الـ RNE؟</H>
        </Appear>
        <Appear delay={40}>
          <H size={60} weight={700} color={C.gold}>
            وشنوّة أكثر إجراء ملاقي فيه صعوبة اليوم؟
          </H>
        </Appear>
        <Appear delay={80} pop>
          <div
            style={{
              background: C.red,
              borderRadius: 40,
              padding: "26px 56px",
              fontSize: 64,
              fontWeight: 900,
              color: C.white,
              boxShadow: `0 0 60px ${C.red}99`,
            }}
          >
            شاركنا تجربتك في التعليقات
          </div>
        </Appear>
        <Appear delay={96}>
          <div style={{ translate: `0px ${bob}px`, fontSize: 130 }}>👇</div>
        </Appear>
        <Appear delay={130}>
          <Card accent={C.green} style={{ padding: "20px 40px" }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: C.white }}>
              <span style={{ color: C.green }}>العفو:</span> 1 جانفي ← 30 جوان 2027
            </div>
          </Card>
        </Appear>
      </Beat>
    </AbsoluteFill>
  );
};

export { interpolate, EASE };
