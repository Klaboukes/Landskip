// The plants that carry no crown on a trunk: palms, bamboo, cacti, columns (a cypress, a juniper, a boojum), wands (an
// ocotillo) and
// shrubs. Each stands on a frame of its genus, as the trees of trees.js do: a palm's stems and how its fronds arch and
// hang, a clump of
// bamboo culms with its leaf in sprays, a saguaro's arms or a cardon's branches, a prickly pear's pads, and a shrub by
// its habit (a dense
// dome, arching canes, an open thorny spray, a cushion that hugs the ground, a broom's rods). Painted with the hand of
// trees.js: masses
// of leaf, each with its dark heart, its shaded and its sunlit side, lit as one body by where the sun is. What grows
// under
// water in these forms (corals, anemones, the sea palm) is in seabed.js.
import {TAU, lerp, times, mix3, clamp, handOn} from '../world/world.js';
import {W, lit, shady, SUN, SUNH, add, norm, faces, HEART} from '../paint/paint.js';
import {hand, needles, stroke, wood, twigs, snowOn, lump, lighter} from './trees.js';

let R = Math.random;
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => {
  const scale = 1 + (R() - 0.5) * amount,
    tilt = (R() - 0.5) * amount * 0.5;
  return handOn([colour[0] * scale * (1 + tilt), colour[1] * scale, colour[2] * scale * (1 - tilt)], colour);
};
const oneOf = colours =>
  colours ? (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours) : null;
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];
/* the middle of a curve that turns a corner at corner; a place on the stroke that runs from start through middle to
   end */
const elbow = (start, corner, end) => [
  0.5 * corner[0] + 0.25 * (start[0] + end[0]), 0.5 * corner[1] + 0.25 * (start[1] + end[1]),
  0.5 * corner[2] + 0.25 * (start[2] + end[2])
];
const along = (start, middle, end, t) => {
  const rest = 1 - t,
    out = [0, 0, 0];
  for (let i = 0; i < 3; i++)
    out[i] = start[i] * rest * rest + (2 * middle[i] - 0.5 * (start[i] + end[i])) * 2 * rest * t + end[i] * t * t;
  return out;
};

/* THE PALMS. In shares of the height h; a frond is h times the kind's own w (nature.js) long. stems: how many rise from
   one foot (a clump); lean: how far a stem leans (of its height), bow: how far it bends out and up again; top: where
   its head is; fronds: how many a head has; arch: how steeply a frond rises from the head, droop: how far its tip
   falls; tw: how thick the stem is; fan: the leaf is a fan on a stalk (else a feather of leaflets that hang from its
   midrib, comb); skirt: dead leaves hang down the stem under the head; fork: the stem forks into heads; strap: long
   leaves in tufts, how broad (a screw pine, a ti plant); roots: prop roots; low: no stem, the fronds rise out of the
   ground; dead: old fronds hang under the head; boots: the stubs of old fronds on the stem; nuts: coconuts under the
   head; len: of the frond */
const PBASE = {
  stems: 1, lean: 0.12, bow: 0.4, top: 0.88, fronds: 14, arch: 0.45, droop: 0.55, tw: 1, fan: 0, comb: 1, skirt: 0,
  fork: 0, strap: 0, roots: 0, low: 0, dead: 0, boots: 0, nuts: 0, len: 1
};
const PALM = {
  cocos: {lean: 0.2, bow: 0.75, fronds: 15, arch: 0.3, droop: 0.95, tw: 0.85, nuts: 1, dead: 1},
  phoenix: {stems: 3, lean: 0.1, bow: 0.3, top: 0.8, fronds: 17, arch: 0.55, droop: 0.35, tw: 1.25, dead: 1, boots: 1},
  reclinata: {stems: 4, lean: 0.24, bow: 0.65, fronds: 14, arch: 0.45, droop: 0.55, tw: 0.75, dead: 1, boots: 1},
  paludosa: {stems: 5, lean: 0.14, bow: 0.35, fronds: 11, arch: 0.55, droop: 0.35, tw: 0.5, boots: 1},
  hyphaene: {fork: 1, fan: 1, lean: 0.05, bow: 0.2, top: 0.84, fronds: 12, arch: 0.4, droop: 0.22, tw: 0.9, dead: 1},
  washingtonia: {fan: 1, skirt: 1, lean: 0.02, bow: 0.05, top: 0.9, fronds: 18, arch: 0.3, droop: 0.18, tw: 2},
  pandanus: {
    fork: 2, strap: 1, roots: 1, lean: 0.1, bow: 0.3, top: 0.7, fronds: 14, arch: 0.4, droop: 0.65, tw: 1.25, len: 1.5
  },
  royal: {lean: 0.015, bow: 0.04, top: 0.86, fronds: 16, arch: 0.5, droop: 0.7, tw: 1.45, len: 0.9},
  thrinax: {fan: 1, lean: 0.08, bow: 0.25, top: 0.86, fronds: 14, arch: 0.4, droop: 0.3, tw: 0.7, dead: 1},
  nypa: {low: 1, fronds: 9, arch: 0.55, droop: 0.5, len: 1.5},
  cordyline: {
    stems: 3, strap: 2.2, lean: 0.12, bow: 0.3, top: 0.68, fronds: 11, arch: 0.75, droop: 0.4, tw: 0.35, len: 1
  },
  fern: {low: 1, fronds: 11, arch: 0.85, droop: 0.6, len: 1.1}
};
const PKIND = {
  Cocos: 'cocos', Roystonea: 'royal', Thrinax: 'thrinax', 'Phoenix theophrasti': 'phoenix', 'Phoenix reclinata': 'reclinata', 'Phoenix paludosa': 'paludosa',
  Phoenix: 'phoenix', Hyphaene: 'hyphaene', Washingtonia: 'washingtonia', Pandanus: 'pandanus', Nypa: 'nypa',
  Cordyline: 'cordyline', Acrostichum: 'fern'
};

/* the cacti that stand as columns: w how thick a stem is (of h); arms: a saguaro's arms that leave the stem and turn
   up; trunk: where a short trunk branches (a cardon low, a candelabra tree high, into a crown of branches as wide as
   crown); stems: how many rise from one foot (an organ pipe), spread: how far apart; shaggy: grey bristles on the tips
   (a senita) */
const CACTUS = {
  saguaro: {w: 0.06, arms: 1}, cardon: {w: 0.07, trunk: 0.2, branch: 7}, organ: {w: 0.045, stems: 11, spread: 0.24},
  senita: {w: 0.04, stems: 13, spread: 0.2, shaggy: 1}, candelabra: {w: 0.04, trunk: 0.42, branch: 15, crown: 0.3}
};
const CKIND = {
  Carnegiea: 'saguaro', Pachycereus: 'cardon', Stenocereus: 'organ', Lophocereus: 'senita', Euphorbia: 'candelabra'
};

/* THE SHRUBS, by habit. lumps: how many masses of leaf, lump: how large one is (of the shrub's half-width), flat: how
   high (of its width); spread: wider than the kind's own w; stems: how many stems show, arch: how far they bow over;
   rods: a broom's green rods; canes: leafy canes that bow over out of it; lift: its leaf stands clear of the ground on
   its stems; dabs, fine, lights: touches on a mass; droop: leaf that hangs; core: a dark heart in each mass (none in an
   open shrub); needle: needle tufts, shoots: how many stand out of it; heads: flowers in large round heads; spikes:
   flowers on spikes over the leaf; stilts: a mangrove on its roots; open: no body, its stems show (a thorn, a creosote
   bush); pads, cholla, barrel: the cacti that grow as shrubs */
const BBASE = {
  lumps: 4, lump: 0.66, flat: 0.85, spread: 1.15, stems: 0, arch: 0, rods: 0, dabs: 3, fine: 1, lights: 1, droop: 0,
  core: 1, needle: 0, heads: 0, spikes: 0, stilts: 0, open: 0, lift: 0, canes: 0, shoots: 0, cact: ''
};
const BUSH = {
  dome: {}, mound: {lump: 0.68, flat: 0.72}, heath: {lumps: 5, lump: 0.55, flat: 0.5, spread: 1.3, dabs: 2, fine: 2},
  vase: {lumps: 6, lump: 0.5, flat: 0.85, stems: 6, arch: 0.2, lift: 0.24},
  spray: {lumps: 4, lump: 0.58, flat: 0.7, canes: 7, arch: 0.75, droop: 0.25},
  thorn: {lumps: 6, lump: 0.46, flat: 0.42, stems: 6, arch: 0.35, open: 1}, rods: {rods: 20, spread: 1.3},
  needle: {lumps: 5, lump: 0.6, flat: 0.8, stems: 4, arch: 0.25, needle: 1, dabs: 4, shoots: 12},
  drape: {lumps: 5, lump: 0.62, flat: 0.9, droop: 0.55, spread: 1.25},
  stilts: {lumps: 5, lump: 0.6, flat: 0.75, stilts: 1},
  elder: {lumps: 6, lump: 0.5, flat: 0.8, stems: 5, arch: 0.3, lift: 0.12, heads: 1},
  heads: {lump: 0.64, flat: 0.8, heads: 1}, spikes: {lumps: 5, lump: 0.56, flat: 0.7, spikes: 1}, pads: {cact: 'pads'},
  cholla: {cact: 'cholla'}, barrel: {cact: 'barrel'}
};
const BKIND = {
  Juniperus: 'needle', Pinus: 'needle', Ulex: 'mound', Betula: 'heath', 'Salix arctica': 'heath', Salix: 'vase',
  Vachellia: 'thorn', Senegalia: 'thorn', Rhizophora: 'stilts', Ceriops: 'stilts', Hibiscus: 'dome',
  Bougainvillea: 'spray', Spartium: 'rods', Cytisus: 'rods', Nerium: 'vase', Larrea: 'thorn', Encelia: 'mound',
  Rhododendron: 'dome', 'Rhododendron tomentosum': 'heath', 'Rhododendron lapponicum': 'heath',
  'Rhododendron ferrugineum': 'heath', Camellia: 'dome', Artemisia: 'mound', Prunus: 'dome', Rosa: 'spray',
  Sambucus: 'elder', Salvadora: 'drape', Calotropis: 'vase', Scaevola: 'drape', Gardenia: 'dome', Myrtus: 'dome',
  Cistus: 'mound', Pistacia: 'dome', Salvia: 'mound', Euphorbia: 'mound', Simmondsia: 'mound', Cylindropuntia: 'cholla',
  Opuntia: 'pads', Ferocactus: 'barrel', Justicia: 'thorn', Calliandra: 'thorn', Empetrum: 'heath', Cassiope: 'heath',
  Arctous: 'heath', Vaccinium: 'heath', Hydrangea: 'heads', Kerria: 'spray', Nandina: 'vase', Lespedeza: 'spray',
  Enkianthus: 'vase', Shepherdia: 'vase', Ericameria: 'mound', Elaeagnus: 'vase', Rhus: 'vase', Alnus: 'vase',
  Acanthus: 'spikes', Plumeria: 'vase', Chrysobalanus: 'drape', Heteromeles: 'dome', Ceanothus: 'dome', Baccharis: 'mound',
  Arctostaphylos: 'vase', Diplacus: 'mound', Leptosyne: 'elder', Eriogonum: 'mound', Lupinus: 'spikes'
};

