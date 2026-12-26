// WHERE ON THE EARTH the regions of nature.js lie, for the globe (globe.js, atlas.js), and a number for a world of
// one: what a click on the globe asks for. Nothing here makes a world or changes one: a number is only looked for,
// and gives the world it always gives.
import {BIOMES, FAUNA} from './nature.js';
import {PARTS, inPart} from './parts.js';
import {STORY} from './stories.js';
import {LANDS} from './newlands.js';
import {kindOf, titlesIn} from './world.js';

/* A MARK ON THE GLOBE. biome: the region; parts: which of its parts (parts.js) lie there, by their keys; none: the
   region is one land. at: latitude and longitude. A region whose parts lie far from each other has a mark for each,
   and each of those a name of its own, or they all look like the same place. One under water lies in its sea */
export const PLACES = [
  {biome: 'boreal', name: 'Scandinavia', parts: ['fennoscandia'], at: [64, 16]},
  {biome: 'boreal', name: 'Western Siberia', parts: ['russia'], at: [61, 74]},
  {biome: 'temperate', at: [51, -2]},
  /* the Serengeti, between Nakuru (0.4 S, 36.1 E) and Saadani (6 S, 38.8 E) */
  {biome: 'savanna', parts: ['sodalakes', 'plains', 'saadani'], at: [-2.6, 35.8]},
  {biome: 'tropical', name: 'The Caribbean', parts: ['caribbean'], at: [18, -69]},
  {biome: 'tropical', name: 'Melanesia', parts: ['southseas'], at: [-12, 163]},
  {biome: 'mediterranean', name: 'Western Mediterranean', parts: ['west', 'camargue'], at: [40, 4]},
  {biome: 'mediterranean', name: 'Eastern Mediterranean', parts: ['east'], at: [36, 26]},
  /* the desert inland, about Tucson, and the peninsula with a sea on both sides */
  {biome: 'desert', name: 'Sonoran Desert', parts: ['sonora'], at: [32, -112]},
  {biome: 'desert', name: 'Baja California', parts: ['baja'], at: [27.3, -112.9]},
  {biome: 'tundra', name: 'Arctic Canada', parts: ['canada'], at: [68, -103]},
  {biome: 'tundra', name: 'Greenland', parts: ['greenland'], at: [70, -46]},
  {biome: 'tundra', name: 'Svalbard', parts: ['svalbard'], at: [78.5, 17]},
  {biome: 'japan', parts: ['hokkaido', 'honshu', 'kyushu', 'sado'], at: [37, 138.5]},
  {biome: 'prairie', parts: ['parkland', 'shortgrass', 'tallgrass', 'rockies'], at: [44, -103]},
  {biome: 'alpine', parts: ['alps', 'trentino'], at: [46.5, 10]},
  {biome: 'mangrove', at: [22, 89.2]},
  {biome: 'reef', at: [-17.5, 147]},
  /* Monterey Bay (36.8 N, 121.9 W) and the Channel Islands (34 N, 119.7 W): the forest out in the sea, the coast on
     land */
  {biome: 'kelp', parts: ['central', 'channel'], at: [33, -122.5]},
  {biome: 'kelpcoast', parts: ['central', 'channel'], at: [38, -121]},
  /* the west side, by the Gerlache Strait */
  {biome: 'antarctic', at: [-65, -62.5]},
  /* and the regions that came later (newlands.js), whose files say it themselves */
  ...Object.entries(LANDS).flatMap(([biome, {PLACE, PARTS}]) => PLACE.marks
    ? PLACE.marks.map(({name, parts, at}) => ({biome, name, parts, at}))
    : [{biome, at: PLACE.at, ...(PARTS && {parts: PARTS.map(part => part.key)})}])
];
/* what a region is called on the globe: short, a place rather than a kind of land */
export const NAMES = {
  boreal: 'The taiga', temperate: 'Atlantic Europe', savanna: 'East Africa', tropical: 'Trade-wind isles',
  mediterranean: 'The Mediterranean',
  desert: 'Sonora and Baja', tundra: 'The Arctic', japan: 'Japan', prairie: 'The Great Plains',
  alpine: 'The Alps', mangrove: 'The Sundarbans', reef: 'Great Barrier Reef', kelp: 'Kelp forest',
  kelpcoast: 'California', antarctic: 'Antarctica',
  ...Object.fromEntries(Object.entries(LANDS).map(([biome, {PLACE}]) => [biome, PLACE.name]))
};
/* the names as one meets them turning the ball: from the Pacific eastward by each region's first mark, the Arctic before
   them all and the Antarctic after, so that neighbours stand together */
