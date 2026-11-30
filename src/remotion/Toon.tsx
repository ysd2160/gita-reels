import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Layout, Line, ReelProps, Scene } from './Reel';
import type { Palette } from './templates';
import { baloo } from './fonts';
import { MASCOT_H, MASCOT_VIEWBOX, MASCOT_W, isPose, mascotSvg } from './mascotArt';

// CARTOON layer: title, number sticker, badge, mascot, caption strip, end card, sound effects.
// Everything is driven by the scene fields the pipeline writes (pose, side, tag, badge) so the editor keeps working.

const useU = () => { const { width, height, fps } = useVideoConfig(); return { w: width, h: height, fps, u: width / 1080 }; };

const activeIndex = (scenes: Scene[], t: number) => {
  const i = scenes.findIndex((s) => t >= s.start && t < s.end);
  return i >= 0 ? i : t >= (scenes[scenes.length - 1]?.end ?? 0) ? scenes.length - 1 : 0;
};

// ------------------------------------------------------------------ mascot
const Mascot: React.FC<{ scenes: Scene[]; lines: Line[]; urls?: Record<string, string>; mode?: string }> = ({ scenes, lines, urls, mode }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useU();
  const t = frame / fps;
  if (!scenes.length) return null;
  const idx = activeIndex(scenes, t);
  const sc = scenes[idx];
  // a full AI cartoon picture already shows the characters: the mascot only helps when a scene has no picture (or with CARTOON_MASCOT=always)
  if (mode === 'never' || (mode !== 'always' && sc.type !== 'none')) return null;
  const prev = scenes[idx - 1];
  const pose = isPose(sc.pose) ? sc.pose : 'idle';
  const side = sc.side === 'left' ? 'left' : 'right';
  const continuing = !!prev && (isPose(prev.pose) ? prev.pose : 'idle') === pose && (prev.side === 'left' ? 'left' : 'right') === side;
  const local = frame - Math.round(sc.start * fps);
  const p = continuing ? 1 : spring({ frame: local, fps, config: { damping: 10, stiffness: 190 } });
  const mh = h * 0.355;
  const mw = (mh * MASCOT_W) / MASCOT_H;
  const bob = Math.sin(frame / 9) * 6 * u;
  const tilt = Math.sin(frame / 17) * 1.4;
  const bp = (frame + idx * 37) % 110;
  const blink = bp < 6 ? 1 - Math.abs(bp - 3) / 3 : 0;
  const speaking = lines.some((l) => t >= l.start && t < l.end && l.words.some((x) => t >= x.start && t < x.end));
  const talk = speaking ? 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.95)) : 0;
  const png = urls?.[pose];
  const margin = w * 0.03;
  const box: React.CSSProperties = {
    position: 'absolute', width: mw, height: mh, bottom: h * (1 - 0.725), [side]: margin,
    transform: `translateY(${(1 - p) * 190 * u + bob}px) scale(${(0.72 + 0.28 * p) * (side === 'right' ? -1 : 1)}, ${0.72 + 0.28 * p}) rotate(${tilt}deg)`,
    transformOrigin: '50% 100%', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.28))',
  };
  void MASCOT_VIEWBOX;
  return (
    <div style={box}>
      {png ? <Img src={png} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : (
        <svg viewBox={MASCOT_VIEWBOX} width={mw} height={mh} dangerouslySetInnerHTML={{ __html: mascotSvg({ pose, blink, talk }) }} />
      )}
    </div>
  );
};

