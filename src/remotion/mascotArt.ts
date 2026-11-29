// Built-in cartoon mascot: a friendly chibi Bal Krishna drawn as plain SVG (no image files needed).
// Every cartoon reel uses THIS character, so the channel gets one recognisable face (like the mascot in the reference reel).
// You can replace any pose with your own transparent PNG: put assets/mascot/<pose>.png (see GUIDE_CARTOON_REELS.md).
export type Pose = 'idle' | 'happy' | 'shock' | 'think' | 'point' | 'pray' | 'sad' | 'laugh';
export const POSES: Pose[] = ['idle', 'happy', 'shock', 'think', 'point', 'pray', 'sad', 'laugh'];
export const isPose = (p: unknown): p is Pose => typeof p === 'string' && (POSES as string[]).includes(p);

export const MASCOT_W = 400;
export const MASCOT_H = 644;
export const MASCOT_VIEWBOX = '0 -64 400 644';

const C = {
  line: '#1c2a63', skin: '#4f86f0', skinShade: '#3a6bd0', skinLight: '#8db4ff', hair: '#1a2150',
  gold: '#ffc83d', goldDark: '#b87414', cheek: '#ff8fa6', dhoti: '#ffd43b', dhotiFold: '#f0a500', sash: '#e8453c',
  mouth: '#7a1f2b', tongue: '#ff7f93', white: '#ffffff', wood: '#a8641e',
};

type Opts = { pose?: Pose; blink?: number; talk?: number };

const arm = (d: string, hand: [number, number], w = 36) => `
  <path d="${d}" fill="none" stroke="${C.line}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${C.skin}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${hand[0]}" cy="${hand[1]}" r="23" fill="${C.skin}" stroke="${C.line}" stroke-width="5"/>`;

const eye = (cx: number, cy: number, o: { rx?: number; ry?: number; px?: number; py?: number; pr?: number; blink: number; closed?: boolean; happy?: boolean }) => {
  const { rx = 30, ry = 36, px = 0, py = 0, pr = 17, blink, closed, happy } = o;
  if (happy) return `<path d="M${cx - 27} ${cy + 8} Q${cx} ${cy - 30} ${cx + 27} ${cy + 8}" fill="none" stroke="${C.line}" stroke-width="8" stroke-linecap="round"/>`;
  if (closed || blink > 0.92) return `<path d="M${cx - 27} ${cy} Q${cx} ${cy + 16} ${cx + 27} ${cy}" fill="none" stroke="${C.line}" stroke-width="8" stroke-linecap="round"/>`;
  const sy = Math.max(0.12, 1 - blink);
  return `<g transform="translate(${cx} ${cy}) scale(1 ${sy.toFixed(3)}) translate(${-cx} ${-cy})">
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.white}" stroke="${C.line}" stroke-width="5"/>
    <circle cx="${cx + px}" cy="${cy + py}" r="${pr}" fill="${C.line}"/>
    <circle cx="${cx + px + 6}" cy="${cy + py - 7}" r="${Math.max(4, pr / 3.2)}" fill="${C.white}"/>
  </g>`;
};

const brow = (d: string) => `<path d="${d}" fill="none" stroke="${C.hair}" stroke-width="9" stroke-linecap="round"/>`;

