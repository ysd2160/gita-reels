import fs from 'node:fs/promises';
import { config } from '../config.js';
import { isAdminCtx } from '../context.js';
import { hmac, safeEqual } from '../crypto.js';
import { deleteSecret, getSecret, setSecret } from '../services/settings.js';
import { makeInstagramSafe } from '../services/igsafe.js';

const GV = process.env.IG_GRAPH_VERSION || 'v25.0';
const HOST = process.env.IG_GRAPH_HOST || 'graph.facebook.com'; // graph.instagram.com if your token is an Instagram-Login token
const MODE = (process.env.IG_UPLOAD_MODE || 'auto').toLowerCase(); // auto | resumable | url
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** An Instagram problem. fatal = retrying will not help until the user fixes something (token expired, no permission ...). */
export class IgError extends Error {
  constructor(message, { fatal = false, code = null, hint = '' } = {}) { super(message); this.fatal = fatal; this.code = code; this.hint = hint; }
}

// ---------------------------------------------------------------- accounts
/** This user's Instagram account: saved in Settings (per user). The admin of an old single-user install falls back to IG_USER_ID / IG_ACCESS_TOKEN from .env. */
export async function instagramCreds() {
  const own = await getSecret('instagram');
  if (own?.userId && own?.token) return own;
  if (isAdminCtx() && config.instagram.userId && config.instagram.token) return { userId: config.instagram.userId, token: config.instagram.token, username: '' };
  return null;
}
export const instagramConfigured = async () => !!(await instagramCreds());

