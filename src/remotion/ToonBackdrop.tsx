import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

// Built-in cartoon BACKGROUNDS drawn in code: no image AI, no limits, no internet. Used when every image provider is out of quota
// (or always, with CARTOON_BACKGROUNDS=vector in .env). The pipeline picks kind + mood from the scene prompt (see pickBackdrop in cartoon.js).
export type Backdrop = { kind: string; mood: string; seed: number };
export const BACKDROP_KINDS = ['temple', 'palace', 'river', 'mountain', 'forest', 'village'];

type Pal = { sky: [string, string]; sun: string; far: string; near: string; ground: string; grass: string; line: string; cloud: string };
const PAL: Record<string, Pal> = {
  day: { sky: ['#5fc0ff', '#dff4ff'], sun: '#fff3a0', far: '#4fae6c', near: '#3a9a56', ground: '#6dbb5a', grass: '#4d9f3f', line: '#24464a', cloud: '#ffffff' },
  dawn: { sky: ['#ff9468', '#ffe7a8'], sun: '#fff0b8', far: '#e0955f', near: '#c97a48', ground: '#b98a4f', grass: '#a2733c', line: '#5a2f20', cloud: '#fff2e0' },
  dusk: { sky: ['#6a3aa8', '#ff8f5e'], sun: '#ffd27a', far: '#7a4a8a', near: '#5a3270', ground: '#4a3068', grass: '#3d2759', line: '#1e1038', cloud: '#ffc9a8' },
  night: { sky: ['#0e174a', '#3d3280'], sun: '#fff6d0', far: '#243a78', near: '#1a2b62', ground: '#1d2f66', grass: '#162552', line: '#0a1033', cloud: '#5a5aa8' },
};

const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Cloud: React.FC<{ x: number; y: number; s: number; c: string; frame: number; speed: number }> = ({ x, y, s, c, frame, speed }) => {
  const cx = ((x + frame * speed) % 1600) - 260;
  return (
    <g transform={`translate(${cx} ${y}) scale(${s})`} fill={c} opacity={0.95}>
      <ellipse cx="0" cy="0" rx="90" ry="38" /><circle cx="-40" cy="-22" r="42" /><circle cx="22" cy="-34" r="52" /><circle cx="70" cy="-8" r="34" />
    </g>
  );
};

const Tree: React.FC<{ x: number; y: number; s: number; tone: number; P: Pal }> = ({ x, y, s, tone, P }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={P.line} strokeWidth={5} strokeLinejoin="round">
    <rect x="-16" y="-150" width="32" height="150" rx="10" fill="#8b5a2b" />
    <circle cx="0" cy="-200" r="95" fill={tone ? P.near : P.far} /><circle cx="-70" cy="-150" r="64" fill={tone ? P.far : P.near} /><circle cx="72" cy="-156" r="66" fill={tone ? P.far : P.near} />
  </g>
);

const Temple: React.FC<{ x: number; y: number; s: number; frame: number; P: Pal }> = ({ x, y, s, frame, P }) => {
  const wave = Math.sin(frame / 6) * 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={P.line} strokeWidth={6} strokeLinejoin="round">
      <rect x="-250" y="-70" width="500" height="70" rx="8" fill="#e9d3a8" />
      <rect x="-190" y="-230" width="380" height="165" fill="#f6e7c8" />
      <path d="M-120 -230 C-130 -420 -70 -560 0 -640 C70 -560 130 -420 120 -230 Z" fill="#f8ebd0" />
      {[-300, -370, -440, -510].map((yy, i) => <path key={i} d={`M${-112 + i * 10} ${yy} Q0 ${yy + 22} ${112 - i * 10} ${yy}`} fill="none" stroke="#c9733a" strokeWidth={7} />)}
      <circle cx="0" cy="-662" r="26" fill="#ffc83d" /><rect x="-4" y="-770" width="8" height="110" fill="#5a3a2a" stroke="none" />
      <path d={`M4 -770 L${96 + wave} -742 L4 -712 Z`} fill="#ff6a2b" />
      <path d="M-55 -65 L-55 -150 Q0 -200 55 -150 L55 -65 Z" fill="#5a2a1a" />
      <circle cx="-150" cy="-140" r="22" fill="#ffc83d" /><circle cx="150" cy="-140" r="22" fill="#ffc83d" />
      <path d="M-220 -230 L-150 -330 L-80 -230 Z" fill="#e0b070" /><path d="M80 -230 L150 -330 L220 -230 Z" fill="#e0b070" />
    </g>
  );
};

