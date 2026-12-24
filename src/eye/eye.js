// The eye: the loop it goes by itself, how it is steered off that loop, and how it finds its way back. Nothing here
// paints or reads a key: main.js
// tells it what is pushed and turned, lets it look closer at a herd, and hangs the picture's camera on it. The world is
// only read, never changed.
//
// THE LOOP a wide, wandering way round the land, low over the water and the fields (eyeAt in world.js), that looks
// across the land to a place
//             that moves ahead of it. A slow sum of sines, so it never starts, stops or turns suddenly.
// AWAY it leaves the loop when it is pushed (push) or given a place to go to (goal), travels, waits where it was left,
// and joins the loop again.
// BY HAND the keys W, A, S, D, E, Q, the wheel, or a hand on the picture while it looks closer by itself (hand): it is
// taken over where it is, at the height and with the lens it has,
// and flies where it looks, also up and down; E and Q lift and lower it and leave the view as it is. A tap is a small
// step, a key held gathers speed (SWIFT). It is kept off the ground and the water by a hand's breadth (NEAR), out
// of the trunks, and inside the painted land, along whose rim it glides (RIM): nothing else holds it.
// SENT visit.js sends it to a plant or an animal: goal is then where it is to stand and how high, and goes on as that
// moves; gaze is what it turns its head to.
//
// Everything that is steered goes by one rule: what is wanted moves a carrot, at a speed that is held down, and the eye
// goes after the carrot
// like a weight on a damped spring (follow). So its acceleration never jumps, however the keys are hammered; it is
// never faster than the carrot was;
// and where the carrot stands is exactly where the eye will come to rest, which is how it knows beforehand what it
// would run into.
import {
  eyeAt, trackAt, dipAt, DIP, gazeAt, highAt, swellAt, groundAt, SEA, TAU, REGION, REGIONS, AREA_HALF, clamp,
  lerp, smooth
} from '../world/world.js';

/* how fast: steered over land and under water (nearer the floor, in water one sees less far through), on the way back
   (the loop's own 2.8 comes to it), and up or down; units a second (faster to a place it is sent to, in ride: never
   more than 8 with its speed over the ground). RUNSEA: beside fish that go faster than it does itself. TAUP: how slowly
   it gathers and loses speed: .74 of the top speed over this is the most it accelerates, with keys hammered at the
   worst moments. TURN, TILT: the arrow keys, HOME: the way back of the head, radians a second. WAIT: how many seconds
   after the last key it sets off again, the head too */
export const FAST = 7.4,
  FASTSEA = 4.5,
  RUNSEA = 5.6,
  BACK = 4.4,
  BACKSEA = 2.8,
  RISE = 2.7,
  RISESEA = 1.4,
  TAUP = 1.25,
  TAUG = 0.6,
  TURN = (45 * TAU) / 360,
  TILT = (25 * TAU) / 360,
  HOME = (5.7 * TAU) / 360,
  WAIT = 8;
/* BY HAND it answers sooner: TAUPH, TAUGH are TAUP and TAUG while it is steered and some seconds after (QUICK), and
   its height goes by TAUPH too (the owner, 2026-12-23: sluggish; a height took over four seconds to answer). The
   springs take the quicker pace at once (regear: the acceleration does not jump) and lose it over a few tenths of a
   second. HOLD: how many seconds after the last hand on it an eye left where a hand put it makes for its loop again */
export const TAUPH = 0.2,
  TAUGH = 0.2,
  QUICK = 3,
  HOLD = 30;
/* HOW FAST A HAND MOVES IT. The first moments of a key count for less (NUDGE, over the first .4 s), so that a tap sets a
   picture right by a small step. A key that is held gathers speed: from a second and a half to four and a half it goes
   from FAST to SWIFT, where there is room for it (roomy): well over the ground, with no animals close by, and with the
   lens open */
export const SWIFT = 13,
  SWIFTSEA = 8,
  NUDGE = 0.5,
  MORE = 0.4;
/* FOLLOW: while it flies ahead or back its head turns to where the mouse cursor stands on the picture (aim): so much of
   the angle to it a second, so that what lies under the cursor comes to the middle. STEADY: so near the middle it goes
   straight on (radians, through its own lens) */
export const FOLLOW = 1.1,
  STEADY = 0.05;
/* RIM: over so many units before the edge of what it may visit the way out bends into a way along it */
export const RIM = 25;
/* GAZE: how fast the head turns to what the eye is sent to, through the eye's own lens; through a longer one as much
   slower as that enlarges. It and HOME stay under the eight degrees a second that the picture may slip by */
export const GAZE = (6.6 * TAU) / 360;
/* CALM: the eye that leaves its loop by itself for a closer look (visit.js, OWN), and comes back to it. Nobody asked it
   to go, so it goes as calmly as the loop does: how fast it travels there, over land and under water (go, sea; the
   loop's own pace is some 2.8 and 1), how much faster than the loop it comes back to it (back, backSea), how fast it
   climbs or sinks (rise, riseSea), and how fast its head turns to what it looks at and back (gaze: under the two
   degrees a second that a closer look always kept). Turn these down for a calmer eye */
export const CALM = {go: 3.2, sea: 1.8, back: 1.6, backSea: 1, rise: 1.8, riseSea: 1, gaze: (1.7 * TAU) / 360};
/* EASE: along a creek the loop looks at a place on its own way, 25 to 45 units ahead, and on the way back the head is
   the loop's again: every unit the eye climbs or sinks there tilts the picture two degrees. Over the crowns and down
   into the creek at CALM.rise that was 3.6 degrees a second (the Amazon 954, 2026-12-24). So there its height changes
   only as fast as tilts the picture this much, radians a second; with what the head turns back by meanwhile (head)
   it stays under the two degrees a second of a closer look. easeAt: how many units a second that is */
export const EASE = (1.1 * TAU) / 360;
/* NEAR: steered by hand, how near the ground, the water or a coral it may come, on land and under water, and how near
   the ground it never is; CLIMB: how fast the ground may lift it, SKY: how far over the loop's own height it may rise;
   LOWPACE: near the ground it goes this much slower, for what is close by slides past so much faster */
export const NEAR = {land: 0.55, sea: 0.45, least: 0.25},
  CLIMB = 5,
  SKY = 45,
  LOWPACE = 0.5;
const RATE_POSITION = 1 / TAUP,
  RATE_GAZE = 1 / TAUG,
  RATE_POSITION_HAND = 1 / TAUPH,
  RATE_GAZE_HAND = 1 / TAUGH,
  wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle)),
  softLimit = (x, limit) => limit * Math.tanh(x / limit);

/* the same spring at another rate, from one moment to the next: it is where it was, as fast, and gathers or loses speed
   as it did */
