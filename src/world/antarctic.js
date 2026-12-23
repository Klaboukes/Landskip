// THE ANTARCTIC PENINSULA IN SUMMER: a region of its own (REGION). Bare rock and moss along the water, snow from a little
// way up, mountains of ice across the strait, icebergs aground off the shore, floes, a colony of penguins, seals that lie on
// the ice. No tree or shrub grows there: two flowering plants, mosses and lichens are all. To one side
// lies the open sea. The eye goes under water there as well (REEF): weeds, sponges and stars on the bed, the ice overhead. nature.js takes its kinds up into
// the catalogue; icecoast.js lays the ice, the colony and the seals; bergs.js and icefolk.js paint them. Where each kind was
// looked up: docs/RANGES.md.
import {rgb, tree, shrub, evergreen, cushion, flower, grass, flock, soarer, wader, crawler, fish, jelly} from './kinds.js';

const WHITE = rgb(0.95, 0.95, 0.94),
  BLACK = rgb(0.045, 0.047, 0.055);
/* THE BED OF ITS SEA, down to where the light ends: brown weeds as large as shrubs, straps many metres long, red weeds
   above them near the ice, and sponges, soft corals and stars between them (looked up: docs/RANGES.md) */
export const FLORA = {
  strapweed: tree('Giant strap weed', 'Himantothallus grandifolius', 'dome', 0.6, 1.2, 4,
    evergreen([rgb(0.3, 0.2, 0.06), rgb(0.36, 0.25, 0.08), rgb(0.24, 0.17, 0.06)]), rgb(0.2, 0.13, 0.05), {weed: 1}
  ),
  menziesii: tree("Menzies' sour weed", 'Desmarestia menziesii', 'dome', 0.9, 2.2, 0.95,
    evergreen([rgb(0.34, 0.22, 0.07), rgb(0.28, 0.18, 0.06)]), rgb(0.2, 0.13, 0.06), {weed: 1}
  ),
  iridaea: tree('Antarctic rainbow weed', 'Iridaea cordata', 'dome', 0.3, 0.75, 1.2,
    evergreen([rgb(0.36, 0.06, 0.16), rgb(0.3, 0.08, 0.24), rgb(0.46, 0.1, 0.12)]), rgb(0.22, 0.05, 0.08), {weed: 1}
  ),
  palmaria: tree('Antarctic dulse', 'Palmaria decipiens', 'dome', 0.25, 0.6, 1,
    evergreen([rgb(0.5, 0.08, 0.09), rgb(0.42, 0.07, 0.12)]), rgb(0.26, 0.05, 0.06), {weed: 1}
  ),
  icecrust: tree('Antarctic coralline crust', 'Clathromorphum obtectulum', 'dome', 0.4, 1.3, 1.7,
    evergreen([rgb(0.72, 0.36, 0.46), rgb(0.62, 0.34, 0.46), rgb(0.74, 0.46, 0.46)]), rgb(0.4, 0.2, 0.28), {weed: 1}
  ),
  dendrilla: tree('Antarctic yellow sponge', 'Dendrilla antarctica', 'dome', 0.25, 0.6, 0.8,
    evergreen([rgb(0.95, 0.72, 0.2), rgb(0.96, 0.8, 0.36)]), rgb(0.6, 0.42, 0.12)
  ),
  mycale: tree('Antarctic volcano sponge', 'Mycale acerata', 'dome', 0.4, 0.95, 0.95,
    evergreen([rgb(0.93, 0.84, 0.62), rgb(0.95, 0.9, 0.78)]), rgb(0.6, 0.5, 0.34)
  ),
  cactussponge: tree('Cactus sponge', 'Isodictya erinacea', 'dome', 0.25, 0.55, 0.75,
    evergreen([rgb(0.88, 0.56, 0.2), rgb(0.82, 0.46, 0.16)]), rgb(0.5, 0.3, 0.1)
  ),
  icesoftcoral: tree('Antarctic soft coral', 'Alcyonium antarcticum', 'dome', 0.12, 0.3, 0.9,
    evergreen([rgb(0.96, 0.82, 0.76), rgb(0.95, 0.68, 0.52)]), rgb(0.8, 0.6, 0.52)
  ),
  seasquirt: shrub('Warty sea squirt', 'Cnemidocarpa verrucosa', 0.12, 0.24, 0.6, evergreen([rgb(0.93, 0.86, 0.62), rgb(0.9, 0.78, 0.5)]), {
    trunk: rgb(0.6, 0.5, 0.3), solo: 0, cover: 0.3, lush: 1
  }),
  iceanemone: shrub('Antarctic anemone', 'Urticinopsis antarctica', 0.2, 0.42, 1.5, evergreen([rgb(0.93, 0.84, 0.72), rgb(0.86, 0.5, 0.36)]), {
    trunk: rgb(0.72, 0.42, 0.28), solo: 0, cover: 0.3, lush: 1
  })
};
export const LOW = {
  odontaster: flower('Antarctic red star', 'Odontaster validus', 0.05, 0.1, rgb(0.86, 0.13, 0.08), null, 'meadow'),
  brucestar: flower('Antarctic brooding star', 'Diplasterias brucei', 0.07, 0.14, rgb(0.78, 0.62, 0.42), null, 'meadow'),
  sunstar: flower('Antarctic sun star', 'Labidiaster annulatus', 0.14, 0.22, rgb(0.72, 0.36, 0.2), null, 'meadow'),
  iceurchin: flower('Antarctic sea urchin', 'Sterechinus neumayeri', 0.05, 0.08, rgb(0.5, 0.2, 0.3), null, 'meadow'),
  icefeatherstar: flower('Antarctic feather star', 'Promachocrinus kerguelensis', 0.2, 0.34, rgb(0.72, 0.5, 0.26), null, 'meadow'),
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
  /* under the water: the seals as they swim, and the leopard seal, which hunts the penguins */
  leopardseal: fish('Leopard seal', 'Hydrurga leptonyx', 3, [1, 1], rgb(0.23, 0.25, 0.28), {
    col2: rgb(0.1, 0.11, 0.13), belly: rgb(0.72, 0.74, 0.76), deep: 0.2, mk: [['p', 26, 0.045, 0.1, 0.9, -0.7, 0.3, rgb(0.1, 0.11, 0.13)]],
    alt: [4, 9], speed: 1.6
  }),
  weddellunder: fish('Weddell seal', 'Leptonychotes weddellii', 2.8, [1, 2], rgb(0.22, 0.225, 0.24), {
    col2: rgb(0.56, 0.56, 0.55), belly: rgb(0.5, 0.5, 0.5), deep: 0.27, mk: [['p', 30, 0.06, 0.12, 0.9, -0.8, 0.5, rgb(0.6, 0.6, 0.59)]],
    alt: [4, 9], speed: 1.3
  }),
  blackrockcod: fish('Black rockcod', 'Notothenia coriiceps', 0.42, [2, 5], rgb(0.15, 0.13, 0.11), {
    col2: rgb(0.3, 0.25, 0.18), belly: rgb(0.62, 0.52, 0.32), mk: [['m', 12, 0.14, 0.2, 0.85, -0.4, 0.8, 0.5, 1.7]], deep: 0.24, alt: [0.4, 1.2], speed: 0.3,
    hover: 1, rad: [3, 7], groups: [2, 3]
  }),
  emeraldrockcod: fish('Emerald rockcod', 'Trematomus bernacchii', 0.24, [4, 9], rgb(0.42, 0.34, 0.26), {
    col2: rgb(0.2, 0.15, 0.11), belly: rgb(0.8, 0.74, 0.64), mk: [['b', 0.3, 0.38, 0.1], ['b', 0.48, 0.56, 0.1], ['b', 0.66, 0.73, 0.1]], deep: 0.24,
    alt: [0.4, 1.4], speed: 0.3, hover: 1, rad: [3, 7], groups: [1, 2]
  }),
  mackerelicefish: fish('Mackerel icefish', 'Champsocephalus gunnari', 0.36, [14, 34], rgb(0.6, 0.66, 0.72), {
    col2: rgb(0.3, 0.34, 0.4), belly: rgb(0.92, 0.94, 0.95), mk: [['b', 0.32, 0.37, 0.1], ['b', 0.46, 0.51, 0.1], ['b', 0.6, 0.65, 0.1], ['b', 0.74, 0.78, 0.1]],
    deep: 0.17, alt: [2, 6], speed: 0.5, hover: 1, rad: [6, 11]
  }),
  silverfish: fish('Antarctic silverfish', 'Pleuragramma antarctica', 0.16, [150, 320], rgb(0.62, 0.62, 0.68), {
    col2: rgb(0.86, 0.84, 0.88), belly: rgb(0.95, 0.94, 0.96), mk: [['s', 0.16, 0.84, 0.1, 0.2]], deep: 0.17, alt: [4, 9], speed: 0.5, hover: 1, rad: [6, 11]
  }),
  krill: fish('Antarctic krill', 'Euphausia superba', 0.06, [260, 480], rgb(0.92, 0.42, 0.3), {
    col2: rgb(0.96, 0.6, 0.46), belly: rgb(0.96, 0.72, 0.6), deep: 0.17, alt: [4, 9], speed: 0.15, hover: 1, rad: [3, 6], groups: [2, 3]
  }),
  antarcticjelly: jelly('Antarctic jellyfish', 'Diplulmaris antarctica', 0.18, [5, 12], rgb(0.92, 0.93, 0.96), {
    stripe: rgb(0.95, 0.6, 0.34), tent: rgb(0.95, 0.9, 0.86), arm: rgb(0.96, 0.62, 0.36), alt: [3, 9]
  }),
  giantjelly: jelly('Giant Antarctic jellyfish', 'Desmonema glaciale', 0.85, [1, 2], rgb(0.62, 0.42, 0.42), {
    stripe: rgb(0.36, 0.16, 0.18), tent: rgb(0.62, 0.34, 0.32), arm: rgb(0.78, 0.5, 0.44), alt: [4, 9], long: 1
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
/* ITS SEA, that the eye dives into (REEF as the seas of kelpcoast.js and midsea.js have it; what each word means stands
   above SHELF in world.js). landFirst: the land keeps its size and the eye its way; roof: ice floats over it, which is
   painted from below too (bergs.js), and the light dances on the water between the floes (beams.js) */
export const REEF = {
  landFirst: 1,
  land: {island: 0.6, archipelago: 0.15, bay: 0.12}, /* so that the way of the eye goes over water as well */
  roof: 1,
  shelf: {out: 2.7, by: 0.24, uneven: 1.7, edge: 0.66, drop: 26},
  depth: [2.4, 17],
  slope: {from: 16, foot: 32},
  dive: {deep: 5.2, top: 3, look: 0.005, floor: 2.1},
  lid: 70, /* so many floes more over the way it swims (openWay in icecoast.js) */
  water: {a: 'blue', b: 'lagoon', t: 0.4, haze: 0.95},
  clear: 0.62,
  fall: 0.024,
  rock: rgb(0.2, 0.16, 0.12),
  life: [5, 17],
  cells: [2.4, 1.1],
  lead: [['strapweed', 2.4], ['menziesii', 2.2], ['icecrust', 0.8]],
  deep: {strapweed: 1.7, mycale: 1.6, dendrilla: 1.4, cactussponge: 1.4, icesoftcoral: 1.5},
  trees: ['iridaea', 'palmaria', 'dendrilla', 'mycale', 'cactussponge'],
  treeN: [4, 5],
  between: [
    ['iridaea', 1.1], ['palmaria', 1], ['dendrilla', 1], ['mycale', 0.5], ['cactussponge', 0.6], ['icesoftcoral', 1.2], ['seasquirt', 0.5],
    ['iceanemone', 0.5], ['odontaster', 1], ['brucestar', 0.4], ['sunstar', 0.25], ['iceurchin', 1.1], ['icefeatherstar', 0.4]
  ],
  fauna: ['weddellunder', 'leopardseal', 'antarcticjelly', 'giantjelly'],
  faunaN: [3, 4],
  shoals: ['krill', 'silverfish', 'mackerelicefish', 'blackrockcod', 'emeraldrockcod'],
  shoalN: [4, 5],
  garden: [
    [['krill'], [2, 3]], [['silverfish', 'mackerelicefish'], [2, 3]], [['blackrockcod', 'emeraldrockcod'], [7, 9]], [['weddellunder'], [1, 2]],
    [['leopardseal'], [1, 1]], [['antarcticjelly', 'giantjelly'], [3, 4]]
  ]
};
/* THE REGION, as those of BIOMES in nature.js. Its own words: colony: which penguins may have the colony of a world, and how
   often; bergs, floes: how much ice lies off its shore, from and to (more in a season that says so); snowline: from how high the
   snow lies all summer; peaks: a sea among them does not hide them (strait), but on one side the horizon is open (open: how far
   to both sides, in radians); offing: how many great bergs stand out there */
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
  peaks: {strait: 1, h: [420, 640], tree: [-90, -60], snow: [-40, 10], open: [0.95, 1.4]},
  offing: [5, 9],
  reef: REEF,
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
Leopard seal: It lies in wait at the edge of the ice for penguins that jump in. Half of what it eats is krill, sieved through its teeth.
Black rockcod: It has antifreeze in its blood. In winter it hides under stones and hardly eats, almost as if it slept.
Emerald rockcod: It has lived in water below zero for so long that it can no longer bear warmth: at six degrees it dies.
Mackerel icefish: Its blood is clear as water. It has no red cells: such cold water holds oxygen enough without them.
Antarctic silverfish: Its eggs drift up under the sea ice and hatch there, among the crystals. Nearly everything larger here eats it.
Antarctic krill: All of them together weigh as much as all people. Seals, penguins and whales live on it, and it lives on the algae under the ice.
Antarctic jellyfish: Small crustaceans often ride on its bell, dozens at a time, safe there from the fish.
Giant Antarctic jellyfish: Its bell grows a metre wide, and its tentacles trail five metres and more behind it.
Giant strap weed: Its straps are up to ten metres long and a metre wide. They lie on the bed and go to and fro with the swell.
Menzies' sour weed: It stands in thickets as kelp does elsewhere, and is full of bitter stuff, so that hardly anything eats it.
Antarctic rainbow weed: Under water its blades shimmer blue and violet, like oil on a puddle.
Antarctic dulse: It grows up in the last dark weeks under the ice, and is ready when the light comes back.
Antarctic coralline crust: A weed that has turned to stone: it grows as a pink skin over the rock, a hair's breadth a year.
Antarctic yellow sponge: It is as soft as wet wool. It makes a stuff that small crustaceans dislike, and is left alone.
Antarctic volcano sponge: It is the fastest grower among the sponges here, and smothers the others, unless a sea star eats it first.
Cactus sponge: It is full of a stuff that keeps young crustaceans from shedding their skins, and so from eating it.
Antarctic soft coral: A colony of small animals, each with eight feathered arms, that opens when the current brings food.
Warty sea squirt: It sieves its food from the water it pumps through itself. Its skin is like leather, and other animals settle on it.
Antarctic anemone: It catches jellyfish much larger than itself: several hold on to one and share it.
Antarctic red star: It eats nearly anything: algae, sponges, dung of seals. It grows so slowly that it must live for many decades.
Antarctic brooding star: The mother sits on her eggs for months and does not eat until they are small stars.
Antarctic sun star: It has forty arms or more, and holds some of them up in the current to catch krill.
Antarctic sea urchin: It wears bits of red weed as a cloak: an anemone that grabs for it is left with the weed.
Antarctic feather star: It has twenty arms, and can swim by beating them, slowly, one after the other.
Antarctic hair grass: One of the only two flowering plants of the Antarctic. As the summers grow warmer it spreads.
Antarctic pearlwort: The other flowering plant of the Antarctic. Its small cushions can be mistaken for moss.
Sickle-leaved hook-moss: Its leaves are all curved to one side. It grows in the wet, where the snow melts, in the far north as well as here.
Strict haircap: With other mosses it builds banks of peat, metres deep, that are thousands of years old and frozen inside.
Antarctic beard lichen: It grows a centimetre or less in a year, and goes on living at twenty degrees below zero.
Elegant sunburst lichen: It paints rocks orange where birds perch. It was taken up to a space station, and stayed alive outside for a year and a half.
Crisped prasiola: A green seaweed that lives on land. It grows round penguin colonies, on ground that their droppings have fed.
`;
