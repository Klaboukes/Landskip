// HEATH from a little way off (heath, of its region): shrub shoulder to shoulder, knee to head high, out to where the
// land ends. Near the way of the eye flora.js paints the proteas and their like one by one; between and beyond them stand
// these, in four or five tones that go over the land in drifts: grey-green, olive, rust, straw where the restios stand.
// Near by each is a small bush of four strokes; further from the way of the eye a rounded lump of one stroke with leaf at
// its edge, the larger and the fewer the further, so that they cost the same number of strokes in every world.
import {AREA_HALF, SEA, fieldAt, lerp, mix3, mkRng, smooth, times, trackAt} from '../world/world.js';
import {leafage, more, put} from './brush.js';
import {FIELDS, SUNH, fieldMask, glowOf, heightAt, lit, normalAt, shadeAt} from './paint.js';

/* SPRAY: how large a fleck of leaf is on a bush near by, in metres */
const TRIES = 90000,
  MOST = 46000,
  SPRAY = 0.11;

/* the tone of the heath at a place: a drift of one kind goes over into the next, and one bush in three is not of it.
   pick: 0 to 1, the bush's own */
export function heathTone(W, x, z, pick) {
  const tones = W.ground.heath,
    drift = smooth(0.3, 0.7, fieldAt(W, x, z, 3)) * (tones.length - 1),
    own = pick < 0.34 ? (pick / 0.34) * (tones.length - 1) : drift + (pick - 0.67) * 1.3,
    at = Math.min(tones.length - 1.001, Math.max(0, own)),
    first = Math.floor(at);
  return mix3(tones[first], tones[first + 1], smooth(0.3, 0.7, at - first));
}

