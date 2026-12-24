// The low growth of the land: grasses, reeds, flowers and cushions, what stands nearest the eye. Each stands on a frame
// of its habit, as the
// trees of trees.js do on that of their genus: a tussock or a turf and the heads its grass carries; a reed's culm with
// its leaves and its
// plume; a flower by its head (rays round a disc, a cup, hanging bells, a spike, an umbel, a ball, a trumpet, an iris)
// on its stem with its
// own leaf, alone or in a clump; a cushion as a tight pad on a stone, a wiry heath, a runner over the sand, a tuft of
// lichen.
// A plant is painted twice, with the same dice for where its parts are. Level 0 is what the eye sees from where it
// drifts: blades, stems and
// heads as one touch each, and far off one patch of colour for the whole clump. Level 1 are the fine touches, petals
// and leaves and the heads of the grass,
// painted only where the lens comes near (tiles in paint.js). Each touch has a rank (how far off it lets go) and may
// have a
// distance from which it comes in (RANK and HERB in brush.js), so that one way of painting runs over into the other and
// nothing pops.
import {TAU, lerp, times, mix3, mkRng, handOn} from '../world/world.js';
const PI = Math.PI;
import {W, lit, SUN, SUNH, SUNK, shadowLength, norm, GLINT, snowAt, normalAt} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';

/* the brush that flora.js lends: brush(rank, start, middle, end, width, colour, colour 2, shape, dry, sway of start,
   sway of end, light through, glow, grow, from, reach, normal of the surface it lies on). grow: how much broader it
   gets far off; from: how far off it comes in (a share of the way, 0 always there); reach: how much further than the
   grass it shows */
let lentBrush = null,
  plantDice = Math.random,
  touchDice = Math.random,
  level = 0,
  seen = 1,
  lightY = 0;
const between = (a, b) => a + (b - a) * touchDice(),
  plantBetween = (a, b) =>
    a + (b - a) * plantDice(); /* touchDice: this level's touches; plantDice: the plant's, the same at both levels */
const vary = (colour, spread) => {
  const scale = 1 + (touchDice() - 0.5) * spread,
    tilt = (touchDice() - 0.5) * spread * 0.5;
  return handOn([colour[0] * scale * (1 + tilt), colour[1] * scale, colour[2] * scale * (1 - tilt)], colour);
};
const shade = (albedo, normal, brightness = 1) => lit(albedo, normal, seen, lightY, brightness),
  UP_NORMAL = () => [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3],
  DIM = [0, 0.35, 0];
const light = colour => handOn([
  colour[0] * 1.2 + 0.02 * GLINT[0], colour[1] * 1.2 + 0.02 * GLINT[1], colour[2] * 1.2 + 0.02 * GLINT[2]
], colour); /* GLINT: the lift is the light's own, or flower heads shine at night */
const offset = (point, direction, distance) => [
  point[0] + direction[0] * distance, point[1] + direction[1] * distance, point[2] + direction[2] * distance
];
const along = (start, middle, end, t) => {
  const inverse = 1 - t,
    out = [0, 0, 0];
  for (let i = 0; i < 3; i++)
    out[i] =
      start[i] * inverse * inverse + (2 * middle[i] - 0.5 * (start[i] + end[i])) * 2 * inverse * t + end[i] * t * t;
  return out;
};
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
/* ranks: a touch of rank r is whole while more than r+.06 of the strokes are kept and gone at r (keep: 1 near by, .25
   at 70 units, RANKL in paint.js). FINE shows from within some 10 units as the lens has it and is gone at 17; LEAF is
   gone at some 38; BODY stays the longest */
const FINE = 0.935,
  LEAF = 0.62,
  BODY = 0.3,
  NEARGO = 0.025,
  FARIN = 0.22,
  TURF = 0.12,
  TURFIN = 0.055;

/* GRASSES. turf: blades spread over the ground (else they fan out of one foot: a tussock); n, fine: blades at level 0
   and the finer ones at level 1; wide: how broad a blade; fan: how far it leans out; stiff: 1 straight, 0 arching over;
   head: what it carries: airy (an open cloud of tiny spikelets), plume (a soft narrow one), brush (a bristly spike),
   fingers (spikes from one point), flag (combs that stand out sideways), nod (hanging spikelets), tuft (bunches of red
   spikelets down the stem), dark (a sedge's small dark spikes); hn: how many stems of them; hc: their colour; fern,
   sasa: fronds, broad leaves on canes; hummock: a round cushion of stiff needles on bare earth (spinifex);
   tussock: a sheaf that stands by itself on bare ground and falls open to all sides (ichu); loose: thinner in its heart,
   and from afar still blades, not a cushion */
const GBASE = {
  turf: 0, n: 4, fine: 3, wide: 1, fan: 0.5, stiff: 0.4, head: 'airy', hn: 1, hc: [0.5, 0.42, 0.26], tall: 1.15, body: 1
};
const GRASS = {
  poa: {turf: 1, fan: 0.45, head: 'airy', hc: [0.46, 0.36, 0.3]},
  festuca: {fine: 5, wide: 0.6, fan: 0.6, head: 'plume', hc: [0.5, 0.3, 0.2]},
  deschampsia: {fine: 4, wide: 0.75, fan: 0.7, stiff: 0.15, head: 'airy', hn: 2, hc: [0.62, 0.5, 0.36], tall: 1.3},
  holcus: {turf: 1, head: 'plume', hn: 2, hc: [0.62, 0.4, 0.44]},
  themeda: {fine: 3, fan: 0.45, head: 'tuft', hn: 2, hc: [0.44, 0.22, 0.11], tall: 1.12},
  andropogon: {fine: 3, fan: 0.25, stiff: 0.75, head: 'fingers', fingers: 3, hn: 2, hc: [0.4, 0.26, 0.18], tall: 1.15},
  carex: {fine: 4, wide: 0.85, fan: 0.55, stiff: 0.6, head: 'dark', hc: [0.07, 0.05, 0.04], tall: 1},
  paspalum: {turf: 1, wide: 1.1, fan: 0.7, head: 'fingers', fingers: 2, hc: [0.4, 0.42, 0.2], tall: 1.05},
  hilaria: {fine: 4, wide: 0.8, fan: 0.5, stiff: 0.7, head: 'brush', hn: 2, hc: [0.66, 0.56, 0.36]},
  chloris: {fine: 3, fan: 0.45, head: 'fingers', fingers: 7, hn: 2, hc: [0.56, 0.46, 0.28], tall: 1.15},
  cenchrus: {n: 5, fine: 3, wide: 1.5, fan: 0.5, stiff: 0.2, head: 'brush', hn: 1, hc: [0.62, 0.5, 0.22], tall: 1.15},
  avena: {fine: 3, fan: 0.4, head: 'nod', hn: 2, hc: [0.7, 0.58, 0.32], tall: 1.15},
  muhlenbergia: {fine: 5, wide: 0.5, fan: 0.8, stiff: 0.5, head: 'airy', hn: 3, hc: [0.5, 0.26, 0.36], tall: 1.1},
  bouteloua: {fine: 4, wide: 0.6, fan: 0.6, head: 'flag', hn: 2, hc: [0.5, 0.38, 0.28], tall: 1.25},
  porteresia: {fine: 3, wide: 1.2, fan: 0.25, stiff: 0.9, head: 'plume', hc: [0.5, 0.46, 0.24]},
  cynodon: {turf: 1, fine: 3, wide: 0.8, fan: 0.8, head: 'fingers', fingers: 4, hc: [0.42, 0.38, 0.24], tall: 1.1},
  panicum: {fine: 4, fan: 0.4, stiff: 0.55, head: 'airy', hn: 2, hc: [0.55, 0.36, 0.28], tall: 1.25},
  schizachyrium: {fine: 5, wide: 0.7, fan: 0.35, stiff: 0.8, head: 'plume', hn: 1, hc: [0.62, 0.46, 0.34], tall: 1.05},
  /* cogon: upright blades that turn red at the tip, and a silver-white plume like a cat's tail */
  imperata: {fine: 4, wide: 1.1, fan: 0.4, stiff: 0.75, head: 'plume', hn: 1, hc: [0.86, 0.84, 0.78], tall: 1.15},
  fern: {fern: 1, head: ''}, sasa: {sasa: 1, head: ''},
  triodia: {hummock: 1, head: ''},
  /* a snow tussock: it falls open far, and its long tips hang; hard tussock: a stiff low tuft */
  chionochloa: {tussock: 1, fan: 1, head: 'plume'}, hardtussock: {tussock: 1, fan: 0.6, head: ''},
  /* feather grass: fine stiff blades, and in flower a sheaf of long silver plumes that all stream the way the wind blows */
  silk: {n: 3, fine: 4, wide: 0.5, fan: 0.4, stiff: 0.7, head: 'silk', hn: 6, tall: 1, body: 0.85},
  ichu: {tussock: 1, fan: 0.55, head: 'plume'}, fescue: {tussock: 1, fan: 0.85, head: ''},
  stipagrostis: {tussock: 1, loose: 1, fan: 0.62, head: 'plume'},
  /* a restio of the Cape: green rods without a leaf, upright, and at the end of each a brown spikelet that glows in low sun */
  restio: {tussock: 1, loose: 1, fan: 0.42, head: 'rods', hc: [0.5, 0.25, 0.1]}
};
const GKIND = {
  Poa: 'poa', Festuca: 'festuca', Deschampsia: 'deschampsia', Holcus: 'holcus', Themeda: 'themeda',
  Andropogon: 'andropogon', Carex: 'carex', Paspalum: 'paspalum', Hilaria: 'hilaria', Chloris: 'chloris',
  Cenchrus: 'cenchrus', Avena: 'avena', Muhlenbergia: 'muhlenbergia', Bouteloua: 'bouteloua', Porteresia: 'porteresia',
  Nephrolepis: 'fern', Sasa: 'sasa', Stipa: 'avena', Hyparrhenia: 'andropogon', Cynodon: 'cynodon',
  Imperata: 'imperata', 'Axonopus compressus': 'cynodon',
  'Stipa pennata': 'silk', 'Stipa lessingiana': 'silk',
  'Stipa capillata': 'deschampsia',
  Panicum: 'panicum', Schizachyrium: 'schizachyrium', Triodia: 'triodia',
  Pappostipa: 'stipagrostis', Blechnum: 'fern', Jarava: 'ichu', Stipagrostis: 'stipagrostis', 'Festuca orthophylla': 'fescue',
  Chionochloa: 'chionochloa', 'Festuca novae-zelandiae': 'hardtussock', 'Poa cita': 'chionochloa',
  Parablechnum: 'fern', Lomaria: 'fern',
  Hypodiscus: 'restio', Elegia: 'restio', Restio: 'restio', Ehrharta: 'stipagrostis'
};

/* REEDS. leaf: ranks (blades that leave the culm in turn and arch over), straight (blades as tall as the plant), none;
   head: plume, club, mop */
const REED = {
  Phragmites: {leaf: 'ranks', head: 'plume', hc: [0.3, 0.18, 0.16], lean: 0.12},
  Typha: {leaf: 'straight', head: 'club', hc: [0.16, 0.07, 0.03], lean: 0.06},
  Cyperus: {leaf: 'none', head: 'mop', hc: 0, lean: 0.14},
  Schoenoplectus: {leaf: 'straight', head: 'plume', hc: [0.3, 0.17, 0.09], lean: 0.07},
  Arundo: {leaf: 'ranks', head: 'plume', hc: [0.6, 0.5, 0.4], lean: 0.08, stout: 1.4}
};

/* FLOWERS. head: how it is built; r: its radius in metres (it is painted HEAD_SCALE times as large: a touch of the
   brush stands for more than one flower); n: petals; per: heads to a stem; st: stems to a clump; hub: the colour of its
   heart, hr: how large; pw: how broad a petal (of its length); c2: a second colour; lf: its leaf (strap, sword,
   rosette, stem, broad, lobed, feather, mat, none), ll: how long (of the height), lw: how broad, lc: its colour; up:
   how far the petals stand up (1.4: a closed goblet, 0 flat, below 0 bent back); a spike: len: how much of the stem, w:
   its half-width (of the length), fl: floret (cup, bell, brush, star, pea: a lupine's, narrow and turned up), few: how
   many florets, side: all to one side, open: with gaps, whorls: in rings, arms: branches */
const HEAD_SCALE = 1.7,
  GOLD = [0.95, 0.68, 0.08],
  GREEN = [0.1, 0.2, 0.05],
  GREY = [0.24, 0.32, 0.25];
