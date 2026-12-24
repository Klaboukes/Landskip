// THE RED HEART OF AUSTRALIA, about Alice Springs: a region of its own (REGION). Earth of rust red, and on it, each by
// itself with the bare earth between, round cushions of spinifex; ghost gums with chalk white trunks, desert oaks, mulga;
// rivers of sand under red gums, with a pool left here and there; low old ranges on the horizon (ranges.js). Two seasons:
// the dry, red and gold, and after a rain that does not come every year, when the ground is a carpet of everlastings.
// Far from any sea. nature.js takes its kinds up into the catalogue; kangaroos.js moves and paints the kangaroos. Where
// each kind was looked up: docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, cushion, flower, grass, quad, wader, swimmer, flock, soarer
} from './kinds.js';

const CHALK = rgb(0.86, 0.84, 0.8),
  STRAWGOLD = rgb(0.66, 0.52, 0.24);
export const FLORA = {
  ghostgum: tree('Ghost gum', 'Corymbia aparrerinja', 'round', 7, 13, 0.62,
    evergreen([rgb(0.25, 0.36, 0.09), rgb(0.29, 0.38, 0.12)]), rgb(0.7, 0.69, 0.68), {trunk2: CHALK, solo: 2.6}
  ),
  desertoak: tree('Desert oak', 'Allocasuarina decaisneana', 'pine', 8, 14, 0.4,
    evergreen([rgb(0.1, 0.125, 0.07), rgb(0.125, 0.14, 0.08)]), rgb(0.12, 0.09, 0.075), {trunk2: rgb(0.25, 0.19, 0.15), stray: 1}
  ),
  mulga: tree('Mulga', 'Acacia aneura', 'round', 4, 7, 0.72,
    evergreen([rgb(0.32, 0.33, 0.24), rgb(0.28, 0.3, 0.2)]), rgb(0.21, 0.155, 0.13), {silver: 1, stray: 1}
  ),
  riverredgum: tree('River red gum', 'Eucalyptus camaldulensis', 'round', 12, 20, 0.7,
    evergreen([rgb(0.24, 0.3, 0.14), rgb(0.28, 0.32, 0.17)]), rgb(0.5, 0.44, 0.38),
    {trunk2: rgb(0.78, 0.72, 0.64), e: [0.8, 2.6], bank: 0.2}
  ),
  bloodwood: tree('Desert bloodwood', 'Corymbia opaca', 'round', 6, 10, 0.66,
    evergreen([rgb(0.19, 0.26, 0.1), rgb(0.23, 0.28, 0.12)]), rgb(0.27, 0.19, 0.14), {trunk2: rgb(0.44, 0.33, 0.25), solo: 1}
  ),
  centralironwood: tree('Southern ironwood', 'Acacia estrophiolata', 'round', 6, 11, 0.6,
    evergreen([rgb(0.23, 0.28, 0.12), rgb(0.26, 0.3, 0.15)]), rgb(0.15, 0.115, 0.095), {solo: 0.9}
  ),
  corkwood: tree('Long-leaf corkwood', 'Hakea lorea', 'round', 3.5, 6, 0.62,
    evergreen([rgb(0.23, 0.26, 0.17), rgb(0.2, 0.23, 0.14)]), rgb(0.13, 0.105, 0.09), {solo: 1, silver: 1}
  ),
  /* the shrubs */
  oldspinifex: shrub('Giant grey spinifex', 'Triodia longiceps', 0.8, 1.5, 2.1,
    evergreen([rgb(0.43, 0.4, 0.22), rgb(0.35, 0.37, 0.22)]), {solo: 3.4}
  ),
  silversenna: shrub('Silver senna', 'Senna artemisioides', 1, 2.2, 0.95,
    evergreen([rgb(0.34, 0.37, 0.3), rgb(0.3, 0.34, 0.27)]), {bloom: {wet: rgb(0.95, 0.72, 0.08)}, silver: 1, solo: 2}
  ),
  turkeybush: shrub('Crimson turkey bush', 'Eremophila latrobei', 0.8, 1.8, 0.9,
    evergreen([rgb(0.27, 0.3, 0.21), rgb(0.23, 0.27, 0.17)]), {bloom: {all: rgb(0.66, 0.07, 0.13)}, silver: 1}
  ),
  witchettybush: shrub('Witchetty bush', 'Acacia kempeana', 2, 3.6, 1,
    evergreen([rgb(0.2, 0.25, 0.12), rgb(0.23, 0.27, 0.15)]), {bloom: {wet: rgb(0.95, 0.75, 0.1)}, solo: 1.4}
  ),
  umbrellabush: shrub('Umbrella bush', 'Acacia ligulata', 1.6, 3, 1.1,
    evergreen([rgb(0.17, 0.24, 0.09), rgb(0.2, 0.26, 0.11)]), {bloom: {wet: rgb(0.96, 0.7, 0.06)}}
  )
};
export const LOW = {
  spinifex: grass('Hard spinifex', 'Triodia basedowii', 0.36, 0.72, {
    col: {dry: rgb(0.72, 0.56, 0.27), wet: rgb(0.68, 0.55, 0.25)}, bare: 1, sparse: 0.85
  }),
  softspinifex: grass('Soft spinifex', 'Triodia pungens', 0.4, 0.8, {
    col: {dry: STRAWGOLD, wet: rgb(0.56, 0.52, 0.23)}, bare: 1, sparse: 0.72
  }),
  whitesunray: cushion('Common white sunray', 'Rhodanthe floribunda', 0.12, 0.3, rgb(0.95, 0.94, 0.9), ['wet'], 'field', {tint: 0.16}),
  goldensunray: flower("Charles's golden sunray", 'Rhodanthe charsleyae', 0.18, 0.4, rgb(0.97, 0.78, 0.08), ['wet'], 'field'),
  pinkeverlasting: flower('Pink everlasting', 'Schoenia cassiniana', 0.2, 0.45, rgb(0.9, 0.42, 0.62), ['wet'], 'field'),
  parakeelya: cushion('Broad-leaved parakeelya', 'Calandrinia balonensis', 0.12, 0.3, rgb(0.85, 0.12, 0.55), ['wet'], 'field', {tint: 0.16}),
  desertpea: cushion("Sturt's desert pea", 'Swainsona formosa', 0.12, 0.26, rgb(0.8, 0.03, 0.03), ['wet'], 'meadow', {tint: 0.14, rare: 0.05}),
  poachedegg: flower('Poached egg daisy', 'Polycalymma stuartii', 0.2, 0.45, rgb(0.96, 0.95, 0.92), ['wet'], 'meadow'),
  mullamulla: flower('Pink mulla mulla', 'Ptilotus exaltatus', 0.4, 0.95, rgb(0.72, 0.5, 0.68), ['wet'], 'meadow', {spike: 1}),
  silvertails: cushion('Silver tails', 'Ptilotus obovatus', 0.3, 0.6, rgb(0.78, 0.66, 0.68), null, 'meadow', {rare: 0.09, tint: 0.12}),
  camelbush: flower('Camel bush', 'Trichodesma zeylanicum', 0.4, 0.9, rgb(0.4, 0.52, 0.9), null, 'meadow'),
  bluepincushion: flower('Blue pincushion', 'Brunonia australis', 0.15, 0.35, rgb(0.2, 0.32, 0.85), ['wet'], 'meadow')
};
/* hop: it goes on two feet with its tail for a counterweight (kangaroos.js); its size is its height upright, coat a
   buck's, coat2 a doe's. The rest as nature.js has it over its FAUNA */
