// THE CAPE, the south-western tip of Africa: a region of its own (REGION), in two parts (PARTS). On the one side of
// its bays stand mountains of old sandstone, a table and tilted ranges (paint/capefolds.js), and on their foot grows
// the fynbos, a heath with hardly a tree in it: proteas, pincushions and yellowbushes that hold their flowers up at
// the end of stiff shoots (plants/fynbosbush.js), silver trees, pink and red heaths, and everywhere restios, green
// rods that glow bronze in low sun (herbs.js). Penguins and seals lie on beaches of white sand. On the other side is
// the West Coast, low and sandy, that the winter rain turns for some weeks into sheets of white and orange daisies.
// The rain falls in winter; the summer is dry and gold, and the south-easter bends everything. nature.js takes its
// kinds up into the catalogue. Where each kind was looked up: docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, cushion, flower, grass, quad, wader, swimmer, flock, soarer, crawler
} from './kinds.js';

const GREY = rgb(0.36, 0.34, 0.32),
  WHITE = rgb(0.94, 0.94, 0.93),
  BLACK = rgb(0.04, 0.04, 0.045);
/* perch: a sugarbird or a sunbird may sit on it (ashore.js) */
export const FLORA = {
  silvertree: tree('Silver tree', 'Leucadendron argenteum', 'palm', 4.5, 8.5, 0.46, evergreen([rgb(0.3, 0.37, 0.32),
      rgb(0.35, 0.41, 0.35)]),
    GREY, {solo: 0.9}),
  milkwood: tree('White milkwood', 'Sideroxylon inerme', 'round', 3.5, 7, 0.95, evergreen([rgb(0.06, 0.13, 0.045), rgb(0.08, 0.15, 0.05)]),
    rgb(0.2, 0.17, 0.15), {e: [0.8, 9], blown: 0.5}),
  capeolive: tree('Wild olive', 'Olea europaea', 'round', 4, 7.5, 0.75, evergreen([rgb(0.15, 0.2, 0.12), rgb(0.18, 0.23, 0.14)]),
    rgb(0.24, 0.21, 0.18), {silver: 1, blown: 0.4}),
  kingprotea: shrub('King protea', 'Protea cynaroides', 0.7, 1.5, 1.05, evergreen([rgb(0.15, 0.24, 0.08), rgb(0.19, 0.26, 0.1)]), {
    bloom: {all: [rgb(0.9, 0.42, 0.5), rgb(0.93, 0.56, 0.6), rgb(0.86, 0.32, 0.4)]}, solo: 3.4, perch: 1
  }),
  sugarbush: shrub('Common sugarbush', 'Protea repens', 1.4, 3.2, 0.85, evergreen([rgb(0.16, 0.23, 0.12), rgb(0.19, 0.26, 0.13)]), {
    bloom: {autumn: [rgb(0.93, 0.86, 0.66), rgb(0.9, 0.5, 0.52)], winter: [rgb(0.93, 0.86, 0.66), rgb(0.88, 0.42,
        0.46)], spring: rgb(0.92, 0.84, 0.62)},
    solo: 1.6, perch: 1
  }),
  botriverprotea: shrub('Bot River protea', 'Protea compacta', 1.4, 2.8, 0.6, evergreen([rgb(0.17, 0.25, 0.11), rgb(0.2, 0.27, 0.12)]), {
    bloom: {autumn: rgb(0.92, 0.36, 0.5), winter: rgb(0.93, 0.38, 0.52), spring: rgb(0.93, 0.42, 0.55)}, solo: 1.4, perch: 1
  }),
  pincushion: shrub('Pincushion', 'Leucospermum cordifolium', 0.9, 1.7, 1.35, evergreen([rgb(0.16, 0.25, 0.09), rgb(0.19, 0.27, 0.1)]), {
    bloom: {spring: [rgb(0.95, 0.36, 0.05), rgb(0.93, 0.26, 0.05), rgb(0.96, 0.48, 0.08)], summer: rgb(0.86, 0.32,
        0.07)}, solo: 2.4, perch: 1
  }),
  kreupelhout: shrub('Tree pincushion', 'Leucospermum conocarpodendron', 2, 4, 1.15, evergreen([rgb(0.24, 0.3, 0.2),
      rgb(0.27, 0.33, 0.22)]), {
    trunk: rgb(0.17, 0.14, 0.12), bloom: {spring: rgb(0.96, 0.76, 0.1), summer: rgb(0.93, 0.7, 0.1)}, solo: 1.2, perch: 1
  }),
  yellowbush: shrub('Golden conebush', 'Leucadendron laureolum', 1, 1.9, 0.95, {
    spring: rgb(0.27, 0.33, 0.1), summer: rgb(0.21, 0.29, 0.09), autumn: rgb(0.24, 0.31, 0.09), winter: rgb(0.3, 0.36, 0.1)
  }, {bloom: {winter: rgb(0.93, 0.84, 0.16), spring: rgb(0.86, 0.8, 0.22), autumn: rgb(0.7, 0.66, 0.2)}, solo: 1.6}),
  tolbos: shrub('Common sunshine conebush', 'Leucadendron salignum', 0.5, 1.1, 1.05, evergreen([rgb(0.24, 0.26, 0.1),
      rgb(0.27, 0.23, 0.11)]), {
    bloom: {
      winter: [rgb(0.78, 0.22, 0.09), rgb(0.88, 0.74, 0.2)], spring: [rgb(0.72, 0.24, 0.1), rgb(0.86, 0.76, 0.22)],
          autumn: rgb(0.68, 0.28, 0.1),
      summer: rgb(0.5, 0.26, 0.12)
    }, solo: 2
  }),
  pagodabush: shrub('Common pagoda', 'Mimetes cucullatus', 0.7, 1.4, 0.9, evergreen([rgb(0.17, 0.25, 0.09), rgb(0.21, 0.27, 0.11)]), {
    bloom: {spring: rgb(0.78, 0.1, 0.07), summer: rgb(0.7, 0.14, 0.09), autumn: rgb(0.66, 0.13, 0.08),
      winter: rgb(0.76, 0.1, 0.07)}, solo: 1.5
  }),
  hangertjie: shrub('Hangertjie heath', 'Erica plukenetii', 0.6, 1.5, 0.75, evergreen([rgb(0.13, 0.19, 0.07), rgb(0.16, 0.21, 0.08)]), {
    bloom: {all: [rgb(0.86, 0.22, 0.42), rgb(0.8, 0.12, 0.2), rgb(0.93, 0.62, 0.7)]}, solo: 1.4
  }),
  capethatch: shrub('Thatching reed', 'Thamnochortus insignis', 1.2, 2.1, 0.85, {
    spring: rgb(0.27, 0.31, 0.12), summer: rgb(0.38, 0.33, 0.14), autumn: rgb(0.36, 0.31, 0.13), winter: rgb(0.24, 0.29, 0.11)
  }, {bloom: {all: [rgb(0.5, 0.27, 0.11), rgb(0.58, 0.34, 0.15)]}, solo: 2.2}),
  /* of the West Coast and the dunes */
  bietou: shrub('Bietou', 'Osteospermum moniliferum', 0.8, 1.9, 1.2, evergreen([rgb(0.16, 0.28, 0.08), rgb(0.19, 0.3, 0.1)]), {
    bloom: {autumn: rgb(0.96, 0.8, 0.08), winter: rgb(0.95, 0.78, 0.08), spring: rgb(0.95, 0.8, 0.1)}
  }),
  kapokbos: shrub('Wild rosemary', 'Eriocephalus africanus', 0.4, 0.9, 1.15, evergreen([rgb(0.37, 0.42, 0.35), rgb(0.42, 0.46, 0.37)]), {
    bloom: {winter: rgb(0.93, 0.92, 0.93), autumn: rgb(0.9, 0.88, 0.88), spring: rgb(0.9, 0.87, 0.82)}, solo: 2.2
  }),
  blombos: shrub('Blombos', 'Metalasia muricata', 0.8, 1.8, 0.95, evergreen([rgb(0.3, 0.35, 0.24), rgb(0.35, 0.38, 0.26)]), {
    bloom: {winter: rgb(0.93, 0.91, 0.87), autumn: rgb(0.88, 0.8, 0.78), spring: rgb(0.9, 0.86, 0.78)}, solo: 1.6
  }),
  melkbos: shrub('Yellow milk bush', 'Euphorbia mauritanica', 0.6, 1.3, 1.25, evergreen([rgb(0.27, 0.35, 0.13), rgb(0.31, 0.38, 0.16)]), {
    bloom: {winter: rgb(0.82, 0.78, 0.14), spring: rgb(0.84, 0.76, 0.14)}, solo: 1.8
  })
};
export const LOW = {
  /* restios: they stand where grass would elsewhere */
  aristerestio: grass('Mountain spike-reed', 'Hypodiscus aristatus', 0.4, 0.75, {
    col: {spring: rgb(0.27, 0.31, 0.12), summer: rgb(0.42, 0.34, 0.15), autumn: rgb(0.38, 0.3, 0.14),
      winter: rgb(0.23, 0.28, 0.11)}, close: 1
  }),
  goldenrestio: grass('Golden restio', 'Elegia filacea', 0.3, 0.6, {
    col: {spring: rgb(0.4, 0.36, 0.14), summer: rgb(0.52, 0.38, 0.15), autumn: rgb(0.5, 0.35, 0.14),
      winter: rgb(0.34, 0.32, 0.12)}
  }),
  dunegrass: grass('Dune ehrharta', 'Ehrharta villosa', 0.4, 0.9, {
    col: {spring: rgb(0.42, 0.45, 0.2), summer: rgb(0.62, 0.52, 0.28), autumn: rgb(0.58, 0.48, 0.26),
      winter: rgb(0.36, 0.42, 0.18)}, sparse: 0.6
  }),
  pinkheath: cushion('Pink heath', 'Erica hirtiflora', 0.25, 0.5, rgb(0.82, 0.38, 0.6), null, 'field', {tint: 0.13, rare: 0.03}),
  fireheath: cushion('Fire heath', 'Erica cerinthoides', 0.25, 0.5, rgb(0.85, 0.09, 0.04), null, 'meadow', {tint: 0.1}),
  rainday: flower('Rain daisy', 'Dimorphotheca pluvialis', 0.15, 0.32, rgb(0.96, 0.95, 0.94), ['spring'], 'field',
    {tint: 0.9, rare: -0.12, touches: 1}),
  namaquadaisy: flower('Namaqualand daisy', 'Dimorphotheca sinuata', 0.15, 0.32, rgb(0.97, 0.46, 0.04), ['spring'], 'field',
    {tint: 1, rare: -0.12, touches: 1}),
  magriet: flower('Marigold ursinia', 'Ursinia anthemoides', 0.15, 0.35, rgb(0.98, 0.68, 0.05), ['spring'], 'field',
      {tint: 0.8, rare: -0.08, touches: 1}),
  sporrie: flower('Blue flax', 'Heliophila coronopifolia', 0.25, 0.5, rgb(0.22, 0.38, 0.92), ['spring'], 'meadow'),
  goosedaisy: flower('Goose daisy', 'Cotula turbinata', 0.08, 0.2, rgb(0.95, 0.93, 0.8), ['spring', 'winter'], 'meadow'),
  arumlily: flower('Arum lily', 'Zantedeschia aethiopica', 0.5, 0.95, rgb(0.97, 0.96, 0.92), ['winter', 'spring'], 'shore'),
  watsonia: flower('Pink watsonia', 'Watsonia borbonica', 0.8, 1.5, rgb(0.88, 0.4, 0.62), ['spring', 'summer'], 'meadow', {spike: 1}),
  sparaxis: flower('Harlequin flower', 'Sparaxis bulbifera', 0.2, 0.4, rgb(0.95, 0.93, 0.86), ['spring'], 'shore'),
  wildcineraria: flower('Wild cineraria', 'Senecio elegans', 0.2, 0.5, rgb(0.74, 0.22, 0.64), ['spring', 'summer'], 'shore'),
  bloukwas: flower('Blue sceptre', 'Aristea capitata', 0.6, 1.2, rgb(0.18, 0.24, 0.78), ['spring'], 'meadow', {spike: 1}),
  capeagapanthus: flower('Cape agapanthus', 'Agapanthus africanus', 0.3, 0.6, rgb(0.26, 0.32, 0.86), ['summer'], 'meadow'),
  paintedlady: flower('Painted lady', 'Gladiolus carneus', 0.3, 0.6, rgb(0.93, 0.66, 0.74), ['spring', 'summer'], 'meadow'),
  aprilfool: flower('April fool', 'Haemanthus coccineus', 0.12, 0.24, rgb(0.86, 0.09, 0.05), ['autumn'], 'meadow'),
  sorrel: cushion('Bermuda buttercup', 'Oxalis pes-caprae', 0.1, 0.22, rgb(0.96, 0.88, 0.08), ['winter', 'spring'], 'field', {tint: 0.24}),
  sourfig: cushion('Sour fig', 'Carpobrotus acinaciformis', 0.08, 0.18, rgb(0.88, 0.16, 0.56), ['spring', 'summer',
      'autumn', 'winter'], 'shore',
    {tint: 0.1}),
  dewflower: cushion('Pale dewplant', 'Drosanthemum floribundum', 0.08, 0.18, rgb(0.86, 0.45, 0.76), ['spring'], 'meadow', {tint: 0.14})
};
/* laid, folk, on: a bird on a flower, a seal on the stones, a tortoise on the heath (ashore.js, islanders.js, sugarbirds.js). tail, beak:
   how long, in shares of the body; ribbons: how many feathers of the tail are seen; gloss: how much its feathers shine */
