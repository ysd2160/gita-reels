// Flat vector characters for the "explainer" reels (the mythology explainer look: Ram, Lakshmi, Ganesh, Vishnu ...).
// Every character is the SAME puppet rig (head, crown, torso, two jointed arms, garment, feet) with its own colours,
// crown, garment and held item, so all characters of a video look like one hand-drawn series.
// Coordinates: viewBox 0 0 400 860, feet at the bottom (y ~ 840), head at the top.
import React from 'react';

export type CharId =
  | 'ram' | 'sita' | 'lakshman' | 'hanuman' | 'lakshmi' | 'ganesh' | 'vishnu' | 'krishna' | 'radha' | 'shiva' | 'parvati'
  | 'saraswati' | 'durga' | 'brahma' | 'narad' | 'rishi' | 'arjun' | 'ravan' | 'king' | 'queen' | 'man' | 'woman' | 'child' | 'deva' | 'asura';
export type Pose = 'stand' | 'bless' | 'wave' | 'namaste' | 'point' | 'think' | 'joy' | 'give' | 'pull' | 'recline';
export type Mood = 'calm' | 'smile' | 'happy' | 'sad' | 'angry' | 'shock' | 'sleep';

type Crown = 'mukut' | 'small' | 'jata' | 'feather' | 'horns' | 'bun' | 'topknot' | 'short' | 'none';
type Item = 'bow' | 'lotus' | 'flute' | 'trishul' | 'chakra' | 'mace' | 'veena' | 'book' | 'kamandal' | 'sword' | 'modak' | 'conch' | 'none';
type Spec = {
  skin: string; shade: string;
  head?: 'human' | 'elephant' | 'monkey';
  female?: boolean;
  crown: Crown;
  hair?: string;
  longHair?: boolean;
  top?: 'bare' | 'blouse' | 'kurta';
  topColor?: string;
  bottom: 'dhoti' | 'lehenga' | 'robe';
  bottomColor: string; bottomShade: string; border?: string;
  sash?: string;
  belt?: string;
  item?: Item; item2?: Item;
  halo?: boolean;
  tilak?: 'vaishnav' | 'bindi' | 'tripundra' | 'none';
  beard?: string;
  mustache?: boolean;
  snake?: boolean;
  tail?: boolean;
  quiver?: boolean;
  stripes?: boolean;
  lotusBase?: boolean;
  scale?: number; // child / crowd figures are drawn smaller
};

const INK = '#2b1830';
const GOLD = '#f2b632';
const GOLD_D = '#c4840f';
const RED_GEM = '#d0263c';
const BLUE_SKIN = { skin: '#5d8fd8', shade: '#4672bd' };
const FAIR = { skin: '#f1c29a', shade: '#dba27a' };
const WHEAT = { skin: '#e7b083', shade: '#cc916a' };

