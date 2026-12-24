// THE GALÁPAGOS: young volcanoes in the sea on the equator. Bare lava runs down to the water (lava.js), with coves of
// coral sand and clear shallows between its tongues; on it stand cacti that have become trees, and on the dry land palo
// santo, bare and silver most of the year. Higher up, in the mist, are woods of tree daisies and meadows with tortoises.
import {rgb, tree, shrub, evergreen, flower, cushion, grass, quad, flock, soarer, wader, crawler} from './kinds.js';

export const FLORA = {
  treeopuntia: tree(
    'Giant prickly pear', 'Opuntia echios', 'padtree', 3.5, 7.5, 0.8, evergreen(rgb(0.21, 0.32, 0.12)), rgb(0.42, 0.17, 0.08),
    {solo: 5, rock: 0.55, bloom: {wet: rgb(0.98, 0.8, 0.14)}}
  ),
  candelabracactus: tree(
    'Candelabra cactus', 'Jasminocereus thouarsii', 'cactus', 3, 6, 0.07, evergreen(rgb(0.2, 0.25, 0.12)), rgb(0.2, 0.25, 0.12),
    {solo: 1, rock: 0.35}
  ),
  palosanto: tree(
    'Palo santo', 'Bursera graveolens', 'round', 4, 8.5, 0.95, {dry: 0, wet: rgb(0.24, 0.36, 0.09)}, rgb(0.46, 0.43, 0.4), {cover: 1.2, rock: 0.06}
  ),
  treescalesia: tree(
    'Tree scalesia', 'Scalesia pedunculata', 'round', 6, 11, 0.62, evergreen(rgb(0.1, 0.23, 0.06)), rgb(0.36, 0.31, 0.25), {cover: 1.5}
  ),
  lavacactus: shrub('Lava cactus', 'Brachycereus nesioticus', 0.3, 0.62, 1.7, evergreen(rgb(0.52, 0.46, 0.15)), {solo: 9, rock: 1, rockOnly: 1})
};
export const LOW = {
  galapagospurslane: cushion(
    'Galápagos carpetweed', 'Sesuvium edmonstonei', 0.08, 0.2, {dry: rgb(0.55, 0.07, 0.05), wet: rgb(0.24, 0.31, 0.1)}, null, 'field', {tint: 0.78, rare: 0.035}
  )
};
export const FAUNA = {};
export const REGION = {
  lean: 0.6, apart: 1,
  title: 'The Galápagos',
  where: 'the Galápagos Islands, Ecuador',
  weight: 0.6,
  seasons: {dry: 2.4, wet: 1.6},
  season: {
    dry: {name: 'garúa season', looks: {silver: 3, jade: 1.6, azure: 0.4}, sky: {mist: 2.4, grey: 1.6, noon: 0.4}},
    wet: {
      name: 'warm season', sky: {noon: 1.6, mist: 0.4, rain: 1.4},
      ground: {grassA: rgb(0.3, 0.36, 0.12), grassB: rgb(0.42, 0.36, 0.17)}
    }
  },
  layouts: {coast: 1.5, bay: 1.6, island: 1.2, archipelago: 1.2, hills: 0.8},
  titles: {coast: 'Lava coast', bay: 'Lava bay', island: 'Volcanic island', archipelago: 'Lava islets', hills: 'Misty highlands'},
  /* lava.js: how much of the land is bare lava, by shape; which sand lies in the coves, and how often; blocks along the water
     and on the flows; how shallow the water over the sand is */
  lava: {
    share: {coast: 0.5, bay: 0.5, island: 0.5, archipelago: 0.62, hills: 0.05},
    sands: [[5, rgb(0.86, 0.78, 0.64)], [1.4, rgb(0.55, 0.25, 0.15)]],
    blocks: [360, 110], shallow: 0.42, less: {coast: 0.32, bay: 0.12, island: 0.32, archipelago: 0.1}
  },
  lagoon: {coast: 0.6, bay: 0.45, island: 0.35},
  cones: {shields: [1, 2], cones: [3, 5]},
  hill: [8, 15],
  looks: {azure: 1.6, golden: 1.4, rose: 1, silver: 0.8, ember: 0.7},
  sky: {snow: 0},
  ground: {
    sand: rgb(0.86, 0.78, 0.64), rock: rgb(0.13, 0.09, 0.075), rock2: rgb(0.27, 0.16, 0.11),
    lava: rgb(0.05, 0.05, 0.058), lava2: rgb(0.155, 0.082, 0.055), bed: rgb(0.1, 0.16, 0.2),
    grassA: rgb(0.5, 0.4, 0.24), grassB: rgb(0.42, 0.27, 0.17)
  },
  grounds: {hills: {grassA: rgb(0.2, 0.33, 0.09), grassB: rgb(0.28, 0.35, 0.12)}},
  dark: 0.5,
  far: [1, 2],
  cover: 0.5,
  woodAt: 0.5,
  wind: 0.8,
  stands: {coast: 0.1, bay: 0.1, island: 0.1, archipelago: 0.1, hills: 0.9},
  belts: {treeopuntia: [0, 0.2], candelabracactus: [0, 0.2], palosanto: [0, 0.2], lavacactus: [0, 0.2], treescalesia: [0.8, 1], galapagospurslane: [0, 0.2]},
  trees: ['treeopuntia', 'palosanto', 'candelabracactus', 'treescalesia'],
  treeN: [3, 4],
  shrubs: ['lavacactus'],
  shrubN: [3, 5],
  low: ['galapagospurslane'],
  flowerN: [5, 7],
  fauna: ['bluefooted', 'greatfrigate', 'pelican', 'noddy'],
  faunaN: [4, 6],
  smallLife: ['turnstone'],
  smallN: [3, 5]
};
export const LORE = `
`;
export const PLACE = {
  name: 'Galápagos', at: [-0.6, -90.6],
  story: 'x | y',
  good: []
};
