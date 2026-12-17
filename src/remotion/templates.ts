export type Palette = {
  bg: [string, string, string];
  accent: string;
  glow: string;
  text: string;
};

// the one template ("illustrated") has one colour theme: warm gold. accent = titles and the key words of the caption.
export const TEMPLATES: Record<string, Palette> = {
  dusk: { bg: ['#0b0a1a', '#2a1740', '#07060f'], accent: '#f6c54a', glow: 'rgba(246,197,74,0.28)', text: '#ffffff' },
};
