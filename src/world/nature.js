// The catalogue: parts of the Earth, and the plants and animals that really live there. A world draws one part, a
// season and
// some of its kinds (world.js); paint.js has a way to paint each form. Colours are pigments as they are without light.
//
// A plant: name, latin, form (how it is painted: trees.js, shrubs.js, herbs.js, seabed.js), h (height, from and to), w
// (crown, as a share of the
// height), leaf by season (all: every season; 0: bare; a list of colours: each tree takes one), bloom by season, trunk,
//   e (how high above the water it stands, from and to), solo (stands alone in the open), small (a shrub).
//   How high up a mountain it stands is said by the region (belts).
//   What stands on the sea floor is in the same list: corals and sponges (dome, fan, wands, umbrella), kelp.
// A low plant: kind (grass, reed, flower, cushion, plume; fungus, which is none but stands among them), col, h,
//   when (seasons), where (meadow, field, shore, wood),
//   shift (what is otherwise in a season or a region: growsAs), fl (what it bears, where that is not what its genus has).
// An animal: form (quad, flock, soar, wader, swim, whale, dolphin; under water school, glide, jelly), hab (where its
// group lives:
// meadow, wood, crag, shore, shallows, water, channel, sea), n (how many in a group), groups (how many groups), needs
// (a bird of the
//   air that keeps to the water: which water), and what its form needs.
// A part of the Earth: its seasons and looks (a season's away: the kinds of its list that are not there then: birds
// that have flown,
// animals asleep for the winter, whales in other seas; a kind's when does the same for every part it lives in), the
// shapes its worlds can have (layouts, with a title for each), how many kinds a world
// takes (treeN, shrubN, flowerN, faunaN), and under (for the sea: how deep the water is over the floor, how fast the
// light goes out).

import {
  rgb, tree, shrub, evergreen, deciduous, flower, cushion, fungus, grass, quad, flock, soarer, wader, swimmer, fish, glider, jelly
} from './kinds.js';
import {setHabits} from './hours.js';
import * as caribbean from './caribbean.js';
import * as midsea from './midsea.js';
import * as cortez from './cortez.js';
import * as kelpcoast from './kelpcoast.js';
import * as antarctic from './antarctic.js';
import * as shore from './shore.js';
import * as plenty from './plenty.js';
import {LANDS} from './newlands.js';

export const FLORA = {
  /* conifers */
  spruce: {
    name: 'Norway spruce', latin: 'Picea abies', form: 'spire', h: [11, 18], w: 0.2, leaf: {all: rgb(0.03, 0.068, 0.045)},
    trunk: rgb(0.16, 0.11, 0.08), tiers: 8
  },
  sugi: {
    name: 'Japanese cedar', latin: 'Cryptomeria japonica', form: 'spire', h: [14, 22], w: 0.16, leaf: {all: rgb(0.04, 0.085, 0.04)},
    trunk: rgb(0.26, 0.13, 0.08), tiers: 9, cover: 1.1
  },
  bluespruce: {
    name: 'White spruce', latin: 'Picea glauca', form: 'spire', h: [11, 18], w: 0.19, leaf: {all: rgb(0.05, 0.09, 0.085)},
    trunk: rgb(0.2, 0.15, 0.12), tiers: 8
  },
  larch: {
    name: 'Siberian larch', latin: 'Larix sibirica', form: 'spire', h: [10, 16], w: 0.2,
    leaf: {spring: rgb(0.2, 0.36, 0.1), summer: rgb(0.11, 0.22, 0.07), autumn: rgb(0.78, 0.5, 0.07), winter: 0}, trunk: rgb(0.2, 0.14, 0.1),
    tiers: 7, airy: 1
  },
  cypress: {
    name: 'Italian cypress', latin: 'Cupressus sempervirens', form: 'column', h: [9, 16], w: 0.085, leaf: {all: rgb(0.028, 0.06, 0.035)},
    trunk: rgb(0.2, 0.15, 0.11), stray: 1.2
  },
  scotspine: {
    name: 'Scots pine', latin: 'Pinus sylvestris', form: 'pine', h: [10, 16], w: 0.3, leaf: {all: rgb(0.045, 0.085, 0.06)},
    trunk: rgb(0.17, 0.1, 0.07), trunk2: rgb(0.5, 0.23, 0.09)
  },
  ponderosa: {
    name: 'Ponderosa pine', latin: 'Pinus ponderosa', form: 'pine', h: [12, 19], w: 0.24, leaf: {all: rgb(0.05, 0.095, 0.05)},
    trunk: rgb(0.3, 0.16, 0.08), trunk2: rgb(0.52, 0.3, 0.13)
  },
  stonepine: {
    name: 'Stone pine', latin: 'Pinus pinea', form: 'pine', h: [9, 14], w: 0.5, leaf: {all: rgb(0.045, 0.1, 0.045)},
    trunk: rgb(0.24, 0.15, 0.1), trunk2: rgb(0.42, 0.24, 0.13), stray: 1
  },
  blackpine: {
    name: 'Japanese black pine', latin: 'Pinus thunbergii', form: 'pine', h: [6, 11], w: 0.42, leaf: {all: rgb(0.035, 0.075, 0.045)},
    trunk: rgb(0.1, 0.08, 0.07), trunk2: rgb(0.16, 0.12, 0.1), e: [0.7, 7], stray: 1
  },
  /* broadleaf trees */
  oak: {
    name: 'English oak',
    latin: 'Quercus robur',
    form: 'round',
    h: [9, 14],
    w: 0.52,
    leaf: {
      spring: rgb(0.3, 0.42, 0.09), summer: rgb(0.085, 0.19, 0.045), autumn: [rgb(0.5, 0.3, 0.06), rgb(0.4, 0.3, 0.08)],
      winter: 0
    },
    trunk: rgb(0.13, 0.1, 0.08),
    stray: 1
  },
  beech: {
    name: 'European beech',
    latin: 'Fagus sylvatica',
    form: 'round',
    h: [12, 18],
    w: 0.4,
    leaf: {
      spring: rgb(0.36, 0.52, 0.1), summer: rgb(0.09, 0.21, 0.05),
      autumn: [rgb(0.68, 0.3, 0.05), rgb(0.72, 0.42, 0.06)], winter: 0
    },
    trunk: rgb(0.3, 0.29, 0.27)
  },
  birch: {
    name: 'Silver birch',
    latin: 'Betula pendula',
    form: 'birch',
    h: [8, 13],
    w: 0.24,
    leaf: {
      spring: rgb(0.34, 0.5, 0.1), summer: rgb(0.15, 0.3, 0.07), autumn: [rgb(0.82, 0.56, 0.06), rgb(0.86, 0.66, 0.1)],
      winter: 0
    },
    trunk: rgb(0.82, 0.8, 0.74),
    trunk2: rgb(0.07, 0.06, 0.06),
    stray: 1
  },
  aspen: {
    name: 'Quaking aspen',
    latin: 'Populus tremuloides',
    form: 'birch',
    h: [9, 15],
    w: 0.2,
    leaf: {
      spring: rgb(0.32, 0.5, 0.1), summer: rgb(0.17, 0.33, 0.08), autumn: [rgb(0.9, 0.62, 0.05), rgb(0.88, 0.5, 0.05)],
      winter: 0
    },
    trunk: rgb(0.74, 0.74, 0.66),
    trunk2: rgb(0.1, 0.09, 0.08),
    cover: 1.2
  },
  cottonwood: {
    name: 'Plains cottonwood', latin: 'Populus deltoides', form: 'round', h: [11, 17], w: 0.45,
    leaf: {spring: rgb(0.3, 0.46, 0.1), summer: rgb(0.13, 0.27, 0.06), autumn: rgb(0.85, 0.6, 0.07), winter: 0},
    trunk: rgb(0.3, 0.27, 0.23), e: [0.6, 5], stray: 1.5
  },
  rowan: {
    name: 'Rowan',
    latin: 'Sorbus aucuparia',
    form: 'round',
    h: [4.5, 7],
    w: 0.42,
    leaf: {
      spring: rgb(0.3, 0.44, 0.1), summer: rgb(0.12, 0.25, 0.06), autumn: [rgb(0.68, 0.16, 0.04), rgb(0.75, 0.3, 0.05)],
      winter: 0
    },
    bloom: {spring: rgb(0.9, 0.88, 0.78)},
    trunk: rgb(0.2, 0.17, 0.15),
    stray: 1.5
  },
  hawthorn: {
    name: 'Hawthorn', latin: 'Crataegus monogyna', form: 'round', h: [4, 6.5], w: 0.5,
    leaf: {spring: rgb(0.26, 0.4, 0.1), summer: rgb(0.1, 0.22, 0.05), autumn: rgb(0.5, 0.26, 0.06), winter: 0},
    bloom: {spring: rgb(0.95, 0.93, 0.86)}, trunk: rgb(0.16, 0.12, 0.1), solo: 1.4
  },
  cherry: {
    name: 'Japanese hill cherry', latin: 'Prunus jamasakura', form: 'round', h: [8, 13], w: 0.54,
    leaf: {
      spring: [rgb(0.95, 0.78, 0.8), rgb(0.94, 0.72, 0.74)], summer: rgb(0.11, 0.25, 0.06),
      autumn: [rgb(0.75, 0.3, 0.05), rgb(0.7, 0.2, 0.05)], winter: 0
    },
    bloom: {spring: rgb(1, 0.88, 0.89)}, trunk: rgb(0.12, 0.08, 0.075), stray: 1.5, cover: 1.1
  },
  maple: {
    name: 'Japanese maple',
    latin: 'Acer palmatum',
    form: 'round',
    h: [5, 8.5],
    w: 0.58,
    leaf: {
      spring: rgb(0.36, 0.48, 0.1), summer: rgb(0.12, 0.27, 0.06),
      autumn: [rgb(0.72, 0.08, 0.03), rgb(0.8, 0.22, 0.03), rgb(0.6, 0.05, 0.04)], winter: 0
    },
    trunk: rgb(0.15, 0.11, 0.1),
    stray: 1
  },
  olive: {
    name: 'Olive', latin: 'Olea europaea', form: 'round', h: [4, 6.5], w: 0.56, leaf: {all: [rgb(0.17, 0.22, 0.14), rgb(0.22, 0.26, 0.18)]},
    trunk: rgb(0.17, 0.14, 0.12), silver: 1, gnarl: 1, stray: 2
  },
  holmoak: {
    name: 'Holm oak', latin: 'Quercus ilex', form: 'round', h: [7, 11], w: 0.52, leaf: {all: rgb(0.05, 0.1, 0.045)},
    trunk: rgb(0.12, 0.1, 0.09)
  },
  almond: {
    name: 'Almond', latin: 'Prunus dulcis', form: 'round', h: [4, 6], w: 0.5,
    leaf: {spring: rgb(0.95, 0.8, 0.84), summer: rgb(0.14, 0.27, 0.08), autumn: rgb(0.5, 0.4, 0.1)}, bloom: {spring: rgb(1, 0.9, 0.92)},
    trunk: rgb(0.12, 0.09, 0.08), solo: 1.6
  },
  seaalmond: {
    name: 'Sea almond', latin: 'Terminalia catappa', form: 'round', h: [8, 13], w: 0.55,
    leaf: {all: [rgb(0.07, 0.2, 0.05), rgb(0.1, 0.24, 0.05)]}, trunk: rgb(0.2, 0.16, 0.13), e: [0.8, 9]
  },
  breadfruit: {
    name: 'Breadfruit', latin: 'Artocarpus altilis', form: 'round', h: [9, 14], w: 0.48, leaf: {all: rgb(0.05, 0.17, 0.04)},
    trunk: rgb(0.24, 0.2, 0.16)
  },
  mesquite: {
    name: 'Velvet mesquite', latin: 'Prosopis velutina', form: 'round', h: [4, 7], w: 0.6, leaf: {all: rgb(0.16, 0.24, 0.09)},
    trunk: rgb(0.12, 0.09, 0.08), gnarl: 1, airy: 1, solo: 2
  },
  paloverde: {
    name: 'Blue palo verde', latin: 'Parkinsonia florida', form: 'round', h: [4.5, 7.5], w: 0.55, leaf: {all: rgb(0.24, 0.32, 0.12)},
    bloom: {spring: rgb(0.95, 0.78, 0.08)}, trunk: rgb(0.22, 0.3, 0.13), airy: 1, e: [0.5, 9], solo: 2.5
  },
  /* trees of the savanna */
  acacia: {
    name: 'Umbrella thorn', latin: 'Vachellia tortilis', form: 'umbrella', h: [6, 10.5], w: 0.85,
    leaf: {dry: rgb(0.14, 0.17, 0.06), wet: rgb(0.1, 0.21, 0.05)}, trunk: rgb(0.11, 0.08, 0.06), solo: 3
  },
  baobab: {
    name: 'Baobab', latin: 'Adansonia digitata', form: 'baobab', h: [10, 15], w: 0.42, leaf: {dry: 0, wet: rgb(0.12, 0.24, 0.06)},
    trunk: rgb(0.33, 0.27, 0.24), solo: 0.8
  },
  deserdate: {
    name: 'Desert date', latin: 'Balanites aegyptiaca', form: 'round', h: [5, 8], w: 0.52,
    leaf: {dry: rgb(0.15, 0.2, 0.08), wet: rgb(0.11, 0.22, 0.06)}, trunk: rgb(0.14, 0.11, 0.09), solo: 2, airy: 1
  },
  /* palms and what else is no ordinary tree */
  coconut: {
    name: 'Coconut palm', latin: 'Cocos nucifera', form: 'palm', h: [9, 16], w: 0.4, leaf: {all: rgb(0.09, 0.2, 0.045)},
    trunk: rgb(0.3, 0.25, 0.19), e: [0.5, 7], cover: 2.4, stray: 3
  },
  datepalm: {
    name: 'Cretan date palm', latin: 'Phoenix theophrasti', form: 'palm', h: [7, 11], w: 0.42, leaf: {all: rgb(0.07, 0.15, 0.05)},
    trunk: rgb(0.2, 0.15, 0.11), stout: 1, e: [0.6, 5], solo: 0.8
  },
  bamboo: {
    name: 'Moso bamboo', latin: 'Phyllostachys edulis', form: 'bamboo', h: [10, 16], w: 0.2, leaf: {all: rgb(0.16, 0.3, 0.07)},
    trunk: rgb(0.28, 0.36, 0.12)
  },
  saguaro: {
    name: 'Saguaro', latin: 'Carnegiea gigantea', form: 'cactus', h: [5, 10.5], w: 0.07, leaf: {all: rgb(0.13, 0.2, 0.1)},
    trunk: rgb(0.13, 0.2, 0.1), solo: 3.2
  },
  organpipe: {
    name: 'Organ pipe cactus', latin: 'Stenocereus thurberi', form: 'cactus', h: [3, 5.5], w: 0.07, leaf: {all: rgb(0.14, 0.21, 0.1)},
    trunk: rgb(0.14, 0.21, 0.1), many: 1, solo: 1.6
  },
  ocotillo: {
    name: 'Ocotillo', latin: 'Fouquieria splendens', form: 'wands', h: [3.5, 6], w: 0.4, leaf: {all: rgb(0.17, 0.22, 0.1)},
    bloom: {spring: rgb(0.9, 0.12, 0.05)}, trunk: rgb(0.2, 0.2, 0.14), solo: 2.4
  },
  /* shrubs */
  juniper: {
    name: 'Common juniper', latin: 'Juniperus communis', form: 'shrub', small: true, h: [1.2, 2.6], w: 0.5,
    leaf: {all: rgb(0.05, 0.1, 0.06)}, trunk: rgb(0.14, 0.1, 0.08), solo: 1.2, tall: 1
  },
  gorse: {
    name: 'Gorse', latin: 'Ulex europaeus', form: 'shrub', small: true, h: [1, 2], w: 0.8, leaf: {all: rgb(0.07, 0.14, 0.05)},
    bloom: {spring: rgb(0.95, 0.72, 0.04)}, trunk: rgb(0.14, 0.1, 0.08), solo: 1.8
  },
  dwarfbirch: {
    name: 'Dwarf birch', latin: 'Betula nana', form: 'shrub', small: true, h: [0.5, 1.1], w: 1,
    leaf: {summer: rgb(0.13, 0.25, 0.06), autumn: [rgb(0.68, 0.14, 0.04), rgb(0.78, 0.36, 0.05)], winter: 0}, trunk: rgb(0.12, 0.09, 0.08),
    solo: 4
  },
  arcticwillow: {
    name: 'Arctic willow', latin: 'Salix arctica', form: 'shrub', small: true, h: [0.12, 0.3], w: 3,
    leaf: {summer: rgb(0.2, 0.3, 0.1), autumn: rgb(0.8, 0.6, 0.08), winter: 0}, trunk: rgb(0.14, 0.1, 0.08), solo: 3.4
  },
  whistlingthorn: {
    name: 'Whistling thorn', latin: 'Vachellia drepanolobium', form: 'shrub', small: true, h: [1.4, 2.8], w: 0.7,
    leaf: {dry: rgb(0.17, 0.19, 0.08), wet: rgb(0.13, 0.24, 0.06)}, trunk: rgb(0.1, 0.08, 0.07), solo: 2.2, tall: 1
  },
  mangrove: {
    name: 'Spotted mangrove', latin: 'Rhizophora stylosa', form: 'shrub', small: true, h: [2.2, 4.2], w: 0.8, leaf: {all: rgb(0.05, 0.15, 0.04)},
    trunk: rgb(0.2, 0.12, 0.09), e: [-0.5, 0.5], solo: 9, stilts: 1
  },
  hibiscus: {
    name: 'Sea hibiscus', latin: 'Hibiscus tiliaceus', form: 'shrub', small: true, h: [1.6, 3.2], w: 0.8, leaf: {all: rgb(0.07, 0.2, 0.05)},
    bloom: {summer: rgb(0.95, 0.7, 0.1)}, trunk: rgb(0.16, 0.12, 0.1), e: [0.4, 6], solo: 2.4
  },
  broom: {
    name: 'Spanish broom', latin: 'Spartium junceum', form: 'shrub', small: true, h: [1.2, 2.4], w: 0.8, leaf: {all: rgb(0.1, 0.2, 0.07)},
    bloom: {spring: rgb(0.95, 0.76, 0.05), summer: rgb(0.95, 0.76, 0.05)}, trunk: rgb(0.14, 0.12, 0.08), solo: 2.4
  },
  oleander: {
    name: 'Oleander', latin: 'Nerium oleander', form: 'shrub', small: true, h: [1.6, 3], w: 0.8, leaf: {all: rgb(0.06, 0.14, 0.05)},
    bloom: {summer: rgb(0.92, 0.36, 0.5)}, trunk: rgb(0.14, 0.12, 0.1), e: [0.6, 4], solo: 2.2
  },
  creosote: {
    name: 'Creosote bush', latin: 'Larrea tridentata', form: 'shrub', small: true, h: [0.9, 1.8], w: 0.9,
    leaf: {all: rgb(0.14, 0.19, 0.07)}, bloom: {spring: rgb(0.9, 0.76, 0.1)}, trunk: rgb(0.14, 0.1, 0.08), solo: 3.4, airy: 1
  },
  brittlebush: {
    name: 'Brittlebush', latin: 'Encelia farinosa', form: 'shrub', small: true, h: [0.6, 1.1], w: 1.1, leaf: {all: rgb(0.3, 0.34, 0.27)},
    bloom: {spring: rgb(0.98, 0.78, 0.06)}, trunk: rgb(0.2, 0.18, 0.14), solo: 3, lush: 1
  },
  azalea: {
    name: 'Torch azalea', latin: 'Rhododendron kaempferi', form: 'shrub', small: true, h: [1, 2.2], w: 0.95,
    leaf: {all: rgb(0.08, 0.18, 0.05)}, bloom: {spring: [rgb(0.93, 0.3, 0.16), rgb(0.95, 0.4, 0.26), rgb(0.9, 0.26, 0.2)]},
    trunk: rgb(0.14, 0.1, 0.08), solo: 2.2, lush: 1
  },
  camellia: {
    name: 'Camellia', latin: 'Camellia japonica', form: 'shrub', small: true, h: [1.6, 3], w: 0.7, leaf: {all: rgb(0.035, 0.1, 0.035)},
    bloom: {winter: rgb(0.8, 0.06, 0.08), spring: rgb(0.8, 0.06, 0.08)}, trunk: rgb(0.16, 0.12, 0.1), solo: 1.4
  },
  sagebrush: {
    name: 'Big sagebrush', latin: 'Artemisia tridentata', form: 'shrub', small: true, h: [0.6, 1.3], w: 1,
    leaf: {all: rgb(0.26, 0.31, 0.27)}, trunk: rgb(0.18, 0.15, 0.12), solo: 4
  }
};