const FBASE = {
  head: 'cup', r: 0.02, n: 5, per: 1, st: 2, hub: GOLD, hr: 0.3, pw: 0.8, c2: 0, lf: 'stem', ll: 0.35, lw: 0.16,
  lc: GREEN, up: 0.3, nod: 0, len: 0.45, w: 0.14, fl: 'cup', few: 0, side: 0, open: 0, whorls: 0, arms: 0, stem: 1,
  sc: 0
};
const FLOWER = {
  /* rays round a disc */
  Leucanthemum: {head: 'rays', r: 0.025, n: 10, pw: 0.4, up: 0.05, hr: 0.36, st: 3, lf: 'stem', ll: 0.2},
  Helianthus: {
    head: 'rays', r: 0.04, n: 11, pw: 0.36, up: 0.1, hub: [0.1, 0.045, 0.02], hr: 0.4, per: 3, st: 1, lf: 'broad',
    ll: 0.16, lw: 0.6, stem: 1.4
  },
  Glebionis: {
    head: 'rays', r: 0.03, n: 9, pw: 0.55, up: 0.08, hr: 0.4, per: 3, st: 1, lf: 'feather', ll: 0.25,
    lc: [0.16, 0.28, 0.12]
  },
  Chrysanthemum: {head: 'rays', r: 0.014, n: 8, pw: 0.5, up: 0.1, hr: 0.45, per: 7, st: 2, lf: 'lobed', ll: 0.2},
  Echinacea: {
    head: 'rays', r: 0.035, n: 10, pw: 0.28, up: -0.75, hub: [0.22, 0.08, 0.02], hr: 0.42, cone: 1, st: 2, lf: 'stem',
    ll: 0.3
  },
  Gaillardia: {
    head: 'rays', r: 0.032, n: 9, pw: 0.6, up: 0.08, hub: [0.3, 0.06, 0.02], hr: 0.4, c2: [0.98, 0.75, 0.1], st: 3,
    lf: 'stem', ll: 0.3
  },
  Arnica: {
    head: 'rays', r: 0.032, n: 10, pw: 0.36, up: 0.05, hub: [0.85, 0.5, 0.04], hr: 0.38, st: 2, lf: 'rosette', ll: 0.3,
    lw: 0.45
  },
  Baileya: {
    head: 'rays', r: 0.024, n: 12, pw: 0.5, up: 0.05, hub: [0.9, 0.6, 0.05], hr: 0.36, st: 5, lf: 'rosette', ll: 0.3,
    lw: 0.2, lc: GREY
  },
  Aster: {head: 'rays', r: 0.02, n: 11, pw: 0.3, up: 0.1, hr: 0.4, st: 3, lf: 'rosette', ll: 0.4, lw: 0.3},
  Symphyotrichum: {head: 'rays', r: 0.013, n: 9, pw: 0.35, up: 0.1, hr: 0.35, per: 8, st: 2, lf: 'stem', ll: 0.2},
  Leontopodium: {
    head: 'rays', r: 0.02, n: 7, pw: 0.45, up: 0, hub: [0.72, 0.66, 0.34], hr: 0.36, st: 3, lf: 'rosette', ll: 0.45,
    lw: 0.2, lc: [0.42, 0.46, 0.36]
  },
  Rafinesquia: {
    head: 'rays', r: 0.02, n: 11, pw: 0.4, up: 0.25, hub: [0.92, 0.88, 0.7], hr: 0.15, per: 2, st: 2, lf: 'feather',
    ll: 0.3, lc: GREY
  },
  Centaurea: {
    head: 'rays', r: 0.019, n: 8, pw: 0.55, up: 0.35, hub: [0.2, 0.08, 0.5], hr: 0.3, per: 2, st: 2, lf: 'stem',
    ll: 0.3, lw: 0.06, lc: GREY
  },
  /* cups, bowls and saucers */
  'Papaver rhoeas': {
    r: 0.04, n: 4, pw: 1.1, up: 0.5, hub: [0.02, 0.015, 0.03], hr: 0.26, st: 3, lf: 'feather', ll: 0.3
  },
  'Papaver radicatum': {
    r: 0.02, n: 4, pw: 1.1, up: 0.5, hub: [0.6, 0.6, 0.1], st: 5, lf: 'rosette', ll: 0.35, lw: 0.25
  },
  Eschscholzia: {
    r: 0.028, n: 4, pw: 1.05, up: 0.75, hub: [0.95, 0.35, 0.02], st: 5, lf: 'feather', ll: 0.5, lc: [0.2, 0.32, 0.22]
  },
  Ranunculus: {r: 0.013, per: 5, st: 1, up: 0.4, lf: 'lobed', ll: 0.3},
  Trollius: {head: 'ball', r: 0.018, n: 6, st: 2, lf: 'lobed', ll: 0.35},
  Caltha: {r: 0.02, per: 4, st: 1, up: 0.3, lf: 'broad', ll: 0.4, lw: 0.9, lc: [0.07, 0.2, 0.05]},
  'Anemone nemorosa': {r: 0.018, n: 6, pw: 0.6, st: 5, up: 0.25, lf: 'lobed', ll: 0.5},
  'Anemone coronaria': {
    r: 0.028, n: 6, pw: 0.8, up: 0.4, hub: [0.04, 0.02, 0.08], hr: 0.3, st: 2, lf: 'feather', ll: 0.35
  },
  Pulsatilla: {r: 0.024, n: 6, pw: 0.6, up: 0.8, st: 4, lf: 'feather', ll: 0.45, lc: [0.26, 0.34, 0.22]},
  'Pulsatilla alpina': {r: 0.028, n: 6, pw: 0.6, up: 0.35, st: 3, lf: 'feather', ll: 0.5},
  Dryas: {r: 0.016, n: 7, pw: 0.6, up: 0.25, st: 6, lf: 'mat', ll: 0.6, lc: [0.1, 0.16, 0.08]},
  Crocus: {
    r: 0.03, n: 6, pw: 0.45, up: 1.15, hub: [0.95, 0.5, 0.05], hr: 0.16, st: 5, lf: 'strap', ll: 0.6, lw: 0.05,
    stem: 0.8
  },
  Geranium: {r: 0.018, per: 4, st: 2, up: 0.2, hub: [0.8, 0.75, 0.8], hr: 0.2, lf: 'lobed', ll: 0.3},
  Sphaeralcea: {head: 'spike', len: 0.62, w: 0.065, open: 1, fl: 'cup', st: 4, lf: 'stem', ll: 0.14, lw: 0.5, lc: GREY},
  Cycnium: {r: 0.034, pw: 1, up: 0.05, hub: [0.8, 0.75, 0.5], hr: 0.12, st: 4, lf: 'stem', ll: 0.25},
  Oenothera: {
    r: 0.038, n: 4, pw: 1.1, up: 0.2, hub: [0.85, 0.85, 0.35], hr: 0.16, st: 3, lf: 'rosette', ll: 0.5, lw: 0.3,
    lc: GREY
  },
  Borago: {
    r: 0.012, n: 5, pw: 0.5, up: 0.1, nod: 0.7, hub: [0.06, 0.03, 0.1], per: 6, st: 2, lf: 'broad', ll: 0.3, lw: 0.45,
    lc: [0.14, 0.22, 0.12]
  },
  Myosotis: {head: 'spray', r: 0.005, per: 9, st: 4, hub: GOLD, lf: 'rosette', ll: 0.4, lw: 0.25},
  'Chamaenerion latifolium': {
    head: 'spike', len: 0.45, w: 0.24, open: 1, fl: 'star', few: 4, st: 3, lf: 'stem', ll: 0.28, lw: 0.3,
    lc: [0.2, 0.3, 0.2]
  },
  Platycodon: {
    r: 0.03, n: 5, pw: 0.75, up: 0.45, hub: [0.8, 0.8, 0.75], hr: 0.12, per: 2, st: 2, lf: 'stem', ll: 0.14, lw: 0.5,
    lc: [0.14, 0.26, 0.16]
  },
  /* bells, and petals bent back */
  'Campanula rotundifolia': {head: 'bell', r: 0.0085, per: 4, st: 4, lf: 'stem', ll: 0.14, lw: 0.06, stem: 0.7},
  'Campanula barbata': {head: 'bell', r: 0.0105, per: 4, st: 2, lf: 'rosette', ll: 0.4, lw: 0.25},
  Hyacinthoides: {
    head: 'spike', fl: 'bell', side: 1, arch: 1, len: 0.42, w: 0.16, open: 1, st: 3, lf: 'strap', ll: 0.8, lw: 0.05,
    lc: [0.08, 0.22, 0.06]
  },
  Primula: {head: 'bell', r: 0.011, per: 7, top: 1, st: 2, lf: 'rosette', ll: 0.45, lw: 0.45},
  Geum: {head: 'bell', r: 0.0095, per: 3, top: 1, st: 3, hairs: 1, lf: 'feather', ll: 0.45},
  Erythronium: {
    r: 0.028, n: 6, pw: 0.3, up: 1, nod: 1, back: 1, hub: [0.4, 0.2, 0.45], hr: 0.12, st: 3, lf: 'broad', ll: 0.6,
    lw: 0.4, lc: [0.14, 0.2, 0.1]
  },
  Cyclamen: {
    r: 0.016, n: 5, pw: 0.42, up: 1.1, nod: 1, back: 1, hub: [0.6, 0.1, 0.35], hr: 0.2, st: 7, lf: 'mat', ll: 0.5,
    lc: [0.1, 0.18, 0.1]
  },
  /* its leaves are ivy's, marbled with silver, and come after the flower */
  'Cyclamen hederifolium': {
    r: 0.013, n: 5, pw: 0.36, up: 1.2, nod: 1, back: 1, hub: [0.55, 0.08, 0.35], hr: 0.24, st: 9, lf: 'mat', ll: 0.35,
    lc: [0.17, 0.25, 0.17]
  },
  Gloriosa: {
    r: 0.05, n: 6, pw: 0.22, up: 0.9, nod: 1, back: 1, c2: [0.98, 0.75, 0.1], hub: [0.9, 0.75, 0.1], hr: 0.1, per: 3,
    st: 1, lf: 'stem', ll: 0.2
  },
  Gentiana: {
    head: 'trumpet', r: 0.026, n: 5, long: 2, up: 1.1, st: 4, stem: 0.5, lf: 'rosette', ll: 0.6, lw: 0.5,
    hub: [0.03, 0.06, 0.3], hr: 0.4
  },
  /* spikes */
  Chamaenerion: {head: 'spike', len: 0.42, w: 0.15, fl: 'pea', st: 3, lf: 'stem', ll: 0.14, lw: 0.14, leaves: 7},
  /* a garden lupin gone wild: tall dense candles over a mound of leaf */
  'Lupinus polyphyllus': {
    head: 'spike', len: 0.52, w: 0.12, st: 7, fl: 'pea', dense: 1, pale: 0.25, lf: 'lobed', ll: 0.3,
      lc: [0.16, 0.29, 0.1], leaves: 6
  },
  Bulbinella: {head: 'spike', len: 0.3, w: 0.2, fl: 'star', dense: 1, st: 3, lf: 'strap', ll: 0.75, lw: 0.05},
  Aciphylla: {head: 'spike', len: 0.62, w: 0.14, fl: 'brush', dense: 1, st: 1, lf: 'sword', ll: 0.62, lw: 0.05,
    leaves: 13, lc: [0.5, 0.42, 0.12], stem: 2.2},
  'Ranunculus lyallii': {r: 0.034, n: 8, pw: 0.75, up: 0.25, hub: [0.85, 0.75, 0.1], hr: 0.34, per: 7, st: 3, lf: 'broad',
    ll: 0.24, lw: 0.95, lc: [0.12, 0.27, 0.08], stem: 1.3},
  Celmisia: {head: 'rays', r: 0.036, n: 15, pw: 0.3, up: 0.08, hr: 0.32, st: 4, lf: 'sword', ll: 0.85, lw: 0.1,
    lc: [0.4, 0.46, 0.38], leaves: 8},
  Gentianella: {r: 0.017, n: 5, pw: 0.85, up: 0.4, hub: [0.7, 0.75, 0.5], hr: 0.25, per: 7, st: 2, lf: 'rosette',
    ll: 0.3, lw: 0.25},
  Libertia: {r: 0.016, n: 3, pw: 1.1, up: 0.15, hub: [0.9, 0.7, 0.2], hr: 0.25, per: 5, st: 3, lf: 'sword', ll: 0.8,
    lw: 0.045},
  Ficinia: {head: 'spike', len: 0.22, w: 0.12, fl: 'brush', dense: 1, st: 2, lf: 'strap', ll: 0.95, lw: 0.035,
    lc: [0.62, 0.42, 0.08], leaves: 9},
  Austroderia: {head: 'silver'},
  Lupinus: {
    head: 'spike', len: 0.42, w: 0.13, st: 3, fl: 'pea', pale: 0.25, lf: 'lobed', ll: 0.28, lc: [0.17, 0.28, 0.18]
  },
  Digitalis: {
    head: 'spike', len: 0.5, w: 0.13, fl: 'bell', side: 1, st: 2, pale: 0.2, lf: 'rosette', ll: 0.25, lw: 0.4
  },
  Solidago: {head: 'spike', len: 0.32, w: 0.5, arms: 6, st: 3, fl: 'brush', lf: 'stem', ll: 0.12, lw: 0.16, leaves: 7},
  /* a rosette of thick grey leaves, and a stem that branches */
  Aloe: {
    head: 'spike', len: 0.26, w: 0.2, arms: 3, fl: 'bell', st: 1, lf: 'rosette', ll: 0.62, lw: 0.2, lc: [0.24, 0.32, 0.24], stem: 1.2
  },
  Kniphofia: {
    head: 'spike', len: 0.2, w: 0.28, fl: 'bell', c2: [0.95, 0.75, 0.12], st: 3, dense: 1, lf: 'strap', ll: 0.75,
    lw: 0.05
  },
  Leonotis: {head: 'spike', len: 0.6, w: 0.062, whorls: 4, fl: 'brush', st: 2, lf: 'stem', ll: 0.12, lw: 0.4},
  Asphodelus: {
    head: 'spike', len: 0.42, w: 0.2, arms: 3, open: 1, fl: 'star', st: 1, lf: 'strap', ll: 0.5, lw: 0.05, stem: 1.2
  },
  Drimia: {head: 'spike', len: 0.5, w: 0.07, fl: 'star', st: 2, dense: 1, lf: 'none', stem: 1.2, sc: [0.3, 0.2, 0.16]},
  'Castilleja miniata': {head: 'spike', len: 0.28, w: 0.2, fl: 'brush', st: 4, lf: 'stem', ll: 0.18, lw: 0.16},
  Castilleja: {head: 'spike', len: 0.5, w: 0.2, fl: 'brush', pale: 0.5, st: 4, lf: 'feather', ll: 0.35},
  Penstemon: {
    head: 'spike', len: 0.55, w: 0.08, fl: 'bell', open: 1, st: 4, lf: 'rosette', ll: 0.25, lw: 0.35, lc: GREY
  },
  Pedicularis: {head: 'spike', len: 0.6, w: 0.26, fl: 'brush', dense: 1, st: 2, wool: 1, lf: 'feather', ll: 0.5},
  Bistorta: {head: 'spike', len: 0.42, w: 0.1, fl: 'brush', dense: 1, st: 5, lf: 'stem', ll: 0.3, lw: 0.16},
  Liatris: {head: 'spike', len: 0.55, w: 0.08, fl: 'brush', dense: 1, st: 5, lf: 'stem', ll: 0.2, lw: 0.05, leaves: 6},
  'Gentiana lutea': {
    head: 'spike', len: 0.5, w: 0.13, whorls: 5, fl: 'star', st: 1, lf: 'broad', ll: 0.25, lw: 0.5,
    lc: [0.16, 0.28, 0.14], stem: 1.8
  },
  Brassica: {
    head: 'spike', len: 0.26, w: 0.5, fl: 'cup', arms: 3, st: 3, lf: 'broad', ll: 0.22, lw: 0.45, lc: [0.15, 0.3, 0.15]
  },
  Cardamine: {head: 'spike', len: 0.32, w: 0.28, fl: 'cup', open: 1, st: 4, lf: 'rosette', ll: 0.3, lw: 0.3},
  /* umbels and balls */
  Ferula: {head: 'umbel', r: 0.09, per: 6, rays: 8, dome: 0.55, st: 1, lf: 'feather', ll: 0.35, stem: 2, leaves: 5},
  Patrinia: {head: 'umbel', r: 0.05, per: 5, rays: 7, dome: 0.15, flat: 1, st: 2, lf: 'stem', ll: 0.18, lw: 0.25},
  'Primula japonica': {
    head: 'spike', len: 0.5, w: 0.16, whorls: 3, fl: 'cup', st: 2, lf: 'rosette', ll: 0.5, lw: 0.4,
    lc: [0.14, 0.3, 0.09]
  },
  Lycoris: {head: 'spider', r: 0.07, n: 8, st: 3, lf: 'none', sc: [0.24, 0.3, 0.12]},
  'Crinum asiaticum': {head: 'spider', r: 0.11, n: 9, st: 2, lf: 'strap', ll: 0.95, lw: 0.12, stem: 1.6, leaves: 7},
  Hymenocallis: {head: 'spider', r: 0.1, n: 7, st: 2, lf: 'strap', ll: 0.95, lw: 0.1, stem: 1.6, leaves: 7},
  Lasthenia: {head: 'rays', r: 0.02, n: 10, st: 5, lf: 'stem', ll: 0.2, lw: 0.06},
  Erigeron: {head: 'rays', r: 0.032, n: 18, st: 3, lf: 'rosette', ll: 0.4, lw: 0.3},
  Clarkia: {r: 0.035, n: 4, pw: 1, up: 0.6, hub: [0.7, 0.05, 0.15], hr: 0.5, per: 2, st: 3, lf: 'stem', ll: 0.18, lw: 0.14},
  Trifolium: {head: 'ball', r: 0.016, n: 8, per: 2, st: 4, lf: 'lobed', ll: 0.35},
  Knautia: {head: 'ball', r: 0.019, n: 8, flat: 0.6, per: 2, st: 2, lf: 'rosette', ll: 0.25, lw: 0.25},
  Monarda: {head: 'ball', r: 0.03, n: 9, shag: 1, per: 2, st: 4, lf: 'stem', ll: 0.12, lw: 0.35},
  Scadoxus: {head: 'ball', r: 0.085, n: 16, thin: 1, st: 1, lf: 'broad', ll: 0.6, lw: 0.35, stem: 1.6},
  Eriophorum: {head: 'cotton', r: 0.024, n: 5, per: 3, st: 4, lf: 'strap', ll: 0.6, lw: 0.03},
  /* one round tuft to a stem */
  'Eriophorum scheuchzeri': {head: 'cotton', r: 0.022, n: 7, per: 1, st: 6, lf: 'strap', ll: 0.35, lw: 0.03},
  /* trumpets, lilies, irises, a hood */
  'Crinum macowanii': {
    head: 'trumpet', r: 0.05, n: 6, long: 2.2, up: 0.6, nod: 0.7, per: 4, top: 1, st: 1, lf: 'strap', ll: 0.8, lw: 0.1,
    stem: 1.5, hub: [0.9, 0.6, 0.7], hr: 0.12
  },
  Pancratium: {
    head: 'trumpet', r: 0.045, n: 6, long: 1.5, up: 0.35, per: 3, top: 1, st: 1, lf: 'strap', ll: 0.8, lw: 0.06,
    lc: GREY, hub: [0.95, 0.95, 0.85], hr: 0.3
  },
  Narcissus: {
    head: 'trumpet', r: 0.03, n: 6, long: 1, up: 0.1, nod: 0.35, st: 4, lf: 'strap', ll: 0.85, lw: 0.05,
    lc: [0.14, 0.28, 0.16], hub: [0.98, 0.72, 0.06], hr: 0.42, crown: 1
  },
  Hemerocallis: {
    head: 'trumpet', r: 0.05, n: 6, long: 1.6, up: 0.55, per: 2, st: 3, lf: 'strap', ll: 0.85, lw: 0.04,
    hub: [0.95, 0.5, 0.05], hr: 0.16, leaves: 6
  },
  Iris: {head: 'iris', r: 0.05, per: 1, st: 3, lf: 'sword', ll: 0.9, lw: 0.055, lc: [0.13, 0.28, 0.12]},
  /* the Cape (fynbos.js): daisies that open to the sun, an arum lily, tall watsonias, blue squill-like spikes */
  Dimorphotheca: {head: 'rays', r: 0.03, n: 8, pw: 0.54, up: 0.12, hub: [0.24, 0.12, 0.2], hr: 0.32, st: 3, lf: 'stem', ll: 0.3},
  'Dimorphotheca sinuata': {head: 'rays', r: 0.03, n: 8, pw: 0.56, up: 0.12, hub: [0.2, 0.09, 0.03], hr: 0.32, st: 3, lf: 'stem', ll: 0.3},
  Ursinia: {head: 'rays', r: 0.022, n: 7, pw: 0.6, up: 0.15, hub: [0.4, 0.14, 0.03], hr: 0.42, st: 3, lf: 'feather', ll: 0.35},
  Heliophila: {r: 0.012, n: 4, pw: 0.9, up: 0.15, hub: [0.9, 0.9, 0.8], hr: 0.3, per: 3, st: 2, lf: 'stem', ll: 0.2, lw: 0.08},
  Cotula: {head: 'ball', r: 0.012, st: 5, lf: 'feather', ll: 0.4},
  Zantedeschia: {head: 'hood', r: 0.055, st: 3, lf: 'broad', ll: 0.8, lw: 0.5, lc: [0.08, 0.24, 0.06]},
  Watsonia: {head: 'spike', len: 0.4, w: 0.12, fl: 'star', few: 8, st: 4, lf: 'sword', ll: 0.6, lw: 0.05, lc: [0.14, 0.27, 0.1]},
  Sparaxis: {r: 0.024, n: 6, pw: 0.6, up: 0.5, hub: [0.9, 0.75, 0.2], per: 2, st: 3, lf: 'sword', ll: 0.6, lw: 0.06},
  'Senecio elegans': {head: 'rays', r: 0.016, n: 9, pw: 0.45, up: 0.1, hr: 0.45, per: 4, st: 3, lf: 'feather', ll: 0.25, lc: [0.14, 0.26, 0.1]},
  Aristea: {head: 'spike', len: 0.42, w: 0.085, fl: 'cup', dense: 1, st: 3, lf: 'sword', ll: 0.6, lw: 0.045, lc: [0.12, 0.24, 0.1]},
  Agapanthus: {head: 'umbel', r: 0.055, per: 1, rays: 9, dome: 0.7, st: 2, lf: 'strap', ll: 0.5, lw: 0.07, lc: [0.11, 0.24, 0.08]},
  'Gladiolus carneus': {head: 'trumpet', r: 0.03, n: 6, long: 1.4, up: 0.5, per: 4, st: 2, lf: 'sword', ll: 0.7, lw: 0.05},
  Haemanthus: {head: 'brush', r: 0.035, st: 2, lf: 'none', sc: [0.55, 0.1, 0.06]},
  Lysichiton: {head: 'hood', r: 0.05, st: 1, lf: 'broad', ll: 1.1, lw: 0.42, lc: [0.16, 0.36, 0.08]},
  Miscanthus: {head: 'silver'},
  /* more flowers of the land (plenty.js) */
  Rudbeckia: {head: 'rays', r: 0.034, n: 11, pw: 0.36, up: -0.12, hub: [0.07, 0.035, 0.02], hr: 0.36, cone: 1, st: 3, lf: 'stem', ll: 0.25},
  Aspilia: {head: 'rays', r: 0.024, n: 9, pw: 0.5, up: 0.08, hr: 0.38, per: 4, st: 2, lf: 'stem', ll: 0.2, lw: 0.35},
  Borrichia: {head: 'rays', r: 0.022, n: 9, pw: 0.5, up: 0.08, hr: 0.45, per: 3, st: 3, lf: 'stem', ll: 0.18, lw: 0.3, lc: GREY, leaves: 7},
  /* each ray has a white tip */
  Layia: {head: 'rays', r: 0.026, n: 9, pw: 0.6, up: 0.06, hub: [0.85, 0.55, 0.05], hr: 0.34, c2: [0.97, 0.96, 0.9], st: 4, lf: 'feather', ll: 0.3},
  Gutenbergia: {head: 'ball', r: 0.011, n: 7, per: 6, st: 3, lf: 'stem', ll: 0.22, lw: 0.35, lc: GREY},
  Pentanisia: {head: 'umbel', r: 0.02, per: 2, rays: 6, dome: 0.3, st: 4, lf: 'stem', ll: 0.3, lw: 0.2},
  Achillea: {head: 'umbel', r: 0.034, per: 2, rays: 7, dome: 0.12, flat: 1, st: 3, lf: 'feather', ll: 0.4, lc: [0.17, 0.26, 0.13]},
  Filipendula: {head: 'umbel', r: 0.05, per: 3, rays: 7, dome: 0.7, st: 2, lf: 'feather', ll: 0.3, leaves: 5},
  Asclepias: {head: 'ball', r: 0.035, n: 11, per: 3, st: 2, lf: 'broad', ll: 0.2, lw: 0.5, lc: [0.16, 0.28, 0.14], leaves: 6},
  Dipterostemon: {head: 'ball', r: 0.02, n: 7, st: 3, lf: 'strap', ll: 0.6, lw: 0.03},
  Tacca: {head: 'spider', r: 0.05, n: 8, st: 1, lf: 'lobed', ll: 0.6, sc: [0.2, 0.26, 0.12]},
  /* boat-shaped red bracts, one over the other, among leaves like a banana's */
  /* Borneo (borneo.js) */
  Cheilocostus: {head: 'spike', len: 0.2, w: 0.36, fl: 'cup', few: 5, dense: 1, c2: [0.6, 0.07, 0.06], st: 2, lf: 'broad', ll: 0.3,
    lw: 0.3, lc: [0.1, 0.28, 0.07], leaves: 7},
  Arundina: {head: 'cup', r: 0.032, n: 5, per: 2, st: 5, pw: 0.6, up: 0.35, hub: [0.55, 0.1, 0.42], lf: 'sword', ll: 0.3, lw: 0.07,
    lc: [0.16, 0.32, 0.09]},
  Ixora: {head: 'cup', r: 0.05, n: 9, per: 3, st: 3, pw: 0.4, up: 0.5, hub: [0.8, 0.2, 0.06], lf: 'broad', ll: 0.26, lw: 0.4, lc: [0.06,
    0.2, 0.05]},
  Heliconia: {head: 'spike', len: 0.34, w: 0.2, fl: 'pea', few: 7, dense: 1, c2: [0.95, 0.75, 0.12], st: 1, lf: 'broad', ll: 0.85, lw: 0.26, lc: [0.09, 0.26, 0.06], leaves: 6},
  Lythrum: {head: 'spike', len: 0.42, w: 0.09, fl: 'star', dense: 1, st: 4, lf: 'stem', ll: 0.12, lw: 0.2, leaves: 7},
  Dactylorhiza: {head: 'spike', len: 0.36, w: 0.2, fl: 'brush', dense: 1, pale: 0.3, st: 1, lf: 'strap', ll: 0.45, lw: 0.1},
  Aconitum: {head: 'spike', len: 0.38, w: 0.12, fl: 'bell', open: 1, st: 2, lf: 'lobed', ll: 0.25, leaves: 6},
  Stachytarpheta: {head: 'spike', len: 0.42, w: 0.035, fl: 'star', few: 5, st: 5, lf: 'stem', ll: 0.16, lw: 0.45, sc: [0.14, 0.24, 0.1]},
  Oxyria: {head: 'spike', len: 0.5, w: 0.12, fl: 'brush', dense: 1, st: 3, lf: 'rosette', ll: 0.45, lw: 0.8, lc: [0.18, 0.28, 0.1]},
  Dalea: {head: 'spike', len: 0.14, w: 0.3, fl: 'brush', dense: 1, st: 5, lf: 'feather', ll: 0.18, leaves: 6},
  Sidalcea: {head: 'spike', len: 0.45, w: 0.14, open: 1, fl: 'cup', st: 3, lf: 'lobed', ll: 0.3},
  Spathoglottis: {head: 'spray', r: 0.018, per: 5, st: 2, lf: 'strap', ll: 0.9, lw: 0.08, lc: [0.13, 0.28, 0.08]},
  /* the red centre of Australia (redcentre.js): paper daisies, a fried egg on a stalk, a fat furry spike, a blue ball */
  Rhodanthe: {head: 'rays', r: 0.022, n: 11, pw: 0.5, up: 0.12, hub: [0.85, 0.55, 0.05], hr: 0.42, st: 6, lf: 'stem', ll: 0.22, lw: 0.14, lc: GREY},
  Schoenia: {head: 'rays', r: 0.02, n: 10, pw: 0.55, up: 0.15, hub: [0.9, 0.66, 0.12], hr: 0.4, per: 3, st: 4, lf: 'rosette', ll: 0.3, lw: 0.2, lc: GREY},
  Polycalymma: {head: 'rays', r: 0.026, n: 10, pw: 0.6, up: 0.04, hub: [0.96, 0.7, 0.06], hr: 0.62, st: 5, lf: 'stem', ll: 0.24, lw: 0.1, lc: GREY},
  Ptilotus: {head: 'spike', len: 0.3, w: 0.3, fl: 'brush', dense: 1, pale: 0.35, st: 4, lf: 'rosette', ll: 0.25, lw: 0.4, lc: [0.22, 0.28, 0.16]},
  Trichodesma: {r: 0.014, n: 5, pw: 0.75, up: 0.15, nod: 0.5, hub: [0.9, 0.86, 0.75], hr: 0.2, per: 6, st: 3, lf: 'stem', ll: 0.2, lw: 0.25, lc: GREY},
  Brunonia: {head: 'ball', r: 0.013, n: 9, st: 4, lf: 'rosette', ll: 0.35, lw: 0.2, lc: GREY},
  /* the steppe (steppe.js): a tulip is a goblet of six petals that stand up and come to a point, over two or three broad
     grey-green leaves */
  Tulipa: {r: 0.036, n: 6, pw: 0.72, up: 1.12, hub: [0.12, 0.08, 0.05], hr: 0.2, st: 4, lf: 'strap', ll: 0.62, lw: 0.17, lc: [0.25, 0.36, 0.27]},
  'Tulipa patens': {r: 0.022, n: 6, pw: 0.5, up: 0.45, hub: [0.94, 0.74, 0.12], hr: 0.42, st: 4, lf: 'strap', ll: 0.7, lw: 0.08, lc: [0.24, 0.34, 0.24]},
  Adonis: {r: 0.026, n: 11, pw: 0.42, up: 0.35, hub: [0.9, 0.66, 0.06], hr: 0.32, st: 5, lf: 'feather', ll: 0.45, lc: [0.17, 0.33, 0.1]},
  Salvia: {head: 'spike', len: 0.5, w: 0.07, fl: 'pea', whorls: 1, st: 5, lf: 'rosette', ll: 0.3, lw: 0.35, lc: [0.2, 0.28, 0.16]},
  Phlomoides: {head: 'spike', len: 0.42, w: 0.11, fl: 'cup', whorls: 1, open: 1, st: 2, lf: 'broad', ll: 0.3, lw: 0.6, lc: [0.18, 0.28, 0.14]},
  Galium: {head: 'spike', len: 0.5, w: 0.13, fl: 'brush', dense: 1, st: 5, lf: 'stem', ll: 0.1, lw: 0.1, leaves: 8},
  Goniolimon: {head: 'umbel', r: 0.04, per: 4, rays: 7, dome: 0.35, st: 2, lf: 'rosette', ll: 0.35, lw: 0.35, lc: [0.24, 0.34, 0.24]},
  Galatella: {head: 'rays', r: 0.014, n: 9, pw: 0.32, up: 0.1, hub: [0.85, 0.66, 0.2], hr: 0.42, per: 8, st: 3, lf: 'stem', ll: 0.18, lw: 0.12, lc: GREY},
  /* Patagonia (patagonia.js) */
  Olsynium: {r: 0.02, n: 6, pw: 0.6, up: 0.75, nod: 0.6, hub: [0.8, 0.5, 0.3], hr: 0.2, st: 4, lf: 'strap', ll: 0.8, lw: 0.03},
  Chloraea: {head: 'spike', len: 0.42, w: 0.16, fl: 'cup', few: 5, open: 1, c2: [0.45, 0.62, 0.3], st: 2, lf: 'rosette', ll: 0.4, lw: 0.25, lc: [0.2, 0.34, 0.14]},
  Alstroemeria: {r: 0.026, n: 6, pw: 0.6, up: 0.5, hub: [0.6, 0.3, 0.05], hr: 0.2, st: 4, lf: 'rosette', ll: 0.7, lw: 0.25, lc: [0.2, 0.32, 0.18]},
  Codonorchis: {r: 0.022, n: 5, pw: 0.55, up: 0.2, hub: [0.8, 0.6, 0.75], hr: 0.25, st: 3, lf: 'broad', ll: 0.35, lw: 0.6, lc: [0.14, 0.3, 0.1]},
  /* lilies: a turk's cap that hangs with its petals rolled back, a cup held up to the sky, a great open trumpet */
  Lilium: {r: 0.03, n: 6, pw: 0.34, up: 1, nod: 1, back: 1, hub: [0.5, 0.2, 0.1], hr: 0.14, per: 5, st: 1, lf: 'stem', ll: 0.16, lw: 0.25, leaves: 7},
  'Lilium philadelphicum': {r: 0.036, n: 6, pw: 0.45, up: 0.8, hub: [0.3, 0.07, 0.02], hr: 0.2, st: 2, lf: 'stem', ll: 0.18, lw: 0.14, leaves: 6},
  'Lilium auratum': {
    head: 'trumpet', r: 0.085, n: 6, long: 1.2, up: 0.3, nod: 0.5, per: 3, st: 1, lf: 'stem', ll: 0.16, lw: 0.22, hub: [0.95, 0.72, 0.2], hr: 0.4, leaves: 7
  },
  Datura: {head: 'trumpet', r: 0.06, n: 5, long: 1.7, up: 0.5, st: 3, lf: 'broad', ll: 0.36, lw: 0.7, lc: GREY, hub: [0.85, 0.88, 0.75], hr: 0.2},
  Kallstroemia: {r: 0.026, n: 5, pw: 0.95, up: 0.2, hub: [0.85, 0.2, 0.04], hr: 0.3, per: 2, st: 4, lf: 'feather', ll: 0.35},
  Senna: {r: 0.014, n: 5, pw: 0.75, up: 0.3, hub: [0.4, 0.2, 0.05], hr: 0.25, per: 5, st: 3, lf: 'feather', ll: 0.3, lc: GREY},
  'Saxifraga hirculus': {r: 0.015, n: 5, pw: 0.65, up: 0.3, hub: [0.9, 0.6, 0.08], st: 4, lf: 'stem', ll: 0.3, lw: 0.1},
  Sisyrinchium: {r: 0.013, n: 6, pw: 0.6, up: 0.25, hub: [0.95, 0.8, 0.1], hr: 0.35, per: 2, st: 5, lf: 'sword', ll: 0.85, lw: 0.03},
  /* the tall herbs of Kamchatka: leaves as broad as a tray up the whole stem, and flat or foaming heads over them */
  'Filipendula camtschatica': {
    head: 'umbel', r: 0.12, per: 3, rays: 8, dome: 0.45, st: 3, lf: 'lobed', ll: 0.26, leaves: 8, stem: 1.6, lc: [0.11, 0.24, 0.05]
  },
  'Jacobaea cannabifolia': {
    head: 'umbel', r: 0.1, per: 4, rays: 8, dome: 0.2, flat: 1, st: 3, lf: 'stem', ll: 0.2, lw: 0.3, leaves: 9, stem: 1.5, lc: [0.12, 0.23, 0.06]
  },
  Heracleum: {head: 'umbel', r: 0.13, per: 3, rays: 9, dome: 0.22, flat: 1, st: 2, lf: 'lobed', ll: 0.36, leaves: 6, stem: 2, lc: [0.13, 0.26, 0.06]},
  Fritillaria: {head: 'bell', r: 0.017, per: 4, top: 1, st: 3, lf: 'stem', ll: 0.3, lw: 0.26, leaves: 6, lc: [0.12, 0.25, 0.07]},
  'Lilium debile': {
    r: 0.034, n: 6, pw: 0.42, up: 0.5, nod: 0.7, back: 1, hub: [0.4, 0.1, 0.02], hr: 0.16, per: 2, st: 2, lf: 'stem', ll: 0.26, lw: 0.26, leaves: 7
  }
};

