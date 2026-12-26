// A BAND OF FLAMINGOS (bands.js says where it lies): thousands of birds that wade along a shore, all the same way, their
// heads down. No page could move them one by one, so the brush does it (BAND in brush.js): each bird's place along the
// shore is laid down once, and where it is by now, how it steps and feeds, and, for the few hundred that go up now and
// then, where they fly, follows from the time alone. So none can be lost or jump, and there is one painter for a bird
// far off and near, on its legs and on the wing: seven strokes, of which the small ones come in as it grows on the
// picture. bandAt is the same sum here, for the eye that is sent to them and for measuring; change one and the other
// must follow. The water mirrors them as it does all that stands.
import * as THREE from 'three';
import {SEA, TAU, clamp, lerp, mix3, mkRng, smooth, times} from '../world/world.js';
import {FAUNA} from '../world/nature.js';
import {STROKE_SIZE, layer, strokeMat, strokeMesh} from '../paint/brush.js';
import {COMMON, SUNH, day, hang, heightAt, lit} from '../paint/paint.js';
import {flyFrame} from './fliers.js';
import {lastRise, sinceAlarm, waysOf} from './rising.js';

/* WAVE: seconds by which a bird a metre further along turns back later; SHARP: how suddenly the band turns back (1: at
   once). STRIDE: metres of two steps, in heights of the bird. HIP: how high the middle of its body is as it stands (the
   legs of its frame in waders.js), AFLOAT: how high over the water as it swims, in the same measure. RUN: seconds it
   runs over the water before it is off; CLIMB, SINK: how long the sheet goes up and comes down; WIDER, LEAN: how far it
   opens in the air, how steep it leans, SPREAD: how long it takes for both, FURTHEST: metres that the outer birds go
   aside for it at most, or they would fly faster than a flamingo does; ALARM: metres a second at which the alarm runs
   through it (rising.js has the same for geese) */
const FLAMINGO = {
  WAVE: 0.16, SHARP: 0.985, STRIDE: 0.5, HIP: 0.48, AFLOAT: 0.1, RUN: 2.6, CLIMB: 11, SINK: 15, WIDER: 1.5, LEAN: 0.34,
  SPREAD: 21, FURTHEST: 11, ALARM: 21
};
const MOST_BIRDS = 4400,
  STROKES = 7,
  WING_STROKES = 4,
  /* on the water: two half rings round the legs of each, SPLASHES of one of the sheet, two at each step it runs */
  RING = 12,
  SPLASH = 13,
  SPLASHES = 10,
  /* the strokes that stand for the band from afar: their number, and for how many birds each of them */
  TONE = 11,
  TONE_BIRDS = 7,
  PATH = 512,
  WAY = 1024,
  WAYS = 4;
const pathData = new Float32Array(PATH * 4),
  pathTexture = new THREE.DataTexture(pathData, PATH, 1, THREE.RGBAFormat, THREE.FloatType),
  wayData = new Float32Array(WAY * WAYS * 2 * 4),
  wayTexture = new THREE.DataTexture(wayData, WAY, WAYS * 2, THREE.RGBAFormat, THREE.FloatType);
const UNIFORMS = {
  uBnW: {value: pathTexture}, uBnF: {value: wayTexture}, uBnA: {value: new THREE.Vector4()},
  uBnT: {value: new THREE.Vector4()}, uBnS: {value: new THREE.Vector4()}, uBnC: {value: new THREE.Vector4()},
  uBnK: {value: new THREE.Vector4()}, uBnUp: {value: new THREE.Vector3()}, uBnLow: {value: new THREE.Vector3()},
  uBnTip: {value: new THREE.Vector3()}, uBnW2: {value: 0}, uBnLean: {value: 0}, uBnLit: {value: new THREE.Vector3(1, 1, 1)}
};
const strokes = layer(16),
  mesh = hang(
    strokeMesh(
      strokes,
      strokeMat(
        COMMON,
        [
          'WORLD', 'BAND', 'FLOAT', 'FORM',
          ...['WAVE', 'SHARP', 'STRIDE', 'RUN', 'CLIMB', 'SINK', 'SPREAD'].map(
            name => 'BN' + name + ' ' + FLAMINGO[name].toFixed(4)
          )
        ],
        {blend: true, minPx: 1.5, uniforms: UNIFORMS}
      ),
      4
    ),
    7.2
  );
