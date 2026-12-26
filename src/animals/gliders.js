// Turtles, rays and jellyfish: how each kind is built, how it swims, and how it is painted.
// A turtle rows with its front flippers, both at once: down and back slowly, up and forward again more quickly, while
// its hind flippers
// steer; between strokes it sails with them laid back. Where the floor is near, one now and then settles on it to rest,
// and a green turtle
// grazes there. A ray flies on its wings: they rise and fall in a wave that runs out along them to the tips and back
// over them from the
// leading edge to the trailing one, and between beats it sails. Both steer as a boat does, turning only as they travel,
// and a ray leans
// into its turn. A jellyfish pulses: its bell closes quickly and opens slowly, each beat lifts it a little and it sinks
// back between, and
// its arms and threads trail after it.
// A kind is built on a frame: a green turtle or a loggerhead; a manta, an eagle ray, a bat ray; a moon jelly, a sea
// nettle, a mauve stinger.
// Wings and flippers are flat: their strokes lie in the plane of the wing, tilted a little toward the eye, so that seen
// edge-on a ray is a
// thin line with its wings bent, as it is, and not a kite.
import {TAU, MAP, lerp, smooth, times, mix3} from '../world/world.js';
import {iceOver} from '../world/icecoast.js';
import {put, lie} from '../paint/brush.js';
import {heightAt, normalAt, lit, cam, SURF, W, GLINT} from '../paint/paint.js';
import {drift} from './supple.js';

const random = Math.random,
  PI = Math.PI,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  FULL_LIGHT = [1, 1, 1],
  ease = x => x * x * (3 - 2 * x);
const capped = colour => {
  const biggest = Math.max(colour[0], colour[1], colour[2]);
  if (biggest > 1.2) {
    const scale = 1.2 / biggest;
    colour[0] *= scale;
    colour[1] *= scale;
    colour[2] *= scale;
  }
  return colour;
};

/* THE FRAMES, in shares of the kind's span (nature.js: from one flipper tip or wing tip to the other); a jellyfish's in
   shares of its bell. A TURTLE. sl, sw, sh: the shell's length, half its width, how high it is domed; sb: how far the
   belly lies under the middle; taper: how much narrower the shell is behind (a loggerhead's is heart-shaped); nf: where
   the neck leaves the shell; hl, hw: the head's length and width; ff, fs: where the front flippers leave the body
   (forward, out); fl, fc: their length and chord; e0: how they are held (radians, less: down), amp: how far they row up
   and down, back: how far back they are swept; hf, hs, hlen: where the hind flippers are, and how long; keel: the three
   rows of knobs along the shell of a young one, and the teeth on its hind edge. A RAY. dl: how
   long the disc is; le: where its leading edge meets the head; tf: where the wing tips are (forward of the middle;
   less: back); bulge: how far the leading edge bows out (more: a rounder wing), hollow: how far the trailing edge
   curves in (less: a sickle); hp, hw, hup: how far the head stands out before the disc, how wide it is, how high it
   stands (a bat ray's brow); ceph: the horns of a manta (its cephalic fins); tl, tw: the tail's length and width; th:
   how thick the body is; amp: how far the tips go up and down; lagS, lagC: how far the wave falls behind from root to
   tip, and from the leading edge to the trailing one. Both: pace, how fast it cruises (m/s, times the root of how large
   it is); stride: how far it goes on one beat (in spans); turn: how fast it may turn at that pace; glide: what share of
   the time it sails between beats.
   A JELLYFISH. bh: how high the bell is; sq: how far it closes; per: seconds to a beat (a moon jelly a hand and a half
   wide 2.5, a mauve stinger of 10 cm hardly more than one); arms, al, aw, ar: its oral arms, their length and width,
   how far from the middle they hang; frill: they are frilled;
   buttons: they end in knobs; yolk: a dome in the middle of the
   bell; tent, tl: its threads, their length; fringe: a short fringe round the rim (a moon jelly's); rings: the four
   rings seen through the bell; stripes: dark rays on the bell; warts: pale dots on it */
const TURTLE = {
  type: 'turtle', sl: 0.56, sw: 0.21, sh: 0.122, sb: 0.05, taper: 0.1, nf: 0.27, hl: 0.12, hw: 0.055, ff: 0.21,
  fs: 0.12, fl: 0.37, fc: 0.1, e0: -0.25, amp: 0.6, back: -0.6, hf: -0.22, hs: 0.08, hlen: 0.11, keel: 0, pace: 0.55,
  stride: 1.1,
  turn: 0.2, glide: 0.2
};
const RAY = {
  type: 'ray', dl: 0.42, le: 0.42, tf: -0.06, bulge: 1.3, hollow: 0.7, hp: 0.02, hw: 0.16, hup: 0, ceph: 0.1, tl: 0.22,
  tw: 0.02, th: 0.055, amp: 0.13, lagS: 1.3, lagC: 0.55, pace: 0.9, stride: 1.3, turn: 0.22, glide: 0.35
};
const JELLY = {
  type: 'jelly', bh: 0.26, sq: 0.16, per: 2.5, arms: 4, al: 0.36, aw: 0.18, ar: 0.1, buttons: 0, yolk: 0,
  frill: 0, tent: 0, tl: 0, fringe: 1, rings: 1, stripes: 0, warts: 0
};
const BUILD = {
  turtle: {},
  /* a manta's wing is broad far out, its leading edge bowed and its tip swept back; the beat runs out along it, so that the
     tip is still going up when the root goes down: from the side a bent sheet, not a fin. The bands of it stay together,
     or from before each stood by itself */
  manta: {bulge: 1.9, hollow: 0.58, tf: -0.1, lagS: 2, lagC: 0.5, amp: 0.14},
  eagle: {
    dl: 0.56, tf: -0.1, bulge: 1.1, hollow: 0.65, hp: 0.12, hw: 0.07, hup: 0.012, ceph: 0, tl: 1.6, tw: 0.012, th: 0.07,
    amp: 0.14, glide: 0.25, stride: 1, pace: 0.85
  },
  batray: {
    dl: 0.58, tf: -0.03, bulge: 1.6, hollow: 0.8, hp: 0.07, hw: 0.1, hup: 0.04, ceph: 0, tl: 0.9, tw: 0.014, th: 0.075,
    amp: 0.12, glide: 0.15, stride: 0.9, pace: 0.7
  },
  /* a stingray: a flat lozenge on the sand, its whole rim rippling rather than flapping, and a whip of a tail */
  stingray: {
    dl: 0.86, le: 0.5, tf: 0.02, bulge: 1.9, hollow: 1.15, hp: 0.02, hw: 0.1, hup: 0.02, ceph: 0, tl: 1.05, tw: 0.018, th: 0.06,
    amp: 0.05, lagS: 1.4, lagC: 2.6, pace: 0.45, stride: 0.55, turn: 0.2, glide: 0.35
  },
  moon: {},
  /* a fried egg jellyfish: a flat plate with a yolk on it, and under it a short bunch of arms with violet buttons */
  fried: {bh: 0.15, sq: 0.13, per: 1.6, arms: 7, al: 0.3, aw: 0.12, ar: 0.2, buttons: 1, yolk: 1, fringe: 0, rings: 0},
  nettle: {
    bh: 0.5, sq: 0.2, per: 2.6, al: 2.4, aw: 0.14, frill: 1, tent: 16, tl: 2.8, fringe: 0, rings: 0, stripes: 16
  },
  /* a small clear bell with orange arms, and a wide one with ribbons and a mane of long threads */
  icebell: {bh: 0.4, sq: 0.18, per: 1.9, al: 0.8, aw: 0.14, frill: 1, tent: 10, tl: 0.9, fringe: 0, rings: 0},
  lion: {bh: 0.3, sq: 0.15, per: 3.6, al: 0.9, aw: 0.24, frill: 1, tent: 20, tl: 3.4, fringe: 0, rings: 0, stripes: 16},
  pelagia: {bh: 0.62, sq: 0.2, per: 1.2, al: 1.6, aw: 0.12, frill: 1, tent: 8, tl: 4, fringe: 0, rings: 0, warts: 1}
};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND = {
  Chelonia: 'turtle', Caretta: 'turtle', Eretmochelys: 'turtle', Mobula: 'manta', Aetobatus: 'eagle', Myliobatis: 'batray', Aurelia: 'moon',
  Chrysaora: 'nettle', Pelagia: 'pelagia', Hypanus: 'stingray', Dasyatis: 'stingray', Urobatis: 'stingray', Rhinoptera: 'batray',
  Cotylorhiza: 'fried', Diplulmaris: 'icebell', Desmonema: 'lion'
};
const GENERA = {
  /* a hawksbill's narrow head and pointed beak, its shell drawn out behind */
  Eretmochelys: {hl: 0.14, hw: 0.045, taper: 0.28, sw: 0.2},
  Caretta: {hl: 0.155, hw: 0.085, taper: 0.35, sh: 0.132, sw: 0.2}
};
function makeBuild(def) {
  const genus = def.latin.split(' ')[0],
    kind = KIND[genus] || (def.form === 'jelly' ? 'moon' : def.shell ? 'turtle' : 'manta'),
    base = def.form === 'jelly' ? JELLY : kind === 'turtle' ? TURTLE : RAY;
  /* a kind's own: a devil ray's sickle wings */
  return {...base, ...BUILD[kind], ...(GENERA[genus] || {}), ...(def.fr || {}), kind, genus: genus};
}
const frame = def => def._g || (def._g = makeBuild(def));
export const glideFrame = frame;
/* how fast it travels, for the eye, which follows only what it can follow calmly */
export const glideSpeed = def => (def.form === 'jelly' ? 0.1 : frame(def).pace);

/* WHAT A TURTLE OR A RAY DOES. It swims to a place in its group's water, and then to another, best one ahead of it and
   clear of where the others go. It starts and stops slowly and steers as a boat does: what it eases is how sharply it
   turns (animal.k), never sharper than a circle of its own length or so, and it turns only as fast as that and its
   speed allow. It keeps its height over the floor, looking ahead to where the floor rises, by a damped spring, so that
   it never starts to climb or sink at once. show: in the line-up (1 it holds its place, 2 it swims straight on) */
const bodyLength = (build, size) => (build.type === 'turtle' ? build.sl : build.dl) * size;
const open = (x, z, size) =>
  Math.abs(x) < MAP * 0.47 && Math.abs(z) < MAP * 0.47 && heightAt(x, z) < SURF - 4 - size * 0.3;
