// Trees with a crown: how each is built and how it is painted. Broadleaf trees and birches, pines, spruces and firs,
// the umbrella
// thorns of the savanna and the baobab.
// A tree stands on a frame of its genus: how its trunk divides (a leader that goes on up through the crown, or a fork
// into limbs, or
// several stems from the foot), where its crown carries its mass (a dome, an egg, a cone, a vase, a flat lid, level
// tiers), and how its
// boughs and its leaf hang. The paint follows that, as a painter blocks a tree in: the trunk and the limbs that hold
// the crown, then the
// crown as a few masses of leaf on them, each with its dark heart, its shaded and its sunlit side, all lit as one body
// by where the sun is.
// Bare in winter, the limbs and the twigs at their ends are the tree. Every point sways by its height in the tree, so
// what joins moves
// together. flora.js lends the brush (each stroke gets a rank there: the trunk first, what is hidden in a crown last).
import {SEA, TAU, lerp, times, mix3, clamp, smooth, handOn} from '../world/world.js';
import {W, lit, shady, SUN, SUNH, add, norm, faces, heightAt, HEART} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';
import {baldcypress, mossOn, swollen} from './swamp.js';
import {quiver, snag, nest, padtree} from './dryland.js';
import {cecropia, greatleaf, planks, hangings} from './rainforest.js';

/* THE FRAMES. In shares of the tree's height h; the crown's half-width is h times the kind's own w (nature.js) times
   cw. stems: how many stems rise from the foot; clear: where the trunk divides (or the first bough leaves the leader);
   lead: a leader runs on up through the crown and the boughs leave it in turn; limbs: how many main limbs the trunk
   divides into; rise: how steeply they climb (radians over level); deep: how far down from the top the crown reaches;
   shape: its outline (SHAPE); lumps: how many masses of leaf it is made of, lump: how large one is (of the crown's
   half-width), flat: how high (of its width); dabs, lights: touches of the brush on a mass and of the sun on it; body:
   one dark heart for the whole crown, so that it reads as one mass (none in an open crown); airy: the crown is open,
   its limbs show through it; droop: the leaf hangs in curtains; gnarl: crooked limbs; flare: the foot of the trunk
   spreads; tw: how thick the trunk is; peel: its bark comes off in curls; lean: how far it may lean; tiers: level layers of leaf (shape tiers); bark:
   'birch' white with dark marks, 'gum' smooth and pale all round, its own shade on one side; leaf: how
   large the flecks of its leaf are, in metres (0.32): larger ones keep a thin crown ragged from far off; planks: how
   high the planks of root at its foot go, hung: how much hangs from it (rainforest.js) */
const BASE = {
  stems: 1, clear: 0.3, lead: 0, limbs: 3, rise: 0.85, deep: 0.68, shape: 'dome', cw: 1, lumps: 5, lump: 0.55,
  flat: 0.82, dabs: 5, lights: 2, body: 1, airy: 0, droop: 0, gnarl: 0, flare: 0, tw: 1, lean: 0.04, tiers: 0, bark: ''
};
const BROAD = {
  oak: {clear: 0.3, limbs: 4, rise: 0.5, deep: 0.68, cw: 1.12, lumps: 7, lump: 0.5, gnarl: 0.6, flare: 0.5, tw: 1.7},
  holm: {clear: 0.26, limbs: 4, rise: 0.75, deep: 0.74, lumps: 6, lump: 0.54, gnarl: 0.3},
  beech: {clear: 0.2, limbs: 4, rise: 0.95, deep: 0.8, shape: 'egg', cw: 0.95, lumps: 7, lump: 0.48, flare: 0.3},
  lime: {clear: 0.16, lead: 1, limbs: 6, rise: 0.5, deep: 0.82, shape: 'egg', cw: 0.88, lumps: 7, lump: 0.44},
  ash: {clear: 0.34, limbs: 3, rise: 1.05, deep: 0.62, lumps: 6, lump: 0.46, dabs: 4, airy: 0.45, body: 0},
  alder: {
    clear: 0.12, lead: 1, limbs: 6, rise: 0.55, deep: 0.86, shape: 'cone', cw: 0.9, lumps: 6, lump: 0.42, airy: 0.2
  },
  willow: {stems: 2, clear: 0.18, limbs: 3, rise: 1.1, deep: 0.78, lumps: 6, lump: 0.46, droop: 0.5, airy: 0.25},
  poplar: {
    clear: 0.3, limbs: 4, rise: 1.15, deep: 0.68, shape: 'vase', lumps: 7, lump: 0.44, airy: 0.35, flare: 0.3, tw: 1.1
  },
  fruit: {clear: 0.26, limbs: 4, rise: 0.8, deep: 0.7, lumps: 5, lump: 0.55},
  cherry: {clear: 0.24, limbs: 4, rise: 0.55, deep: 0.6, shape: 'flat', cw: 1.02, lumps: 6, lump: 0.5},
  maple: {clear: 0.25, limbs: 4, rise: 0.85, deep: 0.74, lumps: 6, lump: 0.52},
  tiered: {
    clear: 0.18, lead: 1, limbs: 5, rise: 0.3, deep: 0.7, shape: 'tiers', tiers: 3, cw: 1.05, lumps: 7, lump: 0.44,
    flat: 0.55, airy: 0.3, body: 0
  },
  ginkgo: {
    clear: 0.12, lead: 1, limbs: 7, rise: 0.75, deep: 0.85, shape: 'cone', cw: 0.8, lumps: 7, lump: 0.36, dabs: 4,
    airy: 0.55, body: 0
  },
  olive: {
    clear: 0.22, limbs: 3, rise: 0.65, deep: 0.7, lumps: 6, lump: 0.45, dabs: 4, airy: 0.45, gnarl: 1, flare: 0.6,
    tw: 1.3, body: 0
  },
  fig: {clear: 0.22, limbs: 5, rise: 0.4, deep: 0.6, shape: 'flat', lumps: 8, lump: 0.46, flare: 1, tw: 1.4},
  /* the podocarps of New Zealand. A rimu: a bare trunk, and a tall crown in loose masses whose twigs hang like
     weed in water; a kahikatea: a straight grey mast with a narrow crown, its leaf in small dense tufts on short boughs
     */
  rimu: {clear: 0.4, lead: 1, limbs: 7, rise: 0.75, deep: 0.62, shape: 'egg', cw: 0.95, lumps: 9, lump: 0.42,
    droop: 0.85, airy: 0.3, tw: 1.15},
  kahikatea: {clear: 0.42, lead: 1, limbs: 9, rise: 0.7, deep: 0.6, shape: 'egg', cw: 0.95, lumps: 14, lump: 0.5,
    droop: 0.12, airy: 0.2, tw: 1.2},
  low: {stems: 3, clear: 0.12, limbs: 2, rise: 1, deep: 0.8, lumps: 5, lump: 0.55},
  plane: {clear: 0.3, limbs: 4, rise: 0.8, deep: 0.72, lumps: 8, lump: 0.43, airy: 0.25, flare: 0.35, tw: 1.2},
  vase: {clear: 0.2, limbs: 6, rise: 1.15, deep: 0.75, shape: 'vase', lumps: 7, lump: 0.44},
  dense: {clear: 0.26, limbs: 4, rise: 0.8, deep: 0.72, shape: 'egg', lumps: 6, lump: 0.55},
  yew: {stems: 2, clear: 0.05, limbs: 5, rise: 0.9, deep: 0.92, shape: 'egg', lumps: 7, lump: 0.54},
  holly: {clear: 0.06, lead: 1, limbs: 5, rise: 0.6, deep: 0.9, shape: 'cone', cw: 0.95, lumps: 6, lump: 0.5},
  thorn: {
    stems: 3, clear: 0.1, limbs: 6, rise: 0.8, deep: 0.62, shape: 'flat', lumps: 6, lump: 0.46, dabs: 4, airy: 0.45,
    gnarl: 0.35, body: 0
  },
  mangrove: {clear: 0.4, limbs: 4, rise: 0.8, deep: 0.6, lumps: 5, lump: 0.55, dabs: 4, lights: 1},
  sundari: {
    clear: 0.36, lead: 1, limbs: 5, rise: 0.6, deep: 0.6, shape: 'egg', cw: 0.95, lumps: 7, lump: 0.66, flat: 1.1, dabs: 4,
    lights: 1, flare: 0.7
  },
  stone: {
    clear: 0.42, limbs: 4, rise: 1, deep: 0.4, shape: 'flat', cw: 1, lumps: 8, lump: 0.56, flat: 0.5, dabs: 4,
    needle: 1, tw: 0.9
  },
  cypress: {
    clear: 0.26, limbs: 5, rise: 0.7, deep: 0.58, shape: 'tiers', tiers: 3, cw: 1.05, lumps: 8, lump: 0.64, flat: 0.26,
    needle: 1, gnarl: 0.35, flare: 0.5, tw: 1.4, lean: 0.14, airy: 0.25, body: 0
  },
  /* a tupelo of the swamps: a straight stem on a swollen foot, a small narrow crown high up */
  tupelo: {
    clear: 0.42, lead: 1, limbs: 6, rise: 0.45, deep: 0.56, shape: 'egg', cw: 0.95, lumps: 12, lump: 0.33, flat: 0.7,
      dabs: 4, airy: 0.42, leaf: 0.6, body: 0,
    tw: 1.1
  },
  /* a southern live oak: low limbs as thick as trunks that run out level and crooked, a wide flat roof of small leaf */
  spreading: {
    clear: 0.2, limbs: 6, rise: 0.32, deep: 0.66, shape: 'flat', cw: 1.05, lumps: 14, lump: 0.3, flat: 0.62, dabs: 4,
      airy: 0.42, leaf: 0.45,
    body: 0, gnarl: 0.8, flare: 0.7, tw: 1.9
  },
  avicennia: {clear: 0.2, limbs: 4, rise: 0.6, deep: 0.66, lumps: 6, lump: 0.5, dabs: 4, lights: 1, gnarl: 0.3},
  /* the gums: smooth pale limbs that climb steeply out of one trunk and carry their leaf in separate clouds at their
     ends, with sky between; the river red gum heavier, its limbs crooked and wide */
  gum: {
    clear: 0.36, limbs: 4, rise: 1.05, deep: 0.56, shape: 'dome', lumps: 10, lump: 0.33, flat: 0.72, dabs: 4, airy: 0.42, leaf: 0.95, body: 0,
    droop: 0.15, gnarl: 0.18, tw: 0.95, lean: 0.12, bark: 'gum'
  },
  redgum: {
    clear: 0.24, limbs: 5, rise: 0.8, deep: 0.68, lumps: 13, lump: 0.31, flat: 0.78, dabs: 4, airy: 0.42, leaf: 1.1, body: 0,
    droop: 0.25, gnarl: 0.3, flare: 0.5, tw: 1.45, lean: 0.12, bark: 'gum'
  },
  /* mulga: several stems that rise like the ribs of a fan turned over, the leaf along their upper half */
  mulga: {
    stems: 3, clear: 0.2, limbs: 4, rise: 1.15, deep: 0.7, shape: 'vase', lumps: 10, lump: 0.33, flat: 0.95, dabs: 4, airy: 0.42, leaf: 0.6,
    body: 0, tw: 0.6, lean: 0.04
  },
  /* queñoa: low and crooked, several red stems that wind apart, a dense dark cap of small leaf in cushions */
  quenoa: {
    stems: 3, clear: 0.2, limbs: 4, rise: 0.75, deep: 0.62, shape: 'flat', cw: 1.05, lumps: 14, lump: 0.29, flat: 0.72, dabs: 4, airy: 0.45,
    leaf: 0.24, body: 0, gnarl: 1, flare: 0.4, tw: 1.5, lean: 0.12
  },
  /* a trumpet tree in the dry season: no leaf, and round heads of flowers at the end of every bough, so many that they are
     its crown (full); the boughs show between them */
  ipe: {
    clear: 0.36, limbs: 5, rise: 0.95, deep: 0.6, shape: 'dome', cw: 1.05, lumps: 12, lump: 0.39, flat: 0.82, airy: 0.4, body: 0, tw: 0.85,
    gnarl: 0.25, lean: 0.05, full: 1
  },
  /* palo santo: a short trunk and wide boughs that fork and fork again into a round lace of twigs, all of it silver */
  palosanto: {
    clear: 0.22, limbs: 6, rise: 0.75, deep: 0.76, shape: 'dome', cw: 1, lumps: 11, lump: 0.34, flat: 0.8, dabs: 3, airy: 0.6, leaf: 0.7, body: 0,
    gnarl: 0.55, tw: 1, lean: 0.06, bark: 'gum', twigs: 9
  },
  /* a daisy that grew into a tree: slim stems, bare to the top, and there a low dome of small round heads of leaf, as even
     as if it were clipped */
  scalesia: {
    clear: 0.4, limbs: 7, rise: 0.95, deep: 0.55, shape: 'dome', cw: 1.15, lumps: 14, lump: 0.34, flat: 0.6, dabs: 4, airy: 0.2, leaf: 0.8, body: 0,
    gnarl: 0.3, tw: 1, lean: 0.08
  },
  paratudo: {
    clear: 0.32, limbs: 4, rise: 0.8, deep: 0.6, shape: 'dome', cw: 1.05, lumps: 10, lump: 0.42, flat: 0.78, airy: 0.4, body: 0, tw: 1.1,
    gnarl: 0.8, lean: 0.12, full: 1
  },
  /* the cypress of the Tassili: a trunk as thick as a hut and grooved, a dead limb or two, and an old ragged crown of dark
     plumes, no candle */
  oldcypress: {
    clear: 0.2, lead: 1, limbs: 6, rise: 0.75, deep: 0.8, shape: 'egg', cw: 1, lumps: 13, lump: 0.36, flat: 1, dabs: 5,
      airy: 0.32, leaf: 0.2,
    body: 0, gnarl: 0.6, flare: 1, tw: 2.3, lean: 0.06
  },
  /* an athel: a stout crooked foot and grey-green twigs as fine as needles, that hang in soft plumes */
  athel: {
    stems: 2, clear: 0.12, limbs: 6, rise: 1, deep: 0.86, shape: 'dome', lumps: 16, lump: 0.32, flat: 1, dabs: 5, airy: 0.36, leaf: 0.17,
    body: 0, droop: 0.12, gnarl: 0.5, flare: 0.4, tw: 1.2, lean: 0.1
  },
  /* THE RAIN FOREST OF BORNEO. The tualang: the tallest there is, a straight silver column on planks of root, bare for two
     thirds of its height, then a few great limbs that go up like the arms of a candlestick, each with its own clouds of
     fine leaf, and sky between them */
  tualang: {
    clear: 0.62, limbs: 5, rise: 0.85, deep: 0.34, shape: 'dome', lumps: 18, lump: 0.37, flat: 0.6, dabs: 4, airy: 0.36, leaf: 0.75,
      body: 0,
    gnarl: 0.25, tw: 0.36, lean: 0.015, bark: 'gum', planks: 0.075, hung: 0.35
  },
  /* the dipterocarps: a tall pole too, but its crown is close, a cauliflower of round bosses */
  dipterocarp: {
    clear: 0.56, limbs: 4, rise: 0.95, deep: 0.38, shape: 'dome', lumps: 8, lump: 0.42, flat: 0.72, dabs: 4, leaf: 0.95, body: 1, tw: 0.62,
    lean: 0.02, planks: 0.05, hung: 0.55
  },
  kapur: {
    clear: 0.54, limbs: 5, rise: 1.1, deep: 0.42, shape: 'vase', lumps: 9, lump: 0.36, flat: 0.62, dabs: 4, airy: 0.35, leaf: 1, body: 0,
      tw: 0.6,
    lean: 0.02, planks: 0.05, hung: 0.6
  },
  /* what closes the forest under them: a deep round crown on a short stem, lianas over it */
  middling: {clear: 0.34, limbs: 4, rise: 0.8, deep: 0.62, shape: 'egg', lumps: 6, lump: 0.52, dabs: 4, leaf: 0.7, hung: 0.7, tw: 0.75},
  /* a macaranga: thin stems, and few leaves, each as large as a tray, in flat storeys */
  macaranga: {
    clear: 0.4, lead: 1, limbs: 5, rise: 0.45, deep: 0.56, shape: 'flat', lumps: 11, lump: 0.43, flat: 0.45, dabs: 5, airy: 0.5, leaf: 2.3,
      body: 0,
    tw: 0.5
  },
  /* THE FLOODED FOREST OF THE AMAZON. A kapok: the giant of the river, a pale column on high planks of root, and far above
     the others a crown as wide as it is high, on limbs that run out level: a flat roof with sky under it */
  kapok: {
    clear: 0.52, limbs: 6, rise: 0.36, deep: 0.38, shape: 'flat', cw: 1.06, lumps: 19, lump: 0.3, flat: 0.52, dabs: 4, airy: 0.4, leaf: 0.8,
    body: 0, gnarl: 0.2, tw: 1.05, lean: 0.012, bark: 'gum', planks: 0.1, hung: 0.5
  },
  /* a macacarecuia, the oldest of the black water: a thick crooked trunk that has stood in the river for centuries, short
     limbs, and the leaf in small tufts at the ends of them */
  macacarecuia: {
    clear: 0.3, limbs: 6, rise: 0.7, deep: 0.62, shape: 'dome', cw: 1.05, lumps: 13, lump: 0.32, flat: 0.62, dabs: 4, airy: 0.42, leaf: 0.5,
    body: 0, gnarl: 1, tw: 1.7, lean: 0.1, bark: 'gum'
  },
  /* an arapari: leaf as fine as a fern's in level layers that hang out over the water */
  arapari: {
    clear: 0.24, limbs: 5, rise: 0.45, deep: 0.62, shape: 'tiers', tiers: 4, cw: 1.05, lumps: 12, lump: 0.44, flat: 0.34, dabs: 5, airy: 0.32,
    leaf: 0.22, body: 0, gnarl: 0.4, tw: 0.95, lean: 0.12
  },
  /* a munguba at high water: not a leaf on it, limbs in storeys, and red pods as long as a hand at the ends of its twigs */
  munguba: {
    clear: 0.42, lead: 1, limbs: 7, rise: 0.5, deep: 0.56, shape: 'dome', lumps: 14, lump: 0.17, flat: 0.9, dabs: 3, airy: 0.5, leaf: 0.6,
    body: 0, tw: 0.95, lean: 0.03, bark: 'gum', twigs: 6
  },
  /* a southern beech: small leaf in thin level plates, one over the other with air between them, on crooked limbs that
     reach out nearly level; the wind has drawn the whole crown to one side (blown, of the kind) */
  /* a firebush: red from top to foot as it flowers */
  firebush: {stems: 3, clear: 0.1, limbs: 3, rise: 1, deep: 0.85, shape: 'egg', lumps: 8, lump: 0.42, sprays: 15},
  lenga: {
    clear: 0.2, lead: 1, limbs: 6, rise: 0.45, deep: 0.8, shape: 'egg', tiers: 5, cw: 1, lumps: 17, lump: 0.47, flat: 0.46, dabs: 5, airy: 0.2,
    leaf: 0.32, body: 0, gnarl: 0.55, flare: 0.3, tw: 1.05, lean: 0.05
  },
  nirre: {
    stems: 3, clear: 0.12, limbs: 4, rise: 0.75, deep: 0.84, shape: 'dome', tiers: 4, cw: 1, lumps: 13, lump: 0.42, flat: 0.5, dabs: 4,
    airy: 0.4, leaf: 0.24, body: 0, gnarl: 0.9, tw: 0.8, lean: 0.08
  },
  /* the birches: a slender leader, white bark, a narrow crown */
  birch: {
    clear: 0.3, lead: 1, limbs: 5, rise: 0.9, deep: 0.7, shape: 'egg', lumps: 8, lump: 0.62, dabs: 4, droop: 0.55,
    airy: 0.4, body: 0, tw: 0.55, lean: 0.07, bark: 'birch'
  },
  /* stone birch: short and wide, two crooked cream stems that lean apart and go on through the crown, boughs that wind
     out of them low down, the leaf in separate clouds along these; peel: its bark comes off in curls */
  stonebirch: {
    stems: 2, clear: 0.2, lead: 1, limbs: 6, rise: 0.5, deep: 0.76, shape: 'dome', cw: 1.08, lumps: 12, lump: 0.33, flat: 0.68, dabs: 4,
    airy: 0.42, leaf: 0.45, body: 0, gnarl: 1.3, tw: 1.15, lean: 0.2, bark: 'gum', peel: 1
  },
  downy: {
    clear: 0.3, lead: 1, limbs: 5, rise: 1, deep: 0.7, shape: 'egg', lumps: 8, lump: 0.62, dabs: 4, droop: 0.2,
    airy: 0.25, body: 0, tw: 0.55, lean: 0.06, bark: 'birch'
  },
  paper: {
    stems: 2, clear: 0.32, lead: 1, limbs: 4, rise: 1.05, deep: 0.66, shape: 'egg', lumps: 8, lump: 0.58, dabs: 4,
    droop: 0.15, airy: 0.3, body: 0, tw: 0.55, lean: 0.05, bark: 'birch'
  },
  aspen: {
    clear: 0.46, lead: 1, limbs: 5, rise: 1, deep: 0.5, shape: 'egg', lumps: 6, lump: 0.62, dabs: 4, airy: 0.25,
    body: 0, tw: 0.6, lean: 0.02, bark: 'birch'
  },
  keora: {
    clear: 0.28, lead: 1, limbs: 5, rise: 0.55, deep: 0.72, shape: 'egg', lumps: 7, lump: 0.7, flat: 1.1, dabs: 4,
    droop: 0.5, tw: 0.85
  }
};
/* which frame a kind is built on: by its full name where a genus holds more than one habit, else by its genus */
const KIND = {
  Quercus: 'oak', 'Quercus ilex': 'holm', Fagus: 'beech', Carpinus: 'beech', Tilia: 'lime', 'Prunus avium': 'lime',
  Cercidiphyllum: 'lime', Tamarindus: 'plane', Colvillea: 'poplar', Fraxinus: 'ash', Sorbus: 'ash', Alnus: 'alder',
    Salix: 'willow', Populus: 'poplar',
  'Prunus jamasakura': 'cherry', 'Prunus sargentii': 'cherry', Prunus: 'fruit', Lyonothamnus: 'lime',
  Malus: 'fruit', Crataegus: 'fruit', Amelanchier: 'fruit',
  Diospyros: 'fruit', Arbutus: 'fruit', Cercis: 'fruit', Magnolia: 'dense', 'Acer palmatum': 'tiered',
  Terminalia: 'tiered', Acer: 'maple', Ginkgo: 'ginkgo', Olea: 'olive', 'Ficus sycomorus': 'fig', Cinnamomum: 'fig',
  Pisonia: 'fig', 'Ficus carica': 'low', Punica: 'low', Heliotropium: 'thorn', Platanus: 'plane', Zelkova: 'vase',
  Artocarpus: 'dense', Barringtonia: 'dense', Thespesia: 'dense', Kigelia: 'dense', Sclerocarya: 'plane',
  Ceratonia: 'holm', Taxus: 'yew', Ilex: 'holly', Prosopis: 'thorn', Olneya: 'thorn', Parkinsonia: 'thorn',
  Chilopsis: 'thorn', Balanites: 'thorn', Bursera: 'thorn', Rhizophora: 'mangrove', Bruguiera: 'mangrove',
  Elaeagnus: 'fruit', Heritiera: 'sundari', Avicennia: 'avicennia', Excoecaria: 'low', Betula: 'birch', 'Betula pubescens': 'downy',
  'Bursera simaruba': 'plane', Coccoloba: 'low', Cordia: 'fruit', Tabebuia: 'fruit', Guaiacum: 'holm', Aesculus: 'low',
  'Quercus agrifolia': 'oak', Hesperocyparis: 'cypress', 'Betula papyrifera': 'paper', 'Betula ermanii': 'stonebirch', 'Betula platyphylla': 'downy', Sonneratia: 'keora',
  Corymbia: 'gum', 'Eucalyptus camaldulensis': 'redgum', Eucalyptus: 'mulga', Acacia: 'mulga', 'Acacia estrophiolata': 'willow',
  Hakea: 'olive', Polylepis: 'quenoa', 'Cupressus dupreziana': 'oldcypress', 'Tamarix aphylla': 'athel',
  Morinda: 'fruit', 'Cordia subcordata': 'dense', Conocarpus: 'low', Swietenia: 'dense', Xylocarpus: 'fig',
  Handroanthus: 'ipe', 'Tabebuia aurea': 'paratudo', Vochysia: 'dense', 'Ficus insipida': 'fig', Inga: 'cherry', Triplaris: 'alder',
  Nyssa: 'tupelo', 'Quercus virginiana': 'spreading',
  Curatella: 'olive', Scalesia: 'scalesia', 'Bursera graveolens': 'palosanto', Hippomane: 'dense', Psidium: 'low', Laguncularia: 'low',
  'Avicennia germinans': 'avicennia',
  /* of the Amazon (amazon.js) */
  Ceiba: 'kapok', Eschweilera: 'macacarecuia', Macrolobium: 'arapari', Pseudobombax: 'munguba', Aldina: 'plane', Hevea: 'middling',
  Calophyllum: 'middling', Hura: 'middling',
  Koompassia: 'tualang', Rubroshorea: 'dipterocarp', Shorea: 'dipterocarp', Dipterocarpus: 'dipterocarp', Dryobalanops: 'kapur',
  Eusideroxylon: 'middling', 'Ficus racemosa': 'fig', Macaranga: 'macaranga', 'Sonneratia caseolaris': 'keora', Dillenia: 'middling',
  Nothofagus: 'lenga', 'Nothofagus antarctica': 'nirre', Embothrium: 'firebush', Drimys: 'dense', Maytenus: 'dense',
  Saraca: 'middling', Lagerstroemia: 'middling',
  /* of New Zealand (aotearoa.js) */
  Dacrydium: 'rimu', Dacrycarpus: 'kahikatea', Metrosideros: 'oak', Fuscospora: 'cherry', Sophora: 'thorn',
  Pterophylla: 'dense',
  /* the milkwood of the Cape's dunes (fynbos.js): a dense dark crown close to the ground */
  Sideroxylon: 'low'
};
/* the outline of a crown: its half-width at t (0 its foot, 1 its top) as a share of the widest, which is at c; p: how
   full (2 round, more boxy) */
