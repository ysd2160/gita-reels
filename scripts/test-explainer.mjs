// Renders still frames (and optionally a short silent mp4) of a demo explainer reel, to check the vector art without MongoDB / API keys.
//   node scripts/test-explainer.mjs [outDir] [--video]
import path from 'node:path';
import fs from 'node:fs/promises';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const out = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'storage/test-explainer');
const video = process.argv.includes('--video');
const browserExecutable = process.env.BROWSER_EXECUTABLE || undefined;
await fs.mkdir(out, { recursive: true });

const beats = [
  { bg: 'night', chars: [{ id: 'ram', pose: 'bless', mood: 'smile', enter: 'fade' }], props: [{ id: 'diya', x: 0.5, y: 0.66 }, { id: 'question', x: 0.5, y: 0.2 }, { id: 'marigold' }], caption: 'राम जी की पूजा', cam: 'push' },
  { bg: 'temple', chars: [{ id: 'lakshmi', pose: 'bless', mood: 'smile' }, { id: 'ganesh', pose: 'bless', mood: 'smile' }], props: [{ id: 'chowki' }, { id: 'diyas' }], caption: 'लक्ष्मी · गणेश', cam: 'push' },
  { bg: 'rays', chars: [], props: [{ id: 'scroll' }], title: 'रहस्य', caption: '', fx: 'flash', cam: 'still' },
  { bg: 'city', chars: [{ id: 'sita', pose: 'namaste', mood: 'smile', size: 'm' }, { id: 'ram', pose: 'bless', mood: 'smile', size: 'm' }], props: [], caption: 'अयोध्या में दीपावली', cam: 'left' },
  { bg: 'ocean', chars: [{ id: 'deva', pose: 'pull' }, { id: 'deva', pose: 'pull' }, { id: 'asura', pose: 'pull' }, { id: 'asura', pose: 'pull' }], props: [{ id: 'mandar' }], caption: 'समुद्र मंथन', cam: 'push' },
  { bg: 'ocean', chars: [{ id: 'lakshmi', pose: 'give', mood: 'happy', enter: 'rise' }], props: [{ id: 'coin-rain' }], caption: 'क्षीरसागर से प्रकट', fx: 'rays', cam: 'push' },
  { bg: 'ocean', chars: [{ id: 'vishnu', pose: 'recline', mood: 'sleep', size: 'l' }], props: [{ id: 'lotus-pond' }, { id: 'moon' }], caption: 'योगनिद्रा', cam: 'pull' },
  { bg: 'night', chars: [{ id: 'vishnu', pose: 'recline', mood: 'sleep', size: 'm', y: 0.8 }], props: [{ id: 'rain' }], title: 'चातुर्मास', caption: '', cam: 'still' },
  { bg: 'home', chars: [{ id: 'lakshmi', pose: 'bless', size: 's', enter: 'descend', y: 0.55 }], props: [{ id: 'house' }, { id: 'rangoli' }], caption: 'धरती पर', cam: 'push' },
  { bg: 'palace', chars: [{ id: 'lakshmi', pose: 'stand', mood: 'calm' }], props: [{ id: 'coins' }], caption: 'वैभव', fx: 'sparkle', cam: 'push' },
  { bg: 'mountain', chars: [{ id: 'lakshmi', pose: 'stand', mood: 'sad' }, { id: 'parvati', pose: 'bless', mood: 'smile' }], props: [], caption: 'माँ पार्वती', cam: 'right' },
  { bg: 'night', chars: [{ id: 'shiva', pose: 'bless', mood: 'calm' }], props: [{ id: 'moon' }], caption: 'महादेव', fx: 'glow', cam: 'push' },
  { bg: 'battle', chars: [{ id: 'krishna', pose: 'point', size: 'm' }, { id: 'arjun', pose: 'namaste', mood: 'sad', size: 'm' }], props: [], caption: 'कुरुक्षेत्र', cam: 'push' },
  { bg: 'forest', chars: [{ id: 'hanuman', pose: 'joy', mood: 'happy' }], props: [], caption: 'जय बजरंगबली', cam: 'push' },
  { bg: 'heaven', chars: [{ id: 'brahma', pose: 'bless' }, { id: 'saraswati', pose: 'stand', mood: 'smile' }], props: [], caption: 'ब्रह्मलोक', cam: 'push' },
  { bg: 'rays', chars: [{ id: 'lakshmi', pose: 'bless', mood: 'smile' }, { id: 'ganesh', pose: 'bless', mood: 'smile' }], props: [{ id: 'chowki' }, { id: 'kalash', x: 0.5, y: 0.9 }, { id: 'diyas', y: 0.93 }, { id: 'garland' }], caption: 'लक्ष्मी-गणेश', cam: 'push' },
];
const D = 3;
const scenes = beats.map((b, i) => ({ start: i * D, end: (i + 1) * D, ...b }));
const props = {
  format: 'short', durationSec: scenes.length * D,
  style: { artStyle: '', templateId: 'gold-cosmic', captionStyle: 'box', shlokStyle: 'minimal', hookStyle: 'big', transition: 'fade', variant: 'explainer' },
  accent: '', textColor: '', layout: {}, hook: '', lines: [], audio: [], scenes: [], shloks: [], chapters: [], cta: '',
  musicUrl: null, musicVolume: 0, musicOn: false, channel: '', seed: 3,
  explainer: { scenes },
};
const serveUrl = await bundle({ entryPoint: path.resolve('src/remotion/index.ts') });
const composition = await selectComposition({ serveUrl, id: 'Reel', inputProps: props, browserExecutable });
for (let i = 0; i < scenes.length; i++) {
  const output = path.join(out, `scene${String(i).padStart(2, '0')}.png`);
  await renderStill({ composition, serveUrl, inputProps: props, frame: Math.round((i * D + 1.6) * 30), output, scale: 0.5, browserExecutable });
  console.log('still', output);
}
if (video) {
  const output = path.join(out, 'demo.mp4');
  await renderMedia({ composition, serveUrl, inputProps: props, codec: 'h264', outputLocation: output, scale: 0.5, browserExecutable, concurrency: 2 });
  console.log('video', output);
}
