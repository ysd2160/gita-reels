// The creator's OWN script (pasted word for word) -> a ready script WITHOUT any AI call.
//   splitScript(text)       -> narration lines (creator's words kept exactly)
//   ownScriptLocal(text)    -> a full script object (used by the month packs and the plan)
import { validateScript } from './gemini.js';

const DEVANAGARI = /[\u0900-\u097F]/;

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

/** short title from the first line: the *marked* word or the first 4 words */
const titleOf = (line) => String(line || '').replace(/\*/g, '').split(/\s+/).filter(Boolean).slice(0, 4).join(' ');

/** the creator's own script -> a ready script WITHOUT any AI call: every line stays word for word (one line per row; long rows are split) */
export function ownScriptLocal(text, topic = '') {
  const rows = String(text || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const lines = rows.length >= 5 ? rows.flatMap((r) => (r.split(/\s+/).length > 18 ? splitScript(r) : [r])) : splitScript(text);
  const title = String(topic || '').trim() || titleOf(lines[0] || '');
  const s = validateScript({
    format_id: 'modern_story',
    hook_text: title,
    lines: lines.map((t) => (DEVANAGARI.test(t) ? { speak: t, show: t } : { show: t })), // Devanagari: voice + caption are the same words (no AI transliteration needed)
    cta: 'Follow karo aur share karo',
    caption: `${title}\n\n${lines[lines.length - 1] || ''}`.slice(0, 2000),
    hashtags: ['#sanatandharma', '#hindu', '#mythology', '#bhakti', '#hindustories', '#shorts'],
  });
  s.own = true;
  return s;
}
