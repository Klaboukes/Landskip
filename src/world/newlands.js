// THE REGIONS THAT CAME LATER (from 2026-12-24 on). Each is whole in a file of its own, and to have it a line here is enough:
//
//   FLORA, LOW, FAUNA   its kinds, taken up into the catalogue (nature.js)
//   REGION              the region itself, as BIOMES in nature.js has the others; its hunters say hunt: 1 themselves
//   LORE                a line for each of its own kinds (lore.js)
//   PLACE               name: what it is called on the globe; at: its mark, latitude and longitude; story: what is worth
//                       knowing of it, in two parts (stories.js); good: numbers of worlds known to be good (GOOD in places.js):
//                       these lie there whatever the dice say, so no two lands may name the same, nor one that is KEPT (below)
//                       marks: if its parts lie far from each other, a mark for each instead: {name, parts, at, story}, and
//                       a picture for each, by the key and its first part: openocean-southern.jpg
//   PARTS               if it is more than one land: its parts (parts.js)
//
// Besides these it needs its picture in pictures/places, by its key, and its table in docs/RANGES.md.
import * as redcentre from './redcentre.js';
import * as madagascar from './madagascar.js';
import * as namib from './namib.js';
import * as tibet from './tibet.js';
import * as pantanal from './pantanal.js';
import * as galapagos from './galapagos.js';
import * as altiplano from './altiplano.js';
import * as aotearoa from './aotearoa.js';
import * as cypress from './cypress.js';
import * as borneo from './borneo.js';
import * as steppe from './steppe.js';
import * as kamchatka from './kamchatka.js';
import * as patagonia from './patagonia.js';
import * as sahara from './sahara.js';
import * as iceland from './iceland.js';
import * as openocean from './openocean.js';
import * as amazon from './amazon.js';
import * as fynbos from './fynbos.js';

export const LANDS = {
  redcentre, madagascar, namib, pantanal, altiplano, tibet, galapagos, steppe, borneo, cypress, patagonia, sahara,
  aotearoa, kamchatka, iceland, openocean, amazon, fynbos
};

/* WHICH NUMBERS LIE THERE. The regions that were there before them are drawn as they always were, and then some of the
   numbers go to a later one instead, by dice of their own: as many as these weigh among them all. So a number keeps its
   old world unless it goes to a new land, and those the README, the documents and the skills speak of (KEPT) never do */
const KEPT = new Set([
  1, 2, 3, 4, 5, 6, 8, 10, 11, 12, 13, 14, 15, 17, 20, 21, 22, 23, 26, 27, 28, 29, 30, 34, 36, 38, 39, 40, 42,
  45, 48, 53, 60, 62, 63, 70, 73, 79, 89, 102, 111, 113, 118, 119, 124, 125, 133, 143, 153, 185, 216, 223, 275,
  284, 291, 314, 389, 407, 451, 465, 470, 478, 590, 595, 609, 715, 717, 748, 904, 974, 1176, 1205
]);
/* the numbers a land names as good are its own, however many lands are added after it */
const GOOD_OF = new Map(Object.entries(LANDS).flatMap(([key, {PLACE}]) => (PLACE.good || []).map(seed => [seed, key])));
const total = weights => Object.values(weights).reduce((sum, weight) => sum + weight, 0);
/* later, before: how much each region weighs; the key of a later one, or null */
export function laterLand(seed, later, before) {
  const all = total(later);
  if (!all || KEPT.has(seed)) return null;
  if (GOOD_OF.has(seed)) return GOOD_OF.get(seed);
  let state = Math.imul(seed ^ 0x5bd1e995, 0x9e3779b1);
  state = Math.imul(state ^ (state >>> 15), 0x85ebca6b);
  state = Math.imul(state ^ (state >>> 13), 0xc2b2ae35);
  let left = (((state ^ (state >>> 16)) >>> 0) / 4294967296) * (all + total(before));
  return Object.keys(later).find(key => (left -= later[key]) < 0) || null;
}