const POLAR = 65;
const eastward = biome => {
  const [lat, lon] = PLACES.find(place => place.biome === biome).at;
  return Math.abs(lat) < POLAR ? lon : -360 * Math.sign(lat);
};
export const REGIONS = Object.keys(NAMES).sort((a, b) => eastward(a) - eastward(b));
/* WORLDS KNOWN TO BE GOOD: those README.md and docs/WORLDS.md name, each looked at. Who asks for a region or a season for the
   first time gets such a one, where there is one. By their numbers alone: where they lie is asked of kindOf, so a
   number that a change to world.js sends to another region is simply offered there. Look the list through after such
   a change */
export const GOOD = [
  21, 26, 102, 30, 38, 185, 20, 12, 314, 470, 590, 609, 89, 291, 465, 904, 974, 389, 478, 595, 1205, 124, 1176, 2, 63,
  48, 133, 284,
  ...Object.values(LANDS).flatMap(({PLACE}) => PLACE.good || [])
];

const partsAt = place => (place.parts || []).map(key => PARTS[place.biome].find(part => part.key === key));
export const placesOf = biome => PLACES.filter(place => place.biome === biome);
/* the mark a world lies at; kind: what kindOf says of its number */
export const placeOf = kind =>
  PLACES.find(place => place.biome === kind.biome && (!place.parts || place.parts.includes(kind.part)));

/* what a choice on the globe is called: the mark by its own name, if it has one; else the region */
export const nameOf = (biome, place) => (place && place.name) || NAMES[biome];
/* THE LINE UNDER THE TITLE OF A WORLD begins with the name its place has on the globe, so that who chose the Altiplano
   reads that the red lagoon lies there. A world that is called as its place is says where that lies instead */
export function placeNameOf(W) {
  const name = nameOf(W.biome, placeOf({biome: W.biome, part: W.part ? W.part.key : null}));
  return bare(name) === bare(W.title) ? W.where[0].toUpperCase() + W.where.slice(1) : name;
}
/* and its picture in pictures/places: a mark with a name of its own has one of its own, tundra-svalbard */
export const pictureOf = (biome, place) => (place && place.name ? `${biome}-${place.parts[0]}` : biome) + '.jpg';

/* where a mark with a name of its own lies: in which region, and what its name does not say yet */
const bare = text => text.toLowerCase().replace(/^the /, '');
function whereOf(place) {
  const region = NAMES[place.biome],
    lands = partsAt(place).map(part => part.where).filter(where => bare(where) !== bare(place.name));
  return lands.some(where => bare(where).startsWith(bare(region))) ? lands : [region, ...lands];
}
/* the animals there, those first that the fewest of the region's other marks have: they set the place apart */
function animalsOf(place) {
  const faunaAt = each => partsAt(each).flatMap(part => inPart(BIOMES[each.biome], part).fauna),
    others = placesOf(place.biome).filter(each => each !== place).map(faunaAt),
    shared = key => others.filter(fauna => fauna.includes(key)).length;
  return faunaAt(place).sort((a, b) => shared(a) - shared(b));
}

/* what is worth knowing of it (stories.js): the short part and the rest */
export const storyOf = (biome, place) => STORY.get(pictureOf(biome, place).slice(0, -4)) || [];
/* 18° N, 69° W; nothing for a mark that stands for several lands: Hokkaido does not lie where the mark of Japan is */
const degrees = (value, plus, minus) => `${Math.round(Math.abs(value))}° ${value < 0 ? minus : plus}`;
export const bearingsOf = ({at: [lat, lon], parts = []}) =>
  parts.length > 1 ? '' : `${degrees(lat, 'N', 'S')}, ${degrees(lon, 'E', 'W')}`;
