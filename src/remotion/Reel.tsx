import React, { useMemo } from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, random, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { Background } from './Background';
import { devanagari, poppins, serif } from './fonts';
import { TEMPLATES, Palette } from './templates';

// THE ONE TEMPLATE ("explainer"): full-screen flat vector storybook pictures with a gentle camera push and soft cross-fades, plus
//  - a small breadcrumb tag (top left), a gold TITLE and a white sub-title for every section (top centre)
//  - falling petals
//  - ONE caption in a dark rounded box at the bottom: the spoken sentence, key words in gold
// No hook text, CTA card, shlok card, progress bar or grain. No hook text, no CTA card, no shlok card, no progress bar, no grain, no dust.

export type Word = { text: string; emph: boolean; start: number; end: number };
export type Line = { start: number; end: number; words: Word[] };
export type AudioSeg = { url: string; start: number; duration: number; rate: number };
export type Scene = {
  type: 'video' | 'image' | 'none'; url: string; start: number; end: number; trim: number; motion: 'in' | 'out' | 'left' | 'right' | 'up';
  title?: string; sub?: string; tag?: string; // a section starts at this scene: gold title, white sub-title, small tag (kept on screen until the next section)
};
export type Shlok = { sanskrit: string; reference: string; from: number; to: number };
export type Chapter = { at: number; title: string };
export type StyleProps = {
  artStyle?: string;
  templateId: string;
  captionStyle: 'box' | 'word' | 'clean' | 'pop' | 'box' | 'glow' | 'strip';
  shlokStyle: 'card' | 'minimal' | 'band';
  hookStyle: 'big' | 'band';
  transition: 'fade' | 'zoom' | 'slide' | 'flash';
  variant?: Variant;
};
export type Variant = 'classic';
export const VARIANTS_LIST: Variant[] = ['classic'];
/** y values are the CENTRE of the element as a fraction of the canvas height (0..1). Only captions are drawn; the other flags are kept so old saved projects still load. */
export type Layout = {
  hookY: number; capY: number; shlokY: number; ctaY: number;
  hookSize: number; capSize: number; // multipliers (1 = default)
  showHook: boolean; showCaptions: boolean; showShlok: boolean; showCta: boolean; showProgress: boolean; showGrain: boolean; showDust: boolean; showHeadings?: boolean;
  voiceVolume: number;
};
export type ReelProps = {
  format: 'short' | 'long';
  durationSec: number;
  style: StyleProps;
  accent: string; // '' = template default
  textColor: string;
  layout: Layout;
  hook: string; // kept as the video title (never drawn)
  lines: Line[];
  audio: AudioSeg[];
  scenes: Scene[];
  shloks: Shlok[];
  chapters: Chapter[];
  cta: string;
  musicUrl: string | null;
  musicVolume: number;
  musicOn: boolean;
  channel: string;
  seed: number;
};

export const DEFAULT_LAYOUT: Record<'short' | 'long', Layout> = {
  short: { hookY: 0.2, capY: 0.83, shlokY: 0.42, ctaY: 0.82, hookSize: 1, capSize: 1, showHook: false, showCaptions: true, showShlok: false, showCta: false, showProgress: false, showGrain: false, showDust: true, showHeadings: true, voiceVolume: 1 },
  long: { hookY: 0.45, capY: 0.86, shlokY: 0.4, ctaY: 0.5, hookSize: 1, capSize: 1, showHook: false, showCaptions: true, showShlok: false, showCta: false, showProgress: false, showGrain: false, showDust: true, showHeadings: true, voiceVolume: 1 },
};
export const VARIANT_LAYOUT: Record<Variant, Partial<Layout>> = { classic: {} };

const OVERLAP = 9; // frames of cross-fade between scenes

const useDims = () => {
  const { width, height, fps } = useVideoConfig();
  const isLong = width > height;
  return { w: width, h: height, fps, isLong, u: Math.min(width, height) / 1080, fs: isLong ? 0.62 : 1 };
};

const withPalette = (base: Palette, accent: string, text: string): Palette => ({ ...base, accent: accent || base.accent, text: text || base.text });

