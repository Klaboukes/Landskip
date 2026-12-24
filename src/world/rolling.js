// THE WAVES OF THE OPEN SEA (rolling, of a region): elsewhere the sea is a level sheet whose flecks ripple; far from any
// land it is the ground of the picture, and has to have hills of its own. Some trains of waves, each with its length, its
// bearing and its height, run over each other as fast as such waves really run (a wave of 90 m goes twelve metres a
// second). What a place is lifted by at a moment is their sum, and the brush has the same sum (rollAt in brush.js, ROLL):
// the sheet, its flecks and all that is painted near the water go up and down with it, so nothing that floats has to
// know of it. W.rolling: null, or
//   high    how high the highest crest can stand over the level of the water, in metres
//   trains  each: kx, kz (by the metre, along its bearing), w (by the second), a (half its height)
//   caps    how readily a crest breaks white, 0 to 1
//   streaks how much foam the wind draws out into long lines, 0 to 1 (streaks, of the region, and how hard it blows)
import {SEA, TAU, clamp} from './world.js';

const GRAVITY = 9.81;
/* the most that one crest stands over the level of the water, in shares of its half height: a crest is sharper than a
   trough (PEAK in rollGLSL) */
const PEAK = 0.24;
export const MOST_TRAINS = 5;

/* before the wind is known: how high the sea goes, for the way of the eye */
export const rollOf = region =>
  region.rolling ? region.rolling.trains.reduce((sum, [, , half]) => sum + half, 0) * (1 + PEAK) : 0;

/* the trains run about the way the wind blows, each askew by its own (trains, of the region: how long from crest to crest,
   how far askew in radians, half its height) */
export function rolls(W) {
  const {rolling} = W.biomeDef;
  W.rolling = null;
  if (!rolling) return;
  W.rolling = {
    high: rollOf(W.biomeDef),
    caps: rolling.caps || 0,
    streaks: (rolling.streaks || 0) * clamp((W.light.wind - 0.55) / 0.5, 0, 1),
    trains: rolling.trains.slice(0, MOST_TRAINS).map(([long, askew, half]) => {
      const k = TAU / long,
        bearing = Math.atan2(W.wind.z, W.wind.x) + askew;
      return {kx: Math.cos(bearing) * k, kz: Math.sin(bearing) * k, w: Math.sqrt(GRAVITY * k), a: half};
    })
  };
}

/* THE WAVES LIE DOWN ROUND THE EYE as it comes down to them, or it would go through a hill of water, in and out of it, where
   it dives (reef, of the region): the nearer it is to the level of the water, the less they stand up within some tens of
   metres of it, and never as high as it is itself. much: how much less, 0 to 1. NEAR, FAR: in how many metres from it all
   of that, and none of it */
const calm = {x: 0, z: 0, much: 0},
  NEAR = 12,
  FAR = 120;
export const calmNow = () => calm.much;
const calmFor = (W, eye) => 1 - clamp((eye.y - SEA - 0.4) / (W.rolling.high + 0.6), 0, 1);

/* the height of the water at a place and a time: the same sum as rollAt below */
export function waterAt(W, x, z, time) {
  if (!W.rolling) return SEA;
  let sum = 0;
  const bentX = x + 5 * Math.sin(z * 0.019 + 1.3),
    bentZ = z + 5 * Math.sin(x * 0.023 + 0.4);
  for (const {kx, kz, w, a} of W.rolling.trains) {
    const angle = kx * bentX + kz * bentZ - w * time;
    sum += a * (Math.cos(angle) + PEAK * Math.cos(2 * angle));
  }
  const near = clamp((FAR - Math.hypot(x - calm.x, z - calm.z)) / (FAR - NEAR), 0, 1);
  return SEA + sum * (1 - calm.much * near * near * (3 - 2 * near));
}

/* uRoll: a train each: kx, kz, how far it has come (an angle), half its height. uRollW: how fast it comes (w).
   uRollS: the highest crest, how readily it breaks, how much of the foam the wind draws out into streaks, how much the
   waves lie down round the eye (calm).
   rollAt: x: how far the water stands over its level at a place, y, z: how steeply it rises that way. late: as it was so
   many seconds ago. coarse: waves shorter than this are left out (a mark longer than a wave cannot show it) */
