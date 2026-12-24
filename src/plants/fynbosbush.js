// THE GREAT FLOWERS OF THE CAPE: the proteas and their kin (world/fynbos.js). They are not built as other shrubs are.
// From one foot rise stiff, upright shoots, each clothed in leaves that point up, and each bears its flower at the
// very end: so what one sees is a round of candles, not a dome of leaf, and the flowers stand on it as cups on a
// table. How each kind is built is in SORTS, by its latin name; a head is a few strokes that follow it:
//   rosette  a king protea: pointed bracts, pink, laid open round a pale dome
//   cup      a sugarbush: bracts that stand up close as a goblet, paler at the rim
//   pins     a pincushion: a globe of stiff styles, orange, that all stand off from its middle
//   cone     a yellowbush: the last leaves of the shoot, yellow, open round a small cone
//   tuft     a pagoda bush: the upper shoot red, leaf over leaf
//   balls    an everlasting or a daisy bush: a flat spray of small heads
// And the SILVER TREE, whose leaves are felted with silk: a bristling grey cone of upright shoots that shines on the
// side of the sun.
import {TAU, lerp, times, mix3, clamp, handOn, mkRng} from '../world/world.js';
import {lit, SUN, SUNH, norm, faces, HEART, GLINT} from '../paint/paint.js';
import {stroke, wood, rooted, lump} from './trees.js';

let R = mkRng(1);
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => {
  const scale = 1 + (R() - 0.5) * amount,
    tilt = (R() - 0.5) * amount * 0.5;
  return handOn([colour[0] * scale * (1 + tilt), colour[1] * scale, colour[2] * scale * (1 - tilt)], colour);
};
const oneOf = colours =>
  colours ? (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours) : null;
const from = (point, way, far) => [point[0] + way[0] * far, point[1] + way[1] * far, point[2] + way[2] * far];

/* shoots: how many; open: how far they lean out, 0 (upright) to 1; round: how much lower the outer ones end; leaf: how long a
   leaf is, in metres, and broad, of its length; head: its kind, r: half as wide as it is,
       in metres (a touch of the brush
   stands a little larger than the flower, as in herbs.js); share: how many of the shoots bear one; rim: the colour of the
   tips of its bracts; heart: that of its middle */
const SORTS = {
  'Protea cynaroides': {
    shoots: 7, open: 0.75, round: 0.5, leaf: [0.17, 0.62], head: 'rosette', r: 0.17, share: 0.6, rim: [0.86, 0.36,
        0.42],
    heart: [0.9, 0.8, 0.76]
  },
  'Protea repens': {
    shoots: 14, open: 0.8, round: 0.45, leaf: [0.17, 0.26], head: 'cup', r: 0.085, share: 0.5, rim: [0.78, 0.2, 0.28],
    heart: [0.93, 0.88, 0.74]
  },
  'Protea compacta': {
    shoots: 11, open: 0.6, round: 0.3, leaf: [0.14, 0.44], head: 'cup', r: 0.09, share: 0.65, rim: [0.95, 0.68, 0.72],
    heart: [0.9, 0.45, 0.55]
  },
  'Leucospermum cordifolium': {
    shoots: 14, open: 1, round: 0.6, leaf: [0.1, 0.45], head: 'pins', r: 0.095, share: 0.75, rim: [0.98, 0.62, 0.08],
    heart: [0.72, 0.12, 0.03]
  },
  'Leucospermum conocarpodendron': {
    shoots: 17, open: 0.95, round: 0.6, leaf: [0.13, 0.42], head: 'pins', r: 0.09, share: 0.5, rim: [0.98, 0.86, 0.3],
    heart: [0.8, 0.56, 0.06], trunk: 1
  },
  'Leucadendron laureolum': {
    shoots: 15, open: 0.75, round: 0.5, leaf: [0.13, 0.3], head: 'cone', r: 0.12, share: 0.9, rim: [0.96, 0.9, 0.36],
    heart: [0.36, 0.42, 0.14]
  },
  'Leucadendron salignum': {
    shoots: 12, open: 0.85, round: 0.55, leaf: [0.08, 0.24], head: 'cone', r: 0.07, share: 0.9, heart: [0.5, 0.42, 0.12]
  },
  'Mimetes cucullatus': {shoots: 12, open: 0.75, round: 0.45, leaf: [0.075, 0.5], head: 'tuft', r: 0.05, share: 0.85,
      rim: [0.93, 0.86, 0.8]},
  'Eriocephalus africanus': {shoots: 13, open: 1, round: 0.6, leaf: [0.07, 0.16], head: 'balls', r: 0.055, share: 0.9},
  'Metalasia muricata': {shoots: 14, open: 0.95, round: 0.55, leaf: [0.075, 0.18], head: 'balls', r: 0.08, share: 0.9}
};

