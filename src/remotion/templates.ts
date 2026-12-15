export type Palette = {
  bg: [string, string, string];
  accent: string;
  glow: string;
  text: string;
};

export const TEMPLATES: Record<string, Palette> = {
  // pro template: plain white captions on a neutral dark base
  'clean': { bg: ['#0b0d12', '#151a24', '#07090d'], accent: '#ffffff', glow: 'rgba(255,255,255,0.18)', text: '#ffffff' },
  'gold-cosmic': { bg: ['#05030f', '#140b33', '#02010a'], accent: '#f5c451', glow: 'rgba(245,196,81,0.28)', text: '#ffffff' },
  'saffron-dawn': { bg: ['#140400', '#4a1a05', '#080100'], accent: '#ff9933', glow: 'rgba(255,153,51,0.30)', text: '#fff7ee' },
  'midnight-lotus': { bg: ['#020b1a', '#0a2a4a', '#010610'], accent: '#8be9fd', glow: 'rgba(139,233,253,0.25)', text: '#f2fcff' },
  // cartoon reels: bright, cheerful palettes (the AI backgrounds are bright cartoon places; these show only as fallback / end card tint)
  'toon-sunrise': { bg: ['#ff9a3c', '#ff5f6d', '#7b2ff7'], accent: '#ffd23f', glow: 'rgba(255,210,63,0.45)', text: '#ffffff' },
  'toon-meadow': { bg: ['#38c6a0', '#2b8cff', '#1a3a8f'], accent: '#ffe14d', glow: 'rgba(255,225,77,0.45)', text: '#ffffff' },
  'toon-night': { bg: ['#2a1a5e', '#4a2a8f', '#120a33'], accent: '#ffcf3f', glow: 'rgba(255,207,63,0.45)', text: '#ffffff' },
};