const frames = new Map();
/* the frame of a kind, or null where this file does not paint it */
export function build(def) {
  let frame = frames.get(def);
  if (frame !== undefined) return frame;
  const genus = def.latin.split(' ')[0],
    form = def.form;
  if (form === 'palm' || (form === 'shrub' && PKIND[genus]))
    frame = {...PBASE, ...PALM[PKIND[def.latin] || PKIND[genus] || 'cocos'], kind: 'palm'};
  else if (form === 'bamboo') frame = {kind: 'bamboo'};
  else if (form === 'cactus') frame = {...CACTUS[CKIND[genus] || 'saguaro'], kind: 'cactus'};
  else if (form === 'column')
    frame = {kind: 'column', sort: genus === 'Fouquieria' ? 'boojum' : genus === 'Juniperus' ? 'juniper' : 'cypress'};
  else if (form === 'wands' && !def.twigs) frame = {kind: 'wands'};
  else if (form === 'shrub') {
    const habit = BKIND[def.latin] || BKIND[genus] || 'dome';
    frame = {...BBASE, ...BUSH[habit], kind: 'shrub', habit: habit};
    if (def.airy) {
      frame.core = 0;
      frame.open = 1;
    }
  } else frame = null;
  frames.set(def, frame);
  return frame;
}

/* A PALM: stems that lean and bow up toward their heads, and a head of fronds that arch out and hang */
function palm(x, y, z, height, specimen, sunlight, density, frame) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    headSun = sunlight * (1 - 0.3 * density),
    startAngle = R() * TAU,
    heads = [],
    trunkWidth = (height * 0.022 + 0.16) * frame.tw;
  if (frame.low) heads.push({c: [x, y + height * 0.02, z], s: 1});
  else {
    const stemCount = frame.stems > 1 ? frame.stems - 1 + Math.floor(R() * 3) : 1;
    for (let stemIndex = 0; stemIndex < stemCount; stemIndex++) {
      const angle = stemCount > 1 ? startAngle + (stemIndex * TAU) / stemCount + between(-0.5, 0.5) : startAngle,
        stemHeight = height * (stemIndex ? between(0.55, 0.92) : 1),
        leanLength = frame.lean * stemHeight * (stemCount > 1 ? between(0.6, 1.2) : between(0.3, 1)),
        width = trunkWidth * (stemCount > 1 ? between(0.75, 1) : 1),
        offset = stemCount > 1 ? trunkWidth * between(0.5, 1.5) : 0;
      const base = [x + Math.cos(angle) * offset, y - 0.3, z + Math.sin(angle) * offset],
        top = [
          base[0] + Math.cos(angle) * leanLength, y + stemHeight * frame.top, base[2] + Math.sin(angle) * leanLength
        ];
      /* the stem leans out from its foot and turns up toward its head: its middle lies further out than halfway */
      const middle = [
        base[0] + Math.cos(angle) * leanLength * (0.5 + frame.bow * 0.3), y + stemHeight * frame.top * 0.5,
        base[2] + Math.sin(angle) * leanLength * (0.5 + frame.bow * 0.3)
      ];
      if (frame.roots) {
        /* a screw pine stands on prop roots that slant out of its stem into the ground */
        const barkColour = lit(def.trunk, [0, 0.3, 0], sunlight * 0.8, y + 1),
          rootCount = 5 + Math.floor(R() * 3);
        for (let i = 0; i < rootCount; i++) {
          const rootAngle = startAngle + (i * TAU) / rootCount + between(-0.3, 0.3),
            rootStart = toward(base, top, between(0.1, 0.22)),
            rootReach = stemHeight * between(0.09, 0.16),
            end = [base[0] + Math.cos(rootAngle) * rootReach, y - 0.3, base[2] + Math.sin(rootAngle) * rootReach];
          stroke(
            i < 2 ? 0 : 1, rootStart,
            [lerp(rootStart[0], end[0], 0.55), lerp(rootStart[1], end[1], 0.4), lerp(rootStart[2], end[2], 0.55)], end,
            0.05 + stemHeight * 0.009, barkColour, times(barkColour, 1.25), 1, 0.4
          );
        }
      }
      if (frame.fork) {
        /* a doum palm forks, a screw pine branches: up to the fork, then limbs that lean apart, each with a head */
        const fork = toward(base, top, between(0.42, 0.56));
        wood(0, base, toward(base, fork, 0.5), fork, width, def.trunk, sunlight, null, 0);
        const forkCount = frame.fork + 1 + (R() < 0.4 ? 1 : 0),
          forkAngle = R() * TAU;
        for (let k = 0; k < forkCount; k++) {
          const angle2 = forkAngle + (k * TAU) / forkCount + between(-0.4, 0.4),
            length = stemHeight * between(0.2, 0.32),
            end = [
              fork[0] + Math.cos(angle2) * length * 0.75, top[1] - stemHeight * between(0, 0.12),
              fork[2] + Math.sin(angle2) * length * 0.75
            ];
          wood(
            0, fork, [lerp(fork[0], end[0], 0.6), lerp(fork[1], end[1], 0.45), lerp(fork[2], end[2], 0.6)], end,
            width * 0.7, def.trunk, sunlight
          );
          heads.push({c: end, s: 0.62});
        }
      } else {
        wood(0, base, middle, top, width, def.trunk, sunlight, null, frame.skirt ? 0 : 1);
        heads.push({c: top, s: stemCount > 1 ? (stemIndex ? 0.68 : 0.82) : 1});
      }
      /* the stubs of old fronds on the side of the stem the sun is on, near by */
      if (frame.boots) {
        const bootColour = lit(times(def.trunk, 1.25), [SUNH[0] * 0.8, 0.3, SUNH[2] * 0.8], sunlight, top[1]);
        for (let i = 0; i < 3; i++) {
          const point = add(along(base, middle, top, between(0.45, 0.92)), [
            SUNH[0] * width * 0.3, 0, SUNH[2] * width * 0.3
          ]);
          stroke(
            3, raise(point, -width * 0.25), point, raise(point, width * 0.25), width * 0.55, bootColour,
            times(bootColour, 1.15), 3, 0.5
          );
        }
      }
      /* a fan palm's skirt: its dead leaves hang down the stem under the head, broad and ragged at their foot */
      if (frame.skirt) {
        const skirtLength = stemHeight * between(0.25, 0.5),
          end = toward(top, base, skirtLength / (top[1] - base[1])),
          skirtTop = raise(top, -stemHeight * 0.02),
          offset = [SUNH[0] * width * 0.4, 0, SUNH[2] * width * 0.4];
        const skirtShade = lit([0.42, 0.35, 0.24], [-SUNH[0] * 0.4, 0.25, -SUNH[2] * 0.4], sunlight, end[1], 0.95),
          skirtLight = lit([0.5, 0.42, 0.29], [SUNH[0] * 0.8, 0.35, SUNH[2] * 0.8], sunlight, end[1], 1.04);
        stroke(0, skirtTop, toward(skirtTop, end, 0.5), end, width * 2.1, skirtShade, times(skirtShade, 1.15), 0, 0.55);
        stroke(
          1, add(skirtTop, offset), add(toward(skirtTop, end, 0.5), offset), add(end, times(offset, 0.5)), width * 0.75,
          skirtLight, mix3(skirtLight, skirtShade, 0.3), 0, 0.65
        );
        for (let i = 0; i < 3; i++) {
          const angle2 = R() * TAU,
            point = [
              end[0] + Math.cos(angle2) * width * 0.6, end[1] + skirtLength * 0.08,
              end[2] + Math.sin(angle2) * width * 0.6
            ];
          stroke(
            2, point, raise(point, -skirtLength * 0.1), raise(point, -skirtLength * 0.2), width * 0.35, skirtShade,
            times(skirtShade, 1.1), 2, 0.5
          );
        }
      }
    }
  }
  for (const head of heads)
    crown(head.c, height * def.w * frame.len * head.s * between(0.88, 1.1), leaf, headSun, frame, def, head.s);
  if (W.snow && !frame.low)
    for (const head of heads) snowOn(head.c, height * def.w * 0.25 * head.s, height * 0.02, sunlight);
}
/* a head of fronds at centre, headRadius long. A frond leaves the head rising (the young ones at the top, steeply)
   and bends down toward its tip, the old ones lowest and most; it is lit by the way it faces, the lower ones in the
   shade of the head */