function regear(spring, from, to) {
  const acceleration = from * from * (spring.c - spring.d) - 2 * from * spring.v;
  spring.c = spring.d + (acceleration + 2 * to * spring.v) / to / to;
}
/* a value d with its speed v that goes after its carrot c: the exact way of a critically damped spring, the same at any
   frame rate. Its speed is never more than the carrot's was, and left alone it comes to rest at c without going past it
   */
const newSpring = () => ({d: 0, v: 0, c: 0});
function follow(spring, rate, step) {
  const offset = spring.d - spring.c,
    pull = spring.v + rate * offset,
    decay = Math.exp(-rate * step);
  spring.d = spring.c + (offset + pull * step) * decay;
  spring.v = (spring.v - rate * pull * step) * decay;
}
/* the same value told against something else that moves: sign 1 to add, -1 to take off a place with its speed and its
   acceleration. What is seen does not change at that moment, nor its speed, nor its acceleration */
function shift(spring, sign, place, speed, acceleration, rate) {
  spring.d += sign * place;
  spring.v += sign * speed;
  spring.c += sign * (place + (2 * speed) / rate + acceleration / rate / rate);
}

/* px, pz, gy, gp: where the eye is and how its head is turned. On the loop they are counted from where the loop has it,
   so that all four are nothing when nobody steers; away from it (free) they are the place and the bearing
   themselves. push: [right, ahead, up], turn: to the right, tilt: up, each -1 to 1 */
/* run, turned: how many seconds a key has moved it, or turned its head; more: the speed it has gathered over its own
   pace (x, y, z), which comes and goes softly (MORE seconds); company: how far off the nearest animals are (main.js
   tells it); side: which way it glides along the rim (-1 to 1); rim: how much of its way out the rim takes just now (0
   to 1; main.js says so on the picture); aim: the angle from the middle of the picture to the mouse cursor, right and
   up, or null when it does not steer (main.js); aimed: for how much of that it goes (0 to 1) */
/* calm: it is out by itself (CALM); hand: it is steered, or rests where a hand left it; roll: how many seconds the
   wheel still draws it back and up (below 0: in and down), rolled: how many it has, all told */
export const eye = {
  t: 0, dir: 1, period: 780, x: 0, y: 30, z: 0, vy: 0, lookY: 4, vl: 0, yb: 0, pb: 0, yaw: 0, pitch: 0, zoom: 1,
  held: false, idle: 9, pause: false, fixed: false, free: false, goal: null, gaze: null, gk: 0, gs: 0, push: [0, 0, 0],
  turn: 0, tilt: 0, keys: false, px: newSpring(), pz: newSpring(), gy: newSpring(), gp: newSpring(),
  go: {d: 1, v: 0, c: 1},
  yc: 30, hr: 0, over: false, wy: 0.5, base: null, still: 0, calm: false, hand: false, roll: 0, rolled: 0,
  run: 0, turned: 0, more: [0, 0, 0], company: 1e9, side: 0, rim: 0,
  aim: null, aimed: 0
};
const heightSpring = newSpring(); /* y, vy and yc, for as long as it takes to reckon with them */
let positionRate = RATE_POSITION,
  gazeRate = RATE_GAZE,
  W = null,
  standOf = () => null,
  bigPlants = [],
  kelpPosts = [],
  trunks = [],
  nearBy = [],
  scanTimer = 0,
  detour = null,
  maxReach = 165;
const spot = t => eyeAt(W, (eye.dir * t * TAU) / eye.period),
  track = t => trackAt(W, (eye.dir * t * TAU) / eye.period);
export {spot};

/* into a world, at the beginning of its loop. kelpStand (seabed.js): of a kelp, how high it is bare, how wide there and
   above. treePost (sight.js): of a tree, its place, foot, height, where its crown begins and half the width of its
   trunk */
export function enter(world, kelpStand, treePost) {
  W = world;
  standOf = kelpStand || standOf;
  const state = eye;
  state.dir = W.eye.dir;
  state.t = W.eye.start * state.period;
  for (const field of ['px', 'pz', 'gy', 'gp']) state[field] = newSpring();
  state.go = {d: 1, v: 0, c: 1};
  state.free = state.over = state.calm = state.hand = false;
  state.goal = state.gaze = null;
  state.gk = state.gs = 0;
  state.near = 1;
  state.hr = 0;
  state.wy = 0.5;
  state.still = 0;
  state.roll = state.rolled = 0;
  state.run = state.turned = state.side = 0;
  state.more = [0, 0, 0];
  state.company = 1e9;
  positionRate = RATE_POSITION;
  gazeRate = RATE_GAZE;
  /* how far out it may be steered: as far as the world lets an eye wander, and as far as its loop ever does (past that
     nothing is painted to be seen from close by: prune in flora.js) */
  maxReach = Math.max(W.reach, W.ring * 1.36);
  /* the plants that stand up to it: their place, foot, height and half their width. A kelp reaches the surface and is
     gone round; all others it passes over */
  kelpPosts = [];
  trunks = [];
  bigPlants = [];
  nearBy = [];
  scanTimer = 0;
  detour = freshDetour();
  for (const plant of W.plants) {
    const def = W.flora[plant.species].def,
      height = lerp(def.h[0], def.h[1], plant.s > 0.5 ? Math.min(1, (plant.s - 0.5) * 1.6) : 0) * 1.1,
      kelp = (W.under || plant.reef) && height > 4 ? standOf(def) : null;
    if (kelp) {
      /* round land it ends at the surface: an eye in the air passes over it */
      const room = (W.under ? W.surf : SEA) - plant.y,
        post = {
          x: plant.x, z: plant.z, y: plant.y, h: W.under ? height : Math.min(height, room),
          lo: plant.y + kelp[0] * Math.min(height, room), r0: kelp[2], r1: kelp[1]
        };
      kelpPosts.push(post);
      if (!W.under) trunks.push(post);
    } else if (plant.reef) {
      const tall = Math.min(height, plant.room);
      if (tall < 0.45) continue; /* what lies on the bed is in nobody's way */
      bigPlants.push({x: plant.x, z: plant.z, top: plant.y + tall, r: tall * (def.w || 0.3) * 0.5, reef: true});
    } else if (height > (W.under ? 0.8 : 3.5))
      bigPlants.push({x: plant.x, z: plant.z, top: plant.y + height, r: height * (def.w || 0.3) * 0.5});
    if (treePost && !W.under && !plant.reef && height > 3.5 && !def.small) {
      const treeFrame = treePost(plant);
      trunks.push({
        x: plant.x, z: plant.z, y: plant.y, h: treeFrame[3] * 0.8, lo: 1e9, r0: treeFrame[6], r1: treeFrame[6]
      });
    }
  }
  /* and the icebergs: it goes over one as over a tree */
  for (const berg of W.bergs || []) bigPlants.push({x: berg.x, z: berg.z, top: SEA + berg.h * 1.1, r: berg.r});
  /* and the towers of rock (stacks.js) */
  for (const rock of W.stacks ? W.stacks.bodies : []) bigPlants.push({x: rock.x, z: rock.z, top: SEA + 4 + rock.high, r: rock.r});
  const [x, z, loopHeight, lookX, lookZ, lookHeight] = spot(state.t);
  state.x = x;
  state.z = z;
  state.y = state.yc = loopHeight;
  state.vy = 0;
  state.lookY = lookHeight;
  state.vl = 0;
  state.base = loopMotion(state.t);
}

