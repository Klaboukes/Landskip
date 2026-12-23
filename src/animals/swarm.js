// A crowd that moves as one: tens of thousands of small things, a stroke each, as one cloud that folds, stretches and
// pours. The first is a murmuration of starlings over
// its roost (world.js: SCENES, roost); other crowds in worlds the seed gives (docs/ROADMAP-LAND.md) can go the same way.
// THE WAY OF IT. No bird is moved here. A flock has one track through the air (track): in from far off, a long wander
// over the bed, and lower and closer in over it at the last.
// Every bird flies a copy of that track at its kind's pace, each a stretch of its own behind the head of the cloud and
// at its own place beside the track: as starlings do, which
// all turn on the same radius, so that none on the outside of a turn has to fly faster. So the cloud is a ribbon laid
// along its own track: where the track bends the ribbon
// bends, where it loops back the cloud folds over itself. The ribbon is a flat sheet, twisted along its length (here it
// lies flat, there it stands on edge, and that changes
// slowly); it swells and thins in lobes that travel along it, and each bird banks into the turns of the track
// and rolls
// with waves that run through the cloud: a bird that shows
// the eye its wings is a broad dark mark, one seen from the side a thin one, and that is what makes a murmuration
// darken and pale in bands.
// A flock has a round (SWARM): it comes in from far off as a ribbon, wheels over the bed for some minutes, draws in low
// over it, and pours down into the reeds, each bird to a
// place of its own; then the sky is empty for a while, and the next flock comes in, from another side and by another
// track. Now and then, while one wheels, a peregrine comes
// down through it: the cloud opens round the falcon and a wave of rolling birds runs out from it.
// The tracks are laid out once for a world, by distance, and given to the brush as a texture; the brush puts every bird
// in its place in every frame (SWARM in brush.js: swTr,
// swAt) from that and a handful of numbers set here: what time it is, how long and how wide the cloud is, where the
// falcon is. trackAt() and birdAt() below are the same sums, for the
// falcon, which must find the cloud, and for measuring: change one and the other must follow. Where a bird is follows
// from the time alone.
import * as THREE from 'three';
import {TAU, lerp, smooth, mkRng} from '../world/world.js';
import {layer, STROKE_SIZE, strokeMesh, strokeMat} from '../paint/brush.js';
import {COMMON, hang, lit, SUN} from '../paint/paint.js';
import {FAUNA, flightPace} from '../world/nature.js';
import {flyFrame} from './fliers.js';

/* A ROUND, in seconds and metres. ARR: how long a bird takes to come in from far off (FAR); REST: how long the sky is
   empty between two flocks; FALL: how long one bird takes to come down, SPREAD: over how long they do, one after the
   other; LOW: how high over the reeds the cloud wheels before it comes down; BED: how wide the bed is that they come
   down into; SPAN: a starling from wing tip to wing tip; MAX: the most birds a cloud can have; HUNT: how long
   the falcon's dive through the cloud takes, there and out again; PLACES: how many places a track is laid out in,
   TRACKS: how many tracks a world has, one flock after the other */
export const SWARM = {
  ARR: 56, REST: 30, FALL: 14, SPREAD: 34, LOW: 24, BED: 34, FAR: 340, SPAN: 0.39, MAX: 100000, HUNT: 13, NT: 4096,
  NR: 4
};
const format = value => value.toFixed(2),
  PLACES = SWARM.NT,
  TRACKS = SWARM.NR;
/* a bird far off is a dash along its flight (brush.js, SWARM): DASH how many frames of flight long, at 30 a second;
   SOFT how small its mark may get on the picture, in pixels (half its length). A dot that is elsewhere each frame makes
   the cloud a grain that jumps; with these it is a tone that flows (the check skill, "Flicker", has the count: a dash
   of four frames left six times as many pixels going up and down as one of eight, and the cloud is as dark) */
const SOFT = 2.2,
  DASH = 8;
/* the tracks, a row each: where the middle of the ribbon is (across the view, up, along it; metres from the bed) and
   how far it banks there, at even steps of the way */
const TRACK_DATA = new Float32Array(PLACES * TRACKS * 4),
  TRACK_TEXTURE = new THREE.DataTexture(TRACK_DATA, PLACES, TRACKS, THREE.RGBAFormat, THREE.FloatType);
