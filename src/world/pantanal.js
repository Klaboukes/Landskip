// THE PANTANAL, the great flooded plain of Brazil and Bolivia: a region of its own (REGION). Wide shallow water between low
// islands of trees, with groves of fan palms that stand in it; giant water lilies, rafts of water hyacinth and beds of small
// round leaves lie on it (float: rafts.js says where, plants/afloat.js paints them). In the dry season the pink and the
// yellow trumpet trees flower without a leaf and the birds crowd at what water is left; at high water all of it is green.
import {rgb, tree, shrub, evergreen, flower, cushion, grass, quad, flock, soarer, wader, swimmer, crawler} from './kinds.js';

const DRY = ['dry'],
  WET = ['wet'],
  WHITE = rgb(0.95, 0.95, 0.94),
  BLACK = rgb(0.045, 0.045, 0.05);
/* a plant that lies on the water: float, how it is painted (plate: a great round leaf with a rim, raft: a cushion of
   leaves with flowers on it, pads: small round leaves in beds); h: how high it stands out of the water; wide: metres
   across, a leaf or a plant; deep: how deep the water under it is, from and to; col: its flower, leaf: its leaf; often:
   how many of its beds flower, a share; when: the seasons in which it flowers (it is there in both) */
const float = (name, latin, how, h0, h1, wide, deep, col, leaf, more = {}) => ({
  name, latin, kind: 'float', float: how, h: [h0, h1], wide, deep, col, leaf, where: 'water', ...more
});

