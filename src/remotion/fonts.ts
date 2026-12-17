import { loadFont as loadDevanagari } from '@remotion/google-fonts/NotoSansDevanagari';
import { loadFont as loadPoppins } from '@remotion/google-fonts/Poppins';
import { loadFont as loadAnton } from '@remotion/google-fonts/Anton';

export const devanagari = loadDevanagari('normal', { weights: ['700', '800'], subsets: ['devanagari', 'latin'] }).fontFamily;
export const poppins = loadPoppins('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily;
export const anton = loadAnton('normal', { subsets: ['latin'] }).fontFamily;
