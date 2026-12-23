// WHO PASSES OVER: geese and cranes on their way, high, in a V or a long wavering line, now and then while a world is
// open (skeins.js has the line, and moves it). A kind that travels through a region has the seasons of that beside it
// in nature.js (passes); it goes over the worlds of a region that names it among its animals, and not in a season in
// which it is away from there. A crane does nothing else here (passing); a goose may also live in the world, but then
// it has a place on the land where it comes down (land, in world.js): one that had none flew its round over the world
// all season, and goes over with the others instead.
// They travel by day and in fair weather, with the wind behind them or on their side, and all of a world the same way:
// geese and cranes wait for such a wind. When each line comes, how it lies to the middle of the world, how high it goes
// and how many birds it has are the seed's. The eye does not turn to it, but of a few ways each line could go by, the
// one is taken that the eye on its loop has longest before it, or half of them would go over behind its back.
//
// AND WHO GOES HOME FOR THE NIGHT, in a day that passes (homing, below).
import {SEA, TAU, eyeAt, hAt, lerp, mkRng, smooth} from './world.js';
import {FAUNA, flightPace} from './nature.js';
import {DAY, whenSun} from './day.js';

/* PASSAGES. first: when the first line is nearest to the middle of the world, in seconds after the world opened, from
   and to: it comes up out of the haze after the land is painted; gap: how long from one line to the next; many: how
   many lines are laid out, after which they come again in the same order; aside: how far from the middle of the world
   they go by, in metres; high: how high over its hills; turn: how far from the way the wind blows they may head, in
   radians, and astray: how much one line differs from another in that; ways: of how many ways past the world the best
   is taken */
export const PASSAGES = {
  first: [125, 260], gap: [250, 460], many: 10, aside: [40, 190], high: [28, 66], turn: 1.1, astray: 0.2,
  ways: 6
};
/* how many birds a line has, from and to, by genus and for a kind of its own: skeins of geese and cranes are some tens;
   snow geese travel in larger ones */
const MANY = {Anser: [22, 64], Branta: [18, 56], Grus: [18, 56], Antigone: [18, 52]},
  MANY_KIND = {snowgoose: [44, 110], whitenapedflight: [8, 24]};

const travelWeather = W =>
  !W.under && !W.scene && W.layout !== 'valley' && W.when.hour !== 'night' &&
    (W.when.weather === 'fair' || W.when.weather === 'grey');
export const passes = (W, def) => !!def.passes && def.passes.includes(W.season) && travelWeather(W);

/* which kinds go over this world: the geese that had no place to come down there, whose rounds are taken out of groups,
   and else one or two of those the region has at that season. isAway: is this kind away now */
export function passers(W, groups, isAway) {
  const R = mkRng(W.seed * 3907 + 29),
    going = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const {species, air, land, rest} = groups[i];
    if (!air || land || rest || !passes(W, species.def)) continue;
    groups.splice(i, 1);
    if (!going.includes(species.key)) going.push(species.key);
    if (!groups.some(group => group.species === species)) W.fauna.splice(W.fauna.indexOf(species), 1);
  }
  const others = W.biomeDef.fauna.filter(key => passes(W, FAUNA[key]) && !going.includes(key) && !isAway(key)),
    wanted = R() < 0.5 ? 2 : 1;
  while (going.length < wanted && others.length) going.push(others.splice(Math.floor(R() * others.length), 1)[0]);
  return going;
}

/* how long, and how large, a line stands in the picture of an eye that goes round its loop (LOOP seconds a round:
   eye.js) and looks where that has it look: its place on the picture against the edges of it, a little inside them */
const LOOP = 780;
function shownTo(W, line, span) {
  let sum = 0;
  for (let since = -75; since <= 75; since += 5) {
    const [x, z, y, lookX, lookZ, lookY] = eyeAt(W, W.eye.dir * TAU * (W.eye.start + (line.at + since) / LOOP)),
      dx = line.x + line.vx * since - x,
      dz = line.z + line.vz * since - z,
      far = Math.hypot(lookX - x, lookZ - z) || 1,
      ahead = (dx * (lookX - x) + dz * (lookZ - z)) / far,
      across = Math.abs(dx * (lookZ - z) - dz * (lookX - x)) / far;
    if (ahead < 30 || across > ahead * 0.72) continue;
    const up = Math.atan2(line.y - y, ahead) - Math.atan2(lookY - y, far);
    if (Math.abs(up) < 0.38) sum += smooth(0.002, 0.018, span / Math.hypot(dx, dz));
  }
  return sum;
}

