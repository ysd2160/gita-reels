// Script engine for 25-40 s reels (built for retention: instant hook, re-hooks, a picture per line, a loopable ending).
// - every video is a STORY (modern story / Mahabharat story / dialogue / twist / mystery); no shlok, no chant
// - picks teaching candidates (grounding) that were NOT used recently
// - writes draft -> editor polish -> automatic quality check (word count, banned phrases, weak hook, repeated hook)
import { config } from '../config.js';
import { FACT_BANK, cartoonFacts, PILLARS, cartoonTargetSec, formatById, hookStyleById, lengthPlan, pickFormat, pickHookStyle, pillarById, randomTargetSec } from '../formats.js';
import { POSES, POSE_HELP, applyTags, detectDeity, inferItems, isPose, namesCharacter } from './cartoon.js';
import { candidateVerses, verseById } from '../verses.js';
import { asContents, callGemini, validateScript, ensureVoiceText, LANGUAGE_RULES } from './gemini.js';

export const BANNED = [
  'aaj ke fast-paced', 'in today', 'yaad rakhiye', 'dosto', 'namaste', 'ultimately', 'at the end of the day', 'life ek journey', 'zindagi ek safar',
  'sabse pehle', 'toh chaliye', 'chaliye shuru', 'is video mein', 'aaj hum baat karenge', 'hum sab jaante hain', 'kya aap jaante hain', 'dhyan se suniye',
  'har insaan ke jeevan mein', 'jeevan mein safal', 'positive socho', 'universe',
];

export const BANNED_HI = [
  'दोस्तों', 'नमस्ते', 'याद रखिए', 'आज के फास्ट', 'तो चलिए', 'चलिए शुरू', 'इस वीडियो में', 'आज हम बात करेंगे', 'क्या आप जानते हैं', 'ध्यान से सुनिए',
  'सबसे पहले', 'हम सब जानते हैं', 'हर इंसान के जीवन में', 'जीवन में सफल', 'ज़िंदगी एक सफ़र', 'ज़िंदगी एक सफर', 'जिंदगी एक सफर', 'पॉज़िटिव सोचो', 'पॉजिटिव सोचो',
];
// heavy Sanskrit-style words the narrator must not use (the voice and the viewer both get lost)
export const HEAVY_HI = ['चिंतन', 'व्याकुल', 'मनःस्थिति', 'अत्यंत', 'प्रयत्न', 'इत्यादि', 'परंतु', 'किंतु', 'अतः', 'निरंतर', 'आत्मविश्वास', 'दूरभाष', 'पुनः', 'रात्रि'];

const IMAGE_MOOD = {
  modern_story: 'cinematic scenes of modern Indian life told as a story: night city, rain on a window, a phone glowing in the dark, a desk lamp, an empty road, train platform; people only as silhouettes from behind or hands; keep the same main colours across the story',
  epic_story: 'painterly cinematic scenes of the story, ancient India, warm firelight or dusk, silhouettes, chariots, banners, battlefield dust, no close-up faces',
  dialogue: 'two silhouettes (a chariot warrior and Krishna) in a vast battlefield dusk, then modern symbolic scenes for the modern doubts',
  twist_story: 'cinematic story scenes with a quiet mood, then one striking symbolic image for the twist (an opening door, light through a crack, a clock stopping); silhouettes only',
  mystery: 'dark moody symbolic visuals: old manuscripts, temple stone, mist, lamps, stars, battlefield dust; a sense of secret',
};

const wordsOf = (s) => String(s || '').replace(/\*/g, '').split(/\s+/).filter(Boolean);
const txt = (l) => l.speak || l.show || '';
const norm = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const jaccard = (a, b) => {
  const A = new Set(norm(a).split(' ').filter((w) => w.length > 2)), B = new Set(norm(b).split(' ').filter((w) => w.length > 2));
  if (!A.size || !B.size) return 0;
  let i = 0; A.forEach((w) => B.has(w) && i++);
  return i / (A.size + B.size - i);
};

export const spokenWords = (script) => script.lines.reduce((n, l) => n + wordsOf(txt(l)).length, 0);
/** rough length of the finished video in seconds */
export const estimateSec = (script) => Math.round(spokenWords(script) / 2.4 + 2 + (script.verseId ? 12.5 : 0));

