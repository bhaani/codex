import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import {Audio} from '@remotion/media';
import {C, Coin, Enter, Field, INOUT, BACK, Num, Person, Slot, Svg, T, Tape, Trans, mix, p, starPts} from './kit';

const LIN = (n: number) => n;
const BOUNCE = Easing.bounce;
const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');
type S = React.FC<{f: number}>;

/* 1 — the idea is there, the capital is not */
const Hook: S = ({f}) => {
  const off = f >= 90, flick = off && f < 104 && f % 4 < 2, on = !off || flick;
  const sw = Math.sin(f / 16) * 5, plug = p(f, 84, 16, INOUT);
  const fg = on ? C.ink : C.cream;
  return <Field f={f} bg={on ? C.yellow : C.ink} line={on ? '#B97A00' : C.sky} o={on ? .22 : .09}>
    <Svg>
      <g transform={`translate(0 -530) rotate(${sw} 540 0)`}>
        <path d="M540 0V830" stroke={fg} strokeWidth={12} />
        {on && Array.from({length: 12}, (_, i) => <path key={i} d="M0 -290V-370" transform={`translate(540 1075) rotate(${i * 30 + f}) scale(1 ${1 + .15 * Math.sin(f / 5 + i)})`} stroke={C.white} strokeWidth={22} strokeLinecap="round" />)}
        <rect x={480} y={815} width={120} height={95} rx={14} fill={on ? C.ink : '#33426E'} />
        <path d="M480 905Q470 950 420 1000A190 190 0 1 0 660 1000Q610 950 600 905Z" transform="translate(0 0)" fill={on ? C.white : '#22315E'} stroke={fg} strokeWidth={12} />
        <path d="M490 1110L515 1040L540 1100L565 1040L590 1110" fill="none" stroke={on ? C.red : '#55659A'} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
      </g>
      {off && <g transform={`translate(0 ${mix(300, 0, p(f, 100, 18, BACK))})`}>
        <path d={`M0 1500H${300 - plug * 40}`} stroke={C.yellow} strokeWidth={16} /><rect x={250} y={1450} width={110} height={100} rx={20} fill={C.yellow} /><path d="M360 1478H410M360 1522H410" stroke={C.cream} strokeWidth={14} />
        <path d="M1080 1500H780" stroke={C.red} strokeWidth={16} /><rect x={660} y={1435} width={130} height={130} rx={26} fill={C.red} /><circle cx={690} cy={1478} r={10} fill={C.ink} /><circle cx={690} cy={1522} r={10} fill={C.ink} />
        <path d="M480 1470L590 1530M590 1470L480 1530" stroke={C.cream} strokeWidth={14} strokeLinecap="round" opacity={f % 24 < 15 ? 1 : .25} />
      </g>}
    </Svg>
    <Slot top={905} h={440}><T f={f} at={-12} out={82} size={176} hi={C.red}>عندك فكرة|*مشروع؟*</T></Slot>
    <Slot top={905} h={440}><T f={f} at={94} size={168} color={C.cream} hi={C.yellow}>وما عندكش|*رأس* *مال؟*</T></Slot>
  </Field>;
};

