// The plants that make New Zealand (world/aotearoa.js), which stand on no frame of the others: the tree fern, an
// umbrella of long arching fronds on a slim dark trunk; the nikau, a palm like a feather duster; the cabbage tree, that
// forks and carries a round head of swords on every arm; and flax, a fan of blades taller than a person with its dark
// flower stalks over it. Painted with the hand of trees.js: stroke(rank, start, middle, end, width, colour, second
// colour, shape, dryness, light through). shrubs.js has them among its palms.
import {TAU, lerp, times, mix3} from '../world/world.js';
import {lit, faces, SUNH, add, norm, HEART} from '../paint/paint.js';
import {stroke, wood, rooted, lighter, HOLDS} from './trees.js';

let R = Math.random;
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => times(colour, 1 + (R() - 0.5) * amount);
const oneOf = colours => (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours);
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];
/* a place on the stroke that runs from start through middle to end, and which way it goes there */
const along = (start, middle, end, t) => {
  const rest = 1 - t;
  return [0, 1, 2].map(
    i => start[i] * rest * rest + (2 * middle[i] - 0.5 * (start[i] + end[i])) * 2 * rest * t + end[i] * t * t
  );
};
const DEAD = [0.27, 0.17, 0.09];

/* A TREE FERN. sort, by its latin name: how many fronds, how steeply they leave the head (rise, radians) and how far the
   tip comes down (fall, of the length of the frond), how broad a frond is, how thick the trunk (of its height), and how
   long the dead fronds hang under the head as a skirt (of the height; 0: they drop off) */
