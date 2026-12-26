// The eye sent to a plant or an animal: a name in one of the lists is clicked, and the eye goes there for a closer look
// and then back to its loop. Here is found which one of the
// kind it goes to, the place it looks from, and how far the lens draws in. eye.js carries it there (goal) and turns its
// head (gaze); main.js hangs the lens on the picture.
// Nothing here paints. The world is only read, never changed.
//
// THE SIZE everything keeps its true size: a small thing is come nearer to, and the lens draws in as far as ZMAX.
// A
// plan is good only if the thing will stand at LEAST of the
// picture's height at the least (60 px of 768); a kind for which no such plan is found has a name that cannot be
// clicked.
// STILL a plant, a herd, birds on the water, fish that hover, jellyfish: of the places round it the one that sees it
// best (stands), near its own height and not above it.
// ALONG       a school that travels, a ray, a turtle: the eye swims beside it, at its pace.
// WHALE a whale or dolphins: the eye waits over the water beside the one that comes up soonest, and the lens draws in
// for its breaths.
// AIR birds in the air go faster than the head may turn after them. But where they go is known beforehand (birdAt in
// fliers.js): the eye waits beside their way, where they come
//             toward it at a slant, so that for some seconds they move slowly across the picture and grow. A small
//             one that flies fast is waited for further off, through a longer lens (as far as AIRMAX).
// BY ITSELF now and then the eye looks closer with nobody asking (OWN, fancy): it picks a kind that is near, finds a
// place for it in the same way, and goes there, but only a little way from its loop,
// as calmly as the loop itself (CALM in eye.js), and only where every animal in the picture stands clear. Not to
// birds
// in the air or to whales.
// What is needed for it is reckoned a few milliseconds a frame (the generators).
import {groundAt, SEA, TAU, clamp, lerp, smooth, way, WAY_AT} from '../world/world.js';
import {cam, camera, SUNH, shadowLength, UNDER, SURF, startTime, shadeAt, hazeUnder} from '../paint/paint.js';
import {uniforms} from '../paint/brush.js';
import {eye, take, FAST, FASTSEA, WAIT, HOLD, lowest, CALM, seaFloor, WET_TOP} from './eye.js';
import {plots} from '../plants/flora.js';
import {groups, aloft, turnover} from '../animals/fauna.js';
import {birdAt, lands} from '../animals/fliers.js';
import {breaths, sails} from '../animals/whales.js';
import {tallNow} from '../animals/beasts.js';
import {waterline} from '../animals/swimmers.js';
import {crawlTall, isOut} from '../animals/crawlers.js';
import {fishSpeed} from '../animals/fishes.js';
import {shoalAhead} from '../animals/shoal.js';
import {GREAT} from '../world/school.js';
import {glideSpeed} from '../animals/gliders.js';
import {TAN25, shown, around, tall, through} from './sight.js';

/* how far the lens draws in at most, and how fast (of its length, a second); how high a thing stands on the
   picture at the least, as a share of it (60 px of 768, and a little); and how long the eye looks once the lens is in,
   in seconds. AIRMAX: how far it draws in for a small bird in the air, which cannot be come nearer to: it flies on,
   and from as near as ZMAX asks for it has passed in two or three seconds (airLens) */
export const ZMAX = 10,
  AIRMAX = 16,
  ZRATE = 0.2,
  LEAST = 0.084,
  LOOK = 14;
/* THE EYE'S OWN LOOK, with nobody asking. It leaves its loop for it, which shows more than a turn of the head does and
   is a larger change to the picture: all that says how far and how often is here, to be turned down. roam: how far from
   where it is the place may lie that it goes to, on land and under water (units; 0: it never leaves by itself). far:
   how many times further off than after a click it stands, on land, so that it comes less near and less low, and
   the lens does more (but no further than the lens can make up for: a plover is small). look: how many seconds it looks
   once the lens is in. every: how many seconds it waits, back on its loop, before the next (from, to). again: how many
   seconds until it looks at the same kind once more (a pair of geese on open water is always there to be seen: it would
   have them every time). zmax, zrate: how far the lens draws in at most, and how fast. seen: how much of the animal it
   goes to must show past the land, the plants and the grass (.95: all of it; while it looks a fifth less will do,
   since they walk); another of its herd of which less shows is kept out of the picture by a longer lens, or the place
   will not do. grass: how much of the line of sight to a fifth of its height must come through the grass (a
   click is content with its back over the grass; by itself the eye stands higher, or leaves it). turn: how far the
   head may have to turn to it from where it looks now (radians; at CALM.gaze a radian takes half a minute: a place that
   asks for less is taken first). rate: how fast what it looks at may cross its gaze (radians a second): under water it
   keeps so far from a fish that swims about. farSea: how many times further off it swims beside a school, a ray or a
   turtle. first: in a world that begins off its loop (first in world.js), how many seconds after the opening it first
   looks closer: the animals have come by then */
export const OWN = {
  roam: 60, roamSea: 30, far: 2, farSea: 2.2, look: 18, every: [25, 50], again: 180, zmax: 8, zrate: 0.15, seen: 0.95,
  turn: 1.2, rate: 0.02, grass: 0.6, first: 15
};
/* how much of the picture's height a thing of size, distance away, takes at lens; and the lens for a portion */
const share = (size, distance, lens) => (size * lens) / (distance * 2 * TAN25),
  lensFor = (size, distance, portion) =>
    clamp((portion * distance * 2 * TAN25) / size, 1, own || state.own ? OWN.zmax : ZMAX);
/* the longest lens for a bird of that span in the air, at that pace: the one through which it is large enough (the
   least that passes asks) from as far off as it flies in SPAN seconds and a little, and from nine metres more; never
   shorter than ZMAX nor longer than AIRMAX. A gull is large from far enough off through ZMAX. A parakeet is not: it
   comes on at 14 m/s, and from where ZMAX shows it large it has passed in two seconds. With ZMAX for all, 86 of the
   299 kinds in the air could never be shown for SPAN seconds, however they flew by; with a lens of 16, 13; of 24, one.
   AIRMAX is 16 all the same: looked at on 2026-12-25, a redwing through 15 is three birds one knows before cliffs,
   a parakeet through 21 a few thin strokes on leaves enlarged to blurs. Such a name stays without a place */
const AIR_SHARE = LEAST * 1.33 * 2 * TAN25,
  airLens = (size, speed) => clamp(((speed * (SPAN + 1.5) + 9) * AIR_SHARE) / size, ZMAX, AIRMAX);
const wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle)),
  timeSlice = () => {
    let last = performance.now();
    return () => performance.now() - last > 1.2 && ((last = performance.now()), true);
  };
let W = null,
  now = 0,
  maxReach = 165,
  lowPlants = null,
  registering = null,
  hunting = null,
  replan = null,
  looseness = 0,
  tellAll = () => {};
/* own: what is being sought is for the eye's own look; musing: the search for it; mayOwn: may it begin now (main.js
   says); lastOwn, seenAt: the kind it looked at last, and when each was looked at */
/* pastPlans: what was looked at when its name was clicked once more, so that the next of its kind is another
   (freshSought: that is being sought now) */
let pastPlans = [],
  freshSought = false;
/* wet: what is being sought, or looked at, swims or grows under the sea of a reef with land on it (W.reef), and the eye
   goes under to it: from the air it is a pale shape through the surface (the owner, 2026-12-21: "the camera should also
   go under"). Each search keeps its own (tend); a plan carries it (plan.wet), and so does the goal. under: is the
   eye to be under water there; floorAt: the least height it may have at a place */
let wet = false;
const under = () => UNDER || wet,
  floorAt = (x, z) => (wet ? seaFloor(W, x, z) : lowest(W, x, z));
let own = false,
  musing = null,
  mayOwn = () => true,
  lastOwn = null,
  seenAt = new Map(),
  originX = 0,
  originZ = 0; /* originX, originZ: where the eye left its loop: the places it may go to are counted from there */
/* the state of a visit. ph: '' none, 'go' on its way, 'look' there with the lens in, 'out' the lens opens, 'stay' held
   there. lens: ln of how far it is drawn in */
/* own: the eye went by itself, and until it is back on its loop it goes calmly. by: what the wheel adds to the lens of
   a visit (ln), w: that lens without it; mine: the lens of an eye steered by hand; quick: the wheel was just turned
   */
export const visit = {
  e: null, ph: '', p: null, t: 0, hold: 0, hand: 0, stay: false, zoom: 1, lens: {d: 0, v: 0, c: 0}, why: '', f: 0,
  seen: 1, up: 0, hid: 0, chk: 0, tries: 0, moved: 0, got: false, want: null, own: false, need: 0, hid2: 0, fast: 0,
  by: 0, w: 0, mine: null, quick: 0
};
const state = visit;

/* THE NAMES of the two lists: what stands in this world and nothing else. go: can the eye be sent to it (null: not
   yet known) */
export let names = {who: [], grows: []};
export function visitOf(world, tell) {
  W = world;
  lowPlants = null;
  hunting = replan = musing = null;
  state.own = false;
  lastOwn = null;
  seenAt = new Map();
  tellAll = tell;
  quit();
  state.zoom = 1;
  state.lens = {d: 0, v: 0, c: 0};
  state.mine = null;
  maxReach = Math.max(W.reach, W.ring * 1.36) - 1;
  const addName = (list, def, kind) => {
      const entry = list.find(other => other.name === def.name);
      if (entry) {
        if (!entry.defs.includes(def)) entry.defs.push(def);
      } else list.push({name: def.name, latin: def.latin, kind, defs: [def], go: null});
    },
    who = [],
    grows = [],
    usedDefs = new Set();
  for (const plant of W.plants) usedDefs.add(W.flora[plant.species].def);
  for (const flora of W.flora) if (usedDefs.has(flora.def)) addName(grows, flora.def, 'plant');
  for (const lowPlant of W.low) addName(grows, lowPlant.def, 'low');
  for (const floating of W.afloat || []) addName(grows, floating.def, 'low');
  for (const group of W.groups) addName(who, group.species.def, 'beast');
  names = {who, grows};
  met = new Map(who.map(entry => [entry.name, entry]));
  turned = turnover.turns;
  registering = register();
}
/* IN A DAY THAT PASSES some go and others come (fauna.js): the list of names has those that are there now. The ones that
   have been there before keep their entry; whether the eye can be sent to a new one is found out as for the others.
   True if the list has changed */
let met = new Map(),
  turned = 0;
export function meet() {
  if (turned === turnover.turns) return false;
  turned = turnover.turns;
  const who = [];
  for (const group of groups()) {
    if (group.of || group.show) continue;
    const def = group.g.species.def,
      entry = met.get(def.name) || {name: def.name, latin: def.latin, kind: 'beast', defs: [def], go: null};
    met.set(def.name, entry);
    if (!entry.defs.includes(def)) entry.defs.push(def);
    if (!who.includes(entry)) who.push(entry);
  }
  const before = names.who;
  if (who.length === before.length && who.every(entry => before.includes(entry))) return false;
  for (const entry of who) if (!before.includes(entry) && !entry.go) entry.go = null;
  names.who = who;
  registering ||= learn();
  return true;
}
function* learn() {
  for (const entry of [...names.who])
    if (entry.go === null) {
      looseness = 1;
      const plan = yield* planOf(entry);
      entry.go = !!plan;
      tellAll();
    }
}
/* in the time the first picture is painted: where the low plants stand, and then for each name whether the eye could be
   sent to it from where it is. A kind of low plant that has no place is taken from the list */
