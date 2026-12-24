// THE OPEN OCEAN: two seas without a shore, a region of its own (REGION) in two parts (PARTS). The one lies under the trade
// winds of the Atlantic, where the Sargasso Sea goes over into them: a deep violet blue, steady waves, golden weed in long
// lines down the wind, heaped clouds with a flat foot to the horizon. The other is the Southern Ocean, where the west wind
// goes round the Earth and meets no land: a long grey-green swell, whitecaps, a low sky, and albatrosses. There is no
// ground in either: the shape `ocean` of world.js has none, rolling.js has the waves, cumulus.js the clouds, rafts.js lays
// the weed and plants/afloat.js paints it, surfacers.js what lies at the surface and the flying fish, and the birds that
// sail on the wind over the waves (arcs) are in fliers.js. Where each kind was looked up: docs/RANGES.md.
import {rgb, fish, flock, swimmer} from './kinds.js';

const WHITE = rgb(0.94, 0.94, 0.93),
  BLACK = rgb(0.045, 0.045, 0.05),
  /* weed that drifts: how far its lines lie apart (rows), how much of a line is grown over (thick), how long a frond is,
     how many mats at the most (most); wide: the largest of them; leaf, col: its dark and its light */
  drifting = (name, latin, wide, leaf, col, more) => ({
    name, latin, kind: 'float', float: 'weed', h: [0.04, 0.1], wide, deep: [5, 1000], leaf, col, where: 'water', ...more
  });
