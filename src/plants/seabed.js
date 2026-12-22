// What grows under water, and what sits on the floor there: corals, sea fans, sponges and anemones, kelp, sea grass,
// coralline crusts, sea stars,
// urchins. Each stands on the frame of its growth form, by its genus, as the trees of trees.js do: a thicket of
// antlers, plates on a foot, a
// mound with its valleys, lobes, a bush of stubs, upright blades, a heap of pipes, a toadstool, a fan across the swell,
// whips, a feather, a barrel; a
// kelp by how it carries its blades (all the way up its ropes, from a float at the surface, as a fringe, as one split
// hand, in two tufts).
// What has a body is built of touches that lie on its skin (hide), so that it is round from wherever the eye comes;
// what is thin faces the eye.
// `rooted` paints what stands (FLORA in nature.js), `floor` what is low (LOW): that at two levels, as herbs.js does: 0
// from where the eye
// drifts, 1 the fine touches, only where the lens comes near.
import {TAU, SEA, lerp, clamp, times, mix3, mkRng, handOn} from '../world/world.js';
import {W, SURF, lit, SUN, SUNH, norm, GLINT} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';
import {surgeAt} from '../world/wind.js';

/* the brush that flora.js lends: lentBrush(rank, start, middle, end, width, colour, colour 2, shape, dry, sway of
   start, of end, light through, glow, normal: the way the surface faces that it lies on, none: it faces the eye,
   opacity: how far it covers). R: the dice of this plant */
let lentBrush = null,
  R = Math.random,
  seen = 1,
  floorY = 0,
  plantHeight = 1,
  swellSway = 0,
  swellBearing = 0,
  fringeSway = 0,
  fringeFrom = 0,
  fringeLength = 1;
const between = (a, b) => a + (b - a) * R();
/* the surface a kelp grows to: over a world under water, or of the sea round the land, where it lies right under it and
   its canopy shows from the air */
const kelpTop = () => (W.under ? SURF : SEA + 0.5);
/* how far a point goes with the swell: nothing at the foot, most at the top, and in between by its height, so that what
   hangs on a stem stays on it. fringe: what sits on top of it and is softer (the fingers of an anemone) goes further by
   itself, from fringeFrom up, fringeLength high */
const sway = point =>
  swellSway * clamp((point[1] - floorY) / plantHeight, 0, 1.1) +
  (fringeSway && fringeSway * clamp((point[1] - fringeFrom) / fringeLength, 0, 1));
/* how far, in metres, a thing whose top is at height topY goes in the highest waves, if it would give by so many metres
   in water that went on and on: never as far as the water itself (surgeAt in wind.js), and a small soft thing nearly as
   far as it gives */
const gives = (metres, topY) => {
  const water = surgeAt(W.swell, (W.under ? SURF : SEA) - topY);
  return (water * metres) / (water + metres);
};
const stroke = (
  rank, start, middle, end, width, c1, c2, shape, dry, translucent = 0, glow = 0, normal = null, loose = 0, opacity = 0
) =>
  lentBrush(
    rank, start, middle, end, width, c1, c2, shape, dry, sway(start), sway(end) + loose, translucent, glow, normal,
    opacity
  );
const vary = (colour, spread) => {
  const scale = 1 + (R() - 0.5) * spread,
    tilt = (R() - 0.5) * spread * 0.5;
  return handOn([colour[0] * scale * (1 + tilt), colour[1] * scale, colour[2] * scale * (1 - tilt)], colour);
};
const oneOf = colours =>
  colours ? (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours) : null;
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const offset = (point, direction, distance) => [
  point[0] + direction[0] * distance, point[1] + direction[1] * distance, point[2] + direction[2] * distance
];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (start, middle, end, t) => {
  const inverse = 1 - t,
    out = [0, 0, 0];
  for (let i = 0; i < 3; i++)
    out[i] =
      start[i] * inverse * inverse + (2 * middle[i] - 0.5 * (start[i] + end[i])) * 2 * inverse * t + end[i] * t * t;
  return out;
};
const shade = (albedo, normal, y, brightness = 1) => lit(albedo, normal, seen, y, brightness);
const pale = (colour, amount) => mix3(colour, [0.95, 0.93, 0.88], amount),
  dark = (colour, factor) => times(colour, factor),
  light = colour => handOn([
    colour[0] * 1.16 + 0.006 * GLINT[0], colour[1] * 1.16 + 0.006 * GLINT[1], colour[2] * 1.16 + 0.006 * GLINT[2]
  ], colour);
/* the way a thin thing is lit: by which way it stands out, the day from above */
const side = outward => norm([outward[0] * 0.5 + SUNH[0] * 0.25, 0.55, outward[2] * 0.5 + SUNH[2] * 0.25]);
const UP_NORMAL = [0, 1, 0];

/* THE SKIN of a mound round centre (the middle of its foot), halfWidth wide and halfHeight high: count touches that lie
   on it and bend with it, the upper ones first. options.low: how far it goes on below its middle (0 half a ball, 1 a
   ball), dry, big: how large a touch is against the room it has, ao: how dark it is at its foot */
function hide(centre, halfWidth, halfHeight, count, albedo, options = {}) {
  const low = options.low || 0,
    startAngle = R() * TAU,
    touchRadius = halfWidth * Math.sqrt((2 * (1 + low)) / count) * (options.big || 1.28),
    footDarkness = options.ao === undefined ? 0.3 : options.ao;
  const onSkin = point => {
    const fromCentre = [
      (point[0] - centre[0]) / halfWidth, (point[1] - centre[1]) / halfHeight, (point[2] - centre[2]) / halfWidth
    ],
      length = Math.hypot(fromCentre[0], fromCentre[1], fromCentre[2]) || 1;
    return [
      centre[0] + (fromCentre[0] / length) * halfWidth, centre[1] + (fromCentre[1] / length) * halfHeight,
      centre[2] + (fromCentre[2] / length) * halfWidth
    ];
  };
  for (let i = 0; i < count; i++) {
    const u = 1 - ((i + 0.5) / count) * (1 + low),
      ringRadius = Math.sqrt(Math.max(0, 1 - u * u)),
      angle = startAngle + i * 2.4,
      direction = [Math.cos(angle) * ringRadius, u, Math.sin(angle) * ringRadius],
      point = [centre[0] + direction[0] * halfWidth, centre[1] + u * halfHeight, centre[2] + direction[2] * halfWidth],
      normal = norm([direction[0] / halfWidth, u / halfHeight, direction[2] / halfWidth]);
    const tangent = norm(cross(normal, Math.abs(normal[1]) > 0.95 ? [1, 0, 0] : UP_NORMAL)),
      turn = between(-0.7, 0.7) + (options.up ? 1.57 : 0),
      binormal = cross(normal, tangent),
      along = [
        tangent[0] * Math.cos(turn) + binormal[0] * Math.sin(turn),
        tangent[1] * Math.cos(turn) + binormal[1] * Math.sin(turn),
        tangent[2] * Math.cos(turn) + binormal[2] * Math.sin(turn)
      ];
    const lightness = 1 - footDarkness * clamp(0.75 - (u + low) / (1 + low), 0, 1),
      colour = shade(
        vary(albedo, 0.14), norm([normal[0] * 0.85, normal[1] * 0.7 + 0.28, normal[2] * 0.85]), point[1],
        lightness * between(0.93, 1.07)
      ),
      radius = touchRadius * between(0.85, 1.15);
    stroke(
      i < count * 0.45 ? 0.5 : 1, onSkin(offset(point, along, -radius)), point, onSkin(offset(point, along, radius)),
      radius * 1.9, colour, vary(light(colour), 0.08), 0, options.dry === undefined ? 0.22 : options.dry,
      options.tr || 0, 0, normal
    );
  }
}
/* the dark heart of a thing, that closes what its skin leaves open */
const heart = (x, bottomY, topY, z, width, albedo, brightness = 0.6) => {
  const colour = shade(albedo, [0, 0.35, 0], (bottomY + topY) / 2, brightness);
  stroke(0, [x, bottomY, z], [x, (bottomY + topY) / 2, z], [x, topY, z], width, colour, times(colour, 1.12), 3, 0.2);
};
/* a round touch that lies flat */
const disc = (rank, centre, r, c1, c2, normal = UP_NORMAL, dry = 0.2, glow = 0) => {
  const sideways = Math.abs(normal[1]) > 0.95 ? [1, -normal[0], 0] : norm(cross(normal, UP_NORMAL)),
    tangent = norm(
      offset(sideways, normal, -(sideways[0] * normal[0] + sideways[1] * normal[1] + sideways[2] * normal[2]))
    );
  stroke(rank, offset(centre, tangent, -r), centre, offset(centre, tangent, r), r * 2, c1, c2, 3, dry, 0, glow, normal);
};
/* a finger from its foot to its round tip: laid in from the end, where the flat brush is round */
const finger = (rank, tip, middle, foot, width, colour, options = {}) =>
  stroke(
    rank, tip, middle, foot, width, colour, light(colour), 0, options.dry === undefined ? 0.12 : options.dry,
    options.tr || 0, 0, null, 0
  );
/* a small dab */
const dab = (rank, centre, r, c1, c2 = c1, translucent = 0.2, glow = 0.1) =>
  stroke(
    rank, [centre[0], centre[1] - r * 0.9, centre[2]], centre, [centre[0], centre[1] + r * 0.9, centre[2]], r * 1.9, c1,
    c2, 3, 0.1, translucent, glow
  );
/* some way across direction, in the plane of a fan whose face is face, or any way round it */
function perpendicular(direction, face, angle) {
  const across = face
    ? norm(cross(face, direction))
    : norm(cross(direction, Math.abs(direction[1]) > 0.9 ? [1, 0, 0] : UP_NORMAL));
  if (face) return times(across, Math.cos(angle) < 0 ? -1 : 1);
  const other = cross(direction, across);
  return [
    across[0] * Math.cos(angle) + other[0] * Math.sin(angle), across[1] * Math.cos(angle) + other[1] * Math.sin(angle),
    across[2] * Math.cos(angle) + other[2] * Math.sin(angle)
  ];
}

/* BRANCHES that part and part again, from start the way direction, length long and width thick, and generations times
   more. options: n into how many, an how far apart, sk how much shorter each time, up: how they turn to the light, f:
   the face of the plane they keep to (a fan), th: how much thinner each time, bend, tip: the colour of their ends,
   knot: swollen joints */
function branch(start, direction, length, width, generations, options, albedo, rank = 0) {
  const sideways = perpendicular(direction, options.f, R() * TAU),
    tip = offset(start, direction, length),
    middle = offset(toward(start, tip, 0.5), sideways, length * between(-1, 1) * (options.bend || 0.07)),
    colour = shade(
      vary(albedo, 0.16), side(direction), middle[1],
      between(0.86, 1.12) * (options.deep ? lerp(0.72, 1, clamp((tip[1] - floorY) / plantHeight, 0, 1)) : 1)
    );
  finger(rank, tip, middle, start, Math.max(width, 0.012), colour, {tr: options.tr});
  if (options.dots && generations < 2)
    for (let i = 0; i < 3; i++) {
      const polypPoint = offset(toward(start, tip, between(0.1, 1)), sideways, width * between(-0.8, 0.8));
      dab(3, polypPoint, width * 0.34, options.dots, options.dots, 0.4, 0.1);
    } /* open polyps, near by */
  if (options.knot && generations > 1) {
    const knotColour = shade(light(options.knot), side(direction), tip[1]);
    dab(rank + 0.5, tip, width * 0.95, knotColour, light(knotColour), 0, 0);
  }
  if (generations <= 0) {
    if (options.tip) {
      const tipColour = shade(options.tip, norm([direction[0] * 0.4, 0.8, direction[2] * 0.4]), tip[1], 1.05);
      stroke(
        rank > 1 ? 3 : 0.7, offset(tip, direction, width * 0.5), offset(tip, direction, -width * 0.3),
        offset(tip, direction, -length * 0.3), width * 1.06, tipColour, light(tipColour), 0, 0.5, 0.2, 0.1
      );
    }
    if (options.end) options.end(tip, direction, length, width);
    return;
  }
  const count = Math.max(1, Math.round(options.n + between(-0.4, 0.4))),
    startAngle = R() * TAU,
    nextRank = rank < 1 ? 1 : rank < 2 ? 2 : 3;
  for (let i = 0; i < count; i++) {
    const spread = options.f ? (count === 1 ? 0 : (i / (count - 1)) * 2 - 1) : 1,
      across = options.f
        ? perpendicular(direction, options.f, 0)
        : perpendicular(direction, null, startAngle + (i * TAU) / count),
      angle = options.an * (options.f ? spread * between(0.8, 1.15) + between(-0.1, 0.1) : between(0.75, 1.2)),
      childDirection = norm([
        direction[0] * Math.cos(angle) + across[0] * Math.sin(angle),
        direction[1] * Math.cos(angle) + across[1] * Math.sin(angle) + options.up,
        direction[2] * Math.cos(angle) + across[2] * Math.sin(angle)
      ]);
    branch(
      i ? toward(start, tip, between(0.72, 0.97)) : tip, childDirection, length * options.sk * between(0.8, 1.2),
      width * options.th, generations - 1, options, albedo, nextRank
    );
  }
}

/* THE FRAMES, by growth form. how: the painter; sw: how far its top gives to the swell (of its height; see gives): a
   whip lies over with it, a fan nods, what is of stone stands still; the rest is said with each painter */
const FORM = {
  thicket: {how: thicket, stems: 12, k: 1, n: 3, an: 0.62, sk: 0.62, th: 0.82, w: 0.05, spread: 0.75},
  twiglets: {how: thicket, stems: 9, k: 2, n: 2, an: 0.5, sk: 0.68, th: 0.75, w: 0.055, spread: 0.85, tip: 1},
  plates: {how: plates},
  brain: {how: brain},
  lobes: {how: lobes},
  stubs: {how: stubs},
  blades: {how: blades},
  pipes: {how: pipes},
  toadstool: {how: toadstool, sw: 0.16},
  posy: {how: posy, sw: 0.55},
  net: {how: fan, ribs: 7, k: 3, n: 2, an: 0.36, sk: 0.74, th: 0.68, w: 0.026, veil: 1, up: 0.1, sw: 0.7},
  knots: {
    how: fan, ribs: 5, k: 3, n: 2, an: 0.45, sk: 0.72, th: 0.76, w: 0.036, veil: 0.6, knot: 1, up: 0.1, sw: 0.5
  },
  rods: {
    how: fan, ribs: 4, k: 2, n: 2, an: 0.34, sk: 0.85, th: 0.8, w: 0.02, veil: 0, thin: 1, polyps: 1, up: 0.1, sw: 0.7
  },
  candle: {
    how: fan, ribs: 5, k: 2, n: 2, an: 0.5, sk: 0.62, th: 0.85, w: 0.034, veil: 0, up: 0.45, polyps: 2, sw: 0.5
  },
  meteor: {
    how: fan, ribs: 5, k: 3, n: 2, an: 0.34, sk: 0.74, th: 0.75, w: 0.028, veil: 0.7, polyps: 2, up: 0.14, sw: 0.65
  },
  lace: {how: fan, ribs: 5, k: 2, n: 3, an: 0.55, sk: 0.62, th: 0.72, w: 0.055, veil: 0.5, up: 0.1, sw: 0},
  feather: {how: feather, sw: 0.7},
  whips: {how: whips, n: 8, w: 0.018, bow: 0.22, curl: 0, sw: 1.4},
  whip: {how: whips, n: 3, w: 0.022, bow: 0.35, curl: 1, sw: 1.4},
  plume: {how: plume, sw: 0.6},
  barrel: {how: barrel},
  nest: {how: barrel, cup: 1},
  puff: {how: puff},
  carpet: {how: tentacles, n: 26, len: 0.5, column: 0.55, sw: 0.12},
  rosette: {how: tentacles, n: 20, len: 0.42, column: 0.35, disc: 1, plain: 0.8, sw: 0.06},
  ropes: {how: giant, plain: 0.84},
  float: {how: bull, plain: 0.9},
  boa: {how: boa, plain: 1, sw: 0.8},
  hand: {how: handKelp, plain: 0.95, sw: 0.5},
  palm: {how: seaPalm, plain: 1, sw: 0.35},
  lyre: {how: lyre, w: 0.022, sw: 0.7},
  fingers: {how: fingers, sw: 0.14},
  flowerpot: {how: flowerpot},
  elkhorn: {how: elkhorn},
  pillars: {how: columns, n: 9, w: 0.15, foot: 0.17, lean: 0.1},
  tubes: {how: columns, hollow: 1, n: 7, w: 0.14, foot: 0.1, lean: 0.3, sw: 0.05},
  /* a sea rod: thick soft fingers that part low down, furred with their open animals; a sea plume: whips with side twigs */
  rodbush: {how: thicket, stems: 9, k: 1, n: 2, an: 0.4, sk: 0.95, th: 0.9, w: 0.045, spread: 0.7, sw: 0.5},
  antlers: {how: thicket, stems: 6, k: 2, n: 2, an: 0.5, sk: 0.75, th: 0.86, w: 0.075, spread: 0.8, sw: 0.08},
  sargasso: {how: weedBush, plain: 1, stems: 11, leaves: 9, leaf: 0.17, broad: 0.3, floats: 1, sw: 0.7},
  cystoseira: {how: weedBush, plain: 1, stems: 9, leaves: 8, leaf: 0.24, broad: 0.22, floats: 0, sw: 0.5},
  /* turkish towel, a red alga: a few broad blades, as wide as a hand */
  towel: {how: weedBush, plain: 1.1, stems: 6, leaves: 4, leaf: 0.46, broad: 0.5, floats: 0, sw: 0.4},
  /* the plumose anemone: a tall smooth column and a crown of fine fingers */
  plumose: {how: tentacles, n: 34, len: 0.24, column: 0.74, sw: 0.25},
  fanworm: {how: fanWorm, sw: 0.2},
  pen: {how: penShell}
};
const KIND = {
  Acropora: 'thicket', 'Acropora hyacinthus': 'plates', Platygyra: 'brain', Porites: 'lobes', Pocillopora: 'stubs',
  Heliopora: 'blades', Tubipora: 'pipes', Sarcophyton: 'toadstool', Dendronephthya: 'posy', Annella: 'net',
  Turbinaria: 'plates', Stylophora: 'stubs', Entacmaea: 'carpet',
  Melithaea: 'knots', Xestospongia: 'barrel', Junceella: 'whips', Heteractis: 'carpet', Anthopleura: 'rosette',
  Macrocystis: 'ropes', Nereocystis: 'float', Egregia: 'boa', Laminaria: 'hand', Eisenia: 'palm', Leptogorgia: 'rods',
  Muricea: 'candle', Stylaster: 'twiglets', Tethya: 'puff', Antipathella: 'plume', 'Antipathella subpinnata': 'feather', Viminella: 'whip',
  Dentomuricea: 'meteor', Callogorgia: 'feather', Errina: 'lace', Pheronema: 'nest',
  Ctenocella: 'lyre', Sinularia: 'fingers', Goniopora: 'flowerpot',
  /* the Caribbean */
  'Acropora palmata': 'elkhorn', Dendrogyra: 'pillars', Orbicella: 'lobes', Diploria: 'brain', Pseudodiploria: 'brain',
  'Porites porites': 'stubs', 'Porites divaricata': 'stubs', Millepora: 'blades', Agaricia: 'plates', Gorgonia: 'net',
  Antillogorgia: 'feather', Plexaura: 'rodbush', Eunicea: 'candle', Aplysina: 'tubes', 'Aplysina cauliformis': 'antlers',
  Callyspongia: 'nest', Condylactis: 'rosette',
  /* the Mediterranean */
  Ericaria: 'cystoseira', Cystoseira: 'cystoseira', Paramuricea: 'net', Eunicella: 'rods',
  'Eunicella cavolini': 'candle', Corallium: 'twiglets', Cladocora: 'flowerpot', Axinella: 'antlers', Petrosia: 'lobes',
  'Lithophyllum stictiforme': 'lobes', Spongia: 'puff', Anemonia: 'carpet', Sabella: 'fanworm', Pinna: 'pen',
  /* the Gulf of California */
  Sargassum: 'sargasso', Pavona: 'lobes', Pacifigorgia: 'net', Tubastraea: 'flowerpot', Antipathes: 'plume',
  /* the coast of California */
  Crusticorallina: 'lobes', Phragmatopoma: 'lobes', Metridium: 'plumose', Chondracanthus: 'towel', Urticina: 'rosette', Stephanocystis: 'sargasso', Pterygophora: 'hand'
};
const frames = new Map();
/* the frame of a kind that stands on the sea floor, or null where this file does not paint it */
export function frame(def) {
  let build = frames.get(def);
  if (build !== undefined) return build;
  const form = KIND[def.latin] || KIND[def.latin.split(' ')[0]];
  build = form ? {f: 0, up: 0, ...FORM[form], name: form} : null;
  frames.set(def, build);
  return build;
}
/* for the eye (main.js): how a kelp stands in the way of what it looks at, height high: from what height up it has its
   blades (of its height), how wide they reach, and how wide it is below them; null for what is no kelp */
