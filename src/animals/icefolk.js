// THE ANIMALS OF THE ICE COAST that lie or stand where icecoast.js laid them: a colony of penguins, and seals hauled
// out on a floe or the beach. Where each is by now, and what it does, follows from the time alone, as with the
// flamingos: so none can jump or be lost, and a colony of a thousand costs what is seen of it.
// A PENGUIN stands upright on its heels: a dark back, a white front, flippers along its sides, a short tail that
// touches the ground. On the nest it lies on its belly. Those on the path walk to the sea and back at 0.55 m/s with
// short steps, and swing from side to side as they do (the short legs make them): three to four steps a second is
// what a gentoo does, and here it is held to that. Its going under and its coming out are on the bed itself, below
// the surface.
// The few that stand on warmer shores do the same (posed, strollAt), and are painted for an eye that comes near: penguins.js.
// A SEAL lies like a full sack: it breathes, and now and then lifts its head and looks round.
import {SPOT, iceOver} from '../world/icecoast.js';
import {SEA, TAU, clamp, lerp, mix3, smooth, times} from '../world/world.js';
import {lie, put} from '../paint/brush.js';
import {cam, heightAt, lit, SUNH, DIVED, W} from '../paint/paint.js';

const PI = Math.PI,
  PACE = 0.55, /* metres a second */
  STEP = 0.17, /* metres from one footfall to the next */
  WAITS = [26, 70]; /* seconds a walker stands at the colony before it goes again */