const SHAPE = {
  dome: {c: 0.36, p: 2}, egg: {c: 0.4, p: 2.2}, cone: {c: 0.1, p: 1.3}, vase: {c: 0.66, p: 2.2}, flat: {c: 0.5, p: 3.2},
  tiers: {c: 0.25, p: 1.6}
};
const crownEdge = (outline, t) => {
  const spread = Math.abs((t - outline.c) / (t < outline.c ? outline.c : 1 - outline.c));
  return spread >= 1 ? 0 : Math.pow(1 - Math.pow(spread, outline.p), 1 / outline.p);
};

/* the pines: a bare trunk, and clouds of needles held on boughs, high up. clear: where the crown begins; plates: how
   many clouds; plate: how wide one is (of the crown's half-width), thick: how deep (of its width); reach: how far out
   from the trunk the lowest stand; crook: how far the trunk bends; droop: needles that hang (a she-oak). A stone pine
   is built as a broadleaf tree is (BROAD.stone): limbs under one dome */
const PBASE = {
  clear: 0.55, plates: 4, plate: 0.55, thick: 0.32, reach: 0.7, crook: 0.05, lean: 0.03, droop: 0, tufts: 5, cw: 1
};
const PINE = {
  sylv: {clear: 0.62, plates: 4, plate: 0.72, thick: 0.42, reach: 0.5, crook: 0.07},
  ponderosa: {clear: 0.4, plates: 6, plate: 0.6, thick: 0.5, reach: 0.55, crook: 0.02},
  black: {clear: 0.3, plates: 4, plate: 0.7, thick: 0.36, reach: 0.7, crook: 0.14, lean: 0.26},
  aleppo: {clear: 0.42, plates: 5, plate: 0.62, thick: 0.42, reach: 0.7, crook: 0.12, lean: 0.08, tufts: 4},
  red: {clear: 0.5, plates: 4, plate: 0.7, thick: 0.38, reach: 0.6, crook: 0.13, lean: 0.1},
  lodge: {clear: 0.55, plates: 5, plate: 0.55, thick: 0.6, reach: 0.45, crook: 0.01, cw: 1.1},
  arolla: {clear: 0.12, plates: 7, plate: 0.7, thick: 0.6, reach: 0.35, crook: 0.02},
  shoak: {clear: 0.34, plates: 5, plate: 0.62, thick: 0.45, reach: 0.65, crook: 0.06, droop: 1, tufts: 8},
  desertoak: {clear: 0.3, plates: 7, plate: 0.6, thick: 0.75, reach: 0.45, crook: 0.05, droop: 1, tufts: 8}
};
const PKIND = {
  Allocasuarina: 'desertoak',
  'Pinus sylvestris': 'sylv', 'Pinus ponderosa': 'ponderosa', 'Pinus thunbergii': 'black', 'Pinus halepensis': 'aleppo',
  'Pinus radiata': 'aleppo', 'Pinus torreyana': 'ponderosa', 'Pinus muricata': 'black', 'Pinus densiflora': 'red',
  'Pinus contorta': 'lodge', 'Pinus cembra': 'arolla', Casuarina: 'shoak'
};

/* the spruces, firs, larches and cedars: boughs tier on tier round one straight leader, and the outline is theirs: the
   dark body inside is narrower than they reach. foot: where the lowest boughs are; cw: how wide the kind stands (of its
   own w); pw: how the outline narrows upward (1 a straight cone, less: fuller), blunt: how wide it still is at the top,
   dome: an egg with a round top instead (a Japanese cedar); sag: how far a bough hangs in its middle, tip: how far
   below its root its tip ends (of its length; a spruce's sweeps down and levels out, a fir's lies level, a hinoki's
   arches over and hangs at the tip); bough: how broad a bough is, count: how many a tier has at the foot and
   at the top; fan: its leaf lies in flat fans (a hinoki); curtain: twigs that hang under the boughs, and no dark body
   within (airy: a larch); tuft: the leaf stands in tufts on the skin of the crown (a Japanese cedar); nod: the
   leader's tip nods; more: tiers more than the kind's own. skirt: leaf hangs before the trunk from tier to tier, how
   long (of the step between two tiers), so that the dark within is seen only in gaps; core: how wide
   that dark is (of the crown's half-width); plate: how broad a bough is at the least (of that step: under 1 the tiers
   stay apart); tone: how light the leaf is; pale: how much of the blue-white underside of its needles shows (a fir);
   nest: in an old one the top is flat, for its leader has stopped (a silver fir); low: on how many of the
   lowest tiers the boughs stay when, far off, most others go (a spruce's broad foot) */
