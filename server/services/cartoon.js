// CARTOON mode helpers: poses, background-art prompt, which sticker / pose goes on which scene, tiny sound effects, optional own mascot PNGs.
// No network, no database here, so it is safe to import from anywhere (gemini.js, pipeline.js, images.js ...).
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { toWav } from './audio.js';

// keep in sync with POSES in src/remotion/mascotArt.ts
export const POSES = ['idle', 'happy', 'shock', 'think', 'point', 'pray', 'sad', 'laugh'];
export const POSE_HELP = {
  idle: 'calm narrating (flute in hand)',
  happy: 'good news, celebration, arms up',
  shock: 'wow / surprise / "ye kaise?" (hands on cheeks)',
  think: 'a puzzle or a question, finger on chin',
  point: 'look at this key thing! (pointing up)',
  pray: 'devotion, calm, sacred moment (hands together)',
  sad: 'loss, pain, a worried moment (small tear)',
  laugh: 'fun, playful, mischief (Bal-Krishna laughing)',
};
export const isPose = (p) => POSES.includes(p);

export const TOON_TEMPLATES = ['toon-sunrise', 'toon-meadow', 'toon-night']; // palettes in src/remotion/templates.ts

/** art style for the BACKGROUNDS of a cartoon reel. The mascot is NOT drawn by the image model (it would change face in every picture): it is added by Remotion on top. */
export const TOON_PREFIX = 'flat 2D vector cartoon illustration in the style of a children\'s animated Indian mythology series, bold clean outlines, bright cheerful saturated colours, soft gradients, cute expressive characters with big eyes, a full story scene with the characters doing the action, consistent character design';
export const TOON_SUFFIX = 'vertical composition, no text, no letters, no watermark, not a photo, not realistic';