// ------------------------------------------------------------------ scenes (a slow, smooth camera on every picture)
const SceneLayer: React.FC<{ scene: Scene; transition: StyleProps['transition']; isFirst: boolean; total: number; idx: number }> = ({ scene, transition, isFirst, total, idx }) => {
  const frame = useCurrentFrame();
  const { fps, isLong } = useDims();
  const t = Math.min(1, frame / Math.max(1, total));
  const e = Easing.inOut(Easing.cubic)(t);
  const p = isFirst ? 1 : interpolate(frame, [0, OVERLAP], [0, 1], { extrapolateRight: 'clamp' });
  const ease = 1 - Math.pow(1 - p, 3);
  const isImg = scene.type === 'image';

  // base zoom hides every edge; a gentle push / pull and a slow pan. No wobble, no punch: calm and professional.
  const base = isImg ? 1.04 : 1.04;
  const kb = isImg ? 0.07 : 0.06; // flat cartoon art: a gentle push only
  const pan = isImg ? 10 : 14;
  const dir = scene.motion;
  const scale = base + (dir === 'out' ? kb * (1 - e) : kb * e);
  let tx = 0;
  let ty = 0;
  if (dir === 'left') tx = (1 - 2 * e) * pan;
  if (dir === 'right') tx = (2 * e - 1) * pan;
  if (dir === 'up') ty = (1 - 2 * e) * pan;
  void idx;

  const style: React.CSSProperties = {
    width: '100%', height: '100%', objectFit: 'cover',
    transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
  };
  void transition;
  return (
    <AbsoluteFill style={{ opacity: ease, overflow: 'hidden' }}>
      {scene.type === 'video' ? (
        <OffthreadVideo src={scene.url} muted trimBefore={Math.round(scene.trim * fps)} style={style} />
      ) : scene.type === 'image' ? (
        <Img src={scene.url} style={style} />
      ) : null}
    </AbsoluteFill>
  );
};

const Scenes: React.FC<{ scenes: Scene[]; transition: StyleProps['transition'] }> = ({ scenes, transition }) => {
  const { fps } = useDims();
  return (
    <>
      {scenes.map((sc, i) => {
        if (!sc.url) return null;
        const from = Math.max(0, Math.round(sc.start * fps) - (i === 0 ? 0 : OVERLAP));
        const len = Math.round((sc.end - sc.start) * fps) + (i === 0 ? 0 : OVERLAP) + 2;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(2, len)}>
            <SceneLayer scene={sc} transition={transition} isFirst={i === 0} total={len} idx={i} />
          </Sequence>
        );
      })}
    </>
  );
};

// soft shade behind the title (top) and the caption (bottom): the pictures keep their colours everywhere else
const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,8,10,0.42) 0%, rgba(20,8,10,0) 26%, rgba(20,8,10,0) 66%, rgba(20,8,10,0.38) 100%)' }} />
);

// falling flower petals / sparkles (deterministic, so every render looks the same)
const Petals: React.FC<{ seed: number }> = ({ seed }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useDims();
  const items = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({
      x: random(`px-${seed}-${i}`), speed: 0.045 + random(`ps-${seed}-${i}`) * 0.06, phase: random(`pp-${seed}-${i}`), sway: 14 + random(`pw-${seed}-${i}`) * 40,
      size: 9 + random(`pz-${seed}-${i}`) * 14, rot: random(`pr-${seed}-${i}`) * 360, hue: random(`ph-${seed}-${i}`),
    })),
    [seed],
  );
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {items.map((p, i) => {
        const y = ((p.phase + t * p.speed) % 1) * (h + 80) - 40;
        const x = p.x * w + Math.sin(t * 0.9 + p.phase * 9) * p.sway * u;
        const color = p.hue < 0.5 ? '#ff9a2e' : p.hue < 0.8 ? '#ffd34d' : '#fff1c9';
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: p.size * u, height: p.size * u * 0.62, borderRadius: '60% 40% 60% 40%', background: color, opacity: 0.8, transform: `rotate(${p.rot + t * 70}deg)` }} />;
      })}
    </AbsoluteFill>
  );
};

// positions a block by its centre line
const At: React.FC<{ y: number; children: React.ReactNode; pad?: number }> = ({ y, children, pad = 0 }) => {
  const { h } = useDims();
  return <div style={{ position: 'absolute', left: pad, right: pad, top: y * h, transform: 'translateY(-50%)' }}>{children}</div>;
};

