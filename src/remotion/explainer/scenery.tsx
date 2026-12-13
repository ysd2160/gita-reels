// Backgrounds (1080x1920) and props for the explainer reels. Flat vector, softly animated (twinkling stars, waves, rays, flames).
import React from 'react';
import { Lotus } from './characters';

export type BgId = 'night' | 'city' | 'ocean' | 'temple' | 'palace' | 'mountain' | 'rays' | 'divine' | 'home' | 'forest' | 'day' | 'battle' | 'river' | 'heaven' | 'space';
export type PropId =
  | 'diya' | 'diyas' | 'diya-stack' | 'scroll' | 'coins' | 'coin-rain' | 'kalash' | 'lotus' | 'lotus-pond' | 'rain' | 'question' | 'mandar' | 'moon' | 'sun'
  | 'garland' | 'marigold' | 'house' | 'chowki' | 'rangoli' | 'numbers' | 'chakra' | 'conch' | 'book' | 'om' | 'heart' | 'sparkles' | 'tree' | 'cow' | 'crown' | 'trishul' | 'flute';

export const W = 1080;
export const H = 1920;
const INK = '#2b1830';
const GOLD = '#f2b632';
const rnd = (seed: number, i: number) => {
  const x = Math.sin(seed * 9301 + i * 49297) * 233280;
  return x - Math.floor(x);
};

const Sky: React.FC<{ id: string; stops: [string, string, string] }> = ({ id, stops }) => (
  <>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={stops[0]} />
        <stop offset="0.55" stopColor={stops[1]} />
        <stop offset="1" stopColor={stops[2]} />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
  </>
);

const Glow: React.FC<{ id: string; cx: number; cy: number; r: number; color: string; o?: number }> = ({ id, cx, cy, r, color, o = 0.6 }) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={o} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
  </>
);

const Stars: React.FC<{ t: number; n?: number; seed?: number; maxY?: number }> = ({ t, n = 90, seed = 3, maxY = 1300 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = rnd(seed, i) * W, y = rnd(seed + 1, i) * maxY, r = 1 + rnd(seed + 2, i) * 2.4;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rnd(seed + 3, i) * 2) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill="#fff8e6" opacity={tw * 0.85} />;
    })}
  </g>
);

const Waves: React.FC<{ t: number; y: number; colors: string[]; amp?: number }> = ({ t, y, colors, amp = 18 }) => (
  <g>
    {colors.map((c, k) => {
      const yy = y + k * 70;
      const ph = t * (1 + k * 0.3) + k;
      let d = `M0 ${yy}`;
      for (let x = 0; x <= W; x += 60) d += ` L${x} ${yy + Math.sin(x / 120 + ph) * amp}`;
      d += ` L${W} ${H} L0 ${H} Z`;
      return <path key={k} d={d} fill={c} />;
    })}
  </g>
);

const Palace: React.FC<{ x: number; y: number; s: number; color: string; lit: string }> = ({ x, y, s, color, lit }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-220} width={320} height={220} fill={color} />
    <path d="M-90 -220 Q-90 -330 0 -360 Q90 -330 90 -220 Z" fill={color} />
    <rect x={-6} y={-410} width={12} height={60} fill={color} />
    <path d="M6 -405 l40 12 l-40 12 Z" fill="#e0533a" />
    <rect x={-220} y={-300} width={70} height={300} fill={color} />
    <path d="M-230 -300 L-185 -360 L-140 -300 Z" fill={color} />
    <rect x={150} y={-300} width={70} height={300} fill={color} />
    <path d="M140 -300 L185 -360 L230 -300 Z" fill={color} />
    {[-120, -60, 0, 60, 120].map((wx) => <rect key={wx} x={wx - 12} y={-160} width={24} height={36} rx={12} fill={lit} opacity={0.9} />)}
    {[-198, 172].map((wx) => <rect key={wx} x={wx} y={-240} width={22} height={30} rx={11} fill={lit} opacity={0.9} />)}
  </g>
);

const LightString: React.FC<{ y: number; t: number; color?: string }> = ({ y, t, color = '#ffcf5a' }) => (
  <g>
    <path d={`M0 ${y} Q${W / 4} ${y + 40} ${W / 2} ${y} Q${(3 * W) / 4} ${y + 40} ${W} ${y}`} stroke="#3a2a20" strokeWidth={2} fill="none" />
    {Array.from({ length: 24 }, (_, i) => {
      const x = (i + 0.5) * (W / 24);
      const yy = y + Math.sin(((x % (W / 2)) / (W / 2)) * Math.PI) * 30;
      return <circle key={i} cx={x} cy={yy} r={6} fill={color} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 2 + i))} />;
    })}
  </g>
);