function startGlide(group, animal, build, size, show) {
  const entry = group.g;
  if (!show) {
    const angle = animal.ph * 5.3,
      fromCentre = entry.rad * Math.sqrt(animal.r) * 0.8;
    animal.x = entry.cx + Math.cos(angle) * fromCentre;
    animal.z = entry.cz + Math.sin(angle) * fromCentre;
    animal.y = null;
  }
  const cruise = build.pace * Math.sqrt(animal.s);
  animal.v = animal.v1 = show === 1 ? 0 : cruise;
  animal.k = animal.k1 = 0;
  animal.vy = 0;
  animal.cycle = animal.r * 3;
  animal.am = animal.am1 = 1;
  animal.fo = animal.fo1 = 0;
  animal.st = 0;
  animal.t = random() * 20;
  animal.bt = random() * 8;
  animal.beat = 1;
  animal.lookTimer = 0;
  animal.pitch = 0;
  animal.ro = 0;
  animal.grazes = animal.gz1 = 0;
  animal.targetX = animal.x;
  animal.targetZ = animal.z;
  animal.i = group.list.indexOf(animal);
  if (!show) pickTarget(group, animal, build, size, 0);
}
function pickTarget(group, animal, build, size, away) {
  const entry = group.g;
  let best = null,
    bestScore = -1e9;
  for (let k = 0; k < 10; k++) {
    const angle = random() * TAU,
      fromCentre = Math.sqrt(random()) * entry.rad,
      x = entry.cx + Math.cos(angle) * fromCentre,
      z = entry.cz + Math.sin(angle) * fromCentre,
      dx = x - animal.x,
      dz = z - animal.z,
      distance = Math.hypot(dx, dz);
    if (distance < entry.rad * 0.3 || !open(x, z, size)) continue;
    let clear = true;
    for (const other of group.list)
      if (
        other !== animal &&
        other.targetX !== undefined &&
        Math.hypot(other.targetX - x, other.targetZ - z) < size * 3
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
  if (best) {
    animal.targetX = best[0];
    animal.targetZ = best[1];
  } else {
    animal.targetX = entry.cx;
    animal.targetZ = entry.cz;
  }
  animal.st = 0;
  animal.t = 0;
}
/* a turtle comes down to rest where it will come to the floor, gliding on slowly as it sinks: on level floor, not on a
   coral */
function settle(animal, build, size) {
  const reach = 1.7 * animal.v + 2.5,
    x = animal.x + Math.cos(animal.h) * reach,
    z = animal.z + Math.sin(animal.h) * reach;
  if (normalAt(x, z)[1] < 0.96) return false;
  for (const plant of W.plants) if (Math.abs(plant.x - x) < 3.5 && Math.abs(plant.z - z) < 3.5) return false;
  animal.st = 1;
  animal.t = 25 + random() * 35;
  return true;
}
export function glide(group, animal, def, dt, time, show) {
  const build = frame(def),
    size = def.span * animal.s;
  if (animal.v === undefined) startGlide(group, animal, build, size, show);
  const entry = group.g,
    length = bodyLength(build, size),
    cruise = build.pace * Math.sqrt(animal.s),
    maxCurve = Math.min(0.6 / length, build.turn / cruise);
  let want = cruise,
    curveTarget = 0;
  animal.t -= dt;
  if (show) want = show === 1 ? 0 : cruise;
  else if (animal.st === 0) {
    const toX = animal.targetX - animal.x,
      toZ = animal.targetZ - animal.z,
      distance = Math.hypot(toX, toZ);
    /* a turtle that rests for the night (entry.rest) lies down at the first level floor it comes over, and stays */
    if (entry.rest && build.type === 'turtle' && (animal.restTimer = (animal.restTimer || 0) - dt) <= 0) {
      animal.restTimer = 2;
      if (settle(animal, build, size)) animal.t = 240 + random() * 600;
    }
    let turnNeeded = Math.atan2(toZ, toX) - animal.h;
    turnNeeded = Math.atan2(Math.sin(turnNeeded), Math.cos(turnNeeded));
    /* there, or so near that it would only go round it: on to another place; a turtle where the floor is near may come
       down to rest */
    if (distance < length * 2 || (distance < 2.4 / maxCurve && Math.abs(turnNeeded) > 1.2) || animal.t < -120) {
      if (!(build.type === 'turtle' && entry.alt < 15 && random() < 0.4 && settle(animal, build, size)))
        pickTarget(group, animal, build, size, 0);
    } else {
      curveTarget = clamp(turnNeeded * 1.6, -1, 1) * maxCurve;
      want = cruise * (0.6 + 0.4 * smooth(-0.3, 0.9, Math.cos(turnNeeded)));
      /* it looks ahead: the floor that rises to the surface, or the end of the world, and it turns away */
      if ((animal.lookTimer -= dt) <= 0) {
        animal.lookTimer = 0.5;
        const lookAhead = 2.4 / maxCurve + animal.v * 3;
        if (!open(animal.x + Math.cos(animal.h) * lookAhead, animal.z + Math.sin(animal.h) * lookAhead, size))
          pickTarget(group, animal, build, size, 1);
      }
    }
  } else {
    want = cruise * 0.4 * smooth(0.3, 2.5, animal.y - heightAt(animal.x, animal.z) - size * build.sb);
    if (animal.t <= 0) pickTarget(group, animal, build, size, 0);
  }
  /* beats, or sails between them: spells of each, eased in and out */
  animal.bt -= dt;
  if (animal.bt <= 0) {
    animal.beat = build.glide ? (animal.beat ? 0 : 1) : 1;
    const beatLength = (build.stride * size) / cruise;
    animal.bt = animal.beat
      ? (2 + random() * 4) * beatLength
      : (((0.6 + random() * 1.2) * beatLength * build.glide) / (1 - build.glide)) * 2;
  }
  const ampTarget = animal.st === 1 ? 0 : animal.beat,
    foldTarget = animal.st === 1 ? 1 : animal.beat ? 0 : 0.55,
    easeRate = Math.min(1, dt * 0.9);
  animal.am1 += (ampTarget - animal.am1) * easeRate;
  animal.am += (animal.am1 - animal.am) * easeRate;
  animal.fo1 += (foldTarget - animal.fo1) * easeRate;
  animal.fo += (animal.fo1 - animal.fo) * easeRate;
  want *= 0.85 + 0.15 * animal.am;
  /* eased in two steps, so that not even the change of speed or of turn jumps */
  const speedEase = Math.min(1, dt * 0.8),
    turnEase = Math.min(1, dt * 1.2);
  animal.v1 += (want - animal.v1) * speedEase;
  animal.v += (animal.v1 - animal.v) * speedEase;
  animal.k1 += (curveTarget - animal.k1) * turnEase;
  animal.k += (animal.k1 - animal.k) * turnEase;
  animal.h += animal.k * animal.v * dt;
  const step = animal.v * dt,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h);
  animal.x += cosHeading * step;
  animal.z += sinHeading * step;
  /* the clock of the beat runs with the water covered; in the line-up as if it swam */
  animal.cycle += ((show === 1 ? cruise : Math.max(animal.v, cruise * 0.25)) * dt) / (build.stride * size);
  /* how high: over the floor here and ahead, by its group's height; one that rests lies on the floor */
  let heightTarget;
  if (show) heightTarget = animal.y0;
  else if (animal.st === 1) heightTarget = heightAt(animal.x, animal.z) + size * (build.sb + 0.015);
  else {
    const floor = Math.max(
      heightAt(animal.x, animal.z), heightAt(animal.x + cosHeading * length * 2, animal.z + sinHeading * length * 2),
      heightAt(animal.x + cosHeading * length * 6, animal.z + sinHeading * length * 6)
    );
    heightTarget = Math.min(
      floor + entry.alt + animal.i * 1.6 + Math.sin(time * 0.05 + animal.ph) * 1.5, SURF - 1.5 - size * 0.15
    );
  }
  if (animal.y === null) animal.y = animal.targetY = heightTarget;
  else if (animal.targetY === undefined) animal.targetY = animal.y;
  /* the height it makes for moves on softly, and no faster than .3 m/s, so that where it changes at once (it comes down
     to rest) the pull of the spring does not */
  const stepTime = Math.min(dt, 0.1),
    springFreq = 0.4;
  animal.targetY += clamp((heightTarget - animal.targetY) * 0.4, -0.3, 0.3) * stepTime;
  animal.vy += (springFreq * springFreq * (animal.targetY - animal.y) - 2 * springFreq * animal.vy) * stepTime;
  animal.y += animal.vy * stepTime;
  /* it leans into its turn, and points its nose where it climbs or sinks */
  const rollTarget = clamp(animal.k * animal.v * animal.v * (build.type === 'ray' ? 3 : 1.2), -0.45, 0.45),
    leanRate = Math.min(1, dt * 1.5);
  animal.ro += (rollTarget - animal.ro) * leanRate;
  const pitchTarget =
    clamp(Math.atan2(animal.vy, Math.max(animal.v, 0.15)) * 0.8, -0.45, 0.45) * smooth(0.05, 0.35, animal.v / cruise);
  animal.pitch += (pitchTarget - animal.pitch) * leanRate;
  /* a green turtle that rests grazes */
  const grazeTarget = animal.st === 1 && !entry.rest && animal.v < 0.05 && build.genus === 'Chelonia' ? 1 : 0;
  animal.gz1 += (grazeTarget - animal.gz1) * Math.min(1, dt * 0.5);
  animal.grazes += (animal.gz1 - animal.grazes) * Math.min(1, dt * 0.5);
}

/* WHAT A JELLYFISH DOES. Its bell closes in the first third of a beat and opens in the rest; while it closes it pushes
   the jelly along its axis, and the water holds it back, so that its speed rises and falls smoothly with each beat. It
   sinks a little between. How hard it pushes goes by how far it is below the height its group drifts at, so it hangs
   there, rising and settling; its bell leans slowly toward where the water carries its group, and wanders. Its arms are
   chains that follow the bell, each link a little later than the one before: when it is pushed up they trail, and catch
   up again as it settles */
const squeeze = phase => (phase < 0.3 ? ease(phase / 0.3) : 1 - ease((phase - 0.3) / 0.7));
const NODES = 4;
function startJelly(group, animal, build, size, show) {
  const entry = group.g;
  if (!show) {
    const fromCentre = entry.rad * Math.sqrt(animal.r2),
      angle = animal.ph;
    animal.x = entry.cx + Math.cos(angle) * fromCentre;
    animal.z = entry.cz + Math.sin(angle) * fromCentre;
    animal.y = null;
    animal.gy = animal.gyT = heightAt(animal.x, animal.z);
    animal.gt = random() * 2;
  }
  animal.jv = 0;
  animal.jp = animal.r * 3;
  animal.c = 0;
  animal.ax = animal.ax1 = 0;
  animal.az = animal.az1 = 0;
  animal.arm = null;
  animal.seenT = -1e9;
}
/* the bell's own axes: A along it (up), P and Q across */
const bellAxis = [0, 1, 0],
  acrossP = [1, 0, 0],
  acrossQ = [0, 0, 1];
function setAxes(animal) {
  const norm = Math.hypot(animal.ax, 1, animal.az);
  bellAxis[0] = animal.ax / norm;
  bellAxis[1] = 1 / norm;
  bellAxis[2] = animal.az / norm;
  const planeLen = Math.hypot(bellAxis[2], bellAxis[1]);
  acrossP[0] = 0;
  acrossP[1] = bellAxis[2] / planeLen;
  acrossP[2] = -bellAxis[1] / planeLen;
  acrossQ[0] = bellAxis[1] * acrossP[2] - bellAxis[2] * acrossP[1];
  acrossQ[1] = bellAxis[2] * acrossP[0] - bellAxis[0] * acrossP[2];
  acrossQ[2] = bellAxis[0] * acrossP[1] - bellAxis[1] * acrossP[0];
}
/* THE BED GOES BEFORE THE ICE, for a jellyfish as for a fish (fishes.js). One with long threads keeps deep, and under a
   floe deeper still; where the water is too shallow for that it hangs with its bell and its arms clear of the bed, the
   bed under itself and under the place it makes for, and its threads trail over it: the giant jellyfish of the
   Antarctic hung in the bed. Nor does its bell ever sink into it (rests). Only the surface goes before the bed (top:
   so far under it the bell stays, and half its width) */
const HANGS = {clear: 0.5, rests: 0.3, top: 1.5};
export function pulse(group, animal, def, dt, time, show, near) {
  const build = frame(def),
    size = def.size * animal.s,
    entry = group.g;
  if (animal.jv === undefined) startJelly(group, animal, build, size, show);
  const beatPeriod = build.per * (0.85 + 0.3 * animal.r),
    stepTime = Math.min(dt, 0.1);
  animal.jp += stepTime / beatPeriod;
  const phase = animal.jp % 1;
  animal.c = squeeze(phase);
  let homeX, homeZ, homeY,
    bed = -1e9,
    top = 0;
  if (show) {
    homeX = animal.hx;
    homeZ = animal.hz;
    homeY = animal.hy;
  } else {
    const fromCentre = entry.rad * Math.sqrt(animal.r2),
      angle = animal.ph + time * 0.004 * (animal.male ? 1 : -1);
    homeX = entry.cx + Math.cos(angle) * fromCentre;
    homeZ = entry.cz + Math.sin(angle) * fromCentre;
    if ((animal.gt -= dt) <= 0) {
      animal.gt = 2;
      animal.gyT = heightAt(homeX, homeZ);
    }
    animal.gy += (animal.gyT - animal.gy) * Math.min(1, dt * 0.3);
    /* the ice over the place it makes for, and over itself: it drifts some metres from that place */
    const ice = Math.max(iceOver(W, homeX, homeZ), iceOver(W, animal.x, animal.z));
    bed = heightAt(animal.x, animal.z);
    top = SURF - HANGS.top - size * 0.5;
    homeY = Math.max(
      Math.min(
        animal.gy + entry.alt * (0.5 + animal.r) + Math.sin(time * 0.06 + animal.ph) * 1.2,
        SURF - Math.max(1.5, ice + 0.6) - size * (1 + build.tl)
      ),
      Math.min(Math.max(animal.gy, bed) + size * (HANGS.clear + build.al), top)
    );
  }
  if (animal.y === null) animal.y = homeY;
  /* it leans toward where its group's water is, and wanders */
  const lean = 0.3,
    leanXTarget = clamp((homeX - animal.x) * 0.08, -lean, lean) + Math.sin(time * 0.05 + animal.ph * 3) * 0.12,
    leanZTarget = clamp((homeZ - animal.z) * 0.08, -lean, lean) + Math.cos(time * 0.043 + animal.ph * 2) * 0.12,
    easeRate = Math.min(1, dt * 0.4);
  animal.ax1 += (leanXTarget - animal.ax1) * easeRate;
  animal.ax += (animal.ax1 - animal.ax) * easeRate;
  animal.az1 += (leanZTarget - animal.az1) * easeRate;
  animal.az += (animal.az1 - animal.az) * easeRate;
  setAxes(animal);
  /* the push of each beat, the water that holds it back, and the slow sinking */
  const pushRate = phase < 0.3 ? (6 * (phase / 0.3) * (1 - phase / 0.3)) / (0.3 * beatPeriod) : 0,
    strength = clamp(0.55 + (0.4 * (homeY - animal.y)) / (size * 3 + 1), 0.1, 1.5);
  animal.jv += (pushRate * 0.6 * size * strength - 1.2 * animal.jv) * stepTime;
  animal.x += bellAxis[0] * animal.jv * stepTime;
  animal.y = Math.max(
    animal.y + (bellAxis[1] * animal.jv - 0.08 * size) * stepTime, Math.min(bed + size * HANGS.rests, top)
  );
  animal.z += bellAxis[2] * animal.jv * stepTime;
  if (near) {
    if (!animal.arm || time - animal.seenT > 2) arms(animal, build, size, time, 0);
    else arms(animal, build, size, time, stepTime);
    animal.seenT = time;
  }
}
/* the arms: the oral arms from under the middle of the bell, the threads from its rim; each a chain of NODES links */
function arms(animal, build, size, time, stepTime) {
  const count = build.arms + build.tent,
    width = size * (1 - build.sq * animal.c),
    bellHeight = size * build.bh * (1 + 0.3 * animal.c);
  if (!animal.arm) animal.arm = new Float32Array(count * NODES * 3);
  const chain = animal.arm;
  for (let j = 0; j < count; j++) {
    const oral = j < build.arms,
      angle = oral
        ? ((j + 0.5) / build.arms) * TAU + animal.ph
        : ((j - build.arms) / build.tent) * TAU + animal.ph * 0.7,
      startRadius = width * (oral ? build.ar : 0.48),
      length = (oral ? build.al : build.tl) * size,
      seg = length / (NODES - 1),
      cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle);
    const ox = acrossP[0] * cosAngle + acrossQ[0] * sinAngle,
      oy = acrossP[1] * cosAngle + acrossQ[1] * sinAngle,
      oz = acrossP[2] * cosAngle + acrossQ[2] * sinAngle,
      base = j * NODES * 3,
      drop = oral ? bellHeight * 0.05 : -bellHeight * 0.02;
    chain[base] = animal.x + ox * startRadius - bellAxis[0] * drop;
    chain[base + 1] = animal.y + oy * startRadius - bellAxis[1] * drop;
    chain[base + 2] = animal.z + oz * startRadius - bellAxis[2] * drop;
    for (let i = 1; i < NODES; i++) {
      const index = base + i * 3,
        splay = ((oral ? 0.12 : 0.4) * (NODES - i)) / NODES,
        waveUp = Math.sin(time * 0.45 + i * 0.9 + j * 1.7) * 0.18,
        waveSide = Math.sin(time * 0.31 + i * 1.3 + j * 2.3) * 0.14;
      const tx = chain[index - 3] + (-bellAxis[0] + ox * splay + acrossP[0] * waveUp + acrossQ[0] * waveSide) * seg,
        ty = chain[index - 2] + (-bellAxis[1] + oy * splay + acrossP[1] * waveUp + acrossQ[1] * waveSide) * seg,
        tz = chain[index - 1] + (-bellAxis[2] + oz * splay + acrossP[2] * waveUp + acrossQ[2] * waveSide) * seg;
      if (!stepTime) {
        chain[index] = tx;
        chain[index + 1] = ty;
        chain[index + 2] = tz;
        continue;
      }
      const pull = Math.min(1, stepTime * (2.6 - i * 0.5));
      chain[index] += (tx - chain[index]) * pull;
      chain[index + 1] += (ty - chain[index + 1]) * pull;
      chain[index + 2] += (tz - chain[index + 2]) * pull;
      /* a link is never pulled out much past its length */
      const dx = chain[index] - chain[index - 3],
        dy = chain[index + 1] - chain[index - 2],
        dz = chain[index + 2] - chain[index - 1],
        linkLength = Math.hypot(dx, dy, dz),
        longest = seg * 1.25;
      if (linkLength > longest) {
        const shrink = longest / linkLength;
        chain[index] = chain[index - 3] + dx * shrink;
        chain[index + 1] = chain[index - 2] + dy * shrink;
        chain[index + 2] = chain[index - 1] + dz * shrink;
      }
    }
  }
}

