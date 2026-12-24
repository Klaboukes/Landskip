// THE GALÁPAGOS: young volcanoes in the sea on the equator. Bare lava runs down to the water (lava.js), with coves of
// coral sand and clear shallows between its tongues; on it stand cacti that have become trees, and on the dry land palo
// santo, bare and silver most of the year. Higher up, in the mist, are woods of tree daisies and meadows with tortoises.
import {rgb, tree, shrub, evergreen, flower, cushion, grass, flock, soarer, wader, crawler} from './kinds.js';

const DRY = ['dry'],
  WET = ['wet'];

export const FLORA = {
  treeopuntia: tree(
    'Giant prickly pear', 'Opuntia echios', 'padtree', 3.5, 7.5, 0.8, evergreen(rgb(0.21, 0.32, 0.12)), rgb(0.42, 0.17, 0.08),
    {solo: 5, rock: 0.55, bloom: {wet: rgb(0.98, 0.8, 0.14)}}
  ),
  candelabracactus: tree(
    'Candelabra cactus', 'Jasminocereus thouarsii', 'cactus', 3, 6, 0.07, evergreen(rgb(0.25, 0.235, 0.12)), rgb(0.25, 0.235, 0.12),
    {solo: 0.4, rock: 0.35}
  ),
  palosanto: tree(
    'Palo santo', 'Bursera graveolens', 'round', 4, 8.5, 0.95, {dry: 0, wet: rgb(0.24, 0.36, 0.09)}, rgb(0.46, 0.43, 0.4), {cover: 1.2,
      rock: 0.06}
  ),
  treescalesia: tree(
    'Tree scalesia', 'Scalesia pedunculata', 'round', 6, 11, 0.62, evergreen(rgb(0.1, 0.23, 0.06)), rgb(0.36, 0.31, 0.25), {cover: 1.5}
  ),
  /* by the water: the poison apple of the beaches, and mangroves in the coves */
  manzanillo: tree(
    'Manchineel', 'Hippomane mancinella', 'round', 4, 8, 0.85, evergreen(rgb(0.13, 0.27, 0.07)), rgb(0.36, 0.32, 0.27), {e: [0.5, 5],
      cover: 1.1}
  ),
  lavacactus: shrub('Lava cactus', 'Brachycereus nesioticus', 0.3, 0.62, 1.7, evergreen(rgb(0.52, 0.46, 0.15)), {solo: 9, rock: 1,
    rockOnly: 1}),
  yellowcordia: shrub('Muyuyo', 'Cordia lutea', 1.2, 2.6, 1.05, {dry: rgb(0.2, 0.25, 0.11), wet: rgb(0.17, 0.33, 0.08)}, {
    bloom: {wet: rgb(0.98, 0.85, 0.12)}, rock: 0.05, perch: 1
  }),
  galapagoscotton: shrub('Galápagos cotton', 'Gossypium darwinii', 1, 2.2, 0.9, {dry: rgb(0.24, 0.24, 0.12), wet: rgb(0.2, 0.33, 0.09)}, {
    bloom: {wet: rgb(0.97, 0.88, 0.3), dry: rgb(0.93, 0.92, 0.86)}, rock: 0.1
  }),
  saltbush: shrub('Galápagos saltbush', 'Cryptocarpus pyriformis', 0.7, 1.5, 1.5, evergreen(rgb(0.2, 0.36, 0.1)), {rock: 0.04, perch: 1}),
  galapagosnolana: shrub('Galápagos nolana', 'Nolana galapagensis', 0.5, 1.1, 1.3, evergreen(rgb(0.34, 0.4, 0.25)), {rock: 0.05}),
  galapagosmiconia: shrub('Galápagos miconia', 'Miconia robinsoniana', 1.4, 3, 0.8, {dry: rgb(0.32, 0.2, 0.08), wet: rgb(0.2, 0.32, 0.08)},
    {
    bloom: {wet: rgb(0.72, 0.38, 0.72)}
  }),
  galapagosguava: shrub('Galápagos guava', 'Psidium galapageium', 1.8, 3.6, 0.95, evergreen(rgb(0.15, 0.26, 0.08)))
};
export const LOW = {
  galapagospurslane: cushion(
    'Galápagos carpetweed', 'Sesuvium edmonstonei', 0.08, 0.2, {dry: rgb(0.44, 0.05, 0.04), wet: rgb(0.24, 0.31, 0.1)}, null, 'field',
      {tint: 0.78, rare: 0.035}
  ),
  thinawn: grass('Galápagos grama', 'Bouteloua disticha', 0.12, 0.35, {sparse: 0.6, col: {dry: rgb(0.62, 0.53, 0.32), wet: rgb(0.3, 0.42,
    0.12)}}),
  beachdropseed: grass('Seashore dropseed', 'Sporobolus virginicus', 0.15, 0.4, {sparse: 0.6, col: {dry: rgb(0.52, 0.52, 0.27),
    wet: rgb(0.34, 0.45, 0.16)}}),
  galapagospaspalum: grass('Galápagos paspalum', 'Paspalum galapageium', 0.35, 0.8, {sparse: 0.8, col: {dry: rgb(0.33, 0.42, 0.14),
    wet: rgb(0.22, 0.44, 0.09)}}),
  anderssonsedge: grass('Andersson’s sedge', 'Cyperus anderssonii', 0.2, 0.5, {sparse: 0.7, col: {dry: rgb(0.42, 0.4, 0.17), wet: rgb(0.25,
    0.42, 0.1)}}),
  /* grey mats on ash and cinders, where nothing else holds */
  tiquilia: cushion('Galápagos tiquilia', 'Tiquilia nesiotica', 0.08, 0.2, rgb(0.46, 0.45, 0.41), null, 'field', {tint: 0.3, rare: 0.05}),
  howellpurslane: cushion('Howell’s portulaca', 'Portulaca howellii', 0.1, 0.25, rgb(0.97, 0.84, 0.12), WET, 'field'),
  burrnut: cushion('Jamaican feverplant', 'Tribulus cistoides', 0.1, 0.25, rgb(0.98, 0.8, 0.1), WET, 'meadow'),
  habeliana: cushion('Lava morning glory', 'Ipomoea habeliana', 0.12, 0.26, rgb(0.97, 0.96, 0.93), WET, 'shore'),
  needleleafdaisy: flower('Pinnate lecocarpus', 'Lecocarpus pinnatifidus', 0.5, 1.1, rgb(0.97, 0.82, 0.14), null, 'field'),
  galapagoslantana: flower('Galápagos lantana', 'Lantana peduncularis', 0.6, 1.2, rgb(0.95, 0.92, 0.86), null, 'meadow'),
  arachnoidbracken: grass('Southern bracken', 'Pteridium arachnoideum', 0.6, 1.3, {sparse: 0.6, col: {dry: rgb(0.36, 0.34, 0.12),
    wet: rgb(0.2, 0.36, 0.08)}}),
  whitebeggarticks: flower('White beggarticks', 'Bidens pilosa', 0.3, 0.8, rgb(0.96, 0.95, 0.9), null, 'meadow')
};
const LAVA = rgb(0.085, 0.084, 0.088),
  BLACK = rgb(0.05, 0.045, 0.045),
  WHITE = rgb(0.95, 0.94, 0.91);