/** the same look for the same character in every picture of a reel (image models forget faces between pictures, so the description is repeated) */
export const CHARACTERS = [
  { re: /\b(krishna|kanha|kanhaiya|kaanha|gopal|bal krishna|little krishna|murlidhar|giridhari)\b/i, look: 'Krishna: cute chubby child with smooth blue skin, big friendly eyes, golden crown with a peacock feather, yellow dhoti, small flute' },
  { re: /\b(yashoda|maiya|mother yashoda)\b/i, look: 'Yashoda maiya: kind village mother in an orange saree with gold bangles' },
  { re: /\b(nand baba|nanda)\b/i, look: 'Nand baba: gentle village chief with a white moustache and turban' },
  { re: /\b(gopi|gopis|milkmaid|milkmaids)\b/i, look: 'gopis: village women in colourful sarees with clay pots' },
  { re: /\b(sudama)\b/i, look: 'Sudama: thin poor brahmin in a simple white dhoti holding a small cloth bundle' },
  { re: /\b(kamsa|kans)\b/i, look: 'Kamsa: angry king in dark robes with a big black crown' },
  { re: /\b(vasudev|vasudeva)\b/i, look: 'Vasudev: young prince in simple robes carrying a baby in a basket' },
  { re: /\b(kaliya)\b/i, look: 'Kaliya: huge black snake with five hoods' },
  { re: /\b(indra)\b/i, look: 'Indra: king of the gods with a golden crown and a lightning bolt' },
  { re: /\b(arjun|arjuna)\b/i, look: 'Arjuna: young warrior prince with a bow, simple golden armour' },
  { re: /\b(duryodhan|duryodhana)\b/i, look: 'Duryodhana: proud prince in red and gold royal clothes with a mace' },
  { re: /\b(draupadi)\b/i, look: 'Draupadi: graceful queen in a blue saree with long black hair' },
  { re: /\b(shiva|shiv|mahadev|bholenath|neelkanth|nilkanth|nataraja)\b/i, look: 'Mahadev: calm blue-grey skinned Lord Shiva with matted hair, crescent moon, a third eye on the forehead, a snake around the neck, holding a trishul' },
  { re: /\b(parvati|gauri)\b/i, look: 'Parvati: gentle goddess in a red saree with a gold crown' },
  { re: /\b(ganesh|ganesha|ganpati)\b/i, look: 'Ganesha: cute elephant-headed boy with big ears, a small trunk and a modak' },
  { re: /\b(nandi)\b/i, look: 'Nandi: friendly white bull' },
  { re: /\b(bhagirath|bhagiratha)\b/i, look: 'Bhagiratha: old sage-king with a long beard in saffron clothes' },
  { re: /\b(kamadeva|kamdev)\b/i, look: 'Kamadeva: young handsome god with a sugarcane bow' },
];
/** who a video is about: 'shiva' | 'krishna' | '' (from the topic + script text). Decides the main character of EVERY picture, so a Mahadev reel never draws Krishna */
export function detectDeity(text) {
  const t = String(text || '');
  const s = (t.match(/महादेव|शिव|भोले|नीलकंठ|शंकर|कैलाश|जटा|mahadev|shiv|shankar|bholenath|neelkanth|kailash/gi) || []).length;
  const k = (t.match(/कृष्ण|कान्हा|कन्हा|गोविंद|यशोदा|गोकुल|वृंदावन|गोवर्धन|दामोदर|मुरली|द्वारका|कालिया|सुदामा|krishna|kanha|yashoda|gokul|vrindavan|govardhan|damodar|dwarka|kaliya|sudama/gi) || []).length;
  return s > k ? 'shiva' : k > s ? 'krishna' : '';
}
const MAIN = { shiva: CHARACTERS.find((c) => /shiva/.test(c.re.source))?.look, krishna: CHARACTERS[0].look };
/** adds the look of every named character (max 3) to a scene prompt; a scene that names nobody gets the video's main deity (never a random blue god) */
export function applyBible(scene, deity = '') {
  const s = String(scene || '');
  let looks = CHARACTERS.filter((c) => c.re.test(s)).map((c) => c.look).slice(0, 3);
  if (deity === 'shiva') looks = looks.filter((l) => !/^Krishna:/.test(l)); // Mahadev videos never draw Krishna
  if (MAIN[deity] && !looks.includes(MAIN[deity]) && (!looks.length || /\b(god|lord|deity|divine|bhagwan|hero)\b/i.test(s))) looks.unshift(MAIN[deity]);
  const extra = deity === 'shiva' ? ' (Lord Shiva has no peacock feather and no flute; he is not Krishna)' : '';
  return looks.length ? `${s}. Character design: ${looks.slice(0, 3).join('; ')}${extra}` : s;
}
export const namesCharacter = (scene) => CHARACTERS.some((c) => c.re.test(String(scene || '')));

const PEOPLE = /\b(person|people|man|men|woman|women|boy|girl|child|children|kid|kids|baby|face|faces|crowd|devotee|devotees|priest|sage|krishna|radha|gopi|gopis|villager|villagers|warrior|king|queen|mother|family|human|figure|silhouette)\b/i;
/** a background prompt must describe a PLACE, not people (the mascot is the only character) */
export const mentionsPeople = (s) => PEOPLE.test(String(s || ''));
export const cleanScene = (s) => String(s || '').replace(PEOPLE, '').replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').trim();

/** a line "of" a list item gets the number sticker; the title line before item 1 and the outro lines after the last item get none */
export function inferItems(lines, wantItems = 0) {
  if (lines.some((l) => l.item > 0)) return lines;
  const n = lines.length;
  const body = Math.max(0, n - 3); // line 0 = title, last 2 = outro
  const items = wantItems || Math.max(1, Math.round(body / 2));
  for (let i = 1; i <= body; i++) lines[i].item = Math.min(items, Math.ceil(i / Math.max(1, body / items)));
  return lines;
}

export function applyTags(lines, tagWord) {
  for (const l of lines) l.tag = tagWord && l.item > 0 ? `${tagWord} #${l.item}` : '';
  return lines;
}

