// KAMCHATKA, the volcanoes at the end of Asia: a region of its own (REGION). Steep cones striped with snow stand over
// everything (snowcones.js), one now and then with a plume; under them open park woods of stone birch, crooked, wide and
// pale, over herbs as high as a man; thickets of alder and dwarf pine; clear rivers and lakes that turn red with sockeye
// salmon at the end of summer (salmonrun.js), with bears in them. Three seasons: the short green summer, September when
// the tundra is crimson and the birches gold, and a winter of heavy snow, when Steller's sea eagles and whooper swans
// keep to the water that stays open. nature.js takes its kinds up into the catalogue. Where each was looked up:
// docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, deciduous, cushion, flower, grass, quad, wader, swimmer, flock
} from './kinds.js';

export const FLORA = {
  stonebirch: tree('Stone birch', 'Betula ermanii', 'round', 6.5, 11, 0.52,
    deciduous(rgb(0.13, 0.26, 0.065), [rgb(0.86, 0.66, 0.14), rgb(0.78, 0.54, 0.1), rgb(0.9, 0.74, 0.26)]), rgb(0.66, 0.62, 0.56),
    {trunk2: rgb(0.86, 0.81, 0.73), solo: 5}
  ),
  sweetpoplar: tree('Sweet-scented poplar', 'Populus suaveolens', 'round', 13, 21, 0.27,
    deciduous(rgb(0.12, 0.25, 0.08), [rgb(0.88, 0.7, 0.1), rgb(0.8, 0.6, 0.08)]), rgb(0.36, 0.34, 0.29)
  ),
  hairyalder: tree('Hairy alder', 'Alnus hirsuta', 'round', 8, 14, 0.36, deciduous(rgb(0.075, 0.18, 0.06), rgb(0.3, 0.3, 0.1)),
    rgb(0.27, 0.26, 0.25)
  ),
  sachalinwillow: tree('Sakhalin willow', 'Salix udensis', 'round', 5, 10, 0.45,
    deciduous(rgb(0.15, 0.27, 0.1), [rgb(0.84, 0.68, 0.14), rgb(0.66, 0.56, 0.14)]), rgb(0.27, 0.25, 0.2)
  ),
  dwarfpine: shrub('Siberian dwarf pine', 'Pinus pumila', 1.2, 2.8, 1.5, evergreen([rgb(0.045, 0.115, 0.07), rgb(0.06, 0.135, 0.075)]), {solo: 3}),
  elderrowan: shrub('Siberian mountain ash', 'Sorbus sambucifolia', 1.1, 2.3, 0.95,
    deciduous(rgb(0.08, 0.2, 0.06), [rgb(0.75, 0.2, 0.06), rgb(0.82, 0.42, 0.08)]),
    {bloom: {summer: rgb(0.95, 0.94, 0.88), autumn: rgb(0.85, 0.07, 0.03)}, solo: 2}
  ),
  goldenrhododendron: shrub('Golden rhododendron', 'Rhododendron aureum', 0.3, 0.75, 1.4, evergreen(rgb(0.065, 0.16, 0.055)), {
    bloom: {summer: rgb(0.95, 0.9, 0.52)}, solo: 3.4, lush: 1
  }),
  kamchatkaspirea: shrub("Beauverd's spirea", 'Spiraea beauverdiana', 0.4, 0.9, 1.15,
    deciduous(rgb(0.11, 0.22, 0.07), [rgb(0.8, 0.36, 0.07), rgb(0.7, 0.16, 0.06)]), {bloom: {summer: rgb(0.95, 0.85, 0.86)}, solo: 2.6}
  ),
  kamchatkarose: shrub('Kamchatka rose', 'Rosa amblyotis', 0.9, 1.8, 1, deciduous(rgb(0.1, 0.22, 0.065), rgb(0.72, 0.4, 0.09)), {
    bloom: {summer: rgb(0.9, 0.36, 0.5), autumn: rgb(0.82, 0.1, 0.04)}, solo: 2.2
  })
};
const SUMMER = ['summer'];
export const LOW = {
  reedgrass: grass('Purple reed-grass', 'Calamagrostis purpurea', 0.8, 1.5, {
    col: {summer: rgb(0.2, 0.32, 0.1), autumn: rgb(0.72, 0.52, 0.2), winter: rgb(0.66, 0.54, 0.32)}
  }),
  /* the tall herbs: in July and August they stand over a man's head, under the birches and along the water */
  shelomaynik: flower('Kamchatka meadowsweet', 'Filipendula camtschatica', 1.5, 2.6, rgb(0.95, 0.93, 0.84), SUMMER, 'wood'),
  hempragwort: flower('Hemp-leaved ragwort', 'Jacobaea cannabifolia', 1.2, 2.1, rgb(0.96, 0.78, 0.08), SUMMER, 'meadow'),
  cowparsnip: flower('Cow parsnip', 'Heracleum maximum', 1.1, 2, rgb(0.95, 0.95, 0.9), SUMMER, 'meadow'),
  greatmonkshood: flower('Kamchatka monkshood', 'Aconitum maximum', 0.9, 1.6, rgb(0.2, 0.17, 0.6), ['summer', 'autumn'], 'shore', {spike: 1}),
  chocolatelily: flower('Chocolate lily', 'Fritillaria camschatcensis', 0.25, 0.5, rgb(0.13, 0.035, 0.06), SUMMER, 'meadow'),
  avalanchelily: flower('Kamchatka lily', 'Lilium debile', 0.35, 0.65, rgb(0.96, 0.36, 0.05), SUMMER, 'meadow'),
  setosairis: flower('Beachhead iris', 'Iris setosa', 0.35, 0.75, rgb(0.34, 0.24, 0.74), SUMMER, 'shore', {spike: 1}),
  riederglobe: flower("Rieder's globeflower", 'Trollius riederianus', 0.25, 0.5, rgb(0.98, 0.72, 0.06), SUMMER, 'shore'),
  woollygeranium: flower('Woolly geranium', 'Geranium erianthum', 0.3, 0.6, rgb(0.42, 0.34, 0.82), SUMMER, 'meadow'),
  kamchatkarhododendron: cushion('Kamchatka rhododendron', 'Rhododendron camtschaticum', 0.1, 0.22, rgb(0.8, 0.1, 0.4), ['summer', 'autumn'], 'meadow', {
    shift: {autumn: {col: rgb(0.78, 0.1, 0.05), fl: 'none'}}
  }),
  mountainheath: cushion('Blue heath', 'Phyllodoce caerulea', 0.1, 0.22, rgb(0.78, 0.4, 0.68), SUMMER, 'meadow')
};
const WHITE = rgb(0.94, 0.94, 0.93),
  BLACK = rgb(0.04, 0.04, 0.045);