Object.assign(FLORA, {
  /* the north and the temperate woods */
  euaspen: tree(
    'European aspen', 'Populus tremula', 'birch', 9, 15, 0.2,
    deciduous(rgb(0.16, 0.31, 0.08), [rgb(0.9, 0.6, 0.05), rgb(0.85, 0.35, 0.05)]), rgb(0.6, 0.62, 0.54),
    {trunk2: rgb(0.12, 0.11, 0.1), cover: 1.1}
  ),
  downybirch: tree(
    'Downy birch', 'Betula pubescens', 'birch', 7, 12, 0.25, deciduous(rgb(0.14, 0.29, 0.07), [rgb(0.85, 0.62, 0.08), rgb(0.8, 0.5, 0.06)]),
    rgb(0.78, 0.76, 0.7), {trunk2: rgb(0.08, 0.07, 0.07), stray: 1}
  ),
  greyalder: tree(
    'Grey alder', 'Alnus incana', 'round', 7, 12, 0.38, deciduous(rgb(0.09, 0.2, 0.07), rgb(0.3, 0.3, 0.1)), rgb(0.3, 0.3, 0.3),
    {e: [0.4, 5], stray: 1}
  ),
  goatwillow: tree(
    'Goat willow', 'Salix caprea', 'round', 5, 9, 0.5, deciduous(rgb(0.14, 0.24, 0.1), rgb(0.6, 0.5, 0.12)), rgb(0.24, 0.22, 0.18),
    {e: [0.4, 6], stray: 1.5}
  ),
  birdcherry: tree(
    'Bird cherry', 'Prunus padus', 'round', 5, 9, 0.5, deciduous(rgb(0.1, 0.23, 0.06), [rgb(0.7, 0.3, 0.06), rgb(0.8, 0.5, 0.08)]),
    rgb(0.14, 0.11, 0.1), {bloom: {spring: rgb(0.96, 0.96, 0.92)}, stray: 1.5}
  ),
  siberianfir: tree(
    'Siberian fir', 'Abies sibirica', 'spire', 12, 19, 0.15, evergreen(rgb(0.03, 0.075, 0.05)), rgb(0.24, 0.22, 0.2), {tiers: 9}
  ),
  siberianspruce: tree(
    'Siberian spruce', 'Picea obovata', 'spire', 12, 20, 0.15, evergreen(rgb(0.035, 0.075, 0.055)), rgb(0.19, 0.15, 0.12), {tiers: 9}
  ),
  ash: tree(
    'European ash', 'Fraxinus excelsior', 'round', 11, 17, 0.4, deciduous(rgb(0.1, 0.22, 0.06), rgb(0.62, 0.56, 0.14)), rgb(0.3, 0.3, 0.28)
  ),
  alder: tree(
    'Common alder', 'Alnus glutinosa', 'round', 9, 14, 0.34, deciduous(rgb(0.07, 0.17, 0.055), rgb(0.2, 0.22, 0.08)), rgb(0.14, 0.12, 0.11),
    {e: [0.3, 4], stray: 2}
  ),
  whitewillow: tree(
    'White willow', 'Salix alba', 'round', 9, 14, 0.55, deciduous(rgb(0.2, 0.28, 0.17), rgb(0.6, 0.55, 0.2)), rgb(0.26, 0.23, 0.19),
    {e: [0.3, 3.5], silver: 1, stray: 2.5}
  ),
  wildcherry: tree(
    'Wild cherry', 'Prunus avium', 'round', 9, 14, 0.42, deciduous(rgb(0.1, 0.22, 0.06), [rgb(0.8, 0.3, 0.06), rgb(0.85, 0.5, 0.08)]),
    rgb(0.24, 0.13, 0.12), {bloom: {spring: rgb(0.97, 0.96, 0.94)}, stray: 1.2}
  ),
  hornbeam: tree(
    'Hornbeam', 'Carpinus betulus', 'round', 9, 14, 0.45, deciduous(rgb(0.09, 0.2, 0.05), rgb(0.72, 0.56, 0.1)), rgb(0.3, 0.3, 0.29)
  ),
  fieldmaple: tree(
    'Field maple', 'Acer campestre', 'round', 6, 10, 0.52, deciduous(rgb(0.1, 0.22, 0.06), [rgb(0.9, 0.66, 0.08), rgb(0.85, 0.5, 0.07)]),
    rgb(0.26, 0.22, 0.18), {stray: 1.2}
  ),
  lime: tree(
    'Small-leaved lime', 'Tilia cordata', 'round', 11, 17, 0.42, deciduous(rgb(0.1, 0.23, 0.06), rgb(0.8, 0.66, 0.12)), rgb(0.2, 0.18, 0.16)
  ),
  crabapple: tree(
    'Crab apple', 'Malus sylvestris', 'round', 4, 7, 0.55, deciduous(rgb(0.11, 0.23, 0.07), rgb(0.6, 0.45, 0.12)), rgb(0.18, 0.14, 0.12),
    {bloom: {spring: rgb(0.98, 0.86, 0.88)}, solo: 1.3}
  ),
  holly: tree('Holly', 'Ilex aquifolium', 'round', 4, 7.5, 0.4, evergreen(rgb(0.03, 0.085, 0.035)), rgb(0.24, 0.24, 0.23), {stray: 0.8}),
  yew: tree('Yew', 'Taxus baccata', 'round', 6, 10, 0.6, evergreen(rgb(0.025, 0.06, 0.03)), rgb(0.26, 0.14, 0.1), {solo: 0.6}),
  /* the savanna */
  fevertree: tree(
    'Fever tree', 'Vachellia xanthophloea', 'umbrella', 8, 13, 0.7, {dry: rgb(0.16, 0.22, 0.07), wet: rgb(0.12, 0.26, 0.06)},
    rgb(0.5, 0.56, 0.2), {e: [0.5, 5], solo: 2}
  ),
  sausagetree: tree(
    'Sausage tree', 'Kigelia africana', 'round', 8, 13, 0.6, {dry: rgb(0.09, 0.17, 0.05), wet: rgb(0.07, 0.2, 0.045)},
    rgb(0.22, 0.19, 0.16), {solo: 1}
  ),
  marula: tree(
    'Marula', 'Sclerocarya birrea', 'round', 8, 12, 0.56, {dry: 0, wet: rgb(0.11, 0.23, 0.06)}, rgb(0.3, 0.28, 0.25), {solo: 1.2}
  ),
  doumpalm: tree(
    'East African doum palm', 'Hyphaene compressa', 'palm', 8, 13, 0.36, evergreen(rgb(0.12, 0.19, 0.08)), rgb(0.22, 0.18, 0.14),
    {e: [0.5, 6], solo: 1}
  ),
  wilddate: tree(
    'Wild date palm', 'Phoenix reclinata', 'palm', 6, 10, 0.42, evergreen(rgb(0.08, 0.17, 0.05)), rgb(0.2, 0.15, 0.11),
    {e: [0.4, 4], solo: 1.2}
  ),
  sycamorefig: tree(
    'Sycamore fig', 'Ficus sycomorus', 'round', 10, 16, 0.62, evergreen(rgb(0.07, 0.17, 0.045)), rgb(0.5, 0.44, 0.3),
    {e: [0.5, 6], solo: 0.8}
  ),
  candelabra: tree(
    'Candelabra tree', 'Euphorbia candelabrum', 'cactus', 6, 10, 0.07, evergreen(rgb(0.1, 0.19, 0.09)), rgb(0.1, 0.19, 0.09),
    {many: 1, solo: 1}
  ),
  /* islands of the warm seas */
  pandanus: tree(
    'Screw pine', 'Pandanus tectorius', 'palm', 4, 7, 0.5, evergreen(rgb(0.1, 0.22, 0.05)), rgb(0.3, 0.26, 0.2),
    {stout: 1, e: [0.5, 6], solo: 1.5}
  ),
  casuarina: tree(
    'Beach she-oak', 'Casuarina equisetifolia', 'pine', 10, 16, 0.3, evergreen(rgb(0.09, 0.15, 0.09)), rgb(0.2, 0.16, 0.13),
    {e: [0.6, 8], stray: 1.5}
  ),
  heliotrope: tree(
    'Tree heliotrope', 'Heliotropium arboreum', 'round', 3.5, 6, 0.75, evergreen(rgb(0.2, 0.27, 0.17)), rgb(0.3, 0.27, 0.23),
    {e: [0.5, 4], silver: 1, solo: 1.6}
  ),
  barringtonia: tree(
    'Fish poison tree', 'Barringtonia asiatica', 'round', 8, 13, 0.6, evergreen(rgb(0.05, 0.16, 0.04)), rgb(0.26, 0.22, 0.18), {e: [0.6, 8]}
  ),
  portia: tree(
    'Portia tree', 'Thespesia populnea', 'round', 5, 9, 0.6, evergreen(rgb(0.07, 0.19, 0.05)), rgb(0.22, 0.18, 0.15),
    {bloom: {summer: rgb(0.95, 0.82, 0.25)}, e: [0.5, 7], stray: 1.5}
  ),
  pisonia: tree(
    'Pisonia', 'Pisonia grandis', 'round', 10, 16, 0.55, evergreen([rgb(0.1, 0.24, 0.06), rgb(0.14, 0.28, 0.07)]), rgb(0.5, 0.46, 0.4)
  ),
  /* the Mediterranean */
  aleppopine: tree(
    'Aleppo pine', 'Pinus halepensis', 'pine', 9, 15, 0.4, evergreen(rgb(0.08, 0.15, 0.06)), rgb(0.3, 0.26, 0.22),
    {trunk2: rgb(0.5, 0.4, 0.3), stray: 1}
  ),
  corkoak: tree(
    'Cork oak', 'Quercus suber', 'round', 7, 12, 0.56, evergreen(rgb(0.06, 0.11, 0.05)), rgb(0.3, 0.2, 0.14), {gnarl: 1, stray: 1.5}
  ),
  carob: tree('Carob', 'Ceratonia siliqua', 'round', 5, 9, 0.62, evergreen(rgb(0.035, 0.09, 0.035)), rgb(0.2, 0.17, 0.14), {stray: 1.2}),
  fig: tree(
    'Fig', 'Ficus carica', 'round', 3.5, 6, 0.7, deciduous(rgb(0.09, 0.2, 0.05), rgb(0.6, 0.5, 0.12)), rgb(0.4, 0.39, 0.36), {solo: 1.4}
  ),
  arbutus: tree(
    'Strawberry tree', 'Arbutus unedo', 'round', 4, 7, 0.55, evergreen(rgb(0.05, 0.13, 0.04)), rgb(0.4, 0.2, 0.13),
    {bloom: {autumn: rgb(0.85, 0.2, 0.1)}, stray: 1.2}
  ),
  judas: tree(
    'Judas tree', 'Cercis siliquastrum', 'round', 4.5, 8, 0.55, deciduous(rgb(0.12, 0.24, 0.08), rgb(0.7, 0.6, 0.14)), rgb(0.14, 0.11, 0.1),
    {bloom: {spring: rgb(0.85, 0.3, 0.6)}, solo: 1.6}
  ),
  plane: tree(
    'Oriental plane', 'Platanus orientalis', 'round', 12, 18, 0.55, deciduous(rgb(0.1, 0.22, 0.06), rgb(0.66, 0.46, 0.12)),
    rgb(0.5, 0.48, 0.4), {e: [0.4, 6], stray: 1}
  ),
  pomegranate: tree(
    'Pomegranate', 'Punica granatum', 'round', 3, 5, 0.6, deciduous(rgb(0.1, 0.22, 0.06), rgb(0.8, 0.66, 0.1)), rgb(0.3, 0.26, 0.22),
    {bloom: {summer: rgb(0.9, 0.2, 0.08)}, solo: 1.4}
  ),
  /* the Sonoran desert */
  ironwood: tree(
    'Desert ironwood', 'Olneya tesota', 'round', 5, 9, 0.6, evergreen(rgb(0.2, 0.25, 0.18)), rgb(0.2, 0.18, 0.16),
    {bloom: {spring: rgb(0.75, 0.6, 0.8)}, gnarl: 1, solo: 1.6}
  ),
  cardon: tree(
    'Cardón', 'Pachycereus pringlei', 'cactus', 8, 14, 0.07, evergreen(rgb(0.14, 0.22, 0.13)), rgb(0.14, 0.22, 0.13), {solo: 2.2}
  ),
  boojum: tree(
    'Boojum tree', 'Fouquieria columnaris', 'column', 7, 13, 0.045, evergreen(rgb(0.3, 0.33, 0.2)), rgb(0.5, 0.48, 0.38), {solo: 1.6}
  ),
  desertwillow: tree(
    'Desert willow', 'Chilopsis linearis', 'round', 4, 7, 0.6, {spring: rgb(0.16, 0.27, 0.1), summer: rgb(0.14, 0.24, 0.09)},
    rgb(0.26, 0.22, 0.18), {bloom: {spring: rgb(0.9, 0.6, 0.75), summer: rgb(0.9, 0.6, 0.75)}, airy: 1, e: [0.5, 5], solo: 1.8}
  ),
  elephanttree: tree(
    'Elephant tree', 'Bursera microphylla', 'round', 3, 5.5, 0.8, evergreen(rgb(0.14, 0.24, 0.08)), rgb(0.7, 0.66, 0.56),
    {gnarl: 1, solo: 1.6}
  ),
  senita: tree(
    'Senita cactus', 'Lophocereus schottii', 'cactus', 2.5, 4.5, 0.07, evergreen(rgb(0.2, 0.26, 0.17)), rgb(0.2, 0.26, 0.17),
    {many: 1, solo: 1.6}
  ),
  fanpalm: tree(
    'California fan palm', 'Washingtonia filifera', 'palm', 9, 15, 0.3, evergreen(rgb(0.14, 0.24, 0.09)), rgb(0.4, 0.33, 0.24),
    {stout: 1, e: [0.4, 3], solo: 1.4}
  ),
  /* Japan */
  hinoki: tree(
    'Hinoki cypress', 'Chamaecyparis obtusa', 'spire', 13, 20, 0.17, evergreen(rgb(0.035, 0.09, 0.04)), rgb(0.36, 0.18, 0.1), {tiers: 8}
  ),
  redpine: tree(
    'Japanese red pine', 'Pinus densiflora', 'pine', 9, 15, 0.36, evergreen(rgb(0.05, 0.1, 0.045)), rgb(0.4, 0.17, 0.09),
    {trunk2: rgb(0.62, 0.3, 0.14), stray: 1}
  ),
  zelkova: tree(
    'Japanese zelkova', 'Zelkova serrata', 'round', 11, 17, 0.55,
    deciduous(rgb(0.1, 0.23, 0.06), [rgb(0.85, 0.45, 0.06), rgb(0.75, 0.25, 0.05), rgb(0.9, 0.66, 0.08)]), rgb(0.3, 0.28, 0.26)
  ),
  katsura: tree(
    'Katsura', 'Cercidiphyllum japonicum', 'round', 10, 16, 0.42,
    deciduous(rgb(0.12, 0.26, 0.07), [rgb(0.95, 0.72, 0.1), rgb(0.9, 0.5, 0.2)]), rgb(0.26, 0.22, 0.18)
  ),
  sargentcherry: tree(
    "Sargent's cherry", 'Prunus sargentii', 'round', 9, 14, 0.5, {
      spring: rgb(0.93, 0.58, 0.68), summer: rgb(0.1, 0.23, 0.06), autumn: [rgb(0.85, 0.2, 0.05), rgb(0.85, 0.36, 0.06)], winter: 0
    }, rgb(0.17, 0.1, 0.09), {bloom: {spring: rgb(0.98, 0.7, 0.78)}, stray: 1.4}
  ),
  mizunara: tree(
    'Mizunara oak', 'Quercus crispula', 'round', 12, 19, 0.5, deciduous(rgb(0.09, 0.2, 0.05), [rgb(0.56, 0.36, 0.08), rgb(0.44, 0.26, 0.07)]),
    rgb(0.24, 0.21, 0.18)
  ),
  ezomatsu: tree(
    'Jezo spruce', 'Picea jezoensis', 'spire', 14, 22, 0.17, evergreen(rgb(0.03, 0.075, 0.062)), rgb(0.2, 0.17, 0.15), {tiers: 9}
  ),
  todomatsu: tree(
    'Sakhalin fir', 'Abies sachalinensis', 'spire', 12, 20, 0.17, evergreen(rgb(0.032, 0.085, 0.05)), rgb(0.34, 0.33, 0.31), {tiers: 9}
  ),
  kobus: tree(
    'Kobushi magnolia', 'Magnolia kobus', 'round', 7, 12, 0.5, deciduous(rgb(0.1, 0.23, 0.06), rgb(0.7, 0.6, 0.14)), rgb(0.36, 0.34, 0.3),
    {bloom: {spring: rgb(0.98, 0.97, 0.94)}, stray: 1.2}
  ),
  camphor: tree(
    'Camphor tree', 'Cinnamomum camphora', 'round', 12, 18, 0.62, evergreen([rgb(0.07, 0.17, 0.045), rgb(0.1, 0.21, 0.05)]),
    rgb(0.24, 0.18, 0.14), {solo: 0.7}
  ),
  kaki: tree(
    'Persimmon', 'Diospyros kaki', 'round', 5, 8, 0.55, deciduous(rgb(0.09, 0.21, 0.05), [rgb(0.85, 0.35, 0.06), rgb(0.8, 0.2, 0.05)]),
    rgb(0.14, 0.12, 0.11), {bloom: {autumn: rgb(0.95, 0.45, 0.05), winter: rgb(0.95, 0.45, 0.05)}, solo: 1.3}
  ),
  whitebirch: tree(
    'Japanese white birch', 'Betula platyphylla', 'birch', 9, 14, 0.24,
    deciduous(rgb(0.15, 0.3, 0.07), [rgb(0.9, 0.7, 0.1), rgb(0.85, 0.6, 0.08)]), rgb(0.86, 0.85, 0.8),
    {trunk2: rgb(0.07, 0.06, 0.06), stray: 1}
  ),
  jbeech: tree(
    'Japanese beech', 'Fagus crenata', 'round', 12, 18, 0.42, deciduous(rgb(0.09, 0.21, 0.05), [rgb(0.8, 0.56, 0.08), rgb(0.7, 0.4, 0.06)]),
    rgb(0.4, 0.4, 0.38)
  ),
  /* the Great Plains */
  buroak: tree(
    'Bur oak', 'Quercus macrocarpa', 'round', 9, 14, 0.6, deciduous(rgb(0.085, 0.19, 0.05), [rgb(0.56, 0.36, 0.1), rgb(0.45, 0.3, 0.1)]),
    rgb(0.16, 0.13, 0.11), {gnarl: 1, solo: 1.3}
  ),
  boxelder: tree(
    'Box elder', 'Acer negundo', 'round', 7, 12, 0.55, deciduous(rgb(0.12, 0.25, 0.07), rgb(0.85, 0.7, 0.12)), rgb(0.26, 0.23, 0.2),
    {e: [0.5, 6], stray: 1.5}
  ),
  greenash: tree(
    'Green ash', 'Fraxinus pennsylvanica', 'round', 9, 15, 0.42, deciduous(rgb(0.1, 0.23, 0.06), rgb(0.88, 0.72, 0.1)),
    rgb(0.28, 0.26, 0.23)
  ),
  paperbirch: tree(
    'Paper birch', 'Betula papyrifera', 'birch', 8, 14, 0.25, deciduous(rgb(0.14, 0.29, 0.07), rgb(0.9, 0.7, 0.08)), rgb(0.88, 0.86, 0.8),
    {trunk2: rgb(0.08, 0.07, 0.07), stray: 1}
  ),
  chokecherry: tree(
    'Chokecherry', 'Prunus virginiana', 'round', 3.5, 6, 0.6,
    deciduous(rgb(0.1, 0.22, 0.06), [rgb(0.75, 0.25, 0.06), rgb(0.85, 0.5, 0.08)]), rgb(0.16, 0.12, 0.11),
    {bloom: {spring: rgb(0.97, 0.97, 0.93)}, solo: 1.5}
  ),
  rmjuniper: tree(
    'Rocky Mountain juniper', 'Juniperus scopulorum', 'column', 5, 9, 0.16, evergreen(rgb(0.07, 0.12, 0.09)), rgb(0.3, 0.2, 0.14),
    {stray: 1.5}
  ),
  lodgepole: tree(
    'Lodgepole pine', 'Pinus contorta', 'pine', 11, 17, 0.2, evergreen(rgb(0.05, 0.1, 0.05)), rgb(0.2, 0.15, 0.11),
    {trunk2: rgb(0.4, 0.28, 0.18)}
  ),
  saskatoon: tree(
    'Saskatoon', 'Amelanchier alnifolia', 'round', 3, 5, 0.6, deciduous(rgb(0.11, 0.23, 0.07), [rgb(0.8, 0.4, 0.08), rgb(0.75, 0.2, 0.06)]),
    rgb(0.2, 0.17, 0.15), {bloom: {spring: rgb(0.97, 0.97, 0.94)}, solo: 1.6}
  ),
  /* the Alps */
  eularch: tree(
    'European larch', 'Larix decidua', 'spire', 11, 18, 0.2,
    {spring: rgb(0.2, 0.36, 0.1), summer: rgb(0.11, 0.22, 0.07), autumn: rgb(0.8, 0.52, 0.07), winter: 0}, rgb(0.24, 0.16, 0.12),
    {tiers: 7, airy: 1}
  ),
  arolla: tree(
    'Swiss stone pine', 'Pinus cembra', 'pine', 8, 14, 0.3, evergreen(rgb(0.035, 0.08, 0.055)), rgb(0.2, 0.15, 0.12),
    {trunk2: rgb(0.36, 0.24, 0.16), stray: 1}
  ),
  silverfir: tree('Silver fir', 'Abies alba', 'spire', 13, 20, 0.18, evergreen(rgb(0.03, 0.07, 0.05)), rgb(0.34, 0.33, 0.32), {tiers: 9}),
  sycamore: tree(
    'Sycamore maple', 'Acer pseudoplatanus', 'round', 10, 16, 0.52,
    deciduous(rgb(0.09, 0.21, 0.055), [rgb(0.85, 0.66, 0.1), rgb(0.75, 0.5, 0.08)]), rgb(0.3, 0.28, 0.26), {stray: 1}
  ),
  /* the mangrove forest of the Sundarbans: trees that stand in the tide */
  sundari: tree(
    'Sundari', 'Heritiera fomes', 'round', 9, 15, 0.42, evergreen(rgb(0.06, 0.15, 0.05)), rgb(0.24, 0.2, 0.18), {e: [0.2, 4], cover: 1.2}
  ),
  greymangrove: tree(
    'Indian mangrove', 'Avicennia officinalis', 'round', 6, 11, 0.6, evergreen([rgb(0.14, 0.22, 0.13), rgb(0.1, 0.2, 0.09)]),
    rgb(0.3, 0.3, 0.28), {e: [-0.5, 2.2], silver: 1, stray: 2, cover: 1.3, pencils: 0.3}
  ),
  looproot: tree(
    'Loop-root mangrove', 'Rhizophora mucronata', 'round', 6, 10, 0.6, evergreen(rgb(0.045, 0.14, 0.04)), rgb(0.24, 0.14, 0.1),
    {e: [-0.6, 1.2], stilts: 1, stray: 3, cover: 1.4}
  ),
  gewa: tree(
    'Blinding tree', 'Excoecaria agallocha', 'round', 5, 9, 0.55,
    {dry: [rgb(0.6, 0.2, 0.06), rgb(0.12, 0.24, 0.06)], wet: rgb(0.1, 0.24, 0.06)}, rgb(0.4, 0.38, 0.34), {e: [0.1, 3.5], stray: 1.5}
  ),
  keora: tree(
    'Mangrove apple', 'Sonneratia apetala', 'birch', 9, 15, 0.3, evergreen(rgb(0.14, 0.26, 0.1)), rgb(0.3, 0.27, 0.24),
    {trunk2: rgb(0.16, 0.14, 0.12), e: [-0.4, 2], stray: 2, cover: 1.2, pencils: 0.6}
  ),
  nipa: tree('Nipa palm', 'Nypa fruticans', 'palm', 4, 7, 0.75, evergreen(rgb(0.08, 0.2, 0.05)), rgb(0.2, 0.16, 0.1), {
    low: 1, e: [-0.4, 1], solo: 3
  }),
  kankra: tree(
    'Large-leafed orange mangrove', 'Bruguiera gymnorhiza', 'round', 7, 12, 0.5, evergreen(rgb(0.035, 0.11, 0.035)), rgb(0.14, 0.11, 0.1),
    {e: [-0.3, 2], stilts: 1, cover: 1.2}
  ),
  hental: tree(
    'Mangrove date palm', 'Phoenix paludosa', 'palm', 3.5, 6, 0.5, evergreen(rgb(0.07, 0.16, 0.05)), rgb(0.2, 0.15, 0.11),
    {e: [0.3, 3], solo: 2}
  ),
  /* shrubs */
  labtea: shrub('Labrador tea', 'Rhododendron tomentosum', 0.5, 1.1, 1, evergreen(rgb(0.06, 0.13, 0.06)), {
    bloom: {summer: rgb(0.95, 0.95, 0.9)}, e: [0.2, 4.5], solo: 3
  }),
  tealeafwillow: shrub(
    'Tea-leaved willow', 'Salix phylicifolia', 1.2, 2.6, 0.9, {summer: rgb(0.1, 0.22, 0.07), autumn: rgb(0.75, 0.6, 0.1), winter: 0},
    {e: [0.3, 4], solo: 2.4}
  ),
  blackthorn: shrub(
    'Blackthorn', 'Prunus spinosa', 1.5, 3, 0.9, deciduous(rgb(0.08, 0.18, 0.05), rgb(0.5, 0.4, 0.12)),
    {bloom: {spring: rgb(0.97, 0.97, 0.95)}, solo: 2, lush: 1}
  ),
  dogrose: shrub('Dog rose', 'Rosa canina', 1.2, 2.4, 1, deciduous(rgb(0.09, 0.2, 0.06), rgb(0.5, 0.36, 0.1)), {
    bloom: {summer: rgb(0.95, 0.66, 0.72), autumn: rgb(0.8, 0.12, 0.06)}, solo: 2
  }),
  elder: shrub('Elder', 'Sambucus nigra', 2, 3.6, 0.9, deciduous(rgb(0.09, 0.2, 0.055), rgb(0.6, 0.5, 0.14)), {
    bloom: {summer: rgb(0.95, 0.94, 0.82)}, solo: 1.6, tall: 1
  }),
  scotchbroom: shrub('Common broom', 'Cytisus scoparius', 1.2, 2.2, 0.8, evergreen(rgb(0.08, 0.18, 0.06)), {
    bloom: {spring: rgb(0.97, 0.8, 0.05)}, solo: 2.2
  }),
  waitabit: shrub(
    'Wait-a-bit thorn', 'Senegalia mellifera', 1.6, 3.2, 0.9, {dry: rgb(0.15, 0.18, 0.08), wet: rgb(0.11, 0.22, 0.06)}, {solo: 2.4, tall: 1}
  ),
  toothbrush: shrub('Toothbrush tree', 'Salvadora persica', 1.6, 3, 1, evergreen(rgb(0.14, 0.24, 0.1)), {solo: 2}),
  sodomapple: shrub('Sodom apple', 'Calotropis procera', 1.2, 2.4, 0.8, evergreen(rgb(0.24, 0.32, 0.24)), {
    bloom: {wet: rgb(0.8, 0.7, 0.85)}, solo: 2.2
  }),
  naupaka: shrub('Beach naupaka', 'Scaevola taccada', 1.2, 2.4, 1.1, evergreen(rgb(0.14, 0.3, 0.07)), {e: [0.5, 4], solo: 4}),
  tiare: shrub('Tiare', 'Gardenia taitensis', 1.2, 2.4, 0.9, evergreen(rgb(0.05, 0.16, 0.04)), {
    bloom: {summer: rgb(0.98, 0.98, 0.95)}, solo: 2.4
  }),
  tiplant: shrub(
    'Ti plant', 'Cordyline fruticosa', 1.4, 2.8, 0.6, evergreen([rgb(0.4, 0.1, 0.16), rgb(0.1, 0.24, 0.06)]), {solo: 2, tall: 1}
  ),
  myrtle: shrub('Myrtle', 'Myrtus communis', 1.2, 2.4, 0.9, evergreen(rgb(0.045, 0.12, 0.04)), {
    bloom: {summer: rgb(0.97, 0.97, 0.94)}, solo: 2.2
  }),
  rockrose: shrub('Pink rock rose', 'Cistus creticus', 0.6, 1.2, 1.1, evergreen(rgb(0.12, 0.2, 0.1)), {
    bloom: {spring: rgb(0.9, 0.4, 0.66)}, solo: 3.4, lush: 1
  }),
  mastic: shrub('Mastic', 'Pistacia lentiscus', 1.2, 2.6, 1, evergreen(rgb(0.045, 0.11, 0.04)), {solo: 2.6}),
  rosemary: shrub('Rosemary', 'Salvia rosmarinus', 0.7, 1.4, 1, evergreen(rgb(0.1, 0.17, 0.1)), {
    bloom: {spring: rgb(0.6, 0.62, 0.9)}, solo: 3
  }),
  treespurge: shrub(
    'Tree spurge', 'Euphorbia dendroides', 0.9, 1.8, 1.1,
    {spring: rgb(0.3, 0.4, 0.1), summer: rgb(0.6, 0.3, 0.1), autumn: rgb(0.16, 0.27, 0.09)},
    {bloom: {spring: rgb(0.8, 0.82, 0.2)}, solo: 2.6}
  ),
  jojoba: shrub('Jojoba', 'Simmondsia chinensis', 1, 2, 1, evergreen(rgb(0.2, 0.26, 0.17)), {solo: 3}),
  cholla: shrub('Teddy bear cholla', 'Cylindropuntia bigelovii', 0.8, 1.6, 0.7, evergreen(rgb(0.62, 0.6, 0.4)), {solo: 3, tall: 1}),
  pricklypear: shrub("Engelmann's prickly pear", 'Opuntia engelmannii', 0.6, 1.3, 1.3, evergreen(rgb(0.2, 0.3, 0.15)), {
    bloom: {spring: rgb(0.97, 0.82, 0.1)}, solo: 3
  }),
  chuparosa: shrub('Chuparosa', 'Justicia californica', 0.8, 1.5, 1.1, evergreen(rgb(0.2, 0.27, 0.16)), {
    bloom: {spring: rgb(0.9, 0.14, 0.06)}, solo: 2.6, airy: 1
  }),
  fairyduster: shrub('Fairy duster', 'Calliandra eriophylla', 0.5, 1, 1.1, evergreen(rgb(0.15, 0.22, 0.1)), {
    bloom: {spring: rgb(0.92, 0.5, 0.66)}, solo: 3
  }),
  barrelcactus: shrub(
    'Fishhook barrel cactus', 'Ferocactus wislizeni', 0.6, 1.4, 0.6, evergreen(rgb(0.2, 0.28, 0.13)),
    {bloom: {summer: rgb(0.95, 0.5, 0.08)}, solo: 2, tall: 1}
  ),
  crowberry: shrub('Crowberry', 'Empetrum nigrum', 0.2, 0.45, 1.6, evergreen(rgb(0.05, 0.11, 0.045)), {solo: 4}),
  rosebay: shrub('Lapland rosebay', 'Rhododendron lapponicum', 0.25, 0.55, 1.3, evergreen(rgb(0.07, 0.12, 0.06)), {
    bloom: {summer: rgb(0.75, 0.3, 0.7)}, solo: 3.4, lush: 1
  }),
  bellheather: shrub('Arctic bell-heather', 'Cassiope tetragona', 0.2, 0.4, 1.4, evergreen(rgb(0.06, 0.12, 0.05)), {
    bloom: {summer: rgb(0.97, 0.97, 0.94)}, solo: 3.4
  }),
  bearberry: shrub(
    'Alpine bearberry', 'Arctous alpina', 0.12, 0.3, 1.8, {summer: rgb(0.1, 0.2, 0.06), autumn: rgb(0.75, 0.06, 0.04), winter: 0},
    {solo: 4.4}
  ),
  bogbilberry: shrub(
    'Bog bilberry', 'Vaccinium uliginosum', 0.3, 0.7, 1.3, {summer: rgb(0.14, 0.24, 0.14), autumn: rgb(0.6, 0.12, 0.08), winter: 0},
    {solo: 3.6}
  ),
  hydrangea: shrub(
    'Hydrangea', 'Hydrangea macrophylla', 1, 1.8, 1.1, deciduous(rgb(0.07, 0.19, 0.05), rgb(0.5, 0.4, 0.12)),
    {bloom: {summer: [rgb(0.3, 0.42, 0.9), rgb(0.6, 0.4, 0.85), rgb(0.9, 0.5, 0.7)]}, solo: 2.4, lush: 1}
  ),
  kerria: shrub('Kerria', 'Kerria japonica', 1, 1.8, 1, deciduous(rgb(0.1, 0.24, 0.06), rgb(0.7, 0.6, 0.12)), {
    bloom: {spring: rgb(0.98, 0.76, 0.05)}, solo: 2.4
  }),
  nandina: shrub(
    'Heavenly bamboo', 'Nandina domestica', 1, 2, 0.8,
    {all: rgb(0.1, 0.2, 0.06), autumn: rgb(0.5, 0.14, 0.06), winter: rgb(0.5, 0.12, 0.06)},
    {bloom: {winter: rgb(0.85, 0.06, 0.05), autumn: rgb(0.85, 0.06, 0.05)}, solo: 2, tall: 1}
  ),
  bushclover: shrub(
    'Bush clover', 'Lespedeza bicolor', 1.2, 2.2, 1.1, deciduous(rgb(0.11, 0.24, 0.07), rgb(0.75, 0.62, 0.12)),
    {bloom: {autumn: rgb(0.8, 0.2, 0.6), summer: rgb(0.8, 0.2, 0.6)}, solo: 2.6}
  ),
  enkianthus: shrub(
    'Dodan-tsutsuji', 'Enkianthus perulatus', 1, 2, 1, deciduous(rgb(0.09, 0.22, 0.06), [rgb(0.85, 0.1, 0.04), rgb(0.9, 0.3, 0.04)]),
    {bloom: {spring: rgb(0.97, 0.97, 0.95)}, solo: 2.2}
  ),
  woodsrose: shrub("Woods' rose", 'Rosa woodsii', 0.8, 1.6, 1.1, deciduous(rgb(0.1, 0.21, 0.07), rgb(0.6, 0.3, 0.1)), {
    bloom: {summer: rgb(0.95, 0.55, 0.7)}, solo: 2.6
  }),
  buffaloberry: shrub(
    'Silver buffaloberry', 'Shepherdia argentea', 1.6, 3.2, 0.9, deciduous(rgb(0.3, 0.36, 0.33), rgb(0.4, 0.4, 0.3)), {solo: 2, tall: 1}
  ),
  rabbitbrush: shrub('Rubber rabbitbrush', 'Ericameria nauseosa', 0.6, 1.3, 1.1, evergreen(rgb(0.25, 0.31, 0.22)), {
    bloom: {autumn: rgb(0.97, 0.8, 0.08)}, solo: 3.4
  }),
  wolfwillow: shrub('Wolf willow', 'Elaeagnus commutata', 1.2, 2.6, 0.9, deciduous(rgb(0.36, 0.42, 0.38), rgb(0.5, 0.5, 0.4)), {solo: 2.2}),
  sumac: shrub(
    'Smooth sumac', 'Rhus glabra', 1.4, 2.8, 1, deciduous(rgb(0.09, 0.22, 0.06), [rgb(0.85, 0.1, 0.04), rgb(0.9, 0.3, 0.05)]), {solo: 2.4}
  ),
  mugo: shrub('Mountain pine', 'Pinus mugo', 1.4, 3, 0.9, evergreen(rgb(0.035, 0.085, 0.05)), {solo: 2.2, tall: 1}),
  greenalder: shrub('Green alder', 'Alnus alnobetula', 1.5, 3, 0.9, deciduous(rgb(0.09, 0.21, 0.06), rgb(0.3, 0.3, 0.1)), {solo: 2}),
  alpenrose: shrub('Alpenrose', 'Rhododendron ferrugineum', 0.5, 1.1, 1.1, evergreen(rgb(0.05, 0.13, 0.04)), {
    bloom: {summer: rgb(0.88, 0.2, 0.36)}, solo: 3, lush: 1
  }),
  goran: shrub('Yellow mangrove', 'Ceriops decandra', 1.6, 3.2, 0.8, evergreen(rgb(0.1, 0.2, 0.05)), {e: [-0.5, 1], stilts: 1, solo: 6}),
  seaholly: shrub('Holy mangrove', 'Acanthus ilicifolius', 0.8, 1.6, 1, evergreen(rgb(0.05, 0.15, 0.05)), {
    bloom: {dry: rgb(0.55, 0.45, 0.85), wet: rgb(0.55, 0.45, 0.85)}, e: [0.1, 2], solo: 4
  }),
  leatherfern: shrub('Golden leather fern', 'Acrostichum aureum', 1, 2, 1, evergreen(rgb(0.1, 0.24, 0.05)), {
    e: [0.1, 2.5], solo: 4, tall: 1
  }),
  /* A CORAL REEF of the Indo-Pacific: what grows there is mostly animal, but it stands where it grew. twigs: how many
     branches, thick: how stout they are */
  staghorn: tree(
    'Staghorn coral', 'Acropora muricata', 'wands', 0.8, 1.8, 0.9, evergreen([rgb(0.6, 0.45, 0.25), rgb(0.5, 0.5, 0.24), rgb(0.42, 0.44, 0.62)]),
    rgb(0.62, 0.46, 0.26), {bloom: {all: rgb(0.8, 0.75, 0.98)}, twigs: 11, thick: 2.6}
  ),
  purpleacropora: tree(
    'Purple-tipped acropora', 'Acropora tenuis', 'wands', 0.4, 0.9, 1.3, evergreen([rgb(0.72, 0.62, 0.42), rgb(0.6, 0.5, 0.66)]),
    rgb(0.6, 0.5, 0.36), {bloom: {all: [rgb(0.62, 0.3, 0.92), rgb(0.35, 0.4, 0.95)]}, twigs: 11, thick: 2.2}
  ),
  scrollcoral: tree(
    'Yellow scroll coral', 'Turbinaria reniformis', 'umbrella', 0.5, 1.2, 1.9, evergreen([rgb(0.82, 0.66, 0.16), rgb(0.7, 0.62, 0.26)]),
    rgb(0.5, 0.4, 0.16)
  ),
  hoodcoral: tree(
    'Hood coral', 'Stylophora pistillata', 'dome', 0.3, 0.7, 1.4, evergreen([rgb(0.92, 0.4, 0.6), rgb(0.9, 0.72, 0.5), rgb(0.72, 0.36, 0.72)]),
    rgb(0.5, 0.3, 0.32), {knobs: 1}
  ),
  tablecoral: tree(
    'Table coral', 'Acropora hyacinthus', 'umbrella', 0.9, 1.8, 1.7, evergreen([rgb(0.5, 0.42, 0.28), rgb(0.4, 0.45, 0.3)]),
    rgb(0.42, 0.36, 0.26)
  ),
  braincoral: tree(
    'Brain coral', 'Platygyra daedalea', 'dome', 0.6, 1.6, 1.5, evergreen([rgb(0.45, 0.5, 0.2), rgb(0.5, 0.4, 0.22)]), rgb(0.3, 0.3, 0.2)
  ),
  lobecoral: tree(
    'Lobe coral', 'Porites lobata', 'dome', 1.2, 3.2, 1.6, evergreen([rgb(0.62, 0.56, 0.22), rgb(0.5, 0.5, 0.3)]), rgb(0.4, 0.36, 0.2)
  ),
  cauliflower: tree(
    'Cauliflower coral', 'Pocillopora damicornis', 'dome', 0.5, 1.1, 1.3,
    evergreen([rgb(0.86, 0.45, 0.56), rgb(0.7, 0.5, 0.35), rgb(0.6, 0.3, 0.5)]), rgb(0.5, 0.3, 0.3), {knobs: 1}
  ),
  bluecoral: tree(
    'Blue coral', 'Heliopora coerulea', 'dome', 0.6, 1.4, 1.4, evergreen([rgb(0.36, 0.45, 0.54), rgb(0.38, 0.46, 0.42)]), rgb(0.2, 0.3, 0.45), {knobs: 1}
  ),
  organpipecoral: tree('Organ pipe coral', 'Tubipora musica', 'dome', 0.4, 0.9, 1.5, evergreen(rgb(0.72, 0.12, 0.1)), rgb(0.5, 0.1, 0.08)),
  leathercoral: tree(
    'Toadstool leather coral', 'Sarcophyton trocheliophorum', 'umbrella', 0.7, 1.4, 1.3, evergreen(rgb(0.7, 0.62, 0.4)),
    rgb(0.6, 0.52, 0.36)
  ),
  carnation: shrub(
    'Carnation coral', 'Dendronephthya mucronata', 0.5, 1.1, 1, evergreen([rgb(0.92, 0.3, 0.5), rgb(0.95, 0.5, 0.2), rgb(0.8, 0.2, 0.6)]),
    {trunk: rgb(0.9, 0.8, 0.8), solo: 0, cover: 0.3, lush: 1}
  ),
  seafan: tree(
    'Giant sea fan', 'Annella mollis', 'fan', 1.4, 3, 1.1, evergreen([rgb(0.85, 0.3, 0.12), rgb(0.9, 0.45, 0.1)]), rgb(0.5, 0.2, 0.1)
  ),
  knotfan: tree(
    'Knotted fan coral', 'Melithaea ochracea', 'fan', 0.8, 1.8, 1.1, evergreen([rgb(0.9, 0.2, 0.15), rgb(0.95, 0.7, 0.15)]),
    rgb(0.6, 0.2, 0.12)
  ),
  barrelsponge: tree(
    'Giant barrel sponge', 'Xestospongia testudinaria', 'dome', 1.2, 2.4, 0.9, evergreen(rgb(0.42, 0.22, 0.2)), rgb(0.3, 0.16, 0.14),
    {tall: 1}
  ),
  seawhip: tree(
    'Sea whip', 'Junceella fragilis', 'wands', 1.2, 2.6, 0.3, evergreen(rgb(0.85, 0.8, 0.7)), rgb(0.86, 0.8, 0.7), {twigs: 5, thick: 1.2}
  ),
  anemone: shrub(
    'Magnificent sea anemone', 'Radianthus magnifica', 0.4, 0.8, 1.6, evergreen([rgb(0.75, 0.6, 0.78), rgb(0.5, 0.7, 0.5)]),
    {trunk: rgb(0.7, 0.3, 0.5), solo: 0, cover: 0.3, lush: 1}
  ),
  bubbletip: shrub(
    'Bubble-tip anemone', 'Entacmaea quadricolor', 0.3, 0.6, 1.7, evergreen([rgb(0.36, 0.72, 0.36), rgb(0.86, 0.36, 0.42)]),
    {trunk: rgb(0.5, 0.3, 0.26), solo: 0, cover: 0.3, lush: 1}
  ),
  /* what the Great Barrier Reef has and the island's reef has not: three that go with the swell */
  lyrecoral: tree(
    'Lyre gorgonian', 'Ctenocella pectinata', 'fan', 0.9, 1.9, 1, evergreen([rgb(0.86, 0.34, 0.16), rgb(0.72, 0.2, 0.12)]), rgb(0.5, 0.18, 0.1)
  ),
  fingerleather: shrub(
    'Flexible leather coral', 'Sclerophytum flexibile', 0.45, 1, 1.5, evergreen([rgb(0.72, 0.68, 0.42), rgb(0.56, 0.62, 0.4), rgb(0.76, 0.66, 0.54)]),
    {trunk: rgb(0.6, 0.54, 0.38), solo: 0, cover: 0.3, lush: 1}
  ),
  flowerpot: shrub(
    'Flowerpot coral', 'Goniopora lobata', 0.4, 0.8, 1.5, evergreen([rgb(0.5, 0.62, 0.34), rgb(0.62, 0.5, 0.4), rgb(0.5, 0.56, 0.68)]),
    {trunk: rgb(0.36, 0.32, 0.22), solo: 0, cover: 0.3, lush: 1}
  ),
  /* A KELP FOREST of the coast of California */
  giantkelp: tree(
    'Giant kelp', 'Macrocystis pyrifera', 'kelp', 14, 26, 0.12, evergreen(rgb(0.5, 0.42, 0.1)), rgb(0.4, 0.33, 0.1), {cover: 1.5}
  ),
  bullkelp: tree(
    'Bull kelp', 'Nereocystis luetkeana', 'kelp', 10, 18, 0.1, evergreen(rgb(0.42, 0.36, 0.12)), rgb(0.36, 0.3, 0.1), {bulb: 1}
  ),
  featherboa: tree(
    'Feather boa kelp', 'Egregia menziesii', 'kelp', 3, 6, 0.1, evergreen(rgb(0.36, 0.3, 0.1)), rgb(0.3, 0.25, 0.1), {stray: 2}
  ),
  seapalm: tree(
    'Southern sea palm', 'Eisenia arborea', 'palm', 1.2, 2.4, 0.5, evergreen(rgb(0.36, 0.28, 0.1)), rgb(0.3, 0.22, 0.1), {stray: 2}
  ),
  redgorgonian: tree(
    'Red gorgonian', 'Leptogorgia chilensis', 'fan', 0.6, 1.4, 1, evergreen(rgb(0.85, 0.15, 0.1)), rgb(0.5, 0.1, 0.08), {stray: 2}
  ),
  goldengorgonian: tree(
    'California golden gorgonian', 'Muricea californica', 'fan', 0.5, 1.2, 1, evergreen(rgb(0.62, 0.42, 0.12)), rgb(0.4, 0.28, 0.1),
    {stray: 2}
  ),
  hydrocoral: tree(
    'California hydrocoral', 'Stylaster californicus', 'dome', 0.4, 0.9, 1.4, evergreen([rgb(0.6, 0.3, 0.7), rgb(0.9, 0.45, 0.6)]),
    rgb(0.4, 0.2, 0.45), {knobs: 1, stray: 2}
  ),
  puffball: tree(
    'Orange puffball sponge', 'Tethya californiana', 'dome', 0.06, 0.15, 1.3, evergreen(rgb(0.92, 0.5, 0.1)), rgb(0.6, 0.3, 0.08), {stray: 2}
  ),
  greenanemone: shrub(
    'Giant green anemone', 'Anthopleura xanthogrammica', 0.3, 0.6, 1.6, evergreen(rgb(0.2, 0.7, 0.4)),
    {trunk: rgb(0.2, 0.4, 0.3), solo: 0, cover: 0.3, lush: 1}
  ),
  /* a seamount of the Azores: that world, the blue deep, gave way to the Antarctic (antarctic.js) on 2026-12-23. What lived in
     it alone (these three, and the whales, tunas and sharks marked deep in FAUNA) is in no region now, and painted still */
  blackcoral: tree(
    'Black coral', 'Antipathella wollastoni', 'wands', 0.8, 1.8, 0.8, evergreen(rgb(0.75, 0.75, 0.7)), rgb(0.78, 0.76, 0.7),
    {twigs: 9, thick: 1.3}
  ),
  goldenkelp: tree(
    'Golden kelp', 'Laminaria ochroleuca', 'kelp', 2.5, 5, 0.12, evergreen(rgb(0.6, 0.45, 0.12)), rgb(0.45, 0.34, 0.1), {stray: 2}
  ),
  bushyblack: tree(
    'Bushy black coral', 'Antipathella subpinnata', 'wands', 0.6, 1.4, 1, evergreen(rgb(0.9, 0.86, 0.8)), rgb(0.5, 0.42, 0.36), {twigs: 12, thick: 1}
  )
});