const FERNS = {
  'Cyathea medullaris': {fronds: 16, rise: 0.78, fall: 0.66, broad: 0.46, thick: 0.03, skirt: 0},
  'Cyathea dealbata': {fronds: 15, rise: 0.55, fall: 0.5, broad: 0.46, thick: 0.034, skirt: 0},
  'Dicksonia squarrosa': {fronds: 13, rise: 0.7, fall: 0.5, broad: 0.42, thick: 0.034, skirt: 0.3}
};
/* the leaflets on each side of a frond: how far out they stand, how long they are there (of its half breadth) */
const LEAFLETS = [[0.16, 0.55], [0.28, 0.85], [0.4, 1], [0.51, 1], [0.62, 0.88], [0.73, 0.7], [0.84, 0.48]];
function treefern(x, y, z, height, plant, sunlight, density) {
  const {def} = plant,
    sort = FERNS[def.latin] || FERNS['Cyathea medullaris'],
    leaf = oneOf(plant.leaf),
    turn = R() * TAU,
    lean = height * between(0.01, 0.07),
    width = 0.09 + height * sort.thick,
    head = [x + Math.cos(turn) * lean, y + height * 0.84, z + Math.sin(turn) * lean],
    knee = [x + Math.cos(turn) * lean * 0.75, y + height * 0.42, z + Math.sin(turn) * lean * 0.75],
    reach = height * def.w,
    light = sunlight * (1 - 0.25 * density);
  wood(0, rooted([x, y - 0.2, z], head), knee, head, width, def.trunk, sunlight, null, 0);
  /* its foot is a cone of matted roots */
  const root = lit(times(def.trunk, 0.9), [SUNH[0] * 0.4, 0.3, SUNH[2] * 0.4], sunlight, y + 0.5);
  stroke(0.6, [x, y - height * 0.09, z], [x, y + height * 0.05, z], toward([x, y, z], knee, 0.62), width * 1.9, root,
    vary(root, 0.2), 1, 0.4);
  /* the scars of fallen fronds, near by */
  const scar = lit(times(def.trunk, 2.1), [SUNH[0] * 0.8, 0.3, SUNH[2] * 0.8], sunlight, y + height * 0.5);
  for (let i = 0; i < 5; i++) {
    const at = add(along([x, y, z], knee, head, between(0.35, 0.95)), [
      SUNH[0] * width * 0.3 - SUNH[2] * width * between(-0.2, 0.2), 0,
        SUNH[2] * width * 0.3 + SUNH[0] * width * between(-0.2, 0.2)
    ]);
    stroke(3, raise(at, -width * 0.2), at, raise(at, width * 0.2), width * 0.24, scar, times(scar, 0.8), 2, 0.4);
  }
  /* a skirt: last years' fronds, dead and brown, against the trunk */
  if (sort.skirt)
    for (let i = 0; i < 12; i++) {
      const angle = turn + i * 2.4,
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        long = height * sort.skirt * between(0.75, 1.2),
        brown = lit(vary(DEAD, 0.3), norm([dx * 0.7, 0.25, dz * 0.7]), light * 0.85, head[1] - long * 0.5);
      stroke(
        i < 4 ? 0.5 : 1, raise(head, -height * 0.01), [head[0] + dx * long * 0.24, head[1] - long * 0.3,
          head[2] + dz * long * 0.24],
        [head[0] + dx * long * 0.17, head[1] - long, head[2] + dz * long * 0.17], long * 0.13, brown,
          vary(times(brown, 1.2), 0.15),
        1, 0.6
      );
    }
  /* the dark where the stalks leave the head */
  const heart = faces(lit(leaf, [-SUNH[0] * 0.5, 0.1, -SUNH[2] * 0.5], light * 0.5, head[1], 0.7), HEART, light * 0.5);
  stroke(0.5, raise(head, -reach * 0.07), head, raise(head, reach * 0.1), reach * 0.17, heart, times(heart, 1.15), 2,
    0.35);
  const count = Math.round(sort.fronds * between(0.9, 1.12));
  for (let i = 0; i < count; i++) {
    const age = (i + between(0.1, 0.9)) / count,
      angle = turn + i * 2.4 + between(-0.16, 0.16),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      long = reach * between(0.88, 1.08) * (age < 0.12 ? 0.75 : 1),
      /* the young stand up in the middle; the old ones lie out level and hang over */
      rise = lerp(sort.rise + 0.35, sort.rise - 0.62, age),
      fall = sort.fall * lerp(0.75, 1.1, age),
      middle = [head[0] + dx * long * 0.5 * Math.cos(rise * 0.8), head[1] + long * 0.5 * Math.sin(rise),
        head[2] + dz * long * 0.5 * Math.cos(rise * 0.8)],
      out = long * lerp(0.82, 0.92, age),
      end = [head[0] + dx * out, middle[1] + long * (0.36 * Math.sin(rise) - fall * 0.62), head[2] + dz * out],
      dim = light * (1 - 0.3 * age),
      up = norm([dx * 0.35, 0.9, dz * 0.35]),
      colour = lit(vary(leaf, 0.12), up, dim, middle[1], 1 - 0.12 * age),
      /* under its leaflets lies the underside, a hand lower: that is what one sees from below, silver on a silver fern
         */
      shaded = lit(def.under || leaf, norm([dx * 0.4, 0.35, dz * 0.4]), dim * 0.6, middle[1], def.under ? 0.9 : 0.78),
      below = p => raise(p, -long * 0.035),
      half = long * sort.broad * 0.5,
      stalk = lit(times(def.trunk, 1.4), up, dim, middle[1]);
    stroke(0.5, below(along(head, middle, end, 0.1)), below(middle), below(end), half * 0.8, shaded,
      vary(times(shaded, 1.2), 0.1), 2, 0.4, 0.45);
    stroke(age < 0.4 ? 1 : 2, head, middle, end, 0.02 + long * 0.013, stalk, colour, 1, 0.3);
    /* the leaflets on both sides of it, longest before the middle: each a feather that points outward and hangs a
       little */
    for (const [n, [t, size]] of LEAFLETS.entries())
      for (const side of [-1, 1]) {
        const at = along(head, middle, end, t + side * 0.015),
          next = along(head, middle, end, t + 0.05),
          onward = norm([next[0] - at[0], next[1] - at[1], next[2] - at[2]]),
          length = half * size * between(0.9, 1.12),
          way = [onward[0] * 0.55 - dz * side * 0.84, onward[1] * 0.55, onward[2] * 0.55 + dx * side * 0.84],
          tip = [at[0] + way[0] * length, at[1] + way[1] * length - length * 0.26, at[2] + way[2] * length],
          own = lit(vary(leaf, 0.16), norm([dx * 0.25 - dz * side * 0.35 + SUNH[0] * 0.2, 0.85,
            dz * 0.25 + dx * side * 0.35 + SUNH[2] * 0.2]), dim, at[1],
            between(0.98, 1.16));
        stroke(
          (n + (side > 0 ? 1 : 0)) % 3 === 0 ? 0.6 : n % 2 ? 1 : 2, at,
          [at[0] + way[0] * length * 0.5, at[1] + way[1] * length * 0.5 - length * 0.04, at[2] + way[2] * length * 0.5],
            tip,
          long * 0.066, own, vary(times(own, 1.14), 0.1), 1, 0.4, 0.5
        );
      }
  }
  /* a young frond that has not unrolled yet, near by */
  for (let i = 0; i < 2; i++) {
    const angle = turn + 1 + i * 2.9,
      long = reach * between(0.22, 0.34),
      tip = [head[0] + Math.cos(angle) * long * 0.3, head[1] + long, head[2] + Math.sin(angle) * long * 0.3],
      brown = lit([0.24, 0.17, 0.07], [Math.cos(angle) * 0.4, 0.7, Math.sin(angle) * 0.4], light, tip[1]);
    stroke(2, head, add(toward(head, tip, 0.5), [0, long * 0.06, 0]), tip, 0.03 + long * 0.05, brown, times(brown, 1.2),
      1, 0.3);
    stroke(3, raise(tip, -long * 0.09), add(tip, [Math.cos(angle) * long * 0.07, 0, Math.sin(angle) * long * 0.07]),
      raise(tip, long * 0.05),
      long * 0.13, brown, times(brown, 1.3), 2, 0.3);
  }
}

