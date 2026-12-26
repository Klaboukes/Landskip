// The brush: one shader that turns a stroke into paint. paint.js decides what is painted where.
// A stroke is a curved ribbon pinned to the world, with its own bristles, two pigments and the second at which
// it is put down. It draws itself on from its start, has body that catches light from the upper left, and
// shines while it is wet. Nothing here knows what the picture is of.
import * as THREE from 'three';
import {gustGLSL} from '../world/wind.js';
import {stormlightGLSL} from './stormlight.js';
import {rollGLSL, rollValues, rollSpeeds} from '../world/rolling.js';
import {showerGLSL, rainGLSL, throughRain, curtainGLSL} from './rainfall.js';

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
/* on a body (FORM): the stroke is a piece of something larger, a strip of a whale's flank, and not a body by itself. It
   has no light of its own from its one end to its other, and little of the ripples of the sun under water, which are
   read once for a stroke: where one strip ended on the next stood a step, light against dark, that came and went */
export const pieceOf = (strokes, base) => {
  strokes.a[base + 29] = 1;
};
export const more = (strokes, base, swayStart, swayEnd, translucent, glow) => {
  const data = strokes.a;
  data[base + 24] = swayStart || 0;
  data[base + 25] = swayEnd || 0;
  data[base + 26] = translucent || 0;
  data[base + 27] = glow || 0;
};

/* one tile of soft noise, four different grains in its four channels; every bristle and blotch comes out of it */
function noiseTex() {
  const SIZE = 256,
    pixels = new Uint8Array(SIZE * SIZE * 4),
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
  /* uRes: how many pixels the picture has, across and up, as the standard counts them. uPiece: which piece of the picture
     is painted, for one that is painted in pieces (a photograph): the pixels to the left of it and under it; and how
     many pixels stand in it side by side for one of the standard's: 1, more in a finer picture. What is measured in
     pixels here (how thin a stroke may get, when its flecks run together, how the paint catches the light) is measured in
     the standard's, or a finer picture would be another one */
  uRes: {value: new THREE.Vector2(1, 1)},
  uPiece: {value: new THREE.Vector3(0, 0, 1)},
  uGrain: {value: 0},
  uSun: {value: new THREE.Vector3(0, 1, 0)},
  tNoise: {value: noiseTex()},
  tRefl: {value: null},
  tH: {value: null},
  uSea: {value: 0},
  uWaterC: {value: new THREE.Vector3(0.012, 0.045, 0.065)},
  uLit: {value: new THREE.Vector3(0.1, 0.2, 0.25)},
  /* water with a colour of its own (a lagoon red with algae): that colour under this light, and how much of it shows
     against the sky that lies in it; under 0 the other way, a sheet so still that it is all mirror. 0: any other water */
  uBrine: {value: new THREE.Vector4(0, 0, 0, 0)},
  uBed: {value: -30},
  uClear: {value: 1},
  uRed: {value: 0}, /* how much of the red the light loses with every metre it comes down (red, of a reef: the open sea) */
  uTop: {value: 1e9},
  uOut: {value: new THREE.Vector4(0, 0, 1e6, 3.7)},
  uUnder: {value: 0},
  uFlood: {value: 0}, /* 1: the forest stands in deep water (W.flood, greatriver.js) */
  uHaze: {value: 0.0019},
  uCloud: {value: 0},
  uCloudS: {value: 0},
  /* the weather (paint.js sets it from the world's sky). uBank: a bank of heavy cloud on one side of the sky: which way
     (x, z), how much, how far round it reaches (a cosine). uMist: mist that lies in the low ground: how thick, how high
     it reaches, how much of it stands on the horizon; and in w how far the moon is drawn out into a path on the water
     (below zero: a low sun, that far).
     uGlint: what wet paint shines with, the light's own. uSnow: falling snow: the wind (x, z), how many of the flakes
     fall, how fast. uFlake: a flake's colour in this light. uWind: how hard the wind blows. uGale: the way it blows (x,
     z), how far it has blown since time 0, how much of it comes in gusts. uPuff: how much its puffs do. uSwell: the
     way the swell runs under water, uSurge: where its waves are now (wind.js; paint.js sets them) */
  uIce: {value: 0},
  uSurf: {value: 1}, /* how much surf runs up the shore */
  uStill: {value: new THREE.Vector3(1e6, 1e6, 1)}, /* a lagoon, where none does: x, z, how far it reaches */
  uIceS: {value: new THREE.Vector3(0.8, 0.8, 0.85)},
  uIceB: {value: new THREE.Vector3(0.3, 0.36, 0.4)},
  uBank: {value: new THREE.Vector4(1, 0, 0, 0)},
  uMist: {value: new THREE.Vector4(0, 5, 0, 0)},
  uGlint: {value: new THREE.Vector3(0.1, 0.1, 0.1)},
  uSnow: {value: new THREE.Vector4(0, 0, 0, 1)},
  uFlake: {value: new THREE.Vector3(1, 1, 1)},
  uBeam: {value: new THREE.Vector2(1e9, 0)},
  uBeamC: {value: new THREE.Vector3(1, 1, 1)},
  uWind: {value: 1},
  uGale: {value: new THREE.Vector4(1, 0, 0, 0)},
  uPuff: {value: 0},
  uSwell: {value: new THREE.Vector2(1, 0)},
  uSurge: {value: new THREE.Vector3()},
  /* the waves of the open sea (rolling.js) */
  uRoll: {value: rollValues},
  uRollW: {value: rollSpeeds},
  uRollS: {value: new THREE.Vector4(1, 0, 0, 0)},
  /* the light in a heavy sky over it, and the southern lights (stormlight.js) */
  uRent: {value: new THREE.Vector4(0, 1, 0, 1)},
  uRentC: {value: new THREE.Vector3()},
  uAurora: {value: new THREE.Vector3(0, 1, 0)},
  uSeen: {value: new THREE.Matrix4()}, /* from a place in the world to the picture */
  uShadow: {value: 0.7},
  /* the colour a cloud's shadow gives what lies in it, and how wide the shadows are (more: smaller) */
  uShade: {value: new THREE.Vector4(0.58, 0.64, 0.78, 1)},
  uPools: {value: new THREE.Vector2()},
  uBack: {value: 0},
  uMeadow: {value: 0} /* how much grass the land has, for the flat ground under the strokes (a stroke has its own) */,
  uRipple: {value: 0.8},
  uRelief: {value: 1.7},
  uRich: {value: 1}, /* how far a large mark shows its unmixed paint (BROKEN COLOUR in the shader) */
  uExpo: {value: 0.8},
  uGlow: {value: 0.6},
  uLod: {value: new THREE.Vector2(1e6, 1e6)},
  uStand: {value: new THREE.Vector2(1e6, 1e6)} /* from where to where the low growth thins out at the standard scale */,
  uLeaf: {value: new THREE.Vector4(5, 12, 0.045, 1.5)},
  /* the eleven colours of the sky, in the order skyBase and skyCol take them, the colour of the foam and what the sun
     does to warm accents */
  uSky: {value: new Float32Array(33)},
  uTint: {value: new THREE.Vector3(1, 1, 1)},
  uPale: {value: new THREE.Vector3(0.84, 0.6, 0.42)},
  /* a day that passes (DAY: only then are these asked for; paint.js sets them). uLit0: the light all that stands still
     was painted in, uLit1: the light there is now; each: which way it comes, its colour, the sky's, the ground's.
     tShade: where the sun or the moon comes past the hills: r in the light it was painted in, g and b at the two
     moments between which uShadeAt goes; tShade2 the same with the shadows of the plants. uCast: how long a shadow is,
     how far there are any. uDeep: under water, how high the surface lies and how fast the light goes out; and how fast
     in a sea round the land. uMoon: which way the moon stands. uStars: how far the stars show. uFar: the two colours of
     far land. uVeils: how much rain hangs under its bank */
  uLit0: {value: new Float32Array(12)},
  uLit1: {value: new Float32Array(12)},
  tShade: {value: null},
  tShade2: {value: null},
  uShadeAt: {value: 0},
  uCast: {value: new THREE.Vector2(3, 1)},
  uDeep: {value: new THREE.Vector3(0, 0, 0.05)},
  uMoon: {value: new THREE.Vector3(0, -1, 0)},
  uStars: {value: 0},
  uHeaven: {value: new THREE.Vector4(0, 1, 0, 0)},
  /* how far night has come (0 to 1) in a world that opened by day, and was painted then */
  uNight: {value: 0},
  uFar: {value: new Float32Array(6)},
  uVeils: {value: 0},
  /* a shower that crosses the land (rainfall.js has what they say, curtain.js sets them) */
  uShower: {value: new THREE.Vector4(0, 0, 1, 0)},
  uShowers: {value: new THREE.Vector4(240, 1000, 0, 0)},
  uFolds: {value: 0}
};

export const OUTPUT = 'layout(location=0) out highp vec4 oCol;';
/* THE GROUND one world goes back to before the next is painted, and on which the logo is painted meanwhile (wait.css):
   an even tone, on which wait.css lays six broad strokes.
   Here as glsl: up is how high on the screen, and it comes in the numbers of the picture before its last step to the
   screen (the colour to the power 2.2). uGround: its colour at the top, in the middle and at the foot, as the page has
   them (coming.js): those of the world to come. It was the brown of the bare canvas until 2026-12-23, then white */
