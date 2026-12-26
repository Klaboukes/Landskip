// THE ANIMALS OF THE LAVA SHORE (world/ashore.js lays them): iguanas, giant tortoises, and the birds that stand on the
// rock. Where each is by now, and what it does, follows from the time alone, as with those of the ice coast
// (icefolk.js): so none can jump or be lost. One that walks goes along a line of its own (a way), and each foot stands
// on the place of that line where it was put down until it is lifted again: so no foot slides, whatever the body does.
// A MARINE IGUANA lies flat on the warm rock with its face to the sun, one beside and half over the next; it props
// itself up on its fore legs, nods, sneezes salt. Now and then one gets up, walks down to the water with its body
// swinging from side to side, swims a round with its legs folded and its tail doing the work, and comes back. A
// TORTOISE is a dome on four pillars. It takes a step, and another, puts its head down and tears at the grass, or lifts
// it and looks.
import {SEA, TAU, clamp, lerp, mix3, smooth, times} from '../world/world.js';
import {put} from '../paint/brush.js';
import {cam, heightAt, lit, SUNH, DIVED, W} from '../paint/paint.js';
import {sugarbird} from './sugarbirds.js';
import {begin, cap, column, core, fill, makeTube, mark, onTube, spot, strip, tint, hash, through} from './tubes.js';

const PI = Math.PI,
  turnTo = (from, to) => {
    const turn = (((to - from) % TAU) + TAU) % TAU;
    return turn > PI ? turn - TAU : turn;
  };
/* from rest to rest: the share of a way covered at a share of its time; the pace grows over ramp, holds and dies
   away */
const stride = (at, ramp) => {
  const full = 1 / (1 - ramp);
  if (at <= 0 || at >= 1) return at <= 0 ? 0 : 1;
  if (at < ramp) return (full * at * at) / (2 * ramp);
  return at > 1 - ramp ? 1 - (full * (1 - at) ** 2) / (2 * ramp) : full * (at - ramp / 2);
};

/* =====================================================================
   THE HAND: a stroke in the animal's own frame (ahead, up, to its right), in metres; it lies on ground that rises along it
   (pitch) and to its side (roll), and turns with it
   ===================================================================== */
let strokes, birth, opacity, seed = 0,
  index = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  aheadX = 1,
  aheadZ = 0,
  pitch = 0,
  roll = 0,
  eyeX = 0,
  eyeY = 0,
  eyeZ = 0;
function stroke(a0, u0, s0, a1, u1, s1, a2, u2, s2, width, c1, c2, shape, dry, lift, share) {
  if (!(share > 0.01)) return;
  u0 += a0 * pitch + s0 * roll;
  u1 += a1 * pitch + s1 * roll;
  u2 += a2 * pitch + s2 * roll;
  const x = originX + eyeX * lift,
    y = originY + eyeY * lift,
    z = originZ + eyeZ * lift;
  put(
    strokes, x + aheadX * a0 - aheadZ * s0, y + u0, z + aheadZ * a0 + aheadX * s0, x + aheadX * a1 - aheadZ * s1,
      y + u1,
    z + aheadZ * a1 + aheadX * s1, x + aheadX * a2 - aheadZ * s2, y + u2, z + aheadZ * a2 + aheadX * s2, width, c1, c2,
      shape, birth, dry,
    share * opacity, (seed + index * 0.137) % 1
  );
}
const HAND = {stroke, ink: at => (index = at)},
  view = {ahead: 0, over: 0, beside: 1, sunAlong: 0, sunSide: 0},
  detail = {bodyDetail: 1, midDetail: 1, fineDetail: 1};
let shade = null;
/* sets the hand on one animal: size its measure in metres, tall how high its middle is; share: how large it stands
   on the picture */
function take(animal, size, tall, share, sunlight, layer, steps) {
  strokes = layer;
  seed = animal.seed;
  originX = animal.x;
  originY = animal.y;
  originZ = animal.z;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  pitch = animal.pitch || 0;
  roll = animal.roll || 0;
  const vx = cam.x - animal.x,
    vy = cam.y - animal.y - tall,
    vz = cam.z - animal.z,
    dist = Math.hypot(vx, vy, vz) || 1;
  eyeX = (vx / dist) * size;
  eyeY = (vy / dist) * size;
  eyeZ = (vz / dist) * size;
  view.ahead = (aheadX * vx + aheadZ * vz) / dist;
  view.over = vy / dist;
  view.beside = (-aheadZ * vx + aheadX * vz) / dist;
  view.sunAlong = aheadX * SUNH[0] + aheadZ * SUNH[2];
  view.sunSide = -aheadZ * SUNH[0] + aheadX * SUNH[2];
  detail.bodyDetail = 1;
  detail.midDetail = smooth(steps[0], steps[1], share);
  detail.fineDetail = smooth(steps[2], steps[3], share);
  /* one light for the whole animal; tubes.js says how much of it each patch of its skin has */
  const main = lit([1, 1, 1], [SUNH[0] * 0.4, 0.72, SUNH[2] * 0.4], sunlight, animal.y + tall, 0.95);
  shade = (albedo, gain = 1) => [albedo[0] * main[0] * gain, albedo[1] * main[1] * gain, albedo[2] * main[2] * gain];
  begin(animal, size, HAND, view, detail, shade);
}
/* how the ground lies under it, for one as long and as wide as this */
function lean(animal, long, wide) {
  const cos = Math.cos(animal.h),
    sin = Math.sin(animal.h),
    at = (ahead, aside) => heightAt(animal.x + cos * ahead - sin * aside, animal.z + sin * ahead + cos * aside);
  animal.pitch = clamp((at(long, 0) - at(-long, 0)) / (2 * long), -0.6, 0.6);
  animal.roll = clamp((at(0, wide) - at(0, -wide)) / (2 * wide), -0.5, 0.5);
}

/* =====================================================================
   A WAY: places STEP metres apart, each with the bearing it goes there. placeOn gives any place on it,
     and past its ends
   it runs on straight
   ===================================================================== */
const PIECE = 0.25,
  here = {x: 0, z: 0, h: 0};
function wayOf(points) {
  const n = points.length,
    way = {n, long: (n - 1) * PIECE, x: new Float64Array(n), z: new Float64Array(n), h: new Float64Array(n)};
  points.forEach(([x, z], i) => {
    const [fromX, fromZ] = points[Math.max(0, i - 2)],
      [toX, toZ] = points[Math.min(n - 1, i + 2)],
      bearing = Math.atan2(toZ - fromZ, toX - fromX);
    way.x[i] = x;
    way.z[i] = z;
    way.h[i] = i ? way.h[i - 1] + turnTo(way.h[i - 1], bearing) : bearing;
  });
  return way;
}
function placeOn(way, far, rest) {
  const at = clamp(far / PIECE, 0, way.n - 1.0001),
    i = at | 0,
    t = at - i,
    past = far < 0 ? far : far > way.long ? far - way.long : 0;
  here.h = lerp(way.h[i], way.h[i + 1], t);
  here.x = lerp(way.x[i], way.x[i + 1], t) + Math.cos(here.h) * past;
  here.z = lerp(way.z[i], way.z[i + 1], t) + Math.sin(here.h) * past;
  /* it starts from, and comes back to, the way it lies at rest */
  if (rest !== undefined) {
    const turned = smooth(0, 2, far) * smooth(0, 2, way.long - far);
    if (turned < 1) here.h = far * 2 < way.long ? rest + turnTo(rest, here.h) * turned : here.h + turnTo(here.h,
      rest) * (1 - turned);
  }
  return here;
}
/* WHERE A FOOT IS: far: how far along its way the body is; step: metres from one footfall of it to the next;
   phase: its place in the gait; stands: the share of a step it stands; hip: how far ahead of the middle and to the
   right it is put. Into foot: ahead, up, aside, from the body as it is now */
const foot = [0, 0, 0],
  down = [0, 0, 0, 0, 0, 0];