/* the lines of a world, a group for each kind (group.pass): period, after how many seconds they come again; list: of
   each line when it is nearest to the middle (at), where that is (x, z, and y over the sea), how fast it goes over the
   ground there (vx, vz: its own flight and the wind that carries it), how the wind does (wx, wz), how many birds it has
   (n), and a number of its own for the shape of the line (own) */
export function passages(W, keys, hill) {
  if (!keys.length) return;
  const R = mkRng(W.seed * 3907 + 31),
    between = ([least, most]) => lerp(least, most, R()),
    way = W.wind.az + lerp(-PASSAGES.turn, PASSAGES.turn, R()),
    lists = keys.map(() => []);
  let at = between(PASSAGES.first);
  for (let i = 0; i < PASSAGES.many; i++) {
    const k = i < keys.length ? i : Math.floor(R() * keys.length),
      def = FAUNA[keys[k]],
      heading = way + lerp(-PASSAGES.astray, PASSAGES.astray, R()),
      wx = W.wind.x * W.wind.v,
      wz = W.wind.z * W.wind.v,
      vx = Math.cos(heading) * flightPace(def) + wx,
      vz = Math.sin(heading) * flightPace(def) + wz,
      speed = Math.hypot(vx, vz),
      count = MANY_KIND[keys[k]] || MANY[def.latin.split(' ')[0]];
    let best = null,
      most = -1;
    for (let tries = 0; tries < PASSAGES.ways; tries++) {
      const aside = between(PASSAGES.aside) * (tries % 2 ? 1 : -1),
        line = {
          at, x: W.mid[0] - (vz / speed) * aside, z: W.mid[1] + (vx / speed) * aside,
          y: hill + between(PASSAGES.high), vx, vz, wx, wz
        },
        shown = shownTo(W, line, def.span);
      if (shown > most) {
        most = shown;
        best = line;
      }
    }
    lists[k].push({...best, n: Math.round(lerp(count[0], count[1], R() ** 1.4)), own: R()});
    at += between(PASSAGES.gap);
  }
  const period = at - PASSAGES.first[0] + between(PASSAGES.gap);
  keys.forEach((key, k) => {
    if (!lists[k].length) return;
    const kind = W.fauna.find(entry => entry.key === key) || {key, def: FAUNA[key]};
    if (!W.fauna.includes(kind)) W.fauna.push(kind);
    W.groups.push({
      species: kind, n: Math.max(...lists[k].map(line => line.n)), air: true, cx: W.mid[0], cz: W.mid[1], rad: 150,
      ph: 0, alt: 75, dir: 1,
      r: R(), pass: {period, list: lists[k]}
    });
  });
}

/* HOME FOR THE NIGHT. Gulls, cormorants, egrets, crows, starlings and doves sleep many together, in a wood or by a
   water, and by the last light they come in from where they fed, one loose flock after another, all the same way; after
   sunrise they go out again. Only in a day that passes: these flocks are laid out as its day begins (fauna.js), for a
   kind that lives here by day and is gone by night (hours.js), and the world itself has nothing of them. They fly as
   those that pass over do (skeins.js), but in no line (loose). Those that sleep in a wood come down into its crowns, each
   in a tree of its own choice (perches), and out of them in the morning; those that sleep on the water go over it and on
   out of sight.
   TO_WATER, TO_WOOD: by genus. evening, morning: how high the sun stands as each flock is nearest, in degrees, the last
   of them before it is night; high: how high over the hills, in metres; aside: how far off the common way; most: birds
   in a flock; places, ways: of so many places to sleep and so many ways to each, the one is taken that the eye on its
   loop sees most of, and a flock it has before it for long (enough) counts no more than that; reach: how far from the
   middle of the world such a place may lie;
   leastPace: against the wind they still come on so fast over the ground, in metres a second, or take another way */
const TO_WATER = ['Larus', 'Leucophaeus', 'Chroicocephalus', 'Phalacrocorax', 'Microcarbo', 'Urile', 'Pelecanus'],
  TO_WOOD = ['Bubulcus', 'Corvus', 'Sturnus', 'Agelaius', 'Zenaida', 'Psittacula'],
  HOMING = {
    evening: [8, 4.5, 1], morning: [2, 7], stray: 1.2, high: [18, 34], aside: 26, least: 7, most: 34,
    places: 6, ways: 12, enough: 5, reach: 150, leastPace: 7
  };