export const LOW = {
  /* grasses and reeds: the ground of the meadow takes their colour (col: null) unless they have one of their own */
  grass: {name: 'Meadow grass', latin: 'Poa pratensis', kind: 'grass', h: [0.35, 0.75], where: 'meadow'},
  thatchgrass: grass('Thatching grass', 'Hyparrhenia hirta', 0.4, 0.8),
  oatgrass: {name: 'Red oat grass', latin: 'Themeda triandra', kind: 'grass', h: [0.7, 1.4], where: 'meadow'},
  bluestem: {name: 'Big bluestem', latin: 'Andropogon gerardi', kind: 'grass', h: [0.7, 1.5], where: 'meadow'},
  sedge: {name: "Bigelow's sedge", latin: 'Carex bigelowii', kind: 'grass', h: [0.2, 0.45], where: 'meadow', shift: {iceland: {sparse: 0.3}}},
  beachgrass: {name: 'Seashore paspalum', latin: 'Paspalum vaginatum', kind: 'grass', h: [0.3, 0.7], where: 'meadow'},
  bunchgrass: {name: 'Big galleta', latin: 'Hilaria rigida', kind: 'grass', h: [0.3, 0.6], where: 'meadow', sparse: 0.3},
  reed: {
    name: 'Common reed',
    latin: 'Phragmites australis',
    kind: 'reed',
    h: [1.4, 2.6],
    col: {
      all: rgb(0.3, 0.34, 0.12), autumn: rgb(0.6, 0.46, 0.2), winter: rgb(0.62, 0.5, 0.3), dry: rgb(0.6, 0.46, 0.2)
    },
    where: 'shore'
  },
  papyrus: {
    name: 'Papyrus', latin: 'Cyperus papyrus', kind: 'reed', h: [1.6, 3], col: {all: rgb(0.2, 0.34, 0.1), dry: rgb(0.34, 0.38, 0.14)},
    where: 'shore'
  },
  /* flowers: fields and scatterings of colour */
  fireweed: {
    name: 'Fireweed', latin: 'Chamaenerion angustifolium', kind: 'flower', h: [0.8, 1.4], col: rgb(0.8, 0.2, 0.5), when: ['summer'],
    where: 'field', spike: 1
  },
  cottongrass: {
    name: 'Cotton grass', latin: 'Eriophorum angustifolium', kind: 'flower', h: [0.35, 0.6], col: rgb(0.95, 0.95, 0.9),
    when: ['summer'], where: 'shore'
  },
  scheuchzer: flower(
    "Scheuchzer's cotton grass", 'Eriophorum scheuchzeri', 0.15, 0.3, rgb(0.96, 0.96, 0.93), ['summer', 'autumn'], 'shore'
  ),
  heather: {
    name: 'Heather', latin: 'Calluna vulgaris', kind: 'cushion', h: [0.3, 0.55], col: rgb(0.52, 0.2, 0.46), when: ['summer', 'autumn'],
    where: 'field'
  },
  bluebell: {
    name: 'Bluebell', latin: 'Hyacinthoides non-scripta', kind: 'flower', h: [0.25, 0.4], col: rgb(0.25, 0.24, 0.75), when: ['spring'],
    where: 'wood'
  },
  poppy: {
    name: 'Corn poppy', latin: 'Papaver rhoeas', kind: 'flower', h: [0.4, 0.7], col: rgb(0.9, 0.08, 0.04), when: ['spring', 'summer'],
    where: 'field', shift: {temperate: {when: ['summer']}}
  },
  buttercup: {
    name: 'Meadow buttercup', latin: 'Ranunculus acris', kind: 'flower', h: [0.3, 0.55], col: rgb(0.98, 0.8, 0.05),
    when: ['spring', 'summer'], where: 'meadow'
  },
  oxeye: {
    name: 'Oxeye daisy', latin: 'Leucanthemum vulgare', kind: 'flower', h: [0.35, 0.6], col: rgb(0.97, 0.97, 0.92),
    when: ['spring', 'summer'], where: 'meadow'
  },
  lavender: {
    name: 'Lavender', latin: 'Lavandula angustifolia', kind: 'cushion', h: [0.4, 0.7], col: rgb(0.42, 0.28, 0.8), when: ['summer'],
    where: 'field', rows: 1
  },
  lupine: {
    name: 'Silvery lupine', latin: 'Lupinus argenteus', kind: 'flower', h: [0.5, 0.9], col: rgb(0.34, 0.3, 0.85),
    when: ['spring', 'summer'], where: 'field', spike: 1
  },
  paintbrush: {
    name: 'Indian paintbrush', latin: 'Castilleja miniata', kind: 'flower', h: [0.3, 0.55], col: rgb(0.92, 0.2, 0.06),
    when: ['spring', 'summer'], where: 'meadow'
  },
  sunflower: {
    name: 'Prairie sunflower', latin: 'Helianthus petiolaris', kind: 'flower', h: [0.8, 1.4], col: rgb(0.98, 0.76, 0.04), when: ['summer'],
    where: 'field'
  },
  goldenrod: {
    name: 'Goldenrod', latin: 'Solidago canadensis', kind: 'flower', h: [0.7, 1.2], col: rgb(0.92, 0.72, 0.06), when: ['autumn', 'summer'],
    where: 'field', spike: 1
  },
  saxifrage: {
    name: 'Purple saxifrage', latin: 'Saxifraga oppositifolia', kind: 'cushion', h: [0.1, 0.2], col: rgb(0.7, 0.22, 0.6), when: ['summer'],
    where: 'field'
  },
  arcticpoppy: {
    name: 'Arctic poppy', latin: 'Papaver radicatum', kind: 'flower', h: [0.2, 0.35], col: rgb(0.98, 0.88, 0.2), when: ['summer'],
    where: 'meadow'
  },
  mosscampion: {
    name: 'Moss campion', latin: 'Silene acaulis', kind: 'cushion', h: [0.08, 0.16], col: rgb(0.9, 0.4, 0.62), when: ['summer'],
    where: 'meadow'
  },
  marigold: {
    name: 'Desert marigold', latin: 'Baileya multiradiata', kind: 'flower', h: [0.3, 0.5], col: rgb(0.98, 0.8, 0.06), when: ['spring'],
    where: 'field'
  },
  desertlupine: {
    name: "Coulter's lupine", latin: 'Lupinus sparsiflorus', kind: 'flower', h: [0.3, 0.55], col: rgb(0.4, 0.3, 0.85), when: ['spring'],
    where: 'field', spike: 1
  },
  goldpoppy: {
    name: 'Mexican gold poppy', latin: 'Eschscholzia californica', kind: 'flower', h: [0.2, 0.4], col: rgb(0.98, 0.55, 0.03),
    when: ['spring'], where: 'field'
  },
  iris: {
    name: 'Japanese iris', latin: 'Iris ensata', kind: 'flower', h: [0.6, 0.95], col: rgb(0.4, 0.2, 0.75), when: ['summer'],
    where: 'shore', spike: 1
  },
  susuki: {
    name: 'Japanese silver grass', latin: 'Miscanthus sinensis', kind: 'plume', h: [1.2, 2], col: rgb(0.86, 0.8, 0.66),
    when: ['autumn', 'winter'], where: 'field'
  },
  spiderlily: {
    name: 'Red spider lily', latin: 'Lycoris radiata', kind: 'flower', h: [0.35, 0.55], col: rgb(0.88, 0.06, 0.05), when: ['autumn'],
    where: 'field'
  },
  morningglory: {
    name: 'Beach morning glory', latin: 'Ipomoea pes-caprae', kind: 'cushion', h: [0.12, 0.25], col: rgb(0.8, 0.36, 0.72), where: 'shore'
  },
  flamelily: {
    name: 'Flame lily', latin: 'Gloriosa superba', kind: 'flower', h: [0.5, 0.9], col: rgb(0.92, 0.25, 0.05), when: ['wet'], where: 'meadow'
  },
  wildfennel: {
    name: 'Giant fennel', latin: 'Ferula communis', kind: 'flower', h: [1, 1.8], col: rgb(0.92, 0.8, 0.1), when: ['spring'], where: 'meadow'
  },
  lingonberry: {
    name: 'Lingonberry', latin: 'Vaccinium vitis-idaea', kind: 'cushion', h: [0.12, 0.25], col: rgb(0.7, 0.08, 0.06), when: ['autumn'],
    where: 'wood'
  }
};

Object.assign(LOW, {
  tuftedhair: grass('Tufted hair-grass', 'Deschampsia cespitosa', 0.4, 0.9),
  yorkshirefog: grass('Yorkshire fog', 'Holcus lanatus', 0.35, 0.8),
  rhodesgrass: grass('Rhodes grass', 'Chloris gayana', 0.6, 1.2),
  elephantgrass: grass('Elephant grass', 'Cenchrus purpureus', 1, 1.8),
  swordfern: grass('Sword fern', 'Nephrolepis hirsutula', 0.4, 0.9),
  wildoat: grass('Wild oat', 'Avena sterilis', 0.5, 1.1),
  bushmuhly: grass('Bush muhly', 'Muhlenbergia porteri', 0.3, 0.7, {sparse: 0.3}),
  arcticgrass: grass('Arctic bluegrass', 'Poa arctica', 0.15, 0.35),
  sasa: grass('Kuma bamboo grass', 'Sasa veitchii', 0.5, 1),
  bluegrama: grass('Blue grama', 'Bouteloua gracilis', 0.25, 0.5),
  alpinegrass: grass('Alpine meadow-grass', 'Poa alpina', 0.2, 0.5),
  wildrice: grass('Coastal wild rice', 'Porteresia coarctata', 0.4, 0.9),
  bulrush: {
    name: 'Bulrush', latin: 'Typha latifolia', kind: 'reed', h: [1.4, 2.4],
    col: {all: rgb(0.24, 0.36, 0.12), autumn: rgb(0.56, 0.44, 0.2), winter: rgb(0.6, 0.48, 0.3)}, where: 'shore'
  },
  giantreed: {
    name: 'Giant reed', latin: 'Arundo donax', kind: 'reed', h: [2.2, 3.8], col: {all: rgb(0.26, 0.36, 0.14), autumn: rgb(0.5, 0.45, 0.2)},
    where: 'shore'
  },
  karka: {
    name: 'Tall reed', latin: 'Phragmites karka', kind: 'reed', h: [1.8, 3.2], col: {all: rgb(0.24, 0.36, 0.12), dry: rgb(0.5, 0.45, 0.2)},
    where: 'shore'
  },
  /* the north */
  cloudberry: cushion('Cloudberry', 'Rubus chamaemorus', 0.1, 0.22, rgb(0.92, 0.5, 0.1), ['summer'], 'shore'),
  globeflower: flower('Globeflower', 'Trollius europaeus', 0.4, 0.7, rgb(0.98, 0.84, 0.1), ['summer', 'spring'], 'meadow'),
  cranesbill: flower('Wood cranesbill', 'Geranium sylvaticum', 0.35, 0.6, rgb(0.6, 0.3, 0.75), ['summer', 'spring'], 'meadow'),
  bilberry: cushion('Bilberry', 'Vaccinium myrtillus', 0.2, 0.4, rgb(0.6, 0.1, 0.08), ['autumn'], 'wood'),
  marshmarigold: flower('Marsh marigold', 'Caltha palustris', 0.25, 0.45, rgb(0.98, 0.82, 0.05), ['spring', 'summer'], 'shore'),
  harebell: flower('Harebell', 'Campanula rotundifolia', 0.2, 0.4, rgb(0.4, 0.42, 0.9), ['summer', 'autumn'], 'meadow'),
  /* temperate Europe */
  foxglove: flower('Foxglove', 'Digitalis purpurea', 0.8, 1.4, rgb(0.8, 0.3, 0.62), ['summer'], 'wood', {spike: 1}),
  cowslip: flower('Cowslip', 'Primula veris', 0.15, 0.3, rgb(0.98, 0.84, 0.1), ['spring'], 'meadow'),
  cornflower: flower('Cornflower', 'Centaurea cyanus', 0.4, 0.7, rgb(0.2, 0.3, 0.9), ['summer'], 'field'),
  meadowcranesbill: flower('Meadow cranesbill', 'Geranium pratense', 0.4, 0.7, rgb(0.4, 0.36, 0.88), ['summer'], 'meadow'),
  thrift: cushion('Thrift', 'Armeria maritima', 0.12, 0.25, rgb(0.92, 0.5, 0.7), ['spring', 'summer'], 'shore'),
  daffodil: flower('Wild daffodil', 'Narcissus pseudonarcissus', 0.25, 0.4, rgb(0.98, 0.88, 0.2), ['spring'], 'wood'),
  woodanemone: flower('Wood anemone', 'Anemone nemorosa', 0.12, 0.22, rgb(0.97, 0.97, 0.95), ['spring'], 'wood'),
  redclover: flower('Red clover', 'Trifolium pratense', 0.2, 0.4, rgb(0.82, 0.3, 0.5), ['summer', 'spring'], 'field'),
  cuckooflower: flower('Cuckooflower', 'Cardamine pratensis', 0.25, 0.45, rgb(0.9, 0.8, 0.92), ['spring'], 'shore'),
  yellowiris: flower('Yellow iris', 'Iris pseudacorus', 0.7, 1.1, rgb(0.98, 0.84, 0.1), ['spring', 'summer'], 'shore', {spike: 1}),
  scabious: flower('Field scabious', 'Knautia arvensis', 0.5, 0.8, rgb(0.6, 0.5, 0.9), ['summer', 'autumn'], 'meadow'),
  /* the savanna */
  aloe: flower('Aloe', 'Aloe secundiflora', 0.7, 1.2, rgb(0.92, 0.36, 0.26), null, 'meadow', {spike: 1}),
  lionsear: flower("Lion's ear", 'Leonotis nepetifolia', 0.9, 1.6, rgb(0.95, 0.45, 0.05), ['wet', 'dry'], 'field', {spike: 1}),
  fireball: flower('Fireball lily', 'Scadoxus multiflorus', 0.3, 0.5, rgb(0.92, 0.12, 0.05), ['wet'], 'wood'),
  devilsthorn: cushion("Devil's thorn", 'Tribulus terrestris', 0.08, 0.18, rgb(0.97, 0.85, 0.2), ['wet'], 'field'),
  tissuepaper: flower('Tissue paper flower', 'Cycnium tubulosum', 0.2, 0.4, rgb(0.97, 0.95, 0.95), ['wet'], 'meadow'),
  pyjamalily: flower('Pyjama lily', 'Crinum macowanii', 0.5, 0.8, rgb(0.97, 0.85, 0.9), ['wet'], 'shore'),
  /* warm islands */
  beachdaisy: cushion('Beach daisy', 'Wollastonia biflora', 0.3, 0.6, rgb(0.97, 0.82, 0.08), null, 'shore'),
  beachpea: cushion('Beach pea', 'Vigna marina', 0.1, 0.22, rgb(0.95, 0.85, 0.2), null, 'shore'),
  beachlily: flower('Giant crinum lily', 'Crinum asiaticum', 0.6, 1, rgb(0.97, 0.97, 0.95), null, 'shore'),
  /* the Mediterranean */
  crowndaisy: flower('Crown daisy', 'Glebionis coronaria', 0.4, 0.8, rgb(0.98, 0.85, 0.15), ['spring'], 'field'),
  asphodel: flower('Branched asphodel', 'Asphodelus ramosus', 0.7, 1.2, rgb(0.95, 0.92, 0.88), ['spring'], 'meadow', {spike: 1}),
  seadaffodil: flower('Sea daffodil', 'Pancratium maritimum', 0.3, 0.5, rgb(0.98, 0.98, 0.96), ['summer', 'autumn'], 'shore'),
  thyme: cushion('Conehead thyme', 'Thymbra capitata', 0.2, 0.4, rgb(0.75, 0.4, 0.8), ['summer'], 'field'),
  crownanemone: flower('Crown anemone', 'Anemone coronaria', 0.2, 0.4, rgb(0.85, 0.1, 0.12), ['spring'], 'field'),
  cyclamen: flower('Greek cyclamen', 'Cyclamen graecum', 0.1, 0.18, rgb(0.92, 0.55, 0.75), ['autumn'], 'wood'),
  ivycyclamen: flower('Ivy-leaved cyclamen', 'Cyclamen hederifolium', 0.08, 0.15, rgb(0.93, 0.66, 0.8), ['autumn'], 'wood'),
  seasquill: flower('Sea squill', 'Drimia maritima', 0.8, 1.4, rgb(0.95, 0.95, 0.92), ['autumn'], 'meadow', {spike: 1}),
  borage: flower('Borage', 'Borago officinalis', 0.3, 0.6, rgb(0.25, 0.35, 0.92), ['spring'], 'meadow'),
  /* the Sonoran desert */
  sandverbena: cushion('Desert sand verbena', 'Abronia villosa', 0.1, 0.25, rgb(0.85, 0.3, 0.72), ['spring'], 'field'),
  duneprimrose: flower('Dune evening primrose', 'Oenothera deltoides', 0.15, 0.35, rgb(0.98, 0.98, 0.95), ['spring'], 'meadow'),
  owlsclover: flower("Owl's clover", 'Castilleja exserta', 0.15, 0.35, rgb(0.8, 0.25, 0.6), ['spring'], 'field', {spike: 1}),
  globemallow: flower('Desert globemallow', 'Sphaeralcea ambigua', 0.5, 0.9, rgb(0.95, 0.45, 0.15), ['spring', 'summer'], 'meadow'),
  penstemon: flower("Parry's penstemon", 'Penstemon parryi', 0.5, 0.9, rgb(0.92, 0.35, 0.6), ['spring'], 'meadow', {spike: 1}),
  chicory: flower('Desert chicory', 'Rafinesquia neomexicana', 0.2, 0.4, rgb(0.97, 0.97, 0.95), ['spring'], 'meadow'),
  /* the tundra */
  avens: flower('Mountain avens', 'Dryas octopetala', 0.08, 0.16, rgb(0.97, 0.97, 0.92), ['summer'], 'meadow'),
  arcticavens: flower('Entire-leaved avens', 'Dryas integrifolia', 0.06, 0.13, rgb(0.97, 0.95, 0.84), ['summer'], 'meadow'),
  arcticlupine: flower('Arctic lupine', 'Lupinus arcticus', 0.25, 0.45, rgb(0.36, 0.32, 0.85), ['summer'], 'field', {spike: 1}),
  lousewort: flower('Woolly lousewort', 'Pedicularis lanata', 0.12, 0.25, rgb(0.9, 0.4, 0.66), ['summer'], 'meadow', {spike: 1}),
  riverbeauty: flower('River beauty', 'Chamaenerion latifolium', 0.2, 0.4, rgb(0.85, 0.25, 0.6), ['summer'], 'shore'),
  reindeerlichen: cushion('Reindeer lichen', 'Cladonia rangiferina', 0.06, 0.14, rgb(0.8, 0.82, 0.74), null, 'field'),
  /* what covers the ground between the tufts (floor: a world has those of its region, besides its handful of flowers;
     they are low, and show from near by) */
  haircap: cushion('Common haircap moss', 'Polytrichum commune', 0.04, 0.09, rgb(0.15, 0.3, 0.07), null, 'wood', {floor: 1}),
  fringemoss: cushion('Woolly fringe-moss', 'Racomitrium lanuginosum', 0.03, 0.08, rgb(0.5, 0.55, 0.42), null, 'meadow', {floor: 1}),
  whiteclover: cushion(
    'White clover', 'Trifolium repens', 0.06, 0.14, rgb(0.93, 0.92, 0.84), ['spring', 'summer', 'autumn'], 'meadow', {floor: 1}
  ),
  pussytoes: cushion(
    'Field pussytoes', 'Antennaria neglecta', 0.04, 0.12, rgb(0.9, 0.88, 0.8), ['spring', 'summer', 'autumn'], 'meadow', {
      floor: 1, shift: {summer: {fl: 'none', col: rgb(0.3, 0.36, 0.27)}, autumn: {fl: 'none', col: rgb(0.32, 0.35, 0.26)}}
    }
  ),
  silverweed: cushion(
    'Silverweed', 'Potentilla anserina', 0.05, 0.12, rgb(0.97, 0.85, 0.1), ['spring', 'summer', 'autumn'], 'shore', {
      floor: 1, shift: {autumn: {fl: 'none', col: rgb(0.24, 0.3, 0.16)}}
    }
  ),
  daisy: cushion('Common daisy', 'Bellis perennis', 0.04, 0.1, rgb(0.96, 0.96, 0.93), ['spring', 'summer', 'autumn'], 'meadow', {floor: 1}),
  plantain: cushion(
    'Ribwort plantain', 'Plantago lanceolata', 0.1, 0.25, rgb(0.42, 0.36, 0.24), ['spring', 'summer', 'autumn'], 'meadow', {floor: 1}
  ),
  woodsorrel: cushion(
    'Wood sorrel', 'Oxalis acetosella', 0.05, 0.1, rgb(0.95, 0.93, 0.94), ['spring', 'summer', 'autumn'], 'wood', {
      floor: 1, shift: {summer: {fl: 'none', col: rgb(0.14, 0.33, 0.08)}, autumn: {fl: 'none', col: rgb(0.17, 0.3, 0.08)}}
    }
  ),
  crowberry: cushion('Crowberry', 'Empetrum nigrum', 0.08, 0.2, rgb(0.04, 0.04, 0.06), null, 'meadow', {floor: 1}),
  dwarfwillow: cushion(
    'Dwarf willow', 'Salix herbacea', 0.02, 0.06, rgb(0.3, 0.45, 0.12), ['spring', 'summer', 'autumn'], 'meadow', {floor: 1}
  ),
  woodmoss: cushion('Glittering wood-moss', 'Hylocomium splendens', 0.04, 0.1, rgb(0.4, 0.45, 0.12), null, 'wood', {floor: 1}),
  strawberry: cushion(
    'Wild strawberry', 'Fragaria vesca', 0.06, 0.15, rgb(0.85, 0.1, 0.08), ['spring', 'summer', 'autumn'], 'wood', {
      floor: 1, shift: {spring: {fl: 'cups', col: rgb(0.95, 0.95, 0.9)}, autumn: {fl: 'none', col: rgb(0.13, 0.26, 0.06)}}
    }
  ),
  /* fungi (fungi.js: where each stands) */
  puffball: fungus('Giant puffball', 'Calvatia gigantea', 0.18, 0.45, rgb(0.92, 0.89, 0.8), ['summer', 'autumn'], 'meadow'),
  fairyring: fungus('Fairy ring champignon', 'Marasmius oreades', 0.04, 0.08, rgb(0.74, 0.52, 0.3), ['summer', 'autumn'], 'meadow'),
  flyagaric: fungus('Fly agaric', 'Amanita muscaria', 0.1, 0.24, rgb(0.82, 0.07, 0.025), ['autumn'], 'wood'),
  bistort: flower('Alpine bistort', 'Bistorta vivipara', 0.1, 0.25, rgb(0.95, 0.9, 0.92), ['summer'], 'meadow', {spike: 1}),
  /* Japan */
  nanohana: flower('Field mustard', 'Brassica rapa', 0.6, 1, rgb(0.98, 0.86, 0.08), ['spring'], 'field'),
  kikyo: flower('Balloon flower', 'Platycodon grandiflorus', 0.4, 0.7, rgb(0.42, 0.3, 0.85), ['summer', 'autumn'], 'meadow'),
  katakuri: flower('Katakuri', 'Erythronium japonicum', 0.12, 0.2, rgb(0.85, 0.5, 0.8), ['spring'], 'wood'),
  jprimrose: flower('Japanese primrose', 'Primula japonica', 0.3, 0.5, rgb(0.85, 0.2, 0.5), ['spring', 'summer'], 'shore'),
  ominaeshi: flower('Golden lace', 'Patrinia scabiosifolia', 0.7, 1.1, rgb(0.95, 0.82, 0.1), ['autumn', 'summer'], 'field'),
  kisuge: flower('Nikko daylily', 'Hemerocallis esculenta', 0.5, 0.8, rgb(0.98, 0.75, 0.1), ['summer'], 'field'),
  mizubasho: flower('Asian skunk cabbage', 'Lysichiton camtschatcensis', 0.25, 0.45, rgb(0.98, 0.98, 0.96), ['spring'], 'shore'),
  nogiku: flower('Wild chrysanthemum', 'Chrysanthemum indicum', 0.3, 0.6, rgb(0.97, 0.82, 0.1), ['autumn'], 'meadow'),
  /* the Great Plains */
  coneflower: flower('Narrow-leaved coneflower', 'Echinacea angustifolia', 0.4, 0.7, rgb(0.85, 0.45, 0.7), ['summer'], 'field'),
  blazingstar: flower('Dotted blazing star', 'Liatris punctata', 0.3, 0.6, rgb(0.7, 0.3, 0.8), ['summer', 'autumn'], 'meadow', {spike: 1}),
  prairiesmoke: flower('Prairie smoke', 'Geum triflorum', 0.2, 0.4, rgb(0.85, 0.45, 0.55), ['spring'], 'meadow'),
  blanketflower: flower('Blanketflower', 'Gaillardia aristata', 0.35, 0.6, rgb(0.95, 0.4, 0.08), ['summer'], 'field'),
  pasque: flower('Prairie crocus', 'Pulsatilla nuttalliana', 0.1, 0.22, rgb(0.7, 0.6, 0.9), ['spring'], 'field'),
  bergamot: flower('Wild bergamot', 'Monarda fistulosa', 0.5, 0.9, rgb(0.75, 0.5, 0.85), ['summer'], 'meadow'),
  smoothaster: flower('Smooth blue aster', 'Symphyotrichum laeve', 0.4, 0.8, rgb(0.5, 0.45, 0.9), ['autumn'], 'meadow'),
  /* the Alps */
  gentian: flower('Stemless gentian', 'Gentiana acaulis', 0.06, 0.14, rgb(0.1, 0.2, 0.9), ['spring', 'summer'], 'field'),
  alpinepasque: flower('Alpine pasqueflower', 'Pulsatilla alpina', 0.2, 0.4, rgb(0.97, 0.97, 0.94), ['spring', 'summer'], 'meadow'),
  arnica: flower('Arnica', 'Arnica montana', 0.3, 0.55, rgb(0.98, 0.75, 0.08), ['summer'], 'meadow'),
  edelweiss: flower('Edelweiss', 'Leontopodium nivale', 0.08, 0.18, rgb(0.92, 0.92, 0.86), ['summer'], 'meadow'),
  alpineaster: flower('Alpine aster', 'Aster alpinus', 0.12, 0.25, rgb(0.6, 0.45, 0.9), ['summer'], 'meadow'),
  crocus: flower('Spring crocus', 'Crocus vernus', 0.08, 0.14, rgb(0.75, 0.6, 0.92), ['spring'], 'field'),
  forgetmenot: flower('Alpine forget-me-not', 'Myosotis alpestris', 0.1, 0.22, rgb(0.3, 0.5, 0.95), ['spring', 'summer'], 'meadow'),
  yellowgentian: flower('Great yellow gentian', 'Gentiana lutea', 0.8, 1.4, rgb(0.97, 0.85, 0.15), ['summer'], 'meadow', {spike: 1}),
  bellflower: flower('Bearded bellflower', 'Campanula barbata', 0.15, 0.3, rgb(0.55, 0.6, 0.95), ['summer'], 'meadow'),
  /* the mangrove */
  seapurslane: cushion('Sea purslane', 'Sesuvium portulacastrum', 0.08, 0.2, rgb(0.75, 0.25, 0.4), null, 'shore'),
  /* under water: sea grass in meadows of its own colour, and what lies and sits on the floor */
  turtlegrass: grass('Pacific turtle grass', 'Thalassia hemprichii', 0.3, 0.7, {col: rgb(0.1, 0.4, 0.12), where: 'field'}),
  paddleweed: grass('Paddle weed', 'Halophila ovalis', 0.07, 0.15, {col: rgb(0.16, 0.42, 0.13), where: 'field'}),
  fernseagrass: grass('Fern seagrass', 'Halophila spinulosa', 0.16, 0.32, {col: rgb(0.12, 0.34, 0.1), where: 'field'}),
  surfgrass: grass('Surfgrass', 'Phyllospadix torreyi', 0.5, 1.1, {col: rgb(0.15, 0.5, 0.15), where: 'field'}),
  halimeda: cushion('Halimeda', 'Halimeda opuntia', 0.1, 0.24, rgb(0.3, 0.56, 0.16), null, 'field'),
  mushroomcoral: cushion('Mushroom coral', 'Fungia fungites', 0.1, 0.2, rgb(0.62, 0.46, 0.3), null, 'meadow'),
  corallinepink: cushion('Pink coralline alga', 'Porolithon onkodes', 0.05, 0.12, rgb(0.82, 0.5, 0.62), null, 'field'),
  giantclam: flower('Giant clam', 'Tridacna gigas', 0.2, 0.4, rgb(0.15, 0.5, 0.75), null, 'meadow'),
  featherstar: flower('Feather star', 'Comaster schlegelii', 0.2, 0.4, rgb(0.92, 0.76, 0.1), null, 'meadow'),
  bluestar: flower('Blue sea star', 'Linckia laevigata', 0.06, 0.12, rgb(0.1, 0.3, 0.9), null, 'meadow'),
  strawberryanemone: cushion('Strawberry anemone', 'Corynactis californica', 0.06, 0.14, rgb(0.9, 0.3, 0.45), null, 'field'),
  calliarthron: cushion('Coralline alga', 'Calliarthron tuberculosum', 0.08, 0.18, rgb(0.75, 0.5, 0.62), null, 'field'),
  purpleurchin: flower('Purple sea urchin', 'Strongylocentrotus purpuratus', 0.08, 0.16, rgb(0.5, 0.2, 0.7), null, 'meadow'),
  redurchin: flower('Red sea urchin', 'Mesocentrotus franciscanus', 0.12, 0.24, rgb(0.6, 0.1, 0.1), null, 'meadow'),
  ochrestar: flower('Ochre sea star', 'Pisaster ochraceus', 0.08, 0.16, rgb(0.85, 0.45, 0.15), null, 'meadow'),
  batstar: flower('Bat star', 'Patiria miniata', 0.06, 0.12, rgb(0.9, 0.35, 0.15), null, 'meadow'),
  yellowzoanthid: cushion('Yellow cluster anemone', 'Parazoanthus axinellae', 0.06, 0.14, rgb(0.95, 0.75, 0.1), null, 'field', {tint: 0.05}),
  purplestar: flower('Purple sea star', 'Ophidiaster ophidianus', 0.06, 0.12, rgb(0.6, 0.15, 0.3), null, 'meadow'),
  longspine: flower('Long-spined sea urchin', 'Centrostephanus longispinus', 0.12, 0.24, rgb(0.2, 0.08, 0.25), null, 'meadow')
});

/* four-legged animals: size is the height at the shoulder; the rest are shares of it (len: the body, deep: its depth,
   leg, neck, na: how high the neck is carried, head). coat and coat2 are the two pigments of the body: where they
   differ much the coat is patched or striped. What shows from near by only: mark (stripe, spot or patch: the marks of
   the coat, in coat2), ear (how long, 1 is a deer's), ruff (the mane of a male), fleck (the few dark spots of a lynx;
   bars: on its legs too), muz (a pale muzzle and chin), scut (a hare's tail, dark on top), face (the bare skin of a
   monkey's face and seat), mask (a raccoon dog's dark eye patches, back stripe and chest), saddle (the pale patch on a
   muskox's back), legc (legs of another colour), flank (the dark band along the side of a springbok and a gemsbok),
   belly (its white below that band, where coat2 is not white).
   wint: its coat in winter, where that turns white (the mountain hare).
   mouse: a fox that hunts mice and lemmings by ear: it stands and listens, then leaps and comes down on them nose first
   (beasts.js). In winter: lichen, it scrapes the snow off lichen (the reindeer); bare, it grazes where the wind has
   blown the ground bare (the muskox). shift: what is otherwise in a season, under snow or in one region (asThere, below).
   eats: browse (the leaves and twigs of trees and shrubs: a moose, the
   chital of the Sundarbans that eat what the monkeys drop of the keora trees) or wood (what lies on the floor of a
   wood: a boar's roots and mast); the rest graze, but for the hunters (hunt) and nograze kinds. A wader: size is its
   height as it stands (a small one's: its length, bill to tail); its frame is in waders.js, by its genus. two: where
   col2 is (neck, head, wing, flight: the long feathers, belly, back, bustle, tail, thigh); bill, face (bare skin),
   crown, plume (a crest), prim (the long feathers of the wing), feet: colours of its own; stripe (a crane's, white down
   its dark neck), streak, fleck, spangle, patch, brow (marks that show from near by), fem and fem2 (a hen unlike the
   cock): waders.js, plumage.
   A bird on the water: size is its length, bill to tail; its frame is in swimmers.js, by its genus (straight: a swan
   that holds its neck straight, upbill: a bill held a little up, fr: what its frame has of its own). col is its flanks,
   col2 its head; the rest of its plumage is named there (swimmers.js, plumage). fem: where the duck looks unlike the
   drake, her plumage (femh her head, femb her bill, femp: what else she has of her own, by the names of the drake's).
   */
/* HOW FAST A BIRD FLIES, metres a second through the air, by its genus: the pace it travels at, or at which it circles
   on warm air. Geese, pigeons and cormorants fly at 15 to 20, gulls, terns, herons, songbirds, swifts and the birds of
   prey at 9 to 13 (radar tracks of 138 kinds: Alerstam and others, PLoS Biology 2007; the rest from what is known of
   each kind). A falcon here circles, at 12 (it travels at 15). A genus not named flies at 12. Here and not in
   fliers.js, because the world needs it too: where a flock is as the world opens (begin in world.js) */
