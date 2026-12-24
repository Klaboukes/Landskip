// PROBOSCIS MONKEYS, as one meets them: a male and his females sit through the hours in a tall tree over the river, side
// by side on a bough, their hands on their knees, pot-bellied, their long white tails hanging straight down. Where they
// sit is in the world (perches in world.js: group.perch, with its boughs and its seats); here they are painted, and the
// bough under them. They look about, now and then one brings a leaf to its mouth, and the tails stir with the wind.
// fauna.js calls troop for a kind with `perched` in its line, in place of amble and beast (beasts.js).
// All sizes are in shares of the height it has as it sits (def.size), the bough under it at 0. The skin is painted by
// tubes.js, as that of the heavy animals.
import {TAU, lerp, smooth, times, mix3} from '../world/world.js';
import {gustAt} from '../world/wind.js';
import {put} from '../paint/brush.js';
import {lit, SUNH, WIND, cam} from '../paint/paint.js';
import {makeTube, begin, onTube, spot, strip, column, fill, core, mark, tint, hash} from './tubes.js';

const PI = Math.PI,
  FULL_LIGHT = [1, 1, 1],
  /* its body from the seat to the neck: the belly is the widest of it, and hangs out before it */
  TRUNK = [
    [-0.05, 0, 0.1, 0.12], [-0.01, 0.12, 0.175, 0.17], [0.045, 0.29, 0.205, 0.195], [0.02, 0.47, 0.155, 0.175], [0,
      0.6, 0.105, 0.14],
    [0.035, 0.775, 0.078, 0.088]
  ],
  /* its skull, from the nape to the muzzle: [along, up, half its height, half its breadth] */
  SKULL = [[-0.085, 0.02, 0.05, 0.05], [-0.05, 0.03, 0.095, 0.085], [0.01, 0.025, 0.105, 0.09], [0.06, -0.01, 0.085,
    0.074], [0.105, -0.045, 0.05, 0.055]],
  trunk = makeTube(TRUNK),
  skull = makeTube(SKULL),
  nose = makeTube([[0, 0, 0.022, 0.024], [0, 0, 0.032, 0.034], [0, 0, 0.041, 0.046], [0, 0, 0.026, 0.03]]),
  arm = makeTube([[0, 0, 0.056, 0.056], [0, 0, 0.042, 0.042], [0, 0, 0.036, 0.036]]),
  forearm = makeTube([[0, 0, 0.038, 0.038], [0, 0, 0.034, 0.034], [0, 0, 0.026, 0.026]]),
  thigh = makeTube([[0, 0, 0.09, 0.075], [0, 0, 0.078, 0.066], [0, 0, 0.052, 0.05]]),
  shin = makeTube([[0, 0, 0.05, 0.048], [0, 0, 0.04, 0.038], [0, 0, 0.028, 0.028]]),
  TAIL = 1.02,
  tail = makeTube([0.03, 0.028, 0.026, 0.026, 0.028, 0.022].map(half => [0, 0, half, half]));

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
/* a tube of three knots from one joint to the next, or in a line through a joint */
function limb(tube, from, to) {
  for (let k = 0; k < 3; k++) {
    tube.along[k] = lerp(from[0], to[0], k / 2);
    tube.up[k] = lerp(from[1], to[1], k / 2);
    tube.side[k] = lerp(from[2], to[2], k / 2);
  }
}

/* they take their places: the seats in the tree, instead of a place on the ground (fauna.js, settleIn) */
export function takeSeats(group) {
  group.perch = group.g.perch;
  group.list.forEach((animal, i) => {
    const seat = group.perch.seats[i % group.perch.seats.length];
    Object.assign(animal, {x: seat.x, y: seat.y, z: seat.z, h: seat.h, s: seat.s, male: seat.male, st: 0, g: 0});
  });
}

/* THE BOUGHS they sit on: from the trunk out and a little up, thinner to the end, where it goes up in twigs with some
   leaf. In four strokes and in the colours of a pale bark: it stands out from the shade under the crown */
const BARK = [0.4, 0.375, 0.32],
  LEAF = [0.12, 0.25, 0.07];
