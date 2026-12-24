// TUBES: how a heavy animal is painted as one closed skin (elephants.js, heavies.js). A tube is a line through the
// middle of a part, and how high and how broad the part is at each place along it. Strips of skin lie along it, each
// as wide as the eye has its place: nothing stands out over the outline, and there is no gap to see through. The light
// comes from the way each patch of skin faces, so a part is round from every side. All sizes are in shares of the
// animal's height.
import {lerp, smooth} from '../world/world.js';

const PI = Math.PI;
export const hash = (seed, i) => {
  const v = Math.sin((seed * 91 + i) * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/* a tube: its knots, each [along, up, half its height, half its breadth]; side: how far from the middle it lies */
export const makeTube = knots => ({
  n: knots.length,
  along: Float64Array.from(knots, knot => knot[0]),
  up: Float64Array.from(knots, knot => knot[1]),
  high: Float64Array.from(knots, knot => knot[2]),
  broad: Float64Array.from(knots, knot => knot[3]),
  side: new Float64Array(knots.length)
});

/* a line through its knots, without corners */
export function through(line, count, u) {
  const i = Math.max(0, Math.min(count - 2, Math.floor(u))),
    t = Math.max(0, Math.min(1, u - i)),
    p1 = line[i],
    p2 = line[i + 1],
    p0 = i > 0 ? line[i - 1] : 2 * p1 - p2,
    p3 = i < count - 2 ? line[i + 2] : 2 * p2 - p1;
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}

/* where the eye is and where the sun stands, as the animal has them: along it, up, to its right */
let eyeAlong = 0,
  eyeUp = 0,
  eyeSide = 1,
  sunAlong = 0,
  sunSide = 0;
/* a place on the skin of a tube, at u along it and round it (0 its back, PI its underside, its right side between),
   into spot[at]; and there which way the skin faces (faceAlong, faceUp, faceSide) */
export const spot = new Float64Array(12);
let faceAlong = 0,
  faceUp = 0,
  faceSide = 0;
const ring = {along: 0, up: 0, side: 0, tall: 1, wide: 1, outAlong: 0, outUp: 1};
/* the ring round a tube at u: its middle, how far the skin is from that, and which way its back is. All five lines of
   the tube are read with one set of weights (the sum of through, and its slope): this is what most of the time goes to
   */
export function ringAt(tube, u) {
  const {n, along, up, high, broad, side} = tube,
    i = Math.max(0, Math.min(n - 2, Math.floor(u))),
    t = Math.max(0, Math.min(1, u - i)),
    tt = t * t,
    ttt = tt * t;
  let w0 = 0.5 * (-t + 2 * tt - ttt),
    w1 = 1 + 0.5 * (-5 * tt + 3 * ttt),
    w2 = 0.5 * (t + 4 * tt - 3 * ttt),
    w3 = 0.5 * (-tt + ttt),
    d0 = 0.5 * (-1 + 4 * t - 3 * tt),
    d1 = 0.5 * (-10 * t + 9 * tt),
    d2 = 0.5 * (1 + 8 * t - 9 * tt),
    d3 = 0.5 * (-2 * t + 3 * tt),
    before = i - 1,
    after = i + 2;
  /* past either end the line runs on straight */
  if (i === 0) {
    w1 += 2 * w0;
    w2 -= w0;
    d1 += 2 * d0;
    d2 -= d0;
    w0 = d0 = before = 0;
  }
  if (i === n - 2) {
    w2 += 2 * w3;
    w1 -= w3;
    d2 += 2 * d3;
    d1 -= d3;
    w3 = d3 = after = 0;
  }
  const j = i + 1,
    runAlong = d0 * along[before] + d1 * along[i] + d2 * along[j] + d3 * along[after],
    runUp = d0 * up[before] + d1 * up[i] + d2 * up[j] + d3 * up[after],
    run = Math.sqrt(runAlong * runAlong + runUp * runUp) || 1;
  ring.along = w0 * along[before] + w1 * along[i] + w2 * along[j] + w3 * along[after];
  ring.up = w0 * up[before] + w1 * up[i] + w2 * up[j] + w3 * up[after];
  ring.side = w0 * side[before] + w1 * side[i] + w2 * side[j] + w3 * side[after];
  ring.tall = w0 * high[before] + w1 * high[i] + w2 * high[j] + w3 * high[after];
  ring.wide = w0 * broad[before] + w1 * broad[i] + w2 * broad[j] + w3 * broad[after];
  ring.outAlong = -runUp / run;
  ring.outUp = runAlong / run;
}
/* the place on that ring at round, into spot[at] */
export function onRing(round, at, depth = 1) {
  const {tall, wide, outAlong, outUp} = ring,
    c = Math.cos(round),
    s = Math.sin(round),
    size = Math.sqrt((c * c) / (tall * tall) + (s * s) / (wide * wide));
  spot[at] = ring.along + outAlong * tall * c * depth;
  spot[at + 1] = ring.up + outUp * tall * c * depth;
  spot[at + 2] = ring.side + wide * s * depth;
  faceAlong = (outAlong * c) / tall / size;
  faceUp = (outUp * c) / tall / size;
  faceSide = s / wide / size;
}
export function onTube(tube, u, round, at) {
  ringAt(tube, u);
  onRing(round, at);
}
/* how much the place that onTube or onRing gave last faces the eye: 1 straight, 0 at the outline, below that away from it */
export const faces = () => faceAlong * eyeAlong + faceUp * eyeUp + faceSide * eyeSide;
/* how light a patch of skin is that faces so: the side the sun is on, and more so what is turned up to the sky */
export const lightOf = (along, up, side) =>
  lerp(0.72, 1.05, 0.5 + 0.5 * (along * sunAlong + side * sunSide)) * lerp(0.62, 1.14, smooth(-0.95, 0.85, up));

/* THE ANIMAL that is being painted: begin sets it, tint the colour of the skin of what follows */
let stroke = null,
  ink = null,
  shade = null,
  skin = null,
  size = 1,
  seed = 0,
  bodyDetail = 1,
  fineDetail = 1;
export function begin(animal, animalSize, hand, view, detail, shadeOf) {
  stroke = hand.stroke;
  ink = hand.ink;
  shade = shadeOf;
  size = animalSize;
  seed = animal.seed;
  bodyDetail = detail.bodyDetail;
  fineDetail = detail.fineDetail;
  eyeAlong = view.ahead;
  eyeUp = view.over;
  eyeSide = view.beside;
  sunAlong = view.sunAlong;
  sunSide = view.sunSide;
}
export const tint = colour => (skin = colour);
/* a stroke in shares of the height */
export function mark(a0, u0, s0, a1, u1, s1, a2, u2, s2, width, c1, c2, shape, dry, lift, share) {
  stroke(
    a0 * size, u0 * size, s0 * size, a1 * size, u1 * size, s1 * size, a2 * size, u2 * size, s2 * size, width * size, c1,
    c2, shape, dry, lift, share
  );
}
/* a stroke that comes up over a round and down toward the eye is folded double as the eye has it, and its fold is a
   sharp corner, a horn on the crown: how far the stroke in spot is from that (0 folded, 1 it runs on) */
export function unfolded() {
  const a0 = spot[3] - spot[0],
    a1 = spot[4] - spot[1],
    a2 = spot[5] - spot[2],
    b0 = spot[6] - spot[3],
    b1 = spot[7] - spot[4],
    b2 = spot[8] - spot[5],
    toEyeA = a0 * eyeAlong + a1 * eyeUp + a2 * eyeSide,
    toEyeB = b0 * eyeAlong + b1 * eyeUp + b2 * eyeSide,
    seenA = Math.sqrt(Math.max(1e-6, a0 * a0 + a1 * a1 + a2 * a2 - toEyeA * toEyeA)),
    seenB = Math.sqrt(Math.max(1e-6, b0 * b0 + b1 * b1 + b2 * b2 - toEyeB * toEyeB));
  return smooth(-0.35, 0.25, (a0 * b0 + a1 * b1 + a2 * b2 - toEyeA * toEyeB) / (seenA * seenB));
}
/* a strip of the skin of a tube, from u0 by way of u1 to u2, from round0 to round1: one stroke along its middle */
export function strip(tube, u0, u1, u2, round0, round1, own, tone, lift, share, spare, lean = 0, shape = 0) {
  const middle = (round0 + round1) * 0.5;
  ringAt(tube, u1);
  onRing(middle, 3);
  const outAlong = faceAlong,
    outUp = faceUp,
    outSide = faceSide,
    facing = outAlong * eyeAlong + outUp * eyeUp + outSide * eyeSide;
  if (facing <= -0.1 || share <= 0) return;
  const middleAlong = spot[3],
    middleUp = spot[4],
    middleSide = spot[5];
  onRing(round0, 0);
  onRing(round1, 3);
  const downAlong = spot[3] - spot[0],
    downUp = spot[4] - spot[1],
    downSide = spot[5] - spot[2];
  spot[3] = middleAlong;
  spot[4] = middleUp;
  spot[5] = middleSide;
  /* its end goes a little under the skin, and so does the head of a pointed one, or they stand off the outline as
     splinters */
  ringAt(tube, u0);
  onRing(middle - lean, 0, shape ? 0.8 : 1);
  ringAt(tube, u2);
  onRing(middle + lean, 6, 0.88);
  const share1 = share * smooth(-0.1, 0, facing) * unfolded();
  if (share1 <= 0) return;
  const runAlong = spot[6] - spot[0],
    runUp = spot[7] - spot[1],
    runSide = spot[8] - spot[2],
    toEye = runAlong * eyeAlong + runUp * eyeUp + runSide * eyeSide,
    seenRun = Math.sqrt(Math.max(1e-6, runAlong * runAlong + runUp * runUp + runSide * runSide - toEye * toEye)),
    seenArea = Math.abs(
      (runUp * downSide - runSide * downUp) * eyeAlong + (runSide * downAlong - runAlong * downSide) * eyeUp +
      (runAlong * downUp - runUp * downAlong) * eyeSide
    ),
    width = Math.min(seenArea / seenRun, Math.sqrt(downAlong * downAlong + downUp * downUp + downSide * downSide)),
    /* one that lies toward the outline is no wider than its place, or its edge stands out past it; under the belly it
       may, and there a slit would show */
    atEdge = lerp(0.3, 0.9, smooth(0.1, -0.3, outUp)),
    wider = 1 + (spare - 1) * (shape ? 1 : lerp(atEdge, 1, smooth(0.45, 0.85, facing))),
    light = tone * lightOf(outAlong, outUp, outSide),
    grain = 0.97 + 0.06 * hash(seed, own);
  ink(own);
  mark(
    spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], width * wider + 0.012,
    shade(skin, light * grain), shade(skin, light * grain * 0.97), shape, 0.1, lift, share1
  );
}
/* a round part (a leg, the trunk) as the eye has it: strips side by side across what it sees, the middle one last. A
   broad stroke has a broad soft edge, that one sees through: the outline is laid with narrow ones. They do not end at
   one height, or a leg wears trousers. Small on the picture one stroke is enough, the one that lies under them: the
   others come in with full (0 to 1) */
export function column(tube, u0, u1, u2, own, tone, lift, share, spare, shape, full = fineDetail) {
  const tall = through(tube.high, tube.n, u1),
    wide = through(tube.broad, tube.n, u1),
    runAlong = through(tube.along, tube.n, u1 + 0.1) - through(tube.along, tube.n, u1 - 0.1),
    runUp = through(tube.up, tube.n, u1 + 0.1) - through(tube.up, tube.n, u1 - 0.1),
    run = Math.hypot(runAlong, runUp) || 1,
    eyeOut = (-runUp * eyeAlong + runAlong * eyeUp) / run,
    toward = Math.atan2(eyeSide / wide, eyeOut / tall);
  /* what lies between them is filled first, with a whole stroke: where those on it run to a point one saw through */
  strip(
    tube, u0, u1, u2 - 0.55 * full, toward - 1.1, toward + 1.1, own + 3, tone * 0.98, lift - 0.012, share,
    lerp(1.15, 0.95, full)
  );
  if (full <= 0) return;
  for (let k = 0; k < 3; k++) {
    const middle = toward + [-1, 1, 0][k] * 0.95,
      end = u2 + (u2 - u1) * 0.3 * (hash(seed, own + k + 400) - 0.7);
    strip(
      tube, u0, u1, end, middle - 0.5, middle + 0.5, own + k, tone, lift + (k === 2 ? 0.004 : 0), share * full,
      spare, 0, shape
    );
  }
}
/* what fills a mass from inside, a little smaller than it is: a round that no eye sees past */
export function fill(along, up, long, tall, wide, own, tone) {
  const level = Math.hypot(eyeAlong, eyeSide) || 1,
    reach = Math.hypot((long * eyeSide) / level, (wide * eyeAlong) / level),
    colour = shade(skin, tone);
  ink(own);
  mark(along, up + tall, 0, along, up, 0, along, up - tall, 0, reach * 2, colour, colour, 3, 0.1, -0.03, bodyDetail);
}
/* and the same along a tube, from one end of it to the other: one stroke through its middle, under all that lies on
   the skin. Between two strokes on the skin there may be a crack, and through a crack one must see the animal.
   Seen from its end it is a shard across the animal: there it gives way to the caps. bends: it may be folded double as
   the eye has it (a neck that is let down), and fades then */
export function core(tube, u0, u1, u2, share, own, tone, bends = false) {
  const high = through(tube.high, tube.n, u1),
    broad = through(tube.broad, tube.n, u1),
    runAlong = through(tube.along, tube.n, u2) - through(tube.along, tube.n, u0),
    runUp = through(tube.up, tube.n, u2) - through(tube.up, tube.n, u0),
    run = Math.hypot(runAlong, runUp) || 1,
    eyeOut = (-runUp * eyeAlong + runAlong * eyeUp) / run,
    endOn = smooth(0.88, 0.97, Math.abs(runAlong * eyeAlong + runUp * eyeUp) / run),
    half = Math.hypot(high * eyeSide, broad * eyeOut) / (Math.hypot(eyeSide, eyeOut) || 1),
    colour = shade(skin, tone);
  for (let k = 0; k < 3; k++) {
    const u = k === 0 ? u0 : k === 1 ? u1 : u2;
    spot[k * 3] = through(tube.along, tube.n, u);
    spot[k * 3 + 1] = through(tube.up, tube.n, u);
    spot[k * 3 + 2] = through(tube.side, tube.n, u);
  }
  ink(own);
  mark(
    spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], half * 2 * share, colour, colour,
    0, 0, -0.02, bodyDetail * (1 - endOn) * (bends ? unfolded() : 1)
  );
}
/* the end of a tube, for an eye that looks along it: there the strips along it are slivers, and this is what one sees:
   the ring at u, in strokes from its top to its bottom, the outer two bowed as the ring is */
export function cap(tube, u, own, tone, lift, share) {
  ringAt(tube, u);
  const axis = Math.abs(ring.outUp * eyeAlong - ring.outAlong * eyeUp),
    share1 = share * smooth(0.66, 0.9, axis);
  if (share1 <= 0) return;
  const light = tone * lightOf(eyeAlong * 0.6, 0.3, 0),
    width = ring.wide * 0.86;
  for (let k = 0; k < 3; k++) {
    const s = [-1, 1, 0][k];
    onRing(s * 0.55, 0, 0.93);
    onRing(s * 1.57, 3, s ? 0.62 : 0);
    onRing(s ? s * 2.6 : PI, 6, 0.93);
    if (!s) {
      spot[3] = ring.along;
      spot[4] = ring.up;
      spot[5] = ring.side;
    }
    ink(own + k);
    mark(
      spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], width, shade(skin, light * 1.08),
      shade(skin, light * 0.8), 0, 0.1, lift + (s ? 0 : 0.003), share1
    );
  }
}
