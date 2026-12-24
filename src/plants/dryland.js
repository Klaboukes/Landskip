// Plants of the driest lands, which stand on no frame of the others: the quiver tree, a camelthorn that has been dead for
// centuries, the straw house of the sociable weavers in a living one, and the welwitschia. Painted with the hand of
// trees.js: stroke(rank, start, middle, end, width, colour, second colour, shape, dryness), wood for what is bark.
import {TAU, lerp, times, mix3} from '../world/world.js';
import {lit, faces, SUNH, add, norm, heightAt} from '../paint/paint.js';
import {stroke, wood, HOLDS} from './trees.js';

let R = Math.random;
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => times(colour, 1 + (R() - 0.5) * amount);
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];

/* A QUIVER TREE: a stout trunk that tapers fast, and forks, and every branch forks again, each time in two, up to a round
   crown of tufts of thick blue-green leaves. Between the tufts one sees the sky and the pale branches. In winter (its
   dry season) a candle of yellow flowers stands on many a tuft */
const PALE = [0.66, 0.58, 0.46];
export function quiver(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def} = plant,
    leaf = plant.leaf,
    width = height * between(0.15, 0.19),
    leanAngle = R() * TAU,
    levels = height > 4.8 ? 3 : 2,
    lean = height * between(0.01, 0.05),
    fork = [x + Math.cos(leanAngle) * lean, y + height * between(0.32, 0.42), z + Math.sin(leanAngle) * lean],
    trunk = fork[1] - y,
    dark = lit(def.trunk, [-SUNH[0], 0.15, -SUNH[2]], sunlight, y + trunk / 2),
    bright = lit(times(def.trunk, 1.35), [SUNH[0] * 0.8, 0.3, SUNH[2] * 0.8], sunlight, y + trunk / 2),
    halfway = mix3(dark, bright, 0.42),
    sunward = share => [SUNH[0] * width * share, 0, SUNH[2] * width * share];
  /* the trunk: one mark that is broad at the ground, and one as wide as its neck up to the fork */
  stroke(0, [x, y - trunk * 0.22, z], [x, y + trunk * 0.4, z], raise(fork, height * 0.02), width, vary(halfway, 0.1),
    vary(halfway, 0.16), 1, 0.15);
  stroke(0, [x, y + trunk * 0.1, z], toward([x, y, z], fork, 0.6), raise(fork, height * 0.03), width * 0.52, halfway,
    vary(halfway, 0.16), 0, 0.15);
  /* the side in the shade, and the side the sun is on */
  stroke(
    0.5, add([x, y - trunk * 0.1, z], sunward(-0.24)), add(toward([x, y, z], fork, 0.5), sunward(-0.2)), add(fork,
      sunward(-0.1)),
    width * 0.4, dark, mix3(dark, halfway, 0.4), 1, 0.45
  );
  stroke(
    0.6, add([x, y - trunk * 0.1, z], sunward(0.22)), add(toward([x, y, z], fork, 0.5), sunward(0.2)), add(fork,
      sunward(0.1)),
    width * 0.4, bright, mix3(bright, dark, 0.3), 1, 0.4
  );
  /* its bark comes off in plates with sharp edges, golden brown: a few of those edges, near by */
  for (let i = 0; i < 5; i++) {
    const at = toward([x, y, z], fork, between(0.1, 0.9)),
      off = between(-0.25, 0.25),
      point = [at[0] + SUNH[0] * width * 0.3 - SUNH[2] * width * off, at[1],
        at[2] + SUNH[2] * width * 0.3 + SUNH[0] * width * off];
    stroke(3, point, raise(point, trunk * 0.05), raise(point, trunk * between(0.09, 0.16)), width * 0.07, times(dark,
      0.7), dark, 1, 0.4);
  }
  /* the branches: from, the way it goes (as an angle from upright and a bearing), how long and how thick, how many forks
     are still to come */
  const tips = [];
  const branch = (from, slant, bearing, length, thick, left) => {
    const out = Math.sin(slant) * length,
      up = Math.cos(slant) * length,
      end = [from[0] + Math.cos(bearing) * out, from[1] + up, from[2] + Math.sin(bearing) * out],
      /* it leaves the fork flatter than it goes on, as arms that are lifted */
      middle = [from[0] + Math.cos(bearing) * out * 0.62, from[1] + up * 0.4, from[2] + Math.sin(bearing) * out * 0.62],
      facing = norm([Math.cos(bearing) * 0.6, 0.35, Math.sin(bearing) * 0.6]),
      bark = mix3(def.trunk, PALE, left > 1 ? 0.5 : 0.85),
      colour = lit(bark, facing, sunlight, end[1]);
    stroke(left ? HOLDS : 1, toward(from, middle, -0.12), middle, end, thick, vary(colour, 0.1), vary(times(colour,
      1.15), 0.12), 0, 0.2);
    if (!left) {
      tips.push({at: end, way: norm([Math.cos(bearing) * out, up * 1.2, Math.sin(bearing) * out])});
      return;
    }
    const turn = R() * TAU;
    for (const side of [0, Math.PI]) {
      /* the two go apart about the way the branch had, and all of them turn up toward the light */
      const spread = between(0.42, 0.62),
        ax = Math.sin(slant) * Math.cos(bearing) + Math.cos(turn + side) * spread,
        az = Math.sin(slant) * Math.sin(bearing) + Math.sin(turn + side) * spread,
        flat = Math.hypot(ax, az);
      branch(
        end, Math.min(Math.atan2(flat, Math.cos(slant) + 0.24), 1.3), Math.atan2(az, ax), length * between(0.62, 0.86),
        thick * 0.7, left - 1
      );
    }
  };
  const limbs = R() < 0.4 ? 4 : 3,
    first = R() * TAU;
  for (let i = 0; i < limbs; i++)
    branch(
      fork, between(0.45, 0.85), first + (i / limbs) * TAU + between(-0.25, 0.25),
        height * (levels > 2 ? between(0.15, 0.2) : between(0.19, 0.25)), width * 0.42, levels
    );
  /* the tufts: a dark heart, and leaves that stand out from it all round, their tips turned in */
  const long = height * 0.05 + (levels > 2 ? 0.18 : 0.14);
  for (const {at, way} of tips) {
    const heart = faces(lit(times(leaf, 0.82), [-SUNH[0] * 0.3, 0.6, -SUNH[2] * 0.3], sunlight * 0.7, at[1]), [0, 0.6,
      0], sunlight * 0.7);
    stroke(
      HOLDS, [at[0] - long * 0.75, at[1], at[2]], raise(at, long * 0.42), [at[0] + long * 0.75, at[1], at[2]],
      long * 0.9, heart, vary(heart, 0.2), 2, 0.25, 0.1
    );
    const turn = R() * TAU,
      count = levels > 2 ? 6 : 8;
    for (let i = 0; i < count; i++) {
      const angle = turn + (i / count) * TAU,
        rise = i % 3 ? between(0.3, 0.75) : between(1, 1.5),
        out = norm([Math.cos(angle) + way[0] * 0.5, rise, Math.sin(angle) + way[2] * 0.5]),
        reach = long * between(1.05, 1.4),
        tip = [at[0] + out[0] * reach, at[1] + out[1] * reach + long * 0.12, at[2] + out[2] * reach],
        middle = [at[0] + out[0] * reach * 0.62, at[1] + out[1] * reach * 0.42, at[2] + out[2] * reach * 0.62],
        colour = lit(vary(leaf, 0.2), norm([out[0], out[1] + 0.35, out[2]]), sunlight, at[1], 1.15);
      stroke(i < 2 ? 0.8 : i < 5 ? 1.6 : 2.5, at, middle, tip, long * 0.46, colour, vary(times(colour, 1.2), 0.1), 1,
        0.25, 0.25);
    }
    if (plant.bloom && R() < 0.45) {
      const flower = lit(vary(plant.bloom, 0.12), [SUNH[0] * 0.4, 0.7, SUNH[2] * 0.4], sunlight, at[1]);
      stroke(1, raise(at, long * 0.6), raise(at, long * 1.25), raise(at, long * 2), long * 0.34, flower, times(flower,
        1.15), 2, 0.4, 0.2);
    }
  }
}

