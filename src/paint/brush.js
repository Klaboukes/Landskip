// The brush: one shader that turns a stroke into paint. paint.js decides what is painted where.
// A stroke is a curved ribbon pinned to the world, with its own bristles, two pigments and the second at which
// it is put down. It draws itself on from its start, has body that catches light from the upper left, and
// shines while it is wet. Nothing here knows what the picture is of.
import * as THREE from 'three';
import {gustGLSL} from '../world/wind.js';

export const STROKE_SIZE = 32; /* numbers per stroke */
/* 0-2 start, 3 width | 4-6 control point, 7 seed | 8-10 end, 11 birth | 12-14 pigment one, 15 shape
   16-18 pigment two, 19 dryness | 20-22 the surface it lies on (none: it faces the eye), 23 opacity
   24, 25 sway of the two ends, 26 light coming through, 27 glows (less haze) | 28 rank (RANK: the order in which a far
   plant lets its strokes go), 29 how much broader it grows then | 30, 31 (HERB, low growth) from how far off it comes
   in, how much further than the rest it shows
   shape: 0 flat brush, 1 flick (loaded start, pointed end), 2 leaf (pointed both ends), 3 dab, 4 soft glaze, 5 soft
   round light. A fraction on 0, 1 or 2 (under .45) makes the mark leafage: its paint lies in flecks, a hundred times
   the fraction of them across its width (leafage below, leafy in the shader) */
export function layer(max) {
  return {a: new Float32Array(max * STROKE_SIZE), n: 0, max};
}
export function room(strokes, extra) {
  if (strokes.n + extra <= strokes.max) return;
  let capacity = strokes.max;
  while (capacity < strokes.n + extra) capacity = Math.ceil(capacity * 1.6) + 64;
  const data = new Float32Array(capacity * STROKE_SIZE);
  data.set(strokes.a.subarray(0, strokes.n * STROKE_SIZE));
  strokes.a = data;
  strokes.max = capacity;
}
let seedCounter = 0;
export const nextSeed = () => (seedCounter = (seedCounter + 0.6180339887) % 1);
/* one stroke from three points on the curve: start, middle, end */
export function put(strokes, x0, y0, z0, xm, ym, zm, x2, y2, z2, width, c1, c2, shape, birth, dry, opacity, seed) {
  if (strokes.n >= strokes.max) room(strokes, 1);
  const data = strokes.a,
    base = strokes.n++ * STROKE_SIZE;
  data[base] = x0;
  data[base + 1] = y0;
  data[base + 2] = z0;
  data[base + 3] = width;
  data[base + 4] = 2 * xm - 0.5 * (x0 + x2);
  data[base + 5] = 2 * ym - 0.5 * (y0 + y2);
  data[base + 6] = 2 * zm - 0.5 * (z0 + z2);
  data[base + 7] = seed === undefined ? nextSeed() : seed;
  data[base + 8] = x2;
  data[base + 9] = y2;
  data[base + 10] = z2;
  data[base + 11] = birth || 0;
  data[base + 12] = c1[0];
  data[base + 13] = c1[1];
  data[base + 14] = c1[2];
  data[base + 15] = shape || 0;
  data[base + 16] = c2[0];
  data[base + 17] = c2[1];
  data[base + 18] = c2[2];
  data[base + 19] = dry === undefined ? 0.5 : dry;
  data[base + 20] = 0;
  data[base + 21] = 0;
  data[base + 22] = 0;
  data[base + 23] = opacity === undefined ? 1 : opacity;
  data[base + 24] = 0;
  data[base + 25] = 0;
  data[base + 26] = 0;
  data[base + 27] = 0;
  data[base + 28] = 0;
  data[base + 29] = 0;
  data[base + 30] = 0;
  data[base + 31] = 0;
  return base;
}
/* the extras, set on the stroke that put() just returned */
/* the shape of a mark of leafage width wide whose flecks are leaf across (the same units): what a leaf or a spray of
   leaves is to a crown */
export const leafage = (shape, width, leaf) => shape + Math.min(0.44, Math.max(0.02, (width / leaf) * 0.01));
export const lie = (strokes, base, normal) => {
  const data = strokes.a;
  data[base + 20] = normal[0];
  data[base + 21] = normal[1];
  data[base + 22] = normal[2];
};
export const more = (strokes, base, swayStart, swayEnd, translucent, glow) => {
  const data = strokes.a;
  data[base + 24] = swayStart || 0;
  data[base + 25] = swayEnd || 0;
  data[base + 26] = translucent || 0;
  data[base + 27] = glow || 0;
};

/* one tile of soft noise, four different grains in its four channels; every bristle and blotch comes out of it */
const NOISE_SIZE = 256,
  NOISE = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4);
/* that noise at (u, v) of its tile, 0 to 1, as the brush reads it at its finest level: for what must know where the
   shadows of the clouds lie (cloudSh below) without asking the picture */
