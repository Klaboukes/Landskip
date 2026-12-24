// WHERE IN A REGION. A region of nature.js may be several lands or seas that do not have the same kinds: the trade winds
// blow over two oceans, the red-crowned crane is of Hokkaido alone, a cork oak is of the western Mediterranean. Its
// parts are here, by the key of the region, and a world of it lies in one of them, drawn with its seed (W.part). What
// lives where was looked up kind by kind: docs/RANGES.md.
//
//   key      its name in the code
//   where    its name under the title of the world; bySea: the same where its sea is painted (reef, in nature.js)
//   weight   how often it is drawn against the others (1)
//   layouts  the shapes its worlds have, seasons: the seasons, if not all of the region's. For every shape a region
//            has, in each season, there is a part (tools/checks.mjs looks)
//   not      the kinds of the region that are not there: on its land, in its sea and in the gardens under water
//   away     who is not there in a season, besides those the region says are away
//   inland   no sea is near, so its worlds have no shape with water to the horizon, but for a delta: that lies in a great
//            lake. Nothing of the sea's shore is there (seaOf in world.js); a region may have the same word (nature.js)
//   titles   what its worlds are called, where the region's own names do not fit
//   own      what it has in place of the lists of the region (the Caribbean, which shares little with the South Seas)
import * as caribbean from './caribbean.js';
import {SHORES} from './shore.js';
import {LANDS} from './newlands.js';

/* the sea of California: what is of the cool water north of Point Conception, and what of the warm water south of it */
const SOUTHERN_SEA = ['goldengorgonian', 'redgorgonian', 'garibaldi', 'giantseabass', 'hornshark'],
  CENTRAL_SEA = ['bullkelp', 'plumose', 'blackrockfish'];