function footOf(way, far, rest, animal, step, phase, stands, ahead, aside, lifts) {
  const beat = far / step + phase,
    n = Math.floor(beat),
    at = beat - n;
  for (let k = 0; k < 2; k++) {
    const place = placeOn(way, (n + k + stands / 2 - phase) * step, rest),
      cos = Math.cos(place.h),
      sin = Math.sin(place.h);
    down[k * 3] = place.x + cos * ahead - sin * aside;
    down[k * 3 + 2] = place.z + sin * ahead + cos * aside;
    down[k * 3 + 1] = heightAt(down[k * 3], down[k * 3 + 2]);
  }
  const swing = at < stands ? 0 : smooth(0, 1, (at - stands) / (1 - stands)),
    dx = lerp(down[0], down[3], swing) - animal.x,
    dz = lerp(down[2], down[5], swing) - animal.z,
    cos = Math.cos(animal.h),
    sin = Math.sin(animal.h);
  foot[0] = cos * dx + sin * dz;
  foot[2] = -sin * dx + cos * dz;
  foot[1] = lerp(down[1], down[4], swing) + lifts * Math.sin(PI * swing) - animal.y - foot[0] * (animal.pitch ||
    0) - foot[2] * (animal.roll || 0);
}

/* =====================================================================
   THE IGUANAS. size: the length, half of it tail. All shares are of that length
   ===================================================================== */
/* its line from the tip of the tail to the snout: along, how high its middle lies, half how high and half how
   broad it is. A marine iguana has a blunt face and a tail like an oar, a land iguana a longer face, a round tail and
   a heavier belly */
const LINE = {
  marine: [
    [-0.55, 0.012, 0.007, 0.003], [-0.42, 0.024, 0.021, 0.008], [-0.28, 0.035, 0.03, 0.014], [-0.16, 0.043, 0.036,
      0.026], [-0.07, 0.05, 0.046, 0.046],
    [0.06, 0.055, 0.052, 0.068], [0.18, 0.062, 0.052, 0.06], [0.27, 0.08, 0.041, 0.04], [0.33, 0.096, 0.041, 0.041],
      [0.385, 0.096, 0.038, 0.037],
    [0.415, 0.086, 0.026, 0.028]
  ],
  land: [
    [-0.52, 0.01, 0.006, 0.006], [-0.4, 0.02, 0.014, 0.014], [-0.27, 0.032, 0.024, 0.024], [-0.16, 0.045, 0.036, 0.034],
      [-0.07, 0.056, 0.052, 0.056],
    [0.06, 0.064, 0.062, 0.082], [0.18, 0.07, 0.06, 0.07], [0.27, 0.09, 0.05, 0.05], [0.33, 0.11, 0.046, 0.044], [0.39,
      0.107, 0.035, 0.034],
    [0.43, 0.095, 0.021, 0.023]
  ]
};
const LEGS = [
    /* ahead, aside of the shoulder and of the foot; phase */
    [0.17, 0.05, 0.21, 0.125, 0], [0.17, -0.05, 0.21, -0.125, 0.5], [-0.05, 0.04, -0.03, 0.125, 0.5], [-0.05, -0.04,
      -0.03, -0.125, 0]
  ],
  CREST = 17;
