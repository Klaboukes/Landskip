// NEW ZEALAND, the South Island: a region of its own (REGION), in two parts (PARTS, taken up by parts.js). In the west,
// under the wettest mountains of the south, tree ferns stand in ranks below tall podocarps and nikau palms, down to
// beaches of dark sand, and the rata burns red at Christmas. East of the Alps lies the high country: tawny tussock in
// the wind, lakes that are milk-blue from the flour of glaciers, rivers that part and meet again over a wide bed of
// grey gravel (braids, in world.js), and lupins gone wild along them. No mammal but bats and seals came here by itself,
// so it is a land of birds. nature.js takes its kinds up into the catalogue. Where each kind was looked up:
// docs/RANGES.md.
import {rgb, tree, shrub, evergreen, cushion, flower, grass, wader, swimmer, flock, soarer, crawler} from './kinds.js';

const BLACK = rgb(0.045, 0.045, 0.05),
  WHITE = rgb(0.94, 0.94, 0.93),
  FERN = [rgb(0.11, 0.25, 0.045), rgb(0.14, 0.29, 0.055), rgb(0.17, 0.3, 0.065)],
  WARM = ['spring', 'summer'];
/* tree ferns, the nikau, the cabbage tree and flax are painted in treeferns.js. under: the pale side of a frond, where
   the wind turns it */
export const FLORA = {
  mamaku: tree('Mamaku', 'Cyathea medullaris', 'palm', 8, 15, 0.42, evergreen(FERN), rgb(0.05, 0.042, 0.04),
    {cover: 1.3, stray: 3, e: [1.4, 60]}),
  silverfern: tree('Silver fern', 'Cyathea dealbata', 'palm', 4, 8, 0.46, evergreen(FERN), rgb(0.17, 0.12, 0.085), {
    under: rgb(0.6, 0.67, 0.6), cover: 1.2, stray: 3, e: [1.6, 60]
  }),
  wheki: tree('Whekī', 'Dicksonia squarrosa', 'palm', 3, 6.5, 0.44, evergreen(FERN), rgb(0.11, 0.07, 0.045),
    {cover: 1.3, stray: 4, e: [1, 60]}),
  nikau: tree('Nīkau palm', 'Rhopalostylis sapida', 'palm', 6, 11, 0.3,
    evergreen([rgb(0.13, 0.27, 0.06), rgb(0.16, 0.3, 0.07)]),
    rgb(0.3, 0.3, 0.25), {cover: 1.1, stray: 2, e: [1.3, 40]}),
  rimu: tree('Rimu', 'Dacrydium cupressinum', 'round', 18, 29, 0.25,
    evergreen([rgb(0.15, 0.22, 0.055), rgb(0.18, 0.23, 0.07)]),
    rgb(0.2, 0.155, 0.12), {cover: 0.5, e: [1.8, 60]}),
  kahikatea: tree('Kahikatea', 'Dacrycarpus dacrydioides', 'round', 22, 34, 0.17,
    evergreen([rgb(0.1, 0.18, 0.06), rgb(0.13, 0.2, 0.065)]), rgb(0.3, 0.28, 0.25), {cover: 0.45, e: [0.7, 40]}),
  kamahi: tree('Kāmahi', 'Pterophylla racemosa', 'round', 8, 16, 0.5,
    evergreen([rgb(0.12, 0.21, 0.05), rgb(0.16, 0.22, 0.06), rgb(0.21, 0.19, 0.07)]),
    rgb(0.24, 0.22, 0.19), {e: [1.6, 60]}),
  southernrata: tree('Southern rātā', 'Metrosideros umbellata', 'round', 7, 13, 0.5,
    /* in some summers a tree is more flower than leaf, and its neighbour hardly flowers */
    {...evergreen([rgb(0.07, 0.15, 0.05), rgb(0.09, 0.17, 0.06)]),
      summer: [rgb(0.36, 0.035, 0.035), rgb(0.44, 0.05, 0.04), rgb(0.09, 0.16, 0.05)]},
    rgb(0.22, 0.18, 0.15), {bloom: {summer: rgb(0.74, 0.03, 0.04)}, cover: 1.4, solo: 1.6, e: [1.2, 60]}),
  cabbagetree: tree('Cabbage tree', 'Cordyline australis', 'palm', 5, 10, 0.16,
    evergreen([rgb(0.27, 0.38, 0.14), rgb(0.31, 0.4, 0.17)]),
    rgb(0.42, 0.37, 0.3), {bloom: {spring: rgb(0.93, 0.9, 0.8)}, solo: 2.4, e: [0.9, 60]}),
  mountainbeech: tree('Mountain beech', 'Fuscospora cliffortioides', 'round', 8, 15, 0.42,
    evergreen([rgb(0.09, 0.15, 0.05), rgb(0.12, 0.17, 0.05), rgb(0.14, 0.16, 0.06)]), rgb(0.16, 0.14, 0.13),
      {e: [2, 60]}),
  kowhai: tree('Kōwhai', 'Sophora microphylla', 'round', 4.5, 8, 0.55,
    evergreen([rgb(0.2, 0.28, 0.1), rgb(0.23, 0.3, 0.12)]),
    rgb(0.24, 0.2, 0.16), {bloom: {spring: rgb(0.95, 0.68, 0.04)}, solo: 1.3, e: [1.2, 40]}),
  flax: shrub('New Zealand flax', 'Phormium tenax', 1.5, 2.6, 0.62,
    evergreen([rgb(0.2, 0.32, 0.12), rgb(0.24, 0.33, 0.13)]), {
    bloom: {spring: rgb(0.4, 0.1, 0.05), summer: rgb(0.4, 0.1, 0.05)}, solo: 2.8, e: [0.7, 40]
  }),
  matagouri: shrub('Matagouri', 'Discaria toumatou', 1, 2.6, 0.9,
    evergreen([rgb(0.2, 0.19, 0.12), rgb(0.24, 0.2, 0.13)]), {
    solo: 2.2, e: [1.2, 60]
  }),
  manuka: shrub('Mānuka', 'Leptospermum scoparium', 1.6, 4, 0.8,
    evergreen([rgb(0.17, 0.2, 0.09), rgb(0.2, 0.21, 0.09)]), {
    bloom: {spring: rgb(0.95, 0.92, 0.9), summer: rgb(0.95, 0.92, 0.9)}, solo: 1.4
  }),
  koromiko: shrub('Koromiko', 'Veronica salicifolia', 1.2, 2.4, 1.1,
    evergreen([rgb(0.16, 0.29, 0.08), rgb(0.2, 0.32, 0.1)]), {
    bloom: {summer: rgb(0.9, 0.88, 0.95)}, solo: 1.6
  }),
  snowtotara: shrub('Snow tōtara', 'Podocarpus nivalis', 0.4, 1, 1.6,
    evergreen([rgb(0.13, 0.19, 0.06), rgb(0.17, 0.2, 0.07)]), {solo: 1.4}),
  mingimingi: shrub('Mingimingi', 'Coprosma propinqua', 1.2, 3, 0.95,
    evergreen([rgb(0.17, 0.2, 0.1), rgb(0.2, 0.2, 0.11)]), {solo: 1.6})
};
/* hues: each clump takes one of these colours; along: it stands thickest by the water, up to about so high above it, in
   metres (fieldMask, in paint.js) */
