// THE MEDITERRANEAN UNDER THE SURFACE: meadows of Neptune grass, rock grown over with seaweed, sponges and gorgonians, and
// the fish of that sea. nature.js takes its kinds up into the catalogue, and gives REEF to its region (mediterranean).
import {rgb, tree, shrub, evergreen, grass, cushion, flower, fish, glider, jelly} from './kinds.js';

export const FLORA = {
  /* weed: a seaweed, for the lists of the panel (ui.js) */
  goldenwrack: tree('Rainbow wrack', 'Ericaria selaginoides', 'dome', 0.35, 0.8, 1.2, evergreen([rgb(0.5, 0.42, 0.13), rgb(0.42, 0.44, 0.17), rgb(0.34, 0.42, 0.34)]),
    rgb(0.32, 0.24, 0.1), {weed: 1}
  ),
  feathwrack: tree('Bushy wrack', 'Cystoseira foeniculacea', 'dome', 0.4, 0.95, 0.9, evergreen([rgb(0.46, 0.36, 0.12), rgb(0.54, 0.44, 0.16)]),
    rgb(0.3, 0.22, 0.1), {weed: 1}
  ),
  violetfan: tree('Violescent sea fan', 'Paramuricea clavata', 'fan', 0.5, 1.1, 1.15,
    evergreen([rgb(0.62, 0.1, 0.32), rgb(0.7, 0.16, 0.3), rgb(0.86, 0.6, 0.16)]), rgb(0.36, 0.06, 0.18)
  ),
  yellowfan: tree('Yellow sea fan', 'Eunicella cavolini', 'fan', 0.3, 0.65, 1.1, evergreen(rgb(0.95, 0.66, 0.14)), rgb(0.6, 0.4, 0.1)),
  whitefan: tree('White sea fan', 'Eunicella singularis', 'fan', 0.4, 0.8, 0.7, evergreen(rgb(0.86, 0.87, 0.78)), rgb(0.6, 0.6, 0.52)),
  redcoral: tree('Precious red coral', 'Corallium rubrum', 'dome', 0.2, 0.42, 1.2, evergreen(rgb(0.86, 0.07, 0.06)), rgb(0.5, 0.04, 0.04), {
    bloom: {all: rgb(0.98, 0.86, 0.84)}
  }),
  corallinerock: tree('Coralline rock', 'Lithophyllum stictiforme', 'dome', 0.7, 1.9, 1.6,
    evergreen([rgb(0.62, 0.3, 0.44), rgb(0.52, 0.3, 0.46), rgb(0.6, 0.4, 0.4)]), rgb(0.36, 0.2, 0.28),
    {weed: 1}
  ),
  cushioncoral: tree('Cushion coral', 'Cladocora caespitosa', 'dome', 0.25, 0.55, 1.7, evergreen([rgb(0.54, 0.44, 0.26), rgb(0.46, 0.44, 0.28)]),
    rgb(0.36, 0.28, 0.18)
  ),
  antlersponge: tree('Common antler sponge', 'Axinella polypoides', 'fan', 0.35, 0.8, 0.9, evergreen(rgb(0.98, 0.64, 0.12)), rgb(0.7, 0.42, 0.1)),
  stonysponge: tree('Stony sponge', 'Petrosia ficiformis', 'dome', 0.25, 0.55, 1.6, evergreen([rgb(0.5, 0.3, 0.4), rgb(0.6, 0.44, 0.46)]),
    rgb(0.34, 0.2, 0.26)
  ),
  bathsponge: tree('Bath sponge', 'Spongia officinalis', 'dome', 0.2, 0.42, 1.3, evergreen([rgb(0.14, 0.13, 0.14), rgb(0.3, 0.27, 0.24)]),
    rgb(0.2, 0.17, 0.14)
  ),
  goldentube: tree('Golden sponge', 'Aplysina aerophoba', 'dome', 0.2, 0.4, 1.3, evergreen(rgb(0.96, 0.78, 0.14)), rgb(0.7, 0.54, 0.1)),
  snakelocks: shrub('Snakelocks anemone', 'Anemonia viridis', 0.16, 0.34, 2, evergreen([rgb(0.42, 0.6, 0.3), rgb(0.56, 0.52, 0.4)]), {
    trunk: rgb(0.44, 0.34, 0.24), solo: 0, cover: 0.3, lush: 1
  }),
  spiralworm: shrub('Spiral fan worm', 'Sabella spallanzanii', 0.25, 0.45, 1.2, evergreen([rgb(0.93, 0.82, 0.62), rgb(0.86, 0.6, 0.4)]), {
    trunk: rgb(0.56, 0.48, 0.36), solo: 0, cover: 0.3, lush: 1
  }),
  penshell: tree('Rough pen shell', 'Pinna rudis', 'dome', 0.2, 0.32, 0.55, evergreen([rgb(0.56, 0.42, 0.28), rgb(0.46, 0.36, 0.28)]),
    rgb(0.4, 0.3, 0.2)
  )
};
export const LOW = {
  posidonia: grass('Neptune grass', 'Posidonia oceanica', 0.55, 1.15, {col: rgb(0.1, 0.33, 0.09), where: 'field'}),
  peacockstail: cushion("Peacock's tail", 'Padina pavonica', 0.08, 0.16, rgb(0.86, 0.8, 0.62), null, 'field'),
  redrockweed: cushion('Red encrusting alga', 'Peyssonnelia squamaria', 0.05, 0.12, rgb(0.6, 0.14, 0.14), null, 'field'),
  purpleurchinmed: flower('Purple stony urchin', 'Paracentrotus lividus', 0.07, 0.14, rgb(0.34, 0.14, 0.36), null, 'meadow'),
  redseastar: flower('Mediterranean red sea star', 'Echinaster sepositus', 0.07, 0.13, rgb(0.92, 0.2, 0.06), null, 'meadow')
};
const ink = rgb(0.05, 0.05, 0.07),
  gold = rgb(0.98, 0.78, 0.14);
