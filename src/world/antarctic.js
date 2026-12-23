// THE ANTARCTIC PENINSULA IN SUMMER: a region of its own (REGION). Bare rock and moss along the water, snow from a little
// way up, mountains of ice across the strait, icebergs aground off the shore, floes, a colony of penguins, seals that lie on
// the ice. No tree or shrub grows there: two flowering plants, mosses and lichens are all. nature.js takes its kinds up into
// the catalogue; icecoast.js lays the ice, the colony and the seals; bergs.js and icefolk.js paint them. Where each kind was
// looked up: docs/RANGES.md.
import {rgb, cushion, grass, flock, soarer, wader, crawler} from './kinds.js';

const WHITE = rgb(0.95, 0.95, 0.94),
  BLACK = rgb(0.045, 0.047, 0.055);
export const LOW = {
  hairgrass: grass('Antarctic hair grass', 'Deschampsia antarctica', 0.06, 0.16, {sparse: 0.1}),
  pearlwort: cushion('Antarctic pearlwort', 'Colobanthus quitensis', 0.03, 0.07, rgb(0.26, 0.42, 0.1), null, 'field', {rare: 0.12}),
  hookmoss: cushion('Sickle-leaved hook-moss', 'Sanionia uncinata', 0.04, 0.1, rgb(0.3, 0.36, 0.08), null, 'field', {tint: 0.7, rare: 0.1}),
  bankmoss: cushion('Strict haircap', 'Polytrichum strictum', 0.06, 0.16, rgb(0.17, 0.25, 0.08), null, 'field', {tint: 0.7, rare: 0.1}),
  beardlichen: cushion('Antarctic beard lichen', 'Usnea antarctica', 0.05, 0.12, rgb(0.4, 0.42, 0.28), null, 'field', {tint: 0.3, rare: 0.1}),
  sunburstlichen: cushion('Elegant sunburst lichen', 'Rusavskia elegans', 0.02, 0.04, rgb(0.88, 0.4, 0.05), null, 'meadow', {floor: 1, rare: 0.12}),
  prasiola: cushion('Crisped prasiola', 'Prasiola crispa', 0.02, 0.05, rgb(0.12, 0.38, 0.1), null, 'meadow', {floor: 1, rare: 0.12})
};
/* laid: not drawn with the other animals of a world, but laid by icecoast.js (colony, haulOut). A penguin: size is its
   height as it stands; bill, feet, and what tells the three apart: brow (a white band over the crown from eye to eye), strap (a white
   face with a black line under the chin), ring (a white ring round the eye). A seal: size is its length; col its back, col2 its
   belly, blotch its spots */