export const LOW = {
  snowtussock: grass('Snow tussock', 'Chionochloa rigida', 0.7, 1.25, {
    col: {spring: rgb(0.52, 0.42, 0.17), summer: rgb(0.62, 0.46, 0.2), autumn: rgb(0.64, 0.44, 0.19),
      winter: rgb(0.58, 0.44, 0.24)}, sparse: 0.95
  }),
  hardtussock: grass('Hard tussock', 'Festuca novae-zelandiae', 0.32, 0.6, {
    col: {spring: rgb(0.5, 0.44, 0.2), summer: rgb(0.62, 0.5, 0.24), autumn: rgb(0.62, 0.47, 0.24),
      winter: rgb(0.56, 0.46, 0.28)}, sparse: 0.95
  }),
  silvertussock: grass('Silver tussock', 'Poa cita', 0.4, 0.8, {col: rgb(0.42, 0.43, 0.2)}),
  kiokio: grass('Kiokio', 'Parablechnum novae-zelandiae', 0.5, 1.1),
  crownfern: grass('Crown fern', 'Lomaria discolor', 0.4, 0.8),
  raupo: {
    name: 'Raupō', latin: 'Typha orientalis', kind: 'reed', h: [1.4, 2.4], where: 'shore',
    col: {all: rgb(0.24, 0.36, 0.12), autumn: rgb(0.44, 0.38, 0.17), winter: rgb(0.48, 0.4, 0.22)}
  },
  toetoe: {name: 'Toetoe', latin: 'Austroderia richardii', kind: 'plume', h: [1.4, 2.4], col: rgb(0.88, 0.82, 0.66),
    where: 'shore', when: ['spring', 'summer', 'autumn']},
  russelllupin: flower('Russell lupin', 'Lupinus polyphyllus', 0.6, 1.15, rgb(0.5, 0.24, 0.66), WARM, 'field', {
    spike: 1, tint: 0.24, crowd: 2, rare: -0.06, along: 6,
    hues: [rgb(0.3, 0.18, 0.78), rgb(0.5, 0.2, 0.74), rgb(0.86, 0.3, 0.55), rgb(0.9, 0.55, 0.7), rgb(0.24, 0.24, 0.82),
      rgb(0.62, 0.3, 0.8)]
  }),
  mountcooklily: flower('Mount Cook lily', 'Ranunculus lyallii', 0.45, 0.95, rgb(0.97, 0.97, 0.95), WARM, 'meadow'),
  speargrass: flower('Golden speargrass', 'Aciphylla aurea', 0.7, 1.15, rgb(0.86, 0.68, 0.16), WARM, 'meadow',
    {spike: 1}),
  maorionion: flower('Māori onion', 'Bulbinella angustifolia', 0.35, 0.7, rgb(0.95, 0.72, 0.05), WARM, 'field',
    {spike: 1, tint: 0.12}),
  mountaindaisy: flower('Mountain daisy', 'Celmisia semicordata', 0.25, 0.42, rgb(0.96, 0.96, 0.94), ['summer'],
    'meadow'),
  snowgentian: flower('Snow gentian', 'Gentianella corymbifera', 0.2, 0.42, rgb(0.93, 0.92, 0.94), ['summer', 'autumn'],
    'meadow'),
  matdaisy: cushion('Mat daisy', 'Raoulia australis', 0.1, 0.2, rgb(0.62, 0.64, 0.42), null, 'shore'),
  southedelweiss: cushion('South Island edelweiss', 'Leucogenes grandiceps', 0.1, 0.2, rgb(0.93, 0.93, 0.88), WARM,
    'meadow'),
  pingao: flower('Pīngao', 'Ficinia spiralis', 0.4, 0.8, rgb(0.74, 0.44, 0.08), null, 'shore'),
  horokaka: cushion('Horokaka', 'Disphyma australe', 0.1, 0.18, rgb(0.93, 0.5, 0.72), WARM, 'shore'),
  mikoikoi: flower('Mīkoikoi', 'Libertia ixioides', 0.35, 0.65, rgb(0.96, 0.96, 0.95), WARM, 'wood')
};
/* lands: in which shapes of land a kind is at all; laid, on: ashore.js */
export const FAUNA = {
  /* on the ground and by the water */
  takahe: wader('South Island takahē', 'Porphyrio hochstetteri', 0.63, [2, 4], rgb(0.1, 0.22, 0.12), {
    col2: rgb(0.08, 0.13, 0.5), legc: rgb(0.78, 0.22, 0.16), hab: 'meadow', two: 'belly neck',
      bill: rgb(0.86, 0.12, 0.08), crown: rgb(0.86, 0.12, 0.08),
    groups: [1, 2]
  }),
  weka: wader('Weka', 'Gallirallus australis', 0.52, [1, 3], rgb(0.3, 0.18, 0.09), {
    col2: rgb(0.36, 0.27, 0.19), legc: rgb(0.5, 0.26, 0.2), hab: 'meadow', two: 'belly', bill: rgb(0.45, 0.3, 0.24),
      fleck: BLACK, streak: BLACK,
    brow: rgb(0.6, 0.56, 0.5), groups: [1, 2]
  }),
  spottedkiwi: wader('Great spotted kiwi', 'Apteryx haastii', 0.48, [1, 2], rgb(0.33, 0.29, 0.24), {
    col2: rgb(0.4, 0.35, 0.29), legc: rgb(0.5, 0.4, 0.34), hab: 'meadow', two: 'belly', bill: rgb(0.72, 0.62, 0.5),
      fleck: rgb(0.62, 0.57, 0.49),
    streak: rgb(0.2, 0.17, 0.14), groups: [1, 2]
  }),
  southoystercatcher: wader('South Island oystercatcher', 'Haematopus finschi', 0.46, [4, 14], BLACK, {
    col2: WHITE, legc: rgb(0.85, 0.42, 0.42), hab: 'shore', two: 'belly', bill: rgb(0.92, 0.3, 0.08)
  }),
  blackstilt: wader('Black stilt', 'Himantopus novaezelandiae', 0.42, [1, 3], BLACK, {
    col2: BLACK, legc: rgb(0.86, 0.3, 0.32), two: 'wing', bill: BLACK, groups: [1, 2]
  }),
  wrybill: wader('Wrybill', 'Anarhynchus frontalis', 0.2, [3, 9], rgb(0.33, 0.33, 0.33), {
    col2: WHITE, legc: rgb(0.2, 0.22, 0.2), hab: 'shore', two: 'belly', bill: BLACK, streak: BLACK, brow: WHITE,
      when: WARM
  }),
  doublebanded: wader('Double-banded plover', 'Charadrius bicinctus', 0.19, [3, 9], rgb(0.44, 0.36, 0.28), {
    col2: WHITE, legc: rgb(0.45, 0.45, 0.35), hab: 'shore', two: 'belly', bill: BLACK, streak: rgb(0.42, 0.18, 0.08),
      brow: WHITE
  }),
  royalspoonbill: wader('Royal spoonbill', 'Platalea regia', 0.8, [2, 7], WHITE, {
    legc: BLACK, bill: BLACK, face: BLACK, plume: WHITE, groups: [1, 2]
  }),
  paradiseshelduck: swimmer('Paradise shelduck', 'Tadorna variegata', 0.67, [2, 8], rgb(0.13, 0.13, 0.12), {
    col2: rgb(0.03, 0.05, 0.045), neckc: rgb(0.03, 0.05, 0.045), breast: rgb(0.12, 0.12, 0.11),
      back: rgb(0.1, 0.1, 0.1), prim: BLACK,
    stern: rgb(0.52, 0.24, 0.08), bill: BLACK, feet: BLACK, fem: rgb(0.5, 0.22, 0.09), femh: WHITE, femb: BLACK,
    femp: {neckc: rgb(0.52, 0.24, 0.1), breast: rgb(0.52, 0.24, 0.1), back: rgb(0.24, 0.17, 0.12)}
  }),
  blackswan: swimmer('Black swan', 'Cygnus atratus', 1.25, [2, 9], rgb(0.05, 0.048, 0.05), {
    bill: rgb(0.8, 0.09, 0.06), tip: rgb(0.92, 0.9, 0.88), back: rgb(0.065, 0.06, 0.06), feet: BLACK, groups: [1, 2]
  }),
  nzscaup: swimmer('New Zealand scaup', 'Aythya novaeseelandiae', 0.4, [4, 14], rgb(0.13, 0.085, 0.065), {
    col2: rgb(0.05, 0.05, 0.075), back: rgb(0.05, 0.045, 0.045), breast: rgb(0.06, 0.05, 0.05),
      stern: rgb(0.06, 0.05, 0.05), bill: rgb(0.4, 0.46, 0.56),
    fem: rgb(0.16, 0.11, 0.08), femh: rgb(0.13, 0.085, 0.06), femb: rgb(0.36, 0.4, 0.46)
  }),
  blueduck: swimmer('Blue duck', 'Hymenolaimus malacorhynchos', 0.53, [2, 3], rgb(0.32, 0.38, 0.45), {
    col2: rgb(0.34, 0.4, 0.47), back: rgb(0.29, 0.35, 0.42), breast: rgb(0.36, 0.26, 0.24),
      stern: rgb(0.26, 0.31, 0.37), bill: rgb(0.86, 0.8, 0.78),
    lands: ['river', 'lakes', 'hills'], groups: [1, 1]
  }),
  newzealandfurseal: crawler('New Zealand fur seal', 'Arctocephalus forsteri', 1.6, [3, 7], rgb(0.13, 0.1, 0.075), {
    laid: 'ashore', on: 'rocks', lands: ['coast', 'bay'], groups: [1, 2], col2: rgb(0.24, 0.18, 0.12),
      blotch: rgb(0.09, 0.065, 0.05), stout: 0.9, tall: 0.24
  }),
  /* it breeds in winter and spring in the wet forest behind the beach, and is at sea for the rest of the year, but to
     moult. folk penguin: penguins.js paints it, and says what crest and streaks are */
  tawaki: crawler('Fiordland penguin', 'Eudyptes pachyrhynchus', 0.55, [2, 6], rgb(0.07, 0.085, 0.115), {
    laid: 'ashore', folk: 'penguin', on: 'rocks', lands: ['coast', 'bay'], groups: [1, 2], when: ['winter', 'spring'], tall: 0.95,
    col2: WHITE, crest: rgb(0.93, 0.8, 0.3), streaks: 1, stout: 1.35, bill: rgb(0.72, 0.27, 0.08), feet: rgb(0.8, 0.62, 0.56)
  }),
  hectorsdolphin: {
    name: "Hector's dolphin", latin: 'Cephalorhynchus hectori', form: 'dolphin', hab: 'sea', n: [3, 7], size: 1.4,
    col: rgb(0.42, 0.44, 0.47), col2: rgb(0.93, 0.93, 0.92), cape: rgb(0.42, 0.44, 0.47), fin2: rgb(0.06, 0.06, 0.07),
      beakc: rgb(0.06, 0.06, 0.07)
  },
  /* the birds of the air */
  kea: flock('Kea', 'Nestor notabilis', 0.95, [3, 7], rgb(0.2, 0.26, 0.08), {
    under: rgb(0.27, 0.29, 0.12), flight: rgb(0.1, 0.17, 0.13), flightu: rgb(0.52, 0.27, 0.11),
      tailc: rgb(0.12, 0.22, 0.14), bill: rgb(0.12, 0.12, 0.12),
    groups: [1, 2], glide: 0.45, alt: [8, 26]
  }),
  kaka: flock('Kākā', 'Nestor meridionalis', 0.8, [2, 6], rgb(0.24, 0.19, 0.11), {
    under: rgb(0.45, 0.13, 0.07), flight: rgb(0.17, 0.15, 0.1), flightu: rgb(0.44, 0.22, 0.13),
      head: rgb(0.44, 0.43, 0.4), bill: rgb(0.2, 0.2, 0.2),
    groups: [1, 1], glide: 0.3, alt: [12, 28]
  }),
  kereru: flock('Kererū', 'Hemiphaga novaeseelandiae', 0.8, [2, 6], rgb(0.14, 0.3, 0.27), {
    under: WHITE, head: rgb(0.08, 0.27, 0.17), neckc: rgb(0.1, 0.3, 0.2), flight: rgb(0.17, 0.27, 0.27),
      flightu: rgb(0.42, 0.45, 0.46),
    tailc: rgb(0.07, 0.09, 0.09), bill: rgb(0.8, 0.16, 0.12), groups: [1, 2], glide: 0.25, alt: [10, 26]
  }),
  tui: flock('Tūī', 'Prosthemadera novaeseelandiae', 0.44, [2, 5], rgb(0.03, 0.07, 0.08), {
    under: rgb(0.08, 0.055, 0.045), head: rgb(0.03, 0.08, 0.09), neckc: rgb(0.6, 0.62, 0.62),
      flight: rgb(0.03, 0.06, 0.06), swirl: 1, alt: [4, 14],
    groups: [1, 2], glide: 0.15
  }),
  bellbird: flock('Bellbird', 'Anthornis melanura', 0.29, [2, 6], rgb(0.22, 0.27, 0.07), {
    under: rgb(0.36, 0.38, 0.14), flight: rgb(0.06, 0.07, 0.07), tailc: rgb(0.05, 0.06, 0.06), swirl: 1, alt: [2, 9],
      groups: [1, 2], glide: 0.1
  }),
  fantail: flock('New Zealand fantail', 'Rhipidura fuliginosa', 0.21, [2, 5], rgb(0.25, 0.21, 0.17), {
    under: rgb(0.68, 0.5, 0.29), head: rgb(0.1, 0.09, 0.085), tailc: rgb(0.88, 0.87, 0.84), swirl: 1, alt: [1.5, 6],
      groups: [1, 2], glide: 0.1
  }),
  blackbilledgull: flock('Black-billed gull', 'Chroicocephalus bulleri', 0.95, [8, 26], rgb(0.8, 0.82, 0.84), {
    under: WHITE, head: WHITE, tailc: WHITE, flightu: rgb(0.74, 0.76, 0.78), bill: BLACK, tip: BLACK, glide: 0.45,
      needs: 'water'
  }),
  blackfrontedtern: flock('Black-fronted tern', 'Chlidonias albostriatus', 0.68, [6, 18], rgb(0.5, 0.53, 0.57), {
    under: rgb(0.62, 0.65, 0.69), head: BLACK, tailc: WHITE, bill: rgb(0.95, 0.5, 0.05), glide: 0.35, alt: [3, 12],
      needs: 'water', when: WARM
  }),
  whitefrontedtern: flock('White-fronted tern', 'Sterna striata', 0.8, [8, 26], rgb(0.83, 0.85, 0.87), {
    under: WHITE, head: BLACK, tailc: WHITE, bill: BLACK, tip: rgb(0.45, 0.46, 0.48), glide: 0.3, alt: [4, 14],
      needs: 'sea'
  }),
  spottedshag: flock('Spotted shag', 'Phalacrocorax punctatus', 0.95, [5, 16], rgb(0.3, 0.31, 0.29), {
    under: rgb(0.62, 0.63, 0.63), head: rgb(0.05, 0.08, 0.09), flight: rgb(0.1, 0.1, 0.1), tailc: BLACK,
      bill: rgb(0.62, 0.46, 0.3), vee: 1, alt: [2, 7],
    needs: 'sea'
  }),
  welcomeswallow: flock('Welcome swallow', 'Hirundo neoxena', 0.3, [6, 18], rgb(0.05, 0.07, 0.15), {
    under: rgb(0.72, 0.68, 0.63), head: rgb(0.55, 0.22, 0.1), glide: 0.5, swirl: 1, alt: [1.5, 9]
  }),
  swampharrier: soarer('Swamp harrier', 'Circus approximans', 1.32, rgb(0.27, 0.18, 0.11), {
    under: rgb(0.5, 0.38, 0.26), flightu: rgb(0.6, 0.55, 0.48), head: rgb(0.32, 0.23, 0.15),
      tailc: rgb(0.6, 0.55, 0.47), tip: rgb(0.09, 0.07, 0.06), n: [1, 2]
  })
};
/* braids: its river parts and meets again over a wide bed of gravel (land, in world.js), how wide, in metres; folk: who
   is laid on the shore though there is no lava (ashore.js); the rest of the words: nature.js and tibet.js */