/* HOW HIGH, off the loop: as high as the loop would go there (highAt), and over each single tree or coral, which the
   loop does not reckon with */
function high(x, z, swell) {
  let base = highAt(W, x, z, swell[0], swell[1])[0];
  const margin = W.under ? 1.6 : 4,
    clearance = W.under ? 1.5 : 4,
    fadeOut = W.under ? 6 : 16;
  let raised = base;
  for (const plant of nearBy) {
    const distance = Math.hypot(plant.x - x, plant.z - z);
    if (distance < plant.r + clearance + fadeOut && plant.top + margin > base)
      raised = Math.max(
        raised, lerp(base, plant.top + margin, smooth(plant.r + clearance + fadeOut, plant.r + clearance, distance))
      );
  }
  return W.under ? Math.min(raised, W.surf - 3.5) : raised;
}
/* SENT to a place (goal) with a height of its own (y): over the last r1 units it sinks, or climbs, to that; clear of
   the ground, and of what stands close by. s: how many seconds from now, for a place that moves */
export const FOOT = under => (under ? 1.2 : 1.5);
export function lowest(W, x, z, clearance = FOOT(W.under), radius = 2.5, dry = !W.under) {
  const ground = groundAt;
  /* on the open sea over its highest crest (rolling.js), or a wave goes over the eye and one sees the sea from below. Not
     up and down with each wave: that would rock the picture */
  let height = Math.max(ground(W, x, z), dry ? SEA + (W.rollHigh || 0) : -1e9) + clearance;
  for (let i = 0; i < 6; i++) {
    const angle = (i * TAU) / 6;
    height = Math.max(height, ground(W, x + Math.cos(angle) * radius, z + Math.sin(angle) * radius) + clearance * 0.7);
  }
  return height;
}
/* UNDER THE SEA OF A REEF with land on it (W.reef), sent to what swims there (goal.wet, visit.js): the bed and its
   corals are the floor, and it keeps WET_TOP under the surface. seaFloor: the least height there; over water too
   shallow for that (the floor comes higher than the top) it stays in the air. CROSS: how fast it goes through the
   surface at most (units a second), so that the waterline climbs the picture as slowly as on a dive of its loop,
   and from how far off the surface it slows to that and is back at its own pace */
export const WET_TOP = 1.3,
  CROSS = {rate: 0.3, from: 0.8, to: 5};
export function seaFloor(W, x, z, plants = bigPlants) {
  let height = lowest(W, x, z, FOOT(true), 2.5, false);
  for (const plant of plants) {
    if (!plant.reef) continue;
    const distance = Math.hypot(plant.x - x, plant.z - z);
    if (distance < plant.r + 1.8)
      height = Math.max(height, lerp(height, plant.top + 0.8, smooth(plant.r + 1.8, plant.r + 0.3, distance)));
  }
  return height;
}
function low(x, z, wanted) {
  const under = W.under;
  if (!under && W.reef && eye.goal && eye.goal.wet) {
    const floor = seaFloor(W, x, z, nearBy);
    if (floor <= SEA - WET_TOP) return clamp(wanted, floor, SEA - WET_TOP);
  }
  let height = lowest(W, x, z);
  if (under)
    for (const plant of nearBy) {
      const distance = Math.hypot(plant.x - x, plant.z - z);
      if (distance < plant.r + 1.1)
        height = Math.max(height, lerp(height, plant.top + 0.8, smooth(plant.r + 1.1, plant.r + 0.3, distance)));
    }
  return under ? Math.min(Math.max(wanted, height), W.surf - 2) : Math.max(wanted, height);
}
/* by hand: the least height there. A hand may take it under the sea of a reef with land on it (W.reef), as the loop
   does there (dives in world.js): the bed and its corals are its floor then, not the water */
function least(x, z) {
  const under = W.under,
    clearance = under ? NEAR.sea : NEAR.land;
  let height = lowest(W, x, z, clearance, 0.8, !under && !W.reef);
  if (!under && !W.reef) return height;
  for (const plant of nearBy) {
    const distance = Math.hypot(plant.x - x, plant.z - z);
    if ((under || plant.reef) && distance < plant.r + 1.8)
      height = Math.max(height, lerp(height, plant.top + clearance, smooth(plant.r + 1.8, plant.r + 0.3, distance)));
  }
  return under ? Math.min(height, W.surf - 0.9) : height;
}
function over(x, z, swell, seconds = 0) {
  const goal = eye.goal;
  if (!goal || goal.y === undefined) return high(x, z, swell);
  const blend = smooth(
    goal.r0 || 3, goal.r1 || 16,
    Math.hypot(x - goal.x - (goal.vx || 0) * seconds, z - goal.z - (goal.vz || 0) * seconds)
  );
  return blend >= 1
    ? high(x, z, swell)
    : blend <= 0
      ? low(x, z, goal.y)
      : lerp(low(x, z, goal.y), high(x, z, swell), blend);
}
/* where it would go from a place and a speed with the carrot at (carrotX, carrotZ) and that pushed on at (ux, uz) for
   hold seconds: count places, step seconds apart */
function ahead(x, z, vx, vz, cx, cz, ux, uz, hold, count, step, out) {
  const springX = {d: x, v: vx, c: cx},
    springZ = {d: z, v: vz, c: cz};
  for (let i = 0; i < count; i++) {
    const pushed = clamp(hold - i * step, 0, step);
    springX.c += ux * pushed;
    springZ.c += uz * pushed;
    follow(springX, positionRate, step);
    follow(springZ, positionRate, step);
    out[i * 2] = springX.d;
    out[i * 2 + 1] = springZ.d;
  }
  return out;
}
const aheadForClimb = new Float64Array(24),
  aheadForDetour = new Float64Array(64);

