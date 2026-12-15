// THE VIDEO TEMPLATE. There is exactly ONE: "pro" = a simple, professional video.
//   - pictures are made from YOUR script: the visual director (storyboard.js) reads the whole script and writes one picture per scene
//   - no big hook text, no CTA, no progress bar, no dust / grain: only normal small captions at the bottom
// Old template ids (explainer / cinematic / anime / cartoon) saved in old reels or settings are mapped to "pro" automatically.

export const DEFAULT_TEMPLATE = 'pro';

export const TEMPLATES = {
  pro: {
    id: 'pro',
    artId: 'pro-clean', // id inside ART_STYLES (images.js)
    label: 'Professional - simple, clean video',
    help: 'Script ke hisaab se clean, realistic pictures. Upar koi text / CTA nahi, neeche sirf normal captions.',
    mode: 'story',
    prefix: 'clean professional editorial photograph, realistic, natural soft lighting, simple uncluttered composition, calm natural colours, sharp focus, high quality',
    suffix: 'vertical 9:16 composition, no text, no letters, no watermark, no logo, not a cartoon, not an illustration',
    palettes: ['clean'],
    variant: 'classic', captionStyle: 'plain', hookStyle: 'big', transitions: ['fade'],
    scene: { min: 3, max: 5 },
    // no top text, no CTA, no shlok card, no progress bar, no dust / grain. Captions: normal size, near the bottom
    layout: { showHook: false, showCta: false, showShlok: false, showProgress: false, showGrain: false, showDust: false, capY: 0.8, capSize: 1 },
    director: `LOOK: a clean, professional, realistic video. Natural light, simple uncluttered compositions, calm natural colours. People look like ordinary real people (or, for gods / epic heroes, respectful traditional iconography). One colour mood for the whole video.
SHOTS: show EXACTLY what the narrator is talking about at that moment: the real person, place, object or action named in the words. Mix wide, medium and close shots, but keep every picture simple and easy to understand. No text in the picture.`,
    flow: 'clean realistic cinematic shot, natural light, simple composition, smooth slow camera move',
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const templateById = (id) => TEMPLATES[id] || TEMPLATES[DEFAULT_TEMPLATE];
export const normalizeTemplate = (id) => (TEMPLATES[id] ? id : DEFAULT_TEMPLATE);