/* A NIKAU: a straight ringed stem, a smooth green bulge where the sheaths of its fronds close round it, and the fronds
   standing up from that, stiff, as from a feather duster; under the bulge its flowers or its red fruit */
function nikau(x, y, z, height, plant, sunlight, density) {
  const {def} = plant,
    leaf = oneOf(plant.leaf),
    turn = R() * TAU,
    lean = height * between(0, 0.03),
    width = 0.12 + height * 0.022,
    neck = [x + Math.cos(turn) * lean, y + height * 0.62, z + Math.sin(turn) * lean],
    crown = raise(neck, height * 0.11),
    reach = height * def.w,
    light = sunlight * (1 - 0.25 * density);
  wood(0, rooted([x, y - 0.2, z], neck), toward([x, y, z], neck, 0.5), neck, width, def.trunk, sunlight, null, 0);
  /* its rings, near by */
  const ring = lit(times(def.trunk, 0.55), [SUNH[0] * 0.7, 0.2, SUNH[2] * 0.7], sunlight, y + height * 0.4);
  for (let i = 0; i < 9; i++) {
    const at = toward([x, y, z], neck, 0.16 + i * 0.09);
    stroke(3, add(at, [-SUNH[2] * width * 0.4, 0, SUNH[0] * width * 0.4]), raise(at, -width * 0.1),
      add(at, [SUNH[2] * width * 0.4, 0, -SUNH[0] * width * 0.4]), width * 0.12, ring, ring, 1, 0.4);
  }
  for (let i = 0; i < 3; i++) {
    const angle = turn + i * 2.1,
      long = height * 0.07,
      fruit = lit(i ? [0.62, 0.42, 0.5] : [0.6, 0.09, 0.04], [Math.cos(angle) * 0.6, 0.3, Math.sin(angle) * 0.6], light,
        neck[1]);
    stroke(2, neck, add(neck, [Math.cos(angle) * long * 0.8, long * 0.1, Math.sin(angle) * long * 0.8]),
      add(neck, [Math.cos(angle) * long, -long * 0.7, Math.sin(angle) * long]), long * 0.5, fruit, times(fruit, 1.2), 2,
        0.5);
  }
  const sheath = mix3(leaf, [0.3, 0.42, 0.14], 0.6),
    dark = lit(sheath, [-SUNH[0], 0.2, -SUNH[2]], light, neck[1]),
    bright = lit(sheath, [SUNH[0] * 0.8, 0.4, SUNH[2] * 0.8], light, neck[1], 1.05),
    sunward = [SUNH[0] * width * 0.3, 0, SUNH[2] * width * 0.3];
  stroke(0, raise(neck, -height * 0.025), toward(neck, crown, 0.4), raise(crown, height * 0.03), width * 1.75, dark,
    times(dark, 1.15), 2, 0.2);
  stroke(1, add(neck, sunward), add(toward(neck, crown, 0.4), sunward), crown, width * 0.7, bright, times(bright, 1.1),
    2, 0.35);
  const count = 11 + Math.floor(R() * 3);
  for (let i = 0; i < count; i++) {
    const age = (i + between(0.1, 0.9)) / count,
      angle = turn + i * 2.4 + between(-0.15, 0.15),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      long = reach * between(0.92, 1.1),
      rise = lerp(1.42, 0.72, age),
      way = [dx * Math.cos(rise), Math.sin(rise), dz * Math.cos(rise)],
      start = raise(toward(neck, crown, 0.75), 0),
      middle = add(start, times(way, long * 0.5)),
      end = [start[0] + way[0] * long + dx * long * 0.09, start[1] + way[1] * long * 0.95,
        start[2] + way[2] * long + dz * long * 0.09],
      dim = light * (1 - 0.25 * age),
      colour = lit(vary(leaf, 0.12), norm([dx * 0.6, 0.6, dz * 0.6]), dim, middle[1], between(0.95, 1.12)),
      shaded = lit(leaf, norm([-dx * 0.3, 0.3, -dz * 0.3]), dim * 0.6, middle[1], 0.82);
    stroke(0.5, start, middle, end, long * 0.13, shaded, colour, 2, 0.4, 0.45);
    /* its leaflets stand out on both sides, long and narrow, and point toward the tip */
    for (let k = 0; k < 8; k++) {
      const t = 0.24 + k * 0.095,
        side = k % 2 ? 1 : -1,
        at = along(start, middle, end, t),
        length = long * between(0.24, 0.3) * (1.2 - t * 0.65),
        aside = [way[0] * 0.75 - dz * side * 0.62, way[1] * 0.75 - 0.05, way[2] * 0.75 + dx * side * 0.62],
        own = vary(k % 3 ? colour : lighter(colour), 0.14);
      stroke(k < 4 ? 1 : 2, at, add(at, times(aside, length * 0.5)),
        raise(add(at, times(aside, length)), -length * 0.1), length * 0.2, own,
        times(own, 1.12), 1, 0.4, 0.5);
    }
  }
}

