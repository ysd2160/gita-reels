import React, { useMemo } from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig,
} from 'remotion';
import { Background } from './Background';
import { devanagari, poppins } from './fonts';
import { TEMPLATES, Palette } from './templates';

// THE ONE TEMPLATE ("illustrated"): full-screen painterly pictures with a slow cinematic camera, soft cross-fades,
// the narration and ONE normal caption (current word highlighted). No hook text, no CTA card, no shlok card, no progress bar, no grain, no dust.

export type Word = { text: string; emph: boolean; start: number; end: number };
export type Line = { start: number; end: number; words: Word[] };
export type AudioSeg = { url: string; start: number; duration: number; rate: number };
export type Scene = {
  type: 'video' | 'image' | 'none'; url: string; start: number; end: number; trim: number; motion: 'in' | 'out' | 'left' | 'right' | 'up';
};
export type Shlok = { sanskrit: string; reference: string; from: number; to: number };
export type Chapter = { at: number; title: string };
export type StyleProps = {
  artStyle?: string;
  templateId: string;
  captionStyle: 'clean' | 'pop' | 'box' | 'glow' | 'strip';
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
  showHook: boolean; showCaptions: boolean; showShlok: boolean; showCta: boolean; showProgress: boolean; showGrain: boolean; showDust: boolean;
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
  short: { hookY: 0.2, capY: 0.2, shlokY: 0.42, ctaY: 0.82, hookSize: 1, capSize: 1, showHook: false, showCaptions: true, showShlok: false, showCta: false, showProgress: false, showGrain: false, showDust: false, voiceVolume: 1 },
  long: { hookY: 0.45, capY: 0.84, shlokY: 0.4, ctaY: 0.5, hookSize: 1, capSize: 1, showHook: false, showCaptions: true, showShlok: false, showCta: false, showProgress: false, showGrain: false, showDust: false, voiceVolume: 1 },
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
  const base = isImg ? (isLong ? 1.05 : 1.08) : 1.04;
  const kb = isImg ? (isLong ? 0.08 : 0.12) : 0.06;
  const pan = isImg ? (isLong ? 16 : 28) : 14;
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

// soft shade only where the caption sits + a light vignette (no flat darkening: the paintings keep their colours)
const Shade: React.FC<{ capY: number }> = ({ capY }) => {
  const top = capY < 0.5;
  return (
    <>
      <AbsoluteFill style={{ background: top ? 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.18) 22%, rgba(0,0,0,0) 38%)' : 'linear-gradient(0deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.2) 20%, rgba(0,0,0,0) 36%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.38) 100%)' }} />
    </>
  );
};

// positions a block by its centre line
const At: React.FC<{ y: number; children: React.ReactNode; pad?: number }> = ({ y, children, pad = 0 }) => {
  const { h } = useDims();
  return <div style={{ position: 'absolute', left: pad, right: pad, top: y * h, transform: 'translateY(-50%)' }}>{children}</div>;
};

// ------------------------------------------------------------------ the normal caption: a short phrase, the spoken word in yellow
const Captions: React.FC<{ lines: Line[]; palette: Palette; y: number; size: number }> = ({ lines, palette, y, size }) => {
  const frame = useCurrentFrame();
  const { fps, isLong, u, fs } = useDims();
  const t = frame / fps;
  const per = isLong ? 7 : 4;

  const chunks = useMemo(() => {
    const out: { words: Word[]; start: number; end: number }[] = [];
    for (const l of lines) {
      for (let i = 0; i < l.words.length; i += per) {
        const w = l.words.slice(i, i + per);
        const next = l.words[i + per];
        out.push({ words: w, start: w[0].start, end: next ? next.start : l.end });
      }
    }
    return out;
  }, [lines, per]);

  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const fade = interpolate(frame, [Math.round(chunk.start * fps), Math.round(chunk.start * fps) + 5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const base = 66 * u * fs * size;

  return (
    <At y={y} pad={isLong ? 220 : 70}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${4 * u}px ${16 * u * fs}px`, opacity: fade, transform: `translateY(${(1 - fade) * 8}px)` }}>
        {chunk.words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          return (
            <span
              key={i}
              style={{
                fontFamily: `${devanagari}, ${poppins}`, fontWeight: 700, fontSize: base, lineHeight: 1.3, letterSpacing: 0.5,
                color: active || w.emph ? palette.accent : palette.text,
                textShadow: '0 3px 14px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.9)',
              }}
            >
              {w.text}
            </span>
          );
        })}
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
      <Shade capY={L.capY} />
      {props.audio.map((a, i) => (
        <Sequence key={i} from={Math.round(a.start * fps)} durationInFrames={Math.ceil((a.duration + 0.25) * fps)}>
          <Audio src={a.url} playbackRate={a.rate} volume={L.voiceVolume} />
        </Sequence>
      ))}
      {props.musicUrl && props.musicOn !== false ? <Audio src={props.musicUrl} volume={musicVolume} loop /> : null}
      {props.channel ? (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: props.format === 'long' ? 24 : 330, textAlign: 'center', fontFamily: poppins, fontWeight: 600, fontSize: props.format === 'long' ? 22 : 30, letterSpacing: 2, color: '#fff', opacity: 0.55, textShadow: '0 2px 8px rgba(0,0,0,0.8)' }}>{props.channel}</div>
      ) : null}
      {L.showCaptions ? <Captions lines={props.lines} palette={palette} y={L.capY} size={L.capSize} /> : null}
    </AbsoluteFill>
  );
};