function* register() {
  const plotting = plots(maxReach + 6);
  let step;
  while (!(step = plotting.next()).done) yield;
  lowPlants = step.value;
  names.grows = names.grows.filter(entry => entry.kind !== 'low' || entry.defs.some(def => lowPlants.get(def).length));
  tellAll();
  /* and those that no plan was found for once more a little later, two times: an animal may have walked out of a
     thicket by then, and less of it will do (looseness: 0, 1, 2) */
  for (let pass = 0; pass < 3; pass++) {
    for (const entry of [...names.grows, ...names.who])
      if (!entry.go) {
        looseness = pass ? 1 : 0;
        const plan = yield* planOf(entry);
        entry.go = !!plan;
        tellAll();
      }
    const until = now + 25;
    while (now < until && pass < 2) yield;
  }
}

/* a name no place was found for is tried again now and then: a fast bird passes well at one moment and not at another */
const AGAIN = 40;
let triedAt = 0;
const linkless = () => names.who.filter(entry => entry.go === false);
function* again() {
  for (const entry of linkless()) {
    looseness = 1;
    if (yield* planOf(entry)) {
      entry.go = true;
      tellAll();
    }
  }
}

/* A CLICK on a name */
export function send(entry) {
  if (!entry || !entry.go) return;
  state.own = false;
  eye.calm = false;
  eye.roll = 0;
  musing = null; /* from here on it is the hand's */
  /* what it is already at: it stays a little longer, and from a look it goes on to another of that kind, where there is
     one (none is found: it stays) */
  if (state.e === entry && (state.ph === 'go' || state.ph === 'look')) {
    state.hold = Math.max(state.hold, LOOK);
    if (state.ph === 'look' && state.p && !hunting) {
      pastPlans.push(state.p);
      state.want = entry;
      replan = null;
      hunting = twice(entry);
    }
    return;
  }
  pastPlans = [];
  state.stay = eye.pause;
  eye.pause = false;
  state.want = entry;
  state.tries = state.moved = 0;
  state.got = false;
  replan = null;
  hunting = search(entry);
}
/* what is sought when a name is clicked: as for the list; if the animals have just gone behind something, a place from
   which less of one shows will do; and else again some seconds later */
function* twice(entry) {
  for (let attempt = 0; attempt < (own ? 1 : 3); attempt++) {
    looseness = attempt;
    const plan = yield* planOf(entry);
    if (plan) return plan;
  }
  return null;
}
function* search(entry) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const plan = yield* twice(entry);
    if (plan) return plan;
    const until = now + 3;
    while (now < until) yield;
  }
  return null;
}
/* someone steers, or a new world: it is over. The lens opens by itself */
export function quit(why = '') {
  if (state.ph && eye.goal && eye.goal.keep) eye.goal = null;
  eye.gaze = null;
  state.ph = '';
  state.e = state.p = null;
  state.by = state.w = 0;
  state.why = why;
  hunting = null;
  state.want = null;
  pastPlans = [];
}
/* THE WHEEL, or two fingers, draws the lens in (amount above 0, of its length) or opens it. While the eye is at something, or on its way
   there, it goes on with that; else it is taken over, and stays where it is. Past the widest lens it draws the eye back
   and up (eye.roll, four seconds of that a length of the lens), and turned the other way it first comes down as far as
   it went so */
export function wheel(amount) {
  /* (a small bird in the air is looked at through a longer lens than ZMAX: the wheel does not take that from it) */
  const maxLens = Math.log(Math.max(ZMAX, state.p ? state.p.Z : 0));
  state.quick = 1.5;
  if (state.ph === 'go' || state.ph === 'look') {
    state.by = clamp(state.w + state.by + amount, 0, maxLens) - state.w;
    if (state.ph === 'look') state.hold = Math.max(state.hold, 8);
  } else {
    take();
    let lens = (state.mine ?? state.lens.c) + amount;
    if (amount > 0 && eye.rolled > 0) {
      const backed = Math.min(amount * 4, eye.rolled);
      eye.rolled -= backed;
      eye.roll = Math.max(eye.roll - backed, -4);
      lens -= backed / 4;
    } else if (lens < 0) {
      const backed = -lens * 4;
      eye.rolled += backed;
      eye.roll = Math.min(eye.roll + backed, 4);
      lens = 0;
    }
    state.mine = clamp(lens, 0, maxLens);
  }
}
/* Space: an eye that stops on the way stops there; what is at its end is left to what is pressed next */
export function space() {
  if (state.ph === 'stay') {
    quit('space');
    eye.idle = WAIT - 1;
    return;
  }
  state.stay = false;
}

/* THE EYE'S OWN LOOK. Which kind: of those that live on the ground, on the water or in it and have a group near by, not
   the one it looked at last, rather one it has not looked at for long, and rather one near its gaze, which asks for
   little turning of the head; the first of them for which a place is found (planOf, with own: near by, and every animal
   in the picture clear). first: the group a world that begins off its loop begins at (main.js): that one before all
   others */
function* fancy(first) {
  const candidates = [],
    range = UNDER ? OWN.roamSea + 25 : OWN.roam + 90;
  originX = eye.x;
  originZ = eye.z;
  for (const entry of names.who) {
    if (entry.go === false) continue;
    let best = 1e9;
    for (const group of groups()) {
      const form = group.d.form;
      if (
        group.show ||
        group.going ||
        !group.list.length ||
        AIR_FORMS[form] ||
        WHALE_FORMS[form] ||
        !ofKind(entry, group)
      )
        continue;
      const animal = group.list[0],
        sea = SEA_FORMS[form],
        x = sea ? (animal.px !== undefined ? animal.px : group.g.cx) : animal.x,
        z = sea ? (animal.pz !== undefined ? animal.pz : group.g.cz) : animal.z,
        distance = Math.hypot(x - eye.x, z - eye.z),
        off = Math.abs(wrapAngle(Math.atan2(x - eye.x, -(z - eye.z)) - eye.yaw));
      if (group !== first && distance > range) continue;
      best = Math.min(best, distance * 0.012 + off * 0.2 - (group === first ? 99 : 0));
    }
    if (best < 1e9) {
      const lastSeen = seenAt.get(entry);
      if (lastSeen !== undefined && now - lastSeen < OWN.again && best > -50) continue;
      candidates.push([
        best +
          (lastSeen === undefined ? -0.6 : Math.max(0, 2.5 - (now - lastSeen) / 150)) +
          (entry === lastOwn ? 3 : 0),
        entry
      ]);
    }
  }
  candidates.sort((a, b) => a[0] - b[0]);
  for (const [, entry] of candidates.slice(0, 6)) {
    looseness = 0;
    const plan = yield* planOf(entry);
    if (plan) return {p: plan, e: entry};
    yield;
  }
  return null;
}
/* main.js asks for a look: ok says whether the eye may still leave when a place has been found. pondering: is one being
   sought */
export function ponder(first, ok) {
  if (!musing && !hunting && !state.ph && !state.want) {
    mayOwn = ok || (() => true);
    musing = fancy(first);
  }
}
export const pondering = () => !!musing;
/* its own look is broken off (the lens opens, and it goes back): asked for by main.js when it may not look closer by
   itself any more */
export function drop(why) {
  musing = null;
  if (state.own && state.ph && state.ph !== 'out' && state.ph !== 'stay') out(why);
}

/* WHERE TO STAND */
const inReach = (x, z) =>
    Math.hypot(x - W.mid[0], z - W.mid[1]) < maxReach &&
    (!own || Math.hypot(x - originX, z - originZ) < (under() ? OWN.roamSea : OWN.roam)),
  groundHeight = (x, z) => (UNDER ? groundAt(W, x, z) : Math.max(groundAt(W, x, z), SEA));
const pace = () => (own || state.own ? (under() ? CALM.sea : CALM.go) : under() ? FASTSEA : FAST);
/* how long the eye takes from where it is to (x, z) at height y, some seconds to gather and lose its speed
   counted in */
const tripTime = (x, z, y) =>
  Math.max(Math.hypot(x - eye.x, z - eye.z) / (pace() * 0.93) + 4.5, Math.abs(y - eye.y) / (under() ? 1.8 : 3.2) + 3);
/* is the place (x, z), at height y, free: no crown or stem about it, and none on the last span units of the
   way there, where it sinks to y */
function standFree(x, z, y, span) {
  const posts = around(x, z, span + 6),
    dx = eye.x - x,
    dz = eye.z - z,
    distance = Math.hypot(dx, dz) || 1,
    ux = dx / distance,
    uz = dz / distance,
    ceiling = Math.max(eye.y, y + 8),
    len = Math.min(distance, span);
  for (const post of posts) {
    const relX = post[0] - x,
      relZ = post[1] - z,
      along = clamp(relX * ux + relZ * uz, 0, len),
      lateral = Math.hypot(relX - ux * along, relZ - uz * along),
      rayY = lerp(y, ceiling, smooth(3, span, along)),
      margin = under() ? 1.1 : 1.6;
    if (lateral < post[4] + margin && post[2] + post[3] + (under() ? 0.4 : 1) > rayY && (along < 4 || !under()))
      return false;
  }
  return true;
}
/* over how many units it sinks or climbs to y, the sooner the further that is: none where every way there is barred */
const sinkSpan = (x, z, y) => {
  const drop = Math.abs(eye.y - y);
  for (const span of under() ? [clamp(drop * 3.2, 9, 80), 9, 5] : [clamp(drop * 1.8, 13, 70), 26, 13])
    if (standFree(x, z, y, span)) return span;
  return 0;
};
/* how much of the picture a crown or a shrub close before the eye would take, at the side of what it looks at */
function crowdedBy(place, target, posts) {
  let worst = 0;
  const dx = target.x - place.x,
    dz = target.z - place.z,
    distance = Math.hypot(dx, dz) || 1,
    near = under() ? 3 : 12;
  for (const post of posts) {
    if (post[7] === target.me) continue;
    const relX = post[0] - place.x,
      relZ = post[1] - place.z,
      ahead = (relX * dx + relZ * dz) / distance;
    if (ahead < 0 || ahead > near) continue;
    const lateral = Math.abs(relX * dz - relZ * dx) / distance - post[4],
      side = (ahead * TAN25 * 1.8) / place.Z;
    if (
      lateral < side &&
      post[2] + post[3] > place.y - (ahead * TAN25) / place.Z &&
      post[5] < place.y + (ahead * TAN25) / place.Z
    )
      worst = Math.max(worst, 0.9 * (1 - ahead / near) + 0.15);
  }
  return worst;
}
/* the places round a thing (target; shown in sight.js) of a size from which to look at it, best first reckoned
   roughly, then looked at one after the other until one sees it well. options: ds how far off, es how much higher than
   its middle the eye stands (of how far off), best the height it would have, f the share of the picture it
   should take, side its heading if it has a side to show, bias added to all */