function crown(centre, headRadius, leaf, sunlight, frame, def, scale) {
  const count = Math.max(5, Math.round(frame.fronds * between(0.85, 1.15) * (scale < 0.9 ? 0.8 : 1))),
    startAngle = R() * TAU;
  /* the dark heart of the head, where the fronds leave it */
  if (!frame.low) {
    const heartColour = faces(
      lit(leaf, [-SUNH[0] * 0.5, 0.1, -SUNH[2] * 0.5], sunlight * 0.5, centre[1], 0.8), HEART, sunlight * 0.5
    );
    stroke(
      0.5, raise(centre, -headRadius * 0.1), centre, raise(centre, headRadius * 0.09),
      headRadius * (frame.strap ? 0.22 : 0.3), heartColour, times(heartColour, 1.12), 3, 0.35
    );
  }
  if (frame.nuts) {
    const nutColour = lit([0.2, 0.17, 0.07], [0, -0.2, 0], sunlight * 0.6, centre[1]);
    stroke(
      2, raise(centre, -headRadius * 0.13), raise(centre, -headRadius * 0.07), raise(centre, -headRadius * 0.02),
      headRadius * 0.15, nutColour, times(nutColour, 1.2), 3, 0.3
    );
  }
  for (let i = 0; i < count; i++) {
    const age = Math.min(1, (i + between(0, 0.8)) / count),
      angle = startAngle + i * 2.4 + between(-0.2, 0.2),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      frondLength = headRadius * between(0.82, 1.08) * (age < 0.15 ? 0.72 : 1);
    const pitch = (frame.low ? lerp(1.3, 0.55, age) : lerp(1.15, -0.35, age)) + (frame.arch - 0.45) * 0.7,
      cosPitch = Math.cos(pitch),
      sinPitch = Math.sin(pitch),
      drop = frame.droop * (0.35 + 0.6 * age);
    const direction = [dx * cosPitch, sinPitch, dz * cosPitch],
      frondMiddle = [
        centre[0] + direction[0] * frondLength * 0.5,
        centre[1] + direction[1] * frondLength * 0.5 - drop * frondLength * 0.25,
        centre[2] + direction[2] * frondLength * 0.5
      ],
      frondEnd = [
        centre[0] + direction[0] * frondLength, centre[1] + direction[1] * frondLength - drop * frondLength,
        centre[2] + direction[2] * frondLength
      ];
    const dim = 1 - 0.4 * age,
      c1 = lit(
        vary(leaf, 0.1), norm([dx * 0.5, 0.85 - age * 0.7, dz * 0.5]), sunlight * dim, frondMiddle[1],
        between(0.9, 1.12) * (1 - 0.15 * age)
      ),
      c2 = vary(times(c1, 1.16), 0.14);
    if (frame.fan) {
      /* a fan: a stalk held out stiffly, and at its end the fan, its segments spread like fingers in a half round,
         pleated light and dark, their tips hanging (a stroke for the whole fan is a round blob) */
      const fanBase = along(centre, frondMiddle, frondEnd, 0.42),
        stalkColour = lit(def.trunk, [dx * 0.5, 0.5, dz * 0.5], sunlight * dim, fanBase[1]),
        fanLength = frondLength * 0.6,
        fanDirection = norm([
          frondEnd[0] - fanBase[0], frondEnd[1] - fanBase[1] + fanLength * 0.5, frondEnd[2] - fanBase[2]
        ]),
        sideX = -dz,
        sideZ = dx;
      stroke(
        1, centre, along(centre, frondMiddle, frondEnd, 0.25), fanBase, 0.04 + frondLength * 0.018, stalkColour,
        times(stalkColour, 1.2), 1, 0.4
      );
      const segments = 5,
        litColour = lit(
          lighter(leaf), norm([dx * 0.5 + SUNH[0] * 0.4, 0.8, dz * 0.5 + SUNH[2] * 0.4]), sunlight * dim, fanBase[1],
          between(1, 1.08)
        );
      for (let k = 0; k < segments; k++) {
        const spreadAngle = lerp(-1.3, 1.3, k / (segments - 1)) + between(-0.12, 0.12),
          cosSpread = Math.cos(spreadAngle),
          sinSpread = Math.sin(spreadAngle),
          segmentDirection = [
            fanDirection[0] * cosSpread + sideX * sinSpread, fanDirection[1] * cosSpread,
            fanDirection[2] * cosSpread + sideZ * sinSpread
          ],
          segmentLength = fanLength * between(0.85, 1.05),
          hang = segmentLength * (0.12 + 0.3 * Math.abs(sinSpread)) * (0.5 + frame.droop * 2);
        const segmentEnd = [
          fanBase[0] + segmentDirection[0] * segmentLength, fanBase[1] + segmentDirection[1] * segmentLength - hang,
          fanBase[2] + segmentDirection[2] * segmentLength
        ],
          segmentMiddle = [
            fanBase[0] + segmentDirection[0] * segmentLength * 0.5,
            fanBase[1] + segmentDirection[1] * segmentLength * 0.5 + segmentLength * 0.04,
            fanBase[2] + segmentDirection[2] * segmentLength * 0.5
          ];
        stroke(
          k === 2 ? 0.5 : k === 1 || k === 3 ? 1 : 2, fanBase, segmentMiddle, segmentEnd, segmentLength * 0.26,
          k % 2 ? c1 : litColour, k % 2 ? c2 : times(litColour, 1.06), 2, 0.4, 0.35
        );
      }
      /* threads that hang from the segments' tips (a Washingtonia's), near by */
      if (frame.skirt) {
        const threadStart = [
          fanBase[0] + fanDirection[0] * fanLength, fanBase[1] + fanDirection[1] * fanLength - fanLength * 0.1,
          fanBase[2] + fanDirection[2] * fanLength
        ];
        stroke(
          3, threadStart, raise(threadStart, -fanLength * 0.15), raise(threadStart, -fanLength * 0.32), fanLength * 0.1,
          times(c1, 0.85), c1, 2, 0.6, 0.3
        );
      }
    } else if (frame.strap)
      stroke(i % 2 ? 1 : 0.5, centre, frondMiddle, frondEnd, frondLength * 0.1 * frame.strap, c1, c2, 2, 0.4, 0.45);
    else {
      /* a feather: the leaflets seen together, then those that hang from its outer half on either side, the comb it
         shows from the side */
      stroke(0.5, centre, frondMiddle, frondEnd, frondLength * (frame.low ? 0.085 : 0.16), c1, c2, 2, 0.4, 0.5);
      if (frame.low)
        for (let k = 0; k < 3; k++) {
          /* a frond that rises from the ground is seen from above and before: its leaflets stand out on both sides,
             toward its tip */
          const t = 0.34 + k * 0.2 + between(-0.05, 0.05),
            point = along(centre, frondMiddle, frondEnd, t),
            leafletLength = frondLength * between(0.17, 0.22) * (1.15 - t * 0.6),
            side = k % 2 ? 1 : -1,
            leafletDirection = norm([
              direction[0] * 0.7 - dz * side * 0.75, direction[1] * 0.5 - 0.15, direction[2] * 0.7 + dx * side * 0.75
            ]);
          const leafletColour = lit(
            vary(leaf, 0.12), norm([-dz * side * 0.5 + dx * 0.3, 0.7, dx * side * 0.5 + dz * 0.3]), sunlight * dim,
            point[1], between(0.9, 1.15)
          );
          stroke(
            k < 2 ? 1 : 2,
            point,
            [
              point[0] + leafletDirection[0] * leafletLength * 0.5,
              point[1] + leafletDirection[1] * leafletLength * 0.5, point[2] + leafletDirection[2] * leafletLength * 0.5
            ],
            [
              point[0] + leafletDirection[0] * leafletLength,
              point[1] + leafletDirection[1] * leafletLength - leafletLength * 0.2,
              point[2] + leafletDirection[2] * leafletLength
            ],
            leafletLength * 0.34,
            leafletColour,
            vary(times(leafletColour, 1.14), 0.1),
            2,
            0.4,
            0.45
          );
        }
      else if (R() < frame.comb)
        for (let k = 0; k < (scale < 0.9 ? 1 : 2); k++) {
          const t = k ? between(0.6, 0.8) : between(0.32, 0.5),
            point = along(centre, frondMiddle, frondEnd, t),
            leafletLength = frondLength * between(0.15, 0.22) * (0.6 + drop * 0.5),
            side = k ? 1 : -1,
            sideX = -dz * side,
            sideZ = dx * side;
          const leafletColour = lit(
            vary(leaf, 0.1), norm([dx * 0.3 + sideX * 0.4, 0.15, dz * 0.3 + sideZ * 0.4]), sunlight * dim * 0.75,
            point[1], 0.86
          );
          stroke(
            k ? 3 : 1,
            point,
            [
              point[0] + dx * leafletLength * 0.12 + sideX * leafletLength * 0.25, point[1] - leafletLength * 0.45,
              point[2] + dz * leafletLength * 0.12 + sideZ * leafletLength * 0.25
            ],
            [
              point[0] + dx * leafletLength * 0.3 + sideX * leafletLength * 0.35, point[1] - leafletLength,
              point[2] + dz * leafletLength * 0.3 + sideZ * leafletLength * 0.35
            ],
            leafletLength * 0.32,
            leafletColour,
            times(leafletColour, 1.14),
            2,
            0.5,
            0.45
          );
        }
      /* its midrib catches the light, near by */
      if (age < 0.6) {
        const midribColour = lit(lighter(leaf), [dx * 0.4, 0.9, dz * 0.4], sunlight, frondMiddle[1], 1.05);
        stroke(
          3, raise(centre, frondLength * 0.02), raise(frondMiddle, frondLength * 0.035),
          raise(frondEnd, frondLength * 0.02), 0.03 + frondLength * 0.012, midribColour, times(midribColour, 1.1), 1,
          0.5
        );
      }
    }
  }
  /* old fronds, dead and brown, hang down under the head */
  if (frame.dead)
    for (let i = 0; i < 2; i++) {
      const angle = startAngle + i * 2.9 + 0.6,
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        length = headRadius * between(0.6, 0.85),
        deadColour = lit(
          [0.34, 0.27, 0.17], norm([dx * 0.5, 0.1, dz * 0.5]), sunlight * 0.8, centre[1] - length * 0.5,
          between(0.9, 1.05)
        );
      stroke(
        1, raise(centre, -headRadius * 0.04),
        [centre[0] + dx * length * 0.22, centre[1] - length * 0.42, centre[2] + dz * length * 0.22],
        [centre[0] + dx * length * 0.25, centre[1] - length * 0.95, centre[2] + dz * length * 0.25],
        length * (frame.fan ? 0.2 : 0.12), deadColour, times(deadColour, 1.12), 2, 0.6
      );
    }
}