export const SPECS: Record<CharId, Spec> = {
  ram: { ...BLUE_SKIN, crown: 'mukut', hair: '#1d1630', longHair: true, bottom: 'dhoti', bottomColor: '#f6c431', bottomShade: '#df9f12', border: '#d0263c', sash: '#f4efe4', belt: '#d0263c', item: 'bow', halo: true, tilak: 'vaishnav', quiver: true },
  lakshman: { ...WHEAT, crown: 'mukut', hair: '#1d1630', longHair: true, bottom: 'dhoti', bottomColor: '#f39a2b', bottomShade: '#d77c14', border: '#8a1f2c', sash: '#f4efe4', belt: '#8a1f2c', item: 'bow', tilak: 'vaishnav', quiver: true },
  sita: { ...FAIR, female: true, crown: 'small', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#f3b52f', bottom: 'lehenga', bottomColor: '#c2264a', bottomShade: '#9c1a3a', border: GOLD, sash: '#e2537a', item: 'lotus', halo: true, tilak: 'bindi' },
  lakshmi: { ...FAIR, female: true, crown: 'mukut', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#f3b52f', bottom: 'lehenga', bottomColor: '#b3163c', bottomShade: '#8c0f2f', border: GOLD, sash: '#d92f4f', item: 'none', halo: true, tilak: 'bindi', lotusBase: true },
  parvati: { ...FAIR, female: true, crown: 'mukut', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#d7263d', bottom: 'lehenga', bottomColor: '#2f9e5b', bottomShade: '#217a45', border: GOLD, sash: '#f3b52f', item: 'lotus', halo: true, tilak: 'bindi' },
  saraswati: { ...FAIR, female: true, crown: 'small', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#f3b52f', bottom: 'lehenga', bottomColor: '#f6f1e6', bottomShade: '#ddd3c0', border: GOLD, sash: '#f3b52f', item: 'veena', halo: true, tilak: 'bindi' },
  durga: { ...FAIR, female: true, crown: 'mukut', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#f3b52f', bottom: 'lehenga', bottomColor: '#d61f2c', bottomShade: '#a8121f', border: GOLD, sash: '#f39a2b', item: 'trishul', halo: true, tilak: 'bindi' },
  radha: { ...FAIR, female: true, crown: 'small', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#f17aa6', bottom: 'lehenga', bottomColor: '#e9558b', bottomShade: '#c33a6e', border: GOLD, sash: '#f7c948', item: 'lotus', halo: true, tilak: 'bindi' },
  queen: { ...FAIR, female: true, crown: 'small', hair: '#1d1630', longHair: true, top: 'blouse', topColor: '#7b3fb0', bottom: 'lehenga', bottomColor: '#5c2a91', bottomShade: '#45206f', border: GOLD, sash: '#f3b52f', item: 'none', tilak: 'bindi' },
  woman: { ...WHEAT, female: true, crown: 'bun', hair: '#1d1630', top: 'blouse', topColor: '#2f7fd0', bottom: 'lehenga', bottomColor: '#f0a13a', bottomShade: '#d0811c', border: '#b3163c', sash: '#f0a13a', item: 'none', tilak: 'bindi' },
  ganesh: { skin: '#f4a3a0', shade: '#dc8582', head: 'elephant', crown: 'small', bottom: 'dhoti', bottomColor: '#d22e4a', bottomShade: '#a81d38', border: GOLD, sash: '#f3b52f', belt: GOLD, item: 'modak', halo: true, tilak: 'vaishnav' },
  hanuman: { skin: '#e07a32', shade: '#bd5f20', head: 'monkey', crown: 'small', bottom: 'dhoti', bottomColor: '#d22e2e', bottomShade: '#a61d1d', border: GOLD, sash: '#f3b52f', belt: GOLD, item: 'mace', tail: true, tilak: 'vaishnav' },
  vishnu: { ...BLUE_SKIN, crown: 'mukut', hair: '#1d1630', longHair: true, bottom: 'dhoti', bottomColor: '#f6c431', bottomShade: '#df9f12', border: '#d0263c', sash: '#d0263c', belt: GOLD, item: 'chakra', item2: 'conch', halo: true, tilak: 'vaishnav' },
  krishna: { skin: '#4f7fd0', shade: '#3c66b3', crown: 'feather', hair: '#1d1630', longHair: true, bottom: 'dhoti', bottomColor: '#f6c431', bottomShade: '#df9f12', border: '#2f9e5b', sash: '#2f9e5b', belt: GOLD, item: 'flute', halo: true, tilak: 'vaishnav' },
  shiva: { skin: '#a7c3e3', shade: '#86a5cc', crown: 'jata', hair: '#1d1630', longHair: true, bottom: 'dhoti', bottomColor: '#e9a23b', bottomShade: '#c7801f', stripes: true, sash: 'none', belt: '#6b3f22', item: 'trishul', halo: true, tilak: 'tripundra', snake: true },
  brahma: { skin: '#f0b27a', shade: '#d49461', crown: 'mukut', hair: '#efe9dd', bottom: 'dhoti', bottomColor: '#d23a2e', bottomShade: '#a8251c', border: GOLD, sash: '#f3b52f', belt: GOLD, item: 'book', halo: true, tilak: 'vaishnav', beard: '#f4f1ea' },
  narad: { ...WHEAT, crown: 'topknot', hair: '#efe9dd', bottom: 'robe', bottomColor: '#f39a2b', bottomShade: '#d77c14', sash: '#f39a2b', item: 'veena', tilak: 'vaishnav', beard: '#f4f1ea' },
  rishi: { ...WHEAT, crown: 'topknot', hair: '#efe9dd', bottom: 'robe', bottomColor: '#f08a24', bottomShade: '#cf6d12', sash: '#f08a24', item: 'kamandal', tilak: 'tripundra', beard: '#f4f1ea' },
  arjun: { ...WHEAT, crown: 'mukut', hair: '#1d1630', longHair: true, bottom: 'dhoti', bottomColor: '#f2f0e8', bottomShade: '#d8d2c2', border: GOLD, sash: '#d0263c', belt: GOLD, item: 'bow', tilak: 'vaishnav', quiver: true },
  ravan: { skin: '#7c5a8f', shade: '#634574', crown: 'mukut', hair: '#120d1a', longHair: true, bottom: 'dhoti', bottomColor: '#4a2a6b', bottomShade: '#361d50', border: GOLD, sash: '#2a1a3a', belt: GOLD, item: 'sword', mustache: true },
  king: { ...WHEAT, crown: 'mukut', hair: '#1d1630', bottom: 'dhoti', bottomColor: '#7b3fb0', bottomShade: '#5c2a91', border: GOLD, sash: '#f3b52f', belt: GOLD, item: 'none', mustache: true, tilak: 'vaishnav' },
  man: { ...WHEAT, crown: 'short', hair: '#1d1630', top: 'kurta', topColor: '#f6f1e6', bottom: 'dhoti', bottomColor: '#f6f1e6', bottomShade: '#d9d1c0', sash: '#f39a2b', item: 'none', tilak: 'vaishnav', mustache: true },
  child: { ...FAIR, crown: 'short', hair: '#1d1630', top: 'kurta', topColor: '#f7c948', bottom: 'dhoti', bottomColor: '#f39a2b', bottomShade: '#d77c14', item: 'none', tilak: 'vaishnav', scale: 0.62 },
  deva: { skin: '#f3c94a', shade: '#d9ab2a', crown: 'small', hair: '#1d1630', bottom: 'dhoti', bottomColor: '#f39a2b', bottomShade: '#d77c14', sash: '#f6f1e6', belt: GOLD, item: 'none', tilak: 'vaishnav' },
  asura: { skin: '#8a2f4a', shade: '#6d2239', crown: 'horns', hair: '#1a0f18', bottom: 'dhoti', bottomColor: '#3b2147', bottomShade: '#2a1634', sash: '#1a0f18', belt: '#5a3d1a', item: 'none', mustache: true },
};

// arm angles for each pose: [shoulder, elbow] for the viewer-left arm (A) and the viewer-right arm (B). 0 = hanging down, + = outward.
const POSE_ARMS: Record<Pose, { A: [number, number]; B: [number, number] }> = {
  stand: { A: [10, -8], B: [12, -10] },
  bless: { A: [28, 132], B: [12, -10] },
  wave: { A: [34, 140], B: [12, -10] },
  namaste: { A: [10, -122], B: [10, -122] },
  point: { A: [80, 8], B: [12, -10] },
  think: { A: [10, -8], B: [14, -160] },
  joy: { A: [150, 18], B: [150, 18] },
  give: { A: [42, 34], B: [12, -10] },
  pull: { A: [62, -30], B: [62, -30] },
  recline: { A: [10, -8], B: [12, -10] },
};

const U = 116; // upper arm
const F = 104; // forearm

const Item: React.FC<{ item: Item; t: number }> = ({ item, t }) => {
  switch (item) {
    case 'bow': return (
      <g>
        <path d="M-6 -190 Q-70 0 -6 190" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <path d="M-6 -190 Q-70 0 -6 190" fill="none" stroke="#9c5a26" strokeWidth={8} strokeLinecap="round" />
        <line x1={-6} y1={-190} x2={-6} y2={190} stroke="#f4efe4" strokeWidth={2.2} />
      </g>
    );
    case 'lotus': return <Lotus x={0} y={-14} s={0.7} />;
    case 'flute': return (
      <g transform="rotate(-62)">
        <rect x={-8} y={-130} width={16} height={190} rx={8} fill="#c68a3c" stroke={INK} strokeWidth={3} />
        {[-100, -78, -56, -34].map((y) => <circle key={y} cx={0} cy={y} r={3} fill={INK} />)}
        <path d="M-9 -20 L9 -20 M-9 20 L9 20" stroke={GOLD} strokeWidth={4} />
      </g>
    );
    case 'trishul': return (
      <g>
        <rect x={-6} y={-250} width={12} height={460} rx={5} fill="#c9cfd8" stroke={INK} strokeWidth={3} />
        <path d="M-42 -300 Q-44 -230 0 -222 Q44 -230 42 -300 Q30 -250 0 -250 Q-30 -250 -42 -300 Z" fill="#dfe4ec" stroke={INK} strokeWidth={3} />
        <path d="M0 -330 L10 -250 L-10 -250 Z" fill="#dfe4ec" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-200} r={12} fill="#9b6b3c" stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'chakra': return (
      <g transform={`translate(0 -52) rotate(${(t * 220) % 360})`}>
        <circle r={34} fill={GOLD} stroke={INK} strokeWidth={3} />
        <circle r={22} fill="#fff1c2" stroke={GOLD_D} strokeWidth={3} />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -34 L6 -46 L-6 -46 Z" fill={GOLD} stroke={INK} strokeWidth={1.5} transform={`rotate(${i * 30})`} />)}
        <circle r={6} fill={RED_GEM} />
      </g>
    );
    case 'conch': return (
      <g transform="translate(0 -30) rotate(-20)">
        <path d="M-22 -10 Q0 -48 26 -18 Q34 10 6 30 Q-20 28 -22 -10 Z" fill="#fbf7ee" stroke={INK} strokeWidth={3} />
        <path d="M-10 -4 Q6 -24 18 -10" fill="none" stroke="#e5c9a8" strokeWidth={3} />
      </g>
    );
    case 'mace': return (
      <g>
        <rect x={-7} y={-150} width={14} height={260} rx={6} fill={GOLD_D} stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-190} r={52} fill={GOLD} stroke={INK} strokeWidth={4} />
        <path d="M-52 -190 H52 M0 -242 V-138" stroke={GOLD_D} strokeWidth={5} />
        <circle cx={0} cy={-248} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'veena': return (
      <g transform="rotate(-28)">
        <rect x={-8} y={-210} width={16} height={330} rx={7} fill="#8a4b20" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={110} r={46} fill="#b8692c" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={-200} r={26} fill="#b8692c" stroke={INK} strokeWidth={3} />
        <line x1={-3} y1={-200} x2={-3} y2={110} stroke="#f4efe4" strokeWidth={1.5} />
      </g>
    );
    case 'book': return (
      <g transform="translate(0 -18)">
        <rect x={-40} y={-30} width={80} height={56} rx={6} fill="#c0262f" stroke={INK} strokeWidth={3} />
        <rect x={-40} y={-6} width={80} height={10} fill={GOLD} />
      </g>
    );
    case 'kamandal': return (
      <g transform="translate(0 30)">
        <path d="M-34 -10 Q-40 40 0 46 Q40 40 34 -10 Z" fill="#9c5a26" stroke={INK} strokeWidth={3} />
        <path d="M-20 -14 Q0 -60 20 -14" fill="none" stroke={INK} strokeWidth={5} />
      </g>
    );
    case 'sword': return (
      <g transform="rotate(-12)">
        <path d="M-9 -250 L9 -250 L7 -40 L-7 -40 Z" fill="#d7dde6" stroke={INK} strokeWidth={3} />
        <path d="M0 -272 L9 -250 L-9 -250 Z" fill="#d7dde6" stroke={INK} strokeWidth={3} />
        <rect x={-30} y={-42} width={60} height={12} rx={5} fill={GOLD} stroke={INK} strokeWidth={3} />
        <rect x={-7} y={-30} width={14} height={40} rx={4} fill="#6b3f22" stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'modak': return (
      <g transform="translate(0 -14)">
        <ellipse cx={0} cy={10} rx={40} ry={12} fill={GOLD} stroke={INK} strokeWidth={3} />
        {[-20, 0, 20].map((x, i) => <path key={i} d={`M${x - 13} 6 Q${x} -${26 + (i === 1 ? 10 : 0)} ${x + 13} 6 Z`} fill="#fff1d6" stroke={INK} strokeWidth={2.5} />)}
      </g>
    );
    default: return null;
  }
};

export const Lotus: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -30, 30, 60].map((a) => (
      <path key={a} d="M0 0 Q-16 -30 0 -62 Q16 -30 0 0 Z" fill="#f59bb7" stroke="#b94a72" strokeWidth={2.5} transform={`rotate(${a * open})`} />
    ))}
    <path d="M0 0 Q-18 -34 0 -72 Q18 -34 0 0 Z" fill="#ffc2d4" stroke="#b94a72" strokeWidth={2.5} />
  </g>
);

const Arm: React.FC<{ spec: Spec; sh: number; el: number; item: Item; t: number; mirror?: boolean }> = ({ spec, sh, el, item, t, mirror }) => {
  const world = sh + el;
  return (
    <g transform={`rotate(${sh})`}>
      <rect x={-17} y={-6} width={34} height={U + 12} rx={17} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
      <rect x={-17} y={34} width={34} height={11} rx={4} fill={GOLD} stroke={INK} strokeWidth={2.5} />
      <g transform={`translate(0 ${U}) rotate(${el})`}>
        <rect x={-15} y={-8} width={30} height={F + 10} rx={15} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
        <rect x={-16} y={F - 26} width={32} height={10} rx={4} fill={GOLD} stroke={INK} strokeWidth={2.5} />
        <g transform={`translate(0 ${F + 6})`}>
          <g transform={`rotate(${-world})`}>
            {item !== 'none' ? <g transform={mirror ? 'scale(-1 1)' : undefined}><Item item={item} t={t} /></g> : null}
          </g>
          <circle r={19} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
          <path d="M-8 -6 Q0 4 8 -6" fill="none" stroke={spec.shade} strokeWidth={2.5} />
        </g>
        <circle r={9} fill={GOLD} stroke={INK} strokeWidth={2.5} />
      </g>
      <circle r={10} fill={GOLD} stroke={INK} strokeWidth={2.5} />
    </g>
  );
};

const Eye: React.FC<{ x: number; y: number; mood: Mood; blink: number; female?: boolean; small?: boolean; look: number }> = ({ x, y, mood, blink, female, small, look }) => {
  const w = small ? 11 : 15;
  if (mood === 'sleep' || blink > 0.5) {
    return <path d={`M${x - w} ${y} Q${x} ${y + 8} ${x + w} ${y}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
  }
  if (mood === 'happy') return <path d={`M${x - w} ${y + 3} Q${x} ${y - 12} ${x + w} ${y + 3}`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />;
  const open = mood === 'shock' ? 1.35 : 1;
  const h = (small ? 7 : 10) * open;
  return (
    <g>
      <path d={`M${x - w} ${y} Q${x} ${y - h - 3} ${x + w} ${y} Q${x} ${y + h - 1} ${x - w} ${y} Z`} fill="#fff" stroke={INK} strokeWidth={2.5} />
      <circle cx={x + look * 3} cy={y + 0.5} r={small ? 5 : 7} fill="#2a1810" />
      <circle cx={x + look * 3 + 2} cy={y - 2} r={2} fill="#fff" />
      <path d={`M${x - w - 2} ${y + 1} Q${x} ${y - h - 5} ${x + w + 2} ${y - 1}`} fill="none" stroke={INK} strokeWidth={female ? 4.5 : 3.5} strokeLinecap="round" />
      {female ? <path d={`M${x + w} ${y - 1} l6 -5`} stroke={INK} strokeWidth={3} strokeLinecap="round" /> : null}
    </g>
  );
};

const Brows: React.FC<{ mood: Mood; y: number; dx?: number; color?: string }> = ({ mood, y, dx = 24, color = INK }) => {
  const tilt = mood === 'angry' ? 7 : mood === 'sad' ? -6 : 0;
  const lift = mood === 'shock' ? -7 : 0;
  return (
    <g stroke={color} strokeWidth={4.5} fill="none" strokeLinecap="round">
      <path d={`M${200 - dx - 15} ${y + lift - tilt} Q${200 - dx} ${y + lift - 7} ${200 - dx + 15} ${y + lift + tilt}`} />
      <path d={`M${200 + dx - 15} ${y + lift + tilt} Q${200 + dx} ${y + lift - 7} ${200 + dx + 15} ${y + lift - tilt}`} />
    </g>
  );
};

const Mouth: React.FC<{ mood: Mood; y: number; female?: boolean; talk: number }> = ({ mood, y, female, talk }) => {
  const lip = female ? '#c4364d' : '#a8394a';
  if (talk > 0.15 && mood !== 'sleep' && mood !== 'shock') {
    const h = 4 + talk * 10;
    return <path d={`M188 ${y} Q200 ${y + h + 6} 212 ${y} Q200 ${y + 2} 188 ${y} Z`} fill="#7a1f2b" stroke={INK} strokeWidth={2.5} />;
  }
  switch (mood) {
    case 'happy': return <path d={`M184 ${y - 2} Q200 ${y + 22} 216 ${y - 2} Z`} fill="#7a1f2b" stroke={INK} strokeWidth={2.5} />;
    case 'smile': return <path d={`M186 ${y - 2} Q200 ${y + 12} 214 ${y - 2}`} fill="none" stroke={lip} strokeWidth={4} strokeLinecap="round" />;
    case 'sad': return <path d={`M188 ${y + 6} Q200 ${y - 4} 212 ${y + 6}`} fill="none" stroke={lip} strokeWidth={4} strokeLinecap="round" />;
    case 'angry': return <path d={`M187 ${y + 4} L213 ${y + 1}`} fill="none" stroke={lip} strokeWidth={4.5} strokeLinecap="round" />;
    case 'shock': return <ellipse cx={200} cy={y + 4} rx={8} ry={11} fill="#7a1f2b" stroke={INK} strokeWidth={2.5} />;
    default: return <path d={`M190 ${y} Q200 ${y + 6} 210 ${y}`} fill="none" stroke={lip} strokeWidth={4} strokeLinecap="round" />;
  }
};

const CrownArt: React.FC<{ crown: Crown; hair: string; female?: boolean }> = ({ crown, hair }) => {
  switch (crown) {
    case 'mukut': return (
      <g>
        <path d="M146 128 L150 78 Q172 66 182 42 L200 6 L218 42 Q228 66 250 78 L254 128 Z" fill={GOLD} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M164 118 L168 84 M236 118 L232 84 M200 30 L200 58" stroke={GOLD_D} strokeWidth={4} strokeLinecap="round" />
        <rect x={142} y={112} width={116} height={20} rx={6} fill={GOLD} stroke={INK} strokeWidth={3.5} />
        <circle cx={200} cy={88} r={12} fill={RED_GEM} stroke={INK} strokeWidth={3} />
        <circle cx={197} cy={84} r={3.5} fill="#ff9aa8" />
        {[160, 180, 220, 240].map((x) => <circle key={x} cx={x} cy={122} r={4} fill={RED_GEM} />)}
        <circle cx={200} cy={6} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'small': return (
      <g>
        <path d="M152 126 L156 96 L176 104 L188 76 L200 92 L212 76 L224 104 L244 96 L248 126 Z" fill={GOLD} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <rect x={148} y={114} width={104} height={16} rx={6} fill={GOLD} stroke={INK} strokeWidth={3} />
        <circle cx={200} cy={106} r={8} fill={RED_GEM} stroke={INK} strokeWidth={2.5} />
      </g>
    );
    case 'jata': return (
      <g>
        <ellipse cx={200} cy={84} rx={42} ry={48} fill={hair} stroke={INK} strokeWidth={3.5} />
        <ellipse cx={200} cy={44} rx={26} ry={24} fill={hair} stroke={INK} strokeWidth={3.5} />
        <path d="M168 70 Q200 58 232 70 M172 96 Q200 84 228 96" stroke="#3a3150" strokeWidth={4} fill="none" />
        <path d="M222 42 Q252 44 248 76 Q240 56 222 54 Z" fill="#f8f3d8" stroke={INK} strokeWidth={2.5} />
        <path d="M146 124 Q200 100 254 124 L254 134 Q200 112 146 134 Z" fill={hair} stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'feather': return (
      <g>
        <g transform="translate(232 40) rotate(24)">
          <path d="M0 60 Q-20 0 0 -50 Q20 0 0 60 Z" fill="#2f9e5b" stroke={INK} strokeWidth={3} />
          <ellipse cx={0} cy={-18} rx={12} ry={16} fill="#1f5fae" stroke={INK} strokeWidth={2} />
          <circle cx={0} cy={-18} r={6} fill="#f2b632" />
          <circle cx={0} cy={-18} r={3} fill="#12204a" />
        </g>
        <path d="M152 126 L158 92 L180 100 L200 70 L220 100 L242 92 L248 126 Z" fill={GOLD} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <rect x={148} y={114} width={104} height={16} rx={6} fill={GOLD} stroke={INK} strokeWidth={3} />
        <circle cx={200} cy={104} r={8} fill={RED_GEM} stroke={INK} strokeWidth={2.5} />
      </g>
    );
    case 'horns': return (
      <g>
        <path d="M156 118 Q130 70 150 40 Q156 82 178 108 Z" fill="#f1e6cf" stroke={INK} strokeWidth={3} />
        <path d="M244 118 Q270 70 250 40 Q244 82 222 108 Z" fill="#f1e6cf" stroke={INK} strokeWidth={3} />
        <path d="M144 134 Q200 92 256 134 Q200 116 144 134 Z" fill={hair} stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'bun': return (
      <g>
        <circle cx={200} cy={100} r={30} fill={hair} stroke={INK} strokeWidth={3} />
        {[178, 200, 222].map((x) => <circle key={x} cx={x} cy={80} r={6} fill="#fff6e0" stroke="#e8b04b" strokeWidth={2} />)}
        <path d="M142 150 Q146 104 200 100 Q254 104 258 150 Q230 122 200 122 Q170 122 142 150 Z" fill={hair} stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'topknot': return (
      <g>
        <ellipse cx={200} cy={92} rx={26} ry={22} fill={hair} stroke={INK} strokeWidth={3} />
        <path d="M142 152 Q146 108 200 106 Q254 108 258 152 Q228 128 200 128 Q172 128 142 152 Z" fill={hair} stroke={INK} strokeWidth={3} />
      </g>
    );
    case 'short': return <path d="M140 160 Q138 100 200 98 Q262 100 260 160 Q248 128 200 126 Q152 128 140 160 Z" fill={hair} stroke={INK} strokeWidth={3} />;
    default: return null;
  }
};

const HumanHead: React.FC<{ spec: Spec; mood: Mood; blink: number; talk: number; look: number }> = ({ spec, mood, blink, talk, look }) => (
  <g>
    {/* ears + earrings */}
    <ellipse cx={142} cy={188} rx={11} ry={17} fill={spec.skin} stroke={INK} strokeWidth={3} />
    <ellipse cx={258} cy={188} rx={11} ry={17} fill={spec.skin} stroke={INK} strokeWidth={3} />
    <circle cx={142} cy={214} r={8} fill={GOLD} stroke={INK} strokeWidth={2.5} />
    <circle cx={258} cy={214} r={8} fill={GOLD} stroke={INK} strokeWidth={2.5} />
    {/* face */}
    <path d="M142 168 Q140 100 200 98 Q260 100 258 168 Q258 238 200 252 Q142 238 142 168 Z" fill={spec.skin} stroke={INK} strokeWidth={3.5} />
    {/* hair line */}
    {spec.crown !== 'short' && spec.crown !== 'topknot' && spec.crown !== 'bun' ? (
      <path d={spec.female ? 'M142 168 Q140 118 200 112 Q260 118 258 168 Q246 132 206 128 L200 140 L194 128 Q154 132 142 168 Z' : 'M142 160 Q142 118 200 114 Q258 118 258 160 Q244 134 200 132 Q156 134 142 160 Z'} fill={spec.hair} stroke={INK} strokeWidth={3} />
    ) : null}
    {spec.female ? <path d="M200 112 L200 132" stroke={RED_GEM} strokeWidth={4} /> : null}
    <ellipse cx={166} cy={212} rx={12} ry={8} fill="#ff8a9a" opacity={0.35} />
    <ellipse cx={234} cy={212} rx={12} ry={8} fill="#ff8a9a" opacity={0.35} />
    <Brows mood={mood} y={164} color={spec.hair === '#efe9dd' ? '#d8d0c0' : INK} />
    <Eye x={176} y={182} mood={mood} blink={blink} female={spec.female} look={look} />
    <Eye x={224} y={182} mood={mood} blink={blink} female={spec.female} look={look} />
    <path d="M200 190 Q195 206 203 209" fill="none" stroke={spec.shade} strokeWidth={3.5} strokeLinecap="round" />
    {spec.female ? <circle cx={208} cy={207} r={6} fill="none" stroke={GOLD} strokeWidth={2.5} /> : null}
    {spec.beard ? (
      <path d="M150 210 Q160 300 200 318 Q240 300 250 210 Q236 242 200 244 Q164 242 150 210 Z" fill={spec.beard} stroke={INK} strokeWidth={3} />
    ) : null}
    {spec.mustache || spec.beard ? <path d="M178 222 Q190 214 200 220 Q210 214 222 222 Q210 228 200 224 Q190 228 178 222 Z" fill={spec.beard || spec.hair || INK} stroke={INK} strokeWidth={2} /> : null}
    <Mouth mood={mood} y={spec.beard ? 232 : 228} female={spec.female} talk={talk} />
    {/* tilak */}
    {spec.tilak === 'vaishnav' ? <g><path d="M192 160 L194 136 M208 160 L206 136" stroke="#fff6e8" strokeWidth={3.5} strokeLinecap="round" /><path d="M200 158 L200 140" stroke={RED_GEM} strokeWidth={3.5} strokeLinecap="round" /></g> : null}
    {spec.tilak === 'bindi' ? <circle cx={200} cy={152} r={5.5} fill={RED_GEM} /> : null}
    {spec.tilak === 'tripundra' ? (
      <g>
        {[140, 147, 154].map((y) => <path key={y} d={`M178 ${y} Q200 ${y - 3} 222 ${y}`} stroke="#fdfbf5" strokeWidth={3} fill="none" strokeLinecap="round" />)}
        <ellipse cx={200} cy={147} rx={4} ry={7} fill={RED_GEM} />
      </g>
    ) : null}
  </g>
);

const ElephantHead: React.FC<{ spec: Spec; mood: Mood; blink: number; t: number }> = ({ spec, mood, blink, t }) => {
  const flap = Math.sin(t * 2.2) * 3;
  return (
    <g>
      <g transform={`rotate(${-flap} 150 170)`}>
        <path d="M150 120 Q60 90 56 180 Q52 262 140 250 Q156 200 150 120 Z" fill={spec.skin} stroke={INK} strokeWidth={3.5} />
        <path d="M140 136 Q80 120 78 182 Q78 236 134 232 Z" fill="#f8c2bf" />
      </g>
      <g transform={`rotate(${flap} 250 170)`}>
        <path d="M250 120 Q340 90 344 180 Q348 262 260 250 Q244 200 250 120 Z" fill={spec.skin} stroke={INK} strokeWidth={3.5} />
        <path d="M260 136 Q320 120 322 182 Q322 236 266 232 Z" fill="#f8c2bf" />
      </g>
      <path d="M140 170 Q138 104 200 100 Q262 104 260 170 Q258 222 222 236 L178 236 Q142 222 140 170 Z" fill={spec.skin} stroke={INK} strokeWidth={3.5} />
      <Brows mood={mood} y={150} dx={26} />
      <Eye x={174} y={170} mood={mood} blink={blink} small look={0} />
      <Eye x={226} y={170} mood={mood} blink={blink} small look={0} />
      <path d="M226 214 Q246 228 240 250 Q230 236 218 226 Z" fill="#fbf7ee" stroke={INK} strokeWidth={2.5} />
      <path d={`M200 196 C198 252 214 288 196 316 C182 338 160 330 162 312`} fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" />
      <path d={`M200 196 C198 252 214 288 196 316 C182 338 160 330 162 312`} fill="none" stroke={spec.skin} strokeWidth={34} strokeLinecap="round" />
      {[230, 252, 274, 294].map((y) => <path key={y} d={`M190 ${y} Q202 ${y + 4} 214 ${y}`} stroke={spec.shade} strokeWidth={3} fill="none" />)}
      <ellipse cx={168} cy={206} rx={11} ry={7} fill="#ff8a9a" opacity={0.4} />
      <ellipse cx={232} cy={206} rx={11} ry={7} fill="#ff8a9a" opacity={0.4} />
      <g><path d="M192 148 L194 124 M208 148 L206 124" stroke="#fff6e8" strokeWidth={3.5} strokeLinecap="round" /><path d="M200 146 L200 128" stroke={RED_GEM} strokeWidth={3.5} strokeLinecap="round" /></g>
    </g>
  );
};

const MonkeyHead: React.FC<{ spec: Spec; mood: Mood; blink: number; talk: number }> = ({ spec, mood, blink, talk }) => (
  <g>
    <circle cx={140} cy={180} r={22} fill={spec.skin} stroke={INK} strokeWidth={3} />
    <circle cx={260} cy={180} r={22} fill={spec.skin} stroke={INK} strokeWidth={3} />
    <circle cx={140} cy={180} r={11} fill="#f3c29a" />
    <circle cx={260} cy={180} r={11} fill="#f3c29a" />
    <path d="M146 170 Q144 102 200 100 Q256 102 254 170 Q254 240 200 252 Q146 240 146 170 Z" fill={spec.skin} stroke={INK} strokeWidth={3.5} />
    <path d="M160 176 Q164 138 200 140 Q236 138 240 176 Q246 206 230 222 Q200 256 170 222 Q154 206 160 176 Z" fill="#f3c29a" stroke={INK} strokeWidth={2.5} />
    <Brows mood={mood} y={150} dx={22} />
    <Eye x={180} y={168} mood={mood} blink={blink} small look={0} />
    <Eye x={220} y={168} mood={mood} blink={blink} small look={0} />
    <circle cx={194} cy={196} r={3} fill={INK} /><circle cx={206} cy={196} r={3} fill={INK} />
    <Mouth mood={mood === 'calm' ? 'smile' : mood} y={218} talk={talk} />
    <g><path d="M193 134 L195 116 M207 134 L205 116" stroke="#fff6e8" strokeWidth={3} strokeLinecap="round" /><path d="M200 132 L200 118" stroke={RED_GEM} strokeWidth={3} strokeLinecap="round" /></g>
  </g>
);

const Bottom: React.FC<{ spec: Spec }> = ({ spec }) => {
  const legs = (y0: number) => (
    <g>
      <rect x={164} y={y0} width={30} height={830 - y0 - 18} rx={12} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
      <rect x={206} y={y0} width={30} height={830 - y0 - 18} rx={12} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
      <rect x={162} y={790} width={34} height={9} rx={4} fill={GOLD} stroke={INK} strokeWidth={2} />
      <rect x={204} y={790} width={34} height={9} rx={4} fill={GOLD} stroke={INK} strokeWidth={2} />
      <ellipse cx={172} cy={826} rx={28} ry={14} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
      <ellipse cx={228} cy={826} rx={28} ry={14} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
    </g>
  );
  if (spec.bottom === 'lehenga') {
    return (
      <g>
        <ellipse cx={172} cy={830} rx={26} ry={12} fill={spec.skin} stroke={INK} strokeWidth={3} />
        <ellipse cx={228} cy={830} rx={26} ry={12} fill={spec.skin} stroke={INK} strokeWidth={3} />
        <path d="M150 452 L250 452 Q272 600 304 812 Q200 832 96 812 Q128 600 150 452 Z" fill={spec.bottomColor} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M174 470 Q160 640 140 816 M226 470 Q240 640 260 816" stroke={spec.bottomShade} strokeWidth={6} fill="none" />
        <path d="M188 456 L182 822 M212 456 L218 822" stroke={spec.border || GOLD} strokeWidth={5} opacity={0.9} />
        <path d="M100 790 Q200 812 300 790 L304 812 Q200 834 96 812 Z" fill={spec.border || GOLD} stroke={INK} strokeWidth={3} />
        {[130, 165, 200, 235, 270].map((x) => <circle key={x} cx={x} cy={800 + Math.abs(200 - x) * -0.12} r={3.5} fill={RED_GEM} />)}
      </g>
    );
  }
  if (spec.bottom === 'robe') {
    return (
      <g>
        {legs(740)}
        <path d="M146 452 L254 452 Q270 600 276 770 Q200 786 124 770 Q130 600 146 452 Z" fill={spec.bottomColor} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M200 470 L196 776" stroke={spec.bottomShade} strokeWidth={6} />
      </g>
    );
  }
  return (
    <g>
      {legs(672)}
      <path d="M148 452 L252 452 Q266 560 270 690 Q236 706 206 690 L200 560 L194 690 Q164 706 130 690 Q134 560 148 452 Z" fill={spec.bottomColor} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {spec.stripes ? [500, 560, 620].map((y) => <path key={y} d={`M${150 + (y - 500) * 0.02} ${y} q20 8 34 -2 M${220} ${y + 18} q20 8 34 -2`} stroke="#3a2010" strokeWidth={8} strokeLinecap="round" fill="none" />) : null}
      <path d="M200 470 L200 690" stroke={spec.bottomShade} strokeWidth={5} />
      <path d="M176 480 Q170 580 160 680 M224 480 Q230 580 240 680" stroke={spec.bottomShade} strokeWidth={4} fill="none" />
      {spec.border ? <path d="M132 684 Q164 700 194 686 M206 686 Q236 700 268 684" stroke={spec.border} strokeWidth={7} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

export type CharProps = { id: CharId; pose?: Pose; mood?: Mood; t: number; seed?: number; talk?: number; look?: number };

/** one standing character. Animation: breathing, blink, waving hand, gentle sway. */
export const Character: React.FC<CharProps> = ({ id, pose = 'stand', mood = 'calm', t, seed = 0, talk = 0, look = 0 }) => {
  const spec = SPECS[id] || SPECS.man;
  const arms = POSE_ARMS[pose] || POSE_ARMS.stand;
  const ph = seed * 1.37;
  const breathe = Math.sin(t * 2 + ph) * 0.008;
  const sway = Math.sin(t * 1.1 + ph) * 1.2;
  const cycle = (t + seed * 0.7) % 3.6;
  const blink = cycle > 3.45 ? 1 : 0;
  const wave = pose === 'wave' ? Math.sin(t * 7) * 16 : pose === 'bless' ? Math.sin(t * 1.6 + ph) * 3 : 0;
  const give = pose === 'give' ? Math.sin(t * 3) * 5 : 0;
  const pull = pose === 'pull' ? Math.sin(t * 3 + ph) * 10 : 0;
  const A: [number, number] = [arms.A[0] + pull, arms.A[1] + wave + give];
  const B: [number, number] = [arms.B[0] + pull, arms.B[1]];
  const itemA: Item = pose === 'stand' || pose === 'give' || pose === 'point' ? spec.item2 || 'none' : 'none';
  const holdA = pose === 'namaste' || pose === 'joy' || pose === 'pull' ? 'none' : itemA;
  const holdB: Item = pose === 'namaste' || pose === 'joy' || pose === 'pull' || pose === 'think' ? 'none' : spec.item || 'none';
  const head = spec.head || 'human';
  return (
    <g transform={`rotate(${sway} 200 840)`}>
      {spec.lotusBase ? (
        <g>
          <ellipse cx={200} cy={842} rx={150} ry={26} fill="#3f9c5a" stroke={INK} strokeWidth={3} />
          {[-120, -80, -40, 40, 80, 120].map((dx) => <path key={dx} d={`M${200 + dx} 842 q${dx > 0 ? 26 : -26} -30 ${dx > 0 ? 44 : -44} -6 Z`} fill="#f59bb7" stroke="#b94a72" strokeWidth={2.5} />)}
        </g>
      ) : null}
      {spec.halo ? (
        <g>
          <circle cx={200} cy={168} r={150} fill="#ffd36b" opacity={0.16} />
          <circle cx={200} cy={168} r={128} fill="none" stroke="#f6c453" strokeWidth={4} opacity={0.85} />
        </g>
      ) : null}
      {spec.tail ? <path d={`M250 470 C340 460 360 360 330 300 C312 262 330 236 356 246`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" /> : null}
      {spec.tail ? <path d={`M250 470 C340 460 360 360 330 300 C312 262 330 236 356 246`} fill="none" stroke={spec.skin} strokeWidth={14} strokeLinecap="round" /> : null}
      {spec.quiver ? (
        <g transform="rotate(18 270 320)">
          <rect x={254} y={250} width={36} height={170} rx={8} fill="#8a4b20" stroke={INK} strokeWidth={3} />
          {[260, 272, 284].map((x) => <path key={x} d={`M${x} 252 l0 -40 l-6 -12 M${x} 212 l6 -12`} stroke="#f4efe4" strokeWidth={3} fill="none" />)}
        </g>
      ) : null}
      {spec.longHair && head === 'human' ? <path d="M146 160 Q120 260 128 392 Q160 404 178 392 L176 250 L224 250 L222 392 Q240 404 272 392 Q280 260 254 160 Z" fill={spec.hair} stroke={INK} strokeWidth={3} /> : null}
      <g transform={`translate(200 452) scale(${1 + breathe}) translate(-200 -452)`}>
        <Bottom spec={spec} />
        {/* torso */}
        <path d="M128 292 Q126 270 150 266 L250 266 Q274 270 272 292 L258 390 Q252 430 252 462 L148 462 Q148 430 142 390 Z" fill={spec.top === 'kurta' ? spec.topColor : spec.skin} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {spec.top === 'blouse' ? <path d="M130 292 Q128 272 150 268 L250 268 Q272 272 270 292 L262 360 Q200 376 138 360 Z" fill={spec.topColor} stroke={INK} strokeWidth={3} /> : null}
        {spec.top !== 'kurta' && spec.top !== 'blouse' ? <path d="M172 330 Q186 340 198 330 M202 330 Q214 340 228 330" stroke={spec.shade} strokeWidth={3} fill="none" /> : null}
        {spec.sash && spec.sash !== 'none' ? <path d="M146 272 L170 268 L262 440 L240 452 Z" fill={spec.sash} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}
        {spec.belt ? <rect x={144} y={446} width={112} height={20} rx={6} fill={spec.belt} stroke={INK} strokeWidth={3} /> : null}
        {spec.belt === GOLD ? <circle cx={200} cy={456} r={7} fill={RED_GEM} /> : null}
        {/* necklace */}
        <path d="M166 272 Q200 316 234 272" fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" />
        <circle cx={200} cy={300} r={7} fill={RED_GEM} stroke={INK} strokeWidth={2} />
        {spec.snake ? (
          <g>
            <path d="M160 270 Q200 300 240 270" fill="none" stroke="#2c6e63" strokeWidth={13} strokeLinecap="round" />
            <path d="M240 270 Q262 240 252 222" fill="none" stroke="#2c6e63" strokeWidth={12} strokeLinecap="round" />
            <ellipse cx={252} cy={216} rx={13} ry={10} fill="#2c6e63" stroke={INK} strokeWidth={2.5} />
          </g>
        ) : null}
      </g>
      {/* neck */}
      <rect x={184} y={230} width={32} height={46} fill={spec.skin} stroke={INK} strokeWidth={3} />
      {/* arms (viewer left = A, viewer right = B, mirrored) */}
      <g transform="translate(138 290)"><Arm spec={spec} sh={A[0]} el={A[1]} item={holdA} t={t} /></g>
      <g transform="translate(262 290) scale(-1 1)"><Arm spec={spec} sh={B[0]} el={B[1]} item={holdB} t={t} mirror /></g>
      {/* head */}
      <g transform={`rotate(${Math.sin(t * 0.9 + ph) * 2} 200 250) translate(200 262) scale(1.22) translate(-200 -262)`}>
        {head === 'elephant' ? <ElephantHead spec={spec} mood={mood} blink={blink} t={t} /> : head === 'monkey' ? <MonkeyHead spec={spec} mood={mood} blink={blink} talk={talk} /> : <HumanHead spec={spec} mood={mood} blink={blink} talk={talk} look={look} />}
        <CrownArt crown={spec.crown} hair={spec.hair || INK} female={spec.female} />
      </g>
    </g>
  );
};

/** Vishnu resting on Sheshnag (yoganidra) on the milk ocean. viewBox 0 0 1000 620. */
export const Sheshnag: React.FC<{ t: number; awake?: boolean }> = ({ t, awake }) => {
  const sway = Math.sin(t * 1.2) * 2;
  const green = '#3e9e78', greenD = '#2b7a5c', belly = '#d9e7a6';
  const spec = SPECS.vishnu;
  return (
    <g>
      {/* hood */}
      <g transform={`rotate(${sway} 190 360)`}>
        <path d="M130 440 Q110 330 160 250 Q200 230 240 250 Q262 330 262 440 Z" fill={green} stroke={INK} strokeWidth={4} />
        {[-110, -66, -22, 22, 66, 110].map((a, k) => (
          <g key={k} transform={`rotate(${a * 0.6} 200 300)`}>
            <path d="M176 300 Q160 190 182 120 L218 120 Q240 190 224 300 Z" fill={green} stroke={INK} strokeWidth={3} />
            <path d="M200 280 Q188 200 200 130" stroke={belly} strokeWidth={10} fill="none" opacity={0.7} />
            <path d="M176 122 Q172 86 200 80 Q228 86 224 122 Q200 132 176 122 Z" fill={greenD} stroke={INK} strokeWidth={3.5} />
            <circle cx={190} cy={102} r={4.5} fill="#f6d34a" /><circle cx={210} cy={102} r={4.5} fill="#f6d34a" />
            <path d="M200 122 l-4 12 M200 122 l4 12" stroke="#d0263c" strokeWidth={2.5} />
          </g>
        ))}
        <path d="M150 260 Q200 200 250 260 Q200 236 150 260 Z" fill={belly} opacity={0.8} />
      </g>
      {/* coils */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <ellipse cx={540} cy={520 - i * 52} rx={400 - i * 26} ry={70} fill={i % 2 ? greenD : green} stroke={INK} strokeWidth={4} />
          <ellipse cx={540} cy={506 - i * 52} rx={360 - i * 26} ry={40} fill="none" stroke={belly} strokeWidth={8} opacity={0.6} />
        </g>
      ))}
      {/* Vishnu lying: head left (under the hood), feet right */}
      <g transform="translate(0 0)">
        {/* legs + dhoti */}
        <path d="M430 330 L760 330 Q800 340 800 372 L760 392 L430 392 Z" fill={spec.bottomColor} stroke={INK} strokeWidth={4} />
        <path d="M480 360 L760 360" stroke={spec.bottomShade} strokeWidth={5} />
        <ellipse cx={812} cy={350} rx={20} ry={30} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
        <ellipse cx={812} cy={382} rx={20} ry={26} fill={spec.skin} stroke={INK} strokeWidth={3.5} />
        {/* torso */}
        <path d="M290 318 Q300 300 330 300 L440 304 L440 394 L320 396 Q290 390 290 360 Z" fill={spec.skin} stroke={INK} strokeWidth={4} />
        <path d="M300 306 L440 384" stroke={spec.sash} strokeWidth={14} />
        <path d="M330 300 Q360 330 340 360" stroke={GOLD} strokeWidth={6} fill="none" />
        {/* arm under the head */}
        <path d="M300 320 Q250 300 252 260" stroke={INK} strokeWidth={40} strokeLinecap="round" fill="none" />
        <path d="M300 320 Q250 300 252 260" stroke={spec.skin} strokeWidth={30} strokeLinecap="round" fill="none" />
        {/* front arm resting on the body */}
        <path d="M350 330 Q420 340 470 330" stroke={INK} strokeWidth={36} strokeLinecap="round" fill="none" />
        <path d="M350 330 Q420 340 470 330" stroke={spec.skin} strokeWidth={26} strokeLinecap="round" fill="none" />
        <rect x={380} y={322} width={14} height={20} rx={4} fill={GOLD} />
      </g>
      <g transform="translate(270 268) rotate(-72) scale(0.62) translate(-200 -180)">
        <HumanHead spec={spec} mood={awake ? 'smile' : 'sleep'} blink={0} talk={0} look={0} />
        <CrownArt crown="mukut" hair={spec.hair || INK} />
      </g>
    </g>
  );
};
