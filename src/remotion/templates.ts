export type Palette = {
  bg: [string, string, string];
  accent: string;
  glow: string;
  text: string;
};

// the one template ("illustrated") has one colour theme: warm dusk. accent = the highlighted caption word.
export const TEMPLATES: Record<string, Palette> = {
  dusk: { bg: ['#0b0a1a', '#2a1740', '#07060f'], accent: '#ffd84d', glow: 'rgba(255,216,77,0.28)', text: '#ffffff' },
};
