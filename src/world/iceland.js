// ICELAND: a region of its own (REGION), in three parts (PARTS). A shield of ice lies white and level over everything, dark
// table mountains before it (icecaps.js); under them old lava that the moss has made into a field of cushions, grey and
// green (lava.js, mosslava.js), black sand, wide grey rivers that part and meet again, a lagoon with ice adrift in it.
// Hardly a tree stands there, so the colour lies on the ground: the acid green of the grass, lupins in blue sheets in June, dwarf
// birch and willow red and gold in September. nature.js takes its kinds up into the catalogue. Where each was looked up:
// docs/RANGES.md.
import {
  rgb, shrub, deciduous, cushion, flower, grass, crawler, quad, wader, swimmer, flock, soarer
} from './kinds.js';

export const FLORA = {
  /* the downy birch of the north: no wood but a thicket, many crooked stems, seldom higher than two men */
  mountainbirch: shrub('Mountain birch', 'Betula pubescens', 1.3, 2.9, 0.85,
    deciduous(rgb(0.17, 0.31, 0.07), [rgb(0.85, 0.58, 0.08), rgb(0.8, 0.45, 0.06), rgb(0.88, 0.68, 0.14)]), {solo: 1.6}
  ),
  woollywillow: shrub('Woolly willow', 'Salix lanata', 0.4, 1.1, 1.35,
    deciduous(rgb(0.27, 0.34, 0.24), [rgb(0.82, 0.66, 0.16), rgb(0.72, 0.6, 0.22)]), {solo: 4, rock: 0.5}
  )
};
const SUMMER = ['summer'],
  WARM = ['summer', 'autumn'];
export const LOW = {
  /* it came from Alaska in 1945 to hold the blown soil, and has not stopped since */
  nootkalupin: flower('Nootka lupin', 'Lupinus nootkatensis', 0.45, 0.85, rgb(0.3, 0.24, 0.8), SUMMER, 'field', {
    spike: 1, tint: 0.42, rare: 0.04, along: 6, hues: [rgb(0.17, 0.16, 0.8), rgb(0.22, 0.24, 0.88), rgb(0.3, 0.2, 0.78), rgb(0.16, 0.16, 0.66)]
  }),
  gardenangelica: flower('Garden angelica', 'Angelica archangelica', 0.9, 1.7, rgb(0.72, 0.82, 0.36), SUMMER, 'shore'),
  lymegrass: grass('Lyme grass', 'Leymus arenarius', 0.6, 1.2, {
    col: {summer: rgb(0.3, 0.42, 0.33), autumn: rgb(0.6, 0.53, 0.3), winter: rgb(0.62, 0.55, 0.37)}, where: 'shore'
  }),
  redfescue: grass('Red fescue', 'Festuca rubra', 0.14, 0.32, {
    col: {summer: rgb(0.24, 0.38, 0.06), autumn: rgb(0.62, 0.47, 0.17), winter: rgb(0.6, 0.5, 0.3)}, sparse: 0.3
  }),
  arcticthyme: cushion('Arctic thyme', 'Thymus praecox', 0.04, 0.09, rgb(0.56, 0.17, 0.52), SUMMER, 'meadow', {tint: 0.05}),
  grassofparnassus: flower('Grass of Parnassus', 'Parnassia palustris', 0.12, 0.28, rgb(0.96, 0.96, 0.93), WARM, 'shore')
};
const WHITE = rgb(0.94, 0.94, 0.93),
  BLACK = rgb(0.035, 0.035, 0.04),
  ORANGE = rgb(0.92, 0.3, 0.05),
  GREY = rgb(0.72, 0.73, 0.75);
