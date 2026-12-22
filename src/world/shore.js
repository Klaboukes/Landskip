// THE SHORE: the small animals of the water's edge, and where each of them really lives. nature.js takes the kinds up
// into the catalogue and gives each region its own (SHORES); world.js lays them along the water (shoreLife);
// crawlers.js moves and paints them, but for the sanderling, which walks on two legs and is with the waders
// (waders.js). Ranges and months were looked up in GBIF's records on 2026-12-22, by box, and stand beside each region
// below.
import {rgb, wader, crawler} from './kinds.js';

/* crawler(name, latin, size, n, colour of the back, what else). size: across its legs as it stands (a mudskipper: its
   length), in metres; n: how many in a group; groups: how many groups; rad: how wide a group spreads. back2: the
   markings on the back; legs, claw: their colours; tip: the fingers of the claw; eye: the eyes; shell: the house of a
   hermit crab, two colours of it (each takes one); horn: a point above each eye; blue: a mudskipper's spots. apart:
   how far one keeps from the next. at: where on the shore the group has its middle, how high above the water, from
   and to; band: how far down and up it goes from there; flat: only where the shore is nearly level, where mud and
   fine sand lie (the steepest slope it will have) */
export const FAUNA = {
  /* they dig: a crab of the open sand, pale, with eyes on stalks, the fastest there is */
  atlanticghost: crawler('Atlantic ghost crab', 'Ocypode quadrata', 0.15, [3, 7], rgb(0.8, 0.72, 0.54), {
    back2: rgb(0.52, 0.44, 0.32), legs: rgb(0.84, 0.76, 0.58), claw: rgb(0.93, 0.9, 0.84), at: [0.35, 0.9],
    band: [0.08, 1.7], rad: 5, apart: 1.3, groups: [2, 3]
  }),
  hornedghost: crawler('Horned ghost crab', 'Ocypode ceratophthalmus', 0.18, [3, 7], rgb(0.4, 0.37, 0.28), {
    horn: 1, back2: rgb(0.17, 0.14, 0.11), legs: rgb(0.62, 0.56, 0.44), claw: rgb(0.88, 0.84, 0.76), at: [0.35, 0.9],
    band: [0.08, 1.7], rad: 5, apart: 1.4, groups: [2, 3]
  }),
  pinkghost: crawler('Pink ghost crab', 'Ocypode ryderi', 0.15, [3, 8], rgb(0.86, 0.6, 0.6), {
    back2: rgb(0.66, 0.36, 0.44), legs: rgb(0.88, 0.62, 0.6), claw: rgb(0.95, 0.82, 0.8), at: [0.35, 0.9], band: [0.08,
      1.7],
    rad: 5, apart: 1.3, groups: [2, 3]
  }),
  stimpsonghost: crawler('Stimpson’s ghost crab', 'Ocypode stimpsoni', 0.1, [4, 9], rgb(0.6, 0.27, 0.17), {
    back2: rgb(0.36, 0.16, 0.12), legs: rgb(0.66, 0.36, 0.24), claw: rgb(0.86, 0.62, 0.5), at: [0.35, 0.9],
    band: [0.08, 1.6], rad: 4.5, apart: 0.9, groups: [2, 3]
  }),
  /* a crowd on the mud, each at its own hole; the male has one claw as large as himself, and waves it */
  rosefiddler: crawler('Rose fiddler crab', 'Tubuca rosea', 0.055, [45, 90], rgb(0.2, 0.2, 0.27), {
    back2: rgb(0.42, 0.52, 0.66), legs: rgb(0.44, 0.2, 0.2), claw: rgb(0.86, 0.32, 0.26), tip: rgb(0.95, 0.72, 0.66),
    at: [0.12, 0.4], band: [0.04, 0.8], rad: 2.6, apart: 0.18, flat: 0.12, groups: [2, 3]
  }),
  mexicanfiddler: crawler('Mexican fiddler crab', 'Leptuca crenulata', 0.034, [40, 80], rgb(0.66, 0.6, 0.48), {
    back2: rgb(0.4, 0.33, 0.24), legs: rgb(0.52, 0.44, 0.33), claw: rgb(0.92, 0.87, 0.78), tip: rgb(0.97, 0.95, 0.9),
    at: [0.12, 0.4], band: [0.04, 0.8], rad: 2, apart: 0.18, flat: 0.12, groups: [2, 3]
  }),
  /* broad and green, close to the ground, in the weed the water left */
  shorecrab: crawler('Common shore crab', 'Carcinus maenas', 0.13, [3, 7], rgb(0.2, 0.25, 0.1), {
    back2: rgb(0.44, 0.45, 0.22), legs: rgb(0.32, 0.31, 0.13), claw: rgb(0.34, 0.33, 0.14), tip: rgb(0.1, 0.08, 0.06),
    at: [0.06, 0.35], band: [-0.04, 0.7], rad: 3.5, apart: 0.5, groups: [2, 3]
  }),
  medshorecrab: crawler('Mediterranean shore crab', 'Carcinus aestuarii', 0.11, [3, 7], rgb(0.34, 0.33, 0.14), {
    back2: rgb(0.6, 0.55, 0.3), legs: rgb(0.52, 0.42, 0.17), claw: rgb(0.54, 0.42, 0.18), tip: rgb(0.14, 0.1, 0.07),
    at: [0.06, 0.35], band: [-0.04, 0.7], rad: 3.5, apart: 0.5, flat: 0.2, groups: [2, 3]
  }),
  /* a soft crab in the shell of a snail, dragged along */
  strawberryhermit: crawler('Strawberry hermit crab', 'Coenobita perlatus', 0.09, [4, 11], rgb(0.76, 0.17, 0.08), {
    back2: rgb(0.96, 0.8, 0.7), legs: rgb(0.8, 0.19, 0.08), claw: rgb(0.76, 0.2, 0.11), tip: rgb(0.95, 0.72, 0.6),
    shell: [[rgb(0.34, 0.33, 0.27), rgb(0.72, 0.68, 0.56)], [rgb(0.66, 0.58, 0.44), rgb(0.42, 0.3, 0.2)]],
    at: [0.5, 1.2], band: [0.12, 2.2], rad: 2.6, apart: 0.22, groups: [2, 3]
  }),
  caribbeanhermit: crawler('Caribbean hermit crab', 'Coenobita clypeatus', 0.1, [4, 11], rgb(0.48, 0.24, 0.15), {
    back2: rgb(0.8, 0.56, 0.36), legs: rgb(0.62, 0.29, 0.16), claw: rgb(0.3, 0.15, 0.36), tip: rgb(0.86, 0.5, 0.3),
    shell: [[rgb(0.74, 0.72, 0.64), rgb(0.16, 0.15, 0.15)], [rgb(0.6, 0.5, 0.38), rgb(0.86, 0.78, 0.64)]],
    at: [0.5, 1.2], band: [0.12, 2.2], rad: 2.6, apart: 0.24, groups: [2, 3]
  }),
  /* a fish out of the water: it rows over the mud on its breast fins */
  mudskipper: crawler('Blue-spotted mudskipper', 'Boleophthalmus boddarti', 0.14, [4, 9], rgb(0.27, 0.25, 0.19), {
    back2: rgb(0.14, 0.12, 0.1), blue: rgb(0.42, 0.72, 0.9), legs: rgb(0.4, 0.38, 0.32), claw: rgb(0.24, 0.23, 0.24),
    at: [0.05, 0.25], band: [-0.02, 0.5], rad: 2.6, apart: 0.5, flat: 0.12, groups: [2, 3]
  }),
  /* in the pale coat of the months it is away from the Arctic */
  sanderling: wader('Sanderling', 'Calidris alba', 0.2, [7, 18], rgb(0.47, 0.49, 0.53), {
    hab: 'swash', bellyc: rgb(0.96, 0.96, 0.95), neckc: rgb(0.76, 0.78, 0.8), legc: rgb(0.05, 0.05, 0.05),
    bill: rgb(0.05, 0.05, 0.05),
    prim: rgb(0.12, 0.12, 0.13), fleck: rgb(0.42, 0.43, 0.46), at: [0.06, 0.14], band: [-0.05, 1.4], rad: 6,
    apart: 0.35, groups: [1, 2]
  })
};

