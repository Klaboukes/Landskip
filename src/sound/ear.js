// What can be heard in a world from where the eye is: numbers only, no sound. voices.js makes the sound of them, and so
// does tools/listen.html, which measures it; both are given the same numbers.
// The ear reads the world, its wind and its swell, and changes nothing in them.
// An impression, as the strokes are: moving air, what it blows through, water at its edge, rain, and the dull world
// under the surface. No animal has a voice: a call that is wrong for its kind is worse than none.
import {SEA, MAP, LAYOUTS, clamp, lerp, smooth, fbm, groundAt, grownAt} from '../world/world.js';
import {gustAt, puffAt, swellPhases, SWELL} from '../world/wind.js';

/* THE VOICES, and how loud each is, in decibels before its filters (voices.js), where it is at its fullest: a wood or
   a meadow all round, a wind of strength 1, an open shore right below. These are what to turn when one is too loud */
export const FULL = {
  air: -25, leaves: -15, needles: -13, grass: -25, reeds: -23, surf: -15, boom: -18, lap: -34, rain: -26, under: -25,
  stir: -40
};
export const VOICES = Object.keys(FULL);
/* NOT TOO LOUD, NOT LOST. A storm on an open shore is louder than a still day, but not by as much as outdoors: of what
   all voices together come to over HIGHEST or under LOWEST (dB) half is left, taken from all alike. So nothing has to
   be cut off, and nobody has to turn it up or down from one world to the next */
const HIGHEST = -23,
  LOWEST = -32,
  LEFT = 0.5;
/* a voice as good as silent */
export const SILENT = -80;
/* so many decibels the surf may be over the wind before it gives way (heard) */
const AHEAD = 2;

/* THE MAP OF WHAT SOUNDS: squares of CELL metres, each with how much of it is under broad leaves, under needles, under
   grass, and under what knocks and rustles dry (reeds, palms, bamboo); and the points of the shore, STEP metres apart
   */
const CELL = 24,
  CELLS = MAP / CELL,
  STEP = 8,
  LAYERS = 4 /* a crown is leaf upon leaf, and counts for so many times the ground it stands over */,
  FETCH = 160; /* over so much open water the waves of the sea come in; over less it only laps */
const NEEDLES = new Set(['spire', 'pine', 'column']),
  FRONDS = new Set(['palm', 'bamboo']),
  MUTE = new Set(['cactus', 'wands']);

/* made once a world, a row at a time (a generator: sound.js goes on with it between frames, a few milliseconds each)
   */
export function* survey(W) {
  const place = {W, cells: [], shore: []};
  if (W.under) return place;
  const cells = Array.from({length: CELLS * CELLS}, () => ({leaves: 0, needles: 0, grass: 0, reeds: 0, top: 0})),
    at = v => Math.floor((v + MAP / 2) / CELL);
  for (const plant of W.plants) {
    const entry = W.flora[plant.species],
      i = at(plant.x),
      j = at(plant.z);
    if (!entry || !entry.leaf || plant.reef || MUTE.has(entry.def.form)) continue;
    if (i < 0 || j < 0 || i >= CELLS || j >= CELLS) continue;
    const def = entry.def,
      height = lerp(def.h[0], def.h[1], clamp((plant.s - 0.5) * 1.6, 0, 1)),
      crown = height * (def.w || 0.3),
      cell = cells[j * CELLS + i],
      voice = NEEDLES.has(def.form) ? 'needles' : FRONDS.has(def.form) ? 'reeds' : 'leaves';
    cell[voice] += (LAYERS * 0.8 * crown * crown) / (CELL * CELL);
    cell.top = Math.max(cell.top, height * 0.7);
  }
  yield;
  /* the grass, as grownAt has it; the reeds, by the sum that lays their beds in flora.js: change it and this follows
     */
  const reed = W.low.find(low => low.def.kind === 'reed'),
    grasses = W.low.filter(low => low.def.kind === 'grass'),
    sparse = grasses.reduce((sum, low) => sum + (low.def.sparse || 1), 0) / (grasses.length || 1),
    cover = grasses.length ? sparse * (W.snow ? 0.25 : 1) : 0;
  for (let j = 0; j < CELLS; j++) {
    for (let i = 0; i < CELLS; i++) {
      const cell = cells[j * CELLS + i];
      cell.x = (i + 0.5) * CELL - MAP / 2;
      cell.z = (j + 0.5) * CELL - MAP / 2;
      cell.y = Math.max(groundAt(W, cell.x, cell.z), SEA);
      for (let k = 0; k < 4; k++) {
        const x = cell.x + (k & 1 ? 6 : -6),
          z = cell.z + (k & 2 ? 6 : -6),
          height = groundAt(W, x, z) - SEA;
        if (cover) cell.grass += (grownAt(W, x, z) * cover) / 4;
        if (reed && height > -0.4 && height < 0.9)
          cell.reeds += fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52) ? 0.25 : 0;
      }
      for (const voice of ['leaves', 'needles', 'grass', 'reeds']) cell[voice] = Math.min(cell[voice], 1);
      cell.grass *= 1 - 0.7 * Math.min(cell.leaves + cell.needles, 1);
      place.cells.push(cell);
    }
    yield;
  }
  /* the shore: where the ground goes under between one step and the next. How far the water lies open before it says
     whether waves come in there; where the land goes on past the map on every side there is no sea, only ponds and
     rivers. Where the water's edge is frozen nothing moves */
  if (W.ice) return place;
  const hasSea = LAYOUTS[W.layout].out !== 1;
  const wet = (x, z) => groundAt(W, x, z) < SEA,
    count = MAP / STEP;
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * STEP - MAP / 2,
        z = (j + 0.5) * STEP - MAP / 2,
        here = wet(x, z);
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        if (wet(x + dx * STEP, z + dz * STEP) === here) continue;
        const out = here ? -1 : 1;
        let open = STEP;
        while (open < FETCH && wet(x + dx * out * (open + STEP), z + dz * out * (open + STEP))) open += STEP;
        const sea = hasSea ? smooth(0.3, 1, open / FETCH) : 0;
        place.shore.push({x: x + (dx * STEP) / 2, z: z + (dz * STEP) / 2, sea, pond: 1 - sea});
      }
    }
    yield;
  }
  return place;
}

