// A FLOCK THAT RISES: some hundreds of birds that rest on a marsh or a shore (resting.js) go up at once, wheel
// over it as one sheet, light as it turns one way and dark as it turns the other, and come down again, each on the spot
// it left. Who, where and when is the world's (crowds.js). The birds on the ground are the birds in the air: each has
// one place at each time, that follows from the time alone, so none can be lost or added, and none can jump. How it is
// made: the flock has one way to fly, a closed one, from the middle of its place and back to it (wayOf). It goes up
// into the wind and comes down into it. Every bird flies that very way from its own spot, a little later the further it
// stood from where the alarm began. So the rising runs through the crowd as a wave, and so does every turn: birds in a
// flock that wheels do not swing round its middle, each turns on the same curve in its own place. While they are up
// they stand further apart than on the ground, in a sheet that leans, and the lean goes round slowly. For any crowd of
// one kind in a flock's form (step 72, the flamingos, can use it): it wants a group with crowd in it.
import {SEA, TAU, browseAt, clamp, eyeAt, lerp, mix3, mkRng, smooth, times} from '../world/world.js';
import {flightPace} from '../world/nature.js';
import {TURN, UNSEEN} from '../world/crowds.js';
import {layer, put, lie, strokeMesh, strokeMat, uniforms} from '../paint/brush.js';
import {W, COMMON, SUNH, cam, day, hang, heightAt, lit, shadeAt, startTime} from '../paint/paint.js';
import {flier, flyFrame} from './fliers.js';
import {driftOf, poseOf, restOf, restful, turnTo} from './resting.js';
import {inTime} from './timely.js';

/* seconds: OFF, how long a bird takes to come to its pace, DOWN, how long it slows down before it stands; CLIMB, SINK:
   how long the flock takes to get up to its height and to come down from it. HIGH: metres over the ground of its place,
   lower than the eye, which sees them against the land and the water; OVER_TREES: over the ground where trees stand
   under its way. WAVE: how fast the alarm runs through the crowd, metres a second (TURN, how tight it
   wheels, is in crowds.js: 2.7 s, and a goose banks some 33 degrees, more down the wind). WIDER: how much further
   apart they are in the air. LEAN: how steep the sheet leans. LOW_WIND: how much of the world's wind blows so near the
   ground; and it never takes more than half a bird's pace */
const OFF = 4.5,
  DOWN = 6,
  CLIMB = 11,
  SINK = 15,
  HIGH = 21,
  OVER_TREES = 27,
  WAVE = 21,
  WIDER = 1.5,
  LEAN = 0.34,
  LOW_WIND = 0.65;
/* how far off they are not painted at all, and from where on they are thinner; how near one is painted whole (flier) */
const GONE = 900,
  DIM = 600,
  /* and how much more paint a bird has far off (from 60 m, all of it at 180) than lines of less than a pixel would
     leave */
  BOLD = 2.6,
  WHOLE = [44, 66];
/* the way they fly, in turns of TURN: against the wind and to one side. Up into the wind, round to the one side,
   across, round the other way, down the wind, round and in against the wind */
const EIGHT = [
  [-0.55, 0], [0, 0], [0.55, 0], [1.2, 0.08], [2, 0.5], [2.35, 1.3], [1.85, 2.1], [0.85, 2.25], [0.1, 1.65],
  [0.2, 0.75], [0.85, -0.05], [1.45, -0.8], [1.45, -1.7], [0.7, -2.25], [-0.3, -2.2], [-1.3, -2.1], [-2.2, -1.6],
  [-2.5, -0.8], [-2.05, -0.12], [-1.2, 0], [-0.55, 0], [0, 0], [0.55, 0]
];
/* or twice round to the same side, for when the eye is on the other */
const TWICE = [
  [-0.55, 0], [0, 0], [0.55, 0], [1.2, 0.08], [2, 0.5], [2.35, 1.3], [1.85, 2.1], [0.85, 2.3], [-0.2, 2.25],
  [-1.15, 1.95], [-1.5, 1.2], [-1, 0.5], [-0.1, 0.3], [0.85, 0.55], [1.45, 1.3], [1.2, 2.15], [0.35, 2.55],
  [-0.65, 2.55], [-1.65, 2.25], [-2.35, 1.5], [-2.35, 0.6], [-1.8, 0.08], [-1.2, 0], [-0.55, 0], [0, 0], [0.55, 0]
];
const TICK = 0.1; /* seconds from one line of the table of a way to the next */

/* the way of a crowd, as a table: at each tick where the flock is from where it stood (x, z), how fast that changes
   (vx, vz), which way it heads through the air (h, never leaping by a whole turn), how it banks (roll), how fast it
   flies through the air (v) */