/* BAMBOO: a clump of tall culms that lean a little apart and nod at their tips, and its leaf in sprays that hang from
   their upper half */
function bamboo(x, y, z, height, specimen, sunlight, density) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    culmCount = 8 + Math.floor(R() * 5),
    clumpRadius = height * 0.1,
    startAngle = R() * TAU,
    shadedSun = sunlight * (1 - 0.3 * density),
    culms = [];
  for (let i = 0; i < culmCount; i++) {
    const angle = startAngle + i * 2.4 + between(-0.3, 0.3),
      offset = clumpRadius * Math.sqrt((i + 0.5) / culmCount),
      culmHeight = height * between(0.72, 1.03),
      leanLength = culmHeight * ((offset / clumpRadius) * 0.1 + between(0.03, 0.08));
    const base = [x + Math.cos(angle) * offset, y - 0.2, z + Math.sin(angle) * offset],
      tip = [base[0] + Math.cos(angle) * leanLength, y + culmHeight, base[2] + Math.sin(angle) * leanLength],
      middle = [
        base[0] + Math.cos(angle) * leanLength * 0.25, y + culmHeight * 0.52,
        base[2] + Math.sin(angle) * leanLength * 0.25
      ];
    /* a culm is a greyer, deeper green than its leaf (the kind's own trunk colour alone stood yellow-green in a grove)
     */
    const colour = lit(
      mix3(def.trunk, [0.17, 0.25, 0.15], 0.55),
      norm([Math.cos(angle) * 0.5 + SUNH[0] * 0.4, 0.25, Math.sin(angle) * 0.5 + SUNH[2] * 0.4]), shadedSun, middle[1],
      between(0.68, 0.95)
    );
    stroke(i < 3 ? 0 : 1, base, middle, tip, 0.07 + culmHeight * 0.007, colour, times(colour, 1.25), 1, 0.3);
    /* the tip nods over */
    const nodTip = [
      tip[0] + Math.cos(angle) * culmHeight * 0.06, tip[1] - culmHeight * 0.02,
      tip[2] + Math.sin(angle) * culmHeight * 0.06
    ];
    stroke(2, toward(middle, tip, 0.7), tip, nodTip, 0.04 + culmHeight * 0.004, colour, times(colour, 1.2), 1, 0.4);
    culms.push({b: base, m: middle, t: tip, a: angle, hh: culmHeight});
  }
  /* the leaf: on each culm's upper half, sprays: a fine branch out from the culm, and narrow leaves that fan out and
     hang from it in a hand (as masses, with a heart each, a clump of bamboo read as broccoli on sticks) */
  const crownLeaf = vary(leaf, 0.1);
  for (const culm of culms) {
    const sprayCount = 4 + (R() < 0.3 ? 1 : 0);
    for (let k = 0; k < sprayCount; k++) {
      const culmT = lerp(0.45, 0.92, (k + between(0.1, 0.9)) / sprayCount),
        point = along(culm.b, culm.m, culm.t, culmT),
        angle = culm.a + between(-1.3, 1.3),
        branchLength = height * between(0.05, 0.085) * (1.2 - 0.4 * culmT),
        dx = Math.cos(angle),
        dz = Math.sin(angle);
      const end = [
        point[0] + dx * branchLength, point[1] + branchLength * between(0.05, 0.3), point[2] + dz * branchLength
      ],
        branchColour = lit(def.trunk, [dx * 0.5, 0.5, dz * 0.5], sunlight, point[1], 0.8),
        sprayShade = shadedSun * lerp(0.65, 1, culmT);
      if (k % 2)
        stroke(
          2, point, [(point[0] + end[0]) / 2, (point[1] + end[1]) / 2 + branchLength * 0.08, (point[2] + end[2]) / 2],
          end, 0.03 + height * 0.002, branchColour, times(branchColour, 1.2), 1, 0.5
        );
      for (let j = 0; j < 3; j++) {
        const leafStart = toward(point, end, lerp(0.4, 1, j / 2)),
          leafAngle = angle + between(-0.9, 0.9),
          leafLength = height * between(0.055, 0.08),
          hang = between(0.35, 0.9),
          ldx = Math.cos(leafAngle),
          ldz = Math.sin(leafAngle);
        const normal = norm([ldx * 0.6, 0.55 - hang * 0.4, ldz * 0.6]),
          colour = lit(vary(crownLeaf, 0.1), normal, sprayShade * (j % 2 ? 0.8 : 1), leafStart[1], between(0.85, 1.15));
        stroke(
          j === 2 ? 0.5 : 1,
          leafStart,
          [
            leafStart[0] + ldx * leafLength * 0.5, leafStart[1] - leafLength * hang * 0.3,
            leafStart[2] + ldz * leafLength * 0.5
          ],
          [
            leafStart[0] + ldx * leafLength * 0.85, leafStart[1] - leafLength * hang,
            leafStart[2] + ldz * leafLength * 0.85
          ],
          leafLength * 0.3,
          colour,
          vary(times(colour, 1.15), 0.12),
          2,
          0.4,
          0.5
        );
      }
    }
    if (W.snow && R() < 0.5)
      snowOn(along(culm.b, culm.m, culm.t, between(0.6, 0.85)), height * 0.026, height * 0.015, sunlight);
  }
}

/* a stem of a cactus from its rounded tip, down through middle, into foot (in the ground or in the stem it grows
   from): its shaded body, the side the sun is on, and near by the ribs that run down it. The flat brush is round
   where it starts and runs dry where it ends */
function pillar(tip, middle, foot, width, colour, sunlight, rank, ribs = 2) {
  const dark = lit(colour, [-SUNH[0] * 0.7, 0.15, -SUNH[2] * 0.7], sunlight, middle[1], 0.92),
    light = lit(times(colour, 1.18), [SUNH[0] * 0.9, 0.35, SUNH[2] * 0.9], sunlight, middle[1], 1.04),
    offset = [SUNH[0] * width * 0.2, 0, SUNH[2] * width * 0.2];
  stroke(rank, tip, middle, foot, width, dark, times(dark, 1.12), 0, 0.2);
  stroke(
    rank < 0.4 ? 1 : rank, add(raise(tip, -width * 0.15), offset), add(middle, offset), add(foot, offset), width * 0.45,
    light, mix3(light, dark, 0.2), 0, 0.35
  );
  const sideX = -SUNH[2] * width,
    sideZ = SUNH[0] * width,
    ribColour = times(dark, 0.82);
  for (let k = 0; k < ribs; k++) {
    const shift = (k / (Math.max(ribs, 2) - 1) - 0.5) * 0.5,
      ribOffset = [sideX * shift + offset[0] * 0.5, 0, sideZ * shift + offset[2] * 0.5];
    stroke(
      3, add(raise(tip, -width * 0.3), ribOffset), add(middle, ribOffset), add(foot, ribOffset), width * 0.07,
      ribColour, times(ribColour, 1.1), 0, 0.5
    );
  }
}
/* A CACTUS: a column with arms that leave it and turn up, a short trunk that branches, or stems from one foot */
function cactus(x, y, z, height, specimen, sunlight, frame) {
  const def = specimen.def,
    colour = def.trunk,
    width = height * frame.w * between(0.88, 1.1) + 0.12,
    startAngle = R() * TAU;
  if (frame.stems) {
    /* an organ pipe, a senita: stems from one foot that lean out a little and turn up, the middle ones tallest */
    const stemCount = frame.stems - 2 + Math.floor(R() * 5),
      spreadRadius = height * frame.spread;
    for (let k = 0; k < stemCount; k++) {
      const angle = startAngle + k * 2.4 + between(-0.3, 0.3),
        share = Math.sqrt((k + 0.5) / stemCount),
        r = spreadRadius * share * between(0.75, 1.15),
        stemHeight = height * between(0.65, 1) * (1 - 0.3 * share * share),
        dx = Math.cos(angle),
        dz = Math.sin(angle);
      const tip = [x + dx * r, y + stemHeight, z + dz * r],
        corner = [x + dx * r * 0.95, y + height * 0.08, z + dz * r * 0.95],
        foot = [x + dx * width * 0.4, y - 0.3, z + dz * width * 0.4],
        stemWidth = width * between(0.85, 1.1);
      pillar(tip, elbow(tip, corner, foot), foot, stemWidth, vary(colour, 0.08), sunlight, k < 3 ? 0 : 0.5);
      if (frame.shaggy) {
        const bristleColour = lit([0.45, 0.44, 0.38], [SUNH[0] * 0.5, 0.6, SUNH[2] * 0.5], sunlight, tip[1], 1.02);
        stroke(
          1, raise(tip, stemWidth * 0.1), raise(tip, -stemHeight * 0.1), raise(tip, -stemHeight * 0.22),
          stemWidth * 1.15, bristleColour, times(bristleColour, 1.12), 1, 0.75
        );
      }
    }
    return;
  }
  if (frame.trunk) {
    /* a short trunk, and branches that leave it and climb, the inner ones tallest: a cardon's few and thick, a
       candelabra tree's many from the top of its trunk, in a round crown */
    const trunkTop = [x, y + height * frame.trunk, z],
      crownRadius = frame.crown ? height * frame.crown : width * 2.2,
      branchCount = frame.branch - 2 + Math.floor(R() * 4),
      trunkColour = frame.crown ? mix3(colour, [0.32, 0.3, 0.24], 0.45) : colour;
    pillar(
      raise(trunkTop, width * 0.4), toward([x, y - 0.3, z], trunkTop, 0.5), [x, y - 0.3, z],
      width * (frame.crown ? 1.6 : 1.15), trunkColour, sunlight, 0, 2
    );
    for (let k = 0; k < branchCount; k++) {
      const angle = startAngle + k * 2.4 + between(-0.3, 0.3),
        share = Math.sqrt((k + 0.5) / branchCount),
        r = crownRadius * share * between(0.8, 1.15),
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        branchY = frame.crown ? trunkTop[1] : y + height * between(0.1, 0.3);
      const tip = [x + dx * r, y + height * (1 - 0.3 * share * share) * between(0.85, 1), z + dz * r],
        corner = [x + dx * r, branchY + width * 0.3, z + dz * r],
        foot = [x + dx * width * 0.3, branchY, z + dz * width * 0.3];
      pillar(
        tip, elbow(tip, corner, foot), foot, width * between(0.75, 0.95), vary(colour, 0.08), sunlight, k < 4 ? 0.5 : 1,
        frame.crown ? 0 : 2
      );
    }
    return;
  }
  /* a saguaro: one column, and in an old one arms that leave it at a third to a half of its height, go out a little and
     turn up */
  pillar([x, y + height, z], [x, y + height * 0.5, z], [x, y - 0.3, z], width, colour, sunlight, 0, 2);
  const armCount = height > 5.5 ? Math.floor(R() * (height > 8 ? 5 : 3.2)) : 0;
  for (let i = 0; i < armCount; i++) {
    const angle = startAngle + i * 2.4 + between(-0.4, 0.4),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      armStartY = y + height * between(0.3, 0.55),
      r = width * between(1.3, 2.1),
      armTopY = Math.min(y + height * between(0.78, 0.95), armStartY + height * between(0.22, 0.45));
    const tip = [x + dx * r, armTopY, z + dz * r],
      corner = [x + dx * r * 1.04, armStartY - width * 0.4, z + dz * r * 1.04],
      foot = [x + dx * width * 0.15, armStartY, z + dz * width * 0.15];
    pillar(tip, elbow(tip, corner, foot), foot, width * 0.78, colour, sunlight, 0.5, 1);
  }
}

