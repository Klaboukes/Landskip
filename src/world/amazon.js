// THE GREAT RIVER OF THE CENTRAL AMAZON and the forest it floods: a region of its own (REGION), in two parts (PARTS). The
// Rio Negro is clear and as dark as tea, with white sand under it: at low water beaches come out of it as bright as snow
// between black water and black-green forest. The Solimões is the colour of coffee with milk, and rich: the giant lilies,
// the floating meadows and most of the birds are there. Between low and high water lie ten metres. Then the beaches are
// gone, and the trees stand in the river up to their crowns, for half of the year.
// The land, and how the water stands in it, is in greatriver.js; the far shore in farbanks.js (paint). The seasons have the
// names of the Pantanal's (dry, wet), so that what lives in both is as it is there.
import {rgb, tree, shrub, evergreen, flower, grass, quad, flock, soarer, wader, swimmer, crawler} from './kinds.js';

const DRY = ['dry'],
  WHITE = rgb(0.95, 0.95, 0.94),
  BLACK = rgb(0.045, 0.045, 0.05),
  /* the greens of a canopy: each tree takes one of its own */
  DEEP = rgb(0.04, 0.12, 0.04),
  BOTTLE = rgb(0.045, 0.14, 0.06),
  MOSS = rgb(0.1, 0.18, 0.05),
  FRESH = rgb(0.14, 0.27, 0.06),
  OLIVE = rgb(0.15, 0.185, 0.06);

/* e: how high a tree stands over LOW water, in metres: at high water it stands where it stood. The forest floor lies some
   four metres over it, the first shrubs at one */