const pose = {up: 0, nod: 0, go: 0, wet: 0, turn: 0};
function iguana(layer, animal, def, time, share, sunlight) {
  const size = def.size * animal.s,
    marine = def.folk === 'iguana',
    line = marine ? LINE.marine : LINE.land,
    tube = animal.tube || (animal.tube = makeTube(line)),
    {go, wet, up, nod, turn} = pose,
    breath = 1 + 0.03 * Math.sin(time * 1.1 + animal.seed * 40);
  take(animal, size, size * 0.08, share, sunlight, layer, [0.012, 0.022, 0.03, 0.055]);
  const {midDetail, fineDetail} = detail;
  /* the wave that runs down its body as it walks, and faster as it swims */
  const wave = animal.far !== undefined ? (animal.far / size) * lerp(TAU / 0.44, TAU / 0.62, wet) : 0;
  line.forEach(([along, height, high, broad], k) => {
    const fore = smooth(0.02, 0.36, along),
      hind = smooth(0.05, -0.55, along),
      /* on its feet it carries the body off the ground, and the chest higher when it props itself up */
      raise = (0.034 * go * (1 - wet) + 0.085 * up * fore + 0.03 * nod * smooth(0.2, 0.4, along)) * (1 - smooth(-0.1,
        -0.35, along));
    tube.along[k] = along - 0.03 * up * fore;
    tube.up[k] = height + raise;
    tube.high[k] = high * (along > -0.1 && along < 0.25 ? breath : 1);
    tube.broad[k] = broad;
    tube.side[k] =
      go * Math.sin(wave - along * lerp(6, 9, wet)) * lerp(0.02 + 0.045 * hind, 0.012 + 0.09 * hind, wet) +
      (1 - go) * (animal.curl * hind * hind * 0.2 + turn * 0.05 * smooth(0.22, 0.42, along));
  });
  const own = hash(animal.seed, 3),
    skin = mix3(def.col, def.back2 || def.col, own * 0.55);
  tint(skin);
  core(tube, 3.4, 6, 8, 1, 1, 0.85);
  /* the tail, the trunk, the neck and the head */
  column(tube, 0.3, 2, 4.4, 10, 0.94, 0, 1, 1.1, 0, fineDetail);
  column(tube, 3.4, 5, 6.9, 20, 1, 0.006, 1, 1.12, 0, midDetail);
  tint(mix3(skin, def.head || skin, 0.7));
  column(tube, 6.2, 7.5, 9, 30, 1.04, 0.012, 1, 1.1, 0, midDetail);
  column(tube, 8, 9.2, 10, 40, 1.08, 0.016, 1, 1.1, 0, fineDetail);
  cap(tube, 9.6, 50, 1, 0.02, midDetail);
  cap(tube, 0.6, 54, 0.8, 0, midDetail);
  /* patches of its skin: rust and green on some, and on the flanks of a land iguana the brown of its back */
  if (midDetail > 0)
    for (let k = 0; k < 7; k++) {
      const u = 3.8 + k * 0.55 + 0.3 * hash(animal.seed, 60 + k),
        round = (k % 2 ? 1 : -1) * lerp(0.7, 1.5, hash(animal.seed, 70 + k));
      tint(k % 3 ? def.blotch : times(skin, 0.6));
      strip(tube, u - 0.45, u, u + 0.5, round - 0.28, round + 0.28, 60 + k, 1, 0.014, midDetail * 0.75, 1, 0.06, 1);
    }
  /* THE CREST: spines from the nape down the back, long on the neck, short on the tail */
  if (midDetail > 0) {
    const tall = marine ? 0.034 : 0.022;
    for (let k = 0; k < CREST; k++) {
      const u = 8.4 - (k / (CREST - 1)) * 7.2,
        long = tall * lerp(0.5, 1, smooth(4, 7.6, u)) * lerp(0.8, 1.2, hash(animal.seed, 80 + k));
      onTube(tube, u, 0, 0);
      const colour = shade(def.crest || skin, k % 2 ? 1.25 : 0.95);
      index = 80 + k;
      mark(spot[0] + 0.012, spot[1] - 0.006, spot[2], spot[0], spot[1] + long * 0.6, spot[2], spot[0] - long * 0.75,
        spot[1] + long, spot[2], long * 0.62,
        colour, colour, 1, 0.2, 0.01, midDetail * lerp(0.6, 1, k % 2 ? fineDetail : 1));
    }
  }
  /* the head: the pale crust of salt on its crown, the eye, the line of the mouth */
  if (fineDetail > 0) {
    const crust = shade(marine ? [0.5, 0.49, 0.46] : times(def.head || def.col, 1.3), 1.05);
    for (const side of [-1, 1]) {
      if (side * view.beside < -0.25) continue;
      onTube(tube, 9, side * 1.15, 0);
      index = 110 + side;
      mark(spot[0] - 0.01, spot[1], spot[2], spot[0], spot[1] + 0.004, spot[2] * 1.02, spot[0] + 0.012, spot[1],
        spot[2], 0.017, shade([0.02, 0.015, 0.012]),
        shade([0.03, 0.02, 0.015]), 2, 0.1, 0.03, fineDetail);
      onTube(tube, 9.3, side * 1.95, 0);
      index = 113 + side;
      mark(spot[0] - 0.045, spot[1] - 0.004, spot[2], spot[0], spot[1], spot[2], spot[0] + 0.03, spot[1] + 0.006,
        spot[2] * 0.7, 0.008, shade(times(skin, 0.4)),
        shade(times(skin, 0.4)), 1, 0.1, 0.028, fineDetail);
    }
    onTube(tube, 9.1, 0, 0);
    index = 116;
    mark(spot[0] - 0.03, spot[1], spot[2] - 0.008, spot[0], spot[1] + 0.005, spot[2], spot[0] + 0.035, spot[1] - 0.006,
      spot[2] + 0.004, 0.028, crust, crust, 1, 0.5, 0.028,
      fineDetail * (marine ? lerp(0.35, 1, own) : 0.6));
  }
  /* the legs: out to the side, and down from the elbow */
  if (wet > 0.7) return;
  const legs = smooth(0.005, 0.012, share) * (1 - smooth(0.4, 0.7, wet)),
    lift = 0.034 * go + 0.03 * up,
    dark = shade(times(skin, 0.78), 1),
    far = shade(times(skin, 0.62), 1);
  LEGS.forEach(([along, aside, footAlong, footAside, phase], k) => {
    const fore = k < 2,
      near = Math.sign(aside) * view.beside > 0;
    if (animal.way) footOf(animal.way, animal.far, animal.h0, animal, size * 0.36, phase, 0.62, footAlong * size,
      footAside * size, size * 0.03);
    else {
      foot[0] = footAlong * size;
      foot[1] = 0;
      foot[2] = footAside * size;
    }
    const toeA = foot[0] / size,
      toeU = foot[1] / size + 0.008,
      toeS = foot[2] / size,
      hipU = 0.05 + lift * (fore ? 1.5 : 0.8),
      hipS = aside + through(tube.side, tube.n, fore ? 6 : 4),
      kneeA = lerp(along, toeA, 0.5) + (fore ? -0.035 : 0.04),
      kneeS = lerp(hipS, toeS, 0.72),
      kneeU = Math.max(0.05 + lift, toeU + 0.035),
      colour = near ? dark : far;
    index = 120 + k * 4;
    mark(along, hipU, hipS * 0.8, lerp(along, kneeA, 0.55), hipU + 0.004, lerp(hipS, kneeS, 0.55), kneeA, kneeU, kneeS,
      fore ? 0.036 : 0.042, colour, colour, 0, 0.15, near ? 0.012 : -0.01,
      legs);
    index++;
    mark(kneeA, kneeU + 0.008, kneeS, lerp(kneeA, toeA, 0.5), lerp(kneeU, toeU, 0.55), lerp(kneeS, toeS, 0.7), toeA,
      toeU, toeS, 0.026, colour, colour, 0, 0.15, near ? 0.013 : -0.009, legs);
    if (fineDetail > 0)
      for (let toe = -1; toe < 2; toe++) {
        index = 140 + k * 3 + toe;
        mark(toeA - 0.006, toeU + 0.004, toeS, toeA + 0.02, toeU + 0.003, toeS + toe * 0.012,
          toeA + 0.045 + 0.006 * toe, toeU - 0.004, toeS + toe * 0.024, 0.009, colour,
          times(colour, 0.6), 1, 0.2, near ? 0.014 : -0.008, fineDetail);
      }
  });
}
const dark = () => W.when && W.when.hour === 'night';
/* WHAT AN IGUANA DOES: spells of its own, in which it props itself up, nods or turns its head */
function basks(animal, time) {
  const own = animal.seed,
    long = lerp(9, 21, hash(own, 20)),
    clock = time / long + hash(own, 21) * 9,
    k = Math.floor(clock),
    at = clock - k,
    luck = i => hash((own + k * 0.61803) % 1, i),
    before = hash((own + (k - 1) * 0.61803) % 1, 22);
  const upOf = value => smooth(0.5, 0.75, value);
  pose.up = lerp(upOf(before), upOf(luck(22)), smooth(0, 1.6 / long, at));
  pose.turn = lerp(hash((own + (k - 1) * 0.61803) % 1, 23) - 0.5, luck(23) - 0.5, smooth(0.3, 0.3 + 1.2 / long,
    at)) * 2;
  /* it nods in threes and fours */
  const nods = luck(24) < 0.2 ? smooth(0.5, 0.52, at) * (1 - smooth(0.5 + 3 / long, 0.53 + 3 / long, at)) : 0;
  pose.nod = nods * Math.sin(time * 8.5) * 0.9;
  /* it sleeps when it is dark */
  if (dark()) pose.up = pose.nod = pose.turn = 0;
  pose.go = pose.wet = 0;
}
/* THE WAY DOWN TO THE WATER, round in it and back: straight down the ground from where it lies. null: no water
   near enough */
const SWIMS = 0.5; /* metres a second, on land and in the water */
function downTo(x, z, own) {
  const points = [[x, z]];
  let bearing = null;
  for (let i = 0; i < 90; i++) {
    const [px, pz] = points[points.length - 1],
      gx = heightAt(px + 0.9, pz) - heightAt(px - 0.9, pz),
      gz = heightAt(px, pz + 0.9) - heightAt(px, pz - 0.9),
      steep = Math.hypot(gx, gz);
    if (heightAt(px, pz) < SEA - 0.55) break;
    const fall = steep > 0.004 ? Math.atan2(-gz, -gx) : bearing;
    if (fall === null) return null;
    bearing = bearing === null ? fall : bearing + clamp(turnTo(bearing, fall), -0.22, 0.22);
    points.push([px + Math.cos(bearing) * PIECE, pz + Math.sin(bearing) * PIECE]);
  }
  const [endX, endZ] = points[points.length - 1];
  if (heightAt(endX, endZ) > SEA - 0.5) return null;
  /* out, round a circle and back to where it went in: the shape of a drop, in the bearing it came with */
  const back = points.slice().reverse(),
    r = lerp(2.2, 4, hash(own, 31)),
    side = hash(own, 32) < 0.5 ? 1 : -1;
  let [px, pz] = [endX, endZ],
    way = bearing;
  const turn = PIECE / r,
    slack = Math.acos(clamp(0.5, -1, 1)); /* away by sixty degrees, then all round the other way */
  for (const [amount, sign] of [[slack, side], [PI + 2 * slack, -side], [slack, side]])
    for (let gone = 0; gone < amount; gone += turn) {
      way += sign * turn;
      px += Math.cos(way) * PIECE;
      pz += Math.sin(way) * PIECE;
      points.push([px, pz]);
    }
  /* what the steps left over is spread over the way home */
  const offX = endX - px,
    offZ = endZ - pz,
    round = points.length - back.length;
  for (let i = 1; i <= round; i++) {
    points[back.length - 1 + i][0] += (offX * i) / round;
    points[back.length - 1 + i][1] += (offZ * i) / round;
  }
  if (points.some(([sx, sz], i) => i > back.length + 3 && i < points.length - 4 && heightAt(sx,
    sz) > SEA - 0.3)) return null;
  return wayOf([...points, ...back.slice(1)]);
}
function goes(animal, time) {
  const {way, seed: own} = animal,
    walk = way.long / SWIMS,
    round = walk + lerp(70, 240, hash(own, 33)),
    at = (time / round + hash(own, 34)) % 1,
    going = clamp((at * round) / walk, 0, 1);
  animal.far = way.long * stride(going, 1.4 / walk);
  const place = placeOn(way, animal.far, animal.h0),
    ground = heightAt(place.x, place.z);
  animal.x = place.x;
  animal.z = place.z;
  animal.h = place.h;
  /* deep enough it floats, with its back and head out */
  const depth = SEA - ground;
  pose.wet = smooth(0.05, 0.3, depth);
  animal.y = Math.max(ground, SEA - 0.075 * animal.long);
  if (going > 0 && going < 1) {
    pose.go = smooth(0, 1.6, animal.far) * smooth(0, 1.6, way.long - animal.far) || 0;
    pose.up = lerp(pose.up, 0.35 * (1 - pose.wet), pose.go);
    pose.nod *= 1 - pose.go;
    pose.turn *= 1 - pose.go;
  }
  lean(animal, animal.long * 0.2, animal.long * 0.12);
  animal.pitch *= 1 - pose.wet;
  animal.roll *= 1 - pose.wet;
}

