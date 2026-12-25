// THE CARIBBEAN: what lives on and round a coral island of that sea, and not in the Pacific. nature.js takes its kinds up
// into the catalogue, and parts.js gives OWN and REEF to the islands of that ocean.
import {rgb, tree, shrub, evergreen, grass, cushion, flower, flock, wader, fish, glider} from './kinds.js';

export const FLORA = {
  /* on land */
  royalpalm: tree('Royal palm', 'Roystonea regia', 'palm', 13, 20, 0.34, evergreen(rgb(0.08, 0.19, 0.05)), rgb(0.5, 0.48, 0.43), {
    e: [1, 9], cover: 1.2, stray: 2
  }),
  thatchpalm: tree('Thatch palm', 'Thrinax radiata', 'palm', 4, 8, 0.4, evergreen(rgb(0.12, 0.23, 0.08)), rgb(0.34, 0.29, 0.22), {
    e: [0.5, 6], stray: 2
  }),
  seagrape: tree('Sea grape', 'Coccoloba uvifera', 'round', 3.5, 7, 0.75, evergreen([rgb(0.12, 0.27, 0.08), rgb(0.2, 0.28, 0.07)]),
    rgb(0.3, 0.25, 0.2), {e: [0.4, 6], cover: 1.2}
  ),
  gumbolimbo: tree('Gumbo-limbo', 'Bursera simaruba', 'round', 9, 15, 0.55, evergreen(rgb(0.09, 0.23, 0.06)), rgb(0.46, 0.22, 0.12)),
  geiger: tree('Geiger tree', 'Cordia sebestena', 'round', 4, 7, 0.55, evergreen(rgb(0.07, 0.19, 0.05)), rgb(0.2, 0.16, 0.12), {
    bloom: {all: rgb(0.95, 0.3, 0.06)}, e: [0.6, 10]
  }),
  pinktrumpet: tree('Pink trumpet tree', 'Tabebuia heterophylla', 'round', 7, 12, 0.45, evergreen(rgb(0.1, 0.22, 0.07)),
    rgb(0.26, 0.22, 0.18), {bloom: {all: rgb(0.92, 0.55, 0.72)}}
  ),
  lignumvitae: tree('Lignum vitae', 'Guaiacum officinale', 'round', 4.5, 8, 0.65, evergreen(rgb(0.05, 0.16, 0.05)),
    rgb(0.4, 0.36, 0.28), {bloom: {all: rgb(0.3, 0.42, 0.88)}}
  ),
  frangipani: shrub('White frangipani', 'Plumeria alba', 1.6, 3.2, 0.95, evergreen(rgb(0.13, 0.28, 0.09)), {
    bloom: {all: rgb(0.97, 0.95, 0.86)}
  }),
  cocoplum: shrub('Coco plum', 'Chrysobalanus icaco', 0.9, 2, 1.2, evergreen([rgb(0.11, 0.25, 0.06), rgb(0.26, 0.17, 0.07)]), {e: [0.5, 8], solo: 3}),
  redmangrove: shrub('Red mangrove', 'Rhizophora mangle', 1.8, 3.4, 1, evergreen(rgb(0.09, 0.22, 0.06)), {
    trunk: rgb(0.3, 0.2, 0.14), e: [0.1, 0.9], solo: 3
  }),
  /* the reef: what stands */
  elkhorn: tree('Elkhorn coral', 'Acropora palmata', 'dome', 0.9, 2, 1.5, evergreen([rgb(0.7, 0.48, 0.2), rgb(0.62, 0.42, 0.17)]),
    rgb(0.5, 0.34, 0.16)
  ),
  caribstaghorn: tree('Caribbean staghorn coral', 'Acropora cervicornis', 'wands', 0.6, 1.3, 1.1,
    evergreen([rgb(0.72, 0.52, 0.25), rgb(0.6, 0.5, 0.24)]), rgb(0.55, 0.4, 0.2), {bloom: {all: rgb(0.98, 0.93, 0.78)}}
  ),
  pillarcoral: tree('Pillar coral', 'Dendrogyra cylindrus', 'dome', 1.2, 2.6, 0.9, evergreen([rgb(0.7, 0.55, 0.32), rgb(0.62, 0.54, 0.36)]),
    rgb(0.46, 0.35, 0.2)
  ),
  starcoral: tree('Mountainous star coral', 'Orbicella faveolata', 'dome', 0.9, 2.4, 1.6,
    evergreen([rgb(0.42, 0.48, 0.2), rgb(0.56, 0.42, 0.2), rgb(0.34, 0.44, 0.3)]), rgb(0.35, 0.3, 0.16)
  ),
  groovedbrain: tree('Grooved brain coral', 'Diploria labyrinthiformis', 'dome', 0.5, 1.2, 1.7,
    evergreen([rgb(0.66, 0.5, 0.2), rgb(0.5, 0.5, 0.22)]), rgb(0.4, 0.32, 0.16)
  ),
  fingercoral: tree('Finger coral', 'Porites porites', 'dome', 0.4, 0.8, 1.5,
    evergreen([rgb(0.62, 0.56, 0.44), rgb(0.52, 0.48, 0.58), rgb(0.64, 0.56, 0.26)]), rgb(0.4, 0.36, 0.28), {knobs: 1}
  ),
  firecoral: tree('Blade fire coral', 'Millepora complanata', 'dome', 0.4, 0.9, 1.3, evergreen(rgb(0.66, 0.46, 0.22)), rgb(0.44, 0.3, 0.14), {
    knobs: 1
  }),
  lettucecoral: tree('Lettuce coral', 'Agaricia agaricites', 'dome', 0.35, 0.8, 1.7,
    evergreen([rgb(0.6, 0.38, 0.2), rgb(0.55, 0.32, 0.36)]), rgb(0.4, 0.24, 0.14)
  ),
  /* and what bends: this sea has more of it than any other */
  purplefan: tree('Common sea fan', 'Gorgonia ventalina', 'fan', 0.8, 1.7, 1.1,
    evergreen([rgb(0.56, 0.26, 0.72), rgb(0.66, 0.36, 0.76), rgb(0.76, 0.64, 0.24)]), rgb(0.36, 0.16, 0.44)
  ),
  seaplume: tree('Purple sea plume', 'Antillogorgia bipinnata', 'fan', 0.8, 1.9, 0.9,
    evergreen([rgb(0.58, 0.38, 0.72), rgb(0.62, 0.52, 0.6)]), rgb(0.36, 0.2, 0.44)
  ),
  searod: tree('Black sea rod', 'Plexaura homomalla', 'fan', 0.6, 1.3, 1, evergreen([rgb(0.42, 0.3, 0.16), rgb(0.52, 0.42, 0.24)]),
    rgb(0.14, 0.09, 0.07)
  ),
  knobbyrod: tree('Knobby sea rod', 'Eunicea mammosa', 'fan', 0.5, 1.1, 1, evergreen([rgb(0.6, 0.5, 0.34), rgb(0.56, 0.42, 0.52)]),
    rgb(0.34, 0.26, 0.18)
  ),
  stovepipe: tree('Stove-pipe sponge', 'Aplysina archeri', 'dome', 0.7, 1.6, 0.6, evergreen([rgb(0.62, 0.36, 0.68), rgb(0.7, 0.46, 0.62)]),
    rgb(0.4, 0.22, 0.42)
  ),
  yellowtube: tree('Yellow tube sponge', 'Aplysina fistularis', 'dome', 0.4, 0.9, 0.9, evergreen(rgb(0.95, 0.78, 0.12)), rgb(0.7, 0.55, 0.1)),
  ropesponge: tree('Purple rope sponge', 'Aplysina cauliformis', 'fan', 0.6, 1.4, 0.8, evergreen(rgb(0.58, 0.28, 0.6)), rgb(0.36, 0.18, 0.4)),
  vasesponge: tree('Azure vase sponge', 'Callyspongia plicifera', 'dome', 0.3, 0.6, 1, evergreen([rgb(0.5, 0.56, 0.95), rgb(0.82, 0.5, 0.82)]),
    rgb(0.4, 0.36, 0.7)
  ),
  caribbarrel: tree('Caribbean barrel sponge', 'Xestospongia muta', 'dome', 1, 1.9, 0.95, evergreen(rgb(0.5, 0.3, 0.24)), rgb(0.32, 0.18, 0.14), {
    tall: 1
  }),
  condylactis: shrub('Giant Caribbean anemone', 'Condylactis gigantea', 0.25, 0.5, 1.8,
    evergreen([rgb(0.8, 0.72, 0.6), rgb(0.66, 0.76, 0.5)]), {trunk: rgb(0.8, 0.36, 0.3), solo: 0, cover: 0.3, lush: 1}
  )
};
export const LOW = {
  giantswordfern: grass('Giant sword fern', 'Nephrolepis biserrata', 0.7, 1.4),
  baybean: cushion('Bay bean', 'Canavalia rosea', 0.12, 0.26, rgb(0.82, 0.36, 0.62), null, 'shore'),
  beachspiderlily: flower('Beach spider lily', 'Hymenocallis latifolia', 0.4, 0.75, rgb(0.97, 0.97, 0.94), null, 'shore'),
  goldenrodsea: flower('Seaside goldenrod', 'Solidago sempervirens', 0.5, 1.1, rgb(0.95, 0.76, 0.1), null, 'shore', {spike: 1}),
  railroadvine: cushion('Railroad vine', 'Ipomoea pes-caprae', 0.12, 0.24, rgb(0.86, 0.34, 0.7), null, 'shore'),
  caribturtlegrass: grass('Turtle grass', 'Thalassia testudinum', 0.3, 0.65, {col: rgb(0.13, 0.4, 0.1), where: 'field'}),
  diadema: flower('Long-spined black urchin', 'Diadema antillarum', 0.2, 0.36, rgb(0.05, 0.04, 0.08), null, 'meadow'),
  cushionstar: flower('Cushion sea star', 'Oreaster reticulatus', 0.12, 0.2, rgb(0.9, 0.5, 0.14), null, 'meadow')
};
const ink = rgb(0.04, 0.04, 0.07),
  gold = rgb(0.99, 0.82, 0.08);