/* A COLUMN: a cypress's dark flame, a juniper's ragged spire, a boojum's tapering stem bristling with short twigs */
function column(x, y, z, height, specimen, sunlight, density, frame) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    startAngle = R() * TAU,
    leanAngle = R() * TAU,
    leanX = Math.cos(leanAngle) * height * between(0, 0.025),
    leanZ = Math.sin(leanAngle) * height * between(0, 0.025),
    shadedSun = sunlight * (1 - 0.3 * density);
  if (frame.sort === 'boojum') {
    const width = height * def.w * 1.5 + 0.1,
      leanLength = height * between(0.03, 0.1),
      base = [x, y - 0.3, z],
      top = [x + Math.cos(leanAngle) * leanLength, y + height, z + Math.sin(leanAngle) * leanLength],
      middle = [
        x + Math.cos(leanAngle) * leanLength * 0.2, y + height * 0.5, z + Math.sin(leanAngle) * leanLength * 0.2
      ];
    /* the stem: broad at its foot, narrowing to a point that often bends over */
    const bodyColour = lit(def.trunk, [-SUNH[0] * 0.35, 0.5, -SUNH[2] * 0.35], sunlight, middle[1]),
      bodyLight = lit(times(def.trunk, 1.12), [SUNH[0] * 0.8, 0.4, SUNH[2] * 0.8], sunlight, middle[1], 1.04),
      lightOffset = [SUNH[0] * width * 0.25, 0, SUNH[2] * width * 0.25];
    stroke(0, base, middle, top, width, bodyColour, times(bodyColour, 1.1), 1, 0.3);
    stroke(
      1, add(base, lightOffset), add(middle, times(lightOffset, 0.8)),
      add(toward(middle, top, 0.8), times(lightOffset, 0.4)), width * 0.45, bodyLight,
      mix3(bodyLight, bodyColour, 0.25), 1, 0.45
    );
    const bentTop = [
      top[0] + Math.cos(leanAngle) * height * 0.08, top[1] - height * 0.03, top[2] + Math.sin(leanAngle) * height * 0.08
    ];
    if (R() < 0.6)
      stroke(
        1, toward(middle, top, 0.75), top, bentTop, width * 0.12, lit(def.trunk, [0, 0.5, 0], sunlight, top[1]),
        lit(def.trunk, SUNH, sunlight, top[1]), 1, 0.4
      );
    /* the short twigs it is covered with, in leaf after rain */
    const twigCount = 28 + Math.floor(R() * 8);
    for (let i = 0; i < twigCount; i++) {
      const stemT = lerp(0.12, 0.95, (i + R()) / twigCount),
        point = along(base, middle, top, stemT),
        angle = startAngle + i * 2.4,
        stemWidth = width * (1 - 0.85 * stemT) * 0.5,
        length = height * between(0.05, 0.09) * (1 - 0.4 * stemT),
        end = [
          point[0] + Math.cos(angle) * (stemWidth + length), point[1] + length * between(0.1, 0.5),
          point[2] + Math.sin(angle) * (stemWidth + length)
        ];
      const colour = lit(
        leaf, [Math.cos(angle) * 0.7, 0.4, Math.sin(angle) * 0.7], shadedSun, point[1], between(0.85, 1.15)
      );
      stroke(
        i % 3 ? i % 3 : 3,
        [point[0] + Math.cos(angle) * stemWidth * 0.5, point[1], point[2] + Math.sin(angle) * stemWidth * 0.5],
        toward(point, end, 0.6), end, 0.08 + height * 0.006, colour, times(colour, 1.2), 1, 0.5, 0.3
      );
    }
    return;
  }
  const r = height * def.w * between(0.9, 1.15) * (frame.sort === 'juniper' ? 1 : 1.05);
  wood(
    0, [x, y - 0.3, z], [x, y + height * 0.04, z], [x, y + height * 0.1, z], height * 0.02 + 0.1, def.trunk, sunlight
  );
  /* the body: one dark flame, broad at its foot and pointed at the top, and the side the sun is on */
  const dark = faces(
      lit(leaf, [-SUNH[0] * 0.8, 0.3, -SUNH[2] * 0.8], shadedSun * 0.6, y + height * 0.5, 0.9), HEART, shadedSun * 0.6
    ),
    light = lit(leaf, [SUNH[0] * 0.8, 0.45, SUNH[2] * 0.8], shadedSun, y + height * 0.6, 1.08),
    sunOffset = [SUNH[0] * r * 0.5, 0, SUNH[2] * r * 0.5];
  stroke(
    0, [x, y + height * 0.04, z], [x + leanX * 0.4, y + height * 0.5, z + leanZ * 0.4],
    [x + leanX, y + height, z + leanZ], r * 2.1, vary(dark, 0.12), vary(times(dark, 1.2), 0.15), 1, 0.3
  );
  stroke(
    0.5, add([x, y + height * 0.08, z], sunOffset),
    add([x + leanX * 0.4, y + height * 0.48, z + leanZ * 0.4], times(sunOffset, 0.9)),
    add([x + leanX, y + height * 0.93, z + leanZ], times(sunOffset, 0.25)), r * 0.95, light, times(light, 1.15), 1,
    0.45, 0.2
  );
  /* then up it, its masses: a cypress's upright flames, a juniper's ragged tufts */
  const masses = frame.sort === 'juniper' ? 7 : 11;
  for (let k = 0; k < masses; k++) {
    const massT = (k + between(0.2, 0.8)) / masses,
      massY = y + height * lerp(0.08, 0.9, massT),
      massRadius = r * Math.max(0.15, 1 - 0.9 * massT * massT),
      angle = startAngle + k * 2.3,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      point = [x + leanX * massT + dx * massRadius * 0.55, massY, z + leanZ * massT + dz * massRadius * 0.55];
    const facing = norm([dx, 0.35, dz]),
      sunSide = dx * SUNH[0] + dz * SUNH[2],
      colour = lit(
        vary(sunSide > 0.2 ? lighter(leaf) : leaf, 0.1), facing, shadedSun * (0.75 + 0.25 * massT), massY,
        sunSide > 0.2 ? between(1.05, 1.25) : between(0.8, 1.05)
      );
    if (frame.sort === 'juniper') {
      needles(1);
      lump(
        point, massRadius * 0.6, height * 0.06, facing, vary(leaf, 0.1), shadedSun,
        {core: 1, dabs: 3, lights: 1, droop: 0, fine: 1}, null, false
      );
      needles(0);
    }
    /* a cypress's flames: upright touches that break its outline, lighter where they face the sun */
    else
      stroke(
        k % 3 ? 1 : 2, raise(point, -height * 0.07),
        [point[0] + dx * massRadius * 0.12, massY, point[2] + dz * massRadius * 0.12], raise(point, height * 0.08),
        massRadius * 0.7, colour, vary(times(colour, 1.15), 0.15), 2, 0.4, 0.2
      );
  }
  for (let i = 0; i < 3; i++) {
    const streakT = between(0.15, 0.8),
      streakRadius = r * (1 - 0.9 * streakT * streakT),
      point = [
        x + leanX * streakT + SUNH[0] * streakRadius * 0.75, y + height * streakT,
        z + leanZ * streakT + SUNH[2] * streakRadius * 0.75
      ],
      colour = lit(lighter(leaf), [SUNH[0], 0.5, SUNH[2]], shadedSun, point[1], between(1, 1.1));
    stroke(
      3, raise(point, -height * 0.04), point, raise(point, height * 0.05), streakRadius * 0.4, colour,
      times(colour, 1.1), 2, 0.45, 0.2
    );
  }
  if (W.snow) snowOn([x + leanX, y + height * 0.82, z + leanZ], r * 0.5, height * 0.04, sunlight);
}

