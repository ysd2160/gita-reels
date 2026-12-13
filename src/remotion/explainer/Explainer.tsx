// The "explainer" reel: flat vector mythology scenes (characters + background + props), a short keyword caption at the top,
// one scene per narration beat, soft camera moves and crossfade / divine-flash transitions.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Character, CharId, Mood, Pose, Sheshnag } from './characters';
import { Background, BgId, H, Prop, PROP_DEFAULT, PropId, W } from './scenery';

export type Enter = 'fade' | 'pop' | 'rise' | 'left' | 'right' | 'descend' | 'none';
export type Size = 'xl' | 'l' | 'm' | 's' | 'xs';
export type ExChar = { id: CharId; pose?: Pose; mood?: Mood; x?: number; y?: number; size?: Size; enter?: Enter; flip?: boolean; toX?: number; toY?: number };
export type ExProp = { id: PropId; x?: number; y?: number; s?: number; text?: string };
export type Fx = 'none' | 'glow' | 'rays' | 'flash' | 'sparkle';
export type Cam = 'push' | 'pull' | 'left' | 'right' | 'still';
export type ExScene = { start: number; end: number; bg: BgId; chars: ExChar[]; props: ExProp[]; caption: string; title?: string; fx?: Fx; cam?: Cam; line?: number };
export type ExplainerData = { scenes: ExScene[]; subtitles?: boolean; font?: string };

const SIZE_PX: Record<Size, number> = { xl: 1240, l: 1000, m: 780, s: 540, xs: 330 };
const LIGHT_BG: BgId[] = ['divine', 'heaven', 'day', 'mountain'];
const FADE = 0.32; // crossfade between scenes (s)
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p), 3);
const back = (p: number) => { const c = 1.7; const x = clamp(p) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };

/** automatic x positions + sizes when the director gave none */
function layout(chars: ExChar[]): { x: number; size: Size }[] {
  const n = chars.length;
  const xs = n === 1 ? [0.5] : n === 2 ? [0.3, 0.7] : n === 3 ? [0.2, 0.5, 0.8] : chars.map((_, i) => (i + 0.5) / n);
  const auto: Size = n === 1 ? 'l' : n === 2 ? 'm' : n === 3 ? 's' : 'xs';
  return chars.map((c, i) => ({ x: c.x ?? xs[i], size: c.size || auto }));
}

const CharLayer: React.FC<{ c: ExChar; i: number; x: number; size: Size; t: number; dur: number }> = ({ c, i, x, size, t, dur }) => {
  const delay = 0.08 + i * 0.16;
  const enter = c.enter || 'fade';
  const p = enter === 'none' ? 1 : clamp((t - delay) / 0.55);
  const ground = c.y ?? (size === 'xl' ? 1.02 : size === 'xs' ? 0.86 : 0.86);
  const h = SIZE_PX[size];
  const move = c.toX != null || c.toY != null ? ease((t - delay) / Math.max(0.6, dur - delay - 0.2)) : 0;
  let px = x * W, py = ground * H, sc = 1, op = 1;
  if (c.toX != null) px += (c.toX - x) * W * move;
  if (c.toY != null) py += (c.toY - ground) * H * move;
  if (enter === 'fade') { op = ease(p); sc = 0.96 + 0.04 * ease(p); }
  if (enter === 'pop') { sc = back(p); op = clamp(p * 3); }
  if (enter === 'rise') { py += (1 - ease(p)) * 260; op = clamp(p * 2); }
  if (enter === 'left') { px -= (1 - ease(p)) * 700; }
  if (enter === 'right') { px += (1 - ease(p)) * 700; }
  if (enter === 'descend') { py -= (1 - ease(p)) * 900; sc = 0.7 + 0.3 * ease(p); op = clamp(p * 2); }
  if (c.id === 'vishnu' && c.pose === 'recline') {
    const w = size === 'xl' ? 1250 : size === 'l' ? 1050 : size === 'm' ? 850 : 600;
    const s = (w / 1000) * sc;
    return <g opacity={op} transform={`translate(${px} ${py}) scale(${c.flip ? -s : s} ${s}) translate(-540 -600)`}><Sheshnag t={t} awake={c.mood && c.mood !== 'sleep' && c.mood !== 'calm'} /></g>;
  }
  const s = (h / 860) * sc;
  return (
    <g opacity={op} transform={`translate(${px} ${py}) scale(${c.flip ? -s : s} ${s}) translate(-200 -845)`}>
      <ellipse cx={200} cy={842} rx={130} ry={18} fill="#000" opacity={0.22} />
      <Character id={c.id} pose={c.pose} mood={c.mood} t={t} seed={i + 1} />
    </g>
  );
};

