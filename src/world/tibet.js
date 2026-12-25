// THE TIBETAN PLATEAU: the Changtang and its lakes, 4,300 to 5,000 metres up: a region of its own (REGION). Low soft bare
// hills in ochre, mauve and olive, one behind the other (folds); lakes of turquoise and ultramarine with a shore of pale
// shingle and their old beaches above it; along one side of the horizon a single wall of snow mountains (peaks.js: wall);
// and over all of it the shadows of clouds (shade). No tree grows there. The turf is moss green for two months, then straw
// and rust, and in winter the wind leaves a thin snow with the grass standing through it. Far from any sea.
// nature.js takes its kinds up into the catalogue. Where each kind was looked up: docs/RANGES.md.
import {rgb, shrub, evergreen, deciduous, cushion, flower, grass, quad, wader, swimmer, flock, soarer} from './kinds.js';

const GREYWOOD = rgb(0.3, 0.26, 0.23);
export const FLORA = {
  tibetcaragana: shrub('Tibetan peashrub', 'Caragana versicolor', 0.3, 0.7, 1.5, {
    summer: rgb(0.24, 0.3, 0.12), autumn: rgb(0.42, 0.3, 0.14), winter: rgb(0.3, 0.24, 0.17)
  }, {trunk: GREYWOOD, solo: 2.2, bloom: {summer: rgb(0.94, 0.72, 0.14)}}),
  shrubbycinquefoil: shrub('Small-leaved cinquefoil', 'Dasiphora parvifolia', 0.3, 0.8, 1.2, {
    summer: rgb(0.22, 0.31, 0.13), autumn: rgb(0.55, 0.31, 0.12), winter: 0
  }, {solo: 1.6, bloom: {summer: rgb(0.97, 0.82, 0.16)}}),
  tibetseabuckthorn: shrub('Tibetan sea buckthorn', 'Hippophae tibetana', 0.25, 0.7, 1.6, {
    summer: rgb(0.32, 0.38, 0.24), autumn: rgb(0.62, 0.44, 0.16), winter: 0
  }, {trunk: GREYWOOD, e: [0.7, 2.6], bank: 0.16, fruit: {autumn: rgb(0.95, 0.46, 0.06)}}),
  creepingtamarisk: shrub('Creeping false tamarisk', 'Myricaria prostrata', 0.08, 0.22, 4, {
    summer: rgb(0.34, 0.4, 0.3), autumn: rgb(0.62, 0.36, 0.2), winter: rgb(0.36, 0.25, 0.2)
  }, {trunk: rgb(0.32, 0.14, 0.1), e: [0.6, 1.9], bank: 0.2, bloom: {summer: rgb(0.86, 0.5, 0.62)}}),
  pingiijuniper: shrub('Ping juniper', 'Juniperus pingii', 0.3, 0.8, 2.2, evergreen(rgb(0.1, 0.16, 0.1)), {solo: 1})
};
export const LOW = {
  kobresia: grass('Tibetan turf sedge', 'Carex parvula', 0.05, 0.12),
  featherstipa: grass('Purple feather grass', 'Stipa purpurea', 0.2, 0.45, {sparse: 0.6}),
  moorcroftsedge: grass("Moorcroft's sedge", 'Carex moorcroftii', 0.12, 0.28, {sparse: 0.7}),
  cushionjasmine: cushion('Cushion rock jasmine', 'Androsace tapete', 0.08, 0.2, rgb(0.95, 0.86, 0.84), ['summer'], 'meadow', {blooms: 0.22}),
  mosssandwort: cushion('Moss sandwort', 'Arenaria bryophylla', 0.07, 0.16, rgb(0.93, 0.93, 0.88), ['summer'], 'meadow', {blooms: 0.22}),
  bluepoppy: flower('Prickly blue poppy', 'Meconopsis horridula', 0.2, 0.5, rgb(0.3, 0.46, 0.86), ['summer'], 'meadow'),
  veitchgentian: flower("Veitch's gentian", 'Gentiana veitchiorum', 0.05, 0.1, rgb(0.12, 0.2, 0.82), ['summer', 'autumn'], 'meadow'),
  tibetedelweiss: flower('Dwarf edelweiss', 'Leontopodium pusillum', 0.03, 0.09, rgb(0.86, 0.86, 0.78), ['summer', 'autumn'], 'meadow'),
  yellowlousewort: flower('Long-tubed lousewort', 'Pedicularis longiflora', 0.1, 0.2, rgb(0.97, 0.8, 0.14), ['summer'], 'shore'),
  incarvillea: flower('Tibetan trumpet flower', 'Incarvillea younghusbandii', 0.05, 0.1, rgb(0.82, 0.3, 0.56), ['summer'], 'shore'),
  tibetdelphinium: flower('Tibetan larkspur', 'Delphinium caeruleum', 0.1, 0.3, rgb(0.24, 0.32, 0.86), ['summer', 'autumn'], 'meadow', {spike: 1}),
  smalllocoweed: flower('Small-leaved locoweed', 'Oxytropis microphylla', 0.06, 0.16, rgb(0.72, 0.34, 0.68), ['summer'], 'shore', {spike: 1}),
  flaccidaster: flower('Tibetan aster', 'Aster flaccidus', 0.08, 0.2, rgb(0.6, 0.48, 0.86), ['summer'], 'meadow')
};
const WHITE = rgb(0.92, 0.91, 0.88),
  BLACK = rgb(0.045, 0.042, 0.042),
  dog = {len: 1.45, deep: 0.42, leg: 0.56, neck: 0.32, na: 0.35, head: 0.36, brush: 1, nograze: 1},
  hare = {len: 1.45, deep: 0.5, leg: 0.42, neck: 0.12, na: 0.6, head: 0.42},
  marmot = {len: 2.1, deep: 0.8, leg: 0.2, neck: 0.1, na: 0.3, head: 0.5, thick: 1};