/* THE PAINT. A stroke through three points, each given along the animal, up from it and to its right, in metres; lift
   brings it toward the eye by that share of the animal's span, so that what lies on the body is painted over it. lay()
   makes the last stroke lie flat in the plane its normal gives (along, up, right), tilted a little toward the eye so
   that edge-on it is a thin line and never nothing */
let strokes = null,
  opacity = 1,
  birth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0;
const ahead = [1, 0, 0],
  upward = [0, 1, 0],
  side = [0, 0, 1],
  toEye = [0, 0, 1],
  normal = [0, 0, 0];
function basis(heading, pitch, roll) {
  const cosHeading = Math.cos(heading),
    sinHeading = Math.sin(heading),
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    cosRoll = Math.cos(roll),
    sinRoll = Math.sin(roll),
    u0 = -cosHeading * sinPitch,
    u1 = cosPitch,
    u2 = -sinHeading * sinPitch,
    r0 = -sinHeading,
    r2 = cosHeading;
  ahead[0] = cosHeading * cosPitch;
  ahead[1] = sinPitch;
  ahead[2] = sinHeading * cosPitch;
  side[0] = r0 * cosRoll - u0 * sinRoll;
  side[1] = -u1 * sinRoll;
  side[2] = r2 * cosRoll - u2 * sinRoll;
  upward[0] = u0 * cosRoll + r0 * sinRoll;
  upward[1] = u1 * cosRoll;
  upward[2] = u2 * cosRoll + r2 * sinRoll;
}
function stroke(f0, u0, s0, f1, u1, s1, f2, u2, s2, w, c1, c2, shape, dry, lift, op) {
  const index = strokeIndex++;
  if (op <= 0.004) return -1;
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  return put(
    strokes, originX + ahead[0] * f0 + upward[0] * u0 + side[0] * s0 + liftX,
    originY + ahead[1] * f0 + upward[1] * u0 + side[1] * s0 + liftY,
    originZ + ahead[2] * f0 + upward[2] * u0 + side[2] * s0 + liftZ,
    originX + ahead[0] * f1 + upward[0] * u1 + side[0] * s1 + liftX,
    originY + ahead[1] * f1 + upward[1] * u1 + side[1] * s1 + liftY,
    originZ + ahead[2] * f1 + upward[2] * u1 + side[2] * s1 + liftZ,
    originX + ahead[0] * f2 + upward[0] * u2 + side[0] * s2 + liftX,
    originY + ahead[1] * f2 + upward[1] * u2 + side[1] * s2 + liftY,
    originZ + ahead[2] * f2 + upward[2] * u2 + side[2] * s2 + liftZ, w, c1, c2, shape, birth, dry, opacity * op,
    (strokeSeed + index * 0.0731) % 1
  );
}
/* a normal given along, up and right, in the world (into normal), and how far it faces the eye */
function setNormal(forwardPart, upPart, sidePart) {
  normal[0] = ahead[0] * forwardPart + upward[0] * upPart + side[0] * sidePart;
  normal[1] = ahead[1] * forwardPart + upward[1] * upPart + side[1] * sidePart;
  normal[2] = ahead[2] * forwardPart + upward[2] * upPart + side[2] * sidePart;
  return normal[0] * toEye[0] + normal[1] * toEye[1] + normal[2] * toEye[2];
}
const layNormal = [0, 0, 0];
function layOn(index, forwardPart, upPart, sidePart, tilt = 0.22) {
  if (index < 0) return;
  const facing = setNormal(forwardPart, upPart, sidePart),
    signedTilt = facing < 0 ? -tilt : tilt;
  layNormal[0] = normal[0] + toEye[0] * signedTilt;
  layNormal[1] = normal[1] + toEye[1] * signedTilt;
  layNormal[2] = normal[2] + toEye[2] * signedTilt;
  const norm = Math.hypot(layNormal[0], layNormal[1], layNormal[2]);
  layNormal[0] /= norm;
  layNormal[1] /= norm;
  layNormal[2] /= norm;
  lie(strokes, index, layNormal);
}
const shade = (albedo, light, strength = 1) =>
  capped([albedo[0] * light[0] * strength, albedo[1] * light[1] * strength, albedo[2] * light[2] * strength]);