const ON_FLOWERS = {
  laid: 'ashore', folk: 'sugarbird', on: 'flowers', lands: ['coast', 'bay', 'hills', 'plain', 'wetland', 'lakes'], feet: BLACK, bill: BLACK
};
export const FAUNA = {
  capesugarbird: crawler('Cape sugarbird', 'Promerops cafer', 0.17, [2, 4], rgb(0.3, 0.22, 0.15), {
    ...ON_FLOWERS, groups: [2, 3], col2: rgb(0.46, 0.35, 0.24), head: rgb(0.44, 0.25, 0.13), under: rgb(0.76, 0.66,
        0.54), band: rgb(0.56, 0.3, 0.16),
    vent: rgb(0.95, 0.8, 0.08), cheek: rgb(0.92, 0.88, 0.8), streak: rgb(0.24, 0.16, 0.1), wing: rgb(0.2, 0.15,
        0.11), tailc: rgb(0.15, 0.115, 0.09),
    tail: 1.75, ribbons: 5, beak: 0.42
  }),
  malachitesunbird: crawler('Malachite sunbird', 'Nectarinia famosa', 0.12, [1, 3], rgb(0.03, 0.36, 0.2), {
    ...ON_FLOWERS, groups: [1, 2], col2: rgb(0.08, 0.56, 0.3), under: rgb(0.05, 0.42, 0.26), wing: rgb(0.05, 0.05,
        0.06), tailc: rgb(0.03, 0.12, 0.08),
    tail: 1.15, ribbons: 2, ribbon: 0.07, beak: 0.5, gloss: 0.5
  }),
  orangesunbird: crawler('Orange-breasted sunbird', 'Anthobaphes violacea', 0.1, [1, 3], rgb(0.2, 0.24, 0.1), {
    ...ON_FLOWERS, groups: [1, 2], col2: rgb(0.27, 0.32, 0.12), head: rgb(0.04, 0.3, 0.2), under: rgb(0.95, 0.5,
        0.06), band: rgb(0.34, 0.12, 0.55),
    wing: rgb(0.12, 0.12, 0.08), tailc: rgb(0.1, 0.1, 0.06), tail: 0.85, ribbons: 2, ribbon: 0.07, beak: 0.44, gloss: 0.3
  }),
  /* one broad band and a white cheek as broad: the two marks that tell it from its cousins (penguins.js) */
  africanpenguin: crawler('African penguin', 'Spheniscus demersus', 0.62, [3, 8], rgb(0.055, 0.055, 0.065), {
    laid: 'ashore', folk: 'penguin', on: 'sand', lands: ['coast', 'bay'], groups: [2, 3], tall: 0.95, col2: rgb(0.93,
        0.92, 0.89), band: 1.35, cheek: 2,
    bill: BLACK, bare: rgb(0.88, 0.5, 0.5), feet: BLACK
  }),
  capefurseal: crawler('Cape fur seal', 'Arctocephalus pusillus', 1.8, [4, 9], rgb(0.17, 0.115, 0.075), {
    laid: 'ashore', on: 'rocks', lands: ['coast', 'bay'], groups: [1, 1], often: 0.6, col2: rgb(0.3, 0.215, 0.14),
        blotch: rgb(0.11, 0.075, 0.05),
    stout: 0.92, tall: 0.24
  }),
  angulatetortoise: crawler('Angulate tortoise', 'Chersina angulata', 0.25, [1, 2], rgb(0.2, 0.15, 0.07), {
    laid: 'ashore', folk: 'tortoise', on: 'dry', groups: [1, 2], lands: ['coast', 'bay', 'plain', 'hills'], col2: rgb(0.62, 0.47, 0.22),
    legc: rgb(0.34, 0.27, 0.17)
  }),
  capezebra: quad('Cape mountain zebra', 'Equus zebra zebra', 1.22, [3, 7], 'meadow', rgb(0.86, 0.83, 0.77), rgb(0.055, 0.045, 0.04), {
    len: 1.06, deep: 0.5, neck: 0.48, na: 0.7, head: 0.42, ear: 1.35, mane: rgb(0.08, 0.08, 0.08), tail: 1, mark: 'stripe', groups: [1, 1]
  }),
  bluecrane: wader('Blue crane', 'Grus paradisea', 1.1, [2, 8], rgb(0.53, 0.58, 0.66), {
    col2: rgb(0.6, 0.65, 0.72), legc: rgb(0.1, 0.1, 0.1), bustle: 1, hab: 'meadow', groups: [1, 2], two: 'neck',
        crown: rgb(0.93, 0.93, 0.93),
    bill: rgb(0.74, 0.6, 0.5), prim: rgb(0.12, 0.13, 0.16)
  }),
  /* the ostrich of the south, its neck grey. Knee-deep in heath, its head down, it was a dark ball on the land: here it stands and walks
     with its neck up (nograze) */
  capeostrich: wader('South African ostrich', 'Struthio camelus australis', 2.0, [2, 6], rgb(0.06, 0.05, 0.05), {
    col2: rgb(0.9, 0.9, 0.88), legc: rgb(0.7, 0.55, 0.5), hab: 'meadow', two: 'wing tail', face: rgb(0.27, 0.28, 0.33),
    bill: rgb(0.7, 0.6, 0.5), fem: rgb(0.32, 0.25, 0.18), fem2: rgb(0.56, 0.5, 0.43), nograze: 1
  }),
  africanoystercatcher: wader('African oystercatcher', 'Haematopus moquini', 0.44, [2, 6], rgb(0.035, 0.035, 0.04), {
    legc: rgb(0.86, 0.3, 0.34), hab: 'shallows', needs: 'sea', groups: [1, 2], bill: rgb(0.95, 0.27, 0.07)
  }),
  capecormorant: flock('Cape cormorant', 'Phalacrocorax capensis', 1.05, [14, 34], rgb(0.045, 0.05, 0.055), {
    vee: 1, alt: [2, 9], needs: 'sea', groups: [1, 2], face: rgb(0.9, 0.55, 0.1)
  }),
  capegannet: flock('Cape gannet', 'Morus capensis', 1.75, [4, 12], WHITE, {
    tip: BLACK, flight: BLACK, tailc: BLACK, head: rgb(0.9, 0.72, 0.4), bill: rgb(0.62, 0.68, 0.74), glide: 0.6, alt: [9, 24], needs: 'sea'
  }),
  hartlaubsgull: flock("Hartlaub's gull", 'Chroicocephalus hartlaubii', 0.9, [6, 16], rgb(0.66, 0.68, 0.72), {
    under: WHITE, head: WHITE, tailc: WHITE, tip: BLACK, flight: rgb(0.82, 0.83, 0.85), bill: rgb(0.36, 0.06, 0.05),
        glide: 0.45, alt: [4, 16],
    needs: 'water'
  }),
  swifttern: flock('Greater crested tern', 'Thalasseus bergii', 1.15, [5, 14], rgb(0.52, 0.54, 0.58), {
    under: WHITE, head: rgb(0.08, 0.08, 0.09), tailc: rgb(0.6, 0.62, 0.65), bill: rgb(0.93, 0.8, 0.16), glide: 0.3,
        alt: [5, 16], needs: 'sea'
  }),
  capeweaver: flock('Cape weaver', 'Ploceus capensis', 0.27, [8, 20], rgb(0.6, 0.56, 0.12), {
    under: rgb(0.93, 0.78, 0.1), head: rgb(0.9, 0.62, 0.08), flight: rgb(0.24, 0.23, 0.12), tailc: rgb(0.4, 0.38,
        0.14), glide: 0.1, swirl: 1, alt: [2, 7]
  }),
  redbishop: flock('Southern red bishop', 'Euplectes orix', 0.21, [8, 20], rgb(0.88, 0.2, 0.05), {
    under: rgb(0.05, 0.04, 0.04), head: rgb(0.06, 0.04, 0.04), flight: rgb(0.32, 0.22, 0.14), tailc: rgb(0.7, 0.24,
        0.08), glide: 0.1, swirl: 1,
    alt: [2, 6], when: ['spring', 'summer']
  }),
  stripedswallow: flock('Greater striped swallow', 'Cecropis cucullata', 0.33, [5, 14], rgb(0.05, 0.07, 0.17), {
    under: rgb(0.86, 0.8, 0.7), head: rgb(0.56, 0.25, 0.1), flightu: rgb(0.25, 0.24, 0.27), tailc: rgb(0.06, 0.07,
        0.15), glide: 0.5, swirl: 1,
    alt: [3, 13], when: ['spring', 'summer']
  }),
  verreauxseagle: soarer("Verreaux's eagle", 'Aquila verreauxii', 2.1, rgb(0.03, 0.03, 0.034), {
    flight: rgb(0.1, 0.1, 0.11), flightu: rgb(0.42, 0.42, 0.43), bill: rgb(0.86, 0.7, 0.2), n: [1, 2]
  }),
  jackalbuzzard: soarer('Jackal buzzard', 'Buteo rufofuscus', 1.35, rgb(0.07, 0.07, 0.08), {
    under: rgb(0.46, 0.2, 0.09), head: rgb(0.06, 0.06, 0.07), flight: rgb(0.2, 0.2, 0.21), flightu: rgb(0.88, 0.87,
        0.85), tailc: rgb(0.56, 0.26, 0.12), n: [1, 2]
  }),
  blackharrier: soarer('Black harrier', 'Circus maurus', 1.1, rgb(0.05, 0.045, 0.045), {
    flight: rgb(0.42, 0.43, 0.45), flightu: rgb(0.9, 0.9, 0.89), tailc: rgb(0.62, 0.62, 0.63), n: [1, 1]
  }),
  southernrightwhale: {
    name: 'Southern right whale', latin: 'Eubalaena australis', form: 'whale', hab: 'sea', n: [1, 3], size: 14,
        col: rgb(0.045, 0.046, 0.052),
    col2: rgb(0.055, 0.056, 0.062), callus: rgb(0.74, 0.72, 0.64), when: ['winter', 'spring']
  }
};
/* what the heath is without: the West Coast has the bushes of the sand (own), and no mountain kinds */
const OF_THE_MOUNTAIN = [
  'silvertree', 'kingprotea', 'sugarbush', 'botriverprotea', 'pincushion', 'kreupelhout', 'yellowbush', 'tolbos',
      'pagodabush', 'hangertjie', 'aristerestio',
  'pinkheath', 'fireheath', 'watsonia', 'bloukwas', 'capeagapanthus', 'paintedlady', 'capesugarbird', 'orangesunbird', 'verreauxseagle'
];
/* heath: how thick its shrubs stand, all over the land and not in thickets alone (world.js), with the lumps of heathland.js
   between them, in the tones of ground.heath; thin: the low plants stand so much thinner for it (flora.js); capefolds: the
   mountains on its horizon, and how large (paint/capefolds.js); near: see STAND; folk: who sits and lies on its shore and its flowers (ashore.js); perch:
   see above */