/* a ring of pointed strokes round the end of a shoot: count of them, long, standing up by elevation (radians over the plane
   across the way of the shoot), broad of their length */
function ring(rank, point, way, count, long, elevation, broad, colour, tip, sunlight, turn = 0) {
  const side = norm(Math.abs(way[1]) > 0.94 ? [1, -way[0] / way[1], 0] : [way[2], 0, -way[0]]),
    other = [way[1] * side[2] - way[2] * side[1], way[2] * side[0] - way[0] * side[2],
        way[0] * side[1] - way[1] * side[0]],
    out = Math.cos(elevation),
    up = Math.sin(elevation);
  for (let i = 0; i < count; i++) {
    const angle = turn + (i * TAU) / count + between(-0.12, 0.12),
      cos = Math.cos(angle),
      sin = Math.sin(angle),
      flat = [side[0] * cos + other[0] * sin, side[1] * cos + other[1] * sin, side[2] * cos + other[2] * sin],
      dir = [flat[0] * out + way[0] * up, flat[1] * out + way[1] * up, flat[2] * out + way[2] * up],
      reach = long * between(0.9, 1.08),
      normal = norm([dir[0] * 0.5 + SUNH[0] * 0.2, 0.75, dir[2] * 0.5 + SUNH[2] * 0.2]),
      own = lit(vary(colour, 0.14), normal, sunlight, point[1], between(0.94, 1.1)),
      middle = from(from(point, dir, reach * 0.52), way, reach * 0.05);
    stroke(rank, from(point, dir, reach * 0.06), middle, from(point, dir, reach), reach * broad, own,
      lit(vary(tip, 0.1), normal, sunlight, point[1], 1.06), 2, 0.25, 0.3, 0.1);
  }
}
const HEADS = {
  rosette(point, way, r, bloom, sort, sunlight) {
    const heart = lit(sort.heart, norm([way[0] * 0.5, 0.8, way[2] * 0.5]), sunlight, point[1], 1.04);
    ring(0.7, point, way, 7, r, 0.42, 0.4, mix3(bloom, sort.rim, 0.35), sort.rim, sunlight);
    ring(1, from(point, way, r * 0.1), way, 5, r * 0.8, 0.85, 0.36, bloom, times(bloom, 1.1), sunlight, 0.35);
    stroke(0.7, from(point, way, r * 0.02), from(point, way, r * 0.3), from(point, way, r * 0.66), r * 0.82,
        times(heart, 0.84), heart, 2,
      0.25, 0.2, 0.1);
  },
  cup(point, way, r, bloom, sort, sunlight) {
    ring(0.7, point, way, 5, r * 1.6, 1.12, 0.42, bloom, sort.rim, sunlight, R() * TAU);
    const within = lit(sort.heart, [0, 1, 0], sunlight * 0.8, point[1], 0.92);
    stroke(1, from(point, way, r * 0.5), from(point, way, r * 0.95), from(point, way, r * 1.35), r * 0.75, within,
        times(within, 1.1), 2, 0.3, 0.3,
      0.1);
  },
  pins(point, way, r, bloom, sort, sunlight) {
    /* a ball, deep in the middle and lighter toward the sun, and the pins that stand out all round it, fine and close */
    const middle = from(point, way, r * 0.6),
      heart = lit(mix3(sort.heart, bloom, 0.6), [way[0] * 0.3, 0.8, way[2] * 0.3], sunlight, point[1], 0.98),
      sunny = lit(mix3(bloom, sort.rim, 0.45), norm([SUNH[0] * 0.5, 0.8, SUNH[2] * 0.5]), sunlight, point[1], 1.08),
      side = [middle[0] + SUNH[0] * r * 0.25, middle[1] + r * 0.22, middle[2] + SUNH[2] * r * 0.25];
    stroke(0.55, from(middle, way, -r * 0.62), middle, from(middle, way, r * 0.7), r * 1.55, heart, times(heart,
        1.2), 2, 0.2, 0.2, 0.12);
    stroke(1, from(side, way, -r * 0.35), side, from(side, way, r * 0.4), r * 0.85, sunny, times(sunny, 1.1), 2,
        0.45, 0.2, 0.12);
    ring(1, middle, way, 9, r * 1.08, 0.1, 0.085, sort.rim, sort.rim, sunlight);
    ring(2, middle, way, 8, r * 1.1, 0.7, 0.085, bloom, sort.rim, sunlight, 0.4);
  },
  cone(point, way, r, bloom, sort, sunlight) {
    const cone = lit(sort.heart, [0, 1, 0], sunlight, point[1]);
    ring(0.7, point, way, 5, r, 0.62, 0.36, bloom, sort.rim || times(bloom, 1.15), sunlight, R() * TAU);
    stroke(1, point, from(point, way, r * 0.22), from(point, way, r * 0.45), r * 0.34, cone, times(cone, 1.3), 2,
        0.3, 0.1, 0);
  },
  tuft(point, way, r, bloom, sort, sunlight) {
    for (let k = 0; k < 3; k++)
      ring(k ? 1 : 0.7, from(point, way, (k - 1.6) * r * 1.1), way, 3, r * 1.35, 0.85, 0.52,
          k === 0 ? sort.rim : bloom, times(bloom, k ? 1.15 : 1),
        sunlight, k * 0.7);
  },
  balls(point, way, r, bloom, sort, sunlight) {
    for (let k = 0; k < 3; k++) {
      const angle = k * 2.4 + between(-0.4, 0.4),
        out = r * (k ? 0.75 : 0.1),
        at = [point[0] + Math.cos(angle) * out, point[1] + between(-0.2, 0.25) * r, point[2] + Math.sin(angle) * out],
        own = lit(vary(bloom, 0.1), norm([Math.cos(angle) * 0.4, 0.9, Math.sin(angle) * 0.4]), sunlight, at[1],
            between(0.92, 1.08));
      stroke(k < 2 ? 0.7 : 1, [at[0] - r * 0.3, at[1], at[2] - r * 0.1], at, [at[0] + r * 0.3, at[1] + r * 0.12,
          at[2] + r * 0.1], r * 0.62, own,
        times(own, 1.1), 0, 0.45, 0.3, 0.1);
    }
  }
};