/* CUSHIONS. body: pad (a tight dome, moss campion), heath (wiry sprays that stand up), dome (a rounded bushlet), leafy
   (low leaves in layers), runner (shoots over the ground), blades (a tuft of fine ones), puffs (lichen); lc: its own
   colour; fl: what it bears: dots, stars, spikes, balls on stalks, trumpets, cups, rays, berries, or none; nf: how
   many; stone: it sits on a stone; red: how much of its bloom's colour is in its leaf */
const CBASE = {body: 'leafy', lc: GREEN, fl: 'dots', nf: 7, fr: 0.012, stone: 0, red: 0, hub: GOLD};
const CUSHION = {
  /* the heaths of the Cape (fynbos.js), and the sour figs of its dunes */
  Erica: {body: 'heath', lc: [0.12, 0.17, 0.06], fl: 'spikes', nf: 11},
  Carpobrotus: {body: 'runner', lc: [0.17, 0.27, 0.09], fl: 'rays', nf: 5, fr: 0.036, big: 1, fleshy: 1},
  Drosanthemum: {body: 'pad', lc: [0.22, 0.3, 0.13], fl: 'rays', nf: 16, fr: 0.014, red: 0.1},
  'Oxalis pes-caprae': {lc: [0.16, 0.34, 0.08], fl: 'cups', nf: 6, fr: 0.017, stalk: 1},
  Calluna: {body: 'heath', lc: [0.1, 0.11, 0.05], fl: 'spikes', nf: 9},
  'Rhododendron camtschaticum': {lc: [0.12, 0.22, 0.06], fl: 'cups', nf: 8, fr: 0.02, big: 1, red: 0.1},
  Phyllodoce: {lc: [0.07, 0.15, 0.05], fl: 'dots', nf: 13, fr: 0.011},
  Lavandula: {body: 'dome', lc: [0.26, 0.32, 0.24], fl: 'spikes', nf: 13, long: 0.75},
  Saxifraga: {body: 'pad', lc: [0.1, 0.21, 0.06], fl: 'stars', nf: 18, fr: 0.011, stone: 0.3, red: 0.04},
  Silene: {body: 'pad', lc: [0.1, 0.22, 0.05], fl: 'dots', nf: 17, fr: 0.0095, stone: 0.5, red: 0.03},
  'Vaccinium vitis-idaea': {lc: [0.05, 0.13, 0.035], fl: 'berries', nf: 7, fr: 0.009},
  'Vaccinium myrtillus': {lc: [0.24, 0.13, 0.05], fl: 'none', red: 0.35},
  Rubus: {lc: [0.16, 0.2, 0.06], fl: 'berries', nf: 4, fr: 0.013, big: 1},
  Ipomoea: {body: 'runner', lc: [0.1, 0.26, 0.07], fl: 'trumpets', nf: 4, fr: 0.032, big: 1},
  Vigna: {body: 'runner', lc: [0.13, 0.3, 0.07], fl: 'cups', nf: 5, fr: 0.014},
  Canavalia: {body: 'runner', lc: [0.12, 0.28, 0.08], fl: 'cups', nf: 4, fr: 0.017, big: 1, fleshy: 1},
  Tribulus: {body: 'runner', lc: [0.17, 0.27, 0.12], fl: 'cups', nf: 5, fr: 0.02},
  Abronia: {body: 'runner', lc: [0.2, 0.28, 0.14], fl: 'balls', nf: 5, fr: 0.026},
  Armeria: {body: 'blades', lc: [0.12, 0.24, 0.08], fl: 'balls', nf: 8, fr: 0.014, stalk: 1, stone: 0.35},
  Thymbra: {body: 'dome', lc: [0.18, 0.23, 0.13], fl: 'balls', nf: 10, fr: 0.012},
  Wollastonia: {lc: [0.09, 0.2, 0.05], fl: 'rays', nf: 5, fr: 0.018, big: 1}, Cladonia: {body: 'puffs', fl: 'none'},
  Polytrichum: {body: 'pad', lc: [0.09, 0.2, 0.045], fl: 'none'},
  Racomitrium: {body: 'pad', lc: [0.3, 0.35, 0.24], fl: 'none'},
  'Trifolium repens': {lc: [0.11, 0.29, 0.07], fl: 'balls', nf: 5, fr: 0.011, stalk: 1},
  Antennaria: {lc: [0.3, 0.36, 0.27], fl: 'balls', nf: 4, fr: 0.009, stalk: 1},
  Potentilla: {body: 'runner', lc: [0.22, 0.3, 0.16], fl: 'cups', nf: 4, fr: 0.012},
  Bellis: {lc: [0.1, 0.26, 0.06], fl: 'rays', nf: 6, fr: 0.011, stalk: 1},
  Plantago: {body: 'blades', lc: [0.11, 0.25, 0.07], fl: 'spikes', nf: 5, long: 0.5},
  Oxalis: {lc: [0.14, 0.33, 0.08], fl: 'stars', nf: 4, fr: 0.009},
  Empetrum: {lc: [0.1, 0.2, 0.06], fl: 'berries', nf: 5, fr: 0.006},
  'Salix herbacea': {lc: [0.14, 0.3, 0.07], fl: 'none'}, Hylocomium: {body: 'pad', lc: [0.22, 0.27, 0.07], fl: 'none'},
  Fragaria: {lc: [0.1, 0.27, 0.06], fl: 'berries', nf: 4, fr: 0.008},
  Ptilotus: {body: 'dome', lc: [0.36, 0.38, 0.31], fl: 'balls', nf: 11, fr: 0.013},
  Rhodanthe: {body: 'dome', lc: [0.24, 0.3, 0.18], fl: 'rays', nf: 13, fr: 0.017},
  Calandrinia: {body: 'runner', lc: [0.2, 0.3, 0.12], fl: 'cups', nf: 8, fr: 0.02, fleshy: 1},
  /* the Altiplano (altiplano.js): cushions of a bog and of stony ground, and a cactus that grows as a cushion */
  Distichia: {body: 'pad', lc: [0.17, 0.36, 0.06], fl: 'none'}, Oxychloe: {body: 'pad', lc: [0.26, 0.38, 0.1], fl: 'stars', nf: 5, fr: 0.012},
  Bolax: {body: 'pad', lc: [0.24, 0.38, 0.1], fl: 'none', stone: 0.2},
  Calceolaria: {body: 'pad', lc: [0.12, 0.26, 0.08], fl: 'cups', nf: 9, fr: 0.022, stalk: 1},
  'Oxalis laciniata': {body: 'pad', lc: [0.28, 0.34, 0.26], fl: 'cups', nf: 7, fr: 0.022},
  Perezia: {body: 'pad', lc: [0.2, 0.3, 0.13], fl: 'rays', nf: 9, fr: 0.017},
  Gunnera: {lc: [0.12, 0.27, 0.07], fl: 'berries', nf: 3, fr: 0.008},
  Pycnophyllum: {body: 'pad', lc: [0.42, 0.44, 0.13], fl: 'none', stone: 0.3},
  Cumulopuntia: {body: 'pad', lc: [0.4, 0.39, 0.17], fl: 'cups', nf: 5, fr: 0.03},
  Nototriche: {body: 'pad', lc: [0.32, 0.37, 0.26], fl: 'cups', nf: 9, fr: 0.017, stone: 0.2},
  Werneria: {body: 'pad', lc: [0.16, 0.33, 0.07], fl: 'rays', nf: 10, fr: 0.014},
  /* New Zealand (aotearoa.js) */
  Raoulia: {body: 'pad', lc: [0.36, 0.4, 0.27], fl: 'dots', nf: 14, fr: 0.007},
    Leucogenes: {body: 'pad', lc: [0.44, 0.48, 0.38], fl: 'stars', nf: 9, fr: 0.017, stone: 0.4},
  Disphyma: {body: 'runner', lc: [0.24, 0.3, 0.1], fl: 'rays', nf: 10, fr: 0.012, fleshy: 1},
  Gentiana: {body: 'pad', lc: [0.2, 0.34, 0.08], fl: 'stars', nf: 9, fr: 0.012},
  Swainsona: {body: 'runner', lc: [0.26, 0.32, 0.24], fl: 'peas', nf: 4, fr: 0.034, big: 1},
  Sesuvium: {body: 'runner', lc: [0.2, 0.28, 0.08], fl: 'stars', nf: 4, fr: 0.01, fleshy: 1},
  /* more of the land (plenty.js) */
  'Trifolium alpinum': {lc: [0.12, 0.26, 0.08], fl: 'balls', nf: 7, fr: 0.014, stalk: 1},
  Commelina: {body: 'runner', lc: [0.12, 0.3, 0.07], fl: 'cups', nf: 5, fr: 0.013},
  Euphorbia: {body: 'dome', lc: [0.2, 0.32, 0.15], fl: 'dots', nf: 8, fr: 0.008},
  Sphagneticola: {body: 'runner', lc: [0.09, 0.27, 0.05], fl: 'rays', nf: 5, fr: 0.014},
  Pectis: {body: 'pad', lc: [0.16, 0.27, 0.07], fl: 'rays', nf: 12, fr: 0.009},
  Zinnia: {body: 'dome', lc: [0.28, 0.34, 0.2], fl: 'rays', nf: 9, fr: 0.013},
  Cerastium: {body: 'pad', lc: [0.28, 0.35, 0.22], fl: 'stars', nf: 9, fr: 0.011},
  Derris: {body: 'runner', lc: [0.07, 0.22, 0.05], fl: 'dots', nf: 6, fr: 0.01, big: 1},
  /* the Antarctic (antarctic.js): mosses, lichens and a seaweed, that bear nothing */
  Colobanthus: {body: 'pad', lc: [0.27, 0.42, 0.11], fl: 'none'}, Sanionia: {body: 'pad', lc: [0.36, 0.42, 0.1], fl: 'none'},
  Usnea: {body: 'puffs', fl: 'none'}, Rusavskia: {body: 'pad', lc: [0.72, 0.31, 0.04], fl: 'none'},
  Prasiola: {body: 'pad', lc: [0.09, 0.28, 0.08], fl: 'none'},
  /* the steppe: wormwood, a grey bushlet of fine wands that takes the colour of its season; glasswort, jointed stems without a leaf */
  Artemisia: {body: 'heath', lc: [0.4, 0.45, 0.37], fl: 'spikes', nf: 6, red: 0.65, dry: 1},
  Salicornia: {body: 'heath', lc: [0.24, 0.38, 0.13], fl: 'none', red: 0.92}
};

const frames = new Map();
/* the frame of a low plant */
export function habit(def) {
  let build = frames.get(def);
  if (build) return build;
  const genus = def.latin.split(' ')[0],
    pick = table => table[def.latin] || table[genus];
  build =
    def.kind === 'grass'
      ? {...GBASE, ...GRASS[GKIND[def.latin] || GKIND[genus] || 'poa']}
      : def.kind === 'reed'
        ? {...(pick(REED) || REED.Phragmites)}
        : def.kind === 'cushion'
          ? {...CBASE, ...pick(CUSHION)}
          : {...FBASE, ...(pick(FLOWER) || {})};
  if (def.fl) build.fl = def.fl;
  frames.set(def, build);
  return build;
}

/* a stroke from a through m to b */
const stroke = (
  rank, start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent = 0.3, glow = 0, grow = 0,
  from = 0, reach = 1, normal = undefined
) =>
  lentBrush(
    rank, start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow, grow, from, reach, normal
  );
/* a small dab round c: r its half-size */
const dab = (rank, centre, r, c1, c2, sway, shape = 3, flat = 0, glow = 0.3, grow = 0.5, from = 0, reach = 1) => {
  const halfHeight = r * (flat || 0.8);
  stroke(
    rank, [centre[0] - r * 0.2, centre[1] - halfHeight, centre[2]], centre,
    [centre[0] + r * 0.2, centre[1] + halfHeight, centre[2]], r * 1.9, c1, c2, shape, 0.25, sway, sway, 0.3, glow, grow,
    from, reach
  );
};
/* two ways across an axis */
function across(axis) {
  const side = norm(Math.abs(axis[1]) > 0.9 ? [1, -axis[0] / (axis[1] || 1), 0] : [axis[2], 0, -axis[0]]);
  return [
    side,
    [
      axis[1] * side[2] - axis[2] * side[1], axis[2] * side[0] - axis[0] * side[2],
      axis[0] * side[1] - axis[1] * side[0]
    ]
  ];
}
/* petals round a heart at c, along the axis: count of them, r long, standing up by elevation (radians from flat; below
   0 they hang back), petalWidth broad (of r); each is lit by the way it faces */
function ring(centre, axis, r, count, elevation, petalWidth, colour, c2, sway, options = {}) {
  if (count > 6) count = Math.min(count, r < 0.035 ? 7 : r < 0.055 ? 9 : count); /* a small head needs no more */
  const [sideA, sideB] = across(axis),
    startAngle = touchDice() * TAU,
    cosElevation = Math.cos(elevation),
    sinElevation = Math.sin(elevation),
    inset = options.in || 0.12,
    rank = options.rk || FINE;
  for (let i = 0; i < count; i++) {
    const angle = startAngle + (i * TAU) / count + between(-0.12, 0.12),
      cos = Math.cos(angle),
      sin = Math.sin(angle),
      direction = [sideA[0] * cos + sideB[0] * sin, sideA[1] * cos + sideB[1] * sin, sideA[2] * cos + sideB[2] * sin],
      length = r * between(0.86, 1.12);
    const tip = [
      centre[0] + (direction[0] * cosElevation + axis[0] * sinElevation) * length,
      centre[1] + (direction[1] * cosElevation + axis[1] * sinElevation) * length,
      centre[2] + (direction[2] * cosElevation + axis[2] * sinElevation) * length
    ],
      base = offset(centre, direction, r * inset),
      middle = mid(base, tip),
      bow = (options.bow === undefined ? 0.14 : options.bow) * length;
    const petalNormal = norm([
      axis[0] * cosElevation * 0.5 + direction[0] * 0.2, Math.abs(axis[1]) * cosElevation * 0.6 + 0.75,
      axis[2] * cosElevation * 0.5 + direction[2] * 0.2
    ]),
      petalColour = shade(vary(colour, 0.16), petalNormal, between(0.92, 1.1));
    stroke(
      rank,
      base,
      [
        middle[0] + direction[0] * bow * sinElevation + axis[0] * bow * cosElevation,
        middle[1] + direction[1] * bow * sinElevation + axis[1] * bow * cosElevation,
        middle[2] + direction[2] * bow * sinElevation + axis[2] * bow * cosElevation
      ],
      tip,
      length * petalWidth,
      petalColour,
      c2 ? shade(c2, petalNormal) : light(petalColour),
      options.sh === undefined ? 2 : options.sh,
      0.15,
      sway,
      sway,
      0.5,
      0.2
    );
  }
}
/* a soft patch of colour that stands for the whole clump far off: the old way of painting a flower */
function farmark(def, x, y, z, height, colour, size = 1, reach = 1) {
  const patch = shade(colour, UP_NORMAL(), between(0.88, 1.12)),
    c2 = light(patch);
  for (let k = 0; k < (def.spike ? 1 : 2); k++) {
    const patchX = x + between(-0.5, 0.5),
      patchZ = z + between(-0.5, 0.5),
      topY = y + height * between(0.75, 1.05);
    if (def.spike)
      stroke(
        0, [patchX, topY - height * 0.5, patchZ], [patchX + between(-0.04, 0.04), topY - height * 0.2, patchZ],
        [patchX + between(-0.08, 0.08), topY + height * 0.1, patchZ], (0.1 + height * 0.07) * size, patch, c2, 2, 0.35,
        height * 0.08, height * 0.22, 0.4, 0.35, 0, FARIN, reach
      );
    else {
      const patchSize = (between(0.15, 0.28) + height * 0.08) * size;
      stroke(
        0, [patchX - patchSize * 0.5, topY, patchZ], [patchX, topY + patchSize * 0.15, patchZ],
        [patchX + patchSize * 0.5, topY, patchZ], patchSize, patch, c2, 3, 0.3, height * 0.18, height * 0.18, 0.4, 0.4,
        0, FARIN, reach
      );
    }
  }
}

/* A GRASS at (x, z), height tall, on ground of height groundAt: albedo the colour of the meadow there.
   ripeness: how far its heads are out (0 none, spring; 1 full) */
