import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { config } from '../config.js';
import { keyCount, withKeys } from './keypool.js';
import { TEMPLATES } from './templates.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// THE ONE LOOK = the one video template (services/templates.js)
export const ART_STYLES = Object.values(TEMPLATES).map((t) => ({ id: t.artId, template: t.palettes[0], prefix: t.prefix, suffix: t.suffix, templateId: t.id }));
export const buildPrompt = (style, scene) => `${style.prefix}. ${scene}. ${style.suffix}`.slice(0, 2200);

// ---------------------------------------------------------------- providers -> Buffer (or null)
// ---- Cloudflare Workers AI. Model = CLOUDFLARE_IMAGE_MODEL (.env). Default FLUX.2 [dev]: best quality + REFERENCE IMAGES (same face / costume in every scene).
// FLUX.2 models take multipart form data; FLUX.1 [schnell] takes JSON (no reference). If the FLUX.2 call fails the plain FLUX.1 schnell is tried automatically.
const sh = (cmd, args) => new Promise((resolve, reject) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  p.stderr.on('data', (d) => (err += d));
  p.on('error', reject);
  p.on('close', (c) => (c === 0 ? resolve() : reject(new Error(err.slice(-200)))));
});
// Cloudflare wants reference pictures SMALLER than 512x512: scale the tall picture to 288x512 with ffmpeg
async function smallRef(ref) {
  if (ref._small) return ref._small;
  const tmp = path.join(os.tmpdir(), `ref_${process.pid}_${Date.now()}`);
  await fs.writeFile(`${tmp}.in`, ref.buf);
  try {
    await sh('ffmpeg', ['-y', '-v', 'error', '-i', `${tmp}.in`, '-vf', 'scale=-2:500', '-frames:v', '1', '-f', 'image2', '-c:v', 'mjpeg', '-q:v', '3', `${tmp}.jpg`]);
    ref._small = await fs.readFile(`${tmp}.jpg`);
  } finally { await fs.rm(`${tmp}.in`, { force: true }); await fs.rm(`${tmp}.jpg`, { force: true }); }
  return ref._small;
}

async function cfCall(account, token, model, init) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, { method: 'POST', ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers || {}) }, signal: AbortSignal.timeout(180000) });
  // 404 / 400 = this account id or token is wrong -> treat like a bad key (skip it for hours, use the next key)
  if (!r.ok) throw Object.assign(new Error(`Cloudflare ${model.split('/').pop()} ${r.status}: ${(await r.text()).slice(0, 160)}`), { status: r.status === 404 || r.status === 400 ? 401 : r.status });
  const j = await r.json();
  const b64 = j.result?.image || j.image;
  if (!b64) throw new Error('Cloudflare: image missing');
  return { buf: Buffer.from(b64, 'base64'), ext: 'jpg' };
}

async function cloudflare(prompt, key, ref) {
  const [account, ...rest] = key.split(':'); // key = accountId:apiToken
  const token = rest.join(':');
  const model = config.images.cloudflareModel;
  if (/flux-2/.test(model)) {
    try {
      const form = new FormData();
      let text = prompt;
      if (ref?.buf) {
        form.append('input_image_0', new Blob([await smallRef(ref)], { type: 'image/jpeg' }), 'ref.jpg');
        text = `Image 0 is ONLY a reference for the characters' faces, hair, costumes and ornaments and for the art style: keep them identical. Paint a NEW picture with a different composition and camera angle, exactly as described: ${prompt}`;
      }
      form.append('prompt', text.slice(0, 2000));
      form.append('width', '768');
      form.append('height', '1344');
      form.append('steps', String(config.images.cloudflareSteps));
      return await cfCall(account, token, model, { body: form });
    } catch (e) {
      if (e.status === 401 || e.status === 403 || e.status === 429) throw e; // key problems are handled by the key pool, not by a model change
      console.warn(`[image:cloudflare] ${e.message} -> FLUX.1 schnell`);
    }
  }
  return cfCall(account, token, '@cf/black-forest-labs/flux-1-schnell', { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: prompt.slice(0, 2000), steps: 8 }) });
}

async function geminiImage(prompt, key, ref) {
  // ref = { buf, mime }: the first picture of the video. Gemini sees it, so the same faces / costumes / art style come back in every scene.
  const parts = [];
  if (ref?.buf) parts.push({ inlineData: { mimeType: ref.mime || 'image/jpeg', data: ref.buf.toString('base64') } });
  parts.push({ text: ref?.buf ? `The first image is ONLY a reference for the characters' faces, costumes, ornaments and the art style: keep them identical. Paint a NEW picture with a different composition and camera angle, exactly as described: ${prompt}` : prompt });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${config.images.geminiModel}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '9:16' } },
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!r.ok) throw Object.assign(new Error(`Gemini image ${r.status}: ${(await r.text()).slice(0, 160)}`), { status: r.status });
  const part = ((await r.json()).candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
  if (!part) throw new Error('Gemini image: no image');
  return { buf: Buffer.from(part.inlineData.data, 'base64'), ext: /png/.test(part.inlineData.mimeType || '') ? 'png' : 'jpg' };
}