/* 2 — ten million */
const Promise10: S = ({f}) => {
  const n = p(f, 14, 20, BACK);
  return <Field f={f} bg={C.blue} line={C.sky} o={.2}>
    <Svg>{Array.from({length: 34}, (_, i) => {
      const col = i % 9, row = Math.floor(i / 9), x = 100 + col * 110 + (row % 2) * 30, y = 1790 - row * 62 - (col % 3) * 16;
      const t = p(f, 22 + i * 1.7, 26, BOUNCE); return f > 20 + i * 1.7 && <Coin key={i} x={x} y={mix(-100, y, t)} r={62} spin={(1 - t) * 9} />;
    })}</Svg>
    <Slot top={240}><T f={f} at={6} size={124} color={C.white} hi={C.yellow}>في *2027* تنجّم|تاخو قرض بـ</T></Slot>
    <Slot top={530} h={620}>
      <div style={{scale: `${n * (1 + .02 * Math.sin(f / 9))}`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}><Num size={560} color={C.yellow}>10</Num><div dir="rtl" style={{fontFamily: 'Lalezar', fontSize: 210, lineHeight: .9, color: C.white, marginTop: -70}}>ملاين</div></div>
    </Slot>
    <Slot top={1230}><Tape t={p(f, 72, 9, Easing.in(Easing.quad))} bg={C.red} color={C.white} size={128}>من غير فوائد!</Tape></Slot>
  </Field>;
};

const Bricks: React.FC<{show?: (r: number, c: number) => number}> = ({show = () => 1}) => <>
  {Array.from({length: 20}, (_, r) => Array.from({length: 7}, (_, c) => {
    const t = show(r, c), x = c * 190 - (r % 2) * 95, y = r * 96;
    return t > 0 && <rect key={r + '-' + c} x={x + 5 - (1 - t) * 500} y={y + 5} width={180} height={86} rx={8} fill={(r * 3 + c * 5) % 7 < 2 ? '#CC5338' : (r + c * 2) % 5 === 0 ? '#B03C27' : C.brick} />;
  }))}</>;

/* 3 — everybody hits the same wall */
const Wall: S = ({f}) => {
  const hit = f >= 126, shake = hit ? Math.sin(f * 2.4) * 16 * (1 - p(f, 126, 16, LIN)) : 0;
  const x1 = mix(1180, 480, p(f, 22, 104, LIN)), x2 = mix(1420, 745, p(f, 22, 104, LIN)), full = f > 176;
  return <Field f={f} bg={C.cream} line={C.brick} o={.1}>
    <Svg style={{translate: `${shake}px 0`}}>
      <rect y={1560} width={1080} height={360} fill="#E5CFA4" /><path d="M0 1560H1080" stroke={C.ink} strokeWidth={10} />
      <svg x={0} y={696} width={330} height={864}><rect width={330} height={864} fill={C.mortar} transform={`translate(0 ${mix(864, 0, p(f, 4, 30))})`} /><Bricks show={(r, c) => c < 2 && r < 9 ? p(f, 30 - r * 2.6, 14, BACK) : 0} /></svg>
      <Person who="w" x={x2} y={1560} s={1.15} walk={hit ? undefined : f / 3.4} prop="box" lean={hit ? 5 * Math.exp(-(f - 126) / 14) : 0} />
      <Person x={x1 + (hit ? 22 * Math.sin(p(f, 126, 14, LIN) * 3.14) : 0)} y={1560} s={1.15} walk={hit ? undefined : f / 3.4 + 1} prop="box" lean={hit ? 14 * Math.exp(-(f - 126) / 12) : 0} />
      {hit && f < 150 && Array.from({length: 7}, (_, i) => <path key={i} d="M0 -50V-110" transform={`translate(360 1130) rotate(${i * 30 - 10}) translate(0 ${-60 * p(f, 126, 14)})`} stroke={C.red} strokeWidth={16} strokeLinecap="round" opacity={1 - p(f, 134, 14)} />)}
    </Svg>
    <Slot top={250} h={360}><T f={f} at={12} out={118} size={116}>برشا توانسة عندهم|*حرفة* وفكرة *ناجحة*</T><T f={f} at={128} size={122}>أما ديما يوقفوا|قدام *نفس* *الحيط*</T></Slot>
    {full && <><Svg><rect width={1080 * p(f, 180, 22, LIN)} height={1920} fill={C.mortar} /><Bricks show={(r, c) => p(f, 176 + c * 3 + (r * 7) % 5, 12)} /></Svg>
      <Slot top={560} h={700}><T f={f} at={202} size={176} color={C.white} hi={C.yellow} step={5}>«منين باش|نجيب|*رأس* *المال؟»*</T></Slot></>}
  </Field>;
};

/* 4 — a door opens in it */
const Door: S = ({f}) => {
  const rise = p(f, 6, 24, BACK), open = p(f, 48, 34, INOUT), z = p(f, 128, 26, Easing.in(Easing.cubic)), k = 1 + z * 7;
  const leaf = (d: number) => <g transform={`translate(${540 + d * 230} 0) scale(${mix(1, .16, open)} 1)`}>
    <path d={d < 0 ? 'M0 1560V990Q0 800 230 790V1560Z' : 'M0 1560V990Q0 800 -230 790V1560Z'} fill={C.blue} stroke={C.ink} strokeWidth={9} />
    {[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <circle key={r + '' + c} cx={-d * (50 + c * 62)} cy={1020 + r * 112} r={13} fill={C.ink} />))}
    <polygon points={starPts(46)} transform={`translate(${-d * 112} 930)`} fill="none" stroke={C.ink} strokeWidth={9} /><circle cx={-d * 200} cy={1250} r={20} fill="none" stroke={C.yellow} strokeWidth={10} />
  </g>;
  return <AbsoluteFill style={{background: C.mortar, overflow: 'hidden'}}>
    <Svg><defs><clipPath id="dc"><path d="M310 1560V990Q310 795 540 790Q770 795 770 990V1560Z" /></clipPath></defs><g transform={`translate(540 1200) scale(${k}) translate(-540 -1200)`}>
      <Bricks />
      <g transform={`translate(0 ${mix(1000, 0, rise)})`}>
        <path d="M262 1572V985Q262 745 540 740Q818 745 818 985V1572Z" fill={C.cream} stroke={C.ink} strokeWidth={9} />
        <path d="M310 1560V990Q310 795 540 790Q770 795 770 990V1560Z" fill={C.yellow} />
        <g clipPath="url(#dc)">{open > 0 && Array.from({length: 7}, (_, i) => <path key={i} d="M0 0L-32 -500H32Z" transform={`translate(540 1450) rotate(${(i - 3) * 22 + Math.sin(f / 15) * 6})`} fill="#FFE08A" opacity={open * .8} />)}</g>
        {leaf(-1)}{leaf(1)}
      </g>
      <rect x={-100} y={1560} width={1280} height={400} fill="#E5CFA4" /><path d="M-100 1560H1180" stroke={C.ink} strokeWidth={9} />
      {open > 0 && <path d={`M310 1565H770L${770 + 240 * open} 1925H${310 - 240 * open}Z`} fill={C.yellow} opacity={.85 * open} />}
      <Person x={mix(1250, 900, p(f, 30, 44, LIN))} y={1660} s={1.15} walk={f < 74 ? f / 3.2 : undefined} prop="box" />
    </g></Svg>
    {z < .3 && <Slot top={190} h={530}><T f={f} at={12} out={122} size={112} color={C.white} hi={C.yellow}>*قانون* *المالية* *2027*|جاب آلية تمويل جديدة|للفئات الهشّة|ومحدودي الدخل</T></Slot>}
    {f > 140 && <AbsoluteFill style={{background: C.yellow, opacity: p(f, 140, 12, LIN)}} />}
    <Slot top={610} h={620}><T f={f} at={143} size={156} step={4}>أما قبل|ما تتحمّس|افهم *الأرقام*|*بالصحيح*</T></Slot>
  </AbsoluteFill>;
};

