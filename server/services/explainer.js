// EXPLAINER reels (the flat vector mythology explainer look): the creator pastes a script, every line becomes one SCENE
// (background + characters + props + a 1-4 word keyword caption at the top). Remotion draws everything (src/remotion/explainer),
// so no image AI is needed: fast, free, and every character looks the same in every video.
//   splitScript(text)        -> narration lines (creator's words kept exactly)
//   directBeats(lines, opts) -> one beat per line (Gemini "director", keyword fallback without a key / on error)
//   timeBeats(beats, voice)  -> scenes with start / end from the real voice timing (project.explainer.scenes)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, config } from '../config.js';
import { asContents, callGemini, validateScript } from './gemini.js';

export const CATALOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/remotion/explainer/catalog.json'), 'utf8'));
const has = (group, id) => Object.prototype.hasOwnProperty.call(CATALOG[group], id);
const SIZES = ['xl', 'l', 'm', 's', 'xs'];
const DEVANAGARI = /[ऀ-ॿ]/;

/** creator's script -> short narration lines (one idea each). Their words are kept; only split / joined. */
export function splitScript(text, { maxWords = 16, minWords = 4 } = {}) {
  const raw = String(text || '').replace(/\r/g, '').trim();
  if (!raw) return [];
  const pieces = raw
    .split(/\n+/)
    .flatMap((para) => para.match(/[^।.!?\n]+[।.!?]*/g) || [])
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s && !/^[#*\-–—]+$/.test(s));
  const out = [];
  for (const p of pieces) {
    const words = p.split(' ');
    if (words.length > maxWords) { // a very long sentence: cut at a comma near the middle, else in halves
      const parts = p.split(/(?<=[,،;:])\s+/);
      let cur = '';
      for (const part of parts) {
        if (cur && (cur + ' ' + part).split(' ').length > maxWords) { out.push(cur); cur = part; } else cur = cur ? `${cur} ${part}` : part;
      }
      if (cur) {
        const w = cur.split(' ');
        for (let i = 0; i < w.length; i += maxWords) out.push(w.slice(i, i + maxWords).join(' '));
      }
    } else out.push(p);
  }
  // a tiny piece joins the next one ("Kyun?" + next sentence stays one line only when really short)
  const joined = [];
  for (const l of out) {
    const prev = joined[joined.length - 1];
    if (prev && prev.split(' ').length < minWords && (prev + ' ' + l).split(' ').length <= maxWords) joined[joined.length - 1] = `${prev} ${l}`;
    else joined.push(l);
  }
  return joined;
}

// ---------------------------------------------------------------- keyword fallback (no Gemini key / error)
const CHAR_WORDS = [
  ['ram', /राम|\bram\b|shri ?ram|raghu/i], ['sita', /सीता|\bsita\b|janaki/i], ['lakshman', /लक्ष्मण|lakshman/i], ['hanuman', /हनुमान|बजरंग|hanuman|bajrang/i],
  ['lakshmi', /लक्ष्मी|lakshmi|laxmi/i], ['ganesh', /गणेश|गणपति|ganesh|ganpati/i], ['krishna', /कृष्ण|कान्हा|केशव|krishna|kanha|keshav/i], ['radha', /राधा|radha/i],
  ['shiva', /शिव|महादेव|भोले|shiv|mahadev|bhole/i], ['parvati', /पार्वती|गौरी|parvati|gauri/i], ['saraswati', /सरस्वती|saraswati/i], ['durga', /दुर्गा|काली|durga|kali/i],
  ['brahma', /ब्रह्मा|brahma/i], ['narad', /नारद|narad/i], ['arjun', /अर्जुन|arjun/i], ['ravan', /रावण|ravan/i], ['vishnu', /विष्णु|नारायण|श्रीहरि|vishnu|narayan/i],
  ['rishi', /ऋषि|मुनि|साधु|rishi|muni|sadhu/i], ['king', /राजा|\braja\b|king/i], ['deva', /देवता|देवों|devta|devo/i], ['asura', /असुर|राक्षस|asur|rakshas/i],
];
const BG_WORDS = [
  ['ocean', /समुद्र|सागर|क्षीर|samudra|sagar|ocean/i], ['mountain', /कैलाश|पर्वत|पहाड़|हिमालय|kailash|parvat|pahad|himalaya/i], ['city', /अयोध्या|नगर|शहर|ayodhya|nagar/i],
  ['temple', /मंदिर|पूजा|आरती|mandir|puja|pooja|aarti/i], ['palace', /महल|दरबार|वैभव|mahal|darbar|vaibhav/i], ['home', /घर|आंगन|ghar|home/i], ['battle', /युद्ध|कुरुक्षेत्र|रण|yuddh|kurukshetra|war/i],
  ['forest', /वन|जंगल|वनवास|jungle|van\b|forest/i], ['river', /गंगा|नदी|घाट|ganga|nadi|ghat/i], ['heaven', /स्वर्ग|देवलोक|swarg|heaven/i], ['space', /ब्रह्मांड|सृष्टि|brahmand|universe|cosmos/i],
  ['rays', /रहस्य|राज़|सच|rahasya|raaz|secret|sach/i], ['day', /सुबह|सूरज|दिन|subah|suraj|morning/i],
];
const PROP_WORDS = [
  ['diyas', /दीप|दीये|दिये|दीया|दिवाली|दीपावली|diya|deep|diwali/i], ['coin-rain', /धन|पैसा|सिक्के|समृद्धि|dhan|paisa|money|wealth/i], ['rain', /वर्षा|बारिश|चातुर्मास|baarish|rain|chaturmas/i],
  ['lotus', /कमल|kamal|lotus/i], ['book', /गीता|ग्रंथ|वेद|gita|granth|ved/i], ['om', /ॐ|ओम|मंत्र|\bom\b|mantra/i], ['chakra', /चक्र|chakra/i], ['moon', /चाँद|चंद्र|रात|chand|raat|moon/i],
  ['house', /घर|ghar/i], ['cow', /गाय|गौ|gaay|cow/i], ['heart', /प्रेम|प्यार|prem|pyaar|love/i], ['mandar', /मंथन|manthan/i], ['kalash', /कलश|kalash/i],
];
const firstMatch = (list, text) => list.filter(([, re]) => re.test(text)).map(([id]) => id);
const moodOf = (text) => (/दुख|रो|उदास|अधूरा|dukh|sad|ro\b/i.test(text) ? 'sad' : /गुस्स|क्रोध|gussa|krodh|angry/i.test(text) ? 'angry' : /क्यों|कैसे|\?|kyun|kaise/i.test(text) ? 'shock' : /खुश|आनंद|khush|anand|happy/i.test(text) ? 'happy' : 'smile');

const STOP = new Set(('क्या आप जानते हैं है हैं था थे थी कि पर की के का को में से तो जब तब और या भी नहीं न ही यह ये वह वो इस इसका इसकी इसके उस उसका उसकी उनके उन्हें उनकी जो कर करते करती करने किया गया गई गए हुआ हुई होता होती होते हो एक लिए साथ बहुत सबसे अपने अपनी आज लेकिन मगर फिर जबकि अब कभी सब बात कहते कहा रहे रही रहा वाले वाली '
  + 'kya aap jante hai hain tha the thi ki ke ka ko me mein se to jab tab aur ya bhi nahi na hi yeh ye woh wo is iska iski us uska jo kar karte kiya gaya hua hota ek liye sath bahut sabse apne aaj lekin phir ab sab baat kehte rahe rahi wale wali the a an of is are was in on to and why how what').split(' '));

/** 1-4 word keyword caption: the *marked* word, else the first content words (no "kya / hai / ki ...") */
export function keywordOf(line) {
  const marked = /\*([^*]+)\*/.exec(line);
  const q = /\?/.test(line) ? ' ?' : '';
  if (marked) return marked[1].trim().split(/\s+/).slice(0, 4).join(' ') + q;
  const words = String(line).replace(/[*"“”,।.!?]/g, ' ').split(/\s+/).filter(Boolean);
  const content = words.filter((w) => !STOP.has(w.toLowerCase()));
  const pick = (content.length ? content : words).slice(0, content.length >= 3 ? 3 : 2);
  // keep "राम जी", "माँ लक्ष्मी" together
  const i = words.indexOf(pick[0]);
  if (/^(जी|ji)$/i.test(words[i + 1] || '') && pick[1] !== words[i + 1]) pick.splice(1, 0, words[i + 1]);
  return pick.slice(0, 3).join(' ') + q;
}

export function fallbackBeats(lines) {
  let prev = null;
  const bgs = ['night', 'temple', 'palace', 'city', 'heaven', 'mountain'];
  return lines.map((text, i) => {
    let chars = firstMatch(CHAR_WORDS, text).slice(0, 3);
    if (chars.includes('vishnu') && /सो|निद्रा|शयन|sleep|nidra|shayan/i.test(text)) chars = ['vishnu'];
    const sleeping = chars.includes('vishnu') && /सो|निद्रा|शयन|sleep|nidra|shayan/i.test(text);
    const samePeople = chars.length && prev?.chars?.some((c) => chars.includes(c.id));
    const bg = firstMatch(BG_WORDS, text)[0] || (sleeping ? 'ocean' : null) || (samePeople ? prev.bg : null) || bgs[i % bgs.length];
    const props = firstMatch(PROP_WORDS, text).slice(0, 2).map((id) => ({ id }));
    if (!chars.length && prev?.chars?.length && prev.bg === bg && i % 3 !== 0) chars = prev.chars.map((c) => c.id); // keep the same hero for a few lines
    const mood = moodOf(text);
    const beat = {
      bg,
      chars: chars.map((id, k) => ({ id, pose: id === 'vishnu' && /सो|निद्रा|sleep|nidra/i.test(text) ? 'recline' : k === 0 ? (i % 2 ? 'bless' : 'stand') : 'namaste', mood: /सो|निद्रा|nidra/i.test(text) ? 'sleep' : mood })),
      props,
      caption: keywordOf(text),
      title: i === 0 || !/रहस्य|rahasya|secret/i.test(text) ? '' : 'रहस्य',
      fx: /रहस्य|प्रकट|rahasya|prakat/i.test(text) ? 'rays' : i % 4 === 0 ? 'glow' : 'none',
      cam: ['push', 'push', 'left', 'pull', 'right'][i % 5],
    };
    if (!beat.chars.length && !beat.props.length) beat.props = [{ id: bg === 'temple' ? 'diyas' : bg === 'rays' ? 'scroll' : 'sparkles' }];
    if (beat.props.some((p) => p.id === 'scroll')) beat.title = beat.title || beat.caption;
    prev = beat;
    return beat;
  });
}

// ---------------------------------------------------------------- validation (whatever the AI sends, only known ids reach Remotion)
const num01 = (v) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Math.max(-0.2, Math.min(1.2, Number(v))) : undefined);
export function cleanBeat(b = {}, fallback = {}) {
  const chars = (Array.isArray(b.chars) ? b.chars : [])
    .map((c) => (typeof c === 'string' ? { id: c } : c || {}))
    .filter((c) => has('chars', c.id))
    .slice(0, 6)
    .map((c) => ({
      id: c.id,
      pose: has('poses', c.pose) ? c.pose : 'stand',
      mood: has('moods', c.mood) ? c.mood : 'calm',
      ...(SIZES.includes(c.size) ? { size: c.size } : {}),
      ...(has('enters', c.enter) ? { enter: c.enter } : {}),
      ...(num01(c.x) != null ? { x: num01(c.x) } : {}),
      ...(num01(c.y) != null ? { y: num01(c.y) } : {}),
      ...(num01(c.toX) != null ? { toX: num01(c.toX) } : {}),
      ...(num01(c.toY) != null ? { toY: num01(c.toY) } : {}),
      ...(c.flip ? { flip: true } : {}),
    }));
  const props = (Array.isArray(b.props) ? b.props : [])
    .map((p) => (typeof p === 'string' ? { id: p } : p || {}))
    .filter((p) => has('props', p.id))
    .slice(0, 5)
    .map((p) => ({ id: p.id, ...(num01(p.x) != null ? { x: num01(p.x) } : {}), ...(num01(p.y) != null ? { y: num01(p.y) } : {}), ...(Number(p.s) > 0 ? { s: Math.min(4, Number(p.s)) } : {}), ...(p.text ? { text: String(p.text).slice(0, 24) } : {}) }));
  return {
    bg: has('bgs', b.bg) ? b.bg : fallback.bg || 'night',
    chars,
    props,
    caption: String(b.caption ?? fallback.caption ?? '').replace(/\*/g, '').trim().slice(0, 40),
    title: String(b.title || '').replace(/\*/g, '').trim().slice(0, 24),
    fx: has('fx', b.fx) ? b.fx : 'none',
    cam: has('cams', b.cam) ? b.cam : 'push',
  };
}

const list = (group) => Object.entries(CATALOG[group]).map(([id, help]) => `${id} (${help})`).join(', ');

/** the AI director: one scene per line. Never throws (falls back to keyword scenes). */
export async function directBeats(lines, { title = '', log = () => {} } = {}) {
  const fb = fallbackBeats(lines);
  if (!config.gemini.key) { log('explainer: Gemini key nahi hai - keyword scenes'); return fb; }
  const devanagari = lines.some((l) => DEVANAGARI.test(l));
  const prompt = `You are the visual director of a viral Hindi mythology EXPLAINER reel (Instagram / YouTube Shorts) drawn in a flat vector cartoon style:
Indian deities as cute flat cartoon figures, a dark starry / warm temple background, glowing diyas, and ONE short keyword caption at the top of the screen.
Every narration line below becomes ONE scene. Choose ONLY ids from these lists (anything else is dropped):
CHARACTERS: ${list('chars')}
POSES: ${list('poses')}
MOODS: ${list('moods')}
BACKGROUNDS: ${list('bgs')}
PROPS: ${list('props')}
FX: ${list('fx')}
CAMERA: ${list('cams')}
CHARACTER ENTRANCE: ${list('enters')}

${title ? `VIDEO TITLE: ${title}\n` : ''}NARRATION LINES:
${lines.map((l, i) => `${i}. ${l}`).join('\n')}

RULES (this is what makes it look professional and go viral):
- Show EXACTLY who / what the line talks about. A line about Lakshmi shows lakshmi, a line about Ram's return shows ram + sita (+ lakshman) in the city, the churning of the ocean shows deva + asura pulling with the "mandar" prop on the ocean, Vishnu sleeping = vishnu with pose "recline" on the ocean.
- 0 to 3 characters per scene (crowds of deva / asura up to 6). A scene with no character must have a strong prop (scroll with a title, coins, rain, diyas, house, om ...).
- Pose + mood follow the emotion of the line (question -> mood "shock" or a "question" prop, sad -> "sad", blessing / answer -> pose "bless" + "smile").
- "caption" = the KEY WORDS of the line, 1-4 words, ${devanagari ? 'in Devanagari' : 'in the same script as the line'} (examples: "राम जी की पूजा ?", "लक्ष्मी जी", "क्षीरसागर", "देवशयनी एकादशी", "वैभव", "सुख अधूरा"). Never a full sentence. Add " ?" when the line asks something.
- "title" = a BIG word in the middle of the screen, only for 2-4 big moments (a reveal like "रहस्य", a name like "चातुर्मास"); else "". A scroll prop shows the title on the scroll.
- Neighbouring scenes must look different (background, framing, characters). Reuse the same background only when the story stays in that place.
- fx: "flash" for a big reveal / time jump, "rays" when a deity appears or a secret is told, "glow" for divine calm moments, "sparkle" for wealth / joy; otherwise "none".
- size: "xl" close-up (emotion), "l" one hero, "m" two characters, "s" small / far, "xs" crowds. Omit x / y to place automatically; x is 0-1 (centre of the figure), y is 0-1 (where the feet are, default 0.86).
- enter "descend" (from the sky) when a deity comes down to earth; "rise" when someone appears from the ocean; "left" / "right" for someone arriving.
Return JSON ONLY: { "beats": [ { "i": 0, "bg": "night", "chars": [ { "id": "ram", "pose": "bless", "mood": "smile", "size": "l", "enter": "fade" } ], "props": [ { "id": "diya" }, { "id": "question" } ], "caption": "...", "title": "", "fx": "none", "cam": "push" } ] } with exactly ${lines.length} beats, in order.`;
  try {
    const raw = await callGemini({ contents: asContents(prompt), temperature: 0.5 });
    const arr = Array.isArray(raw?.beats) ? raw.beats : Array.isArray(raw) ? raw : [];
    if (arr.length < lines.length * 0.6) throw new Error(`${arr.length}/${lines.length} beats`);
    const byI = new Map(arr.map((b, k) => [Number.isInteger(b?.i) ? b.i : k, b]));
    const out = lines.map((_, i) => cleanBeat(byI.get(i) || arr[i], fb[i]));
    log(`explainer: director ne ${out.length} scenes banaye`);
    return out;
  } catch (e) {
    log(`explainer: director fail (${String(e.message).slice(0, 120)}) - keyword scenes`);
    return fb;
  }
}

/** beats (one per script line) + voice timing -> scenes for Remotion. A line that has the same picture as the one before does not re-animate. */
export function timeBeats(beats, voiceLines, durationSec) {
  const n = voiceLines.length;
  const scenes = [];
  for (let i = 0; i < n; i++) {
    const b = cleanBeat(beats[i] || beats[beats.length - 1] || {}, { caption: '' });
    const start = i === 0 ? 0 : +Number(voiceLines[i].start).toFixed(3);
    const end = i < n - 1 ? +Number(voiceLines[i + 1].start).toFixed(3) : +Number(durationSec).toFixed(3);
    const prev = scenes[scenes.length - 1];
    const same = prev && prev.bg === b.bg && prev.chars.map((c) => c.id + c.pose).join() === b.chars.map((c) => c.id + c.pose).join();
    if (same) b.chars = b.chars.map((c) => ({ ...c, enter: 'none' }));
    scenes.push({ ...b, start, end: Math.max(start + 0.4, end), line: i });
  }
  return scenes;
}

/** rough timing without a voice (studio preview before the video is made): ~0.42 s a word, 2.2 s minimum */
export function estimateTiming(lines) {
  let t = 0;
  return lines.map((l) => {
    const d = Math.max(2.2, String(l).split(/\s+/).length * 0.42 + 0.5);
    const r = { start: +t.toFixed(2), end: +(t + d).toFixed(2) };
    t += d;
    return r;
  });
}

/** the creator's own script -> a ready script WITHOUT any AI call: every line stays word for word (one line per row; long rows are split) */
export function ownScriptLocal(text, topic = '') {
  const rows = String(text || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const lines = rows.length >= 5 ? rows.flatMap((r) => (r.split(/\s+/).length > 18 ? splitScript(r) : [r])) : splitScript(text);
  const title = String(topic || '').trim() || keywordOf(lines[0] || '');
  const s = validateScript({
    format_id: 'modern_story',
    hook_text: title,
    lines: lines.map((t) => (DEVANAGARI.test(t) ? { speak: t, show: t } : { show: t })), // Devanagari: voice + subtitle are the same words (no AI transliteration needed)
    cta: 'Follow karo aur share karo',
    caption: `${title}\n\n${lines[lines.length - 1] || ''}`.slice(0, 2000),
    hashtags: ['#sanatandharma', '#hindu', '#mythology', '#bhakti', '#hindustories', '#shorts'],
  });
  s.own = true;
  return s;
}
