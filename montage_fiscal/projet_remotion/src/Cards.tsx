import React from "react";
import { interpolate } from "remotion";
import { C, FONT, clamp, enter, life, fmt, EASE_OUT, BACK } from "./theme";
import { FPS } from "./timeline";
import {
  IconBank, IconCalendar, IconChart, IconChat, IconDoc, IconHourglass, IconHouse,
  IconScale, IconShield, IconUsers, IconWarn, Mark,
} from "./Icons";

const sf = (sec: number) => Math.round(sec * FPS);
const CARD_TOP = 830;

/** wrap percentages so they read 15% (not %15) inside RTL text */
const T = (txt: string) =>
  txt.split(/(\d+%)/).map((part, i) => (/\d+%/.test(part) ? <bdi key={i} dir="ltr">{part}</bdi> : <React.Fragment key={i}>{part}</React.Fragment>));

type Ctx = { f: number; start: number; end: number };

/* ------------------------------------------------------------ primitives */
const Panel: React.FC<Ctx & { children: React.ReactNode; accent?: string; top?: number }> = ({
  f, start, end, children, accent = C.gold, top = CARD_TOP,
}) => {
  const a = enter(f, start, 12);
  const out = enter(f, end - 8, 8);
  const v = Math.min(a, 1 - out);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 70,
        right: 70,
        direction: "rtl",
        fontFamily: FONT,
        color: C.white,
        opacity: v,
        translate: `0px ${interpolate(a, [0, 1], [70, 0]) + out * 30}px`,
        scale: String(interpolate(a, [0, 1], [0.9, 1]) - out * 0.04),
        background: "linear-gradient(160deg, rgba(17,40,77,0.93), rgba(8,20,40,0.93))",
        borderRadius: 38,
        border: `2px solid ${accent}55`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
        padding: "28px 42px",
        overflow: "hidden",
      }}
    >
      {/* light sweep */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.13) 50%, transparent 65%)",
          translate: `${interpolate(f, [start, start + 22], [-900, 900], clamp)}px 0px`,
          pointerEvents: "none",
        }}
      />
      <div style={{ position: "absolute", top: 0, right: 0, width: 10, bottom: 0, background: accent }} />
      {children}
    </div>
  );
};

const Head: React.FC<{ icon?: React.ReactNode; text: string; color?: string }> = ({ icon, text, color = C.gold }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
    {icon}
    <div style={{ fontSize: 46, fontWeight: 800, color, lineHeight: 1.25 }}>{T(text)}</div>
  </div>
);

const Pop: React.FC<{ f: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, at, children, style }) => {
  const p = enter(f, sf(at), 10, BACK);
  const o = enter(f, sf(at), 6);
  return <div style={{ opacity: o, scale: String(interpolate(p, [0, 1], [0.6, 1])), ...style }}>{children}</div>;
};

const Slide: React.FC<{ f: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, at, children, style }) => {
  const p = enter(f, sf(at), 12);
  return <div style={{ opacity: p, translate: `${interpolate(p, [0, 1], [-60, 0])}px 0px`, ...style }}>{children}</div>;
};

const Counter: React.FC<{ f: number; at: number; value: number; suffix?: string; prefix?: string; dur?: number }> = ({
  f, at, value, suffix = " د", prefix = "", dur = 18,
}) => {
  const p = interpolate(f, [sf(at), sf(at) + dur], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <bdi>
      {prefix}
      {fmt(Math.round(value * p))}
      {suffix}
    </bdi>
  );
};

/* ------------------------------------------------------------ card types */
type Item = { text: string; at: number; kind: "check" | "x" | "dot"; sub?: string };

const ListCard: React.FC<Ctx & { head: string; icon?: React.ReactNode; items: Item[]; accent?: string; headColor?: string }> = (p) => (
  <Panel {...p}>
    <Head icon={p.icon} text={p.head} color={p.headColor} />
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {p.items.map((it, i) => (
        <Slide key={i} f={p.f} at={it.at} style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Mark kind={it.kind} p={enter(p.f, sf(it.at), 14)} />
          <div>
            <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{T(it.text)}</div>
            {it.sub && <div style={{ fontSize: 32, color: C.soft, fontWeight: 500 }}>{it.sub}</div>}
          </div>
        </Slide>
      ))}
    </div>
  </Panel>
);