mesh.visible = false;

/* the band of the world on the easel: group (fauna.js), band (bands.js), birds: of each its place and its own numbers,
   late: how long after the alarm it goes, or -1 */
let band = null,
  birds = [],
  ways = null,
  chosen = null,
  dye = null,
  size = 1,
  sheet = null;

/* a new world: the birds, and the strokes of each */
export function bandWorld(world) {
  const entry = world.groups.find(group => group.band);
  band = entry ? entry.band : null;
  birds = [];
  ways = chosen = sheet = null;
  strokes.n = 0;
  mesh.visible = false;
  if (!band) {
    mesh.sync(0, 0);
    return;
  }
  const def = entry.species.def,
    R = mkRng(world.seed * 733 + 19),
    period = (TAU * band.march) / (band.pace * Math.asin(FLAMINGO.SHARP));
  size = def.size;
  pathData.fill(0);
  for (let i = 0; i < PATH; i++) pathData.set(band.path[Math.min(i, band.path.length - 1)], i * 4);
  pathTexture.needsUpdate = true;
  UNIFORMS.uBnA.value.set(band.march, TAU / period, band.phase, band.along);
  const flying = flyFrame(FAUNA.flamingoflight);
  UNIFORMS.uBnK.value.set(size, FLAMINGO.HIP, FLAMINGO.AFLOAT, flying.mid);
  UNIFORMS.uBnC.value.set(0, 0, flying.hz, flying.amp);
  sheet = band.sheet ? {...band.sheet} : null; /* its own copy: the world is not written in */
  const lateOf = new Map();
  if (sheet) {
    const base = Math.max(heightAt(sheet.x, sheet.z), SEA),
      crowd = {own: band.own, wind: band.wind, rises: band.rises};
    ({ways, chosen} = waysOf({g: {crowd, rad: sheet.rad}}, def, sheet.x, sheet.z, base));
    chosen.forEach((which, row) => {
      const way = ways[which];
      for (let i = 0; i < WAY; i++) {
        const k = Math.min(i, way.count - 1);
        wayData.set([way.x[k], way.z[k], way.h[k], way.roll[k]], (row * 2 * WAY + i) * 4);
      }
    });
    wayTexture.needsUpdate = true;
    sheet.base = base;
    UNIFORMS.uBnW2.value = Math.min(FLAMINGO.WIDER - 1, FLAMINGO.FURTHEST / sheet.rad);
    UNIFORMS.uBnLean.value = Math.min(FLAMINGO.LEAN * FLAMINGO.WIDER, FLAMINGO.FURTHEST / sheet.rad);
    const fromX = sheet.x + Math.cos(sheet.alarm) * sheet.rad,
      fromZ = sheet.z + Math.sin(sheet.alarm) * sheet.rad;
    for (const i of sheet.birds) {
      const at = band.path[Math.round(band.spots[i][0] / band.along)];
      lateOf.set(i, Math.hypot(at[0] - fromX, at[1] - fromZ) / FLAMINGO.ALARM + 0.7);
    }
  }
  /* its colours, by the light there is: a bird is round, so the light is taken as it falls on a back, and under it. Three
     numbers of a colour: in a day that passes lit gives a fourth */
  const y = SEA + size * 0.6,
    paint = (albedo, way = 0.35, high = 0.75) => lit(albedo, [SUNH[0] * way, high, SUNH[2] * way], 1, y).slice(0, 3),
    deep = def.col2 || def.col,
    /* a body is the kind's own pink, or paler: a band is of birds of every age and state (PALE: the palest) */
    PALE = [0.95, 0.83, 0.82],
    coloursOf = pale => {
      const body = mix3(def.col, PALE, pale),
        wing = mix3(deep, def.col, pale * 0.9);
      return [
        [paint(body), paint(mix3(body, deep, 0.3))], [paint(wing), paint(times(wing, 0.82))],
        [paint(body), paint(body)], [paint(body), paint(mix3(body, deep, 0.2))],
        [paint(def.bill), paint(times(def.bill, 0.45))], [paint(def.legc), paint(def.legc)],
        [paint(times(def.legc, 0.85)), paint(times(def.legc, 0.85))]
      ];
    },
    flight = FAUNA.flamingoflight,
    none = [0, 0, 0],
    opened = paint([1, 1, 1]);
  /* a bird's own strokes keep the light they were laid in; in a day that passes the brush gives them the light there is
     over that one (uBnLit) */
  dye = () => {
    UNIFORMS.uBnUp.value.set(...paint(mix3(def.col, deep, 0.5)));
    UNIFORMS.uBnLow.value.set(...paint(flight.under, -0.5, -0.2));
    UNIFORMS.uBnTip.value.set(...paint(def.prim));
    UNIFORMS.uBnLit.value.set(...paint([1, 1, 1]).map((now, i) => now / Math.max(opened[i], 1e-4)));
  };
  dye();
  const count = Math.min(band.spots.length, MOST_BIRDS),
    most = count * (STROKES + 3) + (sheet ? sheet.birds.length * (WING_STROKES + SPLASHES) : 0);
  if (strokes.max < most) {
    strokes.a = new Float32Array(most * STROKE_SIZE);
    strokes.max = most;
  }
  const data = strokes.a,
    stroke = (bird, part, c1, c2, which = 0) => {
      const o = strokes.n++ * STROKE_SIZE;
      data.fill(0, o, o + STROKE_SIZE);
      data.set([bird.along, bird.across, bird.s, bird.ph, ...bird.own, (bird.own[0] + part * 0.137 + which * 0.311) % 1], o);
      data.set([part, bird.late, which, -1e3, ...times(c1, bird.tone), SHAPES[part], ...times(c2, bird.tone), 0.12], o + 8);
      data[o + 23] = 1;
    };
  for (let i = 0; i < count; i++) {
    const [along, across] = band.spots[i];
    birds.push({
      along, across, late: lateOf.has(i) ? lateOf.get(i) + R() * 0.7 : -1,
      s: size * (R() < 0.12 ? lerp(0.78, 0.9, R()) : lerp(0.92, 1.08, R())), ph: R() * TAU, own: [R(), R(), R()],
      tone: lerp(0.88, 1.06, R()), pale: R() ** 1.3 * 0.95
    });
  }
  /* first the tone of the whole, that the birds stand on; not of the sheet, which leaves */
  for (let i = 0; i < count; i += TONE_BIRDS) if (birds[i].late < 0) stroke(birds[i], TONE, ...coloursOf(0.35)[0]);
  /* then the water, that they stand in */
  for (const bird of birds) {
    for (let k = 0; k < 2; k++) stroke(bird, RING, none, none, k);
    if (bird.late >= 0) for (let k = 0; k < SPLASHES; k++) stroke(bird, SPLASH, none, none, k);
  }
  for (const bird of birds) {
    const colours = coloursOf(bird.pale);
    for (let part = 0; part < STROKES; part++) stroke(bird, part, ...colours[part]);
    if (bird.late >= 0) for (let k = 0; k < WING_STROKES; k++) stroke(bird, STROKES + k, none, none);
  }
  mesh.sync();
}
/* the body and the bill are leaves, pointed at both ends, the neck and the legs flat, a wing's hand a flick */
const SHAPES = [2, 2, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 2, 2];

