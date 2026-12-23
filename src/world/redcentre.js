// THE RED HEART OF AUSTRALIA, about Alice Springs: a region of its own (REGION). Earth of rust red, and on it, each by
// itself with the bare earth between, round cushions of spinifex; ghost gums with chalk white trunks, desert oaks, mulga;
// rivers of sand under red gums, with a pool left here and there; low old ranges on the horizon (ranges.js). Two seasons:
// the dry, red and gold, and after a rain that does not come every year, when the ground is a carpet of everlastings.
// Far from any sea. nature.js takes its kinds up into the catalogue; kangaroos.js moves and paints the kangaroos. Where
// each kind was looked up: docs/RANGES.md.
import {rgb, tree, shrub, evergreen, cushion, flower, grass} from './kinds.js';

const CHALK = rgb(0.86, 0.84, 0.8),
  STRAWGOLD = rgb(0.66, 0.52, 0.24);
export const FLORA = {
  ghostgum: tree('Ghost gum', 'Corymbia aparrerinja', 'round', 7, 13, 0.62,
    evergreen([rgb(0.25, 0.36, 0.09), rgb(0.29, 0.38, 0.12)]), rgb(0.7, 0.69, 0.68), {trunk2: CHALK, solo: 2.6}
  ),
  desertoak: tree('Desert oak', 'Allocasuarina decaisneana', 'pine', 8, 14, 0.4,
    evergreen([rgb(0.1, 0.125, 0.07), rgb(0.125, 0.14, 0.08)]), rgb(0.12, 0.09, 0.075), {trunk2: rgb(0.25, 0.19, 0.15), stray: 1}
  ),
  mulga: tree('Mulga', 'Acacia aneura', 'round', 4, 7, 0.72,
    evergreen([rgb(0.32, 0.33, 0.24), rgb(0.28, 0.3, 0.2)]), rgb(0.21, 0.155, 0.13), {silver: 1, stray: 1}
  ),
  riverredgum: tree('River red gum', 'Eucalyptus camaldulensis', 'round', 12, 20, 0.7,
    evergreen([rgb(0.24, 0.3, 0.14), rgb(0.28, 0.32, 0.17)]), rgb(0.5, 0.44, 0.38),
    {trunk2: rgb(0.78, 0.72, 0.64), e: [0.8, 2.6], bank: 0.2}
  ),
  bloodwood: tree('Desert bloodwood', 'Corymbia opaca', 'round', 6, 10, 0.66,
    evergreen([rgb(0.19, 0.26, 0.1), rgb(0.23, 0.28, 0.12)]), rgb(0.27, 0.19, 0.14), {trunk2: rgb(0.44, 0.33, 0.25), solo: 1}
  ),
  centralironwood: tree('Southern ironwood', 'Acacia estrophiolata', 'round', 6, 11, 0.6,
    evergreen([rgb(0.23, 0.28, 0.12), rgb(0.26, 0.3, 0.15)]), rgb(0.15, 0.115, 0.095), {solo: 0.9}
  ),
  corkwood: tree('Long-leaf corkwood', 'Hakea lorea', 'round', 3.5, 6, 0.62,
    evergreen([rgb(0.23, 0.26, 0.17), rgb(0.2, 0.23, 0.14)]), rgb(0.13, 0.105, 0.09), {solo: 1, silver: 1}
  ),
  /* the shrubs */
  oldspinifex: shrub('Giant grey spinifex', 'Triodia longiceps', 0.8, 1.5, 2.1,
    evergreen([rgb(0.5, 0.45, 0.25), rgb(0.42, 0.42, 0.26)]), {solo: 3.4}
  ),
  silversenna: shrub('Silver senna', 'Senna artemisioides', 1, 2.2, 0.95,
    evergreen([rgb(0.34, 0.37, 0.3), rgb(0.3, 0.34, 0.27)]), {bloom: {wet: rgb(0.95, 0.72, 0.08)}, silver: 1, solo: 2}
  ),
  turkeybush: shrub('Crimson turkey bush', 'Eremophila latrobei', 0.8, 1.8, 0.9,
    evergreen([rgb(0.27, 0.3, 0.21), rgb(0.23, 0.27, 0.17)]), {bloom: {all: rgb(0.66, 0.07, 0.13)}, silver: 1}
  ),
  witchettybush: shrub('Witchetty bush', 'Acacia kempeana', 2, 3.6, 1,
    evergreen([rgb(0.2, 0.25, 0.12), rgb(0.23, 0.27, 0.15)]), {bloom: {wet: rgb(0.95, 0.75, 0.1)}, solo: 1.4}
  ),
  umbrellabush: shrub('Umbrella bush', 'Acacia ligulata', 1.6, 3, 1.1,
    evergreen([rgb(0.17, 0.24, 0.09), rgb(0.2, 0.26, 0.11)]), {bloom: {wet: rgb(0.96, 0.7, 0.06)}}
  )
};
export const LOW = {
  spinifex: grass('Hard spinifex', 'Triodia basedowii', 0.36, 0.72, {
    col: {dry: rgb(0.72, 0.56, 0.27), wet: rgb(0.68, 0.55, 0.25)}, bare: 1, sparse: 0.85
  }),
  softspinifex: grass('Soft spinifex', 'Triodia pungens', 0.4, 0.8, {
    col: {dry: STRAWGOLD, wet: rgb(0.56, 0.52, 0.23)}, bare: 1, sparse: 0.72
  }),
  whitesunray: cushion('Common white sunray', 'Rhodanthe floribunda', 0.12, 0.3, rgb(0.95, 0.94, 0.9), ['wet'], 'field', {tint: 0.16}),
  goldensunray: flower("Charles's golden sunray", 'Rhodanthe charsleyae', 0.18, 0.4, rgb(0.97, 0.78, 0.08), ['wet'], 'field'),
  pinkeverlasting: flower('Pink everlasting', 'Schoenia cassiniana', 0.2, 0.45, rgb(0.9, 0.42, 0.62), ['wet'], 'field'),
  parakeelya: cushion('Broad-leaved parakeelya', 'Calandrinia balonensis', 0.12, 0.3, rgb(0.85, 0.12, 0.55), ['wet'], 'field', {tint: 0.16}),
  desertpea: cushion("Sturt's desert pea", 'Swainsona formosa', 0.12, 0.26, rgb(0.8, 0.03, 0.03), ['wet'], 'meadow', {tint: 0.14, rare: 0.05}),
  poachedegg: flower('Poached egg daisy', 'Polycalymma stuartii', 0.2, 0.45, rgb(0.96, 0.95, 0.92), ['wet'], 'meadow'),
  mullamulla: flower('Pink mulla mulla', 'Ptilotus exaltatus', 0.4, 0.95, rgb(0.72, 0.5, 0.68), ['wet'], 'meadow', {spike: 1}),
  silvertails: cushion('Silver tails', 'Ptilotus obovatus', 0.3, 0.6, rgb(0.78, 0.66, 0.68), null, 'meadow', {rare: 0.09, tint: 0.12}),
  camelbush: flower('Camel bush', 'Trichodesma zeylanicum', 0.4, 0.9, rgb(0.4, 0.52, 0.9), null, 'meadow'),
  bluepincushion: flower('Blue pincushion', 'Brunonia australis', 0.15, 0.35, rgb(0.2, 0.32, 0.85), ['wet'], 'meadow')
};
export const FAUNA = {};
/* apart: its shrubs stand each by itself, as in a desert; pools: a river is a bed of sand with a pool here and there; worn: how
   high the mountains of a valley still are, against others; ranges: the walls of red rock on its horizon (ranges.js; far: how
   many). ground.tufts: the colour of its spinifex, which the earth has in touches further off than that is painted */