const hash = (seed, index) => {
  const value = Math.sin((seed * 91 + index) * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

/* from rest to rest: the share of a way covered at a share of its time. The pace grows over ramp, holds and dies away */
const stride = (at, ramp) => {
  const full = 1 / (1 - ramp);
  return at < ramp
    ? (full * at * at) / (2 * ramp)
    : at > 1 - ramp ? 1 - (full * (1 - at) ** 2) / (2 * ramp) : full * (at - ramp / 2);
};
/* the shorter way round from one bearing to another */
const turnTo = (from, to) => {
  const turn = (((to - from) % TAU) + TAU) % TAU;
  return turn > PI ? turn - TAU : turn;
};

/* THE TRIP TO THE SEA AND BACK, one for a whole colony (courseOf): along the path, out over deep water (swim, from
   icecoast.js) and home again, in places PIECE metres apart. Of each: x, z, h (which way it goes there), wet (0 on its
   feet, 1 afloat), dive and leap (0 to 1), deep (the water), wide (how far apart they swim, 0 to 1), pace, at (seconds
   from the start). A penguin wades in to the belly, lies down on the water and paddles out with its head up; then it
   goes under, and flies there on its flippers.
   Furthest out it leaps clear of the water at every breath, as these three do when they travel. PACES: metres a second;
   LEAP: metres from one leap to the next, how much of that is through the air, how far it goes under between */
const PIECE = 0.5,
  PACES = {paddle: 1.1, dive: 2.1, leap: 2.7},
  LEAP = {every: 5.4, air: 1.4, up: 0.33, under: 1.15},
  FLOATS = 0.17; /* how deep a floating bird lies, in shares of its height */
function courseOf(colony) {
  if (colony.course) return colony.course;
  const {path, swim} = colony,
    way = [...path, ...swim.slice(1), ...path.slice(0, -1).reverse()],
    gone = [0];
  for (let i = 1; i < way.length; i++)
    gone.push(gone[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const long = gone[gone.length - 1],
    n = Math.ceil(long / PIECE),
    swims = gone[path.length - 1],
    home = gone[path.length + swim.length - 2],
    place = far => {
      let k = 0;
      while (k < way.length - 2 && gone[k + 1] < far) k++;
      const share = clamp((far - gone[k]) / (gone[k + 1] - gone[k]), 0, 1);
      return [lerp(way[k][0], way[k + 1][0], share), lerp(way[k][1], way[k + 1][1], share)];
    },
    course = {long, n, x: [], z: [], h: [], wet: [], dive: [], leap: [], deep: [], wide: [], at: [0], total: 0};
  for (let i = 0; i <= n; i++) {
    const far = (i / n) * long,
      [x, z] = place(far),
      [backX, backZ] = place(Math.max(0, far - 0.9)),
      [onX, onZ] = place(Math.min(long, far + 0.9)),
      h = Math.atan2(onZ - backZ, onX - backX);
    course.x.push(x);
    course.z.push(z);
    course.h.push(i ? course.h[i - 1] + turnTo(course.h[i - 1], h) : h);
    course.deep.push(SEA - heightAt(x, z));
    course.wet.push(smooth(0.17, 0.32, course.deep[i]));
  }
  /* between where it lies down and where it stands up again it stays afloat, whatever the bottom does */
  const first = course.wet.findIndex(wet => wet >= 1),
    last = course.wet.length - 1 - [...course.wet].reverse().findIndex(wet => wet >= 1),
    swum = home - swims;
  for (let i = 0; i <= n; i++) {
    const far = (i / n) * long,
      out = far - swims,
      share = clamp(out / swum, 0, 1);
    if (first >= 0 && i > first && i < last) course.wet[i] = 1;
    const room = smooth(1.1, 1.7, course.deep[i]);
    course.dive.push(smooth(5, 9, out) * (1 - smooth(swum - 12, swum - 7, out)) * smooth(0.6, 1, course.deep[i]));
    course.wide.push(smooth(-1, 16, out) * (1 - smooth(swum - 16, swum + 1, out)));
    course.leap.push(share > 0.3 && share < 0.74 ? room : 0);
  }
  /* it comes to leaping and leaves it over a few metres */
  for (let round = 0; round < 16; round++)
    course.leap = course.leap.map((_, i, all) => (all[Math.max(0, i - 1)] + all[i] + all[Math.min(n, i + 1)]) / 3);
  const paceAt = i => {
    const far = (i / n) * long,
      rest = Math.sqrt(clamp(Math.min(far, long - far) / 0.7, 0.012, 1)),
      afloat = lerp(lerp(PACES.paddle, PACES.dive, course.dive[i]), PACES.leap, course.leap[i]);
    return lerp(PACE * rest, afloat, smooth(0.5, 1, course.wet[i]) * smooth(0.25, 0.8, course.deep[i]));
  };
  course.pace = course.x.map((_, i) => paceAt(i));
  for (let i = 1; i <= n; i++)
    course.at.push(course.at[i - 1] + (2 * long) / n / (course.pace[i - 1] + course.pace[i]));
  course.total = course.at[n];
  return (colony.course = course);
}
/* how high it is over the water when it has come so far (its middle; phase: where on the way its own leaps fall) */
function heaveAt(course, far, phase) {
  const i = clamp((far / course.long) * course.n, 0, course.n - 0.001),
    k = Math.floor(i),
    of = list => lerp(list[k], list[k + 1], i - k),
    dive = of(course.dive),
    leap = of(course.leap),
    part = (((far + phase) / LEAP.every) % 1) * LEAP.every,
    through = part / LEAP.air,
    down = (part - LEAP.air) / (LEAP.every - LEAP.air),
    leaping = part < LEAP.air ? 4 * LEAP.up * through * (1 - through) : -LEAP.under * Math.sin(PI * down),
    under = -dive * Math.min(1.35, Math.max(0.3, of(course.deep) - 0.45)) * (0.86 + 0.14 * Math.sin(far * 0.5 + phase));
  return lerp(under, leaping, leap);
}

/* THE PLACE OF A WALKER at a time, on that trip or waiting at the colony. animal: gets x, y, z, h (which way), go (how
   much it walks, 0 to 1), walked (metres), wet, dive (how far it is under), nose (which way it points, up or down),
   far (metres), air (whether it is off the water). They go in parties, one behind the other: those of a party keep one
   pace and wait as long (party: its number), each so many seconds after the first (lag) */
export function walkerAt(colony, own, time, animal, tall = 0.74) {
  const course = courseOf(colony),
    {party = own, lag = 0} = animal,
    {long, n, total} = course,
    pace = lerp(0.9, 1.1, hash(party, 5)),
    home = lerp(WAITS[0], WAITS[1], hash(party, 6)),
    period = home + total / pace,
    now = (((time - lag + hash(party, 8) * period) % period) + period) % period,
    gone = Math.max(0, now - home) * pace;
  /* how far it has come: the stretch it is in, found by halving */
  let low = 0,
    high = n;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (course.at[middle] <= gone) low = middle;
    else high = middle;
  }
  /* within a stretch its pace goes evenly from what it is at one end to what it is at the other */
  const paceLow = course.pace[low],
    paceHigh = course.pace[high],
    passed = clamp((gone - course.at[low]) / (course.at[high] - course.at[low]), 0, 1),
    share = (passed * (2 * paceLow + (paceHigh - paceLow) * passed)) / (paceLow + paceHigh),
    of = list => lerp(list[low], list[high], share),
    far = ((low + share) / n) * long,
    wet = of(course.wet),
    /* at the colony it turns to the sea before it goes */
    turned = now < home ? smooth(Math.max(home * 0.55, home - 9), home, now) : 1,
    last = course.h[n];
  animal.h = now < home ? last + turnTo(last, course.h[0]) * turned : of(course.h);
  /* each keeps to its right of the path, so that those that go pass those that come; in the water they spread */
  const side = 0.5 + (hash(own, 9) - 0.5) * lerp(0.8, 4.2, of(course.wide)),
    /* where it waits is its own place on the square; it comes into line as it goes */
    joins = Math.min(11, colony.path.length * 0.4),
    loose = (colony.square - 0.7) * Math.sqrt(hash(own, 10)) * (1 - smooth(0, joins, Math.min(far, long - far))),
    bearing = hash(own, 11) * TAU;
  animal.x = of(course.x) - Math.sin(animal.h) * side + Math.cos(bearing) * loose;
  animal.z = of(course.z) + Math.cos(animal.h) * side + Math.sin(bearing) * loose;
  const ground = heightAt(animal.x, animal.z),
    phase = hash(own, 17) * LEAP.every;
  animal.y = ground;
  animal.nose = 0;
  animal.dive = 0;
  animal.air = false;
  if (wet > 0) {
    const heave = heaveAt(course, far, phase),
      slope = (heaveAt(course, far + 0.12, phase) - heaveAt(course, far - 0.12, phase)) / 0.24;
    animal.y = Math.max(lerp(ground, SEA - FLOATS * tall + heave, wet), ground + 0.05 * wet);
    animal.nose = Math.atan(slope) * wet;
    animal.dive = smooth(0.12, 0.5, -heave) * wet;
    animal.air = heave > 0.03;
  }
  const speed = now < home ? 0 : lerp(paceLow, paceHigh, passed);
  animal.go = Math.max(Math.min(1, speed / PACE), 1.4 * turned * (1 - turned)) * (1 - wet);
  animal.walked = far + 0.4 * (now < home ? now - home : 0);
  animal.far = far;
  animal.wet = wet;
  animal.speed = speed * pace;
  animal.busy = now < home ? 0 : 1;
}

/* THE PLACE OF ONE THAT STROLLS (way: the places of its stroll, from icecoast.js): along them, back, and round again. At
   each it stands a while, turns to the next, and goes. The stretches are laid out once (legs) */
export function layStroll(bird, way) {
  const own = bird.seed,
    there = way.concat(way.slice(1, -1).reverse());
  let until = 0;
  bird.legs = there.map(([x, z], k) => {
    const [toX, toZ] = there[(k + 1) % there.length],
      far = Math.hypot(toX - x, toZ - z),
      stand = lerp(5, 34, hash(own, 40 + k) ** 1.6),
      ramp = Math.min(0.45, 0.35 / far),
      going = far / (PACE * lerp(0.7, 1, hash(own, 60 + k)) * (1 - ramp)),
      leg = {x, z, toX, toZ, far, stand, ramp, going, from: until, out: Math.atan2(toZ - z, toX - x)};
    until += stand + going;
    return leg;
  });
  bird.legs.forEach((leg, k) => {
    leg.came = bird.legs[(k + bird.legs.length - 1) % bird.legs.length].out;
    leg.turn = turnTo(leg.came, leg.out);
  });
  bird.round = until;
}
const TURNING = 2.6;
export function strollAt(bird, time) {
  const {legs, round, seed: own} = bird,
    now = (time + hash(own, 39) * round) % round;
  let k = legs.length - 1;
  while (k && legs[k].from > now) k--;
  const leg = legs[k],
    at = now - leg.from,
    going = Math.max(0, at - leg.stand),
    share = going / leg.going,
    done = going ? stride(share, leg.ramp) : 0,
    turned = smooth(leg.stand - TURNING, leg.stand, at);
  bird.x = lerp(leg.x, leg.toX, done);
  bird.z = lerp(leg.z, leg.toZ, done);
  bird.y = heightAt(bird.x, bird.z);
  bird.h = leg.came + leg.turn * turned;
  const shuffles = 4 * turned * (1 - turned) * Math.min(1, Math.abs(leg.turn));
  bird.go = Math.max(going ? smooth(0, leg.ramp, share) * smooth(0, leg.ramp, 1 - share) : 0, 0.7 * shuffles);
  bird.walked = done * leg.far + (going ? 0 : (at - leg.stand) * 0.4);
}

/* WHAT ONE DOES that stands at its place or lies on its nest: from the time alone, like all else here. Its time falls
   into spells of 4 to 10 seconds, of which each has one thing (ACTS): it only looks about, calls (the bill to the sky,
   the flippers beating), bends to the stones of the nest, preens, or shakes itself. Twice in a spell it looks another
   way: a quick turn of the head, then still, as birds do. A call sets off others: it goes over the colony in waves.
   Now and then it turns round on the spot, and one on a nest gets up for that and lies down again.
   pose: up (0 lying, 1 upright), look (the head to the side, radians), call, bend, preen, shake, beat (the flippers);
   in the water wet (afloat), dive (under it) and nose (the way it points, up or down, radians) */
export const pose = {up: 1, look: 0, call: 0, bend: 0, preen: 0, shake: 0, beat: 0, wet: 0, dive: 0, nose: 0};
const ACTS = {
    /* the chance of each in a spell: [calls, bends, preens, shakes]; a wave of calls adds to the first */
    lies: [0.05, 0.2, 0.17, 0], stands: [0.09, 0.1, 0.26, 0.1]
  };
export function posed(bird, time) {
  const own = bird.seed,
    luck = (k, index) => hash((own + k * 0.61803) % 1, index),
    long = lerp(4, 10, hash(own, 20)),
    clock = time / long + hash(own, 21) * 9,
    k = Math.floor(clock),
    at = clock - k,
    /* the head: where it looked in the half spell before, and now */
    half = Math.floor(clock * 2),
    glance = index => (luck(index, 22) - 0.5) * 2.5 * smooth(0.2, 0.5, luck(index, 23)),
    swung = smooth(0, 0.45, ((clock * 2 - half) * long) / 2),
    lies = bird.what === SPOT.nest,
    chance = lies ? ACTS.lies : ACTS.stands,
    wave = smooth(0.72, 1, Math.sin(bird.x * 0.13 + bird.z * 0.09 + k * long * 0.11)),
    roll = luck(k, 24),
    /* the act of the spell comes on softly and has gone before the spell ends */
    acts = smooth(0.06, 0.06 + 0.9 / long, at) * (1 - smooth(0.93 - 0.9 / long, 0.93, at)) *
      (1 - Math.max(bird.go || 0, bird.busy || 0));
  pose.look = lerp(glance(half - 1), glance(half), swung);
  pose.up = lies ? 0 : 1;
  pose.call = pose.bend = pose.preen = pose.shake = pose.beat = 0;
  /* turning round, on a clock of its own */
  if (!bird.legs && !bird.walks) {
    const era = lies ? lerp(35, 100, hash(own, 25)) : lerp(12, 40, hash(own, 25)),
      round = time / era + hash(own, 26) * 9,
      n = Math.floor(round),
      since = (round - n) * era,
      wide = lies ? 1.5 : 1.2,
      heading = index => bird.h0 + (luck(index, 27) - 0.5) * 2 * wide,
      /* one that lies gets up first, and stands a while */
      begins = lies ? 1.6 : 0.2,
      turned = smooth(begins, begins + TURNING, since);
    bird.h = lerp(heading(n - 1), heading(n), turned);
    bird.go = 2.2 * turned * (1 - turned);
    bird.walked = time * 0.4;
    if (lies) pose.up = smooth(0, 1.5, since) * (1 - smooth(6, 8, since));
  }
  const calm = 1 - (lies ? pose.up : 0),
    [calls, bends, preens, shakes] = chance;
  let from = calls + 0.4 * wave;
  if (roll < from) {
    pose.call = acts * calm;
    pose.beat = lies ? 0 : pose.call;
  } else if (roll < (from += bends)) pose.bend = acts * calm * (0.8 + 0.2 * Math.sin(time * 3.1 + own * 9));
  else if (roll < (from += preens)) pose.preen = acts * calm * (luck(k, 28) < 0.5 ? -1 : 1);
  else if (roll < from + shakes) pose.shake = acts * smooth(0.3, 0.4, at) * (1 - smooth(0.5, 0.62, at));
  pose.wet = bird.wet || 0;
  pose.dive = bird.dive || 0;
  pose.nose = bird.nose || 0;
  pose.up *= 1 - pose.wet;
  const busy = Math.max(pose.call, pose.bend, Math.abs(pose.preen), bird.go || 0, pose.dive);
  pose.look *= 1 - 0.8 * busy;
}

/* ONE PENGUIN. stroke: from three places, each ahead, up, aside in shares of its height, before a body that stands at
   the origin and rocks from side to side; lay: the same for the seals, from places in a list */
let strokes, birth, opacity, originX, originY, originZ, aheadX, aheadZ, size, rollSin, eyeX, eyeY, eyeZ, seed,
  noseCos = 1,
  noseSin = 0,
  about = FLOATS, /* how high the place lies about which it points up or down */
  sideways = 0; /* how much the ground under it rises to its left */
function stroke(ax, ay, as, mx, my, ms, bx, by, bs, width, colour, colour2, shape, lift, amount, index) {
  if (amount <= 0.01) return;
  /* one that dives or leaps points its whole body, about its middle */
  if (noseSin) {
    const turnA = ay - about,
      turnM = my - about,
      turnB = by - about;
    ay = about + ax * noseSin + turnA * noseCos;
    ax = ax * noseCos - turnA * noseSin;
    my = about + mx * noseSin + turnM * noseCos;
    mx = mx * noseCos - turnM * noseSin;
    by = about + bx * noseSin + turnB * noseCos;
    bx = bx * noseCos - turnB * noseSin;
  }
  if (sideways) {
    ay += as * sideways;
    my += ms * sideways;
    by += bs * sideways;
  }
  as += ay * rollSin;
  ms += my * rollSin;
  bs += by * rollSin;
  const liftX = originX + eyeX * lift,
    liftY = originY + eyeY * lift,
    liftZ = originZ + eyeZ * lift;
  put(
    strokes, liftX + (aheadX * ax - aheadZ * as) * size, liftY + ay * size, liftZ + (aheadZ * ax + aheadX * as) * size,
    liftX + (aheadX * mx - aheadZ * ms) * size, liftY + my * size, liftZ + (aheadZ * mx + aheadX * ms) * size,
    liftX + (aheadX * bx - aheadZ * bs) * size, liftY + by * size, liftZ + (aheadZ * bx + aheadX * bs) * size,
    width * size, colour, colour2, shape, birth, 0.2, amount * opacity, (seed + index * 0.137) % 1
  );
}
const lay = (from, middle, to, ...rest) => stroke(...from, ...middle, ...to, ...rest);
/* THE HEAD has a frame of its own, for it turns, bends and points to the sky: where it is, and which way its bill
   (out), its crown (top) and its side (aside) lie. onHead: a stroke in it */
const skull = {x: 0, y: 0, s: 0, out: [1, 0, 0], top: [0, 1, 0], aside: [0, 0, 1]};
function holdHead(x, y, s, turn, pitch) {
  const cosTurn = Math.cos(turn),
    sinTurn = Math.sin(turn),
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    {out, top, aside} = skull;
  skull.x = x;
  skull.y = y;
  skull.s = s;
  out[0] = cosPitch * cosTurn;
  out[1] = sinPitch;
  out[2] = cosPitch * sinTurn;
  top[0] = -sinPitch * cosTurn;
  top[1] = cosPitch;
  top[2] = -sinPitch * sinTurn;
  aside[0] = -sinTurn;
  aside[2] = cosTurn;
}
function onHead(ax, ay, as, mx, my, ms, bx, by, bs, ...rest) {
  const {x, y, s, out, top, aside} = skull;
  stroke(
    x + out[0] * ax + top[0] * ay + aside[0] * as, y + out[1] * ax + top[1] * ay,
    s + out[2] * ax + top[2] * ay + aside[2] * as,
    x + out[0] * mx + top[0] * my + aside[0] * ms, y + out[1] * mx + top[1] * my,
    s + out[2] * mx + top[2] * my + aside[2] * ms,
    x + out[0] * bx + top[0] * by + aside[0] * bs, y + out[1] * bx + top[1] * by,
    s + out[2] * bx + top[2] * by + aside[2] * bs,
    ...rest
  );
}
function penguin(layer, animal, def, time, sunlight, share, chick) {
  const own = animal.seed;
  seed = own;
  size = def.size * animal.s;
  originX = animal.x;
  originY = animal.y;
  originZ = animal.z;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  const vx = cam.x - originX,
    vy = cam.y - originY - size * 0.5,
    vz = cam.z - originZ,
    dist = Math.hypot(vx, vy, vz) || 1,
    flat = Math.hypot(vx, vz) || 1;
  eyeX = (vx / dist) * size;
  eyeY = (vy / dist) * size;
  eyeZ = (vz / dist) * size;
  /* how much it faces the eye, and which side of it the eye sees: softly from one to the other as it turns */
  const facing = (aheadX * vx + aheadZ * vz) / flat,
    side = clamp((-aheadZ * vx + aheadX * vz) / flat / 0.3, -1, 1),
    /* its flippers show from 15 pixels tall or so, its bill, feet and tail from 25 */
    limbs = smooth(0.013, 0.024, share),
    detail = smooth(0.021, 0.036, share),
    fine = smooth(0.034, 0.06, share),
    /* under water the light has lost its red */
    drowned = pose.dive * smooth(0.2, 1.4, SEA - originY),
    shade = (albedo, n, gain = 1) => {
      const colour = lit(albedo, n, sunlight, originY + size * 0.5, gain);
      if (drowned > 0) {
        colour[0] *= 1 - 0.36 * drowned;
        colour[2] *= 1 + 0.12 * drowned;
      }
      return colour;
    },
    toEye = [vx / dist, 0.35, vz / dist],
    back = shade(def.col, toEye, 1.08),
    backLight = times(back, 1.5),
    front = shade(def.col2, [aheadX * 0.75, 0.3, aheadZ * 0.75]),
    frontLow = times(front, 0.86);
  strokes = layer;
  about = FLOATS;
  sideways = 0;
  noseCos = Math.cos(pose.nose);
  noseSin = Math.sin(pose.nose);
  const {up, look, call, bend, preen, shake, beat, wet, dive} = pose,
    tends = Math.abs(preen),
    way = Math.sign(preen),
    step = (animal.walked || 0) / STEP,
    go = animal.go || 0,
    ahead = 0.03 * go * up,
    /* each part lies between where it is in one on its nest and in one upright */
    of = (lying, upright) => lying + (upright - lying) * up;
  rollSin = 0.15 * go * up * Math.sin(step * PI) + 0.07 * shake * Math.sin(time * 26);
  stroke(
    of(-0.34, -0.1), of(0.12, 0.05), 0, of(-0.05, -0.1), of(0.27, 0.42), 0,
    of(0.24, -0.01) + ahead + 0.07 * bend * up, of(0.27, 0.83) + 0.04 * call * up - 0.05 * bend * up, 0,
    of(0.36 - 0.045 * dive, 0.41), back, backLight, 2, 0.02, 1, 1
  );
  const shows = lerp(
    0.04 + 0.06 * Math.max(facing, 0), 0.03 + 0.2 * smooth(-0.35, 0.5, facing) - 0.2 * smooth(-0.1, -0.6, facing), up
  );
  stroke(
    of(-0.18, 0.04), of(0.1, 0.04), 0, of(0.08, 0.11), of(0.13, 0.36), 0,
    of(0.32, 0.05) + ahead + 0.08 * bend * up, of(0.26, 0.76) - 0.05 * bend * up, 0,
    of(0.2, 0.31), frontLow, front, 2, shows, 1, 2
  );
  holdHead(
    of(0.31 + 0.13 * dive, 0.03) + ahead + bend * of(0.13, 0.2) - tends * of(0.1, -0.05),
    of(0.45 - 0.2 * dive, 0.905) + call * of(0.12, 0.05) - bend * of(0.27, 0.25) - tends * of(0.1, 0.13),
    preen * of(0.15, 0.13), look + way * tends * of(2.2, 1.5),
    1.25 * call - 0.95 * bend - tends * (0.7 + 0.12 * Math.sin(time * 9 + own * 30)) - 0.05
  );
  /* the neck runs on into the head: no step between them */
  stroke(
    of(0.14, -0.02) + ahead, of(0.24, 0.66), 0,
    (of(0.14, -0.02) + ahead + skull.x) / 2 + 0.01, (of(0.24, 0.66) + skull.y) / 2 + 0.01, skull.s * 0.4,
    skull.x, skull.y + 0.01, skull.s, of(0.17, 0.23), back, back, 1, of(0.045, 0.07), smooth(0.006, 0.011, share), 12
  );
  onHead(-0.075, -0.012, 0, 0, 0, 0, 0.08, -0.012, 0, 0.175, back, backLight, 3, 0.085, 1, 3);
  if (limbs <= 0) return;
  const bill = detail > 0 ? shade(def.bill, toEye) : back;
  onHead(0.07, -0.02, 0, 0.14, -0.025, 0, 0.21, -0.035, 0, 0.05, bill, bill, 1, 0.1, detail, 4);
  /* the flippers: along its sides; beating as it calls, held out as it walks or shakes itself */
  const flap = beat * (0.5 + 0.5 * Math.sin(time * 9 + own * 20)),
    held = 0.045 + 0.07 * go + 0.1 * beat + 0.12 * flap + 0.12 * shake,
    /* under water they are its wings: some two and a half strokes a second. At the surface they paddle below it */
    flies = wet * lerp(0.35, 1, dive),
    beats = flies * Math.sin(time * 16 + own * 40);
  for (const wing of [-1, 1]) {
    const near = 0.5 + 0.5 * wing * side,
      dark = mix3(times(back, 0.85), mix3(back, backLight, 0.35), near);
    stroke(
      of(0.08, -0.03) + ahead, of(0.28, 0.68), wing * of(0.13, 0.13), of(-0.08, -0.05), of(0.21, 0.47),
      wing * of(0.19 + 0.12 * flies, 0.17 + held), of(-0.25 + 0.06 * flies, -0.06),
      of(0.13 + 0.2 * beats, 0.28 + 0.22 * flap + 0.1 * beat), wing * of(0.17 + 0.28 * flies, 0.15 + held * 1.9), 0.1,
      dark, dark, 1, 0.02 + 0.09 * near * (1 - wet), limbs, 6 + wing
    );
    if (up < 0.1 || detail <= 0) continue;
    const lifts = go * Math.max(0, Math.sin(step * PI + (wing > 0 ? 0 : PI))) * 0.07,
      foot = shade(def.feet, toEye);
    stroke(
      -0.02, 0.03 + lifts, wing * 0.08, 0.06, 0.03 + lifts, wing * 0.09, 0.14, 0.015 + lifts, wing * 0.1, 0.07,
      foot, foot, 0, 0.06, detail * smooth(0.1, 0.5, up), 9 + wing
    );
  }
  stroke(-0.12, 0.12, 0, -0.18, 0.06, 0, -0.24, 0.01, 0, 0.06, back, back, 1, 0.02, detail * up, 11);
  /* under water the feet trail behind the tail, and steer */
  if (dive > 0.3 && detail > 0) {
    const foot = shade(def.feet, toEye),
      steer = 0.03 * Math.sin(time * 1.3 + own * 50);
    for (const leg of [-1, 1])
      stroke(
        -0.3, 0.13, leg * 0.05, -0.38, 0.12, leg * 0.06, -0.47, 0.12 + steer, leg * 0.075, 0.06, foot, foot, 0, 0.04,
        detail * dive, 23 + leg
      );
    stroke(-0.3, 0.15, 0, -0.4, 0.16, 0, -0.5, 0.165, 0, 0.09, back, back, 1, 0.03, detail * dive, 25);
  }
  marks(def, shade, vx / flat, vz / flat, Math.max(fine, detail * 0.6 * up));
  if (chick) young(shade, toEye, back, time, own, detail);
}
/* a chick before its parent, on the side its own seed says: a ball of down that lifts its head and begs, by spells */
function young(shade, toEye, back, time, own, detail) {
  const s = own < 0.5 ? 0.12 : -0.12,
    begs = smooth(0.3, 0.7, Math.sin(time * 0.33 + own * 70)),
    head = 0.27 + 0.05 * begs + 0.012 * begs * Math.sin(time * 7 + own * 50),
    turn = 0.05 * Math.sin(time * 0.5 + own * 31),
    down = shade([0.36, 0.36, 0.37], toEye),
    dark = times(back, 1.2);
  stroke(0.36, 0.02, s, 0.38, 0.13, s, 0.39, 0.23, s, 0.19, down, times(down, 1.2), 2, 0.12, detail, 20);
  stroke(0.4, head - 0.04, s, 0.4, head, s + turn / 2, 0.41, head + 0.04, s + turn, 0.11, dark, down, 2, 0.14,
    detail, 21);
  stroke(
    0.38, head, s + turn, 0.35, head + 0.01 + 0.02 * begs, s + turn * 1.6, 0.32, head + 0.015 + 0.05 * begs, s + turn * 2,
    0.03, dark, dark, 1, 0.16, detail, 22
  );
}
/* what tells the three apart, on the head. eyeX, eyeZ: where the eye is, seen from it */
function marks(def, shade, toEyeX, toEyeZ, amount) {
  if (amount <= 0) return;
  const {out, aside} = skull,
    /* the way the bill and the side of the head point, in the world */
    billX = aheadX * out[0] - aheadZ * out[2],
    billZ = aheadZ * out[0] + aheadX * out[2],
    cheekX = aheadX * aside[0] - aheadZ * aside[2],
    cheekZ = aheadZ * aside[0] + aheadX * aside[2],
    facing = billX * toEyeX + billZ * toEyeZ,
    side = clamp((cheekX * toEyeX + cheekZ * toEyeZ) / 0.3, -1, 1),
    white = shade(def.col2, [billX * 0.4, 0.7, billZ * 0.4]);
  if (def.brow)
    onHead(0.02, 0, side * 0.075, 0, 0.045, side * 0.055, -0.02, 0.06, -side * 0.02, 0.042, white, white, 0,
      0.09, amount, 14);
  if (def.strap) {
    /* the face is on the front of the head: from behind one sees none of it */
    const off = side * 0.07 * smooth(0.95, 0.6, facing),
      dark = shade(def.col, [billX, 0.3, billZ]);
    amount *= smooth(-0.6, -0.15, facing);
    onHead(0.05, 0.035, off, 0.05, -0.025, off, 0.03, -0.085, off, 0.105, white, white, 3, 0.1, amount, 15);
    onHead(
      -0.03, -0.005, off * 1.3, 0.03, -0.065, off * 1.3, 0.08, -0.055, off, 0.02, dark, dark, 0, 0.13, amount, 16
    );
  }
  if (def.ring)
    onHead(
      0.025, 0.03, side * 0.085, 0.04, 0.03, side * 0.085, 0.055, 0.027, side * 0.085, 0.04, white, white, 2, 0.13,
      amount * smooth(0.1, 0.6, Math.abs(side)), 17
    );
}

/* THE PARTIES THAT HUNT UNDER WATER, on the loops icecoast.js laid before the way of the eye (hunts). Each party flies
   round its loop at HUNTS.pace (what a gentoo, an Adelie and a chinstrap do when they travel under water: 1.8 to 2.4
   metres a second), its birds some way behind and beside one another, each swinging a little out and in and up and down
   of its own. Where one is follows from the time, and so do the bubbles that are pressed from its feathers: a silver
   thread that rises and thins behind it. clear: nearer than that to the eye a bird is let go before it fills the picture */
const HUNTS = {pace: 2.1, lag: [0.5, 1.5], wide: 1.5, high: 0.75, clear: [0.9, 1.9], sees: 60},
  BUBBLES = {n: 9, every: 0.15, rise: 0.3, from: 0.07, to: 0.3, drops: 7};
const hunter = {},
  flown = {x: 0, y: 0, z: 0};
function ringAt(hunt, share, to) {
  const n = hunt.ring.length,
    at = (((share % 1) + 1) % 1) * n,
    k = Math.floor(at) % n,
    t = at - Math.floor(at),
    [a, b, c, d] = [-1, 0, 1, 2].map(i => hunt.ring[(k + i + n) % n]),
    /* a smooth line through the places */
    of = i => b[i] + 0.5 * t * (c[i] - a[i] + t * (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i] + t * (3 * (b[i] - c[i]) + d[i] - a[i])));
  to.x = of(0);
  to.y = of(1);
  to.z = of(2);
}
function hunterAt(hunt, party, i, time, to) {
  const own = hash(party.own, 50 + i),
    pace = HUNTS.pace * lerp(0.94, 1.06, hash(party.own, 49)),
    lag = i * lerp(...HUNTS.lag, hash(party.own, 80)) + 0.5 * hash(own, 51),
    share = party.at + ((time - lag) * pace) / hunt.long;
  ringAt(hunt, share, to);
  const {x, y, z} = to;
  ringAt(hunt, share + 0.35 / hunt.long, to);
  const h = Math.atan2(to.z - z, to.x - x),
    aside = (hash(own, 52) - 0.5) * 2 * HUNTS.wide + 0.3 * Math.sin(time * 0.7 + own * 40),
    /* near the surface they all come up to it */
    deep = smooth(0.4, 2.2, SEA - y),
    lift = ((hash(own, 53) - 0.5) * 2 * HUNTS.high + 0.16 * Math.sin(time * 0.9 + own * 70)) * deep;
  to.nose = Math.atan2(to.y - y, Math.hypot(to.x - x, to.z - z)) + 0.14 * Math.cos(time * 0.9 + own * 70) * deep;
  to.x = x - Math.sin(h) * aside;
  to.z = z + Math.cos(h) * aside;
  to.y = Math.max(Math.min(y + lift, SEA - 0.1 - iceOver(W, to.x, to.z)), heightAt(to.x, to.z) + 0.4);
  to.h = h;
  to.seed = own;
}
function paintHunts(hunts, def, time, tools) {
  for (const hunt of hunts) {
    const [[farX, , farZ]] = hunt.ring;
    if (Math.hypot(farX - cam.x, farZ - cam.z) > hunt.long * 0.5 + HUNTS.sees) continue;
    for (const party of hunt.parties)
      for (let i = 0; i < party.birds; i++) {
        hunterAt(hunt, party, i, time, hunter);
        if (!tools.visible(hunter.x, hunter.y, hunter.z, HUNTS.sees)) continue;
        const dist = Math.hypot(cam.x - hunter.x, cam.y - hunter.y, cam.z - hunter.z),
          shows = tools.opacity * tools.throughWater(hunter) * smooth(...HUNTS.clear, dist) *
            (1 - smooth(HUNTS.sees * 0.75, HUNTS.sees, dist));
        if (shows <= 0.02) continue;
        Object.assign(hunter, {s: lerp(0.94, 1.06, hash(hunter.seed, 13)), go: 0, walked: 0});
        Object.assign(pose, {up: 0, look: 0, call: 0, bend: 0, preen: 0, shake: 0, beat: 0, wet: 1, dive: 1, nose: hunter.nose});
        opacity = shows;
        tools.mark(hunter.x, hunter.y, hunter.z, def.size, def.size);
        penguin(tools.fishLayer, hunter, def, time, 1, (def.size * tools.scale) / dist, false);
        if (dist < 34) bubbles(hunt, party, i, time, shows * (1 - smooth(22, 34, dist)), tools);
      }
  }
  opacity = tools.opacity;
}
function bubbles(hunt, party, i, time, shows, tools) {
  const silver = lit([0.86, 0.94, 0.98], [0, 1, 0], 1, SEA - 1, 1.15);
  let last = null;
  for (let k = 1; k <= BUBBLES.n; k++) {
    const age = k * BUBBLES.every;
    hunterAt(hunt, party, i, time - age, flown);
    const wobble = 0.05 * age * Math.sin(age * 23 + flown.seed * 90),
      here = [flown.x + wobble, Math.min(flown.y + 0.12 + BUBBLES.rise * age, SEA - 0.05), flown.z - wobble];
    if (last) {
      const thins = 1 - k / (BUBBLES.n + 1),
        dx = here[0] - last[0],
        dy = here[1] - last[1],
        dz = here[2] - last[2];
      /* a soft thread, whose pieces run into one another */
      put(
        tools.waterLayer, last[0] - dx * 0.5, last[1] - dy * 0.5, last[2] - dz * 0.5, last[0] + dx * 0.5, last[1] + dy * 0.5,
        last[2] + dz * 0.5, here[0] + dx * 0.5, here[1] + dy * 0.5, here[2] + dz * 0.5, lerp(BUBBLES.from, BUBBLES.to, k / BUBBLES.n),
        silver, silver, 4, birth, 0.3, 0.42 * shows * thins, (flown.seed + k * 0.171) % 1
      );
      /* and single bubbles in it, that rise out of it as they are left behind */
      if (k <= BUBBLES.drops) {
        const own = hash(flown.seed, 90 + k),
          r = 0.012 + 0.022 * own,
          x = last[0] + dx * own + 0.12 * (own - 0.5) * k * 0.4,
          y = Math.min(last[1] + dy * own + 0.05 * k * own, SEA - 0.05),
          z = last[2] + dz * own - 0.12 * (hash(own, 3) - 0.5) * k * 0.4;
        put(
          tools.waterLayer, x, y - r, z, x, y, z, x, y + r, z, r * 2, silver, silver, 3, birth, 0.05, 0.8 * shows * thins,
          own
        );
      }
    }
    last = here;
  }
}

/* THE COLONY of a world, each frame. tools: what fauna.js lends: visible, mark, shadeAt, shadow, bodyLayer, opacity,
   birth, scale (how large a metre is on the picture at one metre). The first of them are group.list, which the eye
   can be sent to: the middle ones that stand */
export function paintColony(group, def, time, tools) {
  const {colony} = group.g;
  if (group.birds !== undefined && group.of_ !== colony) group.birds = undefined;
  if (!group.birds) {
    group.of_ = colony;
    group.birds = colony.spots.map(([x, z, h, own, what, way], i) => {
      const bird = i < group.list.length ? group.list[i] : {};
      Object.assign(bird, {
        x, z, y: heightAt(x, z), h, h0: h, seed: own, s: lerp(0.92, 1.08, hash(own, 3)), what, legs: null,
        sx: 1e9, sz: 0, sun: undefined, chick: colony.chicks && what === SPOT.nest && hash(own, 4) < 0.6, go: 0, walked: 0
      });
      if (way) layStroll(bird, way);
      return bird;
    });
    group.walkers = [];
    for (let party = 1; group.walkers.length < colony.walkers; party++) {
      const many = Math.min(colony.walkers - group.walkers.length, 1 + Math.floor(9 * hash(party, 14) ** 1.7));
      let lag = 0;
      for (let i = 0; i < many; i++) {
        const own = hash(group.walkers.length + 1, 12);
        lag += lerp(0.9, 2.4, hash(own, 15) ** 2);
        group.walkers.push({
          seed: own, party: hash(party, 16), lag, walks: true, s: lerp(0.94, 1.06, hash(own, 13)), sx: 1e9, sz: 0
        });
      }
    }
  }
  birth = tools.birth;
  opacity = tools.opacity;
  /* an eye under water sees nothing of those on land */
  if (!DIVED)
    for (const bird of group.birds) {
      if (bird.legs) strollAt(bird, time);
      bird.by = bird.y;
      paintBird(bird, def, time, tools);
    }
  for (const bird of group.walkers) {
    walkerAt(colony, bird.seed, time, bird, def.size * bird.s);
    if (DIVED && bird.y > SEA + 0.2) continue;
    paintBird(bird, def, time, tools);
    if (bird.wet > 0.3) stirs(colony, bird, def, time, tools);
  }
  if (colony.hunts) paintHunts(colony.hunts, def, time, tools);
}
function paintBird(bird, def, time, tools) {
  if (!tools.visible(bird.x, bird.y + def.size * 0.5, bird.z, 420)) return;
  const dist = Math.hypot(cam.x - bird.x, cam.y - bird.y, cam.z - bird.z),
    share = (def.size * tools.scale) / dist;
  posed(bird, time);
  tools.mark(bird.x, bird.y, bird.z, def.size, def.size);
  if (bird.walks || bird.legs || bird.sun === undefined || tools.day) {
    bird.sun = bird.sv = tools.shadeAt(bird.x, bird.z);
  }
  if (dist < 90 && bird.y > SEA + 0.04) tools.shadow(bird, def.size * 0.3, def.size * lerp(0.5, 1, pose.up));
  penguin(tools.bodyLayer, bird, def, time, bird.sun, share, bird.chick);
}

/* WHAT THE WATER TAKES of one that swims at the surface: two arms of a wake from where it was a moment ago, and a soft ring
   where it leapt out or fell in, which spreads and fades. Where it was follows from the time, as where it is does */
const was = {x: 0, z: 0};
function stirs(colony, bird, def, time, tools) {
  const dist = Math.hypot(cam.x - bird.x, cam.y - SEA, cam.z - bird.z),
    near = 1 - smooth(70, 110, dist);
  if (near <= 0 || !tools.visible(bird.x, SEA, bird.z, 110)) return;
  const tall = def.size * bird.s,
    {pale, sky} = tools.waterColours(bird.x, bird.z),
    onWater = (x0, z0, x1, z1, x2, z2, width, strength, index) => {
      if (strength <= 0.004) return;
      const level = SEA + 0.015,
        at = put(
          tools.waterLayer, x0, level, z0, x1, level, z1, x2, level, z2, width, pale, mix3(pale, sky, 0.4), 4, birth, 0.5,
          strength * near * opacity, (bird.seed + index * 0.171) % 1
        );
      lie(tools.waterLayer, at, [0, 1, 0]);
    };
  Object.assign(was, {party: bird.party, lag: bird.lag});
  const floats = bird.wet * (1 - bird.dive) * (1 - smooth(1.3, 1.9, bird.speed));
  if (floats > 0.02) {
    walkerAt(colony, bird.seed, time - 1.5, was, tall);
    const backX = was.x - bird.x,
      backZ = was.z - bird.z,
      gone = Math.hypot(backX, backZ);
    if (gone > 0.2)
      for (const arm of [-1, 1]) {
        const outX = (-backZ / gone) * arm,
          outZ = (backX / gone) * arm,
          wide = 0.12 + 0.36 * gone;
        onWater(
          bird.x + outX * 0.1, bird.z + outZ * 0.1, bird.x + backX * 0.5 + outX * wide * 0.55,
          bird.z + backZ * 0.5 + outZ * wide * 0.55, bird.x + backX + outX * wide, bird.z + backZ + outZ * wide, 0.16,
          0.42 * floats * smooth(0.2, 0.7, gone), 2 + arm
        );
      }
  }
  /* its last leaps: out at the start of a stretch of LEAP.every, in after LEAP.air of it */
  const course = colony.course,
    phase = hash(bird.seed, 17) * LEAP.every,
    pace = Math.max(1, bird.speed);
  for (const enters of [0, LEAP.air])
    for (let back = 0; back < 2; back++) {
      const stretch = Math.floor((bird.far + phase - enters) / LEAP.every) - back,
        far = stretch * LEAP.every + enters - phase,
        age = (bird.far - far) / pace,
        i = clamp(Math.round((far / course.long) * course.n), 0, course.n),
        strength = 0.55 * smooth(0.4, 0.9, course.leap[i]) * smooth(0, 0.15, age) * (1 - smooth(0.3, 2.2, age));
      if (strength <= 0.004) continue;
      const side = 0.5 + (hash(bird.seed, 9) - 0.5) * lerp(0.8, 4.2, course.wide[i]),
        x = course.x[i] - Math.sin(course.h[i]) * side,
        z = course.z[i] + Math.cos(course.h[i]) * side,
        r = 0.18 + 0.32 * Math.sqrt(age);
      onWater(x - r, z, x, z + r * 0.2, x + r, z, r * 1.5, strength, 5 + back + enters);
    }
}

/* THE SEALS of one place, each frame */
export function paintHauled(group, def, time, tools) {
  birth = tools.birth;
  opacity = tools.opacity;
  group.g.hauled.forEach(([x, z, y, h, own], i) => {
    const seal = group.list[i];
    if (!seal) return;
    if (seal.lain !== group.g) {
      Object.assign(seal, {x, y, z, h, seed: own, lain: group.g, s: lerp(0.86, 1.06, own), sun: undefined, sx: 1e9});
      layDown(seal, def.size * seal.s);
    }
    if (!tools.visible(x, y + 0.3, z, 420)) return;
    const dist = Math.hypot(cam.x - x, cam.y - y, cam.z - z);
    size = def.size * seal.s;
    tools.mark(x, y, z, size, size * 0.4);
    if (seal.sun === undefined || tools.day) seal.sun = seal.sv = tools.shadeAt(x, z);
    paintSeal(tools.bodyLayer, seal, def, time, (size * tools.scale) / dist);
  });
}
/* how the ground lies under a seal: along it (rises, radians) and across; on a floe it is level */
function layDown(seal, long) {
  const {x, y, z, h} = seal,
    cos = Math.cos(h),
    sin = Math.sin(h),
    across = long * 0.12,
    level = Math.abs(heightAt(x, z) - y) > 0.05,
    ahead = heightAt(x + cos * long * 0.36, z + sin * long * 0.36) - heightAt(x - cos * long * 0.36, z - sin * long * 0.36),
    aside = heightAt(x - sin * across, z + cos * across) - heightAt(x + sin * across, z - cos * across);
  seal.rises = level ? 0 : Math.atan(ahead / (long * 0.72));
  seal.sideways = level ? 0 : clamp(aside / (2 * across), -0.5, 0.5);
}
/* THE BODY OF A SEAL is a fat spindle that lies on its belly: at each place along it (u, in shares of its length, 0 the
   middle, ahead is more) how high it is and half how broad. Its skin is strokes that run along it, side by side round
   its girth (round: 0 low on its right side, a half the back, 1 low on its left), each lit as its place on the body is */
const SPINDLE = [
    [-0.47, 0.034, 0.018], [-0.4, 0.062, 0.04], [-0.27, 0.118, 0.085], [-0.1, 0.168, 0.12], [0.05, 0.182, 0.13],
    [0.18, 0.168, 0.117], [0.28, 0.143, 0.09], [0.36, 0.122, 0.066], [0.42, 0.108, 0.05], [0.5, 0.085, 0.034]
  ],
  STRETCHES = [[-0.47, -0.27, -0.06], [-0.27, -0.06, 0.16], [-0.06, 0.13, 0.31], [0.1, 0.29, 0.46]],
  ROUND = 13,
  HOOPS = [-0.4, -0.3, -0.19, -0.08, 0.03, 0.12, 0.2, 0.27, 0.33, 0.39],
  ACROSS = 9,
  /* both ends of a stroke dip so far into the body: seen from before, blunt ends round it made a scallop shell of it */
  DIP = 0.042;
const girth = [0, 0];
function girthAt(u) {
  let k = 0;
  while (k < SPINDLE.length - 2 && SPINDLE[k + 1][0] < u) k++;
  const [from, high0, wide0] = SPINDLE[k],
    [to, high1, wide1] = SPINDLE[k + 1],
    share = smooth(from, to, u) * 0.4 + 0.6 * clamp((u - from) / (to - from), 0, 1);
  girth[0] = lerp(high0, high1, share);
  girth[1] = lerp(wide0, wide1, share);
}
const skin = {stout: 1, breath: 1, raised: 0, looks: 0},
  onSkin = [0, 0, 0],
  outward = [0, 0, 0];
/* a place on the skin (onSkin: ahead, up, aside) and the way out from it there (outward: the same) */
function skinAt(u, round, out = 0) {
  girthAt(u);
  const angle = PI * (round * 1.24 - 0.12),
    fat = skin.stout * lerp(1, skin.breath, smooth(-0.35, 0, u) * (1 - smooth(0.2, 0.34, u))),
    high = girth[0] * fat * 0.5,
    wide = girth[1] * fat,
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    lift = smooth(0.16, 0.44, u);
  /* it is flat below, where it lies: the widest is under the middle */
  onSkin[0] = u - 0.03 * skin.raised * lift;
  onSkin[1] = high * (0.86 + sin * (sin > 0 ? 1.14 : 0.9)) + 0.12 * skin.raised * lift * lift + out * sin;
  onSkin[2] = wide * cos + skin.looks * lift * lift + out * cos;
  const slope = -(u > 0.05 ? 1 : -1) * smooth(0.1, 0.45, Math.abs(u - 0.05)) * 0.45,
    length = Math.hypot(slope, sin, cos);
  outward[0] = -slope / length;
  outward[1] = sin / length;
  outward[2] = cos / length;
}
function paintSeal(layer, seal, def, time, share) {
  const own = seal.seed;
  strokes = layer;
  seed = own;
  /* it lies as the ground does */
  about = 0;
  noseSin = Math.sin(seal.rises);
  noseCos = Math.cos(seal.rises);
  sideways = seal.sideways;
  originX = seal.x;
  originY = seal.y;
  originZ = seal.z;
  aheadX = Math.cos(seal.h);
  aheadZ = Math.sin(seal.h);
  rollSin = 0;
  const vx = cam.x - originX,
    vy = cam.y - originY - 0.3,
    vz = cam.z - originZ,
    dist = Math.hypot(vx, vy, vz) || 1;
  /* the eye's way, in metres here, not in lengths of the animal: a seal is long and low */
  eyeX = vx / dist;
  eyeY = vy / dist;
  eyeZ = vz / dist;
  /* the same as the animal has it: ahead, up, aside */
  const eyeAhead = aheadX * eyeX + aheadZ * eyeZ,
    eyeAside = -aheadZ * eyeX + aheadX * eyeZ,
    detail = smooth(0.02, 0.05, share),
    fine = smooth(0.07, 0.14, share),
    /* seen along its length, from before or behind (HOOPS) */
    endOn = smooth(0.74, 0.93, Math.abs(eyeAhead)),
    spell = time * 0.085 + own * 30,
    raised = smooth(0.72, 0.97, Math.sin(spell)) * (0.8 + 0.2 * Math.sin(time * 0.6 + own * 9)),
    /* now and then it scratches its side with the near fore flipper */
    scratches = smooth(0.86, 0.96, Math.sin(time * 0.11 + own * 47)) * (1 - raised),
    /* it lies on its belly, or leans over on one side: then more of the pale belly shows */
    leans = (hash(own, 90) - 0.5) * 0.5,
    shade = (albedo, ahead, up, aside, gain = 1) => lit(
      /* fur takes light a little round the edge: its shaded side is not black */
      albedo, [aheadX * ahead - aheadZ * aside, up + 0.45, aheadZ * ahead + aheadX * aside], seal.sun, originY + 0.3, gain
    ),
    faces = () => outward[0] * eyeAhead + outward[1] * eyeY + outward[2] * eyeAside,
    /* dark above, pale below, one into the other */
    coatAt = (round, index, even = 0) => {
      const low = Math.abs(clamp(round + leans, -0.2, 1.2) - 0.5) * 2;
      return times(mix3(def.col, def.col2, smooth(0.5, 1.05, low)), lerp(lerp(0.93, 1.07, hash(own, index)), 1, even * 0.8));
    };
  skin.stout = def.stout * lerp(0.94, 1.08, hash(own, 91));
  skin.breath = 1 + 0.035 * Math.sin(time * 1.1 + own * 20);
  skin.raised = raised;
  skin.looks = 0.05 * (hash(own, 92) - 0.5) + raised * 0.09 * Math.sin(time * 0.5 + own * 13);
  /* where it presses on the ground there is little light; and what fills the body under its skin */
  const dark = shade(times(def.col, 0.4), eyeAhead, 0.4, eyeAside, 0.7),
    core = shade(mix3(def.col, def.col2, 0.3), eyeAhead * 0.6, 0.5, eyeAside * 0.6, lerp(0.8, 0.95, endOn));
  stroke(
    -0.45, 0.008, 0, 0, 0.008, 0, 0.42, 0.008, 0, 0.3 * skin.stout, dark, dark, 2, -0.02, 0.75, 1
  );
  STRETCHES.forEach(([from, middle, to], k) => {
    girthAt(middle);
    const thick = girth[0] * skin.stout,
      ends = [from, middle, to].map(u => {
        skinAt(u, 0.5);
        return onSkin[1] * 0.5;
      });
    stroke(
      from, ends[0], skin.looks * smooth(0.16, 0.44, from) ** 2, middle, ends[1],
      skin.looks * smooth(0.16, 0.44, middle) ** 2, to, ends[2], skin.looks * smooth(0.16, 0.44, to) ** 2, thick * 0.8,
      core, core, 1, 0, 1, 2 + k
    );
  });
  STRETCHES.forEach(([from, middle, to], k) => {
    for (let i = 0; i < ROUND; i++) {
      const round = clamp((i + 0.5 * (k & 1)) / (ROUND - 1), 0, 1);
      skinAt(middle, round);
      const toward = faces(),
        shown = smooth(-0.35, 0, toward);
      if (shown <= 0) continue;
      const [ahead, up, aside] = outward,
        [mx, my, ms] = onSkin,
        /* as broad as the eye has its place: on the edge of the body it is seen aslant */
        width = ((girth[0] + girth[1] * 2) * skin.stout * 1.35 * lerp(0.55, 1, clamp(toward, 0, 1))) / ROUND * lerp(1.7, 2.7, endOn),
        coat = coatAt(round, 100 + k * 20 + i, endOn),
        colour = shade(coat, ahead, up, aside),
        colour2 = shade(coat, ahead, up, aside, lerp(lerp(0.93, 1.09, hash(own, 200 + k * 20 + i)), 1, endOn));
      skinAt(from, round, k ? -DIP * (1 + 0.5 * endOn) : 0);
      const [ax, ay, as] = onSkin;
      /* the throat ends sooner than the nape: it runs up into the chin */
      skinAt(k === 3 ? to - 0.09 * smooth(0.22, 0.5, Math.abs(round - 0.5)) : to, round, k === 3 ? -0.012 : -DIP * (1 + 0.5 * endOn));
      stroke(ax, ay, as, mx, my, ms, onSkin[0], onSkin[1], onSkin[2], width, colour, colour2, 1, 0.01, shown,
        10 + k * 20 + i);
    }
  });
  /* strokes along the body all point at an eye that looks along it: each of a tone of its own, they met in a fan behind
     the head, like a shell. For that eye they are broader and of one tone, and over them lie some thin marks round the
     body */
  if (endOn > 0.01) {
    HOOPS.forEach((u, k) => {
      for (let i = 0; i < ACROSS; i++) {
        const round = clamp((i + 0.5 * (k & 1) + 0.3 * (hash(own, 600 + k * 20 + i) - 0.5)) / (ACROSS - 1), 0, 1);
        skinAt(u, round);
        const shown = smooth(0.25, 0.8, faces() + 0.25 * outward[1]);
        if (shown <= 0) continue;
        const [ahead, up, aside] = outward,
          [mx, my, ms] = onSkin,
          reach = lerp(0.075, 0.12, hash(own, 700 + k * 20 + i)),
          width = (girth[0] + girth[1]) * skin.stout * lerp(0.19, 0.27, hash(own, 800 + k * 20 + i)),
          colour = shade(coatAt(round, 900), ahead * 0.25, up, aside * 0.8, lerp(0.97, 1.04, hash(own, 900 + k * 20 + i)));
        skinAt(u - 0.012, clamp(round - reach, -0.02, 1.02), -0.004);
        const [ax, ay, as] = onSkin;
        skinAt(u + 0.012, clamp(round + reach, -0.02, 1.02), -0.004);
        stroke(ax, ay, as, mx, my, ms, onSkin[0], onSkin[1], onSkin[2], width, colour,
          times(colour, lerp(0.97, 1.04, hash(own, 1000 + k * 20 + i))), 1, 0.012, shown * endOn * 0.42, 700 + k * 20 + i);
      }
    });
  }
  /* the spots: small streaks along the body, most of them low on its sides */
  if (detail > 0.01)
    for (let i = 0; i < 44; i++) {
      const u = lerp(-0.36, 0.27, hash(own, 300 + i)),
        low = hash(own, 340 + i) ** 0.6 * 0.42,
        round = clamp((hash(own, 380 + i) < 0.5 ? 0.5 - low : 0.5 + low), 0.03, 0.97),
        long = 0.011 + 0.02 * hash(own, 420 + i);
      skinAt(u, round, 0.004);
      const toward = faces(),
        shown = smooth(0.12, 0.45, toward);
      if (shown <= 0) continue;
      const [ahead, up, aside] = outward,
        [mx, my, ms] = onSkin,
        spot = shade(mix3(coatAt(round, 0), def.blotch, 0.5 + 0.3 * hash(own, 460 + i)), ahead, up, aside);
      skinAt(u - long, round, 0.004);
      const [ax, ay, as] = onSkin;
      skinAt(u + long, round + 0.02 * (hash(own, 500 + i) - 0.5), 0.004);
      stroke(
        ax, ay, as, mx, my, ms, onSkin[0], onSkin[1], onSkin[2],
        (0.01 + 0.014 * hash(own, 540 + i)) * lerp(0.5, 1, toward), spot, spot, 2, 0.022, detail * shown * 0.85, 120 + i
      );
    }
  sealFlippers(def, shade, eyeAside, scratches, time, own, detail);
  sealHead(def, shade, [eyeAhead, eyeY, eyeAside], detail, fine);
}
/* the hind flippers are held together behind it like a fish's tail, each a fan of toes; a fore flipper lies along its side
   on the ground, or scratches */
function sealFlippers(def, shade, eyeAside, scratches, time, own, detail) {
  const flap = 0.012 * Math.sin(time * 0.4 + own * 17);
  for (const each of [-1, 1]) {
    for (let toe = 0; toe < 4; toe++) {
      const spread = (toe - 1.5) / 1.5,
        colour = shade(times(def.col, lerp(0.8, 1, hash(toe, 3))), -0.2, 0.6, each * 0.6);
      stroke(
        -0.41, 0.036, each * 0.012, -0.5, 0.042 + 0.012 * spread, each * (0.024 + 0.01 * spread) + flap * 0.5,
        -0.59 + 0.018 * Math.abs(spread), 0.044 + 0.036 * spread, each * (0.036 + 0.026 * spread) + flap, 0.04, colour,
        times(colour, 0.82), 1, 0.012, Math.max(detail, 0.6), 160 + toe + each * 4
      );
    }
    const scratch = smooth(0, 0.3, each * eyeAside) * scratches,
      pats = 0.02 * scratch * Math.sin(time * 7);
    skinAt(0.2, each > 0 ? 0.13 : 0.87);
    const [ax, ay, as] = onSkin;
    for (let edge = 0; edge < 3; edge++) {
      const colour = shade(times(def.col, 0.78 + 0.1 * edge), -0.1, 0.5, each * 0.8);
      stroke(
        ax - 0.012 * edge, ay + 0.004, as * 0.92, lerp(0.14, 0.17, scratch) - 0.012 * edge, lerp(0.018, 0.075, scratch),
        each * (0.142 + 0.012 * scratch) * skin.stout, lerp(0.075, 0.09, scratch) - 0.016 * edge,
        lerp(0.008, 0.1, scratch) + pats, each * lerp(0.165 - 0.01 * edge, 0.14, scratch) * skin.stout, 0.03, colour,
        times(colour, 0.88), 1, 0.014, detail, 180 + edge + each * 4
      );
    }
  }
}
/* the head is small, a round skull that grows out of the neck, with a short broad muzzle, large dark eyes far to the
   front, and a mouth that turns up at its corners */
function sealHead(def, shade, [eyeAhead, eyeUp, eyeAside], detail, fine) {
  skinAt(0.43, 0.5);
  const up = onSkin[1] - 0.038,
    turned = Math.atan2(skin.looks * 2.2, 0.3);
  holdHead(0.452 - 0.03 * skin.raised, up, skin.looks * 0.95, turned, 0.25 * skin.raised - 0.08);
  const {out, aside} = skull,
    facing = out[0] * eyeAhead + out[1] * eyeUp + out[2] * eyeAside,
    beside = aside[0] * eyeAhead + aside[2] * eyeAside,
    coat = mix3(def.col, def.col2, 0.22),
    crown = shade(coat, eyeAhead * 0.4, 0.85, eyeAside * 0.4),
    cheek = shade(mix3(def.col, def.col2, 0.45), eyeAhead * 0.7, 0.25, eyeAside * 0.7),
    muzzle = shade(mix3(def.col, def.col2, 0.75), eyeAhead * 0.7, 0.3, eyeAside * 0.7),
    black = shade([0.02, 0.02, 0.025], eyeAhead, 0.3, eyeAside),
    /* nine places and a width, made as large as its head is */
    part = (...marks) => onHead(...marks.map((mark, i) => (i < 10 ? mark * 1.34 : mark)));
  /* the nape runs into the skull */
  part(-0.075, 0.002, 0, -0.03, 0.008, 0, 0.022, 0.004, 0, 0.078, crown, crown, 1, 0.03, 1, 200);
  part(-0.05, -0.012, 0, -0.012, -0.014, 0, 0.026, -0.014, 0, 0.052, cheek, cheek, 1, 0.045, 1, 201);
  part(-0.026, 0.004, 0, 0, 0.007, 0, 0.026, 0.002, 0, 0.066, crown, times(crown, 1.06), 3, 0.05, 1, 202);
  part(0.004, -0.009, 0, 0.026, -0.009, 0, 0.05, -0.012, 0, 0.042, muzzle, times(muzzle, 0.94), 3, 0.065, 1, 203);
  for (const each of [-1, 1]) {
    /* from before it shows both its eyes, from the side one */
    const shown = smooth(-0.3, 0.1, each * beside + 0.45 * Math.max(0, facing)) * smooth(-0.55, -0.1, facing);
    part(
      0.012, 0.009, each * 0.024, 0.018, 0.0105, each * 0.0235, 0.024, 0.009, each * 0.022, 0.0125, black, black, 2, 0.085,
      detail * shown, 204 + each
    );
    part(
      0.044, -0.017, each * 0.008, 0.03, -0.0215, each * 0.019, 0.016, -0.016, each * 0.025, 0.0035, black, black, 1,
      0.085, fine * shown * 0.7, 207 + each
    );
    part(
      0.04, -0.002, each * 0.003, 0.042, -0.004, each * 0.006, 0.0425, -0.0065, each * 0.007, 0.0055, black, black, 2, 0.085,
      fine * smooth(-0.1, 0.3, facing + 0.4 * each * beside), 210 + each
    );
  }
}
