// THE VIDEO TEMPLATES (explainer = default, the vector mythology explainer). Settings -> "Video template" picks ONE of them and EVERY video follows it:
// the look of the pictures, the layout, the captions, the script kind, the Flow prompts.
// No random looks any more. No other templates exist.
//   cinematic = real-human film look (like a big Mahabharat / Baahubali film still)
//   anime     = high quality anime film look
//   cartoon   = bright 2D cartoon with a mascot, number stickers (the "Jagannath 7 rahasya" kind)
import { TOON_PREFIX, TOON_SUFFIX } from './cartoon.js';

export const DEFAULT_TEMPLATE = 'explainer';

export const TEMPLATES = {
  explainer: {
    id: 'explainer',
    artId: 'none', // no image AI: Remotion draws every scene (src/remotion/explainer)
    label: 'Explainer - vector devta cartoon (viral mythology reels)',
    help: 'Flat vector devta (Ram, Lakshmi, Ganesh, Vishnu ...), raat / mandir / mahal background, diye, upar chhota keyword caption. Image AI ki zaroorat nahi.',
    mode: 'story',
    prefix: '', suffix: '',
    palettes: ['gold-cosmic'],
    variant: 'explainer', captionStyle: 'box', hookStyle: 'big', transitions: ['fade'],
    scene: { min: 2.2, max: 4.2 },
    layout: {},
    director: '',
    flow: 'flat 2D vector cartoon animation of Indian deities, dark starry night, glowing diyas, soft camera push',
  },
  cinematic: {
    id: 'cinematic',
    artId: 'cinematic-real', // id inside ART_STYLES (images.js)
    label: 'Cinematic - real human film look',
    help: 'Asli insaan jaise film ka still (Mahabharat / Baahubali jaisa): golden hazy light, backlight, dhool, real faces aur costume',
    mode: 'story', // script kinds: story formats
    prefix: 'photorealistic cinematic film still from a big-budget Indian epic drama, shot on ARRI Alexa 65 with a 35mm anamorphic lens, real human actors, hazy golden-hour backlight with strong rim light, volumetric dust and smoke in the air, ultra-detailed skin, fabric and jewellery texture, authentic costume and ornaments, teal-and-amber cinematic colour grade, shallow depth of field, subtle film grain, dramatic and emotional',
    suffix: 'vertical 9:16 composition, no text, no letters, no watermark, no logo, not a cartoon, not an anime, not an illustration, not a painting',
    palettes: ['saffron-dawn', 'gold-cosmic'],
    variant: 'classic', captionStyle: 'pop', hookStyle: 'big', transitions: ['fade', 'zoom'],
    scene: { min: 2.4, max: 4.2 },
    layout: { showDust: false },
    director: `LOOK: a real live-action Indian epic film. Real human actors with real faces and expressions, authentic costume, ornaments, weapons, chariots, temples, villages or modern Indian places (whatever the story needs). Light = hazy golden hour, strong backlight, rim light, dust, smoke, fire glow or night blue: pick ONE colour mood for the whole video.
SHOTS: mix wide establishing shots (a small figure in a big scene), medium shots, emotional close-ups of faces (eyes, tears, a clenched jaw), low-angle hero shots, over-the-shoulder shots, and detail inserts (hands, a weapon, a diya, a phone, an object). Backlit silhouettes are allowed when the mood needs them, but at least half of the pictures must show a character clearly.`,
    flow: 'photorealistic live-action cinematic film shot, real human actors, anamorphic lens, hazy golden light, natural film look',
  },
  anime: {
    id: 'anime',
    artId: 'anime-film',
    label: 'Anime - high quality anime film look',
    help: 'Anime movie jaisa: cel-shaded characters, painted backgrounds, glowing sky, dramatic light',
    mode: 'story',
    prefix: 'high-quality anime film still, hand-painted cel-shaded characters with clean fine line art and expressive detailed eyes, richly detailed painterly background, dramatic cinematic lighting, glowing sky with soft bloom and lens flare, Japanese animated movie quality (Makoto Shinkai backgrounds, Ufotable lighting), emotional and epic',
    suffix: 'vertical 9:16 composition, no text, no letters, no watermark, no logo, not a photo, not realistic, not 3D render',
    palettes: ['midnight-lotus', 'gold-cosmic'],
    variant: 'classic', captionStyle: 'box', hookStyle: 'big', transitions: ['fade', 'zoom', 'slide'],
    scene: { min: 2.2, max: 3.8 },
    layout: { showDust: false, showGrain: false },
    director: `LOOK: a high-budget anime movie. Characters are anime-style with expressive eyes and clear emotion, detailed painted skies and backgrounds, dramatic light (sunset glow, moonlight, fire, rain). Pick ONE colour mood for the whole video.
SHOTS: dynamic anime camera: wide establishing shots with a big sky, hero low-angle shots, emotional close-ups of eyes and faces, over-the-shoulder, wind in hair and clothes, drifting petals / dust / embers, detail inserts (hands, weapon, diya, object). At least half of the pictures must show a character clearly.`,
    flow: 'high quality anime film shot, hand-painted look, expressive characters, dramatic light, smooth cinematic animation',
  },
  cartoon: {
    id: 'cartoon',
    artId: 'toon-flat',
    label: 'Cartoon - bright 2D cartoon with mascot',
    help: 'Bachchon wali bright cartoon series jaisa: mascot, number sticker, Devanagari captions (rahasya list / leela)',
    mode: 'cartoon', // script kinds: cartoon formats (rahasya, leela)
    prefix: TOON_PREFIX,
    suffix: TOON_SUFFIX,
    palettes: ['toon-sunrise', 'toon-meadow', 'toon-night'],
    variant: 'toon', captionStyle: 'strip', hookStyle: 'big', transitions: ['fade', 'zoom', 'slide'],
    scene: { min: 1.3, max: 2.6 },
    layout: {},
    director: `LOOK: a bright, cheerful 2D cartoon series for children and families: flat colours, bold clean outlines, cute characters with big eyes, colourful places.
SHOTS: one clear cartoon moment per picture, characters doing the action with a big readable emotion; every picture a different place / angle / colour from its neighbours.`,
    flow: 'bright 2D cartoon animation, flat colours, bold outlines, cute expressive characters, smooth playful motion',
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const templateById = (id) => TEMPLATES[id] || TEMPLATES[DEFAULT_TEMPLATE];
export const normalizeTemplate = (id) => (TEMPLATES[id] ? id : DEFAULT_TEMPLATE);