async function pollinations(prompt, key) {
  const seed = Math.floor(Math.random() * 1e6);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1080&height=1920&model=flux&nologo=true&seed=${seed}`;
  const r = await fetch(url, { headers: key ? { Authorization: `Bearer ${key}` } : {}, signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw Object.assign(new Error(`Pollinations ${r.status}`), { status: r.status });
  return { buf: Buffer.from(await r.arrayBuffer()), ext: 'jpg' };
}

// Hugging Face Inference (free token: huggingface.co/settings/tokens, "Make calls to Inference Providers"). FLUX.1-schnell, 9:16
async function huggingface(prompt, key) {
  const r = await fetch(`https://router.huggingface.co/hf-inference/models/${config.images.hfModel}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'image/png' },
    body: JSON.stringify({ inputs: prompt, parameters: { width: 768, height: 1344, num_inference_steps: 4 } }),
    signal: AbortSignal.timeout(120000),
  });
  if (!r.ok) throw Object.assign(new Error(`HuggingFace ${r.status}: ${(await r.text()).slice(0, 160)}`), { status: r.status }); // 402 = free credits used up, 429 = busy -> next key / provider
  const type = r.headers.get('content-type') || '';
  if (!/image/.test(type)) throw new Error(`HuggingFace: not an image (${type})`);
  return { buf: Buffer.from(await r.arrayBuffer()), ext: /png/.test(type) ? 'png' : 'jpg' };
}

// Together AI (together.ai, free FLUX.1-schnell-Free model while it is offered; change TOGETHER_IMAGE_MODEL if they rename it)
async function together(prompt, key) {
  const r = await fetch('https://api.together.xyz/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.images.togetherModel, prompt, width: 768, height: 1344, steps: 4, n: 1, response_format: 'b64_json' }),
    signal: AbortSignal.timeout(120000),
  });
  if (!r.ok) throw Object.assign(new Error(`Together ${r.status}: ${(await r.text()).slice(0, 160)}`), { status: r.status });
  const b64 = (await r.json()).data?.[0]?.b64_json;
  if (!b64) throw new Error('Together: image missing');
  return { buf: Buffer.from(b64, 'base64'), ext: 'jpg' };
}

const ENABLED = {
  huggingface: () => keyCount('huggingface') > 0,
  together: () => keyCount('together') > 0,
  cloudflare: () => keyCount('cloudflare') > 0,
  gemini: () => keyCount('gemini') > 0 && config.images.providers.includes('gemini'),
  pollinations: () => true,
};
const IMPL = { cloudflare, gemini: geminiImage, pollinations, huggingface, together };
// order = IMAGE_PROVIDERS from .env (default: cloudflare first = your Cloudflare credits, then gemini, together, pollinations as last resort).
// A backup that has a key but is missing from that list is added automatically (before pollinations).
export function imageProvidersAvailable() {
  const list = [...config.images.providers];
  for (const p of ['together']) if (!list.includes(p) && ENABLED[p]()) { const at = list.indexOf('pollinations'); list.splice(at < 0 ? list.length : at, 0, p); }
  return list.filter((p) => IMPL[p] && ENABLED[p]());
}

const warned = new Map();
const warnOnce = (p, msg) => { if (Date.now() - (warned.get(p) || 0) > 60000) { warned.set(p, Date.now()); console.warn(`[image:${p}] ${msg}`); } };

/** Generate one image into `${outBase}.<ext>`; returns { file, ext, provider } or null.
 *  Every provider may have several keys: a limited key is skipped, the next one is used; when all keys of a provider are
 *  resting the next provider is tried immediately (no waiting, no repeated failing calls). */
export async function generateImage(prompt, outBase, { ref = null } = {}) {
  for (const p of imageProvidersAvailable()) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const { buf, ext } = await withKeys(p, `image:${p}`, (key) => IMPL[p](prompt, key, ref));
        if (buf.length < 5000) throw new Error('image too small');
        const file = `${outBase}.${ext}`;
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, buf);
        return { file, ext, provider: p };
      } catch (e) {
        warnOnce(p, e.message);
        if (e.allLimited || e.status === 401 || e.status === 403) break; // -> next provider
        await sleep(1500);
      }
    }
  }
  return null;
}

export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}