const SBASE = {
  foot: 0.08, cw: 1, pw: 1, blunt: 0.12, dome: 0, sag: 0.3, tip: 0.3, bough: 0.32, count: [4, 3], fan: 0,
  curtain: 0, tuft: 0, nod: 0, airy: 0, more: 0, skirt: 0, core: 0, plate: 0.8, tone: 1, pale: 0, nest: 0, low: 0
};
const SPIRE = {
  spruce: {
    foot: 0.08, cw: 1.25, pw: 0.95, blunt: 0.05, sag: 0.46, tip: 0.3, bough: 0.24, count: [4, 2], more: 5,
    skirt: 1.5, core: 1.15, plate: 0.75, tone: 1, low: 2
  },
  fir: {
    foot: 0.08, cw: 0.9, pw: 0.6, blunt: 0.2, sag: 0.02, tip: -0.06, bough: 0.2, count: [3, 3], more: 4,
    skirt: 1.15, core: 1.3, plate: 0.8, tone: 1.02, pale: 0.45
  },
  silver: {
    foot: 0.12, cw: 0.9, pw: 0.5, blunt: 0.3, sag: 0.02, tip: -0.04, bough: 0.2, count: [3, 3], more: 4,
    skirt: 1.15, core: 1.3, plate: 0.8, tone: 1.02, pale: 0.45, nest: 1
  },
  larch: {foot: 0.16, pw: 0.75, blunt: 0.14, sag: -0.1, tip: 0.3, bough: 0.46, count: [3, 3], curtain: 1, airy: 1, more: 4},
  sugi: {foot: 0.26, cw: 0.95, dome: 1, tuft: 1},
  hinoki: {foot: 0.13, cw: 1.1, pw: 0.7, blunt: 0.24, sag: -0.06, tip: 0.42, bough: 0.5, fan: 1, nod: 1, more: 2}
};
const SKIND = {
  Picea: 'spruce', Abies: 'fir', 'Abies alba': 'silver', Larix: 'larch', Cryptomeria: 'sugi', Chamaecyparis: 'hinoki'
};

/* the umbrella thorns: stems that fork low into crooked limbs under a flat crown of one to three level layers */
const UMB = {
  tortilis: {stems: 1, clear: 0.36, limbs: 4, tiers: 2, cw: 0.8, thick: 0.2, rim: 8},
  /* that of the Sahara stands alone, lower and rounder, on a bent trunk */
  raddiana: {stems: 1, clear: 0.32, limbs: 4, tiers: 3, cw: 0.78, thick: 0.25, rim: 8},
  fever: {stems: 1, clear: 0.5, limbs: 3, tiers: 3, cw: 0.66, thick: 0.25, rim: 7},
  /* a camelthorn: a deep round crown that hangs low, and in many a large one the house of the weavers (dryland.js) */
  camelthorn: {stems: 1, clear: 0.3, limbs: 4, tiers: 4, cw: 0.82, thick: 0.3, rim: 7, nests: 0.42}
};
const UKIND = {'Vachellia tortilis': 'tortilis', 'Vachellia tortilis raddiana': 'raddiana',
  'Vachellia xanthophloea': 'fever', 'Vachellia erioloba': 'camelthorn'};

const frames = new Map();
/* the frame of a kind, or null where this file does not paint it (the corals of the umbrella form, under water) */
export function frame(def) {
  let build = frames.get(def);
  if (build !== undefined) return build;
  const genus = def.latin.split(' ')[0];
  if (def.form === 'round' || def.form === 'birch') {
    const key =
      KIND[def.latin] ||
      (def.form === 'birch' && genus === 'Populus' ? 'aspen' : KIND[genus]) ||
      (def.form === 'birch' ? 'birch' : 'fruit');
    build = {...BASE, ...BROAD[key], kind: key};
  } else if (def.form === 'pine' && def.latin === 'Pinus pinea') build = {...BASE, ...BROAD.stone, kind: 'stone'};
  else if (def.form === 'pine') build = {...PBASE, ...PINE[PKIND[def.latin] || PKIND[genus] || 'sylv'], kind: 'pine'};
  else if (def.form === 'spire')
    build = {...SBASE, ...SPIRE[SKIND[def.latin] || SKIND[genus] || 'spruce'], kind: 'spire'};
  else if (def.form === 'umbrella') build = UKIND[def.latin] ? {...UMB[UKIND[def.latin]], kind: 'umbrella'} : null;
  else if (def.form === 'baobab') build = {kind: def.pillar ? 'pillar' : def.bottle ? 'bottle' : 'baobab'};
  else if (['quiver', 'snag', 'padtree', 'greatleaf', 'buttress', 'cecropia'].includes(def.form)) build = {kind: def.form};
  else build = null;
  frames.set(def, build);
  return build;
}

/* the rank (flora.js) of the wood that holds a crown up where one sees it do so: it stays as long as the trunk does. As
   an ordinary bough (1) it went at some 100 units, long before the leaf, and the crown hung in the air over a post
   (the owner, 2026-12-23, of the stone pines on a cape) */
export const HOLDS = 0.4;
/* THE BRUSH, lent by flora.js: paintStroke(rank, start, middle, end, width, pigment, pigment two, shape, dryness, sway
   at start, at end, light through, glow); R its dice for this plant */
let paintStroke = null,
  R = Math.random,
  footX = 0,
  footY = 0,
  footZ = 0,
  treeHeight = 1,
  swayAmount = 0,
  needleLeaf = 0,
  leafSpray = 0,
  paleBark = false;
/* a mark of leaf: its paint in flecks the size of a spray of this tree's leaves (leafSpray, in metres; none: a whole
   mark) */
const leafFlecks = (shape, width) => (leafSpray ? leafage(shape, width, leafSpray) : shape);
const between = (a, b) => a + (b - a) * R();
/* how far a point sways with the wind: nothing at the foot, most at the top */
const sway = point => swayAmount * Math.pow(clamp((point[1] - footY) / treeHeight, 0, 1.3), 1.5);
const stroke = (rank, start, middle, end, width, c1, c2, shape, dry, translucent = 0, glow = 0) =>
  paintStroke(rank, start, middle, end, width, c1, c2, shape, dry, sway(start), sway(end), translucent, glow);
/* what hangs from it (moss, swamp.js): its end swings so many metres further than the bough it is fast to */
export const hanging = (rank, start, middle, end, width, c1, c2, shape, dry, swing) =>
  paintStroke(rank, start, middle, end, width, c1, c2, shape, dry, sway(start), sway(start) + swing, 0.25, 0);
const vary = (colour, amount) => {
  const scale = 1 + (R() - 0.5) * amount,
    tilt = (R() - 0.5) * amount * 0.5;
  return handOn([colour[0] * scale * (1 + tilt), colour[1] * scale, colour[2] * scale * (1 - tilt)], colour);
};
const oneOf = colours =>
  colours ? (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours) : null;
const toward = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];
const SNOW_COLOUR = [0.92, 0.92, 0.97];
/* a lighter touch of the same leaf, where the sun is on it; silver leaves (an olive, a willow) are paler and cooler
   there */
const lighter = (colour, silver) =>
  silver
    ? mix3([colour[0] * 1.12 + 0.015, colour[1] * 1.1 + 0.015, colour[2] * 1.02], [0.36, 0.4, 0.36], 0.45)
    : handOn([colour[0] * 1.12 + 0.015, colour[1] * 1.1 + 0.015, colour[2] * 1.02], colour);

/* wood: a trunk, a limb or a bough from start through middle to end, width wide at start: its shaded body, and on a
   thick one the side the sun is on */
function wood(rank, start, middle, end, width, bark, sunlight, lightBark, shape = 1) {
  /* the smooth pale bark of a gum: the whole of it takes the light of the sky and most of the sun's, and only the edge
     away from the sun is in shade. Painted dark with a light on it, as rough bark is, a ghost gum was a grey tree */
  if (paleBark) {
    const pale = lit(lightBark || bark, norm([SUNH[0] * 0.75, 0.45, SUNH[2] * 0.75]), sunlight, middle[1], 1.02),
      shaded = lit(bark, norm([-SUNH[0], 0.35, -SUNH[2]]), sunlight, middle[1], 0.9),
      shift = -width * 0.3,
      aside = [SUNH[0] * shift, 0, SUNH[2] * shift];
    stroke(rank, start, middle, end, width, vary(pale, 0.05), vary(pale, 0.09), shape, 0.22);
    if (width > 0.09)
      stroke(
        Math.max(rank, 1), add(start, aside), add(middle, times(aside, 0.9)), add(end, times(aside, 0.5)), width * 0.45,
        shaded, mix3(shaded, pale, 0.25), shape, 0.55
      );
    return;
  }
  const dark = lit(bark, [-SUNH[0], 0.15, -SUNH[2]], sunlight, middle[1]);
  const bright = lit(
      lightBark || [bark[0] * 1.35 + 0.01, bark[1] * 1.3 + 0.01, bark[2] * 1.25 + 0.01],
      [SUNH[0] * 0.8, 0.3, SUNH[2] * 0.8], sunlight, middle[1], 0.95
    ),
    /* a stout trunk is of the tone between, with its dark on the side away from the sun: dark all through, it stood as a
       line of ink on both sides of the light */
    stout = width > 0.4,
    body = stout ? mix3(dark, bright, 0.36) : dark;
  stroke(rank, start, middle, end, width, vary(body, 0.12), vary(body, 0.2), shape, 0.3);
  if (stout) {
    const away = [SUNH[0] * width * -0.27, 0, SUNH[2] * width * -0.27];
    stroke(
      Math.max(rank, 0.9), add(start, away), add(middle, times(away, 0.9)), add(end, times(away, 0.5)), width * 0.44,
      vary(dark, 0.12), mix3(dark, body, 0.3), shape, 0.5
    );
  }
  if (width > 0.17) {
    const shift = width * 0.26,
      offset = [SUNH[0] * shift, 0, SUNH[2] * shift];
    stroke(
      Math.max(rank, 1), add(start, offset), add(middle, times(offset, 0.9)), add(end, times(offset, 0.5)),
      width * 0.42, bright, mix3(bright, dark, 0.3), shape, 0.6
    );
  }
}
/* the bark of a stone birch, seen near by: dark dashes across the stem, and curls of it, ochre inside, that stand off.
   Each lies on the skin of the stem, on whichever side: the stem hides those behind it */
const DASH = [0.27, 0.21, 0.18],
  CURL = [0.74, 0.5, 0.35];
function peeling(foot, middle, top, width, groundY, sunlight) {
  const on = t =>
      foot.map((from, i) => (1 - t) * (1 - t) * from + 2 * t * (1 - t) * (2 * middle[i] - 0.5 * (from + top[i])) + t * t * top[i]);
  for (let i = 0; i < 16; i++) {
    const t = between(0.16, 0.6),
      centre = on(t),
      angle = R() * TAU,
      out = [Math.cos(angle), 0, Math.sin(angle)],
      along = [-out[2], 0, out[0]],
      half = width * 0.5 * (1.12 - t),
      skin = add(centre, times(out, half * 0.95));
    if (skin[1] < groundY + 0.15) continue;
    if (i % 4 < 1) {
      const colour = lit(CURL, norm([out[0], 0.3, out[2]]), sunlight, skin[1]),
        long = Math.min(0.3, width * between(0.35, 0.7));
      stroke(2, add(skin, times(along, -half * 0.5)), add(skin, [out[0] * long * 0.45, long * 0.2, out[2] * long * 0.45]),
        add(skin, [out[0] * long * 0.5 + along[0] * half, -long * between(0.1, 0.6), out[2] * long * 0.5 + along[2] * half]), long * 0.3, colour,
        times(colour, 1.25), 2, 0.3);
    } else {
      const colour = lit(DASH, norm([out[0], 0.2, out[2]]), sunlight, skin[1]),
        reach = half * between(0.35, 0.9);
      stroke(2, add(skin, times(along, -reach)), add(skin, times(out, half * 0.16)), add(skin, times(along, reach)), width * between(0.05, 0.12),
        colour, colour, 2, 0.4);
    }
  }
}
/* where a trunk that is one tapering mark (shape 1) has to begin, foot being its place in the ground and top its end: the
   brush has its full width only an eighth of the way along such a mark, so begun at the ground the tree stood on a
   point. That eighth lies under the ground */
export const rooted = (foot, top) => raise(foot, -0.16 * Math.max(0, top[1] - foot[1]));
/* bare twigs: fine strokes that fan up and out from centre; thin: their width, in shares of the common one */
function twigs(rank, centre, r, bark, sunlight, count, thin = 1) {
  const barkColour = lit(
    [bark[0] * 1.3 + 0.03, bark[1] * 1.3 + 0.03, bark[2] * 1.3 + 0.04], [0, 0.6, 0], sunlight, centre[1]
  );
  for (let i = 0; i < count; i++) {
    const angle = R() * TAU,
      climb = between(0.25, 1),
      length = r * between(0.7, 1.15),
      end = [
        centre[0] + Math.cos(angle) * length * (1 - climb * 0.5), centre[1] + length * climb * 0.85,
        centre[2] + Math.sin(angle) * length * (1 - climb * 0.5)
      ],
      colour = vary(barkColour, 0.2);
    stroke(
      rank, raise(centre, -r * 0.25),
      [(centre[0] + end[0]) / 2 + between(-0.1, 0.1) * r, (centre[1] + end[1]) / 2, (centre[2] + end[2]) / 2], end,
      (0.06 + r * 0.025) * thin, colour, times(colour, 1.3), 1, 0.5
    );
    /* and a finer one from it, seen only near by */
    const angle2 = angle + between(-0.8, 0.8),
      end2 = [
        end[0] + Math.cos(angle2) * length * 0.4, end[1] + length * between(0.15, 0.4),
        end[2] + Math.sin(angle2) * length * 0.4
      ];
    stroke(
      2, toward(centre, end, 0.6), toward(toward(centre, end, 0.6), end2, 0.5), end2, (0.03 + r * 0.012) * lerp(thin, 1, 0.4), colour,
      times(colour, 1.3), 1, 0.55
    );
  }
}
/* snow lying on a mass */
function snowOn(centre, halfWidth, halfHeight, sunlight) {
  const snow = lit(SNOW_COLOUR, [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3], sunlight, centre[1]);
  for (let i = 0; i < 2; i++) {
    const angle = R() * TAU,
      offset = halfWidth * between(0, 0.5),
      point = [
        centre[0] + Math.cos(angle) * offset, centre[1] + halfHeight * between(0.55, 0.85),
        centre[2] + Math.sin(angle) * offset
      ],
      halfLength = halfWidth * between(0.3, 0.45);
    stroke(
      1, [point[0] - halfLength, point[1], point[2]], raise(point, halfLength * 0.12),
      [point[0] + halfLength, point[1], point[2]], halfLength * 0.55, snow, times(snow, 1.08), 3, 0.4
    );
  }
}

/* one touch of the brush on a mass of leaf at point, where its surface faces outward: laid along the curve of the
   mass from below to above, so the mass reads round; or, where the leaf hangs, a pointed stroke that hangs from it */