export const REGION = {
  title: 'New Zealand',
  where: 'the west coast of the South Island',
  weight: 1.3,
  seasons: {spring: 2.4, summer: 3, autumn: 1.4, winter: 1.2},
  season: {
    spring: {name: 'late spring', sky: {rain: 1.3}},
    summer: {name: 'Christmas time'},
    autumn: {name: 'autumn', looks: {golden: 1.8}},
    winter: {name: 'winter', looks: {silver: 1.6, rose: 1.4}, sky: {noon: 0.5}}
  },
  layouts: {coast: 2, lakes: 2.6, river: 2, plain: 1.4, wetland: 1.2, bay: 1.2, hills: 1.2},
  titles: {
    coast: 'The wild west coast', bay: 'Bay of the west coast', lakes: 'Lake in the rain forest',
      wetland: 'Kahikatea swamp',
    river: 'River out of the rain forest', hills: 'Hills of ferns', plain: 'Clearing in the rain forest'
  },
  hill: [10, 17],
  looks: {jade: 1.6, azure: 1.4, silver: 1.3, golden: 1.4, rose: 1, ember: 0.7},
  sky: {mist: 1.6, rain: 1.5, grey: 1, noon: 0.7},
  ground: {
    sand: rgb(0.21, 0.205, 0.2), rock: rgb(0.2, 0.2, 0.18), rock2: rgb(0.34, 0.33, 0.29),
    grassA: rgb(0.105, 0.2, 0.05), grassB: rgb(0.17, 0.235, 0.07), water: rgb(0.015, 0.1, 0.1)
  },
  peaks: {wall: {wide: [1.6, 2.4]}, h: [430, 540], tree: [150, 190], snow: [215, 265]},
  far: [3, 5],
  cover: 1.1,
  woodAt: 0.36,
  boulders: 40,
  folk: 1,
  trees: ['mamaku', 'silverfern', 'wheki', 'nikau', 'rimu', 'kahikatea', 'kamahi', 'southernrata', 'cabbagetree',
    'mountainbeech', 'kowhai'],
  always: ['mamaku', 'rimu', 'wheki', 'cabbagetree', 'southernrata'],
  treeN: [2, 4],
  shrubs: ['flax', 'matagouri', 'manuka', 'koromiko', 'snowtotara', 'mingimingi'],
  alwaysShrubs: ['flax'],
  shrubN: [2, 3],
  low: [
    'snowtussock', 'hardtussock', 'silvertussock', 'kiokio', 'crownfern', 'raupo', 'toetoe', 'russelllupin',
      'mountcooklily', 'speargrass',
    'maorionion', 'mountaindaisy', 'snowgentian', 'matdaisy', 'southedelweiss', 'pingao', 'horokaka', 'mikoikoi'
  ],
  alwaysLow: {spring: ['toetoe'], summer: ['toetoe'], autumn: ['toetoe']},
  flowerN: [4, 6],
  fauna: [
    'kea', 'takahe', 'swampharrier', 'paradiseshelduck', 'grebe', 'blackswan', 'southoystercatcher', 'blackstilt',
      'egret', 'royalspoonbill',
    'kereru', 'kaka', 'kelpgull', 'blueduck', 'spottedkiwi', 'spottedshag', 'hectorsdolphin', 'newzealandfurseal', 'tawaki'
  ],
  faunaN: [6, 9],
  smallLife: [
    'wrybill', 'doublebanded', 'nzscaup', 'pacificduck', 'blackbilledgull', 'blackfrontedtern', 'whitefrontedtern',
      'whiteheadedstilt', 'whitefacedheron',
    'swamphen', 'weka', 'tui', 'bellbird', 'fantail', 'welcomeswallow'
  ],
  smallN: [5, 7]
};
/* what grows and lives in the high country alone, and what does so in the west alone */
const OF_THE_HEIGHTS = [
    'mountainbeech', 'matagouri', 'snowtotara', 'snowtussock', 'hardtussock', 'silvertussock', 'russelllupin',
      'mountcooklily', 'speargrass', 'maorionion', 'mountaindaisy',
    'snowgentian', 'matdaisy', 'southedelweiss', 'takahe', 'grebe', 'blackstilt', 'wrybill', 'blackfrontedtern'
  ],
  OF_THE_WEST = [
    'mamaku', 'silverfern', 'wheki', 'nikau', 'rimu', 'kahikatea', 'kamahi', 'southernrata', 'cabbagetree', 'koromiko',
      'kiokio', 'crownfern', 'raupo', 'pingao', 'horokaka',
    'mikoikoi', 'royalspoonbill', 'egret', 'kaka', 'kereru', 'spottedkiwi', 'spottedshag', 'hectorsdolphin',
      'newzealandfurseal', 'tawaki', 'whitefrontedtern', 'swamphen',
    'weka', 'tui', 'blueduck'
  ];
