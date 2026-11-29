import { loadFont as loadDevanagari } from '@remotion/google-fonts/NotoSansDevanagari';
import { loadFont as loadPoppins } from '@remotion/google-fonts/Poppins';
import { loadFont as loadBaloo } from '@remotion/google-fonts/Baloo2';

export const devanagari = loadDevanagari('normal', { weights: ['700', '800'], subsets: ['devanagari', 'latin'] }).fontFamily;
export const poppins = loadPoppins('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily;
// friendly rounded font with Devanagari + Latin: the cartoon reels' captions, titles and stickers
export const baloo = loadBaloo('normal', { weights: ['700', '800'], subsets: ['devanagari', 'latin'] }).fontFamily;
