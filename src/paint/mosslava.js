// OLD LAVA UNDER MOSS, as it is painted (moss, of the ground of its region; world/lava.js says where it lies, lavas.js paints
// the bare kind). Woolly fringe-moss lies over the blocks as thick as a mattress, so that a field of broken lava becomes a
// field of cushions, soft and grey-green, brighter where they are wet; between them stay black cracks, and here and there a
// block that is too steep for it stands out dark. What makes it is that every cushion is a round thing in the light: a pale
// crown, a green flank, a shade where it goes down into the crack.
import {SEA, TAU, smooth, mix3, times, fbm, valueNoise} from '../world/world.js';
import {lit, SUNH, heightAt} from './paint.js';

const SNOW = [0.86, 0.88, 0.95],
  CRACK = [0.03, 0.032, 0.036],
  LICHEN = [0.42, 0.42, 0.38];
/* how much of a place the moss has: none by the water, where the waves come, nor on the youngest flows */
export function mossAt(W, x, z, elevation) {
  return smooth(1.1, 2.1, elevation + (valueNoise(x * 0.21 + W.nx, z * 0.21) - 0.5) * 1.1) *
    (0.25 + 0.75 * smooth(0.27, 0.4, fbm((x + W.nz) * 0.021, (z + W.nx) * 0.021, 2)));
}
/* its colour: grey where it is dry, green where it holds water, in broad patches */
const mossTone = (W, x, z, fine) => {
  const wet = smooth(0.36, 0.66, fbm((x + W.nx) * 0.026, (z + W.nz) * 0.026, 2) + (fine - 0.5) * 0.24);
  return mix3(W.ground.moss, W.ground.moss2, wet);
};
export function mossOver(W, colour, x, z, elevation, fine) {
  const moss = mossAt(W, x, z, elevation);
  if (moss <= 0) return colour;
  /* the ground's own strokes are what lies low: moss in the shade of the cushions, and the cracks */
  return mix3(colour, times(mossTone(W, x, z, fine), 0.84 + 0.26 * fine), moss * (fine < 0.1 ? 0.35 : 0.96));
}

/* THE CUSHIONS near the eye, for a region of the land round (cx, cz); the same words as lavaSkin in lavas.js */
const CELL = 1.65;
export function* mossSkin(stroke, ranked, W, cx, cz, wide, shade, dice, begin) {
  const between = (a, b) => a + (b - a) * dice(),
    n = Math.round(wide / CELL),
    white = W.snow || 0,
    line = (a, b, c, width, albedo, normal, light, gain, shape, dry = 0.25) => {
      const colour = lit(albedo, normal, light, b[1], gain * between(0.95, 1.05));
      stroke(a, b, c, width, colour, times(colour, between(0.95, 1.08)), shape, dry, 0, 0, 0, 0);
    };
  for (let j = 0; j < n; j++) {
    yield;
    for (let i = 0; i < n; i++) {
      const x = cx - wide / 2 + (i + between(0.1, 0.9)) * CELL,
        z = cz - wide / 2 + (j + between(0.1, 0.9)) * CELL,
        roll = dice(),
        size = (0.55 + 0.5 * dice() ** 2) * (0.75 + 0.5 * valueNoise(x * 0.09 + W.nz, z * 0.09)),
        fine = dice();
      if (W.lava.at(x, z) < 0.62) continue;
      const y = heightAt(x, z);
      if (y < SEA + 0.3) continue;
      const moss = mossAt(W, x, z, y - SEA),
        light = shade(x, z),
        bare = roll > 0.35 + 0.6 * moss,
        way = W.lava.folds(x, z) + between(-0.6, 0.6),
        high = size * between(0.24, 0.4),
        on = (px, pz, up) => [px, heightAt(px, pz) + up, pz];
      begin();
      ranked(between(0.15, 0.9));
      if (bare) {
        /* a block: its dark side, its top, and lichen on that */
        const dx = Math.cos(way) * size,
          dz = Math.sin(way) * size,
          rock = mix3(W.ground.lava, W.ground.lava2, dice());
        line(on(x - dx * 0.8, z - dz * 0.8, high * 0.2), on(x, z, high * 0.45), on(x + dx * 0.8, z + dz * 0.8, high * 0.15), high * 0.9, times(rock, 0.9),
          [-SUNH[0], 0.2, -SUNH[2]], light, 0.9, 2, 0.35);
        line(on(x - dx * 0.5, z - dz * 0.5, high * 0.8), on(x + dz * 0.12, z - dx * 0.12, high * 0.98), on(x + dx * 0.55, z + dz * 0.55, high * 0.62), high * 0.55,
          mix3(rock, white ? SNOW : LICHEN, white ? 0.6 * white : 0.22 * fine), [SUNH[0] * 0.4, 0.9, SUNH[2] * 0.4], light, 1.2, 2, 0.4);
        continue;
      }
      /* a cushion: the crack on its dark side, its mass, and the crown of it toward the sun. Broad strokes that overlap those
         of the next, lying every way: one arch beside the other stood there like a field of tortoises */
      const tone = mossTone(W, x, z, fine),
        coat = up => (white ? mix3(tone, SNOW, white * smooth(0.35, 0.8, up)) : tone),
        sunX = SUNH[0],
        sunZ = SUNH[2],
        turn = dice() * TAU,
        alongX = Math.cos(turn),
        alongZ = Math.sin(turn),
        long = size * between(0.8, 1.35),
        mound = (off, aside, share, up, normal, gain, width, shape) => {
          const mx = x + sunX * off * size - alongZ * aside * size,
            mz = z + sunZ * off * size + alongX * aside * size,
            bend = between(-0.22, 0.22) * size;
          line(on(mx - alongX * long * share, mz - alongZ * long * share, high * up * 0.55), on(mx - alongZ * bend, mz + alongX * bend, high * up),
            on(mx + alongX * long * share, mz + alongZ * long * share, high * up * between(0.45, 0.7)), width * size, coat(normal[1]), normal, light, gain, shape);
        };
      if (roll < 0.2)
        line(on(x - alongX * long * 0.7 - sunX * size * 0.66, z - alongZ * long * 0.7 - sunZ * size * 0.66, 0.05), on(x - sunX * size * 0.8, z - sunZ * size * 0.8, 0.07),
          on(x + alongX * long * 0.6 - sunX * size * 0.6, z + alongZ * long * 0.6 - sunZ * size * 0.6, 0.05), size * 0.2, CRACK, [0, 1, 0], light * 0.5, 0.9, 1, 0.55);
      mound(-0.2, 0, 1, 0.5, [-sunX * 0.18, 1, -sunZ * 0.18], 0.9, 1.35, 0);
      ranked(between(0.1, 0.7));
      mound(0.12, between(-0.15, 0.15), 0.8, 0.8, [sunX * 0.3, 1, sunZ * 0.3], 1.0, 0.8, fine > 0.5 ? 2 : 0);
      if (fine > 0.35) {
        /* the dry tips on it, pale, in short touches */
        ranked(between(0.55, 1));
        mound(between(0, 0.3), between(-0.3, 0.3), 0.36, 1, [sunX * 0.4, 1, sunZ * 0.4], 1.18, 0.26, 1);
      }
    }
  }
}