export const FAUNA = {
  wildyak: quad('Wild yak', 'Bos mutus', 1.8, [5, 14], 'meadow', rgb(0.045, 0.034, 0.03), rgb(0.095, 0.064, 0.044), {
    len: 1.32, deep: 0.62, leg: 0.4, neck: 0.22, na: -0.1, head: 0.37, hump: 0.17, horn: 1, thick: 1, muz: rgb(0.4, 0.37, 0.33),
    mane: rgb(0.038, 0.03, 0.027), groups: [1, 2], spread: 1.3
  }),
  kiang: quad('Kiang', 'Equus kiang', 1.38, [5, 16], 'meadow', rgb(0.42, 0.2, 0.09), rgb(0.86, 0.8, 0.7), {
    len: 1.24, deep: 0.5, neck: 0.46, na: 0.7, head: 0.44, mane: rgb(0.09, 0.055, 0.04), tail: 1, muz: rgb(0.8, 0.74, 0.65),
    legc: rgb(0.86, 0.8, 0.7), under: rgb(0.88, 0.83, 0.74), groups: [1, 2], spread: 1.2
  }),
  chiru: quad('Chiru', 'Pantholops hodgsonii', 0.82, [8, 22], 'meadow', rgb(0.66, 0.5, 0.36), WHITE, {
    horn: 1, pale: 1, shins: rgb(0.12, 0.085, 0.07), legc: rgb(0.76, 0.66, 0.54), deep: 0.48, leg: 0.52, groups: [1, 2]
  }),
  tibetgazelle: quad('Tibetan gazelle', 'Procapra picticaudata', 0.6, [4, 11], 'meadow', rgb(0.47, 0.38, 0.28), WHITE, {
    horn: 1, pale: 1, legc: rgb(0.66, 0.57, 0.45), groups: [1, 2]
  }),
  tibetfox: quad('Tibetan fox', 'Vulpes ferrilata', 0.3, [1, 2], 'meadow', rgb(0.5, 0.31, 0.15), rgb(0.34, 0.27, 0.2), {
    ...dog, len: 1.6, leg: 0.48, deep: 0.46, ear: 0.8, head: 0.44, square: rgb(0.45, 0.35, 0.24), mouse: 1, groups: [1, 1], hunt: 1
  }),
  woollyhare: quad('Woolly hare', 'Lepus oiostolus', 0.3, [1, 3], 'meadow', rgb(0.42, 0.34, 0.24), rgb(0.52, 0.46, 0.38), {
    ...hare, ear: 2.7, scut: rgb(0.3, 0.27, 0.24), groups: [1, 3]
  }),
  himalayanmarmot: quad('Himalayan marmot', 'Marmota himalayana', 0.23, [3, 9], 'meadow', rgb(0.5, 0.36, 0.2), rgb(0.62, 0.47, 0.28), {
    ...marmot, muz: rgb(0.3, 0.2, 0.13), burrow: 0.18, groups: [1, 3]
  }),
  plateaupika: quad('Plateau pika', 'Ochotona curzoniae', 0.085, [7, 18], 'meadow', rgb(0.56, 0.45, 0.31), rgb(0.68, 0.58, 0.43), {
    len: 1.7, deep: 0.84, leg: 0.16, neck: 0.06, na: 0.4, head: 0.62, thick: 1, muz: rgb(0.4, 0.3, 0.2), burrow: 0.09, groups: [2, 4]
  }),
  blackneckedcrane: wader('Black-necked crane', 'Grus nigricollis', 1.2, [2, 5], rgb(0.72, 0.72, 0.73), {
    col2: BLACK, legc: BLACK, bustle: 1, crown: rgb(0.8, 0.07, 0.06), hab: 'shore', groups: [1, 2], two: 'neck bustle',
    bill: rgb(0.42, 0.4, 0.34), when: ['summer', 'autumn']
  }),
  tibetsnowcock: wader('Tibetan snowcock', 'Tetraogallus tibetanus', 0.46, [3, 8], rgb(0.5, 0.45, 0.4), {
    col2: rgb(0.86, 0.85, 0.82), legc: rgb(0.72, 0.28, 0.14), hab: 'meadow', two: 'belly', neckc: rgb(0.42, 0.43, 0.45),
    bill: rgb(0.86, 0.42, 0.14), fleck: rgb(0.2, 0.17, 0.15), streak: rgb(0.2, 0.18, 0.17)
  }),
  tibetpartridge: wader('Tibetan partridge', 'Perdix hodgsoniae', 0.29, [5, 13], rgb(0.46, 0.36, 0.25), {
    col2: rgb(0.8, 0.77, 0.7), legc: rgb(0.5, 0.45, 0.36), hab: 'meadow', two: 'belly', neckc: rgb(0.56, 0.3, 0.15),
    bill: rgb(0.45, 0.46, 0.4), fleck: rgb(0.24, 0.14, 0.09), patch: rgb(0.07, 0.06, 0.06)
  }),
  ruddyshelduck: swimmer('Ruddy shelduck', 'Tadorna ferruginea', 0.64, [2, 9], rgb(0.72, 0.32, 0.09), {
    col2: rgb(0.86, 0.66, 0.42), neckc: rgb(0.8, 0.48, 0.2), breast: rgb(0.74, 0.35, 0.11), back: rgb(0.74, 0.35, 0.11), prim: BLACK,
    stern: BLACK, bill: BLACK, feet: BLACK, when: ['summer', 'autumn']
  }),
  barheadedgoose: flock('Bar-headed goose', 'Anser indicus', 1.5, [8, 22], rgb(0.6, 0.61, 0.62), {
    under: rgb(0.7, 0.7, 0.7), flight: rgb(0.2, 0.2, 0.21), flightu: rgb(0.5, 0.5, 0.52), head: rgb(0.9, 0.89, 0.86), neckc: rgb(0.17, 0.14, 0.12),
    bill: rgb(0.95, 0.62, 0.16), tip: rgb(0.1, 0.1, 0.1), vee: 1, passes: ['autumn'], alt: [22, 46], when: ['summer', 'autumn']
  }),
  redbilledchough: flock('Red-billed chough', 'Pyrrhocorax pyrrhocorax', 0.85, [8, 24], rgb(0.03, 0.03, 0.035), {
    bill: rgb(0.82, 0.1, 0.05), glide: 0.5, swirl: 1, alt: [14, 40]
  }),
  tibetsnowfinch: flock('Tibetan snowfinch', 'Montifringilla henrici', 0.36, [12, 34], rgb(0.38, 0.29, 0.22), {
    under: rgb(0.66, 0.62, 0.57), head: rgb(0.4, 0.35, 0.3), flight: WHITE, flightu: WHITE, tailc: WHITE, tip: BLACK, swirl: 1, alt: [3, 12]
  }),
  himalayangriffon: soarer('Himalayan griffon', 'Gyps himalayensis', 2.9, rgb(0.6, 0.48, 0.33), {
    under: rgb(0.74, 0.64, 0.5), flight: rgb(0.08, 0.07, 0.06), head: rgb(0.86, 0.82, 0.74), bill: rgb(0.72, 0.68, 0.56), n: [2, 6],
    tip: rgb(0.08, 0.07, 0.06)
  }),
  uplandbuzzard: soarer('Upland buzzard', 'Buteo hemilasius', 1.55, rgb(0.42, 0.31, 0.2), {
    under: rgb(0.76, 0.68, 0.56), flightu: rgb(0.82, 0.79, 0.73), carpal: rgb(0.15, 0.1, 0.07), n: [1, 2]
  }),
  saker: soarer('Saker falcon', 'Falco cherrug', 1.15, rgb(0.36, 0.25, 0.16), {
    n: [1, 1], under: rgb(0.8, 0.73, 0.62), head: rgb(0.74, 0.66, 0.54), flight: rgb(0.18, 0.13, 0.1), tailc: rgb(0.42, 0.32, 0.22)
  })
};
/* shade: how strong the shadows of clouds lie on the land, 0 to 1, over what every land has, and how large they are;
   air: how thick the air is to what it is lower down; strands: the old beaches of its lakes show; folds: how high the
   bare hills go past where the eye travels, in rows one behind the other, and their colours (ground.fold: three of
   them); peaks.wall: the mountains stand along one side alone, as a wall */
