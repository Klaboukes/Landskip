// THE CYPRESS SWAMPS AND THE SAWGRASS of the south-east of North America, from Louisiana to the Everglades: a region of its
// own (REGION), in two parts (PARTS). In the swamp the eye goes low along a lane of black, still water through a hall of
// bald cypress, whose trunks flare out into folded feet at the waterline with their knees standing round them, hung with
// grey moss (plants/swamp.js); in autumn the whole of it is rust red over black. In the glades a sea of sawgrass lies open
// to the horizon under tall clouds, with tree islands of cabbage palm and live oak on it, and round domes of pond cypress
// where the ground sinks. The land is hardly a hand higher than its water (sodden: world/swamp.js).
import {rgb, tree, shrub, evergreen, deciduous, flower, grass, flock, soarer, wader, swimmer, crawler} from './kinds.js';

const SPRING = ['spring'],
  WARM = ['spring', 'summer'],
  LATE = ['summer', 'autumn'],
  WHITE = rgb(0.95, 0.95, 0.94),
  BLACK = rgb(0.045, 0.045, 0.05);
const RUST = [rgb(0.4, 0.145, 0.055), rgb(0.45, 0.185, 0.065), rgb(0.34, 0.115, 0.05), rgb(0.44, 0.235, 0.085)];

/* buttress: how a cypress is built (plants/swamp.js): stem, how thick its trunk is, foot, how much wider it stands in the
   water, knees, how many, slender, a pond cypress. moss: how much Spanish moss hangs in a tree. wet: it stands only on
   ground that is under water for much of the year: from where to where it thins out above that */