const Pillar: React.FC<{ x: number; y0: number; y1: number; c: string; c2: string }> = ({ x, y0, y1, c, c2 }) => (
  <g>
    <rect x={x - 30} y={y0} width={60} height={y1 - y0} fill={c} />
    <rect x={x - 30} y={y0} width={14} height={y1 - y0} fill={c2} opacity={0.6} />
    <rect x={x - 42} y={y0 - 20} width={84} height={24} fill={c2} />
    <rect x={x - 42} y={y1 - 6} width={84} height={24} fill={c2} />
  </g>
);

const Hills: React.FC<{ y: number; colors: string[] }> = ({ y, colors }) => (
  <g>
    {colors.map((c, k) => (
      <path key={k} d={`M0 ${y + k * 80} Q${200 + k * 90} ${y - 120 + k * 80} ${520 + k * 40} ${y + k * 80 - 10} Q${800 - k * 60} ${y - 140 + k * 80} ${W} ${y - 20 + k * 80} L${W} ${H} L0 ${H} Z`} fill={c} />
    ))}
  </g>
);

const Tree: React.FC<{ x: number; y: number; s: number; c: string; c2: string }> = ({ x, y, s, c, c2 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-16} y={-160} width={32} height={160} fill="#5a3a22" />
    <circle cx={0} cy={-220} r={110} fill={c} />
    <circle cx={-70} cy={-170} r={70} fill={c} />
    <circle cx={70} cy={-170} r={70} fill={c} />
    <circle cx={-30} cy={-250} r={50} fill={c2} opacity={0.6} />
  </g>
);

const Cloud: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <ellipse cx={0} cy={0} rx={120} ry={46} />
    <circle cx={-50} cy={-20} r={50} />
    <circle cx={30} cy={-40} r={64} />
    <circle cx={90} cy={-10} r={40} />
  </g>
);

export type BgTheme = { a: string; b: string };