/* A CAMELTHORN THAT IS LONG DEAD: the river that watered it was cut off by the dunes, and it has stood since on the white
   floor of the pan, black, too dry to rot. A thick short trunk, a few crooked limbs that climb by knees, bare fingers */
export function snag(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def} = plant,
    thick = height * between(0.085, 0.125),
    leanAngle = R() * TAU,
    lean = height * between(0.05, 0.16),
    fork = [x + Math.cos(leanAngle) * lean, y + height * between(0.2, 0.36), z + Math.sin(leanAngle) * lean];
  wood(0, [x, y - height * 0.09, z], [lerp(x, fork[0], 0.25), lerp(y, fork[1], 0.55), lerp(z, fork[2], 0.25)],
    raise(fork, thick * 0.3), thick, def.trunk, sunlight, def.trunk2, 0);
  /* the foot: roots that stand out of the clay where the wind has taken it */
  for (let i = 0; i < 3; i++) {
    const angle = leanAngle + i * 2.1 + between(-0.4, 0.4),
      reach = thick * between(1, 1.7);
    wood(0.8, [x, y + thick * 0.9, z], [x + Math.cos(angle) * reach * 0.4, y + thick * 0.35,
      z + Math.sin(angle) * reach * 0.4],
      [x + Math.cos(angle) * reach, y - 0.05, z + Math.sin(angle) * reach], thick * 0.45, def.trunk, sunlight,
        def.trunk2);
  }
  const limbs = 3 + Math.floor(R() * 2);
  for (let i = 0; i < limbs; i++) {
    const bearing = leanAngle + (i / limbs) * TAU + between(-0.45, 0.45),
      from = i ? toward([x, y, z], fork, between(0.72, 1)) : fork,
      long = height * (i ? between(0.3, 0.52) : between(0.5, 0.62)),
      flat = i ? between(0.5, 0.95) : between(0.1, 0.35);
    /* two or three pieces, each off the way of the last. Every one is a tapering mark that begins inside the one before
       it and runs on past the knee as a dead spur, so that no limb is a chain of sticks */
    let at = from,
      way = [Math.cos(bearing) * flat, 1 - flat * 0.55, Math.sin(bearing) * flat],
      wide = thick * (i ? 0.62 : 0.86);
    const pieces = i ? 2 : 3;
    for (let piece = 0; piece < pieces; piece++) {
      const step = long * [0.5, 0.42, 0.36][piece],
        turned = norm([way[0] + between(-0.5, 0.5), way[1] + between(-0.25, 0.4), way[2] + between(-0.5, 0.5)]),
        knee = [at[0] + turned[0] * step, at[1] + Math.max(turned[1], 0.05) * step, at[2] + turned[2] * step],
        spur = [
          knee[0] + (turned[0] + between(-0.4, 0.4)) * step * 0.55, knee[1] + (turned[1] + between(-0.3,
            0.3)) * step * 0.5,
          knee[2] + (turned[2] + between(-0.4, 0.4)) * step * 0.55
        ],
        root = [at[0] - turned[0] * wide * 0.7, at[1] - Math.max(turned[1], 0) * wide * 0.9,
          at[2] - turned[2] * wide * 0.7];
      wood(i > 1 || piece > 1 ? HOLDS : 0, root, toward(at, knee, 0.75), spur, wide * 1.25, def.trunk, sunlight,
        def.trunk2, 1);
      /* a finger from the knee, bent, some with one more */
      for (let k = 0; k < 2; k++) {
        const angle = R() * TAU,
          finger = step * between(0.5, 0.95),
          foot = toward(at, knee, between(0.45, 0.95)),
          tip = [foot[0] + Math.cos(angle) * finger * 0.75, foot[1] + finger * between(0.05, 0.7),
            foot[2] + Math.sin(angle) * finger * 0.75],
          bend = [lerp(foot[0], tip[0], 0.6), lerp(foot[1], tip[1], 0.2), lerp(foot[2], tip[2], 0.6)];
        wood(1 + k, toward(foot, bend, -0.1), bend, tip, wide * 0.42, def.trunk, sunlight, def.trunk2);
        const twig = angle + between(-1.2, 1.2),
          last = [bend[0] + Math.cos(twig) * finger * 0.45, bend[1] + finger * between(0.1, 0.5),
            bend[2] + Math.sin(twig) * finger * 0.45];
        wood(2, bend, toward(bend, last, 0.5), last, wide * 0.2, def.trunk, sunlight, def.trunk2);
      }
      at = toward(at, knee, 0.94);
      way = turned;
      wide *= 0.62;
    }
  }
}