export function stand(def) {
  const build = frame(def);
  if (!build) return null;
  const height = def.h[1];
  return build.name === 'ropes'
    ? [0, Math.max(1.2, height * 0.06), 0.5]
    : build.name === 'float'
      ? [0.72, height * 0.22, 0.35]
      : build.name === 'boa'
        ? [0, height * 0.2, 0.4]
        : build.name === 'hand'
          ? [0.4, height * 0.3, 0.2]
          : null;
}
/* paint one at (x, y, z), height high. entry: the kind as this world has it, seenValue: the light it gets. Gives
   false where this file does not paint it */
export function rooted(brush, dice, x, y, z, height, entry, seenValue) {
  const build = frame(entry.def);
  if (!build) return false;
  swellBearing = W.swell.az;
  lentBrush = brush;
  R = dice;
  seen = seenValue;
  floorY = y;
  plantHeight = height;
  swellSway = build.sw ? gives(height * build.sw, y + height) : 0;
  fringeSway = 0;
  const bloomColours = oneOf(entry.bloom),
    leafColours = oneOf(entry.leaf);
  build.how(
    x, y, z, height, entry.def, build.plain ? times(leafColours, build.plain) : rich(leafColours), build,
    bloomColours && rich(bloomColours)
  );
  return true;
}
/* the water takes the colour out of a thing before it comes to the eye: the pigments of a reef go on a little purer
   than they are (plain: not the kelps, nor what is bright enough) */
const rich = (colour, boost = 1.22) => {
  const grey = colour[0] * 0.3 + colour[1] * 0.5 + colour[2] * 0.2;
  return colour.map(channel => Math.max(0.004, grey + (channel - grey) * boost));
};

/* STAGHORN, and the hydrocorals: stems that lean out from one foot and part into antlers, each with a pale growing tip;
   a dark heart in the thicket */
function thicket(x, y, z, height, def, albedo, build, bloom) {
  const startAngle = R() * TAU,
    radius = height * def.w * 0.5 * build.spread,
    tip = bloom || pale(albedo, 0.6);
  /* the dark of its inside: old stems, low and close */
  for (let i = 0; i < 9; i++) {
    const angle = startAngle + i * 2.4 + 0.8,
      u = Math.sqrt((i + 0.5) / 9),
      tip = [
        x + Math.cos(angle) * radius * u * 0.85, y + height * lerp(0.5, 0.26, u),
        z + Math.sin(angle) * radius * u * 0.85
      ],
      colour = shade(dark(albedo, 0.55), [0, 0.5, 0], y + height * 0.2, between(0.7, 0.95));
    stroke(
      i < 4 ? 0 : 0.5, tip,
      [x + Math.cos(angle) * radius * u * 0.55, y + height * 0.16, z + Math.sin(angle) * radius * u * 0.55],
      [x + Math.cos(angle) * radius * u * 0.2, y - 0.06, z + Math.sin(angle) * radius * u * 0.2], height * 0.13, colour,
      light(colour), 0, 0.25
    );
  }
  const options = {...build, tip, deep: 1, up: 0.18, bend: 0.1};
  for (let i = 0; i < build.stems; i++) {
    const angle = startAngle + i * 2.4,
      u = Math.sqrt((i + 0.5) / build.stems),
      direction = norm([
        (Math.cos(angle) * u * radius * 1.25) / height, 0.62 * (1 - 0.35 * u * u),
        (Math.sin(angle) * u * radius * 1.25) / height
      ]),
      point = [x + Math.cos(angle) * radius * u * 0.35, y - 0.04, z + Math.sin(angle) * radius * u * 0.35];
    branch(
      point, direction, height * (build.k > 1 ? 0.44 : 0.6) * between(0.85, 1.12),
      height * build.w * between(0.85, 1.15), build.k, options, albedo, i < 3 ? 0 : 0.5
    );
  }
}

/* A TABLE CORAL: a short foot, and plates on it, one over the other, each a shallow dish with a ragged growing edge and
   short upright branchlets all over */
function plates(x, y, z, height, def, albedo) {
  const plateCount = R() < 0.35 ? 3 : R() < 0.6 ? 2 : 1,
    plateRadius = height * def.w * 0.5;
  {
    const colour = shade(def.trunk, [0, 0.4, 0], y + height * 0.3, 0.85);
    stroke(
      0, [x, y + height * 0.84, z], [x, y + height * 0.45, z], [x, y - 0.1, z], height * 0.34, colour, light(colour), 0,
      0.1
    );
    /* it flares into struts under the plate */
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * TAU + between(-0.2, 0.2),
        cosAngle = Math.cos(angle),
        sinAngle = Math.sin(angle),
        colour = shade(def.trunk, [cosAngle * 0.6, 0.15, sinAngle * 0.6], y + height * 0.6, between(0.75, 0.95));
      stroke(
        i % 2 ? 1 : 0.5, [x + cosAngle * plateRadius * 0.62, y + height * 0.88, z + sinAngle * plateRadius * 0.62],
        [x + cosAngle * plateRadius * 0.27, y + height * 0.6, z + sinAngle * plateRadius * 0.27],
        [x + cosAngle * height * 0.1, y + height * 0.02, z + sinAngle * height * 0.1], height * 0.15, colour,
        light(colour), 0, 0.1
      );
    }
  }
  for (let k = 0; k < plateCount; k++) {
    const angle = R() * TAU,
      radius = plateRadius * (k ? between(0.5, 0.72) : 1),
      shift = k ? plateRadius * between(0.25, 0.5) : 0,
      centre = [
        x + Math.cos(angle) * shift, y + height * (k === 0 ? 0.93 : k === 1 ? 0.66 : 0.45), z + Math.sin(angle) * shift
      ],
      tintedAlbedo = vary(albedo, 0.12),
      underColour = shade(tintedAlbedo, [0, -0.4, 0], centre[1], 0.6);
    disc(0, [centre[0], centre[1] - radius * 0.035, centre[2]], radius * 0.97, underColour, light(underColour));
    const tileCount = k ? 9 : 13,
      startAngle = R() * TAU,
      midColour = shade(dark(tintedAlbedo, 0.86), UP_NORMAL, centre[1]);
    disc(0.5, [centre[0], centre[1] + 0.004, centre[2]], radius * 0.96, midColour, light(midColour));
    /* the plate's face: a mat of short branchlets, loose at its rim, and on it two rings of small scales that lie flat
       and overlap as tiles do, paler toward the growing edge: the grain of a plate from above, with no petals and no
       hole in its middle */
    {
      const colour = shade(vary(tintedAlbedo, 0.1), UP_NORMAL, centre[1], 0.94),
        faceY = centre[1] + 0.012;
      stroke(
        0.5, [centre[0] - radius * 0.97, faceY, centre[2]], [centre[0], faceY, centre[2]],
        [centre[0] + radius * 0.97, faceY, centre[2]], radius * 1.94, colour, light(colour),
        leafage(3, radius * 2, radius * 0.07), 0.25, 0, 0, UP_NORMAL
      );
    }
    for (let i = 0; i < (k ? 15 : 23); i++) {
      const isOuter = i % 5 < 3,
        angle = startAngle + i * 2.4 + between(-0.2, 0.2),
        cosAngle = Math.cos(angle),
        sinAngle = Math.sin(angle),
        innerReach = isOuter ? between(0.52, 0.64) : between(0.26, 0.4),
        outerReach = innerReach + between(0.28, 0.36),
        y = centre[1] + 0.02 + i * 0.002,
        colour = shade(
          vary(pale(tintedAlbedo, isOuter ? 0.1 : 0), 0.12), norm([cosAngle * 0.25, 1, sinAngle * 0.25]), centre[1],
          isOuter ? between(1, 1.12) : between(0.9, 1.02)
        );
      stroke(
        i % 2 ? 1 : 0.5,
        [centre[0] + cosAngle * radius * outerReach, y + radius * 0.03, centre[2] + sinAngle * radius * outerReach],
        [
          centre[0] + cosAngle * radius * (innerReach + outerReach) * 0.5, y + radius * 0.01,
          centre[2] + sinAngle * radius * (innerReach + outerReach) * 0.5
        ],
        [centre[0] + cosAngle * radius * innerReach, y, centre[2] + sinAngle * radius * innerReach],
        radius * between(0.26, 0.36),
        colour,
        light(colour),
        0,
        0.55,
        0,
        0,
        UP_NORMAL
      );
    }
    /* its growing edge is pale */
    const edgeColour = shade(pale(tintedAlbedo, 0.25), [0, 1, 0], centre[1], 1.02),
      edgeCount = k ? 8 : 13;
    for (let i = 0; i < edgeCount; i++) {
      const angle = startAngle + (i / edgeCount) * TAU,
        nextAngle = angle + (TAU / edgeCount) * 1.15,
        midAngle = (angle + nextAngle) / 2,
        edgePoint = (angle, scale) => [
          centre[0] + Math.cos(angle) * radius * scale, centre[1] + radius * 0.085,
          centre[2] + Math.sin(angle) * radius * scale
        ],
        reach = between(0.95, 1.03);
      stroke(
        i % 2 ? 1 : 0.7, edgePoint(angle, reach), edgePoint(midAngle, reach * 1.02),
        edgePoint(nextAngle, between(0.95, 1.03)), radius * 0.05, edgeColour, light(edgeColour), 0, 0.75
      );
    }
    /* the branchlets */
    const branchletCount = k ? 18 : 44;
    for (let i = 0; i < branchletCount; i++) {
      const angle = R() * TAU,
        reach = i % 2 ? between(0.86, 1.02) : Math.sqrt(R()) * 0.9,
        point = [
          centre[0] + Math.cos(angle) * radius * reach, centre[1] + radius * 0.02 + radius * 0.06 * reach,
          centre[2] + Math.sin(angle) * radius * reach
        ],
        length = height * between(0.045, 0.085),
        colour = shade(
          pale(tintedAlbedo, between(0.1, 0.5)), [Math.cos(angle) * 0.3, 0.8, Math.sin(angle) * 0.3], point[1],
          between(0.9, 1.15)
        );
      stroke(
        i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 3,
        offset(point, [Math.cos(angle) * 0.25, 1, Math.sin(angle) * 0.25], length),
        offset(point, [0, 1, 0], length * 0.5), point, height * 0.028, colour, light(colour), 0, 0.1
      );
    }
  }
}

/* A BRAIN CORAL: one mound, its ridges and the dark valleys that wind between them */
function brain(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5 * between(0.9, 1.1),
    centre = [x, y + height * 0.1, z],
    halfHeight = height * 0.9;
  heart(x, y - height * 0.2, y + height * 0.85, z, halfWidth * 1.7, albedo, 0.6);
  hide(centre, halfWidth, halfHeight, 22, albedo, {ao: 0.45, low: 0.22});
  const darkColour = times(albedo, 0.5),
    lightColour = pale(albedo, 0.25),
    ridgeCount = 40;
  for (let i = 0; i < ridgeCount; i++) {
    const u = 1 - ((i + 0.5) / ridgeCount) * 0.97,
      ringRadius = Math.sqrt(1 - u * u),
      angle = i * 2.4 + 1,
      direction = [Math.cos(angle) * ringRadius, u, Math.sin(angle) * ringRadius],
      normal = norm([direction[0] / halfWidth, u / halfHeight, direction[2] / halfWidth]),
      lift = 1.02,
      point = [
        centre[0] + direction[0] * halfWidth * lift, centre[1] + u * halfHeight * lift,
        centre[2] + direction[2] * halfWidth * lift
      ];
    const tangent = perpendicular(normal, null, R() * TAU),
      binormal = cross(normal, tangent),
      length = halfWidth * between(0.13, 0.21),
      bend = length * between(-0.6, 0.6),
      colour = shade(i % 3 ? darkColour : lightColour, normal, point[1], 0.95);
    stroke(
      i < 24 ? 2 : 3, [point[0] - tangent[0] * length, point[1] - tangent[1] * length, point[2] - tangent[2] * length],
      offset(point, binormal, bend), offset(point, tangent, length), halfWidth * 0.045, colour, light(colour), 0, 0.15,
      0, 0, normal
    );
  }
}
/* A LOBE CORAL: a hill of round lobes, the old ones in the middle highest, and ledges at its foot */
function lobes(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    lobeCount = 8 + Math.floor(R() * 4),
    startAngle = R() * TAU;
  heart(x, y - height * 0.2, y + height * 0.72, z, halfWidth * 1.35, albedo, 0.72);
  for (let i = 0; i < lobeCount; i++) {
    const u = i ? Math.sqrt(i / lobeCount) * between(0.85, 1.05) : 0,
      angle = startAngle + i * 2.4,
      radius = halfWidth * (i ? between(0.26, 0.4) : 0.42),
      lobeHeight = height * (1 - 0.62 * u * u) * between(0.85, 1.02),
      centre = [
        x + Math.cos(angle) * halfWidth * u * 0.74, y + lobeHeight - radius * 1.05,
        z + Math.sin(angle) * halfWidth * u * 0.74
      ];
    {
      const heartColour = shade(dark(albedo, 0.8), [0, 0.5, 0], centre[1], 0.9);
      stroke(
        i % 2 ? 0.5 : 0, [centre[0], centre[1] - radius * 0.95, centre[2]], centre,
        [centre[0], centre[1] + radius * 0.9, centre[2]], radius * 1.85, heartColour, light(heartColour), 3, 0
      );
    } /* what closes the lobe behind its skin */
    hide(centre, radius * 1.04, radius * 1.05, i ? 13 : 15, vary(albedo, 0.1), {
      low: i ? 0.45 : 0.2, ao: 0.34, dry: 0.08, big: 1.18
    });
    for (let k = 0; k < 3; k++) {
      const spurAngle = angle + between(-1.2, 1.2),
        elevation = between(0.2, 0.9),
        normal = norm([
          Math.cos(spurAngle) * Math.cos(elevation), Math.sin(elevation), Math.sin(spurAngle) * Math.cos(elevation)
        ]),
        point = [
          centre[0] + normal[0] * radius * 1.07, centre[1] + normal[1] * radius * 1.08,
          centre[2] + normal[2] * radius * 1.07
        ],
        colour = shade(pale(albedo, 0.16), normal, point[1], 1.04);
      disc(3, point, radius * between(0.1, 0.2), colour, light(colour), normal);
    }
  }
}
/* A CAULIFLOWER CORAL: a round bush of short stout branches, each ending in a knobbed, paler head */
function stubs(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    centre = [x, y + height * 0.28, z],
    count = 44;
  heart(x, y - height * 0.1, y + height * 0.82, z, halfWidth * 1.6, albedo, 0.62);
  const tintedAlbedo = vary(albedo, 0.14);
  for (let i = 0; i < count; i++) {
    const u = 1 - ((i + 0.5) / count) * 1.15,
      ringRadius = Math.sqrt(Math.max(0, 1 - u * u)),
      angle = i * 2.4 + between(-0.15, 0.15),
      direction = [Math.cos(angle) * ringRadius, u, Math.sin(angle) * ringRadius],
      reach = between(0.88, 1.08),
      tip = [
        centre[0] + direction[0] * halfWidth * reach, centre[1] + direction[1] * height * 0.68 * reach,
        centre[2] + direction[2] * halfWidth * reach
      ],
      middle = toward(centre, tip, 0.5),
      width = halfWidth * between(0.27, 0.35),
      colour = shade(
        vary(tintedAlbedo, 0.14), norm([direction[0] * 0.8, direction[1] * 0.7 + 0.35, direction[2] * 0.8]), tip[1],
        between(0.9, 1.08) * (u < 0.1 ? 0.78 : 1)
      );
    finger(i < 14 ? 0.5 : 1, tip, toward(middle, tip, 0.5), middle, width, colour);
    const tipColour = shade(
      pale(tintedAlbedo, 0.42), norm([direction[0] * 0.6, direction[1] * 0.6 + 0.5, direction[2] * 0.6]), tip[1], 1.04
    );
    for (let j = 0; j < 3; j++) {
      const across = perpendicular(direction, null, j * 2.1 + i),
        dabPoint = offset(offset(tip, direction, width * between(-0.05, 0.15)), across, width * 0.36);
      dab(j ? 3 : 2, dabPoint, width * (j ? 0.19 : 0.28), tipColour, light(tipColour), 0.1, 0.05);
    }
  }
}
/* A BLUE CORAL: flat upright blades that stand side by side, each turned its own way, round and paler along the top */
function blades(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    count = 13,
    startAngle = R() * TAU;
  heart(x, y - height * 0.1, y + height * 0.55, z, halfWidth * 1.4, albedo, 0.5);
  for (let i = 0; i < count; i++) {
    const u = Math.sqrt((i + 0.3) / count),
      angle = startAngle + i * 2.4,
      bladeHeight = height * (1 - 0.42 * u * u) * between(0.82, 1.05),
      width = height * between(0.2, 0.32),
      faceAngle = angle + between(-0.9, 0.9) + 1.57,
      normal = norm([Math.cos(faceAngle), 0.12, Math.sin(faceAngle)]),
      foot = [x + Math.cos(angle) * halfWidth * u * 0.85, y - 0.05, z + Math.sin(angle) * halfWidth * u * 0.85],
      tip = [
        foot[0] + Math.cos(angle) * height * 0.08 * u, y + bladeHeight, foot[2] + Math.sin(angle) * height * 0.08 * u
      ];
    const along = [-normal[2], 0, normal[0]],
      tintedAlbedo = vary(albedo, 0.18);
    for (let j = 0; j < 2; j++) {
      const shift = (j - 0.5) * width * 0.75,
        heightScale = j ? between(0.8, 1) : 1,
        faceNormal = [normal[0] * (j ? 1 : -1), normal[1], normal[2] * (j ? 1 : -1)],
        colour = shade(
          tintedAlbedo,
          norm([normal[0] * 0.5 * (j ? 1 : -1) + SUNH[0] * 0.3, 0.5, normal[2] * 0.5 * (j ? 1 : -1) + SUNH[2] * 0.3]),
          y + bladeHeight * 0.6, between(0.85, 1.1)
        );
      const faceShift = j * 0.05 * height,
        edgeTip = offset(offset(tip, along, shift), normal, faceShift);
      edgeTip[1] = y + bladeHeight * heightScale;
      stroke(
        i < 5 && !j ? 0 : j ? 1 : 0.5,
        edgeTip,
        offset(offset(toward(foot, tip, 0.5 * heightScale), along, shift * 0.9), normal, faceShift),
        offset(offset(foot, along, shift * 0.7), normal, faceShift),
        width * 0.72 /* one half a little before the other: in one plane they would fight for the same pixels */,
        colour,
        light(colour),
        0,
        0.12,
        0,
        0,
        faceNormal
      );
      const topColour = shade(pale(tintedAlbedo, 0.5), [0, 0.9, 0], edgeTip[1], 1.05);
      stroke(
        j ? 2 : 1, offset(edgeTip, along, -width * 0.28), [edgeTip[0], edgeTip[1] + width * 0.07, edgeTip[2]],
        offset(edgeTip, along, width * 0.28), width * 0.15, topColour, light(topColour), 3, 0.1
      );
    }
  }
}
/* AN ORGAN PIPE CORAL: a heap of fine red pipes, upright side by side, with floors through it; its green-grey polyps
   open on the top */