// ------------------------------------------------------------------ quality check
export function lintScript(script, spec) {
  const errors = [];
  const { fmt, plan, recentHooks = [], recentVerseIds = [] } = spec;
  const n = spokenWords(script);
  if (n < plan.min * 0.9) errors.push(`Too short: ${n} spoken words, need ${plan.min}-${plan.max} (add real content, not filler)`);
  if (n > plan.max * 1.1) errors.push(`Too long: ${n} spoken words, need ${plan.min}-${plan.max} (cut the weakest lines)`);
  if (script.lines.length < plan.minLines || script.lines.length > plan.maxLines) errors.push(`Use ${plan.minLines}-${plan.maxLines} lines (now ${script.lines.length})`);
  const hookWords = wordsOf(script.hookText).length;
  if (hookWords > 9) errors.push(`hook_text has ${hookWords} words, max 8`);
  const longLine = script.lines.findIndex((l) => wordsOf(txt(l)).length > 12);
  if (longLine >= 0) errors.push(`Line ${longLine + 1} is longer than 12 words; split it (one picture per line)`);
  const firstWords = wordsOf(txt(script.lines[0] || {})).length;
  if (firstWords > 9) errors.push(`The FIRST line has ${firstWords} words; it is the hook and must be 8 words or fewer so it is spoken in under 2.5 seconds`);
  if (/^\s*(ek (baar|din|ladka|ladki)|एक (बार|दिन|लड़का|लड़की)|kal raat|कल रात)/i.test(txt(script.lines[0] || {}))) errors.push('The first line starts like a slow story intro; start INSIDE the tensest moment instead');
  const text = norm(script.lines.map(txt).join(' ') + ' ' + script.hookText);
  const hit = [...BANNED, ...BANNED_HI].filter((b) => text.includes(norm(b)));
  if (hit.length) errors.push(`Banned generic phrases used: ${hit.join(', ')}`);
  const heavy = HEAVY_HI.filter((w) => text.includes(norm(w)));
  if (heavy.length) errors.push(`Heavy / shuddh Hindi words used: ${heavy.join(', ')}. Use simple everyday spoken words instead`);
  const romanLines = script.lines.filter((l) => l.speak && !/[\u0900-\u097F]/.test(l.speak)).length;
  if (romanLines > script.lines.length * 0.3) errors.push('The "speak" lines must be written in Devanagari (Hindi words) + Latin (English words), not in Roman Hindi');
  const seen = new Set();
  for (const l of script.lines) { const k = norm(txt(l)); if (seen.has(k)) { errors.push('Two lines are identical'); break; } seen.add(k); }
  const first = txt(script.lines[0] || {});
  const sim = Math.max(0, ...recentHooks.map((h) => Math.max(jaccard(h, script.hookText), jaccard(h, first))));
  if (sim >= 0.5) errors.push('Hook is too similar to a recent video; make it a completely different angle');
  if (/\b(shlok|sloka|shloka|sanskrit|verse|adhyay)\b|\bbg[- ]?\d|श्लोक/i.test(text)) errors.push('Do not mention shlok / verse / Sanskrit / adhyay anywhere: tell a story instead');
  if (!/[?!…]|\.{3}/.test(txt(script.lines.at(-1) || {}))) errors.push('Last line should leave a question / open loop');
  return errors;
}

// ------------------------------------------------------------------ prompts
const CRAFT = `
STORYTELLING RULES (every video is ONE STORY, not a lecture; the previous videos felt generic and AI-made, these rules fix that)
1. STORY FIRST: the video has a beginning, middle and end: a person (or Arjun / Karn / Krishna), what they want, what goes wrong, the turning point, the result. The viewer must keep thinking \"phir kya hua?\".
2. TELL IT IN SCENES, present tense: \"Raat ke 2 baje, Rohit ne phir uska chat khola.\" Never summarise (\"wo bahut pareshan tha\"); show it with a time, an object, a place, a spoken line. At least 4 concrete scene details.
3. HOOK = drop into the story at its most tense moment, 8 words or fewer. Never a greeting, never \"aaj hum baat karenge\", never a general statement.
4. CHARACTER: give the main character a name and ONE specific detail so the viewer sees themselves. (Modern stories are clearly fictional: \"Rohit naam ka ek ladka...\".)
5. TURN + RE-HOOK around the middle (\"Par tabhi...\" / \"Phir ek cheez badli...\"). Every line adds something NEW (a fact, an image, an emotion); never repeat an idea in other words.
6. THE LESSON IS SHOWN BY WHAT HAPPENS and said only ONCE, in one short line near the end (the line people will screenshot). No sermon, no \"hume seekhna chahiye\", no list of advice. Krishna / the Gita may appear only INSIDE the story (a memory, someone's advice, Krishna as a character) in plain Hinglish.
7. NO SHLOK, NO SANSKRIT, NO VERSE NUMBERS, NO CHANTING anywhere. Do not write the words shlok / verse / adhyay.
8. VOICE: one friend talking to ONE person at night. Use \"तुम\". Simple everyday Hindi a 22-year-old Indian speaks (see LANGUAGE below), never textbook Hindi. Short punchy lines (4-12 words, average 8), fragments are fine. No preaching, no \"dosto\".
9. LOOPABLE ENDING: the last line closes the story AND leaves a question or open loop that makes people comment or rewatch. Do NOT say \"follow karo\" in spoken lines (the on-screen \"cta\" field does that).
10. FAITH & HONESTY: stay faithful to the teaching given below. Never invent a quote, a number or a historical \"fact\". Use only well-known Mahabharat / Gita episodes. No medical, therapy or guarantee claims. Respectful tone about Krishna and the Gita.
11. BANNED phrases: ${BANNED.join(' | ')} | ${BANNED_HI.join(' | ')}.
12. ANTI-CLICHE: never use the template \"Tum X nahi ho, tum bas Y ho\" or \"Ye X nahi, Y hai\" more than once per script, never end with a generic \"Kya tum bhi...?\". Say something only THIS story could say.
13. GOLD STANDARD for energy (match the specificity, rhythm and story flow, never copy the words; this is also how the "speak" text must look):
   hook_text (Roman): \"Usne 11 baar resume bheja.\"
   \"उसने 11 बार resume भेजा। एक भी जवाब नहीं।\"
   \"अमन, 24 साल। कमरे में laptop और ठंडी चाय।\"
   \"पापा का call आया। उसने उठाया *नहीं*।\"
   \"रात के 1 बजे, बस screen को घूर रहा था।\"
   \"तभी दोस्त का message आया: Result तुम्हारे हाथ में नहीं, कोशिश है।\"
   \"पर तभी एक बात *चुभ* गई।\"
   \"उसने 12वाँ resume भेजा। इस बार 3 गलतियाँ ठीक करके।\"
   \"जवाब फिर भी नहीं आया। पर अब वो *डर* नहीं रहा था।\"
   \"कोशिश हमेशा तुम्हारे हाथ में थी। Result कभी नहीं।\"
   \"14वें दिन एक mail आई। Subject line में बस एक शब्द...\"
   Notice: a named person, real numbers, tiny actions, a turn, a short lesson line, an open ending.`;

