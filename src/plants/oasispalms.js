// THE PALMS OF AN OASIS, painted with the hand of trees.js. The date palm: a rough straight stem and on it a full ball of
// narrow grey-green feathers, the young ones upright, the old ones curving down past the stem; under them the dead ones
// hang as a skirt, in the season bunches of dates on orange stalks, and young shoots stand about its foot. The doum
// palm: its stem parts in two, and each arm once or twice again, and every end has a small round head of stiff fans.
import {TAU, lerp, times, mix3} from '../world/world.js';
import {lit, faces, HEART, SUNH, add, norm} from '../paint/paint.js';
import {stroke, wood, HOLDS} from './trees.js';

let R = Math.random;
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => times(colour, 1 + (R() - 0.5) * amount);
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];
const STRAW = [0.46, 0.37, 0.24],
  OLD = [0.33, 0.26, 0.18];

/* a feather: it leaves centre at pitch (up from level) and bearing, curves over, and carries its leaflets in two ranks that
   stand in a shallow V: the one toward the light, the other in its shade. ranks: how soon its parts are left out */
function feather(centre, bearing, pitch, long, bend, colour, sunlight, ranks) {
  const dx = Math.cos(bearing),
    dz = Math.sin(bearing),
    out = Math.cos(pitch) * long,
    up = Math.sin(pitch) * long,
    /* the more level it leaves, the further its tip has come down */
    end = [centre[0] + dx * out * 0.94, centre[1] + up - bend * long, centre[2] + dz * out * 0.94],
    middle = [centre[0] + dx * out * 0.52, centre[1] + up * 0.6 - bend * long * 0.14, centre[2] + dz * out * 0.52],
    sideX = -dz,
    sideZ = dx,
    facing = norm([dx * 0.45 + SUNH[0] * 0.25, 0.5 + pitch * 0.4, dz * 0.45 + SUNH[2] * 0.25]),
    tone = lit(vary(colour, 0.12), facing, sunlight, middle[1], between(0.94, 1.1)),
    shade = lit(times(colour, 0.72), norm([dx * 0.3 - SUNH[0] * 0.4, 0.15, dz * 0.3 - SUNH[2] * 0.4]), sunlight * 0.8, middle[1], 0.95),
    wide = long * 0.066,
    /* which of its two ranks the sun is on */
    sunny = sideX * SUNH[0] + sideZ * SUNH[2] > 0 ? 1 : -1,
    aside = (p, off, drop) => [p[0] + sideX * off, p[1] - drop, p[2] + sideZ * off];
  stroke(ranks[0], centre, aside(middle, sunny * wide * 0.3, 0), end, wide * 1.25, tone, vary(times(tone, 1.14), 0.1), 1, 0.5, 0.45);
  stroke(ranks[1], toward(centre, middle, 0.2), aside(middle, -sunny * wide * 0.7, wide * 0.7), aside(end, -sunny * wide * 0.3, wide * 0.5),
    wide * 1.05, shade, times(shade, 1.15), 1, 0.6, 0.4);
  /* the comb of its outer half: leaflets that point forward and hang */
  for (let k = 0; k < 7; k++) {
    const t = 0.3 + k * 0.1 + between(-0.03, 0.03),
      rest = 1 - t,
      at = [0, 1, 2].map(i => centre[i] * rest * rest + (2 * middle[i] - 0.5 * (centre[i] + end[i])) * 2 * rest * t + end[i] * t * t),
      side = k % 2 ? 1 : -1,
      reach = long * lerp(0.17, 0.1, t),
      tip = [at[0] + dx * reach * 0.6 + sideX * side * reach * 0.75, at[1] - reach * between(0.35, 0.75),
        at[2] + dz * reach * 0.6 + sideZ * side * reach * 0.75],
      own = side === sunny ? tone : shade;
    stroke(ranks[2] + (k % 3) * 0.35, at, raise(toward(at, tip, 0.5), reach * 0.1), tip, reach * 0.24, own, times(own, 1.14), 1, 0.5, 0.45);
  }
}