/** every Graph call has a timeout: a hung request must never freeze the upload loop */
async function graph(url, { method = 'GET', token, body, ms = 60000, auth = 'Bearer', headers = {}, raw = false } = {}) {
  const r = await fetch(url, {
    method, signal: AbortSignal.timeout(ms),
    headers: { Authorization: `${auth} ${token}`, ...(body && !raw ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? (raw ? body : JSON.stringify(body)) : undefined,
  });
  const text = await r.text();
  let json = {}; try { json = JSON.parse(text); } catch { /* not json */ }
  return { ok: r.ok, status: r.status, json, text, trace: r.headers.get('x-fb-trace-id') || r.headers.get('x-fb-request-id') || '' };
}

/** Facebook error -> IgError with a plain-language hint */
function explain(res, what) {
  const e = res.json?.error || {};
  const code = e.code ?? null, sub = e.error_subcode ?? null;
  const msg = String(e.message || res.text || res.status).slice(0, 220);
  let fatal = false, hint = '';
  if (code === 190) { fatal = true; hint = 'Instagram token expire/invalid hai. Settings -> Instagram mein naya token daal ke dobara connect karo.'; }
  else if (code === 10 || code === 200 || code === 3) { fatal = true; hint = 'Token mein instagram_content_publish permission nahi hai (ya app Live mode mein nahi / account tester nahi hai).'; }
  else if (code === 368 || sub === 2207051) { fatal = true; hint = 'Instagram ne action block kiya hai (spam/limit). Kuch ghante ruk ke try karo.'; }
  else if ([4, 17, 32, 613].includes(code) || sub === 2207042) hint = 'Rate / daily limit lag gayi, baad mein khud retry hoga.';
  return new IgError(`Instagram ${what} ${res.status}: ${msg}${code ? ` (code ${code}${sub ? `/${sub}` : ''})` : ''}${res.trace ? ` [trace ${res.trace}]` : ''}`, { fatal, code, hint });
}

const STATUS_HINTS = [
  [/2207026/, 'Video format Instagram ko pasand nahi aaya (codec/size).'],
  [/2207003/, 'Instagram video download nahi kar paya (timeout) - server ka public URL / nginx check karo.'],
  [/2207052|2207053/, 'Instagram video file tak pahunch nahi paya.'],
];
const statusHint = (s) => STATUS_HINTS.find(([re]) => re.test(String(s)))?.[1] || '';

/** Settings -> Instagram connect: check the token really works for this account id, then save it (encrypted). */
export async function instagramConnect({ userId, token }) {
  userId = String(userId || '').trim(); token = String(token || '').trim();
  if (!/^\d{5,25}$/.test(userId)) throw new Error('Instagram User ID sirf numbers hota hai (jaise 17841400000000000)');
  if (token.length < 20) throw new Error('Access token chhota/galat lag raha hai');
  let r;
  try { r = await graph(`https://${HOST}/${GV}/${userId}?fields=username`, { token, ms: 20000 }); } catch (e) { throw new Error(`Instagram se baat nahi ho payi: ${e.message}`); }
  if (!r.ok || r.json.error) throw new Error(`Instagram ne token reject kiya: ${String(r.json.error?.message || r.status).slice(0, 200)}`);
  await setSecret('instagram', { userId, token, username: r.json.username || '', savedAt: new Date().toISOString() });
  await deleteSecret('instagram_method');
  return { username: r.json.username || '' };
}
export const instagramDisconnect = async () => { await deleteSecret('instagram'); await deleteSecret('instagram_method'); };

/** Quick health check: token valid? daily publishing quota left? (never throws, used to explain a failure) */
export async function instagramCheck() {
  const creds = await instagramCreds();
  if (!creds) return { ok: false, text: 'Instagram connect nahi hai' };
  try {
    const a = await graph(`https://${HOST}/${GV}/${creds.userId}?fields=username`, { token: creds.token, ms: 20000 });
    if (!a.ok) return { ok: false, text: explain(a, 'check').message };
    const q = await graph(`https://${HOST}/${GV}/${creds.userId}/content_publishing_limit?fields=quota_usage,config`, { token: creds.token, ms: 20000 });
    const d = q.json?.data?.[0];
    const used = d?.quota_usage, total = d?.config?.quota_total;
    return { ok: true, username: a.json.username || '', quotaUsed: used ?? null, quotaTotal: total ?? null, text: `@${a.json.username || '?'} ok${used != null ? `, aaj ${used}/${total} post use hui` : ''}` };
  } catch (e) { return { ok: false, text: `check nahi ho paya: ${e.message}` }; }
}

// ---------------------------------------------------------------- public signed link (Instagram can download the video from OUR server)
// The video file is served WITHOUT login only through a link that is signed + expires (2 h). Used by the "url" upload method.
const sig = (id, kind, exp) => hmac(`pub:${id}.${kind}.${exp}`);
export function signedVideoUrl(id, kind = 'o') {
  const base = (config.publicUrl || '').replace(/\/$/, '');
  if (!/^https:\/\//i.test(base)) return '';
  const exp = Date.now() + 2 * 3600e3;
  return `${base}/pub/${id}/${kind}/${exp}/${sig(id, kind, exp)}/video.mp4`;
}
export const verifySignedVideo = (id, kind, exp, s) => /^[a-f0-9]{24}$/.test(String(id)) && ['o', 's'].includes(kind) && Number(exp) > Date.now() && safeEqual(sig(id, kind, exp), s);

// ---------------------------------------------------------------- upload
async function createContainer(creds, { caption, videoUrl }) {
  const body = { media_type: 'REELS', caption: String(caption || '').slice(0, 2200), share_to_feed: true, ...(videoUrl ? { video_url: videoUrl } : { upload_type: 'resumable' }) };
  const c = await graph(`https://${HOST}/${GV}/${creds.userId}/media`, { method: 'POST', token: creds.token, body });
  if (!c.ok || !c.json.id) throw explain(c, 'container');
  return c.json;
}

async function containerStatus(creds, id) {
  try { const s = await graph(`https://${HOST}/${GV}/${id}?fields=status_code,status`, { token: creds.token, ms: 30000 }); return s.json || {}; } catch { return {}; }
}

/** resumable: the file is pushed to Meta's rupload server */
async function pushFile(creds, container, file) {
  const buf = await fs.readFile(file);
  const url = container.uri || `https://rupload.facebook.com/ig-api-upload/${GV}/${container.id}`;
  const up = await graph(url, { method: 'POST', token: creds.token, auth: 'OAuth', body: buf, raw: true, ms: 15 * 60e3, headers: { offset: '0', file_size: String(buf.length) } });
  if (up.ok) return;
  const st = await containerStatus(creds, container.id); // Meta often explains the real reason here
  const why = st.status ? ` | container: ${String(st.status).slice(0, 160)}` : '';
  throw new IgError(`Instagram upload ${up.status}: ${up.text.slice(0, 200)}${why} [file ${(buf.length / 1048576).toFixed(1)} MB${up.trace ? `, trace ${up.trace}` : ''}]`, { hint: statusHint(st.status) });
}

async function waitFinished(creds, id) {
  let code = '', last = {};
  for (let i = 0; i < 72; i++) { // up to ~6 min
    await sleep(5000);
    last = await containerStatus(creds, id);
    code = last.status_code;
    if (code === 'FINISHED') return;
    if (code === 'ERROR' || code === 'EXPIRED') throw new IgError(`Instagram processing ${code}: ${String(last.status || '').slice(0, 200)}`, { hint: statusHint(last.status) });
  }
  throw new IgError(`Instagram processing timeout (last status: ${code || 'none'})`);
}

async function publishContainer(creds, id) {
  let lastErr;
  for (let i = 0; i < 4; i++) {
    const p = await graph(`https://${HOST}/${GV}/${creds.userId}/media_publish`, { method: 'POST', token: creds.token, body: { creation_id: id }, ms: 120000 });
    if (p.ok && p.json.id) return p.json.id;
    lastErr = explain(p, 'publish');
    if (p.json?.error?.code === 9007 || p.json?.error?.error_subcode === 2207027) { await sleep(10000); continue; } // "media not ready yet"
    throw lastErr;
  }
  throw lastErr;
}

async function permalink(creds, id) {
  try { return (await graph(`https://${HOST}/${GV}/${id}?fields=permalink`, { token: creds.token, ms: 20000 })).json.permalink || ''; } catch { return ''; }
}

/** one complete attempt with ONE method. method: 'resumable' (file as is) | 'resumable-safe' | 'url-safe' */
async function attempt(creds, { method, file, safeFile, caption, reelId }) {
  let container;
  if (method === 'url-safe') {
    const url = signedVideoUrl(reelId, 's');
    if (!url) throw new IgError('url method ke liye .env mein PUBLIC_URL (https) chahiye');
    container = await createContainer(creds, { caption, videoUrl: url });
  } else {
    container = await createContainer(creds, { caption });
    await pushFile(creds, container, method === 'resumable-safe' ? safeFile : file);
  }
  await waitFinished(creds, container.id);
  const id = await publishContainer(creds, container.id);
  return { id, url: await permalink(creds, id), method };
}

/**
 * Upload one Reel. Several ways are tried one after another until one works:
 *   1. resumable upload of the rendered file            (fast, normal way)
 *   2. resumable upload of an IG-safe copy (H.264/AAC 30fps)
 *   3. "url" method: Instagram downloads the safe copy from our own server through a signed link (needs PUBLIC_URL=https://...)
 * The way that worked last time is tried first next time. Token/permission problems stop at once (fatal): nothing else can fix them.
 * .env: IG_UPLOAD_MODE=auto|resumable|url   IG_NORMALIZE=always (always use the safe copy)
 */
export async function uploadInstagramReel({ file, caption, reelId }) {
  const creds = await instagramCreds();
  if (!creds) throw new IgError('Instagram connect nahi hai (Settings -> Instagram)', { fatal: true });
  const always = /^always$/i.test(process.env.IG_NORMALIZE || '');
  const canUrl = !!signedVideoUrl(reelId || '000000000000000000000000', 's');
  const last = await getSecret('instagram_method').catch(() => null);

  let order = always ? ['resumable-safe', 'url-safe'] : ['resumable', 'resumable-safe', 'url-safe'];
  if (MODE === 'resumable') order = order.filter((m) => !m.startsWith('url'));
  if (MODE === 'url') order = ['url-safe'];
  if (!canUrl) order = order.filter((m) => !m.startsWith('url'));
  if (last && order.includes(last) && MODE === 'auto') order = [last, ...order.filter((m) => m !== last)];
  if (!order.length) throw new IgError('Upload ka koi tareeka bacha nahi (IG_UPLOAD_MODE=url hai par PUBLIC_URL https nahi hai)', { fatal: true });

  let safeFile = '';
  const errors = [];
  try {
    for (const method of order) {
      try {
        if (method !== 'resumable' && !safeFile) safeFile = await makeInstagramSafe(file);
        const r = await attempt(creds, { method, file, safeFile, caption, reelId });
        if (method !== last) await setSecret('instagram_method', method).catch(() => {});
        if (errors.length) console.log(`[instagram] ${method} se ho gaya (pehle fail: ${errors.map((e) => e.split(':')[0]).join(', ')})`);
        return r;
      } catch (e) {
        if (e instanceof IgError && e.fatal) throw e; // token / permission: other methods cannot help
        const line = `${method}: ${String(e.message).slice(0, 260)}`;
        errors.push(line);
        console.warn(`[instagram] ${line}`);
      }
    }
  } finally {
    if (safeFile) await fs.rm(safeFile, { force: true }).catch(() => {}); // the safe copy is only needed for this upload
  }
  // everything failed: add the account health so the real cause is visible in the dashboard
  const chk = await instagramCheck().catch(() => null);
  throw new IgError(`${errors.join(' || ').slice(0, 700)}${chk ? ` || check: ${chk.text}` : ''}`);
}