export function grass(
  brush, closeUp, seed, def, x, z, height, albedo, normal, seenValue, groundAt, ripeness, floorColour = albedo
) {
  lentBrush = brush;
  level = closeUp;
  seen = seenValue;
  plantDice = mkRng(seed);
  touchDice = mkRng(seed + closeUp * 7919 + 1);
  const build = habit(def),
    groundY = (lightY = groundAt(x, z)),
    tuftColour = shade(albedo, normal, between(0.93, 1.14)),
    c2 = [tuftColour[0] * 1.17 + 0.01 * GLINT[0], tuftColour[1] * 1.15 + 0.01 * GLINT[1], tuftColour[2] * 1.07];
  if (build.fern) return fern(x, groundY, z, height, albedo, normal);
  if (build.sasa) return sasa(x, groundY, z, height, albedo, normal);
  if (build.tussock) return tussock(x, groundY, z, height, albedo, normal, floorColour, groundAt, build);
  if (build.hummock) return hummock(x, groundY, z, height, albedo, normal, floorColour, groundAt, ripeness);
  const spread = build.turf ? 0.55 : 0.1 + 0.1 * height,
    startAngle = plantDice() * TAU;
  const blade = (rank, width, bladeColour, c2, k) => {
    const angle = build.turf ? touchDice() * TAU : startAngle + (k + touchDice() * 0.8) * 2.4,
      lean = height * build.fan * between(0.35, 1.15),
      footX = x + between(-spread, spread),
      footZ = z + between(-spread, spread),
      footY = (build.turf ? groundAt(footX, footZ) : groundY) - 0.04,
      bladeHeight = height * between(0.7, 1.15) * (1 - 0.25 * build.fan * (1 - build.stiff));
    const dx = Math.cos(angle),
      dz = Math.sin(angle),
      bendFraction = lerp(0.2, 0.45, build.stiff);
    stroke(
      rank,
      [footX, footY, footZ],
      [
        footX + dx * lean * bendFraction, footY + bladeHeight * lerp(0.72, 0.56, build.stiff),
        footZ + dz * lean * bendFraction
      ],
      [footX + dx * lean, footY + bladeHeight * lerp(0.86, 1, build.stiff), footZ + dz * lean],
      width * (0.75 + 0.5 * touchDice()),
      bladeColour,
      c2,
      1,
      0.45,
      0,
      bladeHeight * 0.3,
      0.35,
      0,
      1.7
    );
  };
  if (!closeUp) {
    /* the turf the tuft stands in: two low marks of leafage that face the eye, one at its foot and a smaller one toward
       the next tuft, each as broad as the step between tufts and as high as the grass is thick, pointed above and
       below. They come in between some 14 and 21 units (TURFIN), where the short grass of sward.js goes; from there
       they are whole and soft, and mark behind mark the meadow closes. They stay the longest of the tuft (TURF).
       Upright, so that none is ever seen end-on: a sliver of a mark flickers through the lens.
       None where snow lies (sward.js has the same measure): there is no short grass there for it to stand for, and
       brown patches came up out of the white as the eye rose and sank into it again as it came down */
    /* half in the colour of the ground it stands on (floorColour), which a field of flowers or a dry stretch has
       tinted: in the meadow's own green or straw alone these marks lay on such ground as pale lozenges */
    const turfColour = shade(mix3(albedo, floorColour, 0.6), normal, between(0.92, 1.06));
    const turf = (rank, markX, markZ, thickness, width, darken, brighten) => {
      if (snowAt(markX, markZ) > 0.45) return;
      const y = groundAt(markX, markZ) + thickness * 0.3,
        darkColour = times(turfColour, darken),
        lightColour = times(turfColour, brighten);
      stroke(
        rank, [markX, y - thickness * 0.5, markZ], [markX + between(-0.1, 0.1), y, markZ + between(-0.1, 0.1)],
        [markX, y + thickness * 0.5, markZ], width, darkColour, lightColour, leafage(2, width, 0.03 + height * 0.04),
        0.3, 0, 0, 0.2, 0, 0.25, TURFIN
      );
    };
    {
      const thickness = Math.min(1, Math.max(0.55, height * 1.3)) * build.body;
      turf(TURF * touchDice(), x, z, thickness, (1.4 + thickness * 0.65) * between(0.8, 1.2), between(0.86, 0.94), 1.06);
    }
    {
      const aroundAngle = touchDice() * TAU,
        distance = between(0.55, 0.95),
        thickness = Math.min(0.9, Math.max(0.5, height * 1.1)) * build.body;
      turf(
        TURF + TURF * touchDice(), x + Math.cos(aroundAngle) * distance, z + Math.sin(aroundAngle) * distance,
        thickness, (1.15 + thickness * 0.65) * between(0.8, 1.2), between(0.88, 0.98), 1
      );
    }
    for (let k = 0; k < build.n; k++)
      blade(
        touchDice() * 0.62, (0.035 + height * 0.055) * build.wide, k % 2 ? c2 : tuftColour,
        k % 2 ? [c2[0] * 1.06, c2[1] * 1.06, c2[2] * 1.05] : c2, k
      );
    if (build.head === 'silk') {
      if (def.silk) silk(build, x, z, height, def.silk, groundAt);
      return;
    }
    /* the heads as one touch each: a sheen of their colour over the meadow */
    if (ripeness > 0 && build.head)
      for (let i = 0; i < build.hn; i++) {
        const stem = stalk(build, x, groundY, z, height, i, groundAt);
        if (stem.d > ripeness) continue;
        const headColour = shade(mix3(albedo, times(build.hc, 0.8), 0.7), UP_NORMAL(), between(0.9, 1.1));
        stroke(
          0.3 + 0.4 * touchDice(),
          along(stem.b, stem.m, stem.t, 0.62),
          along(stem.b, stem.m, stem.t, 0.82),
          stem.t,
          (0.02 + height * 0.05) *
            (build.head === 'airy' || build.head === 'nod'
              ? 1.7
              : build.head === 'fingers' || build.head === 'flag'
                ? 1.3
                : 1),
          headColour,
          light(headColour),
          2,
          0.6,
          height * 0.2,
          height * 0.33,
          0.5,
          0.1,
          0.6,
          NEARGO
        );
      }
    return;
  }
  const fineCount = build.fine;
  for (let k = 0; k < fineCount; k++) {
    const tone = between(0.86, 1.14),
      fineColour = [tuftColour[0] * tone, tuftColour[1] * tone, tuftColour[2] * tone * 0.96];
    blade(
      FINE * between(0.99, 1.005), (0.018 + height * 0.034) * build.wide, fineColour,
      [fineColour[0] * 1.2 + 0.01 * GLINT[0], fineColour[1] * 1.18 + 0.01 * GLINT[1], fineColour[2] * 1.1], k
    );
  }
  if (build.head === 'silk') {
    if (def.silk) silk(build, x, z, height, def.silk, groundAt);
    return;
  }
  if (ripeness > 0 && build.head)
    for (let i = 0; i < build.hn; i++) {
      const stem = stalk(build, x, groundY, z, height, i, groundAt);
      if (stem.d <= ripeness) ear(build, stem, height, albedo);
    }
}
/* THE PLUMES OF FEATHER GRASS: each seed hangs on an awn as long as a hand and an arm, with white hairs to both sides. They
   leave the top of the stem together, go over and stream away with the wind (the world's own: W.wind), so that a slope
   of it runs like water. They give to the wind more than anything else on the land: the end goes three times as far as
   a blade does. From a little way off a plume is one long touch of a dry brush, near by some threads */
function silk(build, x, z, height, colour, groundAt) {
  const bearing = W.wind ? W.wind.az : 0;
  for (let i = 0; i < build.hn; i++) {
    const angle = plantDice() * TAU,
      off = 0.55 * Math.sqrt(plantDice()),
      footX = x + Math.cos(angle) * off,
      footZ = z + Math.sin(angle) * off,
      footY = groundAt(footX, footZ) - 0.03,
      up = height * plantBetween(0.68, 1.04),
      way = bearing + plantBetween(-0.42, 0.42),
      dx = Math.cos(way),
      dz = Math.sin(way),
      long = height * plantBetween(0.62, 0.95),
      start = [footX + dx * up * 0.16, footY + up * 0.8, footZ + dz * up * 0.16],
      middle = [start[0] + dx * long * 0.46, start[1] + long * 0.24, start[2] + dz * long * 0.46],
      end = [start[0] + dx * long, start[1] + long * plantBetween(-0.12, 0.12), start[2] + dz * long],
      /* a plume that goes further than its own width in a frame glitters: it leans less than a blade would */
      swayRoot = height * 0.2,
      swayTip = height * 0.42;
    const lit1 = shade(colour, UP_NORMAL(), between(0.86, 1.02));
    /* from far off fewer and longer streaks: plumes narrower than a point of the picture glitter as the wind moves them */
    if (!level) {
      if (i % 3 === 2) continue;
      const far = [end[0] + dx * long * 0.55, end[1] - long * 0.1, end[2] + dz * long * 0.55];
      stroke(
        0.04 + 0.09 * i + 0.05 * touchDice(), start, [lerp(start[0], far[0], 0.5), lerp(start[1], far[1], 0.5) + long * 0.2, lerp(start[2], far[2], 0.5)],
        far, 0.03 + height * 0.085, times(lit1, 0.8), times(lit1, 0.94), 1, 0.7,
        swayRoot * 0.7, swayTip * 0.7, 0.8, 0.1, 1.1, 0, 1.25
      );
      continue;
    }
    const stemColour = shade(mix3(colour, [0.42, 0.42, 0.2], 0.7), [0, 0.8, 0]);
    stroke(
      FINE, [footX, footY, footZ], [footX + dx * up * 0.05, footY + up * 0.45, footZ + dz * up * 0.05], start,
      0.008 + height * 0.008, stemColour, stemColour, 1, 0.1, 0, swayRoot, 0.3
    );
    for (let k = 0; k < 2; k++) {
      const aside = (k - 0.5) * long * 0.2 + between(-0.02, 0.02),
        rise = between(-0.06, 0.1) * long,
        reach = between(0.85, 1.15),
        thread = shade(vary(colour, 0.12), UP_NORMAL(), between(0.92, 1.12));
      stroke(
        FINE * between(0.99, 1.005), start,
        [lerp(start[0], middle[0], reach) - dz * aside * 0.5, middle[1] + rise * 0.5, lerp(start[2], middle[2], reach) + dx * aside * 0.5],
        [lerp(start[0], end[0], reach) - dz * aside, end[1] + rise, lerp(start[2], end[2], reach) + dx * aside], 0.012 + height * 0.029,
        thread, light(thread), 1, 0.55, swayRoot, swayTip * between(0.9, 1.1), 0.9, 0.15
      );
    }
  }
}
/* where a stem of the grass stands, the same at both levels */
function stalk(build, x, groundY, z, height, i, groundAt) {
  const spread = build.turf ? 0.5 : 0.1,
    angle = plantDice() * TAU,
    foot = [x + plantBetween(-spread, spread), 0, z + plantBetween(-spread, spread)],
    stemHeight = height * build.tall * plantBetween(0.88, 1.08),
    lean = height * build.fan * plantBetween(0.2, 0.55),
    ripeAt = plantDice();
  foot[1] = (build.turf ? groundAt(foot[0], foot[2]) : groundY) - 0.04;
  return {
    b: foot, a: angle, h: stemHeight, d: ripeAt,
    m: [foot[0] + Math.cos(angle) * lean * 0.3, foot[1] + stemHeight * 0.56, foot[2] + Math.sin(angle) * lean * 0.3],
    t: [foot[0] + Math.cos(angle) * lean, foot[1] + stemHeight, foot[2] + Math.sin(angle) * lean]
  };
}
function ear(build, stem, height, albedo) {
  const stemColour = shade(mix3(albedo, build.hc, 0.45), [0, 0.8, 0]),
    headColour = shade(mix3(albedo, times(build.hc, 0.8), 0.75), UP_NORMAL()),
    pointAt = t => along(stem.b, stem.m, stem.t, t),
    swayAt = t => height * 0.33 * t,
    stemWidth = 0.008 + height * 0.008;
  stroke(FINE, stem.b, stem.m, stem.t, stemWidth * 1.5, stemColour, stemColour, 1, 0.1, 0, swayAt(1), 0.3);
  const twig = (point, direction, length, width, t, colour, shape = 2) =>
      stroke(
        FINE * between(0.99, 1.005),
        point,
        [
          point[0] + direction[0] * length * 0.5, point[1] + direction[1] * length * 0.5 + length * 0.05,
          point[2] + direction[2] * length * 0.5
        ],
        [point[0] + direction[0] * length, point[1] + direction[1] * length, point[2] + direction[2] * length],
        width * 0.75,
        colour,
        light(colour),
        shape,
        0.45,
        swayAt(t),
        swayAt(t),
        0.5,
        0.1
      ),
    headTint = () => vary(headColour, 0.3);
  const scatter = (scale = 1) => {
    const angle = touchDice() * TAU;
    return [Math.cos(angle) * scale, 0, Math.sin(angle) * scale];
  };
  switch (build.head) {
    case 'airy':
      for (let i = 0; i < 7; i++) {
        const t = between(0.58, 0.98),
          direction = scatter(0.8);
        direction[1] = between(0.3, 0.8);
        twig(
          pointAt(t), direction, height * between(0.12, 0.24) * (1.25 - t * 0.7), 0.012 + height * 0.02, t, headTint()
        );
      }
      break;
    case 'plume':
      for (let i = 0; i < 4; i++) {
        const t = 0.72 + i * 0.075,
          direction = scatter(0.2);
        direction[1] = 0.9;
        twig(pointAt(t), direction, height * 0.15, 0.02 + height * 0.035, t, headTint());
      }
      break;
    case 'brush':
      for (let i = 0; i < 5; i++) {
        const t = 0.7 + i * 0.065,
          direction = scatter(0.45);
        direction[1] = 0.8;
        twig(pointAt(t), direction, height * 0.1, 0.014 + height * 0.022, t, headTint());
      }
      break;
    case 'fingers':
      {
        const fingerCount = build.fingers,
          startAngle = touchDice() * TAU;
        for (let i = 0; i < fingerCount; i++) {
          const angle = startAngle + (i * TAU) / fingerCount,
            lift = fingerCount > 3 ? 1.1 : 2;
          twig(
            stem.t, norm([Math.cos(angle), lift, Math.sin(angle)]), height * (fingerCount > 3 ? 0.16 : 0.2),
            0.012 + height * 0.016, 1, headTint()
          );
        }
      }
      break;
    case 'flag':
      {
        const angle = stem.a + 1.2;
        for (let i = 0; i < 2; i++)
          twig(
            pointAt(1 - i * 0.14), [Math.cos(angle), 0.12, Math.sin(angle)], 0.07 + height * 0.12,
            0.02 + height * 0.045, 1 - i * 0.14, headTint(), 0
          );
      }
      break;
    case 'nod':
      for (let i = 0; i < 7; i++) {
        const t = 0.6 + i * 0.06,
          point = pointAt(t),
          direction = scatter(0.5),
          tip = offset(point, direction, height * 0.14);
        tip[1] += height * 0.02;
        stroke(
          FINE, point, [mid(point, tip)[0], tip[1] + height * 0.03, mid(point, tip)[2]], tip, 0.006 + height * 0.005,
          stemColour, stemColour, 1, 0.2, swayAt(t), swayAt(t)
        );
        twig(
          tip, [direction[0] * 0.3, -0.9, direction[2] * 0.3], 0.04 + height * 0.07, 0.014 + height * 0.022, t,
          headTint()
        );
      }
      break;
    case 'tuft':
      for (let i = 0; i < 5; i++) {
        const t = 0.56 + i * 0.1,
          point = pointAt(t),
          direction = scatter(0.7);
        direction[1] = -0.15;
        twig(point, direction, height * 0.1, 0.022 + height * 0.03, t, headTint());
        direction[1] = -0.7;
        twig(point, direction, height * 0.1, 0.016 + height * 0.02, t, headTint());
      }
      break;
    case 'dark':
      for (let i = 0; i < 3; i++) {
        const t = 0.8 + i * 0.1,
          direction = scatter(0.3);
        direction[1] = 0.9;
        twig(pointAt(t), direction, 0.05 + height * 0.07, 0.016 + height * 0.03, t, headTint());
      }
  }
}
/* ICHU: a sheaf of stiff straw out of one foot, upright in the heart and falling open to all sides, dark and matted below
   and bright where the light goes through its tips. It stands by itself; between two lies bare ground */
function tussock(x, y, z, height, albedo, normal, floorColour, groundAt, build) {
  const startAngle = plantDice() * TAU,
    blade = (rank, width, k, count, tone, long, bright) => {
      const share = Math.sqrt((k + 0.5) / count),
        angle = startAngle + k * 2.4 + between(-0.3, 0.3),
        lean = height * build.fan * share * between(0.8, 1.2) * long,
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        tall = height * (1 - 0.42 * share * share) * between(0.88, 1.12) * long,
        root = height * 0.12 * share,
        colour = shade(vary(albedo, 0.16), norm([dx * share + SUNH[0] * 0.35, 0.55, dz * share + SUNH[2] * 0.35]), tone);
      stroke(
        rank, [x + dx * root, y - 0.03, z + dz * root], [x + dx * lean * 0.4, y + tall * 0.68, z + dz * lean * 0.4],
        [x + dx * lean, y + tall * 0.93, z + dz * lean], width, colour, bright ? light(colour) : times(colour, 1.12), 1, 0.4, 0,
        height * 0.14, 0.55, 0, 0.7
      );
    };
  if (level) {
    for (let k = 0; k < 12; k++) blade(FINE * between(0.985, 1.005), 0.01 + height * 0.02, k, 12, between(0.85, 1.25), 1.08, true);
    if (build.head === 'rods')
      for (let k = 0; k < 9; k++) {
        const share = Math.sqrt((k + 0.5) / 9),
          angle = startAngle + k * 2.4,
          reach = height * build.fan * share * 1.02,
          topY = y + height * (1.05 - 0.4 * share * share),
          top = [x + Math.cos(angle) * reach, topY, z + Math.sin(angle) * reach],
          tip = light(shade(vary(build.hc, 0.25), norm([Math.cos(angle) * 0.4, 0.7, Math.sin(angle) * 0.4]), 1.05)),
          low = [x + Math.cos(angle) * reach * 0.86, topY - height * 0.17, z + Math.sin(angle) * reach * 0.86];
        stroke(FINE * between(0.985, 1), low, mid(low, top), top, 0.012 + height * 0.028, tip, times(tip, 1.25), 2, 0.4, height * 0.11, height * 0.15,
          0.6, 0, 0.5);
      }
    else if (build.head)
      for (let k = 0; k < 3; k++) {
        /* its plumes: soft, silver, bent over with the wind */
        const angle = startAngle + k * 2.1,
          reach = height * between(0.25, 0.5),
          top = [x + Math.cos(angle) * reach, y + height * between(1.05, 1.25), z + Math.sin(angle) * reach],
          plume = light(shade(mix3(albedo, [0.86, 0.8, 0.66], 0.5), UP_NORMAL(), 1.05));
        stroke(
          FINE * between(0.985, 1), [x + (top[0] - x) * 0.6, y + height * 0.82, z + (top[2] - z) * 0.6],
          mid([x + (top[0] - x) * 0.6, y + height * 0.9, z + (top[2] - z) * 0.6], top), top, 0.02 + height * 0.05, plume,
          times(plume, 1.1), 1, 0.6, height * 0.12, height * 0.2, 0.6, 0, 0.5
        );
      }
    return;
  }
  if (SUNK > 0.05 && seen > 0.2) {
    const long = height * 0.35 + Math.min(height * shadowLength * 0.45, height * 1.6),
      endX = x - SUNH[0] * long,
      endZ = z - SUNH[2] * long,
      dark = lit(floorColour, normal, seen * (1 - 0.7 * SUNK), lightY, 0.92);
    stroke(
      TURF * touchDice(), [x + SUNH[0] * height * 0.25, y + 0.02, z + SUNH[2] * height * 0.25],
      [(x + endX) / 2, groundAt((x + endX) / 2, (z + endZ) / 2) + 0.03, (z + endZ) / 2],
      [endX, groundAt(endX, endZ) + 0.02, endZ], height * 0.75, dark, dark, leafage(2, height * 0.75, 0.07), 0.45, 0, 0, 0, 0, 0.1, 0, 1, normal
    );
  }
  /* the heart, dark at its foot, and the sheaves of it that fall open; the side toward the sun and the tips are gold */
  const heart = shade(times(albedo, 0.55), norm([-SUNH[0] * 0.6, 0.4, -SUNH[2] * 0.6]), 0.95);
  stroke(
    TURF * touchDice(), [x, y - 0.05, z], [x, y + height * 0.3, z], [x, y + height * 0.62, z], height * (build.loose ? 0.4 : 0.62), heart,
    times(heart, 1.25), 2, 0.4, 0, height * 0.05, 0.2, 0, 0.35
  );
  for (let k = 0; k < 4; k++) {
    const angle = startAngle + k * 1.57,
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      reach = height * build.fan * 0.42,
      wide = height * between(0.42, 0.56) * (build.loose ? 0.72 : 1),
      tone = shade(vary(albedo, 0.1), norm([dx * 0.5 + SUNH[0] * 0.3, 0.6, dz * 0.5 + SUNH[2] * 0.3]), k % 2 ? 0.86 : 1.02);
    stroke(
      TURF * (0.5 + 1.3 * touchDice()), [x + dx * height * 0.05, y, z + dz * height * 0.05],
      [x + dx * reach * 0.45, y + height * 0.45, z + dz * reach * 0.45], [x + dx * reach, y + height * between(0.78, 0.92), z + dz * reach],
      wide, tone, times(tone, 1.2), leafage(2, wide, 0.02 + height * 0.05), 0.5, 0, height * 0.1, 0.5, 0, 0.4
    );
  }
  for (let k = 0; k < 14; k++)
    blade((build.loose && k > 8 ? 0.06 : 0.16) + (build.loose && k > 8 ? 0.1 : 0.5) * touchDice(), 0.012 + height * (build.loose && k > 8 ? 0.06 : 0.026), k, 14, between(0.9, 1.22), 1.08, true);
}
/* SPINIFEX: a round cushion of stiff needles, as wide as it is high or wider, that stands by itself on bare earth. Its
   shadow lies on the earth beside it, its foot is dark, the side toward the sun pale gold, and needles stand out of it
   all round and make its edge. Its colour is its own, not the ground's (col, of the kind); floorColour: the earth */
