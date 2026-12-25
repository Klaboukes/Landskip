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
import {W, lit, shady, SUN, SUNH, add, norm, faces, HEART, heightAt} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';
import {hand, stroke, wood, rooted, snowOn, lump, lighter} from './trees.js';
import {welwitschia, fingers} from './dryland.js';
import {ownPalm} from './treeferns.js';
import {datepalm, doum} from './oasispalms.js';
import {ownFynbos} from './fynbosbush.js';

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
  /* a caranda: a slender grey stem, and a small round head of stiff fans on it, the dead ones under the live */
  copernicia: {fan: 1, lean: 0.03, bow: 0.1, top: 0.92, fronds: 22, arch: 0.33, droop: 0.05, tw: 0.62, dead: 1},
  /* an acuri: long feathers that rise steeply from a short stout trunk set with stubs, and arch over */
  attalea: {lean: 0.04, bow: 0.1, top: 0.5, fronds: 16, arch: 0.95, droop: 0.55, tw: 1.7, dead: 1, boots: 1},
  /* the two palms of an oasis stand on a build of their own (oasispalms.js) */
  dactylifera: {own: datepalm, tw: 1.1}, thebaica: {own: doum, tw: 1},
  nypa: {low: 1, fronds: 9, arch: 0.55, droop: 0.5, len: 1.5},
  cordyline: {
    stems: 3, strap: 2.2, lean: 0.12, bow: 0.3, top: 0.68, fronds: 11, arch: 0.75, droop: 0.4, tw: 0.35, len: 1
  },
  /* a trunk with a skirt of dead leaves, and a tuft of stiff blades on every head */
  yucca: {
    stems: 2, strap: 1, lean: 0.22, bow: 0.3, top: 0.62, fronds: 18, arch: 0.8, droop: 0.05, tw: 0.5, skirt: 1, dead: 1, len: 0.8
  },
  /* the palms of the Amazon. An açaí: one stem as thin as a mast, a green sleeve, and a few long feathers whose leaflets
     hang like a comb; a buriti: a stout grey column under a round head of great fans, the old ones brown below; a jauari:
     dark stems in a clump, that lean out over the water, their feathers up like brushes */
  euterpe: {lean: 0.04, bow: 0.14, top: 0.86, fronds: 11, arch: 0.45, droop: 0.95, tw: 0.5, len: 1.25},
  mauritia: {fan: 1, lean: 0.015, bow: 0.05, top: 0.84, fronds: 19, arch: 0.5, droop: 0.22, tw: 1.35, dead: 1, len: 1.15},
  jauari: {stems: 3, lean: 0.12, bow: 0.3, top: 0.78, fronds: 12, arch: 0.75, droop: 0.4, tw: 0.62, dead: 1},
  /* a tree fern: a slim dark stem and a wide level wheel of fronds that arch over at their ends, a few dead ones under it */
  treefern: {lean: 0.05, bow: 0.3, top: 0.84, fronds: 13, arch: 0.62, droop: 0.62, tw: 0.75, dead: 1, len: 1},
  /* a nibong: many thin straight stems from one foot, each with a small head of hanging feathers */
  oncosperma: {stems: 6, lean: 0.09, bow: 0.25, top: 0.88, fronds: 11, arch: 0.42, droop: 0.95, tw: 0.42},
  /* a fishtail palm: a clump of short stems, the leaf in ragged fishtails */
  caryota: {stems: 4, lean: 0.12, bow: 0.35, top: 0.72, fronds: 9, arch: 0.7, droop: 0.7, tw: 0.5},
  /* the Bismarck palm: a stout smooth stem, and a round head of great stiff fans that hardly droop */
  bismarckia: {fan: 1, lean: 0.03, bow: 0.1, top: 0.86, fronds: 17, arch: 0.55, droop: 0.05, tw: 1.7, dead: 1,
    len: 1.1},
  /* a pachypodium: a swollen grey stem, thorny, that parts late into a few short arms, each with a tuft of narrow leaves */
  pachypodium: {
    fork: 2, at: [0.66, 0.76], strap: 1.5, lean: 0.05, bow: 0.1, top: 0.9, fronds: 20, arch: 0.75, droop: 0.12, tw: 2.7,
      len: 1.35
  },
  /* a cabbage palm: a round head of fans whose midribs bend down, a grey stem that keeps the crossed stubs of its leaves */
  sabal: {fan: 1, lean: 0.05, bow: 0.2, top: 0.86, fronds: 20, arch: 0.35, droop: 0.4, tw: 1.15, dead: 1, boots: 1},
  /* the palmettos: stiff fans on stalks that come straight out of the ground */
  palmetto: {low: 1, fan: 1, fronds: 12, arch: 0.8, droop: 0.1, len: 1},
  fern: {low: 1, fronds: 11, arch: 0.85, droop: 0.6, len: 1.1}
};
const PKIND = {
  Cocos: 'cocos', Roystonea: 'royal', Thrinax: 'thrinax', 'Phoenix theophrasti': 'phoenix', 'Phoenix reclinata': 'reclinata', 'Phoenix paludosa': 'paludosa',
  'Phoenix dactylifera': 'dactylifera', 'Hyphaene thebaica': 'thebaica',
  Phoenix: 'phoenix', Hyphaene: 'hyphaene', Washingtonia: 'washingtonia', Pandanus: 'pandanus', Nypa: 'nypa',
  Alsophila: 'treefern', Oncosperma: 'oncosperma', Caryota: 'caryota',
  Euterpe: 'euterpe', Mauritia: 'mauritia', Astrocaryum: 'jauari',
  Bismarckia: 'bismarckia', Pachypodium: 'pachypodium',
  Cordyline: 'cordyline', Acrostichum: 'fern', Yucca: 'yucca', Copernicia: 'copernicia', Sabal: 'sabal', 'Sabal minor': 'palmetto', Serenoa: 'palmetto', Attalea: 'attalea'
};

/* the cacti that stand as columns: w how thick a stem is (of h); arms: a saguaro's arms that leave the stem and turn
   up; trunk: where a short trunk branches (a cardon low, a candelabra tree high, into a crown of branches as wide as
   crown); stems: how many rise from one foot (an organ pipe), spread: how far apart; shaggy: grey bristles on the tips
   (a senita) */
const CACTUS = {
  saguaro: {w: 0.06, arms: 1}, cardon: {w: 0.07, trunk: 0.2, branch: 7}, organ: {w: 0.045, stems: 11, spread: 0.24},
  senita: {w: 0.04, stems: 13, spread: 0.2, shaggy: 1}, candelabra: {w: 0.04, trunk: 0.42, branch: 15, crown: 0.3},
  galapagos: {w: 0.058, trunk: 0.26, branch: 7, crown: 0.24},
  /* the cardón of the Andes: a stout column in a fleece of golden spines, and many arms that leave it low and climb beside it */
  pasacana: {w: 0.085, arms: 1, fleece: [0.62, 0.5, 0.27]}
};
const CKIND = {
  Jasminocereus: 'galapagos', Carnegiea: 'saguaro', Pachycereus: 'cardon', Stenocereus: 'organ', Lophocereus: 'senita', Euphorbia: 'candelabra',
  Leucostele: 'pasacana'
};

/* THE SHRUBS, by habit. lumps: how many masses of leaf, lump: how large one is (of the shrub's half-width), flat: how
   high (of its width), crown: how much larger the top one is; spread: wider than the kind's own w; stems: how many
   stems it stands on, arch: how far they bow over; rods: a broom's green rods; canes: leafy canes that bow over out of
   it; lift: its leaf stands clear of the ground on its stems; dabs, fine, lights: touches on a mass; droop: leaf that
   hangs; core: each mass is blocked in (not in an open shrub); leaf: how large its sprays of leaf are; shoots: how many
   shoots stand out of it and make its outline, long and wide: how long one is (of the height) and how broad (of its
   length), up: how steeply it stands; wands: how many leafy wands rise out of it, set with needles from foot to tip (a
   rosemary), as long and wide (of the height); heads: flowers in large heads (1 round, 2 flat); spikes: flowers on
   spikes over the leaf; stilts: a mangrove on its roots; open: no body, its stems show (a thorn, a creosote bush);
   cact: pads, cholla, barrel, fingers, the cacti that grow as shrubs */