/* WHO IS WHERE, AND WHEN: by region, and by ocean on the trade-wind islands. A kind without seasons is there all
   year. In brackets: how many records GBIF has of it in that part of the Earth. Left out on purpose: the marbled crab
   and Sally Lightfoot (of the bare rock, which these shores do not have), the sandhopper (a centimetre and a half: it
   cannot be shown at its true size), the sanderling of the tundra (there it wears its other coat) and of the South
   Seas (66 records in all of Polynesia) */
export const SHORES = {
  /* Atlantic Europe: the crab goes off into deeper water for the winter (139000: 24000 in September, 5000 a month from
     December on); the sanderling (275000) is least there in June and has its summer coat into August */
  temperate: [['shorecrab', ['spring', 'summer', 'autumn']], ['sanderling', ['autumn', 'winter', 'spring']]],
  /* the coast from Kenya to Tanzania (169); the sanderling (2250) from August to April, few in between */
  savanna: [['pinkghost'], ['sanderling']],
  /* the Mediterranean from Spain to Greece (1476); the sanderling (22800) 100 in June and 200 in July of 1500 to 3000
     in every other month */
  mediterranean: [['medshorecrab'], ['sanderling', ['spring', 'autumn']]],
  /* the Gulf of California (153); the sanderling (3900) hardly any from June to August */
  desert: [['mexicanfiddler'], ['sanderling', ['spring']]],
  /* Honshu to Kyushu: the crab from May to October and none from December to April (133): in the time of the cherries
     it is still in its burrow. The sanderling (3765) on its way, in April and May and from August on */
  japan: [['stimpsonghost', ['summer', 'autumn']], ['sanderling', ['spring', 'autumn']]],
  /* the Sundarbans (224), and the coast of Bengal (143). The whole of that forest stands in the tide: its creeks are
     the sea's as much as its shore is */
  mangrove: [['rosefiddler'], ['mudskipper']],
  /* round the Caribbean (2600, 5800, 21600) */
  caribbean: [['atlanticghost'], ['caribbeanhermit'], ['sanderling']],
  /* Polynesia and Fiji (164, 365) */
  southseas: [['hornedghost'], ['strawberryhermit']]
};

