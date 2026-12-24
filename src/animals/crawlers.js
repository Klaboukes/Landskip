// The small animals of the shore, low over sand and mud: ghost crabs, fiddler crabs, shore crabs, hermit crabs, and
// the mudskipper, a fish that rows over the mud on its breast fins. How each is built, what it does, how it walks and
// how it is painted. Their kinds, and where each lives, are in shore.js; the sanderlings that run among them are
// waders (waders.js). A crab walks sideways, eight legs in two sets of four that take turns; a foot that is down
// stays where it was put, and the body travels on over it. It stands, goes a little way, stands again, and now and
// then runs for its burrow and is gone for a while. They are a few centimetres long: far off a crab is a dab with a
// line for each side's legs, and what only shows from near by comes in softly as it stands larger on the picture.
// And the sand or the mud round them, for the lens that is near enough to see a crab (THE GROUND THEY LIVE ON).
import {TAU, SEA, lerp, mkRng, smooth, times, mix3} from '../world/world.js';
import {put, lie, uniforms} from '../paint/brush.js';
import {heightAt, normalAt, groundAlb, shadeAt, lit, LIGHT, SUNH, cam, day} from '../paint/paint.js';

const random = Math.random,
  PI = Math.PI,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  between = (a, b) => a + (b - a) * random(),
  wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle)),
  FULL_LIGHT = [1, 1, 1],
  DARK = [0.03, 0.03, 0.035];
const hash = (seed, index) => {
  const value = Math.sin((seed * 91 + index) * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};
const capped = colour => {
  const peak = Math.max(colour[0], colour[1], colour[2]);
  return peak > 1.2 ? times(colour, 1.2 / peak) : colour;
};

/* THE BUILDS. Lengths in shares of the kind's size (shore.js: across its legs; a mudskipper from nose to tail).
   cw, cl, ch: half the width,
   half the length and the depth of the back; cy: how high it is carried; pairs: walking legs on
   each side; foot: how far out they stand, fan: how far they are spread fore and aft, fore: how far before the middle;
   knee, kneeOut: how high and how far out the knee is; lw: how thick a leg is; stalk: how long the eye stalks, gap: how
   far apart, eye: how large; claws: how long the claws are (the right, the left), clawW: how broad, as a share of that;
   boast: one claw of the male is this long, and he waves it; house: how large the snail's shell is on its back.
   ahead: it walks the way it looks. pace,
   run: how fast it walks and runs (m/s); quick: how fast it gathers and loses speed;
   stride: how far a leg reaches at a walk,
   leap: how many times further at a run; stay: how long it stands; way: how far
   it goes at a time, roam: how far from its burrow or its place; hole: how wide its burrow is, 0: it has none; hides:
   how often it runs for it, of all the times it sets off */
const BASE = {
  cw: 0.2, cl: 0.16, ch: 0.13, cy: 0.16, pairs: 4, foot: 0.42, fan: 0.2, fore: -0.02, knee: 0.25, kneeOut: 0.62,
  lw: 0.036, stalk: 0.05,
  gap: 0.1, eye: 0.026, claws: [0.2, 0.17], clawW: 0.45, boast: 0, house: 0, ahead: 0, pace: 0.1, run: 0.4, quick: 7,
  stride: 0.42,
  leap: 1.5, stay: [3, 12], way: [0.6, 5], roam: 0.8, hole: 0, hides: 0, fish: 0
};
const BUILD = {
  /* square and high on long legs, with club eyes on stalks */
  ghost: {
    cw: 0.195, cl: 0.165, ch: 0.15, cy: 0.19, foot: 0.44, fan: 0.24, knee: 0.29, kneeOut: 0.6, lw: 0.036, stalk: 0.085,
    gap: 0.075, eye: 0.034,
    claws: [0.22, 0.17], pace: 0.22, run: 1.1, quick: 11, leap: 2.2, stay: [3, 13], way: [2, 16], roam: 2.2,
    hole: 0.24, hides: 0.12
  },
  /* narrow behind, long thin stalks close together, and the claw */
  fiddler: {
    cw: 0.235, cl: 0.15, ch: 0.15, cy: 0.17, foot: 0.42, knee: 0.24, kneeOut: 0.68, lw: 0.044, stalk: 0.15, gap: 0.045,
    eye: 0.026,
    claws: [0.15, 0.15], clawW: 0.36, boast: 0.6, pace: 0.06, run: 0.32, quick: 9, leap: 2, stay: [6, 24], way: [1.5,
      7], roam: 0.32,
    hole: 0.22, hides: 0.14
  },
  /* a fan wider than it is long, low on bent legs, two stout claws alike */
  shore: {
    cw: 0.295, cl: 0.22, ch: 0.14, cy: 0.12, foot: 0.45, fan: 0.24, fore: -0.05, knee: 0.17, kneeOut: 0.72, lw: 0.05,
    stalk: 0.02, gap: 0.085,
    eye: 0.022, claws: [0.29, 0.26], clawW: 0.46, pace: 0.13, run: 0.4, quick: 5, stay: [4, 16], way: [1.5, 9],
    roam: 2.4
  },
  /* a snail's shell on two pairs of legs and a pair of claws */
  hermit: {
    cw: 0.12, cl: 0.12, ch: 0.12, cy: 0.17, pairs: 2, foot: 0.3, fan: 0.12, fore: 0.24, knee: 0.22, kneeOut: 0.66,
    lw: 0.056, stalk: 0.085, gap: 0.03,
    eye: 0.02, claws: [0.2, 0.26], clawW: 0.6, house: 0.29, ahead: 1, pace: 0.045, run: 0.09, quick: 4, stride: 0.34,
    leap: 1.2, stay: [4, 20],
    way: [1.5, 12], roam: 2.2
  },
  skipper: {
    ahead: 1, fish: 1, pairs: 1, foot: 0.13, fan: 0, fore: 0.2, pace: 0.09, run: 0.09, quick: 6, stay: [5, 22],
    way: [1, 7], roam: 1.6
  }
};
const KIND = {
  Ocypode: 'ghost', Tubuca: 'fiddler', Leptuca: 'fiddler', Carcinus: 'shore', Coenobita: 'hermit',
  Boleophthalmus: 'skipper'
};
export const crawlFrame = def =>
  def._c || (def._c = {...BASE, ...BUILD[KIND[def.latin.split(' ')[0]] || 'shore'],
    kind: KIND[def.latin.split(' ')[0]] || 'shore'});
/* how high it stands, as a share of its size: for the eye that is sent to it (visit.js) */
export const crawlTall = def => {
  if (def.gator) return 0.1;
  if (def.tall) return def.tall; /* a seal (icefolk.js) */
  const build = crawlFrame(def);
  return build.fish ? 0.24 : build.house ? 0.6 : build.cy + build.ch * 0.5 + build.stalk;
};
/* is it out of its burrow, so that there is something to look at */
export const isOut = animal => !(animal.hid > 0.4);

/* WHERE IT BEGINS: each at its own burrow, or its own place, clear of the others by its kind's apart */
const LEG = 8; /* numbers a leg: where the foot is (x, y, z), where it was lifted (x, y, z),
how far into its swing (1: it stands), its turn */
let homeX = 0,
  homeZ = 0;
function home(animal, size, build, side, i) {
  const row = build.pairs > 1 ? (i / (build.pairs - 1)) * 2 - 1 : 0,
    along = (build.fore - row * build.fan) * size,
    out = side * build.foot * (1 - 0.14 * row * row) * size,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h);
  homeX = animal.x + cosHeading * along - sinHeading * out;
  homeZ = animal.z + sinHeading * along + cosHeading * out;
}
function settle(group, animal, def, size, build, fits) {
  if (!group.show) {
    const dice = index => hash(animal.seed, index);
    for (let attempt = 0; attempt < 40; attempt++) {
      const near = (def.apart || 0.3) * (1 - attempt * 0.02),
        clear = group.list.every(other => other === animal || !other.ft || Math.hypot(other.hx - animal.x,
          other.hz - animal.z) > near);
      if (clear && fits(def, animal.x, animal.z)) break;
      const angle = dice(attempt * 2 + 11) * TAU,
        off = Math.sqrt(dice(attempt * 2 + 12)) * group.rad * (1 + attempt * 0.02);
      animal.x = group.x + Math.cos(angle) * off;
      animal.z = group.z + Math.sin(angle) * off;
    }
    /* one that has no burrow need not begin in the middle of its ground, nor one that has at the door */
    animal.hx = animal.x;
    animal.hz = animal.z;
    animal.x += Math.cos(animal.h) * build.hole * size;
    animal.z += Math.sin(animal.h) * build.hole * size;
  } else {
    animal.hx = animal.x;
    animal.hz = animal.z;
  }
  animal.v = animal.v1 = animal.w = 0;
  animal.way = animal.h;
  animal.hid = 0;
  animal.tuck = animal.tuck1 = 0;
  animal.lifted = animal.raise = animal.raise1 = 0;
  animal.wave = hash(animal.seed, 5);
  animal.bout = 0;
  animal.nip = animal.nip1 = 0;
  animal.fin = animal.fin1 = 0;
  animal.cycle = hash(animal.seed, 6) * 4;
  animal.tail = animal.h;
  animal.t = group.show && !group.live ? 1e9 : 1 + 10 * hash(animal.seed, 7);
  animal.st = 0;
  animal.big = hash(animal.seed, 8) < 0.5 ? 1 : -1;
  const feet = (animal.ft = new Float64Array(build.pairs * 2 * LEG));
  for (let leg = 0; leg < build.pairs * 2; leg++) {
    home(animal, size, build, leg % 2 ? 1 : -1, leg >> 1);
    const at = leg * LEG,
      shift = 0.05 * size;
    feet[at] = homeX + (hash(animal.seed, leg + 20) - 0.5) * shift;
    feet[at + 2] = homeZ + (hash(animal.seed, leg + 30) - 0.5) * shift;
    feet[at + 1] = heightAt(feet[at], feet[at + 2]);
    feet[at + 6] = 1;
    feet[at + 7] = Math.floor(animal.cycle - offsetOf(leg));
  }
  animal.y = animal.by = heightAt(animal.x, animal.z);
}
/* the two sets of legs: the first and third of one side go with the second and fourth of the other */
const offsetOf = leg => (((leg >> 1) + (leg % 2)) % 2) * 0.5;

