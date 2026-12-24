// THE LOWLAND RAIN FOREST OF BORNEO: a region of its own (REGION). The tallest forest of the tropics: a closed canopy of a
// hundred greens some thirty metres up, new leaf red and bronze in it, and single giants that stand out of that as high
// again, pale straight trunks with an airy crown. At dawn mist lies between the hills and in the bends of the rivers, and
// the ridges go from green to blue to nearly nothing (breath: how that mist lies, paint.js; ridges: forestridges.js).
// The rivers are slow and brown as tea. The eye goes along one, under trees that lean over it, for half of its loop, and
// over the crowns for the rest (creeks, in world.js).
import {rgb, tree, shrub, evergreen, flower, cushion, grass, quad, flock, soarer, wader} from './kinds.js';

const MAST = ['mast'],
  WHITE = rgb(0.95, 0.95, 0.93),
  BLACK = rgb(0.04, 0.04, 0.045);
/* the greens of a canopy: each tree takes one; now and then a flush of new leaf, red or bronze */
const DEEP = rgb(0.045, 0.135, 0.045),
  BOTTLE = rgb(0.05, 0.155, 0.07),
  MOSS = rgb(0.115, 0.2, 0.05),
  FRESH = rgb(0.15, 0.3, 0.06),
  GREY = rgb(0.13, 0.2, 0.11),
  OLIVE = rgb(0.17, 0.2, 0.06),
  RED = rgb(0.46, 0.13, 0.06),
  BRONZE = rgb(0.36, 0.2, 0.07);
/* a plant of great leaves (rainforest.js): a shrub to the land, for where it stands */
const great = (name, latin, h0, h1, wide, leaf, more = {}) => ({
  name, latin, form: 'greatleaf', small: true, h: [h0, h1], w: wide, leaf: {all: leaf}, trunk: rgb(0.24, 0.22, 0.1), ...more
});

