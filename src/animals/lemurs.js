// LEMURS: how they go, how they sit and how they are painted. A ring-tailed lemur walks on all fours with its rump
// higher than its shoulders and its banded tail straight up, the tip bent over; it leaps on in bounds; and in the
// morning it sits upright on the ground with its knees apart and its hands on them, and holds its white belly to the
// sun. A sifaka (dances) goes over the ground on its hind legs alone, sideways, in leaps, with its arms held out.
// fauna.js calls lope and lemur for a kind with `lemur` in its line (nature.js, or a region's own file), in place of
// amble and beast (beasts.js). All sizes are in shares of the height it has when it sits upright (def.size), the
// animal's own middle at 0. The skin is painted by tubes.js, as that of the kangaroos.
import {TAU, clamp, lerp, smooth, mix3} from '../world/world.js';
import {put} from '../paint/brush.js';
import {heightAt, lit, SUNH, SUNK, cam} from '../paint/paint.js';
import {drift, liftOf} from './supple.js';
import {makeTube, begin, strip, column, fill, core, cap, mark, tint, hash} from './tubes.js';

const PI = Math.PI,
  random = Math.random,
  GRAVITY = 9.8,
  TRUNK = 0.56,
  NECK = 0.12,
  SKULL = 0.27,
  THIGH = 0.33,
  SHANK = 0.35,
  FOOT = 0.2,
  UPPER_ARM = 0.27,
  LOWER_ARM = 0.31,
  TAIL = 1.34;

/* THE POSTURES. at: how far behind its middle its hips are; hip: how high; lean: how its back rises from there; bow: how
   far the back is arched; neck and face: the way of the neck and of the nose */
const WALK = {at: -0.29, hip: 0.6, lean: -0.13, bow: 0.055, neck: 0.62, face: -0.3},
  FORAGE = {at: -0.29, hip: 0.57, lean: -0.36, bow: 0.1, neck: -0.45, face: -1.0},
  SIT = {at: -0.22, hip: 0.13, lean: 1.22, bow: 0.075, neck: 1.25, face: -0.06},
  BOUND = {at: -0.27, hip: 0.58, lean: -0.02, bow: 0.05, neck: 0.4, face: -0.2},
  DANCE = {at: -0.05, hip: 0.6, lean: 1.38, bow: 0.02, neck: 1.35, face: -0.05};

/* HOW IT GOES. stride: metres of ground a round of the four feet covers, in shares of its size; stands: how much of the
   round a foot is on the ground; from: when in the round each foot is put down (left hind, right hind, left hand, right
   hand): a monkey's walk, the hand of the other side after each foot. In a bound the hind feet come down together, then
   the hands */
const GAITS = {
  walk: {stride: 1.42, stands: 0.64, from: [0, 0.5, 0.75, 0.25], pace: 1.75, lift: 0.08},
  bound: {stride: 3, stands: 0.36, from: [0, 0.05, 0.42, 0.5], pace: 5.6, lift: 0.12}
};
const LEAP = 0.52; /* seconds a leap of a dancing sifaka takes, from one landing to the next */
const DOWN = 0.34; /* and how much of that its feet are on the ground */

/* ITS FEET stand in the world: left hind, right hind, left hand, right hand; of each where it is (x, z, y), where it was
   lifted (x, z, y), how far it is into its swing (1: it stands) and how long that takes */
const FEET = 8,
  HIND_AT = -0.27,
  HAND_AT = 0.27,
  HIND_WIDE = 0.1,
  HAND_WIDE = 0.075,
  /* sitting, its feet stand before it and apart */
  SAT_AT = 0.16,
  SAT_WIDE = 0.17;
let homeX = 0,
  homeZ = 0;
function home(animal, size, i, aheadX, aheadZ) {
  const sat = animal.sit,
    along = (i < 2 ? lerp(lerp(HIND_AT, SAT_AT, sat), 0, animal.dance) : HAND_AT) * size,
    side = (i & 1 ? 1 : -1) * (i < 2 ? lerp(HIND_WIDE, SAT_WIDE, sat) : HAND_WIDE) * size;
  homeX = animal.x + Math.cos(animal.h) * along - Math.sin(animal.h) * side + aheadX;
  homeZ = animal.z + Math.sin(animal.h) * along + Math.cos(animal.h) * side + aheadZ;
}
function raise(feet, i, seconds) {
  const at = i * FEET;
  feet[at + 3] = feet[at];
  feet[at + 4] = feet[at + 1];
  feet[at + 5] = feet[at + 2];
  feet[at + 6] = 0;
  feet[at + 7] = seconds;
}
function swing(animal, feet, size, i, share, aheadX, aheadZ) {
  const at = i * FEET,
    ease = share * share * (3 - 2 * share);
  home(animal, size, i, aheadX, aheadZ);
  feet[at] = lerp(feet[at + 3], homeX, ease);
  feet[at + 1] = lerp(feet[at + 4], homeZ, ease);
  feet[at + 2] = lerp(feet[at + 5], heightAt(homeX, homeZ), ease);
  feet[at + 6] = share;
}
function settle(animal, size) {
  const feet = (animal.paws = new Float64Array(4 * FEET));
  animal.sit = animal.sit1 = animal.sat = animal.dance = animal.dance1 = 0;
  animal.st = 0;
  const what = random();
  if (what < 0.55) {
    animal.sat = animal.sit = animal.sit1 = 1;
    if (basks(animal)) animal.h = sunward(animal);
  }
  animal.noses = !animal.sat && what < 0.85 ? 1 : 0;
  animal.nose = animal.nose1 = animal.noses;
  for (let i = 0; i < 4; i++) {
    home(animal, size, i, 0, 0);
    feet.set([homeX, homeZ, heightAt(homeX, homeZ), 0, 0, 0, 1, 1], i * FEET);
  }
  animal.by = animal.y = heightAt(animal.x, animal.z);
  animal.v = animal.w = animal.gy = 0;
  animal.flank = animal.seed < 0.5 ? -1 : 1;
  animal.round = random();
  animal.leaps = animal.leaps1 = 0;
  animal.air = -1; /* where it is in a leap of its dance, 0 to 1; under 0 it does not dance */
  animal.t = 3 + random() * 22;
}
/* does it hold its belly to the sun: only where there is one */
const basks = animal => SUNK > 0.15 && animal.seed < 0.8,
  sunward = animal => Math.atan2(SUNH[2], SUNH[0]) + (animal.seed - 0.4) * 0.5;
