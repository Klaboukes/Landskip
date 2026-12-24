// THE FAR SHORE of a very wide river (farbanks, of its region: how many rows of it). Over kilometres of water the forest on
// the other side is one low dark line, blue with the air before it, and hardly higher at one place than at another; nearer
// by lie islands, a tone darker, each a line with two ends. That line is what says how wide the river is, so it is kept
// low: thirty metres of trees at three kilometres. On the side of the land the forest of the world stands before it.
import {TAU, SEA, clamp, lerp, mix3, mkRng, smooth, times, valueNoise} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, SUNH} from './paint.js';

const GREEN = [0.05, 0.115, 0.05],
  FRESH = [0.1, 0.16, 0.055];
/* each row: how far off (m), how high its trees are, how much air lies before it, and how long its islands are and how
   many of them (none: it goes on all round) */
const ROWS = [
  {far: 3000, high: 38, air: 0.5},
  {far: 1900, high: 34, air: 0.38, islands: 7, long: 0.34},
  {far: 1050, high: 32, air: 0.24, islands: 4, long: 0.3}
];

export function paintFarBanks(strokes, W) {
  const R = mkRng(W.seed * 53 + 29),
    between = (a, b) => a + (b - a) * R(),
    thick = ((W.sky || {}).thick || 1) * (1 + 0.8 * ((W.sky || {}).mist || 0));
  for (const {far, high, air, islands, long} of ROWS.slice(0, W.biomeDef.farbanks)) {
    const spans = [];
    if (!islands) spans.push([0, TAU, false]);
    else
      for (let i = 0; i < islands; i++) {
        const from = ((i + between(-0.3, 0.3)) / islands) * TAU;
        spans.push([from, from + long * between(0.5, 1.4), true]);
      }
    const veil = clamp(air * thick, 0, 0.9),
      noise = R() * 900;
    for (const [from, to, ends] of spans) {
      const crown = 17,
        columns = Math.round(((to - from) * far) / (crown * 1.5)),
        at = (bearing, up) => [Math.cos(bearing) * far, SEA + up, Math.sin(bearing) * far],
        lay = (a, b, c, width, albedo, facing, gain, shape) => {
          const colour = lit(albedo, facing, 1, SEA + 20, gain);
          more(strokes, put(strokes, ...a, ...b, ...c, width, times(colour, between(0.95, 1.05)), times(colour, between(0.93, 1.08)), shape,
            1 + R() * 2, 0.25, 1, R()), 0, 0, veil, glowOf(colour, 0));
        };
      /* first the shade at its foot, as one long line, and then the crowns that stand out of it */
      const rows = Math.max(3, Math.round(((to - from) * far) / 150));
      for (let i = 0; i < rows; i++) {
        const a = lerp(from, to, i / rows),
          b = lerp(from, to, (i + 1.25) / rows),
          low = ends ? smooth(0, 0.18, (i + 0.5) / rows) * smooth(1, 0.82, (i + 0.5) / rows) : 1,
          up = high * lerp(0.2, 0.42, low);
        lay(at(a, up), at((a + b) / 2, up), at(b, up), high * lerp(0.4, 0.85, low), times(GREEN, 0.62), [0, 0.35, 0], 0.7, 0);
      }
      for (let i = 0; i < columns; i++) {
        const share = (i + between(0.1, 0.9)) / columns,
          bearing = lerp(from, to, share),
          low = ends ? smooth(0, 0.12, share) * smooth(1, 0.88, share) : 1,
          tall = high * lerp(0.45, 1, low) * (0.72 + 0.4 * valueNoise(share * columns * 0.31 + noise, 3)) * (R() < 0.04 ? 1.35 : 1),
          wide = crown * between(0.7, 1.35),
          half = wide / far,
          leaf = mix3(GREEN, FRESH, R() * 0.8),
          facing = norm([-Math.cos(bearing) * 0.6 + SUNH[0] * 0.3, 0.6, -Math.sin(bearing) * 0.6 + SUNH[2] * 0.3]);
        lay(at(bearing - half, tall * 0.62), at(bearing, tall * 0.9), at(bearing + half, tall * 0.62), wide * 0.75, leaf, facing, between(0.8, 1.05), 2);
      }
    }
  }
}