/** the background of a scene. `tone` changes the rays / divine colours. */
export const Background: React.FC<{ id: BgId; t: number; seed?: number }> = ({ id, t, seed = 1 }) => {
  const k = `bg${id}${seed}`;
  switch (id) {
    case 'city': return (
      <g>
        <Sky id={k} stops={['#140e35', '#3b2468', '#4a2a6e']} />
        <Stars t={t} n={70} seed={seed} maxY={900} />
        <circle cx={850} cy={330} r={46} fill="#f6ecd0" opacity={0.85} />
        <Glow id={`${k}g`} cx={W / 2} cy={1250} r={700} color="#ff9a3c" o={0.35} />
        <Palace x={W / 2} y={1330} s={1.5} color="#2a1940" lit="#ffc75a" />
        <Palace x={120} y={1380} s={0.9} color="#24163a" lit="#ffb84a" />
        <Palace x={960} y={1380} s={0.9} color="#24163a" lit="#ffb84a" />
        <LightString y={1120} t={t} />
        <rect x={0} y={1370} width={W} height={H - 1370} fill="#1d1230" />
        {Array.from({ length: 14 }, (_, i) => <MiniDiya key={i} x={40 + i * 77} y={1372} t={t} i={i} s={0.7} />)}
      </g>
    );
    case 'ocean': return (
      <g>
        <Sky id={k} stops={['#0f1640', '#1f2f6e', '#3b4f9a']} />
        <Stars t={t} n={80} seed={seed} maxY={1000} />
        <Glow id={`${k}g`} cx={W / 2} cy={1250} r={650} color="#b9c8ff" o={0.35} />
        <Waves t={t} y={1280} colors={['#cfd7f5', '#e6eafb', '#f7f8ff']} amp={20} />
      </g>
    );
    case 'temple': return (
      <g>
        <Sky id={k} stops={['#4a0f1c', '#8e1f2c', '#5a1220']} />
        <Glow id={`${k}g`} cx={W / 2} cy={850} r={650} color="#ff9b5a" o={0.45} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 40} 0 Q${60 + i * 40} 900 ${i * 40} ${H}`} stroke="#3a0812" strokeWidth={26} fill="none" opacity={0.7} />)}
        {[0, 1, 2, 3].map((i) => <path key={`r${i}`} d={`M${W - i * 40} 0 Q${W - 60 - i * 40} 900 ${W - i * 40} ${H}`} stroke="#3a0812" strokeWidth={26} fill="none" opacity={0.7} />)}
        <rect x={150} y={300} width={780} height={1200} rx={20} fill="#b02a36" opacity={0.35} />
        <rect x={0} y={1500} width={W} height={H - 1500} fill="#3a0a14" />
        <Garland y={170} t={t} />
      </g>
    );
    case 'palace': return (
      <g>
        <Sky id={k} stops={['#5a0f22', '#8a1c2e', '#3e0a16']} />
        <Glow id={`${k}g`} cx={W / 2} cy={900} r={700} color="#ff8a5a" o={0.35} />
        {[120, 400, 680, 960].map((x) => <Pillar key={x} x={x} y0={330} y1={1500} c="#6e1426" c2="#a82a3a" />)}
        {[260, 540, 820].map((x) => <path key={x} d={`M${x - 120} 560 Q${x} 380 ${x + 120} 560`} stroke={GOLD} strokeWidth={14} fill="none" />)}
        <rect x={0} y={1500} width={W} height={H - 1500} fill="#2e0812" />
        <rect x={0} y={1500} width={W} height={10} fill={GOLD} opacity={0.6} />
      </g>
    );
    case 'mountain': return (
      <g>
        <Sky id={k} stops={['#2a3b78', '#6b6fb0', '#c2b8d8']} />
        <Stars t={t} n={30} seed={seed} maxY={600} />
        <path d="M-100 1500 L330 620 L560 1000 L760 700 L1200 1500 Z" fill="#5a5d93" />
        <path d="M330 620 L250 780 L300 760 L340 820 L390 760 L430 790 Z" fill="#f4f6ff" />
        <path d="M760 700 L690 820 L740 800 L780 850 L820 800 L860 840 Z" fill="#f4f6ff" />
        <path d="M-100 1600 L200 1100 L420 1400 L620 1150 L1200 1650 Z" fill="#7476a8" />
        <path d="M0 1480 Q540 1400 1080 1480 L1080 1920 L0 1920 Z" fill="#eef1fb" />
        <path d="M0 1560 Q540 1500 1080 1560" stroke="#d3d8ee" strokeWidth={10} fill="none" />
      </g>
    );
    case 'rays': return (
      <g>
        <Sky id={k} stops={['#3a1040', '#6e1f3a', '#3a1040']} />
        <g transform={`rotate(${t * 6} ${W / 2} ${H * 0.45})`}>
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M${W / 2} ${H * 0.45} L${W / 2 - 90} -1400 L${W / 2 + 90} -1400 Z`} fill="#ffd27a" opacity={0.16} transform={`rotate(${i * 15} ${W / 2} ${H * 0.45})`} />
          ))}
        </g>
        <Glow id={`${k}g`} cx={W / 2} cy={H * 0.45} r={620} color="#ffe2a0" o={0.6} />
      </g>
    );
    case 'divine': return (
      <g>
        <rect width={W} height={H} fill="#5b4a62" />
        <Glow id={`${k}g`} cx={W / 2} cy={H * 0.45} r={1100} color="#fff6dd" o={1} />
        <Glow id={`${k}h`} cx={W / 2} cy={H * 0.45} r={600} color="#ffffff" o={0.8} />
      </g>
    );
    case 'home': return (
      <g>
        <Sky id={k} stops={['#120e33', '#2b2160', '#3a2a6a']} />
        <Stars t={t} n={90} seed={seed} maxY={1100} />
        <circle cx={860} cy={330} r={46} fill="none" stroke="#c8c3e8" strokeWidth={4} opacity={0.6} />
        <Hills y={1420} colors={['#2a1e4a', '#21173c']} />
      </g>
    );
    case 'forest': return (
      <g>
        <Sky id={k} stops={['#1a2a3a', '#2e4a4a', '#3a5a42']} />
        <Stars t={t} n={30} seed={seed} maxY={500} />
        {[60, 300, 560, 820, 1040].map((x, i) => <Tree key={x} x={x} y={1300 + (i % 2) * 40} s={1.2} c="#1f3a2c" c2="#2a4a36" />)}
        {[180, 440, 700, 960].map((x, i) => <Tree key={x} x={x} y={1500 + (i % 2) * 30} s={1.5} c="#2a5038" c2="#3a6a48" />)}
        <rect x={0} y={1520} width={W} height={H - 1520} fill="#1f3a26" />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={rnd(seed, i) * W} cy={900 + rnd(seed + 5, i) * 700 + Math.sin(t + i) * 20} r={5} fill="#e9ff8a" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
      </g>
    );
    case 'day': return (
      <g>
        <Sky id={k} stops={['#5fb0ee', '#9fd3f5', '#e8f6ff']} />
        <circle cx={820} cy={360} r={90} fill="#ffe27a" />
        <Glow id={`${k}g`} cx={820} cy={360} r={300} color="#fff2b0" o={0.6} />
        <Cloud x={220 + ((t * 12) % 200)} y={420} s={1} c="#ffffff" />
        <Cloud x={700 - ((t * 8) % 150)} y={640} s={0.7} c="#ffffff" />
        <Hills y={1360} colors={['#7cc46a', '#5aa851', '#4a9444']} />
      </g>
    );
    case 'battle': return (
      <g>
        <Sky id={k} stops={['#5a1a10', '#c2521e', '#f0a050']} />
        <circle cx={W / 2} cy={980} r={170} fill="#ffd28a" opacity={0.85} />
        <Glow id={`${k}g`} cx={W / 2} cy={980} r={600} color="#ffb060" o={0.5} />
        {[80, 260, 820, 1000].map((x, i) => (
          <g key={x}>
            <rect x={x} y={1080 - i * 10} width={6} height={260} fill="#3a1a10" />
            <path d={`M${x + 6} ${1080 - i * 10} l70 20 l-70 20 Z`} fill={i % 2 ? '#e8c040' : '#c0262f'} />
          </g>
        ))}
        <path d="M0 1340 Q540 1280 1080 1340 L1080 1920 L0 1920 Z" fill="#6a3018" />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(rnd(seed, i) * W + t * 40 * (0.5 + rnd(seed + 2, i))) % W} cy={1100 + rnd(seed + 1, i) * 600} r={20 + rnd(seed + 3, i) * 40} fill="#f0b070" opacity={0.12} />)}
      </g>
    );
    case 'river': return (
      <g>
        <Sky id={k} stops={['#2a1a4a', '#c0507a', '#f4a060']} />
        <circle cx={W / 2} cy={1080} r={130} fill="#ffd690" />
        <rect x={0} y={1150} width={W} height={H - 1150} fill="#3a2a6a" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={W / 2 - 160 + Math.sin(t + i) * 30} y={1170 + i * 34} width={320 - i * 18} height={6} rx={3} fill="#ffd690" opacity={0.5 - i * 0.03} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={`s${i}`} x={0} y={1350 + i * 60} width={300 - i * 30} height={60} fill={i % 2 ? '#8a6a5a' : '#a07a66'} />)}
        {Array.from({ length: 6 }, (_, i) => <MiniDiya key={`d${i}`} x={420 + i * 110 + Math.sin(t + i) * 10} y={1500 + (i % 3) * 120} t={t} i={i} s={0.8} />)}
      </g>
    );
    case 'heaven': return (
      <g>
        <Sky id={k} stops={['#f6b8c8', '#ffd8a8', '#fff2d6']} />
        <Glow id={`${k}g`} cx={W / 2} cy={700} r={700} color="#ffffff" o={0.7} />
        {[[160, 520, 1.1], [880, 420, 0.9], [540, 300, 0.7], [200, 1550, 1.6], [880, 1600, 1.8], [540, 1720, 2]].map(([x, y, s], i) => (
          <Cloud key={i} x={x + Math.sin(t * 0.5 + i) * 20} y={y} s={s} c="#ffffff" />
        ))}
      </g>
    );
    case 'space': return (
      <g>
        <Sky id={k} stops={['#05061a', '#14103a', '#0a0a24']} />
        <Glow id={`${k}a`} cx={300} cy={600} r={500} color="#8a3ab0" o={0.45} />
        <Glow id={`${k}b`} cx={800} cy={1300} r={600} color="#2a6ab0" o={0.4} />
        <Stars t={t} n={180} seed={seed} maxY={H} />
        <circle cx={860} cy={420} r={60} fill="#e0a060" />
        <ellipse cx={860} cy={420} rx={110} ry={20} fill="none" stroke="#f0d0a0" strokeWidth={5} />
      </g>
    );
    case 'night':
    default: return (
      <g>
        <Sky id={k} stops={['#140f38', '#2e1f62', '#3a2368']} />
        <Stars t={t} n={110} seed={seed} maxY={1500} />
        <Glow id={`${k}g`} cx={W / 2} cy={1000} r={700} color="#7a5ad0" o={0.35} />
        <rect x={0} y={1600} width={W} height={H - 1600} fill="#1e1438" opacity={0.85} />
      </g>
    );
  }
};

