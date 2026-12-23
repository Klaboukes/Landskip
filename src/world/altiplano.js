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
    evergreen([rgb(0.14, 0.19, 0.08), rgb(0.18, 0.22, 0.1)]), rgb(0.33, 0.13, 0.07), {trunk2: rgb(0.55, 0.26, 0.14), solo: 4}
  ),
  pasacana: tree('Cardón grande', 'Leucostele atacamensis', 'cactus', 3.5, 9, 0.09, evergreen(rgb(0.17, 0.21, 0.1)), rgb(0.17, 0.21, 0.1), {
    solo: 6
  }),
  yareta: shrub('Yareta', 'Azorella compacta', 0.4, 1.2, 1.5, evergreen([rgb(0.27, 0.45, 0.07), rgb(0.33, 0.5, 0.09)]), {solo: 1}),
  tola: shrub('Tola', 'Parastrephia quadrangularis', 0.5, 1.2, 1,
    evergreen([rgb(0.13, 0.17, 0.06), rgb(0.17, 0.19, 0.07)]), {bloom: {rains: rgb(0.85, 0.66, 0.16)}, solo: 3}
  ),
  leatola: shrub('Broom tola', 'Baccharis tola', 0.5, 1.1, 1,
    evergreen([rgb(0.19, 0.22, 0.08), rgb(0.23, 0.25, 0.1)]), {bloom: {dry: rgb(0.86, 0.8, 0.62)}, solo: 2}
  ),
  anaguaya: shrub('Añagua', 'Adesmia spinosissima', 0.4, 0.9, 1.1,
    evergreen([rgb(0.24, 0.24, 0.13), rgb(0.28, 0.26, 0.14)]), {bloom: {rains: rgb(0.95, 0.72, 0.08)}, solo: 1.4}
  ),
  chuquiraga: shrub('Chuquiraga', 'Chuquiraga atacamensis', 0.4, 0.9, 1,
    evergreen([rgb(0.2, 0.22, 0.09), rgb(0.24, 0.24, 0.1)]), {bloom: {rains: rgb(0.92, 0.5, 0.08), dry: rgb(0.7, 0.42, 0.14)}, solo: 1}
  )
};
const GOLD = rgb(0.74, 0.58, 0.25),
  RIPE = rgb(0.62, 0.55, 0.22);
export const LOW = {
  ichu: grass('Ichu', 'Jarava ichu', 0.45, 0.9, {col: {dry: GOLD, rains: RIPE}, bare: 1, sparse: 0.95}),
  pajabrava: grass('Paja brava', 'Festuca orthophylla', 0.35, 0.7, {
    col: {dry: rgb(0.7, 0.55, 0.2), rains: rgb(0.62, 0.54, 0.2)}, bare: 1, sparse: 0.85
  }),
  distichia: cushion('Distichia', 'Distichia muscoides', 0.08, 0.2, rgb(0.17, 0.36, 0.06), null, 'shore', {floor: 1}),
  oxychloe: cushion('Oxychloe', 'Oxychloe andina', 0.1, 0.24, rgb(0.9, 0.88, 0.72), null, 'shore'),
  werneria: cushion('Bog werneria', 'Werneria pygmaea', 0.05, 0.12, rgb(0.95, 0.94, 0.9), ['rains'], 'shore'),
  andeangentian: cushion('Andean gentian', 'Gentiana sedifolia', 0.05, 0.1, rgb(0.36, 0.45, 0.92), ['rains'], 'shore'),
  pycnophyllum: cushion('Pycnophyllum', 'Pycnophyllum molle', 0.1, 0.22, rgb(0.42, 0.44, 0.13), null, 'meadow'),
  puskayo: cushion('Puskayo', 'Cumulopuntia boliviana', 0.15, 0.3, rgb(0.95, 0.6, 0.1), null, 'meadow', {
    shift: {dry: {fl: 'none'}}
  }),
  nototriche: cushion('Nototriche', 'Nototriche turritella', 0.05, 0.12, rgb(0.76, 0.62, 0.86), ['rains'], 'meadow'),
  calandrinia: cushion('Cushion purslane', 'Calandrinia compacta', 0.05, 0.12, rgb(0.9, 0.2, 0.55), ['rains'], 'meadow')
};
export const FAUNA = {
};
/* LAGOONS: the lakes, each of a colour. ground.brine: that colour, in the water and on its bed; own: how much of it the
   water shows against the sky (world.js, lagoon). flood: how high the rain stands on the salt flat, still: how much less
   wind it has than elsewhere */