export const FLORA = {
  /* the giants (emergent: they stand out of the canopy, and the eye does not go over them) */
  tualang: tree('Tualang', 'Koompassia excelsa', 'round', 48, 72, 0.17, evergreen([rgb(0.12, 0.22, 0.075), rgb(0.1, 0.2, 0.08)]),
    rgb(0.56, 0.54, 0.49), {trunk2: rgb(0.72, 0.7, 0.64), emergent: 1, cover: 0.07, stray: 0.5}
  ),
  kapur: tree('Bornean camphor', 'Dryobalanops lanceolata', 'round', 42, 58, 0.17,
    {dry: [DEEP, BOTTLE, MOSS], wet: [DEEP, BOTTLE, RED], mast: [BOTTLE, MOSS]}, rgb(0.34, 0.25, 0.18),
    {emergent: 1, cover: 0.06, stray: 0.2, bloom: {mast: rgb(0.93, 0.89, 0.76)}}
  ),
  keruing: tree('Keruing', 'Dipterocarpus grandiflorus', 'round', 38, 52, 0.19, evergreen([MOSS, GREY, BOTTLE]), rgb(0.42, 0.38, 0.33),
    {emergent: 1, cover: 0.06, stray: 0.2, bloom: {mast: rgb(0.93, 0.72, 0.74)}}
  ),
  /* the canopy */
  redmeranti: tree('Light red meranti', 'Shorea leprosula', 'round', 22, 33, 0.24,
    {all: [DEEP, OLIVE, MOSS, BOTTLE, BRONZE], mast: [MOSS, BOTTLE, OLIVE]}, rgb(0.33, 0.28, 0.24),
    {cover: 0.8, bloom: {mast: [rgb(0.94, 0.88, 0.68), rgb(0.93, 0.8, 0.66)]}}
  ),
  seraya: tree('Seraya', 'Shorea parvifolia', 'round', 21, 32, 0.22, {all: [FRESH, MOSS, DEEP, RED], mast: [FRESH, MOSS, DEEP]},
    rgb(0.37, 0.32, 0.27), {cover: 0.8, bloom: {mast: [rgb(0.93, 0.66, 0.68), rgb(0.94, 0.82, 0.74)]}}
  ),
  belian: tree('Bornean ironwood', 'Eusideroxylon zwageri', 'round', 15, 24, 0.27, evergreen([DEEP, BOTTLE, GREY]), rgb(0.3, 0.2, 0.15),
    {cover: 0.6}
  ),
  simpoh: tree('Tree simpoh', 'Dillenia excelsa', 'round', 14, 23, 0.26, evergreen([FRESH, MOSS]), rgb(0.42, 0.28, 0.2), {
    cover: 0.6, bloom: {dry: rgb(0.96, 0.8, 0.12), mast: rgb(0.96, 0.8, 0.12)}
  }),
  mahang: tree('Giant macaranga', 'Macaranga gigantea', 'round', 9, 16, 0.32, evergreen([rgb(0.19, 0.32, 0.09), rgb(0.16, 0.28, 0.09)]),
    rgb(0.4, 0.36, 0.31), {cover: 0.45}
  ),
  /* along the water */
  riverfig: tree('Cluster fig', 'Ficus racemosa', 'round', 11, 19, 0.5, evergreen([rgb(0.09, 0.22, 0.05), rgb(0.12, 0.26, 0.06)]),
    rgb(0.4, 0.34, 0.27), {e: [0.35, 3.4], cover: 0.8, stray: 3}
  ),
  redsaraca: tree('Red saraca', 'Saraca declinata', 'round', 6, 11, 0.42, evergreen(rgb(0.07, 0.18, 0.05)), rgb(0.24, 0.19, 0.15), {
    e: [0.35, 3.4], cover: 0.5, stray: 2, bloom: {dry: [rgb(0.96, 0.46, 0.06), rgb(0.93, 0.32, 0.06)], mast: rgb(0.96, 0.46, 0.06)}
  }),
  bungur: tree('Bungur', 'Lagerstroemia speciosa', 'round', 9, 16, 0.4, evergreen([rgb(0.12, 0.24, 0.07), rgb(0.1, 0.22, 0.06)]),
    rgb(0.46, 0.38, 0.29), {e: [0.35, 4], cover: 0.45, stray: 1.4, bloom: {dry: rgb(0.74, 0.4, 0.78), mast: rgb(0.78, 0.44, 0.78)}}
  ),
  pedada: tree('Crabapple mangrove', 'Sonneratia caseolaris', 'birch', 8, 15, 0.32, evergreen(rgb(0.13, 0.26, 0.09)), rgb(0.32, 0.28, 0.24), {
    trunk2: rgb(0.17, 0.15, 0.12), e: [-0.4, 1.6], stray: 2, cover: 0.8, pencils: 0.6
  }),
  bakau: tree('Tall-stilt mangrove', 'Rhizophora apiculata', 'round', 8, 15, 0.4, evergreen(rgb(0.045, 0.15, 0.04)), rgb(0.26, 0.17, 0.13), {
    e: [-0.6, 1], stilts: 1, stray: 3, cover: 1.2
  }),
  nibong: tree('Nibong', 'Oncosperma tigillarium', 'palm', 10, 18, 0.17, evergreen(rgb(0.09, 0.22, 0.06)), rgb(0.33, 0.3, 0.26), {
    solo: 1.8, e: [0.3, 5]
  }),
  fishtail: tree('Clustering fishtail palm', 'Caryota mitis', 'palm', 4, 9, 0.4, evergreen(rgb(0.1, 0.24, 0.05)), rgb(0.24, 0.22, 0.17), {
    cover: 0.3
  }),
  treefern: tree('Lowland tree fern', 'Alsophila latebrosa', 'palm', 3.5, 7, 0.46, evergreen([rgb(0.13, 0.3, 0.06), rgb(0.1, 0.26, 0.06)]),
    rgb(0.1, 0.075, 0.06), {solo: 2.2, e: [0.8, 40]}
  ),
  rasau: tree('Rasau', 'Pandanus helicopus', 'palm', 3, 6, 0.42, evergreen(rgb(0.11, 0.24, 0.08)), rgb(0.27, 0.23, 0.18), {
    solo: 3, e: [-0.5, 0.9]
  }),
  /* great leaves, on the banks, in the clearings and in the light that falls beside the water */
  wildbanana: great('Bornean wild banana', 'Musa borneensis', 3.2, 5.6, 0.7, [rgb(0.17, 0.36, 0.07), rgb(0.14, 0.32, 0.07)], {
    solo: 0.9, e: [0.4, 14]
  }),
  giantalocasia: great('Giant alocasia', 'Alocasia robusta', 2.2, 4, 0.9, [rgb(0.11, 0.28, 0.08), rgb(0.09, 0.24, 0.08)], {
    solo: 0.9, e: [0.3, 14]
  }),
  torchginger: great('Torch ginger', 'Etlingera elatior', 2.6, 4.6, 0.7, [rgb(0.12, 0.3, 0.07), rgb(0.1, 0.26, 0.06)], {
    solo: 0.7, e: [0.4, 20], bloom: rgb(0.9, 0.14, 0.13)
  }),
  /* and shrubs */
  yellowsimpoh: shrub('Shrubby simpoh', 'Dillenia suffruticosa', 1.8, 4, 0.9, evergreen(rgb(0.12, 0.27, 0.07)), {
    bloom: {all: rgb(0.97, 0.84, 0.1)}, solo: 0.7, e: [0.3, 12]
  }),
  senduduk: shrub('Straits rhododendron', 'Melastoma malabathricum', 1, 2.2, 1, evergreen(rgb(0.13, 0.24, 0.08)), {
    bloom: {all: rgb(0.8, 0.3, 0.72)}, solo: 0.6, e: [0.5, 20]
  }),
  kockiana: shrub('Climbing bauhinia', 'Bauhinia kockiana', 1.6, 3.4, 1.2, evergreen(rgb(0.09, 0.22, 0.06)), {
    bloom: {all: [rgb(0.97, 0.5, 0.1), rgb(0.96, 0.68, 0.16)]}, solo: 0.45, e: [0.5, 14]
  }),
  pagodaflower: shrub('Pagoda flower', 'Clerodendrum paniculatum', 1.1, 2.2, 0.8, evergreen(rgb(0.09, 0.23, 0.06)), {
    bloom: {all: rgb(0.93, 0.26, 0.1)}, solo: 0.45, e: [0.5, 14]
  })
};
export const LOW = {
  /* the grass of the banks: elephants keep it short, and where they do not it stands higher than they do */
  kunai: grass('Cogon grass', 'Imperata cylindrica', 0.5, 1.1, {sparse: 0.75, col: {all: rgb(0.24, 0.4, 0.09), dry: rgb(0.33, 0.4, 0.12)}}),
  carpetgrass: grass('Broadleaf carpetgrass', 'Axonopus compressus', 0.15, 0.35, {sparse: 0.8, col: {all: rgb(0.2, 0.42, 0.08)}}),
  bakung: {
    name: 'Bakung', latin: 'Hanguana malayana', kind: 'reed', h: [0.9, 1.7], col: {all: rgb(0.17, 0.36, 0.1)}, where: 'shore'
  },
  crepeginger: flower('Crepe ginger', 'Cheilocostus speciosus', 0.9, 1.8, rgb(0.97, 0.93, 0.9), null, 'shore'),
  bambooorchid: flower('Bamboo orchid', 'Arundina graminifolia', 0.7, 1.5, rgb(0.86, 0.58, 0.82), null, 'field'),
  javaixora: flower('Javanese ixora', 'Ixora javanica', 0.7, 1.4, rgb(0.96, 0.4, 0.14), null, 'wood')
};
export const FAUNA = {
  longtailedmacaque: quad('Long-tailed macaque', 'Macaca fascicularis', 0.42, [5, 12], 'shore', rgb(0.4, 0.33, 0.24), rgb(0.56, 0.5, 0.42), {
    len: 1.15, deep: 0.5, leg: 0.5, neck: 0.14, na: 0.5, head: 0.34, tail: 1, nograze: 1, ear: 0.5, face: rgb(0.56, 0.42, 0.36), groups: [1, 1]
  }),
  pygmyelephant: quad('Bornean elephant', 'Elephas maximus', 2.3, [3, 6], 'shore', rgb(0.215, 0.195, 0.18), rgb(0.3, 0.255, 0.23), {
    len: 1.15, deep: 0.68, leg: 0.42, neck: 0.1, na: 0.15, head: 0.42, trunk: 1, ears: 0.6, thick: 1, groups: [1, 1], few: 1
  }),
  beardedpig: quad('Bearded pig', 'Sus barbatus', 0.85, [2, 6], 'shore', rgb(0.3, 0.255, 0.22), rgb(0.6, 0.53, 0.44), {
    len: 1.5, deep: 0.52, leg: 0.46, neck: 0.16, na: -0.1, head: 0.5, thick: 1, ear: 0.6, tusk: 1, groups: [1, 1], eats: 'wood'
  }),
  sambar: quad('Sambar', 'Rusa unicolor', 1.3, [1, 3], 'shore', rgb(0.24, 0.17, 0.115), rgb(0.33, 0.25, 0.17), {
    antler: 'branch', groups: [1, 1]
  }),
  stormsstork: wader("Storm's stork", 'Ciconia stormi', 0.85, [1, 2], rgb(0.05, 0.05, 0.06), {
    col2: WHITE, two: 'belly', neckc: WHITE, crown: BLACK, face: rgb(0.9, 0.6, 0.3), bill: rgb(0.88, 0.22, 0.12), legc: rgb(0.76, 0.32, 0.24),
    hab: 'shore', groups: [1, 2]
  }),
  rhinoceroshornbill: flock('Rhinoceros hornbill', 'Buceros rhinoceros', 1.6, [2, 2], rgb(0.03, 0.03, 0.036), {
    under: rgb(0.035, 0.035, 0.04), head: rgb(0.03, 0.03, 0.036), tailc: WHITE, bill: rgb(0.93, 0.72, 0.36), alt: [10, 24], groups: [2, 3], glide: 0.35
  }),
  piedhornbill: flock('Oriental pied hornbill', 'Anthracoceros albirostris', 1.05, [2, 6], rgb(0.035, 0.035, 0.04), {
    under: WHITE, tip: WHITE, bill: rgb(0.94, 0.88, 0.66), alt: [6, 16], groups: [1, 2], glide: 0.35
  }),
  imperialpigeon: flock('Green imperial pigeon', 'Ducula aenea', 0.75, [4, 12], rgb(0.12, 0.27, 0.16), {
    under: rgb(0.66, 0.66, 0.66), head: rgb(0.7, 0.69, 0.69), flight: rgb(0.1, 0.2, 0.17), alt: [10, 24]
  }),
  bluethroatedbeeeater: flock('Blue-throated bee-eater', 'Merops viridis', 0.32, [5, 14], rgb(0.13, 0.42, 0.24), {
    under: rgb(0.46, 0.68, 0.5), head: rgb(0.36, 0.13, 0.05), tailc: rgb(0.2, 0.46, 0.78), glide: 0.45, swirl: 1, alt: [4, 12]
  }),
  ediblenestswiftlet: flock('Edible-nest swiftlet', 'Aerodramus fuciphagus', 0.28, [14, 34], rgb(0.13, 0.115, 0.1), {
    under: rgb(0.24, 0.21, 0.18), glide: 0.45, swirl: 1, alt: [4, 18]
  }),
  largeflyingfox: flock('Large flying fox', 'Pteropus vampyrus', 1.5, [10, 26], rgb(0.46, 0.24, 0.08), {
    flight: rgb(0.055, 0.045, 0.042), head: rgb(0.2, 0.12, 0.06), alt: [14, 32]
  }),
  serpenteagle: soarer('Crested serpent eagle', 'Spilornis cheela', 1.4, rgb(0.24, 0.17, 0.12), {
    under: rgb(0.36, 0.25, 0.17), flightu: rgb(0.84, 0.82, 0.78), tip: BLACK, legc: rgb(0.92, 0.76, 0.2), n: [1, 2]
  })
};
/* THE REGION, as those of BIOMES in nature.js. breath: the mist of a forest that breathes, thick: how much more of it
   than elsewhere, high: how far up it reaches, banks: how much it gathers in banks with clear air between (0 to 1) */