/* BETWEEN THE KELPS. They reach the surface, so the eye has to go round them. Every fifth of a second it tries some
   ways a little to the side of what is wanted, and slower: one will do only if the eye, stopped right after, comes to
   rest without touching a kelp (so it can always at least stop), and the better the less it bends away and the further
   it could go on. Where a clump holds it up for longer than a moment it gives way to them less and less (steered by
   hand it keeps out of the stem alone, and so of the trunks on land), until it slips through between the blades,
   slowly, as the loop does now and then; never through a stem */
const SIDES = [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6, 2.1, -2.1, 2.7, -2.7],
  SLOWER = [1, 0.6, 0.3, 0.15],
  freshDetour = () => ({a: 0, s: 1, next: 0, held: 0});
function between(dt, x, y, z, vx, vz, cx, cz, ux, uz, far) {
  const pushSpeed = Math.hypot(ux, uz),
    hand = eye.hand,
    posts = hand && !W.under ? trunks : kelpPosts;
  if (!posts.length || pushSpeed < 0.01) return [ux, uz];
  if ((detour.next -= dt) <= 0) {
    detour.next = 0.2;
    const blockers = [],
      stuck = (detour.held =
        far && vx * ux + vz * uz < 0.2 * pushSpeed * pushSpeed ? detour.held + 0.2 : Math.max(0, detour.held - 0.1));
    for (const post of posts) {
      if (y - 1.2 > post.y + post.h) continue;
      const distance = Math.hypot(post.x - x, post.z - z);
      if (distance > 26) continue;
      const radius = hand
        ? post.r0 + 0.5
        : Math.max((y + 1.5 < post.lo ? post.r0 : post.r1) + 1 - 0.4 * Math.max(0, stuck - 1.5), post.r0);
      blockers.push([post.x, post.z, Math.min(radius, distance - 0.02) ** 2]);
    }
    let best = 1e9,
      bestAngle = 0,
      bestSlow = 0;
    const firstHit = (count, path) => {
      for (let i = 0; i < count; i++)
        for (const blocker of blockers)
          if ((path[i * 2] - blocker[0]) ** 2 + (path[i * 2 + 1] - blocker[1]) ** 2 < blocker[2]) return i;
      return count;
    };
    if (!blockers.length) {
      bestAngle = 0;
      bestSlow = 1;
    } else
      for (const angle of SIDES)
        for (const slow of SLOWER) {
          const cosine = Math.cos(angle) * slow,
            sine = Math.sin(angle) * slow,
            tryX = ux * cosine - uz * sine,
            tryZ = uz * cosine + ux * sine;
          let cost = Math.abs(angle) * 0.8 + (1 - slow) * 0.9 + Math.abs(angle - detour.a) * 0.15;
          if (cost >= best) continue;
          if (firstHit(16, ahead(x, z, vx, vz, cx, cz, tryX, tryZ, 0.3, 16, 0.3, aheadForDetour)) < 16) continue;
          cost += 1.3 * (1 - firstHit(12, ahead(x, z, vx, vz, cx, cz, tryX, tryZ, 9, 12, 0.3, aheadForDetour)) / 12);
          if (cost < best) {
            best = cost;
            bestAngle = angle;
            bestSlow = slow;
          }
        }
    detour.a = bestAngle;
    detour.s = bestSlow;
  }
  const forward = Math.cos(detour.a) * detour.s,
    sideways = Math.sin(detour.a) * detour.s;
  return [ux * forward - uz * sideways, uz * forward + ux * sideways];
}

/* THE RIM. The eye used to stop dead there, with the key still down (the owner, 2026-12-23: stuck at the map's edge).
   Now what it loses of its way out it gets along the rim, to the side it leans to already, so that it goes on. Its head
   turns with the rim, some three degrees a second: looking always the same way it would glide to where that way points
   straight out, and hang there. outwardAt: how near the rim a place is (0 to 1), and the way out from there. A way back
   in is never touched */
const outward = [0, 0, 0];
function outwardAt(x, z) {
  const fromMidX = x - W.mid[0],
    fromMidZ = z - W.mid[1],
    fromMid = Math.hypot(fromMidX, fromMidZ) || 1;
  outward[0] = smooth(maxReach - RIM, maxReach, fromMid);
  outward[1] = fromMidX / fromMid;
  outward[2] = fromMidZ / fromMid;
  return outward;
}
function alongRim(dt, x, z, ux, uz) {
  const [near, outX, outZ] = outwardAt(x, z),
    speed = Math.hypot(ux, uz),
    out = ux * outX + uz * outZ,
    along = uz * outX - ux * outZ;
  if (!near || out <= 0) {
    eye.side = 0;
    return [ux, uz];
  }
  /* it changes sides only for a clear lean to the other, and softly: straight out it would waver */
  const lean = along / speed,
    from = Math.sign(eye.side) || Math.sign(lean) || 1,
    to = Math.abs(lean) > 0.2 ? Math.sign(lean) : from;
  eye.rim = (near * out) / speed;
  eye.side = eye.side ? clamp(eye.side + to * dt * 1.6, -1, 1) : from;
  const outNow = out * (1 - near),
    alongNow = lerp(along, eye.side * Math.sqrt(Math.max(0, speed * speed - outNow * outNow)), near);
  eye.gy.c += ((near * smooth(0, 0.3, out / speed) * alongNow) / Math.hypot(x - W.mid[0], z - W.mid[1])) * dt;
  return [outX * outNow - outZ * alongNow, outZ * outNow + outX * alongNow];
}
/* is there room to go fast (0 to 1): not near the ground, nor close to animals, nor through a long lens, nor out over
   the rim */
function roomy(clearance, ux, uz) {
  const under = W.under,
    [near, outX, outZ] = outwardAt(eye.px.c, eye.pz.c),
    out = Math.max(0, ux * outX + uz * outZ) / (Math.hypot(ux, uz) || 1);
  return (
    smooth(under ? 1.5 : 3, under ? 7 : 16, clearance) * smooth(10, 35, eye.company) * smooth(2.5, 1.2, eye.zoom) *
    (1 - near * out)
  );
}

/* off the loop: from what moved it there */
function leave() {
  const state = eye,
    base = state.base;
  if (base) {
    const springs = [state.px, state.pz, state.gy, state.gp];
    for (let i = 0; i < 4; i++) shift(springs[i], 1, base.r[i], base.v[i], base.a[i], i < 2 ? positionRate : gazeRate);
  }
  state.free = state.over = true;
  detour.a = 0;
  detour.next = 0;
}
/* and to it again: of all its places the one that is near, lies the way the loop goes, and asks for little turning of
   the head. The loop goes on from there while the eye comes nearer, so it slides into it as a car does into a road. The
   head turns to where the loop will have it, not to a place it passes */