function* standPlaces(target, size, options) {
  const least = options.least || LEAST,
    candidates = [],
    midHeight = target.y + target.h * 0.5,
    far = own && !under() ? OWN.far : 1,
    distances = [
      ...new Set(
        options.ds.map(distance =>
          Math.max(
            own
              ? Math.max(distance, Math.min(distance * far, (size * OWN.zmax * 0.9) / (options.f * 2 * TAN25)))
              : distance,
            (own && options.near) || 0
          )
        )
      )
    ].filter(distance => share(size, distance, lensFor(size, distance, options.f)) >= least);
  if (!distances.length) return null;
  const posts = around(target.x, target.z, Math.max(...distances) + 4),
    distanceNow = Math.hypot(eye.x - target.x, eye.z - target.z),
    tick = timeSlice();
  for (const distance of distances) {
    const lens = lensFor(size, distance, options.f);
    const steps = 16,
      startAngle = Math.atan2(eye.z - target.z, eye.x - target.x),
      midAngle = Math.atan2(W.mid[1] - target.z, W.mid[0] - target.x);
    for (let k = 0; k <= steps; k++) {
      const angle = k < steps ? startAngle + (k * TAU) / steps : midAngle,
        x = target.x + Math.cos(angle) * distance,
        z = target.z + Math.sin(angle) * distance;
      if (!inReach(x, z)) continue;
      const floor = floorAt(x, z),
        ceiling = wet ? SEA - WET_TOP : UNDER ? SURF - 2 : 1e9;
      if (wet && floor > SEA - WET_TOP) continue; /* too shallow to go under */
      let lastY = -1e9;
      /* by itself: how far the head has to turn to it from there, which takes time at its calm pace */
      const turn = own ? Math.abs(wrapAngle(Math.atan2(target.x - x, -(target.z - z)) - eye.yaw)) : 0;
      if (turn > OWN.turn) continue;
      for (const rise of options.es) {
        const y = clamp(Math.max(midHeight + rise * distance, floor + 0.1), -1e9, ceiling);
        if (Math.abs(y - lastY) < 0.2) continue;
        lastY = y;
        const elevation = (y - midHeight) / distance;
        if (elevation > options.top) continue;
        let weight =
          tripTime(x, z, y) * 0.055 +
          Math.abs(elevation - options.best) * 2.2 -
          0.35 * (Math.cos(angle) * SUNH[0] + Math.sin(angle) * SUNH[2]) +
          (options.bias || 0) +
          Math.abs(distance / distances[0] - 1) * (size < 0.6 ? 0.7 : 0.35) +
          (own ? Math.max(0, turn / CALM.gaze - tripTime(x, z, y)) * 0.055 + turn * 0.3 : 0);
        if (options.side !== undefined) weight -= 0.4 * Math.abs(Math.sin(angle - options.side));
        if (distanceNow > 8 && distance > 2)
          weight +=
            0.8 *
            smooth(0.2, -0.7, Math.cos(angle - startAngle)) *
            smooth(60, 10, distanceNow); /* not round to the far side of it */
        candidates.push({x, z, y, d: distance, Z: lens, w: weight});
      }
    }
    if (tick()) yield;
  }
  candidates.sort((a, b) => a.w - b.w);
  let best = null,
    tried = 0;
  for (const candidate of candidates) {
    if (best && (candidate.w > best.w || tried > 60)) break;
    const roughSeen = shown(target, candidate.x, candidate.y, candidate.z, posts, true);
    if (tick()) yield;
    if (roughSeen < (own ? 0.95 : [0.6, 0.4, 0.2][looseness])) continue;
    if (!(candidate.r1 = sinkSpan(candidate.x, candidate.z, candidate.y))) continue;
    tried++;
    candidate.seen = shown(target, candidate.x, candidate.y, candidate.z, posts);
    if (tick()) yield;
    if (
      candidate.seen < (own ? OWN.seen : [0.5, 0.33, 0.15][looseness]) ||
      (own && legsSeen(target, candidate.x, candidate.y, candidate.z) < OWN.grass)
    )
      continue;
    if (own && options.mates) {
      candidate.need = tightLens(options.mates, target, candidate.x, candidate.y, candidate.z, posts, OWN.seen - 0.1);
      if (tick()) yield;
      if (candidate.need > Math.min(OWN.zmax, (0.6 * candidate.d * 2 * TAN25) / size)) continue;
    } /* by itself: only where the others of the herd in the picture stand clear too */
    if (own && !under() && hiddenByCrowns(candidate, target)) continue;
    candidate.w += (1 - candidate.seen) * 3 + crowdedBy(candidate, target, posts);
    if (!best || candidate.w < best.w) best = candidate;
  }
  return best;
}
/* BY ITSELF the eye stands further off and higher than after a click, among the crowns: is there one close before
   the lens, on the first forty units of the line of sight or just beside or under it? Its strokes reach further
   than the post it is reckoned as (sight.js), and through a long lens one of them fills the picture */
function hiddenByCrowns(place, target) {
  const dx = target.x - place.x,
    dz = target.z - place.z,
    distance = Math.hypot(dx, dz) || 1,
    ux = dx / distance,
    uz = dz / distance,
    slope = (target.y + target.h * 0.5 - place.y) / distance;
  for (const post of around(place.x, place.z, 46)) {
    const relX = post[0] - place.x,
      relZ = post[1] - place.z,
      along = relX * ux + relZ * uz;
    if (along < -post[4] - 2 || along > Math.min(40, distance - 2)) continue;
    const margin = 2.5 + Math.max(along, 0) * 0.08,
      rayY = place.y + slope * Math.max(along, 0);
    if (
      Math.abs(relX * uz - relZ * ux) < post[4] * 1.3 + margin &&
      rayY < post[2] + post[3] + margin + 1 &&
      rayY > post[5] - margin
    )
      return true;
  }
  return false;
}
/* BY ITSELF the eye shows no animal that is half hidden. The others of a herd (mates, as things) stand round the one it
   looks at (target): the lens that keeps out of the picture, seen from (x, y, z), every one of them of which less than
   `least` shows; 0 if all show */
function tightLens(mates, t, x, y, z, posts, least) {
  let need = 0;
  const dx = t.x - x,
    dz = t.z - z,
    distance = Math.hypot(dx, dz) || 1,
    yawToTarget = Math.atan2(dx, -dz),
    pitchToTarget = Math.atan2(t.y + t.h * 0.5 - y, distance),
    aspect = clamp(camera.aspect, 0.6, 1.8);
  for (const mate of mates) {
    const relX = mate.x - x,
      relZ = mate.z - z,
      away = Math.hypot(relX, relZ);
    if (away < 1) continue;
    const yawOff = Math.abs(wrapAngle(Math.atan2(relX, -relZ) - yawToTarget)),
      pitchOff = Math.abs(Math.atan2(mate.y + mate.h * 0.5 - y, away) - pitchToTarget);
    if (
      yawOff > 0.75 ||
      pitchOff > 0.48 ||
      (away >= distance * 0.55 && shown(mate, x, y, z, posts) >= least && legsSeen(mate, x, y, z) >= OWN.grass - 0.1)
    )
      continue; /* (one that stands less than half as far off fills the picture: that one too) */
    need = Math.max(
      need,
      1.12 * Math.min((TAN25 * aspect) / Math.tan(Math.max(yawOff, 0.003)), TAN25 / Math.tan(Math.max(pitchOff, 0.003)))
    );
  }
  return need;
}

/* how much light a place gets (0 to 1): less in the shade of the land, or in the shadow that a tree throws (castShade
   in flora.js), which through a long lens lies like a cloth over what is small */
function lightAt(x, z) {
  let amount = shadeAt(x, z);
  if (!under())
    for (const post of around(x, z, 40)) {
      const relX = x - post[0],
        relZ = z - post[1],
        along = -(relX * SUNH[0] + relZ * SUNH[2]),
        across = Math.abs(relX * SUNH[2] - relZ * SUNH[0]);
      if (along > -1 && along < Math.min(post[3] * shadowLength, 40) && across < post[4] + 1.2)
        amount = Math.min(amount, 0.2);
    }
  return amount;
}
/* A PLAN for a kind, from where the eye is now: {mode, what it looks at, where it stands, Z: the lens}, or null
   where none will show it well */
const distanceSquared = (x, z) => (x - eye.x) ** 2 + (z - eye.z) ** 2,
  seeingRange = () => (UNDER ? 3.2 / uniforms.uHaze.value : wet ? 3.2 / hazeUnder() : 1e9);
function* planOf(entry) {
  if (entry.kind === 'beast') return yield* beasts(entry);
  /* a coral, and what lies between them: the eye goes under to it as to a fish */
  wet = !UNDER && !!W.reef && entry.kind === 'plant' && W.flora.some(kind => kind.reef && entry.defs.includes(kind.def));
  const plan = yield* plants(entry);
  if (plan) plan.wet = wet;
  wet = false;
  return plan;
}
function* plants(entry) {
  const tick = timeSlice(),
    sea = under(),
    /* what is low: of a meadow or a sea floor sown step by step (plots), or lying among the corals of a reef */
    lowly = entry.kind === 'low' || (wet && !!entry.defs[0].kind);
  let candidates = [];
  if (entry.kind === 'low') {
    while (!lowPlants) yield;
    for (const def of entry.defs)
      for (const spot of lowPlants.get(def) || [])
        candidates.push({d: def, x: spot.x, z: spot.z, h: spot.h, w: spot.w || lowWide(def, spot.h)});
  } else
    for (const plant of W.plants) {
      const def = W.flora[plant.species].def;
      if (!entry.defs.includes(def) || Math.hypot(plant.x - W.mid[0], plant.z - W.mid[1]) > maxReach + 40) continue;
      /* (a coral on a slope is set into it: what stands out of the ground) */
      const height = UNDER
        ? Math.min(tall(plant), SURF - plant.y)
        : wet
          ? tall(plant) - (groundAt(W, plant.x, plant.z) - plant.y)
          : tall(plant);
      if (height <= 0.03) continue;
      candidates.push({
        d: def, x: plant.x, z: plant.z, h: height, w: wet && def.kind ? lowWide(def, height) : height * (def.w || 0.3), p: plant
      });
    }
  if (pastPlans.length && !own)
    candidates = candidates.filter(
      spot => !pastPlans.some(plan => plan.t && plan.t.x === spot.x && plan.t.z === spot.z)
    );
  /* those near by first, a well-grown one before a small one, one in the light before one in the shade, and a small
     one where more of its kind stand */
  const tallest = candidates.reduce((most, spot) => Math.max(most, spot.h), 0);
  for (const spot of candidates)
    spot.k = Math.sqrt(distanceSquared(spot.x, spot.z)) * 0.02 + (1 - spot.h / tallest) * 1.5;
  candidates.sort((a, b) => a.k - b.k);
  /* what lies low among the corals of a reef: first what lies clear of them, not half under the skirt of a mound */
  if (wet && lowly) {
    for (const spot of candidates.slice(0, 160)) {
      if (tick()) yield;
      if (
        around(spot.x, spot.z, 3).some(
          post => post[7] !== spot.p && Math.hypot(post[0] - spot.x, post[1] - spot.z) < post[4] + spot.w * 0.5 + 0.1
        )
      )
        spot.k += 4;
    }
    candidates.sort((a, b) => a.k - b.k);
  }
  let best = null;
  if (tick()) yield;
  for (const spot of candidates.slice(0, 60)) spot.k += (1 - lightAt(spot.x, spot.z)) * 0.8;
  if (tick()) yield;
  if (lowly) {
    for (const spot of candidates.slice(0, 60)) {
      let neighbours = 0;
      for (const other of candidates)
        if (other !== spot && Math.abs(other.x - spot.x) < 7 && Math.abs(other.z - spot.z) < 7) neighbours++;
      spot.k -= Math.min(neighbours, 5) * 0.15;
    }
    if (tick()) yield;
  }
  {
    const head = candidates.splice(0, 60).sort((a, b) => a.k - b.k);
    candidates = [...head, ...candidates];
  }
  for (let i = 0; i < candidates.length && i < (best ? 8 : 40); i++) {
    const spot = candidates[i];
    if (tick()) yield;
    if (best && spot.k > best.w) break;
    const kelp = UNDER && spot.h > 6,
      size = Math.max(spot.h, spot.w),
      small = size < 3,
      /* (a lily lies on the water, not on the floor of its pond) */
      y = spot.d.where === 'water' ? groundHeight(spot.x, spot.z) : groundAt(W, spot.x, spot.z),
      target = kelp
        ? {x: spot.x, y: y + spot.h * 0.35, z: spot.z, h: spot.h * 0.3, w: 2, me: spot.p}
        : {
          x: spot.x, y, z: spot.z, h: spot.h, w: spot.w, me: spot.p,
          grass: wet ? false : entry.kind === 'low' ? spot.d.kind !== 'grass' && spot.d.kind !== 'reed' : spot.h < 2.5
        };
    const share = lerp(0.23, 0.55, smooth(0.25, 7, size)),
      distance = sea ? clamp(size * 3.4, 3.2, 14) : small ? clamp(size * 8, 5, 15) : size * 2.1,
      options = {
        ds: kelp
          ? [10, 14, 8]
          : small || sea
            ? [distance, distance * 1.5, distance * 0.75, distance * 2.2]
            : [distance, distance * 1.35, distance * 0.8, distance * 2],
        f: share,
        bias: spot.k
      };
    if (lowly) {
      options.es = sea ? [0.45, 0.3, 0.65] : [0.4, 0.28, 0.55, 0.75];
      options.top = 1;
      options.best = size > 1 ? 0.2 : 0.4;
    } else if (small) {
      options.es = [0.25, 0.12, 0.4, 0.6];
      options.top = 0.75;
      options.best = 0.22;
    } else {
      options.es = sea ? [0.1, 0.25, 0] : [-0.12, 0, 0.14, 0.3];
      options.top = sea ? 0.6 : 0.4;
      options.best = 0.03;
    }
    const stand = yield* standPlaces(target, size, options);
    if (stand && (!best || stand.w < best.w))
      best = {
        ...stand,
        mode: 'still',
        t: target,
        S: size,
        f: share,
        h: spot.h,
        aim: out => {
          out[0] = target.x;
          out[1] = target.y + target.h * 0.5;
          out[2] = target.z;
        },
        def: spot.d
      };
  }
  return best;
}
/* how broad one of the low growth is: a cushion, a crust or a colony lies on the ground, wider than it is high; a star
   reaches out with its arms */