const lightNormal = [0, 0, 0];
/* the light on a surface that faces along, up and right */
function lightAt(forwardPart, upPart, sidePart) {
  setNormal(forwardPart, upPart, sidePart);
  lightNormal[0] = normal[0];
  lightNormal[1] = normal[1];
  lightNormal[2] = normal[2];
  return lit(FULL_LIGHT, lightNormal, 1, originY);
}
/* how large it stands on the picture: massShown the masses, detailShown what shows from some 16 px, fineShown from 40
   px */
let massShown = 0,
  detailShown = 0,
  fineShown = 0;
function setShown(size, dist) {
  const screenSize = ((size / dist) * 0.4663) / Math.tan((cam.fov * PI) / 360);
  massShown = smooth(0.008, 0.013, screenSize);
  detailShown = smooth(0.02, 0.036, screenSize);
  fineShown = smooth(0.05, 0.09, screenSize);
}
function lookAt(x, y, z, size) {
  const vx = cam.x - x,
    vy = cam.y - y,
    vz = cam.z - z,
    dist = Math.hypot(vx, vy, vz) || 1;
  toEye[0] = vx / dist;
  toEye[1] = vy / dist;
  toEye[2] = vz / dist;
  toEyeX = toEye[0] * size;
  toEyeY = toEye[1] * size;
  toEyeZ = toEye[2] * size;
  return dist;
}

export function glider(layer, op, birthTime, animal, def, time) {
  const build = frame(def),
    size = def.span * animal.s;
  strokes = layer;
  opacity = op;
  birth = birthTime;
  strokeSeed = animal.seed;
  strokeIndex = 0;
  /* THE STROKE CARRIES IT: as the flippers or the wings push down the body goes up and a little ahead with its nose
     lifted, and it sinks back as they come up; and it is never quite level for long. One that rests lies still */
  const turtleKind = build.type === 'turtle',
    angle = TAU * animal.cycle - (turtleKind ? 0.3 : 0.9),
    wingPlace = turtleKind ? Math.cos(angle) : Math.sin(angle),
    pushes = turtleKind ? Math.sin(angle) : -Math.cos(angle),
    afloat = animal.st === 1 ? 1 - animal.fo : 1,
    heaves = -wingPlace * animal.am * size * (turtleKind ? 0.016 : 0.13 * build.amp),
    surges = pushes * animal.am * size * (turtleKind ? 0.02 : 0.008);
  originX = animal.x + Math.cos(animal.h) * surges;
  originY = animal.y + heaves;
  originZ = animal.z + Math.sin(animal.h) * surges;
  basis(
    animal.h, animal.pitch + (turtleKind ? 0.045 : 0.03) * animal.am * pushes,
    animal.ro + 0.06 * afloat * drift(time, animal.seed, 1, 0.5)
  );
  const dist = lookAt(animal.x, animal.y, animal.z, size);
  setShown(bodyLength(build, size), dist);
  if (build.type === 'turtle') turtle(animal, def, build, size, time);
  else ray(animal, def, build, size, time);
}

/* A TURTLE: the shell as two masses that cross, so that it is a dome from any side, the pale belly under it; the
   head on its neck; the front flippers rowing, the hind ones steering; near by the plates of the shell, its pale rim,
   the scales on the flippers, an eye */
