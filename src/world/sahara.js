// THE SAHARA: a region of its own (REGION), in two parts (PARTS, taken up by parts.js). In the one, still lakes of salt water lie
// in a sea of pale gold sand, blue, green or rose, with reeds and date palms round them (oasis.js; Ounianga in Chad, Ubari
// in Libya). In the other old sandstone stands up out of a plain of sand in towers and arches, rust in the sun and violet in the shade
// (stacks.js, paint/sandstone.js; the Ennedi and the Tassili n'Ajjer), with a few acacias; and after the rare rain it is
// green for some weeks. nature.js
// takes its kinds up into the catalogue. Where each kind was looked up: docs/RANGES.md.
import {
  rgb, crawler, cushion, evergreen, flock, flower, grass, quad, shrub, soarer, swimmer, tree
} from './kinds.js';

/* bank: it stands along the water, wherever that runs (world.js) */
export const FLORA = {
  datepalmtrue: tree('Date palm', 'Phoenix dactylifera', 'palm', 8, 17, 0.32, evergreen([rgb(0.15, 0.23, 0.11), rgb(0.17, 0.24, 0.12)]),
    rgb(0.32, 0.24, 0.165), {e: [0.3, 3.4], bank: 0.34, bloom: {summer: rgb(0.62, 0.5, 0.1), autumn: rgb(0.72, 0.27, 0.05)}}
  ),
  thebaicdoum: tree('Doum palm', 'Hyphaene thebaica', 'palm', 6, 11, 0.36, evergreen([rgb(0.19, 0.26, 0.12), rgb(0.22, 0.28, 0.15)]),
    rgb(0.2, 0.165, 0.14), {e: [0.4, 2.8], bank: 0.07}
  ),
  raddiana: tree('Saharan acacia', 'Vachellia tortilis raddiana', 'umbrella', 5, 9.5, 0.95, evergreen([rgb(0.15, 0.2,
    0.07), rgb(0.18, 0.22, 0.09)]),
    rgb(0.13, 0.09, 0.07), {solo: 1.6}
  ),
  saharancypress: tree('Saharan cypress', 'Cupressus dupreziana', 'round', 9, 17, 0.52, evergreen(rgb(0.09, 0.145,
    0.07)), rgb(0.27, 0.17, 0.12),
    {solo: 0.32}
  ),
  athel: tree('Athel tamarisk', 'Tamarix aphylla', 'round', 5, 10, 0.75, evergreen([rgb(0.2, 0.26, 0.17), rgb(0.23,
    0.27, 0.19)]), rgb(0.2, 0.15, 0.12),
    {e: [0.8, 9], solo: 0.7}
  ),
  saharanmyrtle: shrub('Saharan myrtle', 'Myrtus nivellei', 1, 2.4, 0.95, evergreen(rgb(0.09, 0.16, 0.06)), {
    bloom: {summer: rgb(0.96, 0.95, 0.9)}, solo: 0.8
  }),
  zilla: shrub('Zilla', 'Zilla spinosa', 0.5, 1.1, 1.2, evergreen(rgb(0.36, 0.41, 0.25)), {bloom: {spring: rgb(0.72,
    0.55, 0.85), autumn: rgb(0.72, 0.55, 0.85)},
    solo: 1.7})
};
export const LOW = {
  drinn: grass('Drinn', 'Stipagrostis pungens', 0.5, 1.2, {sparse: 0.42, bare: 1}),
  turgidum: grass('Desert millet', 'Panicum turgidum', 0.4, 0.9, {sparse: 0.42, bare: 1}),
  halfa: grass('Halfa grass', 'Desmostachya bipinnata', 0.35, 0.9, {where: 'shore', sparse: 0.4, bare: 1}),
  arabianrush: {name: 'Arabian rush', latin: 'Juncus rigidus', kind: 'reed', h: [0.6, 1.1], where: 'shore',
    col: {all: rgb(0.33, 0.35, 0.15), spring: rgb(0.27, 0.35, 0.12)}},
  schouwia: flower('Schouwia', 'Schouwia purpurea', 0.25, 0.6, rgb(0.78, 0.36, 0.8), ['autumn', 'spring'], 'meadow', {spike: 1}),
  moricandia: flower('Violet cabbage', 'Moricandia arvensis', 0.3, 0.6, rgb(0.6, 0.42, 0.86), ['autumn', 'winter', 'spring'], 'meadow'),
  yellowgroundsel: flower('Desert groundsel', 'Senecio flavus', 0.12, 0.3, rgb(0.97, 0.82, 0.14), ['autumn', 'winter', 'spring'], 'meadow'),
  onionweed: flower('Onion weed', 'Asphodelus tenuifolius', 0.2, 0.45, rgb(0.95, 0.9, 0.9), ['autumn', 'winter',
    'spring'], 'meadow', {spike: 1}),
  tribulus: cushion('Desert caltrop', 'Tribulus terrestris', 0.05, 0.14, rgb(0.97, 0.85, 0.2), ['autumn'], 'field'),
  colocynth: cushion('Colocynth', 'Citrullus colocynthis', 0.1, 0.24, rgb(0.72, 0.74, 0.22), null, 'field', {tint: 0.16}),
  cistanche: flower('Desert broomrape', 'Cistanche phelypaea', 0.25, 0.6, rgb(0.98, 0.84, 0.12), ['winter', 'spring'],
    'meadow', {spike: 1, rare: 0.05})
};
const PALE = rgb(0.9, 0.86, 0.78),
  INK = rgb(0.035, 0.033, 0.036);
