// A school that turns as one: the tens of thousands of sardines of a kelp forest, a stroke each from afar and a whole
// fish near by. Which world has them, how many, and the course they swim: school.js.
// THE WAY OF IT is that of the starlings (swarm.js), under water. No fish is moved here: the brush puts every one in its
// place in every frame (SHOAL in brush.js: shAt) from the course, laid out once for a world as a texture, and a handful
// of numbers set here. All swim a copy of one course beside each other, so none has to swim faster than another where
// it bends, and a turn runs through the school from head to tail in some seconds. fishAt() below is the same sum, for
// the guides (the few fish whose places the page knows, for the eye that is sent to them) and for measuring: change one
// and the other must follow. Where a fish is follows from the time alone, but for the little way it makes for the eye.
// THE SILVER. A sardine's flank is a mirror. Upright it shows the water beside it, and the school is a shade in the
// water; leaning, it shows the light above, and a band of silver goes over the school with every wave of leaning. That
// is the water's own light and nothing added: at dusk it is dim. Its flank is round, so that some of the light above lies
// on it upright too.
// A SEA LION goes about the school, up to the surface for air, and through the middle of it: the school opens before it
// and closes behind it. It catches nothing that is seen.
import * as THREE from 'three';
import {TAU, clamp, lerp, smooth, mkRng, groundAt, WAY_AT} from '../world/world.js';
import {GREAT, courseOf} from '../world/school.js';
import {layer, STROKE_SIZE, strokeMesh, strokeMat, uniforms} from '../paint/brush.js';
import {COMMON, day, hang, lit, SURF, cam} from '../paint/paint.js';
import {FAUNA} from '../world/nature.js';
import {fishFrame} from './fishes.js';

/* LAG: what share of the way between the head and the tail of the school a fish at the tail is behind in time; the rest
   it is behind in place alone. LION: how fast the sea lion swims about the school and through it (metres a second: it
   travels at 2.8 to 4.2 and can do 11); OPEN: how far round it the school opens; SIDE: the same round the line from the eye to it, close before it and behind it, so that
   the hole is seen from the side as well; EYE: the same for the eye; STEP: the
   seconds between two places of the sea lion's round. A sardine's tail beats SHBEAT times a second */
const LAG = 0.25,
  LION = [2.6, 4],
  OPEN = 2.4,
  SIDE = 1.9,
  EYE = 2.3,
  STEP = 0.1,
  sardine = FAUNA.sardine,
  sealion = FAUNA.sealion,
  PACE = sardine.speed,
  PLACES = GREAT.round,
  format = value => value.toFixed(3),
  sin = Math.sin,
  cos = Math.cos;
const COURSE_TEXTURE = new THREE.DataTexture(new Float32Array(PLACES * 4), PLACES, 1, THREE.RGBAFormat, THREE.FloatType);
const UNIFORMS = {
  uShW: {value: COURSE_TEXTURE}, uShA: {value: new THREE.Vector4()}, uShE: {value: new THREE.Vector4(1, 0, 1, 0)},
  uShS: {value: new THREE.Vector4(GREAT.long, GREAT.wide, GREAT.high, 0)}, uShH: {value: new THREE.Vector4(0, 1e4, 0, 0)},
  uShG: {value: new THREE.Vector3(1, 0, 0)}, uShT: {value: new THREE.Vector3()}, uShB: {value: new THREE.Vector3()},
  uShW2: {value: new THREE.Vector3()}, uShD: {value: new THREE.Vector3()}
};
const DEFINES = [
  'SHOAL', 'SHLAG ' + format(LAG), 'SHPACE ' + format(PACE), 'SHNT ' + PLACES.toFixed(1), 'SHSIZE ' + format(sardine.size),
  'SHDEEP ' + format(sardine.deep), 'SHLION 4.0', 'SHSIDE ' + format(SIDE), 'SHEYE ' + format(EYE ** 3), 'SHBEAT 5.0'
];
/* afar: a soft stroke for each fish, that thins out where it is smaller than a pixel or two; near (below): the whole
   fish, solid, so that one hides another, after the pattern of this mesh, and only those parts of the school that may
   hold a fish NEAR pixels long in the picture: just before the brush begins to paint its strokes. PARTS: of how many
   pieces each of the eleven strokes is */