/* of the names of a world's animals those first that live at the fewest marks of the globe: they are worth looking for */
let marksWith = null;
export function rareFirst(entries) {
  if (!marksWith) {
    marksWith = new Map();
    for (const place of PLACES) {
      const here = (place.parts ? partsAt(place) : [null]).map(part => inPart(BIOMES[place.biome], part)),
        lists = here.flatMap(land => [land.fauna, land.smallLife, land.reef?.fauna, land.gardens?.fauna]),
        names = new Set(lists.flatMap(list => list || []).map(key => FAUNA[key].name));
      for (const name of names) marksWith.set(name, (marksWith.get(name) || 0) + 1);
    }
  }
  const marks = ({name}) => marksWith.get(name) || PLACES.length;
  return [...entries].sort((a, b) => marks(a) - marks(b));
}

/* WHAT A CLICK MAY GIVE: the titles of the worlds of a choice, for its card, or its picture would be taken for the one
   world there. Those first that come often in every one of its seasons: a card may not name what the season that is then
   chosen never has. More: are there others besides */
const NAMED = 3;
function worldsOf(places, biome, seasons) {
  const keys = places.flatMap(place => place.parts || []),
    chances = new Map();
  seasons.forEach((season, i) => {
    for (const {title, part, chance} of titlesIn(biome, season)) {
      if (part && !keys.includes(part)) continue;
      if (!chances.has(title)) chances.set(title, seasons.map(() => 0));
      chances.get(title)[i] += chance;
    }
  });
  const least = title => Math.min(...chances.get(title)),
    titles = [...chances.keys()].sort((a, b) => least(b) - least(a)),
    always = titles.filter(title => least(title) > 0).slice(0, NAMED);
  return {titles: always, more: titles.length > always.length};
}

/* what the globe tells of a region, at one of its marks or, without a place, at all of them: where it lies, its story,
   what its worlds are called, the seasons it can be seen in (key and name) and some of the animals that live there */
export function about(biome, place) {
  const places = place ? [place] : placesOf(biome),
    region = BIOMES[biome],
    parts = places.flatMap(partsAt),
    seasons = Object.keys(region.seasons).filter(
      season => !parts.length || parts.some(part => !part.seasons || part.seasons.includes(season))
    ),
    named = !!place && !!place.name,
    animals = named ? animalsOf(place)
      : (parts.length ? parts : [null]).flatMap(part => inPart(region, part).fauna.slice(0, 2));
  return {
    name: nameOf(biome, place),
    where: named ? whereOf(place) : parts.length ? [...new Set(parts.map(part => part.where))] : [region.where],
    story: storyOf(biome, place),
    worlds: worldsOf(places, biome, seasons),
    seasons: seasons.map(key => ({key, name: region.season[key].name})),
    animals: [...new Set(animals.map(key => FAUNA[key].name))].slice(0, 3)
  };
}

/* A NUMBER whose world lies there: numbers are thrown until kindOf says so, which makes no world. ask: {biome, place,
   season}, of which place and season may be left out; seen: the shapes to keep away from (as N does, main.js), let go
   after half of the throws; given: the good ones that have been shown before. Null if none came up */
const MOST = 40000;
export function seedFor(ask, {shapes = [], given = [], random = Math.random} = {}) {
  const fits = seed => {
    const kind = kindOf(seed);
    return kind.biome === ask.biome && (!ask.season || kind.season === ask.season) &&
      (!ask.place || placeOf(kind) === ask.place) ? kind : null;
  };
  const good = GOOD.filter(seed => !given.includes(seed) && fits(seed));
  if (good.length) return good[Math.floor(random() * good.length)];
  let last = null;
  for (let i = 0; i < MOST; i++) {
    const seed = 1 + Math.floor(random() * 999983),
      kind = fits(seed);
    if (!kind) continue;
    if (i > MOST / 2 || !shapes.includes(kind.layout)) return seed;
    last = seed;
  }
  return last;
}
