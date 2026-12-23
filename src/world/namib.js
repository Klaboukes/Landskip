// THE NAMIB: the sand sea and the gravel plains of Namibia.
import {rgb, tree, shrub, evergreen, flower, cushion, grass, quad, flock, soarer, wader} from './kinds.js';

export const FLORA = {};
export const LOW = {
  bushmangrass: grass('Tall bushman grass', 'Stipagrostis ciliata', 0.4, 0.9)
};
export const FAUNA = {};
export const REGION = {
  lean: 0.7, dry: 1, inland: 1,
  title: 'The Namib',
  where: 'the Namib, Namibia',
  weight: 0.6,
  seasons: {dry: 3, wet: 1.4},
  season: {
    dry: {name: 'dry season'},
    wet: {
      name: 'after the rains', sky: {rain: 2.5, storm: 2, grey: 2},
      ground: {grassA: rgb(0.5, 0.52, 0.34), grassB: rgb(0.6, 0.55, 0.36)}
    }
  },
  layouts: {dunes: 3.4, plain: 1, hills: 1.1},
  titles: {dunes: 'Sand sea', plain: 'Gravel plains', hills: 'Stony hills'},
  hill: [8, 16],
  looks: {golden: 2, ember: 1.5, rose: 1.4, silver: 0.8, azure: 0.5},
  sky: {noon: 0.6, mist: 1, grey: 0.15, rain: 0.2, storm: 0.3, night: 1.2},
  ground: {
    sand: rgb(0.74, 0.58, 0.42), rock: rgb(0.34, 0.22, 0.16), rock2: rgb(0.44, 0.3, 0.22),
    grassA: rgb(0.84, 0.72, 0.46), grassB: rgb(0.78, 0.6, 0.38),
    dune: rgb(0.8, 0.44, 0.2), dune2: rgb(0.62, 0.23, 0.08), pan: rgb(0.93, 0.89, 0.82)
  },
  far: [0, 2],
  cover: 0.2,
  woodAt: 0.6,
  boulders: 6,
  wind: 0.8,
  trees: ['acacia', 'deserdate'],
  treeN: [2, 2],
  shrubs: ['waitabit', 'toothbrush'],
  shrubN: [2, 2],
  low: ['bushmangrass', 'devilsthorn'],
  flowerN: [1, 1],
  fauna: ['ostrich', 'jackal'],
  faunaN: [2, 2],
  smallLife: ['capedove'],
  smallN: [1, 1]
};
export const LORE = `
Tall bushman grass: Its seeds fly on a feather of white hairs. A field of it shines like silver against the light.
`;
export const PLACE = {
  name: 'The Namib', at: [-24.5, 15.6],
  story: 'It has been dry here for some 55 million years. | The fog of the cold sea is all the water most of its life gets.',
  good: []
};