/* THE HOUSE OF THE SOCIABLE WEAVERS: a haystack in a tree, thatched on top and flat below, with the doors in its floor.
   It hangs on a limb, at a place in the crown; wide: how wide it is, in metres */
const STRAW = [0.64, 0.49, 0.27];
export function nest(dice, [x, y, z], wide, sunlight) {
  R = dice;
  const tall = wide * between(0.44, 0.56),
    turn = R() * TAU,
    ax = Math.cos(turn),
    az = Math.sin(turn),
    place = (along, up, aside = 0) => [x + (ax * along - az * aside) * wide, y + up * tall,
      z + (az * along + ax * aside) * wide],
    shade = lit(times(STRAW, 0.8), [SUNH[0] * 0.3, 0.45, SUNH[2] * 0.3], sunlight * 0.75, y),
    under = lit(times(STRAW, 0.6), [0, -0.3, 0], sunlight * 0.3, y);
  /* the body, across and lengthwise, so that it is a heap from every side */
  for (const [a, b, up, high] of [[-0.5, 0.5, 0.36, 0.78], [-0.36, 0.38, 0.68, 0.6]]) {
    stroke(HOLDS, place(a, up - 0.1), place(0, up + 0.12), place(b, up - 0.1), tall * high, vary(shade, 0.1),
      vary(shade, 0.18), 0, 0.3);
    stroke(HOLDS, place(0, up - 0.1, a * 0.8), place(0, up + 0.12), place(0, up - 0.1, b * 0.8), tall * high,
      vary(shade, 0.1), vary(shade, 0.18), 0, 0.3);
  }
  /* its floor, dark, with ragged ends of straw that hang out of it */
  stroke(0.6, place(-0.42, 0.04), place(0, -0.02), place(0.42, 0.04), tall * 0.2, under, times(under, 1.3), 0, 0.5);
  for (let i = 0; i < 6; i++) {
    const at = between(-0.42, 0.42),
      aside = between(-0.25, 0.25),
      colour = lit(times(STRAW, 0.6), [0, 0.1, 0], sunlight * 0.5, y);
    stroke(2, place(at, 0.12, aside), place(at, -0.04, aside), place(at + between(-0.03, 0.03), -0.24 - 0.12 * R(),
      aside), wide * 0.045, colour, times(colour, 1.2), 1, 0.6);
  }
  /* the thatch: straws that lie down the slope of its roof, the sun on those that face it */
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * TAU + between(-0.15, 0.15),
      out = [Math.cos(angle), Math.sin(angle)],
      facing = norm([ax * out[0] - az * out[1], 0.65, az * out[0] + ax * out[1]]),
      from = between(0.05, 0.22),
      colour = lit(vary(STRAW, 0.24), facing, sunlight, y, 1.05);
    stroke(
      i % 3 ? 1.4 : 0.6, place(out[0] * from, 1.02, out[1] * from * 0.8), place(out[0] * 0.4, 0.84, out[1] * 0.34),
      place(out[0] * 0.5, between(0.02, 0.3), out[1] * 0.43), wide * between(0.17, 0.26), colour, vary(times(colour,
        1.16), 0.12), 1, 0.5
    );
  }
}