/** makes ANY cartoon script complete (writer output, creator's own text, edited script): valid poses, item numbers, sticker tags. Safe to call again and again */
export function finishCartoonScript(s, fmt) {
  const cycle = ['shock', 'happy', 'think', 'point', 'laugh', 'idle'];
  s.lines.forEach((l, i) => {
    if (!isPose(l.pose)) l.pose = i === 0 ? 'shock' : cycle[i % cycle.length];
    if (l.scene && !l.image) l.image = l.scene;
  });
  if (fmt?.list) {
    if (!s.lines.some((l) => l.item > 0)) inferItems(s.lines);
    for (const l of s.lines) if (!l.tag) l.tag = fmt.tagWord && l.item > 0 ? `${fmt.tagWord} #${l.item}` : '';
    s.items = Math.max(0, ...s.lines.map((l) => l.item || 0));
  } else { s.lines.forEach((l) => { l.item = 0; l.tag = ''; }); s.items = 0; }
  s.cartoon = true;
  s.deity = s.deity || detectDeity([s.topic, s.title, s.hookText, ...s.lines.map((l) => l.speak || l.show || '')].join(' '));
  return s;
}

/** which built-in vector background (src/remotion/ToonBackdrop.tsx) fits a scene prompt: used when no AI picture could be made */
export function pickBackdrop(prompt, i = 0) {
  const p = String(prompt || '').toLowerCase();
  const has = (re) => re.test(p);
  const kind = has(/temple|shrine|spire|mandir|gate|dome|stair/) ? 'temple'
    : has(/palace|court|hall|assembly|royal|chariot|battle|kurukshetra|city|kingdom/) ? 'palace'
    : has(/river|yamuna|ganga|water|wave|beach|sea|lake|boat|ocean|pond|shore/) ? 'river'
    : has(/mountain|hill|parvat|himalaya|kailash|peak|cave|snow|cliff/) ? 'mountain'
    : has(/forest|tree|grove|garden|vrindavan|meadow|grass|kadamba|jungle|flower|pasture/) ? 'forest'
    : has(/kitchen|house|hut|village|pot|matka|butter|room|home|workshop|market|courtyard/) ? 'village'
    : ['village', 'forest', 'temple', 'river', 'mountain', 'palace'][i % 6];
  const mood = has(/night|star|moon|midnight|dark|lamp/) ? 'night' : has(/sunset|dusk|evening|twilight|purple/) ? 'dusk' : has(/sunrise|dawn|morning|golden|warm/) ? 'dawn' : ['day', 'day', 'dawn'][i % 3];
  return { kind, mood, seed: (i * 7 + 3) % 97 };
}

/** pose / sticker / mascot side for every scene (a scene follows the script line it starts with) */
export function planToonOverlays(scenes, script) {
  let side = 'right';
  let lastItem = -1;
  let run = 0;
  for (const sc of scenes) {
    const a = sc.line ?? 0, b = Math.max(a, sc.last ?? a);
    const first = script.lines[a] || {};
    const range = script.lines.slice(a, b + 1);
    sc.pose = isPose(first.pose) ? first.pose : 'idle';
    sc.item = first.item || 0;
    sc.tag = first.tag || '';
    sc.badge = (range.find((l) => l.badge) || {}).badge || '';
    if (sc.item !== lastItem) { side = side === 'left' ? 'right' : 'left'; lastItem = sc.item; run = 0; } else if (++run % 4 === 0) side = side === 'left' ? 'right' : 'left';
    sc.side = side;
    if (sc.bg) sc.bg.seed = sc.bg.seed - (sc.bg.seed % 2) + (side === 'right' ? 0 : 1); // landmark on the side opposite to the mascot
  }
  return scenes;
}