function turtle(animal, def, build, size, time) {
  const shellLength = build.sl * size,
    shellHalfWidth = build.sw * size,
    shellHeight = build.sh * size,
    bellySag = build.sb * size,
    upToEye = setNormal(0, 1, 0),
    rightToEye = setNormal(0, 0, 1),
    aheadToEye = setNormal(1, 0, 0),
    upAbs = Math.abs(upToEye),
    seenFromAbove = smooth(-0.25, 0.25, upToEye),
    aheadAbs = Math.abs(aheadToEye),
    rightAbs = Math.abs(rightToEye);
  const lightTop = lightAt(0, 1, 0),
    lightBelly = lightAt(0, -1, 0),
    lightSide = lightAt(0, 0.3, rightToEye < 0 ? -1 : 1);
  const lightUnder = mix3(lightBelly, lightSide, 0.6),
    shellTop = shade(def.shell, lightTop),
    shellSide = shade(def.shell, lightSide, 0.85),
    skinSide = shade(def.col, lightSide),
    skinTop = shade(def.col, lightTop),
    skinDown = shade(def.belly || times(def.col, 1.5), lightUnder),
    bellyColour = shade(def.belly || [0.75, 0.7, 0.5], lightUnder),
    shellMid = mix3(shellSide, shellTop, seenFromAbove);
  const alongFade = 1 - smooth(0.8, 0.97, aheadAbs); /* a stroke along the body fades as it comes to point at the eye */
  /* THE SHELL, along the body and across it */
  strokeIndex = 0;
  stroke(
    -shellLength * 0.52, shellHeight * 0.28, 0, shellLength * 0.02, shellHeight * 0.5, 0, shellLength * 0.52,
    shellHeight * 0.28, 0, lerp(shellHeight * 1.25 + bellySag * 0.4, shellHalfWidth * 2, upAbs), shellMid,
    mix3(shellMid, shellTop, 0.5), 3, 0.25, 0.003, alongFade
  );
  if (massShown <= 0) {
    strokeIndex = 10;
    const neckAt = build.nf * size;
    stroke(
      neckAt - 0.04 * size, shellHeight * 0.1, 0, neckAt + build.hl * size * 0.4, 0, 0, neckAt + build.hl * size,
      -shellHeight * 0.15, 0, build.hw * size * 1.4, skinSide, skinSide, 2, 0.3, 0.004, 1
    );
    return;
  }
  strokeIndex = 1;
  {
    const forward = shellLength * build.taper * 0.12;
    stroke(
      forward, shellHeight * 0.3, -shellHalfWidth * (1 - 0.1 * build.taper), forward + shellLength * 0.02,
      shellHeight * 0.55, 0, forward, shellHeight * 0.3, shellHalfWidth * (1 - 0.1 * build.taper),
      lerp(shellHeight * 1.5, shellLength * 0.8, upAbs), shellMid, shellTop, 3, 0.25, 0.004,
      massShown * (1 - smooth(0.5, 0.85, rightAbs)) * (1 - smooth(0.35, 0.75, upAbs))
    );
  }
  /* from the side the dome has an edge: a mass that arches from rim to rim, where the stroke under it ends soft */
  strokeIndex = 3;
  stroke(
    -shellLength * 0.54, -shellHeight * 0.02, 0, shellLength * 0.04, shellHeight * 0.55, 0, shellLength * 0.53,
    shellHeight * 0.08, 0, shellHeight * 0.95, shellTop, shellMid, 2, 0.25, 0.0035,
    massShown * alongFade * (1 - smooth(0.3, 0.65, upAbs))
  );
  /* the belly: a pale band under the shell from the side, an oval from below */
  strokeIndex = 2;
  stroke(
    -shellLength * 0.44, -bellySag * 0.05, 0, 0, -bellySag * 0.2, 0, shellLength * 0.44, -bellySag * 0.05, 0,
    lerp(bellySag * 1.05, shellHalfWidth * 1.6, Math.max(0, -upToEye)), bellyColour, times(bellyColour, 1.05), 2, 0.3,
    upToEye < 0 ? 0.008 : 0.001, massShown * alongFade * (1 - smooth(0.3, 0.6, upToEye))
  );
  /* THE FRONT FLIPPERS: both row at once. angle goes round once a beat, slowly through the stroke down and back, faster
     up and forward; the outer half follows the inner a little later. Sailing, or at rest, they are laid back along the
     shell */
  const phase = animal.cycle % 1,
    angle = TAU * phase + 0.25 * (Math.cos(TAU * phase) - 1),
    amount = animal.am,
    folded = animal.fo;
  const elev1 = lerp(build.e0 + amount * build.amp * Math.cos(angle), -0.05, folded),
    elev2 = lerp(build.e0 + amount * build.amp * 1.1 * Math.cos(angle - 0.5), -0.1, folded),
    sweep1 = lerp(build.back + amount * 0.45 * Math.cos(angle - 0.7), -1.15, folded),
    sweep2 = sweep1 - lerp(0.35, 0.12, folded) - amount * 0.12 * Math.sin(angle);
  const eyeSide = rightToEye < 0 ? -1 : 1;
  for (let k = 0; k < 2; k++) {
    const sideSign = k ? eyeSide : -eyeSide,
      nearSide = k === 1,
      segment = build.fl * size * 0.5,
      rootForward = build.ff * size,
      rootUp = -bellySag * 0.35,
      rootSide = sideSign * build.fs * size;
    const m0 = rootForward + Math.sin(sweep1) * Math.cos(elev1) * segment,
      m1 = rootUp + Math.sin(elev1) * segment,
      m2 = rootSide + sideSign * Math.cos(sweep1) * Math.cos(elev1) * segment;
    const t0 = m0 + Math.sin(sweep2) * Math.cos(elev2) * segment,
      t1 = m1 + Math.sin(elev2) * segment,
      t2 = m2 + sideSign * Math.cos(sweep2) * Math.cos(elev2) * segment;
    /* the flipper's plane: across its length and the line forward */
    let spanForward = t0 - rootForward,
      spanUp = t1 - rootUp,
      spanSide = t2 - rootSide;
    const spanLength = Math.hypot(spanForward, spanUp, spanSide);
    spanForward /= spanLength;
    spanUp /= spanLength;
    spanSide /= spanLength;
    const flatLength = Math.hypot(spanForward, spanSide) || 1,
      chordForward = (spanSide * sideSign) / flatLength,
      chordSide = (-spanForward * sideSign) / flatLength; /* the chord: level, across the flipper, forward */
    let normalForward = spanUp * chordSide,
      normalUp = spanSide * chordForward - spanForward * chordSide,
      normalSide = -spanUp * chordForward; /* the flipper's normal, span times chord, turned up */
    if (normalUp < 0) {
      normalForward = -normalForward;
      normalUp = -normalUp;
      normalSide = -normalSide;
    }
    const facing = setNormal(normalForward, normalUp, normalSide),
      flipperColour = mix3(mix3(skinDown, skinTop, 0.45), skinTop, smooth(-0.15, 0.15, facing)),
      dim = nearSide ? 1 : 0.85;
    /* a blade on an arm: the arm from the shoulder narrow, the blade from before the wrist out to the tip, broadest
       behind the wrist and pointed */
    strokeIndex = 4 + k * 3;
    const armIndex = stroke(
      rootForward, rootUp, rootSide, lerp(rootForward, m0, 0.6), lerp(rootUp, m1, 0.6), lerp(rootSide, m2, 0.6),
      lerp(m0, t0, 0.12), lerp(m1, t1, 0.12), lerp(m2, t2, 0.12), build.fc * size * 0.55, times(flipperColour, dim),
      times(flipperColour, dim * 1.06), 2, 0.15, nearSide ? 0.006 : 0.002, massShown
    );
    layOn(armIndex, normalForward, normalUp, normalSide, 0.28);
    strokeIndex = 6 + k * 3;
    const bladeIndex = stroke(
      lerp(rootForward, m0, 0.55), lerp(rootUp, m1, 0.55), lerp(rootSide, m2, 0.55), lerp(m0, t0, 0.3),
      lerp(m1, t1, 0.3), lerp(m2, t2, 0.3), t0, t1, t2, build.fc * size * 1.25, times(flipperColour, dim),
      times(flipperColour, dim * 1.06), 2, 0.15, nearSide ? 0.0062 : 0.0022, massShown
    );
    layOn(bladeIndex, normalForward, normalUp, normalSide, 0.28);
    /* near by: the pale scales along its leading edge */
    if (detailShown > 0) {
      const scaleSize = build.fc * size * 0.3;
      strokeIndex = 5 + k * 3;
      const scaleIndex = stroke(
        rootForward + scaleSize * 0.5 * chordForward, rootUp, rootSide + scaleSize * 0.5 * chordSide,
        m0 + scaleSize * chordForward, m1, m2 + scaleSize * chordSide, t0 + scaleSize * 0.3 * chordForward, t1,
        t2 + scaleSize * 0.3 * chordSide, build.fc * size * 0.3,
        times(mix3(flipperColour, def.pale ? shade(def.pale, lightSide) : flipperColour, 0.5), dim),
        times(flipperColour, dim), 1, 0.35, nearSide ? 0.008 : 0.003, detailShown
      );
      layOn(scaleIndex, normalForward, normalUp, normalSide, 0.28);
    }
  }
  /* THE HIND FLIPPERS, which steer */
  for (let k = 0; k < 2; k++) {
    const sideSign = k ? eyeSide : -eyeSide,
      sway = Math.sin(time * 0.7 + animal.ph + k) * 0.012 * size * (1 - folded) + animal.k * size * 0.3 * sideSign;
    strokeIndex = 16 + k;
    const index = stroke(
      build.hf * size, -bellySag * 0.2, sideSign * build.hs * size, build.hf * size - build.hlen * size * 0.45,
      -bellySag * 0.25 + sway, sideSign * (build.hs * size + build.hlen * size * 0.35),
      build.hf * size - build.hlen * size * 0.85, -bellySag * 0.3 + sway * 1.6,
      sideSign * (build.hs * size + build.hlen * size * 0.5), build.hlen * size * 0.6, skinTop, skinTop, 2, 0.3,
      k ? 0.004 : 0.001, massShown
    );
    layOn(index, 0, 1, 0);
  }
  /* THE HEAD on its neck, lowered when it grazes and nodding as it bites */
  {
    const graze = animal.grazes,
      nod = graze * Math.max(0, Math.sin(time * 0.9 + animal.ph)) * 0.15,
      neckAt = build.nf * size,
      headLength = build.hl * size,
      headWidth = build.hw * size,
      dip = graze * (0.55 + nod) * headLength,
      pullBack = graze * 0.15 * headLength;
    strokeIndex = 10;
    stroke(
      neckAt - 0.05 * size, shellHeight * 0.12, 0, neckAt + headLength * 0.15, shellHeight * 0.05 - dip * 0.3, 0,
      neckAt + headLength * 0.45 - pullBack, -shellHeight * 0.05 - dip * 0.6, 0, headWidth * 1.2, skinSide, skinSide, 2,
      0.3, 0.004, 1
    );
    stroke(
      neckAt + headLength * 0.2 - pullBack * 0.5, -shellHeight * 0.02 - dip * 0.4, 0,
      neckAt + headLength * 0.6 - pullBack, -shellHeight * 0.08 - dip * 0.8, 0, neckAt + headLength - pullBack * 1.5,
      -shellHeight * 0.18 - dip, 0, headWidth * 1.45, skinTop, skinSide, 2, 0.25, 0.006, 1
    );
    /* head-on the head is round */
    stroke(
      neckAt + headLength * 0.55 - pullBack, -shellHeight * 0.06 - dip * 0.7, -headWidth * 0.45,
      neckAt + headLength * 0.58 - pullBack, -shellHeight * 0.05 - dip * 0.7, 0, neckAt + headLength * 0.55 - pullBack,
      -shellHeight * 0.06 - dip * 0.7, headWidth * 0.45, headWidth * 1.3, skinSide, skinTop, 3, 0.3, 0.007,
      massShown * smooth(0.55, 0.85, aheadAbs)
    );
    /* near by the head has an upper and an under side: the crown darker, with its plates, and the pale throat and
       chin under it */
    if (detailShown > 0) {
      const nearFade = detailShown * (1 - smooth(0.7, 0.95, aheadAbs)),
        crownColour = times(skinTop, 0.72),
        chinColour = mix3(bellyColour, skinSide, 0.3);
      strokeIndex = 40;
      stroke(
        neckAt + headLength * 0.3 - pullBack * 0.6, shellHeight * 0.0 - dip * 0.5 + headWidth * 0.3, 0,
        neckAt + headLength * 0.62 - pullBack, -shellHeight * 0.06 - dip * 0.8 + headWidth * 0.34, 0,
        neckAt + headLength * 0.92 - pullBack * 1.4, -shellHeight * 0.16 - dip + headWidth * 0.2, 0, headWidth * 0.6,
        crownColour, mix3(crownColour, skinTop, 0.4), 2, 0.3, 0.008, nearFade
      );
      strokeIndex = 41;
      stroke(
        neckAt + headLength * 0.05, -shellHeight * 0.02 - dip * 0.3 - headWidth * 0.3, 0,
        neckAt + headLength * 0.5 - pullBack, -shellHeight * 0.08 - dip * 0.75 - headWidth * 0.42, 0,
        neckAt + headLength * 0.95 - pullBack * 1.5, -shellHeight * 0.18 - dip - headWidth * 0.3, 0, headWidth * 0.55,
        chinColour, mix3(chinColour, bellyColour, 0.5), 2, 0.3, 0.008, nearFade
      );
    }
    strokeIndex = 13;
    /* near by: the beak and the eye, on the side turned to it */
    if (fineShown > 0) {
      const eyeColour = times(shade(def.col, lightSide), 0.15);
      stroke(
        neckAt + headLength * 0.88 - pullBack * 1.4, -shellHeight * 0.2 - dip, 0,
        neckAt + headLength * 0.95 - pullBack * 1.5, -shellHeight * 0.22 - dip, 0,
        neckAt + headLength * 1.02 - pullBack * 1.5, -shellHeight * 0.24 - dip, 0, headWidth * 0.5,
        shade(def.pale || def.belly || def.col, lightSide), skinSide, 1, 0.3, 0.009, fineShown
      );
      stroke(
        neckAt + headLength * 0.62 - pullBack, -shellHeight * 0.02 - dip * 0.75, eyeSide * headWidth * 0.5,
        neckAt + headLength * 0.64 - pullBack, -shellHeight * 0.02 - dip * 0.75, eyeSide * headWidth * 0.5,
        neckAt + headLength * 0.66 - pullBack, -shellHeight * 0.02 - dip * 0.75, eyeSide * headWidth * 0.5,
        headWidth * 0.32, eyeColour, eyeColour, 3, 0.3, 0.012, fineShown * (1 - smooth(0.7, 0.95, aheadAbs))
      );
    }
  }
  /* A YOUNG ONE: knobs in three rows, each leaning back, highest on the hump, and the hind edge of the shell in teeth */
  if (build.keel) {
    const knobColour = times(shellTop, 0.8),
      knobTip = shade(def.pale || def.shell, lightTop, 0.95),
      toothColour = mix3(shellMid, times(shellTop, 0.85), 0.5);
    for (let row = -1; row <= 1; row++)
      for (let k = 0; k < 5; k++) {
        const share = 0.33 - k * 0.17,
          forward = shellLength * share,
          across = row * shellHalfWidth * 0.5 * (1 - 1.6 * Math.max(0, -share)),
          /* the dome under the knob, and how high it stands on it */
          dome = shellHeight * (0.98 - 1.7 * share * share) * (row ? 0.8 : 1),
          tall = build.keel * shellHeight * (row ? 0.16 : 0.26) * (1 - 1.3 * Math.abs(share + 0.05));
        strokeIndex = 50 + (row + 1) * 5 + k;
        stroke(
          forward + shellLength * 0.085, dome - shellHeight * 0.05, across, forward - shellLength * 0.005, dome + tall * 0.5, across,
          forward - shellLength * 0.085, dome + tall, across, shellHalfWidth * (row ? 0.12 : 0.16), knobColour, mix3(knobColour, knobTip, 0.35),
          1, 0.25, row * eyeSide > 0 ? 0.014 : 0.011, massShown * alongFade * smooth(-0.3, 0.1, upToEye)
        );
      }
    for (let side = -1; side <= 1; side += 2)
      for (let k = 0; k < 4; k++) {
        const turn = 0.22 + k * 0.34,
          back = Math.cos(turn),
          out = Math.sin(turn),
          at = reach => [-shellLength * 0.5 * back * reach, side * shellHalfWidth * 0.9 * out * reach],
          root = at(0.86),
          tip = at(1.03);
        strokeIndex = 66 + (side + 1) * 2 + k;
        const tooth = stroke(
          root[0] + shellLength * 0.03, shellHeight * 0.08, root[1], (root[0] + tip[0]) / 2, shellHeight * 0.06, (root[1] + tip[1]) / 2,
          tip[0] - shellLength * 0.02, 0, tip[1], shellLength * 0.1, toothColour, times(toothColour, 1.12), 1, 0.2, 0.002, massShown
        );
        layOn(tooth, 0, 1, 0, 0.28);
      }
  }
  if (detailShown <= 0) return;
  /* NEAR BY. The plates of the shell: a row down the middle, a row on each side, light and dark streaks; its pale
     rim on the side turned to it */
  {
    const markColour = shade(def.mark || times(def.shell, 0.6), lightTop),
      paleColour = shade(def.pale || times(def.shell, 1.4), lightTop),
      visible = detailShown * smooth(-0.05, 0.35, upToEye);
    strokeIndex = 20;
    for (let k = 0; k < 5; k++) {
      const forward = shellLength * (0.3 - k * 0.15),
        colour = mix3(k % 2 ? paleColour : markColour, shellTop, 0.45);
      stroke(
        forward + shellLength * 0.07, shellHeight * 0.62, 0, forward, shellHeight * 0.66, 0,
        forward - shellLength * 0.07, shellHeight * 0.62, 0, shellHalfWidth * 0.38, colour, mix3(colour, shellTop, 0.4),
        0, 0.55, 0.012, visible * 0.85
      );
    }
    for (let sideSign = -1; sideSign <= 1; sideSign += 2)
      for (let k = 0; k < 4; k++) {
        const forward = shellLength * (0.25 - k * 0.16),
          outward = sideSign * shellHalfWidth * (0.62 - 0.06 * Math.abs(k - 1.5)),
          colour = mix3((k + (sideSign > 0 ? 1 : 0)) % 2 ? paleColour : markColour, shellTop, 0.4);
        strokeIndex = 26 + (sideSign > 0 ? 4 : 0) + k;
        stroke(
          forward + shellLength * 0.02, shellHeight * 0.55, outward * 0.3, forward, shellHeight * 0.5, outward * 0.65,
          forward - shellLength * 0.03, shellHeight * 0.35, outward * 1.02, shellHalfWidth * 0.36, colour,
          mix3(colour, shellTop, 0.5), 2, 0.55, 0.01, visible * 0.8
        );
      }
    const rim = detailShown * (1 - upAbs) * 0.9;
    strokeIndex = 36;
    stroke(
      -shellLength * 0.45, -bellySag * 0.15, eyeSide * shellHalfWidth * 0.75, 0, -bellySag * 0.05,
      eyeSide * shellHalfWidth * 1.0, shellLength * 0.45, -bellySag * 0.1, eyeSide * shellHalfWidth * 0.75,
      shellHeight * 0.22, shade(def.pale || shellTop, lightSide), shellSide, 2, 0.35, 0.009, rim * alongFade
    );
    strokeIndex = 37;
    stroke(
      -shellLength * 0.5, -bellySag * 0.3, 0, -shellLength * 0.55, -bellySag * 0.35, 0,
      -shellLength * 0.5 - 0.05 * size, -bellySag * 0.4, 0, 0.025 * size, skinSide, skinSide, 1, 0.35, 0.002,
      detailShown * alongFade
    );
  }
}

