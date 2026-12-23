// HOW A CROWD RESTS, between two risings (rising.js): on the water and the mud beside it. Birds that rest in such
// numbers are not decoys on one wind: they sleep, draw in their heads, look up, dip for food; slow streams go through
// the raft, so that one part of it paddles this way and another that; who has room round it swims about; and each lies
// as it likes. Only when something alarms them do all heads go up, and they turn into the wind, to leave. Where a bird
// is follows from the time alone, as in the air; only how it turns its body is carried on from one frame to the next,
// so that none ever spins.
import {SEA, TAU, clamp, lerp, mkRng, smooth} from '../world/world.js';
import {heightAt} from '../paint/paint.js';

/* the streams. wide: metres from one to the next, far: how far they carry a bird, slow: seconds there and back. far
   over wide is how much they press the birds together: more than this, and neighbours would swim into each other */
const STREAMS = [{wide: 44, far: 2, slow: 48}, {wide: 71, far: 2.8, slow: 77}];
/* room to swim about: least and most, metres round its spot, body: what it leaves to the next, pace: metres a second,
   deep: only where the water is so deep that no reeds stand in it */
const ABOUT = {least: 1.2, most: 7, body: 0.95, pace: 0.38, deep: 0.9};
/* how fast a bird turns on the water or on its feet, radians a second, and how long it takes to come to that */
const TURNS = 1.1,
  EASE = 0.7;
/* seconds: how long before it goes up a bird raises its head, the last and the first of them, and how long after it is
   down it is at rest again */
const WARY = [3.8, 6.2],
  CALMS = 9;
/* what it does with its neck, in lengths of it: ahead and up of its head, and of the bend between; tuck: its bill is in
   the feathers of its back; down: which way the bill points. often: how many do so, on the water and on land */
const POSES = [
  {ahead: 0.42, high: 0.95, midAhead: 0.2, midHigh: 0.59, tuck: 0, down: 0.1, often: [0.2, 0.22]},
  {ahead: 0.5, high: 0.5, midAhead: 0.12, midHigh: 0.36, tuck: 0, down: 0.15, often: [0.34, 0.2]},
  {ahead: -0.45, high: 0.3, midAhead: 0.3, midHigh: 0.42, tuck: 1, down: 0, often: [0.32, 0.2]},
  {ahead: 0.85, high: -0.75, midAhead: 0.5, midHigh: 0.05, tuck: 0, down: 0.9, often: [0.14, 0.38]}
];
const UP = POSES[0],
  DRAWN = POSES[1],
  LOW = POSES[3],
  PARTS = ['ahead', 'high', 'midAhead', 'midHigh', 'tuck', 'down'];
/* a number from 0 to 1 that belongs to a bird and a turn of its own */
const chance = (a, b) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/* what is reckoned once: the streams, and for each bird (x, z: its spot; afloat: 0 to 1) its own room and way to lie.
   roams: how much of all this its kind does (a lapwing stands where it stands, and runs a little) */
export function restOf(birds, own, wind, roams) {
  const R = mkRng(Math.floor(own * 1e6) + 11),
    streams = STREAMS.map(({wide, far, slow}) => {
      const along = R() * TAU,
        way = along + (R() - 0.5) * 2;
      return {
        kx: (Math.cos(along) * TAU) / wide, kz: (Math.sin(along) * TAU) / wide, x: Math.cos(way) * far * roams,
        z: Math.sin(way) * far * roams, pace: TAU / slow, from: R() * TAU
      };
    }),
    upwind = Math.atan2(-wind.z, -wind.x);
  const near = birds.map((bird, i) => {
    let least = 1e9;
    birds.forEach((other, j) => {
      if (j !== i) least = Math.min(least, Math.hypot(other.x - bird.x, other.z - bird.z));
    });
    return least;
  });
  for (const bird of birds) {
    bird.about = 0;
    /* one whose spot is on the land goes less far, on its feet */
    bird.gives = lerp(0.4, 1, bird.afloat);
    /* a family lies much the same way, some birds any way at all; into the wind somewhat more than out of it */
    const alone = R() < 0.3 ? R() * TAU : 0,
      family = alone || 2.2 * Math.sin(bird.x * 0.23 + own * 40) + 2.2 * Math.sin(bird.z * 0.27 + own * 70);
    bird.lies = upwind + family + (R() - 0.5) * 1.3;
    bird.from = R() * TAU;
    bird.round = R() < 0.5 ? 1 : -1;
    bird.flat = lerp(0.55, 0.95, R());
    bird.slot = lerp(11, 34, R());
    bird.drowsy = R();
    bird.id = R() * 91;
  }
  /* the ones that have most room take it first */
  for (const i of birds.map((_, i) => i).sort((a, b) => near[b] - near[a])) {
    const bird = birds[i];
    let room = Math.min(ABOUT.most, near[i]) * roams;
    if (bird.afloat < 1 || room - ABOUT.body < ABOUT.least) continue;
    for (const other of birds)
      if (other !== bird)
        room = Math.min(room, Math.hypot(other.x - bird.x, other.z - bird.z) - other.about - ABOUT.body);
    for (let k = 0; k < 12 && room > 0; k++) {
      const x = bird.x + Math.cos((k * TAU) / 12) * (room + 1),
        z = bird.z + Math.sin((k * TAU) / 12) * (room + 1);
      if (heightAt(x, z) > SEA - ABOUT.deep) room = 0;
    }
    if (room >= ABOUT.least) bird.about = room;
  }
  return streams;
}