const UNIFORMS = {
  uSwW: {value: TRACK_TEXTURE}, uSwA: {value: new THREE.Vector4()}, uSwR: {value: new THREE.Vector2(1, 0)},
  uSwT: {value: new THREE.Vector4()}, uSwS: {value: new THREE.Vector4()},
  uSwF: {value: new THREE.Vector4(0, 1e4, 0, 0)}, uSwK: {value: new THREE.Vector4(300, 200, TRACKS, 270)},
  uSwC: {value: new THREE.Vector3()}, uSwD: {value: new THREE.Vector3()}
};
const birds = layer(SWARM.MAX),
  mesh = hang(
    strokeMesh(
      birds,
      strokeMat(
        COMMON,
        [
          'SWARM', 'SWARR ' + format(SWARM.ARR), 'SWFALL ' + format(SWARM.FALL), 'SWSPREAD ' + format(SWARM.SPREAD),
          'SWBED ' + format(SWARM.BED), 'SWSPAN ' + format(SWARM.SPAN), 'SWNT ' + format(PLACES),
          'SWSOFT ' + format(SOFT), 'SWDASH ' + format(DASH / 12)
        ],
        {blend: true, minPx: 1.8, uniforms: UNIFORMS}
      ),
      2
    ),
    7.3
  );
mesh.visible = false;

/* the cloud of the world on the easel: scene the world's scene (null: none), birdPace a bird's pace, firstDown
   when in a round the first birds come down, lastDown when the last is down (a track is laid out up to then),
   placesPerSecond how many places of a track a second, openAt how far into its round the flock is when the world
   opens, sides the side each flock comes from */
let scene = null,
  birdPace = 11,
  firstDown = 0,
  lastDown = 1,
  placesPerSecond = 1,
  openAt = 16,
  now = 0;
const sin = Math.sin,
  cos = Math.cos,
  sides = [0, 0, 0, 0];
/* half how wide the sheet of the cloud is, and half how thick: with some ninety thousand birds they fly under a metre
   apart, closer than starlings do (a metre and more), so that the cloud is as dark as a far larger one; and how dark a
   bird is against the evening sky, of what the light gives it: the eye is set to the bright sky, and a bird before it
   is all but a silhouette */
const WIDE = 17,
  THICK = 9,
  DARK = 0.42;
/* the falcon is dark before the bright sky as well (dim: what it keeps of its light); painted as a bird of a line of
   geese is, far off (farBird in skeins.js) */
const HAWK = {
  d: FAUNA.peregrine,
  a: {
    x: 0, y: 1e4, z: 0, h: 0, pitch: 0, ro: 0, cycle: 0, am: 1, seed: 0.37, s: 1, ph: 1, v: 0, w: 0, dim: 0.25
  }, k: 0
};
/* how far the cloud has drawn in over the bed, at a second of its round; how long the cloud is at a time: it stretches
   and gathers slowly */
const drawn = second => smooth(firstDown - 45, firstDown + 12, second),
  cloudLength = t => scene.len * (1 + 0.3 * sin(0.041 * t + scene.far));

/* a new world: the birds of its cloud, each with its place in it (more of them where the cloud is thick, and toward its
   middle) and the numbers of its own that the brush asks for (brush.js, SWARM: a0 its place along the cloud and in the
   flat of its sheet, its size; a1 three numbers of its own, and its seed; a2 where in the bed it comes down, where in
   its beat its wings are, its place through the sheet); and the tracks of its flocks */