export const FLORA = {
  /* the giant: it stands far above the rest */
  kapok: tree('Kapok', 'Ceiba pentandra', 'round', 34, 48, 0.46, evergreen([rgb(0.11, 0.21, 0.06), rgb(0.09, 0.185, 0.06)]),
    rgb(0.5, 0.48, 0.42), {trunk2: rgb(0.66, 0.63, 0.56), emergent: 1, cover: 0.12, stray: 0.6, e: [2.9, 999], room: 42}
  ),
  /* the first at the water's edge, and what the place is known by from far: pale parasols (rainforest.js) */
  cecropia: tree('Cecropia', 'Cecropia latiloba', 'cecropia', 10, 18, 0.46, evergreen([rgb(0.2, 0.32, 0.12), rgb(0.24, 0.35, 0.16),
    rgb(0.17, 0.29, 0.1)]), rgb(0.46, 0.45, 0.4), {trunk2: rgb(0.7, 0.69, 0.63), cover: 0.75, stray: 7, e: [1.7, 3.6]}
  ),
  munguba: tree('Munguba', 'Pseudobombax munguba', 'round', 16, 26, 0.36, {dry: [rgb(0.13, 0.25, 0.07), rgb(0.16, 0.28, 0.08)], wet: 0},
    rgb(0.36, 0.35, 0.29), {trunk2: rgb(0.52, 0.52, 0.43), cover: 0.55, stray: 1, e: [2, 999], bloom: {wet: rgb(0.66, 0.075, 0.045)}}
  ),
  /* the trees of the black water */
  macacarecuia: tree('Macacarecuia', 'Eschweilera tenuifolia', 'round', 10, 19, 0.56, evergreen([rgb(0.075, 0.155, 0.055), DEEP, OLIVE]),
    rgb(0.3, 0.27, 0.23), {trunk2: rgb(0.46, 0.43, 0.38), cover: 1.1, stray: 4, e: [1.6, 4]}
  ),
  arapari: tree('Arapari', 'Macrolobium acaciifolium', 'round', 11, 20, 0.6, evergreen([rgb(0.13, 0.25, 0.06), rgb(0.1, 0.22, 0.055), MOSS]),
    rgb(0.28, 0.25, 0.21), {cover: 1.1, stray: 2, e: [1.9, 999]}
  ),
  aldina: tree('Macucu', 'Aldina latifolia', 'round', 17, 28, 0.42, evergreen([BOTTLE, DEEP, MOSS]), rgb(0.33, 0.29, 0.25), {
    cover: 1.3, e: [2.2, 999]
  }),
  jacareuba: tree('Jacareúba', 'Calophyllum brasiliense', 'round', 17, 28, 0.3, evergreen([DEEP, BOTTLE, DEEP]), rgb(0.27, 0.22, 0.17), {
    cover: 1.2, e: [2.4, 999]
  }),
  rubbertree: tree('Swamp rubber tree', 'Hevea spruceana', 'round', 15, 25, 0.33, {
    dry: [FRESH, MOSS, rgb(0.27, 0.2, 0.06)], wet: [MOSS, FRESH, BOTTLE]
  }, rgb(0.4, 0.37, 0.33), {cover: 1.2, e: [2, 999]}),
  capitari: tree('Capitari', 'Handroanthus barbatus', 'round', 8, 14, 0.44, {dry: 0, wet: MOSS}, rgb(0.24, 0.2, 0.17), {
    bloom: {dry: [rgb(0.72, 0.3, 0.62), rgb(0.64, 0.24, 0.56)]}, cover: 0.12, stray: 0.7, e: [1.8, 3.6]
  }),
  /* the palms */
  acai: tree('Açaí', 'Euterpe precatoria', 'palm', 13, 23, 0.24, evergreen([rgb(0.085, 0.2, 0.05), rgb(0.11, 0.23, 0.06)]),
    rgb(0.46, 0.43, 0.38), {cover: 1, stray: 1.4, e: [2.3, 999]}
  ),
  buriti: tree('Buriti', 'Mauritia flexuosa', 'palm', 15, 26, 0.3, evergreen(rgb(0.13, 0.24, 0.07)), rgb(0.36, 0.33, 0.28), {
    cover: 0.45, stray: 1.2, e: [2.3, 5]
  }),
  jauari: tree('Jauari palm', 'Astrocaryum jauari', 'palm', 8, 15, 0.42, evergreen([rgb(0.1, 0.2, 0.075), rgb(0.13, 0.22, 0.09)]),
    rgb(0.21, 0.18, 0.145), {cover: 0.5, stray: 3.4, e: [1.5, 3.4]}
  ),
  /* the shrubs, that go under for months */
  camucamu: shrub('Camu-camu', 'Myrciaria dubia', 2.2, 5, 0.85, evergreen(rgb(0.1, 0.21, 0.06)), {
    bloom: {dry: rgb(0.94, 0.92, 0.86)}, solo: 1.8, e: [1.8, 3.4]
  }),
  carauacu: shrub('Carauaçu', 'Symmeria paniculata', 2.4, 6, 0.95, evergreen([rgb(0.08, 0.18, 0.055), rgb(0.11, 0.21, 0.06)]), {
    solo: 1.8, e: [1.9, 3.6]
  }),
  aninga: {
    name: 'Aninga', latin: 'Montrichardia arborescens', form: 'greatleaf', small: true, h: [2.4, 4.6], w: 0.6,
    leaf: {all: [rgb(0.13, 0.3, 0.07), rgb(0.16, 0.33, 0.08)]}, trunk: rgb(0.24, 0.22, 0.12), solo: 3.4, e: [0.7, 2.4]
  },
  catclaw: shrub('Giant sensitive plant', 'Mimosa pigra', 1.2, 2.8, 1, evergreen(rgb(0.14, 0.25, 0.08)), {
    bloom: {all: rgb(0.86, 0.5, 0.72)}, solo: 1.4, e: [0.9, 3]
  })
};
export const LOW = {
  /* the grass of the mud, that grows faster than the water rises and then lies on it as a meadow */
  canarana: grass('Canarana', 'Echinochloa polystachya', 0.8, 1.6, {dense: 1, col: {all: rgb(0.19, 0.36, 0.08), dry: rgb(0.25, 0.37, 0.1)}}),
  murigrass: grass('Water paspalum', 'Paspalum repens', 0.3, 0.7, {sparse: 0.75, col: {all: rgb(0.23, 0.4, 0.1)}}),
  amazonrice: grass('Amazonian wild rice', 'Oryza grandiglumis', 0.8, 1.6, {sparse: 0.7, col: {all: rgb(0.2, 0.34, 0.11), dry: rgb(0.36, 0.38, 0.14)}}),
  spiralginger: flower('Spiral ginger', 'Costus scaber', 0.8, 1.7, rgb(0.86, 0.12, 0.06), null, 'wood', {spike: 1}),
  whitespiralginger: flower('White spiral ginger', 'Costus arabicus', 0.8, 1.7, rgb(0.96, 0.92, 0.9), null, 'shore'),
  /* leaves up to three metres wide on stalks that follow the water up */
  victoriaamazonica: {
    name: 'Giant water lily', latin: 'Victoria amazonica', kind: 'float', float: 'plate', h: [0.1, 0.17], wide: 2.3, deep: [0.5, 7],
    col: rgb(0.97, 0.93, 0.92), leaf: rgb(0.2, 0.35, 0.08), where: 'water', rim: rgb(0.44, 0.16, 0.13), second: rgb(0.86, 0.36, 0.52), often: 0.17,
    lies: {beds: [16, 21], r: [9, 22], near: [2, 26], most: 980}
  }
};
/* plume: it sits on a bough over the water as the monkeys do (hoatzin.js), low: how high that is, troops: how many groups of it at the most; snub: a monkey without
   the nose of the proboscis (proboscis.js) */