/* where a bird that rests is at a time, from its spot (dx, dz), and how fast it goes (vx, vz) */
const at = {dx: 0, dz: 0, vx: 0, vz: 0};
export function driftOf(streams, own, time) {
  at.dx = at.dz = at.vx = at.vz = 0;
  for (const stream of streams) {
    const turn = stream.kx * own.x + stream.kz * own.z + stream.pace * time + stream.from,
      far = Math.sin(turn) * own.gives,
      pace = Math.cos(turn) * stream.pace * own.gives;
    at.dx += stream.x * far;
    at.dz += stream.z * far;
    at.vx += stream.x * pace;
    at.vz += stream.z * pace;
  }
  if (own.about) {
    /* round its own room, on and off: it all but stops at one side of it */
    const pace = ABOUT.pace / own.about,
      turn = time * pace + own.from,
      angle = own.round * (turn - 0.8 * Math.sin(turn)),
      speed = own.round * pace * (1 - 0.8 * Math.cos(turn)),
      cos = Math.cos(own.lies),
      sin = Math.sin(own.lies),
      x = own.about * Math.cos(angle),
      z = own.about * own.flat * Math.sin(angle),
      vx = -own.about * Math.sin(angle) * speed,
      vz = own.about * own.flat * Math.cos(angle) * speed;
    at.dx += x * cos - z * sin;
    at.dz += x * sin + z * cos;
    at.vx += vx * cos - vz * sin;
    at.vz += vx * sin + vz * cos;
  }
  return at;
}

/* how much a bird is at rest: 1, and 0 from when its head goes up until it has been down again for a while. until:
   seconds to the next alarm; down: seconds since it stood again */
export const restful = (own, until, down) =>
  smooth(-1, 1, until - lerp(WARY[1], WARY[0], own.drowsy)) * smooth(1, CALMS, down - own.drowsy * 6);

/* which way it lies: the way it swims when it swims, its own way when it does not, up the wind when it is alarmed. It
   comes round to it slowly; after a leap in time it lies so at once */
const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
export function turnTo(own, time, drift, rest, alarmed) {
  const lies = own.lies + 0.5 * Math.sin(time * 0.043 + own.from) + 0.35 * Math.sin(time * 0.117 + own.from * 3),
    /* metres a second at which it goes its own way rather than lie as it likes: one that sleeps is only carried */
    heavy = lerp(0.04, 0.13, own.drowsy * own.drowsy),
    swims = Math.atan2(drift.vz + heavy * Math.sin(lies), drift.vx + heavy * Math.cos(lies)),
    aim = rest > 0.5 ? swims : alarmed,
    passed = time - own.turned;
  own.turned = time;
  if (!(passed >= 0 && passed < 0.5)) {
    own.h = aim;
    own.spin = 0;
    return own.h;
  }
  const off = wrap(aim - own.h),
    pace = clamp(off / EASE, -TURNS, TURNS);
  own.spin += (pace - own.spin) * Math.min(1, passed * 4);
  own.h = wrap(own.h + own.spin * passed);
  return own.h;
}

/* its neck at a time, into own.pose: from one of POSES to the next in about a second */
function poseIn(own, slot, awake) {
  const land = own.afloat < 0.5 ? 1 : 0;
  let share = chance(own.id, slot);
  if (awake && share > 0.4) return DRAWN;
  for (const pose of POSES) {
    share -= pose.often[land];
    if (share < 0) return pose;
  }
  return DRAWN;
}
export function poseOf(own, time, drift, rest) {
  const pose = (own.pose ??= {}),
    turn = time / own.slot + own.id,
    slot = Math.floor(turn),
    since = (turn - slot) * own.slot,
    /* one that has room is a bird that swims about, and does not do so asleep */
    awake = own.about > 0,
    from = poseIn(own, slot - 1, awake),
    to = poseIn(own, slot, awake),
    share = smooth(0, 1.4, since),
    /* who feeds comes up between two mouthfuls */
    breath = 0.5 * smooth(0.75, 0.98, Math.sin(time * 0.9 + own.from)),
    /* and who is carried on quickly does not hold its head down */
    paddles = smooth(0.2, 0.34, Math.hypot(drift.vx, drift.vz));
  for (const part of PARTS) {
    const one = from === LOW ? lerp(from[part], DRAWN[part], breath) : from[part],
      two = to === LOW ? lerp(to[part], DRAWN[part], breath) : to[part];
    pose[part] = lerp(UP[part], lerp(lerp(one, two, share), DRAWN[part], paddles), rest);
  }
  return pose;
}
