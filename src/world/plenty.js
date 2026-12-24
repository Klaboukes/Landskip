// MORE LIFE ON THE LAND: small birds, hares and rabbits, birds of the ground, and flowers, for every region with land. The
// seas had been given far more life than the shores beside them (the owner, 2026-12-23: "not so much above water life").
// Its kinds go into the tables of nature.js, as those of the seas do; which region has which stands there with the region
// (smallLife, trees, shrubs, low), and in caribbean.js, kelpcoast.js and parts.js. Where each lives: docs/RANGES.md.
import {rgb, tree, shrub, evergreen, deciduous, flower, cushion, grass, quad, flock, soarer, wader, swimmer} from './kinds.js';

const BLACK = rgb(0.05, 0.05, 0.055),
  WHITE = rgb(0.95, 0.95, 0.93),
  RABBIT = {len: 1.5, deep: 0.56, leg: 0.36, neck: 0.1, na: 0.6, head: 0.44, ear: 1.7, scut: rgb(0.9, 0.88, 0.84), groups: [2, 4]};

export const FLORA = {
  /* the north and Europe */
  leatherleaf: shrub('Leatherleaf', 'Chamaedaphne calyculata', 0.3, 0.7, 1.1, evergreen(rgb(0.13, 0.17, 0.07)), {e: [0.2, 4], solo: 4}),
  hazel: shrub('Hazel', 'Corylus avellana', 2, 4, 0.9, deciduous(rgb(0.1, 0.24, 0.05), rgb(0.74, 0.55, 0.08)), {solo: 2.4}),
  /* the trade-wind islands: the South Seas, then the Caribbean */
  noni: tree(
    'Noni', 'Morinda citrifolia', 'round', 3, 6, 0.6, evergreen(rgb(0.08, 0.24, 0.05)), rgb(0.3, 0.26, 0.2), {e: [0.6, 12], stray: 2}
  ),
  beachcordia: tree('Beach cordia', 'Cordia subcordata', 'round', 4, 8, 0.7, evergreen(rgb(0.12, 0.27, 0.06)), rgb(0.32, 0.28, 0.23), {
    bloom: {summer: rgb(0.96, 0.45, 0.1)}, e: [0.5, 5], stray: 2
  }),
  pemphis: shrub('Small-leaved mangrove', 'Pemphis acidula', 1, 2.4, 1.1, evergreen(rgb(0.17, 0.24, 0.12)), {e: [0.2, 2.5], solo: 4}),
  beachvitex: shrub('Arabian lilac', 'Vitex trifolia', 1, 2.2, 1.1, evergreen(rgb(0.17, 0.27, 0.13)), {
    bloom: {summer: rgb(0.5, 0.36, 0.82)}, e: [0.5, 6], solo: 4
  }),
  silverbush: shrub('Silver bush', 'Sophora tomentosa', 1, 2.4, 0.9, evergreen(rgb(0.27, 0.35, 0.22)), {
    bloom: {summer: rgb(0.96, 0.84, 0.18)}, e: [0.5, 5], solo: 3
  }),
  buttonwood: tree(
    'Buttonwood', 'Conocarpus erectus', 'round', 4, 8, 0.6, evergreen(rgb(0.13, 0.23, 0.08)), rgb(0.26, 0.21, 0.17), {e: [0.3, 4], stray: 2}
  ),
  mahogany: tree('West Indian mahogany', 'Swietenia mahagoni', 'round', 9, 15, 0.6, evergreen(rgb(0.07, 0.19, 0.05)), rgb(0.24, 0.17, 0.13)),
  baycedar: shrub('Bay cedar', 'Suriana maritima', 1, 2.4, 1, evergreen(rgb(0.2, 0.3, 0.13)), {
    bloom: {summer: rgb(0.95, 0.85, 0.25)}, e: [0.5, 4], solo: 4
  }),
  sealavender: shrub('Sea lavender', 'Heliotropium gnaphalodes', 0.7, 1.5, 1.2, evergreen(rgb(0.38, 0.45, 0.34)), {e: [0.5, 4], solo: 4}),
  buttonsage: shrub('Button sage', 'Lantana involucrata', 0.8, 1.7, 1, evergreen(rgb(0.13, 0.27, 0.08)), {
    bloom: {summer: rgb(0.86, 0.72, 0.92)}, solo: 4
  }),
  /* the desert */
  bursage: shrub('White bursage', 'Ambrosia dumosa', 0.3, 0.6, 1.3, evergreen(rgb(0.36, 0.38, 0.3)), {solo: 5}),
  soaptree: shrub('Soaptree yucca', 'Yucca elata', 1.6, 3.6, 0.5, evergreen(rgb(0.26, 0.33, 0.2)), {solo: 2, tall: 1}),
  datilillo: shrub('Datilillo', 'Yucca valida', 2.4, 5, 0.42, evergreen(rgb(0.24, 0.31, 0.17)), {solo: 2.4, tall: 1}),
  /* the tidal forest */
  cannonball: tree('Cannonball mangrove', 'Xylocarpus granatum', 'round', 5, 10, 0.65, evergreen(rgb(0.09, 0.25, 0.06)), rgb(0.42, 0.29, 0.19), {
    e: [-0.2, 1.8]
  }),
  rivermangrove: shrub('River mangrove', 'Aegiceras corniculatum', 1.2, 2.8, 0.9, evergreen(rgb(0.13, 0.27, 0.07)), {
    bloom: {dry: rgb(0.95, 0.95, 0.9)}, e: [-0.3, 1.2], solo: 5
  }),
  gloryberry: shrub('Beach glorybower', 'Volkameria inermis', 0.9, 1.9, 1.2, evergreen(rgb(0.08, 0.23, 0.06)), {
    bloom: {dry: rgb(0.96, 0.95, 0.93), wet: rgb(0.96, 0.95, 0.93), summer: rgb(0.96, 0.95, 0.93)}, e: [0.2, 3], solo: 4
  }),
  /* California */
  dunebuckwheat: shrub('Seacliff buckwheat', 'Eriogonum parvifolium', 0.4, 0.8, 1.4, evergreen(rgb(0.21, 0.27, 0.15)), {
    bloom: {summer: rgb(0.93, 0.78, 0.76)}, solo: 5
  }),
  lemonadeberry: shrub('Lemonade berry', 'Rhus integrifolia', 1.2, 2.8, 1.2, evergreen(rgb(0.08, 0.19, 0.06)), {
    bloom: {spring: rgb(0.93, 0.7, 0.72)}, solo: 3
  })
};