/* =====================================================================
   THE GIANT TORTOISE. size: the length of its shell; all shares are of that
   ===================================================================== */
const SHELL = [
    [-0.52, 0.3, 0.035, 0.12], [-0.45, 0.36, 0.14, 0.29], [-0.3, 0.42, 0.25, 0.37], [-0.08, 0.45, 0.31, 0.4], [0.14,
      0.46, 0.31, 0.39], [0.32, 0.45, 0.24, 0.34],
    [0.44, 0.42, 0.14, 0.25], [0.51, 0.4, 0.05, 0.13]
  ],
  /* the shields of its shell: the row along the back and two rows down each side, from u to u; round: from and to */
  SHIELDS = [
    [0.35, 1.5, 0, 0.44], [1.5, 2.7, 0, 0.46], [2.7, 3.9, 0, 0.46], [3.9, 5.1, 0, 0.44], [5.1, 6.5, 0, 0.46], [0.7, 2.1,
      0.92, 0.42], [2.1, 3.4, 0.94, 0.44],
    [3.4, 4.7, 0.94, 0.44], [4.7, 6.2, 0.9, 0.42]
  ],
  PILLARS = [[0.3, 0.27, 0.36, 0.3, 0], [0.3, -0.27, 0.36, -0.3, 0.5], [-0.33, 0.25, -0.32, 0.27, 0.75], [-0.33, -0.25,
    -0.32, -0.27, 0.25]],
  WALKS = 0.1; /* metres a second */
