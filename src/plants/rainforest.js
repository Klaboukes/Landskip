// What a lowland rain forest has besides its crowns: what grows on its trees and hangs from them (lianas, bird's nest
// ferns, the planks of root a giant stands on), and the great leaves of its banks and clearings: wild bananas, giant
// aroids with leaves like shields, gingers. A leaf as long as a man is a mark of the brush by itself, two halves of it
// lit apart, not a fleck in a mass of others. Painted with the hand of trees.js: stroke(rank, start, middle, end, width,
// colour, second colour, shape, dryness, light through).
import {TAU, lerp, times, mix3} from '../world/world.js';
import {lit, SUNH, norm} from '../paint/paint.js';
import {stroke, wood} from './trees.js';

let R = Math.random;
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => times(colour, 1 + (R() - 0.5) * amount);
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];
const oneOf = colours => (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours);

/* THE PLANKS OF ROOT at the foot of a giant (planks, in its frame: how high they go, of its height): thin walls that
   run out from the trunk, each a curve that comes steeply down and lies out along the ground */
export function planks(dice, foot, height, share, width, bark, sunlight) {
  R = dice;
  const count = 5,
    turn = R() * TAU;
  for (let i = 0; i < count; i++) {
    const angle = turn + (i / count) * TAU + between(-0.25, 0.25),
      high = height * share * between(0.75, 1.15),
      reach = high * between(0.5, 0.75),
      out = [Math.cos(angle), 0, Math.sin(angle)],
      sunny = out[0] * SUNH[0] + out[2] * SUNH[2],
      colour = lit(bark, norm([out[0] * 0.4 - out[2] * 0.7, 0.25, out[2] * 0.4 + out[0] * 0.7]), sunlight,
        foot[1] + high * 0.4,
        0.86 + 0.14 * sunny);
    stroke(
      i < 3 ? 0.3 : 1, [foot[0] + out[0] * width * 0.2, foot[1] + high * 1.2, foot[2] + out[2] * width * 0.2],
      [foot[0] + out[0] * reach * 0.24, foot[1] + high * 0.3, foot[2] + out[2] * reach * 0.24],
      [foot[0] + out[0] * reach * 1.15, foot[1] - 0.5, foot[2] + out[2] * reach * 1.15], width * between(0.5, 0.66),
        vary(colour, 0.08),
      vary(times(colour, 0.82), 0.12), 1, 0.3
    );
  }
}

/* WHAT HANGS from a tree and sits on it (hung, in its frame: how much). limbs: the places where its limbs end, fork: where
   they begin. Lianas fall from the limbs, bend in at the trunk or hang free with a turn at their end; bird's nest ferns
   sit in the fork, a ring of upright blades, light green against the shade of the crown */
const LIANA = [0.17, 0.16, 0.09],
  NEST_FERN = [0.17, 0.33, 0.06];