/* A WELWITSCHIA: two leaves, no more, that grow all its life from a cup of wood no higher than a knee; the wind tears them
   into straps, which lie about it in a tangle with dead brown ends */
export function welwitschia(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def, leaf} = plant,
    turn = R() * TAU,
    reach = height * def.w * 0.5,
    centre = [x, y + height * 0.3, z],
    cup = lit(def.trunk, [SUNH[0] * 0.5, 0.6, SUNH[2] * 0.5], sunlight, y),
    dead = [0.46, 0.31, 0.18];
  stroke(0, [x - height * 0.5, y + height * 0.08, z], [x, y + height * 0.4, z], [x + height * 0.5, y + height * 0.08,
    z], height * 0.44, times(cup, 0.7), cup, 0, 0.3);
  stroke(0.7, [x, y + height * 0.08, z - height * 0.5], [x, y + height * 0.4, z], [x, y + height * 0.08,
    z + height * 0.5], height * 0.4, times(cup, 0.7), cup, 0, 0.3);
  for (const side of [0, Math.PI])
    for (let i = 0; i < 7; i++) {
      const spread = (i - 3) / 3,
        bearing = turn + side + spread * between(1.05, 1.35),
        long = reach * between(0.72, 1.1) * (1 - 0.18 * Math.abs(spread)),
        bend = bearing + between(-0.4, 0.4),
        kneeX = x + Math.cos(bearing) * long * 0.5,
        kneeZ = z + Math.sin(bearing) * long * 0.5,
        endX = kneeX + Math.cos(bend) * long * 0.5,
        endZ = kneeZ + Math.sin(bend) * long * 0.5,
        /* it rises out of the cup, arches, and comes down to the ground */
        knee = [kneeX, y + height * between(0.5, 0.85), kneeZ],
        end = [endX, heightAt(endX, endZ) + 0.05, endZ],
        start = [x + Math.cos(bearing) * height * 0.3, centre[1], z + Math.sin(bearing) * height * 0.3],
        facing = norm([Math.cos(bearing) * 0.35, 0.85, Math.sin(bearing) * 0.35]),
        colour = lit(vary(leaf, 0.25), facing, sunlight, y, 1.02),
        brown = lit(vary(dead, 0.3), facing, sunlight, y),
        wide = height * between(0.17, 0.3);
      stroke(i % 2 ? 0.6 : 0, start, knee, end, wide, colour, mix3(colour, brown, 0.55), 0, 0.35);
      /* along the middle of a broad strap the light lies in one paler line */
      if (i % 2) stroke(2, toward(start, knee, 0.2), raise(knee, 0.03), toward(knee, end, 0.55), wide * 0.3,
        times(colour, 1.35), times(colour, 1.15), 1, 0.5);
      /* the torn end curls */
      const curl = bend + between(-1.1, 1.1),
        tip = [endX + Math.cos(curl) * long * 0.2, end[1] + height * between(0, 0.2),
          endZ + Math.sin(curl) * long * 0.2];
      stroke(1.2, toward(end, knee, 0.12), raise(end, 0.02), tip, wide * 0.7, brown, times(brown, 1.2), 1, 0.6);
    }
  /* its cones, a small bunch round the rim of the cup */
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * TAU + turn,
      foot = [x + Math.cos(angle) * height * 0.3, y + height * 0.42, z + Math.sin(angle) * height * 0.3],
      colour = lit(vary([0.62, 0.3, 0.2], 0.2), [Math.cos(angle) * 0.5, 0.7, Math.sin(angle) * 0.5], sunlight, y);
    stroke(2, foot, raise(foot, height * 0.12), raise(foot, height * between(0.2, 0.32)), height * 0.08, colour,
      times(colour, 1.15), 2, 0.3);
  }
}