/* A DATE PALM. plant.bloom: the colour of its dates, in the season they hang there */
export function datepalm(dice, x, y, z, height, plant, sunlight, density) {
  R = dice;
  const {def} = plant,
    leaves = Array.isArray(plant.leaf[0]) ? plant.leaf : [plant.leaf],
    leaf = leaves[Math.floor(R() * leaves.length)],
    stems = R() < 0.72 ? 1 : 2 + Math.floor(R() * 1.6),
    start = R() * TAU,
    tended = R() < 0.35;
  for (let s = 0; s < stems; s++) {
    const angle = start + s * 2.3,
      tall = height * (s ? between(0.5, 0.86) : 1) * 0.86,
      lean = tall * (stems > 1 ? between(0.1, 0.22) : between(0.01, 0.11)),
      foot = [x + Math.cos(angle) * (stems > 1 ? 0.35 : 0), y, z + Math.sin(angle) * (stems > 1 ? 0.35 : 0)],
      top = [foot[0] + Math.cos(angle) * lean, y + tall, foot[2] + Math.sin(angle) * lean],
      middle = [lerp(foot[0], top[0], 0.62), y + tall * 0.5, lerp(foot[2], top[2], 0.62)],
      thick = 0.36 + height * 0.012,
      sunward = share => [SUNH[0] * thick * share, 0, SUNH[2] * thick * share];
    wood(0, raise(foot, -0.4), middle, raise(top, 0.15), thick, def.trunk, sunlight, null, 0);
    /* the foot stands in a boss of roots */
    wood(1, raise(foot, -0.3), raise(foot, 0.35), raise(foot, 1), thick * 1.45, def.trunk, sunlight, null, 0);
    /* the stubs of the fronds it had, all the way up, in steps */
    for (let i = 0; i < 9; i++) {
      const t = (i + between(0.2, 0.8)) / 9,
        rest = 1 - t,
        at = [0, 1, 2].map(k => foot[k] * rest * rest + (2 * middle[k] - 0.5 * (foot[k] + top[k])) * 2 * rest * t + top[k] * t * t),
        off = between(-0.3, 0.3),
        point = add(at, [SUNH[0] * thick * 0.42 - SUNH[2] * thick * off, 0, SUNH[2] * thick * 0.42 + SUNH[0] * thick * off]),
        tone = lit(times(def.trunk, i % 2 ? 1.5 : 0.7), [SUNH[0] * 0.8, 0.35, SUNH[2] * 0.8], sunlight, at[1]);
      stroke(2 + (i % 3) * 0.5, raise(point, -thick * 0.35), add(point, sunward(0.08)), raise(add(point, sunward(0.16)),
        thick * 0.4), thick * 0.42, tone,
        times(tone, 1.15), 1, 0.5);
    }
    head(top, height * def.w * (s ? 0.8 : 1) * between(0.92, 1.08), leaf, sunlight * (1 - 0.25 * density), tended, plant.bloom);
  }
  /* its young shoots */
  if (!tended && R() < 0.6) {
    const from = R() * TAU,
      count = 5 + Math.floor(R() * 5);
    for (let i = 0; i < count; i++) {
      const angle = from + i * 2.4;
      feather([x + Math.cos(angle) * 0.4, y + 0.1, z + Math.sin(angle) * 0.4], angle, between(0.75, 1.3), between(1.2,
        2.6), between(0.18, 0.4),
        times(leaf, 1.1), sunlight, [1, 1.6, 2.4]);
    }
  }
}
function head(centre, long, leaf, sunlight, tended, dates) {
  const start = R() * TAU,
    count = 30,
    dark = faces(lit(times(leaf, 0.55), [-SUNH[0] * 0.5, 0.05, -SUNH[2] * 0.5], sunlight * 0.5, centre[1], 0.9), HEART, sunlight * 0.5);
  /* the dark within, where the feathers cross */
  stroke(0.3, raise(centre, -long * 0.22), centre, raise(centre, long * 0.24), long * 0.42, dark, times(dark, 1.15), 2, 0.4);
  /* the skirt: dead feathers against the stem */
  const dead = tended ? 3 : 9;
  for (let i = 0; i < dead; i++) {
    const angle = start + i * 2.4,
      length = long * between(0.5, 0.8),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      tone = lit(mix3(STRAW, OLD, R()), norm([dx, 0.15, dz]), sunlight * 0.85, centre[1] - length * 0.5, between(0.85, 1.05));
    stroke(i < 3 ? 0.6 : i < 6 ? 1.4 : 2.4, raise(centre, -long * 0.02), [centre[0] + dx * length * 0.2,
      centre[1] - length * 0.42, centre[2] + dz * length * 0.2],
      [centre[0] + dx * length * between(0.16, 0.42), centre[1] - length, centre[2] + dz * length * between(0.16,
        0.42)], length * 0.12, tone, times(tone, 1.14), 1, 0.6, 0.2);
  }
  for (let i = 0; i < count; i++) {
    /* from the oldest, low and outside, to the youngest, that stand up in the middle */
    const age = ((i * 11) % count) / count,
      pitch = lerp(1.42, -0.5, Math.pow(age, 0.82)) + between(-0.08, 0.08);
    feather(centre, start + i * 2.4 + between(-0.12, 0.12), pitch, long * between(0.9, 1.08) * (age < 0.12 ? 0.8 : 1),
      lerp(0.1, 0.42, Math.sin(Math.min(age * 1.5, 1) * Math.PI * 0.5)),
      times(leaf, lerp(1.12, 0.84, age)), sunlight * (1 - 0.35 * age), [i < 14 ? 0 : i < 22 ? HOLDS : 1, i < 16 ? 1 : 1.8, 2.2]);
  }
  if (!dates) return;
  /* the dates: bunches that hang on long flat stalks between the lowest feathers */
  const bunches = 4 + Math.floor(R() * 3);
  for (let i = 0; i < bunches; i++) {
    const angle = start + 0.7 + (i / bunches) * TAU + between(-0.2, 0.2),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      out = long * between(0.2, 0.28),
      bend = [centre[0] + dx * out, centre[1] - long * 0.02, centre[2] + dz * out],
      hang = [centre[0] + dx * out * 1.35, centre[1] - long * 0.24, centre[2] + dz * out * 1.35],
      own = norm([dx * 0.8 + SUNH[0] * 0.4, 0.25, dz * 0.8 + SUNH[2] * 0.4]),
      stalk = lit(mix3(dates, [0.95, 0.6, 0.12], 0.6), own, sunlight, centre[1]),
      fruit = lit(vary(dates, 0.2), own, sunlight, hang[1], 1.05),
      deep = lit(times(dates, 0.55), own, sunlight * 0.7, hang[1]);
    stroke(1, centre, bend, hang, long * 0.026, stalk, times(stalk, 1.1), 1, 0.3);
    stroke(HOLDS, raise(hang, long * 0.06), raise(hang, -long * 0.09), raise(hang, -long * 0.25), long * 0.15, deep, fruit, 2, 0.35);
    for (let k = 0; k < 4; k++) {
      const swing = [(R() - 0.5) * long * 0.1 + dx * long * 0.03, 0, (R() - 0.5) * long * 0.1 + dz * long * 0.03];
      stroke(1.6 + k * 0.4, raise(hang, long * 0.04), add(raise(hang, -long * 0.09), swing), add(raise(hang,
        -long * between(0.2, 0.3)), times(swing, 1.2)), long * 0.045,
        fruit, times(fruit, 1.16), 2, 0.5);
    }
  }
}

