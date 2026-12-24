// THE NAMIB: the sand sea and the gravel plains of Namibia, the oldest desert there is. Its dunes are a shape of land of
// their own (dunes.js); its quiver trees, dead camelthorns, weavers' nests and welwitschias are painted by dryland.js.
import {rgb, tree, shrub, evergreen, flower, cushion, grass, quad, flock, soarer, wader} from './kinds.js';

const PALE = rgb(0.92, 0.9, 0.86),
  dog = {len: 1.36, deep: 0.42, leg: 0.58, neck: 0.3, na: 0.5, head: 0.36, brush: 1, nograze: 1};

export const FLORA = {
  camelthorn: tree(
    'Camelthorn', 'Vachellia erioloba', 'umbrella', 6, 11, 0.8, {dry: rgb(0.22, 0.24, 0.1), wet: rgb(0.17, 0.25, 0.08)}, rgb(0.13, 0.095,
      0.075),
    {solo: 0.75}
  ),
  deadthorn: tree('Dead camelthorn', 'Vachellia erioloba', 'snag', 4, 8, 0.7, null, rgb(0.085, 0.062, 0.055), {trunk2: rgb(0.2, 0.14,
    0.11)}),
  quivertree: tree('Quiver tree', 'Aloidendron dichotomum', 'quiver', 3, 6.5, 0.72, evergreen(rgb(0.25, 0.34, 0.25)), rgb(0.62, 0.45,
    0.26), {
    solo: 1.5, bloom: {dry: rgb(0.95, 0.76, 0.12)}
  }),
  shepherdstree: tree("Shepherd's tree", 'Boscia albitrunca', 'round', 3, 5, 0.62, evergreen(rgb(0.29, 0.34, 0.18)), rgb(0.72, 0.68, 0.6),
    {solo: 0.8}),
  nara: shrub('!Nara', 'Acanthosicyos horridus', 0.9, 1.5, 1.9, evergreen(rgb(0.24, 0.34, 0.1)), {solo: 1.3}),
  dollarbush: shrub('Dollar bush', 'Tetraena stapffii', 0.4, 0.8, 1.2, evergreen(rgb(0.36, 0.42, 0.18)), {solo: 1.6}),
  pencilbush: shrub('Pencil bush', 'Arthraerua leubnitziae', 0.4, 0.8, 1.3, evergreen(rgb(0.36, 0.38, 0.22)), {solo: 1.4}),
  trumpetthorn: shrub(
    'Three-thorn', 'Rhigozum trichotomum', 0.6, 1.2, 1.1, {dry: rgb(0.33, 0.28, 0.2), wet: rgb(0.27, 0.33, 0.17)}, {solo: 0.8,
      bloom: {wet: PALE}}
  ),
  damaraspurge: shrub('Damara milkbush', 'Euphorbia damarana', 1, 2, 1.25, evergreen(rgb(0.36, 0.41, 0.27)), {solo: 0.9}),
  welwitschia: shrub('Welwitschia', 'Welwitschia mirabilis', 0.4, 0.75, 5, evergreen(rgb(0.27, 0.36, 0.16)), {solo: 1.8})
};
FLORA.welwitschia.trunk = rgb(0.3, 0.22, 0.15);
export const LOW = {
  /* they stand by themselves on bare ground, in drifts (drifts, below): gold in the dry winter, and silver at the tips */
  bushmangrass: grass('Tall bushman grass', 'Stipagrostis ciliata', 0.5, 1, {
    col: {dry: rgb(0.86, 0.66, 0.3), wet: rgb(0.66, 0.64, 0.3)}, bare: 1, sparse: 0.95
  }),
  silkygrass: grass('Silky bushman grass', 'Stipagrostis uniplumis', 0.4, 0.85, {
    col: {dry: rgb(0.9, 0.74, 0.42), wet: rgb(0.72, 0.68, 0.36)}, bare: 1, sparse: 0.95
  }),
  dubbeltjie: cushion("Zeyher's devil's thorn", 'Tribulus zeyheri', 0.08, 0.18, rgb(0.97, 0.84, 0.16), ['wet'], 'field'),
  goldencleome: flower('Yellow mouse-whiskers', 'Cleome foliosa', 0.3, 0.7, rgb(0.96, 0.82, 0.2), ['wet'], 'meadow', {spike: 1}),
  desertsesame: flower('Desert sesame', 'Sesamum capense', 0.4, 0.9, rgb(0.78, 0.42, 0.66), ['wet'], 'meadow', {spike: 1}),
  desertrose: flower('Desert rose', 'Hermannia stricta', 0.2, 0.45, rgb(0.86, 0.36, 0.42), ['wet'], 'meadow'),
  duikerroot: cushion("Duiker's root", 'Grielum sinuatum', 0.05, 0.12, rgb(0.98, 0.9, 0.36), ['wet'], 'field'),
  whitegazania: flower('White gazania', 'Gazania jurineifolia', 0.08, 0.18, rgb(0.95, 0.92, 0.85), ['wet'], 'meadow'),
  vermeerbos: flower('Vermeerbos', 'Geigeria ornativa', 0.12, 0.3, rgb(0.95, 0.74, 0.1), ['wet'], 'meadow'),
  duneparsley: cushion('Dune succulent', 'Trianthema hereroensis', 0.08, 0.22, rgb(0.72, 0.4, 0.5), null, 'field', {tint: 0.3}),
  iceplant: cushion('Giant ice plant', 'Mesembryanthemum guerichianum', 0.08, 0.2, rgb(0.93, 0.91, 0.84), null, 'field', {tint: 0.2}),
  krantzaloe: flower('Sand aloe', 'Aloe asperifolia', 0.4, 0.8, rgb(0.86, 0.32, 0.2), ['dry'], 'meadow', {spike: 1}),
  hereroaloe: flower('Herero aloe', 'Aloe hereroensis', 0.5, 0.9, rgb(0.92, 0.46, 0.2), ['dry'], 'meadow', {spike: 1})
};
export const FAUNA = {
  gemsbok: quad('Gemsbok', 'Oryx gazella', 1.2, [3, 9], 'meadow', rgb(0.5, 0.4, 0.32), rgb(0.58, 0.48, 0.39), {
    deep: 0.5, leg: 0.53, neck: 0.36, na: 0.55, head: 0.35, horn: 1, ear: 0.95, thick: 1, legc: rgb(0.84, 0.81, 0.76), mane: rgb(0.05,
      0.045, 0.045),
    flank: rgb(0.05, 0.045, 0.045), belly: PALE, groups: [1, 2], shift: {dry: {eats: 'browse'}}
  }),
  springbok: quad('Springbok', 'Antidorcas marsupialis', 0.76, [8, 18], 'meadow', rgb(0.58, 0.37, 0.21), PALE, {
    horn: 1, pale: 1, flank: rgb(0.2, 0.09, 0.045), legc: rgb(0.74, 0.6, 0.46), groups: [1, 2], shift: {dry: {eats: 'browse'}}
  }),
  mountainzebra: quad("Hartmann's mountain zebra", 'Equus zebra', 1.4, [4, 9], 'meadow', rgb(0.82, 0.78, 0.7), rgb(0.06, 0.05, 0.05), {
    len: 1.08, deep: 0.48, neck: 0.48, na: 0.7, head: 0.42, ear: 1.35, mane: rgb(0.08, 0.08, 0.08), tail: 1, mark: 'stripe', groups: [1, 1]
  }),
  batearedfox: quad('Bat-eared fox', 'Otocyon megalotis', 0.35, [2, 4], 'meadow', rgb(0.36, 0.29, 0.21), rgb(0.5, 0.43, 0.32), {
    ...dog, len: 1.4, deep: 0.46, leg: 0.48, ear: 1.7, legc: rgb(0.07, 0.06, 0.055), groups: [1, 1]
  }),
  ludwigsbustard: wader("Ludwig's bustard", 'Neotis ludwigii', 0.85, [1, 4], rgb(0.34, 0.24, 0.16), {
    col2: rgb(0.9, 0.88, 0.82), legc: rgb(0.62, 0.58, 0.42), hab: 'meadow', two: 'belly', neckc: rgb(0.32, 0.23, 0.18),
    face: rgb(0.34, 0.27, 0.23), bill: rgb(0.5, 0.48, 0.42), spangle: rgb(0.72, 0.6, 0.44), streak: rgb(0.16, 0.11, 0.08)
  }),
  lappetvulture: soarer('Lappet-faced vulture', 'Torgos tracheliotos', 2.7, rgb(0.14, 0.1, 0.08), {
    under: rgb(0.16, 0.12, 0.1), flight: rgb(0.07, 0.06, 0.05), head: rgb(0.7, 0.42, 0.36), face: rgb(0.7, 0.42, 0.36), bill: rgb(0.42,
      0.38, 0.26),
    n: [1, 3]
  }),
  chantinggoshawk: soarer('Pale chanting goshawk', 'Melierax canorus', 1.1, rgb(0.5, 0.52, 0.55), {
    under: rgb(0.76, 0.77, 0.79), flightu: rgb(0.92, 0.92, 0.92), tip: rgb(0.06, 0.06, 0.07), bill: rgb(0.85, 0.32, 0.18), n: [1, 2]
  }),
  sandgrouse: flock('Namaqua sandgrouse', 'Pterocles namaqua', 0.52, [12, 34], rgb(0.5, 0.42, 0.28), {
    under: rgb(0.42, 0.33, 0.25), tip: rgb(0.17, 0.14, 0.12), head: rgb(0.62, 0.5, 0.28), alt: [12, 30]
  }),
  sociableweaver: flock('Sociable weaver', 'Philetairus socius', 0.27, [30, 80], rgb(0.5, 0.4, 0.28), {
    under: rgb(0.72, 0.62, 0.48), bill: rgb(0.55, 0.6, 0.66), glide: 0.1, swirl: 1, alt: [3, 9]
  }),
  piedcrow: flock('Pied crow', 'Corvus albus', 0.95, [2, 6], rgb(0.035, 0.035, 0.045), {
    under: PALE, lining: rgb(0.05, 0.05, 0.06), head: rgb(0.035, 0.035, 0.045), tailc: rgb(0.035, 0.035, 0.045), flight: rgb(0.03, 0.03,
      0.04), flightu: rgb(0.09, 0.09, 0.1), alt: [8, 22]
  }),
  palewinged: flock('Pale-winged starling', 'Onychognathus nabouroup', 0.42, [8, 22], rgb(0.04, 0.045, 0.07), {
    flight: rgb(0.78, 0.6, 0.36), flightu: rgb(0.85, 0.7, 0.48), swirl: 1, alt: [8, 24]
  }),
  rockmartin: flock('Rock martin', 'Ptyonoprogne fuligula', 0.3, [6, 16], rgb(0.38, 0.3, 0.23), {
    under: rgb(0.68, 0.52, 0.38), flightu: rgb(0.42, 0.35, 0.3), swirl: 1, glide: 0.6, alt: [6, 22]
  }),
  egyptianfreetail: flock('Egyptian free-tailed bat', 'Tadarida aegyptiaca', 0.3, [12, 30], rgb(0.19, 0.15, 0.12), {
    flight: rgb(0.1, 0.085, 0.075), swirl: 1, alt: [14, 40], groups: [1, 2]
  })
};
export const REGION = {
  lean: 0.7, dry: 1, inland: 1,
  /* what gives the eye something to hold on bare land (bareland.js): its grass stands in drifts, along the foot of the dunes
     and in the runnels; groups of its own plants are set by the way of the eye; and blocks of dark dolerite lie in heaps */
  drifts: 1,
  near: {
    plain: [
      {key: 'welwitschia', groups: [7, 9], n: [2, 6], wide: 15, room: 4.5, from: 9, to: 34},
      {key: 'pencilbush', groups: [8, 11], n: [4, 9], wide: 16, room: 2.6, from: 9, to: 42},
      {key: 'camelthorn', groups: [3, 4], n: [1, 3], wide: 20, room: 11, from: 20, to: 60}
    ],
    hills: [
      {key: 'quivertree', groups: [13, 15], n: [3, 7], wide: 16, room: 5, from: 11, to: 44, high: 1},
      {key: 'damaraspurge', groups: [6, 8], n: [2, 5], wide: 12, room: 3, from: 9, to: 40}
    ],
    dunes: [
      {key: 'nara', groups: [4, 6], n: [2, 5], wide: 13, room: 3.5, from: 10, to: 44},
      {key: 'dollarbush', groups: [4, 6], n: [3, 6], wide: 14, room: 2.6, from: 9, to: 40}
    ]
  },
  blocks: {hills: 26, plain: 5},
  bold: 1.45,
  inselbergs: {plain: 7, hills: 4},
  title: 'The Namib',
  where: 'the Namib, Namibia',
  weight: 0.6,
  seasons: {dry: 3, wet: 1.4},
  season: {
    dry: {name: 'dry season'},
    wet: {
      name: 'after the rains', sky: {rain: 2.5, storm: 2, grey: 2},
      ground: {grassA: rgb(0.62, 0.55, 0.4), grassB: rgb(0.66, 0.53, 0.38), tufts: rgb(0.56, 0.56, 0.26)}
    }
  },
  layouts: {dunes: 3.4, plain: 1, hills: 1.1},
  titles: {dunes: 'Sand sea', plain: 'Gravel plains', hills: 'Stony hills'},
  /* where the gravel plain ends the sand sea begins: its dunes stand on the horizon */
  rim: ['plain'],
  hill: [8, 16],
  looks: {golden: 2, ember: 1.5, rose: 1.4, silver: 0.8, azure: 0.5},
  sky: {noon: 0.6, mist: 1, grey: 0.15, rain: 0.2, storm: 0.3, night: 1.2},
  ground: {
    sand: rgb(0.74, 0.58, 0.42), rock: rgb(0.34, 0.22, 0.16), rock2: rgb(0.44, 0.3, 0.22),
    grassA: rgb(0.82, 0.68, 0.45), grassB: rgb(0.77, 0.58, 0.38),
    dune: rgb(0.8, 0.44, 0.2), dune2: rgb(0.62, 0.23, 0.08), pan: rgb(0.84, 0.79, 0.71),
    /* the colour of its drifts of grass from afar; of its blocks */
    tufts: rgb(0.92, 0.68, 0.27), block: rgb(0.25, 0.165, 0.125)
  },
  grounds: {
    plain: {pave: rgb(0.27, 0.18, 0.145), sand: rgb(0.76, 0.64, 0.5), grassA: rgb(0.88, 0.8, 0.6), grassB: rgb(0.82, 0.68, 0.48)},
    hills: {sand: rgb(0.52, 0.38, 0.28), rock: rgb(0.62, 0.46, 0.36), rock2: rgb(0.72, 0.55, 0.43), grassA: rgb(0.74, 0.62, 0.42),
      grassB: rgb(0.6, 0.42, 0.28)}
  },
  far: [0, 2],
  cover: 0.16,
  woodAt: 0.6,
  boulders: 18,
  wind: 0.8,
  /* the sand sea lies low, the plains higher, the stony hills at the foot of the escarpment: what keeps to which */
  stands: {dunes: 0.1, plain: 0.5, hills: 0.9},
  belts: {
    camelthorn: [0, 0.6], quivertree: [0.8, 1], shepherdstree: [0, 1], nara: [0, 0.2], dollarbush: [0, 0.6], pencilbush: [0.4, 0.6],
    welwitschia: [0.4, 0.6], damaraspurge: [0.4, 1], trumpetthorn: [0.4, 1], waitabit: [0.8, 1], hereroaloe: [0.4, 1], krantzaloe: [0.4,
      0.6],
    duneparsley: [0, 0.2], mountainzebra: [0.4, 1], palewinged: [0.8, 1], rockmartin: [0.4, 1], sociableweaver: [0, 0.6],
    ludwigsbustard: [0.4, 0.6], batearedfox: [0, 0.6]
  },
  panTree: 'deadthorn',
  trees: ['camelthorn', 'quivertree', 'shepherdstree'],
  treeN: [2, 3],
  shrubs: ['nara', 'dollarbush', 'waitabit', 'pencilbush', 'trumpetthorn', 'damaraspurge', 'welwitschia'],
  shrubN: [2, 4],
  low: [
    'bushmangrass', 'silkygrass', 'dubbeltjie', 'goldencleome', 'desertsesame', 'desertrose', 'duikerroot', 'whitegazania', 'vermeerbos',
    'duneparsley', 'iceplant', 'krantzaloe', 'hereroaloe'
  ],
  flowerN: [3, 5],
  fauna: [
    'gemsbok', 'springbok', 'mountainzebra', 'ostrich', 'jackal', 'batearedfox', 'ludwigsbustard', 'secretarybird', 'lappetvulture',
    'chantinggoshawk', 'vulture', 'egyptianfreetail'
  ],
  faunaN: [6, 8],
  smallLife: ['sociableweaver', 'sandgrouse', 'piedcrow', 'palewinged', 'rockmartin', 'capedove', 'littleswift', 'guineafowl'],
  smallN: [3, 5]
};
export const LORE = `
Camelthorn: Its roots go down sixty metres for water. The pods lie on the ground all winter and feed half the animals of the land.
Dead camelthorn: It died some seven hundred years ago, when the dunes cut off its river. It is too dry here for wood to rot.
Quiver tree: An aloe as tall as a house. The San made quivers for their arrows of its hollow branches.
Shepherd's tree: White in the trunk and green in the worst of droughts. No tree known has deeper roots.
Black thorn: Its thorns are hooked, in pairs, and let nothing go. In spring it is white with flowers before it has a leaf.
!Nara: A melon without leaves: its green stems and thorns do the work. People have lived off its fruit here for thousands of years.
Dollar bush: Its leaves are round and thick as coins, and turn their edge to the sun at noon.
Pencil bush: It grows only here, where the fog comes in from the sea.
Three-thorn: Every twig parts in three. A few days after rain the whole bush is white with flowers.
Damara milkbush: Its milk is deadly to people. The black rhinoceros and the kudu eat it all the same.
Welwitschia: It has two leaves and never grows another. The oldest are thought to be more than a thousand years old.
Tall bushman grass: Its seeds fly on a feather of white hairs. A field of it shines like silver against the light.
Silky bushman grass: After a good rain it covers the bare plain within weeks, and stands dry and golden for years.
Zeyher's devil's thorn: Its flowers turn a plain yellow after rain. Its fruits have spines that go through the sole of a shoe.
Yellow mouse-whiskers: It lives only between one rain and the next dry month.
Desert sesame: A wild kin of the sesame on bread.
Desert rose: No rose, but a mallow. It flowers on bare gravel.
Duiker's root: It lies flat on the sand, and shines as if it were varnished.
White gazania: It opens in the sun and shuts before evening.
Vermeerbos: Sheep that eat it get sick; the wild antelopes leave it alone.
Dune succulent: It drinks the fog with its leaves.
Giant ice plant: It is set with cells full of water that glitter like ice.
Sand aloe: It creeps over the ground, and its leaves are as rough as sandpaper.
Herero aloe: It flowers in the middle of the dry winter, when sunbirds have little else.
Gemsbok: It can go without drinking. In great heat it lets its own body grow warm rather than sweat.
Springbok: When it is alarmed or merely glad it leaps straight up, back bent and legs stiff, two metres high.
Hartmann's mountain zebra: It climbs like a goat, and digs for water in dry river beds.
Bat-eared fox: It lives on termites, and hears a beetle grub move under the ground.
Ludwig's bustard: It follows the rain, from one green plain to the next.
Lappet-faced vulture: The strongest bill of all vultures. It opens the hide that the others cannot.
Pale chanting goshawk: It whistles from a treetop at dawn, and follows a honey badger about for what that digs out.
Namaqua sandgrouse: The cock carries water to his chicks in the feathers of his belly, over tens of kilometres.
Sociable weaver: Hundreds live in one nest of straw, the largest that any bird builds. Some have been in use for a century.
Pied crow: It wears a white vest, and is at home from the Sahara to the Cape.
Pale-winged starling: In flight its black wing shows a window of cream. It picks ticks off the mountain zebra.
Rock martin: It sticks a cup of mud under a ledge, and comes back to it for years.
Egyptian free-tailed bat: It flies high, straight and fast, and calls so low that some people hear it.
`;
export const PLACE = {
  name: 'The Namib', at: [-24.5, 15.6],
  story:
    'It has been dry here for some 55 million years. Few deserts are as old. | ' +
    'The fog of the cold sea is all the water many plants and beetles get. The dunes stand up to 300 metres high.',
  good: [167, 358, 183, 66]
};