const BBASE = {
  lumps: 4, lump: 0.62, flat: 0.8, crown: 1.15, spread: 1.15, stems: 3, arch: 0.1, rods: 0, dabs: 3, fine: 1, lights: 1,
  droop: 0, core: 1, heads: 0, spikes: 0, stilts: 0, open: 0, lift: 0.05, canes: 0, shoots: 0, wands: 0,
  long: 0.25, wide: 0.3, up: 0.6, leaf: 1, cact: ''
};
const BUSH = {
  dome: {}, egg: {lump: 0.7, flat: 0.95, spread: 0.95, lift: 0.08, leaf: 1.1},
  broad: {lumps: 5, lump: 0.56, flat: 0.66, crown: 1, spread: 1.4, lift: 0, fine: 0, leaf: 1.05},
  large: {lumps: 5, spread: 1.3, fine: 0, leaf: 1.7},
  thicket: {lumps: 5, lump: 0.52, spread: 1.25, stems: 5, lift: 0.1, dabs: 2, fine: 0, shoots: 6, long: 0.28, wide: 0.2},
  mound: {lump: 0.68, flat: 0.72, spread: 1.25, leaf: 0.85},
  spiny: {lump: 0.6, spread: 1.2, dabs: 2, fine: 0, leaf: 0.7, shoots: 12, long: 0.24, wide: 0.24, up: 0.45},
  wands: {
    lumps: 5, lump: 0.56, flat: 0.85, crown: 1.05, spread: 1.05, dabs: 0, fine: 0, lights: 0, leaf: 0.8, wands: 15,
    long: 0.24, wide: 0.065
  },
  sage: {
    lumps: 5, lump: 0.48, flat: 0.6, crown: 1, spread: 1.25, stems: 5, arch: 0.3, lift: 0.14, dabs: 1, fine: 0, leaf: 0.85,
    shoots: 12, long: 0.3, wide: 0.17, up: 0.7
  },
  heath: {lumps: 6, lump: 0.5, flat: 0.5, crown: 1.1, spread: 1.5, stems: 0, lift: 0, dabs: 2, leaf: 1.3},
  mat: {lumps: 6, lump: 0.54, flat: 0.4, crown: 1.1, spread: 1.7, stems: 0, lift: 0, dabs: 2, leaf: 1.6},
  vase: {lumps: 6, lump: 0.5, flat: 0.85, stems: 6, arch: 0.2, lift: 0.24},
  spray: {lumps: 4, lump: 0.58, flat: 0.7, canes: 7, arch: 0.75, droop: 0.25},
  thorn: {lumps: 6, lump: 0.46, flat: 0.42, stems: 7, arch: 0.35, open: 1},
  airy: {lumps: 6, lump: 0.4, flat: 0.7, spread: 1.3, stems: 8, arch: 0.25, open: 1, core: 0, fine: 0, leaf: 0.7},
  rods: {rods: 20, spread: 1.3, stems: 0},
  needle: {
    lumps: 5, lump: 0.58, flat: 0.85, stems: 4, arch: 0.25, dabs: 2, leaf: 0.8, shoots: 24, long: 0.24, wide: 0.16,
    up: 0.6
  },
  /* a dwarf pine: not a bush but a thicket that lies down, its boughs along the ground and only their ends turned up */
  creeping: {
    lumps: 8, lump: 0.42, flat: 0.62, crown: 0.95, spread: 1.75, stems: 5, arch: 0.6, lift: 0, dabs: 2, fine: 0, leaf: 0.8, shoots: 38,
    long: 0.32, wide: 0.13, up: 0.75
  },
  drape: {lumps: 5, lump: 0.62, flat: 0.9, droop: 0.55, spread: 1.25, lift: 0},
  stilts: {lumps: 5, lump: 0.6, flat: 0.75, stilts: 1, stems: 0, lift: 0},
  elder: {lumps: 6, lump: 0.5, flat: 0.8, stems: 5, arch: 0.3, lift: 0.12, heads: 2},
  heads: {lump: 0.64, flat: 0.8, heads: 1, leaf: 1.3}, spikes: {lumps: 5, lump: 0.56, flat: 0.7, dabs: 2, fine: 0, spikes: 3},
  /* a great old hummock of spinifex: one low cushion bristling with needles */
  hummock: {
    lumps: 7, lump: 0.48, flat: 0.62, crown: 1.05, spread: 1.1, stems: 0, lift: 0, dabs: 2, fine: 1, leaf: 0.38, shoots: 44,
    long: 0.42, wide: 0.05, up: 0.55
  },
  yareta: {cact: 'yareta', stems: 0, lift: 0},
  fingers: {cact: 'fingers'}, pads: {cact: 'pads'}, cholla: {cact: 'cholla'}, barrel: {cact: 'barrel'}
};
const BKIND = {
  Juniperus: 'needle', Pinus: 'needle', Ulex: 'spiny', Betula: 'heath', 'Salix arctica': 'mat', Salix: 'vase',
  Vachellia: 'thorn', Senegalia: 'thorn', Rhizophora: 'stilts', Ceriops: 'stilts', Hibiscus: 'large',
  Bougainvillea: 'spray', Spartium: 'rods', Cytisus: 'rods', Nerium: 'vase', Larrea: 'airy', Encelia: 'mound',
  'Euphorbia stenoclada': 'rods', 'Euphorbia milii': 'thorn', Uncarina: 'vase', Kalanchoe: 'large',
  Rhododendron: 'dome', 'Rhododendron tomentosum': 'heath', 'Rhododendron lapponicum': 'heath',
  'Rhododendron ferrugineum': 'heath', Camellia: 'egg', Artemisia: 'sage', Prunus: 'thicket', Rosa: 'spray',
  Sambucus: 'elder', Salvadora: 'drape', Calotropis: 'vase', Scaevola: 'drape', Gardenia: 'egg', Myrtus: 'dome',
  Cistus: 'mound', Pistacia: 'broad', Salvia: 'wands', Euphorbia: 'mound', Simmondsia: 'thicket',
  Brachycereus: 'fingers', Cylindropuntia: 'cholla', Opuntia: 'pads', Ferocactus: 'barrel', Justicia: 'airy', Calliandra: 'thorn',
  Empetrum: 'mat', Cassiope: 'heath', Arctous: 'mat', Vaccinium: 'heath', Hydrangea: 'heads', Kerria: 'spray',
  Nandina: 'vase', Lespedeza: 'spray', Enkianthus: 'vase', Shepherdia: 'vase', Ericameria: 'wands', Elaeagnus: 'vase',
  Rhus: 'vase', Alnus: 'vase', Acanthus: 'spikes', Plumeria: 'vase', Chrysobalanus: 'drape', Heteromeles: 'egg',
  Ceanothus: 'broad', Baccharis: 'mound', Arctostaphylos: 'vase', Diplacus: 'thicket', Leptosyne: 'elder',
  Eriogonum: 'mound', Lupinus: 'spikes', Chamaedaphne: 'heath', Corylus: 'vase', Pemphis: 'broad', Vitex: 'drape', Sophora: 'vase',
  'Pinus pumila': 'creeping', Sorbus: 'elder', Spiraea: 'spray', Caragana: 'thicket', Lonicera: 'thicket',
  Mulinum: 'mound', Anarthrophyllum: 'mound', Berberis: 'thorn', Mulguraea: 'needle', Chiliotrichum: 'mound', Gaultheria: 'mound',
  Azorella: 'yareta', Parastrephia: 'needle', 'Baccharis tola': 'thicket', Adesmia: 'spiny', Chuquiraga: 'needle',
  Triodia: 'hummock', Senna: 'airy', Eremophila: 'thicket', Acacia: 'vase', Maireana: 'dome', Ptilotus: 'mound',
  Suriana: 'egg', Heliotropium: 'mound', Lantana: 'thicket', Ambrosia: 'sage', Aegiceras: 'egg', Volkameria: 'drape',
  Ipomoea: 'vase', Combretum: 'spray', Byrsonima: 'vase', 'Senna alata': 'spikes',
  Acanthosicyos: 'spiny', Tetraena: 'mound', Rhigozum: 'thorn', Arthraerua: 'wands', Tamarix: 'wands',
    Parkinsonia: 'airy', Cordia: 'thicket', Cryptocarpus: 'drape', Gossypium: 'vase', Miconia: 'egg', Nolana: 'mound',
      Psidium: 'egg',
  /* the Cape (fynbos.js); its proteas and pincushions have a painter of their own (fynbosbush.js) */
  Erica: 'wands', Osteospermum: 'mound', 'Euphorbia mauritanica': 'rods', Thamnochortus: 'rods', Elegia: 'rods',
  Discaria: 'thorn', Leptospermum: 'vase', Veronica: 'egg', Podocarpus: 'mat', Coprosma: 'thicket'
};

