// THE ALLIGATOR. It does nothing nearly all the time, and that is what it is known by: a long low back on the bank in
// the
// sun, its tail laid in a curve, its mouth now and then open to cool; or on the water a flat head, the bumps of the
// eyes and a dotted line of back and tail behind them, that hangs there, and then goes, without a ripple in front.
// One body serves both (body, in tubes: tubes.js): on the water it lies so deep that only the top of it is out, and
// the shader cuts it there (FLOAT). All sizes are in shares of its length, from the tip of the snout to that of the
// tail.
// Which of a group lie on the bank is settled when the world begins, and stays: none walks.
import {TAU, SEA, lerp, smooth, times, mix3} from '../world/world.js';
import {put} from '../paint/brush.js';
import {heightAt, lit, LIGHT, SUNH, cam} from '../paint/paint.js';
import {makeTube, begin, onTube, ringAt, onRing, spot, strip, column, fill, core, cap, mark, tint,
  hash} from './tubes.js';

const random = Math.random,
  PI = Math.PI,
  between = (a, b) => a + (b - a) * random(),
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  FULL_LIGHT = [1, 1, 1];

/* PACE: how fast it swims when it goes somewhere (m/s), BEAT: how much of its length it gains on one wave of its tail;
   DEEP: how much of it lies under water when it floats */
export const PACE = 0.55,
  BEAT = 0.42;
const DEEP = 0.056,
  TURN = 0.22;
export const isGator = def => !!def.gator;
export const gatorTall = 0.1;

/* THE PLACE AND WHAT IT DOES. In the water a few minutes in one place, then slowly to another */
const canFloat = (x, z) => heightAt(x, z) < SEA - 0.3;
function settle(group, animal, def) {
  const length = def.size * animal.s;
  animal.v = animal.v1 = animal.w = 0;
  animal.beat = random();
  animal.bend = between(-1, 1);
  animal.gape = 0;
  animal.wave = 0;
  animal.st = 0;
  animal.t = between(5, 40);
  animal.gapes = random() < 0.4 ? 1 : 0;
  animal.basks = group.show ? heightAt(animal.x, animal.z) > SEA : false;
  if (!group.show && hash(animal.seed, 3) < 0.55)
    for (let tries = 0; tries < 160 && !animal.basks; tries++) {
      const angle = random() * TAU,
        off = 34 * Math.sqrt(random()),
        x = animal.x + Math.cos(angle) * off,
        z = animal.z + Math.sin(angle) * off,
        way = random() * TAU,
        ends = [0.45, 0.2, -0.2, -0.45].map(share => heightAt(x + Math.cos(way) * length * share,
          z + Math.sin(way) * length * share) - SEA);
      /* the whole of it on the bank, level, and the water no further off than twice its length */
      if (Math.min(...ends) < 0.04 || Math.max(...ends) > 0.85 ||
        Math.max(...ends) - Math.min(...ends) > 0.07 * length) continue;
      let near = false;
      for (let k = 0; k < 8; k++)
        if (heightAt(x + Math.cos((k * TAU) / 8) * length * 1.6,
          z + Math.sin((k * TAU) / 8) * length * 1.6) < SEA - 0.1) near = true;
      if (!near || group.list.some(other => other !== animal && other.basks && Math.hypot(other.x - x,
        other.z - z) < length * 0.8)) continue;
      animal.x = x;
      animal.z = z;
      animal.h = way;
      animal.basks = true;
    }
  animal.by = animal.y = animal.basks ? heightAt(animal.x, animal.z) : SEA;
}
export function idle(group, animal, def, dt) {
  if (animal.v === undefined) settle(group, animal, def);
  const length = def.size * animal.s;
  animal.t -= dt;
  if (animal.basks) {
    /* it slopes as the bank does */
    const cos = Math.cos(animal.h) * length * 0.3,
      sin = Math.sin(animal.h) * length * 0.3;
    animal.slope = (heightAt(animal.x + cos, animal.z + sin) - heightAt(animal.x - cos,
      animal.z - sin)) / (0.6 * length);
    if (animal.t <= 0) {
      animal.gapes = animal.gapes ? 0 : 1;
      animal.t = between(40, 120);
    }
    animal.gape += (animal.gapes - animal.gape) * Math.min(1, dt * 0.5);
    return;
  }
  let want = 0,
    turn = 0;
  if (animal.st) {
    const toX = animal.targetX - animal.x,
      toZ = animal.targetZ - animal.z,
      far = Math.hypot(toX, toZ),
      off = Math.atan2(toZ, toX) - animal.h,
      need = Math.atan2(Math.sin(off), Math.cos(off)),
      ahead = length * 0.7 + animal.v * 2.5;
    if (far < length * 0.5 || animal.t < -90 || !canFloat(animal.x + Math.cos(animal.h) * ahead,
      animal.z + Math.sin(animal.h) * ahead)) {
      animal.st = 0;
      animal.t = between(30, 110);
    } else {
      want = PACE * animal.brisk * lerp(0.35, 1, smooth(0.2, 0.9, Math.cos(need))) * Math.min(1,
        0.25 + far / (3 * length));
      turn = clamp(need * 0.5, -TURN, TURN) * smooth(0.02, 0.25, animal.v);
    }
  } else if (animal.t <= 0) {
    animal.t = 6;
    for (let tries = 0; tries < 12 && !animal.st; tries++) {
      const angle = animal.h + between(-1.3, 1.3),
        way = between(5, 20);
      let clear = true;
      for (let k = 1; k <= 5; k++) clear = clear && canFloat(animal.x + (Math.cos(angle) * way * k) / 5,
        animal.z + (Math.sin(angle) * way * k) / 5);
      if (!clear) continue;
      animal.targetX = animal.x + Math.cos(angle) * way;
      animal.targetZ = animal.z + Math.sin(angle) * way;
      animal.brisk = between(0.55, 1.1);
      animal.st = 1;
      animal.t = 0;
    }
  }
  const slow = Math.min(1, dt * 0.9);
  animal.v1 += (want - animal.v1) * slow;
  animal.v += (animal.v1 - animal.v) * slow;
  animal.w += (turn - animal.w) * Math.min(1, dt * 0.8);
  animal.h += animal.w * dt;
  animal.x += Math.cos(animal.h) * animal.v * dt;
  animal.z += Math.sin(animal.h) * animal.v * dt;
  animal.beat += (animal.v * dt) / (BEAT * length);
  animal.wave = smooth(0.03, 0.35, animal.v);
}