const genus = def => def.latin.split(' ')[0];
export function homing(W, day, groups) {
  if (W.under || W.scene || W.layout === 'valley') return [];
  const R = mkRng(W.seed * 3907 + 37),
    kinds = [];
  for (const {species, crowd, band} of groups) {
    const def = FAUNA[species.key],
      own = [...TO_WATER, ...TO_WOOD].includes(genus(def));
    if (own && def.form === 'flock' && def.habit === 'dayhid' && !crowd && !band && !kinds.includes(species.key))
      kinds.push(species.key);
  }
  const wanted = R() < 0.4 ? 2 : 1,
    going = [];
  while (going.length < wanted && kinds.length) going.push(kinds.splice(Math.floor(R() * kinds.length), 1)[0]);
  return going.map(key => homeward(W, day, key, R)).filter(Boolean);
}
/* the flocks of one kind, as a group that passes over */
function homeward(W, day, key, R) {
  const def = FAUNA[key],
    span = def.span,
    wx = W.wind.x * W.wind.v,
    wz = W.wind.z * W.wind.v,
    pace = flightPace(def);
  const flocks = [];
  for (const rises of [false, true])
    for (const height of rises ? HOMING.morning : HOMING.evening) {
      const at = whenSun(day, height + (R() - 0.5) * 2 * HOMING.stray, rises);
      if (at === null) continue;
      flocks.push({
        at, rises, aside: (R() - 0.5) * 2 * HOMING.aside, over: lerp(...HOMING.high, R()), own: R(), loose: true,
        n: Math.round(Math.min(HOMING.most, Math.max(HOMING.least, lerp(def.n[0], def.n[1], R()))))
      });
    }
  /* each flock laid over the place they make for, on their common way: out as in, the other way round */
  const lay = ([x, z], heading) =>
    flocks.map(({aside, over, ...flock}) => {
      const {rises} = flock;
      const way = rises ? heading + Math.PI : heading,
        vx = Math.cos(way) * pace + wx,
        vz = Math.sin(way) * pace + wz,
        speed = Math.hypot(vx, vz) || 1;
      return {
        ...flock, x: x - (vz / speed) * aside, z: z + (vx / speed) * aside, y: W.hill + over, vx, vz, wx, wz
      };
    });
  let best = null,
    most = -1;
  let place = null,
    settled = null;
  for (let i = 0; i < HOMING.places * HOMING.ways; i++) {
    if (i % HOMING.ways === 0) place = roostNear(W, TO_WATER.includes(genus(def)), R);
    const heading = R() * TAU;
    if (!place) continue;
    const list = lay(place, heading);
    if (list.some(({vx, vz}) => Math.hypot(vx, vz) < HOMING.leastPace)) continue;
    const shown = list.reduce(
      (sum, line, k) => sum + Math.min(HOMING.enough, shownTo(W, line, span * 0.8)) * (flocks[k].rises ? 0.5 : 1), 0
    );
    if (shown > most) {
      most = shown;
      best = list;
      settled = place;
    }
  }
  if (!best || !best.length) return null;
  if (!TO_WATER.includes(genus(def))) {
    const perches = crowns(W, ...settled);
    if (perches.length) for (const line of best) line.perches = perches;
  }
  return {
    species: {key, def}, n: Math.max(...best.map(line => line.n)), air: true, cx: W.mid[0], cz: W.mid[1], rad: 150,
    ph: 0, alt: 40, dir: 1, r: R(), pass: {period: DAY, list: best, home: true}
  };
}
/* how high a tree is; 0 for a shrub, in which none of them sleeps */
function treeHigh(W, plant) {
  const {def} = W.flora[plant.species];
  return def.small || plant.reef ? 0 : def.h[1] * (plant.s || 1);
}
/* the crowns of a wood that birds come down into: x, y, z, a little under the top of each tree near its middle */
function crowns(W, x, z) {
  const found = [];
  for (const plant of W.plants) {
    const tall = treeHigh(W, plant);
    if (tall < 5 || Math.abs(plant.x - x) > 24 || Math.abs(plant.z - z) > 24) continue;
    found.push([plant.x, plant.y + tall * 0.62, plant.z, tall * 0.13]);
  }
  return found;
}
/* a place such birds would sleep at: over the water, or where trees stand close; null if a few throws find none */
function roostNear(W, water, R) {
  for (let i = 0; i < 40; i++) {
    const [x, z] = [0, 1].map(k => W.mid[k] + (R() - 0.5) * 2 * HOMING.reach);
    if (water) {
      if (hAt(W, x, z) < SEA - 0.3) return [x, z];
      continue;
    }
    let trees = 0;
    for (const plant of W.plants)
      if (Math.abs(plant.x - x) < 20 && Math.abs(plant.z - z) < 20 && treeHigh(W, plant) >= 5) trees++;
    if (trees > 5) return [x, z];
  }
  return null;
}