export const FAUNA = {
  /* small, stout, thick of neck and mane; a herd has every colour a horse can have */
  icelandichorse: quad('Icelandic horse', 'Equus caballus', 1.36, [5, 11], 'meadow', rgb(0.3, 0.13, 0.055), rgb(0.42, 0.22, 0.1), {
    len: 1.24, deep: 0.55, neck: 0.47, na: 0.74, head: 0.43, mane: rgb(0.62, 0.48, 0.3), tail: 1, muz: rgb(0.13, 0.1, 0.085), groups: [1, 2],
    coats: [
      rgb(0.3, 0.13, 0.055), rgb(0.24, 0.085, 0.035), rgb(0.075, 0.055, 0.048), rgb(0.58, 0.42, 0.24), rgb(0.42, 0.4, 0.39), rgb(0.17, 0.09, 0.05),
      rgb(0.74, 0.71, 0.66)
    ],
    /* the hair of each: flaxen on a chestnut, black on a bay or a dun */
    manes: [
      rgb(0.66, 0.52, 0.33), rgb(0.045, 0.04, 0.04), rgb(0.05, 0.045, 0.045), rgb(0.09, 0.07, 0.055), rgb(0.6, 0.59, 0.57), rgb(0.74, 0.7, 0.62),
      rgb(0.82, 0.79, 0.73)
    ]
  }),
  /* two in three of Iceland's are of the blue morph: brown as peat all year, and black against the snow */
  bluefox: quad('Arctic fox', 'Vulpes lagopus', 0.32, [1, 2], 'meadow', rgb(0.17, 0.125, 0.095), rgb(0.23, 0.18, 0.14), {
    len: 1.42, deep: 0.56, leg: 0.42, neck: 0.24, na: 0.3, head: 0.36, brush: 1, ear: 0.62, snub: 0.4, thick: 1, nograze: 1, mouse: 1, hunt: 1, groups: [1, 1]
  }),
  /* the puffin three times over: before its burrow in the turf, on the sea, and on the wing between the two */
  puffinstanding: crawler('Atlantic puffin', 'Fratercula arctica', 0.27, [9, 18], BLACK, {
    laid: 'ashore', folk: 'puffin', on: 'turf', lands: ['coast', 'bay'], groups: [2, 3], pairs: 0.3, under: WHITE, head: GREY, bill: ORANGE, feet: ORANGE,
    when: SUMMER
  }),
  puffinafloat: swimmer('Atlantic puffin', 'Fratercula arctica', 0.28, [5, 14], BLACK, {
    col2: rgb(0.8, 0.81, 0.83), crown: BLACK, neckc: BLACK, breast: WHITE, back: BLACK, stern: BLACK, bill: ORANGE, feet: ORANGE, needs: 'sea', when: SUMMER
  }),
  puffin: flock('Atlantic puffin', 'Fratercula arctica', 0.55, [8, 24], BLACK, {
    under: WHITE, head: GREY, flightu: rgb(0.3, 0.3, 0.32), tailc: BLACK, bill: ORANGE, alt: [3, 12], needs: 'sea', when: SUMMER
  }),
  greatskua: soarer('Great skua', 'Stercorarius skua', 1.35, rgb(0.21, 0.145, 0.095), {n: [1, 3], tip: rgb(0.8, 0.77, 0.7), when: SUMMER}),
  greyseal: crawler('Grey seal', 'Halichoerus grypus', 2.1, [2, 5], rgb(0.1, 0.1, 0.1), {
    laid: 'ashore', on: 'rocks', lands: ['coast', 'bay'], groups: [1, 1], often: 0.6, col2: rgb(0.27, 0.26, 0.24), blotch: rgb(0.035, 0.035, 0.035), stout: 1.1, tall: 0.24
  }),
  harbourseal: crawler('Harbour seal', 'Phoca vitulina', 1.5, [3, 8], rgb(0.17, 0.155, 0.135), {
    laid: 'ashore', on: 'shingle', lands: ['coast', 'bay', 'lakes'], groups: [1, 2], often: 0.8, col2: rgb(0.36, 0.33, 0.28), blotch: rgb(0.06, 0.055, 0.05), stout: 1.05,
    tall: 0.24
  }),
  barrowsgoldeneye: swimmer("Barrow's goldeneye", 'Bucephala islandica', 0.48, [3, 10], WHITE, {
    col2: rgb(0.07, 0.05, 0.13), back: rgb(0.045, 0.045, 0.05), cheek: WHITE, stern: rgb(0.08, 0.08, 0.085), bill: rgb(0.06, 0.06, 0.06),
    feet: rgb(0.85, 0.55, 0.12), eye: rgb(0.9, 0.75, 0.1), fem: rgb(0.42, 0.41, 0.41), femh: rgb(0.2, 0.12, 0.075), femb: rgb(0.75, 0.5, 0.1)
  }),
  redneckedphalarope: swimmer('Red-necked phalarope', 'Phalaropus lobatus', 0.185, [4, 16], rgb(0.3, 0.3, 0.32), {
    col2: rgb(0.24, 0.24, 0.27), breast: rgb(0.58, 0.2, 0.08), back: rgb(0.2, 0.18, 0.16), bill: BLACK, feet: rgb(0.2, 0.22, 0.24), when: SUMMER
  }),
  blacktailedgodwit: wader('Black-tailed godwit', 'Limosa limosa', 0.42, [2, 8], rgb(0.5, 0.2, 0.075), {
    col2: rgb(0.68, 0.6, 0.5), legc: rgb(0.1, 0.1, 0.1), bill: rgb(0.8, 0.48, 0.3), hab: 'shore', prim: BLACK, when: SUMMER
  }),
  icelandicredwing: flock('Redwing', 'Turdus iliacus', 0.34, [6, 20], rgb(0.25, 0.19, 0.12), {
    under: rgb(0.8, 0.76, 0.66), lining: rgb(0.6, 0.2, 0.08), tailc: rgb(0.2, 0.16, 0.11), bill: rgb(0.7, 0.55, 0.2), alt: [3, 12], when: WARM
  })
};
/* icecap: the ice on its horizon (icecaps.js): how wide, as a bearing, and how high, from and to; steam: how often steam
   stands over hot ground. ground.moss: the lava lies under moss, dry and wet (mosslava.js). The other words: nature.js,
   galapagos.js (lava), aotearoa.js (braids, folk) and patagonia.js (lagoons, growlers) */