/* A CABBAGE TREE: a pale corky trunk that forks and forks again, and on every arm a round head of narrow leaves that
   stand out to all sides; the lowest are dead and hang. In spring plumes of small white flowers stand out of the heads
   */
function cabbagetree(x, y, z, height, plant, sunlight, density) {
  const {def} = plant,
    leaf = oneOf(plant.leaf),
    light = sunlight * (1 - 0.2 * density),
    width = 0.1 + height * 0.032,
    turn = R() * TAU,
    lean = height * between(0, 0.05),
    fork = [x + Math.cos(turn) * lean, y + height * between(0.42, 0.55), z + Math.sin(turn) * lean],
    tips = [];
  wood(0, rooted([x, y - 0.2, z], fork), toward([x, y, z], fork, 0.5), raise(fork, width * 0.3), width, def.trunk,
    sunlight, null, 0);
  const limb = (from, bearing, slant, length, thick, left) => {
    const out = Math.sin(slant) * length,
      end = [from[0] + Math.cos(bearing) * out, from[1] + Math.cos(slant) * length, from[2] + Math.sin(bearing) * out],
      middle = [from[0] + Math.cos(bearing) * out * 0.64, from[1] + Math.cos(slant) * length * 0.42,
        from[2] + Math.sin(bearing) * out * 0.64];
    wood(HOLDS, toward(from, middle, -0.15), middle, end, thick, def.trunk, sunlight, null, 0);
    if (!left) return tips.push(end);
    const twist = R() * TAU;
    for (const side of [0, Math.PI]) limb(end, twist + side, between(0.5, 0.75), length * between(0.7, 0.95),
      thick * 0.75, 0);
  };
  const arms = height > 5.5 ? 3 : 2;
  for (let i = 0; i < arms; i++)
    limb(fork, turn + (i * TAU) / arms + between(-0.4, 0.4), between(0.42, 0.72), height * between(0.17, 0.25),
      width * 0.72, height > 7 && R() < 0.7 ? 1 : 0);
  for (const tip of tips) {
    const reach = height * def.w * between(0.85, 1.12),
      heart = faces(lit(leaf, [-SUNH[0] * 0.5, 0.1, -SUNH[2] * 0.5], light * 0.6, tip[1], 0.95), HEART, light * 0.6),
      start = R() * TAU;
    stroke(0.5, raise(tip, -reach * 0.34), tip, raise(tip, reach * 0.42), reach * 0.5, heart, times(heart, 1.2), 2,
      0.5);
    for (let i = 0; i < 3; i++) {
      const angle = start + i * 2.1,
        brown = lit(vary([0.42, 0.33, 0.19], 0.2), [Math.cos(angle) * 0.6, 0.2, Math.sin(angle) * 0.6], light * 0.8,
          tip[1]);
      stroke(1, tip, add(tip, [Math.cos(angle) * reach * 0.3, -reach * 0.35, Math.sin(angle) * reach * 0.3]),
        add(tip, [Math.cos(angle) * reach * 0.34, -reach * 0.95, Math.sin(angle) * reach * 0.34]), reach * 0.16, brown,
          times(brown, 1.15), 1, 0.5);
    }
    for (let i = 0; i < 30; i++) {
      /* spread evenly over the ball, but for its underside */
      const upward = lerp(0.98, -0.6, (i + 0.5) / 30),
        angle = start + i * 2.4,
        flat = Math.sqrt(1 - upward * upward),
        way = [Math.cos(angle) * flat, upward, Math.sin(angle) * flat],
        length = reach * between(0.88, 1.1),
        colour = lit(vary(leaf, 0.16), norm([way[0] + SUNH[0] * 0.3, way[1] * 0.8 + 0.45, way[2] + SUNH[2] * 0.3]),
          light * (0.8 + 0.2 * upward), tip[1],
          between(0.95, 1.14));
      stroke(i % 3 ? 1 : 0.6, tip, add(tip, times(way, length * 0.5)),
        raise(add(tip, times(way, length)), -length * (0.1 + 0.2 * flat)), length * 0.105, colour,
        times(colour, 1.15), 1, 0.35, 0.45);
    }
    if (plant.bloom && R() < 0.75) {
      const angle = start,
        white = lit(plant.bloom, [SUNH[0] * 0.4, 0.8, SUNH[2] * 0.4], light, tip[1] + reach);
      for (let k = 0; k < 8; k++) {
        const top = add(tip, [Math.cos(angle + k * 2.4) * reach * 0.75, reach * between(0.6, 1.15),
          Math.sin(angle + k * 2.4) * reach * 0.75]);
        stroke(k < 4 ? 0.7 : 1, raise(tip, reach * 0.3), toward(raise(tip, reach * 0.55), top, 0.5), top, reach * 0.13,
          vary(white, 0.08),
          vary(white, 0.08), 2, 0.6, 0.3);
      }
    }
  }
}