export const FAUNA = {
  /* size: to the top of the hump. A herd of cows and their calves, with one bull */
  dromedary: quad('Dromedary', 'Camelus dromedarius', 2.1, [4, 9], 'meadow', rgb(0.6, 0.42, 0.25), rgb(0.72, 0.56, 0.38), {
    len: 0.74, deep: 0.53, hump: 0.19, neck: 0.56, head: 0.25, wool: rgb(0.3, 0.19, 0.11), groups: [1, 2], spread: 1.7,
    coats: [rgb(0.6, 0.42, 0.25), rgb(0.7, 0.55, 0.38), rgb(0.44, 0.28, 0.16)]
  }),
  dorcas: quad('Dorcas gazelle', 'Gazella dorcas', 0.6, [3, 8], 'meadow', rgb(0.6, 0.41, 0.24), PALE, {
    horn: 1, pale: 1, flank: rgb(0.36, 0.2, 0.11), legc: rgb(0.68, 0.51, 0.34), ear: 1.25, groups: [1, 2], eats: 'browse'
  }),
  scimitaroryx: quad('Scimitar-horned oryx', 'Oryx dammah', 1.15, [4, 9], 'meadow', rgb(0.8, 0.72, 0.6), rgb(0.86, 0.79, 0.68), {
    deep: 0.5, leg: 0.53, neck: 0.34, na: 0.5, head: 0.35, horn: 1, thick: 1, legc: rgb(0.8, 0.74, 0.64), mane: rgb(0.28, 0.18, 0.12),
    neckc: rgb(0.45, 0.24, 0.13), groups: [1, 1]
  }),
  aoudad: quad('Barbary sheep', 'Ammotragus lervia', 0.95, [3, 7], 'meadow', rgb(0.5, 0.32, 0.18), rgb(0.6, 0.42, 0.26), {
    deep: 0.52, neck: 0.3, na: 0.5, horn: 2, fringe: rgb(0.62, 0.45, 0.28), groups: [1, 2], eats: 'browse'
  }),
  fennec: quad('Fennec fox', 'Vulpes zerda', 0.21, [1, 3], 'meadow', rgb(0.76, 0.61, 0.42), rgb(0.86, 0.76, 0.6), {
    len: 1.3, deep: 0.42, leg: 0.5, neck: 0.28, na: 0.5, head: 0.42, brush: 1, nograze: 1, mouse: 1, ear: 2.6,
      legc: rgb(0.84, 0.73, 0.56), groups: [1, 2]
  }),
  goldenwolf: quad('African golden wolf', 'Canis lupaster', 0.45, [1, 2], 'meadow', rgb(0.55, 0.43, 0.27), rgb(0.34, 0.28, 0.21), {
    len: 1.4, deep: 0.42, leg: 0.58, neck: 0.32, na: 0.35, head: 0.36, brush: 1, nograze: 1, ear: 1.15, hunt: 1, groups: [1, 1]
  }),
  wheatear: flock('White-crowned wheatear', 'Oenanthe leucopyga', 0.29, [1, 3], INK, {
    under: INK, head: rgb(0.93, 0.92, 0.9), flightu: rgb(0.13, 0.12, 0.12), tailc: rgb(0.92, 0.91, 0.88), alt: [2, 6]
  }),
  desertsparrow: flock('Desert sparrow', 'Passer simplex', 0.23, [6, 16], rgb(0.72, 0.62, 0.48), {
    under: rgb(0.9, 0.86, 0.78), tip: rgb(0.2, 0.17, 0.14), head: rgb(0.62, 0.55, 0.47), alt: [3, 9]
  }),
  crownedsandgrouse: flock('Crowned sandgrouse', 'Pterocles coronatus', 0.55, [14, 40], rgb(0.66, 0.52, 0.34), {
    under: rgb(0.7, 0.57, 0.4), flightu: rgb(0.2, 0.17, 0.15), tip: rgb(0.15, 0.12, 0.1), head: rgb(0.7, 0.5, 0.28), alt: [8, 26]
  }),
  laughingdove: flock('Laughing dove', 'Spilopelia senegalensis', 0.42, [4, 12], rgb(0.55, 0.36, 0.29), {
    under: rgb(0.76, 0.58, 0.54), tip: rgb(0.25, 0.23, 0.24), tailc: rgb(0.44, 0.42, 0.44), alt: [4, 12]
  }),
  eurasianhoopoe: flock('Eurasian hoopoe', 'Upupa epops', 0.46, [1, 3], rgb(0.74, 0.5, 0.33), {
    under: rgb(0.78, 0.58, 0.42), flight: rgb(0.05, 0.045, 0.045), flightu: rgb(0.4, 0.38, 0.36), tailc: rgb(0.05,
      0.045, 0.045), glide: 0.1,
    alt: [3, 8]
  }),
  garganey: swimmer('Garganey', 'Spatula querquedula', 0.38, [4, 14], rgb(0.6, 0.6, 0.59), {
    col2: rgb(0.27, 0.16, 0.11), mask: rgb(0.88, 0.86, 0.82), breast: rgb(0.42, 0.29, 0.19), back: rgb(0.3, 0.26, 0.22),
      stern: rgb(0.5, 0.41, 0.3),
    bill: rgb(0.12, 0.12, 0.13), fem: rgb(0.44, 0.35, 0.25), femh: rgb(0.46, 0.38, 0.28),
    femp: {mott: rgb(0.17, 0.12, 0.08), back: rgb(0.27, 0.21, 0.15)}, feet: rgb(0.4, 0.42, 0.42)
  }),
  brownraven: soarer('Brown-necked raven', 'Corvus ruficollis', 1.12, rgb(0.05, 0.04, 0.037), {
    fr: {
      tail: 'wedge', tl: 0.19, tw: 0.055, nl: 0.07, bk: 0.052, bkw: 0.02, hl: 0.062, ar: 0.41, c1: 0.2, c2: 0.1,
        fl: 0.075, af: 0.08, hb: 0.2
    },
    n: [2, 6]
  }),
  palemartin: flock('Pale crag martin', 'Ptyonoprogne obsoleta', 0.29, [6, 18], rgb(0.5, 0.42, 0.33), {
    under: rgb(0.8, 0.7, 0.57), flightu: rgb(0.52, 0.45, 0.38), swirl: 1, glide: 0.6, alt: [6, 24]
  }),
  egyptianvulture: soarer('Egyptian vulture', 'Neophron percnopterus', 1.6, rgb(0.9, 0.87, 0.79), {
    under: rgb(0.88, 0.84, 0.75), flight: rgb(0.06, 0.055, 0.05), tip: rgb(0.06, 0.055, 0.05), head: rgb(0.88, 0.6,
      0.16), face: rgb(0.9, 0.6, 0.12),
    tailc: rgb(0.9, 0.87, 0.8), n: [1, 2]
  }),
  spinytail: crawler('Spiny-tailed lizard', 'Uromastyx acanthinura', 0.42, [1, 3], rgb(0.5, 0.36, 0.13), {
    laid: 'ashore', folk: 'landiguana', on: 'dry', groups: [1, 2], often: 0.5, back2: rgb(0.24, 0.19, 0.12), blotch: rgb(0.62, 0.42, 0.12),
    crest: rgb(0.5, 0.36, 0.13), head: rgb(0.11, 0.095, 0.08)
  })
};
/* LAKES, each of a colour (lagoons, in altiplano.js, says what the words mean). Where the water is fresh enough reeds stand in
   it; in the rose one, four times as salt as the sea, live a small shrimp and what colours it */
