// Explainer Studio: paste your script -> AI turns every line into a vector scene -> change anything -> live preview -> make the video.
// Also opens an existing explainer video (?id=<reelId>) to change its scenes and render again.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, PlayerRef } from '@remotion/player';
import { DEFAULT_LAYOUT, Reel, ReelProps } from '../remotion/Reel';
import type { ExChar, ExProp, ExScene } from '../remotion/explainer/Explainer';
import catalog from '../remotion/explainer/catalog.json';

const FPS = 30;
type Beat = Omit<ExScene, 'start' | 'end'>;
type Cat = typeof catalog;
const api = async (p: string, body?: unknown, method = body ? 'POST' : 'GET') => {
  const r = await fetch('/api' + p, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { location.href = '/login'; throw new Error('login'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
};
const opts = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => <option key={k} value={k}>{v}</option>);
const estimate = (lines: string[]) => {
  let t = 0;
  return lines.map((l) => { const d = Math.max(2.2, l.split(/\s+/).length * 0.42 + 0.5); const r = { start: t, end: t + d }; t += d; return r; });
};

const baseProps = (dur: number): ReelProps => ({
  format: 'short', durationSec: dur,
  style: { artStyle: '', templateId: 'gold-cosmic', captionStyle: 'box', shlokStyle: 'minimal', hookStyle: 'big', transition: 'fade', variant: 'explainer' } as ReelProps['style'],
  accent: '', textColor: '', layout: { ...DEFAULT_LAYOUT.short }, hook: '', lines: [], audio: [], scenes: [], shloks: [], chapters: [], cta: '',
  musicUrl: null, musicVolume: 0, musicOn: false, channel: '', seed: 3,
});

const SceneCard: React.FC<{ i: number; b: Beat; line: string; editLine: boolean; active: boolean; time?: { start: number; end: number }; onChange: (b: Beat) => void; onLine: (s: string) => void; onSeek: () => void }> = ({ i, b, line, editLine, active, time, onChange, onLine, onSeek }) => {
  const set = (patch: Partial<Beat>) => onChange({ ...b, ...patch });
  const setChar = (k: number, patch: Partial<ExChar>) => set({ chars: b.chars.map((c, j) => (j === k ? { ...c, ...patch } : c)) });
  const [addProp, setAddProp] = useState('');
  return (
    <div className={`card${active ? ' on' : ''}`} onClick={onSeek}>
      <div className="row top">
        <span className="num">{i + 1}</span>
        {time ? <span className="mut mono">{time.start.toFixed(1)}s</span> : null}
        <div className="grow" />
        <select value={b.bg} onChange={(e) => set({ bg: e.target.value as Beat['bg'] })} title="Background">{opts(catalog.bgs)}</select>
      </div>
      {editLine ? <textarea rows={2} value={line} onChange={(e) => onLine(e.target.value)} /> : <div className="line">{line}</div>}
      <div className="grid2">
        <label>Caption (upar)<input value={b.caption} onChange={(e) => set({ caption: e.target.value })} placeholder="2-4 shabd" /></label>
        <label>Bada title (beech mein)<input value={b.title || ''} onChange={(e) => set({ title: e.target.value })} placeholder="khali = nahi" /></label>
      </div>
      <div className="sub">Characters</div>
      {b.chars.map((c, k) => (
        <div className="row chr" key={k} onClick={(e) => e.stopPropagation()}>
          <select value={c.id} onChange={(e) => setChar(k, { id: e.target.value as ExChar['id'] })}>{opts(catalog.chars)}</select>
          <select value={c.pose || 'stand'} onChange={(e) => setChar(k, { pose: e.target.value as ExChar['pose'] })}>{opts(catalog.poses)}</select>
          <select value={c.mood || 'calm'} onChange={(e) => setChar(k, { mood: e.target.value as ExChar['mood'] })}>{opts(catalog.moods)}</select>
          <select value={c.size || ''} onChange={(e) => setChar(k, { size: (e.target.value || undefined) as ExChar['size'] })}>{opts({ '': 'Size auto', xl: 'XL close-up', l: 'Bada', m: 'Medium', s: 'Chhota', xs: 'Bahut chhota' })}</select>
          <select value={c.enter || 'fade'} onChange={(e) => setChar(k, { enter: e.target.value as ExChar['enter'] })}>{opts(catalog.enters)}</select>
          <button className="x" onClick={() => set({ chars: b.chars.filter((_, j) => j !== k) })}>×</button>
        </div>
      ))}
      <div className="row" onClick={(e) => e.stopPropagation()}>
        <button className="btn sm" onClick={() => set({ chars: [...b.chars, { id: 'lakshmi', pose: 'bless', mood: 'smile' }] })}>+ Character</button>
        <div className="grow" />
        <select value={b.fx || 'none'} onChange={(e) => set({ fx: e.target.value as Beat['fx'] })} title="Effect">{opts(catalog.fx)}</select>
        <select value={b.cam || 'push'} onChange={(e) => set({ cam: e.target.value as Beat['cam'] })} title="Camera">{opts(catalog.cams)}</select>
      </div>
      <div className="sub">Props</div>
      <div className="row wrap" onClick={(e) => e.stopPropagation()}>
        {b.props.map((p, k) => (
          <span className="chip" key={k}>{(catalog.props as Record<string, string>)[p.id] || p.id}<button onClick={() => set({ props: b.props.filter((_, j) => j !== k) })}>×</button></span>
        ))}
        <select value={addProp} onChange={(e) => { if (e.target.value) set({ props: [...b.props, { id: e.target.value as ExProp['id'] }] }); setAddProp(''); }} style={{ width: 170 }}>
          <option value="">+ prop jodo</option>{opts(catalog.props)}
        </select>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const id = new URLSearchParams(location.search).get('id');
  const [step, setStep] = useState<'script' | 'scenes'>(id ? 'scenes' : 'script');
  const [text, setText] = useState(() => localStorage.getItem('studio.text') || '');
  const [title, setTitle] = useState(() => localStorage.getItem('studio.title') || '');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('#sanatandharma #hindu #mythology #bhakti #shorts');
  const [lines, setLines] = useState<string[]>([]);
  const [beats, setBeats] = useState<Beat[]>([]);
  const [project, setProject] = useState<ReelProps | null>(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  const [frame, setFrame] = useState(0);
  const player = useRef<PlayerRef>(null);

  useEffect(() => { localStorage.setItem('studio.text', text); localStorage.setItem('studio.title', title); }, [text, title]);
  useEffect(() => {
    if (!id) return;
    setBusy('Video khul rahi hai...');
    api(`/reels/${id}/project`).then((r) => {
      const p = r.project as ReelProps;
      if (!p.explainer?.scenes?.length) throw new Error('Ye video explainer style ki nahi hai. Isse normal editor mein kholo.');
      setProject(p);
      setTitle(r.topic || '');
      setBeats(p.explainer.scenes.map(({ start, end, ...b }) => b));
      setLines(p.explainer.scenes.map((s) => (p.lines[s.line ?? -1]?.words || []).map((w) => w.text).join(' ')));
    }).catch((e) => setErr(e.message)).finally(() => setBusy(''));
  }, [id]);

  const timing = useMemo(() => (project ? project.explainer!.scenes.map((s) => ({ start: s.start, end: s.end })) : estimate(lines)), [project, lines]);
  const props = useMemo<ReelProps | null>(() => {
    if (!beats.length) return null;
    const scenes = beats.map((b, i) => ({ ...b, start: timing[i]?.start ?? i * 3, end: timing[i]?.end ?? i * 3 + 3, line: i }));
    if (project) return { ...project, explainer: { ...project.explainer, scenes } };
    return { ...baseProps(timing[timing.length - 1]?.end || 3), explainer: { scenes } };
  }, [beats, timing, project]);
  const total = Math.max(FPS, Math.ceil((props?.durationSec || 3) * FPS));
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const f = () => setFrame(p.getCurrentFrame());
    p.addEventListener('frameupdate', f);
    return () => p.removeEventListener('frameupdate', f);
  }, [props != null]);
  const activeIdx = timing.findIndex((t) => frame / FPS >= t.start && frame / FPS < t.end);

  const plan = async (useLines = false) => {
    setErr(''); setBusy('AI har line ka scene bana raha hai... (10-30 sec)');
    try {
      const r = await api('/explainer/plan', useLines ? { lines, title } : { text, title });
      setLines(r.lines); setBeats(r.beats); setStep('scenes');
    } catch (e) { setErr((e as Error).message); } finally { setBusy(''); }
  };
  const create = async () => {
    setErr(''); setBusy('Video line mein lag rahi hai...');
    try {
      const r = await api('/explainer/create', { title, lines, beats, caption, hashtags: hashtags.split(/[\s,]+/).filter(Boolean) });
      setDone(r.id);
      localStorage.removeItem('studio.text');
    } catch (e) { setErr((e as Error).message); } finally { setBusy(''); }
  };
  const save = async (render: boolean) => {
    if (!props || !id) return;
    setErr(''); setBusy(render ? 'Save + render...' : 'Save...');
    try {
      await api(`/reels/${id}/project`, { project: props }, 'PUT');
      if (render) await api(`/reels/${id}/render`, {});
      setDone(render ? 'render' : 'saved');
    } catch (e) { setErr((e as Error).message); } finally { setBusy(''); }
  };

  const lineCount = text.trim() ? text.split(/[।.!?\n]+/).filter((s) => s.trim()).length : 0;
  return (
    <div className="app">
      <header>
        <a href="/#videos" className="btn">← Dashboard</a>
        <b>Explainer Studio</b>
        <span className="mut">{id ? 'Scenes badlo, preview dekho, save + render' : 'Script daalo → AI scenes → badlo → video'}</span>
        <div className="grow" />
        {step === 'scenes' && !id ? <button className="btn" onClick={() => setStep('script')}>← Script</button> : null}
        {step === 'scenes' && !id ? <button className="btn" disabled={!!busy} onClick={() => plan(true)}>AI se dobara scenes</button> : null}
        {step === 'scenes' && !id ? <button className="btn gold" disabled={!!busy || lines.length < 5} onClick={create}>Video banao →</button> : null}
        {id ? <button className="btn" disabled={!!busy || !props} onClick={() => save(false)}>Save</button> : null}
        {id ? <button className="btn gold" disabled={!!busy || !props} onClick={() => save(true)}>Save + Render</button> : null}
      </header>
      {err ? <div className="msg err">{err}</div> : null}
      {busy ? <div className="msg">{busy}</div> : null}
      {done ? (
        <div className="msg ok">
          {done === 'saved' ? 'Save ho gaya.' : done === 'render' ? 'Render line mein lag gaya. Dashboard → Videos mein dekho.' : <>Video ban rahi hai (voice → scenes → render, 2-5 min). <a href="/#videos">Videos mein dekho →</a> <button className="btn sm" onClick={() => { setDone(''); setStep('script'); setText(''); setBeats([]); setLines([]); }}>Nayi script</button></>}
        </div>
      ) : null}
      {step === 'script' ? (
        <main className="script">
          <label>Title (YouTube / Instagram title)<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Diwali par Ram ji ki puja kyun nahi hoti?" /></label>
          <label>Script (Hindi / Hinglish, jaise bolna hai waise)
            <textarea rows={16} value={text} onChange={(e) => setText(e.target.value)} placeholder={'क्या आपने कभी सोचा है कि दिवाली पर राम जी की पूजा क्यों नहीं होती?\nजबकि दिवाली तो राम जी के अयोध्या लौटने की खुशी में मनाई जाती है।\n...'} />
          </label>
          <div className="row"><span className="mut">{lineCount} lines · ~{Math.round(text.split(/\s+/).filter(Boolean).length * 0.42)} sec · best 30-90 sec (8-25 lines)</span></div>
          <details><summary>Post caption + hashtags (optional)</summary>
            <label>Caption<textarea rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="khali = title" /></label>
            <label>Hashtags<input value={hashtags} onChange={(e) => setHashtags(e.target.value)} /></label>
          </details>
          <div className="row"><button className="btn gold big" disabled={!!busy || lineCount < 5} onClick={() => plan(false)}>✨ AI se scenes banao</button></div>
          <div className="tips mut">
            <b>Tips for viral reels:</b> pehli line mein sawaal / hook ("Kya aap jaante hain..."), har sentence chhota (ek idea), naam saaf likho (राम, लक्ष्मी, गणेश, विष्णु, शिव...), jagah likho (अयोध्या, क्षीरसागर, कैलाश, मंदिर) - AI usi hisaab se scene chunta hai. Aakhri line mein comment karne wala sawaal.
          </div>
        </main>
      ) : (
        <main className="scenes">
          <div className="list">
            {beats.map((b, i) => (
              <SceneCard key={i} i={i} b={b} line={lines[i] || ''} editLine={!id} active={i === activeIdx} time={timing[i]}
                onChange={(nb) => setBeats((o) => o.map((x, j) => (j === i ? nb : x)))}
                onLine={(s) => setLines((o) => o.map((x, j) => (j === i ? s : x)))}
                onSeek={() => player.current?.seekTo(Math.round(((timing[i]?.start || 0) + 0.8) * FPS))} />
            ))}
          </div>
          <aside>
            {props ? (
              <Player ref={player} component={Reel} inputProps={props} durationInFrames={total} fps={FPS} compositionWidth={1080} compositionHeight={1920}
                style={{ width: '100%', aspectRatio: '9 / 16', borderRadius: 16, overflow: 'hidden', background: '#000' }} controls loop acknowledgeRemotionLicense />
            ) : null}
            <div className="mut" style={{ marginTop: 8 }}>{id ? 'Asli voice ke saath preview.' : 'Preview bina voice ke hai (timing andaaze se). Asli video mein voice ke hisaab se scenes badlenge.'}</div>
          </aside>
        </main>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