function touch(point, facing, radius, c1, c2, droop, rank = 1) {
  if (droop > 0 && R() < droop) {
    const length = radius * between(1.4, 2.1) * (needleLeaf ? 1.3 : 1);
    stroke(
      rank, raise(point, radius * 0.35),
      [point[0] + facing[0] * radius * 0.2, point[1] - length * 0.35, point[2] + facing[2] * radius * 0.2],
      [point[0] + facing[0] * radius * 0.32, point[1] - length, point[2] + facing[2] * radius * 0.32],
      radius * (needleLeaf ? 0.28 : 0.6), c1, c2, needleLeaf ? 2 : leafFlecks(2, radius * 0.6), 0.45, 0.4
    );
    return;
  }
  let along = [-facing[0] * facing[1], 1 - facing[1] * facing[1], -facing[2] * facing[1]];
  const alongLength = Math.hypot(along[0], along[1], along[2]);
  if (alongLength < 0.3) {
    const angle = R() * TAU;
    along = [Math.cos(angle), 0.3, Math.sin(angle)];
  }
  along = norm(along);
  /* turned about the way it faces by a chance angle, so that the touches do not all stand one way */
  const turn = between(-1, 1),
    cosTurn = Math.cos(turn),
    sinTurn = Math.sin(turn),
    sideways = [
      facing[1] * along[2] - facing[2] * along[1], facing[2] * along[0] - facing[0] * along[2],
      facing[0] * along[1] - facing[1] * along[0]
    ],
    halfLength = radius * 0.6;
  along = [
    along[0] * cosTurn + sideways[0] * sinTurn, along[1] * cosTurn + sideways[1] * sinTurn,
    along[2] * cosTurn + sideways[2] * sinTurn
  ];
  stroke(
    rank,
    [point[0] - along[0] * halfLength, point[1] - along[1] * halfLength, point[2] - along[2] * halfLength],
    [
      point[0] + facing[0] * halfLength * 0.2, point[1] + facing[1] * halfLength * 0.2,
      point[2] + facing[2] * halfLength * 0.2
    ],
    [point[0] + along[0] * halfLength, point[1] + along[1] * halfLength, point[2] + along[2] * halfLength],
    radius * between(0.9, 1.15) * (needleLeaf ? 0.75 : 1),
    c1,
    c2,
    needleLeaf ? 2 : leafFlecks(0, radius),
    between(0.3, 0.5),
    0.4
  );
}
/* a mass of leaf round centre, halfWidth wide and halfHeight high, on the side of the crown that faces `facing`. As a
   painter blocks it in: the whole of it in the tone of its shade, then touches of the lit leaf over the side the sun
   is on, a broken one or two elsewhere, and the sun on its top. The lit touches lie toward the sun, so that they show
   from where the sun is seen to fall on it and are behind the mass from the other side */
function lump(centre, halfWidth, halfHeight, facing, albedo, sunlight, build, bloom, silver) {
  const touchSize = Math.min(halfWidth * 0.66, halfHeight * 1.05),
    sunFacing = facing[0] * SUN[0] + facing[1] * SUN[1] + facing[2] * SUN[2];
  if (build.core) {
    const dark = faces(
      mix3(
        lit(
          albedo, norm([facing[0] * 0.4 - SUNH[0] * 0.6, 0.25, facing[2] * 0.4 - SUNH[2] * 0.6]), sunlight * 0.5,
          centre[1], 0.95
        ),
        lit(albedo, facing, sunlight, centre[1], 0.9),
        0.4 + 0.45 * clamp(sunFacing, 0, 1)
      ),
      [facing[0] * 0.4, 0.3, facing[2] * 0.4], sunlight * 0.6
    );
    const angle = R() * TAU,
      tilt = between(0.1, 0.45) * Math.min(1, halfHeight / halfWidth) ** 2,
      tiltX = Math.cos(angle) * tilt * halfWidth,
      tiltZ = Math.sin(angle) * tilt * halfWidth;
    stroke(
      0.5,
      [centre[0] - tiltX, centre[1] - halfHeight * 1.05, centre[2] - tiltZ],
      [
        centre[0] + facing[0] * halfWidth * 0.08, centre[1] - halfHeight * 0.05,
        centre[2] + facing[2] * halfWidth * 0.08
      ],
      [centre[0] + tiltX, centre[1] + halfHeight * 0.95, centre[2] + tiltZ],
      halfWidth * 2.05,
      dark,
      vary(times(dark, 1.12), 0.14),
      leafFlecks(2, halfWidth * 2.05),
      0.3,
      0.25
    );
  }
  const fineCount = build.fine === undefined ? 3 : build.fine;
  for (let i = 0; i < build.dabs + fineCount; i++) {
    const fine = i >= build.dabs,
      outward = norm([
        facing[0] * 1.1 + between(-0.9, 0.9) + SUNH[0] * 0.25, facing[1] * 0.6 + between(-0.75, 0.85),
        facing[2] * 1.1 + between(-0.9, 0.9) + SUNH[2] * 0.25
      ]);
    const depth = fine ? between(0.8, 1.05) : between(0.4, 0.85),
      point = [
        centre[0] + outward[0] * halfWidth * depth, centre[1] + outward[1] * halfHeight * depth,
        centre[2] + outward[2] * halfWidth * depth
      ],
      normal = norm([
        outward[0] * 0.35 + facing[0] * 0.8, outward[1] * 0.35 + facing[1] * 0.8 + 0.12,
        outward[2] * 0.35 + facing[2] * 0.8
      ]),
      low = normal[1] < -0.25;
    const colour = lit(albedo, normal, sunlight * (low ? 0.6 : 1), point[1], between(0.9, 1.1) * (low ? 0.82 : 1));
    /* in leafage the two pigments lie fleck by fleck: leaf in the light and leaf in the shade of it (their mean is what
       a whole mark had) */
    if (leafSpray && !needleLeaf)
      touch(
        point, outward, touchSize * (fine ? between(0.4, 0.6) : between(0.85, 1.15)), times(colour, 1.2),
        vary(times(colour, 0.92), 0.14), build.droop, fine ? 3 : 1
      );
    else
      touch(
        point, outward, touchSize * (fine ? between(0.4, 0.6) : between(0.85, 1.15)), colour,
        vary(times(colour, 1.14), 0.16), build.droop, fine ? 3 : 1
      );
  }
  if (sunFacing > -0.4)
    for (let i = 0; i < build.lights; i++) {
      const outward = norm([
        SUNH[0] * 0.8 + facing[0] * 0.4 + between(-0.35, 0.35), between(0.45, 0.95),
        SUNH[2] * 0.8 + facing[2] * 0.4 + between(-0.35, 0.35)
      ]),
        point = [
          centre[0] + outward[0] * halfWidth * between(0.65, 0.92),
          centre[1] + outward[1] * halfHeight * between(0.65, 0.92),
          centre[2] + outward[2] * halfWidth * between(0.65, 0.92)
        ];
      const colour = faces(
        lit(lighter(albedo, silver), SUN, sunlight, point[1], between(0.98, 1.1)),
        [outward[0] * 0.5, 0.8, outward[2] * 0.5], sunlight
      );
      touch(point, outward, touchSize * between(0.45, 0.65), colour, times(colour, 1.1), build.droop * 0.5);
    }
  if (bloom) {
    /* sprays: a tree's blossom, more and smaller marks than a shrub's, which stands nearer to the eye */
    const sprays = build.sprays || 0,
      count = sprays || 3;
    for (let i = 0; i < count; i++) {
      const outward = norm([
        facing[0] + between(-0.8, 0.8), facing[1] + between(-0.3, 0.9), facing[2] + between(-0.8, 0.8)
      ]),
        point = [
          centre[0] + outward[0] * halfWidth * between(0.6, 0.95),
          centre[1] + outward[1] * halfHeight * between(0.6, 0.95),
          centre[2] + outward[2] * halfWidth * between(0.6, 0.95)
        ];
      const colour = lit(bloom, norm(add(outward, [0, 0.4, 0])), sunlight, point[1], between(0.95, 1.12));
      const reach = touchSize * (sprays ? 0.13 : 0.22);
      stroke(
        i < 3 ? 0.7 : 1, raise(point, -reach), [point[0] + between(-0.05, 0.05), point[1], point[2]],
        raise(point, reach), touchSize * (sprays ? between(0.14, 0.27) : between(0.45, 0.65)), colour,
        times(colour, 1.1), 0, 0.4, 0.25, 0.2
      );
    }
  }
}