const Shop: React.FC<{x: number; y: number; c: string; t: number}> = ({x, y, c, t}) => <g transform={`translate(${x} ${y}) scale(${t})`}>
  <rect x={-105} y={-170} width={210} height={170} fill={C.cream} /><rect x={-82} y={-105} width={75} height={105} fill={C.ink} /><rect x={12} y={-105} width={72} height={62} fill={C.sky} />
  {[0, 1, 2, 3, 4].map((i) => <path key={i} d="M0 0H50V55A25 25 0 0 1 0 55Z" transform={`translate(${-125 + i * 50} -190)`} fill={i % 2 ? C.white : c} />)}</g>;

/* 5a — where the money comes from */
const Fund: S = ({f}) => {
  const box = (y: number, at: number, bg: string, col: string, a: string) => <div style={{position: 'absolute', left: 150, right: 150, top: y, height: 170, background: bg, borderRadius: 34, display: 'grid', placeItems: 'center', scale: `${p(f, at, 16, BACK)}`}}><div dir="rtl" style={{fontFamily: 'Lalezar', fontSize: 78, color: col}}>{a}</div></div>;
  const pipe = (y: number, h: number, at: number) => { const t = p(f, at, 14); return <><rect x={485} y={y} width={110} height={h * t} fill="#2A3A6B" />{t >= 1 && Array.from({length: 3}, (_, i) => { const q = ((f - at) / 34 + i / 3) % 1; return <Coin key={i} x={540} y={mix(y + 20, y + h - 20, q)} r={36} spin={f / 7 + i} />; })}</>; };
  return <Field f={f} bg={C.ink} line={C.sky} o={.08}>
    <Slot top={230}><T f={f} at={8} size={84} color={C.sky}>خط تمويل بقيمة</T></Slot>
    <Slot top={330}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', scale: `${p(f, 12, 16, BACK)}`}}><Num size={330} color={C.yellow}>{Math.round(20 * p(f, 12, 34))}</Num><div dir="rtl" style={{fontFamily: 'Lalezar', fontSize: 128, lineHeight: 1, color: C.white, marginTop: -34}}>مليون دينار</div></div></Slot>
    <Svg>{pipe(970, 130, 62)}{pipe(1250, 120, 88)}
      <Shop x={230} y={1580} c={C.red} t={p(f, 100, 14, BACK)} /><Shop x={540} y={1580} c={C.blue} t={p(f, 106, 14, BACK)} /><Shop x={850} y={1580} c={C.green} t={p(f, 112, 14, BACK)} /><path d={`M${540 - 460 * p(f, 94, 16)} 1580H${540 + 460 * p(f, 94, 16)}`} stroke={C.cream} strokeWidth={10} />
    </Svg>
    {box(810, 48, C.red, C.white, 'الصندوق الوطني للتشغيل')}{box(1090, 74, C.white, C.ink, 'البنك التونسي للتضامن')}
    <Slot top={1625}><T f={f} at={118} size={76} color={C.yellow}>طيلة سنة 2027</T></Slot>
  </Field>;
};