/* WANDS: an ocotillo's long canes from one foot, spreading as they rise, in leaf after rain, red at their tips in
   spring */
function wands(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    bloom = oneOf(specimen.bloom),
    caneCount = 10 + Math.floor(R() * 7),
    startAngle = R() * TAU,
    spreadRadius = height * def.w * 0.9;
  for (let i = 0; i < caneCount; i++) {
    const angle = startAngle + i * 2.4 + between(-0.3, 0.3),
      share = Math.sqrt((i + 0.5) / caneCount),
      spread = spreadRadius * share * between(0.8, 1.15),
      caneHeight = height * between(0.72, 1.02) * (1 - 0.18 * share),
      dx = Math.cos(angle),
      dz = Math.sin(angle);
    const base = [x + dx * 0.12, y - 0.1, z + dz * 0.12],
      end = [x + dx * spread, y + caneHeight, z + dz * spread],
      middle = [x + dx * spread * 0.4, y + caneHeight * 0.52, z + dz * spread * 0.4],
      colour = lit(def.trunk, [dx * 0.5, 0.5, dz * 0.5], sunlight, middle[1], between(0.85, 1.18));
    stroke(i < 4 ? 0 : 1, base, middle, end, 0.05 + height * 0.011, colour, times(colour, 1.25), 1, 0.4);
    if (leaf) {
      const leafColour = lit(
        vary(leaf, 0.12), [dx * 0.6 + SUNH[0] * 0.3, 0.5, dz * 0.6 + SUNH[2] * 0.3], sunlight, end[1],
        between(0.9, 1.15)
      );
      stroke(
        i % 2 ? 1 : 2, along(base, middle, end, 0.3), along(base, middle, end, 0.62), along(base, middle, end, 0.95),
        0.12 + height * 0.012, leafColour, times(leafColour, 1.2), 1, 0.75, 0.4
      );
    }
    if (bloom) {
      const bloomColour = lit(bloom, [dx * 0.4, 0.8, dz * 0.4], sunlight, end[1], 1.05),
        point = along(base, middle, end, 0.94);
      stroke(
        0.7, point, [end[0] + dx * height * 0.01, end[1] + height * 0.025, end[2] + dz * height * 0.01],
        [end[0] + dx * height * 0.025, end[1] + height * 0.06, end[2] + dz * height * 0.025], 0.1 + height * 0.014,
        bloomColour, times(bloomColour, 1.15), 2, 0.3, 0.3, 0.3
      );
    }
  }
}

/* A SHRUB: masses of leaf on the skin of a dome (a cushion's lie low and wide), on stems that show where it is open;
   bare in winter, its stems and twigs; its bloom on the leaf, in round heads, or on spikes over it */