const PLAIN = [0.89, 0.91, 0.922];
export const uGround = {value: [0, 1, 2].map(() => new THREE.Vector3(...PLAIN))};
export const GROUND = /* glsl */ `
uniform vec3 uGround[3];
vec3 bareGround(float up) {
  return pow(up > .5 ? mix(uGround[1], uGround[0], up * 2. - 1.) : mix(uGround[2], uGround[1], up * 2.), vec3(2.2));
}
`;
export const commonGLSL = (mapSize, gridSize) => /* glsl */ `
uniform float uIce, uSurf;
uniform vec3 uStill;
/* how much surf there is at a place */
float surfAt(vec2 place) { return uSurf * smoothstep(uStill.z, uStill.z * 1.2, distance(place, uStill.xy)); }
uniform vec3 uIceS, uIceB;
uniform float uTime, uT0, uMirror, uWash, uTone, uHaze, uSea, uCloud, uCloudS, uWind, uPuff, uShadow, uBack, uExpo;
uniform vec2 uRes, uSwell, uPools;
uniform vec3 uPiece;
uniform float uGrain;
uniform vec3 uSurge, uSun, uWaterC, uLit, uTint, uPale, uGlint, uFlake, uSky[11];
uniform float uBed, uUnder, uClear, uTop, uRed, uFlood;
uniform vec4 uShade;
uniform vec4 uBrine;
uniform vec4 uOut, uBank, uMist, uSnow, uGale;
#ifdef BEAM
/* the light that dances on the surface (beams.js): how high that lies, how broad its marks grow; and its colour */
uniform vec2 uBeam;
uniform vec3 uBeamC;
#endif
uniform sampler2D tNoise, tH, tRefl;
uniform float uMeadow;
float sq(float x) {
  return x * x;
}
#ifdef DAY
uniform vec3 uLit0[4], uLit1[4], uDeep, uMoon, uFar[2];
uniform sampler2D tShade, tShade2;
uniform float uShadeAt, uStars, uVeils;
uniform vec2 uCast;
uniform vec4 uHeaven;
uniform float uNight;
#endif
${showerGLSL}
/* a gust and a puff of the wind at a place on the map, 0 to 1: the same sums as gustAt and puffAt in wind.js, written
   from their numbers */
${gustGLSL}
/* how much a change of tone must be to be seen as much: the picture's curve (paint.js) flattens what is bright, so a
   wave on a field in full sun needs three times the change of one on dull ground */
#define GALEWT(c) clamp(.2+1.5*max(max((c).r,(c).g),(c).b)*uExpo,.45,2.)
/* the shade right behind a puff, on a field: where the sun burns it out a lighter tone is hardly another tone, so there
   the wave is made of its dark side, up to twice as deep (at two and a half a field near by went a dull brown). Not in
   crowns: those were too much for the owner before the field was enough */
#define LEEWT(c) (GALEWT(c)*(1.+.9*smoothstep(.3,.85,max(max((c).r,(c).g),(c).b)*uExpo)))
/* what a mark turns toward as a puff bends it: lighter, in its own colour, with a third of the way to its grey. All the
   way to grey, as it first was, a field of straw turned white (the owner, 2026-12-20) */
#define PALED(c) (mix((c), vec3(dot((c), vec3(.3, .5, .2))), .3) * 1.16)
const vec3 CANVAS = vec3(.21, .165, .115);
const float WS = ${mapSize.toFixed(1)},
  HN = ${gridSize.toFixed(1)};
/* the wash: thin umber at first, values only; it takes its colour as the strokes arrive */
vec3 wash(vec3 color, float amount) {
  float luma = dot(color, vec3(.3, .5, .2));
  return mix(CANVAS, mix(vec3(1.5, 1.08, .72) * luma, color, uTone), amount);
}
#ifdef DAY
/* THE LAND IN A LIGHT THAT GOES ON. What stands still is painted once, in the light its world opens with; here its
   paint is given the light there is now. lightOf: what reaches a surface that faces n, with so much of the sun on it
   (vis), at height y: the same sums as lightOn in paint.js; change one and the other must follow */
vec3 lightOf(vec3 light[4], vec3 n, float vis, float y) {
  float direct = max((dot(n, light[0]) + .38) / 1.38, 0.),
    up = .5 + .5 * n.y;
  if (uUnder > .5 && uTop > 1e8) {
    float fade = exp(-max(uDeep.x - y, 0.) * uDeep.y),
      root = sqrt(fade);
    return light[1] * (direct * (.4 + .6 * vis)) * vec3(fade * root, fade, root) + light[2] * up * vec3(fade, root, root)
        + light[3] * vec3(fade, root, root);
  }
  if (y < uSea) {
#ifdef SUNK
    return (light[1] * (direct * (.5 + .5 * vis)) * vec3(.94, 1., 1.04) + light[2] * up * .9 + light[3])
        * exp(-(uSea - y) * .02);
#else
    float fall = exp(-(uSea - y) * uDeep.z),
      soft = .45 + .55 * fall;
    direct = (direct * (.6 + .4 * vis) * .4 + .3) * fall;
    return light[1] * direct * vec3(.55, 1.05, 1.5) + light[2] * vec3(.5, 1., .95) * soft;
#endif
  }
  return light[1] * (direct * vis) + light[2] * up + light[3];
}
/* how much of the light comes to a place past the hills: as it was painted, and now. Past the map nothing changes */
vec2 shadeOf(sampler2D shades, vec2 p) {
  vec2 edge = clamp(p, -WS * .5, WS * .5);
  vec4 s = textureLod(shades, ((edge / WS + .5) * (HN - 1.) + .5) / HN, 0.);
  return mix(vec2(s.r, mix(s.g, s.b, uShadeAt)), vec2(1.), smoothstep(0., 60., distance(p, edge)));
}
/* what the paint is to be multiplied by. vis: how much of the sun it was painted with. Of that some was its own (it
   stood in the shade of its own crown), which stays; what the hills took changes */
vec3 relit(vec3 n, float vis, float y, vec2 shade) {
  float own = clamp((vis + .04) / (shade.x + .05), 0., 1.),
    now = clamp(vis + own * (shade.y - shade.x), 0., 1.);
  return lightOf(uLit1, n, now, y) / max(lightOf(uLit0, n, vis, y), vec3(1e-4));
}
#endif
/* THE GROUND TOWARD A LOW SUN (uBack). What stands on it turns its shaded side to the eye there and has the light coming
   through it (thru, below); the ground under it does as much: grass (grassy: how much of it stands here) goes darker and
   warmer toward the sun and a little lighter away from it, bare ground, whose grain shades itself, a little of the same.
   So far off, where the tufts thin out, a meadow is not alike from both sides. way: from the eye to the place */
vec3 groundBack(vec2 way, float grassy) {
  float align = dot(normalize(way + vec2(1e-5)), normalize(uSun.xz + vec2(1e-5))),
    back = uBack * smoothstep(-.25, .9, align);
  return vec3(1. - mix(.18, .54, grassy) * back + mix(.04, .1, grassy) * uBack * (1. - smoothstep(-.9, .1, align)))
      + vec3(1.5, 1.2, .4) * uTint * (.16 * grassy * back * smoothstep(.15, 1., align));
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
  return mix(color, uSky[3], smoothstep(.02, .5, d.y));
}
/* the colour of mist seen the way v: the low air with the pale of a cloud in it, lighter toward the sun */
vec3 mistCol(vec3 v) {
  vec3 d = normalize(vec3(v.x, .035, v.z));
  float side = clamp(.5 + .5 * dot(normalize(d.xz + vec2(1e-4)), normalize(uSun.xz + vec2(1e-5))), 0., 1.);
#ifdef BANKED
  /* among trees at dawn it is white, a little blue: it has more of the cloud in it than of the low sun */
  return mix(mix(uSky[0], uSky[1], pow(side, 2.4) * .7), uSky[6], .6) * vec3(.95, 1.01, 1.07)
      + uSky[7] * pow(max(dot(d, uSun), 0.), 6.) * .14;
#endif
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
     the water; below zero it is a low sun's, which is wider: no brighter than the core, only more of it */
  float path = uMirror < 0. ? abs(uMist.w) : 0.;
  return uUnder > .5 ? mix(seaCol(d, side), uSky[4], smoothstep(.56, .84, d.y)) + uSky[7] * pow(sunCos, 6.) * .5
      + uSky[8] * pow(sunCos, 40.) : color + uSky[7] * pow(sunCos, 10.) * .55
      + uSky[8] * pow(path > 0. ? max(dot(normalize(vec3(d.x, mix(d.y, uSun.y, path), d.z)), uSun), 0.) : sunCos,
#ifdef DAY
      /* the sun's path and the moon's are one while neither is there */
      uMist.w < 0. ? mix(90., 26., smoothstep(0., .3, path)) : 90.);
#else
      path > 0. && uMist.w < 0. ? 26. : 90.);
#endif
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
${rainGLSL}
/* the shadows of clouds: wide soft patches that drift over the land with the wind, the faster the harder it blows; the
   finer ones a little slower, so that a shadow changes its shape as it goes */
float cloudSh(vec2 p) {
  float n = textureLod(tNoise, (p - uGale.xy * (uTime * (1. + 2.2 * uWind))) * (.0031 * uShade.w), 0.).r * .66
      + textureLod(tNoise, (p - uGale.xy * (uTime * (.6 + 1.4 * uWind))) * (.0083 * uShade.w) + .3, 0.).g * .34;
  return smoothstep(.5 + uCloudS, .7 + uCloudS, n) * uShadow;
}
/* under water the light that the waves bundle: a slow net of brighter lines over everything that is lit from above */
float caust(vec2 p) {
  float first = textureLod(tNoise, p * .019 + vec2(uTime * .006, uTime * .0035), 0.).r,
    second = textureLod(tNoise, p * .023 + vec2(.4 - uTime * .0045, .7 + uTime * .005), 0.).g,
    band = 1. - smoothstep(0., .13, abs(first - second));
  return band * band;
}
/* under a canopy of kelp (uPools: how much of the sun it keeps, 0 in a world without one, and how high the surface lies)
   the sun comes down through its gaps: what stands in it is bright and warm, what stands beside it lies in the cool
   shade. A place has the light of where the sun's way to it comes through the surface, so a gap lights a slanting row of
   leaves, the fish that swims through it and a pool on the floor. The canopy hardly stirs: a pool goes a hand's breadth
   in a second */
vec3 pools(vec3 p) {
  if (uPools.x <= 0.) return vec3(1.);
  vec2 through = p.xz + uSun.xz / max(uSun.y, .3) * max(uPools.y - p.y, 0.);
  float gap = textureLod(tNoise, through * .0085 + uTime * vec2(.0005, -.0003), 0.).r * .7
      + textureLod(tNoise, through * .024 + vec2(.4, .1) - uTime * vec2(.0007, .0004), 0.).g * .3;
  return mix(vec3(1.), mix(vec3(.42, .56, .66), vec3(1.75, 1.6, 1.25), smoothstep(.4, .63, gap)), uPools.x);
}
/* under a bank of heavy cloud the land lies in its shade: far off on the bank's side of the eye, as the wall of a storm
   or the cloud that rains stands over the far land and not over the near (uBank; a snow sky is a bank all round, and
   its light is the cloud's already) */
float bankSh(vec2 p) {
  vec2 way = p - cameraPosition.xz;
  float dist = length(way);
  return uBank.w < -1.5 ? 0. : uBank.z * .62 * smoothstep(110., 420., dist)
      * smoothstep(uBank.w - .3, uBank.w + .3, dot(way / max(dist, 1e-3), uBank.xy));
}
vec3 dapple(vec2 p) {
#ifdef SHOWER
#define UNDERCLOUD * showered(p)
#else
#define UNDERCLOUD
#endif
  /* THROUGH: ice that the light comes through (bergs.js). The net falls on what lies below, not on the underside of a
     floe, and strokes as wide as those, each lit as its middle is, would flash as it goes over them */
#ifdef THROUGH
#define NET vec3(1. - .15 * uShadow)
#else
#define NET vec3(1. + (caust(p) - .3) * uShadow)
#endif
  return uUnder > .5 ? NET
      : mix(vec3(1.), uShade.rgb, 1. - (1. - cloudSh(p)) * (1. - bankSh(p))) UNDERCLOUD;
}
/* the bed of a reef's sea is painted once, in the light it has from the air: without its red and too blue (lightOn in
   paint.js). To an eye that is under with it (uTop: only there) it gets its own colour back: pale sand, brown rock */
vec3 bedCol(vec3 color) {
  return uUnder > .5 && uTop < 1e8 ? color * vec3(1.5, 1., .84) : color;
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
${stormlightGLSL}
/* the sky with its clouds, lit from the side by a low sun */
vec3 skyCol(vec3 d, float t) {
  vec3 color = skyBase(d);
#ifdef ROLL
  if (uUnder < .5) color += auroraAt(d);
#endif
  /* from below, the surface: slow bands of light and dark in the window */
  vec2 uv = d.xz / (max(d.y, 0.) + .25) * .2 + vec2(t * .004, t * .0025);
  vec3 below = color * (1. + (textureLod(tNoise, uv, 0.).r * .6 + textureLod(tNoise, uv * 2.3 + .4, 0.).g * .4 - .5)
      * 1.1 * smoothstep(.15, .7, d.y));
  float density = cloudDen(d, t),
    sunCos = max(dot(d, uSun), 0.),
    bank = bankAt(d);
  float cover = cloudCov(d, density, sunCos, bank);
  float densityNear = cloudDen(normalize(d + uSun * .07 - vec3(0., .03, 0.)), t);
  /* a bank is darker than the clouds of a fair day, and its light side is low: the sun does not reach into it. A snow
     sky (a bank all round: uBank.w under -1) is one even grey: its cloud has hardly a light and a dark side, and no
     warmth where the sun stands behind it */
#ifdef DAY
  float even = uBank.w < -1.5 ? .95 * min(uBank.z / .7, 1.) : 0.;
#else
  float even = uBank.w < -1.5 ? .95 : 0.;
#endif
  float lift = clamp((density - densityNear) * 7. * (1. - even) + .42, 0., 1.) * (1. - .55 * bank);
  vec3 dark = mix(uSky[5], uSky[9], pow(sunCos, 2.5) * (1. - even)) * (1. - .3 * bank);
  vec3 bright = mix(uSky[6], uSky[10], pow(sunCos, 2.5) * (1. - even));
  vec3 closed = mix(color, mix(dark, bright, lift * lift), cover * .94);
#ifdef ROLL
  closed = mix(closed, rentCol(d), rentAt(d, 0.));
#endif
  return uUnder > .5 ? below : closed;
}
${rollGLSL}
/* uClear: how fast the water hides what is under it, against the water of most worlds (1): the lagoon of a reef is
   clear, and the eye sees its bed twice as deep (paint.js sets it) */
/* the water's own colour seen from above: over the shallows the light that comes up again from the sand, over the deep
   the dark of it. shoal: 1 at the shore, 0 over the deep */
float shoal(float depth) {
  return exp(-sq(max(depth, 0.) * uClear / 6.5));
}
/* ICE on the lakes in a hard winter (uIce: out to where the water is that deep; 0: none): snow lying on it in drifts
   that the wind has drawn out along its way, swept grey-blue ice between, under the light of the world (uIceS, uIceB)
   and the shadows of the clouds. Its cracks are strokes (paintCracks in paint.js) */
float iceAt(vec2 p, float depth) {
  if (uIce <= 0.) return 0.;
  float n = textureLod(tNoise, p * .021, 0.).r;
  return smoothstep(uIce + .3, uIce - .3, depth + (n - .5) * .9);
}
vec3 iceCol(vec2 p) {
  vec2 q = vec2(dot(p, uGale.xy) * .013, dot(p, vec2(-uGale.y, uGale.x)) * .047);
  vec4 n = textureLod(tNoise, q + vec2(.31, .17), 0.);
  return mix(uIceB, uIceS, .12 + .88 * smoothstep(.28, .6, n.r * .65 + n.g * .35)) * dapple(p);
}
/* where the ice ends in open water. x: how thin it is, toward its edge: no snow stays on it there, it is dark and wet;
   y: the water before it, which is the darkest of the lake: between white and white the eye sees down into it */
vec2 iceEdge(vec2 p, float depth) {
  if (uIce <= 0. || uIce > 50.) return vec2(0.);
  float past = depth + (textureLod(tNoise, p * .021, 0.).r - .5) * .9 - uIce;
  return vec2(smoothstep(-.75, -.1, past), smoothstep(-.3, .1, past) * smoothstep(2.6, .3, past));
}
vec3 waterBody(float depth) {
  return mix(mix(uWaterC, uLit * .55, .8 * shoal(depth)), uBrine.rgb, max(uBrine.a, 0.));
}
/* how much of the sky lies in the water (F: by how steeply the eye looks down on it): less over the shallows, less in
   water that has a colour of its own, more on a sheet that is all mirror */
float mirrorShare(float F, float depth) {
  return mix(F * (1. - .45 * shoal(depth)) * (1. - .62 * max(uBrine.a, 0.)), .3 + .7 * sqrt(F), max(-uBrine.a, 0.));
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
    /* over a reef round the land (uTop: only there) the way through the water takes the colour itself, the red first:
       a coral at arm's length is warm, and one thirty metres off is a shape in blue. Before, near and far were as
       bright as each other (the owner, 2026-12-21: "a bit too crisp for an underwater look") */
    if (uTop < 1e8) keep *= exp(-vec3(.032, .012, .004) * dist - vec3(1., .2, .04) * uRed * clamp(uSea - p.y, 0., 30.));
    added = air * underFog;
    return;
  }
  float depth = max(uSea - p.y, 0.),
    waterFog = 1. - exp(-depth * .12 * uClear),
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
    float drift = textureLod(tNoise, (p.xz - uGale.xy * (uTime * (.15 + .5 * uWind))) * .0021, 0.).r;
#ifdef BANKED
    drift = .02 + 2.2 * smoothstep(.4, .7, drift);
#endif
    float through = dist;
#ifdef BANKED
    /* the bank one stands in is never as thick as those one looks at: what is near by keeps its colour */
    through = max(dist - 14., 0.) * smoothstep(10., 110., dist);
#endif
    float mistFog = 1. - exp(-through * uMist.x * mistWay * (.3 + 1.4 * drift));
    keepAir *= 1. - mistFog;
    addAir = addAir * (1. - mistFog) + mistCol(ray) * mistFog;
  }
#endif
  keep = vec3(keepAir);
  added = addAir;
${throughRain}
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
uniform float uRipple;
uniform vec2 uLod, uStand;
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
#ifdef BAND
/* A BAND OF FLAMINGOS (flamingos.js, bands.js): no bird is moved by the page, each is put here where it is by now. The
   band has a line along the shore (uBnW: a point every uBnA.w metres: x, z, how far the band reaches to the left and
   to the right of it); a bird has a place along that line and across it. It wades along it, slowly to and fro (uBnA:
   how far, how fast the round goes, where in it the world opened), and stands on the ground there (groundH), or floats
   where that is too deep. uBnT: the time since the world opened, how far the animals have come onto the picture, how
   long ago the sheet was last alarmed, which of its ways it goes; uBnF: those ways, two rows each: where the flock is
   from its place (x, z), which way it heads, how it banks; how fast it flies; uBnS: how long that way takes, how high
   it goes, the ground's height, where the lean of the sheet stands; uBnC: the middle of the sheet as it lies now (x,
   z), the wingbeats a second and how far they go; uBnK: the size of the kind, the height of its hip, how deep it
   floats, how the sheet's wings hang. bandAt in flamingos.js is the same sum */
uniform sampler2D uBnW, uBnF;
uniform vec4 uBnA, uBnT, uBnS, uBnC, uBnK;
uniform vec3 uBnUp, uBnLow, uBnTip;
uniform float uBnW2, uBnLean;
#ifdef DAY
uniform vec3 uBnLit;   /* the light there is over the light its strokes were laid in */
#endif
vec4 bnLine(float along) {
  float pos = max(along / uBnA.w, 0.),
    cell = min(floor(pos), float(textureSize(uBnW, 0).x) - 2.);
  return mix(texelFetch(uBnW, ivec2(int(cell), 0), 0), texelFetch(uBnW, ivec2(int(cell) + 1, 0), 0),
      min(pos - cell, 1.));
}
vec4 bnWay(float t, int row) {
  float pos = max(t * 10., 0.),
    cell = min(floor(pos), float(textureSize(uBnF, 0).x) - 3.),
    f = min(pos - cell, 1.);
  int i = int(cell);
  /* on a curve through the ticks, that keeps the speed at each: straight from one to the next, a bird jerks ten times a
     second */
  vec4 a = texelFetch(uBnF, ivec2(max(i - 1, 0), row), 0),
    b = texelFetch(uBnF, ivec2(i, row), 0),
    c = texelFetch(uBnF, ivec2(i + 1, row), 0),
    d = texelFetch(uBnF, ivec2(i + 2, row), 0);
  return b + .5 * f * (c - a + f * (2. * a - 5. * b + 4. * c - d + f * (3. * (b - c) + d - a)));
}
/* how far aside of its own line a bird has strayed by now, and how fast it does (rate): slowly in and out, all of one
   stretch of the band together, so that each stretch has a way of its own and no neighbours come nearer */
float bnStray(float t, vec2 place, out float rate) {
  float a = place.x * .23 + place.y * 1.3 + 2. * sin(place.x * .071) + t * .083,
    b = place.x * .11 - place.y * 1.1 + 4. - t * .13,
    most = 1. - .5 * abs(place.y);
  rate = most * (1.1 * .083 * cos(a) - .7 * .13 * cos(b));
  return most * (1.1 * sin(a) + .7 * sin(b));
}
/* where a bird stands at a time: feet x, z, how far it has waded (for its steps), and which way: 1 on, -1 back */
vec4 bnAt(float t, vec2 place, vec4 own, out vec2 tangent) {
  float u = uBnA.y * (t - place.x * BNWAVE - own.x * 7.) + uBnA.z,
    s = sin(u),
    far = uBnA.x * asin(BNSHARP * s) / asin(BNSHARP),
    goes = cos(u) / sqrt(1. - BNSHARP * BNSHARP * s * s),
    along = place.x + far + .35 * sin(t * (.12 + .1 * own.y) + own.w);
  vec4 here = bnLine(along);
  vec2 ahead = bnLine(along + 3.).xy - bnLine(along - 3.).xy;
  tangent = normalize(ahead + vec2(1e-5, 0.));
  float rate,
    across = place.y * (place.y > 0. ? here.z : here.w) + .25 * sin(t * (.1 + .08 * own.z) + own.x * 6.2832)
      + bnStray(t, place, rate);
  return vec4(here.xy + vec2(-tangent.y, tangent.x) * across, far, goes);
}
/* and which way it heads: along the shore and aside, as it goes, and round by its own side as the band turns back; most
   nearly as their neighbours do, some well off it */
float bnHead(float t, vec4 stand, vec2 tangent, vec2 place, vec4 own) {
  float goes = clamp(stand.w, -1., 1.),
    loose = own.z * 2. - 1.,
    rate;
  bnStray(t, place, rate);
  return atan(tangent.y, tangent.x) + (1. - goes) * 1.5708 * (own.y < .5 ? 1. : -1.)
      + goes * atan(rate, uBnA.x * uBnA.y / asin(BNSHARP)) + .4 * loose + .9 * loose * loose * loose
      + .12 * sin(t * .19 + own.w);
}
float bnTurn(float angle) {
  return angle - 6.2832 * floor(angle / 6.2832 + .5);
}
#endif
#ifdef SHOAL
/* A SCHOOL THAT TURNS AS ONE (shoal.js: the sardines of a kelp forest): as in a murmuration (SWARM, above) no fish is
   moved by the page, each is put here where it is by now. The school swims its course at an even pace (uShW: where its
   middle goes, a row at even steps of the way, round and round; and how sharply it turns there). Every fish swims a
   copy of that course beside the others', so all turn on the same radius and none swims faster than another; and those
   at the tail come a little later than those at the head (SHLAG: that share of the way between them), so a turn runs
   through the school in some seconds. uShA: where on the course the middle is now (places), how many places a second,
   the time, what the slow swells begin with; uShE: which way the school lies, now and a fifth of a second on; uShS: half
   how long, wide and high it is, how far the animals have come onto the picture; uShH, uShG: the sea lion that goes
   through it, how far round it the school opens, and which way it swims; uShT, uShB, uShW2, uShD: a fish in this light,
   its side, its back, its belly and its dark spots. fishAt() in shoal.js is the same sum */
uniform sampler2D uShW;
uniform vec4 uShA, uShE, uShS, uShH;
uniform vec3 uShG, uShT, uShB, uShW2, uShD;
/* where a fish is, on seconds from now, and how it rolls. pl: its place in the school, along, aside and up, each -1 to
   1; own: three numbers of its own. The school swells and thins in lobes that go slowly along it. It opens round the
   sea lion: before it and beside it, and closes some way behind it; what stood in the way stands round the hole, as
   close together as it was. Round the eye it opens too, a little */
vec3 shAt(vec3 pl, vec3 own, float on, out float roll) {
  float t = uShA.z + on,
    far = uShA.w,
    pos = uShA.x + uShA.y * (on + pl.x * uShS.x * SHLAG / SHPACE),
    cell = floor(pos);
  int at = int(mod(cell, SHNT));
  vec4 tr = mix(texelFetch(uShW, ivec2(at, 0), 0), texelFetch(uShW, ivec2((at + 1) % int(SHNT), 0), 0), pos - cell);
  vec2 lie = on > 0. ? uShE.zw : uShE.xy;
  float wide = 1. + .22 * sin(2.6 * pl.x + .05 * t + far) + .12 * sin(5.3 * pl.x - .07 * t),
    high = 1. + .24 * sin(2.1 * pl.x - .045 * t + 2. * far) + .1 * sin(6.1 * pl.x + .08 * t),
    along = pl.x * uShS.x * (1. - SHLAG) + .18 * sin(.5 * t + own.x * 40.),
    aside = pl.y * uShS.y * wide + 1.6 * sin(2.4 * pl.x + .05 * t + far) + .15 * sin(.43 * t + own.x * 23.),
    up = pl.z * uShS.z * high + 1.2 * sin(2.9 * pl.x - .06 * t + 1.7 * far) + .12 * sin(.57 * t + own.x * 31.);
  vec3 p = tr.xyz + vec3(lie.x * along - lie.y * aside, up, lie.y * along + lie.x * aside);
  /* it leans into a turn; and now and then a wave of leaning runs through the school, which is what flashes */
  roll = clamp(tr.w * 7., -.5, .5)
      + (.34 + .16 * sin(.09 * t + far)) * sin(5. * pl.x - 1.1 * t + 1.3 * pl.y + .8 * pl.z)
      + .08 * sin(.7 * t + own.y * 50.);
  vec3 lion = uShH.xyz + uShG * (on * SHLION),
    d = p - lion;
  float ahead = dot(d, uShG),
    open = uShH.w * smoothstep(-10., -2., ahead) * (1. - smoothstep(1., 7., ahead));
  vec3 out3 = d - uShG * ahead + (own - .5) * .5;
  /* one that hangs right in its way goes less far, or it would not know to which side */
  float r = sqrt(dot(out3, out3) + .7);
  p += out3 / r * (pow(r * r * r + open * open * open, 1. / 3.) - r);
  roll += .7 * open / max(uShH.w, .01) * exp(-r * .3) * sin(ahead * .5 + own.z);
  /* close before the sea lion and behind it they also part for the eye that looks at it, or they hide the hole */
  vec3 sight = lion - cameraPosition;
  float lionFar = max(length(sight), .1);
  sight /= lionFar;
  d = p - cameraPosition;
  float before = dot(d, sight);
  open = SHSIDE * smoothstep(6., 12., lionFar) * smoothstep(lionFar - 10., lionFar - 2., before)
      * (1. - smoothstep(lionFar + 1., lionFar + 8., before));
  out3 = d - sight * before + (own - .5) * .5;
  r = sqrt(dot(out3, out3) + 1.);
  p += out3 / r * (pow(r * r * r + open * open * open, 1. / 3.) - r);
  d = p - cameraPosition;
  r = max(length(d), .05);
  p += d / r * (pow(r * r * r + SHEYE, 1. / 3.) - r);
  return p;
}
#endif
#ifdef WATER
/* a fleck of water takes its colour from the mirror image, a little above or below where it lies: that is what ripples
   do. Where the wind ruffles the water (ruf, 0 to 1: a cat's paw) it mirrors less and shows more of its own colour:
   darker than the sky that lay in it */
vec3 waterCol(vec3 M, float k, float depth, float ruf, float wide) {
  vec4 cp = projectionMatrix * viewMatrix * vec4(M, 1.);
  vec2 s = cp.xy / max(cp.w, .01) * .5 + .5;
  vec3 vd = normalize(M - cameraPosition);
  float F = mix(.34, 1., pow(1. - clamp(-vd.y, 0., 1.), 4.));
  float r1 = h11(k * 5.3),
    r2 = h11(k * 8.9 + .3) - .5;
  vec2 off = vec2((r1 - .5) * .035, r2 > 0. ? r2 * r2 * 4. * uRipple : -r2 * r2 * .5);
  /* a still sheet has hardly a ripple */
  float still = max(-uBrine.a, 0.);
  off *= 1. - .85 * still;
  ruf *= 1. - .7 * still;
  vec3 refl = textureLod(tRefl, clamp(s + off, .003, .997), max(1.5 * (1. - still), wide)).rgb;
  /* the water's own colour is not one blue either: each fleck has a tone of it, deeper or with more of the sky in it. In a lake that has
     much colour of its own (uBrine) they were all alike, and it was a smooth wash (the owner, 2026-12-24, of a glacier lake) */
  float tone = h11(k * 3.1 + .7),
    painted = (.45 + .55 * max(uBrine.a, 0.)) * (1. - still);
  vec3 body = waterBody(depth) * (.7 + .3 * max(uBrine.a, 0.));
  body = mix(body, tone < .5 ? body * (.5 + .8 * tone) : mix(body, refl, .8 * tone - .4) * (.8 + .5 * tone), painted);
  return mix(body, refl, mirrorShare(F, depth) * (1. - .6 * ruf)) * mix(.86 + .28 * r1, .96 + .06 * r1, still);
}
#endif
void main() {
#ifdef ROLL
  vec3 wave = vec3(0.),
    rollKeep,
    rollAdd;
  float foam = 0.;
#endif
  float rolled = 0.;   /* how far the waves of the open sea lift this mark (ROLL) */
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
  float dur = .45 + .8 * h11(seed * 3.7),
    glowing = a6.w;
#ifdef SKY
  birth += uT0;
  /* the sky is never finished: each of its strokes is painted again, in the colour the sky has there by then, every two
     minutes or so */
  /* how far one stroke of the sky is lighter or darker than the next: hardly where snow falls out of it */
  float unlike = uBank.w < -1.5 ? .16 - .1 * min(uBank.z / .7, 1.) : .16;
  /* a6.w: a mark of the sky that keeps its own colour: the moon; a star (a soft round light) and the breath of light
     under the stars, which are hidden where a cloud stands before them. A star comes on slowly */
  if (shape > 3.5 && a6.w > .5) {
#ifdef DAY
    /* the stars go round as the sun and the moon do, about the pole of this sky (uHeaven: where it stands, and how far
       they have gone since the world opened); some set and others come up */
    float turnSin = sin(uHeaven.w),
      turnCos = cos(uHeaven.w);
#define HEAVEN(v) (v * turnCos + cross(uHeaven.xyz, v) * turnSin + uHeaven.xyz * (dot(uHeaven.xyz, v) * (1. - turnCos)))
    start = HEAVEN(start);
    middle = HEAVEN(middle);
    end = HEAVEN(end);
#endif
    vec3 skyDir = normalize(start + end);
    /* the clouds one sees are strokes, laid up to two minutes ago, and each stands for all it covers: a star goes well
       before the middle of a cloud comes to it, and stays away until the paint of one that has gone by is renewed */
    float sunward = max(dot(skyDir, uSun), 0.),
      bank = bankAt(skyDir),
      veiled = max(cloudCov(skyDir, cloudDen(skyDir, uTime), sunward, bank),
          cloudCov(skyDir, cloudDen(skyDir, uTime - 60.), sunward, bank));
    op *= 1. - smoothstep(.04, .42, veiled);
    if (shape > 4.5) dur *= 7.;
#ifdef DAY
    /* they come out as the sky goes dark, and pale round the moon, wherever it stands. The light under them is given
       without the sky it lies on */
    op *= uStars * (1. - .92 * pow(max(dot(skyDir, uMoon), 0.), 9.)) * smoothstep(.012, .2, skyDir.y);
    if (op <= .002) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    if (shape < 4.5) c1 = c2 = c1 + mix(uSky[2], uSky[4], smoothstep(.05, .5, skyDir.y));
#endif
  }
#ifdef DAY
  /* the rain that hangs under its bank has the colours of the sky it hangs in (a3: how light, how much of the low
     sky's) */
  if (a7.z > .5 && a7.z < 1.5) {
    vec3 skyDir = normalize(start + 2. * middle + end);
    float side = pow(clamp(.5 + .5 * dot(normalize(skyDir.xz), normalize(uSun.xz + vec2(1e-5))), 0., 1.), 1.6);
    c1 = mix(uSky[5] * .7, mix(uSky[0], uSky[1], side), a3.y) * a3.x;
    c2 = c1 * 1.08;
    op *= uVeils;
  }
  /* a stroke of the sky lies round the sun, and the sun goes on: each is taken off and laid anew, the way it lies by
     then, every two minutes or so (a7: how long it stays, its tone this time; paint.js lays it). It dries away before,
     and is drawn on again over what the others and the dome have there, which is the same sky. a7.z 2: the dark rim of
     the moon, which goes with the moon and stays */
  if (shape < 2.5 && a6.w < .5) {
    vec3 skyDir = normalize(start + 2. * middle + end);
    bool stays = a7.z > 1.5;
    float elapsed = uTime - birth;
    if (elapsed < 0.) op = 0.;
    if (!stays) op *= 1. - smoothstep(a7.x - 7., a7.x - 1.5, elapsed);
    c1 = skyCol(skyDir, stays ? uTime : birth) * (1. + (h11(seed * 2.3 + a7.y) - .5) * unlike);
    c2 = c1 * vec3(1.09, 1.05, 1.);
    dur *= 2.2;
  }
#else
  if (shape < 2.5 && a6.w < .5) {
    vec3 skyDir = normalize(start + 2. * middle + end);
    float period = 85. + 80. * h11(seed * 9.1),
      elapsed = uTime - birth,
      cycles = floor(elapsed / period);
    if (elapsed < 0.) op = 0.;
    birth += cycles * period;
    hasOld = cycles > .5 ? 1. : 0.;
    c1 = skyCol(skyDir, birth) * (1. + (h11(seed * 2.3 + cycles * .37) - .5) * unlike);
    old = skyCol(skyDir, birth - period) * (1. + (h11(seed * 2.3 + (cycles - 1.) * .37) - .5) * unlike);
    c2 = c1 * vec3(1.09, 1.05, 1.);
    dur *= 2.2;
  }
#endif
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
#ifdef CAPS
    /* a touch of a whitecap: its place along the crest and down the wind from the middle of it */
    vec2 site = place;
    place += vec2(-uSwell.y, uSwell.x) * a5.x + uSwell * a5.y;
#endif
    vec3 waterPoint = vec3(place.x, uSea + .04, place.y);
    float eyeDist = distance(waterPoint, cameraPosition),
      markLength = a0.z * clamp(eyeDist / (a2.z * .45), .45, 1.6);
    width *= clamp(eyeDist / (a2.z * .45), .45, 1.6);
    op *= smoothstep(a2.y * .72, a2.y, eyeDist) * (1. - smoothstep(a2.z * .8, a2.z, eyeDist));
    float depth = uSea - groundH(place);
    deep = depth;
    icy = iceAt(place, depth);
    /* over the shallows the flecks give way to the bed that shows through. Water that hides its bed at once (uClear) keeps them: a
       swamp is a hand deep all over, and was a bare mirror without a stroke on it (the owner, 2026-12-24) */
    float k = 1. - smoothstep(.15, 2.4, depth * (max(uClear, 1.) + 12. * max(uBrine.a, 0.)));
    if (depth < .06) op = 0.;
    /* a cat's paw: under a gust or a puff the water is ruffled, its flecks shorter and darker, and less of the mirror
       in them (not on ice) */
    gust = gustAt(place);
    gust = clamp(gust + puffAt(place, .8) * (.65 + .35 * gust), 0., 1.) * (1. - icy);
#ifdef SHOWER
    gust = max(gust, .9 * rainAt(place));   /* rain ruffles it as a gust does */
#endif
    markLength *= 1. - .4 * gust;
    /* water with a colour of its own mirrors little: there the strokes themselves are what one sees, as broad and firm as those of the sky */
    float own = clamp(uBrine.a, 0., 1.) * (1. - icy);
    width *= 1. + 1.3 * own;
    markLength *= 1. + .25 * own;
    op = min(op * (1. + .8 * own), .92);
#ifdef ROLL
    /* on the open sea a fleck lies on its wave; where a crest breaks some of them turn white, and lie along the crest */
    wave = rollAt(place, 0., markLength * .6);
    waterPoint.y += wave.x * smoothstep(520., 330., eyeDist);
#endif
    /* surf: where the water runs out, some of the flecks turn into pale touches laid along the shore */
    surf = (1. - smoothstep(.12, .9, depth)) * step(1. - .8 * surfAt(place), fract(seed * 7.13)) * (1. - icy);
    vec2 groundSlope = vec2(0.);
    if (surf > 0.) {
      groundSlope = vec2(groundH(place + vec2(1.2, 0.)) - groundH(place - vec2(1.2, 0.)),
          groundH(place + vec2(0., 1.2)) - groundH(place - vec2(0., 1.2)));
      surf *= smoothstep(.05, .22, length(groundSlope));
    }   /* only where the ground slopes: not all over a flat sandbank */
    markLength *= mix(mix(1., .4, k), 1.05, surf);
    width *= mix(1., .6, surf);
    if (surf > 0.) markLength = mix(markLength, min(markLength, 7.), surf);
    op *= mix(mix((1. - .7 * k) * (1. - .55 * shoal(depth) * (1. - own)), .72, surf), .8, icy);
    if (k > 0.) shape = surf > .4 ? 0. : 2.;
    /* a fleck lies level on the picture, along the eye's own left and right, and a little askew: more so where it is
       looked down on. It lay across the line from the eye to its place, and seen from above a field of them drew rings
       round the point under the eye (the owner, 2026-12-21). Laid across the wind, as the waves are, they were twigs
       strewn on the water wherever the wind came toward the eye */
    float steep = max(cameraPosition.y - uSea, 0.) / max(eyeDist, .1),
      askew = a1.y * (1. + 2. * smoothstep(.1, .6, steep));
    vec2 along = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0]) + vec2(1e-5, 0.));
#ifdef ROLL
#ifdef CAPS
    /* it comes and goes by its width, and never fades */
    foam = capAt(place, site);
    markLength = a0.z * (.6 + .4 * foam);
    width = a0.w * foam;
    op = smoothstep(.02, .16, foam) * smoothstep(a2.y * .72, a2.y, eyeDist) * (1. - smoothstep(a2.z * .8, a2.z, eyeDist));
    along = vec2(-uSwell.y, uSwell.x);
#ifdef BLOWN
    if (a5.z < 1.5) {
      /* FOAM STREAKS: what the crests left, drawn out by the wind into long pale lines that lie down the wind, side by side,
         and ride up and down on the waves. Where there are some (bands along the wind) goes over slowly into elsewhere */
      vec2 down = uGale.xy,
        lying = vec2(dot(place, down), dot(place, vec2(-down.y, down.x)));
      float some = textureLod(tNoise, lying * vec2(.0017, .013) + uTime * .0006, 0.).r;
      some = .55 * some + .45 * textureLod(tNoise, lying * vec2(.011, .05) + .37 - uTime * .0009, 0.).g;
      foam = uRollS.z * smoothstep(.46, .62, some);
      width = a0.w * foam;
      along = down;
      markLength = a0.z;
    } else {
      /* SPINDRIFT: the wind takes the top off a breaking crest and carries it on, up a little and down again */
      float age = fract(uTime / a0.z + seed),
        torn = capAt(site + uSwell * .6, site);
      foam = torn * uRollS.z;
      width = a0.w * foam * smoothstep(0., .2, age) * smoothstep(1., .45, age);
      place = site + vec2(-uSwell.y, uSwell.x) * a5.x + uSwell * (a5.y + 9. * age);
      wave = rollAt(place, 0., 0.);
      waterPoint = vec3(place.x, uSea + wave.x + .15 + 2.6 * age * (1. - .8 * age), place.y);
      markLength = .5 + 1.3 * age;
      along = uSwell;
    }
    op = smoothstep(.02, .16, foam) * smoothstep(a2.y * .72, a2.y, eyeDist) * (1. - smoothstep(a2.z * .8, a2.z, eyeDist));
#endif
#else
    width *= 1.35;
    op = min(op * 1.75, .95);
    if (fract(seed * 5.77) < .6) shape = 0.;
#endif
#endif
    along = along * cos(askew) + vec2(-along.y, along.x) * sin(askew);
    /* the surf lies along the shore, wherever the eye is */
    if (surf > .25) along = normalize(vec2(-groundSlope.y, groundSlope.x));
    start = waterPoint - vec3(along.x, 0., along.y) * markLength * .5;
    end = waterPoint + vec3(along.x, 0., along.y) * markLength * .5;
    middle = waterPoint + vec3(-along.y, 0., along.x) * a1.x * markLength;
    surfaceNormal = vec3(0., 1., 0.);
#ifdef ROLL
    /* it lies as steep as the wave does under it */
    float half0 = markLength * .5;
    start.y -= dot(wave.yz, along) * half0;
    end.y += dot(wave.yz, along) * half0;
    surfaceNormal = normalize(vec3(-wave.y, 1., -wave.z));
#ifdef BLOWN
    if (a5.z < 1.5) {
      /* as long as it is, it lies over more than one wave */
      start.y = uSea + .06 + rollAt(start.xz, 0., 0.).x;
      end.y = uSea + .06 + rollAt(end.xz, 0., 0.).x;
      middle.y = 2. * (uSea + .06 + rollAt(waterPoint.xz, 0., 0.).x) - .5 * (start.y + end.y);
    }
#endif
#ifdef CAPS
    /* foam stands up: a tumbling crest has a front, which the eye sees from low down as well */
    vec2 toEye = normalize(cameraPosition.xz - place + 1e-4);
    surfaceNormal = normalize(surfaceNormal + vec3(toEye.x, 0., toEye.y) * mix(.35, 1.1, a5.z));
    vec3 stands = vec3(0., width * .22 * a5.z, 0.);
    start += stands;
    middle += stands;
    end += stands;
#endif
#endif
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
        * smoothstep(uSea, uSea + .5, q.y) * smoothstep(4., 12., uTime - uT0) * 
#ifdef DAY
        clamp((uSnow.z * 1.05 - fract(seed * 3.37)) / .05, 0., 1.);
#else
        step(fract(seed * 3.37), uSnow.z);
#endif
    vec3 fallDir = normalize(vec3(uSnow.x + cos(uTime * .5 + a1.y) * .5 * a1.x, -a1.z * uSnow.w,
        uSnow.y - sin(uTime * .37 + a1.y * 1.7) * .37 * a1.x));
    start = q - fallDir * width * .9;
    end = q + fallDir * width * .9;
    middle = q;
    birth = -1e3;
    /* against the snow that lies a pale flake is white on white: where the eye looks down past a flake onto the land,
       two in three are a fleck of the snow's shade instead, as a painter sets grey flecks on a white field */
    float onLand = smoothstep(.03, -.07, normalize(q - cameraPosition).y) * step(.33, fract(seed * 7.7));
    c1 = c2 = uFlake * (.86 + .28 * h11(seed * 5.3)) * mix(vec3(1.), vec3(.2, .24, .34), onLand);
  }
#endif
#ifdef BEAM
  /* THE LIGHT ON THE SURFACE, SEEN FROM BELOW (beams.js), in a tile that repeats round the eye. a0: the place in the
     tile, how long, how wide; a1: how far a mark is turned from level, how it is bowed; a2: the tile, near edge, far edge. A
     mark grows broad where the swell of a slow noise passes and narrows to nothing after it: it never fades. Close under
     the surface (the Antarctic, some five metres) the marks are smaller and begin nearer; where they would be seen along
     the surface there are none, or they stand at the skyline as white hairs */
  {
    vec2 place = a0.xy;
    place += floor((cameraPosition.xz - place) / a2.x + .5) * a2.x;
    float eyeDist = distance(place, cameraPosition.xz),
      swell = textureLod(tNoise, place * .013 + vec2(uTime * .0021, uTime * -.0016), 0.).r,
      fine = textureLod(tNoise, place * .041 + vec2(uTime * -.003, uTime * .0024), 0.).g,
      sunward;
    vec2 toward = normalize(place - cameraPosition.xz + vec2(1e-4)),
      level = vec2(-toward.y, toward.x) * cos(a1.x) + toward * sin(a1.x);
    sunward = clamp(.5 + .5 * dot(toward, normalize(uSun.xz + vec2(1e-5))), 0., 1.);
    float over = max(uBeam.x - cameraPosition.y, .1),
      size = clamp(over / 14., .15, 1.),
      near = a2.y * size;
    float broad = uBeam.y * smoothstep(.09, .22, over / max(eyeDist, .1))
        * smoothstep(.42, .66, swell * .65 + fine * .35 + .12 * sunward * sunward)
        * smoothstep(near * .55, near, eyeDist) * (1. - smoothstep(a2.z * .6, a2.z, eyeDist))
        * smoothstep(3., 9., uTime - uT0);
    if (broad <= .01) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    vec3 top = vec3(place.x, uBeam.x + .35 * sin(uTime * .5 + place.x * .11 + place.y * .07), place.y),
      along = vec3(level.x, 0., level.y) * a0.z * size * (.35 + .65 * broad);
    width *= broad * size;
    start = top - along * .5;
    end = top + along * .5;
    middle = top + vec3(-along.z, 0., along.x) * a1.y;
    surfaceNormal = vec3(0., -1., 0.);
    birth = -1e3;
    /* through the water between, as all that is seen in it */
    vec3 hazeKeep, hazeAdd;
    hazeOf(top, hazeKeep, hazeAdd);
    c1 = uBeamC * (.78 + .3 * h11(seed * 5.3));
    c2 = (c1 * 1.14) * hazeKeep + hazeAdd;
    c1 = c1 * hazeKeep + hazeAdd;
  }
#endif
#ifdef CURTAIN
${curtainGLSL}
#endif
#ifdef SWARM
  /* ONE OF A CROWD (swAt above): a0 = its place in the cloud and its size, a1 = three numbers of its own, a2 = where in
     the bed it comes down, where in its beat its wings are, its place through the sheet. Which way it heads is where it
     will be a fifth of a second on. Its mark is what a bird shows of itself: its wings from tip to tip and its body
     from bill to tail lie in one plane, which rolls as it turns. Seen on that plane it is a broad mark with pointed
     ends, the tips swept back; seen along it, a thin line: so a cloud whose birds turn their wings to the eye goes
     dark, and pales as they turn away. Far off, where a bird is a few pixels (far), its mark is a dash along its flight
     instead, as long as it flies in eight frames (SWDASH, a share of the fifth of a second above), and no smaller than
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
#ifdef BAND
  /* A STROKE OF ONE OF THEM: a0 = its place along the line and across it, its size, where in its beat it is; a1 = three
     numbers of its own; a2 = which stroke this is (BNPART), how long after the alarm it goes (below 0: it is not of the
     sheet). A bird is seven strokes: body, folded wing, two of the neck, head and bill, two legs; one of the sheet has
     four more for its wings, that are there only while they are out. From afar the small ones go, each as it comes under
     some pixels, and the body and the neck are what is left: strokes laid over each other are the pink of the band. Near
     by the water has rings round its legs (two half rings, a2.z), and where one of the sheet runs, or comes down, a
     splash at each of its steps (a2.z: which step, two flicks to each) */
  {
    float t = uBnT.x,
      size = a0.z,
      part = a2.x,
      phase = a0.w;
    vec4 own = vec4(a1.xyz, phase);   /* a1.w is the stroke's own seed */
#ifdef DAY
    c1 *= uBnLit;
    c2 *= uBnLit;
#endif
    vec2 tangent;
    vec4 stand = bnAt(t, a0.xy, own, tangent);
    float since = uBnT.z - a2.y,
      left = uBnS.x - since;
    bool isUp = a2.y >= 0. && since > 0. && left > 0.;
    if (part > 11.5 && (uMirror < 0. || (part > 12.5 && (since < 0. || left < -2. || (since > 5. && left > 3.))))) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    /* most strokes of most birds are not to be seen: too small from here, or out of the picture. They go no further, and
       cost next to nothing (without this the band took 4.5 ms a frame, seen whole from afar). A bird that is up is
       elsewhere: it is reckoned in full */
    if (!isUp && part < 12.5) {
      vec3 about = vec3(stand.x, uSea + .4, stand.y);
      vec4 clip = projectionMatrix * viewMatrix * vec4(about, 1.);
      float high = uRes.y * .5 * projectionMatrix[1][1] * size / max(distance(about, cameraPosition), .1),
        edge = clip.w + 6. * projectionMatrix[0][0];
      bool small = part > .5 && part < 1.5 ? high < 7. : part > 3.5 && part < 6.5 ? high < 8. : part > 11.5
          ? high < 22. : part > 10.5 ? high > 14. : part > 6.5;
      if (small || clip.w < -6. || abs(clip.x) > edge) {
        gl_Position = vec4(2., 2., 2., 1.);
        return;
      }
    }
    float floorY = groundH(stand.xy),
      hip = uBnK.y * size,
      deepest = uSea + uBnK.z * size,
      y = floorY + hip;
    /* too deep to stand: it floats, and between the two there is no step */
    y = .5 * (y + deepest + sqrt((y - deepest) * (y - deepest) + .0016));
    float h = bnHead(t, stand, tangent, a0.xy, own);
    /* does it feed, or does it look up: most have their heads down nearly all the time */
    float feeds = smoothstep(-.78, -.6, sin(t * (.05 + .05 * own.x) + phase) + .35 * sin(t * .17 + own.y * 40.)),
      stepPhase = stand.z / (BNSTRIDE * size) + own.x,
      aloft = 0.,
      open = 0.,
      roll = 0.,
      pitch = 0.,
      beat = 0.,
      runs = 0.;
    vec2 at = stand.xy;
    /* one of the sheet, while it is up: it runs, and flies the way of the flock from its own place (rising.js) */
    if (isUp) {
      int row = int(uBnT.w) * 2;
      vec4 way = bnWay(since, row);
      vec2 rel = stand.xy - uBnC.xy;
      open = smoothstep(BNRUN, BNRUN + BNCLIMB, since) * smoothstep(1., BNSINK, left);
      /* it comes apart, and tilts, over a longer while: the outer ones have the furthest to go for it */
      float spread = smoothstep(BNRUN, BNRUN + BNSPREAD, since) * smoothstep(1., 1. + BNSPREAD, left),
        climbed = smoothstep(BNRUN * .7, BNRUN + BNCLIMB, since) * smoothstep(.8, BNSINK, left),
        leanAt = uBnS.w + since * .085;
      at += way.xy + rel * (uBnW2 + .4 * uBnW2 * sin(since * .16 + uBnS.w)) * spread
          + vec2(sin(since * .7 + phase), sin(since * .6 + phase * 2.3)) * (.6 * size * open);
      float flyY = mix(y, uBnS.z + hip, open) + (uBnS.y + 2. * sin(since * .13 + uBnS.w) * open) * climbed
          + spread * uBnLean * dot(rel, vec2(cos(leanAt), sin(leanAt)))
          + open * ((.5 * sin(since * .8 + phase * 1.7) + 4. * (own.z - .5)) * size);
      y = flyY;
      float stands = 1. - smoothstep(0., 1.6, since) * smoothstep(0., 2., left);
      /* it turns into the wind before it runs, and out of it once it is down, by the side that was the nearer as it
         began (at when): asked anew each moment, a bird with the wind behind it would turn now left, now right */
      float when = since < left ? t - since : t + left;
      vec2 tangentThen;
      vec4 standThen = bnAt(when, a0.xy, own, tangentThen);
      float side0 = bnTurn(bnWay(since < left ? 0. : uBnS.x, row).z - bnHead(when, standThen, tangentThen, a0.xy, own)),
        toFly = side0 + bnTurn(way.z - h - side0);
      h += toFly * (1. - stands);
      aloft = smoothstep(0., .9, since) * smoothstep(0., 1.3, left);
      runs = aloft * (1. - climbed);
      roll = way.w * open;
      pitch = .22 * smoothstep(BNRUN * .5, BNRUN + 1., since) * smoothstep(BNRUN + 6., BNRUN + 2., since)
          + .3 * smoothstep(4.5, 1.5, left) * smoothstep(0., .8, left);
      feeds *= 1. - smoothstep(0., .5, since) * smoothstep(0., 1.5, left);
      stepPhase += since * 4.;
      float held = 1. - .7 * smoothstep(9., 6., left) * smoothstep(1.5, 3., left);
      beat = uBnK.w + uBnC.w * held * cos((since * uBnC.z + phase) * 6.2832);
      /* and its body goes up as the wings push down */
      y -= .014 * size * held * open * cos((since * uBnC.z + phase - .07) * 6.2832);
    }
    /* AS IT WADES IT IS NOT ON RAILS (supple.js has the same for the birds painted one by one): twice in a round of
       its feet the body rises over the leg that carries it (rides), once it leans over to that side (leans), both in
       its own sizes; and it rocks a little, and stirs as it stands (tilts). The feet stay where they are */
    float wades = abs(clamp(stand.w, -1., 1.)) * (1. - aloft),
      round1 = (stepPhase * (stand.w < 0. ? -1. : 1.) - .34) * 6.2832,
      stirs = .6 * sin(t * .53 + phase * 3.) + .4 * sin(t * .87 + own.y * 40.),
      rides = .014 * wades * cos(2. * round1),
      leans = .016 * wades * cos(round1) + .008 * stirs * (1. - aloft),
      tilts = .045 * wades * sin(2. * round1 + .6)
          + .035 * (1. - aloft) * sin(t * .41 + own.z * 30.) * (.6 + .4 * sin(t * .23 + phase));
    y += rides * size;
    vec3 ahead = vec3(cos(h) * cos(pitch), sin(pitch), sin(h) * cos(pitch)),
      side = vec3(-sin(h), 0., cos(h)),
      up = cross(side, ahead);
    up *= up.y < 0. ? -1. : 1.;
    vec3 flat0 = side;
    side = flat0 * cos(roll) - up * sin(roll);
    up = up * cos(roll) + flat0 * sin(roll);
    /* it is laid out from its hip: ahead, up and to its side, in its own sizes */
    vec3 hipAt = vec3(at.x, y, at.y) + flat0 * leans * size;
#define BN(a, b, c) (hipAt + (ahead * (a) + up * (b) + side * (c)) * size)
    float dist = max(distance(hipAt, cameraPosition), .1),
      tall = uRes.y * .5 * projectionMatrix[1][1] * size / dist,
      shown = 1.,
      far = 1. - smoothstep(7., 26., tall),
      fly = aloft * (1. - runs),
      /* it sweeps its bill to and fro, now wide and now short */
      sweep = (.6 * sin(t * (1.6 + .7 * own.y) + phase)
          + .4 * sin(t * (2.7 + .6 * own.z) + phase * 2.3)) * .045 * feeds,
      waterY = (max(uSea, floorY) - y) / size;   /* where its bill goes, from the hip */
    /* the neck: from the breast, over the bend, to the head; down when it feeds, in an S when it looks up, stretched
       out as it flies */
    vec3 breast = vec3(.15, .03, 0.),
      bend = mix(mix(vec3(.24, .25, 0.), vec3(.33, .035, sweep * .4), feeds), vec3(.38, .05, 0.), aloft),
      head = mix(mix(vec3(.215, .47, 0.), vec3(.31, waterY + .075, sweep), feeds), vec3(.6, .015, 0.), aloft);
    /* THE NECK GIVES: the head stays behind for the first part of a step and is brought on in the rest, it does not
       rise and lean with the body, and it is carried now a little higher, now lower, now further to one side */
    {
      float step0 = fract(round1 / 3.1416 + .2),
        push = smoothstep(.4, 1., step0),
        grounded = 1. - aloft,
        free = grounded * (1. - feeds);
      head.x += .055 * wades * (push - step0 + .3) * (1. - .6 * feeds) + free * .02 * sin(t * .37 + own.x * 30.)
          + grounded * feeds * .018 * sin(t * 1.1 + own.x * 30.);
      head.y -= .7 * rides * free - free * .035 * (.6 - sin(t * .29 + own.y * 50.));
      head.z += -leans * grounded + free * .05 * stirs;
      breast.y += .15 * tilts;
      bend += vec3((head.x - .2) * .3, .4 * tilts * .3, -.5 * leans + .02 * stirs) * free;
    }
    op = uBnT.y;
    birth = -1e3;
    if (part < .5) {
      start = BN(-.23, -.035 + .03 * aloft - .23 * tilts, 0.);
      middle = BN(-.03, .045, 0.);
      end = BN(.19, .035 + .19 * tilts, 0.);
      width = (.225 + .02 * far) * size;
    } else if (part < 1.5) {
      /* the folded wing: deeper pink over its back */
      start = BN(-.25, -.01 - .25 * tilts, 0.);
      middle = BN(-.08, .055 - .08 * tilts, 0.);
      end = BN(.08, .05 + .08 * tilts, 0.);
      width = .085 * size;
      shown = (1. - aloft) * smoothstep(8., 18., tall);
      start -= (hipAt - cameraPosition) / dist * .1 * size;
      middle -= (hipAt - cameraPosition) / dist * .1 * size;
      end -= (hipAt - cameraPosition) / dist * .1 * size;
    } else if (part < 2.5) {
      start = BN(breast.x - .03, breast.y, breast.z);
      end = BN(bend.x, bend.y, bend.z);
      vec3 m = (breast + bend) * .5 + mix(vec3(.05, -.05, 0.), vec3(.035, .06, 0.), feeds) * (1. - aloft);
      middle = BN(m.x, m.y, m.z);
      width = (.054 + .028 * far) * size;
    } else if (part < 3.5) {
      vec3 from = mix(bend, breast, .1);
      start = BN(from.x, from.y, from.z);
      end = BN(head.x, head.y, head.z);
      vec3 m = mix((bend + head) * .5 + vec3(-.045, 0., 0.),
          vec3(bend.x + .045, mix(bend.y, head.y, .35), sweep * .7), feeds);
      m = mix(m, (bend + head) * .5, aloft);
      middle = BN(m.x, m.y, m.z);
      width = (.047 + .018 * far) * size;
    } else if (part < 4.5) {
      /* the head and the bent bill: bill back and down in the water, ahead and down as it stands */
      head = mix(head, bend, .08);
      vec3 tip = head + mix(mix(vec3(.1, -.06, 0.), vec3(-.075, -.07, 0.), feeds), vec3(.12, -.03, 0.), aloft),
        m = (head + tip) * .5 + vec3(.012, .02, 0.);
      start = BN(head.x, head.y, head.z);
      middle = BN(m.x, m.y, m.z);
      end = BN(tip.x, tip.y, tip.z);
      width = .05 * size;
      shown = smoothstep(9., 18., tall);
    } else if (part < 6.5) {
      /* a leg: its foot stays where it was set down while the body goes over it, and swings on */
      float leg = part < 5.5 ? 0. : .5,
        cycle = fract(stepPhase * (stand.w < 0. ? -1. : 1.) + leg),
        reach = (cycle < .68 ? mix(.5, -.5, cycle / .68) : mix(-.5, .5, smoothstep(.68, 1., cycle)))
            * BNSTRIDE * .68 * mix(abs(clamp(stand.w, -1., 1.)), 2.2, runs),
        /* wading it is drawn up soon and set down softly (liftOf), the heel folding back */
        rise0 = cycle < .68 ? 0. : sin(3.1416 * pow((cycle - .68) / .32, .8)),
        wadeLift = .1 * rise0 * rise0 * wades * (1. - runs),
        lift = runs * .16 * max(sin(cycle * 6.2832 - 4.27), 0.) + wadeLift,
        down = (floorY - y) / size * (1. - aloft) - uBnK.y * runs,
        off = part < 5.5 ? .035 : -.035;
      vec3 root = vec3(mix(-.02, -.18, fly), -.05, off),
        foot = mix(vec3(reach, min(down, -.1) + lift, off - leans), vec3(-.64, -.06, off * .5), fly);
      start = BN(root.x, root.y, root.z);
      end = BN(foot.x, foot.y, foot.z);
      vec3 m = (root + foot) * .5 + vec3(-.02 - .9 * wadeLift, 0., 0.);
      middle = BN(m.x, m.y, m.z);
      width = .021 * size;
      shown = smoothstep(9., 20., tall);
    } else if (part > 12.5) {
      /* a splash: where its foot struck the water a flick of white goes up to either side, falls over, and lies on the
         water a moment as a pale streak */
      float which = floor(a2.z * .5 + .1),
        to = a2.z - which * 2. < .5 ? 1. : -1.,
        step0 = .7 + .45 * which,
        before = 2.3 - .45 * which,
        age = left < 3. ? before - left : since - step0;
      if (age <= 0. || age > 1.8) {
        gl_Position = vec4(2., 2., 2., 1.);
        return;
      }
      vec2 tangentThen;
      vec2 spot = bnAt(t - age, a0.xy, own, tangentThen).xy
          + bnWay(left < 3. ? uBnS.x - before : step0, int(uBnT.w) * 2).xy;
      float up0 = age * 8. * exp(1. - age * 8.),
        out0 = (.05 + .3 * (1. - exp(-age * 3.))) * (.7 + .6 * h11(seed * 9.1)) * size;
      vec3 place = vec3(spot.x, uSea + .02, spot.y),
        away = normalize(place - cameraPosition),
        level = normalize(vec3(-away.z, 0., away.x) + vec3(1e-5, 0., 0.));
      /* one side of it higher than the other: two alike were the wings of a small gull */
      up0 *= to * (h11(a0.x * 5.7 + which) - .5) > 0. ? .9 : .15;
      width = (.045 + .02 * up0) * size;
      start = place - level * to * .04 * size;
      middle = place + level * to * out0 * .45 + vec3(0., up0 * .2 * size, 0.);
      end = place + level * to * out0 + vec3(0., up0 * (.02 + .2 * h11(seed * 7.9)) * size, 0.);
      c1 = uPale * (.9 + .2 * h11(seed * 3.7));
      c2 = mix(uPale, uSky[0], .4);
      shown = .85 * smoothstep(0., .06, age) * pow(max(1. - age / 1.8, 0.), 1.6)
          * smoothstep(-.02, .05, uSea - groundH(spot)) * smoothstep(9., 20., tall);
    } else if (part > 11.5) {
      /* the rings its legs send out: each begins where it stood then, widens and is gone */
      float round0 = t * .42 + own.x * 7. + own.y,
        age = fract(round0),
        radius = (.07 + .4 * age) * size,
        sgn = a2.z < .5 ? 1. : -1.;
      vec2 tangentThen,
        spot = bnAt(t - age / .42, a0.xy, own, tangentThen).xy;
      vec3 place = vec3(spot.x, uSea + .015, spot.y);
      vec2 away = normalize(place.xz - cameraPosition.xz + vec2(1e-5, 0.)) * radius;
      /* a third of the round, before it and behind; at its sides it is open */
      vec3 beyond = vec3(away.x, 0., away.y) * sgn,
        beside = vec3(-away.y, 0., away.x) * .87;
      start = place + beyond * .5 - beside;
      middle = place + beyond * 2.;
      end = place + beyond * .5 + beside;
      width = (.03 + .03 * age) * size;
      c1 = mix(uPale, uSky[0], .65);
      c2 = c1;
      shown = .42 * smoothstep(0., .15, age) * (1. - age) * (1. - aloft) * smoothstep(24., 60., tall)
          * smoothstep(.02, .07, uSea - floorY);
    } else if (part > 10.5) {
      /* the band from afar, before its birds: a stroke of their pink along the shore, one for every so many of them,
         that is there while they are too small to be told apart and gone when they are not. It wades with its bird */
      vec3 along = vec3(tangent.x, 0., tangent.y) * (2.2 + 1.6 * own.y);
      vec3 low = vec3(stand.x, max(floorY, uSea) + .34 * size, stand.y);
      start = low - along;
      middle = low + vec3(0., .1 * (own.z - .5), 0.);
      end = low + along;
      width = .62 * size;
      shown = .4 * (1. - smoothstep(4.5, 12., tall));
    } else {
      /* the wings: an arm in deep pink, a hand of long black feathers */
      float sgn = part < 8.5 ? 1. : -1.,
        hand = mod(part, 2.) < .5 ? 1. : 0.,
        out0 = mix(.3, 1., aloft),
        tipBeat = beat * 1.35 - .12;
      vec3 arm = vec3(.03, sin(beat), sgn * cos(beat)) * vec3(1., .34, .34) * out0,
        tip = arm + vec3(-.1, sin(tipBeat) * .42, sgn * cos(tipBeat) * .42) * out0,
        root = vec3(.02, .05, sgn * .04),
        a = root,
        b = root + arm;
      if (hand > .5) {
        a = root + arm * .8 + vec3(-.05, 0., 0.);
        b = root + tip;
      }
      vec3 m = (a + b) * .5 + vec3(.02, .01, 0.);
      start = BN(a.x, a.y, a.z);
      middle = BN(m.x, m.y, m.z);
      end = BN(b.x, b.y, b.z);
      width = mix(.2, .17, hand) * size;
      surfaceNormal = normalize(cross(end - start, ahead));
      /* seen from above it is the upper side, from below the lower */
      vec3 v = normalize(cameraPosition - middle);
      surfaceNormal *= surfaceNormal.y < 0. ? -1. : 1.;
      float top = smoothstep(-.14, .14, dot(surfaceNormal, v));
      surfaceNormal = normalize(surfaceNormal + v * (dot(surfaceNormal, v) < 0. ? -.5 : .5));
      c1 = c2 = hand > .5 ? uBnTip : mix(uBnLow, uBnUp, top);
      shown = smoothstep(0., .35, aloft);
    }
    op *= shown;
    if (op <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
  }
#endif
#ifdef SHOAL
  /* ONE OF A SCHOOL (shAt above): a0 = its place in the school and its size, a1 = three numbers of its own, a2.x = where
     in its beat its tail is. Its flank is a mirror: hanging upright it shows the water beside it and is hardly seen, and
     as it leans it shows the light above or the dark below. So the silver is the water's own light, and goes over the
     school as slowly as the fish lean. Far off a fish is one stroke, as deep and as long as it shows from here; near by
     (SHPART) it is its flank, its back, its belly, its tail, its fin, its eye and the row of dark spots, which come
     over the one stroke and are all there before that goes */
  {
    float roll, rollNext;
    vec3 p = shAt(a0.xyz, a1.xyz, 0., roll),
      v = cameraPosition - p;
    float eyeDist = max(length(v), .1),
      len = SHSIZE * a0.w,
      px = len * uRes.y * .5 * projectionMatrix[1][1] / eyeDist;
    v /= eyeDist;
    op *= uShS.w;
#ifdef SHPART
    int part = int(position.z + .5);
    op *= part < 6 ? smoothstep(26., 34., px) : part < 8 ? smoothstep(32., 44., px) : smoothstep(40., 60., px);
#else
    op *= 1. - smoothstep(34., 46., px);
#endif
    /* and away with what the water hides, or lies behind the eye */
    if (op <= .004 || dot(v, vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) < 0.) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    /* it heads where it goes, but keeps to the way of the school: one pushed aside does not stand on its tail */
    vec3 p2 = shAt(a0.xyz, a1.xyz, .2, rollNext),
      nose = normalize(p2 - p + vec3(uShE.x, 1e-5, uShE.y) * (SHPACE * .35)),
      side = normalize(cross(nose, vec3(0., 1., 0.)) + vec3(1e-5, 0., 2e-5)),
      up = cross(side, nose),
      flank = side * cos(roll) + up * sin(roll),
      back = up * cos(roll) - side * sin(roll);
    float seen = dot(flank, v),
      over = dot(back, v),
      facing = seen < 0. ? -1. : 1.,
      depth = len * SHDEEP,
      thick = depth * .55;
    vec3 mirrored = 2. * seen * flank - v;
    /* a flank is round: its upper half mirrors what is above it, so that upright too it is lighter than the water */
    mirrored = normalize(mirrored + vec3(0., .55, 0.));
    float sunward = max(dot(mirrored, uSun), 0.);
    float toSun = dot(normalize(mirrored.xz + vec2(1e-4)), normalize(uSun.xz + vec2(1e-5)));
    vec3 silver = mix(seaCol(mirrored, clamp(.5 + .5 * toSun, 0., 1.)),
        uSky[4], smoothstep(.12, .85, mirrored.y)) + uSky[7] * pow(sunward, 5.) * .5 + uSky[8] * pow(sunward, 12.) * .35;
    /* the school shades itself: the light comes from above, and a fish with many over it has little of it, and mirrors
       the others and not the water. That is what makes a body of them from afar, light on top and dark below; near by the eye sees
       in between them, and less of it */
    float shade = mix(.2, .4, smoothstep(6., 32., px)) + .9 * exp(-1.5 * max(sqrt(max(1. - dot(a0.xy, a0.xy), 0.)) - a0.z, 0.));
    /* those on the eye's side of the school have open water before their flank, and mirror that */
    vec2 eyeward = normalize(v.xz + vec2(1e-5));
    float outside = smoothstep(-.15, .7, dot(a0.xy, vec2(dot(eyeward, uShE.xy), dot(eyeward, vec2(-uShE.y, uShE.x)))));
    vec3 flankCol = mix(uShT * .6, silver, .74) * (mix(shade, 1., .6 * outside) * (.9 + .2 * h11(seed * 5.3))),
      backCol = uShB * shade,
      bellyCol = uShW2 * shade,
      hazeKeep, hazeAdd;
    /* the water between takes two thirds of what it would: in the green of a kelp forest a school thirty metres off was
       hardly there, and it is what there is to see */
    hazeOf(mix(cameraPosition, p, .66), hazeKeep, hazeAdd);
    birth = -1e3;
#ifdef SHPART
    /* its strokes: from, over, to, each how far along it from the snout and how high in shares of its depth; how wide;
       which paint; how far out from its middle, in shares of its thickness */
    const vec4 FROM[11] = vec4[11](vec4(0., 0., .43, .02), vec4(.36, .0, .62, .0), vec4(.05, .2, .42, .4),
        vec4(.08, -.2, .42, -.4), vec4(.86, .02, .93, .24), vec4(.86, -.02, .93, -.24), vec4(.4, .42, .46, .68),
        vec4(.065, .07, .085, .07), vec4(.24, .1, .255, .1), vec4(.36, .11, .375, .11), vec4(.48, .1, .495, .1));
    const vec4 TO[11] = vec4[11](vec4(.86, .0, 1., 2.), vec4(.9, .0, .8, 1.), vec4(.88, .05, .34, 2.),
        vec4(.84, -.06, .24, 2.), vec4(1., .56, .3, 2.), vec4(1., -.56, .3, 2.), vec4(.56, .44, .2, 2.),
        vec4(.105, .07, .26, 3.), vec4(.27, .1, .17, 3.), vec4(.39, .11, .16, 3.), vec4(.51, .1, .14, 3.));
    vec4 f = FROM[part],
      e = TO[part];
    float beat = 6.2832 * (uShA.z * SHBEAT + a2.x),
      outward = part > 6 ? .5 * facing : 0.,
      lift = part < 2 ? 0. : part < 7 ? .02 : .05;
    vec3 bend = vec3(f.x, f.z, e.x);
    bend = len * .055 * bend * bend * sin(beat - 4.5 * bend);
    vec3 snout = p + nose * (len * .5) + flank * (outward * thick) + v * (len * lift);
#define SHPT(U, V, B) (snout - nose * (len * (U)) + back * (depth * (V)) + flank * (B))
    start = SHPT(f.x, f.y, bend.x);
    vec3 mid = SHPT(f.z, f.w, bend.y);
    end = SHPT(e.x, e.y, bend.z);
    middle = 2. * mid - .5 * (start + end);
    /* its flank lies in its own plane, tilted a little to the eye: head-on it is thin; its back shows from above */
    width = depth * e.z * (part < 2 ? sqrt(seen * seen + .3 * over * over + .02) : 1.);
    if (part == 2) op *= smoothstep(-.5, -.1, over);
    if (part == 3) op *= smoothstep(.5, .1, over);
    if (part > 6) op *= smoothstep(.25, .5, abs(seen));
    shape = e.w;
    c1 = part < 2 ? flankCol : part == 2 || part == 6 ? mix(backCol, flankCol, .15)
        : part == 3 ? mix(bellyCol, flankCol, .4) : part < 6 ? mix(backCol, flankCol, .45) : uShD * shade;
    c2 = part < 2 ? mix(flankCol, uShT * shade, .3) : c1;
#else
    float upright = depth * abs(seen),
      flat2 = thick * abs(over);
    width = max(sqrt(upright * upright + flat2 * flat2), thick * .8);
    vec3 chord = nose * (len * .5);
    float shown = length(chord - v * dot(chord, v));
    chord *= max(1., width * .5 / max(shown, 1e-4));
    start = p + chord;
    end = p - chord;
    middle = p;
    shape = 2.;
    /* from the side a third of what shows is its back */
    c1 = (mix(flankCol, backCol, .26) * upright + (over > 0. ? backCol : bellyCol) * flat2) / max(upright + flat2, 1e-5);
    c2 = c1;
#endif
    c1 = c1 * hazeKeep + hazeAdd;
    c2 = c2 * hazeKeep + hazeAdd;
  }
#endif
#ifdef WORLD
#if defined(DAY) && defined(CAST)
  /* a shadow on the ground, laid by where the light stands now: a0 the foot of what throws it and its width, a1 how
     tall that is, the longest its shadow gets, and a length that does not change (under water). The hills take it where
     their own shade is */
  {
    float len = a1.z > 0. ? a1.z : min(a1.x * uCast.x, a1.y);
    vec2 away = -normalize(uLit1[0].xz + vec2(1e-5)),
      foot = a0.xz,
      from = foot - away * len * .12,
      to = foot + away * len,
      mid = (from + to) * .5;
    float midY = groundH(mid);
    start = vec3(from.x, groundH(from) + .28, from.y);
    end = vec3(to.x, max(groundH(to), uSea) + .28, to.y);
    middle = 2. * vec3(mid.x, midY + .3, mid.y) - .5 * (start + end);
    op *= uCast.y * smoothstep(.2, .36, shadeOf(tShade, foot).y) * smoothstep(uSea + .05, uSea + .2, midY);
  }
#endif
  /* how much the finer wave breaks a puff up: much in low growth, little in a tree, whose limbs must go together where
     they join */
#ifdef HERB
#define PUFFFINE .6
#define LEANFAR 1.7
#else
#define PUFFFINE .25
#define LEANFAR .7
#endif
  /* the wind: every mark leans the way it blows, a little in a lull, further as a puff runs through it (puffAt: every
     few seconds, so a field waves and a tree rocks) and far over as a gust passes (gustAt), and trembles about that by
     a beat of its own place, more along the wind than across it. LEANFAR: how far, times what the mark was given (a6):
     the first measure, a third of this, the owner could hardly see (2026-12-20); a tree at the field's measure and more
     slid its crown to and fro over a stiff trunk, so a tree has less. The foot of a reed, wholly under water, only
     trembles */
#ifdef SUNK
#define INSWELL true
#else
#define INSWELL (uUnder > .5 && uTop > 1e8)
#endif
  /* under water, in a world of the sea and among the corals round an island, there is no wind. What grows there goes
     to and fro with the swell (swellAt), as far as it is given in metres (a6, seabed.js). Reckoned at each end of a
     mark by itself, from its place and how far it goes: so marks that meet in a point still meet there, and what goes
     further comes later, as a whip does. And it dips as it bends: a blade of the meadow, which leans with the swell
     already, more as it goes on over, and it rises again as it comes back */
  if (INSWELL) {
    if (a6.x + a6.y > 0.) {
      vec2 s = swellAt(start.xz, a6.x * .8),
        e = swellAt(end.xz, a6.y * .8);
#ifdef HERB
      vec2 dip = vec2(dot(s, uSwell) * .4 + dot(s, s) * .25, dot(e, uSwell) * .4 + dot(e, e) * .25);
#else
      vec2 dip = vec2(dot(s, s), dot(e, e)) * .1;
#endif
      vec3 goS = vec3(s.x, -dip.x, s.y) * a6.x,
        goE = vec3(e.x, -dip.y, e.y) * a6.y;
      start += goS;
      end += goE;
      middle += (goS + goE) * .5;
    }
  } else {
    float phase = start.x * .031 + start.z * .023;
    vec2 fl = vec2(sin(uTime * .7 + phase), cos(uTime * .53 + phase * 1.3)) * (.55 + .45 * sin(uTime * .19 + phase * .5)),
      sway = fl * uWind;
    if (max(start.y, end.y) > uSea - .3) {
      gust = gustAt(start.xz);
      puff = puffAt(start.xz, PUFFFINE, lee);
      sway = (uGale.xy * (.25 + .75 * gust + puff * (.7 + .8 * gust) + fl.x * (.16 + .1 * gust))
          + vec2(-uGale.y, uGale.x) * (fl.y * (.1 + .06 * gust))) * (uWind * LEANFAR);
    }
    start.xz += sway * a6.x;
    end.xz += sway * a6.y;
    middle.xz += sway * (a6.x + a6.y) * .5;
  }
#ifndef HERB
  /* and the leaves of a crown stir as a puff or a gust goes through it: every mark by a beat of its own, to and fro
     along the wind and a little up and down, further the higher it hangs (the limbs do not: they must stay joined).
     A few fingers, a hand's breadth in a gale, and no more: a mark of leaf is a whole mass of the crown, and tossed a metre, as
     it first was, the masses slid off their limbs and hung beside the trunk (the owner, 2026-12-20). The crown's
     rocking is the lean above, which limb and leaf share. When the puff has passed the crown comes to rest */
  if (uUnder < .5 && max(start.y, end.y) > uSea - .3 && shape < 2.5 && fract(shape) > .004) {
    vec2 toss = vec2(sin(uTime * 2.1 + seed * 50.), cos(uTime * 1.7 + seed * 31.))
        * ((.1 + puff * (.6 + .6 * gust) + .5 * gust) * uWind * min(.05, (a6.x + a6.y) * .3));
    vec3 tossVec = vec3(uGale.x * toss.x, .35 * toss.y, uGale.y * toss.x);
    start += tossVec;
    end += tossVec;
    middle += tossVec;
  }
#endif
  vec3 centre = start * .25 + middle * .5 + end * .25,
    viewDir = normalize(centre - cameraPosition);
#ifdef SUNK
  /* what stands under the sea of a world of the land (the corals round an island): the water keeps the red of the
     light first, then the green, by the way the light goes through it. Seen from the air that is down to the thing
     and up again, and the thing is darker than its colours here, which are those it has in the dim light of a world
     under water; seen from under the water it is less than the way down alone (keeps). In the full light of the land a patch of corals
     lay on the lagoon as a bed of lettuce, where from the air a reef is the dark in pale water */
  {
    float way = max(uSea - centre.y, 0.) * (uUnder > .5 ? 1. : 2.);
    /* to an eye among them they keep more of their warmth than the measure gives: with all of it taken, a garden of
       every colour was one green (2026-12-21), and a diver's eye makes up for the water too */
    vec3 keeps = uUnder > .5 ? .92 * exp(-vec3(.04, .026, .014) * way) : vec3(.25, .44, .6) * exp(-vec3(.14, .05, .035) * way);
    c1 *= keeps;
    c2 *= keeps;
  }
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
    float seemsAt = distance(centre, cameraPosition) / (projectionMatrix[1][1] * .48773),
      far = smoothstep(uRank.x, uRank.y, seemsAt),
      keep = 1. - (1. - uRank.z) * far;
#ifdef HERB
    /* on a scale above the standard (paint.js) low growth thins out further off; but not its finest touches (rank .75 and
       up), which are painted only as near as the standard shows them, nor what stands for those beyond */
    float standard = smoothstep(uStand.x, uStand.y, seemsAt);
    if (a7.x > .74) keep = min(keep, 1. - (1. - uRank.z) * standard);
    vLens *= smoothstep(a7.x, a7.x + .06, keep);   /* low growth is nearer: a shorter way is as slow */
#else
    /* the fade ends at 1 at the latest: near by (keep 1) the last in rank stand in full too; the max keeps the two
       edges apart at rank 1 */
    vLens *= smoothstep(a7.x, max(min(a7.x + .15, 1.), a7.x + .001), keep);
#endif
    width *= 1. + uRank.w * far * a7.y;
#ifdef HERB
    /* a touch that stands for what is painted finer near by: it comes in as that goes (herbs.js) */
    if (a7.z > 0.) vLens *= smoothstep(a7.z, a7.z * 1.8 + .05, standard);
#endif
    if (vLens <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
  }
#endif
#if defined(DAY) && defined(RELIT)
  /* RELIT 1: the ground, whose shade is that of its place; 2: what stands on it: in a6.w the way it faces, how much of
     the sun it was painted with and how much it glows, all in one number (tagOf in paint.js); 3: a shadow */
  {
    float footY = centre.y;
#if RELIT == 2
#ifdef FAR
    if (a7.z < 1.5)
#endif
    {
      int tag = int(a6.w + .5);
      vec3 facing = vec3(tag % 40, (tag / 40) % 40, (tag / 1600) % 40) / 19.5 - 1.;
      float vis = float((tag / 64000) % 16) / 15.;
      glowing = float(tag / 1024000) / 7.;
#ifdef HERB
      vec2 shade = shadeOf(tShade2, centre.xz);
#else
      vec2 shade = shadeOf(tShade, centre.xz);
#endif
#ifdef FAR
      /* a mountain far off: the side that lay in its own shade is not in the shade when the sun has gone round it */
      float stands = smoothstep(.55, .97, dot(uLit0[0], uLit1[0]));
      vec3 change = lightOf(uLit1, facing, mix(1., vis, stands), footY)
          / max(lightOf(uLit0, facing, vis, footY), vec3(1e-4));
#else
      vec3 change = relit(facing, vis, footY, shade);
#ifndef HERB
      /* the bright touches and the dark heart of a crown were laid for the sun it was painted under. Once that has gone
         round (moved), the side toward the light is lifted a little and the other one sinks, so that the crown is
         round at every hour */
      float straight = dot(uLit1[1], vec3(.3, .5, .2)),
        moved = smoothstep(.96, .35, dot(uLit0[0], uLit1[0])) * straight
            / (straight + dot(uLit1[2], vec3(.3, .5, .2)) + 1e-4);
      change *= 1. + moved * (dot(facing, facing) < .2 ? .12 : .34 * (dot(facing, uLit1[0]) - .1));
#endif
#endif
      c1 *= change;
      c2 *= change;
#ifndef FAR
      /* where little is left of the light a mark was painted in, little is left of its colour: by the moon a yellow
         crown is a pale one, not yellow. In a world that opens at night nothing is lost: there it was painted so.
         The hour counts as well (uNight): a leaf that was painted in the shade and now faces the moon has lost no light,
         and stood out as orange as by day (world 29, whose moon comes from over against its first sun) */
      {
        const vec3 LUMA = vec3(.3, .5, .2);
        float lost = max(smoothstep(.62, .2, dot(change, LUMA)), .9 * uNight),
          light1 = dot(c1, LUMA),
          light2 = dot(c2, LUMA);
        vec3 lamp = uLit1[1] + uLit1[2];
        lamp = mix(vec3(1.), lamp / max(dot(lamp, LUMA), 1e-4), .5);
        c1 = mix(c1, light1 * lamp, .55 * lost) * (1. - .4 * lost * smoothstep(.03, .2, light1));
        c2 = mix(c2, light2 * lamp, .55 * lost) * (1. - .4 * lost * smoothstep(.03, .2, light2));
      }
#endif
      c1 *= min(1., 1.15 / max(max(c1.r, c1.g), max(c1.b, 1e-3)));
      c2 *= min(1., 1.15 / max(max(c2.r, c2.g), max(c2.b, 1e-3)));
    }
#else
    vec2 shade = RELIT == 3 ? vec2(0.) : shadeOf(tShade, centre.xz);
    vec3 change = relit(a5.xyz, shade.x, footY, shade);
    c1 *= change;
    c2 *= change;
#endif
#ifdef FAR
    /* a far range: a4.z how light, a4.x how steep it goes up along itself: the side toward the light is the light one */
    if (a7.z > 1.5) {
      vec2 way = normalize(centre.xz),
        sun = normalize(uSun.xz + vec2(1e-5));
      float side = -clamp((way.x * sun.y - way.y * sun.x) * 6., -1., 1.);
      vec3 land = mix(uFar[0], uFar[1], clamp(.5 + side * a4.x, 0., 1.) * .6);
      c1 = land * a3.x;
      c2 = land * a4.z;
    }
#endif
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
#define PALEMOST .7
#define LEEMOST .5
  /* low growth against a low sun (uBack: how low it stands and how straight its light is; none under a closed sky or at
     noon): the eye sees the side that is in the shade, so it is darker, and what is thin (a6.z: a blade, a petal, a
     plume) has the light coming through it and glows. With the sun behind the eye it is lit in full. Under water the
     light comes from overhead, as it did */
  float align = dot(normalize(viewDir.xz + vec2(1e-5)), normalize(uSun.xz + vec2(1e-5))),
    backness = uBack * smoothstep(-.25, .9, align);
  vec3 thru = (1. - .5 * backness + .1 * uBack * (1. - smoothstep(-.9, .1, align))
      + (min(max(a6.z - .3, 0.) * 5., .38) * backness * smoothstep(.15, 1., align)
      + (uUnder > .5 ? a6.z * pow(max(dot(viewDir, uSun), 0.), 3.) : 0.)) * vec3(1.5, 1.2, .4) * uTint)
      * dapple(centre.xz) * pools(centre);
  c1 *= thru;
  c2 *= thru;
#else
#define GUSTPALE .22
#define GUSTFROM 5.
#define PALEMOST .1
#define LEEMOST .09
  vec3 ripples = dapple(centre.xz);
#ifdef FORM
  ripples = mix(ripples, vec3(1.), a7.y * .85);   /* (pieceOf) */
#endif
  vec3 thru = (1. + a6.z * pow(max(dot(viewDir, uSun), 0.), 3.) * vec3(1.5, 1.2, .4) * uTint) * ripples
      * pools(centre);
#ifdef GRASS
  thru = bedCol(thru) * groundBack(viewDir.xz, a7.x);
#elif defined(RANK)
  /* trees, shrubs and boulders: what of them the eye sees toward a low sun lies in their own shade, a little darker
     than each was painted by the way it faces; what is thin still glows round the sun */
  thru *= 1. - .3 * uBack * smoothstep(-.25, .9, dot(normalize(viewDir.xz + vec2(1e-5)),
      normalize(uSun.xz + vec2(1e-5))));
#endif
  c1 *= thru;
  c2 *= thru;
#endif
#ifdef SHOWER
  /* what a shower has rained on is wet: the ground shines, what stands on it a little */
#ifdef GRASS
#define WETSHINE 1.
#else
#define WETSHINE .4
#endif
  c1 = wetted(c1, centre, WETSHINE);
  c2 = wetted(c2, centre, WETSHINE);
#endif
  /* what a puff or a gust bends over shows its paler side: a wave of silver runs over a field of grass with it, and the
     leaves of a crown turn. The mark goes lighter in its own colour, and a third of the way to its grey (PALED): of
     the light it has, so right in any light. Right behind the puff (lee)
     what it bent over lies in its own shade, and is darker: light beside dark is what makes the wave seen. Both by how
     bright the mark is (GALEWT). Only what sways (a6.x, a6.y): a crown by how far (GUSTFROM), low growth all alike.
     In a crown far less than in a field (PALEMOST, LEEMOST): a mark there is a whole mass of leaf, and one greyed by
     two thirds hung in the tree as a flat pale disc beside its dark neighbours (the owner, 2026-12-20) */
#ifdef GRASS
  /* and the ground itself where grass covers it (a7.x, paint.js): far off the field is ground paint, and the wave is
     seen there */
  /* it takes the wave point by point along the mark, below (vGale): a ground mark is longer than a puff is wide */
  float sheen = 0.,
    shade = 0.;
#else
  float gwt = GUSTPALE * clamp((a6.x + a6.y) * GUSTFROM, 0., 1.) * GALEWT(c1),
    sheen = min((.85 * gust + puff * (.9 + .65 * gust)) * gwt, PALEMOST),
#ifdef HERB
    shade = min(lee * (.6 + .3 * gust) * gwt / GALEWT(c1) * LEEWT(c1), LEEMOST);
#else
    shade = min(lee * (.6 + .3 * gust) * gwt, LEEMOST);
#endif
#endif
  c1 = mix(c1, PALED(c1), sheen) * (1. - shade);
  c2 = mix(c2, PALED(c2), sheen) * (1. - shade);
  float hazeShare = 1. - .6 * glowing;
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
#ifdef ROLL
  /* a gust is painted fleck by fleck, here as on other water (below), and a stroke has the mean of the mirror it covers */
  float when = .12 + .8 * h11(seed * 6.7 + .2);
  gust = smoothstep(when - .16, when + .16, gust);
  vec4 from = projectionMatrix * viewMatrix * vec4(start, 1.), to = projectionMatrix * viewMatrix * vec4(end, 1.);
  vec2 over = (from.xy / max(from.w, .3) - to.xy / max(to.w, .3)) * .5 * vec2(textureSize(tRefl, 0));
  float wide = clamp(log2(max(length(over), 1.)) - .5, 3.4, 6.5);
  vec3 level = vec3(centre.x, uSea + .04, centre.z);
  hazeOf(level, rollKeep, rollAdd);
  vec3 crestPale = pale * mix(vec3(1.), dapple(centre.xz), .8);
#ifdef CAPS
  /* foam is white by the light of the sky over it: under a storm it is grey, never a lamp on the water */
  vec3 overIt = skyBase(normalize(vec3(-wave.y, .5, -wave.z))) * 1.35 + .012 * uPale + uRentC * (.12 * uRent.z + .5 * rentOn(centre.xz));
  crestPale = min(crestPale, mix(overIt, vec3(dot(overIt, vec3(.3, .5, .2))), .4));
  c1 = mix(rolledCol(centre, wave, vec2(.5, 0.), gust, wide), crestPale, min(a5.z, 1.) * (.55 + .45 * foam)) * rollKeep + rollAdd;
  old = c1;
#else
  c1 = rolledCol(centre, wave, vec2(h11(seed * 5.3 + cycles * .61), h11(seed * 8.9 + cycles * .37) - .5), gust, wide) * rollKeep + rollAdd;
  old = rolledCol(centre, wave, vec2(h11(seed * 5.3 + (cycles - 1.) * .61), h11(seed * 8.9 + (cycles - 1.) * .37) - .5), gust, wide) * rollKeep + rollAdd;
#endif
  c2 = c1 * 1.12;
#else
  vec3 hazeKeep, hazeAdd;
  hazeOf(centre, hazeKeep, hazeAdd);
  vec2 rim = iceEdge(centre.xz, deep);
  vec3 ice = mix(iceCol(centre.xz), uIceB * .62, rim.x * .8) * (.9 + .2 * h11(seed * 4.1));
  /* a gust is painted fleck by fleck: here one goes dark and there one, more of them where it blows harder, each in its own time */
  float when = .12 + .8 * h11(seed * 6.7 + .2);
  gust = smoothstep(when - .16, when + .16, gust);
  float paw = (1. - .36 * gust) * (1. - .55 * rim.y);
  /* A stroke near the eye lies over many trunks and leaves of what is mirrored: it takes the mean of what it covers,
     from a coarser picture of the mirror (half its length to a dot). With the colour of one point the whole of it sprang from trunk
     to sky as soon as the eye moved (the owner, 2026-12-24) */
  vec4 from = projectionMatrix * viewMatrix * vec4(start, 1.), to = projectionMatrix * viewMatrix * vec4(end, 1.);
  vec2 over = (from.xy / max(from.w, .3) - to.xy / max(to.w, .3)) * .5 * vec2(textureSize(tRefl, 0));
  float wide = clamp(log2(max(length(over), 1.)) - 1., 1.5, 6.);
  c1 = mix(mix(waterCol(centre, seed + cycles * .61, deep, gust, wide) * paw, pale, surf * .62), ice, icy) * hazeKeep
      + hazeAdd;
  old = mix(mix(waterCol(centre, seed + (cycles - 1.) * .61, deep, gust, wide) * paw, pale, surf * .62), ice, icy)
      * hazeKeep + hazeAdd;
  c2 = c1 * 1.12;
#endif
#endif
#ifndef SKY
#if defined(ROLL) && !defined(WATER) && !defined(SNOW)
  /* what floats, swims or skims the water goes up and down with it */
  rolled = rollLift(start * .25 + middle * .5 + end * .25);
  start.y += rolled;
  middle.y += rolled;
  end.y += rolled;
#endif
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
#ifdef BAND
  vec3 n = a2.x > 6.5 && a2.x < 10.5 ? surfaceNormal : toCam;
#else
#ifdef CAPS
  vec3 n = surfaceNormal;
#else
  vec3 n = dot(a5.xyz, a5.xyz) > .01 ? surfaceNormal : toCam;
#endif
#endif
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
    vGale = vec2(.3 * g2 + p2 * (.5 + .3 * g2), l2 * (.58 + .2 * g2)) * a7.x;
  }
#endif
  vY = uSea + (p.y - uSea) * uMirror - rolled;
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
      dot((viewMatrix * vec4(tangent, 0.)).xy, vec2(-.35, .94)) * (1. - a7.y));   /* (pieceOf) */
#endif
  vP = vec4(curveLen / width, seed, front, exp(-max(uTime - birth - dur, 0.) / 9.));
  vQ = vec4(shape, a4.w, op, hasOld);
}
`;