export const FAUNA = {
  /* in clouds over the rock and at the edge of the meadow */
  damselmed: fish('Mediterranean damselfish', 'Chromis chromis', 0.11, [110, 220], rgb(0.2, 0.15, 0.13), {
    belly: rgb(0.32, 0.26, 0.24), finc: rgb(0.14, 0.1, 0.1), tail: rgb(0.1, 0.08, 0.08), mk: [['s', 0.2, 0.76, 0.2, 0.1, rgb(0.42, 0.34, 0.26)]],
    deep: 0.44, alt: [2, 7], speed: 0.5, hover: 1, rad: [5, 10], groups: [2, 3]
  }),
  seaperch: fish('Swallowtail sea perch', 'Anthias anthias', 0.16, [60, 140], rgb(0.98, 0.42, 0.42), {
    col2: gold, belly: rgb(0.98, 0.68, 0.66), finc: rgb(0.98, 0.6, 0.4), tail: rgb(0.98, 0.56, 0.44),
    mk: [['s', 0.02, 0.24, 0.12, 0.09], ['s', 0.03, 0.24, -0.24, 0.08]], deep: 0.38, alt: [1.5, 4], speed: 0.6, hover: 1, rad: [4, 8],
    groups: [1, 2]
  }),
  bogue: fish('Bogue', 'Boops boops', 0.2, [140, 300], rgb(0.5, 0.58, 0.5), {
    col2: rgb(0.86, 0.74, 0.3), belly: rgb(0.92, 0.94, 0.94), finc: rgb(0.7, 0.72, 0.66),
    mk: [['s', 0.16, 0.8, 0.42, 0.05], ['s', 0.16, 0.8, 0.16, 0.05], ['s', 0.16, 0.78, -0.1, 0.05]], deep: 0.23, alt: [3, 8], speed: 0.8
  }),
  salema: fish('Salema', 'Sarpa salpa', 0.3, [45, 120], rgb(0.62, 0.68, 0.7), {
    col2: gold, belly: rgb(0.9, 0.93, 0.93), finc: rgb(0.6, 0.62, 0.56), tail: rgb(0.5, 0.54, 0.52),
    mk: [
      ['s', 0.14, 0.8, 0.74, 0.07], ['s', 0.12, 0.82, 0.5, 0.07], ['s', 0.12, 0.82, 0.26, 0.07], ['s', 0.12, 0.82, 0.02, 0.07],
      ['s', 0.13, 0.8, -0.22, 0.07], ['s', 0.16, 0.76, -0.46, 0.06]
    ],
    deep: 0.34, alt: [1.5, 3], speed: 0.7, groups: [2, 3]
  }),
  saddled: fish('Saddled bream', 'Oblada melanura', 0.24, [40, 110], rgb(0.5, 0.58, 0.64), {
    col2: ink, belly: rgb(0.9, 0.93, 0.95), mk: [['b', 0.7, 0.735, 0, rgb(0.96, 0.96, 0.95)], ['b', 0.735, 0.79, 0]], deep: 0.33, alt: [4, 9],
    speed: 0.8, groups: [1, 2]
  }),
  twobanded: fish('Two-banded sea bream', 'Diplodus vulgaris', 0.25, [14, 45], rgb(0.62, 0.64, 0.56), {
    col2: ink, belly: rgb(0.88, 0.9, 0.86), finc: rgb(0.5, 0.5, 0.44),
    mk: [
      ['b', 0.2, 0.27, 0.03], ['b', 0.72, 0.79, 0], ['s', 0.3, 0.7, 0.55, 0.05, rgb(0.86, 0.72, 0.3)], ['s', 0.3, 0.7, 0.25, 0.05, rgb(0.86, 0.72, 0.3)],
      ['s', 0.3, 0.7, -0.05, 0.05, rgb(0.86, 0.72, 0.3)]
    ],
    deep: 0.44, alt: [1.5, 3], speed: 0.6, hover: 1, rad: [4, 8], groups: [2, 3]
  }),
  whitebream: fish('White sea bream', 'Diplodus sargus', 0.3, [3, 9], rgb(0.7, 0.73, 0.73), {
    col2: rgb(0.26, 0.27, 0.28), belly: rgb(0.92, 0.93, 0.93), finc: rgb(0.4, 0.4, 0.42), tail: rgb(0.46, 0.46, 0.48),
    mk: [['b', 0.26, 0.29, 0.02], ['b', 0.38, 0.41, 0.02], ['b', 0.5, 0.53, 0.01], ['b', 0.62, 0.65, 0], ['b', 0.75, 0.8, 0, ink]], deep: 0.48,
    alt: [1.5, 4], speed: 0.6, hover: 1, rad: [6, 11], groups: [2, 3]
  }),
  gilthead: fish('Gilthead sea bream', 'Sparus aurata', 0.4, [2, 6], rgb(0.6, 0.66, 0.7), {
    col2: gold, belly: rgb(0.92, 0.94, 0.95), mk: [['b', 0.09, 0.125, 0], ['p', 1, 0.26, 0.21, 0.21, 0.45, 0.45, rgb(0.2, 0.18, 0.2)]], deep: 0.38,
    alt: [1.5, 3], speed: 0.7, groups: [1, 2]
  }),
  dentex: fish('Common dentex', 'Dentex dentex', 0.7, [2, 7], rgb(0.36, 0.5, 0.62), {
    belly: rgb(0.86, 0.8, 0.8), finc: rgb(0.6, 0.5, 0.56), mk: [['p', 16, 0.05, 0.2, 0.75, 0, 0.8, rgb(0.12, 0.2, 0.36)]], deep: 0.36, alt: [4, 9],
    speed: 0.8
  }),
  /* the wrasses and the painted ones */
  rainbowwrasse: fish('Mediterranean rainbow wrasse', 'Coris julis', 0.18, [8, 24], rgb(0.16, 0.36, 0.36), {
    col2: rgb(0.99, 0.46, 0.08), belly: rgb(0.93, 0.94, 0.9), finc: rgb(0.5, 0.6, 0.5), mk: [['s', 0.03, 0.8, 0.18, 0.18], ['s', 0.24, 0.44, -0.12, 0.14, ink]],
    deep: 0.2, alt: [1.5, 3], speed: 0.6, hover: 1, rad: [4, 9], groups: [2, 4]
  }),
  ornatewrasse: fish('Ornate wrasse', 'Thalassoma pavo', 0.18, [10, 30], rgb(0.4, 0.66, 0.24), {
    col2: rgb(0.1, 0.56, 0.86), belly: rgb(0.56, 0.76, 0.36), finc: rgb(0.2, 0.6, 0.8), tail: rgb(0.3, 0.66, 0.6),
    mk: [
      ['h', 0.17, rgb(0.96, 0.4, 0.2)], ['b', 0.3, 0.33, 0.01], ['b', 0.4, 0.43, 0.01], ['b', 0.5, 0.53, 0], ['b', 0.6, 0.63, 0], ['b', 0.7, 0.73, 0],
      ['p', 1, 0.3, 0.48, 0.48, 0.8, 0.8, ink]
    ],
    deep: 0.27, alt: [1.5, 4], speed: 0.6, hover: 1, rad: [4, 8], groups: [2, 4]
  }),
  peacockwrasse: fish('East Atlantic peacock wrasse', 'Symphodus tinca', 0.3, [1, 3], rgb(0.36, 0.56, 0.36), {
    col2: rgb(0.2, 0.4, 0.9), belly: rgb(0.86, 0.84, 0.5), finc: rgb(0.4, 0.56, 0.66),
    mk: [['p', 24, 0.05, 0.2, 0.8, -0.5, 0.7], ['s', 0.12, 0.78, 0.3, 0.1, rgb(0.86, 0.3, 0.2)]], deep: 0.32, alt: [1.2, 3], speed: 0.6, hover: 1,
    rad: [5, 9], groups: [2, 4]
  }),
  paintedcomber: fish('Painted comber', 'Serranus scriba', 0.24, [1, 1], rgb(0.78, 0.56, 0.42), {
    col2: rgb(0.3, 0.12, 0.08), belly: rgb(0.6, 0.72, 0.9), finc: rgb(0.86, 0.6, 0.3), tail: rgb(0.95, 0.72, 0.24),
    mk: [['b', 0.3, 0.35, 0.02], ['b', 0.42, 0.47, 0.01], ['b', 0.54, 0.6, 0], ['b', 0.66, 0.71, 0], ['h', 0.1, rgb(0.92, 0.5, 0.2)]], deep: 0.32,
    alt: [1.2, 2.5], speed: 0.4, hover: 1, rad: [3, 6], groups: [2, 4]
  }),
  redmullet: fish('Striped red mullet', 'Mullus surmuletus', 0.24, [4, 12], rgb(0.93, 0.46, 0.34), {
    col2: gold, belly: rgb(0.98, 0.86, 0.8), mk: [['s', 0.1, 0.8, 0.3, 0.08, rgb(0.62, 0.12, 0.1)], ['s', 0.12, 0.8, -0.02, 0.07], ['s', 0.12, 0.78, -0.3, 0.06]],
    deep: 0.25, alt: [0.7, 1.4], speed: 0.4, hover: 1, rad: [4, 7], groups: [1, 2]
  }),
  brownmeagre: fish('Brown meagre', 'Sciaena umbra', 0.4, [5, 16], rgb(0.34, 0.25, 0.17), {
    belly: rgb(0.6, 0.5, 0.34), finc: rgb(0.86, 0.66, 0.2), tail: rgb(0.66, 0.5, 0.2), mk: [['s', 0.6, 0.78, -0.6, 0.06, rgb(0.96, 0.95, 0.9)]], deep: 0.4,
    alt: [1.2, 2.5], speed: 0.3, hover: 1, rad: [3, 6], groups: [1, 2]
  }),
  goldengrouper: fish('Golden grouper', 'Epinephelus costae', 0.7, [1, 1], rgb(0.56, 0.46, 0.34), {
    col2: gold, belly: rgb(0.7, 0.62, 0.5), mk: [['m', 1, 0.34, 0.5, 0.62, 0.2, 0.2, 0.6, 1.25]], deep: 0.32, alt: [1.5, 3], speed: 0.6, hover: 1, rad: [6, 11],
    groups: [1, 2]
  }),
  seabass: fish('European sea bass', 'Dicentrarchus labrax', 0.6, [4, 12], rgb(0.42, 0.5, 0.54), {
    belly: rgb(0.92, 0.94, 0.94), finc: rgb(0.5, 0.56, 0.58), deep: 0.24, alt: [3, 7], speed: 0.8
  }),
  medcuttle: fish('Common cuttlefish', 'Sepia officinalis', 0.3, [1, 2], rgb(0.5, 0.38, 0.26), {
    col2: rgb(0.94, 0.88, 0.76), belly: rgb(0.86, 0.8, 0.7), finc: rgb(0.8, 0.7, 0.56), mk: [['v', 10, 0.4, 0.92], ['p', 10, 0.1, 0.42, 0.9, 0.05, 0.8]],
    deep: 0.3, alt: [1.2, 2.5], speed: 0.3, hover: 1, rad: [3, 6], groups: [1, 2]
  }),
  monkseal: fish('Mediterranean monk seal', 'Monachus monachus', 2.4, [1, 1], rgb(0.2, 0.16, 0.13), {
    col2: rgb(0.66, 0.6, 0.5), belly: rgb(0.62, 0.56, 0.46), deep: 0.28, alt: [3, 8], speed: 1.5
  }),
  stingraymed: glider('Common stingray', 'Dasyatis pastinaca', 0.7, [1, 2], rgb(0.4, 0.36, 0.26), {belly: rgb(0.92, 0.9, 0.86), alt: [1, 2.5]}),
  eaglemed: glider('Common eagle ray', 'Myliobatis aquila', 1.1, [2, 6], rgb(0.26, 0.21, 0.17), {belly: rgb(0.9, 0.88, 0.84), alt: [3, 7]}),
  friedegg: jelly('Fried egg jellyfish', 'Cotylorhiza tuberculata', 0.3, [5, 14], rgb(0.95, 0.88, 0.62), {
    wart: rgb(0.95, 0.6, 0.12), arm: rgb(0.62, 0.42, 0.86), alt: [4, 9]
  })
};