function lowWide(def, height) {
  const genus = def.latin.split(' ')[0];
  if (under())
    return /Porolithon|Corynactis|Parazoanthus/.test(genus)
      ? 0.8
      : /Linckia|Ophidiaster|Pisaster|Patiria|Fungia|Tridacna/.test(genus)
        ? height * 2.4
        : /Calliarthron|Halimeda/.test(genus)
          ? 0.6
          : height;
  return def.kind === 'cushion' ? Math.max(height, 0.65) : height * 0.5;
}

const SEA_FORMS = {school: 1, glide: 1, jelly: 1},
  AIR_FORMS = {flock: 1, soar: 1},
  WHALE_FORMS = {whale: 1, dolphin: 1};
/* an animal as a thing to look at: its place, how high and how long it is */
const spotOf = (animal, def, out) => {
  const form = def.form;
  if (SEA_FORMS[form]) {
    out[0] = animal.px;
    out[1] = animal.py;
    out[2] = animal.pz;
  } else if (WHALE_FORMS[form]) {
    out[0] = animal.P[15];
    out[1] = SEA + def.size * 0.03;
    out[2] = animal.P[17];
  } else {
    const size = def.size * (animal.s || 1);
    out[0] = animal.x;
    out[1] =
      form === 'swim'
        ? waterline(animal) + size * 0.18
        : (animal.by !== undefined && form === 'wader' ? animal.by : animal.y) + size * (form === 'crawl' ? 0.17 : 0.55);
    out[2] = animal.z;
  }
  return out;
};
/* a bird that runs with the waves is looked at as a watcher does: at the middle of where it goes to and fro, some seconds
   behind it, so that the eye does not swing with every wave */
const amidst = (plan, out) => {
  const steady = plan.steady || (plan.steady = {spot: [...out], at: now}),
    follows = 1 - Math.exp(-Math.max(0, now - steady.at) / 5);
  steady.at = now;
  for (let i = 0; i < 3; i++) out[i] = steady.spot[i] = lerp(steady.spot[i], out[i], follows);
  return out;
};
/* by itself: is an animal on land seen down to a fifth of its height through the grass, and one on the water
   through the reeds (1: all of that line comes through) */
const legsSeen = (target, x, y, z) =>
  under() || !(target.grass || target.reed) ? 1 : through(target.x, target.z, target.y + target.h * 0.2, x, y, z);
const lookTarget = (animal, def) => {
  const size = (def.size || def.span) * (animal.s || 1),
    form = def.form;
  return form === 'swim'
    ? {x: animal.x, y: waterline(animal), z: animal.z, h: size * 0.35, w: size, reed: true}
    : SEA_FORMS[form]
      ? {x: animal.px, y: animal.py - size * 0.2, z: animal.pz, h: size * 0.4, w: size * 0.7}
      : {
        x: animal.x, y: animal.y, z: animal.z, h: size * (form === 'crawl' ? crawlTall(def) : tallNow(animal, def)),
        w: form === 'wader' ? size * 0.5 : size * (def.len || 1.2), grass: true
      };
}; /* (one that beasts.js moves: as high as it is in the posture it has now) */
/* is this a group of that name: also a flock that has come down and walks (group.of, fauna.js), for as long as it will
   stay */
const ofKind = (entry, group) =>
  !group.g.pass && /* geese that pass over, and a crowd that rises, are found, not shown (skeins.js, rising.js) */
  !group.g.crowd &&
  (group.of ? entry.defs.includes(group.of.d) && group.left > 80 : entry.defs.includes(group.d));
function* beasts(entry) {
  let candidates = groups().filter(
    group => !group.show && !group.going && group.list.length && ofKind(entry, group) && !(group.down && group.down.list.length)
  );
  if (pastPlans.length && !own) {
    const fewer = candidates.filter(group => !pastPlans.some(plan => plan.G === group));
    if (fewer.length) candidates = fewer;
  } /* clicked once more: another group first, or another animal of this one (still) */
  /* one name may stand for two: lesser flamingos that wade and lesser flamingos in the air. Those on the ground first
   */
  for (const form of [...new Set(candidates.map(group => group.d.form))].sort(
    (a, b) => (AIR_FORMS[a] || 0) - (AIR_FORMS[b] || 0)
  )) {
    const plan = yield* beast(candidates.filter(group => group.d.form === form), form);
    if (plan) return plan;
  }
  return null;
}
function* beast(groups, form) {
  /* what swims or flies is put where it is only once the land is painted */
  if (SEA_FORMS[form] || WHALE_FORMS[form]) while (now < startTime + 9.8) yield;
  if (own && (WHALE_FORMS[form] || AIR_FORMS[form] || groups[0].d.speed > 4.6))
    return null; /* by itself the eye waits for no whale and for no bird */
  if (
    freshSought &&
    (WHALE_FORMS[form] ||
      AIR_FORMS[form] ||
      groups[0].d.speed > 4.6 ||
      form === 'glide' ||
      (form === 'school' && !groups[0].d.hover)) &&
    groups.every(group => pastPlans.some(plan => plan.G === group))
  )
    return null; /* a school, a flock or a pod is one thing to look at */
  wet = !UNDER && !!W.reef && !!SEA_FORMS[form];
  const plan = WHALE_FORMS[form]
    ? yield* whales(groups)
    : AIR_FORMS[form] || groups[0].d.speed > 4.6
      ? yield* birds(groups)
      : form === 'glide' || (form === 'school' && !groups[0].d.hover)
        ? yield* along(groups)
        : yield* still(groups);
  if (plan) plan.wet = wet;
  wet = false;
  return plan;
}
function* still(groups) {
  const candidates = [],
    tick = timeSlice(),
    sea = under();
  /* some of each group, those at rest before those that walk; of fish that hover those in the middle of their cloud; of
     a group that is out of sight its place */
  for (const group of groups) {
    const def = group.d,
      animals = group.list.filter(animal => !SEA_FORMS[def.form] || animal.px !== undefined),
      stride = Math.max(1, Math.floor(animals.length / (def.form === 'school' ? 14 : 6)));
    for (let i = 0; i < animals.length; i += stride) {
      if (tick()) yield;
      const animal = animals[i];
      if (!isOut(animal)) continue; /* a crab in its burrow */
      if (pastPlans.length && !own && pastPlans.some(plan => plan.a === animal)) continue;
      const x = SEA_FORMS[def.form] ? animal.px : animal.x,
        z = SEA_FORMS[def.form] ? animal.pz : animal.z;
      let neighbours = 0;
      if (def.form === 'school')
        for (const other of animals)
          if (Math.hypot(other.px - x, other.pz - z, other.py - animal.py) < 1.3) neighbours++;
      candidates.push({
        G: group,
        a: animal,
        k:
          Math.sqrt(distanceSquared(x, z)) * 0.02 +
          (animal.st ? 0.5 : 0) +
          (1.1 - animal.s) * 0.8 +
          (sea || def.form === 'swim' ? 0 : (1 - lightAt(x, z)) * (def.size < 0.6 ? 1.2 : 0.4)) -
          Math.min(neighbours, 10) * 0.12 -
          (state.p && state.p.G === group ? (state.p.a === animal ? 1.5 : 1) : 0)
      });
    }
    if (!animals.length && !own && !freshSought)
      candidates.push({
        G: group, a: group.list[0], k: Math.hypot(group.g.cx - eye.x, group.g.cz - eye.z) * 0.02 + 1, blind: true
      });
  }
  candidates.sort((a, b) => a.k - b.k);
  let best = null,
    tried = 0;
  for (const candidate of candidates) {
    if ((best && (candidate.k > best.w || tried > 6)) || tried > 30) break;
    tried++;
    if (tick()) yield;
    const group = candidate.G,
      def = group.d;
    let target;
    if (candidate.blind) {
      const entry = group.g,
        y = Math.min(groundAt(W, entry.cx, entry.cz) + entry.alt, SURF - 3);
      target = {x: entry.cx, y, z: entry.cz, h: 0.3, w: 0.3};
    } else target = lookTarget(candidate.a, def);
    const size = (def.size || def.span) * (candidate.a.s || 1),
      crawls = def.form === 'crawl',
      distance = sea
        ? clamp(size * 9, 3.4, seeingRange() * 0.3)
        : crawls
          ? clamp(size * (def.blue ? 55 : 70), 3, 12) /* a few centimetres: near by, and the lens far in */
          : clamp(size * 12, 8, 38),
      swim = def.form === 'swim',
      portion = sea
        ? clamp(0.15 + size * 0.1, 0.25, 0.32)
        : swim
          ? 0.33
          : def.hab === 'swash'
            ? 0.18 /* it runs up and down: with room about it, or the lens would never keep it */
            : def.form === 'wader'
              ? 0.3
              : lerp(
                0.19, 0.25, smooth(0.3, 1, size)
              ); /* a bird on the water is measured from bill to tail, and shows little more than half of that */
    const stand = yield* standPlaces(target, size, {
      /* (a crab is seen from near by or not at all; a caiman or a seal, which is as long as a deer, also from far off
         where trees or rocks leave no place near it) */
      ds: [1, ...(crawls && size < 1 ? [1.2, 1.4, 0.8] : [1.4, 0.75, 2, 3, 5, 8])].map(times => distance * times),
      f: portion,
      least: LEAST * (swim ? 2.6 : sea ? 1 : def.form === 'wader' ? 1.8 : 1.3),
      bias: candidate.k,
      es: sea ? [0.08, 0.25, -0.12] : swim ? [0.2, 0.12, 0.3] : [0.18, 0.1, 0.28, 0.4, 0.55],
      top: sea ? 0.5 : 0.62,
      best: sea ? 0.08 : size < 0.5 ? 0.28 : 0.18,
      side: def.form === 'jelly' ? undefined : candidate.a.h,
      near: sea ? (def.form === 'jelly' ? glideSpeed(def) : fishSpeed(def)) / OWN.rate : 0,
      mates:
        own && !sea
          ? group.list
              .filter(other => other !== candidate.a)
              .slice(0, 24)
              .map(other => lookTarget(other, def))
          : null
    }); /* (by itself: also the swimmers beside it must show) */
    if (stand && (!best || stand.w < best.w)) {
      best = {
        ...stand,
        mode: 'still',
        G: group,
        a: candidate.a,
        S: size,
        f: portion,
        t: target,
        def: def,
        aim: out =>
          candidate.blind && best.a.px === undefined
            ? ((out[0] = target.x), (out[1] = target.y), (out[2] = target.z))
            : def.hab === 'swash'
              ? amidst(best, spotOf(best.a, def, out))
              : spotOf(best.a, def, out)
      };
      if (candidate.blind) best.look = true;
    }
  }
  return best;
}