/* 5b — 10.000 at 0% */
const Zero: S = ({f}) => {
  const roll = p(f, 54, 34), land = p(f, 88, 10, BOUNCE);
  return <Field f={f} bg={C.cream} line={C.blue} o={.1}>
    <Slot top={250}><T f={f} at={8} size={104}>القرض يوصل لـ</T></Slot>
    <Slot top={385}><Num size={270} color={C.blue} style={{scale: `${p(f, 12, 16, BACK)}`}}>{fmt(10000 * p(f, 12, 30))}</Num></Slot>
    <Slot top={620}><T f={f} at={24} size={124} color={C.blue}>دينار</T></Slot>
    <Svg>
      <g transform={`translate(${mix(1400, 350, roll)} 1130) rotate(${-(1 - roll) * 420})`}><ellipse rx={195} ry={255} fill="none" stroke="#B97A00" strokeWidth={112} transform="translate(12 12)" /><ellipse rx={195} ry={255} fill="none" stroke={C.yellow} strokeWidth={112} /><ellipse rx={195} ry={255} fill="none" stroke="#B97A00" strokeWidth={9} strokeDasharray="22 20" /></g>
      <g transform={`translate(790 1130) scale(${land})`} fill="none" stroke={C.red}><circle cx={-105} cy={-150} r={70} strokeWidth={56} /><circle cx={105} cy={150} r={70} strokeWidth={56} /><path d="M115 -240L-115 240" strokeWidth={58} strokeLinecap="round" /></g>
    </Svg>
    <Slot top={1465}><Tape t={p(f, 100, 9, Easing.in(Easing.quad))} bg={C.ink} color={C.white} size={124} rot={-3}>نسبة الفائدة</Tape></Slot>
  </Field>;
};

/* 5c — six years, the first one free */
const Years: S = ({f}) => {
  const steps = 6, w = 153, h = 88, base = 1560, sx = (i: number) => 1000 - (i + 1) * w, sy = (i: number) => base - (i + 1) * h;
  const hop = (i: number) => p(f, 134 + i * 9, 9, LIN); let px = 1120, py = base;
  const w0 = p(f, 34, 26, LIN); px = mix(1180, sx(0) + w / 2, w0); py = mix(base, sy(0), p(f, 52, 8, LIN)) ;
  for (let i = 1; i < steps; i++) { const t = hop(i); if (t > 0) { px = mix(sx(i - 1), sx(i), t) + w / 2; py = mix(sy(i - 1), sy(i), t) - Math.sin(t * Math.PI) * 60; } }
  return <Field f={f} bg={C.green} line={C.mint} o={.13}>
    <Svg>{Array.from({length: steps}, (_, i) => { const t = p(f, 14 + i * 4, 16, BACK), H = (i + 1) * h; return <g key={i} transform={`translate(0 ${(1 - t) * (H + 420)})`}><rect x={sx(i)} y={sy(i)} width={w - 6} height={H + 400} fill={i ? C.cream : C.yellow} /></g>; })}
      <rect y={base} width={1080} height={360} fill="#0A5C42" />
      {Array.from({length: steps}, (_, i) => <text key={i} x={sx(i) + w / 2 - 3} y={base - 22} textAnchor="middle" fontFamily="Lalezar" fontSize={84} fill={C.ink} opacity={p(f, 26 + i * 4, 10)}>{i + 1}</text>)}
      <Person x={px} y={py} s={.72} walk={f < 60 ? f / 3 : undefined} prop="box" />
    </Svg>
    <Slot top={240} h={400}><T f={f} at={4} out={68} size={128} color={C.white} hi={C.yellow}>يترجّع على مدّة|أقصاها *6* *سنين*</T>
      <T f={f} at={72} out={134} size={118} color={C.white} hi={C.yellow}>منهم *عام* *إمهال*|تخدم على روحك|قبل ما تبدا تخلّص</T>
      <T f={f} at={138} size={128} color={C.white} hi={C.yellow}>وبعدها *5* *سنين*|تخلّص فيهم القرض</T></Slot>
    <Slot top={1600}><T f={f} at={76} size={70} color={C.yellow}>عام الإمهال (Période de grâce)</T></Slot>
  </Field>;
};