/* A PRICKLY PEAR THAT BECAME A TREE (the Galápagos, where tortoises eat what hangs low): one stout trunk, as bare and red
   as a pine's, its bark in papery plates; a few thick boughs, made of old pads grown into one; and on them, in chains that
   spill over and hang, the flat pads. Each pad is a stroke of its own, lit by the way its face looks, so the crown
   is a heap of green coins with sky between, not a ball of leaf */
export function padtree(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def} = plant,
    leaf = plant.leaf,
    bloom = plant.bloom && !Array.isArray(plant.bloom[0]) ? plant.bloom : null,
    thick = height * between(0.07, 0.1) + 0.12,
    lean = height * between(0, 0.06),
    leanWay = R() * TAU,
    fork = [x + Math.cos(leanWay) * lean, y + height * between(0.36, 0.48), z + Math.sin(leanWay) * lean],
    trunk = fork[1] - y,
    dark = lit(def.trunk, [-SUNH[0], 0.12, -SUNH[2]], sunlight, y + trunk / 2),
    bright = lit(times(def.trunk, 1.4), [SUNH[0] * 0.85, 0.25, SUNH[2] * 0.85], sunlight, y + trunk / 2),
    along = share => toward([x, y, z], fork, share),
    sunward = share => [SUNH[0] * thick * share, 0, SUNH[2] * thick * share];
  stroke(0, along(-0.08), along(0.5), along(1.06), thick, vary(dark, 0.1), vary(dark, 0.2), 0, 0.15);
  stroke(0, along(-0.12), along(0.12), along(0.42), thick * 1.35, dark, vary(dark, 0.2), 1, 0.2);
  stroke(HOLDS, add(along(-0.02), sunward(0.24)), add(along(0.5), sunward(0.24)), add(along(1), sunward(0.2)), thick * 0.46, bright,
    vary(bright, 0.14), 0, 0.4);
  /* the plates of its bark, their edges curling off */
  for (let i = 0; i < 9; i++) {
    const at = along(between(0.05, 0.98)),
      off = between(-0.36, 0.36),
      point = [at[0] + SUNH[0] * thick * 0.3 - SUNH[2] * thick * off, at[1], at[2] + SUNH[2] * thick * 0.3 + SUNH[0] * thick * off],
      pale = i % 3 === 0;
    stroke(2, point, raise(point, thick * 0.3), raise(point, thick * between(0.5, 0.95)), thick * between(0.16, 0.3),
      pale ? times(bright, 1.3) : times(dark, 0.62), pale ? bright : dark, 1, 0.5);
  }
  const pad = between(0.4, 0.5) + height * 0.034,
    turn = R() * TAU,
    boughs = 5 + Math.floor(R() * 3),
    reach = height * def.w * 0.5;
  let count = 0;
  /* one pad: from its narrow foot, the way it stands (slant from upright, bearing), and the next one out of its rim */
  const grow = (foot, slant, bearing, size, left, rank) => {
    if (count > 96) return;
    count++;
    const out = Math.sin(slant),
      up = Math.cos(slant),
      dx = Math.cos(bearing),
      dz = Math.sin(bearing),
      place = share => [foot[0] + dx * out * size * share, foot[1] + up * size * share, foot[2] + dz * out * size * share],
      tip = place(1),
      side = R() < 0.5 ? 1 : -1,
      /* its flat face looks across the way it grows, up a little */
      facing = norm([-dz * side + dx * 0.25 + between(-0.35, 0.35), between(0.05, 0.6), dx * side + dz * 0.25 + between(-0.35, 0.35)]),
      low = left < 2 ? 1 : 0.9,
      colour = lit(vary(leaf, 0.2), facing, sunlight, tip[1], between(0.82, 1.16) * low),
      wide = size * between(0.6, 0.84);
    stroke(rank, tip, place(0.5), place(-0.04), wide, vary(times(colour, 1.12), 0.08), times(colour, 0.82), 0, 0.12);
    /* the light on its rim */
    if (count % 2) {
      const rim = lit(times(leaf, 1.5), norm([SUNH[0] * 0.6, 0.8, SUNH[2] * 0.6]), sunlight, tip[1], 1.05);
      stroke(2.5, add(place(0.74), [-dz * wide * 0.36, 0, dx * wide * 0.36]), place(1.02), add(place(0.74), [dz * wide * 0.36, 0, -dx * wide * 0.36]),
        size * 0.09, rim, times(rim, 1.08), 2, 0.4);
    }
    if (bloom && left === 0 && R() < 0.35) {
      const flower = lit(bloom, [0, 1, 0], sunlight, tip[1], 1.05);
      stroke(1.5, tip, raise(tip, size * 0.1), raise(tip, size * 0.24), size * 0.24, flower, times(flower, 1.12), 2, 0.3);
    }
    if (left <= 0) return;
    for (let i = 0, n = left > 2 ? 2 : R() < 0.55 ? 2 : 1; i < n; i++)
      /* the longer the chain, the more it bows outward and hangs */
      grow(place(between(0.78, 0.94)), slant + between(0.05, 0.62) * (i ? -0.6 : 1), bearing + between(-0.75, 0.75), size * between(0.86, 1.02), left - 1,
        Math.min(1.5, rank + 0.3));
  };
  for (let i = 0; i < boughs; i++) {
    const bearing = turn + (i * TAU) / boughs + between(-0.4, 0.4),
      slant = i === 0 ? between(0.05, 0.3) : between(0.5, 1.05),
      long = reach * between(0.5, 0.85),
      end = [fork[0] + Math.cos(bearing) * Math.sin(slant) * long, fork[1] + Math.cos(slant) * long + height * 0.05,
        fork[2] + Math.sin(bearing) * Math.sin(slant) * long],
      bark = lit(mix3(times(def.trunk, 0.8), leaf, 0.3), norm([Math.cos(bearing) * 0.5, 0.4, Math.sin(bearing) * 0.5]), sunlight, end[1]);
    stroke(HOLDS, along(0.94), add(toward(fork, end, 0.55), [Math.cos(bearing) * long * 0.08, -height * 0.015, Math.sin(bearing) * long * 0.08]), end,
      thick * between(0.42, 0.55), vary(bark, 0.12), vary(bark, 0.2), 1, 0.2);
    for (let k = 0; k < 4; k++)
      grow(toward(fork, end, lerp(0.3, 1, k / 3)), slant * between(0.5, 1.3) + (k - 1) * 0.25, bearing + (k % 2 ? 1 : -1) * between(0.3, 1.3), pad * between(0.9, 1.1),
        k === 3 ? 3 : 2, 0);
  }
}