export function boughs(strokes, baseOpacity, born, perch, shadeAt) {
  layer = strokes;
  for (const bough of perch.boughs) {
    const {from, to, wide, r} = bough,
      gap = Math.hypot(cam.x - to[0], cam.y - to[1], cam.z - to[2]);
    if (gap > 260) continue;
    const light = shadeAt(to[0], to[2]),
      at = (t, up = 0) => [lerp(from[0], to[0], t), lerp(from[1], to[1], t) - Math.sin(PI * Math.min(t,
        1)) * wide * 0.7 + up, lerp(from[2], to[2], t)],
      line = (p, q, s, width, albedo, normal, shape, seed) => {
        const colour = lit(albedo, normal, light, q[1], 0.95);
        put(layer, ...p, ...q, ...s, width, colour, times(colour, 0.94), shape, born, 0.3, baseOpacity, (r + seed) % 1);
      },
      upward = [SUNH[0] * 0.4, 0.8, SUNH[2] * 0.4];
    line(at(-0.03), at(0.3), at(0.66), wide, times(BARK, 0.66), upward, 0, 0.1);
    line(at(0.5), at(0.8), at(1.06, wide * 0.3), wide * 0.72, times(BARK, 0.66), upward, 2, 0.2);
    line(at(0.02, wide * 0.24), at(0.4, wide * 0.24), at(0.8, wide * 0.18), wide * 0.4, BARK, upward, 2, 0.3);
    /* the leaf at its end */
    for (let k = 0; k < 7; k++) {
      const turn = hash(r, k) * TAU,
        out = wide * (1.6 + 2.6 * hash(r, k + 20)),
        end = at(1.02 + 0.03 * k, wide * (0.6 + 2.2 * hash(r, k + 40))),
        middle = [end[0] + Math.cos(turn) * out * 0.5, end[1] + out * 0.12, end[2] + Math.sin(turn) * out * 0.5],
        tip = [end[0] + Math.cos(turn) * out, end[1] - out * 0.1, end[2] + Math.sin(turn) * out];
      line(end, middle, tip, wide * 1.7, times(LEAF, 0.8 + 0.6 * hash(r, k + 60)), [Math.cos(turn) * 0.5, 0.8,
        Math.sin(turn) * 0.5], 2, 0.35 + k * 0.07);
    }
  }
}