const AIR = {
  Anser: 17, Branta: 17, Grus: 15, Antigone: 15, Phalacrocorax: 15, Microcarbo: 14, Zenaida: 15, Psittacula: 15, Morus: 15, Sula: 14,
  Phoeniconaias: 14, Terathopius: 14, Pelecanus: 13, Aquila: 13, Larus: 12, Falco: 12, Stercorarius: 12,
  Tachymarptis: 12, Vanellus: 11, Quelea: 12, Phaethon: 12, Calonectris: 12, Plectrophenax: 12, Agelaius: 12,
  Macronectes: 15, Pagodroma: 12, Daption: 12, Oceanites: 10, Leucocarbo: 15, Chionis: 13,
  Haliaeetus: 12, Pandion: 12, Gypaetus: 12, Icthyophaga: 12, Corvus: 11.5, Leucophaeus: 11, Chroicocephalus: 11,
  Apus: 11, Sturnus: 11, Ardea: 11, Merops: 11, Pyrrhocorax: 11, Gyps: 11, Ciconia: 11, Sterna: 10.5,
  Onychoprion: 10.5, Buteo: 10.5, Anous: 10, Hirundo: 10, Thalasseus: 10.5, Gymnogyps: 13, Urile: 15,
  Cathartes: 10, Fregata: 10, Parabuteo: 10, Bubo: 10,
  /* what flies at night: an owl that quarters the ground some 5, a nightjar 7, a small bat 5 (4 to 7 as it hunts), a
     free-tailed bat and the great fruit bats 10 */
  Tyto: 5, Strix: 6, Caprimulgus: 7, Chordeiles: 8, Pipistrellus: 5, Tadarida: 10, Eidolon: 10, Pteropus: 9, Noctilio: 6,
  Haliastur: 10, Circus: 8, Pastor: 11, Melanocorypha: 10, Alauda: 10, Ichthyaetus: 12, Milvus: 9.5, Gygis: 9, Nipponoluciola: 0.5,
  /* pigeons and auks are fast for their size, martins and marsh terns slow */
  Columba: 16, Patagioenas: 16, Ducula: 15, Streptopelia: 14, Spilopelia: 13, Trichoglossus: 14, Uria: 18, Alle: 15, Coloeus: 12.5,
  Turdus: 12.5, Fulmarus: 13, Ardenna: 13, Delichon: 10, Progne: 10, Tachycineta: 10, Petrochelidon: 10, Ptyonoprogne: 10,
  Chlidonias: 9,
  Coracopsis: 11, Agapornis: 13, Falculea: 10, Dicrurus: 9, Foudia: 10, Upupa: 8, Phedina: 10, Polyboroides: 9,
  Ara: 15, Amazona: 13, Brotogeris: 14, Cacicus: 11, Hydropsalis: 7, Busarellus: 10,
  Anodorhynchus: 15, Ramphastos: 11, Myiopsitta: 14, Rynchops: 10, Phaetusa: 10.5, Nannopterum: 15, Rostrhamus: 9,
  Pterocles: 17, Torgos: 11, Melierax: 10, Philetairus: 10, Onychognathus: 11,
  Melopsittacus: 13, Eolophus: 13, Cacatua: 13, Calyptorhynchus: 11, Nymphicus: 15, Taeniopygia: 11, Eurostopodus: 7,
  Enicognathus: 14, Leistes: 11, Caracara: 11,
  Vultur: 14, Geranoaetus: 11, Orochelidon: 10, Systellura: 7, Spinus: 11,
  Elanoides: 9.5,
  Fratercula: 17, Buceros: 11, Anthracoceros: 11, Aerodramus: 11, Spilornis: 10,
  Diomedea: 15, Thalassarche: 14, Phoebetria: 14, Procellaria: 13, Pachyptila: 12, Bulweria: 11, Puffinus: 13, Hydrobates: 10,
  Promerops: 9, Nectarinia: 10, Cinnyris: 10, Ploceus: 11, Euplectes: 10, Cecropis: 10,
  Nestor: 12, Hemiphaga: 15, Prosthemadera: 11, Anthornis: 10, Rhipidura: 6
};
export const flightPace = def => AIR[def.latin.split(' ')[0]] || 12;
export const FAUNA = {
  moose: quad('Moose', 'Alces alces', 2.0, [1, 2], 'shore', rgb(0.065, 0.045, 0.035), rgb(0.1, 0.075, 0.055), {
    len: 1.2, deep: 0.52, leg: 0.6, neck: 0.36, na: 0.3, head: 0.44, hump: 0.14, antler: 'palm', legc: rgb(0.28, 0.25, 0.22),
    groups: [1, 2], eats: 'browse'
  }),
  reindeer: quad('Reindeer', 'Rangifer tarandus', 1.2, [6, 16], 'meadow', rgb(0.2, 0.16, 0.13), rgb(0.5, 0.46, 0.4), {
    antler: 'branch', pale: 1, lichen: 1, groups: [1, 2]
  }),
  caribou: quad('Caribou', 'Rangifer tarandus', 1.25, [10, 28], 'meadow', rgb(0.2, 0.16, 0.13), rgb(0.52, 0.48, 0.42), {
    antler: 'branch', pale: 1, lichen: 1, groups: [1, 3], spread: 1.4
  }),
  reddeer: quad('Red deer', 'Cervus elaphus', 1.3, [4, 10], 'meadow', rgb(0.3, 0.15, 0.07), rgb(0.36, 0.2, 0.1), {
    antler: 'branch', groups: [1, 2], shift: {snow: {eats: 'browse'}}
  }),
  fallow: quad('Fallow deer', 'Dama dama', 0.95, [4, 9], 'meadow', rgb(0.36, 0.2, 0.09), rgb(0.62, 0.5, 0.38), {
    antler: 'branch', mark: 'spot', groups: [1, 2]
  }),
  sika: quad('Sika deer', 'Cervus nippon', 0.9, [3, 8], 'meadow', rgb(0.34, 0.18, 0.08), rgb(0.6, 0.48, 0.36), {
    antler: 'branch', mark: 'spot', groups: [1, 2], shift: {snow: {eats: 'browse'}}
  }),
  pony: quad('Exmoor pony', 'Equus ferus caballus', 1.3, [4, 9], 'meadow', rgb(0.2, 0.1, 0.05), rgb(0.3, 0.17, 0.08), {
    len: 1.3, deep: 0.52, neck: 0.5, na: 0.75, head: 0.42, mane: rgb(0.05, 0.04, 0.04), tail: 1, muz: rgb(0.36, 0.25, 0.15),
    ring: rgb(0.32, 0.2, 0.11), groups: [1, 1]
  }),
  camargue: quad(
    'Camargue horse', 'Equus ferus caballus', 1.4, [4, 9], 'shore', rgb(0.8, 0.78, 0.72), rgb(0.66, 0.64, 0.6),
    {len: 1.3, deep: 0.5, neck: 0.5, na: 0.75, head: 0.42, mane: rgb(0.7, 0.68, 0.62), tail: 1, muz: rgb(0.3, 0.27, 0.26), groups: [1, 1]}
  ),
  elephant: quad(
    'African elephant', 'Loxodonta africana', 3.1, [3, 7], 'meadow', rgb(0.19, 0.17, 0.16), rgb(0.26, 0.23, 0.21),
    {
      len: 1.15, deep: 0.66, leg: 0.44, neck: 0.1, na: 0.15, head: 0.42, trunk: 1, ears: 1, thick: 1, groups: [1, 2],
      shift: {dry: {eats: 'browse'}}
    }
  ),
  zebra: quad('Plains zebra', 'Equus quagga', 1.35, [6, 14], 'meadow', rgb(0.78, 0.76, 0.72), rgb(0.05, 0.05, 0.05), {
    len: 1.1, deep: 0.5, neck: 0.5, na: 0.7, head: 0.42, mane: rgb(0.08, 0.08, 0.08), tail: 1, mark: 'stripe', groups: [1, 2]
  }),
  wildebeest: quad(
    'Blue wildebeest',
    'Connochaetes taurinus',
    1.35,
    [9, 22],
    'meadow',
    rgb(0.2, 0.19, 0.19),
    rgb(0.13, 0.12, 0.12),
    {
      deep: 0.5, neck: 0.3, na: 0.25, head: 0.42, hump: 0.2, horn: 1, tail: 1, mane: rgb(0.035, 0.032, 0.03),
      beard: rgb(0.4, 0.38, 0.33), groups: [1, 2], spread: 1.3
    }
  ),
  gazelle: quad(
    "Thomson's gazelle", 'Eudorcas thomsonii', 0.7, [6, 14], 'meadow', rgb(0.6, 0.38, 0.17), rgb(0.86, 0.8, 0.7),
    {horn: 1, pale: 1, groups: [1, 2]}
  ),
  bison: quad('American bison', 'Bison bison', 1.85, [6, 16], 'meadow', rgb(0.09, 0.055, 0.035), rgb(0.17, 0.1, 0.06), {
    len: 1.3, deep: 0.6, leg: 0.42, neck: 0.2, na: -0.15, head: 0.4, hump: 0.3, horn: 1, groups: [1, 2], spread: 1.3
  }),
  pronghorn: quad(
    'Pronghorn', 'Antilocapra americana', 0.95, [4, 10], 'meadow', rgb(0.56, 0.36, 0.17), rgb(0.88, 0.82, 0.72),
    {horn: 1, pale: 1, groups: [1, 2]}
  ),
  elk: quad('Elk', 'Cervus canadensis', 1.5, [4, 9], 'meadow', rgb(0.42, 0.3, 0.17), rgb(0.5, 0.38, 0.24), {
    antler: 'branch', darkneck: rgb(0.13, 0.08, 0.05), groups: [1, 2]
  }),
  muskox: quad('Muskox', 'Ovibos moschatus', 1.3, [4, 9], 'meadow', rgb(0.065, 0.045, 0.035), rgb(0.11, 0.08, 0.055), {
    len: 1.35, deep: 0.72, leg: 0.3, neck: 0.2, na: -0.1, head: 0.36, hump: 0.2, horn: 1, thick: 1, bare: 1, legc: rgb(0.46, 0.42, 0.36),
    saddle: rgb(0.34, 0.28, 0.19), muz: rgb(0.42, 0.39, 0.34), groups: [1, 2]
  }),
  polarbear: quad('Polar bear', 'Ursus maritimus', 1.4, [1, 2], 'shore', rgb(0.86, 0.84, 0.76), rgb(0.76, 0.73, 0.64), {
    len: 1.5, deep: 0.6, leg: 0.42, neck: 0.34, na: 0.1, head: 0.36, thick: 1, groups: [1, 1]
  }),
  brownbear: quad('Brown bear', 'Ursus arctos', 1.25, [1, 2], 'shore', rgb(0.2, 0.11, 0.06), rgb(0.28, 0.17, 0.09), {
    len: 1.4, deep: 0.64, leg: 0.4, neck: 0.26, na: 0.1, head: 0.36, thick: 1, hump: 0.1, groups: [1, 1]
  }),
  arcticfox: quad('Arctic fox', 'Vulpes lagopus', 0.3, [1, 2], 'meadow', rgb(0.84, 0.84, 0.82), rgb(0.72, 0.72, 0.7), {
    len: 1.5, deep: 0.42, leg: 0.5, neck: 0.3, na: 0.3, head: 0.36, brush: 1, ear: 0.8, nograze: 1, mouse: 1, groups: [1, 2]
  }),
  coyote: quad('Coyote', 'Canis latrans', 0.62, [1, 3], 'meadow', rgb(0.42, 0.33, 0.22), rgb(0.56, 0.47, 0.34), {
    len: 1.45, deep: 0.4, leg: 0.56, neck: 0.32, na: 0.35, head: 0.36, brush: 1, groups: [1, 1]
  }),
  bighorn: quad(
    'Desert bighorn sheep', 'Ovis canadensis nelsoni', 1.0, [3, 8], 'crag', rgb(0.4, 0.29, 0.2), rgb(0.56, 0.45, 0.34),
    {deep: 0.52, neck: 0.3, na: 0.6, horn: 2, pale: 1, groups: [1, 2], needs: 'crag'}
  ),
  muledeer: quad(
    'Mule deer', 'Odocoileus hemionus', 1.0, [2, 6], 'meadow', rgb(0.36, 0.27, 0.19), rgb(0.48, 0.38, 0.28),
    {antler: 'branch', pale: 1, groups: [1, 1], eats: 'browse'}
  ),
  krikri: quad('Wild goat', 'Capra aegagrus', 0.8, [3, 8], 'meadow', rgb(0.4, 0.3, 0.2), rgb(0.2, 0.14, 0.1), {
    deep: 0.5, neck: 0.3, na: 0.6, horn: 2, groups: [1, 2], eats: 'browse'
  }),
  /* birds on the wing, in flocks (flock), and the large birds that soar (soarer): span is the wing span; vee: they fly
     in a V, swirl: they wheel in a cloud, else a loose crowd; glide: how much of the time they sail. How fast each
     flies is in AIR above. passes: the seasons in which it travels through, in long lines high up, and is gone
     (passage.js); passing: it is never seen on the wing here but so. Their frame (fliers.js, by genus) says how they are built and fly. Their plumage: col the
     back and the upper wing, under the belly and the lining of the wing below, fore the upper wing along its front
     edge, flight the long feathers of the wing (flightu: from below, where they differ), tip the tips of the long
     feathers of the hand, head and tailc (or pale for both), face (bare skin of the head), bill, billtip, legc, carpal
     (a dark patch at the wrist below) */
  gull: flock('Herring gull', 'Larus argentatus', 1.4, [8, 20], rgb(0.62, 0.65, 0.7), {
    under: rgb(0.93, 0.93, 0.92), head: rgb(0.94, 0.94, 0.93), tailc: rgb(0.94, 0.94, 0.93), flightu: rgb(0.82, 0.83, 0.84),
    bill: rgb(0.9, 0.75, 0.2), tip: rgb(0.08, 0.08, 0.09), glide: 0.55, groups: [1, 2]
  }),
  yellowgull: flock('Yellow-legged gull', 'Larus michahellis', 1.4, [8, 18], rgb(0.55, 0.58, 0.62), {
    under: rgb(0.93, 0.93, 0.92), head: rgb(0.94, 0.94, 0.93), tailc: rgb(0.94, 0.94, 0.93), flightu: rgb(0.8, 0.81, 0.82),
    bill: rgb(0.92, 0.8, 0.15), tip: rgb(0.36, 0.38, 0.42), glide: 0.55, groups: [1, 2]
  }),
  tern: flock('Arctic tern', 'Sterna paradisaea', 0.8, [10, 24], rgb(0.9, 0.9, 0.9), {
    tip: rgb(0.6, 0.62, 0.66), glide: 0.3, groups: [1, 2], when: ['summer', 'autumn']
  }),
  whitetern: flock('White tern', 'Gygis alba', 0.75, [8, 20], rgb(0.95, 0.95, 0.95), {glide: 0.3, groups: [1, 2]}),
  swift: flock('Common swift', 'Apus apus', 0.44, [16, 40], rgb(0.05, 0.045, 0.045), {glide: 0.5, swirl: 1, alt: [10, 30]}),
  greylag: flock('Greylag goose', 'Anser anser', 1.6, [9, 21], rgb(0.4, 0.36, 0.32), {
    fore: rgb(0.54, 0.55, 0.56), under: rgb(0.6, 0.57, 0.52), flight: rgb(0.22, 0.2, 0.19), flightu: rgb(0.42, 0.42, 0.42),
    head: rgb(0.44, 0.4, 0.35), bill: rgb(0.92, 0.55, 0.4), tip: rgb(0.14, 0.12, 0.11), vee: 1, passes: ['spring', 'autumn'], alt: [26, 48]
  }),
  beangoose: flock('Taiga bean goose', 'Anser fabalis', 1.6, [9, 21], rgb(0.34, 0.29, 0.24), {
    under: rgb(0.55, 0.5, 0.44), flight: rgb(0.18, 0.16, 0.14), flightu: rgb(0.32, 0.3, 0.28), head: rgb(0.3, 0.26, 0.22),
    bill: rgb(0.3, 0.18, 0.08), tip: rgb(0.12, 0.1, 0.09), vee: 1, passes: ['spring', 'autumn'], alt: [26, 48]
  }),
  canadagoose: flock('Canada goose', 'Branta canadensis', 1.7, [9, 23], rgb(0.36, 0.3, 0.24), {
    under: rgb(0.62, 0.57, 0.5), flight: rgb(0.15, 0.12, 0.1), flightu: rgb(0.3, 0.27, 0.24), head: rgb(0.05, 0.05, 0.05),
    tailc: rgb(0.08, 0.07, 0.07), bill: rgb(0.06, 0.06, 0.06), tip: rgb(0.06, 0.05, 0.05), vee: 1, passes: ['spring', 'autumn'], alt: [26, 48]
  }),
  snowgoose: flock('Snow goose', 'Anser caerulescens', 1.5, [14, 34], rgb(0.93, 0.93, 0.93), {
    bill: rgb(0.9, 0.55, 0.55), tip: rgb(0.06, 0.06, 0.06), vee: 1, passes: ['spring', 'autumn'], alt: [24, 46], groups: [1, 2]
  }),
  pelican: flock('Brown pelican', 'Pelecanus occidentalis', 2.1, [5, 11], rgb(0.3, 0.25, 0.2), {
    tip: rgb(0.16, 0.13, 0.11), vee: 1, glide: 0.7, alt: [4, 9]
  }),
  flamingoflight: flock('Lesser flamingo', 'Phoeniconaias minor', 1.0, [14, 30], rgb(0.95, 0.55, 0.56), {
    fore: rgb(0.86, 0.25, 0.3), under: rgb(0.9, 0.42, 0.48), flight: rgb(0.06, 0.05, 0.05), bill: rgb(0.75, 0.25, 0.3),
    billtip: rgb(0.06, 0.05, 0.05), legc: rgb(0.85, 0.35, 0.4), tip: rgb(0.1, 0.06, 0.06), vee: 1, alt: [14, 26]
  }),
  /* the cranes on their way, neck and legs stretched out: they only pass over (passing), in the seasons they travel
     through a region (when); passage.js says when a line of them comes. On the ground they are the waders below */
  craneflight: flock('Common crane', 'Grus grus', 2.2, [7, 17], rgb(0.5, 0.5, 0.52), {
    under: rgb(0.56, 0.56, 0.58), flight: rgb(0.08, 0.08, 0.09), head: rgb(0.14, 0.14, 0.15), bill: rgb(0.45, 0.42, 0.38),
    stripe: rgb(0.88, 0.88, 0.86), cap: rgb(0.6, 0.13, 0.1), legc: rgb(0.1, 0.1, 0.1), vee: 1, alt: [34, 60], passing: 1,
    when: ['spring', 'autumn'], passes: ['spring', 'autumn']
  }),
  sandhillflight: flock('Sandhill crane', 'Antigone canadensis', 1.9, [7, 17], rgb(0.47, 0.45, 0.42), {
    under: rgb(0.55, 0.54, 0.51), flight: rgb(0.27, 0.26, 0.25), flightu: rgb(0.4, 0.39, 0.38), head: rgb(0.55, 0.53, 0.5),
    tip: rgb(0.14, 0.14, 0.14), cap: rgb(0.62, 0.12, 0.1), bill: rgb(0.15, 0.14, 0.14), legc: rgb(0.1, 0.1, 0.1), vee: 1,
    alt: [34, 60], passing: 1,
    when: ['spring', 'autumn'], passes: ['spring', 'autumn']
  }),
  whitenapedflight: flock('White-naped crane', 'Antigone vipio', 2.05, [5, 11], rgb(0.36, 0.37, 0.4), {
    fore: rgb(0.7, 0.71, 0.74), under: rgb(0.3, 0.31, 0.34), flight: rgb(0.1, 0.1, 0.11), head: rgb(0.93, 0.93, 0.92),
    stripe: rgb(0.3, 0.31, 0.34), face: rgb(0.7, 0.16, 0.12), bill: rgb(0.6, 0.6, 0.5), legc: rgb(0.8, 0.45, 0.5), vee: 1, alt: [34, 60], passing: 1, when: ['autumn'],
    passes: ['autumn']
  }),
  /* birds that sail on the air above the land */
  vulture: soarer('White-backed vulture', 'Gyps africanus', 2.2, rgb(0.3, 0.24, 0.18), {
    under: rgb(0.74, 0.68, 0.58), flight: rgb(0.1, 0.08, 0.07), head: rgb(0.34, 0.32, 0.31), bill: rgb(0.12, 0.11, 0.1), n: [3, 7]
  }),
  turkeyvulture: soarer('Turkey vulture', 'Cathartes aura', 1.8, rgb(0.07, 0.06, 0.06), {
    under: rgb(0.07, 0.06, 0.06), flightu: rgb(0.52, 0.52, 0.54), face: rgb(0.66, 0.2, 0.15), head: rgb(0.6, 0.2, 0.15),
    bill: rgb(0.9, 0.88, 0.8), n: [2, 5]
  }),
  eagle: soarer('White-tailed eagle', 'Haliaeetus albicilla', 2.3, rgb(0.3, 0.23, 0.16), {
    head: rgb(0.72, 0.66, 0.55), tailc: rgb(0.93, 0.93, 0.9), bill: rgb(0.9, 0.8, 0.4), n: [1, 2], pale: rgb(0.8, 0.78, 0.7)
  }),
  baldeagle: soarer('Bald eagle', 'Haliaeetus leucocephalus', 2.1, rgb(0.1, 0.075, 0.06), {
    bill: rgb(0.95, 0.8, 0.2), n: [1, 2], pale: rgb(0.9, 0.9, 0.88)
  }),
  buzzard: soarer('Common buzzard', 'Buteo buteo', 1.25, rgb(0.26, 0.18, 0.12), {
    under: rgb(0.62, 0.52, 0.42), flightu: rgb(0.72, 0.7, 0.66), carpal: rgb(0.15, 0.1, 0.07), n: [1, 3]
  }),
  kite: soarer('Black kite', 'Milvus migrans', 1.5, rgb(0.17, 0.12, 0.09), {n: [2, 5]}),
  frigatebird: soarer('Magnificent frigatebird', 'Fregata magnificens', 2.3, rgb(0.04, 0.04, 0.045), {n: [2, 5]}),
  greatfrigate: soarer('Great frigatebird', 'Fregata minor', 2.15, rgb(0.055, 0.05, 0.05), {n: [2, 5], needs: 'sea'}),
  raven: soarer('Common raven', 'Corvus corax', 1.25, rgb(0.03, 0.03, 0.035), {
    fr: {
      tail: 'wedge', tl: 0.2, tw: 0.06, nl: 0.07, bk: 0.055, bkw: 0.022, hl: 0.065, ar: 0.42, c1: 0.21, c2: 0.1,
      fl: 0.075, af: 0.08, hb: 0.2
    },
    n: [1, 3]
  }),
  stork: soarer('White stork', 'Ciconia ciconia', 2.0, rgb(0.9, 0.9, 0.88), {
    flight: rgb(0.05, 0.05, 0.05), bill: rgb(0.85, 0.2, 0.1), legc: rgb(0.85, 0.25, 0.1), n: [2, 5], tip: rgb(0.05, 0.05, 0.05)
  }),
  hawk: soarer("Harris's hawk", 'Parabuteo unicinctus', 1.15, rgb(0.14, 0.08, 0.05), {n: [1, 3]}),
  /* birds that stand in the shallows */
  flamingo: wader('Greater flamingo', 'Phoenicopterus roseus', 1.35, [16, 40], rgb(0.97, 0.72, 0.72), {
    col2: rgb(0.95, 0.42, 0.45), legc: rgb(0.9, 0.45, 0.5), two: 'wing', prim: rgb(0.04, 0.035, 0.04), bill: rgb(0.92, 0.7, 0.7)
  }),
  lesserflamingo: wader('Lesser flamingo', 'Phoeniconaias minor', 1.0, [24, 60], rgb(0.96, 0.6, 0.62), {
    col2: rgb(0.92, 0.32, 0.4), legc: rgb(0.8, 0.25, 0.3), groups: [1, 2], two: 'wing', prim: rgb(0.04, 0.035, 0.04),
    bill: rgb(0.45, 0.1, 0.14)
  }),
  amflamingo: wader('American flamingo', 'Phoenicopterus ruber', 1.3, [12, 30], rgb(0.96, 0.4, 0.34), {
    col2: rgb(0.9, 0.22, 0.2), legc: rgb(0.9, 0.4, 0.4), two: 'wing', prim: rgb(0.04, 0.035, 0.04), bill: rgb(0.95, 0.82, 0.72)
  }),
  heron: wader('Grey heron', 'Ardea cinerea', 0.95, [1, 2], rgb(0.5, 0.52, 0.56), {
    col2: rgb(0.82, 0.82, 0.84), legc: rgb(0.3, 0.28, 0.2), groups: [1, 3], two: 'neck', plume: rgb(0.04, 0.04, 0.05),
    bill: rgb(0.85, 0.7, 0.3)
  }),
  egret: wader('Great egret', 'Ardea alba', 0.95, [2, 5], rgb(0.95, 0.95, 0.93), {
    legc: rgb(0.06, 0.06, 0.06), groups: [1, 2], bill: rgb(0.88, 0.72, 0.2)
  }),
  nightheron: wader('Black-crowned night heron', 'Nycticorax nycticorax', 0.5, [2, 6], rgb(0.6, 0.62, 0.66), {
    col2: rgb(0.07, 0.09, 0.13), legc: rgb(0.72, 0.66, 0.3), groups: [1, 2], two: 'back', crown: rgb(0.06, 0.07, 0.1),
    plume: rgb(0.94, 0.94, 0.92), bill: rgb(0.08, 0.08, 0.09)
  }),
  crane: wader('Common crane', 'Grus grus', 1.15, [2, 7], rgb(0.5, 0.5, 0.52), {
    col2: rgb(0.1, 0.1, 0.11), legc: rgb(0.1, 0.1, 0.1), bustle: 1, hab: 'shore', groups: [1, 2], two: 'neck', crown: rgb(0.75, 0.08, 0.06),
    stripe: rgb(0.9, 0.9, 0.9), bill: rgb(0.45, 0.42, 0.38)
  }),
  redcrowned: wader('Red-crowned crane', 'Grus japonensis', 1.45, [2, 6], rgb(0.95, 0.95, 0.93), {
    col2: rgb(0.05, 0.05, 0.05), legc: rgb(0.1, 0.1, 0.1), bustle: 1, crown: rgb(0.85, 0.05, 0.05), hab: 'shore', groups: [1, 2],
    two: 'neck bustle', stripe: rgb(0.95, 0.95, 0.93), bill: rgb(0.5, 0.52, 0.4)
  }),
  sandhill: wader('Sandhill crane', 'Antigone canadensis', 1.15, [3, 9], rgb(0.45, 0.46, 0.48), {
    col2: rgb(0.47, 0.43, 0.39), legc: rgb(0.1, 0.1, 0.1), bustle: 1, crown: rgb(0.8, 0.08, 0.06), hab: 'shore', groups: [1, 2],
    two: 'wing', face: rgb(0.75, 0.12, 0.08), bill: rgb(0.15, 0.14, 0.14)
  }),
  crownedcrane: wader('Grey crowned crane', 'Balearica regulorum', 1.05, [2, 6], rgb(0.42, 0.42, 0.46), {
    col2: rgb(0.9, 0.88, 0.8), legc: rgb(0.1, 0.1, 0.1), bustle: 1, crown: rgb(0.9, 0.72, 0.2), hab: 'shore', two: 'wing',
    face: rgb(0.92, 0.9, 0.88), bill: rgb(0.12, 0.12, 0.12)
  }),
  whitestork: wader('White stork', 'Ciconia ciconia', 1.05, [2, 5], rgb(0.94, 0.94, 0.92), {
    col2: rgb(0.05, 0.05, 0.05), legc: rgb(0.85, 0.25, 0.1), hab: 'shore', two: 'flight', bill: rgb(0.85, 0.22, 0.1)
  }),
  /* birds on the water */
  muteswan: swimmer('Mute swan', 'Cygnus olor', 1.5, [2, 6], rgb(0.95, 0.95, 0.93), {
    bill: rgb(0.88, 0.38, 0.08), knob: rgb(0.03, 0.03, 0.03), feet: rgb(0.08, 0.08, 0.08)
  }),
  whooper: swimmer('Whooper swan', 'Cygnus cygnus', 1.5, [2, 7], rgb(0.95, 0.95, 0.93), {
    straight: 1, bill: rgb(0.92, 0.78, 0.12), tip: rgb(0.04, 0.04, 0.04), feet: rgb(0.08, 0.08, 0.08)
  }),
  trumpeter: swimmer('Trumpeter swan', 'Cygnus buccinator', 1.6, [2, 6], rgb(0.95, 0.95, 0.93), {
    straight: 1, bill: rgb(0.05, 0.05, 0.05), feet: rgb(0.08, 0.08, 0.08)
  }),
  loon: swimmer('Black-throated loon', 'Gavia arctica', 0.75, [1, 3], rgb(0.06, 0.06, 0.07), {
    col2: rgb(0.42, 0.44, 0.48), breast: rgb(0.12, 0.12, 0.13), back: rgb(0.05, 0.05, 0.06), throat: rgb(0.04, 0.04, 0.05),
    check: rgb(0.9, 0.9, 0.9), bill: rgb(0.08, 0.08, 0.08), eye: rgb(0.5, 0.05, 0.05), groups: [1, 2]
  }),
  mandarin: swimmer('Mandarin duck', 'Aix galericulata', 0.45, [3, 8], rgb(0.75, 0.55, 0.32), {
    col2: rgb(0.8, 0.45, 0.15),
    crown: rgb(0.12, 0.2, 0.14),
    brow: rgb(0.95, 0.93, 0.88),
    breast: rgb(0.32, 0.12, 0.22),
    back: rgb(0.2, 0.16, 0.13),
    sail: rgb(0.88, 0.45, 0.1),
    stern: rgb(0.25, 0.2, 0.17),
    crest: rgb(0.75, 0.35, 0.12),
    bill: rgb(0.8, 0.15, 0.12),
    fem: rgb(0.42, 0.4, 0.36),
    femh: rgb(0.42, 0.42, 0.43),
    femb: rgb(0.4, 0.36, 0.36),
    femp: {
      brow: rgb(0.95, 0.94, 0.9), mott: rgb(0.78, 0.75, 0.68), back: rgb(0.3, 0.28, 0.22), crest: rgb(0.4, 0.4, 0.41),
      stern: rgb(0.9, 0.9, 0.87), tip: rgb(0.85, 0.8, 0.7)
    },
    feet: rgb(0.85, 0.6, 0.3)
  }),
  eider: swimmer('Common eider', 'Somateria mollissima', 0.6, [5, 12], rgb(0.05, 0.05, 0.05), {
    col2: rgb(0.92, 0.92, 0.9), back: rgb(0.92, 0.92, 0.9), breast: rgb(0.92, 0.88, 0.8), crown: rgb(0.05, 0.05, 0.05),
    cheek: rgb(0.62, 0.78, 0.52), stern: rgb(0.05, 0.05, 0.05), bill: rgb(0.6, 0.66, 0.45), fem: rgb(0.24, 0.175, 0.12),
    femh: rgb(0.27, 0.205, 0.14), femb: rgb(0.34, 0.37, 0.3), femp: {mott: rgb(0.06, 0.04, 0.03), back: rgb(0.16, 0.115, 0.08)},
    feet: rgb(0.5, 0.5, 0.3), needs: 'sea'
  }),
  mallard: swimmer('Mallard', 'Anas platyrhynchos', 0.55, [3, 9], rgb(0.66, 0.65, 0.62), {
    col2: rgb(0.05, 0.28, 0.12),
    ring: rgb(0.95, 0.95, 0.93),
    breast: rgb(0.36, 0.16, 0.09),
    back: rgb(0.42, 0.38, 0.32),
    stern: rgb(0.04, 0.04, 0.04),
    tail: rgb(0.85, 0.85, 0.83),
    spec: rgb(0.12, 0.18, 0.62),
    bill: rgb(0.86, 0.78, 0.22),
    fem: rgb(0.41, 0.29, 0.165),
    femh: rgb(0.54, 0.42, 0.28),
    femb: rgb(0.7, 0.45, 0.14),
    femp: {
      crown: rgb(0.16, 0.11, 0.07), line: rgb(0.15, 0.1, 0.07), mott: rgb(0.13, 0.085, 0.045), back: rgb(0.27, 0.185, 0.105),
      tail: rgb(0.78, 0.72, 0.62), tip: rgb(0.25, 0.2, 0.14)
    },
    feet: rgb(0.95, 0.5, 0.1)
  }),
  /* in the sea: whales and dolphins (whales.js builds each on the frame of its genus). size is the length; col the
     back, col2 the belly, cape a darker back over the flank, flip the flippers (a humpback's pale ones), fu the
     underside of the flukes, chin (a bowhead's white chin), jaw (a fin whale's pale right jaw), fin2 the hind part of
     the fin (a white-sided dolphin's), beakc the beak, tusk (a narwhal's, the males'); mk its marks as a fish's: ['s',
     from, to, how high, how broad, colour] a stripe or patch along the flank, ['p', how many, how large, from, to, how
     high from and to, colour] spots */
  humpback: {
    name: 'Humpback whale', latin: 'Megaptera novaeangliae', form: 'whale', hab: 'sea', n: [1, 3], size: 13, col: rgb(0.035, 0.04, 0.05),
    col2: rgb(0.8, 0.8, 0.78), flip: rgb(0.86, 0.87, 0.86), fu: rgb(0.86, 0.86, 0.84)
  },
  graywhale: {
    name: 'Grey whale',
    latin: 'Eschrichtius robustus',
    form: 'whale',
    hab: 'sea',
    n: [1, 3],
    size: 12,
    col: rgb(0.12, 0.13, 0.14),
    col2: rgb(0.16, 0.17, 0.18),
    mk: [
      ['p', 28, 0.1, 0.04, 0.86, -0.6, 1, rgb(0.46, 0.47, 0.47)],
      ['p', 10, 0.06, 0.06, 0.5, 0.3, 1, rgb(0.6, 0.55, 0.46)]
    ]
  },
  bowhead: {
    name: 'Bowhead whale', latin: 'Balaena mysticetus', form: 'whale', hab: 'sea', n: [1, 2], size: 14, col: rgb(0.03, 0.03, 0.035),
    col2: rgb(0.04, 0.04, 0.045), chin: rgb(0.86, 0.86, 0.84), mk: [['s', 0.83, 0.89, 0, 0.8, rgb(0.5, 0.5, 0.5)]]
  },
  beluga: {
    name: 'Beluga', latin: 'Delphinapterus leucas', form: 'whale', hab: 'sea', n: [3, 7], size: 4.2, col: rgb(0.86, 0.86, 0.84),
    col2: rgb(0.9, 0.9, 0.87), small: 1
  },
  dolphin: {
    name: 'Bottlenose dolphin', latin: 'Tursiops truncatus', form: 'dolphin', hab: 'sea', n: [4, 9], size: 2.8, col: rgb(0.2, 0.22, 0.25),
    col2: rgb(0.72, 0.73, 0.74), cape: rgb(0.13, 0.14, 0.16)
  }
};

/* builds that many kinds share: a dog, a cat, a bear, a pig, a hare, a monkey */
const dog = {len: 1.45, deep: 0.42, leg: 0.56, neck: 0.32, na: 0.35, head: 0.36, brush: 1, nograze: 1},
  cat = {len: 1.5, deep: 0.44, leg: 0.54, neck: 0.24, na: 0.25, head: 0.34, tail: 1, nograze: 1, ear: 0.75},
  bear = {len: 1.4, deep: 0.64, leg: 0.4, neck: 0.26, na: 0.1, head: 0.36, thick: 1, ear: 0.6, muz: rgb(0.32, 0.24, 0.16)};
const pig = {len: 1.4, deep: 0.6, leg: 0.4, neck: 0.14, na: -0.1, head: 0.42, thick: 1, ear: 0.8},
  hare = {len: 1.45, deep: 0.5, leg: 0.42, neck: 0.12, na: 0.6, head: 0.42, ear: 2.4},
  monkey = {len: 1.15, deep: 0.5, leg: 0.5, neck: 0.14, na: 0.5, head: 0.34, tail: 1, nograze: 1, ear: 0.5};
/* under water. A fish (and a seal, a sea lion, a whale or a dolphin that swims under water): size is its length, deep
   how deep its body is as a share of that, alt how far above the floor it swims, rad how wide its round is, speed (m/s:
   the pace it cruises at, a length or two a second for a small fish and less for a large one, not the dash it can
   make), hover (it stays about one place); col its back, col2 its belly or its marks, belly (when col2 is for its
   marks), tail, finc (its fins); mk its marks (fishes.js): ['b', from, to, slant] a band across, ['v', how many, from,
   to] bars on its back, ['s', from, to, how high, how broad] a stripe along, ['p', how many, how large, from, to, how
   high from and to] spots, ['r', from] its hind part, ['h', to] its head, ['t', colour] the tips of its fins; each in
   col2 unless a colour ends it. Which family it is built on goes by its genus (fishes.js). A ray or a turtle glides on
   two wings
   (gliders.js): span from tip to tip; col its back (a turtle's skin), belly; a turtle's shell, mark and pale (the dark
   and light streaks of its plates); a ray's patch (a manta's pale shoulders), spots (white, on its back), spot (dark,
   on its belly), fr (what its own wings have). A jellyfish (gliders.js): size is the bell's width; ring (a moon jelly's
   four rings), stripe, wart, tent (its threads), arm (its oral arms). */