// ---------------------------------------------------------------- props
const Flame: React.FC<{ t: number; i?: number; s?: number }> = ({ t, i = 0, s = 1 }) => {
  const f = 1 + Math.sin(t * 12 + i * 2.1) * 0.08;
  return (
    <g transform={`scale(${s}) scale(${f} ${1 / f})`}>
      <circle cx={0} cy={-26} r={40} fill="#ffcf5a" opacity={0.25} />
      <path d="M0 -60 Q16 -30 10 -12 Q0 0 -10 -12 Q-16 -30 0 -60 Z" fill="#ffb02e" />
      <path d="M0 -44 Q8 -26 5 -14 Q0 -6 -5 -14 Q-8 -26 0 -44 Z" fill="#fff3b0" />
    </g>
  );
};

export const MiniDiya: React.FC<{ x: number; y: number; t: number; i?: number; s?: number }> = ({ x, y, t, i = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 -10 Q0 40 40 -10 Z" fill="#b8501e" stroke={INK} strokeWidth={3} />
    <path d="M-40 -10 Q0 4 40 -10" stroke="#e8823a" strokeWidth={4} fill="none" />
    <g transform="translate(0 -10)"><Flame t={t} i={i} s={0.7} /></g>
  </g>
);

const Coin: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 22, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.2, Math.abs(Math.cos(rot)))} 1)`}>
    <circle r={r} fill={GOLD} stroke="#a86a0a" strokeWidth={3} />
    <circle r={r * 0.62} fill="none" stroke="#ffe08a" strokeWidth={3} />
  </g>
);

export const Garland: React.FC<{ y: number; t: number }> = ({ y, t }) => (
  <g>
    {Array.from({ length: 30 }, (_, i) => {
      const x = (i + 0.5) * (W / 30);
      const yy = y + Math.sin((x / W) * Math.PI * 2) * 22 + Math.sin(t * 2 + i) * 2;
      return <circle key={i} cx={x} cy={yy} r={22} fill={i % 3 === 0 ? '#ff9f1a' : '#ffc21a'} stroke="#c56a0a" strokeWidth={3} />;
    })}
    {Array.from({ length: 30 }, (_, i) => <circle key={`c${i}`} cx={(i + 0.5) * (W / 30)} cy={y + Math.sin((((i + 0.5) * (W / 30)) / W) * Math.PI * 2) * 22} r={6} fill="#e26a0a" />)}
  </g>
);

export type PropProps = { id: PropId; t: number; x?: number; y?: number; s?: number; text?: string; seed?: number };

// where a prop sits when the director gives no position (centre x, y in px; scale)
export const PROP_DEFAULT: Record<PropId, { x: number; y: number; s: number; back?: boolean }> = {
  diya: { x: 540, y: 1520, s: 1.6 },
  diyas: { x: 540, y: 1600, s: 1 },
  'diya-stack': { x: 540, y: 1560, s: 1 },
  scroll: { x: 540, y: 820, s: 1 },
  coins: { x: 540, y: 1620, s: 1 },
  'coin-rain': { x: 540, y: 0, s: 1 },
  kalash: { x: 540, y: 1560, s: 1.2 },
  lotus: { x: 540, y: 1560, s: 1.6 },
  'lotus-pond': { x: 540, y: 1640, s: 1 },
  rain: { x: 540, y: 560, s: 1 },
  question: { x: 540, y: 400, s: 1 },
  mandar: { x: 540, y: 1300, s: 1, back: true },
  moon: { x: 860, y: 330, s: 1, back: true },
  sun: { x: 820, y: 380, s: 1, back: true },
  garland: { x: 540, y: 150, s: 1 },
  marigold: { x: 540, y: 1780, s: 1 },
  house: { x: 540, y: 1480, s: 1, back: true },
  chowki: { x: 540, y: 1460, s: 1, back: true },
  rangoli: { x: 540, y: 1720, s: 1 },
  numbers: { x: 540, y: 820, s: 1 },
  chakra: { x: 540, y: 700, s: 1.6 },
  conch: { x: 540, y: 820, s: 2 },
  book: { x: 540, y: 900, s: 2.2 },
  om: { x: 540, y: 700, s: 1 },
  heart: { x: 540, y: 600, s: 1 },
  sparkles: { x: 540, y: 900, s: 1 },
  tree: { x: 880, y: 1560, s: 1.2, back: true },
  cow: { x: 760, y: 1560, s: 1 },
  crown: { x: 540, y: 820, s: 2.4 },
  trishul: { x: 540, y: 1300, s: 1.6 },
  flute: { x: 540, y: 820, s: 1.6 },
};

export const Prop: React.FC<PropProps> = ({ id, t, x, y, s, text = '', seed = 1 }) => {
  const d = PROP_DEFAULT[id] || PROP_DEFAULT.diya;
  const X = x ?? d.x, Y = y ?? d.y, S = s ?? d.s;
  const at = (node: React.ReactNode) => <g transform={`translate(${X} ${Y}) scale(${S})`}>{node}</g>;
  switch (id) {
    case 'diya': return at(<MiniDiya x={0} y={0} t={t} s={1.4} />);
    case 'diyas': return at(<g>{Array.from({ length: 6 }, (_, i) => <MiniDiya key={i} x={-450 + i * 180} y={(i % 2) * 20} t={t} i={i} s={1} />)}</g>);
    case 'diya-stack': return at(
      <g>
        {[7, 6, 5, 4].map((n, row) => Array.from({ length: n }, (_, i) => <MiniDiya key={`${row}-${i}`} x={(i - (n - 1) / 2) * 110} y={-row * 62} t={t} i={i + row * 7} s={0.85} />))}
      </g>,
    );
    case 'scroll': {
      const open = Math.min(1, t / 0.6);
      const w = 300 * open + 40;
      return at(
        <g>
          <rect x={-w} y={-160} width={w * 2} height={320} fill="#f8ecc8" stroke={INK} strokeWidth={4} />
          <rect x={-w + 24} y={-130} width={w * 2 - 48} height={260} fill="none" stroke="#c89a4a" strokeWidth={3} strokeDasharray="10 8" />
          <rect x={-w - 40} y={-190} width={44} height={380} rx={20} fill="#8a3a1a" stroke={INK} strokeWidth={4} />
          <rect x={w - 4} y={-190} width={44} height={380} rx={20} fill="#8a3a1a" stroke={INK} strokeWidth={4} />
          {open > 0.85 && text ? <text x={0} y={30} textAnchor="middle" fontSize={92} fontWeight={800} fill="#8a1c2a" style={{ fontFamily: 'var(--ex-font)' }}>{text}</text> : null}
        </g>,
      );
    }
    case 'coins': return at(<g>{Array.from({ length: 16 }, (_, i) => <Coin key={i} x={(rnd(seed, i) - 0.5) * 760} y={(rnd(seed + 1, i) - 0.5) * 90} r={18 + rnd(seed + 2, i) * 8} rot={0.3 + rnd(seed, i)} />)}</g>);
    case 'coin-rain': return (
      <g>
        {Array.from({ length: 26 }, (_, i) => {
          const sp = 380 + rnd(seed, i) * 340;
          const yy = ((rnd(seed + 1, i) * H + t * sp) % (H + 200)) - 100;
          return <Coin key={i} x={60 + rnd(seed + 2, i) * 960} y={yy} r={20 + rnd(seed + 3, i) * 10} rot={t * 4 + i} />;
        })}
      </g>
    );
    case 'kalash': return at(
      <g>
        <path d="M-120 -40 Q-150 120 0 140 Q150 120 120 -40 Q60 -80 0 -80 Q-60 -80 -120 -40 Z" fill="#c8541e" stroke={INK} strokeWidth={4} />
        <rect x={-80} y={-110} width={160} height={40} rx={14} fill="#b0441a" stroke={INK} strokeWidth={4} />
        <path d="M-100 30 Q0 60 100 30" stroke={GOLD} strokeWidth={10} fill="none" />
        {Array.from({ length: 9 }, (_, i) => <Coin key={i} x={-70 + (i % 5) * 35 + (i > 4 ? 17 : 0)} y={-120 - (i > 4 ? 26 : 0)} r={20} />)}
      </g>,
    );
    case 'lotus': return at(<Lotus x={0} y={0} s={1.4} open={0.8 + Math.sin(t * 2) * 0.1} />);
    case 'lotus-pond': return at(
      <g>
        {[-360, -120, 160, 380].map((dx, i) => (
          <g key={i} transform={`translate(${dx} ${(i % 2) * 40 + Math.sin(t * 1.5 + i) * 6})`}>
            <ellipse rx={90} ry={22} fill="#3f9c5a" stroke={INK} strokeWidth={3} />
            <Lotus x={0} y={-6} s={0.8} />
          </g>
        ))}
      </g>,
    );
    case 'rain': return at(
      <g>
        {[[-220, 60], [-80, -20], [80, -20], [220, 60]].map(([dx, dy], i) => (
          <g key={i} transform={`translate(${dx} ${dy + Math.sin(t * 2 + i) * 6})`}>
            <circle r={62} fill="#3a4f9a" stroke="#c6d4ff" strokeWidth={5} />
            <path d="M-30 4 Q-34 -22 -8 -24 Q2 -40 20 -28 Q38 -28 34 -4 Z" fill="#e6ecff" />
            {[-18, 0, 18].map((rx) => <path key={rx} d={`M${rx} 16 l-6 16`} stroke="#9fc0ff" strokeWidth={4} strokeLinecap="round" />)}
          </g>
        ))}
      </g>,
    );
    case 'question': {
      const p = Math.min(1, t / 0.4);
      return at(<text x={0} y={0} textAnchor="middle" fontSize={130 * (0.6 + 0.4 * p)} fontWeight={800} fill="#ffc94a" opacity={p} style={{ fontFamily: 'var(--ex-font)' }}>?</text>);
    }
    case 'mandar': return at(
      <g>
        <path d="M-220 300 L-40 -420 Q0 -470 40 -420 L220 300 Z" fill="#5a4a7a" stroke={INK} strokeWidth={4} />
        <path d="M-40 -420 Q0 -470 40 -420 L20 -360 L-20 -360 Z" fill="#f4f4ff" />
        {[-260, -120, 20, 160].map((yy, i) => {
          const off = Math.sin(t * 3) * 20;
          return <path key={i} d={`M-560 ${yy + 40} Q0 ${yy - 40 + off} 560 ${yy + 40}`} stroke="#2f8a64" strokeWidth={40} fill="none" strokeLinecap="round" />;
        })}
      </g>,
    );
    case 'moon': return at(
      <g>
        <circle r={110} fill="#fff6d8" opacity={0.15} />
        <circle r={58} fill="#f6ecd0" />
        <circle cx={-16} cy={-10} r={10} fill="#e4d8b4" /><circle cx={18} cy={14} r={7} fill="#e4d8b4" />
      </g>,
    );
    case 'sun': return at(
      <g>
        <g transform={`rotate(${t * 20})`}>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-8} y={-150} width={16} height={50} rx={8} fill="#ffc94a" transform={`rotate(${i * 30})`} />)}</g>
        <circle r={90} fill="#ffd45a" stroke="#f0a020" strokeWidth={6} />
      </g>,
    );
    case 'garland': return <Garland y={Y} t={t} />;
    case 'marigold': return (
      <g style={{ filter: 'blur(6px)' }}>
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={i * 180} cy={Y + (i % 2) * 30} r={70} fill={i % 2 ? '#ffb21a' : '#ff9a10'} opacity={0.9} />)}
      </g>
    );
    case 'house': return at(
      <g>
        <rect x={-200} y={-260} width={400} height={260} fill="#5a3a6a" stroke={INK} strokeWidth={4} />
        <path d="M-250 -250 L0 -420 L250 -250 Z" fill="#8a2a3a" stroke={INK} strokeWidth={4} />
        <rect x={-50} y={-170} width={100} height={170} rx={10} fill="#ffcf5a" />
        <circle cx={0} cy={-90} r={160} fill="#ffcf5a" opacity={0.15} />
        <MiniDiya x={-140} y={0} t={t} s={0.8} />
        <MiniDiya x={140} y={0} t={t} i={3} s={0.8} />
      </g>,
    );
    case 'chowki': return at(
      <g>
        <rect x={-420} y={-30} width={840} height={60} fill="#c0262f" stroke={INK} strokeWidth={4} />
        <rect x={-420} y={-30} width={840} height={14} fill={GOLD} />
        <rect x={-390} y={30} width={40} height={140} fill="#7a3a1a" stroke={INK} strokeWidth={3} />
        <rect x={350} y={30} width={40} height={140} fill="#7a3a1a" stroke={INK} strokeWidth={3} />
      </g>,
    );
    case 'rangoli': return at(
      <g transform="scale(1 0.42)">
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0 Q-40 -90 0 -170 Q40 -90 0 0 Z" fill={['#e8453c', '#ffc21a', '#2f9e5b', '#2f7fd0'][i % 4]} transform={`rotate(${i * 30 + t * 10})`} />)}
        <circle r={40} fill="#ffffff" />
      </g>,
    );
    case 'numbers': return at(
      <g>
        {[1, 2, 3].map((n, i) => {
          const p = Math.max(0, Math.min(1, (t - i * 0.35) / 0.3));
          return (
            <g key={n} transform={`translate(${(i - 1) * 170} ${-i * 40}) scale(${p})`}>
              <circle r={52} fill={GOLD} stroke={INK} strokeWidth={4} />
              <text y={22} textAnchor="middle" fontSize={64} fontWeight={800} fill={INK} style={{ fontFamily: 'var(--ex-font)' }}>{n}</text>
            </g>
          );
        })}
      </g>,
    );
    case 'chakra': return at(
      <g transform={`rotate(${t * 180})`}>
        <circle r={110} fill="#ffd36b" opacity={0.25} />
        <circle r={80} fill={GOLD} stroke={INK} strokeWidth={4} />
        <circle r={50} fill="#fff1c2" stroke="#c4840f" strokeWidth={4} />
        {Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 -80 L12 -104 L-12 -104 Z" fill={GOLD} stroke={INK} strokeWidth={2} transform={`rotate(${i * 22.5})`} />)}
        <circle r={14} fill="#d0263c" />
      </g>,
    );
    case 'conch': return at(
      <g>
        <path d="M-60 -20 Q0 -120 70 -40 Q90 30 20 80 Q-50 74 -60 -20 Z" fill="#fbf7ee" stroke={INK} strokeWidth={4} />
        <path d="M-30 -10 Q10 -60 46 -24" fill="none" stroke="#e5c9a8" strokeWidth={5} />
      </g>,
    );
    case 'book': return at(
      <g>
        <path d="M0 -60 Q-60 -80 -110 -60 L-110 60 Q-60 40 0 60 Z" fill="#fff6e0" stroke={INK} strokeWidth={4} />
        <path d="M0 -60 Q60 -80 110 -60 L110 60 Q60 40 0 60 Z" fill="#fff6e0" stroke={INK} strokeWidth={4} />
        {[-30, -10, 10, 30].map((yy) => <g key={yy}><path d={`M-90 ${yy} L-20 ${yy}`} stroke="#c89a4a" strokeWidth={4} /><path d={`M20 ${yy} L90 ${yy}`} stroke="#c89a4a" strokeWidth={4} /></g>)}
        <circle r={130} fill="#ffe08a" opacity={0.15 + 0.1 * Math.sin(t * 3)} />
      </g>,
    );
    case 'om': return at(
      <g>
        <circle r={140} fill="#ffd36b" opacity={0.18 + 0.08 * Math.sin(t * 2)} />
        <text y={60} textAnchor="middle" fontSize={200} fontWeight={800} fill="#ffc94a" style={{ fontFamily: 'var(--ex-font)' }}>ॐ</text>
      </g>,
    );
    case 'heart': return at(<path transform={`scale(${1 + Math.sin(t * 6) * 0.06})`} d="M0 60 C-120 -20 -80 -120 0 -60 C80 -120 120 -20 0 60 Z" fill="#e8453c" stroke={INK} strokeWidth={4} />);
    case 'sparkles': return (
      <g>
        {Array.from({ length: 22 }, (_, i) => {
          const sx = rnd(seed, i) * W, sy = 300 + rnd(seed + 1, i) * 1300;
          const k = Math.abs(Math.sin(t * 2.5 + i * 1.7));
          return <path key={i} d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z" fill="#fff2b0" opacity={k} transform={`translate(${sx} ${sy}) scale(${0.6 + k})`} />;
        })}
      </g>
    );
    case 'tree': return at(<Tree x={0} y={0} s={1} c="#2f7a46" c2="#4a9a5a" />);
    case 'cow': return at(
      <g>
        <rect x={-130} y={-150} width={240} height={110} rx={50} fill="#f6f1e6" stroke={INK} strokeWidth={4} />
        <ellipse cx={-30} cy={-110} rx={40} ry={24} fill="#c89a6a" />
        {[-110, -60, 40, 90].map((lx) => <rect key={lx} x={lx} y={-60} width={20} height={60} fill="#f6f1e6" stroke={INK} strokeWidth={3} />)}
        <ellipse cx={140} cy={-160} rx={44} ry={36} fill="#f6f1e6" stroke={INK} strokeWidth={4} />
        <path d="M120 -192 l-14 -24 M160 -192 l14 -24" stroke="#c89a4a" strokeWidth={8} strokeLinecap="round" />
        <circle cx={150} cy={-166} r={5} fill={INK} />
        <path d="M-130 -120 q-30 20 -20 60" stroke={INK} strokeWidth={4} fill="none" />
      </g>,
    );
    case 'crown': return at(
      <g transform="translate(-200 -70)">
        <path d="M146 128 L150 78 Q172 66 182 42 L200 6 L218 42 Q228 66 250 78 L254 128 Z" fill={GOLD} stroke={INK} strokeWidth={3.5} />
        <rect x={142} y={112} width={116} height={20} rx={6} fill={GOLD} stroke={INK} strokeWidth={3.5} />
        <circle cx={200} cy={88} r={12} fill="#d0263c" stroke={INK} strokeWidth={3} />
      </g>,
    );
    case 'trishul': return at(
      <g>
        <rect x={-8} y={-300} width={16} height={560} rx={6} fill="#c9cfd8" stroke={INK} strokeWidth={3} />
        <path d="M-60 -360 Q-62 -270 0 -260 Q62 -270 60 -360 Q44 -300 0 -300 Q-44 -300 -60 -360 Z" fill="#dfe4ec" stroke={INK} strokeWidth={3} />
        <path d="M0 -400 L14 -300 L-14 -300 Z" fill="#dfe4ec" stroke={INK} strokeWidth={3} />
      </g>,
    );
    case 'flute': return at(
      <g transform="rotate(-20)">
        <rect x={-220} y={-14} width={440} height={28} rx={14} fill="#c68a3c" stroke={INK} strokeWidth={4} />
        {[-140, -100, -60, -20, 20].map((fx) => <circle key={fx} cx={fx} cy={0} r={5} fill={INK} />)}
        <path d="M160 -14 L160 14 M190 -14 L190 14" stroke={GOLD} strokeWidth={6} />
        <path d="M180 14 q10 60 -20 90" stroke="#d0263c" strokeWidth={6} fill="none" />
      </g>,
    );
    default: return null;
  }
};
