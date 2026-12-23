// THE DRY WEST OF MADAGASCAR, about Morondava, and the spiny forest further south: a region of its own (REGION), in two
// parts (PARTS, taken up by parts.js). In the west Grandidier's baobabs stand like pillars over red earth and pale
// grass, each far from the next, and are doubled in ponds where blue water lilies lie; silver fan palms stand between.
// In the south the woods are of octopus trees and other furred wands, that grow nowhere else. No animal with hoofs ever
// lived here: what walks the ground is a troop of lemurs (lemurs.js). Two seasons: the dry, gold and red, with the
// baobabs bare, and the wet, green, with great clouds. nature.js takes its kinds up into the catalogue. Where each kind
// was looked up: docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, cushion, flower, grass, quad, wader, swimmer, flock, soarer
} from './kinds.js';

/* pillar: a baobab that is a column (trees.js), as wide as that share of its height; bottle: one that is a flask.
   lateLeaf: the leaf that a few of them still carry in the dry season */
export const FLORA = {
  grandidier: tree("Grandidier's baobab", 'Adansonia grandidieri', 'baobab', 19, 27, 0.4,
    {dry: 0, wet: [rgb(0.15, 0.25, 0.07), rgb(0.18, 0.28, 0.08)]}, rgb(0.43, 0.32, 0.29),
    {trunk2: rgb(0.7, 0.52, 0.45), pillar: 0.118, lateLeaf: rgb(0.33, 0.31, 0.11), solo: 1.25, e: [0.5, 40]}
  ),
  fony: tree('Fony baobab', 'Adansonia rubrostipa', 'baobab', 6, 12, 0.5,
    {dry: 0, wet: [rgb(0.16, 0.27, 0.07), rgb(0.2, 0.3, 0.08)]}, rgb(0.38, 0.17, 0.12),
    {trunk2: rgb(0.66, 0.34, 0.24), bottle: 0.27, lateLeaf: rgb(0.36, 0.32, 0.1), solo: 1.1, e: [1.6, 60]}
  ),
  octopustree: tree('Octopus tree', 'Didierea madagascariensis', 'wands', 3.5, 6, 0.34,
    {dry: rgb(0.27, 0.29, 0.17), wet: rgb(0.2, 0.3, 0.11)}, rgb(0.2, 0.175, 0.145), {arms: 'octopus', solo: 3.4, e: [1.4, 60]}
  ),
  fantsilotse: tree('Madagascar ocotillo', 'Alluaudia procera', 'wands', 7, 13, 0.2,
    {dry: rgb(0.25, 0.26, 0.16), wet: rgb(0.17, 0.29, 0.09)}, rgb(0.3, 0.275, 0.24), {arms: 'furred', solo: 2.6, e: [1.4, 60]}
  ),
  pachypodium: tree('Geay\'s pachypodium', 'Pachypodium geayi', 'palm', 3, 6.5, 0.15,
    {dry: 0, wet: rgb(0.2, 0.3, 0.17)}, rgb(0.43, 0.4, 0.36), {solo: 1.2, e: [1.4, 60]}
  ),
  bismarck: tree('Bismarck palm', 'Bismarckia nobilis', 'palm', 8, 15, 0.26,
    evergreen([rgb(0.36, 0.45, 0.46), rgb(0.33, 0.43, 0.41)]), rgb(0.24, 0.215, 0.19), {silver: 1, solo: 1.6}
  ),
  ilala: tree('Ilala palm', 'Hyphaene coriacea', 'palm', 3.5, 7, 0.34,
    evergreen([rgb(0.23, 0.31, 0.17), rgb(0.26, 0.33, 0.2)]), rgb(0.25, 0.21, 0.17), {solo: 1.1}
  ),
  tamarind: tree('Tamarind', 'Tamarindus indica', 'round', 10, 17, 0.72,
    evergreen([rgb(0.085, 0.165, 0.045), rgb(0.11, 0.19, 0.055)]), rgb(0.17, 0.14, 0.12), {e: [0.9, 4.5], solo: 0.9}
  ),
  colvillea: tree("Colville's glory", 'Colvillea racemosa', 'round', 8, 14, 0.62,
    {dry: 0, wet: rgb(0.14, 0.25, 0.07)}, rgb(0.33, 0.27, 0.23), {bloom: {wet: rgb(0.95, 0.4, 0.05)}, solo: 0.5}
  ),
  whitemangrove: tree('White mangrove', 'Avicennia marina', 'round', 4, 8, 0.75,
    evergreen([rgb(0.17, 0.25, 0.13), rgb(0.2, 0.27, 0.16)]), rgb(0.36, 0.33, 0.28), {e: [-0.6, 0.7], silver: 1}
  ),
  mangroveapple: tree('White-flowered apple mangrove', 'Sonneratia alba', 'round', 5, 9, 0.8,
    evergreen([rgb(0.13, 0.25, 0.08), rgb(0.16, 0.27, 0.1)]), rgb(0.27, 0.24, 0.2), {e: [-0.6, 0.5]}
  ),
  /* the shrubs */
  elephantsfoot: shrub("Elephant's foot", 'Pachypodium rosulatum', 0.6, 1.5, 1,
    {dry: rgb(0.3, 0.33, 0.17), wet: rgb(0.17, 0.29, 0.1)}, {bloom: {dry: rgb(0.98, 0.8, 0.08)}, trunk: rgb(0.46, 0.43, 0.38), e: [2, 60]}
  ),
  silverthicket: shrub('Silver thicket', 'Euphorbia stenoclada', 1.4, 3.6, 0.85,
    evergreen([rgb(0.34, 0.38, 0.3), rgb(0.3, 0.35, 0.26)]), {trunk: rgb(0.27, 0.24, 0.2), e: [1, 60]}
  ),
  crownofthorns: shrub('Crown of thorns', 'Euphorbia milii', 0.5, 1.2, 1.2,
    evergreen(rgb(0.15, 0.23, 0.08)), {bloom: {all: rgb(0.85, 0.08, 0.07)}, solo: 1.4, e: [1.4, 60]}
  ),
  uncarina: shrub('Succulent sesame', 'Uncarina grandidieri', 1.8, 3.6, 0.85,
    {dry: 0, wet: rgb(0.18, 0.28, 0.09)}, {bloom: {wet: rgb(0.98, 0.77, 0.06)}, trunk: rgb(0.32, 0.27, 0.22), e: [1.4, 60]}
  ),
  feltbush: shrub('Felt bush', 'Kalanchoe beharensis', 1.2, 2.8, 0.8,
    evergreen([rgb(0.4, 0.4, 0.32), rgb(0.37, 0.35, 0.26)]), {trunk: rgb(0.3, 0.25, 0.2), silver: 1, solo: 1.5, e: [1.4, 60]}
  ),
  mustardtree: shrub('Narrow-leaved mustard tree', 'Salvadora angustifolia', 1.8, 4, 1.05,
    evergreen([rgb(0.23, 0.29, 0.17), rgb(0.26, 0.31, 0.2)]), {solo: 1.6}
  )
};
export const LOW = {
  tanglehead: grass('Tanglehead', 'Heteropogon contortus', 0.4, 0.95),
  threeawn: grass('Reddish three-awn', 'Aristida rufescens', 0.3, 0.7),
  mauritiusreed: {
    name: 'Mauritius reed', latin: 'Phragmites mauritianus', kind: 'reed', h: [1.7, 3], where: 'shore',
    col: {all: rgb(0.24, 0.36, 0.12), dry: rgb(0.42, 0.4, 0.17)}
  },
  /* a water lily: its leaves lie on still water (kind 'lily', herbs.js) */
  bluewaterlily: {
    name: 'Blue water lily', latin: 'Nymphaea nouchali', kind: 'lily', h: [0.1, 0.24], where: 'water', col: rgb(0.42, 0.44, 0.95)
  },
  periwinkle: flower('Madagascar periwinkle', 'Catharanthus roseus', 0.25, 0.55, rgb(0.93, 0.36, 0.58), null, 'meadow'),
  rattlepod: flower('Rattlepod', 'Crotalaria retusa', 0.4, 0.95, rgb(0.97, 0.78, 0.06), null, 'meadow', {spike: 1}),
  chandelierplant: flower('Chandelier plant', 'Kalanchoe delagoensis', 0.4, 1, rgb(0.9, 0.3, 0.16), ['dry'], 'meadow', {e: [1.4, 60]}),
  treealoe: flower('Malagasy tree aloe', 'Aloe divaricata', 0.9, 1.8, rgb(0.88, 0.17, 0.08), ['dry'], 'meadow', {spike: 1}),
  malagasybindweed: cushion('Dwarf morning glory', 'Evolvulus alsinoides', 0.12, 0.24, rgb(0.25, 0.42, 0.95), ['wet'], 'field', {tint: 0.14})
};
export const FAUNA = {
  /* a hunter of lemurs, long and low, with a tail as long as itself */
  fossa: quad('Fossa', 'Cryptoprocta ferox', 0.37, [1, 1], 'wood', rgb(0.4, 0.2, 0.09), rgb(0.62, 0.43, 0.25), {
    len: 1.95, deep: 0.5, leg: 0.5, neck: 0.34, na: 0.3, head: 0.36, nograze: 1, hunt: 1, groups: [1, 1], legc: rgb(0.36, 0.18, 0.09)
  }),
  giantcoua: wader('Giant coua', 'Coua gigas', 0.42, [1, 3], rgb(0.3, 0.29, 0.22), {
    col2: rgb(0.42, 0.24, 0.13), legc: rgb(0.12, 0.11, 0.11), hab: 'meadow', two: 'belly', bill: rgb(0.08, 0.08, 0.08),
    cheek: rgb(0.16, 0.3, 0.8), groups: [1, 2]
  }),
  humblotheron: wader("Humblot's heron", 'Ardea humbloti', 1, [1, 2], rgb(0.25, 0.27, 0.32), {
    col2: rgb(0.25, 0.27, 0.32), legc: rgb(0.45, 0.4, 0.34), crown: rgb(0.05, 0.05, 0.06), bill: rgb(0.7, 0.62, 0.36), groups: [1, 2]
  }),
  dimorphicegret: wader('Dimorphic egret', 'Egretta dimorpha', 0.6, [2, 6], rgb(0.95, 0.95, 0.94), {
    col2: rgb(0.95, 0.95, 0.94), legc: rgb(0.08, 0.08, 0.08), bill: rgb(0.09, 0.09, 0.1), groups: [1, 3]
  }),
  blackheron: wader('Black heron', 'Egretta ardesiaca', 0.55, [2, 7], rgb(0.055, 0.06, 0.08), {
    col2: rgb(0.06, 0.065, 0.09), legc: rgb(0.09, 0.085, 0.08), bill: rgb(0.05, 0.05, 0.055), groups: [1, 2]
  }),
  malagasypondheron: wader('Malagasy pond heron', 'Ardeola idae', 0.46, [1, 2], rgb(0.94, 0.94, 0.93), {
    col2: rgb(0.95, 0.95, 0.94), legc: rgb(0.75, 0.42, 0.4), bill: rgb(0.25, 0.5, 0.78), groups: [1, 2]
  }),
  crabplover: wader('Crab-plover', 'Dromas ardeola', 0.4, [6, 18], rgb(0.95, 0.95, 0.94), {
    col2: rgb(0.95, 0.95, 0.94), legc: rgb(0.45, 0.53, 0.6), hab: 'shore', two: 'back', back: rgb(0.06, 0.06, 0.07),
    prim: rgb(0.06, 0.06, 0.07), bill: rgb(0.05, 0.05, 0.05), groups: [1, 2]
  }),
  whitefacedduck: swimmer('White-faced whistling duck', 'Dendrocygna viduata', 0.45, [6, 18], rgb(0.33, 0.25, 0.17), {
    col2: rgb(0.93, 0.92, 0.9), breast: rgb(0.34, 0.13, 0.06), back: rgb(0.2, 0.15, 0.1), prim: rgb(0.05, 0.045, 0.045),
    bill: rgb(0.09, 0.09, 0.1), feet: rgb(0.25, 0.28, 0.32), groups: [1, 2]
  }),
  /* the birds of the air */
  sicklebill: flock('Sickle-billed vanga', 'Falculea palliata', 0.55, [6, 14], rgb(0.05, 0.05, 0.06), {
    under: rgb(0.94, 0.94, 0.93), head: rgb(0.95, 0.95, 0.94), bill: rgb(0.45, 0.5, 0.6), groups: [1, 1], glide: 0.15, alt: [7, 18]
  }),
  lovebird: flock('Grey-headed lovebird', 'Agapornis canus', 0.25, [12, 30], rgb(0.24, 0.52, 0.1), {
    under: rgb(0.42, 0.66, 0.16), head: rgb(0.68, 0.72, 0.7), flight: rgb(0.12, 0.26, 0.08), glide: 0.1, swirl: 1, alt: [3, 9]
  }),
  vasaparrot: flock('Greater vasa parrot', 'Coracopsis vasa', 0.95, [3, 9], rgb(0.09, 0.085, 0.085), {
    under: rgb(0.11, 0.1, 0.1), bill: rgb(0.75, 0.66, 0.58), groups: [1, 1], glide: 0.2, alt: [10, 24]
  }),
  olivebeeeater: flock('Olive bee-eater', 'Merops superciliosus', 0.42, [6, 16], rgb(0.2, 0.46, 0.2), {
    under: rgb(0.34, 0.56, 0.26), flight: rgb(0.2, 0.42, 0.18), flightu: rgb(0.62, 0.4, 0.2), head: rgb(0.34, 0.24, 0.1),
    tailc: rgb(0.16, 0.4, 0.24), glide: 0.6, alt: [5, 15]
  }),
  cresteddrongo: flock('Crested drongo', 'Dicrurus forficatus', 0.4, [1, 3], rgb(0.03, 0.033, 0.045), {
    under: rgb(0.035, 0.04, 0.05), glide: 0.3, alt: [4, 10]
  }),
  fody: flock('Red fody', 'Foudia madagascariensis', 0.2, [10, 26], rgb(0.72, 0.07, 0.04), {
    under: rgb(0.82, 0.1, 0.05), flight: rgb(0.2, 0.15, 0.09), tailc: rgb(0.2, 0.15, 0.09), bill: rgb(0.06, 0.05, 0.05), glide: 0.1,
    swirl: 1, alt: [2, 6]
  }),
  malagasyhoopoe: flock('Madagascar hoopoe', 'Upupa marginata', 0.46, [1, 3], rgb(0.72, 0.42, 0.24), {
    under: rgb(0.76, 0.48, 0.3), flight: rgb(0.05, 0.045, 0.045), flightu: rgb(0.4, 0.38, 0.36), tailc: rgb(0.05, 0.045, 0.045), glide: 0.1,
    alt: [3, 8]
  }),
  piedcrow: flock('Pied crow', 'Corvus albus', 0.98, [2, 7], rgb(0.035, 0.035, 0.04), {
    under: rgb(0.88, 0.88, 0.87), flight: rgb(0.035, 0.035, 0.04), flightu: rgb(0.05, 0.05, 0.055), head: rgb(0.035, 0.035, 0.04), groups: [1, 1],
    glide: 0.3, alt: [9, 22]
  }),
  malagasyflyingfox: flock('Madagascan flying fox', 'Pteropus rufus', 1.15, [6, 20], rgb(0.4, 0.2, 0.08), {
    flight: rgb(0.06, 0.05, 0.045), head: rgb(0.55, 0.36, 0.14), alt: [14, 32]
  }),
  mascarenemartin: flock('Mascarene martin', 'Phedina borbonica', 0.33, [8, 22], rgb(0.18, 0.15, 0.13), {
    under: rgb(0.62, 0.58, 0.54), glide: 0.5, swirl: 1, alt: [3, 14]
  }),
  malagasyfisheagle: soarer('Madagascar fish eagle', 'Haliaeetus vociferoides', 1.8, rgb(0.22, 0.12, 0.07), {
    head: rgb(0.62, 0.52, 0.42), tailc: rgb(0.93, 0.92, 0.9), n: [1, 2], needs: 'water'
  }),
  harrierhawk: soarer('Madagascar harrier-hawk', 'Polyboroides radiatus', 1.25, rgb(0.55, 0.57, 0.6), {
    flight: rgb(0.08, 0.08, 0.09), n: [1, 2]
  }),
  yellowbilledkite: soarer('Yellow-billed kite', 'Milvus aegyptius', 1.45, rgb(0.24, 0.16, 0.1), {
    flight: rgb(0.1, 0.08, 0.065), bill: rgb(0.95, 0.78, 0.1), n: [2, 4]
  })
};
/* lilies: where the water is so deep (from, to, in metres) and how much of it has them, for a low plant of the water */
export const REGION = {
  title: 'Madagascar',
  where: 'the dry west of the island',
  weight: 2,
  lean: 0.35,
  seasons: {dry: 3, wet: 2.2},
  season: {
    dry: {name: 'the dry', sky: {rain: 0.1, storm: 0.1, grey: 0.4, mist: 0.6, before: 1.6, behind: 1.3}},
    wet: {
      name: 'the rains', sky: {rain: 2, storm: 2.2, grey: 1.2},
      ground: {grassA: rgb(0.26, 0.38, 0.09), grassB: rgb(0.4, 0.36, 0.12)}, looks: {jade: 1.5, azure: 1.4}
    }
  },
  layouts: {plain: 2.4, wetland: 2.4, river: 1.2, hills: 0.8, coast: 0.7},
  titles: {
    plain: 'Among the baobabs', wetland: 'Baobabs over the ponds', river: 'River in the west', hills: 'Low red hills',
    coast: 'Lagoon shore'
  },
  hill: [2, 7],
  looks: {golden: 1.7, ember: 2, rose: 1.6, azure: 1, jade: 0.4, silver: 0.4},
  sky: {noon: 0.8},
  ground: {
    sand: rgb(0.63, 0.4, 0.26), rock: rgb(0.36, 0.17, 0.1), rock2: rgb(0.48, 0.26, 0.16),
    grassA: rgb(0.66, 0.49, 0.23), grassB: rgb(0.55, 0.28, 0.14)
  },
  far: [1, 3],
  cover: 0.45,
  woodAt: 0.54,
  boulders: 0,
  wind: 0.7,
  trees: [
    'grandidier', 'fony', 'bismarck', 'tamarind', 'ilala', 'marula', 'colvillea', 'octopustree', 'fantsilotse', 'pachypodium',
    'whitemangrove', 'mangroveapple', 'looproot'
  ],
  always: ['grandidier'],
  treeN: [4, 5],
  shrubs: ['elephantsfoot', 'silverthicket', 'crownofthorns', 'uncarina', 'feltbush', 'mustardtree'],
  shrubN: [3, 4],
  low: [
    'tanglehead', 'threeawn', 'couchgrass', 'mauritiusreed', 'bluewaterlily', 'periwinkle', 'rattlepod', 'chandelierplant', 'treealoe',
    'malagasybindweed', 'dayflower', 'flamelily', 'devilsthorn', 'morningglory'
  ],
  flowerN: [6, 8],
  fauna: [
    'egret', 'cattleegret', 'dimorphicegret', 'humblotheron', 'blackheron', 'malagasyfisheagle', 'harrierhawk', 'yellowbilledkite',
    'sicklebill', 'vasaparrot', 'whitefacedduck', 'giantcoua', 'fossa', 'piedcrow', 'malagasyflyingfox', 'barnowl', 'crabplover'
  ],
  faunaN: [7, 9],
  smallLife: [
    'olivebeeeater', 'lovebird', 'fody', 'malagasyhoopoe', 'cresteddrongo', 'mascarenemartin', 'guineafowl', 'malagasypondheron',
    'squacco', 'redbilledteal', 'stilt', 'glossyibis', 'whimbrel', 'crestedtern'
  ],
  smallN: [5, 7]
};
/* what lives by the salt water alone */
const OF_THE_SHORE = ['whitemangrove', 'mangroveapple', 'looproot', 'morningglory', 'crabplover', 'whimbrel', 'crestedtern'];
/* where in it (parts.js says what the words mean) */
export const PARTS = [
  {
    key: 'menabe', where: 'round Morondava, in the dry west of the island', weight: 2.4,
    layouts: ['plain', 'wetland', 'river', 'hills'], inland: 1,
    not: [
      'octopustree', 'fantsilotse', 'pachypodium', 'silverthicket', 'feltbush', 'uncarina', 'treealoe', 'chandelierplant',
      ...OF_THE_SHORE
    ]
  },
  {
    key: 'lagoon', where: 'the coast by Morondava', layouts: ['coast'],
    not: ['octopustree', 'fantsilotse', 'pachypodium', 'silverthicket', 'feltbush', 'uncarina', 'treealoe', 'chandelierplant', 'fossa']
  },
  {
    key: 'spinyforest', where: 'the spiny forest of the south-west', layouts: ['plain', 'hills'], inland: 1,
    /* Grandidier's baobab does not come so far south: here the fony stands among the octopus trees */
    own: {always: ['octopustree', 'fony', 'fantsilotse'], lean: 0.6, cover: 0.6, looks: {golden: 2, ember: 1.4, rose: 1, azure: 1.6, jade: 0.3, silver: 0.3}},
    not: [
      ...OF_THE_SHORE, 'grandidier', 'bluewaterlily', 'mauritiusreed', 'bismarck', 'ilala', 'colvillea', 'elephantsfoot', 'malagasyfisheagle', 'sicklebill', 'whitefacedduck'
    ],
    titles: {plain: 'The spiny forest', hills: 'Spiny forest on low hills'}
  }
];
export const LORE = `
`;
export const PLACE = {
  name: 'Madagascar', at: [-20.5, 45], good: [],
  story: 'The island has been alone for some eighty-eight million years, and most of what lives on it lives nowhere else. Six of the eight kinds of baobab are found only here. | The trunk of Grandidier\'s baobab is a store of water, and swells and shrinks with the seasons. In the south-west whole woods are of thorny wands that belong to a family of the island alone.'
};