/* ALONG: where the school will be when the eye comes (its own way, world.js), and the side of it and the height
   from which it shows */
const sailScratch = [0, 0, 0, 0];
const wayAhead = (group, seconds, animal) => {
  const def = group.d;
  if (WHALE_FORMS[def.form]) return animal ? sails(group, animal, seconds, sailScratch) : null;
  if (group.g.great) return shoalAhead(seconds);
  if (def.form !== 'school' || group.th === undefined) return null;
  way(group.g, group.m, group.th + (group.g.dir * (def.speed || 1.5) * (group.pace || 1) * seconds) / group.vm);
  return WAY_AT;
};
function* along(groups) {
  let best = null;
  const tick = timeSlice();
  for (const group of groups) {
    const def = group.d,
      /* the great school (shoal.js) is looked at as a whole: it is the thing, not one of its fish */
      great = group.g.great,
      size = great ? GREAT.high * 1.6 : def.size || def.span;
    if (own && (def.form === 'school' ? fishSpeed(def) * (group.pace || 1) : glideSpeed(def)) > CALM.sea * 0.8)
      continue; /* by itself it swims beside none that is faster than it goes */
    /* a grown one, at the side of the school */
    const member = great ? group.list[0] : group.list.reduce((current, next) =>
      next.s > 0.8 && (current.s <= 0.8 || Math.abs(next.r2 - 0.5) > Math.abs(current.r2 - 0.5)) ? next : current
    );
    const baseDistance = great ? GREAT.wide + 9 : clamp(3.2 + 4.2 * size, 4.5, seeingRange() * 0.34),
      portion = great ? 0.48 : clamp(0.17 + size * 0.11, 0.2, 0.5);
    /* from where it is now, and some seconds on: the first place the eye can be at as soon as the school */
    let seconds = 0,
      x = 0,
      z = 0;
    for (let i = 0; i < 40; i++) {
      seconds = i * 1.5;
      const place = wayAhead(group, seconds);
      if (place) {
        x = place[0];
        z = place[1];
      } else if (member.px !== undefined) {
        x = member.px;
        z = member.pz;
      } else {
        x = group.g.cx;
        z = group.g.cz;
      }
      if (tripTime(x, z, eye.y) < seconds + 3) break;
    }
    const heading = wayAhead(group, seconds)
        ? Math.atan2(WAY_AT[3] * group.g.dir, WAY_AT[2] * group.g.dir)
        : member.h || 0,
      y =
        group.y !== undefined && group.y !== null
          ? group.y
          : member.py !== undefined
            ? member.py
            : groundAt(W, x, z) + group.g.alt;
    const target = {x, y: y - size * 0.2, z, h: size * 0.4, w: size * 0.7};
    for (const side of [1, -1])
      for (const forward of [0.35, 0, 0.8, -0.4])
        for (const scale of great ? [1, 1.4] : [1, 1.5, 0.6]) {
          const distance = own && !great
              ? Math.min(baseDistance * scale * OWN.farSea, seeingRange() * 0.5)
              : baseDistance * scale,
            angle = heading + side * (TAU / 4 - forward),
            eyeX = x + Math.cos(angle) * distance,
            eyeZ = z + Math.sin(angle) * distance;
          if (tick()) yield;
          if (!inReach(eyeX, eyeZ)) continue;
          const floor = floorAt(eyeX, eyeZ),
            eyeY = clamp(y + distance * 0.06, floor, SURF - 2.2);
          if (wet && floor > SEA - WET_TOP) continue; /* too shallow to go under */
          if (
            (eyeY - y) / distance > 0.7 ||
            (own && Math.abs(wrapAngle(Math.atan2(x - eyeX, -(z - eyeZ)) - eye.yaw)) > OWN.turn)
          )
            continue;
          const seen = shown(target, eyeX, eyeY, eyeZ, around(x, z, distance + 4), true),
            lens = lensFor(size, distance, portion);
          if (share(size, distance, lens) < LEAST) continue;
          const weight =
            tripTime(eyeX, eyeZ, eyeY) * 0.055 +
            (1 - seen) * 2.5 +
            Math.abs(forward - 0.35) * 0.4 +
            (scale - 1) * 0.6 +
            (Math.hypot(eyeX - eye.x, eyeZ - eye.z) > Math.hypot(x - eye.x, z - eye.z) ? 0.6 : 0);
          if (seen > (own ? 0.75 : [0.3, 0.1, 0][looseness]) && (!best || weight < best.w))
            best = {
              mode: 'along',
              G: group,
              a: member,
              S: size,
              f: portion,
              d: distance,
              Z: lens,
              w: weight,
              x: eyeX,
              z: eyeZ,
              y: eyeY,
              r1: sinkSpan(eyeX, eyeZ, eyeY) || 9,
              ox: Math.cos(angle) * distance,
              oz: Math.sin(angle) * distance,
              oy: distance * 0.06,
              def: def,
              t: target,
              aim: out => {
                const animal = best.a;
                if (animal.px === undefined) {
                  out[0] = x;
                  out[1] = y;
                  out[2] = z;
                } else spotOf(animal, def, out);
              }
            };
        }
  }
  return best;
}

/* WHALES: the one that comes up soonest after the eye is there, and a place over the water beside where that will be */
function* whales(groups) {
  let best = null;
  const tick = timeSlice();
  for (const group of groups) {
    const def = group.d,
      length = def.size,
      size = length * 0.33,
      portion = length >= 5 ? 0.2 : 0.16;
    for (const animal of group.list.slice(0, 6)) {
      const surfacings = breaths(group, animal, 150);
      if (tick()) yield;
      for (const distance of length >= 5
        ? [clamp(length * 4.5, 26, 62), clamp(length * 7, 45, 95), 90, 130, 170]
        : [length * 9 + 4, length * 15, 60, 100, 140]) {
        const lens = lensFor(size, distance, portion);
        if (share(size, distance, lens) < LEAST * 1.2) continue;
        for (const breath of surfacings)
          for (let k = 0; k < 13; k++) {
            const angle = k < 12 ? (k * TAU) / 12 : Math.atan2(W.mid[1] - breath[2], W.mid[0] - breath[1]),
              x = breath[1] + Math.cos(angle) * distance,
              z = breath[2] + Math.sin(angle) * distance;
            if (!inReach(x, z)) continue;
            const y = Math.max(groundHeight(x, z) + (W.rollHigh || 0) + 2, SEA + distance * 0.13),
              arriveIn = tripTime(x, z, y),
              lead = breath[0] - arriveIn;
            if (lead < 2) continue;
            const target = {x: breath[1], y: SEA, z: breath[2], h: length * 0.08, w: length * 0.3};
            /* a whale may not swim up to the eye while it looks; beside dolphins the eye goes along (ride) */
            if (
              length >= 5 &&
              surfacings.some(
                other =>
                  other[0] > breath[0] &&
                  other[0] < breath[0] + 30 &&
                  Math.hypot(other[1] - x, other[2] - z) < distance * 0.55
              )
            )
              continue;
            const weight =
              breath[0] * 0.03 + distance * 0.006 - 0.25 * (Math.cos(angle) * SUNH[0] + Math.sin(angle) * SUNH[2]);
            if (best && weight >= best.w) continue;
            const posts = around(breath[1], breath[2], distance + 4);
            if (shown(target, x, y, z, posts, true) < 0.6 || !standFree(x, z, y, 26)) continue;
            best = {
              mode: 'whale',
              G: group,
              a: animal,
              S: size,
              f: portion,
              d: distance,
              Z: lens,
              x,
              z,
              y,
              r1: 26,
              w: weight,
              t: target,
              def: def,
              at: now + breath[0],
              ride: length < 5 && group.rt.R > 7,
              ox: x - breath[1],
              oz: z - breath[2],
              oy: y - SEA,
              /* those of a narrow channel go round a ring of a few metres: it looks at the middle of that */
              aim:
                length < 5 && group.rt.R <= 7
                  ? out => {
                      out[0] = group.rt.cx;
                      out[1] = SEA + 0.1;
                      out[2] = group.rt.cz;
                    }
                  : out => spotOf(animal, def, out)
            };
          }
        if (tick()) yield;
        if (best && best.G === group && best.a === animal) break;
      }
    }
  }
  return best;
}

/* BIRDS IN THE AIR, and the fish that swim faster than the eye (a bluefin tuna, a common dolphin). The ways of some of
   the birds over the next two minutes; for moments along them, places some way ahead of the bird on the line it
   flies at that moment (or behind it): how long it stays in a picture that turns evenly, no faster than the lens
   allows, and large enough. The longest, soonest one is taken. SPAN: how many seconds of it are enough */
const SPAN = 4,
  SAMPLE_SECONDS = 0.5,
  SAMPLE_COUNT = 260,
  /* how far from its way the eye waits: for a bird, for one that needs the long lens (nearer, and as far as that lens
     reaches), for a fish; and how high on the picture the thing is to stand from there, as a share of it */
  FAR_OFF = [28, 40, 56, 76, 100, 130, 165],
  NEAR_BY = [20, 28, 40, 56, 76, 100],
  FISH_OFF = [22, 28, 36],
  PORTIONS = [LEAST * 1.45, LEAST * 1.9, LEAST * 2.7],
  FISH_PORTIONS = [LEAST * 1.15, LEAST * 1.5, LEAST * 2],
  /* how far under its way the eye waits at the least, as a share of how far off: for a bird, and for a fish */
  LEVEL = 0.012,
  FISH_LEVEL = [0.06];