const PARTS = [4, 4, 3, 2, 2, 2, 2, 4, 2, 2, 2],
  NEAR = 25,
  fishes = layer(GREAT.n[1]),
  afar = hang(strokeMesh(fishes, strokeMat(COMMON, DEFINES, {blend: true, minPx: 1.8, uniforms: UNIFORMS}), 2), 7.3),
  pattern = strokeMesh(layer(1), strokeMat(COMMON, [...DEFINES, 'SHPART'], {uniforms: UNIFORMS}), PARTS);
afar.visible = false;

/* the school of the world on the easel: great as world.js gives it (null: none), course laid out (courseOf), round: the
   sea lion's (lionRound) */
let great = null,
  shoalOf = null,
  course = null,
  round = null,
  depth = 0,
  away = false,
  now = 0;
const LION_ANIMAL = {x: 0, y: 1e4, z: 0, h: 0, pitch: 0, k: 0, cycle: 0, am: 1, seed: 0.37, s: 1, v: 0, vy: 0};

export function shoalWorld(world) {
  const group = world.groups.find(entry => entry.great);
  great = group ? group.great : null;
  shoalOf = world;
  now = 0;
  away = false;
  afar.visible = !!great;
  for (const mesh of near) mesh.visible = false;
  if (!great) {
    fishes.n = 0;
    afar.sync(0, 0);
    return;
  }
  const R = mkRng(world.seed * 919 + 11),
    data = fishes.a;
  fishes.n = Math.min(great.n, fishes.max);
  for (let i = 0; i < fishes.n; i++) {
    /* evenly through a body that is blunt in front and drawn out behind, a few just outside it */
    const offset = i * STROKE_SIZE,
      up = R() * 2 - 1,
      about = R() * TAU,
      out = Math.pow(R(), 0.36) * 1.04,
      flat = Math.sqrt(1 - up * up) * out,
      along = cos(about) * flat;
    data.fill(0, offset, offset + STROKE_SIZE);
    data[offset] = along;
    data[offset + 1] = sin(about) * flat * (1 + 0.22 * along);
    data[offset + 2] = up * out * (1 + 0.18 * along);
    /* the first guide swims in the very middle: it is the one the eye goes by */
    if (!i) data[0] = data[1] = data[2] = 0;
    data[offset + 3] = lerp(0.9, 1.1, R());
    data[offset + 4] = R();
    data[offset + 5] = R();
    data[offset + 6] = R();
    data[offset + 7] = R();
    data[offset + 8] = R();
    data[offset + 19] = 0.12;
    data[offset + 23] = 1;
  }
  boxes = boxed();
  afar.sync();
  course = courseOf(world, great.ring);
  COURSE_TEXTURE.image.data.set(course.at);
  COURSE_TEXTURE.needsUpdate = true;
  round = lionRound(mkRng(world.seed * 929 + 13));
  depth = 0;
  for (let i = 1; i < PLACES * 4; i += 4 * 64) depth += course.at[i] / (PLACES / 64);
  dye();
}
/* a sardine in the light it swims in, half way up its course (depth): its flank as lit from beside, its back, its belly,
   the dark of its spots */
function dye() {
  UNIFORMS.uShT.value.set(...lit(sardine.col, [0.94, 0.34, 0], 1, depth));
  UNIFORMS.uShB.value.set(...lit([0.1, 0.2, 0.25], [0, 1, 0], 1, depth));
  UNIFORMS.uShW2.value.set(...lit(sardine.col2, [0.8, -0.6, 0], 1, depth));
  UNIFORMS.uShD.value.set(...lit([0.05, 0.06, 0.08], [0.94, 0.34, 0], 1, depth));
}
/* in a day that passes the school is not there by night (fauna.js: WHO COMES AND GOES): nothing of it is drawn, and it
   swims on along its course, so that it is where it would have been when it is back */
export function shoalAway() {
  if (!great || away) return;
  away = true;
  afar.visible = false;
  for (const mesh of near) mesh.visible = false;
}

/* THE FISH THAT ARE NEAR. The body of the school is divided into boxes, and the layer is put in their order (but for the
   guides, which stay in front). from, count: the fish of a box; one: the fish in its middle; reach: how far the others
   are from that one at the most, with what the swells of the school add. Each box has a mesh of its own, a window on the
   one buffer that afar has too. Nothing goes to the card while the school swims: one mesh, filled anew with the fish
   that came near, cost Firefox up to 17 ms a frame */