export const PARTS = {
  boreal: [
    {key: 'fennoscandia', where: 'Norway, Sweden and Finland', weight: 2, not: ['larch', 'siberianfir', 'siberianspruce']},
    {
      key: 'russia', where: 'the taiga beyond the Urals', layouts: ['lakes', 'plain', 'hills', 'river', 'wetland', 'valley'],
      inland: 1, not: ['spruce', 'minke', 'europeangoldenplover']
    }
  ],
  savanna: [
    /* the lesser flamingo lives on the soda lakes, where no papyrus stands */
    {
      key: 'sodalakes', where: 'the Rift Valley of East Africa', weight: 2, layouts: ['lakes'], inland: 1, not: ['papyrus'],
      titles: {lakes: 'Soda lake'}
    },
    {
      key: 'plains', where: 'the plains of East Africa', layouts: ['lakes', 'plain', 'hills', 'river', 'delta', 'wetland'],
      inland: 1, not: ['lesserflamingo', 'flamingoflight'],
      /* the water before it is one of the great lakes, where the Omo or the Mara comes out */
      titles: {delta: 'Delta in a great lake'}
    },
    /* the one place where the great animals of the savanna come down to the sea */
    {
      key: 'saadani', where: 'Saadani, on the coast of Tanzania', layouts: ['coast', 'bay'],
      not: ['gazelle', 'cheetah', 'flamingoflight', 'superbstarling', 'whitefrontedbeeeater', 'dikdik', 'baboon']
    }
  ],
  tropical: [
    {key: 'caribbean', where: 'the Caribbean', not: [], own: {...caribbean.OWN, reef: caribbean.REEF, shore: SHORES.caribbean}},
    {key: 'southseas', where: 'the Solomon Islands and Vanuatu', not: [], own: {shore: SHORES.southseas}}
  ],
  mediterranean: [
    {
      key: 'west', where: 'the western Mediterranean', layouts: ['bay', 'island', 'archipelago', 'coast', 'hills', 'river', 'plain'],
      not: ['datepalm', 'cyclamen', 'krikri', 'goldenjackal', 'monkseal', 'camargue', 'chukar']
    },
    {
      key: 'camargue', where: 'the Camargue, where the Rhône meets the sea', weight: 2, layouts: ['delta'],
      not: ['datepalm', 'cyclamen', 'krikri', 'goldenjackal', 'monkseal', 'mouflon', 'chukar']
    },
    {
      key: 'east', where: 'the eastern Mediterranean',
      not: ['corkoak', 'lavender', 'camargue', 'goldenwrack', 'redleg', 'rabbit']
    }
  ],
  desert: [
    /* the desert of the saguaro, inland; the sea worlds of the region are Baja's, a land with a sea on both sides */
    {
      key: 'sonora', where: 'the Sonoran Desert', weight: 2, layouts: ['plain', 'hills', 'river', 'valley'], inland: 1,
      not: [
        'boojum', 'fanpalm', 'datilillo', 'californiaquail', 'yellowfooted', 'eleganttern', 'brownbooby',
        'snowyegret', 'willet', 'godwit', 'longbilled', 'americanoystercatcher'
      ]
    },
    {
      key: 'baja', where: 'Baja California', bySea: 'Baja California, on the Gulf', layouts: ['bay', 'island', 'coast', 'plain', 'hills'],
      not: ['saguaro', 'penstemon', 'soaptree', 'gambelquail', 'javelina']
    }
  ],
  tundra: [
    {key: 'canada', where: 'Arctic Canada', not: ['avens', 'pinkfoot', 'barnacle', 'reindeer']},
    {
      key: 'greenland', where: 'Greenland',
      not: ['sandhill', 'sandhillflight', 'tundraswan', 'arcticlupine', 'reindeer', 'americangoldenplover']
    },
    /* a few low plants, one deer and no other grazer; the sea is open far into autumn */
    {
      key: 'svalbard', where: 'Svalbard', seasons: ['summer', 'autumn'],
      layouts: ['lakes', 'archipelago', 'bay', 'island', 'coast', 'plain', 'wetland', 'river', 'hills'],
      not: [
        'arcticwillow', 'rosebay', 'bearberry', 'cottongrass', 'arcticlupine', 'lousewort', 'riverbeauty',
        'arcticavens', 'caribou', 'muskox', 'arctichare', 'arcticwolf', 'raven', 'snowgoose', 'tundraswan',
        'sandhill', 'sandhillflight', 'americangoldenplover', 'longspur'
      ]
    }
  ],
  japan: [
    {
      key: 'hokkaido', where: 'Hokkaido, in the north of Japan',
      titles: {hills: 'Forest hills of the north', river: 'Northern river', plain: 'Fields of the north'},
      not: [
        'cherry', 'blackpine', 'sugi', 'bamboo', 'hinoki', 'redpine', 'zelkova', 'camphor', 'kaki', 'camellia',
        'hydrangea', 'nandina', 'enkianthus', 'spiderlily', 'nogiku', 'macaque', 'serow', 'moonbear', 'boar', 'toki',
        'whitenaped', 'whitenapedflight', 'littleegret', 'stimpsonghost', 'greenpheasant', 'azuremagpie',
        'goldbandlily'
      ],
      away: {winter: ['whitefront', 'beangoose', 'heron', 'osprey', 'greystarling', 'turtledove', 'coot', 'grebe']}
    },
    {
      key: 'honshu', where: 'Honshu, in Japan', weight: 2,
      not: [
        'ezomatsu', 'todomatsu', 'nandina', 'redcrowned', 'stellers', 'eagle', 'toki', 'whitenaped', 'whitenapedflight', 'brownbear',
        'mountainhare'
      ],
      away: {spring: ['whooper', 'whitefront', 'beangoose']}
    },
    /* snow lies there on few days: no winter of the snow country */
    {
      key: 'kyushu', where: 'Kyushu, in the south of Japan', seasons: ['spring', 'summer', 'autumn'],
      layouts: ['archipelago', 'bay', 'island', 'coast', 'hills', 'river', 'valley', 'plain'],
      not: [
        'sargentcherry', 'ezomatsu', 'todomatsu', 'whitebirch', 'katakuri', 'jprimrose', 'kisuge', 'mizubasho',
        'redcrowned', 'stellers', 'eagle', 'toki', 'serow', 'moonbear', 'brownbear', 'mountainhare', 'whooper',
        'whitefront', 'beangoose', 'azuremagpie', 'goldbandlily', 'flyagaric'
      ]
    },
    {
      key: 'sado', where: 'Sado, the island of the crested ibis', weight: 0.5, layouts: ['island', 'coast', 'bay', 'plain'],
      not: [
        'ezomatsu', 'todomatsu', 'whitebirch', 'camphor', 'nandina', 'enkianthus', 'nogiku', 'redcrowned',
        'stellers', 'eagle', 'whitenaped', 'whitenapedflight', 'macaque', 'serow', 'moonbear', 'brownbear', 'redfox',
        'sika', 'boar', 'mountainhare', 'uralowl', 'azuremagpie', 'goldbandlily', 'turnstone', 'dunlin',
        'blackheadedgull', 'flyagaric'
      ],
      away: {spring: ['whooper', 'whitefront', 'beangoose']}
    }
  ],
  prairie: [
    {
      key: 'parkland', where: 'the aspen parkland of Canada', layouts: ['lakes', 'plain', 'hills', 'river', 'wetland'],
      not: [
        'ponderosa', 'rmjuniper', 'lodgepole', 'sagebrush', 'swiftfox', 'jackrabbit', 'bobcat', 'prairiechicken',
        'prairiedog', 'milkweed', 'switchgrass', 'puffball'
      ]
    },
    {
      key: 'shortgrass', where: 'the shortgrass plains of the west', layouts: ['plain', 'hills', 'river'],
      not: [
        'bluespruce', 'paperbirch', 'lodgepole', 'wolfwillow', 'paintbrush', 'wolf', 'moose', 'blackbear',
        'sharptail', 'godwit', 'milkweed', 'puffball', 'flyagaric'
      ],
      away: {summer: ['sandhill']}
    },
    {
      key: 'tallgrass', where: 'the tallgrass prairie of Kansas and Nebraska', layouts: ['plain', 'hills', 'river', 'wetland'],
      titles: {wetland: 'Prairie marsh'},
      not: [
        'bluespruce', 'paperbirch', 'lodgepole', 'ponderosa', 'rmjuniper', 'wolfwillow', 'sagebrush', 'paintbrush',
        'wolf', 'moose', 'blackbear', 'elk', 'swiftfox', 'pronghorn', 'muledeer', 'goldeneagle', 'sharptail',
        'godwit', 'longbilled', 'raven', 'prairiedog', 'woodlily', 'flyagaric'
      ],
      away: {summer: ['sandhill']}
    },
    {
      key: 'rockies', where: 'the foot of the Rocky Mountains', layouts: ['valley'],
      not: [
        'whooping', 'swiftfox', 'jackrabbit', 'buroak', 'greenash', 'sumac', 'prairiechicken', 'prairiedog',
        'milkweed', 'switchgrass', 'puffball'
      ]
    }
  ],
  alpine: [
    {key: 'alps', where: 'the Alps', weight: 4, not: ['brownbear']},
    /* the only bears of the Alps are there */
    {key: 'trentino', where: 'the Alps of Trentino', not: []}
  ],
  kelp: [
    {key: 'central', where: 'Monterey and Big Sur', not: SOUTHERN_SEA},
    {key: 'channel', where: 'the Channel Islands of California', not: CENTRAL_SEA}
  ],
  kelpcoast: [
    {
      key: 'central', where: 'Monterey and Big Sur', layouts: ['coast', 'bay'],
      not: ['torreypine', 'islandironwood', 'redsandverbena', 'islandfox', ...SOUTHERN_SEA, 'lemonadeberry']
    },
    {
      key: 'channel', where: 'the Channel Islands of California', layouts: ['island', 'archipelago'],
      not: [
        'montereycypress', 'montereypine', 'buckeye', 'ceanothus', 'monkeyflower', 'skylupine', 'farewell',
        'beachstrawberry', 'muledeer', 'elk', 'coyote', 'bobcat', 'condor', ...CENTRAL_SEA, 'californiaquail',
        'brushrabbit', 'redwing', 'douglasiris'
      ]
    }
  ],
  /* the regions that came later say theirs in their own files */
  ...Object.fromEntries(Object.entries(LANDS).filter(([, land]) => land.PARTS).map(([key, land]) => [key, land.PARTS]))
};