export const FAUNA = {
  boto: {
    name: 'Pink river dolphin', latin: 'Inia geoffrensis', form: 'dolphin', hab: 'channel', n: [2, 4], size: 2.3,
    col: rgb(0.68, 0.38, 0.42), col2: rgb(0.8, 0.52, 0.54), cape: rgb(0.47, 0.32, 0.37), finc: rgb(0.56, 0.35, 0.36), beakc: rgb(0.76, 0.44, 0.42),
    groups: [2, 3]
  },
  tucuxi: {
    name: 'Tucuxi', latin: 'Sotalia fluviatilis', form: 'dolphin', hab: 'channel', n: [2, 5], size: 1.45,
    col: rgb(0.26, 0.28, 0.31), col2: rgb(0.62, 0.58, 0.58), cape: rgb(0.19, 0.2, 0.23), groups: [1, 2]
  },
  /* a caiman: animals/gators.js. Heavier in the snout than the yacare of the Pantanal, and near black */
  blackcaiman: crawler('Black caiman', 'Melanosuchus niger', 3, [1, 3], rgb(0.036, 0.036, 0.034), {
    col2: rgb(0.2, 0.18, 0.13), belly: rgb(0.7, 0.65, 0.48), mouth: rgb(0.78, 0.55, 0.42), eye: rgb(0.42, 0.34, 0.2), gator: 1, snout: 0.92, bars: 1,
    basks: 0.6, flats: 60, hab: 'pool', groups: [1, 2]
  }),
  redhowler: quad('Juruá red howler', 'Alouatta juara', 0.6, [4, 7], 'bank', rgb(0.42, 0.125, 0.03), rgb(0.55, 0.25, 0.08), {
    len: 0.7, perched: [12, 36], snub: 1, low: [3.2, 4.8], nograze: 1, hood: rgb(0.34, 0.09, 0.025), collar: rgb(0.47, 0.15, 0.035), bellyc: rgb(0.5, 0.21, 0.06),
    legc: rgb(0.3, 0.075, 0.025), tailc: rgb(0.44, 0.15, 0.04), face: rgb(0.06, 0.05, 0.05), groups: [1, 1]
  }),
  hoatzin: quad('Hoatzin', 'Opisthocomus hoazin', 0.5, [3, 6], 'bank', rgb(0.17, 0.115, 0.08), rgb(0.6, 0.45, 0.28), {
    len: 0.7, perched: [12, 34], plume: 1, low: [2.4, 4], troops: 3, nograze: 1, col: rgb(0.17, 0.11, 0.075), neckc: rgb(0.5, 0.36, 0.2),
    bellyc: rgb(0.62, 0.42, 0.24), flight: rgb(0.46, 0.15, 0.05), crest: rgb(0.52, 0.24, 0.08), face: rgb(0.16, 0.4, 0.68), tip: rgb(0.86, 0.76, 0.56),
    groups: [2, 3]
  }),
  scarletmacaw: flock('Scarlet macaw', 'Ara macao', 1.1, [2, 2], rgb(0.8, 0.05, 0.03), {
    under: rgb(0.78, 0.06, 0.035), flight: rgb(0.05, 0.16, 0.62), flightu: rgb(0.62, 0.08, 0.04), fore: rgb(0.93, 0.66, 0.06), tailc: rgb(0.76, 0.04, 0.03),
    bill: rgb(0.85, 0.78, 0.66), alt: [11, 22], groups: [2, 3]
  }),
  blueyellowmacaw: flock('Blue-and-yellow macaw', 'Ara ararauna', 1.1, [2, 4], rgb(0.03, 0.33, 0.72), {
    under: rgb(0.96, 0.62, 0.04), flight: rgb(0.04, 0.2, 0.66), flightu: rgb(0.72, 0.56, 0.1), tailc: rgb(0.03, 0.22, 0.68), bill: rgb(0.06, 0.06, 0.065),
    alt: [12, 24], groups: [2, 3]
  }),
  whitethroatedtoucan: flock('White-throated toucan', 'Ramphastos tucanus', 0.68, [1, 3], rgb(0.035, 0.035, 0.04), {
    head: rgb(0.95, 0.94, 0.9), cap: BLACK, bill: rgb(0.42, 0.1, 0.05), alt: [9, 18], groups: [1, 2]
  }),
  festiveamazon: flock('Festive amazon', 'Amazona festiva', 0.62, [2, 8], rgb(0.1, 0.4, 0.1), {
    under: rgb(0.2, 0.46, 0.13), flight: rgb(0.06, 0.16, 0.34), head: rgb(0.12, 0.42, 0.16), bill: rgb(0.25, 0.22, 0.2), alt: [9, 20], groups: [1, 2]
  }),
  whitewingedparakeet: flock('White-winged parakeet', 'Brotogeris versicolurus', 0.36, [8, 22], rgb(0.17, 0.46, 0.1), {
    under: rgb(0.3, 0.54, 0.16), flight: rgb(0.86, 0.87, 0.7), flightu: rgb(0.62, 0.7, 0.55), tip: rgb(0.06, 0.18, 0.4), bill: rgb(0.72, 0.62, 0.45),
    alt: [9, 20]
  }),
  yellowrumpedcacique: flock('Yellow-rumped cacique', 'Cacicus cela', 0.42, [3, 10], rgb(0.03, 0.03, 0.035), {
    under: rgb(0.03, 0.03, 0.035), tailc: rgb(0.96, 0.78, 0.05), bill: rgb(0.86, 0.85, 0.66), alt: [6, 15], groups: [1, 2]
  }),
  laddertailednightjar: flock('Ladder-tailed nightjar', 'Hydropsalis climacocerca', 0.5, [1, 2], rgb(0.33, 0.29, 0.24), {
    under: rgb(0.62, 0.58, 0.5), flight: rgb(0.14, 0.12, 0.1), tip: rgb(0.1, 0.09, 0.08), band: rgb(0.92, 0.91, 0.88), alt: [2.5, 5]
  }),
  blackcollaredhawk: soarer('Black-collared hawk', 'Busarellus nigricollis', 1.25, rgb(0.5, 0.2, 0.06), {
    under: rgb(0.55, 0.24, 0.08), flight: BLACK, flightu: rgb(0.3, 0.14, 0.07), tip: BLACK, head: rgb(0.88, 0.8, 0.68), tailc: rgb(0.16, 0.08, 0.05), n: [1, 2]
  }),
  hornedscreamer: wader('Horned screamer', 'Anhima cornuta', 0.88, [2, 3], rgb(0.055, 0.058, 0.06), {
    col2: rgb(0.86, 0.86, 0.83), two: 'belly', neckc: rgb(0.1, 0.1, 0.105), plume: rgb(0.8, 0.8, 0.76), bill: rgb(0.2, 0.18, 0.16),
    legc: rgb(0.36, 0.34, 0.31), hab: 'shore', groups: [1, 2]
  }),
  piedlapwing: wader('Pied lapwing', 'Hoploxypterus cayanus', 0.22, [2, 4], rgb(0.5, 0.42, 0.32), {
    col2: WHITE, two: 'belly', neckc: BLACK, crown: rgb(0.62, 0.55, 0.45), face: BLACK, legc: rgb(0.86, 0.22, 0.16), bill: BLACK, hab: 'shore', when: DRY,
    groups: [1, 3]
  }),
  muscovyduck: swimmer('Muscovy duck', 'Cairina moschata', 0.75, [2, 6], rgb(0.035, 0.04, 0.038), {
    col2: rgb(0.05, 0.05, 0.05), crown: rgb(0.03, 0.03, 0.032), breast: rgb(0.035, 0.035, 0.036), back: rgb(0.04, 0.075, 0.055), stern: BLACK,
    spec: WHITE, bill: rgb(0.62, 0.42, 0.4), feet: BLACK
  })
};
/* THE REGION, as those of BIOMES in nature.js. greatriver: how its land is laid, by its shape (greatriver.js): ring: the
   loop of the eye, in metres; open: how far from it the bed begins to come up, and how far off the water ends at the
   least; beach: how wide the sand is, least and most; falls: how steeply its bed goes down, deep: how far; lanes: its
   islands: [across the stream, half as long, half as wide]; bars: how many banks of sand; shore: how far its shore lies; flood, of a season: how far the water stands
   higher than at low water. farbanks: how many rows of far forest stand over the water (farbanks.js); troops: how many
   groups may sit in the trees by the water */