function pipes(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5;
  heart(x, y - height * 0.1, y + height * 0.8, z, halfWidth * 1.6, albedo, 0.4);
  const polypBase = [0.5, 0.6, 0.46];
  hide([x, y + height * 0.1, z], halfWidth * 0.88, height * 0.8, 9, dark(albedo, 0.6), {ao: 0.4, low: 0.15});
  for (let i = 0; i < 62; i++) {
    const u = Math.sqrt((i + 0.5) / 62),
      angle = i * 2.4,
      radius = halfWidth * u,
      topY = y + height * (0.3 + 0.7 * Math.sqrt(1 - u * u * 0.86)) * between(0.93, 1.04),
      length = height * between(0.22, 0.42),
      point = [x + Math.cos(angle) * radius, topY, z + Math.sin(angle) * radius],
      colour = shade(
        vary(albedo, 0.22), norm([Math.cos(angle) * u, 0.5, Math.sin(angle) * u]), topY - length * 0.5,
        between(0.85, 1.12)
      );
    stroke(
      i % 3 ? (i % 2 ? 1 : 2) : 0.5, point, [point[0], topY - length * 0.5, point[2]],
      [point[0], topY - length, point[2]], height * 0.085, colour, light(colour), 0, 0.1
    );
    if (i % 2) {
      const polypShade = shade(vary(polypBase, 0.2), [0, 1, 0], topY, 1.05);
      dab(
        i % 4 === 1 ? 1 : 2, [point[0], topY + height * 0.02, point[2]], height * 0.045, polypShade, light(polypShade),
        0.3, 0.05
      );
    }
  }
}
/* A TOADSTOOL LEATHER CORAL: a smooth stout stalk, and a broad cap whose edge folds up and down, furred with fine
   polyps */
function toadstool(x, y, z, height, def, albedo) {
  const capRadius = height * def.w * 0.5,
    capY = y + height * 0.84,
    segments = 13,
    startAngle = R() * TAU,
    phase = R() * TAU,
    foldCount = 3 + Math.floor(R() * 3),
    tintedAlbedo = vary(albedo, 0.12);
  {
    const colour = shade(dark(tintedAlbedo, 0.85), [0, 0.4, 0], y + height * 0.35, 0.9),
      sunColour = shade(tintedAlbedo, [SUNH[0] * 0.7, 0.4, SUNH[2] * 0.7], y + height * 0.35, 0.95);
    stroke(0, [x, capY, z], [x, y + height * 0.4, z], [x, y - 0.1, z], height * 0.46, colour, light(colour), 0, 0);
    stroke(
      1, [x + SUNH[0] * height * 0.1, capY, z + SUNH[2] * height * 0.1],
      [x + SUNH[0] * height * 0.1, y + height * 0.4, z + SUNH[2] * height * 0.1],
      [x + SUNH[0] * height * 0.1, y, z + SUNH[2] * height * 0.1], height * 0.16, sunColour, light(sunColour), 0, 0.4
    );
  }
  const underColour = shade(dark(tintedAlbedo, 0.75), [0, -0.4, 0], capY, 0.62);
  disc(0, [x, capY - height * 0.05, z], capRadius * 0.86, underColour, light(underColour));
  const wave = angle => Math.sin(angle * foldCount + phase) * height * 0.1;
  for (let i = 0; i < segments; i++) {
    const angle = startAngle + (i / segments) * TAU,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      waveHeight = wave(angle),
      slope = wave(angle + 0.1) - wave(angle - 0.1),
      radius = capRadius * between(0.94, 1.06),
      lift = (i % 3) * 0.011,
      normal = norm([
        -cosAngle * (waveHeight > 0 ? 0.4 : -0.25) + sinAngle * slope * 2, 1,
        -sinAngle * (waveHeight > 0 ? 0.4 : -0.25) - cosAngle * slope * 2
      ]),
      colour = shade(
        vary(tintedAlbedo, 0.1), norm([cosAngle * 0.35 + normal[0] * 0.6, 0.85, sinAngle * 0.35 + normal[2] * 0.6]),
        capY, between(0.94, 1.08) * (waveHeight < 0 ? 0.88 : 1.04)
      );
    stroke(
      i % 2 ? 0.5 : 1, [x + cosAngle * radius, capY + waveHeight, z + sinAngle * radius],
      [x + cosAngle * radius * 0.6, capY + height * 0.1 + waveHeight * 0.35 + lift, z + sinAngle * radius * 0.6],
      [x + cosAngle * radius * 0.02, capY + height * 0.1 + lift, z + sinAngle * radius * 0.02], capRadius * 0.62,
      colour, light(colour), 0, 0.1, 0.1, 0, normal
    );
    /* the rim, thick and pale where it turns over */
    const nextAngle = angle + TAU / segments,
      rimColour = shade(pale(tintedAlbedo, 0.35), [cosAngle * 0.4, 0.75, sinAngle * 0.4], capY + waveHeight, 1.02);
    stroke(
      i % 2 ? 0.7 : 1,
      [x + cosAngle * radius, capY + waveHeight, z + sinAngle * radius],
      [
        x + Math.cos(angle + TAU / segments / 2) * radius * 1.03, capY + wave(angle + TAU / segments / 2),
        z + Math.sin(angle + TAU / segments / 2) * radius * 1.03
      ],
      [x + Math.cos(nextAngle) * radius, capY + wave(nextAngle), z + Math.sin(nextAngle) * radius],
      height * 0.075,
      rimColour,
      light(rimColour),
      0,
      0.15
    );
  }
  for (let i = 0; i < 46; i++) {
    const angle = i * 2.4,
      reach = Math.sqrt((i + 0.5) / 46) * 0.98,
      point = [
        x + Math.cos(angle) * capRadius * reach,
        capY + height * 0.1 * (1 - reach * reach) + wave(angle) * reach * reach + 0.01,
        z + Math.sin(angle) * capRadius * reach
      ],
      length = height * between(0.045, 0.075),
      colour = shade(pale(tintedAlbedo, 0.5), [0, 0.9, 0], point[1], between(0.95, 1.12));
    stroke(
      i % 4 ? 3 : 2, point, offset(point, UP_NORMAL, length * 0.5),
      offset(point, [between(-0.2, 0.2), 1, between(-0.2, 0.2)], length), height * 0.018, colour, light(colour), 0, 0.1,
      0.3, 0, null, length * 0.5
    );
  }
}
/* A CARNATION CORAL: a pale, glassy trunk that parts into boughs, each with a round head of bright polyps */
function posy(x, y, z, height, def, albedo, build, bloom) {
  const boughCount = 8,
    startAngle = R() * TAU,
    tintedAlbedo = bloom || albedo,
    trunkColour = mix3(def.trunk, tintedAlbedo, 0.15),
    halfWidth = height * def.w * 0.66,
    trunkShade = shade(trunkColour, [SUNH[0] * 0.5, 0.4, SUNH[2] * 0.5], y + height * 0.3, 0.9);
  /* a thick glassy trunk that parts into limbs, and on each a bunch of polyps: a tuft of flecks that stands and one
     that lies, so that a bunch has a breadth from above too, and the bunches close into one lobed crown over the limbs.
     Near by a few open polyps on each */
  stroke(
    0, [x, y + height * 0.6, z], [x + between(-0.05, 0.05) * height, y + height * 0.3, z], [x, y - 0.05, z],
    height * 0.21, trunkShade, light(trunkShade), 0, 0.1, 0.4
  );
  for (let i = 0; i < boughCount; i++) {
    const u = i ? Math.sqrt(between(0.15, 1)) : 0,
      angle = startAngle + i * 2.4,
      boughHeight = height * (i ? lerp(0.42, 0.88, (i * 0.618) % 1) * (1.1 - 0.2 * u) : 0.92),
      head = [x + Math.cos(angle) * halfWidth * 0.8 * u, y + boughHeight, z + Math.sin(angle) * halfWidth * 0.8 * u],
      foot = [x, y + boughHeight * between(0.3, 0.45), z];
    if (i) stroke(1, head, toward(head, foot, 0.5), foot, height * 0.1, trunkShade, light(trunkShade), 0, 0.1, 0.4);
    const radius = height * between(0.2, 0.27),
      bloomColour = vary(tintedAlbedo, 0.16),
      darkColour = shade(dark(bloomColour, 0.85), [0, 0.5, 0], head[1], 0.94),
      leafShape = leafage(3, radius * 2.2, radius * 0.26),
      turnAngle = R() * TAU,
      spreadX = Math.cos(turnAngle) * radius,
      spreadZ = Math.sin(turnAngle) * radius,
      topY = head[1] + radius * 0.3,
      topColour = shade(bloomColour, UP_NORMAL, topY, 1.06);
    stroke(
      0.5, [head[0], head[1] - radius, head[2]], head, [head[0], head[1] + radius, head[2]], radius * 2.1, darkColour,
      light(darkColour), leafShape, 0.1, 0.4, 0.05
    );
    stroke(
      0.7, [head[0] - spreadX, topY, head[2] - spreadZ], [head[0], topY, head[2]],
      [head[0] + spreadX, topY, head[2] + spreadZ], radius * 2, topColour, light(topColour), leafShape, 0.1, 0.4, 0.05,
      UP_NORMAL
    );
    for (let k = 0; k < 4; k++) {
      const angle = k * 2.4 + i,
        spread = between(0.5, 0.95),
        direction = norm([Math.cos(angle) * spread, between(-0.2, 1), Math.sin(angle) * spread]),
        point = offset(head, direction, radius * between(0.75, 1.05)),
        colour = shade(
          pale(bloomColour, between(0.1, 0.3)),
          norm([direction[0] * 0.6, direction[1] * 0.5 + 0.5, direction[2] * 0.6]), point[1], between(1, 1.15)
        );
      dab(k < 2 ? 1 : k, point, radius * between(0.15, 0.23), colour, vary(light(colour), 0.2), 0.45, 0.1);
    }
  }
}

/* A SEA FAN, and the gorgonians: branches in one plane, across the swell so that the water runs through it. ribs: how
   many leave its foot; veil: the fine net between them, as dry strokes of the brush that lie in the plane (how much of
   it); polyps: 1 fine white points on the rods, 2 their open polyps as a paler end */
function fan(x, y, z, height, def, albedo, build) {
  const angle = swellBearing + between(-0.3, 0.3) + (build.thin ? between(-0.5, 0.5) : 0),
    face = [Math.cos(angle), 0, Math.sin(angle)],
    along = norm(cross(face, UP_NORMAL)),
    halfWidth = height * def.w * 0.5,
    tintedAlbedo = vary(albedo, 0.12),
    foot = [x, y - 0.05, z],
    width = height * build.w;
  if (build.veil) {
    /* the net: a breath of its colour between the branches, through which the water shows: thin round touches that lie
       in its plane, one before the other */
    for (let i = 0; i < 3; i++) {
      const shift = i ? (i - 1.5) * 0.9 : 0,
        scale = i ? 0.62 : 1,
        colour = shade(
          vary(dark(tintedAlbedo, 0.8), 0.12), [SUNH[0] * 0.3, 0.5, SUNH[2] * 0.3], y + height * 0.6, 0.95
        ),
        planeShift = (i - 1) * 0.012,
        pointAt = fraction => [
          x + along[0] * halfWidth * shift + face[0] * planeShift, y + height * fraction,
          z + along[2] * halfWidth * shift + face[2] * planeShift
        ];
      stroke(
        i ? 0.5 : 0, pointAt(i ? 0.22 : 0.1), pointAt(i ? 0.5 : 0.55), pointAt(i ? 0.78 : 1), halfWidth * 2 * scale,
        colour, light(colour), 3, 0, 0.5, 0, face, 0, 0.3 + 0.16 * build.veil
      );
    }
  }
  const options = {
    ...build,
    f: face,
    knot: build.knot ? tintedAlbedo : 0,
    tip: build.polyps === 2 ? pale(tintedAlbedo, 0.4) : build.thin ? pale(tintedAlbedo, 0.1) : pale(tintedAlbedo, 0.22),
    tr: 0.25,
    bend: 0.1,
    up: build.up || 0.06,
    dots:
      build.polyps &&
      shade(build.polyps === 1 ? [0.9, 0.86, 0.82] : pale(tintedAlbedo, 0.4), [0, 0.8, 0], y + height * 0.7, 1.05)
  };
  const wood = mix3(tintedAlbedo, def.trunk, 0.35);
  /* the stem, then its ribs, spread like the fingers of a hand */
  const stem = offset(foot, [0, 1, 0], height * 0.16);
  {
    const colour = shade(wood, side(face), y + height * 0.1, 0.8);
    finger(0, stem, toward(stem, foot, 0.5), foot, width * 1.5, colour);
  }
  for (let i = 0; i < build.ribs; i++) {
    const spreadAt = build.ribs > 1 ? (i / (build.ribs - 1)) * 2 - 1 : 0,
      turn = spreadAt * (build.thin ? 0.75 : 0.95) * clamp(def.w, 0.6, 1.2) * between(0.9, 1.1),
      direction = norm([along[0] * Math.sin(turn), Math.cos(turn), along[2] * Math.sin(turn)]),
      length =
        height *
        (build.thin ? 0.36 : build.k > 2 ? 0.31 : 0.42) *
        (1 - 0.12 * spreadAt * spreadAt) *
        between(0.9, 1.1) *
        (build.up > 0.3 ? 0.8 : 1);
    branch(
      toward(foot, stem, between(0.75, 1)), direction, length, width, build.k, options, tintedAlbedo, i % 2 ? 0.5 : 0
    );
  }
  if (build.veil > 0.6)
    for (let i = 0; i < 16; i++) {
      /* near by, the meshes of the net */
      const shift = between(-0.9, 0.9),
        t = between(0.3, 0.9) * (1 - 0.35 * shift * shift),
        point = [x + along[0] * halfWidth * shift * t, y + height * t, z + along[2] * halfWidth * shift * t],
        angle = between(-1, 1),
        direction = [along[0] * Math.cos(angle), Math.sin(angle), along[2] * Math.cos(angle)],
        colour = shade(tintedAlbedo, [0, 0.7, 0], point[1], between(0.9, 1.15));
      stroke(
        3, offset(point, direction, height * 0.06), offset(point, UP_NORMAL, height * 0.008),
        offset(point, direction, -height * 0.06), height * 0.008, colour, colour, 1, 0.2, 0.4
      );
    }
}
/* A BOTTLEBRUSH CORAL: long stems that bow over with the water, with side branches on both sides like the barbs of a
   feather */