/* where in it (parts.js says what the words mean) */
export const PARTS = [
  {
    key: 'westcoast', where: 'the west coast of the South Island',
      layouts: ['coast', 'bay', 'lakes', 'wetland', 'river', 'hills'], not: OF_THE_HEIGHTS
  },
  {
    key: 'highcountry', where: 'the high country east of the Southern Alps', weight: 2,
      layouts: ['lakes', 'river', 'plain', 'hills'], inland: 1,
    own: {
      lean: 0.3, apart: 1, shade: 0.8, folds: 46, air: 0.45, braids: 46, folk: 0,
      peaks: {wall: {wide: [2.2, 3]}, h: [480, 600], tree: [90, 120], snow: [170, 225]},
      season: {
        spring: {name: 'late spring', ground: {grassA: rgb(0.36, 0.35, 0.12), grassB: rgb(0.48, 0.39, 0.16)}},
        summer: {name: 'summer'},
        autumn: {name: 'autumn', looks: {golden: 2, ember: 1.2}},
        winter: {name: 'winter', snow: 0.5, ice: 0.6, sky: {snow: 1, noon: 0.4}, looks: {silver: 2, rose: 1.4}}
      },
      hill: [9, 15],
      looks: {azure: 2.2, golden: 1.8, rose: 1.1, silver: 1, ember: 0.8, jade: 0.2},
      sky: {noon: 0.8, grey: 0.5, mist: 0.4, rain: 0.6, storm: 0.7},
      ground: {
        sand: rgb(0.44, 0.435, 0.42), rock: rgb(0.3, 0.3, 0.3), rock2: rgb(0.44, 0.42, 0.39),
        grassA: rgb(0.48, 0.38, 0.16), grassB: rgb(0.56, 0.42, 0.2),
        fold: [rgb(0.5, 0.36, 0.16), rgb(0.42, 0.3, 0.17), rgb(0.36, 0.32, 0.14)],
        tufts: rgb(0.68, 0.53, 0.26), water: rgb(0.13, 0.36, 0.4), bed: rgb(0.4, 0.66, 0.66)
      },
      grounds: {river: {sand: rgb(0.52, 0.515, 0.5), water: rgb(0.2, 0.32, 0.35)}},
      cover: 0.5, woodAt: 0.66, boulders: 30, wind: 1.2,
      always: ['mountainbeech'], treeN: [1, 2], alwaysShrubs: ['matagouri'], shrubN: [2, 3],
        
      alwaysLow: {spring: ['russelllupin', 'speargrass'], summer: ['russelllupin', 'speargrass']}
    },
    titles: {lakes: 'Glacier lake', river: 'Braided river', plain: 'The tussock country', hills: 'Tussock hills'},
    not: OF_THE_WEST
  }
];
export const LORE = `
Mamaku: The tallest tree fern of New Zealand, with a trunk as black as if it had burnt. Its fronds may be five metres long, and are the largest of any plant there.
Silver fern: The underside of its fronds is white. Turned over along a path they shine in the moon, and show the way back.
Whekī: It spreads by runners under the ground, so that whole groves of it are one plant. Its dead fronds stay on as a rough brown skirt.
Nīkau palm: No palm grows wild further south. It takes some forty years before its trunk begins to rise, and each ring on that is the scar of a frond.
Rimu: Its twigs hang down like weed in slow water. It may live for a thousand years, and the kākāpō of its islands breed only when it bears much fruit.
Kahikatea: The tallest tree of the land, up to sixty metres. It stands with its feet in the swamp, and once covered whole plains.
Kāmahi: It often begins its life on the trunk of a tree fern, high above the ground. Bees make a thick pale honey of its flowers.
Southern rātā: Around Christmas whole hillsides turn red with it. Its wood is so heavy that it sinks in water.
Cabbage tree: One of the largest plants that are kin to the asparagus. Settlers ate its young heads as a cabbage, and travellers steered by it over the swamps.
Mountain beech: It makes up the forest edge high in the mountains. In some years all of them flower and seed at once, over hundreds of kilometres.
Kōwhai: Its name is the Māori word for yellow. Tūī and bellbirds hang in it for the nectar, and its seeds can drift over the sea for years.
New Zealand flax: The strongest fibre the Māori had: ropes, nets, baskets and cloaks were made of it. A bird that drinks from its flowers comes out with an orange brow.
Matagouri: Its thorns served as needles for tattooing. It feeds itself with nitrogen from the air, as few plants of this land can.
Mānuka: The honey of its small white flowers is sold all over the world. Captain Cook's men brewed tea from its leaves.
Koromiko: Its young tips are an old cure for a sick stomach. They were sent to soldiers in the Second World War.
Snow tōtara: A cousin of tall forest trees that creeps over stones, and holds loose scree together. Kea eat its red fruits.
Mingimingi: Its twigs cross and tangle, with the small leaves inside. Many shrubs here grow so, perhaps against the beaks of the moa, that are gone.
Snow tussock: A single tussock may be some hundreds of years old. It combs water out of the mist, and feeds the rivers with it.
Hard tussock: Its fine leaves are rolled up like needles, so that they lose little water in the dry wind.
Silver tussock: It shines when the wind goes over it. It grows from the shore up to the mountains.
Kiokio: Its long fronds hang from every wet bank. The young ones come out pink and red.
Crown fern: It stands in a ring like a crown, and covers the floor of whole forests. The Māori marked their path at night with its pale undersides.
Raupō: Its down filled beds, and its leaves thatched houses and made sails. Even its pollen was baked into bread.
Toetoe: Its plumes hang all to one side like a flag, and tell the wind. The stalks were used for the frames of kites.
Russell lupin: A garden flower from North America, sown along the roads by those who found the land too bare. It is lovely, and it smothers the gravel where the river birds nest.
Mount Cook lily: It is no lily, but the largest buttercup in the world. Its round leaves hold the rain like saucers.
Golden speargrass: Its leaves are stiff blades with points that draw blood. It is kin to the carrot, and smells of it when it is crushed.
Māori onion: It has nothing of an onion but its looks. Sheep leave it alone, so that whole valleys are yellow with it in early summer.
Mountain daisy: The silver skin of its leaves can be peeled off whole, and was once woven into cloaks.
Snow gentian: Its flowers are white, with fine violet veins. It lives for some years as a rosette, flowers at the end of summer, and dies.
Mat daisy: It lies on bare gravel as flat as a carpet, a silver mat of thousands of small rosettes. It is among the first plants on a new river bank.
South Island edelweiss: The white star is made of woolly leaves, as with its namesake in the Alps. It grows on rock, high up.
Pīngao: Its leaves dry to a bright gold, and are woven into the panels of meeting houses. In the tale it is the eyebrows of the god of the forest, thrown to the sea.
Horokaka: Its fat leaves store water behind the spray. Its flowers open only in the sun.
Mīkoikoi: A small iris of the forest edge. After its white flowers come seed pods as orange as a lamp.
South Island takahē: It was believed to have died out, until some were found in a remote valley in 1948. It cannot fly, and eats the soft foot of tussock leaves.
Weka: It cannot fly, walks into camps and houses, and runs off with whatever shines.
Great spotted kiwi: Its nostrils are at the tip of its bill, with which it smells worms under the ground. A pair calls by turns in the night, he high and she low.
South Island oystercatcher: It nests far inland on river gravel, and flies to the coast when its chicks are grown.
Black stilt: One of the rarest waders in the world. It lives by the braided rivers of a single basin, and most of those there are were raised by hand.
Wrybill: The only bird whose bill bends to the side, always to the right. With it, it takes insects from under the river stones.
Double-banded plover: It nests on bare river gravel. Many cross the sea to Australia for the winter, which hardly any other wader does from east to west.
Royal spoonbill: It came over from Australia by itself, and first nested here in the 1940s. It swings its bill through the shallows, and shuts it on what it touches.
Paradise shelduck: The one with the white head is the female. Pairs stay together, and talk as they fly: he low, she high.
Black swan: Under its folded wings it hides white feathers, which one sees only when it flies. It was brought from Australia, and probably came by itself as well.
New Zealand scaup: It stays down for half a minute and comes up like a cork. It has no kin of its own size here, and is seldom seen on land.
Blue duck: It lives in fast mountain rivers, where hardly another duck could swim. It is on the banknote of ten dollars.
Fiordland penguin: The Māori name is tawaki. It nests in the rain forest, under roots and logs, and walks there from the sea by paths through the ferns.
New Zealand fur seal: Two layers of fur keep it warm, for which it was once hunted nearly to its end. It rests on rocks by day, and dives for squid at night.
Hector's dolphin: One of the smallest dolphins, no longer than a child is tall. Its back fin is round, like the ear of a mouse.
Kea: The parrot of the mountains, as clever as an ape in some tests. It opens bins, slides down roofs, and takes the rubber off cars.
Kākā: It tears rotten wood apart for grubs, and has a tongue like a brush for nectar. At dusk its calls ring over the forest.
Kererū: Only this pigeon can still swallow the largest fruits of the forest, and so sow those trees. One hears its wings from far.
Tūī: The white tufts at its throat made the settlers call it the parson bird. It has two voice boxes, and mimics bells and other birds.
Bellbird: Captain Cook wrote that its dawn song was like small bells exquisitely tuned.
New Zealand fantail: It follows walkers through the wood, for the insects they stir up. It opens and shuts its tail all the time as it turns.
Black-billed gull: The gull of the braided rivers, and among the rarest gulls there are. It nests on gravel banks that a flood may take at any time.
Black-fronted tern: It hawks for insects low over the rivers and the ploughed land. It breeds only along the rivers of the South Island.
White-fronted tern: The commonest tern of these shores. The male brings the female a fish, and flies off with her high into the air.
Spotted shag: It nests on ledges of the sea cliffs. In spring it wears two crests, and a white stripe down each side of its neck.
Welcome swallow: It flew over from Australia in the last century and stayed. Its name comes from there, where it is welcome as a sign of spring.
Swamp harrier: It glides low over tussock and swamp with its wings raised. It came some hundreds of years ago, when people had opened the forest.
`;
export const PLACE = {
  name: 'New Zealand', at: [-43.6, 170.2], good: [512, 496, 507, 539, 403],
  story: 'These islands broke away from Australia and Antarctica some eighty million years ago. No mammal but bats and seals lived on them, and birds took their place on the ground. | ' +
    'The Southern Alps still rise by some millimetres a year, and rain and ice wear them down as fast. The flour of that rock turns their lakes milky blue.'
};
