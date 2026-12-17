import { callGemini, asContents } from './gemini.js';
import { templateById } from './templates.js';

/**
 * THE VISUAL DIRECTOR. One Gemini call (per 22 scenes) per video that reads the WHOLE story + the real scene timing and writes
 *   - a story bible: world / colour mood + every character with ONE fixed look (same face, costume, age in every picture)
 *   - for every scene: which characters are in it, the shot, and an image prompt that shows EXACTLY what the narrator says at that moment
 * Result on every scene: prompt, chars, look (the bible looks of those characters), world, shot, motionText (for the Flow video prompt).
 * Never throws: on any problem the scenes keep the per-line "image" prompt written with the script.
 */
const CHUNK = 22;
const clip = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
const lineText = (l) => String(l?.show || l?.speak || l?.text || '').replace(/\*/g, '').trim();

function sceneText(script, s) {
  const a = s.line, b = Math.max(a, s.last ?? s.line);
  return script.lines.slice(a, b + 1).map(lineText).join(' / ');
}

const HEADING_RULES = `7. SECTION HEADINGS (drawn on the video by the editor, NOT inside the picture): scene 0 and every time the story moves to a new place, time, person or topic (every 3-6 pictures, never twice within 3 pictures) add "title" = 1-4 words in DEVANAGARI naming that section (like "त्रेता युग", "शिव धनुष भंग!", "स्वामी श्री हरिदास जी") and "sub" = 2-6 words in DEVANAGARI (like "जनकपुर की पावन सभा"), and "tag" = a small breadcrumb in DEVANAGARI "<the video's main subject, max 3 words> | <this section>" (max 8 words). Scenes that do not start a new section: leave title, sub and tag as empty strings. The title is a label, never a copy of the narrator's sentence.
`;

function directorPrompt({ tpl, script, scenes, from, to, bible }) {
  const story = script.lines.map((l, i) => `${i + 1}. ${lineText(l)}`).join('\n');
  const list = scenes.slice(from, to).map((s, k) => `${from + k}. [${(s.end - s.start).toFixed(1)}s]${s.part ? ' (continues the same sentence as the previous picture: show the NEXT moment of it)' : ''} narrator says: "${sceneText(script, s)}"`).join('\n');
  const have = bible ? `STORY BIBLE (already fixed, reuse it exactly, add a new character only if a new person appears):\n${JSON.stringify(bible)}\n` : '';
  return `You are the VISUAL DIRECTOR of a Hindi short video ("${clip(script.hookText || script.title, 80)}"). The narrator's words become pictures. Your pictures must make a viewer understand the story even with the sound off.

FULL STORY (Hinglish, in order, so you know who is who and what happens):
${story}

${tpl.director}

${have}SCENES to direct (each one picture, shown while the narrator says those words):
${list}

RULES
1. Every picture shows what the narrator says at THAT moment: the real person / place / action / object in the words. If the words are a thought or a lesson, show the story character living it (their face, their hands, the place), or one strong symbol that belongs to this story. NEVER a generic temple / lotus / mountain / sunset picture that could be pasted on any video.
2. Name characters by their real name (Karna, Arjun, Krishna, Draupadi, Ravi, his mother ...). Modern stories: an ordinary Indian person of the right age. Each character gets ONE fixed "look" (age, face, hair, skin tone, costume, ornaments, one signature detail) that you repeat as the same name in every scene they appear in. Use correct traditional iconography for gods and epic heroes.
3. Each "prompt" = 30-50 words in English: WHO (by name) + what they are DOING + their emotion + WHERE + key objects + light + the camera shot. One moment per picture. No text, letters, logos or captions in the picture.
4. Keep ONE world / colour mood for the whole video, but give every picture a clearly different shot, angle and composition from its neighbours (wide, medium, close-up, low angle, over-the-shoulder, detail).
5. "motion" = 8-14 words: what MOVES in this picture as a short video (character action + camera move). 
6. "chars" = the names of the characters visible in the picture (empty list if none).
${tpl.headings ? HEADING_RULES : ''}${bible ? '' : 'Also return the "bible".'}
Return JSON ONLY: { ${bible ? '' : '"bible": { "world": "colour mood, time of day, place style (max 30 words)", "characters": [ { "name": "Karna", "look": "age, face, hair, skin tone, costume, ornaments, signature detail (max 40 words)" } ] }, '}"scenes": [ { "i": ${from}, "chars": ["Karna"], "shot": "low-angle wide", "prompt": "...", "motion": "..." ${tpl.headings ? ', "title": "", "sub": "", "tag": ""' : ''} } ] } with exactly ${to - from} scene items (i = ${from} to ${to - 1}).`;
}

function applyReply(scenes, arr, bible) {
  const looks = new Map((bible?.characters || []).map((c) => [String(c.name || '').toLowerCase(), clip(c.look, 260)]));
  let n = 0;
  for (const it of arr) {
    const sc = scenes[it?.i];
    const p = clip(it?.prompt, 520);
    if (!sc || p.length < 20 || sc.prompt) continue;
    sc.prompt = p;
    sc.chars = (Array.isArray(it.chars) ? it.chars : []).map((c) => clip(c, 40)).filter(Boolean).slice(0, 3);
    sc.look = sc.chars.map((c) => (looks.get(c.toLowerCase()) ? `${c}: ${looks.get(c.toLowerCase())}` : '')).filter(Boolean).join('. ');
    sc.world = clip(bible?.world, 200);
    sc.shot = clip(it.shot, 40);
    sc.motionText = clip(it.motion, 140);
    if (it.title) { sc.title = clip(it.title, 40); sc.sub = clip(it.sub, 60); sc.tag = clip(it.tag, 70); }
    n++;
  }
  return n;
}

export async function storyboard(scenes, script, { log = () => {}, template = '' } = {}) {
  const tpl = templateById(template);
  try {
    if (!scenes.some((s) => !s.prompt)) return scenes;
    let bible = null;
    let total = 0;
    for (let from = 0; from < scenes.length; from += CHUNK) {
      const to = Math.min(scenes.length, from + CHUNK);
      if (!scenes.slice(from, to).some((s) => !s.prompt)) continue;
      let done = false;
      for (let attempt = 1; attempt <= 2 && !done; attempt++) {
        try {
          const out = await callGemini({ contents: asContents(directorPrompt({ tpl, script, scenes, from, to, bible })), temperature: 0.8 });
          const arr = Array.isArray(out) ? out : out?.scenes;
          if (!Array.isArray(arr)) throw new Error('bad reply');
          if (!bible) bible = out?.bible && typeof out.bible === 'object' ? out.bible : { world: '', characters: [] };
          const n = applyReply(scenes, arr, bible);
          total += n;
          done = n > 0;
        } catch (e) { log(`director try ${attempt} failed (${String(e.message || e).slice(0, 90)})`); }
      }
    }
    const names = (bible?.characters || []).map((c) => c.name).join(', ');
    log(`director: ${total}/${scenes.length} scene prompts${names ? `, characters: ${names}` : ''}`);
  } catch (e) {
    log(`director skipped (${String(e.message || e).slice(0, 100)}) - per-line image prompts used`);
  }
  // anything the director missed: the image prompt written with the script for that line
  for (const sc of scenes) if (!sc.prompt) { const l = script.lines[sc.line] || {}; const p = String(l.image || l.scene || '').trim(); if (p) sc.prompt = p.slice(0, 400); }
  return scenes;
}