const Palace: React.FC<{ x: number; y: number; s: number; frame: number; P: Pal }> = ({ x, y, s, frame, P }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={P.line} strokeWidth={6} strokeLinejoin="round">
    <rect x="-330" y="-60" width="660" height="60" rx="8" fill="#e2c996" />
    <rect x="-300" y="-250" width="600" height="195" fill="#f4e2b8" />
    {[-210, -70, 70, 210].map((xx) => <path key={xx} d={`M${xx - 45} -58 L${xx - 45} -170 Q${xx} -235 ${xx + 45} -170 L${xx + 45} -58 Z`} fill="#8a4a2a" />)}
    <path d="M-120 -250 Q0 -470 120 -250 Z" fill="#ffcf4a" /><rect x="-5" y="-520" width="10" height="70" fill="#5a3a2a" stroke="none" />
    <circle cx="0" cy="-452" r="16" fill="#e8453c" />
    {[-290, 290].map((xx, i) => <g key={xx}><rect x={xx - 36} y="-380" width="72" height="330" fill="#f1d9a6" /><path d={`M${xx - 44} -380 Q${xx} -470 ${xx + 44} -380 Z`} fill="#ffcf4a" /><path d={`M${xx} -470 L${xx + 70 + Math.sin(frame / 6 + i) * 8} -448 L${xx} -424 Z`} fill="#e8453c" stroke="none" /></g>)}
  </g>
);

const Hut: React.FC<{ x: number; y: number; s: number; P: Pal }> = ({ x, y, s, P }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={P.line} strokeWidth={6} strokeLinejoin="round">
    <rect x="-170" y="-190" width="340" height="190" fill="#ecc88e" />
    <path d="M-230 -185 L0 -360 L230 -185 Z" fill="#b8762f" />
    {[-120, -60, 0, 60, 120].map((xx) => <path key={xx} d={`M${xx} -330 L${xx - 12} -190`} stroke="#8d561f" strokeWidth={5} />)}
    <path d="M-45 0 L-45 -120 Q0 -165 45 -120 L45 0 Z" fill="#6a3a1e" />
    <rect x="95" y="-135" width="55" height="55" rx="8" fill="#9fd8ff" />
    {[-210, -150].map((xx) => <rect key={xx} x={xx} y="-80" width="16" height="80" rx="6" fill="#a8672b" />)}
  </g>
);