/* how much a square metre at a distance counts: less with its square, and what is far is lost in what is near. ROUND:
   what a carpet all round comes to for an ear 8 metres over it, so that it counts as 1 */
const near = (square, reach) => Math.exp(-Math.sqrt(square) / reach) / (square + 40),
  LAND_REACH = 60,
  SHOWER_REACH = 210 /* from its edge: so far off it is half as loud, and soon next to nothing */,
  SHORE_REACH = 90,
  ROUND = (() => {
    let sum = 0;
    for (let r = 1; r < 400; r += 2) sum += near(r * r + 64, LAND_REACH) * 2 * Math.PI * r * 2;
    return sum;
  })(),
  STRAIGHT = (() => {
    let sum = 0;
    for (let x = -400; x < 400; x += STEP) sum += near(x * x + 200, SHORE_REACH);
    return sum;
  })();
const decibels = power => (power > 1e-8 ? 10 * Math.log10(power) : SILENT);

/* one wave of a train as it is heard on a beach: it comes on over some two seconds, breaks, and runs out over the
   rest. phase in radians */
function breaker(phase) {
  const part = (((phase / (2 * Math.PI)) % 1) + 1) % 1;
  return part < 0.27 ? smooth(0, 0.27, part) : 1 - smooth(0.27, 1, part);
}

/* WHAT IS HEARD at a moment t of the page's time by an ear at the eye {x, y, z, yaw}: for each voice its level (dB),
   its side (-1 left to 1 right) and its tone (Hz: what its filter is set to); dull: how high the sound reaches that
   comes through the water. It is what it should be; calm (below) sees to it that it gets there slowly */