/* where it is, and how it holds its head: a spell of walking, and one of standing, in which it eats or looks about */
const head = {graze: 0, high: 0, turn: 0, bite: 0};
function roams(animal, time) {
  const {way, seed: own} = animal,
    spell = lerp(44, 80, hash(own, 40)),
    share = 0.5,
    length = WALKS * spell * share,
    clock = time / spell + hash(own, 41) * 60,
    k = Math.floor(clock),
    at = clock - k,
    luck = i => hash((own + k * 0.61803) % 1, i);
  animal.gone = (k + stride(at / share, 0.12)) * length;
  /* the way is closed: round and round, over the same ground */
  animal.far = animal.gone;
  ringPlace(way, animal.far);
  animal.x = here.x;
  animal.z = here.z;
  animal.h = here.h;
  animal.y = heightAt(here.x, here.z);
  lean(animal, animal.long * 0.4, animal.long * 0.3);
  const stands = smooth(share, share + 3 / spell, at) * (1 - smooth(1 - 3 / spell, 1, at)),
    eats = luck(42) < 0.7;
  head.graze = eats ? stands : 0;
  head.high = eats ? 0 : stands;
  head.turn = (eats ? 0.35 : 1) * stands * Math.sin(time * 0.35 + own * 30) * 0.9;
  head.bite = head.graze * Math.max(0, Math.sin(time * 1.9 + own * 11));
}
/* a closed way: a circle that wanders, known at every place without a table */
function ringPlace({x, z, r, side, wave}, far) {
  const angle = (side * far) / r + wave,
    radius = r * (1 + 0.16 * Math.sin(angle * 3 + wave)),
    dr = r * 0.48 * Math.cos(angle * 3 + wave);
  here.x = x + Math.cos(angle) * radius;
  here.z = z + Math.sin(angle) * radius;
  here.h = Math.atan2(side * (dr * Math.sin(angle) + radius * Math.cos(angle)),
    side * (dr * Math.cos(angle) - radius * Math.sin(angle)));
  return here;
}
function pillarFoot(animal, step, phase, stands, ahead, aside, lifts) {
  const beat = animal.far / step + phase,
    n = Math.floor(beat),
    at = beat - n;
  for (let k = 0; k < 2; k++) {
    ringPlace(animal.way, (n + k + stands / 2 - phase) * step);
    const cos = Math.cos(here.h),
      sin = Math.sin(here.h);
    down[k * 3] = here.x + cos * ahead - sin * aside;
    down[k * 3 + 2] = here.z + sin * ahead + cos * aside;
    down[k * 3 + 1] = heightAt(down[k * 3], down[k * 3 + 2]);
  }
  const swing = at < stands ? 0 : smooth(0, 1, (at - stands) / (1 - stands)),
    dx = lerp(down[0], down[3], swing) - animal.x,
    dz = lerp(down[2], down[5], swing) - animal.z,
    cos = Math.cos(animal.h),
    sin = Math.sin(animal.h);
  foot[0] = cos * dx + sin * dz;
  foot[2] = -sin * dx + cos * dz;
  foot[1] = lerp(down[1], down[4],
    swing) + lifts * Math.sin(PI * swing) - animal.y - foot[0] * animal.pitch - foot[2] * animal.roll;
}
function tortoise(layer, animal, def, time, share, sunlight) {
  const size = def.size * animal.s,
    shell = animal.shell || (animal.shell = makeTube(SHELL));
  take(animal, size, size * 0.4, share, sunlight, layer, [0.014, 0.026, 0.045, 0.08]);
  /* the shell leans over the legs that carry it, slowly from side to side, as the two of the other side go on */
  const beat = (animal.far / (size * 0.52)) * TAU,
    goes = 1 - Math.max(head.graze, head.high),
    sways = -0.03 * goes * Math.cos(beat),
    rises = 0.007 * goes * Math.cos(beat * 2);
  originX -= aheadZ * sways * size;
  originY += rises * size;
  originZ += aheadX * sways * size;
  const {midDetail, fineDetail} = detail,
    own = animal.seed,
    horn = mix3(def.col, def.col2, 0.25 + 0.4 * hash(own, 50)),
    legs = def.legc;
  /* the four pillars first: thick, a little bowed, the far ones darker */
  PILLARS.forEach(([along, aside, footAlong, footAside, phase], k) => {
    pillarFoot(animal, size * 0.52, phase, 0.74, footAlong * size, footAside * size, size * 0.06);
    const near = Math.sign(aside) * view.beside > -0.15,
      fore = k < 2,
      toeA = foot[0] / size,
      toeU = foot[1] / size - rises,
      toeS = foot[2] / size - sways,
      leg = animal['leg' + k] || (animal['leg' + k] = makeTube([[0, 0, 0.1, 0.1], [0, 0, 0.1, 0.1], [0, 0, 0.09, 0.09],
        [0, 0, 0.1, 0.1]]));
    /* from under the shell by way of the knee to the ground */
    [[along, 0.36, aside * 0.82], [lerp(along, toeA, 0.4) + (fore ? 0.045 : -0.02), 0.24, lerp(aside, toeS,
      0.5) * 1.06], [lerp(along, toeA, 0.85), 0.1 + toeU * 0.8, toeS],
      [toeA, 0.012 + toeU, toeS]].forEach(([a, u, s], i) => {
      leg.along[i] = a;
      leg.up[i] = u;
      leg.side[i] = s;
    });
    tint(times(legs, near ? 1 : 0.66));
    column(leg, 0, 1.5, 3, 10 + k * 6, near ? 0.98 : 0.8, near ? 0.01 : -0.05, 1, 1.12, 0, midDetail);
    /* its nails */
    if (fineDetail > 0 && near)
      for (let nail = -1; nail < 2; nail++) {
        index = 40 + k * 3 + nail;
        const colour = shade([0.5, 0.44, 0.34], 0.9);
        mark(toeA + 0.05, toeU + 0.05, toeS + nail * 0.045, toeA + 0.085, toeU + 0.03, toeS + nail * 0.05, toeA + 0.1,
          toeU + 0.006, toeS + nail * 0.052, 0.026, colour, colour, 1, 0.2, 0.03,
          fineDetail);
      }
  });
  /* the tail, a stub */
  index = 55;
  mark(-0.46, 0.3, 0, -0.53, 0.24, 0, -0.56, 0.16, 0, 0.06, shade(times(legs, 0.8)), shade(times(legs, 0.7)), 1, 0.2,
    -0.02, midDetail);
  /* THE NECK AND THE HEAD: a long hose out of the shell; walking it is held out ahead, eating it reaches down,
     looking about it goes up */
  const {graze, high, turn, bite} = head,
    headA = lerp(lerp(0.83, 0.88, graze), 0.7, high),
    headU = lerp(lerp(0.46, 0.09 + 0.03 * bite, graze), 0.86, high),
    headS = turn * lerp(0.2, 0.14, high),
    neck = animal.neck || (animal.neck = makeTube([[0, 0, 0.085, 0.09], [0, 0, 0.075, 0.075], [0, 0, 0.06, 0.06], [0, 0,
      0.06, 0.06]])),
    skull = animal.skull || (animal.skull = makeTube([[0, 0, 0.05, 0.05], [0, 0, 0.072, 0.066], [0, 0, 0.066, 0.06], [0,
      0, 0.032, 0.036]])),
    bend = [[0.38, 0.36, 0], [lerp(0.55, 0.6, high), lerp(lerp(0.38, 0.3, graze), 0.46, high), headS * 0.2],
      [lerp(lerp(0.7, 0.76, graze), 0.68, high), lerp(lerp(0.42, 0.17, graze), 0.66, high), headS * 0.65],
      [headA, headU, headS]];
  bend.forEach(([a, u, s], i) => {
    neck.along[i] = a;
    neck.up[i] = u;
    neck.side[i] = s;
  });
  /* the face looks ahead, and down where it eats */
  const nose = lerp(lerp(-0.12, -0.85, graze), 0.12, high),
    noseCos = Math.cos(nose),
    noseSin = Math.sin(nose);
  [-0.05, 0.02, 0.1, 0.165].forEach((out, i) => {
    skull.along[i] = headA + noseCos * out;
    skull.up[i] = headU + noseSin * out + 0.012;
    skull.side[i] = headS * (1 + out * 1.6);
  });
  tint(times(legs, 0.95));
  column(neck, 0, 1.5, 3, 60, 0.98, 0.004, 1, 1.1, 0, midDetail);
  tint(times(legs, 1.12));
  column(skull, 0, 1.4, 3, 70, 1.04, 0.012, 1, 1.12, 0, midDetail);
  cap(skull, 2.6, 76, 1, 0.02, midDetail);
  if (fineDetail > 0) {
    for (const side of [-1, 1]) {
      if (side * view.beside < -0.2) continue;
      onTube(skull, 1.7, side * 1.2, 0);
      index = 80 + side;
      const dark = shade([0.015, 0.012, 0.01]);
      mark(spot[0] - 0.012, spot[1], spot[2], spot[0], spot[1] + 0.003, spot[2], spot[0] + 0.012, spot[1], spot[2],
        0.022, dark, dark, 2, 0.1, 0.035, fineDetail);
      onTube(skull, 2, side * 2.1, 0);
      index = 83 + side;
      mark(spot[0] - 0.07 * noseCos, spot[1] - 0.07 * noseSin, spot[2], spot[0], spot[1], spot[2],
        spot[0] + 0.05 * noseCos, spot[1] + 0.05 * noseSin, spot[2] * 0.8, 0.012,
        shade(times(legs, 0.35)), shade(times(legs, 0.35)), 1, 0.1, 0.03, fineDetail);
    }
    /* the folds of its throat */
    tint(times(legs, 0.6));
    for (let k = 0; k < 4; k++) strip(neck, 0.5 + k * 0.6, 0.56 + k * 0.6, 0.62 + k * 0.6, 1, 2.2, 86 + k, 1, 0.014,
      fineDetail * 0.5, 0.6, 0, 1);
  }
  /* THE SHELL: dark all over, its rim turned out a little, and on it the shields, each paler in its middle, so
     that the dark between them stays as their edges */
  tint(times(horn, 0.62));
  core(shell, 0.6, 3.5, 6.4, 1.02, 90, 0.8);
  /* what fills it, for an eye that looks along it and has the strips as slivers */
  fill(-0.05, 0.43, 0.4, 0.25, 0.33, 89, 0.85);
  for (let k = -5; k <= 5; k++)
    for (const [from, to] of [[0.15, 3.7], [3.3, 6.85]])
      strip(shell, from, (from + to) / 2, to, k * 0.42 - 0.25, k * 0.42 + 0.25, 100 + k + (from > 1 ? 20 : 0), 1, 0.02,
        1, 1.1);
  cap(shell, 4.2, 122, 1, 0.012, 1);
  cap(shell, 3, 126, 0.95, 0.012, 1);
  cap(shell, 6.2, 114, 1, 0.02, 1);
  cap(shell, 0.8, 118, 0.95, 0.02, 1);
  if (midDetail > 0)
    SHIELDS.forEach(([from, to, middle, half], k) => {
      for (const side of middle ? [-1, 1] : [1]) {
        const tone = lerp(0.88, 1.14, hash(own, 130 + k + side * 10)),
          mid = (from + to) / 2,
          reach = (to - from) / 2;
        tint(times(horn, tone));
        for (const [k2, off] of [[0, -0.26], [1, 0.26]])
          strip(shell, mid - reach * 0.84, mid, mid + reach * 0.84, middle * side + half * (off - 0.3),
            middle * side + half * (off + 0.3), 130 + k * 5 + k2 + (side > 0 ? 60 : 0), 1.02, 0.034,
            midDetail, 1.05);
        /* the light old middle of the shield, worn, with lichen on it */
        tint(mix3(times(horn, 1.75), [0.36, 0.38, 0.24], 0.35 * hash(own, 170 + k)));
        strip(shell, mid - reach * 0.42, mid, mid + reach * 0.4, middle * side - half * 0.24,
          middle * side + half * 0.24, 133 + k * 5 + (side > 0 ? 60 : 0), tone, 0.045,
          midDetail * 0.8, 1, 0, 1);
      }
    });
  /* the rim */
  tint(times(horn, 0.95));
  for (const side of [-1, 1])
    for (let k = 0; k < 4; k++) strip(shell, 0.5 + k * 1.5, 1.2 + k * 1.5, 1.92 + k * 1.5, side * 1.62 - 0.17,
      side * 1.62 + 0.17, 250 + k + side * 5, 0.98, 0.04, 1, 1.1);
}

/* =====================================================================
   A BIRD THAT STANDS ON THE ROCK: a booby, a flightless cormorant,
     a frigatebird on its bush. size: how high it stands; all shares are
   of that. Its colours are named with the kind: col its back and wings, under its breast and belly, head, bill, feet
   ===================================================================== */