export function swarmWorld(world) {
  scene = world.scene && world.scene.kind === 'murmuration' ? world.scene : null;
  mesh.visible = !!scene;
  HAWK.k = 0;
  HAWK.a.y = 1e4;
  if (!scene) {
    birds.n = 0;
    mesh.sync(0, 0);
    return;
  }
  const R = mkRng(world.seed * 911 + 7),
    data = birds.a,
    count = Math.min(scene.n, SWARM.MAX);
  birds.n = count;
  for (let i = 0; i < count; i++) {
    const offset = i * STROKE_SIZE;
    let along;
    do {
      along = R();
    } while (R() > Math.pow(4 * along * (1 - along), 0.8));
    const angle = R() * TAU,
      radius = Math.pow(R(), 0.62);
    data.fill(0, offset, offset + STROKE_SIZE);
    data[offset] = along;
    data[offset + 1] = cos(angle) * radius;
    data[offset + 2] = sin(angle) * radius;
    data[offset + 3] = lerp(0.9, 1.1, R());
    data[offset + 4] = R();
    data[offset + 5] = R();
    data[offset + 6] = R();
    data[offset + 7] = R();
    data[offset + 8] = R() * TAU;
    data[offset + 9] = R();
    data[offset + 10] = (R() * 2 - 1) * Math.sqrt(1 - radius * radius);
    data[offset + 11] = -1e3;
    data[offset + 15] = 2;
    data[offset + 19] = 0.15;
    data[offset + 23] = 1;
  }
  mesh.sync();
  birdPace = flightPace(FAUNA.starling);
  firstDown = scene.cy - SWARM.REST - SWARM.FALL - SWARM.SPREAD;
  lastDown = scene.cy - SWARM.REST;
  placesPerSecond = (PLACES - 1) / lastDown;
  const sideStart = R();
  for (let flock = 0; flock < TRACKS; flock++) {
    sides[flock] = (sideStart + flock * 0.618) % 1;
    track(flock);
  }
  TRACK_TEXTURE.needsUpdate = true;
  UNIFORMS.uSwA.value.set(scene.x, scene.y, scene.z, placesPerSecond);
  UNIFORMS.uSwR.value.set(scene.ux, scene.uz);
  UNIFORMS.uSwK.value.set(scene.cy, firstDown, TRACKS, lastDown);
  /* a starling against the sky is dark, by the light it has: the side toward the sun and the side away from it */
  const albedo = FAUNA.starling.col,
    sunColour = lit(albedo, [SUN[0], SUN[1], SUN[2]], 1, scene.y + 50),
    shadeColour = lit(albedo, [-SUN[0], 0.1, -SUN[2]], 1, scene.y + 50);
  UNIFORMS.uSwC.value.set(sunColour[0] * DARK, sunColour[1] * DARK, sunColour[2] * DARK);
  UNIFORMS.uSwD.value.set(shadeColour[0] * DARK, shadeColour[1] * DARK, shadeColour[2] * DARK);
  now = 0;
}

/* THE TRACK of flock r. lay: where the wander over the bed is at th, in the round's second u: a slow swing of two beats
   each way (scene.way: 0-3 how far across the view and along it, 4-6 how high and how far up and down, 7-11 where each
   beat stands), drawn in and lowered at the last, and before that the way in from far off. track: that wander gone
   along at a bird's pace, second by second (how far th must go on for a bird to have flown its stretch); its corners
   rounded, since a bird cannot turn on the spot; and then set out at even steps of the way, so that a bird flying it
   goes neither faster nor slower anywhere. With each place, how far a bird banks there: by how sharply the track turns
   */
const point0 = [0, 0, 0],
  point1 = [0, 0, 0];