export const FAUNA = {
  /* fish in clouds over the coral */
  bluechromis: fish('Blue chromis', 'Azurina cyanea', 0.12, [90, 190], rgb(0.08, 0.32, 0.95), {
    col2: ink, belly: rgb(0.2, 0.5, 0.98), finc: rgb(0.08, 0.2, 0.7), tail: rgb(0.06, 0.1, 0.4), mk: [['s', 0.1, 0.82, 0.86, 0.14]], deep: 0.42,
    alt: [2, 6], speed: 0.6, hover: 1, rad: [4, 9], groups: [1, 3]
  }),
  creolewrasse: fish('Creole wrasse', 'Bodianus parrae', 0.22, [90, 200], rgb(0.3, 0.2, 0.72), {
    col2: rgb(0.86, 0.6, 0.5), belly: rgb(0.56, 0.4, 0.86), finc: rgb(0.34, 0.24, 0.72), tail: rgb(0.5, 0.36, 0.72),
    mk: [['h', 0.09, rgb(0.12, 0.06, 0.34)], ['s', 0.6, 0.84, -0.4, 0.26]], deep: 0.33, alt: [3, 8], speed: 0.9
  }),
  brownchromis: fish('Brown chromis', 'Azurina multilineata', 0.14, [60, 130], rgb(0.42, 0.42, 0.36), {
    col2: rgb(0.98, 0.94, 0.8), belly: rgb(0.62, 0.62, 0.52), finc: rgb(0.6, 0.55, 0.2), tail: rgb(0.7, 0.62, 0.2),
    mk: [['p', 1, 0.34, 0.76, 0.76, 0.86, 0.86]], deep: 0.42, alt: [2, 6], speed: 0.6, hover: 1, rad: [5, 9], groups: [1, 2]
  }),
  sergeantmajor: fish('Sergeant major', 'Abudefduf saxatilis', 0.15, [30, 70], rgb(0.72, 0.86, 0.84), {
    col2: ink, belly: rgb(0.9, 0.94, 0.94), finc: rgb(0.5, 0.56, 0.56),
    mk: [
      ['s', 0.22, 0.72, 0.76, 0.28, rgb(0.96, 0.86, 0.16)], ['b', 0.2, 0.26, 0.02], ['b', 0.33, 0.39, 0.02], ['b', 0.46, 0.52, 0.01],
      ['b', 0.59, 0.65, 0], ['b', 0.72, 0.76, 0]
    ],
    deep: 0.52, alt: [2, 5], speed: 0.6, hover: 1, rad: [5, 10], groups: [1, 3]
  }),
  bluehead: fish('Bluehead wrasse', 'Thalassoma bifasciatum', 0.13, [30, 80], rgb(0.98, 0.86, 0.1), {
    col2: ink, belly: rgb(0.97, 0.95, 0.82), finc: rgb(0.9, 0.84, 0.3), tail: rgb(0.86, 0.88, 0.6), mk: [['s', 0.06, 0.8, 0.1, 0.12]],
    deep: 0.24, alt: [1.5, 4], speed: 0.6, hover: 1, rad: [4, 8], groups: [1, 3]
  }),
  /* schools that hang in the shelter of the elkhorn by day */
  frenchgrunt: fish('French grunt', 'Haemulon flavolineatum', 0.2, [50, 120], rgb(0.98, 0.82, 0.2), {
    col2: rgb(0.5, 0.68, 0.82), belly: rgb(0.96, 0.9, 0.62), finc: rgb(0.99, 0.84, 0.14), tail: rgb(0.99, 0.82, 0.12),
    mk: [['s', 0.1, 0.8, 0.62, 0.06], ['s', 0.08, 0.8, 0.32, 0.06], ['d', 0.2, 0.1, 0.66, -0.2, 0.05], ['d', 0.2, -0.2, 0.6, -0.5, 0.05]],
    deep: 0.38, alt: [1.5, 3], speed: 0.4, hover: 1, rad: [4, 8], groups: [2, 3]
  }),
  bluegrunt: fish('Bluestriped grunt', 'Haemulon sciurus', 0.3, [14, 40], rgb(0.98, 0.78, 0.14), {
    col2: rgb(0.16, 0.5, 0.95), belly: rgb(0.98, 0.86, 0.3), finc: rgb(0.96, 0.8, 0.2), tail: rgb(0.16, 0.14, 0.12),
    mk: [['s', 0.04, 0.8, 0.72, 0.06], ['s', 0.03, 0.82, 0.42, 0.06], ['s', 0.04, 0.82, 0.12, 0.06], ['s', 0.06, 0.8, -0.18, 0.06], ['s', 0.1, 0.74, -0.46, 0.05]],
    deep: 0.38, alt: [1.5, 3], speed: 0.4, hover: 1, rad: [4, 7], groups: [1, 2]
  }),
  yellowtailsnapper: fish('Yellowtail snapper', 'Ocyurus chrysurus', 0.4, [16, 45], rgb(0.5, 0.62, 0.86), {
    col2: gold, belly: rgb(0.92, 0.86, 0.88), finc: gold, tail: gold, mk: [['s', 0.04, 0.84, 0.12, 0.17], ['p', 8, 0.12, 0.25, 0.7, 0.55, 0.85]],
    deep: 0.3, alt: [3, 7], speed: 0.8, groups: [1, 2]
  }),
  schoolmaster: fish('Schoolmaster snapper', 'Lutjanus apodus', 0.35, [12, 34], rgb(0.72, 0.62, 0.44), {
    col2: rgb(0.94, 0.88, 0.76), belly: rgb(0.9, 0.82, 0.68), finc: rgb(0.99, 0.82, 0.12), tail: rgb(0.99, 0.8, 0.1),
    mk: [['b', 0.3, 0.33, 0.02], ['b', 0.4, 0.43, 0.02], ['b', 0.5, 0.53, 0.01], ['b', 0.6, 0.63, 0], ['b', 0.7, 0.73, 0]], deep: 0.36,
    alt: [1.5, 3], speed: 0.4, hover: 1, rad: [4, 7], groups: [1, 2]
  }),
  atlanticbluetang: fish('Atlantic blue tang', 'Acanthurus coeruleus', 0.23, [20, 60], rgb(0.1, 0.24, 0.8), {
    belly: rgb(0.16, 0.36, 0.88), finc: rgb(0.14, 0.3, 0.92), tail: rgb(0.12, 0.26, 0.8),
    mk: [['p', 1, 0.12, 0.8, 0.8, 0, 0, rgb(0.98, 0.95, 0.7)]], deep: 0.6, alt: [2, 5], speed: 0.8, groups: [1, 3]
  }),
  /* by ones and twos */
  queenangel: fish('Queen angelfish', 'Holacanthus ciliaris', 0.38, [1, 2], rgb(0.2, 0.6, 0.86), {
    col2: gold, belly: rgb(0.5, 0.76, 0.6), finc: rgb(0.24, 0.5, 0.98), tail: gold,
    mk: [['h', 0.12], ['p', 20, 0.06, 0.26, 0.8, -0.7, 0.7], ['p', 1, 0.2, 0.2, 0.2, 0.86, 0.86, rgb(0.06, 0.14, 0.6)]], deep: 0.56,
    alt: [1.5, 4], speed: 0.6, hover: 1, rad: [6, 11], groups: [2, 3]
  }),
  frenchangel: fish('French angelfish', 'Pomacanthus paru', 0.38, [2, 2], rgb(0.09, 0.1, 0.13), {
    col2: rgb(0.98, 0.84, 0.16), belly: rgb(0.14, 0.15, 0.18), finc: rgb(0.1, 0.1, 0.13), tail: rgb(0.1, 0.1, 0.13),
    mk: [['p', 34, 0.05, 0.26, 0.82, -0.75, 0.75], ['h', 0.05, rgb(0.8, 0.82, 0.86)]], deep: 0.64, alt: [1.5, 4], speed: 0.5, hover: 1,
    rad: [6, 11], groups: [2, 3]
  }),
  rockbeauty: fish('Rock beauty', 'Holacanthus tricolor', 0.22, [1, 2], ink, {
    col2: gold, belly: rgb(0.08, 0.08, 0.1), finc: rgb(0.98, 0.76, 0.08), tail: gold, mk: [['b', 0.0, 0.3, 0.02], ['r', 0.84]], deep: 0.54,
    alt: [1.5, 3], speed: 0.5, hover: 1, rad: [5, 9], groups: [1, 3]
  }),
  foureye: fish('Foureye butterflyfish', 'Chaetodon capistratus', 0.12, [2, 2], rgb(0.9, 0.9, 0.84), {
    col2: ink, belly: rgb(0.96, 0.95, 0.9), finc: rgb(0.95, 0.88, 0.5), tail: rgb(0.92, 0.9, 0.84),
    mk: [['b', 0.12, 0.16, 0.02], ['p', 1, 0.24, 0.74, 0.74, 0.35, 0.35]], deep: 0.62, alt: [1.5, 3], speed: 0.5, hover: 1, rad: [4, 8],
    groups: [2, 4]
  }),
  queentrigger: fish('Queen triggerfish', 'Balistes vetula', 0.45, [1, 2], rgb(0.24, 0.52, 0.6), {
    col2: rgb(0.1, 0.4, 0.95), belly: rgb(0.96, 0.76, 0.3), finc: rgb(0.3, 0.6, 0.86), tail: rgb(0.24, 0.5, 0.84),
    mk: [['d', 0.02, -0.1, 0.24, -0.42, 0.06], ['d', 0.04, 0.1, 0.24, -0.2, 0.05], ['b', 0.8, 0.84, 0]], deep: 0.52, alt: [2, 5], speed: 0.6,
    hover: 1, rad: [8, 14], groups: [1, 2]
  }),
  stoplight: fish('Stoplight parrotfish', 'Sparisoma viride', 0.45, [1, 3], rgb(0.1, 0.66, 0.5), {
    col2: rgb(0.98, 0.6, 0.62), belly: rgb(0.3, 0.76, 0.66), finc: rgb(0.96, 0.6, 0.56), tail: rgb(0.2, 0.7, 0.66),
    mk: [['s', 0.02, 0.2, -0.05, 0.12], ['p', 1, 0.16, 0.8, 0.8, 0, 0, gold], ['p', 14, 0.05, 0.3, 0.7, -0.2, 0.7, rgb(0.16, 0.76, 0.62)]],
    deep: 0.38, alt: [1.5, 4], speed: 0.7, groups: [2, 3]
  }),
  midnightparrot: fish('Midnight parrotfish', 'Scarus coelestinus', 0.65, [4, 10], rgb(0.04, 0.1, 0.36), {
    col2: rgb(0.2, 0.56, 0.98), belly: rgb(0.08, 0.2, 0.5), finc: rgb(0.06, 0.16, 0.5), tail: rgb(0.06, 0.14, 0.44),
    mk: [['h', 0.05], ['p', 14, 0.06, 0.24, 0.8, -0.4, 0.7]], deep: 0.36, alt: [2, 4], speed: 0.8, groups: [1, 1]
  }),
  spanishhogfish: fish('Spanish hogfish', 'Bodianus rufus', 0.3, [1, 2], gold, {
    col2: rgb(0.42, 0.14, 0.62), belly: rgb(0.99, 0.86, 0.2), finc: gold, tail: gold, mk: [['s', 0.06, 0.56, 0.62, 0.62]], deep: 0.32,
    alt: [1.5, 4], speed: 0.6, hover: 1, rad: [5, 10], groups: [1, 3]
  }),
  nassau: fish('Nassau grouper', 'Epinephelus striatus', 0.7, [1, 1], rgb(0.72, 0.6, 0.46), {
    col2: rgb(0.3, 0.2, 0.14), belly: rgb(0.86, 0.78, 0.66), finc: rgb(0.56, 0.44, 0.32),
    mk: [['b', 0.24, 0.31, 0.04], ['b', 0.39, 0.46, 0.03], ['b', 0.54, 0.61, 0.02], ['b', 0.69, 0.75, 0.01], ['m', 1, 0.12, 0.81, 0.81, 0.7, 0.7, 1, 1.2], ['d', 0.02, 0, 0.26, 0.8, 0.09]],
    deep: 0.36, alt: [1.5, 3], speed: 0.5, hover: 1, rad: [5, 9], groups: [1, 3]
  }),
  greatbarracuda: fish('Great barracuda', 'Sphyraena barracuda', 1.1, [1, 3], rgb(0.5, 0.56, 0.6), {
    col2: rgb(0.2, 0.24, 0.28), belly: rgb(0.88, 0.9, 0.9), mk: [['v', 14, 0.2, 0.8], ['p', 6, 0.12, 0.45, 0.82, -0.6, -0.3]], deep: 0.15,
    alt: [4, 9], speed: 0.7, groups: [1, 2]
  }),
  horseeye: fish('Horse-eye jack', 'Caranx latus', 0.55, [30, 80], rgb(0.6, 0.66, 0.7), {
    col2: rgb(0.86, 0.88, 0.88), finc: rgb(0.7, 0.7, 0.4), tail: rgb(0.96, 0.82, 0.16), deep: 0.32, alt: [4, 10], speed: 1.2
  }),
  reefsquid: fish('Caribbean reef squid', 'Sepioteuthis sepioidea', 0.2, [6, 12], rgb(0.76, 0.6, 0.56), {
    col2: rgb(0.95, 0.88, 0.84), belly: rgb(0.92, 0.86, 0.84), finc: rgb(0.86, 0.78, 0.8), mk: [['p', 16, 0.08, 0.3, 0.9, -0.2, 0.8]], deep: 0.3,
    alt: [2, 5], speed: 0.3, hover: 1, rad: [3, 6], groups: [1, 1]
  }),
  caribreefshark: fish('Caribbean reef shark', 'Carcharhinus perezii', 2.1, [1, 2], rgb(0.42, 0.43, 0.42), {
    col2: rgb(0.86, 0.85, 0.8), deep: 0.19, alt: [2, 6], speed: 0.8, groups: [1, 1]
  }),
  nurseshark: fish('Nurse shark', 'Ginglymostoma cirratum', 2.3, [1, 1], rgb(0.56, 0.4, 0.26), {
    col2: rgb(0.72, 0.58, 0.42), deep: 0.17, alt: [1, 2], speed: 0.5, groups: [1, 1]
  }),
  southernstingray: glider('Southern stingray', 'Hypanus americanus', 1.2, [1, 2], rgb(0.36, 0.33, 0.27), {
    belly: rgb(0.92, 0.9, 0.86), alt: [1, 2.5], groups: [1, 2]
  }),
  whitespotted: glider('Whitespotted eagle ray', 'Aetobatus narinari', 1.8, [2, 5], rgb(0.1, 0.12, 0.18), {
    belly: rgb(0.92, 0.92, 0.9), spots: rgb(0.92, 0.92, 0.9), alt: [4, 8]
  }),
  /* the birds of its shores */
  brownbooby: flock('Brown booby', 'Sula leucogaster', 1.45, [4, 10], rgb(0.2, 0.14, 0.1), {
    under: rgb(0.9, 0.9, 0.88), bill: rgb(0.86, 0.8, 0.5), glide: 0.6, alt: [6, 16], needs: 'sea'
  }),
  royaltern: flock('Royal tern', 'Thalasseus maximus', 1.3, [6, 16], rgb(0.72, 0.74, 0.77), {
    under: rgb(0.95, 0.95, 0.94), head: rgb(0.06, 0.06, 0.06), tailc: rgb(0.95, 0.95, 0.94), bill: rgb(0.96, 0.45, 0.08), tip: rgb(0.3, 0.31, 0.33),
    glide: 0.35, alt: [6, 16], needs: 'sea'
  }),
  whitetailtropic: flock('White-tailed tropicbird', 'Phaethon lepturus', 0.93, [2, 6], rgb(0.97, 0.97, 0.96), {
    bill: rgb(0.95, 0.6, 0.1), tip: rgb(0.08, 0.08, 0.08), glide: 0.35, alt: [10, 24], needs: 'sea'
  }),
  roseate: wader('Roseate spoonbill', 'Platalea ajaja', 0.8, [4, 10], rgb(0.96, 0.6, 0.68), {
    col2: rgb(0.96, 0.92, 0.9), legc: rgb(0.7, 0.2, 0.24), two: 'neck', bill: rgb(0.6, 0.62, 0.56), groups: [1, 1]
  }),
  tricolored: wader('Tricolored heron', 'Egretta tricolor', 0.65, [1, 3], rgb(0.3, 0.36, 0.5), {
    col2: rgb(0.93, 0.92, 0.9), legc: rgb(0.7, 0.62, 0.3), two: 'belly', bill: rgb(0.7, 0.6, 0.3), groups: [1, 2]
  })
};