export function hangings(dice, foot, fork, limbs, width, amount, sunlight) {
  R = dice;
  const lianas = Math.round(amount * between(1.5, 4.5));
  for (let i = 0; i < lianas; i++) {
    const limb = limbs[Math.floor(R() * limbs.length)],
      from = toward(fork, limb, between(0.35, 0.95)),
      drop = (from[1] - foot[1]) * between(0.3, 0.8),
      home = R() < 0.65 ? between(0.55, 0.95) : between(-0.5,
        -0.1) /* how far it comes back to the trunk, or swings out */,
      end = [lerp(from[0], foot[0], home) + between(-0.6, 0.6), from[1] - drop, lerp(from[2], foot[2],
        home) + between(-0.6, 0.6)],
      /* it hangs in a bow: out from its limb first, and in at its foot */
      middle = [
        lerp(from[0], end[0], -0.15) + between(-1.2, 1.2), from[1] - drop * 0.68, lerp(from[2], end[2],
          -0.15) + between(-1.2, 1.2)
      ],
      colour = lit(LIANA, [SUNH[0] * 0.3, 0.3, SUNH[2] * 0.3], sunlight * 0.7, middle[1]);
    stroke(i ? 2 : 1.4, from, middle, end, width * between(0.045, 0.08) + 0.04, vary(colour, 0.2), vary(times(colour,
      1.25), 0.2), 0, 0.35);
    /* leaf on it here and there */
    if (R() < 0.6)
      for (let k = 0; k < 3; k++) {
        const at = toward(from, middle, between(0.2, 1)),
          size = width * between(0.3, 0.55),
          green = lit([0.07, 0.17, 0.045], [SUNH[0] * 0.5, 0.5, SUNH[2] * 0.5], sunlight, at[1]);
        stroke(2, raise(at, size * 0.5), raise(at, -size * 0.4), raise(at, -size * 1.6), size, vary(green, 0.25),
          vary(green, 0.35), 2, 0.4, 0.3);
      }
  }
  const nests = R() < 0.55 * amount ? 1 + (R() < 0.35 ? 1 : 0) : 0;
  for (let i = 0; i < nests; i++) {
    const at = i ? toward(fork, limbs[Math.floor(R() * limbs.length)], between(0.3, 0.6)) : raise(fork, width * 0.4),
      size = width * between(0.95, 1.5) + 0.4,
      turn = R() * TAU;
    for (let k = 0; k < 7; k++) {
      const angle = turn + k * 2.4,
        out = between(0.5, 1),
        tip = [at[0] + Math.cos(angle) * size * out, at[1] + size * between(0.45, 1.05),
          at[2] + Math.sin(angle) * size * out],
        middle = [at[0] + Math.cos(angle) * size * out * 0.7, at[1] + size * 0.5,
          at[2] + Math.sin(angle) * size * out * 0.7],
        colour = lit(NEST_FERN, norm([Math.cos(angle) * 0.5, 0.75, Math.sin(angle) * 0.5]), sunlight, at[1]);
      stroke(k < 4 ? 1.4 : 2.5, at, middle, tip, size * 0.24, vary(colour, 0.2), vary(times(colour, 1.15), 0.2), 1,
        0.25, 0.35);
    }
  }
}

/* THE GREAT LEAVES. builds: leaves: how many; stem: a stem of old leaf sheaths, how high (of the plant's height); rise:
   how steeply the stalks go up; stalk: how long they are bare, blade and broad: how long and how broad a leaf is (all
   of the height); hang: how far the blade falls over past the end of its stalk; torn: cut by the wind into strips;
   clump: how many such stand together; canes: long stems with two rows of leaves instead */
const GREAT = {
  banana: {leaves: 8, stem: 0.44, rise: 1.2, stalk: 0.12, blade: 0.56, broad: 0.15, hang: 0.55, torn: 1, clump: 2,
    canes: 0},
  aroid: {leaves: 7, stem: 0.06, rise: 1.18, stalk: 0.72, blade: 0.46, broad: 0.36, hang: 1.1, torn: 0, clump: 1,
    canes: 0},
  ginger: {leaves: 6, stem: 0, rise: 1.25, stalk: 0, blade: 0.17, broad: 0.034, hang: 0.4, torn: 0, clump: 1, canes: 9}
};
const GREAT_OF = {Musa: 'banana', Alocasia: 'aroid', Etlingera: 'ginger', Cheilocostus: 'ginger'};

/* one great leaf: from the end of its stalk, going the way of angle, rising by pitch and falling over by hang. Two
   halves on either side of a pale rib, the one toward the sun lighter, both with an edge */