export const FLORA = {
  baldcypress: tree('Bald cypress', 'Taxodium distichum', 'buttress', 15, 27, 0.42, {
    spring: [rgb(0.24, 0.38, 0.1), rgb(0.2, 0.34, 0.09)], summer: [rgb(0.115, 0.22, 0.07), rgb(0.14, 0.25, 0.08)], autumn: RUST, winter: 0
  }, rgb(0.27, 0.235, 0.2), {
    trunk2: rgb(0.45, 0.42, 0.37), stem: 0.046, foot: 2.9, knees: 13, moss: 0.85, e: [-0.75, 999], wet: [0.25, 0.8], cover: 1.15
  }),
  pondcypress: tree('Pond cypress', 'Taxodium ascendens', 'buttress', 6, 17, 0.3, {
    spring: rgb(0.27, 0.4, 0.13), summer: [rgb(0.17, 0.27, 0.1), rgb(0.2, 0.3, 0.12)], autumn: [rgb(0.43, 0.21, 0.075), rgb(0.38, 0.16, 0.06)], winter: 0
  }, rgb(0.36, 0.33, 0.3), {
    trunk2: rgb(0.6, 0.57, 0.52), stem: 0.034, foot: 2, knees: 4, moss: 0.25, slender: 1, domes: 1, e: [-0.75, 999], wet: [0.1, 0.45], cover: 1.4
  }),
  watertupelo: tree('Water tupelo', 'Nyssa aquatica', 'round', 13, 22, 0.34, deciduous(rgb(0.085, 0.19, 0.05), [rgb(0.48, 0.27, 0.06), rgb(0.5, 0.15, 0.05)]),
    rgb(0.27, 0.25, 0.22), {e: [-0.75, 999], wet: [0.25, 0.8], moss: 0.5, swollen: 1, cover: 0.55}
  ),
  redmaple: tree('Red maple', 'Acer rubrum', 'round', 8, 15, 0.42, deciduous(rgb(0.1, 0.22, 0.06), [rgb(0.58, 0.06, 0.035), rgb(0.62, 0.17, 0.045)]),
    rgb(0.33, 0.31, 0.29), {bloom: {winter: rgb(0.6, 0.1, 0.07)}, e: [0.25, 999], cover: 0.3}
  ),
  southernliveoak: tree('Southern live oak', 'Quercus virginiana', 'round', 8, 14, 0.95, evergreen([rgb(0.06, 0.125, 0.04), rgb(0.075, 0.145, 0.045)]),
    rgb(0.2, 0.175, 0.15), {moss: 1.5, e: [0.55, 999], cover: 0.8}
  ),
  cabbagepalm: tree('Cabbage palm', 'Sabal palmetto', 'palm', 7, 15, 0.22, evergreen(rgb(0.13, 0.23, 0.08)), rgb(0.33, 0.3, 0.26), {
    e: [0.3, 999], stray: 0.6, cover: 1.1
  }),
  slashpine: tree('Slash pine', 'Pinus elliottii', 'pine', 13, 22, 0.28, evergreen(rgb(0.075, 0.15, 0.055)), rgb(0.3, 0.18, 0.12), {
    trunk2: rgb(0.5, 0.29, 0.18), solo: 1.6, e: [0.75, 999]
  }),
  sweetbay: tree('Sweetbay magnolia', 'Magnolia virginiana', 'round', 6, 12, 0.36, evergreen(rgb(0.1, 0.2, 0.08)), rgb(0.36, 0.35, 0.32), {
    silver: 1, bloom: {spring: rgb(0.95, 0.93, 0.84)}, e: [0.2, 999], cover: 0.5
  }),
  /* the shrubs */
  sawpalmetto: shrub('Saw palmetto', 'Serenoa repens', 0.9, 1.9, 1.1, evergreen([rgb(0.15, 0.25, 0.1), rgb(0.21, 0.3, 0.17)]), {
    solo: 4, e: [0.6, 999]
  }),
  dwarfpalmetto: shrub('Dwarf palmetto', 'Sabal minor', 0.8, 1.7, 1.1, evergreen(rgb(0.11, 0.24, 0.07)), {solo: 3, e: [0.1, 999]}),
  buttonbush: shrub('Buttonbush', 'Cephalanthus occidentalis', 1.4, 3, 0.95, deciduous(rgb(0.1, 0.23, 0.05), rgb(0.6, 0.42, 0.1)), {
    bloom: {summer: rgb(0.93, 0.91, 0.84)}, solo: 2, e: [-0.45, 999], wet: [0.05, 0.4]
  }),
  waxmyrtle: shrub('Wax myrtle', 'Morella cerifera', 1.6, 3.8, 0.85, evergreen(rgb(0.15, 0.23, 0.09)), {solo: 2, e: [0.35, 999]}),
  sweetspire: shrub('Virginia sweetspire', 'Itea virginica', 0.9, 1.8, 1, deciduous(rgb(0.13, 0.26, 0.07), rgb(0.62, 0.07, 0.06)), {
    bloom: {spring: rgb(0.95, 0.94, 0.9)}, solo: 2.2, e: [0, 999]
  }),
  carolinawillow: shrub('Coastal plain willow', 'Salix caroliniana', 2, 4.5, 0.8, deciduous(rgb(0.16, 0.29, 0.09), rgb(0.62, 0.5, 0.12)), {
    solo: 1.4, e: [-0.45, 999], wet: [0.1, 0.45]
  }),
  pondapple: shrub('Pond apple', 'Annona glabra', 2.4, 5, 0.85, evergreen(rgb(0.1, 0.23, 0.06)), {solo: 0.9, e: [-0.5, 999], wet: [0.05, 0.35]})
};
export const LOW = {
  /* the glades: sawgrass, higher than a man where the peat is deep, and muhly, a pink haze over the ground in autumn */
  sawgrass: grass('Sawgrass', 'Cladium jamaicense', 1, 1.9, {
    dense: 4,
    col: {all: rgb(0.32, 0.37, 0.14), spring: rgb(0.27, 0.38, 0.12), winter: rgb(0.42, 0.37, 0.18)}
  }),
  muhly: grass('Gulf muhly', 'Muhlenbergia capillaris', 0.5, 0.95, {sparse: 0.85, col: {all: rgb(0.28, 0.34, 0.14), autumn: rgb(0.46, 0.33, 0.26)}}),
  maidencane: grass('Maidencane', 'Panicum hemitomon', 0.6, 1.2, {sparse: 0.75, col: {all: rgb(0.2, 0.36, 0.1), autumn: rgb(0.48, 0.38, 0.16)}}),
  pickerelweed: flower('Pickerelweed', 'Pontederia cordata', 0.6, 1.1, rgb(0.36, 0.3, 0.86), ['spring', 'summer', 'autumn'], 'shore', {spike: 1}),
  arrowhead: flower('Bulltongue arrowhead', 'Sagittaria lancifolia', 0.6, 1.2, rgb(0.97, 0.97, 0.95), WARM, 'shore', {spike: 1}),
  swamplily: flower('Southern swamp lily', 'Crinum americanum', 0.5, 0.9, rgb(0.97, 0.96, 0.95), LATE, 'shore'),
  prairieiris: flower('Prairie iris', 'Iris savannarum', 0.7, 1.2, rgb(0.42, 0.3, 0.85), SPRING, 'shore'),
  cardinalflower: flower('Cardinal flower', 'Lobelia cardinalis', 0.6, 1.2, rgb(0.9, 0.05, 0.05), LATE, 'shore', {spike: 1}),
  swamphibiscus: flower('Scarlet rosemallow', 'Hibiscus coccineus', 1.2, 2.2, rgb(0.92, 0.06, 0.06), ['summer'], 'shore'),
  tickseed: flower("Leavenworth's tickseed", 'Coreopsis leavenworthii', 0.4, 0.9, rgb(0.98, 0.79, 0.06), WARM, 'field'),
  whitetop: flower('Starrush whitetop', 'Rhynchospora colorata', 0.3, 0.6, rgb(0.96, 0.97, 0.92), WARM, 'field'),
  burmarigold: flower('Bur marigold', 'Bidens laevis', 0.5, 1, rgb(0.98, 0.8, 0.08), ['autumn', 'winter'], 'shore'),
  lizardtail: flower("Lizard's tail", 'Saururus cernuus', 0.5, 0.95, rgb(0.93, 0.93, 0.86), WARM, 'shore', {spike: 1}),
  fragrantwaterlily: {
    name: 'Fragrant water lily', latin: 'Nymphaea odorata', kind: 'lily', h: [0.08, 0.16], where: 'water', col: rgb(0.97, 0.96, 0.95)
  }
};
/* gator: how it lies and floats and is painted is in animals/gators.js. perch: it sits on a stump so high above the water,
   dries: with its wings held open (waders.js) */