/* 6a — the instalment */
const Monthly: S = ({f}) => <Field f={f} bg={C.blue} line={C.sky} o={.16}>
  <Slot top={230}><T f={f} at={8} size={104} color={C.white} hi={C.yellow}>*قدّاش* تخلّص في الشهر؟</T></Slot>
  <Svg><g transform={`translate(0 ${mix(1300, 0, p(f, 18, 22))})`}><rect x={110} y={440} width={860} height={610} rx={36} fill={C.cream} /><path d="M110 520V476Q110 440 146 440H934Q970 440 970 476V520Z" fill={C.red} />{[250, 830].map((x) => <rect key={x} x={x - 14} y={405} width={28} height={80} rx={14} fill={C.ink} />)}
    {Array.from({length: 60}, (_, i) => { const r = Math.floor(i / 10), c = 9 - i % 10, on = p(f, 48 + i * .9, 8, BACK); return <g key={i} transform={`translate(${179 + c * 80} ${570 + r * 82})`}><rect x={-32} y={-32} width={64} height={64} rx={12} fill="#E9DCC0" /><g transform={`scale(${on})`}><rect x={-32} y={-32} width={64} height={64} rx={12} fill={C.yellow} /><path d="M-15 0L-4 12L17 -12" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g></g>; })}</g></Svg>
  <Slot top={1085}><div dir="rtl" style={{fontFamily: 'Lalezar', fontSize: 92, color: C.white, opacity: p(f, 60, 12)}}>10.000 دينار ÷ 60 شهر</div></Slot>
  <Slot top={1225}><div dir="ltr" style={{scale: `${p(f, 112, 16, BACK)}`}}><Num size={270} color={C.yellow}>166,67</Num></div></Slot>
  <Slot top={1465}><T f={f} at={120} size={108} color={C.white}>دينار في الشهر تقريبا</T></Slot>
  <Slot top={1615}><T f={f} at={150} size={48} body color={C.white} step={1}>بخلاف المصاريف الإدارية المحتملة</T></Slot>
</Field>;

/* 6b — versus a classic 10% loan. Bars share one zero baseline and one scale. */
const Compare: S = ({f}) => {
  const K = 740 / 12748, base = 1470, h0 = 10000 * K, hx = 2748 * K, a = p(f, 30, 34), b = p(f, 48, 34), x = p(f, 84, 24), pulse = f > 150 ? 1 + .05 * Math.sin((f - 150) / 6) : 1;
  return <Field f={f} bg={C.cream} line={C.ink} o={.06}>
    <Slot top={235} h={330}><T f={f} at={8} out={138} size={116}>بالمقارنة مع قرض|كلاسيكي بـ *10%* فائدة</T><T f={f} at={144} size={108}>تربح حوالي *2.748* دينار|كانت تمشي للبنك</T></Slot>
    <Svg><rect x={610} y={base - h0 * a} width={330} height={h0 * a} fill={C.blue} /><rect x={140} y={base - h0 * b} width={330} height={h0 * b} fill="#8B93AB" />
      <g transform={`translate(305 ${base - h0 - hx / 2}) scale(${pulse})`}><rect x={-165} y={hx / 2 - hx * x} width={330} height={hx * x} fill={C.red} /><text y={30} textAnchor="middle" fontFamily="Lalezar" fontSize={106} fill={C.white} opacity={p(f, 100, 10)}>2.748</text></g>
      <path d={`M${1010 - 940 * p(f, 100, 24)} ${base - h0}H1010`} stroke={C.ink} strokeWidth={7} strokeDasharray="20 16" />
      <path d="M70 1470H1010" stroke={C.ink} strokeWidth={10} />
      <g fontFamily="Lalezar" fontSize={96} fill={C.white} textAnchor="middle"><text x={775} y={base - 40} opacity={p(f, 56, 10)}>10.000</text><text x={305} y={base - 40} opacity={p(f, 74, 10)}>10.000</text></g>
    </Svg>
    <div dir="rtl" style={{position: 'absolute', left: 60, right: 60, top: 1488, display: 'flex', justifyContent: 'space-between', fontFamily: 'Lalezar', fontSize: 68, lineHeight: 1.15, textAlign: 'center'}}><div style={{width: 490, color: C.blue, opacity: p(f, 34, 12)}}>الخط الجديد<br />0%</div><div style={{width: 470, color: C.red, opacity: p(f, 52, 12)}}>قرض كلاسيكي<br />10%</div></div>
    <Slot top={1680}><T f={f} at={110} size={42} body step={1}>المبلغ الجملي بالدينار، على 60 قسط شهري</T></Slot>
  </Field>;
};

