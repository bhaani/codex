import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import {
  Appear,
  Background,
  Bar,
  Beat,
  C,
  Card,
  Chip,
  clamp,
  Counter,
  ease,
  H,
  Latin,
  P,
  PointTag,
  Progress,
  useAppear,
  WarnIcon,
} from "./ui";

const S = 30; // fps

/* ---------------------------------------------------------------- */
/* Scene 1 — Hook (12 s)                                             */
/* ---------------------------------------------------------------- */
const Contract: React.FC = () => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [80, 100], [0, 100], { ...clamp, easing: ease });
  const stamp = useAppear(105, 14);
  return (
    <Card style={{ background: "#F4EEDF", color: "#1B2238", border: "none", padding: "50px 60px" }}>
      <div style={{ fontSize: 56, fontWeight: 900, marginBottom: 20 }}>عقد بيع</div>
      {[90, 75, 85].map((w, i) => (
        <div
          key={i}
          style={{ height: 16, width: `${w}%`, background: "#CFC6B0", borderRadius: 8, margin: "18px auto" }}
        />
      ))}
      <div style={{ fontSize: 40, fontWeight: 700, marginTop: 30, color: "#5A6178" }}>الثمن المصرّح بيه</div>
      <div style={{ position: "relative", height: 130, marginTop: 6 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            fontSize: 100,
            fontWeight: 900,
            opacity: 1 - stamp,
          }}
        >
          50.000 د
          <div
            style={{
              position: "absolute",
              right: "15%",
              top: "50%",
              height: 12,
              width: `${strike * 0.7}%`,
              background: C.red,
              borderRadius: 6,
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            fontSize: 100,
            fontWeight: 900,
            color: C.red,
            opacity: stamp,
            scale: String(1.6 - 0.6 * stamp),
          }}
        >
          15.000 د
        </div>
      </div>
    </Card>
  );
};

const Hook: React.FC = () => (
  <>
    <Beat from={0} dur={6 * S}>
      <Appear delay={0}>
        <WarnIcon size={170} />
      </Appear>
      <Appear delay={8}>
        <H size={96}>
          تشري أرض بـ <span style={{ color: C.gold, whiteSpace: "nowrap" }}>50 مليون</span>
        </H>
      </Appear>
      <Appear delay={30}>
        <H size={96}>
          وتكتب في العقد <span style={{ color: C.red, whiteSpace: "nowrap" }}>15 مليون؟</span>
        </H>
      </Appear>
    </Beat>
    <Beat from={6 * S} dur={6 * S}>
      <Appear delay={0} style={{ width: "100%" }}>
        <ContractLocal />
      </Appear>
      <Appear delay={95}>
        <H size={72} color={C.gold}>
          «التوفير» اللي ينجّم يكلّفك غالي
        </H>
      </Appear>
    </Beat>
  </>
);
// Contract animation is keyed to its own local timeline (starts at beat start - offset)
const ContractLocal: React.FC = () => (
  <Sequence from={-30} layout="none">
    <Contract />
  </Sequence>
);

