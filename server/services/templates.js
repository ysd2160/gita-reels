// THE ONE VIDEO TEMPLATE: "explainer" = a warm, golden, devotional FLAT VECTOR storybook explainer (reference: the Vivah Panchami reel, Video-45844).
//  - every picture is generated for exactly what the narrator says (named characters, the same cute ornate design in every scene)
//  - golden sunburst / glowing palace / temple / village sets, marigold garlands, diyas, a glow behind the hero; the top and the bottom of the picture stay calm because text sits there
//  - on top of the picture Remotion draws: a small breadcrumb tag (top left), a gold TITLE + white sub-title for every section, falling petals,
//    and ONE caption in a dark rounded box at the bottom (the spoken sentence, key words in gold)
//  - a NEW picture every ~2-3 s, gentle camera push, soft cross-fade
// There are no other templates. (cinematic / anime / cartoon-mascot / painterly were removed on purpose.)

export const DEFAULT_TEMPLATE = 'explainer';

export const TEMPLATES = {
  explainer: {
    id: 'explainer',
    artId: 'explainer',
    label: 'Explainer - golden devotional vector storybook reel',
    help: 'Script ke hisaab se AI ke banaye flat vector characters + garam golden set, upar title/subtitle, neeche dark box caption, girti pankhudiyan.',
    mode: 'story',
    headings: true, // the director also writes a title / sub-title / tag for every section
    prefix: 'flat 2D vector cartoon storybook illustration of Indian mythology and devotion, cute ornate character design with a big round head, a small body, soft rounded shapes and clean outlines, flat colours with soft gradient shading, blue skin for Vishnu / Ram / Krishna, tall golden crowns, rich gold, saffron, maroon and cream palette, warm glowing golden-hour sky with sun rays, ornate palace hall or temple set with marigold garlands, red carpet, glowing arches and diyas, soft glow around the hero, warm and festive, premium and clean',
    suffix: 'vertical 9:16 composition, ONE clear moment, the characters full-body in the middle of the frame, keep the top 20% (calm sky or wall) and the bottom 20% (plain floor or carpet) simple and empty because text goes there, no text, no letters, no watermark, no logo, not a photo, not realistic, not 3D, not a collage, no split screen',
    palettes: ['dusk'],
    variant: 'classic', captionStyle: 'box', hookStyle: 'big', transitions: ['fade'],
    scene: { min: 1.8, max: 3.2 }, // a new picture every ~2-3 s
    layout: {},
    director: `LOOK: a warm golden devotional flat-vector storybook (like a festive "Vivah Panchami" or temple-story reel): cute ornate characters with big round heads and gentle faces, tall golden crowns, jewellery and garlands, blue skin for Vishnu / Ram / Krishna (Krishna with a peacock feather and flute), red saree for Sita / brides, sages with white beards. Sets: glowing palace halls with pillars, arches, marigold garlands and a red carpet; temples with diyas; village lanes with trees at dusk; golden sunburst skies with clouds; a framed shrine with curtains. Pick ONE warm palette for the video; change the set from section to section.
SHOTS: the pictures must show the STORY. Mostly the characters full-body and centred (one hero, or two facing each other, or a group / crowd seen from behind at the bottom), a big calm face for an emotional beat, and a simple set / object picture (a temple skyline, a bow, a shrine, a chakra) when the line is about a thing. The TOP 20% and the BOTTOM 20% of every picture stay calm and simple (sky / wall / floor): text is drawn there. Every picture differs from its neighbours.`,
    flow: 'flat 2D vector cartoon animation of Indian deities and characters in a golden devotional palace or temple set, soft camera push',
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const templateById = () => TEMPLATES[DEFAULT_TEMPLATE];
export const normalizeTemplate = () => DEFAULT_TEMPLATE; // old saved values (explainer / cinematic / anime / cartoon / illustrated) all map to the one template