/* A DOUM PALM */
export function doum(dice, x, y, z, height, plant, sunlight, density) {
  R = dice;
  const {def} = plant,
    leaves = Array.isArray(plant.leaf[0]) ? plant.leaf : [plant.leaf],
    leaf = leaves[Math.floor(R() * leaves.length)],
    heads = [],
    thick = 0.2 + height * 0.022,
    levels = height > 7.5 && R() < 0.75 ? 3 : 2;
  const arm = (from, bearing, slant, length, wide, left) => {
    const out = Math.sin(slant) * length,
      end = [from[0] + Math.cos(bearing) * out, from[1] + Math.cos(slant) * length, from[2] + Math.sin(bearing) * out],
      bend = [from[0] + Math.cos(bearing) * out * 0.66, from[1] + Math.cos(slant) * length * 0.42,
        from[2] + Math.sin(bearing) * out * 0.66];
    wood(left > 1 ? 0 : HOLDS, toward(from, bend, -0.08), bend, raise(end, wide * 0.3), wide, def.trunk, sunlight, null, 0);
    if (left <= 0) return heads.push(end);
    const turn = bearing + Math.PI / 2 + between(-0.5, 0.5);
    for (const side of [0, Math.PI]) {
      const spread = between(0.4, 0.58),
        ax = Math.sin(slant) * Math.cos(bearing) * 0.7 + Math.cos(turn + side) * spread,
        az = Math.sin(slant) * Math.sin(bearing) * 0.7 + Math.sin(turn + side) * spread;
      arm(end, Math.atan2(az, ax), Math.min(Math.atan2(Math.hypot(ax, az), Math.cos(slant)), 0.9), length * between(0.6,
        0.8), wide * 0.76, left - 1);
    }
  };
  arm([x, y - 0.3, z], R() * TAU, between(0.02, 0.12), height * (levels > 2 ? 0.34 : 0.42), thick, levels - (R() < 0.2 ? 1 : 0));
  const long = height * def.w * 0.42;
  for (const centre of heads) {
    const start = R() * TAU,
      count = heads.length > 5 ? 9 : 12,
      dark = faces(lit(times(leaf, 0.6), [-SUNH[0] * 0.5, 0.05, -SUNH[2] * 0.5], sunlight * 0.5, centre[1], 0.9), HEART, sunlight * 0.5);
    stroke(0.3, raise(centre, -long * 0.14), centre, raise(centre, long * 0.3), long * 0.55, dark, times(dark, 1.15), 2, 0.4);
    for (let i = 0; i < 3; i++) {
      const angle = start + i * 2.1,
        tone = lit(OLD, [Math.cos(angle), 0.1, Math.sin(angle)], sunlight * 0.8, centre[1]);
      stroke(1.4, centre, add(centre, [Math.cos(angle) * long * 0.22, -long * 0.3, Math.sin(angle) * long * 0.22]),
        add(centre, [Math.cos(angle) * long * 0.2, -long * 0.8, Math.sin(angle) * long * 0.2]),
        long * 0.22, tone, times(tone, 1.15), 1, 0.6);
    }
    for (let i = 0; i < count; i++) {
      const age = i / count,
        angle = start + i * 2.4,
        pitch = lerp(1.35, -0.45, age),
        dx = Math.cos(angle) * Math.cos(pitch),
        dy = Math.sin(pitch),
        dz = Math.sin(angle) * Math.cos(pitch),
        base = [centre[0] + dx * long * 0.42, centre[1] + dy * long * 0.42, centre[2] + dz * long * 0.42],
        tone = lit(vary(leaf, 0.14), norm([dx + SUNH[0] * 0.3, dy + 0.5, dz + SUNH[2] * 0.3]),
          sunlight * (1 - 0.35 * age), base[1], between(0.95, 1.12)),
        shade = lit(times(leaf, 0.7), norm([dx, dy * 0.3, dz]), sunlight * 0.7, base[1]);
      stroke(1.4, centre, toward(centre, base, 0.5), base, 0.05, shade, tone, 1, 0.3);
      /* the fan: five blades like the fingers of an open hand, stiff, their tips hardly bent */
      const sideX = -Math.sin(angle),
        sideZ = Math.cos(angle);
      for (let k = 0; k < 5; k++) {
        const spread = lerp(-1.15, 1.15, k / 4) + between(-0.08, 0.08),
          c = Math.cos(spread),
          s = Math.sin(spread),
          reach = long * between(0.6, 0.74) * (1 - 0.12 * Math.abs(spread)),
          tip = [base[0] + (dx * c + sideX * s) * reach,
            base[1] + dy * c * reach - reach * 0.1 * (1 + Math.abs(spread)), base[2] + (dz * c + sideZ * s) * reach];
        stroke(k === 2 ? 0 : k % 2 ? 1 : 1.8, base, raise(toward(base, tip, 0.5), reach * 0.06), tip, reach * 0.27,
          k % 2 ? shade : tone, vary(times(k % 2 ? shade : tone, 1.14), 0.1), 1, 0.4, 0.4);
      }
    }
  }
}
