// THE STEPPE OF KAZAKHSTAN, between the Tobol and the Irtysh: a region of its own (REGION). An ocean of grass, without a
// tree from one edge to the other but for a grove of birch where the land lies higher or a river runs. Four seasons, and
// each another picture: in spring wild tulips by the million over fresh green and grey wormwood; in early summer the
// feather grass in flower, long silver plumes that go over with every puff of the wind (silk, in herbs.js and paint.js);
// in autumn straw, and the salt lakes with a crimson rim of glasswort (where 'rim', in paint.js); in winter a thin hard
// snow with the dry stalks standing through it. Far from any sea. nature.js takes its kinds up into the catalogue. Where
// each kind was looked up: docs/RANGES.md.
import {
  rgb, tree, shrub, evergreen, deciduous, cushion, flower, grass, quad, wader, swimmer, flock, soarer
} from './kinds.js';

const STRAW = rgb(0.68, 0.53, 0.27),
  SILVER = rgb(0.9, 0.87, 0.76),
  dog = {nograze: 1, brush: 1, len: 1.4, deep: 0.42, leg: 0.55, neck: 0.32, na: 0.4, head: 0.38};
export const FLORA = {
  oleaster: tree('Russian olive', 'Elaeagnus angustifolia', 'round', 4, 7, 0.85,
    {spring: rgb(0.52, 0.56, 0.42), summer: rgb(0.44, 0.49, 0.38), autumn: rgb(0.55, 0.52, 0.36), winter: 0},
    rgb(0.15, 0.1, 0.08), {silver: 1, bank: 0.3, e: [0.8, 3]}
  ),
  /* the shrubs */
  dwarfalmond: shrub('Dwarf Russian almond', 'Prunus tenella', 0.6, 1.3, 1.1,
    deciduous(rgb(0.16, 0.27, 0.08), rgb(0.62, 0.36, 0.1)), {solo: 0.8, bloom: {spring: rgb(0.94, 0.42, 0.6)}}
  ),
  steppespirea: shrub('Steppe spirea', 'Spiraea hypericifolia', 0.6, 1.3, 1.15,
    deciduous(rgb(0.2, 0.28, 0.11), rgb(0.6, 0.32, 0.12)), {solo: 0.8, bloom: {spring: rgb(0.95, 0.94, 0.86)}}
  ),
  peashrub: shrub('Steppe peashrub', 'Caragana frutex', 0.7, 1.6, 0.95,
    deciduous(rgb(0.21, 0.31, 0.09), rgb(0.72, 0.56, 0.16)), {solo: 0.8, bloom: {spring: rgb(0.97, 0.79, 0.12)}}
  ),
  saltcedar: shrub('Saltcedar', 'Tamarix ramosissima', 1.4, 3, 0.95,
    deciduous(rgb(0.3, 0.38, 0.25), rgb(0.66, 0.45, 0.18)), {solo: 1.4, bloom: {summer: rgb(0.86, 0.5, 0.62)}, e: [0.7, 2.6]}
  ),
  tatarhoneysuckle: shrub('Tatarian honeysuckle', 'Lonicera tatarica', 1.2, 2.6, 0.95,
    deciduous(rgb(0.16, 0.27, 0.1), rgb(0.62, 0.46, 0.14)), {solo: 0.8, bloom: {spring: rgb(0.93, 0.58, 0.68)}}
  )
};
/* silk: this grass carries its long plumes, of that colour, and the land where it stands has a sheen of them; only as it
   flowers. tints: a flower that comes in several colours, the second of them leading in patches of its own; edges: the
   colour toward the tips of the petals, for each of those (0: none); crowd: so many clumps to a step of the ground;
   touches: the ground under it stays green, with single strokes full of the flower's colour */