function* birds(groups) {
  let best = null;
  const tick = timeSlice(),
    since = now - startTime,
    point = [0, 0, 0];
  for (const group of groups) {
    const def = group.d,
      count = group.list.length,
      circling = def.form === 'soar' || def.swirl,
      picks = Math.min(count, circling ? (def.swirl ? 14 : 6) : 3),
      fish = def.form === 'school',
      heights = fish ? null : aloft(group, since, SAMPLE_COUNT, SAMPLE_SECONDS);
    if (tick()) yield;
    if ((fish && group.th === undefined) || (group.down && lands(group, def, since, SAMPLE_COUNT * SAMPLE_SECONDS)))
      continue; /* (nor a flock that comes down meanwhile) */
    for (let pick = 0; pick < picks; pick++) {
      let i = circling ? Math.floor((pick * count) / picks) : Math.floor(count * (0.15 + 0.35 * pick));
      for (let j = 0; j < 6 && (group.list[i].s || 1) < 0.9; j++) i = (i + 1) % count;
      const size = (def.span || def.size * 0.7) * (group.list[i].s || 1),
        track = new Float64Array(SAMPLE_COUNT * 3);
      if (fish) swimsTo(group, group.list[i], track);
      else
        for (let k = 0; k < SAMPLE_COUNT; k++) {
          birdAt(group, def, i, since + k * SAMPLE_SECONDS, heights[k], point);
          track.set(point, k * 3);
        }
      if (tick()) yield;
      for (let k = 24; k < SAMPLE_COUNT - 24; k += 4) {
        const at = k * 3,
          vx = track[at + 3] - track[at - 3],
          vz = track[at + 5] - track[at - 1],
          length = Math.hypot(vx, vz) || 1,
          speed = length / SAMPLE_SECONDS / 2,
          /* a bird that needs the long lens is looked for also from as far off as that lens reaches */
          longest = fish ? ZMAX : airLens(size, speed),
          furthest = (longest * size) / (PORTIONS[0] * 2 * TAN25),
          distances = fish
            ? FISH_OFF
            : longest > ZMAX
              ? [...NEAR_BY.filter(near => near < furthest * 0.9), furthest]
              : FAR_OFF,
          /* from below it, as a slow bird is best seen. One that needs the long lens also from all but its own height:
             it can be met only as it comes on, and through that lens it climbs out of a picture that looks up at it
             in two or three seconds (a parakeet from five metres under its way: after 2.8 s). The others keep the
             view from below alone: tried with both, a bearded vulture came to 58 px where it had 119 (2026-12-25) */
          below = Math.max(0.05, 0.22 * Math.min(1, (11 / speed) ** 3)),
          views = [];
        for (const under of fish ? FISH_LEVEL : longest > ZMAX ? [below, LEVEL] : [below])
          for (const portion of fish ? FISH_PORTIONS : PORTIONS) views.push([under, portion]);
        if (tick()) yield;
        for (const bearing of fish ? FISH_BEARINGS : BIRD_BEARINGS) {
          const cosine = Math.cos(bearing),
            sine = Math.sin(bearing),
            ux = (vx * cosine - vz * sine) / length,
            uz = (vz * cosine + vx * sine) / length;
          for (const distance of distances) {
            const x = track[at] + ux * distance,
              z = track[at + 2] + uz * distance;
            if (!inReach(x, z)) continue;
            const travel = Math.hypot(x - eye.x, z - eye.z) / (pace() * 0.93) + 4.5;
            if (k * SAMPLE_SECONDS < travel) continue;
            for (const [under, portion] of views) {
              const lens = Math.max(1, (portion * 2 * TAN25 * distance) / size),
                y = fish
                  ? clamp(track[at + 1] - distance * under, lowest(W, x, z), SURF - 2.2)
                  : Math.max(groundHeight(x, z) + 5, track[at + 1] - distance * under);
              if (lens > longest * 1.001) continue;
              /* not if it goes by faster than the head may turn and the picture is wide, and nothing that could not be
                 better than what there is */
              const halfFraction = TAN25 / lens,
                weight0 =
                  k * SAMPLE_SECONDS * 0.02 - 1.9 - Math.abs(sine) * 1.3 + lens * 0.07 + (under < below ? 0.2 : 0);
              if (
                (speed * Math.abs(sine)) / distance > (5.5 * TAU) / 360 / lens + (halfFraction * 1.9) / SPAN ||
                (best && weight0 >= best.w)
              )
                continue;
              const pass = passes(track, k, x, y, z, size, lens);
              if (!pass) continue;
              /* the eye has to be there, its head turned and the lens drawn in, before they come */
              const readyIn =
                  Math.max(tripTime(x, z, y), (Math.abs(wrapAngle(pass[2] - cam.yaw)) * 57.3) / 5.2 + 3) +
                  Math.log(lens) / ZRATE +
                  1.5,
                first = Math.max(pass[0], Math.ceil(readyIn / SAMPLE_SECONDS));
              if (pass[1] - first < SPAN / SAMPLE_SECONDS) continue;
              const seconds = (pass[1] - first) * SAMPLE_SECONDS,
                weight =
                  weight0 +
                  1.9 -
                  Math.min(seconds, 12) * 0.16 +
                  (cosine < 0 ? 0.25 : 0) +
                  (fish || skyAt(x, y, z, pass[2] + (pass[4] * seconds) / 2, pass[3] + (pass[5] * seconds) / 2)
                    ? 0
                    : 0.6);
              if (best && weight >= best.w) continue;
              const span = sinkSpan(x, z, y);
              if (!span) continue;
              const posts = around(x, z, 60);
              let allShown = true;
              for (const j of [first, (first + pass[1]) >> 1, pass[1]])
                if (
                  shown(
                    {x: track[j * 3], y: track[j * 3 + 1] - 0.2, z: track[j * 3 + 2], h: 0.4, w: size}, x, y, z, posts,
                    true
                  ) < 0.8
                )
                  allShown = false;
              if (!allShown) continue;
              best = {
                mode: 'air', G: group, a: group.list[i], i, S: size, d: distance, Z: lens, f: portion, x, z, y,
                r1: span, w: weight, def: def, t0: startTime + (since + pass[0] * SAMPLE_SECONDS),
                t1: startTime + (since + first * SAMPLE_SECONDS), t2: startTime + (since + pass[1] * SAMPLE_SECONDS),
                line: pass.slice(2), len: seconds
              };
            }
          }
        }
      }
      if (tick()) yield;
    }
  }
  return best;
}
/* the way of a fish of a school that travels, as fishes.js has it swim */
function swimsTo(group, animal, track) {
  const entry = group.g,
    def = group.d,
    lag = (animal.r - 0.5) * group.len,
    lat = (animal.r2 - 0.5) * group.wid * 2,
    up = animal.py === undefined ? 0 : animal.py - group.y;
  let along = group.th,
    y = group.y;
  for (let k = 0; k < SAMPLE_COUNT; k++) {
    way(entry, group.m, along);
    const speed = Math.hypot(WAY_AT[2], WAY_AT[3]) || 1;
    way(entry, group.m, along - (entry.dir * lag) / speed);
    const length = Math.hypot(WAY_AT[2], WAY_AT[3]) || 1;
    track[k * 3] = WAY_AT[0] - ((WAY_AT[3] * entry.dir) / length) * lat;
    track[k * 3 + 2] = WAY_AT[1] + ((WAY_AT[2] * entry.dir) / length) * lat;
    track[k * 3 + 1] = y + up;
    for (let j = 0; j < 5; j++) {
      way(entry, group.m, along);
      y +=
        ((Math.min(groundAt(W, WAY_AT[0], WAY_AT[1]) + entry.alt, SURF - 1.5 - def.size * 0.5) - y) *
          0.3 *
          SAMPLE_SECONDS) /
        5;
      along += (entry.dir * (def.speed || 1.5) * SAMPLE_SECONDS) / 5 / (Math.hypot(WAY_AT[2], WAY_AT[3]) || 1);
    }
  }
}
/* from which sides of its way a bird is looked at: from ahead of it, and the more from the side the better it shows;
   or from behind. A fish is thin from before: it is seen from the side or it is not seen */
const BIRD_BEARINGS = [0.75, -0.75, 0.4, -0.4, 0.2, -0.2, 0, Math.PI - 0.6, Math.PI + 0.6],
  FISH_BEARINGS = [1.1, -1.1, 0.85, -0.85, 1.5, -1.5, Math.PI - 0.9, Math.PI + 0.9];
/* is there sky behind what stands at this yaw and pitch, or the land */
const skyAt = (x, y, z, yaw, pitch) => {
  const dirX = Math.sin(yaw),
    dirZ = -Math.cos(yaw),
    slope = Math.tan(pitch - 0.03);
  for (let distance = 40; distance < 900; distance *= 1.35)
    if (groundHeight(x + dirX * distance, z + dirZ * distance) > y + slope * distance) return false;
  return pitch > -0.02;
};
/* the samples from which to which the bird of way X is in an even sweep of the picture, about sample k, seen from (x,
   y, z) through lens Z; and that sweep: the yaw and pitch at the first, and how fast each changes */
const yawSamples = new Float64Array(SAMPLE_COUNT),
  pitchSamples = new Float64Array(SAMPLE_COUNT);
function passes(track, index, x, y, z, size, lens) {
  const half = Math.atan(TAN25 / lens),
    halfX = Math.min(half * clamp(camera.aspect, 0.6, 1.8) * 0.8, 0.8),
    halfY = half * 0.62,
    most = (5.5 * TAU) / 360 / lens,
    inPicture = j => {
      const at = j * 3,
        dx = track[at] - x,
        dz = track[at + 2] - z,
        flat = Math.hypot(dx, dz),
        distance = Math.hypot(flat, track[at + 1] - y);
      if (distance < (UNDER ? 4 : 9) || share(size, distance, lens) < LEAST * (UNDER ? 1.05 : 1.33)) return false;
      yawSamples[j] = Math.atan2(dx, -dz);
      pitchSamples[j] = Math.atan2(track[at + 1] - y, flat);
      return pitchSamples[j] < 0.75;
    };
  if (!inPicture(index)) return null;
  let first = index,
    last = index;
  const base = yawSamples[index];
  yawSamples[index] = 0;
  let centreYaw = 0,
    centrePitch = pitchSamples[index],
    yawRate = 0,
    pitchRate = 0;
  const fitSweep = (from, to) => {
    const span = (to - from) * SAMPLE_SECONDS || 1;
    yawRate = clamp((yawSamples[to] - yawSamples[from]) / span, -most, most);
    pitchRate = clamp((pitchSamples[to] - pitchSamples[from]) / span, -most * 0.6, most * 0.6);
    let lowYaw = 1e9,
      highYaw = -1e9,
      lowPitch = 1e9,
      highPitch = -1e9;
    for (let j = from; j <= to; j++) {
      const yaw = yawSamples[j] - yawRate * (j - from) * SAMPLE_SECONDS,
        pitch = pitchSamples[j] - pitchRate * (j - from) * SAMPLE_SECONDS;
      if (yaw < lowYaw) lowYaw = yaw;
      if (yaw > highYaw) highYaw = yaw;
      if (pitch < lowPitch) lowPitch = pitch;
      if (pitch > highPitch) highPitch = pitch;
    }
    centreYaw = (lowYaw + highYaw) / 2;
    centrePitch = (lowPitch + highPitch) / 2;
    return highYaw - lowYaw < halfX * 1.7 && highPitch - lowPitch < halfY * 1.7;
  };
  let sides = 3,
    found = null;
  while (sides && last - first < 32) {
    if (sides & 1) {
      const j = last + 1;
      if (j < SAMPLE_COUNT && inPicture(j)) {
        yawSamples[j] = wrapAngle(yawSamples[j] - base);
        if (fitSweep(first, j)) {
          last = j;
          found = [centreYaw, centrePitch, yawRate, pitchRate];
        } else sides &= 2;
      } else sides &= 2;
    }
    if (sides & 2) {
      const j = first - 1;
      if (j >= 0 && inPicture(j)) {
        yawSamples[j] = wrapAngle(yawSamples[j] - base);
        if (fitSweep(j, last)) {
          first = j;
          found = [centreYaw, centrePitch, yawRate, pitchRate];
        } else sides &= 1;
      } else sides &= 1;
    }
  }
  if (!found) return null;
  fitSweep(first, last);
  return [first, last, base + centreYaw, centrePitch, yawRate, pitchRate];
}

/* EACH FRAME, before the eye moves */
const lookPoint = [0, 0, 0],
  smoothed = {x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ry: 0, rp: 0, a: null, mem: null},
  holdFor = plan => (plan.mode === 'whale' ? 18 : plan.mode === 'air' ? 1e9 : LOOK);