export const FAUNA = {
  gentoo: wader('Gentoo penguin', 'Pygoscelis papua', 0.78, [600, 1300], rgb(0.075, 0.085, 0.105), {
    laid: 'colony', hab: 'colony', col2: WHITE, bill: rgb(0.93, 0.33, 0.06), feet: rgb(0.95, 0.5, 0.12), brow: 1
  }),
  adelie: wader('Adélie penguin', 'Pygoscelis adeliae', 0.7, [900, 1900], rgb(0.055, 0.062, 0.085), {
    laid: 'colony', hab: 'colony', col2: WHITE, bill: rgb(0.085, 0.045, 0.04), feet: rgb(0.86, 0.6, 0.54), ring: 1
  }),
  chinstrap: wader('Chinstrap penguin', 'Pygoscelis antarcticus', 0.72, [900, 1800], rgb(0.06, 0.07, 0.095), {
    laid: 'colony', hab: 'colony', col2: WHITE, bill: rgb(0.06, 0.055, 0.06), feet: rgb(0.88, 0.58, 0.44), strap: 1
  }),
  weddellseal: crawler('Weddell seal', 'Leptonychotes weddellii', 2.9, [1, 4], rgb(0.2, 0.195, 0.2), {
    laid: 'haul', on: 'shore', col2: rgb(0.42, 0.41, 0.4), blotch: rgb(0.52, 0.51, 0.49), stout: 1.15, tall: 0.24
  }),
  crabeater: crawler('Crabeater seal', 'Lobodon carcinophaga', 2.4, [2, 5], rgb(0.5, 0.44, 0.36), {
    laid: 'haul', on: 'floe', col2: rgb(0.66, 0.6, 0.5), blotch: rgb(0.34, 0.27, 0.2), stout: 0.95, tall: 0.22
  }),
  antarcticminke: {
    name: 'Antarctic minke whale', latin: 'Balaenoptera bonaerensis', form: 'whale', hab: 'sea', n: [1, 3], size: 8.8,
    col: rgb(0.1, 0.11, 0.13), col2: rgb(0.72, 0.73, 0.73), mk: [['s', 0.2, 0.36, 0, 0.5, rgb(0.34, 0.36, 0.38)]]
  },
  orca: {
    name: 'Killer whale', latin: 'Orcinus orca', form: 'dolphin', hab: 'sea', n: [3, 7], size: 6.6, col: rgb(0.03, 0.03, 0.036),
    col2: rgb(0.86, 0.86, 0.84), mk: [
      ['s', 0.1, 0.17, 0.15, 0.32, rgb(0.92, 0.92, 0.9)], ['s', 0.5, 0.62, 0.72, 0.3, rgb(0.34, 0.35, 0.37)]
    ]
  },
  giantpetrel: soarer('Southern giant petrel', 'Macronectes giganteus', 1.95, rgb(0.24, 0.21, 0.19), {
    pale: rgb(0.56, 0.52, 0.47), bill: rgb(0.78, 0.7, 0.45), n: [1, 4], needs: 'sea'
  }),
  brownskua: soarer('Brown skua', 'Stercorarius antarcticus', 1.4, rgb(0.2, 0.15, 0.11), {n: [1, 3]}),
  snowpetrel: flock('Snow petrel', 'Pagodroma nivea', 0.85, [4, 14], WHITE, {
    under: WHITE, bill: BLACK, glide: 0.5, alt: [3, 12], needs: 'sea'
  }),
  capepetrel: flock('Cape petrel', 'Daption capense', 0.86, [8, 30], rgb(0.3, 0.29, 0.28), {
    under: WHITE, head: BLACK, tailc: rgb(0.7, 0.7, 0.69), fore: rgb(0.2, 0.19, 0.19), tip: BLACK, glide: 0.7, alt: [2, 9], needs: 'sea'
  }),
  kelpgull: flock('Kelp gull', 'Larus dominicanus', 1.35, [4, 12], rgb(0.07, 0.07, 0.08), {
    under: WHITE, head: WHITE, tailc: WHITE, bill: rgb(0.95, 0.75, 0.15), tip: BLACK, glide: 0.5, needs: 'water'
  }),
  antarctictern: flock('Antarctic tern', 'Sterna vittata', 0.76, [6, 20], rgb(0.62, 0.65, 0.7), {
    under: rgb(0.78, 0.8, 0.83), head: BLACK, tailc: WHITE, bill: rgb(0.75, 0.06, 0.06), glide: 0.3, needs: 'water'
  }),
  antarcticshag: flock('Antarctic shag', 'Leucocarbo bransfieldensis', 1.2, [4, 12], rgb(0.05, 0.055, 0.075), {
    under: WHITE, vee: 1, alt: [2, 8], needs: 'sea'
  }),
  stormpetrel: flock("Wilson's storm petrel", 'Oceanites oceanicus', 0.4, [10, 40], rgb(0.07, 0.06, 0.06), {
    tailc: WHITE, glide: 0.4, alt: [0.8, 4], needs: 'sea'
  }),
  sheathbill: flock('Snowy sheathbill', 'Chionis albus', 0.8, [2, 6], WHITE, {bill: rgb(0.6, 0.5, 0.4), glide: 0.2, alt: [3, 10]})
};
/* THE REGION, as those of BIOMES in nature.js. Its own words: colony: which penguins may have the colony of a world, and how
   often; bergs, floes: how much ice lies off its shore, from and to (more in a season that says so); snowline: from how high the
   snow lies all summer; peaks: a sea among them does not hide them (strait) */