export function mascotSvg({ pose = 'idle', blink = 0, talk = 0 }: Opts = {}): string {
  const P = isPose(pose) ? pose : 'idle';
  // ---- arms per pose (shoulders at 140,322 / 260,322)
  let arms = '';
  let flute = '';
  if (P === 'idle') {
    arms = arm('M140 322 Q108 380 126 436', [126, 440]) + arm('M260 322 Q292 376 276 428', [276, 432]);
    flute = `<g transform="rotate(-38 276 432)"><rect x="244" y="424" width="118" height="15" rx="7" fill="${C.wood}" stroke="${C.line}" stroke-width="4"/>${[270, 292, 314, 336].map((x) => `<circle cx="${x}" cy="431.5" r="3.2" fill="${C.line}"/>`).join('')}</g>
      <circle cx="276" cy="432" r="23" fill="${C.skin}" stroke="${C.line}" stroke-width="5"/>`;
  } else if (P === 'happy') arms = arm('M140 322 Q70 292 62 214', [62, 208]) + arm('M260 322 Q330 292 338 214', [338, 208]);
  else if (P === 'shock') arms = arm('M140 322 Q84 338 104 252', [106, 246]) + arm('M260 322 Q316 338 296 252', [294, 246]);
  else if (P === 'think') arms = arm('M140 322 Q146 402 214 380', [214, 376]) + arm('M260 322 Q312 344 236 276', [232, 270]);
  else if (P === 'point') arms = arm('M140 322 Q102 376 150 412', [152, 414]) + arm('M260 322 Q330 296 360 214', [362, 206]) + `<path d="M362 206 L372 170" stroke="${C.line}" stroke-width="22" stroke-linecap="round"/><path d="M362 206 L372 170" stroke="${C.skin}" stroke-width="13" stroke-linecap="round"/>`;
  else if (P === 'pray') arms = arm('M140 322 Q148 384 194 376', [200, 372]) + arm('M260 322 Q252 384 206 376', [200, 372]);
  else if (P === 'sad') arms = arm('M140 322 Q112 384 134 440', [134, 444]) + arm('M260 322 Q288 384 266 440', [266, 444]);
  else if (P === 'laugh') arms = arm('M140 322 Q124 388 178 404', [184, 400]) + arm('M260 322 Q276 388 222 404', [216, 400]);

  // ---- face per pose
  const gaze: Record<Pose, { px: number; py: number }> = {
    idle: { px: 0, py: 2 }, happy: { px: 0, py: 0 }, shock: { px: 0, py: 0 }, think: { px: -9, py: -10 }, point: { px: 8, py: -4 }, pray: { px: 0, py: 0 }, sad: { px: 0, py: 10 }, laugh: { px: 0, py: 0 },
  };
  const g = gaze[P];
  const wide = P === 'shock';
  const eyes = [155, 245].map((cx) => eye(cx, 196, {
    rx: wide ? 33 : 30, ry: wide ? 42 : 36, pr: wide ? 11 : 17, px: g.px, py: g.py, blink,
    closed: P === 'pray', happy: P === 'laugh',
  })).join('');
  const brows: Record<Pose, string> = {
    idle: brow('M122 150 Q155 134 188 148') + brow('M212 148 Q245 134 278 150'),
    happy: brow('M122 142 Q155 124 188 140') + brow('M212 140 Q245 124 278 142'),
    shock: brow('M124 140 Q155 126 186 138') + brow('M214 138 Q245 126 276 140'),
    think: brow('M122 150 Q155 140 188 156') + brow('M212 140 Q245 124 278 142'),
    point: brow('M122 146 Q155 128 188 144') + brow('M212 144 Q245 128 278 146'),
    pray: brow('M122 152 Q155 140 188 152') + brow('M212 152 Q245 140 278 152'),
    sad: brow('M120 156 Q150 156 188 134') + brow('M212 134 Q250 156 280 156'),
    laugh: brow('M122 142 Q155 122 188 138') + brow('M212 138 Q245 122 278 142'),
  };
  const open = (h: number, w = 38) => `<path d="M${200 - w} 248 Q200 ${244 + h * 0.15} ${200 + w} 248 Q${200 + w - 4} ${248 + h} 200 ${252 + h} Q${200 - w + 4} ${248 + h} ${200 - w} 248 Z" fill="${C.mouth}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="200" cy="${248 + h * 0.86}" rx="${w * 0.52}" ry="${Math.max(3, h * 0.2)}" fill="${C.tongue}"/>`;
  const talkH = Math.round(8 + talk * 26);
  const mouths: Record<Pose, string> = {
    idle: talk > 0.05 ? open(talkH) : `<path d="M168 246 Q200 276 232 246" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`,
    happy: open(Math.max(34, talkH)),
    shock: `<ellipse cx="200" cy="262" rx="${16 + talk * 4}" ry="${22 + talk * 6}" fill="${C.mouth}" stroke="${C.line}" stroke-width="5"/>`,
    think: talk > 0.05 ? open(Math.min(talkH, 22), 28) : `<path d="M176 258 Q200 248 226 262" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`,
    point: open(Math.max(26, talkH)),
    pray: `<path d="M174 250 Q200 270 226 250" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`,
    sad: talk > 0.05 ? open(Math.min(talkH, 20), 26) : `<path d="M172 266 Q200 240 228 266" fill="none" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>`,
    laugh: open(Math.max(44, talkH + 12), 46),
  };
  const tear = P === 'sad' ? `<path d="M124 236 Q114 256 124 266 Q136 256 124 236 Z" fill="#9fd8ff" stroke="${C.line}" stroke-width="3"/>` : '';
  const tilt: Record<Pose, number> = { idle: 0, happy: -3, shock: 0, think: 6, point: -4, pray: 2, sad: -5, laugh: 4 };

  const feather = `
    <path d="M262 100 C296 66 304 30 298 -8" fill="none" stroke="#2e7d32" stroke-width="7" stroke-linecap="round"/>
    <g transform="rotate(8 298 -4)">
      <ellipse cx="298" cy="-6" rx="27" ry="40" fill="#19a3a0" stroke="${C.line}" stroke-width="4"/>
      <ellipse cx="298" cy="-4" rx="17" ry="28" fill="#1565c0"/>
      <ellipse cx="298" cy="-2" rx="9" ry="14" fill="#ffd54f"/>
      <ellipse cx="298" cy="0" rx="4" ry="7" fill="#7a1f2b"/>
    </g>`;

  return `
  <ellipse cx="200" cy="556" rx="118" ry="14" fill="#000" opacity="0.18"/>
  <!-- legs / dhoti -->
  <ellipse cx="166" cy="552" rx="30" ry="14" fill="${C.skin}" stroke="${C.line}" stroke-width="5"/>
  <ellipse cx="234" cy="552" rx="30" ry="14" fill="${C.skin}" stroke="${C.line}" stroke-width="5"/>
  <path d="M136 430 C126 478 120 520 130 546 L270 546 C280 520 274 478 264 430 Z" fill="${C.dhoti}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M170 452 Q176 500 168 540 M200 452 L200 544 M230 452 Q224 500 232 540" fill="none" stroke="${C.dhotiFold}" stroke-width="4" stroke-linecap="round"/>
  <!-- torso -->
  <path d="M128 304 C116 362 124 424 138 440 L262 440 C276 424 284 362 272 304 Z" fill="${C.skin}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M138 428 L262 428 L262 450 L138 450 Z" fill="${C.sash}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M152 306 Q200 372 248 306" fill="none" stroke="${C.white}" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 15"/>
  <circle cx="200" cy="354" r="12" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="4"/>
  <!-- arms in front of the body -->
  ${arms}
  ${flute}
  <!-- head -->
  <g transform="rotate(${tilt[P]} 200 300)">
    <circle cx="90" cy="208" r="20" fill="${C.skin}" stroke="${C.line}" stroke-width="5"/><circle cx="90" cy="236" r="7" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="3"/>
    <circle cx="310" cy="208" r="20" fill="${C.skin}" stroke="${C.line}" stroke-width="5"/><circle cx="310" cy="236" r="7" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="3"/>
    <rect x="172" y="276" width="56" height="40" rx="14" fill="${C.skinShade}"/>
    <ellipse cx="200" cy="190" rx="114" ry="106" fill="${C.skin}" stroke="${C.line}" stroke-width="6"/>
    <ellipse cx="150" cy="140" rx="46" ry="24" fill="${C.skinLight}" opacity="0.35"/>
    <path d="M88 190 C82 90 150 64 200 64 C250 64 318 90 312 190 C292 146 252 132 200 132 C148 132 108 146 88 190 Z" fill="${C.hair}" stroke="${C.line}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="200" cy="140" r="14" fill="${C.hair}"/><circle cx="174" cy="146" r="10" fill="${C.hair}"/><circle cx="226" cy="146" r="10" fill="${C.hair}"/>
    <path d="M112 124 L124 78 L158 106 L200 62 L242 106 L276 78 L288 124 Q200 138 112 124 Z" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="200" cy="96" r="9" fill="${C.sash}" stroke="${C.goldDark}" stroke-width="3"/><circle cx="154" cy="112" r="6" fill="#19a3a0"/><circle cx="246" cy="112" r="6" fill="#19a3a0"/>
    ${feather}
    <path d="M190 150 Q200 176 210 150" fill="none" stroke="${C.white}" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="164" r="4.5" fill="${C.sash}"/>
    ${brows[P]}
    ${eyes}
    <path d="M193 230 Q200 238 207 230" fill="none" stroke="${C.skinShade}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="118" cy="236" r="17" fill="${C.cheek}" opacity="0.55"/><circle cx="282" cy="236" r="17" fill="${C.cheek}" opacity="0.55"/>
    ${mouths[P]}
    ${tear}
  </g>`;
}
