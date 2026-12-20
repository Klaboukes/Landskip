// Lights that animals make: the Genji fireflies of a night by a stream (world.js: SCENES, stream).
// THE WAY OF IT. A firefly of 15 mm is not painted: by night it is its light and nothing else, a soft round glow.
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
import {layer, STROKE_SIZE, strokeMesh, strokeMat} from '../paint/brush.js';
import {COMMON, hang} from '../paint/paint.js';
import {FAUNA} from '../world/nature.js';

/* MAX: the most lights a stream can have; WIDE: how far from the middle of the stream they live, to either side;
   HIGH: above which height over the water the banks have none (they keep to the stream); SIT: the share that sits;
   ON, OFF: over how many seconds a bout comes on at a place and dies away there; OPENS: how many seconds after the
   world opens its first bout begins: the land is painted by then; GAIN: how bright a light is in the picture, beside
   a night's own light; SIZE: half how wide its glow is, in metres; SOFT: and in pixels at the least (FFPX in brush.js):
   a light smaller than that would blink as it moves */
export const FIREFLIES = {MAX: 8000, WIDE: 36, HIGH: 4.2, SIT: 0.18, ON: 14, OFF: 12, OPENS: 30, GAIN: 4.2, SIZE: 0.05};
const SOFT = 2.2,
  format = value => value.toFixed(2);
const UNIFORMS = {
  uFfT: {value: new THREE.Vector4(0, 3, 80, 60)}, uFfK: {value: new THREE.Vector4(25, 7, 0, 0)},
  uFfC: {value: new THREE.Vector3()}
};
const lights = layer(FIREFLIES.MAX),
  mesh = hang(
    strokeMesh(
      lights,
      strokeMat(
        COMMON,
        [
          'FIREFLY', 'FFPX ' + format(SOFT), 'FFSIZE ' + format(FIREFLIES.SIZE), 'FFON ' + format(FIREFLIES.ON),
          'FFOFF ' + format(FIREFLIES.OFF)
        ],
        {blend: true, minPx: 0.5, uniforms: UNIFORMS}
      ),
      1
    ),
    8.7
  );
mesh.visible = false;

/* the stream of the world on the easel (null: none), and the time there */
let scene = null,
  now = 0;
const sin = Math.sin,
  cos = Math.cos;

/* a new world: every firefly of its stream, with its place and the numbers of its own that the brush asks for (brush.js,
   FIREFLY: a0 the place it keeps to and how bright it is; a1 three numbers of its own: where in its wandering it is,
   how soon it joins a bout, how far out of step it begins; a2 how far along the stream it lives, whether it sits, how
   far it wanders). They live over the water and on the low banks; those that fly, from knee height to the lower
   boughs */
export function firefliesWorld(world) {
  scene = world.scene && world.scene.kind === 'fireflies' ? world.scene : null;
  mesh.visible = !!scene;
  if (!scene) {
    lights.n = 0;
    mesh.sync(0, 0);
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
    data[offset + 15] = 5;
    data[offset + 23] = 1;
  }
  mesh.sync();
  const glow = FAUNA.genji.glow;
  UNIFORMS.uFfC.value.set(glow[0] * FIREFLIES.GAIN, glow[1] * FIREFLIES.GAIN, glow[2] * FIREFLIES.GAIN);
  UNIFORMS.uFfT.value.set(0, scene.beat, scene.bout + scene.lull, scene.bout);
  /* the first bout begins some while after the world opens, at the place the eye looks at */
  UNIFORMS.uFfK.value.set(scene.wave, scene.front, -FIREFLIES.OPENS - 8 * scene.far + scene.ahead / scene.front, 0);
  now = 0;
}

/* each frame: the time since the world opened, and how far the animals have come onto the picture */
export function firefliesStep(t, opacity) {
  if (!scene) return;
  now = t;
  UNIFORMS.uFfT.value.x = t;
  UNIFORMS.uFfK.value.w = opacity;
}

/* WHERE ONE IS at a time, and HOW BRIGHT: the same sums as ffAt and ffGlow in brush.js. i: which firefly */
function placeAt(t, i, out) {
  const data = lights.a,
    offset = i * STROKE_SIZE,
    turn = data[offset + 4] * TAU,
    reach = data[offset + 10];
  out[0] = data[offset] + reach * (sin(t * 0.13 + turn) + 0.5 * sin(t * 0.31 + turn * 3));
  out[1] = data[offset + 1] + reach * (0.22 * sin(t * 0.21 + turn * 5) + 0.1 * sin(t * 0.47 + turn * 2));
  out[2] = data[offset + 2] + reach * (cos(t * 0.11 + turn * 2) + 0.5 * sin(t * 0.27 + turn * 7));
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