/* A BROADLEAF TREE (and a birch): stems and limbs that hold a crown of a few masses of leaf */
function broad(x, y, z, height, plant, sunlight, density, build) {
  paleBark = build.bark === 'gum';
  const def = plant.def,
    leaf = oneOf(plant.leaf),
    bloom = oneOf(plant.bloom),
    outline = SHAPE[build.shape],
    bare = !leaf;
  const crownRadius = height * def.w * build.cw * between(0.88, 1.1),
    crownDepth = height * build.deep * between(0.94, 1.05),
    crownFootY = y + height - crownDepth,
    leanAngle = R() * TAU,
    leanLength = build.lean * height * between(0.2, 1),
    /* where the wind never lies down a crown has grown away from it (blown, of the kind): the trunk leans that way, and
       the masses of its lee stand further out and a little lower than those of its weather side */
    blown = (def.blown || 0) * crownRadius,
    leanX = Math.cos(leanAngle) * leanLength + (blown && W.wind.x * blown * 0.34),
    leanZ = Math.sin(leanAngle) * leanLength + (blown && W.wind.z * blown * 0.34);
  const axis = [x + leanX, crownFootY + crownDepth * 0.5, z + leanZ],
    trunkWidth = (height * 0.045 + 0.14) * build.tw,
    startAngle = R() * TAU,
    core = build.body && !bare && build.airy < 0.3;
  const lumpBuild = {...build, core: build.airy < 0.5, dabs: build.dabs, lights: build.lights, sprays: 6};
  /* the masses of the crown: one at the top, the rest on its skin, round and up it by the golden angle; in tiers, level
     layers that narrow upward */
  const massCount = Math.round(build.lumps * 1.3) + (R() < 0.5 ? 1 : 0),
    masses = [];
  for (let i = 0; i < massCount; i++) {
    let t,
      reach,
      angle = startAngle + i * 2.4 + between(-0.3, 0.3);
    if (i === 0) {
      t = between(0.8, 0.9);
      reach = between(0, 0.15);
    } else if (build.tiers) {
      const tierIndex = (i - 1) % build.tiers;
      t = lerp(0.15, 0.75, tierIndex / (build.tiers - 1)) + between(-0.05, 0.05);
      reach = crownEdge(outline, t) * between(0.55, 0.85);
    } else {
      t = lerp(0.1, 0.74, (i - 1 + between(0.15, 0.85)) / (massCount - 1));
      reach = crownEdge(outline, t) * between(0.5, 0.8);
    }
    const centre = [
      axis[0] + Math.cos(angle) * crownRadius * reach, crownFootY + t * crownDepth,
      axis[2] + Math.sin(angle) * crownRadius * reach
    ],
      halfWidth =
        crownRadius * build.lump * between(0.85, 1.15) * (0.65 + 0.35 * crownEdge(outline, t)) * (i === 0 ? 0.9 : 1),
      halfHeight = halfWidth * build.flat;
    if (blown) {
      const lee = Math.cos(angle) * W.wind.x + Math.sin(angle) * W.wind.z,
        out = blown * (lee > 0 ? 0.42 : 0.3) * reach * (0.4 + 0.6 * t);
      centre[0] += W.wind.x * out;
      centre[2] += W.wind.z * out;
      centre[1] -= lee * reach * crownDepth * 0.09 * (def.blown || 0);
    }
    const facing = norm([
      Math.cos(angle) * reach, (((t - 0.5) * 4 * crownRadius) / crownDepth) * 0.5 + 0.15, Math.sin(angle) * reach
    ]);
    masses.push({c: centre, rc: halfWidth, ry: halfHeight, ne: facing, t, a: angle, k: reach});
  }
  /* the stems: one, or several from the foot that lean apart */
  const stems = [];
  for (let stemIndex = 0; stemIndex < build.stems; stemIndex++) {
    const stemAngle = startAngle + (stemIndex * TAU) / build.stems + between(-0.4, 0.4),
      spread = build.stems > 1 ? height * between(0.06, 0.12) : 0,
      forkHeight = height * build.clear * (build.stems > 1 ? between(0.8, 1.3) : 1);
    stems.push({
      b: [x + Math.cos(stemAngle) * spread * 0.15, y - 0.3, z + Math.sin(stemAngle) * spread * 0.15],
      f: [
        x + leanX * build.clear + Math.cos(stemAngle) * spread, y + forkHeight,
        z + leanZ * build.clear + Math.sin(stemAngle) * spread
      ],
      w: trunkWidth * (build.stems > 1 ? 0.7 : 1),
      a: stemAngle
    });
  }
  for (const stem of stems) {
    const crook = build.gnarl * height * 0.04,
      middle = [
        (stem.b[0] + stem.f[0]) / 2 + between(-crook, crook), (stem.b[1] + stem.f[1]) / 2,
        (stem.b[2] + stem.f[2]) / 2 + between(-crook, crook)
      ];
    /* where its limbs begin: a little way down in the trunk, on its bend. The brush has its full width only an eighth of
       the way along, and begun at the fork a limb stood on the trunk's flat end as a point */
    stem.root = toward(toward(stem.f, middle, 0.16), toward(middle, stem.b, 0.16), 0.16);
    /* a leader: each stem's own, up through the crown */
    if (build.lead)
      stem.lead = [
        axis[0] + (stem.f[0] - x) * 1.3, crownFootY + crownDepth * 0.9 * (build.stems > 1 ? between(0.85, 1) : 1),
        axis[2] + (stem.f[2] - z) * 1.3
      ];
    if (build.bark === 'birch') {
      /* a birch: white, with the dark marks its bark has (one stroke: two on one line would fight for the same pixels)
       */
      const white = lit(def.trunk, [SUNH[0] * 0.5, 0.4, SUNH[2] * 0.5], sunlight, middle[1]),
        dark = lit(def.trunk2, [0, 0.5, 0], sunlight, stem.b[1] + 1),
        top = stem.lead || stem.f;
      stroke(
        0, rooted(stem.b, top), toward(stem.b, top, 0.45), top, stem.w * 1.05, white, mix3(white, dark, 0.72), 1, 0.35
      );
    } else {
      /* with a leader it is one mark from under the ground to the leader's tip, bent so that it passes the place where
         the first bough leaves it. As two marks it came apart there: the leader began as a point on the flat end of the
         trunk (the owner, 2026-12-22, of the sea almonds on a beach) */
      if (stem.lead) {
        const foot = rooted(stem.b, stem.lead),
          part = clamp((stem.f[1] - foot[1]) / (stem.lead[1] - foot[1]), 0.15, 0.85),
          bend = stem.f.map(
            (place, i) =>
              (place - (1 - part) * (1 - part) * foot[i] - part * part * stem.lead[i]) / (2 * part * (1 - part))
          );
        wood(0, foot, bend, stem.lead, stem.w * 1.05, def.trunk, sunlight, def.trunk2);
        if (build.peel) peeling(foot, bend, stem.lead, stem.w, y, sunlight);
      } else wood(0, stem.b, middle, stem.f, stem.w, def.trunk, sunlight, def.trunk2, 0);
      if (build.flare) {
        const flareColour = lit(def.trunk, [-SUNH[0], 0.2, -SUNH[2]], sunlight, stem.b[1] + 0.5);
        stroke(
          0, raise(stem.b, -0.1), raise(stem.b, height * 0.04 * build.flare),
          raise(stem.b, height * 0.09 * build.flare), stem.w * (1.5 + 0.6 * build.flare), flareColour,
          times(flareColour, 1.15), 0, 0.35
        );
      }
    }
  }
  /* the stem nearest a mass, by which way it leans */
  const near = mass => {
    let best = stems[0],
      bestDiff = 9;
    for (const stem of stems) {
      const diff = Math.abs(Math.atan2(Math.sin(mass.a - stem.a), Math.cos(mass.a - stem.a)));
      if (diff < bestDiff) {
        bestDiff = diff;
        best = stem;
      }
    }
    return best;
  };
  /* roots: a mangrove stands on roots that arch out of its trunk and down into the mud */
  if (def.stilts) {
    const stem = stems[0],
      barkColour = lit(def.trunk, [0, 0.3, 0], sunlight * 0.7, y + 1),
      count = 4 + Math.floor(R() * 3);
    for (let i = 0; i < count; i++) {
      const angle = R() * TAU,
        reach = height * between(0.1, 0.2),
        startY = y + height * build.clear * between(0.3, 0.75),
        endX = x + Math.cos(angle) * reach,
        endZ = z + Math.sin(angle) * reach;
      stroke(
        1, [x, startY, z],
        [x + Math.cos(angle) * reach * 0.75, startY - height * 0.02, z + Math.sin(angle) * reach * 0.75],
        [endX, y - 0.4, endZ], height * 0.012 + 0.07, barkColour, times(barkColour, 1.3), 1, 0.4
      );
    }
  }
  /* and others breathe through roots that stand up out of the mud all round them, thin as pencils (an Avicennia) or as
     tall as a knee (a Sonneratia): bare at low water */
  if (def.pencils && y < SEA + 1.6) {
    const barkColour = lit(times(def.trunk, 0.7), [0, 0.6, 0], sunlight * 0.7, y + 0.2);
    for (let i = 0; i < 26; i++) {
      const angle = R() * TAU,
        off = height * lerp(0.05, 0.42, Math.sqrt(R())),
        rootX = x + Math.cos(angle) * off,
        rootZ = z + Math.sin(angle) * off,
        tall = def.pencils * between(0.6, 1.3);
      stroke(
        3, [rootX, y - 0.12, rootZ], [rootX + between(-0.03, 0.03), y + tall * 0.5, rootZ],
        [rootX + between(-0.05, 0.05), y + tall, rootZ + between(-0.05, 0.05)], 0.05 + tall * 0.05, barkColour,
        times(barkColour, 1.25), 1, 0.25
      );
    }
  }
  /* the limbs. A leader goes on up the middle and each mass hangs on a bough from it; else the trunk parts into main
     limbs, each mass on one */
  const open = build.airy > 0.3,
    hidden = bare || open ? 1 : 2.5,
    /* the crown stands clear of the fork, or one looks through it: without its limbs it would float */
    holding = bare || open || 1 - build.deep - build.clear > 0.06 ? HOLDS : 1,
    limbSunlight = bare || paleBark ? sunlight : sunlight * 0.6 /* in leaf the limbs stand in the shade of the crown */,
    /* and have little of the light of the sky there either: a pale bark (a birch's, an ash's) lay on the dark leaf as a
       sabre */
    innerBark = bare || paleBark ? def.trunk : times(def.trunk, 0.6);
  /* where a bough ends in its mass a twig runs on from it to the leaf: seen near by, where the leaf has gaps (bare, the
     twigs of winter are painted with the mass) */
  const sprig = (end, mass) => {
    if (bare) return;
    const barkColour = lit(innerBark, [0, 0.4, 0], limbSunlight, end[1]);
    {
      const outward = norm([mass.ne[0] + between(-0.9, 0.9), between(-0.1, 0.9), mass.ne[2] + between(-0.9, 0.9)]),
        depth = between(0.55, 0.85),
        target = [
          mass.c[0] + outward[0] * mass.rc * depth, mass.c[1] + outward[1] * mass.ry * depth,
          mass.c[2] + outward[2] * mass.rc * depth
        ];
      stroke(
        3, end, [(end[0] + target[0]) / 2, (end[1] + target[1]) / 2 + mass.ry * 0.12, (end[2] + target[2]) / 2], target,
        0.05 + mass.rc * 0.035, barkColour, times(barkColour, 1.25), 1, 0.45
      );
    }
  };
  if (build.lead) {
    for (const mass of masses) {
      if (mass === masses[0]) continue;
      const stem = near(mass),
        source = stem.lead,
        base = stem.f,
        branchY = clamp(mass.c[1] - Math.tan(build.rise) * mass.k * crownRadius * 0.7, base[1], source[1]),
        branchT = (branchY - base[1]) / Math.max(source[1] - base[1], 0.1),
        point = toward(base, source, branchT);
      const end = toward(point, mass.c, 0.75);
      wood(
        mass.t < 0.4 ? (bare ? HOLDS : 1) : hidden,
        point,
        [
          (point[0] + end[0]) / 2, Math.max(point[1], end[1]) + 0.15 * mass.rc * (build.droop > 0.3 ? 1 : 0.3),
          (point[2] + end[2]) / 2
        ],
        end,
        stem.w * 0.32 * (1 - branchT * 0.5),
        innerBark,
        limbSunlight
      );
      sprig(end, mass);
    }
  } else {
    const limbCount = Math.max(Math.min(build.limbs, massCount - 1), build.stems),
      limbs = [];
    for (let j = 0; j < limbCount; j++) {
      const stem = stems[j % stems.length],
        limbAngle = startAngle + ((j + 0.5) * TAU) / limbCount + between(-0.3, 0.3),
        limbReach = crownRadius * between(0.3, 0.48),
        crook = build.gnarl * crownRadius * 0.25;
      const end = [
        stem.f[0] + Math.cos(limbAngle) * limbReach,
        Math.min(stem.f[1] + limbReach * Math.tan(build.rise), crownFootY + crownDepth * 0.62),
        stem.f[2] + Math.sin(limbAngle) * limbReach
      ],
        middle = [
          (stem.f[0] + end[0]) / 2 + between(-crook, crook), (stem.f[1] + end[1]) / 2 + between(-crook, crook) * 0.5,
          (stem.f[2] + end[2]) / 2 + between(-crook, crook)
        ];
      wood(holding, stem.root, middle, end, stem.w * 0.62, def.trunk, sunlight);
      limbs.push({e: end, am: limbAngle, w: stem.w * 0.62});
    }
    if (build.planks) planks(R, stems[0].b, height, build.planks, trunkWidth, def.trunk, sunlight);
    if (build.hung) hangings(R, stems[0].b, stems[0].f, limbs.map(limb => limb.e), trunkWidth, build.hung, sunlight);
    for (const mass of masses) {
      let best = limbs[0],
        bestDiff = 9;
      for (const limb of limbs) {
        const diff = Math.abs(Math.atan2(Math.sin(mass.a - limb.am), Math.cos(mass.a - limb.am)));
        if (diff < bestDiff) {
          bestDiff = diff;
          best = limb;
        }
      }
      const end = mass === masses[0] ? toward(stems[0].f, mass.c, 0.7) : toward(best.e, mass.c, 0.72),
        source = mass === masses[0] ? stems[0].f : best.e,
        crook = build.gnarl * mass.rc * 0.3,
        length = Math.hypot(end[0] - source[0], end[1] - source[1], end[2] - source[2]),
        bend = length * 0.13,
        /* where the limbs end under the crown (a cherry, a fig: they spread low), the first bough of each holds it up */
        carries = open || (holding === HOLDS && !best.carries && best.e[1] < crownFootY + crownDepth * 0.12);
      if (carries && source === best.e) best.carries = true;
      /* a bough bends: up from its limb and over into its mass, and a little to one side */
      wood(
        carries ? HOLDS : hidden,
        source,
        [
          (source[0] + end[0]) / 2 + between(-crook, crook) + between(-bend, bend),
          (source[1] + end[1]) / 2 + between(-crook, crook) + bend * between(0.4, 1.2),
          (source[2] + end[2]) / 2 + between(-crook, crook) + between(-bend, bend)
        ],
        end,
        best.w * 0.5,
        innerBark,
        limbSunlight
      );
      sprig(end, mass);
    }
  }
  /* the crown: a dark heart for the whole of it, then mass on mass */
  const shadedSun = level => sunlight * (1 - 0.35 * density * (1 - level));
  /* (three strokes, not one large one: before the lens a stroke fades out at some three times its size, and one the
     size of the crown would be gone from a tree twenty units away) */
  if (core)
    for (let i = 0; i < 3; i++) {
      const angle = startAngle + i * 2.1 + 1,
        t = 0.28 + i * 0.2,
        reach = crownEdge(outline, t) * 0.3,
        centre = [
          axis[0] + Math.cos(angle) * crownRadius * reach, crownFootY + crownDepth * t,
          axis[2] + Math.sin(angle) * crownRadius * reach
        ],
        width = crownRadius * crownEdge(outline, t) * 1.05,
        half = crownDepth * 0.24;
      const dark = faces(
        lit(
          leaf, [-SUNH[0] * 0.5 + Math.cos(angle) * 0.3, 0.2, -SUNH[2] * 0.5 + Math.sin(angle) * 0.3],
          shadedSun(t) * 0.6, centre[1], 0.88
        ),
        HEART, shadedSun(t) * 0.6
      );
      stroke(
        1, raise(centre, -half), raise(centre, half * 0.05), raise(centre, half), width * 1.6, dark,
        vary(times(dark, 1.12), 0.1), leafFlecks(2, width * 1.6), 0.35, 0.15
      );
    }
  /* what has fallen lies under it, a carpet of its flowers */
  if (def.sheds && bare && bloom && y > SEA)
    for (let i = 0; i < 30; i++) {
      const angle = startAngle + i * 2.4,
        off = crownRadius * 1.15 * Math.sqrt((i + 0.6) / 30),
        px = axis[0] + Math.cos(angle) * off,
        pz = axis[2] + Math.sin(angle) * off,
        half = between(0.14, 0.42),
        turn = R() * TAU,
        dx = Math.cos(turn) * half,
        dz = Math.sin(turn) * half,
        at = (ax, az) => [ax, Math.max(heightAt(ax, az), SEA) + 0.05, az],
        colour = lit(vary(bloom, 0.1), [0, 1, 0], sunlight * 0.7, y + 0.1, between(0.6, 0.85));
      paintStroke(
        i % 4 ? 3 : 1, at(px - dx, pz - dz), at(px, pz), at(px + dx, pz + dz), half * between(0.7, 1.1), colour, vary(times(colour, 0.85), 0.1),
        leafage(2, half, 0.16), 0.7, 0, 0, 0, 0, [0, 1, 0]
      );
    }
  const crownLeaf = leaf && vary(leaf, 0.14),
    /* new leaf, that comes out red or bronze at the top of the crown of one tree in some (flush: its colour, and how many) */
    flushed = def.flush && !bare && R() < def.flush[1];
  for (const mass of masses) {
    if (bare) {
      twigs(1, toward(axis, mass.c, 0.75), mass.rc * 1.1, def.twig || def.trunk, sunlight, build.twigs || 5, build.twigs ? 0.5 : 1);
      if (bloom && build.full)
        lump(
          mass.c, mass.rc, mass.ry, mass.ne, vary(bloom, 0.1), shadedSun(mass.t), {...lumpBuild, core: 1, dabs: 3, lights: 2, droop: 0}, null,
          false
        );
      else if (bloom)
        lump(
          mass.c, mass.rc * 0.8, mass.ry * 0.8, mass.ne, bloom, shadedSun(mass.t),
          {...lumpBuild, core: 0, dabs: 3, lights: 0, droop: 0}, null, false
        );
    } else if (build.needle)
      cloud(mass.c, mass.rc, mass.ry, mass.a, crownLeaf, shadedSun(mass.t), {tufts: 3});
    else
      lump(
        mass.c, mass.rc, mass.ry, mass.ne, vary(flushed && mass.t > 0.45 ? mix3(crownLeaf, def.flush[0], between(0.45, 0.85)) : crownLeaf,
          0.08),
        shadedSun(mass.t), lumpBuild, bloom, def.silver
      );
    if (W.snow && !build.needle && mass.ne[1] > 0.2 && (bare || def.leaf.all))
      snowOn(mass.c, mass.rc, mass.ry, sunlight);
  }
}

/* A PINE: a trunk that bends where its kind bends it, bare up to its crown, and clouds of needles on boughs */
function pine(x, y, z, height, plant, sunlight, density, build) {
  paleBark = false;
  const def = plant.def,
    leaf = oneOf(plant.leaf),
    crownRadius = height * def.w * build.cw * between(0.9, 1.1),
    leanAngle = R() * TAU,
    leanLength = build.lean * height * between(0.4, 1),
    leanX = Math.cos(leanAngle) * leanLength,
    leanZ = Math.sin(leanAngle) * leanLength;
  const kneeAngle = R() * TAU,
    crook = build.crook * height,
    top = [x + leanX, y + height * 0.94, z + leanZ],
    knee = [
      x + leanX * 0.35 + Math.cos(kneeAngle) * crook, y + height * 0.5, z + leanZ * 0.35 + Math.sin(kneeAngle) * crook
    ],
    trunkWidth = height * 0.035 + 0.14;
  /* where the trunk is at a height: below the knee and above it */
  const trunkAt = atY =>
    atY < knee[1]
      ? toward([x, y, z], knee, (atY - y) / (knee[1] - y))
      : toward(knee, top, clamp((atY - knee[1]) / (top[1] - knee[1]), 0, 1));
  const startAngle = R() * TAU,
    sunAt = level => sunlight * (1 - 0.3 * density * (1 - level));
  wood(0, rooted([x, y - 0.3, z], top), knee, top, trunkWidth, def.trunk, sunlight, def.trunk2);
  const count = Math.round(build.plates * 1.5) + (R() < 0.5 ? 1 : 0);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1),
      cloudY = y + height * lerp(build.clear, 0.88, t),
      angle = startAngle + i * 2.3 + between(-0.4, 0.4),
      trunkPoint = trunkAt(cloudY - height * 0.04),
      reach = crownRadius * build.reach * (1 - t * 0.75) * between(0.6, 1);
    const cloudRadius = crownRadius * build.plate * lerp(1, 0.62, t) * between(0.85, 1.15),
      cloudThick = cloudRadius * build.thick,
      centre = [trunkPoint[0] + Math.cos(angle) * reach, cloudY, trunkPoint[2] + Math.sin(angle) * reach];
    /* the lower clouds stand furthest out from the trunk */
    if (reach > trunkWidth)
      wood(
        t < 0.5 ? HOLDS : 1,
        trunkPoint,
        [
          (trunkPoint[0] + centre[0]) / 2,
          Math.max(trunkPoint[1], centre[1] - cloudThick * 0.4) + (build.droop ? cloudThick * 0.4 : 0),
          (trunkPoint[2] + centre[2]) / 2
        ],
        raise(centre, -cloudThick * 0.3),
        trunkWidth * 0.3,
        def.trunk,
        sunlight
      );
    cloud(centre, cloudRadius, cloudThick, angle, leaf, sunAt(t), build);
  }
  cloud(
    raise(top, -height * 0.02), crownRadius * build.plate * 0.55, crownRadius * build.plate * 0.55 * build.thick,
    startAngle, leaf, sunAt(1), build
  );
}
/* how large a tuft of needles is, seen near by (the flecks of a mark, in metres) */
const NEEDLES = 0.11;
/* a cloud of needles round centre, radius wide and thick high, on the side of the tree at angle: the dark of its
   underside, then tufts, each a flat brush set down inside the cloud and lifted off outward and up, so that the rim of
   the cloud is the bristles it ends in; the topmost are in the sun. droop: the needles hang (a she-oak) */