/* A RAY: each wing two bands, the leading one and the trailing one, from the root out to the tip, lying flat and bent
   by the wave of the beat; a body along the middle, flat from above and with its thickness from the side; the head
   (a manta's horns, an eagle ray's bill, a bat ray's brow) and the tail. The back is dark and the belly pale, and which
   shows goes by which side of each wing faces the eye. Near by: a manta's pale shoulders, an eagle ray's white
   spots, the leading edges, an eye, a manta's mouth and the spots on its belly */
function ray(animal, def, build, size, time) {
  const discLength = build.dl * size,
    halfSpan = size * 0.5,
    angle = TAU * (animal.cycle % 1),
    amount = animal.am,
    upToEye = setNormal(0, 1, 0),
    aheadToEye = setNormal(1, 0, 0),
    rightToEye = setNormal(0, 0, 1),
    aheadAbs = Math.abs(aheadToEye),
    rightAbs = Math.abs(rightToEye),
    thickness = build.th * size;
  const lightTop = lightAt(0, 1, 0),
    lightBelly = mix3(lightAt(0, -1, 0), lightAt(0, 0.2, rightToEye < 0 ? -1 : 1), 0.65),
    topColour = shade(def.col, lightTop),
    bellyColour = shade(def.belly || [0.85, 0.85, 0.82], lightBelly),
    sideColour = mix3(topColour, bellyColour, 0.5);
  const leadingEdge = s => lerp(discLength * build.le, build.tf * size, Math.pow(s, build.bulge)),
    trailingEdge = s => lerp(-discLength * 0.55, build.tf * size - 0.01 * size, Math.pow(s, build.hollow));
  /* how far a place on the wing is lifted: s out along it, c back over it */
  const liftAt = (s, chordAt) =>
    amount * build.amp * size * Math.pow(s, 1.5) * Math.sin(angle - build.lagS * s - build.lagC * chordAt) +
    (1 - amount) * 0.05 * size * s * s +
    0.02 * size * s;
  const eyeSide = rightToEye < 0 ? -1 : 1,
    alongFade = 1 - smooth(0.8, 0.97, aheadAbs);
  /* THE BODY: flat from above, its thickness from the side, across it head-on */
  const upShare = smooth(-0.12, 0.12, upToEye),
    bodyColour = mix3(bellyColour, topColour, upShare);
  strokeIndex = 0;
  let index = stroke(
    -discLength * 0.55, thickness * 0.2, 0, 0, thickness * 0.35, 0, discLength * 0.44, thickness * 0.1, 0,
    build.hw * size * 1.7, bodyColour, mix3(bodyColour, topColour, 0.3), 2, 0.3, 0.002, 1
  );
  layOn(index, 0, 1, 0);
  /* THE WINGS, the far one first */
  for (let k = 0; k < 2; k++) {
    const sideSign = k ? eyeSide : -eyeSide,
      tipLift = liftAt(1, 0.5) - liftAt(0, 0.5),
      beta = Math.atan2(tipLift, halfSpan),
      normalUp = Math.cos(beta),
      normalSide = -sideSign * Math.sin(beta),
      facing = setNormal(0, normalUp, normalSide);
    const lightWing = lit(
      FULL_LIGHT, facing >= 0 ? [normal[0], normal[1], normal[2]] : [-normal[0], -normal[1], -normal[2]], 1, originY
    ),
      wingColour =
        facing >= 0
          ? shade(def.col, lightWing)
          : shade(def.belly || [0.85, 0.85, 0.82], mix3(lightWing, lightBelly, 0.4)),
      wingFar = k
        ? wingColour
        : times(
          wingColour, 0.88
        ); /* the pale underside of a lifted wing takes the light from the side it is turned to */
    for (let band = 2; band >= 0; band--) {
      const chord = [0.17, 0.5, 0.83][band],
        pointAt = s => lerp(leadingEdge(s), trailingEdge(s), chord),
        w = (leadingEdge(0.2) - trailingEdge(0.2)) * 0.5,
        s0 = 0.03,
        s1 = 0.5,
        s2 = 1,
        bandBrighten = [1.08, 1, 0.93][band];
      strokeIndex = 2 + k * 4 + band;
      const index = stroke(
        pointAt(s0), liftAt(s0, chord) + thickness * 0.1, sideSign * s0 * halfSpan, pointAt(s1), liftAt(s1, chord),
        sideSign * s1 * halfSpan, pointAt(s2), liftAt(s2, chord), sideSign * s2 * halfSpan, w,
        times(wingFar, bandBrighten), times(wingFar, bandBrighten * 1.04), 1, 0.25,
        (k ? 0.003 : 0) + (2 - band) * 0.0004, 1
      );
      layOn(index, 0, normalUp, normalSide);
    }
    /* near by: the leading edge, a lighter line */
    if (detailShown > 0) {
      strokeIndex = 12 + k;
      const index = stroke(
        leadingEdge(0.08) - 0.01 * size, liftAt(0.08, 0), sideSign * 0.08 * halfSpan, leadingEdge(0.55) - 0.005 * size,
        liftAt(0.55, 0), sideSign * 0.55 * halfSpan, leadingEdge(0.97), liftAt(0.97, 0), sideSign * 0.97 * halfSpan,
        0.022 * size, times(wingFar, 1.25), wingFar, 1, 0.35, k ? 0.004 : 0.001, detailShown * 0.7
      );
      layOn(index, 0, normalUp, normalSide);
    }
  }
  /* the body's thickness from the side: the dark back over the pale belly; head-on, across */
  strokeIndex = 14;
  stroke(
    -discLength * 0.5, thickness * 0.22, 0, 0, thickness * 0.38, 0, discLength * 0.42, thickness * 0.18, 0,
    thickness * 0.75, topColour, topColour, 2, 0.3, 0.005,
    massShown * alongFade * (1 - smooth(0.5, 0.9, Math.abs(upToEye)))
  );
  strokeIndex = 15;
  stroke(
    -discLength * 0.45, -thickness * 0.12, 0, 0, -thickness * 0.2, 0, discLength * 0.4, -thickness * 0.1, 0,
    thickness * 0.6, bellyColour, bellyColour, 2, 0.3, 0.004,
    massShown * alongFade * (1 - smooth(0.5, 0.9, Math.abs(upToEye)))
  );
  strokeIndex = 16;
  stroke(
    discLength * 0.25, thickness * 0.05, -build.hw * size * 0.9, discLength * 0.28, thickness * 0.3, 0,
    discLength * 0.25, thickness * 0.05, build.hw * size * 0.9, thickness * 1.3, sideColour, topColour, 2, 0.3, 0.006,
    massShown * smooth(0.45, 0.8, aheadAbs) * (1 - smooth(0.5, 0.9, Math.abs(upToEye)))
  );
  /* THE HEAD */
  const headAt = discLength * build.le;
  if (build.hp > 0.03) {
    strokeIndex = 17;
    stroke(
      headAt - build.hp * size * 0.4, thickness * 0.2 + build.hup * size * 0.5, 0, headAt + build.hp * size * 0.3,
      thickness * 0.15 + build.hup * size, 0, headAt + build.hp * size, -thickness * 0.05, 0, build.hw * size,
      topColour, mix3(topColour, bellyColour, 0.25), 2, 0.3, 0.007, massShown
    );
    strokeIndex = 18;
    const index = stroke(
      headAt - build.hp * size * 0.3, thickness * 0.1, 0, headAt + build.hp * size * 0.3, thickness * 0.12, 0,
      headAt + build.hp * size * 0.95, -thickness * 0.02, 0, build.hw * size * 0.9, topColour, topColour, 2, 0.3, 0.006,
      massShown
    );
    layOn(index, 0, 1, 0);
  }
  if (build.ceph > 0)
    for (let k = 0; k < 2; k++) {
      const sideSign = k ? eyeSide : -eyeSide,
        curl = Math.sin(time * 0.3 + animal.ph + k) * 0.01 * size;
      strokeIndex = 19 + k;
      stroke(
        headAt - 0.01 * size, -thickness * 0.05, sideSign * build.hw * size * 0.44, headAt + build.ceph * size * 0.55,
        -thickness * 0.15 + curl, sideSign * build.hw * size * 0.5, headAt + build.ceph * size,
        -thickness * 0.32 + curl, sideSign * build.hw * size * 0.4, 0.04 * size, topColour,
        mix3(topColour, bellyColour, 0.2), 1, 0.3, 0.007, massShown
      );
    }
  /* THE TAIL, with a slow wave down it */
  {
    const tailLength = build.tl * size,
      t0 = -discLength * 0.5,
      wave1 = Math.sin(angle - 2) * 0.03 * size * amount + Math.sin(time * 0.6 + animal.ph) * 0.01 * tailLength,
      wave2 = Math.sin(angle - 3) * 0.05 * size * amount + Math.sin(time * 0.6 + animal.ph - 1) * 0.03 * tailLength;
    strokeIndex = 21;
    stroke(
      t0, 0, 0, t0 - tailLength * 0.5, wave1, Math.sin(time * 0.5 + animal.ph) * 0.02 * tailLength, t0 - tailLength,
      wave2, Math.sin(time * 0.5 + animal.ph - 1.2) * 0.05 * tailLength, build.tw * size, topColour,
      times(topColour, 0.8), 1, 0.4, 0.003, massShown
    );
  }
  if (detailShown <= 0) return;
  /* NEAR BY. A manta's pale shoulders and an eagle ray's white spots, on its back */
  const fromAbove = detailShown * smooth(0.05, 0.3, upToEye);
  if (def.patch && fromAbove > 0) {
    const paleColour = shade(def.patch, lightTop);
    for (let k = 0; k < 2; k++) {
      const sideSign = k ? 1 : -1;
      strokeIndex = 24 + k;
      const index = stroke(
        discLength * 0.3, thickness * 0.45, sideSign * 0.06 * size, discLength * 0.2, thickness * 0.42,
        sideSign * 0.11 * size, discLength * 0.08, thickness * 0.38, sideSign * 0.15 * size, 0.05 * size, paleColour,
        mix3(paleColour, topColour, 0.3), 2, 0.4, 0.012, fromAbove
      );
      layOn(index, 0, 1, 0);
    }
  }
  if (def.spots && fromAbove > 0) {
    const paleColour = shade(def.spots, lightTop);
    for (let k = 0; k < 14; k++) {
      const s = ((k * 0.618) % 1) * 0.85 + 0.08,
        chord = ((k * 0.382 + 0.17) % 1) * 0.7 + 0.15,
        sideSign = k % 2 ? 1 : -1,
        f = lerp(leadingEdge(s), trailingEdge(s), chord),
        u = liftAt(s, chord);
      strokeIndex = 26 + k;
      const index = stroke(
        f + 0.008 * size, u + thickness * 0.1, sideSign * s * halfSpan, f, u + thickness * 0.1,
        sideSign * s * halfSpan + 0.004 * size, f - 0.008 * size, u + thickness * 0.1, sideSign * s * halfSpan,
        0.02 * size, paleColour, paleColour, 3, 0.3, 0.014, fromAbove
      );
      layOn(index, 0, 1, 0);
    }
  }
  if (fineShown <= 0) return;
  /* an eye on each side of the head; a manta's mouth, wide across its front, seen head-on; the dark spots on its
     pale belly, seen from below */
  const eyeColour = times(topColour, 0.3);
  strokeIndex = 42;
  stroke(
    headAt - 0.02 * size, thickness * 0.2, eyeSide * build.hw * size * 0.5, headAt - 0.015 * size, thickness * 0.21,
    eyeSide * build.hw * size * 0.5, headAt - 0.01 * size, thickness * 0.2, eyeSide * build.hw * size * 0.5,
    0.022 * size, eyeColour, eyeColour, 3, 0.3, 0.016, fineShown
  );
  if (build.ceph > 0) {
    strokeIndex = 43;
    stroke(
      headAt + 0.005 * size, -thickness * 0.15, -build.hw * size * 0.32, headAt + 0.01 * size, -thickness * 0.2, 0,
      headAt + 0.005 * size, -thickness * 0.15, build.hw * size * 0.32, 0.03 * size, times(topColour, 0.4),
      times(topColour, 0.4), 1, 0.3, 0.016, fineShown * smooth(0.5, 0.8, aheadToEye)
    );
  }
  if (def.spot) {
    const spotColour = shade(def.spot, lightBelly),
      below = fineShown * smooth(0.05, 0.3, -upToEye);
    for (let k = 0; k < 7; k++) {
      const f = discLength * (0.2 - k * 0.08),
        s = (((k * 0.53) % 1) - 0.5) * 0.18 * size;
      strokeIndex = 44 + k;
      const index = stroke(
        f + 0.006 * size, -thickness * 0.3, s, f, -thickness * 0.3, s + 0.003 * size, f - 0.006 * size,
        -thickness * 0.3, s, 0.018 * size, spotColour, spotColour, 3, 0.3, 0.016, below
      );
      layOn(index, 0, 1, 0);
    }
  }
}

