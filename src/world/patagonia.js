// SOUTHERN PATAGONIA: the edge of the ice field between Paine and Fitz Roy, where Chile and Argentina meet: a region of
// its own (REGION). Towers and horns of granite with ice in their clefts stand far off (towers.js) behind lakes that the
// flour of the glaciers has made turquoise, green or steel grey (WATERS), a few blue floes adrift on them (growlers); on
// the one side woods of southern beech, their crowns blown flat, that burn red and orange in autumn; on the other the
// steppe, combed by the wind: straw-coloured tussocks, cushions of yellow and scarlet. Clouds like a lens hang over the
// peaks. The wind hardly ever lies down. nature.js takes its kinds up into the catalogue. Where each kind was looked up:
// docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, cushion, flower, grass, quad, wader, swimmer, flock, soarer
} from './kinds.js';

const GREYBARK = rgb(0.34, 0.32, 0.3),
  MOSSBARK = rgb(0.22, 0.2, 0.16);
export const FLORA = {
  /* the southern beeches: small leaf in level layers, and the wind has leaned them all one way (blown) */
  lenga: tree('Lenga beech', 'Nothofagus pumilio', 'round', 7, 13, 0.5, {
    spring: [rgb(0.27, 0.41, 0.1), rgb(0.32, 0.44, 0.12)], summer: [rgb(0.1, 0.2, 0.055), rgb(0.12, 0.22, 0.06)],
    autumn: [rgb(0.62, 0.085, 0.03), rgb(0.72, 0.16, 0.035), rgb(0.76, 0.27, 0.04), rgb(0.5, 0.06, 0.035)], winter: 0
  }, GREYBARK, {stray: 0.8, blown: 0.8}),
  nirre: tree('Ñirre', 'Nothofagus antarctica', 'round', 3, 6.5, 0.62, {
    spring: [rgb(0.3, 0.42, 0.12), rgb(0.26, 0.38, 0.12)], summer: [rgb(0.15, 0.23, 0.08), rgb(0.18, 0.25, 0.09)],
    autumn: [rgb(0.8, 0.4, 0.05), rgb(0.78, 0.27, 0.04), rgb(0.82, 0.52, 0.09)], winter: 0
  }, MOSSBARK, {solo: 3.2, blown: 1.2, knots: 1}),
  coihue: tree('Magellan beech', 'Nothofagus betuloides', 'round', 9, 16, 0.4,
    evergreen([rgb(0.05, 0.115, 0.045), rgb(0.065, 0.13, 0.045)]), rgb(0.27, 0.24, 0.21), {blown: 0.7, cover: 0.7}
  ),
  notro: tree('Chilean firebush', 'Embothrium coccineum', 'round', 2.5, 6, 0.42, evergreen([rgb(0.1, 0.19, 0.06), rgb(0.12, 0.21, 0.07)]),
    GREYBARK, {bloom: {spring: rgb(0.86, 0.06, 0.02)}, solo: 2.2, blown: 0.5}
  ),
  canelo: tree("Winter's bark", 'Drimys winteri', 'round', 4, 9, 0.34, evergreen([rgb(0.09, 0.19, 0.07), rgb(0.11, 0.2, 0.09)]),
    rgb(0.3, 0.25, 0.2), {bloom: {spring: rgb(0.93, 0.92, 0.82)}, cover: 0.35}
  ),
  maiten: tree('Magellan mayten', 'Maytenus magellanica', 'round', 3, 7, 0.44, evergreen([rgb(0.08, 0.17, 0.05), rgb(0.1, 0.19, 0.06)]),
    MOSSBARK, {cover: 0.4, blown: 0.6}
  ),
  neneo: shrub('Neneo', 'Mulinum spinosum', 0.3, 0.75, 1.35,
    {spring: rgb(0.3, 0.4, 0.09), summer: rgb(0.4, 0.42, 0.08), autumn: rgb(0.52, 0.42, 0.14), winter: rgb(0.44, 0.35, 0.17)},
    {bloom: {spring: rgb(0.88, 0.76, 0.12), summer: rgb(0.86, 0.68, 0.1)}, solo: 4.2}
  ),
  scarletgorse: shrub('Scarlet gorse', 'Anarthrophyllum desideratum', 0.3, 0.8, 1.3, evergreen([rgb(0.23, 0.29, 0.15), rgb(0.27, 0.32, 0.17)]),
    {bloom: {spring: rgb(0.93, 0.16, 0.03), summer: rgb(0.9, 0.24, 0.05)}, solo: 2.6}
  ),
  calafate: shrub('Calafate', 'Berberis microphylla', 0.8, 2, 0.95, {
    spring: rgb(0.13, 0.21, 0.07), summer: rgb(0.09, 0.16, 0.06), autumn: rgb(0.32, 0.12, 0.06), winter: rgb(0.16, 0.13, 0.09)
  }, {bloom: {spring: rgb(0.96, 0.64, 0.06)}, fruit: {summer: rgb(0.1, 0.09, 0.22)}, solo: 3}),
  mataBarrosa: shrub('Mata barrosa', 'Mulguraea tridens', 0.4, 1, 1.1, evergreen([rgb(0.12, 0.14, 0.09), rgb(0.15, 0.16, 0.1)]), {solo: 2.2}),
  romerillo: shrub('Magellan daisy bush', 'Chiliotrichum diffusum', 0.5, 1.3, 0.95, evergreen([rgb(0.23, 0.3, 0.2), rgb(0.27, 0.33, 0.22)]),
    {bloom: {spring: rgb(0.94, 0.94, 0.9), summer: rgb(0.95, 0.95, 0.92)}, solo: 1.8}
  ),
  chaura: shrub('Chaura', 'Gaultheria mucronata', 0.3, 0.9, 1.2, evergreen([rgb(0.07, 0.15, 0.06), rgb(0.09, 0.17, 0.06)]), {
    bloom: {spring: rgb(0.95, 0.9, 0.88)}, fruit: {summer: rgb(0.88, 0.3, 0.42), autumn: rgb(0.85, 0.2, 0.36), winter: rgb(0.8, 0.3, 0.42)}
  }),
  paramela: shrub('Paramela', 'Adesmia boronioides', 0.5, 1.4, 0.95, evergreen([rgb(0.19, 0.28, 0.1), rgb(0.23, 0.3, 0.11)]),
    {bloom: {spring: rgb(0.95, 0.74, 0.08), summer: rgb(0.94, 0.7, 0.08)}, solo: 1.5}
  )
};
const STRAW = rgb(0.72, 0.57, 0.27),
  PALE = rgb(0.78, 0.66, 0.38);