/* what an island here has in place of the lists of its region (tropical in nature.js) */
export const OWN = {
  titles: {coast: 'Palm shore', island: 'Caribbean island', bay: 'Caribbean bay', archipelago: 'Caribbean cays'},
  trees: [
    'coconut', 'royalpalm', 'thatchpalm', 'seagrape', 'gumbolimbo', 'geiger', 'pinktrumpet', 'lignumvitae', 'buttonwood',
    'mahogany'
  ],
  treeN: [6, 8],
  shrubs: ['redmangrove', 'hibiscus', 'frangipani', 'cocoplum', 'baycedar', 'sealavender', 'buttonsage'],
  low: [
    'beachgrass', 'giantswordfern', 'railroadvine', 'beachspiderlily', 'goldenrodsea', 'baybean', 'seapurslane', 'seaoxeye',
    'wildheliconia', 'porterweed', 'creepingoxeye'
  ],
  fauna: [
    'pelican', 'frigatebird', 'amflamingo', 'egret', 'dolphin', 'humpback', 'brownbooby', 'royaltern', 'whitetailtropic', 'sootytern',
    'noddy', 'roseate', 'tricolored', 'osprey', 'spinner', 'bulldogbat'
  ],
  faunaN: [8, 11],
  smallLife: [
    'laughinggull', 'sandwichtern', 'whitecrownedpigeon', 'caribbeanmartin', 'whiteibis', 'blackneckedstilt', 'willet', 'turnstone',
    'greatblue', 'snowyegret', 'yellowcrowned', 'bahamapintail'
  ]
};