export const LORE = `
Atlantic ghost crab: It can rasp and growl at a rival from inside its burrow. It wets its gills at the edge of the waves.
Horned ghost crab: It has been timed at two metres a second, and then leaps rather than runs. Only the grown ones have horns above their eyes.
Pink ghost crab: It carries the sand out of its burrow in its arms and throws it from the door. Its burrow is its shelter from sun and birds.
Stimpson’s ghost crab: From late autumn to spring it stays deep in its burrow. It is gone from many beaches that people have built on or drive over.
Rose fiddler crab: The male waves his one large claw at every female that passes. He can only eat with the other.
Mexican fiddler crab: It sieves the mud for food and drops what is left in little balls. When the tide comes it shuts its door with a plug.
Common shore crab: It hunts by the tide, and keeps that hour for days in a tank without one. It has travelled the world in ships.
Mediterranean shore crab: Venetian fishermen sell it at the moment it has shed its shell, when it is soft enough to eat whole.
Strawberry hermit crab: It carries sea water in its shell and drinks through its claws. When a larger shell turns up, a whole row of crabs moves house.
Caribbean hermit crab: With its purple claw it shuts the door of its shell. It lives in the hills and comes down to the sea to spawn.
Blue-spotted mudskipper: It breathes through its wet skin and scrapes the mud for algae, its head going from side to side. Quarrels are fought with raised fins.
Sanderling: It runs down after every wave to pick what the water uncovers, and up again before the next. It nests in the far Arctic.
`;