function bush(x, y, z, height, specimen, sunlight, density, frame) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    bloom = oneOf(specimen.bloom),
    bare = !leaf,
    startAngle = R() * TAU,
    shadedSun = sunlight * (1 - 0.3 * density);
  let shrubRadius = height * def.w * 0.5 * frame.spread * between(0.85, 1.15),
    baseY = y,
    shrubHeight = height * (def.tall ? 1 : 0.92);
  if (frame.stilts) {
    const barkColour = lit(def.trunk, [0, 0.3, 0], sunlight * 0.7, y + 0.5),
      stiltCount = 4 + Math.floor(R() * 3);
    for (let i = 0; i < stiltCount; i++) {
      const angle = startAngle + (i * TAU) / stiltCount + between(-0.4, 0.4),
        reach = shrubRadius * between(0.65, 1.1),
        startY = y + height * between(0.25, 0.38),
        start = [x + Math.cos(angle) * shrubRadius * 0.1, startY, z + Math.sin(angle) * shrubRadius * 0.1],
        end = [x + Math.cos(angle) * reach, y - 0.4, z + Math.sin(angle) * reach];
      stroke(
        i < 2 ? 0 : 1, start, [lerp(start[0], end[0], 0.7), startY - height * 0.02, lerp(start[2], end[2], 0.7)], end,
        0.05 + height * 0.012, barkColour, times(barkColour, 1.3), 1, 0.4
      );
    }
    baseY = y + height * 0.28;
    shrubHeight = height * 0.72;
  }
  /* the masses: one on top, a ring of them that sit on the ground round it, and between the two, in a taller one, a few
     more; they overlap, so that the shrub is one body standing on the ground */
  const massCount = frame.lumps + (R() < 0.5 ? 1 : 0),
    isOpen = frame.open,
    lowCount = isOpen ? massCount - 1 : Math.max(1, Math.round((massCount - 1) * 0.65)),
    masses = [];
  for (let i = 0; i < massCount; i++) {
    const low = i > 0 && i <= lowCount,
      angle = low ? startAngle + (i * TAU) / lowCount + between(-0.35, 0.35) : startAngle + i * 2.4,
      halfWidth = shrubRadius * frame.lump * between(0.85, 1.15) * (i || isOpen ? 1 : 1.2),
      halfHeight = clamp(halfWidth * frame.flat, shrubHeight * (isOpen ? 0.12 : 0.32), shrubHeight * 0.5);
    /* an open one carries its leaf high and wide, on stems that show under it */
    const rise = i === 0 ? between(0.85, 1) : isOpen ? between(0.5, 0.95) : low ? 0 : between(0.35, 0.6),
      reach = i === 0 ? between(0, 0.2) : low ? between(0.7, 1) : between(0.4, 0.75),
      offset = Math.max(shrubRadius - halfWidth * (isOpen ? 0.6 : 0.85), 0) * reach,
      lowY = baseY + halfHeight * 0.8 + shrubHeight * frame.lift,
      highY = Math.max(lowY, baseY + shrubHeight - halfHeight * 0.95);
    const centre = [x + Math.cos(angle) * offset, lerp(lowY, highY, rise), z + Math.sin(angle) * offset];
    masses.push({
      c: centre, rc: halfWidth, ry: halfHeight, a: angle, lo: low && !isOpen,
      ne: norm([Math.cos(angle) * reach, rise * 1.3 - 0.15, Math.sin(angle) * reach]), s: rise
    });
  }
  /* stems: an open shrub shows them, and so does any in winter */
  const stemCount = bare || isOpen ? Math.max(frame.stems, massCount) : frame.stems;
  for (let j = 0; j < stemCount; j++) {
    const mass = masses[j % massCount],
      stemAngle = mass.a + (j >= massCount ? between(-0.6, 0.6) : 0),
      base = [x + Math.cos(stemAngle) * shrubRadius * 0.07, y - 0.1, z + Math.sin(stemAngle) * shrubRadius * 0.07],
      end = raise(mass.c, -mass.ry * 0.1);
    const middle = [
      lerp(base[0], end[0], 0.5 - 0.2 * frame.arch), lerp(base[1], end[1], 0.5 + 0.25 * frame.arch),
      lerp(base[2], end[2], 0.5 - 0.2 * frame.arch)
    ];
    wood(
      bare || isOpen || frame.lift ? (j < 2 ? 0 : 1) : 2.5, base, middle, end, 0.025 + height * 0.016, def.trunk,
      sunlight
    );
  }
  /* a broom: green rods from one foot that fan out, yellow along their upper half in bloom */
  if (frame.rods) {
    const rodCount = frame.rods - 2 + Math.floor(R() * 5);
    for (let i = 0; i < rodCount; i++) {
      const angle = startAngle + i * 2.4 + between(-0.3, 0.3),
        spread = shrubRadius * between(0.45, 1.1),
        rodHeight = shrubHeight * between(0.7, 1.05),
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        base = [x + dx * 0.05, y - 0.1, z + dz * 0.05],
        end = [x + dx * spread, y + rodHeight, z + dz * spread],
        middle = [x + dx * spread * 0.4, y + rodHeight * 0.55, z + dz * spread * 0.4];
      const colour = lit(
        vary(leaf || def.trunk, 0.12), norm([dx * 0.6, 0.5, dz * 0.6]), shadedSun, middle[1], between(0.85, 1.15)
      );
      stroke(i < 3 ? 0 : 1, base, middle, end, 0.035 + height * 0.014, colour, times(colour, 1.2), 1, 0.45, 0.3);
      if (bloom && i % 3) {
        const bloomColour = lit(vary(bloom, 0.12), [dx * 0.5, 0.8, dz * 0.5], sunlight, end[1], 1.05);
        stroke(
          0.7, along(base, middle, end, 0.5), along(base, middle, end, 0.75), along(base, middle, end, 0.97),
          0.08 + height * 0.035, bloomColour, times(bloomColour, 1.12), 2, 0.4, 0.3, 0.25
        );
      }
    }
  }
  /* a rose, a kerria, a bush clover: long canes that rise out of it and bow over to their tips, in leaf, their bloom
     along them */
  for (let i = 0; i < frame.canes; i++) {
    const angle = startAngle + i * 2.4 + between(-0.3, 0.3),
      reach = shrubRadius * between(0.8, 1.2),
      caneHeight = shrubHeight * between(0.7, 0.98),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      base = [x + dx * shrubRadius * 0.15, baseY + (bare ? 0 : shrubHeight * 0.3), z + dz * shrubRadius * 0.15],
      end = [x + dx * reach, baseY + caneHeight * between(0.4, 0.7), z + dz * reach],
      middle = [x + dx * reach * 0.58, baseY + caneHeight * 0.95, z + dz * reach * 0.58];
    const colour = lit(
      bare ? times(def.trunk, 1.3) : vary(leaf, 0.14), norm([dx * 0.6, 0.6, dz * 0.6]), shadedSun, middle[1],
      between(0.85, 1.08)
    );
    stroke(
      1, base, middle, end, (bare ? 0.03 : 0.06) + height * (bare ? 0.012 : 0.06), colour,
      vary(times(colour, 1.15), 0.12), 1, 0.5, 0.35
    );
    if (bloom && i % 3) {
      const bloomColour = lit(vary(bloom, 0.1), [dx * 0.5, 0.8, dz * 0.5], sunlight, middle[1], 1.05);
      stroke(
        0.7, along(base, middle, end, 0.45), along(base, middle, end, 0.65), along(base, middle, end, 0.95),
        0.05 + height * 0.04, bloomColour, times(bloomColour, 1.1), 1, 0.6, 0.3, 0.2
      );
    }
  }
  const crownLeaf = leaf && vary(leaf, 0.14),
    lumpBuild = {core: 0, dabs: frame.dabs, lights: frame.lights, droop: frame.droop, fine: frame.fine};
  /* what stands in the dark between the low masses, so that no light shows through at the foot */
  if (leaf && frame.core && !frame.rods && !isOpen && !frame.lift && !frame.stilts) {
    /* not as dark as it was (.55 of the light, .88 of the tone: the shaded side of a sagebrush or a mountain pine stood
       black), and round at its foot, not cut square */
    const dark = lit(
      shady(crownLeaf), [-SUNH[0] * 0.4, 0.2, -SUNH[2] * 0.4], shadedSun * 0.72, baseY + shrubHeight * 0.3, 0.96
    );
    stroke(
      0.5, [x, baseY + shrubHeight * 0.8, z], [x, baseY + shrubHeight * 0.3, z], [x, baseY - shrubHeight * 0.25, z],
      shrubRadius * 1.3, dark, times(dark, 1.1), 2, 0.1, 0.15
    );
  }
  if (frame.needle) needles(1);
  if (!frame.rods)
    for (const mass of masses) {
      const massShade = shadedSun * (0.75 + 0.25 * mass.s);
      if (bare) {
        twigs(1, mass.c, mass.rc * 1.1, def.trunk, sunlight, 4);
        if (bloom)
          lump(
            mass.c, mass.rc * 0.8, mass.ry * 0.8, mass.ne, bloom, massShade,
            {core: 0, dabs: 3, lights: 0, droop: 0, fine: 0}, null, false
          );
      } else {
        const albedo = vary(crownLeaf, 0.08);
        /* the mass blocked in with the flat brush, round at its top and broken at its foot (the low ones lean in to the
           foot of the shrub), in the tone of the side of the shrub it is on (wider than it is high, a pointed one turns
           into spikes) */
        if (frame.core) {
          const sunFacing = mass.ne[0] * SUN[0] + mass.ne[1] * SUN[1] + mass.ne[2] * SUN[2],
            dark = mix3(
              lit(
                albedo, norm([mass.ne[0] * 0.4 - SUNH[0] * 0.6, 0.25, mass.ne[2] * 0.4 - SUNH[2] * 0.6]),
                massShade * 0.5, mass.c[1], 0.95
              ),
              lit(albedo, mass.ne, massShade, mass.c[1], 0.9),
              0.45 + 0.45 * clamp(sunFacing, 0, 1)
            ),
            tiltAngle = mass.lo ? mass.a : R() * TAU,
            tilt = mass.rc * (mass.lo ? between(0.3, 0.5) : between(0.1, 0.35)),
            tiltX = Math.cos(tiltAngle) * tilt,
            tiltZ = Math.sin(tiltAngle) * tilt;
          stroke(
            0.5, [mass.c[0] + tiltX, mass.c[1] + mass.ry, mass.c[2] + tiltZ], mass.c,
            [mass.c[0] - tiltX, mass.c[1] - mass.ry * (frame.lift ? 1 : 1.15), mass.c[2] - tiltZ], mass.rc * 2,
            vary(times(dark, 1.1), 0.12), dark, 0, frame.stilts || frame.lift ? 0.5 : 0.2, 0.25
          );
          /* and the light on its upper side, which stays far off too: without it a far shrub is a bare disc */
          const normal = norm([mass.ne[0] * 0.6 + SUNH[0] * 0.5, 0.55, mass.ne[2] * 0.6 + SUNH[2] * 0.5]),
            litColour = lit(lighter(albedo), normal, massShade, mass.c[1], between(0.92, 1.05)),
            r = mass.rc * between(0.55, 0.7),
            point = [
              mass.c[0] + normal[0] * mass.rc * 0.45, mass.c[1] + mass.ry * 0.42, mass.c[2] + normal[2] * mass.rc * 0.45
            ],
            glintAngle = R() * TAU,
            glintX = Math.cos(glintAngle) * r * 0.6,
            glintZ = Math.sin(glintAngle) * r * 0.6;
          stroke(
            0.5, [point[0] - glintX, point[1] - r * 0.35, point[2] - glintZ], raise(point, r * 0.2),
            [point[0] + glintX, point[1] + r * 0.45, point[2] + glintZ], r * 1.15, litColour,
            vary(times(litColour, 1.12), 0.14), 0, 0.5, 0.35
          );
        }
        lump(
          mass.c, mass.rc, mass.ry, mass.ne, albedo, massShade, lumpBuild,
          frame.heads || frame.spikes || def.lush ? null : bloom, def.silver
        );
      }
      if (bloom && !bare) {
        const coveredInBloom = def.lush && !frame.heads && !frame.spikes;
        /* a shrub covered in flowers: a second mass of them over the leaf */
        if (coveredInBloom)
          lump(
            [
              mass.c[0] + mass.ne[0] * mass.rc * 0.2, mass.c[1] + mass.ry * 0.15, mass.c[2] + mass.ne[2] * mass.rc * 0.2
            ],
            mass.rc * 0.82,
            mass.ry * 0.8,
            mass.ne,
            bloom,
            massShade,
            {core: 0, dabs: 3, lights: 0, droop: 0, fine: 0},
            null,
            false
          );
        /* flowers in round heads, a hydrangea's */
        if (frame.heads)
          for (let k = 0; k < 4; k++) {
            const outward = norm([
              mass.ne[0] + between(-0.6, 0.6), mass.ne[1] + between(0, 0.8), mass.ne[2] + between(-0.6, 0.6)
            ]),
              point = [
                mass.c[0] + outward[0] * mass.rc * 0.7, mass.c[1] + outward[1] * mass.ry * 0.75,
                mass.c[2] + outward[2] * mass.rc * 0.7
              ],
              r = mass.rc * between(0.32, 0.42);
            const colour = lit(
              vary(bloom, 0.1), norm(add(outward, [0, 0.5, 0])), massShade, point[1], between(0.95, 1.1)
            );
            stroke(
              0.7, raise(point, -r * 0.4), point, raise(point, r * 0.4), r * 1.5, colour, times(colour, 1.1), 3, 0.35,
              0.2, 0.15
            );
          }
        /* flowers on spikes that stand over the leaf */
        if (frame.spikes && mass.s > 0.2) {
          const point = [mass.c[0], mass.c[1] + mass.ry * 0.6, mass.c[2]],
            spikeLength = shrubHeight * between(0.25, 0.4),
            colour = lit(bloom, [SUNH[0] * 0.4, 0.8, SUNH[2] * 0.4], sunlight, point[1] + spikeLength * 0.5, 1.02);
          stroke(
            0.7,
            point,
            raise(point, spikeLength * 0.55),
            [
              point[0] + between(-0.05, 0.05) * spikeLength, point[1] + spikeLength,
              point[2] + between(-0.05, 0.05) * spikeLength
            ],
            0.08 + spikeLength * 0.12,
            colour,
            times(colour, 1.15),
            2,
            0.4,
            0.2,
            0.2
          );
        }
      }
    }
  if (frame.needle) needles(0);
  /* a mountain pine, a juniper: needled shoots that turn up out of it all round, and make its outline ragged */
  for (let i = 0; i < frame.shoots; i++) {
    const angle = startAngle + i * 2.4,
      share = (i + 0.5) / frame.shoots,
      r = shrubRadius * Math.sqrt(1 - share * share) * between(0.75, 0.95),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      point = [x + dx * r, baseY + shrubHeight * (0.15 + 0.75 * share), z + dz * r],
      length = shrubHeight * between(0.2, 0.3),
      normal = norm([dx * (1 - share), 0.4 + share * 0.6, dz * (1 - share)]);
    const colour = lit(lighter(vary(crownLeaf, 0.14)), normal, shadedSun, point[1], between(1, 1.25));
    stroke(
      i % 2 ? 1 : 2, [point[0] - dx * length * 0.2, point[1] - length * 0.35, point[2] - dz * length * 0.2],
      [point[0] + dx * length * 0.1, point[1], point[2] + dz * length * 0.1],
      [point[0] + dx * length * 0.18, point[1] + length * 0.7, point[2] + dz * length * 0.18], length * 0.36, colour,
      vary(times(colour, 1.15), 0.1), 2, 0.4, 0.25
    );
  }
  /* snow lies on it in caps, the top one of which stays far off */
  if (W.snow && (bare || def.leaf.all))
    for (const mass of masses) {
      if (mass.lo) continue;
      if (bare) {
        snowOn(mass.c, mass.rc, mass.ry, sunlight);
        continue;
      }
      const snow = lit([0.92, 0.92, 0.97], [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3], sunlight, mass.c[1]),
        angle = R() * TAU,
        r = mass.rc * between(0.6, 0.8),
        dx = Math.cos(angle) * r,
        dz = Math.sin(angle) * r,
        point = raise(mass.c, mass.ry * 0.8);
      stroke(
        mass === masses[0] ? 0.5 : 1, [point[0] - dx, point[1] - mass.ry * 0.15, point[2] - dz],
        raise(point, mass.ry * 0.25), [point[0] + dx, point[1] - mass.ry * 0.2, point[2] + dz], mass.ry * 0.75, snow,
        times(snow, 1.06), 0, 0.5
      );
    }
}