function hummock(x, y, z, height, albedo, normal, floorColour, groundAt, ripeness) {
  const radius = height * plantBetween(0.85, 1.4),
    startAngle = plantDice() * TAU,
    spine = (rank, width, tone, k, count, long) => {
      const angle = startAngle + k * 2.4 + between(-0.25, 0.25),
        up = (k + 0.5) / count,
        out = Math.sqrt(1 - up * up * 0.8),
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        foot = [x + dx * radius * out * 0.5, y + height * (0.12 + 0.42 * up), z + dz * radius * out * 0.5],
        tip = [
          x + dx * radius * out * between(0.9, 1.12) * long, y + height * (0.2 + 0.88 * up) * between(0.9, 1.15) * long,
          z + dz * radius * out * between(0.9, 1.12) * long
        ],
        colour = shade(vary(albedo, 0.14), norm([dx * out + SUNH[0] * 0.2, 0.25 + up * 0.8, dz * out + SUNH[2] * 0.2]), tone);
      stroke(rank, foot, mid(foot, tip), tip, width, times(colour, 0.8), light(colour), 1, 0.4, 0, height * 0.05, 0.35, 0, 0.6);
    };
  if (level) {
    for (let k = 0; k < 13; k++) spine(FINE * between(0.985, 1.005), 0.012 + height * 0.022, between(0.82, 1.2), k, 13, 1.05);
    return;
  }
  /* the shadow on the earth, as long as the sun is low and as dark as it shines */
  if (SUNK > 0.05 && seen > 0.2) {
    const long = radius * 0.75 + Math.min(height * shadowLength * 0.4, radius),
      endX = x - SUNH[0] * long,
      endZ = z - SUNH[2] * long,
      dark = lit(floorColour, normal, seen * (1 - 0.7 * SUNK), lightY, 0.95);
    stroke(
      TURF * touchDice(), [x + SUNH[0] * radius * 0.9, y + 0.02, z + SUNH[2] * radius * 0.9],
      [(x + endX) / 2, groundAt((x + endX) / 2, (z + endZ) / 2) + 0.03, (z + endZ) / 2],
      [endX, groundAt(endX, endZ) + 0.02, endZ], radius * 1.6, dark, dark, 0, 0.35, 0, 0, 0, 0, 0.1, 0, 1, normal
    );
  }
  const dark = shade(times(albedo, 0.62), norm([-SUNH[0] * 0.7, 0.35, -SUNH[2] * 0.7]), 0.95),
    body = shade(albedo, norm([SUNH[0] * 0.3, 0.8, SUNH[2] * 0.3]), between(0.92, 1.02)),
    pale = light(shade(vary(albedo, 0.1), norm([SUN[0], SUN[1] + 0.5, SUN[2]]), between(0.98, 1.1)));
  /* the cushion: broad marks that arch over it from edge to edge, three ways across, so that it is round from every side
     and from above. As upright marks it was a bowl: the brush ends in a straight cut, and that was its top */
  const arch = (rank, k, wide, up, aside, c1, c2, whole) => {
    const angle = startAngle + (k * PI) / 3,
      reach = radius * wide,
      dx = Math.cos(angle) * reach,
      dz = Math.sin(angle) * reach,
      topX = x + SUNH[0] * radius * aside,
      topZ = z + SUNH[2] * radius * aside,
      width = height * 0.85 * (0.5 + 0.5 * wide);
    stroke(
      rank, [topX - dx, y + height * (up - 0.36), topZ - dz], [topX, y + height * up, topZ],
      [topX + dx, y + height * (up - 0.36), topZ + dz], width, c1, c2, whole ? 0 : leafage(0, width, 0.07 + height * 0.1),
      0.4, 0, height * 0.02, 0.2, 0, 0.35
    );
  };
  for (let k = 0; k < 3; k++) arch(TURF * touchDice(), k, 1, 0.46, -0.04, k ? dark : mix3(dark, body, 0.4), mix3(dark, body, 0.7), true);
  for (let k = 0; k < 2; k++) arch(TURF * (1 + touchDice()), k + 0.5, 0.8, 0.6, 0.14, body, pale);
  arch(TURF * (1.4 + touchDice()), 2.2, 0.5, 0.74, 0.28, pale, times(pale, 1.08));
  for (let k = 0; k < 9; k++) spine(0.16 + 0.5 * touchDice(), 0.02 + height * 0.04, between(0.88, 1.14), k, 9, 1);
  /* in seed, after the rain: thin straws high over it */
  if (ripeness > 0.5 && ripeness < 1)
    for (let k = 0; k < 2; k++) {
      const angle = startAngle + k * 1.9,
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        tall = height * between(1.3, 1.75),
        tip = [x + dx * radius * 0.9, y + tall, z + dz * radius * 0.9],
        foot = [x + dx * radius * 0.25, y + height * 0.6, z + dz * radius * 0.25];
      stroke(
        0.3 + 0.35 * touchDice(), foot, mid(foot, tip), tip, 0.012 + height * 0.014, times(pale, 0.85), pale, 1, 0.5, 0,
        height * 0.16, 0.4, 0, 0.4
      );
    }
}
/* a sword fern: fronds that rise from one crown and arch over, leaflets on both sides */
function fern(x, y, z, height, albedo, normal) {
  const startAngle = plantDice() * TAU,
    frondCount = 5;
  for (let i = 0; i < frondCount; i++) {
    const angle = startAngle + (i * TAU) / frondCount + plantBetween(-0.3, 0.3),
      length = height * plantBetween(0.8, 1.15),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      foot = [x, y - 0.03, z],
      tip = [x + dx * length * 0.75, y + length * 0.62, z + dz * length * 0.75],
      middle = [x + dx * length * 0.34, y + length * 0.52, z + dz * length * 0.34],
      colour = shade(mix3(albedo, [0.1, 0.26, 0.06], 0.6), [dx * 0.4, 0.8, dz * 0.4], plantBetween(0.85, 1.2));
    if (!level)
      stroke(
        0.15 + 0.12 * i, foot, middle, tip, 0.04 + height * 0.085, colour, light(colour), 2, 0.45, 0, height * 0.2, 0.5,
        0, 1
      );
    else
      for (let k = 0; k < 7; k++) {
        const fraction = 0.25 + k * 0.11,
          point = along(foot, middle, tip, fraction),
          side = k % 2 ? 1 : -1,
          leafletLength = length * 0.17 * (1.3 - fraction);
        stroke(
          FINE,
          point,
          [
            point[0] - dz * side * leafletLength * 0.5 + dx * leafletLength * 0.2, point[1] + leafletLength * 0.1,
            point[2] + dx * side * leafletLength * 0.5 + dz * leafletLength * 0.2
          ],
          [
            point[0] - dz * side * leafletLength + dx * leafletLength * 0.4, point[1] - leafletLength * 0.15,
            point[2] + dx * side * leafletLength + dz * leafletLength * 0.4
          ],
          0.02 + leafletLength * 0.28,
          vary(light(colour), 0.25),
          light(light(colour)),
          2,
          0.2,
          height * 0.2 * fraction,
          height * 0.2 * fraction,
          0.5
        );
      }
  }
}
/* a bamboo grass: thin canes with broad leaves that spread from their tops, pale along the edge */
function sasa(x, y, z, height, albedo, normal) {
  for (let i = 0; i < 3; i++) {
    const angle = plantDice() * TAU,
      foot = [x + plantBetween(-0.3, 0.3), y - 0.03, z + plantBetween(-0.3, 0.3)],
      caneHeight = height * plantBetween(0.5, 1),
      top = [
        foot[0] + Math.cos(angle) * caneHeight * 0.15, y + caneHeight * 0.82,
        foot[2] + Math.sin(angle) * caneHeight * 0.15
      ],
      leafCount = 4,
      startAngle = plantDice() * TAU,
      caneMiddle = mid(foot, top);
    if (!level) {
      const caneColour = shade(mix3(albedo, [0.3, 0.3, 0.1], 0.5), [0, 0.6, 0], 0.8);
      stroke(
        0.5, foot, mid(foot, top), top, 0.012 + height * 0.008, caneColour, caneColour, 1, 0.3, 0, caneHeight * 0.12
      );
    }
    for (let k = 0; k < leafCount; k++) {
      const point = along(foot, caneMiddle, top, 1 - 0.17 * k),
        leafAngle = startAngle + k * 2.4 + plantBetween(-0.3, 0.3),
        length = caneHeight * plantBetween(0.34, 0.5),
        dx = Math.cos(leafAngle),
        dz = Math.sin(leafAngle),
        tip = [point[0] + dx * length * 0.9, point[1] + length * plantBetween(0.05, 0.6), point[2] + dz * length * 0.9],
        middle = [point[0] + dx * length * 0.45, point[1] + length * 0.4, point[2] + dz * length * 0.45],
        colour = shade(mix3(albedo, [0.11, 0.24, 0.06], 0.6), [dx * 0.4, 0.85, dz * 0.4], plantBetween(0.85, 1.2));
      if (!level)
        stroke(
          0.08 + 0.07 * k + 0.1 * i, point, middle, tip, length * 0.36, colour, light(colour), 2, 0.15,
          caneHeight * 0.12, caneHeight * 0.2, 0.45, 0, 0.6
        );
      else
        stroke(
          FINE, point, [middle[0] - dz * length * 0.1, middle[1] + 0.005, middle[2] + dx * length * 0.1], tip,
          length * 0.04, light(light(colour)), shade([0.4, 0.42, 0.2], [0, 0.9, 0]), 2, 0.4, caneHeight * 0.12,
          caneHeight * 0.2, 0.4
        );
    }
  }
}

/* A REED: one culm at (x, z), height tall. REACH: it stands taller than the grass and shows further off */
export function reed(brush, closeUp, seed, def, x, z, height, colour, seenValue, groundAt, ripeness) {
  lentBrush = brush;
  level = closeUp;
  seen = seenValue;
  plantDice = mkRng(seed);
  touchDice = mkRng(seed + closeUp * 7919 + 1);
  const build = habit(def),
    y = groundAt(x, z) - 0.05,
    stoutness = build.stout || 1,
    reach = 1.3;
  lightY = Math.max(y, 0) + 1;
  const angle = plantDice() * TAU,
    lean = height * build.lean * plantBetween(0.5, 1.5),
    foot = [x, y, z],
    top = [x + Math.cos(angle) * lean, y + height, z + Math.sin(angle) * lean],
    middle = [x + Math.cos(angle) * lean * 0.3, y + height * 0.54, z + Math.sin(angle) * lean * 0.3],
    /* a bed of reeds stands close, one blade before the next: with the sway of grass, and each blade a colour far from
       its neighbour's, it flickered near the eye more than anything else on the land */
    sway = height * 0.13,
    culmColour = shade(colour, UP_NORMAL(), plantBetween(0.86, 1.1)),
    c2 = times(culmColour, 1.3),
    width = (0.02 + height * 0.012) * stoutness;
  const rankOffset =
    plantDice() * 0.45; /* some culms let go before others, whole: a bed far off is thinner, not a bed of stumps */
  if (!closeUp)
    stroke(
      rankOffset, foot, middle, top, width * 1.6, times(culmColour, 0.85), culmColour, 1, 0.2, 0, sway, 0.5, 0, 1, 0,
      reach
    );
  if (build.leaf === 'straight')
    for (let i = 0; i < 2; i++) {
      const leafAngle = touchDice() * TAU,
        length = height * between(0.7, 1.02),
        drift = height * between(0.06, 0.22),
        bladeColour = vary(culmColour, 0.14);
      stroke(
        closeUp ? FINE : rankOffset + 0.1 * i, [x + between(-0.08, 0.08), y, z + between(-0.08, 0.08)],
        [x + Math.cos(leafAngle) * drift * 0.35, y + length * 0.58, z + Math.sin(leafAngle) * drift * 0.35],
        [x + Math.cos(leafAngle) * drift, y + length, z + Math.sin(leafAngle) * drift],
        (0.03 + height * 0.017) * (closeUp ? 0.85 : 1), bladeColour, times(bladeColour, 1.3), 1, 0.3, 0, sway, 0.6, 0, 1,
        0, reach
      );
    }
  else if (build.leaf === 'ranks') {
    const leafCount = closeUp ? 5 : 3;
    for (let i = 0; i < leafCount; i++) {
      const fraction = closeUp ? between(0.3, 0.88) : 0.36 + i * 0.2,
        point = along(foot, middle, top, fraction),
        leafAngle = angle + (i % 2 ? 0.5 : -0.5) + between(-0.5, 0.5) + (stoutness > 1 ? (i % 2) * Math.PI : 0),
        length = height * between(0.16, 0.25) * stoutness,
        bladeColour = vary(culmColour, 0.14);
      stroke(
        closeUp ? FINE : rankOffset + 0.12 + 0.08 * i,
        point,
        [
          point[0] + Math.cos(leafAngle) * length * 0.5, point[1] + length * 0.42,
          point[2] + Math.sin(leafAngle) * length * 0.5
        ],
        [
          point[0] + Math.cos(leafAngle) * length, point[1] + length * (stoutness > 1 ? -0.05 : 0.2),
          point[2] + Math.sin(leafAngle) * length
        ],
        (0.025 + length * 0.09) * (closeUp ? 0.8 : 1.15),
        bladeColour,
        times(bladeColour, 1.3),
        2,
        0.25,
        sway * fraction,
        sway * (fraction + 0.25),
        0.6,
        0,
        0.8,
        0,
        reach
      );
    }
  }
  const headColour = shade(build.hc || colour, UP_NORMAL(), between(0.9, 1.15));
  if (build.head === 'club') {
    if (plantDice() < 0.6 * ripeness) {
      const tip = [top[0], top[1] + height * 0.02, top[2]],
        clubFoot = along(foot, middle, top, 0.86),
        clubMiddle = mid(clubFoot, tip),
        clubColour = headColour;
      if (!closeUp)
        stroke(
          rankOffset * 0.7, clubFoot, clubMiddle, tip, 0.06 + height * 0.018, clubColour, times(clubColour, 1.5), 0,
          0.1, sway * 0.86, sway, 0.1, 0, 0.5, 0, reach
        );
      else
        stroke(
          FINE, tip, [tip[0], tip[1] + height * 0.03, tip[2]], [tip[0], tip[1] + height * 0.07, tip[2]], 0.012,
          culmColour, culmColour, 1, 0.2, sway, sway
        );
    }
  } else if (build.head === 'mop') {
    const count = closeUp ? 24 : 7,
      radius = height * 0.19;
    for (let i = 0; i < count; i++) {
      const strandAngle = touchDice() * TAU,
        lift = between(-0.25, 1),
        spread = Math.sqrt(Math.max(0.1, 1 - lift * lift * 0.8)),
        strandColour = shade(
          mix3(colour, [0.36, 0.42, 0.14], 0.4),
          [Math.cos(strandAngle) * spread, 0.4 + lift * 0.5, Math.sin(strandAngle) * spread], between(0.85, 1.2)
        ),
        tip = [
          top[0] + Math.cos(strandAngle) * spread * radius * 1.15, top[1] + lift * radius,
          top[2] + Math.sin(strandAngle) * spread * radius * 1.15
        ];
      stroke(
        closeUp ? FINE : rankOffset + 0.06 * i, top,
        [mid(top, tip)[0], mid(top, tip)[1] + radius * 0.22, mid(top, tip)[2]], tip,
        closeUp ? 0.008 + height * 0.003 : 0.04 + height * 0.015, strandColour, light(strandColour), closeUp ? 1 : 2,
        closeUp ? 0.15 : 0.6, sway, sway * 1.25, 0.7, 0.1, 0.6, closeUp ? 0 : NEARGO, reach
      );
    }
  } else if (plantDice() < ripeness) {
    const leanAngle = angle + plantBetween(-0.3, 0.3),
      length = height * 0.17 * stoutness,
      count = closeUp ? 6 : 2;
    for (let i = 0; i < count; i++) {
      const drop = closeUp ? between(0, 0.8) : i * 0.35,
        point = [top[0], top[1] - length * (0.5 - drop * 0.9), top[2]],
        spikeletAngle = leanAngle + between(-0.5, 0.5) * (closeUp ? 2 : 0.6),
        tip = [
          point[0] + Math.cos(spikeletAngle) * length * 0.45, point[1] + length * (stoutness > 1 ? 0.6 : 0.34),
          point[2] + Math.sin(spikeletAngle) * length * 0.45
        ],
        spikeletColour = vary(headColour, 0.3);
      stroke(
        closeUp ? FINE : rankOffset * 0.7 + 0.08 * i, point,
        [mid(point, tip)[0], mid(point, tip)[1] + length * 0.14, mid(point, tip)[2]], tip,
        closeUp ? length * 0.13 : length * 0.34, spikeletColour, light(spikeletColour), 2, closeUp ? 0.45 : 0.6, sway,
        sway * 1.3, 0.7, 0.15, 0.5, closeUp ? 0 : NEARGO, reach
      );
    }
  }
}

/* THE LEAVES of a flower, at the foot or up the stem */
function leaves(build, stem, height, stemHeight, first) {
  const leafColour = mix3(build.lc, meadowGreen, 0.25),
    leafCount = build.leaves || 0,
    leafWidth = build.lw,
    leafLength = build.ll * stemHeight,
    sway = stemHeight * 0.2,
    leafShade = (normal = [0, 0.8, 0], brightness = between(0.85, 1.2)) =>
      shade(vary(leafColour, 0.2), normal, brightness),
    closeUp = level;
  const blade = (rank, angle, length, rise, width, colour, foot = stem.b, swayStart = 0, droop = 0) => {
    const dx = Math.cos(angle),
      dz = Math.sin(angle),
      tip = [
        foot[0] + dx * length * (1 - rise * 0.75), foot[1] + length * rise - droop * length,
        foot[2] + dz * length * (1 - rise * 0.75)
      ],
      middle = [
        foot[0] + dx * length * 0.4 * (1 - rise * 0.6), foot[1] + length * (rise * 0.62 + 0.1),
        foot[2] + dz * length * 0.4 * (1 - rise * 0.6)
      ];
    stroke(
      rank, foot, middle, tip, width, colour, light(colour), 2, 0.2, swayStart,
      swayStart + (closeUp ? 0.1 : 0.12) * length, 0.5, 0, 0.4
    );
  };
  switch (build.lf) {
    case 'strap':
    case 'sword':
      {
        const straightness = build.lf === 'sword' ? 0.96 : 0.78,
          count = leafCount || 4;
        if (!closeUp) {
          if (first)
            for (let i = 0; i < Math.min(count, 4); i++)
              blade(
                0.25 + 0.12 * i, touchDice() * TAU, leafLength * between(0.75, 1.1), straightness * between(0.85, 1.02),
                0.012 + leafLength * leafWidth * 1.2, leafShade(), stem.b, 0, build.lf === 'sword' ? 0 : 0.12
              );
        } else
          for (let i = 0; i < count - 1; i++)
            blade(
              FINE, touchDice() * TAU, leafLength * between(0.7, 1.1), straightness * between(0.8, 1.02),
              0.01 + leafLength * leafWidth, leafShade(), stem.b, 0, build.lf === 'sword' ? 0 : 0.12
            );
      }
      break;
    case 'rosette':
      if (!closeUp) {
        if (first)
          for (let i = 0; i < 2; i++)
            blade(
              LEAF - 0.1 * i, touchDice() * TAU, leafLength * between(0.8, 1.1), 0.3,
              0.02 + leafLength * leafWidth * 1.2, leafShade()
            );
      } else
        for (let i = 0; i < (first ? 5 : 2); i++)
          blade(
            FINE, touchDice() * TAU, leafLength * between(0.7, 1.15), between(0.15, 0.5), 0.01 + leafLength * leafWidth,
            leafShade()
          );
      break;
    case 'broad':
      if (!closeUp) {
        for (let i = 0; i < (first ? 3 : 1); i++)
          blade(
            0.35 + 0.12 * i, touchDice() * TAU, leafLength * between(0.8, 1.1), between(0.35, 0.7),
            0.02 + leafLength * leafWidth, leafShade(),
            along(stem.b, stem.m, stem.t, first && stemHeight > 0.6 ? 0.08 + 0.14 * i : 0), 0, 0.08
          );
      } else
        for (let i = 0; i < 2; i++)
          blade(
            FINE, touchDice() * TAU, leafLength * between(0.5, 0.8), between(0.3, 0.7),
            0.01 + leafLength * leafWidth * 0.8, leafShade(),
            along(stem.b, stem.m, stem.t, stemHeight > 0.6 ? between(0.1, 0.6) : 0)
          );
      break;
    case 'mat':
      if (!closeUp) {
        if (first)
          for (let i = 0; i < 3; i++) {
            const angle = touchDice() * TAU,
              r = between(0.05, 0.22),
              colour = leafShade();
            dab(
              0.35 + 0.12 * i,
              [stem.b[0] + Math.cos(angle) * r, stem.b[1] + height * 0.3, stem.b[2] + Math.sin(angle) * r],
              0.1 + height * 0.35, colour, light(colour), 0, leafage(2, 0.2, 0.035), 0.5, 0
            );
          }
      } else
        for (let i = 0; i < (first ? 5 : 2); i++)
          blade(
            FINE, touchDice() * TAU, 0.03 + leafLength * between(0.4, 0.7), between(0.1, 0.5), 0.02 + leafLength * 0.22,
            leafShade(), [stem.b[0] + between(-0.1, 0.1), stem.b[1] + height * 0.1, stem.b[2] + between(-0.1, 0.1)]
          );
      break;
    case 'feather':
      if (!closeUp) {
        if (first || leafCount)
          for (let i = 0; i < 2; i++)
            blade(
              LEAF - 0.1 * i, touchDice() * TAU, leafLength * between(0.7, 1.1), between(0.4, 0.7),
              0.03 + leafLength * 0.3, leafShade(), leafCount ? along(stem.b, stem.m, stem.t, 0.12 + 0.25 * i) : stem.b
            );
      } else
        for (let i = 0; i < (first ? 5 : 2); i++) {
          const fraction = touchDice() < 0.6 ? between(0, 0.15) : between(0.15, 0.5);
          blade(
            FINE, touchDice() * TAU, leafLength * between(0.3, 0.75), between(0.3, 0.8), 0.007 + leafLength * 0.045,
            leafShade(), along(stem.b, stem.m, stem.t, fraction), sway * fraction
          );
        }
      break;
    case 'lobed':
      if (!closeUp) {
        for (let i = 0; i < (first ? 2 : 1); i++)
          blade(
            LEAF - 0.12 * i, touchDice() * TAU, leafLength * between(0.6, 1), between(0.4, 0.75),
            0.02 + leafLength * 0.32, leafShade(), along(stem.b, stem.m, stem.t, between(0, 0.35))
          );
      } else
        for (let i = 0; i < (first ? 2 : 1); i++) {
          const angle = touchDice() * TAU,
            point = along(stem.b, stem.m, stem.t, between(0.05, 0.5)),
            length = leafLength * between(0.45, 0.7),
            tip = [point[0] + Math.cos(angle) * length, point[1] + length * 0.5, point[2] + Math.sin(angle) * length],
            colour = leafShade();
          stroke(FINE, point, mid(point, tip), tip, 0.008, colour, colour, 1, 0.2, sway * 0.3, sway * 0.35);
          for (let k = 0; k < 5; k++) {
            const leafAngle = angle + (k - 2) * 0.62;
            blade(FINE, leafAngle, length * 0.55, 0.15, 0.008 + length * 0.15, vary(colour, 0.2), tip, sway * 0.35);
          }
        }
      break;
    case 'stem': {
      const count = leafCount || 4;
      if (!closeUp) {
        for (let i = 0; i < (leafCount > 4 ? 3 : 2); i++) {
          const fraction = 0.12 + (0.5 * (i + touchDice() * 0.6)) / (leafCount > 4 ? 3 : 2);
          blade(
            LEAF - 0.1 * i, touchDice() * TAU, leafLength * between(0.8, 1.1), between(0.4, 0.7),
            0.012 + leafLength * leafWidth * 1.2, leafShade(), along(stem.b, stem.m, stem.t, fraction), sway * fraction
          );
        }
      } else
        for (let i = 0; i < count; i++) {
          const fraction = 0.08 + (0.55 * (i + touchDice() * 0.5)) / count;
          blade(
            FINE, i * 2.4 + touchDice(), leafLength * between(0.7, 1.1) * (1.15 - fraction * 0.6), between(0.3, 0.65),
            0.008 + leafLength * leafWidth, leafShade(), along(stem.b, stem.m, stem.t, fraction), sway * fraction
          );
        }
    }
  }
}