export const REGION = {
  title: 'The Tibetan plateau',
  where: 'the roof of the world',
  weight: 1,
  lean: 0.45, inland: 1, apart: 1,
  shade: 1, folds: 54, air: 0.42, strands: 1,
  peaks: {wall: {wide: [1.05, 1.5]}, h: [360, 460], tree: [60, 90], snow: [105, 140]},
  seasons: {summer: 3, autumn: 3, winter: 1.4},
  season: {
    summer: {name: 'summer', sky: {rain: 1.6, storm: 1.4}},
    autumn: {
      name: 'autumn', looks: {golden: 2, ember: 1.2},
      ground: {grassA: rgb(0.54, 0.4, 0.15), grassB: rgb(0.44, 0.24, 0.1)}
    },
    winter: {
      name: 'winter', away: ['himalayanmarmot', 'brownheadedgull', 'grebe', 'redshank', 'goosander'], snow: 0.56, ice: 2.2,
      sky: {noon: 0.5, snow: 1.2, grey: 0.6},
      looks: {silver: 2.4, azure: 2, rose: 0.25, ember: 0.2},
      ground: {grassA: rgb(0.56, 0.44, 0.25), grassB: rgb(0.46, 0.33, 0.2)}
    }
  },
  layouts: {lakes: 3, plain: 1.6, hills: 1.4, wetland: 1.3, river: 1.2, valley: 0.7},
  titles: {
    lakes: 'Great lake of the plateau', plain: 'The high plain', hills: 'Bare hills of the plateau',
    wetland: 'Hummock meadow', river: 'River of the plateau', valley: 'Valley under the snows'
  },
  hill: [8, 14],
  looks: {azure: 2, silver: 1.5, golden: 1.5, rose: 1, ember: 0.7, jade: 0.2},
  sky: {noon: 0.9, grey: 0.35, mist: 0.2, rain: 1, storm: 1, night: 0.9},
  ground: {
    sand: rgb(0.48, 0.42, 0.33), rock: rgb(0.44, 0.32, 0.27), rock2: rgb(0.56, 0.43, 0.32),
    grassA: rgb(0.17, 0.23, 0.055), grassB: rgb(0.29, 0.24, 0.09),
    fold: [rgb(0.5, 0.34, 0.17), rgb(0.36, 0.23, 0.24), rgb(0.28, 0.27, 0.13)],
    water: rgb(0.004, 0.075, 0.16), bed: rgb(0.1, 0.34, 0.36)
  },
  far: [2, 4],
  cover: 0.58,
  woodAt: 0.6,
  boulders: 14,
  wind: 1.2,
  trees: [],
  treeN: [0, 0],
  shrubs: ['tibetcaragana', 'shrubbycinquefoil', 'tibetseabuckthorn', 'creepingtamarisk', 'pingiijuniper'],
  shrubN: [3, 4],
  /* more tufts to a step where its turf is thick (sow in flora.js) */
  full: 2,
  /* groups of its own shrubs by the way of the eye, and heaps of stones (bareland.js) */
  near: {
    plain: [
      {key: 'tibetcaragana', groups: [31, 39], n: [5, 12], wide: 13, room: 1.6, from: 8, to: 38},
      {key: 'shrubbycinquefoil', groups: [10, 16], n: [4, 9], wide: 11, room: 1.5, from: 8, to: 36}
    ],
    hills: [
      {key: 'tibetcaragana', groups: [21, 26], n: [5, 12], wide: 13, room: 1.6, from: 8, to: 38},
      {key: 'pingiijuniper', groups: [18, 23], n: [2, 5], wide: 11, room: 2.4, from: 9, to: 40},
      {key: 'shrubbycinquefoil', groups: [10, 16], n: [4, 9], wide: 11, room: 1.5, from: 8, to: 36}
    ],
    lakes: [
      {key: 'tibetcaragana', groups: [21, 29], n: [5, 12], wide: 13, room: 1.6, from: 8, to: 38},
      {key: 'creepingtamarisk', groups: [10, 16], n: [4, 9], wide: 14, room: 2, from: 8, to: 34}
    ],
    river: [
      {key: 'creepingtamarisk', groups: [23, 31], n: [4, 9], wide: 14, room: 2, from: 8, to: 34},
      {key: 'shrubbycinquefoil', groups: [13, 18], n: [4, 9], wide: 11, room: 1.5, from: 8, to: 36}
    ]
  },
  blocks: {plain: 31, hills: 75, lakes: 44, river: 48},
  low: [
    'kobresia', 'featherstipa', 'moorcroftsedge', 'cushionjasmine', 'mosssandwort', 'bluepoppy', 'veitchgentian',
    'tibetedelweiss', 'yellowlousewort', 'incarvillea', 'flaccidaster', 'tibetdelphinium', 'smalllocoweed', 'silverweed'
  ],
  flowerN: [5, 7],
  fauna: [
    'wildyak', 'kiang', 'chiru', 'tibetgazelle', 'tibetfox', 'wolf', 'blackneckedcrane', 'barheadedgoose', 'ruddyshelduck',
    'brownheadedgull', 'grebe', 'himalayangriffon', 'lammergeier', 'uplandbuzzard', 'saker', 'himalayanmarmot'
  ],
  faunaN: [7, 9],
  smallLife: [
    'plateaupika', 'woollyhare', 'tibetsnowcock', 'tibetpartridge', 'redbilledchough', 'tibetsnowfinch',
    'hornedlark', 'redshank', 'goosander', 'raven'
  ],
  smallN: [5, 7]
};
export const LORE = `
Tibetan peashrub: Its old leaf stalks stay on the twigs and harden into thorns. A bush of it shelters grass that the herds would else eat.
Small-leaved cinquefoil: It flowers yellow all summer, at heights where few shrubs can live. Tea has been made of its leaves.
Tibetan sea buckthorn: It grows no higher than a knee, and feeds itself with nitrogen from the air. Its sour orange berries hang on into the winter.
Creeping false tamarisk: It lies flat on the gravel of rivers, where nothing taller would stand the wind and the floods.
Ping juniper: Its smoke is burnt as incense in Tibet. High up it creeps along the ground, and a trunk as thick as an arm may be centuries old.
Tibetan turf sedge: It is a few centimetres high, and its roots make a felt so dense that it can be cut like sods. It covers more of the plateau than any other plant.
Purple feather grass: The long feathered awn of its seed drills it into the soil as it dries and wets. Whole steppes shine violet with it at the end of summer.
Moorcroft's sedge: It holds the sand together with long runners, and grows where the wind has torn the turf open.
Cushion rock jasmine: A cushion the size of a hand may be decades old. Inside it is warmer than the air, and small insects live there.
Moss sandwort: It has been found higher than nearly any other flowering plant on Earth, above 6,000 metres on Everest.
Prickly blue poppy: It grows for years as a rosette of spines, flowers once, and dies. Few flowers are as blue.
Veitch's gentian: It opens in the sun and shuts when a cloud comes over. It flowers when the grass has already turned.
Dwarf edelweiss: The white star is made of woolly leaves; the flowers are the small yellow heads in its middle. The wool keeps off the cold and the hard light.
Long-tubed lousewort: Its flower has a tube as long as a finger. It stands with its feet in the wet and takes part of its food from the roots of its neighbours.
Tibetan trumpet flower: Its large pink trumpets lie on the bare gravel, with hardly a leaf to be seen under them.
Tibetan larkspur: The colour is in its outer leaves, one of which runs back into a spur. All of it is poisonous.
Small-leaved locoweed: Its leaves are sticky and smell strongly. Animals that eat much of its kin lose their way and their balance.
Tibetan aster: Each stalk bears a single head. It is one of the last that still flower on the highest scree.
Wild yak: Its coat hangs to its knees, and under it lies a wool so fine that it can stand 40 degrees of frost. It is larger than the tame yak, and there are not many thousands left.
Kiang: The largest of the wild asses. Herds of it like to gallop beside whoever crosses the plain, for no reason that is known.
Chiru: Its wool is the finest there is, and it was nearly shot out for shawls. Each summer the females walk hundreds of kilometres to one place to give birth.
Tibetan gazelle: When it is alarmed the hair of its rump spreads into a white heart that is seen from far away.
Tibetan fox: Its broad square face is all fur. It walks behind a bear that digs for pikas, and catches those that get away.
Woolly hare: By day it sits in a hollow out of the wind. The grey of its rump is seen as it runs.
Himalayan marmot: It sleeps for half the year in a burrow, whole families together. Few mammals live higher.
Plateau pika: It neither sleeps through the winter nor moves away, but lives on what little grass there is. Snowfinches nest in its burrows.
Black-necked crane: The last of all cranes to be known to science, in 1876. It breeds on the marshes of the plateau, higher than any other.
Tibetan snowcock: It walks uphill to feed and glides down across the valley. In spring its call carries from slope to slope at dawn.
Tibetan partridge: It runs rather than flies. In autumn the coveys stay together, and scratch for seeds and roots on the slopes.
Ruddy shelduck: It nests in holes, in a cliff or an old burrow, often far from the water. In Buddhist lands it is held sacred for the colour of its coat.
Bar-headed goose: It crosses the Himalaya twice a year. Its blood takes up oxygen more readily than that of other geese.
Red-billed chough: It digs insects out of the turf with its long red bill, and plays in the wind along the cliffs.
Tibetan snowfinch: It lives here all year round, up to the edge of the ice, and picks seeds off the snow.
Himalayan griffon: Among the heaviest birds that fly. It can clear a dead yak to the bone with its fellows within hours.
Upland buzzard: It lives on pikas, and breeds well only in years when there are many. It waits for them on the ground, or on a pole.
Saker falcon: It takes a pika or a lark in a low fast flight over the plain. On the plateau it stays through the winter.
`;
export const PLACE = {
  name: 'Tibet', at: [32, 89], good: [103, 120, 131, 117, 115],
  story:
    'The highest and largest plateau on Earth, more than 4,500 metres up on average. ' +
    'It rose when India ran into Asia, and it is rising still. | ' +
    'Many of its great lakes have no way out, and are salt. The Yangtze, the Mekong and the Indus begin on it.'
};