function wayOf(group, def, shape, dir) {
  const {crowd} = group.g,
    R = mkRng(Math.floor(crowd.own * 1e6) + 3),
    pace = flightPace(def),
    radius = pace * TURN,
    wind = Math.min(crowd.wind.v * LOW_WIND, pace * 0.5),
    ux = -crowd.wind.x,
    uz = -crowd.wind.z;
  const knots = shape.map(([up, side], i) => {
    const loose = i > 3 && i < shape.length - 5 ? 0.16 : 0,
      along = (up + (R() - 0.5) * loose) * radius,
      across = (side + (R() - 0.5) * loose) * radius * dir;
    return [ux * along - uz * across, uz * along + ux * across];
  });
  /* a smooth curve near the knots (a cubic spline: its bend never leaps), in short pieces */
  const PIECES = 60,
    points = [];
  for (let k = 0; k + 3 < knots.length; k++)
    for (let j = 0; j < PIECES + (k + 4 === knots.length ? 1 : 0); j++) {
      const t = j / PIECES,
        a = (1 - t) ** 3 / 6,
        b = (3 * t ** 3 - 6 * t * t + 4) / 6,
        c = (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6,
        d = t ** 3 / 6;
      points.push([0, 1].map(i => a * knots[k][i] + b * knots[k + 1][i] + c * knots[k + 2][i] + d * knots[k + 3][i]));
    }
  const [startX, startZ] = points[0],
    far = [0];
  for (let i = 1; i < points.length; i++)
    far.push(far[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const whole = far[far.length - 1];
  const at = (distance, out) => {
    let low = 0,
      high = far.length - 2;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (far[middle] <= distance) low = middle;
      else high = middle - 1;
    }
    const p = points[low],
      q = points[low + 1],
      length = far[low + 1] - far[low] || 1,
      share = clamp((distance - far[low]) / length, 0, 1);
    out[0] = lerp(p[0], q[0], share) - startX;
    out[1] = lerp(p[1], q[1], share) - startZ;
    out[2] = (q[0] - p[0]) / length;
    out[3] = (q[1] - p[1]) / length;
    return out;
  };
  /* how fast the flock goes over the ground there, when it flies at its pace: the wind helps or hinders it */
  const spot = [0, 0, 0, 0],
    ground = distance => {
      at(distance, spot);
      const helps = -(spot[2] * ux + spot[3] * uz) * wind,
        across = (spot[2] * uz - spot[3] * ux) * wind;
      return helps + Math.sqrt(pace * pace - across * across);
    };
  /* from both ends to the middle, each from standing still: when it is how far */
  const half = whole / 2,
    march = (ease, from, sign) => {
      const list = [0];
      let distance = 0,
        time = 0;
      while (distance < half) {
        const step = TICK / 10;
        for (let i = 0; i < 10; i++) {
          time += step;
          distance += ground(from + sign * distance) * smooth(0, ease, time) * step;
        }
        list.push(distance);
      }
      return list;
    };
  const going = march(OFF, 0, 1),
    coming = march(DOWN, whole, -1).map(distance => whole - distance);
  /* where the two meet: the second is moved on by the part of a tick that is between them */
  const lastGo = going.length - 2,
    paceThere = (going[lastGo + 1] - going[lastGo]) / TICK,
    lastCome = coming.length - 2,
    between = (coming[lastCome] - going[lastGo]) / paceThere,
    seconds = lastGo * TICK + between + lastCome * TICK,
    distanceAt = time => {
      const fromEnd = seconds - time,
        list = time < lastGo * TICK || fromEnd > lastCome * TICK ? going : coming,
        ticks = clamp((list === going ? time : fromEnd) / TICK, 0, list.length - 1),
        low = Math.min(Math.floor(ticks), list.length - 2);
      return list[low] + (list[low + 1] - list[low]) * (ticks - low);
    };
  const count = Math.ceil(seconds / TICK) + 1,
    way = {seconds, count, x: [], z: [], vx: [], vz: [], h: [], roll: [], v: []},
    smoothed = values => values.map((_, i) => {
      let sum = 0,
        n = 0;
      for (let k = -4; k <= 4; k++)
        if (i + k >= 0 && i + k < values.length) {
          sum += values[i + k];
          n++;
        }
      return sum / n;
    });
  for (let i = 0; i < count; i++) {
    at(distanceAt(Math.min(i * TICK, seconds)), spot);
    way.x.push(spot[0]);
    way.z.push(spot[1]);
  }
  for (const [place, speed] of [['x', 'vx'], ['z', 'vz']])
    way[speed] = way[place].map((_, i) =>
      i === 0 || i === count - 1 ? 0 : (way[place][i + 1] - way[place][i - 1]) / (2 * TICK)
    );
  let heading = Math.atan2(uz, ux);
  for (let i = 0; i < count; i++) {
    /* the air it flies through goes with the wind: standing, it has the wind in its face */
    const airX = way.vx[i] + ux * wind,
      airZ = way.vz[i] + uz * wind,
      next = wind + Math.hypot(way.vx[i], way.vz[i]) < 0.5 ? heading : Math.atan2(airZ, airX);
    heading += Math.atan2(Math.sin(next - heading), Math.cos(next - heading));
    way.h.push(heading);
    way.v.push(Math.hypot(airX, airZ));
  }
  way.h = smoothed(way.h);
  way.roll = smoothed(
    way.h.map((_, i) => {
      const turn = i === 0 || i === count - 1 ? 0 : (way.h[i + 1] - way.h[i - 1]) / (2 * TICK);
      return clamp(Math.atan((turn * way.v[i]) / 9.8), -0.95, 0.95);
    })
  );
  way.up = wind;
  return way;
}

/* the ways a crowd may go from a place (cx, cz; base: how high the ground is there), and which of them it goes at each
   of its risings (chosen) */
export function waysOf(group, def, cx, cz, base) {
  const {crowd} = group.g,
    ways = [EIGHT, TWICE].flatMap(shape => [1, -1].map(dir => wayOf(group, def, shape, dir)));
  /* no tree or hill in the way: it flies as high as the ground and the woods under its way ask */
  for (const way of ways) {
    way.high = HIGH;
    for (let i = 0; i < way.count; i += 10) {
      const x = cx + way.x[i],
        z = cz + way.z[i];
      way.high = Math.max(way.high, heightAt(x, z) - base + (browseAt(W, x, z, 12) ? OVER_TREES : HIGH * 0.8));
    }
  }
  /* which of its ways it goes, each time: the one where the eye, left alone on its own way (LOOP: seconds a round), has
     it longest in the picture, but not in its face (FACE: metres from the nearest of them) */
  const LOOP = 780,
    FACE = 26,
    reach = (group.g.rad || 0) * WIDER,
    chosen = crowd.rises.map(at => {
      const worth = ways.map(way => {
        let sum = 0;
        for (let i = 0; i < way.count; i += 10) {
          const [x, z, , lookX, lookZ] = eyeAt(W, W.eye.dir * TAU * (W.eye.start + (at + i * TICK + 1.5) / LOOP)),
            far = Math.hypot(lookX - x, lookZ - z) || 1,
            toX = cx + way.x[i] - x,
            toZ = cz + way.z[i] - z,
            ahead = (toX * (lookX - x) + toZ * (lookZ - z)) / far,
            across = Math.abs(toX * (lookZ - z) - toZ * (lookX - x)) / far;
          sum += smooth(0.95, 0.65, across / Math.max(ahead, 1)) * smooth(400, 200, ahead);
          if (Math.hypot(toX, toZ) < FACE + reach) sum -= 100;
        }
        return sum;
      });
      return worth.indexOf(Math.max(...worth));
    });
  return {ways, chosen};
}

/* what is reckoned once for a crowd: its way, and for each bird its spot from the middle, how long after the first it
   goes */
const known = new WeakMap();
/* how much a bird of this size swims where the ground is so high: 0 it stands, 1 it swims */
const swimsAt = (ground, size) => smooth(SEA - size * 0.07, SEA - size * 0.15, ground);
function planOf(group, def) {
  if (known.has(group.g)) return known.get(group.g);
  const {crowd, cx, cz, rad} = group.g,
    base = Math.max(heightAt(cx, cz), SEA),
    {ways, chosen} = waysOf(group, def, cx, cz, base),
    size = def.span,
    stance = stanceOf(def),
    fromX = cx + Math.cos(crowd.alarm) * rad,
    fromZ = cz + Math.sin(crowd.alarm) * rad,
    birds = crowd.spots.map(([x, z], i) => {
      const bird = group.list[i],
        ground = heightAt(x, z);
      return {
        x, z, dx: x - cx, dz: z - cz, ground: Math.max(ground, SEA - size * 0.02), afloat: swimsAt(ground, size),
        late: Math.hypot(x - fromX, z - fromZ) / WAVE + bird.r * 0.7, faces: (bird.r2 - 0.5) * 0.7, shade: shadeAt(x, z),
        young: bird.r > 1 - stance.young
      };
    });
  const streams = restOf(birds, crowd.own, crowd.wind, stance.roams);
  const plan = {ways, chosen, birds, base, streams, turn: crowd.own * TAU};
  known.set(group.g, plan);
  return plan;
}

/* how long ago the crowd was last alarmed, in seconds, or a large number before the first time; which of its risings
   that was is in lastRise. In a day that passes one that would go up by night, in mist or in a storm, or not be down
   before that (ALOFT: seconds), stays where it is */
export let lastRise = 0;
const ALOFT = 75;
export const goesUp = time => inTime(time, time + ALOFT, UNSEEN);
export function sinceAlarm(crowd, time) {
  let since = 1e9;
  lastRise = 0; /* also in a world whose flock has not risen yet, after one with more risings */
  crowd.rises.forEach((at, i) => {
    const ago = time < at ? 1e9 : (time - at) % crowd.period;
    if (ago < since && goesUp(time - ago)) {
      since = ago;
      lastRise = i;
    }
  });
  return since;
}

/* and how long it is until the next */
function tillAlarm(crowd, time) {
  let till = 1e9;
  for (const at of crowd.rises) {
    const wait = time < at ? at - time : crowd.period - ((time - at) % crowd.period);
    if (wait < till && goesUp(time + wait)) till = wait;
  }
  return till;
}

/* every bird of the crowd at a time (seconds since the world opened), into group.list: where it is (x, y, z), which way
   it heads (h), how it banks (ro) and pitches, how fast it flies (v), its beat (cycle, am), and how much it flies
   (aloft: 0 it stands, 1 its wings are out). Gives how many are up */
export function crowdAt(group, def, time) {
  const {ways, chosen, birds, base, streams, turn} = planOf(group, def),
    {crowd} = group.g,
    since = sinceAlarm(crowd, time),
    till = tillAlarm(crowd, time),
    way = ways[chosen[lastRise]],
    high = way.high,
    build = flyFrame(def),
    size = def.span,
    upwind = Math.atan2(-crowd.wind.z, -crowd.wind.x);
  let up = 0;
  for (let i = 0; i < birds.length; i++) {
    const own = birds[i],
      bird = group.list[i],
      t = since - own.late,
      left = way.seconds - t;
    /* where it rests now: the way it flies begins and ends there */
    const drift = driftOf(streams, own, time),
      homeX = own.x + drift.dx,
      homeZ = own.z + drift.dz,
      height = heightAt(homeX, homeZ);
    own.ground = Math.max(height, SEA - size * 0.02);
    own.afloat = swimsAt(height, size);
    own.pace = Math.hypot(drift.vx, drift.vz);
    own.goes = Math.atan2(drift.vz, drift.vx);
    if (t <= 0 || left <= 0) {
      /* the alarm has gone and has not come to it yet, or it is down since -left seconds */
      const rest = t <= 0 ? restful(own, -t, 1e9) : restful(own, till + own.late, -left);
      bird.x = homeX;
      bird.y = own.ground;
      bird.z = homeZ;
      bird.h = turnTo(own, time, drift, rest, upwind + own.faces);
      poseOf(own, time, drift, rest);
      bird.ro = bird.pitch = bird.v = bird.aloft = 0;
      bird.am = 1;
      bird.cycle = time * build.hz + bird.ph;
      continue;
    }
    up++;
    poseOf(own, time, drift, 0);
    const tick = Math.min(Math.floor(t / TICK), way.count - 2),
      share = t / TICK - tick,
      share2 = share * share,
      share3 = share2 * share,
      /* between two ticks on a curve that keeps the speed at both */
      a = 2 * share3 - 3 * share2 + 1,
      b = (share3 - 2 * share2 + share) * TICK,
      c = -2 * share3 + 3 * share2,
      d = (share3 - share2) * TICK;
    const flownX = a * way.x[tick] + b * way.vx[tick] + c * way.x[tick + 1] + d * way.vx[tick + 1],
      flownZ = a * way.z[tick] + b * way.vz[tick] + c * way.z[tick + 1] + d * way.vz[tick + 1];
    /* the sheet: how far it has opened, how it leans there and which way */
    const opened = smooth(0.5, CLIMB + 1, t) * smooth(0.5, SINK, left),
      climbed = smooth(0, CLIMB, t) * smooth(0, SINK, left),
      breath = (WIDER - 1 + 0.16 * Math.sin(t * 0.21 + turn)) * opened,
      leanAt = turn + t * 0.085,
      lean = LEAN * (own.dx * Math.cos(leanAt) + own.dz * Math.sin(leanAt)) * WIDER;
    const swayX = 0.7 * size * Math.sin(t * 0.7 + bird.ph) * opened,
      swayZ = 0.7 * size * Math.sin(t * 0.6 + bird.ph * 2.3) * opened,
      swayY = (0.6 * Math.sin(t * 0.8 + bird.ph * 1.7) + 5 * (bird.r2 - 0.5)) * size * opened;
    bird.x = homeX + flownX + own.dx * breath + swayX;
    bird.z = homeZ + flownZ + own.dz * breath + swayZ;
    bird.y =
      lerp(own.ground, base, opened) + (high + 2.5 * Math.sin(t * 0.13 + turn) * opened) * climbed +
      lean * opened + swayY;
    /* its wings are out before it leaves the ground, and folded when it stands */
    bird.aloft = smooth(0, 0.7, t) * smooth(0, 0.9, left);
    const stands = 1 - smooth(0, 2, t) * smooth(0, 2.5, left);
    /* it leaves the way it lay, if it had not come round to the wind yet */
    const leaves = left > way.seconds / 2,
      saw = time - own.turned >= 0 && time - own.turned < way.seconds,
      faces = leaves && saw ? Math.atan2(Math.sin(own.h - upwind), Math.cos(own.h - upwind)) : own.faces;
    bird.h = lerp(way.h[tick], way.h[tick + 1], share) + faces * stands;
    if (left < 0.5) {
      own.h = bird.h;
      own.turned = time;
      own.spin = 0;
    }
    bird.ro = lerp(way.roll[tick], way.roll[tick + 1], share) + 0.12 * Math.sin(t * 0.9 + bird.ph) * opened;
    bird.v = lerp(way.v[tick], way.v[tick + 1], share);
    /* it stands up on its tail as it leaves and as it comes in */
    bird.pitch = 0.5 * smooth(0, 0.6, t) * smooth(4, 1, t) + 0.55 * smooth(3.4, 1.2, left) * smooth(0, 0.8, left);
    bird.cycle = time * build.hz + bird.ph;
    /* down on held wings, and at the last it beats against its own fall */
    bird.am = 1 - 0.8 * smooth(DOWN + 3, DOWN, left) * smooth(2, 3.6, left);
  }
  return up;
}

/* THE PAINT: one hand for the bird on the ground and in the air, so that the one becomes the other: its body, its neck
   and head, and two wings that come out of it. A sheet of them shows the upper side of the wings or the lower as it
   banks, and that is what makes it light or dark. A bird near the eye in the air is painted whole, by flier (fliers.js).
   One that swims is cut where the water is (FLOAT), and the water has its body again, pale, on the eye's side of it. */
const birdLayer = layer(4000),
  birdMesh = hang(strokeMesh(birdLayer, strokeMat(COMMON, ['WORLD', 'FLOAT'], {blend: true, minPx: 1.5}), 4), 7.3),
  shadowLayer = layer(900),
  shadowMesh = hang(strokeMesh(shadowLayer, strokeMat(COMMON, ['WORLD'], {blend: true, minPx: 1.5}), 2), 4.7);
const FULL_LIGHT = [1, 1, 1],
  WAKE = [0.6, 0.7, 0.72],
  UP = [0, 1, 0],
  colour = (albedo, light, scale = 1) => [
    albedo[0] * light[0] * scale, albedo[1] * light[1] * scale, albedo[2] * light[2] * scale
  ],
  up3 = [0, 0, 0],
  down3 = [0, 0, 0],
  flat3 = [0, 0, 0];
/* how a kind stands: its length and height in spans, and where its head is; thin: how thick the neck is, as a share of
   the body; crest: how long the feathers on its head are; roams: how much of what resting.js has for a crowd it does;
   young: how many are birds of the year, in their grey coat */
const STANCE = {
  goose: {body: 0.33, deep: 0.135, leg: 0.11, neck: 0.18, thin: 0.36, crest: 0, roams: 1, young: 0.24},
  lapwing: {body: 0.23, deep: 0.115, leg: 0.1, neck: 0.075, thin: 0.6, crest: 0.09, roams: 0.45, young: 0}
};
const stanceOf = def => STANCE[flyFrame(def).kind] || STANCE.goose;
/* the young of the year are grey, not white: how much of the light they give back, and of the blue in it */
const YOUNG = [0.74, 0.73, 0.75];
function paintBird(bird, own, def, build, stance, opacity, distance) {
  const size = def.span * bird.s,
    aloft = bird.aloft,
    cosH = Math.cos(bird.h),
    sinH = Math.sin(bird.h),
    toX = (cam.x - bird.x) / distance,
    toY = (cam.y - bird.y) / distance,
    toZ = (cam.z - bird.z) / distance,
    cosR = Math.cos(bird.ro),
    sinR = Math.sin(bird.ro),
    /* to its right, and up from its back */
    rx = -sinH * cosR,
    ry = -sinR,
    rz = cosH * cosR;
  up3[0] = -sinH * sinR;
  up3[1] = cosR;
  up3[2] = cosH * sinR;
  for (let i = 0; i < 3; i++) down3[i] = -up3[i];
  const sun = own.shade + (1 - own.shade) * aloft,
    above = up3[0] * toX + up3[1] * toY + up3[2] * toZ,
    /* which side of it the eye sees: from the one to the other over some degrees, not at once */
    top = smooth(-0.14, 0.14, above),
    /* one that swims has its feet under the water, but it is in the light of the air: in that of the water below, a
       flock of white geese was turquoise */
    lightY = Math.max(bird.y, SEA + 0.05),
    topLight = lit(FULL_LIGHT, up3, sun, lightY),
    /* what is under it gets its light from the side as well, or a white bird would be black from below */
    underLight = mix3(lit(FULL_LIGHT, down3, sun, lightY), lit(FULL_LIGHT, [toX, 0.2, toZ], sun, lightY), 0.45),
    coat = own.young ? def.col.map((part, i) => part * YOUNG[i]) : def.col,
    under = def.under || coat,
    /* a bird on the ground is seen from its side as well: its flank */
    bodyColour = mix3(colour(under, underLight), colour(coat, topLight), aloft > 0 ? lerp(0.75, top, aloft) : 0.75);
  const standing = 1 - aloft,
    seed = bird.seed,
    legs = lerp(stance.leg, 0.02, own.afloat),
    midY = bird.y + size * (standing * (legs + stance.deep * 0.5)),
    half = size * stance.body * 0.5,
    rise = Math.sin(bird.pitch) * half;
  const lift = size * 0.04,
    /* how large it stands on the picture, lens and all: what only a near one shows */
    share = ((size / distance) * 0.4663) / Math.tan((cam.fov * Math.PI) / 360),
    fine = smooth(0.014, 0.03, share) * standing;
  /* its image in the water: a pale streak under it, toward the eye */
  if (own.afloat * fine > 0.02) {
    const flat = Math.hypot(toX, toZ) || 1,
      wide = size * stance.body * 0.8,
      off = wide * 0.25,
      mx = bird.x + (toX / flat) * off,
      mz = bird.z + (toZ / flat) * off,
      image = times(bodyColour, 0.72),
      index = put(
        birdLayer, mx - cosH * half, SEA + 0.02, mz - sinH * half, mx, SEA + 0.02, mz, mx + cosH * half, SEA + 0.02,
        mz + sinH * half, wide, image, image, 2, startTime - 60, 0.6, opacity * fine * own.afloat * 0.42,
        (seed + 0.77) % 1
      );
    lie(birdLayer, index, UP);
    /* the water it parts as it paddles: two soft pale arms from its breast, behind it on either side */
    const ahead = smooth(0.75, 0.97, Math.cos(own.goes - bird.h)),
      /* only near: far off they are thin lines, that look like legs */
      close = smooth(0.036, 0.07, share),
      parts = smooth(0.14, 0.34, own.pace) * ahead * close * own.afloat * opacity * 0.3;
    if (parts > 0.02)
      for (const sign of [-1, 1]) {
        const angle = own.goes + Math.PI + sign * 0.33,
          long = size * lerp(0.6, 1.3, smooth(0.14, 0.5, own.pace)),
          alongX = Math.cos(angle) * long,
          alongZ = Math.sin(angle) * long,
          fromX = bird.x + cosH * half * 0.7,
          fromZ = bird.z + sinH * half * 0.7,
          pale = colour(WAKE, topLight),
          line = put(
            birdLayer, fromX, SEA + 0.02, fromZ, fromX + alongX * 0.5, SEA + 0.02, fromZ + alongZ * 0.5, fromX + alongX,
            SEA + 0.02, fromZ + alongZ, size * 0.13, pale, pale, 4, startTime - 60, 0.6, parts, (seed + 0.67) % 1
          );
        lie(birdLayer, line, UP);
      }
  }
  put(
    birdLayer, bird.x - cosH * half * 1.25, midY - rise - standing * size * 0.015, bird.z - sinH * half * 1.25, bird.x,
    midY, bird.z, bird.x + cosH * half, midY + rise + standing * size * 0.02, bird.z + sinH * half, size * stance.deep,
    bodyColour, bodyColour, 2, startTime - 60, 0.25, opacity, seed
  );
  /* the neck: as it holds it at rest (poseOf in resting.js), ahead when it flies */
  const {pose} = own,
    long = size * stance.neck,
    ahead = lerp(pose.ahead, 1, aloft) * long,
    high = lerp(pose.high, 0.05, aloft) * long,
    midAhead = lerp(pose.midAhead, 0.45, aloft) * long,
    midHigh = lerp(pose.midHigh, 0.031, aloft) * long,
    headColour = def.head
      ? colour(def.head, mix3(underLight, topLight, 0.7))
      : mix3(colour(under, underLight), colour(coat, topLight), 0.8),
    fx = bird.x + cosH * half * 0.8,
    fz = bird.z + sinH * half * 0.8,
    fy = midY + rise * 0.8;
  put(
    birdLayer, fx + toX * lift, fy + toY * lift, fz + toZ * lift, fx + cosH * midAhead + toX * lift,
    fy + midHigh + toY * lift,
    fz + sinH * midAhead + toZ * lift, fx + cosH * ahead + toX * lift, fy + high + toY * lift,
    fz + sinH * ahead + toZ * lift,
    size * stance.deep * lerp(0.5, stance.thin, fine), headColour, headColour, 0, startTime - 60, 0.25, opacity,
    (seed + 0.31) % 1
  );
  if (standing > 0.02) {
    /* a dark bird with a white belly: that line is what is seen of it on brown land */
    if (def.under && own.afloat < 0.98) {
      const belly = colour(def.under, mix3(underLight, topLight, 0.45)),
        low = midY - size * stance.deep * 0.33;
      put(
        birdLayer, bird.x - cosH * half * 0.95 + toX * lift, low + toY * lift, bird.z - sinH * half * 0.95 + toZ * lift,
        bird.x + toX * lift, low - size * 0.012 + toY * lift, bird.z + toZ * lift, bird.x + cosH * half * 0.6 + toX * lift,
        low + size * 0.01 + toY * lift, bird.z + sinH * half * 0.6 + toZ * lift, size * stance.deep * 0.5, belly, belly, 2,
        startTime - 60, 0.25, opacity * standing * (1 - own.afloat), (seed + 0.83) % 1
      );
    }
    if (fine > 0.02) {
      /* the head, and before it the bill; behind it the feathers of a crest */
      const tipX = fx + cosH * ahead + toX * lift * 1.3,
        tipY = fy + high + toY * lift * 1.3,
        tipZ = fz + sinH * ahead + toZ * lift * 1.3,
        {down} = pose,
        bare = 1 - pose.tuck,
        reachOf = far => [tipX + cosH * far * size, tipY - down * far * size, tipZ + sinH * far * size],
        stretch = (from, to, width, dye, shape, rise, seedAt) => {
          const a = reachOf(from),
            b = reachOf(to);
          put(
            birdLayer, a[0], a[1] + rise * size, a[2], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + rise * size * 0.35,
            (a[2] + b[2]) / 2, b[0], b[1], b[2], width * size, dye, dye, shape, startTime - 60, 0.2,
            opacity * fine * bare, (seed + seedAt) % 1
          );
        };
      if (def.bill) stretch(0.028, 0.075, 0.028, colour(def.bill, topLight), 1, 0, 0.91);
      stretch(-0.032, 0.045, 0.06, headColour, 2, 0, 0.87);
      if (stance.crest) stretch(-stance.crest, 0.01, 0.014, headColour, 1, 0.05, 0.95);
    }
  }
  /* folded, the dark tips of the wings lie over the tail */
  const tip = def.tip || def.flight || def.col;
  if (standing > 0.02) {
    const tailColour = colour(tip, topLight);
    put(
      birdLayer, bird.x - cosH * half * 0.5 + toX * lift, midY + size * 0.02 + toY * lift,
      bird.z - sinH * half * 0.5 + toZ * lift,
      bird.x - cosH * half * 0.95 + toX * lift, midY + size * 0.012 + toY * lift,
      bird.z - sinH * half * 0.95 + toZ * lift,
      bird.x - cosH * half * 1.4 + toX * lift, midY + toY * lift, bird.z - sinH * half * 1.4 + toZ * lift,
      size * 0.045, tailColour,
      tailColour, 1, startTime - 60, 0.25, opacity * standing, (seed + 0.57) % 1
    );
  }
  if (aloft < 0.02) return;
  /* the wings, the far one first: out from the shoulder, up and down with the beat. Small birds far off beat less far,
     or the sheet would sparkle */
  const far = smooth(110, 320, distance),
    beat = (build.mid + build.amp * Math.cos(bird.cycle * TAU) * bird.am) * lerp(1, 0.55, far),
    bend = -build.hamp * 0.6 * Math.sin(bird.cycle * TAU) * bird.am * lerp(1, 0.55, far),
    side = rx * toX + ry * toY + rz * toZ < 0 ? -1 : 1,
    reach = size * 0.5 * lerp(0.35, 1, aloft),
    broad = (build.c0 + build.c1) * 0.46 * size * lerp(0.5, 1, aloft),
    upper = mix3(colour(def.fore || def.col, topLight), colour(def.col, topLight), 0.5),
    lower = mix3(colour(under, underLight), colour(def.flightu || under, underLight), 0.3);
  for (let k = 0; k < 2; k++) {
    const sign = k ? side : -side,
      cosB = Math.cos(beat),
      sinB = Math.sin(beat),
      cosT = Math.cos(beat + bend),
      sinT = Math.sin(beat + bend),
      wx = sign * rx * cosB + up3[0] * sinB,
      wy = sign * ry * cosB + up3[1] * sinB,
      wz = sign * rz * cosB + up3[2] * sinB,
      hx = sign * rx * cosT + up3[0] * sinT,
      hy = sign * ry * cosT + up3[1] * sinT,
      hz = sign * rz * cosT + up3[2] * sinT,
      arm = reach * 0.5,
      hand = reach * 0.5,
      back = -size * 0.05;
    /* the way this wing faces: up from it, square to its length and to the way it flies */
    flat3[0] = up3[0] * cosB - sign * rx * sinB;
    flat3[1] = up3[1] * cosB - sign * ry * sinB;
    flat3[2] = up3[2] * cosB - sign * rz * sinB;
    const faces = flat3[0] * toX + flat3[1] * toY + flat3[2] * toZ,
      shown = mix3(lower, upper, smooth(-0.14, 0.14, faces)),
      inner = k ? shown : times(shown, 0.9),
      dark = colour(tip, mix3(underLight, topLight, smooth(-0.14, 0.14, faces)), k ? 1 : 0.9),
      tilt = faces < 0 ? -0.5 : 0.5;
    const x0 = bird.x + cosH * back,
      z0 = bird.z + sinH * back,
      y0 = midY + size * 0.02;
    const index = put(
      birdLayer, x0, y0, z0, x0 + wx * arm + cosH * size * 0.03, y0 + wy * arm, z0 + wz * arm + sinH * size * 0.03,
      x0 + wx * arm + hx * hand - cosH * size * 0.05, y0 + wy * arm + hy * hand,
      z0 + wz * arm + hz * hand - sinH * size * 0.05, broad,
      inner, inner, 1, startTime - 60, 0.25, opacity * smooth(0, 0.5, aloft), (seed + 0.13 + k * 0.41) % 1
    );
    flat3[0] += toX * tilt;
    flat3[1] += toY * tilt;
    flat3[2] += toZ * tilt;
    const length = Math.hypot(flat3[0], flat3[1], flat3[2]) || 1;
    for (let i = 0; i < 3; i++) flat3[i] /= length;
    lie(birdLayer, index, flat3);
    /* the long feathers of the hand, dark: over the outer part of the wing */
    const from = arm + hand * 0.2,
      part = hand * 0.2,
      tx = x0 + wx * arm + hx * part,
      ty = y0 + wy * arm + hy * part,
      tz = z0 + wz * arm + hz * part,
      ex = tx + hx * (reach - from) - cosH * size * 0.05,
      ey = ty + hy * (reach - from),
      ez = tz + hz * (reach - from) - sinH * size * 0.05;
    const hands = put(
      birdLayer, tx + toX * lift * 0.5, ty + toY * lift * 0.5, tz + toZ * lift * 0.5, (tx + ex) / 2 + toX * lift * 0.5,
      (ty + ey) / 2 + toY * lift * 0.5, (tz + ez) / 2 + toZ * lift * 0.5, ex + toX * lift * 0.5,
      ey + toY * lift * 0.5, ez + toZ * lift * 0.5,
      broad * 0.66, dark, dark, 1, startTime - 60, 0.25, opacity * smooth(0, 0.5, aloft), (seed + 0.23 + k * 0.37) % 1
    );
    lie(birdLayer, hands, flat3);
  }
}

export const clearCrowds = () => (birdLayer.n = shadowLayer.n = 0);
/* the crowd at this time; seen: is this place in the picture (fauna.js); groundOf: of a place the paint of the ground
   there, its normal and its height, for the shadows. In a day that passes the shade of the hills goes over the crowd, and
   a shadow is as strong as the light that throws it */
export function paintCrowd(group, def, time, opacity, seen, groundOf) {
  const {birds, base} = planOf(group, def);
  if (Math.hypot(group.g.cx - cam.x, base - cam.y, group.g.cz - cam.z) > GONE + 250) return;
  crowdAt(group, def, time);
  const build = flyFrame(def),
    stance = stanceOf(def),
    casts = day ? uniforms.uCast.value.y : 1;
  for (let i = 0; i < birds.length; i++) {
    const bird = group.list[i],
      own = birds[i],
      distance = Math.hypot(bird.x - cam.x, bird.y - cam.y, bird.z - cam.z) || 1;
    if (distance > GONE || !seen(bird)) continue;
    if (day) own.shade = shadeAt(own.x, own.z);
    const shown = opacity * (1 - smooth(DIM, GONE, distance)),
      whole = bird.aloft * (1 - smooth(WHOLE[0], WHOLE[1], distance));
    /* its shadow: small, on the ground beside it; gone as it leaves */
    const near = 1 - smooth(120, 200, distance),
      dark =
        casts * shown * near * own.shade * smooth(3.5, 0.5, bird.y - own.ground) * (1 - bird.aloft * 0.6) *
        (1 - own.afloat);
    if (dark > 0.02) {
      own.under ??= groundOf(own.x, own.z);
      if (day || !own.dark) own.dark = lit(own.under[0], own.under[1], 0, own.under[2], 0.8);
      const long = def.span * 0.5,
        index = put(
          shadowLayer, bird.x, own.ground + 0.1, bird.z, bird.x - SUNH[0] * long * 0.5, own.ground + 0.1,
          bird.z - SUNH[2] * long * 0.5,
          bird.x - SUNH[0] * long, own.ground + 0.1, bird.z - SUNH[2] * long, def.span * 0.16, own.dark, own.dark, 4,
          startTime - 60, 0.3,
          dark * 0.6, bird.seed
        );
      lie(shadowLayer, index, UP);
    }
    const bold = lerp(1, BOLD, smooth(60, 180, distance));
    if (whole < 0.98) paintBird(bird, own, def, build, stance, shown * bold * (1 - whole), distance);
    if (whole > 0.02) flier(birdLayer, birdLayer, shown * whole, startTime - 60, bird, def, time);
  }
}
export const hangCrowds = () => {
  birdMesh.visible = birdLayer.n > 0;
  birdMesh.sync();
  shadowMesh.visible = shadowLayer.n > 0;
  shadowMesh.sync();
};