type Col = { label: string; sub?: string; value: string; at: number; color?: string };
const CompareCard: React.FC<Ctx & { head: string; icon?: React.ReactNode; cols: Col[]; foot?: string; footAt?: number }> = (p) => (
  <Panel {...p}>
    <Head icon={p.icon} text={p.head} />
    <div style={{ display: "flex", gap: 24 }}>
      {p.cols.map((c, i) => (
        <Pop key={i} f={p.f} at={c.at} style={{ flex: 1 }}>
          <div
            style={{
              background: "rgba(255,255,255,0.07)",
              borderRadius: 26,
              padding: "24px 18px",
              textAlign: "center",
              border: `2px solid ${(c.color ?? C.gold)}66`,
              height: "100%",
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 700, color: C.soft, lineHeight: 1.3 }}>{T(c.label)}</div>
            {c.sub && <div style={{ fontSize: 26, color: "rgba(255,255,255,0.55)", direction: "ltr" }}>{c.sub}</div>}
            <div style={{ fontSize: 92, fontWeight: 900, color: c.color ?? C.gold, lineHeight: 1.15, marginTop: 8 }}>
              <bdi>{c.value}</bdi>
            </div>
          </div>
        </Pop>
      ))}
    </div>
    {p.foot && (
      <Slide f={p.f} at={p.footAt ?? 0} style={{ marginTop: 22, fontSize: 38, fontWeight: 700, textAlign: "center", color: C.white }}>
        {T(p.foot)}
      </Slide>
    )}
  </Panel>
);

type Row = { label: string; value: number; at: number; color?: string; badge?: string; badgeAt?: number; suffix?: string };
const RowsCard: React.FC<Ctx & { head: string; icon?: React.ReactNode; rows: Row[]; result?: Row & { mult?: string; multAt?: number } }> = (p) => (
  <Panel {...p}>
    <Head icon={p.icon} text={p.head} />
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {p.rows.map((r, i) => (
        <Slide key={i} f={p.f} at={r.at} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.06)", borderRadius: 20, padding: "6px 24px" }}>
          <div style={{ fontSize: 36, fontWeight: 600, color: C.soft }}>{r.label}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {r.badge && (
              <Pop f={p.f} at={r.badgeAt ?? r.at}>
                <div style={{ background: C.red, borderRadius: 14, padding: "2px 14px", fontSize: 34, fontWeight: 800 }}>
                  <bdi dir="ltr">{r.badge}</bdi>
                </div>
              </Pop>
            )}
            <div style={{ fontSize: 48, fontWeight: 900, color: r.color ?? C.white }}>
              <Counter f={p.f} at={r.at} value={r.value} suffix={r.suffix} />
            </div>
          </div>
        </Slide>
      ))}
      {p.result && (
        <Pop f={p.f} at={p.result.at} style={{ marginTop: 6 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: `linear-gradient(90deg, ${C.red}, #B42828)`, borderRadius: 24, padding: "10px 24px", boxShadow: `0 10px 30px ${C.red}55` }}>
            <div style={{ fontSize: 36, fontWeight: 800 }}>{p.result.label}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {p.result.mult && (
                <Pop f={p.f} at={p.result.multAt ?? p.result.at}>
                  <div style={{ background: C.white, color: C.red, borderRadius: 16, padding: "0 16px", fontSize: 44, fontWeight: 900 }}>
                    <bdi>{p.result.mult}</bdi>
                  </div>
                </Pop>
              )}
              <div style={{ fontSize: 54, fontWeight: 900 }}>
                <Counter f={p.f} at={p.result.at} value={p.result.value} suffix={p.result.suffix} />
              </div>
            </div>
          </div>
        </Pop>
      )}
    </div>
  </Panel>
);