export const LOW = {
  /* the north, Europe and the high meadows */
  spottedorchid: flower(
    'Heath spotted orchid', 'Dactylorhiza maculata', 0.2, 0.4, rgb(0.86, 0.62, 0.84), ['summer'], 'meadow', {spike: 1}
  ),
  meadowsweet: flower('Meadowsweet', 'Filipendula ulmaria', 0.7, 1.2, rgb(0.95, 0.92, 0.78), ['summer'], 'shore'),
  loosestrife: flower('Purple loosestrife', 'Lythrum salicaria', 0.8, 1.3, rgb(0.76, 0.2, 0.55), ['summer'], 'shore', {spike: 1}),
  yarrow: flower('Yarrow', 'Achillea millefolium', 0.3, 0.6, rgb(0.94, 0.92, 0.88), ['summer', 'autumn'], 'meadow', {
    shift: {kelpcoast: {when: ['spring', 'summer']}}
  }),
  martagon: flower('Martagon lily', 'Lilium martagon', 0.8, 1.3, rgb(0.76, 0.35, 0.5), ['summer'], 'meadow'),
  alpineclover: cushion('Alpine clover', 'Trifolium alpinum', 0.08, 0.16, rgb(0.84, 0.36, 0.56), ['summer'], 'meadow'),
  monkshood: flower('Monkshood', 'Aconitum napellus', 0.8, 1.4, rgb(0.26, 0.2, 0.68), ['summer', 'autumn'], 'shore', {spike: 1}),
  /* the savanna */
  dayflower: cushion('Tropical spiderwort', 'Commelina benghalensis', 0.15, 0.3, rgb(0.25, 0.35, 0.92), ['wet'], 'meadow'),
  bluepentanisia: flower('Blue pentanisia', 'Pentanisia ouranogyne', 0.15, 0.3, rgb(0.42, 0.48, 0.95), ['wet', 'dry'], 'field'),
  aspilia: flower('Wild sunflower of Africa', 'Aspilia mossambicensis', 0.5, 1, rgb(0.98, 0.78, 0.08), ['wet', 'dry'], 'meadow'),
  gutenbergia: flower('Gutenbergia', 'Gutenbergia cordifolia', 0.3, 0.6, rgb(0.62, 0.28, 0.75), ['wet'], 'field'),
  couchgrass: grass('Star grass', 'Cynodon dactylon', 0.12, 0.3),
  /* the trade-wind islands: the South Seas, then the Caribbean */
  groundorchid: flower('Philippine ground orchid', 'Spathoglottis plicata', 0.5, 0.9, rgb(0.82, 0.36, 0.78), null, 'meadow'),
  beachspurge: cushion('Beach spurge', 'Euphorbia atoto', 0.15, 0.35, rgb(0.85, 0.88, 0.6), null, 'shore'),
  batflower: flower('Polynesian arrowroot', 'Tacca leontopetaloides', 0.7, 1.2, rgb(0.5, 0.52, 0.28), null, 'wood'),
  seaoxeye: flower('Sea oxeye daisy', 'Borrichia arborescens', 0.5, 0.9, rgb(0.98, 0.82, 0.12), null, 'shore'),
  wildheliconia: flower('Wild plantain', 'Heliconia bihai', 1.4, 2.4, rgb(0.9, 0.12, 0.05), null, 'wood'),
  porterweed: flower('Blue porterweed', 'Stachytarpheta jamaicensis', 0.5, 0.9, rgb(0.42, 0.36, 0.9), null, 'meadow', {spike: 1}),
  creepingoxeye: cushion('Creeping oxeye', 'Sphagneticola trilobata', 0.12, 0.28, rgb(0.98, 0.76, 0.1), null, 'meadow'),
  /* the desert, in spring and after the rains of summer */
  summerpoppy: flower('Summer poppy', 'Kallstroemia grandiflora', 0.25, 0.5, rgb(0.98, 0.5, 0.08), ['summer'], 'field'),
  sacreddatura: flower('Sacred datura', 'Datura wrightii', 0.4, 0.9, rgb(0.97, 0.96, 0.96), ['spring', 'summer'], 'meadow'),
  chinchweed: cushion('Chinchweed', 'Pectis papposa', 0.08, 0.2, rgb(0.98, 0.85, 0.12), ['summer'], 'field'),
  desertzinnia: cushion('Desert zinnia', 'Zinnia acerosa', 0.1, 0.2, rgb(0.95, 0.94, 0.88), ['spring', 'summer'], 'meadow'),
  desertsenna: flower('Desert senna', 'Senna covesii', 0.25, 0.5, rgb(0.96, 0.72, 0.08), ['spring', 'summer'], 'meadow'),
  /* the tundra */
  mountainsorrel: flower('Mountain sorrel', 'Oxyria digyna', 0.12, 0.28, rgb(0.72, 0.22, 0.14), ['summer', 'autumn'], 'meadow', {spike: 1}),
  tuftedsaxifrage: cushion('Tufted saxifrage', 'Saxifraga caespitosa', 0.06, 0.14, rgb(0.96, 0.96, 0.9), ['summer'], 'meadow'),
  marshsaxifrage: flower('Marsh saxifrage', 'Saxifraga hirculus', 0.12, 0.24, rgb(0.98, 0.8, 0.1), ['summer'], 'shore'),
  alpinemouseear: cushion('Alpine mouse-ear', 'Cerastium alpinum', 0.06, 0.14, rgb(0.96, 0.96, 0.94), ['summer'], 'meadow'),
  arcticarnica: flower('Narrow-leaved arnica', 'Arnica angustifolia', 0.15, 0.32, rgb(0.98, 0.76, 0.1), ['summer'], 'meadow'),
  /* Japan */
  goldbandlily: flower('Golden-rayed lily', 'Lilium auratum', 1, 1.6, rgb(0.97, 0.95, 0.88), ['summer'], 'wood'),
  /* the prairie */
  blackeyedsusan: flower('Black-eyed Susan', 'Rudbeckia hirta', 0.4, 0.8, rgb(0.98, 0.72, 0.06), ['summer', 'autumn'], 'field'),
  prairieclover: flower('Purple prairie clover', 'Dalea purpurea', 0.35, 0.7, rgb(0.72, 0.2, 0.65), ['summer'], 'meadow', {spike: 1}),
  milkweed: flower('Common milkweed', 'Asclepias syriaca', 0.8, 1.4, rgb(0.82, 0.52, 0.62), ['summer'], 'meadow'),
  woodlily: flower('Wood lily', 'Lilium philadelphicum', 0.35, 0.7, rgb(0.95, 0.3, 0.06), ['summer'], 'meadow'),
  switchgrass: grass('Switchgrass', 'Panicum virgatum', 0.7, 1.5),
  littlebluestem: grass('Little bluestem', 'Schizachyrium scoparium', 0.4, 0.9),
  /* the tidal forest */
  commonderris: cushion('Common derris', 'Derris trifoliata', 0.2, 0.45, rgb(0.92, 0.8, 0.86), null, 'shore'),
  /* California */
  douglasiris: flower('Douglas iris', 'Iris douglasiana', 0.25, 0.5, rgb(0.52, 0.42, 0.86), ['spring'], 'meadow', {spike: 1}),
  tidytips: flower('Tidy tips', 'Layia platyglossa', 0.15, 0.3, rgb(0.98, 0.84, 0.15), ['spring'], 'field'),
  coastpaintbrush: flower('Coast paintbrush', 'Castilleja affinis', 0.25, 0.5, rgb(0.92, 0.2, 0.08), ['spring', 'summer'], 'meadow', {spike: 1}),
  bluedicks: flower('Blue dicks', 'Dipterostemon capitatus', 0.3, 0.55, rgb(0.5, 0.36, 0.84), ['spring'], 'meadow'),
  blueeyedgrass: flower('Blue-eyed grass', 'Sisyrinchium bellum', 0.18, 0.36, rgb(0.38, 0.3, 0.86), ['spring'], 'meadow'),
  checkerbloom: flower('Checkerbloom', 'Sidalcea malviflora', 0.25, 0.5, rgb(0.92, 0.5, 0.72), ['spring', 'summer'], 'meadow', {spike: 1})
};