export const FAUNA = {
  alligator: crawler('American alligator', 'Alligator mississippiensis', 2.9, [1, 3], rgb(0.062, 0.062, 0.05), {
    col2: rgb(0.165, 0.158, 0.125), belly: rgb(0.6, 0.55, 0.4), mouth: rgb(0.72, 0.5, 0.42), eye: rgb(0.62, 0.52, 0.2), gator: 1, hab: 'pool', groups: [2, 4]
  }),
  anhinga: wader('Anhinga', 'Anhinga anhinga', 0.78, [1, 1], rgb(0.035, 0.038, 0.04), {
    spangle: rgb(0.66, 0.68, 0.68), prim: rgb(0.03, 0.03, 0.035), legc: rgb(0.5, 0.42, 0.24), bill: rgb(0.82, 0.62, 0.2), perch: 0.75, dries: 1,
    nograze: 1, groups: [2, 4]
  }),
  littleblue: wader('Little blue heron', 'Egretta caerulea', 0.6, [1, 3], rgb(0.17, 0.22, 0.34), {
    neckc: rgb(0.25, 0.15, 0.24), legc: rgb(0.2, 0.24, 0.2), bill: rgb(0.36, 0.42, 0.55), groups: [1, 2]
  }),
  limpkin: wader('Limpkin', 'Aramus guarauna', 0.66, [1, 2], rgb(0.24, 0.17, 0.11), {
    legc: rgb(0.24, 0.24, 0.2), bill: rgb(0.55, 0.42, 0.24), streak: rgb(0.88, 0.85, 0.78), fleck: rgb(0.85, 0.82, 0.75), groups: [1, 2]
  }),
  purplegallinule: wader('Purple gallinule', 'Porphyrio martinica', 0.33, [1, 3], rgb(0.1, 0.3, 0.16), {
    col2: rgb(0.17, 0.13, 0.62), legc: rgb(0.9, 0.72, 0.12), two: 'belly neck', bill: rgb(0.88, 0.1, 0.06), tip: rgb(0.95, 0.8, 0.1),
    crown: rgb(0.6, 0.78, 0.95), treads: 1, when: WARM, groups: [1, 2]
  }),
  woodduck: swimmer('Wood duck', 'Aix sponsa', 0.45, [2, 6], rgb(0.62, 0.52, 0.32), {
    col2: rgb(0.3, 0.12, 0.1), head: rgb(0.03, 0.16, 0.1), crown: rgb(0.03, 0.16, 0.1), cheek: rgb(0.95, 0.95, 0.94), breast: rgb(0.32, 0.1, 0.08),
    back: rgb(0.06, 0.07, 0.08), stern: rgb(0.05, 0.05, 0.06), spec: rgb(0.1, 0.25, 0.6), bill: rgb(0.82, 0.16, 0.1), feet: rgb(0.75, 0.6, 0.2),
    femp: {
      col: rgb(0.36, 0.32, 0.27), col2: rgb(0.4, 0.36, 0.3), head: rgb(0.34, 0.33, 0.32), crown: rgb(0.28, 0.27, 0.27), cheek: rgb(0.9, 0.9, 0.88),
      breast: rgb(0.36, 0.3, 0.24), back: rgb(0.26, 0.23, 0.2), stern: rgb(0.28, 0.25, 0.22), bill: rgb(0.3, 0.3, 0.32)
    }
  }),
  barredowl: flock('Barred owl', 'Strix varia', 1.1, [1, 1], rgb(0.36, 0.3, 0.24), {
    under: rgb(0.72, 0.66, 0.57), flight: rgb(0.32, 0.27, 0.22), flightu: rgb(0.62, 0.56, 0.48), head: rgb(0.55, 0.5, 0.43), quarters: 1, alt: [4, 7],
    rad: [26, 44]
  }),
  swallowtailedkite: soarer('Swallow-tailed kite', 'Elanoides forficatus', 1.3, rgb(0.05, 0.055, 0.07), {
    under: WHITE, head: WHITE, flight: BLACK, flightu: rgb(0.1, 0.1, 0.115), fore: rgb(0.06, 0.065, 0.08), tailc: BLACK, n: [1, 4], when: WARM
  }),
  redshouldered: soarer('Red-shouldered hawk', 'Buteo lineatus', 1.05, rgb(0.27, 0.17, 0.11), {
    under: rgb(0.62, 0.32, 0.18), flightu: rgb(0.7, 0.66, 0.6), tailc: rgb(0.12, 0.1, 0.09), n: [1, 2]
  }),
  treeswallow: flock('Tree swallow', 'Tachycineta bicolor', 0.32, [24, 60], rgb(0.05, 0.14, 0.24), {
    under: WHITE, flightu: rgb(0.3, 0.3, 0.32), glide: 0.5, swirl: 1, alt: [5, 18], when: ['autumn', 'winter']
  })
};
/* THE REGION, as those of BIOMES in nature.js. What the two parts differ in is said there (own) */
export const REGION = {
  title: 'The cypress swamps',
  where: 'the south-east of North America',
  weight: 1.4,
  seasons: {autumn: 3, winter: 1.6, spring: 1.8, summer: 1.6},
  season: {
    autumn: {
      name: 'late autumn', sky: {mist: 2, storm: 0.3, rain: 0.4},
      ground: {grassA: rgb(0.4, 0.36, 0.13), grassB: rgb(0.47, 0.34, 0.16)}, looks: {golden: 2, ember: 1.6, rose: 1.4}
    },
    winter: {name: 'dry winter', sky: {mist: 1.8, storm: 0.1}, ground: {grassA: rgb(0.42, 0.37, 0.17), grassB: rgb(0.5, 0.42, 0.22)}},
    spring: {name: 'spring', sky: {mist: 1.2}, ground: {grassA: rgb(0.26, 0.38, 0.1), grassB: rgb(0.36, 0.4, 0.13)}},
    summer: {name: 'the wet summer', sky: {storm: 2.2, rain: 2, grey: 1.2, noon: 0.8}, looks: {jade: 1.4, azure: 1.4}}
  },
  layouts: {wetland: 2.6, lakes: 0.8, river: 1.4, plain: 2.6},
  titles: {wetland: 'Cypress swamp', lakes: 'Lake of the cypresses', river: 'Blackwater river', plain: 'The sawgrass glades'},
  /* its water is brown as tea with what the leaves give it: over black mud it hides its bed at once, and mirrors */
  still: 2,
  dark: 22,
  banks: {sand: [-0.5, -0.1], grass: [-0.05, 0.2]},
  hill: [0.4, 1.2],
  looks: {golden: 1.6, rose: 1.4, ember: 0.9, silver: 1, jade: 0.9, azure: 0.8},
  sky: {mist: 1.4, noon: 0.7, grey: 0.8},
  ground: {
    sand: rgb(0.17, 0.135, 0.1), rock: rgb(0.3, 0.26, 0.21), rock2: rgb(0.38, 0.34, 0.28), grassA: rgb(0.2, 0.3, 0.085),
    grassB: rgb(0.29, 0.34, 0.12), water: rgb(0.016, 0.014, 0.009), bed: rgb(0.09, 0.07, 0.05)
  },
  far: [0, 1],
  cover: 1.05,
  woodAt: 0.36,
  boulders: 0,
  wind: 0.55,
  trees: [
    'baldcypress', 'pondcypress', 'watertupelo', 'redmaple', 'southernliveoak', 'cabbagepalm', 'slashpine', 'royalpalm', 'sweetbay', 'gumbolimbo'
  ],
  treeN: [4, 5],
  shrubs: ['sawpalmetto', 'dwarfpalmetto', 'buttonbush', 'waxmyrtle', 'sweetspire', 'carolinawillow', 'pondapple', 'cocoplum'],
  shrubN: [3, 4],
  low: [
    'sawgrass', 'muhly', 'maidencane', 'bulrush', 'taboa', 'pickerelweed', 'arrowhead', 'swamplily', 'prairieiris', 'cardinalflower', 'swamphibiscus',
    'tickseed', 'whitetop', 'burmarigold', 'lizardtail', 'thalia', 'fragrantwaterlily'
  ],
  flowerN: [5, 7],
  float: {waterlettuce: 0.5},
  star: 'alligator',
  fauna: [
    'alligator', 'anhinga', 'egret', 'greatblue', 'roseate', 'woodstork', 'littleblue', 'limpkin', 'sandhill', 'whitetail', 'woodduck', 'teal',
    'swallowtailedkite', 'redshouldered', 'snailkite', 'osprey', 'baldeagle', 'turkeyvulture', 'barredowl'
  ],
  faunaN: [8, 11],
  smallLife: ['whiteibis', 'snowyegret', 'tricolored', 'yellowcrowned', 'nightheron', 'redwing', 'americancoot', 'blackneckedstilt', 'purplegallinule', 'treeswallow', 'nighthawk', 'freetail'],
  smallN: [5, 7]
};
export const PARTS = [
  {
    key: 'swamp', where: 'the bayous of Louisiana and the swamps of Georgia', weight: 1, layouts: ['wetland', 'lakes', 'river'], inland: 1,
    own: {
      sodden: {lie: -0.34, uneven: 0.16, hump: 1.15, at: [0.56, 0.7], fill: 1.7},
      creeks: {half: 6.5, more: 3.5, deep: 1.5, mud: 3, bank: 11, rise: -0.26, over: 2.6, swell: 1.4, clear: 0.5},
      aisle: 10,
      always: ['baldcypress']
    },
    not: ['pondcypress', 'slashpine', 'royalpalm', 'gumbolimbo', 'sawpalmetto', 'pondapple', 'cocoplum', 'taboa', 'sawgrass', 'muhly', 'prairieiris',
      'tickseed', 'whitetop', 'thalia', 'snailkite']
  },
  {
    key: 'glades', where: 'the Everglades and Big Cypress', weight: 1, layouts: ['plain'], inland: 1,
    own: {
      sodden: {lie: 0.17, uneven: 0.3, island: [0.75, 0.5]},
      always: ['pondcypress', 'cabbagepalm'], cover: 1.1, woodAt: 0.52, wind: 0.8,
      ground: {
        sand: rgb(0.2, 0.165, 0.115), rock: rgb(0.5, 0.48, 0.42), rock2: rgb(0.6, 0.58, 0.5), grassA: rgb(0.27, 0.31, 0.105),
        grassB: rgb(0.36, 0.35, 0.145), water: rgb(0.03, 0.03, 0.018), bed: rgb(0.13, 0.11, 0.07)
      },
      looks: {azure: 1.8, golden: 1.4, rose: 1, silver: 0.8, jade: 0.9, ember: 0.6}, sky: {noon: 0.9, mist: 0.6, grey: 0.5, storm: 1.3, rain: 1.3}
    },
    not: ['baldcypress', 'watertupelo', 'sweetspire', 'dwarfpalmetto', 'cardinalflower', 'lizardtail', 'swamphibiscus', 'bulrush', 'waterlettuce']
  }
];
export const LORE = `
`;
export const PLACE = {
  name: 'The cypress swamps', at: [29.5, -89], good: [],
  story: ' | '
};