function blade(rank, from, angle, pitch, length, broad, hang, leaf, sunlight, torn) {
  const dx = Math.cos(angle),
    dz = Math.sin(angle),
    out = Math.cos(pitch) * length,
    up = Math.sin(pitch) * length,
    middle = [from[0] + dx * out * 0.55, from[1] + up * 0.62 + length * 0.06, from[2] + dz * out * 0.55],
    tip = [from[0] + dx * out, from[1] + up - hang * length * 0.62, from[2] + dz * out],
    aside = [-dz, 0, dx],
    normal = norm([-dx * Math.sin(pitch - hang * 0.7), Math.max(0.25, Math.cos(pitch - hang * 0.7)),
      -dz * Math.sin(pitch - hang * 0.7)]);
  for (const side of [-1, 1]) {
    const faces = norm([normal[0] + aside[0] * side * 0.55, normal[1], normal[2] + aside[2] * side * 0.55]),
      colour = lit(leaf, faces, sunlight, middle[1], 1.05),
      off = broad * 0.25 * side,
      shift = p => [p[0] + aside[0] * off, p[1] - broad * 0.06, p[2] + aside[2] * off];
    stroke(rank, from, shift(middle), tip, broad * 0.72, vary(colour, 0.1), vary(times(colour, 1.1), 0.14), 2, 0.22,
      0.45);
  }
  /* the rib, and where a banana's leaf is torn the dark between its strips */
  const rib = lit(mix3(leaf, [0.5, 0.56, 0.26], 0.45), normal, sunlight, middle[1], 1.08);
  stroke(2, from, raise(middle, broad * 0.05), tip, broad * 0.09 + 0.012, rib, times(rib, 0.95), 1, 0.2);
  if (torn)
    for (let i = 0; i < 4; i++) {
      const t = between(0.3, 0.85),
        at = t < 0.5 ? toward(from, middle, t * 2) : toward(middle, tip, t * 2 - 1),
        side = i % 2 ? 1 : -1,
        dark = lit(times(leaf, 0.55), [0, 0.4, 0], sunlight * 0.6, at[1]),
        end = [at[0] + aside[0] * broad * 0.62 * side, at[1] - broad * 0.3, at[2] + aside[2] * broad * 0.62 * side];
      stroke(3, at, toward(at, end, 0.5), end, broad * 0.07, dark, dark, 1, 0.3);
    }
  /* the brush goes once more from the rib to the edge, along its side veins, a shade darker and a shade lighter in turn:
     without them a leaf as long as a man was one smooth piece, cut out of paper */
  for (let i = 0; i < 6; i++) {
    const t = 0.16 + 0.125 * i + between(-0.03, 0.03),
      at = t < 0.5 ? toward(from, middle, t * 2) : toward(middle, tip, t * 2 - 1),
      onward = t < 0.5 ? toward(from, middle, Math.min(1, t * 2 + 0.34)) : toward(middle, tip, Math.min(1, t * 2 - 0.66)),
      side = i % 2 ? 1 : -1,
      wide = broad * 0.4 * Math.sin(Math.PI * Math.min(0.92, t + 0.12)),
      end = [onward[0] + aside[0] * wide * side, onward[1] - broad * 0.1, onward[2] + aside[2] * wide * side],
      faces = norm([normal[0] + aside[0] * side * 0.55, normal[1], normal[2] + aside[2] * side * 0.55]),
      vein = lit(leaf, faces, sunlight, at[1], i % 4 < 2 ? 0.84 : 1.24);
    stroke(2.4, at, raise(toward(at, end, 0.5), broad * 0.05), end, broad * 0.1, vein, times(vein, 1.06), 1, 0.55, 0.45);
  }
  return tip;
}