function feather(x, y, z, height, def, albedo, build) {
  const count = 3 + Math.floor(R() * 2),
    angle = swellBearing + between(-0.3, 0.3),
    swellX = Math.cos(angle),
    swellZ = Math.sin(angle),
    across = [-swellZ, 0, swellX];
  for (let i = 0; i < count; i++) {
    const spread = count > 1 ? (i / (count - 1)) * 2 - 1 : 0,
      stemHeight = height * (1 - 0.3 * Math.abs(spread)) * between(0.85, 1.02),
      foot = [x, y - 0.05, z],
      sideShift = spread * height * def.w * 0.36,
      top = [
        x + across[0] * sideShift + swellX * stemHeight * 0.2, y + stemHeight,
        z + across[2] * sideShift + swellZ * stemHeight * 0.2
      ],
      middle = [
        x + across[0] * sideShift * 0.45 + swellX * stemHeight * 0.01, y + stemHeight * 0.58,
        z + across[2] * sideShift * 0.45 + swellZ * stemHeight * 0.01
      ],
      tintedAlbedo = vary(albedo, 0.1),
      colour = shade(def.trunk, [swellX * 0.4, 0.6, swellZ * 0.4], y + stemHeight * 0.5, 0.95);
    stroke(0, foot, middle, top, 0.02 + height * 0.016, colour, light(colour), 1, 0.1, 0.2);
    {
      /* the barbs seen together from afar */
      const barbColour = shade(dark(tintedAlbedo, 0.9), [swellX * 0.3, 0.6, swellZ * 0.3], y + stemHeight * 0.6, 0.92);
      stroke(
        0.5, along(foot, middle, top, 0.2), along(foot, middle, top, 0.62), along(foot, middle, top, 1.02),
        stemHeight * 0.3, barbColour, light(barbColour), 2, 0.75, 0.45
      );
    }
    const barbCount = 13;
    for (let k = 0; k < barbCount * 2; k++) {
      const fraction = 0.16 + (0.82 * ((k >> 1) + 0.5)) / barbCount,
        sideSign = k % 2 ? 1 : -1,
        point = along(foot, middle, top, fraction),
        length = stemHeight * 0.21 * Math.sin(Math.PI * (0.18 + 0.75 * fraction)) * between(0.85, 1.15),
        tip = [
          point[0] + across[0] * sideSign * length * 0.8 + swellX * length * 0.3, point[1] + length * 0.62,
          point[2] + across[2] * sideSign * length * 0.8 + swellZ * length * 0.3
        ],
        colour = shade(
          vary(tintedAlbedo, 0.14),
          [across[0] * sideSign * 0.4 + swellX * 0.2, 0.7, across[2] * sideSign * 0.4 + swellZ * 0.2], point[1],
          between(0.92, 1.1)
        );
      stroke(
        k % 4 < 2 ? 1 : 2,
        point,
        [
          point[0] + across[0] * sideSign * length * 0.52 + swellX * length * 0.1, point[1] + length * 0.2,
          point[2] + across[2] * sideSign * length * 0.52 + swellZ * length * 0.1
        ],
        tip,
        0.014 + height * 0.014,
        colour,
        light(colour),
        2,
        0.2,
        0.45,
        0.05
      );
    }
  }
}
/* SEA WHIPS: unbranched stems from one foot, that bow with the water; curl: their ends coil */
function whips(x, y, z, height, def, albedo, build) {
  const count = build.n + Math.floor(between(-1, 2)),
    startAngle = R() * TAU;
  for (let i = 0; i < count; i++) {
    const angle = startAngle + i * 2.4,
      reach = height * def.w * between(0.15, 0.5),
      whipHeight = height * between(0.6, 1.02),
      bow = whipHeight * build.bow * between(0.3, 1),
      foot = [x + Math.cos(angle) * height * 0.04, y - 0.05, z + Math.sin(angle) * height * 0.04],
      top = [
        foot[0] + Math.cos(angle) * reach + Math.cos(swellBearing) * bow, y + whipHeight,
        foot[2] + Math.sin(angle) * reach + Math.sin(swellBearing) * bow
      ],
      middle = [
        foot[0] + Math.cos(angle) * reach * 0.75 + Math.cos(swellBearing) * bow * 0.2, y + whipHeight * 0.55,
        foot[2] + Math.sin(angle) * reach * 0.75 + Math.sin(swellBearing) * bow * 0.2
      ],
      tintedAlbedo = vary(albedo, 0.12),
      colour = shade(tintedAlbedo, side([Math.cos(angle), 0, Math.sin(angle)]), middle[1], between(0.85, 1.05)),
      width = 0.02 + height * build.w;
    finger(i < 2 ? 0 : 0.5, top, middle, foot, width, colour, {tr: 0.2});
    const lightColour = shade(pale(tintedAlbedo, 0.3), [SUNH[0] * 0.6, 0.6, SUNH[2] * 0.6], middle[1], 1.05),
      shift = [SUNH[0] * width * 0.2, 0, SUNH[2] * width * 0.2];
    stroke(
      1, offset(top, shift, 1), offset(middle, shift, 1), offset(foot, shift, 1), width * 0.4, lightColour,
      light(lightColour), 0, 0.5, 0.2
    );
    if (build.curl) {
      const curlSize = height * 0.09,
        swellX = Math.cos(swellBearing),
        swellZ = Math.sin(swellBearing);
      stroke(
        1, [top[0] + swellX * curlSize * 1.25, top[1] - curlSize * 0.55, top[2] + swellZ * curlSize * 1.25],
        [top[0] + swellX * curlSize * 0.95, top[1] + curlSize * 0.45, top[2] + swellZ * curlSize * 0.95], top,
        width * 0.85, colour, light(colour), 0, 0.1, 0.2
      );
      stroke(
        2, [top[0] + swellX * curlSize * 0.75, top[1] - curlSize * 0.4, top[2] + swellZ * curlSize * 0.75],
        [top[0] + swellX * curlSize * 1.1, top[1] - curlSize * 0.75, top[2] + swellZ * curlSize * 1.1],
        [top[0] + swellX * curlSize * 1.25, top[1] - curlSize * 0.5, top[2] + swellZ * curlSize * 1.25], width * 0.65,
        colour, light(colour), 0, 0.1, 0.2
      );
    }
    /* near by, its polyps: a fine fur along it */
    for (let k = 0; k < 9; k++) {
      const fraction = between(0.15, 1),
        point = along(top, middle, foot, 1 - fraction),
        angle = R() * TAU,
        tip = offset(point, [Math.cos(angle), 0.4, Math.sin(angle)], width * 1.1);
      stroke(
        3, point, toward(point, tip, 0.5), tip, 0.012 + height * 0.003, lightColour, light(lightColour), 1, 0.2, 0.4
      );
    }
  }
}
/* A LYRE GORGONIAN: a short stem that parts into two arms, which bow out and up as the arms of a lyre, and on them, side
   by side and in one plane across the swell, straight upright rods like the teeth of a comb */
function lyre(x, y, z, height, def, albedo, build) {
  const angle = swellBearing + between(-0.3, 0.3),
    side3 = [-Math.sin(angle), 0, Math.cos(angle)],
    halfWidth = height * def.w * 0.5,
    tintedAlbedo = vary(albedo, 0.12),
    width = height * build.w,
    foot = [x, y - 0.05, z],
    crotch = [x, y + height * 0.13, z],
    at = (out, up) => [x + side3[0] * out * halfWidth, y + up * height, z + side3[2] * out * halfWidth],
    colour = shade(mix3(tintedAlbedo, def.trunk, 0.4), side([Math.cos(angle), 0, Math.sin(angle)]), y + height * 0.15, 0.9);
  finger(0, crotch, toward(crotch, foot, 0.5), foot, width * 1.7, colour);
  for (let half = -1; half < 2; half += 2) {
    const tip = at(half, 0.5),
      bow = at(half * 0.6, 0.11),
      rods = 7;
    finger(0, tip, bow, crotch, width * 1.35, vary(colour, 0.1));
    for (let i = 0; i < rods; i++) {
      const share = (i + 0.7) / rods,
        base = along(crotch, bow, tip, share),
        top = y + height * (0.98 - 0.3 * share * share) * between(0.93, 1.04),
        end = [base[0] + side3[0] * half * height * 0.02, top, base[2] + side3[2] * half * height * 0.02],
        rodColour = shade(
          vary(tintedAlbedo, 0.16), side([Math.cos(angle), 0, Math.sin(angle)]), (base[1] + top) / 2, between(0.88, 1.12)
        );
      finger(i % 3 === 0 ? 0 : i % 3 === 1 ? 0.5 : 1, end, toward(base, end, 0.5), base, width * between(0.85, 1.05), rodColour, {tr: 0.25});
      /* near by, its open polyps: a pale fur along it */
      const polyps = shade(pale(tintedAlbedo, 0.6), [0, 0.8, 0], top, 1.05);
      stroke(3, toward(base, end, 0.12), toward(base, end, 0.55), end, width * 1.2, polyps, light(polyps), 0, 0.96, 0.3);
    }
  }
  /* the middle rod, on the crotch itself */
  const top = [x, y + height, z],
    middleColour = shade(vary(tintedAlbedo, 0.1), [0, 0.7, 0], y + height * 0.6);
  finger(0.5, top, toward(crotch, top, 0.5), crotch, width, middleColour, {tr: 0.25});
}
/* A FLEXIBLE LEATHER CORAL: a low spreading foot, and from it a mop of long limp fingers that hang over at their ends
   and stream with every wave */
function fingers(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    footY = y + height * 0.26,
    count = 40,
    startAngle = R() * TAU,
    tintedAlbedo = vary(albedo, 0.12);
  heart(x, y - height * 0.1, y + height * 0.42, z, halfWidth * 1.1, def.trunk, 0.6);
  hide([x, y + height * 0.02, z], halfWidth * 0.62, height * 0.32, 9, def.trunk, {ao: 0.4, low: 0.1});
  fringeFrom = footY;
  fringeLength = height * 0.62;
  fringeSway = gives(height * 0.9, y + height * 0.7);
  for (let i = 0; i < count; i++) {
    const reach = Math.sqrt((i + 0.4) / count),
      angle = startAngle + i * 2.4,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      root = [
        x + cosAngle * halfWidth * 0.5 * reach, footY - height * 0.16 * reach * reach, z + sinAngle * halfWidth * 0.5 * reach
      ],
      rise = height * (0.76 - 0.42 * reach * reach) * between(0.85, 1.1),
      out = halfWidth * (0.12 + 0.6 * reach) * between(0.8, 1.2),
      crest = [root[0] + cosAngle * out * 0.5, root[1] + rise * 0.98, root[2] + sinAngle * out * 0.5],
      tip = [root[0] + cosAngle * out, root[1] + rise * 0.8, root[2] + sinAngle * out],
      colour = shade(
        vary(tintedAlbedo, 0.16), norm([cosAngle * reach * 0.6, 0.7, sinAngle * reach * 0.6]), crest[1],
        between(0.86, 1.1) * lerp(1.04, 0.88, reach)
      );
    finger(i % 3 === 0 ? 0 : i % 3 === 1 ? 0.5 : 1, tip, crest, root, height * between(0.06, 0.08), colour, {tr: 0.35});
    if (i % 2) {
      const tipColour = shade(pale(tintedAlbedo, 0.35), [0, 0.9, 0], tip[1], 1.06);
      dab(i % 4 === 1 ? 2 : 3, tip, height * 0.034, tipColour, light(tipColour), 0.4, 0.05);
    }
  }
}
/* A FLOWERPOT CORAL: a hill of stone that is seldom seen, for by day its polyps stand far out of it on long stalks, side
   by side like a bed of daisies: each a round disc in a ring of short arms */
function flowerpot(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    stoneHeight = height * 0.62,
    count = 72,
    tintedAlbedo = vary(albedo, 0.1);
  heart(x, y - height * 0.15, y + stoneHeight * 0.9, z, halfWidth * 1.2, def.trunk, 0.6);
  hide([x, y, z], halfWidth * 0.78, stoneHeight, 14, def.trunk, {ao: 0.45, low: 0.15});
  const reachOut = height * 0.34,
    goes = gives(reachOut * 0.9, y + height);
  for (let i = 0; i < count; i++) {
    const u = 1 - ((i + 0.5) / count) * 0.92,
      ring = Math.sqrt(1 - u * u),
      angle = i * 2.4 + between(-0.2, 0.2),
      direction = norm([Math.cos(angle) * ring, u * 0.9 + 0.25, Math.sin(angle) * ring]),
      root = [
        x + Math.cos(angle) * ring * halfWidth * 0.74, y + u * stoneHeight * 0.96, z + Math.sin(angle) * ring * halfWidth * 0.74
      ],
      length = reachOut * between(0.75, 1.15),
      head = offset(root, direction, length),
      radius = height * between(0.1, 0.125),
      /* the stalk stands on the stone, which is still, and its head goes with the water: stalk and head as one */
      stalkColour = shade(dark(tintedAlbedo, 0.8), side(direction), root[1], between(0.8, 1)),
      discColour = shade(vary(tintedAlbedo, 0.14), norm([direction[0] * 0.5, 0.8, direction[2] * 0.5]), head[1], between(0.92, 1.1)),
      eyeColour = shade(pale(tintedAlbedo, 0.6), [0, 0.9, 0], head[1], 1.06);
    swellSway = 0;
    stroke(
      i % 2 ? 1 : 0.5, root, toward(root, head, 0.5), head, height * 0.03, stalkColour, light(stalkColour), 0, 0.1, 0.3, 0, null,
      goes
    );
    /* the head: a ring of arms as one round touch with a ragged edge, and its pale mouth */
    fringeSway = goes;
    fringeFrom = -1e6;
    const across = perpendicular(direction, null, 0);
    stroke(
      i % 2 ? 0.7 : 0.3, offset(head, across, -radius), offset(head, direction, radius * 0.2), offset(head, across, radius), radius * 2,
      discColour, light(discColour), leafage(3, radius * 2, radius * 0.5), 0.2, 0.35, 0.05
    );
    dab(i % 2 ? 2 : 1, offset(head, direction, radius * 0.25), radius * 0.27, eyeColour, light(eyeColour), 0.2, 0.1);
    fringeSway = 0;
  }
}
/* BLACK CORAL: a bush of fine plumes, white where it lives: branches that part, and on each end a soft feather */
function plume(x, y, z, height, def, albedo) {
  const startAngle = R() * TAU,
    count = 6,
    tintedAlbedo = vary(albedo, 0.08);
  {
    const colour = shade(tintedAlbedo, [0, 0.6, 0], y + height * 0.4, 0.85);
    stroke(
      0, [x, y + height * 0.2, z], [x, y + height * 0.55, z], [x, y + height * 0.95, z], height * def.w * 0.8, colour,
      light(colour), 3, 0.3, 0.4, 0, null, 0, 0.35
    );
  }
  const endFeather = (tip, direction, length, width) => {
    const across = perpendicular(direction, null, R() * TAU),
      colour = shade(
        vary(tintedAlbedo, 0.1), norm([direction[0] * 0.5, 0.7, direction[2] * 0.5]), tip[1], between(0.92, 1.1)
      ),
      startPoint = offset(tip, direction, -length * 0.6),
      endPoint = offset(offset(tip, direction, length * 0.55), [0, -1, 0], length * 0.12);
    stroke(
      1, startPoint, offset(toward(startPoint, endPoint, 0.5), across, length * 0.06), endPoint, length * 0.42, colour,
      light(colour), 2, 0.62, 0.45
    );
    for (let k = 0; k < 6; k++) {
      const point = toward(startPoint, endPoint, 0.15 + 0.14 * k),
        sign = k % 2 ? 1 : -1,
        barbTip = offset(offset(point, across, sign * length * 0.26), direction, length * 0.2),
        barbColour = shade(pale(tintedAlbedo, 0.3), [0, 0.8, 0], point[1], 1.05);
      stroke(3, point, toward(point, barbTip, 0.5), barbTip, height * 0.008, barbColour, barbColour, 1, 0.2, 0.4);
    }
  };
  for (let i = 0; i < count; i++) {
    const angle = startAngle + i * 2.4,
      reach = Math.sqrt((i + 0.4) / count),
      direction = norm([Math.cos(angle) * reach * def.w * 0.75, 0.75, Math.sin(angle) * reach * def.w * 0.75]);
    branch(
      [x, y - 0.04, z], direction, height * between(0.4, 0.52), height * 0.032, 1,
      {n: 3, an: 0.55, sk: 0.8, th: 0.7, up: 0.12, bend: 0.1, end: endFeather},
      mix3(tintedAlbedo, [0.3, 0.26, 0.22], 0.4), i < 3 ? 0 : 0.5
    );
  }
}

/* A BARREL SPONGE: a tub with ribs down its sides, widest above the middle, and the dark of its mouth; cup: a bird's
   nest sponge, a pale cup of glass threads that stands on a beard of them in the mud */
function barrel(x, y, z, height, def, albedo, build) {
  const halfWidth = height * def.w * 0.5 * between(0.9, 1.08),
    ribCount = build.cup ? 13 : 15,
    startAngle = R() * TAU,
    tintedAlbedo = vary(albedo, 0.12),
    mouthRatio = build.cup ? 0.78 : 0.6,
    bulge = build.cup ? 1.04 : 1.06;
  heart(x, y - height * 0.1, y + height * 0.95, z, halfWidth * 1.45, tintedAlbedo, 0.5);
  /* its wall, rib by rib: each lies on the side it faces */
  for (let i = 0; i < ribCount; i++) {
    const angle = startAngle + (i / ribCount) * TAU,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      ribHeight = height * between(0.96, 1.04),
      normal = norm([cosAngle, 0.08, sinAngle]),
      colour = shade(
        vary(tintedAlbedo, 0.14), norm([cosAngle * 0.9, 0.3, sinAngle * 0.9]), y + height * 0.5, between(0.9, 1.08)
      );
    stroke(
      i % 2 ? 0.5 : 0,
      [x + cosAngle * halfWidth * (mouthRatio + 0.1), y + ribHeight, z + sinAngle * halfWidth * (mouthRatio + 0.1)],
      [x + cosAngle * halfWidth * bulge, y + height * 0.52, z + sinAngle * halfWidth * bulge],
      [x + cosAngle * halfWidth * 0.62, y - 0.1, z + sinAngle * halfWidth * 0.62], halfWidth * 0.56, colour,
      light(colour), 0, 0.1, build.cup ? 0.25 : 0, 0, normal
    );
    /* the ridge of the rib, and the furrow beside it */
    const nextAngle = angle + (TAU / ribCount) * 0.5,
      ridgeColour = shade(
        pale(tintedAlbedo, 0.28), norm([cosAngle * 0.8, 0.5, sinAngle * 0.8]), y + height * 0.6, 1.04
      ),
      furrowColour = shade(
        dark(tintedAlbedo, 0.5), norm([Math.cos(nextAngle), 0.2, Math.sin(nextAngle)]), y + height * 0.5, 0.85
      ),
      rib = (angle, scale, colour, width, rank) =>
        stroke(
          rank,
          [
            x + Math.cos(angle) * halfWidth * (mouthRatio + 0.12) * scale, y + height * between(0.95, 1.02),
            z + Math.sin(angle) * halfWidth * (mouthRatio + 0.12) * scale
          ],
          [
            x + Math.cos(angle) * halfWidth * bulge * scale, y + height * 0.53,
            z + Math.sin(angle) * halfWidth * bulge * scale
          ],
          [
            x + Math.cos(angle) * halfWidth * 0.68 * scale, y + height * 0.06,
            z + Math.sin(angle) * halfWidth * 0.68 * scale
          ],
          width,
          colour,
          light(colour),
          0,
          0.4,
          0,
          0,
          [Math.cos(angle), 0.05, Math.sin(angle)]
        );
    if (!build.cup) {
      rib(angle, 1.06, ridgeColour, halfWidth * 0.13, 1);
      rib(nextAngle, 1.045, furrowColour, halfWidth * 0.07, 2);
    } else {
      const tip = [
        x + cosAngle * halfWidth * (mouthRatio + 0.22), y + ribHeight * 1.13,
        z + sinAngle * halfWidth * (mouthRatio + 0.22)
      ];
      stroke(
        i % 2 ? 2 : 3,
        [x + cosAngle * halfWidth * bulge, y + height * 0.6, z + sinAngle * halfWidth * bulge],
        [
          x + cosAngle * halfWidth * (mouthRatio + 0.2), y + height * 0.95,
          z + sinAngle * halfWidth * (mouthRatio + 0.2)
        ],
        tip,
        height * 0.014,
        ridgeColour,
        light(ridgeColour),
        1,
        0.3,
        0.4
      );
    }
  }
  /* the mouth: its rim, and the dark inside */
  const rimY = y + height * (build.cup ? 0.95 : 0.96),
    insideColour = shade(dark(tintedAlbedo, 0.5), [0, 0.6, 0], y + height * 0.6, 0.5);
  disc(0, [x, rimY, z], halfWidth * (mouthRatio + 0.08), insideColour, light(insideColour));
  const deepColour = times(insideColour, 0.55);
  disc(
    1, [x - SUNH[0] * halfWidth * 0.05, rimY + 0.012, z - SUNH[2] * halfWidth * 0.05], halfWidth * mouthRatio * 0.72,
    deepColour, light(deepColour)
  );
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * TAU,
      nextAngle = angle + (TAU / 9) * 1.1,
      radius = halfWidth * (mouthRatio + 0.1),
      rimColour = shade(pale(tintedAlbedo, 0.3), [0, 1, 0], rimY, 1.04),
      rimPoint = (angle, scale) => [
        x + Math.cos(angle) * radius * scale, y + height * between(0.97, 1.03), z + Math.sin(angle) * radius * scale
      ];
    stroke(
      i % 2 ? 1 : 0.7, rimPoint(angle, 1), rimPoint((angle + nextAngle) / 2, 1.03), rimPoint(nextAngle, 1),
      halfWidth * 0.13, rimColour, light(rimColour), 0, 0.25
    );
  }
  if (build.cup)
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.4,
        radius = halfWidth * between(0.4, 0.75),
        colour = shade(
          pale(tintedAlbedo, 0.4), [Math.cos(angle) * 0.4, 0.7, Math.sin(angle) * 0.4], y + height * 0.1,
          between(0.85, 1.05)
        );
      stroke(
        i % 2 ? 2 : 3, [x + Math.cos(angle) * radius, y + height * 0.3, z + Math.sin(angle) * radius],
        [x + Math.cos(angle) * radius * 1.35, y + height * 0.14, z + Math.sin(angle) * radius * 1.35],
        [x + Math.cos(angle) * radius * 1.7, y - 0.04, z + Math.sin(angle) * radius * 1.7], height * 0.016, colour,
        light(colour), 1, 0.4, 0.3
      );
    }
}
/* A PUFFBALL SPONGE: an orange ball with a knobbed skin, that sits on the rock */
function puff(x, y, z, height, def, albedo) {
  const radius = height * 0.5,
    centre = [x, y + height * 0.46, z];
  heart(x, y, y + height * 0.9, z, radius * 1.6, albedo, 0.6);
  hide(centre, radius * 1.05, radius, 24, albedo, {low: 0.8, ao: 0.45, dry: 0.04, big: 1.15});
  for (let i = 0; i < 26; i++) {
    const u = 1 - ((i + 0.5) / 26) * 1.6,
      ringRadius = Math.sqrt(1 - u * u),
      angle = i * 2.4,
      normal = [Math.cos(angle) * ringRadius, u, Math.sin(angle) * ringRadius],
      point = offset(centre, normal, radius * 1.06),
      colour = shade(pale(albedo, i % 2 ? 0.28 : 0.05), normal, point[1], i % 2 ? 1.06 : 0.86);
    disc(i < 12 ? 2 : 3, point, radius * between(0.09, 0.13), colour, light(colour), normal);
  }
}
/* A SEA ANEMONE: a soft column, a broad disc on it, and its fingers: the long crowded ones of a magnificent anemone
   with their bright ends, or the short rings round the open disc of a green one */
