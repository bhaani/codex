import React from 'react';
import {AbsoluteFill, Easing, interpolate, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';

const AR = 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E';
const LA = 'U+0000-00FF,U+2000-206F,U+00F7,U+2212';
for (const [family, file, unicodeRange] of [
  ['Lalezar', 'lalezar-arabic-400-normal', AR], ['Lalezar', 'lalezar-latin-400-normal', LA],
  ['Cairo', 'cairo-arabic-wght-normal', AR], ['Cairo', 'cairo-latin-wght-normal', LA],
]) loadFont({family, url: staticFile(file + '.woff2'), unicodeRange, weight: family === 'Cairo' ? '200 1000' : '400'});

export const C = {ink: '#101C3F', cream: '#F8EFDD', blue: '#1450C8', sky: '#8DB8FF', yellow: '#FFC329', red: '#DE3426', brick: '#BF442D', mortar: '#9C3422', green: '#0E7A57', mint: '#A9E5C8', white: '#FFFFFF', skin: '#C98A5E'};
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const BACK = Easing.bezier(0.34, 1.56, 0.64, 1);
export const INOUT = Easing.bezier(0.7, 0, 0.2, 1);
export const p = (f: number, a: number, d: number, e: (n: number) => number = OUT) =>
  interpolate(f, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Word-by-word RTL text. Wrap a word in *stars* to colour it. `|` = line break. */
export const T: React.FC<{f: number; at?: number; out?: number; size?: number; color?: string; hi?: string; body?: boolean; step?: number; lh?: number; children: string}> =
({f, at = 0, out = 1e6, size = 104, color = C.ink, hi = C.red, body, step = 3, lh, children}) => {
  let i = 0;
  const o = p(f, out, 9, Easing.in(Easing.cubic));
  if (f < at - 1 || o >= 1) return null;
  return <div dir="rtl" style={{gridArea: '1/1', fontFamily: body ? 'Cairo' : 'Lalezar', fontWeight: body ? 800 : 400, fontSize: size, lineHeight: lh ?? (body ? 1.45 : 1.18), color, textAlign: 'center', whiteSpace: 'nowrap', opacity: 1 - o, translate: `0 ${-50 * o}px`}}>
    {children.split('|').map((line, li) => <div key={li}>{line.trim().split(' ').map((w, wi) => {
      const t = p(f, at + step * i++, 14, BACK), h = w.startsWith('*');
      return <React.Fragment key={wi}><span style={{display: 'inline-block', opacity: Math.min(1, t * 1.6), translate: `0 ${(1 - t) * size * 0.55}px`, rotate: `${(1 - t) * 5}deg`, color: h ? hi : undefined}}>{w.replace(/\*/g, '')}</span>{' '}</React.Fragment>;
    })}</div>)}
  </div>;
};
/** Overlapping text slot, always inside the Reels/TikTok safe area. */
export const Slot: React.FC<{top: number; children: React.ReactNode; h?: number}> = ({top, h, children}) =>
  <div style={{position: 'absolute', left: 80, right: 80, top, height: h, display: 'grid', gridTemplateColumns: '100%', justifyItems: 'center', alignItems: h ? 'center' : 'start'}}>{children}</div>;

export const Num: React.FC<{children: React.ReactNode; size: number; color: string; style?: React.CSSProperties}> = ({children, size, color, style}) =>
  <div dir="ltr" style={{fontFamily: 'Lalezar', fontSize: size, lineHeight: 0.95, color, whiteSpace: 'nowrap', ...style}}>{children}</div>;

export const Tape: React.FC<{t: number; bg: string; color: string; size?: number; rot?: number; children: React.ReactNode}> = ({t, bg, color, size = 84, rot = -4, children}) =>
  <div dir="rtl" style={{fontFamily: 'Lalezar', fontSize: size, lineHeight: 1.1, padding: `${size * .2}px ${size * .5}px ${size * .24}px`, background: bg, color, whiteSpace: 'nowrap', opacity: t > 0 ? 1 : 0, scale: `${mix(2.1, 1, t)}`, rotate: `${rot}deg`}}>{children}</div>;

const star = (r: number, r2: number, cx = 0, cy = 0, a0 = 0) => Array.from({length: 16}, (_, i) => {
  const a = a0 + i * Math.PI / 8, q = i % 2 ? r2 : r; return [cx + q * Math.sin(a), cy - q * Math.cos(a)];
});
export const starPts = (r: number, k = .765) => star(r, r * k).map((q) => q.join()).join(' ');

/** Zellige field that drifts slowly behind flat colour. */
export const Field: React.FC<{f: number; bg: string; line: string; o?: number; children?: React.ReactNode}> = ({f, bg, line, o = .1, children}) =>
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><g opacity={o} transform={`translate(${-(f * .5) % 270} ${-(f * .5) % 270})`} fill="none" stroke={line} strokeWidth={7}>
      {Array.from({length: 54}, (_, i) => <g key={i} transform={`translate(${(i % 6) * 270} ${Math.floor(i / 6) * 270})`}><polygon points={starPts(120)} /><polygon points={starPts(56)} /></g>)}
    </g></svg>{children}</AbsoluteFill>;

export type Trans = 'cut' | 'star' | 'up' | 'shutter' | 'side';
export const Enter: React.FC<{f: number; type: Trans; children: React.ReactNode}> = ({f, type, children}) => {
  const t = p(f, 0, 18, INOUT); let clipPath: string | undefined; let translate: string | undefined;
  if (type === 'star' && t < 1) clipPath = `polygon(${star(1650 * t, 1262 * t, 540, 960, t * .8).map(([x, y]) => `${x}px ${y}px`).join()})`;
  if (type === 'shutter' && t < 1) clipPath = `inset(0 0 ${100 - 100 * t}% 0)`;
  if (type === 'up') translate = `0 ${1920 * (1 - t)}px`;
  if (type === 'side') translate = `${-1080 * (1 - t)}px 0`;
  return <AbsoluteFill style={{clipPath, translate}}>{children}</AbsoluteFill>;
};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) =>
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, ...style}}>{children}</svg>;