export function greatleaf(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def} = plant,
    build = GREAT[GREAT_OF[def.latin.split(' ')[0]] || 'aroid'],
    turn = R() * TAU,
    clump = build.clump + (build.clump > 1 && R() < 0.5 ? 1 : 0);
  /* the shade among its stalks, that it stands in: old sheaths and dead leaf, short marks that fan out from its foot. It
     was one broad mark, and stood there as a dark egg with an edge all round, before the leaves and not among them */
  const heart = lit(times(oneOf(plant.leaf), 0.5), [-SUNH[0] * 0.4, 0.4, -SUNH[2] * 0.4], sunlight * 0.5,
      y + height * 0.2),
    spread = height * (build.canes ? 0.13 : 0.09);
  for (let i = 0; i < 7; i++) {
    const angle = turn + i * 2.4,
      out = spread * Math.sqrt((i + 0.5) / 7),
      dx = Math.cos(angle) * out,
      dz = Math.sin(angle) * out,
      tall = height * between(0.16, 0.3);
    stroke(
      i < 3 ? 0.5 : 1.2, [x + dx * 0.5, y - height * 0.03, z + dz * 0.5], [x + dx, y + tall * 0.5, z + dz],
      [x + dx * 2.1, y + tall, z + dz * 2.1], height * between(0.045, 0.075), vary(heart, 0.3), vary(times(heart, 1.35), 0.3),
      1, 0.5
    );
  }
  if (build.canes) {
    for (let i = 0; i < build.canes; i++) {
      const angle = turn + i * 2.4,
        tall = height * between(0.68, 1),
        lean = tall * between(0.14, 0.4),
        foot = [x + Math.cos(angle) * height * 0.07, y - 0.05, z + Math.sin(angle) * height * 0.07],
        middle = [foot[0] + Math.cos(angle) * lean * 0.3, y + tall * 0.55, foot[2] + Math.sin(angle) * lean * 0.3],
        end = [foot[0] + Math.cos(angle) * lean, y + tall * 0.94, foot[2] + Math.sin(angle) * lean],
        leaf = oneOf(plant.leaf),
        cane = lit(mix3(leaf, [0.3, 0.26, 0.12], 0.4), [SUNH[0] * 0.5, 0.3, SUNH[2] * 0.5], sunlight, middle[1]);
      stroke(i < 5 ? 0.4 : 1, foot, middle, end, height * 0.011 + 0.014, cane, times(cane, 1.15), 1, 0.3);
      for (let k = 0; k < build.leaves; k++) {
        const t = lerp(0.34, 1, k / (build.leaves - 1)),
          at = t < 0.5 ? toward(foot, middle, t * 2) : toward(middle, end, t * 2 - 1),
          way = angle + (k % 2 ? 1 : -1) * between(0.9, 1.5),
          long = height * build.blade * between(0.8, 1.2) * (k < 1 ? 0.75 : 1),
          tip = [at[0] + Math.cos(way) * long * 0.85, at[1] + long * between(-0.12, 0.25),
            at[2] + Math.sin(way) * long * 0.85],
          colour = lit(leaf, norm([Math.cos(way) * 0.3, 0.8, Math.sin(way) * 0.3]), sunlight, at[1], between(0.9,
            1.15));
        stroke(
          k % 2 ? 1 : 1.6, at, raise(toward(at, tip, 0.5), long * 0.16), tip, height * build.broad * between(0.9, 1.2),
            vary(colour, 0.12),
          vary(times(colour, 1.12), 0.16), 2, 0.25, 0.4
        );
      }
    }
    /* the torches: each on a stalk of its own that comes out of the ground beside the leaves, a cone of waxy scales with
       a skirt of wider ones turned down round its foot */
    if (plant.bloom) {
      const torches = 2 + Math.floor(R() * 3);
      for (let i = 0; i < torches; i++) {
        const angle = turn + 0.8 + i * 1.9 + between(-0.4, 0.4),
          off = height * between(0.18, 0.36),
          tall = Math.min(1.5, height * between(0.24, 0.34)),
          size = Math.min(0.2, height * 0.045),
          foot = [x + Math.cos(angle) * off, y - 0.05, z + Math.sin(angle) * off],
          top = raise(foot, tall),
          stalk = lit([0.2, 0.22, 0.09], [SUNH[0] * 0.5, 0.4, SUNH[2] * 0.5], sunlight, y + tall * 0.5),
          red = lit(plant.bloom, norm([SUNH[0] * 0.6, 0.6, SUNH[2] * 0.6]), sunlight, top[1], 1.05),
          deep = lit(times(plant.bloom, 0.62), [-SUNH[0], 0.3, -SUNH[2]], sunlight * 0.7, top[1]);
        stroke(1, foot, raise(foot, tall * 0.5), top, size * 0.22, stalk, times(stalk, 1.2), 1, 0.3);
        for (let k = 0; k < 5; k++) {
          const way = angle + k * 1.257,
            end = [top[0] + Math.cos(way) * size * 0.95, top[1] - size * 0.42, top[2] + Math.sin(way) * size * 0.95];
          stroke(1.6, raise(top, size * 0.15), [lerp(top[0], end[0], 0.6), top[1] + size * 0.12, lerp(top[2], end[2],
            0.6)], end, size * 0.52,
            vary(red, 0.12), vary(times(red, 1.12), 0.12), 2, 0.2, 0.25);
        }
        stroke(0.7, raise(top, -size * 0.1), raise(top, size * 0.55), raise(top, size * 1.35), size * 0.85, deep, red,
          2, 0.2, 0.2);
        stroke(1.6, raise(top, size * 0.1), raise(top, size * 0.6), raise(top, size * 1.2), size * 0.36, red,
          times(red, 1.2), 2, 0.3, 0.2);
      }
    }
    return;
  }
  for (let c = 0; c < clump; c++) {
    const own = c ? height * between(0.55, 0.85) : height,
      off = c ? height * between(0.12, 0.24) : 0,
      side = turn + c * 2.4,
      foot = [x + Math.cos(side) * off, y - 0.1, z + Math.sin(side) * off],
      lean = own * between(0, 0.06),
      top = [foot[0] + Math.cos(side) * lean, y + own * build.stem, foot[2] + Math.sin(side) * lean];
    if (build.stem > 0.1) wood(0, [foot[0], foot[1] - own * 0.06, foot[2]], toward(foot, top, 0.5), raise(top,
      own * 0.12), own * 0.07, def.trunk, sunlight, null, 1);
    const count = Math.round(build.leaves * (c ? 0.75 : 1) * between(0.85, 1.2));
    for (let i = 0; i < count; i++) {
      const age = (i + 0.5) / count /* the young ones stand up in the middle, the old ones hang lowest */,
        angle = turn + i * 2.4 + between(-0.25, 0.25),
        pitch = lerp(build.rise + 0.2, build.rise * 0.42, age),
        stalkLong = own * build.stalk * between(0.8, 1.08) * lerp(1.02, 0.86, age),
        end = [
          top[0] + Math.cos(angle) * Math.cos(pitch) * stalkLong, top[1] + Math.sin(pitch) * stalkLong,
          top[2] + Math.sin(angle) * Math.cos(pitch) * stalkLong
        ],
        leaf = vary(oneOf(plant.leaf), 0.12),
        long = own * build.blade * between(0.82, 1.12) * (age < 0.15 ? 0.8 : 1);
      if (build.stalk > 0.3) {
        const colour = lit(mix3(leaf, [0.32, 0.4, 0.16], 0.5), [SUNH[0] * 0.5, 0.3, SUNH[2] * 0.5], sunlight, end[1]);
        stroke(i < 5 ? 0.4 : 1, top, raise(toward(top, end, 0.55), stalkLong * 0.05), end, own * 0.022 + 0.01, colour,
          times(colour, 1.15), 1, 0.25);
      }
      blade(
        i < 4 ? 0.5 : 1, end, angle + between(-0.2, 0.2), build.stalk > 0.3 ? lerp(0.5, -0.25, age) : pitch, long,
          own * build.broad * between(0.85, 1.15),
        build.hang * lerp(0.6, 1.25, age), leaf, sunlight, build.torn && age > 0.25
      );
    }
  }
}