export const REGION = {
  title: 'The red centre',
  where: 'the heart of Australia',
  weight: 2,
  lean: 0.55, dry: 1, inland: 1, apart: 1, pools: 1, ranges: 1, worn: 0.5,
  seasons: {dry: 3, wet: 2.4},
  season: {
    dry: {name: 'the dry'},
    wet: {
      name: 'after the rain', sky: {rain: 2, storm: 2.5, grey: 2},
      ground: {grassA: rgb(0.44, 0.15, 0.06), grassB: rgb(0.36, 0.25, 0.08), tufts: rgb(0.42, 0.44, 0.16)}
    }
  },
  layouts: {plain: 2.4, hills: 1.4, river: 2, valley: 0.9},
  titles: {
    plain: 'Spinifex plain', hills: 'Red hills', river: 'River of sand', valley: 'Among the red ranges'
  },
  hill: [5, 13],
  looks: {golden: 1.6, ember: 1.8, rose: 1.2, azure: 1.4, jade: 0.2, silver: 0.3},
  sky: {noon: 1.4, grey: 0.15, mist: 0, rain: 0.25, storm: 0.5, night: 1.3},
  ground: {
    sand: rgb(0.74, 0.5, 0.31), rock: rgb(0.38, 0.115, 0.055), rock2: rgb(0.58, 0.24, 0.11),
    grassA: rgb(0.5, 0.15, 0.055), grassB: rgb(0.6, 0.23, 0.085), tufts: rgb(0.68, 0.52, 0.24)
  },
  far: [3, 5],
  cover: 0.42,
  woodAt: 0.52,
  boulders: 34,
  wind: 0.6,
  trees: ['ghostgum', 'desertoak', 'mulga', 'bloodwood', 'centralironwood', 'corkwood'],
  always: ['ghostgum', 'riverredgum'],
  treeN: [4, 5],
  shrubs: ['oldspinifex', 'silversenna', 'turkeybush', 'witchettybush', 'umbrellabush'],
  shrubN: [3, 4],
  alwaysShrubs: ['oldspinifex'],
  low: [
    'spinifex', 'softspinifex', 'whitesunray', 'goldensunray', 'pinkeverlasting', 'parakeelya', 'desertpea', 'poachedegg',
    'mullamulla', 'silvertails', 'camelbush', 'bluepincushion'
  ],
  flowerN: [6, 8],
  fauna: ['kite'],
  faunaN: [1, 1],
  smallLife: [],
  smallN: [0, 0]
};
export const LORE = '';
export const PLACE = {
  name: 'The red centre', at: [-24, 133], good: [],
  story: 'x | y'
};
