// KANGAROOS: how they go and how they are painted. They are no four-legged animals: they go fast on two feet at once,
// with the tail as a counterweight, and slowly on five legs, the tail being the fifth. fauna.js calls bound and roo for
// a kind with `hop` in its line (nature.js, or a region's own file), in place of amble and beast (beasts.js).
// All sizes are in shares of the height it has when it stands upright (def.size), the animal's own middle at 0; its
// hips lie behind that, at HIP. The skin is painted by tubes.js, as that of the heavy animals.
import {TAU, clamp, lerp, smooth, times, mix3} from '../world/world.js';
import {put} from '../paint/brush.js';
import {heightAt, lit, SUNH, cam} from '../paint/paint.js';
import {liftOf} from './supple.js';
import {makeTube, begin, onTube, spot, strip, column, fill, core, cap, mark, tint, hash} from './tubes.js';

const PI = Math.PI,
  random = Math.random,
  GRAVITY = 9.8,
  HIP = -0.12,
  TRUNK = 0.41,
  NECK = 0.15,
  SKULL = 0.185,
  THIGH = 0.235,
  SHANK = 0.35,
  FOOT = 0.265,
  UPPER_ARM = 0.15,
  LOWER_ARM = 0.19,
  TAIL = 0.68,
  /* where its feet stand under it: the balls of the hind feet, the hands when it is down on them; how far apart */
  HIND_AT = 0.035,
  HAND_AT = 0.31,
  HIND_WIDE = 0.085,
  HAND_WIDE = 0.065;

/* THE POSTURES. hip: how high its hips are; lean: how its back rises from there (radians); bow: how far the back is
   arched; neck and face: the way of the neck and of the nose. EASE: half upright, its hands before its chest; GRAZE:
   down on its hands, its nose in the grass (LEVEL: the neck and the face of one that only walks so); TALL: upright, to
   look; HOP; LIE: on its side on the ground, propped on an elbow */
const EASE = {hip: 0.4, lean: 0.66, bow: 0.05, neck: 1.0, face: -0.24},
  GRAZE = {hip: 0.41, lean: -0.17, bow: 0.085, neck: -0.84, face: -1.12},
  LEVEL = {neck: 0.34, face: -0.42},
  TALL = {hip: 0.45, lean: 1.2, bow: 0.02, neck: 1.32, face: -0.1},
  HOP = {hip: 0.53, lean: 0.27, bow: 0.045, neck: 0.72, face: -0.3},
  LIE = {hip: 0.115, lean: 0.4, bow: 0.05, neck: 1.0, face: -0.2};

/* HOW IT HOPS. The beat hardly changes with the pace: it goes faster by longer leaps. The feet are on the ground for
   duty of the beat, together; in the air the body falls as any body falls, so that its height follows from the time it
   is up, and on the ground the legs give way and push it off again */
const beatOf = size => 0.46 * Math.pow(size / 1.35, 0.25),
  dutyOf = v => lerp(0.46, 0.34, smooth(1.5, 5.5, v));
function bounce(phase, duty, beat) {
  const inAir = (1 - duty) * beat,
    up = (GRAVITY * inAir) / 2;
  if (phase < duty) return ((-up * duty * beat) / PI) * Math.sin((PI * phase) / duty);
  const t = (phase - duty) * beat;
  return up * t - (GRAVITY * t * t) / 2;
}

/* ITS FEET stand in the world: hind left, hind right, left hand, right hand; of each where it is (x, z, y), where it
   was lifted (x, z, y), how far it is into its swing (1: it stands) and how long that takes */
const FEET = 8;
let homeX = 0,
  homeZ = 0;
function home(animal, size, i, ahead) {
  const along = (i < 2 ? HIND_AT : HAND_AT) * size + ahead,
    side = (i & 1 ? 1 : -1) * (i < 2 ? HIND_WIDE : HAND_WIDE) * size;
  homeX = animal.x + Math.cos(animal.h) * along - Math.sin(animal.h) * side;
  homeZ = animal.z + Math.sin(animal.h) * along + Math.cos(animal.h) * side;
}
function lift(feet, i, seconds) {
  const at = i * FEET;
  feet[at + 3] = feet[at];
  feet[at + 4] = feet[at + 1];
  feet[at + 5] = feet[at + 2];
  feet[at + 6] = 0;
  feet[at + 7] = seconds;
}
/* it swings to where it will be wanted: ahead metres before its place, seen from where the body will be by then */
function swing(animal, feet, size, i, share, ahead) {
  const at = i * FEET,
    ease = share * share * (3 - 2 * share);
  home(animal, size, i, ahead);
  feet[at] = lerp(feet[at + 3], homeX, ease);
  feet[at + 1] = lerp(feet[at + 4], homeZ, ease);
  feet[at + 2] = lerp(feet[at + 5], heightAt(homeX, homeZ), ease);
  feet[at + 6] = share;
}
/* a doe is smaller by a fifth, and slighter */
const DOE = 0.8;
function settle(animal, def, size) {
  const feet = (animal.paws = new Float64Array(4 * FEET));
  for (let i = 0; i < 4; i++) {
    home(animal, size, i, 0);
    feet.set([homeX, homeZ, heightAt(homeX, homeZ), 0, 0, 0, 1, 1], i * FEET);
  }
  animal.by = animal.y = heightAt(animal.x, animal.z);
  animal.v = animal.v1 = animal.w = animal.gy = 0;
  animal.phase = -1; /* where it is in its hop, 0 to 1; under 0 it does not hop */
  animal.squat = 0;
  animal.pace = random();
  animal.steps = 0;
  animal.grazes = animal.grazes || (animal.seed > 0.4 && !animal.up && !animal.lies ? 1 : 0);
  animal.lieShare = animal.lieShare1 = animal.lies || 0;
  animal.g = animal.g1 = animal.down = animal.down1 = animal.grazes && !animal.lies ? 1 : 0;
  animal.tall = animal.tall1 = animal.up ? 1 : 0;
  animal.hops = animal.hops1 = 0;
  animal.look = animal.look1 = 0;
}
/* two eased steps to where it is going: no corner at the beginning nor at the end */
const toward = (animal, name, goal, rate) => {
  const first = name + '1';
  animal[first] += (goal - animal[first]) * rate;
  animal[name] += (animal[first] - animal[name]) * rate;
};