let meadowGreen = GREEN; /* the green of the meadow where the plant stands: its own leaf leans a little to it */
/* A FLOWER: a clump of them at (x, z), height tall. albedo: the colour of the meadow there */
export function flower(brush, closeUp, seed, def, x, z, height, colour, albedo, seenValue, groundAt) {
  lentBrush = brush;
  level = closeUp;
  seen = seenValue;
  meadowGreen = albedo;
  plantDice = mkRng(seed);
  touchDice = mkRng(seed + closeUp * 7919 + 1);
  const edge = def.edges && def.edges[def.tints.indexOf(colour)],
    build = edge ? {...habit(def), c2: edge} : habit(def),
    groundY = (lightY = groundAt(x, z));
  /* a kind of many colours: each clump has one of them (hues) */
  if (def.hues) colour = def.hues[seed % def.hues.length];
  if (build.head === 'silver') return silver(x, groundY, z, height, colour, albedo);
  if (!closeUp) farmark(def, x, groundY, z, height, colour);
  const stemCount = Math.max(1, Math.round(build.st * plantBetween(0.7, 1.3))),
    startAngle = plantDice() * TAU,
    spread = Math.min(0.5, 0.06 + 0.07 * build.st + height * 0.06);
  for (let k = 0; k < stemCount; k++) {
    const angle = startAngle + k * 2.4,
      spacing = k ? spread * Math.sqrt(k / stemCount) * plantBetween(0.7, 1.2) : 0,
      stemHeight = height * (k ? plantBetween(0.68, 1.02) : 1),
      leanAngle = plantDice() * TAU,
      lean = stemHeight * plantBetween(0.04, 0.2),
      foot = [x + Math.cos(angle) * spacing, 0, z + Math.sin(angle) * spacing];
    foot[1] = groundAt(foot[0], foot[2]) - 0.03;
    const stem = {
        b: foot,
        h: stemHeight,
        la: leanAngle,
        m: [
          foot[0] + Math.cos(leanAngle) * lean * 0.3, foot[1] + stemHeight * 0.54,
          foot[2] + Math.sin(leanAngle) * lean * 0.3
        ],
        t: [foot[0] + Math.cos(leanAngle) * lean, foot[1] + stemHeight, foot[2] + Math.sin(leanAngle) * lean]
      },
      sway = stemHeight * 0.2;
    const stemColour = shade(
      build.sc || mix3(build.lc, [0.2, 0.26, 0.08], 0.4), [SUNH[0] * 0.4, 0.6, SUNH[2] * 0.4], plantBetween(0.8, 1.1)
    );
    /* from a little way off the stems of small flowers are lost in the grass, and the first two stems show the leaf of
       the clump */
    const rankJitter = plantDice();
    if (!closeUp) {
      if (stemHeight > 0.16)
        stroke(
          LEAF - 0.1 * rankJitter, stem.b, stem.m, stem.t, (0.009 + stemHeight * 0.009) * build.stem, stemColour,
          times(stemColour, 1.2), 1, 0, 0, sway, 0.3, 0, 0.6
        );
    }
    if (build.lf !== 'none' && (closeUp || k < 2)) leaves(build, stem, height, stemHeight, !k);
    blooms(build, stem, stemHeight, colour, stemColour, sway);
  }
}
/* the heads of one stem. At level 0 each is one dab or one flick; at level 1 its petals */
function blooms(build, stem, stemHeight, colour, stemColour, sway) {
  const closeUp = level,
    fullRadius = build.r * HEAD_SCALE,
    upNormal = UP_NORMAL();
  if (build.head === 'spike') return spike(build, stem, stemHeight, colour, stemColour, sway);
  /* where the heads are: the top of the stem, and for more than one the ends of small branches off it (top: all from
     its top) */
  for (let i = 0; i < build.per; i++) {
    const fraction = build.top ? 1 : i ? 1 - 0.38 * Math.pow(plantDice(), 1.3) : 1,
      point = along(stem.b, stem.m, stem.t, fraction),
      angle = stem.la + i * 2.4 + plantDice(),
      branch = build.per > 1 ? (i || build.top ? stemHeight * plantBetween(0.07, 0.16) + fullRadius * 0.8 : 0) : 0,
      centre = [
        point[0] + Math.cos(angle) * branch,
        point[1] +
          branch * (build.top ? (build.nod ? 0.1 : 0.5) : 1.1) +
          (build.top ? 0 : (1 - fraction) * stemHeight * 0.5),
        point[2] + Math.sin(angle) * branch
      ],
      radius = fullRadius * plantBetween(0.85, 1.15);
    const tiltAngle = plantDice() * TAU,
      tilt = plantBetween(0.1, 0.45),
      axis = norm([Math.cos(tiltAngle) * tilt + SUNH[0] * 0.35, 1, Math.sin(tiltAngle) * tilt + SUNH[2] * 0.35]);
    if (branch && closeUp)
      stroke(
        FINE, point, [mid(point, centre)[0], mid(point, centre)[1] + branch * 0.12, mid(point, centre)[2]], centre,
        0.006 + stemHeight * 0.003, stemColour, stemColour, 1, 0.2, sway * fraction, sway
      );
    const petalColour = shade(colour, upNormal, between(0.9, 1.12)),
      heartColour = shade(build.hub, upNormal);
    if (!closeUp) {
      /* from a little way off: one dab, flat or round or long by what it is. It goes as the petals come */
      const rank = BODY + 0.3 * (i / build.per),
        shape =
          build.head === 'umbel'
            ? 0.35
            : build.head === 'ball' || build.head === 'cotton'
              ? 0.95
              : build.head === 'bell' || build.head === 'trumpet' || build.head === 'iris'
                ? 1.1
                : build.head === 'hood'
                  ? 1.9
                  : build.up > 0.6
                    ? 1
                    : 0.62,
        scale =
          build.head === 'umbel'
            ? 0.95
            : build.head === 'iris'
              ? 0.75
              : build.head === 'spider'
                ? 0.8
                : build.head === 'hood'
                  ? 0.8
                  : 1;
      const dabPoint = build.nod || build.head === 'bell' ? [centre[0], centre[1] - radius * 0.8, centre[2]] : centre;
      dab(
        rank, dabPoint, radius * scale, petalColour, build.c2 ? shade(build.c2, upNormal) : light(petalColour), sway,
        build.head === 'umbel' || build.head === 'spider' ? 0 : 3, shape, 0.4, 0.9, NEARGO
      );
      if (build.head === 'rays' && radius > 0.04)
        dab(
          LEAF, offset(centre, axis, radius * 0.12), radius * build.hr, heartColour, heartColour, sway, 3, 0.6, 0.1,
          0.3, NEARGO
        );
      if (build.head === 'hood')
        dab(
          BODY, [centre[0], centre[1] - radius * 0.3, centre[2]], radius * 0.24, shade([0.76, 0.7, 0.14], upNormal),
          shade([0.82, 0.76, 0.22], upNormal), sway, 3, 3, 0.1
        );
      continue;
    }
    switch (build.head) {
      case 'rays':
        {
          if (build.cone) {
            ring(centre, axis, radius, build.n, build.up, build.pw, colour, 0, sway);
            const tip = offset(centre, axis, radius * 0.5);
            stroke(
              FINE, offset(centre, axis, -radius * 0.1), offset(centre, axis, radius * 0.2), tip, radius * build.hr * 2,
              heartColour, light(heartColour), 0, 0.2, sway, sway
            );
          } else {
            ring(centre, axis, radius, build.n, build.up, build.pw, colour, build.c2, sway);
            dab(
              FINE, offset(centre, axis, radius * 0.1), radius * build.hr, heartColour, light(heartColour), sway, 3,
              0.75, 0.1
            );
          }
        }
        break;
      case 'cup':
        {
          const headAxis = build.nod ? norm([Math.cos(angle) * 0.7, -build.nod, Math.sin(angle) * 0.7]) : axis,
            headCentre = build.nod ? [centre[0], centre[1] - radius * 0.2, centre[2]] : centre;
          if (build.back) {
            /* petals bent back over a hanging heart */
            const heart = [centre[0], centre[1] - radius * 0.7, centre[2]];
            stroke(
              FINE,
              centre,
              [
                centre[0] + Math.cos(angle) * radius * 0.25, centre[1] + radius * 0.1,
                centre[2] + Math.sin(angle) * radius * 0.25
              ],
              heart,
              0.008 + radius * 0.08,
              stemColour,
              stemColour,
              1,
              0.2,
              sway,
              sway
            );
            ring(heart, [0, 1, 0], radius, build.n, build.up, build.pw, colour, build.c2, sway, {bow: 0.3});
            dab(
              FINE, [heart[0], heart[1] - radius * 0.15, heart[2]], radius * build.hr * 1.3, heartColour, heartColour,
              sway, 3, 1.2, 0.1
            );
          } else {
            ring(headCentre, headAxis, radius, build.n, build.up, build.pw, colour, build.c2, sway, {
              sh: build.pw > 0.75 ? 3 : 2, in: 0.2, bow: -0.1
            });
            dab(
              FINE, offset(headCentre, headAxis, radius * 0.18), radius * build.hr, heartColour, light(heartColour),
              sway, 3, 0.8, 0.1
            );
          }
        }
        break;
      case 'ball':
        {
          for (let k = 0; k < build.n; k++) {
            const lift = lerp(-0.35, 1, (k + 0.5) / build.n),
              angle = k * 2.4,
              spread = Math.sqrt(1 - lift * lift),
              direction = [Math.cos(angle) * spread, lift * (build.flat || 1), Math.sin(angle) * spread],
              length = radius * (build.shag ? between(0.8, 1.35) : between(0.85, 1.1)),
              tip = offset(centre, direction, length),
              petalColour = shade(
                vary(colour, 0.25), norm([direction[0], direction[1] + 0.3, direction[2]]), between(0.85, 1.1)
              );
            stroke(
              FINE, offset(centre, direction, length * (build.thin ? 0.1 : 0.25)),
              [mid(centre, tip)[0], mid(centre, tip)[1] + length * 0.12, mid(centre, tip)[2]], tip,
              build.thin ? radius * 0.1 : radius * (build.shag ? 0.35 : 0.6), petalColour, light(petalColour),
              build.thin ? 1 : 2, 0.2, sway, sway, 0.5, 0.2
            );
            if (build.thin)
              dab(
                FINE, tip, radius * 0.09, shade([0.95, 0.75, 0.2], upNormal), shade([0.98, 0.8, 0.3], upNormal), sway
              );
          }
        }
        break;
      case 'cotton':
        {
          const foot = [centre[0], centre[1], centre[2]];
          for (let k = 0; k < build.n; k++) {
            const angle = touchDice() * TAU,
              tip = [
                foot[0] + Math.cos(angle) * radius * 0.7, foot[1] - radius * between(0.6, 1.6),
                foot[2] + Math.sin(angle) * radius * 0.7
              ],
              tuftColour = shade(vary(colour, 0.12), [Math.cos(angle) * 0.5, 0.6, Math.sin(angle) * 0.5]);
            stroke(
              FINE,
              foot,
              [
                mid(foot, tip)[0] + Math.cos(angle) * radius * 0.4, foot[1] - radius * 0.15,
                mid(foot, tip)[2] + Math.sin(angle) * radius * 0.4
              ],
              tip,
              radius * 0.75,
              tuftColour,
              light(tuftColour),
              2,
              0.5,
              sway,
              sway,
              0.7,
              0.2
            );
          }
        }
        break;
      case 'spray':
        for (let k = 0; k < 3; k++)
          dab(
            FINE,
            [
              centre[0] + between(-1, 1) * radius * 3.2, centre[1] + between(-0.5, 0.5) * radius * 3,
              centre[2] + between(-1, 1) * radius * 3.2
            ],
            radius * 1.1,
            times(petalColour, between(0.72, 1.05)),
            light(petalColour),
            sway,
            3,
            0.7
          );
        break;
      case 'bell':
        {
          /* hanging bells: each a short skirt, darker toward its mouth so that one stands clear of the next, and a
             lighter lip */
          const bottom = [centre[0], centre[1] - radius * 2.1, centre[2]],
            middle = [centre[0], centre[1] - radius, centre[2]];
          stroke(
            FINE, centre, middle, bottom, radius * 1.7, petalColour, times(petalColour, 0.55), 0, 0, sway, sway, 0.5,
            0.2
          );
          ring(
            [centre[0], centre[1] - radius * 1.7, centre[2]], [0, -1, 0], radius * 1.15, 4, 0.5, 0.55,
            mix3(colour, GLINT, 0.12), 0, sway
          );
          if (build.hairs)
            for (let k = 0; k < 3; k++) {
              const angle = touchDice() * TAU;
              stroke(
                FINE,
                centre,
                [centre[0] + Math.cos(angle) * radius, centre[1] + radius, centre[2] + Math.sin(angle) * radius],
                [
                  centre[0] + Math.cos(angle) * radius * 2.6, centre[1] + radius * 2,
                  centre[2] + Math.sin(angle) * radius * 2.6
                ],
                0.008,
                petalColour,
                light(petalColour),
                1,
                0.4,
                sway,
                sway
              );
            }
        }
        break;
      case 'umbel':
        {
          const rayCount = build.rays,
            foot = [centre[0], centre[1] - radius * (build.flat ? 0.9 : 0.7), centre[2]];
          for (let k = 0; k < rayCount; k++) {
            const angle = k * 2.4,
              spread = Math.sqrt((k + 0.3) / rayCount),
              tip = [
                centre[0] + Math.cos(angle) * spread * radius, centre[1] + (1 - spread * spread) * build.dome * radius,
                centre[2] + Math.sin(angle) * spread * radius
              ],
              rayColour = shade(vary(colour, 0.2), [
                Math.cos(angle) * spread * 0.6, 0.8, Math.sin(angle) * spread * 0.6
              ]);
            stroke(
              FINE, foot, [mid(foot, tip)[0], mid(foot, tip)[1] - radius * 0.06, mid(foot, tip)[2]], tip,
              0.008 + radius * 0.03, stemColour, stemColour, 1, 0.2, sway, sway
            );
            dab(FINE, tip, radius * 0.2, rayColour, light(rayColour), sway, 3, 0.6);
          }
        }
        break;
      case 'spider':
        {
          /* narrow petals that spread and curl back, and long threads between them */
          ring(centre, axis, radius * 0.9, build.n, 0.15, 0.13, colour, 0, sway, {bow: 0.5, in: 0.05});
          const threadColour = shade(mix3(colour, [0.98, 0.6, 0.5], 0.3), upNormal);
          for (let k = 0; k < 6; k++) {
            const threadAngle = k * 1.05 + touchDice() * 0.4,
              tip = [
                centre[0] + Math.cos(threadAngle) * radius * 1.25, centre[1] + radius * between(0.3, 0.75),
                centre[2] + Math.sin(threadAngle) * radius * 1.25
              ];
            stroke(
              FINE,
              centre,
              [
                centre[0] + Math.cos(threadAngle) * radius * 0.8, centre[1] + radius * 0.05,
                centre[2] + Math.sin(threadAngle) * radius * 0.8
              ],
              tip,
              0.007,
              threadColour,
              light(threadColour),
              1,
              0.2,
              sway,
              sway
            );
          }
        }
        break;
      case 'trumpet':
        {
          const axis = build.nod
              ? norm([Math.cos(angle), lerp(0.4, -0.9, build.nod), Math.sin(angle)])
              : norm([Math.cos(angle) * 0.6, 1, Math.sin(angle) * 0.6]),
            length = radius * build.long,
            mouth = build.crown ? centre : offset(centre, axis, length * 0.6);
          if (!build.crown)
            stroke(
              FINE, offset(centre, axis, -length * 0.3), offset(centre, axis, length * 0.2),
              offset(mouth, axis, radius * 0.3), radius * 0.75, times(petalColour, 0.75), petalColour, 1, 0, sway, sway,
              0.5, 0.2
            );
          ring(mouth, axis, radius, build.n, build.up, 0.42, colour, 0, sway);
          if (build.crown)
            stroke(
              FINE, centre, offset(centre, axis, radius * 0.5), offset(centre, axis, radius), radius * 0.8, heartColour,
              light(heartColour), 0, 0, sway, sway, 0.4, 0.2
            );
          else dab(FINE, offset(mouth, axis, radius * 0.15), radius * build.hr, heartColour, heartColour, sway);
        }
        break;
      case 'iris':
        {
          const gold = shade(GOLD, upNormal);
          for (let k = 0; k < 3; k++) {
            const petalAngle = angle + (k * TAU) / 3,
              dx = Math.cos(petalAngle),
              dz = Math.sin(petalAngle),
              petalColour = shade(vary(colour, 0.15), [dx * 0.5, 0.7, dz * 0.5]);
            stroke(
              FINE, centre, [centre[0] + dx * radius * 0.75, centre[1] + radius * 0.3, centre[2] + dz * radius * 0.75],
              [centre[0] + dx * radius * 1.25, centre[1] - radius * 0.65, centre[2] + dz * radius * 1.25],
              radius * 0.75, petalColour, light(petalColour), 2, 0.1, sway, sway, 0.5, 0.2
            );
            stroke(
              FINE, offset(centre, [dx, 0.5, dz], radius * 0.15), offset(centre, [dx, 0.42, dz], radius * 0.4),
              offset(centre, [dx, 0.2, dz], radius * 0.65), radius * 0.14, gold, gold, 2, 0.1, sway, sway
            );
            const innerAngle = petalAngle + TAU / 6,
              tip = [
                centre[0] + Math.cos(innerAngle) * radius * 0.35, centre[1] + radius * 1.05,
                centre[2] + Math.sin(innerAngle) * radius * 0.35
              ];
            stroke(
              FINE,
              centre,
              [
                centre[0] + Math.cos(innerAngle) * radius * 0.4, centre[1] + radius * 0.5,
                centre[2] + Math.sin(innerAngle) * radius * 0.4
              ],
              tip,
              radius * 0.32,
              light(petalColour),
              petalColour,
              2,
              0.1,
              sway,
              sway,
              0.5,
              0.2
            );
          }
        }
        break;
      case 'hood': {
        /* a white hood behind a yellow club: its back, that rises to a point bent forward over the club, and its two
           edges, that come round the club from either side */
        const facing = [Math.cos(angle), 0, Math.sin(angle)],
          at = (before, side, up) => [
            centre[0] + (facing[0] * before - facing[2] * side) * radius, centre[1] + up * radius,
            centre[2] + (facing[2] * before + facing[0] * side) * radius
          ],
          hoodColour = shade(colour, [facing[0] * -0.4, 0.8, facing[2] * -0.4]),
          innerColour = times(hoodColour, 0.86);
        stroke(
          FINE, at(-0.1, 0, -2.2), at(-0.65, 0, -0.1), at(0.15, 0, 2.1), radius * 1.35, innerColour, hoodColour, 2,
          0.05, sway, sway, 0.5, 0.2
        );
        for (const side of [-1, 1])
          stroke(
            FINE, at(0.1, side * 0.08, -2.2), at(0.1, side * 0.62, -0.35), at(0.12, side * 0.04, 2), radius * 0.6,
            hoodColour, light(hoodColour), 2, 0.05, sway, sway, 0.5, 0.2
          );
        const clubColour = shade([0.76, 0.7, 0.14], upNormal);
        stroke(
          FINE, at(0.2, 0, -1.5), at(0.2, 0, -0.55), at(0.2, 0, 0.45), radius * 0.36, clubColour, light(clubColour), 2,
          0, sway, sway
        );
      }
    }
  }
}
/* a spike: a flick of colour along the top of the stem; near by its florets, larger below and buds at the tip */
function spike(build, stem, stemHeight, colour, stemColour, sway) {
  const closeUp = level,
    upNormal = UP_NORMAL(),
    startFraction = 1 - build.len,
    length = build.len * stemHeight,
    width = build.w * length * (HEAD_SCALE * 0.75),
    pointAt = t => {
      const point = along(stem.b, stem.m, stem.t, t);
      if (build.arch) {
        const bend = Math.max(0, (t - startFraction) / build.len);
        point[0] += Math.cos(stem.la) * length * 0.45 * bend * bend;
        point[2] += Math.sin(stem.la) * length * 0.45 * bend * bend;
        point[1] -= length * 0.3 * bend * bend;
      }
      return point;
    };
  const baseColour = build.c2 || (build.pale ? mix3(colour, [0.95, 0.92, 0.92], build.pale) : 0),
    colourAt = t =>
      baseColour
        ? mix3(baseColour, colour, Math.min(1, Math.max(0, ((t - startFraction) / build.len) * 1.6 - 0.2)))
        : colour;
  const bar = (start, middle, end, width, rankStep) => {
    const baseShade = shade(colourAt(startFraction + 0.1), upNormal, between(0.9, 1.1)),
      c2 = shade(colour, upNormal, between(1, 1.2));
    stroke(
      BODY + rankStep, start, middle, end, width, baseColour ? baseShade : times(c2, 0.85), c2, 2,
      build.open ? 0.55 : 0.3, sway * startFraction, sway, 0.45, 0.3, 0.6, NEARGO
    );
  };
  const floret = (point, angle, radius, t) => {
    const dx = Math.cos(angle),
      dz = Math.sin(angle),
      floretColour = shade(vary(colourAt(t), 0.2), norm([dx * 0.4, 0.9, dz * 0.4]), between(0.86, 1.14)),
      swayHere = sway * t;
    if (build.fl === 'bell')
      stroke(
        FINE, point, [point[0] + dx * radius * 0.7, point[1] + radius * 0.12, point[2] + dz * radius * 0.7],
        [point[0] + dx * radius * 1.15, point[1] - radius * 0.8, point[2] + dz * radius * 1.15], radius * 0.6,
        light(floretColour), times(floretColour, 0.52), 0, 0, swayHere, swayHere, 0.5, 0.25
      ); /* dark in its mouth, or one bell runs into the next */
    else if (build.fl === 'pea')
      stroke(
        FINE, [point[0] + dx * radius * 0.1, point[1] - radius * 0.1, point[2] + dz * radius * 0.1],
        [point[0] + dx * radius * 0.65, point[1] + radius * 0.02, point[2] + dz * radius * 0.65],
        [point[0] + dx * radius * 1.05, point[1] + radius * 0.42, point[2] + dz * radius * 1.05], radius * 0.5,
        times(floretColour, 0.72), light(floretColour), 2, 0.15, swayHere, swayHere, 0.5, 0.25
      );
    else if (build.fl === 'brush')
      stroke(
        FINE, point, [point[0] + dx * radius * 0.5, point[1] + radius * 0.5, point[2] + dz * radius * 0.5],
        [point[0] + dx * radius * 0.95, point[1] + radius * 1.15, point[2] + dz * radius * 0.95], radius * 0.42,
        floretColour, light(floretColour), 2, 0.25, swayHere, swayHere, 0.5, 0.25
      );
    else if (build.fl === 'star') {
      const centre = [point[0] + dx * radius * 0.6, point[1] + radius * 0.2, point[2] + dz * radius * 0.6];
      ring(centre, norm([dx, 0.6, dz]), radius * 0.62, 4, 0.15, 0.5, colour, 0, swayHere);
    } else {
      const centre = [point[0] + dx * radius * 0.5, point[1] + radius * 0.12, point[2] + dz * radius * 0.5];
      dab(
        FINE, centre, radius * (build.open ? 0.5 : 0.42), floretColour, light(floretColour), swayHere, 3, 0.85, 0.25, 0
      );
    }
  };
  if (build.arms) {
    /* branches, each a small spike: a goldenrod's plume, an asphodel's candelabra, a mustard's dome */
    for (let i = 0; i < build.arms + 1; i++) {
      const t = i ? startFraction + ((i - 1) / build.arms) * build.len * 0.8 : startFraction,
        point = pointAt(t),
        angle = stem.la + i * 2.4,
        armLength = length * (i ? plantBetween(0.4, 0.62) * (1.15 - (0.6 * (i - 1)) / build.arms) : 1),
        rise = build.fl === 'brush' ? 0.45 : 1.15,
        tip = i
          ? [
            point[0] + Math.cos(angle) * armLength * 0.62, point[1] + armLength * rise * 0.85,
            point[2] + Math.sin(angle) * armLength * 0.62
          ]
          : stem.t,
        middle = [
          lerp(point[0], tip[0], 0.6), lerp(point[1], tip[1], 0.62) + (i ? armLength * 0.06 : 0),
          lerp(point[2], tip[2], 0.6)
        ],
        width = length * build.w * (i ? 0.55 : 0.7);
      if (!closeUp) bar(point, middle, tip, width, 0.04 * i);
      else {
        stroke(FINE, point, middle, tip, 0.006 + stemHeight * 0.004, stemColour, stemColour, 1, 0.2, sway * t, sway);
        for (let k = 0; k < 5; k++) {
          const fraction = 0.25 + k * 0.17;
          floret(
            along(point, middle, tip, fraction), k * 2.4 + touchDice(), width * (0.62 - 0.3 * fraction) * 1.2,
            lerp(t, 1, fraction)
          );
        }
      }
    }
    return;
  }
  if (build.whorls) {
    for (let i = 0; i < build.whorls; i++) {
      const t = startFraction + ((i + 0.6) / build.whorls) * build.len,
        point = pointAt(Math.min(1, t)),
        radius = width * (1.25 - (0.6 * i) / build.whorls);
      if (!closeUp) {
        const whorlColour = shade(colour, upNormal, between(0.9, 1.12));
        dab(BODY + 0.05 * i, point, radius, whorlColour, light(whorlColour), sway * t, 0, 0.5, 0.3, 0.5, NEARGO);
      } else for (let k = 0; k < 7; k++) floret(point, (k * TAU) / 7 + touchDice() * 0.4, radius * 0.95, t);
    }
    return;
  }
  if (!closeUp) {
    bar(
      pointAt(startFraction), pointAt(startFraction + build.len * 0.5), pointAt(1.02), width * (build.open ? 1.3 : 1.7),
      0
    );
    if (build.wool) {
      const woolColour = shade([0.6, 0.55, 0.5], upNormal);
      stroke(
        LEAF, pointAt(startFraction), pointAt(startFraction + 0.2), pointAt(0.9), width * 1.2, woolColour, woolColour,
        3, 0.5, sway * 0.5, sway
      );
    }
    return;
  }
  const floretCount = build.few || (build.dense ? 15 : build.open ? 9 : build.fl === 'pea' ? 17 : 14);
  for (let i = 0; i < floretCount; i++) {
    const along = (i + 0.5) / floretCount,
      t = startFraction + along * build.len,
      angle = build.side ? stem.la + between(-0.9, 0.9) : i * 2.4 + touchDice() * 0.5;
    floret(
      pointAt(Math.min(1, t)), angle,
      width * (build.fl === 'pea' ? lerp(1.35, 0.35, along) : lerp(1.2, 0.45, along * along)) * between(0.88, 1.12) *
        (build.open ? 1.15 : 1),
      t
    );
  }
  const tipColour = shade(mix3(colour, build.lc, 0.35), upNormal, 0.9);
  stroke(
    FINE, pointAt(0.93), pointAt(1), offset(pointAt(1), [0, 1, 0], length * 0.05), width * 0.5, tipColour, tipColour, 2,
    0.2, sway, sway
  );
}
/* silver grass: a tussock of long arching blades, and over it fans of silver threads that lean with the wind */
function silver(x, y, z, height, colour, albedo) {
  const closeUp = level,
    stemCount = 3,
    startAngle = plantDice() * TAU,
    reach = 1.3;
  for (let i = 0; i < (closeUp ? 7 : 4); i++) {
    const angle = touchDice() * TAU,
      length = height * between(0.6, 0.85),
      colour = shade(
        mix3(albedo, [0.5, 0.44, 0.22], 0.35), [Math.cos(angle) * 0.3, 0.8, Math.sin(angle) * 0.3], between(0.8, 1.15)
      );
    stroke(
      closeUp ? FINE : 0.12 + 0.13 * i, [x + between(-0.12, 0.12), y - 0.04, z + between(-0.12, 0.12)],
      [x + Math.cos(angle) * length * 0.28, y + length * 0.75, z + Math.sin(angle) * length * 0.28],
      [x + Math.cos(angle) * length * 0.75, y + length * 0.6, z + Math.sin(angle) * length * 0.75],
      0.02 + height * (closeUp ? 0.012 : 0.026), colour, light(colour), 1, 0.35, 0, height * 0.2, 0.5, 0, 0.8, 0, reach
    );
  }
  for (let k = 0; k < stemCount; k++) {
    const angle = startAngle + k * 2.1,
      lean = height * plantBetween(0.12, 0.3),
      foot = [x + plantBetween(-0.2, 0.2), y - 0.04, z + plantBetween(-0.2, 0.2)],
      stemHeight = height * plantBetween(0.85, 1.08),
      top = [foot[0] + Math.cos(angle) * lean, y + stemHeight * 0.86, foot[2] + Math.sin(angle) * lean],
      stemColour = shade([0.5, 0.44, 0.28], [0, 0.8, 0]),
      sway = height * 0.24,
      fanAngle = startAngle + plantBetween(-0.5, 0.5),
      rankOffset = 0.1 * k;
    if (!closeUp) {
      stroke(
        0.35 + rankOffset, foot,
        [foot[0] + Math.cos(angle) * lean * 0.3, y + stemHeight * 0.48, foot[2] + Math.sin(angle) * lean * 0.3], top,
        0.02 + height * 0.012, stemColour, times(stemColour, 1.3), 1, 0.2, 0, sway, 0.5, 0, 0.7, 0, reach
      );
      for (let i = 0; i < 2; i++) {
        const angle = fanAngle + (i - 0.5) * 0.9,
          length = height * 0.22,
          threadColour = shade(colour, UP_NORMAL(), between(0.9, 1.1));
        stroke(
          rankOffset + 0.12 * i, [top[0], top[1] - height * 0.04, top[2]],
          [top[0] + Math.cos(angle) * length * 0.22, top[1] + length * 0.55, top[2] + Math.sin(angle) * length * 0.22],
          [top[0] + Math.cos(angle) * length * 0.75, top[1] + length * 0.85, top[2] + Math.sin(angle) * length * 0.75],
          height * 0.075, threadColour, light(threadColour), 2, 0.6, sway, sway * 1.4, 0.7, 0.2, 0.4, NEARGO, reach
        );
      }
    } else
      for (let i = 0; i < 9; i++) {
        const angle = fanAngle + (i / 8 - 0.5) * 2.1,
          length = height * between(0.18, 0.27),
          threadColour = shade(vary(colour, 0.15), UP_NORMAL(), between(0.9, 1.15));
        stroke(
          FINE, [top[0], top[1] - height * 0.05 + i * 0.008, top[2]],
          [top[0] + Math.cos(angle) * length * 0.25, top[1] + length * 0.6, top[2] + Math.sin(angle) * length * 0.25],
          [top[0] + Math.cos(angle) * length * 0.8, top[1] + length * 0.8, top[2] + Math.sin(angle) * length * 0.8],
          0.01 + height * 0.006, threadColour, light(threadColour), 2, 0.4, sway, sway * 1.45, 0.8, 0.2
        );
      }
  }
}