/* A LAVA CACTUS: a clump of short fingers, close together, straight out of a crack in the bare rock; the young ends yellow,
   the old stems grey and nearly black */
export function fingers(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def, leaf} = plant,
    wide = height * def.w * 0.5,
    many = 15 + Math.floor(R() * 8),
    old = [0.2, 0.15, 0.1];
  for (let i = 0; i < many; i++) {
    const angle = i * 2.4 + between(-0.3, 0.3),
      share = Math.sqrt((i + 0.5) / many),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      tall = height * between(0.62, 1) * (1 - 0.45 * share * share),
      thick = height * between(0.13, 0.17),
      foot = [x + dx * wide * share * 0.8, y - height * 0.1, z + dz * wide * share * 0.8],
      top = [x + dx * wide * share * 1.15, y + tall, z + dz * wide * share * 1.15],
      facing = norm([dx * share, 0.4, dz * share]),
      colour = lit(vary(leaf, 0.18), facing, sunlight, y + tall),
      stem = lit(vary(old, 0.2), facing, sunlight, y);
    stroke(i < 7 ? 0 : 0.7, top, toward(foot, top, 0.5), foot, thick, colour, stem, 0, 0.2);
    stroke(1.5, raise(top, thick * 0.2), toward(foot, top, 0.9), toward(foot, top, 0.66), thick * 0.62, times(colour, 1.35), colour, 1, 0.5);
  }
}