const Matka: React.FC<{ x: number; y: number; s: number; frame: number; P: Pal }> = ({ x, y, s, frame, P }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame / 14) * 3} 0 -330)`} stroke={P.line} strokeWidth={6} strokeLinejoin="round">
    <rect x="-8" y="-640" width="16" height="320" fill="#6a4020" /><path d="M-8 -640 L-190 -640" stroke="#6a4020" strokeWidth={16} />
    <path d="M-190 -634 L-190 -430" stroke="#8d6a3a" strokeWidth={5} />
    <path d="M-235 -400 Q-262 -300 -190 -258 Q-118 -300 -145 -400 Z" fill="#c4622d" /><rect x="-215" y="-424" width="50" height="30" rx="8" fill="#a84d1f" />
  </g>
);

const River: React.FC<{ frame: number; P: Pal; seed: number }> = ({ frame, P, seed }) => (
  <g>
    <path d="M0 1020 Q270 990 540 1030 T1080 1010 L1080 1290 L0 1290 Z" fill="#3aa0e8" />
    <path d="M0 1100 L1080 1100 L1080 1290 L0 1290 Z" fill="#2f8fd6" opacity={0.7} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const xx = ((i * 230 + frame * (1.4 + (i % 3) * 0.5) + seed * 37) % 1300) - 150; const yy = 1050 + i * 36;
      return <path key={i} d={`M${xx} ${yy} q30 -22 60 0 q30 22 60 0`} fill="none" stroke="#e8f8ff" strokeWidth={7} strokeLinecap="round" opacity={0.85} />;
    })}
    <g transform={`translate(${seed % 2 ? 760 : 250} 1150)`} stroke={P.line} strokeWidth={6} strokeLinejoin="round">
      <path d={`M-90 0 L90 0 L60 44 L-60 44 Z`} fill="#c4772f" transform={`translate(0 ${Math.sin(frame / 12) * 6})`} />
      <path d={`M0 0 L0 -130 L70 -30 Z`} fill="#fff7e0" transform={`translate(0 ${Math.sin(frame / 12) * 6})`} />
    </g>
  </g>
);

export const ToonBackdrop: React.FC<Backdrop> = ({ kind, mood, seed }) => {
  const frame = useCurrentFrame();
  const P = PAL[mood] || PAL.day;
  const flip = seed % 2 ? -1 : 1;
  const sid = `bd${seed}${mood}`;
  const night = mood === 'night';
  const sunX = flip > 0 ? 810 : 270;
  const hx = flip > 0 ? 300 : 780; // where the big landmark stands (the mascot stands on the other side)
  const stars = Array.from({ length: 34 }, (_, i) => ({ x: rnd(i + seed) * 1080, y: rnd(i * 3 + seed) * 760, r: 2 + rnd(i * 7) * 4, ph: rnd(i) * 6 }));
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={sid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.sky[0]} /><stop offset="0.75" stopColor={P.sky[1]} /></linearGradient></defs>
        <rect width="1080" height="1920" fill={`url(#${sid})`} />
        {night ? stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r * (0.7 + 0.3 * Math.sin(frame / 12 + s.ph))} fill="#fff" opacity={0.85} />) : null}
        <circle cx={sunX} cy={mood === 'dusk' ? 640 : 330} r={210} fill={P.sun} opacity={0.22} />
        <circle cx={sunX} cy={mood === 'dusk' ? 640 : 330} r={118 + Math.sin(frame / 20) * 4} fill={P.sun} />
        {night ? <circle cx={sunX + 44} cy={300} r={104} fill={P.sky[0]} opacity={0.9} /> : null}
        {!night ? <><Cloud x={80} y={520} s={1.1} c={P.cloud} frame={frame} speed={0.45} /><Cloud x={620} y={420} s={0.8} c={P.cloud} frame={frame} speed={0.3} /><Cloud x={980} y={700} s={0.9} c={P.cloud} frame={frame} speed={0.55} /></> : <Cloud x={500} y={560} s={0.9} c={P.cloud} frame={frame} speed={0.25} />}
        {kind === 'mountain' ? (
          <g stroke={P.line} strokeWidth={6} strokeLinejoin="round">
            <path d={`M${hx - 520} 1240 L${hx - 120} 640 L${hx + 280} 1240 Z`} fill={P.far} />
            <path d={`M${hx - 360} 1240 L${hx + 80} 520 L${hx + 520} 1240 Z`} fill={P.near} />
            <path d={`M${hx + 80} 520 L${hx - 20} 686 Q${hx + 40} 660 ${hx + 80} 700 Q${hx + 130} 664 ${hx + 176} 690 Z`} fill="#fff" />
          </g>
        ) : null}
        <path d="M0 1140 Q270 990 540 1100 T1080 1050 L1080 1920 L0 1920 Z" fill={P.far} />
        <path d="M0 1210 Q300 1100 620 1190 T1080 1150 L1080 1920 L0 1920 Z" fill={P.near} />
        <rect x="0" y="1240" width="1080" height="680" fill={P.ground} />
        {kind === 'river' ? <River frame={frame} P={P} seed={seed} /> : null}
        {kind === 'temple' ? <Temple x={hx} y={1250} s={1} frame={frame} P={P} /> : null}
        {kind === 'palace' ? <Palace x={hx} y={1250} s={1} frame={frame} P={P} /> : null}
        {kind === 'village' ? <><Hut x={hx} y={1250} s={1.05} P={P} /><Matka x={hx + flip * 330} y={1250} s={1} frame={frame} P={P} /></> : null}
        {kind === 'forest' || kind === 'river' || kind === 'mountain' ? [0, 1, 2, 3].map((i) => <Tree key={i} x={flip > 0 ? 120 + i * 120 : 960 - i * 120} y={1260 + (i % 2) * 20} s={0.6 + (i % 3) * 0.22} tone={i % 2} P={P} />) : null}
        {kind === 'forest' ? [0, 1, 2].map((i) => <Tree key={`b${i}`} x={flip > 0 ? 700 + i * 150 : 380 - i * 150} y={1270} s={0.8 + i * 0.12} tone={(i + 1) % 2} P={P} />) : null}
        {Array.from({ length: 26 }, (_, i) => { const x = rnd(i * 5 + seed) * 1080, y = 1300 + rnd(i * 11 + seed) * 560; return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={9} fill={['#ff7aa8', '#ffe14d', '#ffffff'][i % 3 === 0 ? (i / 3) % 3 | 0 : 0]} /> : <path key={i} d={`M${x - 14} ${y} L${x} ${y - 30} L${x + 14} ${y} Z`} fill={P.grass} />; })}
      </svg>
    </AbsoluteFill>
  );
};