function lay(wander, second, flock, out) {
  const way = scene.way,
    shift = flock * 1.7,
    drawnShare = drawn(second),
    scale = 1 - 0.68 * drawnShare,
    progress = Math.min(1, second / SWARM.ARR),
    arrival = progress * (1.5 - 0.5 * progress * progress),
    approach = 1.5708 + (sides[flock] - 0.5) * 2.2;
  const wanderHeight =
    way[4] + way[5] * sin(0.83 * wander + way[10] + 3 * shift) + way[6] * sin(2.9 * wander + way[11] + shift);
  out[0] = lerp(
    cos(approach) * SWARM.FAR, (way[0] * sin(wander) + way[1] * sin(2.31 * wander + way[7] + shift)) * scale, arrival
  );
  out[1] = lerp(18, lerp(wanderHeight, SWARM.LOW + 0.25 * (wanderHeight - way[4]), drawnShare), arrival);
  out[2] = lerp(
    sin(approach) * SWARM.FAR,
    (way[2] * sin(1.37 * wander + way[8] + 2 * shift) + way[3] * sin(3.17 * wander + way[9] + shift)) * scale, arrival
  );
}
function track(flock) {
  const n = PLACES * 2,
    step = lastDown / n,
    positionsA = new Float64Array((n + 1) * 3),
    positionsB = new Float64Array((n + 1) * 3),
    along = new Float64Array(n + 1),
    halfWindow = Math.round(0.5 / step);
  let speed = birdPace;
  for (let pass = 0; pass < 2; pass++) {
    let wander = scene.way[7] * 3 + flock * 1.9;
    lay(wander, 0, flock, point0);
    positionsA.set(point0, 0);
    for (let j = 1; j <= n; j++) {
      const second = j * step,
        wantStep = speed * step;
      let lo = 0,
        hi = 0.03;
      for (let round = 0; round < 11; round++) {
        const trial = (lo + hi) / 2;
        lay(wander + trial, second, flock, point1);
        if (Math.hypot(point1[0] - point0[0], point1[1] - point0[1], point1[2] - point0[2]) < wantStep) lo = trial;
        else hi = trial;
      }
      wander += (lo + hi) / 2;
      lay(wander, second, flock, point0);
      positionsA.set(point0, j * 3);
    }
    for (let k = 0; k < 2; k++) {
      const source = k ? positionsB : positionsA,
        target = k ? positionsA : positionsB;
      for (let j = 0; j <= n; j++) {
        const reach = Math.min(halfWindow, j, n - j);
        let x = 0,
          y = 0,
          z = 0;
        for (let index = j - reach; index <= j + reach; index++) {
          x += source[index * 3];
          y += source[index * 3 + 1];
          z += source[index * 3 + 2];
        }
        const weight = 1 / (2 * reach + 1);
        target[j * 3] = x * weight;
        target[j * 3 + 1] = y * weight;
        target[j * 3 + 2] = z * weight;
      }
    }
    along[0] = 0;
    for (let j = 1; j <= n; j++)
      along[j] =
        along[j - 1] +
        Math.hypot(
          positionsA[j * 3] - positionsA[j * 3 - 3], positionsA[j * 3 + 1] - positionsA[j * 3 - 2],
          positionsA[j * 3 + 2] - positionsA[j * 3 - 1]
        );
    speed *= (birdPace * lastDown) / along[n];
  }
  const rowOffset = flock * PLACES * 4;
  let j = 0;
  for (let i = 0; i < PLACES; i++) {
    const wantAlong = (along[n] * i) / (PLACES - 1);
    while (j < n - 1 && along[j + 1] < wantAlong) j++;
    const t = Math.min(1, Math.max(0, (wantAlong - along[j]) / Math.max(along[j + 1] - along[j], 1e-9)));
    for (let q = 0; q < 3; q++)
      TRACK_DATA[rowOffset + i * 4 + q] = lerp(positionsA[j * 3 + q], positionsA[j * 3 + 3 + q], t);
  }
  const halfSpan = Math.max(2, Math.round(0.4 * placesPerSecond)),
    dt = halfSpan / placesPerSecond;
  for (let i = 0; i < PLACES; i++) {
    const before = rowOffset + Math.max(0, i - halfSpan) * 4,
      here = rowOffset + i * 4,
      after = rowOffset + Math.min(PLACES - 1, i + halfSpan) * 4,
      tx = TRACK_DATA[after] - TRACK_DATA[before],
      tz = TRACK_DATA[after + 2] - TRACK_DATA[before + 2],
      tl = Math.hypot(tx, tz) || 1;
    const ax = (TRACK_DATA[after] - 2 * TRACK_DATA[here] + TRACK_DATA[before]) / (dt * dt),
      az = (TRACK_DATA[after + 2] - 2 * TRACK_DATA[here + 2] + TRACK_DATA[before + 2]) / (dt * dt);
    TRACK_DATA[here + 3] =
      i < halfSpan || i >= PLACES - halfSpan
        ? 0
        : Math.max(-1.1, Math.min(1.1, Math.atan((ax * tz - az * tx) / tl / 9.8)));
  }
}
/* the track of flock r at the round's second u: into o */
const trackScratch = [0, 0, 0, 0];
function trackAt(second, flock, out) {
  const placeAt = Math.min(Math.max(second, 0), lastDown) * placesPerSecond,
    place = Math.min(Math.floor(placeAt), PLACES - 2),
    t = placeAt - place,
    base = (flock * PLACES + place) * 4;
  for (let q = 0; q < 4; q++) out[q] = TRACK_DATA[base + q] + (TRACK_DATA[base + 4 + q] - TRACK_DATA[base + q]) * t;
  return out;
}

/* WHERE A BIRD IS at a time: the same sum as swAt in brush.js. lag: how many seconds the tail of the cloud is behind
   its head by now; s the bird's place along the cloud, qx, qz in the flat of its sheet, qy through it; own1, own2, own3
   its own numbers; angle where in the bed it comes down. Into o: x, y, z, how much of it shows, how it rolls. hawk: [x,
   y, z, how near its dive is] or null */