function begin(plan, entry) {
  const before = state.ph;
  state.e = entry;
  state.p = plan;
  state.ph = 'go';
  state.why = '';
  state.t = 0;
  state.hold = holdFor(plan);
  state.up = 0;
  state.hid = state.hid2 = 0;
  state.fast = 0;
  state.need = plan.need || 0;
  if (!before) state.by = state.w = 0;
  state.chk = 0;
  state.seen = 1;
  state.f = 0;
  smoothed.a = null;
  eye.goal = {
    x: plan.x, z: plan.z, y: plan.y, r1: plan.r1, keep: true, there: false, vx: 0, vz: 0, wet: !!plan.wet
  };
  eye.still = 0;
  if (!before) eye.gk = 0;
}
export function tend(dt, time) {
  now = time;
  turnover.staying = state.ph && !state.own && state.p ? state.p.G || null : null;
  if (registering) triedAt = now;
  else if (now - triedAt > AGAIN && linkless().length) registering = again();
  /* a few milliseconds: for what was clicked, or else for the names */
  const work = hunting || replan || musing || registering,
    started = performance.now(),
    budget = hunting ? 5 : replan ? 2.5 : musing ? 3 : 2;
  own = work === musing || (work === replan && state.own);
  freshSought = work === hunting && pastPlans.length > 0;
  if (work)
    do {
      wet = !!work.wet;
      const step = work.next();
      work.wet = wet;
      wet = false;
      if (step.done) {
        if (work === musing) {
          musing = null;
          const found =
            step.value; /* a place for its own look: it leaves its loop, calmly, and looks for as long as OWN says */
          if (found && !state.ph && !state.want && !eye.pause && !eye.keys && !eye.held && mayOwn()) {
            state.own = true;
            eye.calm = true;
            lastOwn = found.e;
            seenAt.set(found.e, now);
            state.stay = false;
            state.tries = state.moved = 0;
            state.got = false;
            replan = null;
            begin(found.p, found.e);
            state.hold = OWN.look;
          }
        } else if (work === hunting) {
          hunting = null;
          const entry = state.want;
          state.want = null;
          if (step.value) {
            if (pastPlans.length) ((state.tries = state.moved = 0), (state.got = false));
            begin(step.value, entry);
          } else if (pastPlans.length) pastPlans = [];
          else {
            state.why = 'none';
            if (entry) {
              entry.go = false;
              tellAll();
            }
            if (state.stay) eye.pause = true;
          }
        } else if (work === replan) {
          replan = null;
          if (state.ph && step.value) {
            const keep = state.hold;
            begin(step.value, state.e);
            state.hold = keep;
          } else state.tries = 9;
        } else registering = names.who.some(entry => entry.go === null) ? learn() : null; /* nothing better: it goes on to what it was sent to */
        break;
      }
    } while (performance.now() - started < budget);
  own = freshSought = false;
  const lens = state.lens,
    plan = state.p;
  let want = 0;
  if (state.ph) {
    if (!eye.goal || !eye.goal.keep) {
      quit('steered');
      state.stay = false;
      state.own = false;
    } else if (state.ph === 'stay') {
      if (!eye.pause) {
        quit('space');
        eye.idle = WAIT - 1;
      }
    } else {
      /* Space on the way: it all stands paused until it is pressed again */
      const paused = eye.pause && state.ph === 'go';
      if (!paused) state.t += eye.pause ? 0 : dt;
      wet = !!plan.wet;
      want = state.w = attend(plan, paused ? 0 : dt);
      wet = false;
      if (state.ph === 'go' || state.ph === 'look')
        want = clamp(want + state.by, 0, Math.log(Math.max(ZMAX, plan.Z)));
      if (paused) eye.gaze.off = true;
    }
  }
  /* steered by hand it keeps the lens it had when it was taken over, or that the wheel gives it, until it is time to go
     back */
  if (eye.hand && !state.ph) {
    if (eye.idle > HOLD && !eye.pause) state.mine = null;
    else want = state.mine ??= lens.c;
  } else state.mine = null;
  /* the lens: what it makes for moves no faster than ZRATE, and it goes after that on a damped spring; both quicker
     while the wheel turns */
  state.quick = Math.max(0, state.quick - dt);
  {
    const quick = smooth(0, 0.8, state.quick),
      maxRate = lerp(state.own ? OWN.zrate : ZRATE, 1.6, quick),
      change = clamp((want - lens.c) * lerp(1.2, 5, quick), -maxRate, maxRate) * dt,
      rate = lerp(1.2, 5, quick);
    lens.c += change;
    const step = Math.min(dt, 0.1),
      pull = lens.v + rate * (lens.d - lens.c),
      decay = Math.exp(-rate * step),
      offset = lens.d - lens.c;
    lens.d = lens.c + (offset + pull * step) * decay;
    lens.v = (lens.v - rate * pull * step) * decay;
    state.zoom = lens.d < 1e-5 ? 1 : Math.exp(lens.d);
  }
  return state.zoom;
}
/* looks after the eye on its way and as it looks: where to, what at, and how far the lens may draw in. Gives ln of the
   lens */