/* THE SEA: as `reef` of tropical in nature.js, where every name in it is said. No reef of coral: rock, and meadows of
   Neptune grass on the sand between (lead: they are on the bed of every shore here) */
export const REEF = {
  layouts: ['bay', 'island', 'archipelago', 'coast'],
  less: 0.32,
  land: {archipelago: 0.1, island: 0.55, bay: 0.4},
  shelf: {out: 5.2, uneven: 3.4},
  depth: [1.4, 12],
  slope: {from: 9.5, foot: 30},
  water: {a: 'blue', b: 'lagoon', t: 0.4, haze: 1.05},
  rock: rgb(0.12, 0.15, 0.08),
  high: 7,
  cells: [2.5, 1.12],
  lead: [['posidonia', 2.2], ['corallinerock', 0.95]],
  deep: {posidonia: 0.7, violetfan: 2, redcoral: 1.2, whitefan: 1.6, antlersponge: 1.5},
  trees: ['goldenwrack', 'feathwrack', 'violetfan', 'whitefan', 'stonysponge', 'cushioncoral'],
  treeN: [5, 6],
  between: [
    ['goldenwrack', 1.5], ['feathwrack', 1.1], ['violetfan', 1.2], ['yellowfan', 1], ['whitefan', 0.7], ['redcoral', 0.5], ['antlersponge', 0.7],
    ['stonysponge', 0.5], ['bathsponge', 0.4], ['goldentube', 0.6], ['snakelocks', 0.7], ['spiralworm', 0.6], ['cushioncoral', 0.4],
    ['penshell', 0.3], ['peacockstail', 1], ['redrockweed', 0.8], ['yellowzoanthid', 0.5], ['purpleurchinmed', 0.5], ['redseastar', 0.3],
    ['purplestar', 0.15], ['longspine', 0.2]
  ],
  meadow: 'posidonia',
  mostGrass: 2600,
  fauna: ['loggerhead', 'monkseal', 'eaglemed', 'grouper', 'friedegg', 'amberjack'],
  faunaN: [4, 6],
  shoals: ['salema', 'bogue', 'damselmed', 'saddled', 'dentex', 'yellowmouth', 'twobanded'],
  shoalN: [5, 7],
  garden: [
    [['damselmed', 'seaperch'], [8, 10]], [['salema', 'bogue', 'saddled'], [6, 8]], [['twobanded', 'brownmeagre', 'redmullet'], [6, 8]],
    [['yellowmouth', 'amberjack', 'dentex'], [1, 2]], [['ornatewrasse', 'rainbowwrasse'], [6, 8]],
    [['peacockwrasse', 'paintedcomber', 'whitebream', 'gilthead'], [9, 11]], [['grouper', 'goldengrouper', 'medcuttle', 'seabass'], [5, 7]],
    [['loggerhead', 'stingraymed', 'eaglemed', 'monkseal', 'friedegg'], [3, 4]]
  ]
};
export const LORE = `
Rainbow wrack: Under water it shimmers blue and green. Lift it out and it is plain brown.
Bushy wrack: It grows like a small fir on rock in quiet, sunny water. Young fish hide in it by the hundred.
Violescent sea fan: It grows about as fast as a fingernail. A fan a metre high may be more than fifty years old.
Yellow sea fan: It holds its branches across the current and lets the sea bring its food. Spiny lobsters shelter below.
White sea fan: It is the one sea fan here with algae in its skin, so it stands in the light. It looks like a candelabra.
Precious red coral: It has been fished for jewels since the Stone Age. Legend made it the blood of Medusa.
Coralline rock: It is a seaweed as hard as stone. Layer on layer, over thousands of years, it builds banks full of holes to live in.
Cushion coral: It is the only reef builder of this sea. Some of its banks are thousands of years old.
Common antler sponge: It looks like an antler painted orange. A small yellow anemone often covers it.
Stony sponge: It is purple in the light and white in caves. A spotted sea slug eats nothing else.
Bath sponge: Greek divers went down for it with a flat stone in their arms. Homer has the gods wash with it.
Golden sponge: It turns from yellow to black in the air within minutes. It keeps bacteria that help defend it.
Snakelocks anemone: It hardly ever pulls in its arms. A small crab and a goby live among them unharmed.
Spiral fan worm: A shadow is enough, and the whole crown is gone into its tube. It strains its food from the water.
Rough pen shell: It stands on its point, held by silky threads, and its shell is set with rows of scales. Its great cousin, the noble pen shell, has nearly died out since 2016.
Neptune grass: It is no seaweed but a plant with flowers and fruit. One meadow off Formentera may be a hundred thousand years old.
Peacock's tail: It is one of the few brown seaweeds with chalk in it. It curls like a paper cone.
Red encrusting alga: It lives where other weeds have too little light. It helps to build the coralline rock of this sea.
Purple stony urchin: It grinds a hollow into the rock to sit in. It wears shells and bits of weed on its spines.
Mediterranean red sea star: It moves about ten centimetres in a minute. Its skin feels like soft leather.
Mediterranean damselfish: The young are a shining electric blue. The male guards his nest and flicks his fins at intruders.
Swallowtail sea perch: Each cloud has a few males with long fins and many females. When the male is lost, a female takes his place.
Bogue: It stays near the floor by day and comes up at night. Its Greek name means ox-eye.
Salema: It grazes the meadows like a herd of sheep. The Romans are said to have eaten it for the dreams it gives.
Saddled bream: It hangs in the light near the surface. The black saddle by its tail is edged in white.
Two-banded sea bream: It follows red mullets and picks up what they dig out. Schools of it hang over every rock.
White sea bream: It eats urchins, and so keeps the rock from being grazed bare. Large ones are wary.
Gilthead sea bream: A bar of gold runs between its eyes. It begins life as a male and later becomes a female.
Common dentex: It hunts squid and fish along the rocks. Its long front teeth never quite fit in its mouth.
Mediterranean rainbow wrasse: It sleeps buried in the sand. The orange zigzag belongs to the males, which were females first.
Ornate wrasse: It loves warm water, and moves north as the sea warms. The males wear a blue collar.
East Atlantic peacock wrasse: The male builds a nest of seaweed and fans the eggs in it. He is gaudiest in spring.
Painted comber: The marks on its head look like writing. It is male and female at once.
Striped red mullet: It feels for food in the sand with two barbels under its chin. Rich Romans paid its weight in silver.
Brown meagre: It drums with its swim bladder, loudest on summer evenings. By day it rests in a shady group.
Golden grouper: A gold patch spreads on the side of the grown ones. It hunts more in open water than its dusky cousin.
European sea bass: It hunts in the surf, where the foam hides it. The Romans called it the wolf.
Common cuttlefish: It has three hearts and blue-green blood. It changes its pattern in less than a second.
Mediterranean monk seal: Fewer than a thousand are left. It once lay on open beaches, and now has its pups in sea caves.
Common stingray: It lies on the sand under a thin layer of its own dusting. It stings only when trodden on.
Common eagle ray: It flies through the water on two wings and digs for shellfish. It sometimes leaps clear of the sea.
Fried egg jellyfish: Its sting is hardly felt. Small fish travel under the bell as under an umbrella.
`;