const VIRAL = `
RETENTION RULES (most viewers swipe away in 1.5 seconds; the next second must always earn the one after it)
V1. The FIRST spoken line is the hook: 8 words or fewer, spoken in under 2.5 seconds, and it starts INSIDE the tensest moment (a spoken line, a number, an object, a contradiction). No setup, no name introduction, no greeting, no \"ek baar ki baat hai\".
V2. The first line must plant a question in the viewer's head (kaun? kyun? phir kya hua?). The answer must NOT arrive before about 60% of the video.
V3. RE-HOOK every 7-9 seconds (about every 3rd line): a new detail, a small twist or a short \"Par...\" line, so nobody drifts away in the middle.
V4. ONE PICTURE PER LINE: every line is easy to illustrate with a single image, max 12 words (average 7-8), never two ideas in one line. A new image appears every 2-4 seconds, so write lines that are 2-4 seconds when spoken.
V5. Cut everything that does not move the story forward: no warm-up, no filler, no repeated idea. Shorter beats padded.
V6. RELATABLE IN 5 SECONDS: the viewer should think \"ye to mera hi hai\": late-night phone, an ignored message, a friend's success, a parent's call, a rejected application, last seen. Specific beats general.
V7. FEEL FIRST, WISDOM LAST: make them feel pain, hope or relief first. The Krishna / Gita idea arrives only in the LAST 2-3 lines, as ONE simple plain sentence, never as a lecture.
V8. LOOP: the last line reconnects to the first line (echo its key word or image, or answer it so the opening line feels new when it replays) OR ends on a question the viewer wants to answer about THEIR OWN life in the comments (\"Tumne aakhri baar kab ...?\").`;

const FIELDS = `
FIELDS
- "speak": the line exactly as the narrator says it, in Devanagari (Hindi words) + Latin (English words), see LANGUAGE above. Write it to be spoken: commas / \"।\" / \"...\" where a human pauses. Wrap exactly 1 key emotional word per line in *asterisks*, e.g. \"तुम *overthink* नहीं कर रहे\". Do NOT write a Roman version: the Roman caption is generated automatically.
- "image": English prompt for an AI image generator for that line: concrete scene + lighting + mood, 15-30 words. NO close-up faces (silhouettes from behind, hands, symbolic objects, landscapes). Consecutive lines must look DIFFERENT. No text or letters in the image.
- "visual": 2-4 word stock-footage search fallback.`;

const verseBlock = (list) => list.map((v) => `- ${v.id} | ${v.ref} | themes: ${v.themes}\n    meaning: ${v.meaning}`).join('\n');