Object.assign(FAUNA, {
  /* more four-legged animals */
  wolf: quad('Grey wolf', 'Canis lupus', 0.8, [2, 5], 'meadow', rgb(0.34, 0.32, 0.3), rgb(0.5, 0.48, 0.44), {...dog, groups: [1, 1]}),
  redfox: quad('Red fox', 'Vulpes vulpes', 0.42, [1, 2], 'meadow', rgb(0.56, 0.24, 0.07), rgb(0.7, 0.4, 0.2), {
    ...dog, len: 1.5, leg: 0.5, mouse: 1, groups: [1, 2]
  }),
  mountainhare: quad(
    'Mountain hare', 'Lepus timidus', 0.3, [1, 3], 'meadow', rgb(0.31, 0.28, 0.25), rgb(0.44, 0.41, 0.37),
    {...hare, ear: 1.75, wint: rgb(0.86, 0.86, 0.84), groups: [1, 3], shift: {snow: {eats: 'browse'}}}
  ),
  lynx: quad('Eurasian lynx', 'Lynx lynx', 0.65, [1, 1], 'wood', rgb(0.5, 0.38, 0.24), rgb(0.6, 0.5, 0.36), {
    ...cat, len: 1.2, deep: 0.42, leg: 0.6, tail: 0, fleck: rgb(0.2, 0.14, 0.08), muz: rgb(0.72, 0.68, 0.6)
  }),
  roe: quad('Roe deer', 'Capreolus capreolus', 0.72, [2, 5], 'meadow', rgb(0.44, 0.26, 0.13), rgb(0.52, 0.34, 0.2), {
    antler: 'branch', groups: [1, 3], eats: 'browse'
  }),
  boar: quad('Wild boar', 'Sus scrofa', 0.8, [3, 8], 'wood', rgb(0.14, 0.11, 0.09), rgb(0.2, 0.16, 0.13), {
    ...pig, hump: 0.08, tusk: 1, groups: [1, 2], eats: 'wood'
  }),
  brownhare: quad(
    'European hare', 'Lepus europaeus', 0.32, [1, 3], 'meadow', rgb(0.52, 0.35, 0.19), rgb(0.62, 0.48, 0.31),
    {...hare, ear: 2.6, scut: rgb(0.06, 0.05, 0.045), groups: [1, 3]}
  ),
  lion: quad('Lion', 'Panthera leo', 1.1, [2, 5], 'meadow', rgb(0.62, 0.46, 0.26), rgb(0.7, 0.55, 0.34), {
    ...cat, ruff: rgb(0.3, 0.17, 0.07), groups: [1, 1]
  }),
  impala: quad('Impala', 'Aepyceros melampus', 0.9, [8, 20], 'meadow', rgb(0.6, 0.34, 0.14), rgb(0.84, 0.76, 0.62), {
    horn: 1, pale: 1, groups: [1, 2], shift: {dry: {eats: 'browse'}}
  }),
  buffalo: quad(
    'African buffalo', 'Syncerus caffer', 1.5, [6, 16], 'meadow', rgb(0.07, 0.06, 0.055), rgb(0.12, 0.1, 0.09),
    {len: 1.3, deep: 0.6, leg: 0.42, neck: 0.2, na: -0.05, head: 0.4, horn: 2, thick: 1, groups: [1, 2], spread: 1.3}
  ),
  warthog: quad(
    'Common warthog', 'Phacochoerus africanus', 0.65, [2, 6], 'meadow', rgb(0.3, 0.26, 0.23), rgb(0.38, 0.33, 0.29),
    {...pig, tail: 1, tusk: 2, groups: [1, 2]}
  ),
  hippo: quad(
    'Hippopotamus', 'Hippopotamus amphibius', 1.5, [2, 6], 'shore', rgb(0.3, 0.24, 0.24), rgb(0.42, 0.32, 0.32),
    {len: 1.5, deep: 0.74, leg: 0.3, neck: 0.1, na: -0.05, head: 0.46, thick: 1, ear: 0.45, groups: [1, 1]}
  ),
  cheetah: quad('Cheetah', 'Acinonyx jubatus', 0.8, [1, 3], 'meadow', rgb(0.68, 0.52, 0.28), rgb(0.09, 0.065, 0.04), {
    ...cat, deep: 0.42, leg: 0.6, head: 0.3, mark: 'spot', muz: rgb(0.86, 0.8, 0.66), groups: [1, 1]
  }),
  hyena: quad('Spotted hyena', 'Crocuta crocuta', 0.8, [2, 5], 'meadow', rgb(0.5, 0.42, 0.3), rgb(0.26, 0.2, 0.14), {
    len: 1.3, deep: 0.5, leg: 0.56, neck: 0.3, na: 0.4, head: 0.4, hump: 0.08, mark: 'spot', nograze: 1, groups: [1, 1]
  }),
  baboon: quad('Olive baboon', 'Papio anubis', 0.6, [6, 14], 'meadow', rgb(0.3, 0.28, 0.18), rgb(0.4, 0.37, 0.25), {
    ...monkey, len: 1.2, deep: 0.42, leg: 0.58, head: 0.36, face: rgb(0.1, 0.09, 0.085), ruff: rgb(0.36, 0.34, 0.24), groups: [1, 1]
  }),
  eland: quad('Common eland', 'Taurotragus oryx', 1.6, [4, 10], 'meadow', rgb(0.56, 0.44, 0.3), rgb(0.66, 0.56, 0.42), {
    deep: 0.56, neck: 0.3, na: 0.4, head: 0.34, hump: 0.1, horn: 1, groups: [1, 1], shift: {dry: {eats: 'browse'}}
  }),
  jackal: quad(
    'Black-backed jackal', 'Lupulella mesomelas', 0.42, [1, 2], 'meadow', rgb(0.56, 0.36, 0.18), rgb(0.2, 0.19, 0.18),
    {...dog, groups: [1, 2]}
  ),
  mouflon: quad('Mouflon', 'Ovis gmelini', 0.72, [4, 10], 'meadow', rgb(0.42, 0.26, 0.14), rgb(0.8, 0.76, 0.68), {
    deep: 0.52, neck: 0.3, na: 0.6, horn: 2, pale: 1, groups: [1, 2]
  }),
  goldenjackal: quad(
    'Golden jackal', 'Canis aureus', 0.48, [1, 3], 'meadow', rgb(0.56, 0.44, 0.26), rgb(0.36, 0.3, 0.22), {...dog, groups: [1, 1]}
  ),
  javelina: quad(
    'Collared peccary', 'Dicotyles tajacu', 0.5, [4, 10], 'meadow', rgb(0.22, 0.2, 0.18), rgb(0.34, 0.31, 0.28),
    {...pig, groups: [1, 2], eats: 'browse'}
  ),
  kitfox: quad('Kit fox', 'Vulpes macrotis', 0.3, [1, 2], 'meadow', rgb(0.6, 0.5, 0.36), rgb(0.72, 0.64, 0.5), {
    ...dog, len: 1.5, leg: 0.5, groups: [1, 2]
  }),
  jackrabbit: quad(
    'Black-tailed jackrabbit', 'Lepus californicus', 0.32, [1, 3], 'meadow', rgb(0.46, 0.4, 0.3), rgb(0.58, 0.52, 0.4),
    {
      ...hare, len: 1.36, deep: 0.43, ear: 3.7, scut: rgb(0.05, 0.045, 0.04), groups: [1, 3],
      shift: {autumn: {eats: 'browse'}, winter: {eats: 'browse'}}
    }
  ),
  bobcat: quad('Bobcat', 'Lynx rufus', 0.5, [1, 1], 'meadow', rgb(0.52, 0.4, 0.28), rgb(0.62, 0.52, 0.4), {
    ...cat, len: 1.25, deep: 0.44, leg: 0.58, tail: 0, fleck: rgb(0.15, 0.1, 0.065), bars: 1, muz: rgb(0.72, 0.68, 0.6)
  }),
  arctichare: quad('Arctic hare', 'Lepus arcticus', 0.34, [4, 14], 'meadow', rgb(0.9, 0.9, 0.88), rgb(0.8, 0.8, 0.78), {
    ...hare, ear: 2, groups: [1, 2]
  }),
  arcticwolf: quad(
    'Arctic wolf', 'Canis lupus arctos', 0.8, [2, 5], 'meadow', rgb(0.86, 0.85, 0.8), rgb(0.74, 0.73, 0.68), {...dog, groups: [1, 1]}
  ),
  macaque: quad(
    'Japanese macaque', 'Macaca fuscata', 0.5, [5, 12], 'wood', rgb(0.42, 0.36, 0.3), rgb(0.52, 0.46, 0.4),
    {...monkey, tail: 0, face: rgb(0.66, 0.2, 0.16), groups: [1, 1]}
  ),
  serow: quad(
    'Japanese serow', 'Capricornis crispus', 0.75, [1, 2], 'wood', rgb(0.2, 0.19, 0.2), rgb(0.34, 0.33, 0.33),
    {deep: 0.54, neck: 0.3, na: 0.5, horn: 1, groups: [1, 2], eats: 'browse'}
  ),
  moonbear: quad('Asian black bear', 'Ursus thibetanus', 1.0, [1, 1], 'wood', rgb(0.045, 0.04, 0.04), rgb(0.09, 0.08, 0.08), bear),
  tanuki: quad(
    'Raccoon dog',
    'Nyctereutes viverrinus',
    0.34,
    [1, 3],
    'wood',
    rgb(0.3, 0.26, 0.18),
    rgb(0.4, 0.35, 0.25),
    {
      len: 1.5, deep: 0.66, leg: 0.34, neck: 0.16, na: 0.2, head: 0.4, legc: rgb(0.07, 0.06, 0.055),
      mask: rgb(0.06, 0.05, 0.045), muz: rgb(0.52, 0.48, 0.4), groups: [1, 2], eats: 'wood'
    }
  ),
  whitetail: quad(
    'White-tailed deer', 'Odocoileus virginianus', 1.0, [2, 7], 'meadow', rgb(0.5, 0.32, 0.17), rgb(0.6, 0.42, 0.26),
    {antler: 'branch', groups: [1, 2], eats: 'browse', shift: {cypress: {hab: 'shore'}}}
  ),
  swiftfox: quad('Swift fox', 'Vulpes velox', 0.3, [1, 2], 'meadow', rgb(0.6, 0.46, 0.3), rgb(0.72, 0.62, 0.46), {
    ...dog, len: 1.5, leg: 0.5, groups: [1, 2]
  }),
  blackbear: quad(
    'American black bear', 'Ursus americanus', 0.95, [1, 2], 'wood', rgb(0.05, 0.04, 0.04), rgb(0.1, 0.08, 0.07), {...bear, groups: [1, 1]}
  ),
  ibex: quad('Alpine ibex', 'Capra ibex', 0.9, [4, 10], 'crag', rgb(0.4, 0.31, 0.22), rgb(0.52, 0.43, 0.32), {
    deep: 0.54, neck: 0.3, na: 0.6, horn: 2, groups: [1, 2], needs: 'crag'
  }),
  chamois: quad('Chamois', 'Rupicapra rupicapra', 0.78, [4, 10], 'crag', rgb(0.3, 0.2, 0.12), rgb(0.56, 0.46, 0.34), {
    neck: 0.34, na: 0.7, horn: 1, groups: [1, 2], needs: 'crag'
  }),
  marmot: quad('Alpine marmot', 'Marmota marmota', 0.2, [3, 9], 'meadow', rgb(0.4, 0.31, 0.2), rgb(0.54, 0.42, 0.27), {
    len: 2.1, deep: 0.8, leg: 0.2, neck: 0.1, na: 0.3, head: 0.5, thick: 1, muz: rgb(0.43, 0.36, 0.26), burrow: 0.17,
    groups: [1, 3]
  }),
  tiger: quad(
    'Bengal tiger', 'Panthera tigris tigris', 1.0, [1, 1], 'shore', rgb(0.75, 0.4, 0.08), rgb(0.06, 0.05, 0.04),
    {...cat, len: 1.55, mark: 'stripe', muz: rgb(0.88, 0.84, 0.74)}
  ),
  chital: quad('Chital', 'Axis axis', 0.9, [6, 16], 'shore', rgb(0.56, 0.32, 0.14), rgb(0.86, 0.8, 0.68), {
    antler: 'branch', pale: 1, mark: 'spot', groups: [1, 2], eats: 'browse'
  }),
  rhesus: quad('Rhesus macaque', 'Macaca mulatta', 0.5, [5, 12], 'shore', rgb(0.5, 0.4, 0.28), rgb(0.6, 0.5, 0.38), {
    ...monkey, face: rgb(0.66, 0.42, 0.34), groups: [1, 1]
  }),
  /* more birds on the wing */
  starling: flock('Common starling', 'Sturnus vulgaris', 0.4, [30, 70], rgb(0.06, 0.06, 0.07), {glide: 0.2, swirl: 1, alt: [12, 34]}),
  rook: flock('Rook', 'Corvus frugilegus', 0.9, [8, 20], rgb(0.04, 0.04, 0.05), {
    bill: rgb(0.66, 0.64, 0.6),
    fr: {
      tail: 'wedge', tl: 0.17, tw: 0.055, c1: 0.21, c2: 0.1, fl: 0.07, af: 0.07, hb: 0.16, bk: 0.05, bkw: 0.013,
      hd: 0.038
    },
    glide: 0.3,
    alt: [14, 30]
  }),
  lapwing: flock('Northern lapwing', 'Vanellus vanellus', 0.85, [10, 26], rgb(0.1, 0.14, 0.12), {
    under: rgb(0.9, 0.9, 0.88), head: rgb(0.1, 0.12, 0.1), flightu: rgb(0.08, 0.08, 0.08), tip: rgb(0.06, 0.08, 0.07), glide: 0.2,
    alt: [10, 26]
  }),
  swallow: flock('Barn swallow', 'Hirundo rustica', 0.33, [12, 30], rgb(0.06, 0.08, 0.2), {
    under: rgb(0.88, 0.82, 0.72), flightu: rgb(0.16, 0.17, 0.24), tailc: rgb(0.07, 0.08, 0.16), glide: 0.5, swirl: 1, alt: [6, 20],
    when: ['spring', 'summer']
  }),
  gannet: flock('Northern gannet', 'Morus bassanus', 1.8, [6, 14], rgb(0.94, 0.94, 0.92), {
    tip: rgb(0.05, 0.05, 0.05), glide: 0.6, alt: [10, 24], needs: 'sea'
  }),
  quelea: flock('Red-billed quelea', 'Quelea quelea', 0.3, [40, 90], rgb(0.5, 0.38, 0.24), {
    under: rgb(0.72, 0.62, 0.46), bill: rgb(0.8, 0.2, 0.14), glide: 0.1, swirl: 1, alt: [8, 22]
  }),
  cattleegret: flock('Western cattle egret', 'Ardea ibis', 0.9, [8, 20], rgb(0.95, 0.95, 0.93), {glide: 0.3, alt: [8, 20]}),
  booby: flock('Red-footed booby', 'Sula sula', 1.5, [5, 12], rgb(0.92, 0.92, 0.9), {
    tip: rgb(0.08, 0.07, 0.07), glide: 0.6, alt: [8, 22], needs: 'sea'
  }),
  tropicbird: flock('Red-tailed tropicbird', 'Phaethon rubricauda', 1.05, [3, 8], rgb(0.97, 0.96, 0.95), {
    glide: 0.3, alt: [14, 34], needs: 'sea'
  }),
  sootytern: flock('Sooty tern', 'Onychoprion fuscatus', 0.85, [24, 60], rgb(0.08, 0.08, 0.09), {
    under: rgb(0.94, 0.94, 0.93), head: rgb(0.08, 0.08, 0.09), flightu: rgb(0.3, 0.3, 0.32), tip: rgb(0.06, 0.06, 0.07), glide: 0.3,
    alt: [10, 30], needs: 'sea'
  }),
  noddy: flock('Brown noddy', 'Anous stolidus', 0.8, [10, 26], rgb(0.16, 0.12, 0.1), {glide: 0.4, alt: [5, 16], needs: 'sea'}),
  beeeater: flock('European bee-eater', 'Merops apiaster', 0.45, [10, 24], rgb(0.1, 0.5, 0.45), {
    tip: rgb(0.7, 0.4, 0.1), glide: 0.5, swirl: 1, alt: [8, 22], when: ['spring', 'summer']
  }),
  shearwater: flock("Scopoli's shearwater", 'Calonectris diomedea', 1.2, [8, 20], rgb(0.36, 0.3, 0.26), {
    under: rgb(0.92, 0.92, 0.9), flightu: rgb(0.5, 0.47, 0.44), bill: rgb(0.85, 0.75, 0.4), glide: 0.8, alt: [3, 8], needs: 'sea'
  }),
  cormorant: flock('Great cormorant', 'Phalacrocorax carbo', 1.4, [6, 16], rgb(0.05, 0.05, 0.055), {vee: 1, alt: [8, 22], needs: 'water'}),
  whitewingeddove: flock('White-winged dove', 'Zenaida asiatica', 0.5, [8, 20], rgb(0.5, 0.44, 0.38), {
    tip: rgb(0.9, 0.9, 0.88), alt: [8, 20]
  }),
  heermann: flock("Heermann's gull", 'Larus heermanni', 1.2, [8, 18], rgb(0.32, 0.32, 0.34), {
    under: rgb(0.42, 0.42, 0.44), head: rgb(0.85, 0.85, 0.85), tailc: rgb(0.1, 0.1, 0.11), bill: rgb(0.85, 0.2, 0.15),
    tip: rgb(0.1, 0.1, 0.11), glide: 0.55, needs: 'sea'
  }),
  bluefooted: flock('Blue-footed booby', 'Sula nebouxii', 1.5, [5, 12], rgb(0.9, 0.9, 0.88), {
    tip: rgb(0.2, 0.15, 0.12), glide: 0.6, alt: [8, 22], needs: 'sea'
  }),
  snowbunting: flock('Snow bunting', 'Plectrophenax nivalis', 0.33, [20, 50], rgb(0.93, 0.93, 0.92), {
    tip: rgb(0.08, 0.08, 0.08), swirl: 1, alt: [5, 16]
  }),
  brant: flock('Brant goose', 'Branta bernicla', 1.15, [10, 26], rgb(0.12, 0.11, 0.1), {
    head: rgb(0.06, 0.06, 0.06), under: rgb(0.34, 0.32, 0.31), flight: rgb(0.1, 0.1, 0.1), bill: rgb(0.06, 0.06, 0.06),
    tip: rgb(0.05, 0.05, 0.05), vee: 1, alt: [16, 36]
  }),
  pinkfoot: flock('Pink-footed goose', 'Anser brachyrhynchus', 1.5, [8, 20], rgb(0.45, 0.4, 0.36), {
    under: rgb(0.62, 0.55, 0.48), flight: rgb(0.2, 0.19, 0.18), flightu: rgb(0.34, 0.33, 0.32), head: rgb(0.23, 0.16, 0.11),
    bill: rgb(0.8, 0.42, 0.45), feet: rgb(0.85, 0.45, 0.5), tip: rgb(0.13, 0.12, 0.12), vee: 1, alt: [20, 44]
  }),
  barnacle: flock('Barnacle goose', 'Branta leucopsis', 1.4, [8, 22], rgb(0.42, 0.44, 0.48), {
    under: rgb(0.86, 0.86, 0.86), flight: rgb(0.24, 0.25, 0.28), flightu: rgb(0.44, 0.45, 0.48), head: rgb(0.05, 0.05, 0.05),
    tailc: rgb(0.06, 0.06, 0.06), bill: rgb(0.06, 0.06, 0.06), tip: rgb(0.08, 0.08, 0.09), vee: 1, alt: [18, 40]
  }),
  glaucous: flock('Glaucous gull', 'Larus hyperboreus', 1.5, [6, 14], rgb(0.8, 0.82, 0.85), {
    under: rgb(0.94, 0.94, 0.94), head: rgb(0.95, 0.95, 0.95), tailc: rgb(0.95, 0.95, 0.95), bill: rgb(0.9, 0.8, 0.3),
    tip: rgb(0.94, 0.94, 0.95), glide: 0.55, needs: 'sea'
  }),
  whitefront: flock('Greater white-fronted goose', 'Anser albifrons', 1.45, [10, 24], rgb(0.34, 0.3, 0.26), {
    under: rgb(0.52, 0.46, 0.4), flight: rgb(0.2, 0.18, 0.16), flightu: rgb(0.36, 0.34, 0.32), bill: rgb(0.9, 0.55, 0.5),
    tip: rgb(0.12, 0.1, 0.09), vee: 1, passes: ['spring', 'autumn'], alt: [24, 46]
  }),
  blacktailedgull: flock('Black-tailed gull', 'Larus crassirostris', 1.25, [8, 20], rgb(0.36, 0.37, 0.4), {
    under: rgb(0.93, 0.93, 0.92), head: rgb(0.94, 0.94, 0.93), tailc: rgb(0.94, 0.94, 0.93), flightu: rgb(0.6, 0.6, 0.62),
    bill: rgb(0.9, 0.8, 0.2), tip: rgb(0.12, 0.12, 0.13), glide: 0.55, needs: 'sea'
  }),
  jcrow: flock('Large-billed crow', 'Corvus macrorhynchos', 1.0, [5, 12], rgb(0.03, 0.03, 0.035), {
    fr: {bk: 0.052, bkw: 0.027, hd: 0.05, hl: 0.065, tl: 0.16}, glide: 0.3, alt: [12, 28]
  }),
  redwing: flock('Red-winged blackbird', 'Agelaius phoeniceus', 0.36, [30, 70], rgb(0.04, 0.04, 0.04), {
    fore: rgb(0.8, 0.13, 0.06), under: rgb(0.04, 0.04, 0.04), flight: rgb(0.05, 0.05, 0.05), swirl: 1, alt: [6, 18]
  }),
  franklin: flock("Franklin's gull", 'Leucophaeus pipixcan', 0.9, [10, 26], rgb(0.52, 0.54, 0.58), {
    under: rgb(0.92, 0.92, 0.92), head: rgb(0.08, 0.08, 0.08), tailc: rgb(0.92, 0.92, 0.92), flightu: rgb(0.78, 0.78, 0.8),
    bill: rgb(0.75, 0.15, 0.12), tip: rgb(0.1, 0.1, 0.1), glide: 0.4
  }),
  chough: flock('Alpine chough', 'Pyrrhocorax graculus', 0.8, [10, 26], rgb(0.03, 0.03, 0.035), {
    bill: rgb(0.92, 0.78, 0.2), glide: 0.5, swirl: 1, alt: [20, 50]
  }),
  alpineswift: flock('Alpine swift', 'Tachymarptis melba', 0.55, [10, 24], rgb(0.22, 0.17, 0.13), {
    glide: 0.5, swirl: 1, alt: [20, 45], when: ['spring', 'summer']
  }),
  parakeet: flock('Rose-ringed parakeet', 'Psittacula krameri', 0.45, [10, 24], rgb(0.25, 0.6, 0.15), {alt: [10, 24]}),
  brownheadedgull: flock('Brown-headed gull', 'Chroicocephalus brunnicephalus', 1.0, [8, 20], rgb(0.68, 0.7, 0.74), {
    under: rgb(0.93, 0.93, 0.92), head: rgb(0.45, 0.34, 0.25), tailc: rgb(0.93, 0.93, 0.92), flightu: rgb(0.8, 0.8, 0.82),
    bill: rgb(0.75, 0.15, 0.12), tip: rgb(0.1, 0.1, 0.1), glide: 0.5, needs: 'water'
  }),
  /* more birds that sail */
  osprey: soarer('Osprey', 'Pandion haliaetus', 1.6, rgb(0.2, 0.15, 0.11), {
    under: rgb(0.92, 0.92, 0.9), head: rgb(0.92, 0.92, 0.9), carpal: rgb(0.15, 0.12, 0.1), flightu: rgb(0.62, 0.6, 0.58),
    tailc: rgb(0.5, 0.45, 0.4), n: [1, 2], pale: rgb(0.9, 0.9, 0.88), needs: 'water'
  }),
  redkite: soarer('Red kite', 'Milvus milvus', 1.65, rgb(0.5, 0.24, 0.1), {
    head: rgb(0.76, 0.72, 0.68), under: rgb(0.55, 0.28, 0.14), flightu: rgb(0.76, 0.73, 0.7), tip: rgb(0.08, 0.07, 0.07), n: [1, 3]
  }),
  bateleur: soarer('Bateleur', 'Terathopius ecaudatus', 1.75, rgb(0.06, 0.05, 0.05), {bill: rgb(0.78, 0.26, 0.1), n: [1, 2]}),
  fisheagle: soarer('African fish eagle', 'Icthyophaga vocifer', 2.0, rgb(0.2, 0.1, 0.06), {
    under: rgb(0.45, 0.22, 0.12), n: [1, 2], pale: rgb(0.93, 0.93, 0.9), needs: 'water'
  }),
  griffon: soarer('Griffon vulture', 'Gyps fulvus', 2.6, rgb(0.42, 0.32, 0.2), {
    under: rgb(0.52, 0.4, 0.26), flight: rgb(0.08, 0.07, 0.06), head: rgb(0.86, 0.83, 0.76), bill: rgb(0.72, 0.66, 0.55), n: [3, 7],
    tip: rgb(0.08, 0.07, 0.06)
  }),
  eleonora: soarer("Eleonora's falcon", 'Falco eleonorae', 1.0, rgb(0.12, 0.1, 0.1), {n: [2, 5], needs: 'sea'}),
  redtail: soarer('Red-tailed hawk', 'Buteo jamaicensis', 1.25, rgb(0.3, 0.2, 0.13), {n: [1, 3]}),
  snowyowl: flock('Snowy owl', 'Bubo scandiacus', 1.4, [1, 1], rgb(0.93, 0.93, 0.91), {quarters: 1, alt: [5, 9], rad: [34, 60]}),
  gyrfalcon: soarer('Gyrfalcon', 'Falco rusticolus', 1.25, rgb(0.8, 0.8, 0.8), {n: [1, 2]}),
  /* the falcon of a murmuration (world.js, SCENES): no region names it, it comes with the starlings */
  peregrine: soarer('Peregrine falcon', 'Falco peregrinus', 1.0, rgb(0.24, 0.27, 0.33), {
    n: [1, 1], under: rgb(0.8, 0.76, 0.68), head: rgb(0.09, 0.09, 0.11), flight: rgb(0.16, 0.18, 0.22), tailc: rgb(0.2, 0.22, 0.27)
  }),
  jaeger: soarer('Long-tailed jaeger', 'Stercorarius longicaudus', 1.05, rgb(0.3, 0.28, 0.26), {n: [1, 3]}),
  stellers: soarer("Steller's sea eagle", 'Haliaeetus pelagicus', 2.3, rgb(0.07, 0.06, 0.055), {
    bill: rgb(0.95, 0.65, 0.15), n: [1, 2], pale: rgb(0.93, 0.93, 0.92), when: ['winter', 'autumn'], needs: 'water'
  }),
  goldeneagle: soarer('Golden eagle', 'Aquila chrysaetos', 2.1, rgb(0.2, 0.13, 0.08), {n: [1, 2]}),
  lammergeier: soarer('Bearded vulture', 'Gypaetus barbatus', 2.7, rgb(0.12, 0.11, 0.11), {
    under: rgb(0.8, 0.6, 0.36), head: rgb(0.86, 0.8, 0.7), tailc: rgb(0.14, 0.13, 0.13), flightu: rgb(0.26, 0.25, 0.25), n: [1, 2],
    pale: rgb(0.8, 0.6, 0.36)
  }),
  brahminy: soarer('Brahminy kite', 'Haliastur indus', 1.25, rgb(0.5, 0.2, 0.08), {
    under: rgb(0.5, 0.2, 0.08), n: [1, 3], pale: rgb(0.93, 0.93, 0.9)
  }),
  seaeagle: soarer('White-bellied sea eagle', 'Icthyophaga leucogaster', 2.0, rgb(0.36, 0.36, 0.38), {
    under: rgb(0.94, 0.94, 0.93), flightu: rgb(0.2, 0.2, 0.22), n: [1, 2], pale: rgb(0.94, 0.94, 0.93)
  }),
  swainson: soarer("Swainson's hawk", 'Buteo swainsoni', 1.25, rgb(0.26, 0.18, 0.12), {n: [2, 5]}),
  /* more birds that stand: on the shore, in the shallows, and some on the open land */
  oystercatcher: wader('Eurasian oystercatcher', 'Haematopus ostralegus', 0.42, [4, 12], rgb(0.05, 0.05, 0.05), {
    col2: rgb(0.93, 0.93, 0.92), legc: rgb(0.85, 0.4, 0.35), hab: 'shore', two: 'belly', bill: rgb(0.92, 0.38, 0.1)
  }),
  curlew: wader('Eurasian curlew', 'Numenius arquata', 0.55, [2, 8], rgb(0.5, 0.42, 0.32), {
    col2: rgb(0.84, 0.8, 0.72), legc: rgb(0.4, 0.42, 0.45), two: 'belly', bill: rgb(0.18, 0.15, 0.13), streak: rgb(0.24, 0.19, 0.14),
    fleck: rgb(0.22, 0.17, 0.12)
  }),
  littleegret: wader('Little egret', 'Egretta garzetta', 0.6, [2, 7], rgb(0.96, 0.96, 0.95), {
    legc: rgb(0.06, 0.06, 0.06), bill: rgb(0.06, 0.06, 0.06), plume: rgb(0.95, 0.95, 0.94), feet: rgb(0.85, 0.75, 0.2)
  }),
  spoonbill: wader('Eurasian spoonbill', 'Platalea leucorodia', 0.8, [3, 9], rgb(0.96, 0.96, 0.95), {
    legc: rgb(0.06, 0.06, 0.06), bill: rgb(0.08, 0.08, 0.08), tip: rgb(0.85, 0.7, 0.2), plume: rgb(0.95, 0.94, 0.9)
  }),
  ostrich: wader('Common ostrich', 'Struthio camelus', 2.0, [2, 6], rgb(0.06, 0.05, 0.05), {
    col2: rgb(0.9, 0.9, 0.88), legc: rgb(0.7, 0.55, 0.5), hab: 'meadow', two: 'wing tail', face: rgb(0.66, 0.5, 0.48),
    bill: rgb(0.7, 0.6, 0.5), fem: rgb(0.32, 0.25, 0.18), fem2: rgb(0.56, 0.5, 0.43)
  }),
  marabou: wader('Marabou stork', 'Leptoptilos crumenifer', 1.35, [2, 6], rgb(0.2, 0.21, 0.24), {
    col2: rgb(0.9, 0.9, 0.88), legc: rgb(0.3, 0.29, 0.3), hab: 'shore', two: 'belly', face: rgb(0.78, 0.58, 0.52),
    bill: rgb(0.72, 0.66, 0.56)
  }),
  secretarybird: wader('Secretarybird', 'Sagittarius serpentarius', 1.25, [1, 2], rgb(0.6, 0.6, 0.62), {
    col2: rgb(0.06, 0.06, 0.06), legc: rgb(0.8, 0.6, 0.5), hab: 'meadow', groups: [1, 2], two: 'flight thigh', face: rgb(0.92, 0.42, 0.12),
    plume: rgb(0.05, 0.05, 0.05), bill: rgb(0.62, 0.66, 0.7)
  }),
  sacredibis: wader('African sacred ibis', 'Threskiornis aethiopicus', 0.7, [4, 12], rgb(0.94, 0.94, 0.92), {
    col2: rgb(0.05, 0.05, 0.05), legc: rgb(0.08, 0.08, 0.08), two: 'head bustle', bill: rgb(0.06, 0.06, 0.06)
  }),
  reefheron: wader('Pacific reef heron', 'Egretta sacra', 0.6, [1, 3], rgb(0.2, 0.22, 0.26), {
    legc: rgb(0.5, 0.5, 0.3), groups: [1, 3], bill: rgb(0.6, 0.55, 0.36)
  }),
  goldenplover: wader('Pacific golden plover', 'Pluvialis fulva', 0.26, [5, 14], rgb(0.4, 0.33, 0.2), {
    col2: rgb(0.84, 0.79, 0.66), legc: rgb(0.3, 0.3, 0.32), hab: 'shore', two: 'belly', bill: rgb(0.08, 0.08, 0.08),
    fleck: rgb(0.14, 0.11, 0.08), spangle: rgb(0.9, 0.72, 0.26), brow: rgb(0.92, 0.87, 0.72)
  }),
  stilt: wader('Black-winged stilt', 'Himantopus himantopus', 0.42, [4, 12], rgb(0.94, 0.94, 0.93), {
    col2: rgb(0.05, 0.05, 0.05), legc: rgb(0.9, 0.4, 0.45), two: 'wing back', bill: rgb(0.06, 0.06, 0.06)
  }),
  glossyibis: wader('Glossy ibis', 'Plegadis falcinellus', 0.6, [4, 12], rgb(0.24, 0.1, 0.1), {
    legc: rgb(0.3, 0.26, 0.2), bill: rgb(0.3, 0.25, 0.22)
  }),
  greatblue: wader('Great blue heron', 'Ardea herodias', 1.1, [1, 2], rgb(0.42, 0.47, 0.56), {
    col2: rgb(0.8, 0.8, 0.82), legc: rgb(0.36, 0.3, 0.2), groups: [1, 3], two: 'head', plume: rgb(0.05, 0.05, 0.06),
    bill: rgb(0.82, 0.68, 0.3)
  }),
  reddishegret: wader('Reddish egret', 'Egretta rufescens', 0.75, [1, 3], rgb(0.36, 0.4, 0.46), {
    col2: rgb(0.55, 0.3, 0.26), bustle: 1, legc: rgb(0.2, 0.25, 0.4), two: 'neck', bill: rgb(0.85, 0.55, 0.6), needs: 'sea'
  }),
  roadrunner: wader('Greater roadrunner', 'Geococcyx californianus', 0.3, [1, 2], rgb(0.36, 0.3, 0.22), {
    col2: rgb(0.7, 0.66, 0.56), legc: rgb(0.4, 0.42, 0.45), hab: 'meadow', groups: [1, 2], two: 'belly', plume: rgb(0.1, 0.08, 0.07),
    bill: rgb(0.2, 0.18, 0.17), streak: rgb(0.13, 0.1, 0.08), spangle: rgb(0.74, 0.68, 0.55), tip: rgb(0.86, 0.84, 0.78)
  }),
  dunlin: wader('Dunlin', 'Calidris alpina', 0.2, [10, 30], rgb(0.58, 0.36, 0.2), {
    col2: rgb(0.9, 0.9, 0.88), legc: rgb(0.1, 0.1, 0.1), two: 'belly', bill: rgb(0.08, 0.08, 0.08), fleck: rgb(0.1, 0.08, 0.07),
    patch: rgb(0.05, 0.05, 0.05), streak: rgb(0.32, 0.27, 0.23)
  }),
  whitenaped: wader('White-naped crane', 'Antigone vipio', 1.3, [2, 6], rgb(0.36, 0.37, 0.4), {
    col2: rgb(0.93, 0.93, 0.92), legc: rgb(0.8, 0.45, 0.5), bustle: 1, hab: 'shore', when: ['winter', 'autumn'], two: 'neck',
    face: rgb(0.8, 0.15, 0.1), bill: rgb(0.6, 0.6, 0.5)
  }),
  toki: wader('Crested ibis', 'Nipponia nippon', 0.75, [2, 6], rgb(0.96, 0.9, 0.88), {
    col2: rgb(0.95, 0.7, 0.62), legc: rgb(0.8, 0.2, 0.15), hab: 'shore', two: 'wing', face: rgb(0.82, 0.15, 0.12),
    plume: rgb(0.96, 0.9, 0.88), bill: rgb(0.12, 0.1, 0.1)
  }),
  avocet: wader('American avocet', 'Recurvirostra americana', 0.45, [5, 14], rgb(0.93, 0.93, 0.92), {
    col2: rgb(0.05, 0.05, 0.05), legc: rgb(0.5, 0.55, 0.65), two: 'flight', bill: rgb(0.06, 0.06, 0.06)
  }),
  whooping: wader('Whooping crane', 'Grus americana', 1.5, [2, 4], rgb(0.96, 0.96, 0.95), {
    legc: rgb(0.1, 0.1, 0.1), crown: rgb(0.8, 0.08, 0.06), hab: 'shore', prim: rgb(0.05, 0.05, 0.05), face: rgb(0.8, 0.1, 0.08),
    bill: rgb(0.4, 0.38, 0.3)
  }),
  adjutant: wader('Lesser adjutant', 'Leptoptilos javanicus', 1.2, [1, 3], rgb(0.1, 0.11, 0.13), {
    col2: rgb(0.9, 0.9, 0.88), legc: rgb(0.3, 0.3, 0.32), hab: 'shore', groups: [1, 2], two: 'belly', face: rgb(0.75, 0.6, 0.48),
    bill: rgb(0.6, 0.56, 0.46)
  }),
  blackheadedibis: wader('Black-headed ibis', 'Threskiornis melanocephalus', 0.7, [4, 12], rgb(0.95, 0.95, 0.93), {
    legc: rgb(0.06, 0.06, 0.06), col2: rgb(0.05, 0.05, 0.05), two: 'head', bill: rgb(0.06, 0.06, 0.06)
  }),
  openbill: wader('Asian openbill', 'Anastomus oscitans', 0.8, [3, 9], rgb(0.86, 0.86, 0.84), {
    col2: rgb(0.06, 0.06, 0.06), legc: rgb(0.6, 0.4, 0.4), two: 'flight', bill: rgb(0.45, 0.42, 0.38)
  }),
  purpleheron: wader('Purple heron', 'Ardea purpurea', 0.85, [1, 2], rgb(0.34, 0.3, 0.36), {
    col2: rgb(0.56, 0.3, 0.2), bustle: 1, legc: rgb(0.4, 0.36, 0.2), groups: [1, 3], two: 'neck', plume: rgb(0.05, 0.05, 0.06),
    bill: rgb(0.8, 0.65, 0.3)
  }),
  /* more birds on the water */
  goldeneye: swimmer('Common goldeneye', 'Bucephala clangula', 0.45, [3, 9], rgb(0.94, 0.94, 0.92), {
    col2: rgb(0.04, 0.1, 0.07),
    back: rgb(0.05, 0.05, 0.05),
    cheek: rgb(0.96, 0.96, 0.94),
    stern: rgb(0.12, 0.12, 0.12),
    bill: rgb(0.06, 0.06, 0.06),
    eye: rgb(0.9, 0.75, 0.1),
    fem: rgb(0.52, 0.52, 0.54),
    femh: rgb(0.36, 0.2, 0.1),
    femb: rgb(0.12, 0.12, 0.12),
    femp: {
      ring: rgb(0.92, 0.92, 0.9), back: rgb(0.26, 0.26, 0.28), breast: rgb(0.56, 0.56, 0.57), eye: rgb(0.9, 0.78, 0.15),
      tip: rgb(0.8, 0.6, 0.15), stern: rgb(0.4, 0.4, 0.42)
    },
    feet: rgb(0.9, 0.6, 0.2)
  }),
  grebe: swimmer('Great crested grebe', 'Podiceps cristatus', 0.5, [1, 3], rgb(0.48, 0.33, 0.22), {
    col2: rgb(0.92, 0.9, 0.86), back: rgb(0.24, 0.2, 0.17), breast: rgb(0.92, 0.9, 0.86), crown: rgb(0.08, 0.07, 0.07),
    crest: rgb(0.08, 0.07, 0.07), ruff: rgb(0.72, 0.34, 0.12), bill: rgb(0.82, 0.48, 0.42), eye: rgb(0.8, 0.15, 0.1), groups: [1, 2]
  }),
  tuftedduck: swimmer('Tufted duck', 'Aythya fuligula', 0.43, [4, 12], rgb(0.94, 0.94, 0.93), {
    col2: rgb(0.06, 0.05, 0.08),
    back: rgb(0.05, 0.05, 0.06),
    breast: rgb(0.05, 0.05, 0.06),
    stern: rgb(0.05, 0.05, 0.06),
    crest: rgb(0.06, 0.05, 0.08),
    bill: rgb(0.45, 0.5, 0.6),
    tip: rgb(0.04, 0.04, 0.04),
    eye: rgb(0.95, 0.8, 0.1),
    fem: rgb(0.4, 0.29, 0.19),
    femh: rgb(0.2, 0.14, 0.09),
    femb: rgb(0.35, 0.38, 0.45),
    femp: {
      back: rgb(0.15, 0.11, 0.08), breast: rgb(0.22, 0.16, 0.1), stern: rgb(0.2, 0.15, 0.1),
      crest: rgb(0.17, 0.12, 0.08), eye: rgb(0.95, 0.8, 0.1), tip: rgb(0.05, 0.05, 0.05)
    },
    feet: rgb(0.4, 0.42, 0.45)
  }),
  coot: swimmer('Eurasian coot', 'Fulica atra', 0.4, [4, 12], rgb(0.06, 0.06, 0.07), {
    col2: rgb(0.03, 0.03, 0.035), bill: rgb(0.95, 0.93, 0.9), shield: rgb(0.95, 0.95, 0.93), eye: rgb(0.7, 0.06, 0.05),
    feet: rgb(0.45, 0.5, 0.3)
  }),
  egyptiangoose: swimmer('Egyptian goose', 'Alopochen aegyptiaca', 0.7, [2, 7], rgb(0.66, 0.57, 0.46), {
    col2: rgb(0.8, 0.75, 0.67), neckc: rgb(0.72, 0.63, 0.52), mask: rgb(0.4, 0.19, 0.1), ring: rgb(0.46, 0.23, 0.12),
    breast: rgb(0.7, 0.61, 0.5), spot: rgb(0.36, 0.16, 0.08), back: rgb(0.45, 0.29, 0.17), wingbar: rgb(0.94, 0.94, 0.91),
    prim: rgb(0.09, 0.08, 0.08), stern: rgb(0.6, 0.56, 0.5), tail: rgb(0.08, 0.07, 0.07), bill: rgb(0.88, 0.55, 0.5),
    tip: rgb(0.3, 0.2, 0.18), eye: rgb(0.85, 0.55, 0.15), feet: rgb(0.9, 0.55, 0.45)
  }),
  whitepelican: swimmer('Great white pelican', 'Pelecanus onocrotalus', 1.5, [4, 12], rgb(0.97, 0.92, 0.9), {
    col2: rgb(0.97, 0.93, 0.9), back: rgb(0.95, 0.92, 0.9), prim: rgb(0.06, 0.06, 0.06), bill: rgb(0.65, 0.68, 0.75),
    pouch: rgb(0.96, 0.82, 0.4), cheek: rgb(0.96, 0.72, 0.6), crest: rgb(0.97, 0.93, 0.9), feet: rgb(0.95, 0.6, 0.5)
  }),
  tundraswan: swimmer('Tundra swan', 'Cygnus columbianus', 1.3, [2, 7], rgb(0.95, 0.95, 0.93), {
    straight: 1, bill: rgb(0.05, 0.05, 0.05), feet: rgb(0.08, 0.08, 0.08)
  }),
  kingeider: swimmer('King eider', 'Somateria spectabilis', 0.58, [4, 12], rgb(0.06, 0.06, 0.06), {
    col2: rgb(0.62, 0.72, 0.85), back: rgb(0.08, 0.08, 0.08), breast: rgb(0.92, 0.78, 0.62), cheek: rgb(0.55, 0.75, 0.6),
    shield: rgb(0.95, 0.55, 0.1), patch: rgb(0.92, 0.92, 0.9), sail: rgb(0.06, 0.06, 0.06), bill: rgb(0.85, 0.2, 0.1),
    fem: rgb(0.47, 0.25, 0.1), femh: rgb(0.56, 0.36, 0.18), femb: rgb(0.08, 0.08, 0.08),
    femp: {mott: rgb(0.1, 0.05, 0.025), back: rgb(0.26, 0.135, 0.06), line: rgb(0.2, 0.11, 0.06)}, feet: rgb(0.6, 0.5, 0.3),
    fr: {hl: 0.14, hd: 0.105, bk: 0.075, face: -0.12, up: [0.05, 0.135]}
  }),
  longtail: swimmer('Long-tailed duck', 'Clangula hyemalis', 0.45, [5, 14], rgb(0.92, 0.92, 0.9), {
    cheek: rgb(0.25, 0.2, 0.17),
    breast: rgb(0.22, 0.16, 0.13),
    back: rgb(0.6, 0.58, 0.55),
    stern: rgb(0.92, 0.92, 0.9),
    pin: rgb(0.05, 0.05, 0.05),
    bill: rgb(0.1, 0.1, 0.1),
    fem: rgb(0.46, 0.38, 0.3),
    femh: rgb(0.86, 0.84, 0.8),
    femp: {
      crown: rgb(0.24, 0.19, 0.16), cheek: rgb(0.3, 0.24, 0.2), back: rgb(0.3, 0.24, 0.19),
      breast: rgb(0.5, 0.42, 0.36), stern: rgb(0.9, 0.9, 0.87)
    },
    feet: rgb(0.5, 0.5, 0.5)
  }),
  redthroated: swimmer('Red-throated loon', 'Gavia stellata', 0.65, [1, 3], rgb(0.3, 0.3, 0.32), {
    col2: rgb(0.55, 0.56, 0.6), back: rgb(0.24, 0.23, 0.22), throat: rgb(0.45, 0.12, 0.1), bill: rgb(0.12, 0.12, 0.12),
    eye: rgb(0.5, 0.05, 0.05), upbill: 1, groups: [1, 2]
  }),
  spotbill: swimmer('Eastern spot-billed duck', 'Anas zonorhyncha', 0.58, [3, 9], rgb(0.3, 0.25, 0.2), {
    col2: rgb(0.62, 0.58, 0.5), crown: rgb(0.2, 0.16, 0.13), back: rgb(0.25, 0.2, 0.16), breast: rgb(0.45, 0.38, 0.3),
    spec: rgb(0.15, 0.25, 0.6), bill: rgb(0.08, 0.08, 0.08), tip: rgb(0.92, 0.78, 0.12), feet: rgb(0.9, 0.5, 0.15)
  }),
  ampelican: swimmer('American white pelican', 'Pelecanus erythrorhynchos', 1.5, [4, 12], rgb(0.97, 0.96, 0.94), {
    prim: rgb(0.06, 0.06, 0.06), bill: rgb(0.95, 0.6, 0.22), pouch: rgb(0.96, 0.62, 0.25), cheek: rgb(0.95, 0.7, 0.4),
    crest: rgb(0.94, 0.9, 0.8), feet: rgb(0.95, 0.55, 0.2)
  }),
  teal: swimmer('Blue-winged teal', 'Spatula discors', 0.4, [4, 12], rgb(0.5, 0.38, 0.27), {
    col2: rgb(0.36, 0.42, 0.52),
    cheek: rgb(0.95, 0.95, 0.92),
    patch: rgb(0.95, 0.95, 0.92),
    stern: rgb(0.06, 0.06, 0.06),
    back: rgb(0.32, 0.27, 0.22),
    spec: rgb(0.35, 0.5, 0.65),
    bill: rgb(0.12, 0.12, 0.12),
    fem: rgb(0.35, 0.285, 0.21),
    femh: rgb(0.44, 0.37, 0.28),
    femp: {
      crown: rgb(0.18, 0.14, 0.1), line: rgb(0.15, 0.115, 0.08), cheek: rgb(0.86, 0.8, 0.68), mott: rgb(0.12, 0.09, 0.06),
      back: rgb(0.23, 0.185, 0.135)
    },
    feet: rgb(0.9, 0.6, 0.2)
  }),
  pintail: swimmer('Northern pintail', 'Anas acuta', 0.58, [4, 12], rgb(0.62, 0.62, 0.6), {
    col2: rgb(0.32, 0.22, 0.15), breast: rgb(0.94, 0.93, 0.9), back: rgb(0.5, 0.5, 0.5), patch: rgb(0.88, 0.82, 0.65),
    stern: rgb(0.04, 0.04, 0.04), pin: rgb(0.05, 0.05, 0.05), bill: rgb(0.42, 0.48, 0.55), tip: rgb(0.05, 0.05, 0.05),
    fem: rgb(0.54, 0.44, 0.31), femh: rgb(0.6, 0.48, 0.34), femb: rgb(0.3, 0.3, 0.32),
    femp: {mott: rgb(0.22, 0.16, 0.1), back: rgb(0.38, 0.3, 0.21), tail: rgb(0.3, 0.24, 0.18)}, fr: {nl: 0.19, up: [0.06, 0.23]},
    feet: rgb(0.4, 0.42, 0.45)
  }),
  whistlingduck: swimmer('Lesser whistling duck', 'Dendrocygna javanica', 0.42, [6, 16], rgb(0.52, 0.28, 0.13), {
    col2: rgb(0.52, 0.41, 0.29), neckc: rgb(0.46, 0.33, 0.21), crown: rgb(0.2, 0.13, 0.09), back: rgb(0.2, 0.14, 0.09),
    scal: rgb(0.7, 0.44, 0.2), breast: rgb(0.54, 0.35, 0.19), stern: rgb(0.46, 0.21, 0.09), tail: rgb(0.14, 0.1, 0.08),
    bill: rgb(0.2, 0.2, 0.22), feet: rgb(0.25, 0.25, 0.27)
  }),
  littlecormorant: flock('Little cormorant', 'Microcarbo niger', 0.9, [4, 12], rgb(0.05, 0.05, 0.05), {
    bill: rgb(0.2, 0.17, 0.14), alt: [4, 12], needs: 'water'
  }),
  /* more in the sea, seen from above */
  porpoise: {
    name: 'Harbour porpoise', latin: 'Phocoena phocoena', form: 'dolphin', hab: 'sea', n: [2, 5], size: 1.7, col: rgb(0.16, 0.17, 0.19),
    col2: rgb(0.86, 0.86, 0.85), cape: rgb(0.09, 0.1, 0.11)
  },
  minke: {
    name: 'Common minke whale', latin: 'Balaenoptera acutorostrata', form: 'whale', hab: 'sea', n: [1, 2], size: 8,
    col: rgb(0.1, 0.11, 0.13), col2: rgb(0.88, 0.88, 0.86)
  },
  finwhale: {
    name: 'Fin whale', latin: 'Balaenoptera physalus', form: 'whale', hab: 'sea', n: [1, 2], size: 16, col: rgb(0.1, 0.11, 0.12),
    col2: rgb(0.82, 0.82, 0.8), jaw: rgb(0.85, 0.85, 0.83), mk: [['s', 0.2, 0.46, 0.35, 0.1, rgb(0.24, 0.26, 0.28)]]
  },
  spinner: {
    name: 'Spinner dolphin', latin: 'Stenella longirostris', form: 'dolphin', hab: 'sea', n: [6, 12], size: 2, col: rgb(0.22, 0.24, 0.27),
    col2: rgb(0.9, 0.9, 0.88), cape: rgb(0.11, 0.12, 0.14), beakc: rgb(0.1, 0.1, 0.11),
    mk: [['s', 0.1, 0.86, -0.15, 0.45, rgb(0.45, 0.47, 0.5)]]
  },
  narwhal: {
    name: 'Narwhal', latin: 'Monodon monoceros', form: 'whale', hab: 'sea', n: [3, 7], size: 4.4, col: rgb(0.4, 0.4, 0.4),
    col2: rgb(0.82, 0.82, 0.8), tusk: rgb(0.85, 0.8, 0.66), mk: [['p', 30, 0.08, 0.08, 0.9, -0.3, 1, rgb(0.12, 0.13, 0.14)]], small: 1
  },
  whitesided: {
    name: 'Pacific white-sided dolphin', latin: 'Lagenorhynchus obliquidens', form: 'dolphin', hab: 'sea', n: [5, 11], size: 2.3,
    col: rgb(0.14, 0.16, 0.19), col2: rgb(0.92, 0.92, 0.9), cape: rgb(0.08, 0.09, 0.1), fin2: rgb(0.7, 0.72, 0.74),
    beakc: rgb(0.08, 0.08, 0.09),
    mk: [['s', 0.32, 0.72, -0.1, 0.4, rgb(0.62, 0.64, 0.66)], ['s', 0.1, 0.62, 0.62, 0.1, rgb(0.6, 0.62, 0.64)]]
  },
  irrawaddy: {
    name: 'Irrawaddy dolphin', latin: 'Orcaella brevirostris', form: 'dolphin', hab: 'channel', n: [2, 5], size: 2.3,
    col: rgb(0.34, 0.36, 0.4), col2: rgb(0.6, 0.63, 0.68)
  },
  /* A CORAL REEF */
  fusilier: fish('Yellowtail fusilier', 'Caesio cuning', 0.35, [170, 370], rgb(0.2, 0.5, 0.8), {
    col2: rgb(0.9, 0.8, 0.1), tail: rgb(0.9, 0.8, 0.1), belly: rgb(0.85, 0.8, 0.85), mk: [['s', 0.42, 0.82, 0.75, 0.32]], alt: [6, 13],
    speed: 1.2, groups: [1, 2]
  }),
  chromis: fish('Blue-green chromis', 'Chromis viridis', 0.08, [120, 240], rgb(0.3, 0.85, 0.7), {
    alt: [2, 5], speed: 0.7, hover: 1, rad: [6, 14], groups: [1, 3]
  }),
  anthias: fish('Sea goldie', 'Pseudanthias squamipinnis', 0.1, [120, 240], rgb(0.98, 0.45, 0.1), {
    col2: rgb(0.9, 0.3, 0.5), mk: [['s', 0.04, 0.3, -0.05, 0.12]], alt: [2, 6], speed: 0.7, hover: 1, rad: [6, 14], groups: [2, 3]
  }),
  bluetang: fish('Blue tang', 'Paracanthurus hepatus', 0.25, [6, 16], rgb(0.1, 0.25, 0.9), {
    col2: rgb(0.03, 0.03, 0.1), mk: [['s', 0.1, 0.84, 0.68, 0.22], ['s', 0.45, 0.82, -0.15, 0.2]], deep: 0.45, tail: rgb(0.95, 0.85, 0.1),
    alt: [3, 7], speed: 0.7
  }),
  moorishidol: fish('Moorish idol', 'Zanclus cornutus', 0.2, [3, 8], rgb(0.95, 0.93, 0.8), {
    col2: rgb(0.05, 0.05, 0.05), tail: rgb(0.05, 0.05, 0.05),
    mk: [['b', 0.12, 0.32, 0.08], ['b', 0.62, 0.78, 0.05], ['p', 1, 0.25, 0.02, 0.02, -0.2, -0.2, rgb(0.95, 0.6, 0.2)]], deep: 0.6,
    alt: [3, 7], speed: 0.5
  }),
  bannerfish: fish('Schooling bannerfish', 'Heniochus diphreutes', 0.18, [30, 70], rgb(0.95, 0.95, 0.92), {
    col2: rgb(0.05, 0.05, 0.05), finc: rgb(0.95, 0.8, 0.1), mk: [['b', 0.14, 0.33, 0.14], ['b', 0.52, 0.7, 0.16]], deep: 0.6,
    tail: rgb(0.95, 0.8, 0.1), alt: [6, 13], speed: 0.45
  }),
  butterflyfish: fish('Threadfin butterflyfish', 'Chaetodon auriga', 0.2, [4, 10], rgb(0.95, 0.93, 0.85), {
    col2: rgb(0.98, 0.75, 0.1), finc: rgb(0.98, 0.75, 0.1), mk: [['r', 0.6], ['b', 0.06, 0.13, 0, rgb(0.05, 0.05, 0.05)]], deep: 0.6,
    alt: [2, 5], speed: 0.8, hover: 1, rad: [8, 18], groups: [1, 3]
  }),
  trevally: fish('Bigeye trevally', 'Caranx sexfasciatus', 0.7, [70, 170], rgb(0.6, 0.66, 0.7), {
    col2: rgb(0.8, 0.85, 0.88), deep: 0.36, alt: [9, 15], speed: 1.2
  }),
  barracuda: fish('Blackfin barracuda', 'Sphyraena qenie', 1, [70, 170], rgb(0.55, 0.6, 0.64), {
    col2: rgb(0.25, 0.28, 0.3), belly: rgb(0.8, 0.82, 0.84), mk: [['v', 14, 0.22, 0.8], ['t', rgb(0.08, 0.08, 0.09)]], deep: 0.14,
    alt: [9, 15], speed: 1
  }),
  parrotfish: fish('Spotted parrotfish', 'Cetoscarus ocellatus', 0.55, [2, 6], rgb(0.1, 0.65, 0.6), {
    col2: rgb(0.9, 0.5, 0.6), finc: rgb(0.9, 0.5, 0.6), mk: [['s', 0.02, 0.24, 0.05, 0.12], ['p', 14, 0.14, 0.3, 0.8, -0.7, 0.8]],
    deep: 0.4, alt: [2, 5], speed: 0.7
  }),
  batfish: fish('Longfin batfish', 'Platax teira', 0.5, [5, 14], rgb(0.7, 0.7, 0.66), {
    col2: rgb(0.2, 0.2, 0.2), mk: [['b', 0.06, 0.17, 0.02], ['b', 0.28, 0.42, 0.03]], deep: 0.9, alt: [6, 13], speed: 0.5
  }),
  humphead: fish('Humphead wrasse', 'Cheilinus undulatus', 1.3, [1, 2], rgb(0.13, 0.4, 0.4), {
    col2: rgb(0.05, 0.2, 0.26), belly: rgb(0.26, 0.5, 0.42), tail: rgb(0.16, 0.44, 0.4),
    mk: [['s', 0.1, 0.24, 0.42, 0.035], ['s', 0.1, 0.23, 0.2, 0.03], ['k', 34, 0.26, 0.82, -0.7, 0.8], ['t', rgb(0.42, 0.58, 0.28)]], deep: 0.45, alt: [4, 9],
    speed: 0.8
  }),
  blacktip: fish('Blacktip reef shark', 'Carcharhinus melanopterus', 1.5, [1, 3], rgb(0.5, 0.45, 0.4), {
    col2: rgb(0.75, 0.72, 0.68), deep: 0.2, mk: [['t', rgb(0.04, 0.04, 0.04)]], alt: [4, 10], speed: 0.9, groups: [1, 2]
  }),
  clownfish: fish('Orange clownfish', 'Amphiprion percula', 0.08, [3, 6], rgb(0.98, 0.4, 0.04), {
    col2: rgb(0.96, 0.96, 0.94), finc: rgb(0.98, 0.42, 0.05), tail: rgb(0.98, 0.45, 0.06), deep: 0.46,
    mk: [
      ['b', 0.185, 0.335, -0.02, rgb(0.05, 0.04, 0.04)], ['b', 0.2, 0.32, -0.02], ['b', 0.445, 0.625, 0, rgb(0.05, 0.04, 0.04)],
      ['b', 0.46, 0.61, 0], ['b', 0.745, 0.825, 0]
    ],
    alt: [0.6, 0.9], speed: 0.4, hover: 1, rad: [0.7, 1.1], groups: [1, 3]
  }),
  emperor: fish('Emperor angelfish', 'Pomacanthus imperator', 0.34, [1, 2], rgb(0.12, 0.16, 0.56), {
    col2: rgb(0.96, 0.82, 0.14), tail: rgb(0.98, 0.7, 0.08), finc: rgb(0.2, 0.26, 0.66), belly: rgb(0.12, 0.2, 0.5),
    mk: [
      ['s', 0.28, 0.84, 0.72, 0.06], ['s', 0.27, 0.85, 0.46, 0.06], ['s', 0.27, 0.86, 0.2, 0.06], ['s', 0.27, 0.86, -0.06, 0.06],
      ['s', 0.28, 0.85, -0.32, 0.06], ['s', 0.3, 0.82, -0.58, 0.06], ['h', 0.09, rgb(0.86, 0.9, 0.94)],
      ['b', 0.1, 0.17, 0.05, rgb(0.03, 0.03, 0.08)]
    ],
    deep: 0.6, alt: [2, 5], speed: 0.6, hover: 1, rad: [6, 12], groups: [1, 2]
  }),
  clowntrigger: fish('Clown triggerfish', 'Balistoides conspicillum', 0.34, [1, 1], rgb(0.05, 0.05, 0.07), {
    col2: rgb(0.95, 0.95, 0.92), belly: rgb(0.07, 0.07, 0.09), finc: rgb(0.86, 0.86, 0.6), tail: rgb(0.8, 0.8, 0.5),
    mk: [
      ['p', 1, 0.2, 0.26, 0.26, -0.3, -0.3], ['p', 1, 0.24, 0.35, 0.35, -0.68, -0.68], ['p', 1, 0.22, 0.42, 0.42, -0.22, -0.22],
      ['p', 1, 0.22, 0.5, 0.5, -0.66, -0.66], ['p', 1, 0.18, 0.57, 0.57, -0.18, -0.18], ['p', 1, 0.16, 0.64, 0.64, -0.6, -0.6],
      ['p', 1, 0.13, 0.71, 0.71, -0.15, -0.15], ['p', 12, 0.07, 0.36, 0.68, 0.45, 0.85, rgb(0.92, 0.82, 0.24)],
      ['h', 0.075, rgb(0.98, 0.7, 0.08)], ['b', 0.1, 0.125, 0.02, rgb(0.92, 0.9, 0.7)]
    ],
    deep: 0.52, alt: [2, 5], speed: 0.5, hover: 1, rad: [6, 12], groups: [1, 2]
  }),
  lionfish: fish('Red lionfish', 'Pterois volitans', 0.32, [1, 2], rgb(0.62, 0.16, 0.1), {
    col2: rgb(0.95, 0.86, 0.76), finc: rgb(0.74, 0.3, 0.2), tail: rgb(0.8, 0.5, 0.36), belly: rgb(0.86, 0.68, 0.56),
    mk: [
      ['b', 0.06, 0.08, 0.02], ['b', 0.15, 0.18, 0.02], ['b', 0.25, 0.28, 0.01], ['b', 0.35, 0.38, 0], ['b', 0.45, 0.48, 0],
      ['b', 0.55, 0.58, 0], ['b', 0.65, 0.68, 0]
    ],
    deep: 0.34, alt: [1.5, 3], speed: 0.25, hover: 1, rad: [2, 4], groups: [1, 2]
  }),
  snapper: fish('Bluestripe snapper', 'Lutjanus kasmira', 0.25, [45, 90], rgb(0.98, 0.78, 0.08), {
    col2: rgb(0.4, 0.68, 0.98), belly: rgb(0.95, 0.88, 0.8), tail: rgb(0.98, 0.8, 0.1), finc: rgb(0.98, 0.8, 0.1),
    mk: [['s', 0.1, 0.78, 0.66, 0.07], ['s', 0.08, 0.8, 0.36, 0.07], ['s', 0.08, 0.8, 0.06, 0.07], ['s', 0.12, 0.72, -0.24, 0.06]],
    deep: 0.36, alt: [2, 4], speed: 0.6, hover: 1, rad: [6, 11], groups: [1, 2]
  }),
  sergeant: fish('Indo-Pacific sergeant', 'Abudefduf vaigiensis', 0.15, [35, 80], rgb(0.78, 0.88, 0.84), {
    col2: rgb(0.05, 0.06, 0.1), belly: rgb(0.92, 0.95, 0.94), finc: rgb(0.5, 0.56, 0.56),
    mk: [
      ['s', 0.22, 0.7, 0.8, 0.2, rgb(0.95, 0.82, 0.2)], ['b', 0.2, 0.26, 0.02], ['b', 0.33, 0.39, 0.02], ['b', 0.46, 0.52, 0.01],
      ['b', 0.59, 0.65, 0], ['b', 0.72, 0.77, 0]
    ],
    deep: 0.5, alt: [3, 6], speed: 0.6, hover: 1, rad: [6, 12], groups: [1, 3]
  }),
  longnose: fish('Longnose butterflyfish', 'Forcipiger flavissimus', 0.18, [2, 3], rgb(0.99, 0.84, 0.06), {
    col2: rgb(0.06, 0.05, 0.05), finc: rgb(0.99, 0.84, 0.1), tail: rgb(0.86, 0.88, 0.86), belly: rgb(0.99, 0.88, 0.2),
    mk: [['s', 0, 0.24, 0.6, 0.26], ['s', 0, 0.2, -0.35, 0.1, rgb(0.93, 0.94, 0.94)]], deep: 0.5, alt: [2, 5], speed: 0.5,
    hover: 1, rad: [5, 10], groups: [1, 3]
  }),
  cuttlefish: fish('Broadclub cuttlefish', 'Ascarosepion latimanus', 0.45, [1, 2], rgb(0.6, 0.42, 0.28), {
    col2: rgb(0.9, 0.84, 0.72), belly: rgb(0.86, 0.8, 0.72), finc: rgb(0.78, 0.66, 0.54),
    mk: [['v', 9, 0.4, 0.92], ['p', 12, 0.12, 0.42, 0.9, 0.05, 0.8]], deep: 0.3, alt: [1.5, 3], speed: 0.3, hover: 1, rad: [4, 8],
    groups: [1, 2]
  }),
  hawksbill: glider('Hawksbill turtle', 'Eretmochelys imbricata', 1.3, [1, 1], rgb(0.24, 0.18, 0.12), {
    shell: rgb(0.34, 0.18, 0.07), belly: rgb(0.86, 0.76, 0.46), mark: rgb(0.12, 0.07, 0.03), pale: rgb(0.78, 0.55, 0.2), alt: [3, 8],
    groups: [1, 2]
  }),
  greenturtle: glider('Green sea turtle', 'Chelonia mydas', 1.6, [1, 2], rgb(0.24, 0.26, 0.17), {
    shell: rgb(0.27, 0.23, 0.13), belly: rgb(0.78, 0.72, 0.5), mark: rgb(0.13, 0.1, 0.05), pale: rgb(0.5, 0.44, 0.27), alt: [5, 11],
    groups: [1, 2]
  }),
  manta: glider('Reef manta ray', 'Mobula alfredi', 3.5, [1, 3], rgb(0.05, 0.06, 0.08), {
    belly: rgb(0.88, 0.88, 0.86), patch: rgb(0.62, 0.64, 0.66), spot: rgb(0.08, 0.08, 0.1), alt: [10, 15]
  }),
  eagleray: glider('Spotted eagle ray', 'Aetobatus ocellatus', 1.8, [2, 6], rgb(0.12, 0.14, 0.2), {
    belly: rgb(0.92, 0.92, 0.9), spots: rgb(0.9, 0.9, 0.88), alt: [6, 12]
  }),
  moonjelly: jelly('Moon jellyfish', 'Aurelia aurita', 0.3, [10, 26], rgb(0.8, 0.85, 0.95), {ring: rgb(0.72, 0.5, 0.78), alt: [7, 14]}),
  /* A KELP FOREST */
  garibaldi: fish('Garibaldi', 'Hypsypops rubicundus', 0.3, [2, 6], rgb(0.98, 0.4, 0.05), {
    deep: 0.5, alt: [2, 6], speed: 0.7, hover: 1, rad: [8, 18], groups: [2, 4]
  }),
  blacksmith: fish('Blacksmith', 'Chromis punctipinnis', 0.25, [115, 230], rgb(0.25, 0.33, 0.5), {
    col2: rgb(0.15, 0.2, 0.3), mk: [['p', 9, 0.12, 0.55, 0.8, -0.2, 0.8]], deep: 0.4, alt: [4, 11], speed: 0.6, hover: 1, rad: [8, 15],
    groups: [1, 2]
  }),
  senorita: fish('Señorita', 'Halichoeres californicus', 0.2, [14, 34], rgb(0.9, 0.6, 0.25), {
    belly: rgb(0.92, 0.85, 0.7), mk: [['p', 1, 0.5, 0.84, 0.84, 0, 0, rgb(0.05, 0.05, 0.05)]], deep: 0.2, alt: [3, 9], speed: 0.5
  }),
  kelpbass: fish('Kelp bass', 'Paralabrax clathratus', 0.5, [3, 9], rgb(0.36, 0.34, 0.2), {
    col2: rgb(0.6, 0.56, 0.4), mk: [['p', 10, 0.22, 0.25, 0.8, -0.1, 0.7]], deep: 0.32, alt: [4, 10], speed: 0.8, hover: 1, rad: [12, 26]
  }),
  sheephead: fish('California sheephead', 'Bodianus pulcher', 0.6, [1, 3], rgb(0.8, 0.2, 0.15), {
    col2: rgb(0.06, 0.06, 0.07), tail: rgb(0.06, 0.06, 0.07),
    mk: [['h', 0.3], ['r', 0.66], ['p', 1, 0.35, 0.07, 0.07, -0.6, -0.6, rgb(0.92, 0.9, 0.86)]], deep: 0.4, alt: [2, 6], speed: 0.6,
    groups: [1, 2]
  }),
  leopardshark: fish('Leopard shark', 'Triakis semifasciata', 1.4, [2, 6], rgb(0.5, 0.46, 0.4), {
    col2: rgb(0.2, 0.18, 0.16), deep: 0.16, belly: rgb(0.75, 0.72, 0.66),
    mk: [['v', 11, 0.18, 0.84], ['p', 16, 0.14, 0.15, 0.85, -0.3, 0.5]], alt: [1.5, 4], speed: 0.6
  }),
  sardine: fish('Pacific sardine', 'Sardinops sagax', 0.2, [300, 600], rgb(0.6, 0.68, 0.75), {
    col2: rgb(0.85, 0.9, 0.92), mk: [['p', 6, 0.12, 0.25, 0.55, 0.2, 0.2, rgb(0.1, 0.12, 0.15)]], deep: 0.2, alt: [8, 15], speed: 0.8
  }),
  giantseabass: fish('Giant sea bass', 'Stereolepis gigas', 1.8, [1, 1], rgb(0.2, 0.2, 0.2), {
    col2: rgb(0.3, 0.3, 0.3), mk: [['p', 22, 0.07, 0.2, 0.85, -0.5, 0.7, rgb(0.08, 0.08, 0.08)]], deep: 0.42, alt: [3, 7], speed: 0.5
  }),
  harborseal: fish('Harbour seal', 'Phoca vitulina', 1.6, [1, 3], rgb(0.4, 0.4, 0.4), {
    col2: rgb(0.6, 0.6, 0.6), deep: 0.3, mk: [['p', 22, 0.06, 0.12, 0.85, -0.5, 0.8, rgb(0.15, 0.15, 0.15)]], alt: [6, 14], speed: 1.4
  }),
  sealion: fish('California sea lion', 'Zalophus californianus', 2.1, [2, 5], rgb(0.3, 0.2, 0.13), {deep: 0.26, alt: [8, 15], speed: 2.5}),
  opaleye: fish('Opaleye', 'Girella nigricans', 0.35, [8, 20], rgb(0.3, 0.4, 0.33), {
    mk: [['p', 2, 0.2, 0.42, 0.56, 0.55, 0.55, rgb(0.8, 0.82, 0.75)]], deep: 0.42, alt: [3, 8], speed: 0.5
  }),
  halfmoon: fish('Halfmoon', 'Medialuna californiensis', 0.3, [10, 24], rgb(0.36, 0.45, 0.56), {deep: 0.42, alt: [5, 12], speed: 0.6}),
  jackmackerel: fish('Pacific jack mackerel', 'Trachurus symmetricus', 0.5, [170, 370], rgb(0.45, 0.55, 0.5), {
    col2: rgb(0.8, 0.85, 0.8), deep: 0.22, alt: [8, 15], speed: 1
  }),
  batray: glider('Bat ray', 'Myliobatis californica', 1.2, [1, 4], rgb(0.2, 0.17, 0.14), {belly: rgb(0.88, 0.86, 0.82), alt: [2, 6]}),
  seanettle: jelly('Pacific sea nettle', 'Chrysaora fuscescens', 0.5, [6, 16], rgb(0.85, 0.5, 0.2), {
    stripe: rgb(0.42, 0.15, 0.06), tent: rgb(0.5, 0.12, 0.08), arm: rgb(0.95, 0.86, 0.72), alt: [8, 15], long: 1
  }),
  /* THE DEEP */
  spermwhale: fish('Sperm whale', 'Physeter macrocephalus', 15, [1, 3], rgb(0.2, 0.2, 0.22), {
    col2: rgb(0.28, 0.28, 0.3), deep: 0.22, alt: [30, 55], speed: 1.4, rad: [110, 180]
  }),
  finwhaledeep: fish('Fin whale', 'Balaenoptera physalus', 19, [1, 2], rgb(0.16, 0.18, 0.2), {
    col2: rgb(0.5, 0.52, 0.55), jaw: rgb(0.8, 0.8, 0.78), deep: 0.15, alt: [35, 60], speed: 2.6, rad: [120, 190]
  }),
  blueshark: fish('Blue shark', 'Prionace glauca', 2.8, [1, 3], rgb(0.15, 0.3, 0.6), {
    col2: rgb(0.8, 0.85, 0.9), deep: 0.15, alt: [15, 40], speed: 0.7, groups: [1, 2]
  }),
  whaleshark: fish('Whale shark', 'Rhincodon typus', 10, [1, 1], rgb(0.27, 0.34, 0.42), {
    col2: rgb(0.5, 0.56, 0.62), deep: 0.2,
    /* narrow pale lines down its flanks, with rows of pale spots between them */
    mk: [['v', 13, 0.16, 0.74, rgb(0.5, 0.58, 0.66), 0.006], ['p', 90, 0.036, 0.03, 0.76, -0.25, 0.95, rgb(0.7, 0.78, 0.84)]], alt: [25, 45],
    speed: 0.9, rad: [100, 170]
  }),
  bluefin: fish('Atlantic bluefin tuna', 'Thunnus thynnus', 2.2, [8, 20], rgb(0.1, 0.15, 0.3), {
    col2: rgb(0.7, 0.75, 0.8), finc: rgb(0.85, 0.75, 0.2), deep: 0.3, alt: [18, 40], speed: 2.2, rad: [100, 180]
  }),
  bluejack: fish('Blue jack mackerel', 'Trachurus picturatus', 0.3, [420, 830], rgb(0.3, 0.5, 0.6), {
    col2: rgb(0.8, 0.86, 0.9), deep: 0.22, alt: [8, 22], speed: 0.9
  }),
  commondolphin: fish('Common dolphin', 'Delphinus delphis', 2.2, [5, 12], rgb(0.14, 0.15, 0.18), {
    col2: rgb(0.8, 0.7, 0.45), deep: 0.24, belly: rgb(0.9, 0.9, 0.88),
    mk: [['s', 0.14, 0.48, -0.15, 0.36], ['s', 0.5, 0.86, -0.2, 0.3, rgb(0.5, 0.52, 0.56)]], alt: [28, 48], speed: 3.5, rad: [100, 180]
  }),
  sunfish: fish('Ocean sunfish', 'Mola mola', 1.8, [1, 1], rgb(0.5, 0.52, 0.56), {deep: 1, alt: [15, 35], speed: 0.5}),
  yellowmouth: fish('Yellowmouth barracuda', 'Sphyraena viridensis', 0.8, [60, 140], rgb(0.5, 0.56, 0.6), {
    deep: 0.13, alt: [8, 20], speed: 1
  }),
  /* what the Great Barrier Reef has and the island's reef has not */
  potatocod: fish('Potato cod', 'Epinephelus tukula', 1.5, [1, 2], rgb(0.42, 0.39, 0.33), {
    col2: rgb(0.13, 0.12, 0.11), belly: rgb(0.54, 0.5, 0.43), finc: rgb(0.24, 0.22, 0.2), tail: rgb(0.34, 0.32, 0.29),
    mk: [['m', 14, 0.15, 0.26, 0.8, -0.66, 0.78, 1, 1.2], ['p', 9, 0.05, 0.03, 0.26, -0.4, 0.7]], deep: 0.37, alt: [2, 4], speed: 0.7,
    hover: 1, rad: [6, 12], groups: [1, 2]
  }),
  coraltrout: fish('Common coral trout', 'Plectropomus leopardus', 0.6, [1, 3], rgb(0.84, 0.24, 0.12), {
    col2: rgb(0.32, 0.6, 0.98), belly: rgb(0.92, 0.56, 0.46), finc: rgb(0.7, 0.2, 0.12),
    mk: [['p', 38, 0.06, 0.03, 0.78, -0.62, 0.85]], deep: 0.28, alt: [1.5, 4], speed: 0.8, hover: 1, rad: [6, 12], groups: [2, 3]
  }),
  tuskfish: fish('Harlequin tuskfish', 'Choerodon fasciatus', 0.27, [1, 2], rgb(0.76, 0.84, 0.9), {
    col2: rgb(0.95, 0.4, 0.06), belly: rgb(0.86, 0.9, 0.92), finc: rgb(0.95, 0.38, 0.1), tail: rgb(0.93, 0.9, 0.86),
    mk: [
      ['r', 0.64, rgb(0.1, 0.08, 0.12)], ['b', 0.04, 0.09, 0.02], ['b', 0.14, 0.2, 0.02], ['b', 0.25, 0.31, 0.01], ['b', 0.36, 0.42, 0],
      ['b', 0.47, 0.53, 0], ['b', 0.58, 0.63, 0]
    ],
    deep: 0.42, alt: [1.5, 3], speed: 0.6, hover: 1, rad: [5, 10], groups: [2, 3]
  }),
  sweetlips: fish('Diagonal-banded sweetlips', 'Plectorhinchus lineatus', 0.5, [6, 14], rgb(0.86, 0.88, 0.86), {
    col2: rgb(0.05, 0.05, 0.06), belly: rgb(0.95, 0.95, 0.92), finc: rgb(0.98, 0.82, 0.1), tail: rgb(0.98, 0.82, 0.12),
    mk: [
      ['d', 0.06, 0.3, 0.26, 0.9, 0.07], ['d', 0.13, 0.05, 0.42, 0.88, 0.075], ['d', 0.24, -0.1, 0.57, 0.86, 0.075],
      ['d', 0.38, -0.12, 0.69, 0.82, 0.07], ['d', 0.52, -0.1, 0.78, 0.7, 0.06], ['h', 0.035, rgb(0.98, 0.84, 0.16)]
    ],
    deep: 0.36, alt: [1.5, 3], speed: 0.4, hover: 1, rad: [3, 6], groups: [2, 3]
  }),
  barrieranemonefish: fish('Barrier Reef anemonefish', 'Amphiprion akindynos', 0.1, [2, 5], rgb(0.62, 0.33, 0.08), {
    col2: rgb(0.94, 0.95, 0.96), finc: rgb(0.78, 0.46, 0.1), tail: rgb(0.95, 0.94, 0.9), belly: rgb(0.82, 0.52, 0.14), deep: 0.5,
    mk: [
      ['b', 0.185, 0.305, 0, rgb(0.05, 0.04, 0.04)], ['b', 0.2, 0.29, 0], ['b', 0.515, 0.625, -0.02, rgb(0.05, 0.04, 0.04)],
      ['b', 0.53, 0.61, -0.02]
    ],
    alt: [0.6, 0.9], speed: 0.4, hover: 1, rad: [0.7, 1.1], groups: [1, 3]
  }),
  scribbledangel: fish('Scribbled angelfish', 'Chaetodontoplus duboulayi', 0.25, [1, 2], rgb(0.05, 0.08, 0.24), {
    col2: rgb(0.99, 0.82, 0.08), tail: rgb(0.99, 0.82, 0.08), belly: rgb(0.08, 0.14, 0.36), finc: rgb(0.07, 0.12, 0.36),
    mk: [
      ['b', 0.2, 0.33, 0.02], ['b', 0.1, 0.19, 0.03, rgb(0.06, 0.07, 0.16)], ['h', 0.075], ['s', 0.3, 0.84, 0.86, 0.1],
      ['s', 0.36, 0.82, 0.42, 0.03, rgb(0.2, 0.42, 0.9)], ['s', 0.36, 0.83, 0.1, 0.03, rgb(0.2, 0.42, 0.9)],
      ['s', 0.36, 0.82, -0.24, 0.03, rgb(0.2, 0.42, 0.9)]
    ],
    deep: 0.54, alt: [1.5, 4], speed: 0.6, hover: 1, rad: [6, 11], groups: [1, 3]
  }),
  /* it grazes: it keeps right over the meadow, and goes slowly */
  dugong: fish('Dugong', 'Dugong dugon', 2.7, [1, 3], rgb(0.3, 0.24, 0.18), {
    belly: rgb(0.5, 0.41, 0.33), finc: rgb(0.25, 0.2, 0.15), tail: rgb(0.27, 0.22, 0.17), deep: 0.25, alt: [0.9, 1.2], speed: 1.6,
    hover: 1, rad: [9, 14], groups: [2, 3]
  }),
  amberjack: fish('Greater amberjack', 'Seriola dumerili', 1.1, [6, 16], rgb(0.5, 0.5, 0.4), {
    col2: rgb(0.8, 0.75, 0.5), belly: rgb(0.82, 0.8, 0.74),
    mk: [['s', 0.06, 0.82, 0.15, 0.1], ['b', 0.02, 0.09, -0.06, rgb(0.2, 0.18, 0.14)]], deep: 0.28, alt: [8, 20], speed: 1.2
  }),
  grouper: fish('Dusky grouper', 'Epinephelus marginatus', 0.9, [1, 2], rgb(0.3, 0.24, 0.18), {
    col2: rgb(0.5, 0.45, 0.3), mk: [['m', 15, 0.13, 0.16, 0.84, -0.6, 0.8, 0.6, 1.7]], deep: 0.38, alt: [2, 5], speed: 0.6, hover: 1, rad: [10, 22],
    groups: [1, 3]
  }),
  devilray: glider('Sicklefin devil ray', 'Mobula tarapacana', 3, [4, 10], rgb(0.25, 0.28, 0.2), {
    belly: rgb(0.85, 0.85, 0.82), fr: {tf: -0.15, bulge: 1.6, hollow: 0.5}, alt: [14, 30]
  }),
  loggerhead: glider('Loggerhead sea turtle', 'Caretta caretta', 1.5, [1, 2], rgb(0.4, 0.26, 0.14), {
    shell: rgb(0.42, 0.24, 0.11), belly: rgb(0.82, 0.68, 0.4), mark: rgb(0.3, 0.15, 0.07), pale: rgb(0.76, 0.6, 0.34), alt: [20, 40]
  }),
  /* the young ones, that feed round the Azores for years before they go back to the beach where they hatched */
  youngloggerhead: glider('Loggerhead sea turtle', 'Caretta caretta', 0.5, [1, 2], rgb(0.42, 0.28, 0.16), {
    shell: rgb(0.44, 0.27, 0.13), belly: rgb(0.82, 0.68, 0.4), mark: rgb(0.32, 0.17, 0.08), pale: rgb(0.76, 0.6, 0.34), alt: [20, 40],
    /* a shell nearly as broad as it is long, a head large for its body, long flippers */
    fr: {sl: 0.5, sw: 0.218, sh: 0.112, taper: 0.45, hl: 0.17, hw: 0.1, nf: 0.24, ff: 0.19, fl: 0.42, fc: 0.115, hlen: 0.13, keel: 1}
  }),
  mauvestinger: jelly('Mauve stinger', 'Pelagia noctiluca', 0.1, [14, 34], rgb(0.8, 0.45, 0.7), {
    wart: rgb(0.92, 0.66, 0.86), tent: rgb(0.72, 0.36, 0.62), arm: rgb(0.86, 0.52, 0.76), alt: [10, 35], long: 1
  })
});
/* THE KINDS OF THE NIGHT (hours.js says when each is out). An owl or a nightjar flies low over open ground, back and forth
   (quarters: world.js lays its round there); bats hunt insects in a loose cloud, and the great fruit bats go over in a
   stream to the trees that bear. face: an owl's pale disc. The soldierfish and squirrelfish hang under the ledges by
   day and come out over the reef at dark */