export const REGION = {
  title: 'Antarctic shore',
  where: 'the Antarctic Peninsula',
  weight: 0.6, /* that of the blue deep, whose seeds it has: so every other seed kept its land */
  seasons: {summer: 3, spring: 1.2},
  season: {
    spring: {name: 'late spring', snow: 1, floes: 1.7, sky: {snow: 1.2}},
    summer: {name: 'southern summer'}
  },
  layouts: {bay: 1.6, archipelago: 1.2, coast: 1.2, island: 0.8},
  titles: {bay: 'Penguin bay', archipelago: 'Islands in the ice', island: 'Antarctic island'},
  hill: [11, 24],
  looks: {azure: 1.5, silver: 1.4, rose: 1, golden: 1.2, jade: 0.6},
  sky: {noon: 0.5, before: 1.6, behind: 1.6, mist: 0.7, grey: 0.7, rain: 0, storm: 0.3, night: 0},
  sunTop: 36,
  ground: {
    sand: rgb(0.27, 0.265, 0.26), rock: rgb(0.17, 0.165, 0.17), rock2: rgb(0.29, 0.275, 0.26), grassA: rgb(0.225, 0.215, 0.2),
    grassB: rgb(0.215, 0.215, 0.165), water: rgb(0.008, 0.065, 0.085), bed: rgb(0.2, 0.24, 0.24)
  },
  far: [0, 0],
  peaks: {strait: 1, h: [420, 640], tree: [-90, -60], snow: [-40, 10]},
  snowline: [10, 17],
  cover: 0.2,
  woodAt: 0.9,
  boulders: 130,
  bergs: [9, 17],
  floes: [140, 360],
  colony: {gentoo: 1.4, adelie: 1.1, chinstrap: 1.1},
  trees: [],
  treeN: [0, 0],
  shrubs: [],
  shrubN: [0, 0],
  low: ['hairgrass', 'pearlwort', 'hookmoss', 'bankmoss', 'beardlichen', 'sunburstlichen', 'prasiola'],
  flowerN: [2, 4],
  fauna: [
    'gentoo', 'adelie', 'chinstrap', 'weddellseal', 'crabeater', 'humpback', 'antarcticminke', 'orca', 'giantpetrel', 'brownskua',
    'snowpetrel', 'capepetrel'
  ],
  faunaN: [5, 7],
  smallLife: ['kelpgull', 'antarctictern', 'antarcticshag', 'stormpetrel', 'sheathbill'],
  smallN: [3, 5]
};
export const LORE = `
Gentoo penguin: No penguin swims faster: up to 36 kilometres an hour. A male courts with a pebble, and a pair guards its nest of stones.
Adélie penguin: It steals stones from its neighbours' nests. In winter it follows the edge of the sea ice north, to where there still is some daylight.
Chinstrap penguin: On the nest it sleeps some four seconds at a time, ten thousand times a day, and so gets eleven hours of sleep.
Weddell seal: No mammal lives further south. With its teeth it keeps its breathing holes in the ice open, and it can stay down for over an hour.
Crabeater seal: It eats no crabs, but krill, which it strains out of the water with teeth like sieves. There are millions of them.
Antarctic minke whale: It is slim enough to go far in among the ice, where larger whales cannot follow. It breathes at cracks and holes.
Killer whale: Some here hunt together: side by side they swim up a wave that washes a seal off its floe.
Southern giant petrel: It eats what is dead, but hunts as well. An angry one spits a stinking oil at whoever comes too near.
Brown skua: It stays near a colony of penguins and takes eggs and chicks. It knows people it has met, and attacks those who robbed its nest.
Snow petrel: It nests further south than any other bird, in cracks of bare rock that stands out of the ice, far from the sea.
Cape petrel: Sailors called it the pied petrel or Cape pigeon. It pecks at the water like a pigeon on a square.
Kelp gull: It is the only gull that breeds in the Antarctic. It drops limpets on the rocks to break them.
Antarctic tern: It breeds here in the southern summer, while the Arctic tern, its double, is here only to spend the winter of the north.
Antarctic shag: It dives deep for fish, more than a hundred metres. A pair builds a tall nest of seaweed, glued with droppings.
Wilson's storm petrel: Hardly larger than a sparrow, it patters over the waves with its feet as it feeds. It is among the most numerous birds on Earth.
Snowy sheathbill: The only bird here without webbed feet. It lives beside the penguins, on what they spill, drop and leave.
Antarctic hair grass: One of the only two flowering plants of the Antarctic. As the summers grow warmer it spreads.
Antarctic pearlwort: The other flowering plant of the Antarctic. Its small cushions can be mistaken for moss.
Sickle-leaved hook-moss: Its leaves are all curved to one side. It grows in the wet, where the snow melts, in the far north as well as here.
Strict haircap: With other mosses it builds banks of peat, metres deep, that are thousands of years old and frozen inside.
Antarctic beard lichen: It grows a centimetre or less in a year, and goes on living at twenty degrees below zero.
Elegant sunburst lichen: It paints rocks orange where birds perch. It was taken up to a space station, and stayed alive outside for a year and a half.
Crisped prasiola: A green seaweed that lives on land. It grows round penguin colonies, on ground that their droppings have fed.
`;