const toward = (animal, name, goal, rate) => {
  const first = name + '1';
  animal[first] += (goal - animal[first]) * rate;
  animal[name] += (animal[first] - animal[name]) * rate;
};
const turnTo = (animal, angle) => Math.atan2(Math.sin(angle - animal.h), Math.cos(angle - animal.h));

/* WHAT IT DOES: it sits (st 0), or stands and looks for fallen fruit; walks to another place (1), or leaps there if it is
   far (2); turns to the sun to sit down (3). show: a pace it is to keep, in a line-up */
export function lope(group, animal, def, dt, fits, show) {
  const size = def.size * animal.s;
  if (!animal.paws) {
    settle(animal, size);
    if (show) {
      animal.sat = animal.sit = animal.sit1 = animal.noses = animal.nose = animal.nose1 = 0;
    } else if (group.show && group.g.sit) {
      animal.sat = animal.sit = animal.sit1 = 1;
      animal.noses = animal.nose = animal.nose1 = 0;
    }
  }
  const feet = animal.paws;
  animal.t -= dt;
  /* the troop has gone on without it */
  if (!animal.st && !group.g.rest && !group.show && Math.hypot(group.x - animal.x, group.z - animal.z) > group.rad + 5)
    animal.t = Math.min(animal.t, 0.5 + animal.seed * 6);
  if (show && !animal.st) {
    animal.st = show > 1.6 ? 2 : 1;
    animal.t = 0;
  } else if (!animal.st && animal.t <= 0 && !group.show) choose(group, animal, def, size, fits);
  if (show) {
    animal.targetX = animal.x + Math.cos(group.g.h) * 40;
    animal.targetZ = animal.z + Math.sin(group.g.h) * 40;
  }
  const going = animal.st === 1 || animal.st === 2,
    dances = def.dances && animal.st === 2,
    toX = animal.targetX - animal.x,
    toZ = animal.targetZ - animal.z,
    left = going ? Math.hypot(toX, toZ) : 0,
    way = Math.atan2(toZ, toX),
    /* a dancer goes sideways: its breast is turned most of a quarter round from where it goes, to one side or the other */
    face = going ? way + (dances ? animal.flank * 1.05 : 0) : animal.st === 3 ? sunward(animal) : animal.h,
    turnNeeded = turnTo(animal, face),
    up = animal.sit < 0.08,
    gait = animal.st === 2 ? GAITS.bound : GAITS.walk;
  let want = 0;
  if (going && up) {
    const full = show || gait.pace * size * (0.85 + 0.3 * animal.seed);
    want = dances
      ? show || Math.min(4.6 * size, Math.sqrt(3 * Math.max(0, left - 0.1)))
      : Math.min(full, Math.sqrt((animal.st === 2 ? 5 : 1.6) * Math.max(0, left - 0.05))) * smooth(-0.1, 0.75,
        Math.cos(turnNeeded));
  }
  const quickest = going ? (animal.st === 2 ? 2.6 : 1.8) : 1.4;
  animal.w += ((up || animal.st !== 3 ? clamp(turnNeeded * 2.4, -quickest,
    quickest) : 0) * (going || animal.st === 3 ? 1 : 0) - animal.w) * Math.min(1, dt * 5);
  animal.h += animal.w * dt;
  animal.v += clamp(want - animal.v, -(animal.st === 2 ? 3.4 : 1.6) * dt, (animal.st === 2 ? 2.8 : 1) * dt);
  /* the way it goes: ahead, or for a dancer straight to its mark */
  const course = animal.dance > 0.5 && going ? way : animal.dance > 0.5 ? animal.course : animal.h;
  animal.course = course;
  const velX = Math.cos(course) * animal.v,
    velZ = Math.sin(course) * animal.v;
  animal.x += velX * dt;
  animal.z += velZ * dt;
  animal.by += (heightAt(animal.x, animal.z) - animal.by) * Math.min(1, dt * (4 + animal.v));
  animal.y = animal.by;
  if (going && !show && (left < 0.12 * size + 0.03 || animal.t < -30) && animal.v < 0.7 * size + 0.1) arrive(animal);
  if (animal.st === 3 && Math.abs(turnNeeded) < 0.12) {
    animal.st = 0;
    animal.sat = 1;
    animal.t = 25 + random() * 70;
  }
  if (animal.dance > 0.5 || (dances && up)) dance(animal, feet, size, dt, velX, velZ, dances);
  else step(animal, feet, size, dt, velX, velZ, gait);
  /* the posture it is in */
  const ease = Math.min(1, dt * 4.2);
  toward(animal, 'sit', animal.sat && !going ? 1 : 0, ease);
  toward(animal, 'nose', animal.noses && !animal.st ? 1 : 0, ease);
  toward(animal, 'leaps', animal.st === 2 && !dances && animal.v > 1.2 * size ? 1 : 0, Math.min(1, dt * 6));
  toward(animal, 'dance', dances && up ? 1 : 0, Math.min(1, dt * 7));
}
function arrive(animal) {
  animal.st = 0;
  animal.noses = random() < 0.6 ? 1 : 0;
  animal.sat = 0;
  animal.t = 2 + random() * 7;
}
function choose(group, animal, def, size, fits) {
  animal.t = 2;
  /* it looks about with its nose down in one place after another, and after a while sits down */
  if (!animal.sat && random() < 0.34) {
    animal.noses = 0;
    if (basks(animal) && random() < 0.85) animal.st = 3;
    else {
      animal.sat = 1;
      animal.t = 12 + random() * 40;
    }
    return;
  }
  const near = animal.sat || random() < 0.35 ? 1 : 0.35;
  for (let k = 0; k < 8; k++) {
    const angle = random() * TAU,
      off = Math.sqrt(random()) * group.rad,
      stray = Math.hypot(group.x - animal.x, group.z - animal.z) > group.rad * 1.3,
      x = stray || near === 1 ? group.x + Math.cos(angle) * off : animal.x + Math.cos(angle) * off * near,
      z = stray || near === 1 ? group.z + Math.sin(angle) * off : animal.z + Math.sin(angle) * off * near,
      far = Math.hypot(x - animal.x, z - animal.z);
    if (far < size * 1.2 || !fits(def, x, z)) continue;
    if (group.list.some(other => other !== animal && Math.hypot(other.x - x, other.z - z) < 1.5 * size)) continue;
    animal.targetX = x;
    animal.targetZ = z;
    animal.st = far > (def.dances ? 3 : 9) * size ? 2 : 1;
    animal.flank = random() < 0.5 ? -1 : 1;
    animal.noses = animal.sat = 0;
    animal.t = 0;
    return;
  }
}