/* the notes on what a colour is called stand above FAUNA in nature.js, and in waders.js, fliers.js and swimmers.js */
export const FAUNA = {
  /* BIRDS OF THE GROUND: grouse, partridges, quails, pheasants (the build fowl in waders.js). The ptarmigans are brown in
     summer and white under snow: two kinds here, for a kind has one coat */
  ptarmigan: wader('Willow ptarmigan', 'Lagopus lagopus', 0.32, [2, 6], rgb(0.42, 0.21, 0.1), {
    col2: WHITE, legc: rgb(0.85, 0.84, 0.8), hab: 'meadow', two: 'belly flight', bill: BLACK, fleck: rgb(0.14, 0.08, 0.05),
    brow: rgb(0.8, 0.12, 0.08), when: ['spring', 'summer', 'autumn']
  }),
  whiteptarmigan: wader('Willow ptarmigan in winter', 'Lagopus lagopus', 0.32, [4, 12], WHITE, {
    legc: WHITE, hab: 'meadow', bill: BLACK, when: ['winter']
  }),
  rockptarmigan: wader('Rock ptarmigan', 'Lagopus muta', 0.3, [2, 5], rgb(0.38, 0.33, 0.27), {
    col2: WHITE, legc: rgb(0.85, 0.84, 0.8), hab: 'meadow', two: 'belly flight', bill: BLACK, fleck: rgb(0.12, 0.1, 0.08),
    brow: rgb(0.78, 0.14, 0.1), when: ['spring', 'summer', 'autumn']
  }),
  snowptarmigan: wader('Rock ptarmigan in winter', 'Lagopus muta', 0.3, [3, 9], WHITE, {
    legc: WHITE, hab: 'meadow', bill: BLACK, two: 'tail', col2: BLACK, when: ['winter']
  }),
  blackgrouse: wader('Black grouse', 'Lyrurus tetrix', 0.45, [3, 8], rgb(0.05, 0.06, 0.1), {
    col2: rgb(0.92, 0.92, 0.9), legc: rgb(0.3, 0.27, 0.24), hab: 'meadow', bill: BLACK, brow: rgb(0.85, 0.1, 0.07),
    fem: rgb(0.42, 0.26, 0.13), fem2: rgb(0.5, 0.36, 0.2)
  }),
  partridge: wader('Grey partridge', 'Perdix perdix', 0.28, [4, 12], rgb(0.44, 0.34, 0.22), {
    col2: rgb(0.52, 0.53, 0.52), legc: rgb(0.45, 0.42, 0.38), hab: 'meadow', two: 'belly', neckc: rgb(0.68, 0.38, 0.17),
    bill: rgb(0.5, 0.52, 0.5), fleck: rgb(0.24, 0.15, 0.09), patch: rgb(0.32, 0.14, 0.07)
  }),
  redleg: wader('Red-legged partridge', 'Alectoris rufa', 0.32, [4, 12], rgb(0.48, 0.38, 0.28), {
    col2: rgb(0.76, 0.52, 0.28), legc: rgb(0.85, 0.2, 0.14), hab: 'meadow', two: 'belly', cheek: WHITE, bill: rgb(0.85, 0.15, 0.1),
    streak: rgb(0.12, 0.09, 0.07)
  }),
  chukar: wader('Chukar', 'Alectoris chukar', 0.33, [4, 12], rgb(0.52, 0.47, 0.43), {
    col2: rgb(0.8, 0.64, 0.42), legc: rgb(0.85, 0.25, 0.2), hab: 'meadow', two: 'belly', cheek: rgb(0.94, 0.88, 0.74),
    bill: rgb(0.86, 0.16, 0.12)
  }),
  guineafowl: wader('Helmeted guineafowl', 'Numida meleagris', 0.55, [6, 18], rgb(0.19, 0.2, 0.24), {
    legc: rgb(0.16, 0.15, 0.15), hab: 'meadow', neckc: rgb(0.2, 0.42, 0.68), bill: rgb(0.7, 0.3, 0.2), crown: rgb(0.62, 0.42, 0.2),
    face: rgb(0.8, 0.16, 0.12), spangle: rgb(0.75, 0.76, 0.78)
  }),
  gambelquail: wader("Gambel's quail", 'Callipepla gambelii', 0.25, [5, 14], rgb(0.45, 0.48, 0.52), {
    col2: rgb(0.8, 0.72, 0.52), legc: rgb(0.42, 0.42, 0.38), hab: 'meadow', two: 'belly', bill: BLACK, plume: BLACK, crown: rgb(0.52, 0.22, 0.1),
    face: BLACK, fem: rgb(0.52, 0.48, 0.42), fem2: rgb(0.76, 0.7, 0.55)
  }),
  californiaquail: wader('California quail', 'Callipepla californica', 0.25, [5, 14], rgb(0.38, 0.43, 0.5), {
    col2: rgb(0.68, 0.58, 0.4), legc: rgb(0.32, 0.32, 0.32), hab: 'meadow', two: 'belly', bill: BLACK, plume: BLACK, crown: rgb(0.28, 0.17, 0.1),
    face: BLACK, fem: rgb(0.43, 0.37, 0.3), fem2: rgb(0.66, 0.58, 0.44)
  }),
  greenpheasant: wader('Green pheasant', 'Phasianus versicolor', 0.5, [1, 3], rgb(0.06, 0.22, 0.13), {
    col2: rgb(0.45, 0.42, 0.34), legc: rgb(0.42, 0.38, 0.33), hab: 'meadow', two: 'wing tail', neckc: rgb(0.08, 0.1, 0.3),
    face: rgb(0.85, 0.08, 0.06), bill: rgb(0.62, 0.6, 0.46), fem: rgb(0.52, 0.4, 0.26), fem2: rgb(0.46, 0.35, 0.22)
  }),
  prairiechicken: wader('Greater prairie chicken', 'Tympanuchus cupido', 0.38, [4, 12], rgb(0.48, 0.36, 0.23), {
    col2: rgb(0.72, 0.62, 0.47), legc: rgb(0.62, 0.48, 0.24), hab: 'meadow', two: 'belly', bill: rgb(0.2, 0.17, 0.13),
    fleck: rgb(0.18, 0.12, 0.07), streak: rgb(0.25, 0.16, 0.1), brow: rgb(0.92, 0.62, 0.12)
  }),
  sharptail: wader('Sharp-tailed grouse', 'Tympanuchus phasianellus', 0.38, [4, 12], rgb(0.5, 0.42, 0.31), {
    col2: rgb(0.88, 0.84, 0.76), legc: rgb(0.55, 0.48, 0.36), hab: 'meadow', two: 'belly tail', bill: rgb(0.2, 0.17, 0.14),
    fleck: rgb(0.17, 0.12, 0.08), brow: rgb(0.92, 0.74, 0.16)
  }),
  junglefowl: wader('Red junglefowl', 'Gallus gallus', 0.5, [2, 6], rgb(0.62, 0.2, 0.05), {
    col2: rgb(0.05, 0.13, 0.1), legc: rgb(0.4, 0.4, 0.42), hab: 'meadow', two: 'belly tail', neckc: rgb(0.88, 0.48, 0.08),
    face: rgb(0.85, 0.08, 0.06), crown: rgb(0.85, 0.08, 0.06), bill: rgb(0.42, 0.33, 0.22), fem: rgb(0.44, 0.3, 0.17), fem2: rgb(0.36, 0.24, 0.13)
  }),
  swamphen: wader('Australasian swamphen', 'Porphyrio melanotus', 0.45, [1, 4], rgb(0.05, 0.05, 0.08), {
    col2: rgb(0.13, 0.14, 0.55), legc: rgb(0.72, 0.25, 0.18), hab: 'shore', two: 'belly neck', bill: rgb(0.86, 0.1, 0.07), crown: rgb(0.86, 0.1, 0.07)
  }),
  /* WADERS */
  greenshank: wader('Common greenshank', 'Tringa nebularia', 0.34, [1, 4], rgb(0.4, 0.39, 0.36), {
    col2: WHITE, legc: rgb(0.45, 0.52, 0.36), two: 'belly', bill: rgb(0.25, 0.28, 0.3), fleck: rgb(0.17, 0.16, 0.15), streak: rgb(0.35, 0.33, 0.3)
  }),
  redshank: wader('Common redshank', 'Tringa totanus', 0.3, [3, 10], rgb(0.4, 0.33, 0.25), {
    col2: rgb(0.86, 0.83, 0.77), legc: rgb(0.92, 0.3, 0.1), two: 'belly', bill: rgb(0.8, 0.25, 0.12), fleck: rgb(0.18, 0.14, 0.1), streak: rgb(0.28, 0.22, 0.17)
  }),
  willet: wader('Willet', 'Tringa semipalmata', 0.38, [2, 8], rgb(0.5, 0.48, 0.43), {
    col2: rgb(0.88, 0.87, 0.83), legc: rgb(0.42, 0.45, 0.5), hab: 'shore', two: 'belly', bill: rgb(0.24, 0.24, 0.26)
  }),
  tattler: wader('Wandering tattler', 'Tringa incana', 0.27, [1, 3], rgb(0.36, 0.38, 0.41), {
    col2: rgb(0.85, 0.85, 0.84), legc: rgb(0.8, 0.7, 0.26), hab: 'shore', two: 'belly', bill: rgb(0.16, 0.16, 0.17), brow: rgb(0.88, 0.88, 0.86)
  }),
  europeangoldenplover: wader('European golden plover', 'Pluvialis apricaria', 0.28, [3, 12], rgb(0.45, 0.36, 0.16), {
    col2: rgb(0.86, 0.82, 0.7), legc: rgb(0.28, 0.29, 0.3), hab: 'meadow', two: 'belly', bill: BLACK, fleck: rgb(0.14, 0.11, 0.07),
    spangle: rgb(0.92, 0.74, 0.24), patch: BLACK
  }),
  americangoldenplover: wader('American golden plover', 'Pluvialis dominica', 0.27, [2, 8], rgb(0.34, 0.28, 0.18), {
    col2: BLACK, legc: rgb(0.24, 0.24, 0.26), hab: 'meadow', two: 'belly', bill: BLACK, fleck: rgb(0.1, 0.08, 0.06), spangle: rgb(0.9, 0.7, 0.26),
    brow: WHITE
  }),
  ringedplover: wader('Common ringed plover', 'Charadrius hiaticula', 0.18, [2, 8], rgb(0.45, 0.36, 0.26), {
    col2: WHITE, legc: rgb(0.95, 0.52, 0.1), hab: 'shore', two: 'belly', bill: rgb(0.92, 0.48, 0.1), streak: BLACK, brow: WHITE
  }),
  killdeer: wader('Killdeer', 'Charadrius vociferus', 0.25, [1, 4], rgb(0.43, 0.33, 0.22), {
    col2: WHITE, legc: rgb(0.72, 0.62, 0.48), hab: 'shore', two: 'belly', bill: BLACK, streak: BLACK, brow: WHITE
  }),
  turnstone: wader('Ruddy turnstone', 'Arenaria interpres', 0.22, [4, 14], rgb(0.6, 0.29, 0.12), {
    col2: WHITE, legc: rgb(0.95, 0.42, 0.1), hab: 'shore', two: 'belly', bill: BLACK, streak: BLACK, fleck: BLACK, brow: WHITE
  }),
  blackturnstone: wader('Black turnstone', 'Arenaria melanocephala', 0.22, [4, 14], rgb(0.1, 0.095, 0.095), {
    col2: WHITE, legc: rgb(0.42, 0.28, 0.2), hab: 'shore', two: 'belly', bill: BLACK
  }),
  purplesandpiper: wader('Purple sandpiper', 'Calidris maritima', 0.2, [4, 14], rgb(0.27, 0.24, 0.24), {
    col2: rgb(0.82, 0.8, 0.77), legc: rgb(0.88, 0.6, 0.15), hab: 'shore', two: 'belly', bill: rgb(0.35, 0.24, 0.14), fleck: rgb(0.12, 0.1, 0.1)
  }),
  whimbrel: wader('Whimbrel', 'Numenius phaeopus', 0.43, [2, 8], rgb(0.42, 0.35, 0.27), {
    col2: rgb(0.82, 0.77, 0.68), legc: rgb(0.42, 0.45, 0.47), hab: 'shore', two: 'belly', bill: rgb(0.16, 0.13, 0.12), streak: rgb(0.24, 0.19, 0.14),
    fleck: rgb(0.2, 0.15, 0.11), crown: rgb(0.2, 0.15, 0.11)
  }),
  godwit: wader('Marbled godwit', 'Limosa fedoa', 0.46, [4, 16], rgb(0.56, 0.4, 0.24), {
    col2: rgb(0.8, 0.6, 0.38), legc: rgb(0.26, 0.27, 0.29), hab: 'shore', two: 'belly', bill: rgb(0.85, 0.48, 0.4), tip: BLACK, fleck: rgb(0.2, 0.14, 0.08)
  }),
  americanoystercatcher: wader('American oystercatcher', 'Haematopus palliatus', 0.42, [2, 6], rgb(0.3, 0.23, 0.17), {
    col2: WHITE, legc: rgb(0.85, 0.7, 0.62), hab: 'shore', two: 'belly', neckc: BLACK, bill: rgb(0.95, 0.35, 0.08), needs: 'sea'
  }),
  blackneckedstilt: wader('Black-necked stilt', 'Himantopus mexicanus', 0.42, [4, 12], WHITE, {
    col2: BLACK, legc: rgb(0.92, 0.4, 0.45), two: 'wing back', bill: BLACK, crown: BLACK
  }),
  piedavocet: wader('Pied avocet', 'Recurvirostra avosetta', 0.44, [5, 16], WHITE, {
    col2: BLACK, legc: rgb(0.5, 0.56, 0.65), two: 'flight', bill: BLACK, crown: BLACK
  }),
  /* lapwings that go about the ground in pairs, not in flocks over it */
  smithlapwing: wader('Blacksmith lapwing', 'Vanellus armatus', 0.34, [1, 4], rgb(0.6, 0.61, 0.62), {
    col2: BLACK, legc: BLACK, hab: 'shore', two: 'back neck', bill: BLACK, crown: WHITE, bellyc: WHITE
  }),
  redwattled: wader('Red-wattled lapwing', 'Vanellus indicus', 0.35, [1, 4], rgb(0.48, 0.38, 0.29), {
    col2: WHITE, legc: rgb(0.92, 0.75, 0.12), hab: 'shore', two: 'belly', neckc: BLACK, cheek: WHITE, bill: rgb(0.86, 0.12, 0.1), face: rgb(0.86, 0.12, 0.1)
  }),
  squacco: wader('Squacco heron', 'Ardeola ralloides', 0.45, [1, 3], rgb(0.76, 0.56, 0.32), {
    col2: WHITE, legc: rgb(0.75, 0.6, 0.25), two: 'wing', bill: rgb(0.38, 0.55, 0.68), streak: rgb(0.3, 0.2, 0.1), groups: [1, 3]
  }),
  pondheron: wader('Indian pond heron', 'Ardeola grayii', 0.45, [1, 3], rgb(0.5, 0.38, 0.24), {
    col2: WHITE, legc: rgb(0.62, 0.6, 0.28), two: 'wing', bill: rgb(0.7, 0.62, 0.3), streak: rgb(0.28, 0.2, 0.12), groups: [1, 3]
  }),
  yellowcrowned: wader('Yellow-crowned night heron', 'Nyctanassa violacea', 0.6, [1, 2], rgb(0.45, 0.48, 0.54), {
    legc: rgb(0.8, 0.66, 0.24), hab: 'shore', neckc: rgb(0.5, 0.53, 0.58), cheek: WHITE, crown: rgb(0.92, 0.86, 0.6), bill: BLACK, plume: WHITE,
    fleck: rgb(0.2, 0.22, 0.26), groups: [1, 3]
  }),
  yellowbilledstork: wader('Yellow-billed stork', 'Mycteria ibis', 1, [2, 7], rgb(0.94, 0.88, 0.87), {
    col2: BLACK, legc: rgb(0.8, 0.34, 0.32), two: 'flight tail', face: rgb(0.82, 0.12, 0.1), bill: rgb(0.95, 0.72, 0.16)
  }),
  africanspoonbill: wader('African spoonbill', 'Platalea alba', 0.88, [2, 8], WHITE, {
    legc: rgb(0.8, 0.25, 0.22), face: rgb(0.8, 0.2, 0.17), bill: rgb(0.55, 0.56, 0.6), tip: rgb(0.8, 0.3, 0.26)
  }),
  whiteibis: wader('American white ibis', 'Eudocimus albus', 0.6, [4, 14], WHITE, {
    legc: rgb(0.88, 0.32, 0.26), hab: 'shore', face: rgb(0.9, 0.35, 0.3), bill: rgb(0.88, 0.34, 0.26), prim: BLACK
  }),
  /* BIRDS ON THE WATER */
  greenwinged: swimmer('Eurasian teal', 'Anas crecca', 0.36, [6, 18], rgb(0.56, 0.57, 0.58), {
    col2: rgb(0.4, 0.17, 0.07), mask: rgb(0.05, 0.28, 0.15), breast: rgb(0.76, 0.66, 0.5), back: rgb(0.45, 0.45, 0.45), stern: rgb(0.85, 0.74, 0.3),
    spec: rgb(0.08, 0.45, 0.2), bill: rgb(0.12, 0.12, 0.13), fem: rgb(0.44, 0.34, 0.23), femh: rgb(0.46, 0.37, 0.26),
    femp: {mott: rgb(0.17, 0.12, 0.08), back: rgb(0.27, 0.21, 0.15)}, feet: rgb(0.4, 0.42, 0.42)
  }),
  wigeon: swimmer('Eurasian wigeon', 'Mareca penelope', 0.48, [6, 20], rgb(0.62, 0.62, 0.63), {
    col2: rgb(0.46, 0.17, 0.07), crown: rgb(0.92, 0.8, 0.5), breast: rgb(0.7, 0.45, 0.4), patch: WHITE, stern: BLACK, back: rgb(0.52, 0.52, 0.53),
    bill: rgb(0.45, 0.54, 0.62), tip: BLACK, fem: rgb(0.5, 0.33, 0.2), femh: rgb(0.44, 0.29, 0.18), femp: {back: rgb(0.28, 0.21, 0.15)},
    feet: rgb(0.4, 0.42, 0.45)
  }),
  americanwigeon: swimmer('American wigeon', 'Mareca americana', 0.5, [6, 18], rgb(0.62, 0.4, 0.32), {
    col2: rgb(0.62, 0.6, 0.54), crown: WHITE, mask: rgb(0.07, 0.32, 0.18), breast: rgb(0.62, 0.4, 0.33), patch: WHITE, stern: BLACK,
    back: rgb(0.45, 0.33, 0.26), bill: rgb(0.48, 0.56, 0.64), tip: BLACK, fem: rgb(0.55, 0.37, 0.25), femh: rgb(0.5, 0.46, 0.4),
    femp: {back: rgb(0.3, 0.23, 0.17)}, feet: rgb(0.4, 0.42, 0.45)
  }),
  goosander: swimmer('Goosander', 'Mergus merganser', 0.64, [2, 8], rgb(0.95, 0.9, 0.84), {
    col2: rgb(0.03, 0.13, 0.08), breast: rgb(0.95, 0.9, 0.84), back: BLACK, stern: rgb(0.6, 0.6, 0.6), bill: rgb(0.82, 0.12, 0.08),
    fem: rgb(0.56, 0.58, 0.61), femh: rgb(0.52, 0.24, 0.1), femb: rgb(0.8, 0.16, 0.1),
    femp: {back: rgb(0.45, 0.47, 0.5), breast: rgb(0.85, 0.84, 0.82), crest: rgb(0.52, 0.24, 0.1)}, feet: rgb(0.88, 0.28, 0.12)
  }),
  shelduck: swimmer('Common shelduck', 'Tadorna tadorna', 0.62, [2, 8], WHITE, {
    col2: rgb(0.03, 0.12, 0.08), neckc: rgb(0.05, 0.13, 0.09), breast: rgb(0.68, 0.3, 0.12), back: WHITE, prim: BLACK, stern: rgb(0.86, 0.68, 0.5),
    bill: rgb(0.9, 0.14, 0.12), feet: rgb(0.86, 0.5, 0.48)
  }),
  pochard: swimmer('Red-crested pochard', 'Netta rufina', 0.55, [3, 10], rgb(0.92, 0.9, 0.87), {
    col2: rgb(0.85, 0.36, 0.09), breast: BLACK, back: rgb(0.45, 0.36, 0.27), stern: BLACK, bill: rgb(0.9, 0.1, 0.09),
    fem: rgb(0.55, 0.45, 0.34), femh: rgb(0.4, 0.29, 0.2), femb: rgb(0.22, 0.2, 0.2), femp: {cheek: rgb(0.8, 0.77, 0.72), back: rgb(0.42, 0.33, 0.25)},
    feet: rgb(0.8, 0.35, 0.2)
  }),
  redbilledteal: swimmer('Red-billed teal', 'Anas erythrorhyncha', 0.45, [4, 14], rgb(0.52, 0.44, 0.35), {
    col2: rgb(0.85, 0.78, 0.68), crown: rgb(0.2, 0.14, 0.1), back: rgb(0.27, 0.21, 0.16), mott: rgb(0.24, 0.18, 0.13), bill: rgb(0.84, 0.16, 0.17),
    feet: rgb(0.35, 0.35, 0.36)
  }),
  pacificduck: swimmer('Pacific black duck', 'Anas superciliosa', 0.55, [2, 8], rgb(0.23, 0.17, 0.12), {
    col2: rgb(0.85, 0.76, 0.58), crown: rgb(0.1, 0.07, 0.05), line: rgb(0.1, 0.07, 0.05), back: rgb(0.17, 0.12, 0.09), spec: rgb(0.08, 0.4, 0.25),
    bill: rgb(0.35, 0.4, 0.42), feet: rgb(0.6, 0.45, 0.2)
  }),
  bahamapintail: swimmer('White-cheeked pintail', 'Anas bahamensis', 0.45, [3, 10], rgb(0.58, 0.41, 0.27), {
    col2: rgb(0.4, 0.26, 0.17), cheek: WHITE, back: rgb(0.32, 0.22, 0.15), mott: rgb(0.24, 0.15, 0.1), stern: rgb(0.85, 0.72, 0.52),
    bill: rgb(0.35, 0.42, 0.52), tip: rgb(0.85, 0.14, 0.1), feet: rgb(0.32, 0.32, 0.34)
  }),
  americancoot: swimmer('American coot', 'Fulica americana', 0.4, [5, 16], rgb(0.12, 0.125, 0.14), {
    col2: rgb(0.04, 0.04, 0.045), bill: WHITE, shield: WHITE, eye: rgb(0.7, 0.06, 0.05), feet: rgb(0.52, 0.55, 0.32)
  }),
  canvasback: swimmer('Canvasback', 'Aythya valisineria', 0.52, [3, 10], rgb(0.93, 0.93, 0.92), {
    col2: rgb(0.42, 0.14, 0.06), breast: BLACK, back: rgb(0.9, 0.9, 0.89), stern: BLACK, bill: BLACK, eye: rgb(0.85, 0.1, 0.05),
    fem: rgb(0.6, 0.55, 0.48), femh: rgb(0.52, 0.38, 0.26), femp: {breast: rgb(0.4, 0.28, 0.19), back: rgb(0.52, 0.47, 0.4)}, feet: rgb(0.4, 0.42, 0.45)
  }),
  westerngrebe: swimmer('Western grebe', 'Aechmophorus occidentalis', 0.62, [2, 9], rgb(0.3, 0.31, 0.33), {
    col2: WHITE, back: rgb(0.23, 0.24, 0.26), breast: WHITE, crown: BLACK, bill: rgb(0.78, 0.74, 0.32), eye: rgb(0.85, 0.08, 0.05)
  }),
  surfscoter: swimmer('Surf scoter', 'Melanitta perspicillata', 0.5, [5, 18], rgb(0.045, 0.045, 0.05), {
    col2: rgb(0.03, 0.03, 0.035), crown: WHITE, bill: rgb(0.95, 0.45, 0.1), eye: WHITE, fem: rgb(0.24, 0.18, 0.14), femh: rgb(0.17, 0.13, 0.1),
    femb: rgb(0.17, 0.18, 0.17), femp: {cheek: rgb(0.68, 0.62, 0.55)}, feet: rgb(0.85, 0.35, 0.15)
  }),
  blackguillemot: swimmer('Black guillemot', 'Cepphus grylle', 0.33, [2, 8], rgb(0.045, 0.045, 0.05), {
    col2: rgb(0.04, 0.04, 0.045), wingbar: WHITE, bill: BLACK, feet: rgb(0.9, 0.12, 0.08), needs: 'sea'
  }),
  redphalarope: swimmer('Red phalarope', 'Phalaropus fulicarius', 0.2, [3, 12], rgb(0.62, 0.22, 0.09), {
    col2: rgb(0.62, 0.22, 0.09), cheek: WHITE, crown: BLACK, back: rgb(0.34, 0.25, 0.16), bill: rgb(0.92, 0.74, 0.18), feet: rgb(0.4, 0.4, 0.36)
  }),
  /* SMALL BIRDS OF THE AIR */
  fieldfare: flock('Fieldfare', 'Turdus pilaris', 0.41, [10, 30], rgb(0.38, 0.23, 0.15), {
    under: rgb(0.86, 0.8, 0.7), head: rgb(0.46, 0.49, 0.54), tailc: BLACK, flightu: rgb(0.4, 0.38, 0.36), bill: rgb(0.85, 0.65, 0.2), alt: [6, 20]
  }),
  waxwing: flock('Bohemian waxwing', 'Bombycilla garrulus', 0.34, [12, 40], rgb(0.5, 0.37, 0.3), {
    under: rgb(0.58, 0.45, 0.38), tip: rgb(0.92, 0.78, 0.2), tailc: rgb(0.2, 0.18, 0.18), swirl: 1, alt: [6, 18], when: ['autumn', 'winter']
  }),
  redpoll: flock('Redpoll', 'Acanthis flammea', 0.23, [16, 50], rgb(0.42, 0.33, 0.25), {
    under: rgb(0.85, 0.72, 0.68), head: rgb(0.6, 0.25, 0.22), swirl: 1, alt: [5, 16]
  }),
  goldfinch: flock('European goldfinch', 'Carduelis carduelis', 0.24, [8, 24], rgb(0.58, 0.42, 0.26), {
    under: rgb(0.9, 0.84, 0.74), head: rgb(0.8, 0.1, 0.07), fore: rgb(0.95, 0.75, 0.08), flight: rgb(0.7, 0.58, 0.12), tip: BLACK, swirl: 1, alt: [4, 14]
  }),
  brambling: flock('Brambling', 'Fringilla montifringilla', 0.26, [20, 60], rgb(0.24, 0.18, 0.14), {
    under: rgb(0.88, 0.62, 0.4), fore: rgb(0.88, 0.45, 0.14), tip: BLACK, swirl: 1, alt: [5, 18], when: ['autumn', 'winter']
  }),
  snowfinch: flock('White-winged snowfinch', 'Montifringilla nivalis', 0.36, [10, 30], rgb(0.45, 0.35, 0.27), {
    under: rgb(0.92, 0.91, 0.88), head: rgb(0.5, 0.51, 0.53), flight: WHITE, flightu: WHITE, tailc: WHITE, tip: BLACK, swirl: 1, alt: [6, 20]
  }),
  longspur: flock('Lapland longspur', 'Calcarius lapponicus', 0.27, [10, 30], rgb(0.42, 0.31, 0.2), {
    under: rgb(0.88, 0.85, 0.79), head: BLACK, swirl: 1, alt: [4, 12]
  }),
  hornedlark: flock('Horned lark', 'Eremophila alpestris', 0.32, [10, 30], rgb(0.52, 0.4, 0.29), {
    under: rgb(0.92, 0.9, 0.85), head: rgb(0.75, 0.65, 0.35), tailc: BLACK, swirl: 1, alt: [3, 10]
  }),
  superbstarling: flock('Superb starling', 'Lamprotornis superbus', 0.32, [6, 18], rgb(0.05, 0.2, 0.42), {
    under: rgb(0.68, 0.26, 0.07), head: rgb(0.06, 0.08, 0.13), tailc: rgb(0.04, 0.17, 0.3), alt: [4, 12]
  }),
  greystarling: flock('White-cheeked starling', 'Spodiopsar cineraceus', 0.38, [14, 40], rgb(0.33, 0.29, 0.26), {
    under: rgb(0.48, 0.44, 0.4), head: rgb(0.16, 0.15, 0.15), bill: rgb(0.92, 0.55, 0.12), swirl: 1, alt: [8, 24]
  }),
  junglemyna: flock('Jungle myna', 'Acridotheres fuscus', 0.38, [6, 18], rgb(0.29, 0.28, 0.27), {
    under: rgb(0.46, 0.43, 0.4), head: BLACK, flight: rgb(0.16, 0.15, 0.15), bill: rgb(0.92, 0.55, 0.15), alt: [6, 16]
  }),
  /* swallows, martins and swifts */
  housemartin: flock('Western house martin', 'Delichon urbicum', 0.28, [10, 28], rgb(0.05, 0.07, 0.17), {
    under: WHITE, flightu: rgb(0.24, 0.24, 0.27), swirl: 1, glide: 0.5, alt: [8, 24], when: ['spring', 'summer']
  }),
  asianmartin: flock('Asian house martin', 'Delichon dasypus', 0.28, [10, 28], rgb(0.05, 0.06, 0.13), {
    under: rgb(0.85, 0.84, 0.82), flightu: rgb(0.2, 0.2, 0.22), swirl: 1, glide: 0.5, alt: [8, 24], when: ['spring', 'summer']
  }),
  cragmartin: flock('Eurasian crag martin', 'Ptyonoprogne rupestris', 0.33, [6, 18], rgb(0.38, 0.33, 0.28), {
    under: rgb(0.62, 0.55, 0.47), flightu: rgb(0.4, 0.36, 0.32), swirl: 1, glide: 0.6, alt: [10, 30]
  }),
  cliffswallow: flock('American cliff swallow', 'Petrochelidon pyrrhonota', 0.3, [12, 34], rgb(0.09, 0.11, 0.22), {
    under: rgb(0.85, 0.8, 0.72), head: rgb(0.5, 0.2, 0.1), tailc: rgb(0.62, 0.4, 0.24), flightu: rgb(0.3, 0.28, 0.27), swirl: 1, glide: 0.5, alt: [6, 20],
    when: ['spring', 'summer']
  }),
  violetgreen: flock('Violet-green swallow', 'Tachycineta thalassina', 0.32, [8, 24], rgb(0.09, 0.3, 0.16), {
    under: WHITE, flightu: rgb(0.27, 0.27, 0.3), tailc: rgb(0.2, 0.12, 0.32), swirl: 1, glide: 0.5, alt: [8, 24]
  }),
  pacificswallow: flock('Pacific swallow', 'Hirundo tahitica', 0.3, [5, 14], rgb(0.05, 0.07, 0.17), {
    under: rgb(0.48, 0.4, 0.36), head: rgb(0.45, 0.17, 0.08), flightu: rgb(0.24, 0.23, 0.24), swirl: 1, glide: 0.5, alt: [4, 14]
  }),
  caribbeanmartin: flock('Caribbean martin', 'Progne dominicensis', 0.4, [5, 14], rgb(0.05, 0.06, 0.2), {
    under: rgb(0.88, 0.87, 0.86), head: rgb(0.05, 0.06, 0.2), flightu: rgb(0.2, 0.2, 0.24), swirl: 1, glide: 0.6, alt: [8, 24]
  }),
  littleswift: flock('Little swift', 'Apus affinis', 0.34, [12, 34], rgb(0.06, 0.055, 0.055), {
    tailc: rgb(0.3, 0.29, 0.28), glide: 0.5, swirl: 1, alt: [10, 30]
  }),
  whitethroated: flock('White-throated swift', 'Aeronautes saxatalis', 0.38, [8, 24], BLACK, {
    under: rgb(0.5, 0.49, 0.48), head: rgb(0.32, 0.31, 0.3), glide: 0.5, swirl: 1, alt: [12, 34]
  }),
  whitefrontedbeeeater: flock('White-fronted bee-eater', 'Merops bullockoides', 0.33, [6, 18], rgb(0.12, 0.42, 0.18), {
    under: rgb(0.74, 0.48, 0.2), head: rgb(0.85, 0.72, 0.55), tailc: rgb(0.1, 0.36, 0.2), glide: 0.5, swirl: 1, alt: [5, 16]
  }),
  greenbeeeater: flock('Asian green bee-eater', 'Merops orientalis', 0.29, [5, 14], rgb(0.18, 0.52, 0.13), {
    under: rgb(0.32, 0.56, 0.24), head: rgb(0.6, 0.42, 0.14), tip: BLACK, glide: 0.5, swirl: 1, alt: [4, 14]
  }),
  /* pigeons, doves and a parrot */
  woodpigeon: flock('Common wood pigeon', 'Columba palumbus', 0.76, [8, 24], rgb(0.42, 0.44, 0.49), {
    under: rgb(0.58, 0.52, 0.55), fore: rgb(0.52, 0.54, 0.58), head: rgb(0.36, 0.4, 0.46), tip: BLACK, tailc: rgb(0.24, 0.25, 0.28),
    bill: rgb(0.9, 0.6, 0.35), alt: [8, 22]
  }),
  turtledove: flock('Oriental turtle dove', 'Streptopelia orientalis', 0.58, [3, 10], rgb(0.44, 0.32, 0.25), {
    under: rgb(0.62, 0.48, 0.45), tip: rgb(0.17, 0.14, 0.13), tailc: rgb(0.3, 0.29, 0.31), alt: [6, 16]
  }),
  capedove: flock('Ring-necked dove', 'Streptopelia capicola', 0.45, [6, 18], rgb(0.52, 0.49, 0.48), {
    under: rgb(0.72, 0.66, 0.66), tip: rgb(0.2, 0.19, 0.19), tailc: rgb(0.72, 0.71, 0.7), alt: [5, 14]
  }),
  spotteddove: flock('Spotted dove', 'Spilopelia chinensis', 0.45, [3, 10], rgb(0.46, 0.37, 0.31), {
    under: rgb(0.66, 0.5, 0.48), tip: rgb(0.2, 0.17, 0.15), tailc: rgb(0.24, 0.2, 0.19), alt: [6, 16]
  }),
  mourningdove: flock('Mourning dove', 'Zenaida macroura', 0.45, [4, 14], rgb(0.52, 0.43, 0.34), {
    under: rgb(0.72, 0.58, 0.48), tip: rgb(0.27, 0.24, 0.22), tailc: rgb(0.6, 0.55, 0.5), alt: [5, 16]
  }),
  whitecrownedpigeon: flock('White-crowned pigeon', 'Patagioenas leucocephala', 0.58, [5, 16], rgb(0.15, 0.17, 0.22), {
    under: rgb(0.17, 0.19, 0.24), head: WHITE, bill: rgb(0.7, 0.2, 0.17), alt: [8, 22]
  }),
  pacificpigeon: flock('Pacific imperial pigeon', 'Ducula pacifica', 0.75, [3, 10], rgb(0.1, 0.21, 0.17), {
    under: rgb(0.5, 0.36, 0.33), head: rgb(0.62, 0.62, 0.65), tailc: rgb(0.07, 0.13, 0.14), bill: BLACK, alt: [10, 26]
  }),
  lorikeet: flock('Coconut lorikeet', 'Trichoglossus haematodus', 0.44, [6, 18], rgb(0.1, 0.46, 0.1), {
    under: rgb(0.78, 0.16, 0.08), head: rgb(0.1, 0.13, 0.42), flightu: rgb(0.72, 0.62, 0.12), bill: rgb(0.9, 0.35, 0.1), alt: [8, 22]
  }),
  /* crows */
  jackdaw: flock('Western jackdaw', 'Coloeus monedula', 0.7, [10, 30], rgb(0.06, 0.06, 0.07), {head: rgb(0.27, 0.28, 0.31), swirl: 1, alt: [8, 26]}),
  hoodedcrow: flock('Hooded crow', 'Corvus cornix', 0.95, [3, 9], rgb(0.45, 0.44, 0.43), {
    under: rgb(0.46, 0.45, 0.44), head: BLACK, flight: BLACK, flightu: rgb(0.08, 0.08, 0.085), tailc: BLACK, tip: BLACK, alt: [6, 18]
  }),
  carrioncrow: flock('Carrion crow', 'Corvus corone', 0.95, [3, 9], rgb(0.04, 0.04, 0.05), {alt: [6, 18]}),
  americancrow: flock('American crow', 'Corvus brachyrhynchos', 0.95, [4, 14], rgb(0.04, 0.04, 0.05), {alt: [6, 20]}),
  azuremagpie: flock('Azure-winged magpie', 'Cyanopica cyanus', 0.4, [5, 14], rgb(0.5, 0.48, 0.47), {
    under: rgb(0.8, 0.78, 0.76), head: BLACK, flight: rgb(0.3, 0.5, 0.78), tailc: rgb(0.32, 0.52, 0.8), alt: [4, 12]
  }),
  /* GULLS, TERNS AND BIRDS OF THE OPEN SEA */
  blackheadedgull: flock('Black-headed gull', 'Chroicocephalus ridibundus', 1, [8, 24], rgb(0.66, 0.68, 0.72), {
    under: WHITE, head: rgb(0.2, 0.12, 0.08), tailc: WHITE, flightu: rgb(0.6, 0.61, 0.63), bill: rgb(0.65, 0.1, 0.08), tip: BLACK, glide: 0.45, needs: 'water'
  }),
  commongull: flock('Common gull', 'Larus canus', 1.15, [6, 18], rgb(0.55, 0.58, 0.63), {
    under: WHITE, head: WHITE, tailc: WHITE, flightu: rgb(0.78, 0.79, 0.8), bill: rgb(0.82, 0.78, 0.35), tip: BLACK, glide: 0.5, needs: 'water'
  }),
  laughinggull: flock('Laughing gull', 'Leucophaeus atricilla', 1.05, [8, 24], rgb(0.34, 0.36, 0.4), {
    under: WHITE, head: BLACK, tailc: WHITE, flightu: rgb(0.45, 0.46, 0.49), bill: rgb(0.62, 0.1, 0.08), tip: BLACK, glide: 0.45
  }),
  yellowfooted: flock('Yellow-footed gull', 'Larus livens', 1.5, [5, 14], rgb(0.18, 0.19, 0.21), {
    under: WHITE, head: WHITE, tailc: WHITE, flightu: rgb(0.45, 0.46, 0.48), bill: rgb(0.95, 0.72, 0.12), tip: BLACK, glide: 0.55, needs: 'sea'
  }),
  kittiwake: flock('Black-legged kittiwake', 'Rissa tridactyla', 1, [12, 36], rgb(0.56, 0.59, 0.64), {
    under: WHITE, head: WHITE, tailc: WHITE, flightu: rgb(0.82, 0.83, 0.84), bill: rgb(0.85, 0.8, 0.25), tip: BLACK, glide: 0.4, needs: 'sea'
  }),
  fulmar: flock('Northern fulmar', 'Fulmarus glacialis', 1.07, [5, 16], rgb(0.48, 0.5, 0.53), {
    under: rgb(0.9, 0.9, 0.89), head: rgb(0.92, 0.92, 0.9), tailc: rgb(0.66, 0.67, 0.69), bill: rgb(0.75, 0.7, 0.45), glide: 0.8, alt: [3, 10], needs: 'sea'
  }),
  littleauk: flock('Little auk', 'Alle alle', 0.44, [20, 60], BLACK, {under: rgb(0.9, 0.9, 0.89), head: BLACK, swirl: 1, alt: [4, 20], needs: 'sea'}),
  brunnich: flock('Thick-billed murre', 'Uria lomvia', 0.7, [8, 24], rgb(0.06, 0.055, 0.055), {
    under: WHITE, head: rgb(0.07, 0.06, 0.06), bill: BLACK, vee: 1, alt: [3, 9], needs: 'sea'
  }),
  commonmurre: flock('Common murre', 'Uria aalge', 0.67, [8, 24], rgb(0.13, 0.1, 0.09), {
    under: WHITE, head: rgb(0.12, 0.09, 0.08), bill: BLACK, vee: 1, alt: [3, 9], needs: 'sea'
  }),
  commontern: flock('Common tern', 'Sterna hirundo', 0.82, [6, 20], rgb(0.72, 0.74, 0.77), {
    under: rgb(0.88, 0.88, 0.89), head: BLACK, tailc: WHITE, bill: rgb(0.9, 0.2, 0.08), tip: rgb(0.25, 0.26, 0.28), glide: 0.3, alt: [6, 16],
    needs: 'water', when: ['spring', 'summer']
  }),
  blacktern: flock('Black tern', 'Chlidonias niger', 0.62, [8, 24], rgb(0.33, 0.34, 0.36), {
    under: rgb(0.07, 0.07, 0.075), head: BLACK, flightu: rgb(0.6, 0.6, 0.62), tailc: rgb(0.4, 0.41, 0.43), bill: BLACK, glide: 0.3, alt: [3, 10],
    needs: 'water', when: ['spring', 'summer']
  }),
  whiskeredtern: flock('Whiskered tern', 'Chlidonias hybrida', 0.67, [6, 18], rgb(0.62, 0.64, 0.67), {
    under: rgb(0.72, 0.73, 0.75), head: rgb(0.12, 0.12, 0.13), tailc: rgb(0.68, 0.7, 0.72), bill: rgb(0.55, 0.1, 0.09), glide: 0.3, alt: [4, 12], needs: 'water'
  }),
  crestedtern: flock('Greater crested tern', 'Thalasseus bergii', 1.2, [6, 18], rgb(0.5, 0.52, 0.56), {
    under: WHITE, head: BLACK, tailc: rgb(0.6, 0.62, 0.65), bill: rgb(0.92, 0.8, 0.2), tip: rgb(0.25, 0.26, 0.28), glide: 0.35, alt: [6, 16], needs: 'sea'
  }),
  blacknapedtern: flock('Black-naped tern', 'Sterna sumatrana', 0.62, [6, 18], rgb(0.9, 0.91, 0.92), {
    under: WHITE, tailc: WHITE, bill: BLACK, glide: 0.3, alt: [4, 14], needs: 'sea'
  }),
  sandwichtern: flock('Sandwich tern', 'Thalasseus sandvicensis', 0.9, [6, 18], rgb(0.78, 0.8, 0.82), {
    under: WHITE, head: BLACK, tailc: WHITE, bill: BLACK, billtip: rgb(0.95, 0.82, 0.25), tip: rgb(0.32, 0.33, 0.35), glide: 0.35, alt: [6, 16], needs: 'sea'
  }),
  eleganttern: flock('Elegant tern', 'Thalasseus elegans', 0.86, [8, 24], rgb(0.76, 0.78, 0.8), {
    under: WHITE, head: BLACK, tailc: WHITE, bill: rgb(0.95, 0.5, 0.1), tip: rgb(0.3, 0.31, 0.33), glide: 0.35, alt: [6, 16], needs: 'sea'
  }),
  streaked: flock('Streaked shearwater', 'Calonectris leucomelas', 1.22, [8, 24], rgb(0.3, 0.25, 0.21), {
    under: rgb(0.92, 0.91, 0.89), head: rgb(0.82, 0.8, 0.77), flightu: rgb(0.34, 0.3, 0.27), bill: rgb(0.62, 0.62, 0.6), glide: 0.8, alt: [3, 8], needs: 'sea'
  }),
  sooty: flock('Sooty shearwater', 'Ardenna grisea', 1.05, [12, 40], rgb(0.13, 0.11, 0.1), {
    under: rgb(0.3, 0.28, 0.27), head: rgb(0.12, 0.1, 0.095), flightu: rgb(0.45, 0.43, 0.42), bill: BLACK, glide: 0.75, alt: [3, 8], needs: 'sea'
  }),
  /* two small falcons, that hang over the grass */
  kestrel: soarer('Common kestrel', 'Falco tinnunculus', 0.75, rgb(0.52, 0.27, 0.13), {
    n: [1, 2], under: rgb(0.86, 0.76, 0.6), head: rgb(0.48, 0.5, 0.55), flight: rgb(0.13, 0.11, 0.1), tailc: rgb(0.5, 0.52, 0.56)
  }),
  americankestrel: soarer('American kestrel', 'Falco sparverius', 0.56, rgb(0.6, 0.28, 0.12), {
    n: [1, 2], under: rgb(0.88, 0.79, 0.66), head: rgb(0.42, 0.48, 0.58), flight: rgb(0.2, 0.22, 0.27), tailc: rgb(0.62, 0.28, 0.12)
  }),
  /* SMALL ANIMALS OF THE GRASS */
  rabbit: quad('European rabbit', 'Oryctolagus cuniculus', 0.2, [3, 9], 'meadow', rgb(0.42, 0.34, 0.25), rgb(0.62, 0.56, 0.48), RABBIT),
  cottontail: quad('Desert cottontail', 'Sylvilagus audubonii', 0.18, [1, 4], 'meadow', rgb(0.5, 0.42, 0.31), rgb(0.72, 0.67, 0.58), {...RABBIT, ear: 2.1}),
  brushrabbit: quad('Brush rabbit', 'Sylvilagus bachmani', 0.16, [1, 4], 'meadow', rgb(0.36, 0.28, 0.2), rgb(0.55, 0.49, 0.41), {...RABBIT, ear: 1.5, eats: 'browse'}),
  dikdik: quad("Kirk's dik-dik", 'Madoqua kirkii', 0.38, [1, 2], 'meadow', rgb(0.46, 0.36, 0.25), rgb(0.72, 0.65, 0.55), {
    horn: 1, pale: 1, groups: [2, 4], eats: 'browse'
  }),
  prairiedog: quad('Black-tailed prairie dog', 'Cynomys ludovicianus', 0.15, [6, 16], 'meadow', rgb(0.55, 0.42, 0.27), rgb(0.72, 0.6, 0.43), {
    len: 2, deep: 0.8, leg: 0.2, neck: 0.1, na: 0.3, head: 0.48, thick: 1, muz: rgb(0.62, 0.5, 0.35), burrow: 0.15, groups: [2, 4]
  })
};