export const FAUNA = {
  snowsheep: quad('Snow sheep', 'Ovis nivicola', 0.98, [3, 8], 'meadow', rgb(0.36, 0.28, 0.21), rgb(0.72, 0.68, 0.6), {
    deep: 0.52, neck: 0.32, na: 0.6, horn: 2, pale: 1, groups: [1, 2]
  }),
  blackcappedmarmot: quad('Black-capped marmot', 'Marmota camtschatica', 0.2, [3, 8], 'meadow', rgb(0.42, 0.28, 0.16), rgb(0.6, 0.38, 0.2), {
    len: 2.1, deep: 0.8, leg: 0.2, neck: 0.1, na: 0.3, head: 0.5, thick: 1, muz: rgb(0.4, 0.31, 0.2), hood: rgb(0.075, 0.05, 0.04), burrow: 0.17,
    groups: [1, 3]
  }),
  harlequin: swimmer('Harlequin duck', 'Histrionicus histrionicus', 0.42, [3, 9], rgb(0.18, 0.24, 0.33), {
    col2: rgb(0.13, 0.18, 0.27), back: rgb(0.1, 0.13, 0.19), cheek: WHITE, ring: WHITE, breast: rgb(0.2, 0.27, 0.36), stern: BLACK,
    bill: rgb(0.3, 0.34, 0.38), feet: rgb(0.3, 0.32, 0.36), side: rgb(0.45, 0.17, 0.08), fem: rgb(0.24, 0.185, 0.14), femh: rgb(0.2, 0.15, 0.11),
    femb: rgb(0.17, 0.13, 0.1), femp: {ring: null, cheek: WHITE, breast: rgb(0.27, 0.21, 0.16), stern: rgb(0.18, 0.14, 0.11)}
  }),
  slatygull: flock('Slaty-backed gull', 'Larus schistisagus', 1.45, [5, 14], rgb(0.15, 0.17, 0.2), {
    under: WHITE, head: WHITE, tailc: WHITE, flightu: rgb(0.62, 0.64, 0.67), bill: rgb(0.92, 0.75, 0.15), tip: BLACK, glide: 0.55
  }),
  nutcracker: flock('Spotted nutcracker', 'Nucifraga caryocatactes', 0.55, [2, 6], rgb(0.2, 0.135, 0.1), {
    under: rgb(0.33, 0.26, 0.2), flight: rgb(0.05, 0.05, 0.06), flightu: rgb(0.12, 0.11, 0.11), tailc: BLACK, tailt: WHITE, bill: BLACK, glide: 0.25,
    alt: [6, 16]
  })
};
/* snowcones: the volcanoes over it (snowcones.js); plume: how often one of them steams; far: how many there are. air:
   how thick the air is. The dwarf pine and the alder keep to the open ground over the woods, and to the banks */