export const REGION = {
  title: 'The Amazon',
  where: 'the great river of central Brazil',
  weight: 1.3,
  inland: 1,
  seasons: {dry: 2, wet: 3},
  season: {
    dry: {name: 'low water', sky: {rain: 0.6, mist: 0.9}, looks: {golden: 1.6, rose: 1.4, ember: 1.2}},
    wet: {
      name: 'high water', sky: {rain: 1.6, storm: 1.5, mist: 1.7, noon: 0.6}, flood: {river: 6, wetland: 7.4, lakes: 3},
      away: ['blackskimmer', 'largebilledtern']
    }
  },
  layouts: {river: 3, wetland: 1.8, lakes: 1.6},
  titles: {river: 'The great river', wetland: 'The drowned forest', lakes: 'Lake of the giant lilies'},
  greatriver: {
    river: {
      ring: 104, open: [4, 26], beach: [9, 40], falls: 0.11, deep: 7, shore: 104, wide: 1, bars: 7,
      lanes: [[-128, 130, 24], [-52, 88, 19], [4, 74, 23], [62, 105, 17]], eye: {ahead: 0.46, over: 3.3, swell: 4, above: [3, 6, 5]}
    },
    wetland: {
      ring: 96, open: [1, 15], beach: [10, 24], falls: 0.14, deep: 5.5, bars: 0,
      eye: {ahead: 0.36, from: -1.6, to: -1.1, over: 2.7, swell: 1.8, above: [5, 6, 5]}
    },
    lakes: {
      ring: 100, open: [8, 25], beach: [9, 20], falls: 0.09, deep: 4.2, shore: 58, isle: 26, bars: 0,
      eye: {ahead: 0.5, from: -1.3, to: -0.3, over: 3, swell: 3.4, above: [5, 6, 5]}
    }
  },
  still: 2,
  dark: 7,
  hill: [0.4, 1.2],
  banks: {sand: [1.7, 2.9], grass: [2, 3.2]},
  canopy: 1,
  breath: {thick: 0.4, high: 7},
  farbanks: 3,
  cumulus: {n: [9, 15], towers: [1.4, 3.4]},
  clouds: 0.05,
  troops: 5,
  looks: {golden: 1.6, rose: 1.5, silver: 1.1, azure: 1.1, ember: 0.9, jade: 0.7},
  sky: {mist: 1.7, storm: 1, rain: 1, grey: 0.6, noon: 0.8},
  ground: {
    sand: rgb(0.93, 0.89, 0.8), rock: rgb(0.34, 0.27, 0.2), rock2: rgb(0.42, 0.34, 0.25), grassA: rgb(0.075, 0.13, 0.045),
    grassB: rgb(0.13, 0.17, 0.06), water: rgb(0.014, 0.0105, 0.0075), bed: rgb(0.3, 0.115, 0.03),
    /* over white sand it is amber, and two metres down black */
    tea: rgb(0.33, 0.13, 0.035),
    brine: rgb(0.045, 0.026, 0.013), own: 0.64, silt: 1
  },
  far: [1, 2],
  cover: 1,
  woodAt: 0.08,
  aisle: 9,
  wind: 0.5,
  always: ['cecropia', 'kapok'],
  trees: ['kapok', 'cecropia', 'munguba', 'macacarecuia', 'arapari', 'aldina', 'jacareuba', 'rubbertree', 'capitari', 'acai', 'buriti', 'jauari'],
  treeN: [5, 6],
  shrubs: ['camucamu', 'carauacu', 'aninga', 'catclaw'],
  shrubN: [2, 3],
  low: ['canarana', 'murigrass', 'amazonrice', 'spiralginger', 'whitespiralginger', 'parrotheliconia', 'primrosewillow', 'indianheliotrope'],
  flowerN: [3, 4],
  float: {victoriaamazonica: 1, aguape: 0.7, waterlettuce: 0.6},
  star: 'boto',
  fauna: [
    'boto', 'redhowler', 'hoatzin', 'scarletmacaw', 'blueyellowmacaw', 'tucuxi', 'egret', 'cocoi', 'whitethroatedtoucan', 'anhinga', 'blackcaiman',
    'capybara', 'hornedscreamer', 'muscovyduck', 'blackskimmer', 'neotropiccormorant', 'blackcollaredhawk', 'osprey', 'yellowheadedvulture', 'bulldogbat'
  ],
  faunaN: [9, 11],
  smallLife: [
    'largebilledtern', 'whitewingedswallow', 'jacana', 'snowyegret', 'festiveamazon', 'whitewingedparakeet', 'yellowrumpedcacique', 'piedlapwing',
    'nightheron', 'laddertailednightjar'
  ],
  smallN: [5, 7]
};
export const PARTS = [
  {
    key: 'blackwater', where: 'the Rio Negro and the islands of Anavilhanas', weight: 1.4, layouts: ['river', 'wetland'], inland: 1,
    own: {always: ['cecropia', 'kapok', 'macacarecuia', 'arapari'], float: {}},
    not: ['munguba', 'aninga', 'catclaw', 'canarana', 'whitespiralginger', 'primrosewillow', 'aguape', 'waterlettuce', 'victoriaamazonica',
      'hornedscreamer', 'capybara']
  },
  {
    key: 'whitewater', where: 'the Solimões and the lakes of Mamirauá', weight: 1, layouts: ['river', 'lakes'], inland: 1,
    own: {
      always: ['cecropia', 'kapok', 'munguba'], alwaysShrubs: ['aninga'], dark: 9,
      ground: {
        sand: rgb(0.78, 0.69, 0.54), rock: rgb(0.34, 0.27, 0.2), rock2: rgb(0.42, 0.34, 0.25), grassA: rgb(0.11, 0.2, 0.05),
        grassB: rgb(0.18, 0.28, 0.07), water: rgb(0.11, 0.075, 0.04), bed: rgb(0.24, 0.17, 0.09), brine: rgb(0.3, 0.195, 0.105), own: 0.84, silt: 1, tea: null
      },
      /* in a lake the silt has sunk: the water is dark there, and still enough to hold the sky */
      grounds: {lakes: {own: 0.25, water: rgb(0.022, 0.022, 0.011), brine: rgb(0.09, 0.075, 0.035)}}
    },
    not: ['macacarecuia', 'aldina', 'carauacu', 'capitari']
  }
];
export const LORE = `
Kapok: Its seeds lie in a white floss that floats, and was once the filling of every life jacket. Bats pollinate its flowers.
Cecropia: Its hollow stem houses fierce ants, and it feeds them. Sloths are fond of its leaves.
Munguba: When the water stands highest it drops its leaves and hangs full of red pods. The floss in them sails over the river with the seeds.
Macacarecuia: It stands deeper in the black water than almost any other tree, under water for most of the year. Some are over five hundred years old.
Arapari: Its leaves fold up at night. For months it may stand with much of its crown under water, and keep its leaves.
Macucu: It leads in the forests that the Rio Negro floods. Its heavy seeds float off with the water.
Jacareúba: Its seeds travel by river and in the mouths of bats. Boats are built of its red wood.
Swamp rubber tree: It is a sister of the rubber tree. Its pods burst with a crack, and the fish wait below for the seeds.
Capitari: It flowers when the water has gone, before its new leaves come. Its winged seeds sail and then swim.
Açaí: Its dark berries are food for half of Amazonia, and for toucans. One stem grows by itself, where its cousin of the coast grows in clumps.
Buriti: Where it stands there is water in the ground. Macaws nest in its dead trunks and eat its scaly red fruit.
Jauari palm: Black spines as long as a finger ring its stem. Its fruit falls into the high water, and fish swallow it whole and sow it.
Camu-camu: Its sour berry has many times as much vitamin C as an orange. People gather it from canoes.
Carauaçu: It holds the edge of the bank where the current pulls, and may be under water for nine months of the year.
Aninga: This giant kin of the arum fringes the river with leaves shaped like arrowheads. Hoatzins live on them.
Giant sensitive plant: Touch it and its leaves fold. In Australia and Asia, where it was brought, it has choked whole wetlands.
Canarana: Its stems grow some ten metres in a season, to keep ahead of the rising river. It is among the plants that grow fastest of all.
Water paspalum: It lets go of the bank and floats, and becomes a meadow on the river. Manatees graze there.
Amazonian wild rice: It ripens as the water rises. People of the river shook it into their canoes thousands of years ago.
Spiral ginger: Its leaves climb the stem like a winding stair. Hummingbirds come to its red cone.
White spiral ginger: Each paper-white flower lasts one day. Ants guard it for the nectar on its buds.
Giant water lily: A leaf may be three metres wide and carry a small child, on ribs armed with spines. The flower opens white, and pink on the second night.
Pink river dolphin: It is born grey and turns pink with age. Its neck can bend, and in the high water it hunts between the trees of the forest.
Tucuxi: It looks like a small bottlenose dolphin, but it lives in the river alone. It leaps, which the pink one hardly ever does.
Black caiman: It is the largest hunter of these waters, up to five metres long. Hunted for its hide until few were left, it has come back in the lakes of Mamirauá.
Juruá red howler: At dawn a whole troop roars, and it carries for kilometres. A bone in the throat, hollow as a cup, makes the sound.
Hoatzin: It digests leaves as a cow does, and smells of it. Its chicks have claws on their wings, and climb back up after a dive into the water.
Scarlet macaw: A pair stays together for life, and flies wing to wing also within a flock. It may live for more than fifty years.
Blue-and-yellow macaw: It nests high in dead palms. The lines of small feathers on its bare face are its own, like a fingerprint.
White-throated toucan: Its yelping call carries far over the river. The great bill is light as a sponge within, and sheds heat.
Festive amazon: It keeps to the flooded forest along the great rivers. The red of its back shows only when it flies.
White-winged parakeet: Only in flight does it show its white wings. It digs its nest in the mounds of termites up in the trees.
Yellow-rumped cacique: It hangs its long nests beside those of wasps, which keep thieves off. It copies frogs and other birds.
Ladder-tailed nightjar: By day it lies on the sand bars and driftwood and trusts that nobody sees it. At dusk it hunts low over the river.
Black-collared hawk: It lives on fish that it snatches from the surface. The soles of its feet are rough with spines to hold them.
Horned screamer: A thin horn of a hand's length grows from its brow. Its cry is heard three kilometres off.
Pied lapwing: It runs on the river beaches, and lays its eggs in bare sand once the water has gone down.
Muscovy duck: The people of South America tamed it long before Columbus. The wild one is black and shy, and sleeps in trees.
`;
export const PLACE = {
  name: 'The Amazon', at: [-2.7, -61.5], good: [2258, 2218, 2209, 2223, 2231],
  story:
    'About a fifth of all the river water on Earth runs to the sea here. Between the lowest and the highest water lie some ten metres, and for half of the year the forest beside it stands flooded. | ' +
    'The Rio Negro is as dark as tea, the Solimões pale with silt. Where they meet, below Manaus, they flow side by side for kilometres before they mix.'
};
