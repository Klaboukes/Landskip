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
    sunward = share => [SUNH[0] * width * share, 0, SUNH[2] * width * share];
  /* the trunk: one mark that is broad at the ground, and one as wide as its neck up to the fork */
  stroke(0, [x, y - trunk * 0.22, z], [x, y + trunk * 0.4, z], raise(fork, height * 0.02), width, vary(dark, 0.1),
    vary(dark, 0.2), 1, 0.15);
  stroke(0, [x, y + trunk * 0.1, z], toward([x, y, z], fork, 0.6), raise(fork, height * 0.03), width * 0.52, dark,
    vary(dark, 0.2), 0, 0.15);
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
