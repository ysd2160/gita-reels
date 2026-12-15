// THE ONE VIDEO TEMPLATE: "illustrated" = a premium painterly illustration film (like a modern Indian mythology animated series).
//  - every picture is generated for exactly what the narrator says at that moment (named characters, same face + costume in every scene)
//  - slow cinematic camera moves, soft cross-fades, a NEW picture every ~2-3 seconds (fast, professional pace)
//  - only a normal caption at the top (current word in yellow). NO hook text, no CTA card, no shlok card, no progress bar, no dust, no grain.
// There are no other templates. (The old explainer / cinematic / anime / cartoon templates were removed on purpose.)

export const DEFAULT_TEMPLATE = 'illustrated';

export const TEMPLATES = {
  illustrated: {
    id: 'illustrated',
    artId: 'illustrated',
    label: 'Illustrated - premium painterly story film',
    help: 'Script ke hisaab se AI ne banaye painterly characters + backgrounds, slow camera move, upar normal caption.',
    mode: 'story',
    prefix: 'premium digital illustration in the style of a modern Indian mythology animated series, semi-realistic painterly characters with soft cel shading and clean fine line work, large expressive detailed eyes and faces, authentic traditional costume and ornate gold jewellery, richly painted background with atmospheric depth, soft cinematic golden-hour or twilight lighting with warm-cool colour contrast, gentle bokeh, very high detail, emotional and elegant',
    suffix: 'vertical 9:16 composition, ONE clear moment, the story characters clearly visible with correct faces and costumes, no text, no letters, no watermark, no logo, not a photo, not a 3D render, not a collage, no split screen',
    palettes: ['dusk'],
    variant: 'classic', captionStyle: 'clean', hookStyle: 'big', transitions: ['fade'],
    scene: { min: 1.8, max: 3.2 }, // a new picture every ~2-3 s
    layout: {},
    director: `LOOK: a premium painterly illustrated film (modern Indian mythology animated series): semi-realistic characters with expressive eyes and clear emotion, hand-painted detailed backgrounds, soft cinematic light (golden hour, twilight, moonlight, firelight). Pick ONE colour mood for the whole video.
SHOTS: the pictures must show the STORY, not decoration. Mix: wide establishing shots (a place with the characters small in it), medium shots of the character acting, emotional close-ups of a face (eyes closed, a tear, a smile, a clenched jaw), over-the-shoulder shots, group shots (sages, army, villagers) and detail inserts (hands, an object, a weapon, a diya). At least two thirds of the pictures must show a named character clearly. Every picture differs from its neighbours.`,
    flow: 'premium painterly 2D animated film shot, semi-realistic characters, expressive faces, soft cinematic light, slow camera move',
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const templateById = () => TEMPLATES[DEFAULT_TEMPLATE];
export const normalizeTemplate = () => DEFAULT_TEMPLATE; // old saved values (explainer / cinematic / anime / cartoon) all map to the one template