const BOXES = [12, 7, 6],
  near = [];
let boxes = [];
function boxed() {
  const data = fishes.a,
    found = new Map(),
    from = GREAT.guides;
  for (let i = from; i < fishes.n; i++) {
    const at = [0, 1, 2].map(q => clamp(Math.floor((data[i * STROKE_SIZE + q] / 2.3 + 0.5) * BOXES[q]), 0, BOXES[q] - 1)),
      key = (at[0] * BOXES[1] + at[1]) * BOXES[2] + at[2];
    if (!found.has(key)) found.set(key, []);
    found.get(key).push(i);
  }
  const sorted = new Float32Array((fishes.n - from) * STROKE_SIZE),
    list = [];
  let next = from;
  for (const members of found.values()) {
    const middle = [0, 1, 2].map(q => members.reduce((sum, i) => sum + data[i * STROKE_SIZE + q], 0) / members.length),
      off = (i, to) =>
        Math.hypot(
          (data[i * STROKE_SIZE] - to[0]) * GREAT.long,
          (data[i * STROKE_SIZE + 1] - to[1]) * GREAT.wide * 1.34,
          (data[i * STROKE_SIZE + 2] - to[2]) * GREAT.high * 1.34
        ),
      one = members.reduce((best, i) => (off(i, middle) < off(best, middle) ? i : best)),
      its = [0, 1, 2].map(q => data[one * STROKE_SIZE + q]),
      reach = Math.max(...members.map(i => off(i, its))) * 1.1 + 0.4;
    list.push({from: next, count: members.length, one: next + members.indexOf(one), reach});
    for (const i of members) {
      sorted.set(data.subarray(i * STROKE_SIZE, (i + 1) * STROKE_SIZE), (next - from) * STROKE_SIZE);
      next++;
    }
  }
  data.set(sorted, from * STROKE_SIZE);
  list.unshift({from: 0, count: from, one: 0, reach: 1e3});
  list.forEach((box, i) => {
    if (!near[i]) {
      const geometry = new THREE.InstancedBufferGeometry();
      geometry.setAttribute('position', pattern.geometry.getAttribute('position'));
      geometry.setIndex(pattern.geometry.getIndex());
      geometry.setDrawRange(0, pattern.geometry.drawRange.count);
      near[i] = hang(new THREE.Mesh(geometry, pattern.material), 7.2);
      near[i].frustumCulled = near[i].visible = false;
    }
    for (let k = 0; k < 8; k++)
      near[i].geometry.setAttribute(
        'a' + k,
        new THREE.InterleavedBufferAttribute(afar.userData.ib, 4, box.from * STROKE_SIZE + k * 4)
      );
    near[i].geometry.instanceCount = box.count;
  });
  return list;
}
/* which boxes are drawn as whole fish now: those that may hold a fish NEAR pixels long in the picture. zoom 1 is a lens
   of 50 degrees */
const boxAt = [0, 0, 0, 0];
function gather(t, lion, zoom) {
  const res = uniforms.uRes.value,
    range = (1.1 * sardine.size * zoom * (res.y / 2 / 0.4663)) / NEAR,
    place = placeOf(t),
    off = Math.hypot(courseAt(place, 0) - cam.x, courseAt(place, 1) - cam.y, courseAt(place, 2) - cam.z),
    any = off < range + GREAT.long * 1.4,
    /* half of what the lens sees to each side, and up */
    wide = Math.atan((0.4663 / zoom) * (res.x / res.y)),
    high = Math.atan(0.4663 / zoom),
    ahead = [sin(cam.yaw) * cos(cam.pitch), sin(cam.pitch), -cos(cam.yaw) * cos(cam.pitch)],
    above = [-sin(cam.yaw) * sin(cam.pitch), cos(cam.pitch), cos(cam.yaw) * sin(cam.pitch)],
    lionFar = Math.max(Math.hypot(lion[0] - cam.x, lion[1] - cam.y, lion[2] - cam.z), 0.1),
    toLion = [(lion[0] - cam.x) / lionFar, (lion[1] - cam.y) / lionFar, (lion[2] - cam.z) / lionFar];
  boxes.forEach((box, i) => {
    near[i].visible = any;
    if (!any) return;
    fishAt(box.one, t, cam, lion, boxAt);
    const x = boxAt[0] - cam.x,
      y = boxAt[1] - cam.y,
      z = boxAt[2] - cam.z,
      along = x * ahead[0] + y * ahead[1] + z * ahead[2],
      /* how far it is outside the picture's edges */
      beside = Math.max(
        Math.abs(x * cos(cam.yaw) + z * sin(cam.yaw)) * cos(wide) - along * sin(wide),
        Math.abs(x * above[0] + y * above[1] + z * above[2]) * cos(high) - along * sin(high)
      ),
      lx = boxAt[0] - lion[0],
      ly = boxAt[1] - lion[1],
      lz = boxAt[2] - lion[2],
      before = lx * lion[3] + ly * lion[4] + lz * lion[5],
      /* where the sea lion parts them, two fish of a box may go to either side */
      parted = before > -10 && before < 7 && lx * lx + ly * ly + lz * lz - before * before < 16,
      /* and where it parts for the eye that looks at the sea lion */
      sight = x * toLion[0] + y * toLion[1] + z * toLion[2],
      aside = sight > lionFar - 13 && sight < lionFar + 11 && x * x + y * y + z * z - sight * sight < 25,
      reach = box.reach + (parted ? OPEN : 0) + (aside ? SIDE : 0);
    near[i].visible = Math.hypot(x, y, z) - reach < range && beside < reach;
  });
}

