// THE SAHARA: a region of its own (REGION), in two parts (PARTS, taken up by parts.js). In the one, still lakes of salt water lie
// in a sea of pale gold sand, blue, green or rose, with reeds and date palms round them (oasis.js; Ounianga in Chad, Ubari
// in Libya). In the other old sandstone stands up out of a plain of sand in towers and arches, rust in the sun and violet in the shade
// (stacks.js, paint/towers.js; the Ennedi and the Tassili n'Ajjer), with a few acacias; and after the rare rain it is green for some weeks. nature.js
// takes its kinds up into the catalogue. Where each kind was looked up: docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, cushion, flower, grass, quad, wader, flock, soarer
} from './kinds.js';

/* bank: it stands along the water, wherever that runs (world.js) */
export const FLORA = {
  datepalmtrue: tree('Date palm', 'Phoenix dactylifera', 'palm', 8, 17, 0.32, evergreen([rgb(0.15, 0.23, 0.11), rgb(0.17, 0.24, 0.12)]),
    rgb(0.24, 0.17, 0.115), {e: [0.3, 3.4], bank: 0.34, bloom: {summer: rgb(0.62, 0.5, 0.1), autumn: rgb(0.72, 0.27, 0.05)}}
  ),
  thebaicdoum: tree('Doum palm', 'Hyphaene thebaica', 'palm', 6, 11, 0.36, evergreen([rgb(0.19, 0.26, 0.12), rgb(0.22, 0.28, 0.15)]),
    rgb(0.2, 0.165, 0.14), {e: [0.4, 2.8], bank: 0.07}
  ),
  raddiana: tree('Saharan acacia', 'Vachellia tortilis raddiana', 'umbrella', 5, 9.5, 0.95, evergreen([rgb(0.15, 0.2, 0.07), rgb(0.18, 0.22, 0.09)]),
    rgb(0.13, 0.09, 0.07), {solo: 1.6}
  ),
  saharancypress: tree('Saharan cypress', 'Cupressus dupreziana', 'round', 9, 17, 0.52, evergreen(rgb(0.09, 0.145, 0.07)), rgb(0.27, 0.17, 0.12),
    {solo: 0.32}
  ),
  athel: tree('Athel tamarisk', 'Tamarix aphylla', 'round', 5, 10, 0.75, evergreen([rgb(0.2, 0.26, 0.17), rgb(0.23, 0.27, 0.19)]), rgb(0.2, 0.15, 0.12),
    {e: [0.8, 9], solo: 0.7}
  ),
  saharanmyrtle: shrub('Saharan myrtle', 'Myrtus nivellei', 1, 2.4, 0.95, evergreen(rgb(0.09, 0.16, 0.06)), {
    bloom: {summer: rgb(0.96, 0.95, 0.9)}, solo: 0.8
  }),
  zilla: shrub('Zilla', 'Zilla spinosa', 0.5, 1.1, 1.2, evergreen(rgb(0.36, 0.41, 0.25)), {bloom: {spring: rgb(0.72, 0.55, 0.85), autumn: rgb(0.72, 0.55, 0.85)},
    solo: 1.7})
};
export const LOW = {
  drinn: grass('Drinn', 'Stipagrostis pungens', 0.5, 1.2, {sparse: 0.36}),
  turgidum: grass('Desert millet', 'Panicum turgidum', 0.4, 0.9, {sparse: 0.4}),
  halfa: grass('Halfa grass', 'Desmostachya bipinnata', 0.35, 0.9, {where: 'shore'}),
  arabianrush: {name: 'Arabian rush', latin: 'Juncus rigidus', kind: 'reed', h: [0.6, 1.1], where: 'shore',
    col: {all: rgb(0.33, 0.35, 0.15), spring: rgb(0.27, 0.35, 0.12)}},
  schouwia: flower('Schouwia', 'Schouwia purpurea', 0.25, 0.6, rgb(0.78, 0.36, 0.8), ['autumn', 'spring'], 'meadow', {spike: 1}),
  moricandia: flower('Violet cabbage', 'Moricandia arvensis', 0.3, 0.6, rgb(0.6, 0.42, 0.86), ['autumn', 'winter', 'spring'], 'meadow'),
  yellowgroundsel: flower('Desert groundsel', 'Senecio flavus', 0.12, 0.3, rgb(0.97, 0.82, 0.14), ['autumn', 'winter', 'spring'], 'meadow'),
  onionweed: flower('Onion weed', 'Asphodelus tenuifolius', 0.2, 0.45, rgb(0.95, 0.9, 0.9), ['autumn', 'winter', 'spring'], 'meadow', {spike: 1}),
  tribulus: cushion('Desert caltrop', 'Tribulus terrestris', 0.05, 0.14, rgb(0.97, 0.85, 0.2), ['autumn'], 'field'),
  colocynth: cushion('Colocynth', 'Citrullus colocynthis', 0.1, 0.24, rgb(0.72, 0.74, 0.22), null, 'field', {tint: 0.16}),
  cistanche: flower('Desert broomrape', 'Cistanche phelypaea', 0.25, 0.6, rgb(0.98, 0.84, 0.12), ['winter', 'spring'], 'meadow', {spike: 1, rare: 0.05})
};
export const FAUNA = {
  dromedary: quad('Dromedary', 'Camelus dromedarius', 1.95, [3, 8], 'meadow', rgb(0.62, 0.44, 0.27), rgb(0.72, 0.55, 0.37), {groups: [1, 2]})
};
/* LAKES, each of a colour (lagoons, in altiplano.js, says what the words mean). Where the water is fresh enough reeds stand in
   it; in the rose one, four times as salt as the sea, live a small shrimp and what colours it */