/* ---------------------------------------------------------------- */
/* Scene 2 — Context (14 s)                                          */
/* ---------------------------------------------------------------- */
const Step: React.FC<{ n: string; text: React.ReactNode; delay: number; color: string }> = ({
  n,
  text,
  delay,
  color,
}) => (
  <Appear delay={delay} style={{ width: "100%" }}>
    <Card border={color} style={{ display: "flex", alignItems: "center", gap: 36, textAlign: "right" }}>
      <div
        style={{
          minWidth: 110,
          height: 110,
          borderRadius: "50%",
          background: color,
          color: C.bg1,
          fontSize: 60,
          fontWeight: 900,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {n}
      </div>
      <div style={{ fontSize: 54, fontWeight: 700 }}>{text}</div>
    </Card>
  </Appear>
);

const Context: React.FC = () => (
  <>
    <Beat from={0} dur={5 * S}>
      <Appear>
        <H size={90}>برشا توانسة وقت يشريوا</H>
      </Appear>
      <Appear delay={12}>
        <H size={90} color={C.gold}>
          أرض وإلا دار…
        </H>
      </Appear>
      <Appear delay={30}>
        <P>يتفاهموا مع البايع باش ينقصوا في السوم المكتوب في العقد</P>
      </Appear>
    </Beat>
    <Beat from={5 * S} dur={9 * S}>
      <Step n="1" delay={0} color={C.blue} text="سوم ناقص في العقد" />
      <Step n="2" delay={35} color={C.gold} text="يكمّلوا الباقي كاش" />
      <Step
        n="3"
        delay={70}
        color={C.green}
        text={
          <>
            باش يربحوا في معاليم التسجيل
            <div style={{ fontSize: 38, color: C.muted }}>
              <Latin>Droits d'enregistrement</Latin>
            </div>
          </>
        }
      />
      <Appear delay={130}>
        <H size={64} color={C.red}>
          أما الحسبة اللي تبان رابحة… فيها خطر
        </H>
      </Appear>
    </Beat>
  </>
);

/* ---------------------------------------------------------------- */
/* Scene 3 — Point 1 (36 s)                                          */
/* ---------------------------------------------------------------- */
const Ring: React.FC<{ pct: number; delay: number }> = ({ pct, delay }) => {
  const p = useAppear(delay, 50);
  const r = 160;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: 420, height: 420 }}>
      <svg width={420} height={420} viewBox="0 0 420 420" style={{ rotate: "-90deg" }}>
        <circle cx={210} cy={210} r={r} stroke={C.green} strokeOpacity={0.9} strokeWidth={56} fill="none" />
        <circle
          cx={210}
          cy={210}
          r={r}
          stroke={C.red}
          strokeWidth={56}
          fill="none"
          strokeDasharray={`${c * (pct / 100) * p} ${c}`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ fontSize: 110, fontWeight: 900, color: C.red, lineHeight: 1 }}>
          <Counter to={pct} delay={delay} dur={50} suffix="%" />
        </div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>مخبّية</div>
      </div>
    </div>
  );
};

const Row: React.FC<{
  label: string;
  base: number;
  tax: number;
  pct: number;
  color: string;
  delay: number;
}> = ({ label, base, tax, pct, color, delay }) => (
  <Appear delay={delay} style={{ width: "100%" }}>
    <Card style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 46, fontWeight: 700 }}>
        <span style={{ color: C.muted }}>{label}</span>
        <span>
          <Counter to={base} delay={delay} /> د
        </span>
      </div>
      <Bar pct={pct} color={color} delay={delay + 10} />
      <div style={{ fontSize: 50, fontWeight: 900, color }}>
        معاليم 5% ← <Counter to={tax} delay={delay + 20} /> د
      </div>
    </Card>
  </Appear>
);

