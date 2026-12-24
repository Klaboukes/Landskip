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
  RED = rgb(0.3, 0.13, 0.055),
  BRONZE = rgb(0.27, 0.185, 0.06);
/* flush: the colour of new leaf, and on how many trees it stands */
/* a plant of great leaves (rainforest.js): a shrub to the land, for where it stands */
const great = (name, latin, h0, h1, wide, leaf, more = {}) => ({
  name, latin, form: 'greatleaf', small: true, h: [h0, h1], w: wide, leaf: {all: leaf}, trunk: rgb(0.24, 0.22, 0.1), ...more
});

export const FLORA = {
  /* the giants (emergent: they stand out of the canopy, and the eye does not go over them) */
  tualang: tree('Tualang', 'Koompassia excelsa', 'round', 48, 72, 0.17, evergreen([rgb(0.17, 0.27, 0.095), rgb(0.14, 0.25, 0.1)]),
    rgb(0.56, 0.54, 0.49), {trunk2: rgb(0.72, 0.7, 0.64), emergent: 1, cover: 0.09, stray: 0.5}
  ),
  kapur: tree('Bornean camphor', 'Dryobalanops lanceolata', 'round', 42, 58, 0.17,
    {dry: [DEEP, BOTTLE, MOSS], wet: [DEEP, BOTTLE, MOSS], mast: [BOTTLE, MOSS]}, rgb(0.34, 0.25, 0.18),
    {emergent: 1, cover: 0.06, stray: 0.2, bloom: {mast: rgb(0.93, 0.89, 0.76)}}
  ),
  keruing: tree('Keruing', 'Dipterocarpus grandiflorus', 'round', 38, 52, 0.19, evergreen([MOSS, GREY, BOTTLE]), rgb(0.42, 0.38, 0.33),
    {emergent: 1, cover: 0.06, stray: 0.2, bloom: {mast: rgb(0.93, 0.72, 0.74)}}
  ),
  /* the canopy */
  redmeranti: tree('Light red meranti', 'Shorea leprosula', 'round', 22, 33, 0.31,
    {all: [DEEP, OLIVE, MOSS, BOTTLE, GREY, DEEP, FRESH], mast: [MOSS, BOTTLE, OLIVE]}, rgb(0.33, 0.28, 0.24),
    {cover: 1.7, flush: [BRONZE, 0.1], bloom: {mast: [rgb(0.94, 0.88, 0.68), rgb(0.93, 0.8, 0.66)]}}
  ),
  seraya: tree('Seraya', 'Shorea parvifolia', 'round', 21, 32, 0.29, {all: [FRESH, MOSS, DEEP, BOTTLE, OLIVE, MOSS, DEEP], mast: [FRESH,
    MOSS, DEEP]},
    rgb(0.37, 0.32, 0.27), {cover: 1.7, flush: [RED, 0.12], bloom: {mast: [rgb(0.93, 0.66, 0.68), rgb(0.94, 0.82, 0.74)]}}
  ),
  belian: tree('Bornean ironwood', 'Eusideroxylon zwageri', 'round', 14, 23, 0.33, evergreen([DEEP, BOTTLE, GREY]), rgb(0.3, 0.2, 0.15),
    {cover: 1.3}
  ),
  simpoh: tree('Tree simpoh', 'Dillenia excelsa', 'round', 14, 23, 0.32, evergreen([FRESH, MOSS]), rgb(0.42, 0.28, 0.2), {
    cover: 1.2, bloom: {dry: rgb(0.96, 0.8, 0.12), mast: rgb(0.96, 0.8, 0.12)}
  }),
  mahang: tree('Giant macaranga', 'Macaranga gigantea', 'round', 9, 16, 0.4, evergreen([rgb(0.19, 0.32, 0.09), rgb(0.16, 0.28, 0.09)]),
    rgb(0.4, 0.36, 0.31), {cover: 1}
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
  pedada: tree('Crabapple mangrove', 'Sonneratia caseolaris', 'birch', 8, 15, 0.32, evergreen(rgb(0.13, 0.26, 0.09)), rgb(0.32, 0.28,
    0.24), {
    trunk2: rgb(0.17, 0.15, 0.12), e: [-0.4, 1.6], stray: 2, cover: 0.8, pencils: 0.6
  }),
  bakau: tree('Tall-stilt mangrove', 'Rhizophora apiculata', 'round', 8, 15, 0.4, evergreen(rgb(0.045, 0.15, 0.04)), rgb(0.26, 0.17, 0.13),
    {
    e: [-0.6, 1], stilts: 1, stray: 3, cover: 1.2
  }),
  nibong: tree('Nibong', 'Oncosperma tigillarium', 'palm', 10, 18, 0.17, evergreen(rgb(0.09, 0.22, 0.06)), rgb(0.33, 0.3, 0.26), {
    solo: 1.8, e: [0.3, 5]
  }),
  fishtail: tree('Clustering fishtail palm', 'Caryota mitis', 'palm', 4, 9, 0.4, evergreen(rgb(0.1, 0.24, 0.05)), rgb(0.24, 0.22, 0.17), {
    cover: 0.8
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
  /* and shrubs. The first fills the shade under the trees */
  leea: shrub('Bandicoot berry', 'Leea indica', 1.8, 4.2, 1.1, evergreen([rgb(0.07, 0.19, 0.05), rgb(0.1, 0.23, 0.06)]), {solo: 0,
    cover: 0.6}),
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
  /* a male and his females, in a tree over the river (perched: how near its foot is to the way of the eye, and how far) */
  proboscismonkey: quad('Proboscis monkey', 'Nasalis larvatus', 0.7, [5, 8], 'shore', rgb(0.4, 0.155, 0.06), rgb(0.62, 0.42, 0.24), {
    len: 0.7, perched: [12, 38], nograze: 1, hood: rgb(0.3, 0.1, 0.045), collar: rgb(0.72, 0.52, 0.32), bellyc: rgb(0.62, 0.5, 0.36),
    legc: rgb(0.44, 0.385, 0.32), tailc: rgb(0.8, 0.78, 0.72), face: rgb(0.6, 0.33, 0.22), groups: [1, 2]
  }),
  longtailedmacaque: quad('Long-tailed macaque', 'Macaca fascicularis', 0.42, [5, 12], 'shore', rgb(0.25, 0.2, 0.14), rgb(0.42, 0.37, 0.3),
    {
    len: 1.15, deep: 0.5, leg: 0.5, neck: 0.14, na: 0.5, head: 0.34, tail: 1, nograze: 1, ear: 0.5, face: rgb(0.56, 0.42, 0.36),
      groups: [1, 1]
  }),
  pygmyelephant: quad('Bornean elephant', 'Elephas maximus', 2.3, [3, 6], 'shore', rgb(0.215, 0.195, 0.18), rgb(0.3, 0.255, 0.23), {
    len: 1.15, deep: 0.68, leg: 0.42, neck: 0.1, na: 0.15, head: 0.42, trunk: 1, ears: 0.6, thick: 1, groups: [1, 1], few: 1
  }),
  beardedpig: quad('Bearded pig', 'Sus barbatus', 0.85, [2, 6], 'shore', rgb(0.17, 0.135, 0.11), rgb(0.27, 0.22, 0.175), {
    len: 1.5, deep: 0.52, leg: 0.46, neck: 0.16, na: -0.1, head: 0.5, thick: 1, ear: 0.6, tusk: 1, beard: rgb(0.7, 0.6, 0.44), groups: [1,
      1], eats: 'wood'
  }),
  sambar: quad('Sambar', 'Rusa unicolor', 1.3, [1, 3], 'shore', rgb(0.24, 0.17, 0.115), rgb(0.33, 0.25, 0.17), {
    antler: 'branch', groups: [1, 1]
  }),
  stormsstork: wader("Storm's stork", 'Ciconia stormi', 0.85, [1, 2], rgb(0.05, 0.05, 0.06), {
    col2: WHITE, two: 'belly', neckc: WHITE, crown: BLACK, face: rgb(0.9, 0.6, 0.3), bill: rgb(0.88, 0.22, 0.12), legc: rgb(0.76, 0.32,
      0.24),
    hab: 'shore', groups: [1, 2]
  }),
  rhinoceroshornbill: flock('Rhinoceros hornbill', 'Buceros rhinoceros', 1.6, [2, 2], rgb(0.03, 0.03, 0.036), {
    under: rgb(0.035, 0.035, 0.04), head: rgb(0.03, 0.03, 0.036), tailc: WHITE, band: BLACK, bill: rgb(0.95, 0.83, 0.55), casque: rgb(0.86,
      0.13, 0.04),
    casque2: rgb(0.97, 0.62, 0.08), casqueline: BLACK, alt: [8, 18], groups: [2, 3]
  }),
  piedhornbill: flock('Oriental pied hornbill', 'Anthracoceros albirostris', 1.05, [2, 6], rgb(0.035, 0.035, 0.04), {
    under: WHITE, flightu: rgb(0.05, 0.05, 0.055), lining: rgb(0.05, 0.05, 0.055), hem: WHITE, head: rgb(0.035, 0.035, 0.04),
      tailc: rgb(0.05, 0.05, 0.055),
    bill: rgb(0.94, 0.88, 0.66), casque: rgb(0.93, 0.86, 0.6), casque2: rgb(0.4, 0.34, 0.24), alt: [5, 13], groups: [1, 2]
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
   than elsewhere, high: how far up it reaches; it lies in banks with clear air between them. canopy: its giants keep
   clear of the way of the eye, and their crowns keep their outline far off (paint.js) */
export const REGION = {
  title: 'The rain forest of Borneo',
  where: 'the lowlands of Sabah',
  weight: 1,
  seasons: {dry: 3, wet: 2, mast: 1},
  season: {
    dry: {name: 'the drier months'},
    wet: {name: 'the rainy months', sky: {rain: 2.2, storm: 1.6, grey: 1.4, noon: 0.4}, looks: {silver: 1.4, jade: 1.4}},
    mast: {name: 'a year when the forest flowers'}
  },
  layouts: {river: 3, hills: 2, wetland: 1.3, coast: 0.9},
  titles: {river: 'River through the rain forest', hills: 'Rain forest hills', wetland: 'Oxbows of the rain forest',
    coast: 'Rain forest shore'},
  hill: [13, 21],
  still: 1,
  dark: 9,
  banks: {sand: [0, 0.5], grass: [0.15, 0.6]},
  creeks: {
    layouts: ['river', 'wetland'], half: 12.5, more: 5, deep: 2.6, mud: 9, rise: 1, bank: 40, over: 3.4, swell: 1.4, ahead: 0.54,
      from: -0.92, to: 0.2,
    above: [4, 7, 5]
  },
  glades: {hills: 2, coast: 2},
  glade: [0.42, 0.2, 8, 22],
  canopy: 1,
  breath: {thick: 0.55, high: 9},
  looks: {silver: 2.2, jade: 1.8, rose: 0.9, golden: 0.6, azure: 0.9},
  sky: {mist: 3.2, grey: 0.8, rain: 1.3, storm: 1, noon: 0.7},
  ground: {
    sand: rgb(0.5, 0.38, 0.24), rock: rgb(0.32, 0.28, 0.23), rock2: rgb(0.42, 0.36, 0.28), grassA: rgb(0.075, 0.18, 0.05),
    grassB: rgb(0.13, 0.25, 0.065), water: rgb(0.085, 0.058, 0.025), bed: rgb(0.2, 0.13, 0.06),
    brine: rgb(0.23, 0.145, 0.058), own: 0.92, silt: 1
  },
  grounds: {coast: {own: 0, silt: 0, sand: rgb(0.8, 0.72, 0.56), water: rgb(0.02, 0.085, 0.08), bed: rgb(0.45, 0.4, 0.28)}},
  ridges: 1,
  far: [3, 5],
  cover: 1,
  woodAt: 0.08,
  wind: 0.6,
  /* how far from the sea: what stands in the tide does not grow in the hills */
  stands: {coast: 0, wetland: 0.35, river: 0.45, hills: 1},
  belts: {
    nipa: [0, 0.4], pedada: [0, 0.4], bakau: [0, 0.2], rasau: [0.3, 0.6], casuarina: [0, 0.1], seaalmond: [0, 0.1], naupaka: [0, 0.1],
    beachlily: [0, 0.1], morningglory: [0, 0.1], hibiscus: [0, 0.4], leatherfern: [0, 0.4], nibong: [0, 0.6], riverfig: [0.3, 1],
    bungur: [0.3, 0.6], redsaraca: [0.3, 1], kapur: [0.4, 1], bakung: [0.3, 1]
  },
  always: ['tualang', 'redmeranti', 'seraya'],
  trees: [
    'tualang', 'redmeranti', 'seraya', 'kapur', 'keruing', 'belian', 'simpoh', 'mahang', 'riverfig', 'redsaraca', 'bungur', 'pedada',
      'bakau', 'nipa', 'nibong',
    'fishtail', 'treefern', 'rasau', 'casuarina', 'seaalmond'
  ],
  treeN: [6, 8],
  alwaysShrubs: ['leea', 'wildbanana', 'giantalocasia'],
  shrubs: [
    'leea', 'wildbanana', 'giantalocasia', 'torchginger', 'yellowsimpoh', 'senduduk', 'kockiana', 'pagodaflower', 'hibiscus',
      'leatherfern', 'naupaka'
  ],
  shrubN: [2, 4],
  low: [
    'kunai', 'carpetgrass', 'giantswordfern', 'bakung', 'crepeginger', 'bambooorchid', 'javaixora', 'beachlily', 'morningglory'
  ],
  flowerN: [3, 5],
  fauna: [
    'proboscismonkey', 'longtailedmacaque', 'pygmyelephant', 'beardedpig', 'sambar', 'stormsstork', 'adjutant', 'egret', 'purpleheron',
      'rhinoceroshornbill',
    'piedhornbill', 'imperialpigeon', 'brahminy', 'serpenteagle', 'largeflyingfox'
  ],
  faunaN: [8, 11],
  smallLife: ['littleegret', 'bluethroatedbeeeater', 'ediblenestswiftlet', 'spotteddove', 'pacificswallow', 'nightheron'],
  smallN: [4, 6]
};
export const LORE = `
Tualang: Wild bees hang their combs from its high boughs, dozens in one tree. The trunk is so smooth that sun bears can hardly climb to them.
Bornean camphor: The crowns of neighbours do not touch: from below one sees the sky as a net of bright cracks. Nobody is sure what keeps them apart.
Keruing: Its trunk gives an oily resin that people burned in torches and rubbed into boats to keep the water out.
Light red meranti: Its fruits have wings, and come down turning like the blades of a helicopter. It flowers only once in some years.
Seraya: Its flowers are so small that thrips, insects no longer than a comma, carry the pollen from one tree to the next.
Bornean ironwood: Its wood sinks in water and outlasts the people who build with it. The roofs of the longhouses were shingled with it.
Tree simpoh: Its yellow flowers stay open for one day. By the next morning the petals lie on the ground.
Giant macaranga: Its leaves are as large as an umbrella. It comes first wherever a great tree has fallen and let in the light.
Cluster fig: Its figs grow in bunches straight from the trunk. Hornbills, monkeys and fruit bats all come when they are ripe.
Red saraca: Its flowers open orange on the bare wood of the branches and turn red as they age. It likes to stand with its feet near a stream.
Bungur: For some weeks it is all pink and purple. Its flowers are crumpled like silk paper, which gave it and its kin the name of crape myrtle.
Crabapple mangrove: Its flowers open at dusk and drop their stamens by morning. Fireflies gather on some of these trees and flash together.
Tall-stilt mangrove: Its seed grows into a young plant while it still hangs on the tree. Then it drops like a dart into the mud, or floats away.
Nibong: Its stem is ringed with black thorns. Split, it does not rot in salt water, and fishing villages stand on it.
Clustering fishtail palm: Its leaves are shaped like the tails of fish. It flowers from the top down, and dies when the lowest flowers are done.
Lowland tree fern: Ferns like it stood here long before there were flowers. A new frond comes up rolled like the head of a violin.
Rasau: Its long leaves grow in three spiral lines round the stem. It crowds the edge of slow brown water and swamps.
Bornean wild banana: It is one of the wild cousins of the banana we eat. Its own fruits are small and full of hard seeds.
Giant alocasia: One leaf can be longer than a tall man, and people cut them for umbrellas. No undivided leaf of any other plant is larger.
Torch ginger: Its flower stands by itself on a bare stalk, straight out of the ground. The buds are cut fine and eaten in sour fish soup.
Bandicoot berry: Small sweet drops on its young leaves feed the ants that patrol it. Birds take the dark berries.
Shrubby simpoh: Its fruits split open at night like a red star, ready for the first birds in the morning. Its large leaves once wrapped food at the market.
Straits rhododendron: It is no rhododendron. Its berries stain the tongue black, and its Greek name, Melastoma, says so: black mouth.
Climbing bauhinia: It climbs into the crowns, and its flowers open yellow and turn orange and red. So one cluster shows all three.
Pagoda flower: Its flowers stand in tiers like the roofs of a pagoda. Large swallowtail butterflies come for the nectar.
Cogon grass: It comes back from its roots after every fire. Once it has taken a clearing, the forest needs many years to win it back.
Broadleaf carpetgrass: It came from the American tropics and now lines paths and river banks. Trodden or grazed, it only grows closer.
Bakung: It makes floating mats along slow rivers, thick enough to close a channel. Elephants and monkeys eat its soft shoots.
Crepe ginger: Its leaves climb the stem in one slow spiral. The white flower comes out of a red cone and looks like crumpled paper.
Bamboo orchid: It is an orchid of open, poor ground, not of the treetops. Each flower lasts a few days, but there is nearly always a next one.
Javanese ixora: The four petals of each small flower make a cross. A whole head of them is a landing place for butterflies.
Proboscis monkey: They sleep in trees at the river's edge and leap in when they must: they swim well, with partly webbed toes. The male's nose makes his call carry.
Long-tailed macaque: On some coasts they open shellfish with stones that they choose for the work. Along the rivers they look for crabs.
Bornean elephant: It is the smallest of the Asian elephants, with a rounder face and a tail that may touch the ground. How it came to the island is still debated.
Bearded pig: When the forest fruits, herds of them walk hundreds of kilometres after it. They swim across broad rivers on the way.
Sambar: When it smells danger it stamps and gives one loud bark, like a horn. It feeds at dusk and in the night.
Storm's stork: It is one of the rarest storks, with perhaps some five hundred left. It nests high in the trees along quiet forest rivers.
Rhinoceros hornbill: The female walls herself into a hollow tree to breed, and he feeds her through a slit. The air in his wings can be heard from far.
Oriental pied hornbill: It settles more easily near people than other hornbills. It drops the seeds of what it eats all over the forest, and so plants trees.
Green imperial pigeon: It opens its bill so wide that it can swallow a nutmeg whole. The seed comes out far away, ready to grow.
Blue-throated bee-eater: It knocks a bee against a branch until the sting is out, then swallows it. It nests in a tunnel in flat, sandy ground.
Edible-nest swiftlet: It builds its nest from its own spittle, in caves that are quite dark. By clicking and listening for the echo it finds its way.
Large flying fox: Its wings can span a metre and a half. It flies out at dusk to flowers and fruit, and carries their pollen and seeds from wood to wood.
Crested serpent eagle: It lives on snakes and lizards, which it drops on from a branch. Its clear whistle over the forest is heard before it is seen.
`;
export const PLACE = {
  name: 'Borneo',
  at: [5, 117.5],
  story:
    'The tallest trees of the tropics stand here, some of them about a hundred metres high. At Lambir, half a square kilometre of forest holds more than a thousand kinds of tree. ' +
    '| Every few years most of the great trees flower together, all over the island. Then they drop more fruit than the pigs and the birds can eat, and some of it grows.',
  good: [604, 607, 625, 640, 641]
};
