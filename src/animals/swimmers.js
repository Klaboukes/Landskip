// The birds on the water: swans, geese, ducks, loons, grebes, coots and pelicans: how each kind is built, how it
// paddles and feeds, and
// how it is painted.
// A kind is built on one of a few frames (a swan, a goose, a dabbling duck, a diving duck, an eider, a loon, a grebe, a
// coot, a pelican):
// how long its body is and how high it rides on the water, how its stern and tail are carried, how long its neck is and
// how it is held,
// its head and its bill. Only what is above the water is seen: the paint of the body is cut where it meets the surface
// (FLOAT in brush.js),
// so that a bird that floats low, one that tips up to feed and one that dives all meet the water in one line.
// It steers like a boat: it turns only as it travels, never on the spot. Where it has paddled the water keeps a soft
// wake for a while; where
// it dives, or comes up, or tips up, rings go out.
import {TAU, SEA, lerp, smooth, times, mix3} from '../world/world.js';
import {put, lie} from '../paint/brush.js';
import {lit, SUNH, cam, LIGHT, WIND} from '../paint/paint.js';
import {drift} from './supple.js';

const random = Math.random,
  PI = Math.PI,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  FULL_LIGHT = [1, 1, 1],
  ease = x => x * x * (3 - 2 * x);
const capped = colour => {
  const peak = Math.max(colour[0], colour[1], colour[2]);
  if (peak > 1.2) {
    const scale = 1.2 / peak;
    colour[0] *= scale;
    colour[1] *= scale;
    colour[2] *= scale;
  }
  return colour;
};
const hash = (seed, index) => {
  const value = Math.sin((seed * 91 + index) * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

/* THE FRAMES. All in shares of the kind's size (nature.js: its length from the tip of the bill to the tip of the tail).
   bl, bh, bw: the body's length, how high it stands out of the water (how low the bird floats), half its width; stern:
   how high the stern is carried, in shares of bh (less than 0: it lies in the water); tl, tup: the tail's length and
   how steeply it is cocked; nbf, nbu: where the neck leaves the body (along it, in shares of bl, and up, in shares of
   bh); nl: how long the neck is; nw, nt: how thick at the base and under the head; up, rest: where the head is when it
   looks about and when it rests, from the base of the neck (forward, up); bow: how far the neck is bent out when it is
   shorter than its length (a swan's S); kink: how far each half of it bends besides; hl, hd: the head's length and
   depth; bk, bkw: the bill's length and its depth at the base; bill: its form; face: which way the head points (0
   level, less: down); pace: how fast it paddles (times the root of its size, in m/s: the pace the real one swims at
   when it goes somewhere, a mallard 0.5 m/s, a swan 0.7, a loon 0.7); turn: how fast it may turn at that pace (rad/s);
   chase: under water it chases fish (else it feeds on the bottom); feed: how it feeds (upend: tips up, the tail in the
   air; dabble: the bill on the surface; dive: goes under; scoop: a pelican's bill and pouch through the water); nod:
   how far the head goes to and fro with each stroke of the feet (a coot) */
const BASE = {
  bl: 0.6, bh: 0.17, bw: 0.13, stern: 0.45, tl: 0.08, tup: 0.35, nbf: 0.34, nbu: 0.6, nl: 0.13, nw: 0.13, nt: 0.11,
  up: [0.07, 0.15], rest: [0.03, 0.08], bow: 0.1, kink: 0.03, hl: 0.14, hd: 0.11, bk: 0.11, bkw: 0.035, bill: 'duck',
  face: -0.12, pace: 0.65, turn: 0.7, feed: 'upend', nod: 0
};
const BUILD = {
  dabbler: {},
  swan: {
    bl: 0.6, bh: 0.17, bw: 0.14, stern: 0.9, tl: 0.06, tup: 0.55, nbf: 0.4, nbu: 0.6, nl: 0.5, nw: 0.065, nt: 0.035,
    up: [0.1, 0.4], rest: [-0.12, 0.17], bow: 0.55, kink: 0.1, hl: 0.08, hd: 0.045, bk: 0.085, bkw: 0.03, bill: 'swan',
    face: -0.45, pace: 0.55, turn: 0.5
  },
  goose: {
    bl: 0.56, bh: 0.19, bw: 0.12, stern: 0.5, tl: 0.07, tup: 0.35, nbf: 0.38, nbu: 0.6, nl: 0.3, nw: 0.065, nt: 0.045,
    up: [0.05, 0.28], rest: [0.02, 0.14], bow: 0.25, kink: 0.05, hl: 0.09, hd: 0.06, bk: 0.07, bkw: 0.03, bill: 'goose',
    face: -0.15, pace: 0.64, feed: 'dabble'
  },
  diver: {
    bl: 0.62, bh: 0.13, bw: 0.15, stern: -0.1, tl: 0.07, tup: 0.05, nbf: 0.34, nl: 0.11, nw: 0.13, nt: 0.11,
    up: [0.06, 0.13], rest: [0.02, 0.07], bow: 0, kink: 0, hl: 0.15, hd: 0.12, bk: 0.09, bkw: 0.04, face: -0.08,
    pace: 0.72, feed: 'dive'
  },
  eider: {
    bl: 0.64, bh: 0.15, bw: 0.16, stern: 0.15, tl: 0.06, tup: 0.2, nbf: 0.34, nl: 0.11, nw: 0.13, nt: 0.11,
    up: [0.06, 0.12], rest: [0.02, 0.07], bow: 0, kink: 0, hl: 0.16, hd: 0.09, bk: 0.1, bkw: 0.045, bill: 'wedge',
    face: -0.22, pace: 0.78, feed: 'dive'
  },
  loon: {
    bl: 0.7, bh: 0.1, bw: 0.12, stern: -0.15, tl: 0.03, tup: 0, nbf: 0.36, nbu: 0.4, nl: 0.16, nw: 0.11, nt: 0.08,
    up: [0.08, 0.12], rest: [0.04, 0.07], bow: 0.1, kink: 0.02, hl: 0.12, hd: 0.068, bk: 0.12, bkw: 0.025,
    bill: 'dagger', face: -0.02, pace: 0.8, turn: 0.55, feed: 'dive', chase: 1
  },
  grebe: {
    bl: 0.5, bh: 0.13, bw: 0.13, stern: 0.25, tl: 0, tup: 0, nbf: 0.38, nbu: 0.6, nl: 0.3, nw: 0.045, nt: 0.035,
    up: [0.04, 0.3], rest: [0, 0.13], bow: 0.15, kink: 0.05, hl: 0.1, hd: 0.055, bk: 0.11, bkw: 0.02, bill: 'dagger',
    face: -0.05, pace: 0.8, feed: 'dive', chase: 1
  },
  coot: {
    bl: 0.62, bh: 0.2, bw: 0.14, stern: 0.45, tl: 0.04, tup: 0.3, nbf: 0.36, nbu: 0.6, nl: 0.13, nw: 0.11, nt: 0.09,
    up: [0.06, 0.14], rest: [0.03, 0.09], bow: 0.1, kink: 0.02, hl: 0.13, hd: 0.09, bk: 0.07, bkw: 0.035, bill: 'coot',
    face: -0.1, pace: 0.7, feed: 'dive', nod: 0.5
  },
  pelican: {
    bl: 0.5, bh: 0.2, bw: 0.14, stern: 0.3, tl: 0.05, tup: 0.2, nbf: 0.36, nbu: 0.6, nl: 0.24, nw: 0.085, nt: 0.065,
    up: [0.0, 0.17], rest: [-0.05, 0.12], bow: 0.6, kink: 0.06, hl: 0.07, hd: 0.055, bk: 0.3, bkw: 0.05, bill: 'pouch',
    face: -0.38, pace: 0.52, turn: 0.5, feed: 'scoop'
  }
};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND = {
  Cairina: 'goose', Cygnus: 'swan', Alopochen: 'goose', Dendrocygna: 'goose', Anas: 'dabbler', Spatula: 'dabbler', Aix: 'dabbler',
  Aythya: 'diver', Bucephala: 'diver', Clangula: 'diver', Somateria: 'eider', Gavia: 'loon', Podiceps: 'grebe',
  Fulica: 'coot', Pelecanus: 'pelican', Mareca: 'dabbler', Tadorna: 'goose', Netta: 'diver', Mergus: 'diver', Melanitta: 'eider',
  Aechmophorus: 'grebe', Cepphus: 'diver', Phalaropus: 'dabbler', Lophonetta: 'dabbler', Oxyura: 'diver', Tachyeres: 'eider',
  Hymenolaimus: 'dabbler', Fratercula: 'diver'
};
/* a whistling duck: a duck that stands tall on the water, its neck upright and as thick as a duck's, a large head; an
   Egyptian goose: a thick neck of middle length, a small head, the stern high */
const GENERA = {
  Dendrocygna: {
    bl: 0.58, nl: 0.24, nw: 0.115, nt: 0.09, up: [0.05, 0.215], rest: [0.03, 0.12], bow: 0.12, kink: 0.03, bh: 0.18,
    stern: 0.3, tl: 0.04, hl: 0.12, hd: 0.085, bk: 0.085, bkw: 0.034, bill: 'duck', face: -0.1
  },
  Alopochen: {
    nl: 0.25, nw: 0.09, nt: 0.062, up: [0.05, 0.235], rest: [0.02, 0.12], bow: 0.2, kink: 0.04, bh: 0.2, stern: 0.6,
    hl: 0.1, hd: 0.07, bk: 0.065, bkw: 0.036
  },
  /* a Muscovy duck: long, low and heavy, a broad tail, a thick neck of a duck's length and a large flat head */
  Cairina: {
    bl: 0.66, bh: 0.165, bw: 0.17, stern: 0.2, tl: 0.13, nl: 0.19, nw: 0.12, nt: 0.095, up: [0.07, 0.165], rest: [0.03, 0.1], bow: 0.2, kink: 0.04,
    hl: 0.145, hd: 0.095, bk: 0.095, bkw: 0.04, bill: 'duck', face: -0.08
  },
  Aix: {hd: 0.09, stern: 0.6},
  Spatula: {bk: 0.11, bkw: 0.03},
  Bucephala: {hd: 0.13, hl: 0.14, bk: 0.07},
  Clangula: {bk: 0.06, hd: 0.09},
  Aythya: {hd: 0.11},
  /* a wigeon: a round head and a short bill */
  Mareca: {hd: 0.1, bk: 0.07, bkw: 0.03},
  Tadorna: {
    nl: 0.23, nw: 0.095, nt: 0.07, up: [0.05, 0.215], rest: [0.02, 0.12], bow: 0.15, kink: 0.04, bh: 0.2, stern: 0.5, hl: 0.105, hd: 0.08,
    bk: 0.085, bkw: 0.036, bill: 'duck'
  },
  /* a white-headed duck: a big head on a short neck, a bill swollen at its root, and a stiff tail that it holds up */
  Oxyura: {bh: 0.16, bw: 0.15, stern: 0.3, tl: 0.19, tup: 0.95, hl: 0.17, hd: 0.135, bk: 0.11, bkw: 0.055, nl: 0.12, up: [0.05, 0.14]},
  Netta: {hd: 0.135, hl: 0.15, bk: 0.085, bkw: 0.03, bh: 0.15, stern: 0.05},
  /* a goosander: long and low, a thin red bill with a hook, a mane down the nape */
  Mergus: {bl: 0.68, bh: 0.125, bw: 0.13, nl: 0.17, nw: 0.1, nt: 0.08, up: [0.06, 0.165], rest: [0.03, 0.08], hl: 0.13, hd: 0.085, bk: 0.11, bkw: 0.02, bill: 'dagger'},
  Melanitta: {bl: 0.62, bh: 0.15, hl: 0.15, hd: 0.095, bk: 0.095, bkw: 0.055},
  /* the western grebe carries the longest neck of them all, straight as a stick */
  Aechmophorus: {nl: 0.4, nw: 0.05, nt: 0.04, up: [0.03, 0.39], rest: [0, 0.16], bow: 0.12, kink: 0.03, hl: 0.095, bk: 0.115},
  /* an auk on the water: short and high-backed, a thin pointed bill */
  Cepphus: {bl: 0.6, bh: 0.16, bw: 0.15, stern: 0.2, nl: 0.13, nw: 0.12, nt: 0.09, up: [0.05, 0.15], hl: 0.12, hd: 0.085, bk: 0.095, bkw: 0.02, bill: 'dagger'},
  /* a puffin: rides high, a big round head, a bill as deep as it is long */
  Fratercula: {bl: 0.62, bh: 0.21, bw: 0.17, stern: 0.35, tl: 0.05, nl: 0.13, nw: 0.15, nt: 0.13, up: [0.05, 0.16], hl: 0.17, hd: 0.16, bk: 0.1, bkw: 0.05},
  /* a wader that swims: it rides high as a cork */
  Phalaropus: {bl: 0.6, bh: 0.2, bw: 0.13, stern: 0.4, nl: 0.19, nw: 0.085, nt: 0.06, up: [0.04, 0.19], hl: 0.1, hd: 0.075, bk: 0.115, bkw: 0.018, bill: 'dagger'}
};
function makeBuild(def) {
  const genus = def.latin.split(' ')[0],
    kind = KIND[genus] || 'dabbler',
    build = {...BASE, ...BUILD[kind], ...(GENERA[genus] || {}), kind, genus: genus};
  /* the swans that carry the neck straight; the bill a red-throated loon holds a little up */
  if (def.straight) {
    build.bow = 0.08;
    build.kink = 0.03;
    build.face = -0.12;
    build.up = [0.05, 0.44];
  }
  if (def.upbill) build.face = 0.12;
  /* what one kind has of its own: a pintail's longer neck */
  if (def.fr) Object.assign(build, def.fr);
  return build;
}
const frame = def => def._s || (def._s = makeBuild(def));
export const swimFrame = frame;

/* THE POSE, from how it feeds (feedMode, and how far: reach), how alert it is (alert), how far into a dive (dive) and
   the nod of its head. Out in pose, along the bird and up from the water, in shares of its size: 0 the body's tilt
   (less than 0: breast down); 1 how far it has gone down; 2,3 the base of the neck; 4,5 the middle of the neck; 6,7 the
   back of the head; 8 which way the head points */
/* rock: how far the water tips it, its breast up */
function solve(pose, build, feedMode, reach, alert, dive, nod, sleep, rock) {
  const reachEase = ease(reach),
    diveEase = ease(dive),
    headEase = ease(Math.min(1, dive * 2.5));
  let tilt = rock;
  if (feedMode === 'upend') tilt -= 1.3 * reachEase;
  tilt -= 0.3 * diveEase;
  const lift = -diveEase * (build.up[1] + build.hd * 1.6 + build.bh + 0.05) * 1.1,
    cosTilt = Math.cos(tilt),
    sinTilt = Math.sin(tilt);
  const baseAlongShare = build.nbf * build.bl,
    baseUpShare = build.nbu * build.bh,
    baseAlong = baseAlongShare * cosTilt - baseUpShare * sinTilt,
    baseUp = baseAlongShare * sinTilt + baseUpShare * cosTilt + lift;
  /* the head looks about, or rests on the shoulders */
  let headAlong = baseAlong + lerp(build.rest[0], build.up[0], alert) + nod,
    headUp = baseUp + lerp(build.rest[1], build.up[1], alert),
    headAngle = lerp(build.face - 0.15, build.face, alert);
  if (reachEase > 0) {
    /* tipped up: the neck goes on along the body, down into the water. Dabbling: the bill on the surface in front.
       Scooping: the bill under it */
    let tipAlong, tipUp, tipAngle;
    if (feedMode === 'upend') {
      tipAlong = baseAlong + cosTilt * build.nl * 0.85;
      tipUp = baseUp + sinTilt * build.nl * 0.85;
      tipAngle = tilt - 0.25;
    } else if (feedMode === 'scoop') {
      tipAlong = baseAlong + build.nl * 0.6;
      tipUp = build.hd * 0.2;
      tipAngle = -1.05;
    } else {
      tipAlong = baseAlong + build.nl * 0.72;
      tipUp = build.hd * 0.55;
      tipAngle = -0.55;
    }
    headAlong = lerp(headAlong, tipAlong, reachEase);
    headUp = lerp(headUp, tipUp, reachEase);
    headAngle = lerp(headAngle, tipAngle, reachEase);
  }
  /* into a dive: the head goes down to the water first, and the body follows it under */
  if (headEase > 0) {
    headAlong = lerp(headAlong, baseAlong + build.nl * 0.7, headEase);
    headUp = lerp(headUp, lift + build.hd * 0.3, headEase);
    headAngle = lerp(headAngle, -0.4, headEase);
  }
  /* asleep: the neck laid back over the shoulders, the head on the back, the bill in the feathers. A duck's head lies
     just behind its neck, a swan's further back */
  const asleep = sleep > 0 ? ease(sleep) : 0;
  if (asleep > 0) {
    headAlong = lerp(headAlong, (build.nl > 0.2 ? -0.05 : 0.13) * build.bl, asleep);
    headUp = lerp(headUp, build.bh * 0.98 + build.hd * (build.nl > 0.2 ? 0.28 : 0.34), asleep);
    headAngle = lerp(headAngle, 3.05, asleep);
  }
  /* the neck is shorter than its length: the middle of it is bent out to the side bow says */
  const neckDx = headAlong - baseAlong,
    neckDy = headUp - baseUp,
    neckLength = Math.hypot(neckDx, neckDy) || 1e-6,
    bendOut = Math.sqrt(Math.max(0, build.nl * build.nl * 0.25 - neckLength * neckLength * 0.25)) * build.bow;
  pose[0] = tilt;
  pose[1] = lift;
  pose[2] = baseAlong;
  pose[3] = baseUp;
  pose[4] = (baseAlong + headAlong) * 0.5 - (neckDy / neckLength) * bendOut;
  pose[5] = (baseUp + headUp) * 0.5 + (neckDx / neckLength) * bendOut;
  /* a neck laid back lies close along the back: what is too long of it is folded away in the feathers, not an open loop
     over the bird */
  if (asleep > 0) {
    pose[4] = lerp(pose[4], lerp(baseAlong, headAlong, 0.4) + build.nw * 0.2, asleep);
    pose[5] = lerp(pose[5], build.nl > 0.2 ? build.bh * 0.92 + build.nt * 0.3 : build.bh * 0.85, asleep);
  }
  pose[6] = headAlong;
  pose[7] = headUp;
  pose[8] = headAngle;
}

/* WHAT IT DOES. It rests, its head on its shoulders or looking about; it feeds as its kind does: a dabbling duck, a
   swan or a goose tips up, its tail in the air, or dabbles with its bill on the surface as it paddles slowly on; a
   diving duck, a loon, a grebe or a coot goes under and comes up again a little way on; a pelican scoops with its bill.
   Then it paddles to another place on its group's water. It starts and stops slowly and steers like a boat: what it
   eases is how sharply it turns (animal.k), never sharper than once round a circle as wide as two of its bodies, and it
   turns only as fast as that and its speed allow. fits(def, x, z) says whether it may swim there */
const TRAIL_LENGTH = 16,
  TREC = 0.5; /* the trail of the wake: where it was, every half second */
function start(animal, build, size, rest) {
  animal.v = animal.v1 = 0;
  animal.k = animal.k1 = 0;
  animal.w = 0;
  animal.st = 0;
  animal.t = random() * 8;
  animal.g = animal.g1 = 0;
  animal.gt = 0;
  animal.al = animal.al1 = animal.alertShown = 1;
  animal.dv = animal.dv1 = 0;
  animal.dvt = 0;
  animal.pm = animal.feedMode = null;
  animal.cycle = random();
  animal.feedTimer = 0;
  animal.lookTimer = 0;
  animal.tr = new Float32Array(TRAIL_LENGTH * 3);
  animal.trailCount = 0;
  animal.ti = 0;
  animal.tt = 0;
  animal.rg = [];
  animal.veer = 0; /* which way it turns from the shore */
  animal.ps = new Float64Array(10);
  animal.nod = 0;
  /* one of a group that rests (hours.js) is asleep already, but for one here and there */
  animal.tucked = rest && animal.seed < 0.85 ? 1 : 0;
  animal.sl = animal.sl1 = animal.tucked;
  if (animal.tucked) {
    animal.al = animal.al1 = animal.alertShown = 0;
    animal.t = 60 + random() * 240;
  }
}
/* where its body meets the water, or the ground it sits on (animal.sits: ponds.js) */
export const waterline = animal => (animal.sits ? animal.y : SEA);
/* ONE THAT SITS ON THE BANK stays where it is: it looks about, draws its head in, or sleeps with its bill in its feathers,
   for a minute or more each, and goes from one to the other as slowly as one that floats does */
function sit(animal, build, dt, rest) {
  animal.t -= dt;
  if (animal.t <= 0) {
    const roll = random();
    animal.tucked = roll < (rest ? 0.85 : 0.45) ? 1 : 0;
    animal.al = !animal.tucked && random() < 0.6 ? 1 : 0;
    animal.t = animal.tucked ? 60 + random() * 180 : 15 + random() * 45;
  }
  const rate = Math.min(1, dt * 0.6);
  animal.al1 += (animal.al - animal.al1) * rate;
  animal.alertShown += (animal.al1 - animal.alertShown) * rate;
  animal.sl1 += (animal.tucked - animal.sl1) * rate;
  animal.sl += (animal.sl1 - animal.sl) * rate;
  solve(animal.ps, build, null, 0, animal.alertShown, 0, 0, animal.sl, 0);
}
export function paddle(group, animal, def, dt, fits, time) {
  const size = def.size * animal.s,
    build = frame(def);
  if (animal.tr === undefined) {
    start(animal, build, size, group.g.rest);
    /* some of those on the bank are asleep already */
    if (animal.sits && animal.seed < 0.45) animal.tucked = animal.sl = animal.sl1 = 1;
  }
  if (animal.sits) return sit(animal, build, dt, group.g.rest);
  const bodyLength = build.bl * size,
    cruise = build.pace * Math.sqrt(size),
    maxCurve = Math.min(1 / bodyLength, build.turn / cruise);
  let wantSpeed = 0,
    wantCurve = 0,
    wantReach = 0;
  animal.t -= dt;
  const addRing = (x, z, r) => {
    animal.rg.push([x, z, time, r]);
    if (animal.rg.length > 3) animal.rg.shift();
  };
  if (animal.st === 1) {
    const toX = animal.targetX - animal.x,
      toZ = animal.targetZ - animal.z,
      distance = Math.hypot(toX, toZ);
    let turnNeeded = Math.atan2(toZ, toX) - animal.h;
    turnNeeded = Math.atan2(Math.sin(turnNeeded), Math.cos(turnNeeded));
    /* there; or so near that it would only go round it */
    if (
      distance < 0.3 * size + bodyLength * 0.5 ||
      (distance < 2.4 / maxCurve && Math.abs(turnNeeded) > 1.2) ||
      animal.t < -60
    )
      arrive(animal, def, build, group.g.rest);
    else {
      wantCurve = clamp(turnNeeded * 1.6, -1, 1) * maxCurve;
      wantSpeed =
        cruise * Math.min(1, 0.3 + distance / (2 * size)) * (0.55 + 0.45 * smooth(-0.3, 0.9, Math.cos(turnNeeded)));
      /* it looks ahead: water that is too shallow, or land, and it turns away to other water */
      if ((animal.lookTimer -= dt) <= 0) {
        animal.lookTimer = 0.4;
        const lookAhead = 2.4 / maxCurve + animal.v * 2;
        const clear = turned =>
          fits(def, animal.x + Math.cos(animal.h + turned) * lookAhead, animal.z + Math.sin(animal.h + turned) * lookAhead);
        if (clear(0) && clear(0.5) && clear(-0.5)) animal.veer = 0;
        else if (!animal.veer) {
          /* to one side, the one that comes free soonest, and it keeps to that until the water is clear before it: one that
             chose anew at every look went straight on, up the bank */
          animal.veer = random() < 0.5 ? 1 : -1;
          for (let turned = 0.5; turned < 3; turned += 0.5)
            if (clear(turned) !== clear(-turned)) {
              animal.veer = clear(turned) ? 1 : -1;
              break;
            }
          if (!pick(group, animal, def, build, size, fits, 1)) arrive(animal, def, build, group.g.rest);
        }
      }
      if (animal.veer) wantCurve = animal.veer * maxCurve;
    }
  } else if (animal.st === 0) {
    /* feeding: the way of its kind. The pose changes from one way to another only once the head is up */
    if (animal.pm !== animal.feedMode && animal.g < 0.02 && animal.dv < 0.02) animal.pm = animal.feedMode;
    const mode = animal.pm === animal.feedMode ? animal.feedMode : null;
    animal.feedTimer -= dt;
    if (mode === 'upend') {
      if (animal.feedTimer <= 0) {
        animal.gt = animal.gt ? 0 : 1;
        animal.feedTimer = animal.gt ? 3 + random() * 4 : 2 + random() * 4;
        addRing(
          animal.x + Math.cos(animal.h) * bodyLength * 0.4, animal.z + Math.sin(animal.h) * bodyLength * 0.4,
          build.bw * size
        );
      }
      wantReach = animal.gt;
    } else if (mode === 'dabble') {
      wantReach = 1 - 0.16 * (0.5 + 0.5 * drift(time, animal.seed, 3, 2.4));
      wantSpeed = cruise * 0.22;
      wantCurve = Math.sin(time * 0.23 + animal.ph * 5) * 0.6 * maxCurve;
    } else if (mode === 'scoop') {
      if (animal.feedTimer <= 0) {
        animal.gt = animal.gt ? 0 : 1;
        animal.feedTimer = animal.gt ? 1.6 + random() : 3 + random() * 5;
        if (animal.gt)
          addRing(
            animal.x + Math.cos(animal.h) * bodyLength * 0.9, animal.z + Math.sin(animal.h) * bodyLength * 0.9,
            build.bw * size * 1.5
          );
      }
      wantReach = animal.gt;
      wantSpeed = cruise * 0.25;
      wantCurve = Math.sin(time * 0.17 + animal.ph * 5) * 0.5 * maxCurve;
    } else if (mode === 'dive') {
      /* down, a while under, up again a little way on, a while on the surface */
      if (animal.dvt === 1 && animal.dv > 0.985) {
        animal.st = 3;
        animal.feedTimer = 5 + random() * 8;
      } else if (animal.feedTimer <= 0 && animal.dvt === 0 && animal.dv < 0.02 && animal.t > 0) {
        animal.dvt = 1;
        addRing(animal.x, animal.z, build.bw * size);
      }
      wantSpeed = animal.dvt ? cruise * 0.35 : 0;
    }
    /* paddling slowly as it feeds, it looks ahead too, and stops where the water ends */
    if (wantSpeed > 0 && (animal.lookTimer -= dt) <= 0) {
      animal.lookTimer = 0.4;
      const lookAhead = 1.2 / maxCurve + animal.v * 2;
      if (!fits(def, animal.x + Math.cos(animal.h) * lookAhead, animal.z + Math.sin(animal.h) * lookAhead)) {
        animal.blk = 1;
        animal.t = Math.min(animal.t, 0);
      }
    }
    if (animal.blk) {
      wantSpeed = 0;
      wantReach = 0;
      animal.gt = 0;
    }
    /* time to move on: once the head is up and it is on the surface */
    if (animal.t <= 0 && animal.sl > 0.03) {
      /* it wakes first */
      animal.tucked = 0;
      animal.al = 1;
      animal.t = 0.3;
    } else if (animal.t <= 0 && animal.g < 0.1 && animal.dv < 0.02 && animal.dvt === 0) {
      animal.feedMode = null;
      animal.gt = 0;
      if (pick(group, animal, def, build, size, fits, animal.blk ? 1 : 0)) animal.blk = 0;
      else animal.t = 3;
    }
  }
  if (animal.st === 3) {
    /* under water, unseen: a loon and a grebe chase fish, faster than they paddle (a loon 1.1 m/s), and come up some
       way on; a diving duck, an eider and a coot go down to the bottom and come up near where they went under */
    wantSpeed = cruise * (build.chase ? 1.5 : 0.22);
    wantCurve = Math.sin(time * 0.2 + animal.ph * 3) * 0.5 * maxCurve;
    if ((animal.lookTimer -= dt) <= 0) {
      animal.lookTimer = 0.4;
      const lookAhead = 2.4 / maxCurve + animal.v * 2;
      if (!fits(def, animal.x + Math.cos(animal.h) * lookAhead, animal.z + Math.sin(animal.h) * lookAhead))
        animal.feedTimer = Math.min(animal.feedTimer, 0);
    }
    animal.feedTimer -= dt;
    if (animal.feedTimer <= 0) {
      animal.st = 0;
      animal.dvt = 0;
      animal.feedTimer = 3 + random() * 6;
      addRing(animal.x, animal.z, build.bw * size);
    }
  }
  /* eased in two steps, so that not even the change of speed or of turn jumps */
  const easeSpeed = Math.min(1, dt * 1.6),
    easeTurn = Math.min(1, dt * 1.6);
  animal.v1 += (wantSpeed - animal.v1) * easeSpeed;
  animal.v += (animal.v1 - animal.v) * easeSpeed;
  animal.k1 += (wantCurve - animal.k1) * easeTurn;
  animal.k += (animal.k1 - animal.k) * easeTurn;
  /* a bird that rests on the water lies head to the wind: it comes round slowly where it floats, with a foot, once the
     wind is more than a breath (animal.pv, eased as the rest) */
  {
    let restTurn = 0;
    if (
      animal.st === 0 &&
      !animal.feedMode &&
      !animal.pm &&
      animal.dv < 0.02 &&
      WIND.k > 0.4 &&
      !WIND.under &&
      !group.show
    ) {
      const turnToWind = Math.atan2(Math.sin(WIND.az + Math.PI - animal.h), Math.cos(WIND.az + Math.PI - animal.h));
      restTurn = clamp(turnToWind * 0.35, -0.22, 0.22) * smooth(0.1, 0.3, Math.abs(turnToWind));
    }
    animal.pv1 = (animal.pv1 || 0) + (restTurn - (animal.pv1 || 0)) * easeSpeed;
    animal.pv = (animal.pv || 0) + (animal.pv1 - (animal.pv || 0)) * easeSpeed;
  }
  animal.w = animal.k * animal.v + animal.pv;
  animal.h += animal.w * dt;
  const step = animal.v * dt;
  animal.x += Math.cos(animal.h) * step;
  animal.z += Math.sin(animal.h) * step;
  animal.cycle += step / (bodyLength * 0.5);
  /* the head goes down to feed, the tail up, in a second; a dive takes less than one */
  const reachRate = Math.min(1, dt * 4);
  animal.g1 += (wantReach - animal.g1) * reachRate;
  animal.g += (animal.g1 - animal.g) * reachRate;
  const diveRate = Math.min(1, dt * 5);
  animal.dv1 += (animal.dvt - animal.dv1) * diveRate;
  animal.dv += (animal.dv1 - animal.dv) * diveRate;
  const alertRate = Math.min(1, dt * 0.6);
  animal.al1 += ((animal.al || animal.st || animal.feedMode ? 1 : 0) - animal.al1) * alertRate;
  animal.alertShown += (animal.al1 - animal.alertShown) * alertRate;
  /* the head of a coot goes to and fro with each stroke of its feet; of any other a little */
  animal.nod =
    (build.nod || 0.22) * 0.06 * Math.sin(animal.cycle * TAU) * Math.min(1, animal.v / cruise) * (1 - animal.g);
  /* the trail of the wake */
  animal.tt += dt;
  if (animal.tt >= TREC || !animal.trailCount) {
    animal.tt = 0;
    animal.ti = (animal.ti + TRAIL_LENGTH - 1) % TRAIL_LENGTH;
    const offset = animal.ti * 3;
    animal.tr[offset] = animal.x;
    animal.tr[offset + 1] = animal.z;
    animal.tr[offset + 2] = animal.v;
    if (animal.trailCount < TRAIL_LENGTH) animal.trailCount++;
  }
  animal.sl1 += ((animal.tucked && !animal.st ? 1 : 0) - animal.sl1) * alertRate;
  animal.sl += (animal.sl1 - animal.sl) * alertRate;
  if (animal.sl < 0.002 && !animal.tucked) animal.sl = 0;
  /* the small waves tip it, and its neck sinks a little and is drawn up again */
  const rock = 0.035 * drift(time, animal.seed, 2, 1.5) * (1 - animal.g),
    awake = animal.alertShown * (1 - 0.16 * (0.5 + 0.5 * drift(time, animal.seed, 4, 0.45)));
  solve(animal.ps, build, animal.pm, animal.g, awake, animal.dv, animal.nod, animal.sl, rock);
}
/* come to a rest at the place it has reached: it feeds there, or rests */
function arrive(animal, def, build, rest) {
  animal.st = 0;
  animal.dvt = 0;
  if (rest) {
    animal.feedMode = null;
    animal.tucked = random() < 0.85 ? 1 : 0;
    animal.al = animal.tucked ? 0 : 1;
    animal.t = animal.tucked ? 90 + random() * 240 : 10 + random() * 20;
    return;
  }
  if (!def.nograze && random() < 0.75) {
    const feedKind = build.feed;
    animal.feedMode =
      feedKind === 'upend'
        ? random() < 0.6
          ? 'upend'
          : 'dabble'
        : feedKind === 'dive' && build.kind === 'coot'
          ? random() < 0.6
            ? 'dive'
            : 'dabble'
          : feedKind;
    animal.t = 10 + random() * 25;
    animal.feedTimer = 1 + random() * 2;
    animal.gt = 0;
    animal.al = 1;
  } else {
    animal.feedMode = null;
    animal.t = 8 + random() * 25;
    animal.al = random() < 0.55 ? 1 : 0;
  }
}
/* another place on its group's water: best ahead of it, clear of the others; away, if it must turn from the shore */
function pick(group, animal, def, build, size, fits, away) {
  let best = null,
    bestScore = -1e9;
  for (let k = 0; k < 8; k++) {
    const angle = random() * TAU,
      spread = Math.sqrt(random()) * group.rad,
      x = group.x + Math.cos(angle) * spread,
      z = group.z + Math.sin(angle) * spread,
      dx = x - animal.x,
      dz = z - animal.z,
      distance = Math.hypot(dx, dz);
    if (distance < 2 * size || !fits(def, x, z)) continue;
    let clear = true;
    for (const other of group.list)
      if (
        other !== animal &&
        (Math.hypot(other.x - x, other.z - z) < size * 1.6 ||
          (other.st === 1 && Math.hypot(other.targetX - x, other.targetZ - z) < size * 1.6))
      ) {
        clear = false;
        break;
      }
    if (!clear) continue;
    const ahead = (dx * Math.cos(animal.h) + dz * Math.sin(animal.h)) / distance,
      score = (away ? -ahead : ahead) + random() * 0.8;
    if (score > bestScore) {
      bestScore = score;
      best = [x, z];
    }
  }
  if (!best) return false;
  animal.targetX = best[0];
  animal.targetZ = best[1];
  animal.st = 1;
  animal.t = 0;
  animal.feedMode = null;
  animal.gt = 0;
  animal.al = 1;
  return true;
}

/* THE PAINT. A stroke through three points, each given along the bird, up from the water, and to its right, in metres;
   lift brings it toward the eye by that share of the bird's size, so that what lies on the body is painted over it */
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
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, lift, opacity) {
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  return put(
    strokes, originX + aheadX * along0 - aheadZ * side0 + liftX, originY + up0 + liftY,
    originZ + aheadZ * along0 + aheadX * side0 + liftZ, originX + aheadX * along1 - aheadZ * side1 + liftX,
    originY + up1 + liftY, originZ + aheadZ * along1 + aheadX * side1 + liftZ,
    originX + aheadX * along2 - aheadZ * side2 + liftX, originY + up2 + liftY,
    originZ + aheadZ * along2 + aheadX * side2 + liftZ, width, c1, c2, shape, birth, dry, baseOpacity * opacity,
    (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}
const UP_NORMAL = [0, 1, 0];

/* THE PLUMAGE of a kind, from nature.js: one table for the drake (or for both, where they are alike) and one for the
   duck. col the flanks, col2 the head; breast, back (and folded wings), stern, tail, bill, tip (of the bill), crown,
   cheek, ring (round the neck), throat, spec (the bright patch on the wing), patch (on the flank), crest, check (the
   white dots on a loon's back), shield, knob, pouch, feet, neckc (the neck, where it is not the head's), brow (a stripe
   over the eye), sail (a mandarin's), pin (the long tail feathers), ruff, eye, prim (the long feathers of the wing);
   mott (the dark middles of the feathers of flank and back: a hen's mottling; pale: a mandarin hen's spots), scal (pale
   edges to the feathers of the back: a whistling duck's), line (a dark line through the eye), mask (a patch round the
   eye: an Egyptian goose's), spot (a dark spot on the breast), wingbar (white along the folded wing). fem the duck's
   flanks, femh her head, femb her bill, femp what else she has of her own, by the same names. Every plumage has every
   name, null where the kind has none: one make-up for all */
const NONE = {};
function plumage(def, female) {
  const cacheKey = female ? '_pf' : '_pm';
  if (def[cacheKey]) return def[cacheKey];
  const body = def.col,
    femaleColour = female && def.fem ? def.fem : null,
    source = femaleColour ? def.femp || NONE : def,
    headColour = femaleColour ? def.femh || times(femaleColour, 1.08) : def.col2 || body;
  return (def[cacheKey] = {
    fl: femaleColour || body, hd: headColour,
    nk: femaleColour ? def.femh || times(femaleColour, 1.05) : def.neckc || headColour,
    br: source.breast || (femaleColour ? times(femaleColour, 1.05) : body),
    bk: source.back || (femaleColour ? times(femaleColour, 0.78) : times(body, 0.9)),
    st: source.stern || (femaleColour ? times(femaleColour, 0.9) : body),
    tl: source.tail || source.stern || (femaleColour ? times(femaleColour, 0.75) : times(body, 0.85)),
    bill: (femaleColour && def.femb) || def.bill || [0.2, 0.18, 0.16], tip: source.tip || null,
    crown: source.crown || null, cheek: source.cheek || null, ring: source.ring || null, throat: source.throat || null,
    spec: source.spec || def.spec || null, patch: source.patch || null, crest: source.crest || null,
    check: source.check || null, shield: source.shield || null, knob: source.knob || null, pouch: source.pouch || null,
    brow: source.brow || null, sail: source.sail || null, pin: source.pin || null, ruff: source.ruff || null,
    feet: def.feet || null, eye: source.eye || null, prim: source.prim || null, mott: source.mott || null,
    scal: source.scal || null, line: source.line || null, mask: source.mask || null, spot: source.spot || null,
    wingbar: source.wingbar || null
  });
}

/* the wake: where the bird was secondsAgo seconds ago (into wakePoint) and which way it was going (wakeNormal, across),
   from its trail */
const wakePoint = [0, 0],
  wakeNormal = [0, 0];
function wakeAt(animal, secondsAgo) {
  let x, z;
  if (secondsAgo <= animal.tt || animal.trailCount < 1) {
    const t = animal.tt > 0 ? secondsAgo / animal.tt : 0,
      offset = animal.ti * 3;
    x = lerp(animal.x, animal.tr[offset], t);
    z = lerp(animal.z, animal.tr[offset + 1], t);
  } else {
    const steps = (secondsAgo - animal.tt) / TREC,
      index = Math.min(Math.floor(steps), animal.trailCount - 1),
      nextIndex = Math.min(index + 1, animal.trailCount - 1),
      t = nextIndex > index ? steps - index : 0,
      offset0 = ((animal.ti + index) % TRAIL_LENGTH) * 3,
      offset1 = ((animal.ti + nextIndex) % TRAIL_LENGTH) * 3;
    x = lerp(animal.tr[offset0], animal.tr[offset1], t);
    z = lerp(animal.tr[offset0 + 1], animal.tr[offset1 + 1], t);
  }
  wakePoint[0] = x;
  wakePoint[1] = z;
}
function wakeAcross(animal, secondsAgo) {
  wakeAt(animal, secondsAgo + 0.3);
  const x1 = wakePoint[0],
    z1 = wakePoint[1];
  wakeAt(animal, Math.max(0, secondsAgo - 0.3));
  const dx = wakePoint[0] - x1,
    dz = wakePoint[1] - z1,
    length = Math.hypot(dx, dz);
  if (length > 1e-4) {
    wakeNormal[0] = -dz / length;
    wakeNormal[1] = dx / length;
  } else {
    wakeNormal[0] = -Math.sin(animal.h);
    wakeNormal[1] = Math.cos(animal.h);
  }
}

/* WHAT THE WATER TAKES: a wake behind a bird that paddles, the water parted at its breast, a soft line round it where
   it floats, and rings where it went under, came up or tipped up. waterStrokes is a layer of soft strokes that lie on
   the water */
function water(waterStrokes, animal, def, build, size, time, near, skyColour, lowEye) {
  const bodyLength = build.bl * size,
    cruise = build.pace * Math.sqrt(size),
    halfWidth = build.bw * size,
    waterY = SEA + 0.015,
    heading = animal.h,
    cosHeading = Math.cos(heading),
    sinHeading = Math.sin(heading),
    speedShare = smooth(0.06, 0.5, animal.v / cruise) * (1 - animal.dv);
  const pale = capped(
      mix3(
        skyColour, [LIGHT.pale[0] * LIGHT.tint[0], LIGHT.pale[1] * LIGHT.tint[1], LIGHT.pale[2] * LIGHT.tint[2]], 0.45
      )
    ),
    dark = times(skyColour, 0.7);
  let strokeNo = 0;
  const waterStroke = (x0, z0, x1, z1, x2, z2, width, c1, c2, shape, dry, opacity) => {
    if (opacity <= 0.004) return;
    const index = put(
      waterStrokes, x0, waterY, z0, x1, waterY, z1, x2, waterY, z2, width, c1, c2, shape, birth, dry,
      baseOpacity * opacity * near, (animal.seed + strokeNo++ * 0.0613) % 1
    );
    lie(waterStrokes, index, UP_NORMAL);
  };
  /* where it floats: a soft ring round the body, darker where the water is in its shade */
  if (animal.dv < 0.9) {
    const floating = 1 - animal.dv,
      dirX = cosHeading,
      dirZ = sinHeading;
    waterStroke(
      animal.x - dirX * bodyLength * 0.62, animal.z - dirZ * bodyLength * 0.62, animal.x, animal.z,
      animal.x + dirX * bodyLength * 0.58, animal.z + dirZ * bodyLength * 0.58, halfWidth * 2.7, dark, pale, 4, 0.3,
      0.22 * floating
    );
    /* the water parted at its breast */
    if (speedShare > 0) {
      const breastX = animal.x + dirX * bodyLength * 0.5,
        breastZ = animal.z + dirZ * bodyLength * 0.5;
      waterStroke(
        breastX - sinHeading * halfWidth * 1.25 - dirX * bodyLength * 0.08,
        breastZ + cosHeading * halfWidth * 1.25 - dirZ * bodyLength * 0.08, breastX + dirX * bodyLength * 0.1,
        breastZ + dirZ * bodyLength * 0.1, breastX + sinHeading * halfWidth * 1.25 - dirX * bodyLength * 0.08,
        breastZ - cosHeading * halfWidth * 1.25 - dirZ * bodyLength * 0.08, size * 0.05, pale, pale, 1, 0.4,
        0.5 * speedShare
      );
    }
  }
  /* tipped up it keeps the water moving round it with its feet: two rings that go out from it, one after the other */
  const paddling = animal.pm === 'upend' ? smooth(0.5, 1, animal.g) : 0;
  if (paddling > 0)
    for (let ring = 0; ring < 2; ring++) {
      const turns = time * 0.55 + animal.ph + ring / 2,
        age = turns - Math.floor(turns),
        radius = halfWidth * (1.25 + 1.9 * age),
        strength = 0.42 * Math.sin(PI * age) * paddling;
      for (let k = 0; k < 4; k++) {
        const angle = (k * PI) / 2 + heading + ring * 0.7,
          ringColour = ring ? dark : pale;
        waterStroke(
          animal.x + Math.cos(angle) * radius, animal.z + Math.sin(angle) * radius,
          animal.x + Math.cos(angle + PI / 4) * radius * 1.08, animal.z + Math.sin(angle + PI / 4) * radius * 1.08,
          animal.x + Math.cos(angle + PI / 2) * radius, animal.z + Math.sin(angle + PI / 2) * radius,
          size * 0.05 + radius * 0.12, ringColour, ringColour, 4, 0.5, strength
        );
      }
    }
  /* the wake: two arms that open out behind it, as far as where it was four seconds ago, and the furrow it leaves. From
     low over the water (lowEye) an arm that lies flat is a thin line: it is painted broader there, as the low eye sees
     the swell of it */
  if (speedShare > 0 && animal.trailCount > 2) {
    const nearAge = 1.6,
      farAge = 4,
      sternX = animal.x - cosHeading * bodyLength * 0.45,
      sternZ = animal.z - sinHeading * bodyLength * 0.45;
    wakeAt(animal, nearAge);
    const arm1X = wakePoint[0],
      arm1Z = wakePoint[1];
    wakeAcross(animal, nearAge);
    const arm1NormalX = wakeNormal[0],
      arm1NormalZ = wakeNormal[1];
    wakeAt(animal, farAge);
    const arm2X = wakePoint[0],
      arm2Z = wakePoint[1];
    wakeAcross(animal, farAge);
    const arm2NormalX = wakeNormal[0],
      arm2NormalZ = wakeNormal[1];
    const spread1 = halfWidth * 0.9 + 0.42 * Math.hypot(arm1X - sternX, arm1Z - sternZ),
      spread2 = halfWidth * 0.9 + 0.42 * Math.hypot(arm2X - sternX, arm2Z - sternZ);
    for (let sign = -1; sign <= 1; sign += 2)
      waterStroke(
        sternX - sinHeading * sign * halfWidth * 0.8, sternZ + cosHeading * sign * halfWidth * 0.8,
        arm1X + arm1NormalX * sign * spread1, arm1Z + arm1NormalZ * sign * spread1,
        arm2X + arm2NormalX * sign * spread2, arm2Z + arm2NormalZ * sign * spread2, size * (0.15 + 0.22 * lowEye), pale,
        mix3(pale, skyColour, 0.5), 4, 0.6, (0.26 + 0.12 * lowEye) * speedShare
      );
    /* and the dark side of the swell, within each arm: on pale water it is this that shows */
    for (let sign = -1; sign <= 1; sign += 2)
      waterStroke(
        sternX - sinHeading * sign * halfWidth * 0.5, sternZ + cosHeading * sign * halfWidth * 0.5,
        arm1X + arm1NormalX * sign * (spread1 - size * 0.17), arm1Z + arm1NormalZ * sign * (spread1 - size * 0.17),
        arm2X + arm2NormalX * sign * (spread2 - size * 0.2), arm2Z + arm2NormalZ * sign * (spread2 - size * 0.2),
        size * (0.1 + 0.16 * lowEye), dark, mix3(dark, skyColour, 0.5), 4, 0.6, (0.24 + 0.14 * lowEye) * speedShare
      );
    wakeAt(animal, 1.6);
    waterStroke(
      sternX, sternZ, (sternX + wakePoint[0]) * 0.5, (sternZ + wakePoint[1]) * 0.5, wakePoint[0], wakePoint[1],
      halfWidth * 1.3, pale, skyColour, 4, 0.3, 0.25 * speedShare
    );
  }
  /* rings: they go out and fade in three seconds */
  for (const ringRec of animal.rg) {
    const age = time - ringRec[2];
    if (age > 3 || age < 0) continue;
    const ringRadius = ringRec[3] + age * 0.18 * Math.sqrt(size),
      opacity = 0.3 * (1 - age / 3) ** 2 * smooth(0, 0.4, age);
    for (let k = 0; k < 4; k++) {
      const angle = (k * PI) / 2 + ringRec[2] * 7.3,
        x0 = ringRec[0] + Math.cos(angle) * ringRadius,
        z0 = ringRec[1] + Math.sin(angle) * ringRadius,
        x2 = ringRec[0] + Math.cos(angle + PI / 2) * ringRadius,
        z2 = ringRec[1] + Math.sin(angle + PI / 2) * ringRadius,
        midX = ringRec[0] + Math.cos(angle + PI / 4) * ringRadius,
        midZ = ringRec[1] + Math.sin(angle + PI / 4) * ringRadius;
      waterStroke(x0, z0, midX, midZ, x2, z2, size * 0.06 + ringRadius * 0.1, pale, pale, 4, 0.6, opacity);
    }
  }
}

export function swimmer(layer, waterStrokes, opacity, birthSecond, animal, def, time, wnear) {
  const size = def.size * animal.s,
    build = frame(def),
    pose = animal.ps,
    colours = plumage(def, !animal.male);
  strokes = layer;
  baseOpacity = opacity;
  birth = birthSecond;
  strokeSeed = animal.seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  /* it rides on the small waves, never twice alike; and each push of its feet takes it on a little, now from the one
     side and now from the other */
  const paddles = animal.sits ? 0 : Math.min(1, (animal.v || 0) / (0.4 * Math.sqrt(size))),
    surges = 0.008 * size * paddles * Math.sin(animal.cycle * TAU + 1),
    sways = 0.007 * size * paddles * Math.sin(animal.cycle * PI);
  originX = animal.x + aheadX * surges - aheadZ * sways;
  originY = animal.sits ? animal.y : SEA + drift(time, animal.seed, 1, 1.5) * 0.013 * size;
  originZ = animal.z + aheadZ * surges + aheadX * sways;
  const vx = cam.x - animal.x,
    vy = cam.y - originY,
    vz = cam.z - animal.z,
    dist = Math.hypot(vx, vy, vz) || 1;
  toEyeX = (vx / dist) * size;
  toEyeY = (vy / dist) * size;
  toEyeZ = (vz / dist) * size;
  /* the water's colours: the low sky it mirrors, on the side toward the sun or away from it */
  const flatDist = Math.hypot(vx, vz) || 1,
    sunSide = clamp(0.5 - (0.5 * (vx * SUNH[0] + vz * SUNH[2])) / flatDist, 0, 1),
    skyColour = mix3(LIGHT.sky[0], LIGHT.sky[1], Math.pow(sunSide, 1.6));
  if (wnear > 0 && !animal.sits)
    water(waterStrokes, animal, def, build, size, time, wnear, skyColour, 1 - smooth(0.08, 0.4, Math.abs(vy) / dist));
  if (animal.dv > 0.985) return; /* under water */
  /* how large it stands on the picture: showMasses the masses, showDetail what shows from some 16 px of bird, showFine
     from 40 px */
  const screenShare = ((size / dist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    showMasses = smooth(0.008, 0.013, screenShare),
    showDetail = smooth(0.02, 0.036, screenShare),
    showFine = smooth(0.05, 0.09, screenShare),
    far = showMasses <= 0;
  /* which side is turned to the eye, and how far: 1 its right, -1 its left, 0 seen end on */
  const sideSeen = clamp((-aheadZ * vx + aheadX * vz) / flatDist, -1, 1);
  /* THE LIGHT: the side turned to the eye is in the sun or in the shade, the far wing darker */
  const seen = animal.sv,
    light = lit(FULL_LIGHT, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], seen, originY + size, 0.86);
  const sunShare = 0.5 + 0.5 * clamp((-aheadZ * SUNH[0] + aheadX * SUNH[2]) * sideSeen * 1.6, -1, 1),
    nearShade = lerp(0.76, 1.04, sunShare),
    farShade = 0.66,
    wingShade = sign => lerp(farShade, nearShade, 0.5 + 0.5 * sign * sideSeen);
  const shade = (albedo, level) =>
    capped([albedo[0] * light[0] * level, albedo[1] * light[1] * level, albedo[2] * light[2] * level]);
  const flankColour = shade(colours.fl, nearShade),
    backColour = shade(colours.bk, nearShade),
    breastColour = shade(colours.br, nearShade),
    sternColour = shade(colours.st, nearShade),
    headColour = shade(colours.hd, nearShade),
    neckColour = shade(colours.nk, nearShade),
    billColour = shade(colours.bill, nearShade),
    darkColour = shade(times(colours.hd, 0.15), nearShade);
  /* THE POSE, from paddle */
  const unit = size,
    tilt = pose[0],
    cosTilt = Math.cos(tilt),
    sinTilt = Math.sin(tilt),
    lift = pose[1] * unit,
    baseAlong = pose[2] * unit,
    baseUp = pose[3] * unit,
    midAlong = pose[4] * unit,
    midUp = pose[5] * unit,
    headAlong = pose[6] * unit,
    headUp = pose[7] * unit,
    headAngle = pose[8];
  const bodyLength = build.bl * unit,
    bodyHeight = build.bh * unit,
    halfWidth = build.bw * unit,
    ratio = bodyHeight / bodyLength,
    alongAt = (x, height) => (x * cosTilt - height * sinTilt) * bodyLength,
    upAt = (x, height) =>
      (x * sinTilt + height * cosTilt) * bodyLength +
      lift; /* a place on the body: along it and up from the water, in shares of its length */
  const headCos = Math.cos(headAngle),
    headSin = Math.sin(headAngle),
    headLength = build.hl * unit,
    headDepth = build.hd * unit,
    billLength = build.bk * unit * (1 - 0.75 * animal.sl), /* the rest of it is in the feathers */
    stern = build.stern,
    flankOffset = sideSeen * halfWidth * 0.85; /* the flank turned to the eye */
  /* THE BODY, as much of it as is out of the water. The flank turned to the eye, from the round breast to the stern;
     over it the body as it shows from above, as wide as the bird when the eye looks down on it and no higher than the
     flank when it looks across; the breast, which shows when the bird swims toward the eye or away; the stern,
     raised or low */
  const elevation = Math.abs(vy) / dist,
    endOn = smooth(0.45, 0.95, 1 - Math.abs(sideSeen)),
    facing = (aheadX * vx + aheadZ * vz) / flatDist,
    frontShare = endOn * smooth(0, 0.5, facing),
    backShare = endOn * smooth(0, 0.5, -facing),
    tippedUp = animal.pm === 'upend' ? ease(animal.g) : 0,
    asleep = animal.sl > 0 ? ease(animal.sl) : 0;
  /* seen from before or behind and from low, a folded wing is a stroke seen end on, a flap beside the body: there the
     two are painted as one mass across the back (wingsMerged, below) */
  const wingsMerged = lerp(smooth(0.12, 0.5, Math.abs(sideSeen)), 1, smooth(0.3, 0.6, elevation));
  strokeIndex = 0;
  stroke(
    alongAt(0.46, ratio * 0.08), upAt(0.46, ratio * 0.08), flankOffset * 0.6, alongAt(0, -ratio * 0.04),
    upAt(0, -ratio * 0.04), flankOffset * 1.1, alongAt(-0.44, ratio * stern * 0.7), upAt(-0.44, ratio * stern * 0.7),
    flankOffset * 0.4, bodyHeight * 1.8, flankColour, times(flankColour, 1.04), 1, 0.25, 0, 1
  );
  if (far) {
    strokeIndex = 10;
    stroke(
      baseAlong, baseUp, 0, midAlong, midUp, 0, headAlong, headUp, 0, build.nw * unit * 1.1, neckColour, headColour, 1,
      0.3, 0, 1
    );
    strokeIndex = 12;
    stroke(
      headAlong - headCos * headLength * 0.2, headUp - headSin * headLength * 0.2, 0,
      headAlong + headCos * headLength * 0.5, headUp + headSin * headLength * 0.5, 0,
      headAlong + headCos * (headLength + billLength), headUp + headSin * (headLength + billLength), 0, headDepth * 1.1,
      headColour, billColour, 1, 0.3, 0, 1
    );
    return;
  }
  const topColour = mix3(flankColour, backColour, 0.25 + 0.5 * elevation);
  strokeIndex = 1;
  stroke(
    alongAt(0.42, ratio * 0.4), upAt(0.42, ratio * 0.4), 0, alongAt(-0.02, ratio * 0.48), upAt(-0.02, ratio * 0.48), 0,
    alongAt(-0.48, ratio * (0.42 + stern * 0.45)), upAt(-0.48, ratio * (0.42 + stern * 0.45)), 0,
    lerp(bodyHeight * 0.85, halfWidth * 2, elevation), topColour, times(topColour, 1.05), 1, 0.3, 0.004, showMasses
  );
  /* from the side the breast is round before the flank, in its own colour */
  if (endOn < 1) {
    strokeIndex = 43;
    stroke(
      alongAt(0.27, ratio * 0.84), upAt(0.27, ratio * 0.84), flankOffset * 0.45, alongAt(0.45, ratio * 0.3),
      upAt(0.45, ratio * 0.3), flankOffset * 0.5, alongAt(0.31, -ratio * 0.35), upAt(0.31, -ratio * 0.35),
      flankOffset * 0.5, bodyHeight * 0.9, times(breastColour, 1.05), breastColour, 2, 0.3, 0.009,
      showMasses * (1 - endOn) * (1 - tippedUp)
    );
  }
  if (endOn > 0) {
    /* seen end on it is a dome on the water, as broad as the bird */
    strokeIndex = 2;
    stroke(
      alongAt(0.34, ratio * 0.98), upAt(0.34, ratio * 0.98), 0, alongAt(0.38, ratio * 0.26), upAt(0.38, ratio * 0.26), 0,
      alongAt(0.34, -ratio * 0.5), upAt(0.34, -ratio * 0.5), 0, halfWidth * 2.1,
      frontShare > 0 ? times(breastColour, 1.06) : backColour, frontShare > 0 ? breastColour : backColour, 2, 0.3, 0.008,
      showMasses * endOn
    );
    /* from before or behind: the folded wings, that round the body off on both sides; from behind the stern below
       them */
    if (wingsMerged < 1)
      for (let sign = -1; sign <= 1; sign += 2) {
        const wingColour = shade(colours.bk, wingShade(sign * 0.6)),
          at = frontShare > 0 ? 0.3 : -0.15;
        strokeIndex = 58 + (sign + 1) / 2;
        /* from behind each covers its half of the back */
        stroke(
          alongAt(at, ratio * 1.02), upAt(at, ratio * 1.02), sign * halfWidth * 0.24, alongAt(at, ratio * 0.7),
          upAt(at, ratio * 0.7), sign * halfWidth * lerp(0.76, 0.6, backShare), alongAt(at, ratio * 0.08),
          upAt(at, ratio * 0.08), sign * halfWidth * lerp(0.84, 0.66, backShare),
          halfWidth * lerp(0.5, 0.84, backShare), times(wingColour, 1.06), wingColour, 2, 0.3, 0.012,
          showMasses * endOn * (1 - wingsMerged) * (1 - tippedUp)
        );
      }
    if (backShare > 0) {
      strokeIndex = 38;
      stroke(
        alongAt(-0.4, ratio * (0.3 + stern * 0.3)), upAt(-0.4, ratio * (0.3 + stern * 0.3)), -halfWidth * 0.6,
        alongAt(-0.44, ratio * (0.36 + stern * 0.4)), upAt(-0.44, ratio * (0.36 + stern * 0.4)), 0,
        alongAt(-0.4, ratio * (0.3 + stern * 0.3)), upAt(-0.4, ratio * (0.3 + stern * 0.3)), halfWidth * 0.6,
        bodyHeight * 0.8, sternColour, times(sternColour, 1.04), 2, 0.3, 0.01, showMasses * backShare
      );
    }
  }
  /* TIPPED UP: what stands out of the water is the hind half of the body, round like the end of an egg, the short tail
     pointing up from it. On the belly's side the vent, dark or pale, below the tail; on the back's side the folded
     wings, their long feathers crossed over the rump. Which of the two shows is where the eye stands: from before the
     back, from behind the belly, from the side the edge of both */
  if (tippedUp > 0) {
    const share = showMasses * tippedUp,
      backShown = smooth(-0.45, 0.25, facing),
      bellyShown = smooth(0.45, -0.25, facing),
      broad = lerp(bodyHeight * 1.65, halfWidth * 1.95, endOn),
      upended = (x0, h0, s0, x1, h1, s1, x2, h2, s2, width, c1, c2, shape, lift, opacity) =>
        stroke(
          alongAt(x0, ratio * h0), upAt(x0, ratio * h0), s0, alongAt(x1, ratio * h1), upAt(x1, ratio * h1), s1,
          alongAt(x2, ratio * h2), upAt(x2, ratio * h2), s2, width, c1, c2, shape, 0.25, lift, opacity
        ),
      near = flankOffset * 0.5;
    strokeIndex = 39;
    upended(0.3, 0.3, near, -0.12, 0.3, near, -0.52, 0.32, near, broad, flankColour, flankColour, 2, 0.01, share);
    /* the tail: three short feathers from the end of it, the middle one longest */
    const tailColour = shade(colours.tl, nearShade);
    for (let k = -1; k <= 1; k++) {
      strokeIndex = 240 + k;
      upended(
        -0.36, 0.34, near, -0.52, 0.36 + 0.1 * k * (1 - endOn), near + k * halfWidth * 0.18 * endOn,
        k ? -0.62 : -0.68, 0.4 + 0.24 * k * (1 - endOn), near + k * halfWidth * 0.42 * endOn, bodyHeight * 0.3,
        times(tailColour, k ? 1.05 : 0.92), tailColour, 1, 0.012 + 0.001 * k, share
      );
    }
    strokeIndex = 243;
    upended(
      -0.2, 0.08, near, -0.36, lerp(0, 0.2, endOn), near, -0.52, 0.24, near, lerp(bodyHeight * 0.75, halfWidth, endOn),
      sternColour, times(sternColour, 1.05), 2, 0.016, share * bellyShown
    );
    for (let sign = -1; sign <= 1; sign += 2) {
      const wingColour = shade(colours.bk, wingShade(sign)),
        tipColour = colours.prim ? shade(colours.prim, wingShade(sign)) : times(wingColour, 0.55),
        nearWing = 0.002 * sign * (sideSeen < 0 ? -1 : 1),
        /* from the side the wing nearer to the eye alone */
        shown = share * backShown * (sign * sideSeen < 0 ? endOn : 1);
      strokeIndex = 245 + sign;
      upended(
        0.25, 0.62, sign * halfWidth * 0.5, -0.1, 0.72, sign * halfWidth * 0.56, -0.4, 0.56, sign * halfWidth * 0.2,
        lerp(bodyHeight * 0.62, halfWidth * 0.9, endOn), times(wingColour, 1.05), wingColour, 2, 0.018 + nearWing, shown
      );
      upended(
        -0.2, 0.62, sign * halfWidth * 0.4, -0.38, 0.52, sign * halfWidth * 0.06, -0.53, 0.44,
        -sign * halfWidth * 0.34, bodyHeight * 0.24,
        tipColour, tipColour, 1, 0.022 + nearWing, shown
      );
    }
    /* where it goes into the water: a round body does not end there in a straight cut. On the side toward the eye the
       water stands up round it a little, dark in its shade and then pale, and bends down in the middle as the body
       bulges, a little more and a little less as it paddles */
    const round = lerp(bodyHeight * 0.86, halfWidth, endOn),
      lap = 1 + 0.12 * Math.sin(time * 2.3 + animal.ph),
      collar = (own, out, up, width, colour, reach, opacity) => {
        const cosReach = Math.cos(reach),
          sinReach = Math.sin(reach);
        strokeIndex = own;
        stroke(
          (facing * cosReach - sideSeen * sinReach) * out, up + round * 0.3, (sideSeen * cosReach + facing * sinReach) * out,
          facing * out, up - round * 0.05, sideSeen * out,
          (facing * cosReach + sideSeen * sinReach) * out, up + round * 0.3, (sideSeen * cosReach - facing * sinReach) * out,
          width, colour, colour, 1, 0.35, 0.06, opacity
        );
      };
    collar(250, round * 1.16, round * 0.1, round * 0.42 * lap, times(skyColour, 0.6), 1.5, share);
    collar(251, round * 1.3, round * 0.03, round * 0.13 * lap, times(skyColour, 1.05), 1.2, share * 0.7);
  }
  strokeIndex = 3;
  stroke(
    alongAt(-0.24, ratio * 0.25), upAt(-0.24, ratio * 0.25), flankOffset * 0.8,
    alongAt(-0.42, ratio * (0.3 + stern * 0.45)), upAt(-0.42, ratio * (0.3 + stern * 0.45)), flankOffset * 0.6,
    alongAt(-0.53, ratio * (stern + 0.08)), upAt(-0.53, ratio * (stern + 0.08)), flankOffset * 0.3, bodyHeight * 0.85,
    sternColour, times(sternColour, 1.04), 1, 0.3, 0.008, showMasses * (1 - tippedUp)
  );
  /* a patch on the flank (a teal's white spot, the cream before a pintail's stern): it lies along the edge of the
     stern, up from the water toward the tail */
  if (colours.patch) {
    const patchColour = shade(colours.patch, nearShade);
    strokeIndex = 4;
    stroke(
      alongAt(-0.17, ratio * 0.08), upAt(-0.17, ratio * 0.08), flankOffset * 1.02, alongAt(-0.27, ratio * 0.24),
      upAt(-0.27, ratio * 0.24), flankOffset * 1.02, alongAt(-0.4, ratio * (0.4 + stern * 0.3)),
      upAt(-0.4, ratio * (0.4 + stern * 0.3)), flankOffset * 0.8, bodyHeight * 0.36, patchColour,
      mix3(patchColour, flankColour, 0.35), 2, 0.6, 0.012, showMasses * (1 - tippedUp)
    );
  }
  /* the folded wings, on each side of the back, from the shoulder to over the tail: the far one first, in its shade;
     the long feathers at their tips; the bright patch on them; a mandarin's sail */
  for (let k = 0; k < 2; k++) {
    const sign = k ? (sideSeen < 0 ? -1 : 1) : sideSeen < 0 ? 1 : -1,
      shadeHere = wingShade(sign),
      wingColour = shade(colours.bk, shadeHere),
      wingSide = sign * halfWidth * 0.5 + flankOffset * 0.25,
      wingLift = 0.016 * (0.5 + 0.5 * sign * sideSeen);
    strokeIndex = 5 + k * 2;
    stroke(
      alongAt(0.22, ratio * 0.6), upAt(0.22, ratio * 0.6), wingSide, alongAt(-0.14, ratio * 0.76),
      upAt(-0.14, ratio * 0.76), wingSide * 1.1, alongAt(-0.54, ratio * (0.66 + stern * 0.45)),
      upAt(-0.54, ratio * (0.66 + stern * 0.45)), wingSide * 0.6, bodyHeight * 0.72, wingColour,
      times(wingColour, 1.06), 2, 0.3, wingLift, showMasses * wingsMerged * (1 - tippedUp)
    );
    if (colours.prim) {
      const primColour = shade(colours.prim, shadeHere);
      stroke(
        alongAt(-0.3, ratio * (0.74 + stern * 0.25)), upAt(-0.3, ratio * (0.74 + stern * 0.25)), wingSide * 0.9,
        alongAt(-0.45, ratio * (0.72 + stern * 0.38)), upAt(-0.45, ratio * (0.72 + stern * 0.38)), wingSide * 0.7,
        alongAt(-0.6, ratio * (0.66 + stern * 0.48)), upAt(-0.6, ratio * (0.66 + stern * 0.48)), wingSide * 0.4,
        bodyHeight * 0.42, primColour, times(primColour, 1.1), 1, 0.3, wingLift + 0.004,
        showMasses * wingsMerged * (1 - tippedUp)
      );
    }
    if (colours.spec && showDetail > 0) {
      const specColour = shade(colours.spec, shadeHere);
      stroke(
        alongAt(-0.14, ratio * 0.56), upAt(-0.14, ratio * 0.56), wingSide * 1.1, alongAt(-0.22, ratio * 0.59),
        upAt(-0.22, ratio * 0.59), wingSide * 1.1, alongAt(-0.3, ratio * 0.62), upAt(-0.3, ratio * 0.62),
        wingSide * 1.05, bodyHeight * 0.26, specColour, specColour, 2, 0.3, wingLift + 0.005,
        showDetail * (1 - tippedUp) * wingsMerged
      );
    }
    if (colours.sail && showDetail > 0) {
      const sailColour = shade(colours.sail, shadeHere);
      stroke(
        alongAt(-0.1, ratio * 0.75), upAt(-0.1, ratio * 0.75), wingSide, alongAt(-0.15, ratio * 1.0),
        upAt(-0.15, ratio * 1.0), wingSide * 1.1, alongAt(-0.21, ratio * 1.2), upAt(-0.21, ratio * 1.2), wingSide,
        bodyHeight * 0.4, sailColour, times(sailColour, 0.9), 1, 0.3, wingLift + 0.006, showDetail
      );
    }
  }
  /* THE TAIL: cocked, or lying on the water; the long pins of a pintail or a long-tailed duck */
  if (build.tl > 0) {
    const tailLength = build.tl * unit,
      tailAngle = tilt + build.tup,
      tailAlong = alongAt(-0.46, ratio * (stern + 0.1)),
      tailUp = upAt(-0.46, ratio * (stern + 0.1)),
      tailColour = shade(colours.tl, nearShade);
    strokeIndex = 8;
    stroke(
      tailAlong + Math.cos(tailAngle) * tailLength * 0.4, tailUp - Math.sin(tailAngle) * tailLength * 0.4, 0,
      tailAlong - Math.cos(tailAngle) * tailLength * 0.3, tailUp + Math.sin(tailAngle) * tailLength * 0.3, 0,
      tailAlong - Math.cos(tailAngle) * tailLength, tailUp + Math.sin(tailAngle) * tailLength, 0, bodyHeight * 0.4,
      tailColour, times(tailColour, 0.9), 1, 0.3, 0.012, showMasses * (1 - tippedUp)
    );
    if (colours.pin) {
      const pinColour = shade(colours.pin, nearShade),
        pinLength = unit * 0.16,
        pinAngle = tilt + 0.35;
      strokeIndex = 9;
      stroke(
        tailAlong - Math.cos(pinAngle) * tailLength * 0.5, tailUp + Math.sin(pinAngle) * tailLength * 0.5, 0,
        tailAlong - Math.cos(pinAngle) * (tailLength + pinLength * 0.5),
        tailUp + Math.sin(pinAngle) * (tailLength + pinLength * 0.5), 0,
        tailAlong - Math.cos(pinAngle + 0.12) * (tailLength + pinLength),
        tailUp + Math.sin(pinAngle + 0.12) * (tailLength + pinLength), 0, bodyHeight * 0.12, pinColour, pinColour, 1,
        0.35, 0.014, showDetail
      );
    }
  }
  /* THE NECK: thick where it leaves the body; in one curve, or in two parts that each bend a little (a swan's S) and
     overlap */
  {
    const kink = build.kink * (1 - 0.6 * asleep),
      neckWidth = build.nw * unit,
      neckThin = build.nt * unit,
      neckEndColour = neckColour;
    strokeIndex = 10;
    stroke(
      alongAt(0.24, ratio * 0.35), upAt(0.24, ratio * 0.35), 0, baseAlong + (midAlong - baseAlong) * 0.15,
      baseUp + (midUp - baseUp) * 0.15, 0, baseAlong + (midAlong - baseAlong) * 0.55, baseUp + (midUp - baseUp) * 0.55,
      0, neckWidth * 1.3, colours.ring || colours.nk === colours.hd ? breastColour : neckColour, neckColour, 2, 0.25,
      0.012, 1
    );
    if (kink < 0.04)
      stroke(
        baseAlong, baseUp, 0, midAlong, midUp, 0, headAlong, headUp, 0, (neckWidth + neckThin) * 0.5, neckColour,
        neckEndColour, 0, 0.15, 0.014, 1
      );
    else {
      const firstDx = midAlong - baseAlong,
        firstDy = midUp - baseUp,
        secondDx = headAlong - midAlong,
        secondDy = headUp - midUp;
      stroke(
        baseAlong, baseUp, 0, (baseAlong + midAlong) * 0.5 + firstDy * kink, (baseUp + midUp) * 0.5 - firstDx * kink, 0,
        midAlong + secondDx * 0.18, midUp + secondDy * 0.18, 0, neckWidth * 0.92, neckColour, neckColour, 0, 0.15,
        0.014, 1
      );
      stroke(
        midAlong - firstDx * 0.18, midUp - firstDy * 0.18, 0, (midAlong + headAlong) * 0.5 - secondDy * kink,
        (midUp + headUp) * 0.5 + secondDx * kink, 0, headAlong, headUp, 0, (neckWidth + neckThin) * 0.45, neckColour,
        neckEndColour, 0, 0.15, 0.016, 1
      );
    }
    /* a drake mallard's white ring, low on the neck */
    if (colours.ring && showDetail > 0) {
      const ringColour = shade(colours.ring, nearShade),
        ringStart = 0.3,
        ringEnd = 0.42;
      strokeIndex = 14;
      stroke(
        lerp(baseAlong, midAlong, ringStart), lerp(baseUp, midUp, ringStart), -neckWidth * 0.3,
        lerp(baseAlong, midAlong, (ringStart + ringEnd) / 2), lerp(baseUp, midUp, (ringStart + ringEnd) / 2), 0,
        lerp(baseAlong, midAlong, ringEnd), lerp(baseUp, midUp, ringEnd), neckWidth * 0.3, neckWidth * 0.5, ringColour,
        ringColour, 3, 0.3, 0.02, showDetail
      );
    }
  }
  /* a place on the head: forward from the back of the skull, and up, in head lengths. A sleeping bird has turned its
     head round over its shoulder, not tipped it over: its crown is up still (upright) */
  const upright = 1 - 2 * smooth(0.35, 0.65, asleep),
    headAlongAt = (x, height) => headAlong + (x * headCos - height * upright * headSin) * headLength,
    headUpAt = (x, height) => headUp + (x * headSin + height * upright * headCos) * headLength;
  strokeIndex = 12;
  stroke(
    headAlongAt(-0.25, 0.05), headUpAt(-0.25, 0.05), 0, headAlongAt(0.4, 0.08), headUpAt(0.4, 0.08), 0,
    headAlongAt(1.02, -0.02), headUpAt(1.02, -0.02), 0, headDepth * 1.1, headColour, headColour, 2, 0.25, 0.02, 1
  );
  /* THE BILL: a duck's broad and flat one, a goose's short deep one, a swan's, a loon's or grebe's dagger, an eider's
     wedge that runs on from the forehead, a coot's with the white shield above it, a pelican's long one with the pouch
     under it */
  {
    const billBase = 0.9,
      billShare = billLength / headLength,
      billWidth = build.bkw * unit,
      billShown = 1 - asleep,
      billTipColour = times(billColour, 0.88);
    strokeIndex = 13;
    if (build.bill === 'pouch') {
      const pouchColour = shade(colours.pouch || colours.bill, nearShade),
        pouchWidth = billWidth * (1.1 + 0.9 * animal.g);
      stroke(
        headAlongAt(billBase - 0.2, 0), headUpAt(billBase - 0.2, 0), 0, headAlongAt(billBase + billShare * 0.5, -0.02),
        headUpAt(billBase + billShare * 0.5, -0.02), 0, headAlongAt(billBase + billShare, -0.06),
        headUpAt(billBase + billShare, -0.06), 0, billWidth * 0.75, billColour, billTipColour, 0, 0.3, 0.024, billShown
      );
      stroke(
        headAlongAt(billBase - 0.1, -0.25), headUpAt(billBase - 0.1, -0.25), 0,
        headAlongAt(billBase + billShare * 0.4, -0.45 - 0.4 * animal.g),
        headUpAt(billBase + billShare * 0.4, -0.45 - 0.4 * animal.g), 0,
        headAlongAt(billBase + billShare * 0.85, -0.15), headUpAt(billBase + billShare * 0.85, -0.15), 0, pouchWidth,
        pouchColour, times(pouchColour, 0.9), 2, 0.3, 0.022, billShown
      );
    } else if (build.bill === 'wedge')
      stroke(
        headAlongAt(billBase - 0.35, 0.12), headUpAt(billBase - 0.35, 0.12), 0,
        headAlongAt(billBase + billShare * 0.35, -0.05), headUpAt(billBase + billShare * 0.35, -0.05), 0,
        headAlongAt(billBase + billShare, -0.15), headUpAt(billBase + billShare, -0.15), 0, billWidth * 1.3, billColour,
        billTipColour, 1, 0.3, 0.024, billShown
      );
    else {
      const width = build.bill === 'goose' ? billWidth * 1.25 : build.bill === 'dagger' ? billWidth : billWidth * 1.05,
        billShape = build.bill === 'duck' || build.bill === 'swan' ? 0 : 1;
      stroke(
        headAlongAt(billBase - 0.15, -0.05), headUpAt(billBase - 0.15, -0.05), 0,
        headAlongAt(billBase + billShare * 0.5, -0.1), headUpAt(billBase + billShare * 0.5, -0.1), 0,
        headAlongAt(billBase + billShare, -0.13 + (build.face > 0 ? 0.1 : 0)),
        headUpAt(billBase + billShare, -0.13 + (build.face > 0 ? 0.1 : 0)), 0, width, billColour, billTipColour,
        billShape, 0.3, 0.024, billShown
      );
    }
    /* a mute swan's black knob, a coot's white shield and a king eider's orange one, a whooper's yellow wedge */
    if (colours.knob) {
      const knobColour = shade(colours.knob, nearShade);
      strokeIndex = 15;
      stroke(
        headAlongAt(billBase - 0.15, 0.05), headUpAt(billBase - 0.15, 0.05), 0, headAlongAt(billBase, 0.1),
        headUpAt(billBase, 0.1), 0, headAlongAt(billBase + 0.12, 0.04), headUpAt(billBase + 0.12, 0.04), 0,
        headDepth * (build.kind === 'swan' ? 0.55 : 0.5), knobColour, knobColour, 3, 0.3, 0.028, showMasses * billShown
      );
    }
    /* a bill of two colours: its tip (a whooper's black one, a spot-billed duck's yellow one) */
    if (colours.tip && build.bill !== 'pouch') {
      const tipColour = shade(colours.tip, nearShade),
        tipLift = build.face > 0 ? 0.1 : 0;
      strokeIndex = 17;
      stroke(
        headAlongAt(billBase + billShare * 0.55, -0.1 + tipLift * 0.5),
        headUpAt(billBase + billShare * 0.55, -0.1 + tipLift * 0.5), 0,
        headAlongAt(billBase + billShare * 0.78, -0.12 + tipLift * 0.75),
        headUpAt(billBase + billShare * 0.78, -0.12 + tipLift * 0.75), 0,
        headAlongAt(billBase + billShare * 1.01, -0.13 + tipLift),
        headUpAt(billBase + billShare * 1.01, -0.13 + tipLift), 0, build.bkw * unit * 0.95, tipColour, tipColour,
        build.bill === 'dagger' || build.bill === 'goose' ? 1 : 0, 0.3, 0.028, showMasses * billShown
      );
    }
    if (colours.shield) {
      const shieldColour = shade(colours.shield, nearShade);
      strokeIndex = 16;
      stroke(
        headAlongAt(billBase - 0.05, 0.02), headUpAt(billBase - 0.05, 0.02), 0, headAlongAt(billBase - 0.2, 0.2),
        headUpAt(billBase - 0.2, 0.2), 0, headAlongAt(billBase - 0.35, 0.3), headUpAt(billBase - 0.35, 0.3), 0,
        headDepth * 0.45, shieldColour, shieldColour, 1, 0.3, 0.03, showMasses * billShown
      );
    }
  }
  /* from before or behind the head is a stroke seen end on: it is painted across; and, from before, the bill as
     broad as it is */
  if (endOn > 0) {
    const headMidAlong = headAlongAt(0.38, 0.06),
      headMidUp = headUpAt(0.38, 0.06);
    strokeIndex = 18;
    stroke(
      headMidAlong, headMidUp, -headDepth * 0.4, headMidAlong, headMidUp + headDepth * 0.05, 0, headMidAlong, headMidUp,
      headDepth * 0.4, headDepth * 1.02, headColour, headColour, 3, 0.25, 0.02, endOn
    );
    if (frontShare > 0 && build.bill !== 'pouch') {
      const billShare = billLength / headLength,
        billHalfWidth =
          headDepth * (build.bill === 'dagger' ? 0.14 : build.bill === 'goose' || build.bill === 'coot' ? 0.26 : 0.36),
        billMidAlong = headAlongAt(0.9 + billShare * 0.45, -0.1),
        billMidUp = headUpAt(0.9 + billShare * 0.45, -0.1);
      strokeIndex = 19;
      stroke(
        billMidAlong, billMidUp, -billHalfWidth, billMidAlong, billMidUp - build.bkw * unit * 0.15, 0, billMidAlong,
        billMidUp, billHalfWidth, build.bkw * unit * 1.3, billColour, times(billColour, 0.88), 2, 0.3, 0.03,
        frontShare * (1 - asleep)
      );
    }
  }
  /* asleep, the feathers of the back close over the bill and the cheeks */
  if (asleep > 0) {
    const coverSide = flankOffset * 0.35;
    strokeIndex = 230;
    for (let k = 0; k < 2; k++)
      stroke(
        headAlongAt(0.95 - 0.3 * k, -0.5), headUpAt(0.95 - 0.3 * k, -0.5) + bodyHeight * 0.04, coverSide,
        headAlongAt(1.75 - 0.35 * k, -0.12), headUpAt(1.75 - 0.35 * k, -0.12), coverSide,
        headAlongAt(2.7 - 0.2 * k, -0.6), Math.min(headUpAt(2.7, -0.6), upAt(-0.4, ratio * 0.7)), coverSide,
        headDepth * (1.1 - 0.25 * k), backColour, times(backColour, k ? 0.94 : 1.05), 2, 0.35, 0.032 + 0.002 * k,
        showMasses * asleep
      );
  }
  const headPoint = (x, height) => [headAlongAt(x, height), headUpAt(x, height)],
    sideOffset = sideSeen * headDepth * 0.3;
  const dab = (x0, y0, x1, y1, x2, y2, width, colour, shape, lift, opacity = showDetail, side = sideOffset) => {
    const p0 = headPoint(x0, y0),
      p1 = headPoint(x1, y1),
      p2 = headPoint(x2, y2);
    stroke(
      p0[0], p0[1], side, p1[0], p1[1], side, p2[0], p2[1], side, width, colour, colour, shape, 0.3, lift, opacity
    );
  };
  /* what tells a kind from far: a dark patch round the eye and a dark spot on the breast (an Egyptian goose), white
     along the folded wing */
  if (colours.mask !== null) {
    strokeIndex = 40;
    dab(0.2, 0.1, 0.47, 0.17, 0.74, 0.08, headDepth * 0.5, shade(colours.mask, nearShade), 2, 0.03, showMasses);
  }
  if (colours.spot !== null) {
    const spotColour = shade(colours.spot, nearShade);
    strokeIndex = 41;
    stroke(
      alongAt(0.36, ratio * 0.66), upAt(0.36, ratio * 0.66), flankOffset * 0.6, alongAt(0.4, ratio * 0.5),
      upAt(0.4, ratio * 0.5), flankOffset * 0.62, alongAt(0.38, ratio * 0.34), upAt(0.38, ratio * 0.34),
      flankOffset * 0.6, bodyHeight * 0.3, spotColour, spotColour, 2, 0.3, 0.014, showMasses
    );
  }
  if (colours.wingbar !== null) {
    const barColour = shade(colours.wingbar, nearShade),
      barSide = (sideSeen < 0 ? -1 : 1) * halfWidth * 0.5 + flankOffset * 0.3;
    strokeIndex = 42;
    stroke(
      alongAt(0.12, ratio * 0.5), upAt(0.12, ratio * 0.5), barSide, alongAt(-0.1, ratio * 0.55),
      upAt(-0.1, ratio * 0.55), barSide * 1.05, alongAt(-0.34, ratio * (0.56 + stern * 0.2)),
      upAt(-0.34, ratio * (0.56 + stern * 0.2)), barSide, bodyHeight * 0.3, barColour, barColour, 2, 0.3, 0.022,
      showMasses * smooth(0.15, 0.5, Math.abs(sideSeen))
    );
  }
  if (showDetail <= 0) return;
  /* NEAR BY. The dark middles of the feathers of the flank and the back (a hen's mottling), the pale edges of those of
     the back; a cap, a line through the eye, a patch on the cheek, a pale stripe over the eye, the throat; a crest, a
     grebe's ear tufts and ruff, a tufted duck's tuft */
  if (colours.mott !== null || colours.scal !== null) {
    const mottleColour = colours.mott !== null ? shade(mix3(colours.mott, colours.fl, 0.25), nearShade) : null,
      scaleColour = colours.scal !== null ? shade(colours.scal, nearShade) : null,
      scaleSide = (sideSeen < 0 ? -1 : 1) * halfWidth * 0.5 + flankOffset * 0.3,
      mottleShare = showDetail * smooth(0.15, 0.5, Math.abs(sideSeen));
    strokeIndex = 44;
    if (mottleColour !== null)
      for (let k = 0; k < 10; k++) {
        /* slim crescents that lie back along the flank, in three rows */
        const jitter = hash(animal.seed, k),
          x = 0.36 - k * 0.075 + (jitter - 0.5) * 0.05,
          height = ratio * (0.1 + (k % 3) * 0.16 + (hash(animal.seed, k + 9) - 0.5) * 0.08),
          width = bodyHeight * (0.09 + 0.05 * jitter);
        stroke(
          alongAt(x, height), upAt(x, height), flankOffset * 1.04, alongAt(x - 0.035, height - ratio * 0.07),
          upAt(x - 0.035, height - ratio * 0.07), flankOffset * 1.04, alongAt(x - 0.085, height - ratio * 0.05),
          upAt(x - 0.085, height - ratio * 0.05), flankOffset * 1.02, width, mottleColour, mottleColour, 2, 0.35, 0.013,
          mottleShare
        );
      }
    if (scaleColour !== null) {
      strokeIndex = 52;
      for (let k = 0; k < 7; k++) {
        const x = 0.16 - k * 0.085 + (hash(animal.seed, k + 20) - 0.5) * 0.04,
          height = ratio * ((k % 2 ? 0.58 : 0.8) + stern * 0.06 * k);
        stroke(
          alongAt(x + 0.03, height + ratio * 0.07), upAt(x + 0.03, height + ratio * 0.07), scaleSide,
          alongAt(x - 0.03, height), upAt(x - 0.03, height), scaleSide, alongAt(x + 0.02, height - ratio * 0.1),
          upAt(x + 0.02, height - ratio * 0.1), scaleSide, bodyHeight * 0.085, scaleColour, scaleColour, 0, 0.35, 0.024,
          mottleShare
        );
      }
    } else {
      strokeIndex = 52;
      for (let k = 0; k < 4; k++) {
        const x = 0.1 - k * 0.14 + (hash(animal.seed, k + 20) - 0.5) * 0.06,
          height = ratio * (0.74 + stern * 0.1 * k);
        stroke(
          alongAt(x, height), upAt(x, height), scaleSide, alongAt(x - 0.035, height - ratio * 0.02),
          upAt(x - 0.035, height - ratio * 0.02), scaleSide, alongAt(x - 0.075, height - ratio * 0.08),
          upAt(x - 0.075, height - ratio * 0.08), scaleSide, bodyHeight * 0.17, mottleColour, mottleColour, 1, 0.35,
          0.024, mottleShare
        );
      }
    }
  }
  strokeIndex = 20;
  if (colours.crown) dab(-0.15, 0.35, 0.3, 0.45, 0.8, 0.3, headDepth * 0.45, shade(colours.crown, nearShade), 2, 0.03);
  if (colours.cheek)
    dab(
      0.35, -0.05, 0.5, -0.08, 0.65, -0.1, headDepth * 0.55, shade(colours.cheek, nearShade), 3, 0.034,
      showDetail * (build.kind === 'pelican' ? 1 - asleep : 1)
    );
  if (colours.line !== null)
    dab(0.05, 0.12, 0.45, 0.17, 0.9, 0.1, headDepth * 0.15, shade(colours.line, nearShade), 1, 0.037);
  if (colours.brow) dab(0.0, 0.25, 0.35, 0.3, 0.7, 0.22, headDepth * 0.18, shade(colours.brow, nearShade), 1, 0.036);
  if (colours.ruff) {
    const ruffColour = shade(colours.ruff, nearShade);
    dab(0.1, -0.25, -0.1, -0.6, -0.25, -0.85, headDepth * 0.8, ruffColour, 2, 0.03, showDetail, sideOffset * 1.4);
  }
  if (colours.crest) {
    const crestColour = shade(colours.crest, nearShade);
    if (build.kind === 'grebe') {
      for (let k = -1; k <= 1; k += 2)
        dab(
          0.1, 0.35, -0.15, 0.7, -0.35, 0.9, headDepth * 0.35, crestColour, 1, 0.035, showDetail,
          sideOffset + k * headDepth * 0.25
        );
    } else if (build.genus === 'Aythya')
      dab(-0.1, 0.3, -0.45, 0.25, -0.8, 0.0, headDepth * 0.35, crestColour, 1, 0.032);
    else if (build.genus === 'Aix') dab(0.2, 0.4, -0.25, 0.45, -0.65, 0.15, headDepth * 0.6, crestColour, 2, 0.032);
    else if (build.kind === 'pelican') {
      /* loose curls from the crown down the nape, that stand off it at the end */
      dab(0.35, 0.34, -0.1, 0.44, -0.55, 0.16, headDepth * 0.62, crestColour, 2, 0.032);
      dab(-0.05, 0.3, -0.5, 0.3, -0.8, 0.42, headDepth * 0.3, crestColour, 1, 0.033);
      dab(-0.1, 0.1, -0.5, 0, -0.78, 0.12, headDepth * 0.3, crestColour, 1, 0.033);
    }
    else dab(-0.1, 0.35, -0.4, 0.4, -0.7, 0.2, headDepth * 0.45, crestColour, 2, 0.032);
  }
  if (colours.throat && build.kind === 'loon') {
    /* a bib down the front of the neck, from the chin nearly to the breast; behind it, on a loon that has white dots,
       a white line */
    const neckWidth = build.nw * unit,
      down = (before, from, to, width, colour, shift, share) =>
        stroke(
          lerp(baseAlong, headAlong, from) + neckWidth * before, lerp(baseUp, headUp, from),
          sideSeen * neckWidth * shift, midAlong + neckWidth * (before + 0.04), midUp, sideSeen * neckWidth * shift,
          lerp(baseAlong, headAlong, to) + neckWidth * before, lerp(baseUp, headUp, to), sideSeen * neckWidth * shift,
          neckWidth * width, colour, colour, 2, 0.35, 0.03, share
        );
    strokeIndex = 24;
    down(0.22, 0.02, 1, 0.5, shade(colours.throat, nearShade), 0.3, showDetail);
    if (colours.check) down(-0.1, 0.1, 0.8, 0.13, shade(colours.check, nearShade), 0.42, showFine);
  }
  /* a loon's white dots on the black back */
  if (colours.check) {
    const checkColour = shade(colours.check, nearShade);
    strokeIndex = 26;
    for (let k = 0; k < 5; k++) {
      const x = 0.15 - k * 0.12,
        side = (k % 2 ? 0.55 : 0.35) * sideSeen * halfWidth;
      stroke(
        alongAt(x, ratio * 0.88), upAt(x, ratio * 0.88) + bodyHeight * 0.02, side, alongAt(x - 0.03, ratio * 0.9),
        upAt(x - 0.03, ratio * 0.9) + bodyHeight * 0.02, side, alongAt(x - 0.06, ratio * 0.88),
        upAt(x - 0.06, ratio * 0.88) + bodyHeight * 0.02, side, bodyHeight * 0.28, checkColour, checkColour, 3, 0.3,
        0.026, showDetail
      );
    }
  }
  /* feet, paddling in the air, when it has tipped up */
  if (animal.pm === 'upend' && animal.g > 0.6 && colours.feet) {
    const feetColour = shade(colours.feet, nearShade),
      share = (animal.g - 0.6) / 0.4,
      /* they kick in turn, at the sides, close over the water, to hold it there */
      hipAlong = alongAt(-0.13, ratio * 0.1),
      hipUp = upAt(-0.13, ratio * 0.1);
    strokeIndex = 30;
    for (let sign = -1; sign <= 1; sign += 2) {
      const kick = Math.sin(time * 7 + animal.ph + (sign * PI) / 2),
        footAlong = hipAlong - bodyLength * (0.13 + 0.07 * kick),
        footUp = hipUp + bodyLength * (0.05 + 0.04 * kick),
        out = sign * halfWidth * 1.15;
      stroke(
        hipAlong, hipUp, sign * halfWidth * 0.75, (hipAlong + footAlong) * 0.5,
        (hipUp + footUp) * 0.5 + bodyLength * 0.01, sign * halfWidth, footAlong, footUp, out, halfWidth * 0.13,
        feetColour, feetColour, 0, 0.3, 0.02, showDetail * share
      );
      stroke(
        footAlong - bodyLength * (0.055 + 0.03 * kick), footUp + bodyLength * (0.075 - 0.03 * kick), out * 1.12,
        footAlong - bodyLength * 0.03, footUp + bodyLength * 0.035, out * 1.06, footAlong + bodyLength * 0.012,
        footUp - bodyLength * 0.008, out, halfWidth * 0.42, times(feetColour, 0.88), feetColour, 1, 0.3, 0.021,
        showDetail * share
      );
    }
  }
  /* the eye */
  strokeIndex = 36;
  {
    /* from before it has two; asleep they are shut */
    const eyePoint = headPoint(0.45, 0.12),
      nearSign = sideSeen < 0 ? -1 : 1;
    for (let sign = -1; sign <= 1; sign += 2) {
      const share = (sign === nearSign ? 1 - backShare : frontShare) * (1 - asleep),
        eyeSide = lerp(sideSeen * headDepth * 0.42, sign * headDepth * 0.42, frontShare);
      if (share <= 0) continue;
      strokeIndex = sign === nearSign ? 36 : 35;
      stroke(
        eyePoint[0] - headLength * 0.025, eyePoint[1], eyeSide, eyePoint[0], eyePoint[1], eyeSide,
        eyePoint[0] + headLength * 0.025, eyePoint[1], eyeSide, headDepth * 0.22,
        colours.eye ? shade(colours.eye, nearShade) : darkColour, darkColour, 3, 0.3, 0.04, showFine * share
      );
    }
  }
}