function loopBearing(t) {
  const [x, z, , lookX, lookZ, lookHeight] = spot(t);
  return [
    x, z, Math.atan2(lookX - x, -(lookZ - z)), Math.atan2(lookHeight - eye.y, Math.hypot(lookX - x, lookZ - z)),
    lookHeight, lookX - x, lookZ - z
  ];
}
const slowed = t => 1 - DIP.slow * dipAt(W, (eye.dir * t * TAU) / eye.period);
function easeAt(loopX, loopZ) {
  if (!W.creek || eye.free) return 99;
  const far = Math.max(1, Math.hypot(eye.look[0] - loopX, eye.look[1] - loopZ)),
    drop = eye.lookY - eye.y;
  return (EASE * (far * far + drop * drop)) / far;
}
const loopMotion = t => {
  const step = 0.5,
    slow = slowed(t),
    earlier = loopBearing(t - step),
    middle = loopBearing(t),
    later = loopBearing(t + step),
    unwrapped = (sample, i) => (i === 2 ? middle[2] + wrapAngle(sample[2] - middle[2]) : sample[i]),
    speeds = [],
    accelerations = [];
  for (let i = 0; i < 5; i++) {
    speeds.push(((unwrapped(later, i) - unwrapped(earlier, i)) / 2 / step) * slow);
    accelerations.push(((unwrapped(later, i) - 2 * middle[i] + unwrapped(earlier, i)) / step / step) * slow * slow);
  }
  return {r: middle, v: speeds, a: accelerations, v2: true};
};
function join() {
  const state = eye,
    candidates = 156;
  let best = 1e9,
    bestTime = state.t;
  for (let i = 0; i < candidates; i++) {
    const t = (i / candidates) * state.period,
      loopAngle = (state.dir * t * TAU) / state.period,
      [x, z] = trackAt(W, loopAngle),
      [nextX, nextZ] = track(t + 1),
      dx = x - state.px.c,
      dz = z - state.pz.c,
      distance = Math.hypot(dx, dz),
      [lookX, lookZ] = gazeAt(W, loopAngle);
    const cost =
      distance / (W.under ? BACKSEA : BACK) +
      6 *
        smooth(2, 30, distance) *
        (1 - (dx * (nextX - x) + dz * (nextZ - z)) / (distance * Math.hypot(nextX - x, nextZ - z) || 1)) +
      (0.35 * Math.abs(wrapAngle(Math.atan2(lookX - x, -(lookZ - z)) - state.gy.c))) / HOME;
    if (cost < best) {
      best = cost;
      bestTime = t;
    }
  }
  state.t = bestTime;
  const base = (state.base = loopMotion(bestTime)),
    far = Math.hypot(base.r[5], base.r[6]);
  /* the height it looks at follows the loop's as a spring, some way behind (ride): it starts as it would be by now */
  state.vl = base.v[4];
  state.lookY = base.r[4] - 4 * state.vl;
  base.r[3] = Math.atan2(state.lookY - state.y, far);
  base.v[3] = ((state.vl - state.vy) / far) * Math.cos(base.r[3]) ** 2;
  base.a[3] = 0;
  const springs = [state.px, state.pz, state.gy, state.gp];
  for (let i = 0; i < 4; i++) shift(springs[i], -1, base.r[i], base.v[i], base.a[i], i < 2 ? positionRate : gazeRate);
  const turns = Math.round(state.gy.c / TAU) * TAU;
  state.gy.c -= turns;
  state.gy.d -= turns;
  state.free = state.hand = false;
  state.roll = state.rolled = 0;
  state.go = {d: 1, v: 0, c: 1};
  detour.a = 0;
}
/* a hand takes it over, wherever it is and whatever it was doing: it stays there, with its height and its lens */
export function take() {
  const state = eye;
  state.hand = true;
  state.calm = false;
  state.goal = state.gaze = null;
  state.idle = 0;
}

/* ONE STEP. First where it is (ride), then main.js may have it look closer at something, then how its head is turned
   (head). pace: how much of its way along the loop it goes (less as it looks closer). It gives true at the moment the
   eye leaves the loop */