/* 7 — Amen Social keeps you covered for two years */
const Amen: S = ({f}) => {
  const walk = p(f, 96, 150, LIN), x = mix(960, 135, walk), moving = f > 96 && f < 246;
  const bridge = (i: number) => p(f, 74 + i * 34, 20);
  return <Field f={f} bg={C.mint} line={C.green} o={.16}>
    <Svg>
      <rect y={1660} width={1080} height={260} fill={C.blue} />{[0, 1, 2].map((r) => <path key={r} d={'M-120 0' + 'q30 -26 60 0t60 0'.repeat(12)} transform={`translate(${(f * (1 + r * .4)) % 120} ${1710 + r * 70})`} stroke={C.sky} strokeWidth={9} fill="none" />)}
      <path d="M830 1500H1080V1920H830Z" fill={C.green} /><path d="M0 1500H250V1920H0Z" fill={C.red} />
      {[0, 1].map((i) => { const X = 540 - i * 290, t = bridge(i); return <g key={i}><rect x={X + 290 * (1 - t)} y={1500} width={290 * t} height={64} fill={i ? C.yellow : C.cream} stroke={C.ink} strokeWidth={7} /><text x={X + 145} y={1650} textAnchor="middle" fontFamily="Lalezar" fontSize={82} fill={C.ink} opacity={p(f, 88 + i * 34, 10)}>{i ? 'عام 2' : 'عام 1'}</text></g>; })}
      <g transform="translate(120 1500)"><Shop x={5} y={0} c={C.red} t={p(f, 40, 16, BACK)} /></g>
      {f > 100 && Array.from({length: 26}, (_, i) => { const X = (i * 173) % 1080, Y = 640 + ((i * 97 + f * 19) % 860); return Math.abs(X - x + 15) > 190 || Y < 1010 ? <path key={i} d="M0 0L-6 42" transform={`translate(${X} ${Y})`} stroke={C.green} strokeWidth={7} strokeLinecap="round" opacity={.45 * p(f, 100, 20)} /> : null; })}
      <Person who="w" x={x + 40} y={1500} s={.95} walk={moving ? f / 4 : undefined} prop="umbrella" />
    </Svg>
    <Slot top={240} h={400}><T f={f} at={8} out={78} size={128} hi={C.green}>ما تخسرش منافع|*«الأمان* *الاجتماعي»*</T><T f={f} at={84} out={194} size={106} hi={C.red}>تواصل تنتفع بيها|*عامين* كاملين|من تاريخ انطلاق المشروع</T><T f={f} at={200} size={122} hi={C.green}>تنتقل للعمل الحرّ|من غير *ريسك* *مفاجئ*</T></Slot>
  </Field>;
};

/* 8a — not a gift */
const Gift: S = ({f}) => {
  const lid = p(f, 92, 18, BACK), pop = p(f, 96, 24, BACK), wob = f < 92 ? Math.sin(f / 2) * 3 * p(f, 40, 50, LIN) : 0, fly = p(f, 92, 30);
  return <Field f={f} bg={C.red} line={C.white} o={.1}>
    <Slot top={240} h={380}><T f={f} at={6} out={34} size={230} color={C.yellow}>ردّ بالك!</T><T f={f} at={38} out={90} size={128} color={C.white} hi={C.yellow}>قرض من غير فوائد|ما يعنيش *«هدية»*</T><T f={f} at={96} size={150} color={C.white} hi={C.yellow}>راهو *دَين*|ولازم يرجع</T></Slot>
    <Svg><ellipse cx={540} cy={1580} rx={360} ry={34} fill="#A3190E" />
      <g transform={`rotate(${wob} 540 1570)`}>
        <g transform={`translate(540 ${mix(1500, 1010, pop)})`} opacity={pop > .02 ? 1 : 0}><path d="M-190 -250H190V330H-190Z" fill={C.white} /><path d="M-190 -250l38 -34l38 34l38 -34l38 34l38 -34l38 34l38 -34l38 34l38 -34l38 34" fill={C.white} />
          <text textAnchor="middle" y={-20} fontFamily="Lalezar" fontSize={210} fill={C.red}>دَين</text><path d="M-130 60H130M-130 110H130" stroke="#C9CEDD" strokeWidth={16} /></g>
        <rect x={270} y={1220} width={540} height={350} fill={C.yellow} /><rect x={490} y={1220} width={100} height={350} fill={C.blue} />
        <g transform={`translate(${540 + fly * 520} ${1190 - lid * 220 + fly * 150}) rotate(${fly * 75})`} opacity={1 - p(f, 112, 10)}><rect x={-300} y={-50} width={600} height={100} fill="#FFD666" /><rect x={-50} y={-50} width={100} height={100} fill={C.blue} /><path d="M0 -50C-60 -190 -220 -170 -170 -90C-140 -50 -60 -50 0 -50C60 -50 140 -50 170 -90C220 -170 60 -190 0 -50Z" fill="none" stroke={C.blue} strokeWidth={34} /></g>
      </g></Svg>
  </Field>;
};