export const FLORA = {};
export const LOW = {
  gulfweed: drifting('Common gulfweed', 'Sargassum natans', 1.5, rgb(0.36, 0.22, 0.045), rgb(0.78, 0.54, 0.12), {
    rows: [19, 36], thick: 0.62, frond: 0.42, most: 2600
  }),
  broadgulfweed: drifting('Broad-toothed gulfweed', 'Sargassum fluitans', 1.25, rgb(0.42, 0.22, 0.05), rgb(0.7, 0.4, 0.1), {
    rows: [34, 70], thick: 0.45, frond: 0.5, most: 1400
  }),
  bullkelpraft: drifting('Southern bull kelp', 'Durvillaea antarctica', 2, rgb(0.17, 0.105, 0.035), rgb(0.42, 0.28, 0.085), {
    rows: [90, 150], thick: 0.16, frond: 1.3, most: 200
  })
};
export const FAUNA = {
  /* AT THE SURFACE, AND OUT OF IT (surfacers.js). n: a school, a fleet, one alone */
  atlanticflyingfish: swimmer('Atlantic flyingfish', 'Cheilopogon melanurus', 0.3, [14, 34], rgb(0.07, 0.15, 0.38), {
    awash: 'flying', hab: 'sea', col2: rgb(0.86, 0.89, 0.93), wing: rgb(0.42, 0.52, 0.66), groups: [2, 3], spread: 0.8
  }),
  loggerheadafloat: swimmer('Loggerhead sea turtle', 'Caretta caretta', 1.05, [1, 1], rgb(0.4, 0.19, 0.085), {
    awash: 'turtle', hab: 'sea', skin: rgb(0.55, 0.36, 0.16), cheek: rgb(0.85, 0.66, 0.3), groups: [2, 3]
  }),
  sunfishafloat: swimmer('Ocean sunfish', 'Mola mola', 1.9, [1, 1], rgb(0.46, 0.49, 0.54), {
    awash: 'sunfish', hab: 'sea', col2: rgb(0.8, 0.82, 0.83), groups: [1, 2]
  }),
  manowar: swimmer('Portuguese man o’ war', 'Physalia physalis', 0.27, [7, 22], rgb(0.2, 0.3, 0.8), {
    awash: 'sail', hab: 'sea', col2: rgb(0.58, 0.5, 0.92), crest: rgb(0.95, 0.42, 0.68), under: rgb(0.05, 0.1, 0.42), groups: [2, 3], spread: 1.3
  }),
  /* UNDER WATER: a fur seal, thick in the neck, grey over a dark belly, that rows with its fore flippers */
  antarcticfurseal: fish('Antarctic fur seal', 'Arctocephalus gazella', 1.5, [3, 7], rgb(0.27, 0.25, 0.23), {
    col2: rgb(0.17, 0.13, 0.1), belly: rgb(0.2, 0.15, 0.11), deep: 0.28, alt: [6, 14], speed: 2.2
  }),
  /* WHALES AND DOLPHINS */
  spermwhaleafloat: {
    name: 'Sperm whale', latin: 'Physeter macrocephalus', form: 'whale', hab: 'sea', n: [2, 5], size: 12, col: rgb(0.122, 0.125, 0.138),
    col2: rgb(0.24, 0.245, 0.26)
  },
  commondolphinafloat: {
    name: 'Common dolphin', latin: 'Delphinus delphis', form: 'dolphin', hab: 'sea', n: [8, 16], size: 2.1, col: rgb(0.075, 0.08, 0.1),
    col2: rgb(0.86, 0.85, 0.82), cape: rgb(0.06, 0.065, 0.085), mk: [['s', 0.13, 0.54, 0.16, 0.36, rgb(0.7, 0.55, 0.31)], ['s', 0.48, 0.86, 0.2, 0.28, rgb(0.42, 0.45, 0.49)]]
  },
  hourglassdolphin: {
    name: 'Hourglass dolphin', latin: 'Lagenorhynchus cruciger', form: 'dolphin', hab: 'sea', n: [4, 8], size: 1.75, col: BLACK,
    col2: WHITE, cape: BLACK, mk: [['s', 0.1, 0.4, 0.4, 0.22, WHITE], ['s', 0.54, 0.84, 0.4, 0.22, WHITE]]
  },
  /* THE BIRDS OF THE TRADE WINDS. arcs: how they sail (place in fliers.js): every so many seconds, how far to each side, how
     low, how high */
  corysshearwater: flock('Cory’s shearwater', 'Calonectris borealis', 1.2, [3, 9], rgb(0.33, 0.28, 0.24), {
    under: WHITE, head: rgb(0.42, 0.38, 0.35), bill: rgb(0.9, 0.75, 0.3), tip: rgb(0.13, 0.11, 0.1), glide: 0.85, alt: [1, 6],
    arcs: [7.5, 9, 0.9, 5], rad: [34, 80], needs: 'sea'
  }),
  greatshearwater: flock('Great shearwater', 'Ardenna gravis', 1.12, [4, 14], rgb(0.24, 0.19, 0.16), {
    under: WHITE, head: rgb(0.09, 0.075, 0.07), bill: BLACK, tip: rgb(0.08, 0.07, 0.065), tailc: rgb(0.4, 0.36, 0.33), glide: 0.8, alt: [1, 6],
    arcs: [7, 8.5, 0.8, 4.6], rad: [36, 90], needs: 'sea'
  }),
  sargassoshearwater: flock('Sargasso shearwater', 'Puffinus lherminieri', 0.69, [4, 12], rgb(0.1, 0.085, 0.08), {
    under: WHITE, bill: BLACK, glide: 0.4, alt: [0.8, 4], arcs: [5.4, 4.6, 0.5, 2.2], needs: 'sea'
  }),
  bulwerspetrel: flock('Bulwer’s petrel', 'Bulweria bulwerii', 0.7, [1, 3], rgb(0.085, 0.07, 0.065), {
    under: rgb(0.11, 0.09, 0.085), bill: BLACK, fore: rgb(0.2, 0.165, 0.14), glide: 0.7, alt: [0.8, 4], arcs: [6, 7, 0.6, 3], needs: 'sea'
  }),
  /* THE BIRDS OF THE SOUTHERN OCEAN */
  wanderingalbatross: flock('Wandering albatross', 'Diomedea exulans', 3.1, [1, 3], WHITE, {
    under: WHITE, head: WHITE, bill: rgb(0.93, 0.68, 0.55), tip: BLACK, flight: rgb(0.1, 0.1, 0.105), tailc: WHITE, glide: 1, alt: [2, 9],
    rad: [48, 85], arcs: [11.5, 18, 2, 12], groups: [3, 3], needs: 'sea'
  }),
  blackbrowedalbatross: flock('Black-browed albatross', 'Thalassarche melanophris', 2.25, [2, 6], rgb(0.1, 0.1, 0.105), {
    under: WHITE, head: WHITE, bill: rgb(0.93, 0.56, 0.2), tip: BLACK, tailc: rgb(0.3, 0.31, 0.32), glide: 1, alt: [2, 8], rad: [48, 95], groups: [2, 3],
    arcs: [9.5, 14, 1.5, 9], needs: 'sea'
  }),
  lightmantledalbatross: flock('Light-mantled albatross', 'Phoebetria palpebrata', 2.05, [1, 2], rgb(0.34, 0.33, 0.33), {
    under: rgb(0.24, 0.235, 0.235), head: rgb(0.1, 0.095, 0.095), bill: BLACK, tip: rgb(0.09, 0.085, 0.085), flight: rgb(0.13, 0.125, 0.125),
    tailc: rgb(0.1, 0.095, 0.095), glide: 1, alt: [2, 10], rad: [48, 95], groups: [1, 2], arcs: [10.5, 16, 1.5, 12], needs: 'sea'
  }),
  whitechinnedpetrel: flock('White-chinned petrel', 'Procellaria aequinoctialis', 1.4, [2, 7], rgb(0.075, 0.063, 0.058), {
    under: rgb(0.09, 0.077, 0.07), bill: rgb(0.85, 0.8, 0.62), glide: 0.86, alt: [1.5, 7], arcs: [8.4, 11, 1, 7], needs: 'sea'
  }),
  antarcticprion: flock('Antarctic prion', 'Pachyptila desolata', 0.62, [12, 36], rgb(0.45, 0.52, 0.6), {
    under: WHITE, bill: rgb(0.3, 0.38, 0.48), tip: rgb(0.13, 0.15, 0.18), fore: rgb(0.2, 0.23, 0.27), glide: 0.6, alt: [0.8, 4],
    arcs: [5, 6, 0.7, 3.2], needs: 'sea'
  })
};
/* NO LAND: the lists of what grows are empty, and what is said of the ground is there because every region says it. rolling: the
   waves (rolling.js), each train: how long from crest to crest, how far askew of the wind, half its height, all in metres;
   caps: how readily a crest breaks. cumulus: how many heaped clouds stand along the skyline, and towers among them
   (cumulus.js); clouds: how much less there is of the flat clouds of the sky. air: how thick the air is. streaks: how much
   foam a hard wind draws out into lines; stormlight: how bright the light is that comes through a rent in a heavy sky, and
   how many clear nights have the southern lights (stormlight.js); farberg: how many worlds have an iceberg far off */