function cloud(centre, radius, thick, angle, albedo, sunlight, build) {
  const leaf = vary(albedo, 0.1),
    shaded = sunlight * 0.45,
    dark = faces(lit(shady(leaf), [-SUNH[0] * 0.4, 0.1, -SUNH[2] * 0.4], shaded, centre[1], 0.95), HEART, shaded);
  stroke(
    0.5, raise(centre, thick * 0.6), raise(centre, -thick * 0.1), raise(centre, -thick * 0.8), radius * 1.6, dark,
    vary(times(dark, 1.2), 0.14), 0, 0.6, 0.25
  );
  const count = build.tufts + 6;
  for (let i = 0; i < count; i++) {
    /* the lower ring reaches out, the upper stands more and more upright */
    const up = i / (count - 1),
      around = angle + i * 2.4 + between(-0.35, 0.35),
      dx = Math.cos(around),
      dz = Math.sin(around),
      out = lerp(1.02, 0.4, up) * between(0.85, 1.12) * radius,
      root = [
        centre[0] + dx * out * 0.35, centre[1] + thick * lerp(-0.45, 0.1, up), centre[2] + dz * out * 0.35
      ],
      tip = [centre[0] + dx * out, centre[1] + thick * lerp(0, 1.15, up) * between(0.8, 1.2), centre[2] + dz * out],
      facing = norm([dx * lerp(0.9, 0.3, up), lerp(0.25, 0.95, up), dz * lerp(0.9, 0.3, up)]),
      sunny = facing[0] * SUN[0] + facing[1] * SUN[1] + facing[2] * SUN[2] > 0.55,
      colour = lit(sunny ? lighter(leaf) : leaf, facing, sunlight * lerp(0.6, 1, up), tip[1], between(0.88, 1.14));
    if (build.droop) tip[1] = centre[1] - radius * between(0.6, 1.1);
    stroke(
      i % 3 === 1 ? 0.7 : 1, root,
      [
        (root[0] + tip[0]) / 2 + dx * radius * 0.08, (root[1] + tip[1]) / 2 + thick * (build.droop ? 0.9 : -0.12),
        (root[2] + tip[2]) / 2 + dz * radius * 0.08
      ],
      tip, radius * between(0.34, 0.5) * (build.droop ? 0.8 : 1), colour, vary(times(colour, 1.16), 0.16),
      build.droop ? 0 : leafage(0, radius * 0.38, NEEDLES), between(0.8, 1), 0.35
    );
    /* snow lies on the upper ones, out to where the needles come through it */
    if (W.snow && up > 0.55 && !build.droop) {
      const snow = lit(SNOW_COLOUR, [facing[0] * 0.4, 0.9, facing[2] * 0.4], sunlight, tip[1]),
        width = radius * between(0.26, 0.4);
      stroke(
        1, raise(toward(root, tip, 0.45), thick * 0.3), raise(toward(root, tip, 0.7), thick * 0.3),
        raise(tip, thick * 0.12), width, snow, times(snow, 1.08), leafage(0, width, NEEDLES), 0.85
      );
    }
  }
}

/* the two white bands under a fir's needles, seen among its green from some way off */
const FIR_UNDERSIDE = [0.09, 0.14, 0.13];
/* A SPRUCE, A FIR, A LARCH, A CEDAR: the dark of the whole, narrower than the boughs reach, then the boughs on it, tier
   on tier, and the leader at the top */
function spire(x, y, z, height, plant, sunlight, density, build) {
  const def = plant.def,
    leaf = oneOf(plant.leaf),
    top = [x + between(-0.015, 0.015) * height, y + height, z + between(-0.015, 0.015) * height],
    crownRadius = height * def.w * build.cw * between(0.9, 1.15),
    tiers = def.tiers + Math.floor(R() * 2) + build.more,
    startAngle = R() * TAU;
  const trunkEnd = leaf && !build.airy
    ? [x, y + height * (build.skirt ? build.foot + 0.05 : Math.max(0.2, build.foot + 0.06)), z]
    : top;
  wood(
    0, rooted([x, y - 0.3, z], trunkEnd),
    [x, y + height * (leaf && !build.airy ? (build.skirt ? 0.06 : 0.1) : 0.5), z], trunkEnd,
    (height * 0.03 + 0.12) * (build.airy ? 0.7 : 1), def.trunk, sunlight
  );
  if (!leaf) {
    /* a larch in winter: bare boughs that climb a little and droop, each a brush almost dry, whose bristles are its
       twigs, so that far off it is still a cone of grey-brown */
    const twigColour = mix3(def.trunk, [0.2, 0.19, 0.18], 0.4);
    for (let tier = 0; tier < tiers; tier++) {
      const t = tier / (tiers - 1),
        r = crownRadius * (1 - t * 0.85);
      for (let i = 0; i < 5; i++) {
        const angle = startAngle + tier * 2.4 + (i * TAU) / 5 + between(-0.4, 0.4),
          long = r * between(0.75, 1.1),
          tierY = y + height * (lerp(build.foot + 0.04, 0.95, t) + between(-0.04, 0.04)),
          barkColour = lit(twigColour, [0, 0.5, 0], sunlight, tierY, between(0.95, 1.25));
        stroke(
          i % 2 ? 0.5 : 1, [x, tierY, z],
          [x + Math.cos(angle) * long * 0.5, tierY + long * 0.12, z + Math.sin(angle) * long * 0.5],
          [x + Math.cos(angle) * long, tierY - long * 0.12, z + Math.sin(angle) * long], 0.12 + height * 0.011,
          barkColour, times(barkColour, 1.3), 1, 1.1
        );
      }
    }
    return;
  }
  /* how wide the tree is at t of its crown's height */
  const widthAt = t =>
    build.dome
      ? t < 0.22
        ? 0.72 + (0.28 * t) / 0.22
        : Math.sqrt(Math.max(0, 1 - ((t - 0.22) / 0.82) ** 2))
      : build.blunt + (1 - build.blunt) * Math.pow(1 - t, build.pw);
  /* the dark within, seen only between the boughs, which make the outline: a dome's is one stroke, widest above its
     foot; a spire's four pointed ones, each out of the one below, for one the length of the tree would run dry before
     the lens and split. A larch has none: one looks through it */
  if (!build.airy) {
    const shaded = sunlight * (0.7 - 0.2 * density),
      dark = faces(
        lit(shady(leaf, 0.12), [-SUNH[0] * 0.5, 0.25, -SUNH[2] * 0.5], shaded, y + height * 0.5, 1.2), HEART, shaded
      );
    if (build.dome)
      stroke(
        0, [x, y + height * (build.foot - 0.06), z], [x, y + height * (0.45 + build.foot * 0.4), z],
        [top[0], y + height, top[2]], crownRadius * 1.5, dark, vary(times(dark, 1.25), 0.15),
        leafage(2, crownRadius * 1.5, NEEDLES), 0, 0.15
      );
    else if (build.skirt) {
      /* a spruce, a fir: cones of hanging leaf, each out of the one below, wide at its ragged hem and pointed at its
         top: their hems part the outline into tiers, from every side, and one is lighter than the next, so that no pole
         stands within */
      const cones = 8;
      for (let i = 0; i < cones; i++) {
        const from = (i / cones) * 0.92,
          to = Math.min(1, from + lerp(0.42, 0.24, i / cones)),
          at = up => [
            lerp(x, top[0], up), y + height * lerp(build.foot, 0.97, up), lerp(z, top[2], up)
          ],
          coneWidth = crownRadius * widthAt(from) * build.core * between(0.9, 1.1),
          start = at(from),
          turn = startAngle + i * 2.4,
          tone = i % 2 ? between(1.35, 1.7) : between(0.95, 1.2);
        /* each a little off the middle, or they would lie in one plane */
        start[0] += Math.cos(turn) * crownRadius * 0.06;
        start[2] += Math.sin(turn) * crownRadius * 0.06;
        stroke(
          i % 2 ? 0.5 : 0, start, at((from + to) / 2), at(to), coneWidth, vary(times(dark, tone), 0.1),
          vary(times(dark, tone * 1.35), 0.15), leafage(1, coneWidth, NEEDLES * 1.6), 0.1, 0.15
        );
      }
    } else
      for (let i = 0; i < 4; i++) {
        const from = i * 0.21,
          at = up => [
            lerp(x, top[0], up), y + height * lerp(build.foot, 0.93, up), lerp(z, top[2], up)
          ],
          start = at(from);
        /* each a little off the middle, or they would lie in one plane */
        start[i % 2 ? 0 : 2] += crownRadius * (i < 2 ? 0.05 : -0.04);
        stroke(
          0, start, at(from + 0.18), at(from + 0.4), crownRadius * widthAt(from) * 1.02, vary(dark, 0.08),
          vary(times(dark, 1.25), 0.15), 1, 0, 0.15
        );
      }
  }
  /* the tiers stand closer together toward the top, where the boughs are short */
  const levelAt = k => 1 - Math.pow(1 - Math.min(1, k / (tiers - 1)), build.dome ? 1 : build.airy ? 1.1 : 1.35),
    span = 0.9 - build.foot;
  for (let tier = 0; tier < tiers; tier++) {
    const t = levelAt(tier),
      tierY = y + height * (build.foot + 0.04 + span * t),
      step = height * span * (tier ? t - levelAt(tier - 1) : levelAt(1)),
      r = crownRadius * widthAt(t) * between(0.88, 1.1),
      boughs = build.tuft ? 5 : Math.round(lerp(build.count[0], build.count[1], t)),
      tierSun = sunlight * (1 - 0.45 * density * (1 - t));
    /* low boughs hang most; toward the top they stand more and more upward */
    const hang = lerp(1.15, 0.35, t),
      lift = t * 0.32;
    /* the leaf that hangs before the trunk, two to a tier, one on each side and each pair turned from the last: a
       spruce's long curtains of twigs, the short dense sprays of a fir. Upright marks, so from every side they cover
       the dark within, where a bough that points at the eye is only its own end; their lower ends are the bristles */
    for (let i = 0; i < (build.skirt ? 2 : 0); i++) {
      const angle = startAngle + tier * 2.4 + i * Math.PI + between(-0.4, 0.4),
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        skirtWidth = Math.min(r * between(0.7, 0.95), height * 0.12),
        length = Math.max(step * build.skirt, skirtWidth * 0.9) * between(0.9, 1.2),
        out = r * between(0.36, 0.5),
        startY = tierY + step * between(0.3, 0.7),
        facing = [dx * 0.75, 0.4, dz * 0.75],
        gain = build.tone * between(0.8, 1.05) * (1 + 0.4 * clamp(dx * SUNH[0] + dz * SUNH[2], 0, 1)),
        colour = lit(leaf, facing, tierSun, tierY, gain),
        under = build.pale
          ? lit(toward(leaf, FIR_UNDERSIDE, build.pale), facing, tierSun, tierY, gain * 0.92)
          : times(colour, 0.78);
      stroke(
        1, [x + dx * out * 0.6, startY, z + dz * out * 0.6],
        [x + dx * out * 0.95, startY - length * 0.45, z + dz * out * 0.95],
        [x + dx * out * 1.2, startY - length, z + dz * out * 1.2], skirtWidth, times(colour, 1.1),
        vary(under, 0.16), leafage(0, skirtWidth, NEEDLES * 1.3), between(0.75, 0.95), 0.2
      );
    }
    for (let i = 0; i < boughs; i++) {
      const angle = startAngle + tier * 1.9 + (i / boughs) * TAU + between(-0.3, 0.3),
        dx = Math.cos(angle),
        dz = Math.sin(angle),
        sunSide = dx * SUNH[0] + dz * SUNH[2],
        gain = build.tone * between(0.95, 1.2) * (1 + 0.45 * clamp(sunSide, 0, 1)),
        colour = lit(leaf, [dx * 0.75, 0.5, dz * 0.75], tierSun, tierY, gain);
      if (build.tuft) {
        /* a tuft on the skin of the crown: a flat brush lifted off outward and up, so that it ends in needles; the
           sun on those that face it, snow on its top */
        const tuftRadius = r * between(0.42, 0.56),
          tuft = (rootAt, tipAt, rise, width, tone) =>
            stroke(
              1, [x + dx * r * rootAt, tierY - tuftRadius * 0.7, z + dz * r * rootAt],
              [x + dx * r * tipAt * 0.9, tierY - tuftRadius * 0.3, z + dz * r * tipAt * 0.9],
              [x + dx * r * tipAt, tierY + tuftRadius * rise, z + dz * r * tipAt], tuftRadius * width, tone,
              vary(times(tone, 0.82), 0.16), 0, between(0.75, 0.95), 0.25
            );
        tuft(0.35, 1.02, 0.8, 1.15, colour);
        if (sunSide > 0.2)
          tuft(0.7, 1.08, 1, 0.6, lit(lighter(leaf), [dx * 0.5, 0.85, dz * 0.5], tierSun, tierY, between(1, 1.12)));
        if (W.snow && (i + tier) % 3) {
          /* along the tuft and a little before it, or the one would cut the other along a line */
          const snow = lit(SNOW_COLOUR, [dx * 0.4, 0.9, dz * 0.4], tierSun, tierY),
            snowAt = (out, up) => [x + dx * r * out, tierY + tuftRadius * up, z + dz * r * out];
          stroke(
            1, snowAt(0.98, -0.35), snowAt(1.14, 0.1), snowAt(1.09, 0.95), tuftRadius * 0.34, snow, times(snow, 1.1), 2,
            0.9
          );
        }
        continue;
      }
      /* a bough: from the leader out, through where it hangs lowest, to its tip, where the brush runs out in needles;
         none at quite the height or of the length of the next */
      const rootY = tierY + step * between(-0.4, 0.4),
        axisX = lerp(x, top[0], t),
        axisZ = lerp(z, top[2], t),
        long = r * between(0.86, 1.14) + crownRadius * 0.08 * t,
        start = [axisX + dx * r * 0.05, rootY + r * (0.2 + lift * 0.3), axisZ + dz * r * 0.05],
        middle = [
          axisX + dx * long * 0.6, rootY + r * (0.14 - build.sag * hang + lift * 0.8), axisZ + dz * long * 0.6
        ],
        end = [axisX + dx * long, rootY + r * (lift * 1.5 - build.tip * hang), axisZ + dz * long],
        boughWidth = Math.max(r * build.bough, step * build.plate);
      const boughAt = u => {
        const v = 1 - u;
        return [
          start[0] * v * v + middle[0] * 2 * u * v + end[0] * u * u,
          start[1] * v * v + middle[1] * 2 * u * v + end[1] * u * u,
          start[2] * v * v + middle[2] * 2 * u * v + end[2] * u * u
        ];
      };
      stroke(
        (build.airy && i % 2) || (tier < build.low && i < 3) ? 0.5 : 1, start, middle, end, boughWidth,
        times(colour, 1.12), vary(times(colour, 0.86), 0.16), leafage(0, boughWidth, build.fan ? 0.3 : NEEDLES),
        between(0.7, 0.9), build.airy ? 0.5 : 0.25
      );
      /* snow along the top of a bough, or the sun, on one that faces it */
      const snowy = W.snow && (i + tier) % 3;
      if (snowy || (sunSide > 0.25 && t < 0.7 && !build.airy && !build.skirt)) {
        const topColour = lit(
            snowy ? SNOW_COLOUR : lighter(leaf), [dx * 0.5, 0.85, dz * 0.5], tierSun, tierY,
            between(1, 1.12) * (snowy ? 1 : 1.3)
          ),
          topWidth = boughWidth * (snowy ? 0.62 : 0.5);
        stroke(
          1, raise(boughAt(0.25), r * 0.07), raise(boughAt(0.6), r * 0.1), raise(boughAt(0.96), r * 0.05), topWidth,
          topColour, times(topColour, 1.1), leafage(0, topWidth, NEEDLES), 0.85, 0.3
        );
      }
      /* a larch's twigs hang in thin curtains under its boughs */
      if (build.curtain && i === tier % boughs) {
        const curtainColour = lit(leaf, [dx * 0.6, 0.35, dz * 0.6], tierSun, tierY, between(0.9, 1.1)),
          point = boughAt(between(0.45, 0.8)),
          length = r * between(0.4, 0.65),
          curtainWidth = r * 0.6 + crownRadius * 0.14;
        stroke(
          1, raise(point, length * 0.15), raise(point, -length * 0.4), raise(point, -length), curtainWidth,
          curtainColour, times(curtainColour, 1.2), leafage(0, curtainWidth, NEEDLES * 1.4), 0.95, 0.5
        );
      }
    }
  }
  if (build.nest && height > def.h[1] * 0.75) return;
  /* the leader: a slim spike (a dome has none: its top is tufts); a hinoki's nods */
  const colour = lit(leaf, [SUNH[0] * 0.5, 0.7, SUNH[2] * 0.5], sunlight, y + height),
    nodAngle = R() * TAU,
    tip = build.nod
      ? [top[0] + Math.cos(nodAngle) * height * 0.045, y + height * 0.985, top[2] + Math.sin(nodAngle) * height * 0.045]
      : [top[0], y + height * 1.03, top[2]];
  if (build.dome) {
    const tipRadius = crownRadius * 0.36;
    stroke(
      0, [top[0], y + height * 0.9, top[2]], [top[0], y + height * 0.96, top[2]], [top[0], y + height * 1.03, top[2]],
      tipRadius * 1.3, colour, times(colour, 0.85), 0, 0.85
    );
  } else
    stroke(
      0, [x, y + height * (build.skirt ? 0.88 : 0.76), z],
      [top[0], y + height * (build.skirt ? 0.95 : 0.9), top[2]], tip,
      crownRadius * (build.nod ? 0.26 : 0.13),
      colour, times(colour, 1.2), 1, 0.4
    );
}