function birdAt(t, lag, along, qx, qz, qy, own1, own2, own3, angle, width, thick, hawk, out) {
  const roundLength = scene.cy,
    age = t + openAt - (along - 0.5) * lag,
    roundNo = Math.floor(age / roundLength),
    second = age - roundNo * roundLength,
    flock = ((roundNo % TRACKS) + TRACKS) % TRACKS;
  const arrival = smooth(0, SWARM.ARR, second),
    fall = smooth(0, SWARM.FALL, second - firstDown - own2 * SWARM.SPREAD);
  trackAt(second, flock, trackScratch);
  let cx = trackScratch[0],
    cy = trackScratch[1],
    cz = trackScratch[2];
  const taper = Math.pow(Math.max(4 * along * (1 - along), 1e-4), 0.4),
    swell = 1 + 0.4 * sin(7.1 * along - 0.13 * t) + 0.25 * sin(15.3 * along + 0.21 * t),
    squeeze = taper * (2 - arrival),
    q0 = qx * width * swell * squeeze,
    q1 = qy * thick * (1.25 - 0.25 * swell) * squeeze,
    q2 = qz * width * swell * squeeze;
  const twist = 1.15 * sin(5.2 * along + 0.045 * t + scene.far),
    sheetAngle = 2.4 * along + 0.03 * t + 2 * scene.far,
    cosTwist = cos(twist),
    sinTwist = sin(twist),
    sheetX = cos(sheetAngle),
    sheetZ = sin(sheetAngle),
    swing = (sheetX * q0 + sheetZ * q2) * (1 - cosTwist);
  cx +=
    q0 * cosTwist -
    sheetZ * q1 * sinTwist +
    sheetX * swing +
    6 * sin(along * 8.3 - 0.3 * t) +
    sin(t * 0.9 + own1 * 40) * 1.3;
  cy +=
    q1 * cosTwist +
    (sheetZ * q0 - sheetX * q2) * sinTwist +
    4 * sin(along * 5.9 + 0.37 * t) +
    sin(t * 0.7 + own1 * 23) * 1.3;
  cz +=
    q2 * cosTwist +
    sheetX * q1 * sinTwist +
    sheetZ * swing +
    6 * cos(along * 7.1 + 0.25 * t) +
    cos(t * 0.8 + own1 * 31) * 1.3;
  let roll = trackScratch[3] + 0.5 * sin(along * 11 - 1.9 * t) + 0.3 * sin(qx * 5 + t * 1.3);
  const bedRadius = SWARM.BED * Math.sqrt(own3);
  cx = lerp(cx, cos(angle) * bedRadius, fall);
  cy = lerp(cy, 0, fall);
  cz = lerp(cz, sin(angle) * bedRadius, fall);
  let x = scene.x - scene.uz * cx + scene.ux * cz,
    y = scene.y + cy,
    z = scene.z + scene.ux * cx + scene.uz * cz;
  if (hawk && hawk[3] > 0) {
    const dx = x - hawk[0],
      dy = y - hawk[1],
      dz = z - hawk[2],
      distance = Math.hypot(dx, dy, dz),
      push = (hawk[3] * 14 * Math.exp((-distance * distance) / 1400)) / Math.max(distance, 0.5);
    x += dx * push;
    y += dy * push;
    z += dz * push;
    roll += hawk[3] * 1.1 * sin(distance * 0.22 - t * 7) * Math.exp(-distance / 70);
  }
  out[0] = x;
  out[1] = y;
  out[2] = z;
  out[3] = smooth(0, 0.1, arrival) * (1 - smooth(0.92, 1, fall));
  out[4] = roll;
  return out;
}
/* the middle of the cloud at a time, and how far into its round that is */
const roundSecond = t => {
  const age = t + openAt;
  return age - Math.floor(age / scene.cy) * scene.cy;
};
function middleAt(t, o) {
  return birdAt(t, cloudLength(t) / birdPace, 0.5, 0, 0, 0, 0.5, 0.5, 0.5, 0, 0, 0, null, o);
}