type Bar = { label: string; value: number; at: number; color: string };
const BarsCard: React.FC<Ctx & { head: string; icon?: React.ReactNode; bars: Bar[]; max: number; badge?: string; badgeAt?: number; foot?: string; footAt?: number }> = (p) => (
  <Panel {...p}>
    <Head icon={p.icon} text={p.head} />
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {p.bars.map((b, i) => {
        const g = interpolate(p.f, [sf(b.at), sf(b.at) + 20], [0, 1], { ...clamp, easing: EASE_OUT });
        return (
          <div key={i} style={{ opacity: enter(p.f, sf(b.at), 6) }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 36, fontWeight: 700, marginBottom: 6 }}>
              <span style={{ color: C.soft }}>{b.label}</span>
              <span style={{ color: b.color, fontWeight: 900 }}>
                <Counter f={p.f} at={b.at} value={b.value} />
              </span>
            </div>
            <div style={{ height: 34, background: "rgba(255,255,255,0.08)", borderRadius: 18, overflow: "hidden" }}>
              <div style={{ width: `${(b.value / p.max) * 100 * g}%`, height: "100%", background: `linear-gradient(270deg, ${b.color}, ${b.color}aa)`, borderRadius: 18 }} />
            </div>
          </div>
        );
      })}
    </div>
    {p.badge && (
      <Pop f={p.f} at={p.badgeAt ?? 0} style={{ position: "absolute", left: 40, top: 28 }}>
        <div style={{ background: C.red, borderRadius: 22, padding: "4px 22px", fontSize: 50, fontWeight: 900, rotate: "-6deg", boxShadow: `0 10px 30px ${C.red}66` }}>
          <bdi>{p.badge}</bdi>
        </div>
      </Pop>
    )}
    {p.foot && (
      <Slide f={p.f} at={p.footAt ?? 0} style={{ marginTop: 20, fontSize: 38, fontWeight: 800, textAlign: "center", color: C.gold }}>
        {p.foot}
      </Slide>
    )}
  </Panel>
);

const SectionTitle: React.FC<Ctx & { n: number | string; title: string; big?: string }> = (p) => {
  const a = enter(p.f, p.start, 14, BACK);
  return (
    <Panel {...p}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div
          style={{
            width: 150, height: 150, borderRadius: 40, flexShrink: 0,
            background: `linear-gradient(135deg, ${C.gold2}, ${C.gold})`, color: C.navy,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 96, fontWeight: 900, scale: String(a), rotate: `${interpolate(a, [0, 1], [-25, 0])}deg`,
          }}
        >
          {p.n}
        </div>
        <div>
          <div style={{ fontSize: 30, fontWeight: 700, color: C.gold, letterSpacing: 1 }}>
            {typeof p.n === "number" ? `السؤال ${p.n} من 5` : "في الآخر"}
          </div>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>{p.title}</div>
          {p.big && <div style={{ fontSize: 76, fontWeight: 900, color: C.gold, lineHeight: 1.2 }}>{p.big}</div>}
        </div>
      </div>
    </Panel>
  );
};

const QuoteCard: React.FC<Ctx & { text: string; sub: string; subAt: number }> = (p) => (
  <Panel {...p}>
    <div style={{ fontSize: 150, lineHeight: 0.6, color: C.gold, fontWeight: 900, height: 60 }}>”</div>
    <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.35 }}>{p.text}</div>
    <Slide f={p.f} at={p.subAt} style={{ fontSize: 42, fontWeight: 700, color: C.gold, marginTop: 14 }}>
      {p.sub}
    </Slide>
  </Panel>
);

const BigStat: React.FC<Ctx & { kicker: string; big: string; sub: string; subAt: number; bigAt: number; icon?: React.ReactNode }> = (p) => (
  <Panel {...p}>
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <Pop f={p.f} at={p.bigAt}>
        <div style={{ fontSize: 210, fontWeight: 900, color: C.gold, lineHeight: 1, textShadow: `0 0 40px ${C.gold}66` }}>{p.big}</div>
      </Pop>
      <div>
        <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.25 }}>{p.kicker}</div>
        <Slide f={p.f} at={p.subAt} style={{ fontSize: 40, fontWeight: 700, color: C.soft }}>
          {p.sub}
        </Slide>
      </div>
    </div>
  </Panel>
);