/* AN UMBRELLA THORN: stems that fork into crooked limbs, and over them one flat crown, or a few level layers */
function umbrella(x, y, z, height, plant, sunlight, density, build) {
  const def = plant.def,
    leaf = oneOf(plant.leaf),
    crownRadius = height * def.w * build.cw * between(0.85, 1.1),
    leanAngle = R() * TAU,
    leanLength = between(0.05, 0.18) * height,
    centreX = x + Math.cos(leanAngle) * leanLength,
    centreZ = z + Math.sin(leanAngle) * leanLength,
    trunkWidth = height * 0.045 + 0.14;
  const fork = [
    x + Math.cos(leanAngle) * leanLength * 0.4, y + height * build.clear * between(0.85, 1.15),
    z + Math.sin(leanAngle) * leanLength * 0.4
  ];
  wood(
    0,
    [x, y - 0.3, z],
    [
      x + Math.cos(leanAngle) * leanLength * 0.1 + between(-0.15, 0.15), y + height * build.clear * 0.5,
      z + Math.sin(leanAngle) * leanLength * 0.1 + between(-0.15, 0.15)
    ],
    fork,
    trunkWidth,
    def.trunk,
    sunlight,
    null,
    0
  );
  /* the layers: the widest on top, the others lower and to the side */
  const layers = [];
  for (let i = 0; i < build.tiers; i++) {
    const angle = R() * TAU,
      offset = i ? crownRadius * between(0.3, 0.55) : 0;
    layers.push({
      c: [
        centreX + Math.cos(angle) * offset, y + height * (i ? between(0.62, 0.8) : 0.93),
        centreZ + Math.sin(angle) * offset
      ],
      r: crownRadius * (i ? between(0.42, 0.6) : 1)
    });
  }
  /* a layer is a few flat masses side by side, one in its middle and the rest round it, its edge broken where they end
   */
  const masses = [];
  for (const layer of layers) {
    const count = layer === layers[0] ? build.rim : Math.max(3, Math.round(build.rim * 0.5)),
      layerAngle = R() * TAU;
    for (let i = 0; i < count; i++) {
      const angle = layerAngle + i * 2.4,
        offset = i ? layer.r * between(0.4, 0.7) : 0;
      masses.push({
        c: [
          layer.c[0] + Math.cos(angle) * offset, layer.c[1] + layer.r * build.thick * (i ? between(-0.3, 0.05) : 0.1),
          layer.c[2] + Math.sin(angle) * offset
        ],
        rc: layer.r * (i ? between(0.42, 0.54) : 0.55),
        ry: layer.r * build.thick * between(0.8, 1.05),
        ne: norm([Math.cos(angle) * (offset / layer.r) * 0.7, 0.75, Math.sin(angle) * (offset / layer.r) * 0.7]),
        layer
      });
    }
  }
  /* the limbs, each into a mass of its own: most to the crown on top, one to each of the layers under it. Crooked: a
     limb climbs to a knee, then goes on out; from the knee a thinner bough goes to the nearest mass that has no limb.
     Each starts a little way back in what it grows from, where the brush has not yet run dry */
  const crown = masses.filter(mass => mass.layer === layers[0]),
    lower = layers.slice(1).map(layer => masses.find(mass => mass.layer === layer)),
    into = mass => raise(mass.c, -mass.ry * 0.15),
    spare = crown.slice(1 + build.limbs),
    apart = (a, b) => Math.hypot(a.c[0] - b.c[0], a.c[2] - b.c[2]);
  for (let i = 0; i < build.limbs + lower.length; i++) {
    const mass = i < build.limbs ? crown[1 + i] : lower[i - build.limbs],
      end = into(mass),
      knee = [
        lerp(fork[0], end[0], 0.45) + between(-0.3, 0.3), lerp(fork[1], end[1], 0.55),
        lerp(fork[2], end[2], 0.45) + between(-0.3, 0.3)
      ];
    wood(
      HOLDS, toward(fork, [x, y, z], 0.1), toward(fork, knee, 0.5), knee, trunkWidth * 0.55, def.trunk, sunlight,
      null, 0
    );
    const joint = toward(knee, fork, 0.2);
    const branch = (rank, to, width) =>
      wood(
        rank, joint, [(knee[0] + to[0]) / 2, lerp(knee[1], to[1], 0.6), (knee[2] + to[2]) / 2], to, trunkWidth * width,
        def.trunk, sunlight
      );
    branch(HOLDS, end, 0.42);
    if (i < build.limbs && spare.length)
      branch(1, into(spare.reduce((best, other) => (apart(other, mass) < apart(best, mass) ? other : best))), 0.26);
  }
  const layerSun = sunlight * (1 - 0.25 * density);
  if (!leaf) {
    for (const layer of layers) twigs(1, raise(layer.c, -layer.r * build.thick), layer.r * 0.6, def.trunk, sunlight, 6);
    return;
  }
  const crownLeaf = vary(leaf, 0.14);
  leafSpray = 0.2;
  for (const mass of masses)
    lump(
      mass.c, mass.rc, mass.ry, mass.ne, vary(crownLeaf, 0.08), layerSun, {core: 1, dabs: 3, lights: 1, droop: 0},
      null, false
    );
  /* the weavers' house, on a limb under the crown: an old tree has it, on some two in five */
  if (build.nests && height > 5.5 && R() < build.nests) {
    const limb = crown[1 + Math.floor(R() * build.limbs)];
    leafSpray = 0;
    /* it hangs clear of the leaf, between the fork and the lowest layer, out along the limb */
    const under = toward(fork, into(limb), 0.5),
      off = Math.hypot(under[0] - fork[0], under[2] - fork[2]) || 1,
      out = (height * between(0.15, 0.2)) / off,
      hung = [fork[0] + (under[0] - fork[0]) * out, fork[1] + height * between(0.11, 0.16),
        fork[2] + (under[2] - fork[2]) * out];
    nest(R, hung, height * between(0.27, 0.38), sunlight);
  }
}

/* A BAOBAB: a bottle of a trunk, short thick limbs that spread from its top like roots, leaves only in the wet season
 */
function baobab(x, y, z, height, plant, sunlight) {
  const def = plant.def,
    leaf = oneOf(plant.leaf),
    width = height * between(0.3, 0.38),
    trunkHeight = height * between(0.52, 0.6);
  const dark = lit(def.trunk, [-SUNH[0], 0.15, -SUNH[2]], sunlight, y + trunkHeight * 0.5),
    bright = lit(def.trunk, [SUNH[0] * 0.8, 0.3, SUNH[2] * 0.8], sunlight, y + trunkHeight * 0.5, 1.02);
  /* the body: one pointed stroke whose lower end lies in the ground, so that what shows swells above the foot and
     narrows to the neck. Round it six broad folds of the bark from the foot to the neck, each as light as the way it
     looks: as one dark mark with one light one on it, the trunk was two boards */
  const half = mix3(dark, bright, 0.4);
  stroke(
    0, [x, y - trunkHeight * 0.35, z], [x, y + trunkHeight * 0.35, z], [x, y + trunkHeight * 1.05, z], width,
    vary(half, 0.08), vary(times(half, 1.1), 0.12), 2, 0.2
  );
  const turn = R() * TAU;
  for (let i = 0; i < 6; i++) {
    const angle = turn + (i * TAU) / 6 + between(-0.12, 0.12),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      fold = lit(times(def.trunk, between(0.9, 1.08)), norm([dx, 0.25, dz]), sunlight, y + trunkHeight * 0.5, 1.02),
      /* the ground throws light back into the shade */
      colour = mix3(fold, bright, 0.16),
      on = (share, out) => [x + dx * width * out, y + trunkHeight * share, z + dz * width * out];
    stroke(
      i % 2 ? 0.6 : 0.8, on(-0.3, 0.26), on(0.32, 0.29), on(0.97, 0.1), width * 0.42, colour, vary(times(colour, 1.06), 0.1),
      2, 0.4
    );
    /* and what the bark has near by: a furrow beside it, and a worn patch */
    const furrow = times(colour, between(0.66, 0.78)),
      beside = angle + between(0.35, 0.7),
      line = (share, out) => [
        x + Math.cos(beside) * width * out, y + trunkHeight * share, z + Math.sin(beside) * width * out
      ],
      low = between(0, 0.25);
    stroke(2, line(low, 0.36), line(low + 0.2, 0.37), line(low + between(0.3, 0.42), 0.18), width * 0.055, furrow, colour, 1, 0.5);
    const high = between(0.12, 0.6);
    stroke(
      2, on(high, 0.36 - high * 0.12), on(high + 0.07, 0.36 - high * 0.14), on(high + 0.15, 0.33 - high * 0.16), width * between(0.1, 0.18), times(colour, between(0.84, 1.18)),
      colour, 0, 0.6
    );
  }
  const limbCount = 6 + Math.floor(R() * 3),
    startAngle = R() * TAU;
  for (let i = 0; i < limbCount; i++) {
    const angle = startAngle + (i / limbCount) * TAU + between(-0.3, 0.3),
      length = height * between(0.22, 0.36),
      climb = between(0.45, 1),
      start = [x + Math.cos(angle) * width * 0.12, y + trunkHeight * 0.9, z + Math.sin(angle) * width * 0.12],
      end = [
        start[0] + Math.cos(angle) * length * (1 - climb * 0.5), start[1] + length * climb,
        start[2] + Math.sin(angle) * length * (1 - climb * 0.5)
      ];
    const middle = [
      (start[0] + end[0]) / 2 + Math.cos(angle) * length * 0.15, (start[1] + end[1]) / 2 - length * 0.05,
      (start[2] + end[2]) / 2 + Math.sin(angle) * length * 0.15
    ],
      colour = lit(def.trunk, [Math.cos(angle) * 0.5, 0.5, Math.sin(angle) * 0.5], sunlight, end[1]);
    stroke(HOLDS, start, middle, end, width * 0.16, colour, times(colour, 1.25), 1, 0.4);
    /* each limb parts into a few short thick branches */
    for (let k = 0; k < 2; k++) {
      const angle2 = angle + between(-0.8, 0.8),
        end2 = [
          end[0] + Math.cos(angle2) * length * 0.32, end[1] + length * between(0.08, 0.35),
          end[2] + Math.sin(angle2) * length * 0.32
        ];
      stroke(
        leaf ? 2.5 : 1, end, [(end[0] + end2[0]) / 2, (end[1] + end2[1]) / 2 + length * 0.05, (end[2] + end2[2]) / 2],
        end2, width * 0.05, colour, times(colour, 1.2), 1, 0.5
      );
    }
    if (leaf) {
      const facing = norm([Math.cos(angle), 0.6, Math.sin(angle)]);
      lump(
        raise(end, length * 0.12), length * 0.42, length * 0.3, facing, leaf, sunlight,
        {core: 1, dabs: 3, lights: 1, droop: 0}, null, false
      );
    }
  }
}

/* THE BAOBABS OF MADAGASCAR. Grandidier's (pillar, in nature.js: how wide it is, as a share of its height) is a smooth
   column, swollen a little under its middle and narrower toward its top, no two of them alike. There the bark runs out
   in soft folds into thick boughs that leave it nearly level, in a lower and an upper layer, and end in fingers that
   turn up: a wide flat crown, half as wide as the trunk is high.
   The fony (bottle) is a flask with red bark: it swells from the foot, and
   draws in to a narrow neck under a loose crown. Both are bare in the dry season, but for a few that still have some
   yellowed leaf (lateLeaf). In the order of their strokes the column and its two sides come first: that is the tree,
   however small it stands */