const FRAGMENT = /* glsl */ `
layout(location = 0) out highp vec4 oCol;
uniform float uRelief, uRich;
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
   away in streaks and stood as a veil. A mass of some 30 to 70 pixels, a tree at 60 m, is broken deepest: with less it
   was a disc with a soft rim, and the tree a stick with balls on it */
float wholeRim(float inside, float v, float asp, vec4 bristle, vec4 broad) {
  float loose = clamp(48. / max(vPx, 1.), .35, 1.);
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
#ifdef WATER
    /* a stroke of water is far wider than it looks, seen along the surface, and its round end comes out as a straight
       edge: both ends are drawn out into bristles of unequal length */
    cover *= smoothstep(0., .5, min(fromStart * .7, fromEnd) - (bristle.r * 1.1 + broad.b * .5 - .35) * 1.3);
#endif
#ifdef TAIL
    /* a stroke that is looked at from near (the logo, tools/flat.js): it does not stop at the end of its ribbon, in a
       straight cut, but each bristle runs dry where its own paint is spent */
    vec2 lane = vec2(u * .9, vP.y * 3.7);
    float spent = texture(tNoise, lane).r * .5 + texture(tNoise, lane * vec2(2.7, 1.) + .31).g * .5;
    cover *= smoothstep(0., .45, fromEnd - .05 - .35 * u * u - 1.2 * spent);
#endif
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
#if !defined(SKY) && !defined(BREACH)
  /* from under the sea of a world of the land (uTop: where its surface lies; in a world under water nothing is cut)
     the surface is a ceiling: nothing shows over it. But a whale's back (BREACH): an animal cut along the water was a
     sliver of belly from below, and it is seen whole through the surface */
  if (uUnder > .5 && vY > uTop) discard;
#endif
#ifdef STANDS
  /* a tree in the flood: its trunk goes into the water at one line, and its foot, metres down, is not seen. Painted down
     to the bed, over the water, every trunk stood on top of the river, nearer than it was */
  if (uFlood > .5 && uMirror > 0. && uUnder < .5 && vY < uSea) discard;
#endif
#ifdef FLOAT
  /* a bird on the water: what lies under the surface is not seen, so its body meets the water in one line. To an eye
     under the sea of a reef it is the other part that shows (uTop above): the owner, of dolphins seen from below,
     "they seem to be only painted above the surface" (2026-12-21) */
  if (uMirror > 0. && vY < uSea && uUnder < .5) discard;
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
  float pixels = min(vPx, min(2. / max(length(vec2(dFdx(u), dFdy(u))) * uPiece.z, 1e-4),
      1. / max(length(vec2(dFdx(v), dFdy(v))) * uPiece.z, 1e-4)));
#ifdef FINE
  /* the slope of the paint by a second look at it one pixel away from the light (which comes from the upper left). dFdx
     and dFdy give one slope to every two by two pixels: on a phone, whose picture is stretched over more pixels than it
     has, those stand along the rim of a stroke, and on its bristles, as the teeth of a saw */
  float slope = bodyAt(u + (dFdx(u) * .6 - dFdy(u) * .8) * uPiece.z, v + (dFdx(v) * .6 - dFdy(v) * .8) * uPiece.z,
      offset) - body;
#else
  float slope = dot(vec2(dFdx(body), dFdy(body)), vec2(.6, -.8)) * uPiece.z;
#endif
  /* BROKEN COLOUR: a mark that stands large on the picture was one or two flat colours, however near. There the brush
     has not mixed its paint: hair by hair some of its other pigment comes through, a little warmer or a little cooler
     (cooler by less: pale sand went turquoise), and the paint lies thicker. Not in leafage, whose flecks are its colours
     already, nor in what is thin */
  float large = fraction > .004 || shape > 2.5 ? 0. : smoothstep(9., 40., pixels) * uRich;
  vec3 other = mix(vC2, vC1, smoothstep(.34, .66, broad.a)) * (.9 + .2 * bristle.r);
  color = mix(color, other, large * reveal * .8 * smoothstep(.47, .6, bristle.a));
  color *= 1. + large * clamp(bristle.g - .5, -.12, .3) * vec3(.42, .08, -.36);
  float relief = clamp(slope * uRelief * (1. + .7 * large), -.3, .34) * smoothstep(5., 22., pixels);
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
    color = mix(color, PALED(color), min(vGale.x * gwt, .8))
        * (1. - min(vGale.y * LEEWT(color), .6));
  }
#endif
#ifdef CURTAIN
  /* the marks of the rain thin out toward the ground: a pale one ended there in a straight edge along the land; and
     toward the cloud, where their pale points stood before its foot like spires */
  if (shape > 1.5) { /* not those of the cloud */
    float up = (vY - uSea) / uShowers.x;
    cover *= smoothstep(0., .32, up) * smoothstep(.95, .5, up);
  }
#endif
  /* no mark puts out more than the picture holds (the disc of the sun with the body of its paint on it came to 4 and
     more, and to 4.8 in the mirror): the brightest keep their hue and stop at 3.7 */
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
  /* the card knows four or eight kinds of thin paint (alphaToCoverage). In the standard that is a pixel of a stroke's
     soft rim, in a finer picture a band to each: there a grain, another for every pixel, runs them together. uGrain is
     0 in the standard, which still reckons it: so it is made of what is at hand (a sine here was 0.3 ms a frame) */
  cover += (fract(body * 9771. + u * 8171.) - .5) * uGrain;
  oCol = vec4(color, cover);
#endif
#endif
}
`;