const LAKES = {
  blue: {title: 'Lake in the sand', still: 0.6, weight: 2.2, ground: {shoal: rgb(0.22, 0.5, 0.52), brine: rgb(0.05,
    0.25, 0.38), water: rgb(0.012, 0.09, 0.17), own: -0.4}},
  green: {title: 'The green lake', still: 0.6, weight: 1.7, ground: {shoal: rgb(0.36, 0.56, 0.34), brine: rgb(0.13, 0.4,
    0.26), water: rgb(0.02, 0.15, 0.1), own: -0.3}},
  rose: {title: 'The rose lake', still: 0.6, weight: 1.2, ground: {shoal: rgb(0.8, 0.5, 0.42), brine: rgb(0.6, 0.27,
    0.25), water: rgb(0.2, 0.065, 0.07), own: 0.26}}
};
const DRY = {grassA: rgb(0.83, 0.67, 0.46), grassB: rgb(0.76, 0.55, 0.34)};
/* oasis: its dunes stand round lakes (oasis.js); stacks: the shapes of land with towers of rock (stacks.js), and
   ground.rock3 and varnish the
   other colours of that rock (paint/sandstone.js); ripples: the wind's ripples on the sand near the eye (paint.js) */
export const REGION = {
  title: 'The Sahara',
  where: 'the Sahara',
  weight: 1.3,
  lean: 0.65, dry: 1, inland: 1, apart: 1, oasis: 1, pools: 1, stacks: ['plain', 'hills', 'river'], ripples: 1,
  seasons: {winter: 2, spring: 2, summer: 1, autumn: 2},
  season: {
    winter: {name: 'winter', away: ['garganey', 'whitestork']},
    spring: {name: 'spring'},
    summer: {
      name: 'high summer', sky: {noon: 1.6},
      away: ['flamingo', 'stilt', 'whitestork', 'garganey', 'greenwinged', 'littleegret', 'swallow', 'beeeater']
    },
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
  low: ['drinn', 'turgidum', 'halfa', 'reed', 'arabianrush', 'schouwia', 'moricandia', 'yellowgroundsel', 'onionweed',
    'tribulus', 'colocynth', 'cistanche'],
  flowerN: [4, 6],
  fauna: ['dromedary', 'dorcas', 'scimitaroryx', 'ostrich', 'aoudad', 'fennec', 'goldenwolf', 'flamingo', 'whitestork',
    'littleegret', 'coot', 'greenwinged', 'garganey',
    'lappetvulture', 'egyptianvulture', 'brownraven', 'spinytail'],
  faunaN: [6, 8],
  smallLife: ['stilt', 'crownedsandgrouse', 'laughingdove', 'desertsparrow', 'wheatear', 'eurasianhoopoe', 'palemartin',
    'swallow', 'beeeater'],
  smallN: [4, 6]
};
/* the two lands of rock have their light and their rain alike */
const ROCKS = {
    always: ['raddiana'],
    season: {
      winter: {name: 'winter'},
      spring: {name: 'spring'},
      summer: {name: 'high summer', sky: {noon: 1.6}, away: ['swallow', 'beeeater']},
      autumn: {name: 'after the rain', sky: {storm: 2.5, rain: 3}, ground: {grassA: rgb(0.66, 0.54, 0.37), grassB: rgb(0.79, 0.62, 0.44)}}
    }
  },
  OF_THE_LAKES = ['datepalmtrue', 'reed', 'arabianrush', 'halfa', 'cistanche', 'flamingo', 'stilt', 'littleegret',
    'coot', 'greenwinged', 'garganey', 'whitestork'],
  OF_THE_TASSILI = ['saharancypress', 'saharanmyrtle', 'oleander', 'moricandia', 'spinytail'],
  OF_THE_ENNEDI = ['scimitaroryx', 'ostrich'];
/* where in it (parts.js says what the words mean) */
export const PARTS = [
  {
    key: 'lakes', where: 'the lakes of Ounianga and Ubari', layouts: ['dunes'], inland: 1,
    own: {always: ['datepalmtrue'], lagoons: LAKES, treeN: [1, 2], shrubN: [1, 2]},
    not: [...OF_THE_TASSILI, ...OF_THE_ENNEDI, 'aoudad', 'palemartin', 'lappetvulture', 'raddiana', 'schouwia',
      'yellowgroundsel', 'onionweed', 'tribulus']
  },
  {
    key: 'tassili', where: "the Tassili n'Ajjer, in Algeria", layouts: ['plain', 'hills', 'river'], inland: 1, own: ROCKS,
    not: [...OF_THE_LAKES, ...OF_THE_ENNEDI, 'thebaicdoum']
  },
  {
    key: 'ennedi', where: 'the Ennedi, in Chad', layouts: ['plain', 'hills', 'river'], inland: 1, own: ROCKS,
    not: [...OF_THE_LAKES, ...OF_THE_TASSILI]
  }
];
export const LORE = `
Date palm: It stands, people say here, with its feet in water and its head in fire. They dust its flowers by hand, as was done four thousand years ago.
Doum palm: Few palms branch; this one forks again and again. Its brown fruits taste of gingerbread, and lay in the tombs of the pharaohs.
Saharan acacia: One stood alone in the Ténéré, with no other tree for some hundreds of kilometres, until a lorry ran into it in 1973.
Saharan cypress: Some two hundred old trees are left in the wild, some of them older than two thousand years. Their roots live on water from a wetter time.
Athel tamarisk: Its twigs sweat out salt, which draws damp from the air at night. Sand gathers round it, until it stands on a hill of its own.
Saharan myrtle: It grows only on a few high plateaus of the central Sahara, in the shade of the rocks. The Tuareg use its leaves as medicine.
Zilla: It is all thorns and pale lilac flowers. Camels chew it whole.
Drinn: It holds the sand of the dunes with long roots. In lean years the Tuareg gathered its seeds for flour.
Desert millet: Its tufts can live through years of drought. The seeds are still eaten as porridge at the desert's edge.
Halfa grass: The Egyptians twisted it into ropes and mats. It roots so deep that a field is hardly ever rid of it.
Arabian rush: It stands with its feet in water too salt for most plants. People weave their mats of it.
Schouwia: After good rain it covers whole valleys in violet. Camels that graze it can go for months without drinking.
Violet cabbage: It is a wild cousin of the cabbage. In a hot summer it makes small white flowers in place of its large violet ones.
Desert groundsel: It comes up after a shower, flowers, sets seed and is gone within weeks.
Onion weed: Its leaves are hollow like an onion's. It lives for one spring only.
Desert caltrop: Its fruits have hard spines that stick to feet and to tyres, and so it has travelled round the world.
Colocynth: A bitter wild cousin of the watermelon. Its dry fruits roll before the wind and scatter their seeds.
Desert broomrape: It has no green leaf at all. It takes its food from the roots of salt bushes.
Dromedary: None is wild: each has an owner, whose brand it wears, though it may roam for months alone. It can drink a hundred litres in some ten minutes.
Dorcas gazelle: It can live its whole life without drinking, on the water in leaves and pods. When it sees danger it bounces on stiff legs.
Scimitar-horned oryx: It died out in the wild around the year 2000. Since 2016 herds bred in zoos have been set free again in Chad.
Barbary sheep: Neither quite sheep nor quite goat. Without a bush to hide behind it stands stock still, and is the colour of the rock.
Fennec fox: The smallest of the foxes, with the largest ears for its size. They hear a beetle under the sand, and let out the heat.
African golden wolf: Until 2015 it was taken for a jackal. Its genes showed that it is nearer to the wolf.
White-crowned wheatear: It nests in walls and holes in the rock, and lays a little path of stones before its door. The Tuareg hold that it brings good luck.
Desert sparrow: The cock is pale grey as the sand is pale gold. It nests in palms and in the walls of wells.
Crowned sandgrouse: Flocks fly to water every morning, over tens of kilometres. The cock soaks the feathers of his belly and carries the water to his chicks.
Laughing dove: Its call is a low bubbling laugh. It lives in every oasis, close to people.
Eurasian hoopoe: It raises its crest as it lands. In the Quran it is the hoopoe that brings Solomon news of the Queen of Sheba.
Garganey: Hundreds of thousands cross the whole Sahara twice a year, to winter by the lakes south of it. The lakes on the way are a rest for a few.
Brown-necked raven: It follows caravans and herds, and lives where hardly another bird can.
Pale crag martin: It sails along the rock face all day for insects, and glues its cup of mud under a ledge.
Egyptian vulture: It breaks ostrich eggs by throwing stones at them, one of the few birds that use a tool.
Spiny-tailed lizard: It eats plants, and is dark in the morning and pale at noon. In its burrow it bars the way with its spiny tail.
`;
export const PLACE = {
  name: 'The Sahara', at: [21.5, 13], good: [1820, 1869, 1802, 1822, 1828],
  story: 'Some eight thousand years ago this was grassland with lakes, and people painted cattle and giraffes on the rocks. | ' +
    'Hardly any rain falls at Ounianga. Its lakes are fed from below, by water that has lain in the rock since that green time.'
};