/* the line along the shore at a place along it: x, z, how far the band reaches to either side of it */
function lineAt(along, out) {
  const pos = Math.max(along / band.along, 0),
    cell = Math.min(Math.floor(pos), PATH - 2),
    share = Math.min(pos - cell, 1);
  for (let k = 0; k < 4; k++) out[k] = lerp(pathData[cell * 4 + k], pathData[cell * 4 + 4 + k], share);
  return out;
}
/* how far aside of its own line it has strayed, and how fast it does (bnStray in the shader) */
const strays = [0, 0];
function strayAt(time, {along, across}) {
  const a = along * 0.23 + across * 1.3 + 2 * Math.sin(along * 0.071) + time * 0.083,
    b = along * 0.11 - across * 1.1 + 4 - time * 0.13,
    most = 1 - 0.5 * Math.abs(across);
  strays[0] = most * (1.1 * Math.sin(a) + 0.7 * Math.sin(b));
  strays[1] = most * (1.1 * 0.083 * Math.cos(a) - 0.7 * 0.13 * Math.cos(b));
}
const here = [0, 0, 0, 0],
  before = [0, 0, 0, 0],
  after = [0, 0, 0, 0];
/* where bird i is at a time (seconds since the world opened): x, y (of its feet; of its body as it flies), z, which way
   it heads (h), whether it is up (aloft) and how fast it wades (v), into out. standing: as if it never went up */
