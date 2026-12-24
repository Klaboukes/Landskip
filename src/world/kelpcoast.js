// THE KELP COAST OF CALIFORNIA: a region of its own (REGION), green in spring and golden in summer, with cypress, pine and
// oak, poppies and lupine on its bluffs, and off its beaches a forest of kelp. nature.js takes its kinds up into the
// catalogue and gives GARDENS to the kelp forest that lies wholly under water (kelp).
import {rgb, tree, shrub, evergreen, flower, cushion, grass, quad, flock, soarer, wader, fish} from './kinds.js';

const SPRING = ['spring'],
  BOTH = ['spring', 'summer'];
export const FLORA = {
  /* on its bluffs and hills */
  montereycypress: tree('Monterey cypress', 'Hesperocyparis macrocarpa', 'round', 8, 15, 0.8, evergreen(rgb(0.04, 0.1, 0.04)), rgb(0.36, 0.31, 0.26), {
    needles: 1, cover: 1.4
  }),
  montereypine: tree('Monterey pine', 'Pinus radiata', 'pine', 11, 19, 0.42, evergreen(rgb(0.045, 0.11, 0.04)), rgb(0.17, 0.12, 0.09)),
  torreypine: tree('Torrey pine', 'Pinus torreyana', 'pine', 8, 14, 0.5, evergreen(rgb(0.12, 0.2, 0.1)), rgb(0.3, 0.2, 0.14)),
  bishoppine: tree('Bishop pine', 'Pinus muricata', 'pine', 8, 15, 0.55, evergreen(rgb(0.05, 0.12, 0.045)), rgb(0.2, 0.15, 0.12)),
  islandironwood: tree('Island ironwood', 'Lyonothamnus floribundus', 'round', 7, 13, 0.36, evergreen(rgb(0.07, 0.15, 0.05)), rgb(0.36, 0.2, 0.13), {
    bloom: {summer: rgb(0.95, 0.93, 0.86)}
  }),
  liveoak: tree('Coast live oak', 'Quercus agrifolia', 'round', 7, 13, 0.68, evergreen(rgb(0.06, 0.12, 0.04)), rgb(0.2, 0.17, 0.14)),
  buckeye: tree('California buckeye', 'Aesculus californica', 'round', 4.5, 8, 0.8,
    /* it drops its leaves in the dry of summer, sooner or later: some stand brown while others still flower */
    {spring: [rgb(0.14, 0.27, 0.08), rgb(0.2, 0.28, 0.1)], summer: [rgb(0.16, 0.26, 0.09), rgb(0.22, 0.26, 0.09), rgb(0.27, 0.19, 0.09)]},
    rgb(0.5, 0.48, 0.44), {bloom: {summer: rgb(0.96, 0.9, 0.84)}}
  ),
  ceanothus: shrub('Blueblossom', 'Ceanothus thyrsiflorus', 1.4, 3, 1.1, evergreen(rgb(0.06, 0.16, 0.05)), {bloom: {spring: rgb(0.34, 0.42, 0.92)}}),
  toyon: shrub('Toyon', 'Heteromeles arbutifolia', 1.8, 3.4, 0.9, evergreen(rgb(0.08, 0.17, 0.06)), {bloom: {summer: rgb(0.95, 0.94, 0.88)}}),
  coyotebrush: shrub('Coyote brush', 'Baccharis pilularis', 0.7, 1.6, 1.3, evergreen(rgb(0.16, 0.24, 0.09)), {solo: 4}),
  californiasage: shrub('California sagebrush', 'Artemisia californica', 0.7, 1.4, 1.1, evergreen(rgb(0.28, 0.35, 0.27)), {solo: 3}),
  bushlupine: shrub('Yellow bush lupine', 'Lupinus arboreus', 0.8, 1.7, 1.2, evergreen(rgb(0.18, 0.3, 0.14)), {
    bloom: {spring: rgb(0.98, 0.86, 0.24), summer: rgb(0.98, 0.86, 0.24)}, solo: 3
  }),
  monkeyflower: shrub('Bush monkeyflower', 'Diplacus aurantiacus', 0.5, 1.1, 1, evergreen(rgb(0.14, 0.26, 0.07)), {
    bloom: {spring: rgb(0.98, 0.6, 0.24), summer: rgb(0.98, 0.6, 0.24)}, solo: 2
  }),
  giantcoreopsis: shrub('Giant coreopsis', 'Leptosyne gigantea', 0.9, 2, 0.8, {spring: rgb(0.2, 0.34, 0.08), summer: 0}, {
    bloom: {spring: rgb(0.99, 0.84, 0.05)}, solo: 2
  }),
  /* in the forest: seaweeds of the floor, and what grows between. weed: a seaweed, for the lists of the panel */
  bladderchain: tree('Bladder chain wrack', 'Stephanocystis osmundacea', 'dome', 0.8, 2, 0.6, evergreen([rgb(0.5, 0.36, 0.1), rgb(0.42, 0.33, 0.12)]),
    rgb(0.3, 0.21, 0.08), {weed: 1}
  ),
  pinkrock: tree('Pink coralline crust', 'Crusticorallina muricata', 'dome', 0.6, 1.9, 1.6,
    evergreen([rgb(0.8, 0.27, 0.4), rgb(0.7, 0.26, 0.44), rgb(0.78, 0.36, 0.36)]), rgb(0.4, 0.2, 0.28),
    {weed: 1}
  ),
  sandcastle: tree('Sandcastle worm', 'Phragmatopoma californica', 'dome', 0.5, 1.4, 1.9,
    evergreen([rgb(0.56, 0.44, 0.26), rgb(0.5, 0.38, 0.26)]), rgb(0.32, 0.24, 0.16)
  ),
  turkishtowel: tree('Turkish towel', 'Chondracanthus corymbiferus', 'dome', 0.35, 0.8, 1.1, evergreen([rgb(0.5, 0.09, 0.14), rgb(0.42, 0.1, 0.22), rgb(0.6, 0.2, 0.14)]),
    rgb(0.3, 0.06, 0.08), {weed: 1}
  ),
  walkingkelp: tree('Stalked kelp', 'Pterygophora californica', 'kelp', 1, 2.2, 0.4, evergreen(rgb(0.42, 0.31, 0.1)), rgb(0.26, 0.18, 0.08)),
  splitkelp: tree('Southern stiff kelp', 'Laminaria setchellii', 'kelp', 0.7, 1.4, 0.4, evergreen(rgb(0.34, 0.24, 0.08)), rgb(0.24, 0.16, 0.07)),
  plumose: tree('Giant plumose anemone', 'Metridium farcimen', 'dome', 0.4, 0.95, 0.55, evergreen([rgb(0.96, 0.95, 0.9), rgb(0.95, 0.7, 0.42)]),
    rgb(0.9, 0.84, 0.74)
  ),
  fisheater: shrub('Fish-eating anemone', 'Urticina piscivora', 0.25, 0.5, 1.6, evergreen([rgb(0.86, 0.2, 0.2), rgb(0.93, 0.9, 0.84)]), {
    trunk: rgb(0.6, 0.07, 0.1), solo: 0, cover: 0.3, lush: 1
  })
};
export const LOW = {
  needlegrass: grass('Purple needlegrass', 'Stipa pulchra', 0.5, 0.95),
  californiapoppy: flower('California poppy', 'Eschscholzia californica', 0.22, 0.42, rgb(0.99, 0.5, 0.02), BOTH, 'field'),
  skylupine: flower('Sky lupine', 'Lupinus nanus', 0.2, 0.42, rgb(0.24, 0.3, 0.9), SPRING, 'field', {spike: 1}),
  goldfields: flower('California goldfields', 'Lasthenia californica', 0.12, 0.24, rgb(0.99, 0.84, 0.06), SPRING, 'field'),
  seasidedaisy: flower('Seaside daisy', 'Erigeron glaucus', 0.15, 0.32, rgb(0.72, 0.56, 0.9), null, 'shore'),
  farewell: flower('Ruby chalice clarkia', 'Clarkia rubicunda', 0.3, 0.6, rgb(0.93, 0.48, 0.68), ['summer'], 'meadow'),
  redsandverbena: cushion('Red sand verbena', 'Abronia maritima', 0.12, 0.24, rgb(0.72, 0.12, 0.42), null, 'shore'),
  beachstrawberry: cushion('Beach strawberry', 'Fragaria chiloensis', 0.1, 0.2, rgb(0.95, 0.94, 0.9), BOTH, 'shore'),
  giantstar: flower('Giant spined star', 'Pisaster giganteus', 0.1, 0.18, rgb(0.5, 0.5, 0.62), null, 'meadow')
};
const ink = rgb(0.06, 0.06, 0.07);
export const FAUNA = {
  /* on land and over the water */
  westerngull: flock('Western gull', 'Larus occidentalis', 1.35, [8, 20], rgb(0.3, 0.32, 0.36), {
    under: rgb(0.93, 0.93, 0.92), head: rgb(0.95, 0.95, 0.94), tailc: rgb(0.95, 0.95, 0.94), bill: rgb(0.95, 0.78, 0.16), tip: rgb(0.08, 0.08, 0.09),
    glide: 0.55, groups: [1, 2]
  }),
  islandfox: quad('Island fox', 'Urocyon littoralis', 0.15, [1, 2], 'meadow', rgb(0.36, 0.34, 0.31), rgb(0.5, 0.4, 0.31), {
    len: 1.6, deep: 0.46, leg: 0.5, neck: 0.3, na: 0.35, head: 0.4, brush: 1, nograze: 1, groups: [2, 3]
  }),
  condor: soarer('California condor', 'Gymnogyps californianus', 2.9, rgb(0.05, 0.05, 0.05), {
    head: rgb(0.86, 0.42, 0.26), under: rgb(0.1, 0.1, 0.1), n: [1, 2]
  }),
  blackoyster: wader('Black oystercatcher', 'Haematopus bachmani', 0.44, [2, 6], rgb(0.05, 0.045, 0.045), {
    col2: rgb(0.09, 0.07, 0.06), legc: rgb(0.86, 0.68, 0.6), hab: 'shore', two: 'belly', bill: rgb(0.95, 0.28, 0.08), groups: [1, 2]
  }),
  longbilled: wader('Long-billed curlew', 'Numenius americanus', 0.6, [3, 10], rgb(0.62, 0.48, 0.33), {
    col2: rgb(0.78, 0.6, 0.42), legc: rgb(0.45, 0.48, 0.52), hab: 'shore', two: 'belly', bill: rgb(0.26, 0.18, 0.14), streak: rgb(0.24, 0.16, 0.1),
    shift: {prairie: {hab: 'meadow'}}
  }),
  snowyegret: wader('Snowy egret', 'Egretta thula', 0.6, [2, 6], rgb(0.96, 0.96, 0.95), {
    legc: rgb(0.08, 0.08, 0.08), feet: rgb(0.95, 0.8, 0.15), bill: rgb(0.08, 0.08, 0.08), plume: rgb(0.96, 0.96, 0.95)
  }),
  /* in the forest */
  topsmelt: fish('Topsmelt', 'Atherinops affinis', 0.2, [180, 380], rgb(0.42, 0.56, 0.52), {
    col2: rgb(0.93, 0.96, 0.97), belly: rgb(0.9, 0.93, 0.93), mk: [['s', 0.16, 0.84, 0.16, 0.18]], deep: 0.17, alt: [6, 12], speed: 0.8
  }),
  bluerockfish: fish('Blue rockfish', 'Sebastes mystinus', 0.35, [50, 130], rgb(0.24, 0.32, 0.44), {
    col2: rgb(0.14, 0.18, 0.26), belly: rgb(0.52, 0.6, 0.68), finc: rgb(0.16, 0.2, 0.28), mk: [['m', 10, 0.12, 0.2, 0.8, 0, 0.8, 0.5, 1.7]], deep: 0.38,
    alt: [3, 8], speed: 0.4, hover: 1, rad: [6, 11], groups: [1, 2]
  }),
  /* where the water is cool, in the place of the garibaldi */
  blackrockfish: fish('Black rockfish', 'Sebastes melanops', 0.42, [6, 16], rgb(0.2, 0.22, 0.23), {
    col2: rgb(0.08, 0.09, 0.1), belly: rgb(0.66, 0.67, 0.64), finc: rgb(0.12, 0.13, 0.14), mk: [['s', 0.36, 0.82, 0, 0.1, rgb(0.46, 0.48, 0.47)], ['m', 13, 0.1, 0.16, 0.8, 0.2, 0.9, 0.8, 1.5]], deep: 0.36,
    alt: [2, 6], speed: 0.4, hover: 1, rad: [4, 8], groups: [1, 2]
  }),
  kelprockfish: fish('Kelp rockfish', 'Sebastes atrovirens', 0.34, [1, 3], rgb(0.62, 0.46, 0.28), {
    col2: rgb(0.36, 0.25, 0.14), belly: rgb(0.8, 0.68, 0.5), mk: [['m', 13, 0.15, 0.14, 0.82, -0.4, 0.8, 0.65, -1.8]], deep: 0.38, alt: [2, 7], speed: 0.3, hover: 1,
    rad: [3, 6], groups: [2, 4]
  }),
  treefish: fish('Treefish', 'Sebastes serriceps', 0.32, [1, 1], rgb(0.94, 0.78, 0.22), {
    col2: ink, belly: rgb(0.95, 0.84, 0.4), finc: rgb(0.5, 0.42, 0.14),
    mk: [['b', 0.2, 0.28, 0.03], ['b', 0.35, 0.43, 0.02], ['b', 0.5, 0.58, 0.01], ['b', 0.65, 0.72, 0], ['h', 0.035, rgb(0.95, 0.5, 0.5)]], deep: 0.4,
    alt: [1.2, 2.5], speed: 0.3, hover: 1, rad: [3, 5], groups: [1, 3]
  }),
  copperrockfish: fish('Copper rockfish', 'Sebastes caurinus', 0.4, [1, 2], rgb(0.72, 0.34, 0.16), {
    col2: rgb(0.96, 0.86, 0.72), belly: rgb(0.94, 0.86, 0.76), mk: [['s', 0.42, 0.8, 0.1, 0.12], ['m', 8, 0.17, 0.14, 0.72, 0.05, 0.8, 0.75, -1.5, rgb(0.42, 0.16, 0.08)]],
    deep: 0.4, alt: [1.2, 2.5], speed: 0.3, hover: 1, rad: [3, 6], groups: [1, 3]
  }),
  stripedperch: fish('Striped surfperch', 'Embiotoca lateralis', 0.28, [4, 12], rgb(0.86, 0.46, 0.2), {
    col2: rgb(0.2, 0.56, 0.95), belly: rgb(0.9, 0.62, 0.4), finc: rgb(0.7, 0.36, 0.2),
    mk: [['s', 0.1, 0.8, 0.6, 0.05], ['s', 0.1, 0.82, 0.36, 0.05], ['s', 0.1, 0.82, 0.12, 0.05], ['s', 0.12, 0.8, -0.12, 0.05], ['s', 0.16, 0.76, -0.36, 0.05]],
    deep: 0.44, alt: [1.5, 4], speed: 0.5, hover: 1, rad: [4, 8], groups: [1, 3]
  }),
  pileperch: fish('Pile perch', 'Rhacochilus vacca', 0.33, [6, 18], rgb(0.62, 0.66, 0.68), {
    col2: rgb(0.2, 0.22, 0.24), belly: rgb(0.86, 0.88, 0.88), finc: rgb(0.4, 0.42, 0.44), mk: [['b', 0.46, 0.54, 0]], deep: 0.44, alt: [2, 6], speed: 0.5,
    hover: 1, rad: [5, 9], groups: [1, 2]
  }),
  hornshark: fish('Horn shark', 'Heterodontus francisci', 0.85, [1, 1], rgb(0.56, 0.45, 0.3), {
    col2: ink, belly: rgb(0.78, 0.7, 0.54), mk: [['p', 34, 0.05, 0.06, 0.86, -0.4, 0.9]], deep: 0.17, alt: [0.7, 1.4], speed: 0.3, groups: [1, 2]
  }),
  lingcod: fish('Lingcod', 'Ophiodon elongatus', 0.9, [1, 1], rgb(0.46, 0.42, 0.34), {
    col2: rgb(0.24, 0.2, 0.16), belly: rgb(0.72, 0.7, 0.62), mk: [['p', 20, 0.12, 0.12, 0.82, -0.1, 0.85]], deep: 0.21, alt: [0.8, 1.6], speed: 0.3, hover: 1,
    rad: [4, 7], groups: [1, 2]
  })
};