/* the parts of a region where a world of this shape can lie in this season */
export const partsFor = (biome, layout, season) =>
  (PARTS[biome] || []).filter(
    part => (!part.layouts || part.layouts.includes(layout)) && (!part.seasons || part.seasons.includes(season))
  );
/* one of them, by a roll of 0 to 1; null for a region that is one land */
export function partOf(biome, layout, season, roll) {
  const parts = partsFor(biome, layout, season);
  let left = roll * parts.reduce((sum, part) => sum + (part.weight || 1), 0);
  return parts.find(part => (left -= part.weight || 1) < 0) || parts.at(-1) || null;
}

/* a sea or the gardens under water (reef and gardens in nature.js), without the kinds that keep turns away */
function lifeOf(sea, keep) {
  const keys = list => list && list.filter(keep),
    shares = list => list && list.filter(([key]) => keep(key)),
    groups = list => list && list.map(([kinds, count]) => [kinds.filter(keep), count]).filter(([kinds]) => kinds.length);
  return {
    ...sea, trees: keys(sea.trees), lead: shares(sea.lead), between: shares(sea.between), fauna: keys(sea.fauna), shoals: keys(sea.shoals),
    garden: groups(sea.garden), ...(sea.forest ? {forest: {...sea.forest, kelps: shares(sea.forest.kelps)}} : {})
  };
}
/* a region as it is in one part of it: its lists without what does not live there. The same object each time */
const made = new Map();
export function inPart(region, part) {
  if (!part) return region;
  if (made.has(part)) return made.get(part);
  const whole = {...region, ...(part.own || {})},
    keep = key => !part.not.includes(key),
    here = {...whole, where: part.where, titles: {...whole.titles, ...(part.titles || {})},
      inland: whole.inland || part.inland};
  for (const list of ['trees', 'shrubs', 'low', 'fauna', 'smallLife']) if (whole[list]) here[list] = whole[list].filter(keep);
  if (whole.shore) here.shore = whole.shore.filter(([key]) => keep(key));
  for (const sea of ['reef', 'gardens']) if (whole[sea]) here[sea] = lifeOf(whole[sea], keep);
  if (part.away) {
    here.season = {...whole.season};
    for (const [season, gone] of Object.entries(part.away))
      here.season[season] = {...whole.season[season], away: [...(whole.season[season].away || []), ...gone]};
  }
  made.set(part, here);
  return here;
}
