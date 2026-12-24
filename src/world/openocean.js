import {rgb, flock} from './kinds.js';
export const FLORA = {};
export const LOW = {};
export const FAUNA = {
};
export const REGION = {
  title: 'The open ocean',
  where: 'the trade winds of the Atlantic',
  weight: 1.3,
  seasons: {spring: 1, summer: 1, autumn: 1, winter: 1},
  season: {},
  layouts: {ocean: 1},
  hill: [8, 9],
  looks: {azure: 2, golden: 1.4, rose: 1, noon: 1, ember: 0.7},
  sky: {snow: 0, mist: 0},
  ground: {water: rgb(0.02, 0.045, 0.19), sand: rgb(0.7, 0.62, 0.5), rock: rgb(0.2, 0.2, 0.2), rock2: rgb(0.2, 0.2, 0.2), bed: rgb(0.02, 0.05, 0.1),
    grassA: rgb(0.2, 0.3, 0.1), grassB: rgb(0.2, 0.3, 0.1)},
  rolling: {trains: [[95, 0, 0.42], [52, 0.38, 0.28], [27, -0.5, 0.19], [14, 0.25, 0.13], [7.5, -0.3, 0.075]], caps: 0.62},
  air: 0.42, clouds: 0.13, cumulus: {n: [13, 19], towers: [2, 3.4]},
  far: [1, 2], cover: 0, woodAt: 2, wind: 1.1,
  trees: [], treeN: [0, 0], shrubs: [], shrubN: [0, 0], low: [], flowerN: [0, 0],
  fauna: ['shearwater', 'dolphin', 'humpback'], faunaN: [2, 4]
};
export const LORE = ``;
export const PLACE = {name: 'The open ocean', at: [28, -45], story: 'a | b', good: []};
