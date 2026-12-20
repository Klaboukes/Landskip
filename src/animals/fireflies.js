// Lights that animals make: the Genji fireflies of a night by a stream (world.js: SCENES, stream).
// THE WAY OF IT. A firefly of 15 mm is not painted: by night it is its light and nothing else. That light is a
// stroke of thick pale paint along the way it has just flown, full where it is and dry where it was: what a long look
// at a flying light leaves, and what the brush is good at. (A soft round glow, the first try, was a blip.) Round its
// head lies a faint breath of the same light; the water mirrors both, and what stands low by the stream takes a
// little of their colour as a swell passes (WASH; uFfW in brush.js).
// That light is the one colour in the picture that is not the world's light (CLAUDE.md, "A colour that belongs to the
// light"): it is the beetle's own (glow in nature.js), and shines in a black light too.
// The males fly slowly over the water and along the banks, each about a place of its own, and glow together: every
// beat (two to four seconds, by where in Japan the stream is) their light swells and fades, softly, never as a flash.
// A swell runs along the stream as a wave. They do so in bouts: a bout begins somewhere and spreads along the stream,
// a few lights first and out of step, then more and more, falling in with each other; after a minute or so it dies
// away, the wood is dark for a while, and it begins again. Those that sit in the grass (the females, and males that
// rest) glow weakly and slowly, each in its own time, all night.
// No firefly is moved here: the brush puts each where it is and gives it its light, from the time alone (FIREFLY in
// brush.js: ffAt, ffGlow). placeAt() and glowAt() below are the same sums, for measuring: change one and the other
// must follow.
import * as THREE from 'three';
import {TAU, SEA, lerp, smooth, mkRng, groundAt, lineAt} from '../world/world.js';
import {layer, STROKE_SIZE, strokeMesh, strokeMat, uniforms} from '../paint/brush.js';
import {COMMON, hang} from '../paint/paint.js';
import {FAUNA} from '../world/nature.js';

/* MAX: the most lights a stream can have; WIDE: how far from the middle of the stream they live, to either side;
   HIGH: above which height over the water the banks have none (they keep to the stream); SIT: the share that sits;
   ON, OFF: over how many seconds a bout comes on at a place and dies away there; OPENS: how many seconds after the
   world opens its first bout begins: the land is painted by then; GAIN: how bright a light is in the picture, beside
   a night's own light; SIZE: half how wide its stroke is, in metres (its glare, not the beetle); TRAIL: how many
   seconds of its flight the stroke lies along; BIG: how wide a stroke is on the picture at the most, of its height;
   WASH: how much of their light what is near takes as a swell passes (the land's colour by night times one and
   this, of their own colour); SOFT: how wide a stroke is in pixels at the least: a thinner one would blink as it
   moves */
export const FIREFLIES = {
  MAX: 8000, WIDE: 36, HIGH: 4.2, SIT: 0.18, ON: 14, OFF: 12, OPENS: 30, GAIN: 2.6, SIZE: 0.05, TRAIL: 0.4,
  BIG: 0.008, WASH: 1
};
const SOFT = 2.2,
  format = value => value.toFixed(2);
/* the brush's own numbers of the lights (brush.js says what each holds), and their colour */
const UNIFORMS = {
  uFfT: uniforms.uFfT, uFfK: uniforms.uFfK, uFfS: uniforms.uFfS, uFfW: uniforms.uFfW, uFfC: {value: new THREE.Vector3()}
};
/* every light is painted twice from the same numbers: the stroke, and under it a soft breath of light round its head */
const lights = layer(FIREFLIES.MAX),
  kinds = [
    'FIREFLY', 'FFTRAIL ' + format(FIREFLIES.TRAIL), 'FFSIZE ' + format(FIREFLIES.SIZE),
    'FFBIG ' + FIREFLIES.BIG.toFixed(4)
  ],
  options = {blend: true, minPx: SOFT, uniforms: {uFfC: UNIFORMS.uFfC}},
  mesh = hang(strokeMesh(lights, strokeMat(COMMON, kinds, options), 4), 8.7),
  haloMesh = hang(strokeMesh(lights, strokeMat(COMMON, [...kinds, 'FFHALO'], options), 1), 8.65);