const stand = {look: 0, step: 0, sky: 0, preen: 0, flap: 0};
function perched(layer, animal, def, time, share, sunlight) {
  const size = def.size * animal.s;
  take(animal, size, size * 0.5, share, sunlight, layer, [0.012, 0.022, 0.03, 0.055]);
  const {midDetail, fineDetail} = detail,
    {look, step, sky, preen, flap} = stand,
    side = clamp(view.beside / 0.3, -1, 1),
    facing = view.ahead,
    sits = def.folk === 'pouch' ? 1 : 0,
    back = shade(def.col, 0.92),
    backLight = shade(def.col2 || times(def.col, 1.5), 1.02),
    front = shade(def.under, 1.02),
    frontLow = shade(def.under, 0.78),
    crown = shade(def.head || def.col, 1),
    /* rocking from foot to foot as it steps */
    sway = 0.035 * Math.sign(step) * Math.min(1, Math.abs(step) * 2),
    drop = -0.17 * sits;
  roll += sway;
  /* the legs and the large webbed feet */
  for (const leg of [-1, 1]) {
    const lifts = Math.max(0, step * leg) * 0.2,
      colour = shade(def.feet, 1.1),
      out = leg * (0.085 + 0.05 * lifts * 5 * 0.2);
    if (sits) break;
    index = 1 + leg;
    stroke1(0, 0.32, leg * 0.07, 0.03 + lifts * 0.4, 0.17 + lifts, out, 0.01 + lifts * 0.5, 0.03 + lifts, out, 0.05,
      colour, colour, 0, 0.15, 0.005 + 0.02 * leg * side, 1);
    for (const toe of [-1, 0, 1]) {
      index = 5 + leg * 4 + toe;
      stroke1(-0.02 + lifts * 0.5, 0.03 + lifts, out, 0.07 + lifts * 0.6, 0.028 + lifts * 1.25, out + toe * 0.03,
        0.16 + lifts * 0.6, 0.012 + lifts * 1.4, out + toe * 0.06, 0.065, colour, times(colour, 0.9), 0, 0.1,
        0.02 + 0.012 * leg * side, toe ? midDetail : 1);
    }
  }
  /* the long tail, the body, and the pale breast that shows from before and below */
  index = 14;
  stroke1(-0.12, 0.36 + drop, 0, -0.32, 0.22 + drop + 0.12 * sky, 0, -0.5, 0.1 + drop + 0.36 * sky, 0, 0.11, back,
    times(back, 0.85), 0, 0.2, -0.01, 1);
  index = 15;
  stroke1(-0.24, 0.27 + drop, 0, 0, 0.45 + drop, 0, 0.13, 0.7 + drop, 0, 0.34, def.white ? frontLow : back,
    def.white ? front : backLight, 2, 0.1, 0, 1);
  index = 16;
  stroke1(-0.1, 0.26 + drop, 0, 0.09, 0.42 + drop, 0, 0.15, 0.68 + drop, 0, 0.27, frontLow, front, 2, 0.1,
    0.03 + 0.17 * smooth(-0.3, 0.6, facing), 1);
  /* the neck and the head; pointing to the sky it stretches, preening it turns back over the wing */
  const headA = 0.17 - 0.03 * sky - 0.17 * Math.abs(preen),
    headU = 0.9 + drop + 0.07 * sky - 0.12 * Math.abs(preen),
    headS = 0.13 * preen,
    gaze = look + preen * 2,
    billUp = 1.25 * sky - 0.12 - 0.7 * Math.abs(preen),
    outA = Math.cos(gaze) * Math.cos(billUp),
    outU = Math.sin(billUp),
    outS = Math.sin(gaze) * Math.cos(billUp);
  index = 17;
  stroke1(0.08, 0.6 + drop, 0, lerp(0.1, headA, 0.6), 0.76 + drop, headS * 0.5, headA, headU, headS, 0.155,
    def.white ? front : crown, crown, 0, 0.12, 0.035, 1);
  index = 18;
  stroke1(headA - outA * 0.08, headU - outU * 0.08, headS - outS * 0.08, headA, headU + 0.012, headS,
    headA + outA * 0.09, headU + outU * 0.09, headS + outS * 0.09, 0.145, crown, times(crown, 1.08), 2, 0.1, 0.05, 1);
  const bill = shade(def.bill, 1.05),
    long = def.beak || 0.24;
  index = 19;
  stroke1(headA + outA * 0.055, headU + outU * 0.055 - 0.005, headS + outS * 0.055, headA + outA * long * 0.62,
    headU + outU * long * 0.62 - 0.008, headS + outS * long * 0.62, headA + outA * (long + 0.05),
    headU + outU * (long + 0.05) - (def.hook ? 0.03 : 0.012), headS + outS * (long + 0.05), 0.066, bill, bill, 1, 0.1,
      0.06, smooth(0.004, 0.009, share));
  if (def.mask && midDetail > 0) {
    index = 20;
    const dark = shade(def.mask, 1);
    stroke1(headA + outA * 0.03, headU + outU * 0.03 - 0.03, headS + outS * 0.03, headA + outA * 0.07,
      headU + outU * 0.07 - 0.005, headS + outS * 0.07, headA + outA * 0.1, headU + outU * 0.1 + 0.02,
      headS + outS * 0.1,
      0.055, dark, dark, 0, 0.1, 0.066, midDetail);
  }
  /* the red pouch of a frigatebird, blown up under its bill like a balloon, and trembling */
  if (sits) {
    const red = shade(def.pouch, 1.1),
      full = 0.3 * (1 + 0.03 * Math.sin(time * 9 + animal.seed * 20) * smooth(0.5, 1,
        Math.sin(time * 0.3 + animal.seed * 40)));
    index = 21;
    stroke1(headA + 0.02, headU - 0.03, 0, headA + 0.1, headU - 0.2, 0, headA + 0.06, headU - 0.4, 0, full, times(red,
      0.8), red, 2, 0.05, 0.06 + 0.06 * smooth(-0.2, 0.6, facing), 1);
    index = 22;
    stroke1(headA + 0.08, headU - 0.1, 0, headA + 0.14, headU - 0.18, 0, headA + 0.13, headU - 0.27, 0, full * 0.34,
      times(red, 1.6), times(red, 1.3), 1, 0.4, 0.1 + 0.05 * smooth(-0.2, 0.6, facing), midDetail);
  }
  if (fineDetail > 0 || midDetail > 0)
    for (const eye of [-1, 1]) {
      const eyeS = headS + eye * 0.045 * Math.cos(gaze),
        eyeA = headA + outA * 0.035 - eye * 0.045 * Math.sin(gaze),
        ringed = shade(def.eye || [0.85, 0.75, 0.3], 1.1),
        dark = shade([0.02, 0.02, 0.02]);
      if (eye * (view.beside * Math.cos(gaze) - view.ahead * Math.sin(gaze)) < -0.1) continue;
      index = 24 + eye;
      stroke1(eyeA - 0.014, headU + 0.012, eyeS, eyeA, headU + 0.014, eyeS, eyeA + 0.014, headU + 0.012, eyeS, 0.034,
        ringed, ringed, 2, 0.1, 0.075, fineDetail);
      stroke1(eyeA - 0.007, headU + 0.012, eyeS, eyeA, headU + 0.013, eyeS, eyeA + 0.007, headU + 0.012, eyeS, 0.017,
        dark, dark, 2, 0.1, 0.082, fineDetail);
    }
  /* the wings: folded, long and pointed, along its sides; at the height of its dance they are turned up and out
     behind it. A cormorant that cannot fly holds its two rags out to dry */
  const stub = def.folk === 'stub' ? 1 : 0;
  for (const wing of [-1, 1]) {
    const near = 0.5 + 0.5 * wing * side,
      dark = mix3(times(back, 0.82), backLight, 0.45 * near),
      out = Math.max(sky, stub ? flap : 0),
      tipA = lerp(lerp(-0.4, -0.2, stub), stub ? -0.1 : -0.3, out),
      tipU = lerp(lerp(0.2, 0.4, stub), stub ? 0.5 : 0.95, out) + drop,
      tipS = wing * lerp(0.05, stub ? 0.4 : 0.42, out);
    index = 30 + wing * 3;
    stroke1(0.1, 0.62 + drop, wing * 0.13, lerp(-0.1, -0.08, out), lerp(0.46, 0.62, out) + drop, wing * lerp(0.17, 0.27,
      out), tipA, tipU, tipS, lerp(0.19, 0.17, out), dark, times(dark, 0.85), 0, 0.2,
      0.02 + 0.1 * near, 1);
    index = 31 + wing * 3;
    stroke1(0.06, 0.58 + drop, wing * 0.14, lerp(-0.12, -0.1, out), lerp(0.4, 0.58, out) + drop, wing * lerp(0.18, 0.28,
      out), lerp(-0.34, tipA, out), lerp(0.24, tipU - 0.06, out) + drop * (1 - out), tipS, 0.07,
      times(def.white ? backLight : dark, 1.25), dark, 1, 0.4, 0.03 + 0.1 * near, midDetail * near);
  }
  /* the streaks on a blue-footed booby's head and neck */
  if (def.streak && fineDetail > 0)
    for (let k = 0; k < 7; k++) {
      const at = k / 6,
        aside = 0.05 * (hash(animal.seed, 200 + k) - 0.5) * 2;
      index = 50 + k;
      const pale = shade(def.streak, 1.05);
      stroke1(lerp(headA - 0.03, 0.08, at), lerp(headU + 0.05, 0.64 + drop, at), headS + aside, lerp(headA - 0.035,
        0.07, at), lerp(headU + 0.02, 0.61 + drop, at), headS + aside,
        lerp(headA - 0.04, 0.06, at), lerp(headU - 0.02, 0.57 + drop, at), headS + aside, 0.02, pale, pale, 1, 0.3,
          0.085, fineDetail * 0.8);
    }
  function stroke1(a0, u0, s0, a1, u1, s1, a2, u2, s2, width, ...rest) {
    stroke(a0 * size, u0 * size, s0 * size, a1 * size, u1 * size, s1 * size, a2 * size, u2 * size, s2 * size,
      width * size, ...rest);
  }
}
/* =====================================================================
   A PUFFIN before its burrow: upright and stout, all head and breast. What makes it one is the head: a pale round face on
     black, and a bill as deep as the face is, laid on in bands from slate to orange. size: how high it stands. A pair rub
     their bills together, their heads going quickly from side to side
   ===================================================================== */