/* A CECROPIA, the first tree on every new bank of the Amazon: a thin pale trunk with rings on it, bare for half its height,
   then a few arms that swing out and turn up like those of a candlestick, and at the end of each, and nowhere else, one
   whorl of leaves as large as trays, held out level. So it is made of parasols with sky between them. The under side of a
   leaf is nearly white, and when the wind lifts one it flashes */
const PALE_SIDE = [0.42, 0.47, 0.39];
export function cecropia(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def} = plant,
    half = height * def.w * 0.5,
    lean = R() * TAU,
    thick = height * 0.013 + 0.07,
    leanOut = height * between(0.02, 0.07),
    on = t => [x + Math.cos(lean) * leanOut * t * t, y + height * t, z + Math.sin(lean) * leanOut * t * t],
    arms = 4 + Math.floor(R() * 4),
    turn = R() * TAU,
    crowns = [on(between(0.93, 1))];
  wood(0, [x, y - height * 0.1, z], on(0.4), on(0.94), thick * 2, def.trunk, sunlight, def.trunk2, 0);
  /* the rings, where one stands near it */
  for (let i = 0; i < 6; i++) {
    const at = on(0.2 + i * 0.09),
      dark = lit(times(def.trunk, 0.6), [0, 0.3, 0], sunlight, at[1]);
    stroke(3, [at[0] - thick * 0.8, at[1], at[2]], raise(at, -thick * 0.2), [at[0] + thick * 0.8, at[1], at[2]], thick * 0.35, dark, dark, 2,
      0.3);
  }
  for (let i = 0; i < arms; i++) {
    const angle = turn + i * 2.4 + between(-0.3, 0.3),
      from = on(lerp(0.5, 0.8, (i + R()) / arms)),
      reach = half * between(0.55, 1) * lerp(1, 0.72, i / arms),
      top = Math.min(y + height * between(0.8, 0.97), from[1] + height * between(0.16, 0.3)),
      tip = [from[0] + Math.cos(angle) * reach, top, from[2] + Math.sin(angle) * reach],
      elbow = [lerp(from[0], tip[0], 0.72), lerp(from[1], tip[1], 0.24), lerp(from[2], tip[2], 0.72)];
    wood(i < 4 ? 0.4 : 1, from, elbow, tip, thick * 1.05, def.trunk, sunlight, def.trunk2, 0);
    crowns.push(tip);
  }
  crowns.forEach((tip, index) => {
    const leaf = vary(oneOf(plant.leaf), 0.25),
      size = between(1, 1.35) * (0.6 + height * 0.045),
      shift = R() * TAU,
      shade = lit(times(leaf, 0.72), [-SUNH[0] * 0.3, 0.5, -SUNH[2] * 0.3], sunlight * 0.7, tip[1]),
      across = R() * TAU;
    /* the shade under the parasol, that makes one of its leaves */
    stroke(0.3, [tip[0] - Math.cos(across) * size, tip[1] - size * 0.12, tip[2] - Math.sin(across) * size], raise(tip, size * 0.16),
      [tip[0] + Math.cos(across) * size, tip[1] - size * 0.12, tip[2] + Math.sin(across) * size], size * 0.36, vary(shade, 0.1),
      vary(shade, 0.2), 2, 0.3);
    const count = 9;
    for (let k = 0; k < count; k++) {
      const angle = shift + k * 2.4,
        out = [Math.cos(angle), 0, Math.sin(angle)],
        long = size * between(0.85, 1.25),
        up = between(-0.05, 0.3) * size,
        droop = between(0.1, 0.55) * size,
        turned = R() < 0.16,
        albedo = turned ? mix3(leaf, PALE_SIDE, 0.75) : leaf,
        colour = lit(albedo, norm([out[0] * 0.35, 0.85, out[2] * 0.35]), sunlight, tip[1], between(0.85, 1.12)),
        at = (share, rise) => [tip[0] + out[0] * long * share, tip[1] + rise, tip[2] + out[2] * long * share],
        aside = [-out[2], 0, out[0]];
      stroke(k < 5 ? 0.6 : 1.3, at(0.12, up * 0.6), at(0.7, up), at(1.25, up - droop), long * 0.66, vary(colour, 0.08),
        vary(times(colour, 1.12), 0.12), 2, 0.22, 0.4);
      /* near by it is a hand: fingers that part from the middle of it */
      if (index < 5)
        for (const finger of [-0.55, 0.55]) {
          const light = times(colour, 1.16),
            middle = at(0.62, up + 0.02),
            end = [
              middle[0] + (out[0] * 0.5 + aside[0] * finger) * long * 0.75, middle[1] - droop * 0.55,
              middle[2] + (out[2] * 0.5 + aside[2] * finger) * long * 0.75
            ];
          stroke(2.4, middle, toward(middle, end, 0.5), end, long * 0.24, light, vary(light, 0.15), 2, 0.25, 0.4);
        }
    }
  });
}