function attend(plan, dt) {
  if (plan.G && plan.G.of && plan.G.left < 6 && state.ph !== 'out') out('time');
  if (plan.G && plan.G.going && state.own && state.ph !== 'out') out('gone'); /* its hour is over (fauna.js) */
  const goal = eye.goal,
    group = plan.G,
    hand = eye.held || eye.turn || eye.tilt;
  state.hand = hand ? 2.5 : Math.max(0, state.hand - dt);
  const air = plan.mode === 'air';
  if (!air) plan.aim(lookPoint);
  if (!air && !Number.isFinite(lookPoint[0] + lookPoint[1] + lookPoint[2])) return out('lost');
  /* what it looks at, smoothed, and how fast that moves; another one of the herd is taken up without a jump */
  if (!air) {
    const blend = Math.min(1, dt / 0.5);
    if (smoothed.a !== plan) {
      smoothed.a = plan;
      smoothed.x = lookPoint[0];
      smoothed.y = lookPoint[1];
      smoothed.z = lookPoint[2];
      smoothed.vx = smoothed.vy = smoothed.vz = smoothed.ry = smoothed.rp = 0;
      smoothed.mem = plan.a;
    }
    if (smoothed.mem !== plan.a) {
      smoothed.mem = plan.a;
      smoothed.x = lookPoint[0];
      smoothed.y = lookPoint[1];
      smoothed.z = lookPoint[2];
    }
    const beforeX = smoothed.x,
      beforeY = smoothed.y,
      beforeZ = smoothed.z;
    smoothed.x += (lookPoint[0] - smoothed.x) * blend + smoothed.vx * dt * (1 - blend);
    smoothed.y += (lookPoint[1] - smoothed.y) * blend + smoothed.vy * dt * (1 - blend);
    smoothed.z += (lookPoint[2] - smoothed.z) * blend + smoothed.vz * dt * (1 - blend);
    if (dt > 0) {
      const smoothing = Math.min(1, dt / 1.2),
        sx = (smoothed.x - beforeX) / dt,
        sy = (smoothed.y - beforeY) / dt,
        sz = (smoothed.z - beforeZ) / dt,
        speed = Math.hypot(sx, sy, sz);
      if (speed < 9) {
        smoothed.vx += (sx - smoothed.vx) * smoothing;
        smoothed.vy += (sy - smoothed.vy) * smoothing;
        smoothed.vz += (sz - smoothed.vz) * smoothing;
      }
    }
  }
  const dx = smoothed.x - eye.x,
    dz = smoothed.z - eye.z,
    flatDistance = Math.hypot(dx, dz),
    distance = Math.hypot(flatDistance, smoothed.y - eye.y);
  let lens = plan.Z,
    error;
  if (air) {
    const [yaw0, pitch0, yawRate, pitchRate] = plan.line,
      seconds = clamp(now - plan.t0, plan.t1 - plan.t0 - 3, plan.t2 - plan.t0 + 2),
      on = now > plan.t1 - 3 && now < plan.t2 + 2;
    /* where a fish really is by then may differ a little from what was reckoned (a bird is where it was reckoned to
       be): the sweep is shifted, so that it stays inside the picture */
    if (plan.a.px !== undefined && now > plan.t1 - 1 && now < plan.t2 + 1) {
      const animal = plan.a,
        swimming = animal.px !== undefined,
        half = Math.atan(TAN25 / Math.max(state.zoom, 1.2)),
        dx0 = (swimming ? animal.px : animal.x) - eye.x,
        dz0 = (swimming ? animal.pz : animal.z) - eye.z,
        dy0 = (swimming ? animal.py : animal.y) - eye.y,
        blend = Math.min(1, dt * 1.5),
        outside = (excess, limit) =>
          Math.abs(excess) > limit && Math.abs(excess) < 0.8 ? excess - Math.sign(excess) * limit : 0;
      plan.oy =
        (plan.oy || 0) +
        outside(wrapAngle(Math.atan2(dx0, -dz0) - yaw0 - yawRate * seconds - (plan.oy || 0)), half * 0.75) * blend;
      plan.op =
        (plan.op || 0) +
        outside(Math.atan2(dy0, Math.hypot(dx0, dz0)) - pitch0 - pitchRate * seconds - (plan.op || 0), half * 0.5) *
          blend;
    }
    eye.gaze = {
      yaw: yaw0 + yawRate * seconds + (plan.oy || 0), pitch: pitch0 + pitchRate * seconds + (plan.op || 0),
      ry: on ? yawRate : 0, rp: on ? pitchRate : 0, off: state.hand > 0
    };
  } else {
    const eyeSpeed = eye.free ? [eye.px.v, eye.vy, eye.pz.v] : [0, 0, 0],
      relVx = smoothed.vx - eyeSpeed[0],
      relVz = smoothed.vz - eyeSpeed[2],
      yawRate = (relVz * dx - relVx * dz) / Math.max(flatDistance * flatDistance, 1),
      pitch = Math.atan2(smoothed.y - eye.y, flatDistance),
      pitchRate =
        ((smoothed.vy - eyeSpeed[1]) * flatDistance -
          ((smoothed.y - eye.y) * (relVx * dx + relVz * dz)) / Math.max(flatDistance, 1)) /
        Math.max(distance * distance, 1),
      steady = state.hand ? 0 : 1;
    smoothed.ry += (yawRate - smoothed.ry) * Math.min(1, dt / 0.5);
    smoothed.rp += (pitchRate - smoothed.rp) * Math.min(1, dt / 0.5);
    const lim = 0.12;
    eye.gaze = {
      yaw: Math.atan2(dx, -dz), pitch: pitch, ry: clamp(smoothed.ry, -lim, lim), rp: clamp(smoothed.rp, -lim, lim),
      off: !steady
    };
    lens = lensFor(plan.S, distance, plan.f);
    if (state.own) lens = Math.min(OWN.zmax, Math.max(lens, state.need));
  }
  /* ALONG: the place beside it moves with it */
  if (plan.mode === 'along' || plan.ride) {
    const beside = plan.ride || plan.a.px !== undefined,
      remaining = Math.hypot(goal.x - eye.x, goal.z - eye.z) / pace(),
      seconds = Math.min(remaining, 30),
      future = wayAhead(group, seconds, plan.a),
      near = beside && remaining < 4;
    /* once it has met them it keeps beside them, or behind the fast ones, and does not make for where they will be
       again unless it has lost them */
    if (near) plan.met = true;
    else if (state.ph !== 'look' && distance > plan.d * 4) plan.met = false;
    /* and under the sea round the land it stays under while they slip ahead, and does not rise to fly after them */
    if (plan.wet) {
      goal.r0 = plan.met ? 30 : undefined;
      goal.r1 = plan.met ? 50 : plan.r1;
    }
    if ((beside && plan.met) || !future) {
      if (beside) {
        const blend = state.ph === 'look' ? 0 : smooth(1, 4, remaining),
          fx = future ? lerp(smoothed.x, future[0], blend) : smoothed.x,
          fz = future ? lerp(smoothed.z, future[1], blend) : smoothed.z;
        goal.x = fx + plan.ox;
        goal.z = fz + plan.oz;
        goal.y = smoothed.y + plan.oy;
        goal.vx = smoothed.vx * (1 - blend);
        goal.vz = smoothed.vz * (1 - blend);
      }
    } else {
      goal.x = future[0] + plan.ox;
      goal.z = future[1] + plan.oz;
      if (!plan.ride && group.y !== null && group.y !== undefined) goal.y = group.y + plan.oy;
      goal.vx = goal.vz = 0;
    }
    {
      const fromMid = Math.hypot(goal.x - W.mid[0], goal.z - W.mid[1]);
      if (fromMid > maxReach) {
        const scale = maxReach / fromMid;
        goal.x = W.mid[0] + (goal.x - W.mid[0]) * scale;
        goal.z = W.mid[1] + (goal.z - W.mid[1]) * scale;
      }
    }
    if (plan.ride) goal.y = plan.y;
    else goal.y = Math.min(goal.y, SURF - 2);
    goal.run = state.ph === 'look' || plan.def.speed > 2.4 || Math.hypot(goal.x - eye.x, goal.z - eye.z) < plan.d;
  }
  error = Math.hypot(wrapAngle(eye.gaze.yaw - eye.gy.d) * Math.cos(eye.gp.d), eye.gaze.pitch - eye.gp.d);
  /* a sea lion that circles its home round the land goes faster than the eye can keep its place beside it: there it is
     enough to have come near the animal itself */
  const nearRacer =
    plan.wet && plan.mode === 'along' && plan.met && plan.def.speed > 2.4 &&
    Math.hypot(plan.a.px - eye.x, plan.a.pz - eye.z) < plan.d * 1.6;
  const arrived =
    plan.mode === 'along' || plan.ride
      ? nearRacer || Math.hypot(goal.x - eye.x, goal.z - eye.z) < Math.max(3, plan.d * 0.35)
      : (Math.hypot(goal.x - eye.x, goal.z - eye.z) < (under() ? 1 : Math.max(1.5, plan.d * 0.12)) &&
          Math.abs(eye.y - goal.y) < (under() ? 1 : Math.max(1, plan.d * 0.1))) ||
        (goal.there && Math.abs(eye.y - goal.y) < 3),
    /* under the sea of a reef the look begins when the eye is through the surface, not while it still sinks to it
       (or after a minute, should the water there have become too shallow to go under) */
    there = arrived && (!plan.wet || eye.y < SEA - 0.6 || state.t > 60);
  if (state.ph === 'out') {
    if (state.zoom < 1.45) {
      const stay = state.stay;
      state.stay = false;
      eye.gaze = null;
      if (stay) {
        eye.pause = true;
        state.ph = 'stay';
      } else {
        quit(state.why);
        eye.idle = WAIT - 1;
      }
    }
    return 0;
  }
  /* once a second: is it holding seen; a herd that has walked on, or one that another beast or a bush hides, is looked
     for anew before the lens draws in */
  if ((state.chk -= dt) <= 0 && !air) {
    state.chk = 1;
    const holding = plan.mode === 'still' && group;
    if (holding && !there && state.zoom < 1.15 && !replan && !eye.pause && state.tries < 9) {
      const animal = plan.a,
        target = animal.px === undefined && plan.look ? plan.t : lookTarget(animal, group.d);
      if (
        (state.moved < 4 && Math.hypot(target.x - plan.t.x, target.z - plan.t.z) > plan.d * 0.4) ||
        (plan.look && animal.px !== undefined)
      ) {
        state.moved++;
        replan = twice(state.e);
      }
    }
    if (there || distance < plan.d * 1.6) {
      const animal = plan.a,
        target =
          !group || (animal.px === undefined && SEA_FORMS[group.d.form])
            ? plan.t
            : WHALE_FORMS[group.d.form]
              ? {x: lookPoint[0], y: SEA, z: lookPoint[2], h: plan.S * 0.2, w: plan.S}
              : lookTarget(animal, group.d);
      /* (a plant or a stretch of land has no animal; a crab may have gone down its burrow) */
      state.seen =
        animal && !isOut(animal)
          ? 0
          : shown(target, eye.x, eye.y, eye.z, around(target.x, target.z, distance + 3));
      if (state.own && legsSeen(target, eye.x, eye.y, eye.z) < OWN.grass - 0.1) state.seen = Math.min(state.seen, 0.5);
      state.hid =
        state.seen < (state.own ? OWN.seen - 0.2 : Math.min(0.4, (plan.seen || 1) * 0.6))
          ? state.hid + 1
          : 0; /* (one found half hidden, with nothing better to be had, is looked at so) */
      /* hidden: another of the herd that shows, near by */
      if (state.hid > 1 && group && !WHALE_FORMS[group.d.form]) {
        let other = null,
          bestDistance = 1e9;
        for (const member of group.list) {
          if (member === animal || !isOut(member) || (SEA_FORMS[group.d.form] && member.px === undefined)) continue;
          const asThing = lookTarget(member, group.d),
            apart = Math.hypot(asThing.x - target.x, asThing.z - target.z);
          if (
            apart < bestDistance &&
            apart < plan.d * 0.8 &&
            shown(asThing, eye.x, eye.y, eye.z, around(asThing.x, asThing.z, distance + 6)) >=
              (state.own ? OWN.seen : 0.6)
          ) {
            bestDistance = apart;
            other = member;
          }
        }
        if (other) {
          plan.a = other;
          state.hid = 0;
        }
      }
      /* by itself: another of the herd that has gone behind something is kept out of the picture by a longer lens;
         where that cannot be, it lets go */
      if (state.own && group && !SEA_FORMS[group.d.form] && !WHALE_FORMS[group.d.form]) {
        state.need = tightLens(
          group.list
            .filter(member => member !== plan.a)
            .slice(0, 24)
            .map(member => lookTarget(member, group.d)),
          target,
          eye.x,
          eye.y,
          eye.z,
          around(target.x, target.z, distance + 3),
          OWN.seen - 0.2
        );
        state.hid2 = state.need > Math.min(OWN.zmax, (0.6 * distance * 2 * TAN25) / plan.S) ? state.hid2 + 1 : 0;
      }
    }
  }
  const late = state.t > (state.own ? 90 : plan.mode === 'still' ? 110 : plan.mode === 'whale' ? 210 : 170);
  if (air) {
    /* the birds have passed, or the eye came too late for them: for the next */
    if (replan) return 0;
    if (now > plan.t1 - 1 && (!there || error > 0.25) && state.zoom < 1.3 && ++state.tries < 4) {
      replan = search(state.e);
      return 0;
    }
    /* were they really in the picture: if not, for the next */
    {
      const animal = plan.a,
        swimming = animal.px !== undefined,
        dx0 = (swimming ? animal.px : animal.x) - eye.x,
        dz0 = (swimming ? animal.pz : animal.z) - eye.z,
        half = Math.atan(TAN25 / state.zoom);
      if (
        state.f &&
        Math.abs(wrapAngle(Math.atan2(dx0, -dz0) - eye.gy.d)) < half * 1.4 &&
        Math.abs(Math.atan2((swimming ? animal.py : animal.y) - eye.y, Math.hypot(dx0, dz0)) - eye.gp.d) < half
      )
        state.got = true;
    }
    if (now > plan.t2 + 0.6 && !state.got && ++state.tries < 4) {
      state.ph = 'go';
      state.f = 0;
      replan = search(state.e);
      return 0;
    }
    if (now > plan.t2 + 0.6 || late) return out('time');
    state.f = now >= plan.t1 && now <= plan.t2 ? share(plan.S, plan.d, state.zoom) : 0;
    if (state.f) state.ph = 'look';
    return there || Math.hypot(plan.x - eye.x, plan.z - eye.z) < 8
      ? Math.log(Math.min(lens, Math.max(1, 0.5 / Math.max(error, 0.02))))
      : 0;
  }
  state.f = share(plan.S, distance, state.zoom);
  if (late) return out('late');
  if (!there && state.ph !== 'look')
    return plan.mode === 'along' && flatDistance < plan.d * 1.5 ? Math.log(Math.min(lens, 1.5)) : 0;
  if (plan.mode === 'whale') {
    const surfaced = plan.a.top > SEA + plan.def.size * 0.03;
    if (now < plan.at - 9 && state.ph !== 'look') return Math.log(Math.min(lens, 1.3));
    if (surfaced && state.ph === 'look') state.up += dt;
  }
  const rate = (Math.hypot(eye.gaze.ry, eye.gaze.rp) * 360) / TAU,
    rateLens = Math.min(lens, rate > 0.2 ? Math.max(1, 5.2 / rate) : 99),
    lensLimit = Math.min(rateLens, Math.max(1, 0.2 / Math.max(error, 0.02)));
  if (
    state.ph !== 'look' &&
    state.zoom > rateLens * Math.exp(Math.min(0, state.by)) * 0.9 &&
    error < 0.3 * Math.atan(TAN25 / lens)
  )
    state.ph = 'look';
  /* by itself it follows nothing that asks for a faster turn than is calm, and looks at nothing that has gone behind
     something: it lets go, or on its way there looks for another place once */
  if (state.own) {
    state.fast = state.ph === 'look' && rate > 1.5 ? state.fast + dt : 0;
    if (state.fast > 2.5) return out('fast');
    if (state.ph === 'look' && (state.hid > 2 || state.hid2 > 2)) return out(state.hid > 2 ? 'hid' : 'mates');
    if (state.ph === 'go' && state.hid > 2 && !replan) {
      if (state.tries < 2) {
        state.tries++;
        replan = twice(state.e);
      } else return out('hid');
    }
  }
  /* a hand on the picture, or Space: it stays as long as it is held */
  if (state.ph === 'look' && !state.hand && !eye.pause) state.hold -= dt;
  if (plan.mode === 'whale') {
    /* some breaths, and the dive after them */
    if (state.ph === 'look' && ((state.up > 4 && state.hold < 4 && !(plan.a.top > SEA)) || state.hold < -45))
      return out('time');
  } else if (state.hold <= 0) return out('time');
  /* hidden, by what it walked behind: it looks for another place, or another one; after that it goes back */
  if (!state.own && state.hid > 2 && group && !replan && !eye.pause) {
    if ((state.ph === 'go' || state.hold > LOOK - 7) && state.tries < 4) {
      state.tries++;
      replan = twice(state.e);
    } else if (state.hid > 4 && state.ph === 'look') return out('hid');
  }
  if (state.hid && state.ph === 'go' && state.tries < 4) return 0;
  /* one that walks up to the eye: the eye gives way */
  if (plan.mode === 'still' && group && flatDistance < plan.d * 0.62 && !under()) {
    const scale = (plan.d * 0.75) / Math.max(flatDistance, 1),
      x = smoothed.x - dx * scale,
      z = smoothed.z - dz * scale;
    if (inReach(x, z) && standFree(x, z, goal.y, 6)) {
      goal.x = x;
      goal.z = z;
    }
  }
  return Math.log(lensLimit);
}
function out(why) {
  state.ph = 'out';
  state.why = why;
  return 0;
}