export const LORE = `
Willow ptarmigan: Its feet are feathered down to the claws. In summer it is brown as the heath, and in autumn it moults to white.
Willow ptarmigan in winter: White from head to foot but for its black tail, it digs itself a burrow in the snow for the night.
Rock ptarmigan: It changes its coat with the seasons, grey among the stones of summer. It trusts it so well that one can come very near.
Rock ptarmigan in winter: Feathered feet carry it over the snow as if on snowshoes. It stays high and far north when nearly every other bird has gone.
Black grouse: At dawn in spring the cocks gather on an open field to dance and bubble at each other, year after year in the same place.
Grey partridge: A family stays together as a covey until spring. At night they sleep in a ring with their heads outward.
Red-legged partridge: It would rather run than fly. The hen may lay two clutches, and the cock then sits on one of them.
Chukar: It is named for its own call, which it repeats from a stone in the morning. It runs uphill and flies down.
Helmeted guineafowl: The flock walks to water in single file, and roosts together in one tree. All guineafowl of the farmyard come from it.
Gambel's quail: In a wet winter it raises many young, in a dry one it may not nest at all. The family runs in a line through the brush.
California quail: The plume on its brow looks like one feather and is six. One bird keeps watch from a bush while the covey feeds.
Green pheasant: It is the national bird of Japan, and lives wild nowhere else. It is said to call out before an earthquake is felt.
Greater prairie chicken: The cock blows up two orange sacs on his neck and booms, a sound that carries over kilometres of grass.
Sharp-tailed grouse: The cocks dance with their wings out and stamp so fast that it sounds like a drum. They all stop at the same moment.
Red junglefowl: This is the wild bird from which all the chickens of the world descend. It flies up into a tree to sleep.
Australasian swamphen: It holds its food up to its bill in one foot, like a parrot. Several birds raise their young together.
Common greenshank: Three clear whistles tell that one has flown up. It runs through the shallows after small fish.
Common redshank: It is the first to call when something comes near, and all the other birds of the marsh listen to it.
Willet: It calls out its own name. When it opens its plain grey wings they turn out to be barred in black and white.
Wandering tattler: It nests by mountain streams in Alaska and spends the rest of the year on islands thousands of kilometres away.
European golden plover: A wager over whether it was the fastest game bird of Europe led to the Guinness Book of Records.
American golden plover: From the Arctic it flies to the grasslands of Argentina, for a great part over the open Atlantic.
Common ringed plover: When a fox comes near the nest it drags a wing as if broken and leads it away. Then it simply flies off.
Killdeer: It is named for its cry. It nests on bare gravel, where its eggs look exactly like the stones.
Ruddy turnstone: It flips over stones and weed with its bill to see what hides there. Few birds have been seen farther north.
Black turnstone: It hardly ever leaves the rocks within reach of the waves, where its dark back is as good as invisible.
Purple sandpiper: It feeds on rocks where the surf breaks, and flutters up just before each wave. No small wader winters farther north.
Whimbrel: It finds its way through storms at sea on its journeys. Its call is a run of about seven quick whistles.
Marbled godwit: It pushes its whole bill into the mud, up to the eyes. In summer it nests on the prairies far from any sea.
American oystercatcher: It slips its bill between the shells of an oyster and cuts the muscle before the oyster can close.
Black-necked stilt: For its size it has some of the longest legs of any bird. On hot days it wets its belly to cool its eggs.
Pied avocet: It swings its upturned bill from side to side through the water, and feels what it catches.
Blacksmith lapwing: Its alarm sounds like a hammer on an anvil. It will spread its wings in front of an elephant to save its nest.
Red-wattled lapwing: People hear it ask "did he do it?", by day and by night. Nothing crosses its field without being told of.
Squacco heron: When it stands it is the colour of dry reed. When it flies up it is suddenly white.
Indian pond heron: It is so sure of not being seen that it flies up only when one nearly steps on it, all at once in white.
Yellow-crowned night heron: It lives mostly on crabs, which it takes apart with its heavy bill. It hunts by day too when the tide is right.
Yellow-billed stork: It wades with its bill open under water, stirs with one foot, and snaps it shut on whatever touches it.
African spoonbill: It walks with its bill half open and sweeps it through the water. The young hatch with a short, straight bill.
American white ibis: The young are brown and turn white in their second year. It feels for crabs in the mud with its bill.
Eurasian teal: The smallest duck of Europe can spring straight up off the water. The colour teal is named for it.
Eurasian wigeon: The drake whistles, a high and falling whee-oo. It grazes on the shore in flocks, like a small goose.
American wigeon: It steals water plants from ducks and coots that dive for them, because it cannot dive so deep itself.
Goosander: Its narrow bill has teeth like a saw to hold a fish. It nests in hollow trees, and the chicks jump down on their first day.
Common shelduck: It nests in old rabbit burrows. Many families' young swim together, with a few grown birds to mind them.
Red-crested pochard: The drake dives for water weeds and brings them to his mate, which hardly any other duck does.
Red-billed teal: When the pools dry up it may fly more than a thousand kilometres to find the next rain.
Pacific black duck: It turns up on the smallest island pool. It is not black: it is brown, with a striped face.
White-cheeked pintail: Drake and duck look nearly the same. It is at home in salt lagoons where few other ducks stay.
American coot: It is no duck but a rail, with lobes along its toes in place of webs. The chicks have bright orange plumes.
Canvasback: It dives for the buds of wild celery, and its scientific name is that plant's: valisineria.
Western grebe: A courting pair rises up and runs side by side over the water, for many metres, before they dive together.
Surf scoter: It dives for mussels right where the waves break, and goes under just before each one falls.
Black guillemot: It turns nearly white in winter. The inside of its mouth is as red as its feet.
Red phalarope: It spins round on the water to draw its food up from below. The hen is the brighter one, and the cock sits on the eggs.
Fieldfare: A colony drives off a crow or a hawk by diving at it and bombing it with droppings.
Bohemian waxwing: It lives on berries in winter and goes wherever they are. Some years great flocks turn up far to the south.
Redpoll: It stores seeds in a pouch in its throat and eats them later out of the wind. In the coldest nights it can tunnel into the snow.
European goldfinch: Its bill fits exactly between the spines of a teasel. A flock is called a charm.
Brambling: Where the beeches bear well, millions can come together in one wood to sleep.
White-winged snowfinch: It stays above the trees all winter, and picks the seeds and insects that the wind has blown onto the snow.
Lapland longspur: It sings as it glides down, for there is no tree to sing from. Its hind claw is very long, hence the name.
Horned lark: It has two tiny black horns of feather. It likes bare ground, and walks where other small birds hop.
Superb starling: In the sun its back shines like metal, though there is no blue in it: the light does that. Whole groups feed one nest.
White-cheeked starling: It lives among people, in parks and rice fields. In the evening thousands gather noisily in the trees of a town.
Jungle myna: It has a small tuft of feathers over its bill. It rides on cattle and picks off what bites them.
Western house martin: It builds its nest from about a thousand beakfuls of mud. Once it did so on cliffs, now mostly under eaves.
Asian house martin: It builds its cups of mud under bridges and overhanging rock, often in the mountains, many side by side.
Eurasian crag martin: It flies along a warm rock face again and again, for the insects that rise there.
American cliff swallow: Hundreds of nests, shaped like small jugs, may hang side by side. A bird knows its own chick by its voice.
Violet-green swallow: It nests in holes in cliffs and old trees. From above it is green, and violet at the root of its tail.
Pacific swallow: It stays all year, where other swallows only pass. It nests under ledges and bridges close to the sea.
Caribbean martin: It nests in the islands, and then it vanishes: where it spends the winter is still hardly known.
Little swift: It glues its nest from feathers and spit under a roof or a rock, many together in one clump.
White-throated swift: Whole flocks pour into one crack in a cliff at dusk. Pairs fall through the air together, turning.
White-fronted bee-eater: It nests in holes in river banks, in clans. Young birds often help their parents to raise the next brood.
Asian green bee-eater: It catches a bee in flight, then beats it against a branch until the sting is gone.
Common wood pigeon: It feeds its young on a milk made in its throat. When it flies up its wings clap.
Oriental turtle dove: Its slow, hoarse call is one of the sounds of a Japanese morning. It carries seeds home in its crop.
Ring-necked dove: Its call goes on all day over the dry bush. It must drink daily, so at noon many come to one pool.
Spotted dove: It bows to its mate and spreads its tail. Its neck is black and set with white spots like pearls.
Mourning dove: It drinks without lifting its head, as pigeons can. The sad call that gave it its name is a cock looking for a mate.
White-crowned pigeon: It nests on mangrove islands, safe from most hunters, and flies over the sea each day to find fruit.
Pacific imperial pigeon: It flies from island to island for fruit, and carries the seeds of the trees along with it.
Coconut lorikeet: The tip of its tongue is a brush, with which it sweeps up pollen and nectar.
Western jackdaw: Pairs stay together for life and fly side by side, even in the thick of a flock. Its eyes are pale as pearls.
Hooded crow: It drops mussels on stones to break them. Where its land meets the carrion crow's the two pair, but only in a narrow strip.
Carrion crow: In some Japanese towns it lays nuts on the road and lets the cars crack them.
American crow: It can remember a face for years, and teach the others whom to scold.
Azure-winged magpie: Its nearest kin live in Spain and Portugal, at the other end of the continent, with nothing in between.
Black-headed gull: Its head is brown, not black, and in winter it is white with one dark spot.
Common gull: It nests by lakes and on moors as much as by the sea. It stamps on wet grass to bring up the worms.
Laughing gull: Its call is a long, high laugh. It sometimes lands on a pelican's head to steal the fish from its bill.
Yellow-footed gull: It nests only in the Gulf of California, on the beaches just above the tide.
Black-legged kittiwake: It says its own name, over and over. It nests on ledges so narrow that the chicks know not to move.
Northern fulmar: It can live for more than forty years. It keeps others off by spitting a foul oil.
Little auk: It is hardly larger than a starling. Millions nest under the stones of Arctic slopes, and make them green.
Thick-billed murre: It can dive deeper than a hundred metres. The chick jumps from its cliff before it can fly.
Common murre: Its egg is pointed at one end. It stands packed with its neighbours on a bare ledge, and builds no nest.
Common tern: The male brings a fish to the one he hopes to win. If she takes it, they may stay together for years.
Black tern: It nests on floating reeds and dips insects from the water. It spends the winter at sea off warm coasts.
Whiskered tern: It builds its nest on floating plants, and dips down for insects and small fish without diving in.
Greater crested tern: The chicks of a whole colony gather in one crowd, and each parent finds its own by its voice.
Black-naped tern: It nests on bare coral sand just above the tide, and fishes in the lagoon close by.
Sandwich tern: It is named for the town of Sandwich in England. It often nests among gulls, which chase away others.
Elegant tern: Nearly all of them in the world nest on one small island in the Gulf of California.
Streaked shearwater: It climbs trees with its bill and claws to have a height to take off from.
Sooty shearwater: It flies a loop round the whole Pacific each year, from New Zealand to the far north and back.
Common kestrel: It hangs in one place in the wind with its head quite still, and looks for voles.
American kestrel: It is the smallest falcon of North America. It hides what it cannot eat in the grass, for later.
European rabbit: It thumps the ground with a hind foot to warn the others. All the rabbits people keep come from it.
Desert cottontail: It climbs into low bushes, and even swims, when it has to. It gets most of its water from plants.
Brush rabbit: It hardly ever goes far from its thicket, and runs back along paths of its own.
Kirk's dik-dik: A pair stays together for life. Its long nose cools its blood, so that it hardly needs to drink.
Black-tailed prairie dog: Its towns once ran on for many kilometres. It has different barks for a hawk, a coyote and a person.
Leatherleaf: It keeps its leathery leaves all winter under the snow. It can form floating mats at the edge of a bog.
Hazel: Its catkins open in the middle of winter. People have gathered its nuts since the Ice Age ended.
Noni: Its fruit smells of old cheese. Travellers across the Pacific took it with them, for its yellow dye among other things.
Beach cordia: Its wood is easy to carve, and bowls were made of it all over the Pacific. The seeds travel by sea.
Small-leaved mangrove: It grows on bare coral rock in the spray of the waves. The wood is so hard that anchors were made of it.
Arabian lilac: Its leaves are pale and velvety underneath. Dried, they were burned to keep mosquitoes away.
Silver bush: Fine hairs make it silver and keep it from drying out. Its seeds float across whole oceans.
Buttonwood: It stands behind the mangroves, just out of the tide. The wind bends it into strange shapes.
West Indian mahogany: This was the first mahogany, from which the ships and tables were made. Few very large ones are left.
Bay cedar: It is no cedar. It stands first in line on the beach, and holds the sand.
Sea lavender: Silver hairs shield its leaves from salt and sun. It grows on the first dune, where little else can.
Button sage: Its leaves smell of sage. Butterflies come to its flowers all year, and birds to its fruit.
White bursage: Its roots stop growing when they touch those of a neighbour. Many desert plants start their lives in its shade.
Soaptree yucca: Its roots were used as soap. Only one small moth pollinates it, and the moth's young eat some of its seeds.
Datilillo: Its name means little date palm, for its sweet fruits. It grows in Baja California alone.
Cannonball mangrove: Its fruit is as large as a head. When it bursts, the seeds fit together like a puzzle that is hard to put back.
River mangrove: It sweats out the salt through its leaves. Bees make much honey from its white flowers.
Beach glorybower: Its white flowers have long red threads and smell sweet in the evening.
Seacliff buckwheat: A rare small blue butterfly, El Segundo blue, lives on this one plant all its life.
Lemonade berry: Its sticky berries, stirred in water, make a sour drink.
Heath spotted orchid: Its seeds are fine as dust and carry no food. They can only grow with the help of a fungus.
Meadowsweet: It smells of almonds and honey, and was strewn on floors. Aspirin has part of its name from it.
Purple loosestrife: Its flowers come in three forms, each with its threads at other heights, so that a bee takes pollen from one to another.
Yarrow: It is named for Achilles, who is said to have treated his soldiers' wounds with it.
Martagon lily: Its petals curl back like a turban. It smells strongest at night, when the hawk moths come.
Alpine clover: Its root tastes sweet, of liquorice. It is among the best fodder of the high pastures.
Monkshood: Each flower is a hood that only a bumblebee can open. It is one of the most poisonous plants of Europe.
Tropical spiderwort: It opens its blue flowers for one morning. It also has flowers under the ground, that never open.
Blue pentanisia: After the rains it colours whole patches of the plains blue. Butterflies come to it in great numbers.
Wild sunflower of Africa: Chimpanzees swallow its rough leaves whole, which seems to rid them of worms.
Gutenbergia: It covers large parts of the Ngorongoro Crater with purple. Grazing animals leave it alone.
Star grass: It creeps over the ground on long runners. The more it is grazed, the thicker it grows.
Philippine ground orchid: It is among the first plants to settle on fresh lava and bare slopes.
Beach spurge: It lies close to the sand, out of the wind. A white milk runs from it where it breaks.
Polynesian arrowroot: Its flowers carry long threads like whiskers. The root, washed many times, gave flour for whole islands.
Sea oxeye daisy: It grows with its feet almost in salt water, on coral rock where there is hardly any soil.
Wild plantain: Its red cups hold rainwater, with small creatures living in it. Hummingbirds drink from the flowers inside.
Blue porterweed: Only a few flowers open at a time, each for a day. A kind of beer was brewed from it.
Creeping oxeye: It roots wherever it touches the ground, and can cover a bank in one season.
Summer poppy: It is no poppy. After the rains of summer it turns whole valleys orange within weeks.
Sacred datura: Its white trumpets open at dusk, for the hawk moths, and wilt in the morning. All of it is poisonous.
Chinchweed: It comes up after a summer storm and is in flower within weeks. The whole plant smells of lemon.
Desert zinnia: It lives for many years in dry, stony ground, and keeps its papery flowers for weeks.
Desert senna: Bees shake its flowers with a hum to make the pollen fall out.
Mountain sorrel: Its leaves are sour and full of vitamin C, and people of the Arctic have long eaten them.
Tufted saxifrage: It grows farther north than almost any other flower.
Marsh saxifrage: It has become very rare in Europe, for it needs moss and cold, clean water. In the Arctic it is still common.
Alpine mouse-ear: Its leaves are covered in long white hairs that hold a little warm air.
Narrow-leaved arnica: It turns with the sun, so that insects can warm themselves in it.
Golden-rayed lily: Its flowers can be as wide as a dinner plate, and are among the largest of all lilies. It smells sweetest at night.
Black-eyed Susan: Bees see a dark ring on its petals that we do not: it shows only in ultraviolet.
Purple prairie clover: Its roots go down two metres. It feeds the soil about it.
Common milkweed: The caterpillars of the monarch butterfly eat hardly anything else, and become poisonous by it.
Wood lily: It holds its flowers up to the sky, where most lilies hang. It may wait years between two flowerings.
Switchgrass: Its roots go deeper than a person is tall. Small birds shelter in it all winter.
Little bluestem: It is blue-green in spring and copper red in autumn, and stays so under the snow.
Common derris: It climbs through the mangroves. Its roots were crushed to stun fish.
Douglas iris: Strong, fine cords were twisted from the edges of its leaves, for snares.
Tidy tips: Each yellow petal ends in a neat white tip. In a good spring they cover whole hillsides.
Coast paintbrush: The red is not the flower but the leaves round it. Its roots tap into those of its neighbours.
Blue dicks: Its small bulbs were roasted and eaten, and digging them made room for more.
Blue-eyed grass: It is no grass but a small iris. Its flowers close when the sun goes.
Checkerbloom: It opens in the morning and closes at night. Several small butterflies raise their young on it.
`;