mesh.visible = haloMesh.visible = false;

/* the stream of the world on the easel (null: none), and the time there */
let scene = null,
  now = 0;
const sin = Math.sin,
  cos = Math.cos;

/* a new world: every firefly of its stream, with its place and the numbers of its own that the brush asks for (brush.js,
   FIREFLY: a0 the place it keeps to and how bright it is; a1 three numbers of its own: where in its wandering it is,
   how soon it joins a bout, how far out of step it begins; a2 how far along the stream it lives, whether it sits, how
   far it wanders; a4.w how dry the brush that lays its stroke is). They live over the water and on the low banks;
   those that fly, from knee height to the lower boughs */
export function firefliesWorld(world) {
  scene = world.scene && world.scene.kind === 'fireflies' ? world.scene : null;
  mesh.visible = haloMesh.visible = !!scene;
  UNIFORMS.uFfW.value.set(0, 0, 0, 0);
  if (!scene) {
    lights.n = 0;
    mesh.sync(0, 0);
    haloMesh.sync(0, 0);
    return;
  }
  const R = mkRng(world.seed * 977 + 11),
    data = lights.a,
    count = Math.min(scene.n, FIREFLIES.MAX),
    first = scene.from + scene.step,
    last = scene.from + (scene.line.length / 2 - 2) * scene.step;
  lights.n = count;
  for (let i = 0; i < count; i++) {
    const offset = i * STROKE_SIZE;
    let along = 0,
      x = 0,
      z = 0,
      above = 0;
    for (let attempt = 0; attempt < 40; attempt++) {
      along = lerp(first, last, R());
      const [midX, midZ] = lineAt(scene, along),
        [nextX, nextZ] = lineAt(scene, along + 2),
        length = Math.hypot(nextX - midX, nextZ - midZ) || 1,
        aside = (R() * 2 - 1) * FIREFLIES.WIDE;
      x = midX - ((nextZ - midZ) / length) * aside;
      z = midZ + ((nextX - midX) / length) * aside;
      above = groundAt(world, x, z) - SEA;
      if (R() < (above < 0 ? 0.75 : 1 - smooth(1.4, FIREFLIES.HIGH, above))) break;
    }
    const sits = above > 0.1 && R() < FIREFLIES.SIT / (1 - 0.75 * 0.4),
      height = sits
        ? 0.15 + 0.9 * R() * R()
        : 0.7 + 4.2 * Math.pow(R(), 1.6) + (above > 0.5 && R() < 0.12 ? 3 * R() : 0),
      reach = sits ? 0 : Math.min(lerp(1, 3.2, R()), (height - 0.35) / 0.32);
    data.fill(0, offset, offset + STROKE_SIZE);
    data[offset] = x;
    data[offset + 1] = SEA + Math.max(above, 0) + height;
    data[offset + 2] = z;
    data[offset + 3] = lerp(0.6, 1.3, R());
    data[offset + 4] = R();
    data[offset + 5] = R();
    data[offset + 6] = R();
    data[offset + 7] = R();
    data[offset + 8] = along;
    data[offset + 9] = sits ? 1 : 0;
    data[offset + 10] = reach;
    data[offset + 11] = -1e3;
    data[offset + 19] = lerp(0.5, 0.95, R());
    data[offset + 23] = 1;
  }
  mesh.sync();
  haloMesh.sync();
  const glow = FAUNA.genji.glow;
  UNIFORMS.uFfC.value.set(glow[0] * FIREFLIES.GAIN, glow[1] * FIREFLIES.GAIN, glow[2] * FIREFLIES.GAIN);
  UNIFORMS.uFfT.value.set(0, scene.beat, scene.bout + scene.lull, scene.bout);
  /* the first bout begins some while after the world opens, at the place the eye looks at */
  UNIFORMS.uFfK.value.set(scene.wave, scene.front, -FIREFLIES.OPENS - 8 * scene.far + scene.ahead / scene.front, 0);
  UNIFORMS.uFfS.value.set(scene.x, scene.z, scene.ux, scene.uz);
  uniforms.uFfB.value.set(FIREFLIES.ON, FIREFLIES.OFF, scene.ahead * 0.6, 0);
  UNIFORMS.uFfW.value.set(glow[0] * FIREFLIES.WASH, glow[1] * FIREFLIES.WASH, glow[2] * FIREFLIES.WASH, 0);
  now = 0;
}