export const LOW = {
  coiron: grass('Coirón', 'Festuca gracillima', 0.35, 0.65, {
    col: {spring: rgb(0.55, 0.52, 0.22), summer: rgb(0.6, 0.52, 0.25), autumn: STRAW, winter: rgb(0.62, 0.52, 0.3)}, crowd: 2
  }),
  coironamargo: grass('Coirón amargo', 'Pappostipa speciosa', 0.3, 0.6, {
    col: {spring: rgb(0.6, 0.55, 0.27), summer: PALE, autumn: PALE, winter: rgb(0.7, 0.58, 0.35)}
  }),
  coironblanco: grass('White coirón', 'Festuca pallescens', 0.4, 0.8, {
    col: {spring: rgb(0.42, 0.47, 0.2), summer: rgb(0.56, 0.52, 0.26), autumn: rgb(0.66, 0.53, 0.27), winter: rgb(0.62, 0.51, 0.3)}, crowd: 2
  }),
  californiabulrush: {
    name: 'California bulrush', latin: 'Schoenoplectus californicus', kind: 'reed', h: [1.2, 2.2], where: 'shore',
    col: {spring: rgb(0.17, 0.3, 0.09), summer: rgb(0.13, 0.26, 0.07), autumn: rgb(0.4, 0.33, 0.13), winter: rgb(0.45, 0.37, 0.2)}
  },
  llareta: cushion('Balsam bog', 'Bolax gummifera', 0.12, 0.3, rgb(0.24, 0.38, 0.1), null, 'meadow', {tint: 0.06}),
  slipper: cushion("Darwin's slipper", 'Calceolaria uniflora', 0.06, 0.12, rgb(0.93, 0.46, 0.05), ['spring', 'summer'], 'meadow', {tint: 0.06}),
  patagonianoxalis: cushion('Patagonian oxalis', 'Oxalis laciniata', 0.05, 0.1, rgb(0.72, 0.52, 0.84), ['spring'], 'meadow', {tint: 0.08}),
  bluepearly: cushion('Blue perezia', 'Perezia recurvata', 0.08, 0.16, rgb(0.32, 0.46, 0.93), ['spring', 'summer'], 'meadow', {tint: 0.08}),
  redcrowberry: cushion('Red crowberry', 'Empetrum rubrum', 0.12, 0.28, rgb(0.6, 0.06, 0.05), null, 'meadow', {tint: 0.08}),
  devilsstrawberry: cushion('Magellan gunnera', 'Gunnera magellanica', 0.06, 0.14, rgb(0.72, 0.1, 0.05), null, 'wood', {floor: 1}),
  littlehardfern: grass('Little hard fern', 'Blechnum penna-marina', 0.1, 0.25, {
    where: 'wood', col: {spring: rgb(0.2, 0.3, 0.08), summer: rgb(0.13, 0.24, 0.07), autumn: rgb(0.24, 0.2, 0.07), winter: rgb(0.2, 0.18, 0.08)}
  }),
  campanilla: flower('Grass-of-the-snow', 'Olsynium biflorum', 0.15, 0.3, rgb(0.95, 0.9, 0.72), ['spring'], 'meadow'),
  yellowviolet: flower('Patagonian violet', 'Viola maculata', 0.06, 0.14, rgb(0.97, 0.79, 0.06), ['spring', 'summer'], 'wood'),
  patagoniananemone: flower('Cut-leaved anemone', 'Anemone multifida', 0.2, 0.4, rgb(0.95, 0.92, 0.78), ['spring', 'summer'], 'meadow'),
  porcelainorchid: flower('Porcelain orchid', 'Chloraea magellanica', 0.25, 0.5, rgb(0.9, 0.93, 0.82), ['spring', 'summer'], 'meadow'),
  patagonianlily: flower('Patagonian lily of the Incas', 'Alstroemeria patagonica', 0.08, 0.18, rgb(0.97, 0.78, 0.1), ['spring', 'summer'], 'meadow'),
  patagoniansenecio: flower('Patagonian groundsel', 'Senecio patagonicus', 0.25, 0.55, rgb(0.96, 0.75, 0.08), ['spring', 'summer', 'autumn'], 'meadow'),
  palomita: flower('Dove orchid', 'Codonorchis lessonii', 0.15, 0.3, rgb(0.96, 0.95, 0.95), ['spring', 'summer'], 'wood')
};
const WHITE = rgb(0.94, 0.94, 0.93),
  BLACK = rgb(0.04, 0.04, 0.045);