export function heard(place, eye, t, skyNow, shower) {
  const {W} = place,
    sky = skyNow || W.sky /* skyNow: in a day that passes, as the weather is by now */,
    wind = W.wind,
    level = {},
    side = {},
    tone = {},
    rightX = Math.cos(eye.yaw),
    rightZ = Math.sin(eye.yaw);
  for (const voice of VOICES) {
    level[voice] = SILENT;
    side[voice] = 0;
  }
  const surface = W.under ? W.surf : SEA,
    depth = surface - eye.y,
    sunk = smooth(-0.4, 0.6, depth);

  /* the wind where the eye is, and a little to its left and right, so that a gust is heard to pass over */
  const blowAt = off => {
      const x = eye.x + rightX * off,
        z = eye.z + rightZ * off;
      return wind.k * (0.55 + 0.75 * gustAt(wind, x, z, t) + 0.3 * puffAt(wind, x, z, t));
    },
    left = blowAt(-22),
    right = blowAt(22),
    blow = Math.max((left + right) / 2, 0.02),
    passing = clamp(((right - left) / (right + left + 0.1)) * 1.2, -0.5, 0.5);
  if (!W.under) {
    /* what grows round the eye */
    const sum = {leaves: 0, needles: 0, grass: 0, reeds: 0},
      aside = {leaves: 0, needles: 0, grass: 0, reeds: 0};
    let round = 0,
      wooded = 0;
    for (const cell of place.cells) {
      const dx = cell.x - eye.x,
        dz = cell.z - eye.z,
        flat = dx * dx + dz * dz;
      if (flat > 62500) continue;
      const toRight = (dx * rightX + dz * rightZ) / Math.sqrt(flat + 150),
        above = Math.max(eye.y - cell.y - cell.top, 2),
        over = Math.max(eye.y - cell.y, 1.5),
        crowns = near(flat + above * above, LAND_REACH) * CELL * CELL,
        ground = near(flat + over * over, LAND_REACH) * CELL * CELL;
      round += crowns;
      wooded += crowns * Math.min(cell.leaves + cell.needles, 1);
      for (const voice in sum) {
        const share = cell[voice] * (voice === 'leaves' || voice === 'needles' ? crowns : ground);
        sum[voice] += share;
        aside[voice] += share * toRight;
      }
    }
    /* leaves are still until a breath of wind, and then soon loud; needles sough in the least of it */
    const stirred = smooth(0.1, 0.5, blow),
      falling = -4 * smooth(0, 0.5, sky.snow),
      force = 30 * Math.log10(blow) + falling;
    const plants = (voice, amount, off, frequency) => {
      level[voice] = Math.max(FULL[voice] + decibels(amount / ROUND) + force, SILENT);
      side[voice] = clamp((0.8 * off) / (amount + 1e-9) + passing, -0.8, 0.8);
      tone[voice] = frequency;
    };
    plants('leaves', sum.leaves * stirred, aside.leaves * stirred, 700 + 420 * Math.min(blow, 1.6));
    plants('needles', sum.needles, aside.needles, 560 + 360 * Math.min(blow, 1.6));
    /* grass is high and fine; reeds are lower and louder: they knock on each other */
    plants('grass', sum.grass * stirred, aside.grass * stirred, 4300 + 900 * Math.min(blow, 1.6));
    plants('reeds', sum.reeds * stirred, aside.reeds * stirred, 2600);

    /* the moving air itself: over open land it has the way free, in a wood the crowns take it */
    level.air = FULL.air + 22 * Math.log10(blow) - 14 * smooth(0.05, 0.6, wooded / (round + 1e-9));
    side.air = passing * 0.6;
    tone.air = clamp(230 + 330 * blow, 230, 800);

    /* the water's edge. Two trains of the world's swell come in, so that sets of higher waves come and go; along the
       shore the one is always a little behind the other */
    const [one, two] = swellPhases(t),
      along = eye.x * W.swell.x + eye.z * W.swell.z,
      first = breaker(one - along * SWELL.k1 * 0.3),
      second = breaker(two - along * SWELL.k2 * 0.3 + 2),
      wave = 0.1 + 0.9 * clamp(0.75 * first + 0.45 * second, 0, 1);
    let sea = 0,
      pond = 0,
      seaAside = 0,
      pondAside = 0;
    for (const point of place.shore) {
      const dx = point.x - eye.x,
        dz = point.z - eye.z,
        flat = dx * dx + dz * dz;
      if (flat > 90000) continue;
      const share = near(flat + eye.y * eye.y, SHORE_REACH),
        toRight = (dx * rightX + dz * rightZ) / Math.sqrt(flat + 150);
      sea += share * point.sea;
      pond += share * point.pond;
      seaAside += share * point.sea * toRight;
      pondAside += share * point.pond * toRight;
    }
    const height = 20 * Math.log10(W.swell.h / 1.2);
    level.surf = Math.max(FULL.surf + decibels((sea / STRAIGHT) * wave) + height, SILENT);
    tone.surf = 700 + 1900 * wave;
    level.boom = Math.max(FULL.boom + decibels((sea / STRAIGHT) * wave * wave) + height, SILENT);
    side.surf = clamp((0.8 * seaAside) / (sea + 1e-9), -0.7, 0.7);
    side.boom = side.surf * 0.4;
    /* on an island there is shore on every side, and it would drown all else, all the way round: of what the surf is
       over the wind and what that blows through by more than AHEAD, it gives up a part and they get a part */
    const power = voices => decibels(voices.reduce((sum, voice) => sum + Math.pow(10, level[voice] / 10), 0)),
      blown = ['air', 'leaves', 'needles', 'grass', 'reeds'],
      drowned = Math.max(power(['surf', 'boom']) - power(blown) - AHEAD, 0);
    for (const voice of ['surf', 'boom']) level[voice] = Math.max(level[voice] - drowned * 0.45, SILENT);
    for (const voice of blown) if (level[voice] > SILENT) level[voice] += drowned * 0.2;
    /* a pond laps, at its own pace, and a little more when it is ruffled */
    const lap = 0.35 + 0.65 * (0.5 + 0.3 * Math.sin(t * 2.1) + 0.2 * Math.sin(t * 1.27 + 1));
    level.lap = Math.max(FULL.lap + decibels((pond / STRAIGHT) * lap) + 6 * Math.min(blow, 1.3), SILENT);
    side.lap = clamp((0.8 * pondAside) / (pond + 1e-9), -0.7, 0.7);

    /* the rain falls far off, where the bank of cloud stands: one soft, even hush from there, that thickens and thins
       as its curtains do */
    if (sky.rain) {
      const bearing = sky.bank.az - eye.yaw,
        curtains = 1.3 * Math.sin(t * 0.19) + 1.1 * Math.sin(t * 0.083 + 2);
      level.rain = FULL.rain + 6 * (sky.rain - 1) + 1.5 * Math.cos(bearing) + 1.5 * (blow - 0.6) + curtains;
      if (skyNow) level.rain += decibels(sky.veils + 1e-3); /* it comes and goes */
      side.rain = 0.45 * Math.sin(bearing);
    }
    /* a shower that crosses the land (shower: where it is, how wide, how much of it there is): the same hush, that comes
       up with it and goes off with it. Under it it is as loud as far rain is at its loudest, and no louder; where it
       rains far off as well, the louder of the two is heard */
    if (shower && shower.rain > 0) {
      const dx = shower.x - eye.x,
        dz = shower.z - eye.z,
        far = Math.hypot(dx, dz) + 1,
        off = Math.max(far - shower.radius * 0.6, 0) / SHOWER_REACH,
        toRight = (dx * rightX + dz * rightZ) / far,
        ahead = (dx * rightZ - dz * rightX) / far,
        hush =
          FULL.rain + 1.5 * ahead + 1.5 * (blow - 0.6) + 1.3 * Math.sin(t * 0.19) + 1.1 * Math.sin(t * 0.083 + 2) +
          decibels(shower.rain ** 2 / (1 + off * off * off));
      const share = smooth(-6, 6, hush - level.rain);
      side.rain = lerp(side.rain, 0.45 * toRight * Math.min(1, far / shower.radius), share);
      level.rain = Math.max(level.rain, hush, SILENT);
    }
  }
  /* UNDER THE SURFACE: a low murmur that swells as each wave goes over, darker the deeper; and a stir in the water.
     What sounds in the air comes down dulled */
  if (sunk > 0) {
    const [one, two] = swellPhases(t),
      along = eye.x * W.swell.x + eye.z * W.swell.z,
      push = (Math.sin(along * SWELL.k1 - one) + SWELL.a2 * Math.sin(along * SWELL.k2 - two)) / (1 + SWELL.a2),
      shallow = Math.exp(-Math.max(depth, 0) / 40);
    level.under = FULL.under + decibels(sunk) + 2.5 * push + 3 * (shallow - 1);
    tone.under = 130 + 130 * shallow + 35 * push * shallow;
    level.stir = FULL.stir + decibels(sunk) + 4 * push * shallow + 8 * (shallow - 1);
    side.stir = 0.35 * Math.sin(t * 0.11);
  }
  let together = 0;
  for (const voice of VOICES) together += Math.pow(10, level[voice] / 10);
  const total = decibels(together),
    over = (total - clamp(total, LOWEST, HIGHEST)) * (1 - LEFT);
  for (const voice of VOICES) if (level[voice] > SILENT) level[voice] = Math.max(level[voice] - over, SILENT);
  return {level, side, tone, dull: 18000 * Math.pow(260 / 18000, sunk)};
}