export const LOW = {
  feathergrass: grass('European feather grass', 'Stipa pennata', 0.45, 0.85, {silk: SILVER, crowd: 2, shift: {
    spring: {silk: 0}, autumn: {silk: 0}, winter: {silk: 0}
  }}),
  lessingfeather: grass("Lessing's feather grass", 'Stipa lessingiana', 0.35, 0.65, {silk: rgb(0.86, 0.85, 0.72), crowd: 2, shift: {
    spring: {silk: 0}, autumn: {silk: 0}, winter: {silk: 0}
  }}),
  tyrsa: grass('Tyrsa', 'Stipa capillata', 0.4, 0.85),
  valaisfescue: grass('Valais fescue', 'Festuca valesiaca', 0.2, 0.45, {
    col: {all: rgb(0.36, 0.42, 0.24), summer: rgb(0.5, 0.5, 0.29), autumn: rgb(0.62, 0.5, 0.27)}
  }),
  wormwood: cushion('Austrian wormwood', 'Artemisia austriaca', 0.22, 0.42, {
    spring: rgb(0.5, 0.55, 0.46), summer: rgb(0.52, 0.55, 0.45), autumn: rgb(0.5, 0.36, 0.26), winter: rgb(0.36, 0.27, 0.2), all: STRAW
  }, null, 'field', {tint: 0.42}),
  saltwormwood: cushion('Salt wormwood', 'Artemisia nitrosa', 0.2, 0.42, {
    spring: rgb(0.44, 0.5, 0.42), summer: rgb(0.45, 0.48, 0.42), autumn: rgb(0.47, 0.23, 0.29), winter: rgb(0.33, 0.22, 0.2), all: STRAW
  }, null, 'field', {tint: 0.4, rare: 0.02}),
  glasswort: cushion('Glasswort', 'Salicornia perennans', 0.12, 0.3, {
    all: rgb(0.24, 0.4, 0.13), autumn: rgb(0.66, 0.05, 0.13)
  }, ['summer', 'autumn'], 'rim', {tint: 0.8}),
  schrenktulip: flower("Schrenck's tulip", 'Tulipa suaveolens', 0.2, 0.4, rgb(0.84, 0.07, 0.03), ['spring'], 'field', {
    tint: 0.5, rare: -0.07, crowd: 4, touches: 1,
    tints: [
      rgb(0.86, 0.035, 0.025), rgb(0.98, 0.76, 0.06), rgb(0.95, 0.92, 0.82), rgb(0.88, 0.1, 0.03), rgb(0.9, 0.34, 0.3), rgb(0.97, 0.8, 0.2)
    ],
    edges: [0, 0, 0, rgb(0.98, 0.76, 0.1), rgb(0.96, 0.8, 0.7), rgb(0.9, 0.2, 0.04)]
  }),
  whitetulip: flower('White steppe tulip', 'Tulipa patens', 0.12, 0.24, rgb(0.95, 0.94, 0.88), ['spring'], 'meadow'),
  scariousiris: flower('Scarious iris', 'Iris scariosa', 0.15, 0.32, rgb(0.42, 0.2, 0.66), ['spring'], 'field', {tint: 0.16, rare: 0.05}),
  volgaadonis: flower('Volga adonis', 'Adonis volgensis', 0.15, 0.32, rgb(0.98, 0.84, 0.06), ['spring'], 'meadow'),
  steppepasque: flower('Eastern pasqueflower', 'Pulsatilla patens', 0.12, 0.28, rgb(0.5, 0.36, 0.78), ['spring'], 'meadow'),
  steppesage: flower('Steppe sage', 'Salvia stepposa', 0.3, 0.6, rgb(0.34, 0.2, 0.72), ['summer'], 'field', {spike: 1, tint: 0.14, rare: 0.03}),
  tuberoussage: flower('Tuberous Jerusalem sage', 'Phlomoides tuberosa', 0.6, 1.2, rgb(0.78, 0.4, 0.66), ['summer'], 'meadow', {spike: 1}),
  ladysbedstraw: flower("Lady's bedstraw", 'Galium verum', 0.3, 0.7, rgb(0.95, 0.82, 0.12), ['summer'], 'meadow', {spike: 1}),
  tatargoniolimon: flower('Showy statice', 'Goniolimon speciosum', 0.2, 0.45, rgb(0.78, 0.5, 0.74), ['summer', 'autumn'], 'meadow'),
  tatariandaisy: flower('Tatarian aster', 'Galatella tatarica', 0.25, 0.5, rgb(0.62, 0.46, 0.84), ['autumn'], 'meadow')
};
/* the rest as nature.js has it over its FAUNA */
export const FAUNA = {
  /* nose: it hangs down over the mouth, blown up like a short trunk (beasts.js); wint: its coat in winter */
  saiga: quad('Saiga antelope', 'Saiga tatarica', 0.72, [10, 22], 'meadow', rgb(0.58, 0.44, 0.28), rgb(0.88, 0.84, 0.76), {
    horn: 1, pale: 1, len: 1.16, deep: 0.51, leg: 0.53, neck: 0.34, na: 0.2, head: 0.41, groups: [1, 3], spread: 1.3,
    wint: rgb(0.86, 0.82, 0.74), legc: rgb(0.76, 0.62, 0.44)
  }),
  takhi: quad("Przewalski's horse", 'Equus ferus przewalskii', 1.32, [4, 8], 'meadow', rgb(0.6, 0.4, 0.2), rgb(0.8, 0.64, 0.42), {
    len: 1.2, deep: 0.52, neck: 0.46, na: 0.68, head: 0.45, mane: rgb(0.06, 0.045, 0.035), tail: 1, muz: rgb(0.86, 0.79, 0.68),
    ring: rgb(0.74, 0.58, 0.38), legc: rgb(0.09, 0.065, 0.05), stockings: 1, upright: 1, seldom: 0.45
  }),
  corsac: quad('Corsac fox', 'Vulpes corsac', 0.3, [1, 2], 'meadow', rgb(0.6, 0.47, 0.32), rgb(0.82, 0.76, 0.64), {
    ...dog, len: 1.55, hunt: 1, mouse: 1, groups: [1, 1], shift: {winter: {coat: rgb(0.7, 0.62, 0.5)}}
  }),
  bobak: quad('Bobak marmot', 'Marmota bobak', 0.2, [4, 10], 'meadow', rgb(0.6, 0.45, 0.25), rgb(0.72, 0.56, 0.32), {
    len: 2.1, deep: 0.82, leg: 0.2, neck: 0.1, na: 0.3, head: 0.5, thick: 1, muz: rgb(0.34, 0.24, 0.15), burrow: 0.17, groups: [1, 3]
  }),
  demoiselle: wader('Demoiselle crane', 'Grus virgo', 0.92, [2, 10], rgb(0.58, 0.61, 0.66), {
    col2: rgb(0.06, 0.06, 0.07), legc: rgb(0.08, 0.08, 0.08), bustle: 1, hab: 'meadow', groups: [1, 2], two: 'neck',
    tuft: rgb(0.95, 0.95, 0.94), bib: rgb(0.06, 0.06, 0.07), bill: rgb(0.62, 0.56, 0.4), prim: rgb(0.2, 0.21, 0.24)
  }),
  littlebustard: wader('Little bustard', 'Tetrax tetrax', 0.42, [3, 9], rgb(0.6, 0.47, 0.31), {
    col2: rgb(0.95, 0.94, 0.91), legc: rgb(0.6, 0.56, 0.36), hab: 'meadow', groups: [1, 2], two: 'belly', neckc: rgb(0.05, 0.05, 0.05),
    collar: rgb(0.95, 0.95, 0.93), cheek: rgb(0.45, 0.47, 0.5), bill: rgb(0.4, 0.4, 0.38), fleck: rgb(0.16, 0.11, 0.07)
  }),
  sociablelapwing: wader('Sociable lapwing', 'Vanellus gregarius', 0.29, [3, 9], rgb(0.56, 0.49, 0.41), {
    col2: rgb(0.13, 0.08, 0.06), legc: rgb(0.08, 0.08, 0.08), hab: 'meadow', groups: [1, 2], two: 'belly', crown: rgb(0.06, 0.05, 0.05),
    cheek: rgb(0.95, 0.9, 0.78), bill: rgb(0.06, 0.06, 0.06)
  }),
  dalmatianpelican: swimmer('Dalmatian pelican', 'Pelecanus crispus', 1.7, [3, 9], rgb(0.86, 0.87, 0.88), {
    col2: rgb(0.9, 0.9, 0.9), back: rgb(0.8, 0.81, 0.83), prim: rgb(0.1, 0.1, 0.11), bill: rgb(0.45, 0.46, 0.48),
    pouch: rgb(0.95, 0.42, 0.1), cheek: rgb(0.86, 0.82, 0.76), crest: rgb(0.92, 0.92, 0.91), feet: rgb(0.3, 0.31, 0.34)
  }),
  ruddyshelduck: swimmer('Ruddy shelduck', 'Tadorna ferruginea', 0.64, [2, 8], rgb(0.76, 0.36, 0.09), {
    col2: rgb(0.88, 0.68, 0.44), neckc: rgb(0.8, 0.5, 0.22), breast: rgb(0.76, 0.36, 0.09), back: rgb(0.74, 0.36, 0.1),
    prim: rgb(0.04, 0.045, 0.05), stern: rgb(0.05, 0.05, 0.055), bill: rgb(0.05, 0.05, 0.05), feet: rgb(0.07, 0.07, 0.07)
  }),
  whiteheadedduck: swimmer('White-headed duck', 'Oxyura leucocephala', 0.45, [3, 9], rgb(0.44, 0.24, 0.12), {
    col2: rgb(0.95, 0.95, 0.93), breast: rgb(0.36, 0.16, 0.07), back: rgb(0.46, 0.28, 0.16), prim: rgb(0.3, 0.2, 0.13),
    crown: rgb(0.04, 0.04, 0.04), bill: rgb(0.26, 0.5, 0.82), feet: rgb(0.2, 0.2, 0.2),
    fem: rgb(0.36, 0.25, 0.17), femh: rgb(0.42, 0.31, 0.23), femb: rgb(0.2, 0.2, 0.21)
  }),
  pallasgull: flock("Pallas's gull", 'Ichthyaetus ichthyaetus', 1.6, [4, 12], rgb(0.68, 0.7, 0.74), {
    under: rgb(0.95, 0.95, 0.94), head: rgb(0.05, 0.05, 0.055), tailc: rgb(0.95, 0.95, 0.94), flightu: rgb(0.9, 0.9, 0.9),
    bill: rgb(0.93, 0.66, 0.12), tip: rgb(0.07, 0.07, 0.07), glide: 0.55, alt: [6, 20], needs: 'water'
  }),
  /* a cloud that rolls over the grass after the locusts, those behind flying over those in front */
  rosystarling: flock('Rosy starling', 'Pastor roseus', 0.38, [60, 130], rgb(0.93, 0.6, 0.6), {
    under: rgb(0.94, 0.64, 0.62), flight: rgb(0.05, 0.05, 0.065), flightu: rgb(0.14, 0.13, 0.15), head: rgb(0.05, 0.045, 0.06),
    tailc: rgb(0.05, 0.05, 0.06), bill: rgb(0.86, 0.6, 0.5), glide: 0.25, swirl: 1, alt: [2.5, 11], groups: [1, 1],
    when: ['spring', 'summer']
  }),
  blacklark: flock('Black lark', 'Melanocorypha yeltoniensis', 0.38, [8, 22], rgb(0.05, 0.045, 0.045), {
    bill: rgb(0.8, 0.76, 0.6), glide: 0.2, alt: [2.5, 8], shift: {
      winter: {col: rgb(0.24, 0.21, 0.18), under: rgb(0.2, 0.18, 0.16)}, autumn: {col: rgb(0.16, 0.14, 0.12)}
    }
  }),
  whitewingedlark: flock('White-winged lark', 'Alauda leucoptera', 0.35, [8, 20], rgb(0.56, 0.43, 0.29), {
    under: rgb(0.94, 0.92, 0.88), flight: rgb(0.92, 0.9, 0.86), flightu: rgb(0.93, 0.92, 0.9), head: rgb(0.58, 0.32, 0.15),
    tip: rgb(0.1, 0.08, 0.07), tailc: rgb(0.2, 0.15, 0.11), glide: 0.2, alt: [2.5, 9]
  }),
  steppeeagle: soarer('Steppe eagle', 'Aquila nipalensis', 1.95, rgb(0.2, 0.135, 0.09), {
    n: [1, 2], flight: rgb(0.1, 0.075, 0.06), head: rgb(0.26, 0.18, 0.11), bill: rgb(0.9, 0.7, 0.15)
  }),
  /* the pale male beats low over the grass to and fro, wings raised */
  pallidharrier: flock('Pallid harrier', 'Circus macrourus', 1.1, [1, 2], rgb(0.76, 0.78, 0.81), {
    under: rgb(0.94, 0.94, 0.94), flightu: rgb(0.92, 0.92, 0.93), head: rgb(0.84, 0.85, 0.87), tip: rgb(0.07, 0.07, 0.075),
    tailc: rgb(0.8, 0.81, 0.83), quarters: 1, alt: [2.5, 5], rad: [36, 62], glide: 0.6
  }),
  lesserkestrel: soarer('Lesser kestrel', 'Falco naumanni', 0.68, rgb(0.66, 0.31, 0.13), {
    n: [2, 6], under: rgb(0.92, 0.84, 0.72), head: rgb(0.5, 0.56, 0.66), flight: rgb(0.12, 0.11, 0.11), flightu: rgb(0.9, 0.88, 0.85),
    tailc: rgb(0.55, 0.6, 0.68)
  }),
  redfootedfalcon: soarer('Red-footed falcon', 'Falco vespertinus', 0.72, rgb(0.2, 0.215, 0.25), {
    n: [2, 7], under: rgb(0.22, 0.23, 0.27), flight: rgb(0.42, 0.44, 0.48), flightu: rgb(0.14, 0.15, 0.17), tailc: rgb(0.07, 0.07, 0.08),
    bill: rgb(0.9, 0.36, 0.1)
  })
};
/* stands: which shapes have which plants (atHeight in world.js): the lakes are salt, with glasswort and no reed; the marsh and
   the river are fresh; trees stand where the land lies higher and by the river, and nowhere on the open plain. band: the
   flamingos of the salt lakes (bands.js) */