/* where on its course the middle of the school is at a time, in places; and which way the school lies there */
const placeOf = t => (great.at + (t * PACE) / course.length) * PLACES;
const lieAt = t => {
  const place = placeOf(t),
    cell = Math.floor(place),
    turns = Math.floor(cell / PLACES),
    i = cell - turns * PLACES,
    whole = great.ring.dir * TAU,
    next = i + 1 < PLACES ? course.lie[i + 1] : course.lie[0] + whole;
  return lerp(course.lie[i], next, place - cell) + turns * whole;
};
const courseAt = (place, q) => {
  const cell = Math.floor(place),
    i = ((cell % PLACES) + PLACES) % PLACES,
    j = (i + 1) % PLACES;
  return lerp(course.at[i * 4 + q], course.at[j * 4 + q], place - cell);
};

/* WHERE A FISH IS at a time: the same sum as shAt in brush.js. index: which of the layer; eye, lion: [x, y, z] of what
   it makes way for, or null; lion has which way it swims as well. Into out: x, y, z, and how it rolls */
function fishAt(index, t, eye, lion, out) {
  const data = fishes.a,
    offset = index * STROKE_SIZE,
    along0 = data[offset],
    aside0 = data[offset + 1],
    up0 = data[offset + 2],
    own1 = data[offset + 4],
    own2 = data[offset + 5],
    own3 = data[offset + 6],
    far = great.far,
    place = placeOf(t) + ((along0 * GREAT.long * LAG) / course.length) * PLACES,
    lie = lieAt(t),
    wide = 1 + 0.22 * sin(2.6 * along0 + 0.05 * t + far) + 0.12 * sin(5.3 * along0 - 0.07 * t),
    high = 1 + 0.24 * sin(2.1 * along0 - 0.045 * t + 2 * far) + 0.1 * sin(6.1 * along0 + 0.08 * t),
    along = along0 * GREAT.long * (1 - LAG) + 0.18 * sin(0.5 * t + own1 * 40),
    aside = aside0 * GREAT.wide * wide + 1.6 * sin(2.4 * along0 + 0.05 * t + far) + 0.15 * sin(0.43 * t + own1 * 23),
    up = up0 * GREAT.high * high + 1.2 * sin(2.9 * along0 - 0.06 * t + 1.7 * far) + 0.12 * sin(0.57 * t + own1 * 31);
  let roll =
    clamp(courseAt(place, 3) * 7, -0.5, 0.5) +
    (0.34 + 0.16 * sin(0.09 * t + far)) * sin(5 * along0 - 1.1 * t + 1.3 * aside0 + 0.8 * up0) +
    0.08 * sin(0.7 * t + own2 * 50);
  let x = courseAt(place, 0) + cos(lie) * along - sin(lie) * aside,
    y = courseAt(place, 1) + up,
    z = courseAt(place, 2) + sin(lie) * along + cos(lie) * aside;
  if (lion) {
    const dx = x - lion[0],
      dy = y - lion[1],
      dz = z - lion[2],
      ahead = dx * lion[3] + dy * lion[4] + dz * lion[5],
      open = OPEN * smooth(-10, -2, ahead) * (1 - smooth(1, 7, ahead)),
      ox = dx - lion[3] * ahead + (own1 - 0.5) * 0.5,
      oy = dy - lion[4] * ahead + (own2 - 0.5) * 0.5,
      oz = dz - lion[5] * ahead + (own3 - 0.5) * 0.5,
      r = Math.sqrt(ox * ox + oy * oy + oz * oz + 0.7),
      push = (Math.cbrt(r ** 3 + open ** 3) - r) / r;
    roll += ((0.7 * open) / OPEN) * Math.exp(-0.3 * r) * sin(ahead * 0.5 + own3);
    x += ox * push;
    y += oy * push;
    z += oz * push;
  }
  if (lion && eye) {
    let wx = lion[0] - eye.x,
      wy = lion[1] - eye.y,
      wz = lion[2] - eye.z;
    const far = Math.max(Math.hypot(wx, wy, wz), 0.1);
    wx /= far;
    wy /= far;
    wz /= far;
    const dx = x - eye.x,
      dy = y - eye.y,
      dz = z - eye.z,
      along = dx * wx + dy * wy + dz * wz,
      open = SIDE * smooth(6, 12, far) * smooth(far - 10, far - 2, along) * (1 - smooth(far + 1, far + 8, along)),
      ox = dx - wx * along + (own1 - 0.5) * 0.5,
      oy = dy - wy * along + (own2 - 0.5) * 0.5,
      oz = dz - wz * along + (own3 - 0.5) * 0.5,
      r = Math.sqrt(ox * ox + oy * oy + oz * oz + 1),
      push = (Math.cbrt(r ** 3 + open ** 3) - r) / r;
    x += ox * push;
    y += oy * push;
    z += oz * push;
  }
  if (eye) {
    const dx = x - eye.x,
      dy = y - eye.y,
      dz = z - eye.z,
      r = Math.max(Math.hypot(dx, dy, dz), 0.05),
      push = (Math.cbrt(r ** 3 + EYE ** 3) - r) / r;
    x += dx * push;
    y += dy * push;
    z += dz * push;
  }
  out[0] = x;
  out[1] = y;
  out[2] = z;
  out[3] = roll;
  return out;
}