// ------------------------------------------------------------------ section heading (gold title + white sub-title) and the small tag
const Headings: React.FC<{ scenes: Scene[]; palette: Palette }> = ({ scenes, palette }) => {
  const frame = useCurrentFrame();
  const { fps, u, fs, isLong } = useDims();
  const t = frame / fps;
  let cur: Scene | null = null;
  for (const sc of scenes) if ((sc.title || sc.tag) && sc.start <= t + 0.001) cur = sc;
  if (!cur) return null;
  const f0 = Math.round(cur.start * fps);
  const k = interpolate(frame - f0, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <>
      {cur.tag ? (
        <div style={{ position: 'absolute', left: 44 * u, top: 48 * u, display: 'flex', alignItems: 'center', gap: 12 * u, opacity: 0.92, fontFamily: `${devanagari}, ${poppins}`, fontWeight: 500, fontSize: 26 * u * fs, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>
          <span style={{ width: 5 * u, height: 30 * u * fs, borderRadius: 3, background: palette.accent }} />
          {cur.tag}
        </div>
      ) : null}
      {cur.title ? (
        <div style={{ position: 'absolute', left: 40 * u, right: 40 * u, top: (isLong ? 70 : 150) * u, textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * -18}px)` }}>
          <div style={{ fontFamily: `${serif}, ${devanagari}`, fontWeight: 800, fontSize: 78 * u * fs, lineHeight: 1.25, color: palette.accent, textShadow: '0 4px 16px rgba(60,20,0,0.85), 0 0 3px rgba(60,20,0,0.9)' }}>{cur.title}</div>
          {cur.sub ? <div style={{ fontFamily: `${devanagari}, ${poppins}`, fontWeight: 700, fontSize: 42 * u * fs, lineHeight: 1.3, color: '#fff', marginTop: 4 * u, textShadow: '0 3px 12px rgba(40,10,0,0.9)' }}>{cur.sub}</div> : null}
        </div>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------ the normal caption: the spoken sentence in a dark rounded box, key words in gold
const Captions: React.FC<{ lines: Line[]; palette: Palette; y: number; size: number }> = ({ lines, palette, y, size }) => {
  const frame = useCurrentFrame();
  const { fps, isLong, u, fs } = useDims();
  const t = frame / fps;
  const per = isLong ? 14 : 9; // words per box

  const chunks = useMemo(() => {
    const out: { words: Word[]; start: number; end: number }[] = [];
    for (const l of lines) {
      const n = Math.max(1, Math.ceil(l.words.length / per));
      const each = Math.ceil(l.words.length / n); // even pieces: no box with one lonely word
      for (let i = 0; i < l.words.length; i += each) {
        const w = l.words.slice(i, i + each);
        const next = l.words[i + each];
        out.push({ words: w, start: w[0].start, end: next ? next.start : l.end });
      }
    }
    return out;
  }, [lines, per]);

  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const f0 = Math.round(chunk.start * fps);
  const k = interpolate(frame - f0, [0, 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <At y={y} pad={isLong ? 220 : 56}>
      <div style={{ display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
        <div style={{ maxWidth: '100%', padding: `${16 * u * fs}px ${30 * u * fs}px`, borderRadius: 24 * u, background: 'rgba(22,10,8,0.8)', border: '1.5px solid rgba(246,197,74,0.35)', boxShadow: '0 8px 28px rgba(0,0,0,0.4)', textAlign: 'center' }}>
          {chunk.words.map((w, i) => (
            <span
              key={i}
              style={{ fontFamily: `${devanagari}, ${poppins}`, fontWeight: 700, fontSize: 46 * u * fs * size, lineHeight: 1.45, color: w.emph ? palette.accent : '#fff', marginRight: i < chunk.words.length - 1 ? 0.28 * 46 * u * fs * size : 0, display: 'inline-block' }}
            >
              {w.text}
            </span>
          ))}
        </div>
      </div>
    </At>
  );
};

// ------------------------------------------------------------------ composition
export const Reel: React.FC<ReelProps> = (props) => {
  const { fps } = useDims();
  const L: Layout = { ...DEFAULT_LAYOUT[props.format === 'long' ? 'long' : 'short'], ...(props.layout || {}) };
  const palette = withPalette(TEMPLATES[props.style.templateId] ?? TEMPLATES.dusk, props.accent, props.textColor);
  const musicVolume = (f: number) => {
    const t = f / fps;
    let d = Infinity;
    for (const a of props.audio) d = Math.min(d, t < a.start ? a.start - t : t > a.start + a.duration ? t - a.start - a.duration : 0);
    const duck = 0.4 + 0.6 * Math.min(1, d / 0.7);
    return props.musicVolume * duck * Math.max(0, Math.min(1, t / 1.2, (props.durationSec - t) / 1.8));
  };
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Background palette={palette} seed={props.seed} />
      <AbsoluteFill>
        <Scenes scenes={props.scenes} transition={props.style.transition} />
      </AbsoluteFill>
      <Shade />
      {L.showDust ? <Petals seed={props.seed} /> : null}
      {props.audio.map((a, i) => (
        <Sequence key={i} from={Math.round(a.start * fps)} durationInFrames={Math.ceil((a.duration + 0.25) * fps)}>
          <Audio src={a.url} playbackRate={a.rate} volume={L.voiceVolume} />
        </Sequence>
      ))}
      {props.musicUrl && props.musicOn !== false ? <Audio src={props.musicUrl} volume={musicVolume} loop /> : null}
      {props.channel ? (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: props.format === 'long' ? 24 : 330, textAlign: 'center', fontFamily: poppins, fontWeight: 600, fontSize: props.format === 'long' ? 22 : 30, letterSpacing: 2, color: '#fff', opacity: 0.55, textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>{props.channel}</div>
      ) : null}
      {L.showHeadings !== false ? <Headings scenes={props.scenes} palette={palette} /> : null}
      {L.showCaptions ? <Captions lines={props.lines} palette={palette} y={L.capY} size={L.capSize} /> : null}
    </AbsoluteFill>
  );
};