const LAVA_SAND = rgb(0.07, 0.072, 0.08);
export const REGION = {
  title: 'Iceland',
  where: 'Iceland',
  weight: 1.3,
  lean: 0.35, apart: 1, icecap: {wide: [1.5, 2.1], high: [300, 370], steam: 0.6}, air: 0.5, folk: 1, braids: 44,
  seasons: {summer: 3.2, autumn: 2.2, winter: 1.5},
  season: {
    summer: {name: 'the light summer', sky: {night: 0}, looks: {azure: 1.5, golden: 1.8, rose: 1.3, silver: 1.3}},
    autumn: {
      name: 'September', looks: {golden: 2, silver: 1.8, azure: 1.4, ember: 0.4, rose: 0.8},
      ground: {
        grassA: rgb(0.27, 0.29, 0.07), grassB: rgb(0.35, 0.28, 0.08), moss: rgb(0.35, 0.38, 0.22), moss2: rgb(0.29, 0.34, 0.075)
      },
      away: ['tern', 'whimbrel', 'kittiwake', 'commonmurre']
    },
    winter: {
      name: 'winter', snow: 0.75, ice: 1.1, sky: {noon: 0, snow: 1.3, night: 2}, looks: {rose: 2.2, silver: 1.8, azure: 1.2, golden: 0.8},
      away: [
        'tern', 'whimbrel', 'europeangoldenplover', 'pinkfoot', 'greylag', 'redthroated', 'redshank', 'dunlin', 'gannet', 'kittiwake', 'commonmurre',
        'ringedplover', 'humpback', 'minke'
      ]
    }
  },
  layouts: {coast: 2, bay: 1, lakes: 2, river: 1.4, plain: 2, hills: 1.8, wetland: 0.8},
  titles: {
    coast: 'Black shore', bay: 'Black bay', lakes: 'Lake among the lava', river: 'River from the ice', plain: 'Field of moss and lava',
    hills: 'Green hills under the ice', wetland: 'Bog of cotton grass'
  },
  hill: [7, 14],
  /* the sand ends low, and moss and sedge come down to it (bank, of the ground: mosslava.js) */
  banks: {sand: [0.06, 0.8], grass: [0.18, 0.7]},
  sky: {noon: 0.3, grey: 0.9, mist: 0.8, rain: 0.8, storm: 0.9, night: 0.8, before: 1.2, behind: 1.2},
  sunTop: 30,
  ground: {
    sand: LAVA_SAND, rock: rgb(0.1, 0.1, 0.112), rock2: rgb(0.17, 0.14, 0.125), block: rgb(0.075, 0.075, 0.085),
    lava: rgb(0.045, 0.045, 0.052), lava2: rgb(0.1, 0.085, 0.08), moss: rgb(0.34, 0.39, 0.23), moss2: rgb(0.25, 0.38, 0.07), bed: rgb(0.03, 0.05, 0.06),
    grassA: rgb(0.17, 0.32, 0.045), grassB: rgb(0.29, 0.39, 0.075), bank: rgb(0.2, 0.29, 0.08), veil: 0.12, cushions: 0.05, water: rgb(0.012, 0.06, 0.085)
  },
  lava: {
    share: {plain: 0.52, hills: 0.3, coast: 0.3, bay: 0.34, lakes: 0.3}, sands: [[1, LAVA_SAND]], blocks: [120, 24], shallow: 0.8
  },
  lagoons: {
    silt: {weight: 1, layouts: ['river'], ground: {brine: rgb(0.27, 0.3, 0.31), water: rgb(0.05, 0.065, 0.075), own: 0.45}},
    clear: {weight: 1, layouts: ['lakes', 'plain', 'hills', 'wetland']}
  },
  far: [2, 4],
  cover: 0.14,
  woodAt: 0.62,
  boulders: 40,
  wind: 1.35,
  trees: [],
  treeN: [0, 0],
  shrubs: ['mountainbirch', 'dwarfbirch', 'woollywillow', 'tealeafwillow', 'arcticwillow', 'crowberry', 'bogbilberry'],
  alwaysShrubs: ['dwarfbirch', 'woollywillow'],
  shrubN: [4, 6],
  /* groups of its own shrubs by the way of the eye, and heaps of stones (bareland.js) */
  near: {
    plain: [
      {key: 'dwarfbirch', groups: [12, 15], n: [5, 11], wide: 13, room: 1.4, from: 8, to: 36},
      {key: 'woollywillow', groups: [9, 12], n: [4, 8], wide: 12, room: 1.7, from: 8, to: 38},
      {key: 'crowberry', groups: [9, 12], n: [5, 11], wide: 12, room: 1.2, from: 8, to: 30}
    ],
    hills: [
      {key: 'dwarfbirch', groups: [12, 15], n: [5, 11], wide: 13, room: 1.4, from: 8, to: 36},
      {key: 'woollywillow', groups: [9, 12], n: [4, 8], wide: 12, room: 1.7, from: 8, to: 38},
      {key: 'crowberry', groups: [9, 12], n: [5, 11], wide: 12, room: 1.2, from: 8, to: 30}
    ],
    lakes: [
      {key: 'woollywillow', groups: [12, 15], n: [4, 8], wide: 12, room: 1.7, from: 8, to: 38},
      {key: 'tealeafwillow', groups: [6, 9], n: [3, 7], wide: 12, room: 2, from: 9, to: 40},
      {key: 'dwarfbirch', groups: [8, 10], n: [5, 11], wide: 13, room: 1.4, from: 8, to: 36}
    ],
    river: [
      {key: 'woollywillow', groups: [12, 15], n: [4, 8], wide: 12, room: 1.7, from: 8, to: 38},
      {key: 'tealeafwillow', groups: [6, 9], n: [3, 7], wide: 12, room: 2, from: 9, to: 40}
    ]
  },
  blocks: {plain: 13, hills: 36, lakes: 18, river: 21},
  low: [
    'redfescue', 'sedge', 'lymegrass', 'nootkalupin', 'gardenangelica', 'cottongrass', 'scheuchzer', 'arcticthyme', 'avens', 'mosscampion', 'riverbeauty',
    'cranesbill', 'marshmarigold', 'buttercup', 'thrift', 'bistort', 'grassofparnassus', 'heather', 'fringemoss', 'saxifrage'
  ],
  alwaysLow: {summer: ['redfescue', 'nootkalupin'], autumn: ['redfescue', 'sedge'], winter: ['redfescue', 'lymegrass']},
  flowerN: [1, 2],
  fauna: [
    'icelandichorse', 'reindeer', 'bluefox', 'whooper', 'pinkfoot', 'greylag', 'tern', 'puffin', 'puffinafloat', 'eider', 'harlequin', 'greatskua',
    'gyrfalcon', 'raven', 'eagle', 'redthroated', 'gannet', 'humpback', 'minke',
    /* laid on the shore (ashore.js), in the order in which they choose their places */
    'puffinstanding', 'harbourseal', 'greyseal'
  ],
  faunaN: [6, 9],
  smallLife: [
    'europeangoldenplover', 'whimbrel', 'blacktailedgodwit', 'oystercatcher', 'redshank', 'dunlin', 'purplesandpiper', 'ringedplover', 'rockptarmigan',
    'snowptarmigan', 'redneckedphalarope', 'barrowsgoldeneye', 'longtail', 'kittiwake', 'fulmar', 'commonmurre', 'snowbunting', 'icelandicredwing'
  ],
  smallN: [5, 7]
};
/* where in it (parts.js says what the words mean) */
export const PARTS = [
  {
    key: 'south', where: 'the south coast of Iceland', weight: 2, layouts: ['coast', 'bay', 'plain', 'hills', 'river'],
    not: ['reindeer', 'barrowsgoldeneye', 'longtail']
  },
  /* the lagoon where the greatest of the glaciers ends; reindeer live in this quarter alone */
  {
    key: 'east', where: 'the east of Iceland, under Vatnajökull', layouts: ['lakes', 'river', 'plain', 'hills', 'wetland'],
    not: ['barrowsgoldeneye', 'eagle', 'nootkalupin'],
    titles: {lakes: 'Glacier lagoon'},
    own: {
      growlers: [18, 32], calved: [9.5, 1.7], lava: {share: {plain: 0.36, hills: 0.2}, sands: [[1, LAVA_SAND]], blocks: [60, 60]},
      lagoons: {
        glacial: {weight: 1, layouts: ['lakes'], ground: {brine: rgb(0.33, 0.47, 0.51), water: rgb(0.05, 0.12, 0.14), own: 0.6}},
        silt: {weight: 1, layouts: ['river'], ground: {brine: rgb(0.27, 0.3, 0.31), water: rgb(0.05, 0.065, 0.075), own: 0.45}},
        clear: {weight: 1, layouts: ['plain', 'hills', 'wetland']}
      }
    }
  },
  {
    key: 'north', where: 'Mývatn and the north of Iceland', layouts: ['lakes', 'hills', 'plain', 'wetland', 'river'], inland: 1,
    not: ['reindeer', 'eagle', 'eider', 'gannet', 'humpback', 'minke', 'puffin', 'puffinafloat', 'puffinstanding', 'harbourseal', 'greyseal', 'thrift',
      'kittiwake', 'fulmar', 'commonmurre', 'purplesandpiper']
  }
];
export const LORE = `
Mountain birch: When people came, birch covered a quarter of Iceland or more. Sheep and axes left a hundredth, and it is slowly coming back.
Woolly willow: Its leaves are felted silver on both sides, against the wind and the cold. In May its fat golden catkins feed the first bumblebees.
Nootka lupin: It was brought from Alaska in 1945 to hold the blown soil. It feeds the ground with nitrogen, and has since spread wherever no one asked it.
Garden angelica: The Vikings ate it as a vegetable and carried it abroad to sell. It flowers once, after some years, and dies.
Lyme grass: Its roots hold the black sand together, and the dunes grow with it. Its grain was once ground for bread.
Red fescue: It is the grass of the old hayfields and of the turf that houses were roofed with. Its fine roots hold the thin soil together.
Arctic thyme: It lies flat on warm gravel and scents it. Icelanders pick it for tea.
Grass of Parnassus: It is no grass. Drops that shine like nectar on its false stamens draw flies, which find that they are dry.
Icelandic horse: It has a gait that few others have, the tölt, so smooth that a rider need not spill a full cup. A horse that leaves Iceland may never come back.
Atlantic puffin: It can carry a dozen small fish at a time, held crosswise in its bill. The bright plates of the bill fall off after the summer, and it winters out at sea.
Great skua: It chases other birds, as large as gannets, until they give up their fish. Near its nest it dives at the heads of people.
Grey seal: Its Latin name means hook-nosed pig of the sea. The bull has the long nose, and weighs far more than the cow.
Barrow's goldeneye: In Europe it breeds in Iceland alone, most of all at Mývatn, where it nests in holes in the lava. The rest of its kind live in North America.
Red-necked phalarope: She is the brighter one, and he sits on the eggs. It spins round on the water to draw up its food.
Black-tailed godwit: A pair winter apart, often in different countries, and come back to the same nest within days of each other.
Redwing: It sings through the light night from the top of a low birch. In autumn it crosses the open ocean to Britain and Ireland.
`;
export const PLACE = {
  name: 'Iceland', at: [64.8, -18.5], good: [2124, 2113, 2114, 2120, 2117],
  story: 'Here a ridge that runs down the middle of the Atlantic stands out of the sea. Iceland grows wider by some two centimetres a year. | ' +
    'About a tenth of it lies under ice. Volcanoes break out below that, and their meltwater has spread the black plains of the south.'
};
