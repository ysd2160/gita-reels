import path from 'node:path';
import { config } from '../config.js';
import { Reel } from '../models.js';
import { getSettings } from './settings.js';
import { instagramCreds, uploadInstagramReel } from '../uploaders/instagram.js';
import { uploadYoutube, youtubeAccount, youtubeConfigured, youtubeConnected } from '../uploaders/youtube.js';

const stamp = (s) => { const m = Math.floor(s / 60); return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };

// ---- retry rules: wait longer after every failure; a "fatal" error (token expired ...) is not retried until the user fixes it
export const MAX_TRIES = 6;
const BACKOFF_MIN = [10, 20, 40, 90, 180, 360]; // minutes to wait after failure 1, 2, 3 ...
const backoffMs = (tries) => (BACKOFF_MIN[Math.min(Math.max(tries, 1), BACKOFF_MIN.length) - 1]) * 60e3;
const STALE_BUSY_MS = 25 * 60e3; // an upload flagged "busy" for longer than this is considered dead

const running = new Set(); // reel ids being uploaded by THIS process
let active = 0; // uploads running right now (all users)
const MAX_PARALLEL = 2;

export function youtubeText(reel) {
  const sc = reel.script || {};
  const tags = (sc.hashtags || []).join(' ');
  if (reel.format === 'long') {
    const ch = (reel.chapters || []).filter((c) => c.at >= 0);
    const chapterText = ch.length >= 2 ? `\n\n${['0:00 Intro', ...ch.map((c) => `${stamp(Math.max(c.at, 10))} ${c.title}`)].join('\n')}` : '';
    return { title: sc.title || reel.topic, description: `${sc.caption || ''}${chapterText}\n\n${tags}`, tags: tags.split(/\s+/).map((t) => t.replace('#', '')).filter(Boolean) };
  }
  return { title: `${sc.hookText || reel.topic} #Shorts`, description: `${sc.caption || ''}\n\n${tags} #Shorts`, tags: tags.split(/\s+/).map((t) => t.replace('#', '')).filter(Boolean) };
}

/** The connected accounts of the LOGGED-IN user (YouTube channel + Instagram), shown in Settings and used by platformStatus. */
export async function integrationStatus() {
  const ig = await instagramCreds();
  const connected = await youtubeConnected();
  return {
    youtube: { configured: youtubeConfigured(), connected, account: connected ? await youtubeAccount() : '' },
    instagram: { configured: !!ig, username: ig?.username || '', userId: ig?.userId || '' },
  };
}

const isBusy = (pub) => !!pub?.busy && Date.now() - (pub.busyAt ? +new Date(pub.busyAt) : 0) < STALE_BUSY_MS;

/**
 * Where does this video go, and what happened? One entry per platform:
 * state = done | uploading | pending | waiting | error | off | na   (na = this video never goes there)
 * Shorts go to YouTube AND Instagram; the long video goes to YouTube only.
 */
export function platformStatus(reel, st, integ) {
  const pub = reel.publish || {};
  const one = (name, label) => {
    const p = pub[name];
    if (name === 'instagram' && reel.format === 'long') return { name, label, state: 'na', text: 'Long video sirf YouTube par jaati hai' };
    if (p?.state === 'done') return { name, label, state: 'done', url: p.url || '', at: p.at, text: p.scheduled ? 'YouTube par schedule ho gayi, time par public hogi' : 'Upload ho gayi' };
    if (isBusy(pub)) return { name, label, state: 'uploading', text: 'Upload ho rahi hai...' };
    if (p?.state === 'error') {
      const tries = p.tries || 1;
      const retry = p.fatal ? 'Ye khud theek nahi hoga: pehle neeche likha problem solve karo, phir "Dobara upload karo" dabao'
        : st.autoPublish && tries < MAX_TRIES ? `khud dobara try hoga (~${Math.round(backoffMs(tries) / 60e3)} min baad)` : '"Dobara upload karo" dabao';
      return { name, label, state: 'error', error: `${p.hint ? `${p.hint} | ` : ''}${p.error || ''}`, tries, at: p.at, text: `Upload fail (${tries} baar). ${retry}` };
    }
    const enabled = name === 'youtube' ? st.youtube : st.instagram;
    const i = integ[name] || {};
    if (!enabled) return { name, label, state: 'off', text: 'Settings mein band hai' };
    if (!i.configured) return { name, label, state: 'off', text: name === 'youtube' ? 'Server par YouTube keys (.env) nahi hain' : 'Instagram connect nahi hua (Settings -> Instagram)' };
    if (name === 'youtube' && !i.connected) return { name, label, state: 'off', text: 'YouTube connect nahi hua (Settings -> YouTube connect)' };
    if (reel.status === 'approved') return { name, label, state: 'pending', text: st.autoPublish ? 'Time par khud upload hogi' : 'Auto-post band hai, "Abhi post karo" dabao' };
    if (reel.status === 'ready') return { name, label, state: 'waiting', text: 'Approve karoge tab upload hogi' };
    return { name, label, state: 'waiting', text: 'Video abhi ban rahi hai' };
  };
  return { youtube: one('youtube', 'YouTube'), instagram: one('instagram', 'Instagram') };
}