/* THE FALCON. It goes its round high and wide over the marsh. Twice while a flock wheels (scene.hunts: how far
   into the wheeling) it comes down: over HUNT seconds into the cloud, fastest in the middle of it, and out the far side
   in a climb, where it goes on with its round. It comes from the eye's side, over the reeds before it: a bird of a
   metre is a speck beyond the cloud, and there it is as near as it gets. So its rounds are timed: it goes round at its
   pace or somewhat faster, as many times as bring it to that side when it is to dive. ORBIT, HIGH: its round, metres;
   STOOP: how far from the middle the dive begins and ends, how high over it, and how far aside of the eye's way it
   goes, to one hand and then the other. Into o: where it is; gives how near the dive is, 0 to 1 */
const ORBIT = 150,
  HIGH = 80,
  STOOP = {far: 120, high: 45, aside: 0.5};
const bell = x => (x <= 0 || x >= 1 ? 0 : smooth(0, 0.5, x) * (1 - smooth(0.5, 1, x))),
  hawkPoint = [0, 0, 0, 0, 0];
/* the dive of that number since the first round began: when it starts, and which way it goes (from the eye's way) */
function diveAt(number) {
  const hunts = scene.hunts,
    each = ((number % hunts.length) + hunts.length) % hunts.length,
    from = SWARM.ARR + 8,
    to = firstDown - 45 - SWARM.HUNT;
  return {
    start: Math.floor(number / hunts.length) * scene.cy + lerp(from, to, hunts[each]),
    aside: each % 2 ? -STOOP.aside : STOOP.aside
  };
}
function hawkAt(t, o) {
  const age = t + openAt;
  let number = Math.floor(age / scene.cy) * scene.hunts.length + scene.hunts.length - 1;
  while (diveAt(number).start + SWARM.HUNT / 2 > age) number--;
  /* between the dive that was and the one to come: from the far side to the near one, and whole rounds besides */
  const last = diveAt(number),
    next = diveAt(number + 1),
    since = age - last.start - SWARM.HUNT,
    gap = next.start - last.start - SWARM.HUNT,
    half = Math.PI + next.aside - last.aside,
    rounds = Math.max(0, Math.ceil(((gap * flightPace(HAWK.d)) / ORBIT - half) / TAU)),
    angle = Math.PI / 2 + last.aside + ((half + rounds * TAU) * since) / gap,
    orbitX = cos(angle) * ORBIT,
    orbitZ = sin(angle) * ORBIT * 0.8;
  let x = scene.x - scene.uz * orbitX + scene.ux * orbitZ,
    y = scene.y + HIGH + 9 * sin(t * 0.11),
    z = scene.z + scene.ux * orbitX + scene.uz * orbitZ,
    near = 0;
  const dive = since < 0 ? last : next,
    progress = (age - dive.start) / SWARM.HUNT;
  if (progress > 0 && progress < 1) {
    near = bell(progress);
    middleAt(t, hawkPoint);
    const past = progress * 2 - 1,
      travel = STOOP.far * past * (1.5 - 0.5 * past * past),
      across = -sin(dive.aside) * travel,
      along = cos(dive.aside) * travel,
      onLine = smooth(0, 0.5, progress) * (1 - smooth(0.5, 1, progress));
    x = lerp(x, hawkPoint[0] - scene.uz * across + scene.ux * along, onLine);
    y = lerp(y, hawkPoint[1] - 6 + STOOP.high * past * past * (1 - 0.25 * past), onLine);
    z = lerp(z, hawkPoint[2] + scene.ux * across + scene.uz * along, onLine);
  }
  o[0] = x;
  o[1] = y;
  o[2] = z;
  return near;
}

/* each frame: the numbers the brush asks for (uSwT: the time, how many seconds the tail is behind the head, where the
   twist of the sheet stands; uSwS: half how wide and how thick the cloud is, how far into its round the world
   opened, how far the animals have come onto the picture), and the falcon where it is, which way it heads and how it
   holds its wings (fauna.js paints it, as any bird: fliers.js). t: seconds since the world opened; op: how far the
   animals have come onto the picture. Gives the falcon, or null where no cloud is */
const hawkBefore = [0, 0, 0],
  hawkNow = [0, 0, 0],
  hawkAfter = [0, 0, 0],
  EPS = 0.1;