const BILL_BANDS = [
  /* how far out along the bill, how high above and below its middle, how broad, the colour */
  [0.135, 0.12, 0.13, 0.065, [0.2, 0.25, 0.32]], [0.168, 0.113, 0.12, 0.034, [0.86, 0.7, 0.32]], [0.205, 0.096, 0.095, 0.065, null],
  [0.25, 0.066, 0.058, 0.056, null], [0.286, 0.026, 0.02, 0.04, null]
];
function puffin(layer, animal, def, time, share, sunlight) {
  const size = def.size * animal.s;
  take(animal, size, size * 0.5, share, sunlight, layer, [0.01, 0.018, 0.024, 0.045]);
  const {midDetail, fineDetail} = detail,
    {look, preen, sky} = stand,
    side = clamp(view.beside / 0.3, -1, 1),
    before = smooth(-0.35, 0.55, view.ahead),
    back = shade([0.05, 0.05, 0.056], 1),
    sheen = shade([0.12, 0.12, 0.135], 1.1),
    breast = shade(def.under, 1.03),
    low = shade(def.under, 0.74),
    face = shade(def.head, 1.12),
    feet = shade(def.feet, 1.08);
  /* it turns its weight from one foot to the other */
  roll += 0.03 * Math.sin(time * 0.7 + animal.seed * 40);
  for (const leg of [-1, 1]) {
    index = 2 + leg;
    part(-0.02, 0.2, leg * 0.09, 0.01, 0.1, leg * 0.1, 0.02, 0.03, leg * 0.105, 0.055, feet, feet, 0, 0.1, 0.01, 1);
    for (const toe of [-1, 0, 1]) {
      index = 6 + leg * 3 + toe;
      part(0, 0.035, leg * 0.105, 0.08, 0.03, leg * 0.11 + toe * 0.035, 0.17, 0.012, leg * 0.115 + toe * 0.07, 0.06, feet, times(feet, 0.88), 0, 0.1,
        0.02, toe ? midDetail : 1);
    }
  }
  /* the tail, the black back, and the white of the breast and the belly, which goes round to its sides */
  index = 12;
  part(-0.12, 0.27, 0, -0.2, 0.19, 0, -0.29, 0.13, 0, 0.13, back, back, 0, 0.15, -0.01, 1);
  index = 13;
  part(-0.13, 0.17, 0, -0.05, 0.42, 0, 0.0, 0.74, 0, 0.42, back, sheen, 2, 0.08, 0, 1);
  index = 14;
  part(-0.02, 0.13, 0, 0.09, 0.36, 0, 0.07, 0.68, 0, 0.35, low, breast, 2, 0.08, 0.03 + 0.17 * before, smooth(-0.75, -0.3, view.ahead));
  index = 15;
  part(-0.05, 0.16, 0, 0.015, 0.25, 0, 0.09, 0.3, 0, 0.2, low, breast, 0, 0.1, 0.034 + 0.16 * before, smooth(-0.75, -0.3, view.ahead));
  /* the head on its thick black neck */
  const tucked = Math.abs(preen),
    headA = 0.055 - 0.13 * tucked,
    headU = 0.83 - 0.13 * tucked,
    headS = 0.1 * preen,
    gaze = look + preen * 2.1,
    down = -0.08 - 0.6 * tucked + 0.35 * sky,
    outA = Math.cos(gaze) * Math.cos(down),
    outU = Math.sin(down),
    outS = Math.sin(gaze) * Math.cos(down),
    /* across the head, to its own right */
    sideA = -Math.sin(gaze),
    sideS = Math.cos(gaze),
    toEye = sideA * view.ahead + sideS * view.beside,
    ahead = outA * view.ahead + outS * view.beside,
    head = (out, up, aside) => [headA + outA * out + sideA * aside, headU + outU * out + up, headS + outS * out + sideS * aside];
  index = 16;
  part(-0.03, 0.56, 0, 0.02, 0.68, headS * 0.4, headA, headU - 0.03, headS, 0.29, back, back, 0, 0.08, 0.055, 1);
  index = 17;
  part(...head(-0.13, 0.0, 0), ...head(-0.01, 0.035, 0), ...head(0.1, 0.01, 0), 0.27, back, sheen, 2, 0.06, 0.06, 1);
  /* the pale face, on the side the eye sees; from before a half to each side of the bill */
  for (const cheek of [-1, 1]) {
    const shown = smooth(-0.28, 0.12, toEye * cheek + 0.34 * Math.max(0, ahead)) * smooth(-0.8, -0.3, ahead),
      wide = lerp(0.12, 0.2, Math.abs(toEye));
    index = 19 + cheek;
    part(...head(-0.075, -0.035, cheek * 0.1), ...head(0.02, -0.005, cheek * 0.105), ...head(0.115, -0.015, cheek * 0.055), wide, face, times(face, 1.05), 2,
      0.06, 0.12, shown);
    /* the eye, with the dark line that makes it look sad */
    const dark = shade([0.03, 0.03, 0.035], 1);
    index = 22 + cheek;
    part(...head(0.045, 0.04, cheek * 0.1), ...head(0.056, 0.03, cheek * 0.1), ...head(0.07, 0.025, cheek * 0.095), 0.04, dark, dark, 2, 0.05, 0.15,
      shown * midDetail);
    index = 26 + cheek;
    part(...head(-0.02, 0.0, cheek * 0.112), ...head(0.01, 0.022, cheek * 0.11), ...head(0.045, 0.032, cheek * 0.105), 0.013, dark, dark, 1, 0.1, 0.14,
      shown * fineDetail);
  }
  /* the bill, band by band */
  BILL_BANDS.forEach(([out, above, below, wide, own], k) => {
    const colour = shade(own || def.bill, 1.12 - 0.05 * (k % 2));
    index = 30 + k;
    part(...head(out, -0.018 + above, 0), ...head(out + 0.012, -0.02, 0), ...head(out - 0.004, -0.022 - below, 0), wide, colour, times(colour, 0.94), 0, 0.05,
      0.115 + 0.012 * k * Math.max(0, ahead), k === 1 ? midDetail : 1);
  });
  /* the wings, short, folded along its sides; now and then it stretches them and whirs */
  const whirs = stand.flap,
    beat = Math.sin(time * 19 + animal.seed * 9);
  for (const wing of [-1, 1]) {
    const near = 0.5 + 0.5 * wing * side;
    index = 40 + wing;
    part(0.0, 0.64, wing * 0.17, lerp(-0.07, -0.03, whirs), lerp(0.42, 0.64 + 0.1 * beat, whirs), wing * lerp(0.21, 0.36, whirs), lerp(-0.2, -0.08, whirs),
      lerp(0.2, 0.6 + 0.24 * beat, whirs), wing * lerp(0.09, 0.56, whirs), 0.16, mix3(back, sheen, near), back, 2, 0.1, 0.02 + 0.09 * near, 1);
  }
  function part(a0, u0, s0, a1, u1, s1, a2, u2, s2, width, ...rest) {
    stroke(a0 * size, u0 * size, s0 * size, a1 * size, u1 * size, s1 * size, a2 * size, u2 * size, s2 * size, width * size, ...rest);
  }
}