const ChipsCard: React.FC<Ctx & { head: string; chips: { text: string; at: number; icon: React.ReactNode }[] }> = (p) => (
  <Panel {...p}>
    <Head text={p.head} />
    <div style={{ display: "flex", gap: 18, justifyContent: "space-between" }}>
      {p.chips.map((c, i) => (
        <Pop key={i} f={p.f} at={c.at} style={{ flex: 1 }}>
          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 24, padding: "20px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            {c.icon}
            <div style={{ fontSize: 38, fontWeight: 800 }}>{c.text}</div>
          </div>
        </Pop>
      ))}
    </div>
  </Panel>
);

const MythCard: React.FC<Ctx & { wrong: string; wrongAt: number; strikeAt: number; right: string; rightAt: number }> = (p) => {
  const strike = interpolate(p.f, [sf(p.strikeAt), sf(p.strikeAt) + 10], [0, 1], { ...clamp, easing: EASE_OUT });
  return (
    <Panel {...p}>
      <Pop f={p.f} at={p.wrongAt} style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 22 }}>
        <Mark kind="x" p={enter(p.f, sf(p.strikeAt), 14)} />
        <div style={{ position: "relative", fontSize: 64, fontWeight: 900, color: strike > 0 ? "rgba(255,255,255,0.55)" : C.white }}>
          {p.wrong}
          <div style={{ position: "absolute", right: 0, top: "52%", height: 8, width: `${strike * 100}%`, background: C.red, borderRadius: 4 }} />
        </div>
      </Pop>
      <Slide f={p.f} at={p.rightAt} style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Mark kind="check" p={enter(p.f, sf(p.rightAt), 14)} />
        <div style={{ fontSize: 54, fontWeight: 900, color: C.green, lineHeight: 1.3 }}>{p.right}</div>
      </Slide>
    </Panel>
  );
};

const PollCard: React.FC<Ctx> = (p) => (
  <Panel {...p} top={790}>
    <Head icon={<IconChat size={64} draw={enter(p.f, p.start, 20)} />} text="شنو رأيكم؟" />
    <div style={{ fontSize: 36, fontWeight: 700, marginBottom: 12, color: C.soft }}>شروط توقيف التنفيذ:</div>
    <div style={{ display: "flex", gap: 20 }}>
      {[
        { v: "10%", l: "خلاص", at: 210.7 },
        { v: "15%", l: "ضمان بنكي", at: 212.5 },
      ].map((o, i) => (
        <Pop key={i} f={p.f} at={o.at} style={{ flex: 1 }}>
          <div style={{ background: "rgba(255,255,255,0.08)", border: `2px solid ${C.gold}77`, borderRadius: 26, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: C.gold, lineHeight: 1.1 }}><bdi dir="ltr">{o.v}</bdi></div>
            <div style={{ fontSize: 38, fontWeight: 800 }}>{o.l}</div>
          </div>
        </Pop>
      ))}
    </div>
    <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 16 }}>
      <Pop f={p.f} at={214.72}>
        <div style={{ background: C.green, borderRadius: 40, padding: "6px 34px", fontSize: 42, fontWeight: 900 }}>عادلة 👍</div>
      </Pop>
      <Pop f={p.f} at={215.86}>
        <div style={{ background: C.red, borderRadius: 40, padding: "6px 34px", fontSize: 42, fontWeight: 900 }}>تعجيزية 👎</div>
      </Pop>
    </div>
    <Slide f={p.f} at={218.98} style={{ marginTop: 14, textAlign: "center", fontSize: 42, fontWeight: 900, color: C.gold }}>
      💬 شاركونا تجاربكم في التعليقات
    </Slide>
  </Panel>
);

/* ------------------------------------------------------------ the script */
type Def = { s: number; e: number; render: (c: Ctx) => React.ReactNode };
const ic = (Comp: React.FC<{ size?: number; draw?: number; color?: string }>, at: number, color?: string) => (f: number) =>
  <Comp size={70} color={color} draw={interpolate(f, [sf(at), sf(at) + 22], [0, 1], { ...clamp, easing: EASE_OUT })} />;