/* WHAT IT DOES. It grazes, and moves on a pace or two on five legs with its head down; now and then it stands upright
   and looks; to another place it hops, if that is far enough. show: a pace it is to keep, in a line-up */
export function bound(group, animal, def, dt, fits, show) {
  if (!animal.paws && !animal.male && animal.s > 0.8) animal.s *= DOE;
  const size = def.size * animal.s;
  if (!animal.paws) {
    if (group.g.rest && animal.seed < 0.8) animal.lies = 1;
    settle(animal, def, size);
    if (animal.lies) animal.t = 60 + random() * 240;
  }
  const feet = animal.paws,
    wary = group.wary > animal.seed * 3 && animal.r < 0.85;
  animal.t -= dt;
  /* the mob has gone on without it */
  if (!animal.st && !group.g.rest && Math.hypot(group.x - animal.x, group.z - animal.z) > group.rad + 7 && !group.show) {
    animal.steps = 0;
    animal.t = Math.min(animal.t, 0.5 + animal.seed * 7);
  }
  if (!animal.st && animal.t <= 0) choose(group, animal, def, size, fits);
  const toX = animal.targetX - animal.x,
    toZ = animal.targetZ - animal.z,
    left = animal.st ? Math.hypot(toX, toZ) : 0;
  let turnNeeded = animal.st ? Math.atan2(toZ, toX) - animal.h : 0;
  turnNeeded = Math.atan2(Math.sin(turnNeeded), Math.cos(turnNeeded));
  const hopping = animal.phase >= 0;
  let want = 0;
  if (animal.st === 1) {
    /* it turns on the spot, in small shuffles, and crouches before its first leap */
    const ready = Math.abs(turnNeeded) < 0.3 && animal.down < 0.12 && animal.tall < 0.15 && animal.lieShare < 0.02;
    animal.w += (clamp(turnNeeded * 2.2, -1.5, 1.5) * (hopping ? 0.5 : 1) - animal.w) * Math.min(1, dt * 4);
    if (hopping) want = show || clamp(Math.sqrt(4.4 * Math.max(0, left - 0.5 * size)), 1.5, lerp(4.4, 6, animal.pace));
    else if (ready) {
      animal.squat += dt / 0.34;
      if (animal.squat >= 1) {
        animal.phase = dutyOf(0) / 2;
        animal.squat = 0;
      }
    }
  } else if (animal.st === 2) {
    animal.w += (clamp(turnNeeded * 1.2, -0.5, 0.5) - animal.w) * Math.min(1, dt * 2.5);
    want = (show || 0.4 * size) * smooth(0.2, 0.8, Math.cos(turnNeeded)) * Math.min(1, 0.25 + left / size);
    if (left < 0.12 * size || animal.t < -25) arrive(animal);
  } else animal.w -= animal.w * Math.min(1, dt * 5);
  animal.h += animal.w * dt;
  animal.v += clamp(want - animal.v, -(hopping ? 2.6 : animal.st ? 0.8 : 4) * dt, (hopping ? 3 : 0.6) * dt);
  animal.x += Math.cos(animal.h) * animal.v * dt;
  animal.z += Math.sin(animal.h) * animal.v * dt;
  animal.by += (heightAt(animal.x, animal.z) - animal.by) * Math.min(1, dt * (3 + animal.v));
  animal.y = animal.by;
  if (hopping) hop(animal, def, size, dt, left, fits);
  else walk(animal, size, dt);
  /* the posture it is in */
  const quick = Math.min(1, dt * 7),
    slow = Math.min(1, dt * 3.4),
    onFive = animal.st === 2 || (!animal.st && animal.grazes && !wary);
  toward(animal, 'hops', animal.phase >= 0 || animal.squat > 0 ? 1 : 0, quick);
  toward(animal, 'down', onFive && !animal.lies ? 1 : 0, slow);
  toward(animal, 'g', onFive && animal.grazes && !animal.lies ? 1 : 0, slow);
  toward(animal, 'tall', !animal.st && !animal.lies && (wary || animal.up) ? 1 : 0, slow);
  toward(animal, 'lieShare', animal.lies && !wary ? 1 : 0, Math.min(1, dt * 2));
}
function arrive(animal) {
  animal.st = 0;
  animal.up = 0;
  if (animal.steps > 0) {
    animal.grazes = 1;
    animal.t = 4 + random() * 9;
    return;
  }
  const what = random();
  animal.grazes = what < 0.62 ? 1 : 0;
  animal.up = what > 0.84 ? 1 : 0;
  animal.steps = animal.grazes ? 2 + ((random() * 5) | 0) : 0;
  animal.t = animal.grazes ? 5 + random() * 9 : animal.up ? 5 + random() * 9 : 8 + random() * 24;
}
function choose(group, animal, def, size, fits) {
  animal.t = 2;
  if (animal.lies) {
    /* it gets up, and stands a while before it goes */
    animal.lies = 0;
    animal.t = 4;
    return;
  }
  if (group.g.rest && !group.went && !(group.wary > 0) && random() < 0.6) {
    animal.lies = 1;
    animal.grazes = animal.up = 0;
    animal.t = 90 + random() * 240;
    return;
  }
  const free = (x, z) =>
    fits(def, x, z) &&
    !group.list.some(
      other =>
        other !== animal &&
        (Math.hypot(other.x - x, other.z - z) < 1.5 * size ||
          (other.st && Math.hypot(other.targetX - x, other.targetZ - z) < 1.5 * size))
    );
  const go = (x, z, gait) => {
    animal.targetX = x;
    animal.targetZ = z;
    animal.st = gait;
    animal.up = 0;
    animal.t = 0;
  };
  if (animal.steps > 0) {
    animal.steps--;
    const angle = animal.h + (random() - 0.5) * 1.1,
      far = (0.5 + 0.8 * random()) * size,
      x = animal.x + Math.cos(angle) * far,
      z = animal.z + Math.sin(angle) * far;
    if (free(x, z)) go(x, z, 2);
    return;
  }
  for (let k = 0; k < 7; k++) {
    const angle = random() * TAU,
      off = Math.sqrt(random()) * group.rad,
      x = group.x + Math.cos(angle) * off,
      z = group.z + Math.sin(angle) * off,
      far = Math.hypot(x - animal.x, z - animal.z);
    if (far < size || !free(x, z)) continue;
    go(x, z, far > 4.5 * size ? 1 : 2);
    return;
  }
}