/** own mascot PNGs: assets/mascot/<pose>.png (transparent background). Missing poses use idle.png (or the first file) so the character never changes style mid-video. {} = use the built-in cartoon */
export async function mascotUrls() {
  const dir = path.join(config.paths.assets, 'mascot');
  const found = {};
  try {
    for (const f of await fs.readdir(dir)) {
      const m = /^([a-z]+)\.(png|webp)$/i.exec(f);
      if (m && isPose(m[1].toLowerCase())) found[m[1].toLowerCase()] = `${config.baseUrl}/assets/mascot/${encodeURIComponent(f)}`;
    }
  } catch { /* no own mascot: the built-in one is used */ }
  const keys = Object.keys(found);
  if (!keys.length) return {};
  const fallback = found.idle || found[keys[0]];
  return Object.fromEntries(POSES.map((p) => [p, found[p] || fallback]));
}

// ---------------------------------------------------------------- sound effects (synthesised: royalty free, no files to download)
const RATE = 32000;
const TAU = Math.PI * 2;
const toPcm = (f) => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = Math.max(-32767, Math.min(32767, Math.round(f[i] * 32767))); return o; };

function popSound() { // a bubbly "pop": short falling sine
  const N = Math.floor(0.2 * RATE), x = new Float32Array(N);
  let ph = 0;
  for (let n = 0; n < N; n++) { const t = n / RATE; ph += TAU * (1000 * Math.exp(-t * 14) + 260) / RATE; x[n] = Math.sin(ph) * Math.exp(-t * 20) * Math.min(1, n / 40) * 0.9; }
  return x;
}
function whooshSound() { // filtered noise that swells and fades
  const N = Math.floor(0.5 * RATE), x = new Float32Array(N);
  let s = 12345, lp = 0, lp2 = 0;
  for (let n = 0; n < N; n++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const w = (s / 4294967296) * 2 - 1, t = n / N;
    const a = 0.05 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 2; // cut-off sweeps up
    lp += a * (w - lp); lp2 += a * (lp - lp2);
    x[n] = lp2 * Math.sin(Math.PI * t) * 1.8;
  }
  return x;
}
function dingSound() { // a soft bell
  const N = Math.floor(1.1 * RATE), x = new Float32Array(N);
  for (let n = 0; n < N; n++) { const t = n / RATE; x[n] = (Math.sin(TAU * 1318 * t) * 0.6 + Math.sin(TAU * 1975 * t) * 0.3 + Math.sin(TAU * 2637 * t) * 0.12) * Math.exp(-t * 4.2) * Math.min(1, n / 60) * 0.7; }
  return x;
}

/** writes sfx_pop.wav / sfx_whoosh.wav / sfx_ding.wav into dir; returns { pop, whoosh, ding } file paths */
export async function makeSfx(dir) {
  await fs.mkdir(dir, { recursive: true });
  const files = {};
  for (const [name, fn] of [['pop', popSound], ['whoosh', whooshSound], ['ding', dingSound]]) {
    const file = path.join(dir, `sfx_${name}.wav`);
    await fs.writeFile(file, toWav(toPcm(fn()), RATE));
    files[name] = file;
  }
  return files;
}

/** where the effects play: a whoosh + pop when a new numbered item starts, a pop on every badge, a bell on the closing question */
export function planSfx(scenes, durationSec) {
  const out = [];
  let prevItem = 0;
  for (const sc of scenes) {
    const newItem = sc.item > 0 && sc.item !== prevItem;
    if (newItem) {
      out.push({ name: 'whoosh', at: +Math.max(0, sc.start - 0.1).toFixed(2), volume: 0.2 });
      out.push({ name: 'pop', at: +(sc.start + 0.06).toFixed(2), volume: 0.36 });
    } else if (sc.badge) out.push({ name: 'pop', at: +(sc.start + 0.35).toFixed(2), volume: 0.3 });
    if (sc.item > 0) prevItem = sc.item;
  }
  out.push({ name: 'ding', at: +Math.max(0, durationSec - 2.4).toFixed(2), volume: 0.3 });
  return out;
}