export const CARDS: Def[] = [
  // ---- HOOK
  { s: 3.1, e: 6.7, render: (c) => <Stamp {...c} /> },
  {
    s: 7.1, e: 11.1, render: (c) => (
      <ChipsCard {...c} head="يهمّ برشا ناس" chips={[
        { text: "أصحاب شركات", at: 7.48, icon: ic(IconBank, 7.48)(c.f) },
        { text: "تجّار", at: 8.66, icon: ic(IconChart, 8.66)(c.f) },
        { text: "مواطنين", at: 9.86, icon: ic(IconUsers, 9.86)(c.f) },
      ]} />
    ),
  },
  {
    s: 11.8, e: 15.1, render: (c) => (
      <ListCard {...c} head="توصلك ورقة من…" icon={ic(IconDoc, 11.8)(c.f)} items={[
        { text: "القباضة", at: 12.94, kind: "dot" },
        { text: "مصالح الجباية", at: 14.08, kind: "dot" },
      ]} />
    ),
  },
  {
    s: 19.1, e: 26.1, render: (c) => (
      <MythCard {...c} wrong="المراجعة الجبائية = عقوبة" wrongAt={19.3} strikeAt={22.54} right="إجراء إداري منظّم بالقانون" rightAt={23.86} />
    ),
  },
  {
    s: 26.3, e: 31.6, render: (c) => (
      <ListCard {...c} accent={C.red} head="المشكل الكبير" headColor={C.red} icon={ic(IconHourglass, 26.3, C.red)(c.f)} items={[
        { text: "أغلب الناس يكتشفوا حقوقهم…", at: 27.78, kind: "dot" },
        { text: "بعد ما تفوت الآجال القانونية", at: 29.82, kind: "x" },
      ]} />
    ),
  },
  {
    s: 31.84, e: 36.75, render: (c) => (
      <BigStat {...c} big="5" bigAt={32.66} kicker="حقائق بالأرقام" sub="باش تحمي روحك وشركتك" subAt={34.4} />
    ),
  },
  // ---- Q1
  { s: 37.0, e: 41.9, render: (c) => <SectionTitle {...c} n={1} title="الآجال القانونية: خط الدفاع الأول" /> },
  {
    s: 42.0, e: 53.0, render: (c) => (
      <CompareCard {...c} head="آجال الاعتراض على النتائج" icon={ic(IconCalendar, 42)(c.f)} cols={[
        { label: "المراجعة الأولية / المعمّقة", value: "45 يوم", at: 45.1, color: C.green },
        { label: "المراجعة المحدودة", sub: "vérification ponctuelle", value: "10 أيام", at: 51.92, color: C.red },
      ]} />
    ),
  },
  {
    s: 53.1, e: 58.85, render: (c) => (
      <ListCard {...c} head="أوّل حاجة تعملها كي توصلك ورقة" icon={ic(IconDoc, 53.1)(c.f)} items={[
        { text: "قيّد تاريخ التبليغ", at: 56.14, kind: "check" },
        { text: "احسب آجالك", at: 57.64, kind: "check" },
      ]} />
    ),
  },
  {
    s: 59.0, e: 67.0, render: (c) => (
      <CompareCard {...c} head="المدّة القصوى للمراجعة المعمّقة" icon={ic(IconHourglass, 59)(c.f)} cols={[
        { label: "محاسبة منظّمة", value: "6 أشهر", at: 62.3, color: C.green },
        { label: "الحالات الأخرى", value: "12 شهر", at: 64.9, color: C.gold },
      ]} />
    ),
  },
  // ---- Q2
  { s: 67.3, e: 70.3, render: (c) => <SectionTitle {...c} n={2} title="المحاسبة المنظّمة تحميك من الضربة القاضية" /> },
  {
    s: 70.4, e: 77.4, render: (c) => (
      <ListCard {...c} accent={C.red} head="بلاش أوراق وفواتير؟" headColor={C.red} icon={ic(IconWarn, 70.4, C.red)(c.f)} items={[
        { text: "ما عندكش وثائق تثبت خدمتك", at: 71.36, kind: "x" },
        { text: "الإدارة تقدّر رقم معاملاتك وحدها", at: 73.92, kind: "x" },
      ]} />
    ),
  },
  {
    s: 77.6, e: 96.05, render: (c) => (
      <RowsCard {...c} head="مثال بسيط" icon={ic(IconChart, 77.6)(c.f)} rows={[
        { label: "رقم المعاملات المصرّح", value: 500000, at: 79.86 },
        { label: "الربح المصرّح", value: 50000, at: 82.4, color: C.green },
        { label: "تقدير الإدارة", value: 650000, at: 86.52, color: C.gold, badge: "+30%", badgeAt: 88.56 },
      ]} result={{ label: "الربح الخاضع للأداء", value: 200000, at: 94.46, mult: "×4", multAt: 93.88 }} />
    ),
  },
  // ---- Q3
  { s: 96.4, e: 100.5, render: (c) => <SectionTitle {...c} n={3} title="شريت دار بـ" big="400 مليون؟" /> },
  {
    s: 100.6, e: 108.3, render: (c) => (
      <ListCard {...c} head="شريان دار مش جريمة… أما" icon={ic(IconHouse, 100.6)(c.f)} items={[
        { text: "فرق بين مداخيلك المصرّح بيها وقيمة الدار", at: 102.98, kind: "dot" },
        { text: "لازمك تثبت مصدر الفلوس", at: 106.56, kind: "check" },
      ]} />
    ),
  },
  {
    s: 111.7, e: 119.0, render: (c) => (
      <BarsCard {...c} head="مصدر 400.000 د" icon={ic(IconBank, 111.7)(c.f)} max={330000} bars={[
        { label: "سلفة من العائلة", value: 40000, at: 112.5, color: C.gold },
        { label: "سلفة من صاحبك", value: 30000, at: 114.38, color: C.gold2 },
        { label: "كريدي بنكي", value: 330000, at: 116.48, color: C.green },
      ]} />
    ),
  },
  {
    s: 119.1, e: 126.7, render: (c) => (
      <ListCard {...c} head="كيفاش تثبت السلفة؟" icon={ic(IconShield, 119.1)(c.f)} items={[
        { text: "الاعتراف بالدين وحده ما يكفيش", at: 119.16, kind: "x" },
        { text: "تحويلات بنكية", at: 122.28, kind: "check" },
        { text: "وثائق تثبت إنّو المُسلِّف عندو الفلوس", at: 124.14, kind: "check" },
      ]} />
    ),
  },
  // ---- Q4
  { s: 126.9, e: 130.2, render: (c) => <SectionTitle {...c} n={4} title="المحكمة ما توقّفش العقلة أوتوماتيكيًا" /> },
  {
    s: 130.3, e: 139.25, render: (c) => (
      <ListCard {...c} accent={C.red} head="⚠ أخطر غلطة" headColor={C.red} icon={ic(IconWarn, 130.3, C.red)(c.f)} items={[
        { text: "الاعتراض على التوظيف الإجباري", sub: "taxation d'office", at: 132.68, kind: "dot" },
        { text: "ما يمنعش القباضة من تنفيذ العقلة", at: 136.4, kind: "x" },
      ]} />
    ),
  },
  {
    s: 139.4, e: 148.85, render: (c) => (
      <ListCard {...c} head="باش توقّف التنفيذ" icon={ic(IconScale, 139.4)(c.f)} items={[
        { text: "الفصل 52 من م.ح.إ.ج", sub: "مجلة الحقوق والإجراءات الجبائية", at: 140.86, kind: "dot" },
        { text: "في ظرف 60 يوم", at: 145.58, kind: "check" },
        { text: "تخلّص 10% من أصل الأداء", at: 147.02, kind: "check" },
      ]} />
    ),
  },
  {
    s: 149.0, e: 165.4, render: (c) => (
      <CompareCard {...c} head="مثال: أصل أداء 75.000 د" icon={ic(IconBank, 149)(c.f)} cols={[
        { label: "خلاص 10%", value: "7.500 د", at: 149.78, color: C.green },
        { label: "ضمان بنكي 15%", sub: "caution bancaire", value: "11.250 د", at: 157.6, color: C.gold },
      ]} foot="⚠ النسبة توصل لـ 20% في حالات عدم التصريح" footAt={162.04} />
    ),
  },
  // ---- Q5
  { s: 165.7, e: 168.25, render: (c) => <SectionTitle {...c} n={5} title="الوقاية أرخص برشا من العلاج" /> },
  {
    s: 168.3, e: 175.15, render: (c) => (
      <RowsCard {...c} head="شركة صغرى" icon={ic(IconChart, 168.3)(c.f)} rows={[
        { label: "رقم المعاملات في العام", value: 1000000, at: 169.56 },
        { label: "الربح", value: 80000, at: 171.4, color: C.green },
        { label: "السيولة في البنك", value: 30000, at: 173.16, color: C.gold },
      ]} />
    ),
  },
  {
    s: 175.3, e: 183.75, render: (c) => (
      <BarsCard {...c} head="أزمة خانقة… وتسكّر" icon={ic(IconWarn, 175.3, C.red)(c.f)} max={150000} bars={[
        { label: "السيولة", value: 30000, at: 175.4, color: C.gold },
        { label: "تعديل جبائي", value: 150000, at: 180.12, color: C.red },
      ]} badge="×5" badgeAt={181.98} foot="5 مرّات السيولة اللي عندها" footAt={182.3} />
    ),
  },
  {
    s: 183.9, e: 190.42, render: (c) => (
      <ListCard {...c} accent={C.green} head="الحل: مراقبة داخلية شهرية" headColor={C.green} icon={ic(IconShield, 183.9, C.green)(c.f)} items={[
        { text: "الفواتير", at: 186.46, kind: "check" },
        { text: "TVA", at: 187.4, kind: "check" },
        { text: "البنك", at: 188.44, kind: "check" },
      ]} />
    ),
  },
  // ---- Conclusion
  { s: 190.5, e: 193.0, render: (c) => <SectionTitle {...c} n="✓" title="الخلاصة" /> },
  {
    s: 193.1, e: 200.7, render: (c) => (
      <ListCard {...c} accent={C.red} head="المراجعة تولّي كارثة كي…" headColor={C.red} items={[
        { text: "تسكت", at: 194.8, kind: "x" },
        { text: "تضيّع الآجال", at: 195.52, kind: "x" },
        { text: "تخدم بلاش محاسبة ووثائق", at: 197.5, kind: "x" },
      ]} />
    ),
  },
  {
    s: 200.9, e: 206.8, render: (c) => (
      <QuoteCard {...c} text="الدفاع الجبائي الصحيح يبدأ من نهار تحلّ الباتيندة" sub="مش نهار اللي توصلك الورقة" subAt={205.2} />
    ),
  },
  { s: 207.1, e: 999, render: (c) => <PollCard {...c} /> },
];

function Stamp(p: Ctx) {
  const a = enter(p.f, p.start, 9, BACK);
  const v = life(p.f, p.start, p.end, 6, 8);
  return (
    <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: v }}>
      <div
        style={{
          fontFamily: FONT, direction: "rtl", color: C.red, border: `10px solid ${C.red}`, borderRadius: 30,
          padding: "10px 46px", background: "rgba(255,255,255,0.92)", rotate: "-8deg",
          scale: String(interpolate(a, [0, 1], [2.6, 1])), textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >
        <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.2 }}>خطيّة</div>
        <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1.05 }}>
          <bdi>100.000 د</bdi>
        </div>
      </div>
    </div>
  );
}

export const CardsLayer: React.FC<{ f: number }> = ({ f }) => (
  <>
    {CARDS.filter((d) => f >= sf(d.s) - 1 && f <= sf(d.e) + 1).map((d, i) => (
      <React.Fragment key={`${d.s}-${i}`}>{d.render({ f, start: sf(d.s), end: sf(d.e) })}</React.Fragment>
    ))}
  </>
);