/* WHAT IT DOES. st: 0 it stands (feeds, waves, looks about), 1 it goes somewhere, 2 it runs for its burrow, 3 it is
   in it. fits(def, x, z) says whether its kind may stand there. In a day that passes one whose hour is over (group.going)
   runs for its burrow and stays there */
export function crawl(group, animal, def, dt, fits, time) {
  const size = def.size * animal.s,
    build = crawlFrame(def);
  if (!animal.ft) settle(group, animal, def, size, build, fits);
  const resting = !!group.g.rest;
  animal.t -= dt;
  let want = 0;
  if (animal.st === 1 || animal.st === 2) {
    const toX = animal.targetX - animal.x,
      toZ = animal.targetZ - animal.z,
      distance = Math.hypot(toX, toZ);
    if (distance < 0.05 * size || animal.t < -40) {
      if (animal.st === 2) {
        animal.st = 3;
        animal.t = between(5, 16) * (resting ? 2.5 : 1);
      } else stand(animal, build, resting);
    } else {
      if (distance > 0.25 * size || animal.v < 0.01) animal.way = Math.atan2(toZ, toX);
      want = Math.min(animal.st === 2 || animal.dash ? build.run : build.pace * animal.brisk,
        distance * (build.quick * 0.45) + 0.05 * size);
      if (animal.st === 1 && !group.show) {
        const ahead = animal.v * 0.25 + 0.4 * size;
        if (!fits(def, animal.x + Math.cos(animal.way) * ahead, animal.z + Math.sin(animal.way) * ahead)) {
          stand(animal, build, resting);
          want = 0;
        }
      }
    }
  } else if (animal.st === 3) {
    if (animal.t <= 0 && animal.v < 0.01) {
      /* out again, and it stands at the door for a while */
      animal.st = 0;
      animal.t = between(2, 7);
    }
    if (group.going) animal.t = Math.max(animal.t, between(2, 7));
  } else if (animal.t <= 0) setOff(group, animal, def, size, build, fits, resting);
  const quick = Math.min(1, dt * build.quick * 1.6);
  animal.v1 += (want - animal.v1) * quick;
  animal.v += (animal.v1 - animal.v) * quick;
  /* a crab turns its side to where it goes, the nearer one; it never turns faster than its legs carry it round */
  let facing = animal.way;
  if (!build.ahead) {
    const left = wrapAngle(animal.way + PI / 2 - animal.h),
      right = wrapAngle(animal.way - PI / 2 - animal.h);
    facing = animal.h + (Math.abs(left) < Math.abs(right) ? left : right);
  }
  const turnNeeded = wrapAngle(facing - animal.h),
    most = Math.min(5, (animal.v / size) * (build.ahead ? 2.2 : 1));
  animal.w += (clamp(turnNeeded * 5, -most, most) - animal.w) * Math.min(1, dt * 9);
  if (build.fish) row(animal, size, build, dt);
  else {
    if (build.ahead) animal.way = animal.h; /* what walks ahead goes where it looks */
    animal.h += animal.w * dt;
    const moved = animal.v * dt;
    animal.x += Math.cos(animal.way) * moved;
    animal.z += Math.sin(animal.way) * moved;
    walk(animal, size, build, dt, moved);
  }
  animal.by = animal.y = heightAt(animal.x, animal.z);
  /* in and out of the burrow, half a second for it */
  const inside = animal.st === 3 && animal.v < 0.04;
  animal.hid = clamp(animal.hid + (inside ? dt : -dt) / 0.55, 0, 1);
  gestures(group, animal, def, build, dt, time, resting);
}
function stand(animal, build, resting) {
  animal.st = 0;
  animal.dash = 0;
  animal.t = between(...build.stay) * (resting ? 3 : 1);
}
function setOff(group, animal, def, size, build, fits, resting) {
  animal.t = 0;
  animal.brisk = between(0.6, 1.2);
  if (build.hole && !group.show && (group.going || random() < build.hides * (resting ? 3 : 1))) {
    animal.targetX = animal.hx;
    animal.targetZ = animal.hz;
    animal.st = 2;
    return;
  }
  /* at rest it keeps to its door */
  const roam = resting && build.hole ? 1.5 * size : build.roam;
  for (let attempt = 0; attempt < 8; attempt++) {
    const angle = random() * TAU,
      way = (resting ? between(0.6, 2) : between(...build.way)) * size,
      x = animal.x + Math.cos(angle) * way,
      z = animal.z + Math.sin(angle) * way;
    if (Math.hypot(x - animal.hx, z - animal.hz) > roam || !fits(def, x, z)) continue;
    /* not where another of them stands, or is going */
    if (
      group.list.some(
        other =>
          other !== animal &&
          (Math.hypot(other.x - x, other.z - z) < size * 1.4 || (other.st === 1 && Math.hypot(other.targetX - x,
            other.targetZ - z) < size * 1.4))
      )
    )
      continue;
    animal.targetX = x;
    animal.targetZ = z;
    animal.st = 1;
    animal.dash = build.kind === 'ghost' && way > size * 6 && random() < 0.35 ? 1 : 0;
    return;
  }
  /* no way out that it may go: back toward its own place */
  if (Math.hypot(animal.x - animal.hx, animal.z - animal.hz) > size) {
    animal.targetX = animal.hx + Math.cos(animal.h) * build.hole * size;
    animal.targetZ = animal.hz + Math.sin(animal.h) * build.hole * size;
    animal.st = 1;
    animal.dash = 0;
  } else animal.t = between(2, 5);
}

/* THE LEGS OF A CRAB: by a clock that runs with the ground covered. A foot lands ahead of where it belongs by half a
   stride and what the body will have gone by then */
function walk(animal, size, build, dt, moved) {
  const feet = animal.ft,
    legs = build.pairs * 2,
    fast = smooth(build.pace, build.run, animal.v),
    stride = build.stride * size * lerp(1, build.leap, fast),
    swingTime = clamp((0.44 * stride) / Math.max(animal.v, build.pace * 0.45), 0.05, 0.4),
    goX = Math.cos(animal.way),
    goZ = Math.sin(animal.way),
    moving = smooth(0, build.pace * 0.35, animal.v);
  animal.cycle += (moved + Math.abs(animal.w) * dt * size * build.foot * 0.8) / stride;
  for (let leg = 0; leg < legs; leg++) {
    const at = leg * LEG;
    home(animal, size, build, leg % 2 ? 1 : -1, leg >> 1);
    let swing = feet[at + 6];
    if (swing >= 1) {
      const due = Math.floor(animal.cycle - offsetOf(leg)),
        off = Math.hypot(feet[at] - homeX, feet[at + 2] - homeZ);
      if ((due > feet[at + 7] && off > 0.02 * size) || off > 0.46 * stride) {
        feet[at + 3] = feet[at];
        feet[at + 4] = feet[at + 1];
        feet[at + 5] = feet[at + 2];
        swing = 0;
      }
      feet[at + 7] = Math.max(feet[at + 7], due);
    }
    if (swing < 1) {
      swing = Math.min(1, swing + dt / swingTime);
      const lead = moving * stride * 0.27 + animal.v * swingTime * (1 - swing),
        eased = swing * swing * (3 - 2 * swing);
      feet[at] = lerp(feet[at + 3], homeX + goX * lead, eased);
      feet[at + 2] = lerp(feet[at + 5], homeZ + goZ * lead, eased);
      feet[at + 1] = heightAt(feet[at], feet[at + 2]);
      feet[at + 6] = swing;
    }
  }
}
/* THE MUDSKIPPER ROWS: both breast fins are set down before it and stay there while it heaves itself forward over
   them, then it lies still while they are swung forward again. feet: the two fins; cycle: how far it is in a pull,
   under .55 the pull */