export function ride(dt, pace = 1) {
  const state = eye,
    under = W.under;
  let [keyRight, keyAhead, keyUp] = state.push,
    justLeft = false;
  /* the wheel past the widest lens: it is drawn back and up as by the keys, and softly comes to a stop */
  if (state.roll) {
    const rollPull = clamp(state.roll * 2, -1, 1);
    state.roll -= rollPull * dt;
    if (Math.abs(state.roll) < 0.01) state.roll = 0;
    keyAhead -= rollPull * 0.6;
    keyUp += rollPull * 0.8;
  }
  const pushed = keyRight || keyAhead || keyUp;
  state.rim = 0;
  state.run = state.push.some(Boolean) ? Math.min(state.run + dt, 9) : Math.max(0, state.run - dt * 6);
  if (state.held || state.keys || state.goal) state.idle = 0;
  else state.idle += dt;
  if (pushed || (state.calm && state.goal && (state.turn || state.tilt))) take();
  else if (state.goal) state.hand = false;
  if ((state.hand || (state.goal && !state.pause)) && !state.free) {
    leave();
    justLeft = true;
  } else if (
    state.free &&
    !pushed &&
    !state.goal &&
    !state.pause &&
    state.idle > (state.hand ? HOLD : WAIT) &&
    state.zoom < 1.45
  )
    join();
  {
    const quick = (state.hand || state.keys) && state.idle < QUICK,
      blend = Math.min(1, dt / 0.4);
    if (quick && positionRate < RATE_POSITION_HAND) {
      for (const spring of [state.px, state.pz]) regear(spring, positionRate, RATE_POSITION_HAND);
      positionRate = RATE_POSITION_HAND;
    }
    if (quick && gazeRate < RATE_GAZE_HAND) {
      for (const spring of [state.gy, state.gp]) regear(spring, gazeRate, RATE_GAZE_HAND);
      gazeRate = RATE_GAZE_HAND;
    }
    if (quick && state.hand && state.wy < RATE_POSITION_HAND) {
      heightSpring.d = state.y;
      heightSpring.v = state.vy;
      heightSpring.c = state.yc;
      regear(heightSpring, state.wy, RATE_POSITION_HAND);
      state.yc = heightSpring.c;
      state.wy = RATE_POSITION_HAND;
    }
    if (!quick) {
      positionRate += (RATE_POSITION - positionRate) * blend;
      gazeRate += (RATE_GAZE - gazeRate) * blend;
    }
  }
  pace *= slowed(state.t); /* low over the land it goes slower (reckoned once it is known where on the loop it is) */
  let loopX = 0,
    loopZ = 0,
    loopHeight = 0,
    lookNow = null;
  if (!state.free) {
    /* Space: the loop comes to a stop as softly as all else */
    state.go.c = state.pause ? 0 : 1;
    follow(state.go, 1 / 0.7, dt);
    state.t += dt * pace * state.go.d;
    const [x, z, wantedHeight, lookX, lookZ, lookHeight] = spot(state.t);
    loopX = x;
    loopZ = z;
    loopHeight = wantedHeight;
    const step = Math.min(dt, 0.1),
      lookRate = 0.5;
    state.vl += (lookRate * lookRate * (lookHeight - state.lookY) - 2 * lookRate * state.vl) * step;
    state.lookY += state.vl * step;
    state.look = [lookX, lookZ];
  }
  const carrotDistance = Math.hypot(state.px.c, state.pz.c),
    away = state.free || carrotDistance > 1e-6 || Math.hypot(state.px.d, state.pz.d) > 1e-6;
  if (away) {
    let ux = 0,
      uz = 0,
      uy = 0,
      faster = 0,
      loopCarrotX = 0,
      loopCarrotZ = 0,
      vx = 0,
      vz = 0;
    if (state.free) {
      /* pushed: ahead is where the head looks. Through a long lens it goes as much slower as that enlarges */
      let topSpeed = (state.calm ? (under ? CALM.sea : CALM.go) : under ? FASTSEA : FAST) / state.zoom;
      if (pushed) {
        /* it flies where it looks, up and down too; slower near the ground, and through a long lens, but not by all
           that the lens enlarges: what one looks at through it is far off */
        const clearance = state.y - least(loopX + state.px.d, loopZ + state.pz.d),
          ownPace = under ? FASTSEA : FAST;
        topSpeed =
          ownPace *
          Math.min(lerp(LOWPACE, 1, smooth(0, under ? 4 : 8, clearance)), Math.pow(state.zoom, -0.4)) *
          (state.run ? lerp(NUDGE, 1, smooth(0, 0.4, state.run)) : 1);
        const strength = Math.hypot(keyRight, keyAhead, keyUp),
          sinYaw = Math.sin(state.gy.d),
          cosYaw = Math.cos(state.gy.d),
          cosPitch = Math.cos(state.gp.d);
        topSpeed /= Math.max(1, strength);
        ux = (sinYaw * cosPitch * keyAhead + cosYaw * keyRight) * topSpeed;
        uz = (-cosYaw * cosPitch * keyAhead + sinYaw * keyRight) * topSpeed;
        uy = Math.sin(state.gp.d) * keyAhead * topSpeed;
        /* straight up and down it keeps its pace: that is for setting a picture right */
        if (keyAhead || keyRight)
          faster =
            ((under ? SWIFTSEA : SWIFT) / ownPace - 1) * smooth(1.5, 4.5, state.run) * roomy(clearance, ux, uz);
      } else if (state.goal && !state.pause) {
        const goal = state.goal,
          dx = goal.x + ((goal.vx || 0) * 2) / positionRate - state.px.c,
          dz = goal.z + ((goal.vz || 0) * 2) / positionRate - state.pz.c,
          distance = Math.hypot(dx, dz) || 1e-9;
        /* a place that moves (vx, vz), as beside a school: the carrot goes as far ahead of it as the eye lags, and the
           eye goes along with it, at its pace also with the lens drawn in (run) */
        if (goal.run) topSpeed = (state.calm ? (under ? CALM.sea : CALM.go) : under ? RUNSEA : FAST) / state.near;
        const carrotSpeed = softLimit(distance * 0.8, topSpeed);
        ux = (dx / distance) * carrotSpeed + (goal.vx || 0);
        uz = (dz / distance) * carrotSpeed + (goal.vz || 0);
        {
          const length = Math.hypot(ux, uz);
          if (length > topSpeed) {
            ux *= topSpeed / length;
            uz *= topSpeed / length;
          }
        }
        /* there, or as near as it can come */
        state.still = Math.hypot(state.px.v, state.pz.v) < (distance < 6 ? 0.5 : 0.15) ? state.still + dt : 0;
        if (goal.keep)
          goal.there =
            (distance < 0.4 && Math.hypot(state.px.d - goal.x, state.pz.d - goal.z) < 1.2) || state.still > 4;
        else if ((distance < 0.4 && state.still > 0) || state.still > 4) {
          state.goal = null;
          state.still = 0;
        }
      }
      [ux, uy, uz].forEach((speed, i) => {
        state.more[i] += (speed * faster * (pushed ? 1 : 0) - state.more[i]) * Math.min(1, dt / MORE);
      });
      ux += state.more[0];
      uy += state.more[1] + (pushed ? keyUp * 0.7 * topSpeed : 0);
      uz += state.more[2];
    } else {
      const [aheadX, aheadZ] = track(state.t + 0.2),
        [behindX, behindZ] = track(state.t - 0.2),
        timeScale = (pace * state.go.d) / 0.4;
      vx = (aheadX - behindX) * timeScale;
      vz = (aheadZ - behindZ) * timeScale;
      loopCarrotX = loopX + (2 * vx) / positionRate;
      loopCarrotZ = loopZ + (2 * vz) / positionRate;
      const backSpeed =
        carrotDistance > 1e-9
          ? (softLimit(carrotDistance * 0.5, state.calm ? (under ? CALM.backSea : CALM.back) : under ? BACKSEA : BACK) /
              carrotDistance) *
            state.go.d
          : 0;
      ux = vx - state.px.c * backSpeed;
      uz = vz - state.pz.c * backSpeed;
    }
    if (state.over) {
      const x = loopX + state.px.d,
        z = loopZ + state.pz.d,
        actualVx = vx + state.px.v,
        actualVz = vz + state.pz.v,
        carrotX = loopCarrotX + state.px.c,
        carrotZ = loopCarrotZ + state.pz.c;
      /* the edge of what it may visit: a hand is led along it, and past it nothing goes */
      if (state.free) {
        if (pushed) [ux, uz] = alongRim(dt, state.px.c, state.pz.c, ux, uz);
        else state.side = 0;
        const fromMidX = state.px.c - W.mid[0],
          fromMidZ = state.pz.c - W.mid[1],
          fromMid = Math.hypot(fromMidX, fromMidZ) || 1,
          out = (ux * fromMidX + uz * fromMidZ) / fromMid,
          allowed = maxReach - fromMid;
        if (out > allowed) {
          ux += (fromMidX / fromMid) * (allowed - out);
          uz += (fromMidZ / fromMid) * (allowed - out);
        }
      }
      if (state.free || carrotDistance > 3 || Math.hypot(state.px.d, state.pz.d) > 3)
        [ux, uz] = between(
          dt, x, state.y, z, actualVx, actualVz, carrotX, carrotZ, ux, uz,
          state.free ? !state.goal || Math.hypot(state.goal.x - x, state.goal.z - z) > 8 : carrotDistance > 8
        );
      if ((scanTimer -= dt) <= 0) {
        scanTimer = 0.3;
        nearBy = bigPlants.filter(plant => Math.abs(plant.x - x) < 85 && Math.abs(plant.z - z) < 85);
      }
      if (state.hand) {
        /* by hand: it goes up and down as it is told, and the ground ahead lifts it only where it must; where it would
           have to climb faster than it can, it goes on the more slowly */
        const path = ahead(x, z, actualVx, actualVz, carrotX, carrotZ, ux, uz, 99, 10, 0.6, aheadForClimb),
          leastHere = least(x, z),
          ceiling = under ? W.surf - 0.9 : high(x, z, [1, 1]) + SKY,
          climbRate = under ? CLIMB * 0.6 : CLIMB,
          /* how long before a rise it has to begin, and how long it takes to get going: by the spring of its height */
          early = 2 / state.wy + 0.3,
          delay = Math.max(0.5, 1.28 / state.wy);
        let need = leastHere,
          slowFactor = 1;
        for (let i = 0; i < 10; i++) {
          const seconds = (i + 1) * 0.6,
            floor = least(path[i * 2], path[i * 2 + 1]),
            rise = floor - state.y;
          need = Math.max(need, floor - climbRate * 0.6 * Math.max(0, seconds - early));
          if (rise > 0)
            slowFactor = Math.min(slowFactor, seconds / (delay * Math.min(1, rise / 0.6) + rise / climbRate));
        }
        const toNeed = (need - state.yc) * 4,
          toTop = (ceiling - state.yc) * 1.5;
        uy = Math.max(
          Math.min(uy, toTop < 0 ? softLimit(toTop, climbRate) : toTop),
          toNeed > 0 ? softLimit(toNeed, climbRate) : toNeed
        );
        state.f = slowFactor;
        state.yc += uy * dt;
        ux *= slowFactor;
        uz *= slowFactor;
      } else {
        /* the ground ahead: it begins to rise in time, and where that is not enough it goes on the more slowly; it
           comes down only behind a hill */
        const swell = swellAt(W, (state.dir * state.t * TAU) / state.period),
          ownRate = Math.min(
            state.calm ? Math.min(under ? CALM.riseSea : CALM.rise, easeAt(loopX, loopZ)) : 99,
            state.goal
              ? under
                ? 2.2
                : Math.min(4.2, Math.sqrt(Math.max(4, 58 - state.px.v ** 2 - state.pz.v ** 2)))
              : under
                ? RISESEA
                : RISE
          ),
          path = ahead(x, z, actualVx, actualVz, carrotX, carrotZ, ux, uz, 99, 10, 0.6, aheadForClimb);
        /* through the surface of a reef's sea, down to a swimmer or up again from it, it goes slowly (CROSS) */
        const riseRate =
          !under && W.reef && ((state.goal && state.goal.wet) || state.yc < SEA + 1.5)
            ? Math.min(ownRate, lerp(CROSS.rate, ownRate, smooth(CROSS.from, CROSS.to, Math.abs(state.yc - SEA))))
            : ownRate;
        let target = over(x, z, swell),
          slowFactor = 1;
        for (let i = 0; i < 10; i++) {
          const seconds = (i + 1) * 0.6,
            wanted = over(path[i * 2], path[i * 2 + 1], swell, seconds);
          target = Math.max(target, wanted - riseRate * 0.5 * Math.max(0, seconds - 2.6));
          if (wanted - 1.5 > state.y)
            slowFactor = Math.min(slowFactor, seconds / (1.6 + (wanted - 1.5 - state.y) / riseRate));
        }
        state.f = slowFactor;
        state.yc += softLimit((target - state.yc) * 1.2, riseRate) * dt;
        ux = vx + (ux - vx) * slowFactor;
        uz = vz + (uz - vz) * slowFactor;
      }
    }
    state.px.c += (ux - vx) * dt;
    state.pz.c += (uz - vz) * dt;
    follow(state.px, positionRate, dt);
    follow(state.pz, positionRate, dt);
    /* back on the loop: from here its height is the loop's own again */
    if (
      !state.free &&
      state.over &&
      Math.hypot(state.px.c, state.pz.c) < 0.5 &&
      Math.hypot(state.px.d, state.pz.d) < 2
    ) {
      state.over = false;
      state.hr = state.yc - loopHeight;
    }
  } else ((state.px = newSpring()), (state.pz = newSpring()));
  if (!state.over) {
    /* what it still is over the loop, or under it, goes softly, and along a creek no faster than EASE */
    if (Math.abs(state.hr) > 1e-4) state.hr -= softLimit(state.hr * 0.5, Math.min(1, easeAt(loopX, loopZ))) * dt;
    else state.hr = 0;
    state.yc = loopHeight + state.hr;
  }
  /* the height is a damped spring too, so that a step in the ground ahead becomes a slow swell; off the loop, where it
     goes faster, a somewhat quicker one, and by hand as quick as the rest */
  {
    if (!(state.hand && state.idle < QUICK))
      state.wy +=
        ((state.over ? 0.8 : 0.5) - state.wy) * (state.over || state.wy > 0.5001 ? Math.min(1, dt / 1.5) : 1);
    heightSpring.d = state.y;
    heightSpring.v = state.vy;
    heightSpring.c = state.yc;
    follow(heightSpring, state.wy, Math.min(dt, 0.1));
    state.y = heightSpring.d;
    state.vy = heightSpring.v;
    if (state.hand) {
      const floor = lowest(W, loopX + state.px.d, loopZ + state.pz.d, NEAR.least, 0.5, !W.under && !W.reef);
      if (state.y < floor) {
        state.y = floor;
        state.vy = Math.max(0, state.vy);
        state.hard = (state.hard || 0) + 1;
      }
    }
  } /* the last stop, over ground too rough for what it saw ahead (hard counts them, for measuring) */
  state.lx = loopX;
  state.lz = loopZ;
  state.x = loopX + state.px.d;
  state.z = loopZ + state.pz.d;
  if (state.free) {
    state.yb = state.gy.d;
    state.pb = state.gp.d;
  } else {
    const dx = state.look[0] - loopX,
      dz = state.look[1] - loopZ;
    state.yb = Math.atan2(dx, -dz);
    state.pb = Math.atan2(state.lookY - state.y, Math.hypot(dx, dz));
  }
  return justLeft;
}
/* the head: yawOffset and pitchOffset, how far it is turned to what it looks at more closely, and zoom, the lens, which
   makes the arrow keys as much slower. Off the loop it stays as it was left; on the loop it turns to where the loop
   looks, from WAIT less three seconds after the last hand on it, unless the eye is held (Space) */
