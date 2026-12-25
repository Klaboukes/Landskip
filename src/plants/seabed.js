// What grows under water, and what sits on the floor there: corals, sea fans, sponges and anemones, kelp, sea grass,
// coralline crusts, sea stars, urchins. Each stands on the frame of its growth form, by its genus, as the trees of
// trees.js do: a thicket of antlers, plates on a foot, sheets rolled into a scroll, a mound of leaves, a mound with its
// valleys, lobes, ledges of rock, columns with ridges, a bush of stubs, upright blades, a mound of pipes, a toadstool,
// a fan across the swell, whips, a feather, a barrel; a kelp by how it carries its blades (all the way up its ropes,
// from a float at the surface, as a fringe, as one split hand, in two tufts).
// What has a body is built of touches that lie on its skin (hide), so that it is round from wherever the eye comes;
// what is thin faces the eye.
// `rooted` paints what stands (FLORA in nature.js), `floor` what is low (LOW): that at two levels, as herbs.js does: 0
// from where the eye drifts, 1 the fine touches, only where the lens comes near.
import {TAU, SEA, lerp, clamp, times, mix3, mkRng, handOn} from '../world/world.js';
import {W, SURF, heightAt, lit, SUN, SUNH, norm, GLINT} from '../paint/paint.js';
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
const multiplied = (colour, by) => colour.map((v, i) => v * by[i]);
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
   ball), dry, big: how large a touch is against the room it has, ao: how dark it is at its foot, round: round touches
   that run into each other, where flat ones would cut it into facets, rank: that of all of them, else the upper ones
   are of its body */