/* 8b — terms still pending */
const Pending: S = ({f}) => {
  const row = (y: number, at: number, a: string) => <g opacity={p(f, at, 10)} transform={`translate(0 ${y})`}><text x={835} y={24} textAnchor="end" direction="ltr" fontFamily="Lalezar" fontSize={88} fill={C.ink}>{a}</text><path d="M240 20H500" stroke="#B9BFD0" strokeWidth={12} strokeDasharray="26 20" /><text x={270} y={6} fontFamily="Lalezar" fontSize={100} fill={C.red} opacity={f % 30 < 20 ? 1 : .2}>؟</text></g>;
  return <Field f={f} bg={C.ink} line={C.sky} o={.09}>
    <Slot top={240} h={380}><T f={f} at={8} size={132} color={C.white} hi={C.yellow}>تفاصيل الترشّح|والضمانات *مازالت*|*باش* *تتحدّد*</T></Slot>
    <Svg><g transform={`translate(0 ${mix(1300, 0, p(f, 14, 24))}) rotate(-2 540 1100)`}><rect x={180} y={700} width={720} height={840} rx={24} fill={C.cream} /><rect x={180} y={700} width={720} height={120} rx={24} fill={C.blue} /><text x={540} y={786} textAnchor="middle" fontFamily="Lalezar" fontSize={78} fill={C.white} direction="rtl">اتفاقية BTS</text>{row(960, 40, 'الترشّح')}{row(1130, 50, 'الضمانات')}{row(1300, 60, 'الإجراءات')}</g></Svg>
    <Slot top={1440}><Tape t={p(f, 84, 9, Easing.in(Easing.quad))} bg={C.yellow} color={C.ink} size={92} rot={-6}>في انتظار التطبيق</Tape></Slot>
  </Field>;
};

/* 9 — what to do now */
const Plan: S = ({f}) => {
  const rows = [['شكون حرفائك؟', 96], ['قدّاش باش تبيع؟', 144], ['يعيّشك ويرجّع القرض؟', 192]] as const;
  return <Field f={f} bg={C.yellow} line="#B97A00" o={.2}>
    <Slot top={610} h={620}><T f={f} at={8} out={74} size={176} step={4}>من *توا*|حضّر دراستك|وجرّب *السوق*</T></Slot>
    <Slot top={240} h={330}><T f={f} at={82} out={246} size={106}>قبل ما تطلب الـ10 ملاين|جاوب على *3* *أسئلة*</T><T f={f} at={252} size={128}>النجاح موش|في *الفلوس* برك</T></Slot>
    {rows.map(([s, at], i) => { const t = p(f, at, 18, BACK), k = p(f, at + 26, 12, BACK); return f > at && <div key={i} dir="rtl" style={{position: 'absolute', left: 80, right: 80, top: 640 + i * 310, height: 260, background: C.cream, borderRadius: 40, display: 'flex', alignItems: 'center', gap: 34, padding: '0 44px', boxSizing: 'border-box', translate: `${(1 - t) * 1000}px 0`}}>
      <svg width={150} height={150} viewBox="-75 -75 150 150" style={{flexShrink: 0}}><polygon points={starPts(74)} fill={k > 0 ? C.green : C.blue} transform={`rotate(${k * 45})`} />{k > 0 ? <path d="M-30 2L-8 26L34 -22" stroke={C.white} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`scale(${k})`} /> : <text y={30} textAnchor="middle" fontFamily="Lalezar" fontSize={86} fill={C.white}>{i + 1}</text>}</svg>
      <div style={{fontFamily: 'Lalezar', fontSize: i === 2 ? 88 : 112, lineHeight: 1.1, color: C.ink, flex: 1, whiteSpace: 'nowrap'}}>{s}</div></div>; })}
  </Field>;
};

