// THE ONE VIDEO TEMPLATE: "explainer" = a flat VECTOR CARTOON mythology explainer (reference: the Vishnu-avatars reel, Video-12638).
//  - every picture is generated for exactly what the narrator says (named characters, same cute cartoon design in every scene)
//  - bold flat colours, thick clean outlines, vibrant gradient backgrounds, a glowing aura, the character centred with free space at the bottom
//  - fast: a NEW picture every ~2-3 s, gentle camera push, soft cross-fade
//  - only ONE normal caption at the bottom: 1-3 words at a time, white with a black outline, the spoken word in yellow.
//    NO hook text, no CTA card, no shlok card, no progress bar, no dust, no grain.
// There are no other templates. (cinematic / anime / cartoon-mascot / painterly were removed on purpose.)

export const DEFAULT_TEMPLATE = 'explainer';

export const TEMPLATES = {
  explainer: {
    id: 'explainer',
    artId: 'explainer',
    label: 'Explainer - flat vector cartoon mythology reel',
    help: 'Script ke hisaab se AI ne banaye flat vector cartoon devta/characters + rangeen background, neeche word-by-word caption.',
    mode: 'story',
    prefix: 'flat 2D vector cartoon illustration of Indian mythology in the style of a viral Hindi mythology explainer animation, cute simplified character design with a big round head and a small body, thick clean outlines, flat cel colours with soft gradient shading, blue skin for Vishnu / Krishna / Ram, golden crowns and jewellery, yellow dhoti, vibrant saturated gradient background (starry night sky, sunrise sky, ocean, temple, forest), glowing aura behind the main character, simple clean props, bright and colourful',
    suffix: 'vertical 9:16 composition, ONE clear moment, the main character full-body and centred in the upper two thirds with empty background at the bottom, no text, no letters, no watermark, no logo, not a photo, not realistic, not 3D, not a collage, no split screen',
    palettes: ['dusk'],
    variant: 'classic', captionStyle: 'word', hookStyle: 'big', transitions: ['fade'],
    scene: { min: 1.8, max: 3.2 }, // a new picture every ~2-3 s
    layout: {},
    director: `LOOK: a flat vector cartoon mythology explainer (like a viral Hindi "Vishnu ke 10 avatar" reel): cute simplified characters with big round heads and clear emotion (shock, joy, worry, anger), thick clean outlines, flat colours, vibrant gradient backgrounds, a glowing aura or rays behind the hero. Pick ONE palette family per video but change the background colour from scene to scene.
SHOTS: the pictures must show the STORY, not decoration. The main character is centred and full-body in most pictures (small figures in a big world for establishing shots, a big face for a shocked or emotional beat), two characters facing each other for dialogue, a group (sages, devas, army, villagers) for crowd beats, and a simple object / place picture (a boat, a mountain, a temple, a chakra) when the line is about a thing. Keep the bottom 25% of the picture as plain background. Every picture differs from its neighbours.`,
    flow: 'flat 2D vector cartoon animation of Indian deities and characters, vibrant gradient background, soft camera push',
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const templateById = () => TEMPLATES[DEFAULT_TEMPLATE];
export const normalizeTemplate = () => DEFAULT_TEMPLATE; // old saved values (explainer / cinematic / anime / cartoon / illustrated) all map to the one template