/* one step of the clock in a hop */
function hop(animal, def, size, dt, left, fits) {
  const feet = animal.paws,
    beat = beatOf(size),
    duty = dutyOf(animal.v),
    was = animal.phase;
  let phase = was + dt / beat;
  /* the feet land */
  if (phase >= 1) {
    phase -= 1;
    const ahead = animal.v * beat * (duty / 2 - phase);
    for (let i = 0; i < 2; i++) swing(animal, feet, size, i, 1, ahead);
    /* it looks before it leaps on */
    if (fits !== null) {
      const reach = animal.v * 0.9 + size;
      if (!fits(def, animal.x + Math.cos(animal.h) * reach, animal.z + Math.sin(animal.h) * reach)) {
        animal.targetX = animal.x + Math.cos(animal.h) * 0.5;
        animal.targetZ = animal.z + Math.sin(animal.h) * 0.5;
      }
    }
  } else if (was < duty / 2 && phase >= duty / 2 && animal.v < 2 && left < 1.1 * size) {
    /* here it stops: its legs have taken up the last leap, and it rises out of the crouch */
    animal.gy = bounce(duty / 2, duty, beat);
    animal.phase = -1;
    arrive(animal);
    return;
  } else if (was < duty && phase >= duty) for (let i = 0; i < 2; i++) lift(feet, i, (1 - duty) * beat);
  animal.phase = phase;
  animal.gy = bounce(phase, duty, beat);
  if (phase >= duty)
    for (let i = 0; i < 2; i++)
      swing(animal, feet, size, i, (phase - duty) / (1 - duty), animal.v * beat * (1 - phase + duty / 2));
  /* the hands are carried, and are put down again under it when it stops */
  for (let i = 2; i < 4; i++) swing(animal, feet, size, i, 1, 0);
}

/* THE WALK ON FIVE LEGS: down on its hands and its tail it swings both hind feet forward together, then stands on
   those and brings its hands on. Standing, it shuffles a foot that has come too far from its place. [when in the round
   the pair is lifted, how much of the round it is off the ground] */
const PAIRS = [[0.04, 0.4], [0.56, 0.3]];
function walk(animal, size, dt) {
  const feet = animal.paws,
    stride = 0.46 * size,
    going = animal.st === 2 && animal.v > 0.06 * size,
    was = animal.round || 0;
  if (going) animal.round = was + (animal.v * dt) / stride;
  animal.gy += (-animal.squat * 0.055 * size * (2 - animal.squat) - animal.gy) * Math.min(1, dt * 9);
  for (let pair = 0; pair < 2; pair++) {
    const first = pair * 2,
      at = first * FEET,
      [from, share] = PAIRS[pair];
    if (feet[at + 6] >= 1) {
      home(animal, size, first, 0);
      const off = Math.hypot(feet[at] - homeX, feet[at + 1] - homeZ),
        due = going && Math.floor((animal.round || 0) - from) > Math.floor(was - from),
        other = feet[(1 - pair) * 2 * FEET + 6] >= 1;
      if (due) for (let i = 0; i < 2; i++) lift(feet, first + i, (share * stride) / animal.v);
      else if (other && off > (going ? 0.34 : 0.075) * size) for (let i = 0; i < 2; i++) lift(feet, first + i, 0.27);
      else continue;
    }
    for (let i = 0; i < 2; i++) {
      const foot = (first + i) * FEET,
        lasts = clamp(feet[foot + 7], 0.2, 0.9),
        now = Math.min(1, feet[foot + 6] + dt / lasts);
      swing(
        animal, feet, size, first + i, now,
        animal.v * (1 - now) * lasts + (going ? (stride * (1 - share)) / 2 : 0) * smooth(0, 0.25 * size, animal.v)
      );
    }
  }
}