/* FLAX: blades like swords that rise from one foot in fans, the outer ones bent over at the tip; over them, where it
   flowers, bare dark stalks with rows of dull red flowers that stand up from short arms */
function flax(x, y, z, height, plant, sunlight, density) {
  const {def} = plant,
    leaf = oneOf(plant.leaf),
    light = sunlight * (1 - 0.2 * density),
    turn = R() * TAU,
    count = 19,
    heart = faces(lit(leaf, [-SUNH[0] * 0.5, 0.2, -SUNH[2] * 0.5], light * 0.5, y + height * 0.3, 0.62), HEART,
      light * 0.5);
  stroke(0, [x, y - height * 0.06, z], [x, y + height * 0.2, z], [x, y + height * 0.46, z], height * 0.24, heart,
    times(heart, 1.3), 1, 0.4);
  for (let i = 0; i < count; i++) {
    const share = Math.sqrt((i + 0.5) / count),
      angle = turn + i * 2.4 + between(-0.2, 0.2),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      out = height * def.w * share * between(0.8, 1.1),
      tall = height * lerp(1, 0.62, share * share) * between(0.86, 1.08),
      bent = share > 0.55 && R() < 0.5 ? height * between(0.14, 0.3) : 0,
      foot = [x + dx * height * 0.08 * share, y - 0.06, z + dz * height * 0.08 * share],
      end = [x + dx * (out + bent * 0.35), y + tall - bent, z + dz * (out + bent * 0.35)],
      middle = [x + dx * out * 0.42, y + tall * (bent ? 0.66 : 0.55), z + dz * out * 0.42],
      facing = norm([dx * 0.6 + SUNH[0] * 0.4, 0.45, dz * 0.6 + SUNH[2] * 0.4]),
      colour = lit(vary(leaf, 0.18), facing, light, middle[1], between(0.9, 1.14));
    stroke(i % 3 ? (i % 3 === 1 ? 0.5 : 1) : 0.4, foot, middle, end, 0.035 + height * 0.045, colour,
      times(lighter(colour), 1.08), 1, 0.3, 0.4);
  }
  if (!plant.bloom) return;
  for (let i = 0, stalks = 1 + Math.floor(R() * 3); i < stalks; i++) {
    const angle = turn + i * 2.2,
      top = [x + Math.cos(angle) * height * 0.28, y + height * between(1.3, 1.6), z + Math.sin(angle) * height * 0.28],
      middle = [x + Math.cos(angle) * height * 0.1, y + height * 0.75, z + Math.sin(angle) * height * 0.1],
      stem = lit([0.13, 0.07, 0.06], [SUNH[0] * 0.7, 0.4, SUNH[2] * 0.7], light, top[1]),
      red = lit(plant.bloom, [SUNH[0] * 0.5, 0.7, SUNH[2] * 0.5], light, top[1]);
    stroke(0.5, [x, y, z], middle, top, 0.03 + height * 0.013, stem, times(stem, 1.2), 0, 0.2);
    for (let k = 0; k < 7; k++) {
      const at = along([x, y, z], middle, top, 0.66 + k * 0.05),
        side = k % 2 ? 1 : -1,
        arm = add(at, [Math.cos(angle + 1.5) * side * height * 0.075, height * 0.035,
          Math.sin(angle + 1.5) * side * height * 0.075]);
      stroke(k % 2 ? 0.7 : 1, at, arm, raise(arm, height * between(0.05, 0.085)), 0.02 + height * 0.024, stem, red, 1,
        0.3);
    }
  }
}

const PAINTERS = {treefern, nikau, cabbagetree, flax};
/* which of these a kind is, or null */
const SORT = {Cyathea: 'treefern', Dicksonia: 'treefern', Rhopalostylis: 'nikau', 'Cordyline australis': 'cabbagetree',
  Phormium: 'flax'};
export const ownPalm = def => SORT[def.latin] || SORT[def.latin.split(' ')[0]] || null;
export function paintOwn(kind, dice, x, y, z, height, plant, sunlight, density) {
  R = dice;
  PAINTERS[kind](x, y, z, height, plant, sunlight, density);
}