const MASS = {core: 1, dabs: 3, fine: 0, lights: 1, droop: 0};
function bush(x, y, z, height, plant, sunlight, density) {
  const {def} = plant,
    sort = SORTS[def.latin],
    leaf = vary(oneOf(plant.leaf), 0.12),
    bloom = oneOf(plant.bloom),
    radius = height * def.w * 0.5 * between(0.9, 1.12),
    light = sunlight * (1 - 0.25 * density),
    turn = R() * TAU,
    clear = sort.trunk ? height * 0.24 : 0,
    red = [0.2, 0.13, 0.1];
  if (sort.trunk)
    for (let i = 0; i < 3; i++) {
      const angle = turn + i * 2.1,
        reach = radius * 0.5;
      wood(i ? 1 : 0, [x, y - 0.15, z], [x + Math.cos(angle) * reach * 0.35, y + clear * 0.8,
          z + Math.sin(angle) * reach * 0.35],
        [x + Math.cos(angle) * reach, y + clear * 1.9, z + Math.sin(angle) * reach], 0.08 + height * 0.035,
            def.trunk, light, null, 0);
    }
  /* the round of leaf the shoots stand on: a mass in the middle and four about it, down to the ground */
  for (let i = 0; i < 5; i++) {
    const angle = turn + i * 1.571,
      out = i === 4 ? 0 : radius * 0.5,
      wide = radius * (i === 4 ? 0.62 : 0.54) * between(0.92, 1.08),
      tall = Math.min((height - clear) * (i === 4 ? 0.4 : 0.36), wide * 1.5),
      level = i === 4 ? height * 0.92 - tall : clear * 1.1 + tall * 0.82;
    lump([x + Math.cos(angle) * out, y + level, z + Math.sin(angle) * out], wide, tall,
      i === 4 ? [0, 1, 0] : norm([Math.cos(angle), 0.35, Math.sin(angle)]), vary(leaf, 0.1),
          light * (i === 4 ? 1 : 0.88), MASS, null, false);
  }
  for (let i = 0; i < sort.shoots; i++) {
    /* the first stands in the middle, highest, and always flowers: on it a sugarbird sits (ashore.js) */
    const share = Math.sqrt(i / Math.max(1, sort.shoots - 1)),
      angle = turn + i * 2.4 + between(-0.25, 0.25),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      out = radius * share * between(0.92, 1.08),
      top = clear + (height - clear) * (1 - sort.round * share * share) * (i ? between(0.9, 1.04) : 1),
      point = [x + dx * out, y + top, z + dz * out],
      way = norm([dx * share * sort.open * 0.9, 1, dz * share * sort.open * 0.9]),
      long = Math.min((height - clear) * 0.4, 0.32 + sort.leaf[0] * 1.4),
      foot = from(point, way, -long),
      toSun = dx * SUNH[0] * share + dz * SUNH[2] * share,
      gain = between(0.92, 1.08) * (1 + 0.08 * toSun),
      normal = norm([dx * share * 0.7 + SUNH[0] * 0.25, 0.7, dz * share * 0.7 + SUNH[2] * 0.25]),
      own = lit(leaf, normal, light, point[1], gain),
      rank = i % 3 === 0 ? 0.5 : i % 3 === 1 ? 0.6 : 1;
    /* a stem that shows under the leaf, red-brown, from the foot of the bush */
    if (i % 4 === 0) {
      const bark = lit(red, normal, light * 0.7, y + top * 0.3);
      stroke(1, [x + dx * out * 0.25, y - 0.05, z + dz * out * 0.25], [x + dx * out * 0.6, y + top * 0.35,
          z + dz * out * 0.6], foot,
        0.02 + height * 0.009, bark, times(bark, 1.3), 1, 0.4);
    }
    /* the shoot itself, thin: what one sees are its leaves, not a candle (as one broad stroke it was the lobe of a cactus) */
    stroke(rank, foot, from(foot, way, long * 0.55), from(point, way, sort.leaf[0] * 0.2), sort.leaf[0] * 0.3,
        times(own, 0.8), own, 2, 0.5, 0.35);
    /* its leaves, in a spiral up to under the flower, each standing off and pointing up */
    for (let k = 0; k < 5; k++) {
      const turnBy = angle + k * 2.4 + 0.6,
        lx = Math.cos(turnBy),
        lz = Math.sin(turnBy),
        root = from(foot, way, long * lerp(0.35, 0.96, k / 4)),
        reach = sort.leaf[0] * between(0.95, 1.3),
        end = [root[0] + lx * reach * 0.8 + way[0] * reach * 0.4, root[1] + reach * 0.55,
            root[2] + lz * reach * 0.8 + way[2] * reach * 0.4],
        tone = lit(vary(leaf, 0.22), norm([lx * 0.6 + SUNH[0] * 0.3, 0.6, lz * 0.6 + SUNH[2] * 0.3]), light, root[1],
          gain * lerp(0.86, 1.18, k / 4));
      stroke(k > 2 ? rank : k === 2 ? 1 : 2, root,
        [(root[0] + end[0]) / 2 + lx * reach * 0.09, (root[1] + end[1]) / 2,
            (root[2] + end[2]) / 2 + lz * reach * 0.09], end,
        reach * Math.max(sort.leaf[1], 0.3), tone, times(tone, 1.14), 2, 0.3, 0.35);
    }
    if (bloom && (R() < sort.share || !i))
      HEADS[sort.head](from(point, way, sort.leaf[0] * 0.1), way, sort.r * between(0.88, 1.12), vary(bloom, 0.12),
          sort, light);
  }
}