export function noiseAt(u, v, channel) {
  const x = u * NOISE_SIZE - 0.5,
    y = v * NOISE_SIZE - 0.5,
    i = Math.floor(x),
    j = Math.floor(y),
    fx = x - i,
    fy = y - j,
    wrap = k => ((k % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE,
    at = (column, row) => NOISE[(wrap(row) * NOISE_SIZE + wrap(column)) * 4 + channel];
  return (
    ((at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy) /
    255
  );
}
function noiseTex() {
  const SIZE = NOISE_SIZE,
    pixels = NOISE,
    lerp = (a, b, t) => a + (b - a) * t;
  for (let channel = 0; channel < 4; channel++) {
    let state = 101 + channel * 17;
    const random = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
    const octaves = [8, 16, 32, 64].map(cells => {
      const grid = new Float32Array(cells * cells);
      for (let i = 0; i < grid.length; i++) grid[i] = random();
      return {p: cells, g: grid};
    });
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        let total = 0,
          amp = 0.5,
          weight = 0;
        for (const {p: cells, g: grid} of octaves) {
          const fx = (x / SIZE) * cells,
            fy = (y / SIZE) * cells,
            i = fx | 0,
            j = fy | 0;
          let u = fx - i,
            v = fy - j;
          u = u * u * (3 - 2 * u);
          v = v * v * (3 - 2 * v);
          const i1 = (i + 1) % cells,
            j1 = (j + 1) % cells;
          total +=
            amp *
            lerp(
              lerp(grid[j * cells + i], grid[j * cells + i1], u), lerp(grid[j1 * cells + i], grid[j1 * cells + i1], u),
              v
            );
          weight += amp;
          amp *= 0.5;
        }
        pixels[(y * SIZE + x) * 4 + channel] = Math.min(1, Math.max(0, (total / weight - 0.5) * 1.9 + 0.5)) * 255;
      }
  }
  const texture = new THREE.DataTexture(pixels, SIZE, SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/* Shared by every material. The colours of the light are set by paint.js for each world. */
export const uniforms = {
  uTime: {value: 0},
  uT0: {value: 0},
  uMirror: {value: 1},
  uWash: {value: 1},
  uTone: {value: 1},
  uRes: {value: new THREE.Vector2(1, 1)},
  uSun: {value: new THREE.Vector3(0, 1, 0)},
  tNoise: {value: noiseTex()},
  tRefl: {value: null},
  tH: {value: null},
  uSea: {value: 0},
  uWaterC: {value: new THREE.Vector3(0.012, 0.045, 0.065)},
  uLit: {value: new THREE.Vector3(0.1, 0.2, 0.25)},
  uBed: {value: -30},
  uOut: {value: new THREE.Vector4(0, 0, 1e6, 3.7)},
  uUnder: {value: 0},
  uHaze: {value: 0.0019},
  uCloud: {value: 0},
  uCloudS: {value: 0},
  /* the weather (paint.js sets it from the world's sky). uBank: a bank of heavy cloud on one side of the sky: which way
     (x, z), how much, how far round it reaches (a cosine). uMist: mist that lies in the low ground: how thick, how high
     it reaches, how much of it stands on the horizon; and in w how far the moon is drawn out into a path on the water.
     uGlint: what wet paint shines with, the light's own. uSnow: falling snow: the wind (x, z), how many of the flakes
     fall, how fast. uFlake: a flake's colour in this light. uWind: how hard the wind blows. uGale: the way it blows (x,
     z), how far it has blown since time 0, how much of it comes in gusts. uPuff: how much its puffs do (wind.js;
     paint.js sets them) */
  /* the lights of fireflies (fireflies.js sets them; FIREFLY below says what they hold). uFfW.w: 0, and there are
     none */
  uFfT: {value: new THREE.Vector4(0, 3, 80, 60)},
  uFfK: {value: new THREE.Vector4(25, 7, 0, 0)},
  uFfB: {value: new THREE.Vector4(14, 12, 0, 0)},
  uFfS: {value: new THREE.Vector4(0, 0, 1, 0)},
  uFfW: {value: new THREE.Vector4(0, 0, 0, 0)},
  uIce: {value: 0},
  uIceS: {value: new THREE.Vector3(0.8, 0.8, 0.85)},
  uIceB: {value: new THREE.Vector3(0.3, 0.36, 0.4)},
  uBank: {value: new THREE.Vector4(1, 0, 0, 0)},
  uMist: {value: new THREE.Vector4(0, 5, 0, 0)},
  uGlint: {value: new THREE.Vector3(0.1, 0.1, 0.1)},
  uSnow: {value: new THREE.Vector4(0, 0, 0, 1)},
  uFlake: {value: new THREE.Vector3(1, 1, 1)},
  uWind: {value: 1},
  uGale: {value: new THREE.Vector4(1, 0, 0, 0)},
  uPuff: {value: 0},
  uShadow: {value: 0.7},
  uBack: {value: 0},
  uRipple: {value: 0.8},
  uRelief: {value: 1.7},
  uExpo: {value: 0.8},
  uGlow: {value: 0.6},
  uLod: {value: new THREE.Vector2(1e6, 1e6)},
  uLeaf: {value: new THREE.Vector4(5, 12, 0.045, 1.5)},
  /* the eleven colours of the sky, in the order skyBase and skyCol take them, the colour of the foam and what the sun
     does to warm accents */
  uSky: {value: new Float32Array(33)},
  uTint: {value: new THREE.Vector3(1, 1, 1)},
  uPale: {value: new THREE.Vector3(0.84, 0.6, 0.42)}
};

export const OUTPUT = 'layout(location=0) out highp vec4 oCol;';
export const commonGLSL = (mapSize, gridSize) => /* glsl */ `
uniform float uIce;
uniform vec3 uIceS, uIceB;
uniform float uTime, uT0, uMirror, uWash, uTone, uHaze, uSea, uCloud, uCloudS, uWind, uPuff, uShadow, uBack, uExpo;
uniform vec2 uRes;
uniform vec3 uSun, uWaterC, uLit, uTint, uPale, uGlint, uFlake, uSky[11];
uniform float uBed, uUnder;
uniform vec4 uOut, uBank, uMist, uSnow, uGale, uFfT, uFfK, uFfB, uFfS, uFfW;
uniform sampler2D tNoise, tH;
float sq(float x) {
  return x * x;
}
/* a gust and a puff of the wind at a place on the map, 0 to 1: the same sums as gustAt and puffAt in wind.js, written
   from their numbers */
${gustGLSL}
/* how much a change of tone must be to be seen as much: the picture's curve (paint.js) flattens what is bright, so a
   wave on a field in full sun needs three times the change of one on dull ground */
#define GALEWT(c) clamp(.2+1.5*max(max((c).r,(c).g),(c).b)*uExpo,.45,2.)
const vec3 CANVAS = vec3(.21, .165, .115);
const float WS = ${mapSize.toFixed(1)},
  HN = ${gridSize.toFixed(1)};
/* the wash: thin umber at first, values only; it takes its colour as the strokes arrive */
vec3 wash(vec3 color, float amount) {
  float luma = dot(color, vec3(.3, .5, .2));
  return mix(CANVAS, mix(vec3(1.5, 1.08, .72) * luma, color, uTone), amount);
}
/* outside the map the ground goes on: from the height at the edge over to the sea bed (uBed) and down in a long slope,
   or, on the side where the land goes on (uOut: which way, from where, how high), to the level of that land. The same
   sum as groundAt in world.js */
float groundH(vec2 p) {
  vec2 edge = clamp(p, -WS * .5, WS * .5);
  float outside = distance(p, edge),
    height = textureLod(tH, ((edge / WS + .5) * (HN - 1.) + .5) / HN, 0.).r;
  float side = smoothstep(-80., 80., dot(p, uOut.xy) - uOut.z);
  return outside > 0. ? mix(mix(uBed, uOut.w, side), height, exp(-outside / 45.)) - outside * .1 * (1. - side) : height;
}
/* under water there is no sky but the water itself: darker below, lighter above, and overhead the round window in which
   the day shows. uSky there: 0 the water at the height of the eye away from the sun, 1 toward it, 2 the deep below, 3
   the lighter water above, 4 the window, 7 the glow round the sun and 8 its core */
vec3 seaCol(vec3 d, float side) {
  vec3 color = mix(uSky[0], uSky[1], pow(side, 1.6));
  color = mix(color, uSky[2], smoothstep(0., -.75, d.y));
  return mix(color, uSky[3], smoothstep(0., .55, d.y));
}
/* the colour of mist seen the way v: the low air with the pale of a cloud in it, lighter toward the sun */
vec3 mistCol(vec3 v) {
  vec3 d = normalize(vec3(v.x, .035, v.z));
  float side = clamp(.5 + .5 * dot(normalize(d.xz + vec2(1e-4)), normalize(uSun.xz + vec2(1e-5))), 0., 1.);
  return mix(mix(uSky[0], uSky[1], pow(side, 1.6)), uSky[6], .42) * 1.04
      + uSky[7] * pow(max(dot(d, uSun), 0.), 6.) * .22;
}
/* the clear sky. uSky: 0 the horizon away from the sun, 1 toward it, 2 the band above it away, 3 toward, 4 overhead, 5
   the dark of a cloud, 6 its bright side, 7 the glow round the sun, 8 its core, 9 and 10 a cloud's dark and bright side
   near the sun */
vec3 skyBase(vec3 d) {
  float elevation = clamp(d.y, 0., 1.),
    sunCos = max(dot(d, uSun), 0.);
  /* clamped: straight away from the sun the sum can come out a hair below 0, and pow of that is not a number */
  float side = clamp(.5 + .5 * dot(normalize(d.xz + vec2(1e-4)), normalize(uSun.xz + vec2(1e-5))), 0., 1.);
  vec3 horizon = mix(uSky[0], uSky[1], pow(side, 1.6));
  vec3 middle = mix(uSky[2], uSky[3], pow(side, 1.3) * .9);
  vec3 color = mix(horizon, middle, smoothstep(0., .13, elevation));
  color = mix(color, uSky[4], smoothstep(.05, .5, elevation));
#ifdef MIST
  /* where mist lies in the low ground the foot of the sky stands in it */
  color = mix(color, mistCol(d), uMist.z * smoothstep(.075, -.005, d.y));
#endif
  /* uMist.w: in the mirror the core of the light is drawn out downward, as ripples draw the moon out into a path over
     the water */
  return uUnder > .5 ? mix(seaCol(d, side), uSky[4], smoothstep(.56, .84, d.y)) + uSky[7] * pow(sunCos, 6.) * .5
      + uSky[8] * pow(sunCos, 40.) : color + uSky[7] * pow(sunCos, 10.) * .55
      + uSky[8] * pow(uMirror < 0. && uMist.w > 0. ? max(dot(normalize(vec3(d.x, mix(d.y, uSun.y, uMist.w), d.z)),
      uSun), 0.) : sunCos, 90.);
}
/* the colour of far air: the sky low down, with only a breath of the glow round the sun, so that land seen against the
   sun keeps its darks */
vec3 airCol(vec3 v) {
  vec3 d = normalize(vec3(v.x, .035, v.z));
  float side = clamp(.5 + .5 * dot(normalize(d.xz + vec2(1e-4)), normalize(uSun.xz + vec2(1e-5))), 0., 1.);
  return uUnder > .5 ? seaCol(normalize(v + vec3(0., 1e-5, 0.)), side)
      : mix(mix(uSky[0], uSky[1], pow(side, 1.6)), mix(uSky[2], uSky[3], pow(side, 1.3) * .9), .27)
      + uSky[7] * pow(max(dot(d, uSun), 0.), 10.) * .12;
}
/* the shadows of clouds: wide soft patches that drift over the land with the wind, the faster the harder it blows; the
   finer ones a little slower, so that a shadow changes its shape as it goes */
float cloudSh(vec2 p) {
  float n = textureLod(tNoise, (p - uGale.xy * (uTime * (1. + 2.2 * uWind))) * .0031, 0.).r * .66
      + textureLod(tNoise, (p - uGale.xy * (uTime * (.6 + 1.4 * uWind))) * .0083 + .3, 0.).g * .34;
  return smoothstep(.5 + uCloudS, .7 + uCloudS, n) * uShadow;
}
/* under water the light that the waves bundle: a slow net of brighter lines over everything that is lit from above */
float caust(vec2 p) {
  float first = textureLod(tNoise, p * .019 + vec2(uTime * .006, uTime * .0035), 0.).r,
    second = textureLod(tNoise, p * .023 + vec2(.4 - uTime * .0045, .7 + uTime * .005), 0.).g,
    band = 1. - smoothstep(0., .13, abs(first - second));
  return band * band;
}
/* what the shadow of a cloud (cloudSh) leaves of the light */
vec3 shaded(float shadow) {
  return mix(vec3(1.), vec3(.58, .64, .78), shadow);
}
vec3 dapple(vec2 p) {
  return uUnder > .5 ? vec3(1. + (caust(p) - .3) * uShadow) : shaded(cloudSh(p));
}
vec3 clouded(vec3 color, vec2 p) {
  return color * dapple(p);
}
/* the clouds go the way the wind blows, as their shadows do */
float cloudDen(vec3 d, float t) {
  vec2 uv = d.xz / (max(d.y, 0.) + .16) * .13 - uGale.xy * (t * (.0009 + .0009 * uWind));
  return textureLod(tNoise, uv, 0.).r * .62 + textureLod(tNoise, uv * 2.7 + .31, 0.).g * .28
      + textureLod(tNoise, uv * 6.3 + .7, 0.).b * .1;
}
/* how much heavy cloud stands the way d: the bank of a storm or of rain far off, thickest low down on its own side of
   the sky */
float bankAt(vec3 d) {
  return uBank.z * smoothstep(uBank.w - .3, uBank.w + .3, dot(normalize(d.xz + vec2(1e-4)), uBank.xy))
      * smoothstep(1.05, .2, d.y);
}
/* how much of the sky a cloud covers the way d, from how thick it is there (density) and how near the sun (sunCos: the
   cosine): round the sun it thins out */
float cloudCov(vec3 d, float density, float sunCos, float bank) {
  float thin = uCloud - .42 * bank;
  return smoothstep(.55 + thin, .70 + thin, density) * smoothstep(-.01, .09, d.y)
      * (1. - .85 * pow(sunCos, 14.) * (1. - .6 * bank));
}
/* the sky with its clouds, lit from the side by a low sun */
vec3 skyCol(vec3 d, float t) {
  vec3 color = skyBase(d);
  /* from below, the surface: slow bands of light and dark in the window */
  vec2 uv = d.xz / (max(d.y, 0.) + .25) * .2 + vec2(t * .004, t * .0025);
  vec3 below = color * (1. + (textureLod(tNoise, uv, 0.).r * .6 + textureLod(tNoise, uv * 2.3 + .4, 0.).g * .4 - .5)
      * 1.1 * smoothstep(.15, .7, d.y));
  float density = cloudDen(d, t),
    sunCos = max(dot(d, uSun), 0.),
    bank = bankAt(d);
  float cover = cloudCov(d, density, sunCos, bank);
  float densityNear = cloudDen(normalize(d + uSun * .07 - vec3(0., .03, 0.)), t);
  /* a bank is darker than the clouds of a fair day, and its light side is low: the sun does not reach into it */
  float lift = clamp((density - densityNear) * 7. + .42, 0., 1.) * (1. - .55 * bank);
  vec3 dark = mix(uSky[5], uSky[9], pow(sunCos, 2.5)) * (1. - .3 * bank);
  vec3 bright = mix(uSky[6], uSky[10], pow(sunCos, 2.5));
  return uUnder > .5 ? below : mix(color, mix(dark, bright, lift * lift), cover * .94);
}
/* the water's own colour seen from above: over the shallows the light that comes up again from the sand, over the deep
   the dark of it. shoal: 1 at the shore, 0 over the deep */
float shoal(float depth) {
  return exp(-sq(max(depth, 0.) / 6.5));
}
/* ICE on the lakes in a hard winter (uIce: out to where the water is that deep; 0: none): snow lying on it in drifts,
   grey-blue ice between, under the light of the world (uIceS, uIceB) and the shadows of the clouds */
float iceAt(vec2 p, float depth) {
  if (uIce <= 0.) return 0.;
  float n = textureLod(tNoise, p * .021, 0.).r;
  return smoothstep(uIce + .3, uIce - .3, depth + (n - .5) * .9);
}
vec3 iceCol(vec2 p) {
  vec4 n = textureLod(tNoise, p * .0137 + vec2(.31, .17), 0.);
  return mix(uIceB, uIceS, smoothstep(.35, .62, n.r * .7 + n.g * .3)) * dapple(p);
}
vec3 waterBody(float depth) {
  return mix(uWaterC, uLit * .55, .8 * shoal(depth));
}
/* what lies between the eye and a thing: water over what is under the surface, and air, thicker low down and the colour
   of the horizon. Of the thing's own colour the share keep is left, and added is put on: a stroke asks once for both
   its pigments */
void hazeOf(vec3 p, out vec3 keep, out vec3 added) {
  vec3 ray = p - cameraPosition;
  float dist = length(ray);
  ray /= dist;
  vec3 air = airCol(ray);
  /* under water: the water takes the red out of a thing first, and then all of it, the same at every height */
  if (uUnder > .5) {
    float underFog = 1. - exp(-dist * uHaze);
    keep = mix(vec3(1.), vec3(.5, .86, 1.), underFog) * (1. - underFog);
    added = air * underFog;
    return;
  }
  float depth = max(uSea - p.y, 0.),
    waterFog = 1. - exp(-depth * .12),
    airFog = 1. - exp(-dist * uHaze * (.3 + .7 * exp(-abs(p.y - uSea) * .022)));
  float keepAir = (1. - waterFog) * (1. - airFog);
  vec3 addAir = waterBody(depth) * (waterFog * (1. - airFog)) + air * (.92 * airFog);
#ifdef MIST
  /* mist in the low ground (a world that has it: MIST): thickest at the level of the water and thinner upward, in
     drifts that wander slowly with the wind. What is between the eye and the place is the sum of it along the way: an
     eye above it sees down through little, and across it through much */
  {
    float eyeY = max(cameraPosition.y - uSea, 0.) / uMist.y,
      pointY = max(p.y - uSea, 0.) / uMist.y,
      slopeY = pointY - eyeY,
      mistWay = abs(slopeY) > .02 ? (exp(-eyeY) - exp(-pointY)) / slopeY : exp(-eyeY);
    float mistFog = 1. - exp(-dist * uMist.x * mistWay
        * (.3 + 1.4 * textureLod(tNoise, (p.xz - uGale.xy * (uTime * (.15 + .5 * uWind))) * .0021, 0.).r));
    keepAir *= 1. - mistFog;
    addAir = addAir * (1. - mistFog) + mistCol(ray) * mistFog;
  }
#endif
  keep = vec3(keepAir);
  added = addAir;
}
vec3 hazed(vec3 color, vec3 p) {
  vec3 keep, added;
  hazeOf(p, keep, added);
  return color * keep + added;
}
`;

const VERTEX = /* glsl */ `
in vec4 a0;
in vec4 a1;
in vec4 a2;
in vec4 a3;
in vec4 a4;
in vec4 a5;
in vec4 a6;
in vec4 a7;
uniform sampler2D tRefl;
uniform float uRipple;
uniform vec2 uLod;
#ifdef RANK
uniform vec4 uRank;
#endif
#ifdef GRASS
out vec2 vGale;
#endif
out vec2 vUV;
flat out vec3 vC1;
flat out vec3 vC2;
flat out vec3 vOld;
flat out vec4 vP;
flat out vec4 vQ;
flat out float vPx;
out float vY;
out float vPf;
#ifdef LENS
flat out float vLens;
#endif
#ifdef FORM
out vec2 vF;
#endif
vec3 bez(vec3 start, vec3 control, vec3 end, float t) {
  float rest = 1. - t;
  return start * (rest * rest) + control * (2. * rest * t) + end * (t * t);
}
float prof(float t, float shape) {
  if (shape < .5 || shape > 2.5) return 1.;
  if (shape < 1.5) return (1. - .9 * t * t) * smoothstep(-.03, .07, t);
  return pow(max(sin(3.14159265 * t), 0.), .62);
}
float h11(float x) {
  return fract(sin(x * 127.1 + 1.3) * 43758.5453);
}
#ifdef SWARM
/* A CROWD THAT MOVES AS ONE (swarm.js: a murmuration of starlings): no bird is moved by the page, each is put here
   where it is by now. A flock has one track through the air, laid out by the page at even steps of the way (uSwW: a row
   for each flock; where the middle of the cloud is, over its bed: across the view, up, along it; and how far a bird
   banks there); a bird flies a copy of that track, a stretch of its own behind the head of the cloud and at its own
   place beside it, so that all turn on the same radius and none flies faster than another. uSwA: the bed, how high its
   reeds stand, and how many places of a track a second; uSwR: the way from the eye to it; uSwT: the time since the
   world opened, how many seconds the tail of the cloud is behind its head, where the twist of its sheet stands; uSwS:
   half how wide and how thick the cloud is, how far into its round the world opened, how far the animals have come onto
   the picture; uSwK: how long a round is, when in it the first birds come down, how many tracks there are, how long a
   track is in seconds; uSwF: the falcon, and how near its dive is; uSwC, uSwD: a bird in this light, toward the sun and
   away from it. tr() and at() in swarm.js are the same sums */
uniform sampler2D uSwW;
uniform vec4 uSwA, uSwT, uSwS, uSwF, uSwK;
uniform vec2 uSwR;
uniform vec3 uSwC, uSwD;
vec4 swTr(float u, float row) {
  float pos = clamp(u, 0., uSwK.w) * uSwA.w,
    cell = min(floor(pos), SWNT - 2.);
  ivec2 at = ivec2(int(cell), int(row));
  return mix(texelFetch(uSwW, at, 0), texelFetch(uSwW, at + ivec2(1, 0), 0), pos - cell);
}
/* where a bird is at a time (T4: as uSwT), and how much of it shows and how it rolls. pl: its place along the cloud (0
   the head, 1 the tail), in the flat of its sheet (y, z) and through it (w); own: three numbers of its own; ang: where
   in the bed it comes down. Its round: it comes in from far off (arr), flies the track of its flock, which at the last
   draws in low over the bed, comes down to its place in the reeds (fall) and is gone there; then the round begins again
   with the next flock, from another side. The cloud is a sheet along its track, twisted: how far it is tilted and about
   which line differs along it and changes slowly; it swells and thins in lobes that travel along it, and snakes a
   little. Round the falcon it opens, and a wave of rolling birds runs out from it */
vec3 swAt(vec4 T4, vec4 pl, vec3 own, float ang, out float show, out float roll) {
  float t = T4.x,
    along = pl.x,
    roundLen = uSwK.x,
    tau = t + uSwS.z - (along - .5) * T4.y,
    roundNo = floor(tau / roundLen),
    roundTime = tau - roundNo * roundLen,
    row = mod(roundNo, uSwK.z);
  float arr = smoothstep(0., SWARR, roundTime),
    fall = smoothstep(0., SWFALL, roundTime - uSwK.y - own.y * SWSPREAD);
  vec4 tr = swTr(roundTime, row);
  vec3 centre = tr.xyz;
  float taper = pow(max(4. * along * (1. - along), 1e-4), .4),
    wave = 1. + .4 * sin(7.1 * along - .13 * t) + .25 * sin(15.3 * along + .21 * t);
  vec3 offset = vec3(pl.y * uSwS.x * wave, pl.w * uSwS.y * (1.25 - .25 * wave), pl.z * uSwS.x * wave)
      * (taper * (2. - arr));
  float twist = 1.15 * sin(5.2 * along + .045 * t + T4.z),
    twistPhase = 2.4 * along + .03 * t + 2. * T4.z,
    cosTwist = cos(twist);
  vec3 axis = vec3(cos(twistPhase), 0., sin(twistPhase));
  centre += offset * cosTwist + cross(axis, offset) * sin(twist) + axis * (dot(axis, offset) * (1. - cosTwist))
      + vec3(6. * sin(along * 8.3 - .3 * t), 4. * sin(along * 5.9 + .37 * t), 6. * cos(along * 7.1 + .25 * t));
  centre += vec3(sin(t * .9 + own.x * 40.), sin(t * .7 + own.x * 23.), cos(t * .8 + own.x * 31.)) * 1.3;
  roll = tr.w + .5 * sin(along * 11. - 1.9 * t) + .3 * sin(pl.y * 5. + t * 1.3);
  float bedRadius = SWBED * sqrt(own.z);
  centre = mix(centre, vec3(cos(ang) * bedRadius, 0., sin(ang) * bedRadius), fall);
  show = smoothstep(0., .1, arr) * (1. - smoothstep(.92, 1., fall));
  vec3 world = vec3(uSwA.x - uSwR.y * centre.x + uSwR.x * centre.z, uSwA.y + centre.y,
      uSwA.z + uSwR.x * centre.x + uSwR.y * centre.z);
  vec3 d = world - uSwF.xyz;
  float falconDist = length(d);
  world += d / max(falconDist, .5) * (uSwF.w * 14. * exp(-falconDist * falconDist / 1400.));
  roll += uSwF.w * 1.1 * sin(falconDist * .22 - t * 7.) * exp(-falconDist / 70.);
  return world;
}
#endif
/* LIGHTS THAT ANIMALS MAKE (fireflies.js: the Genji fireflies of a night by a stream): none is moved by the page, each
   is put where it is by now, and given its light (FIREFLY). uFfT: the time since the world opened, how many seconds
   from one swell of their light to the next, how long a bout and the dark after it are together, how long a bout is;
   uFfK: how fast a swell runs along the stream and how fast a bout does (metres a second), where in a bout the world
   opened, how far the animals have come onto the picture; uFfB: over how many seconds a bout comes on at a place and
   dies away there, and how far along the stream the place of uFfS is; uFfS: a place on the stream and the way it
   runs (x, z; x, z), from which what stands on its banks knows how far along it is; uFfW: how their light tints
   what is near (the land's own colours times one and this), and in w how much of that there is (0: no fireflies);
   uFfC: the colour of their light, which is their own and not the world's. placeAt() and glowAt() in fireflies.js
   are the same sums */
/* how far a bout has come on at a place along the stream, 0 to 1 */
float ffBout(float along) {
  float since = mod(uFfT.x + uFfK.z - along / uFfK.y, uFfT.z);
  return smoothstep(0., uFfB.x, since) * (1. - smoothstep(uFfT.w - uFfB.y, uFfT.w, since));
}
/* and how far the swell of their light that runs along the stream is up there, 0 to 1 */
float ffSwell(float along) {
  return .5 - .5 * cos(6.2832 * (uFfT.x - along / uFfK.x) / uFfT.y);
}
#ifdef FIREFLY
uniform vec3 uFfC;
/* where one is at a time: about the place it keeps to (home), slowly, as far as it wanders (reach; one that sits: 0),
   weaving a little as it goes */
vec3 ffAt(float t, vec3 home, float own, float reach) {
  float turn = own * 6.2832;
  return home + reach * vec3(sin(t * .13 + turn) + .5 * sin(t * .31 + turn * 3.) + .07 * sin(t * 1.1 + turn * 11.),
      .22 * sin(t * .21 + turn * 5.) + .1 * sin(t * .47 + turn * 2.) + .06 * sin(t * 1.4 + turn * 13.),
      cos(t * .11 + turn * 2.) + .5 * sin(t * .27 + turn * 7.) + .07 * cos(t * .9 + turn * 17.));
}
/* how bright one is, 0 to 1. A bout comes on at a place along the stream and dies away there (bout); a male joins once
   it has come on as far as he waits for (own.y), out of step at first (own.z) and in step as it grows; his light
   swells and fades once a beat, and the swell runs along the stream. One that sits glows weakly, in its own time */
float ffGlow(float t, float along, vec3 own, float sits) {
  float bout = ffBout(along),
    joined = smoothstep(own.y * .8, own.y * .8 + .2, bout),
    pulse = .5 - .5 * cos(6.2832 * ((t - along / uFfK.x) / uFfT.y + (own.z - .5) * mix(.9, .12, bout))),
    slow = .5 - .5 * cos(6.2832 * (t / (5. + 4. * own.y) + own.z));
  return mix(joined * pulse * pulse * pulse, .35 * slow * slow, sits);
}
#endif
#ifdef MONARCH
/* BUTTERFLIES THAT HANG AND FLY (monarchs.js: the monarchs on their wintering firs): none is moved by the page, each
   wing is put where it is by now (MONARCH). uMoT: the time since the world opened, and how far the animals have come
   onto the picture; uMoA, uMoL: the world's light on a wing: what the sky gives it, and what the sun adds; uMoC, uMoU,
   uMoB: a wing's pigment from above, from below, and the black of its veins and rims. sunOn(), aloftAt() and placeAt()
   in monarchs.js are the same sums */
uniform vec4 uMoT;
uniform vec3 uMoA, uMoL, uMoC, uMoU, uMoB;
/* how much of the sun a place has at a time, 0 to 1: all of it where no shadow of a cloud lies. The same sum as cloudSh
   above, at a time of its own: change one and the other must follow */
float moSun(vec2 p, float t) {
  float n = textureLod(tNoise, (p - uGale.xy * (t * (1. + 2.2 * uWind))) * .0031, 0.).r * .66
      + textureLod(tNoise, (p - uGale.xy * (t * (.6 + 1.4 * uWind))) * .0083 + .3, 0.).g * .34;
  return 1. - smoothstep(.5 + uCloudS, .7 + uCloudS, n);
}
/* how far one is in the air, 0 (it hangs) to 1. The sun must have been on its perch for some seconds (it warms up: each
   waits a while of its own, own.z, and needs more or less of it, own.y), and it flies in turns of its own (own.x: how
   long one is), so that in the sun there are always some that leave and some that come back; when the shadow of a cloud
   has lain on its perch for a while it is back there. The sun of twenty seconds counts, at five moments: the way from
   its perch into the air is as long as this takes to change, and over fewer seconds some flew it at 12 m/s */
float moAloft(vec3 perch, vec3 own) {
  float t = uTime - 2. - 9. * own.z,
    sun = .2 * (moSun(perch.xz, t) + moSun(perch.xz, t - 5.) + moSun(perch.xz, t - 10.) + moSun(perch.xz, t - 15.)
        + moSun(perch.xz, t - 20.)),
    turnOut = smoothstep(-.55, .45, sin(6.2832 * (uMoT.x / (60. + 70. * own.x) + own.z * 7.)) + .2);
  return smoothstep(.12 + .23 * own.y, .77 + .23 * own.y, sun) * turnOut;
}
/* where one that flies is at a time: about a place in the open air (home), as far as it wanders (reach), at a pace of
   its own, bobbing as a butterfly does */
vec3 moAt(float t, vec3 home, vec3 own, float reach) {
  float turn = own.x * 6.2832,
    pace = .8 + .5 * own.z;
  return home + reach * vec3(sin(t * .23 * pace + turn) + .45 * sin(t * .41 * pace + turn * 3.),
      .3 * sin(t * .29 * pace + turn * 5.) + .16 * sin(t * .53 * pace + turn * 2.),
      cos(t * .19 * pace + turn * 2.) + .45 * sin(t * .37 * pace + turn * 7.))
      + vec3(0., MOBOB * sin(t * 8.8 + turn * 9.), 0.);
}
#endif
#ifdef WATER
/* a fleck of water takes its colour from the mirror image, a little above or below where it lies: that is what ripples
   do. Where the wind ruffles the water (ruf, 0 to 1: a cat's paw) it mirrors less and shows more of its own colour:
   darker than the sky that lay in it */
vec3 waterCol(vec3 M, float k, float depth, float ruf) {
  vec4 cp = projectionMatrix * viewMatrix * vec4(M, 1.);
  vec2 s = cp.xy / max(cp.w, .01) * .5 + .5;
  vec3 vd = normalize(M - cameraPosition);
  float F = mix(.34, 1., pow(1. - clamp(-vd.y, 0., 1.), 4.));
  float r1 = h11(k * 5.3),
    r2 = h11(k * 8.9 + .3) - .5;
  vec2 off = vec2((r1 - .5) * .035, r2 > 0. ? r2 * r2 * 4. * uRipple : -r2 * r2 * .5);
  vec3 refl = textureLod(tRefl, clamp(s + off, .003, .997), 1.5).rgb;
  return mix(waterBody(depth) * .7, refl, F * (1. - .45 * shoal(depth)) * (1. - .6 * ruf)) * (.86 + .28 * r1);
}
#endif
void main() {
  float surf = 0.,
    deep = 99.,
    icy = 0.,
    gust = 0.,
    puff = 0.,
    lee = 0.;
  vec3 start = a0.xyz,
    middle = a1.xyz,
    end = a2.xyz,
    surfaceNormal = a5.xyz;
  float width = a0.w,
    seed = a1.w,
    birth = a2.w,
    shape = a3.w,
    op = a5.w,
    hasOld = 0.;
  vec3 c1 = a3.rgb,
    c2 = a4.rgb,
    old = vec3(0.);
  float dur = .45 + .8 * h11(seed * 3.7);
#ifdef SKY
  birth += uT0;
  /* the sky is never finished: each of its strokes is painted again, in the colour the sky has there by then, every two
     minutes or so */
  /* a6.w: a mark of the sky that keeps its own colour: the moon; a star (a soft round light) and the breath of light
     under the stars, which are hidden where a cloud stands before them. A star comes on slowly */
  if (shape > 3.5 && a6.w > .5) {
    vec3 skyDir = normalize(start + end);
    op *= 1. - .97 * cloudCov(skyDir, cloudDen(skyDir, uTime), max(dot(skyDir, uSun), 0.), bankAt(skyDir));
    if (shape > 4.5) dur *= 7.;
  }
  if (shape < 2.5 && a6.w < .5) {
    vec3 skyDir = normalize(start + 2. * middle + end);
    float period = 85. + 80. * h11(seed * 9.1),
      elapsed = uTime - birth,
      cycles = floor(elapsed / period);
    if (elapsed < 0.) op = 0.;
    birth += cycles * period;
    hasOld = cycles > .5 ? 1. : 0.;
    c1 = skyCol(skyDir, birth) * (1. + (h11(seed * 2.3 + cycles * .37) - .5) * .16);
    old = skyCol(skyDir, birth - period) * (1. + (h11(seed * 2.3 + (cycles - 1.) * .37) - .5) * .16);
    c2 = c1 * vec3(1.09, 1.05, 1.);
    dur *= 2.2;
  }
  vec3 flip = vec3(1., uMirror, 1.);
  start = cameraPosition + start * flip * 5000.;
  middle = cameraPosition + middle * flip * 5000.;
  end = cameraPosition + end * flip * 5000.;
  width *= 5000.;
#endif
#ifdef WATER
  /* flecks live in a tile that repeats round the eye: a0 = place in the tile, length, width; a1 = bow, turn; a2 = tile,
     near edge, far edge */
  {
    float tile = a2.x;
    vec2 place = a0.xy;
    place += floor((cameraPosition.xz - place) / tile + .5) * tile;
    vec3 waterPoint = vec3(place.x, uSea + .04, place.y);
    float eyeDist = distance(waterPoint, cameraPosition),
      markLength = a0.z * clamp(eyeDist / (a2.z * .45), .45, 1.6);
    width *= clamp(eyeDist / (a2.z * .45), .45, 1.6);
    op *= smoothstep(a2.y * .72, a2.y, eyeDist) * (1. - smoothstep(a2.z * .8, a2.z, eyeDist));
    float depth = uSea - groundH(place);
    deep = depth;
    icy = iceAt(place, depth);
    float k = 1. - smoothstep(.15, 2.4, depth);
    if (depth < .06) op = 0.;
    /* a cat's paw: under a gust or a puff the water is ruffled, its flecks shorter and darker, and less of the mirror
       in them (not on ice) */
    gust = gustAt(place);
    gust = clamp(gust + puffAt(place, .8) * (.65 + .35 * gust), 0., 1.) * (1. - icy);
    markLength *= 1. - .4 * gust;
    /* surf: where the water runs out, some of the flecks turn into pale touches laid along the shore */
    surf = (1. - smoothstep(.12, .9, depth)) * step(.2, fract(seed * 7.13)) * (1. - icy);
    vec2 groundSlope = vec2(0.);
    if (surf > 0.) {
      groundSlope = vec2(groundH(place + vec2(1.2, 0.)) - groundH(place - vec2(1.2, 0.)),
          groundH(place + vec2(0., 1.2)) - groundH(place - vec2(0., 1.2)));
      surf *= smoothstep(.05, .22, length(groundSlope));
    }   /* only where the ground slopes: not all over a flat sandbank */
    markLength *= mix(mix(1., .4, k), 1.05, surf);
    width *= mix(1., .6, surf);
    if (surf > 0.) markLength = mix(markLength, min(markLength, 7.), surf);
    op *= mix(mix((1. - .7 * k) * (1. - .55 * shoal(depth)), .72, surf), .8, icy);
    if (k > 0.) shape = surf > .4 ? 0. : 2.;
    vec2 fromEye = normalize(place - cameraPosition.xz + vec2(1e-4)),
      along = vec2(-fromEye.y, fromEye.x);
    along = along * cos(a1.y) + vec2(-along.y, along.x) * sin(a1.y);
    if (surf > 0.) {
      if (dot(groundSlope, groundSlope) > 1e-6) {
        vec2 slopeTangent = normalize(vec2(-groundSlope.y, groundSlope.x));
        if (dot(slopeTangent, along) < 0.) slopeTangent = -slopeTangent;
        along = normalize(mix(along, slopeTangent, surf) + vec2(1e-5));
      }
    }
    start = waterPoint - vec3(along.x, 0., along.y) * markLength * .5;
    end = waterPoint + vec3(along.x, 0., along.y) * markLength * .5;
    middle = waterPoint + vec3(-along.y, 0., along.x) * a1.x * markLength;
    surfaceNormal = vec3(0., 1., 0.);
    birth = a2.w + uT0;
  }
#endif
#ifdef SNOW
  /* falling snow: flakes live in a box that repeats round the eye (a0 = place in the box, width; a1 = how far it sways,
     when, how fast it falls; a2 = the box, near edge, far edge). Each falls slowly, leans with the wind and sways, and
     is a short soft touch along its fall. It shows between the near and the far edge, which lies inside the box: where
     a flake goes from one side of the box to the other it is not seen */
  {
    float tile = a2.x;
    vec3 q = a0.xyz;
    q.y -= uTime * a1.z * uSnow.w;
    q.xz += uSnow.xy * uTime + vec2(sin(uTime * .5 + a1.y), cos(uTime * .37 + a1.y * 1.7)) * a1.x;
    q += floor((cameraPosition - q) / tile + .5) * tile;
    float eyeDist = distance(q, cameraPosition);
    op *= smoothstep(a2.y * .6, a2.y, eyeDist) * (1. - smoothstep(a2.z * .75, a2.z, eyeDist))
        * smoothstep(uSea, uSea + .5, q.y) * smoothstep(4., 12., uTime - uT0) * step(fract(seed * 3.37), uSnow.z);
    vec3 fallDir = normalize(vec3(uSnow.x + cos(uTime * .5 + a1.y) * .5 * a1.x, -a1.z * uSnow.w,
        uSnow.y - sin(uTime * .37 + a1.y * 1.7) * .37 * a1.x));
    start = q - fallDir * width * .9;
    end = q + fallDir * width * .9;
    middle = q;
    birth = -1e3;
    c1 = c2 = uFlake * (.86 + .28 * h11(seed * 5.3));
  }
#endif
#ifdef SWARM
  /* ONE OF A CROWD (swAt above): a0 = its place in the cloud and its size, a1 = three numbers of its own, a2 = where in
     the bed it comes down, where in its beat its wings are, its place through the sheet. Which way it heads is where it
     will be a fifth of a second on. Its mark is what a bird shows of itself: its wings from tip to tip and its body
     from bill to tail lie in one plane, which rolls as it turns. Seen on that plane it is a broad mark with pointed
     ends, the tips swept back; seen along it, a thin line: so a cloud whose birds turn their wings to the eye goes
     dark, and pales as they turn away. Far off, where a bird is a few pixels (far), its mark is a dash along its flight
     instead, as long as it flies in two frames and a half (SWDASH, of the fifth of a second above), and no smaller than
     SWSOFT pixels, in thinner paint: the same paint in all, so the cloud is as dark as its birds make it. A dot that is
     in another place each frame blinks; a dash slides, and the cloud is a tone that flows, with the grain of a brush
     along the way the birds go. Its wings beat only where they can be seen to */
  {
    float shown, rolled, shownNext, rolledNext;
    vec4 pl = vec4(a0.xyz, a2.z);
    vec3 p = swAt(uSwT, pl, a1.xyz, a2.x, shown, rolled),
      p2 = swAt(uSwT + vec4(.2, 0., 0., 0.), pl, a1.xyz, a2.x, shownNext, rolledNext);
    op *= shown * uSwS.w;
    if (op <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    vec3 heading = p2 - p;
    float speed = length(heading);
    heading = speed > 1e-4 ? heading / speed : vec3(1., 0., 0.);
    vec3 sideAxis = normalize(cross(heading, vec3(0., 1., 0.)) + vec3(1e-5, 0., 2e-5)),
      upAxis = cross(sideAxis, heading),
      wingDir = sideAxis * cos(rolled) + upAxis * sin(rolled),
      bodyUp = upAxis * cos(rolled) - sideAxis * sin(rolled);
    vec3 v = cameraPosition - p;
    float dist = max(length(v), .1);
    v /= dist;
    float pixelsAt = uRes.y * .5 * projectionMatrix[1][1] / dist,
      span = SWSPAN * a0.w;
    span *= 1. - .42 * smoothstep(5., 12., span * pixelsAt) * (.5 + .5 * sin(uSwT.x * 18.85 + a2.y * 6.2832));
    vec3 wingVec = (wingDir - v * dot(wingDir, v)) * (span * .5),
      bodyVec = (heading - v * dot(heading, v)) * (span * .29);
    float l1 = length(wingVec),
      l2 = length(bodyVec),
      majorLen = max(l1, l2);
    vec3 majorAxis = (l1 >= l2 ? wingVec : bodyVec) / max(majorLen, 1e-5),
      minorVec = l1 >= l2 ? bodyVec : wingVec;
    minorVec -= majorAxis * dot(minorVec, majorAxis);
    width = max(2. * length(minorVec), span * .17);
    float far = 1. - smoothstep(3., 8., span * pixelsAt);
    vec3 moveVec = majorAxis * (majorLen * (1. - far)) + (heading - v * dot(heading, v)) * (speed * SWDASH * far);
    float moveLen = max(length(moveVec), 1e-5);
    op *= min(1., majorLen / moveLen);
    majorAxis = moveVec / moveLen;
    majorLen = moveLen;
    float thinning = max(1., SWSOFT / max(majorLen * pixelsAt, 1e-4));
    op /= thinning;
    majorLen *= thinning;
    vec3 sway = bodyVec * (-.4 * smoothstep(1., 1.7, l1 / max(l2, 1e-5)) * (1. - far));
    start = p - majorAxis * majorLen + sway;
    end = p + majorAxis * majorLen + sway;
    middle = p - sway;
    shape = 2.;
    birth = -1e3;
    float lightSide = smoothstep(-.4, .7, dot(bodyUp * (dot(bodyUp, v) < 0. ? -1. : 1.), uSun));
    vec3 hazeKeep, hazeAdd;
    hazeOf(p, hazeKeep, hazeAdd);
    c1 = mix(uSwD, uSwC, lightSide) * (.8 + .4 * h11(seed * 5.3)) * hazeKeep + hazeAdd;
    c2 = c1;
  }
#endif
#ifdef FIREFLY
  /* ONE LIGHT (ffAt, ffGlow above): a0 = the place it keeps to and how bright it is, a1 = three numbers of its own, a2
     = how far along the stream it lives, whether it sits, how far it wanders; a4.w = how dry the brush is. Its mark is
     a stroke of thick pale paint laid along the way it has flown: set down full where the firefly is now, running out
     into bristles toward where it was FFTRAIL seconds ago: a dab that leans the way it flies, with a short tail that
     fades (two seconds of flight, at full strength to the tip, were blades that slid: the owner, 2026-12-20). The
     first try was a soft round glow, as a star's: blips on a painting, not paint (the owner, 2026-12-20). As its
     light fades the stroke draws in to a dab, and goes; one that sits is a dab. Every stroke has the slant of the
     hand as well (lean), so that none is ever without a length or swings round where its firefly turns. Far off
     it is thinned (MINPX) and the air between dims it. It is laid over what is behind it, not added to it: two
     lights, one before the other, are no brighter than one */
  {
    float glow = ffGlow(uFfT.x, a2.x, a1.xyz, a2.y),
      trail = FFTRAIL * (.3 + .7 * glow);
    vec3 head = ffAt(uFfT.x, a0.xyz, a1.x, a2.z),
      midway = ffAt(uFfT.x - trail * .5, a0.xyz, a1.x, a2.z),
      tail = ffAt(uFfT.x - trail, a0.xyz, a1.x, a2.z);
    /* a dab of light is a touch of the brush, near or far: near the eye it is no wider than FFBIG of the picture's
       height and no longer than fourteen times that, or one that passes close is a blade of paint across the picture */
    float pixelsAt = uRes.y * .5 * projectionMatrix[1][1] / max(distance(head, cameraPosition), .1);
    width = min(2. * FFSIZE, FFBIG * uRes.y / pixelsAt) * (.7 + .7 * h11(seed * 7.1));
    /* far off it has no tail: thinned to a few pixels wide, tails crossed each other as hairs along the far bank */
    float kept = min(1., 14. * width / max(distance(tail, head), 1e-4))
        * (1. - smoothstep(25., 70., distance(head, cameraPosition)));
    vec3 lean = vec3(h11(seed * 2.9) - .3, 1., h11(seed * 4.7) - .5) * (width * 1.1);
    tail = head + (tail - head) * kept + lean;
    midway = head + (midway - head) * kept + lean * .5;
    /* one that comes right up to the eye would be a slab of paint across the picture: it is let go */
    op *= glow * a0.w * uFfK.w * smoothstep(2., 6., distance(head, cameraPosition));
    start = head;
    end = tail;
    middle = 2. * midway - .5 * (head + tail);
    shape = 1.;
    birth = -1e3;
    vec3 hazeKeep, hazeAdd;
    hazeOf(head, hazeKeep, hazeAdd);
    /* its own colour, a little greener or yellower by the firefly; where the paint lies thickest, paler */
    c1 = uFfC * mix(vec3(.82, 1., .7), vec3(1.12, .96, 1.), h11(seed * 3.1)) * hazeKeep;
    c2 = mix(c1, vec3(max(c1.r, max(c1.g, c1.b))), .3);
#ifdef FFHALO
    /* and round where the firefly is, under its stroke, a thin soft breath of the same light, scumbled on: without it
       the strokes are bright leaves on the wind, with it they are lights */
    float reach = 2. * width;
    start = head - vec3(0., reach, 0.);
    end = head + vec3(0., reach, 0.);
    middle = head;
    width = 2. * reach;
    shape = 5.;
    op *= .08;
    c1 = c2 = uFfC * hazeKeep;
#endif
  }
#endif
#ifdef MONARCH
  /* ONE BUTTERFLY, OR ONE WING OF IT (moAloft, moAt above). a0 = its perch and its size, a1 = three numbers of its own
     and the seed of its paint, a2 = the place in the air it flies about, and from when it is on the picture; a3 = which
     wing (-1, 1), how far it wanders, and with a4.x which way its back is turned (x, z); a4.w = how dry the brush is;
     a6.x = how much of the sun reaches its perch, a6.z = how far its bough leans in the wind; a7.xy = where its tree
     stands. One that flies has two marks, its two wings; one that hangs and stays has one, and a material of its own
     (MOSTAY) that leaves the sums of flying out: there are three of them to one that flies. A wing is a
     short broad touch from the body out to the tip, as wide as the wing is deep, both as the eye sees them: a wing seen
     on its flat is a broad mark, one seen along it a thin one. Hung, its wings are shut over its back and show their
     pale undersides: the mass on a bough is those marks, each turned its own way. Where the sun is on it they open and
     shut slowly, orange; in the air they beat in bouts, fewer than three times a second, and are held in a shallow V
     between (it glides much of the time). Far off, where it is a few pixels, it is one touch for both wings, from tip
     to tip, and does not beat: a mark that changes size from frame to frame sparkles. One that comes right up to the
     eye is let go */
  {
    float side = a3.x,
#ifdef MOSTAY
      aloft = 0.;
#else
      aloft = moAloft(a0.xyz, a1.xyz);
#endif
    /* its perch leans with the bough it is on: the lean of a tree's marks (WORLD below, LEANFAR 2.4 and the finer wave
       .25 of a tree), taken where the tree stands as the boughs take it. Change one and the other must follow */
    vec3 perch = a0.xyz;
    {
      float phase = a7.x * .031 + a7.y * .023,
        gust = gustAt(a7.xy),
        puff = puffAt(a7.xy, .25);
      vec2 fl = vec2(sin(uTime * .7 + phase), cos(uTime * .53 + phase * 1.3))
          * (.55 + .45 * sin(uTime * .19 + phase * .5));
      perch.xz += (uGale.xy * (.25 + .75 * gust + puff * (.7 + .8 * gust) + fl.x * (.16 + .1 * gust))
          + vec2(-uGale.y, uGale.x) * (fl.y * (.1 + .06 * gust))) * (uWind * 2.4 * a6.z);
    }
#ifdef MOSTAY
    vec3 fly = perch,
      flyNext = perch;
#else
    vec3 fly = moAt(uMoT.x, a2.xyz, a1.xyz, a3.y),
      flyNext = moAt(uMoT.x + .25, a2.xyz, a1.xyz, a3.y);
#endif
    vec3 body = mix(perch, fly, aloft),
      v = cameraPosition - body;
    float dist = max(length(v), .05);
    v /= dist;
    float span = MOSPAN * a0.w,
      two = smoothstep(3., 7., span * uRes.y * .5 * projectionMatrix[1][1] / dist);
    op *= uMoT.y * smoothstep(1.2, 3., dist) * (side < 0. ? two : 1.) * smoothstep(a2.w, a2.w + 2.5, uTime);
    if (op <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    /* which way it heads: where it will be a quarter of a second on; hung, head up, its back turned outward */
    float flying = smoothstep(0., .4, aloft);
    vec3 outward = normalize(vec3(a3.z, .3, a4.x) + vec3(1e-4, 0., 0.)),
      heading = normalize(mix(vec3(0., 1., 0.) + outward * .35, normalize(flyNext - fly + vec3(1e-4, 0., 0.)), flying)
          + vec3(1e-5)),
      above = normalize(mix(outward, vec3(0., 1., 0.), flying) + vec3(0., 1e-4, 0.)),
      sideAxis = normalize(cross(heading, above) + vec3(1e-5, 0., 2e-5)),
      upAxis = cross(sideAxis, heading);
    /* how much of the sun it has: the shadow of a cloud as on everything, and on its perch the shade of the crown */
    float cloud = uUnder > .5 ? 0. : cloudSh(body.xz),
      sunHere = mix(a6.x, 1., aloft),
      sunNow = (1. - cloud / max(uShadow, .01)) * sunHere;
    /* how far its wings stand up from level */
    float bout = flying * smoothstep(-.2, .5, sin(uMoT.x * (.9 + .6 * a1.y) + a1.x * 40.)),
      basking = (1. - flying) * sunNow * (.5 + .5 * sin(uMoT.x * (.5 + .5 * a1.x) + a1.z * 30.)),
      lifted = mix(mix(1.45, .45, basking), .4 + .8 * sin(uMoT.x * 16.3 + a1.z * 50.) * bout * two, flying);
    /* one that stays has no second mark: with its wings open it is the one touch from tip to tip, near by too */
#ifdef MOSTAY
    two *= 1. - smoothstep(.15, .6, basking);
#endif
    vec3 wingDir = sideAxis * (side * cos(lifted)) + upAxis * sin(lifted),
      face = cross(wingDir, heading) * side,
      wing = wingDir * (span * .5),
      chord = heading * (span * .42),
      wingSeen = wing - v * dot(wing, v),
      chordSeen = chord - v * dot(chord, v);
    float wingLen = length(wingSeen),
      chordLen = length(chordSeen);
    bool alongWing = wingLen >= chordLen;
    vec3 majorDir = (alongWing ? wingSeen : chordSeen) / max(alongWing ? wingLen : chordLen, 1e-6),
      minor = alongWing ? chordSeen : wingSeen;
    minor -= majorDir * dot(minor, majorDir);
    vec3 wingMiddle = body + wing * .5,
      nearStart = alongWing ? body : wingMiddle - chord * .5,
      nearEnd = alongWing ? body + wing : wingMiddle + chord * .5;
    /* far off: one touch from wing tip to wing tip, or along its body where the wings are seen from their ends */
    vec3 tips = sideAxis * (cos(lifted) * span * .5);
    tips -= v * dot(tips, v);
    float tipsLen = length(tips),
      farLen = max(max(tipsLen, chordLen * .5), span * .2);
    vec3 farDir = tipsLen >= chordLen * .5 ? tips / max(tipsLen, 1e-6) : chordSeen / max(chordLen, 1e-6);
    start = mix(body - farDir * farLen, nearStart, two);
    end = mix(body + farDir * farLen, nearEnd, two);
    middle = .5 * (start + end);
    width = mix(span * .42, max(length(minor) * (alongWing ? 1. : 2.), span * .15), two);
    shape = 0.;
    birth = -1e3;
    /* its colour: the side of the wing the eye sees, under the world's light: what the sky gives (less of it under a
       crown), and the sun by how the wing faces it, and some of it through the wing where the sun stands behind. Far
       off, a tone between its two sides, by how far the wings are open */
    float facing = dot(face, v);
    vec3 toEye = face * (facing < 0. ? -1. : 1.),
      pigment = mix(uMoU, uMoC, mix(.15 + .6 * cos(lifted) * cos(lifted), smoothstep(-.2, .2, facing), two)),
      light = (uMoA * (.6 + .4 * sunHere) + uMoL * sunHere * mix(.6, max((dot(toEye, uSun) + .38) / 1.38, 0.)
          + .55 * max(-dot(toEye, uSun), 0.), two)) * shaded(cloud);
    vec3 hazeKeep, hazeAdd;
    hazeOf(body, hazeKeep, hazeAdd);
    c1 = pigment * light * (.8 + .4 * h11(seed * 5.3)) * hazeKeep + hazeAdd;
    c2 = mix(c1, uMoB * light * hazeKeep + hazeAdd, mix(.35, .8, two));
  }
#endif
#ifdef WORLD
  /* how much the finer wave breaks a puff up: much in low growth, little in a tree, whose limbs must go together where
     they join */
#ifdef HERB
#define PUFFFINE .6
#define LEANFAR 1.7
#else
#define PUFFFINE .25
#define LEANFAR 2.4
#endif
  /* the wind: every mark leans the way it blows, a little in a lull, further as a puff runs through it (puffAt: every
     few seconds, so a field waves and a tree rocks) and far over as a gust passes (gustAt), and trembles about that by
     a beat of its own place, more along the wind than across it. LEANFAR: how far, times what the mark was given (a6):
     the first measure, a third of this, the owner could hardly see (2026-12-20). Under water there is no wind: what
     grows there sways to and fro with the swell, as it did */
  float phase = start.x * .031 + start.z * .023;
  vec2 fl = vec2(sin(uTime * .7 + phase), cos(uTime * .53 + phase * 1.3)) * (.55 + .45 * sin(uTime * .19 + phase * .5)),
    sway = fl * uWind;
  if (uUnder < .5) {
    gust = gustAt(start.xz);
    puff = puffAt(start.xz, PUFFFINE, lee);
    sway = (uGale.xy * (.25 + .75 * gust + puff * (.7 + .8 * gust) + fl.x * (.16 + .1 * gust))
        + vec2(-uGale.y, uGale.x) * (fl.y * (.1 + .06 * gust))) * (uWind * LEANFAR);
  }
  start.xz += sway * a6.x;
  end.xz += sway * a6.y;
  middle.xz += sway * (a6.x + a6.y) * .5;
#ifndef HERB
  /* and the leaves of a crown toss as a puff or a gust goes through it: every spray by a beat of its own, to and fro
     along the wind and a little up and down, further the higher it hangs (the limbs do not: they must stay joined).
     When the puff has passed the crown comes to rest */
  if (uUnder < .5 && shape < 2.5 && fract(shape) > .004) {
    vec2 toss = vec2(sin(uTime * 2.1 + seed * 50.), cos(uTime * 1.7 + seed * 31.))
        * ((.1 + puff * (.6 + .6 * gust) + .5 * gust) * uWind * min(.6, (a6.x + a6.y) * 3.));
    vec3 tossVec = vec3(uGale.x * toss.x, .35 * toss.y, uGale.y * toss.x);
    start += tossVec;
    end += tossVec;
    middle += tossVec;
  }
#endif
  vec3 centre = start * .25 + middle * .5 + end * .25,
    viewDir = normalize(centre - cameraPosition);
#ifdef SHAFT
  /* a shaft of sun (monarchs.js) is there while the sun is on the place it falls to: a cloud's shadow puts it out */
  op *= 1. - cloudSh(end.xz) / max(uShadow, .01);
#endif
#ifdef CULL
  /* a mark that lies outside the picture is let go before anything is reckoned for it: through a long lens most of a
     tile does, and of the plants that stand round the eye. In the mirror it is the mark upside down that counts */
  {
    vec4 q = viewMatrix * vec4(centre.x, uSea + (centre.y - uSea) * uMirror, centre.z, 1.);
    float r = length(end - start) + length(middle - start) + width * 6.;
    vec2 proj = vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
    if (q.z > r || any(greaterThan(abs(q.xy) * proj, vec2(-q.z) + r * (proj + 1.)))) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
  }
#endif
#ifdef THIN
  /* low growth thins out with the distance, each mark at a distance of its own (from its seed), so there is no ring
     where it stops */
#ifdef HERB
  op *= 1. - smoothstep(uLod.x, uLod.y, distance(centre, cameraPosition) * (.85 + .3 * fract(seed * 5.31))
      / max(a7.w, .1));
#else
  op *= 1. - smoothstep(uLod.x, uLod.y, distance(centre, cameraPosition) * (.85 + .3 * fract(seed * 5.31)));
#endif
  if (op <= .004) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
#endif
#ifdef LENS
  /* before the lens a mark fades: from the eye to the nearest point of it is less than some three times its own size,
     so that a branch or a wing that passes close by never hangs across the picture. It does not turn see-through but
     runs dry, in the fragment shader */
  {
    vec3 chord = end - start,
      toEye = cameraPosition - start;
    float r = sqrt(width * length(chord)) * (fract(shape) > .004 ? .6 : 1.);
    vLens = smoothstep(LENS * (.35 + .55 * r), LENS * (1.2 + 2.6 * r),
        distance(toEye, chord * clamp(dot(toEye, chord) / max(dot(chord, chord), 1e-6), 0., 1.)));
    if (vLens <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
  }
#endif
#ifdef RANK
  /* far off a plant keeps fewer of its strokes: the last in rank (a7.x: the small touches) run dry first, the rest grow
     a little broader. By the distance it seems to be at, the lens counted in (26 degrees: half the eye's own lens), so
     it changes as slowly as the eye moves. keepAt in paint.js is the same sum, for how many strokes a region draws at
     all */
  {
    float far = smoothstep(uRank.x, uRank.y, distance(centre, cameraPosition) / (projectionMatrix[1][1] * .48773)),
      keep = 1. - (1. - uRank.z) * far;
#ifdef HERB
    vLens *= smoothstep(a7.x, a7.x + .06, keep);   /* low growth is nearer: a shorter way is as slow */
#else
    /* the fade ends at 1 at the latest: near by (keep 1) the last in rank stand in full too; the max keeps the two
       edges apart at rank 1 */
    vLens *= smoothstep(a7.x, max(min(a7.x + .15, 1.), a7.x + .001), keep);
#endif
    width *= 1. + uRank.w * far * a7.y;
#ifdef HERB
    /* a touch that stands for what is painted finer near by: it comes in as that goes (herbs.js) */
    if (a7.z > 0.) vLens *= smoothstep(a7.z, a7.z * 1.8 + .05, far);
#endif
    if (vLens <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
  }
#endif
#ifdef FAR
  birth += uT0;
  c1 = mix(c1, skyBase(normalize(vec3(viewDir.x, .03, viewDir.z))), a6.z);
  c2 = mix(c2, skyBase(normalize(vec3(viewDir.x, .03, viewDir.z))), a6.z);
#else
#ifdef HERB
#define GUSTPALE .3
#define GUSTFROM 40.
  /* low growth against a low sun (uBack: how low it stands and how straight its light is; none under a closed sky or at
     noon): the eye sees the side that is in the shade, so it is darker, and what is thin (a6.z: a blade, a petal, a
     plume) has the light coming through it and glows. With the sun behind the eye it is lit in full. Under water the
     light comes from overhead, as it did */
  float align = dot(normalize(viewDir.xz + vec2(1e-5)), normalize(uSun.xz + vec2(1e-5))),
    backness = uBack * smoothstep(-.25, .9, align);
  vec3 thru = (1. - .5 * backness + .1 * uBack * (1. - smoothstep(-.9, .1, align))
      + (min(max(a6.z - .3, 0.) * 5., .6) * backness * smoothstep(.15, 1., align)
      + (uUnder > .5 ? a6.z * pow(max(dot(viewDir, uSun), 0.), 3.) : 0.)) * vec3(1.5, 1.2, .4) * uTint)
      * dapple(centre.xz);
  c1 *= thru;
  c2 *= thru;
#else
#define GUSTPALE .22
#define GUSTFROM 5.
  vec3 thru = (1. + a6.z * pow(max(dot(viewDir, uSun), 0.), 3.) * vec3(1.5, 1.2, .4) * uTint) * dapple(centre.xz);
  c1 *= thru;
  c2 *= thru;
#endif
  /* what a puff or a gust bends over shows its paler side: a wave of silver runs over a field of grass with it, and the
     leaves of a crown turn. The mark goes toward the grey of its own tone, a little lighter: of the light it has, so
     right in any light; and seen on a field in full sun too, where lighter alone is lost. Right behind the puff (lee)
     what it bent over lies in its own shade, and is darker: light beside dark is what makes the wave seen. Both by how
     bright the mark is (GALEWT). Only what sways (a6.x, a6.y): a crown by how far (GUSTFROM), low growth all alike */
#ifdef GRASS
  /* and the ground itself where grass covers it (a7.x, paint.js): far off the field is ground paint, and the wave is
     seen there */
  /* it takes the wave point by point along the mark, below (vGale): a ground mark is longer than a puff is wide */
  float sheen = 0.,
    shade = 0.;
#else
  float gwt = GUSTPALE * clamp((a6.x + a6.y) * GUSTFROM, 0., 1.) * GALEWT(c1),
    sheen = min((.85 * gust + puff * (.9 + .65 * gust)) * gwt, .7),
    shade = min(lee * (.6 + .3 * gust) * gwt, .5);
#endif
  c1 = mix(c1, vec3(dot(c1, vec3(.3, .5, .2)) * 1.06), sheen) * (1. - shade);
  c2 = mix(c2, vec3(dot(c2, vec3(.3, .5, .2)) * 1.06), sheen) * (1. - shade);
  /* the light of fireflies on what stands by their stream: as a swell of it passes, the low banks, the reeds and the
     feet of the trees take a little of its colour, most where they are thickest (near the water, low; not the bed
     under the water). Faint: it is
     what a long look sees, and it ties the lights to the place */
  if (uFfW.w > 0.) {
    vec2 fromStream = centre.xz - uFfS.xy;
    float along = uFfB.z + dot(fromStream, uFfS.zw),
      aside = abs(fromStream.x * uFfS.w - fromStream.y * uFfS.z),
      swell = ffSwell(along),
      near = smoothstep(-.5, .1, centre.y - uSea) * (1. - smoothstep(.4, 6., centre.y - uSea))
          * (1. - smoothstep(22., 55., aside));
    vec3 tint = 1. + uFfW.rgb * (uFfW.w * near * ffBout(along) * (.2 + .8 * swell * swell));
    c1 *= tint;
    c2 *= tint;
  }
  float hazeShare = 1. - .6 * a6.w;
  vec3 hazeKeep, hazeAdd;
  hazeOf(centre, hazeKeep, hazeAdd);
  c1 = mix(c1, c1 * hazeKeep + hazeAdd, hazeShare);
  c2 = mix(c2, c2 * hazeKeep + hazeAdd, hazeShare);
#ifdef LOD
  op *= 1. - smoothstep(uLod.x, uLod.y, distance(centre, cameraPosition));
#endif
#endif
#endif
#ifdef WATER
  vec3 centre = start * .25 + middle * .5 + end * .25;
  float period = 9. + 12. * h11(seed * 9.1),
    elapsed = uTime - birth,
    cycles = floor(elapsed / period);
  if (elapsed < 0.) op = 0.;
  birth += cycles * period;
  hasOld = cycles > .5 ? 1. : 0.;
  vec3 pale = uPale * (.8 + .35 * h11(seed * 5.3));
  vec3 hazeKeep, hazeAdd;
  hazeOf(centre, hazeKeep, hazeAdd);
  vec3 ice = iceCol(centre.xz) * (.9 + .2 * h11(seed * 4.1));
  float paw = 1. - .5 * gust;
  c1 = mix(mix(waterCol(centre, seed + cycles * .61, deep, gust) * paw, pale, surf * .62), ice, icy) * hazeKeep
      + hazeAdd;
  old = mix(mix(waterCol(centre, seed + (cycles - 1.) * .61, deep, gust) * paw, pale, surf * .62), ice, icy)
      * hazeKeep + hazeAdd;
  c2 = c1 * 1.12;
#endif
#ifndef SKY
  start.y = uSea + (start.y - uSea) * uMirror;
  middle.y = uSea + (middle.y - uSea) * uMirror;
  end.y = uSea + (end.y - uSea) * uMirror;
  surfaceNormal.y *= uMirror;
#endif
#ifdef HERB
  /* low growth that stands, seen from above, shows only its end, and the ground under the eye lay bare in a round
     patch: there it leans over a way of its own, as grass looked down on splays out */
  if (dot(a5.xyz, a5.xyz) <= .01) {
    vec3 chord = end - start,
      here = start * .25 + middle * .5 + end * .25;
    float chordLen = length(chord),
      fl = 1. - smoothstep(.25, .8, length(cross(chord / max(chordLen, 1e-5), normalize(here - cameraPosition))));
    vec3 splay = vec3(cos(seed * 61.7), 0., sin(seed * 61.7)) * chordLen * fl * .8;
    end += splay;
    middle += splay * .4;
  }
#endif
  float t = position.x;
  vec3 p = bez(start, middle, end, t),
    tangent = normalize(mix(middle - start, end - middle, t) + vec3(1e-5, 2e-5, 0.));
  vec3 toCam = cameraPosition - p;
  float dist = length(toCam);
  toCam /= dist;
  vec3 n = dot(a5.xyz, a5.xyz) > .01 ? surfaceNormal : toCam;
#ifdef CULL
  /* a mark that lies on a skin (seabed.js) and is seen from its edge turns to the eye by as much as keeps it some two
     pixels high: thinner it would sparkle */
  if (dot(a5.xyz, a5.xyz) > .01) {
    float cosView = dot(surfaceNormal, toCam),
      minCos = min(2.2 / max(width * uRes.y * .5 * projectionMatrix[1][1] / max(dist, .1), 1e-3), 1.);
    if (abs(cosView) < minCos) n = normalize(surfaceNormal
        + toCam * (cosView < 0. ? -1. : 1.) * (minCos - abs(cosView)));
  }
#endif
  vec3 across = cross(tangent, n);
  float acrossLen = length(across);
  across = acrossLen > 1e-4 ? across / acrossLen : vec3(0.);
#ifdef HERB
  /* low growth that stands, seen from above: a touch that faces the eye turns its width across the line to the point
     under the eye, and a field of them drew rings round that point. Seen along itself it turns its width a way of its
     own instead, as a tuft seen from above lies any way */
  if (dot(a5.xyz, a5.xyz) <= .01) {
    float facing = smoothstep(.2, .75, acrossLen);
    vec3 ownDir = vec3(cos(seed * 61.7), 0., sin(seed * 61.7));
    ownDir -= tangent * dot(ownDir, tangent);
    across = normalize(mix(ownDir, across, facing) + vec3(1e-4, 0., 2e-4));
    width *= mix(.7, 1., facing);
  }
#endif
  float curveLen = (length(middle - start) + length(end - middle) + length(end - start)) * .5;
  /* never thinner than a pixel or so: a mark that small is thinned out instead, so it cannot sparkle */
  float pixelsPerUnit = uRes.y * .5 * projectionMatrix[1][1] / max(dist, .1),
    k = max(1., float(MINPX) / max(width * pixelsPerUnit, 1e-4));
  if (op <= .004) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  width *= k;
  op /= k;
  vPx = width * pixelsPerUnit;
  float profile = prof(t, shape);
  p += across * (position.y * width * .5 * profile);
#ifdef GRASS
  {
    float l2 = 0.,
      g2 = gustAt(p.xz),
      p2 = puffAt(p.xz, .6, l2);
    vGale = vec2(.3 * g2 + p2 * (.5 + .3 * g2), l2 * (.5 + .2 * g2)) * a7.x;
  }
#endif
  vY = uSea + (p.y - uSea) * uMirror;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  float front = (uTime - birth) / dur;
  /* across the mark not from -1 to 1 but by how wide it is here, and that width beside it: both run straight over each
     piece of the ribbon, and the brush divides them. A mark that narrows (a leaf, a flick) had its bristles and its rim
     in zigzags, piece by piece: -1 to 1 does not run straight over a piece whose two ends differ in width */
  vUV = vec2(position.y * profile, t);
  vPf = profile;
  vC1 = c1;
  vC2 = c2;
  vOld = old;
#ifdef FORM
  /* which way the mark runs on the picture, for the light on a rounded body */
  vF = vec2(dot((viewMatrix * vec4(across, 0.)).xy, vec2(-.35, .94)),
      dot((viewMatrix * vec4(tangent, 0.)).xy, vec2(-.35, .94)));
#endif
  vP = vec4(curveLen / width, seed, front, exp(-max(uTime - birth - dur, 0.) / 9.));
  vQ = vec4(shape, a4.w, op, hasOld);
}
`;

const FRAGMENT = /* glsl */ `
layout(location = 0) out highp vec4 oCol;
uniform float uRelief;
uniform vec4 uLeaf;
#ifdef GRASS
in vec2 vGale;
#endif
in vec2 vUV;
flat in vec3 vC1;
flat in vec3 vC2;
flat in vec3 vOld;
flat in vec4 vP;
flat in vec4 vQ;
flat in float vPx;
in float vY;
in float vPf;
#ifdef LENS
flat in float vLens;
#endif
#ifdef FORM
in vec2 vF;
#endif
/* leafage: a mark whose paint is broken into flecks, as a loaded brush dabbed on end leaves them. Close together in the
   middle of the mark, loose toward its rim, where what is behind shows between them: the leaves at the edge of a mass,
   and the sky holes in it. fraction: the fraction of its shape, a hundredth of how many flecks lie across its width.
   Far off, where a fleck is smaller than a pixel, the mark is whole, a mark of the brush with its bristles (flecks,
   below; until step 58 a soft one without them) (uLeaf: between which sizes of a fleck, in pixels; how sharp a fleck's
   edge is; how much coarser the noise is looked at, so that a fleck has no parts of a pixel or two): so a far crown is
   a mass, a near one leaves, and nothing changes at one step between them. A fleck has no body that catches the light:
   its rim would be a line of one pixel. Every value is held: on a sliver of a triangle rawU and v may lie far outside
   the stroke, and then d is far below 0 and the rim's share is all that is left */
/* n: the grain. Such a mark takes its two looks at the noise as wide as its flecks and half as wide (LEAFQ), in place
   of the bristles and the broad unevenness, so a fleck costs no more than a bristle; d: how far inside the mark, from
   its sides (rawU runs to profile, its width here) and from its two ends, in half-widths */
#define LEAFQ(U,v,asp,lf) (vec2((U)*.62,(v)*(asp))*((lf)*12.5))
float leafy(float n, float rawU, float profile, float v, float asp, float whole) {
  float d = min(profile - abs(rawU), min(v, 1. - v) * asp * 2.);
  return smoothstep(-uLeaf.z, uLeaf.z, n - mix(.86, .37 - .95 * whole, smoothstep(0., .45, d)));
}
/* how far a mark of leafage is flecks (1): as its flecks come under uLeaf.y pixels (a fleck of a few pixels would come
   and go as the eye moves) it goes over into one whole mark of the brush, which it is at uLeaf.x (0): with bristles, a
   rim that they break, paint that runs out and body that catches the light, as a stroke of the sky has. A far crown is
   then a few such marks, by the same hand. Between the two the flecks run together from the middle of the mark outward
   (whole in leafy: how far), and those outside the whole mark's rim go. Never the one mark seen through the other: the
   body of a spruce stood for a long way as its flecks in a veil (the owner, 2026-12-20) */
float flecks(float fraction) {
  return fraction > .004 ? smoothstep(uLeaf.x, uLeaf.y, vPx / (fraction * 100.)) : 1.;
}
/* the bristles and the broad unevenness of such a whole mark. Looked up at a level reckoned from its width on the
   picture, not from the slope of the coordinates: this stands inside an if */
vec4 wholeB(float u, float v, float asp, vec2 offset) {
  return textureLod(tNoise, vec2(u * .31, v * asp * .035) + offset, max(0., log2(158.7 / max(vPx, 1.))));
}
vec4 wholeW(float u, float v, float asp, vec2 offset) {
  return textureLod(tNoise, vec2(u * .1, v * asp * .1) + offset.yx, max(0., log2(51.2 / max(vPx, 1.))));
}
/* its rim: where such a mark is small on the picture, a dab of a crown far off, its rim is broken further than a large
   mark's, or it would be a clean lozenge; and its two ends are broken as its sides are, where a leaf-shaped mark would
   come to a point (inside: how far inside from its sides, of its width here; the ends count in half-widths). Broken by
   some pixels, not by a share of its width: a large one (the body of a spruce through the long lens) was eaten half
   away in streaks and stood as a veil */
float wholeRim(float inside, float v, float asp, vec4 bristle, vec4 broad) {
  float loose = clamp(24. / max(vPx, 1.), .35, 1.);
  return smoothstep(0., .3 + .12 * loose, min(inside, min(v, 1. - v) * asp * 1.4)
      + ((broad.g - .5) * .9 + (bristle.r - .5) * .45) * loose);
}
/* what the brush leaves of a mark that covers (cover) here: a flat one is round where it is set down, and toward the
   end only the fuller bristles still mark */
float laid(float cover, float u, float v, float asp, float shape, float dry, vec4 bristle, vec4 broad) {
  float fromStart = v * asp * 2.,
    fromEnd = (1. - v) * asp * 2.,
    load = 1. - dry * (.2 + .8 * smoothstep(.1, 1., v));
  if (shape < .5) {
    cover *= smoothstep(1.03, .8, length(vec2(u, 1. - min(fromStart, 1.))) + (broad.b - .5) * .24);
    load -= smoothstep(1.8, 0., fromEnd) * .55;
  }
#ifdef LENS
  /* before the lens the brush runs dry: the mark comes apart into bristles, and is never a veil that one sees through
     */
  load = mix(-.3, load, vLens);
#endif
  return cover * smoothstep(bristle.g - .09, bristle.g + .09, load + .12);
}
#ifdef FINE
/* how thick the paint lies at (u, v) of this stroke: the same sum as cover, reveal and body in main below; change one
   and the other must follow */
float bodyAt(float u, float v, vec2 offset) {
  float asp = vP.x,
    shape = vQ.x,
    inside = 1. - abs(u),
    cover,
    fraction = shape < 2.5 ? fract(shape) : 0.;
  vec4 bristle, broad;
  /* a mark of leafage has body only as far as it is a whole mark: that of its bristles */
  if (fraction > .004) {
    bristle = wholeB(u, v, asp, offset);
    broad = wholeW(u, v, asp, offset);
  } else {
    bristle = texture(tNoise, vec2(u * .31, v * asp * .035) + offset);
    broad = texture(tNoise, vec2(u * .1, v * asp * .1) + offset.yx);
  }
  if (shape > 3.5) {
    cover = clamp(1. - u * u, 0., 1.) * clamp(sin(3.14159 * v), 0., 1.);
    cover *= cover * (.5 + broad.r);
  } else if (shape > 2.5) cover = smoothstep(1., .7, length(vec2(u, v * 2. - 1.)) + (broad.r - .5) * .34
      + (bristle.r - .5) * .1);
  else cover = laid(fraction > .004 ? wholeRim(inside, v, asp, bristle, broad)
      : smoothstep(0., .3, inside + (broad.g - .5) * .36 + (bristle.r - .5) * .22), u, v, asp, shape, vQ.y, bristle,
      broad);
#ifdef LENS
  if (shape > 2.5) cover *= vLens;
#endif
  if (vQ.w < .5) cover *= smoothstep(.025, -.025, v + (bristle.b - .5) * .07 - vP.z);
  return cover * (.4 + .6 * bristle.r) + .3 * cover * smoothstep(.5, .15, inside);
}
#endif
void main() {
  if (uMirror < 0. && vY < uSea) discard;
#ifdef FLOAT
  /* a bird on the water: what lies under the surface is not seen, so its body meets the water in one line */
  if (uMirror > 0. && vY < uSea) discard;
#endif
  float u = clamp(vUV.x / max(vPf, 1e-3), -8., 8.),
    v = vUV.y,
    asp = vP.x,
    seed = vP.y,
    front = vP.z,
    wet = vP.w,
    shape = vQ.x,
    dry = vQ.y,
    op = vQ.z;
  /* a stroke that is still to come shows nothing, unless it has an old colour: that one stays until the brush passes */
  if (op <= 0. || (front <= 0. && vQ.w < .5)) discard;
  if (shape > 4.5) {
    vec2 disc = vec2(u, v * 2. - 1.);
    float glow = max(exp(-dot(disc, disc) * 3.6) - .027, 0.) * op * clamp(front, 0., 1.);
#ifdef ADD
    oCol = vec4(vC1 * glow, 0.);
#else
    oCol = vec4(vC1 * glow, glow);
#endif
    return;
  }
  vec2 offset = vec2(fract(seed * 13.71), fract(seed * 7.33));
#ifdef MONARCH
  /* A BUTTERFLY is a mark of a few pixels, and there are a hundred thousand of them on the picture: one touch of a
     loaded brush, round, its rim broken by the grain, in its two tones. What a large mark has more (bristles that run
     dry, body that catches the light) does not show on it, and is most of what such a mark costs: a frame was 14 ms
     longer for them. A wing that is large on the picture gets all of it, and between 12 and 24 pixels some of each
     (moSmall: how far it is the small touch), so that one that comes near does not change at a step */
  vec4 moGrain = texture(tNoise, vec2(u, v * asp) * .23 + offset);
  vec2 moFrom = abs(vec2(u, v * 2. - 1.));
  float moTouch = smoothstep(1., .66, mix(length(moFrom), max(moFrom.x, moFrom.y), .3) + (moGrain.r - .5) * .36),
    moSmall = 1. - smoothstep(12., 24., vPx);
  vec3 moPaint = mix(vC1, vC2, smoothstep(.34, .66, moGrain.a)) * (.9 + .2 * moGrain.g);
#ifdef MOSTAY
  moSmall = 1.;
#endif
  if (moSmall >= 1.) {
    moTouch = clamp(moTouch * op, 0., 1.);
    moPaint = max(moPaint, 0.);
    moPaint *= min(1., 3.7 / max(max(moPaint.r, moPaint.g), max(moPaint.b, 1e-3)));
    oCol = vec4(moPaint * moTouch, moTouch);
    return;
  }
#endif
  float fraction = shape < 2.5 ? fract(shape) : 0.,
    rawU = clamp(vUV.x, -8., 8.);
  /* bristles: fine across the stroke, drawn out along it; in leafage the grain of its flecks */
  vec4 bristle = texture(tNoise, (fraction > .004 ? LEAFQ(rawU, v, asp, fraction) : vec2(u * .31, v * asp * .035))
      + offset, fraction > .004 ? uLeaf.w : 0.);
  /* broad unevenness; in leafage a finer grain */
  vec4 broad = texture(tNoise, (fraction > .004 ? LEAFQ(rawU, v, asp, fraction) * 2.1 + .37
      : vec2(u * .1, v * asp * .1)) + offset.yx, fraction > .004 ? uLeaf.w : 0.);
  float cover,
    inside = 1. - abs(u),
    flecked = flecks(fraction);
  /* clamped: on a sliver of a triangle seen edge-on, u and v at a sample can lie far outside the stroke */
  if (shape > 3.5) {
    cover = clamp(1. - u * u, 0., 1.) * clamp(sin(3.14159 * v), 0., 1.);
    cover *= cover * (.5 + broad.r);
  } else if (shape > 2.5) {
    cover = smoothstep(1., .7, length(vec2(u, v * 2. - 1.)) + (broad.r - .5) * .34 + (bristle.r - .5) * .1);
  } else cover = laid(fraction > .004 ? leafy(bristle.a * .62 + broad.r * .38, rawU, vPf, v, asp, 1. - flecked)
      : smoothstep(0., .3, inside + (broad.g - .5) * .36 + (bristle.r - .5) * .22), u, v, asp, shape, dry, bristle,
      broad);
#ifdef LENS
  if (shape > 2.5) cover *= vLens;
#endif
  /* the stroke being drawn: paint only behind the moving tip */
  float reveal = smoothstep(.025, -.025, v + (bristle.b - .5) * .07 - front);
  vec3 color = mix(vC1, vC2, smoothstep(.34, .66, broad.a)) * (.9 + .2 * bristle.r);
  /* body of the paint, lit from the upper left like a picture on a wall */
  float body = cover * (.4 + .6 * bristle.r) + .3 * cover * smoothstep(.5, .15, inside);
  /* leafage far off: the whole mark, and between the two some of each */
  if (flecked < 1.) {
    vec4 wholeBristle = wholeB(u, v, asp, offset),
      wholeBroad = wholeW(u, v, asp, offset);
    float wholeCover = laid(wholeRim(inside, v, asp, wholeBristle, wholeBroad), u, v, asp, shape, dry, wholeBristle,
        wholeBroad);
    cover = mix(wholeCover, cover * mix(wholeCover, 1., flecked), smoothstep(0., .35, flecked));
    color = mix(mix(vC1, vC2, smoothstep(.34, .66, wholeBroad.a)) * (.9 + .2 * wholeBristle.r), color, flecked);
    body = wholeCover * (.4 + .6 * wholeBristle.r) + .3 * wholeCover * smoothstep(.5, .15, inside);
  }
  if (vQ.w > .5) color = mix(vOld * (.9 + .2 * bristle.r), color, reveal);
  else {
    cover *= reveal;
    body *= reveal;
  }
  /* a small mark has no body to speak of: without this, far strokes turn to hair. Small is what it measures on the
     picture, across or along: ground seen at a flat angle is a few pixels high however near it lies, and body on that
     is a comb of light and dark rows that crawls when the eye moves */
  float pixels = min(vPx, min(2. / max(length(vec2(dFdx(u), dFdy(u))), 1e-4),
      1. / max(length(vec2(dFdx(v), dFdy(v))), 1e-4)));
#ifdef FINE
  /* the slope of the paint by a second look at it one pixel away from the light (which comes from the upper left). dFdx
     and dFdy give one slope to every two by two pixels: on a phone, whose picture is stretched over more pixels than it
     has, those stand along the rim of a stroke, and on its bristles, as the teeth of a saw */
  float slope = bodyAt(u + dFdx(u) * .6 - dFdy(u) * .8, v + dFdx(v) * .6 - dFdy(v) * .8, offset) - body;
#else
  float slope = dot(vec2(dFdx(body), dFdy(body)), vec2(.6, -.8));
#endif
  float relief = clamp(slope * uRelief, -.3, .34) * smoothstep(5., 22., pixels);
  if (fraction > .004) relief *= 1. - flecked;   /* a fleck has no body: its rim would be a line of one pixel */
  color *= 1. + relief;
  color += wet * smoothstep(.1, .3, relief) * .22 * (color + uGlint);
#ifdef FORM
  /* a body, not a cut-out: lighter where the mark turns up to the light, darker underneath */
  if (shape < 3.5) color *= 1. + .3 * clamp((u * vF.x + (v * 2. - 1.) * asp * vF.y) / max(asp, 1.), -1., 1.);
#endif
#ifdef GRASS
  /* the wind's wave on ground where grass grows (vGale: how far toward silver, how far into its own shade) */
  {
    float gwt = GALEWT(color);
    color = mix(color, vec3(dot(color, vec3(.3, .5, .2)) * 1.06), min(vGale.x * gwt, .8))
        * (1. - min(vGale.y * gwt, .6));
  }
#endif
  /* no mark puts out more than the picture holds (the disc of the sun with the body of its paint on it came to 4 and
     more, and to 4.8 in the mirror): the brightest keep their hue and stop at 3.7 */
#ifdef FIREFLY
  /* the stroke of a light fades out behind it: the light is where the firefly is, the rest is what lingers */
  cover *= 1. - .85 * smoothstep(.4, 1., v);
#endif
#ifdef MONARCH
  cover = mix(cover, moTouch, moSmall);
  color = mix(color, moPaint, moSmall);
#endif
  cover = clamp(cover * op, 0., 1.);
  color = max(color, 0.);
  color *= min(1., 3.7 / max(max(color.r, color.g), max(color.b, 1e-3)));
#ifdef ADD
  oCol = vec4(color * cover, 0.);
#else
#ifdef BLEND
  oCol = vec4(color * cover, cover);
#else
  if (cover < .06) discard;
  oCol = vec4(color, cover);
#endif
#endif
}
`;

/* a mesh for a layer of strokes, each a ribbon of seg pieces. Call sync() after the layer's numbers changed;
   sync(from,count) when only some strokes did. Triangles are what a frame costs, so a mesh can also be drawn
   coarser: coarse(1) uses half the pieces, coarse(2) a quarter, for strokes that are far off or only mirrored. */
export function strokeMesh(strokes, mat, seg = 8) {
  const geometry = new THREE.InstancedBufferGeometry(),
    positions = [],
    indices = [],
    levels = [];
  for (let i = 0; i <= seg; i++) positions.push(i / seg, -1, 0, i / seg, 1, 0);
  for (let stride = 1; stride <= 4 && seg % stride === 0; stride *= 2) {
    levels.push([indices.length, (seg / stride) * 6]);
    for (let i = 0; i < seg; i += stride) {
      const first = i * 2,
        second = first + stride * 2;
      indices.push(first, first + 1, second, first + 1, second + 1, second);
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.setDrawRange(0, levels[0][1]);
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.frustumCulled = false;
  let current = 0;
  mesh.coarse = detail => {
    detail = Math.min(detail, levels.length - 1);
    if (detail !== current) {
      current = detail;
      geometry.setDrawRange(levels[detail][0], levels[detail][1]);
    }
  };
  const bind = () => {
    const buffer = new THREE.InstancedInterleavedBuffer(strokes.a, STROKE_SIZE, 1);
    buffer.setUsage(THREE.DynamicDrawUsage);
    for (let k = 0; k < 8; k++) geometry.setAttribute('a' + k, new THREE.InterleavedBufferAttribute(buffer, 4, k * 4));
    mesh.userData.ib = buffer;
    mesh.userData.arr = strokes.a;
  };
  bind();
  geometry.instanceCount = strokes.n;
  mesh.sync = (from = 0, count = strokes.n) => {
    if (mesh.userData.arr !== strokes.a) {
      geometry.dispose();
      bind();
    } else if (count > 0) {
      const buffer = mesh.userData.ib,
        ranges = buffer.updateRanges;
      let low = from * STROKE_SIZE,
        high = low + count * STROKE_SIZE;
      if (ranges.length >= 48) {
        for (const range of ranges) {
          if (range.start < low) low = range.start;
          if (range.start + range.count > high) high = range.start + range.count;
        }
        buffer.clearUpdateRanges();
      }
      buffer.addUpdateRange(low, high - low);
      buffer.needsUpdate = true;
    }
    geometry.instanceCount = strokes.n;
  };
  return mesh;
}
/* every material made here. A world with mist has it compiled into them (MIST): the others do not reckon it at all. A
   set of shaders is built once and kept */
const materials = [];
export function weather(mist) {
  for (const material of materials)
    if (!!material.defines.MIST !== mist) {
      if (mist) material.defines.MIST = 1;
      else delete material.defines.MIST;
      material.needsUpdate = true;
    }
}
/* where the picture is stretched over more pixels than it has (resize in paint.js), the slope of the paint is reckoned
   for every pixel by itself (FINE in FRAGMENT) */
export let FINE = false;
export function fine(enabled) {
  if (enabled === FINE) return;
  FINE = enabled;
  for (const material of materials)
    if (material.defines.MINPX) {
      if (enabled) material.defines.FINE = 1;
      else delete material.defines.FINE;
      material.needsUpdate = true;
    }
}
export function strokeMat(
  common,
  kinds,
  {
    blend = false, add = false, depthTest = true, depthWrite = !blend && !add, minPx = 1.5,
    uniforms: extraUniforms = null
  } = {}
) {
  const defines = {MINPX: minPx.toFixed(1)};
  kinds.forEach(kind => {
    const [name, value] = kind.split(' ');
    defines[name] = value || 1;
  });
  if (blend || add) defines.BLEND = 1;
  if (add) defines.ADD = 1;
  if (FINE) defines.FINE = 1;
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: extraUniforms ? {...uniforms, ...extraUniforms} : uniforms,
    vertexShader: common + VERTEX, fragmentShader: common + FRAGMENT, defines, side: THREE.DoubleSide,
    transparent: true, depthTest, depthWrite
  });
  material.forceSinglePass = true;
  if (blend || add) {
    material.blending = THREE.CustomBlending;
    material.blendEquation = THREE.AddEquation;
    material.blendSrc = THREE.OneFactor;
    material.blendDst = THREE.OneMinusSrcAlphaFactor;
    material.blendSrcAlpha = THREE.OneFactor;
    material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  } else {
    material.blending = THREE.NoBlending;
    material.alphaToCoverage = true;
  }
  materials.push(material);
  return material;
}
/* a plain surface under the strokes, sharing the same air and wash */
export function plainMat(common, vertex, fragment, options = {}) {
  const {uniforms: extraUniforms, ...rest} = options;
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: extraUniforms ? {...uniforms, ...extraUniforms} : uniforms,
    vertexShader: common + vertex, fragmentShader: common + OUTPUT + fragment, defines: {}, transparent: true,
    blending: THREE.NoBlending, side: THREE.DoubleSide, ...rest
  });
  material.forceSinglePass = true;
  materials.push(material);
  return material;
}