const NOTHING = {trees: [], treeN: [0, 0], shrubs: [], shrubN: [0, 0], low: [], flowerN: [0, 0]};
/* UNDER IT, where the eye goes down some eight metres (REEF as other seas have it: what each word means stands above SHELF in
   world.js, and openwater.js says how who passes is laid). Nothing grows there. passing: some of these kinds, and how
   many groups of them come by on each dive */
const BLUE = {
  open: 1, landFirst: 1, depth: [0, 60], clear: 1, red: 0.09, lead: [], trees: [], treeN: [0, 0], between: [], garden: [], fauna: [], shoals: [],
  dive: {deep: 8, top: 5, times: 2, stay: 50, ramp: 62, look: 0.005}
};
const TRADES = {
  ...BLUE,
  water: {a: 'blue', b: 'lagoon', t: 0.2, haze: 0.62},
  passing: [
    [['spermwhale', 'whaleshark', 'finwhaledeep'], [1, 1]], [['bluefin', 'commondolphin'], [1, 1]], [['blueshark', 'sunfish'], [1, 2]],
    [['devilray', 'loggerhead', 'youngloggerhead'], [1, 1]], [['mauvestinger'], [1, 2]]
  ]
};
const SOUTH = {
  ...BLUE,
  water: {a: 'blue', b: 'lagoon', t: 0.45, haze: 0.85},
  passing: [[['spermwhale'], [1, 1]], [['krill'], [3, 4]], [['antarcticfurseal'], [2, 3]]]
};
export const REGION = {
  ...NOTHING,
  title: 'Trade-wind sea',
  where: 'the Atlantic Ocean, far from land',
  weight: 1.3,
  seasons: {winter: 1, spring: 1.2, summer: 1.3, autumn: 1},
  season: {
    winter: {name: 'winter', away: ['corysshearwater', 'greatshearwater', 'stormpetrel', 'sootytern', 'bulwerspetrel']},
    spring: {name: 'spring'},
    summer: {name: 'summer', away: ['humpback'], sky: {noon: 1.4, rain: 1.3}},
    autumn: {name: 'autumn', away: ['humpback', 'stormpetrel'], sky: {rain: 1.6, storm: 1.4}}
  },
  layouts: {ocean: 1},
  reef: TRADES,
  hill: [8, 9],
  looks: {azure: 2.2, golden: 1.5, rose: 1, ember: 0.8, silver: 0.5},
  sky: {snow: 0, mist: 0, grey: 0.35, before: 1.3, noon: 1.3},
  ground: {
    water: rgb(0.018, 0.042, 0.185), sand: rgb(0.7, 0.62, 0.5), rock: rgb(0.2, 0.2, 0.2), rock2: rgb(0.24, 0.24, 0.24),
    bed: rgb(0.02, 0.05, 0.1), grassA: rgb(0.2, 0.3, 0.1), grassB: rgb(0.25, 0.3, 0.12)
  },
  rolling: {trains: [[95, 0, 0.42], [52, 0.38, 0.28], [27, -0.5, 0.19], [14, 0.25, 0.13], [7.5, -0.3, 0.075]], caps: 0.62},
  cumulus: {n: [13, 19], towers: [2, 3.4]}, clouds: 0.13, air: 0.42,
  far: [1, 2], cover: 0, woodAt: 2, wind: 1.1,
  float: {gulfweed: 0.92, broadgulfweed: 0.6},
  star: 'atlanticflyingfish',
  fauna: [
    'atlanticflyingfish', 'commondolphinafloat', 'spinner', 'spermwhaleafloat', 'finwhale', 'humpback', 'redbilledtropicbird', 'whitetailtropic',
    'corysshearwater', 'greatshearwater', 'sootytern', 'loggerheadafloat'
  ],
  faunaN: [6, 8],
  smallLife: ['manowar', 'sunfishafloat', 'loggerheadafloat', 'stormpetrel', 'sargassoshearwater', 'bulwerspetrel'],
  smallN: [3, 5]
};
export const PARTS = [
  {key: 'sargasso', where: 'the Sargasso Sea and the trade winds of the Atlantic', weight: 1.5, not: []},
  {
    key: 'southern', where: 'the Southern Ocean, south of the Indian Ocean', weight: 1, not: [], titles: {ocean: 'Southern Ocean'},
    own: {
      season: {
        winter: {away: ['antarcticminke', 'humpback', 'stormpetrel', 'lightmantledalbatross'], sky: {grey: 1.4, noon: 0.3}},
        spring: {}, summer: {sky: {grey: 0.8, fair: 1.3}}, autumn: {away: ['stormpetrel']}
      },
      reef: SOUTH,
      looks: {silver: 2.4, jade: 1.6, azure: 1, golden: 0.9, rose: 0.4},
      sky: {snow: 0, mist: 0.2, grey: 1.7, storm: 1.7, rain: 1.4, noon: 0.4},
      ground: {
        water: rgb(0.022, 0.066, 0.075), sand: rgb(0.5, 0.5, 0.48), rock: rgb(0.2, 0.2, 0.2), rock2: rgb(0.24, 0.24, 0.24),
        bed: rgb(0.02, 0.05, 0.06), grassA: rgb(0.2, 0.3, 0.1), grassB: rgb(0.25, 0.3, 0.12)
      },
      rolling: {trains: [[185, 0, 1.35], [112, 0.32, 0.72], [58, -0.42, 0.42], [27, 0.3, 0.2], [11, -0.25, 0.1]], caps: 1, streaks: 1},
      stormlight: {bright: 0.72, aurora: 0.7}, farberg: 0.6,
      cumulus: null, clouds: -0.02, air: 0.6, wind: 1.5,
      float: {bullkelpraft: 0.45},
      star: 'wanderingalbatross',
      fauna: [
        'wanderingalbatross', 'blackbrowedalbatross', 'lightmantledalbatross', 'giantpetrel', 'capepetrel', 'whitechinnedpetrel', 'hourglassdolphin',
        'orca', 'spermwhaleafloat', 'antarcticminke', 'humpback'
      ],
      faunaN: [5, 7],
      smallLife: ['antarcticprion', 'stormpetrel'],
      smallN: [1, 2]
    }
  }
];
export const LORE = `
Common gulfweed: It never holds on to anything: it drifts and grows on the open sea all its life. Little round floats keep it at the surface.
Broad-toothed gulfweed: It breaks in two, and both halves grow on. Small crabs, shrimps and a frogfish of its own colour live in it.
Southern bull kelp: Storms tear it off the rocks of the southern islands. Its fronds are full of cells of air, and it drifts for thousands of kilometres.
Atlantic flyingfish: It bursts out of the water to get away from dolphins and dolphinfish. The long lower half of its tail still beats in the water as it takes off.
Portuguese man o’ war: It is not one animal but a colony of many, each with a task. The sail of some leans to the left and of others to the right, so the wind parts them.
Antarctic fur seal: It was hunted for its coat until hardly one was left, and there are more than a million again. The mothers swim out for days after krill and fish.
Hourglass dolphin: It is seldom seen, for it lives where hardly a ship comes. The white on its flanks narrows in the middle as an hourglass does.
Cory’s shearwater: It nests on islands of the eastern Atlantic and spends the rest of its year at sea, some of it as far off as South Africa.
Great shearwater: Nearly all of them nest on a few islands around Tristan da Cunha. After that they go round the whole Atlantic.
Sargasso shearwater: It flies under water too: it dives after small fish and squid and rows with its wings.
Bulwer’s petrel: It comes to its burrow only by night. On the wing it stays low over the waves and twists from side to side.
Wandering albatross: No living bird has longer wings: they can be over three metres from tip to tip. It locks them at the shoulder and sails for hours without a beat.
Black-browed albatross: The dark line over its eye makes it look stern. Pairs meet again on the same nest year after year.
Light-mantled albatross: Pairs fly side by side along the cliffs where they nest, each turning as the other turns.
White-chinned petrel: It is the largest petrel that nests in a burrow. It dives well, and feeds by night as much as by day.
Antarctic prion: It runs over the water with its bill under, and sieves small life out of it through a comb, much as a whale does.
`;
/* two seas far from each other, so two marks: each with a name, a picture and a story of its own (places.js, stories.js) */
export const PLACE = {
  marks: [
    {
      name: 'Sargasso Sea', parts: ['sargasso'], at: [28, -48],
      story: 'Columbus met this weed in 1492 and hoped that land was near. It was still weeks away. | Eels of Europe and America come here from their rivers to spawn, thousands of kilometres. Nobody has yet seen them do it.'
    },
    {
      name: 'Southern Ocean', parts: ['southern'], at: [-55, 88],
      story: 'Sailors named the winds here by their latitude: the roaring forties, the furious fifties and the screaming sixties. | The current that runs round Antarctica carries more water than any other on Earth, over a hundred times as much as all the rivers together.'
    }
  ],
  name: 'The open ocean', at: [28, -48], good: [2000, 2004, 2006, 2009, 2016, 2019],
  story: 'The Sargasso Sea is the only sea without a shore: four currents of the Atlantic are its bounds. Golden weed drifts on it that has never grown on any rock. | Around Antarctica the west wind blows right round the Earth and meets hardly any land. Nowhere else do the waves run so far.'
};