export function head(dt, yawOffset, pitchOffset, zoom, near = 1) {
  const state = eye,
    onLoop = state.free ? 0 : 1;
  state.zoom = zoom;
  state.near = near;
  state.turned = state.turn || state.tilt ? state.turned + dt : 0;
  const turnStep = (lerp(NUDGE, 1, smooth(0, 0.4, state.turned)) / zoom) * dt;
  state.gy.c += state.turn * TURN * turnStep;
  state.gp.c += state.tilt * TILT * turnStep;
  if (state.aim && !onLoop && !state.held) {
    const [toRight, toUp] = state.aim,
      size = Math.hypot(toRight, toUp),
      steady = STEADY / zoom;
    state.aimed = Math.min(1, state.aimed + dt / 0.5);
    if (size > steady) {
      const amount = FOLLOW * (1 - steady / size) * state.aimed * dt;
      state.gy.c += toRight * amount;
      state.gp.c += toUp * amount;
    }
  } else state.aimed = 0;
  if (onLoop && !state.held && !state.turn && !state.tilt) {
    const loopTurn = state.base ? Math.hypot(state.base.v[2], state.base.v[3]) : 0,
      maxTurn = state.calm
        ? clamp(CALM.gaze * 1.1 - loopTurn, CALM.gaze * 0.25, CALM.gaze)
        : clamp((6.6 * TAU) / 360 - loopTurn, HOME * 0.4, HOME),
      amount = smooth(WAIT - 3, WAIT + 1, state.idle) * state.go.d * dt,
      offset = Math.hypot(state.gy.c, state.gp.c) * 0.3,
      fraction = offset > 1e-9 ? (softLimit(offset, maxTurn) / offset) * 0.3 * amount : 0.3 * amount;
    state.gy.c -= state.gy.c * fraction;
    state.gp.c -= state.gp.c * fraction;
  } /* with what the loop turns it itself no faster than some seven degrees */
  if (state.gaze && !onLoop) look(dt, zoom);
  else state.gk = state.gs = 0;
  const loopYaw = onLoop * (state.yb + yawOffset),
    loopPitch = onLoop * (state.pb + pitchOffset);
  if (state.tilt || !onLoop) state.gp.c = clamp(state.gp.c, -1.1 - loopPitch, 0.8 - loopPitch);
  follow(state.gy, gazeRate, dt);
  follow(state.gp, gazeRate, dt);
  state.yaw = loopYaw + state.gy.d;
  state.pitch = clamp(loopPitch + state.gp.d, -1.2, 0.9);
  /* how the loop moves it, for when it leaves */
  if (onLoop && dt > 0) {
    const place = [state.lx, state.lz, loopYaw, loopPitch],
      before = state.base,
      speeds = before
        ? place.map((value, i) => (i === 2 ? wrapAngle(value - before.r[i]) : value - before.r[i]) / dt)
        : [0, 0, 0, 0];
    state.base = {
      r: place, v: speeds,
      a: before && before.v2 ? speeds.map((value, i) => clamp((value - before.v[i]) / dt, -0.6, 0.6)) : [0, 0, 0, 0],
      v2: !!before
    };
  }
}
/* to what it is sent to (gaze: yaw and pitch, and how fast they change, ry and rp): ahead of it by as much as the
   spring of the head lags, never faster than GAZE, and slowly to begin with. Once it has begun to turn one way round to
   a thing behind it, it goes on that way */