export function bandAt(i, time, out = {}, standing = false) {
  const bird = birds[i],
    [r0, r1, r2] = bird.own,
    {value: A} = UNIFORMS.uBnA,
    sharp = FLAMINGO.SHARP,
    u = A.y * (time - bird.along * FLAMINGO.WAVE - r0 * 7) + A.z,
    s = Math.sin(u),
    goes = Math.cos(u) / Math.sqrt(1 - sharp * sharp * s * s),
    along = bird.along + (A.x * Math.asin(sharp * s)) / Math.asin(sharp) +
      0.35 * Math.sin(time * (0.12 + 0.1 * r1) + bird.ph);
  lineAt(along, here);
  lineAt(along - 3, before);
  lineAt(along + 3, after);
  let tx = after[0] - before[0],
    tz = after[1] - before[1];
  const length = Math.hypot(tx, tz) || 1;
  tx /= length;
  tz /= length;
  strayAt(time, bird);
  const across = bird.across * (bird.across > 0 ? here[2] : here[3]) +
      0.25 * Math.sin(time * (0.1 + 0.08 * r2) + r0 * TAU) + strays[0],
    way0 = clamp(goes, -1, 1),
    loose = r2 * 2 - 1;
  out.x = here[0] - tz * across;
  out.z = here[1] + tx * across;
  const ground = heightAt(out.x, out.z);
  out.y = Math.max(ground, SEA + (FLAMINGO.AFLOAT - FLAMINGO.HIP) * bird.s);
  out.h = Math.atan2(tz, tx) + (1 - way0) * (TAU / 4) * (r1 < 0.5 ? 1 : -1) +
    way0 * Math.atan2(strays[1], (A.x * A.y) / Math.asin(sharp)) + 0.4 * loose + 0.9 * loose ** 3 +
    0.12 * Math.sin(time * 0.19 + bird.ph);
  out.v = Math.abs(goes) * band.pace;
  out.aloft = 0;
  if (bird.late < 0 || standing) return out;
  const since = sinceAlarm(band, time) - bird.late,
    way = ways[chosen[riseAt(time)]],
    left = way.seconds - since;
  if (since <= 0 || left <= 0) return out;
  const {RUN, CLIMB, SINK, SPREAD} = FLAMINGO,
    flown = [curve(way.x, since * 10), curve(way.z, since * 10)],
    open = smooth(RUN, RUN + CLIMB, since) * smooth(1, SINK, left),
    spread = smooth(RUN, RUN + SPREAD, since) * smooth(1, 1 + SPREAD, left),
    climbed = smooth(RUN * 0.7, RUN + CLIMB, since) * smooth(0.8, SINK, left),
    turn = UNIFORMS.uBnS.value.w,
    leanAt = turn + since * 0.085,
    relX = out.x - UNIFORMS.uBnC.value.x,
    relZ = out.z - UNIFORMS.uBnC.value.y,
    wider = UNIFORMS.uBnW2.value,
    breath = wider * (1 + 0.4 * Math.sin(since * 0.16 + turn)) * spread;
  out.x += flown[0] + relX * breath + 0.6 * bird.s * Math.sin(since * 0.7 + bird.ph) * open;
  out.z += flown[1] + relZ * breath + 0.6 * bird.s * Math.sin(since * 0.6 + bird.ph * 2.3) * open;
  out.y =
    lerp(out.y, sheet.base, open) + (way.high + 2 * Math.sin(since * 0.13 + turn) * open) * climbed +
    spread * UNIFORMS.uBnLean.value * (relX * Math.cos(leanAt) + relZ * Math.sin(leanAt)) +
    open * ((0.5 * Math.sin(since * 0.8 + bird.ph * 1.7) + 4 * (r2 - 0.5)) * bird.s);
  out.aloft = smooth(0, 0.9, since) * smooth(0, 1.3, left);
  const stands = 1 - smooth(0, 1.6, since) * smooth(0, 2, left),
    leaves = since < left,
    then = bandAt(i, leaves ? time - since : time + left, {}, true).h,
    turned = angle => angle - TAU * Math.floor(angle / TAU + 0.5),
    side = turned(way.h[leaves ? 0 : way.count - 1] - then);
  out.h += (side + turned(curve(way.h, since * 10) - out.h - side)) * (1 - stands);
  out.v = curve(way.v, since * 10);
  return out;
}
/* a table read between its ticks, on a curve that keeps the speed at each (bnWay in the shader) */
function curve(list, pos) {
  const i = Math.min(Math.floor(pos), list.length - 2),
    f = pos - i,
    a = list[Math.max(i - 1, 0)],
    b = list[i],
    c = list[i + 1],
    d = list[Math.min(i + 2, list.length - 1)];
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
/* which rising was the last one, by its number */
function riseAt(time) {
  sinceAlarm(band, time);
  return lastRise;
}

/* each frame: the time, how far the animals have come onto the picture. The birds the eye can be sent to (group.list,
   those in the middle of the band that never go up) are put where they are. Gives nothing */
export function paintBand(group, time, opacity) {
  if (!band) return;
  if (day) dye();
  mesh.visible = opacity > 0 && strokes.n > 0;
  const since = band.rises.length ? sinceAlarm(band, time) : 1e9,
    rise = since < 1e8 ? riseAt(time) : 0;
  UNIFORMS.uBnT.value.set(time, opacity, since, rise);
  if (sheet) {
    const way = ways[chosen[rise]],
      middle = sheet.middle || (sheet.middle = {along: (() => {
        let sum = 0;
        for (const i of sheet.birds) sum += band.spots[i][0];
        return sum / sheet.birds.length;
      })()}),
      {value: A} = UNIFORMS.uBnA,
      u = A.y * (time - middle.along * FLAMINGO.WAVE - 3.5) + A.z;
    /* the middle of the sheet wades on with it */
    lineAt(middle.along + (A.x * Math.asin(FLAMINGO.SHARP * Math.sin(u))) / Math.asin(FLAMINGO.SHARP), here);
    UNIFORMS.uBnC.value.x = here[0];
    UNIFORMS.uBnC.value.y = here[1];
    UNIFORMS.uBnS.value.set(way.seconds, way.high, sheet.base, band.own * TAU);
  }
  group.list.forEach((animal, k) => {
    bandAt(group.members[k], time, animal);
    animal.s = birds[group.members[k]].s / size;
  });
  group.x = group.list[0].x;
  group.z = group.list[0].z;
}
/* which of them the eye can be sent to: n that stand together, in the middle of the band, or beside the sheet */
export function membersOf(entry, n) {
  const {spots, path, along, sheet: up} = entry.band,
    flies = new Set(up ? up.birds : []),
    middle = (path.length * along) / 2;
  return spots
    .map((spot, i) => [Math.hypot(spot[0] - middle, spot[1] * 8), i])
    .filter(([, i]) => i < MOST_BIRDS && !flies.has(i))
    .sort((a, b) => a[0] - b[0])
    .slice(0, n)
    .map(([, i]) => i);
}
/* for measuring: how many birds, those of the sheet, the mesh (geometry.instanceCount=0 takes the band out of the
   picture), how long the way of the next rising takes */
export const flamingos = {
  get birds() {
    return birds;
  },
  get band() {
    return band;
  },
  bandAt,
  mesh,
  seconds: rise => ways[chosen[rise]].seconds
};
