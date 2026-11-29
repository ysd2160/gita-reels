// TEST for the cartoon reels. Offline by default (Gemini is mocked, no keys / DB / internet needed).
//   npm run test:cartoon            all offline checks + TypeScript check
//   npm run test:cartoon -- --fast  skip the TypeScript check
//   npm run test:cartoon -- --live  also writes ONE real cartoon script with your Gemini key and lints it (uses 2-3 API calls)
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const LIVE = process.argv.includes('--live');
const FAST = process.argv.includes('--fast');
if (!LIVE) { process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-key'; process.env.HUGGINGFACE_API_KEY = 'hf_test'; process.env.TOGETHER_API_KEY = 'tg_test'; }

let pass = 0, fail = 0;
const t = async (name, fn) => {
  try { await fn(); pass++; console.log(`  ok   ${name}`); } catch (e) { fail++; console.log(`  FAIL ${name}\n       ${String(e.message).split('\n').join('\n       ')}`); }
};

// ---------------------------------------------------------------- a fake Gemini that returns a good 16-line "rahasya" script
const L = (speak, pose, item, scene, badge = '') => ({ speak, pose, item, scene, badge, visual: 'temple' });
const GOOD = {
  format_id: 'rahasya', hook_text: 'जगन्नाथ पुरी के 6 रहस्य',
  lines: [
    L('जगन्नाथ पुरी के 6 *रहस्य*', 'shock', 0, 'a grand ancient Indian temple with a tall spire and red flag at dusk, purple orange sky, empty stone courtyard'),
    L('ये मंदिर चार धाम में से *एक* है।', 'idle', 1, 'a cartoon landscape with four glowing temple icons on a golden path, blue sky, open ground'),
    L('यहाँ हर साल *रथ यात्रा* निकलती है।', 'happy', 1, 'a huge decorated wooden chariot with colourful flags on a wide sandy street, warm sunny sky, empty road', '3 रथ!'),
    L('मूर्तियाँ *नीम* की लकड़ी की हैं।', 'think', 2, 'a neem tree with green leaves and carved wooden logs beside it, soft morning light, plain grass ground'),
    L('कुछ सालों में नई मूर्तियाँ बनती हैं।', 'point', 2, 'a workshop with carved wood blocks and tools on a table, warm yellow lamps, wooden floor'),
    L('पर असली राज़ तो *आगे* है...', 'shock', 0, 'a mysterious glowing doorway in an old stone wall at night, teal mist, stone steps'),
    L('कहा जाता है, महाप्रसाद मिट्टी के *बर्तनों* में बनता है।', 'laugh', 3, 'rows of clay pots stacked on a wood fire in a big temple kitchen, orange glow, brick floor'),
    L('और सबसे ऊपर वाला बर्तन *पहले* पकता है।', 'sad', 3, 'a tall stack of seven clay pots over a fire, smoke rising, dark brick wall, stone floor', '7 बर्तन'),
    L('मान्यता है, शिखर का झंडा रोज़ *बदला* जाता है।', 'point', 4, 'a tall temple spire with a bright orange flag in a blue sky, white clouds, rooftop floor'),
    L('कहा जाता है, इसे बदलने वाले ऊपर *चढ़ते* हैं।', 'happy', 4, 'a long steep stone stair climbing to a temple top under golden clouds, sunrise, stone ground'),
    L('सिंहद्वार पर *लहरों* की आवाज़ नहीं आती।', 'pray', 5, 'a beach with gentle blue waves and a stone gateway in the distance, sunny sky, sandy ground'),
    L('मान्यता है, अंदर जाते ही आवाज़ *बंद* हो जाती है।', 'shock', 5, 'an arched temple gate with soft glowing lamps, warm dusk light, stone floor'),
    L('ये सबसे *हैरान* करने वाली बात है।', 'think', 6, 'a night sky full of stars over a silent temple courtyard, deep blue, plain ground'),
    L('ऐसा क्यों होता है, कोई नहीं जानता।', 'laugh', 6, 'a giant glowing question mark made of lamps on a sandy beach, purple twilight, sand'),
    L('तो आज तुम्हें कौन सा रहस्य सबसे *हैरान* कर गया?', 'point', 0, 'a bright sunrise over a golden temple dome, pink sky, wide courtyard'),
    L('Number लिखो, बताओ ज़रा?', 'happy', 0, 'a colourful festival ground with lanterns and flags, evening glow, plain ground'),
  ],
  cta: 'कौन सा रहस्य? Comment करो', caption: 'कौन सा रहस्य सबसे हैरान करने वाला था?', hashtags: ['#krishna', '#jagannath'],
};
if (!LIVE) {
  globalThis.fetch = async (_url, opts) => {
    if (/huggingface/.test(_url)) return { ok: true, status: 200, headers: { get: () => 'image/png' }, arrayBuffer: async () => new ArrayBuffer(9000), text: async () => '' };
    if (/together/.test(_url)) return { ok: true, status: 200, json: async () => ({ data: [{ b64_json: Buffer.alloc(9000, 7).toString('base64') }] }), text: async () => '' };
    const prompt = JSON.parse(opts.body).contents[0].parts.at(-1).text;
    let out = GOOD;
    if (/Roman-letter Hinglish caption/.test(prompt)) out = { show: prompt.split('\n').filter((l) => /^\d+\./.test(l)).map((l) => l.replace(/^\d+\.\s*/, '').split(/\s+/).map(() => 'x').join(' ')) };
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }), text: async () => '' };
  };
}