/* THE SEA LION'S ROUND, about the middle of the school: three times through it, each time from another side, and between
   them wide about it, once up to the surface for air. Laid as a closed line through a few places, smoothed, and set out
   at even steps of time at the pace it swims (LION: faster where it goes through). A row of four for each step: x,
   height, z from the middle, and how much of its height is the surface's and not the school's */
function lionRound(R) {
  const corners = [],
    side = R() < 0.5 ? 1 : -1;
  let bearing = R() * TAU;
  for (let pass = 0; pass < 3; pass++) {
    const climb = lerp(-1.4, 1.4, R()),
      add = (angle, off, height, air = 0) => corners.push([cos(angle) * off, height, sin(angle) * off, air]);
    add(bearing, 17, -climb);
    add(bearing, 8, -climb * 0.5);
    add(bearing + Math.PI, 8, climb * 0.5);
    add(bearing + Math.PI, 17, climb);
    const back = bearing + Math.PI;
    add(back + side * 0.75, 24, 1.5, pass === 1 ? 0 : 0.6);
    add(back + side * 1.6, 25, 2, pass === 1 ? 0.2 : 1);
    add(back + side * 2.4, 23, 1, pass === 1 ? 0 : 0.5);
    bearing = back + side * lerp(2.9, 3.5, R());
  }
  /* a closed line through them (Catmull and Rom), in fine steps, its corners rounded */
  const each = 80,
    count = corners.length * each,
    line = new Float64Array(count * 4),
    soft = new Float64Array(count * 4);
  for (let i = 0; i < count; i++) {
    const c = Math.floor(i / each),
      t = (i % each) / each,
      [p0, p1, p2, p3] = [-1, 0, 1, 2].map(k => corners[(c + k + corners.length) % corners.length]);
    for (let q = 0; q < 4; q++)
      line[i * 4 + q] =
        0.5 *
        (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t * t +
          (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t * t * t);
  }
  for (const [source, target] of [[line, soft], [soft, line]])
    for (let i = 0; i < count; i++)
      for (let q = 0; q < 4; q++) {
        let sum = 0;
        for (let k = -36; k <= 36; k++) sum += source[((i + k + count) % count) * 4 + q];
        target[i * 4 + q] = sum / 73;
      }
  /* the seconds it takes to each place, and then its places at even steps of time */
  const seconds = [0];
  for (let i = 0; i < count; i++) {
    const a = i * 4,
      b = ((i + 1) % count) * 4,
      off = Math.hypot(line[a], line[a + 2]),
      speed = lerp(LION[1], LION[0], smooth(10, 19, off));
    const step = Math.hypot(line[b] - line[a], line[b + 1] - line[a + 1], line[b + 2] - line[a + 2]);
    seconds.push(seconds[i] + step / speed);
  }
  const steps = Math.round(seconds[count] / STEP),
    out = new Float64Array(steps * 4);
  let j = 0;
  for (let i = 0; i < steps; i++) {
    const want = (seconds[count] * i) / steps;
    while (seconds[j + 1] < want) j++;
    const t = (want - seconds[j]) / (seconds[j + 1] - seconds[j]);
    for (let q = 0; q < 4; q++) out[i * 4 + q] = lerp(line[j * 4 + q], line[((j + 1) % count) * 4 + q], t);
  }
  return {steps, out};
}
/* where it is at a time, into out: over the ground, and no higher than its back at the surface */
const lionScratch = [0, 0, 0, 0];
function lionAt(t, out) {
  const at = t / STEP + round.steps * great.at,
    cell = Math.floor(at),
    i = ((cell % round.steps) + round.steps) % round.steps,
    j = (i + 1) % round.steps,
    place = placeOf(t);
  for (let q = 0; q < 4; q++) lionScratch[q] = lerp(round.out[i * 4 + q], round.out[j * 4 + q], at - cell);
  out[0] = courseAt(place, 0) + lionScratch[0];
  out[2] = courseAt(place, 2) + lionScratch[2];
  const wanted = lerp(courseAt(place, 1) + lionScratch[1], SURF - 0.5, clamp(lionScratch[3], 0, 1)),
    floor = groundAt(shoalOf, out[0], out[2]) + 1.5,
    over = wanted - floor;
  out[1] = floor + 0.5 * (over + Math.sqrt(over * over + 1));
  return out;
}

/* EACH FRAME: the numbers the brush asks for, the places of the guides (group.list: the first of the layer), and the sea
   lion where it is, which way it swims and how far its stroke has come. t: seconds since the world opened; opacity: how
   far the animals have come onto the picture; zoom: what the lens enlarges. Gives the sea lion, or null where no school
   is */
const before = [0, 0, 0],
  here = [0, 0, 0],
  after = [0, 0, 0],
  later = [0, 0, 0],
  EPS = 0.15;
export function shoalStep(group, world, t, dt, opacity, zoom) {
  if (!great) return null;
  now = t;
  if (day) {
    away = false;
    afar.visible = true;
    dye();
  }
  const place = placeOf(t),
    lie = lieAt(t),
    lieLater = lieAt(t + 0.2);
  UNIFORMS.uShA.value.set(((place % PLACES) + PLACES) % PLACES, (PLACES * PACE) / course.length, t, great.far);
  UNIFORMS.uShE.value.set(cos(lie), sin(lie), cos(lieLater), sin(lieLater));
  UNIFORMS.uShS.value.w = opacity;
  lionAt(t - EPS, before);
  lionAt(t, here);
  lionAt(t + EPS, after);
  const animal = LION_ANIMAL,
    vx = (after[0] - before[0]) / 2 / EPS,
    vy = (after[1] - before[1]) / 2 / EPS,
    vz = (after[2] - before[2]) / 2 / EPS,
    ax = (after[0] - 2 * here[0] + before[0]) / EPS / EPS,
    az = (after[2] - 2 * here[2] + before[2]) / EPS / EPS,
    flat = Math.hypot(vx, vz) || 1e-3,
    speed = Math.hypot(vx, vy, vz) || 1e-3;
  animal.x = here[0];
  animal.y = here[1];
  animal.z = here[2];
  animal.h = Math.atan2(vz, vx);
  animal.pitch = clamp(Math.atan2(vy, flat), -0.9, 0.9);
  animal.k = (vx * az - vz * ax) / (flat * flat * flat);
  animal.v = speed;
  animal.cycle += (speed * dt) / (fishFrame(sealion).stride * sealion.size);
  UNIFORMS.uShH.value.set(here[0], here[1], here[2], OPEN);
  /* which way it swims, one long: the brush reckons with SHLION metres a second along it (shAt in brush.js) */
  UNIFORMS.uShG.value.set(vx / speed, vy / speed, vz / speed);
  const lion = [here[0], here[1], here[2], vx / speed, vy / speed, vz / speed];
  /* the middle of the school, for the eye (fauna.js: herds; visit.js), and the guides */
  group.ox = group.x = courseAt(place, 0);
  group.y = courseAt(place, 1);
  group.oz = group.z = courseAt(place, 2);
  group.pace = 1;
  for (let i = 0; i < group.list.length; i++) {
    const fish = group.list[i];
    fishAt(i, t, cam, lion, here);
    fishAt(i, t + 0.2, cam, lion, later);
    fish.x = fish.px = here[0];
    fish.y = fish.py = here[1];
    fish.z = fish.pz = here[2];
    fish.h = Math.atan2(later[2] - here[2], later[0] - here[0]);
    fish.v = Math.hypot(later[0] - here[0], later[1] - here[1], later[2] - here[2]) / 0.2;
  }
  gather(t, lion, zoom);
  return animal;
}
/* is the school by the eye (BY metres)? Then it is what there is to see, and the eye goes to no look of its own at
   another kind (main.js: wander) */
const BY = 45;
export function shoalBy() {
  if (!great || away) return false;
  const place = placeOf(now);
  return Math.hypot(courseAt(place, 0) - cam.x, courseAt(place, 1) - cam.y, courseAt(place, 2) - cam.z) < BY;
}
/* where the school will be, for the eye that is sent beside it (visit.js: wayAhead), into WAY_AT as way() does it */
export function shoalAhead(seconds) {
  const place = placeOf(now + seconds),
    lie = lieAt(now + seconds);
  WAY_AT[0] = courseAt(place, 0);
  WAY_AT[1] = courseAt(place, 2);
  WAY_AT[2] = cos(lie);
  WAY_AT[3] = sin(lie);
  return WAY_AT;
}

/* FOR MEASURING (PW.census.shoal). state: where the school and the sea lion are; pace(n): of n fish taken evenly, how fast
   they swim now (metres a second); near: the meshes of its boxes; afar: the one of all */
export const shoal = {
  get on() {
    return !!great;
  },
  near, afar, uniforms: UNIFORMS,
  state(t = now) {
    if (!great) return null;
    const place = placeOf(t),
      lion = lionAt(t, [0, 0, 0]),
      x = courseAt(place, 0),
      y = courseAt(place, 1),
      z = courseAt(place, 2);
    return {
      t, n: fishes.n, x, y, z, turn: courseAt(place, 3), length: course.length, lion,
      apart: Math.hypot(lion[0] - x, lion[1] - y, lion[2] - z), round: round.steps * STEP
    };
  },
  /* fish number i at a time, as it is painted: x, y, z, how it rolls */
  fish: (i, t = now) => fishAt(i, t, cam, lionWay(t), [0, 0, 0, 0]),
  pace(n = 600, dt = 0.1, t = now) {
    const speeds = [],
      a = [0, 0, 0],
      b = [0, 0, 0],
      lionNow = lionWay(t),
      lionLater = lionWay(t + dt);
    for (let i = 0; i < n; i++) {
      const index = Math.floor((i * fishes.n) / n);
      fishAt(index, t, cam, lionNow, a);
      fishAt(index, t + dt, cam, lionLater, b);
      speeds.push(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / dt);
    }
    speeds.sort((p, q) => p - q);
    const at = share => +speeds[Math.min(n - 1, Math.floor(n * share))].toFixed(2);
    return {least: at(0), tenth: at(0.1), middle: at(0.5), ninetieth: at(0.9), most: at(1)};
  }
};
const lionWay = t => {
  const a = lionAt(t - EPS, [0, 0, 0]),
    b = lionAt(t, [0, 0, 0]),
    c = lionAt(t + EPS, [0, 0, 0]),
    way = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    length = Math.hypot(...way) || 1;
  return [...b, way[0] / length, way[1] / length, way[2] / length];
};