/* 10 — call to action */
const Cta: S = ({f}) => {
  const names = ['مخبزة', 'خياطة', 'نجارة', 'حلويات', 'مشروعك؟'], i = Math.min(4, Math.max(0, Math.floor((f - 54) / 18))), t = p(f, 54 + i * 18, 10, BACK);
  const sh = 1 - p(f, 24, 30, INOUT), col = [C.red, C.green, C.brick, '#8A2BC2', C.red][i], cm = p(f, 150, 18, BACK);
  return <Field f={f} bg={C.blue} line={C.sky} o={.18}>
    <Slot top={235} h={330}><T f={f} at={8} size={146} color={C.white} hi={C.yellow}>شنوّة *المشروع*|اللي تحلّو بيه؟</T></Slot>
    <Svg><rect y={1400} width={1080} height={520} fill={C.ink} />
      <rect x={150} y={760} width={780} height={640} fill={C.cream} /><rect x={200} y={960} width={680} height={440} fill="#FFE08A" />
      <Person who="w" x={400} y={1400} s={.9} arm={f > 60 ? 130 + 18 * Math.sin(f / 5) : 0} /><Person x={690} y={1400} s={.9} arm={f > 60 ? 130 + 18 * Math.cos(f / 5) : 0} />
      <g><rect x={200} y={960} width={680} height={440 * sh} fill="#5C6583" />{Array.from({length: 11}, (_, r) => r * 40 < 440 * sh && <rect key={r} x={200} y={960 + 440 * sh - (r + 1) * 40} width={680} height={36} fill={r ? '#8B93AB' : '#5C6583'} clipPath="inset(0)" opacity={960 + 440 * sh - (r + 1) * 40 >= 955 ? 1 : 0} />)}</g>
      {Array.from({length: 9}, (_, k) => <path key={k} d="M0 0H92V100A46 46 0 0 1 0 100Z" transform={`translate(${126 + k * 92} 830)`} fill={k % 2 ? C.white : col} />)}
      <rect x={200} y={640} width={680} height={170} rx={24} fill={C.ink} stroke={C.yellow} strokeWidth={10} />
      {f > 54 && <text x={540} y={764} textAnchor="middle" fontFamily="Lalezar" fontSize={128} fill={C.yellow} transform={`translate(540 725) scale(1 ${t}) translate(-540 -725)`}>{names[i]}</text>}
    </Svg>
    <div style={{position: 'absolute', left: 90, right: 90, top: 1445, height: 200, scale: `${cm}`, transformOrigin: '50% 100%'}}><div dir="rtl" style={{height: 180, background: C.yellow, borderRadius: 50, display: 'grid', placeItems: 'center', fontFamily: 'Lalezar', fontSize: 86, color: C.ink}}>شاركنا فكرتك في التعليقات</div></div>
    <Svg><path d="M490 1620H590L540 1690Z" fill={C.yellow} opacity={cm > .5 ? 1 : 0} transform={`translate(0 ${6 * Math.sin(f / 5)})`} /></Svg>
  </Field>;
};

export const TOTAL = 3270;
export const SCENES: [number, S, Trans][] = [[0, Hook, 'cut'], [198, Promise10, 'star'], [378, Wall, 'up'], [648, Door, 'cut'], [864, Fund, 'side'], [1044, Zero, 'shutter'], [1206, Years, 'star'], [1422, Monthly, 'side'], [1674, Compare, 'up'], [1998, Amen, 'star'], [2322, Gift, 'shutter'], [2520, Pending, 'side'], [2700, Plan, 'star'], [3006, Cta, 'shutter']];
// key={f} gives every frame a fresh compositor layer: Chrome otherwise sometimes leaves a stale raster tile behind.
const Scene: React.FC<{C: S; t: Trans}> = ({C: Comp, t}) => { const f = useCurrentFrame(); return <AbsoluteFill key={f} style={{willChange: 'transform'}}><Enter f={f} type={t}><Comp f={f} /></Enter></AbsoluteFill>; };
export const Video = () => <AbsoluteFill style={{background: C.ink}}>
  {SCENES.map(([s, Comp, t], i) => <Sequence key={i} from={s} durationInFrames={(SCENES[i + 1]?.[0] ?? TOTAL - 20) + 20 - s}><Scene C={Comp} t={t} /></Sequence>)}
  <Audio src={staticFile('soundtrack.wav')} />
</AbsoluteFill>;