Object.assign(FAUNA, {
  barnowl: flock('Western barn owl', 'Tyto alba', 0.9, [1, 1], rgb(0.72, 0.52, 0.28), {
    under: rgb(0.95, 0.94, 0.9), flight: rgb(0.7, 0.54, 0.33), flightu: rgb(0.93, 0.92, 0.88), head: rgb(0.94, 0.92, 0.87),
    tailc: rgb(0.78, 0.64, 0.42), quarters: 1, alt: [3, 5], rad: [28, 50]
  }),
  ambarnowl: flock('American barn owl', 'Tyto furcata', 1.0, [1, 1], rgb(0.66, 0.46, 0.25), {
    under: rgb(0.92, 0.88, 0.8), flight: rgb(0.62, 0.46, 0.28), flightu: rgb(0.9, 0.87, 0.8), head: rgb(0.92, 0.89, 0.83),
    tailc: rgb(0.7, 0.55, 0.36), quarters: 1, alt: [3, 5], rad: [28, 50]
  }),
  tawnyowl: flock('Tawny owl', 'Strix aluco', 0.98, [1, 1], rgb(0.3, 0.2, 0.12), {
    under: rgb(0.56, 0.45, 0.32), flight: rgb(0.26, 0.18, 0.12), flightu: rgb(0.5, 0.41, 0.3), head: rgb(0.38, 0.28, 0.18),
    quarters: 1, alt: [4, 7], rad: [26, 44]
  }),
  uralowl: flock('Ural owl', 'Strix uralensis', 1.2, [1, 1], rgb(0.42, 0.38, 0.33), {
    under: rgb(0.7, 0.67, 0.6), flight: rgb(0.34, 0.3, 0.26), flightu: rgb(0.62, 0.58, 0.52), head: rgb(0.6, 0.56, 0.5),
    quarters: 1, alt: [4, 7], rad: [30, 50], fr: {tl: 0.17, tail: 'wedge'}
  }),
  nightjar: flock('European nightjar', 'Caprimulgus europaeus', 0.57, [1, 2], rgb(0.26, 0.22, 0.18), {
    under: rgb(0.3, 0.25, 0.2), tailc: rgb(0.24, 0.2, 0.17), quarters: 1, alt: [3, 6], rad: [24, 40], when: ['spring', 'summer']
  }),
  nighthawk: flock('Common nighthawk', 'Chordeiles minor', 0.57, [3, 7], rgb(0.24, 0.22, 0.2), {
    under: rgb(0.42, 0.38, 0.34), carpal: rgb(0.92, 0.92, 0.9), swirl: 1, alt: [10, 24], when: ['summer']
  }),
  lessernighthawk: flock('Lesser nighthawk', 'Chordeiles acutipennis', 0.45, [3, 7], rgb(0.34, 0.29, 0.23), {
    under: rgb(0.46, 0.38, 0.3), carpal: rgb(0.92, 0.9, 0.86), swirl: 1, alt: [4, 10], when: ['spring', 'summer']
  }),
  largetailed: flock('Large-tailed nightjar', 'Caprimulgus macrurus', 0.62, [1, 2], rgb(0.27, 0.22, 0.17), {
    under: rgb(0.32, 0.26, 0.2), tailc: rgb(0.3, 0.26, 0.2), quarters: 1, alt: [4, 7], rad: [24, 40]
  }),
  pipistrelle: flock('Common pipistrelle', 'Pipistrellus pipistrellus', 0.22, [8, 18], rgb(0.14, 0.1, 0.07), {
    flight: rgb(0.07, 0.055, 0.05), swirl: 1, alt: [4, 9], when: ['spring', 'summer', 'autumn']
  }),
  jpipistrelle: flock('Japanese pipistrelle', 'Pipistrellus abramus', 0.22, [8, 18], rgb(0.2, 0.16, 0.12), {
    flight: rgb(0.09, 0.075, 0.065), swirl: 1, alt: [4, 9], when: ['spring', 'summer', 'autumn']
  }),
  freetail: flock('Mexican free-tailed bat', 'Tadarida brasiliensis', 0.3, [30, 60], rgb(0.2, 0.16, 0.13), {
    flight: rgb(0.1, 0.085, 0.075), swirl: 1, alt: [14, 30], groups: [1, 2], when: ['spring', 'summer', 'autumn']
  }),
  strawbat: flock('Straw-coloured fruit bat', 'Eidolon helvum', 0.76, [16, 36], rgb(0.5, 0.38, 0.2), {
    flight: rgb(0.08, 0.065, 0.055), head: rgb(0.34, 0.26, 0.16), alt: [16, 32]
  }),
  flyingfox: flock('Indian flying fox', 'Pteropus medius', 1.2, [8, 20], rgb(0.4, 0.22, 0.09), {
    flight: rgb(0.06, 0.05, 0.045), head: rgb(0.16, 0.1, 0.06), alt: [16, 34]
  }),
  pacificfox: flock('Pacific flying fox', 'Pteropus tonganus', 1.0, [4, 12], rgb(0.42, 0.33, 0.18), {
    flight: rgb(0.06, 0.05, 0.045), head: rgb(0.1, 0.075, 0.055), alt: [14, 30]
  }),
  bulldogbat: flock('Greater bulldog bat', 'Noctilio leporinus', 0.6, [3, 8], rgb(0.5, 0.27, 0.11), {
    flight: rgb(0.14, 0.09, 0.06), swirl: 1, alt: [3, 6], needs: 'water'
  }),
  soldierfish: fish('Crimson soldierfish', 'Myripristis murdjan', 0.22, [12, 26], rgb(0.8, 0.16, 0.12), {
    col2: rgb(0.32, 0.04, 0.05), belly: rgb(0.9, 0.5, 0.46), finc: rgb(0.85, 0.12, 0.1), mk: [['d', 0.29, 0.85, 0.27, -0.6, 0.05]], deep: 0.42,
    alt: [1, 3], speed: 0.6, hover: 1, rad: [4, 8], groups: [1, 2]
  }),
  sabresquirrel: fish('Sabre squirrelfish', 'Sargocentron spiniferum', 0.35, [2, 6], rgb(0.8, 0.12, 0.08), {
    col2: rgb(0.95, 0.75, 0.7), belly: rgb(0.86, 0.36, 0.3), finc: rgb(0.92, 0.5, 0.14), deep: 0.42, alt: [1, 3], speed: 0.6, hover: 1,
    rad: [4, 9]
  }),
  blackbarsoldier: fish('Blackbar soldierfish', 'Myripristis jacobus', 0.2, [10, 24], rgb(0.84, 0.17, 0.1), {
    col2: rgb(0.1, 0.03, 0.03), belly: rgb(0.92, 0.55, 0.48), finc: rgb(0.88, 0.2, 0.14), mk: [['d', 0.3, 0.85, 0.28, -0.6, 0.06]], deep: 0.4,
    alt: [1, 3], speed: 0.6, hover: 1, rad: [4, 8], groups: [1, 2]
  }),
  longspinesquirrel: fish('Longspine squirrelfish', 'Holocentrus rufus', 0.2, [3, 8], rgb(0.84, 0.28, 0.2), {
    col2: rgb(0.95, 0.8, 0.76), belly: rgb(0.93, 0.7, 0.64), finc: rgb(0.9, 0.62, 0.5),
    mk: [['s', 0.2, 0.82, 0.4, 0.06], ['s', 0.2, 0.82, 0, 0.06], ['s', 0.2, 0.8, -0.35, 0.06]], deep: 0.33, alt: [1, 3], speed: 0.6, hover: 1,
    rad: [4, 8]
  })
});
/* THE SEAS that have a file of their own, with all that lives in and by them: the Caribbean, the Mediterranean under the
   surface, the Gulf of California and the kelp coast of California. Each gives its kinds here, and its sea (REEF) and
   what else it has to its region (BIOMES, below). shore.js: the small animals of the water's edge in all of them;
   plenty.js: more small life for every region with land; LANDS: the regions that came later, each whole in its own file */