function draftPrompt(topic, spec, notes) {
  const { fmt, plan, cands, recentHooks } = spec;
  const grounding = fmt.shlok
    ? `VERSE CANDIDATES (pick EXACTLY ONE id that fits best; it will be chanted in Sanskrit by the narrator, so never write the Sanskrit yourself; stay faithful to its meaning):\n${verseBlock(cands)}`
    : `GROUNDING TEACHINGS (base the lesson on 1-2 of these ideas so the content stays faithful to the Gita; do NOT quote verse numbers or Sanskrit; put the id of the main one in "grounding_id"):\n${verseBlock(cands)}`
      + (fmt.id === 'mystery' ? `\n\nFACT BANK (use only these facts or facts you are 100% sure about):\n${FACT_BANK.map((f) => `- ${f}`).join('\n')}` : '');
  return `You are the head writer of a Hindi/Hinglish faceless spiritual short-video channel "Bhagavad Gita For Modern Problems" (Instagram Reels / YouTube Shorts, audience: Indians aged 18-35).

TOPIC: ${topic}
${spec.pillar ? `CONTENT PILLAR: "${spec.pillar.label}" - ${spec.pillar.desc}. Keep the story inside this pillar.` : `CONTENT PILLAR: the channel only talks about these 3 pillars: ${PILLARS.map((p) => `${p.id} (${p.label})`).join(' | ')}. Pick the one that fits the topic and return its id in "pillar".`}
HOOK STYLE FOR THIS VIDEO: ${spec.hookStyle.label}, for example "${spec.hookStyle.ex}" (inspiration only, write your own, specific to this topic).
${notes ? `CREATOR'S NOTES FOR THIS VIDEO (follow them): ${notes}\n` : ''}FORMAT: "${fmt.label}" - ${fmt.desc}
STRUCTURE: ${fmt.structure}
Hook flavour examples for this format (inspiration only, do NOT copy): ${fmt.hooks.map((h) => `"${h}"`).join(' / ')}

LENGTH: the finished video must run about ${plan.sec} seconds (short on purpose: it should loop). So write ${plan.min}-${plan.max} spoken words in total (target ${plan.target}) across ${plan.minLines}-${plan.maxLines} lines.${fmt.shlok ? ' (The chanted verse adds about 12 seconds by itself, already counted.)' : ''}
Do NOT reuse or paraphrase these recent hooks:
${recentHooks.length ? recentHooks.slice(0, 12).map((h) => `- ${h}`).join('\n') : '(none)'}

${grounding}
${CRAFT}
${VIRAL}
${LANGUAGE_RULES}
${FIELDS}
- Image mood for this format: ${IMAGE_MOOD[fmt.id] || IMAGE_MOOD.classic}

Return JSON ONLY:
{
  "format_id": "${fmt.id}",
  "verse_id": ${fmt.shlok ? '"bg-2-47"' : 'null'},
  "grounding_id": ${fmt.shlok ? 'null' : '"bg-2-47"'},
  "hook_text": "max 7 words, Roman Hinglish, big on-screen title in the first 2 seconds (it must make a stranger stop scrolling)",
  "pillar": "${spec.pillar ? spec.pillar.id : 'overthinking | career | relationships'}",
  "hook_style": "${spec.hookStyle.id}",
  "lines": [ { "speak": "...", "image": "...", "visual": "..." } ],
  "shlok_line_index": ${fmt.shlok ? '4' : 'null'},
  "cta": "max 6 words on-screen end text, different style each time (comment prompt / save / follow for part 2)",
  "caption": "1-2 line post caption ending with a question",
  "hashtags": ["#bhagavadgita", "..."]
}
${fmt.shlok ? '"shlok_line_index" = 0-based index of the line AFTER which the Sanskrit verse is chanted; that line must lead naturally into it (e.g. "Shri Krishna ne Gita mein kaha tha...").' : 'No chant in this format: verse_id must be null and shlok_line_index null.'}
hashtags: 8-10, mix broad and topic-specific.`;
}

function polishPrompt(draft, spec, issues) {
  const { fmt, plan, cands } = spec;
  return `You are a ruthless short-form video editor and Hindi copywriter. Below is a DRAFT reel script (JSON), format "${fmt.label}". Make it genuinely better, not just reworded.

CHECKLIST
1. Hook: would a stranger stop scrolling within 2 seconds? If not, rewrite it sharper (max 8 words, specific, tension).
2. Delete every generic motivational-poster sentence; replace with a concrete human moment or a vivid detail.
3. Keep ${plan.min}-${plan.max} spoken words and ${plan.minLines}-${plan.maxLines} lines, every line max 12 words, no two lines saying the same thing.
4. Rhythm: mix 3-word lines with 9-word lines. There must be a mini re-hook near the middle and exactly one screenshot-worthy line.
5. The last line must make people comment or rewatch (question / loop back to the hook).
6. Faithfulness: ${fmt.shlok ? 'keep one verse_id from the candidates below and make sure the line before the chant leads into it naturally; meaning must stay faithful.' : 'stay faithful to the grounding teaching; no invented facts or quotes. verse_id stays null.'}
7. Every "image" prompt matches its line's emotion, no close-up faces, consecutive images differ. Keep "*word*" emphasis (1 per line). Keep the field name "speak" and keep it in Devanagari + English-in-Latin (never Roman Hindi); keep it plain everyday spoken Hindi, replace any heavy / bookish word with the simple one.
8. STORY CHECK: is it still ONE story with a named character, scenes, a turn near the middle and a result? If any part turned into advice or a lecture, rewrite it as a scene. No word like shlok / verse / Sanskrit.
9. RETENTION CHECK: the first line is 8 words or fewer and starts inside the tensest moment; there is a re-hook every ~3 lines; every line is ONE easy-to-picture idea of 12 words or fewer; the Gita / Krishna idea appears only in the last 2-3 lines in one plain sentence; the last line loops back to the first or asks about the viewer's own life.
10. Keep the same JSON schema and field names (keep "pillar" and "hook_style" as they are).
${issues.length ? `\nKNOWN PROBLEMS THAT MUST BE FIXED:\n${issues.map((i) => `- ${i}`).join('\n')}\n` : ''}
${fmt.shlok ? `Verse candidates:\n${verseBlock(cands)}\n` : ''}
DRAFT:
${JSON.stringify(draft)}

Return the improved script as JSON ONLY.`;
}


// ================================================================== CARTOON formats (rahasya list / leela): bright cartoon explainer with a mascot
const CARTOON_CRAFT = `
CARTOON EXPLAINER RULES (this is NOT a lecture and NOT a sad late-night story: it is a bright, wonder-filled cartoon for Instagram Reels / YouTube Shorts; every line becomes ONE full cartoon painting of the story, like a children's animated mythology series, and the viewer sees a new picture every ~3 seconds)
C1. HOOK: line 1 must stop a stranger within 2 seconds: a surprising number or claim, or a question they cannot answer ("जगन्नाथ पुरी के 7 रहस्य", "कन्हा ने माखन चुराया। पर *क्यों*?"). Max 8 words. hook_text = the same idea as a big on-screen title (max 7 words, written in Devanagari).
C2. ONE FACT PER LINE, ONE PICTURE PER LINE: every line is ONE clear idea of 5-11 words that can be drawn as ONE cartoon scene. Never two facts in one line. Line lengths should vary (a 4-word punch line next to a 10-word line).
C3. WONDER TONE: simple everyday Hindi, like telling an amazing story to a curious child; short punchy lines; a little humour is welcome. Never preach, never "हमें सीखना चाहिए", no sermon, no lecture.
C4. SPECIFIC BEATS GENERIC: real names, real objects (matka, rassi, bansuri, Govardhan, rath, neem ki lakdi), real numbers. Never filler like "Krishna बहुत प्यारे थे" or "ये बहुत खास है".
C5. RE-HOOK: around the middle one line must reset curiosity ("पर असली राज़ तो आगे है...") so nobody swipes away halfway.
C6. ENDING: the last 2 lines = one short feeling / meaning line + a QUESTION that makes people comment. Do NOT say like / follow / subscribe in the spoken lines (the on-screen "cta" field does that).
C7. FAITH & FACTS: respectful about Krishna and every deity, never mock any religion. Use ONLY facts from the FACT BANK or facts you are 100% sure are widely known. A popular belief is written with "कहा जाता है" or "मान्यता है". NEVER invent a number, a name, a quote, a date or a miracle. No medical / money / guarantee claims.
C8. BANNED phrases: ${BANNED.join(' | ')} | ${BANNED_HI.join(' | ')}.
C9. GOLD STANDARD (match the rhythm, never copy the words):
   hook_text: "कन्हा ने माखन क्यों चुराया?"
   "कन्हा ने माखन चुराया। पर *क्यों*?"            pose think
   "सुबह-सुबह, गोकुल की एक रसोई। ऊपर लटका था एक मटका।"   pose idle
   "छोटे कन्हा उस तक पहुँच नहीं पाते थे।"            pose sad
   "तो उसने दोस्तों की *सीढ़ी* बना ली!"              pose laugh
   "लोग कहते हैं, बस शरारत थी। पर कहानी कुछ और है..."   pose point
   Notice: a question hook, one object per line, a small twist, a re-hook, simple words.`;

const DEITY_RULE = (d) => (d === 'shiva' ? 'MAIN CHARACTER: Mahadev (Lord Shiva). EVERY scene picture shows Mahadev (or the other characters of this story: Parvati, Ganesha, Nandi, Bhagiratha ...). NEVER show or mention Krishna in the pictures or in the words.' : d === 'krishna' ? 'MAIN CHARACTER: Krishna (child Krishna when the story is from his childhood). Never show Mahadev unless the story itself needs him.' : 'MAIN CHARACTER: the deity / hero of the topic. Every picture shows the characters of THIS story only; never add Krishna or Mahadev unless the topic is about them.');
const SCENE_EXAMPLE = (d) => (d === 'shiva' ? 'Mahadev sitting in deep meditation on a snowy Kailash peak, a snake around his neck and the crescent moon glowing in his hair, calm blue-grey light, Nandi resting nearby' : 'little Krishna standing on a wooden stool stretching up to a clay butter pot hanging on a rope, laughing, in a cosy village kitchen, warm morning light, Yashoda maiya sleeping in the background');
const CARTOON_FIELDS = (deity) => `
FIELDS (per line)
- "speak": the line exactly as the narrator says it, in Devanagari (Hindi words) + Latin (English words), see LANGUAGE above. Commas / "।" / "..." where a human pauses. Wrap exactly 1 key word per line in *asterisks* (it is shown in yellow on screen). No Roman Hindi.
- "pose": the mascot's emotion for this line, ONE of: ${POSES.map((p) => `${p} (${POSE_HELP[p]})`).join(' | ')}. Use at least 4 different poses in the video and never the same pose in 3 lines in a row. The first line is usually shock or think, the last line usually point, think or happy.
- "scene": English prompt for the cartoon PICTURE of this line, 20-35 words: WHO is in it (always use the exact character names: Krishna, Yashoda maiya, gopis, Mahadev, Parvati, Ganesha, Arjuna ...), what they are DOING (a clear action and a clear emotion on the faces), WHERE (the place), the key objects, the light and colour mood. Example (another story, do NOT copy): "${SCENE_EXAMPLE(deity)}". Show the story literally, one moment per picture, with cute expressive cartoon characters. Every line a DIFFERENT moment / angle / colour mood from its neighbours. No text or letters in the picture.
- "badge": OPTIONAL, at most 3 words (Devanagari or digits), a punchy sticker for the single most surprising line of an item, e.g. "18 साल बंद!". At most 4 badges in the whole video, usually fewer. Empty string when not needed.
- "visual": 2-4 word stock-footage search fallback (rarely used).`;

const factBlock = (fmt, deity = '') => `\nFACT BANK (use only these facts or facts you are 100% sure are widely known; [M] = popular belief, say "कहा जाता है"):\n${cartoonFacts(deity).map((f) => `- ${f}`).join('\n')}${fmt.id === 'leela' ? `\n- Also well-known Mahabharat / Bhagavatam episodes that the topic itself names.` : ''}`;

function cartoonDraftPrompt(topic, spec, notes) {
  const { fmt, plan, recentHooks, deity } = spec;
  return `You are the head writer of a Hindi/Hinglish faceless mythology channel (Krishna, Mahadev, Mahabharat) for Instagram Reels / YouTube Shorts (audience: Indians aged 12-45, families, bhakti + curiosity). Every video is a CARTOON explainer told as full cartoon paintings, one per line.

TOPIC: ${topic}
${notes ? `CREATOR'S NOTES FOR THIS VIDEO (follow them): ${notes}\n` : ''}FORMAT: "${fmt.label}" - ${fmt.desc}
STRUCTURE: ${fmt.structure}
Hook flavour examples (inspiration only, do NOT copy): ${fmt.hooks.map((h) => `"${h}"`).join(' / ')}

LENGTH: the finished video must run about ${plan.sec} seconds. Write ${plan.min}-${plan.max} spoken words in total (target ${plan.target}) across ${plan.minLines}-${plan.maxLines} lines.${fmt.list ? ` Use ${fmt.items.join(' or ')} items (${fmt.items[0]} is ideal for this length).` : ''} It is a FAST reel: every line carries a fact, no filler.
Do NOT reuse or paraphrase these recent hooks:
${recentHooks.length ? recentHooks.slice(0, 12).map((h) => `- ${h}`).join('\n') : '(none)'}
${factBlock(fmt, deity)}
${DEITY_RULE(deity)}
${CARTOON_CRAFT}
${LANGUAGE_RULES}
${CARTOON_FIELDS(deity)}
${fmt.list ? '- "item": the number of the list item this line belongs to (1..N). The title line (line 1) and the closing lines get "item": 0. Each item has 2 (at most 3) consecutive lines. The number sticker is added automatically, do not write it in "speak".' : '- "item": always 0 for this format.'}

Return JSON ONLY:
{
  "format_id": "${fmt.id}",
  "hook_text": "max 7 words, Devanagari, the big title shown in the first 3 seconds",
  "lines": [ { "speak": "...", "pose": "shock", "scene": "...", "item": 0, "badge": "", "visual": "..." } ],
  "cta": "max 6 words, Devanagari + English, on-screen end text that makes people comment (e.g. \\"कौन सा रहस्य? Comment करो\\")",
  "caption": "1-2 line post caption ending with a question",
  "hashtags": ["#krishna", "..."]
}
hashtags: 8-10, mix broad (#krishna #bhakti #mahabharat) and topic-specific.`;
}

function cartoonPolishPrompt(draft, spec, issues) {
  const { fmt, plan, deity } = spec;
  return `You are a ruthless short-form video editor and Hindi copywriter. Below is a DRAFT script (JSON) for a bright, FAST 30-second CARTOON explainer reel, format "${fmt.label}". Make it genuinely better, not just reworded.

CHECKLIST
1. Hook: would a stranger stop scrolling within 2 seconds? Surprising number / claim / unanswerable question, max 8 words. If it is generic, rewrite it sharper.
2. Delete every generic sentence ("बहुत खास", "बहुत प्यारे"); replace it with a concrete object, name or number. One fact per line, 5-11 words, vary the rhythm.
3. Keep ${plan.min}-${plan.max} spoken words and ${plan.minLines}-${plan.maxLines} lines.
4. ${fmt.list ? `Items: ${fmt.items.join(' or ')} items, 2 lines each, numbered 1..N in "item" (title line and closing lines have item 0); the STRONGEST item is last; item 1 already surprises.` : 'The answer is NOT given in the first lines; there is a re-hook near the middle and the real reason lands around 70%.'}
5. Facts: remove or soften anything that is not in the FACT BANK and not 100% certain (use "कहा जाता है"). No invented numbers, names or miracles. Respectful tone.
6. Every "scene" is a FULL cartoon picture (named characters doing one clear action with a clear emotion, in a place, 20-35 words) that shows exactly what the line says, and differs from its neighbours. Every "pose" is one of: ${POSES.join(', ')}; at least 4 different poses, never 3 identical in a row.
7. "speak" stays Devanagari + English-in-Latin (never Roman Hindi), plain everyday spoken Hindi, exactly 1 *asterisk* word per line. Max 4 non-empty "badge" values, each max 3 words.
8. The last 2 lines = a feeling / meaning line + a question that makes people comment. No "like / follow" in spoken lines.
9. Keep the same JSON schema and field names.
${DEITY_RULE(deity)}
${issues.length ? `\nKNOWN PROBLEMS THAT MUST BE FIXED:\n${issues.map((i) => `- ${i}`).join('\n')}\n` : ''}${factBlock(fmt, deity)}

DRAFT:
${JSON.stringify(draft)}

Return the improved script as JSON ONLY.`;
}

/** quality check for the cartoon formats (same idea as lintScript, different rules) */
export function lintCartoon(script, spec) {
  const errors = [];
  const { fmt, plan, recentHooks = [] } = spec;
  const n = spokenWords(script);
  if (n < plan.min * 0.9) errors.push(`Too short: ${n} spoken words, need ${plan.min}-${plan.max} (add real facts, not filler)`);
  if (n > plan.max * 1.1) errors.push(`Too long: ${n} spoken words, need ${plan.min}-${plan.max} (cut the weakest lines)`);
  if (script.lines.length < plan.minLines || script.lines.length > plan.maxLines) errors.push(`Use ${plan.minLines}-${plan.maxLines} lines (now ${script.lines.length})`);
  if (wordsOf(script.hookText).length > 8) errors.push(`hook_text has ${wordsOf(script.hookText).length} words, max 7`);
  if (wordsOf(txt(script.lines[0] || {})).length > 10) errors.push('The FIRST line must be 10 words or fewer (it is spoken in the first 3 seconds)');
  const longLine = script.lines.findIndex((l) => wordsOf(txt(l)).length > 13);
  if (longLine >= 0) errors.push(`Line ${longLine + 1} is longer than 13 words; split it (one picture per line)`);
  const text = norm(script.lines.map(txt).join(' ') + ' ' + script.hookText);
  const hit = [...BANNED, ...BANNED_HI].filter((b) => text.includes(norm(b)));
  if (hit.length) errors.push(`Banned generic phrases used: ${hit.join(', ')}`);
  const heavy = HEAVY_HI.filter((w) => text.includes(norm(w)));
  if (heavy.length) errors.push(`Heavy / shuddh Hindi words used: ${heavy.join(', ')}. Use simple everyday spoken words instead`);
  const roman = script.lines.filter((l) => l.speak && !/[\u0900-\u097F]/.test(l.speak)).length;
  if (roman > script.lines.length * 0.3) errors.push('The "speak" lines must be written in Devanagari (Hindi words) + Latin (English words), not in Roman Hindi');
  if (!/[\u0900-\u097F]/.test(script.hookText)) errors.push('hook_text must be written in Devanagari');
  const poses = script.lines.map((l) => l.pose).filter(isPose);
  if (new Set(poses).size < 4) errors.push('Use at least 4 different mascot poses');
  if (script.lines.some((l, i) => i >= 2 && l.pose && l.pose === script.lines[i - 1].pose && l.pose === script.lines[i - 2].pose)) errors.push('The same mascot pose appears in 3 lines in a row; vary it');
  const noScene = script.lines.filter((l) => !l.scene || l.scene.length < 12).length;
  if (noScene) errors.push(`${noScene} lines have no "scene" background prompt (every line needs one, 15-30 words)`);
  const named = script.lines.filter((l) => namesCharacter(l.scene)).length;
  if (named < script.lines.length * 0.5) errors.push('Most "scene" prompts must show the characters of the story by name (Krishna, Yashoda maiya, Mahadev ...) doing the action, not an empty place'); 
  const badges = script.lines.filter((l) => l.badge).length;
  if (badges > 4) errors.push(`${badges} badges: use at most 4`);
  if (fmt.list) {
    const items = [...new Set(script.lines.map((l) => l.item).filter((i) => i > 0))];
    const [lo, hi] = fmt.items || [4, 7];
    if (items.length < lo || items.length > hi) errors.push(`A list needs ${lo}-${hi} numbered items (now ${items.length}); number the lines with "item": 1..N`);
    const sizes = items.map((i) => script.lines.filter((l) => l.item === i).length);
    if (sizes.some((c) => c < 2 || c > 3)) errors.push('Every list item must have 2 (at most 3) lines');
    if (script.lines[0]?.item) errors.push('Line 1 is the title line: its "item" must be 0');
  }
  if (!/[?!…]|\.{3}|\?/.test(script.lines.slice(-2).map(txt).join(' '))) errors.push('The closing lines must end with a question / open loop that makes people comment');
  const first = txt(script.lines[0] || {});
  const sim = Math.max(0, ...recentHooks.map((h) => Math.max(jaccard(h, script.hookText), jaccard(h, first))));
  if (sim >= 0.5) errors.push('Hook is too similar to a recent video; make it a completely different angle');
  return errors;
}

/** after validateScript: poses, item numbers and the sticker text for every cartoon line */
function finishCartoon(s, fmt, deity = '') {
  const cycle = ['shock', 'happy', 'think', 'point', 'laugh', 'idle'];
  s.lines.forEach((l, i) => {
    if (!isPose(l.pose)) l.pose = i === 0 ? 'shock' : cycle[i % cycle.length];
    if (l.scene) l.image = l.scene; // the editor / Flow prompts show `image`
    if (/\*/.test(l.speak)) l.cap = l.speak; // keeps the writer's *key word* for the Devanagari captions (speak itself is cleaned later)
  });
  if (fmt.list) { inferItems(s.lines); applyTags(s.lines, fmt.tagWord); s.items = Math.max(0, ...s.lines.map((l) => l.item)); } else { s.lines.forEach((l) => { l.item = 0; l.tag = ''; }); s.items = 0; }
  s.cartoon = true;
  s.deity = deity || detectDeity([s.title, s.hookText, ...s.lines.map((l) => l.speak)].join(' '));
}

// ------------------------------------------------------------------ main
function normalize(raw, spec) {
  const s = validateScript({ ...raw, format_id: spec.fmt.id });
  if (!spec.fmt.shlok) { s.verseId = null; s.shlokLineIndex = null; } // no chant for these formats
  s.formatId = spec.fmt.id;
  s.targetSec = spec.plan.sec;
  s.pillar = spec.pillar?.id || pillarById(raw.pillar)?.id || '';
  s.hookStyle = spec.hookStyle.id; // the style we asked for, so the tag is always right
  s.lines.forEach((l) => { if (!l.visual) l.visual = spec.topic; if (!l.image) l.image = `${l.visual}, cinematic, moody lighting`; });
  if (spec.fmt.cartoon) finishCartoon(s, spec.fmt, spec.deity);
  return s;
}

/**
 * ctx: { formatId, targetSec, notes, recentHooks, recentVerseIds, recentFormats, shlokPercent }
 */
export async function generateScript(topic, ctx = {}) {
  const fmt = formatById(ctx.formatId) || formatById(pickFormat({ recent: ctx.recentFormats || [] }));
  const plan = lengthPlan(ctx.targetSec || (fmt.cartoon ? cartoonTargetSec(fmt) : randomTargetSec()), fmt.shlok, fmt.wps);
  const cands = candidateVerses(topic, ctx.recentVerseIds || [], fmt.shlok ? 6 : 4);
  const spec = {
    deity: detectDeity(`${topic} ${ctx.notes || ''}`),
    fmt, plan, cands, topic, recentHooks: ctx.recentHooks || [], recentVerseIds: ctx.recentVerseIds || [],
    pillar: pillarById(ctx.pillar), // null = the writer picks one of the 3 pillars
    hookStyle: hookStyleById(pickHookStyle(ctx.recentHookStyles || [])),
  };
  const model = config.gemini.scriptModel;

  let draft, lastErr;
  console.log(`[script] "${topic}" (${fmt.id}): draft...`);
  for (let i = 0; i < 3 && !draft; i++) {
    try { draft = normalize(await callGemini({ contents: asContents((fmt.cartoon ? cartoonDraftPrompt : draftPrompt)(topic, spec, ctx.notes)), temperature: 0.95, model }), spec); } catch (e) { lastErr = e; }
  }
  if (!draft) throw new Error(`Script generation failed: ${lastErr?.message}`);

  console.log('[script] draft ok, editor polish...');
  const lint = fmt.cartoon ? lintCartoon : lintScript;
  const candidates = [{ s: draft, errs: lint(draft, spec) }];
  for (let pass = 0; pass < 2; pass++) { // editor polish (always once), then one repair if problems remain
    const prev = candidates.at(-1);
    if (pass === 1 && !prev.errs.length) break;
    try {
      const s = normalize(await callGemini({ contents: asContents((fmt.cartoon ? cartoonPolishPrompt : polishPrompt)(prev.s, spec, prev.errs)), temperature: pass ? 0.4 : 0.6, model }), spec);
      candidates.push({ s, errs: lint(s, spec) });
    } catch { /* keep what we have */ }
  }
  candidates.reverse().sort((a, b) => a.errs.length - b.errs.length); // fewest problems wins; on a tie the latest (most polished) version wins
  const best = candidates[0];
  if (best.errs.length) console.warn(`[script] "${topic}" (${fmt.id}) still has: ${best.errs.join(' | ')}`);
  const out = best.s;
  console.log('[script] polish done, Roman caption...');
  if (fmt.shlok && !out.verseId) { // never ship a broken chant format: degrade to a no-chant story
    out.formatId = 'modern_story'; out.shlokLineIndex = null;
    console.warn(`[script] "${topic}": no verse picked, saved as a no-shlok script`);
  }
  try { await ensureVoiceText(out); } catch (e) { console.warn(`[script] Roman caption conversion failed (will retry when the video is made): ${e.message}`); } // fills the Roman caption `show` from the Devanagari `speak`
  out.estimatedSec = estimateSec(out);
  return out;
}

export { verseById };