const { FORMATS, formatById, isCartoonFormat, pickFormat, lengthPlan, CARTOON_FACTS } = await import('../server/formats.js');
const { generateScript, lintCartoon } = await import('../server/services/scriptwriter.js');
const C = await import('../server/services/cartoon.js');
const { captionLine } = await import('../server/services/voice.js');
const { wordTimings } = await import('../server/services/timeline.js');
const { planScenes, pickToonStyle } = await import('../server/services/pipeline.js');
const { ART_STYLES, buildPrompt } = await import('../server/services/images.js');
const { parseOwnScripts } = await import('../server/services/planner.js');
const { scriptFromText } = await import('../server/services/gemini.js');
const spec = { fmt: formatById('rahasya'), plan: lengthPlan(55, false), recentHooks: [] };

console.log('\nFormats');
await t('rahasya + leela are cartoon formats with structure and fact bank', () => {
  for (const id of ['rahasya', 'leela']) { assert.ok(isCartoonFormat(id), id); assert.ok(formatById(id).structure.length > 100); }
  assert.ok(CARTOON_FACTS.length >= 10);
});
await t('pickFormat modes: cartoon only / story only', () => {
  for (let i = 0; i < 60; i++) { assert.ok(isCartoonFormat(pickFormat({ mode: 'cartoon' }))); assert.ok(!isCartoonFormat(pickFormat({ mode: 'story' }))); }
  assert.ok(FORMATS.some((f) => !f.cartoon));
});