for (const sea of [caribbean, midsea, cortez, kelpcoast, antarctic, shore, plenty, ...Object.values(LANDS)]) {
  /* a key that is there already would take the other kind's place without a word: Japan's red spider lily went so for a day */
  for (const [table, own] of [[FLORA, sea.FLORA || {}], [LOW, sea.LOW || {}], [FAUNA, sea.FAUNA]]) {
    const twice = Object.keys(own).filter(key => Object.hasOwn(table, key));
    if (twice.length) throw new Error(`two kinds have the same key: ${twice.join(', ')}`);
    Object.assign(table, own);
  }
}
/* birds of the air that keep to the water */
for (const [k, n] of Object.entries({
  tern: 'water', whitetern: 'sea', pelican: 'sea', frigatebird: 'sea', flamingoflight: 'water', eagle: 'water'
}))
  FAUNA[k].needs = n;

/* PARTS OF THE EARTH. seasons: how often each is drawn; season: what a season changes (its name, the colours of the
   ground, snow, the looks of the light it favours). layouts: the shapes its worlds can have (world.js has them),
   titles: what such a world is called. hill: how high the land rises, from and to. cover: how thick the woods are,
   woodAt: how much of the land they take (lower: more). far: how many ranges stand on the horizon. peaks: real
   mountains stand round it far off instead (peaks.js), but where the sea is in the way. treeN, shrubN, flowerN, faunaN:
   how many kinds one world takes, from and to. smallLife, smallN: the small animals a world has besides (small in
   world.js), and how many kinds of them. under: a part of the sea, seen from below the surface: how far above the
   floor the surface lies, and how fast the light goes out. ice, in a season: the lakes are frozen, out to where the
   water is that deep: 99 is all of them; less leaves the middle of a river or a deep lake open. sky: its weather: how
   much more or less often than elsewhere each kind of sky comes (SKIES in world.js: noon, grey, mist, rain, storm,
   snow, night ...; 0 for never), for the region and again for a season. inland: far from any sea (parts.js). dry: no ponds and
   no brooks, sandy washes instead (WASH in world.js). sunTop: the highest the sun stands there, in
   degrees. belts: how high up a mountain a kind stands, from and to, as a share of the way to where the trees end
   (inBelt in world.js); stands: how high up the land lies as a whole, in the shapes that are no valley. Of the dry
   lands (namib.js): grounds: other colours of the ground in one shape; what is set by the way of the eye on bare land
   (bareland.js), each by the shape: near: groups of plants, blocks: heaps of dark stone (ground.block, its
   colour; without it worn stones); full: so many tufts more to a step where the grass is thick (flora.js); drifts:
   its grass stands in drifts; inselbergs: clusters of hills far out on the plain (ranges.js); bold: how much higher its
   hills are than others; ground.pave: the dark pebbles of a gravel plain;
   rim: the shapes with dunes on their horizon; panTree: the dead tree that stands on the clay pans of the dunes. */
/* the hunters: they keep away from the herds, and the herds from them (hunt) */
for (const k of [
  'polarbear', 'brownbear', 'blackbear', 'moonbear', 'wolf', 'arcticwolf', 'coyote', 'lynx', 'bobcat', 'lion',
  'cheetah', 'hyena', 'tiger'
])
  FAUNA[k].hunt = 1;
/* A GOOSE, A SWAN OR A CRANE ON THE LAND: geese and swans feed on grass as much as on the water, and a flock comes down
   out of the air to do it. ashore(d): the same kind as a bird that walks (waders.js): the wader of that name where
   there is one (a crane), else one made of its own colours; null for a kind that does not come to the land. GRAZE: how
   tall it stands with its head up, by its genus, in shares of its span (a flock) or of its length (a bird on the water)
   */
const GRAZE = {Anser: [0.5], Branta: [0.5], Cygnus: [0, 0.86], Alopochen: [0, 0.95]},
  DARK = rgb(0.12, 0.11, 0.1);
export function ashore(def) {
  if (def._ash !== undefined) return def._ash;
  const g = def.latin.split(' ')[0],
    k = GRAZE[g],
    air = def.form === 'flock';
  let o = null;
  const w = Object.values(FAUNA).find(f => f.form === 'wader' && f.latin === def.latin);
  if (w) o = {...w, hab: 'meadow', _w: undefined};
  else if (k && (air ? k[0] : k[1])) {
    const head = air ? def.head || def.col : def.col2 || def.col,
      black = head[0] < 0.1 && def.col[0] > 0.1;
    o = {
      name: def.name, latin: def.latin, form: 'wader', hab: 'meadow', size: air ? def.span * k[0] : def.size * k[1],
      n: def.n, col: def.back || def.col, legc: def.feet || (black || head[0] < 0.1 ? DARK : def.bill || DARK),
      bill: def.bill || DARK, prim: def.tip && air ? def.tip : def.prim || null,
      neckc: def.neckc || (air || !def.col2 ? head : def.col2), bellyc: def.under || def.col2 || def.col,
      wingc: def.wingc || null,
      cheek: black && g === 'Branta' && def.latin !== 'Branta bernicla' ? rgb(0.9, 0.9, 0.87) : null
    };
  }
  if (o) o.grazer = 1;
  return (def._ash = o);
}
/* A FLOCK THAT RESTS (hours.js) is not on the wing: the same birds standing in the shallows, where geese and cranes spend
   the night out of a fox's reach; null for a kind that does not come to the ground */
export function roosting(def) {
  if (def._roost !== undefined) return def._roost;
  const standing = ashore(def);
  return (def._roost = standing && {...standing, hab: 'shallows', _w: undefined, _ash: undefined, _roost: undefined});
}
/* A FISH THAT RESTS (hours.js): the same fish asleep, each on its own place low over the bed, hardly moving */
export function asleep(def) {
  return (
    def._asleep ||
    (def._asleep = {
      ...def, hover: 1, asleep: 1, speed: 0.04, alt: [0.3, 0.6], rad: [3 + def.size * 4, 6 + def.size * 8], _f: undefined, _w: undefined
    })
  );
}
/* WHAT A KIND DOES OTHERWISE IN THIS WORLD (def.shift): in a season, where snow lies, or in one region it eats something
   else or stands on other ground. An eland, an elephant and an impala graze the green grass after the rains and browse
   when it has dried; red deer, sika and mountain hares live on twigs and bark under snow, a jackrabbit on shrubs in the
   cold half of the year; a long-billed curlew breeds on the dry prairie and winters on the shore. The kind itself where
   nothing differs, else always the same other one */