export const REGION = {
  title: 'The rain forest of Borneo',
  where: 'the lowlands of Sabah',
  weight: 0.7,
  seasons: {dry: 3, wet: 2, mast: 1},
  season: {
    dry: {name: 'the drier months'},
    wet: {name: 'the rainy months', sky: {rain: 2.2, storm: 1.6, grey: 1.4, noon: 0.4}, looks: {silver: 1.4, jade: 1.4}},
    mast: {name: 'a year when the forest flowers'}
  },
  layouts: {river: 3, hills: 2, wetland: 1.3, coast: 0.9},
  titles: {river: 'River through the rain forest', hills: 'Rain forest hills', wetland: 'Oxbows of the rain forest', coast: 'Rain forest shore'},
  hill: [13, 21],
  still: 1,
  dark: 9,
  banks: {sand: [0, 0.5], grass: [0.15, 0.6]},
  creeks: {
    layouts: ['river', 'wetland'], half: 12.5, more: 5, deep: 2.6, mud: 9, rise: 1, bank: 40, over: 3.4, swell: 1.4, from: -0.92, to: 0.2,
    above: [4, 7, 5]
  },
  glades: {hills: 3, coast: 2},
  breath: {thick: 1, high: 15, banks: 1},
  looks: {silver: 1.6, jade: 1.4, rose: 1.2, golden: 1.2, azure: 0.8},
  sky: {mist: 4.5, grey: 0.8, rain: 1.3, storm: 1, noon: 0.7},
  ground: {
    sand: rgb(0.5, 0.38, 0.24), rock: rgb(0.32, 0.28, 0.23), rock2: rgb(0.42, 0.36, 0.28), grassA: rgb(0.1, 0.24, 0.06),
    grassB: rgb(0.19, 0.33, 0.08), water: rgb(0.07, 0.052, 0.024), bed: rgb(0.2, 0.13, 0.06)
  },
  grounds: {coast: {sand: rgb(0.8, 0.72, 0.56), water: rgb(0.02, 0.085, 0.08), bed: rgb(0.45, 0.4, 0.28)}},
  ridges: 1,
  far: [3, 5],
  cover: 1,
  woodAt: 0.33,
  wind: 0.6,
  /* how far from the sea: what stands in the tide does not grow in the hills */
  stands: {coast: 0, wetland: 0.35, river: 0.45, hills: 1},
  belts: {
    nipa: [0, 0.4], pedada: [0, 0.5], bakau: [0, 0.2], rasau: [0.3, 0.6], casuarina: [0, 0.1], seaalmond: [0, 0.1], naupaka: [0, 0.1],
    beachlily: [0, 0.1], morningglory: [0, 0.1], hibiscus: [0, 0.4], leatherfern: [0, 0.4], nibong: [0, 0.6], riverfig: [0.3, 1],
    bungur: [0.3, 0.6], redsaraca: [0.3, 1], kapur: [0.4, 1], bakung: [0.3, 1]
  },
  always: ['tualang', 'redmeranti', 'seraya'],
  trees: [
    'kapur', 'keruing', 'belian', 'simpoh', 'mahang', 'riverfig', 'redsaraca', 'bungur', 'pedada', 'bakau', 'nipa', 'nibong',
    'fishtail', 'treefern', 'rasau', 'casuarina', 'seaalmond'
  ],
  treeN: [6, 8],
  alwaysShrubs: ['wildbanana', 'giantalocasia'],
  shrubs: [
    'torchginger', 'yellowsimpoh', 'senduduk', 'kockiana', 'pagodaflower', 'hibiscus', 'leatherfern', 'naupaka'
  ],
  shrubN: [2, 4],
  low: [
    'kunai', 'carpetgrass', 'giantswordfern', 'bakung', 'karka', 'crepeginger', 'bambooorchid', 'javaixora', 'beachlily', 'morningglory'
  ],
  flowerN: [3, 5],
  fauna: [
    'longtailedmacaque', 'pygmyelephant', 'beardedpig', 'sambar', 'stormsstork', 'adjutant', 'egret', 'purpleheron', 'rhinoceroshornbill',
    'piedhornbill', 'imperialpigeon', 'brahminy', 'serpenteagle', 'largeflyingfox'
  ],
  faunaN: [8, 11],
  smallLife: ['littleegret', 'bluethroatedbeeeater', 'ediblenestswiftlet', 'spotteddove', 'pacificswallow', 'nightheron'],
  smallN: [4, 6]
};
export const LORE = `
`;
export const PLACE = {
  name: 'Borneo',
  at: [5, 117.5],
  story: 'Its forest is among the oldest and the tallest there is. On one hectare may stand more kinds of tree than in the whole of Europe. | Every few years, after a dry spell, most of its great trees flower together, and for some weeks there is fruit for everything that lives there.',
  good: []
};