/* NOTHING COMES AT ONCE. was: what was heard last (null: nothing yet); it goes toward what should be heard no faster
   than so many decibels a second, so much from side to side, and so many octaves: also where the world is another, or
   the eye goes through the surface. When the page was held up (a new world takes it most of a second) no more is
   caught up at once than longest allows. A voice that is still behind the loudest one by so much is not heard beside
   it, and comes up faster (unheard): so that between two worlds the sound sinks for a breath, and not into a hole */
export const PACE = {level: 5, unheard: 20, behind: 20, side: 0.35, octaves: 1.1, longest: 0.15};
export function calm(was, want, elapsed) {
  if (!was) return want;
  const seconds = clamp(elapsed, 0, PACE.longest),
    toward = (from, to, most) => from + clamp(to - from, -most, most),
    pitch = (from, to) => {
      if (from === undefined || to === undefined) return from === undefined ? to : from;
      return from * Math.pow(2, toward(0, Math.log2(to / from), PACE.octaves * seconds));
    };
  const now = {level: {}, side: {}, tone: {}, dull: pitch(was.dull, want.dull)},
    heardFrom = Math.max(...Object.values(was.level)) - PACE.behind;
  for (const voice of VOICES) {
    const rise = was.level[voice] < Math.min(heardFrom, want.level[voice]) ? PACE.unheard : PACE.level;
    now.level[voice] = toward(was.level[voice], want.level[voice], rise * seconds);
    now.side[voice] = toward(was.side[voice], want.side[voice], PACE.side * seconds);
    const hz = pitch(was.tone[voice], want.tone[voice]);
    if (hz) now.tone[voice] = hz;
  }
  return now;
}