function tentacles(x, y, z, height, def, albedo, build) {
  const halfWidth = height * def.w * 0.5 * between(0.9, 1.1),
    count = build.n,
    discY = y + height * build.column,
    tintedAlbedo = vary(albedo, 0.1);
  {
    const colour = shade(def.trunk, [0, 0.35, 0], y + height * 0.25, 0.8),
      sunColour = shade(def.trunk, [SUNH[0] * 0.6, 0.6, SUNH[2] * 0.6], y + height * 0.3, 1);
    stroke(
      0, [x, discY + height * 0.04, z], [x, y + height * 0.2, z], [x, y - height * 0.2, z], halfWidth * 1.55, colour,
      light(colour), 0, 0.05, 0.15
    );
    for (let i = 0; i < 7; i++) {
      const angle = (i * TAU) / 7 + 1,
        normal = norm([Math.cos(angle), 0.2, Math.sin(angle)]);
      stroke(
        i % 2 ? 1 : 0.5, [x + normal[0] * halfWidth * 0.8, discY, z + normal[2] * halfWidth * 0.8],
        [x + normal[0] * halfWidth * 0.72, y + height * 0.25, z + normal[2] * halfWidth * 0.72],
        [x + normal[0] * halfWidth * 0.6, y - 0.05, z + normal[2] * halfWidth * 0.6], halfWidth * 0.95,
        vary(sunColour, 0.16), light(sunColour), 0, 0.05, 0.15, 0, normal
      );
    }
  }
  const discColour = shade(dark(tintedAlbedo, build.disc ? 0.95 : 0.55), [0, 1, 0], discY, build.disc ? 1 : 0.75);
  disc(0.5, [x, discY + height * 0.05, z], halfWidth * (build.disc ? 0.8 : 1), discColour, light(discColour));
  if (build.disc) {
    const mouthColour = shade(pale(tintedAlbedo, 0.35), UP_NORMAL, discY, 1.05);
    disc(2, [x, discY + height * 0.075, z], halfWidth * 0.16, mouthColour, light(mouthColour));
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * TAU,
        lipColour = shade(pale(tintedAlbedo, 0.25), UP_NORMAL, discY, 1.02);
      stroke(
        3, [x + Math.cos(angle) * halfWidth * 0.18, discY + height * 0.07, z + Math.sin(angle) * halfWidth * 0.18],
        [x + Math.cos(angle) * halfWidth * 0.38, discY + height * 0.075, z + Math.sin(angle) * halfWidth * 0.38],
        [x + Math.cos(angle) * halfWidth * 0.58, discY + height * 0.07, z + Math.sin(angle) * halfWidth * 0.58],
        halfWidth * 0.025, lipColour, lipColour, 0, 0.3, 0, 0, UP_NORMAL
      );
    }
  }
  fringeLength = height * build.len;
  fringeFrom = discY + height * 0.05;
  fringeSway = gives(fringeLength * (build.disc ? 0.7 : 1.5), discY);
  for (let i = 0; i < count; i++) {
    const reach = build.disc ? lerp(0.68, 1, (i % 3) / 2) : Math.sqrt((i + 0.5) / count),
      angle = i * 2.4,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      foot = [
        x + cosAngle * halfWidth * reach, discY + height * 0.05 * (1 - reach * reach), z + sinAngle * halfWidth * reach
      ],
      length = height * build.len * between(0.8, 1.2),
      outward = build.disc ? lerp(0.45, 0.95, (i % 3) / 2) : 0.15 + reach * 0.85,
      tip = [
        foot[0] + cosAngle * length * outward + between(-0.15, 0.15) * length,
        foot[1] + length * (1.05 - outward * 0.65),
        foot[2] + sinAngle * length * outward + between(-0.15, 0.15) * length
      ],
      middle = [
        foot[0] + cosAngle * length * outward * 0.35, foot[1] + length * (0.62 - outward * 0.1),
        foot[2] + sinAngle * length * outward * 0.35
      ],
      colour = shade(
        vary(tintedAlbedo, 0.14), norm([cosAngle * outward * 0.6, 0.75, sinAngle * outward * 0.6]), middle[1],
        between(0.85, 1.1) * (reach < 0.5 ? 0.95 : 1)
      ),
      width = height * (build.disc ? 0.085 : 0.1);
    if (build.disc) stroke(i % 2 ? 1 : 0.5, foot, middle, tip, width, colour, light(colour), 1, 0.05, 0.5);
    else finger(i % 2 ? 1 : 0.5, tip, middle, foot, width, colour, {tr: 0.4});
    if (!build.disc || i % 2) {
      const tipColour = shade(
        build.disc ? pale(tintedAlbedo, 0.35) : mix3(pale(tintedAlbedo, 0.55), [0.9, 0.8, 0.5], 0.2), [0, 0.9, 0],
        tip[1], 1.1
      );
      dab(
        i % 2 ? 2 : 0.7, toward(tip, middle, build.disc ? 0.06 : 0.03), width * (build.disc ? 0.3 : 0.56), tipColour,
        light(tipColour), 0.4, 0.1
      );
    }
  }
}

/* THE KELPS. The brown leaf lets the day through (tr). A blade leaves its stem at foot, goes out the way angle, length
   long, and droops by droop */
function blade(rank, foot, angle, length, width, droop, albedo, brightness = 1, loose = 0, rise = 0.1) {
  const cosAngle = Math.cos(angle),
    sinAngle = Math.sin(angle),
    middle = [foot[0] + cosAngle * length * 0.5, foot[1] + length * rise, foot[2] + sinAngle * length * 0.5],
    tip = [foot[0] + cosAngle * length * 0.93, foot[1] - length * droop, foot[2] + sinAngle * length * 0.93],
    colour = shade(
      vary(albedo, 0.2), norm([cosAngle * 0.4, 0.75, sinAngle * 0.4]), foot[1], brightness * between(0.86, 1.16)
    );
  stroke(rank, foot, middle, tip, width, colour, light(colour), 2, 0.22, 0.75, 0, null, loose);
}
/* the foot of a kelp: a knot of roots that grips the rock */
function holdfast(x, y, z, radius, albedo) {
  const colour = shade(albedo, [0, 0.3, 0], y + radius * 0.4, 0.6);
  stroke(
    0, [x, y + radius * 0.95, z], [x, y + radius * 0.35, z], [x, y - radius * 0.3, z], radius * 1.3, colour,
    light(colour), 0, 0.15
  );
  for (let i = 0; i < 7; i++) {
    const angle = i * 0.9 + between(-0.2, 0.2),
      length = radius * between(0.9, 1.4),
      colour = shade(albedo, [Math.cos(angle) * 0.6, 0.5, Math.sin(angle) * 0.6], y, between(0.75, 1.05));
    stroke(
      i % 2 ? 2 : 1, [x, y + radius * between(0.5, 0.9), z],
      [x + Math.cos(angle) * length * 0.7, y + radius * 0.35, z + Math.sin(angle) * length * 0.7],
      [x + Math.cos(angle) * length, y - 0.06, z + Math.sin(angle) * length], radius * 0.2, colour, light(colour), 1,
      0.2
    );
  }
}
/* GIANT KELP: ropes that wind up from one foot toward the day, blades all along them, each on its small float,
   streaming with the water; at the surface the ropes lie over and go on under it */
function giant(x, y, z, height, def, albedo) {
  const room = Math.max(kelpTop() - 0.7 - y, 2),
    usedHeight = Math.min(height, room),
    atSurface = usedHeight >= room - 0.01,
    ropeCount = 2 + Math.floor(R() * 2),
    swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing),
    startAngle = R() * TAU,
    twist = between(1.5, 3) * (R() < 0.5 ? 1 : -1);
  plantHeight = usedHeight;
  swellSway = gives(usedHeight * 0.12, y + usedHeight);
  holdfast(x, y, z, 0.45, def.trunk);
  for (let rope = 0; rope < ropeCount; rope++) {
    const ropeHeight = usedHeight * (rope ? between(0.55, 0.96) : 1),
      phase = startAngle + (rope * TAU) / ropeCount,
      lean = usedHeight * between(0.06, 0.13);
    /* where the rope is at a share t of its way: it winds round the others and leans with the water */
    const ropeAt = t => {
      const radius = 0.12 + 0.42 * Math.sin(Math.min(1, t * 1.2) * 1.57),
        angle = phase + twist * t;
      return [
        x + Math.cos(angle) * radius + swellX * lean * t * t, y + ropeHeight * t,
        z + Math.sin(angle) * radius + swellZ * lean * t * t
      ];
    };
    const ropeColour = shade(def.trunk, [0, 0.5, 0], y + ropeHeight * 0.5, between(0.85, 1.05)),
      segments = 3;
    for (let i = 0; i < segments; i++)
      stroke(
        rope ? 0.5 : 0, ropeAt(i / segments), ropeAt((i + 0.5) / segments), ropeAt((i + 1.04) / segments), 0.07,
        ropeColour, light(ropeColour), 0, 0.05, 0.3
      );
    /* round land the water is lower and the eye nearer: more blades, and smaller ones, on each rope */
    const bladeCount = Math.round(W.under ? 5 + ropeHeight * 0.78 : 6 + ropeHeight * 1.7),
      bladeLength = W.under ? 0.92 + height * 0.022 : 0.86;
    let side = rope % 2 ? 1 : -1;
    for (let i = 0; i < bladeCount; i++) {
      const t = 0.07 + 0.92 * Math.pow((i + between(0.2, 0.8)) / bladeCount, 0.9),
        point = ropeAt(t);
      side = -side;
      const angle = swellBearing + side * between(0.35, 1.35),
        length = bladeLength * between(0.75, 1.2) * (t < 0.15 ? 0.7 : 1);
      blade(
        i % 3 === 0 ? 0.5 : i % 3 === 1 ? 1 : 2, point, angle, length, length * 0.23, between(0.05, 0.4), albedo,
        lerp(0.85, 1.06, t), 0.3, between(0.04, 0.16)
      );
      if (i % 2) {
        const floatColour = shade(light(albedo), [0, 0.8, 0], point[1], 1.1),
          floatSize = 0.11;
        stroke(
          3, point, offset(point, [Math.cos(angle), 0.1, Math.sin(angle)], floatSize),
          offset(point, [Math.cos(angle), 0.15, Math.sin(angle)], floatSize * 2.2), 0.085, floatColour,
          light(floatColour), 2, 0, 0.5
        );
      }
    }
    if (atSurface && rope < 2) {
      /* the canopy */
      const ropeTop = ropeAt(1),
        fan = between(-0.5, 0.5),
        canopyLength = usedHeight * between(0.16, 0.28) * (W.under ? 1 : 1.9),
        canopyBlades = W.under ? 7 : 13,
        tip = [
          ropeTop[0] + Math.cos(swellBearing + fan) * canopyLength, kelpTop() - 0.75 + between(-0.2, 0.1),
          ropeTop[2] + Math.sin(swellBearing + fan) * canopyLength
        ],
        middle = [lerp(ropeTop[0], tip[0], 0.45), ropeTop[1] + 0.12, lerp(ropeTop[2], tip[2], 0.45)];
      stroke(0.5, ropeTop, middle, tip, 0.07, ropeColour, light(ropeColour), 0, 0.1, 0.4, 0, null, 0.3);
      for (let i = 0; i < canopyBlades; i++) {
        const point = along(ropeTop, middle, tip, (i + 0.6) / canopyBlades),
          length = bladeLength * between(0.7, 1.1);
        blade(
          i % 2 ? 1 : 0.5, point, swellBearing + fan + (i % 2 ? 1 : -1) * between(0.3, 1.1), length, length * 0.24,
          between(0.1, 0.4), albedo, 1.1, 0.4, 0
        );
      }
    }
  }
}
/* BULL KELP: one long bare stem that grows thicker upward to a single round float, and from that a sheaf of long
   ribbons that stream with the water */
function bull(x, y, z, height, def, albedo) {
  const room = Math.max(kelpTop() - 0.9 - y, 2),
    usedHeight = Math.min(height, room),
    swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing),
    lean = usedHeight * between(0.08, 0.18),
    wobbleAngle = R() * TAU,
    wobble = usedHeight * between(0.01, 0.03);
  plantHeight = usedHeight;
  swellSway = gives(usedHeight * 0.15, y + usedHeight);
  holdfast(x, y, z, 0.3, def.trunk);
  const stemAt = t => [
    x + swellX * lean * t * t + Math.cos(wobbleAngle) * wobble * Math.sin(t * 3.1), y + usedHeight * t,
    z + swellZ * lean * t * t + Math.sin(wobbleAngle) * wobble * Math.sin(t * 3.1)
  ],
    stemColour = shade(def.trunk, [SUNH[0] * 0.4, 0.5, SUNH[2] * 0.4], y + usedHeight * 0.5, 1);
  for (let i = 0; i < 3; i++)
    stroke(
      0, stemAt(i / 3), stemAt((i + 0.5) / 3), stemAt(Math.min(1, (i + 1.03) / 3)), 0.07 + 0.028 * i, stemColour,
      light(stemColour), 0, 0.05, 0.3
    );
  const top = stemAt(1),
    floatColour = shade(light(albedo), [0, 0.6, 0], top[1], 1.05),
    highlightColour = shade(pale(albedo, 0.35), [SUNH[0] * 0.5, 0.9, SUNH[2] * 0.5], top[1] + 0.2, 1.12);
  stroke(
    0, [top[0], top[1] + 0.3, top[2]], [top[0], top[1] + 0.02, top[2]], [top[0], top[1] - 0.5, top[2]], 0.36,
    floatColour, light(floatColour), 0, 0.05, 0.35
  );
  stroke(
    1, [top[0] + SUNH[0] * 0.06, top[1] + 0.24, top[2] + SUNH[2] * 0.06],
    [top[0] + SUNH[0] * 0.06, top[1] + 0.1, top[2] + SUNH[2] * 0.06],
    [top[0] + SUNH[0] * 0.06, top[1] - 0.05, top[2] + SUNH[2] * 0.06], 0.13, highlightColour, light(highlightColour), 3,
    0.1, 0.3
  );
  const ribbonCount = 13,
    ribbonFoot = [top[0], top[1] + 0.22, top[2]];
  for (let i = 0; i < ribbonCount; i++) {
    const angle = swellBearing + (i / (ribbonCount - 1) - 0.5) * 2.3 + between(-0.15, 0.15),
      length = height * between(0.2, 0.31),
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      droop = between(0.06, 0.5),
      halfLength = length * 0.5,
      middle = [
        ribbonFoot[0] + cosAngle * halfLength * 0.55, Math.min(ribbonFoot[1] + length * 0.05, kelpTop() - 0.3),
        ribbonFoot[2] + sinAngle * halfLength * 0.55
      ],
      tip = [
        ribbonFoot[0] + cosAngle * halfLength, ribbonFoot[1] - droop * length * 0.22,
        ribbonFoot[2] + sinAngle * halfLength
      ],
      farTip = [
        tip[0] + cosAngle * halfLength * 0.75 + swellX * halfLength * 0.2, tip[1] - length * droop * 0.55,
        tip[2] + sinAngle * halfLength * 0.75 + swellZ * halfLength * 0.2
      ],
      farMiddle = [
        lerp(tip[0], farTip[0], 0.5), lerp(tip[1], farTip[1], 0.5) + length * 0.06 * (i % 2 ? 1 : -1),
        lerp(tip[2], farTip[2], 0.5)
      ];
    const colour = shade(
      vary(albedo, 0.22), norm([cosAngle * 0.4, 0.75, sinAngle * 0.4]), ribbonFoot[1], between(0.85, 1.18)
    ),
      width = 0.16 + height * 0.006;
    stroke(i % 2 ? 1 : 0.5, ribbonFoot, middle, tip, width, colour, light(colour), 2, 0.08, 0.75);
    const point = along(ribbonFoot, middle, tip, 0.72);
    stroke(
      i % 2 ? 1 : 0.5, point, toward(point, farMiddle, 0.75), farTip, width * 0.95, colour, light(colour), 2, 0.2, 0.75,
      0, null, 0.7
    );
  }
}
/* FEATHER BOA: long straps from one foot, rising and bowing over with the water, fringed on both sides with small
   blades and floats */