export const FAUNA = {
  /* the vicuña's bigger brother, of a deeper red, with a grey face and a white belly: a male with his few females */
  guanaco: quad('Guanaco', 'Lama guanicoe', 1.15, [4, 10], 'meadow', rgb(0.5, 0.255, 0.115), rgb(0.88, 0.83, 0.74), {
    len: 1.04, deep: 0.44, leg: 0.57, neck: 0.52, na: 0.92, head: 0.27, pale: 1, legc: rgb(0.66, 0.48, 0.32), groups: [1, 3], spread: 1.5
  }),
  huemul: quad('Huemul', 'Hippocamelus bisulcus', 0.88, [1, 3], 'wood', rgb(0.27, 0.2, 0.13), rgb(0.42, 0.34, 0.25), {
    antler: 'branch', len: 1.16, deep: 0.5, leg: 0.5, neck: 0.36, na: 0.5, groups: [1, 1], eats: 'browse'
  }),
  puma: quad('Puma', 'Puma concolor', 0.7, [1, 1], 'meadow', rgb(0.46, 0.3, 0.175), rgb(0.72, 0.6, 0.46), {
    len: 1.5, deep: 0.42, leg: 0.54, neck: 0.3, na: 0.3, head: 0.32, nograze: 1, hunt: 1, groups: [1, 1], muz: rgb(0.86, 0.8, 0.72)
  }),
  greyzorro: quad('South American grey fox', 'Lycalopex griseus', 0.33, [1, 2], 'meadow', rgb(0.33, 0.28, 0.22), rgb(0.56, 0.5, 0.42), {
    len: 1.5, deep: 0.42, leg: 0.52, neck: 0.3, na: 0.4, head: 0.36, brush: 1, nograze: 1, hunt: 1, groups: [1, 1], legc: rgb(0.52, 0.33, 0.18)
  }),
  lesserrhea: wader("Darwin's rhea", 'Rhea pennata', 1.0, [3, 9], rgb(0.38, 0.315, 0.245), {
    col2: rgb(0.45, 0.4, 0.33), legc: rgb(0.5, 0.45, 0.38), hab: 'meadow', groups: [1, 2], two: 'neck', bill: rgb(0.42, 0.37, 0.3),
    spangle: rgb(0.9, 0.87, 0.8)
  }),
  uplandgoose: wader('Upland goose', 'Chloephaga picta', 0.7, [4, 14], WHITE, {
    legc: rgb(0.1, 0.09, 0.085), bill: BLACK, hab: 'shore', groups: [2, 4], prim: BLACK, tail: 1, fleck: rgb(0.24, 0.23, 0.23),
    fem: rgb(0.27, 0.17, 0.1), fem2: rgb(0.42, 0.22, 0.11), grazer: 1
  }),
  ashyheadedgoose: wader('Ashy-headed goose', 'Chloephaga poliocephala', 0.56, [2, 7], rgb(0.4, 0.33, 0.27), {
    neckc: rgb(0.46, 0.46, 0.47), bellyc: rgb(0.86, 0.84, 0.8), legc: rgb(0.86, 0.5, 0.14), bill: BLACK, hab: 'shore', groups: [1, 2],
    prim: BLACK, grazer: 1
  }),
  blackfacedibis: wader('Black-faced ibis', 'Theristicus melanopis', 0.7, [2, 8], rgb(0.44, 0.44, 0.43), {
    neckc: rgb(0.86, 0.62, 0.28), bellyc: rgb(0.1, 0.1, 0.1), bill: BLACK, legc: rgb(0.76, 0.26, 0.24), hab: 'meadow', groups: [1, 2],
    when: ['spring', 'summer', 'autumn']
  }),
  southernlapwing: wader('Southern lapwing', 'Vanellus chilensis', 0.36, [2, 5], rgb(0.42, 0.38, 0.33), {
    col2: BLACK, two: 'neck', bellyc: WHITE, legc: rgb(0.7, 0.3, 0.32), bill: rgb(0.78, 0.34, 0.34), hab: 'shore', prim: BLACK
  }),
  blackneckedswan: swimmer('Black-necked swan', 'Cygnus melancoryphus', 1.15, [2, 8], WHITE, {
    neckc: rgb(0.03, 0.03, 0.035), col2: rgb(0.03, 0.03, 0.035), straight: 1, bill: rgb(0.5, 0.52, 0.56), knob: rgb(0.8, 0.07, 0.05),
    breast: WHITE, back: WHITE, feet: rgb(0.8, 0.5, 0.45)
  }),
  steamerduck: swimmer('Flying steamer duck', 'Tachyeres patachonicus', 0.7, [1, 3], rgb(0.42, 0.4, 0.4), {
    col2: rgb(0.6, 0.6, 0.6), breast: rgb(0.44, 0.38, 0.36), back: rgb(0.33, 0.32, 0.33), scal: rgb(0.26, 0.23, 0.23), stern: WHITE,
    prim: rgb(0.2, 0.2, 0.21), bill: rgb(0.94, 0.55, 0.1), feet: rgb(0.86, 0.6, 0.16)
  }),
  chiloewigeon: swimmer('Chiloé wigeon', 'Mareca sibilatrix', 0.5, [4, 12], rgb(0.7, 0.38, 0.2), {
    col2: rgb(0.06, 0.12, 0.09), cheek: rgb(0.93, 0.93, 0.9), breast: rgb(0.5, 0.5, 0.49), scal: rgb(0.12, 0.12, 0.12), back: rgb(0.16, 0.16, 0.16),
    stern: WHITE, tail: BLACK, prim: rgb(0.2, 0.19, 0.18), bill: rgb(0.4, 0.48, 0.55), feet: rgb(0.3, 0.3, 0.3)
  }),
  blackchestedbuzzard: soarer('Black-chested buzzard-eagle', 'Geranoaetus melanoleucus', 1.75, rgb(0.17, 0.18, 0.21), {
    under: rgb(0.9, 0.9, 0.89), flight: rgb(0.3, 0.32, 0.36), flightu: rgb(0.62, 0.63, 0.66), tailc: rgb(0.1, 0.1, 0.12), n: [1, 2]
  }),
  crestedcaracara: soarer('Crested caracara', 'Caracara plancus', 1.25, rgb(0.13, 0.095, 0.075), {
    under: rgb(0.16, 0.12, 0.09), head: rgb(0.86, 0.82, 0.74), neckc: rgb(0.84, 0.79, 0.7), bill: rgb(0.85, 0.4, 0.16), tip: rgb(0.86, 0.83, 0.76),
    tailc: rgb(0.8, 0.77, 0.7), n: [1, 2]
  }),
  australparakeet: flock('Austral parakeet', 'Enicognathus ferrugineus', 0.5, [8, 20], rgb(0.13, 0.32, 0.09), {
    under: rgb(0.24, 0.32, 0.1), tailc: rgb(0.45, 0.13, 0.07), flight: rgb(0.12, 0.27, 0.2), alt: [9, 22]
  }),
  chileanswallow: flock('Chilean swallow', 'Tachycineta leucopyga', 0.28, [5, 14], rgb(0.05, 0.08, 0.2), {
    under: WHITE, flightu: rgb(0.4, 0.4, 0.42), glide: 0.45, swirl: 1, alt: [3, 12], when: ['spring', 'summer']
  }),
  longtailedmeadowlark: flock('Long-tailed meadowlark', 'Leistes loyca', 0.36, [4, 12], rgb(0.24, 0.18, 0.12), {
    under: rgb(0.85, 0.08, 0.05), flight: rgb(0.2, 0.15, 0.1), flightu: rgb(0.7, 0.62, 0.56), swirl: 1, alt: [2, 6]
  }),
  brownhoodedgull: flock('Brown-hooded gull', 'Chroicocephalus maculipennis', 0.95, [4, 12], rgb(0.68, 0.7, 0.72), {
    under: WHITE, flight: rgb(0.86, 0.87, 0.88), head: rgb(0.14, 0.08, 0.06), bill: rgb(0.5, 0.08, 0.06), tip: BLACK, tailc: WHITE, alt: [6, 18],
    needs: 'water'
  })
};
/* WATERS: what the ice has ground to flour hangs in the lakes and gives each a colour of its own (lagoons in world.js):
   the more of it, the milkier; clear: a lake that no glacier runs into. */