/* the island of the salt flat is dark lava under a grey crust of old lime */
const ISLAND = {grassA: rgb(0.31, 0.23, 0.17), grassB: rgb(0.42, 0.36, 0.29), rock: rgb(0.2, 0.15, 0.125), rock2: rgb(0.45, 0.39, 0.32)};
const INLAND = ['lakes', 'plain', 'hills', 'valley'];
const LAGOONS = {
  red: {title: 'The red lagoon', weight: 3, layouts: INLAND, ground: {brine: rgb(0.44, 0.085, 0.045), water: rgb(0.2, 0.04, 0.025), own: 0.85}},
  wine: {title: 'The wine-red lagoon', weight: 1.2, layouts: INLAND, ground: {brine: rgb(0.3, 0.065, 0.075), water: rgb(0.14, 0.03, 0.04), own: 0.8}},
  green: {title: 'The green lagoon', weight: 1.8, layouts: INLAND, ground: {brine: rgb(0.13, 0.42, 0.36), water: rgb(0.03, 0.17, 0.15), own: 0.8}},
  white: {title: 'The white lagoon', weight: 1.2, layouts: INLAND, ground: {brine: rgb(0.42, 0.55, 0.56), water: rgb(0.08, 0.15, 0.17), own: 0.45}},
  mirror: {title: 'The mirror of salt', season: 'rains', layouts: ['saltflat'], flood: 0.17, still: 0.75, boulders: 150, ground: {...ISLAND, brine: rgb(0.8, 0.8, 0.8), own: -0.92}},
  bog: {
    title: 'Bofedal', layouts: ['wetland'],
    ground: {moor: rgb(0.2, 0.3, 0.07), sand: rgb(0.24, 0.25, 0.09), water: rgb(0.02, 0.045, 0.045), salt: 0}
  },
  crust: {title: 'The plain of salt', season: 'dry', layouts: ['saltflat'], flood: -0.32, crust: 1, boulders: 150, ground: ISLAND}
};
/* volcanoes: the row of cones on its horizon (volcanoes.js; far: how many); lagoons: above; shallow: its lakes are that
   deep at the most; air: how thick the air is; stars: how many more a night has. ground.salt: its shores are salt.
   stands and belts: the cardón keeps to the low islands of the salt flat, the queñoa to slopes */
export const REGION = {
  title: 'The Altiplano',
  where: 'the high plain of the Andes',
  weight: 2,
  lean: 0.6, inland: 1, apart: 1, volcanoes: 1, lagoons: LAGOONS, shallow: 0.9, worn: 0.6, air: 0.7, stars: 1.6,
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
  looks: {puna: 2.6, golden: 1.4, rose: 0.7, ember: 0.9, silver: 0.4, jade: 0.2},
  sky: {noon: 0.8, grey: 0.15, mist: 0, rain: 0.4, storm: 0.6, night: 1.4},
  ground: {
    sand: rgb(0.78, 0.76, 0.72), rock: rgb(0.27, 0.17, 0.12), rock2: rgb(0.42, 0.28, 0.18), salt: 1,
    grassA: rgb(0.45, 0.32, 0.18), grassB: rgb(0.38, 0.23, 0.135), tufts: rgb(0.72, 0.56, 0.24)
  },
  far: [6, 9],
  cover: 0.3,
  woodAt: 0.56,
  boulders: 50,
  wind: 0.9,
  trees: ['quenoa', 'pasacana'],
  treeN: [1, 2],
  shrubs: ['yareta', 'tola', 'leatola', 'anaguaya', 'chuquiraga'],
  shrubN: [3, 4],
  low: [
    'ichu', 'pajabrava', 'distichia', 'oxychloe', 'werneria', 'andeangentian', 'pycnophyllum', 'puskayo', 'nototriche', 'calandrinia'
  ],
  flowerN: [5, 7],
  fauna: ['flamingo'],
  faunaN: [1, 1],
  smallLife: [],
  smallN: [0, 0]
};
export const LORE = `
`;
export const PLACE = {
  name: 'The Altiplano', at: [-21.5, -67.5], good: [],
  story: 'a | b'
};
