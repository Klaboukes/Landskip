// THE ALTIPLANO, the high plain of the Andes where Bolivia, Chile and Argentina meet, some four thousand metres up: a
// region of its own (REGION). Shallow salt lakes, each world one of them (LAGOONS): brick red with algae, milky turquoise,
// pale blue, with shores of white salt and flamingos in them by the thousand; a row of wide volcanoes on the horizon
// (volcanoes.js); golden tussocks of ichu, green cushions of yareta; and the great plain of salt, a mirror in the rains.
// Two seasons: the dry, cold and golden, and the rains of summer. Far from any sea, thin air, very lean land. nature.js
// takes its kinds up into the catalogue. Where each kind was looked up: docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, cushion, flower, grass, quad, wader, swimmer, flock, soarer
} from './kinds.js';

export const FLORA = {
  quenoa: tree('Queñoa', 'Polylepis tarapacana', 'round', 2, 4.2, 1.05,
    evergreen([rgb(0.27, 0.33, 0.13), rgb(0.32, 0.36, 0.16)]), rgb(0.42, 0.17, 0.09), {trunk2: rgb(0.55, 0.26, 0.14), solo: 4}
  ),
  pasacana: tree('Cardón grande', 'Leucostele atacamensis', 'cactus', 3.5, 9, 0.09, evergreen(rgb(0.25, 0.29, 0.13)),
    rgb(0.25, 0.29, 0.13), {
    solo: 6
  }),
  yareta: shrub('Yareta', 'Azorella compacta', 0.4, 1.2, 1.5, evergreen([rgb(0.21, 0.29, 0.07), rgb(0.26, 0.32, 0.08)]), {solo: 1}),
  tola: shrub('Tola', 'Parastrephia quadrangularis', 0.5, 1.2, 1,
    evergreen([rgb(0.31, 0.35, 0.13), rgb(0.36, 0.37, 0.14)]), {bloom: {rains: rgb(0.85, 0.66, 0.16)}, solo: 3}
  ),
  leatola: shrub('Broom tola', 'Baccharis tola', 0.5, 1.1, 1,
    evergreen([rgb(0.27, 0.3, 0.12), rgb(0.31, 0.32, 0.14)]), {bloom: {dry: rgb(0.86, 0.8, 0.62)}, solo: 2}
  ),
  anaguaya: shrub('Añagua', 'Adesmia spinosissima', 0.4, 0.9, 1.1,
    evergreen([rgb(0.24, 0.24, 0.13), rgb(0.28, 0.26, 0.14)]), {bloom: {rains: rgb(0.95, 0.72, 0.08)}, solo: 1.4}
  ),
  chuquiraga: shrub('Chuquiraga', 'Chuquiraga atacamensis', 0.4, 0.9, 1,
    evergreen([rgb(0.2, 0.22, 0.09), rgb(0.24, 0.24, 0.1)]), {bloom: {rains: rgb(0.92, 0.5, 0.08), dry: rgb(0.7, 0.42, 0.14)}, solo: 1}
  )
};
const GOLD = rgb(0.72, 0.52, 0.19),
  RIPE = rgb(0.62, 0.5, 0.16);
export const LOW = {
  ichu: grass('Ichu', 'Jarava ichu', 0.45, 0.9, {col: {dry: GOLD, rains: RIPE}, bare: 1, sparse: 0.95}),
  pajabrava: grass('Paja brava', 'Festuca orthophylla', 0.35, 0.7, {
    col: {dry: rgb(0.7, 0.55, 0.2), rains: rgb(0.62, 0.54, 0.2)}, bare: 1, sparse: 0.85
  }),
  distichia: cushion('Distichia', 'Distichia muscoides', 0.08, 0.2, rgb(0.17, 0.36, 0.06), null, 'shore', {floor: 1}),
  oxychloe: cushion('Oxychloe', 'Oxychloe andina', 0.1, 0.24, rgb(0.9, 0.88, 0.72), null, 'shore'),
  werneria: cushion('Bog werneria', 'Werneria pygmaea', 0.05, 0.12, rgb(0.95, 0.94, 0.9), ['rains'], 'shore'),
  andeangentian: cushion('Andean gentian', 'Gentiana sedifolia', 0.05, 0.1, rgb(0.36, 0.45, 0.92), ['rains'], 'shore'),
  pycnophyllum: cushion('Pycnophyllum', 'Pycnophyllum molle', 0.1, 0.22, rgb(0.42, 0.44, 0.13), null, 'meadow', {tint: 0.1}),
  puskayo: cushion('Puskayo', 'Cumulopuntia boliviana', 0.15, 0.3, rgb(0.95, 0.6, 0.1), null, 'meadow', {
    tint: 0.06, shift: {dry: {fl: 'none'}}
  }),
  nototriche: cushion('Nototriche', 'Nototriche turritella', 0.05, 0.12, rgb(0.76, 0.62, 0.86), ['rains'], 'meadow', {tint: 0.06}),
  calandrinia: cushion('Cushion purslane', 'Calandrinia compacta', 0.05, 0.12, rgb(0.9, 0.2, 0.55), ['rains'], 'meadow', {tint: 0.08})
};
const WHITE = rgb(0.94, 0.94, 0.93),
  BLACK = rgb(0.04, 0.04, 0.045);