function hide(centre, halfWidth, halfHeight, count, albedo, options = {}) {
  const low = options.low || 0,
    startAngle = R() * TAU,
    touchRadius = halfWidth * Math.sqrt((2 * (1 + low)) / count) * (options.big || 1.28),
    footDarkness = options.ao === undefined ? 0.3 : options.ao,
    uneven = options.round ? 0.5 : 1;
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
        vary(albedo, 0.14 * uneven), norm([normal[0] * 0.85, normal[1] * 0.7 + 0.28, normal[2] * 0.85]), point[1],
        lightness * between(1 - 0.07 * uneven, 1 + 0.07 * uneven)
      ),
      radius = touchRadius * between(0.85, 1.15);
    stroke(
      options.rank || (i < count * 0.45 ? 0.5 : 1), onSkin(offset(point, along, -radius)), point,
      onSkin(offset(point, along, radius)),
      radius * 1.9, colour, vary(light(colour), 0.08), options.round ? 3 : 0,
      options.dry === undefined ? 0.22 : options.dry, options.tr || 0, 0, normal
    );
  }
}
/* A ROUND LUMP: one round mark that gives it its edge from every side, darker, and over it a skin of round touches */
function lump(rank, centre, halfWidth, halfHeight, count, albedo, options = {}) {
  const colour = shade(dark(albedo, 0.8), [0, 0.5, 0], centre[1], 0.9);
  stroke(
    rank, [centre[0], centre[1] - halfHeight, centre[2]], centre, [centre[0], centre[1] + halfHeight, centre[2]],
    halfWidth * 2, colour, light(colour), 3, 0
  );
  hide(centre, halfWidth * 0.97, halfHeight * 0.97, count, albedo, {
    round: 1, low: 0.2, ao: 0.5, dry: 0.1, big: 1.24, ...options
  });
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
        /* it narrows to its end: the flat brush cut it off as a pipe */
        rank > 1 ? 3 : 0.7, offset(tip, direction, width * 1.1), offset(tip, direction, -width * 0.1),
        offset(tip, direction, -length * 0.4), width * 1.25, tipColour, light(tipColour), 2, 0.4, 0.2, 0.1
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
  scrolls: {how: scrolls},
  leaves: {how: leaves},
  /* narrow ridges close together; broad ones with a groove along the top */
  brain: {how: brain, gap: 0.17, piece: 0.52, broad: 0.9},
  grooved: {how: brain, gap: 0.28, piece: 0.68, broad: 0.98, groove: 1},
  lobes: {how: lobes},
  stony: {how: lobes, mouths: 1},
  ledges: {how: ledges},
  crusted: {how: ledges, skin: 1},
  honeycomb: {how: honeycomb},
  ridges: {how: ridges},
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
  plume: {how: plume, stems: 6, sw: 0.6},
  tuft: {how: plume, stems: 4, sw: 0.6},
  barrel: {how: barrel},
  nest: {how: barrel, cup: 1},
  puff: {how: puff},
  carpet: {how: tentacles, n: 42, len: 0.62, column: 0.34, thick: 0.085, sw: 0.12},
  rosette: {how: tentacles, n: 46, len: 0.42, column: 0.3, thick: 0.085, disc: 1, plain: 0.8, sw: 0.06},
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
  dulse: {how: weedBush, plain: 1.1, stems: 8, leaves: 4, leaf: 0.5, broad: 0.26, floats: 0, sw: 0.5},
  straps: {how: strapWeed, plain: 1.05, sw: 0.35},
  /* the plumose anemone: a tall smooth column and a crown of fine fingers */
  plumose: {how: plumose, column: 0.72, sw: 0.25},
  fanworm: {how: fanWorm, sw: 0.2},
  pen: {how: penShell}
};
const KIND = {
  Acropora: 'thicket', 'Acropora hyacinthus': 'plates', Platygyra: 'brain', Porites: 'lobes', Pocillopora: 'stubs',
  Heliopora: 'blades', Tubipora: 'pipes', Sarcophyton: 'toadstool', Dendronephthya: 'posy', Annella: 'net',
  Turbinaria: 'scrolls', Stylophora: 'stubs', Entacmaea: 'carpet',
  Melithaea: 'knots', Xestospongia: 'barrel', Junceella: 'whips', Radianthus: 'carpet', Anthopleura: 'rosette',
  Macrocystis: 'ropes', Nereocystis: 'float', Egregia: 'boa', Laminaria: 'hand', Eisenia: 'palm', Leptogorgia: 'rods',
  Muricea: 'candle', Stylaster: 'twiglets', Tethya: 'puff', Antipathella: 'plume', 'Antipathella subpinnata': 'tuft',
  Viminella: 'whip',
  Dentomuricea: 'meteor', Callogorgia: 'feather', Errina: 'lace', Pheronema: 'nest',
  Ctenocella: 'lyre', Sclerophytum: 'fingers', Goniopora: 'flowerpot',
  /* the Caribbean */
  'Acropora palmata': 'elkhorn', Dendrogyra: 'pillars', Orbicella: 'lobes', Diploria: 'grooved', Pseudodiploria: 'brain',
  'Porites porites': 'stubs', 'Porites divaricata': 'stubs', Millepora: 'blades', Agaricia: 'leaves', Gorgonia: 'net',
  Antillogorgia: 'feather', Plexaura: 'rodbush', Eunicea: 'candle', Aplysina: 'tubes', 'Aplysina cauliformis': 'antlers',
  Callyspongia: 'nest', Condylactis: 'rosette',
  /* the Mediterranean */
  Ericaria: 'cystoseira', Cystoseira: 'cystoseira', Paramuricea: 'net', Eunicella: 'rods',
  'Eunicella cavolini': 'candle', Corallium: 'twiglets', Cladocora: 'flowerpot', Axinella: 'antlers', Petrosia: 'stony',
  'Lithophyllum stictiforme': 'ledges', Spongia: 'puff', Anemonia: 'carpet', Sabella: 'fanworm', Pinna: 'pen',
  /* the Gulf of California */
  Sargassum: 'sargasso', Pavona: 'ridges', Pacifigorgia: 'net', Tubastraea: 'flowerpot', Antipathes: 'plume',
  /* the Antarctic */
  Himantothallus: 'straps', Desmarestia: 'plume', Iridaea: 'towel', Palmaria: 'dulse', Clathromorphum: 'crusted', Dendrilla: 'stubs',
  Mycale: 'stony', Isodictya: 'antlers', Alcyonium: 'posy', Cnemidocarpa: 'nest', Urticinopsis: 'rosette',
  /* the coast of California */
  Crusticorallina: 'crusted', Phragmatopoma: 'honeycomb', Metridium: 'plumose', Chondracanthus: 'towel', Urticina: 'rosette', Stephanocystis: 'sargasso', Pterygophora: 'hand'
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

/* A TABLE CORAL: a short stout foot, mostly in shadow, and on it two or three plates at different heights, leaning over
   one another */
function plates(x, y, z, height, def, albedo) {
  const plateCount = R() < 0.4 ? 3 : 2,
    plateRadius = height * def.w * 0.5,
    startAngle = R() * TAU,
    stalkAlbedo = dark(mix3(albedo, def.trunk, 0.4), 0.8);
  /* the foot: its body, and on that the ridges that run down it, each in its own light. As one flat mark it was a board */
  for (let k = 0; k < 6; k++) {
    const turn = startAngle + k * 1.05,
      outX = k ? Math.cos(turn) : 0,
      outZ = k ? Math.sin(turn) : 0,
      share = k ? 0.12 : 0,
      ridge = shade(vary(stalkAlbedo, 0.12), k ? norm([outX, 0.3, outZ]) : [0, 0.4, 0], y + height * 0.2, 0.84);
    stroke(
      k ? 0.7 : 0, [x + outX * height * share * 1.3, y + height * 0.6, z + outZ * height * share * 1.3],
      [x + outX * height * share * 0.8, y + height * 0.25, z + outZ * height * share * 0.8],
      [x + outX * height * share * 1.3, y - height * (k ? 0.1 : 0.3), z + outZ * height * share * 1.3],
      height * (k ? 0.13 : 0.28), ridge, light(ridge), 0, k ? 0.4 : 0.1
    );
  }
  for (let k = 0; k < plateCount; k++) {
    const angle = startAngle + k * 2.7,
      shift = plateRadius * (k ? between(0.38, 0.5) : 0.08),
      level = k === 0 ? 0.88 : k === 1 ? 0.6 : 0.4,
      outX = Math.cos(angle),
      outZ = Math.sin(angle);
    plate(
      [x + outX * shift, y + height * level, z + outZ * shift],
      [x + outX * shift * 0.3, y + height * (k ? 0.08 : 0.16), z + outZ * shift * 0.3],
      plateRadius * (k ? between(0.52, 0.68) : between(0.86, 0.98)), angle,
      k ? between(0.08, 0.2) : between(0.02, 0.09),
      vary(albedo, 0.12), k > 0
    );
  }
}
/* one plate, round middle: a shallow dish with an uneven rim, which slopes down by lean the way angle goes. Its
   underside runs together to foot as a funnel, so that it grows out of the stalk; it is as thick as its pale growing
   rim, and short upright branchlets stand all over it */
function plate(middle, foot, radius, angle, lean, albedo, small) {
  const startAngle = R() * TAU,
    lobeCount = 3 + Math.floor(R() * 3),
    thickness = radius * 0.075,
    at = (turn, reach, lift = 0) => {
      const out = radius * reach * (1 + 0.07 * Math.sin(turn * lobeCount) + 0.035 * Math.sin(turn * 7 + startAngle));
      return [
        middle[0] + Math.cos(turn) * out,
        middle[1] + radius * 0.13 * reach * reach - lean * out * Math.cos(turn - angle) + lift,
        middle[2] + Math.sin(turn) * out
      ];
    },
    underCount = small ? 8 : 10;
  for (let i = 0; i < underCount; i++) {
    const turn = startAngle + (i / underCount) * TAU,
      rim = at(turn, 0.96, -thickness * 0.6),
      bow = [lerp(foot[0], rim[0], 0.36), lerp(foot[1], rim[1], 0.78), lerp(foot[2], rim[2], 0.36)],
      colour = shade(
        dark(albedo, 0.72), [Math.cos(turn) * 0.6, 0.15, Math.sin(turn) * 0.6], bow[1], between(0.78, 0.96)
      );
    stroke(
      small || i % 2 ? 0.5 : 0, rim, bow, foot, (radius * 7.4) / underCount, colour, light(colour), 1, 0.1, 0, 0,
      norm([Math.cos(turn), -1, Math.sin(turn)])
    );
  }
  const topCount = small ? 7 : 9,
    topNormal = norm([lean * Math.cos(angle), 1, lean * Math.sin(angle)]);
  for (let i = 0; i < topCount; i++) {
    const turn = startAngle + 0.3 + (i * 4 * TAU) / topCount,
      colour = shade(vary(albedo, 0.12), topNormal, middle[1], between(0.94, 1.06));
    stroke(
      small || i > 1 ? 0.5 : 0, at(turn, 1), at(turn, 0.5, i * 0.002), at(turn + 3, 0.1, i * 0.002),
      (radius * 7) / topCount, colour, light(colour), 0, 0.25, 0, 0, topNormal
    );
  }
  const matColour = shade(pale(albedo, 0.14), topNormal, middle[1], 1.06);
  stroke(
    0.7, at(startAngle, 0.8, radius * 0.06), at(startAngle, 0, radius * 0.08),
    at(startAngle + 3.14, 0.8, radius * 0.06),
    radius * 1.6, matColour, light(matColour), leafage(0, radius * 1.6, radius * 0.09), 0.25, 0, 0, topNormal
  );
  const rimCount = small ? 8 : 12;
  for (let i = 0; i < rimCount; i++) {
    const turn = startAngle + (i / rimCount) * TAU,
      next = turn + (TAU / rimCount) * 1.2,
      colour = shade(
        pale(albedo, 0.3), norm([Math.cos(turn) * 0.5, 0.8, Math.sin(turn) * 0.5]), middle[1], between(0.96, 1.06)
      );
    stroke(
      i % 2 ? 1 : 0.5, at(turn, 1.01, -thickness * 0.3), at((turn + next) / 2, 1.01, -thickness * 0.3),
      at(next, 1.01, -thickness * 0.3), thickness, colour, light(colour), 0, 0.3
    );
  }
  const branchletCount = small ? 14 : 30;
  for (let i = 0; i < branchletCount; i++) {
    const turn = i * 2.4 + between(-0.4, 0.4),
      reach = i % 2 ? between(0.82, 0.99) : Math.sqrt(R()) * 0.85,
      point = at(turn, reach),
      length = radius * between(0.055, 0.11),
      tip = offset(point, [Math.cos(turn) * 0.35, 1, Math.sin(turn) * 0.35], length),
      colour = shade(
        pale(albedo, between(0.15, 0.45)), [Math.cos(turn) * 0.3, 0.8, Math.sin(turn) * 0.3], point[1],
        between(0.92, 1.1)
      );
    stroke(i % 3 ? 2 : 1, tip, toward(tip, point, 0.5), point, radius * 0.045, colour, light(colour), 0, 0.1);
  }
}
/* A SCROLL CORAL: thin sheets that stand round and inside one another as the leaves of a rose do, each a piece of a
   wide funnel with a wavy pale rim; the inner ones steep, the outer ones low and spread */
function scrolls(x, y, z, height, def, albedo) {
  const sheetCount = 8,
    ribCount = 4,
    startAngle = R() * TAU,
    reachMost = height * def.w * 0.5;
  heart(x, y - height * 0.1, y + height * 0.34, z, reachMost * 0.7, def.trunk, 0.55);
  for (let i = 0; i < sheetCount; i++) {
    const u = Math.sqrt((i + 0.4) / sheetCount),
      angle = startAngle + i * 2.4,
      spread = lerp(1.5, 0.72, u),
      reach = reachMost * lerp(0.3, 1, u) * between(0.9, 1.06),
      rimHeight = height * lerp(0.98, 0.5, u) * between(0.92, 1.05),
      foot = [x + Math.cos(angle) * reachMost * 0.1 * u, y - 0.04, z + Math.sin(angle) * reachMost * 0.1 * u],
      sheetAlbedo = vary(albedo, 0.14),
      phase = R() * TAU,
      rimAt = turn => {
        const wave = Math.sin(turn * 5 + phase);
        return [
          foot[0] + Math.cos(turn) * reach * (1 + 0.06 * wave), y + rimHeight + height * 0.055 * wave,
          foot[2] + Math.sin(turn) * reach * (1 + 0.06 * wave)
        ];
      },
      width = ((reach * 2 * spread) / (ribCount - 1)) * 1.3;
    for (let k = 0; k < ribCount; k++) {
      const turn = angle + ((k / (ribCount - 1)) * 2 - 1) * spread,
        outX = Math.cos(turn),
        outZ = Math.sin(turn),
        rim = rimAt(turn),
        bow = [lerp(foot[0], rim[0], 0.42), lerp(y, rim[1], 0.6), lerp(foot[2], rim[2], 0.42)],
        within = norm([-outX * 0.9, 0.7, -outZ * 0.9]),
        inside = shade(sheetAlbedo, norm([-outX * 0.35, 0.85, -outZ * 0.35]), rim[1], between(0.92, 1.06)),
        outside = shade(
          dark(sheetAlbedo, 0.72), norm([outX * 0.7, 0.2, outZ * 0.7]), bow[1], between(0.8, 0.95)
        );
      stroke(i < 1 && k % 2 ? 0 : 0.5, rim, bow, foot, width, inside, light(inside), 1, 0.12, 0.15, 0, within);
      stroke(
        i > 4 && (k === 1 || k === 2) ? 0 : 0.5, offset(rim, within, -height * 0.02), offset(bow, within, -height * 0.03), foot,
        width, outside,
        light(outside), 1, 0.12, 0, 0, within
      );
      if (k) {
        const before = angle + (((k - 1) / (ribCount - 1)) * 2 - 1) * spread,
          edge = shade(pale(sheetAlbedo, 0.42), [0, 0.95, 0], rim[1], 1.04);
        stroke(
          k % 2 ? 0.7 : 1, rimAt(before - 0.05), rimAt((before + turn) / 2), rimAt(turn + 0.05), height * 0.035, edge,
          light(edge), 0, 0.25
        );
      }
    }
  }
}
/* A LETTUCE CORAL: a low mound closely set with thin upright leaves, turned every way, round and pale along the top */
function leaves(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    leafCount = 34,
    startAngle = R() * TAU;
  lump(0, [x, y, z], halfWidth * 0.76, height * 0.56, 8, dark(albedo, 0.66), {low: 0});
  for (let i = 0; i < leafCount; i++) {
    const u = Math.sqrt((i + 0.4) / leafCount),
      angle = startAngle + i * 2.4,
      outX = Math.cos(angle),
      outZ = Math.sin(angle),
      half = height * between(0.17, 0.25),
      top = y + height * (0.12 + 0.84 * Math.sqrt(1 - u * u * 0.94)) * between(0.92, 1.05),
      middle = [x + outX * halfWidth * 0.86 * u, top - half, z + outZ * halfWidth * 0.86 * u],
      turn = angle + between(-1.3, 1.3),
      face = norm([Math.cos(turn), 0.25, Math.sin(turn)]),
      across = norm(cross(face, UP_NORMAL)),
      upward = norm([outX * u * 0.45, 1, outZ * u * 0.45]),
      leafAlbedo = vary(albedo, 0.2),
      colour = shade(leafAlbedo, norm([outX * u * 0.7, 0.6, outZ * u * 0.7]), top, between(0.82, 1.02)),
      edge = shade(pale(leafAlbedo, 0.4), [outX * u * 0.3, 0.9, outZ * u * 0.3], top, 1.05),
      /* a place on its round edge, from one side (-1) to the other (1) */
      edgeAt = sideways =>
        offset(offset(middle, upward, half * Math.sqrt(1 - sideways * sideways)), across, half * 1.25 * sideways);
    stroke(
      i % 4 ? 1 : 0.5, offset(middle, upward, -half * 1.3), middle, offset(middle, upward, half),
      half * 2.5,
      colour, light(colour), 3, 0.1, 0.1, 0, face
    );
    stroke(i % 2 ? 1 : 0.7, edgeAt(-0.85), edgeAt(0), edgeAt(0.85), height * 0.035, edge, light(edge), 0, 0.2);
  }
}

/* THE MAZE of a brain coral: lines that run side by side over a dome (of radius 1, points [x, up, z]), gap apart, drawn
   with the dice it is given. All follow one course, rings round a place under its foot that wind as they go, so that
   they keep their distance nearly everywhere. The next line begins
   beside one that is there, and stops where the way between its neighbours grows too narrow, so none ever crosses
   another; there it leans against the nearest, and the two are a fork. Gives the lines, each a row of points
   MAZE_STEP apart */
const MAZE_STEP = 0.07,
  MAZE_FOOT = -0.12;
function layMaze(gap, mazeDice) {
  const some = (a, b) => a + (b - a) * mazeDice(),
    waves = [],
    poleUp = some(-0.6, -0.3),
    pole = [Math.sqrt(1 - poleUp * poleUp), poleUp, 0];
  for (let i = 0; i < 4; i++) {
    const pitch = some(3.6, 5.4),
      up = some(-0.8, 0.8),
      flat = Math.sqrt(1 - up * up),
      angle = some(0, TAU);
    waves.push([Math.cos(angle) * flat * pitch, up * pitch, Math.sin(angle) * flat * pitch, some(0, TAU)]);
  }
  /* which way the lines run at a point: across the way to the pole, that way bent by the waves */
  const course = point => {
    const slope = norm(offset(pole, point, -(pole[0] * point[0] + pole[1] * point[1])));
    for (const wave of waves) {
      const steep = 0.14 * Math.cos(wave[0] * point[0] + wave[1] * point[1] + wave[2] * point[2] + wave[3]);
      for (let i = 0; i < 3; i++) slope[i] += wave[i] * steep;
    }
    return norm(cross(point, slope));
  };
  const taken = [],
    lines = [];
  /* the nearest point of the lines there are, if it is nearer than reach */
  const nearest = (point, reach) => {
    let found = null,
      least = reach * reach;
    for (const other of taken) {
      const dx = other[0] - point[0],
        dy = other[1] - point[1],
        dz = other[2] - point[2],
        square = dx * dx + dy * dy + dz * dz;
      if (square < least) {
        least = square;
        found = other;
      }
    }
    return found;
  };
  /* on from a point, one way (1) or the other (-1) */
  const trace = (from, way) => {
    const points = [];
    let point = from,
      heading = times(course(from), way);
    for (let i = 0; i < 40; i++) {
      const next = norm(offset(point, heading, MAZE_STEP)),
        neighbour = nearest(next, gap * 0.76);
      if (neighbour) {
        if (points.length > 1) points.push(norm(toward(next, neighbour, 0.45)));
        break;
      }
      if (next[1] < MAZE_FOOT) break;
      points.push(next);
      const ahead = course(next),
        onward = ahead[0] * heading[0] + ahead[1] * heading[1] + ahead[2] * heading[2];
      /* at the pole there is no course: the line goes on as it went */
      if (Math.abs(onward) > 0.4) heading = times(ahead, onward < 0 ? -1 : 1);
      point = next;
    }
    return points;
  };
  const begin = (start, room = 0.93) => {
    if (start[1] < MAZE_FOOT || nearest(start, gap * room)) return;
    const line = [...trace(start, -1).reverse(), start, ...trace(start, 1)];
    if (line.length * MAZE_STEP < gap * 1.2) return;
    lines.push(line);
    taken.push(...line);
  };
  begin(norm([some(-0.4, 0.4), 1, some(-0.4, 0.4)]));
  /* taken grows as lines are laid: beside each of its points, on both sides */
  for (let i = 0; i < taken.length; i++) {
    const beside = cross(taken[i], course(taken[i]));
    begin(norm(offset(taken[i], beside, gap)));
    begin(norm(offset(taken[i], beside, -gap)));
  }
  /* and what is bare still */
  for (let i = 0; i < 150; i++) {
    const up = 1 - (i + 0.5) / 150,
      flat = Math.sqrt(1 - up * up);
    begin([Math.cos(i * 2.4) * flat, up, Math.sin(i * 2.4) * flat], 0.84);
  }
  return lines;
}
/* a handful of mazes for each gap, laid once: a coral takes one of them by its own dice and turns it its own way */
const MAZES = 10,
  mazes = new Map();
function maze(gap) {
  const which = Math.floor(R() * MAZES),
    key = gap * 1000 + which / MAZES;
  if (!mazes.has(key)) mazes.set(key, layMaze(gap, mkRng(4100 + which * 77)));
  return mazes.get(key);
}
/* A BRAIN CORAL: one smooth round mound, closed down to the bed, and on it a maze of ridges with the valleys between
   them, which are the skin under the ridges. gap: from ridge to ridge, of its radius; piece: how long a stroke of a
   ridge is; groove: its ridges are broad and have a groove along the top; valley: the tint of its valleys */
function brain(x, y, z, height, def, albedo, build) {
  const halfWidth = height * def.w * 0.5 * between(0.9, 1.1),
    centre = [x, y + height * 0.06, z],
    halfHeight = height * 0.94,
    valley = build.groove ? dark(albedo, 0.75) : dark(mix3(albedo, [0.3, 0.42, 0.3], 0.4), 0.79);
  /* the round of it from every side, in the tone of ridges and valleys together: the whole in the colour of its shady
     side, and in that two smaller ones nearer to the sun and lighter, which stand behind it to an eye on the shady
     side. They alone are of rank 0, so that they are the last to go: far off a few ridges lie on them, and the skin
     has gone, whose touches grown broad would stand out */
  for (const [size, shift, sunlit] of [[1, 0, -0.55], [0.7, 0.26, 0.4], [0.44, 0.44, 0.9]]) {
    const middle = [
        centre[0] + SUNH[0] * halfWidth * shift, centre[1] + halfHeight * shift * 0.5,
        centre[2] + SUNH[2] * halfWidth * shift
      ],
      tone = shade(dark(albedo, 0.9), norm([SUNH[0] * sunlit, 0.6, SUNH[2] * sunlit]), centre[1] + halfHeight * 0.4);
    stroke(
      0, offset(middle, UP_NORMAL, -halfHeight * size), middle, offset(middle, UP_NORMAL, halfHeight * size),
      halfWidth * 2 * size, tone, light(tone), 3, 0
    );
  }
  /* its skin: well inside the ridges, for a touch is flat and stands out at its sides */
  hide(centre, halfWidth * 0.9, halfHeight * 0.9, 12, valley, {
    round: 1, low: -0.2, ao: 0.2, dry: 0.05, big: 1.3, rank: 1
  });
  /* below, where it stands steep, its skin is laid round it, down into the bed: no hole at the foot */
  const wallCount = 7,
    wallY = centre[1] + halfHeight * 0.1,
    wallAt = around => [x + Math.cos(around) * halfWidth * 0.93, wallY, z + Math.sin(around) * halfWidth * 0.93];
  for (let i = 0; i < wallCount; i++) {
    const angle = (i / wallCount) * TAU,
      out = norm([Math.cos(angle), 0.15, Math.sin(angle)]),
      wall = shade(valley, norm([out[0] * 0.85, 0.42, out[2] * 0.85]), wallY, 0.9);
    stroke(
      1, wallAt(angle - 0.74), wallAt(angle), wallAt(angle + 0.74), halfHeight * 0.66, wall, light(wall), 0, 0, 0, 0,
      out
    );
  }
  const turn = R() * TAU,
    turnX = Math.cos(turn),
    turnZ = Math.sin(turn),
    place = (point, lift) => [
      centre[0] + point[0] * halfWidth * lift, centre[1] + point[1] * halfHeight * lift,
      centre[2] + point[2] * halfWidth * lift
    ],
    perPiece = build.piece / MAZE_STEP;
  let laid = 0;
  for (const line of maze(build.gap)) {
    const last = line.length - 1,
      pieces = Math.max(1, Math.round(last / perPiece)),
      at = position => {
        const i = Math.min(last - 1, Math.max(0, Math.floor(position)));
        const point = norm(toward(line[i], line[i + 1], clamp(position - i, 0, 1)));
        return [point[0] * turnX - point[2] * turnZ, point[1], point[0] * turnZ + point[2] * turnX];
      };
    for (let i = 0; i < pieces; i++) {
      const from = at((i / pieces) * last - 0.3),
        middle = at(((i + 0.5) / pieces) * last),
        to = at(((i + 1) / pieces) * last + 0.6),
        normal = norm([middle[0] / halfWidth, middle[1] / halfHeight, middle[2] / halfWidth]),
        facing = norm([normal[0] * 0.85, normal[1] * 0.7 + 0.28, normal[2] * 0.85]),
        footShade = 1 - 0.42 * clamp(0.6 - middle[1] * 1.3, 0, 1),
        colour = shade(pale(albedo, 0.06), facing, place(middle, 1)[1], 1.08 * footShade * between(0.97, 1.03));
      /* a flat stroke is round where it begins and frayed where it ends: the last is laid in from the end of the line */
      const isLast = i > 0 && i === pieces - 1;
      stroke(
        laid++ % 5 ? 1 : 0.5, place(isLast ? to : from, 1), place(middle, 1), place(isLast ? from : to, 1),
        halfWidth * build.gap * build.broad, colour, light(colour), 0, 0.04, 0, 0, normal
      );
      if (build.groove) {
        const grooveColour = shade(dark(albedo, 0.74), facing, place(middle, 1)[1], footShade);
        stroke(
          2, place(from, 1.012), place(middle, 1.012), place(to, 1.012), halfWidth * build.gap * 0.16, grooveColour,
          light(grooveColour), 0, 0.1, 0, 0, normal
        );
      }
    }
  }
}
/* A LOBE CORAL: a hill of round lobes, the old ones in the middle highest. mouths: a stony sponge, with the dark holes
   it breathes out by on top of each */
function lobes(x, y, z, height, def, albedo, build) {
  const halfWidth = height * def.w * 0.5,
    lobeCount = 9 + Math.floor(R() * 4),
    startAngle = R() * TAU;
  heart(x, y - height * 0.2, y + height * 0.72, z, halfWidth * 1.35, albedo, 0.6);
  for (let i = 0; i < lobeCount; i++) {
    const u = i ? Math.sqrt(i / lobeCount) * between(0.85, 1.05) : 0,
      angle = startAngle + i * 2.4,
      radius = halfWidth * (i ? between(0.25, 0.4) : 0.42),
      lobeHeight = height * (1 - 0.62 * u * u) * between(0.85, 1.02),
      tall = radius * between(1, 1.25),
      centre = [
        x + Math.cos(angle) * halfWidth * u * 0.74, y + lobeHeight - tall, z + Math.sin(angle) * halfWidth * u * 0.74
      ];
    lump(i < 5 ? 0 : 0.5, centre, radius, tall, i ? 11 : 13, vary(albedo, 0.1), {low: 0.45});
    if (build.mouths) {
      const top = offset(centre, norm([Math.cos(angle) * u, 1.6, Math.sin(angle) * u]), tall * 0.99),
        rim = shade(pale(albedo, 0.25), UP_NORMAL, top[1], 1.04),
        inside = shade(dark(albedo, 0.3), [0, 0.5, 0], top[1], 0.6);
      dab(1, top, radius * 0.24, rim, light(rim), 0, 0);
      dab(1, offset(top, UP_NORMAL, radius * 0.1), radius * 0.15, inside, light(inside), 0, 0);
    }
  }
}
/* A CORALLINE ROCK: ledges one over the other, each with the dark of its overhang under it, knobbed and holed. skin: a
   grey rock, on which the alga lies in thin patches with bare stone between them */
function ledges(x, y, z, height, def, albedo, build) {
  const halfWidth = height * def.w * 0.5,
    ledgeCount = 8,
    startAngle = R() * TAU,
    stone = build.skin ? mix3(def.trunk, [0.46, 0.42, 0.36], 0.75) : albedo;
  heart(x, y - height * 0.2, y + height * 0.7, z, halfWidth * 1.3, dark(stone, 0.6), 0.5);
  for (let i = 0; i < ledgeCount; i++) {
    const u = i ? Math.sqrt(i / ledgeCount) * between(0.85, 1.05) : 0,
      angle = startAngle + i * 2.4,
      wide = halfWidth * (i ? between(0.36, 0.5) : 0.52),
      tall = height * between(0.2, 0.28),
      centre = [
        x + Math.cos(angle) * halfWidth * u * 0.68, y + height * lerp(0.8, 0.12, u * u) * between(0.9, 1.05),
        z + Math.sin(angle) * halfWidth * u * 0.68
      ],
      ledgeAlbedo = vary(stone, 0.14),
      under = shade(dark(stone, 0.45), [0, 0.2, 0], centre[1] - tall, 0.6);
    /* the shade under it, and the stone down to the next ledge */
    stroke(
      0.5, [centre[0], centre[1] - tall * 1.9, centre[2]], [centre[0], centre[1] - tall * 0.8, centre[2]],
      offset(centre, UP_NORMAL, tall * 0.3), wide * 1.6, under, light(under), 3, 0.1
    );
    lump(i < 4 ? 0 : 0.5, centre, wide, tall, build.skin ? 7 : 9, ledgeAlbedo, {ao: 0.75});
    for (let k = 0; k < 6; k++) {
      const turn = angle + k * 2.4,
        rise = build.skin ? between(0.15, 0.9) : between(-0.1, 0.8),
        flat = Math.sqrt(1 - rise * rise),
        normal = norm([(Math.cos(turn) * flat) / wide, rise / tall, (Math.sin(turn) * flat) / wide]),
        point = [
          centre[0] + Math.cos(turn) * flat * wide, centre[1] + rise * tall, centre[2] + Math.sin(turn) * flat * wide
        ],
        isHole = !build.skin && k % 3 === 2,
        colour = isHole
          ? shade(dark(albedo, 0.35), [0, 0.4, 0], point[1], 0.7)
          : shade(vary(pale(albedo, build.skin ? 0.05 : 0.14), 0.16), norm([normal[0], normal[1] + 0.35, normal[2]]),
            point[1], between(0.95, 1.1));
      if (build.skin)
        disc(
          k < 3 ? 0.5 : 0.7, offset(point, normal, height * 0.02), wide * between(0.34, 0.62), colour, light(colour),
          normal,
          0.45
        );
      else
        dab(
          k < 3 ? 1 : 2, point, height * (isHole ? between(0.035, 0.05) : between(0.035, 0.06)), colour,
          light(colour), 0, 0
        );
    }
  }
}
/* A SANDCASTLE WORM: swollen banks of sand that many worms built together, closely pitted with the mouths of their
   tubes, each a dark hole in a pale rim */
function honeycomb(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    bankCount = 5,
    startAngle = R() * TAU;
  heart(x, y - height * 0.2, y + height * 0.65, z, halfWidth * 1.3, albedo, 0.6);
  for (let i = 0; i < bankCount; i++) {
    const u = i ? Math.sqrt(i / bankCount) : 0,
      angle = startAngle + i * 2.4,
      wide = halfWidth * (i ? between(0.38, 0.48) : 0.52),
      tall = height * (i ? between(0.34, 0.44) : 0.5),
      centre = [
        x + Math.cos(angle) * halfWidth * u * 0.62, y + height * lerp(1, 0.5, u * u) - tall,
        z + Math.sin(angle) * halfWidth * u * 0.62
      ];
    lump(i < 4 ? 0 : 0.5, centre, wide, tall, 9, vary(albedo, 0.1));
    const mouthCount = 15;
    for (let k = 0; k < mouthCount; k++) {
      const rise = 1 - ((k + 0.5) / mouthCount) * 1.05,
        flat = Math.sqrt(1 - rise * rise),
        turn = angle + k * 2.4,
        normal = norm([(Math.cos(turn) * flat) / wide, rise / tall, (Math.sin(turn) * flat) / wide]),
        point = [
          centre[0] + Math.cos(turn) * flat * wide * 1.02, centre[1] + rise * tall * 1.02,
          centre[2] + Math.sin(turn) * flat * wide * 1.02
        ],
        size = height * between(0.05, 0.066),
        rim = shade(pale(albedo, 0.28), norm([normal[0], normal[1] + 0.3, normal[2]]), point[1], 1.05),
        inside = shade(dark(albedo, 0.3), [0, 0.4, 0], point[1], 0.65);
      disc(1, offset(point, normal, size * 0.3), size, rim, light(rim), normal, 0.1);
      disc(k % 2 ? 1 : 0.7, offset(point, normal, size * 0.5), size * 0.66, inside, light(inside), normal, 0.1);
    }
  }
}
/* A GIANT PAVONA: thick upright columns grown into one another, with sharp ridges that run up them */
function ridges(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    columnCount = 9,
    ridgeCount = 7,
    startAngle = R() * TAU;
  heart(x, y - height * 0.2, y + height * 0.65, z, halfWidth * 1.3, albedo, 0.5);
  for (let i = 0; i < columnCount; i++) {
    const u = i ? Math.sqrt(i / columnCount) : 0,
      angle = startAngle + i * 2.4,
      wide = halfWidth * between(0.24, 0.34),
      top = height * (1 - 0.45 * u * u) * between(0.86, 1.03),
      tall = top * 0.56,
      centre = [
        x + Math.cos(angle) * halfWidth * u * 0.76, y + top - tall, z + Math.sin(angle) * halfWidth * u * 0.76
      ],
      columnAlbedo = vary(albedo, 0.12);
    lump(i < 5 ? 0 : 0.5, centre, wide, tall, 6, dark(columnAlbedo, 0.86), {low: 0.3});
    for (let k = 0; k < ridgeCount; k++) {
      const turn = angle + (k / ridgeCount) * TAU + between(-0.12, 0.12),
        outX = Math.cos(turn),
        outZ = Math.sin(turn),
        ridgeAt = (reach, rise) => [
          centre[0] + outX * wide * reach, centre[1] + tall * rise, centre[2] + outZ * wide * reach
        ],
        colour = shade(
          pale(columnAlbedo, k % 2 ? 0.12 : 0), norm([outX * 0.7, 0.55, outZ * 0.7]), centre[1] + tall * 0.4,
          between(0.95, 1.1)
        );
      stroke(
        k % 3 ? 1 : 0.5, ridgeAt(0.45, 0.98), ridgeAt(1.02, 0.36), ridgeAt(1.05, -0.6), wide * between(0.26, 0.36),
        colour,
        light(colour), 0, 0.2
      );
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
/* A BLUE CORAL, and a blade fire coral: broad upright plates that end in blunt lobes, turned every way, all grown up
   out of one base */
function blades(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    plateCount = 8,
    startAngle = R() * TAU;
  lump(0, [x, y, z], halfWidth * 0.5, height * 0.24, 4, dark(albedo, 0.62), {low: 0});
  for (let i = 0; i < plateCount; i++) {
    const u = Math.sqrt((i + 0.3) / plateCount),
      angle = startAngle + i * 2.4,
      outX = Math.cos(angle),
      outZ = Math.sin(angle),
      bladeHeight = height * (1 - 0.42 * u * u) * between(0.82, 1),
      width = height * between(0.34, 0.5),
      turn = angle + between(-1.4, 1.4),
      face = norm([Math.cos(turn), 0.15, Math.sin(turn)]),
      across = norm(cross(face, UP_NORMAL)),
      foot = [x + outX * halfWidth * u * 0.42, y - 0.05, z + outZ * halfWidth * u * 0.42],
      top = [x + outX * halfWidth * u * 0.8, y + bladeHeight * 0.8, z + outZ * halfWidth * u * 0.8],
      plateAlbedo = vary(albedo, 0.18),
      colour = shade(
        plateAlbedo, norm([outX * 0.45 + SUNH[0] * 0.3, 0.5, outZ * 0.45 + SUNH[2] * 0.3]), top[1], between(0.86, 1.06)
      ),
      edgeColour = shade(dark(plateAlbedo, 0.8), [outX * 0.5, 0.3, outZ * 0.5], top[1], 0.9);
    /* as thick as a finger where it is seen from its edge, and the plate itself, narrower toward its foot */
    stroke(1, top, toward(top, foot, 0.5), foot, height * 0.1, edgeColour, light(edgeColour), 0, 0.12);
    stroke(
      i < 5 ? 0 : 0.5, top, toward(top, foot, 0.45), offset(foot, [foot[0] - top[0], -bladeHeight, foot[2] - top[2]],
      0.4),
      width, colour, light(colour), 1, 0.12, 0, 0, face
    );
    for (let k = -1; k < 2; k++) {
      const radius = width * between(0.23, 0.3),
        lobe = offset(offset(top, across, k * width * 0.32), UP_NORMAL, height * (k ? between(-0.02, 0.08) : 0.09)),
        lobeColour = vary(colour, 0.06),
        paleColour = shade(pale(plateAlbedo, 0.42), [0, 0.9, 0], lobe[1], 1.05);
      stroke(
        k || i > 4 ? 1 : 0.5, offset(lobe, UP_NORMAL, -radius * 1.5), lobe, offset(lobe, UP_NORMAL, radius * 1.3),
        radius * 2, lobeColour, light(lobeColour), 3, 0.1, 0, 0, face
      );
      if (k === (i % 2 ? 1 : -1)) continue;
      stroke(
        k ? 1 : 0.7, offset(offset(lobe, across, -radius * 0.7), UP_NORMAL, radius * 0.8),
        offset(lobe, UP_NORMAL, radius * 1.25), offset(offset(lobe, across, radius * 0.7), UP_NORMAL, radius * 0.8),
        height * 0.04, paleColour, light(paleColour), 0, 0.2
      );
    }
  }
}
/* AN ORGAN PIPE CORAL: a low round mound of fine red pipes side by side, and on the end of each a pale green polyp */
function pipes(x, y, z, height, def, albedo) {
  const halfWidth = height * def.w * 0.5,
    pipeCount = 68,
    polypBase = [0.52, 0.64, 0.46];
  lump(0, [x, y + height * 0.04, z], halfWidth * 0.78, height * 0.74, 8, dark(albedo, 0.52), {low: 0});
  for (let i = 0; i < pipeCount; i++) {
    const u = 1 - ((i + 0.5) / pipeCount) * 0.94,
      ring = Math.sqrt(1 - u * u),
      angle = i * 2.4,
      outX = Math.cos(angle) * ring,
      outZ = Math.sin(angle) * ring,
      reach = between(0.97, 1.05),
      tip = [x + outX * halfWidth * reach, y + height * (0.05 + 0.92 * u) * reach, z + outZ * halfWidth * reach],
      direction = norm([outX * 0.5, 0.85, outZ * 0.5]),
      length = height * between(0.24, 0.36),
      root = offset(tip, direction, -length),
      colour = shade(vary(albedo, 0.22), norm([outX * 0.8, 0.5, outZ * 0.8]), tip[1], between(0.86, 1.12));
    stroke(
      i % 3 ? 1 : 0.5, tip, toward(tip, root, 0.5), root, height * 0.088, colour, light(colour),
      0, 0.1
    );
    if (i % 4) {
      const polypShade = shade(vary(polypBase, 0.2), norm([outX * 0.4, 0.9, outZ * 0.4]), tip[1], 1.05);
      dab(
        i % 4 === 1 ? 0.7 : 1, offset(tip, direction, height * 0.015), height * 0.044, polypShade, light(polypShade),
        0.3,
        0.05
      );
    }
  }
}
/* A TOADSTOOL LEATHER CORAL: a stout stalk that widens into a broad cap, whose edge folds up and down, furred with fine
   polyps */
function toadstool(x, y, z, height, def, albedo) {
  const capRadius = height * def.w * 0.5,
    capY = y + height * 0.8,
    segments = 11,
    startAngle = R() * TAU,
    phase = R() * TAU,
    foldCount = 3 + Math.floor(R() * 2),
    tintedAlbedo = vary(albedo, 0.12),
    stalkAlbedo = mix3(tintedAlbedo, def.trunk, 0.5),
    capAt = (angle, reach, lift = 0) => [
      x + Math.cos(angle) * capRadius * reach,
      capY + height * (0.1 * (1 - reach * reach) + 0.13 * Math.sin(angle * foldCount + phase) * reach * reach) + lift,
      z + Math.sin(angle) * capRadius * reach
    ],
    stalkColour = shade(dark(stalkAlbedo, 0.85), [0, 0.4, 0], y + height * 0.3, 0.88);
  stroke(
    0, [x, capY, z], [x, y + height * 0.36, z], [x, y - 0.1, z], height * 0.42, stalkColour, light(stalkColour), 0, 0
  );
  /* the stalk widens into the underside of the cap: folds that run from its rim down to the foot */
  for (let i = 0; i < 9; i++) {
    const angle = startAngle + (i / 9) * TAU,
      outX = Math.cos(angle),
      outZ = Math.sin(angle),
      rim = capAt(angle, 0.94, -height * 0.035),
      foot = [x + outX * height * 0.17, y + height * 0.02, z + outZ * height * 0.17],
      bow = [x + outX * capRadius * 0.34, y + height * 0.52, z + outZ * capRadius * 0.34],
      colour = shade(stalkAlbedo, norm([outX * 0.8, 0.15, outZ * 0.8]), bow[1], between(0.72, 0.84));
    stroke(
      i % 3 ? 0.5 : 0, rim, bow, foot, capRadius * 0.74, colour, light(colour), 1, 0.05, 0.05, 0,
      norm([outX, -0.7, outZ])
    );
  }
  for (let i = 0; i < segments; i++) {
    const angle = startAngle + (i / segments) * TAU,
      next = angle + TAU / segments,
      fold = Math.sin(angle * foldCount + phase),
      rimPoint = capAt(angle, 1),
      slope = Math.cos(angle * foldCount + phase) * foldCount * 0.13 * (height / capRadius),
      normal = norm([
        -Math.cos(angle) * fold * 0.35 + Math.sin(angle) * slope, 1,
        -Math.sin(angle) * fold * 0.35 - Math.cos(angle) * slope
      ]),
      colour = shade(
        vary(tintedAlbedo, 0.08), norm([normal[0] * 0.8, 0.85, normal[2] * 0.8]), capY,
        between(0.96, 1.05) * (0.97 + 0.07 * fold)
      ),
      rimColour = shade(pale(tintedAlbedo, 0.32), norm([Math.cos(angle) * 0.4, 0.8, Math.sin(angle) * 0.4]), capY,
        1.02);
    stroke(
      i % 3 ? 0.5 : 0, rimPoint, capAt(angle, 0.55, (i % 3) * 0.004), capAt(angle + 3, 0.06, (i % 3) * 0.004),
      capRadius * 0.72, colour, light(colour), 0, 0.1, 0.1, 0, normal
    );
    /* the rim, thick and pale where it turns over */
    stroke(
      i % 2 ? 0.7 : 0.5, rimPoint, capAt((angle + next) / 2, 1.03), capAt(next + 0.08, 1), height * 0.07, rimColour,
      light(rimColour), 0, 0.15
    );
  }
  for (let i = 0; i < 44; i++) {
    const angle = i * 2.4,
      point = capAt(angle, Math.sqrt((i + 0.5) / 44) * 0.98, 0.01),
      length = height * between(0.045, 0.075),
      colour = shade(pale(tintedAlbedo, 0.5), [0, 0.9, 0], point[1], between(0.95, 1.12));
    stroke(
      i % 4 ? 3 : 2, point, offset(point, UP_NORMAL, length * 0.5),
      offset(point, [between(-0.2, 0.2), 1, between(-0.2, 0.2)], length), height * 0.018, colour, light(colour), 0, 0.1,
      0.3, 0, null, length * 0.5
    );
  }
}
/* A CARNATION CORAL: thick pale limbs, half see-through, that part from one trunk, and round them a bushy crown of many
   small spiky bunches of polyps */
function posy(x, y, z, height, def, albedo, build, bloom) {
  const limbCount = 5,
    bunchCount = 16,
    startAngle = R() * TAU,
    polypAlbedo = vary(bloom || albedo, 0.1),
    trunkAlbedo = mix3(def.trunk, polypAlbedo, 0.18),
    halfWidth = height * def.w * 0.5,
    trunkColour = shade(trunkAlbedo, [SUNH[0] * 0.5, 0.4, SUNH[2] * 0.5], y + height * 0.3, 0.9),
    limbs = [];
  stroke(
    0, [x, y + height * 0.62, z], [x + between(-0.05, 0.05) * height, y + height * 0.3, z], [x, y - 0.05, z],
    height * 0.2, trunkColour, light(trunkColour), 0, 0.1, 0.4
  );
  for (let i = 0; i < limbCount; i++) {
    const angle = startAngle + i * 2.4,
      tip = [
        x + Math.cos(angle) * halfWidth * 0.62, y + height * lerp(0.44, 0.74, (i * 0.618) % 1),
        z + Math.sin(angle) * halfWidth * 0.62
      ],
      root = [x, y + height * between(0.16, 0.3), z],
      bow = [lerp(root[0], tip[0], 0.6), lerp(root[1], tip[1], 0.42), lerp(root[2], tip[2], 0.6)],
      colour = vary(trunkColour, 0.08);
    limbs.push(tip);
    stroke(0.5, tip, bow, root, height * 0.115, colour, light(colour), 0, 0.1, 0.4);
  }
  for (let i = 0; i < bunchCount; i++) {
    /* the bunches lie over an egg-shaped crown; the lowest hang on the ends of the limbs */
    const rise = 1 - ((i + 0.5) / bunchCount) * 1.35,
      flat = Math.sqrt(1 - rise * rise),
      angle = startAngle + i * 2.4,
      direction = norm([Math.cos(angle) * flat, rise * 0.8 + 0.12, Math.sin(angle) * flat]),
      reach = between(0.76, 1.02),
      head = [
        x + Math.cos(angle) * flat * halfWidth * reach, y + height * (0.62 + 0.3 * rise * reach),
        z + Math.sin(angle) * flat * halfWidth * reach
      ],
      radius = height * between(0.14, 0.185),
      bunchAlbedo = vary(polypAlbedo, 0.18),
      colour = shade(
        dark(bunchAlbedo, 0.86), norm([direction[0] * 0.6, 0.55, direction[2] * 0.6]), head[1],
        between(0.88, 1) * (rise < 0 ? 0.85 : 1)
      );
    stroke(
      i % 3 ? 0.5 : 0, offset(head, direction, -radius * 1.1), head, offset(head, direction, radius * 0.9),
      radius * 2.1,
      colour, light(colour), leafage(0, radius * 2.1, radius * 0.42), 0.1, 0.4, 0.05
    );
    for (let k = 0; k < 3; k++) {
      const across = perpendicular(direction, null, k * 2.1 + i),
        spike = norm(offset(direction, across, between(0.5, 1.1))),
        tip = offset(head, spike, radius * between(1.05, 1.4)),
        spikeColour = shade(
          pale(bunchAlbedo, between(0.1, 0.35)), norm([spike[0] * 0.5, 0.7, spike[2] * 0.5]), tip[1], between(1, 1.14)
        );
      stroke(
        k ? 1 : 0.7, offset(head, spike, radius * 0.2), offset(head, spike, radius * 0.7), tip, radius * 0.5,
        spikeColour, light(spikeColour), 2, 0.15, 0.45, 0.1
      );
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
    /* the net between the branches: marks that lie in its plane, one before the other, broken into fine flecks, so that the
       water shows through its holes; whole from afar, a breath of its colour */
    for (let i = 0; i < 5; i++) {
      const shift = i ? (i - 2.5) * 0.4 : 0,
        scale = i ? 0.4 : 0.74,
        colour = shade(
          vary(dark(tintedAlbedo, 0.8), 0.12), [SUNH[0] * 0.3, 0.5, SUNH[2] * 0.3], y + height * 0.6, 0.95
        ),
        planeShift = (i - 1) * 0.012,
        pointAt = fraction => [
          /* they part from the foot as the ribs do */
          x + along[0] * halfWidth * shift * (0.35 + 1.05 * fraction) + face[0] * planeShift, y + height * fraction,
          z + along[2] * halfWidth * shift * (0.35 + 1.05 * fraction) + face[2] * planeShift
        ];
      stroke(
        i ? 0.5 : 0, pointAt(i ? 0.24 : 0.12), pointAt(i ? 0.55 : 0.55), pointAt(i ? 0.9 - 0.1 * Math.abs(shift) : 1),
        halfWidth * 2 * scale, colour, light(colour), leafage(2, halfWidth * 2 * scale, height * 0.023), 0.1, 0.5, 0, face, 0,
        build.veil > 0.6 ? 0.42 : 0.4 + 0.16 * build.veil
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
  if (build.veil > 0.6) {
    /* near by, the net itself over the whole face: fine threads that part from the foot as the ribs do, and between them
       short ones across, row over row, each row set off against the one below it as bricks are, so that the holes are
       meshes and not a web's rings. Far off they go, and the sheet behind them is what is left */
    const open = 0.92 * clamp(def.w, 0.6, 1.2),
      threads = 16,
      rows = 12,
      onFace = (turn, reach, lift = 0) => {
        const spread = turn / open,
          far = height * reach * (1 - 0.1 * spread * spread);
        return [
          x + along[0] * Math.sin(turn) * far, y + height * (0.13 + lift) + Math.cos(turn) * far,
          z + along[2] * Math.sin(turn) * far
        ];
      },
      thread = (rank, from, middle, to) => {
        const colour = shade(vary(dark(tintedAlbedo, 0.86), 0.12), [0, 0.7, 0], middle[1], between(0.92, 1.06));
        stroke(rank, from, middle, to, height * 0.0058, colour, colour, 0, 0.05, 0.4);
      };
    for (let i = 0; i < threads; i++) {
      const turn = ((i + 0.5) / threads * 2 - 1) * open + between(-0.03, 0.03),
        bow = between(-0.06, 0.06);
      thread(2, onFace(turn * 0.9, 0.22), onFace(turn + bow, 0.52), onFace(turn, between(0.74, 0.84)));
    }
    for (let row = 0; row < rows; row++) {
      const reach = 0.26 + (0.54 * row) / (rows - 1),
        pieces = 5 + Math.round(row * 0.6);
      for (let k = 0; k < pieces; k++) {
        const middle = ((k + (row % 2 ? 0.25 : 0.75)) / pieces * 2 - 1) * open,
          half = (open / pieces) * between(0.75, 1),
          slant = between(-0.03, 0.03);
        thread(
          2.3 + 0.3 * (k % 2), onFace(middle - half, reach - slant), onFace(middle, reach + between(-0.012, 0.022)),
          onFace(middle + half, reach + slant)
        );
      }
    }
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
    count = 64,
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
      radius = height * between(0.095, 0.125),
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
    /* from afar one touch; near by the arms, that run out past a smaller, darker one to blunt tips, through its middle from
       side to side, all in the plane of the head. Four to a head and the last to be drawn: with six that stayed on from afar
       the reef of world 14 took 2 ms a frame more */
    const inner = dark(discColour, 0.8);
    stroke(
      i % 2 ? 0.7 : 0.3, offset(head, across, -radius * 0.74), offset(head, direction, radius * 0.1), offset(head, across, radius * 0.74),
      radius * 1.5, inner, light(inner), 3, 0.2, 0.35, 0.05, direction
    );
    const other = norm(cross(direction, across)),
      turned = R() * TAU;
    for (let k = 0; k < 4; k++) {
      const turn = turned + (k * Math.PI) / 4 + between(-0.08, 0.08),
        reach = radius * between(0.98, 1.2),
        ray = [0, 1, 2].map(q => (across[q] * Math.cos(turn) + other[q] * Math.sin(turn)) * reach),
        droop = k % 2 ? 0.05 : -0.12,
        armColour = k % 2 ? discColour : light(discColour),
        end = sign => [0, 1, 2].map(q => head[q] + sign * ray[q] + direction[q] * radius * droop);
      stroke(
        3, end(-1), offset(head, direction, radius * 0.16), end(1), radius * 0.36, armColour, light(armColour), 0, 0.05,
        0.35, 0.05, direction
      );
    }
    dab(i % 2 ? 2 : 1, offset(head, direction, radius * 0.25), radius * 0.27, eyeColour, light(eyeColour), 0.2, 0.1);
    fringeSway = 0;
  }
}
/* BLACK CORAL: a bush of fine plumes, white where it lives: branches that part twice, and on each end a soft feather */
function plume(x, y, z, height, def, albedo, build) {
  const startAngle = R() * TAU,
    count = build.stems,
    tintedAlbedo = vary(albedo, 0.08),
    wood = mix3(tintedAlbedo, [0.3, 0.26, 0.22], 0.4),
    haze = shade(tintedAlbedo, [0, 0.6, 0], y + height * 0.4, 0.8),
    hazeWidth = height * def.w * 0.8;
  /* all its twigs seen together: a broken veil inside the bush */
  stroke(
    0, [x, y + height * 0.24, z], [x, y + height * 0.55, z], [x, y + height * 0.9, z], hazeWidth, haze, light(haze),
    leafage(0, hazeWidth, height * 0.045), 0.3, 0.4, 0, null, 0, 0.55
  );
  const endFeather = (tip, direction, length) => {
    const across = perpendicular(direction, null, R() * TAU),
      colour = shade(
        vary(tintedAlbedo, 0.12), norm([direction[0] * 0.5, 0.7, direction[2] * 0.5]), tip[1], between(0.88, 1.08)
      ),
      startPoint = offset(tip, direction, -length * 0.9),
      endPoint = offset(offset(tip, direction, length * 0.75), [0, -1, 0], length * 0.14),
      bow = offset(toward(startPoint, endPoint, 0.5), across, length * 0.08),
      width = length * 0.38;
    stroke(1, startPoint, bow, endPoint, width, colour, light(colour), leafage(2, width, height * 0.018), 0.5, 0.45);
    for (let k = 0; k < 5; k++) {
      const point = along(startPoint, bow, endPoint, 0.2 + 0.16 * k),
        sign = k % 2 ? 1 : -1,
        barbTip = offset(offset(point, across, sign * length * 0.32), direction, length * 0.36),
        barbColour = shade(pale(tintedAlbedo, 0.25), [0, 0.8, 0], point[1], between(0.95, 1.08));
      stroke(
        k < 3 ? 1 : 2, point, offset(toward(point, barbTip, 0.5), across, sign * length * 0.04), barbTip,
        height * 0.011,
        barbColour, barbColour, 1, 0.2, 0.4
      );
    }
  };
  for (let i = 0; i < count; i++) {
    const angle = startAngle + i * 2.4,
      reach = Math.sqrt((i + 0.4) / count),
      direction = norm([Math.cos(angle) * reach * def.w * 0.85, 0.75, Math.sin(angle) * reach * def.w * 0.85]);
    branch(
      [x, y - 0.04, z], direction, height * between(0.34, 0.44), height * 0.028, 1,
      {n: 3.4, an: 0.6, sk: 0.7, th: 0.65, up: 0.12, bend: 0.12, end: endFeather}, wood, i < 3 ? 0 : 0.5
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
    /* no two ribs stand equally far apart, or as high */
    const angle = startAngle + ((i + (build.cup ? 0 : between(-0.28, 0.28))) / ribCount) * TAU,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      ribHeight = height * (build.cup ? between(0.96, 1.04) : between(0.9, 1.07)),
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
        pale(tintedAlbedo, 0.15), norm([cosAngle * 0.8, 0.5, sinAngle * 0.8]), y + height * 0.6, 1.04
      ),
      furrowColour = shade(
        dark(tintedAlbedo, 0.5), norm([Math.cos(nextAngle), 0.2, Math.sin(nextAngle)]), y + height * 0.5, 0.85
      );
    if (!build.cup) {
      /* its ridge is a row of knobs and horns, not a stripe: short marks down it, each a little aside of the last */
      const onWall = (angle, share, scale) => {
        const wide = share > 0.53
          ? lerp(bulge, mouthRatio + 0.12, ((share - 0.53) / 0.47) ** 1.6)
          : lerp(0.68, bulge, 1 - ((0.53 - share) / 0.53) ** 1.8);
        return [
          x + Math.cos(angle) * halfWidth * wide * scale, y + ribHeight * share, z + Math.sin(angle) * halfWidth * wide * scale
        ];
      };
      for (let share = between(0.92, 1); share > 0.12; ) {
        const long = between(0.16, 0.36),
          aside = angle + between(-0.09, 0.09),
          slant = between(-0.07, 0.07),
          knob = times(ridgeColour, lerp(0.68, 1.06, share) * between(0.9, 1.1));
        stroke(
          share > 0.5 ? 1 : 2, onWall(aside, share, 1.03), onWall(aside + slant * 0.5, share - long * 0.5, 1.09),
          onWall(aside + slant, share - long, 1.02), halfWidth * between(0.08, 0.16), knob, light(knob), 0, 0.55, 0, 0, normal
        );
        share -= long * between(0.8, 1.25);
      }
      const top = between(0.72, 0.98),
        middle = top - between(0.18, 0.3);
      stroke(
        2, onWall(nextAngle, top, 1.045), onWall(nextAngle + between(-0.05, 0.05), middle, 1.045),
        onWall(nextAngle, middle - between(0.12, 0.36), 1.045), halfWidth * between(0.05, 0.12), furrowColour,
        light(furrowColour), 2, 0.4, 0, 0, normal
      );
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
/* A PUFFBALL SPONGE, and a bath sponge: a round ball with a dimpled skin, that sits on the rock */
function puff(x, y, z, height, def, albedo) {
  const radius = height * 0.5,
    centre = [x, y + height * 0.46, z];
  lump(0, centre, radius * 1.05, radius, 24, albedo, {low: 0.7, ao: 0.4, dry: 0.08});
  for (let i = 0; i < 20; i++) {
    const u = 1 - ((i + 0.5) / 20) * 1.5,
      ringRadius = Math.sqrt(1 - u * u),
      angle = i * 2.4,
      normal = [Math.cos(angle) * ringRadius, u, Math.sin(angle) * ringRadius],
      point = offset(centre, normal, radius * 1.05),
      colour = shade(dark(albedo, 0.6), norm([normal[0], normal[1] + 0.3, normal[2]]), point[1], 0.9);
    disc(i % 2 ? 2 : 1, point, radius * between(0.06, 0.09), colour, light(colour), normal);
  }
}
/* A PLUMOSE ANEMONE: one smooth round column, narrowest in the middle, that spreads on the rock; a collar round its top;
   and over that a crown broader than the column, in lobes, of so many fine tentacles that it is down */
function plumose(x, y, z, height, def, albedo, build) {
  const crownWidth = height * def.w * 0.5 * between(1.05, 1.25),
    waist = crownWidth * 0.42,
    top = y + height * build.column,
    skin = mix3(def.trunk, albedo, 0.55),
    crownAlbedo = vary(albedo, 0.08),
    shadeCount = 5;
  /* the column faces the eye from every side, so its edge is closed. Its round is in the light: the whole of it in the
     colour of its shady side, and over that narrower ones, each a little nearer to the sun and lighter; from the
     shady side they stand behind the first. Each shade is the column, its foot that spreads, and its top that opens */
  for (let i = 0; i < shadeCount; i++) {
    const share = i / (shadeCount - 1),
      shift = waist * 0.62 * share,
      columnX = x + SUNH[0] * shift,
      columnZ = z + SUNH[2] * shift,
      narrower = 1 - 0.62 * share,
      facing = norm([SUNH[0] * lerp(-0.4, 1, share), 0.5, SUNH[2] * lerp(-0.4, 1, share)]),
      colour = shade(skin, facing, y + height * 0.4, lerp(0.92, 1, share)),
      half = lerp(y, top, 0.7),
      part = (from, to, width, shape) =>
        stroke(
          i ? 0.5 : 0, [columnX, from, columnZ], [columnX, (from + to) / 2, columnZ], [columnX, to, columnZ],
          width * narrower, colour, colour, shape, 0, 0.15
        );
    part(top + height * 0.05, y - height * 0.1, waist * 2, 0);
    part(y - height * 0.07, half, waist * 3.2, 1);
    part(top + height * 0.04, lerp(y, top, 0.4), waist * 2.7, 1);
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * TAU,
      collarAt = turn => [x + Math.cos(turn) * waist * 1.36, top - height * 0.02, z + Math.sin(turn) * waist * 1.36],
      collar = shade(pale(skin, 0.2), norm([Math.cos(angle), 0.6, Math.sin(angle)]), top, 1);
    stroke(
      1, collarAt(angle - 0.62), collarAt(angle), collarAt(angle + 0.62), height * 0.04, collar, light(collar), 0, 0,
      0.2
    );
  }
  fringeFrom = top;
  fringeLength = height * (1 - build.column);
  fringeSway = gives(fringeLength * 0.8, top);
  const lobeCount = 8,
    startAngle = R() * TAU;
  for (let i = 0; i < lobeCount; i++) {
    const isMiddle = i === 0,
      angle = startAngle + (i / (lobeCount - 1)) * TAU,
      cosAngle = isMiddle ? 0 : Math.cos(angle),
      sinAngle = isMiddle ? 0 : Math.sin(angle),
      size = crownWidth * (isMiddle ? 0.66 : between(0.48, 0.6)),
      reach = crownWidth * 0.56,
      middle = [
        x + cosAngle * reach, top + height * (isMiddle ? 0.16 : between(0.06, 0.12)), z + sinAngle * reach
      ],
      heartColour = shade(dark(crownAlbedo, 0.93), norm([cosAngle * 0.7, 0.4, sinAngle * 0.7]), middle[1], 0.92),
      sunny = offset(middle, norm([SUNH[0] * 0.7, 0.8, SUNH[2] * 0.7]), size * 0.26),
      downColour = shade(crownAlbedo, norm([SUNH[0] * 0.6 + cosAngle * 0.3, 0.8, SUNH[2] * 0.6 + sinAngle * 0.3]),
        sunny[1], 1.04);
    stroke(
      0, offset(middle, UP_NORMAL, -size * 0.8), middle, offset(middle, UP_NORMAL, size * 0.8), size * 1.7,
      heartColour, light(heartColour), 3, 0.1, 0.4
    );
    stroke(
      0.5, offset(sunny, UP_NORMAL, -size * 0.55), sunny, offset(sunny, UP_NORMAL, size * 0.55), size * 1.2,
      downColour, light(downColour), 3, 0.1, 0.4
    );
    /* its tentacles, so many and so fine that they are down: puffs of flecks all round its rim, which leave it no edge,
       and a few that can be told apart */
    for (let k = 0; k < 8; k++) {
      const isPuff = k < 5,
        rise = isPuff ? lerp(-0.3, 0.9, k / 4) : between(-0.2, 0.8),
        flat = Math.sqrt(1 - rise * rise),
        turn = isMiddle ? k * 2.4 : angle + 1.4 * Math.sin(k * 2.4 + 0.6) + between(-0.2, 0.2),
        out = [Math.cos(turn) * flat, rise, Math.sin(turn) * flat],
        point = offset(middle, out, size * (isPuff ? 0.62 : 0.7)),
        reachOut = size * (isPuff ? 0.4 : between(0.4, 0.55)),
        colour = shade(pale(crownAlbedo, 0.12), norm([out[0] * 0.8, rise * 0.5 + 0.5, out[2] * 0.8]), point[1],
          between(0.96, 1.06));
      if (isPuff)
        stroke(
          k % 2 ? 0.7 : 1, offset(point, out, -reachOut), point, offset(point, out, reachOut), size * 0.85, colour,
          light(colour), leafage(0, size * 0.85, height * 0.024), 0.05, 0.5
        );
      else
        stroke(
          2, point, offset(point, out, reachOut * 0.5), offset(point, [out[0], out[1] + 0.2, out[2]], reachOut),
          height * 0.014, colour, light(colour), 1, 0.05, 0.5
        );
    }
  }
}
/* A SEA ANEMONE: a soft column, a disc on it, and its fingers: a crown of long crowded ones that hangs over the low
   column all round, or the short rings round the open disc of a green one */
function tentacles(x, y, z, height, def, albedo, build) {
  const halfWidth = height * def.w * 0.5 * between(0.9, 1.1),
    count = build.n,
    discY = y + height * build.column,
    columnWidth = halfWidth * (build.disc ? 0.86 : 0.62),
    tintedAlbedo = vary(albedo, 0.1);
  /* a low column is wider than it is high: its wall is laid round it, not down it */
  const wallCount = 9,
    wallY = lerp(y - height * 0.06, discY + height * 0.04, 0.5),
    wallAt = angle => [x + Math.cos(angle) * columnWidth, wallY, z + Math.sin(angle) * columnWidth];
  for (let i = 0; i < wallCount; i++) {
    const angle = (i / wallCount) * TAU,
      normal = norm([Math.cos(angle), 0.12, Math.sin(angle)]),
      colour = shade(def.trunk, norm([normal[0] * 0.7, 0.4, normal[2] * 0.7]), wallY, between(0.88, 0.96));
    stroke(
      i % 3 ? 0.5 : 0, wallAt(angle - 0.55), wallAt(angle), wallAt(angle + 0.55), height * (build.column + 0.1),
      colour, light(colour), 0, 0.05, 0.15, 0, normal
    );
  }
  const discColour = shade(dark(tintedAlbedo, build.disc ? 0.95 : 0.55), [0, 1, 0], discY, build.disc ? 1 : 0.75);
  disc(0.5, [x, discY + height * 0.045, z], halfWidth * 0.86, discColour, light(discColour));
  /* the lip, where the disc goes over into the column: short marks round it, or the floor shows between the two */
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * TAU,
      lip = shade(mix3(def.trunk, tintedAlbedo, build.disc ? 0.45 : 0.2), [Math.cos(angle) * 0.4, 0.8, Math.sin(angle) * 0.4], discY, between(0.88, 1)),
      rimAt = turn => [
        x + Math.cos(turn) * columnWidth * 0.9, discY + height * 0.03, z + Math.sin(turn) * columnWidth * 0.9
      ];
    stroke(
      i % 2 ? 0.5 : 0, rimAt(angle - 0.42), rimAt(angle), rimAt(angle + 0.42), columnWidth * 0.36, lip, light(lip), 0, 0.15, 0.1, 0,
      norm([Math.cos(angle) * 0.5, 1, Math.sin(angle) * 0.5])
    );
  }
  /* the disc is laid from its middle out in short marks, one over the next: as one round touch it was a dish of glass */
  const petals = 11;
  for (let i = 0; i < petals; i++) {
    const angle = i * 2.4 + between(-0.15, 0.15),
      far = halfWidth * between(0.8, 0.9),
      outAt = share => [x + Math.cos(angle) * far * share, discY + height * (0.05 + i * 0.0006), z + Math.sin(angle) * far * share],
      petal = times(discColour, between(0.92, 1.07));
    stroke(i % 3 ? 0.5 : 0, outAt(0.08), outAt(0.55), outAt(1), halfWidth * 0.62, petal, light(petal), 0, 0.35, 0.1, 0, UP_NORMAL);
  }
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
    const reach = build.disc ? lerp(0.5, 1, (i % 3) / 2) : Math.sqrt((i + 0.5) / count),
      angle = i * 2.4,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      root = build.disc ? reach * 0.9 : reach * 0.84,
      foot = [
        x + cosAngle * halfWidth * root, discY + height * 0.05 * (1 - reach * reach), z + sinAngle * halfWidth * root
      ],
      length = height * build.len * between(0.8, 1.2),
      outward = build.disc ? lerp(0.45, 0.95, (i % 3) / 2) : 0.12 + reach * 0.75,
      /* how high its tip comes: the outer ones of a crown hang over the column */
      rise = build.disc ? 1.05 - outward * 0.65 : 0.98 - reach * reach * reach * 1.15,
      tip = [
        foot[0] + cosAngle * length * outward + between(-0.15, 0.15) * length, foot[1] + length * rise,
        foot[2] + sinAngle * length * outward + between(-0.15, 0.15) * length
      ],
      middle = [
        foot[0] + cosAngle * length * outward * 0.45, foot[1] + length * (0.62 - outward * 0.14),
        foot[2] + sinAngle * length * outward * 0.45
      ],
      colour = shade(
        vary(tintedAlbedo, 0.14), norm([cosAngle * outward * 0.6, 0.75, sinAngle * outward * 0.6]), middle[1],
        between(0.82, 1.08) * (reach < 0.5 ? 0.95 : 1)
      ),
      width = height * build.thick;
    if (build.disc)
      stroke(i % 5 === 0 ? 0 : i % 2 ? 1 : 0.5, foot, middle, tip, width, colour, light(colour), 1, 0.05, 0.5);
    else finger(i % 7 === 0 ? 0 : i % 3 ? 0.5 : 1, tip, middle, foot, width, colour, {tr: 0.4});
    if (i % 2) {
      const tipColour = shade(
        build.disc ? pale(tintedAlbedo, 0.35) : mix3(pale(tintedAlbedo, 0.5), [0.9, 0.8, 0.5], 0.2), [0, 0.9, 0],
        tip[1], 1.08
      );
      dab(
        i % 4 === 1 ? 1 : 2, toward(tip, middle, build.disc ? 0.06 : 0.03), width * (build.disc ? 0.3 : 0.5), tipColour,
        light(tipColour), 0.4, 0.1
      );
    }
  }
}

/* THE KELPS. The brown leaf lets the day through (tr). A blade leaves its stem at foot, goes out the way angle, length
   long, and droops by droop */
function blade(rank, foot, angle, length, width, droop, albedo, brightness = 1, loose = 0, rise = 0.1, crinkled = 0) {
  const cosAngle = Math.cos(angle),
    sinAngle = Math.sin(angle),
    middle = [foot[0] + cosAngle * length * 0.5, foot[1] + length * rise, foot[2] + sinAngle * length * 0.5],
    tip = [foot[0] + cosAngle * length * 0.93, foot[1] - length * droop, foot[2] + sinAngle * length * 0.93],
    colour = shade(
      vary(albedo, 0.2), norm([cosAngle * 0.4, 0.75, sinAngle * 0.4]), foot[1], brightness * between(0.86, 1.16)
    );
  stroke(rank, foot, middle, tip, width, colour, light(colour), 2, 0.22, 0.75, 0, null, loose);
  /* near by, a giant kelp's blade is puckered all over: a dark mark as long as it is, broken into flecks, that goes out
     over its edge, so that the edge is no clean line. It lies and sways as the blade does, and goes with it where it comes
     close before the lens: folds painted one by one were left hanging in the water there */
  if (crinkled) {
    const broad = width * 1.22,
      shadow = dark(colour, 0.74),
      shine = light(light(colour));
    stroke(rank + 1, foot, middle, tip, broad, shadow, colour, leafage(2, broad, length * 0.045), 0.2, 0.75, 0, null, loose);
    /* and its folds are ridges, as long as the blade: a lit edge with a dark furrow beside it. Each has the blade's own
       foot and tip and only its middle to one side, so that it cannot leave the blade as that sways */
    const aside = (share, up) => [middle[0] - sinAngle * width * share, middle[1] + width * up, middle[2] + cosAngle * width * share],
      flip = between(-1, 1) < 0 ? -1 : 1;
    stroke(rank + 1.3, foot, aside(flip * 0.3, 0.26), tip, width * 0.24, shine, light(colour), 1, 0.4, 0.75, 0, null, loose);
    stroke(rank + 1.3, foot, aside(flip * 0.1, 0.06), tip, width * 0.16, dark(colour, 0.6), shadow, 1, 0.4, 0.75, 0, null, loose);
    stroke(rank + 1.6, foot, aside(-flip * 0.24, -0.24), tip, width * 0.2, shine, colour, 1, 0.45, 0.75, 0, null, loose);
  }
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
   streaming with the water; at the surface the ropes lie over and go on under it. In a world under water it is seen from
   near by and from the side: more ropes and blades there, close as in a plume and most of them on the side the water
   goes to, for blades in pairs at even steps made a ladder of it. One kelp is greener and the next more amber, and its
   oldest blades, low down, are brown and tattered */
function giant(x, y, z, height, def, albedo) {
  const room = Math.max(kelpTop() - 0.7 - y, 2),
    usedHeight = Math.min(height, room),
    atSurface = usedHeight >= room - 0.01,
    ropeCount = 2 + Math.floor(R() * (W.under ? 3 : 2)),
    swellX = Math.cos(swellBearing),
    swellZ = Math.sin(swellBearing),
    startAngle = R() * TAU,
    twist = between(1.5, 3) * (R() < 0.5 ? 1 : -1);
  plantHeight = usedHeight;
  swellSway = gives(usedHeight * 0.12, y + usedHeight);
  const own = W.under ? mix3(times(albedo, 0.86), multiplied(albedo, [1.3, 0.92, 0.6]), R()) : albedo,
    old = multiplied(albedo, [0.86, 0.6, 0.5]);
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
    const bladeCount = Math.round(W.under ? 7 + ropeHeight * 1.75 : 6 + ropeHeight * 1.8),
      bladeLength = W.under ? 0.92 + height * 0.022 : 0.86;
    let side = rope % 2 ? 1 : -1;
    for (let i = 0; i < bladeCount; i++) {
      const t = 0.07 + 0.92 * Math.pow((i + between(0.2, 0.8)) / bladeCount, 0.9),
        point = ropeAt(t);
      side = -side;
      const angle = swellBearing + side * (W.under ? 2.3 * Math.pow(R(), 1.5) + 0.1 : between(0.35, 1.35)),
        /* every third leads: it is larger, and what is left of the foliage far off (KELP_KEPT in flora.js). A kelp kept
           hardly more than its ropes there, and on a machine that paints with fewer strokes the forest was bare poles
           from some 30 m on (the owner's picture, 2026-12-23) */
        spread = !W.under ? between(0.75, 1.2) : i % 3 === 0 ? between(0.85, 1.4) : between(0.55, 1.25),
        length = bladeLength * spread * (t < 0.15 ? 0.7 : 1),
        aged = W.under ? clamp(0.75 - t * 2.6 + between(-0.3, 0.3), 0, 1) : 0;
      blade(
        i % 3 === 0 ? 0.5 : i % 3 === 1 ? 1 : 2, point, angle, length,
        length * (W.under ? between(0.17, 0.25) : 0.18),
        W.under ? between(-0.5, 0.34) : between(-0.12, 0.38), aged ? mix3(own, old, aged) : own,
        lerp(0.85, 1.06, t) * (W.under ? between(0.8, 1.16) : 1), 0.3, between(0, 0.16), 1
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
        canopyLength = usedHeight * between(0.16, 0.28) * (W.under ? 1.35 : 1.9),
        canopyBlades = 13,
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
          between(0.1, 0.4), own, 1.1, 0.4, 0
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
/* A STRAP WEED: from one holdfast a few straps, each as broad as a door and several metres long, that rise in a bow and then
   lie along the bed, over whatever is there, with waves in them and a rim that shows lighter. height: that of the bow;
   the straps are as long as the kind is wide (w) */
function strapWeed(x, y, z, height, def, albedo) {
  const count = 4 + Math.floor(R() * 3),
    startAngle = R() * TAU;
  holdfast(x, y, z, 0.16 + height * 0.1, def.trunk);
  for (let i = 0; i < count; i++) {
    const angle = startAngle + ((i + between(-0.3, 0.3)) * TAU) / count,
      reach = height * def.w * between(0.75, 1.5),
      wide = clamp(reach * between(0.14, 0.24), 0.16, 0.8),
      turn = between(-0.5, 0.5),
      own = vary(albedo, 0.16),
      pieces = 4,
      /* where it is so far along: up in a bow, and down to the ground it lies on */
      at = share => {
        const bearing = angle + turn * share,
          px = x + Math.cos(bearing) * reach * share,
          pz = z + Math.sin(bearing) * reach * share,
          bow = height * Math.sin(Math.PI * Math.min(1, share * 1.5 + 0.08)) * (share < 0.62 ? 1 : 0),
          wave = 0.07 * height * (1 + Math.sin(share * 13 + i * 2));
        return [px, heightAt(px, pz) + 0.06 + 0.04 * i + bow + wave, pz];
      };
    for (let k = 0; k < pieces; k++) {
      const from = at(k / pieces),
        middle = at((k + 0.5) / pieces),
        to = at((k + 1.12) / pieces),
        rise = (to[1] - from[1]) / (Math.hypot(to[0] - from[0], to[2] - from[2]) || 1),
        normal = norm([-Math.cos(angle) * rise, 1, -Math.sin(angle) * rise]),
        colour = shade(own, normal, middle[1], between(0.88, 1.12)),
        broad = wide * (k === 0 ? 0.6 : k === pieces - 1 ? 0.8 : 1);
      stroke(k ? 0.5 : 0, from, middle, to, broad, colour, light(colour), k === pieces - 1 ? 1 : 0, 0.08, 0.5, 0, normal);
      /* the rim, where the light comes through it */
      const rim = shade(mix3(own, [0.8, 0.56, 0.2], 0.4), normal, middle[1], 1.1),
        lift = offset([0, 0, 0], normal, 0.025),
        aside = [-Math.sin(angle) * broad * 0.36, 0, Math.cos(angle) * broad * 0.36],
        edge = point => [point[0] + aside[0] + lift[0], point[1] + lift[1], point[2] + aside[2] + lift[2]];
      stroke(2, edge(from), edge(middle), edge(to), broad * 0.16, rim, light(rim), 0, 0.4, 0.6, 0, normal);
    }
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

/* ELKHORN: stout limbs that lean out and up over the light from one foot and widen into broad flat palms, as an elk's
   antler does, each parting along its end into short blunt lobes with a pale growing edge */
function elkhorn(x, y, z, height, def, albedo) {
  const startAngle = R() * TAU,
    limbCount = 7,
    edge = mix3(pale(albedo, 0.65), [1, 0.93, 0.74], 0.4);
  lump(0, [x, y, z], height * 0.22, height * 0.22, 4, dark(albedo, 0.6), {low: 0});
  for (let i = 0; i < limbCount; i++) {
    const angle = startAngle + i * 2.4 + between(-0.2, 0.2),
      steep = i % 3 === 0 ? between(0.85, 1) : between(0.42, 0.72),
      reach = height * def.w * 0.5 * (1.12 - steep * 0.5),
      out = [Math.cos(angle), 0, Math.sin(angle)],
      across = [-out[2], 0, out[0]],
      foot = [x + out[0] * height * 0.05, y - 0.06, z + out[2] * height * 0.05],
      palm = [x + out[0] * reach * 0.72, y + height * steep * 0.8, z + out[2] * reach * 0.72],
      middle = [x + out[0] * reach * 0.3, y + height * steep * 0.5, z + out[2] * reach * 0.3],
      /* the palm faces up and back, toward the middle of the coral */
      facing = norm([-out[0] * steep * 0.9, 1, -out[2] * steep * 0.9]),
      forward = norm(cross(across, facing)),
      ahead = forward[0] * out[0] + forward[2] * out[2] > 0 ? forward : times(forward, -1),
      width = height * between(0.4, 0.5),
      colour = shade(vary(albedo, 0.16), norm([out[0] * 0.3, 0.85, out[2] * 0.3]), palm[1], between(0.9, 1.05)),
      under = shade(dark(albedo, 0.55), [out[0] * 0.4, 0.3, out[2] * 0.4], middle[1], 0.85),
      lowered = point => offset(point, facing, -height * 0.035);
    /* the limb, round; the palm from below, in its own shade; and its face */
    stroke(0.5, toward(palm, middle, 0.35), middle, foot, height * 0.13, under, light(under), 0, 0.15);
    stroke(0.5, lowered(palm), lowered(middle), foot, width, under, light(under), 1, 0.12, 0, 0, facing);
    stroke(0, palm, middle, foot, width, colour, light(colour), 1, 0.15, 0, 0, facing);
    const lobeCount = 4;
    for (let k = 0; k < lobeCount; k++) {
      const spread = (k / (lobeCount - 1)) * 2 - 1,
        length = height * between(0.13, 0.22) * (1 - 0.25 * Math.abs(spread)),
        root = offset(palm, across, spread * width * 0.34),
        way = norm(offset(ahead, across, spread * 0.55)),
        tip = offset(root, way, length),
        lobeColour = vary(colour, 0.08),
        edgeColour = shade(edge, norm([out[0] * 0.3, 0.9, out[2] * 0.3]), tip[1], 1.06);
      stroke(
        k % 2 ? 1 : 0.5, tip, toward(tip, root, 0.4), offset(root, ahead, -height * 0.16), width * 0.4, lobeColour,
        light(lobeColour), 0, 0.15, 0, 0, facing
      );
      stroke(
        k % 2 ? 0.7 : 1, offset(tip, across, -width * 0.18), offset(tip, way, height * 0.018),
        offset(tip, across, width * 0.18), height * 0.05, edgeColour, light(edgeColour), 0, 0.3
      );
    }
    /* the cups of its animals, as a grain along the limb */
    for (let k = 0; k < 4; k++) {
      const grainColour = shade(pale(albedo, 0.3), [out[0] * 0.3, 0.9, out[2] * 0.3], palm[1], 1.08);
      dab(
        3, offset(offset(toward(middle, palm, between(0.3, 1.2)), across, between(-0.1, 0.1) * height), facing, 0.01),
        height * 0.012, grainColour
      );
    }
  }
}
/* TUBE SPONGES: tubes of every length from one foot, thin where they begin and widest near the mouth, that part and bow
   outward. Three straight strokes to a tube, light, middle and dark, made planks of them side by side: so a tube is one
   darker mark, and on it round knobs that lie about it, each lit by the way it faces; round its mouth a lip of
   touches that lean out, and in it the dark */
function tubes(x, y, z, height, def, albedo, build) {
  const startAngle = R() * TAU;
  for (let i = 0; i < build.n; i++) {
    const u = Math.sqrt(i / build.n),
      angle = startAngle + i * 2.4 + between(-0.3, 0.3),
      out = [Math.cos(angle) * u, 0, Math.sin(angle) * u],
      tall = height * (1 - 0.6 * u) * between(0.72, 1.05),
      width = height * build.w * between(0.82, 1.25),
      lean = tall * build.lean * between(0.8, 1.5),
      foot = [x + out[0] * height * build.foot, y - 0.05, z + out[2] * height * build.foot],
      top = [foot[0] + out[0] * lean + between(-0.05, 0.05) * tall, y + tall, foot[2] + out[2] * lean + between(-0.05, 0.05) * tall],
      middle = offset(toward(foot, top, 0.5), out, lean * 0.22),
      tint = vary(albedo, 0.2),
      core = shade(dark(tint, 0.8), [0, 0.6, 0], middle[1], 0.9),
      axis = norm([top[0] - middle[0], top[1] - middle[1], top[2] - middle[2]]);
    /* set down at the mouth, broad, and drawn in to the foot */
    stroke(0, offset(top, axis, -width * 0.1), middle, foot, width, core, core, 0, 0.12);
    stroke(0.2, toward(foot, middle, 0.35), toward(foot, middle, 0.1), offset(foot, UP_NORMAL, -0.02), width * 0.7, core, core, 2, 0.2);
    const rows = Math.round(clamp(3 + (tall / width) * 0.7, 4, 7));
    for (let row = 0; row < rows; row++)
      for (let k = 0; k < 5; k++) {
        const t = clamp((row + 0.6 + between(-0.25, 0.25)) / rows, 0.08, 0.95),
          turn = startAngle + k * 1.257 + row * 0.8 + between(-0.25, 0.25),
          normal = norm([Math.cos(turn), 0.22, Math.sin(turn)]),
          round = width * lerp(0.36, 0.47, smoothT(t)),
          centre = offset(along(foot, middle, top, t), normal, round * 0.84),
          across = [-Math.sin(turn), 0, Math.cos(turn)],
          half = width * between(0.15, 0.25),
          /* lit as something round and rough is, softly: the side in the shade no black scale */
          colour = shade(
            vary(dark(tint, 0.9), 0.08), norm([Math.cos(turn) * 0.45, 0.66, Math.sin(turn) * 0.45]), centre[1], between(0.88, 1.06)
          );
        stroke(
          k % 2 ? 1 : 0.4, offset(offset(centre, across, -half), normal, -half * 0.35), centre,
          offset(offset(centre, across, half), normal, -half * 0.35), half * between(1.7, 2.3), colour, vary(colour, 0.06), 3, 0.25,
          0, 0, normal
        );
      }
    /* the lip, a ring of touches on the end that lean outward, and the dark within */
    const rim = shade(pale(tint, 0.3), UP_NORMAL, top[1], 1.05),
      inside = shade(dark(tint, 0.3), [0, 0.5, 0], top[1], 0.6);
    for (let k = 0; k < 6; k++) {
      const turn = startAngle + k * 1.047,
        normal = norm([Math.cos(turn), 0.5, Math.sin(turn)]),
        centre = offset(offset(top, [Math.cos(turn), 0, Math.sin(turn)], width * 0.44), axis, -width * 0.06),
        across = [-Math.sin(turn) * width * 0.3, 0, Math.cos(turn) * width * 0.3];
      stroke(
        k % 2 ? 0.6 : 0.3, [centre[0] - across[0], centre[1], centre[2] - across[2]], centre,
        [centre[0] + across[0], centre[1], centre[2] + across[2]], width * 0.24, rim, light(rim), 2, 0.15, 0, 0, normal
      );
    }
    disc(0.5, offset(top, axis, 0.004), width * 0.36, inside, light(inside), axis);
  }
}
const smoothT = t => t * t * (3 - 2 * t);
/* PILLARS (tubes: above): a cluster of them from one foot,
   a pillar coral, tapering to a round top, and furred by day with its open animals. n: how many, w: how thick (of the
   height), lean: how far they part */
function columns(x, y, z, height, def, albedo, build) {
  if (build.hollow) return tubes(x, y, z, height, def, albedo, build);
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
    {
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
  Corynactis: {how: polyps, n: 26, r: 0.04, tent: 6, tip: [0.96, 0.9, 0.92]},
  Parazoanthus: {how: polyps, n: 17, r: 0.036, tent: 7, stalk: 1}, Calliarthron: {how: joints},
  Halimeda: {how: joints, plate: 1},
  'Strongylocentrotus purpuratus': {how: urchin, species: 0.5, n: 26}, Mesocentrotus: {how: urchin, species: 1, n: 26},
  Centrostephanus: {how: urchin, species: 1.9, n: 24, thin: 1}, Diadema: {how: urchin, species: 2.4, n: 26, thin: 1},
  Paracentrotus: {how: urchin, species: 0.7, n: 26}, Eucidaris: {how: urchin, species: 0.9, n: 14},
  /* Neptune grass: its shoots stand close, broad straps that lie over together */
  Posidonia: {how: seagrass, shoots: 12, leaf: 4, w: 0.036, lean: 0.62, fan: 0.38, tall: 1, turf: 0.62},
  Zostera: {how: seagrass, shoots: 10, leaf: 4, w: 0.024, lean: 0.7, fan: 0.3},
  Lithophyllum: {how: rhodoliths}, Padina: {how: peacock}, Peyssonnelia: {how: crust},
  Oreaster: {how: star, r: 1.5, w: 0.8, skin: 1, few: 0.3}, Pentaceraster: {how: star, r: 1.5, w: 0.75, skin: 1, few: 0.35},
  Nidorellia: {how: star, r: 1.4, w: 1, skin: 2, few: 0.35}, Phataria: {how: star, r: 1.8, w: 0.32, skin: 0, few: 0.4},
  Echinaster: {how: star, r: 1.9, w: 0.3, skin: 0, few: 0.4}, Patiria: {how: star, r: 1.5, w: 1.1, web: 1, skin: 1, few: 0.5},
  Odontaster: {how: star, r: 1.4, w: 0.8, web: 1, skin: 0, few: 0.7}, Diplasterias: {how: star, r: 1.7, w: 0.46, skin: 1, few: 0.4},
  Labidiaster: {how: star, r: 1.7, w: 0.13, web: 1, skin: 0, arms: 22, few: 0.25}, Sterechinus: {how: urchin, species: 0.8, n: 26},
  Promachocrinus: {how: feathers, few: 0.3}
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
          vary(mix3(baseColour, W.ground.sand, build.turf ? 0.1 : 0.14), 0.12), upNormal, markY,
          brightness * (build.turf || 0.74)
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
    for (let k = 0; k < 2; k++)
      turfMark(
        0.1 + 0.1 * touchDice(), x + Math.cos(angle + k * 2.3) * distance, z + Math.sin(angle + k * 2.3) * distance, thickness * (0.9 - 0.25 * k),
        (1.1 + thickness * 0.6) * between(0.8, 1.2), between(0.86, 1.04)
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
        /* the straps shade one another: dark at the foot, and one in four an old brown one */
        old = !level && (i * 0.381 + k * 0.27) % 1 < 0.24,
        colour = shade(
          vary(old ? mix3(baseColour, [0.3, 0.24, 0.12], 0.55) : baseColour, 0.34), upNormal, y + length * 0.6, between(0.62, 1.02)
        );
      floorStroke(
        level ? FINE : 0.02 + 0.6 * ((i * 0.618 + k * 0.37) % 1), [shootX, shootY, shootZ], middle, top,
        (build.w + height * 0.014) * (level ? 0.7 : 1.2), dark(colour, 0.8), light(colour), level ? 0 : 1, 0.15, 0,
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
/* A MUSHROOM CORAL: an oval lying loose on the sand, domed, with a slit for a mouth and fine ridges that run out from
   it down to its edge */
function mushroom(x, y, z, height, baseColour, normal, build) {
  const angle = plantDice() * TAU,
    radius = height * plantBetween(0.8, 1.1),
    cosAngle = Math.cos(angle),
    sinAngle = Math.sin(angle),
    elongation = 1.3,
    ovalPoint = (angle, scale, lift = 0) => {
      const u = Math.cos(angle) * scale * elongation,
        v = Math.sin(angle) * scale;
      return [
        x + (cosAngle * u - sinAngle * v) * radius, y + height * (0.12 + 0.5 * (1 - scale * scale)) + lift,
        z + (sinAngle * u + cosAngle * v) * radius
      ];
    },
    /* the way the dome faces at a place on it */
    facing = ovalAngle =>
      norm([Math.cos(ovalAngle + angle) * 0.55, 1, Math.sin(ovalAngle + angle) * 0.55]);
  if (!level) {
    const darkColour = shade(dark(baseColour, 0.75), [0, 0.6, 0], y, 0.85);
    floorDisc(0.08, [x, y + height * 0.1, z], radius * 1.22, darkColour, null, [0, 1, 0]);
    const count = 7;
    for (let i = 0; i < count; i++) {
      const ovalAngle = (i / count) * TAU,
        colour = shade(
          vary(baseColour, 0.12), norm([Math.cos(ovalAngle + angle) * 0.5, 0.8, Math.sin(ovalAngle + angle) * 0.5]), y,
          between(0.94, 1.08)
        );
      floorStroke(
        0.12 + 0.07 * i, ovalPoint(ovalAngle, 1), ovalPoint(ovalAngle, 0.6), ovalPoint(ovalAngle, 0.05), radius * 1.05,
        colour, light(colour), 0, 0.2, 0, 0, 0, 0, facing(ovalAngle), 0.3
      );
    }
    return;
  }
  for (let i = 0; i < 20; i++) {
    const ovalAngle = (i / 20) * TAU,
      ridgeNormal = facing(ovalAngle),
      colour = shade(i % 2 ? dark(baseColour, 0.72) : pale(baseColour, 0.2), ridgeNormal, y + height, 1);
    floorStroke(
      FINE, ovalPoint(ovalAngle, 0.98, height * 0.09), ovalPoint(ovalAngle, 0.6, height * 0.09),
      ovalPoint(ovalAngle, 0.16, height * 0.09), radius * 0.085, colour, light(colour), 0, 0.3, 0, 0, 0, 0, ridgeNormal
    );
  }
  const mouthColour = shade(dark(baseColour, 0.45), UP_NORMAL, y + height, 0.9);
  floorStroke(
    FINE, [x - cosAngle * radius * 0.35, y + height * 0.7, z - sinAngle * radius * 0.35], [x, y + height * 0.72, z],
    [x + cosAngle * radius * 0.35, y + height * 0.7, z + sinAngle * radius * 0.35], radius * 0.1, mouthColour,
    mouthColour, 2, 0.1, 0, 0, 0, 0, UP_NORMAL
  );
}
/* PEACOCK'S TAIL: a cluster of thin pale fans, each rolled into half a funnel, with fine bands along their edge */
function peacock(x, y, z, height, baseColour, normal, build, groundAt) {
  const fanCount = 5,
    startAngle = plantDice() * TAU;
  for (let i = 0; i < fanCount; i++) {
    const place = startAngle + i * 2.4,
      distance = Math.sqrt(i / fanCount) * height * 1.5,
      px = x + Math.cos(place) * distance,
      pz = z + Math.sin(place) * distance,
      foot = [px, groundAt(px, pz) - 0.01, pz],
      angle = plantDice() * TAU,
      tall = height * plantBetween(0.6, 1.2),
      /* a place on the fan: turn from one side (-1) to the other (1), reach from its foot (0) to its rim (1) */
      fanAt = (turn, reach) => {
        const way = angle + turn * 1.25,
          out = tall * 0.72 * Math.pow(reach, 1.3);
        return [
          foot[0] + Math.cos(way) * out, foot[1] + tall * reach * (1 - 0.4 * turn * turn), foot[2] + Math.sin(way) * out
        ];
      },
      sheet = turn => norm([-Math.cos(angle + turn * 1.25), 0.7, -Math.sin(angle + turn * 1.25)]);
    if (!level)
      for (let k = 0; k < 2; k++) {
        const turn = k - 0.5,
          colour = shade(vary(baseColour, 0.16), [0, 0.7, 0], y + tall, k ? 0.72 : 0.98);
        floorStroke(
          0.06 + 0.1 * i + 0.05 * k, fanAt(turn, 1), fanAt(turn, 0.55), foot, tall * 1.15, colour, light(colour), 1,
          0.15,
          0, 0, 0.3, 0, sheet(turn), 0.4
        );
      }
    else
      for (let k = 0; k < 4; k++) {
        const reach = 1.02 - k * 0.17,
          colour = shade(k % 2 ? mix3(baseColour, [0.34, 0.22, 0.1], 0.8) : pale(baseColour, 0.4), [0, 0.9, 0],
            y + tall, 1.02);
        floorStroke(
          FINE, fanAt(-0.95, reach), fanAt(0, reach * 1.02), fanAt(0.95, reach), tall * (k % 2 ? 0.075 : 0.05), colour,
          light(colour), 0, 0.2, 0, 0, 0.3
        );
      }
  }
}
/* A CRUST of red or pink alga: thin flat patches on the rock, lobed at their edge, one growing over the next, their
   growing edge pale */
function crust(x, y, z, height, baseColour, normal, build, groundAt) {
  const startAngle = plantDice() * TAU,
    lobeCount = 5;
  for (let k = 0; k < 3; k++) {
    const angle = startAngle + k * 2.1,
      distance = plantBetween(0.18, 0.42),
      px = x + Math.cos(angle) * distance,
      pz = z + Math.sin(angle) * distance,
      radius = plantBetween(0.24, 0.38),
      lift = height * (0.12 + 0.16 * k),
      patchAlbedo = [0.88, 1, 1.12][k],
      placeAt = (turn, reach, raised = 0) => {
        const placeX = px + Math.cos(turn) * reach,
          placeZ = pz + Math.sin(turn) * reach;
        return [placeX, groundAt(placeX, placeZ) + lift + raised, placeZ];
      };
    for (let i = 0; i < lobeCount; i++) {
      const turn = angle + (i / lobeCount) * TAU,
        size = radius * plantBetween(0.44, 0.64),
        centre = placeAt(turn, radius * 0.55, i * 0.002),
        colour = shade(vary(times(baseColour, patchAlbedo), 0.12), normal, y, between(0.93, 1.05));
      if (!level) floorDisc(0.06 + 0.06 * i + 0.1 * k, centre, size, colour, null, normal);
      else if (i % 2 < 1) {
        const edge = shade(pale(baseColour, 0.16), normal, y, 1.02),
          rimAt = side => placeAt(turn + side * 0.5, radius * 0.55 + size * (0.93 - 0.42 * side * side), 0.008);
        floorStroke(
          FINE, rimAt(-1), rimAt(0), rimAt(1), radius * 0.12, edge, light(edge), 0, 0.35, 0, 0, 0, 0, normal
        );
      }
    }
    if (!level) {
      const middleColour = shade(times(baseColour, patchAlbedo * 0.92), normal, y, 0.96);
      floorDisc(0.05 + 0.1 * k, placeAt(0, 0), radius * 0.6, middleColour, null, normal);
    }
  }
}
/* RHODOLITHS: a coralline alga that lies loose on the sand, as knobbed balls the size of a fist */
function rhodoliths(x, y, z, height, baseColour, normal, build, groundAt) {
  const ballCount = 6,
    startAngle = plantDice() * TAU;
  for (let i = 0; i < ballCount; i++) {
    const angle = startAngle + i * 2.4,
      distance = Math.sqrt((i + 0.3) / ballCount) * 0.5,
      radius = height * plantBetween(0.32, 0.55),
      px = x + Math.cos(angle) * distance,
      pz = z + Math.sin(angle) * distance,
      centre = [px, groundAt(px, pz) + radius * 0.75, pz];
    if (!level) {
      const under = shade(dark(baseColour, 0.68), [0, 0.4, 0], y, 0.85),
        colour = shade(vary(baseColour, 0.16), [0, 0.9, 0], y, between(0.96, 1.08));
      floorDab(0.06 + 0.1 * i, centre, radius, under, null, {gl: 0});
      floorDab(
        0.08 + 0.1 * i, [centre[0] + SUNH[0] * radius * 0.16, centre[1] + radius * 0.22,
        centre[2] + SUNH[2] * radius * 0.16],
        radius * 0.8, colour, null, {gl: 0}
      );
    } else
      for (let k = 0; k < 5; k++) {
        const turn = k * 2.4 + i,
          rise = 0.95 - k * 0.2,
          flat = Math.sqrt(1 - rise * rise),
          knob = [
            centre[0] + Math.cos(turn) * flat * radius * 0.9, centre[1] + rise * radius * 0.9,
            centre[2] + Math.sin(turn) * flat * radius * 0.9
          ],
          colour = shade(
            pale(baseColour, 0.08), norm([Math.cos(turn) * flat, rise + 0.4, Math.sin(turn) * flat]), y,
            between(0.96, 1.1)
          );
        floorDab(FINE, knob, radius * between(0.2, 0.28), colour, null, {gl: 0});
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
   length), web: short arms joined by a web; arms: how many, where not five; skin: 1 fine points, 2 a net of pale spines */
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
  const arms = build.arms || 5;
  for (let i = 0; i < arms; i++) {
    const angle = startAngle + (i * TAU) / arms + plantBetween(-0.1, 0.1) * (5 / arms),
      bend = plantBetween(-0.35, 0.35) * (5 / arms),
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
      /* the skin they make together: flecked marks that lie on the rock and close it between the polyps, each fleck the
         size of one of them, so that there is no gap of bare rock from a step away and a sheet of colour from ten */
      if (i % 4 === 0) {
        const underColour = shade(vary(dark(baseColour, build.stalk ? 0.72 : 0.8), 0.2), normal, y, 0.92),
          turn = angle * 1.7,
          half = build.stalk ? 0.2 : 0.36,
          dx = Math.cos(turn) * half,
          dz = Math.sin(turn) * half,
          ground = (gx, gz) => [gx, groundAt(gx, gz) + 0.02 + height * 0.12, gz];
        floorStroke(
          0.04 + 0.02 * i, ground(px - dx, pz - dz), ground(px, pz), ground(px + dx, pz + dz), half * 1.5, underColour,
          light(underColour), leafage(2, half * 1.5, build.r * (build.stalk ? 1.3 : 2.2)), 0.3, 0, 0, 0, 0, normal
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