function boa(x, y, z, height, def, albedo) {
  const count = 5 + Math.floor(R() * 2),
    swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing),
    across = [-swellZ, 0, swellX];
  holdfast(x, y, z, 0.22, def.trunk);
  for (let i = 0; i < count; i++) {
    const spread = ((i + 0.5) / count) * 2 - 1,
      strapHeight = height * between(0.6, 1.02),
      lean = strapHeight * between(0.12, 0.34),
      sideShift = spread * strapHeight * 0.24,
      foot = [x, y, z],
      top = [
        x + swellX * lean + across[0] * sideShift, y + strapHeight * between(0.82, 1),
        z + swellZ * lean + across[2] * sideShift
      ],
      middle = [
        x + swellX * lean * 0.12 + across[0] * sideShift * 0.5, y + strapHeight * 0.6,
        z + swellZ * lean * 0.12 + across[2] * sideShift * 0.5
      ],
      strapColour = shade(def.trunk, [swellX * 0.3, 0.6, swellZ * 0.3], y + strapHeight * 0.5, 0.95);
    {
      const barbColour = shade(dark(albedo, 0.9), [swellX * 0.3, 0.6, swellZ * 0.3], y + strapHeight * 0.55, 0.9);
      stroke(
        i % 2 ? 0.5 : 0, along(foot, middle, top, 0.08), along(foot, middle, top, 0.55), top, height * 0.085,
        barbColour, light(barbColour), 2, 0.7, 0.5
      );
    }
    stroke(i % 2 ? 0.5 : 0, foot, middle, top, 0.035 + height * 0.005, strapColour, light(strapColour), 0, 0.1, 0.3);
    const fringeCount = 11;
    for (let k = 0; k < fringeCount * 2; k++) {
      const fraction = 0.08 + (0.92 * ((k >> 1) + 0.5)) / fringeCount,
        sideSign = k % 2 ? 1 : -1,
        point = along(foot, middle, top, fraction),
        length = height * between(0.05, 0.085) * (1.15 - 0.4 * fraction),
        tip = [
          point[0] + across[0] * sideSign * length * 0.85 + swellX * length * 0.35,
          point[1] + length * between(-0.25, 0.4),
          point[2] + across[2] * sideSign * length * 0.85 + swellZ * length * 0.35
        ],
        colour = shade(
          vary(albedo, 0.26), [across[0] * sideSign * 0.4, 0.7, across[2] * sideSign * 0.4], point[1],
          between(0.85, 1.2)
        );
      stroke(
        k % 4 < 2 ? 1 : 2,
        point,
        [
          point[0] + across[0] * sideSign * length * 0.45 + swellX * length * 0.1, point[1] + length * 0.16,
          point[2] + across[2] * sideSign * length * 0.45 + swellZ * length * 0.1
        ],
        tip,
        length * 0.34,
        colour,
        light(colour),
        2,
        0.1,
        0.7,
        0,
        null,
        length * 0.5
      );
      if (k % 7 === 3) {
        const floatColour = shade(light(albedo), [0, 0.8, 0], point[1], 1.1);
        dab(3, offset(point, across, sideSign * 0.06), 0.045, floatColour, light(floatColour), 0.5, 0);
      }
    }
  }
}
/* GOLDEN KELP: a stiff stem that stands by itself, and on it one broad leaf split into straps like the fingers of a
   hand, golden where it begins */
function handKelp(x, y, z, height, def, albedo) {
  const stemHeight = height * 0.5,
    swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing),
    foot = [x, y - 0.05, z],
    top = [x + swellX * height * 0.04, y + stemHeight, z + swellZ * height * 0.04],
    colour = shade(def.trunk, [SUNH[0] * 0.5, 0.5, SUNH[2] * 0.5], y + stemHeight * 0.5, 0.95);
  holdfast(x, y, z, height * 0.07, def.trunk);
  stroke(0, foot, toward(foot, top, 0.5), top, 0.035 + height * 0.013, colour, light(colour), 0, 0.05, 0.2);
  const gold = mix3(albedo, [0.92, 0.68, 0.2], 0.55),
    count = 9;
  for (let i = 0; i < count; i++) {
    const spread = (i / (count - 1)) * 2 - 1,
      angle = swellBearing + spread * 1.35,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      length = height * between(0.42, 0.6) * (1 - 0.2 * spread * spread),
      tip = [
        top[0] + cosAngle * length * 0.75, top[1] + length * between(-0.12, 0.28), top[2] + sinAngle * length * 0.75
      ],
      middle = [
        top[0] + cosAngle * length * 0.36, top[1] + length * (0.4 - 0.1 * Math.abs(spread)),
        top[2] + sinAngle * length * 0.36
      ],
      colour = shade(vary(albedo, 0.18), norm([cosAngle * 0.4, 0.7, sinAngle * 0.4]), middle[1], between(0.88, 1.14));
    stroke(
      i % 2 ? 0.5 : 0, top, middle, tip, height * 0.072, colour, light(colour), 2, 0.15, 0.75, 0, null, height * 0.1
    );
  }
  const goldColour = shade(gold, [0, 0.8, 0], top[1] + height * 0.08, 1.08);
  for (let i = 0; i < 3; i++) {
    const angle = swellBearing + (i - 1) * 0.8;
    stroke(
      i === 1 ? 0.5 : 1, [top[0], top[1] - height * 0.02, top[2]],
      [top[0] + Math.cos(angle) * height * 0.07, top[1] + height * 0.08, top[2] + Math.sin(angle) * height * 0.07],
      [top[0] + Math.cos(angle) * height * 0.16, top[1] + height * 0.16, top[2] + Math.sin(angle) * height * 0.16],
      height * 0.07, goldColour, light(goldColour), 2, 0.1, 0.6
    );
  }
}
/* A SOUTHERN SEA PALM: a stem that forks at its top into two short arms, each with a tuft of toothed straps that arch
   over */
function seaPalm(x, y, z, height, def, albedo) {
  const startAngle = R() * TAU,
    fork = [x + Math.cos(swellBearing) * height * 0.05, y + height * 0.58, z + Math.sin(swellBearing) * height * 0.05],
    colour = shade(def.trunk, [SUNH[0] * 0.5, 0.45, SUNH[2] * 0.5], y + height * 0.3, 0.95);
  holdfast(x, y, z, height * 0.1, def.trunk);
  stroke(
    0, fork, [lerp(x, fork[0], 0.35), y + height * 0.3, lerp(z, fork[2], 0.35)], [x, y - 0.05, z], height * 0.05,
    colour, light(colour), 0, 0.05, 0.1
  );
  for (let arm = 0; arm < 2; arm++) {
    const armAngle = startAngle + arm * Math.PI,
      armTop = [
        fork[0] + Math.cos(armAngle) * height * 0.16, fork[1] + height * 0.16,
        fork[2] + Math.sin(armAngle) * height * 0.16
      ];
    stroke(
      0.5,
      armTop,
      [
        fork[0] + Math.cos(armAngle) * height * 0.1, fork[1] + height * 0.06,
        fork[2] + Math.sin(armAngle) * height * 0.1
      ],
      fork,
      height * 0.042,
      colour,
      light(colour),
      0,
      0.05,
      0.1
    );
    const count = 11;
    for (let i = 0; i < count; i++) {
      const strapAngle = armAngle + (i / count - 0.5) * 5 + between(-0.2, 0.2),
        length = height * def.w * between(0.75, 1.1),
        isHigh = i % 3 === 0,
        cosAngle = Math.cos(strapAngle),
        sinAngle = Math.sin(strapAngle),
        middle = [
          armTop[0] + cosAngle * length * 0.42, armTop[1] + length * (isHigh ? 0.42 : 0.24),
          armTop[2] + sinAngle * length * 0.42
        ],
        tip = [
          armTop[0] + cosAngle * length * (isHigh ? 0.72 : 0.86), armTop[1] + length * (isHigh ? 0.2 : -0.32),
          armTop[2] + sinAngle * length * (isHigh ? 0.72 : 0.86)
        ],
        colour = shade(
          vary(albedo, 0.2), norm([cosAngle * 0.45, 0.75, sinAngle * 0.45]), middle[1], between(0.85, 1.18)
        );
      stroke(
        i % 2 ? 1 : 0.5, armTop, middle, tip, length * 0.15, colour, light(colour), 2, 0.15, 0.7, 0, null,
        length * 0.3
      );
      const lightColour = shade(pale(albedo, 0.2), [cosAngle * 0.3, 0.9, sinAngle * 0.3], middle[1], 1.05);
      stroke(
        3, toward(armTop, middle, 0.3), offset(middle, UP_NORMAL, length * 0.012), toward(middle, tip, 0.8),
        length * 0.03, lightColour, light(lightColour), 1, 0.2, 0.5, 0, null, length * 0.2
      );
    }
  }
}

/* ELKHORN: stout limbs, broad and flat as the palm of an antler, that lean out and up over the light from one foot, each
   parting at its end into fingers with a pale growing edge */
function elkhorn(x, y, z, height, def, albedo) {
  const startAngle = R() * TAU,
    limbCount = 7,
    edge = mix3(pale(albedo, 0.65), [1, 0.93, 0.74], 0.4);
  heart(x, y - height * 0.1, y + height * 0.5, z, height * 0.4, albedo, 0.55);
  for (let i = 0; i < limbCount; i++) {
    const angle = startAngle + (i / limbCount) * TAU + between(-0.25, 0.25),
      steep = i % 3 === 0 ? between(0.75, 1) : between(0.4, 0.7),
      reach = height * def.w * 0.5 * (1.15 - steep * 0.55),
      out = [Math.cos(angle), 0, Math.sin(angle)],
      across = [-out[2], 0, out[0]],
      foot = [x + out[0] * height * 0.04, y - 0.06, z + out[2] * height * 0.04],
      palm = [x + out[0] * reach * 0.66, y + height * steep * 0.72, z + out[2] * reach * 0.66],
      middle = [x + out[0] * reach * 0.26, y + height * steep * 0.44, z + out[2] * reach * 0.26],
      colour = shade(vary(albedo, 0.16), norm([out[0] * 0.5, 0.7, out[2] * 0.5]), palm[1], between(0.88, 1.06)),
      under = shade(dark(albedo, 0.55), [out[0] * 0.4, 0.3, out[2] * 0.4], middle[1], 0.85);
    stroke(
      0, offset(palm, UP_NORMAL, -height * 0.05), offset(middle, UP_NORMAL, -height * 0.05), foot, height * 0.17,
      under, light(under), 0, 0.15
    );
    stroke(0.5, palm, middle, foot, height * 0.15, colour, light(colour), 0, 0.15);
    const fingerCount = 4;
    for (let k = 0; k < fingerCount; k++) {
      const spread = (k / (fingerCount - 1)) * 2 - 1 + between(-0.12, 0.12),
        length = height * between(0.2, 0.32) * (1 - 0.18 * Math.abs(spread)),
        root = offset(palm, across, spread * height * 0.13),
        tip = [
          root[0] + (out[0] * 0.75 + across[0] * spread * 0.75) * length, root[1] + length * (0.16 + steep * 0.4),
          root[2] + (out[2] * 0.75 + across[2] * spread * 0.75) * length
        ],
        bow = offset(toward(root, tip, 0.5), UP_NORMAL, -length * 0.06),
        fingerColour = shade(vary(albedo, 0.18), norm([out[0] * 0.4, 0.85, out[2] * 0.4]), tip[1], between(0.95, 1.12)),
        edgeColour = shade(edge, norm([out[0] * 0.3, 0.9, out[2] * 0.3]), tip[1], 1.06);
      finger(
        k % 2 ? 1 : 0.5, tip, bow, offset(root, out, -height * 0.1), height * 0.15, fingerColour, {dry: 0.18}
      );
      finger(
        k % 2 ? 0.7 : 1, offset(tip, UP_NORMAL, height * 0.008), toward(tip, bow, 0.16), toward(tip, bow, 0.34),
        height * 0.1, edgeColour, {dry: 0.45}
      );
    }
    /* the cups of its animals, as a grain along the limb */
    for (let k = 0; k < 5; k++) {
      const grainColour = shade(pale(albedo, 0.3), [out[0] * 0.3, 0.9, out[2] * 0.3], palm[1], 1.08);
      dab(
        3, offset(toward(middle, palm, between(0.1, 1.3)), across, between(-0.05, 0.05) * height), height * 0.012,
        grainColour
      );
    }
  }
}
/* TUBES AND PILLARS: a cluster of them from one foot. hollow: a tube sponge, each with its dark mouth and pale rim; not:
   a pillar coral, tapering to a round top, and furred by day with its open animals. n: how many, w: how thick (of the
   height), lean: how far they part */
function columns(x, y, z, height, def, albedo, build) {
  const startAngle = R() * TAU,
    count = build.n;
  for (let i = 0; i < count; i++) {
    const u = Math.sqrt(i / count),
      angle = startAngle + i * 2.4,
      out = [Math.cos(angle) * u, 0, Math.sin(angle) * u],
      tall = height * (1 - 0.5 * u * u) * between(0.86, 1.04),
      foot = [x + out[0] * height * build.foot, y - 0.05, z + out[2] * height * build.foot],
      top = [
        foot[0] + out[0] * tall * build.lean + between(-0.03, 0.03) * tall, y + tall,
        foot[2] + out[2] * tall * build.lean + between(-0.03, 0.03) * tall
      ],
      middle = offset(toward(foot, top, 0.5), out, -tall * build.lean * 0.16),
      width = height * build.w * between(0.85, 1.15),
      tint = vary(albedo, 0.14),
      facing = norm([out[0] * 0.5 + SUNH[0] * 0.2, 0.42, out[2] * 0.5 + SUNH[2] * 0.2]),
      colour = shade(tint, facing, middle[1], between(0.9, 1.05)),
      lightColour = shade(pale(tint, 0.25), [SUNH[0] * 0.8, 0.55, SUNH[2] * 0.8], middle[1], 1.06),
      darkColour = shade(dark(tint, 0.68), [-SUNH[0] * 0.5, 0.3, -SUNH[2] * 0.5], middle[1], 0.85),
      toSun = [SUNH[0] * width * 0.24, 0, SUNH[2] * width * 0.24],
      shifted = (point, factor) => [point[0] + toSun[0] * factor, point[1], point[2] + toSun[2] * factor];
    stroke(
      0, shifted(top, -0.8), shifted(middle, -0.8), shifted(foot, -0.8), width, darkColour, light(darkColour), 0, 0.12
    );
    stroke(0, top, middle, foot, width, colour, light(colour), 0, 0.14);
    stroke(
      1, shifted(toward(top, middle, 0.06), 1), shifted(middle, 1), shifted(toward(foot, middle, 0.3), 1),
      width * 0.4, lightColour, light(lightColour), 0, 0.4
    );
    if (build.hollow) {
      const rim = shade(pale(tint, 0.42), UP_NORMAL, top[1], 1.08),
        inside = shade(dark(tint, 0.35), [0, 0.5, 0], top[1], 0.6);
      disc(0.5, offset(top, UP_NORMAL, 0.004), width * 0.54, rim, light(rim));
      disc(0.6, offset(top, UP_NORMAL, 0.012), width * 0.36, inside, light(inside));
    } else {
      const fur = Math.round(6 + tall * 5);
      for (let k = 0; k < fur; k++) {
        const t = between(0.12, 1),
          turn = R() * TAU,
          normal = [Math.cos(turn), 0.3, Math.sin(turn)],
          point = offset(along(foot, middle, top, t), normal, width * 0.4),
          furColour = shade(pale(tint, between(0.15, 0.4)), norm(normal), point[1], between(0.95, 1.12));
        stroke(
          k % 3 ? 2 : 1, offset(point, normal, -width * 0.12), point, offset(point, normal, width * 0.2), width * 0.22,
          furColour, light(furColour), 1, 0.3, 0.3
        );
      }
    }
  }
}
/* SEAWEED THAT STANDS AS A SHRUB (sargassum, cystoseira): stems from one foot that rise on their floats and lie over with
   the water, leafy all the way up */