/* A JELLYFISH, in a layer of its own that the water shows through. The bell: a dome from the side (a stroke
   from rim to rim, arched over the crown), a disc from above or below (a round stroke
   that lies in the plane of the rim), the one giving way to the other as the eye goes round it. Its rim; under it the
   arms and threads, each one or two strokes along its chain. Near by: the rings of a moon jelly, the dark rays of a sea
   nettle, the pale warts of a mauve stinger */
export function jelly(layer, op, birthTime, animal, def, time) {
  const build = frame(def),
    size = def.size * animal.s;
  strokes = layer;
  opacity = op;
  birth = birthTime;
  strokeSeed = animal.seed;
  strokeIndex = 0;
  const dist = lookAt(animal.x, animal.y, animal.z, size);
  setShown(size * (1 + Math.min(build.tl, 1.5) * 0.4), dist);
  const width = size * (1 - build.sq * animal.c),
    bellHeight = size * build.bh * (1 + 0.3 * animal.c),
    axisToEye = bellAxis[0] * toEye[0] + bellAxis[1] * toEye[1] + bellAxis[2] * toEye[2],
    axisAbs = Math.abs(axisToEye);
  const lightTop = lit(FULL_LIGHT, bellAxis, 1, animal.y),
    lightSide = lit(
      FULL_LIGHT,
      [
        toEye[0] - bellAxis[0] * axisToEye, toEye[1] - bellAxis[1] * axisToEye + 0.3, toEye[2] - bellAxis[2] * axisToEye
      ],
      1,
      animal.y
    ),
    bottomColour = shade(def.col, lightSide),
    topColour = shade(def.col, lightTop, 1.1),
    rimColour = mix3(topColour, GLINT, 0.2);
  const bellPoint = (r, angle, height) => {
    const cosAngle = Math.cos(angle),
      sinAngle = Math.sin(angle);
    return [
      animal.x + (acrossP[0] * cosAngle + acrossQ[0] * sinAngle) * r + bellAxis[0] * height,
      animal.y + (acrossP[1] * cosAngle + acrossQ[1] * sinAngle) * r + bellAxis[1] * height,
      animal.z + (acrossP[2] * cosAngle + acrossQ[2] * sinAngle) * r + bellAxis[2] * height
    ];
  };
  const paint = (p0, p1, p2, w, c1, c2, shape, dry, strength) => {
    const index = strokeIndex++;
    if (strength <= 0.004) return -1;
    return put(
      strokes, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], w, c1, c2, shape, birth, dry,
      opacity * strength, (strokeSeed + index * 0.0731) % 1
    );
  };
  /* the dome from the side: a stroke from rim to rim across the eye's line that arches over the crown, half as
     high as it is thick, so that its lower edge is the flat of the rim; and the disc from above */
  const acrossEye = Math.atan2(
    -(acrossP[0] * toEye[0] + acrossP[1] * toEye[1] + acrossP[2] * toEye[2]),
    acrossQ[0] * toEye[0] + acrossQ[1] * toEye[1] + acrossQ[2] * toEye[2]
  ),
    sideShown = 1 - smooth(0.75, 0.97, axisAbs);
  const dome = (r, foot, height, c1, c2, strength) =>
    paint(
      bellPoint(r, acrossEye, foot), bellPoint(0, 0, foot + height * 0.5), bellPoint(r, acrossEye + PI, foot),
      height, c1,
      c2, 2, 0.15, strength * sideShown
    );
  dome(width * 0.52, 0, bellHeight * 1.1, bottomColour, topColour, 0.6);
  {
    const index = paint(
      bellPoint(width * 0.5, 0, bellHeight * 0.3), bellPoint(0, 0, bellHeight * 0.32),
      bellPoint(width * 0.5, PI, bellHeight * 0.3), width, topColour, bottomColour, 3, 0.2,
      (build.yolk ? 0.75 : 0.45) * (0.25 + 0.75 * smooth(0.2, 0.8, axisAbs))
    );
    if (index >= 0) lie(strokes, index, bellAxis);
  }
  if (build.yolk) {
    const yolkColour = shade(def.wart || def.col, lightTop);
    dome(width * 0.24, bellHeight * 0.75, bellHeight * 0.9, yolkColour, times(yolkColour, 0.92), 0.85);
    const index = paint(
      bellPoint(width * 0.22, 0, bellHeight * 1.1), bellPoint(0, 0, bellHeight * 1.12),
      bellPoint(width * 0.22, PI, bellHeight * 1.1), width * 0.44, yolkColour, times(yolkColour, 0.92), 3, 0.2,
      0.85 * smooth(0.2, 0.7, axisAbs)
    );
    if (index >= 0) lie(strokes, index, bellAxis);
  }
  /* far off: the threads and arms as one trail under it */
  const trailLength = Math.max(build.al, build.tl) * size,
    farShare = 1 - massShown;
  if (farShare > 0) {
    const chain = animal.arm;
    const p2 = chain
      ? [chain[(NODES - 1) * 3], chain[(NODES - 1) * 3 + 1], chain[(NODES - 1) * 3 + 2]]
      : [
        animal.x - bellAxis[0] * trailLength, animal.y - bellAxis[1] * trailLength, animal.z - bellAxis[2] * trailLength
      ];
    paint(
      [
        animal.x - bellAxis[0] * bellHeight * 0.05, animal.y - bellAxis[1] * bellHeight * 0.05,
        animal.z - bellAxis[2] * bellHeight * 0.05
      ],
      [(animal.x + p2[0]) * 0.5, (animal.y + p2[1]) * 0.5, (animal.z + p2[2]) * 0.5],
      p2,
      width * 0.35,
      shade(def.arm || def.col, lightSide),
      bottomColour,
      1,
      0.5,
      0.35 * farShare
    );
  }
  if (massShown <= 0 || !animal.arm) return;
  /* the rim: four arcs that lie in its plane */
  {
    const rimBright = times(rimColour, 1.1);
    for (let k = 0; k < 4; k++) {
      const start = (k * PI) / 2 + animal.ph;
      const index = paint(
        bellPoint(width * 0.5, start, 0), bellPoint(width * 0.5, start + PI / 4, 0),
        bellPoint(width * 0.5, start + PI / 2, 0), size * 0.035, rimBright, rimColour, 2, 0.3, 0.4 * massShown
      );
      if (index >= 0) lie(strokes, index, bellAxis);
    }
  }
  /* a moon jelly's short fringe, hanging round the rim */
  if (build.fringe) {
    const fringeColour = times(bottomColour, 1.05);
    for (let k = 0; k < 4; k++) {
      const start = (k * PI) / 2 + animal.ph + PI / 4,
        drop = -size * 0.06;
      const index = paint(
        bellPoint(width * 0.5, start, drop), bellPoint(width * 0.52, start + PI / 4, drop * 1.2),
        bellPoint(width * 0.5, start + PI / 2, drop), size * 0.07, fringeColour, fringeColour, 4, 0.3, 0.3 * massShown
      );
      if (index >= 0) lie(strokes, index, bellAxis);
    }
  }
  /* the arms and the threads, along their chains */
  {
    const chain = animal.arm,
      count = build.arms + build.tent,
      armColour = shade(def.arm || def.col, lightSide),
      threadColour = shade(def.tent || def.col, lightSide);
    for (let j = 0; j < count; j++) {
      const oral = j < build.arms,
        base = j * NODES * 3,
        link = i => [chain[base + i * 3], chain[base + i * 3 + 1], chain[base + i * 3 + 2]];
      if (oral) {
        const w = build.aw * size * (build.frill ? 1 : 0.62),
          colour = build.frill ? armColour : mix3(mix3(armColour, bottomColour, 0.5), rimColour, 0.35),
          strength = build.frill ? 0.5 : 0.46;
        paint(link(0), link(1), link(2), w, colour, times(colour, 1.1), 2, 0.4, strength * massShown);
        paint(link(1), link(2), link(3), w * 0.8, colour, times(colour, 0.95), 2, 0.45, strength * 0.9 * massShown);
        if (build.buttons && detailShown > 0) {
          const knob = shade(def.arm || def.col, lightSide, 0.9);
          for (let i = 2; i < NODES; i++) {
            const at = link(i),
              half = size * 0.028;
            paint(
              [at[0], at[1] - half, at[2]], at, [at[0], at[1] + half, at[2]], half * 2.2, knob, times(knob,
              1.12), 3, 0.2,
              0.85 * detailShown
            );
          }
        }
        /* the frills: a second, wavier band along it */
        if (build.frill && detailShown > 0) {
          const tip = link(2),
            wobble = Math.sin(time * 0.7 + j * 2) * w * 0.6;
          paint(
            link(1), [tip[0] + acrossP[0] * wobble, tip[1], tip[2] + acrossQ[2] * wobble], link(3), w * 0.6,
            times(colour, 1.15), colour, 2, 0.5, 0.4 * detailShown
          );
        }
      } else {
        /* a thread: far off one line; near by two, the lower one fainter, with a slow wave across it that goes down the
           thread, so that it hangs and is no straight rod */
        const p1 = link(1),
          p2 = link(2),
          p3 = link(3),
          angle = j * 2.4 + animal.ph,
          waveSize = Math.hypot(p3[0] - p1[0], p3[1] - p1[1], p3[2] - p1[2]) * 0.16 * detailShown,
          wave1 = Math.sin(time * 0.45 + j * 1.7) * waveSize,
          wave2 = Math.sin(time * 0.45 + j * 1.7 - 1.9) * waveSize,
          qx = acrossP[0] * Math.cos(angle) + acrossQ[0] * Math.sin(angle),
          qy = acrossP[1] * Math.cos(angle) + acrossQ[1] * Math.sin(angle),
          qz = acrossP[2] * Math.cos(angle) + acrossQ[2] * Math.sin(angle);
        paint(
          link(0), [p1[0] + qx * wave1, p1[1] + qy * wave1, p1[2] + qz * wave1],
          [lerp(p3[0], p2[0], detailShown), lerp(p3[1], p2[1], detailShown), lerp(p3[2], p2[2], detailShown)],
          size * 0.02, threadColour, times(threadColour, 0.8), 1, 0.5, 0.55 * massShown
        );
        paint(
          p2,
          [(p2[0] + p3[0]) * 0.5 + qx * wave2, (p2[1] + p3[1]) * 0.5 + qy * wave2, (p2[2] + p3[2]) * 0.5 + qz * wave2],
          p3, size * 0.016, times(threadColour, 0.8), times(threadColour, 0.7), 1, 0.5, 0.4 * detailShown
        );
      }
    }
  }
  if (detailShown <= 0) return;
  /* NEAR BY */
  if (build.rings) {
    const ringColour = shade(def.ring || [0.7, 0.5, 0.75], lightTop);
    for (let k = 0; k < 4; k++) {
      const start = (k * PI) / 2 + animal.ph + 0.3;
      const index = paint(
        bellPoint(width * 0.2, start - 1.1, bellHeight * 0.35), bellPoint(width * 0.28, start, bellHeight * 0.36),
        bellPoint(width * 0.2, start + 1.1, bellHeight * 0.35), size * 0.05, ringColour, times(ringColour, 1.1), 2, 0.3,
        0.6 * detailShown
      );
      if (index >= 0) lie(strokes, index, bellAxis);
    }
  }
  if (build.stripes) {
    const stripeColour = shade(def.stripe || times(def.col, 0.4), lightSide);
    for (let k = 0; k < build.stripes; k++) {
      const start = (k / build.stripes) * TAU + animal.ph,
        cosAngle = Math.cos(start),
        sinAngle = Math.sin(start),
        facing =
          (acrossP[0] * cosAngle + acrossQ[0] * sinAngle) * toEye[0] +
          (acrossP[1] * cosAngle + acrossQ[1] * sinAngle) * toEye[1] +
          (acrossP[2] * cosAngle + acrossQ[2] * sinAngle) * toEye[2];
      paint(
        bellPoint(width * 0.07, start, bellHeight * 0.98), bellPoint(width * 0.36, start, bellHeight * 0.7),
        bellPoint(width * 0.5, start, bellHeight * 0.04), size * 0.03, stripeColour, stripeColour, 1, 0.4,
        0.5 * detailShown * (0.3 + 0.7 * smooth(-0.3, 0.5, facing))
      );
    }
  }
  if (build.warts && fineShown > 0) {
    const wartColour = shade(def.wart || times(def.col, 1.3), lightSide);
    for (let k = 0; k < 12; k++) {
      const start = k * 2.4 + animal.ph,
        h = 0.3 + 0.6 * ((k * 0.618) % 1),
        r = width * 0.5 * Math.sqrt(1 - h * h * 0.8);
      paint(
        bellPoint(r, start, bellHeight * h), bellPoint(r, start + 0.04, bellHeight * h),
        bellPoint(r, start + 0.08, bellHeight * h), size * 0.04, wartColour, wartColour, 3, 0.3, 0.6 * fineShown
      );
    }
  }
}