const WET = ['lakes', 'river', 'valley', 'plain', 'hills'];
const WATERS = {
  turquoise: {weight: 3.2, layouts: WET, ground: {brine: rgb(0.13, 0.5, 0.52), water: rgb(0.015, 0.14, 0.16), own: 0.62}},
  milk: {weight: 1.4, layouts: WET, ground: {brine: rgb(0.32, 0.5, 0.5), water: rgb(0.05, 0.14, 0.15), own: 0.6}},
  steel: {weight: 1.5, layouts: WET, ground: {brine: rgb(0.2, 0.29, 0.33), water: rgb(0.03, 0.075, 0.095), own: 0.4}},
  jade: {weight: 1.2, layouts: WET, ground: {brine: rgb(0.1, 0.38, 0.29), water: rgb(0.012, 0.1, 0.075), own: 0.55}},
  clear: {weight: 1, ground: {water: rgb(0.008, 0.06, 0.09)}}
};
/* towers: the granite on its horizon (towers.js); lenses: how many piles of cloud like a lens stand over it; growlers:
   how many blocks of ice drift on its lakes, from and to (icecoast.js) */
export const REGION = {
  title: 'Southern Patagonia',
  where: 'the far south of the Andes',
  weight: 2.4,
  lean: 0.35, apart: 1, towers: 1, lenses: [1, 4], growlers: [5, 12], lagoons: WATERS, air: 0.6, worn: 0.55,
  seasons: {spring: 2, summer: 1.8, autumn: 3.4, winter: 1},
  season: {
    spring: {name: 'spring', ground: {grassA: rgb(0.27, 0.32, 0.12), grassB: rgb(0.36, 0.34, 0.16)}},
    summer: {name: 'summer'},
    autumn: {name: 'autumn', looks: {golden: 2.2, ember: 1.1}},
    winter: {
      name: 'winter', snow: 0.7, ice: 0.9, away: ['blackfacedibis', 'chileanflamingo'],
      sky: {noon: 0.5, snow: 1.2, grey: 0.7}, looks: {silver: 2, rose: 1.6, azure: 1.2}
    }
  },
  layouts: {lakes: 4, plain: 1.4, hills: 1.8, river: 1.3, valley: 0.5, wetland: 0.5},
  titles: {
    lakes: 'Lake under the towers', plain: 'Patagonian steppe', hills: 'Beech woods of Patagonia', river: 'River of the ice',
    valley: 'Valley of the southern beeches', wetland: 'Mallín'
  },
  hill: [6, 13],
  looks: {golden: 1.6, rose: 1.5, silver: 1.5, azure: 1.7, ember: 0.7, jade: 0.3},
  sky: {noon: 0.7, grey: 0.6, mist: 0.2, rain: 0.7, storm: 1, night: 0.9, snow: 0.5},
  ground: {
    sand: rgb(0.4, 0.385, 0.36), rock: rgb(0.27, 0.25, 0.24), rock2: rgb(0.4, 0.35, 0.31),
    grassA: rgb(0.44, 0.39, 0.2), grassB: rgb(0.34, 0.31, 0.15)
  },
  far: [3, 6],
  cover: 1.1,
  woodAt: 0.47,
  boulders: 46,
  wind: 1.6,
  trees: ['lenga', 'nirre', 'coihue', 'notro', 'canelo', 'maiten'],
  treeN: [3, 5],
  always: ['lenga'],
  shrubs: ['neneo', 'scarletgorse', 'calafate', 'mataBarrosa', 'romerillo', 'chaura', 'paramela'],
  shrubN: [3, 5],
  low: [
    'coiron', 'coironamargo', 'coironblanco', 'californiabulrush', 'llareta', 'slipper', 'patagonianoxalis', 'bluepearly', 'redcrowberry',
    'devilsstrawberry', 'littlehardfern', 'campanilla', 'yellowviolet', 'patagoniananemone', 'porcelainorchid', 'patagonianlily',
    'patagoniansenecio', 'palomita'
  ],
  flowerN: [5, 7],
  fauna: [
    'guanaco', 'huemul', 'puma', 'culpeo', 'greyzorro', 'lesserrhea', 'uplandgoose', 'blackneckedswan', 'chileanflamingo', 'andeancondor',
    'blackchestedbuzzard', 'blackfacedibis'
  ],
  faunaN: [6, 8],
  smallLife: [
    'ashyheadedgoose', 'southernlapwing', 'steamerduck', 'crestedduck', 'chiloewigeon', 'crestedcaracara', 'australparakeet', 'chileanswallow',
    'longtailedmeadowlark', 'brownhoodedgull'
  ],
  smallN: [4, 6]
};
export const LORE = `
Lenga beech: It makes the last woods before the bare rock, where it is no higher than a man. In April whole mountainsides of it turn red within a few weeks.
Ñirre: It stands where others cannot, in bogs, in cold hollows and at the edge of the steppe. Its small crinkled leaves smell sweet, of balsam.
Magellan beech: It keeps its leaves all winter, and stands dark green among the red of its cousins in autumn. No tree is commoner in the wet woods toward the Strait of Magellan.
Chilean firebush: It is a relative of the proteas of the Cape and Australia. Its scarlet tubes are fed on by the southernmost hummingbird there is, the green-backed firecrown.
Winter's bark: Captain Winter, who sailed with Drake, gave its bark to his men against scurvy in 1578. To the Mapuche it is a holy tree.
Magellan mayten: Its leaves are liked by huemuls and cattle alike. It grows in the shelter of the beeches, seldom in a wood of its own.
Neneo: It is a cushion of forked thorns as hard as a hedgehog, and a relative of the carrot. In late autumn it dries to orange-brown, and the wind may roll it over the steppe.
Scarlet gorse: It is hardly higher than a knee, and in November one cannot see its leaves for flowers. Ground tyrants and finches perch on it to drink from them.
Calafate: Who eats its blue berries will come back to Patagonia, people say there. Its yellow flowers smell of honey.
Mata barrosa: Its dark bushes cover great stretches of the steppe where the soil is poor. Its scent is heavy after rain.
Magellan daisy bush: Its leaves are felted white below, against the wind. In December it is white all over with daisies.
Chaura: Its berries taste of a little apple and stay on the bush all winter. They are pink, white or red, each bush its own.
Paramela: It is sticky with a sweet-smelling resin. The people of the steppe have long made a tea of it against aching joints.
Coirón: This straw-coloured tussock covers the dry south of the continent from the Andes to the sea. In the shelter of each tuft smaller plants live.
Coirón amargo: Its hard needles keep the guanacos off until there is nothing better. The long awn of its seed drills it into the ground.
White coirón: It grows where the soil holds a little more water, and is the best grazing of the hills. Its blades are pale and roll up when it is dry.
California bulrush: The same plant grows by the lakes of the Andes, where whole islands and boats are made of it. Here it is a fringe where swans hide their nests.
Balsam bog: It is not a moss but a relative of the carrot, so dense that a foot leaves no mark. A clear gum comes out of it that smells of incense.
Darwin's slipper: The white band on its lip is food for a bird: a seedsnipe bites it off, and carries the pollen on its head.
Patagonian oxalis: Its grey leaves fold at night and in the cold. The flower is wide for so small a plant, and veined with violet.
Blue perezia: Few flowers of the steppe are blue, and this one lies flat on the ground among its prickly leaves.
Red crowberry: It is the crowberry of the north, but with red berries. It takes the place of heather on the poor soils of the far south.
Magellan gunnera: Its giant cousins have leaves as wide as a table, and this one as wide as a coin. It feeds itself from the air, with the help of blue-green algae in its stem.
Little hard fern: It creeps over the floor of the beech woods in mats, and is as high as a hand. The same fern grows in New Zealand.
Grass-of-the-snow: It is one of the first flowers after the snow. Its bell nods on a stem like a blade of grass.
Patagonian violet: A violet that is yellow, with fine brown lines that lead a bee inside. It flowers under the lengas before their leaves shut out the light.
Cut-leaved anemone: It grows in the mountains of both Americas, thousands of kilometres apart. Its seed is packed in wool.
Porcelain orchid: Green lines run over its white petals like cracks in old china. It stands in the open grass, where few orchids do.
Patagonian lily of the Incas: Others of its kin are sold in every flower shop. This one keeps its head down, a hand above the stones.
Patagonian groundsel: Its leaves are white with felt. It is among the last that flower on the steppe before winter.
Dove orchid: It holds a single white flower over a ring of leaves, like a small bird with its wings out. It grows in the moss of the beech woods.
Guanaco: From it people bred the llama, some 6,000 years ago or more. One male stands guard on a height, and at his neighing the whole family runs.
Huemul: A mountain deer so rare that perhaps 1,500 are left. It stands beside the condor in the arms of Chile.
Puma: Around the lakes of Paine there are more pumas than nearly anywhere else, for there are guanacos. It lies hidden behind a tussock, and has to come very near.
South American grey fox: It eats what it finds: beetles, mice, berries of the calafate. It keeps out of the way of the larger culpeo.
Darwin's rhea: Darwin looked for it for months, and found it on his plate: the cook had just roasted it. The father leads the chicks, sometimes those of others too.
Upland goose: The gander is white and his mate is brown, so that they look like two kinds. They pair for life, and graze by the water in every valley.
Ashy-headed goose: It nests in clearings in the beech woods, at times in a hollow tree. It is the smallest of the geese there.
Black-faced ibis: Its loud clanging call is the sound of a Patagonian morning. It nests on cliffs, and flies north for the winter.
Southern lapwing: It has a spur of bone in the bend of each wing, and drives horses off its nest. By night it is the first to give the alarm.
Black-necked swan: The chicks ride on their parents' backs for the first weeks, for the lakes are cold. It is the only swan in the world that is white with a black neck.
Flying steamer duck: It thrashes over the water with its wings like the paddles of a steamer. Its cousins on the coasts have given up flying altogether.
Chiloé wigeon: Drake and duck look the same, which is rare among ducks, and both bring up the young.
Black-chested buzzard-eagle: Its tail is so short that in the air it is all wing, a broad black triangle. It hunts hares, which were brought there from Europe.
Crested caracara: It is a falcon that has taken to walking. It turns over dung and stones for beetles, and comes to what the puma has left.
Austral parakeet: No parrot lives further south. In winter it digs in the snow under the beeches for their nuts.
Chilean swallow: It nests in holes that woodpeckers have made. When autumn comes it goes as far as Bolivia.
Long-tailed meadowlark: On a post in the wind it shows a breast as red as a stove. It sings from the ground and from the air.
Brown-hooded gull: It wears its hood only in the summer. It follows whatever stirs up the water or the soil.
`;
export const PLACE = {
  name: 'Patagonia', at: [-50, -72.5], good: [],
  story:
    'The towers are granite that rose under older rock some twelve million years ago. Ice has since carried the softer stone away from round them. | ' +
    'The ice field behind them is the largest in the southern half of the world outside Antarctica. The flour its glaciers grind gives the lakes their colour.'
};