const PULL = 0.55;
function row(animal, size, build, dt) {
  const feet = animal.ft,
    going = animal.st === 1,
    before = ((animal.cycle % 1) + 1) % 1;
  let next = before;
  if (going || before > 0) next = before + dt / 0.58;
  if (next >= 1) next = going ? next - 1 : 0;
  if (!going && before === 0) next = 0;
  const eased = t => {
      const part = clamp(t / PULL, 0, 1);
      return part * part * (3 - 2 * part);
    },
    pull = Math.max(0, eased(next) - (next < before ? 0 : eased(before))) * 0.36 * size * (animal.reach ?? 1);
  if (next < before) animal.reach = clamp(Math.hypot(animal.targetX - animal.x,
    animal.targetZ - animal.z) / (0.36 * size), 0.3, 1);
  animal.cycle = next;
  const turning = pull > 0 ? clamp(wrapAngle(animal.way - animal.h), -1, 1) * (pull / size) * 2.4 : 0;
  animal.h += turning;
  animal.x += Math.cos(animal.h) * pull;
  animal.z += Math.sin(animal.h) * pull;
  animal.tail += wrapAngle(animal.h - animal.tail) * Math.min(1, (pull / size) * 3);
  for (let fin = 0; fin < 2; fin++) {
    const at = fin * LEG;
    if (next < PULL) {
      feet[at + 6] = 1;
      continue;
    }
    if (feet[at + 6] >= 1) {
      feet[at + 3] = feet[at];
      feet[at + 5] = feet[at + 2];
    }
    const swing = Math.min(1, (next - PULL) / (1 - PULL - 0.04)),
      easedSwing = swing * swing * (3 - 2 * swing);
    home(animal, size, build, fin ? 1 : -1, 0);
    feet[at] = lerp(feet[at + 3], homeX, easedSwing);
    feet[at + 2] = lerp(feet[at + 5], homeZ, easedSwing);
    feet[at + 1] = heightAt(feet[at], feet[at + 2]);
    feet[at + 6] = Math.min(swing, 0.999);
  }
}

/* WHAT IT DOES WHERE IT STANDS. A male fiddler waves in bouts: the claw goes out and up, stays there a moment, and
   comes back before his mouth, some fifteen times a minute; every crab that feeds picks at the ground with a small
   claw. A hermit that is left alone draws its legs in. A mudskipper feeds with its head going from side to side, and
   puts up its fin at another */
function gestures(group, animal, def, build, dt, time, resting) {
  const still = animal.st === 0 && animal.v < 0.02,
    ease = (value, target, rate) => value + (target - value) * Math.min(1, dt * rate);
  if (build.boast) {
    if (animal.bout > 0) {
      animal.wave += dt / (3.1 + 1.6 * animal.r);
      if (animal.wave >= 1) {
        animal.wave -= 1;
        animal.bout = still && !resting ? animal.bout - 1 : 0;
      }
    } else if (still && !resting && animal.male && (group.show || random() < dt * 0.14)) {
      animal.bout = 4 + ((random() * 9) | 0);
      animal.wave = 0;
    }
    const up = animal.bout > 0 ? smooth(0, 0.22, animal.wave) - smooth(0.34, 0.66, animal.wave) : 0;
    animal.lifted = up;
  }
  /* a shore crab puts up both claws at what passes, now and then */
  if (build.kind === 'shore') {
    if (still && !resting && random() < dt * 0.035) animal.bout = 2.5;
    animal.bout = Math.max(0, animal.bout - dt);
    animal.raise1 = ease(animal.raise1, animal.bout > 0 ? 1 : 0, 5);
    animal.raise = ease(animal.raise, animal.raise1, 5);
  }
  animal.nip1 = ease(animal.nip1, still && !resting && Math.sin(time * 0.23 + animal.ph) > -0.4 ? 1 : 0, 3);
  animal.nip = ease(animal.nip, animal.nip1, 3);
  if (build.house) {
    animal.tuck1 = ease(animal.tuck1, still && (resting || hash(animal.seed,
      Math.floor(time / 23 + animal.r * 9)) < 0.3) ? (resting ? 0.95 : 0.7) : 0, 2.4);
    animal.tuck = ease(animal.tuck, animal.tuck1, 2.4);
  }
  if (build.fish) {
    if (still && !resting && random() < dt * 0.07) animal.bout = 1.8;
    animal.bout = Math.max(0, animal.bout - dt);
    animal.fin1 = ease(animal.fin1, animal.bout > 0 ? 1 : 0, 9);
    animal.fin = ease(animal.fin, animal.fin1, 9);
  }
}

/* THE PAINT. As the waders': a stroke through three points, along the animal, up, and to its right, in metres from
   where it stands; lift brings it toward the eye by that share of its size */
let strokes = null,
  baseOpacity = 1,
  birth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  aheadX = 1,
  aheadZ = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0;
/* The sand is painted in strokes metres long, that stand some centimetres clear of it where it is hollow: they lay over
   a crab like a wash. So all of it is drawn CLEAR metres nearer to the eye than it is and that much smaller, along the
   lines of sight: on the picture it has the same place and the same size, and stands before the paint it stands on.
   nearer: that, as a share of how far off the eye is */