function look(dt, zoom) {
  const state = eye,
    gaze = state.gaze;
  if (state.held || state.turn || state.tilt || gaze.off) {
    state.gk = 0;
    return;
  }
  state.gk = Math.min(1, state.gk + dt / 2.5);
  const lag = 2 / gazeRate,
    maxTurn = (state.calm ? Math.min(CALM.gaze, GAZE / zoom) : GAZE / zoom) * smooth(0, 1, state.gk),
    cosPitch = Math.cos(state.gp.d);
  let yawWant = wrapAngle(gaze.yaw + gaze.ry * lag - state.gy.c);
  if (Math.abs(yawWant) > 2.4 && state.gs && Math.sign(yawWant) !== state.gs) yawWant += state.gs * TAU;
  state.gs = Math.abs(yawWant) > 1 ? Math.sign(yawWant) : 0;
  yawWant = yawWant * 0.9 + gaze.ry;
  let pitchWant = (clamp(gaze.pitch, -1.1, 0.8) + gaze.rp * lag - state.gp.c) * 0.9 + gaze.rp;
  const size = Math.hypot(yawWant * cosPitch, pitchWant);
  if (size > maxTurn) {
    yawWant *= maxTurn / size;
    pitchWant *= maxTurn / size;
  }
  state.gy.c += yawWant * dt;
  state.gp.c += pitchWant * dt;
}
/* a hand on the picture turns it at once */
export function drag(yawChange, pitchChange) {
  const state = eye;
  if ((state.calm && state.goal) || state.near > 1.03)
    take(); /* while it looks closer by itself: from here on it is the hand's */
  state.gy.d += yawChange;
  state.gy.c += yawChange;
  const moved = clamp(state.gp.c + pitchChange, state.free ? -1.1 : -0.9, state.free ? 0.8 : 0.9) - state.gp.c;
  state.gp.c += moved;
  state.gp.d += moved;
}
/* is it back on its loop after it was away, near enough for it to leave again by itself: its height too, for main.js
   ends the calm by this, and while the eye still sinks to its loop a head that turns back at its own pace again adds
   to the tilt of that */
export const back = () =>
  !eye.free && !eye.over && Math.abs(eye.hr) < 0.5 && Math.hypot(eye.px.d, eye.pz.d) < 2 &&
  Math.hypot(eye.gy.d, eye.gp.d) < 0.06;
/* A WORLD THAT BEGINS OFF THE LOOP (first in world.js): the eye stands at (x, z) at height y, its head turned as given,
   calm, and stays (goal.park) until main.js lets it go: then it makes for its loop */
export function park(x, z, y, yaw, pitch) {
  const state = eye;
  leave();
  state.calm = true;
  nearBy = bigPlants.filter(plant => Math.abs(plant.x - x) < 85 && Math.abs(plant.z - z) < 85);
  state.px = {d: x, v: 0, c: x};
  state.pz = {d: z, v: 0, c: z};
  state.gy = {d: yaw, v: 0, c: yaw};
  state.gp = {d: pitch, v: 0, c: pitch};
  state.x = x;
  state.z = z;
  state.y = state.yc = y;
  state.vy = 0;
  state.yb = state.yaw = yaw;
  state.pb = state.pitch = pitch;
  state.goal = {x, z, y, r1: 16, keep: true, park: true, there: true, vx: 0, vz: 0};
  state.still = 0;
}