const Point1: React.FC = () => (
  <>
    <PointTag n={1} color={C.gold} />
    <Beat from={0} dur={8 * S}>
      <Appear>
        <Chip>الخطر الأوّل</Chip>
      </Appear>
      <Appear delay={10}>
        <H size={88}>
          توفّر <span style={{ color: C.gold }}>1.750 د</span>
        </H>
      </Appear>
      <Appear delay={30}>
        <H size={88}>
          وتخبّي <span style={{ color: C.red }}>70%</span> من السوم
        </H>
      </Appear>
      <Appear delay={70}>
        <P>معاليم التسجيل العادية في تونس</P>
      </Appear>
      <Appear delay={85} pop>
        <div style={{ fontSize: 220, fontWeight: 900, color: C.gold, lineHeight: 1 }}>5%</div>
      </Appear>
    </Beat>
    <Beat from={8 * S} dur={14 * S}>
      <Row label="السوم الحقيقي" base={50000} tax={2500} pct={100} color={C.green} delay={0} />
      <Row label="السوم المكتوب" base={15000} tax={750} pct={30} color={C.red} delay={60} />
      <Appear delay={150} pop>
        <Card border={C.gold} style={{ background: "rgba(255,197,61,0.12)" }}>
          <P color={C.text}>التوفير اللي يظهرلك</P>
          <div style={{ fontSize: 130, fontWeight: 900, color: C.gold, lineHeight: 1.2 }}>
            <Counter to={1750} delay={150} dur={50} /> د
          </div>
        </Card>
      </Appear>
    </Beat>
    <Beat from={22 * S} dur={14 * S}>
      <Appear>
        <H size={76}>أما في الحقيقة إنت خبّيت</H>
      </Appear>
      <Appear delay={10}>
        <Ring pct={70} delay={20} />
      </Appear>
      <Appear delay={60}>
        <H size={96} color={C.red}>
          <Counter to={35000} delay={60} dur={50} /> د
        </H>
      </Appear>
      <Appear delay={150} style={{ width: "100%" }}>
        <Card border={C.red} style={{ background: "rgba(255,77,94,0.12)" }}>
          <P color={C.text} size={50}>
            مراجعة جبائية <Latin color={C.red}>(Redressement fiscal)</Latin>
          </P>
          <H size={66} color={C.red}>
            = الفارق + الخطايا
          </H>
        </Card>
      </Appear>
    </Beat>
  </>
);

/* ---------------------------------------------------------------- */
/* Scene 4 — Point 2 (34 s)                                          */
/* ---------------------------------------------------------------- */
const YearBlocks: React.FC<{ delay: number }> = ({ delay }) => (
  <div style={{ display: "flex", gap: 22, justifyContent: "center", width: "100%" }}>
    {[1, 2, 3, 4].map((y, i) => (
      <Appear key={y} delay={delay + i * 18} pop style={{ flex: 1 }}>
        <div
          style={{
            background: "rgba(76,141,255,0.18)",
            border: `3px solid ${C.blue}`,
            borderRadius: 28,
            padding: "24px 0",
          }}
        >
          <div style={{ fontSize: 36, color: C.muted, fontWeight: 700 }}>العام {y}</div>
          <div style={{ fontSize: 52, fontWeight: 900 }}>7.000</div>
        </div>
      </Appear>
    ))}
  </div>
);

const proofs = ["تحويشة موثّقة", "ورثة", "هبة", "قرض بنكي", "بيع ممتلكات قديمة"];

const Point2: React.FC = () => (
  <>
    <PointTag n={2} color={C.blue} />
    <Beat from={0} dur={8 * S}>
      <Appear>
        <Chip color={C.blue}>الخطر الثاني</Chip>
      </Appear>
      <Appear delay={10}>
        <H size={90}>الباتيندة التقديرية</H>
      </Appear>
      <Appear delay={20}>
        <P size={46}>
          <Latin color={C.blue}>Régime forfaitaire</Latin>
        </P>
      </Appear>
      <Appear delay={40}>
        <H size={84} color={C.red}>
          ما تحميكش من المراقبة
        </H>
      </Appear>
      <Appear delay={110} pop>
        <Card border={C.gold}>
          <H size={80} color={C.gold}>
            «منين جبت الفلوس؟»
          </H>
        </Card>
      </Appear>
    </Beat>
    <Beat from={8 * S} dur={13 * S}>
      <Appear>
        <P color={C.text}>رقم المعاملات المصرّح بيه</P>
        <H size={70} color={C.blue}>7.000 د في العام</H>
      </Appear>
      <YearBlocks delay={20} />
      <Appear delay={110} style={{ width: "100%" }}>
        <Card style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 46, fontWeight: 700 }}>
            <span style={{ color: C.muted }}>جمعت في 4 سنين</span>
            <span style={{ color: C.blue }}>28.000 د</span>
          </div>
          <Bar pct={56} color={C.blue} delay={120} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 46, fontWeight: 700 }}>
            <span style={{ color: C.muted }}>سوم الأرض</span>
            <span style={{ color: C.gold }}>50.000 د</span>
          </div>
          <Bar pct={100} color={C.gold} delay={150} />
        </Card>
      </Appear>
      <Appear delay={210}>
        <H size={70} color={C.red}>
          الفارق 22.000 د… الجباية تسألك عليه
        </H>
        <P size={38}>(وهذا قبل المصاريف والمعيشة)</P>
      </Appear>
    </Beat>
    <Beat from={21 * S} dur={13 * S}>
      <Appear>
        <H size={74}>الحل الوحيد: تثبت مصدر الفلوس بوثائق قانونية</H>
      </Appear>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center" }}>
        {proofs.map((p, i) => (
          <Appear key={p} delay={30 + i * 20} pop>
            <Chip color={C.green} size={48}>
              ✓ {p}
            </Chip>
          </Appear>
        ))}
      </div>
      <Appear delay={170} pop>
        <Card border={C.red} style={{ background: "rgba(255,77,94,0.12)" }}>
          <H size={72} color={C.red}>
            ✗ الـ«كاش» ما يحلّش المشكلة
          </H>
        </Card>
      </Appear>
    </Beat>
  </>
);