export const REGION = {
  title: 'The Kazakh steppe',
  where: 'the steppe of Kazakhstan', inland: 1,
  weight: 2,
  lean: 0.2,
  seasons: {spring: 2.6, summer: 3, autumn: 2, winter: 1.1},
  season: {
    spring: {
      name: 'tulip time', ground: {grassA: rgb(0.27, 0.38, 0.12), grassB: rgb(0.42, 0.45, 0.25)}, away: ['snowyowl', 'snowbunting', 'hornedlark']
    },
    summer: {
      name: 'feather grass', ground: {grassA: rgb(0.33, 0.39, 0.15), grassB: rgb(0.47, 0.45, 0.21)},
      away: ['snowyowl', 'snowbunting', 'hornedlark', 'whooper', 'greylag']
    },
    autumn: {
      name: 'autumn', ground: {grassA: rgb(0.7, 0.52, 0.23), grassB: rgb(0.58, 0.37, 0.18)},
      away: ['snowyowl', 'snowbunting', 'hornedlark', 'rosystarling', 'lesserkestrel', 'redfootedfalcon', 'whiteheadedduck']
    },
    winter: {
      name: 'deep winter', snow: 0.68, ice: 99, sky: {noon: 0.6, night: 1.4, snow: 1.3, grey: 0.6}, looks: {silver: 2.4, azure: 2, rose: 1.4},
      away: [
        'bobak', 'demoiselle', 'littlebustard', 'sociablelapwing', 'dalmatianpelican', 'ruddyshelduck', 'whiteheadedduck',
        'pallasgull', 'rosystarling', 'steppeeagle', 'pallidharrier', 'lesserkestrel', 'redfootedfalcon', 'flamingo', 'stilt',
        'piedavocet', 'whooper', 'greylag'
      ]
    }
  },
  layouts: {plain: 2.8, lakes: 2.2, hills: 1.5, wetland: 1, river: 1},
  titles: {
    plain: 'Open steppe', lakes: 'Salt lakes', hills: 'Granite hills', river: 'Steppe river', wetland: 'Reed lakes'
  },
  hill: [5, 13],
  looks: {golden: 1.6, ember: 1, rose: 1.2, silver: 1, azure: 1.4, jade: 0.4},
  sky: {noon: 1.3, storm: 1.3, rain: 1, grey: 0.5, mist: 0.3},
  ground: {
    sand: rgb(0.62, 0.54, 0.42), rock: rgb(0.44, 0.33, 0.28), rock2: rgb(0.58, 0.46, 0.39),
    grassA: rgb(0.5, 0.48, 0.24), grassB: rgb(0.58, 0.5, 0.3)
  },
  banks: {sand: [0.25, 1.1], grass: [0.45, 1.2]},
  grounds: {lakes: {sand: rgb(0.88, 0.85, 0.81), bed: rgb(0.42, 0.42, 0.4), banks: {sand: [0.5, 2.3], grass: [0.9, 2]}}},
  outcrops: {hills: 26, river: 3},
  far: [0, 2],
  cover: 0.7,
  woodAt: 0.64,
  boulders: 12,
  wind: 1.35,
  stands: {lakes: 0.1, plain: 0.3, wetland: 0.4, river: 0.6, hills: 0.9},
  belts: {
    birch: [0.5, 1], euaspen: [0.5, 1], scotspine: [0.8, 1], oleaster: [0.5, 0.7], tatarhoneysuckle: [0.5, 1], saltcedar: [0, 0.2],
    reed: [0.35, 0.7], glasswort: [0, 0.2], saltwormwood: [0, 0.35]
  },
  trees: ['birch', 'euaspen', 'scotspine', 'oleaster'],
  treeN: [2, 3],
  shrubs: ['dwarfalmond', 'steppespirea', 'peashrub', 'saltcedar', 'tatarhoneysuckle'],
  shrubN: [2, 3],
  low: [
    'feathergrass', 'lessingfeather', 'tyrsa', 'valaisfescue', 'reed', 'wormwood', 'saltwormwood', 'glasswort', 'schrenktulip', 'whitetulip',
    'scariousiris', 'volgaadonis', 'steppepasque', 'steppesage', 'tuberoussage', 'ladysbedstraw', 'tatargoniolimon', 'tatariandaisy'
  ],
  /* what each season is known for, whatever the dice say: grasses first */
  alwaysLow: {spring: ['schrenktulip', 'wormwood'], summer: ['feathergrass', 'lessingfeather'], autumn: ['glasswort', 'wormwood'], winter: ['tyrsa']},
  flowerN: [4, 6],
  fauna: [
    'saiga', 'takhi', 'wolf', 'corsac', 'demoiselle', 'steppeeagle', 'pallidharrier', 'flamingo', 'dalmatianpelican',
    'whooper', 'greylag', 'snowyowl'
  ],
  faunaN: [6, 8],
  smallLife: [
    'bobak', 'littlebustard', 'sociablelapwing', 'rosystarling', 'blacklark', 'whitewingedlark', 'lesserkestrel',
    'redfootedfalcon', 'stilt', 'piedavocet', 'ruddyshelduck', 'whiteheadedduck', 'pallasgull', 'snowbunting', 'hornedlark'
  ],
  smallN: [6, 8]
};
export const LORE = `
Russian olive: Its leaves are covered with silver scales, and the small yellow flowers can be smelled from far off. The mealy fruits are eaten from Turkey to China.
Dwarf Russian almond: It spreads by its roots, until a whole slope is pink for a week or two in spring. The almonds are small and very bitter.
Steppe spirea: Its white flowers sit in rows along last year's twigs, so that each twig is a garland. It grows in the hollows, where snow has lain.
Steppe peashrub: The pods dry in the sun until they burst with a crack and fling out the seeds. After a fire it comes up again from the root.
Saltcedar: It takes up salt water and sweats the salt out through its leaves. Taken to America to hold river banks, it is a pest there.
Tatarian honeysuckle: Its flowers sit in pairs, and so do the red berries after them. Birds eat the berries, people should not.
European feather grass: Each seed has a feather as long as a hand, on which the wind carries it off. Its stalk then twists and untwists with dry and damp air, and screws the seed into the ground.
Lessing's feather grass: It is among the first of the feather grasses to flower, and turns whole plains silver by the end of May. On untouched steppe it may cover more ground than all else.
Tyrsa: It flowers in late summer, when the other feather grasses are over. Its seeds are sharp as needles, and can work their way into the skin of sheep.
Valais fescue: It stands much grazing, and is what remains when the feather grass has been eaten away. Its blades are thin and rolled up, so that they lose little water.
Austrian wormwood: The silver is a felt of fine hairs that keeps the sun off. Bruised under a hoof it gives the steppe its bitter smell.
Salt wormwood: It grows where the ground is too salt for the grasses. The saiga eats wormwoods that other animals leave alone.
Glasswort: It lives where the ground is white with salt, and holds the water in its swollen stems. In autumn it turns red, and draws a crimson line round the salt lakes.
Schrenck's tulip: Many think it an ancestor of the garden tulips that the Ottomans grew and the Dutch went mad for. From seed it takes some years to its first flower.
White steppe tulip: It opens in the sun and shuts in the evening and in bad weather. Several flowers may stand on one stem, white with a yellow heart.
Scarious iris: It is hardly taller than a hand, and flowers on bare salt ground in April. A few weeks later there is little to see of it.
Volga adonis: It is among the first to flower when the snow has gone. All of it is poisonous, so that cattle leave it alone.
Eastern pasqueflower: Silky hairs wrap it like a fur against the frost. It flowers before its leaves are out, and later each seed flies on a feather of its own.
Steppe sage: When a bee pushes in for the nectar, it tips a lever, and the stamens come down and dust its back.
Tuberous Jerusalem sage: Its roots carry small tubers that were cooked and eaten by the peoples of the steppe. The dry stalks still stand up out of the snow.
Lady's bedstraw: Dried it smells of new hay, and it was stuffed into mattresses. Its flowers were used to curdle milk for cheese, and its roots to dye wool red.
Showy statice: Its flowers feel like paper, and keep their colour when they are dry. The leaves lie flat on the ground, out of the wind.
Tatarian aster: It flowers when the grass is already straw, and gives the last bees of the year something to do.
Saiga antelope: Its nose warms the icy air of winter and keeps out the dust of summer. In 2015 a sudden illness killed some two hundred thousand in weeks; since then the herds have grown to millions.
Przewalski's horse: By the 1960s there was none left in the wild, and all that live today come from about a dozen. The first were flown back to the Kazakh steppe in 2024.
Corsac fox: It digs little itself, and moves into the burrows of marmots. When deep snow comes it follows the saiga herds, that tread it down.
Bobak marmot: It sleeps for half the year or more, the whole family in one plugged burrow. The mounds it throws up stay for centuries, with plants of their own.
Demoiselle crane: It is the smallest of the cranes, and yet some cross the Himalaya on their way to India. In spring pairs dance, with leaps and bows.
Little bustard: The cock stamps, gives a dry rattle and leaps up, showing his white wings. One of his feathers is cut short, and whistles as he flies.
Sociable lapwing: It likes to nest where herds have grazed the grass short, near the villages. Nearly all that are left breed on the Kazakh steppe.
Dalmatian pelican: It is one of the heaviest birds that fly. In the breeding season the pouch turns orange-red, and the curls on its neck stand up.
Ruddy shelduck: It nests in holes, in a bank or an old marmot burrow, sometimes far from water. In Buddhist lands it is held sacred for its robe's colour.
White-headed duck: In spring the drake's swollen bill turns sky blue. It would rather dive than fly, and holds its stiff tail straight up.
Pallas's gull: It is one of the largest gulls, and the largest with a black head. It nests on islands in the steppe lakes.
Rosy starling: Its flocks go where the locusts are, and may breed in one place in thousands and be gone the next year. In China farmers build houses of stone for it.
Black lark: Only the cock is black, in summer; in fresh plumage pale edges hide it, until they wear away. It stays through the winter, where the wind keeps the ground free of snow.
White-winged lark: It nests hardly anywhere but on the steppes of Kazakhstan and Russia. White bands flash in its wings as it sings high over the grass.
Steppe eagle: It nests on the ground, for want of trees, and lives on ground squirrels. In autumn it flies to Africa, Arabia or India.
Pallid harrier: He passes food to her in the air: she turns on her back and catches it. In years without voles it goes elsewhere.
Lesser kestrel: It lives in colonies, in old tombs, barns and cliffs, and eats mostly grasshoppers and crickets. In winter it is in Africa.
Red-footed falcon: It moves into the old nests of rooks, many pairs together. In autumn it flies all the way to the south of Africa.
`;
export const PLACE = {
  name: 'The Kazakh steppe', at: [49, 66], good: [],
  story: 'This is the largest dry steppe on Earth, and in summer the feather grass runs before the wind like water. For thousands of years people crossed it with their herds; some of the earliest signs of tame horses were found here. | In the 1950s the plough turned over vast stretches of it. Where fields were left again in the 1990s the grass has come back, and with it the saiga.'
};