// ------------------------------------------------------------------ number sticker + badge
const Tag: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useU();
  if (!scenes.length) return null;
  const idx = activeIndex(scenes, frame / fps);
  const sc = scenes[idx];
  if (!sc.tag) return null;
  let j = idx;
  while (j > 0 && scenes[j - 1].tag === sc.tag) j--;
  const p = spring({ frame: frame - Math.round(scenes[j].start * fps), fps, config: { damping: 9, stiffness: 220 } });
  return (
    <div style={{
      position: 'absolute', left: w * 0.05, top: h * 0.075, transform: `rotate(-4deg) scale(${p})`, transformOrigin: '0% 50%',
      fontFamily: baloo, fontWeight: 800, fontSize: 60 * u, color: '#fff', background: '#e63946', padding: `${6 * u}px ${30 * u}px`, borderRadius: 14 * u,
      boxShadow: `0 0 0 ${6 * u}px #e63946, inset 0 0 0 ${3 * u}px rgba(255,255,255,0.9), 0 12px 24px rgba(0,0,0,0.3)`, textShadow: '0 3px 0 rgba(0,0,0,0.25)', lineHeight: 1.25,
    }}>{sc.tag}</div>
  );
};

const Badge: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useU();
  if (!scenes.length) return null;
  const sc = scenes[activeIndex(scenes, frame / fps)];
  if (!sc.badge) return null;
  const local = frame - Math.round(sc.start * fps) - 8;
  if (local < 0) return null;
  const p = spring({ frame: local, fps, config: { damping: 8, stiffness: 200 } });
  const wob = Math.sin(local / 5) * 1.6;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.3, display: 'flex', justifyContent: 'center', transform: `scale(${p}) rotate(${3 + wob}deg)` }}>
      <div style={{ fontFamily: baloo, fontWeight: 800, fontSize: 92 * u, color: '#b3121f', background: '#ffe14d', padding: `${8 * u}px ${42 * u}px`, borderRadius: 22 * u, border: `${7 * u}px solid #7a0c14`, boxShadow: '0 14px 30px rgba(0,0,0,0.35)', maxWidth: w * 0.9, textAlign: 'center', lineHeight: 1.2 }}>{sc.badge}</div>
    </div>
  );
};