/* WHAT A STANDING BIRD DOES. Two that stand face to face dance: he lifts one bright foot and then the other, high
   and slowly, and then points his bill, his tail and his wings to the sky */
function idles(animal, def, time) {
  const own = animal.seed,
    long = lerp(5, 11, hash(own, 20)),
    clock = time / long + hash(own, 21) * 9,
    k = Math.floor(clock),
    at = clock - k,
    luck = (i, spell = k) => hash((own + spell * 0.61803) % 1, i),
    acts = smooth(0.08, 0.08 + 0.8 / long, at) * (1 - smooth(0.92 - 0.8 / long, 0.92, at));
  stand.look = lerp(luck(22, k - 1) - 0.5, luck(22) - 0.5, smooth(0, 0.7 / long, at)) * 2.2;
  stand.preen = luck(23) < 0.18 ? acts * (luck(24) < 0.5 ? -1 : 1) : 0;
  stand.step = stand.sky = 0;
  stand.flap = luck(25) < 0.45 ? acts : 0;
  if (def.folk === 'puffin') {
    stand.flap = luck(25) < 0.2 ? acts * smooth(0.3, 0.36, at) * (1 - smooth(0.5, 0.56, at)) : 0;
    if (animal.dances && !dark()) {
      const since = (time + own * 97) % 21,
        rubs = smooth(0, 0.8, since) * (1 - smooth(6, 6.8, since));
      stand.look = stand.look * (1 - rubs) + rubs * 0.42 * Math.sin((since * TAU) / 0.55) * (animal.mate ? 1 : -1);
      stand.preen *= 1 - rubs;
    }
    return;
  }
  if (animal.dances && !dark()) {
    /* the two of a pair share their dice: she answers when he has done */
    const round = 26,
      since = ((time + own * 97 + (animal.mate ? 13 : 0)) % round),
      dance = smooth(0, 1, since) * (1 - smooth(12, 13, since));
    stand.look *= 1 - dance;
    stand.preen *= 1 - dance;
    const steps = dance * (1 - smooth(6.6, 7.2, since));
    stand.step = steps * Math.sin((since * TAU) / 2.3) ** 3;
    stand.sky = smooth(7.4, 8.4, since) * (1 - smooth(10.6, 11.6, since));
  }
}

/* =====================================================================
   A GROUP OF THEM
   ===================================================================== */
export function paintIslanders(group, def, time, tools) {
  if (DIVED) return;
  birth = tools.birth;
  opacity = tools.opacity;
  group.g.hauled.forEach(([x, z, y, h, own, mate], i) => {
    const animal = group.list[i];
    if (!animal) return;
    if (animal.lain !== group.g) settle(group, animal, def, x, y, z, h, own, mate, i);
    const long = def.size * animal.s;
    if (animal.way && (def.folk === 'tortoise' || !dark())) {
      if (def.folk === 'tortoise') roams(animal, time);
      else {
        basks(animal, time);
        goes(animal, time);
      }
    } else if (def.folk === 'iguana' || def.folk === 'landiguana') basks(animal, time);
    else idles(animal, def, time);
    if (!tools.visible(animal.x, animal.y + long * 0.3, animal.z, 420)) return;
    const dist = Math.hypot(cam.x - animal.x, cam.y - animal.y, cam.z - animal.z),
      share = (long * tools.scale) / dist;
    tools.mark(animal.x, animal.y, animal.z, long, long * 0.4);
    if (animal.sun === undefined || animal.way || tools.day) animal.sun = animal.sv = tools.shadeAt(animal.x, animal.z);
    const dry = !animal.way || animal.y > SEA + 0.05;
    if (def.folk === 'tortoise') {
      if (dist < 160) tools.shadow(animal, long * 0.95, long * 0.62);
      tortoise(tools.bodyLayer, animal, def, time, share, animal.sun);
    } else if (def.folk === 'iguana' || def.folk === 'landiguana') {
      if (dist < 70 && dry) tools.shadow(animal, long * 0.5, long * 0.16);
      iguana(tools.bodyLayer, animal, def, time, share, animal.sun);
    } else if (def.folk === 'sugarbird') sugarbird(tools.bodyLayer, animal, def, time, share, animal.sun, {birth, opacity});
    else if (def.folk === 'puffin') {
      if (dist < 60) tools.shadow(animal, long * 0.42, long);
      puffin(tools.bodyLayer, animal, def, time, share, animal.sun);
    } else {
      if (dist < 90 && def.folk !== 'pouch') tools.shadow(animal, long * 0.36, long);
      perched(tools.bodyLayer, animal, def, time, share, animal.sun);
    }
  });
}
function settle(group, animal, def, x, y, z, h, own, mate, i) {
  Object.assign(animal, {
    x, y, z, h, seed: (own + i * 0.317) % 1, lain: group.g, s: lerp(0.8, 1.08, hash(own, 1)), sun: undefined, sx: 1e9,
      sz: 0, way: null, far: undefined, pitch: 0, roll: 0,
    curl: hash(own, 2) * 2 - 1, mate, dances: false
  });
  animal.long = def.size * animal.s;
  if (def.folk === 'iguana' || def.folk === 'landiguana') {
    /* faces to the sun, all of them, more or less */
    if (def.folk === 'iguana') animal.h = Math.atan2(SUNH[2], SUNH[0]) + (hash(own, 4) - 0.5) * 1.1;
    animal.h0 = animal.h;
    lean(animal, animal.long * 0.2, animal.long * 0.12);
    if (def.folk === 'iguana' && hash(own, 5) < 0.16) animal.way = downTo(x, z, own);
  } else if (def.folk === 'tortoise') {
    /* a round of its own through the meadow, as wide as the ground allows */
    for (let r = lerp(5, 10, hash(own, 6)); r > 1.6 && !animal.way; r *= 0.8) {
      const way = {x, z, r, side: hash(own, 7) < 0.5 ? 1 : -1, wave: h};
      let fits = true;
      for (let k = 0; k < 24 && fits; k++) {
        ringPlace(way, (k / 24) * TAU * r);
        const at = heightAt(here.x, here.z);
        fits = at > SEA + 0.4 && Math.abs(at - heightAt(here.x + 1, here.z)) < 0.28 && Math.abs(at - heightAt(here.x,
          here.z + 1)) < 0.28;
      }
      if (fits || r < 2.1) animal.way = way;
    }
  } else {
    /* the strokes of the ground lie a little over it, and would hide its feet */
    if (def.folk !== 'pouch') animal.y += 0.045;
    if (mate || (group.g.hauled[i + 1] && group.g.hauled[i + 1][5])) {
      animal.seed = own;
      animal.dances = true;
    }
  }
}