/* THE SEA: as `reef` of tropical in nature.js, where every name in it is said */
export const REEF = {
  depth: [1.6, 9],
  /* which of them go on down the slope, and how gladly (the others: little) */
  deep: {starcoral: 1.6, lettucecoral: 1.5, seaplume: 1.4, caribbarrel: 1.6, stovepipe: 1.2, purplefan: 0.8},
  trees: ['elkhorn', 'caribstaghorn', 'pillarcoral', 'starcoral', 'groovedbrain', 'fingercoral', 'firecoral', 'lettucecoral', 'purplefan', 'seaplume'],
  treeN: [7, 9],
  between: [
    ['purplefan', 1.7], ['seaplume', 1.5], ['searod', 1], ['knobbyrod', 0.8], ['stovepipe', 0.5], ['yellowtube', 0.6], ['ropesponge', 0.5],
    ['vasesponge', 0.5], ['caribbarrel', 0.12], ['condylactis', 0.4], ['corallinepink', 0.9], ['halimeda', 0.8], ['diadema', 0.35],
    ['cushionstar', 0.12]
  ],
  meadow: 'caribturtlegrass',
  fauna: ['caribreefshark', 'greenturtle', 'whitespotted', 'southernstingray', 'greatbarracuda'],
  faunaN: [4, 5],
  shoals: [
    'atlanticbluetang', 'stoplight', 'creolewrasse', 'bluechromis', 'sergeantmajor', 'frenchgrunt', 'yellowtailsnapper', 'midnightparrot'
  ],
  shoalN: [5, 7],
  garden: [
    [['bluechromis', 'creolewrasse', 'brownchromis', 'bluehead'], [8, 10]], [['frenchgrunt', 'bluegrunt', 'schoolmaster'], [6, 8]],
    [['sergeantmajor', 'yellowtailsnapper', 'horseeye'], [2, 3]], [['atlanticbluetang', 'reefsquid'], [2, 3]],
    [['queenangel', 'frenchangel', 'rockbeauty', 'foureye', 'spanishhogfish'], [10, 12]],
    [['stoplight', 'queentrigger', 'nassau', 'midnightparrot'], [7, 9]],
    [['hawksbill', 'nurseshark', 'southernstingray', 'whitespotted', 'greatbarracuda'], [3, 4]],
    [['blackbarsoldier', 'longspinesquirrel'], [6, 8]]
  ]
};
export const LORE = `
Royal palm: The smooth grey trunk looks like poured concrete. One old leaf can weigh as much as a small child.
Thatch palm: Its round leaves roofed houses all over the Caribbean. It grows slowly on bare coral rock.
Sea grape: Its leaves are round as plates, and people have written letters on them. The purple fruit makes a good jelly.
Gumbo-limbo: The red bark peels like sunburnt skin, so it is called the tourist tree. A branch stuck in the ground takes root.
Geiger tree: The leaves are rough as sandpaper, and were used so. Hummingbirds come to its orange flowers.
Pink trumpet tree: It often drops its leaves before it flowers, and then the whole crown is pink. The petals lie under it like snow.
Lignum vitae: Its wood is so heavy that it sinks. Ships' propeller shafts used to turn in bearings made of it.
White frangipani: It smells strongest at night, for the hawkmoths. They find no nectar, but carry its pollen all the same.
Coco plum: Its roots hold the dunes together. The seeds are so oily that they were strung on sticks and burnt as candles.
Red mangrove: It walks out into the sea on arching roots. Its seedlings float away and stand up where they strand.
Elkhorn coral: It can grow ten centimetres in a year, and once built whole reef crests. Since the 1980s nearly all of it has been lost.
Caribbean staghorn coral: A piece that a storm breaks off can grow on where it falls. Reef gardeners use that to plant new thickets.
Pillar coral: Almost alone among stony corals it feeds by day, and then looks furry. It is now one of the rarest corals here.
Mountainous star coral: It grows about a centimetre in a year. A colony as large as a car is centuries old.
Grooved brain coral: Its ridges have a furrow of their own on top. All its folds are one row of mouths after another.
Finger coral: Brittle stars, worms and small fish live between its fingers. Parrotfish like to bite off the tips.
Blade fire coral: It is no true coral but a kin of the jellyfish. Whoever touches it will not do so twice.
Lettuce coral: Its thin leaves catch the weak light of deep water. In the shallows it grows as small upright ruffles.
Common sea fan: It stands square to the swell, so that the water passes through its net. The flamingo tongue snail grazes on it.
Purple sea plume: Its feathers sway with every wave. A close relative gives a substance that calms the skin and is used in creams.
Black sea rod: It is black inside its brown coat of animals. Few fish eat it, as it tastes of its own medicine.
Knobby sea rod: Every knob is a small cup into which an animal can draw back. At night all of them reach out.
Stove-pipe sponge: It pumps water through its walls and out at the top. Gobies and brittle stars live inside the pipes.
Yellow tube sponge: It turns black within the hour when it is taken from the water. Hawksbills eat such sponges.
Purple rope sponge: Tiny yellow anemones often live in its skin. Storms break it, and every piece grows on.
Azure vase sponge: It glows a pale blue in the light of the depths. No one is quite sure why.
Caribbean barrel sponge: The largest are thought to be over two thousand years old. They are called the redwoods of the reef.
Giant Caribbean anemone: Cleaner shrimps live among its arms and wave to passing fish. It can creep slowly to a better place.
Giant sword fern: It hangs from palm trunks and fills wet hollows. A frond may be longer than a man is tall.
Bay bean: Its seeds drift across oceans and sprout where they strand. It holds the sand of beaches all round the tropics.
Beach spider lily: The flower opens at dusk and smells of vanilla. A web of white joins its long narrow petals.
Seaside goldenrod: It stands spray and sand that kill other flowers. Migrating butterflies fill up on it in autumn.
Railroad vine: One runner can cross thirty metres of beach. Its seeds float across oceans.
Turtle grass: Green turtles crop it into lawns and come back for the fresh tips. A meadow may be thousands of years old.
Long-spined black urchin: In 1983 a disease killed nearly all of them, and seaweed grew over the reefs. They are slowly coming back.
Cushion sea star: It can be half a metre across. It eats by pushing its stomach out over the sand.
Blue chromis: It hangs over the coral picking plankton, and dives into it as one when a shadow passes.
Creole wrasse: In the afternoon long purple streams of them pour down the reef edge. Each starts life female.
Brown chromis: It holds its place in the current all day and snaps at drifting food. The pale spot by its tail shows in every light.
Sergeant major: The father guards a purple patch of eggs. He turns dark blue while he does so.
Bluehead wrasse: The yellow ones are the young and the females. If the blue-headed male is gone, the largest turns into him in days.
French grunt: By day it rests in golden schools under the elkhorn. At dusk all swim out along the same roads to the seagrass.
Bluestriped grunt: Grunts grind their teeth, and that is the sound they are named for. Two may push open mouths together in a quarrel.
Yellowtail snapper: It feeds up in the open water, unlike other snappers. The young hide in the seagrass.
Schoolmaster snapper: The young grow up between mangrove roots, and move to the reef once they are large.
Atlantic blue tang: The young are bright yellow all over. Schools of them graze together, too many for a damselfish to chase.
Queen angelfish: It wears a crown: a blue-ringed spot on its forehead. It eats almost nothing but sponges.
French angelfish: A pair stays together, often for life. The young clean other fish.
Rock beauty: It is shy and curious at once, and always near its own hole in the reef. Sponges are its food.
Foureye butterflyfish: The false eye near the tail makes a hunter strike at the wrong end. They live in pairs.
Queen triggerfish: It blows water under a sea urchin to turn it over, and bites the soft side. It can lock its spine upright.
Stoplight parrotfish: It bites off coral and seaweed and passes sand, many kilos of it a year. The females are red and brown.
Midnight parrotfish: It roams the reef in small bands, with its teeth of bright blue-green. It sleeps between the corals.
Spanish hogfish: The young clean larger fish, which wait in line for it. The grown ones crack crabs and urchins.
Nassau grouper: At the full moon of winter thousands used to gather at one spot to spawn. That made them easy to catch.
Great barracuda: It hangs still in the water and then strikes at some fifty kilometres an hour. It follows divers out of curiosity.
Horse-eye jack: Its large eyes serve it well at dusk, when it hunts. By day the school circles slowly off the reef.
Caribbean reef squid: They talk in colours, and one can show one message on its left side and another on its right.
Caribbean reef shark: It sometimes lies quite still on the floor of a cave. It keeps the reef's other hunters on the move.
Nurse shark: It lies on the sand by day, often several in a heap. It sucks its prey out of holes with a loud smack.
Southern stingray: It buries itself until only its eyes show. It feels its food in the sand with its mouth and nose.
Whitespotted eagle ray: It digs up shellfish with its flat snout and cracks them. Now and then one leaps clear of the water.
Brown booby: It folds its wings and plunges for flying fish. Both parents warm the eggs with their feet.
Royal tern: Its chicks gather in one large crowd on the beach. Each parent knows the voice of its own.
White-tailed tropicbird: Its two tail streamers are longer than its body. On land it can hardly walk.
Roseate spoonbill: It swings its bill from side to side and snaps shut on what it feels. Its pink comes from the shrimps it eats.
Tricolored heron: It hunts at a run, with wings half open. It wades deeper than the other small herons.
`;