/** which platforms still have work for this reel */
async function buildJobs(reel, st, state, { now, auto }) {
  const file = path.join(config.paths.storage, 'videos', reel.videoFile);
  const when = now ? null : reel.scheduledFor;
  const skip = (n) => auto && state[n]?.fatal; // auto-retry never repeats a fatal error
  const jobs = [];
  if (st.youtube && youtubeConfigured() && (await youtubeConnected()) && state.youtube?.state !== 'done' && !skip('youtube')) {
    jobs.push(['youtube', async () => uploadYoutube({ file, ...youtubeText(reel), privacy: st.youtubePrivacy, publishAt: when ? new Date(when) : null })]);
  }
  if (reel.format === 'short' && st.instagram && (await instagramCreds()) && state.instagram?.state !== 'done' && !skip('instagram')) {
    const sc = reel.script || {};
    jobs.push(['instagram', async () => uploadInstagramReel({ file, reelId: String(reel._id), caption: `${sc.caption || ''}\n\n${(sc.hashtags || []).slice(0, 25).join(' ')}` })]);
  }
  return jobs;
}

/** Upload one reel to every enabled + configured platform. Returns the new publish state. Only ONE upload per reel at a time. */
export async function publishReel(id, { now = false, auto = false } = {}) {
  const key = String(id);
  if (running.has(key)) throw new Error('Is video ki upload pehle se chal rahi hai, thoda ruko');
  running.add(key); // (set before the first await, so two callers can never both start)
  try {
    const reel = await Reel.findById(id);
    if (!reel?.videoFile) throw new Error('video ready nahi hai (files delete ho chuki hongi: Videos tab se "Naya look" banao)');
    const st = await getSettings();
    const state = { ...(reel.publish || {}) };
    delete state.busy; delete state.busyAt; delete state.error; delete state.fails; // old leftovers
    const jobs = await buildJobs(reel, st, state, { now, auto });
    if (!jobs.length) {
      if (!Object.keys(state).length) throw new Error('Koi platform connected/enabled nahi hai (Settings dekho)');
      return state;
    }
    await Reel.updateOne({ _id: id }, { publish: { ...state, busy: true, busyAt: new Date() } });
    // YouTube and Instagram run side by side: a slow Instagram never delays YouTube
    await Promise.all(jobs.map(async ([name, fn]) => {
      try {
        const r = await fn();
        state[name] = { state: 'done', id: r.id, url: r.url, scheduled: !!r.scheduled, at: new Date(), ...(r.method ? { method: r.method } : {}) };
      } catch (e) {
        console.error(`[publish] ${name} ${key.slice(-6)}: ${String(e.message).slice(0, 300)}`);
        state[name] = { state: 'error', error: String(e.message).slice(0, 900), tries: (state[name]?.tries || 0) + 1, at: new Date(), ...(e.fatal ? { fatal: true } : {}), ...(e.hint ? { hint: e.hint } : {}) };
      }
    }));
    const enabled = ['youtube', 'instagram'].filter((n) => state[n]);
    const all = enabled.length && enabled.every((n) => state[n].state === 'done');
    await Reel.updateOne({ _id: id }, { publish: state, ...(all ? { status: 'published' } : {}) });
    return state;
  } catch (e) {
    // never leave the reel flagged busy
    await Reel.updateOne({ _id: id }, { $unset: { 'publish.busy': 1, 'publish.busyAt': 1 } }).catch(() => {});
    throw e;
  } finally { running.delete(key); }
}

/** the "Abhi post karo / Dobara upload karo" buttons: checks quickly, then uploads in the BACKGROUND (an upload can take minutes) */
export async function startPublish(id, opts = {}) {
  const reel = await Reel.findById(id).select('videoFile publish');
  if (!reel?.videoFile) throw new Error('video ready nahi hai (files delete ho chuki hongi: Videos tab se "Naya look" banao)');
  if (running.has(String(id)) || isBusy(reel.publish)) throw new Error('Is video ki upload pehle se chal rahi hai, 1-2 min baad status dekho');
  const p = publishReel(id, { ...opts, auto: false });
  p.catch((e) => console.error('[publish]', e.message));
  await new Promise((r) => setTimeout(r, 400)); // an instant error (nothing connected ...) is reported to the button
  if (!running.has(String(id))) await p; // already finished = either result or its error goes back to the button
  return { started: true };
}

/** called every minute (own guard per user, never blocks the planner) */
export async function publishDue() {
  const st = await getSettings();
  if (!st.autoPublish) return;
  const due = await Reel.find({ status: 'approved', scheduledFor: { $lte: new Date() }, videoFile: { $ne: null } }).sort({ scheduledFor: 1 }).limit(5);
  for (const r of due) {
    if (active >= MAX_PARALLEL) break;
    if (running.has(String(r._id)) || isBusy(r.publish)) continue;
    const pub = r.publish || {};
    const tries = Math.max(pub.youtube?.tries || 0, pub.instagram?.tries || 0);
    if (tries >= MAX_TRIES) continue;
    const lastTry = Math.max(...['youtube', 'instagram'].map((p) => (pub[p]?.state === 'error' && pub[p].at ? +new Date(pub[p].at) : 0)), 0);
    if (lastTry && Date.now() - lastTry < backoffMs(tries)) continue;
    active++;
    publishReel(r._id, { auto: true }).catch((e) => console.error('[publish]', e.message)).finally(() => { active--; }); // background: not awaited
  }
}