const glsl = value => value.toFixed(4);
export const rollGLSL = /* glsl */ `
#ifdef ROLL
uniform vec4 uRoll[${MOST_TRAINS}];
uniform float uRollW[${MOST_TRAINS}];
uniform vec4 uRollS;
uniform mat4 uSeen;
vec3 rollAt(vec2 p, float late, float coarse) {
  vec2 q = p + 5. * sin(p.yx * vec2(.019, .023) + vec2(1.3, .4));
  vec3 sum = vec3(0.);
  for (int i = 0; i < ${MOST_TRAINS}; i++) {
    float angle = dot(q, uRoll[i].xy) - uRoll[i].z + late * uRollW[i],
      s = sin(angle),
      c = cos(angle),
      a = uRoll[i].w * smoothstep(1.6, .7, coarse * length(uRoll[i].xy) * .16);
    sum += a * vec3(c + ${glsl(PEAK)} * (2. * c * c - 1.), -(s + ${glsl(4 * PEAK)} * s * c) * uRoll[i].xy);
  }
  return sum * (1. - uRollS.w * smoothstep(${glsl(FAR)}, ${glsl(NEAR)}, distance(p, cameraPosition.xz)));
}
/* how much of what is at a place goes up and down with the water: all that is on it or in it, and less the higher it is
   over it (a bird that skims it follows the waves, a mast head does not) or the deeper it is under it. Not what is far off */
float rollLift(vec3 p) {
  float dist = distance(p.xz, cameraPosition.xz);
  return dist > 520. ? 0. : rollAt(p.xz, 0., 0.).x * smoothstep(9., 1.6, p.y - uSea) * exp(.12 * min(p.y - uSea, 0.)) * smoothstep(520., 330., dist);
}
/* WHITECAPS: a crest that stands high enough breaks, here and there, and what it leaves lies on the water for some
   seconds, less and less: how white it is at a place. site: the middle of the whitecap, which says whether it is one now:
   its touches, down the wind of each other, turn white one after the other as the crest runs through them */
float breaks(vec2 p, float late) {
  return smoothstep(.34, .6, rollAt(p, late, 0.).x / uRollS.x);
}
float capAt(vec2 p, vec2 site) {
  float where = textureLod(tNoise, site * .013 + uTime * vec2(.0031, -.0023), 0.).r;
  return smoothstep(0., .1, where - .72 + .32 * uRollS.y)
      * max(max(breaks(p, 0.), .8 * breaks(p, .9)), max(.55 * breaks(p, 1.9), .3 * breaks(p, 3.1)));
}
/* THE COLOUR OF A WAVE. M: the place, wave: rollAt there, own: two numbers of the mark's own. A side that faces the eye is
   looked into: the water's own colour, deep, and near a crest with the light through it; a side that leans away mirrors
   the sky. The mirror image is of a level sea, so it is asked where a level sea would mirror the same piece of sky, and
   what lies outside the picture is the clear sky. wide: how coarse a picture of the mirror it takes (the mean of
   what a stroke covers) */
vec3 rolledCol(vec3 M, vec3 wave, vec2 own, float ruf, float wide) {
  /* the small waves on a wave make it look steeper than it is */
  vec3 v = normalize(M - cameraPosition);
  vec2 ahead = normalize(v.xz + 1e-5),
    lean = wave.yz + ahead * own.y * .21 + vec2(-ahead.y, ahead.x) * (own.x - .5) * .12;
  vec3 N = normalize(vec3(-lean.x * 1.9, 1., -lean.y * 1.9));
  float facing = clamp(-dot(v, N), 0., 1.),
    F = mix(.03, .72, pow(1. - facing, 5.)) * (1. - .35 * ruf);
  vec3 R = reflect(v, normalize(vec3(-lean.x * .7, 1., -lean.y * .7)));
  R.y = abs(R.y) + .02;
  R = normalize(R);
  vec4 cp = uSeen * vec4(cameraPosition + vec3(R.x, -R.y, R.z) * 900., 1.);
  vec2 s = cp.xy / max(cp.w, .01) * .5 + .5;
  float outside = cp.w <= 0. ? 1. : smoothstep(-.02, .06, max(-min(s.x, s.y), max(s.x, s.y) - 1.));
  vec3 refl = mix(textureLod(tRefl, clamp(s, .004, .996), wide).rgb, openSky(R), max(outside, .35));
  /* the light through a crest, most of it toward the sun and on the side that faces the eye */
  float high = wave.x / uRollS.x,
    through = smoothstep(-.1, .7, high) * smoothstep(-.02, .2, dot(wave.yz, normalize(v.xz + 1e-5)))
        * (.4 + .6 * smoothstep(-.4, .9, dot(normalize(v.xz + 1e-5), normalize(uSun.xz + 1e-5))));
  /* no two strokes alike: one is deeper, another has more of the sky in it, or dark water is one smooth tone */
  F += .24 * smoothstep(.55, 1., own.x) * (1. - F);
  vec3 body = uWaterC * (.42 + .85 * own.x + .3 * high) + uLit * vec3(1., 1.2, .8) * (.02 + .3 * through);
  /* what falls through a rent in the cloud (stormlight.js) lies on it stroke by stroke */
  vec3 fallen = uRentC * rentOn(M.xz) * (.05 + .5 * F) * (.35 + 1.3 * own.x);
  return mix(body, refl, F) * mix(vec3(1.), dapple(M.xz), .8) + fallen;
}
#endif
`;
export const rollValues = new Float32Array(MOST_TRAINS * 4);
export const rollSpeeds = new Float32Array(MOST_TRAINS);
/* the trains as the brush takes them, at a time; the angles kept within one round, so that they stay exact */
export function rollNow(W, time, eye) {
  if (!W.rolling) return;
  calm.x = eye.x;
  calm.z = eye.z;
  calm.much = calmFor(W, eye);
  rollValues.fill(0);
  W.rolling.trains.forEach(({kx, kz, w, a}, i) => {
    rollValues.set([kx, kz, (w * time) % TAU, a], i * 4);
    rollSpeeds[i] = w;
  });
}