// ------------------------------------------------------------------ title (first seconds)
const Title: React.FC<{ text: string; y: number; size: number; palette: Palette }> = ({ text, y, size, palette }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useU();
  const end = 2.6 * fps; // fast reel: the title leaves quickly
  if (frame > end || !text) return null;
  const opacity = interpolate(frame, [end - 8, end], [1, 0], { extrapolateLeft: 'clamp' });
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ position: 'absolute', left: w * 0.05, right: w * 0.05, top: y * h, transform: 'translateY(-50%)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${24 * u}px`, opacity, textAlign: 'center' }}>
      {words.map((wd, i) => {
        const p = spring({ frame: frame - i * 3, fps, config: { damping: 10, stiffness: 230 } });
        return (
          <span key={i} style={{
            display: 'inline-block', fontFamily: baloo, fontWeight: 800, fontSize: 104 * u * size, lineHeight: 1.12, color: palette.accent,
            WebkitTextStroke: `${9 * u}px #4a1700`, paintOrder: 'stroke fill', textShadow: `0 ${8 * u}px 0 #4a1700, 0 ${16 * u}px ${26 * u}px rgba(0,0,0,0.45)`,
            transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 2.5),
          }}>{wd}</span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ captions: a dark strip, 3-4 words at a time, key word in yellow
const Captions: React.FC<{ lines: Line[]; y: number; size: number; palette: Palette }> = ({ lines, y, size, palette }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useU();
  const t = frame / fps;
  const chunks = useMemo(() => {
    const out: { words: Line['words']; start: number; end: number }[] = [];
    for (const l of lines) {
      const ws = l.words;
      if (!ws.length) continue;
      const chars = ws.reduce((a, x) => a + x.text.length + 1, 0);
      const k = Math.max(1, Math.ceil(ws.length / 4), Math.ceil(chars / 27)); // balanced pieces: never a lonely one-word caption
      const size = Math.ceil(ws.length / k);
      for (let i = 0; i < ws.length; i += size) {
        const part = ws.slice(i, i + size);
        const next = ws[i + size];
        out.push({ words: part, start: part[0].start, end: next ? next.start : l.end });
      }
    }
    return out;
  }, [lines]);
  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const p = spring({ frame: frame - Math.round(chunk.start * fps), fps, durationInFrames: 7, config: { damping: 12, stiffness: 260 } });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y * h, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${16 * u}px`, maxWidth: w * 0.9, padding: `${8 * u}px ${32 * u}px`, borderRadius: 34 * u,
        background: 'rgba(32,14,64,0.74)', boxShadow: '0 10px 26px rgba(0,0,0,0.3)', transform: `scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 2),
      }}>
        {chunk.words.map((wd, i) => {
          const active = t >= wd.start && t < wd.end;
          return <span key={i} style={{ fontFamily: baloo, fontWeight: 800, fontSize: 72 * u * size, lineHeight: 1.3, color: wd.emph || active ? palette.accent : '#fff', transform: active ? 'scale(1.06)' : 'none', textShadow: '0 3px 0 rgba(0,0,0,0.35)' }}>{wd.text}</span>;
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ end card: the comment question + number bubbles
const EndCard: React.FC<{ text: string; items: number; durationSec: number; palette: Palette }> = ({ text, items, durationSec, palette }) => {
  const frame = useCurrentFrame();
  const { w, h, fps, u } = useU();
  const from = Math.max(0, durationSec - 2.4) * fps;
  if (frame < from || !text) return null;
  const f = frame - from;
  const a = interpolate(f, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const p = spring({ frame: f, fps, config: { damping: 11 } });
  const hot = Math.floor(f / 12) % Math.max(1, items);
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${palette.bg[1]}cc 0%, ${palette.bg[0]}66 45%, rgba(0,0,0,0) 70%)`, opacity: a }} />
      <div style={{ position: 'absolute', left: w * 0.06, right: w * 0.06, top: h * 0.16, textAlign: 'center', fontFamily: baloo, fontWeight: 800, fontSize: 96 * u, lineHeight: 1.15, color: '#fff', WebkitTextStroke: `${8 * u}px #3a1260`, paintOrder: 'stroke fill', textShadow: `0 ${8 * u}px 0 #3a1260`, transform: `scale(${0.6 + 0.4 * p})`, opacity: a }}>{text}</div>
      {items > 0 ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: h * 0.3, display: 'flex', justifyContent: 'center', gap: 16 * u, opacity: a }}>
          {Array.from({ length: items }, (_, i) => (
            <div key={i} style={{ width: 92 * u, height: 92 * u, borderRadius: '50%', background: i === hot ? '#e63946' : '#fff', color: i === hot ? '#fff' : '#e63946', border: `${5 * u}px solid #e63946`, fontFamily: baloo, fontWeight: 800, fontSize: 54 * u, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${i === hot ? 1.18 : 1})` }}>{i + 1}</div>
          ))}
        </div>
      ) : null}
    </>
  );
};

// ------------------------------------------------------------------ everything together
export const ToonOverlay: React.FC<{ props: ReelProps; palette: Palette; L: Layout }> = ({ props, palette, L }) => {
  const { fps } = useU();
  return (
    <>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 58%, rgba(20,8,40,0.4) 100%)' }} />
      {L.showCta ? <EndCard text={props.cta} items={props.toon?.items || 0} durationSec={props.durationSec} palette={palette} /> : null}
      <Tag scenes={props.scenes} />
      <Badge scenes={props.scenes} />
      <Mascot scenes={props.scenes} lines={props.lines} urls={props.mascot?.urls} mode={props.toon?.mascot} />
      {L.showCaptions ? <Captions lines={props.lines} y={L.capY} size={L.capSize} palette={palette} /> : null}
      {L.showHook ? <Title text={props.hook} y={L.hookY} size={L.hookSize} palette={palette} /> : null}
      {(props.sfx || []).map((e, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(e.at * fps))} durationInFrames={Math.ceil(2 * fps)}>
          <Audio src={e.url} volume={e.volume} />
        </Sequence>
      ))}
    </>
  );
};