/* how high it is as it is now, of its height upright: for the eye (tallNow in beasts.js) */
export const rooTall = animal =>
  animal.paws ? lerp(lerp(lerp(lerp(0.86, 0.56, animal.down), 1, animal.tall), 0.84, animal.hops), 0.5, animal.lieShare)
    : 0.86;

/* its paces, for tools/paces.mjs: the easy hop it goes at from place to place, metres and beats a second */
export const hopFrame = def => ({pace: 5.2, beat: 1 / beatOf(def.size)});

/* THE PAINTING */
const RUMP = [
    [-0.1, 0.095, 0.085], [0.02, 0.135, 0.115], [0.15, 0.132, 0.115], [0.28, 0.108, 0.098], [0.39, 0.09, 0.083]
  ],
  THROAT = [[0.12, 0.07, 0.056], [0.6, 0.056, 0.046], [1.05, 0.05, 0.042]],
  /* the skull along the face, in shares of its length: [along, up, half its height, half its breadth] */
  FACE = [
    [-0.1, 0, 0.17, 0.14], [0.1, 0.025, 0.235, 0.18], [0.33, 0, 0.21, 0.15], [0.57, -0.045, 0.158, 0.115],
    [0.79, -0.075, 0.138, 0.108], [0.93, -0.085, 0.122, 0.1], [1, -0.09, 0.07, 0.065]
  ],
  EYE = [0.33, 0.075, 0.14],
  DARK = [0.05, 0.04, 0.035],
  FULL_LIGHT = [1, 1, 1],
  trunk = makeTube([...RUMP, ...THROAT].map(([, tall, wide]) => [0, 0, tall, wide])),
  skull = makeTube(FACE.map(([, , tall, wide]) => [0, 0, tall * SKULL, wide * SKULL])),
  thigh = makeTube([[0, 0, 0.13, 0.062], [0, 0, 0.1, 0.06], [0, 0, 0.052, 0.045]]),
  shank = makeTube([[0, 0, 0.058, 0.046], [0, 0, 0.045, 0.035], [0, 0, 0.024, 0.022]]),
  foot = makeTube([[0, 0, 0.022, 0.022], [0, 0, 0.021, 0.024], [0, 0, 0.014, 0.022]]),
  arm = makeTube([[0, 0, 0.045, 0.033], [0, 0, 0.034, 0.028], [0, 0, 0.026, 0.022]]),
  hand = makeTube([[0, 0, 0.027, 0.023], [0, 0, 0.021, 0.018], [0, 0, 0.017, 0.016]]),
  TAIL_KNOTS = 7,
  tail = makeTube(
    Array.from({length: TAIL_KNOTS}, (_, k) => {
      const half = lerp(0.066, 0.012, Math.pow(k / (TAIL_KNOTS - 1), 0.8));
      return [0, 0, half, half * 0.92];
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

export function roo(strokes, baseOpacity, born, animal, def, time) {
  if (!animal.paws) return;
  const size = def.size * animal.s,
    seed = animal.seed,
    {down, g: graze, tall, hops, lieShare: lies} = animal,
    feet = animal.paws,
    posture = name => {
      const low = name === 'neck' || name === 'face' ? lerp(LEVEL[name], GRAZE[name], graze) : GRAZE[name];
      return lerp(lerp(lerp(lerp(EASE[name], low, down), TALL[name], tall), HOP[name], hops), LIE[name], lies);
    };
  layer = strokes;
  opacity = baseOpacity;
  birth = born;
  strokeSeed = seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  originX = animal.x;
  originY = animal.by;
  originZ = animal.z;
  const viewX = cam.x - animal.x,
    viewY = cam.y - animal.by - size * 0.5,
    viewZ = cam.z - animal.z,
    eyeDist = Math.hypot(viewX, viewY, viewZ) || 1,
    screenSize = ((size / eyeDist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    bodyDetail = smooth(0.011, 0.018, screenSize),
    fineDetail = smooth(0.045, 0.08, screenSize),
    largeDetail = smooth(0.1, 0.18, screenSize);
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
    coat = animal.male ? def.coat : def.coat2,
    belly = mix3(coat, [0.72, 0.66, 0.58], 0.62),
    limbs = mix3(coat, def.legc, 0.72);
  begin(animal, size, HAND, view, detail, shade);

  /* THE FRAME AS IT IS NOW: the hips, the line of the back, the neck, the head */
  const phase = animal.phase >= 0 ? animal.phase : 0,
    duty = dutyOf(animal.v),
    swingBack = Math.cos((phase - duty) * TAU) * hops * (animal.phase >= 0 ? 1 : 0),
    breath = 0.004 * Math.sin(time * 1.6 + seed * 30),
    /* ON FIVE LEGS the tail and the hands heave the hips up while the hind feet are carried forward; then the chest
       comes up as the hands go on */
    onTail = (1 - hops) * 0.5 * (liftOf(feet[6]) + liftOf(feet[FEET + 6])),
    onFeet = (1 - hops) * 0.5 * (liftOf(feet[2 * FEET + 6]) + liftOf(feet[3 * FEET + 6])),
    up0 = posture('hip') + animal.gy / size + 0.035 * onTail - 0.008 * onFeet,
    lean = posture('lean') + 0.07 * swingBack - 0.055 * onTail + 0.05 * onFeet,
    bow = posture('bow') + breath,
    cosLean = Math.cos(lean),
    sinLean = Math.sin(lean),
    look = 0.05 * Math.sin(time * 0.37 + seed * 50) * (1 - graze),
    neckAngle = posture('neck') - 0.05 * swingBack,
    faceAngle = posture('face') + look + 0.05 * graze * Math.sin(time * 5 + seed * 20),
    neckAlong = HIP + TRUNK * cosLean,
    neckUp = up0 + TRUNK * sinLean,
    napeAlong = neckAlong + NECK * Math.cos(neckAngle),
    napeUp = neckUp + NECK * Math.sin(neckAngle),
    cosFace = Math.cos(faceAngle),
    sinFace = Math.sin(faceAngle);
  for (let k = 0; k < RUMP.length; k++) {
    const t = RUMP[k][0],
      out = bow * Math.sin(PI * clamp(t / TRUNK, 0, 1));
    trunk.along[k] = HIP + t * cosLean - out * sinLean;
    trunk.up[k] = up0 + t * sinLean + out * cosLean;
  }
  for (let k = 0; k < THROAT.length; k++) {
    trunk.along[RUMP.length + k] = lerp(neckAlong, napeAlong, THROAT[k][0]);
    trunk.up[RUMP.length + k] = lerp(neckUp, napeUp, THROAT[k][0]);
  }
  const headA = (x, y) => napeAlong + (cosFace * x - sinFace * y) * SKULL,
    headU = (x, y) => napeUp + (sinFace * x + cosFace * y) * SKULL;
  for (let k = 0; k < FACE.length; k++) {
    skull.along[k] = headA(FACE[k][0], FACE[k][1]);
    skull.up[k] = headU(FACE[k][0], FACE[k][1]);
  }

  /* THE TAIL. In a hop it beats against the legs: up as they push back, down as they come forward. Standing it is a
     prop: it goes down to the ground and lies along it */
  const rootAngle = lerp(lerp(lerp(-1.02, -0.92, down), -1.2, tall), 0.02 + 0.3 * swingBack, hops) * (1 - 0.6 * lies),
    tipAngle = lerp(-0.3, -0.1 - 0.34 * swingBack, hops),
    ground = lerp(0, -1, hops);
  let tailAlong = trunk.along[0] + 0.03 * cosLean,
    tailUp = trunk.up[0] + 0.015;
  for (let k = 0; k < TAIL_KNOTS; k++) {
    tail.along[k] = tailAlong;
    tail.up[k] = tailUp;
    tail.side[k] = lies * 0.05 * k * 0.5;
    const t = k / (TAIL_KNOTS - 1),
      step = TAIL / (TAIL_KNOTS - 1),
      lowest = ground + tail.high[Math.min(k + 1, TAIL_KNOTS - 1)] * 0.8,
      angle = lerp(rootAngle, tipAngle, t * t);
    let rise = step * Math.sin(angle);
    if (tailUp + rise < lowest) rise = Math.max(-step * 0.98, lowest - tailUp);
    tailUp += rise;
    tailAlong -= Math.sqrt(Math.max(0, step * step - rise * rise));
  }

  /* from afar it is a few touches: the body, the tail, the legs, the neck with the head */
  const far = 1 - smooth(0.6, 1, bodyDetail),
    sunward = lerp(0.76, 1.02, 0.5 + 0.5 * Math.sign(view.beside || 1) * view.sunSide);
  if (far > 0) {
    const colour = shade(coat, sunward),
      under = shade(coat, sunward * 0.72);
    strokeIndex = 1;
    const touch = (tube, a, b, c, wide, c1, c2, push) =>
      mark(
        tube.along[a], tube.up[a], 0, tube.along[b], tube.up[b], 0, tube.along[c], tube.up[c], 0, wide, c1, c2, 2, 0.15,
        push, far
      );
    touch(tail, 0, 3, 6, 0.1, under, under, 0);
    touch(trunk, 0, 2, 5, 0.27, colour, colour, 0.01);
    touch(trunk, 4, 6, 7, 0.13, colour, colour, 0.012);
    touch(skull, 0, 2, 6, 0.085, colour, under, 0.014);
  }
  if (bodyDetail > 0) {
    body();
    tailSkin();
    head();
  }
  for (let i = 0; i < 2; i++) hindLeg(i);
  for (let i = 2; i < 4; i++) foreLeg(i);

  function body() {
    tint(coat);
    fill(trunk.along[1], trunk.up[1], 0.13, 0.125, 0.105, 20, 0.95);
    fill(trunk.along[3], trunk.up[3], 0.1, 0.095, 0.085, 21, 0.95);
    core(trunk, 0.2, 2, 4.2, 1.1, 22, 0.95);
    core(trunk, 3.4, 5.4, 7, 1.05, 23, 0.95, true);
    /* the skin in rows round it, pale below; small on the picture broad strokes stand for them */
    const broad = bodyDetail * (1 - fineDetail);
    if (broad > 0) {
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
        tint(mix3(coat, belly, smooth(-0.35, -0.8, Math.cos(middle))));
        strip(
          trunk, Math.max(0, u0 + uneven), u1, Math.min(7, u2 + uneven), from, from + wide, 50 + m * ROUND + r,
          1 + 0.05 * (hash(seed, m * 29 + r) - 0.5), 0.012 + 0.002 * m, bodyDetail * fineDetail, 1.45
        );
      }
    }
    tint(coat);
    const facing = view.ahead * cosLean + view.over * sinLean;
    if (facing < 0) {
      cap(trunk, 4, 82, 0.92, 0.006, bodyDetail);
      cap(trunk, 0.7, 85, 1, 0.012, bodyDetail);
    } else {
      cap(trunk, 1, 82, 0.92, 0.006, bodyDetail);
      tint(mix3(coat, belly, 0.35));
      cap(trunk, 4, 85, 1, 0.012, bodyDetail);
    }
    /* the hair of its back and its flank, a little darker and lighter than the skin */
    tint(coat);
    for (let k = 0; k < 16 && largeDetail > 0; k++) {
      const u = lerp(0.6, 4.6, (k * 0.618) % 1),
        round = lerp(-1.9, 1.9, (k * 0.7549) % 1);
      strip(
        trunk, u + 0.35, u, u - 0.35, round - 0.14, round + 0.14, 90 + k, k & 1 ? 1.09 : 0.9, 0.022,
        largeDetail * 0.6, 1, round > 0 ? 0.08 : -0.08, 1
      );
    }
  }

  function tailSkin() {
    tint(mix3(coat, belly, 0.18));
    core(tail, 0, 2, 4, 1.02, 110, 0.9, true);
    core(tail, 3, 4.6, 6, 1.02, 111, 0.92, true);
    column(tail, 0, 1.4, 3, 114, 0.96, 0.008, bodyDetail, 1.3, 0);
    column(tail, 2.2, 3.4, 4.8, 120, 0.97, 0.009, bodyDetail, 1.3, 0);
    column(tail, 4, 5.1, 6, 126, 0.96, 0.01, bodyDetail, 1.3, 2);
  }

  /* A HIND LEG: the thigh forward from the hip to the knee, the shank back to the heel, and the long foot. The heel is
     down when it stands; in a hop the foot rolls over its toes and is carried under the body */
  function hindLeg(i) {
    const at = i * FEET,
      own = i ? 1 : -1,
      dx = feet[at] - animal.x,
      dz = feet[at + 1] - animal.z,
      share = feet[at + 6],
      carried = liftOf(share),
      near = smooth(-0.35, 0.35, own * view.beside),
      tone = lerp(0.74, 1, near),
      hipSide = own * 0.07;
    let ballAlong = (dx * aheadX + dz * aheadZ) / size,
      ballUp = (feet[at + 2] - originY) / size + lerp(0.045, 0.2, hops) * carried + 0.012,
      ballSide = (-dx * aheadZ + dz * aheadX) / size,
      /* how far the heel is up */
      heel = 0.3 * carried;
    if (hops > 0) {
      const stands = share >= 1 && animal.phase >= 0,
        push = stands ? smooth(0.35, 1, phase / duty) : 0,
        air = 1 - share;
      /* as it leaves the ground the foot stands on its toes, and it comes level again on its way forward */
      heel = lerp(heel, stands ? lerp(0.24, 1.25, push) : lerp(0.24, 1.25, smooth(0, 0.75, air)), hops);
    }
    /* lying down: both legs out before it along the ground, to one side */
    if (lies > 0) {
      ballAlong = lerp(ballAlong, HIP + 0.34 + 0.05 * i, lies);
      ballUp = lerp(ballUp, 0.03 + 0.03 * i, lies);
      ballSide = lerp(ballSide, 0.13 + 0.05 * i, lies);
      heel = lerp(heel, 0, lies);
    }
    const hipAlong = HIP + 0.02,
      hipUp = up0 + 0.005;
    let heelAlong = ballAlong - FOOT * 0.8 * Math.cos(heel),
      heelUp = ballUp + 0.02 + FOOT * 0.8 * Math.sin(heel);
    /* a leg that cannot reach so far comes up on its toes */
    for (let k = 0; k < 8 && Math.hypot(heelAlong - hipAlong, heelUp - hipUp) > (THIGH + SHANK) * 0.985; k++) {
      heel += 0.12;
      heelAlong = ballAlong - FOOT * 0.8 * Math.cos(heel);
      heelUp = ballUp + 0.02 + FOOT * 0.8 * Math.sin(heel);
    }
    joint(hipAlong, hipUp, heelAlong, heelUp, THIGH, SHANK, 1);
    const kneeAlong = jointAlong,
      kneeUp = lerp(Math.max(jointUp, 0.06), 0.085, lies),
      kneeSide = lerp(own * 0.105, 0.08, lies),
      toeAlong = ballAlong + FOOT * 0.3 * Math.cos(heel * 0.45),
      toeUp = ballUp - FOOT * 0.3 * Math.sin(heel * 0.45) * (share < 1 ? 1 : 0),
      ink = 140 + i * 40;
    limb(thigh, hipAlong - 0.01 + 0.05 * lies, hipUp + 0.01 - 0.06 * lies, hipSide, kneeAlong, kneeUp, kneeSide);
    limb(shank, kneeAlong, kneeUp, kneeSide, heelAlong, heelUp, ballSide);
    limb(foot, heelAlong - 0.012, heelUp, ballSide, toeAlong, toeUp, ballSide);
    if (far > 0) {
      const colour = shade(coat, sunward * lerp(0.7, 0.96, near)),
        low = shade(limbs, sunward * lerp(0.7, 0.96, near));
      strokeIndex = ink;
      mark(
        hipAlong, hipUp, hipSide, kneeAlong, kneeUp, kneeSide, lerp(kneeAlong, heelAlong, 0.5),
        lerp(kneeUp, heelUp, 0.5), ballSide, 0.13, colour, colour, 2, 0.15, 0.013, far
      );
      mark(
        lerp(kneeAlong, heelAlong, 0.3), lerp(kneeUp, heelUp, 0.3), ballSide, heelAlong, heelUp, ballSide, toeAlong,
        toeUp, ballSide, 0.05, low, low, 0, 0.1, 0.012, far
      );
    }
    if (bodyDetail <= 0) return;
    tint(limbs);
    core(foot, 0, 1, 2, 1.05, ink, tone * 0.9);
    column(foot, 0, 1, 2, ink + 2, tone, 0.012, bodyDetail, 1.35, 0);
    tint(mix3(coat, limbs, 0.45));
    core(shank, 0.3, 1.1, 2, 0.9, ink + 8, tone * 0.9);
    /* the shin runs thin to the heel; over it the calf, a leaf that ends on it, so that nothing is cut off square */
    column(shank, 2, 1.35, 0.5, ink + 10, tone, 0.013, bodyDetail, 1.3, 0);
    tint(mix3(coat, limbs, 0.18));
    column(shank, -0.15, 0.7, 1.7, ink + 14, tone, 0.016, bodyDetail, 1.5, 2, 0);
    /* the great haunch, which goes over into the body */
    tint(coat);
    core(thigh, 0, 1, 2, 1, ink + 18, tone * 0.95);
    column(thigh, 0, 0.95, 2, ink + 20, tone, 0.02, bodyDetail * (1 - 0.75 * lies), 1.4, 2);
    const round = shade(coat, tone * 1.02);
    strokeIndex = ink + 30;
    mark(
      hipAlong - 0.03, hipUp + 0.1, own * 0.1, lerp(hipAlong, kneeAlong, 0.35), lerp(hipUp, kneeUp, 0.35), own * 0.125,
      lerp(hipAlong, kneeAlong, 0.8), lerp(hipUp, kneeUp, 0.8) - 0.03, own * 0.11, 0.19, round,
      shade(coat, tone * 0.9), 2, 0.25, 0.026, bodyDetail * smooth(0.05, 0.35, own * view.beside) * (1 - 0.6 * lies)
    );
    /* its toes are dark: the long middle one, and its claw */
    if (fineDetail > 0) {
      const dark = shade(DARK, 1);
      strokeIndex = ink + 34;
      mark(
        lerp(ballAlong, toeAlong, 0.55), lerp(ballUp, toeUp, 0.55) + 0.008, ballSide, lerp(ballAlong, toeAlong, 0.9),
        lerp(ballUp, toeUp, 0.9) + 0.004, ballSide, toeAlong + 0.02, toeUp - 0.004, ballSide, 0.026, dark, dark, 2, 0.1,
        0.02, fineDetail
      );
    }
  }

  /* AN ARM: down on the ground under it when it grazes and walks; else bent before the chest, the hand hanging */
  function foreLeg(i) {
    const at = i * FEET,
      own = i & 1 ? 1 : -1,
      dx = feet[at] - animal.x,
      dz = feet[at + 1] - animal.z,
      share = feet[at + 6],
      carried = liftOf(share),
      near = smooth(-0.35, 0.35, own * view.beside),
      tone = lerp(0.74, 1, near),
      rootAlong = HIP + (TRUNK - 0.05) * cosLean + 0.035 * sinLean,
      rootUp = up0 + (TRUNK - 0.05) * sinLean - 0.035 * cosLean,
      rootSide = own * 0.07,
      hang = lerp(-1.15, -1.5, tall),
      /* in a hop they are drawn up under the chest, and give a little with every leap */
      bent = lerp(hang, -0.75 + 0.18 * swingBack, hops),
      reach = lerp(lerp(0.27, 0.24, tall), 0.2, hops),
      ownDown = down * (1 - hops) * (1 - tall) * (1 - lies);
    let handAlong = rootAlong + reach * Math.cos(bent),
      handUp = rootUp + reach * Math.sin(bent),
      handSide = own * 0.045;
    handAlong = lerp(handAlong, (dx * aheadX + dz * aheadZ) / size, ownDown);
    handUp = lerp(handUp, (feet[at + 2] - originY) / size + 0.05 * carried + 0.014, ownDown);
    handSide = lerp(handSide, (-dx * aheadZ + dz * aheadX) / size, ownDown);
    if (lies > 0) {
      handAlong = lerp(handAlong, rootAlong + (i & 1 ? 0.2 : 0.12), lies);
      handUp = lerp(handUp, 0.02, lies);
      handSide = lerp(handSide, own * 0.09, lies);
    }
    joint(rootAlong, rootUp, handAlong, handUp, UPPER_ARM, LOWER_ARM, -1);
    const elbowAlong = jointAlong,
      elbowUp = jointUp,
      elbowSide = lerp(rootSide, handSide, 0.4) + own * 0.015,
      ink = 230 + i * 24;
    limb(arm, rootAlong, rootUp, rootSide, elbowAlong, elbowUp, elbowSide);
    limb(hand, elbowAlong, elbowUp, elbowSide, handAlong, handUp, handSide);
    if (far > 0) {
      const colour = shade(limbs, sunward * lerp(0.7, 0.92, near));
      strokeIndex = ink;
      mark(
        rootAlong, rootUp, rootSide, elbowAlong, elbowUp, elbowSide, handAlong, handUp, handSide, 0.045, colour, colour,
        2, 0.1, 0.016, far
      );
    }
    if (bodyDetail <= 0) return;
    tint(mix3(coat, limbs, 0.55));
    core(hand, 0, 1, 2, 1.05, ink + 1, tone * 0.92);
    column(hand, 2.1, 1, -0.2, ink + 2, tone, 0.017, bodyDetail, 1.45, 2);
    tint(coat);
    core(arm, 0, 1, 2, 1, ink + 8, tone * 0.95);
    column(arm, 0, 1, 2, ink + 10, tone, 0.022, bodyDetail, 1.35, 2);
    if (fineDetail > 0) {
      const dark = shade(DARK, 1.2),
        hangs = 1 - ownDown;
      strokeIndex = ink + 18;
      mark(
        handAlong, handUp + 0.006, handSide, handAlong + 0.02, handUp - 0.012 * hangs, handSide,
        handAlong + lerp(0.045, 0.022, hangs), handUp - 0.045 * hangs, handSide, 0.034, dark, dark, 2, 0.1, 0.024,
        fineDetail
      );
    }
  }

  /* THE HEAD: a deer's length of face, but square at the nose; long ears that turn; a pale streak from the lips to the
     cheek, and a dark one over it */
  function head() {
    const face = mix3(coat, [0.5, 0.45, 0.4], 0.16),
      muzzle = mix3(face, [0.2, 0.17, 0.15], 0.45),
      last = FACE.length - 1,
      onHead = (x0, y0, z0, x1, y1, z1, x2, y2, z2, width, c1, c2, shape, dry, push, share) =>
        mark(
          headA(x0, y0), headU(x0, y0), z0 * SKULL, headA(x1, y1), headU(x1, y1), z1 * SKULL, headA(x2, y2),
          headU(x2, y2), z2 * SKULL, width * SKULL, c1, c2, shape, dry, push, share
        );
    /* the ears behind it come first */
    for (let s = -1; s <= 1; s += 2) {
      const twitch = 0.22 * smooth(0.93, 1, Math.sin(time * 0.9 + seed * 40 + s * 2)),
        back = lerp(0.12, 0.42, hops) + twitch,
        light1 = shade(coat, lerp(0.78, 1, smooth(-0.4, 0.4, s * view.beside))),
        inner = shade(mix3(coat, [0.7, 0.58, 0.5], 0.55), 0.92);
      strokeIndex = 330 + s * 3;
      onHead(
        0.03, 0.12, s * 0.1, 0.02 - back * 0.4, 0.46, s * 0.23, 0.02 - back, 0.86, s * 0.26, 0.23, light1, light1, 2,
        0.12, 0.03, bodyDetail
      );
      if (fineDetail > 0 && view.ahead > -0.1)
        onHead(
          0.06, 0.24, s * 0.13, 0.05 - back * 0.4, 0.47, s * 0.24, 0.04 - back, 0.76, s * 0.26, 0.12, inner, inner, 2,
          0.15, 0.034, fineDetail * smooth(-0.1, 0.3, view.ahead)
        );
    }
    tint(face);
    fill(headA(0.1, 0.02), headU(0.1, 0.02), 0.2 * SKULL, 0.2 * SKULL, 0.16 * SKULL, 300, 0.95);
    core(skull, 0.3, 1.8, 3.4, 0.95, 301, 0.95);
    core(skull, 2.6, 4, last, 1, 302, 0.95);
    if (fineDetail < 1) {
      column(skull, last, 4.4, 2.4, 304, 1, 0.03, bodyDetail * (1 - fineDetail), 1.25, 0, 0);
      column(skull, 0, 1.4, 3.2, 308, 1, 0.031, bodyDetail * (1 - fineDetail), 1.25, 0, 0);
    }
    for (let m = 0; m < 2 && fineDetail > 0; m++) {
      const [u0, u1, u2] = [[last, 4.4, 2.6], [0, 1.4, 3.3]][m];
      for (let r = 0; r < 7; r++) {
        const from = (r - 0.5) * (TAU / 7);
        tint(m ? face : mix3(face, muzzle, 0.5));
        strip(
          skull, u0, u1, u2, from, from + TAU / 7, 310 + m * 7 + r, 1.02, 0.026 + 0.004 * m, bodyDetail * fineDetail, 1.4
        );
      }
    }
    tint(face);
    if (view.ahead > 0) {
      cap(skull, 1.2, 340, 1, 0.032, bodyDetail);
      tint(muzzle);
      cap(skull, 4.5, 343, 1, 0.036, bodyDetail);
    } else cap(skull, 0.6, 340, 0.98, 0.032, bodyDetail);
    if (fineDetail <= 0) return;
    const dark = shade(DARK, 1),
      pale = shade(mix3(face, [0.74, 0.69, 0.62], 0.55), 0.95);
    for (let s = -1; s <= 1; s += 2) {
      const seen = fineDetail * smooth(-0.1, 0.22, s * view.beside + 0.4 * view.ahead),
        z = s * EYE[2];
      if (seen <= 0) continue;
      strokeIndex = 350 + s * 6;
      onHead(
        0.94, -0.15, s * 0.085, 0.6, -0.15, s * 0.115, 0.16, -0.08, s * 0.165, 0.15, pale, shade(face, 1), 2, 0.3, 0.042,
        seen
      );
      onHead(
        0.9, -0.05, s * 0.1, 0.74, -0.045, s * 0.115, 0.56, -0.01, s * 0.12, 0.085, shade(muzzle, 0.75),
        shade(muzzle, 0.95), 2, 0.25, 0.043, seen * 0.8
      );
      onHead(
        EYE[0] - 0.06, EYE[1], z, EYE[0], EYE[1] + 0.02, z * 1.04, EYE[0] + 0.065, EYE[1] - 0.012, z, 0.085, dark, dark,
        2, 0, 0.046, seen
      );
    }
    strokeIndex = 366;
    onHead(0.93, 0.02, 0, 1.01, -0.03, 0, 1.0, -0.1, 0, 0.13, dark, dark, 2, 0.1, 0.044, fineDetail);
  }
}