/* ONE OF THEM, on its bough */
export function sitter(strokes, baseOpacity, born, animal, def, time) {
  const size = def.size * animal.s,
    seed = animal.seed,
    male = animal.male;
  layer = strokes;
  opacity = baseOpacity;
  birth = born;
  strokeSeed = seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  originX = animal.x;
  originY = animal.y;
  originZ = animal.z;
  const viewX = cam.x - animal.x,
    viewY = cam.y - animal.y - size * 0.5,
    viewZ = cam.z - animal.z,
    eyeDist = Math.hypot(viewX, viewY, viewZ) || 1,
    screenSize = ((size / eyeDist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    bodyDetail = smooth(0.011, 0.018, screenSize),
    fineDetail = smooth(0.04, 0.07, screenSize),
    largeDetail = smooth(0.09, 0.16, screenSize);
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
  const light = lit(FULL_LIGHT, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], animal.sv, animal.y + size, 0.9),
    shade = (albedo, factor) => {
      const r = albedo[0] * light[0] * factor,
        g = albedo[1] * light[1] * factor,
        b = albedo[2] * light[2] * factor,
        shrink = Math.min(1, 1.2 / Math.max(r, g, b, 1e-6));
      return [r * shrink, g * shrink, b * shrink];
    },
    back = def.coat,
    cap = def.hood,
    collar = def.collar,
    belly = def.bellyc,
    limbs = def.legc,
    white = def.tailc,
    face = def.face;
  begin(animal, size, HAND, view, detail, shade);

  /* WHAT IT DOES: it breathes, looks about, slowly and by turns, and now and then feeds: its right hand goes from the
     knee to the leaf before it and to its mouth, some times over */
  const breath = 0.004 * Math.sin(time * 1.5 + seed * 30),
    glance = Math.sin(time * 0.21 + seed * 40) + 0.6 * Math.sin(time * 0.13 + seed * 90),
    turn = 0.62 * smooth(0.25, 1.1, Math.abs(glance)) * Math.sign(glance),
    spell = smooth(0.35, 0.6, Math.sin(time * 0.07 + seed * 70)) * (animal.asleep ? 0 : 1),
    reach = spell * smooth(-0.2, 0.8, Math.sin(time * 1.25 + seed * 10)),
    nod = -0.06 + 0.05 * Math.sin(time * 0.31 + seed * 20) - (animal.asleep ? 0.5 : 0) - 0.14 * spell;
  for (let k = 0; k < TRUNK.length; k++) {
    trunk.along[k] = TRUNK[k][0] + (k === 2 ? breath : 0);
    trunk.up[k] = TRUNK[k][1];
  }
  /* its head on its neck: turned to a side, and let down a little */
  const cosTurn = Math.cos(turn),
    sinTurn = Math.sin(turn),
    cosNod = Math.cos(nod),
    sinNod = Math.sin(nod),
    headAlong = 0.045,
    headUp = 0.83,
    onHead = (x, y, s = 0) => {
      const along = cosNod * x - sinNod * y;
      return [headAlong + along * cosTurn - s * sinTurn, headUp + sinNod * x + cosNod * y,
        along * sinTurn + s * cosTurn];
    };
  const setOn = (tube, k, [along, up, side]) => {
    tube.along[k] = along;
    tube.up[k] = up;
    tube.side[k] = side;
  };
  SKULL.forEach((knot, k) => setOn(skull, k, onHead(knot[0], knot[1])));
  /* the nose: a male's is a cucumber that hangs over his mouth and swings a little behind the head; hers is short, and
     turned up */
  const swing = male ? 0.012 * Math.sin(time * 0.9 + seed * 8) : 0;
  (male
    ? [[0.085, 0.035], [0.135, 0.005], [0.15, -0.07], [0.135, -0.13]]
    : [[0.085, 0.03], [0.115, 0.012], [0.142, 0.012], [0.162, 0.026]]
  ).forEach((knot, k) => setOn(nose, k, onHead(knot[0], knot[1], swing * k)));
  for (let k = 0; k < 4; k++) nose.high[k] = [0.022, 0.032, 0.042, 0.03][k] * (male ? 1 : 0.55);
  for (let k = 0; k < 4; k++) nose.broad[k] = [0.026, 0.035, 0.048, 0.034][k] * (male ? 1 : 0.55);

  /* the tail: over the bough behind it and straight down, and at its end a little with the wind */
  const wind = gustAt(WIND, animal.x, animal.z, time) * 0.05,
    sway = Math.sin(time * 0.8 + seed * 50) * 0.02;
  for (let k = 0; k < tail.n; k++) {
    const t = k / (tail.n - 1);
    tail.along[k] = -0.1 - 0.075 * Math.min(1, k) + (sway + wind) * t * t;
    tail.up[k] = 0.045 - (k ? 0.05 + TAIL * lerp(0.06, 1, (k - 1) / (tail.n - 2)) : 0);
    tail.side[k] = (sway - wind * 0.5) * t * t;
  }

  /* far off it is a few touches: the back and the belly, the head, the tail */
  const far = 1 - smooth(0.6, 1, bodyDetail),
    sunward = lerp(0.78, 1.04, 0.5 + 0.5 * Math.sign(view.beside || 1) * view.sunSide);
  if (far > 0) {
    const touch = (a, b, c, width, colour, push) => {
      const first = shade(colour, sunward);
      mark(...a, ...b, ...c, width, first, times(first, 0.9), 2, 0.15, push, far);
    };
    strokeIndex = 1;
    touch([-0.12, 0.02, 0], [-0.15, -0.45, 0], [-0.15, -1, 0], 0.075, white, 0);
    touch([-0.04, -0.02, 0], [-0.03, 0.34, 0], [0, 0.74, 0], 0.4, view.ahead > 0.2 ? mix3(back, belly, 0.6) : back,
      0.01);
    touch([0.28, -0.06, 0], [0.16, 0.18, 0], [0.02, 0.2, 0], 0.2, limbs, 0.012);
    touch(onHead(-0.08, 0.06), onHead(0, 0.03), onHead(0.1, -0.04), 0.2, mix3(cap, face,
      view.ahead > 0.2 ? 0.45 : 0.1), 0.014);
  }
  if (bodyDetail <= 0) return;
  const near = Math.sign(view.beside || 1);

  tint(white);
  core(tail, 0.4, 1.4, 3, 1.05, 10, 0.98, true);
  core(tail, 2.4, 3.6, 5, 1.05, 11, 0.98);
  column(tail, 0.6, 1.8, 3.2, 12, 1, 0.006, bodyDetail, 1.3, 0);
  column(tail, 2.4, 3.8, 5, 18, 1.02, 0.007, bodyDetail, 1.3, 2);

  leg(-near);
  armOf(-near);

  /* THE BODY: brick over the back and shoulders, cream round the neck, the belly pale; where it sits a white patch */
  tint(mix3(back, belly, 0.4));
  fill(0.035, 0.3, 0.17, 0.2, 0.165, 30, 0.95);
  fill(0, 0.55, 0.1, 0.13, 0.12, 31, 0.95);
  core(trunk, 0, 2, 4.6, 1, 32, 0.95);
  const broad = bodyDetail * (1 - fineDetail);
  if (broad > 0) {
    tint(view.ahead > 0.3 ? belly : mix3(back, belly, 0.2));
    column(trunk, 0, 1.7, 3.4, 34, 1, 0.012, broad, 1.25, 0, 0);
    tint(view.ahead > 0.3 ? collar : back);
    column(trunk, 2.8, 3.8, 5, 38, 1, 0.013, broad, 1.2, 0, 0);
  }
  const ROUND = 9,
    wide = TAU / ROUND;
  for (let m = 0; m < 3 && fineDetail > 0; m++) {
    const [u0, u1, u2] = [[0, 0.9, 2], [1.4, 2.4, 3.4], [2.8, 3.9, 5]][m];
    for (let r = 0; r < ROUND; r++) {
      const from = (r - 0.5 + 0.5 * (m & 1)) * wide,
        middle = from + wide / 2,
        /* round the tube 0 is its back: how far this strip is on its front */
        front = smooth(0.25, -0.35, Math.cos(middle)),
        uneven = (hash(seed, m * 13 + r) - 0.5) * 0.3;
      tint(mix3(m ? back : mix3(back, white, 0.65), m === 2 ? collar : belly, front));
      strip(
        trunk, Math.max(0, u0 + uneven), u1, Math.min(5, u2 + uneven), from, from + wide, 50 + m * ROUND + r,
        1 + 0.06 * (hash(seed, m * 29 + r) - 0.5), 0.012 + 0.002 * m, bodyDetail * fineDetail, 1.4
      );
    }
  }
  /* the hair of its back, darker and redder down the middle of it, in short strokes that lie down along it */
  for (let k = 0; k < 14 && largeDetail > 0; k++) {
    const u = lerp(1.2, 4.6, (k * 0.618) % 1),
      round = lerp(-1.4, 1.4, (k * 0.7549) % 1);
    tint(mix3(back, cap, 0.35 * (k & 1)));
    strip(trunk, u + 0.4, u, u - 0.4, round - 0.13, round + 0.13, 90 + k, k & 1 ? 0.92 : 1.12, 0.022,
      largeDetail * 0.65, 1, 0.06, 1);
  }

  leg(near);
  head();
  armOf(near);

  /* A LEG: drawn up, the knee before the belly and out, the foot on the bough */
  function leg(side) {
    const hip = [-0.01, 0.1, side * 0.1],
      knee = [0.245, 0.265 + 0.015 * hash(seed, side + 5), side * 0.185],
      foot = [0.12, 0.005, side * 0.13],
      toes = [0.235, -0.035, side * 0.14],
      own = 120 + (side > 0 ? 20 : 0),
      tone = side === near ? 1 : 0.8;
    limb(thigh, hip, knee);
    limb(shin, knee, foot);
    tint(mix3(limbs, back, 0.25));
    core(thigh, 0, 1, 2, 1, own, 0.92 * tone);
    column(thigh, 0, 1, 2, own + 1, tone, 0.018, bodyDetail, 1.2, 0);
    tint(limbs);
    core(shin, 0, 1, 2, 1, own + 6, 0.92 * tone);
    column(shin, 0, 1, 2, own + 7, tone, 0.02, bodyDetail, 1.2, 0);
    const dark = shade(times(limbs, 0.55), tone);
    strokeIndex = own + 13;
    mark(...foot, ...foot.map((v, i) => lerp(v, toes[i], 0.55) + (i === 1 ? 0.012 : 0)), ...toes, 0.055, dark, dark, 2,
      0.2, 0.024, bodyDetail);
  }
  /* AN ARM: down beside the belly to the knee; or, as it feeds, up to its mouth */
  function armOf(side) {
    const lifts = side > 0 ? reach : 0,
      shoulder = [0.015, 0.575, side * 0.135],
      hand = [lerp(0.25, 0.14, lifts), lerp(0.315, 0.74, lifts), side * lerp(0.17, 0.03, lifts)],
      elbow = [lerp(0.08, 0.13, lifts), lerp(0.36, 0.46, lifts), side * lerp(0.235, 0.21, lifts)],
      own = 160 + (side > 0 ? 20 : 0),
      tone = side === near ? 1 : 0.8;
    limb(arm, shoulder, elbow);
    limb(forearm, elbow, hand);
    tint(mix3(back, limbs, 0.35));
    core(arm, 0, 1, 2, 1, own, 0.94 * tone);
    column(arm, 0, 1, 2, own + 1, tone, 0.026, bodyDetail, 1.2, 0);
    tint(limbs);
    core(forearm, 0, 1, 2, 1, own + 6, 0.94 * tone);
    column(forearm, 0, 1, 2, own + 7, tone, 0.028, bodyDetail, 1.2, 0);
    const dark = shade(times(limbs, 0.55), tone),
      end = [hand[0] + 0.045, hand[1] - 0.03, hand[2]];
    strokeIndex = own + 13;
    mark(...elbow.map((v, i) => lerp(v, hand[i], 0.9)), ...hand, ...end, 0.05, dark, dark, 2, 0.2, 0.032, bodyDetail);
    if (lifts > 0.05) {
      const leafColour = shade(LEAF, 1.1);
      mark(...hand, hand[0] + 0.04, hand[1] + 0.02, hand[2], hand[0] + 0.1, hand[1] - 0.01, hand[2], 0.05, leafColour,
        leafColour, 2, 0.2, 0.034, bodyDetail * lifts);
    }
  }
  /* THE HEAD: a red-brown cap down to the brows, cream cheeks and a beard that stand out round the bare face */
  function head() {
    tint(cap);
    const middle = onHead(0, 0.03);
    fill(middle[0], middle[1], 0.095, 0.1, 0.088, 200, 0.95);
    /* behind the face, so that the cap shows over it and beside it from before */
    const rim = (x, y, s, x1, y1, s1, x2, y2, s2, width, colour, tone, push) => {
      const c = shade(colour, tone);
      mark(...onHead(x, y, s), ...onHead(x1, y1, s1), ...onHead(x2, y2, s2), width, c, times(c, 0.93), 2, 0.2, push,
        bodyDetail);
    };
    strokeIndex = 204;
    const seen = view.ahead * cosTurn + view.beside * sinTurn /* 1: it looks at the eye */,
      frontal = smooth(-0.25, 0.25, seen);
    rim(-0.09, -0.02, 0, -0.05, 0.11, 0, 0.07, 0.085, 0, 0.13, cap, 1, 0.03);
    rim(-0.02, 0.1, -0.05, 0.02, 0.12, 0, -0.02, 0.1, 0.05, 0.07, cap, 1.08, 0.032);
    for (const s of [-1, 1]) {
      rim(-0.03, 0.05, s * 0.085, 0.005, -0.03, s * 0.1, 0.05, -0.1, s * 0.05, 0.075, collar, 1, 0.034);
    }
    rim(-0.05, -0.05, 0, 0.02, -0.105, 0, 0.09, -0.1, 0, 0.09, collar, 0.95, 0.03);
    if (def.snub) {
      /* its mane runs on over the nape, and it has a heavy jaw */
      rim(-0.03, 0.05, 0, -0.045, -0.06, 0, -0.05, -0.17, 0, 0.2, cap, 0.95, 0.012);
      for (const s of [-1, 1]) rim(-0.02, 0.03, s * 0.06, -0.02, -0.07, s * 0.08, -0.01, -0.16, s * 0.07, 0.12, cap, 1, 0.016);
      rim(-0.03, -0.06, 0, 0.05, -0.15, 0, 0.1, -0.17, 0, 0.13, times(collar, 0.85), 1, 0.026);
      for (const s of [-1, 1]) rim(0, -0.02, s * 0.09, 0.04, -0.1, s * 0.075, 0.075, -0.17, s * 0.02, 0.085, collar, 0.96, 0.036);
    }
    if (frontal <= 0) return;
    const skin = (x, y, s, x1, y1, s1, x2, y2, s2, width, tone, push) => {
      const c = shade(face, tone);
      mark(...onHead(x, y, s), ...onHead(x1, y1, s1), ...onHead(x2, y2, s2), width, c, times(c, 0.95), 2, 0.1, push,
        bodyDetail * frontal);
    };
    strokeIndex = 220;
    skin(0.07, 0.065, -0.035, 0.095, 0.01, -0.032, 0.095, -0.06, -0.01, 0.06, 0.96, 0.046);
    skin(0.07, 0.065, 0.035, 0.095, 0.01, 0.032, 0.095, -0.06, 0.01, 0.06, 1, 0.047);
    skin(0.095, -0.045, -0.035, 0.115, -0.062, 0, 0.095, -0.045, 0.035, 0.045, 0.86, 0.048);
    /* the brows and the eyes under them */
    const dark = shade([0.045, 0.032, 0.028], 1);
    for (const s of [-1, 1]) {
      const eye = onHead(0.092, 0.042, s * 0.034);
      strokeIndex = 232 + s;
      mark(eye[0], eye[1] + 0.012, eye[2], eye[0], eye[1], eye[2], eye[0], eye[1] - 0.014, eye[2], 0.026, dark, dark,
        3, 0, 0.056, bodyDetail * frontal * fineDetail);
    }
    rim(0.075, 0.068, -0.055, 0.1, 0.076, 0, 0.075, 0.068, 0.055, 0.026, times(cap, 0.8), 1, 0.055);
    /* another monkey has none: a bare black face, and under it a beard as full as its mane */
    if (def.snub) {
      skin(0.1, 0.05, 0, 0.118, -0.02, 0, 0.1, -0.095, 0, 0.085, 1.25, 0.056);
      return;
    }
    /* the nose, over all of it */
    tint(mix3(face, [0.72, 0.36, 0.26], 0.3));
    core(nose, 0, 1.4, 3, 1.1, 240, 1.02, true);
    column(nose, 0, 1.4, 3, 242, 1.1, 0.066, bodyDetail, 1.15, 2, fineDetail);
    if (male && largeDetail > 0) {
      onTube(nose, 2.7, 0, 0);
      const under = shade(times(face, 0.5), 1);
      strokeIndex = 250;
      for (const s of [-1, 1]) {
        const hole = onHead(0.128, -0.137, s * 0.017);
        mark(hole[0], hole[1] + 0.006, hole[2], hole[0], hole[1], hole[2], hole[0], hole[1] - 0.008, hole[2], 0.013,
          under, under, 3, 0, 0.074, largeDetail);
      }
    }
  }
}
/* how high it is as it sits: all of what def.size says (tallNow in beasts.js) */
export const SITS_TALL = 1;
