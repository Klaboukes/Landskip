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
  cushionjasmine: cushion('Cushion rock jasmine', 'Androsace tapete', 0.08, 0.2, rgb(0.95, 0.86, 0.84), ['summer'], 'meadow', {tint: 0.12}),
  mosssandwort: cushion('Moss sandwort', 'Arenaria bryophylla', 0.07, 0.16, rgb(0.93, 0.93, 0.88), ['summer'], 'meadow', {tint: 0.12}),
  bluepoppy: flower('Prickly blue poppy', 'Meconopsis horridula', 0.2, 0.5, rgb(0.3, 0.46, 0.86), ['summer'], 'meadow'),
  veitchgentian: flower("Veitch's gentian", 'Gentiana veitchiorum', 0.05, 0.1, rgb(0.12, 0.2, 0.82), ['summer', 'autumn'], 'field'),
  tibetedelweiss: flower('Dwarf edelweiss', 'Leontopodium pusillum', 0.03, 0.09, rgb(0.86, 0.86, 0.78), ['summer', 'autumn'], 'field'),
  yellowlousewort: flower('Long-tubed lousewort', 'Pedicularis longiflora', 0.1, 0.2, rgb(0.97, 0.8, 0.14), ['summer'], 'shore'),
  incarvillea: flower('Tibetan trumpet flower', 'Incarvillea younghusbandii', 0.05, 0.1, rgb(0.82, 0.3, 0.56), ['summer'], 'meadow'),
  flaccidaster: flower('Tibetan aster', 'Aster flaccidus', 0.08, 0.2, rgb(0.6, 0.48, 0.86), ['summer'], 'meadow')
};
export const FAUNA = {};
/* shade: how strong the shadows of clouds lie on the land, 0 to 1, over what every land has, and how large they are;
   air: how thick the air is to what it is lower down; strands: the old beaches of its lakes show; folds: how high the bare hills go past where the eye travels, in rows one behind the other, and their colours
   (ground.fold: three of them); peaks.wall: the mountains stand along one side alone, as a wall */
export const REGION = {
  title: 'The Tibetan plateau',
  where: 'the roof of the world',
  weight: 2,
  lean: 0.45, inland: 1, apart: 1,
  shade: 1, folds: 62, air: 0.42, strands: 1,
  peaks: {wall: {wide: [1.05, 1.5]}, h: [330, 430], tree: [60, 90], snow: [120, 160]},
  seasons: {summer: 3, autumn: 3, winter: 1.4},
  season: {
    summer: {name: 'summer', sky: {rain: 1.6, storm: 1.4}},
    autumn: {
      name: 'autumn', looks: {golden: 2, ember: 1.2},
      ground: {grassA: rgb(0.54, 0.4, 0.15), grassB: rgb(0.44, 0.24, 0.1)}
    },
    winter: {
      name: 'winter', snow: 0.56, ice: 2.2, sky: {noon: 0.5, snow: 1.2, grey: 0.6}, looks: {silver: 2, azure: 1.6, rose: 1.4},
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
  sky: {noon: 1.6, grey: 0.35, mist: 0.2, rain: 1, storm: 1, night: 0.9},
  ground: {
    sand: rgb(0.6, 0.55, 0.47), rock: rgb(0.44, 0.32, 0.27), rock2: rgb(0.56, 0.43, 0.32),
    grassA: rgb(0.2, 0.26, 0.07), grassB: rgb(0.34, 0.29, 0.12),
    fold: [rgb(0.5, 0.34, 0.17), rgb(0.36, 0.23, 0.24), rgb(0.28, 0.27, 0.13)],
    water: rgb(0.004, 0.075, 0.16), bed: rgb(0.1, 0.34, 0.36)
  },
  far: [2, 4],
  cover: 0.4,
  woodAt: 0.6,
  boulders: 14,
  wind: 1.2,
  trees: [],
  treeN: [0, 0],
  shrubs: ['tibetcaragana', 'shrubbycinquefoil', 'tibetseabuckthorn', 'creepingtamarisk', 'pingiijuniper'],
  shrubN: [3, 4],
  low: [
    'kobresia', 'featherstipa', 'moorcroftsedge', 'cushionjasmine', 'mosssandwort', 'bluepoppy', 'veitchgentian',
    'tibetedelweiss', 'yellowlousewort', 'incarvillea', 'flaccidaster'
  ],
  flowerN: [6, 8],
  fauna: ['wolf', 'goldeneagle', 'lammergeier', 'grebe', 'raven'],
  faunaN: [5, 6],
  smallLife: ['hornedlark'],
  smallN: [1, 1]
};
export const LORE = ``;
export const PLACE = {
  name: 'The Tibetan plateau', at: [32, 89], good: [],
  story: ''
};