console.log('\nScript writer');
let script;
await t(LIVE ? 'LIVE Gemini writes a cartoon script' : 'cartoon script is generated, numbered and tagged (mock)', async () => {
  script = await generateScript(LIVE ? 'Jagannath Puri ke 6 raaz' : 'Jagannath Puri ke raaz', { formatId: 'rahasya', targetSec: 55 });
  assert.equal(script.cartoon, true);
  assert.ok(script.items >= 4 && script.items <= 7, `items ${script.items}`);
  assert.ok(script.lines.every((l) => C.isPose(l.pose) && l.image), 'every line has a pose + scene');
  assert.ok(script.lines.some((l) => /^रहस्य #\d$/.test(l.tag)), 'sticker tags');
  assert.equal(script.lines[0].tag, '');
});
await t(LIVE ? 'LIVE script passes lintCartoon (prints problems if not)' : 'the good script passes lintCartoon', () => {
  const errs = lintCartoon(script, spec);
  if (LIVE && errs.length) console.log('       lint notes:', errs.join(' | '));
  if (!LIVE) assert.deepEqual(errs, []);
});
await t('lintCartoon catches: same pose, people in scene, broken items, Roman hook', () => {
  const bad = JSON.parse(JSON.stringify(GOOD));
  bad.lines.forEach((l) => { l.pose = 'idle'; });
  bad.lines[2].scene = 'a boy and a girl smiling';
  bad.lines.forEach((l) => { l.item = 0; });
  bad.hookText = 'Jagannath Puri';
  const errs = lintCartoon({ ...bad, hookText: bad.hook_text, lines: bad.lines.map((l) => ({ ...l, show: '', badge: l.badge || '' })) }, spec).join('|');
  assert.match(errs, /poses/); assert.match(errs, /people/); assert.match(errs, /numbered items/);
});
await t('cleanScene / mentionsPeople', () => {
  assert.equal(C.mentionsPeople('a temple with a priest'), true);
  assert.equal(C.mentionsPeople('a temple courtyard at dusk'), false);
  assert.ok(!C.mentionsPeople(C.cleanScene('a temple with a child and a lamp')));
});

console.log('\nYour own scripts (Plan -> "Apni scripts paste karo")');
await t('examples/own-scripts-cartoon.txt parses: 2 dated reels, formats rahasya + leela', async () => {
  const txt = await fs.readFile(path.join(process.cwd(), 'examples', 'own-scripts-cartoon.txt'), 'utf8');
  const { items, warnings } = parseOwnScripts(txt);
  assert.equal(items.length, 2);
  assert.deepEqual(items.map((i) => i.formatId), ['rahasya', 'leela']);
  assert.deepEqual(items.map((i) => i.date), ['2026-11-28', '2026-11-29']);
  assert.ok(items.every((i) => i.scriptText && i.scriptText.split('\n').length >= 12), 'script lines found');
  assert.deepEqual(warnings, []);
});
await t('own text + format rahasya -> cartoon script (poses, scenes, numbered items)', async () => {
  const s = await scriptFromText('बाल कृष्ण के 5 रहस्य। कान्हा का जन्म जेल में हुआ था। उसी रात वसुदेव उन्हें गोकुल ले गए। पूरा सच जानकर हैरान रह जाओगे।', 'बाल कृष्ण के 5 रहस्य', 'short', 'rahasya');
  assert.equal(s.formatId, 'rahasya'); assert.equal(s.cartoon, true);
  assert.ok(s.lines.every((l) => C.isPose(l.pose) && l.image), 'poses + scenes');
  assert.ok(s.lines.some((l) => /^रहस्य #\d$/.test(l.tag)), 'sticker tags');
});
await t('finishCartoonScript repairs a script with no poses / tags (idempotent)', () => {
  const s = { lines: Array.from({ length: 13 }, (_, i) => ({ speak: 'x', pose: '', item: 0, tag: '', scene: '' })) };
  C.finishCartoonScript(s, formatById('rahasya')); const a = JSON.stringify(s);
  C.finishCartoonScript(s, formatById('rahasya'));
  assert.equal(JSON.stringify(s), a);
  assert.ok(s.lines.every((l) => C.isPose(l.pose)) && s.items >= 4 && s.lines.some((l) => l.tag));
});

console.log('\nCaptions, scenes, overlays');
let scenes, total;
await t('Devanagari captions keep the key word (yellow) from the writer', () => {
  const s = { ...script, capScript: 'devanagari' };
  const line = { ...s.lines[1], cap: 'ये मंदिर चार धाम में से *एक* है।', speak: 'ये मंदिर चार धाम में से एक है।', show: '' };
  const cap = captionLine({ ...s, lines: [line] }, 0);
  assert.match(cap, /\*एक\*/); assert.ok(!cap.includes('।'));
  assert.equal(captionLine({ ...s, capScript: 'roman', lines: [{ ...line, show: 'roman text' }] }, 0), 'roman text');
});
await t('planScenes (cartoon limits) + planToonOverlays', () => {
  let tm = 0;
  const vl = script.lines.map((l, i) => { const d = 2 + (i % 3) * 0.7; const o = { start: tm, end: tm + d }; tm += d; o.words = wordTimings(captionLine({ ...script, capScript: 'devanagari' }, i), o.start, o.end); return o; });
  total = tm;
  scenes = C.planToonOverlays(planScenes(vl, total, 'short', { min: 1.8, max: 3.6 }), script);
  assert.ok(scenes.length >= script.lines.length - 2);
  assert.ok(scenes.every((s) => s.end - s.start <= 3.7), 'no scene longer than ~3.6 s');
  assert.ok(scenes.every((s) => C.isPose(s.pose) && (s.side === 'left' || s.side === 'right')));
  assert.ok(scenes.some((s) => s.tag) && scenes.some((s) => s.badge));
  assert.equal(scenes[0].tag, '');
});
await t('planSfx: whoosh+pop per new item, bell near the end, all inside the video', () => {
  const fx = C.planSfx(scenes, total);
  assert.ok(fx.some((f) => f.name === 'whoosh') && fx.some((f) => f.name === 'pop'));
  assert.equal(fx.at(-1).name, 'ding');
  assert.ok(fx.every((f) => f.at >= 0 && f.at < total && f.volume > 0 && f.volume < 1));
});
await t('makeSfx writes valid WAV files', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'sfx-'));
  const files = await C.makeSfx(dir);
  for (const n of ['pop', 'whoosh', 'ding']) { const b = await fs.readFile(files[n]); assert.equal(b.subarray(0, 4).toString(), 'RIFF'); assert.ok(b.length > 4000, n); }
  await fs.rm(dir, { recursive: true, force: true });
});
await t('mascotUrls is empty without PNGs (built-in cartoon is used)', async () => {
  const urls = await C.mascotUrls();
  assert.ok(typeof urls === 'object');
  if (!(await fs.readdir(path.join(process.cwd(), 'assets', 'mascot')).catch(() => [])).some((f) => /\.(png|webp)$/i.test(f))) assert.deepEqual(urls, {});
});

console.log('\nImage providers (free backups when Cloudflare is out)');
await t('Together is picked up from its key, Hugging Face only when you list it, pollinations stays last', async () => {
  const { config } = await import('../server/config.js');
  const old = config.images.providers;
  config.images.providers = ['cloudflare', 'gemini', 'pollinations'];
  const list = (await import('../server/services/images.js')).imageProvidersAvailable();
  config.images.providers = old;
  if (!LIVE) { assert.ok(list.includes('together') && !list.includes('huggingface')); assert.equal(list[list.length - 1], 'pollinations'); }
});
if (!LIVE) {
  const { generateImage } = await import('../server/services/images.js');
  const { config } = await import('../server/config.js');
  for (const prov of ['huggingface', 'together']) {
    await t(`${prov}: request works and the image is saved (mocked network)`, async () => {
      const old = config.images.providers; config.images.providers = [prov];
      const base = path.join(os.tmpdir(), `img-${prov}-${Date.now()}`);
      const r = await generateImage('a temple', base);
      config.images.providers = old;
      assert.equal(r?.provider, prov);
      assert.ok((await fs.stat(r.file)).size > 5000);
    });
  }
}

await t('no AI picture -> built-in vector backdrop that fits the scene (kind + mood), opposite to the mascot', () => {
  assert.deepEqual(C.pickBackdrop('a grand temple with a tall spire at sunrise', 0).kind, 'temple');
  assert.equal(C.pickBackdrop('a river with blue waves at night under stars', 1).mood, 'night');
  assert.equal(C.pickBackdrop('a cozy village kitchen with a clay pot', 2).kind, 'village');
  assert.ok(['temple', 'palace', 'river', 'mountain', 'forest', 'village'].includes(C.pickBackdrop('something else', 7).kind));
  const sc = [{ line: 0, last: 0, start: 0, end: 3, bg: C.pickBackdrop('temple', 0) }, { line: 1, last: 1, start: 3, end: 6, bg: C.pickBackdrop('river', 1) }];
  C.planToonOverlays(sc, { lines: [{ pose: 'idle', item: 1, tag: 'रहस्य #1' }, { pose: 'think', item: 2, tag: 'रहस्य #2' }] });
  for (const x of sc) assert.equal(x.bg.seed % 2, x.side === 'right' ? 0 : 1);
});

console.log('\nLook');
await t('toon style + cartoon art style are wired', () => {
  const st = pickToonStyle({ templateId: 'toon-sunrise' });
  assert.equal(st.variant, 'toon'); assert.equal(st.artStyle, 'toon-flat'); assert.notEqual(st.templateId, 'toon-sunrise');
  const art = ART_STYLES.find((a) => a.id === 'toon-flat');
  assert.ok(art?.cartoon);
  assert.match(buildPrompt(art, 'a temple'), /no people/);
});
await t('mascot art: all 8 poses give valid-looking SVG', async () => {
  const { build } = await import('esbuild');
  const out = path.join(os.tmpdir(), `mascot-${Date.now()}.mjs`);
  await build({ entryPoints: [path.join(process.cwd(), 'src/remotion/mascotArt.ts')], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' });
  const m = await import(`file://${out}`);
  assert.equal(m.POSES.length, 8);
  for (const p of m.POSES) {
    for (const o of [{ blink: 0, talk: 0 }, { blink: 1, talk: 1 }]) {
      const svg = m.mascotSvg({ pose: p, ...o });
      assert.ok(svg.length > 2000, p);
      assert.ok(!/NaN|undefined/.test(svg), `${p} has NaN/undefined`);
      assert.equal((svg.match(/<g[ >]/g) || []).length, (svg.match(/<\/g>/g) || []).length, `${p} unbalanced <g>`);
    }
  }
});

if (!FAST) {
  console.log('\nTypeScript');
  await t('tsc --noEmit (Remotion + editor)', () => { execSync('npx tsc --noEmit', { stdio: 'pipe', cwd: process.cwd() }); });
}

console.log(`\n${fail ? 'FAILED' : 'ALL OK'}: ${pass} passed, ${fail} failed${LIVE ? ' (live mode)' : ' (offline, Gemini mocked)'}`);
process.exit(fail ? 1 : 0);