export function swarmStep(t, opacity) {
  if (!scene) return null;
  now = t;
  const length = cloudLength(t),
    scale = Math.sqrt(scene.len / length);
  UNIFORMS.uSwT.value.set(t, length / birdPace, scene.far, 0);
  UNIFORMS.uSwS.value.set(WIDE * scale, THICK * scale, openAt, opacity);
  hawkAt(t - EPS, hawkBefore);
  hawkAt(t + EPS, hawkAfter);
  const nearDive = hawkAt(t, hawkNow),
    animal = HAWK.a,
    vx = (hawkAfter[0] - hawkBefore[0]) / (2 * EPS),
    vy = (hawkAfter[1] - hawkBefore[1]) / (2 * EPS),
    vz = (hawkAfter[2] - hawkBefore[2]) / (2 * EPS),
    vh = Math.hypot(vx, vz) || 1e-3;
  const ax = (hawkAfter[0] - 2 * hawkNow[0] + hawkBefore[0]) / (EPS * EPS),
    az = (hawkAfter[2] - 2 * hawkNow[2] + hawkBefore[2]) / (EPS * EPS);
  animal.x = hawkNow[0];
  animal.y = hawkNow[1];
  animal.z = hawkNow[2];
  animal.h = Math.atan2(vz, vx);
  animal.v = Math.hypot(vx, vy, vz);
  animal.pitch = Math.max(-1.1, Math.min(0.8, Math.atan2(vy, vh)));
  animal.w = (vx * az - vz * ax) / (vh * vh);
  animal.ro = Math.max(-0.9, Math.min(0.9, Math.atan((vh * animal.w) / 9.8)));
  animal.cycle = t * flyFrame(HAWK.d).hz + animal.ph;
  animal.am = 1 - 0.92 * nearDive; /* in its dive the wings are held */
  HAWK.k = nearDive * nearDive;
  UNIFORMS.uSwF.value.set(animal.x, animal.y, animal.z, HAWK.k);
  return HAWK;
}

/* FOR MEASURING (PW.census.swarm). state: where the cloud is in its round; pace(n): of n birds taken evenly from the
   cloud, how fast they fly now (the least, the middle one, the most; metres a second) and how many of them show;
   middle(t): the middle of the cloud at a time */
export const swarm = {
  get on() {
    return !!scene;
  },
  get hawk() {
    return HAWK;
  },
  SW: SWARM,
  state() {
    if (!scene) return null;
    const u = roundSecond(now);
    return {
      t: now,
      round: u,
      of: scene.cy,
      what:
        u < SWARM.ARR
          ? 'comes in'
          : u < firstDown - 45
            ? 'wheels'
            : u < firstDown
              ? 'draws in'
              : u < lastDown
                ? 'comes down'
                : 'down',
      long: cloudLength(now),
      n: birds.n,
      hunt: HAWK.k
    };
  },
  middle(t = now) {
    return middleAt(t, [0, 0, 0, 0, 0]).slice(0, 3);
  },
  pace(n = 600, dt = 0.2) {
    if (!scene) return null;
    const data = birds.a,
      speeds = [],
      nowPoint = [0, 0, 0, 0, 0],
      laterPoint = [0, 0, 0, 0, 0],
      scale = Math.sqrt(scene.len / cloudLength(now)),
      hawkNear = HAWK.k > 0 ? [HAWK.a.x, HAWK.a.y, HAWK.a.z, HAWK.k] : null;
    let seen = 0;
    for (let i = 0; i < n; i++) {
      const offset = Math.floor((i * birds.n) / n) * STROKE_SIZE;
      birdAt(
        now, cloudLength(now) / birdPace, data[offset], data[offset + 1], data[offset + 2], data[offset + 10],
        data[offset + 4], data[offset + 5], data[offset + 6], data[offset + 8], WIDE * scale, THICK * scale, hawkNear,
        nowPoint
      );
      birdAt(
        now + dt, cloudLength(now + dt) / birdPace, data[offset], data[offset + 1], data[offset + 2], data[offset + 10],
        data[offset + 4], data[offset + 5], data[offset + 6], data[offset + 8], WIDE * scale, THICK * scale, hawkNear,
        laterPoint
      );
      if (nowPoint[3] > 0.5 && laterPoint[3] > 0.5) {
        seen++;
        speeds.push(
          Math.hypot(laterPoint[0] - nowPoint[0], laterPoint[1] - nowPoint[1], laterPoint[2] - nowPoint[2]) / dt
        );
      }
    }
    speeds.sort((p, q) => p - q);
    return {
      seen, of: n, least: speeds[0], middle: speeds[speeds.length >> 1], most: speeds[speeds.length - 1],
      tenth: speeds[Math.floor(speeds.length * 0.1)], ninetieth: speeds[Math.floor(speeds.length * 0.9)]
    };
  }
};