/* A CUSHION at (x, z), height high and some half a metre across; rowX, rowZ: the way its row runs, where it grows in
   rows (lavender); stone: the colour of the stone it sits on */
export function cushion(
  brush, closeUp, seed, def, x, z, height, colour, albedo, seenValue, groundAt, rowX, rowZ, stone
) {
  lentBrush = brush;
  level = closeUp;
  seen = seenValue;
  meadowGreen = albedo;
  plantDice = mkRng(seed);
  touchDice = mkRng(seed + closeUp * 7919 + 1);
  const build = habit(def),
    y = (lightY = groundAt(x, z)),
    upNormal = UP_NORMAL(),
    inRows = rowX !== undefined,
    moundRadius = inRows ? 0.8 : plantBetween(0.32, 0.6),
    startAngle = inRows ? 0 : plantDice() * TAU,
    dx = inRows ? rowX : Math.cos(startAngle),
    dz = inRows ? rowZ : Math.sin(startAngle),
    sway = height * 0.1;
  const dome = build.body === 'pad' && build.fl !== 'none',
    leafColour =
      build.body === 'puffs' ? colour : mix3(mix3(build.lc, albedo, dome ? 0.4 : 0.2), colour, build.red),
    tone = (normal, brightness) => shade(vary(leafColour, 0.16), normal, brightness),
    bloomBase = shade(colour, upNormal, between(0.9, 1.12)),
    heartColour = shade(build.hub, upNormal);
  const onStone = build.stone && stone && plantDice() < build.stone ? 1 : 0,
    baseY = y + (onStone ? 0.07 + height * 0.35 : 0);
  /* a moss campion or a saxifrage is some tight domes of a hand or two across, close together: [x, z, half-width] of
     each. The first is the largest, and sits on the stone where there is one */
  const domes = [];
  if (dome)
    for (let i = 0; i < 4; i++) {
      const angle = startAngle + i * 2.1 + plantBetween(-0.5, 0.5),
        distance = i ? moundRadius * plantBetween(0.45, 0.85) : 0;
      domes.push([
        x + Math.cos(angle) * distance, z + Math.sin(angle) * distance, moundRadius * (i ? plantBetween(0.2, 0.36) : 0.46)
      ]);
    }
  /* on the mound: a place u along and v across (-1 to 1), and how high it stands there */
  const onMound = (u, v, heightScale = 1) => [
    x + dx * u * moundRadius - dz * v * moundRadius * 0.8,
    baseY + height * heightScale * Math.sqrt(Math.max(0.05, 1 - u * u * 0.8 - v * v * 0.8)),
    z + dz * u * moundRadius + dx * v * moundRadius * 0.8
  ],
    randomSpot = () => {
      const angle = touchDice() * TAU,
        radius = Math.sqrt(touchDice()) * 0.95;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius];
    },
    /* a place on one of the domes, share of the way up it */
    onDome = (i, share = 1) => {
      const [domeX, domeZ, half] = domes[i % domes.length],
        angle = touchDice() * TAU,
        out = Math.sqrt(touchDice()) * 0.85;
      return [
        domeX + Math.cos(angle) * out * half,
        (i % domes.length ? groundAt(domeX, domeZ) : baseY) + domeHeight(half) * share * (1 - out * out * 0.6),
        domeZ + Math.sin(angle) * out * half
      ];
    },
    domeHeight = half => Math.max(height * 0.9, half * 0.7),
    /* one mark of the brush over a low round thing, from edge to edge. on: its middle on the ground, half: half how wide
       it is, high: how high; way: which way the mark goes over; reach: how far to either side, up: how high its middle
       lies, sunward: how far it is moved toward the sun, and width, all in shares of that size */
    arch = (rank, on, half, high, way, reach, up, sunward, width, c1, c2, shape, dry = 0.45) => {
      const overX = Math.cos(way) * half * reach,
        overZ = Math.sin(way) * half * reach,
        topX = on[0] + SUNH[0] * half * sunward,
        topZ = on[2] + SUNH[2] * half * sunward,
        foot = on[1] + high * (up - 0.62 * reach);
      stroke(
        rank, [topX - overX, foot, topZ - overZ], [topX, on[1] + high * up, topZ], [topX + overX, foot, topZ + overZ],
        high * width, c1, c2, shape, dry, 0, 0, 0.15, 0, 0.3
      );
    },
    /* and short marks laid round it, count of them, each on the skin of it and as light as the way it looks there: they
       are what makes it round. Laid across each other over the top, long ones made a star of it. albedo: the colour of
       one; wide: how broad, in shares of its height; leaf: of what leaves (0: none) */
    scales = (rank, step, on, half, high, count, albedo, wide, leaf, turn, gain = 1) => {
      for (let k = 0; k < count; k++) {
        const way = turn + k * 2.4,
          out = 0.74 * Math.sqrt((k + 0.35) / count),
          dirX = Math.cos(way),
          dirZ = Math.sin(way),
          reach = half * between(0.36, 0.52),
          midX = on[0] + dirX * out * half,
          midZ = on[2] + dirZ * out * half,
          up = on[1] + high * (1 - 0.75 * out * out - 0.12),
          c = shade(vary(albedo, 0.12), norm([dirX * out * 1.3, 0.75, dirZ * out * 1.3]), gain * between(0.95, 1.1)),
          width = high * wide * between(0.85, 1.15);
        stroke(
          rank + step * k, [midX - dirZ * reach, up - high * 0.16, midZ + dirX * reach], [midX, up, midZ],
          [midX + dirZ * reach, up - high * 0.16, midZ - dirX * reach], width, times(c, 0.9), light(c),
          leaf ? leafage(0, width, leaf) : 0, 0.5, 0, 0, 0.15, 0, 0.3
        );
      }
    },
    /* what creeps: hardly a hand high */
    creeps = !dome && !inRows && height < 0.2 && (build.body === 'leafy' || build.body === 'pad'),
    heath = build.body === 'heath';
  if (!closeUp) {
    /* from far off one soft touch: in the colour of its flowers, or, where what it bears is berries, of its leaf (a
       crowberry's was the black of its berries: a dark oval on the meadow, which showed once the tufts stood in
       patches, step 58) */
    if (!build.dry || !W.snow) { /* dry stalks in the snow leave no patch of colour on it (dry) */
      const halfLength = inRows ? 0.8 : moundRadius * 0.95,
        /* blooms: how much of it is flower, on a pad that shows green between them */
        patchColour = shade(
          def.blooms
            ? mix3(leafColour, colour, def.blooms)
            : build.fl === 'berries' ? leafColour : build.fl === 'none' ? mix3(leafColour, albedo, 0.55) : colour,
          upNormal,
          between(0.88, 1.12)
        );
      stroke(
        0, [x - dx * halfLength, y + height * 0.45, z - dz * halfLength], [x, y + height * 0.75, z],
        [x + dx * halfLength, y + height * 0.45, z + dz * halfLength], height * 1.5 + 0.25, patchColour,
        build.fl === 'none' ? patchColour : light(patchColour), 3, 0.4, 0, 0.04, 0.2, 0.3, 0, FARIN
      );
    }
    if (onStone) {
      /* the stone it sits on: its dark body, and its planes in the light. A dome covers the top: of its stone only the
         side shows */
      const darkColour = shade(stone, [-SUNH[0] * 0.15, 0.7, -SUNH[2] * 0.15], dome ? 0.85 : 0.66),
        half = moundRadius * 0.95,
        high = 0.12 + height * 0.6,
        on = [x, y, z];
      /* a cobble, in planes, as those of the ground (sward.js) */
      for (let k = 0; k < 3; k++)
        arch(
          0.06 + 0.01 * k, on, half, high, startAngle + 0.4 + k * 1.05, 0.7, 0.45, 0, 1.3, darkColour, times(darkColour, 1.15),
          0, 0.2
        );
      if (!dome) scales(0.4, 0.01, on, half * 0.85, high, 5, stone, 0.6, 0, startAngle);
    }
    if (build.body === 'runner') {
      /* shoots that taper, no broader than a hand: a broad flat one that ran toward the eye hung down before the mat
         as a pale shard */
      const runnerWidth = 0.035 + height * 0.3;
      for (let i = 0; i < 5; i++) {
        const angle = startAngle + i * 1.26 + between(-0.3, 0.3),
          length = moundRadius * between(0.9, 1.4),
          colour = tone([Math.cos(angle) * 0.3, 0.8, Math.sin(angle) * 0.3], between(0.85, 1.15)),
          tip = [x + Math.cos(angle) * length, 0, z + Math.sin(angle) * length];
        tip[1] = groundAt(tip[0], tip[2]) + height * 0.35;
        stroke(
          0.12 + 0.12 * i,
          [x, y + height * 0.3, z],
          [
            (x + tip[0]) / 2 - Math.sin(angle) * length * 0.15, y + height * 0.6,
            (z + tip[2]) / 2 + Math.cos(angle) * length * 0.15
          ],
          tip,
          runnerWidth,
          colour,
          light(colour),
          leafage(2, runnerWidth, 0.03),
          0.4,
          0,
          0,
          0.2,
          0,
          0.4
        );
      }
    } else if (build.body === 'heath') {
      const darkColour = tone([0, 0.5, 0], 0.85),
        bodyShape = leafage(0, moundRadius * 1.25, 0.03);
      for (let i = 0; i < 2; i++) {
        const u = i - 0.5;
        stroke(
          0.1 + 0.1 * i, [x + dx * u * moundRadius * 0.8, baseY - 0.03, z + dz * u * moundRadius * 0.8],
          [x + dx * u * moundRadius * 0.8, baseY + height * 0.35, z + dz * u * moundRadius * 0.8],
          [x + dx * u * moundRadius, baseY + height * 0.7, z + dz * u * moundRadius], moundRadius * 1.25, darkColour,
          times(darkColour, 1.3), bodyShape, 0.6, 0, sway, 0.1
        );
      }
      /* its sprays: leaf at the foot, bloom toward the tip */
      const bloomShare = 0.75;
      for (let i = 0; i < 8; i++) {
        const [u, v] = randomSpot(),
          point = onMound(u, v, 0.55),
          facing = [u * dx, 0.8, u * dz],
          brightness = between(0.85, 1.15),
          footColour = shade(leafColour, facing, brightness),
          sprigColour = shade(mix3(leafColour, colour, bloomShare), facing, brightness);
        stroke(
          0.2 + 0.07 * i,
          point,
          [point[0] + u * 0.02, point[1] + height * 0.3, point[2] + v * 0.02],
          [
            point[0] + dx * u * 0.08 - dz * v * 0.08, point[1] + height * 0.62, point[2] + dz * u * 0.08 + dx * v * 0.08
          ],
          0.03 + height * 0.09,
          footColour,
          light(sprigColour),
          /* broken into its small bells: whole, it was one long petal */
          leafage(2, 0.03 + height * 0.09, 0.02),
          0.55,
          sway * 0.5,
          sway * 1.5,
          /* hardly any light comes through a heather's bells: at .4 a heath glowed pink against a red sun */
          0.31,
          0.15,
          0.5
        );
      }
    } else if (build.body === 'blades') {
      for (let i = 0; i < 5; i++) {
        const angle = touchDice() * TAU,
          length = moundRadius * between(0.4, 0.7),
          colour = tone([Math.cos(angle) * 0.4, 0.8, Math.sin(angle) * 0.4], between(0.8, 1.2));
        stroke(
          0.15 + 0.1 * i, [x + Math.cos(angle) * length * 0.2, baseY, z + Math.sin(angle) * length * 0.2],
          [x + Math.cos(angle) * length * 0.5, baseY + height * 0.5, z + Math.sin(angle) * length * 0.5],
          [x + Math.cos(angle) * length, baseY + height * 0.45, z + Math.sin(angle) * length], 0.06 + height * 0.2,
          colour, light(colour), 2, 0.4, 0, sway, 0.3, 0, 0.4
        );
      }
    } else if (build.body === 'puffs') {
      for (let i = 0; i < 5; i++) {
        const [u, v] = randomSpot(),
          point = onMound(u, v, 0.6),
          colour = shade(
            vary(leafColour, 0.12), [u * dx * 0.5 + SUNH[0] * 0.3, 0.75, u * dz * 0.5 + SUNH[2] * 0.3],
            between(0.8, 1.1)
          );
        stroke(
          0.12 + 0.1 * i, [point[0] - dx * 0.1, point[1] - height * 0.3, point[2] - dz * 0.1], point,
          [point[0] + dx * 0.1, point[1] - height * 0.3, point[2] + dz * 0.1], 0.1 + height * 0.6, times(colour, 0.8),
          colour, 0, 0.35, 0, 0, 0, 0, 0.3
        );
      }
    } else if (dome) {
      /* each dome: marks of the brush that arch over it from edge to edge, three ways across, for its shaded body, and on
         that short ones round it, each in its own light. No longer than that: one that runs at the eye hung out of it as a
         stalk. As one soft ball in the shade
         and another in the light (until 2026-12-24) it was a smooth pebble, with no brush in it, and the only thing in
         a tundra that looked so. Its half-width was the whole plant's once, and from the height the eye has a dome a
         metre wide and a hand high was a dark sliver */
      domes.forEach(([domeX, domeZ, half], i) => {
        const footY = i ? groundAt(domeX, domeZ) : baseY,
          high = domeHeight(half),
          darkColour = shade(vary(leafColour, 0.14), [-SUNH[0] * 0.35, 0.65, -SUNH[2] * 0.35], 0.92),
          turn = startAngle + i * 1.3,
          on = [domeX, footY, domeZ];
        for (let k = 0; k < 3; k++)
          arch(
            0.08 + 0.05 * i + 0.01 * k, on, half, high, turn + k * 1.05, 0.72, 0.5, -0.04, 1.05, darkColour,
            times(darkColour, 1.2), 0
          );
        scales(0.15 + 0.05 * i, 0.07, on, half, high, 6, leafColour, 0.42, 0, turn);
      });
    } else if (creeps) {
      /* what creeps: a few flat marks on the ground in its shade, laid beside each other as those of the ground are,
         and on them small tufts of leaf (of a moss, low hummocks) that stand by themselves, those at the rim closer to
         the meadow's colour, so that the patch has no edge. As one body and six broad marks, each four times as wide as
         high, it was a bundle of dark slivers on the grass wherever the eye looked flat along it. Its shade was a soft
         stain until 2026-12-24, a green pool of an airbrush under what was painted */
      const moss = build.body === 'pad',
        lying = normalAt(x, z);
      for (let i = 0; i < 4; i++) {
        const aside = (i - 1.5) * 0.36 * moundRadius,
          along = between(-0.2, 0.2) * moundRadius,
          half = moundRadius * (i % 3 ? 0.68 : 0.45),
          midX = x - dz * aside + dx * along,
          midZ = z + dx * aside + dz * along,
          stain = shade(mix3(leafColour, albedo, between(0.5, 0.8)), upNormal, between(0.84, 0.93)),
          end = way => {
            const endX = midX + dx * half * way,
              endZ = midZ + dz * half * way;
            return [endX, groundAt(endX, endZ) + 0.03, endZ];
          };
        stroke(
          0.06 + 0.01 * i, end(-1), [midX, groundAt(midX, midZ) + 0.04, midZ], end(1), moundRadius * 0.4, stain,
          times(stain, 1.06), leafage(0, moundRadius * 0.4, 0.05), 0.6, 0, 0, 0.1, 0, 0, 0, 1, lying
        );
      }
      for (let i = 0, count = moss ? 7 : 9; i < count; i++) {
        const angle = startAngle + i * 2.4,
          out = Math.sqrt((i + 0.4) / count) * between(0.85, 1.15),
          tuftX = x + Math.cos(angle) * out * moundRadius,
          tuftZ = z + Math.sin(angle) * out * moundRadius,
          tuftY = groundAt(tuftX, tuftZ),
          high = Math.max(moss ? 0.05 : 0.07, height * between(0.75, 1.2)) * (1.1 - 0.3 * out),
          half = moss ? between(0.1, 0.17) : between(0.09, 0.14) * (build.big ? 1.25 : 1),
          sunward = Math.cos(angle) * SUNH[0] + Math.sin(angle) * SUNH[2],
          tuftColour = shade(
            vary(mix3(leafColour, albedo, 0.12 + 0.3 * out), 0.16),
            [SUNH[0] * 0.35 * sunward, 0.8, SUNH[2] * 0.35 * sunward], between(0.92, 1.1)
          ),
          on = [tuftX, tuftY, tuftZ],
          rank = 0.1 + 0.07 * i,
          leaf = build.big ? 0.05 : 0.03;
        /* its shaded body and its lit top, over it from edge to edge: standing up, they were cut off square */
        if (moss) {
          arch(rank, on, half, high, angle, 1, 0.5, 0, 0.95, times(tuftColour, 0.74), times(tuftColour, 0.86), 0);
          scales(rank + 0.02, 0.01, on, half, high, 3, mix3(leafColour, albedo, 0.12 + 0.3 * out), 0.5, 0, angle);
        } else {
          arch(
            rank, on, half, high, angle, 1.1, 0.55, 0, 1.15, times(tuftColour, 0.74), times(tuftColour, 0.86),
            leafage(2, high * 1.15, leaf), 0.4
          );
          arch(
            rank + 0.02, on, half, high, angle + 1.2, 0.95, 0.85, 0.12, 0.8, times(tuftColour, 0.95), light(tuftColour),
            leafage(2, high * 0.8, leaf), 0.4
          );
        }
      }
    } else {
      /* a mound: upright touches side by side, so that it has a foot and a top from wherever it is seen. The shaded
         body first, then the side the sun is on. All but a moss are leaves to the ground: marks of leafage */
      const darkColour = shade(
        vary(mix3(build.lc, leafColour, 0.35), 0.16), [-SUNH[0] * 0.15, 0.6, -SUNH[2] * 0.15],
        build.body === 'pad' ? 0.95 : 0.8
      ),
        midColour = tone([0, 0.7, 0], 0.97),
        lightColour = tone([SUNH[0] * 0.5, 0.8, SUNH[2] * 0.5], 1.1),
        dryness = build.body === 'pad' ? 0.3 : 0.55,
        layerCount = inRows ? 4 : 3,
        layerWidth = moundRadius * (inRows ? 0.85 : 1.1) * (build.body === 'pad' ? 0.85 : 0.7),
        bodyWidth = moundRadius * (inRows ? 1.1 : build.body === 'pad' ? 1.25 : 1.6),
        leafSize = Math.min((build.big ? 0.05 : build.body === 'dome' ? 0.022 : 0.03) + height * 0.03, height * 0.2),
        /* a pad (a llareta) is a dome however high it is: of upright touches it was a heap of bricks */
        arched = height < 0.2 || build.body === 'pad',
        leafed = (shape, width) => (build.body === 'pad' ? shape : leafage(0, width, leafSize));
      if (arched)
        /* a low one: over it from edge to edge, or little of it is left */
        for (let k = 0; k < 3; k++)
          arch(
            0.07 + 0.01 * k, [x, baseY, z], moundRadius, height, startAngle + k * 1.05, 0.72, 0.55, 0, 1.5, darkColour,
            times(darkColour, 1.15), leafed(0, height * 1.5), 0.4
          );
      else
        stroke(
          0.08, [x, baseY - 0.04, z], [x, baseY + height * 0.36, z], [x, baseY + height * 0.8, z], bodyWidth, darkColour,
          times(darkColour, 1.15), leafed(3, bodyWidth), 0.2, 0, 0, 0.1
        );
      if (arched) scales(0.12, 0.05, [x, baseY, z], moundRadius, height * 1.1, height < 0.2 ? 9 : 16, leafColour, 0.9, build.body === 'pad' ? 0 : leafSize, startAngle);
      else for (let i = 0; i < layerCount * 2; i++) {
        const u = (((i % layerCount) + 0.5) / layerCount) * 1.7 - 0.85 + between(-0.08, 0.08),
          v = i < layerCount ? 0.25 : -0.45,
          roundness = Math.sqrt(1 - u * u * 0.7),
          colour = i % 2 ? midColour : lightColour,
          foot = [
            x + dx * u * moundRadius * 0.85 - dz * v * moundRadius * 0.6,
            baseY - 0.02 + (i < layerCount ? 0 : height * 0.15),
            z + dz * u * moundRadius * 0.85 + dx * v * moundRadius * 0.6
          ];
        stroke(
          0.1 + 0.08 * i, foot, [foot[0], foot[1] + height * 0.45 * roundness, foot[2]],
          [foot[0] + dx * u * 0.03, foot[1] + height * 0.95 * roundness, foot[2] + dz * u * 0.03],
          layerWidth, times(colour, build.body === 'pad' ? 0.86 : 0.7), colour, leafed(0, layerWidth), dryness, 0,
          sway, 0.25, 0, 0.25
        );
      }
    }
    /* its bloom from a little way off: a few dabs over it */
    if (build.fl !== 'none') {
      const bloomCount = Math.min(build.body === 'pad' ? 10 : 7, Math.ceil(build.nf * 0.5)),
        lift = build.stalk ? 1.5 : build.fl === 'spikes' ? 1.1 : 1;
      for (let i = 0; i < bloomCount; i++) {
        const [u, v] = randomSpot(),
          point = dome ? onDome(i) : onMound(u, v, lift),
          dabColour = shade(vary(colour, 0.12), upNormal, between(0.88, 1.15)),
          radius = build.fl === 'berries' ? 0.024 : (build.body === 'pad' ? 0.013 : 0.03) + build.fr * 1.1;
        if (build.fl === 'spikes')
          stroke(
            BODY + 0.05 * i, [point[0], point[1] - height * 0.15, point[2]],
            [point[0], point[1] + height * 0.12, point[2]],
            [point[0] + dx * u * 0.06, point[1] + height * (build.long || 0.4), point[2] + dz * u * 0.06],
            0.03 + height * 0.06, dabColour, light(dabColour), heath ? leafage(2, 0.03 + height * 0.06, 0.02) : 2, 0.3, sway, sway * 2.4, heath ? 0.31 : 0.4, 0.3, 0.8,
            NEARGO
          );
        else
          dab(
            BODY + 0.05 * i, point, radius * (build.fl === 'trumpets' ? 1.1 : 1), dabColour, light(dabColour), sway, 3,
            0.6, 0.3, 0.9, NEARGO
          );
      }
    }
    return;
  }
  /* LEVEL 1: its leaves and each of its flowers */
  const leafCount = build.body === 'pad' ? 10 : build.body === 'puffs' ? 10 : build.big ? 8 : 12;
  for (let i = 0; i < leafCount; i++) {
    const [u, v] = randomSpot(),
      angle = touchDice() * TAU,
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle),
      colour = tone([cosAngle * 0.4, 0.8, sinAngle * 0.4], between(0.75, 1.3)),
      c2 = light(colour);
    if (build.body === 'runner') {
      const point = onMound(u * 1.5, v * 1.5, 0.1);
      point[1] = groundAt(point[0], point[2]) + height * between(0.3, 0.6);
      const length = build.big ? 0.07 : build.fleshy ? 0.035 : 0.04;
      stroke(
        FINE,
        point,
        [
          point[0] + cosAngle * length * 0.5, point[1] + length * (build.fleshy ? 0.9 : 0.25),
          point[2] + sinAngle * length * 0.5
        ],
        [point[0] + cosAngle * length, point[1] + length * (build.fleshy ? 1.5 : 0.1), point[2] + sinAngle * length],
        length * (build.big ? 0.95 : build.fleshy ? 0.4 : 0.6),
        colour,
        c2,
        build.big ? 3 : 2,
        0.1,
        0,
        0,
        0.4
      );
    } else if (build.body === 'heath' || build.body === 'blades' || build.body === 'dome') {
      const point = onMound(u * 0.8, v * 0.8, 0.5),
        length = height * between(0.4, 0.7);
      stroke(
        FINE, point,
        [point[0] + cosAngle * length * 0.12, point[1] + length * 0.55, point[2] + sinAngle * length * 0.12],
        [point[0] + cosAngle * length * 0.35, point[1] + length, point[2] + sinAngle * length * 0.35],
        0.01 + height * 0.03, colour, c2, 1, 0.3, sway * 0.5, sway * 1.5, 0.4
      );
    } else if (build.body === 'puffs') {
      const point = onMound(u, v, 0.7),
        length = 0.02 + height * 0.3;
      stroke(
        FINE, point, [point[0] + cosAngle * length * 0.5, point[1] + length * 0.6, point[2] + sinAngle * length * 0.5],
        [point[0] + cosAngle * length, point[1] + length * 0.7, point[2] + sinAngle * length], 0.018 + height * 0.08,
        c2, light(c2), 1, 0.5, 0, 0, 0.2
      );
    } else {
      const point = dome ? onDome(i, 0.9) : onMound(u, v, 0.85),
        length = build.body === 'pad' ? 0.022 : build.big ? 0.07 : 0.04;
      stroke(
        FINE, point, [point[0] + cosAngle * length * 0.5, point[1] + length * 0.45, point[2] + sinAngle * length * 0.5],
        [point[0] + cosAngle * length, point[1] + length * 0.35, point[2] + sinAngle * length],
        length * (build.big ? 0.75 : 0.5), colour, c2, 2, 0.15, sway, sway, 0.4
      );
    }
  }
  if (build.fl === 'none') return;
  const bloomCount = Math.round(build.nf * plantBetween(0.8, 1.3)),
    radius = build.fr * HEAD_SCALE;
  for (let i = 0; i < bloomCount; i++) {
    const [u, v] = randomSpot(),
      point = dome ? onDome(i) : onMound(u, v, build.stalk ? 0.6 : 1),
      flowerColour = shade(vary(colour, 0.15), upNormal, between(0.9, 1.12)),
      axis = norm([dx * u * 0.5 - dz * v * 0.5, 1, dz * u * 0.5 + dx * v * 0.5]);
    if (build.body === 'runner') point[1] = groundAt(point[0], point[2]) + height * between(0.7, 1.1);
    if (build.stalk) {
      const foot = point.slice();
      point[1] = baseY + height * between(1.3, 1.9);
      const stalkColour = tone([0, 0.7, 0], 1);
      stroke(FINE, foot, mid(foot, point), point, 0.008, stalkColour, stalkColour, 1, 0.1, 0, sway * 2);
    }
    switch (build.fl) {
      case 'spikes':
        {
          const length = height * (build.long || 0.4) * between(0.8, 1.2),
            top = [point[0] + dx * u * 0.08, point[1] + length, point[2] + dz * u * 0.08];
          /* what carries its flowers: without it they hung in the air, one over the other */
          if (build.long || heath) {
            const stalkColour = tone([0, 0.7, 0], 1);
            stroke(
              FINE, [point[0], point[1] - height * 0.3, point[2]], point, heath ? top : mid(point, top), 0.008, stalkColour,
              stalkColour, 1, 0.1, sway, sway * 2
            );
          }
          /* a heather has many small bells, close together and to both sides of its twig */
          const bells = heath ? 7 : 3,
            reach = heath ? 0.1 : 0.15;
          for (let k = 0; k < bells; k++) {
            const fraction = (k + 0.6) / bells,
              aside = heath ? (k % 2 ? 0.009 : -0.009) * (1.2 - fraction) : 0,
              spot = [
                lerp(point[0], top[0], fraction) + between(-0.006, 0.006) + dx * aside, lerp(point[1], top[1], fraction),
                lerp(point[2], top[2], fraction) + between(-0.006, 0.006) + dz * aside
              ],
              width = build.long ? 0.022 : heath ? 0.02 : 0.016;
            stroke(
              FINE, [spot[0] + aside * dx, spot[1] - length * reach, spot[2] + aside * dz], spot,
              [spot[0], spot[1] + length * reach, spot[2]],
              width * (1.2 - 0.3 * fraction), times(flowerColour, between(0.85, 1.15)), light(flowerColour), 2, 0.2,
              sway * 2, sway * 2.2, heath ? 0.31 : 0.4, 0.2
            );
          }
        }
        break;
      case 'balls':
        for (let k = 0; k < 5; k++) {
          const angle = k * 1.26,
            tip = [
              point[0] + Math.cos(angle) * radius * 0.75, point[1] + radius * between(0.1, 0.6),
              point[2] + Math.sin(angle) * radius * 0.75
            ];
          dab(
            FINE, tip, radius * 0.5, vary(flowerColour, 0.2), light(flowerColour), sway * (build.stalk ? 2 : 1), 3, 0.8
          );
        }
        break;
      case 'berries':
        dab(
          FINE,
          [point[0], point[1] + radius * 0.5, point[2]],
          radius,
          flowerColour,
          [
            flowerColour[0] * 1.5 + 0.08 * GLINT[0], flowerColour[1] * 1.5 + 0.08 * GLINT[1],
            flowerColour[2] * 1.5 + 0.08 * GLINT[2]
          ],
          sway,
          3,
          0.95,
          0.1
        );
        break;
      case 'stars':
      case 'dots':
        ring(point, axis, radius, 5, 0.2, build.fl === 'dots' ? 0.8 : 0.55, colour, 0, sway, {in: 0.1});
        dab(FINE, offset(point, axis, radius * 0.15), radius * 0.25, heartColour, heartColour, sway);
        break;
      case 'cups':
        ring(point, axis, radius, 5, 0.35, 0.85, colour, 0, sway, {sh: 3, in: 0.2});
        dab(FINE, offset(point, axis, radius * 0.2), radius * 0.28, heartColour, heartColour, sway);
        break;
      case 'trumpets':
        ring(point, axis, radius, 5, 0.35, 0.95, colour, 0, sway, {sh: 3, in: 0.2});
        dab(
          FINE, offset(point, axis, radius * 0.12), radius * 0.4, times(flowerColour, 0.5), times(flowerColour, 0.6),
          sway
        );
        break;
      /* Sturt's desert pea: a red flame that stands up, another that hangs down, and the black boss between them; five or
         six of them hang round one stalk */
      case 'peas':
        for (let k = 0; k < 5; k++) {
          const angle = k * 1.26 + i,
            outX = Math.cos(angle),
            outZ = Math.sin(angle),
            boss = [point[0] + outX * radius * 0.8, point[1] + radius * 0.75, point[2] + outZ * radius * 0.8],
            red = shade(vary(colour, 0.2), norm([outX * 0.5, 0.6, outZ * 0.5]), between(0.9, 1.15));
          for (const [up, out] of [[1.25, 0.1], [-1.35, 0.55]])
            stroke(
              FINE * between(0.985, 1), boss,
              [boss[0] + outX * radius * out * 0.8, boss[1] + up * radius * 0.5, boss[2] + outZ * radius * out * 0.8],
              [boss[0] + outX * radius * out, boss[1] + up * radius, boss[2] + outZ * radius * out], radius * 0.62, red,
              times(red, 1.12), 2, 0.12, sway, sway, 0.35
            );
          dab(FINE * 1.002, offset(boss, [outX, 0, outZ], radius * 0.12), radius * 0.3, times(red, 0.05), times(red, 0.07), sway);
        }
        break;
      case 'rays':
        ring(point, axis, radius, 8, 0.08, 0.42, colour, 0, sway);
        dab(FINE, offset(point, axis, radius * 0.12), radius * 0.36, heartColour, heartColour, sway);
    }
  }
}