const SceneView: React.FC<{ s: ExScene; t: number; seed: number }> = ({ s, t, seed }) => {
  const dur = Math.max(0.5, s.end - s.start);
  const k = clamp(t / (dur + FADE));
  const cam = s.cam || 'push';
  const z = cam === 'push' ? 1 + 0.07 * k : cam === 'pull' ? 1.07 - 0.07 * k : cam === 'still' ? 1 : 1.06;
  const pan = cam === 'left' ? 40 - 80 * k : cam === 'right' ? -40 + 80 * k : 0;
  const pos = layout(s.chars);
  const props = s.props || [];
  const backProps = props.filter((p) => PROP_DEFAULT[p.id]?.back);
  const frontProps = props.filter((p) => !PROP_DEFAULT[p.id]?.back);
  const scroll = props.find((p) => p.id === 'scroll');
  const P = (p: ExProp, i: number) => {
    const appear = clamp((t - 0.2 - i * 0.18) / 0.4);
    return (
      <g key={`${p.id}${i}`} opacity={appear}>
        <Prop id={p.id} t={Math.max(0, t - 0.2 - i * 0.18)} x={p.x != null ? p.x * W : undefined} y={p.y != null ? p.y * H : undefined} s={p.s} text={p.id === 'scroll' ? p.text || s.title || '' : p.text} seed={seed + i} />
      </g>
    );
  };
  return (
    <g transform={`translate(${W / 2 + pan} ${H * 0.55}) scale(${z}) translate(${-W / 2} ${-H * 0.55})`}>
      <Background id={s.bg} t={t + seed} seed={seed} />
      {s.fx === 'rays' ? (
        <g opacity={0.85} transform={`rotate(${t * 8} ${W / 2} ${H * 0.5})`}>
          {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${W / 2} ${H * 0.5} L${W / 2 - 70} -1500 L${W / 2 + 70} -1500 Z`} fill="#ffe3a0" opacity={0.14} transform={`rotate(${i * 18} ${W / 2} ${H * 0.5})`} />)}
        </g>
      ) : null}
      {s.fx === 'glow' || s.fx === 'rays' ? (
        <>
          <defs><radialGradient id={`fxg${seed}`}><stop offset="0" stopColor="#fff0c0" stopOpacity={0.55} /><stop offset="1" stopColor="#fff0c0" stopOpacity={0} /></radialGradient></defs>
          <circle cx={W / 2} cy={H * 0.5} r={560 + Math.sin(t * 2) * 20} fill={`url(#fxg${seed})`} />
        </>
      ) : null}
      {backProps.map((p, i) => P(p, i))}
      {s.chars.map((c, i) => <CharLayer key={`${c.id}${i}`} c={c} i={i} x={pos[i].x} size={pos[i].size} t={t} dur={dur} />)}
      {frontProps.map((p, i) => P(p, i + backProps.length))}
      {s.fx === 'sparkle' ? <Prop id="sparkles" t={t} seed={seed} /> : null}
      {s.title && !scroll ? <Title text={s.title} t={t} light={LIGHT_BG.includes(s.bg)} /> : null}
    </g>
  );
};

const Title: React.FC<{ text: string; t: number; light: boolean }> = ({ text, t, light }) => {
  const p = back(clamp((t - 0.25) / 0.5));
  return (
    <g transform={`translate(${W / 2} ${H * 0.47}) scale(${Math.max(0.01, p)})`}>
      <text textAnchor="middle" y={40} fontSize={text.length > 10 ? 96 : 124} fontWeight={800} fill={light ? '#7a1c2a' : '#ffd36b'} stroke={light ? '#fff6e0' : '#3a1020'} strokeWidth={10} paintOrder="stroke" style={{ fontFamily: 'var(--ex-font)' }}>{text}</text>
    </g>
  );
};

const Caption: React.FC<{ text: string; t: number; dur: number; light: boolean }> = ({ text, t, dur, light }) => {
  if (!text) return null;
  const inP = ease((t - 0.1) / 0.35);
  const outP = 1 - ease((t - dur + 0.05) / 0.25);
  const o = Math.min(inP, outP);
  return (
    <div style={{ position: 'absolute', top: '10.2%', left: '6%', right: '6%', textAlign: 'center', opacity: o, transform: `translateY(${(1 - inP) * 14}px)` }}>
      <span style={{ fontFamily: 'var(--ex-font)', fontWeight: 700, fontSize: text.length > 18 ? 54 : 64, lineHeight: 1.25, color: light ? '#4a2032' : '#f8ecd4', textShadow: light ? '0 2px 14px rgba(255,255,255,.7)' : '0 3px 18px rgba(0,0,0,.55), 0 0 2px rgba(0,0,0,.6)' }}>{text}</span>
    </div>
  );
};

export type SubLine = { start: number; end: number; words: { text: string; start: number; end: number }[] };
const Subtitles: React.FC<{ lines: SubLine[]; time: number }> = ({ lines, time }) => {
  const l = lines.find((x) => time >= x.start && time < x.end + 0.15);
  if (!l) return null;
  return (
    <div style={{ position: 'absolute', bottom: '13%', left: '7%', right: '7%', textAlign: 'center' }}>
      <span style={{ fontFamily: 'var(--ex-font)', fontWeight: 700, fontSize: 50, lineHeight: 1.3, color: '#fff', background: 'rgba(20,10,30,.55)', padding: '8px 22px', borderRadius: 18, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>
        {l.words.map((w, i) => <span key={i} style={{ color: time >= w.start ? '#ffd36b' : '#fff' }}>{w.text} </span>)}
      </span>
    </div>
  );
};

export const Explainer: React.FC<{ data: ExplainerData; lines?: SubLine[]; seed?: number; font: string }> = ({ data, lines = [], seed = 1, font }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const scenes = data.scenes || [];
  const live = scenes.map((s, i) => ({ s, i })).filter(({ s, i }) => time >= s.start - (i === 0 ? 1 : FADE) && time < s.end + FADE);
  const cur = scenes.findIndex((s) => time >= s.start && time < s.end);
  const active = cur >= 0 ? scenes[cur] : scenes[scenes.length - 1];
  const flashIn = active && active.fx === 'flash' ? 1 - ease((time - active.start) / 0.6) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#140f30', ['--ex-font' as string]: font }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
        {live.map(({ s, i }) => {
          const t = time - s.start;
          const fadeIn = i === 0 ? 1 : ease((time - s.start + FADE) / (2 * FADE) + 0.5);
          return (
            <g key={i} opacity={i === 0 ? 1 : fadeIn}>
              <SceneView s={s} t={Math.max(0, t)} seed={seed + i * 7} />
            </g>
          );
        })}
        {flashIn > 0 ? <rect width={W} height={H} fill="#fff8e6" opacity={flashIn * 0.9} /> : null}
        <defs>
          <radialGradient id="exvig" cx="50%" cy="50%" r="75%">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.45} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#exvig)" />
      </svg>
      {active ? <Caption key={cur} text={active.caption} t={time - active.start} dur={active.end - active.start} light={LIGHT_BG.includes(active.bg)} /> : null}
      {data.subtitles ? <Subtitles lines={lines} time={time} /> : null}
    </AbsoluteFill>
  );
};