const LAKES = {
  blue: {title: 'Lake in the sand', still: 0.6, weight: 2.2, ground: {shoal: rgb(0.22, 0.5, 0.52), brine: rgb(0.05, 0.25, 0.38), water: rgb(0.012, 0.09, 0.17), own: 0.2}},
  green: {title: 'The green lake', still: 0.6, weight: 1.7, ground: {shoal: rgb(0.36, 0.56, 0.34), brine: rgb(0.13, 0.4, 0.26), water: rgb(0.02, 0.15, 0.1), own: 0.24}},
  rose: {title: 'The rose lake', still: 0.6, weight: 1.2, ground: {shoal: rgb(0.8, 0.5, 0.42), brine: rgb(0.6, 0.27, 0.25), water: rgb(0.2, 0.065, 0.07), own: 0.26}}
};
const DRY = {grassA: rgb(0.83, 0.66, 0.43), grassB: rgb(0.76, 0.55, 0.34)};
/* oasis: its dunes stand round lakes (oasis.js); stacks: the shapes of land with towers of rock (stacks.js), and ground.rock3 and varnish the
   other colours of that rock (paint/towers.js); ripples: the wind's ripples on the sand near the eye (paint.js) */
export const REGION = {
  title: 'The Sahara',
  where: 'the Sahara',
  weight: 2,
  lean: 0.65, dry: 1, inland: 1, apart: 1, oasis: 1, pools: 1, stacks: ['plain', 'hills', 'river'], ripples: 1,
  seasons: {winter: 2, spring: 2, summer: 1, autumn: 2},
  season: {
    winter: {name: 'winter'},
    spring: {name: 'spring'},
    summer: {name: 'high summer', sky: {noon: 1.6}},
    autumn: {name: 'the date harvest'}
  },
  sunTop: 58,
  layouts: {dunes: 3, plain: 1.7, hills: 0.7, river: 1},
  titles: {plain: 'Towers in the sand', hills: 'Towers in the sand', river: 'The wadi'},
  hill: [4, 9],
  looks: {golden: 2.2, ember: 0.7, rose: 1.5, azure: 1.6, silver: 0.3},
  sky: {noon: 0.7, mist: 0, grey: 0.12, rain: 0.1, storm: 0.3, night: 1.3},
  ground: {
    sand: rgb(0.84, 0.69, 0.48), rock: rgb(0.46, 0.245, 0.14), rock2: rgb(0.64, 0.45, 0.29), ...DRY,
    rock3: rgb(0.36, 0.19, 0.165), varnish: rgb(0.17, 0.095, 0.085),
    dune: rgb(0.88, 0.69, 0.43), dune2: rgb(0.84, 0.57, 0.31), pan: rgb(0.86, 0.8, 0.7)
  },
  far: [0, 2],
  cover: 0.22,
  woodAt: 0.6,
  boulders: 26,
  outcrops: {plain: 12, hills: 20, river: 9},
  aisle: 9,
  wind: 0.7,
  trees: ['datepalmtrue', 'thebaicdoum', 'raddiana', 'saharancypress', 'athel'],
  treeN: [2, 3],
  shrubs: ['oleander', 'saharanmyrtle', 'zilla', 'sodomapple', 'toothbrush'],
  shrubN: [3, 4],
  low: ['drinn', 'turgidum', 'halfa', 'reed', 'arabianrush', 'schouwia', 'moricandia', 'yellowgroundsel', 'onionweed', 'tribulus', 'colocynth', 'cistanche'],
  flowerN: [4, 6],
  fauna: ['dromedary', 'flamingo'],
  faunaN: [6, 8],
  smallLife: ['stilt'],
  smallN: [4, 6]
};
/* the two lands of rock have their light and their rain alike */
const ROCKS = {
    always: ['raddiana'],
    season: {
      winter: {name: 'winter'},
      spring: {name: 'spring'},
      summer: {name: 'high summer', sky: {noon: 1.6}},
      autumn: {name: 'after the rain', sky: {storm: 2.5, rain: 3}, ground: {grassA: rgb(0.52, 0.52, 0.24), grassB: rgb(0.7, 0.55, 0.32)}}
    }
  },
  OF_THE_LAKES = ['datepalmtrue', 'reed', 'arabianrush', 'halfa', 'cistanche', 'flamingo', 'stilt'],
  OF_THE_TASSILI = ['saharancypress', 'saharanmyrtle', 'oleander', 'moricandia'];
/* where in it (parts.js says what the words mean) */
export const PARTS = [
  {
    key: 'lakes', where: 'the lakes of Ounianga and Ubari', layouts: ['dunes'], inland: 1,
    own: {always: ['datepalmtrue'], lagoons: LAKES, treeN: [1, 2], shrubN: [1, 2]},
    not: [...OF_THE_TASSILI, 'raddiana', 'schouwia', 'yellowgroundsel', 'onionweed', 'tribulus']
  },
  {
    key: 'tassili', where: "the Tassili n'Ajjer, in Algeria", layouts: ['plain', 'hills', 'river'], inland: 1, own: ROCKS,
    not: [...OF_THE_LAKES, 'thebaicdoum']
  },
  {
    key: 'ennedi', where: 'the Ennedi, in Chad', layouts: ['plain', 'hills', 'river'], inland: 1, own: ROCKS,
    not: [...OF_THE_LAKES, ...OF_THE_TASSILI]
  }
];
export const LORE = `
`;
export const PLACE = {
  name: 'The Sahara', at: [21.5, 13], good: [],
  story: 'Some eight thousand years ago this was grassland with lakes, and people painted cattle and giraffes on the rocks. | ' +
    'Hardly any rain falls at Ounianga. Its lakes are fed from below, by water that has lain in the rock since that green time.'
};
