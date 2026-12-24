// OLD LAVA UNDER MOSS, as it is painted (moss, of the ground of its region; world/lava.js says where it lies, lavas.js paints
// the bare kind). Woolly fringe-moss lies over the blocks as thick as a mattress, so that a field of broken lava becomes a
// field of cushions, soft and grey-green, brighter where they are wet; between them stay black cracks, and here and there a
// block that is too steep for it stands out dark. What makes it is that every cushion is a round thing in the light: a pale
// crown, a green flank, a shade where it goes down into the crack.
import {SEA, TAU, smooth, mix3, times, fbm, valueNoise} from '../world/world.js';
import {lit, SUNH, heightAt} from './paint.js';
import {leafage} from './brush.js';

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

/* THE BANK of a water where there is no lava (bank, of the ground): the black sand is not bare. Moss lies on it in pads, the
   more the higher; bankOver is its colour from afar, bankSkin what lies there near the eye, with the stones the ice left */
const bankMoss = (W, x, z, elevation) =>
  smooth(0.36, 0.5, fbm((x + W.nz) * 0.13, (z + W.nx) * 0.13, 2) + 0.12 * smooth(0.4, 1.3, elevation)) * smooth(0.04, 0.22, elevation);
export function bankOver(W, colour, x, z, elevation, fine) {
  if (elevation > 2) return colour;
  return mix3(colour, times(W.ground.bank, 0.75 + 0.5 * fine), 0.85 * bankMoss(W, x, z, elevation) * (1 - (W.snow || 0)) * (1 - smooth(1.4, 2, elevation)));
}
export function* bankSkin(stroke, ranked, W, cx, cz, wide, shade, dice, begin) {
  const between = (a, b) => a + (b - a) * dice(),
    step = 1.2,
    n = Math.round(wide / step),
    white = W.snow || 0,
    sunX = SUNH[0],
    sunZ = SUNH[2];
  for (let j = 0; j < n; j++) {
    yield;
    for (let i = 0; i < n; i++) {
      const x = cx - wide / 2 + (i + between(0.05, 0.95)) * step,
        z = cz - wide / 2 + (j + between(0.05, 0.95)) * step,
        roll = dice(),
        fine = dice(),
        y = heightAt(x, z),
        above = y - SEA;
      if (above < 0.03 || above > 1.5 || (W.lava && W.lava.at(x, z) > 0.4)) continue;
      const light = shade(x, z),
        turn = dice() * TAU,
        dx = Math.cos(turn),
        dz = Math.sin(turn),
        heap = smooth(0.45, 0.68, valueNoise(x * 0.16 + W.nx, z * 0.16 + 4)),
        /* a mark that lies the way turned from its own (radians) */
        line = (long, off, up, width, albedo, normal, gain, shape, turned = 0) => {
          const colour = lit(albedo, normal, light, y, gain * between(0.95, 1.05)),
            alongX = dx * Math.cos(turned) - dz * Math.sin(turned),
            alongZ = dz * Math.cos(turned) + dx * Math.sin(turned),
            on = share => [x + alongX * long * share + sunX * off, y + up * (share ? 0.72 : 1), z + alongZ * long * share + sunZ * off];
          stroke(on(-1), on(0), on(1), width, colour, times(colour, between(0.95, 1.07)), shape, 0.28, 0, 0, 0, 0);
        };
      if (roll < 0.09 + 0.36 * heap) {
        /* a stone: its body, laid three ways, darker below; then its side in the shade, the side in the sun and its top, in
           flat marks close to one another in tone. As one dark leaf with one pale one on it, it was a pot with a lid */
        const size = 0.12 + 0.5 * fine ** 3 + 0.12 * heap,
          rock = mix3(W.ground.rock, W.ground.rock2, dice());
        begin();
        ranked(size > 0.3 ? between(0.05, 0.4) : between(0.4, 1));
        const top = white ? mix3(rock, SNOW, 0.7 * white) : mix3(rock, LICHEN, 0.12 + 0.25 * fine);
        for (let k = 0; k < (size > 0.24 ? 3 : 2); k++)
          line(size * between(0.52, 0.68), -size * 0.05, size * 0.3, size * 0.62, times(rock, 1.05), [sunX * 0.1, 0.5, sunZ * 0.1],
            0.82 + 0.06 * k, 0, k * 1.05);
        line(size * 0.42, -size * 0.3, size * 0.3, size * 0.4, times(rock, 1.25), [-sunX * 0.7, 0.45, -sunZ * 0.7], 1, 0, 0.5);
        if (size > 0.24) line(size * 0.38, size * 0.3, size * 0.32, size * 0.34, rock, [sunX * 0.8, 0.45, sunZ * 0.8], 1.05, 0, -0.4);
        line(size * 0.42, size * 0.02, size * 0.56, size * 0.42, top, [sunX * 0.25, 0.95, sunZ * 0.25], 1, 0, 0.25);
        if (size > 0.24) line(size * 0.26, size * 0.12, size * 0.6, size * 0.24, times(top, 1.08), [sunX * 0.4, 0.9, sunZ * 0.4], 1.05, 0, 1.2);
      } else if (!white && fine < bankMoss(W, x, z, above)) {
        /* a pad of moss, flat on the sand */
        const size = between(0.25, 0.6),
          tone = times(mix3(W.ground.bank, W.ground.moss2, 0.6 * dice()), 0.85);
        begin();
        ranked(between(0.2, 0.9));
        for (let k = 0; k < 2; k++)
          line(size * between(0.6, 0.95), size * between(-0.3, 0.3), 0.05 + 0.02 * k, size * 0.7, times(tone, between(0.8, 0.95)), [0, 1, 0], 0.95,
            leafage(0, size * 0.7, 0.07), k * 1.3);
        line(size * 0.5, size * 0.12, 0.1, size * 0.4, tone, [sunX * 0.3, 1, sunZ * 0.3], 1.02, leafage(0, size * 0.4, 0.05), 0.6);
      }
    }
  }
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
        /* under snow most blocks are only a swelling of it */
        bare = roll > 0.35 + 0.6 * moss && fine >= 0.65 * white,
        way = W.lava.folds(x, z) + between(-0.6, 0.6),
        high = size * between(0.24, 0.4),
        on = (px, pz, up) => [px, heightAt(px, pz) + up, pz];
      begin();
      ranked(between(0.15, 0.9));
      if (bare) {
        /* a block: its body, laid two ways, the side in the shade, the side in the sun, and its top with lichen on it. Flat
           marks that lie close in tone: a dark leaf with a pale one on it was a mussel shell */
        const rock = mix3(mix3(W.ground.lava, W.ground.lava2, dice()), SNOW, 0.16 * white),
          top = mix3(rock, white ? SNOW : LICHEN, white ? 0.6 * white : 0.22 * fine),
          face = (turned, off, long, up, width, albedo, normal, gain) => {
            const dx = Math.cos(way + turned) * size * long,
              dz = Math.sin(way + turned) * size * long,
              mx = x + SUNH[0] * off * size,
              mz = z + SUNH[2] * off * size;
            line(on(mx - dx, mz - dz, high * up * 0.7), on(mx, mz, high * up), on(mx + dx, mz + dz, high * up * 0.62), high * width,
              albedo, normal, light, gain, 0, 0.35);
          };
        face(0, -0.05, 0.62, 0.45, 0.95, rock, [SUNH[0] * 0.1, 0.5, SUNH[2] * 0.1], 0.9);
        face(1.3, 0, 0.5, 0.48, 0.9, rock, [SUNH[0] * 0.1, 0.5, SUNH[2] * 0.1], 0.96);
        face(0.4, -0.26, 0.36, 0.5, 0.6, times(rock, 1.2), [-SUNH[0] * 0.7, 0.45, -SUNH[2] * 0.7], 1);
        face(-0.3, 0.24, 0.34, 0.55, 0.5, rock, [SUNH[0] * 0.8, 0.45, SUNH[2] * 0.8], 1.05);
        face(0.2, 0, 0.42, 0.92, 0.5, top, [SUNH[0] * 0.25, 0.95, SUNH[2] * 0.25], 1.05);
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
      if (roll < 0.2 * (1 - white))
        line(on(x - alongX * long * 0.7 - sunX * size * 0.66, z - alongZ * long * 0.7 - sunZ * size * 0.66, 0.05), on(x - sunX * size * 0.8, z - sunZ * size * 0.8, 0.07),
          on(x + alongX * long * 0.6 - sunX * size * 0.6, z + alongZ * long * 0.6 - sunZ * size * 0.6, 0.05), size * 0.2, CRACK, [0, 1, 0], light * 0.5, 0.9, 1, 0.55);
      /* every mark of it is broken into tufts (leafage): whole, they lay on the rock like the pads of a water lily */
      mound(-0.2, 0, 0.9, 0.5, [-sunX * 0.18, 1, -sunZ * 0.18], 0.9, 1.5, leafage(0, 1.5 * size, 0.12));
      mound(-0.1, between(-0.3, 0.3), 0.6, 0.66, [-sunX * 0.05, 1, -sunZ * 0.05], 0.95, 0.9, leafage(0, 0.9 * size, 0.1));
      ranked(between(0.1, 0.7));
      mound(0.12, between(-0.15, 0.15), 0.7, 0.8, [sunX * 0.3, 1, sunZ * 0.3], 1.0, 0.8, leafage(0, 0.8 * size, 0.08));
      if (fine > 0.35) {
        /* the dry tips on it, pale, in short touches */
        ranked(between(0.55, 1));
        mound(between(0, 0.3), between(-0.3, 0.3), 0.36, 1, [sunX * 0.4, 1, sunZ * 0.4], 1.18, 0.26, 1);
      }
    }
  }
}