export const FAUNA = {
  redkangaroo: quad('Red kangaroo', 'Osphranter rufus', 1.5, [3, 8], 'meadow', rgb(0.55, 0.26, 0.145), rgb(0.35, 0.325, 0.325), {
    hop: 1, len: 0.8, legc: rgb(0.62, 0.52, 0.45), groups: [1, 2], spread: 1.9
  }),
  euro: quad('Common wallaroo', 'Osphranter robustus', 1.2, [1, 3], 'meadow', rgb(0.33, 0.16, 0.1), rgb(0.4, 0.27, 0.19), {
    hop: 1, len: 0.8, legc: rgb(0.17, 0.115, 0.09), groups: [1, 2], spread: 1.6
  }),
  dingo: quad('Dingo', 'Canis lupus dingo', 0.57, [1, 2], 'meadow', rgb(0.6, 0.34, 0.14), rgb(0.74, 0.5, 0.28), {
    len: 1.4, deep: 0.4, leg: 0.57, neck: 0.32, na: 0.4, head: 0.36, brush: 1, nograze: 1, hunt: 1, groups: [1, 1],
    legc: rgb(0.76, 0.6, 0.42)
  }),
  emu: wader('Emu', 'Dromaius novaehollandiae', 1.7, [2, 5], rgb(0.2, 0.155, 0.12), {
    groups: [1, 2],
    col2: rgb(0.105, 0.11, 0.125), legc: rgb(0.2, 0.18, 0.17), hab: 'meadow', two: 'neck', bill: rgb(0.1, 0.1, 0.1),
    cheek: rgb(0.3, 0.42, 0.52)
  }),
  ausbustard: wader('Australian bustard', 'Ardeotis australis', 1.05, [1, 2], rgb(0.32, 0.225, 0.15), {
    col2: rgb(0.82, 0.8, 0.76), legc: rgb(0.62, 0.56, 0.4), hab: 'meadow', groups: [1, 2], two: 'neck belly',
    crown: rgb(0.06, 0.055, 0.05), bill: rgb(0.62, 0.58, 0.48)
  }),
  crestedpigeon: wader('Crested pigeon', 'Ocyphaps lophotes', 0.33, [3, 7], rgb(0.4, 0.36, 0.34), {
    col2: rgb(0.46, 0.42, 0.42), legc: rgb(0.62, 0.24, 0.22), hab: 'meadow', groups: [1, 2], two: 'neck belly',
    plume: rgb(0.1, 0.09, 0.09), bill: rgb(0.12, 0.11, 0.11), prim: rgb(0.3, 0.24, 0.2)
  }),
  spinifexpigeon: wader('Spinifex pigeon', 'Geophaps plumifera', 0.22, [4, 10], rgb(0.58, 0.26, 0.11), {
    col2: rgb(0.56, 0.27, 0.13), legc: rgb(0.3, 0.2, 0.18), hab: 'meadow', groups: [1, 2], two: 'neck belly',
    plume: rgb(0.62, 0.36, 0.18), bill: rgb(0.12, 0.1, 0.1), fleck: rgb(0.16, 0.09, 0.06)
  }),
  whitefacedheron: wader('White-faced heron', 'Egretta novaehollandiae', 0.65, [1, 2], rgb(0.3, 0.34, 0.4), {
    col2: rgb(0.33, 0.36, 0.42), legc: rgb(0.62, 0.55, 0.24), groups: [1, 2], cheek: rgb(0.94, 0.94, 0.92),
    bill: rgb(0.12, 0.12, 0.13)
  }),
  whiteheadedstilt: wader('Pied stilt', 'Himantopus leucocephalus', 0.42, [3, 8], rgb(0.94, 0.94, 0.93), {
    col2: rgb(0.05, 0.05, 0.06), legc: rgb(0.86, 0.35, 0.38), two: 'wing back', bill: rgb(0.06, 0.06, 0.06)
  }),
  auspelican: swimmer('Australian pelican', 'Pelecanus conspicillatus', 1.6, [2, 6], rgb(0.95, 0.95, 0.94), {
    col2: rgb(0.95, 0.95, 0.94), back: rgb(0.07, 0.07, 0.075), prim: rgb(0.05, 0.05, 0.055), bill: rgb(0.86, 0.66, 0.62),
    pouch: rgb(0.9, 0.68, 0.62), cheek: rgb(0.9, 0.84, 0.6), crest: rgb(0.8, 0.8, 0.8), feet: rgb(0.3, 0.34, 0.42)
  }),
  greyteal: swimmer('Grey teal', 'Anas gracilis', 0.43, [4, 12], rgb(0.42, 0.37, 0.32), {
    col2: rgb(0.56, 0.52, 0.47), breast: rgb(0.44, 0.39, 0.33), back: rgb(0.3, 0.26, 0.22), prim: rgb(0.2, 0.17, 0.15),
    bill: rgb(0.2, 0.22, 0.25), feet: rgb(0.25, 0.25, 0.26)
  }),
  blackduck: swimmer('Pacific black duck', 'Anas superciliosa', 0.55, [2, 6], rgb(0.2, 0.155, 0.125), {
    col2: rgb(0.7, 0.6, 0.45), breast: rgb(0.23, 0.175, 0.14), back: rgb(0.15, 0.12, 0.1), prim: rgb(0.12, 0.1, 0.09),
    bill: rgb(0.3, 0.34, 0.38), feet: rgb(0.5, 0.4, 0.2)
  }),
  /* a cloud of them wheels as one, green as it turns to the light: down to water in the morning */
  budgerigar: flock('Budgerigar', 'Melopsittacus undulatus', 0.3, [60, 120], rgb(0.34, 0.62, 0.1), {
    under: rgb(0.36, 0.76, 0.12), flight: rgb(0.2, 0.26, 0.12), flightu: rgb(0.48, 0.62, 0.22), head: rgb(0.86, 0.8, 0.22),
    tailc: rgb(0.08, 0.22, 0.34), glide: 0.1, swirl: 1, alt: [5, 15], groups: [1, 1]
  }),
  galah: flock('Galah', 'Eolophus roseicapilla', 0.75, [12, 30], rgb(0.62, 0.63, 0.66), {
    under: rgb(0.86, 0.33, 0.42), flight: rgb(0.34, 0.34, 0.37), flightu: rgb(0.45, 0.42, 0.45), head: rgb(0.92, 0.62, 0.66),
    tailc: rgb(0.4, 0.4, 0.43), bill: rgb(0.86, 0.82, 0.74), groups: [1, 1], glide: 0.15, alt: [6, 17]
  }),
  corella: flock('Little corella', 'Cacatua sanguinea', 0.92, [14, 34], rgb(0.93, 0.93, 0.91), {
    under: rgb(0.93, 0.92, 0.86), flightu: rgb(0.92, 0.88, 0.62), bill: rgb(0.8, 0.78, 0.74), groups: [1, 1], glide: 0.2, alt: [8, 20]
  }),
  blackcockatoo: flock('Red-tailed black cockatoo', 'Calyptorhynchus banksii', 1.15, [5, 14], rgb(0.045, 0.04, 0.045), {
    tailc: rgb(0.52, 0.065, 0.035), bill: rgb(0.16, 0.16, 0.17), groups: [1, 1], glide: 0.3, alt: [9, 22]
  }),
  cockatiel: flock('Cockatiel', 'Nymphicus hollandicus', 0.45, [10, 24], rgb(0.4, 0.4, 0.42), {
    under: rgb(0.45, 0.45, 0.47), flight: rgb(0.22, 0.22, 0.24), head: rgb(0.86, 0.78, 0.36), glide: 0.1, alt: [7, 18]
  }),
  zebrafinch: flock('Zebra finch', 'Taeniopygia guttata', 0.17, [16, 40], rgb(0.42, 0.37, 0.33), {
    under: rgb(0.78, 0.74, 0.7), bill: rgb(0.86, 0.26, 0.08), tailc: rgb(0.07, 0.07, 0.07), glide: 0.1, swirl: 1,
    alt: [2, 7]
  }),
  fairymartin: flock('Fairy martin', 'Petrochelidon ariel', 0.27, [10, 26], rgb(0.09, 0.11, 0.2), {
    under: rgb(0.86, 0.82, 0.76), head: rgb(0.5, 0.22, 0.11), flightu: rgb(0.2, 0.19, 0.2), glide: 0.5, swirl: 1, alt: [4, 16]
  }),
  rainbowbeeeater: flock('Rainbow bee-eater', 'Merops ornatus', 0.38, [4, 10], rgb(0.16, 0.48, 0.24), {
    under: rgb(0.34, 0.56, 0.3), flight: rgb(0.52, 0.31, 0.12), flightu: rgb(0.66, 0.42, 0.18), head: rgb(0.56, 0.38, 0.14),
    tailc: rgb(0.08, 0.12, 0.2), glide: 0.6, alt: [5, 14], when: ['wet']
  }),
  wedgetail: soarer('Wedge-tailed eagle', 'Aquila audax', 2.2, rgb(0.085, 0.06, 0.045), {n: [1, 2]}),
  whistlingkite: soarer('Whistling kite', 'Haliastur sphenurus', 1.35, rgb(0.42, 0.31, 0.21), {
    flight: rgb(0.11, 0.09, 0.08), n: [1, 3]
  }),
  spottednightjar: flock('Spotted nightjar', 'Eurostopodus argus', 0.66, [1, 2], rgb(0.32, 0.24, 0.17), {
    under: rgb(0.36, 0.27, 0.19), tailc: rgb(0.28, 0.21, 0.15), quarters: 1, alt: [3, 6], rad: [24, 40]
  })
};
/* apart: its shrubs stand each by itself, as in a desert; pools: a river is a bed of sand with a pool here and there; worn: how
   high the mountains of a valley still are, against others; ranges: the walls of red rock on its horizon (ranges.js; far: how
   many). ground.tufts: the colour of its spinifex, which the earth has in touches further off than that is painted */