const CLEAR = 0.3;
let nearer = 0;
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, lift, opacity) {
  const liftX = originX + toEyeX * lift,
    liftY = originY + toEyeY * lift,
    liftZ = originZ + toEyeZ * lift,
    keep = 1 - nearer,
    x = (along, side) => lerp(liftX + aheadX * along - aheadZ * side, cam.x, nearer),
    y = up => lerp(liftY + up, cam.y, nearer),
    z = (along, side) => lerp(liftZ + aheadZ * along + aheadX * side, cam.z, nearer);
  return put(
    strokes, x(along0, side0), y(up0), z(along0, side0), x(along1, side1), y(up1), z(along1, side1), x(along2, side2),
    y(up2), z(along2, side2), width * keep, c1, c2, shape, birth, dry, baseOpacity * opacity,
    (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}

/* A ROUND MASS (half as long, half as broad, half as deep: a back, a shell) as the eye has it: from every side and from
   above its outline is that of the mass itself, for the stroke runs across the line of sight and is as wide as the mass
   looks from there. at: its middle; the shares move and shrink the stroke within that outline: right and up on the
   picture, how long, how wide */
const view = {along: 1, side: 0, level: 1, steep: 0};
function mass(along, up, side, halfLong, halfBroad, halfDeep, right, rise, long, wide, c1, c2, shape, dry, lift,
  opacity) {
  const acrossAlong = -view.side,
    acrossSide = view.along,
    halfAcross = Math.hypot(halfLong * acrossAlong, halfBroad * acrossSide),
    halfInto = Math.hypot(halfLong * view.along, halfBroad * view.side),
    halfHigh = Math.hypot(halfDeep * view.level, halfInto * view.steep),
    /* up on the picture is up, and away from the eye when it looks down */
    upShift = rise * halfHigh * view.level,
    awayShift = -rise * halfHigh * view.steep,
    centreAlong = along + acrossAlong * right * halfAcross + view.along * awayShift,
    centreSide = side + acrossSide * right * halfAcross + view.side * awayShift,
    halfStroke = halfAcross * long;
  stroke(
    centreAlong - acrossAlong * halfStroke, up + upShift, centreSide - acrossSide * halfStroke, centreAlong,
    up + upShift + halfHigh * 0.12 * view.level,
    centreSide, centreAlong + acrossAlong * halfStroke, up + upShift, centreSide + acrossSide * halfStroke,
    2 * halfHigh * wide, c1, c2, shape,
    dry, lift, opacity
  );
}
let light = FULL_LIGHT,
  lightUnder = FULL_LIGHT;
const shade = (albedo, level) => capped([albedo[0] * light[0] * level, albedo[1] * light[1] * level,
  albedo[2] * light[2] * level]);

/* what of it lies on the ground: its shadow, and its burrow, a dark mouth with the sand it threw out beside it */
const FLAT = [0, 1, 0];
function onGround(layer, animal, build, size, show) {
  if (!animal.sc || Math.hypot(animal.x - animal.sx, animal.z - animal.sz) > 0.6) {
    const height = heightAt(animal.x, animal.z),
      normal = normalAt(animal.x, animal.z);
    animal.sa = groundAlb(animal.x, animal.z, height, normal[1]);
    animal.sc = lit(animal.sa, normal, 0, height, 0.72);
    animal.sn = normal;
    animal.sx = animal.x;
    animal.sz = animal.z;
  } else if (day) animal.sc = lit(animal.sa, animal.sn, 0, animal.y, 0.72); /* its light changes where it stands */
  const lying = (x, z, dx, dz, width, colour, lift, opacity, seed) => {
    const spot = (u, v) => [
      lerp(u, cam.x, nearer), lerp(heightAt(u, v) + lift, cam.y, nearer), lerp(v, cam.z, nearer)
    ];
    const index = put(
      layer, ...spot(x - dx, z - dz), ...spot(x, z), ...spot(x + dx, z + dz), width * (1 - nearer), colour, colour, 4,
      birth, 0.3, opacity, (animal.seed + seed) % 1
    );
    lie(layer, index, animal.sn || FLAT);
  };
  const out = (1 - animal.hid) * (day ? uniforms.uCast.value.y : 1),
    reach = size * 0.24;
  lying(
    animal.x - SUNH[0] * size * 0.12, animal.z - SUNH[2] * size * 0.12, -Math.sin(animal.h) * reach,
    Math.cos(animal.h) * reach, size * 0.52, animal.sc, 0.007,
    0.75 * out * animal.sv * show, 0.3
  );
  if (!build.hole || show < 0.05) return;
  if (!animal.pit || day) {
    const height = heightAt(animal.hx, animal.hz),
      normal = normalAt(animal.hx, animal.hz),
      ground = groundAlb(animal.hx, animal.hz, height, normal[1]),
      seen = shadeAt(animal.hx, animal.hz);
    animal.pit = [
      lit(times(ground, 0.16), normal, seen * 0.2, height), lit(times(ground, 0.8), normal, seen, height),
      hash(animal.seed, 41) * TAU
    ];
  }
  const [mouth, heap, turn] = animal.pit,
    wide = build.hole * size,
    alongX = Math.cos(turn),
    alongZ = Math.sin(turn);
  for (let k = 0; k < 2; k++)
    lying(
      animal.hx + (alongX * (1.7 + k * 0.9) - alongZ * (k - 0.5)) * wide,
      animal.hz + (alongZ * (1.7 + k * 0.9) + alongX * (k - 0.5)) * wide, alongX * wide,
      alongZ * wide, wide * 1.3, heap, 0.004, 0.5 * show, 0.5 + k * 0.11
    );
  lying(animal.hx, animal.hz, alongX * wide * 0.8, alongZ * wide * 0.8, wide * 1.25, mouth, 0.006, 0.95 * show, 0.7);
}

/* THE GROUND THEY LIVE ON. The strokes of the land are metres long, and through the lens that shows a crab there was
   nothing on the sand but the crab. So each group has a bed of small marks, laid once by dice of its own place: ripples
   of the sand, or a wet shine on mud; grit, bits of shell, what the tide left; the tracks they made, and round the door
   of one that sieves its food the little balls it dropped, in rays. The marks do not move. Each comes in softly as it
   stands larger on the picture, so that from the eye's own height none is there. How many of each to a square metre
   (balls, tracks: to an animal). ripples: how long, in metres */
const BED = {
  ghost: {ripples: 5, long: 0.55, grit: 9, shells: 1.1, weed: 0.5, wet: 0, tracks: 2, balls: 9},
  fiddler: {ripples: 2, long: 0.22, grit: 12, shells: 0.5, weed: 0.3, wet: 2.4, tracks: 0, balls: 24},
  shore: {ripples: 4, long: 0.4, grit: 12, shells: 1.6, weed: 3, wet: 0.5, tracks: 1, balls: 0},
  hermit: {ripples: 11, long: 0.34, grit: 22, shells: 3, weed: 1, wet: 0, tracks: 1, balls: 0},
  skipper: {ripples: 2, long: 0.3, grit: 5, shells: 0.8, weed: 0.4, wet: 3, tracks: 2, balls: 0}
};
const SHELLS = [[0.86, 0.82, 0.72], [0.8, 0.62, 0.52], [0.24, 0.22, 0.27], [0.92, 0.9, 0.86]],
  WEED = [[0.16, 0.13, 0.06], [0.24, 0.17, 0.08], [0.13, 0.17, 0.06]],
  GRIT = [[0.3, 0.27, 0.24], [0.62, 0.57, 0.5], [0.45, 0.36, 0.28]],
  PATCH = 0.9, /* marks are kept by squares so wide, those out of the picture are passed over as one */
  beds = new WeakMap();
function bedOf(group, def, build) {
  const plan = BED[build.kind],
    R = mkRng((Math.floor(group.x * 97) ^ Math.floor(group.z * 131)) + 11),
    from = (a, b) => a + (b - a) * R(),
    pick = list => list[Math.floor(R() * list.length)],
    patches = new Map(),
    reach = group.rad * 1.2 + 0.4;
  /* kind: 0 lies on the ground, soft; 1 stands on it and has edges. big: what of it shows, in metres; the colour is a
     share of the ground's own (tone), or one of its own; shine: how much of the sky it gives back */
  const mark = (kind, x, z, angle, length, width, how) => {
    const y = heightAt(x, z);
    if (y < SEA + 0.015) return;
    const normal = normalAt(x, z),
      ground = groundAlb(x, z, y, normal[1]);
    /* where grass begins there are no ripples, and no track is seen */
    if (!kind && ground[1] > ground[0]) return;
    const key = Math.floor(x / PATCH) * 4096 + Math.floor(z / PATCH);
    if (!patches.has(key)) patches.set(key, {
      x: (Math.floor(x / PATCH) + 0.5) * PATCH, y, z: (Math.floor(z / PATCH) + 0.5) * PATCH, marks: []
    });
    patches.get(key).marks.push({
      kind, x, y, z, normal, dx: Math.cos(angle) * length * 0.5, dz: Math.sin(angle) * length * 0.5, length, width,
      bend: how.bend || 0, up: how.up || 0, shape: how.shape || (kind ? 2 : 4), opacity: how.opacity || 1,
      big: how.big || Math.max(width, length * 0.4), albedo: how.albedo || times(ground, how.tone || 1),
      shine: how.shine || 0, seed: R(), colour: null
    });
  };
  /* along the water's edge, where a mark lies with it */
  const middle = normalAt(group.x, group.z),
    edge = Math.atan2(middle[0], -middle[2]);
  const scatter = (often, lay) => {
    for (let n = Math.min(often * Math.PI * reach * reach, 900); n > R(); n--) {
      const angle = R() * TAU,
        off = Math.sqrt(R()) * reach;
      lay(group.x + Math.cos(angle) * off, group.z + Math.sin(angle) * off);
    }
  };
  scatter(plan.ripples, (x, z) => {
    const long = plan.long * from(0.6, 1.5),
      way = edge + from(-0.22, 0.22),
      wide = long * from(0.09, 0.16),
      bend = from(-0.05, 0.05);
    /* the lee side in its own shade, and the crest beside it */
    mark(0, x, z, way, long, wide, {tone: 0.84, opacity: 0.5, bend});
    mark(0, x - Math.sin(way) * wide * 0.8, z + Math.cos(way) * wide * 0.8, way + 0.02, long * 0.9, wide * 0.8,
      {tone: 1.12, opacity: 0.38, bend});
  });
  scatter(plan.wet, (x, z) => mark(0, x, z, edge + from(-0.3, 0.3), plan.long * from(0.8, 2), plan.long * from(0.2, 0.5),
    {tone: 0.8, shine: from(0.25, 0.5), opacity: 0.55, bend: from(-0.1, 0.1)}));
  scatter(plan.grit, (x, z) => {
    const size = def.size * from(0.03, 0.085);
    mark(1, x, z, R() * TAU, size * 1.5, size, {albedo: pick(GRIT), up: 0.25, big: size, opacity: 0.9});
  });
  scatter(plan.shells, (x, z) => {
    const size = from(0.012, 0.03),
      angle = R() * TAU,
      colour = times(pick(SHELLS), from(0.8, 1));
    mark(0, x - SUNH[0] * size * 0.3, z - SUNH[2] * size * 0.3, angle, size * 1.5, size * 0.9, {tone: 0.6, big: size});
    mark(1, x, z, angle, size * 1.3, size, {albedo: colour, up: 0.3, big: size});
    mark(1, x, z, angle, size * 1.05, size * 0.3, {albedo: times(colour, 0.74), up: 0.42, big: size, opacity: 0.7});
  });
  scatter(plan.weed * 0.3, (x, z) => {
    const colour = pick(WEED),
      turn = edge + from(-0.5, 0.5);
    for (let n = 3 + R() * 5; n > 0; n--) {
      const long = from(0.05, 0.16);
      mark(1, x + from(-0.07, 0.07), z + from(-0.07, 0.07), turn + from(-0.7, 0.7), long, from(0.005, 0.011), {
        albedo: times(colour, from(0.8, 1.3)), up: 0.6, bend: from(-0.35, 0.35), shape: 1, big: long * 0.25
      });
    }
  });
  for (const animal of group.list) {
    const doorX = animal.hx,
      doorZ = animal.hz;
    /* what a crab sieved: rows of balls, from the door outward, each row as far as it went that time */
    for (let k = 0, rays = 3 + Math.floor(R() * 3), turn = R() * TAU; k < plan.balls; k++) {
      const off = (0.35 + ((k / rays) | 0) * from(0.16, 0.3) + from(0, 0.12)) * def.size * 1.5,
        angle = turn + ((k % rays) / rays) * 4.6 + from(-0.13, 0.13),
        ball = build.kind === 'fiddler' ? from(0.0045, 0.0075) : from(0.008, 0.014);
      mark(1, doorX + Math.cos(angle) * off, doorZ + Math.sin(angle) * off, R() * TAU, ball * 1.25, ball,
        {tone: from(0.95, 1.35), up: 0.5, big: ball, opacity: 0.95});
    }
    /* its tracks: a row of pricks on either side; one that drags a shell, or its belly, leaves a furrow between them */
    for (let track = 0; track < plan.tracks; track++) {
      let x = doorX,
        z = doorZ,
        way = R() * TAU,
        bend = from(-0.12, 0.12);
      const pace = def.size * 0.3,
        wide = def.size * (build.fish ? 0.14 : build.foot * 0.85),
        steps = from(10, 26);
      for (let k = 0; k < steps; k++) {
        bend = lerp(bend, from(-0.2, 0.2), 0.2);
        way += bend;
        x += Math.cos(way) * pace;
        z += Math.sin(way) * pace;
        for (const side of [-1, 1])
          for (let foot = 0; foot < (build.fish || build.house ? 1 : 2); foot++) {
            const out = side * wide * (1 - foot * 0.3) + from(-0.03, 0.03) * def.size,
              on = (foot * 0.5 + from(-0.12, 0.12)) * pace;
            mark(0, x - Math.sin(way) * out + Math.cos(way) * on, z + Math.cos(way) * out + Math.sin(way) * on,
              way + side * 0.7, def.size * 0.1, def.size * 0.05, {tone: 0.66, opacity: 0.6, big: def.size * 0.07});
          }
        if (build.fish || build.house) mark(0, x, z, way, pace * 1.3, def.size * (build.house ? 0.16 : 0.07),
          {tone: 0.8, opacity: 0.45, big: def.size * 0.1});
      }
    }
  }
  return [...patches.values()];
}
/* the marks of the bed that are in the picture, into the two layers: before the animals themselves */
export function groundBed(softLayer, layer, opacity, birthSecond, group, def) {
  const build = crawlFrame(def),
    lens = 0.4663 / Math.tan((cam.fov * PI) / 360),
    away = Math.hypot(group.x - cam.x, group.z - cam.z);
  /* too far off for the largest of them, or not begun yet */
  if (group.show || !group.list[0].ft || (0.045 * lens) / Math.max(away - group.rad * 1.2, 1) < 0.003) return;
  if (!beds.has(group)) beds.set(group, bedOf(group, def, build));
  const aheadX = Math.sin(cam.yaw) * Math.cos(cam.pitch),
    aheadY = Math.sin(cam.pitch),
    aheadZ = -Math.cos(cam.yaw) * Math.cos(cam.pitch),
    wide = Math.tan((cam.fov * PI) / 360) * 2.4; /* half the picture's height, and out to its corners */
  for (const patch of beds.get(group)) {
    const px = patch.x - cam.x,
      py = patch.y - cam.y,
      pz = patch.z - cam.z,
      ahead = px * aheadX + py * aheadY + pz * aheadZ;
    if (ahead < -PATCH) continue;
    if (Math.hypot(px - aheadX * ahead, py - aheadY * ahead, pz - aheadZ * ahead) > ahead * wide + PATCH * 1.6) continue;
    for (const mark of patch.marks) {
      const vx = cam.x - mark.x,
        vy = cam.y - mark.y,
        vz = cam.z - mark.z,
        dist = Math.hypot(vx, vy, vz) || 1,
        /* what lies flat is seen from its edge by a low eye: a thread of light, that would sparkle */
        big = mark.kind ? mark.big : Math.min(mark.big, (mark.width * 2 * vy) / dist),
        show = opacity * mark.opacity * smooth(0.0035, 0.009, (big * lens) / dist);
      if (show < 0.01) continue;
      if (!mark.colour || day) {
        const colour = lit(mark.albedo, mark.kind ? [SUNH[0] * 0.4, 0.8, SUNH[2] * 0.4] : mark.normal,
          shadeAt(mark.x, mark.z), mark.y).slice(0, 3);
        mark.colour = capped(mark.shine ? mix3(colour, LIGHT.sky[0], mark.shine) : colour);
      }
      const near = Math.min(CLEAR / dist, 0.12),
        keep = 1 - near,
        rise = mark.y + (mark.kind ? mark.up * mark.width : 0.003),
        /* it bends aside at its middle */
        sideX = -mark.dz * mark.bend,
        sideZ = mark.dx * mark.bend,
        index = put(
          mark.kind ? layer : softLayer,
          mark.x - mark.dx + vx * near, rise + vy * near, mark.z - mark.dz + vz * near,
          mark.x + sideX + vx * near, rise + vy * near, mark.z + sideZ + vz * near,
          mark.x + mark.dx + vx * near, rise + vy * near, mark.z + mark.dz + vz * near,
          mark.width * keep, mark.colour, mark.colour, mark.shape, birthSecond, 0.3, show, mark.seed
        );
      if (!mark.kind) lie(softLayer, index, mark.normal);
    }
  }
}

/* one leg or arm, in two parts: from the body up to the knee, and down to the foot, thinner. All six in metres */
function limb(a0, u0, s0, a1, u1, s1, a2, u2, s2, width, colour, tipColour, lift, opacity) {
  stroke(a0, u0, s0, (a0 + a1) * 0.5, (u0 + u1) * 0.5 + width * 0.3, (s0 + s1) * 0.5, a1, u1, s1, width * 1.25, colour,
    colour, 0, 0.25, lift, opacity);
  stroke(
    a1, u1, s1, (a1 + a2) * 0.5 + (a1 - a0) * 0.06, (u1 + u2) * 0.5 + (u1 - u2) * 0.08,
    (s1 + s2) * 0.5 + (s1 - s0) * 0.1, a2, u2, s2, width * 0.85,
    colour, tipColour, 1, 0.25, lift, opacity
  );
}

/* size: how large it is; share of the picture's height is what decides how much of it is painted: legs from 5 px,
   claws and eyes from 9, the marks of its back from 25 */
export function crawler(layer, groundLayer, opacity, birthSecond, animal, def, time) {
  const size = def.size * animal.s,
    build = crawlFrame(def),
    vx = cam.x - animal.x,
    vy = cam.y - animal.by - size * 0.15,
    vz = cam.z - animal.z,
    dist = Math.hypot(vx, vy, vz) || 1,
    flatDist = Math.hypot(vx, vz) || 1,
    onPicture = ((size / dist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    shown = smooth(0.0022, 0.0036, onPicture);
  if (shown <= 0) return;
  birth = birthSecond;
  nearer = Math.min(CLEAR / dist, 0.12);
  onGround(groundLayer, animal, build, size, opacity * shown);
  strokes = layer;
  baseOpacity = opacity * shown * (1 - smooth(0.25, 1, animal.hid));
  if (baseOpacity <= 0.004) return;
  strokeSeed = animal.seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  originX = animal.x;
  originY = animal.by - smooth(0, 1, animal.hid) * (build.cy + build.ch * 0.4) * size;
  originZ = animal.z;
  toEyeX = (vx / dist) * size;
  toEyeY = (vy / dist) * size;
  toEyeZ = (vz / dist) * size;
  view.along = (aheadX * vx + aheadZ * vz) / flatDist;
  view.side = (-aheadZ * vx + aheadX * vz) / flatDist;
  view.level = flatDist / dist;
  view.steep = vy / dist;
  light = lit(FULL_LIGHT, [SUNH[0] * 0.4, 0.75, SUNH[2] * 0.4], animal.sv, animal.by, 0.9);
  lightUnder = lit(FULL_LIGHT, [-SUNH[0] * 0.5, 0.05, -SUNH[2] * 0.5], animal.sv * 0.25, animal.by);
  /* the side it turns to the eye, in the sun or away from it */
  const sunward = 0.5 + 0.5 * ((vx * SUNH[0] + vz * SUNH[2]) / flatDist),
    near = lerp(0.72, 1.02, sunward);
  if (build.fish) skipper(animal, def, size, near, onPicture, time);
  else crab(animal, def, build, size, near, onPicture, time);
}

function crab(animal, def, build, size, near, onPicture, time) {
  const legsShow = smooth(0.0035, 0.007, onPicture),
    partsShow = smooth(0.01, 0.018, onPicture),
    marksShow = smooth(0.03, 0.055, onPicture),
    fineShow = smooth(0.075, 0.13, onPicture),
    tuck = animal.tuck || 0,
    /* it sinks a little on its legs where it stands and feeds, and rises as it runs */
    carry = (build.cy * (1 - 0.35 * tuck) + 0.018 * Math.sin(animal.cycle * TAU * 2) * smooth(0, build.pace,
      animal.v)) * size,
    legColour = shade(def.legs, near * 0.92),
    farColour = shade(def.legs, 0.62),
    tipColour = shade(mix3(def.legs, def.back2, 0.5), near * 0.8),
    feet = animal.ft,
    legs = build.pairs * 2;
  if (legsShow > 0)
    for (let leg = 0; leg < legs; leg++) {
      const at = leg * LEG,
        side = leg % 2 ? 1 : -1,
        row = build.pairs > 1 ? ((leg >> 1) / (build.pairs - 1)) * 2 - 1 : 0,
        footDx = feet[at] - animal.x,
        footDz = feet[at + 2] - animal.z,
        swing = feet[at + 6],
        raised = swing < 1 ? Math.sin(PI * swing) * 0.075 * size : 0,
        hipAlong = (build.fore * 0.5 - row * build.cl * 0.62) * size,
        hipSide = side * build.cw * 0.72 * size,
        footAlong = lerp(footDx * aheadX + footDz * aheadZ, hipAlong + 0.03 * size, tuck),
        footSide = lerp(-footDx * aheadZ + footDz * aheadX, hipSide * 1.25, tuck),
        footUp = feet[at + 1] - animal.by + raised + 0.004,
        kneeUp = lerp(build.knee * size + raised * 0.6, carry * 0.8, tuck),
        nearer = side * view.side > -0.15;
      strokeIndex = 40 + leg * 3;
      limb(
        hipAlong, carry - build.ch * 0.12 * size, hipSide, lerp(hipAlong, footAlong, build.kneeOut * 0.9), kneeUp,
        lerp(hipSide, footSide, build.kneeOut * 0.62),
        footAlong, footUp, footSide, build.lw * size, nearer ? legColour : farColour, nearer ? tipColour : farColour,
        0, legsShow
      );
    }
  strokeIndex = 0;
  if (build.house) return hermit(animal, def, build, size, near, carry, tuck, partsShow, marksShow, fineShow, time);
  const cl = build.cl * size,
    cw = build.cw * size,
    ch = build.ch * size * 0.5,
    back = shade(def.col, near),
    top = shade(def.col, 1.16),
    under = shade(mix3(def.col, def.claw, 0.35), near * 0.55),
    marks = shade(def.back2, near);
  /* the back: the whole of it, its underside in shade below, the light on top */
  mass(0, carry, 0, cl, cw, ch, 0, 0, 0.8, 1.06, back, back, 0, 0.2, 0.02, 1);
  mass(0, carry, 0, cl, cw, ch, 0, -0.42, 0.84, 0.62, under, under, 2, 0.25, 0.03, partsShow * 0.9);
  mass(0, carry, 0, cl, cw, ch, 0, 0.12, 1.02, 1, back, back, 2, 0.25, 0.04, 1);
  mass(0, carry, 0, cl, cw, ch, 0.05, 0.45, 0.72, 0.42, top, top, 2, 0.4, 0.05, partsShow * 0.8);
  if (marksShow > 0) {
    /* the grooves of the back, an H, and what is on either side of it, lying on the back where the eye has them */
    const onBack = carry + ch * 0.85,
      seenFrom = smooth(0.05, 0.3, view.steep);
    for (const side of [-1, 1]) {
      stroke(
        cl * 0.5, onBack, side * cw * 0.26, 0, onBack + ch * 0.12, side * cw * 0.2, -cl * 0.6, onBack,
        side * cw * 0.34, 0.034 * size, marks, marks, 1, 0.4, 0.09,
        marksShow * 0.8 * seenFrom
      );
      stroke(
        cl * 0.35, onBack, side * cw * 0.5, cl * 0.1, onBack, side * cw * 0.66, -cl * 0.35, onBack, side * cw * 0.62,
        0.06 * size, marks, back, 2, 0.6, 0.08,
        marksShow * 0.55 * seenFrom
      );
    }
    stroke(-cl * 0.05, onBack, -cw * 0.2, -cl * 0.12, onBack, 0, -cl * 0.05, onBack, cw * 0.2, 0.03 * size, marks,
      marks, 1, 0.4, 0.09, marksShow * 0.7 * seenFrom);
  }
  /* seen from before: the face, under the edge of the back */
  const before = smooth(0.1, 0.6, view.along);
  if (partsShow * before > 0)
    stroke(
      cl * 0.92, carry - ch * 0.35, -cw * 0.5, cl, carry - ch * 0.4, 0, cl * 0.92, carry - ch * 0.35, cw * 0.5,
      ch * 0.9, under, under, 2, 0.3, 0.05, partsShow * before * 0.8
    );
  eyes(def, build, size, near, cl, carry + ch * 0.55, partsShow, fineShow);
  claws(animal, def, build, size, near, cl, cw, carry, partsShow, time);
}
function eyes(def, build, size, near, along, up, partsShow, fineShow) {
  if (partsShow <= 0) return;
  strokeIndex = 100;
  const stem = shade(mix3(def.col, def.claw, 0.4), near),
    dark = shade(def.eye || DARK, 1),
    glint = shade([0.75, 0.78, 0.8], 1);
  for (const side of [-1, 1]) {
    const foot = side * build.gap * size,
      head = foot * 1.35,
      topUp = up + build.stalk * size,
      eye = build.eye * size;
    stroke(along * 0.78, up - 0.02 * size, foot, along * 0.86, (up + topUp) * 0.5, (foot + head) * 0.5, along * 0.9,
      topUp, head, 0.022 * size, stem, stem, 0, 0.2, 0.06, partsShow);
    /* a club of an eye, higher than it is wide */
    stroke(along * 0.89, topUp - eye * 1.1, head, along * 0.9, topUp, head, along * 0.91, topUp + eye * 1.3, head,
      eye * 1.9, dark, dark, 2, 0.1, 0.08, partsShow);
    if (fineShow > 0)
      stroke(
        along * 0.9 + eye * 0.2, topUp + eye * 0.3, head, along * 0.9 + eye * 0.2, topUp + eye * 0.5, head,
        along * 0.9 + eye * 0.2, topUp + eye * 0.8, head, eye * 0.6, glint, glint, 3, 0.1,
        0.1, fineShow * 0.8
      );
    /* horns: the point that a grown horned ghost crab has above each eye */
    if (def.horn && fineShow > 0)
      stroke(along * 0.9, topUp + eye, head, along * 0.9, topUp + eye * 2.6, head * 1.04, along * 0.9,
        topUp + eye * 4.2, head * 1.08, 0.014 * size, stem, stem, 1, 0.2, 0.08, fineShow);
  }
}
/* a claw: the arm, the hand, and two fingers. from the wrist toward the tip; broad: how broad the hand is; open: how
   far the fingers stand apart; hand: how much of its length is hand, the rest is fingers; apart: the way from the lower
   finger to the upper one, across the claw */
const UPWARD = [0, 1, 0];
function claw(shoulder, wrist, tip, broad, open, colour, fingerColour, darkColour, armWidth, lift, show, hand, apart) {
  const at = (t, off = 0) => [
      lerp(wrist[0], tip[0], t) + apart[0] * off * broad, lerp(wrist[1], tip[1], t) + apart[1] * off * broad,
      lerp(wrist[2], tip[2], t) + apart[2] * off * broad
    ],
    palm = at(hand),
    middle = at(hand * 0.43);
  stroke(
    shoulder[0], shoulder[1], shoulder[2], (shoulder[0] + wrist[0]) * 0.5,
    (shoulder[1] + wrist[1]) * 0.5 + armWidth * 0.4, (shoulder[2] + wrist[2]) * 0.56, wrist[0], wrist[1],
    wrist[2], armWidth, darkColour, colour, 0, 0.25, lift - 0.01, show
  );
  const back = at(-0.06);
  stroke(back[0], back[1], back[2], middle[0], middle[1], middle[2], palm[0], palm[1], palm[2], broad * 1.15, colour,
    colour, 2, 0.1, lift, show);
  const shadeRoot = at(-0.06, -0.22),
    shadeMiddle = at(hand * 0.43, -0.3),
    shadeEnd = at(hand, -0.2);
  stroke(shadeRoot[0], shadeRoot[1], shadeRoot[2], shadeMiddle[0], shadeMiddle[1], shadeMiddle[2], shadeEnd[0],
    shadeEnd[1], shadeEnd[2], broad * 0.4, darkColour, darkColour, 2, 0.3, lift + 0.01, show * 0.7);
  const bend = lerp(hand, 1, 0.55);
  for (const upper of [1, 0]) {
    const knuckle = at(hand * 0.79, upper ? 0.24 : -0.2),
      knee = at(bend, upper ? 0.3 + open * 0.5 : -0.28),
      end = at(1, upper ? open * 0.35 : -0.02);
    stroke(knuckle[0], knuckle[1], knuckle[2], knee[0], knee[1], knee[2], end[0], end[1], end[2],
      broad * (upper ? 0.42 : 0.36), colour, fingerColour, 1, 0.2, lift + (upper ? 0.01 : 0.005), show);
  }
}
function claws(animal, def, build, size, near, cl, cw, carry, show, time) {
  if (show <= 0) return;
  const colour = shade(def.claw, near * 1.04),
    finger = shade(def.tip || times(def.claw, 1.1), near * 1.06),
    dark = shade(times(def.claw, 0.66), near * 0.85),
    raise = animal.raise || 0,
    /* picking at the ground: one hand after the other goes down and to the mouth */
    pick = animal.nip * (0.5 + 0.5 * Math.sin(time * 7.2 + animal.ph * 3));
  for (const side of [-1, 1]) {
    strokeIndex = 120 + (side + 1) * 6;
    const mighty = build.boast && animal.male && side === animal.big,
      length = (mighty ? build.boast : build.claws[side === animal.big ? 0 : 1]) * size,
      shoulder = [cl * 0.7, carry - build.ch * 0.1 * size, side * cw * 0.7];
    if (mighty) {
      /* before the face, across it; waving, out to the side and up, over the eyes */
      const up = animal.lifted,
        swing = Math.sin(PI * up) * 0.1 * size,
        wrist = [lerp(cl * 1.15, cl * 1.0, up), carry + lerp(-0.02, 0.1, up) * size, side * lerp(cw * 1.02, cw * 1.35,
          up)],
        /* held level across the face; up and out as it waves. Its two fingers part in the plane it is lifted in */
        aim = [lerp(0.2, 0.12, up), lerp(-0.02, 0.62, up), side * lerp(-0.97, 0.42, up)],
        scale = length / Math.hypot(aim[0], aim[1], aim[2]),
        spread = Math.hypot(aim[1], aim[2]);
      claw(
        shoulder, wrist, [wrist[0] + aim[0] * scale + swing, Math.max(wrist[1] + aim[1] * scale, 0.02 * size),
          wrist[2] + aim[2] * scale + side * swing], length * build.clawW, 0.85, colour, finger,
        dark, 0.075 * size, 0.1, show, 0.44, [0, (-side * aim[2]) / spread, (side * aim[1]) / spread]
      );
      continue;
    }
    const alternate = side > 0 ? pick : animal.nip * 1 - pick,
      wrist = [cl * 1.0 + 0.07 * size, lerp(carry + 0.02 * size, carry + 0.09 * size, raise), side * lerp(cw * 0.95,
        cw * 1.25, raise)],
      down = lerp(0.03 * size + (1 - alternate) * 0.05 * size, carry + 0.26 * size, raise),
      tip = [wrist[0] + length * 0.62, down, side * lerp(cw * 0.95 - length * 0.55, cw * 1.35, raise)];
    claw(shoulder, wrist, tip, length * build.clawW, 0.25 + 0.6 * raise, colour, finger, dark, 0.06 * size, 0.07, show,
      0.56, UPWARD);
  }
}
/* THE SHELL of a turban snail: a great last whorl, and behind it the spire, three smaller ones each on the one before,
   leaning back and to its right. A whorl: how far along the way to the point its middle is, how large it is, in shares
   of the great one, and where on it the edge of the one below lies. HOUSES: two more pairs of colours (the shell, its
   bands) beside the kind's own */
const SPIRE = [-0.79, 0.5, 0.35],
  WHORLS = [[0, 1, 0], [0.8, 0.62, 0.02], [1.24, 0.36, 0.12], [1.5, 0.18, 0.2]],
  HOUSES = [[[0.34, 0.38, 0.24], [0.13, 0.12, 0.08]], [[0.52, 0.27, 0.17], [0.8, 0.68, 0.5]]];
/* a line round a whorl as the eye has it, half a ring about the way to the point: t is how far up its whorl it runs,
   wound a little, as the seam of a snail is */
function ring(centre, radius, t, width, colour, shape, dry, lift, opacity) {
  const eyeAlong = view.along * view.level,
    eyeUp = view.steep,
    eyeSide = view.side * view.level,
    [axisAlong, axisUp, axisSide] = SPIRE,
    facing = axisAlong * eyeAlong + axisUp * eyeUp + axisSide * eyeSide,
    turned = Math.sqrt(Math.max(0.02, 1 - facing * facing)),
    round = radius * Math.sqrt(1 - t * t),
    acrossAlong = ((axisUp * eyeSide - axisSide * eyeUp) / turned) * round,
    acrossUp = ((axisSide * eyeAlong - axisAlong * eyeSide) / turned) * round,
    acrossSide = ((axisAlong * eyeUp - axisUp * eyeAlong) / turned) * round,
    bulge = (along, eye) => ((eye - along * facing) / turned - eye * turned) * round,
    at = (share, wound) => [
      centre[0] + axisAlong * radius * (t + wound) + acrossAlong * share,
      centre[1] + axisUp * radius * (t + wound) + acrossUp * share,
      centre[2] + axisSide * radius * (t + wound) + acrossSide * share
    ],
    start = at(-1, -0.07),
    middle = at(0, 0),
    end = at(1, 0.07);
  stroke(start[0], start[1], start[2], middle[0] + bulge(axisAlong, eyeAlong), middle[1] + bulge(axisUp, eyeUp),
    middle[2] + bulge(axisSide, eyeSide), end[0], end[1], end[2], width, colour, colour, shape, dry, lift, opacity);
}
/* A HERMIT CRAB: the shell with its dark door, and the crab before it */
function hermit(animal, def, build, size, near, carry, tuck, show, marksShow, fineShow, time) {
  const pick = Math.floor(hash(animal.seed, 61) * 4),
    [shellColour, bandColour] = pick < 2 ? def.shell[pick] : HOUSES[pick - 2],
    radius = build.house * size,
    lean = 0.03 * Math.sin(animal.cycle * TAU) * smooth(0, 0.02, animal.v) * size,
    up = radius * 0.82 + 0.05 * size * (1 - tuck),
    along = -0.1 * size + 0.06 * size * tuck,
    body = shade(shellColour, near),
    top = shade(shellColour, 1.2),
    under = shade(shellColour, near * 0.55),
    band = shade(bandColour, near * 0.95),
    seam = shade(times(mix3(shellColour, bandColour, 0.4), 0.4), near),
    lip = shade(mix3(shellColour, [0.86, 0.8, 0.7], 0.6), near),
    skin = shade(def.col, near),
    door = shade(DARK, 1);
  /* the crab before its door: its front, eyes and claws, drawn in as it hides */
  const out = 1 - tuck,
    front = along + radius * lerp(0.5, 1.05, out);
  if (show > 0) {
    strokeIndex = 60;
    mass(front, carry, 0, 0.13 * size, 0.1 * size, 0.07 * size, 0, 0, 0.95, 1.1, skin, skin, 2, 0.2, 0.01, show);
    if (out > 0.02) {
      const saved = baseOpacity;
      baseOpacity *= smooth(0.05, 0.5, out);
      eyes(def, build, size, near, front + 0.12 * size, carry + 0.03 * size, show, fineShow);
      baseOpacity = saved;
    }
    const colour = shade(def.claw, near),
      finger = shade(def.tip, near),
      dark = shade(times(def.claw, 0.6), near * 0.85),
      picking = animal.nip * (0.5 + 0.5 * Math.sin(time * 5 + animal.ph * 3));
    for (const side of [-1, 1]) {
      strokeIndex = 120 + (side + 1) * 6;
      const length = build.claws[side < 0 ? 1 : 0] * size,
        wrist = [front + 0.08 * size * out, carry - 0.01 * size, side * (0.13 - 0.05 * tuck) * size];
      claw(
        [front, carry, side * 0.07 * size], wrist, [wrist[0] + length * 0.7 * lerp(0.4, 1, out),
          0.035 * size + picking * (side > 0 ? 0.06 : 0.02) * size, side * 0.05 * size], length * build.clawW, 0.2,
        colour, finger, dark, 0.07 * size, 0.04, show, 0.56, UPWARD
      );
    }
  }
  strokeIndex = 0;
  /* the spire first, from its point, then the great whorl over it; each has its light side up, and the dark seam where
     the next one lies on it */
  for (let whorl = 3; whorl >= 0; whorl--) {
    const [way, share, edge] = WHORLS[whorl],
      round = radius * share,
      centre = [along + SPIRE[0] * way * radius, up + lean + SPIRE[1] * way * radius, SPIRE[2] * way * radius],
      lift = 0.01 - whorl * 0.012;
    strokeIndex = whorl * 4;
    mass(centre[0], centre[1], centre[2], round, round, round, 0, 0, 1, 1.02, body, body, 3, 0, lift, 1);
    if (whorl < 3) mass(centre[0], centre[1], centre[2], round, round, round, -0.05, 0.42, 0.72, 0.4, top, top, 2, 0.4,
      lift + 0.004, show * 0.7);
    if (whorl > 0) ring(centre, round, edge, radius * (0.13 - 0.02 * whorl), seam, 2, 0.2, 0.024, show * 0.95);
  }
  strokeIndex = 16;
  const great = [along, up + lean, 0];
  mass(great[0], great[1], great[2], radius, radius, radius, 0, -0.55, 0.68, 0.46, under, under, 2, 0.5, 0.013,
    show * 0.75);
  if (marksShow > 0)
    for (let k = 0; k < 2; k++)
      ring(great, radius, 0.3 - k * 0.4, radius * (0.1 + k * 0.05), band, 2, 0.5, 0.018, marksShow * 0.7);
  /* the door, low before it, dark within its pale lip */
  if (show > 0) {
    const doorAlong = along + radius * 0.66,
      doorUp = up + lean - radius * 0.34;
    mass(doorAlong, doorUp, 0, radius * 0.36, radius * 0.62, radius * 0.56, 0, 0, 1, 1, lip, lip, 3, 0.2, 0.02, show);
    mass(doorAlong + radius * 0.08, doorUp - radius * 0.04, 0, radius * 0.27, radius * 0.5, radius * 0.45, 0, 0, 1, 1,
      door, door, 3, 0.2, 0.026, show);
  }
}
/* A MUDSKIPPER: a blunt head with the eyes on top of it, a body that tapers to the tail and is laid on the mud, two
   arms of fins, and on its back a first fin like a sail, folded unless it shows it, and a long low second one */
function skipper(animal, def, size, near, onPicture, time) {
  const partsShow = smooth(0.012, 0.022, onPicture),
    marksShow = smooth(0.035, 0.065, onPicture),
    fineShow = smooth(0.08, 0.14, onPicture),
    feeding = animal.nip,
    /* the head goes from side to side over the mud, and the tail lies as it was drawn after the body */
    sweep = Math.sin(time * 2.6 + animal.ph) * 0.1 * feeding,
    trail = clamp(wrapAngle(animal.tail - animal.h), -0.9, 0.9),
    heave = animal.st === 1 ? Math.sin(PI * clamp(animal.cycle / PULL, 0, 1)) : 0,
    point = (t, up) => {
      /* t along the fish: .42 the nose, -.58 the end of its tail */
      const back = Math.max(0, -t),
        fore = Math.max(0, t - 0.05);
      return [
        (t - back * (1 - Math.cos(trail)) * 0.6) * size, (up + Math.max(0,
          t + 0.1) * (0.1 + 0.16 * heave - 0.05 * feeding)) * size,
        (fore * sweep * 2.4 - back * Math.sin(trail) * 1.1 - back * back * 0.25 * Math.sin(animal.ph)) * size
      ];
    },
    along = (from, middle, to, up0, up1, up2, width, c1, c2, shape, dry, lift, opacity) => {
      const a = point(from, up0),
        b = point(middle, up1),
        c = point(to, up2);
      stroke(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], width * size, c1, c2, shape, dry, lift, opacity);
    },
    back = shade(def.col, near),
    dark = shade(def.back2, near),
    belly = shade(mix3(def.col, [0.75, 0.72, 0.62], 0.45), near * 0.85),
    top = shade(def.col, 1.2),
    blue = shade(def.blue, 1.05),
    finColour = shade(def.claw, near),
    feet = animal.ft,
    /* before or behind it, its length is a point: there it is painted as a round head */
    ends = smooth(0.75, 0.97, Math.abs(view.along));
  strokeIndex = 0;
  along(0.3, 0, -0.5, 0.085, 0.068, 0.035, 0.135, back, back, 2, 0.2, 0, 1);
  along(0.36, 0.12, -0.24, 0.1, 0.09, 0.055, 0.165, back, back, 2, 0.2, 0.01, 1);
  along(0.34, 0.05, -0.4, 0.035, 0.028, 0.02, 0.05, belly, belly, 2, 0.3, 0.02, partsShow * 0.85);
  along(-0.36, -0.48, -0.6, 0.04, 0.045, 0.05, 0.07, dark, finColour, 2, 0.4, 0, partsShow);
  const head = point(0.31, 0.1);
  mass(head[0], head[1], head[2], 0.12 * size, 0.085 * size, 0.085 * size, 0, 0, 0.95, 1.06, back, back, 2, 0.2, 0.02,
    1);
  if (ends > 0) mass(head[0], head[1], head[2], 0.09 * size, 0.088 * size, 0.088 * size, 0, -0.05, 0.75, 1, back, back,
    0, 0.2, 0.025, ends);
  along(0.3, 0, -0.4, 0.13, 0.115, 0.06, 0.03, top, top, 2, 0.4, 0.03, partsShow * 0.7);
  if (partsShow <= 0) return;
  /* the arms */
  for (const side of [-1, 1]) {
    strokeIndex = 40 + side * 6;
    const at = (side > 0 ? 1 : 0) * LEG,
      footDx = feet[at] - animal.x,
      footDz = feet[at + 2] - animal.z,
      swing = feet[at + 6],
      raised = swing < 1 ? Math.sin(PI * swing) * 0.05 * size : 0,
      footAlong = footDx * aheadX + footDz * aheadZ,
      footSide = -footDx * aheadZ + footDz * aheadX,
      footUp = feet[at + 1] - animal.by + raised + 0.003,
      colour = shade(def.legs, side * view.side > -0.15 ? near * 0.95 : 0.62),
      shoulder = point(0.13, 0.075);
    /* from the shoulder out and back to the elbow, and forward to the hand, a fin spread on the mud */
    limb(
      shoulder[0], shoulder[1], shoulder[2] + side * 0.05 * size, lerp(shoulder[0], footAlong, 0.35) - 0.03 * size,
      0.05 * size + raised, side * 0.11 * size, footAlong, footUp + 0.012 * size, footSide, 0.062 * size, colour,
      colour, 0.045, partsShow
    );
    stroke(footAlong - 0.045 * size, footUp + 0.022 * size, footSide, footAlong + 0.02 * size, footUp + 0.012 * size,
      footSide + side * 0.02 * size, footAlong + 0.085 * size, footUp, footSide + side * 0.05 * size, 0.07 * size,
      colour, finColour, 2, 0.4, 0.05, partsShow);
  }
  /* the eyes, close together on top of the head */
  strokeIndex = 60;
  for (const side of [-1, 1]) {
    const eye = point(0.33, 0.195);
    mass(eye[0], eye[1], eye[2] + side * 0.028 * size, 0.026 * size, 0.024 * size, 0.026 * size, 0, 0, 1, 1.2, dark,
      dark, 3, 0.1, 0.05, partsShow);
    if (fineShow > 0) mass(eye[0], eye[1], eye[2] + side * 0.028 * size, 0.026 * size, 0.024 * size, 0.026 * size, 0.1,
      0.3, 0.4, 0.5, top, top, 3, 0.1, 0.07, fineShow * 0.8);
  }
  /* the fins of the back */
  const sail = 0.07 + 0.16 * animal.fin;
  for (let k = 0; k < 5; k++) {
    const foot = point(0.16 - k * 0.035, 0.13),
      tip = point(0.13 - k * 0.075, 0.13 + sail * (1 - Math.abs(k - 1) * 0.12));
    stroke(foot[0], foot[1], foot[2], (foot[0] + tip[0]) * 0.5, (foot[1] + tip[1]) * 0.5, (foot[2] + tip[2]) * 0.5,
      tip[0], tip[1], tip[2], 0.042 * size, finColour, k % 2 ? blue : finColour, 2, 0.4, 0.015, partsShow);
  }
  along(-0.04, -0.2, -0.42, 0.13, 0.115 + 0.05 * animal.fin, 0.07, 0.045, finColour, finColour, 2, 0.5, 0.01,
    partsShow * 0.9);
  if (marksShow > 0) {
    /* dark saddles, and the small blue spots it is named for */
    for (let k = 0; k < 4; k++) along(0.13 - k * 0.14, 0.1 - k * 0.14, 0.06 - k * 0.14, 0.12 - k * 0.012,
      0.085 - k * 0.01, 0.05 - k * 0.005, 0.045, dark, back, 2, 0.5, 0.035, marksShow * 0.6);
    for (let k = 0; k < 11; k++) {
      const spot = point(0.36 - k * 0.07, 0.055 + 0.05 * hash(animal.seed, k + 50) * (1 - k * 0.06));
      stroke(
        spot[0] - 0.006 * size, spot[1], spot[2], spot[0], spot[1], spot[2], spot[0] + 0.006 * size, spot[1], spot[2],
        0.013 * size, blue, blue, 3, 0.1, 0.06, marksShow
      );
    }
  }
}