export const FAUNA = {
  /* one male with his few females and their young */
  vicuna: quad('Vicuña', 'Vicugna vicugna', 0.86, [4, 9], 'meadow', rgb(0.56, 0.33, 0.155), rgb(0.9, 0.85, 0.76), {
    len: 1.02, deep: 0.4, leg: 0.6, neck: 0.52, na: 0.95, head: 0.27, pale: 1, legc: rgb(0.74, 0.58, 0.4), groups: [1, 3], spread: 1.6
  }),
  culpeo: quad('Culpeo', 'Lycalopex culpaeus', 0.42, [1, 1], 'meadow', rgb(0.4, 0.25, 0.13), rgb(0.42, 0.32, 0.21), {
    len: 1.5, deep: 0.42, leg: 0.52, neck: 0.3, na: 0.4, head: 0.36, brush: 1, nograze: 1, hunt: 1, groups: [1, 1],
    legc: rgb(0.62, 0.34, 0.15)
  }),
  viscacha: quad('Southern viscacha', 'Lagidium viscacia', 0.24, [3, 7], 'crag', rgb(0.33, 0.27, 0.2), rgb(0.5, 0.4, 0.26), {
    len: 1.5, deep: 0.66, leg: 0.34, neck: 0.12, na: 0.6, head: 0.46, ear: 1.5, plainear: 1, tailc: rgb(0.14, 0.085, 0.05),
    groups: [1, 3]
  }),
  /* three flamingos of the same lakes: James's the smallest, its bill yellow and its legs red; the Andean black over the
     whole tail, its legs yellow; the Chilean paler, grey-legged with red knees */
  jamesflamingo: wader("James's flamingo", 'Phoenicoparrus jamesi', 0.92, [18, 44], rgb(0.95, 0.66, 0.68), {
    col2: rgb(0.9, 0.36, 0.42), legc: rgb(0.72, 0.17, 0.13), two: 'wing', prim: rgb(0.05, 0.035, 0.04), bill: rgb(0.95, 0.66, 0.08),
    cheek: rgb(0.82, 0.24, 0.24)
  }),
  andeanflamingo: wader('Andean flamingo', 'Phoenicoparrus andinus', 1.08, [10, 30], rgb(0.94, 0.68, 0.7), {
    col2: rgb(0.88, 0.4, 0.5), legc: rgb(0.86, 0.68, 0.2), two: 'wing neck', prim: rgb(0.04, 0.035, 0.04), bill: rgb(0.93, 0.78, 0.4)
  }),
  chileanflamingo: wader('Chilean flamingo', 'Phoenicopterus chilensis', 1.1, [10, 26], rgb(0.95, 0.62, 0.56), {
    col2: rgb(0.93, 0.36, 0.3), legc: rgb(0.4, 0.41, 0.44), joint: rgb(0.8, 0.16, 0.2), feet: rgb(0.78, 0.2, 0.24),
    two: 'wing', prim: rgb(0.04, 0.035, 0.04), bill: rgb(0.92, 0.84, 0.78),
    shift: {patagonia: {n: [6, 18], groups: [1, 2]}}
  }),
  punarhea: wader('Puna rhea', 'Rhea tarapacensis', 1.15, [2, 6], rgb(0.4, 0.33, 0.26), {
    col2: rgb(0.46, 0.41, 0.35), legc: rgb(0.5, 0.45, 0.38), hab: 'meadow', groups: [1, 2], two: 'neck', bill: rgb(0.42, 0.37, 0.3),
    spangle: rgb(0.9, 0.87, 0.8)
  }),
  andeangoose: wader('Andean goose', 'Chloephaga melanoptera', 0.78, [2, 8], WHITE, {
    legc: rgb(0.86, 0.32, 0.14), bill: rgb(0.86, 0.36, 0.36), hab: 'shore', groups: [1, 3], prim: BLACK, tail: 1,
    fleck: rgb(0.2, 0.17, 0.16)
  }),
  punaibis: wader('Puna ibis', 'Plegadis ridgwayi', 0.6, [3, 10], rgb(0.15, 0.09, 0.08), {
    col2: rgb(0.3, 0.12, 0.075), two: 'neck', legc: rgb(0.24, 0.12, 0.1), bill: rgb(0.5, 0.16, 0.13), hab: 'shore',
    prim: rgb(0.07, 0.1, 0.08)
  }),
  andeanavocet: wader('Andean avocet', 'Recurvirostra andina', 0.45, [3, 10], WHITE, {
    col2: rgb(0.1, 0.075, 0.065), two: 'wing back flight', legc: rgb(0.42, 0.47, 0.54), bill: BLACK
  }),
  andeanlapwing: wader('Andean lapwing', 'Vanellus resplendens', 0.33, [2, 5], rgb(0.33, 0.31, 0.24), {
    col2: rgb(0.62, 0.61, 0.6), two: 'neck', bellyc: WHITE, legc: rgb(0.86, 0.42, 0.42), bill: rgb(0.86, 0.42, 0.42), hab: 'shore',
    prim: BLACK
  }),
  bairds: wader("Baird's sandpiper", 'Calidris bairdii', 0.17, [8, 24], rgb(0.5, 0.42, 0.33), {
    col2: WHITE, two: 'belly', legc: BLACK, bill: BLACK, fleck: rgb(0.16, 0.13, 0.1), when: ['rains']
  }),
  punatinamou: wader('Puna tinamou', 'Tinamotis pentlandii', 0.4, [2, 6], rgb(0.42, 0.37, 0.28), {
    col2: rgb(0.82, 0.78, 0.7), two: 'neck', bellyc: rgb(0.55, 0.32, 0.17), legc: rgb(0.6, 0.55, 0.45), bill: rgb(0.45, 0.4, 0.32),
    hab: 'meadow',
    fleck: rgb(0.82, 0.76, 0.62), streak: rgb(0.2, 0.17, 0.14)
  }),
  giantcoot: swimmer('Giant coot', 'Fulica gigantea', 0.56, [2, 7], rgb(0.055, 0.055, 0.065), {
    col2: rgb(0.03, 0.03, 0.035), bill: rgb(0.62, 0.12, 0.09), shield: rgb(0.86, 0.72, 0.24), eye: rgb(0.7, 0.2, 0.08),
    feet: rgb(0.6, 0.14, 0.1)
  }),
  punateal: swimmer('Puna teal', 'Spatula puna', 0.48, [4, 12], rgb(0.62, 0.56, 0.47), {
    col2: rgb(0.1, 0.075, 0.06), cheek: rgb(0.86, 0.82, 0.73), breast: rgb(0.66, 0.57, 0.45), back: rgb(0.36, 0.31, 0.26),
    prim: rgb(0.2, 0.18, 0.16),
    stern: rgb(0.5, 0.48, 0.45), bill: rgb(0.2, 0.46, 0.72), feet: rgb(0.4, 0.42, 0.44)
  }),
  crestedduck: swimmer('Crested duck', 'Lophonetta specularioides', 0.6, [2, 8], rgb(0.39, 0.31, 0.23), {
    col2: rgb(0.47, 0.4, 0.32), mask: rgb(0.27, 0.2, 0.15), breast: rgb(0.42, 0.3, 0.21), back: rgb(0.34, 0.27, 0.21),
    prim: rgb(0.13, 0.11, 0.1),
    tail: rgb(0.09, 0.08, 0.07), bill: rgb(0.15, 0.15, 0.16), eye: rgb(0.9, 0.55, 0.1), feet: rgb(0.2, 0.2, 0.2),
    fleck: rgb(0.32, 0.24, 0.17)
  }),
  wilsonsphalarope: swimmer("Wilson's phalarope", 'Phalaropus tricolor', 0.23, [10, 30], rgb(0.86, 0.86, 0.85), {
    col2: rgb(0.8, 0.8, 0.79), back: rgb(0.52, 0.53, 0.55), breast: WHITE, prim: rgb(0.28, 0.27, 0.27), bill: BLACK,
    feet: rgb(0.7, 0.62, 0.3),
    when: ['rains']
  }),
  andeangull: flock('Andean gull', 'Chroicocephalus serranus', 1.05, [5, 14], rgb(0.66, 0.68, 0.7), {
    under: WHITE, flight: rgb(0.84, 0.85, 0.86), head: rgb(0.07, 0.06, 0.055), bill: rgb(0.36, 0.08, 0.06), tip: BLACK, tailc: WHITE,
    alt: [6, 18]
  }),
  blacksiskin: flock('Black siskin', 'Spinus atratus', 0.21, [8, 20], rgb(0.05, 0.05, 0.045), {
    under: rgb(0.12, 0.11, 0.05), flight: rgb(0.72, 0.62, 0.05), flightu: rgb(0.8, 0.7, 0.08), tailc: rgb(0.4, 0.35, 0.04), glide: 0.1,
    swirl: 1,
    alt: [2, 7]
  }),
  andeanswallow: flock('Andean swallow', 'Orochelidon andecola', 0.3, [4, 12], rgb(0.07, 0.09, 0.14), {
    under: rgb(0.46, 0.42, 0.38), flightu: rgb(0.2, 0.19, 0.19), glide: 0.5, swirl: 1, alt: [3, 12]
  }),
  /* the wing white above over its hinder half, black below; a white ruff under the bare head */
  andeancondor: soarer('Andean condor', 'Vultur gryphus', 3.0, rgb(0.045, 0.045, 0.05), {
    flight: rgb(0.82, 0.82, 0.81), flightu: rgb(0.1, 0.1, 0.11), tip: rgb(0.04, 0.04, 0.045), head: rgb(0.82, 0.76, 0.72),
    bill: rgb(0.8, 0.74, 0.6),
    n: [1, 3]
  }),
  variablehawk: soarer('Variable hawk', 'Geranoaetus polyosoma', 1.2, rgb(0.36, 0.38, 0.42), {
    under: rgb(0.93, 0.93, 0.92), flight: rgb(0.24, 0.25, 0.28), flightu: rgb(0.86, 0.86, 0.86), n: [1, 2]
  }),
  andeannightjar: flock('Band-winged nightjar', 'Systellura longirostris', 0.5, [1, 2], rgb(0.24, 0.19, 0.15), {
    under: rgb(0.32, 0.26, 0.2), tailc: rgb(0.22, 0.17, 0.13), quarters: 1, alt: [3, 6], rad: [24, 40]
  })
};
/* LAGOONS: the lakes, each of a colour. ground.brine: that colour, in the water and on its bed; own: how much of it the
   water shows against the sky (world.js, lagoon). flood: how high the rain stands on the salt flat, still: how much less
   wind it has than elsewhere */