export const REGION = {
  title: 'The red centre',
  where: 'the heart of Australia',
  weight: 1,
  lean: 0.55, dry: 1, inland: 1, apart: 1, pools: 1, ranges: 1, worn: 0.5,
  seasons: {dry: 3, wet: 2.4},
  season: {
    dry: {name: 'the dry'},
    wet: {
      name: 'after the rain', sky: {rain: 2, storm: 2.5, grey: 2},
      ground: {grassA: rgb(0.44, 0.15, 0.06), grassB: rgb(0.42, 0.2, 0.075), tufts: rgb(0.42, 0.44, 0.16)}
    }
  },
  layouts: {plain: 2.4, hills: 1.4, river: 2, valley: 0.9},
  titles: {
    plain: 'Spinifex plain', hills: 'Red hills', river: 'River of sand', valley: 'Among the red ranges'
  },
  hill: [5, 13],
  looks: {golden: 1.6, ember: 1.8, rose: 1.2, azure: 1.4, jade: 0.2, silver: 0.3},
  sky: {noon: 1.4, grey: 0.15, mist: 0, rain: 0.25, storm: 0.5, night: 1.3},
  ground: {
    sand: rgb(0.74, 0.5, 0.31), rock: rgb(0.38, 0.115, 0.055), rock2: rgb(0.58, 0.24, 0.11),
    grassA: rgb(0.5, 0.15, 0.055), grassB: rgb(0.6, 0.23, 0.085), tufts: rgb(0.68, 0.52, 0.24)
  },
  far: [3, 5],
  cover: 0.35,
  woodAt: 0.52,
  boulders: 34,
  wind: 0.6,
  trees: ['ghostgum', 'riverredgum', 'desertoak', 'mulga', 'bloodwood', 'centralironwood', 'corkwood'],
  always: ['ghostgum', 'riverredgum'],
  treeN: [4, 5],
  shrubs: ['oldspinifex', 'silversenna', 'turkeybush', 'witchettybush', 'umbrellabush'],
  shrubN: [3, 4],
  alwaysShrubs: ['oldspinifex'],
  low: [
    'spinifex', 'softspinifex', 'whitesunray', 'goldensunray', 'pinkeverlasting', 'parakeelya', 'desertpea', 'poachedegg',
    'mullamulla', 'silvertails', 'camelbush', 'bluepincushion'
  ],
  flowerN: [6, 8],
  fauna: [
    'redkangaroo', 'emu', 'budgerigar', 'galah', 'wedgetail', 'kite', 'dingo', 'euro', 'ausbustard', 'blackcockatoo', 'corella',
    'auspelican', 'whitefacedheron', 'spottednightjar'
  ],
  faunaN: [5, 7],
  smallLife: [
    'zebrafinch', 'crestedpigeon', 'spinifexpigeon', 'cockatiel', 'fairymartin', 'rainbowbeeeater', 'whistlingkite',
    'whiteheadedstilt', 'greyteal', 'blackduck'
  ],
  smallN: [4, 6]
};
export const LORE = `
Ghost gum: Its bark comes off in thin flakes, and the new skin under it is white and powdery. The painter Albert Namatjira made it known the world over.
Desert oak: As a young tree it is a thin feathered pole, while its root goes down for water. Only when it has reached that does it spread a crown.
Mulga: Its leaves stand up and lead the rain down along the branches to its own foot. A single tree may live for centuries.
River red gum: It stands along rivers that hardly ever flow, and drinks from the sand under them. Its old hollows house parrots, owls and bats.
Desert bloodwood: A deep red gum bleeds from it where the bark is hurt. The round galls on its twigs, called bush coconuts, hold an insect grub that people eat.
Southern ironwood: Young it is a prickly thicket, old it hangs like a willow. In a bare country people and cattle alike look for its shade.
Long-leaf corkwood: Its bark is thick and furrowed like cork, and keeps the fire off. The Aboriginal people of the desert suck the nectar from its flowers.
Giant grey spinifex: It grows outward from the middle, and the oldest hummocks become rings with a bare heart. Small lizards and marsupials live safely among its needles.
Silver senna: It has no nectar to give: bees shake the pollen out of its flowers by buzzing. Its leaves are silver with fine hairs that turn the sun away.
Crimson turkey bush: Honeyeaters come to its red tubes, and push their brows against the pollen as they drink. It flowers when the rain tells it to, in any month.
Witchetty bush: The witchetty grub lives in its roots, a fat white larva of a moth. It is among the best known foods of the desert, and tastes of almonds.
Umbrella bush: It is one of the first to come back on bare sand and after fire. Ants carry its seeds off for the bright stalk on them, and so plant them.
Hard spinifex: Its leaves are rolled into needles with a tip of glass-hard silica. More kinds of lizard live among such hummocks than in almost any other desert.
Soft spinifex: A resin comes out of its leaves. People beat and warmed it into a glue, strong enough to hold a stone blade on a spear.
Common white sunray: Its petals are dry as paper while it still grows, and keep their shape for years. They close at night and in rain.
Charles's golden sunray: Its flower heads are dry and papery, and glow like brass. It comes up in sheets where the winter rain has fallen.
Pink everlasting: The seed waits in the sand, sometimes for years, until enough rain has fallen. Then a whole plain turns pink within weeks.
Broad-leaved parakeelya: Its thick leaves are full of water, and cattle can live on them for weeks without drinking. The flowers open only in the sun.
Sturt's desert pea: Its seeds have so hard a coat that they may lie for years before they sprout. It is the flower of South Australia.
Poached egg daisy: Its name says what it looks like. It covers bare sand after rain, and is one of the few that grow well on dunes that still move.
Pink mulla mulla: Each head is made of hundreds of feathery flowers. The long hairs keep the hot wind off them.
Silver tails: It is covered in a grey wool that shades its own leaves. In bad years it can drop nearly all of them and wait.
Camel bush: Its leaves are rough as sandpaper, and camels are fond of it. The blue flowers hang their heads.
Blue pincushion: It is the only one of its kind in the world. Its name honours the botanist Robert Brown, who saw it in Australia in 1802.
Red kangaroo: Its tendons work as springs, so that hopping faster costs it hardly more. A mother can hold back an unborn young until the one in her pouch has left it.
Common wallaroo: It lives among the rocks, and shelters in caves and under ledges from the heat. It can go without drinking for weeks if its food is green.
Dingo: It came over the sea with people some thousands of years ago, and went wild. It seldom barks, but howls.
Emu: The male sits on the eggs for eight weeks and hardly eats or drinks. After that he leads the striped chicks for many months.
Australian bustard: The male blows up a sack at his throat until it hangs to the ground, and roars. When danger comes it stands stock still and looks up.
Crested pigeon: Its wings whistle as it takes off. One narrow feather makes the sound, and it warns the others when the bird flees in haste.
Spinifex pigeon: It is as red as the ground it runs on, and flies only at the last moment. It never lives far from water, for it eats dry seeds.
White-faced heron: It walks slowly through the shallows, and stirs the mud with one foot to see what comes out.
Pied stilt: It follows the rain, and nests in numbers round lakes that were dust the month before. Its young can walk and feed within hours.
Australian pelican: When rain fills the great salt lakes of the interior, it comes from the coasts in tens of thousands to breed. How it knows is not understood.
Grey teal: It wanders over the whole continent after water, and can cross it in days. It breeds wherever a flood has made food.
Pacific black duck: Its face is striped like a badger's. It turns up on any water, from a mountain lake to a stock tank in the desert.
Budgerigar: Flocks of many thousands follow the rain across the interior. Wild ones are always green: all other colours were bred by people.
Galah: Pairs stay together for life, and they play: they hang upside down from wires and slide down roofs. In Australia its name is also a word for a fool.
Little corella: It digs for roots and seeds with its bill, in flocks that may be thousands strong. The noise at their roost carries for kilometres.
Red-tailed black cockatoo: Only the male has the plain red bands in his tail; hers are barred with yellow. Its slow wailing call goes before it through the trees.
Cockatiel: It is the smallest of the cockatoos, and one of the fastest. Both parents sit on the eggs, he by day and she by night.
Zebra finch: The young male learns his song from his father, and keeps it for life. It can live on dry seeds alone, but breeds when the rain has come.
Fairy martin: It builds a bottle of mud under a ledge or a bridge, neck and all, out of a thousand and more small pellets. Whole colonies hang together.
Rainbow bee-eater: It beats a bee against its perch until the sting is out. After the breeding time many fly north to Indonesia and New Guinea.
Wedge-tailed eagle: It sails for hours without a beat, high enough to be out of sight. A pair uses its nest again and again, until it is as large as a car.
Whistling kite: It whistles as it flies, a long falling note and then a quick rising one. It lives by what it finds dead as much as by what it catches.
Spotted nightjar: It makes no nest: its one egg lies on the bare ground. By day it sits among dry leaves, and is seen only when it flies.
`;
export const PLACE = {
  name: 'The red centre', at: [-24, 133], good: [109, 144, 391, 410, 440],
  story: 'The earth is red because the iron in it has rusted. The ranges are what is left of high mountains, worn down over some three hundred million years. | The Finke is one of the oldest rivers on Earth, and mostly a bed of dry sand. Rain may stay away for years, and when it comes the seeds that waited cover the plain with flowers.'
};