function weedBush(x, y, z, height, def, albedo, build) {
  const startAngle = R() * TAU,
    stems = build.stems,
    swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing);
  heart(x, y - height * 0.05, y + height * 0.45, z, height * def.w * 0.5, albedo, 0.5);
  for (let i = 0; i < stems; i++) {
    const u = Math.sqrt((i + 0.4) / stems),
      angle = startAngle + i * 2.4,
      tall = height * (1 - 0.35 * u) * between(0.85, 1.05),
      spread = height * def.w * 0.5 * u,
      foot = [x + Math.cos(angle) * spread * 0.2, y - 0.04, z + Math.sin(angle) * spread * 0.2],
      top = [
        x + Math.cos(angle) * spread + swellX * tall * 0.16, y + tall, z + Math.sin(angle) * spread + swellZ * tall * 0.16
      ],
      middle = [
        x + Math.cos(angle) * spread * 0.62 + swellX * tall * 0.03, y + tall * 0.52,
        z + Math.sin(angle) * spread * 0.62 + swellZ * tall * 0.03
      ],
      stemColour = shade(def.trunk, [0, 0.6, 0], middle[1], 0.95);
    stroke(i % 2 ? 0.5 : 0, foot, middle, top, 0.02 + height * 0.007, stemColour, light(stemColour), 0, 0.2, 0.3);
    for (let k = 0; k < build.leaves; k++) {
      const t = (k + between(0.4, 1)) / build.leaves,
        point = along(foot, middle, top, t),
        turn = angle + k * 2.4,
        length = height * build.leaf * between(0.8, 1.25) * (1.15 - t * 0.5),
        tip = [
          point[0] + (Math.cos(turn) * 0.8 + swellX * 0.35) * length, point[1] + length * between(0.35, 0.75),
          point[2] + (Math.sin(turn) * 0.8 + swellZ * 0.35) * length
        ],
        colour = shade(
          vary(mix3(albedo, pale(albedo, 0.3), t * 0.5), 0.22), norm([Math.cos(turn) * 0.4, 0.75, Math.sin(turn) * 0.4]),
          tip[1], lerp(0.72, 1.12, t)
        );
      stroke(
        k % 3 === 0 ? 0.5 : k % 3 === 1 ? 1 : 2, point, toward(point, tip, 0.5), tip, length * build.broad, colour,
        light(colour), 2, 0.25, 0.7
      );
      if (build.floats && k % 3 === 1) {
        const floatColour = shade(pale(albedo, 0.35), [0, 0.8, 0], point[1], 1.1);
        dab(3, offset(point, [Math.cos(turn), 0.5, Math.sin(turn)], length * 0.25), height * 0.012, floatColour);
      }
    }
  }
}
/* A FAN WORM: a slender tube, and out of its mouth a crown of banded feathers wound in a spiral */
function fanWorm(x, y, z, height, def, albedo) {
  const swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing);
  for (let worm = 0; worm < 3; worm++) {
    const tall = height * (worm ? between(0.5, 0.75) : 0.72),
      angle = worm * 2.4 + R() * 6,
      away = worm ? height * 0.3 : 0,
      foot = [x + Math.cos(angle) * away * 0.4, y - 0.03, z + Math.sin(angle) * away * 0.4],
      mouth = [
        x + Math.cos(angle) * away + swellX * tall * 0.06, y + tall, z + Math.sin(angle) * away + swellZ * tall * 0.06
      ],
      tubeColour = shade(def.trunk, side([Math.cos(angle), 0, Math.sin(angle)]), y + tall * 0.5, 1);
    stroke(
      0, mouth, offset(toward(foot, mouth, 0.5), [Math.sin(angle), 0, Math.cos(angle)], height * 0.03), foot,
      height * 0.06, tubeColour, light(tubeColour), 0, 0.2
    );
    for (let i = 0; i < 17; i++) {
      const turn = i * 0.62,
        lift = (i / 17) * height * 0.16,
        length = height * between(0.27, 0.34),
        root = offset(mouth, UP_NORMAL, lift * 0.5),
        tip = [
          root[0] + Math.cos(turn) * length * 0.85, root[1] + length * 0.42 + lift,
          root[2] + Math.sin(turn) * length * 0.85
        ],
        bow = [
          root[0] + Math.cos(turn) * length * 0.36, root[1] + length * 0.36 + lift * 0.5,
          root[2] + Math.sin(turn) * length * 0.36
        ],
        banded = i % 3 === 0 ? mix3(albedo, [0.45, 0.2, 0.12], 0.6) : pale(albedo, i % 3 === 1 ? 0.45 : 0.1),
        colour = shade(banded, norm([Math.cos(turn) * 0.4, 0.8, Math.sin(turn) * 0.4]), tip[1], between(0.95, 1.12));
      stroke(i % 2 ? 1 : 0.5, root, bow, tip, height * 0.055, colour, light(colour), 2, 0.4, 0.6);
    }
  }
}
/* A NOBLE PEN SHELL: it stands on its point in the meadow, a tall fan of two valves, open a little at the top */
function penShell(x, y, z, height, def, albedo) {
  const turn = R() * TAU,
    across = [Math.cos(turn), 0, Math.sin(turn)],
    face = [-across[2], 0, across[0]];
  for (const valve of [-1, 1]) {
    const foot = [x + face[0] * valve * 0.01, y - 0.06, z + face[2] * valve * 0.01],
      open = height * 0.06 * valve;
    for (let i = 0; i < 6; i++) {
      const u = (i / 5) * 2 - 1,
        tall = height * (1 - 0.16 * u * u),
        top = offset([x + face[0] * open, y + tall, z + face[2] * open], across, u * height * 0.21),
        middle = offset(
          [x + face[0] * open * 1.5, y + tall * 0.52, z + face[2] * open * 1.5], across, u * height * 0.17
        ),
        colour = shade(
          vary(i % 2 ? pale(albedo, 0.18) : albedo, 0.16), norm([face[0] * valve, 0.35, face[2] * valve]), middle[1],
          between(0.88, 1.05)
        );
      stroke(i % 2 ? 0.5 : 0, top, middle, foot, height * 0.12, colour, light(colour), 0, 0.25);
      const rimColour = shade(pale(albedo, 0.45), [face[0] * valve * 0.5, 0.8, face[2] * valve * 0.5], top[1], 1.05);
      finger(1, top, toward(top, middle, 0.08), toward(top, middle, 0.18), height * 0.1, rimColour, {dry: 0.5});
    }
  }
}

/* ====== WHAT IS LOW ON THE FLOOR, at two levels (herbs.js has how that works): lentFloorBrush(rank, start, middle,
   end, width, colour, colour 2, shape, dry, sway of start, of end, light through, glow, grow, from, reach, normal) */
const FINE = 0.935,
  LEAF = 0.62;
let lentFloorBrush = null,
  level = 0,
  touchDice = Math.random,
  plantDice = Math.random;
const floorStroke = (
  rank, start, middle, end, width, c1, c2, shape, dry, swayStart = 0, swayEnd = 0, translucent = 0, glow = 0,
  normal = null, grow = 0.35, reach = 1.1
) =>
  lentFloorBrush(
    rank, start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow, grow, 0, reach, normal
  );
const floorDab = (rank, centre, r, c1, c2, options = {}) =>
  floorStroke(
    rank, [centre[0], centre[1] - r * (options.flat || 0.9), centre[2]], centre,
    [centre[0], centre[1] + r * (options.flat || 0.9), centre[2]], r * 1.9, c1, c2 || light(c1), 3, 0.1,
    options.sw || 0, options.sw || 0, 0.2, options.gl || 0.1, null, options.grow === undefined ? 0.7 : options.grow
  );
const floorDisc = (rank, centre, r, c1, c2, normal) => {
  const across = norm([1, -normal[0] / Math.max(normal[1], 0.2), 0]);
  floorStroke(
    rank, offset(centre, across, -r), centre, offset(centre, across, r), r * 2, c1, c2 || light(c1), 3, 0.15, 0, 0, 0,
    0, normal, 0.4
  );
};
/* how many there are against what the meadow of a kind has: a giant clam or a sea star lies by itself */
export const scarce = def => (LOW_FORMS[def.latin.split(' ')[0]] || {}).few || 1;
/* how each is built, by its genus; few: see scarce */
const LOW_FORMS = {
  Thalassia: {how: seagrass, shoots: 9, leaf: 3, w: 0.034, lean: 0.55, fan: 0.5, tip: [0.5, 0.42, 0.2]},
  Enhalus: {how: seagrass, shoots: 8, leaf: 3, w: 0.04, lean: 0.5, fan: 0.25, tall: 1},
  /* small, and deeper down than the others: pairs of paddles, and shoots like a fern */
  'Halophila ovalis': {how: seagrass, shoots: 8, leaf: 2, w: 0.05, lean: 0.35, fan: 0.75, tip: [0.4, 0.5, 0.22]},
  'Halophila spinulosa': {how: seagrass, shoots: 10, leaf: 3, w: 0.04, lean: 0.3, fan: 0.3},
  Phyllospadix: {how: seagrass, shoots: 9, leaf: 4, w: 0.022, lean: 0.85, fan: 0.3}, Fungia: {how: mushroom, few: 0.6},
  Porolithon: {how: crust}, Tridacna: {how: clam, few: 0.07}, Comaster: {how: feathers, few: 0.3},
  Linckia: {how: star, r: 1.9, w: 0.36, skin: 0, few: 0.35},
  Ophidiaster: {how: star, r: 1.8, w: 0.3, skin: 1, few: 0.4},
  Pisaster: {how: star, r: 1.5, w: 0.62, skin: 2, few: 0.5},
  Corynactis: {how: polyps, n: 18, r: 0.036, tent: 6, tip: [0.96, 0.9, 0.92]},
  Parazoanthus: {how: polyps, n: 17, r: 0.036, tent: 7, stalk: 1}, Calliarthron: {how: joints},
  Halimeda: {how: joints, plate: 1},
  'Strongylocentrotus purpuratus': {how: urchin, species: 0.5, n: 26}, Mesocentrotus: {how: urchin, species: 1, n: 26},
  Centrostephanus: {how: urchin, species: 1.9, n: 24, thin: 1}, Diadema: {how: urchin, species: 2.4, n: 26, thin: 1},
  Paracentrotus: {how: urchin, species: 0.7, n: 26}, Eucidaris: {how: urchin, species: 0.9, n: 14},
  /* Neptune grass: its shoots stand close, broad straps that lie over together */
  Posidonia: {how: seagrass, shoots: 12, leaf: 4, w: 0.036, lean: 0.62, fan: 0.38, tall: 1, turf: 0.62},
  Zostera: {how: seagrass, shoots: 10, leaf: 4, w: 0.024, lean: 0.7, fan: 0.3},
  Lithophyllum: {how: crust}, Padina: {how: mushroom}, Peyssonnelia: {how: crust},
  Oreaster: {how: star, r: 1.5, w: 0.8, skin: 1, few: 0.3}, Pentaceraster: {how: star, r: 1.5, w: 0.75, skin: 1, few: 0.35},
  Nidorellia: {how: star, r: 1.4, w: 1, skin: 2, few: 0.35}, Phataria: {how: star, r: 1.8, w: 0.32, skin: 0, few: 0.4},
  Echinaster: {how: star, r: 1.9, w: 0.3, skin: 0, few: 0.4}, Patiria: {how: star, r: 1.5, w: 1.1, web: 1, skin: 1, few: 0.5}
};
const lows = new Map();
/* one at (x, z), height high, on ground that faces normal; groundAt: the height of the ground; baseColour its
   colour. closeUp, seed: the level, and its dice (the same at both for where its parts are) */
export function floor(brush, closeUp, seed, def, x, z, height, baseColour, normal, seenValue, groundAt) {
  let build = lows.get(def);
  if (!build) lows.set(def, (build = LOW_FORMS[def.latin] || LOW_FORMS[def.latin.split(' ')[0]] || {how: crust}));
  swellBearing = W.swell.az;
  lentFloorBrush = brush;
  level = closeUp;
  seen = seenValue;
  plantDice = mkRng(seed);
  R = touchDice = mkRng(seed + closeUp * 7919 + 1);
  build.how(x, groundAt(x, z), z, height, baseColour, normal, build, groundAt);
}
const plantBetween = (a, b) => a + (b - a) * plantDice();

/* SEA GRASS: shoots of a few straps each, that all lean the way the swell goes: the sickles of turtle grass with their
   old, pale ends, the long tapes of Enhalus that hang over at the top, the fine combed tufts of surfgrass */
function seagrass(x, y, z, height, baseColour, normal, build, groundAt) {
  const swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing),
    upNormal = norm([SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3]);
  if (!level) {
    /* the turf the shoots stand in, as on land (herbs.js): two low upright marks of leafage, one at the foot and one
       toward the next tuft, flecks near by and whole from some way off, so that mark behind mark the meadow closes and
       no sand shows between the shoots. Upright, so that none is seen end-on; they stay the longest */
    const turfMark = (rank, markX, markZ, thickness, width, brightness) => {
      const markY = groundAt(markX, markZ) + thickness * 0.3,
        /* turf: how bright it is; in a deep meadow of tall straps it lies in their shade */
        colour = shade(
          vary(mix3(baseColour, W.ground.sand, build.turf ? 0.1 : 0.28), 0.12), upNormal, markY,
          brightness * (build.turf || 1)
        );
      floorStroke(
        rank, [markX, markY - thickness * 0.5, markZ], [markX + between(-0.1, 0.1), markY, markZ + between(-0.1, 0.1)],
        [markX, markY + thickness * 0.5, markZ], width, times(colour, 0.93), colour,
        leafage(2, width, 0.03 + height * 0.04), 0.3, 0, gives(thickness * 0.35, y), 0.2, 0, null, 0.25, 1
      );
    };
    const thickness = clamp(height * 1.1, 0.4, 0.9),
      angle = touchDice() * TAU,
      distance = between(0.6, 1);
    turfMark(0.1 * touchDice(), x, z, thickness, (1.3 + thickness * 0.6) * between(0.8, 1.2), between(0.98, 1.08));
    turfMark(
      0.1 + 0.1 * touchDice(), x + Math.cos(angle) * distance, z + Math.sin(angle) * distance, thickness * 0.9,
      (1.1 + thickness * 0.6) * between(0.8, 1.2), between(1, 1.12)
    );
  }
  for (let i = 0; i < build.shoots; i++) {
    const shootX = x + plantBetween(-1, 1),
      shootZ = z + plantBetween(-1, 1),
      shootY = groundAt(shootX, shootZ) - 0.03,
      shootHeight = height * plantBetween(0.65, 1.1),
      shootAngle = plantDice() * TAU,
      strapCount = level ? 2 : build.leaf;
    for (let k = 0; k < strapCount; k++) {
      const angle = shootAngle + k * 2.4 + between(-0.3, 0.3),
        length = shootHeight * between(0.75, 1.08),
        tipSway = gives(length * 0.9, y + length),
        lean = length * build.lean * between(0.35, 1),
        leanX = swellX * lean + Math.cos(angle) * length * build.fan * 0.5,
        leanZ = swellZ * lean + Math.sin(angle) * length * build.fan * 0.5,
        rise = Math.sqrt(Math.max(0.1, 1 - Math.min(0.85, (leanX * leanX + leanZ * leanZ) / (length * length))));
      const top = [shootX + leanX, shootY + length * rise * (build.tall ? 0.9 : 1), shootZ + leanZ],
        middle = [
          shootX + leanX * (build.tall ? 0.2 : 0.3), shootY + length * rise * (build.tall ? 0.66 : 0.6),
          shootZ + leanZ * (build.tall ? 0.2 : 0.3)
        ],
        colour = shade(vary(baseColour, 0.3), upNormal, y + length * 0.6, between(0.82, 1.2));
      floorStroke(
        level ? FINE : 0.02 + 0.6 * ((i * 0.618 + k * 0.37) % 1), [shootX, shootY, shootZ], middle, top,
        (build.w + height * 0.014) * (level ? 0.7 : 1.2), colour, light(light(colour)), level ? 0 : 1, 0.15, 0,
        tipSway, 0.45, 0, null, 0.9, 1.5
      );
      if (level && build.tip && k === 0) {
        const tipColour = shade(build.tip, upNormal, top[1], 1),
          point = along([shootX, shootY, shootZ], middle, top, 0.82);
        floorStroke(
          FINE, top, toward(top, point, 0.5), point, build.w * 0.9, tipColour, light(tipColour), 0, 0.4, tipSway,
          tipSway * 0.86, 0.3
        );
      }
      if (level && build.tall && k === 0) {
        const tip = [top[0] + swellX * length * 0.2, top[1] - length * 0.02, top[2] + swellZ * length * 0.2];
        floorStroke(
          FINE, along([shootX, shootY, shootZ], middle, top, 0.9), top, tip, build.w * 0.9, colour, light(colour), 0,
          0.2, tipSway * 0.93, tipSway * 1.15, 0.45
        );
      }
    }
  }
}
/* A MUSHROOM CORAL: an oval lying loose on the sand, domed, with a slit for a mouth and fine plates that run out from
   it */
function mushroom(x, y, z, height, baseColour, normal, build) {
  const angle = plantDice() * TAU,
    radius = height * plantBetween(0.8, 1.1),
    cosAngle = Math.cos(angle),
    sinAngle = Math.sin(angle),
    elongation = 1.3,
    ovalPoint = (angle, scale) => {
      const u = Math.cos(angle) * scale * elongation,
        v = Math.sin(angle) * scale;
      return [
        x + (cosAngle * u - sinAngle * v) * radius, y + height * (0.12 + 0.5 * (1 - scale * scale)),
        z + (sinAngle * u + cosAngle * v) * radius
      ];
    };
  if (!level) {
    const darkColour = shade(dark(baseColour, 0.75), [0, 0.6, 0], y, 0.85);
    floorDisc(0.08, [x, y + height * 0.1, z], radius * 1.22, darkColour, null, [0, 1, 0]);
    const count = 7;
    for (let i = 0; i < count; i++) {
      const ovalAngle = (i / count) * TAU,
        colour = shade(
          vary(baseColour, 0.16), norm([Math.cos(ovalAngle + angle) * 0.5, 0.8, Math.sin(ovalAngle + angle) * 0.5]), y,
          between(0.92, 1.1)
        );
      floorStroke(
        0.12 + 0.07 * i, ovalPoint(ovalAngle, 1), ovalPoint(ovalAngle, 0.6), ovalPoint(ovalAngle, 0.05), radius * 1.05,
        colour, light(colour), 0, 0.2, 0, 0, 0, 0,
        norm([Math.cos(ovalAngle + angle) * 0.4, 1, Math.sin(ovalAngle + angle) * 0.4]), 0.3
      );
    }
    return;
  }
  for (let i = 0; i < 20; i++) {
    const ovalAngle = (i / 20) * TAU,
      colour = shade(i % 2 ? dark(baseColour, 0.55) : pale(baseColour, 0.4), [0, 0.9, 0], y + height, 1),
      lifted = point => [point[0], point[1] + 0.012, point[2]];
    floorStroke(
      FINE, lifted(ovalPoint(ovalAngle, 1)), lifted(ovalPoint(ovalAngle, 0.6)), lifted(ovalPoint(ovalAngle, 0.2)),
      radius * 0.06, colour, light(colour), 0, 0.2
    );
  }
  const mouthColour = shade(dark(baseColour, 0.35), UP_NORMAL, y + height, 0.9);
  floorStroke(
    FINE, [x - cosAngle * radius * 0.35, y + height * 0.65, z - sinAngle * radius * 0.35], [x, y + height * 0.66, z],
    [x + cosAngle * radius * 0.35, y + height * 0.65, z + sinAngle * radius * 0.35], radius * 0.1, mouthColour,
    mouthColour, 2, 0.1
  );
}
/* A CORALLINE CRUST: a knobbed pink skin over the rock, in plates with pale edges */
function crust(x, y, z, height, baseColour, normal, build, groundAt) {
  const startAngle = plantDice() * TAU;
  for (let k = 0; k < 4; k++) {
    const angle = startAngle + k * 2.4,
      distance = k ? plantBetween(0.22, 0.55) : 0,
      px = x + Math.cos(angle) * distance,
      pz = z + Math.sin(angle) * distance,
      centre = [px, groundAt(px, pz) + height * 0.4 + k * 0.012, pz],
      radius = plantBetween(0.17, 0.34);
    if (!level) {
      const edgeColour = shade(dark(baseColour, 0.82), normal, y, 0.9);
      floorDisc(0.1 + 0.1 * k, [centre[0], centre[1] - 0.02, centre[2]], radius * 1.05, edgeColour, null, normal);
      for (let j = 0; j < 3; j++) {
        const plateAngle = angle + j * 1.1,
          cosAngle = Math.cos(plateAngle),
          sinAngle = Math.sin(plateAngle),
          colour = shade(vary(baseColour, 0.22), normal, y, between(0.88, 1.1)),
          half = radius * between(0.9, 1.1),
          shift = (j - 1) * radius * 0.3;
        floorStroke(
          0.12 + 0.1 * k + 0.02 * j,
          [
            centre[0] - cosAngle * half - sinAngle * shift, centre[1] + j * 0.006,
            centre[2] - sinAngle * half + cosAngle * shift
          ],
          [centre[0] - sinAngle * shift * 1.4, centre[1] + 0.02 + j * 0.006, centre[2] + cosAngle * shift * 1.4],
          [
            centre[0] + cosAngle * half - sinAngle * shift, centre[1] + j * 0.006,
            centre[2] + sinAngle * half + cosAngle * shift
          ],
          radius * 0.85,
          colour,
          light(colour),
          0,
          0.3,
          0,
          0,
          0,
          0,
          normal
        );
      }
    } else
      for (let i = 0; i < 7; i++) {
        const plateAngle = i * 2.4,
          reach = Math.sqrt((i + 0.5) / 7) * radius * 0.9,
          colour = shade(
            pale(baseColour, i % 2 ? 0.35 : 0.1), [Math.cos(plateAngle) * 0.3, 0.9, Math.sin(plateAngle) * 0.3], y,
            between(0.95, 1.1)
          );
        floorDab(
          FINE, [centre[0] + Math.cos(plateAngle) * reach, centre[1] + 0.02, centre[2] + Math.sin(plateAngle) * reach],
          between(0.025, 0.045), colour, light(colour), {flat: 0.7}
        );
      }
  }
}
/* A GIANT CLAM: two fluted shells that gape upward, and between them the bright lips, which wave along the edge of the
   shell */