/* A STROKE of it: along, up, to its right, in metres; push brings it toward the eye by that share of its length */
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
  slope = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0;
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, push, share) {
  const x = originX + toEyeX * push,
    y = originY + toEyeY * push,
    z = originZ + toEyeZ * push;
  put(
    layer, x + aheadX * along0 - aheadZ * side0, y + up0 + slope * along0, z + aheadZ * along0 + aheadX * side0,
    x + aheadX * along1 - aheadZ * side1, y + up1 + slope * along1, z + aheadZ * along1 + aheadX * side1,
    x + aheadX * along2 - aheadZ * side2, y + up2 + slope * along2, z + aheadZ * along2 + aheadX * side2, width, c1, c2,
    shape, birth, dry, opacity * share, (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}
const HAND = {stroke, ink: index => (strokeIndex = index)},
  view = {ahead: 0, over: 0, beside: 1, sunAlong: 0, sunSide: 0},
  detail = {bodyDetail: 0, fineDetail: 0};

/* THE FORM: knots of [along, how high its middle, half its height, half its breadth]. The trunk is flat and broad, the
   tail as long as all the rest, deep and thin; the skull a wedge, its snout broad and round at the end */
const TRUNK = makeTube([
    [0.29, 0.052, 0.027, 0.036], [0.21, 0.052, 0.036, 0.052], [0.11, 0.054, 0.046, 0.075], [0.0, 0.054, 0.048, 0.078],
      [-0.12, 0.047, 0.04, 0.044]
  ]),
  TAIL = makeTube([
    [-0.05, 0.052, 0.043, 0.062], [-0.16, 0.043, 0.038, 0.038], [-0.27, 0.034, 0.031, 0.022],
      [-0.38, 0.024, 0.021, 0.013], [-0.5, 0.012, 0.009, 0.006]
  ]),
  SKULL = makeTube([
    [0.27, 0.06, 0.022, 0.042], [0.335, 0.062, 0.021, 0.045], [0.4, 0.053, 0.013, 0.034], [0.45, 0.049, 0.011, 0.033],
      [0.5, 0.047, 0.009, 0.026]
  ]),
  JAW = makeTube([[0.24, 0.036, 0.018, 0.04], [0.37, 0.03, 0.012, 0.036], [0.45, 0.031, 0.01, 0.031],
    [0.492, 0.033, 0.006, 0.022]]);
const skullUp = Float64Array.from(SKULL.up);
/* its hide is near black when wet, and dries to grey; the crests of the tail are the darkest */
const LEGS = [[0.17, 0.052, 1], [-0.055, 0.056, -1]];

export function gator(strokes, waterStrokes, baseOpacity, born, animal, def, time) {
  const length = def.size * animal.s,
    floats = !animal.basks,
    vx = cam.x - animal.x,
    vy = cam.y - animal.by - length * 0.05,
    vz = cam.z - animal.z,
    dist = Math.hypot(vx, vy, vz) || 1,
    screenSize = ((length / dist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    shown = smooth(0.006, 0.011, screenSize);
  if (shown <= 0) return;
  layer = strokes;
  opacity = baseOpacity * shown;
  birth = born;
  strokeSeed = animal.seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  slope = floats ? 0 : animal.slope || 0;
  originX = animal.x;
  originZ = animal.z;
  /* it breathes: on the water that lifts it by a finger */
  const breath = Math.sin(time * 0.5 + animal.seed * 40);
  originY = floats ? SEA - DEEP * length + breath * 0.0022 * length : animal.by - 0.006 * length;
  toEyeX = (vx / dist) * length;
  toEyeY = (vy / dist) * length;
  toEyeZ = (vz / dist) * length;
  view.ahead = (aheadX * vx + aheadZ * vz) / dist;
  view.beside = (-aheadZ * vx + aheadX * vz) / dist;
  view.over = vy / dist;
  view.sunAlong = aheadX * SUNH[0] + aheadZ * SUNH[2];
  view.sunSide = -aheadZ * SUNH[0] + aheadX * SUNH[2];
  const body = (detail.bodyDetail = smooth(0.02, 0.04, screenSize)),
    fine = (detail.fineDetail = smooth(0.07, 0.13, screenSize)),
    large = smooth(0.16, 0.28, screenSize),
    light = lit(FULL_LIGHT, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], animal.sv, SEA + 0.4, 0.92),
    shade = (albedo, tone) => {
      const colour = [albedo[0] * light[0] * tone, albedo[1] * light[1] * tone, albedo[2] * light[2] * tone],
        shrink = Math.min(1, 1.2 / Math.max(colour[0], colour[1], colour[2], 1e-6));
      return times(colour, shrink);
    };
  const wet = def.col,
    dry = def.col2,
    hide = floats ? wet : mix3(wet, dry, 0.62),
    pale = def.belly;
  begin(animal, length, HAND, view, detail, shade);
  /* the tail: laid in a curve on the bank; in the water it waves, more toward its end */
  for (let k = 0; k < TAIL.n; k++) {
    const share = Math.max(0, (-0.05 - TAIL.along[k]) / 0.45);
    TAIL.side[k] = floats
      ? animal.wave * 0.075 * share * Math.sin(TAU * (animal.beat - share * 0.75)) + (1 - animal.wave) * animal.bend * 0.05 * share * share
      : animal.bend * 0.17 * share * share;
  }
  for (let k = 0; k < TRUNK.n; k++) TRUNK.side[k] = floats ? animal.wave * 0.008 * Math.sin(TAU * (animal.beat + 0.2) + k) : 0;
  /* the mouth open: the upper jaw goes up, hinged behind the eyes */
  const open = floats ? 0 : smooth(0, 1, animal.gape);
  for (let k = 0; k < SKULL.n; k++) SKULL.up[k] = skullUp[k] + open * Math.max(0, SKULL.along[k] - 0.3) * 0.34;

  /* THE BODY */
  tint(hide);
  if (!floats) {
    /* its legs lie out to the side, the elbow up, the foot flat on the ground */
    for (let i = 0; i < 4; i++) {
      const [along, out, way] = LEGS[i >> 1],
        side = i & 1 ? 1 : -1,
        far = side * view.beside < 0 ? 0.8 : 1,
        lift = far < 1 ? -0.01 : 0.012,
        forward = way * 0.035 + 0.012 * (hash(animal.seed, 20 + i) - 0.5),
        colour = shade(hide, 0.86 * far),
        elbowAlong = along - way * 0.028,
        elbowSide = side * (out + 0.05),
        footAlong = along + forward,
        footSide = side * (out + 0.066);
      strokeIndex = 60 + i * 6;
      mark(along, 0.05, side * out * 0.55, (along + elbowAlong) / 2, 0.052, side * (out + 0.02), elbowAlong, 0.03,
        elbowSide, 0.044, colour, colour, 2, 0.15,
        lift, 1);
      mark(elbowAlong, 0.036, elbowSide, (elbowAlong + footAlong) / 2, 0.02, side * (out + 0.06), footAlong, 0.01,
        footSide, 0.024, colour,
        times(colour, 0.9), 0, 0.15, lift, 1);
      for (let toe = 0; toe < 3; toe++)
        mark(footAlong - 0.006, 0.01, footSide, footAlong + 0.012, 0.009, footSide + side * 0.012 * (toe - 0.6),
          footAlong + 0.028, 0.004,
          footSide + side * 0.02 * (toe - 0.6), 0.008, colour, times(colour, 0.8), 1, 0.2, lift, fine);
    }
    /* the pale of its throat and belly, a line under its side */
    tint(mix3(hide, pale, 0.42));
    column(JAW, 0, 1.5, 3, 40, 0.92, 0, 1, 1.05, 0);
    cap(JAW, 2.6, 46, 0.9, 0.01, 1);
    if (open > 0.02) {
      /* the inside of the mouth */
      const pink = shade(def.mouth, 0.85);
      strokeIndex = 48;
      mark(0.3, 0.05, 0, 0.39, 0.048 + open * 0.01, 0, 0.48, 0.042 + open * 0.018, 0, 0.03 * open + 0.012, pink, pink,
        1, 0.1, 0.004, open);
    }
    tint(hide);
  }
  core(TRUNK, 0, 2, 4, 0.8, 1, 0.9);
  core(TAIL, 0, 1.3, 2.6, 0.7, 2, 0.88);
  column(TAIL, 0, 1.2, 2.4, 4, 0.95, 0, 1, 1.08, 0);
  column(TAIL, 2, 3, 4, 10, 0.92, 0, 1, 1.08, 1);
  column(TRUNK, 0, 2, 4.2, 16, 1, 0.004, 1, 1.06, 0);
  cap(TRUNK, 2, 22, 0.95, 0.004, 1);
  /* the skull: flat, the snout broad; from before one sees the round end of it */
  core(SKULL, 0, 2, 3.8, 0.8, 26, 0.92);
  column(SKULL, 0, 2, 4, 28, 1.04, 0.008, 1, 1.05, 0);
  cap(SKULL, 3.4, 34, 1, 0.012, 1);
  if (body <= 0) return;
  /* the bumps of the eyes, and that of the nostrils */
  const bump = shade(hide, 1.05),
    rise = open * 0.025;
  strokeIndex = 90;
  for (let side = -1; side <= 1; side += 2)
    mark(0.312, 0.079 + rise * 0.4, side * 0.022, 0.334, 0.084 + rise * 0.7, side * 0.022, 0.356, 0.077 + rise,
      side * 0.022, 0.017, bump, times(bump, 0.9), 2, 0.1, 0.012, body);
  mark(0.466, 0.055 + rise * 3, 0, 0.481, 0.058 + rise * 3, 0, 0.496, 0.053 + rise * 3, 0, 0.014, bump, bump, 2, 0.1,
    0.012, body);
  /* THE SCUTES: rows of keels down the back, that stand up as a crest, two on the tail and one at its end. They are what
     one sees of it on the water */
  const crest = shade(times(hide, 0.62), 1),
    edge = shade(mix3(hide, dry, 0.5), 1.12);
  for (let k = 0; k < 15; k++) {
    const u = k / 14,
      onTail = u > 0.46,
      along = lerp(0.22, -0.47, u),
      tube = onTail ? TAIL : TRUNK,
      at = onTail ? ((-0.05 - along) / 0.45) * 4 : ((0.29 - along) / 0.39) * 4,
      tall = (onTail ? lerp(0.03, 0.022, (u - 0.46) / 0.54) : 0.017) * lerp(0.85, 1.15, hash(animal.seed, 120 + k)),
      rows = u > 0.78 ? 1 : 2;
    for (let row = 0; row < rows; row++) {
      ringAt(tube, clamp(at, 0, 3.98));
      const round = rows === 1 ? 0 : (row ? 1 : -1) * (onTail ? 0.5 : 0.42);
      onRing(round, 0, 0.94);
      strokeIndex = 130 + k * 2 + row;
      mark(spot[0] + 0.018, spot[1] - 0.004, spot[2], spot[0] + 0.002, spot[1] + tall * 0.55, spot[2], spot[0] - 0.012,
        spot[1] + tall, spot[2], 0.021,
        row ? crest : times(crest, 1.12), k % 3 ? crest : edge, 1, 0.2, 0.014, body);
    }
  }
  if (fine > 0) {
    /* large on the picture: the line of the mouth with its curl, the eye, the bands of plates across the flank */
    const side = view.beside < 0 ? -1 : 1,
      beside = fine * smooth(0.25, 0.6, Math.abs(view.beside)),
      line = shade(times(hide, 0.35), 1);
    strokeIndex = 180;
    if (!floats) mark(0.29, 0.046, side * 0.044, 0.37, 0.043 + rise, side * 0.038, 0.47, 0.042 + rise * 3, side * 0.03,
      0.006, line, line, 0, 0.1, 0.02, beside);
    mark(0.33, 0.081 + rise * 0.7, side * 0.031, 0.336, 0.083 + rise * 0.7, side * 0.032, 0.342, 0.081 + rise * 0.7,
      side * 0.031, 0.006, shade(def.eye, 1), line, 2, 0, 0.022,
      beside);
    if (!floats)
      for (let k = 0; k < 9; k++) {
        const u = 0.5 + k * 0.36,
          band = shade(times(hide, k & 1 ? 0.78 : 1.2), side * view.sunSide > 0 ? 1.05 : 0.9);
        onTube(TRUNK, u, side * 0.75, 0);
        onTube(TRUNK, u + 0.05, side * 1.2, 3);
        onTube(TRUNK, u + 0.02, side * 1.7, 6);
        strokeIndex = 190 + k;
        mark(spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], 0.016, band, band, 1, 0.5,
          0.012, large * 0.8);
      }
  }
  if (floats && animal.v > 0.02) ripples(waterStrokes, animal, length, time);
}
/* what the water shows of one that swims: a thin line on each side, from its snout back, as wide apart as it is long */
function ripples(waterStrokes, animal, length, time) {
  const strength = smooth(0.03, 0.4, animal.v) * opacity,
    pale = mix3(LIGHT.sky[1], times(LIGHT.pale, 1), 0.25),
    y = SEA + 0.02;
  for (let side = -1; side <= 1; side += 2)
    for (let k = 0; k < 2; k++) {
      const from = lerp(0.46, 0.1, k),
        open = 0.03 + k * 0.05,
        long = 0.55 + 0.35 * k,
        place = (along, out) => [
          animal.x + (aheadX * along - aheadZ * out * side) * length, y,
            animal.z + (aheadZ * along + aheadX * out * side) * length
        ],
        p0 = place(from, open),
        p1 = place(from - long * 0.5, open + long * 0.12),
        p2 = place(from - long, open + long * 0.27);
      put(
        waterStrokes, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], 0.05 + 0.03 * k, pale, pale, 1,
          birth, 0.4,
        strength * (0.5 - 0.2 * k), (animal.seed + 0.37 * k + (side > 0 ? 0.19 : 0)) % 1
      );
    }
}