export const FAUNA = {
  /* THAT LIE AND STAND ON THE SHORE (laid: ashore.js; folk: how islanders.js paints them; on: which ground) */
  marineiguana: crawler('Marine iguana', 'Amblyrhynchus cristatus', 1.05, [12, 26], LAVA, {
    laid: 'ashore', folk: 'iguana', on: 'ledge', groups: [2, 3], back2: rgb(0.115, 0.09, 0.075), blotch: rgb(0.2, 0.085, 0.06),
      crest: rgb(0.15, 0.135, 0.115),
    head: rgb(0.1, 0.095, 0.092)
  }),
  landiguana: crawler('Galápagos land iguana', 'Conolophus subcristatus', 1.15, [2, 4], rgb(0.55, 0.36, 0.1), {
    laid: 'ashore', folk: 'landiguana', on: 'dry', groups: [1, 2], often: 0.75, back2: rgb(0.42, 0.2, 0.08), blotch: rgb(0.4, 0.17, 0.07),
      crest: rgb(0.62, 0.42, 0.14),
    head: rgb(0.7, 0.47, 0.13)
  }),
  gianttortoise: crawler('Galápagos giant tortoise', 'Chelonoidis niger', 1.15, [4, 7], rgb(0.085, 0.078, 0.066), {
    laid: 'ashore', folk: 'tortoise', on: 'meadow', groups: [2, 3], lands: ['hills'], col2: rgb(0.17, 0.145, 0.105), legc: rgb(0.2, 0.18,
      0.15)
  }),
  galapagossealion: crawler('Galápagos sea lion', 'Zalophus wollebaeki', 1.75, [4, 9], rgb(0.3, 0.2, 0.12), {
    laid: 'ashore', on: 'sand', groups: [1, 2], col2: rgb(0.46, 0.33, 0.2), blotch: rgb(0.22, 0.14, 0.085), stout: 0.85, tall: 0.24
  }),
  bluefootedstanding: crawler('Blue-footed booby', 'Sula nebouxii', 0.72, [5, 10], rgb(0.22, 0.155, 0.11), {
    laid: 'ashore', folk: 'stands', on: 'flow', groups: [1, 2], pairs: 0.5, under: WHITE, head: rgb(0.52, 0.42, 0.32), streak: rgb(0.9,
      0.86, 0.78),
    bill: rgb(0.3, 0.36, 0.42), feet: rgb(0.06, 0.42, 0.72), eye: rgb(0.9, 0.8, 0.35), beak: 0.25
  }),
  nazcastanding: crawler('Nazca booby', 'Sula granti', 0.78, [4, 9], rgb(0.93, 0.92, 0.89), {
    laid: 'ashore', folk: 'stands', on: 'flow', groups: [1, 1], often: 0.6, white: 1, col2: BLACK, under: WHITE, head: WHITE, mask: BLACK,
    bill: rgb(0.93, 0.52, 0.24), feet: rgb(0.34, 0.33, 0.3), eye: rgb(0.95, 0.8, 0.2), beak: 0.24
  }),
  flightlesscormorant: crawler('Flightless cormorant', 'Nannopterum harrisi', 0.85, [2, 5], rgb(0.085, 0.07, 0.06), {
    laid: 'ashore', folk: 'stub', on: 'rock', groups: [1, 2], often: 0.6, under: rgb(0.17, 0.125, 0.095), bill: rgb(0.3, 0.27, 0.24),
      hook: 1, beak: 0.2,
    feet: rgb(0.06, 0.055, 0.055), eye: rgb(0.1, 0.55, 0.55)
  }),
  /* folk penguin: penguins.js paints it, and says what band, cheek and bare are */
  galapagospenguin: crawler('Galápagos penguin', 'Spheniscus mendiculus', 0.5, [3, 7], rgb(0.075, 0.075, 0.085), {
    laid: 'ashore', folk: 'penguin', on: 'rock', groups: [1, 2], tall: 0.95, col2: rgb(0.9, 0.89, 0.85), band: 1, cheek: 0.6,
    bill: rgb(0.16, 0.12, 0.12), bare: rgb(0.78, 0.5, 0.46), feet: rgb(0.1, 0.085, 0.085)
  }),
  frigatedisplay: crawler('Magnificent frigatebird', 'Fregata magnificens', 0.8, [4, 9], BLACK, {
    laid: 'ashore', folk: 'pouch', on: 'scrub', groups: [1, 2], often: 0.8, under: BLACK, col2: rgb(0.1, 0.09, 0.12), pouch: rgb(0.8, 0.035,
      0.03),
    bill: rgb(0.45, 0.42, 0.4), hook: 1, beak: 0.3, feet: BLACK, eye: rgb(0.08, 0.06, 0.05)
  }),
  sallylightfoot: crawler('Sally Lightfoot crab', 'Grapsus grapsus', 0.2, [9, 20], rgb(0.72, 0.1, 0.03), {
    rock: 1, back2: rgb(0.95, 0.42, 0.14), legs: rgb(0.86, 0.17, 0.05), claw: rgb(0.74, 0.1, 0.12), tip: rgb(0.95, 0.62, 0.5), at: [0.15,
      0.9],
    band: [-0.02, 1.8], rad: 4, apart: 0.4, groups: [3, 4]
  }),
  /* THAT WADE */
  lavaheron: wader('Lava heron', 'Butorides sundevalli', 0.42, [1, 1], rgb(0.15, 0.17, 0.18), {
    col2: rgb(0.24, 0.27, 0.28), crown: BLACK, bill: rgb(0.1, 0.1, 0.1), legc: rgb(0.7, 0.42, 0.12), groups: [2, 3]
  }),
  /* IN THE AIR */
  nazcabooby: flock('Nazca booby', 'Sula granti', 1.6, [3, 9], WHITE, {
    tip: BLACK, flight: BLACK, bill: rgb(0.93, 0.52, 0.24), glide: 0.6, alt: [8, 24], needs: 'sea'
  }),
  lavagull: flock('Lava gull', 'Leucophaeus fuliginosus', 1.15, [1, 3], rgb(0.24, 0.24, 0.255), {
    under: rgb(0.42, 0.42, 0.43), head: rgb(0.08, 0.075, 0.08), bill: BLACK, tailc: rgb(0.5, 0.5, 0.5), glide: 0.5, alt: [5, 14],
      groups: [1, 2], needs: 'sea'
  }),
  /* the only gull that feeds at night, on squid far out: it leaves the cliffs at dusk */
  swallowtailedgull: flock('Swallow-tailed gull', 'Creagrus furcatus', 1.3, [4, 12], rgb(0.62, 0.62, 0.63), {
    under: WHITE, flight: WHITE, tip: BLACK, head: rgb(0.16, 0.16, 0.17), bill: BLACK, tailc: WHITE, glide: 0.5, alt: [6, 18], needs: 'sea'
  }),
  redbilledtropicbird: flock('Red-billed tropicbird', 'Phaethon aethereus', 1.05, [2, 6], WHITE, {
    tip: BLACK, bill: rgb(0.84, 0.12, 0.06), glide: 0.3, alt: [12, 30], needs: 'sea'
  }),
  wavedalbatross: soarer('Waved albatross', 'Phoebastria irrorata', 2.3, rgb(0.24, 0.19, 0.15), {
    n: [1, 3], under: rgb(0.6, 0.57, 0.53), head: rgb(0.93, 0.89, 0.76), bill: rgb(0.93, 0.78, 0.2), when: DRY, needs: 'sea'
  }),
  wedgerumped: flock('Wedge-rumped storm petrel', 'Hydrobates tethys', 0.32, [10, 34], rgb(0.06, 0.05, 0.05), {
    tailc: WHITE, swirl: 1, alt: [1.5, 5], needs: 'sea'
  }),
  galapagoshawk: soarer('Galápagos hawk', 'Buteo galapagoensis', 1.2, rgb(0.08, 0.06, 0.045), {
    n: [1, 2], under: rgb(0.13, 0.1, 0.08), tailc: rgb(0.3, 0.28, 0.25), legc: rgb(0.9, 0.7, 0.14)
  }),
  galapagosdove: flock('Galápagos dove', 'Zenaida galapagoensis', 0.38, [3, 8], rgb(0.4, 0.2, 0.13), {
    under: rgb(0.5, 0.26, 0.2), flight: rgb(0.2, 0.14, 0.11), alt: [2.5, 6], groups: [1, 2]
  }),
  groundfinch: flock('Small ground finch', 'Geospiza fuliginosa', 0.2, [8, 22], rgb(0.06, 0.052, 0.045), {
    under: rgb(0.22, 0.18, 0.13), swirl: 1, alt: [2, 6], groups: [1, 2]
  }),
  yellowwarbler: flock('Yellow warbler', 'Setophaga petechia', 0.2, [3, 7], rgb(0.8, 0.68, 0.08), {
    under: rgb(0.93, 0.8, 0.1), swirl: 1, alt: [2, 6], groups: [1, 2]
  }),
  /* IN THE SEA */
  brydeswhale: {
    name: 'Bryde’s whale', latin: 'Balaenoptera edeni', form: 'whale', hab: 'sea', n: [1, 2], size: 12.5, col: rgb(0.11, 0.115, 0.125),
    col2: rgb(0.62, 0.6, 0.58)
  }
};
export const REGION = {
  lean: 0.6, apart: 1,
  title: 'The Galápagos',
  where: 'the Galápagos Islands, Ecuador',
  weight: 1,
  seasons: {dry: 2.4, wet: 1.6},
  season: {
    dry: {name: 'garúa season', looks: {silver: 5, jade: 0.8, azure: 0.8, golden: 0.6}, sky: {mist: 2.4, grey: 1.6, noon: 0.4}},
    wet: {
      name: 'warm season', away: ['humpback'], sky: {noon: 1.6, mist: 0.4, rain: 1.4},
      ground: {grassA: rgb(0.24, 0.36, 0.1), grassB: rgb(0.35, 0.36, 0.14)}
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
  pool: {coast: 0.6, bay: 0.45, island: 0.35},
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
  belts: Object.fromEntries([
    ...['treeopuntia', 'candelabracactus', 'palosanto', 'manzanillo', 'buttonwood', 'redmangrove', 'lavacactus', 'yellowcordia',
      'galapagoscotton', 'saltbush',
      'galapagosnolana', 'galapagospurslane', 'thinawn', 'beachdropseed', 'tiquilia', 'howellpurslane', 'burrnut', 'habeliana',
        'needleleafdaisy', 'galapagoslantana',
      'seapurslane', 'railroadvine', 'bluefooted', 'nazcabooby', 'pelican', 'noddy', 'lavagull', 'swallowtailedgull', 'redbilledtropicbird',
        'wavedalbatross', 'wedgerumped',
      'amflamingo', 'blackneckedstilt', 'americanoystercatcher', 'lavaheron', 'turnstone', 'tattler', 'bahamapintail',
        'greatblue'].map(key => [key, [0, 0.2]]),
    ...['treescalesia', 'galapagosmiconia', 'galapagosguava', 'galapagospaspalum', 'arachnoidbracken', 'whitebeggarticks',
      'cattleegret'].map(key => [key, [0.8, 1]])
  ]),
  trees: ['treeopuntia', 'palosanto', 'candelabracactus', 'manzanillo', 'buttonwood', 'treescalesia'],
  always: ['treeopuntia', 'palosanto'],
  treeN: [1, 2],
  shrubs: [
    'lavacactus', 'yellowcordia', 'galapagoscotton', 'saltbush', 'galapagosnolana', 'redmangrove', 'galapagosmiconia', 'galapagosguava'
  ],
  shrubN: [4, 5],
  low: [
    'galapagospurslane', 'seapurslane', 'railroadvine', 'habeliana', 'thinawn', 'beachdropseed', 'galapagospaspalum', 'anderssonsedge',
      'tiquilia', 'howellpurslane',
    'burrnut', 'needleleafdaisy', 'galapagoslantana', 'arachnoidbracken', 'whitebeggarticks'
  ],
  flowerN: [6, 9],
  fauna: [
    'bluefooted', 'nazcabooby', 'greatfrigate', 'pelican', 'noddy', 'redbilledtropicbird', 'wavedalbatross', 'swallowtailedgull',
      'galapagoshawk', 'amflamingo',
    'blackneckedstilt', 'americanoystercatcher', 'brydeswhale', 'humpback', 'dolphin', 'cattleegret', 'bahamapintail',
    /* that lie and stand on the shore (ashore.js), in the order in which they choose their places */
    'marineiguana', 'galapagossealion', 'bluefootedstanding', 'flightlesscormorant', 'frigatedisplay', 'nazcastanding', 'landiguana',
    'gianttortoise', 'galapagospenguin'
  ],
  faunaN: [5, 8],
  smallLife: ['turnstone', 'tattler', 'lavaheron', 'lavagull', 'wedgerumped', 'galapagosdove', 'groundfinch', 'yellowwarbler'],
  smallN: [3, 5],
  /* who keeps to the lagoon, if there is one (ashore.js) */
  brackish: ['amflamingo', 'blackneckedstilt', 'bahamapintail'],
  shore: [['sallylightfoot']]
};
export const LORE = `
Giant prickly pear: Where tortoises browse it has grown into a tree,
  out of their reach. Finches nest in it and drink from its yellow flowers.
Candelabra cactus: It grows on the bare lava and nowhere else on Earth. Its flowers open before the sun is up and are gone by the middle of the morning.
Palo santo: It stands bare and silver for most of the year and is green within days of rain. Its wood smells of incense when it burns.
Tree scalesia: It is a daisy that became a tree. Whole woods of it grow up together and fall together.
Manchineel: Its little green apples burn the mouth and its sap blisters the skin. Giant tortoises eat them all the same.
Lava cactus: It is one of the first plants on new lava. Its young stems are yellow and turn grey with age.
Muyuyo: Its sticky fruits once served as glue. Yellow flowers stand on it through the warm months.
Galápagos cotton: It is a cotton of these islands alone. Finches line their nests with its down.
Galápagos saltbush: Its thick salty leaves stand just out of reach of the waves. Frigatebirds build on it.
Galápagos nolana: Its small fat leaves store water behind the beach. Its nearest kin grow in the deserts of Peru and Chile.
Galápagos miconia: It grows in the mist high on the hills, and its leaves turn red in the dry months. Petrels dig their nests beneath it.
Galápagos guava: It is the wild one of these hills. Mosses and lichens hang on its smooth branches.
Galápagos carpetweed: It is green after rain. When the ground dries it turns red, and whole shores with it.
Galápagos grama: This thin grass springs up with the first rain and is straw a few weeks later.
Seashore dropseed: It creeps through salt sand and holds it together.
Galápagos paspalum: It grows in the damp of the highlands, where the tortoises crop it.
Andersson’s sedge: It roots in cracks of the lava and in bare cinder, long before the shrubs come.
Galápagos tiquilia: Its small grey mats are often the only plant on a slope of ash.
Howell’s portulaca: It sheds its leaves in the dry months and lives on in its thick stems. Land iguanas are fond of its flowers.
Jamaican feverplant: Its yellow flowers turn to follow the sun. Its spiny fruits are cracked by the ground finches with the largest bills.
Lava morning glory: Its white flowers open at night, on bare lava by the sea.
Pinnate lecocarpus: It grows wild on the island of Floreana and nowhere else.
Galápagos lantana: It grows only here. Its small white heads feed butterflies and the carpenter bee.
Southern bracken: It covers open slopes in the mist, where fire or grazing took the wood.
White beggarticks: Its seeds have two barbs and travel on feathers, wool and socks.
Marine iguana: It is the only lizard that feeds in the sea. It grazes on seaweed under water, sneezes out the salt,
  and lies on the black rock to grow warm again.
Galápagos land iguana: It eats the pads and fruit of the prickly pear, spines and all, and gets most of its water from them.
Galápagos giant tortoise: It can live for well over a hundred years,
  and for months without food or water. Its slow walks between coast and highland follow paths that are generations old.
Galápagos sea lion: It sleeps on the beach in heaps and hunts far out. A mother knows her pup by its voice.
Blue-footed booby: He lifts one bright foot and then the other, and points his bill to the sky. The bluer the feet, the better he has eaten.
Nazca booby: It lays two eggs, but only one of the chicks grows up. It fishes further from land than the blue-footed one.
Galápagos penguin: It is the only penguin that breeds on the equator. A cold current feeds it, and in the heat it holds its flippers over its feet to shade them.
Flightless cormorant: It is the only cormorant that cannot fly. It still hangs its small ragged wings out to dry.
Magnificent frigatebird: The male blows up his red pouch like a balloon and rattles his bill on it when a female flies over.
Sally Lightfoot crab: Its young are as black as the lava. Grown, it is red as fire, and jumps from rock to rock.
Lava heron: It is as grey as the rock it stands on. It waits for small crabs and fish, quite still.
Lava gull: It is one of the rarest gulls in the world, with only some hundreds of birds. All of them live here.
Swallow-tailed gull: It is the only gull that feeds at night. It leaves the cliffs at dusk for squid far out at sea.
Red-billed tropicbird: Its two tail feathers are longer than the rest of it. It nests in holes in the cliffs.
Waved albatross: Nearly all there are nest on one island, Española. Pairs meet again there each year and dance with their bills.
Wedge-rumped storm petrel: It is one of the few storm petrels that come to their nests by day. They flutter over the cliffs in their thousands.
Galápagos hawk: It is the only hawk that breeds here. One female may have several males, and all of them feed her chicks.
Galápagos dove: It has a blue ring round its eye. It probes the flowers of the prickly pear, and helps to pollinate them.
Small ground finch: It picks ticks off iguanas and tortoises, which stand up tall to let it.
Yellow warbler: It hops among the iguanas on the shore after flies, as well as in the woods.
Bryde’s whale: It stays in warm water all year, and lunges through shoals of small fish.
`;
export const PLACE = {
  name: 'Galápagos', at: [-0.6, -90.6],
  story: 'These islands rose from the sea as volcanoes, far from any other land, and some of them still erupt. | What reached them changed as it stayed: here lizards swim, cormorants cannot fly and cacti became trees.',
  good: [354, 411, 304, 65, 72]
};