/* A WATER LILY: a raft of round leaves that lie flat on the water (at y), each cut open to its stalk, green with a rim of
   bronze and a pale shine where the sky lies on it, and among them a flower or two, held clear of the water on a stalk:
   a cup of pointed petals round a yellow heart. What lies on the water does not sway */
export function lily(brush, closeUp, seed, x, y, z, height, colour, seenValue) {
  lentBrush = brush;
  level = closeUp;
  seen = seenValue;
  lightY = y;
  plantDice = mkRng(seed);
  touchDice = mkRng(seed + closeUp * 7919 + 1);
  const leaves = 5 + Math.floor(plantDice() * 4),
    turn = plantDice() * TAU,
    flat = [0, 1, 0],
    blooming = plantDice() < 0.5 ? 1 + Math.floor(plantDice() * 1.6) : 0;
  for (let k = 0; k < leaves; k++) {
    const angle = turn + k * 2.4,
      out = 0.36 * Math.sqrt(k + 0.3) * plantBetween(0.85, 1.25),
      padX = x + Math.cos(angle) * out,
      padZ = z + Math.sin(angle) * out,
      radius = plantBetween(0.15, 0.27),
      way = plantDice() * TAU,
      bronze = plantDice(),
      jitter = plantDice(),
      dx = Math.cos(way) * radius,
      dz = Math.sin(way) * radius,
      lying = (rank, from, to, aside, width, c1, c2, shape, dry, rise) =>
        stroke(
          rank, [padX + dx * from - dz * aside, y + rise, padZ + dz * from + dx * aside],
          [padX + (dx * (from + to)) / 2 - dz * aside, y + rise, padZ + (dz * (from + to)) / 2 + dx * aside],
          [padX + dx * to - dz * aside, y + rise, padZ + dz * to + dx * aside], radius * width, c1, c2, shape, dry, 0,
            0, 0.1, 0,
          0.4, 0, 1.6, flat
        ),
      green = shade(vary(mix3([0.13, 0.27, 0.07], [0.3, 0.2, 0.09], bronze * bronze * 0.8), 0.12), [SUNH[0] * 0.2, 0.95,
        SUNH[2] * 0.2]);
    if (!closeUp) {
      /* round from three flat marks laid across each other, for a dab has no edge */
      const rank = k < 3 ? TURF * jitter * 0.5 : BODY * jitter,
        level = y + 0.036 + k * 0.002;
      for (let i = 0; i < 3; i++) {
        const cross = way + (i * Math.PI) / 3,
          outX = Math.cos(cross) * radius,
          outZ = Math.sin(cross) * radius;
        stroke(
          rank, [padX - outX, level, padZ - outZ], [padX, level, padZ], [padX + outX, level, padZ + outZ],
            radius * 1.12, green,
          vary(green, 0.05), 0, 0.03, 0, 0, 0.1, 0, 0.4, 0, 1.6, flat
        );
      }
      if (k % 2) lying(LEAF * (0.6 + 0.4 * jitter), -0.7, 0.75, 0.32, 0.5, light(green), light(light(green)), 2, 0.55,
        0.05 + k * 0.002);
    } else {
      /* near by: the slit, its veins, the turned-up rim */
      lying(LEAF, 0.05, 1.02, 0, 0.13, times(green, 0.45), times(green, 0.4), 2, 0.1, 0.055 + k * 0.002);
      for (const side of [-0.45, 0.4])
        lying(FINE, -0.75, 0.55, side, 0.1, light(green), green, 2, 0.4, 0.055 + k * 0.002);
    }
  }
  for (let k = 0; k < blooming; k++) {
    const angle = turn + 1.2 + k * 2.6,
      out = plantBetween(0.1, 0.5),
      heart = [x + Math.cos(angle) * out, y + height * plantBetween(0.8, 1.2), z + Math.sin(angle) * out],
      radius = plantBetween(0.075, 0.1),
      own = vary(colour, 0.12),
      petals = closeUp ? 11 : 6;
    if (!closeUp) {
      const stalk = shade([0.24, 0.26, 0.1], [0, 0.4, 0]);
      stroke(LEAF, [heart[0], y - 0.05, heart[2]], [heart[0], y + height * 0.4, heart[2]], heart, 0.018, stalk, stalk,
        1, 0, 0, 0);
    }
    for (let i = 0; i < petals; i++) {
      const way = angle + (i * TAU) / petals + between(-0.1, 0.1),
        inner = i % 2,
        dx = Math.cos(way),
        dz = Math.sin(way),
        reach = radius * (inner ? 0.75 : 1.1) * (closeUp ? 1 : 1.35),
        rise = radius * (inner ? 1.05 : 0.55) * (closeUp ? 1 : 1.2),
        petal = shade(own, norm([dx * 0.4 + SUNH[0] * 0.4, 0.8, dz * 0.4 + SUNH[2] * 0.4]), between(0.95, 1.12));
      stroke(
        closeUp ? LEAF : TURF * plantDice() * 0.4, heart, [heart[0] + dx * reach * 0.55, heart[1] + rise * 0.35,
          heart[2] + dz * reach * 0.55],
        [heart[0] + dx * reach, heart[1] + rise, heart[2] + dz * reach], radius * (closeUp ? 0.42 : 0.85), petal,
          light(petal), 2, 0.15, 0, 0,
        0.4, 0.2, 0.5, 0, 1.6
      );
    }
    dab(LEAF, [heart[0], heart[1] + radius * 0.35, heart[2]], radius * 0.3, shade([0.96, 0.75, 0.1], [0, 1, 0]),
      shade([0.98, 0.85, 0.2], [0, 1, 0]), 0);
  }
}