function pillar(x, y, z, height, plant, sunlight, build) {
  const def = plant.def,
    column = build.kind === 'pillar',
    late = !plant.leaf && def.lateLeaf && R() < 0.3,
    leaf = late ? def.lateLeaf : oneOf(plant.leaf),
    slim = column ? between(0.8, 1.36) : between(0.86, 1.2),
    swell = between(0.04, 0.2),
    width = height * (def.pillar || def.bottle) * slim,
    trunkHeight = height * (column ? between(0.78, 0.84) : between(0.62, 0.72)),
    leanAngle = R() * TAU,
    lean = height * between(0, column ? 0.022 : 0.05),
    at = share => [
      x + Math.cos(leanAngle) * lean * share * share, y + trunkHeight * share,
        z + Math.sin(leanAngle) * lean * share * share
    ],
    /* how wide it is there, as a share of its width: the column swells a little under its middle and draws in
       toward the top; the flask has its neck */
    girth = share =>
      column
        ? 0.97 + swell * Math.exp(-(((share - 0.34) / 0.24) ** 2)) - 0.3 * smooth(0.4, 1, share)
        : lerp(0.3, 1, Math.pow(clamp(1 - Math.abs(share - 0.36) / 0.78, 0, 1), 0.72)),
    aside = amount => [SUNH[0] * width * amount, 0, SUNH[2] * width * amount],
    middleY = y + trunkHeight * 0.5,
    tone = between(0.92, 1.08),
    bark = times(def.trunk, tone),
    fair = times(def.trunk2, tone);
  /* its shaded side is hardly darker than what lies between: the red ground throws light back at it */
  const shaded = mix3(
      lit(bark, [-SUNH[0], 0.12, -SUNH[2]], sunlight, middleY, 1), lit(fair, [0, 1, 0], sunlight, middleY, 0.9), 0.28
    ),
    sky = mix3(shaded, lit(bark, [0, 0.5, 0], sunlight * 0.8, middleY, 1), 0.3),
    sunny = lit(fair, norm([SUNH[0] * 0.8, 0.3, SUNH[2] * 0.8]), sunlight, middleY, 1),
    bright = lit(fair, norm([SUNH[0], 0.3, SUNH[2]]), sunlight, middleY, 1.13);
  /* the trunk: flat marks end over end, each a little narrower than the one under it, and on them the side that is in
     shade and the side the sun is on. A round mark (2) for the flask, whose sides are curves */
  if (column) {
    /* its core, in short ones: a long mark near the eye runs dry before the lens (LENS in brush.js), and
       the tree would come apart */
    const cuts = [-0.05, 0.14, 0.31, 0.48, 0.65, 0.82, 1.01];
    for (let i = 0; i < 6; i++) {
      const from = cuts[i],
        to = cuts[i + 1] + (i < 5 ? 0.055 : 0),
        wide = width * girth((Math.max(0, from) + to) / 2) * 0.82;
      stroke(0.5, at(from), at((from + to) / 2), at(to), wide, vary(sky, 0.03), vary(sky, 0.04), 0, 0.12);
    }
    /* round these its sides, each a mark that bends with the outline of the trunk, in two lengths:
       this a far tree keeps */
    for (let i = 0; i < 5; i++) {
      const angle = leanAngle + (i * TAU) / 5,
        toSun = Math.cos(angle) * SUNH[0] + Math.sin(angle) * SUNH[2],
        colour = toSun > 0.12 ? sunny : toSun < -0.25 ? shaded : mix3(shaded, sunny, 0.5);
      for (const [from, to] of [[-0.05, 0.58], [0.44, 1]]) {
        const middle = (from + to) / 2,
          wide = width * girth(middle) * 0.52,
          out = share => {
            const radius = width * girth(share) * 0.5 - wide / 2;
            return add(at(share), [Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
          };
        stroke(0, out(from), out(middle), out(to), wide, vary(colour, 0.04), vary(times(colour, 1.04), 0.04), 0, 0.15);
      }
    }
    /* its top is round, between the roots of the boughs */
    for (const [out, colour] of [[-0.14, shaded], [0.14, sunny]])
      stroke(0, add(at(0.88), aside(out)), add(at(0.97), aside(out)), add(at(1.05), aside(out * 0.6)), width * 0.5,
        colour, times(colour, 1.05), 2, 0.2);
    /* and the light on it */
    for (const [from, to] of [[-0.05, 0.38], [0.27, 0.71], [0.6, 0.97]]) {
      const wide = width * girth((from + to) / 2),
        side = between(-0.06, 0.06),
        offset = [(SUNH[0] * 0.34 - SUNH[2] * side) * wide, 0, (SUNH[2] * 0.34 + SUNH[0] * side) * wide];
      stroke(1, add(at(from), offset), add(at((from + to) / 2), offset), add(at(to), offset), wide * 0.26, bright,
        times(bright, 0.96), 0, 0.55);
    }
  } else {
    const round = (rank, offset, breadth, c1, c2, dry, low = -0.42, high = 1.12, side = 0) => {
      const beside = [-SUNH[2] * width * side, 0, SUNH[0] * width * side],
        out = add(aside(offset), beside);
      stroke(rank, add(at(low), out), add(at((low + high) / 2), out), add(at(high), times(out, 0.4)), width * breadth,
        c1, c2, 2, dry);
    };
    round(0, 0, 1.12, vary(sky, 0.05), vary(sky, 0.06), 0.15);
    stroke(0, at(0.5), at(0.78), at(1.06), width * 0.44, sky, times(sky, 1.05), 1, 0.2);
    for (const side of [-0.2, 0.2]) {
      round(0.5, -0.16, 0.66, shaded, times(shaded, 1.08), 0.35, -0.38, 1.04, side);
      round(0.5, 0.16, 0.66, sunny, vary(sunny, 0.06), 0.3, -0.38, 1.04, side);
    }
    round(1, 0.28, 0.32, bright, times(bright, 0.95), 0.5, -0.3, 0.98);
  }
  /* what the bark has near by: worn patches, warmer and greyer, and the shallow rings that run part of the way round */
  const mark = (share, angle, turn, tall, thick, scale, warm) => {
    const radius = width * girth(share) * 0.37,
      point = (a, rise) => {
        const middle = at(share + rise / trunkHeight);
        return [middle[0] + Math.cos(a) * radius, middle[1], middle[2] + Math.sin(a) * radius];
      },
      facing = Math.cos(angle) * SUNH[0] + Math.sin(angle) * SUNH[2],
      /* of the colour of the side it is on, so that none stands out over the edge as a light patch */
      own = times(mix3(sky, sunny, clamp(facing * 1.5 + 0.1, 0, 1)), scale * 1.12),
      colour = handOn([own[0] * warm, own[1], own[2] / warm], own);
    stroke(
      facing > -0.3 ? 2 : 3, point(angle - turn, -tall), point(angle, tall * 0.2), point(angle + turn, tall), thick,
        colour,
      vary(colour, 0.08), 2, 0.55
    );
  };
  for (let i = 0; i < (column ? 9 : 5); i++)
    mark(between(0.06, 0.9), R() * TAU, between(-0.12, 0.12), trunkHeight * between(0.05, 0.13), width * between(0.13,
      0.26),
      between(0.66, 0.98), between(0.94, 1.12));
  for (let i = 0; i < (column ? 8 : 4); i++)
    mark(between(0.04, 0.95), R() * TAU, between(0.35, 0.8), width * between(-0.02, 0.02), width * between(0.035, 0.07),
      between(0.5, 0.64), 1.05);
  /* the foot runs out into the ground */
  for (let i = 0; i < 5; i++) {
    const angle = leanAngle + (i * TAU) / 5 + between(-0.3, 0.3),
      dx = Math.cos(angle) * width,
      dz = Math.sin(angle) * width,
      colour = lit(bark, norm([dx, width * 0.4, dz]), sunlight, y, 0.94);
    stroke(1, [x + dx * 0.3, y + width * 0.42, z + dz * 0.3], [x + dx * 0.46, y + width * 0.1, z + dz * 0.46],
      [x + dx * 0.78, y - width * 0.12, z + dz * 0.78], width * 0.3, colour, times(colour, 0.95), 1, 0.3);
  }
  /* the crown: boughs that leave the top on all sides, thick at once and soon done, first out and then up, so that
     their ends lie on one level */
  const boughs = column ? 10 + Math.floor(R() * 4) : 6 + Math.floor(R() * 2),
    head = height - trunkHeight,
    reach = height * def.w * 0.5,
    turn = R() * TAU;
  for (let i = 0; i < boughs; i++) {
    const angle = turn + i * 2.4 + between(-0.25, 0.25),
      upper = i % 3 === 2,
      out = reach * (upper ? between(0.32, 0.56) : column ? between(0.66, 0.98) : between(0.62, 0.9)),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      start = add(at(column ? between(0.93, 1) : between(0.92, 1.02)), [dx * width * girth(1) * 0.22, 0,
        dz * width * girth(1) * 0.22]),
      end = [start[0] + dx * out, y + trunkHeight + head * (column ? (upper ? between(0.5, 0.74) : between(0.2, 0.46)) :
        between(0.42, 0.72)), start[2] + dz * out],
      middle = [
        lerp(start[0], end[0], 0.56), lerp(start[1], end[1], column ? 0.6 : 0.44), lerp(start[2], end[2], 0.56)
      ],
      turned = dx * SUNH[0] + dz * SUNH[2],
      colour = lit(turned > 0 ? fair : bark, norm([dx * 0.7, 0.45, dz * 0.7]), sunlight, end[1], 0.95),
      thick = width * (column ? 0.32 : 0.2) * between(0.8, 1.15);
    /* the fold: the bark of the trunk runs up and out into the bough */
    if (column && !upper) {
      const fold = (share, far) => add(at(share), [dx * width * far, 0, dz * width * far]);
      stroke(HOLDS, fold(between(0.8, 0.87), 0.2), fold(0.96, 0.32), fold(1.03, 0.82), width * between(0.34, 0.44),
        colour, times(colour, 1.06), 2, 0.2);
    }
    stroke(HOLDS, start, middle, end, thick, colour, times(colour, 1.08), 1, 0.3);
    /* each parts in three, held out flat, and those in twigs */
    for (let k = 0; k < 3; k++) {
      const way = angle + (k - 1) * between(0.55, 0.95),
        length = reach * (column ? between(0.2, 0.34) : between(0.24, 0.42)),
        from = toward(middle, end, k === 1 ? 0.92 : between(0.45, 0.8)),
        tip = [
          from[0] + Math.cos(way) * length, 
          Math.min(from[1] + length * (column ? between(0.45, 0.95) : between(0.3, 0.75)),
            y + height * between(0.97, 1.02)),
          from[2] + Math.sin(way) * length
        ],
        bend = [lerp(from[0], tip[0], 0.55), lerp(from[1], tip[1], 0.3), lerp(from[2], tip[2], 0.55)],
        branch = lit(bark, norm([Math.cos(way) * 0.6, 0.5, Math.sin(way) * 0.6]), sunlight, tip[1], between(0.9, 1.1));
      stroke(leaf && !late ? 2 : 1, from, bend, tip, thick * (column ? 0.46 : 0.36), branch,
        times(branch, 1.12), 1, 0.4);
      if (!leaf || late)
        for (let j = 0; j < 3; j++) {
          const side = way + (j - 1) * 0.8 + between(-0.2, 0.2),
            twig = length * between(0.45, 0.75),
            root = toward(bend, tip, between(0.3, 1));
          stroke(2, root, [root[0] + Math.cos(side) * twig * 0.5, root[1] + twig * 0.18,
            root[2] + Math.sin(side) * twig * 0.5],
            [root[0] + Math.cos(side) * twig, root[1] + twig * 0.55, root[2] + Math.sin(side) * twig], thick * 0.12,
              branch,
            times(branch, 1.2), 1, 0.5);
        }
    }
    if (leaf) {
      const size = reach * (late ? between(0.2, 0.28) : column ? between(0.52, 0.66) : between(0.4, 0.52)),
        /* on the column in flat plates, those of the upper layer over those of the lower */
        centre = [end[0] + dx * size * 0.2, column
          ? end[1] + head * between(0.24, 0.36)
          : Math.max(end[1], y + height - size * 0.75) + size * between(-0.05, 0.12),
          end[2] + dz * size * 0.2];
      lump(
        centre, size, size * (late ? 0.4 : column ? 0.44 : 0.5), norm([dx * 0.7, 0.8, dz * 0.7]), leaf, sunlight,
        {core: late ? 0 : 1, dabs: late ? 2 : column ? 6 : 4, lights: late ? 1 : 2, droop: 0}, null, false
      );
    }
  }
}

/* for the eye (main.js, hidden): where the crown of a tree begins, as a share of its height, and how wide its trunk is
   there; null where this file does not paint the kind */
export function crownFoot(def) {
  const build = frame(def);
  if (!build) return null;
  if (build.kind === 'baobab') return [0.55, 0.34];
  if (build.kind === 'pillar') return [0.78, def.pillar];
  if (build.kind === 'bottle') return [0.64, def.bottle];
  if (build.kind === 'umbrella') return [0.62, 0.06];
  if (build.kind === 'quiver') return [0.6, 0.12];
  if (build.kind === 'snag') return [0.35, 0.1];
  if (build.kind === 'buttress') return [0.5, 0.05];
  if (build.kind === 'greatleaf') return [0.05, 0.05];
  if (build.kind === 'cecropia') return [0.62, 0.035];
  if (build.kind === 'padtree') return [0.48, 0.1];
  if (build.kind === 'pine') return [build.clear, 0.04];
  if (build.kind === 'spire') return [build.foot, 0.03];
  return [Math.max(0.04, 1 - build.deep * 1.04), 0.045 * build.tw * (build.stems > 1 ? 1.6 : 1)];
}
/* the same hand lent on to shrubs.js, for the plants that carry no crown on a trunk: the brush and dice of flora.js,
   the plant's foot and height, how far its top sways, whether its leaf is needles, and how large a spray of its leaves
   is (none: its marks are whole) */
export function hand(brush, dice, x, y, z, height, swing, needle = 0, leaf = 0) {
  paintStroke = brush;
  R = dice;
  footX = x;
  footY = y;
  footZ = z;
  treeHeight = height;
  swayAmount = swing;
  needleLeaf = needle;
  leafSpray = leaf;
}
export {stroke, wood, twigs, snowOn, lump, touch, lighter};
/* paint a tree with a crown at (x, y, z), height high, with the brush of flora.js. Gives false where this file does
   not paint that kind */
export function tree(brush, dice, x, y, z, height, plant, sunlight, density) {
  const build = frame(plant.def);
  if (!build) return false;
  paintStroke = brush;
  R = dice;
  footX = x;
  footY = y;
  footZ = z;
  treeHeight = height;
  needleLeaf = 0;
  leafSpray = build.kind === 'pine' || build.kind === 'spire' ? 0 : build.leaf || 0.32;
  swayAmount =
    height *
    (build.kind === 'spire'
      ? 0.01
      : build.kind === 'pine'
        ? 0.01
        : build.kind === 'umbrella'
          ? 0.008
          : ['baobab', 'pillar', 'bottle', 'quiver', 'snag', 'padtree'].includes(build.kind)
            ? 0.004
            : 0.012);
  if (build.kind === 'pine') pine(x, y, z, height, plant, sunlight, density, build);
  else if (build.kind === 'spire') spire(x, y, z, height, plant, sunlight, density, build);
  else if (build.kind === 'umbrella') umbrella(x, y, z, height, plant, sunlight, density, build);
  else if (build.kind === 'baobab') baobab(x, y, z, height, plant, sunlight);
  else if (build.kind === 'pillar' || build.kind === 'bottle') pillar(x, y, z, height, plant, sunlight, build);
  else if (build.kind === 'quiver') quiver(dice, x, y, z, height, plant, sunlight);
  else if (build.kind === 'cecropia') cecropia(dice, x, y, z, height, plant, sunlight);
  else if (build.kind === 'greatleaf') greatleaf(dice, x, y, z, height, plant, sunlight);
  else if (build.kind === 'snag') snag(dice, x, y, z, height, plant, sunlight);
  else if (build.kind === 'buttress') baldcypress(dice, x, y, z, height, plant, sunlight);
  else if (build.kind === 'padtree') padtree(dice, x, y, z, height, plant, sunlight);
  else broad(x, y, z, height, plant, sunlight, density, build);
  if (plant.def.swollen) swollen(dice, x, y, z, height, plant.def, sunlight);
  if (plant.def.moss && build.kind !== 'buttress') mossOn(dice, x, y, z, height, plant.def, sunlight, build);
  return true;
}