function clam(x, y, z, height, baseColour, normal, build) {
  const angle = plantDice() * TAU,
    cosAngle = Math.cos(angle),
    sinAngle = Math.sin(angle),
    length = height * 1.25,
    shellColour = [0.62, 0.58, 0.48],
    shellPoint = (u, v, rise) => [
      x + cosAngle * u * length - sinAngle * v * length, y + height * rise,
      z + sinAngle * u * length + cosAngle * v * length
    ],
    wave = u => Math.sin(u * 7.5 + 1) * 0.13;
  const count = 5;
  for (let half = -1; half < 2; half += 2)
    for (let i = 0; i < count; i++) {
      const u = (((i + 0.5) / count) * 2 - 1) * 0.86,
        arch = 1 - 0.42 * u * u,
        normal = norm([-sinAngle * half, 0.35, cosAngle * half]);
      if (!level) {
        const colour = shade(vary(shellColour, 0.14), normal, y + height * 0.4, between(0.85, 1.05));
        floorStroke(
          0.1 + 0.05 * i, shellPoint(u * 1.08, half * 0.46, arch), shellPoint(u, half * 0.5, arch * 0.5),
          shellPoint(u * 0.6, half * 0.16, -0.1), length * 0.5, colour, light(colour), 0, 0.1, 0, 0, 0, 0, null, 0.3
        );
      } else {
        const colour = shade(dark(shellColour, 0.6), normal, y + height * 0.4, 0.8);
        floorStroke(
          FINE, shellPoint(u * 1.08 + 0.18, half * 0.5, arch * 0.96), shellPoint(u + 0.16, half * 0.53, arch * 0.5),
          shellPoint(u * 0.6 + 0.1, half * 0.2, 0), length * 0.05, colour, colour, 0, 0.3
        );
      }
    }
  for (let half = -1; half < 2; half += 2)
    for (let i = 0; i < (level ? 9 : 4); i++) {
      const count = level ? 9 : 4,
        u0 = ((i / count) * 2 - 1) * 0.88,
        u1 = (((i + 1.1) / count) * 2 - 1) * 0.88,
        um = (u0 + u1) / 2,
        lipHeight = u => 1.04 - 0.4 * u * u,
        lipOffset = u => half * (0.27 + wave(u) * half);
      if (!level) {
        const colour = shade(vary(baseColour, 0.2), [0, 0.95, 0], y + height, between(0.95, 1.12));
        floorStroke(
          0.3 + 0.06 * i, shellPoint(u0, lipOffset(u0), lipHeight(u0)),
          shellPoint(um, lipOffset(um), lipHeight(um) + 0.06), shellPoint(u1, lipOffset(u1), lipHeight(u1)),
          length * 0.4, colour, light(colour), 0, 0.1, 0, 0, 0.2, 0.1
        );
      } else {
        const colour = shade(
          i % 2 ? pale(baseColour, 0.45) : mix3(baseColour, [0.2, 0.75, 0.5], 0.5), [0, 0.95, 0], y + height, 1.1
        );
        floorStroke(
          FINE, shellPoint(u0, lipOffset(u0) + half * 0.17, lipHeight(u0) + 0.05),
          shellPoint(um, lipOffset(um) + half * 0.2, lipHeight(um) + 0.12),
          shellPoint(u1, lipOffset(u1) + half * 0.17, lipHeight(u1) + 0.05), length * 0.07, colour, light(colour), 0,
          0.1, 0, 0, 0.2, 0.1
        );
        const eyeColour = shade([0.04, 0.1, 0.2], UP_NORMAL, y + height, 1);
        floorDab(
          FINE, shellPoint(um, lipOffset(um) + half * 0.06, lipHeight(um) + 0.13), length * 0.028, eyeColour, eyeColour
        );
      }
    }
  if (level) {
    const colour = shade(dark(baseColour, 0.3), UP_NORMAL, y + height, 0.8);
    floorStroke(
      FINE, shellPoint(-0.6, 0, 0.98), shellPoint(0, 0, 1.1), shellPoint(0.6, 0, 0.98), length * 0.09, colour, colour,
      2, 0.1
    );
  }
}
/* A FEATHER STAR: many arms, up and out from one small middle and curled in at their ends, each fringed like a feather
 */
function feathers(x, y, z, height, baseColour, normal, build) {
  const armCount = 13,
    armSway = gives(height * 0.5, y + height),
    startAngle = plantDice() * TAU,
    centre = [x, y + height * 0.2, z];
  for (let i = 0; i < armCount; i++) {
    const angle = startAngle + i * 2.4,
      u = Math.sqrt((i + 0.8) / armCount),
      length = height * plantBetween(0.85, 1.1),
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      tip = [x + cosAngle * length * u * 0.62, centre[1] + length * (1 - 0.35 * u), z + sinAngle * length * u * 0.62],
      middle = [
        x + cosAngle * length * u * 0.72, centre[1] + length * (0.55 - 0.2 * u), z + sinAngle * length * u * 0.72
      ],
      armColour = i % 3 ? baseColour : mix3(baseColour, [0.2, 0.3, 0.06], 0.45);
    if (!level) {
      const colour = shade(
        vary(armColour, 0.14), norm([cosAngle * u * 0.6, 0.7, sinAngle * u * 0.6]), middle[1], between(0.88, 1.12)
      );
      floorStroke(
        0.05 + 0.045 * i, centre, middle, tip, height * 0.12, colour, light(colour), 2, 0.5, 0, armSway, 0.4, 0.1,
        null, 0.6
      );
    } else {
      const colour = shade(pale(armColour, 0.15), norm([cosAngle * u * 0.5, 0.8, sinAngle * u * 0.5]), middle[1], 1.05),
        across = [-sinAngle, 0, cosAngle];
      for (let k = 0; k < 8; k++) {
        const t = 0.2 + 0.1 * k,
          point = along(centre, middle, tip, t),
          sign = k % 2 ? 1 : -1,
          barbTip = [
            point[0] + across[0] * sign * height * 0.075, point[1] + height * 0.05,
            point[2] + across[2] * sign * height * 0.075
          ],
          swayAmount = armSway * t;
        floorStroke(
          FINE, point, toward(point, barbTip, 0.5), barbTip, height * 0.02, colour, light(colour), 1, 0.2, swayAmount,
          swayAmount, 0.4, 0.1
        );
      }
      const curlColour = shade(armColour, [0, 0.8, 0], tip[1], 1.05);
      floorStroke(
        FINE, tip, [tip[0] - cosAngle * height * 0.07, tip[1] + height * 0.03, tip[2] - sinAngle * height * 0.07],
        [tip[0] - cosAngle * height * 0.1, tip[1] - height * 0.05, tip[2] - sinAngle * height * 0.1], height * 0.035,
        curlColour, light(curlColour), 1, 0.2, armSway, armSway, 0.4, 0.1
      );
    }
  }
}
/* A SEA STAR: five arms that lie on the ground as it goes, one or two of them bent; armWidth: how broad an arm (of its
   length), web: short arms joined by a web; skin: 1 fine points, 2 a net of pale spines */
function star(x, y, z, height, baseColour, normal, build, groundAt) {
  const radius = height * build.r,
    startAngle = plantDice() * TAU,
    thickness = height * 0.22,
    centre = [x, groundAt(x, z) + thickness, z],
    armWidth = radius * build.w * 0.62;
  if (!level && build.web) {
    const discColour = shade(baseColour, normal, y, 1);
    floorDisc(0.08, [centre[0], centre[1] + 0.008, centre[2]], radius * 0.52, discColour, null, normal);
  }
  for (let i = 0; i < 5; i++) {
    const angle = startAngle + (i * TAU) / 5 + plantBetween(-0.1, 0.1),
      bend = plantBetween(-0.35, 0.35),
      armPoint = (reach, angleShift) => {
        const px = x + Math.cos(angle + angleShift) * radius * reach,
          pz = z + Math.sin(angle + angleShift) * radius * reach;
        return [px, groundAt(px, pz) + thickness * (1 - 0.45 * reach), pz];
      },
      tip = armPoint(1, bend),
      middle = armPoint(0.52, bend * 0.3);
    if (!level) {
      const armColour = shade(
        vary(baseColour, 0.12), norm([normal[0] + Math.cos(angle) * 0.25, 1, normal[2] + Math.sin(angle) * 0.25]), y,
        between(0.92, 1.08)
      );
      if (build.web)
        floorStroke(
          0.1 + 0.04 * i, centre, middle, tip, armWidth * 1.1, armColour, light(armColour), 1, 0.05, 0, 0, 0, 0, normal,
          0.5
        );
      else
        floorStroke(
          0.1 + 0.04 * i, tip, middle, centre, armWidth, armColour, light(armColour), 0, 0.05, 0, 0, 0, 0, null, 0.8
        );
    } else {
      const lineColour = shade(pale(baseColour, 0.25), [SUNH[0] * 0.5, 0.8, SUNH[2] * 0.5], y, 1.05);
      if (!build.web)
        floorStroke(
          FINE, [tip[0], tip[1] + armWidth * 0.25, tip[2]], [middle[0], middle[1] + armWidth * 0.4, middle[2]],
          [centre[0], centre[1] + armWidth * 0.4, centre[2]], armWidth * 0.25, lineColour, light(lineColour), 0, 0.5
        );
      if (build.skin)
        for (let k = 0; k < (build.skin > 1 ? 8 : 5); k++) {
          const reach = 0.15 + 0.85 * (k / (build.skin > 1 ? 8 : 5)),
            point = armPoint(reach, bend * reach * 0.9 + (k % 2 ? 0.16 : -0.16) * (1.2 - reach)),
            pointColour = shade(build.skin > 1 ? [0.92, 0.88, 0.8] : pale(baseColour, 0.4), UP_NORMAL, y, 1.04);
          floorDab(
            FINE, [point[0], point[1] + armWidth * 0.28, point[2]], armWidth * 0.11, pointColour, light(pointColour),
            {grow: 0}
          );
        }
    }
  }
}
/* A COLONY OF POLYPS: a patch of small open flowers side by side (strawberry anemones with white-knobbed arms, yellow
   cluster anemones on short stalks) */
function polyps(x, y, z, height, baseColour, normal, build, groundAt) {
  const count = build.n;
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + plantBetween(-0.4, 0.4),
      reach = Math.sqrt((i + 0.5) / count) * 0.95 * plantBetween(0.75, 1.1),
      px = x + Math.cos(angle) * reach,
      pz = z + Math.sin(angle) * reach,
      centre = [px, groundAt(px, pz) + height * (build.stalk ? plantBetween(0.7, 1.1) : 0.5), pz],
      radius = build.r * plantBetween(1, 1.7);
    if (!level) {
      const colour = shade(vary(baseColour, 0.24), normal, y, between(0.88, 1.12));
      floorDab(0.08 + 0.045 * i, centre, radius * 1.5, colour, light(colour), {flat: 0.62, gl: 0.15, grow: 1.2});
      if (i < 5) {
        const underColour = shade(dark(baseColour, 0.72), normal, y, 0.85);
        floorStroke(
          0.05 + 0.1 * i, [centre[0] - 0.3, centre[1] - height * 0.4, centre[2] - 0.15],
          [centre[0], centre[1] - height * 0.35, centre[2]],
          [centre[0] + 0.3, centre[1] - height * 0.4, centre[2] + 0.15], 0.42, underColour, light(underColour), 0, 0.5,
          0, 0, 0, 0, normal
        );
      }
    } else {
      const colour = shade(pale(baseColour, 0.1), [0, 0.9, 0], y, 1.02),
        tipColour = shade(build.tip || light(baseColour), [0, 0.9, 0], y, 1.08),
        startAngle = touchDice() * TAU;
      if (build.stalk) {
        const stalkColour = shade(dark(baseColour, 0.8), [0, 0.4, 0], y, 0.9);
        floorStroke(
          FINE, [px, centre[1], pz], [px, centre[1] - height * 0.35, pz], [px, centre[1] - height * 0.8, pz],
          radius * 0.7, stalkColour, stalkColour, 0, 0.1
        );
      }
      for (let k = 0; k < build.tent; k++) {
        const angle = startAngle + (k / build.tent) * TAU,
          tip = [
            centre[0] + Math.cos(angle) * radius * 1.5, centre[1] + radius * 0.75,
            centre[2] + Math.sin(angle) * radius * 1.5
          ];
        floorStroke(
          FINE,
          [
            centre[0] + Math.cos(angle) * radius * 0.5, centre[1] + radius * 0.2,
            centre[2] + Math.sin(angle) * radius * 0.5
          ],
          toward(centre, tip, 0.7),
          tip,
          radius * 0.34,
          colour,
          light(colour),
          build.stalk ? 1 : 0,
          0.1,
          0,
          0.015,
          0.4,
          0.1
        );
        if (build.tip && k % 2) floorDab(FINE, tip, radius * 0.24, tipColour, tipColour, {grow: 0});
      }
    }
  }
}
/* CORALLINE ALGA: a tuft of small stiff fans, made of joints with white between them; plate: Halimeda, whose joints are
   green plates of chalk, one growing from the edge of the other, with no white */
function joints(x, y, z, height, baseColour, normal, build, groundAt) {
  const count = 15;
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + plantBetween(-0.3, 0.3),
      reach = Math.sqrt((i + 0.3) / count) * 0.46,
      px = x + Math.cos(angle) * reach,
      pz = z + Math.sin(angle) * reach,
      foot = [px, groundAt(px, pz) - 0.02, pz],
      jointHeight = height * plantBetween(0.8, 1.25),
      top = [px + Math.cos(angle) * jointHeight * 0.5, foot[1] + jointHeight, pz + Math.sin(angle) * jointHeight * 0.5],
      middle = [
        px + Math.cos(angle) * jointHeight * 0.15, foot[1] + jointHeight * 0.55,
        pz + Math.sin(angle) * jointHeight * 0.15
      ];
    if (!level) {
      const colour = shade(
        vary(baseColour, 0.2), norm([Math.cos(angle) * 0.4, 0.8, Math.sin(angle) * 0.4]), y, between(0.82, 1.12)
      );
      floorStroke(
        0.06 + 0.04 * i, top, middle, foot, jointHeight * 0.75, colour, light(colour), 0, 0.45, 0, height * 0.15, 0.2,
        0, null, 0.6
      );
    } else
      for (let k = 0; k < 3; k++) {
        const fanAngle = angle + (k - 1) * 0.9,
          tip = [
            middle[0] + Math.cos(fanAngle) * jointHeight * 0.4, middle[1] + jointHeight * 0.55,
            middle[2] + Math.sin(fanAngle) * jointHeight * 0.4
          ],
          colour = shade(vary(light(baseColour), 0.2), [0, 0.8, 0], y, between(0.95, 1.1)),
          whiteColour = shade(build.plate ? pale(vary(baseColour, 0.2), 0.12) : [0.94, 0.9, 0.9], [0, 0.9, 0], y, 1.05);
        floorStroke(
          FINE, tip, toward(middle, tip, 0.5), middle, height * 0.09, colour, light(colour), 0, 0.05, 0, height * 0.15,
          0.2
        );
        floorDab(FINE, tip, height * (build.plate ? 0.13 : 0.05), whiteColour, whiteColour, {sw: height * 0.15, grow: 0});
        floorDab(FINE, toward(middle, tip, 0.5), height * (build.plate ? 0.12 : 0.03), whiteColour, whiteColour, {sw: height * 0.08, grow: 0});
      }
  }
}
/* AN URCHIN: a dark ball and its spines, sp long (of the ball) */
function urchin(x, y, z, height, baseColour, normal, build) {
  const radius = (height / (1 + build.species * 0.75)) * 0.62,
    centre = [x, y + radius * 0.9, z],
    count = level ? build.n : build.thin ? 13 : 12;
  if (!level) {
    const darkColour = shade(dark(baseColour, 0.5), [0, 0.5, 0], centre[1], 0.85);
    floorDab(0.05, centre, radius * 1.05, darkColour, light(darkColour), {gl: 0});
  }
  for (let i = 0; i < count; i++) {
    const u = 1 - ((i + 0.5) / count) * 1.3,
      ringRadius = Math.sqrt(Math.max(0, 1 - u * u)),
      angle = i * 2.4 + (level ? 1.2 : 0) + between(-0.15, 0.15),
      direction = norm([Math.cos(angle) * ringRadius, u + 0.08, Math.sin(angle) * ringRadius]),
      length = radius * (1 + build.species * 1.5 * between(0.85, 1.12)),
      tip = offset(centre, direction, length),
      foot = offset(centre, direction, radius * 0.7),
      colour = shade(
        vary(i % 4 ? baseColour : pale(baseColour, 0.2), 0.2),
        norm([direction[0] * 0.7, direction[1] * 0.7 + 0.3, direction[2] * 0.7]), tip[1], between(0.85, 1.2)
      );
    floorStroke(
      level ? FINE : LEAF - 0.04 * i, foot, toward(foot, tip, 0.5), tip,
      radius * (build.thin ? 0.12 : 0.2) * (level ? 0.6 : 1.15), colour, light(colour), 1, 0.02, 0, 0, 0, 0, null, 0.5
    );
  }
}