/* THE SILVER TREE: a stout grey trunk, straight up; from it stiff boughs in a spiral, each a brush of upright leaves. The silk on
   the leaf throws the light back: on the side of the sun it is nearly white,
       in its own shade blue-grey (the light's own white,
   GLINT, and never a white of its own). A young one is a cone, an old one a broad round head on a bare trunk */
const SILVER = {core: 1, dabs: 3, fine: 1, lights: 1, droop: 0},
  BOUGH = {core: 1, dabs: 1, fine: 0, lights: 1, droop: 0};
function silvertree(x, y, z, height, plant, sunlight, density) {
  const {def} = plant,
    leaf = oneOf(plant.leaf),
    light = sunlight * (1 - 0.25 * density),
    old = R(),
    turn = R() * TAU,
    foot = height * lerp(0.12, 0.3, old),
    radius = height * def.w * 0.5 * lerp(0.85, 1.15, old),
    lean = [between(-0.05, 0.05) * height, 0, between(-0.05, 0.05) * height],
    axis = t => [x + lean[0] * t * t, y + height * t, z + lean[2] * t * t],
    width = 0.1 + height * 0.03;
  wood(0, rooted([x, y - 0.2, z], axis(1)), axis(0.4), axis(0.86), width, def.trunk, light, null, 0);
  /* how far out the crown stands at a share of its height */
  const edge = t => radius * Math.pow(Math.sin(Math.PI * clamp(lerp(lerp(0.3, 0.2, old), 0.97, t), 0, 1)),
      0.75) * lerp(1.05, 0.85, t);
  lump(axis(lerp(foot / height, 0.9, 0.36)), radius * 0.62, height * 0.2, [0, 0.4, 0], leaf, light * 0.8, SILVER,
      null, true);
  lump(axis(lerp(foot / height, 0.94, 0.7)), radius * 0.5, height * 0.17, [0, 0.8, 0], leaf, light, SILVER, null, true);
  const boughs = 17;
  for (let i = 0; i < boughs; i++) {
    const t = (i + 0.4) / boughs,
      angle = turn + i * 2.4 + between(-0.2, 0.2),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      level = lerp(foot / height, 0.9, t),
      out = edge(t),
      base = axis(level),
      end = [base[0] + dx * out, base[1] + out * lerp(0.35, 0.9, t) + height * 0.03, base[2] + dz * out],
      size = height * lerp(0.155, 0.1, t),
      sunny = clamp((dx * SUN[0] + dz * SUN[2]) * 0.8 + SUN[1] * 0.35, 0, 1),
      normal = norm([dx * 0.8 + SUNH[0] * 0.2, 0.55, dz * 0.8 + SUNH[2] * 0.2]);
    if (i % 2 === 0) {
      const bark = lit(def.trunk, normal, light * 0.7, base[1]);
      stroke(1, base, [base[0] + dx * out * 0.55, base[1] + out * 0.12, base[2] + dz * out * 0.55], end,
          width * 0.32, bark, times(bark, 1.25), 1, 0.35);
    }
    lump(end, size * 0.62, size * 0.72, norm([dx, 0.35, dz]), vary(leaf, 0.08), light, BOUGH, null, true);
    /* its leaves: they all point up along the bough, and shine */
    for (let k = 0; k < 5; k++) {
      const aside = angle + between(-1.5, 1.5),
        lx = Math.cos(aside),
        lz = Math.sin(aside),
        start = [end[0] + lx * size * between(0, 0.42), end[1] + size * between(-0.5, 0.2),
            end[2] + lz * size * between(0, 0.42)],
        reach = size * between(0.55, 0.8),
        tip = [start[0] + lx * reach * 0.5, start[1] + reach * 0.85, start[2] + lz * reach * 0.5],
        tone = lit(vary(leaf, 0.1), norm([lx * 0.6 + SUNH[0] * 0.3, 0.6, lz * 0.6 + SUNH[2] * 0.3]), light, start[1],
            between(0.95, 1.12)),
        shine = 0.16 * sunny * light * (k % 2 ? 1 : 0.4),
        bright = faces([tone[0] + GLINT[0] * shine, tone[1] + GLINT[1] * shine, tone[2] + GLINT[2] * shine], HEART,
            light);
      stroke(k < 2 ? 0.6 : k < 5 ? 1 : 2, start, [(start[0] + tip[0]) / 2 + lx * reach * 0.08,
          (start[1] + tip[1]) / 2, (start[2] + tip[2]) / 2 + lz * reach * 0.08],
        tip, reach * 0.22, tone, bright, 2, 0.3, 0.2);
    }
  }
}

/* what this file paints of a kind, or null (build in shrubs.js asks) */
export function ownFynbos(def) {
  const paint = def.latin === 'Leucadendron argenteum' ? silvertree : SORTS[def.latin] && bush;
  if (!paint) return null;
  const own = (dice, ...rest) => {
    R = dice;
    paint(...rest);
  };
  /* how large the flecks of its masses are (hand in trees.js) */
  own.spray = paint === silvertree ? 0.2 : SORTS[def.latin].leaf[0] * 0.7;
  return own;
}