export const FLORA = {
  /* on the islands of trees */
  pinkipe: tree('Pink ipê', 'Handroanthus heptaphyllus', 'round', 9, 16, 0.44,
    {dry: 0, wet: rgb(0.08, 0.19, 0.055)}, rgb(0.17, 0.13, 0.115),
    {bloom: {dry: [rgb(0.86, 0.2, 0.52), rgb(0.9, 0.29, 0.6), rgb(0.8, 0.17, 0.5)]}, solo: 3, stray: 1.5, e: [0.9, 999], sheds: 1}
  ),
  paratudo: tree('Yellow ipê', 'Tabebuia aurea', 'round', 5, 9, 0.46,
    {dry: 0, wet: rgb(0.12, 0.24, 0.085)}, rgb(0.27, 0.23, 0.18),
    {bloom: {dry: [rgb(0.97, 0.74, 0.06), rgb(0.96, 0.68, 0.05)]}, solo: 3.2, e: [0.4, 2.6], sheds: 1}
  ),
  caranda: tree('Caranda palm', 'Copernicia alba', 'palm', 7, 14, 0.17, evergreen(rgb(0.2, 0.29, 0.2)), rgb(0.27, 0.24, 0.21), {
    solo: 6, e: [-0.55, 1.5]
  }),
  acuri: tree('Acuri palm', 'Attalea phalerata', 'palm', 5, 9, 0.62, evergreen(rgb(0.075, 0.19, 0.045)), rgb(0.2, 0.16, 0.11), {
    cover: 1.1
  }),
  cambara: tree('Cambara', 'Vochysia divergens', 'round', 9, 17, 0.36, evergreen(rgb(0.06, 0.17, 0.05)), rgb(0.24, 0.2, 0.16), {
    bloom: {dry: rgb(0.94, 0.7, 0.1)}, cover: 1.2
  }),
  figueira: tree('Fig tree', 'Ficus insipida', 'round', 10, 17, 0.6, evergreen(rgb(0.06, 0.15, 0.04)), rgb(0.42, 0.39, 0.34)),
  inga: tree('Riverside inga', 'Inga vera', 'round', 5, 9, 0.62, evergreen(rgb(0.08, 0.2, 0.05)), rgb(0.2, 0.17, 0.14), {
    bloom: {dry: rgb(0.95, 0.94, 0.86)}, e: [0.5, 2.6]
  }),
  anttree: tree('Ant tree', 'Triplaris gardneriana', 'round', 8, 14, 0.2, {
    dry: [rgb(0.62, 0.14, 0.13), rgb(0.66, 0.26, 0.2), rgb(0.1, 0.2, 0.06)], wet: rgb(0.09, 0.22, 0.06)
  }, rgb(0.42, 0.38, 0.33)),
  lixeira: tree('Sandpaper tree', 'Curatella americana', 'round', 3, 5.5, 0.55, evergreen(rgb(0.13, 0.22, 0.07)), rgb(0.3, 0.24, 0.18), {solo: 1.2}),
  /* along the water */
  bushmorningglory: shrub('Bush morning glory', 'Ipomoea carnea', 1, 2.2, 1, evergreen(rgb(0.16, 0.3, 0.09)), {
    bloom: {all: rgb(0.93, 0.62, 0.8)}, solo: 5, e: [-0.35, 1.3]
  }),
  redcombretum: shrub('Pantanal combretum', 'Combretum lanceolatum', 1.4, 3, 1.3, evergreen(rgb(0.09, 0.2, 0.05)), {
    bloom: {dry: rgb(0.93, 0.36, 0.08)}, solo: 2, e: [0.3, 2.2]
  }),
  canjiqueira: shrub('Canjiqueira', 'Byrsonima cydoniifolia', 1.5, 3.2, 1.1, evergreen(rgb(0.12, 0.21, 0.075)), {
    bloom: {dry: rgb(0.96, 0.78, 0.16)}, solo: 3
  }),
  candlebush: shrub('Candle bush', 'Senna alata', 1.4, 2.8, 0.9, evergreen(rgb(0.12, 0.28, 0.06)), {
    bloom: {wet: rgb(0.97, 0.72, 0.05), dry: rgb(0.97, 0.72, 0.05)}, solo: 2, e: [0.4, 2.4]
  })
};
export const LOW = {
  /* the grass of the plain: short and green where the water has just gone, tall and red-brown on its rises */
  mimosograss: grass('Mimoso grass', 'Axonopus purpusii', 0.2, 0.45, {sparse: 0.7, col: {wet: rgb(0.21, 0.3, 0.09), dry: rgb(0.42, 0.42, 0.14)}}),
  foxtailgrass: grass('West Indian foxtail grass', 'Andropogon bicornis', 0.8, 1.5, {sparse: 0.75, col: {wet: rgb(0.36, 0.36, 0.15), dry: rgb(0.62, 0.44, 0.24)}}),
  pantanalrice: grass('Broad-leaved wild rice', 'Oryza latifolia', 0.7, 1.3, {sparse: 0.75, col: {wet: rgb(0.15, 0.27, 0.11), dry: rgb(0.5, 0.45, 0.18)}}),
  piri: {
    name: 'Giant sedge', latin: 'Cyperus giganteus', kind: 'reed', h: [1.4, 2.6],
    col: {all: rgb(0.2, 0.36, 0.1), dry: rgb(0.27, 0.36, 0.12)}
  },
  taboa: {
    name: 'Southern cattail', latin: 'Typha domingensis', kind: 'reed', h: [1.4, 2.4],
    col: {all: rgb(0.2, 0.36, 0.13), dry: rgb(0.36, 0.38, 0.15), autumn: rgb(0.36, 0.35, 0.15), winter: rgb(0.44, 0.36, 0.2)}
  },
  thalia: flower('Alligator flag', 'Thalia geniculata', 0.9, 1.7, rgb(0.62, 0.42, 0.78), null, 'shore', {spike: 1}),
  burhead: flower('Burhead', 'Echinodorus paniculatus', 0.5, 1, rgb(0.97, 0.97, 0.94), null, 'shore'),
  primrosewillow: flower('Primrose-willow', 'Ludwigia leptocarpa', 0.5, 1.1, rgb(0.98, 0.84, 0.1), null, 'shore'),
  melochia: flower('Pink melochia', 'Melochia simplex', 0.3, 0.6, rgb(0.9, 0.5, 0.74), null, 'field'),
  marshmallow: flower('Marsh hibiscus', 'Hibiscus furcellatus', 0.9, 1.6, rgb(0.92, 0.44, 0.62), WET, 'meadow'),
  milkwort: flower('Pantanal milkwort', 'Polygala molluginifolia', 0.15, 0.35, rgb(0.86, 0.5, 0.86), null, 'field'),
  indianheliotrope: flower('Indian heliotrope', 'Heliotropium indicum', 0.25, 0.5, rgb(0.74, 0.68, 0.94), DRY, 'shore'),
  parrotheliconia: flower('Parrot heliconia', 'Heliconia psittacorum', 0.7, 1.3, rgb(0.97, 0.42, 0.12), null, 'wood'),
  waterprimrose: cushion('Creeping water primrose', 'Ludwigia peploides', 0.1, 0.22, rgb(0.98, 0.83, 0.12), null, 'shore'),
  /* on the water */
  victoria: float('Santa Cruz water lily', 'Victoria cruziana', 'plate', 0.1, 0.16, 1.5, [0.45, 2.4], rgb(0.97, 0.9, 0.9), rgb(0.2, 0.36, 0.09), {
    rim: rgb(0.46, 0.17, 0.15), second: rgb(0.93, 0.5, 0.66), often: 0.14
  }),
  aguape: float('Water hyacinth', 'Pontederia crassipes', 'raft', 0.25, 0.5, 0.45, [0.3, 3], rgb(0.66, 0.5, 0.92), rgb(0.12, 0.31, 0.055), {
    often: 0.7
  }),
  camalote: float('Anchored water hyacinth', 'Pontederia azurea', 'raft', 0.2, 0.4, 0.5, [0.2, 1.4], rgb(0.5, 0.36, 0.86), rgb(0.19, 0.36, 0.08), {
    often: 0.45
  }),
  waterpoppy: float('Water poppy', 'Hydrocleys nymphoides', 'pads', 0.03, 0.1, 0.17, [0.15, 1], rgb(0.98, 0.9, 0.42), rgb(0.2, 0.38, 0.1), {
    often: 0.6
  }),
  waterlettuce: float('Water lettuce', 'Pistia stratiotes', 'raft', 0.08, 0.16, 0.24, [0.25, 2], null, rgb(0.34, 0.5, 0.2), {
    often: 0
  })
};
export const FAUNA = {
  capybara: quad('Capybara', 'Hydrochoerus hydrochaeris', 0.55, [4, 11], 'shore', rgb(0.25, 0.145, 0.075), rgb(0.33, 0.2, 0.11), {
    len: 1.5, deep: 0.7, leg: 0.36, neck: 0.16, na: 0.3, head: 0.56, thick: 1, ear: 0.34, groups: [2, 3], few: 1
  }),
  marshdeer: quad('Marsh deer', 'Blastocerus dichotomus', 1.15, [1, 3], 'shore', rgb(0.47, 0.215, 0.08), rgb(0.55, 0.32, 0.15), {
    antler: 'branch', len: 1.1, legc: rgb(0.09, 0.07, 0.06), stockings: 1, groups: [1, 2]
  }),
  /* a caiman: animals/gators.js. basks: how many of them lie on the bank, a share; flats: how far they look for one (m) */
  yacare: crawler('Yacare caiman', 'Caiman yacare', 2.1, [3, 6], rgb(0.075, 0.07, 0.045), {
    col2: rgb(0.255, 0.22, 0.14), belly: rgb(0.72, 0.64, 0.42), mouth: rgb(0.8, 0.55, 0.4), eye: rgb(0.5, 0.42, 0.2), gator: 1, snout: 0.8, bars: 1,
    basks: 0.72, flats: 60, hab: 'pool', groups: [2, 3]
  }),
  /* that wade */
  jabiru: wader('Jabiru', 'Jabiru mycteria', 1.4, [1, 5], WHITE, {
    legc: rgb(0.07, 0.07, 0.075), neckc: rgb(0.055, 0.052, 0.055), bill: rgb(0.06, 0.058, 0.06), collar: rgb(0.74, 0.08, 0.06), groups: [1, 3]
  }),
  woodstork: wader('Wood stork', 'Mycteria americana', 1, [3, 10], rgb(0.94, 0.93, 0.9), {
    col2: BLACK, two: 'flight tail', neckc: rgb(0.26, 0.24, 0.23), bill: rgb(0.34, 0.29, 0.22), legc: rgb(0.16, 0.15, 0.15), feet: rgb(0.8, 0.56, 0.5)
  }),
  cocoi: wader('Cocoi heron', 'Ardea cocoi', 1.2, [1, 2], rgb(0.55, 0.59, 0.65), {
    col2: rgb(0.95, 0.95, 0.94), two: 'neck', crown: BLACK, plume: BLACK, bill: rgb(0.86, 0.72, 0.34), legc: rgb(0.16, 0.15, 0.14), groups: [1, 3]
  }),
  buffneckedibis: wader('Buff-necked ibis', 'Theristicus caudatus', 0.7, [2, 6], rgb(0.4, 0.4, 0.39), {
    neckc: rgb(0.88, 0.68, 0.34), bellyc: BLACK, bill: rgb(0.1, 0.1, 0.1), legc: rgb(0.76, 0.26, 0.24), hab: 'meadow', groups: [1, 2]
  }),
  screamer: wader('Southern screamer', 'Chauna torquata', 0.86, [2, 4], rgb(0.4, 0.41, 0.42), {
    neckc: rgb(0.66, 0.66, 0.65), collar: BLACK, face: rgb(0.8, 0.24, 0.18), plume: rgb(0.3, 0.3, 0.31), bill: rgb(0.2, 0.2, 0.2),
    legc: rgb(0.86, 0.42, 0.34), hab: 'shore', groups: [1, 2]
  }),
  rhea: wader('Greater rhea', 'Rhea americana', 1.45, [2, 6], rgb(0.23, 0.195, 0.16), {
    col2: rgb(0.34, 0.3, 0.25), neckc: rgb(0.2, 0.17, 0.145), face: rgb(0.5, 0.44, 0.38), two: 'belly', legc: rgb(0.4, 0.36, 0.3),
    bill: rgb(0.45, 0.4, 0.34), hab: 'meadow', groups: [1, 2]
  }),
  jacana: wader('Wattled jacana', 'Jacana jacana', 0.24, [2, 5], rgb(0.42, 0.13, 0.055), {
    neckc: rgb(0.04, 0.035, 0.04), bellyc: rgb(0.06, 0.04, 0.045), face: rgb(0.8, 0.12, 0.1), bill: rgb(0.95, 0.74, 0.14),
    legc: rgb(0.4, 0.42, 0.36), treads: 1, groups: [2, 4]
  }),
  /* on the water */
  whitefacedduck: swimmer('White-faced whistling duck', 'Dendrocygna viduata', 0.45, [6, 18], rgb(0.5, 0.36, 0.22), {
    col2: rgb(0.94, 0.93, 0.9), neckc: rgb(0.42, 0.17, 0.08), crown: BLACK, back: rgb(0.26, 0.18, 0.11), scal: rgb(0.6, 0.45, 0.28),
    breast: rgb(0.42, 0.17, 0.08), stern: BLACK, tail: BLACK, bill: rgb(0.08, 0.08, 0.09), feet: rgb(0.25, 0.27, 0.3)
  }),
  /* in the air */
  hyacinthmacaw: flock('Hyacinth macaw', 'Anodorhynchus hyacinthinus', 1.3, [2, 6], rgb(0.055, 0.2, 0.86), {
    under: rgb(0.05, 0.17, 0.72), flight: rgb(0.05, 0.13, 0.66), flightu: rgb(0.06, 0.13, 0.5), tailc: rgb(0.06, 0.17, 0.78), bill: rgb(0.07, 0.07, 0.08),
    alt: [10, 22], groups: [2, 3]
  }),
  toucan: flock('Toco toucan', 'Ramphastos toco', 0.75, [1, 4], rgb(0.035, 0.035, 0.04), {
    head: rgb(0.95, 0.94, 0.9), cap: BLACK, bill: rgb(0.97, 0.5, 0.05), alt: [8, 18], groups: [1, 2]
  }),
  monkparakeet: flock('Monk parakeet', 'Myiopsitta monachus', 0.48, [8, 20], rgb(0.22, 0.5, 0.12), {
    under: rgb(0.5, 0.56, 0.42), flight: rgb(0.12, 0.24, 0.5), head: rgb(0.6, 0.62, 0.58), bill: rgb(0.85, 0.6, 0.4), alt: [9, 20]
  }),
  blackskimmer: flock('Black skimmer', 'Rynchops niger', 1.15, [6, 18], rgb(0.06, 0.055, 0.055), {
    under: WHITE, flightu: rgb(0.42, 0.41, 0.4), bill: rgb(0.88, 0.16, 0.06), tailc: rgb(0.7, 0.7, 0.7), alt: [2.5, 6], groups: [1, 2]
  }),
  largebilledtern: flock('Large-billed tern', 'Phaetusa simplex', 0.95, [3, 9], rgb(0.5, 0.52, 0.55), {
    under: WHITE, tip: rgb(0.1, 0.1, 0.11), cap: BLACK, head: WHITE, bill: rgb(0.95, 0.82, 0.16), tailc: rgb(0.6, 0.62, 0.64), alt: [5, 13]
  }),
  neotropiccormorant: flock('Neotropic cormorant', 'Nannopterum brasilianum', 1, [6, 16], rgb(0.05, 0.045, 0.045), {alt: [6, 16]}),
  whitewingedswallow: flock('White-winged swallow', 'Tachycineta albiventer', 0.3, [5, 14], rgb(0.1, 0.36, 0.42), {
    under: WHITE, flight: rgb(0.2, 0.24, 0.27), swirl: 1, alt: [3, 9]
  }),
  snailkite: soarer('Snail kite', 'Rostrhamus sociabilis', 1.1, rgb(0.1, 0.105, 0.125), {
    under: rgb(0.12, 0.125, 0.14), tailc: rgb(0.6, 0.6, 0.6), face: rgb(0.92, 0.36, 0.1), legc: rgb(0.92, 0.42, 0.12), n: [1, 3]
  }),
  yellowheadedvulture: soarer('Lesser yellow-headed vulture', 'Cathartes burrovianus', 1.6, rgb(0.05, 0.045, 0.045), {
    head: rgb(0.92, 0.6, 0.2), flightu: rgb(0.36, 0.35, 0.34), n: [1, 3]
  })
};
/* THE REGION, as those of BIOMES in nature.js. float: what may lie on its water, and how often a world has it */
export const REGION = {
  title: 'The Pantanal',
  where: 'the great flooded plain of Brazil',
  weight: 1,
  seasons: {dry: 3, wet: 2},
  season: {
    dry: {name: 'dry season'},
    wet: {
      name: 'high water', sky: {rain: 1.8, storm: 1.6, grey: 1.4, mist: 0.8, noon: 0.7}, looks: {jade: 1.2, golden: 1.2, silver: 1},
      ground: {
        grassA: rgb(0.15, 0.25, 0.07), grassB: rgb(0.23, 0.29, 0.085),
        tones: {hollow: rgb(0.1, 0.215, 0.12), straw: rgb(0.47, 0.4, 0.17)}
      },
      banks: {sand: [-0.4, 0.02], grass: [0.05, 0.3]}, away: ['blackskimmer', 'largebilledtern', 'jabiru']
    }
  },
  star: 'yacare',
  /* still: no surf; dark: how much sooner than other water it hides its bed: it lies a hand deep over mud and mirrors the sky */
  still: 1,
  dark: 16,
  banks: {sand: [0, 0.6], grass: [0.2, 0.75]},
  layouts: {wetland: 3, lakes: 1.6, river: 1.3, plain: 1.2},
  titles: {wetland: 'Flooded plain', lakes: 'Bays of the Pantanal', river: 'River in the Pantanal', plain: 'Plain of the Pantanal'},
  hill: [2, 5],
  looks: {golden: 1.8, rose: 1.8, ember: 1.1, silver: 0.9, jade: 0.5},
  sky: {mist: 1.7, noon: 0.8, grey: 0.4, rain: 0.3, storm: 0.4},
  ground: {
    sand: rgb(0.56, 0.47, 0.33), rock: rgb(0.33, 0.28, 0.23), rock2: rgb(0.4, 0.33, 0.25), grassA: rgb(0.3, 0.38, 0.11),
    grassB: rgb(0.42, 0.42, 0.15), water: rgb(0.03, 0.05, 0.035)
  },
  far: [2, 5],
  cover: 0.8,
  woodAt: 0.5,
  glades: 3,
  wind: 0.7,
  trees: ['pinkipe', 'paratudo', 'caranda', 'acuri', 'cambara', 'figueira', 'inga', 'anttree', 'lixeira'],
  treeN: [7, 8],
  shrubs: ['bushmorningglory', 'redcombretum', 'canjiqueira', 'candlebush'],
  shrubN: [2, 3],
  low: [
    'mimosograss', 'foxtailgrass', 'pantanalrice', 'piri', 'taboa', 'thalia', 'burhead', 'primrosewillow', 'melochia', 'marshmallow', 'milkwort',
    'indianheliotrope', 'parrotheliconia', 'waterprimrose'
  ],
  flowerN: [5, 7],
  float: {victoria: 1, aguape: 0.9, camalote: 0.7, waterpoppy: 0.6, waterlettuce: 0.35},
  fauna: [
    'capybara', 'marshdeer', 'yacare', 'jabiru', 'woodstork', 'cocoi', 'roseate', 'egret', 'hyacinthmacaw', 'toucan', 'rhea', 'screamer', 'snailkite',
    'yellowheadedvulture', 'blackskimmer', 'whitefacedduck', 'neotropiccormorant', 'bulldogbat'
  ],
  faunaN: [10, 12],
  smallLife: ['jacana', 'snowyegret', 'buffneckedibis', 'monkparakeet', 'whitewingedswallow', 'largebilledtern', 'cattleegret'],
  smallN: [5, 7]
};
export const LORE = `
Pink ipê: It drops every leaf before it flowers. For a week or two in the dry season it is nothing but pink.
Yellow ipê: It grows in open groves on ground that floods each year. Its corky bark keeps fire out.
Caranda palm: It stands in the flood for months and in the dust for the rest of the year. It grows in stands of its own, the carandazal, as far as one can see.
Acuri palm: Cattle and peccaries clean the flesh off its nuts, and hyacinth macaws come after them to crack what is left.
Cambara: It can stand in water for months. Young trees move out over the flooded grass and form whole woods of their own.
Fig tree: Its trunk is held up by broad plates at the foot. When it fruits, birds and bats come from far.
Riverside inga: Its long pods hold a sweet white pulp round the seeds. Fish wait under it for what falls.
Ant tree: Fierce ants live in its hollow twigs and drive off whatever climbs it. Its red flowers are on the female trees.
Bush morning glory: It stands with its feet in the water and flowers all year. Cattle that eat it fall ill.
Pantanal combretum: Its orange brushes drip a thick nectar that parrots and orioles come to drink in the dry season.
Canjiqueira: It spreads over the grass in the dry years. Its small sour fruits are made into juice and ice cream.
Candle bush: Its flowers stand up like yellow candles. Ants guard it in return for its nectar.
Sandpaper tree: Its leaves are so rough that people scour pans with them. It stands bent and corky among the grass.
Mimoso grass: It greens the ground as soon as the water draws back. Capybaras and deer crop it like a lawn.
West Indian foxtail grass: Its white plumes shine against a low sun. It takes the ground that the flood hardly reaches.
Broad-leaved wild rice: It is wild kin of our rice, and grows up through the flood as the water rises. Ducks live on its seeds.
Giant sedge: It is kin to papyrus, and makes beds higher than a man. Marsh deer lie up in them.
Southern cattail: One brown head sheds a hundred thousand seeds or more, each on a thread of down.
Alligator flag: Its flower snaps shut round a bee's tongue to dust it with pollen. The stems hang on after the flood.
Burhead: Its heart-shaped leaves stand above the water and its white flowers last a day.
Primrose-willow: It roots under water and flowers above it. Its pods float off with the current.
Pink melochia: It comes up on the mud the flood leaves behind. Its flowers open for one morning.
Marsh hibiscus: Each great pink flower lasts one day. Its stems are covered with hairs that sting a little.
Pantanal milkwort: Its small heads colour wet sand where little else flowers.
Indian heliotrope: Its flowers sit in two rows on a stalk that uncurls like the tail of a scorpion.
Parrot heliconia: Its bright bracts hold a little water each. Hummingbirds drink from the flowers inside.
Creeping water primrose: It runs out over the water on hollow stems, and stands up again on the mud when that is gone.
Santa Cruz water lily: Its flower opens white at dusk, shuts a beetle in for the night, and opens pink on the next. The rim of the leaf is turned up, with spines beneath.
Water hyacinth: Air in its swollen stalks keeps it afloat. Whole islands of it drift down the rivers with the flood.
Anchored water hyacinth: Unlike its drifting cousin it is rooted in the bed. Its long stems reach out over the water.
Water poppy: Its yellow flowers stand a hand above the water and last one day.
Water lettuce: It is a single plant of soft pleated leaves that no water wets. It roots in nothing but the water.
Capybara: It is the largest rodent there is, and may weigh sixty kilos. Its eyes, ears and nose lie high on its head, so that it can swim with little else above the water.
Yacare caiman: Where the ponds shrink in the dry season it lies on the banks by the hundred. It lives mostly on fish and snails.
Marsh deer: It is the largest deer of South America. Its long hooves spread, with skin between them, to carry it over the mud.
Jabiru: It is the tallest flying bird of South America. Its nest of sticks is used year after year and grows as wide as a man is tall.
Wood stork: It fishes by touch, with its bill open in the water. It snaps shut on a fish faster than an eye can blink.
Cocoi heron: It is the largest heron of South America. It stands alone and still, and defends its stretch of shore.
Buff-necked ibis: A pair calls loudly together, morning and evening. It walks the short grass for insects and frogs.
Southern screamer: Its call carries for kilometres. It is kin to the ducks, yet has hardly a web, and two sharp spurs on each wing.
Greater rhea: It cannot fly, but runs with its wings spread for a sail. The male sits on the eggs of many females.
Wattled jacana: Its toes are so long that it walks on floating leaves. The male alone hatches the eggs and leads the young.
White-faced whistling duck: It whistles as it flies, by night as much as by day. It lives in Africa as well.
Hyacinth macaw: It is the largest parrot that flies. It lives almost wholly on the nuts of two palms, and pairs stay together for life.
Toco toucan: Its great bill is hollow and light. The blood that runs through it lets the bird lose heat.
Monk parakeet: It is the only parrot that builds a nest of sticks. Many pairs live in one, each with a door of its own.
Black skimmer: Its lower bill is the longer one. It flies with that in the water and snaps shut when it touches a fish.
Large-billed tern: It nests on the sandbanks that the rivers lay bare in the dry season.
Neotropic cormorant: It dives from the water and chases fish below. Then it sits with its wings hung out to dry.
White-winged swallow: It keeps low over the water all day, and nests in holes in dead trees that stand in it.
Snail kite: It lives on water snails. Its thin hooked bill draws them out of the shell.
Lesser yellow-headed vulture: It flies low over the marsh, rocking from side to side, and finds its food by smell.
`;
export const PLACE = {
  name: 'The Pantanal',
  at: [-18, -57],
  story: 'It is the largest wetland on Earth that lies inland. Every year the rains let the Paraguay river rise over a plain so flat that the water takes months to drain away. | In the dry season it shrinks to pools full of fish, and the birds come by the thousand.',
  good: [256, 253, 567, 157, 189]
};