export const Coin: React.FC<{x: number; y: number; r?: number; spin?: number}> = ({x, y, r = 46, spin = 0}) => {
  const k = Math.max(.12, Math.abs(Math.cos(spin)));
  return <g transform={`translate(${x} ${y})`}><ellipse cx={5} cy={5} rx={r * k} ry={r} fill="#B97A00" /><ellipse rx={r * k} ry={r} fill={C.yellow} /><ellipse rx={r * k * .74} ry={r * .74} fill="none" stroke="#B97A00" strokeWidth={r * .09} /><g transform={`scale(${k * r / 120} ${r / 120})`}><polygon points={starPts(50)} fill="#B97A00" /></g></g>;
};

export const Person: React.FC<{x: number; y: number; s?: number; walk?: number; who?: 'm' | 'w'; arm?: number; prop?: 'box' | 'umbrella'; lean?: number}> = ({x, y, s = 1, walk, who = 'm', arm = 0, prop, lean = 0}) => {
  const sw = walk === undefined ? 0 : Math.sin(walk) * 26, bob = walk === undefined ? 0 : -Math.abs(Math.cos(walk)) * 9;
  const leg = (a: number, c: string) => <g transform={`translate(0 -150) rotate(${a})`}><path d="M0 0V136" stroke={c} strokeWidth={44} strokeLinecap="round" /><path d="M8 142H-36" stroke={C.ink} strokeWidth={30} strokeLinecap="round" /></g>;
  const top = who === 'm' ? C.yellow : C.red;
  return <g transform={`translate(${x} ${y + bob}) scale(${s}) rotate(${lean})`}>
    <g transform={`translate(22 -300) rotate(${-sw})`}><path d="M0 0V112" stroke={C.skin} strokeWidth={32} strokeLinecap="round" /></g>
    {leg(-sw, '#27407F')}{leg(sw, '#35539E')}
    <path d="M-66 -150V-262Q-66 -340 0 -340T66 -262V-150Q0 -128 -66 -150Z" fill={top} />
    <path d="M-40 -147V-262H40V-147Q0 -136 -40 -147Z" fill={C.white} />
    <rect x={-15} y={-362} width={30} height={34} fill="#AE7249" />
    {who === 'w' && <circle cx={42} cy={-436} r={30} fill={C.ink} />}
    {who === 'w' && <circle cx={5} cy={-402} r={59} fill={C.ink} />}
    <circle cy={-394} r={52} fill={C.skin} /><circle cx={-28} cy={-398} r={6} fill={C.ink} /><path d="M-40 -372Q-26 -360 -14 -370" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
    {who === 'm' ? <><path d="M-50 -418L-42 -470Q0 -488 42 -470L52 -418Q0 -436 -50 -418Z" fill={C.red} /><path d="M20 -474Q66 -470 62 -412" stroke={C.ink} strokeWidth={7} fill="none" /></> : <path d="M-52 -404Q-46 -458 4 -456Q56 -452 54 -396Q30 -436 -52 -404Z" fill={C.ink} />}
    <g transform={`translate(-22 -300) rotate(${arm + sw})`}><path d="M0 0V112" stroke={C.skin} strokeWidth={32} strokeLinecap="round" />
      {prop === 'box' && <g transform={`translate(0 118) rotate(${-arm - sw})`}><path d="M-26 6V-14H26V6" stroke={C.ink} strokeWidth={10} fill="none" /><rect x={-62} y={6} width={124} height={74} rx={8} fill={C.blue} /><rect x={-62} y={34} width={124} height={10} fill={C.ink} /></g>}
      {prop === 'umbrella' && <g transform={`translate(0 112) rotate(${-arm - sw})`}><path d="M0 10V-330" stroke={C.ink} strokeWidth={12} /><path d="M-190 -300Q-180 -450 0 -460Q180 -450 190 -300Q142 -338 95 -300Q48 -338 0 -300Q-48 -338 -95 -300Q-142 -338 -190 -300Z" fill={C.yellow} /><path d="M-95 -300Q-86 -420 0 -460Q86 -420 95 -300Q48 -338 0 -300Q-48 -338 -95 -300Z" fill={C.red} /></g>}
    </g>
  </g>;
};