/* each frame: the time since the world opened, and how far the animals have come onto the picture */
export function firefliesStep(t, opacity) {
  if (!scene) return;
  now = t;
  UNIFORMS.uFfT.value.x = t;
  UNIFORMS.uFfK.value.w = opacity;
  UNIFORMS.uFfW.value.w = opacity;
}

/* WHERE ONE IS at a time, and HOW BRIGHT: the same sums as ffAt and ffGlow in brush.js. i: which firefly */
function placeAt(t, i, out) {
  const data = lights.a,
    offset = i * STROKE_SIZE,
    turn = data[offset + 4] * TAU,
    reach = data[offset + 10];
  const weave = [0.07 * sin(t * 1.1 + turn * 11), 0.06 * sin(t * 1.4 + turn * 13), 0.07 * cos(t * 0.9 + turn * 17)];
  out[0] = data[offset] + reach * (sin(t * 0.13 + turn) + 0.5 * sin(t * 0.31 + turn * 3) + weave[0]);
  out[1] = data[offset + 1] + reach * (0.22 * sin(t * 0.21 + turn * 5) + 0.1 * sin(t * 0.47 + turn * 2) + weave[1]);
  out[2] = data[offset + 2] + reach * (cos(t * 0.11 + turn * 2) + 0.5 * sin(t * 0.27 + turn * 7) + weave[2]);
  return out;
}
/* how far a bout has come on at a place along the stream, 0 to 1 */
function boutAt(t, along) {
  const cycle = scene.bout + scene.lull,
    age = t + UNIFORMS.uFfK.value.z - along / scene.front,
    since = age - Math.floor(age / cycle) * cycle;
  return smooth(0, FIREFLIES.ON, since) * (1 - smooth(scene.bout - FIREFLIES.OFF, scene.bout, since));
}
function glowAt(t, i) {
  const data = lights.a,
    offset = i * STROKE_SIZE,
    joins = data[offset + 5],
    step = data[offset + 6],
    along = data[offset + 8];
  if (data[offset + 9] > 0.5) {
    const slow = 0.5 - 0.5 * cos(TAU * (t / (5 + 4 * joins) + step));
    return 0.35 * slow * slow;
  }
  const bout = boutAt(t, along),
    joined = smooth(joins * 0.8, joins * 0.8 + 0.2, bout),
    pulse = 0.5 - 0.5 * cos(TAU * ((t - along / scene.wave) / scene.beat + (step - 0.5) * lerp(0.9, 0.12, bout)));
  return joined * pulse * pulse * pulse;
}

/* FOR MEASURING (PW.census.fireflies). state: how far the bout has come on where the eye looks, and of n fireflies
   taken evenly how many glow now (above a tenth of their light), how many sit; pace(n): how fast n of them fly now
   (the middle one and the fastest, metres a second) */
export const fireflies = {
  get on() {
    return !!scene;
  },
  state(n = 600) {
    if (!scene) return null;
    let lit = 0,
      sitting = 0;
    for (let k = 0; k < n; k++) {
      const i = Math.floor((k * lights.n) / n);
      if (glowAt(now, i) > 0.1) lit++;
      if (lights.a[i * STROKE_SIZE + 9] > 0.5) sitting++;
    }
    return {t: now, n: lights.n, beat: scene.beat, bout: boutAt(now, scene.ahead), lit, sitting, of: n};
  },
  pace(n = 300, dt = 0.2) {
    if (!scene) return null;
    const speeds = [],
      here = [0, 0, 0],
      later = [0, 0, 0];
    for (let k = 0; k < n; k++) {
      const i = Math.floor((k * lights.n) / n);
      if (lights.a[i * STROKE_SIZE + 9] > 0.5) continue;
      placeAt(now, i, here);
      placeAt(now + dt, i, later);
      speeds.push(Math.hypot(later[0] - here[0], later[1] - here[1], later[2] - here[2]) / dt);
    }
    speeds.sort((p, q) => p - q);
    return {of: speeds.length, middle: speeds[speeds.length >> 1], most: speeds[speeds.length - 1]};
  }
};