/* THE CACTI THAT GROW AS SHRUBS */
/* a prickly pear: flat round pads, each growing from the top edge of one below, lit one by one by the way each faces */
function pads(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    bloom = oneOf(specimen.bloom),
    padWidth = height * between(0.3, 0.36) + 0.04;
  let count = 0;
  const grow = (start, angle, tilt, depth) => {
    if (count >= 18) return;
    count++;
    const length = padWidth * between(0.85, 1.15) * (depth ? 1 : 1.1),
      dir = [Math.cos(angle) * Math.sin(tilt), Math.cos(tilt), Math.sin(angle) * Math.sin(tilt)],
      middle = add(start, times(dir, length * 0.5)),
      tip = add(start, times(dir, length));
    const faceAngle = angle + between(-1.6, 1.6),
      normal = norm([Math.cos(faceAngle) * 0.9, between(-0.1, 0.5), Math.sin(faceAngle) * 0.9]),
      colour = lit(vary(leaf, 0.12), normal, sunlight, middle[1], between(0.85, 1.12)),
      oldest = depth < 1;
    stroke(
      oldest ? 0 : depth < 2 ? 0.5 : 1, start, middle, tip, length * 0.78, colour, vary(times(colour, 1.1), 0.1), 3, 0.3
    );
    /* the light along the edge of a pad that faces the sun, near by */
    if (normal[0] * SUNH[0] + normal[2] * SUNH[2] > 0.2) {
      const litColour = lit(lighter(leaf), normal, sunlight, tip[1], 1.08);
      stroke(
        3, toward(start, tip, 0.55), toward(start, tip, 0.78), toward(start, tip, 0.97), length * 0.25, litColour,
        times(litColour, 1.08), 3, 0.4
      );
    }
    if (bloom && depth >= 1 && R() < 0.6) {
      const bloomColour = lit(bloom, [0, 1, 0], sunlight, tip[1], 1.05);
      stroke(
        0.7, raise(tip, -length * 0.06), tip, raise(tip, length * 0.1), length * 0.24, bloomColour,
        times(bloomColour, 1.12), 3, 0.3, 0.2, 0.25
      );
    }
    if (depth < 2) {
      const branches = R() < 0.5 ? 1 : 2;
      for (let i = 0; i < branches; i++)
        grow(
          toward(start, tip, 0.9), angle + between(-0.7, 0.7),
          clamp(tilt * 0.7 + (branches > 1 ? (i ? 0.45 : -0.45) : 0) + between(-0.3, 0.3), -1.1, 1.1), depth + 1
        );
    }
  };
  /* it sprawls: a few chains of pads, side by side from the ground up */
  const startAngle = R() * TAU,
    chainCount = 4 + Math.floor(R() * 2);
  for (let i = 0; i < chainCount; i++) {
    const angle = startAngle + i * 2.4,
      r = i ? height * def.w * between(0.14, 0.3) : 0;
    grow(
      [x + Math.cos(angle) * r, y - 0.05, z + Math.sin(angle) * r], angle, i ? between(0.15, 0.6) : between(-0.2, 0.2),
      0
    );
  }
}
/* a teddy bear cholla: a dark trunk of old joints, and at its top a cluster of short pale joints, so densely spined
   that the light shines through them */
function cholla(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    leanAngle = R() * TAU,
    leanX = Math.cos(leanAngle) * height * 0.06,
    leanZ = Math.sin(leanAngle) * height * 0.06,
    top = [x + leanX, y + height * 0.5, z + leanZ];
  const trunkColour = lit([0.13, 0.1, 0.07], [-SUNH[0] * 0.5, 0.3, -SUNH[2] * 0.5], sunlight, y + height * 0.3);
  stroke(
    0, [x, y - 0.1, z], [x + leanX * 0.4, y + height * 0.28, z + leanZ * 0.4], top, 0.08 + height * 0.09, trunkColour,
    times(trunkColour, 1.2), 1, 0.45
  );
  const count = 14 + Math.floor(R() * 5),
    startAngle = R() * TAU;
  for (let i = 0; i < count; i++) {
    const angle = startAngle + i * 2.4,
      share = Math.sqrt((i + 0.5) / count),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      foot = [
        top[0] + dx * height * 0.09 * share, top[1] + height * lerp(0.2, -0.16, share) + height * between(-0.04, 0.04),
        top[2] + dz * height * 0.09 * share
      ],
      length = height * between(0.2, 0.3);
    const end = [
      foot[0] + dx * length * (0.3 + share * 0.6), foot[1] + length * (1 - share * 0.5),
      foot[2] + dz * length * (0.3 + share * 0.6)
    ],
      colour = lit(vary(leaf, 0.1), norm([dx * 0.7, 0.5, dz * 0.7]), sunlight, end[1], between(0.9, 1.15));
    stroke(
      i < 4 ? 0.5 : 1, end, toward(foot, end, 0.5), foot, height * 0.13, colour, times(colour, 1.12), 0, 0.6, 0.85, 0.15
    );
  }
}
/* a barrel cactus: one ribbed barrel, leaning a little, crowned with flowers in summer */
function barrel(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    bloom = oneOf(specimen.bloom),
    width = height * def.w * between(1, 1.2) + 0.08,
    leanAngle = R() * TAU,
    leanX = Math.cos(leanAngle) * height * 0.07,
    leanZ = Math.sin(leanAngle) * height * 0.07,
    top = [x + leanX, y + height, z + leanZ],
    middle = [x + leanX * 0.4, y + height * 0.45, z + leanZ * 0.4],
    base = [x, y - height * 0.1, z];
  const dark = lit(leaf, [-SUNH[0] * 0.5, 0.3, -SUNH[2] * 0.5], sunlight, middle[1], 0.92),
    light = lit(times(leaf, 1.12), [SUNH[0] * 0.9, 0.4, SUNH[2] * 0.9], sunlight, middle[1], 1.04),
    offset = [SUNH[0] * width * 0.22, 0, SUNH[2] * width * 0.22],
    sideX = -SUNH[2] * width,
    sideZ = SUNH[0] * width;
  stroke(0, top, middle, base, width, dark, times(dark, 1.1), 3, 0.2);
  stroke(
    1, add(raise(top, -height * 0.08), offset), add(middle, offset), add(raise(base, height * 0.12), offset),
    width * 0.62, light, mix3(light, dark, 0.25), 3, 0.3
  );
  /* its ribs bow out with it from the crown to the foot, red-brown with hooked spines */
  for (let k = 0; k < 5; k++) {
    const shift = (k / 4 - 0.5) * 0.8,
      ribColour = lit(
        k % 2 ? mix3(leaf, [0.5, 0.26, 0.15], 0.55) : times(leaf, 0.6),
        norm([SUNH[0] * 0.6 + (sideX * shift) / width, 0.4, SUNH[2] * 0.6 + (sideZ * shift) / width]), sunlight,
        middle[1], k % 2 ? 1 : 0.8
      ),
      ribOffsetAt = u => [sideX * shift * u + offset[0] * 1.35, 0, sideZ * shift * u + offset[2] * 1.35];
    stroke(
      k % 2 ? 1 : 2, add(raise(top, -height * 0.04), ribOffsetAt(0.35)), add(middle, ribOffsetAt(1.15)),
      add(raise(base, height * 0.08), ribOffsetAt(0.6)), width * 0.075, ribColour, times(ribColour, 1.1), 1, 0.45
    );
  }
  if (bloom)
    for (let i = 0; i < 5; i++) {
      const angle = (i * TAU) / 5 + leanAngle,
        point = [
          top[0] + Math.cos(angle) * width * 0.22, top[1] - height * 0.05, top[2] + Math.sin(angle) * width * 0.22
        ],
        colour = lit(vary(bloom, 0.15), [Math.cos(angle) * 0.4, 0.8, Math.sin(angle) * 0.4], sunlight, point[1], 1.05);
      stroke(
        0.7, point, raise(point, width * 0.09), raise(point, width * 0.2), width * 0.2, colour, times(colour, 1.1), 2,
        0.3, 0.2, 0.25
      );
    }
}

/* paint a plant without a crown on a trunk at (x, y, z), height high, with the hand of trees.js. Gives false where
   this file does not paint that kind (what grows under water) */
export function plant(brush, dice, x, y, z, height, specimen, sunlight, density) {
  if (W.under) return false;
  const frame = build(specimen.def);
  if (!frame) return false;
  R = dice;
  const kind = frame.kind,
    swayAmount =
      kind === 'palm'
        ? height * (frame.low ? 0.02 : 0.012)
        : kind === 'bamboo'
          ? height * 0.014
          : kind === 'cactus' || frame.cact
            ? 0
            : kind === 'column'
              ? height * 0.008
              : kind === 'wands'
                ? height * 0.014
                : height * 0.02;
  /* a shrub in leaf has its marks in flecks, as a tree's crown has: smaller sprays (not one of needles, nor a cactus)
   */
  hand(brush, dice, x, y, z, height, swayAmount, 0, kind === 'shrub' && !frame.needle && !frame.cact ? 0.2 : 0);
  if (kind === 'palm') palm(x, y, z, height, specimen, sunlight, density, frame);
  else if (kind === 'bamboo') bamboo(x, y, z, height, specimen, sunlight, density);
  else if (kind === 'cactus') cactus(x, y, z, height, specimen, sunlight, frame);
  else if (kind === 'column') column(x, y, z, height, specimen, sunlight, density, frame);
  else if (kind === 'wands') wands(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'pads') pads(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'cholla') cholla(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'barrel') barrel(x, y, z, height, specimen, sunlight);
  else bush(x, y, z, height, specimen, sunlight, density, frame);
  return true;
}