const frames = new Map();
/* the frame of a kind, or null where this file does not paint it */
export function build(def) {
  let frame = frames.get(def);
  if (frame !== undefined) return frame;
  const genus = def.latin.split(' ')[0],
    form = def.form;
  if ((form === 'palm' || form === 'shrub') && ownPalm(def)) frame = {kind: 'own', own: ownPalm(def)};
  else if ((form === 'palm' || form === 'shrub') && ownFynbos(def)) frame = {kind: 'own', own: ownFynbos(def)};
  else if (form === 'palm' || (form === 'shrub' && PKIND[genus] && genus !== 'Pachypodium'))
    frame = {...PBASE, ...PALM[PKIND[def.latin] || PKIND[genus] || 'cocos'], kind: 'palm'};
  else if (genus === 'Welwitschia') frame = {kind: 'welwitschia'};
  else if (form === 'bamboo') frame = {kind: 'bamboo'};
  else if (form === 'cactus') frame = {...CACTUS[CKIND[genus] || 'saguaro'], kind: 'cactus'};
  else if (form === 'column')
    frame = {kind: 'column', sort: genus === 'Fouquieria' ? 'boojum' : genus === 'Juniperus' ? 'juniper' : 'cypress'};
  else if (form === 'wands' && !def.twigs) frame = {kind: 'wands', arms: def.arms};
  else if (def.latin === 'Pachypodium rosulatum') frame = {...BBASE, kind: 'caudex'};
  else if (form === 'shrub') {
    const habit = BKIND[def.latin] || BKIND[genus] || 'dome';
    frame = {...BBASE, ...BUSH[habit], kind: 'shrub', habit: habit};
    if (def.airy && !frame.open) Object.assign(frame, BUSH.airy);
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
        const fork = toward(base, top, frame.at ? between(...frame.at) : between(0.42, 0.56));
        wood(0, base, toward(base, fork, 0.5), fork, width, def.trunk, sunlight, null, 0);
        const forkCount = frame.fork + 1 + (R() < 0.4 ? 1 : 0),
          forkAngle = R() * TAU;
        /* a stem as thick as a barrel is round at its top, or its arms would stand loose on it */
        if (frame.at) {
          const barkColour = lit(def.trunk, [0, 0.4, 0], sunlight * 0.9, fork[1]);
          stroke(0, raise(fork, -width * 1.6), fork, raise(fork, width * 0.9), width * 1.05, barkColour,
            times(barkColour, 1.1), 2, 0.15);
        }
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
        wood(
          0, frame.skirt ? base : rooted(base, top), middle, top, width, def.trunk, sunlight, null, frame.skirt ? 0 : 1
        );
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
  /* a pachypodium is bare in the dry season */
  for (const head of leaf ? heads : [])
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
      /* near by a fan has nine segments that lie over each other toward the stalk, further off five and those broader
         (with five near by a leaf was a hand; with a round mark for its palm, a paddle) */
      const segments = 9,
        litColour = lit(
          lighter(leaf, def.silver), norm([dx * 0.5 + SUNH[0] * 0.4, 0.8, dz * 0.5 + SUNH[2] * 0.4]), sunlight * dim,
            fanBase[1],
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
          segmentLength = fanLength * between(0.88, 1.08),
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
          k === 4 ? 0.5 : k === 2 || k === 6 ? 1 : k % 2 ? 3 : 2, fanBase, segmentMiddle, segmentEnd,
          segmentLength * (k % 2 ? 0.17 : 0.21), k % 4 ? c1 : litColour, k % 4 ? c2 : times(litColour, 1.06), 1, 0.45,
          0.35
        );
        /* a thread that hangs from the tip of a segment (a Washingtonia's), near by. They hung beside the crown, each
           as broad as a leaf */
        if (frame.skirt && k % 2)
          stroke(
            3, segmentEnd, raise(segmentEnd, -fanLength * 0.1), raise(segmentEnd, -fanLength * 0.24), 0.025,
            times(c1, 0.9), c1, 1, 0.5, 0.3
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

/* how large a tuft of its narrow leaves is, in metres */
const BAMBOO_LEAF = 0.17;
/* BAMBOO: the edge of a grove: culms of every height that lean a little apart, bare below, and whose tops arch over
   under their leaf as plumes do. The leaf of the upper half is one soft mass: tufts in flecks along each culm that
   run into those of the next, all of one tone, and over them many small sprays, with the light through them (as round
   masses a clump of bamboo read as broccoli on sticks, as large pointed ones as the hands of a palm) */
function bamboo(x, y, z, height, specimen, sunlight, density) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    culmCount = 12 + Math.floor(R() * 3),
    clumpRadius = height * 0.13,
    startAngle = R() * TAU,
    shadedSun = sunlight * (1 - 0.3 * density),
    crownLeaf = vary(leaf, 0.1);
  for (let i = 0; i < culmCount; i++) {
    const angle = startAngle + i * 2.4 + between(-0.3, 0.3),
      share = Math.sqrt((i + 0.5) / culmCount),
      offset = clumpRadius * share,
      culmHeight = height * between(0.62, 1.04) * (1 - 0.1 * share),
      lean = angle + between(-1.3, 1.3),
      dx = Math.cos(lean),
      dz = Math.sin(lean),
      leanLength = culmHeight * (share * 0.06 + between(0.01, 0.05)),
      base = [x + Math.cos(angle) * offset, y - 0.2, z + Math.sin(angle) * offset],
      /* where the culm begins to bow under its leaf */
      bend = [base[0] + dx * leanLength, y + culmHeight * 0.74, base[2] + dz * leanLength],
      middle = [base[0] + dx * leanLength * 0.3, y + culmHeight * 0.37, base[2] + dz * leanLength * 0.3],
      nod = culmHeight * between(0.1, 0.2),
      tip = [bend[0] + dx * nod, y + culmHeight * between(0.89, 0.97), bend[2] + dz * nod],
      archMiddle = [bend[0] + dx * nod * 0.36, y + culmHeight * 0.915, bend[2] + dz * nod * 0.36],
      culmWidth = 0.07 + culmHeight * 0.0085,
      /* a young culm is a fresh green, an old one yellower */
      culmColour = lit(
        mix3(def.trunk, [0.15, 0.27, 0.11], between(0.15, 0.85)),
        norm([dx * 0.4 + SUNH[0] * 0.5, 0.25, dz * 0.4 + SUNH[2] * 0.5]), shadedSun, middle[1], between(0.62, 0.95)
      );
    stroke(i % 5 ? 1 : 0, base, middle, bend, culmWidth, culmColour, times(culmColour, 1.2), 0, 0.12);
    stroke(1, toward(middle, bend, 0.9), archMiddle, tip, culmWidth * 0.75, culmColour, times(culmColour, 1.2), 1, 0.3);
    /* the nodes of every other one, near by: a pale ring, the dark of the joint under it */
    for (let k = 0; k < (i % 2 ? 2 : 0); k++) {
      const node = along(base, middle, bend, between(0.12, 0.28) + k * 0.3),
        nodeColour = times(culmColour, 1.45);
      stroke(
        3, raise(node, culmWidth * 0.45), node, raise(node, -culmWidth * 0.45), culmWidth * 1.25, nodeColour,
        times(culmColour, 0.7), 0, 0.1
      );
    }
    const plumeAt = t => (t < 0.4 ? along(base, middle, bend, 0.6 + t) : along(bend, archMiddle, tip, (t - 0.4) / 0.6));
    /* the light on the leaf is that on the crown as a whole, so that the leaf of all culms runs into one mass; tuft by
       tuft in a light of its own each stood out as one large leaf */
    const crownLight = (point, own) => norm([
        (point[0] - x) / height + SUNH[0] * 0.25 + dx * own, 0.55, (point[2] - z) / height + SUNH[2] * 0.25 + dz * own
      ]),
      /* the body of the plume: two tufts up along the culm, in the shade of the sprays that lie over them. The larger
         one stays far off, high, halfway and low by turns and drawn in toward the middle of the grove; it bows out and
         hangs, as the plume does (upright and round, they were balls on sticks): together they are the crown there */
      turn = i % 3,
      tuftPlaces = [[0.78, 0.52, 0.28][turn], [0.3, 0.9, 0.66][turn]];
    for (let k = 0; k < 2; k++) {
      const t = tuftPlaces[k] + between(-0.06, 0.06),
        heart = plumeAt(t),
        side = (k ? lean : angle) + between(-1.2, 1.2),
        size = height * (k ? between(0.1, 0.12) : between(0.14, 0.165)),
        inward = k ? 0 : 0.15,
        reach = size * (k ? 0.35 : 0.6),
        centre = [lerp(heart[0], x, inward), heart[1] - size * 0.1, lerp(heart[2], z, inward)],
        sideX = Math.cos(side) * reach,
        sideZ = Math.sin(side) * reach,
        colour = lit(
          shady(crownLeaf, 0.05), crownLight(centre, 0), shadedSun * lerp(0.62, 0.95, t), centre[1], lerp(0.88, 0.96, t)
        );
      stroke(
        k ? 1 : 0.5, [centre[0] - sideX, centre[1] + size * (k ? 0.62 : 0.55), centre[2] - sideZ],
        [centre[0] + sideX * 0.3, centre[1] + size * (k ? 0 : 0.2), centre[2] + sideZ * 0.3],
        [centre[0] + sideX, centre[1] - size * (k ? 0.68 : 0.95), centre[2] + sideZ], size, times(colour, 0.86),
        times(colour, 1.16), leafage(2, size, BAMBOO_LEAF), k ? 0.15 : 0.65, 0.45
      );
    }
    /* sprays of a few narrow leaves, which leave the culm to either side and hang, layer over layer */
    const sprayCount = 17;
    for (let k = 0; k < sprayCount; k++) {
      const t = 1 - Math.pow(1 - (k + between(0.1, 0.9)) / sprayCount, 1.15),
        from = plumeAt(t),
        side = lean + (k % 2 ? 1 : -1) * between(0.3, 2.2),
        sideX = Math.cos(side),
        sideZ = Math.sin(side),
        length = height * between(0.08, 0.115),
        reach = length * between(0.45, 0.9),
        /* some leave the culm, some a twig further out */
        apart = k % 3 ? 0 : reach * between(0.4, 0.9),
        point = [from[0] + sideX * apart, from[1] + length * 0.12, from[2] + sideZ * apart],
        colour = lit(
          vary(k % 3 ? crownLeaf : lighter(crownLeaf), 0.12), crownLight(point, 0.1),
          shadedSun * lerp(0.7, 1, t), point[1], between(0.88, 1.12)
        );
      stroke(
        k % 5 === 3 ? 2 : 1, point,
        [point[0] + sideX * reach * 0.55, point[1] - length * 0.12, point[2] + sideZ * reach * 0.55],
        [point[0] + sideX * reach, point[1] - length * between(0.75, 1), point[2] + sideZ * reach],
        length * between(0.26, 0.36), times(colour, 0.92), vary(times(colour, 1.18), 0.12), 2, 1.12, 0.5
      );
    }
    if (W.snow && i % 2) snowOn(raise(archMiddle, height * 0.015), height * 0.026, height * 0.015, sunlight);
  }
}

/* a stem of a cactus from its rounded tip, down through middle, into foot (in the ground or in the stem it grows
   from): its body, the side in the shade, the side the sun is on, and near by the ribs that run down it. The flat
   brush is round where it starts and runs dry where it ends */
function pillar(tip, middle, foot, width, colour, sunlight, rank, ribs = 2) {
  const dark = lit(colour, [-SUNH[0] * 0.7, 0.15, -SUNH[2] * 0.7], sunlight, middle[1], 0.92),
    light = lit(times(colour, 1.18), [SUNH[0] * 0.9, 0.35, SUNH[2] * 0.9], sunlight, middle[1], 1.04),
    offset = [SUNH[0] * width * 0.2, 0, SUNH[2] * width * 0.2],
    halfway = mix3(dark, light, 0.4),
    away = times(offset, -1.3);
  /* its body is of the tone between: dark all through, it stood round the light side as a line of ink */
  stroke(rank, tip, middle, foot, width, halfway, times(halfway, 1.08), 0, 0.2);
  stroke(
    rank < 0.4 ? 0.9 : rank, add(raise(tip, -width * 0.2), away), add(middle, away), add(foot, away), width * 0.46, dark,
    mix3(dark, halfway, 0.3), 0, 0.45
  );
  stroke(
    rank < 0.4 ? 1 : rank, add(raise(tip, -width * 0.15), offset), add(middle, offset), add(foot, offset), width * 0.45,
    light, mix3(light, dark, 0.2), 0, 0.35
  );
  const sideX = -SUNH[2] * width,
    sideZ = SUNH[0] * width,
    ribColour = times(mix3(dark, light, 0.25), 0.82);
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
  const fleeced = (tip, middle, foot, wide, rank) => {
    if (!frame.fleece) return;
    /* its spines are so many that its edges are gold, most where the light comes through them */
    const gold = lit(frame.fleece, [SUNH[0] * 0.8, 0.5, SUNH[2] * 0.8], sunlight, middle[1], 1.05),
      dim = lit(times(frame.fleece, 0.7), [-SUNH[0] * 0.6, 0.4, -SUNH[2] * 0.6], sunlight, middle[1], 0.95);
    for (const side of [-1, 1]) {
      const shift = [SUNH[0] * wide * 0.36 * side, 0, SUNH[2] * wide * 0.36 * side],
        tone = side > 0 ? gold : dim;
      stroke(rank, add(raise(tip, wide * 0.1), times(shift, 0.6)), add(middle, shift), add(foot, shift), wide * 0.36, tone, times(tone, 1.15), 0, 0.72);
    }
    stroke(rank, raise(tip, wide * 0.28), tip, raise(tip, -wide * 0.7), wide * 0.95, gold, times(gold, 1.12), 2, 0.55);
  };
  pillar([x, y + height, z], [x, y + height * 0.5, z], [x, y - 0.3, z], width, colour, sunlight, 0, 2);
  fleeced([x, y + height, z], [x, y + height * 0.5, z], [x, y - 0.3, z], width, 1);
  const armCount = frame.fleece
    ? height > 4 ? Math.floor(1 + R() * (height > 6 ? 6 : 3)) : 0
    : height > 5.5 ? Math.floor(R() * (height > 8 ? 5 : 3.2)) : 0;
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
    fleeced(tip, elbow(tip, corner, foot), foot, width * 0.78, 1.5);
  }
}

/* how large a spray of its leaf is, in metres */
const columnSpray = (frame, height) => (frame.sort === 'juniper' ? 0.05 + height * 0.015 : 0.05 + height * 0.01);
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
  /* the body: one dark flame, broad at its foot and pointed at the top, and the side the sun is on; both in flecks, so
     that its edge is one of leaf (as a clean mark it was a blade standing in the ground) */
  const isJuniper = frame.sort === 'juniper',
    spray = columnSpray(frame, height),
    dark = faces(
      lit(leaf, [-SUNH[0] * 0.8, 0.3, -SUNH[2] * 0.8], shadedSun * 0.6, y + height * 0.5, 0.9), HEART, shadedSun * 0.6
    ),
    light = lit(leaf, [SUNH[0] * 0.8, 0.45, SUNH[2] * 0.8], shadedSun, y + height * 0.6, 1.02),
    sunOffset = [SUNH[0] * r * 0.45, 0, SUNH[2] * r * 0.45];
  stroke(
    0, [x, y + height * 0.03, z], [x + leanX * 0.4, y + height * 0.5, z + leanZ * 0.4],
    [x + leanX, y + height * 1.01, z + leanZ], r * 2, vary(dark, 0.12), vary(times(dark, 1.25), 0.15),
    leafage(1, r * 2, spray), 0.25
  );
  stroke(
    0.5, add([x, y + height * 0.08, z], sunOffset),
    add([x + leanX * 0.4, y + height * 0.46, z + leanZ * 0.4], times(sunOffset, 0.9)),
    add([x + leanX, y + height * 0.9, z + leanZ], times(sunOffset, 0.3)), r * 1.1,
    times(light, 0.9), times(light, 1.15),
    leafage(1, r * 1.1, spray), 0.45, 0.2
  );
  /* how far out its skin is at t of its height: fullest at a quarter, a long taper to the tip */
  const skin = t => r * Math.max(0.1, t < 0.25 ? 0.75 + t : 1 - 1.07 * Math.max(0, t - 0.25) ** 1.4);
  /* a juniper's masses of leaf, which part its outline */
  for (let k = 0; k < (isJuniper ? 5 : 0); k++) {
    const massT = (k + between(0.2, 0.8)) / 5.6,
      angle = startAngle + k * 2.3,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      massRadius = skin(massT);
    lump(
      [
        x + leanX * massT + dx * massRadius * 0.6, y + height * lerp(0.1, 0.92, massT),
        z + leanZ * massT + dz * massRadius * 0.6
      ],
      massRadius * 0.55, height * 0.075, norm([dx, 0.35, dz]), vary(leaf, 0.12), shadedSun,
      {core: 1, dabs: 2, lights: 1, droop: 0, fine: 0}, null, false
    );
  }
  /* then up it all round, fine upright flames: its grain and its broken edge, lighter where they face the sun */
  const flames = isJuniper ? 16 : 18;
  for (let k = 0; k < flames; k++) {
    const flameT = (k + between(0.1, 0.9)) / flames,
      flameY = y + height * lerp(0.07, 0.93, flameT),
      reach = skin(flameT) * between(0.7, 0.92),
      angle = startAngle + k * 2.4,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      sunSide = dx * SUNH[0] + dz * SUNH[2],
      length = height * between(0.07, 0.11) * (isJuniper ? 0.8 : 1),
      outReach = r * (isJuniper ? 0.2 : 0.02),
      point = [x + leanX * flameT + dx * reach, flameY, z + leanZ * flameT + dz * reach],
      colour = lit(
        vary(sunSide > 0.2 ? lighter(leaf) : leaf, 0.12), norm([dx, 0.35, dz]), shadedSun * (0.75 + 0.25 * flameT),
        flameY, sunSide > 0.2 ? between(1, 1.2) : between(0.85, 1.05)
      );
    stroke(
      k % 3 ? 1 : 2, raise(point, -length * 0.5), [point[0] + dx * r * 0.08, flameY, point[2] + dz * r * 0.08],
      [point[0] + dx * outReach, flameY + length * 0.6, point[2] + dz * outReach],
      0.05 + skin(flameT) * 0.34, times(colour, 0.92), vary(times(colour, 1.15), 0.12), 1, 0.55, 0.2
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

/* THE WANDS OF THE SPINY FOREST of Madagascar, set all along with thorns and small leaves, so that each is a furred rod.
   octopus: a short trunk that parts close to the ground into a sheaf of thick arms, which rise and all lean one way, to
   the south, whatever tree they belong to. furred: tall and thin, a few rods that leave a straight stem low down and
   go up nearly upright, each to a height of its own */
const SOUTH = [0.12, 0.99];
function arms(x, y, z, height, specimen, sunlight, frame) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    octopus = frame.arms === 'octopus',
    count = octopus ? 9 + Math.floor(R() * 5) : 4 + Math.floor(R() * 4),
    turn = R() * TAU,
    thick = octopus ? 0.1 + height * 0.021 : 0.07 + height * 0.0105,
    parts = height * (octopus ? 0.09 : between(0.1, 0.26)),
    foot = [x, y - 0.2, z],
    knee = [x + between(-0.03, 0.03) * height, y + parts, z + between(-0.03, 0.03) * height];
  wood(0, foot, toward(foot, knee, 0.5), knee, thick * (octopus ? 2.6 : 1.9), def.trunk, sunlight, null, 0);
  for (let i = 0; i < count; i++) {
    const angle = turn + i * 2.4 + between(-0.3, 0.3),
      share = Math.sqrt((i + 0.4) / count),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      tall = height * between(0.66, 1.02) * (1 - 0.16 * share),
      spread = height * def.w * (octopus ? 0.62 : 0.5) * share,
      lean = octopus ? tall * between(0.2, 0.34) : 0,
      end = [x + dx * spread + SOUTH[0] * lean, y + tall, z + dz * spread + SOUTH[1] * lean],
      /* it leaves the trunk outward, goes up, and its last third bends over with the others */
      middle = [
        x + dx * spread * (octopus ? 0.95 : 0.8) + SOUTH[0] * lean * 0.16, y + parts + (tall - parts) * 0.46,
        z + dz * spread * (octopus ? 0.95 : 0.8) + SOUTH[1] * lean * 0.16
      ],
      side = norm([dx * 0.4 + SUNH[0] * 0.7, 0.3, dz * 0.4 + SUNH[2] * 0.7]),
      bark = lit(def.trunk, [dx * 0.4 - SUNH[0] * 0.3, 0.3, dz * 0.4 - SUNH[2] * 0.3], sunlight, middle[1],
        between(0.88, 1.1)),
      fur = lit(vary(leaf, 0.12), side, sunlight, middle[1], between(0.92, 1.08)),
      rod = (rank, offset, width, c1, c2, shape, dry, translucent = 0) => {
        const shift = [SUNH[0] * offset * thick, 0, SUNH[2] * offset * thick];
        stroke(rank, add(knee, shift), add(middle, shift), add(end, times(shift, 0.6)), width * thick, c1, c2, shape,
          dry, translucent);
      };
    rod(i < 5 ? 0 : 0.5, 0, 1.25, bark, times(bark, 1.1), 1, 0.25);
    /* the leaf stands off it all along in small tufts, thickest toward the tip; the side the sun is on is paler */
    rod(i < 5 ? 0.5 : 1, 0.1, octopus ? 1.35 : 1.7, fur, times(fur, 1.12), leafage(1, thick * 1.7, 0.1), 0.55, 0.2);
    /* fur is lit already: lighter() would add a constant to it, which shines at night */
    rod(1, 0.36, 0.55, times(fur, 1.12), times(fur, 1.23), 1, 0.6, 0.2);
    /* near by the thorns and the leaf break its edge */
    for (let k = 0; k < 7; k++) {
      const at = along(knee, middle, end, between(0.12, 0.97)),
        way = R() * TAU,
        out = thick * between(0.9, 1.5),
        tip = [at[0] + Math.cos(way) * out, at[1] + out * between(0.2, 0.8), at[2] + Math.sin(way) * out],
        colour = k % 3 ? fur : times(bark, 1.12);
      stroke(3, at, toward(at, tip, 0.5), tip, thick * (k % 3 ? 0.42 : 0.12), colour, times(colour, 1.12),
        k % 3 ? 2 : 1, 0.3, 0.2);
    }
  }
}
/* AN ELEPHANT'S FOOT: a swollen grey body like a stone, out of whose top grow short thick arms, each with a rosette of
   leaves and, in the dry season, yellow flowers on a stalk */
function caudex(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    bloom = oneOf(specimen.bloom),
    wide = height * between(0.62, 0.85),
    high = height * between(0.36, 0.46),
    turn = R() * TAU,
    dark = lit(def.trunk, [-SUNH[0], 0.2, -SUNH[2]], sunlight, y + high * 0.5, 0.95),
    pale = lit(times(def.trunk, 1.25), norm([SUNH[0], 0.6, SUNH[2]]), sunlight, y + high * 0.5, 1),
    shift = [SUNH[0] * wide * 0.17, 0, SUNH[2] * wide * 0.17];
  stroke(0, [x, y - high * 0.6, z], [x, y + high * 0.35, z], [x, y + high * 1.25, z], wide * 1.1, dark, times(dark,
    1.1), 2, 0.2);
  stroke(0.5, add([x, y - high * 0.4, z], shift), add([x, y + high * 0.4, z], shift), add([x, y + high * 1.12, z],
    shift),
    wide * 0.6, pale, times(pale, 1.06), 2, 0.4);
  const count = 7 + Math.floor(R() * 4);
  for (let i = 0; i < count; i++) {
    const angle = turn + i * 2.4,
      share = Math.sqrt((i + 0.3) / count),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      start = [x + dx * wide * 0.3 * share, y + high * (1 - 0.3 * share), z + dz * wide * 0.3 * share],
      end = [x + dx * wide * 0.72 * share, y + height * between(0.6, 0.78) * (1 - 0.2 * share),
        z + dz * wide * 0.72 * share],
      arm = lit(def.trunk, norm([dx * 0.5 + SUNH[0] * 0.3, 0.5, dz * 0.5 + SUNH[2] * 0.3]), sunlight, end[1]);
    stroke(i < 4 ? 0.5 : 1, start, elbow(start, [end[0], start[1] + (end[1] - start[1]) * 0.3, end[2]], end), end,
      height * 0.11, arm,
      times(arm, 1.1), 1, 0.3);
    for (let k = 0; k < 5; k++) {
      const way = angle + (k * TAU) / 5,
        out = height * between(0.1, 0.15),
        tip = [end[0] + Math.cos(way) * out, end[1] + out * 0.45, end[2] + Math.sin(way) * out],
        green = lit(vary(leaf, 0.12), norm([Math.cos(way) * 0.5, 0.8, Math.sin(way) * 0.5]), sunlight, end[1],
          between(0.92, 1.1));
      stroke(k < 2 ? 1 : 2, end, raise(toward(end, tip, 0.5), out * 0.15), tip, out * 0.42, green, times(green, 1.15),
        2, 0.3, 0.3);
    }
    if (bloom && R() < 0.75) {
      const top = [end[0], end[1] + height * between(0.14, 0.24), end[2]];
      stroke(2, end, toward(end, top, 0.5), top, height * 0.018, arm, arm, 1, 0.2);
      for (let k = 0; k < 4; k++) {
        const way = turn + k * 1.6 + i,
          tip = [top[0] + Math.cos(way) * height * 0.07, top[1] + height * between(0, 0.05),
            top[2] + Math.sin(way) * height * 0.07],
          yellow = lit(vary(bloom, 0.08), norm([Math.cos(way) * 0.4, 0.9, Math.sin(way) * 0.4]), sunlight, top[1],
            1.04);
        stroke(0.7, top, toward(top, tip, 0.5), tip, height * 0.06, yellow, times(yellow, 1.08), 2, 0.2, 0.3);
      }
    }
  }
}

/* how large a spray of its leaves is, in metres: the flecks of its marks. It goes with the height, or a knee-high shrub
   would be of leaves as large as its head */
const sprayOf = (frame, height) => (0.045 + height * 0.028) * frame.leaf;
/* the twigs of a bare shrub's mass, as thin as its own stems ask (a tree's, twigs in trees.js, stood on a shrub as the
   blades of an agave): from the end of the stem up and out, each with a finer one that leaves it halfway */
function brushwood(mass, stemWidth, bark, sunlight) {
  const start = raise(mass.c, -mass.ry * 0.5),
    turn = R() * TAU;
  for (let i = 0; i < 4; i++) {
    const angle = turn + i * 2.4,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      reach = mass.rc * between(0.5, 1),
      end = [mass.c[0] + dx * reach, mass.c[1] + mass.ry * between(0.4, 1), mass.c[2] + dz * reach],
      middle = [
        lerp(start[0], end[0], 0.6) + between(-0.1, 0.1) * reach, lerp(start[1], end[1], 0.45),
        lerp(start[2], end[2], 0.6) + between(-0.1, 0.1) * reach
      ],
      colour = lit(times(bark, 1.3), norm([dx * 0.5, 0.6, dz * 0.5]), sunlight, end[1], between(0.85, 1.15));
    stroke(1, start, middle, end, stemWidth * 0.75, colour, times(colour, 1.3), 1, 0.45);
    const side = angle + (i % 2 ? 0.9 : -0.9),
      fork = along(start, middle, end, between(0.35, 0.55)),
      forkEnd = [
        fork[0] + Math.cos(side) * reach * 0.55, fork[1] + mass.ry * between(0.5, 0.9),
        fork[2] + Math.sin(side) * reach * 0.55
      ];
    stroke(
      i % 2 ? 1 : 2, fork, raise(toward(fork, forkEnd, 0.55), -mass.ry * 0.08), forkEnd, stemWidth * 0.5, colour,
      times(colour, 1.3), 1, 0.5
    );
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
    shadedSun = sunlight * (1 - 0.3 * density),
    spray = sprayOf(frame, height);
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
  /* under its wands the masses are only the dark heart they rise from */
  if (frame.wands) shrubHeight *= 0.86;
  /* the masses: one on top, a ring of them that sit on the ground round it, and between the two, in a taller one, a few
     more; they overlap, so that the shrub is one body standing on the ground */
  const massCount = frame.lumps + (R() < 0.5 ? 1 : 0),
    isOpen = frame.open,
    lowCount = isOpen ? massCount - 1 : Math.max(1, Math.round((massCount - 1) * 0.65)),
    masses = [];
  for (let i = 0; i < massCount; i++) {
    const low = i > 0 && i <= lowCount,
      angle = low ? startAngle + (i * TAU) / lowCount + between(-0.35, 0.35) : startAngle + i * 2.4,
      halfWidth = shrubRadius * frame.lump * between(0.85, 1.15) * (i || isOpen ? 1 : frame.crown),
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
  /* stems: an open shrub shows them, and so does any in winter; another stands on a few, seen at its foot. They are
     crooked, and part once on their way (straight ones from one point were the spokes of a wheel) */
  const stemsShow = bare || isOpen || frame.lift > 0.1,
    stemCount = bare || isOpen ? Math.max(frame.stems, massCount) : frame.stems,
    stemWidth = 0.02 + height * (isOpen ? 0.012 : 0.015);
  for (let j = 0; j < stemCount; j++) {
    const mass = masses[(j + (stemsShow ? 0 : 1)) % massCount],
      stemAngle = mass.a + (j >= massCount ? between(-0.6, 0.6) : 0),
      footReach = shrubRadius * between(0.06, stemsShow ? 0.16 : 0.4),
      crook = shrubRadius * 0.12,
      base = [x + Math.cos(stemAngle) * footReach, y - 0.1, z + Math.sin(stemAngle) * footReach],
      end = raise(mass.c, -mass.ry * 0.1);
    const middle = [
      lerp(base[0], end[0], 0.5 - 0.2 * frame.arch) + between(-crook, crook),
      lerp(base[1], end[1], 0.5 + 0.25 * frame.arch),
      lerp(base[2], end[2], 0.5 - 0.2 * frame.arch) + between(-crook, crook)
    ];
    const barkColour = lit(
      times(def.trunk, 1.25), [Math.cos(stemAngle) * 0.5, 0.45, Math.sin(stemAngle) * 0.5], shadedSun * 0.8, middle[1],
      between(0.85, 1.15)
    );
    stroke(
      stemsShow ? (j < 2 ? 0 : 1) : 1, base, middle, end, stemWidth * between(0.8, 1.2), barkColour,
      times(barkColour, 1.35), 1, 0.35
    );
    if (isOpen) {
      const side = stemAngle + (j % 2 ? 1 : -1) * between(0.5, 1),
        sideReach = mass.rc * between(0.7, 1),
        fork = along(base, middle, end, between(0.4, 0.6)),
        twigEnd = [
          end[0] + Math.cos(side) * sideReach, lerp(fork[1], end[1], between(0.7, 1.1)),
          end[2] + Math.sin(side) * sideReach
        ];
      stroke(
        2, fork, raise(toward(fork, twigEnd, 0.5), crook * 0.4), twigEnd, stemWidth * 0.6, barkColour,
        times(barkColour, 1.35), 1, 0.45
      );
    }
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
  if (leaf && frame.core && !frame.rods && !isOpen && frame.lift < 0.1 && !frame.stilts) {
    /* in flecks, and narrowing to its foot in the ground, so that it ends in a ragged edge of leaf and not in a cut */
    const dark = lit(
        shady(crownLeaf), [-SUNH[0] * 0.4, 0.2, -SUNH[2] * 0.4], shadedSun * 0.72, baseY + shrubHeight * 0.3, 0.96
      ),
      width = shrubRadius * 1.35;
    stroke(
      0.5, [x, baseY + shrubHeight * 0.75, z], [x, baseY + shrubHeight * 0.24, z], [x, baseY - shrubHeight * 0.1, z],
      width, dark, times(dark, 1.15), leafage(2, width, spray), 0.15, 0.15
    );
  }
  if (!frame.rods)
    for (const mass of masses) {
      const massShade = shadedSun * (0.75 + 0.25 * mass.s);
      if (bare) {
        brushwood(mass, stemWidth, def.trunk, sunlight);
        if (bloom)
          lump(
            mass.c, mass.rc * 0.8, mass.ry * 0.8, mass.ne, bloom, massShade,
            {core: 0, dabs: 3, lights: 0, droop: 0, fine: 0}, null, false
          );
      } else {
        const albedo = vary(crownLeaf, 0.08);
        /* the mass blocked in as a tree's is, in flecks of leaf (as one smooth mark a shrub was a cardboard box with a
           veil for a rim), in the tone of the side of the shrub it is on. A low one leans in to the foot of the shrub
           and narrows into the ground, which would cut a broad one straight */
        if (frame.core) {
          const sunFacing = mass.ne[0] * SUN[0] + mass.ne[1] * SUN[1] + mass.ne[2] * SUN[2],
            dark = mix3(
              lit(
                albedo, norm([mass.ne[0] * 0.4 - SUNH[0] * 0.6, 0.25, mass.ne[2] * 0.4 - SUNH[2] * 0.6]),
                massShade * (frame.wands ? 0.8 : 0.5), mass.c[1], 0.95
              ),
              lit(albedo, mass.ne, massShade, mass.c[1], 0.9),
              0.3 + 0.45 * clamp(sunFacing, 0, 1)
            ),
            /* what stands under wands is only their dark, leaf by leaf broken: the light is on them */
            deep = frame.wands ? 0.95 : 0.92,
            broken = frame.wands ? 1.4 : 1.15,
            tiltAngle = mass.lo ? mass.a : R() * TAU,
            tilt = mass.rc * (mass.lo ? between(0.2, 0.4) : between(0.1, 0.35)),
            tiltX = Math.cos(tiltAngle) * tilt,
            tiltZ = Math.sin(tiltAngle) * tilt,
            footY = Math.max(mass.c[1] - mass.ry * 1.1, y - mass.ry * 0.3);
          stroke(
            0.5, [mass.c[0] + tiltX, mass.c[1] + mass.ry, mass.c[2] + tiltZ], mass.c,
            [mass.c[0] - tiltX, footY, mass.c[2] - tiltZ], mass.rc * 2.1, times(dark, deep),
            vary(times(dark, broken), 0.12), leafage(2, mass.rc * 2.1, spray),
            frame.wands ? 0.1 : 0.25, 0.25
          );
          /* needles and wands stand over it in place of lights, dabs and flowers */
          if (frame.wands) continue;
          /* and the light on its upper side, which stays far off too: without it a far shrub is a bare disc */
          const normal = norm([mass.ne[0] * 0.6 + SUNH[0] * 0.5, 0.55, mass.ne[2] * 0.6 + SUNH[2] * 0.5]),
            litColour = lit(lighter(albedo), normal, massShade, mass.c[1], between(0.92, 1.05)),
            r = mass.rc * between(0.6, 0.75),
            point = [
              mass.c[0] + normal[0] * mass.rc * 0.45, mass.c[1] + mass.ry * 0.45, mass.c[2] + normal[2] * mass.rc * 0.45
            ],
            glintAngle = R() * TAU,
            glintX = Math.cos(glintAngle) * r * 0.7,
            glintZ = Math.sin(glintAngle) * r * 0.7;
          stroke(
            0.5, [point[0] - glintX, point[1] - mass.ry * 0.25, point[2] - glintZ], raise(point, mass.ry * 0.2),
            [point[0] + glintX, point[1] + mass.ry * 0.25, point[2] + glintZ], Math.min(r * 1.4, mass.ry * 1.5),
            litColour, vary(times(litColour, 1.16), 0.14), leafage(0, r * 1.4, spray), 0.35, 0.35
          );
        }
        lump(
          mass.c, mass.rc, mass.ry, mass.ne, albedo, massShade, lumpBuild, null, def.silver
        );
      }
      if (bloom && !bare) {
        /* flowers over the leaf: marks whose flecks are flower and leaf by turns, on the side that is in the light, and
           a few single ones (a few large blots of the flower's colour stood on it as crowns). One covered in flowers
           has them close and all over */
        if (!frame.heads && !frame.spikes && !frame.wands) {
          const patches = def.lush ? 3 : 2;
          for (let k = 0; k < (def.lush ? 4 : 3); k++) {
            const single = k >= patches,
              outward = norm([
                mass.ne[0] + SUNH[0] * 0.5 + between(-0.7, 0.7), mass.ne[1] * 0.7 + between(0, 0.8),
                mass.ne[2] + SUNH[2] * 0.5 + between(-0.7, 0.7)
              ]),
              depth = single ? between(0.75, 1) : between(0.55, 0.75),
              point = [
                mass.c[0] + outward[0] * mass.rc * depth, mass.c[1] + outward[1] * mass.ry * depth,
                mass.c[2] + outward[2] * mass.rc * depth
              ],
              r = single ? spray * between(0.9, 1.4) : Math.min(mass.rc, mass.ry) * between(0.75, 1),
              normal = norm(add(outward, [0, 0.4, 0])),
              colour = lit(vary(bloom, 0.1), normal, massShade, point[1], between(0.95, 1.12)),
              second = single ? times(colour, 0.82) : lit(crownLeaf, normal, massShade, point[1]),
              dx = -outward[2] * r * 0.5,
              dz = outward[0] * r * 0.5;
            stroke(
              single ? 2 : 0.7, [point[0] - dx, point[1] - r * 0.2, point[2] - dz], raise(point, r * 0.12),
              [point[0] + dx, point[1] + r * 0.2, point[2] + dz], r * (single ? 0.9 : 1), colour, second,
              single ? 0 : leafage(0, r, spray * 0.8), single ? 0.3 : 0.5, 0.25, 0.15
            );
          }
        }
        /* flowers in heads: a hydrangea's round ones, an elder's flat ones */
        if (frame.heads)
          for (let k = 0; k < 5; k++) {
            const outward = norm([
              mass.ne[0] + between(-0.8, 0.8), mass.ne[1] + between(0, 0.8), mass.ne[2] + between(-0.8, 0.8)
            ]),
              point = [
                mass.c[0] + outward[0] * mass.rc * 0.85, mass.c[1] + outward[1] * mass.ry * 0.85,
                mass.c[2] + outward[2] * mass.rc * 0.85
              ],
              r = height * between(0.045, 0.065),
              flat = frame.heads > 1,
              dx = -outward[2] * r,
              dz = outward[0] * r;
            const colour = lit(
              vary(bloom, 0.12), norm(add(outward, [0, 0.5, 0])), massShade, point[1], between(0.95, 1.1)
            );
            stroke(
              k < 3 ? 0.7 : 1, [point[0] - dx, point[1] - r * (flat ? 0.1 : 0.5), point[2] - dz],
              raise(point, r * 0.15), [point[0] + dx, point[1] + r * (flat ? 0.1 : 0.5), point[2] + dz],
              r * (flat ? 0.9 : 1.9), colour, times(colour, 0.86), leafage(0, r * 1.9, r * 0.5), 0.25, 0.2, 0.15
            );
          }
        /* flowers on spikes that stand over the leaf */
        for (let k = 0; k < frame.spikes; k++) {
          const angle = mass.a + (k - 1) * 1.9 + between(-0.4, 0.4),
            offset = mass.rc * (k ? 0.55 : 0.1),
            point = [
              mass.c[0] + Math.cos(angle) * offset, mass.c[1] + mass.ry * (k ? 0.45 : 0.7),
              mass.c[2] + Math.sin(angle) * offset
            ],
            spikeLength = shrubHeight * between(0.2, 0.32),
            lean = spikeLength * 0.12,
            colour = lit(bloom, [SUNH[0] * 0.4, 0.8, SUNH[2] * 0.4], sunlight, point[1] + spikeLength * 0.5, 1.02);
          stroke(
            k ? 1 : 0.7, point, raise(point, spikeLength * 0.5),
            [point[0] + Math.cos(angle) * lean, point[1] + spikeLength, point[2] + Math.sin(angle) * lean],
            0.03 + spikeLength * 0.17, colour, times(colour, 0.85), leafage(1, spikeLength * 0.2, spikeLength * 0.07),
            0.35, 0.2, 0.2
          );
        }
      }
    }
  /* shoots that stand out of it all round and make its outline: a juniper's needled ones, a sagebrush's
     wands, a gorse's spines; the brush runs dry in them, for as whole marks they were smooth horns */
  for (let i = 0; i < (bare ? 0 : frame.shoots); i++) {
    const angle = startAngle + i * 2.4,
      share = (i + 0.5) / frame.shoots,
      r = shrubRadius * Math.sqrt(1 - share * share) * between(0.5, 0.85),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      point = [x + dx * r, baseY + shrubHeight * (0.14 + 0.68 * share), z + dz * r],
      length = shrubHeight * frame.long * between(0.75, 1.2),
      outReach = length * (1 - frame.up) * (1.2 - share),
      normal = norm([dx * (1 - share) + SUNH[0] * 0.3, 0.3 + share * 0.6, dz * (1 - share) + SUNH[2] * 0.3]);
    const colour = lit(
      i % 3 ? vary(crownLeaf, 0.16) : lighter(vary(crownLeaf, 0.14), def.silver), normal, shadedSun, point[1],
      between(0.9, 1.15)
    );
    stroke(
      i % 2 ? 1 : 2, [point[0] - dx * r * 0.35, point[1] - length * 0.35, point[2] - dz * r * 0.35],
      [point[0] + dx * outReach * 0.3, point[1] + length * 0.05, point[2] + dz * outReach * 0.3],
      [point[0] + dx * outReach, point[1] + length * (0.35 + 0.3 * frame.up), point[2] + dz * outReach],
      length * frame.wide, times(colour, 0.9), vary(times(colour, 1.2), 0.1), 1, 1, 0.25
    );
  }
  /* under wands its heart is all over tufts of short needles too, which stand out of its masses to every side, so that
     its outline is bristly and not that of a mass */
  const tufts = bare || !frame.wands ? 0 : 40;
  for (let i = 0; i < tufts; i++) {
    const mass = masses[i % masses.length],
      angle = mass.a + i * 2.4 + between(-0.4, 0.4),
      up = Math.acos(between(-0.25, 1)),
      out = norm([
        Math.cos(angle) * Math.sin(up) + mass.ne[0] * 0.5, Math.cos(up) + 0.1,
        Math.sin(angle) * Math.sin(up) + mass.ne[2] * 0.5
      ]),
      point = [
        mass.c[0] + out[0] * mass.rc * 0.92, Math.max(mass.c[1] + out[1] * mass.ry * 0.75, baseY + height * 0.03),
        mass.c[2] + out[2] * mass.rc * 0.92
      ],
      long = height * between(0.09, 0.16),
      /* more up than out: one that points at the eye is only a dot, and the side it looks at stood smooth */
      aside = angle + between(1, 2) * (i % 2 ? 1 : -1),
      leanX = (out[0] * 0.3 + Math.cos(aside) * 0.35) * long,
      leanZ = (out[2] * 0.3 + Math.sin(aside) * 0.35) * long,
      colour = lit(
        vary(i % 3 ? crownLeaf : lighter(crownLeaf, def.silver), 0.14), norm(raise(out, 0.45)), shadedSun, point[1],
        between(0.85, 1.12)
      );
    stroke(
      i % 2 ? 1 : 2, point, [point[0] + leanX * 0.6, point[1] + long * 0.4, point[2] + leanZ * 0.6],
      [point[0] + leanX, point[1] + long * 0.9, point[2] + leanZ], long * 0.46,
      times(colour, 0.9), times(colour, 1.18), 1, 1.1, 0.3
    );
  }
  /* wands that stand out of it all over, upright and leaning a little outward, no two of a length: each a thin stem set
     with short needles, up and out to every side and close together at its end, so that it is blunt and bristly. Some
     are green, some show the grey under their leaf; the flowers sit between them */
  for (let i = 0; i < (bare ? 0 : frame.wands); i++) {
    const angle = startAngle + i * 2.4 + between(-0.3, 0.3),
      share = Math.sqrt((i + 0.5) / frame.wands),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      r = shrubRadius * share * 0.62,
      length = height * frame.long * between(0.55, 1.25),
      out = length * share * between(0.3, 0.6),
      /* it leaves the dome of the shrub a little inside its skin */
      footY = baseY + height * 0.66 * Math.sqrt(Math.max(0, 1 - share * share * 0.92)) * between(0.8, 1),
      start = [x + dx * r, footY, z + dz * r],
      end = [x + dx * (r + out), footY + length, z + dz * (r + out)],
      middle = [x + dx * (r + out * 0.6), footY + length * 0.48, z + dz * (r + out * 0.6)],
      width = height * frame.wide * between(0.8, 1.2),
      facing = norm([dx * share + SUNH[0] * 0.2, 0.45, dz * share + SUNH[2] * 0.2]),
      gain = between(0.8, 1.05),
      green = lit(vary(crownLeaf, 0.14), facing, shadedSun, middle[1], gain),
      grey = lit(mix3(crownLeaf, [0.34, 0.38, 0.32], 0.25), facing, shadedSun, middle[1], gain),
      light = lit(lighter(crownLeaf, def.silver), [facing[0], 0.7, facing[2]], shadedSun, end[1], gain);
    stroke(
      i % 2 ? 1 : 0.5, start, middle, end, width * 0.4, times(green, 0.75), times(green, 0.95), 1, 0.8, 0.2
    );
    const needles = 5;
    for (let k = 0; k < needles; k++) {
      const up = k / (needles - 1),
        place = along(start, middle, end, lerp(0.15, 0.97, Math.sqrt(up)) + between(-0.03, 0.03)),
        side = angle + k * 2.4 + between(-0.5, 0.5),
        long = width * between(1, 1.7),
        reach = long * lerp(0.75, 0.3, up),
        rise = long * lerp(0.6, 0.95, up),
        tone = k % 3 === 1 ? grey : k % 3 ? light : green;
      stroke(
        k % 2 ? 1 : 2, place,
        [place[0] + Math.cos(side) * reach * 0.55, place[1] + rise * 0.42, place[2] + Math.sin(side) * reach * 0.55],
        [place[0] + Math.cos(side) * reach, place[1] + rise, place[2] + Math.sin(side) * reach], width * 0.48,
        times(tone, 0.92), times(tone, 1.15), 1, 0.7, 0.3
      );
    }
    if (bloom)
      for (let k = 0; k < 2; k++) {
        const point = along(start, middle, end, between(0.45, 0.95)),
          size = width * between(0.24, 0.4),
          flower = lit(vary(bloom, 0.12), facing, shadedSun, point[1], between(0.95, 1.1));
        stroke(
          k ? 0.7 : 1, [point[0] + SUNH[0] * width * 0.4, point[1] - size * 0.8, point[2] + SUNH[2] * width * 0.4],
          [point[0] + SUNH[0] * width * 0.5, point[1], point[2] + SUNH[2] * width * 0.5],
          [point[0] + SUNH[0] * width * 0.4, point[1] + size * 0.8, point[2] + SUNH[2] * width * 0.4], size, flower,
          times(flower, 1.1), 0, 0.5, 0.2, 0.15
        );
      }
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
/* a prickly pear: flat round pads, each growing out of the rim of the one below it, lit one by one by the way each
   faces. The pads of one chain stand more or less in one plane, and a pad is laid in from its round top down to its
   narrow foot, which lies inside the pad it grows from */
function pads(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    bloom = oneOf(specimen.bloom),
    padLength = height * between(0.25, 0.3) + 0.03,
    most = 20;
  let count = 0;
  /* tilt: how far a pad leans out of the upright, in the plane that stands along angle */
  const grow = (start, angle, tilt, depth) => {
    if (count >= most) return;
    count++;
    const length = padLength * between(0.88, 1.12) * (depth > 2 ? 0.8 : 1),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      at = (turn, share) => [
        start[0] + dx * Math.sin(turn) * length * share, start[1] + Math.cos(turn) * length * share,
        start[2] + dz * Math.sin(turn) * length * share
      ],
      middle = at(tilt, 0.5),
      tip = at(tilt, 1),
      side = R() < 0.5 ? 1 : -1,
      normal = norm([
        -dz * side + dx * 0.3 + between(-0.4, 0.4), between(0, 0.5), dx * side + dz * 0.3 + between(-0.4, 0.4)
      ]),
      green = vary(leaf, 0.14),
      tone = between(0.85, 1.12) * (depth ? 1 : 0.88),
      /* a pad that faces away from the sun has the light of the sky and of the pads round it: by its own side alone it
         was black, beside one that was all light */
      colour = mix3(lit(green, normal, sunlight, middle[1], tone), lit(green, [0, 1, 0], sunlight, middle[1], tone), 0.42),
      rank = depth < 1 ? 0 : depth < 2 ? 0.5 : 1;
    /* laid from both its ends: the brush is round where it is set down and ragged where it lifts, so that one mark was
       a plank that is sawn off */
    stroke(
      rank, start, at(tilt, 0.32), at(tilt, 0.72), length * 0.62, times(colour, 0.84), times(colour, 0.95), 0, 0.12
    );
    stroke(
      rank, tip, at(tilt, 0.62), at(tilt, 0.2), length * 0.84, vary(times(colour, 1.08), 0.08), times(colour, 0.92), 0, 0.2
    );
    /* the light along the rim of a pad, near by */
    if (depth && count % 2) {
      const litColour = lit(lighter(leaf), norm([SUNH[0] * 0.6, 0.8, SUNH[2] * 0.6]), sunlight, tip[1], 1.06);
      stroke(
        3, at(tilt - 0.36, 0.72), at(tilt, 1), at(tilt + 0.36, 0.72), length * 0.09, litColour, times(litColour, 1.08),
        2, 0.4
      );
    }
    if (bloom && depth >= 1 && R() < 0.6) {
      const bloomColour = lit(bloom, [0, 1, 0], sunlight, tip[1], 1.05),
        budStart = at(tilt + between(-0.3, 0.3), 0.92);
      stroke(
        0.7, budStart, raise(budStart, length * 0.1), raise(budStart, length * 0.22), length * 0.2, bloomColour,
        times(bloomColour, 1.12), 2, 0.3, 0.2, 0.2
      );
    }
    if (depth < 3) {
      const branches = depth && R() < 0.5 ? 1 : 2;
      for (let i = 0; i < branches; i++) {
        const outward = branches > 1 ? (i ? 0.42 : -0.42) : between(-0.25, 0.25);
        grow(
          at(tilt + outward, 0.8), angle + between(-0.5, 0.5),
          clamp(tilt * 0.6 + outward * 1.5 + between(-0.2, 0.2), -1.2, 1.2), depth + 1
        );
      }
    }
  };
  /* it sprawls: a few chains of pads, side by side, their lowest pads sunk in the ground */
  const startAngle = R() * TAU,
    chainCount = 3 + Math.floor(R() * 2);
  for (let i = 0; i < chainCount; i++) {
    const angle = startAngle + (i * TAU) / chainCount,
      r = height * def.w * between(0.12, 0.26);
    grow(
      [x + Math.cos(angle) * r, y - padLength * 0.25, z + Math.sin(angle) * r], angle + (i % 2 ? 1.1 : 0),
      between(0.1, 0.5), 0
    );
  }
}
/* a teddy bear cholla: a short dark trunk, its upper half under old joints that hang down it, and over them a dense
   round crown of short fat arms, joint on joint. A joint is all spines: straw, ragged at its rim, where the light is,
   and its green shows only where it is in its own shade, so that mark lies on the side away from the sun.
   What has fallen lies about the foot */
function cholla(x, y, z, height, specimen, sunlight) {
  const def = specimen.def,
    leaf = oneOf(specimen.leaf),
    leanAngle = R() * TAU,
    leanX = Math.cos(leanAngle) * height * 0.05,
    leanZ = Math.sin(leanAngle) * height * 0.05,
    top = [x + leanX, y + height * 0.5, z + leanZ],
    startAngle = R() * TAU,
    trunkColour = lit([0.21, 0.15, 0.105], [SUNH[0] * 0.1, 0.6, SUNH[2] * 0.1], sunlight, y + height * 0.2);
  stroke(
    0, [x, y - 0.1, z], [x + leanX * 0.4, y + height * 0.24, z + leanZ * 0.4], top, 0.03 + height * 0.035, trunkColour,
    times(trunkColour, 1.35), 0, 0.3
  );
  /* one joint from foot to end: its spines, and on the shaded side its green. tone: how light */
  const joint = (rank, foot, end, width, straw, facing, tone, core) => {
    const colour = lit(vary(straw, 0.08), facing, sunlight, end[1], tone);
    stroke(
      rank, end, toward(foot, end, 0.5), toward(foot, end, -0.12), width, times(colour, 1.08),
      times(colour, 0.82), leafage(0, width, width * 0.13), 0.25, 0.5, 0.06
    );
    if (!core) return;
    const shift = [-SUNH[0] * width * 0.22, 0, -SUNH[2] * width * 0.22],
      /* a step darker than its straw, no more: near black it was a hole in the joint */
      green = mix3(times(colour, 0.86), lit([0.3, 0.35, 0.24], facing, sunlight, end[1], tone), 0.4);
    stroke(
      1, add(toward(foot, end, 0.8), shift), add(toward(foot, end, 0.45), shift), add(foot, shift), width * 0.5, green,
      mix3(green, colour, 0.5), leafage(0, width * 0.5, width * 0.13), 0.5, 0.2
    );
  };
  /* the old joints, brown, close about the trunk */
  for (let i = 0; i < 6; i++) {
    const angle = startAngle + i * 2.4,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      rootY = y + height * lerp(0.38, 0.27, i / 5),
      foot = [x + leanX * 0.6 + dx * height * 0.02, rootY, z + leanZ * 0.6 + dz * height * 0.02],
      end = [foot[0] + dx * height * 0.055, rootY - height * between(0.1, 0.15), foot[2] + dz * height * 0.055];
    joint(1, foot, end, height * 0.07, [0.3, 0.22, 0.13], norm([dx, 0.1, dz]), between(0.7, 1), false);
  }
  /* the crown: arms all round, the upper ones steep, the lower ones level, each parting into two joints or three */
  const armCount = 10;
  for (let i = 0; i < armCount; i++) {
    const share = (i + 0.5) / armCount,
      angle = startAngle + i * 2.4,
      climb = lerp(1.4, -0.05, share),
      reach = (turn, rise, length, from) => [
        from[0] + Math.cos(turn) * Math.cos(rise) * length, from[1] + Math.sin(rise) * length,
        from[2] + Math.sin(turn) * Math.cos(rise) * length
      ],
      root = [lerp(x, top[0], 0.85), y + height * lerp(0.55, 0.34, share), lerp(z, top[2], 0.85)],
      facingOf = (turn, rise) =>
        norm([Math.cos(turn) * Math.cos(rise), Math.sin(rise) * 0.6 + 0.35, Math.sin(turn) * Math.cos(rise)]),
      elbowAt = reach(angle, climb, height * between(0.14, 0.18), root),
      width = height * between(0.115, 0.135);
    joint(0.5, root, elbowAt, width, leaf, facingOf(angle, climb), between(0.66, 0.8), false);
    const children = i % 3 ? 2 : 3;
    for (let j = 0; j < children; j++) {
      const turn = angle + (j - (children - 1) / 2) * between(1, 1.5),
        rise = clamp(climb + between(0.1, 0.8) - (j === 2 ? 0.5 : 0), 0.05, 1.45),
        length = height * between(0.13, 0.18),
        end = reach(turn, rise, length, elbowAt);
      joint(j ? 1 : 0.5, elbowAt, end, width * 0.92, leaf, facingOf(turn, rise), between(0.88, 1.06), true);
    }
  }
  /* what fell */
  for (let i = 0; i < 5; i++) {
    const angle = startAngle + i * 2.4 + 1,
      r = height * between(0.14, 0.42),
      turn = R() * TAU,
      half = height * between(0.035, 0.055),
      width = height * 0.055,
      placeX = x + Math.cos(angle) * r,
      placeZ = z + Math.sin(angle) * r,
      lieAt = side => {
        const jointX = placeX + Math.cos(turn) * half * side,
          jointZ = placeZ + Math.sin(turn) * half * side;
        return [jointX, heightAt(jointX, jointZ) + width * 0.35, jointZ];
      };
    joint(2, lieAt(-1), lieAt(1), width, mix3(leaf, [0.32, 0.25, 0.16], i % 2 ? 0.65 : 0.25), [0, 1, 0], 0.85, false);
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
  /* the dark of its furrows, round at the top and cut by the ground */
  const dark = lit(times(leaf, 0.72), [-SUNH[0] * 0.1, 0.6, -SUNH[2] * 0.1], sunlight, middle[1], 0.9);
  stroke(0, top, middle, base, width * 0.8, dark, times(dark, 1.1), 0, 0.08);
  /* its ribs stand all round it, close, so that a furrow is a line and not a gap one looks into. They bow out from the
     crown to the foot, each lit by the way it faces; those on the far side lie behind the dark. Their crests are
     red-brown with hooked spines */
  const ribCount = 13;
  for (let k = 0; k < ribCount; k++) {
    const angle = leanAngle + (k * TAU) / ribCount,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      ribAt = (point, share, rise) => [
        point[0] + dx * width * share, point[1] + height * rise, point[2] + dz * width * share
      ],
      ribColour = lit(times(leaf, 1.08), norm([dx * 0.9, 0.35, dz * 0.9]), sunlight, middle[1], between(0.95, 1.05)),
      crestColour = lit(mix3(leaf, [0.5, 0.26, 0.15], 0.6), norm([dx * 0.7, 0.5, dz * 0.7]), sunlight, middle[1]);
    stroke(
      1, ribAt(top, 0.1, -0.02), ribAt(middle, 0.44, 0.06), ribAt(base, 0.24, 0.02), width * 0.22, ribColour,
      times(ribColour, 1.1), 0, 0.15
    );
    if (k % 2 === 0)
      stroke(
        2, ribAt(top, 0.12, 0), ribAt(middle, 0.48, 0.06), ribAt(base, 0.28, 0.02), width * 0.03, crestColour,
        times(crestColour, 1.15), 0, 0.6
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

/* YARETA: a cushion as hard as wood, that has swollen over the stones for a thousand years: domes that press against each
   other, moss-green to olive, no two quite alike, with a shaded seam between them and now and then one that died
   back. Each dome is a closed skin of bands that lie round it, each lit by the way it faces: crossed over the top they
   were loose leaves from above. The first strokes are the whole cushion, for where few are painted */
const YARETA_OLIVE = [0.35, 0.31, 0.11],
  YARETA_DEAD = [0.31, 0.23, 0.11];
function yareta(x, y, z, height, specimen, sunlight) {
  const radius = height * specimen.def.w * between(0.85, 1.2),
    leaf = oneOf(specimen.leaf) || oneOf(specimen.def.leaf.all),
    startAngle = R() * TAU,
    stretch = between(0.65, 1),
    domes = [[0, 0, 0.6, 0.92]];
  for (let k = 0, count = 6 + Math.floor(R() * 4); k < count; k++) {
    const angle = startAngle + (k * TAU) / count + between(-0.25, 0.25),
      off = between(0.5, 0.78);
    domes.push([Math.cos(angle) * off, Math.sin(angle) * off * stretch, between(0.36, 0.52), between(0.58, 0.88)]);
  }
  const died = R() < 0.4 ? 1 + Math.floor(R() * (domes.length - 1)) : 0;
  /* a band on a dome (wideOf from its middle to its edge, highOf high, on the ground at foot): round it at angle, up it
     by rise (0 at the foot, a quarter turn at the top), as far to either side as span. A stroke faces the eye, so its
     middle lies in the dome by a part of its width: on the skin, half of it stood out, and the top was a hat */
  const band = (rank, cx, foot, cz, wideOf, highOf, angle, rise, span, width, colour, gain, shape, dry) => {
    const half = wideOf - width * 0.22,
      top = highOf - width * 0.36,
      level = Math.cos(rise),
      at = turn => [
        cx + Math.cos(turn) * level * half, foot + Math.sin(rise) * top, cz + Math.sin(turn) * level * half
      ],
      facing = norm([
        (Math.cos(angle) * level) / half, Math.sin(rise) / top, (Math.sin(angle) * level) / half
      ]),
      tone = lit(colour, facing, sunlight, foot + top * Math.sin(rise), gain);
    stroke(rank, at(angle - span), at(angle), at(angle + span), width, tone, times(tone, 1.06), shape, dry);
  };
  const ground = heightAt(x, z),
    whole = mix3(leaf, YARETA_OLIVE, 0.3);
  for (let k = 0; k < 3; k++)
    band(
      0.02 * k, x, ground, z, radius * 0.8, height * 0.8, startAngle + (k * TAU) / 3, 0.55, 1.2, height * 0.75, whole,
      0.66, 0, 0.16
    );
  for (const [index, [offX, offZ, wide, high]] of domes.entries()) {
    const cx = x + offX * radius,
      cz = z + offZ * radius,
      foot = heightAt(cx, cz) - height * 0.04,
      half = wide * radius,
      top = height * high,
      size = (half + top) / 2,
      turn = startAngle + index * 1.9,
      green = vary(
        index && index === died ? mix3(leaf, YARETA_DEAD, 0.65) : mix3(leaf, YARETA_OLIVE, between(0, 0.8)), 0.16
      );
    /* its foot, in the shade of its neighbours; its shoulders */
    for (let k = 0; k < 4; k++)
      band(
        index ? 0.2 : 0.1, cx, foot, cz, half * 1.04, top, turn + (k * TAU) / 4, 0.3, 0.95, size * 0.72,
        vary(green, 0.1), 0.6, 0, 0.12
      );
    for (let k = 0; k < 3; k++)
      band(
        0.4, cx, foot, cz, half * 0.94, top, turn + 0.5 + (k * TAU) / 3, 0.85, 1.2, size * 0.62, vary(green, 0.14),
        0.84, 0, 0.18
      );
    /* the top goes straight over: laid round, as the others are, it left a hole that one looks into from above */
    const crownWidth = size * 0.8,
      peak = foot + top - crownWidth * 0.36,
      reachX = Math.cos(turn) * half * 0.55,
      reachZ = Math.sin(turn) * half * 0.55,
      crown = lit(green, [0, 1, 0], sunlight, peak, 0.95);
    stroke(
      0.6, [cx - reachX, peak - top * 0.16, cz - reachZ], [cx, peak, cz], [cx + reachX, peak - top * 0.16, cz + reachZ],
      crownWidth, crown, times(crown, 1.06), 0, 0.2
    );
    /* its grain, where the light catches it: rosettes as small as a fingernail, close together */
    const sunny = Math.atan2(SUNH[2], SUNH[0]);
    for (let k = 0; k < 3; k++)
      band(
        1 + k * 0.3, cx, foot, cz, half * 1.03, top * 1.03, sunny + (k - 1) * 1.3, between(0.6, 1), 0.8, size * 0.5,
        vary(green, 0.2), between(0.86, 1.08), leafage(0, size * 0.5, 0.035), 0.5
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
      kind === 'palm' || kind === 'own'
        ? height * (frame.low || specimen.def.small ? 0.02 : 0.012)
        : kind === 'bamboo'
          ? height * 0.014
          : kind === 'cactus' || kind === 'welwitschia' || frame.cact
            ? 0
            : kind === 'column'
              ? height * 0.008
              : kind === 'wands'
                ? height * 0.014
                : height * 0.02;
  /* a shrub in leaf and a column have their marks in flecks, as a tree's crown has: smaller sprays */
  let spray = 0;
  if (kind === 'column') spray = columnSpray(frame, height);
  else if (kind === 'shrub' && !frame.cact) spray = sprayOf(frame, height);
  else if (frame.own && frame.own.spray) spray = frame.own.spray;
  hand(brush, dice, x, y, z, height, swayAmount, 0, spray);
  if (kind === 'welwitschia') welwitschia(dice, x, y, z, height, specimen, sunlight);
  else if (frame.own) frame.own(dice, x, y, z, height, specimen, sunlight, density);
  else if (kind === 'palm') palm(x, y, z, height, specimen, sunlight, density, frame);
  else if (kind === 'bamboo') bamboo(x, y, z, height, specimen, sunlight, density);
  else if (kind === 'cactus') cactus(x, y, z, height, specimen, sunlight, frame);
  else if (kind === 'column') column(x, y, z, height, specimen, sunlight, density, frame);
  else if (kind === 'wands' && frame.arms) arms(x, y, z, height, specimen, sunlight, frame);
  else if (kind === 'caudex') caudex(x, y, z, height, specimen, sunlight);
  else if (kind === 'wands') wands(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'fingers') fingers(dice, x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'pads') pads(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'cholla') cholla(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'yareta') yareta(x, y, z, height, specimen, sunlight);
  else if (frame.cact === 'barrel') barrel(x, y, z, height, specimen, sunlight);
  else bush(x, y, z, height, specimen, sunlight, density, frame);
  return true;
}