/* ---------------------------------------------------------------- */
/* Scene 5 — Point 3 (30 s)                                          */
/* ---------------------------------------------------------------- */
const GainRow: React.FC<{
  wrote: string;
  gain: number;
  pct: number;
  color: string;
  delay: number;
}> = ({ wrote, gain, pct, color, delay }) => (
  <Appear delay={delay} style={{ width: "100%" }}>
    <Card border={color} style={{ textAlign: "right", display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ fontSize: 46, fontWeight: 700, color: C.muted }}>
        كي كتبت <span style={{ color: C.text }}>{wrote}</span>
      </div>
      <Bar pct={pct} color={color} delay={delay + 10} height={64} />
      <div style={{ fontSize: 56, fontWeight: 900, color }}>
        الفارق الخام: <Counter to={gain} delay={delay + 10} /> د
      </div>
    </Card>
  </Appear>
);

const Point3: React.FC = () => (
  <>
    <PointTag n={3} color={C.red} />
    <Beat from={0} dur={8 * S}>
      <Appear>
        <Chip color={C.red}>الخطر الثالث</Chip>
      </Appear>
      <Appear delay={10}>
        <H size={90}>
          خطر الـ <Latin color={C.red}>Plus-value</Latin>
        </H>
      </Appear>
      <Appear delay={25}>
        <H size={80}>وقت اللي تجي تبيع</H>
      </Appear>
      <Appear delay={80}>
        <P>تخيّل بعد سنين تبيع نفس الأرض بـ</P>
      </Appear>
      <Appear delay={95} pop>
        <div style={{ fontSize: 150, fontWeight: 900, color: C.green, lineHeight: 1.1 }}>
          <Counter to={100000} delay={95} dur={45} /> د
        </div>
      </Appear>
    </Beat>
    <Beat from={8 * S} dur={12 * S}>
      <GainRow wrote="السوم الحقيقي (50.000 د)" gain={50000} pct={58.8} color={C.green} delay={0} />
      <GainRow wrote="15.000 د برك" gain={85000} pct={100} color={C.red} delay={75} />
      <Appear delay={170} pop>
        <Chip color={C.red} size={60}>
          +70% في الوعاء الخام
        </Chip>
      </Appear>
    </Beat>
    <Beat from={20 * S} dur={10 * S}>
      <Appear>
        <P color={C.text}>التوفير اليوم</P>
        <H size={110} color={C.gold}>
          1.750 د
        </H>
      </Appear>
      <Appear delay={40}>
        <svg width={120} height={120} viewBox="0 0 100 100">
          <path d="M50 10 V80 M20 55 L50 85 L80 55" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" />
        </svg>
      </Appear>
      <Appear delay={60} pop>
        <H size={84} color={C.red}>
          ينجّم يكلّفك أضعافو
        </H>
        <P>ضريبة على القيمة الزائدة نهار اللي تبيع</P>
        <P size={40}>
          <Latin color={C.muted}>Plus-value immobilière</Latin>
        </P>
      </Appear>
    </Beat>
  </>
);