/* the stands the eye goes low by: proteas and pincushions in flower beside its way, wherever in the year it is */
const STAND = [
    {key: 'kingprotea', groups: [4, 5], n: [9, 14], wide: 6, room: 1.1, from: 9, to: 19, low: 1},
    {key: 'pincushion', groups: [4, 5], n: [8, 12], wide: 6, room: 1.3, from: 9, to: 19, low: 1},
    {key: 'sugarbush', groups: [2, 3], n: [5, 8], wide: 8, room: 1.9, from: 11, to: 22, low: 1}
  ],
  STANDS = {coast: STAND, bay: STAND, hills: STAND, plain: STAND, wetland: STAND};
export const REGION = {
  title: 'The Cape',
  where: 'the south-western tip of Africa',
  weight: 1.3,
  lean: 0.45, heath: 1.3, thin: 0.34, capefolds: 2, near: STANDS, folk: 1, air: 0.6,
  seasons: {spring: 3.4, summer: 1.8, autumn: 1.3, winter: 1.6},
  season: {
    spring: {name: 'flower time', ground: {grassA: rgb(0.22, 0.28, 0.12), grassB: rgb(0.32, 0.32, 0.16)}, looks: {golden: 1.8, azure: 1.8}},
    summer: {name: 'the dry south-easter', sky: {noon: 1.1, grey: 0.2, rain: 0.1, storm: 0.1}, looks: {golden: 2, azure: 1.8}},
    autumn: {name: 'autumn', looks: {golden: 2, ember: 1.2}},
    winter: {name: 'the green winter', ground: {grassA: rgb(0.18, 0.25, 0.1), grassB: rgb(0.27, 0.28, 0.13)},
        sky: {rain: 1.3, storm: 1.2, grey: 1}}
  },
  layouts: {coast: 2.8, bay: 2.4, hills: 2, plain: 0.9, wetland: 0.4},
  titles: {coast: 'Cape shore', bay: 'Cape bay', hills: 'Fynbos hills', plain: 'Fynbos flats', wetland: 'Vlei'},
  hill: [6, 14],
  looks: {golden: 1.7, rose: 1.2, silver: 0.7, azure: 1.8, ember: 0.9, jade: 0.4},
  sky: {noon: 0.8, grey: 0.5, mist: 0.4, rain: 0.6, storm: 0.6, night: 0.8},
  ground: {
    sand: rgb(0.86, 0.82, 0.74), rock: rgb(0.36, 0.33, 0.3), rock2: rgb(0.62, 0.56, 0.48),
    grassA: rgb(0.27, 0.27, 0.13), grassB: rgb(0.38, 0.32, 0.17), water: rgb(0.02, 0.15, 0.17), veil: 0.12,
    heath: [rgb(0.1, 0.13, 0.06), rgb(0.19, 0.23, 0.14), rgb(0.21, 0.24, 0.1), rgb(0.28, 0.19, 0.09), rgb(0.31, 0.27, 0.13)]
  },
  far: [3, 5],
  cover: 0.7,
  woodAt: 0.6,
  boulders: 60,
  banks: {sand: [0.3, 1.3], grass: [0.6, 1.4]},
  wind: 1.4,
  trees: ['silvertree', 'milkwood', 'capeolive'],
  treeN: [2, 3],
  always: ['silvertree'],
  shrubs: [
    'kingprotea', 'sugarbush', 'botriverprotea', 'pincushion', 'kreupelhout', 'yellowbush', 'tolbos', 'pagodabush',
        'hangertjie', 'capethatch', 'bietou',
    'kapokbos', 'blombos', 'melkbos'
  ],
  shrubN: [6, 7],
  alwaysShrubs: ['kingprotea', 'pincushion', 'sugarbush', 'yellowbush'],
  low: [
    'aristerestio', 'goldenrestio', 'dunegrass', 'pinkheath', 'fireheath', 'rainday', 'namaquadaisy', 'magriet',
        'sporrie', 'goosedaisy', 'arumlily',
    'watsonia', 'sparaxis', 'wildcineraria', 'bloukwas', 'capeagapanthus', 'paintedlady', 'aprilfool', 'sorrel', 'sourfig', 'dewflower'
  ],
  flowerN: [5, 6],
  alwaysLow: {
    spring: ['aristerestio', 'pinkheath'], summer: ['aristerestio', 'pinkheath'], autumn: ['aristerestio',
        'pinkheath'], winter: ['aristerestio', 'pinkheath']
  },
  fauna: [
    'capesugarbird', 'malachitesunbird', 'orangesunbird', 'capezebra', 'eland', 'capeostrich', 'bluecrane',
        'southernrightwhale', 'africanpenguin', 'capefurseal',
    'capecormorant', 'capegannet', 'verreauxseagle', 'jackalbuzzard', 'africanoystercatcher', 'flamingo', 'angulatetortoise'
  ],
  faunaN: [6, 8],
  smallLife: [
    'kelpgull', 'hartlaubsgull', 'swifttern', 'capeweaver', 'redbishop', 'stripedswallow', 'blackharrier',
        'egyptiangoose', 'sacredibis', 'smithlapwing'
  ],
  smallN: [4, 6]
};
export const PARTS = [
  {key: 'peninsula', where: 'the Cape Peninsula and the Kogelberg', weight: 2, not: ['flamingo', 'rainday',
      'namaquadaisy', 'magriet', 'melkbos', 'dunegrass',
      'dewflower']},
  {
    key: 'westcoast', where: 'the West Coast', layouts: ['coast', 'bay', 'plain', 'wetland'], not: OF_THE_MOUNTAIN,
    own: {
      hill: [4, 9], woodAt: 0.8, heath: 0.85, capefolds: 1.1, near: null, thin: 0.4, always: [], treeN: [1, 1], shrubN: [4, 5], alwaysShrubs: ['bietou', 'capethatch'],
      trees: ['milkwood', 'capeolive'], boulders: 40,
      alwaysLow: {
        spring: ['goldenrestio', 'rainday', 'namaquadaisy', 'magriet'], summer: ['goldenrestio', 'sourfig'],
            autumn: ['goldenrestio', 'aprilfool'],
        winter: ['goldenrestio', 'sorrel']
      }
    },
    titles: {coast: 'West Coast', bay: 'Lagoon of the West Coast', plain: 'The flower flats', wetland: 'Vlei of the West Coast'}
  }
];
export const LORE = `
Silver tree: Its leaves are covered in silk that lies flat in dry wind and stands up in damp air. In the wild it grows almost nowhere but on the slopes of Table Mountain.
White milkwood: It makes low dark woods in the dunes, bent by the wind. Under one at Mossel Bay sailors left their letters in an old shoe from about 1500 on.
Wild olive: It is the African kin of the olive of the Mediterranean, with small thin fruit. Birds eat them, and its wood is hard and heavy.
King protea: It is the national flower of South Africa. After a fire it comes up again from a thick stem under the ground.
Common sugarbush: Its cups are so full of nectar that settlers boiled a syrup from it. It gave the word for sugar to a whole family of birds and bushes.
Bot River protea: It grows on the coast between the Bot River and Bredasdorp, in acid sand. Its stems are long and straight, and it is grown for vases.
Pincushion: Each pin is a style that offers the pollen on its tip, and birds carry it off on their heads. One head keeps for weeks.
Tree pincushion: Its thick cork keeps a fire off, so that old trees outlive many. Its Afrikaans name, kreupelhout, means crippled wood, for its crooked limbs.
Golden conebush: In winter the leaves round its flowers turn yellow, and whole hills with them. Male and female flowers are on separate bushes.
Common sunshine conebush: It is one of the commonest of its family at the Cape. It sprouts again after a fire, and may be red or yellow.
Common pagoda: Its red is mostly leaf: each hood shelters the flowers of the storey below. Sugarbirds and sunbirds visit it all year.
Hangertjie heath: Its flowers hang like small tubes with a brush sticking out. Their length fits the bill of the sunbird that drinks from them.
Thatching reed: The roofs of the old white farms of the Cape are laid with it. A good one lasts for decades.
Bietou: Its black berries are sweet, and birds spread it wide. In Australia, where it was planted to hold dunes, it became a plague.
Wild rosemary: Its seeds are wrapped in white wool, and it looks as if it had snowed. Birds line their nests with it.
Blombos: It is one of the first to grow on bare dunes, and its flowers smell of honey. It holds the sand for others.
Yellow milk bush: It has hardly a leaf: its green stems do their work. The milk in them burns, and few animals eat it.
Mountain spike-reed: It is a restio, a family that takes the place of grass at the Cape. Ants bury its seed for the sake of a small white morsel on it.
Golden restio: It has no leaves but brown scales, and its stems are green instead. Plants are male or female, and look unlike each other.
Dune ehrharta: Its long roots run through loose sand and hold it. The softly haired spikes move in every breath of wind.
Pink heath: There are more than 600 kinds of heath at the Cape, and only a score in all of Europe. This one colours the damp slopes of Table Mountain.
Fire heath: It is often the first to flower on burnt ground, bright red on black. It sprouts from a woody stem that the fire did not reach.
Rain daisy: It shuts before rain and at night, and shows only its dark undersides. In August it whitens whole fields of the West Coast.
Namaqualand daisy: Its flowers turn with the sun all day, and so all of a field looks the same way. They need warmth to open at all.
Marigold ursinia: Its seeds are like tiny white flowers themselves, with five papery scales for a sail.
Blue flax: It is no flax but a relative of the cabbage. Few flowers of the spring fields are so blue.
Goose daisy: It has buttons and no rays. It comes up in thousands on trodden ground when the winter rain has fallen.
Arum lily: The white is no petal but a leaf rolled round a yellow spike. It grows in ditches there as nettles do elsewhere.
Pink watsonia: It flowers best in the year after a fire. Its stems may stand taller than a man.
Harlequin flower: It stands with its feet in winter water. Beetles sleep in its cups by night.
Wild cineraria: It grows on beaches just above the tide, with leaves that are fleshy against the salt.
Blue sceptre: Each of its flowers lasts one morning. By noon they have twisted shut, and the next ones open the day after.
Cape agapanthus: Its cousins are in gardens all over the world. This one grows in cracks of the sandstone and waits for a fire to flower.
Painted lady: Its red marks lead long-tongued flies to the nectar. They hover before it like small hummingbirds.
April fool: It flowers in autumn on bare ground, a red brush without a leaf. Two broad leaves come after it and lie flat on the soil.
Bermuda buttercup: It comes from the Cape and turns fields yellow all round the Mediterranean now. Children chew its sour stems.
Sour fig: Its fruit is made into jam, and the juice of its leaves is put on burns. It binds the sand of the foredunes.
Pale dewplant: Its leaves glitter with tiny cells full of water. The flowers open only in full sun, and then hide the leaves.
Cape sugarbird: It lives on the nectar of proteas, and grips them with sharp claws in the wind. His tail is longer than all the rest of him.
Malachite sunbird: In the breeding season he is green metal from head to tail. After it he turns a dull brown for some months.
Orange-breasted sunbird: It lives only in the fynbos, and follows the flowering of the heaths up and down the mountains. It nests in winter, when most are in flower.
African penguin: It brays like a donkey, and was long called the jackass penguin. The pink skin over its eye grows brighter as it sheds heat.
Cape fur seal: It is the largest of the fur seals, and breeds in colonies of tens of thousands. In the water it is fast enough to leap clear after fish.
Angulate tortoise: Males joust with a spur under the chin, and try to turn each other over. It drinks through its nose when rain lies in hollows.
Cape mountain zebra: Around 1950 fewer than a hundred were left. All that live today, some thousands, descend from three small herds.
South African ostrich: It runs at up to 70 kilometres an hour on two toes a foot. Around 1900 farmers of the Little Karoo grew rich on its plumes.
Blue crane: It is the national bird of South Africa. Its long dark plumes are not the tail but feathers of the wing.
African oystercatcher: It opens mussels with its red bill, and nests on open beaches at the height of summer. Since cars were kept off the sand it has come back.
Cape cormorant: It follows the cold current for anchovies, in lines low over the sea that seem to have no end. It breeds on small islands.
Cape gannet: It drops from thirty metres with its wings folded back like an arrow. It breeds on no more than six islands in the world.
Hartlaub's gull: It is a small gull of the cold current alone. It has learned to nest on flat roofs in Cape Town.
Greater crested tern: At the Cape it follows the anchovies, and its whole colony may settle on another island from one year to the next.
Cape weaver: He weaves a nest of green strips, hangs under it and sings. If she does not like it he begins another.
Southern red bishop: For the breeding season he turns scarlet and black, and buzzes over the reeds like a large bumblebee. In winter he is brown as a sparrow.
Greater striped swallow: It builds a bowl of mud with a tunnel for a door. It is away from the Cape in winter, further north in Africa.
Verreaux's eagle: It lives almost wholly on rock hyraxes. A pair hunts together: one draws the eye, and the other comes round the corner.
Jackal buzzard: It has its name from its call, a yelp like that of a jackal. It hangs in the wind over a slope without moving a wing.
Black harrier: It nests on the ground in the last pieces of low heath, and only about a thousand may be left. It floats over them, and drops on mice.
Southern right whale: Cows come into the bays from June on to calve, and lie so near the beach that one hears them breathe. The pale crusts on the head tell each from the other.
`;
export const PLACE = {
  name: 'The Cape', at: [-33.6, 19.4], good: [2300, 2308, 2310, 2318, 2323],
  story:
    'More than nine thousand kinds of plants grow at the Cape, and most of them nowhere else on Earth. Many wait for a fire before they sprout. | ' +
    'Table Mountain is of sand that rivers and a sea laid down more than 400 million years ago. In summer the south-easter lays a cloth of cloud on it.'
};