/* the island of the salt flat is dark lava under a grey crust of old lime */
const ISLAND = {grassA: rgb(0.31, 0.23, 0.17), grassB: rgb(0.42, 0.36, 0.29), rock: rgb(0.33, 0.27, 0.22), rock2: rgb(0.46, 0.4, 0.33)};
/* no bird feeds in the green water, which is full of arsenic and copper; and on the salt flat there is grass for none but
   those that live on the rock of its island */
const FLAMINGOS = ['jamesflamingo', 'andeanflamingo', 'chileanflamingo'],
  WATERBIRDS = [
    ...FLAMINGOS, 'punaibis', 'andeanavocet', 'bairds', 'giantcoot', 'punateal', 'crestedduck', 'wilsonsphalarope', 'andeangoose',
    'andeangull'
  ],
  OFF_THE_SALT = ['vicuna', 'punarhea', 'andeangoose', 'punaibis', 'giantcoot', 'punateal', 'crestedduck', 'andeanlapwing', 'bairds',
    'punatinamou'];
const INLAND = ['lakes', 'plain', 'hills', 'valley'];
const LAGOONS = {
  red: {title: 'The red lagoon', band: 'saltlakes', weight: 3, layouts: INLAND, ground: {brine: rgb(0.44, 0.085, 0.045),
  water: rgb(0.2, 0.04, 0.025), own: 0.85}},
  wine: {title: 'The wine-red lagoon', band: 'saltlakes', weight: 1.2, layouts: INLAND, ground: {brine: rgb(0.3, 0.065, 0.075),
    water: rgb(0.14, 0.03, 0.04), own: 0.8}},
  green: {title: 'The green lagoon', not: WATERBIRDS, weight: 1.8, layouts: INLAND, ground: {brine: rgb(0.13, 0.42, 0.36),
    water: rgb(0.03, 0.17, 0.15), own: 0.8}},
  white: {title: 'The white lagoon', band: 'saltlakes', weight: 1.2, layouts: INLAND, ground: {brine: rgb(0.42, 0.55, 0.56),
    water: rgb(0.08, 0.15, 0.17), own: 0.45}},
  mirror: {title: 'The mirror of salt', not: OFF_THE_SALT, season: 'rains', layouts: ['saltflat'], flood: 0.17, still: 0.75,
    boulders: 150, ground: {...ISLAND, brine: rgb(0.8, 0.8, 0.8), own: -0.92}},
  bog: {
    title: 'Bofedal', still: 0.6, layouts: ['wetland'],
    ground: {moor: rgb(0.28, 0.42, 0.085), sand: rgb(0.36, 0.42, 0.13), brine: rgb(0.74, 0.86, 0.98), own: -0.7,
    water: rgb(0.02, 0.08, 0.12), salt: 0}
  },
  crust: {title: 'The plain of salt', not: [...OFF_THE_SALT, ...WATERBIRDS], season: 'dry', layouts: ['saltflat'], flood: -0.32,
    crust: 1, boulders: 150, ground: ISLAND}
};
/* volcanoes: the row of cones on its horizon (volcanoes.js; far: how many); lagoons: above; shallow: its lakes are that
   deep at the most; air: how thick the air is; stars: how many more a night has. ground.salt: its shores are salt.
   stands and belts: the cardón keeps to the low islands of the salt flat, the queñoa to slopes */
