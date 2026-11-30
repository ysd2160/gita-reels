// Instagram is picky about video files ("ProcessingFailedError"). This makes an IG-safe copy with the ffmpeg that ships with Remotion
// (no extra install): H.264 High, yuv420p, 30 fps constant, AAC stereo 44.1 kHz, moov atom first (faststart), max 1080 wide.
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { RenderInternals } from '@remotion/renderer';

export const ffmpegPath = () => {
  try { return RenderInternals.getExecutablePath({ type: 'ffmpeg', indent: false, logLevel: 'error', binariesDirectory: null }); } catch { return ''; }
};

/** returns the path of the safe copy (next to the original, "<name>.ig.mp4"); throws if ffmpeg is missing or fails */
export async function makeInstagramSafe(file) {
  const bin = ffmpegPath();
  if (!bin) throw new Error('ffmpeg nahi mila (Remotion ki compositor package install hai?)');
  const out = path.join(path.dirname(file), `${path.basename(file, path.extname(file))}.ig.mp4`);
  const args = ['-y', '-i', file,
    '-map', '0:v:0', '-map', '0:a:0?',
    '-vf', "scale='min(1080,iw)':-2,format=yuv420p", '-r', '30',
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1', '-preset', 'veryfast', '-crf', '21', '-maxrate', '12M', '-bufsize', '24M',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2',
    '-movflags', '+faststart', '-shortest', out];
  await new Promise((resolve, reject) => {
    const p = spawn(bin, args, { windowsHide: true });
    let err = '';
    p.stderr.on('data', (d) => { err = (err + d).slice(-1500); });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}: ${err.split('\n').slice(-4).join(' ').slice(0, 300)}`))));
  });
  const st = await fs.stat(out);
  if (st.size < 2_000) throw new Error('IG-safe copy bahut chhoti bani');
  return out;
}
