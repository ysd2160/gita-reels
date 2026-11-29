// VOICE LAB: the same cartoon-reel sentence in many voices / settings, side by side, so you can LISTEN and pick the best one.
//   npm run voice-lab                       (uses the keys in your .env)
//   LAB_SARVAM=shubh,ritu,aditya LAB_GEMINI=Charon,Puck,Kore npm run voice-lab
// Files are written to storage/voice-lab/ (open them in any player). Nothing is saved in the database.
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../server/config.js';
import { toWav } from '../server/services/audio.js';
import { batchProviders, speakWith } from '../server/services/tts.js';

const TEXT = process.env.LAB_TEXT || 'कन्हा ने माखन चुराया। पर *क्यों*? सुबह-सुबह, गोकुल की एक रसोई। ऊपर लटका था एक मटका। छोटे कन्हा उस तक पहुँच नहीं पाते थे... तो उसने दोस्तों की सीढ़ी बना ली!'.replace(/\*/g, '');
const list = (v, d) => (v || d).split(',').map((s) => s.trim()).filter(Boolean);
const out = path.join(config.paths.storage, 'voice-lab');
await fs.mkdir(out, { recursive: true });

const jobs = [];
const have = batchProviders();
if (have.includes('sarvam')) for (const sp of list(process.env.LAB_SARVAM, config.tts.sarvam.speaker)) for (const pace of [1.0, 1.1]) jobs.push({ name: `sarvam_${sp}_pace${pace}`, provider: 'sarvam', before: () => { config.tts.sarvam.speaker = sp; }, opts: { pace } });
if (have.includes('elevenlabs')) for (const [st, style] of [[0.3, 0.6], [0.4, 0.4], [0.55, 0.2]]) jobs.push({ name: `eleven_stab${st}_style${style}`, provider: 'elevenlabs', before: () => { process.env.ELEVENLABS_STABILITY = String(st); process.env.ELEVENLABS_STYLE = String(style); }, opts: {} });
if (have.includes('gemini')) for (const v of list(process.env.LAB_GEMINI, 'Charon,Puck,Kore,Orus')) jobs.push({ name: `gemini_${v}`, provider: 'gemini', before: () => { config.tts.gemini.voice = v; }, opts: { style: process.env.LAB_STYLE || '' } });
if (have.includes('google')) jobs.push({ name: `google_${config.tts.google.voice}`, provider: 'google', before: () => {}, opts: {} });
if (!jobs.length) { console.log('Koi voice key nahi mili (.env mein SARVAM_API_KEY / ELEVENLABS_API_KEY / GEMINI_API_KEY daalo).'); process.exit(1); }

for (const j of jobs) {
  try {
    j.before();
    const r = await speakWith(j.provider, TEXT, j.opts);
    const file = path.join(out, `${j.name}.wav`);
    await fs.writeFile(file, toWav(r.pcm, r.rate));
    console.log('ok  ', path.relative(process.cwd(), file));
  } catch (e) { console.log('FAIL', j.name, String(e.message).slice(0, 120)); }
}
console.log(`\nHo gaya. ${out} folder mein sunke sabse natural wali choose karo, phir .env / Settings mein wahi speaker + settings rakho.`);
process.exit(0);