const shifted = new Map();
export const asThere = (key, W) => shiftedTo(FAUNA[key], key, W);
/* and a low plant: a strawberry flowers in spring, bears in summer and has only its leaves in autumn */
export const growsAs = (key, W) => shiftedTo(LOW[key], key, W);
function shiftedTo(def, key, W) {
  const shift = def.shift;
  if (!shift) return def;
  const names = [W.season, W.snow ? 'snow' : '', W.biome].filter(name => shift[name]);
  if (!names.length) return def;
  const id = [key, ...names].join(' ');
  if (!shifted.has(id)) shifted.set(id, Object.assign({...def, _b: undefined, _w: undefined}, ...names.map(name => shift[name])));
  return shifted.get(id);
}
/* when each kind is about, and in what weather: hours.js */
setHabits(FAUNA);
/* lean: how little grows in a region, 0 to 1. Lean land feeds few animals; so does any land under snow */
export const BIOMES = {
  boreal: {
    title: 'Boreal lake country',
    where: 'the taiga of the north',
    seasons: {summer: 3, autumn: 3, winter: 1.6},
    season: {
      summer: {name: 'midsummer', sky: {night: 0.5}},
      autumn: {name: 'autumn', ground: {grassA: rgb(0.44, 0.3, 0.09), grassB: rgb(0.5, 0.2, 0.07)}, away: ['osprey']},
      winter: {
        name: 'deep winter', snow: 1, ice: 99, sky: {noon: 0, night: 1.8, snow: 1.2},
        looks: {silver: 2, rose: 2, jade: 1},
        away: [
          'brownbear', 'whooper', 'loon', 'crane', 'beangoose', 'mallard', 'goldeneye', 'osprey', 'minke',
          'greenshank', 'europeangoldenplover', 'greenwinged', 'wigeon', 'goosander', 'fieldfare', 'commongull'
        ]
      }
    },
    layouts: {
      lakes: 2, archipelago: 1.2, island: 0.5, bay: 0.8, coast: 0.8, plain: 1, hills: 1.2, river: 1.5, wetland: 1.2,
      delta: 0.6, valley: 0.6
    },
    titles: {
      coast: 'Taiga shore', plain: 'Taiga and mire', hills: 'Forest hills of the north', river: 'Taiga river',
      wetland: 'Northern mire', delta: 'Delta in the taiga', valley: 'Mountain valley of the north'
    },
    hill: [7, 16],
    looks: {golden: 1.2, rose: 1, silver: 1.3, ember: 0.8, jade: 1.1},
    sky: {mist: 1.5, grey: 1.2, rain: 1.2, noon: 0.6, night: 0.8},
    ground: {
      sand: rgb(0.5, 0.43, 0.32), rock: rgb(0.3, 0.28, 0.27), rock2: rgb(0.4, 0.33, 0.29),
      grassA: rgb(0.15, 0.25, 0.075), grassB: rgb(0.22, 0.25, 0.1)
    },
    far: [3, 7],
    cover: 1,
    woodAt: 0.44,
    boulders: 70,
    trees: [
      'spruce', 'scotspine', 'birch', 'larch', 'rowan', 'euaspen', 'downybirch', 'greyalder', 'goatwillow',
      'siberianfir', 'siberianspruce', 'birdcherry'
    ],
    treeN: [5, 8],
    shrubs: ['juniper', 'labtea', 'tealeafwillow', 'dwarfbirch', 'leatherleaf'],
    shrubN: [3, 5],
    low: [
      'grass', 'tuftedhair', 'reed', 'fireweed', 'cottongrass', 'heather', 'lingonberry', 'cloudberry',
      'globeflower', 'cranesbill', 'bilberry', 'harebell', 'haircap', 'woodmoss', 'crowberry', 'woodsorrel',
      'silverweed', 'marshmarigold', 'spottedorchid', 'yarrow', 'fairyring', 'flyagaric'
    ],
    flowerN: [6, 9],
    fauna: [
      'moose', 'reindeer', 'brownbear', 'whooper', 'loon', 'crane', 'beangoose', 'eagle', 'raven', 'mallard', 'wolf',
      'redfox', 'mountainhare', 'lynx', 'osprey', 'goldeneye', 'tern', 'minke', 'craneflight',
      'uralowl'
    ],
    faunaN: [7, 11],
    smallLife: [
      'ptarmigan', 'whiteptarmigan', 'blackgrouse', 'fieldfare', 'waxwing', 'redpoll', 'hoodedcrow', 'commongull',
      'greenshank', 'europeangoldenplover', 'greenwinged', 'wigeon', 'goosander'
    ],
    smallN: [7, 9]
  },
  temperate: {
    title: 'Oak and heath coast',
    where: 'the Atlantic side of Europe',
    seasons: {spring: 3, summer: 3, autumn: 3, winter: 0.8},
    season: {
      spring: {
        name: 'spring', ground: {grassA: rgb(0.2, 0.38, 0.08), grassB: rgb(0.3, 0.42, 0.1)},
        away: ['fieldfare']
      },
      summer: {
        name: 'high summer',
        away: ['fieldfare', 'wigeon']
      },
      autumn: {name: 'autumn', ground: {grassA: rgb(0.3, 0.3, 0.09), grassB: rgb(0.44, 0.3, 0.1)}},
      winter: {
        name: 'winter', snow: 0.75, sky: {noon: 0, snow: 0.8}, looks: {silver: 2, rose: 2},
        away: ['spoonbill', 'gannet']
      }
    },
    layouts: {
      island: 0.6, bay: 1, lakes: 0.8, archipelago: 0.5, coast: 1, plain: 2, hills: 2, river: 1.4, delta: 0.7,
      wetland: 0.6
    },
    titles: {
      plain: 'Meadows', hills: 'Rolling hills', river: 'River meadows', delta: 'River delta', wetland: 'Fen and reed',
      coast: 'Oak and heath shore', lakes: 'Lakes among oak woods'
    },
    hill: [7, 16],
    looks: {golden: 1.3, rose: 1, silver: 1.4, ember: 0.7, jade: 0.9},
    sky: {grey: 1.6, rain: 1.5, mist: 1.3, noon: 0.8},
    ground: {
      sand: rgb(0.6, 0.5, 0.35), rock: rgb(0.32, 0.3, 0.27), rock2: rgb(0.4, 0.36, 0.3), grassA: rgb(0.2, 0.32, 0.08),
      grassB: rgb(0.32, 0.33, 0.11)
    },
    far: [1, 5],
    cover: 0.85,
    woodAt: 0.5,
    boulders: 24,
    trees: [
      'oak', 'beech', 'birch', 'scotspine', 'hawthorn', 'rowan', 'ash', 'alder', 'whitewillow', 'wildcherry',
      'hornbeam', 'fieldmaple', 'lime', 'crabapple', 'holly', 'yew'
    ],
    treeN: [5, 8],
    shrubs: ['gorse', 'juniper', 'blackthorn', 'dogrose', 'elder', 'scotchbroom', 'hazel'],
    shrubN: [3, 5],
    low: [
      'grass', 'yorkshirefog', 'reed', 'bulrush', 'heather', 'bluebell', 'poppy', 'buttercup', 'oxeye', 'foxglove',
      'cowslip', 'cornflower', 'meadowcranesbill', 'thrift', 'daffodil', 'woodanemone', 'redclover', 'cuckooflower',
      'yellowiris', 'scabious', 'haircap', 'whiteclover', 'daisy', 'plantain', 'woodsorrel', 'silverweed',
      'strawberry', 'meadowsweet', 'loosestrife', 'yarrow', 'puffball', 'fairyring', 'flyagaric'
    ],
    flowerN: [8, 10],
    fauna: [
      'reddeer', 'fallow', 'pony', 'muteswan', 'heron', 'gull', 'buzzard', 'greylag', 'mallard', 'raven', 'roe',
      'redfox', 'brownhare', 'boar', 'rook', 'starling', 'lapwing', 'swallow', 'redkite', 'grebe', 'tuftedduck', 'coot',
      'oystercatcher', 'curlew', 'littleegret', 'spoonbill', 'gannet', 'porpoise', 'cormorant', 'barnowl', 'nightjar',
      'pipistrelle', 'craneflight'
    ],
    faunaN: [8, 12],
    smallLife: [
      'partridge', 'goldfinch', 'woodpigeon', 'jackdaw', 'fieldfare', 'blackheadedgull', 'housemartin', 'commontern',
      'kestrel', 'redshank', 'greenwinged', 'wigeon', 'shelduck', 'rabbit'
    ],
    smallN: [8, 10]
  },
  savanna: {
    title: 'Savanna',
    where: 'the plains of East Africa',
    seasons: {dry: 3, wet: 2},
    season: {
      dry: {name: 'dry season'},
      wet: {
        name: 'after the rains', sky: {rain: 3.5, storm: 2.5, grey: 2.5, mist: 2, noon: 0.6},
        ground: {grassA: rgb(0.24, 0.36, 0.09), grassB: rgb(0.36, 0.38, 0.12)}
      }
    },
    layouts: {
      lakes: 1.4, bay: 0.5, plain: 2.5, hills: 1, river: 1.5, delta: 1.2, wetland: 0.8, coast: 0.4
    },
    titles: {
      plain: 'Grass plains', hills: 'Savanna hills', river: 'River in the savanna', delta: 'Delta in the grasslands',
      wetland: 'Papyrus swamp', coast: 'Savanna shore'
    },
    hill: [3, 9],
    looks: {golden: 2, ember: 1.6, rose: 1, jade: 0.5, silver: 0.5},
    sky: {noon: 1.6, mist: 0.4, grey: 0.4, rain: 0.5, storm: 0.6},
    ground: {
      sand: rgb(0.62, 0.48, 0.3), rock: rgb(0.4, 0.24, 0.15), rock2: rgb(0.46, 0.3, 0.18),
      grassA: rgb(0.62, 0.45, 0.17), grassB: rgb(0.5, 0.34, 0.13)
    },
    far: [2, 6],
    cover: 0.5,
    woodAt: 0.5,
    boulders: 14,
    wind: 0.8,
    trees: [
      'acacia', 'baobab', 'deserdate', 'fevertree', 'sausagetree', 'marula', 'doumpalm', 'wilddate', 'sycamorefig',
      'candelabra'
    ],
    treeN: [4, 7],
    shrubs: ['whistlingthorn', 'waitabit', 'toothbrush', 'sodomapple'],
    shrubN: [3, 4],
    low: [
      'oatgrass', 'rhodesgrass', 'elephantgrass', 'papyrus', 'flamelily', 'aloe', 'lionsear', 'fireball',
      'devilsthorn', 'tissuepaper', 'pyjamalily', 'dayflower', 'bluepentanisia', 'aspilia', 'gutenbergia',
      'couchgrass'
    ],
    flowerN: [7, 9],
    fauna: [
      'elephant', 'zebra', 'wildebeest', 'gazelle', 'lesserflamingo', 'vulture', 'crownedcrane',
      'flamingoflight', 'lion', 'impala', 'buffalo', 'warthog', 'hippo', 'cheetah', 'hyena', 'baboon', 'eland',
      'jackal', 'ostrich', 'marabou', 'secretarybird', 'sacredibis', 'quelea', 'cattleegret', 'bateleur', 'fisheagle',
      'egyptiangoose', 'whitepelican', 'barnowl', 'strawbat'
    ],
    faunaN: [9, 13],
    smallLife: [
      'guineafowl', 'superbstarling', 'littleswift', 'whitefrontedbeeeater', 'capedove', 'yellowbilledstork',
      'africanspoonbill', 'smithlapwing', 'heron', 'stilt', 'glossyibis', 'redbilledteal', 'dikdik'
    ],
    smallN: [8, 10]
  },
  tropical: {
    title: 'Coral island',
    /* in one of two oceans (parts.js): the lists here are those of the western Pacific */
    where: 'the trade-wind seas',
    seasons: {summer: 1},
    season: {summer: {name: 'trade winds'}},
    layouts: {atoll: 1.6, island: 1.4, archipelago: 1.6, bay: 1, coast: 0.6},
    titles: {coast: 'Palm shore'},
    hill: [4, 12],
    looks: {silver: 1.6, jade: 1.5, golden: 1.2, rose: 1, ember: 0.7, azure: 2},
    sky: {noon: 1.6, rain: 1.5, grey: 0.5, mist: 0.2},
    ground: {
      sand: rgb(0.86, 0.78, 0.62), rock: rgb(0.2, 0.18, 0.17), rock2: rgb(0.3, 0.26, 0.22),
      grassA: rgb(0.13, 0.32, 0.07), grassB: rgb(0.2, 0.38, 0.09), water: rgb(0.006, 0.075, 0.085)
    },
    far: [0, 2],
    cover: 1.35,
    woodAt: 0.42,
    glades: 3,
    wind: 1.2,
    trees: [
      'coconut', 'seaalmond', 'breadfruit', 'pandanus', 'casuarina', 'heliotrope', 'barringtonia', 'portia',
      'pisonia', 'noni', 'beachcordia'
    ],
    treeN: [5, 8],
    shrubs: [
      'mangrove', 'hibiscus', 'naupaka', 'tiare', 'tiplant', 'pemphis', 'beachvitex', 'silverbush', 'gloryberry'
    ],
    shrubN: [5, 7],
    low: [
      'beachgrass', 'swordfern', 'morningglory', 'beachdaisy', 'beachpea', 'beachlily', 'groundorchid',
      'beachspurge', 'batflower', 'seapurslane', 'baybean'
    ],
    flowerN: [6, 8],
    fauna: [
      'greatfrigate', 'whitetern', 'dolphin', 'humpback', 'booby', 'tropicbird', 'sootytern', 'noddy', 'reefheron',
      'goldenplover', 'spinner', 'pacificfox'
    ],
    faunaN: [7, 10],
    smallLife: [
      'crestedtern', 'blacknapedtern', 'brownbooby', 'pacificswallow', 'pacificpigeon', 'lorikeet', 'turnstone',
      'tattler', 'whimbrel', 'swamphen', 'pacificduck'
    ],
    smallN: [8, 10],
    /* THE REEF ROUND THE ISLAND, seen from above through the water: corals that stand in patches on the bed of the
       lagoon and along the shore, and what swims over them. Its kinds are those of the Pacific, so an island of the
       South Seas has it; one of the Caribbean has that sea's own (caribbean.js, by parts.js). What each word means:
       THE SEA ROUND THE LAND, in world.js. depth: how far under the surface the corals grow. between: what grows only in the
       gardens (world.js), each with its share; meadow: the sea grass that stands there on the sand; garden: who lives in them (gardenLife), groups of kinds and how many. fauna: the large swimmers, which the eye
       sees from the air as they pass under the surface; shoals: the small fish that keep to the corals, of which it
       sees a glint at most */
    reef: {
      depth: [1.6, 9],
      trees: [
        'staghorn', 'tablecoral', 'braincoral', 'lobecoral', 'cauliflower', 'bluecoral', 'organpipecoral', 'leathercoral',
        'scrollcoral'
      ],
      treeN: [5, 7],
      between: [
        ['purpleacropora', 1.5], ['hoodcoral', 1.1], ['seafan', 0.7], ['knotfan', 0.5], ['barrelsponge', 0.1], ['seawhip', 0.5],
        ['carnation', 0.95], ['anemone', 0.5], ['bubbletip', 0.5], ['corallinepink', 1.2], ['mushroomcoral', 0.5],
        ['featherstar', 0.5], ['bluestar', 0.15], ['giantclam', 0.12]
      ],
      meadow: 'turtlegrass',
      host: 'anemone', guest: 'clownfish',
      fauna: ['blacktip', 'greenturtle', 'eagleray', 'manta', 'humphead'],
      faunaN: [3, 5],
      shoals: [
        'parrotfish', 'bluetang', 'chromis', 'anthias', 'butterflyfish', 'moorishidol', 'sergeant', 'snapper'
      ],
      shoalN: [4, 6],
      garden: [
        [['chromis', 'anthias', 'sergeant'], [8, 10]], [['snapper', 'fusilier', 'bannerfish'], [7, 8]],
        [['trevally', 'barracuda'], [0, 1]],
        [['butterflyfish', 'longnose', 'moorishidol', 'bluetang'], [9, 11]],
        [['emperor', 'clowntrigger', 'lionfish', 'cuttlefish', 'parrotfish', 'batfish'], [10, 13]],
        [['hawksbill', 'humphead', 'blacktip', 'eagleray'], [2, 3]], [['soldierfish', 'sabresquirrel'], [5, 7]]
      ]
    }
  },
  mediterranean: {
    title: 'Cypress and olive shore',
    where: 'the Mediterranean',
    seasons: {spring: 2.5, summer: 3, autumn: 1.5},
    season: {
      spring: {name: 'spring', ground: {grassA: rgb(0.3, 0.42, 0.12), grassB: rgb(0.42, 0.44, 0.15)}},
      summer: {
        name: 'summer',
        away: ['greenwinged']
      },
      autumn: {
        name: 'autumn', ground: {grassA: rgb(0.46, 0.42, 0.19), grassB: rgb(0.38, 0.38, 0.15)},
        away: ['swift', 'whitestork', 'kite', 'stilt', 'nightheron', 'squacco', 'purpleheron']
      }
    },
    layouts: {bay: 1.6, island: 1, archipelago: 1.2, coast: 1.4, hills: 1.6, river: 0.6, delta: 0.7, plain: 0.6},
    titles: {
      hills: 'Olive hills', river: 'River among olive hills', delta: 'Delta of reeds and salt',
      plain: 'Plain of olives and wheat'
    },
    hill: [9, 19],
    looks: {golden: 2, rose: 1.2, silver: 1, ember: 1, jade: 0.6, azure: 1.4},
    sky: {noon: 1.5, grey: 0.5, mist: 0.5, rain: 0.6, storm: 0.7},
    ground: {
      sand: rgb(0.72, 0.62, 0.44), rock: rgb(0.56, 0.5, 0.42), rock2: rgb(0.66, 0.58, 0.46),
      grassA: rgb(0.6, 0.5, 0.24), grassB: rgb(0.5, 0.45, 0.2)
    },
    far: [0, 4],
    cover: 0.74,
    woodAt: 0.47,
    boulders: 20,
    trees: [
      'cypress', 'stonepine', 'olive', 'holmoak', 'almond', 'datepalm', 'aleppopine', 'corkoak', 'carob', 'fig',
      'arbutus', 'judas', 'plane', 'pomegranate'
    ],
    treeN: [5, 8],
    shrubs: ['broom', 'oleander', 'myrtle', 'rockrose', 'mastic', 'rosemary', 'treespurge'],
    shrubN: [4, 6],
    low: [
      'thatchgrass', 'wildoat', 'reed', 'giantreed', 'lavender', 'poppy', 'wildfennel', 'oxeye', 'crowndaisy', 'asphodel',
      'seadaffodil', 'thyme', 'crownanemone', 'cyclamen', 'ivycyclamen', 'seasquill', 'borage', 'daisy', 'plantain'
    ],
    flowerN: [8, 10],
    fauna: [
      'flamingo', 'camargue', 'krikri', 'yellowgull', 'swift', 'whitestork', 'kite', 'dolphin', 'fallow', 'boar',
      'mouflon', 'goldenjackal', 'griffon', 'eleonora', 'beeeater', 'shearwater', 'cormorant', 'littleegret', 'stilt',
      'glossyibis', 'finwhale', 'mallard', 'craneflight', 'barnowl', 'nightjar', 'pipistrelle', 'nightheron'
    ],
    faunaN: [8, 12],
    smallLife: [
      'redleg', 'chukar', 'housemartin', 'goldfinch', 'jackdaw', 'kestrel', 'blackheadedgull', 'commontern',
      'swallow', 'starling', 'redshank', 'piedavocet', 'squacco', 'purpleheron', 'heron', 'pochard', 'greenwinged',
      'coot', 'grebe', 'rabbit'
    ],
    smallN: [8, 11],
    reef: midsea.REEF
  },
  desert: {
    lean: 0.6, dry: 1,
    title: 'Desert shore',
    where: 'the Sonoran Desert',
    seasons: {spring: 2.5, summer: 2},
    season: {
      spring: {name: 'desert spring'},
      summer: {
        name: 'summer', sky: {rain: 2, storm: 2}, away: ['heermann', 'godwit', 'longbilled', 'eleganttern']
      }
    },
    layouts: {bay: 0.8, island: 0.3, coast: 1, plain: 2, hills: 1.6, river: 0.7, valley: 0.8},
    titles: {
      plain: 'Desert plain', hills: 'Desert hills', river: 'Desert river', valley: 'Desert basin among mountains'
    },
    hill: [8, 18],
    looks: {golden: 2, ember: 1.6, rose: 1.2, jade: 0.7, silver: 0.6},
    sky: {noon: 1.6, grey: 0.2, mist: 0.15, rain: 0.5, storm: 0.6, night: 1.5},
    ground: {
      sand: rgb(0.72, 0.54, 0.36), rock: rgb(0.5, 0.26, 0.15), rock2: rgb(0.6, 0.36, 0.2),
      grassA: rgb(0.64, 0.44, 0.27), grassB: rgb(0.56, 0.36, 0.22)
    },
    far: [2, 6],
    cover: 0.5,
    woodAt: 0.5,
    boulders: 46,
    wind: 0.6,
    trees: [
      'saguaro', 'organpipe', 'ocotillo', 'paloverde', 'mesquite', 'ironwood', 'cardon', 'boojum', 'desertwillow',
      'elephanttree', 'senita', 'fanpalm'
    ],
    treeN: [5, 8],
    shrubs: [
      'creosote', 'brittlebush', 'jojoba', 'cholla', 'pricklypear', 'chuparosa', 'fairyduster', 'barrelcactus',
      'bursage', 'soaptree', 'datilillo'
    ],
    shrubN: [5, 8],
    low: [
      'bunchgrass', 'bushmuhly', 'marigold', 'desertlupine', 'goldpoppy', 'sandverbena', 'duneprimrose',
      'owlsclover', 'globemallow', 'penstemon', 'chicory', 'summerpoppy', 'sacreddatura', 'chinchweed',
      'desertzinnia', 'desertsenna'
    ],
    flowerN: [6, 9],
    fauna: [
      'bighorn', 'muledeer', 'coyote', 'turkeyvulture', 'pelican', 'finwhale', 'hawk', 'egret', 'javelina',
      'pronghorn', 'kitfox', 'jackrabbit', 'bobcat', 'roadrunner', 'whitewingeddove', 'redtail', 'heermann',
      'bluefooted', 'frigatebird', 'greatblue', 'reddishegret', 'osprey', 'dolphin',
      'ambarnowl', 'lessernighthawk', 'freetail'
    ],
    faunaN: [8, 12],
    smallLife: [
      'gambelquail', 'californiaquail', 'whitethroated', 'violetgreen', 'mourningdove', 'raven', 'yellowfooted',
      'eleganttern', 'brownbooby', 'snowyegret', 'willet', 'godwit', 'longbilled', 'americanoystercatcher',
      'cottontail'
    ],
    smallN: [6, 8],
    reef: cortez.REEF
  },
  tundra: {
    lean: 0.4,
    title: 'Arctic tundra',
    where: 'the shore of the polar sea',
    seasons: {summer: 2.5, autumn: 2.5, winter: 1.4},
    season: {
      summer: {name: 'brief summer', sky: {night: 0}},
      autumn: {name: 'autumn', ground: {grassA: rgb(0.62, 0.2, 0.06), grassB: rgb(0.72, 0.44, 0.08)}, away: ['jaeger']},
      winter: {
        name: 'polar winter',
        snow: 1,
        ice: 99,
        sky: {night: 2},
        looks: {rose: 2, silver: 1.6, jade: 1.4},
        away: [
          'sandhill', 'snowgoose', 'tern', 'jaeger', 'brant', 'dunlin', 'tundraswan', 'redthroated', 'eider',
          'kingeider', 'longtail', 'glaucous', 'snowbunting', 'beluga', 'bowhead', 'narwhal', 'pinkfoot', 'barnacle',
          'longspur', 'kittiwake', 'fulmar', 'littleauk', 'brunnich', 'blackguillemot', 'turnstone',
          'purplesandpiper', 'ringedplover', 'americangoldenplover', 'redphalarope'
        ]
      }
    },
    layouts: {
      lakes: 1.4, archipelago: 0.8, bay: 1, island: 0.4, coast: 1.2, plain: 1.4, wetland: 1.4, delta: 0.8, river: 0.8,
      hills: 0.6
    },
    titles: {
      plain: 'Open tundra', wetland: 'Tundra ponds', delta: 'Arctic delta', river: 'Tundra river', hills: 'Tundra hills'
    },
    hill: [4, 11],
    looks: {rose: 1.4, silver: 1.2, golden: 1, jade: 1.3, ember: 0.8},
    sky: {noon: 0, before: 1.4, behind: 1.4, mist: 1.2, grey: 1.2, storm: 0.6},
    sunTop: 15,
    ground: {
      sand: rgb(0.44, 0.42, 0.37), rock: rgb(0.3, 0.3, 0.3), rock2: rgb(0.38, 0.36, 0.34),
      grassA: rgb(0.28, 0.32, 0.13), grassB: rgb(0.38, 0.3, 0.14)
    },
    far: [1, 5],
    cover: 0.55,
    woodAt: 0.46,
    boulders: 120,
    trees: [],
    treeN: [0, 0],
    shrubs: ['dwarfbirch', 'arcticwillow', 'crowberry', 'rosebay', 'bellheather', 'bearberry', 'bogbilberry'],
    shrubN: [4, 6],
    low: [
      'sedge', 'arcticgrass', 'cottongrass', 'scheuchzer', 'saxifrage', 'arcticpoppy', 'mosscampion', 'avens',
      'arcticavens', 'arcticlupine', 'lousewort', 'riverbeauty', 'reindeerlichen', 'bistort', 'fringemoss',
      'crowberry', 'dwarfwillow', 'mountainsorrel', 'tuftedsaxifrage', 'marshsaxifrage', 'alpinemouseear',
      'arcticarnica'
    ],
    flowerN: [7, 9],
    fauna: [
      'caribou', 'reindeer', 'muskox', 'polarbear', 'arcticfox', 'snowgoose', 'tern', 'beluga', 'bowhead', 'eider', 'raven',
      'arctichare', 'arcticwolf', 'snowyowl', 'gyrfalcon', 'tundraswan', 'kingeider', 'longtail', 'redthroated',
      'sandhill', 'jaeger', 'snowbunting', 'brant', 'narwhal', 'glaucous', 'dunlin', 'sandhillflight', 'pinkfoot', 'barnacle'
    ],
    faunaN: [8, 12],
    smallLife: [
      'rockptarmigan', 'snowptarmigan', 'longspur', 'kittiwake', 'fulmar', 'littleauk', 'brunnich', 'blackguillemot',
      'turnstone', 'purplesandpiper', 'ringedplover', 'americangoldenplover', 'redphalarope'
    ],
    smallN: [6, 8]
  },
  japan: {
    title: 'Maple and cherry hills',
    where: 'the islands of Japan',
    seasons: {spring: 3, summer: 1.6, autumn: 3, winter: 1.4},
    season: {
      spring: {name: 'cherry blossom', ground: {grassA: rgb(0.22, 0.38, 0.09), grassB: rgb(0.3, 0.42, 0.12)}},
      summer: {
        name: 'summer', away: [
          'whooper', 'whitefront', 'beangoose', 'greenwinged', 'wigeon', 'pintail', 'tuftedduck', 'dunlin',
          'turnstone', 'blackheadedgull'
        ]
      },
      autumn: {name: 'maple season', ground: {grassA: rgb(0.2, 0.31, 0.09), grassB: rgb(0.3, 0.34, 0.11)}},
      winter: {
        name: 'snow country', snow: 1, sky: {noon: 0, snow: 1.3}, looks: {silver: 2, rose: 2, jade: 1},
        away: ['moonbear', 'brownbear', 'nightheron', 'boar', 'streaked', 'tanuki']
      }
    },
    layouts: {
      archipelago: 1.4, bay: 1.2, island: 0.8, lakes: 0.6, coast: 1, hills: 1.6, river: 1.2, valley: 1, plain: 0.5
    },
    titles: {
      coast: 'Pine shore', hills: 'Maple and cherry hill country', river: 'River among maples',
      valley: 'Mountain valley of Japan', plain: 'Fields and groves'
    },
    hill: [9, 19],
    looks: {rose: 1.5, silver: 1.3, golden: 1.2, jade: 1.2, ember: 0.7},
    sky: {mist: 1.6, rain: 1.4, grey: 1.2},
    ground: {
      sand: rgb(0.54, 0.5, 0.43), rock: rgb(0.26, 0.25, 0.25), rock2: rgb(0.34, 0.32, 0.3),
      grassA: rgb(0.14, 0.3, 0.075), grassB: rgb(0.2, 0.34, 0.1)
    },
    far: [1, 5],
    cover: 0.95,
    woodAt: 0.47,
    boulders: 30,
    trees: [
      'cherry', 'maple', 'blackpine', 'sugi', 'bamboo', 'hinoki', 'redpine', 'zelkova', 'katsura', 'sargentcherry',
      'kobus', 'camphor', 'kaki', 'whitebirch', 'jbeech', 'mizunara', 'ezomatsu', 'todomatsu'
    ],
    treeN: [5, 8],
    shrubs: ['azalea', 'camellia', 'hydrangea', 'kerria', 'nandina', 'bushclover', 'enkianthus'],
    shrubN: [3, 5],
    low: [
      'grass', 'sasa', 'reed', 'iris', 'susuki', 'spiderlily', 'nanohana', 'kikyo', 'katakuri', 'jprimrose',
      'ominaeshi', 'kisuge', 'mizubasho', 'nogiku', 'haircap', 'woodmoss', 'woodsorrel', 'goldbandlily', 'flyagaric'
    ],
    flowerN: [6, 9],
    fauna: [
      'redcrowned', 'sika', 'whooper', 'mandarin', 'kite', 'egret', 'heron', 'macaque', 'serow', 'redfox', 'moonbear',
      'tanuki', 'stellers', 'whitenaped', 'toki', 'whitefront', 'blacktailedgull', 'jcrow', 'spotbill', 'cormorant',
      'whitesided', 'beangoose', 'whitenapedflight', 'nightheron', 'boar', 'uralowl', 'jpipistrelle', 'littleegret', 'osprey',
      'brownbear', 'mountainhare', 'eagle'
    ],
    faunaN: [8, 12],
    smallLife: [
      'greenpheasant', 'greystarling', 'azuremagpie', 'turtledove', 'brambling', 'swallow', 'asianmartin',
      'carrioncrow', 'kestrel', 'blackheadedgull', 'streaked', 'turnstone', 'dunlin', 'greenwinged', 'wigeon',
      'pintail', 'tuftedduck', 'mallard', 'coot', 'grebe'
    ],
    smallN: [8, 11]
  },
  prairie: {
    title: 'Prairie and aspen parkland',
    where: 'the Great Plains', inland: 1,
    seasons: {spring: 2, summer: 2.5, autumn: 3, winter: 1.2},
    season: {
      spring: {name: 'spring', ground: {grassA: rgb(0.3, 0.4, 0.11), grassB: rgb(0.4, 0.42, 0.14)}},
      summer: {name: 'summer', away: ['snowgoose', 'whooping']},
      autumn: {
        name: 'autumn', ground: {grassA: rgb(0.64, 0.47, 0.18), grassB: rgb(0.56, 0.36, 0.13)},
        away: ['godwit', 'longbilled']
      },
      winter: {
        name: 'winter',
        snow: 0.8,
        ice: 1.7,
        sky: {noon: 0},
        looks: {silver: 2, rose: 2},
        away: [
          'sandhill', 'whooping', 'snowgoose', 'ampelican', 'greatblue', 'avocet', 'franklin', 'teal', 'pintail',
          'redwing', 'swainson', 'turkeyvulture', 'blackbear', 'ambarnowl', 'mourningdove', 'killdeer', 'godwit',
          'longbilled', 'americancoot', 'canvasback', 'americanwigeon'
        ]
      }
    },
    layouts: {lakes: 1.6, plain: 2.4, hills: 1.6, river: 1.6, wetland: 1, valley: 0.6},
    titles: {
      plain: 'Open prairie', hills: 'Prairie hills', river: 'Prairie river', wetland: 'Prairie potholes',
      valley: 'Valley under the Rockies'
    },
    hill: [4, 12],
    looks: {golden: 1.8, ember: 1.2, rose: 1, silver: 1, jade: 0.7},
    sky: {storm: 1.6, rain: 1.3, noon: 1.2, mist: 0.7},
    ground: {
      sand: rgb(0.6, 0.5, 0.36), rock: rgb(0.42, 0.32, 0.25), rock2: rgb(0.5, 0.4, 0.3), grassA: rgb(0.5, 0.45, 0.17),
      grassB: rgb(0.42, 0.42, 0.14)
    },
    far: [3, 7],
    cover: 0.75,
    woodAt: 0.55,
    boulders: 16,
    trees: [
      'aspen', 'ponderosa', 'cottonwood', 'bluespruce', 'buroak', 'boxelder', 'greenash', 'paperbirch', 'chokecherry',
      'rmjuniper', 'lodgepole', 'saskatoon'
    ],
    treeN: [4, 7],
    shrubs: ['sagebrush', 'woodsrose', 'buffaloberry', 'rabbitbrush', 'wolfwillow', 'sumac'],
    shrubN: [3, 5],
    low: [
      'bluestem', 'bluegrama', 'reed', 'bulrush', 'lupine', 'paintbrush', 'sunflower', 'goldenrod', 'coneflower',
      'blazingstar', 'prairiesmoke', 'blanketflower', 'pasque', 'bergamot', 'smoothaster', 'pussytoes', 'silverweed',
      'blackeyedsusan', 'prairieclover', 'milkweed', 'woodlily', 'yarrow', 'switchgrass', 'littlebluestem',
      'puffball', 'fairyring', 'flyagaric'
    ],
    flowerN: [8, 10],
    fauna: [
      'bison', 'pronghorn', 'elk', 'baldeagle', 'sandhill', 'canadagoose', 'trumpeter', 'coyote', 'mallard',
      'whitetail', 'muledeer', 'swiftfox', 'wolf', 'moose', 'blackbear', 'redtail', 'swainson', 'goldeneagle',
      'ampelican', 'greatblue', 'avocet', 'snowgoose', 'whooping', 'redwing', 'franklin', 'teal', 'pintail',
      'turkeyvulture', 'sandhillflight', 'ambarnowl', 'nighthawk', 'redfox', 'jackrabbit', 'bobcat'
    ],
    faunaN: [8, 12],
    smallLife: [
      'prairiechicken', 'sharptail', 'hornedlark', 'americancrow', 'raven', 'mourningdove', 'swallow',
      'cliffswallow', 'blacktern', 'americankestrel', 'killdeer', 'godwit', 'longbilled', 'americancoot',
      'canvasback', 'americanwigeon', 'prairiedog'
    ],
    smallN: [8, 11]
  },
  alpine: {
    title: 'Alpine valley',
    where: 'the Alps',
    seasons: {spring: 2, summer: 3, autumn: 2.5, winter: 1.2},
    season: {
      spring: {
        name: 'spring', ground: {grassA: rgb(0.22, 0.4, 0.09), grassB: rgb(0.32, 0.42, 0.12)}, away: ['griffon']
      },
      summer: {
        name: 'summer',
        away: ['greenwinged']
      },
      autumn: {name: 'autumn', ground: {grassA: rgb(0.4, 0.36, 0.1), grassB: rgb(0.5, 0.36, 0.1)}},
      winter: {
        name: 'winter', snow: 1, ice: 1.7, sky: {noon: 0, snow: 1.2}, looks: {silver: 2, rose: 2, azure: 1},
        away: ['marmot', 'brownbear', 'griffon', 'cragmartin']
      }
    },
    peaks: 1,
    layouts: {valley: 3, hills: 0.8, river: 0.5},
    titles: {hills: 'Alpine pasture', river: 'River in the foothills'},
    hill: [8, 16],
    looks: {golden: 1.2, rose: 1.3, silver: 1.4, azure: 1.6, jade: 0.8, ember: 0.6},
    sky: {mist: 1.5, noon: 1.2, grey: 0.8},
    ground: {
      sand: rgb(0.56, 0.52, 0.44), rock: rgb(0.36, 0.35, 0.35), rock2: rgb(0.5, 0.48, 0.46),
      grassA: rgb(0.18, 0.34, 0.08), grassB: rgb(0.28, 0.36, 0.1)
    },
    far: [2, 5],
    cover: 0.9,
    woodAt: 0.47,
    boulders: 70,
    trees: ['spruce', 'eularch', 'arolla', 'silverfir', 'beech', 'sycamore', 'rowan', 'birch', 'greyalder'],
    treeN: [4, 7],
    shrubs: ['mugo', 'greenalder', 'alpenrose', 'juniper', 'hazel'],
    shrubN: [3, 4],
    /* beech and hazel below, arolla pine and alpenrose under the last trees: by real heights, where the trees end
       at some 2300 m and the valley lies at 700. The pasture is high up, the river in the foothills low */
    belts: {
      beech: [0, 0.5], hazel: [0, 0.5], sycamore: [0, 0.6], silverfir: [0, 0.6], greyalder: [0, 0.6], birch: [0, 0.7],
      eularch: [0.25, 9], greenalder: [0.5, 9], arolla: [0.55, 9], mugo: [0.55, 9], alpenrose: [0.55, 9],
      strawberry: [0, 0.6], whiteclover: [0, 0.7], martagon: [0, 0.75], yellowgentian: [0.2, 9], bellflower: [0.3, 9],
      alpinepasque: [0.4, 9], forgetmenot: [0.5, 9], alpineaster: [0.5, 9], alpineclover: [0.5, 9],
      crowberry: [0.55, 9], edelweiss: [0.6, 9], mosscampion: [0.7, 9], dwarfwillow: [0.7, 9],
      puffball: [0, 0.5], fairyring: [0, 0.75]
    },
    stands: {hills: 0.78, river: 0.12},
    low: [
      'alpinegrass', 'grass', 'cottongrass', 'heather', 'mosscampion', 'globeflower', 'bilberry', 'gentian',
      'alpinepasque', 'arnica', 'edelweiss', 'alpineaster', 'crocus', 'forgetmenot', 'yellowgentian', 'bellflower',
      'whiteclover', 'dwarfwillow', 'crowberry', 'strawberry', 'woodmoss', 'martagon', 'alpineclover', 'monkshood',
      'marshmarigold', 'fireweed', 'yarrow', 'puffball', 'fairyring', 'flyagaric'
    ],
    flowerN: [8, 10],
    fauna: [
      'ibex', 'chamois', 'reddeer', 'roe', 'marmot', 'brownbear', 'wolf', 'redfox', 'mountainhare', 'lynx',
      'goldeneagle', 'lammergeier', 'griffon', 'chough', 'alpineswift', 'raven', 'mallard', 'tuftedduck', 'muteswan',
      'heron', 'tawnyowl', 'pipistrelle', 'boar'
    ],
    faunaN: [8, 12],
    smallLife: [
      'rockptarmigan', 'snowptarmigan', 'blackgrouse', 'fieldfare', 'snowfinch', 'goldfinch', 'brambling',
      'cragmartin', 'housemartin', 'woodpigeon', 'carrioncrow', 'kestrel', 'goosander', 'greenwinged', 'coot',
      'grebe'
    ],
    smallN: [7, 9]
  },
  mangrove: {
    title: 'Mangrove forest',
    where: 'the Sundarbans',
    seasons: {dry: 2, wet: 2},
    season: {
      dry: {name: 'cool dry season'},
      wet: {
        name: 'monsoon', sky: {rain: 1.8, storm: 1.8, grey: 1.4, noon: 0.4}, looks: {silver: 2, jade: 2},
        away: ['osprey', 'brownheadedgull']
      }
    },
    layouts: {wetland: 2.4, delta: 2.2, coast: 0.3, archipelago: 0.3},
    /* the eye goes along a creek, down between the trees (carveCreek in world.js) */
    creeks: 1,
    titles: {wetland: 'Mangrove creeks', delta: 'Mangrove delta', coast: 'Mangrove shore', archipelago: 'Mangrove islands'},
    hill: [1, 3],
    looks: {jade: 1.5, silver: 1.3, golden: 1.3, rose: 1, ember: 0.8, azure: 1},
    sky: {mist: 1.3, grey: 1.2, rain: 1.2},
    ground: {
      sand: rgb(0.25, 0.21, 0.165), rock: rgb(0.3, 0.26, 0.22), rock2: rgb(0.38, 0.33, 0.27),
      grassA: rgb(0.16, 0.3, 0.08), grassB: rgb(0.26, 0.32, 0.11), water: rgb(0.03, 0.06, 0.045),
      bed: rgb(0.26, 0.22, 0.16)
    },
    far: [0, 1],
    cover: 1.5,
    woodAt: 0.3,
    wind: 0.8,
    trees: ['sundari', 'greymangrove', 'looproot', 'gewa', 'keora', 'nipa', 'kankra', 'hental', 'cannonball'],
    treeN: [5, 8],
    shrubs: ['goran', 'seaholly', 'leatherfern', 'hibiscus', 'rivermangrove', 'gloryberry'],
    shrubN: [3, 5],
    low: ['wildrice', 'karka', 'seapurslane', 'morningglory', 'beachdaisy', 'commonderris'],
    flowerN: [3, 5],
    fauna: [
      'tiger', 'chital', 'boar', 'rhesus', 'irrawaddy', 'adjutant', 'egret', 'littleegret', 'blackheadedibis',
      'openbill', 'purpleheron', 'brahminy', 'seaeagle', 'osprey', 'whistlingduck', 'littlecormorant', 'parakeet',
      'brownheadedgull', 'largetailed', 'flyingfox', 'nightheron'
    ],
    faunaN: [8, 11],
    smallLife: [
      'junglefowl', 'junglemyna', 'greenbeeeater', 'spotteddove', 'whiskeredtern', 'cormorant', 'whimbrel', 'curlew',
      'redshank', 'pondheron', 'redwattled', 'heron'
    ],
    smallN: [7, 9]
  },
  reef: {
    title: 'Coral reef',
    where: 'the Great Barrier Reef',
    seasons: {summer: 1},
    season: {summer: {name: 'calm sea'}},
    layouts: {reef: 2, bank: 1},
    titles: {bank: 'Coral bank'},
    under: {over: [14, 22], att: 0.02},
    hill: [5, 11],
    looks: {lagoon: 2, blue: 1.2},
    ground: {
      sand: rgb(0.86, 0.8, 0.66), rock: rgb(0.45, 0.4, 0.32), rock2: rgb(0.6, 0.52, 0.42),
      grassA: rgb(0.82, 0.76, 0.62), grassB: rgb(0.7, 0.66, 0.56)
    },
    far: [0, 0],
    cover: 1.25,
    woodAt: 0.46,
    boulders: 40,
    wind: 0.5,
    trees: [
      'staghorn', 'tablecoral', 'braincoral', 'lobecoral', 'cauliflower', 'bluecoral', 'organpipecoral', 'leathercoral',
      'seafan', 'knotfan', 'barrelsponge', 'seawhip', 'purpleacropora', 'scrollcoral', 'hoodcoral', 'lyrecoral'
    ],
    treeN: [8, 11],
    shrubs: ['carnation', 'anemone', 'bubbletip', 'fingerleather', 'flowerpot'],
    shrubN: [3, 4],
    low: ['paddleweed', 'fernseagrass', 'halimeda', 'mushroomcoral', 'corallinepink', 'giantclam', 'featherstar', 'bluestar'],
    flowerN: [3, 5],
    fauna: [
      'fusilier', 'chromis', 'anthias', 'bluetang', 'moorishidol', 'bannerfish', 'butterflyfish', 'trevally', 'barracuda',
      'parrotfish', 'batfish', 'humphead', 'blacktip', 'greenturtle', 'manta', 'eagleray', 'moonjelly', 'emperor', 'lionfish',
      'snapper', 'sergeant', 'longnose', 'cuttlefish', 'potatocod', 'coraltrout', 'tuskfish', 'sweetlips', 'scribbledangel',
      'soldierfish', 'sabresquirrel'
    ],
    faunaN: [12, 16],
    /* THE GARDENS along the loop of the eye (world.js: gardens, gardenLife), as on the reef round an island and with what is
       this reef's own to the fore. between: what every garden here has, whether or not it is among the kinds drawn for
       the world, each with its share; garden: who lives in them, groups of kinds and how many of them a garden has; host and
       guest: the anemone and its fish; grazer: who keeps to the meadows between the gardens, and how many groups */
    gardens: {
      between: [
        ['staghorn', 0.9], ['purpleacropora', 1.3], ['hoodcoral', 0.8], ['cauliflower', 0.7], ['lyrecoral', 0.6], ['fingerleather', 1.1],
        ['flowerpot', 0.8], ['carnation', 0.6], ['seafan', 0.4], ['seawhip', 0.4], ['bubbletip', 0.6], ['leathercoral', 0.4]
      ],
      garden: [
        [['chromis', 'anthias', 'sergeant'], [6, 8]], [['sweetlips'], [3, 4]], [['snapper'], [1, 1]], [['potatocod'], [1, 2]],
        [['coraltrout', 'tuskfish', 'scribbledangel', 'butterflyfish'], [9, 11]],
        [['bluetang', 'longnose', 'emperor', 'lionfish', 'parrotfish', 'cuttlefish'], [6, 8]],
        [['humphead', 'blacktip', 'greenturtle', 'eagleray'], [1, 2]], [['soldierfish', 'sabresquirrel'], [5, 7]]
      ],
      host: 'bubbletip', guest: 'barrieranemonefish', grazer: ['dugong', [2, 3]]
    }
  },
  kelp: {
    title: 'Kelp forest',
    where: 'the coast of California',
    weight: 0.4 /* the other half are of the coast with land (kelpcoast, below) */,
    seasons: {summer: 1},
    season: {summer: {name: 'late summer'}},
    layouts: {bank: 1.2, reef: 1},
    under: {over: [16, 24], att: 0.022},
    hill: [4, 9],
    looks: {green: 2, emerald: 1.4},
    /* now and then the eye looks up along the kelps, to the light (eyeAt in world.js): by so much of the way it looks far */
    lookUp: 0.36,
    /* the canopy keeps the sun from what is under it, but for its gaps (pools in brush.js): how much */
    pools: 1,
    ground: {
      sand: rgb(0.62, 0.58, 0.48), rock: rgb(0.25, 0.24, 0.22), rock2: rgb(0.36, 0.33, 0.3),
      grassA: rgb(0.42, 0.4, 0.32), grassB: rgb(0.5, 0.42, 0.3)
    },
    far: [0, 0],
    cover: 1.3,
    woodAt: 0.45,
    boulders: 90,
    wind: 1.1,
    trees: [
      'featherboa', 'seapalm', 'redgorgonian', 'goldengorgonian', 'hydrocoral', 'puffball', 'walkingkelp',
      'bladderchain'
    ],
    treeN: [5, 7],
    shrubs: ['greenanemone'],
    shrubN: [1, 1],
    low: ['surfgrass', 'strawberryanemone', 'calliarthron', 'purpleurchin', 'redurchin', 'ochrestar', 'batstar'],
    flowerN: [3, 5],
    fauna: [
      'garibaldi', 'blacksmith', 'senorita', 'kelpbass', 'sheephead', 'leopardshark', 'sardine', 'giantseabass',
      'harborseal', 'sealion', 'opaleye', 'halfmoon', 'jackmackerel', 'batray', 'seanettle', 'bluerockfish', 'blackrockfish',
      'kelprockfish', 'lingcod', 'topsmelt'
    ],
    faunaN: [9, 13],
    gardens: kelpcoast.GARDENS
  },
  kelpcoast: kelpcoast.REGION,
  antarctic: antarctic.REGION,
  ...Object.fromEntries(Object.entries(LANDS).map(([key, land]) => [key, land.REGION]))
};
/* who lives on the shore, by region (shore.js); on the trade-wind islands by ocean: parts.js */
for (const [place, kinds] of Object.entries(shore.SHORES)) if (BIOMES[place]) BIOMES[place].shore = kinds;