/* THE SEA: as `reef` of tropical in nature.js, where every name in it is said. The kelp stands from where the water is
   forest.depth[0] deep to forest.depth[1]; its shelf lies deeper than a coral island's, and the eye swims deeper */
export const REEF = {
  less: 0.42,
  land: {island: 0.6, archipelago: 0.16},
  shelf: {out: 9, by: 0.24, uneven: 3.4, drop: 22},
  depth: [2.2, 16],
  slope: {from: 15, foot: 34},
  dive: {deep: 4.6, top: 2.6},
  water: {a: 'green', b: 'emerald', t: 0.45, haze: 1.05},
  clear: 0.5,
  fall: 0.022,
  rock: rgb(0.14, 0.09, 0.08),
  life: [5, 15.5],
  cells: [2.3, 1.05],
  lead: [['pinkrock', 1.8], ['sandcastle', 0.5], ['turkishtowel', 0.9]],
  high: 7,
  deep: {redgorgonian: 1.8, goldengorgonian: 1.5, plumose: 1.4},
  trees: ['seapalm', 'redgorgonian', 'goldengorgonian', 'featherboa', 'bladderchain', 'walkingkelp', 'splitkelp', 'plumose', 'hydrocoral'],
  treeN: [6, 7],
  between: [
    ['redgorgonian', 1.1], ['goldengorgonian', 1], ['hydrocoral', 0.9], ['puffball', 0.4], ['greenanemone', 0.6], ['fisheater', 0.5], ['plumose', 0.8],
    ['turkishtowel', 1.7], ['bladderchain', 1.2], ['splitkelp', 0.9], ['strawberryanemone', 1.3], ['calliarthron', 0.8], ['purpleurchin', 0.5], ['redurchin', 0.3],
    ['batstar', 0.35], ['giantstar', 0.3], ['ochrestar', 0.2]
  ],
  meadow: 'surfgrass',
  forest: {kelps: [['giantkelp', 1], ['bullkelp', 0.35]], depth: [5, 17], every: 5, most: 620},
  fauna: ['sealion', 'harborseal', 'batray', 'leopardshark', 'giantseabass'],
  faunaN: [4, 5],
  shoals: ['senorita', 'opaleye', 'topsmelt', 'sardine', 'halfmoon', 'bluerockfish', 'jackmackerel'],
  shoalN: [4, 6],
  garden: [
    [['blacksmith', 'bluerockfish'], [4, 5]], [['topsmelt'], [1, 1]], [['senorita', 'opaleye', 'halfmoon'], [6, 8]],
    [['garibaldi', 'blackrockfish'], [5, 6]], [['kelprockfish', 'kelpbass', 'sheephead', 'copperrockfish', 'treefish'], [10, 12]],
    [['stripedperch', 'pileperch'], [4, 5]], [['sealion', 'harborseal'], [2, 3]], [['leopardshark', 'giantseabass', 'hornshark', 'batray', 'lingcod'], [3, 4]]
  ]
};
/* the same life in the gardens of the kelp forest under water (as `gardens` of the Great Barrier Reef, reef in nature.js) */
export const GARDENS = {
  /* THE FOREST ITSELF (forest in world.js): its two tall kelps stand in groves beside the way of the eye, not strewn over
     the whole floor. Every such world has the giant kelp: by the dice alone one in nine had no forest */
  forest: {kelps: [['giantkelp', 1], ['bullkelp', 0.3]], every: 4.6, most: 720},
  between: [
    ['redgorgonian', 1.1], ['goldengorgonian', 1], ['hydrocoral', 0.9], ['puffball', 0.4], ['greenanemone', 0.6], ['fisheater', 0.5], ['plumose', 0.8],
    ['turkishtowel', 1.5], ['bladderchain', 1], ['splitkelp', 0.8], ['strawberryanemone', 1.6], ['calliarthron', 0.8],
    ['pinkrock', 2.4], ['sandcastle', 0.5], ['batstar', 0.35], ['redurchin', 0.3]
  ],
  garden: [
    [['blacksmith', 'bluerockfish'], [2, 3]], [['senorita', 'opaleye', 'halfmoon'], [3, 4]], [['garibaldi', 'blackrockfish'], [2, 3]],
    [['kelprockfish', 'kelpbass', 'sheephead', 'copperrockfish', 'treefish'], [5, 6]], [['stripedperch', 'pileperch'], [2, 3]],
    [['harborseal', 'leopardshark', 'hornshark', 'lingcod'], [1, 2]]
  ]
};
/* THE REGION, as those of BIOMES in nature.js. It takes half the worlds of the kelp forest (weight) */
export const REGION = {
  title: 'Kelp coast',
  where: 'the coast of California',
  weight: 0.4,
  seasons: {spring: 3, summer: 2},
  season: {
    /* the gray whales pass in spring on their way north; the gulls that breed in the Gulf come in summer */
    spring: {
      name: 'spring', ground: {grassA: rgb(0.24, 0.4, 0.1), grassB: rgb(0.34, 0.42, 0.13)},
      away: ['heermann', 'humpback', 'eleganttern', 'sooty']
    },
    summer: {name: 'golden summer', away: ['graywhale', 'surfscoter']}
  },
  layouts: {coast: 1.6, bay: 1.4, island: 1, archipelago: 0.8},
  titles: {coast: 'Kelp coast', bay: 'Kelp bay', island: 'Kelp island', archipelago: 'Channel islands'},
  hill: [8, 17],
  looks: {golden: 1.6, silver: 1.5, rose: 1, azure: 1.2, jade: 0.7, ember: 0.7},
  sky: {mist: 1.6, grey: 0.8, rain: 0.5, storm: 0.4},
  ground: {
    sand: rgb(0.66, 0.58, 0.45), rock: rgb(0.34, 0.29, 0.24), rock2: rgb(0.44, 0.37, 0.29), grassA: rgb(0.64, 0.51, 0.23),
    grassB: rgb(0.54, 0.43, 0.19)
  },
  far: [1, 5],
  cover: 0.8,
  woodAt: 0.45,
  glades: 3,
  boulders: 50,
  trees: ['montereycypress', 'montereypine', 'torreypine', 'liveoak', 'buckeye', 'bishoppine', 'islandironwood'],
  treeN: [3, 5],
  shrubs: [
    'ceanothus', 'toyon', 'coyotebrush', 'californiasage', 'bushlupine', 'monkeyflower', 'giantcoreopsis', 'dunebuckwheat',
    'lemonadeberry'
  ],
  shrubN: [4, 6],
  low: [
    'needlegrass', 'californiapoppy', 'skylupine', 'goldfields', 'seasidedaisy', 'farewell', 'redsandverbena', 'beachstrawberry', 'thrift',
    'douglasiris', 'tidytips', 'coastpaintbrush', 'bluedicks', 'blueeyedgrass', 'checkerbloom', 'yarrow'
  ],
  flowerN: [8, 10],
  fauna: [
    'pelican', 'westerngull', 'heermann', 'brandt', 'graywhale', 'humpback', 'whitesided', 'muledeer', 'elk', 'coyote', 'bobcat', 'redtail',
    'turkeyvulture', 'condor', 'osprey', 'greatblue', 'snowyegret', 'blackoyster', 'longbilled', 'baldeagle', 'islandfox'
  ],
  faunaN: [9, 12],
  smallLife: [
    'californiaquail', 'violetgreen', 'cliffswallow', 'whitethroated', 'mourningdove', 'redwing', 'raven', 'commonmurre', 'eleganttern',
    'sooty', 'westerngrebe', 'surfscoter', 'willet', 'godwit', 'blackturnstone', 'egret', 'brushrabbit'
  ],
  smallN: [8, 10],
  reef: REEF
};
export const LORE = `
Monterey cypress: In the wild it grows on two headlands only. The sea wind combs its crown flat.
Monterey pine: Its cones stay shut for years until a fire or a hot day opens them. Monarch butterflies winter in its groves.
Torrey pine: It is the rarest pine of America. Its long grey needles catch the fog and drip it on its roots.
Bishop pine: Its cones stay shut for years, until a fire opens them. The wind off the sea presses its crown flat.
Island ironwood: It grows wild on the Channel Islands and nowhere else. Its red bark peels off in long strips.
Coast live oak: It can live for more than two hundred years. Its acorns fed whole villages.
California buckeye: It drops its leaves in the summer drought and stands bare till winter. Its nectar is bad for honeybees.
Blueblossom: In spring it lays whole hillsides under blue. Its flowers lather like soap when rubbed in water.
Toyon: Its red winter berries feed waxwings and thrushes. It is said that Hollywood was named for it.
Coyote brush: It is the first shrub to come back on bare hills. More than two hundred insects live on it.
California sagebrush: Its smell is the smell of these hills. It drops its softer leaves in the dry months.
Yellow bush lupine: It smells of honey, and lives only some seven years. It feeds the soil with nitrogen.
Bush monkeyflower: The white lips of its stigma fold shut when they are touched. Hummingbirds come to it.
Giant coreopsis: It is a daisy on a trunk. In spring its yellow on the islands is seen from ships far off.
Bladder chain wrack: Strings of small floats lift its upper half to the light. It lets go of that half each autumn.
Pink coralline crust: It is a seaweed that turns to stone as it grows. It paints whole boulders pink, and young abalone settle on it.
Sandcastle worm: Each worm glues grains of sand into a tube with a cement that sets under water. Thousands together build a reef.
Turkish towel: Its blades are rough as a bath towel. It is a seaweed, and gives the jelly in ice cream and toothpaste.
Stalked kelp: Its stem has rings like a tree, one for a year. It may live for twenty.
Southern stiff kelp: It stands upright on a stalk like a small palm, even in heavy surf.
Giant plumose anemone: It may stand a metre tall, and its crown is as fine as down. Bits of its foot grow into new ones.
Fish-eating anemone: It can swallow a small fish whole. The painted greenling sleeps safely against it.
Purple needlegrass: It is the state grass of California. Its roots go down as deep as a man is tall and it may live a century.
California poppy: It closes at night and on grey days. Whole hills turn orange with it after a wet winter.
Sky lupine: Each seed pod bursts with a snap. A field of it smells of grapes.
California goldfields: One plant is no longer than a finger. Together they turn a valley to gold.
Seaside daisy: It flowers nearly all year in the salt wind. Butterflies use it as a landing place.
Ruby chalice clarkia: It flowers when the grass has already turned gold, as a farewell to spring.
Red sand verbena: Its sticky leaves catch a coat of sand that protects it. It lives only on beaches.
Beach strawberry: It is a parent of every garden strawberry. Birds carried it as far as Hawaii.
Giant spined star: Each white spine stands in a ring of blue. It pulls mussels open with its many feet.
Western gull: It nests on the islands and lives by the sea all its life. A pair stays together for years.
Island fox: It lives on six of the Channel Islands and nowhere else. It is no larger than a house cat.
California condor: In 1982 only 22 were left. All that fly now come from those few.
Black oystercatcher: It prises limpets from the rock with a bill like a chisel. A pair keeps the same stretch of shore for life.
Long-billed curlew: It has the longest bill of any shorebird here. It reaches down into the burrows of shrimps.
Snowy egret: It stirs the mud with its yellow feet to scare up its food.
Topsmelt: Its silver schools hang right under the canopy. It lays its eggs in the kelp.
Blue rockfish: It hangs in schools in the kelp and picks jellyfish. It may live more than forty years.
Black rockfish: It gathers in schools above the rocks, often among blue rockfish. It may live for fifty years.
Kelp rockfish: It rests against the kelp, often upside down, and is hard to see there.
Treefish: Its bright pink lips warn others off its hole. It lives alone.
Copper rockfish: It stays by the same few rocks for years. It bears live young, thousands at once.
Striped surfperch: It gives birth to live young, some thirty at a time. They look like their parents from the first day.
Pile perch: It cracks mussels and crabs with plates in its throat.
Horn shark: It lays an egg shaped like a corkscrew and wedges it in a crack. By day it sleeps on the floor.
Lingcod: It is neither a ling nor a cod. The male guards the eggs for two months and lets nothing near.
`;
