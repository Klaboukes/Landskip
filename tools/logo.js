// The strokes of the logo, in the order they are laid: painted whole by logo.html, and one by one for the wait by
// ground.html.
import {line, round, paintFlat} from './flat.js';

/* the sky, the glow, the sun as one stroke that goes round, and the land. The bristles of the sun run round with it, so
   that it does not look like the glow under it; its yellow is deep enough for the light on its paint to show */
const STROKES = [
  line(8.6, 77, 50, 79.9, 97, 75.6, 25.2, ['#7a6cae', '#9484c4'], .22, .21),
  line(91.4, 56.3, 50, 57.3, 2.5, 55.2, 27, ['#f0905a', '#f8b26c'], .22, .47),
  round(59, 44.5, 10, -.6, 3.75, 20.6, ['#f9d688', '#ffebb0'], .55),
  line(8.6, 24.8, 50, 35, 101.5, 19.5, 32.4, ['#4f7a3a', '#75a048'], .16, .63)
];
export const NAMES = ['sky', 'glow', 'sun', 'land'];

/* one stroke alone, as a canvas. The straight ones run dry at their end; the sun's end lies under the land */
export const paintOne = (name, size) => paintFlat([STROKES[NAMES.indexOf(name)]], size, {tails: name !== 'sun'});