/* a mesh for a layer of strokes, each a ribbon of seg pieces. Call sync() after the layer's numbers changed;
   sync(from,count) when only some strokes did. Triangles are what a frame costs, so a mesh can also be drawn
   coarser: coarse(1) uses half the pieces, coarse(2) a quarter, for strokes that are far off or only mirrored.
   seg may be a list: so many ribbons to each of the layer's rows, each of its own number of pieces, for what the brush
   itself lays out in some strokes (SHOAL): which of them a corner belongs to is the third number of its position */
export function strokeMesh(strokes, mat, seg = 8) {
  const geometry = new THREE.InstancedBufferGeometry(),
    positions = [],
    indices = [],
    levels = [],
    parts = [seg].flat(),
    firsts = [];
  parts.forEach((pieces, part) => {
    firsts.push(positions.length / 3);
    for (let i = 0; i <= pieces; i++) positions.push(i / pieces, -1, part, i / pieces, 1, part);
  });
  for (let stride = 1; stride <= 4 && parts.every(pieces => pieces % stride === 0); stride *= 2) {
    const from = indices.length;
    parts.forEach((pieces, part) => {
      for (let i = 0; i < pieces; i += stride) {
        const first = firsts[part] + i * 2,
          second = first + stride * 2;
        indices.push(first, first + 1, second, first + 1, second + 1, second);
      }
    });
    levels.push([from, indices.length - from]);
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
    /* not DynamicDrawUsage, for the animals' strokes neither, though those change in every frame: with it a frame of
       world 602 took 32 ms for 15 after it was painted on in a hurry, and 1 to 2 ms more in a calm world (2026-12-25).
       Most likely the browser then sends the strokes of the still land to the card anew, too */
    buffer.setUsage(THREE.StaticDrawUsage);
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
/* every material made here. What only some worlds have is compiled into them there, and the others do not reckon it at
   all: mist (MIST), a shower that crosses the land (SHOWER), a day that passes (DAY). holds: what the world on the easel
   has of these, for a material that is made later, as the birds' are. A set of shaders is built once and kept */
const materials = [],
  holds = {};
function compile(name, on) {
  if (on) holds[name] = 1;
  else delete holds[name];
  for (const material of materials)
    if (!!material.defines[name] !== on) {
      if (on) material.defines[name] = 1;
      else delete material.defines[name];
      material.needsUpdate = true;
    }
}
export const weather = mist => compile('MIST', mist);
/* mist that lies in banks, with clear air between them (BANKED): that of a rain forest at dawn */
export const inBanks = on => compile('BANKED', on);
export const showery = on => compile('SHOWER', on);
/* the open sea, that has waves of its own (rolling.js) */
export const rolling = on => compile('ROLL', on);
export const passing = on => compile('DAY', on);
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
    uniforms: extraUniforms = null, apart = false
  } = {}
) {
  const defines = {...(apart ? null : holds), MINPX: minPx.toFixed(1)};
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
  /* apart: paint that is not of a world, and does not go by its mist (globe.js) */
  if (!apart) materials.push(material);
  return material;
}
/* a plain surface under the strokes, sharing the same air and wash */
export function plainMat(common, vertex, fragment, options = {}) {
  const {uniforms: extraUniforms, ...rest} = options;
  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: extraUniforms ? {...uniforms, ...extraUniforms} : uniforms,
    vertexShader: common + vertex, fragmentShader: common + OUTPUT + fragment, defines: {...holds}, transparent: true,
    blending: THREE.NoBlending, side: THREE.DoubleSide, ...rest
  });
  material.forceSinglePass = true;
  materials.push(material);
  return material;
}