export function paintHeath(strokes, W, from) {
  const R = mkRng(W.seed * 7243 + 17),
    between = (a, b) => a + (b - a) * R(),
    [midX, midZ] = W.mid,
    share = Math.min(1, W.biomeDef.heath / 1.3),
    most = strokes.n + MOST,
    /* the proteas set by the way of the eye stand clear, or the heath would hide their flowers */
    clear = new Set(),
    square = v => Math.round(v / 2.5),
    sunX = SUNH[0],
    sunZ = SUNH[2];
  for (const plant of W.plants)
    if (plant.stand)
      for (let k = 0; k < 9; k++)
        clear.add(square(plant.x) + (k % 3) - 1 + ',' + (square(plant.z) + Math.floor(k / 3) - 1));
  const vary = colour => times(colour, between(0.9, 1.1));
  /* A BUSH NEAR BY, where the long lens may look at it: built as those of shrubs.js, a dark heart from its top down
     into the ground, and tufts of leaf over it on the side of the light. As one mark that lay along the ground, as the far
     ones do, it was a spotted flat stone beside the zebras */
  function bush(x, z, ground, low, toneOf, pick) {
    const high = lerp(0.42, 1.35, Math.pow(R(), 1.4)) * low + 0.15,
      round = high * between(0.75, 1.25),
      shade = shadeAt(x, z),
      own = toneOf(pick),
      dark = lit(own, [-sunX * 0.4, 0.3, -sunZ * 0.4], shade * 0.85, ground + high * 0.3, 0.98),
      tiltX = between(-0.5, 0.5) * round,
      tiltZ = between(-0.5, 0.5) * round,
      from0 = from + 3 + R() * 4;
    more(
      strokes,
      put(
        strokes, x + tiltX, ground + high, z + tiltZ, x, ground + high * 0.45, z, x - tiltX, ground - high * 0.15,
        z - tiltZ, round * 1.9, dark, times(dark, 1.15), leafage(2, round * 1.9, SPRAY), from0, 0.25, 1, R()
      ), 0.02, 0, 0.15, glowOf(dark, 0)
    );
    for (let k = 0; k < 3; k++) {
      /* one on its crown, the others round it, rather to the sun */
      const angle = R() * Math.PI * 2,
        out = k ? round * between(0.4, 0.75) : round * 0.15,
        px = x + Math.cos(angle) * out + sunX * round * 0.25,
        pz = z + Math.sin(angle) * out + sunZ * round * 0.25,
        py = ground + high * (k ? between(0.42, 0.72) : 0.86),
        size = round * between(0.6, 0.85),
        lean = R() * Math.PI,
        dx = Math.cos(lean) * size * 0.55,
        dz = Math.sin(lean) * size * 0.55,
        colour = lit(
          times(k === 2 ? toneOf(R()) : own, 1.12),
          [Math.cos(angle) * 0.5 + sunX * 0.5, 0.65, Math.sin(angle) * 0.5 + sunZ * 0.5], shade, py, between(0.92, 1.05)
        );
      more(
        strokes,
        put(
          strokes, px - dx, py - size * 0.22, pz - dz, px, py + size * 0.16, pz, px + dx, py + size * 0.1, pz + dz,
          size * 1.05, times(colour, 0.88), times(colour, 1.1), leafage(0, size * 1.05, SPRAY),
          from0 + 0.3 + k * 0.2, 0.35, 1, R()
        ), 0.02, 0.03, 0.25, glowOf(colour, 0)
      );
    }
  }
  for (let i = 0; i < TRIES && strokes.n < most; i++) {
    const bearing = R() * Math.PI * 2,
      loop = trackAt(W, bearing)[2],
      /* three in five within sixty metres of the way of the eye, the others out to where the land ends */
      off = i % 5 < 3 ? loop + between(-62, 62) : (AREA_HALF - 10) * Math.sqrt(R()),
      x = midX + Math.cos(bearing) * off,
      z = midZ + Math.sin(bearing) * off,
      chance = R(),
      pick = R(),
      roll = R(),
      fromLoop = Math.abs(off - loop);
    if (off < 0 || Math.max(Math.abs(x), Math.abs(z)) > AREA_HALF - 6 || chance > share || fromLoop < 5) continue;
    if (clear.has(square(x) + ',' + square(z))) continue;
    const ground = heightAt(x, z),
      above = ground - SEA;
    if (above < 1.4 + roll * 0.8) continue;
    const normal = normalAt(x, z);
    if (normal[1] < 0.84) continue;
    /* where the flowers of the spring cover the sand there is no heath */
    if (FIELDS.some(field => field.tint > 0.3 && fieldMask(field, x, z, above) > 0.25)) continue;
    /* from single bushes near by to whole clumps of them far out; low near the sea, where the salt keeps them down */
    if (fromLoop < 42 + 24 * R()) {
      const low = smooth(0.4, 5, above) * (fromLoop < 9 ? 0.7 : 1);
      bush(x, z, ground, low, tone => vary(times(heathTone(W, x, z, tone), lerp(0.8, 1.14, roll))), pick);
      continue;
    }
    const far = smooth(20, 240, fromLoop),
      wide = lerp(1.9, 8, far) * between(0.75, 1.35),
      high = lerp(0.75, 2.3, far) * between(0.65, 1.2) * smooth(0.4, 5, above),
      way = R() * Math.PI,
      dx = Math.cos(way) * wide * 0.34,
      dz = Math.sin(way) * wide * 0.34,
      width = high * 1.35 + 0.25,
      tone = times(heathTone(W, x, z, pick), lerp(0.76, 1.16, roll)),
      /* one end of it is in its own shade: that rounds it */
      sunward = dx * sunX + dz * sunZ > 0 ? 1 : -1,
      lightAt = (side, gain) =>
        lit(tone, [normal[0] + sunX * side, 0.75, normal[2] + sunZ * side], shadeAt(x, z), ground + high, gain),
      dark = lightAt(-0.5, 0.78),
      pale = lightAt(0.5, 0.98),
      endAt = side => [x + dx * side, heightAt(x + dx * side, z + dz * side) + high * 0.3, z + dz * side];
    more(
      strokes,
      put(
        strokes, ...endAt(-sunward), x, ground + high * 0.46, z, ...endAt(sunward), width, dark, pale,
        leafage(roll < 0.5 ? 2 : 0, width, lerp(0.05, 0.14, far)), from + 3 + R() * 4, 0.45, 1, R()
      ), 0, 0.02, 0.15, glowOf(dark, 0)
    );
  }
}