export const REGION = {
  title: 'Kamchatka',
  where: 'the volcanoes at the end of Asia',
  weight: 2,
  lean: 0.15, snowcones: {plume: 0.7}, air: 0.62,
  seasons: {summer: 3, autumn: 3, winter: 1.8},
  season: {
    summer: {name: 'the short summer'},
    autumn: {
      name: 'September', looks: {azure: 2, golden: 1.4, silver: 1.2, rose: 0.8, ember: 0.5},
      ground: {grassA: rgb(0.5, 0.15, 0.06), grassB: rgb(0.55, 0.36, 0.1), tufts: rgb(0.72, 0.5, 0.17)}
    },
    winter: {
      name: 'deep snow', snow: 1, ice: 1.1, sky: {noon: 0, snow: 1.4, night: 1.4}, looks: {azure: 1.6, silver: 1.4, rose: 1.6, golden: 0.8},
      ground: {sand: rgb(0.62, 0.65, 0.72)},
      away: [
        'brownbear', 'blackcappedmarmot', 'commontern', 'jaeger', 'redthroated', 'osprey', 'greenwinged', 'wigeon', 'tuftedduck', 'brambling',
        'greenshank', 'whimbrel'
      ]
    }
  },
  layouts: {lakes: 2.6, river: 2.2, plain: 1.4, hills: 1.5, wetland: 1},
  titles: {
    lakes: 'Lake under the volcanoes', river: 'River of salmon', plain: 'Tundra under the volcanoes', hills: 'Hills of stone birch', wetland: 'Springs and bog'
  },
  hill: [6, 14],
  looks: {azure: 2.2, silver: 1.4, golden: 1.1, rose: 1, ember: 0.5, jade: 0.3},
  sky: {noon: 0.7, grey: 0.6, mist: 0.9, rain: 0.8, storm: 0.6, night: 0.8},
  sunTop: 48,
  ground: {
    sand: rgb(0.2, 0.19, 0.19), rock: rgb(0.17, 0.165, 0.175), rock2: rgb(0.25, 0.22, 0.21), grassA: rgb(0.15, 0.27, 0.075),
    grassB: rgb(0.21, 0.32, 0.1)
  },
  far: [3, 6],
  cover: 0.62,
  woodAt: 0.5,
  boulders: 60,
  always: ['stonebirch'],
  trees: ['whitebirch', 'sweetpoplar', 'hairyalder', 'sachalinwillow'],
  treeN: [1, 2],
  alwaysShrubs: ['dwarfpine', 'greenalder'],
  shrubs: ['elderrowan', 'goldenrhododendron', 'kamchatkaspirea', 'kamchatkarose', 'dwarfbirch', 'bogbilberry', 'bearberry', 'crowberry'],
  shrubN: [3, 4],
  low: [
    'reedgrass', 'sedge', 'shelomaynik', 'hempragwort', 'cowparsnip', 'fireweed', 'greatmonkshood', 'chocolatelily', 'avalanchelily', 'setosairis',
    'riederglobe', 'woollygeranium', 'kamchatkarhododendron', 'mountainheath', 'cottongrass', 'cloudberry', 'riverbeauty', 'lingonberry', 'fringemoss'
  ],
  alwaysLow: {summer: ['reedgrass', 'shelomaynik', 'hempragwort', 'fireweed'], autumn: ['reedgrass'], winter: ['reedgrass']},
  flowerN: [6, 8],
  fauna: [
    'brownbear', 'reindeer', 'snowsheep', 'redfox', 'mountainhare', 'blackcappedmarmot', 'whooper', 'harlequin', 'stellers', 'eagle', 'goldeneagle',
    'raven', 'slatygull', 'redthroated'
  ],
  faunaN: [8, 10],
  smallLife: [
    'goldeneye', 'tuftedduck', 'goosander', 'greenwinged', 'wigeon', 'commontern', 'ptarmigan', 'whiteptarmigan', 'nutcracker', 'jaeger', 'gyrfalcon',
    'osprey', 'brambling', 'whimbrel'
  ],
  smallN: [5, 7]
};
export const LORE = ``;
export const PLACE = {
  name: 'Kamchatka', at: [54, 159], good: [],
  story: 'Some thirty of its volcanoes are awake, and the highest, Klyuchevskaya Sopka, stands 4,700 metres over the woods. No higher one erupts in all Asia. | Millions of sockeye come up to Kurile Lake each summer. Hundreds of bears live on them, and in winter the eagles come for the last.'
};