/* one step of the clock for the four feet: each stands for its share of the round, and swings for the rest to where it
   will be wanted half its stand from now. Standing still, a foot that has come too far from its place is brought up */
function step(animal, feet, size, dt, velX, velZ, gait) {
  const v = Math.hypot(velX, velZ),
    stride = gait.stride * size * lerp(0.55, 1, smooth(0, gait.pace * size * 0.8, v)),
    was = animal.round,
    moving = v > 0.12 * size,
    sat = animal.sit > 0.5;
  if (moving) animal.round = was + (v * dt) / stride;
  for (let i = 0; i < 4; i++) {
    const at = i * FEET;
    if (feet[at + 6] >= 1) {
      const lifts = gait.from[i] + gait.stands,
        due = moving && Math.floor(animal.round - lifts) > Math.floor(was - lifts);
      home(animal, size, i, 0, 0);
      const off = Math.hypot(feet[at] - homeX, feet[at + 1] - homeZ),
        other = feet[(i ^ 1) * FEET + 6] >= 1;
      if (sat && i > 1) continue;
      if (due) raise(feet, i, ((1 - gait.stands) * stride) / v);
      else if (other && off > (moving ? 0.75 : 0.09) * size) raise(feet, i, 0.24);
      else continue;
    }
    const lasts = clamp(feet[at + 7], 0.12, 0.6),
      now = Math.min(1, feet[at + 6] + dt / lasts),
      half = moving ? (stride * gait.stands) / 2 / Math.max(v, 0.01) : 0,
      ahead = (1 - now) * lasts + half * smooth(0, 0.5 * size, v);
    swing(animal, feet, size, i, now, velX * ahead, velZ * ahead);
  }
  /* in a bound the body goes up between the push of the hind feet and the landing on the hands, and again after */
  const turn = (animal.round - gait.from[0]) * TAU;
  animal.beat = turn;
  const rise = animal.leaps * size * 0.075 * (0.5 - 0.5 * Math.cos(turn * 2 - 1.1)) + (1 - animal.leaps) * size * 0.012 * smooth(0, size, v) * Math.sin(turn * 2);
  animal.gy += (rise - animal.gy) * Math.min(1, dt * 14);
}
/* THE DANCE of a sifaka: both feet push off together, it flies as any body does, and lands on them */
function dance(animal, feet, size, dt, velX, velZ, on) {
  const inAir = (1 - DOWN) * LEAP,
    rise = (GRAVITY * inAir) / 2 * 0.62;
  if (animal.air < 0) {
    if (!on) return void step(animal, feet, size, dt, velX, velZ, GAITS.walk);
    animal.air = 0;
  }
  const was = animal.air;
  let now = was + dt / LEAP;
  if (was < DOWN && now >= DOWN) for (let i = 0; i < 2; i++) raise(feet, i, inAir);
  if (now >= 1) {
    now -= 1;
    const ahead = LEAP * (DOWN / 2 - now);
    for (let i = 0; i < 2; i++) swing(animal, feet, size, i, 1, velX * ahead, velZ * ahead);
    if (!on || Math.hypot(velX, velZ) < 0.25 * size) {
      animal.air = -1;
      for (let i = 2; i < 4; i++) swing(animal, feet, size, i, 1, 0, 0);
      return;
    }
  } else if (now > DOWN)
    for (let i = 0; i < 2; i++) {
      const ahead = LEAP * (1 - now + DOWN / 2);
      swing(animal, feet, size, i, (now - DOWN) / (1 - DOWN), velX * ahead, velZ * ahead);
    }
  for (let i = 2; i < 4; i++) swing(animal, feet, size, i, 1, 0, 0);
  animal.air = now;
  const t = (now - DOWN) * LEAP;
  animal.gy = now < DOWN ? -0.09 * size * Math.sin((PI * now) / DOWN) : (rise * t - (rise / inAir) * t * t) * animal.dance;
}
/* how high it is as it is now, of its height as it sits: for the eye (tallNow in beasts.js) */
export const lemurTall = animal => (animal.paws ? lerp(lerp(0.78, 1, animal.sit), 1.42, animal.dance) : 0.9);
/* its paces, for tools/paces.mjs: as it walks, metres and rounds of the feet a second */
export const lemurFrame = def =>
  def.dances
    ? {pace: 4.6 * def.size, beat: 1 / LEAP}
    : {pace: GAITS.walk.pace * def.size, beat: GAITS.walk.pace / GAITS.walk.stride};

/* THE PAINTING. RUMP: the body from the rump to the shoulders, THROAT: the neck: [place, half its height, half its breadth] */
const RUMP = [[-0.07, 0.085, 0.08], [0.05, 0.14, 0.125], [0.2, 0.145, 0.13], [0.36, 0.13, 0.115], [0.5, 0.112, 0.1]],
  THROAT = [[0.1, 0.09, 0.08], [0.55, 0.078, 0.07], [1, 0.076, 0.07]],
  /* the head along the face, in shares of its length: a round skull and a pointed muzzle, like a small fox */
  FACE = [
    [-0.12, 0.02, 0.24, 0.26], [0.08, 0.06, 0.36, 0.4], [0.3, 0.03, 0.35, 0.38], [0.52, -0.05, 0.25, 0.25],
    [0.74, -0.1, 0.165, 0.145], [0.92, -0.12, 0.125, 0.11], [1, -0.12, 0.07, 0.07]
  ],
  BLACK = [0.028, 0.026, 0.028],
  FULL_LIGHT = [1, 1, 1],
  trunk = makeTube([...RUMP, ...THROAT].map(([, tall, wide]) => [0, 0, tall, wide])),
  skull = makeTube(FACE.map(([, , tall, wide]) => [0, 0, tall * SKULL, wide * SKULL])),
  thigh = makeTube([[0, 0, 0.115, 0.075], [0, 0, 0.088, 0.066], [0, 0, 0.055, 0.05]]),
  shank = makeTube([[0, 0, 0.056, 0.05], [0, 0, 0.044, 0.04], [0, 0, 0.03, 0.028]]),
  foot = makeTube([[0, 0, 0.026, 0.026], [0, 0, 0.024, 0.027], [0, 0, 0.018, 0.026]]),
  arm = makeTube([[0, 0, 0.058, 0.048], [0, 0, 0.046, 0.041], [0, 0, 0.038, 0.035]]),
  hand = makeTube([[0, 0, 0.038, 0.035], [0, 0, 0.031, 0.029], [0, 0, 0.022, 0.022]]),
  TAIL_KNOTS = 9,
  tail = makeTube(
    Array.from({length: TAIL_KNOTS}, (_, k) => {
      const t = k / (TAIL_KNOTS - 1),
        half = 0.042 + 0.034 * smooth(0, 0.4, t) - 0.022 * smooth(0.82, 1, t);
      return [0, 0, half, half];
    })
  );