/* ---------------------------------------------------------------- */
/* Scene 6 — Point 4 (20 s)                                          */
/* ---------------------------------------------------------------- */
const Shield: React.FC = () => (
  <svg width={220} height={220} viewBox="0 0 100 100">
    <path d="M50 6 L88 20 V48 C88 72 70 88 50 95 C30 88 12 72 12 48 V20 Z" fill="rgba(46,230,168,0.15)" stroke={C.green} strokeWidth={5} />
    <path d="M32 50 L45 63 L69 38" stroke={C.green} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Point4: React.FC = () => (
  <>
    <PointTag n={4} color={C.green} />
    <Beat from={0} dur={8 * S}>
      <Appear>
        <Chip color={C.green}>الخطر الرابع</Chip>
      </Appear>
      <Appear delay={10}>
        <H size={84}>خطر قانوني مع البايع (وورثتو)</H>
      </Appear>
      <Appear delay={45} pop>
        <Shield />
      </Appear>
      <Appear delay={60}>
        <H size={72} color={C.green}>
          العقد موش ورقة للقباضة برك
        </H>
        <H size={72}>هو ضمان حقّك</H>
      </Appear>
    </Beat>
    <Beat from={8 * S} dur={12 * S}>
      <Appear>
        <P color={C.text}>كان صارت مشكلة…</P>
      </Appear>
      {["نزاع مع البايع", "تبطّل البيع", "نزاع مع ورثة البايع"].map((t, i) => (
        <Appear key={t} delay={15 + i * 18} style={{ width: "100%" }}>
          <Card border={C.red} style={{ padding: "28px 40px" }}>
            <div style={{ fontSize: 54, fontWeight: 700 }}>{t}</div>
          </Card>
        </Appear>
      ))}
      <Appear delay={110}>
        <H size={70} color={C.gold}>
          بشنوّة باش تثبت إنك دفعت 35.000 د كاش تحت الطاولة؟
        </H>
      </Appear>
      <Appear delay={210}>
        <P color={C.text} size={54}>
          القانون يعترف كان باللي مكتوب في العقد
        </P>
      </Appear>
    </Beat>
  </>
);

/* ---------------------------------------------------------------- */
/* Scene 7 — Conclusion (12 s)                                       */
/* ---------------------------------------------------------------- */
const Scale: React.FC = () => {
  const f = useCurrentFrame();
  const tilt = interpolate(f, [30, 70], [0, 12], { ...clamp, easing: ease });
  return (
    <div style={{ position: "relative", width: 820, height: 420 }}>
      <div style={{ position: "absolute", left: 400, top: 60, width: 20, height: 340, background: C.muted, borderRadius: 10 }} />
      <div style={{ position: "absolute", left: 250, bottom: 0, width: 320, height: 24, background: C.muted, borderRadius: 12 }} />
      <div style={{ position: "absolute", left: 10, right: 10, top: 50, rotate: `${tilt}deg` }}>
        <div style={{ height: 16, background: C.text, borderRadius: 8 }} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
          <div style={{ rotate: `${-tilt}deg`, width: 330 }}>
            <Card border={C.green} style={{ padding: "22px 10px" }}>
              <div style={{ fontSize: 52, fontWeight: 900, color: C.green }}>تعب سنين</div>
              <div style={{ fontSize: 42, fontWeight: 700 }}>وتحويشة عمر</div>
            </Card>
          </div>
          <div style={{ rotate: `${-tilt}deg`, width: 300 }}>
            <Card border={C.gold} style={{ padding: "22px 10px" }}>
              <div style={{ fontSize: 60, fontWeight: 900, color: C.gold }}>1.750 د</div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

const Conclusion: React.FC = () => (
  <>
    <Beat from={0} dur={5 * S}>
      <Appear>
        <H size={76}>ما يتخاطرش بيهم على خاطر 1.750 دينار</H>
      </Appear>
      <Appear delay={15}>
        <Scale />
      </Appear>
    </Beat>
    <Beat from={5 * S} dur={7 * S}>
      <Appear>
        <H size={80} color={C.gold}>
          الذكاء الجبائي
        </H>
        <P size={42}>
          <Latin color={C.muted}>Optimisation fiscale</Latin>
        </P>
      </Appear>
      <Appear delay={25} style={{ width: "100%" }}>
        <Card border={C.green} style={{ background: "rgba(46,230,168,0.1)" }}>
          <H size={58} color={C.green}>
            ✓ تستغل الامتيازات اللي يعطيهالك القانون
          </H>
        </Card>
      </Appear>
      <Appear delay={70} style={{ width: "100%" }}>
        <Card border={C.red} style={{ background: "rgba(255,77,94,0.1)" }}>
          <H size={58} color={C.red}>
            ✗ موش تزوّر واقع الصفقة
          </H>
          <P size={42}>وتعرّض روحك للخطايا ولضياع حقّك</P>
        </Card>
      </Appear>
    </Beat>
  </>
);

/* ---------------------------------------------------------------- */
/* Scene 8 — CTA (7 s)                                               */
/* ---------------------------------------------------------------- */
const CTA: React.FC = () => {
  const f = useCurrentFrame();
  const bounce = Math.abs(Math.sin(f / 7)) * 30;
  return (
    <Beat from={0} dur={7 * S} fade={10}>
      <Appear>
        <H size={74}>وإنت، شنوّة رأيك؟</H>
      </Appear>
      <Appear delay={15}>
        <P color={C.text} size={54}>
          معاليم التسجيل <span style={{ color: C.gold }}>5%</span> هي السبب…
        </P>
        <P color={C.text} size={54}>
          وإلا <span style={{ color: C.red }}>نقص الوعي</span> بالمخاطر؟
        </P>
      </Appear>
      <Appear delay={45} pop>
        <Card border={C.gold} style={{ background: "rgba(255,197,61,0.12)" }}>
          <H size={66} color={C.gold}>
            شاركنا رأيك في التعليقات
          </H>
        </Card>
      </Appear>
      <Appear delay={60}>
        <svg width={130} height={130} viewBox="0 0 100 100" style={{ translate: `0px ${bounce}px` }}>
          <path d="M50 10 V80 M20 55 L50 85 L80 55" stroke={C.gold} strokeWidth={10} fill="none" strokeLinecap="round" />
        </svg>
      </Appear>
    </Beat>
  );
};

/* ---------------------------------------------------------------- */
const scenes: { dur: number; accent: string; C: React.FC }[] = [
  { dur: 12 * S, accent: C.red, C: Hook },
  { dur: 14 * S, accent: C.gold, C: Context },
  { dur: 36 * S, accent: C.gold, C: Point1 },
  { dur: 34 * S, accent: C.blue, C: Point2 },
  { dur: 30 * S, accent: C.red, C: Point3 },
  { dur: 20 * S, accent: C.green, C: Point4 },
  { dur: 12 * S, accent: C.green, C: Conclusion },
  { dur: 7 * S, accent: C.gold, C: CTA },
];
export const TOTAL = scenes.reduce((a, s) => a + s.dur, 0); // 4950 = 2:45

export const Video: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ background: C.bg1 }}>
      {scenes.map((s, i) => {
        const start = from;
        from += s.dur;
        return (
          <Sequence key={i} from={start} durationInFrames={s.dur}>
            <Background accent={s.accent} />
            <s.C />
          </Sequence>
        );
      })}
      <Progress />
    </AbsoluteFill>
  );
};