export const REGION = {
  title: 'The Altiplano',
  where: 'the high plain of the Andes',
  weight: 1,
  lean: 0.6, inland: 1, apart: 1, volcanoes: 1, lagoons: LAGOONS, shallow: 0.9, worn: 0.6, air: 0.7, stars: 2.2,
  seasons: {dry: 3, rains: 2.2},
  season: {
    dry: {name: 'the dry season'},
    rains: {
      name: 'the rains', sky: {rain: 2.5, storm: 2.5, grey: 1.5},
      ground: {grassA: rgb(0.36, 0.29, 0.15), grassB: rgb(0.32, 0.22, 0.13), tufts: rgb(0.6, 0.51, 0.19)}
    }
  },
  layouts: {lakes: 3.4, plain: 1.2, hills: 1, wetland: 1.4, valley: 0.6, saltflat: 1.6},
  titles: {plain: 'High plain', hills: 'High hills', wetland: 'Bofedal', valley: 'High valley', saltflat: 'The plain of salt'},
  stands: {saltflat: 0.1, lakes: 0.4, plain: 0.4, wetland: 0.4, hills: 0.7},
  belts: {
    pasacana: [0, 0.2], quenoa: [0.6, 1.3], yareta: [0.3, 1.5], distichia: [0.3, 0.6], oxychloe: [0.3, 0.6], werneria: [0.3, 0.6],
    andeangentian: [0.3, 0.6]
  },
  hill: [5, 12],
  looks: {puna: 2.6, golden: 1.4, rose: 0.5, ember: 0.4, silver: 0.4, jade: 0.2},
  sky: {noon: 0.8, grey: 0.15, mist: 0, rain: 0.4, storm: 0.6, night: 1.4},
  ground: {
    sand: rgb(0.78, 0.76, 0.72), rock: rgb(0.47, 0.35, 0.26), rock2: rgb(0.56, 0.42, 0.3), salt: 1,
    grassA: rgb(0.45, 0.32, 0.18), grassB: rgb(0.38, 0.23, 0.135), tufts: rgb(0.72, 0.56, 0.24)
  },
  far: [6, 9],
  banks: {sand: [0.45, 1.5]}, cover: 0.3,
  woodAt: 0.56,
  boulders: 50,
  wind: 0.9,
  trees: ['quenoa', 'pasacana'],
  treeN: [1, 2],
  shrubs: ['yareta', 'tola', 'leatola', 'anaguaya', 'chuquiraga'],
  shrubN: [3, 4],
  /* more tufts to a step where its grass is thick (sow in flora.js) */
  full: 1,
  /* groups of its own shrubs by the way of the eye, and heaps of stones (bareland.js) */
  near: {
    plain: [
      {key: 'tola', groups: [26, 34], n: [5, 11], wide: 15, room: 1.9, from: 8, to: 42},
      {key: 'leatola', groups: [12, 17], n: [3, 7], wide: 13, room: 1.9, from: 8, to: 38},
      {key: 'yareta', groups: [10, 12], n: [3, 7], wide: 11, room: 2.2, from: 8, to: 36}
    ],
    hills: [
      {key: 'yareta', groups: [26, 34], n: [3, 7], wide: 11, room: 2.2, from: 8, to: 36},
      {key: 'tola', groups: [17, 22], n: [5, 11], wide: 15, room: 1.9, from: 8, to: 42}
    ],
    lakes: [
      {key: 'tola', groups: [22, 29], n: [5, 11], wide: 15, room: 1.9, from: 8, to: 42},
      {key: 'yareta', groups: [12, 17], n: [3, 7], wide: 11, room: 2.2, from: 8, to: 36}
    ]
  },
  blocks: {plain: 25, hills: 61, lakes: 32},
  low: [
    'ichu', 'pajabrava', 'distichia', 'oxychloe', 'werneria', 'andeangentian', 'pycnophyllum', 'puskayo', 'nototriche', 'calandrinia'
  ],
  flowerN: [5, 7],
  fauna: ['vicuna', 'jamesflamingo', 'andeanflamingo', 'chileanflamingo', 'punarhea', 'andeangoose', 'andeancondor', 'culpeo',
    'viscacha', 'andeangull',
    'andeannightjar'],
  faunaN: [6, 8],
  smallLife: [
    'punaibis', 'andeanavocet', 'andeanlapwing', 'bairds', 'punatinamou', 'giantcoot', 'punateal', 'crestedduck', 'wilsonsphalarope',
    'blacksiskin',
    'andeanswallow', 'variablehawk'
  ],
  smallN: [4, 6]
};
export const LORE = `
Queñoa: It grows higher than any other tree on Earth, up to some 5,000 metres on the volcano Sajama. Its red bark peels off in thin sheets, layer on layer, and keeps the frost out.
Cardón grande: It grows about a centimetre a year at first, so the tall ones have stood for centuries. Its wood is full of holes, and church doors and roofs were made of it.
Yareta: It is a relative of the carrot, and hard enough to stand on. It grows a centimetre or so in a year, and the great cushions are many hundreds of years old.
Tola: Its small leaves are sticky with resin, and burn even when they are green. For the people of the puna it was firewood where no tree grows.
Broom tola: It stands where the sand lies deep, and holds it with its roots. Rheas and tinamous hide their nests under it.
Añagua: It is thorns before it is leaves, and so the grazers leave it alone. After the rain it is covered in yellow flowers like a pea's.
Chuquiraga: Its leaves are needles, and its orange heads are dry as paper. Hummingbirds of the high Andes come to it for nectar.
Ichu: Its tufts are the gold of the high plain. People thatch their houses with it, and still plait it into rope for hanging bridges.
Paja brava: Its leaves are so stiff and sharp that only the young ones are eaten. The old tufts stand in rings with a bare middle.
Distichia: It is a rush that grows as a cushion, and millions of its shoots pressed together make the bog. What dies below turns to peat, which holds the water through the dry season.
Oxychloe: Its leaf ends in a point that pricks through a sock. In a salt bog it takes the place of the softer cushions.
Bog werneria: Its white heads sit in the wet cushions without a stalk. So they are out of the wind, and close to the warmth of the ground.
Andean gentian: It opens in the sun, and shuts within a minute when a cloud comes over. It is one of the smallest gentians.
Pycnophyllum: It looks like moss and is a relative of the carnation. On a clear day its cushion is many degrees warmer than the air.
Puskayo: It is a cactus that grows as a cushion, under a coat of long golden spines. Its fruit is eaten by foxes and people.
Nototriche: It is a mallow that has given up its stem, for the wind. Its leaves lie on the gravel like a rosette of grey felt.
Cushion purslane: It lies flat between the stones, and after the rain it flowers all at once. By the next month there is nothing of it to be seen.
Vicuña: Its wool is among the finest of any animal, and under the Incas only the ruler might wear it. It was nearly gone by 1965, and has come back to hundreds of thousands.
Culpeo: It is no fox, though it looks like one: its nearest kin are the other wild dogs of South America. On the high plain it lives on viscachas and mice.
Southern viscacha: It is a cousin of the chinchilla, and sits on its rock in the first sun with its eyes nearly shut. One whistle, and all of them are gone between the stones.
James's flamingo: It was thought to be extinct until 1957, when a colony was found at Laguna Colorada. It filters algae too small to be seen with the naked eye.
Andean flamingo: It is the only flamingo with yellow legs, and one of the rarest. In winter many go down to the lakes of the lowlands.
Chilean flamingo: Its knees are red on legs of grey, and they are in fact its heels. It eats small shrimps and flies, and so can share a lake with those that eat algae.
Puna rhea: The male sits on the eggs of several females, and leads the chicks alone. It can run at some 60 kilometres an hour, with its wings spread to turn.
Andean goose: It hardly swims, and never goes below some 3,000 metres except in hard winters. A pair stays together for life, and drives all others off its bog.
Puna ibis: It walks through the wet cushions and feels for worms with its bill. In the sun its dark feathers shine green and purple.
Andean avocet: It is the only avocet that lives in the high mountains. It sweeps its upturned bill through salt water, and shuts it on what it touches.
Andean lapwing: It flies up screaming when anyone comes near, and warns everything on the plain. The Aymara call it after its cry, leke leke.
Baird's sandpiper: It nests in the high Arctic, and flies to the lakes of the Andes for the southern summer. A good part of the way it does without a stop.
Puna tinamou: It would rather run than fly, and answers its neighbours in a chorus of whistles. Its eggs are green, and shine like china.
Giant coot: Its nest is an island of water plants, up to three metres long, that it adds to for years. Grown birds are so heavy that they can hardly fly.
Puna teal: Its bill is as blue as the sky over it. It stays on its high lakes the whole year, where the nights freeze hard.
Crested duck: It keeps its piece of the lake all year, and lets no other duck on it. The crest is a few long feathers that hang down its neck.
Wilson's phalarope: It spins on the water like a top, and picks up what the whirl brings to the surface. It comes from the prairies of North America, to the same salt lakes every year.
Andean gull: It is the only gull of the high Andes, and follows the plough there as others do by the sea. In winter it loses its dark hood.
Black siskin: It lives among the rocks up to where the plants end. In flight its black turns to yellow, for the wings and tail are barred with it.
Andean swallow: It nests in holes in banks and cliffs, higher up than any other swallow of the Americas. On cold mornings it waits for the sun to wake the flies.
Andean condor: One that was followed flew for five hours, some 170 kilometres, without a single beat of its wings. It is among the heaviest birds that can fly.
Variable hawk: Hardly two of them look the same: it may be white below, grey, or red on the back. It hangs in the wind over a slope and watches for mice.
Band-winged nightjar: It sits on bare ground and warm roads at dusk, and flies up after moths. The male has a white band in each wing.
`;
export const PLACE = {
  name: 'The Altiplano', at: [-21.5, -67.5], good: [244, 277, 140, 242],
  story: 'After Tibet it is the widest high plain on Earth, some 3,800 metres up. Its rivers never reach the sea, and end in lakes that dry to salt. | Red lakes have their colour from algae, and the flamingos theirs from eating them. When the rains stand on the salt flat of Uyuni, it is the largest mirror in the world.'
};