let layer = null,
  opacity = 1,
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
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, push, share) {
  const pushX = originX + toEyeX * push,
    pushY = originY + toEyeY * push,
    pushZ = originZ + toEyeZ * push;
  put(
    layer, pushX + aheadX * along0 - aheadZ * side0, pushY + up0, pushZ + aheadZ * along0 + aheadX * side0,
    pushX + aheadX * along1 - aheadZ * side1, pushY + up1, pushZ + aheadZ * along1 + aheadX * side1,
    pushX + aheadX * along2 - aheadZ * side2, pushY + up2, pushZ + aheadZ * along2 + aheadX * side2, width, c1, c2,
    shape, birth, dry, opacity * share, (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}
const HAND = {stroke, ink: index => (strokeIndex = index)},
  view = {ahead: 0, over: 0, beside: 1, sunAlong: 0, sunSide: 0},
  detail = {bodyDetail: 0, fineDetail: 0};
/* a tube of three knots from one joint to the next */
function limb(tube, a0, u0, s0, a1, u1, s1) {
  for (let k = 0; k < 3; k++) {
    tube.along[k] = lerp(a0, a1, k / 2);
    tube.up[k] = lerp(u0, u1, k / 2);
    tube.side[k] = lerp(s0, s1, k / 2);
  }
}
/* where the joint between two bones lies, bent forward (1) or backward (-1) */
let jointAlong = 0,
  jointUp = 0;
function joint(a0, u0, a1, u1, first, second, way) {
  const dist = clamp(Math.hypot(a1 - a0, u1 - u0), Math.abs(first - second) + 0.01, first + second - 0.002),
    angle =
      Math.atan2(u1 - u0, a1 - a0) +
      way * Math.acos(clamp((first * first + dist * dist - second * second) / (2 * first * dist), -1, 1));
  jointAlong = a0 + first * Math.cos(angle);
  jointUp = u0 + first * Math.sin(angle);
}

export function lemur(strokes, baseOpacity, born, animal, def, time) {
  if (!animal.paws) return;
  const size = def.size * animal.s,
    seed = animal.seed,
    {sit, nose, leaps, dance: dancing} = animal,
    feet = animal.paws,
    posture = name =>
      lerp(lerp(lerp(lerp(WALK[name], FORAGE[name], nose), BOUND[name], leaps), SIT[name], sit), DANCE[name], dancing);
  layer = strokes;
  opacity = baseOpacity;
  birth = born;
  strokeSeed = seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  /* it leans from side to side over the feet that are down as it walks */
  const goesAlong = smooth(0.1, 0.8, animal.v / size) * (1 - animal.leaps) * (1 - animal.dance),
    swaySide = 0.022 * size * goesAlong * Math.sin((animal.beat || 0) + 0.4);
  originX = animal.x - aheadZ * swaySide;
  originY = animal.by;
  originZ = animal.z + aheadX * swaySide;
  const viewX = cam.x - animal.x,
    viewY = cam.y - animal.by - size * 0.5,
    viewZ = cam.z - animal.z,
    eyeDist = Math.hypot(viewX, viewY, viewZ) || 1,
    screenSize = ((size / eyeDist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    bodyDetail = smooth(0.012, 0.02, screenSize),
    fineDetail = smooth(0.05, 0.09, screenSize);
  toEyeX = (viewX / eyeDist) * size;
  toEyeY = (viewY / eyeDist) * size;
  toEyeZ = (viewZ / eyeDist) * size;
  view.ahead = (aheadX * viewX + aheadZ * viewZ) / eyeDist;
  view.beside = (-aheadZ * viewX + aheadX * viewZ) / eyeDist;
  view.over = viewY / eyeDist;
  view.sunAlong = aheadX * SUNH[0] + aheadZ * SUNH[2];
  view.sunSide = -aheadZ * SUNH[0] + aheadX * SUNH[2];
  detail.bodyDetail = bodyDetail;
  detail.fineDetail = fineDetail;
  const light = lit(FULL_LIGHT, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], animal.sv, animal.by + size, 0.86),
    shade = (albedo, factor) => {
      const r = albedo[0] * light[0] * factor,
        g = albedo[1] * light[1] * factor,
        b = albedo[2] * light[2] * factor,
        shrink = Math.min(1, 1.2 / Math.max(r, g, b, 1e-6));
      return [r * shrink, g * shrink, b * shrink];
    },
    coat = def.coat,
    white = def.coat2,
    crown = def.crown || coat,
    limbs = def.legc || coat,
    mask = def.mask || white;
  begin(animal, size, HAND, view, detail, shade);

  /* THE FRAME AS IT IS NOW */
  const beat = animal.beat || 0,
    moving = smooth(0.1, 0.8, animal.v / size),
    breath = 0.005 * Math.sin(time * 1.9 + seed * 30) * (1 - moving),
    rock = leaps * Math.sin(beat + 0.6),
    at = posture('at'),
    up0 = posture('hip') + animal.gy / size,
    lean = posture('lean') + 0.2 * rock + 0.035 * moving * Math.sin(beat * 2) * (1 - leaps),
    bow = posture('bow') + breath + 0.075 * leaps * Math.cos(beat + 0.4),
    cosLean = Math.cos(lean),
    sinLean = Math.sin(lean),
    look = sit * 0.12 * Math.sin(time * 0.31 + seed * 50),
    neckAngle = posture('neck') - 0.12 * rock,
    faceAngle = posture('face') + look + 0.07 * nose * Math.sin(time * 4 + seed * 20),
    neckAlong = at + TRUNK * cosLean,
    neckUp = up0 + TRUNK * sinLean,
    napeAlong = neckAlong + NECK * Math.cos(neckAngle),
    napeUp = neckUp + NECK * Math.sin(neckAngle),
    cosFace = Math.cos(faceAngle),
    sinFace = Math.sin(faceAngle),
    /* a sitting one turns its head now and then */
    turned = (sit + dancing * 0.4) * 0.75 * smooth(0.25, 0.75,
      Math.abs(Math.sin(time * 0.17 + seed * 80))) * Math.sign(Math.sin(time * 0.17 + seed * 80)),
    cosTurn = Math.cos(turned),
    sinTurn = Math.sin(turned);
  for (let k = 0; k < RUMP.length; k++) {
    const t = RUMP[k][0],
      out = bow * Math.sin(PI * clamp(t / TRUNK, 0, 1));
    trunk.along[k] = at + t * cosLean - out * sinLean;
    trunk.up[k] = up0 + t * sinLean + out * cosLean;
  }
  for (let k = 0; k < THROAT.length; k++) {
    trunk.along[RUMP.length + k] = lerp(neckAlong, napeAlong, THROAT[k][0]);
    trunk.up[RUMP.length + k] = lerp(neckUp, napeUp, THROAT[k][0]);
  }
  /* a place on the head: x along the face, y up from it, z to its right, as the head is turned */
  const headA = (x, y, z = 0) => napeAlong + ((cosFace * x) * cosTurn - sinFace * y - z * sinTurn) * SKULL,
    headU = (x, y) => napeUp + (sinFace * x + cosFace * y) * SKULL,
    headS = (x, y, z = 0) => (cosFace * x * sinTurn + z * cosTurn) * SKULL;
  for (let k = 0; k < FACE.length; k++) {
    skull.along[k] = headA(FACE[k][0], FACE[k][1]);
    skull.up[k] = headU(FACE[k][0], FACE[k][1]);
    skull.side[k] = headS(FACE[k][0], FACE[k][1]);
  }
  /* how far the face is turned to the eye */
  const faceView = view.ahead * cosFace * cosTurn + view.over * sinFace + view.beside * cosFace * sinTurn,
    besideFace = view.beside * cosTurn - view.ahead * sinTurn;

  /* THE TAIL. As it goes: up from the rump, straight, and its last third bent over backward, a question mark that sways
     with its steps. Sitting it lies on the ground behind it and round to one side. In a bound, and in the dance, it
     streams out behind */
  const sway = 0.1 * moving * Math.sin(beat) + 0.12 * drift(time, seed, 7, 0.8),
    curl = 1.5 + 0.5 * hash(seed, 3),
    sideways = hash(seed, 5) < 0.5 ? -1 : 1,
    stands = (1 - sit) * (1 - dancing);
  let upA = trunk.along[0],
    upU = trunk.up[0] + 0.03,
    layA = trunk.along[0],
    layU = trunk.up[0],
    layS = 0,
    outA = trunk.along[0],
    outU = trunk.up[0];
  for (let k = 0; k < TAIL_KNOTS; k++) {
    const t = k / (TAIL_KNOTS - 1),
      length = TAIL / (TAIL_KNOTS - 1);
    tail.along[k] = upA * stands + layA * sit * (1 - dancing) + outA * dancing;
    tail.up[k] = upU * stands + layU * sit * (1 - dancing) + outU * dancing;
    tail.side[k] = (sway * t * t * 1.6) * stands + layS * sit * (1 - dancing);
    /* the angle over the ground, behind it: it leaves the rump up and back, stands, and bends over */
    const rises = lerp(lerp(2.35, 1.5, smooth(0, 0.22, t)), 2.2, leaps * 0.75) + curl * smooth(0.6, 1,
      t) - 0.12 * leaps * Math.sin(beat + t * 2);
    upA += length * Math.cos(rises);
    upU += length * Math.sin(rises);
    const round = PI + sideways * (0.15 + 2 * t),
      lies = Math.max(-0.7, (0.062 - layU) / length);
    layA += length * Math.cos(round) * Math.sqrt(1 - lies * lies);
    layS += length * Math.sin(round) * Math.sqrt(1 - lies * lies);
    layU += length * lies;
    const flows = lerp(-2.2, -2.7, t) + 0.3 * Math.sin(animal.air * TAU - t * 2);
    outA += length * Math.cos(flows);
    outU = Math.max(0.05, outU + length * Math.sin(flows));
  }

  const far = 1 - smooth(0.6, 1, bodyDetail),
    sunward = lerp(0.74, 1.02, 0.5 + 0.5 * Math.sign(view.beside || 1) * view.sunSide);
  if (far > 0) {
    const colour = shade(coat, sunward),
      pale = shade(white, sunward),
      belly = mix3(colour, pale, sit * smooth(-0.2, 0.4, view.ahead)),
      ringed = def.rings ? shade(mix3(white, BLACK, 0.45), sunward) : pale;
    strokeIndex = 1;
    const touch = (tube, a, b, c, wide, c1, c2, push) =>
      mark(
        tube.along[a], tube.up[a], tube.side[a], tube.along[b], tube.up[b], tube.side[b], tube.along[c], tube.up[c],
          tube.side[c],
        wide, c1, c2, 2, 0.15, push, far
      );
    touch(tail, 0, 3, 6, 0.14, ringed, ringed, 0);
    touch(tail, 4, 6, 8, 0.15, ringed, ringed, 0);
    touch(trunk, 0, 2, 5, 0.31, colour, belly, 0.01);
    touch(trunk, 4, 6, 7, 0.17, belly, belly, 0.012);
    touch(skull, 0, 2, 6, 0.17, shade(mix3(crown, white, 0.6), sunward), pale, 0.014);
  }
  if (bodyDetail > 0) {
    /* what is further off first: the tail before the body, where one sees the lemur from before */
    if (view.ahead > 0) ringedTail();
    body();
    if (view.ahead <= 0) ringedTail();
  }
  for (let i = 0; i < 2; i++) hindLeg(i);
  for (let i = 2; i < 4; i++) foreLeg(i);
  if (bodyDetail > 0) head();

  function body() {
    tint(coat);
    fill(trunk.along[1], trunk.up[1], 0.13, 0.125, 0.115, 20, 0.95);
    fill(trunk.along[3], trunk.up[3], 0.11, 0.11, 0.1, 21, 0.95);
    core(trunk, 0.2, 2, 4.2, 1.08, 22, 0.95);
    core(trunk, 3.4, 5.4, 7, 1.04, 23, 0.95, true);
    const broad = bodyDetail * (1 - fineDetail),
      /* sitting before the eye it shows its white front */
      fore = sit * smooth(0.1, 0.55, view.ahead) + dancing * smooth(0.1, 0.55, view.ahead);
    if (broad > 0) {
      tint(mix3(coat, white, fore * 0.9));
      column(trunk, 0, 1.9, 4.2, 40, 1, 0.012, broad, 1.3, 0, 0);
      column(trunk, 3.2, 5, 6.9, 44, 1, 0.013, broad, 1.2, 0, 0);
    }
    const ROUND = 9,
      wide = TAU / ROUND;
    for (let m = 0; m < 3 && fineDetail > 0; m++) {
      const [u0, u1, u2] = [[0, 1.3, 2.9], [1.9, 3.1, 4.5], [3.7, 5.3, 7]][m];
      for (let r = 0; r < ROUND; r++) {
        const from = (r - 0.5 + 0.5 * (m & 1)) * wide,
          middle = from + wide / 2,
          uneven = (hash(seed, m * 13 + r) - 0.5) * 0.35;
        tint(mix3(coat, white, smooth(-0.1, -0.5, Math.cos(middle)) * 0.95));
        strip(
          trunk, Math.max(0, u0 + uneven), u1, Math.min(7, u2 + uneven), from, from + wide, 50 + m * ROUND + r,
          1 + 0.07 * (hash(seed, m * 29 + r) - 0.5), 0.012 + 0.002 * m, bodyDetail * fineDetail, 1.45
        );
      }
    }
    const facing = view.ahead * cosLean + view.over * sinLean;
    tint(mix3(coat, white, facing < 0 ? 0.05 : 0.8));
    if (facing < 0) {
      cap(trunk, 4, 82, 0.92, 0.006, bodyDetail);
      cap(trunk, 0.7, 85, 1, 0.012, bodyDetail);
    } else {
      cap(trunk, 1, 82, 0.92, 0.006, bodyDetail);
      cap(trunk, 4, 85, 1, 0.012, bodyDetail);
    }
  }

  /* its bands go across the tail: a stroke along so short a band would be broader than it is long, so each is drawn from
     one side of the tail to the other, as the eye has it */
  function ringedTail() {
    tint(def.rings ? white : mix3(coat, white, 0.6));
    core(tail, 0, 2, 4.4, 1.02, 110, 0.92, true);
    core(tail, 3.6, 5.8, 8, 1.02, 111, 0.92, true);
    column(tail, 0, 1.6, 3.4, 114, 0.95, 0.008, bodyDetail, 1.3, 0);
    column(tail, 2.6, 4, 5.6, 120, 0.96, 0.009, bodyDetail, 1.3, 0);
    column(tail, 4.8, 6.4, 8, 126, 0.95, 0.01, bodyDetail, 1.3, 0);
    if (!def.rings) return;
    const last = TAIL_KNOTS - 1,
      count = def.rings,
      black = shade(BLACK, 1.1);
    for (let i = 0; i < count; i++) {
      const u = 0.35 + ((i + 0.5) / count) * (last - 0.35),
        k = Math.min(last - 1, Math.floor(u)),
        t = u - k,
        a = lerp(tail.along[k], tail.along[k + 1], t),
        b = lerp(tail.up[k], tail.up[k + 1], t),
        c = lerp(tail.side[k], tail.side[k + 1], t),
        runA = tail.along[k + 1] - tail.along[k],
        runU = tail.up[k + 1] - tail.up[k],
        runS = tail.side[k + 1] - tail.side[k];
      /* across: at right angles to the tail and to the way the eye looks */
      let acrossA = runU * view.beside - runS * view.over,
        acrossU = runS * view.ahead - runA * view.beside,
        acrossS = runA * view.over - runU * view.ahead;
      const long = Math.hypot(acrossA, acrossU, acrossS) || 1,
        half = lerp(tail.high[k], tail.high[k + 1], t) * 1.04,
        run = Math.hypot(runA, runU, runS) || 1,
        /* seen along the tail its bands lie behind each other */
        open = smooth(0.2, 0.55, long / run);
      acrossA *= half / long;
      acrossU *= half / long;
      acrossS *= half / long;
      strokeIndex = 132 + i * 2;
      mark(
        a - acrossA, b - acrossU, c - acrossS, a, b, c, a + acrossA, b + acrossU, c + acrossS,
        ((TAIL * 0.96) / count) * 0.56 * lerp(0.7, 1, open), black, black, 0, 0.12, half + 0.02, bodyDetail
      );
    }
    strokeIndex = 164;
    mark(
      lerp(tail.along[last - 1], tail.along[last], 0.55), lerp(tail.up[last - 1], tail.up[last], 0.55),
        lerp(tail.side[last - 1], tail.side[last], 0.55),
      tail.along[last], tail.up[last], tail.side[last], lerp(tail.along[last - 1], tail.along[last], 1.3),
      lerp(tail.up[last - 1], tail.up[last], 1.3), lerp(tail.side[last - 1], tail.side[last], 1.3), 0.11, black, black,
        2, 0.1, 0.075, bodyDetail
    );
  }

  /* A HIND LEG: longer than an arm. Sitting, the knee stands up beside the belly and points outward */
  function hindLeg(i) {
    const base = i * FEET,
      own = i ? 1 : -1,
      dx = feet[base] - originX,
      dz = feet[base + 1] - originZ,
      share = feet[base + 6],
      carried = liftOf(share),
      near = smooth(-0.35, 0.35, own * view.beside),
      tone = lerp(lerp(0.74, 1, near), 1, sit * smooth(0, 0.5, view.ahead)),
      ballAlong = (dx * aheadX + dz * aheadZ) / size,
      ballUp = (feet[base + 2] - originY) / size + lerp(0.07, 0.16, Math.max(leaps, dancing)) * carried + 0.014,
      ballSide = (-dx * aheadZ + dz * aheadX) / size,
      hipAlong = at + 0.03 * cosLean,
      hipUp = up0 - 0.01 + 0.03 * sit,
      hipSide = own * lerp(0.075, 0.1, sit);
    let heel = 0.12 + 0.5 * carried * (1 - sit),
      heelAlong = ballAlong - FOOT * 0.75 * Math.cos(heel),
      heelUp = ballUp + 0.012 + FOOT * 0.75 * Math.sin(heel);
    for (let k = 0; k < 9 && Math.hypot(heelAlong - hipAlong, heelUp - hipUp) > (THIGH + SHANK) * 0.98; k++) {
      heel += 0.13;
      heelAlong = ballAlong - FOOT * 0.75 * Math.cos(heel);
      heelUp = ballUp + 0.012 + FOOT * 0.75 * Math.sin(heel);
    }
    joint(hipAlong, hipUp, heelAlong, heelUp, THIGH, SHANK, 1);
    const kneeAlong = lerp(jointAlong, at + 0.2, sit),
      kneeUp = lerp(jointUp, 0.33, sit),
      kneeSide = lerp(lerp(hipSide, ballSide, 0.5) + own * 0.03, own * 0.25, sit),
      toeAlong = ballAlong + FOOT * 0.35,
      toeUp = Math.max(ballUp - (share < 1 ? 0.03 * carried : 0), 0.008),
      toeSide = ballSide + own * 0.03 * sit,
      ink = 180 + i * 40;
    knees[i][0] = kneeAlong;
    knees[i][1] = kneeUp;
    knees[i][2] = kneeSide;
    limb(thigh, hipAlong, hipUp, hipSide, kneeAlong, kneeUp, kneeSide);
    limb(shank, kneeAlong, kneeUp, kneeSide, heelAlong, heelUp, ballSide);
    limb(foot, heelAlong - 0.01, heelUp, ballSide, toeAlong, toeUp, toeSide);
    if (far > 0) {
      const colour = shade(mix3(coat, limbs, 0.5), sunward * lerp(0.7, 0.96, near));
      strokeIndex = ink;
      mark(hipAlong, hipUp, hipSide, kneeAlong, kneeUp, kneeSide, heelAlong, heelUp, ballSide, 0.09, colour, colour, 2,
        0.15, 0.013, far);
      mark(heelAlong, heelUp, ballSide, ballAlong, ballUp, ballSide, toeAlong, toeUp, toeSide, 0.05, colour, colour, 2,
        0.15, 0.013, far);
    }
    if (bodyDetail <= 0) return;
    tint(limbs);
    core(foot, 0, 1, 2, 1.05, ink, tone * 0.92);
    column(foot, 0, 1, 2, ink + 2, tone, 0.012, bodyDetail, 1.35, 0);
    core(shank, 0, 1, 2, 0.95, ink + 8, tone * 0.92);
    column(shank, -0.1, 1, 2, ink + 10, tone, 0.014, bodyDetail, 1.35, 0);
    tint(mix3(coat, limbs, 0.55));
    core(thigh, 0, 1, 2, 1, ink + 18, tone * 0.95);
    column(thigh, 0, 0.95, 2, ink + 20, tone, 0.018, bodyDetail, 1.35, 2);
    const round = shade(mix3(coat, limbs, 0.3), tone);
    strokeIndex = ink + 30;
    mark(
      hipAlong - 0.03, hipUp + 0.05, own * 0.11, lerp(hipAlong, kneeAlong, 0.4), lerp(hipUp, kneeUp, 0.4), lerp(hipSide,
        kneeSide, 0.4) + own * 0.03,
      lerp(hipAlong, kneeAlong, 0.95), lerp(hipUp, kneeUp, 0.95), kneeSide, 0.17, round, shade(limbs, tone * 0.95), 2,
        0.25, 0.024,
      bodyDetail * smooth(0.05, 0.35, own * view.beside)
    );
    if (fineDetail > 0) {
      const dark = shade(BLACK, 1.4);
      strokeIndex = ink + 34;
      mark(ballAlong, ballUp, ballSide, lerp(ballAlong, toeAlong, 0.6), toeUp + 0.004, toeSide, toeAlong + 0.03, toeUp,
        toeSide, 0.036, dark, dark, 2, 0.1, 0.02, fineDetail);
    }
  }

  /* AN ARM: down on the ground as it goes; sitting it rests on the knee, the hand hanging over; in the dance it is held
     up and out, and beats a little with every leap */
  function foreLeg(i) {
    const base = i * FEET,
      own = i & 1 ? 1 : -1,
      dx = feet[base] - originX,
      dz = feet[base + 1] - originZ,
      share = feet[base + 6],
      carried = liftOf(share),
      near = smooth(-0.35, 0.35, own * view.beside),
      tone = lerp(lerp(0.74, 1, near), 1, Math.max(sit, dancing) * smooth(0, 0.5, view.ahead)),
      rootAlong = at + (TRUNK - 0.05) * cosLean + 0.04 * sinLean,
      rootUp = up0 + (TRUNK - 0.05) * sinLean - 0.04 * cosLean,
      rootSide = own * 0.085,
      knee = knees[i & 1],
      beats = 0.1 * Math.sin((animal.air < 0 ? 0 : animal.air) * TAU);
    let handAlong = (dx * aheadX + dz * aheadZ) / size,
      handUp = (feet[base + 2] - originY) / size + lerp(0.06, 0.12, leaps) * carried + 0.014,
      handSide = (-dx * aheadZ + dz * aheadX) / size;
    handAlong = lerp(lerp(handAlong, knee[0] + 0.05, sit), rootAlong + 0.16, dancing);
    handUp = lerp(lerp(handUp, knee[1] + 0.035, sit), rootUp + 0.2 + beats, dancing);
    handSide = lerp(lerp(handSide, knee[2] * 0.92, sit), own * 0.5, dancing);
    joint(rootAlong, rootUp, handAlong, handUp, UPPER_ARM, LOWER_ARM, -1);
    const elbowAlong = lerp(jointAlong, lerp(rootAlong, handAlong, 0.5) + 0.02, Math.max(sit * 0.6, dancing)),
      elbowUp = lerp(jointUp, lerp(rootUp, handUp, 0.5) - 0.06, Math.max(sit * 0.6, dancing)),
      elbowSide = lerp(lerp(lerp(rootSide, handSide, 0.45) + own * 0.02, own * 0.19, sit), own * 0.3, dancing),
      ink = 270 + i * 24;
    limb(arm, rootAlong, rootUp, rootSide, elbowAlong, elbowUp, elbowSide);
    limb(hand, elbowAlong, elbowUp, elbowSide, handAlong, handUp, handSide);
    if (far > 0) {
      const colour = shade(limbs, sunward * lerp(0.72, 0.96, near));
      strokeIndex = ink;
      mark(rootAlong, rootUp, rootSide, elbowAlong, elbowUp, elbowSide, handAlong, handUp, handSide, 0.07, colour,
        colour, 2, 0.1, 0.016, far);
    }
    if (bodyDetail <= 0) return;
    tint(limbs);
    core(hand, 0, 1, 2, 1.05, ink + 1, tone * 0.92);
    column(hand, -0.15, 1, 2.05, ink + 2, tone, 0.02, bodyDetail, 1.4, 0);
    tint(mix3(coat, limbs, 0.65));
    core(arm, 0, 1, 2, 1, ink + 8, tone * 0.95);
    column(arm, 0, 1, 2, ink + 10, tone, 0.022, bodyDetail, 1.35, 2);
    if (fineDetail > 0) {
      const dark = shade(BLACK, 1.4),
        hangs = sit * (1 - dancing);
      strokeIndex = ink + 18;
      mark(
        handAlong - 0.01, handUp + 0.008, handSide, handAlong + 0.025, handUp + 0.004 - 0.02 * hangs, handSide,
        handAlong + lerp(0.07, 0.045, hangs), handUp - 0.075 * hangs, handSide, 0.042, dark, dark, 2, 0.1, 0.026,
          fineDetail
      );
    }
  }

  /* THE HEAD: white, the crown dark; round each eye a black patch, wide at the brow and drawn down to the muzzle, which is
     black at its end; ears that stand out, white and pointed */
  function head() {
    const last = FACE.length - 1,
      onHead = (x0, y0, z0, x1, y1, z1, x2, y2, z2, width, c1, c2, shape, dry, push, share) =>
        mark(
          headA(x0, y0, z0), headU(x0, y0), headS(x0, y0, z0), headA(x1, y1, z1), headU(x1, y1), headS(x1, y1, z1),
          headA(x2, y2, z2), headU(x2, y2), headS(x2, y2, z2), width * SKULL, c1, c2, shape, dry, push, share
        );
    for (let s = -1; s <= 1; s += 2) {
      const bright = shade(mix3(white, coat, 0.12), lerp(0.8, 1, smooth(-0.4, 0.4, s * besideFace))),
        inner = shade(mix3(coat, BLACK, 0.4), 0.95),
        low = def.dances ? 0.7 : 1;
      strokeIndex = 370 + s * 3;
      onHead(0, 0.12, s * 0.2, -0.04, 0.42 * low, s * 0.37, -0.1, 0.78 * low, s * 0.45, 0.36, def.dances ? shade(BLACK,
        1.6) : bright, bright, 2, 0.15, 0.028, bodyDetail);
      if (fineDetail > 0 && faceView > -0.1)
        onHead(0.03, 0.24, s * 0.27, 0, 0.42 * low, s * 0.36, -0.05, 0.62 * low, s * 0.41, 0.15, inner, inner, 2, 0.15,
          0.032, fineDetail * smooth(-0.1, 0.3, faceView));
    }
    tint(white);
    fill(headA(0.12, 0.04), headU(0.12, 0.04), 0.3 * SKULL, 0.31 * SKULL, 0.3 * SKULL, 380, 0.95);
    core(skull, 0.3, 1.6, 3.2, 0.95, 381, 0.95);
    tint(mask);
    core(skull, 2.6, 4, last, 1, 382, 0.95);
    if (fineDetail < 1) {
      const some = bodyDetail * (1 - fineDetail);
      tint(mask);
      column(skull, last, 4.4, 2.4, 384, 1, 0.03, some, 1.25, 0, 0);
      tint(mix3(white, crown, smooth(0.35, -0.35, faceView) * 0.8));
      column(skull, 0, 1.4, 3, 388, 1, 0.031, some, 1.25, 0, 0);
    }
    for (let m = 0; m < 2 && fineDetail > 0; m++) {
      const [u0, u1, u2] = [[last, 4.4, 2.6], [0, 1.4, 3.1]][m];
      for (let r = 0; r < 7; r++) {
        const from = (r - 0.5) * (TAU / 7),
          top = Math.cos(from + TAU / 14);
        tint(m ? mix3(white, crown, smooth(0.3, 0.75, top)) : mask);
        strip(skull, u0, u1, u2, from, from + TAU / 7, 390 + m * 7 + r, 1.02, 0.026 + 0.004 * m,
          bodyDetail * fineDetail, 1.4);
      }
    }
    if (faceView > 0) {
      tint(mix3(white, mask, def.dances ? 0.9 : 0));
      cap(skull, 1.6, 420, 1, 0.032, bodyDetail);
      tint(mask);
      cap(skull, 4.2, 423, 1, 0.036, bodyDetail);
      /* the dark crown over the brow */
      const dark = shade(crown, 1);
      strokeIndex = 426;
      onHead(0.12, 0.34, -0.26, 0.2, 0.44, 0, 0.12, 0.34, 0.26, 0.2, dark, dark, 2, 0.2, 0.05, bodyDetail * smooth(0.1,
        0.5, faceView));
    } else {
      tint(crown);
      cap(skull, 0.6, 420, 0.98, 0.032, bodyDetail);
    }
    const black = shade(BLACK, 1.05);
    for (let s = -1; s <= 1; s += 2) {
      const seen = bodyDetail * smooth(-0.12, 0.2, s * besideFace + 0.75 * faceView);
      if (seen <= 0) continue;
      strokeIndex = 430 + s * 8;
      if (!def.dances)
        onHead(0.3, 0.24, s * 0.24, 0.44, 0.09, s * 0.2, 0.62, -0.07, s * 0.1, 0.3, black, black, 2, 0.1, 0.052, seen);
      if (fineDetail > 0) {
        const amber = shade(def.eye || [0.85, 0.4, 0.04], 1.05);
        onHead(0.41, 0.115, s * 0.24, 0.45, 0.1, s * 0.23, 0.49, 0.085, s * 0.215, 0.105, amber, amber, 2, 0, 0.06,
          seen * fineDetail);
        onHead(0.43, 0.108, s * 0.245, 0.45, 0.1, s * 0.24, 0.47, 0.092, s * 0.23, 0.05, black, black, 2, 0, 0.066,
          seen * fineDetail);
      }
    }
    /* the end of the muzzle */
    strokeIndex = 450;
    onHead(0.8, -0.02, 0, 0.97, -0.08, 0, 1.02, -0.17, 0, 0.22, black, black, 2, 0.1, 0.056, bodyDetail * smooth(-0.5,
      -0.1, faceView));
  }
}
const knees = [[0, 0, 0], [0, 0, 0]];
