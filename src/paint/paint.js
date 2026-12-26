// The painting. Everything on screen is a brush stroke (brush.js). The world is painted the way a painter would:
// a wash, the sky, the land blocked in, the water, then what grows and what moves (flora.js, fauna.js). After that
// the painter keeps working: sky and water are repainted for as long as you watch.
//
// THE LIGHT   the looks, and the light on a surface
// THE LAND    the ground as flat tone and as strokes of three sizes
// THE SKY     the dome, the sun, far ranges
// THE WATER   the sea sheet and its flecks
// THE EASEL   regions, the passes, what main.js calls
//
// Painting uses Math.random or its own seeded generators, and never changes the world it paints.
import * as THREE from 'three';
import {swellPhases} from '../world/wind.js';
import {rollNow, calmNow} from '../world/rolling.js';
import {insight, layWater, waterInSight} from './insight.js';
import {paintCumulus} from './cumulus.js';
import {paintFarBanks} from './farbanks.js';
import {paintFarberg} from './farberg.js';
import {setStormlight} from './stormlight.js';
import {
  MAP, GRID, REGIONS, REGION, REGION_COUNT, HALF, AREA_HALF, TAU, SEA, clamp, lerp, smooth, mix3, times, mkRng,
  valueNoise, fbm, groundAt, woodAt, fieldAt, reefAt, gardenAt, LAYOUTS, inBelt
} from '../world/world.js';
import {
  STROKE_SIZE, layer, put, lie, more, uniforms, commonGLSL, rolling, strokeMesh, strokeMat, plainMat, weather, inBanks, passing,
    FINE, fine,
  GROUND, uGround
} from './brush.js';
import {paintPeaks} from './peaks.js';
import {paintInselbergs, paintRanges} from './ranges.js';
import {paintForestRidges, paintFarWood} from './forestridges.js';
import {paintCones} from './cones.js';
import {lavaColour, heaved} from './lavas.js';
import {bankOver} from './mosslava.js';
import {paintVolcanoes} from './volcanoes.js';
import {douse, paintSnowCones, smoke, smoking} from './snowcones.js';
import {paintIceCap} from './icecaps.js';
import {paintCapeFolds} from './capefolds.js';
import {paintTowers} from './towers.js';
import {paintCrust} from './saltcrust.js';
import {paintDrifts} from './drifts.js';
import {heathTone, paintHeath} from './heathland.js';
import {paintBareGround} from './bareground.js';
import {driftAt, paved} from '../world/bareland.js';
import {openShower, moveShower} from './curtain.js';
import {makeBeams} from './beams.js';
import {makeBergs} from './bergs.js';
import {makeTowers} from './sandstone.js';
import {sandShare, sandColour, sandLit, bakeOpen, openAt, rippled, rippleAt, faceOf, brushWay, clearOf, duneSkin,
  duneStrokes} from './sands.js';
import {makeAfloat} from '../plants/afloat.js';
import {bergFoot, guanoAt} from '../world/icecoast.js';
import {dayOf, dayAt, wayTo, underWater, hourOf, wordsAt, weatherOf} from '../world/day.js';
import {whenOf} from '../world/hours.js';
import {palettes, lightAt, throws} from './daylight.js';

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  addScaled = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm = a => {
    const len = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / len, a[1] / len, a[2] / len];
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const multiply = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]],
  luma = colour => colour[0] * 0.3 + colour[1] * 0.5 + colour[2] * 0.2;

export const canvas = document.getElementById('gl');
export const cam = {x: 0, y: 46, z: 215, yaw: 0, pitch: -0.2, fov: 50};
export const viewAhead = [0, 0, -1];
/* THE EYE UNDER THE SEA OF A WORLD OF THE LAND (a reef with a little land on it: W.reef). DIVED: it is under now. The
   world is painted once, in the light of the land; what changes as the eye goes through the surface is how it is
   seen: the water's colours in place of the sky's, the water's haze, the net of light on the bed, no sheet of the sea
   and no mirror, and the surface a ceiling (uTop in brush.js). lightSets: what the light gives the brush above the
   water and under it (setLights). THE CROSSING is seen: the eye has a lens of some height (LENS, half of it), and
   while the surface stands on that lens both sides are painted, the air above the waterline and the water under
   it, and the line climbs the picture as the eye sinks (SUNKEN: how far the lens is through, 0 to 1). The owner, of
   a crossing that was one picture dissolving into the other: "it skips over it" (2026-12-21) */
export let DIVED = false,
  SUNKEN = 0;
let lightSets = null,
  lightAs = null;
const LENS = 0.45,
  LENS_CLEAR = 0.06, /* each side is seen from at least so far on its own side of the surface */
  /* the water of the sea round the land, seen from under it: two looks and how much of the second, and its haze, against
     that of a world under water. The coral island's; a sea may have its own (water, in nature.js) */
  WATER = {a: 'lagoon', b: 'blue', t: 0.25, haze: 1.3},
  DAYLIGHT = 1.25; /* how much light a clear day gives (sun and sky together): with less, the water is as much dimmer */
export let W = null,
  startTime = 0,
  NOW = 0;
/* an underwater world: the eye is below the surface (SURF: how high that lies), and the light goes out on the way down
   (attenuation) */
export let UNDER = false,
  SURF = 0,
  bedFall = 0.05,
  attenuation = 0;

/* =====================================================================
   THE LIGHT
   A low sun, a cool sky above, warm light thrown back by the ground. A look is a whole palette that was tuned as one:
   how high the sun stands, the colour it throws (sun), what the sky gives the shade (amb), what the ground throws back
   (bnc), the eleven colours of the sky (the order is with skyBase in brush.js), what the sun does to warm accents
   (tint), clear water, the thickness of the air, and the foam. A world's light is one look with some of a second in it
   (world.js draws them). ===================================================================== */
const GAMB = [0.2, 0.21, 0.37],
  GFAR = [0.16, 0.15, 0.27],
  ZERO = [0, 0, 0];
function makeLook(name, elevation, sun, ambient, bounce, sky, tint, water, haze, pale) {
  return {
    name,
    el: elevation,
    sun,
    amb: ambient,
    bnc: bounce,
    sky,
    disc: [times(sky[8], 1.75), times(sky[8], 2.2)],
    far: [
      multiply(GFAR, [ambient[0] / GAMB[0], ambient[1] / GAMB[1], ambient[2] / GAMB[2]]),
      mix3(times(sky[6], 1.05), sky[1], 0.12)
    ],
    tint,
    water,
    haze,
    pale: pale || [0.84, 0.6, 0.42]
  };
}
export const LOOKS = {
  /* the golden hour, the first of them, that the others are measured against */
  golden: makeLook(
    'golden',
    17.5,
    [1.45, 0.74, 0.3],
    [0.2, 0.21, 0.37],
    [0.06, 0.038, 0.026],
    [
      [0.26, 0.22, 0.42], [0.95, 0.44, 0.13], [0.09, 0.15, 0.4], [0.44, 0.22, 0.36], [0.022, 0.065, 0.21],
      [0.075, 0.07, 0.17], [0.62, 0.27, 0.26], [0.9, 0.36, 0.08], [1.5, 0.9, 0.35], [0.3, 0.11, 0.14], [1.35, 0.62, 0.2]
    ],
    [1, 1, 1],
    [0.012, 0.045, 0.065],
    0.0019
  ),
  /* a rose dawn: a peach sun, pink over mauve, soft */
  rose: makeLook(
    'rose',
    13,
    [1.34, 0.7, 0.5],
    [0.23, 0.2, 0.37],
    [0.058, 0.036, 0.032],
    [
      [0.36, 0.26, 0.44], [1.0, 0.5, 0.3], [0.13, 0.18, 0.42], [0.56, 0.3, 0.42], [0.035, 0.075, 0.23],
      [0.1, 0.075, 0.18], [0.74, 0.36, 0.38], [0.9, 0.34, 0.2], [1.5, 0.85, 0.55], [0.34, 0.12, 0.2], [1.35, 0.62, 0.4]
    ],
    [1, 0.95, 1.25],
    [0.014, 0.042, 0.068],
    0.0021
  ),
  /* a silver morning: a pale sun that stands higher, clear cool air, pearly clouds */
  silver: makeLook(
    'silver',
    25,
    [1.12, 0.9, 0.62],
    [0.19, 0.25, 0.36],
    [0.05, 0.045, 0.034],
    [
      [0.36, 0.4, 0.5], [0.95, 0.74, 0.42], [0.12, 0.24, 0.46], [0.5, 0.46, 0.46], [0.03, 0.1, 0.27], [0.13, 0.14, 0.2],
      [0.78, 0.68, 0.58], [0.8, 0.55, 0.25], [1.5, 1.2, 0.75], [0.34, 0.26, 0.2], [1.3, 1.0, 0.62]
    ],
    [0.92, 1.08, 1.3],
    [0.011, 0.05, 0.07],
    0.0016,
    [0.84, 0.74, 0.6]
  ),
  /* embers: a red sun nearly down, magenta over violet */
  ember: makeLook(
    'ember',
    9.5,
    [1.5, 0.6, 0.2],
    [0.19, 0.16, 0.35],
    [0.07, 0.034, 0.022],
    [
      [0.3, 0.17, 0.38], [1.1, 0.36, 0.09], [0.1, 0.1, 0.34], [0.56, 0.17, 0.28], [0.028, 0.04, 0.17],
      [0.085, 0.055, 0.15], [0.7, 0.22, 0.22], [1.0, 0.26, 0.05], [1.6, 0.75, 0.22], [0.34, 0.08, 0.1],
      [1.5, 0.48, 0.13]
    ],
    [1.06, 0.84, 0.8],
    [0.014, 0.036, 0.06],
    0.0022
  ),
  /* a jade evening: a lemon sun in a sea-green sky */
  jade: makeLook(
    'jade',
    15,
    [1.22, 0.86, 0.4],
    [0.15, 0.25, 0.33],
    [0.045, 0.042, 0.03],
    [
      [0.2, 0.34, 0.4], [0.95, 0.64, 0.2], [0.05, 0.2, 0.34], [0.42, 0.42, 0.32], [0.014, 0.08, 0.19],
      [0.06, 0.1, 0.14], [0.62, 0.46, 0.3], [0.85, 0.5, 0.12], [1.5, 1.05, 0.4], [0.26, 0.16, 0.1], [1.3, 0.82, 0.28]
    ],
    [0.96, 1.1, 1.05],
    [0.008, 0.052, 0.058],
    0.0018
  ),
  /* a clear afternoon: a high white sun, blue over a pale horizon, white clouds */
  azure: makeLook(
    'azure',
    36,
    [1.2, 1.06, 0.86],
    [0.2, 0.27, 0.4],
    [0.05, 0.05, 0.04],
    [
      [0.42, 0.56, 0.72], [0.8, 0.8, 0.74], [0.16, 0.34, 0.66], [0.36, 0.5, 0.74], [0.045, 0.16, 0.46],
      [0.3, 0.34, 0.42], [1.0, 0.98, 0.94], [0.5, 0.46, 0.36], [1.6, 1.5, 1.2], [0.44, 0.44, 0.46], [1.4, 1.3, 1.1]
    ],
    [0.9, 1.04, 1.2],
    [0.008, 0.055, 0.085],
    0.0013,
    [0.88, 0.88, 0.84]
  ),
  /* day at four thousand metres: thin air, so the sky goes from pale over the land to nearly black-blue overhead, the sun
     is white and hard, and the shade is blue */
  puna: makeLook(
    'puna',
    34,
    [1.4, 1.2, 0.93],
    [0.15, 0.22, 0.38],
    [0.06, 0.05, 0.035],
    [
      [0.4, 0.55, 0.72], [0.78, 0.8, 0.76], [0.07, 0.2, 0.5], [0.22, 0.38, 0.64], [0.012, 0.055, 0.24],
      [0.32, 0.36, 0.45], [1.04, 1.02, 0.98], [0.42, 0.4, 0.33], [1.65, 1.55, 1.3], [0.46, 0.46, 0.48], [1.45, 1.38, 1.2]
    ],
    [0.95, 1.02, 1.15],
    [0.008, 0.045, 0.085],
    0.0007,
    [0.9, 0.9, 0.86]
  ),
  /* high noon: a white sun far up, deep blue overhead over a pale rim, heaped white clouds with grey-blue feet; short
     shadows */
  noon: makeLook(
    'noon',
    64,
    [1.22, 1.14, 0.98],
    [0.2, 0.29, 0.46],
    [0.06, 0.058, 0.045],
    [
      [0.46, 0.6, 0.78], [0.62, 0.72, 0.8], [0.14, 0.34, 0.7], [0.22, 0.42, 0.74], [0.03, 0.13, 0.5],
      [0.34, 0.38, 0.48], [1.05, 1.04, 1.0], [0.4, 0.4, 0.36], [1.6, 1.55, 1.35], [0.5, 0.5, 0.52], [1.4, 1.36, 1.2]
    ],
    [0.9, 1.05, 1.15],
    [0.006, 0.05, 0.09],
    0.0012,
    [0.9, 0.9, 0.88]
  ),
  /* a grey day: the sky is closed. The cloud itself is the lamp: a wide soft light from above with hardly a shadow, a
     pearly brightness where the sun stands behind it, slate and lilac in the cloud's feet. The colours of the land keep
     their strength */
  grey: makeLook(
    'grey',
    38,
    [0.4, 0.385, 0.36],
    [0.42, 0.45, 0.5],
    [0.05, 0.05, 0.044],
    [
      [0.5, 0.53, 0.58], [0.8, 0.75, 0.66], [0.4, 0.43, 0.5], [0.66, 0.64, 0.6], [0.47, 0.5, 0.56], [0.2, 0.22, 0.29],
      [0.6, 0.61, 0.63], [0.34, 0.3, 0.22], [0.5, 0.46, 0.36], [0.36, 0.35, 0.37], [0.95, 0.9, 0.78]
    ],
    [0.8, 0.95, 1.1],
    [0.012, 0.04, 0.05],
    0.0026,
    [0.8, 0.8, 0.78]
  ),
  /* before the storm: a wall of slate and indigo cloud, and under its edge a low brassy sun that still lights the land
   */
  storm: makeLook(
    'storm',
    12,
    [1.5, 0.98, 0.42],
    [0.13, 0.15, 0.26],
    [0.05, 0.034, 0.024],
    [
      [0.15, 0.17, 0.27], [1.0, 0.62, 0.2], [0.07, 0.085, 0.17], [0.42, 0.3, 0.25], [0.045, 0.055, 0.12],
      [0.035, 0.04, 0.08], [0.26, 0.27, 0.34], [0.9, 0.45, 0.1], [1.5, 0.95, 0.38], [0.22, 0.12, 0.12], [1.3, 0.7, 0.28]
    ],
    [1.05, 0.9, 0.8],
    [0.01, 0.03, 0.045],
    0.002,
    [0.8, 0.62, 0.45]
  ),
  /* night: the moon is the sun of it. Silver-blue light on the land, the sky a deep blue that grows lighter and greener
     toward its rim, pale clouds; sun: the moon's light, the disc: the moon itself */
  moon: makeLook(
    'moon',
    24,
    [0.36, 0.47, 0.7],
    [0.05, 0.075, 0.15],
    [0.012, 0.016, 0.026],
    [
      [0.035, 0.07, 0.13], [0.07, 0.12, 0.2], [0.01, 0.03, 0.1], [0.025, 0.06, 0.15], [0.005, 0.016, 0.07],
      [0.012, 0.02, 0.045], [0.085, 0.115, 0.19], [0.04, 0.065, 0.12], [0.2, 0.25, 0.33], [0.04, 0.055, 0.09],
      [0.3, 0.36, 0.47]
    ],
    [0.4, 0.6, 1.1],
    [0.003, 0.012, 0.03],
    0.0017,
    [0.6, 0.55, 0.42]
  ),
  /* UNDER WATER the colours of the sky are those of the water (the order is with seaCol in brush.js), sun is the
     light as it comes through the surface, amb what the water itself gives, and the thickness of the air is how soon
     the water hides a thing. The bright shallows of a lagoon: */
  lagoon: makeLook(
    'lagoon',
    66,
    [1.3, 1.22, 0.98],
    [0.25, 0.4, 0.42],
    [0.05, 0.06, 0.045],
    [
      [0.07, 0.36, 0.44], [0.13, 0.47, 0.5], [0.03, 0.17, 0.25], [0.17, 0.56, 0.6], [0.62, 0.95, 0.9], ZERO, ZERO,
      [0.3, 0.42, 0.32], [0.5, 0.6, 0.45], ZERO, ZERO
    ],
    [1, 1, 1],
    [0.01, 0.06, 0.07],
    0.0105
  ),
  /* clear blue water over a reef */
  blue: makeLook(
    'blue',
    62,
    [1.2, 1.2, 1.1],
    [0.19, 0.31, 0.48],
    [0.04, 0.05, 0.05],
    [
      [0.03, 0.2, 0.42], [0.06, 0.28, 0.5], [0.012, 0.08, 0.22], [0.08, 0.36, 0.6], [0.42, 0.76, 0.9], ZERO, ZERO,
      [0.2, 0.35, 0.4], [0.4, 0.55, 0.55], ZERO, ZERO
    ],
    [1, 1, 1],
    [0.008, 0.05, 0.08],
    0.0085
  ),
  /* green water with gold in it, where the kelp stands */
  green: makeLook(
    'green',
    58,
    [1.3, 1.15, 0.7],
    [0.14, 0.32, 0.2],
    [0.05, 0.05, 0.03],
    [
      [0.03, 0.155, 0.125], [0.12, 0.28, 0.1], [0.015, 0.07, 0.055], [0.25, 0.44, 0.15], [0.8, 0.9, 0.42], ZERO, ZERO,
      [0.5, 0.45, 0.12], [0.7, 0.6, 0.2], ZERO, ZERO
    ],
    [1, 1, 1],
    [0.01, 0.05, 0.04],
    0.014
  ),
  /* emerald water */
  emerald: makeLook(
    'emerald',
    62,
    [1.15, 1.2, 0.9],
    [0.1, 0.34, 0.3],
    [0.04, 0.05, 0.04],
    [
      [0.014, 0.165, 0.165], [0.055, 0.27, 0.19], [0.008, 0.07, 0.075], [0.13, 0.45, 0.32], [0.55, 0.88, 0.62], ZERO, ZERO,
      [0.3, 0.45, 0.25], [0.5, 0.6, 0.35], ZERO, ZERO
    ],
    [1, 1, 1],
    [0.008, 0.055, 0.05],
    0.012
  ),
  /* the blue of the deep, far below the day */
  indigo: makeLook(
    'indigo',
    70,
    [1.0, 1.1, 1.2],
    [0.06, 0.16, 0.42],
    [0.02, 0.03, 0.05],
    [
      [0.012, 0.06, 0.2], [0.02, 0.09, 0.26], [0.004, 0.02, 0.09], [0.03, 0.14, 0.36], [0.16, 0.4, 0.68], ZERO, ZERO,
      [0.1, 0.2, 0.35], [0.2, 0.3, 0.45], ZERO, ZERO
    ],
    [1, 1, 1],
    [0.006, 0.03, 0.08],
    0.0062
  )
};
LOOKS.moon.disc = [[1, 1.08, 1.2], [1.25, 1.32, 1.45]]; /* the moon itself is brighter than the light round it */
export const SUN = [0, 1, 0],
  SUNH = [0, 0, -1],
  SUNC = [0, 0, 0],
  AMBIENT = [0, 0, 0],
  BOUNCE = [0, 0, 0];
/* the wind of the world on the easel (W.wind, wind.js): which way it blows, how hard, how much in gusts. gustAt(WIND,
   x, z, time) is the gust the brush has there at that time */
export const WIND = {az: 0, x: 1, z: 0, k: 1, v: 0, gust: 0, puff: 0, under: false};
/* shadowLength: how many times its height a shadow is long; SUNK: how much of the light comes straight from the sun (0
   under a closed sky and under water), BACK: that, for a sun that stands low (uBack in the brush) */
export let LIGHT = LOOKS.golden,
  SUNAZ = 0,
  SUNEL = 17,
  shadowLength = 3,
  SUNK = 1,
  BACK = 0;
let snowFalls = false; /* snow is falling */
/* what a highlight is lifted by, in the light's own colour: white by day, less and bluer under the moon (herbs.js,
   seabed.js; the brush has it as uGlint) */
export const GLINT = [1, 1, 1];
function mixLook(first, second, t) {
  const blend = (a, b) => mix3(a, b, t);
  return {
    sun: blend(first.sun, second.sun), amb: blend(first.amb, second.amb), bnc: blend(first.bnc, second.bnc),
    sky: first.sky.map((c, i) => blend(c, second.sky[i])), disc: first.disc.map((c, i) => blend(c, second.disc[i])),
    far: first.far.map((c, i) => blend(c, second.far[i])), tint: blend(first.tint, second.tint),
    water: blend(first.water, second.water), pale: blend(first.pale, second.pale),
    haze: lerp(first.haze, second.haze, t), el: lerp(first.el, second.el, t)
  };
}
/* under water the sky shows as the light that comes through the surface, and each is a picture of its own (step 33:
   they were a fair day a little duller, warmer or dimmer). A low sun: its light comes in at a slant (it is bent toward
   the upright: never lower than some 45 degrees), gold and less of it; the water toward the sun is gold-green, away
   from it the blue of dusk, and the deep is dark already. A grey sky: little straight light and no net of it on the
   floor, the water dull and nearly without colour, the window overhead pale and even. A night: the water is nearly
   black, what the moon lights stands silver before it, with a clear silver net, and its window is a pale pool
   overhead. look.net: how strong the net of light is against a day's */
function seaSky(look, sky) {
  const each = change => {
    look.sky = look.sky.map(change);
  };
  look.net = 1;
  if (sky.kind === 'low') {
    look.el = 47;
    look.sun = multiply(look.sun, [0.95, 0.6, 0.3]);
    look.amb = multiply(look.amb, [0.56, 0.62, 0.84]);
    each((colour, i) =>
      i === 4
        ? multiply(colour, [1.1, 0.74, 0.42])
        : i === 7 || i === 8
          ? multiply(colour, [2.4, 1.35, 0.5])
          : i === 1
            ? multiply(colour, [2.5, 0.95, 0.45])
            : i === 0
              ? multiply(colour, [0.52, 0.4, 0.74])
              : i === 2
                ? multiply(colour, [0.5, 0.42, 0.62])
                : multiply(colour, [0.9, 0.58, 0.7])
    );
    look.net = 0.85;
  } else if (sky.kind === 'grey') {
    const dull = (colour, amount) => mix3(colour, [luma(colour), luma(colour), luma(colour)], amount);
    look.sun = times(dull(look.sun, 0.45), 0.5);
    look.amb = times(dull(look.amb, 0.3), 0.92);
    each((colour, i) =>
      i === 4
        ? times(dull(colour, 0.85), 0.6)
        : i === 7 || i === 8
          ? times(dull(colour, 0.8), 0.06)
          : times(dull(colour, 0.34), i === 2 ? 0.45 : i === 3 ? 0.95 : 0.7)
    );
    look.net = 0.05;
  } else if (sky.kind === 'night') {
    const moonLight = lerp(0.7, 1, sky.moon.lit);
    /* the moon stands where it stands over land, and its light is bent as the low sun's is: its pool hangs not
       overhead but on one side, and an eye that looks level sees the water there grow lighter upward */
    look.el = 48;
    look.sun = multiply(look.sun, times([0.2, 0.29, 0.46], moonLight));
    look.amb = multiply(look.amb, [0.045, 0.085, 0.2]);
    look.bnc = multiply(look.bnc, [0.07, 0.12, 0.26]);
    each((colour, i) =>
      i === 4
        ? multiply(colour, times([0.3, 0.42, 0.62], moonLight))
        : i === 7 || i === 8
          ? multiply(colour, times([0.55, 0.7, 0.9], moonLight))
          : i === 3
            ? multiply(colour, [0.06, 0.11, 0.25])
            : multiply(colour, [0.03, 0.06, 0.16])
    );
    look.pale = multiply(look.pale, [0.2, 0.3, 0.45]);
    look.net = 1.5;
  }
}
/* how high over the water three quarters of the world's land lie, in the part of the map the eye goes over */
function landHigh() {
  const heights = [],
    span = (W.reach || 110) * 1.6;
  for (let j = 0; j < 28; j++)
    for (let i = 0; i < 28; i++) {
      const height = heightAt((i / 27 - 0.5) * span, (j / 27 - 0.5) * span) - SEA;
      if (height > 0.3) heights.push(height);
    }
  heights.sort((a, b) => a - b);
  return heights.length ? heights[Math.floor(heights.length * 0.75)] : 0;
}
/* given: the light of this moment, in a day that passes (dayLight, below): its look, where it stands and what the sky
   has then. Without it, the light the world has of its seed */
function windowIn(look) {
  const depthFade = Math.exp(-Math.max(SURF - W.hill - 12, 0) * attenuation * 1.1);
  look.sky = look.sky.map((colour, i) =>
    i === 4
      ? mix3(times(look.sky[3], 1.25), colour, depthFade)
      : i === 7 || i === 8
        ? times(colour, depthFade)
        : colour
  );
}
/* where snow falls the sky is one closed grey: it falls between the eye and wherever the sun may stand, and the cream
   that a grey day has on that side lay along the foot of the sky and on the far land as a yellow stain */
function snowedIn(look, sky, under = UNDER) {
  const shut = under ? 0 : 0.85 * smooth(0, 0.3, sky.snow || 0);
  if (!shut) return look;
  const colours = look.sky,
    like = {1: colours[0], 3: colours[2], 9: colours[5], 10: colours[6]};
  return {
    ...look, far: [look.far[0], mix3(look.far[1], look.far[0], shut * 0.6)],
    sky: colours.map((colour, i) =>
      like[i] ? mix3(colour, like[i], shut) : i === 7 || i === 8 ? times(colour, 1 - 0.7 * shut) : colour
    )
  };
}
/* the palette of a world that is not on the easel yet (lightOf in world.js), as near as its colours need it */
export function lookOf({light, sky, under}) {
  const look = snowedIn(mixLook(LOOKS[light.a] || LOOKS.golden, LOOKS[light.b] || LOOKS.golden, light.t), sky, under);
  if (under) seaSky(look, sky);
  return look;
}
function setLight(given) {
  const worldLight = given ? given.light : lightAs || W.light,
    sky = given ? given.sky : W.sky || {},
    lookA = LOOKS[worldLight.a] || LOOKS.golden,
    lookB = LOOKS[worldLight.b] || lookA,
    look = (LIGHT = snowedIn(given && !lightAs ? given.look : mixLook(lookA, lookB, worldLight.t), sky));
  if (UNDER && !given) seaSky(look, sky);
  /* under the sea of a reef round the land: the water has no more light than there is over it. At night a lagoon in
     its own light shone */
  if (lightAs && lightAs.dim < 1) {
    for (const key of ['sun', 'amb', 'bnc', 'water']) look[key] = times(look[key], lightAs.dim);
    for (const key of ['sky', 'far']) look[key] = look[key].map(colour => times(colour, lightAs.dim));
    /* with no light from any side there is none in this water either (day.js) */
    if (given) {
      const middle = mix3(look.sky[0], look.sky[1], 0.4);
      look.sun = times(look.sun, given.direct);
      look.sky = look.sky.map((colour, i) =>
        i < 2 ? mix3(middle, colour, given.direct) : i === 7 || i === 8 ? times(colour, given.direct) : colour
      );
    }
  }
  /* a thin moon gives less light than a full one, and leaves the sky darker */
  else if (sky.moon && !given) {
    const lightFactor = lerp(0.62, 1, sky.moon.lit),
      skyFactor = lerp(0.8, 1, sky.moon.lit);
    look.sun = times(look.sun, lightFactor);
    look.amb = times(look.amb, skyFactor);
    look.sky = look.sky.map((colour, i) => (i === 8 ? colour : times(colour, skyFactor)));
    look.far = look.far.map(colour => times(colour, skyFactor));
  }
  SUNEL = given ? given.el : clamp(look.el + worldLight.el, 7.5, worldLight.top || 90);
  SUNAZ = worldLight.az;
  const elevation = (SUNEL * Math.PI) / 180,
    cosElevation = Math.cos(elevation),
    sunDir = [Math.sin(SUNAZ) * cosElevation, Math.sin(elevation), -Math.cos(SUNAZ) * cosElevation];
  for (let i = 0; i < 3; i++) {
    SUN[i] = sunDir[i];
    SUNC[i] = look.sun[i];
    AMBIENT[i] = look.amb[i];
    BOUNCE[i] = look.bnc[i];
  }
  const horizontalLen = Math.hypot(sunDir[0], sunDir[2]);
  SUNH[0] = sunDir[0] / horizontalLen;
  SUNH[1] = 0;
  SUNH[2] = sunDir[2] / horizontalLen;
  shadowLength = elevation > 0.01 ? Math.min(1 / Math.tan(elevation), 4.2) : 4.2;
  /* under water, how deep the eye is decides how bright the window overhead still is */
  if (UNDER && !(given && !lightAs)) windowIn(look);
  uniforms.uSun.value.set(sunDir[0], sunDir[1], sunDir[2]);
  uniforms.uTint.value.set(look.tint[0], look.tint[1], look.tint[2]);
  look.sky.forEach((colour, i) => uniforms.uSky.value.set(colour, i * 3));
  uniforms.uPale.value.set(look.pale[0] * look.tint[0], look.pale[1] * look.tint[1], look.pale[2] * look.tint[2]);
  uniforms.uHaze.value = look.haze * (sky.thick || 1);
  uniforms.uCloud.value = worldLight.cloud + (W.biomeDef.clouds || 0);
  uniforms.uGlow.value = 0.45;
  if (W.rolling) setStormlight(uniforms, W, look, !!given);
  Object.assign(WIND, W.wind);
  uniforms.uWind.value = WIND.k;
  uniforms.uGale.value.set(WIND.x, WIND.z, 0, WIND.gust);
  uniforms.uPuff.value = WIND.puff;
  uniforms.uSwell.value.set(W.swell.x, W.swell.z);
  /* the shadows of clouds on the land. Under a closed sky the light is the cloud's already: what drifts over the land
     then is a little lighter and darker, no more. Under water: how strong the net of light on the floor is */
  {
    const shut = smooth(-0.1, -0.24, worldLight.cloud);
    /* before a storm the sun stands in the open part of the sky and the cloud is the bank, far off: its shade lies on
       the far land (bankSh in the brush), and over the near land few shadows drift. With the shadows of a sky that
       heavy all over it, a wood seen from above was dark, and the lit land that makes the picture was missing (world
       11, step 33) */
    uniforms.uCloudS.value =
      given && !UNDER
        ? lerp(lerp(worldLight.cloud, 0, shut), 0.1, sky.storm)
        : sky.kind === 'storm' && !UNDER
          ? 0.1
          : lerp(worldLight.cloud, 0, shut);
    SUNK = UNDER ? 0 : smooth(0.5, 0.72, luma(look.sun) / (luma(look.sun) + luma(look.amb) + 1e-6)) * (1 - shut);
    brassy = sky.kind === 'storm' && !given && !UNDER ? 1 : 0;
    uniforms.uBack.value = BACK = SUNK * (1 - smooth(20, 52, SUNEL));
    uniforms.uShadow.value = UNDER
      ? 0.7 * Math.exp(-Math.max(SURF - W.hill - 4, 0) * attenuation * 1.3) * (look.net === undefined ? 1 : look.net)
      : lerp(lerp(0.85, 0.35, smooth(-0.07, 0.1, worldLight.cloud)), 0.2, shut);
    /* a high open land where the shadows of clouds make the picture (shade, of its region): more of them, wider, deeper
       and violet, as the thin air scatters little light into them */
    const shade = (UNDER ? 0 : W.biomeDef.shade || 0) * (1 - shut);
    uniforms.uShadow.value = lerp(uniforms.uShadow.value, 0.95, shade);
    uniforms.uCloudS.value = lerp(uniforms.uCloudS.value, -0.03, shade);
    uniforms.uShade.value.set(lerp(0.58, 0.42, shade), lerp(0.64, 0.45, shade), lerp(0.78, 0.68, shade), lerp(1, 0.62, shade));
  }
  /* the weather, for the brush: the bank of a storm or of far rain, mist in the low ground, falling snow; and the glint
     of wet paint, which is the light's own */
  {
    const bank = sky.bank,
      mist = sky.mist || 0,
      /* a forest that breathes (breath, of its region): its mist reaches up among the crowns and lies in banks */
      breath = W.biomeDef.breath,
      R = mkRng(W.seed * 29 + 3),
      snowDrift =
        (0.18 + 0.3 * R()) * Math.min(WIND.k, 1.2); /* snowDrift: how fast the falling snow drifts with the wind */
    if (bank && !UNDER)
      uniforms.uBank.value.set(
        Math.sin(bank.az), -Math.cos(bank.az), bank.amt, bank.wide > 3 ? -2 : Math.cos(bank.wide)
      ); /* wider than 3: all round */
    else uniforms.uBank.value.set(1, 0, 0, 0);
    /* the mist reaches as high as the land it lies on: over land that stands well above its water (the foothills of
       world 12) mist of a few units lay under everything the eye looks at. And a low sun is drawn out into a path on
       the water as the moon is */
    uniforms.uMist.value.set(
      UNDER ? 0 : mist * 0.042 * (breath ? breath.thick : 1),
      (mist > 0 || given) && !UNDER
        ? breath
          ? breath.high + 0.3 * (given ? given.high : landHigh())
          : Math.max(sky.mistH, (given ? given.high : landHigh()) + 0.4 * sky.mistH)
        : 4,
      UNDER ? 0 : Math.min(1, mist * 0.95),
      UNDER
        ? 0
        : (given ? given.swap : sky.moon)
          ? 0.8 * (given ? given.moonlit : 1)
          : -0.8 * smooth(17, 9, SUNEL) * SUNK
    );
    if (!given) {
      weather(!UNDER && mist > 0);
      inBanks(!UNDER && mist > 0 && !!breath);
    }
    uniforms.uSnow.value.set(WIND.x * snowDrift, WIND.z * snowDrift, UNDER ? 0 : sky.snow || 0, 1);
    snowFalls = !UNDER && sky.snow > 0;
    const light = luma(look.sun) + luma(look.amb),
      both = add(look.sun, look.amb),
      glintLevel = 0.1 * Math.min(1, light),
      whiteness = clamp((1 - light) * 2, 0, 1),
      bothLum = luma(both) || 1;
    for (let i = 0; i < 3; i++) GLINT[i] = glintLevel * 10 * lerp(1, both[i] / bothLum, whiteness);
    uniforms.uGlint.value.set(GLINT[0] * 0.1, GLINT[1] * 0.1, GLINT[2] * 0.1);
    /* a flake in the air has the light of the whole sky on it: a little lighter than the snow that lies */
    const flake = lit(SNOW, [SUN[0] * 0.5, 0.87, SUN[2] * 0.5], 1, SEA + 10, 1.12);
    uniforms.uFlake.value.set(flake[0], flake[1], flake[2]);
  }
  /* the water: its own colour (the look's, or the world's where it has one, seen by this light: GLINT), and the light
     that is in it over the shallows */
  const waterColour = W.ground.water ? mix3(look.water, multiply(W.ground.water, GLINT), 0.7) : look.water,
    skyColours = look.sky,
    brightest = Math.max(waterColour[0], waterColour[1], waterColour[2]),
    absorb = waterColour.map(v => 0.22 + (0.78 * v) / brightest);
  const skyGlow = multiply(
      add(
        times(skyColours[4], 0.5),
        add(
          times(skyColours[2], 0.2),
          add(times(skyColours[3], 0.12), add(times(skyColours[1], 0.06), times(skyColours[0], 0.12)))
        )
      ),
      absorb
    ),
    lightIn = addScaled(times(waterColour, 4), skyGlow, 1.2),
    level = luma(lightIn),
    contrast = 1.4 + 0.6 * (1 - smooth(0.3, 0.75, 1 - Math.min(...lightIn) / Math.max(...lightIn)));
  {
    const upNormal = [0, 1, 0],
      snowLit = lit(SNOW, upNormal, 1, SEA + 0.1, 0.97),
      iceLit = lit([0.36, 0.44, 0.5], upNormal, 1, SEA);
    uniforms.uIce.value = UNDER ? 0 : W.ice || 0;
    uniforms.uSurf.value = W.lagoon ? (W.ground.own < 0 || W.biomeDef.oasis ? 0 : 0.1) : W.biomeDef.still ? (W.biomeDef.still > 1 ? 0 : 0.03) : W.biomeDef.creeks ? 0.12 : 1; /* no surf runs up a
      creek, nor over a salt lake, nor on still water (still) */
    if (W.pool) uniforms.uStill.value.set(W.pool.x, W.pool.z, W.pool.r * W.pool.long * 1.3);
    else uniforms.uStill.value.set(1e6, 1e6, 1);
    /* where the wind scours, it keeps the ice bare as well: dark, with little snow on it */
    const onIce = W.biomeDef.scour ? mix3(snowLit, iceLit, 0.35) : snowLit,
      ice = W.biomeDef.scour ? times(iceLit, 0.62) : iceLit;
    uniforms.uIceS.value.set(onIce[0], onIce[1], onIce[2]);
    uniforms.uIceB.value.set(ice[0], ice[1], ice[2]);
  }
  /* the light on the surface seen from below: in a world under water, and under the ice of a sea the eye dives into (roof),
     where only the set of the water has it (setLights) */
  if (!lightAs || (W.reef && W.reef.sea.roof)) lightWater(W, look, sky.kind, lightAs ? SEA - 0.4 : SURF, UNDER);
  uniforms.uWaterC.value.set(waterColour[0], waterColour[1], waterColour[2]);
  {
    const brine = W.ground.brine ? lit(W.ground.brine, [0, 1, 0], 1, SEA, 1) : ZERO;
    /* number by number: in a day that passes a lit colour has a fourth (tagOf), and that is not for the share here */
    uniforms.uBrine.value.set(brine[0], brine[1], brine[2], UNDER ? 0 : W.ground.own || 0);
  }
  if (W.ground.shoal && !UNDER) uniforms.uLit.value.set(...lit(W.ground.shoal, [0, 1, 0], 1, SEA, 1)); /* the shallows of a coloured lake */
  else uniforms.uLit.value.set(...lightIn.map(v => Math.max(0.004, level + (v - level) * contrast)));
}
/* the light of a world; and of a reef with land on it both lights: the water's first (the clear water of a lagoon,
   under this world's sky and sun), kept as what it gives the brush, then the land's, which stays: everything is
   painted in that. Only what differs between the two is kept, and put back as the eye goes through the surface */
function setLights(given) {
  DIVED = false;
  SUNKEN = 0;
  lightSets = null;
  uniforms.uTop.value = 1e9;
  if (!W.reef) return setLight(given);
  const keep = () => {
    const kept = {};
    for (const key in uniforms) {
      const value = uniforms[key].value;
      if (typeof value === 'number') kept[key] = value;
      else if (value && !value.isTexture && value.clone && value.equals) kept[key] = value.clone();
      else if (value && value.BYTES_PER_ELEMENT) kept[key] = value.slice();
    }
    return kept;
  };
  const same = (a, b) => (typeof a === 'number' ? a === b : a.equals ? a.equals(b) : a.every((v, i) => v === b[i]));
  setLight(given);
  const dim = clamp((luma(LIGHT.sun) + luma(LIGHT.amb)) / DAYLIGHT, 0.02, 1);
  UNDER = true;
  const sea = {...WATER, ...W.reef.sea.water};
  lightAs = {...W.light, a: sea.a, b: sea.b, t: sea.t, dim};
  if (!given) setLight();
  else
    setLight({
      ...given, light: {...given.light, a: sea.a, b: sea.b, t: sea.t},
      el: lerp(underWater(given.el), waterHeight, given.own)
    });
  if (!given) waterHeight = SUNEL;
  const water = keep();
  water.uHaze *= sea.haze; /* far corals go into the blue */
  UNDER = false;
  lightAs = null;
  setLight(given);
  const air = keep();
  for (const key in air)
    if (same(air[key], water[key])) {
      delete air[key];
      delete water[key];
    }
  air.uUnder = 0;
  water.uUnder = 1;
  lightSets = [air, water];
  uniforms.uTop.value = SEA + 0.02;
}
/* how hazy the water under the sea of a reef is, for an eye that is still in the air and plans a look under it */
export const hazeUnder = () => (lightSets && lightSets[1].uHaze) || uniforms.uHaze.value;
/* the brush is given the light of the air (0) or of the water (1) */
function lightOf(under) {
  const set = lightSets[under ? 1 : 0];
  for (const key in set) {
    const value = set[key],
      uniform = uniforms[key];
    if (typeof value === 'number') uniform.value = value;
    else if (value.equals) uniform.value.copy(value);
    else uniform.value.set(value);
  }
}
/* A DAY THAT PASSES (step 59; off unless it is asked for: letDayPass, main.js). day: the day of the world on the easel
   (day.js), or null. The world is painted in the light it opens with, and whatever stands still keeps that paint (LIT0
   in brush.js: home); every frame has a light of its own (passDay), which the brush gives that paint, and in which the
   animals are painted. So the variables of the light (SUN, LIGHT and the rest) hold the light of now, and go back to
   the first only while something that stands still is painted (atHome) */
export let day = null;
export let dayAhead = 0 /* so much later in its day than it has been open: for looking at an hour */;
let dayAsked = false,
  home = null,
  palette = null,
  drift = null /* the weather that drifts (day.js) */,
  waterHeight = 0,
  landTop = 0,
  isHome = false;
export let hourNow = null /* the hour of hours.js, in a day that passes */,
  isEvening = false /* the sun goes down, not up */,
  hourWords = '',
  skyNow = null /* what W.sky says, as it is now */;
export const letDayPass = on => {
  dayAsked = on;
};
export const moveDay = seconds => {
  dayAhead += seconds;
};
/* the hour and the weather (hours.js) there will be or were at a moment, in seconds after the world opened: for what is
   laid out ahead (timely.js). Only in a day that passes */
export function whenAt(time) {
  const since = time + dayAhead,
    at = dayAt(day, since);
  return {
    hour: at.own > 0.5 ? W.when.hour : hourOf(at.sun), weather: whenOf(drift.at(since, at).kind).weather
  };
}
const holdLight = () => ({
  LIGHT, SUNAZ, SUNEL, shadowLength, SUNK, BACK, sets: [SUN, SUNH, SUNC, AMBIENT, BOUNCE, GLINT].map(set => set.slice())
});
function putLight(held) {
  ({LIGHT, SUNAZ, SUNEL, shadowLength, SUNK, BACK} = held);
  [SUN, SUNH, SUNC, AMBIENT, BOUNCE, GLINT].forEach((set, k) => {
    for (let i = 0; i < 3; i++) set[i] = held.sets[k][i];
  });
}
/* what is painted once while the day goes on is painted in the light the world opened with */
export function atHome(paint) {
  if (!day || isHome) return paint();
  const now = holdLight();
  putLight(home);
  isHome = true;
  const painted = paint();
  putLight(now);
  isHome = false;
  return painted;
}
const lampsOf = uniform => {
  [SUN, SUNC, AMBIENT, BOUNCE].forEach((set, k) => uniform.value.set(set, k * 3));
};
/* the light has been set for the world as it opens (setLights): from here its day goes on */
function beginDay() {
  day = skyNow = null;
  dayAhead = 0;
  hourNow = null;
  isHome = false;
  if (dayAsked) day = dayOf(W, UNDER ? 30 : SUNEL, SUNAZ);
  passing(!!day);
  if (!day) return;
  home = holdLight();
  landTop = landHigh();
  /* the water of a world under water under each kind of sky, as setLight makes it */
  const sea = kind => {
    const look = mixLook(LOOKS[W.light.a], LOOKS[W.light.b] || LOOKS[W.light.a], W.light.t);
    seaSky(look, {kind, moon: day.moon});
    windowIn(look);
    return look;
  };
  palette = palettes(LOOKS, LIGHT, day, {under: UNDER, sea});
  drift = weatherOf(W, day);
  weather(drift.mists);
  skyNow = drift.at(0, dayAt(day, 0));
  lampsOf(uniforms.uLit0);
  lampsOf(uniforms.uLit1);
  uniforms.uDeep.value.set(SURF, attenuation, bedFall);
}
/* the light of this moment */
function passDay(time) {
  const since = time - startTime + dayAhead,
    at = dayAt(day, since),
    sky = (skyNow = drift.at(since, at)),
    {look, moonlit, straight, az, el} = lightAt(palette, at, sky, {under: UNDER, night: day.night}),
    given = {
      look, light: {...W.light, az, cloud: sky.cloud}, el: UNDER ? lerp(el, home.SUNEL, at.own) : el, sky,
      swap: at.swap, moonlit,
      direct: at.swap ? moonlit : straight, high: landTop, own: at.own
    };
  setLights(given);
  hourNow = at.own > 0.5 ? W.when.hour : hourOf(at.sun);
  isEvening = at.morning < 0.5;
  hourWords = wordsAt(W, day, at, sky);
  lampsOf(uniforms.uLit1);
  shadeNow(since);
  const open = smooth(-0.25, -0.205, given.light.cloud) /* a closed sky hides its sun and its moon */;
  uniforms.uCast.value.set(shadowLength, throws(look));
  wayTo(at.moon, at.moonAz, MOON);
  uniforms.uMoon.value.set(MOON[0], MOON[1], MOON[2]);
  uniforms.uStars.value = smooth(-6, -14, at.sun);
  uniforms.uNight.value = day.night ? 0 : smooth(-1, -15, at.sun);
  uniforms.uHeaven.value.set(...day.pole, day.opens - at.turn);
  uniforms.uFar.value.set(look.far[0], 0);
  uniforms.uFar.value.set(look.far[1], 3);
  uniforms.uVeils.value = sky.veils;
  if (sky.rain && !UNDER && rainOf !== sky.spell) {
    rainOf = sky.spell;
    hangRain(sky);
  }
  renewSky(time - startTime);
  if (!UNDER)
    layDiscs(
      open * smooth(-4, -1.5, at.sun), open * (1 - sky.storm) * smooth(3, -7, at.sun) * smooth(-3, 0, at.moon)
    );
}
const MOON = [0, -1, 0];

/* THE SHADE OF THE HILLS goes round with the sun. Every SHADE_EVERY seconds it has been reckoned anew, for the moment it
   will be used at, a little in each frame before; between two of them the brush goes from the one to the other. maps:
   by the count of such times, [the hills, the hills with the shadows of what grows], 0 to 255 */
const SHADE_EVERY = 4,
  SHADE_DONE = 0.7 /* the share of that time in which the next one is made, evenly, so that no frame has it all to do */,
  SHADOWS_AT_ONCE = 40,
  shadeTexture = () => {
    const texture = new THREE.DataTexture(new Uint8Array(GRID * GRID * 4), GRID, GRID);
    texture.magFilter = texture.minFilter = THREE.LinearFilter;
    return texture;
  };
uniforms.tShade.value = shadeTexture();
uniforms.tShade2.value = shadeTexture();
let maps = new Map(),
  baking = null,
  bakingFor = 0,
  baked = 0 /* the steps of it that are done: a row of the map, or some shadows */,
  shadesAt = -1,
  shadeMix = 0,
  throwing = [];
function* bake(count) {
  const hills = new Uint8Array(GRID * GRID),
    all = new Uint8Array(GRID * GRID),
    at = dayAt(day, count * SHADE_EVERY),
    height = at.swap ? at.moon : at.sun,
    way = wayTo(
      UNDER ? lerp(underWater(height), home.SUNEL, at.own) : Math.max(height, 0.5), at.swap ? at.moonAz : at.sunAz
    ),
    cell = MAP / (GRID - 1),
    heights = W.h;
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const k = j * GRID + i;
      hills[k] =
        heights[k] < SEA - 3 ? 255 : Math.round(255 * sunVis(i * cell - HALF, heights[k] + 0.4, j * cell - HALF, way));
    }
    yield;
  }
  /* what grows throws its shadow as it does on the ground (shades in flora.js: the same sum) */
  all.set(hills);
  const long = Math.min(way[1] > 0.01 ? Math.hypot(way[0], way[2]) / way[1] : 9, 4.2),
    flat = Math.hypot(way[0], way[2]) || 1,
    ax = -way[0] / flat,
    az = -way[2] / flat;
  let done = 0;
  for (const [x, z, tall, longest, half, depth] of throwing) {
    if (!(++done % SHADOWS_AT_ONCE)) yield;
    const length = Math.min(tall * long, longest),
      span = length * 1.12,
      x0 = x - ax * length * 0.12,
      z0 = z - az * length * 0.12,
      x1 = x0 + ax * span,
      z1 = z0 + az * span,
      from = (v, r) => Math.max(0, Math.ceil((v - r + HALF) / cell)),
      to = (v, r) => Math.min(GRID - 1, Math.floor((v + r + HALF) / cell)),
      iTo = to(Math.max(x0, x1), half),
      jTo = to(Math.max(z0, z1), half);
    for (let j = from(Math.min(z0, z1), half); j <= jTo; j++)
      for (let i = from(Math.min(x0, x1), half); i <= iTo; i++) {
        const dx = i * cell - HALF - x0,
          dz = j * cell - HALF - z0,
          t = (dx * ax + dz * az) / span,
          u = (dx * az - dz * ax) / half;
        if (t <= 0 || t >= 1 || u <= -1 || u >= 1) continue;
        const deep = (1 - u * u) * Math.sin(Math.PI * t);
        all[j * GRID + i] *= 1 - 0.6 * deep * deep * depth;
      }
  }
  maps.set(count, [hills, all]);
}
function shadeMap(count) {
  if (maps.has(count)) return maps.get(count);
  if (bakingFor !== count || !baking) {
    bakingFor = count;
    baking = bake(count);
  }
  for (const _ of baking);
  baking = null;
  return maps.get(count);
}
function beginShades() {
  maps = new Map();
  baking = null;
  shadesAt = -1;
  shadeMix = 0;
  if (!day) return;
  throwing = hooks.throwing ? hooks.throwing() : [];
  const first = shadeMap(0);
  for (let i = 0; i < GRID * GRID; i++) {
    uniforms.tShade.value.image.data[i * 4] = Math.round(sunShade[i] * 255);
    uniforms.tShade2.value.image.data[i * 4] = first[1][i];
  }
}
function shadeNow(since) {
  const count = Math.floor(since / SHADE_EVERY);
  if (count !== shadesAt) {
    const now = shadeMap(count),
      next = shadeMap(count + 1);
    [uniforms.tShade.value, uniforms.tShade2.value].forEach((texture, k) => {
      const data = texture.image.data,
        a = now[k],
        b = next[k];
      for (let i = 0; i < a.length; i++) {
        data[i * 4 + 1] = a[i];
        data[i * 4 + 2] = b[i];
      }
      texture.needsUpdate = true;
    });
    for (const old of maps.keys()) if (old < count || old > count + 2) maps.delete(old);
    shadesAt = count;
  }
  uniforms.uShadeAt.value = shadeMix = since / SHADE_EVERY - count;
  if (!maps.has(count + 2)) {
    if (!baking || bakingFor !== count + 2) {
      bakingFor = count + 2;
      baking = bake(count + 2);
      baked = 0;
    }
    const due = (GRID + throwing.length / SHADOWS_AT_ONCE + 1) * (shadeMix / SHADE_DONE);
    for (; baked < due; baked++)
      if (baking.next().done) {
        baking = null;
        break;
      }
  }
}

/* THE GROUND PAST THE MAP, AS THE SHADE READS IT. On the map the height of a place is read from a grid (W.h). Past it,
   among dunes, it is looked for under every crest that reaches the place (dunes.near), and sunVis asks for it at up to
   26 places for each place it is asked at: two million times for one world, most of the eight seconds it took to make.
   So there sunVis reads a grid as well. A corner of it is asked of the ground the first time it is read, so that only
   what lies toward the sun of a place that was asked for is ever filled. cell, half: how wide a cell of it is, and
   how far from the middle it reaches; past that, and on the map, the ground itself answers as before */
const groundGrid = (cell, half) => {
  const across = Math.round((2 * half) / cell) + 1;
  let heights = null;
  const corner = k => {
    let height = heights[k];
    /* not read before: what is no number is not equal to itself */
    if (height !== height)
      height = heights[k] = groundAt(W, (k % across) * cell - half, Math.floor(k / across) * cell - half);
    return height;
  };
  return {
    empty() {
      heights = heights || new Float32Array(across * across);
      heights.fill(NaN);
    },
    at(x, z) {
      const off = Math.max(Math.abs(x), Math.abs(z));
      if (off <= HALF || off >= half) return groundAt(W, x, z);
      const fx = (x + half) / cell,
        fz = (z + half) / cell,
        i = fx | 0,
        j = fz | 0,
        u = fx - i,
        v = fz - j,
        k = j * across + i;
      return (
        (corner(k) * (1 - u) + corner(k + 1) * u) * (1 - v) +
        (corner(k + across) * (1 - u) + corner(k + across + 1) * u) * v
      );
    }
  };
};
/* Two of them, by where the place lies that asks. Round the map the shade is laid place beside place (the tone under
   the strokes, the net of sands.js), and the places share their corners: a fine grid, of cells half as wide as the
   net of the tone, so that each place of that net is a corner of it. The far dunes are asked for at a place here and
   a place there, for strokes of tens of metres: a coarse grid.
   The first steps of sunVis are shorter than a cell, and tell the side under a crest from the crest itself: they ask
   the ground as before (TRUE_STEPS: how many, for a place by the fine grid and for one by the coarse).
   Measured 2026-12-25 on worlds 358, 66 and 167, against the ground itself: of the places a stroke takes its light
   from, one or two in a hundred get more than a twentieth more or less of the sun, nearly all of them at the edge of
   a shadow; a world is made in half the time.
   SHADE_NEAR: as far from the middle as a place reads the fine grid; sunVis looks 407 m past a place */
const SHADE_NEAR = 456,
  nearGround = groundGrid(3, SHADE_NEAR + 408),
  farGround = groundGrid(8, 1920),
  TRUE_STEPS = [2, 3];
let shadeGrids = false; /* whether this world reads them: one whose ground past the map is dear to ask for */
function beginShadeGrids() {
  shadeGrids = !!W.dunes;
  if (!shadeGrids) return;
  nearGround.empty();
  farGround.empty();
}

/* how much of the sun a place gets past the hills between */
const sunShade = new Float32Array(GRID * GRID);
export function sunVis(x, y, z, way = SUN) {
  const far = Math.max(Math.abs(x), Math.abs(z)) > SHADE_NEAR,
    grid = far ? farGround : nearGround,
    trueSteps = shadeGrids ? TRUE_STEPS[far ? 1 : 0] : 26;
  let visible = 1;
  for (let k = 1; k <= 26; k++) {
    const reach = k * k * 0.6 + 1.5,
      px = x + way[0] * reach,
      pz = z + way[2] * reach,
      ground = k <= trueSteps ? heightAt(px, pz) : grid.at(px, pz),
      rayY = y + way[1] * reach;
    visible = Math.min(visible, clamp((rayY - ground) / (reach * 0.045) + 0.55, 0, 1));
    if (visible <= 0) return 0;
  }
  return W.stacks ? visible * W.stacks.sun(x, y, z, way) : visible; /* and past the towers of rock */
}
function bakeShade() {
  const cell = MAP / (GRID - 1),
    heights = W.h;
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = i * cell - HALF,
        z = j * cell - HALF;
      sunShade[j * GRID + i] = heights[j * GRID + i] < SEA - 3 ? 1 : sunVis(x, heights[j * GRID + i] + 0.4, z);
    }
}
export function shadeAt(x, z) {
  const fx = clamp((x / MAP + 0.5) * (GRID - 1), 0, GRID - 1.001),
    fz = clamp((z / MAP + 0.5) * (GRID - 1), 0, GRID - 1.001),
    i = fx | 0,
    j = fz | 0,
    u = fx - i,
    v = fz - j,
    cell = j * GRID + i;
  if (day && !isHome && shadesAt >= 0) {
    const of = map =>
        (map[cell] * (1 - u) + map[cell + 1] * u) * (1 - v) +
        (map[cell + GRID] * (1 - u) + map[cell + GRID + 1] * u) * v,
      now = maps.get(shadesAt)[0],
      next = maps.get(shadesAt + 1)[0];
    return (of(now) * (1 - shadeMix) + of(next) * shadeMix) / 255;
  }
  return (
    (sunShade[cell] * (1 - u) + sunShade[cell + 1] * u) * (1 - v) +
    (sunShade[cell + GRID] * (1 - u) + sunShade[cell + GRID + 1] * u) * v
  );
}
/* Paint for a surface: its own colour under this light. Light wraps a little round the form. Under water the
   sun is spread and filtered: no hard shade, less red, dimmer with depth. */
const lightValue = [0, 0, 0];
/* what lives on a reef round the land is lit for an eye that is under the water with it (reefLight 1), for one in the
   air as the bed is (0), or some of each while the eye goes through. The light of the bed is that of a thing seen from
   far above, without its red and with hardly a lit and a shaded side: among the corals it made one flat green of them.
   The corals are painted once, so they are painted in the light of the water, and the brush takes it from them again
   while the eye is in the air (SUNK in brush.js) */
let reefLight = 0;
export const lightReef = share => {
  reefLight = W.reef ? share : 0;
};
function lightOn(nx, ny, nz, vis, y) {
  let direct = Math.max((nx * SUN[0] + ny * SUN[1] + nz * SUN[2] + 0.38) / 1.38, 0);
  const up = 0.5 + 0.5 * ny;
  /* in an underwater world: the day from above, spread wide, the red of it gone first on the way down */
  if (UNDER) {
    const depthFade = Math.exp(-Math.max(SURF - y, 0) * attenuation),
      depthFadeRoot = Math.sqrt(depthFade);
    direct *= 0.4 + 0.6 * vis;
    lightValue[0] = SUNC[0] * direct * depthFade * depthFadeRoot + AMBIENT[0] * up * depthFade + BOUNCE[0] * depthFade;
    lightValue[1] = SUNC[1] * direct * depthFade + AMBIENT[1] * up * depthFadeRoot + BOUNCE[1] * depthFadeRoot;
    lightValue[2] = SUNC[2] * direct * depthFadeRoot + AMBIENT[2] * up * depthFadeRoot + BOUNCE[2] * depthFadeRoot;
    return;
  }
  const straight = direct * (0.5 + 0.5 * vis),
    /* a frozen shore: what shows of the bed there, between the snow and the ice, is not seen through water */
    drowned = y < (W.biomeDef.shallow ? SEA - 9 : W.ice ? SEA - 0.3 : SEA); /* nor a salt lake a man can wade through */
  direct *= drowned ? 0.6 + 0.4 * vis : vis;
  if (drowned) {
    /* how fast the light goes out on the way down: a sea whose shelf lies deep may have its own (fall, in nature.js) */
    const fallOff = Math.exp(-(SEA - y) * bedFall),
      soft = 0.45 + 0.55 * fallOff;
    direct = (direct * 0.4 + 0.3) * fallOff;
    lightValue[0] = SUNC[0] * direct * 0.55 + AMBIENT[0] * 0.5 * soft;
    lightValue[1] = SUNC[1] * direct * 1.05 + AMBIENT[1] * soft;
    lightValue[2] = SUNC[2] * direct * 1.5 + AMBIENT[2] * 0.95 * soft;
    /* water brown with silt lets no blue through: there the edge of a river was a hem of turquoise (silt) */
    if (W.ground.silt)
      for (let i = 0; i < 3; i++) lightValue[i] = (SUNC[i] * direct * 0.8 + AMBIENT[i] * 0.6 * soft) * [1, 0.86,
        0.66][i];
    if (reefLight > 0) {
      const down = Math.exp(-(SEA - y) * 0.02);
      for (let i = 0; i < 3; i++)
        lightValue[i] = lerp(
          lightValue[i], (SUNC[i] * straight * [0.94, 1, 1.04][i] + AMBIENT[i] * up * 0.9 + BOUNCE[i]) * down, reefLight
        );
    }
  } else for (let i = 0; i < 3; i++) lightValue[i] = SUNC[i] * direct + AMBIENT[i] * up + BOUNCE[i];
}
/* before a storm (brassy, 0 to 1) the low sun under the wall of cloud goes through a leaf as well as onto it: what is
   green and lies in the sun turns yellow and glows, as sand does by itself; a wood stood there as dark paint (world 11).
   Not in a day that passes: there the paint outlives the storm */
let brassy = 0;
export function lit(albedo, n, visible, y, gain = 1) {
  lightOn(n[0], n[1], n[2], visible, y);
  const colour = [
    albedo[0] * lightValue[0] * gain, albedo[1] * lightValue[1] * gain, albedo[2] * lightValue[2] * gain
  ];
  if (brassy > 0 && albedo[1] > albedo[0]) {
    const facing = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2],
      through =
        brassy * visible * clamp(facing * 1.4 + 0.2, 0, 1) * Math.min(1, (albedo[1] / (albedo[0] + 1e-4) - 1) * 2.5);
    colour[0] *= 1 + 0.75 * through;
    colour[1] *= 1 + 0.42 * through;
  }
  if (day) colour[3] = tagOf(n, visible);
  return colour;
}
/* IN A DAY THAT PASSES a colour takes with it what light it was painted in (its fourth number): the way it faces and how
   much of the sun it had, so that the brush can give it another (relit in brush.js). Three times 40 steps, 16 steps,
   and 8 for how much the mark glows, in one number. mix3 and times (world.js) and the painters' own colour sums hand
   it on; a colour that has lost it is taken to face up, half in the shade */
const tagOf = (n, visible) => {
  const step = v => Math.round((clamp(v, -1, 1) + 1) * 19.5);
  return step(n[0]) + 40 * step(n[1]) + 1600 * step(n[2]) + 64000 * Math.round(clamp(visible, 0, 1) * 15);
};
const LOST = tagOf([0, 0.9, 0], 0.6);
/* for a mark that is seen from all sides and is painted by where the sun stood (the dark heart of a crown, the sun on
   its top): what it is to face when the sun has gone round to the other side */
export const faces = (colour, n, visible) => {
  if (day) colour[3] = tagOf(n, visible);
  return colour;
};
export const HEART = [0, 0.25, 0];
/* number 27 of a stroke that stands still: how much it glows, and in a day that passes that light with it */
export const glowOf = (colour, glow) =>
  day ? (colour[3] === undefined ? LOST : colour[3]) + 1024000 * Math.round(clamp(glow || 0, 0, 1) * 7) : glow || 0;
/* leaf for the shaded side of a dark mass (the body of a spruce, the heart of a shrub): a quarter of the way to grey,
   no lighter, so that its dark takes the colour of the light that reaches it, the sky's, and is not only the leaf's own
   green made black: a painter's shadow is warm under a warm sky and blue under a blue one (step 58: such a dark stood
   on the picture as a cut-out). Not for a crown's own masses: the shade of an orange tree is orange */
export const shady = (albedo, amount = 0.25) => {
  const grey = albedo[0] * 0.3 + albedo[1] * 0.5 + albedo[2] * 0.2;
  return [
    albedo[0] + (grey - albedo[0]) * amount, albedo[1] + (grey - albedo[1]) * amount,
    albedo[2] + (grey - albedo[2]) * amount
  ];
};

/* =====================================================================
   THE LAND
   ===================================================================== */
/* the height of the ground, on the map and past its edge (world.js) */
export const heightAt = (x, z) => groundAt(W, x, z);
export function normalAt(x, z) {
  const eps = 1.6,
    dx = heightAt(x - eps, z) - heightAt(x + eps, z),
    dz = heightAt(x, z - eps) - heightAt(x, z + eps),
    len = Math.hypot(dx, 2 * eps, dz);
  return [dx / len, (2 * eps) / len, dz / len];
}

/* what the ground is made of: meadow in two colours, fields of flowers, the darker floor of a wood, rock on the slopes,
   sand along the water and under it, snow in winter. FIELDS: the low plants that colour the ground where they stand in
   numbers (flora.js plants them there) */
export let FIELDS = [],
  BLOOMS = [];
const SNOW = [0.92, 0.92, 0.97],
  BED_COLOR = [0.1, 0.15, 0.2],
  REEF_ROCK = [0.17, 0.17, 0.1] /* the rock a reef grows on, with what lives on it, seen from the air */,
  REEF_CLEAR = 0.5; /* the water over a reef: clear, the eye sees twice as deep in it (uClear in brush.js) */
export let CANOPY = [
  0.06, 0.12, 0.05
]; /* the woods seen from far off, as one tone: what this world's trees have for leaves */
export const colOf = def => (def.col && !Array.isArray(def.col) ? def.col[W.season] || def.col.all : def.col);
/* FEATHER GRASS IN FLOWER (silk, in steppe.js): the land it stands on has the sheen of its plumes, far past where they
   are painted one by one. A world has two grasses, each with its own stretches (grasses, in flora.js: the same sum).
   silkAt: how much of the ground there it covers, 0 to 1, and in SILK_COL its colour */
let SILKS = [];
const SILK_COL = [0, 0, 0];
function silkAt(x, z) {
  if (!SILKS.length) return 0;
  const second = smooth(0.45, 0.55, fieldAt(W, x, z, 7));
  let all = 0;
  SILK_COL[0] = SILK_COL[1] = SILK_COL[2] = 0;
  for (const {col, only, first} of SILKS) {
    const share = only ? 1 : first ? 1 - second : second;
    all += share;
    for (let i = 0; i < 3; i++) SILK_COL[i] += col[i] * share;
  }
  if (all > 0) for (let i = 0; i < 3; i++) SILK_COL[i] /= all;
  return all;
}
/* A RIM ROUND THE WATER (where: 'rim'): glasswort stands in a band along the edge of a salt lake, from where its foot is
   wet to where the ground is dry: how thick, at a height above the water */
let RIMS = [];
export const rimAt = (entry, x, z, above) =>
  smooth(0.04, 0.16, above) * (1 - smooth(0.7, 1.45, above + (valueNoise(x * 0.3 + W.nx, z * 0.3 + W.nz) - 0.5) * 0.7)) *
  smooth(0.3, 0.46, fieldAt(W, x, z, entry.k + 5));
export function fieldMask(field, x, z, elevation) {
  const from = W.banks.grass[0] + 0.2;
  if (elevation < from) return 0;
  const biome = W.biomeDef,
    /* a kind that follows the water (along, how high above it, in metres): thick there, and thinner on the ground
       behind */
    along = field.low.def.along,
    above = along ? field.th + lerp(-0.1, 0.06, smooth(along * 0.5, along * 2, elevation)) : field.th;
  return (
    smooth(above, above + 0.07, fieldAt(W, x, z, field.k)) *
    smooth(from, W.banks.sand[1] + 0.1, elevation) *
    (1 - 0.85 * smooth(biome.woodAt - 0.02, biome.woodAt + 0.1, woodAt(W, x, z)) * Math.min(1, biome.cover * 1.2)) *
    (UNDER ? 1 - 0.8 * gardenAt(W, x, z) : 1) *
    inBelt(W, field.low.key, elevation)
  );
}
/* the meadow: two colours in patches, and over wide stretches a drier, paler ground or a darker, lusher one */
export function meadowAlb(x, z) {
  const ground = W.ground,
    noiseX = x + W.nx,
    noiseZ = z + W.nz,
    n1 = fbm(noiseX * 0.11, noiseZ * 0.11, 3),
    n4 = fbm(noiseX * 0.33 + 9, noiseZ * 0.33, 2),
    wide = fbm(noiseX * 0.0065 + 11, noiseZ * 0.0065 + 3, 2);
  const colour = times(
      mix3(
        ground.grassA, ground.grassB, smooth(0.36, 0.64, fbm(noiseX * 0.017 + 5, noiseZ * 0.017, 3) + (n4 - 0.5) * 0.3)
      ),
      0.78 + 0.44 * n1
    ),
    dry = smooth(0.52, 0.7, wide),
    lush = smooth(0.48, 0.3, wide);
  const meadow = [
    colour[0] * (1 + 0.16 * dry - 0.2 * lush), colour[1] * (1 + 0.04 * dry - 0.06 * lush),
    colour[2] * (1 - 0.18 * dry - 0.1 * lush)
  ];
  /* a meadow that floods (tones, of its region's ground): blue-green where the water has just been, and further up the
     ripe heads of the grass in straw-coloured patches, for one green under a high sun is a painted floor */
  if (ground.tones) {
    const above = heightAt(x, z) - SEA,
      hollow = smooth(2.2, 0.5, above + (n1 - 0.5) * 2.4),
      ripe = smooth(0.5, 0.62, fbm(noiseX * 0.031 + 21, noiseZ * 0.031 + 8, 3) + (n4 - 0.5) * 0.35) * (1 - hollow);
    return mix3(mix3(meadow, times(ground.tones.straw, 0.8 + 0.4 * n1), 0.4 * ripe), ground.tones.hollow, 0.75 * hollow);
  }
  return meadow;
}
/* bare hills (fold, of its region's ground: ochre, mauve, olive): each has a colour of its own that goes over into the
   next one's, on the ground past where the eye goes as on what stands far off (peaks.js) */
export function foldAlb(x, z) {
  const fold = W.ground.fold,
    hue = valueNoise(x * 0.0024 + W.nx, z * 0.0024 + W.nz) + 0.3 * (valueNoise(x * 0.021, z * 0.021) - 0.5);
  return mix3(mix3(fold[2], fold[0], smooth(0.26, 0.42, hue)), fold[1], smooth(0.52, 0.68, hue));
}
/* snow: all over the land in winter, and all year above the snowline of a mountain, save on the steepest rock.
   elevation: how high above the sea, steep: how steep, n1 to n4: the grain of the ground there, as groundAlb has it */
function snowOf(elevation, steep, n1, n2, n3, n4, scoured = 0) {
  if (elevation <= 0) return 0;
  let snow = W.snow
    ? smooth(0.28, 0.5, W.snow * 1.15 - n4 * 0.5 + (n1 - 0.5) * 0.3 - 0.6 * scoured) *
      (1 - smooth(0.3, 0.55, steep)) *
      smooth(0.25, 0.9, elevation)
    : 0;
  if (elevation > W.snowline - 40)
    snow = Math.max(
      snow,
      smooth(W.snowline - 16, W.snowline + 12, elevation + (n1 - 0.5) * 22 + (n2 - 0.5) * 14) *
        (1 - smooth(0.5, 0.8, steep + (n3 - 0.5) * 0.1))
    );
  /* below it, on an ice coast, what is left of the winter: drifts that shrink toward the sea */
  if (W.biomeDef.snowline && elevation > 1)
    snow = Math.max(
      snow, smooth(0.6, 0.66, n2 * 0.75 + n1 * 0.4 + 0.1 * smooth(2, W.snowline, elevation) - 0.12 + (n4 - 0.5) * 0.12)
    );
  return snow;
}
/* A WINTER OF WIND (scour, of its region): along the wind it has swept long tongues of the ground bare, most of them where the
   land lies higher, and the grass stands dry in them */
export function scouredAt(x, z, elevation) {
  if (!W.biomeDef.scour || !W.snow) return 0;
  const along = (x * W.wind.x + z * W.wind.z) * 0.013 + W.nx,
    across = (z * W.wind.x - x * W.wind.z) * 0.06 + W.nz;
  return smooth(0.56, 0.62, fbm(along, across, 3) + 0.05 * smooth(1, 7, elevation) - 0.02);
}
/* and the snow that lies is cut by it into low waves: the lee of each is blue. So is the side of a swell that the sun
   does not reach; not in a day that passes, where the sun goes round */
const LEE = [0.44, 0.57, 0.79];
function driven(x, z) {
  const along = (x * W.wind.x + z * W.wind.z) * 0.05 + W.nx,
    across = (z * W.wind.x - x * W.wind.z) * 0.21 + W.nz,
    waves = smooth(0.52, 0.6, fbm(along, across, 2)),
    rise = heightAt(x + SUNH[0] * 7, z + SUNH[2] * 7) - heightAt(x - SUNH[0] * 7, z - SUNH[2] * 7);
  return mix3(SNOW, LEE, Math.min(0.85, 0.5 * waves + (day ? 0 : 0.36 * smooth(0.1, 0.9, rise))));
}
/* how much snow lies at one place (0 to 1): for the animals that graze there (fauna.js) */
export function snowAt(x, z) {
  const elevation = heightAt(x, z) - SEA;
  if (elevation <= 0 || (!W.snow && elevation < W.snowline - 40)) return 0;
  const noiseX = x + W.nx,
    noiseZ = z + W.nz;
  return snowOf(
    elevation, 1 - normalAt(x, z)[1], fbm(noiseX * 0.11, noiseZ * 0.11, 3),
    valueNoise(noiseX * 0.035 + 3, noiseZ * 0.035), valueNoise(noiseX * 0.9, noiseZ * 0.9),
    fbm(noiseX * 0.33 + 9, noiseZ * 0.33, 2), scouredAt(x, z, elevation)
  );
}
const GUANO = [0.4, 0.25, 0.2],
  GUANO_PALE = [0.62, 0.5, 0.44],
  BERG_FOOT = [0.5, 0.78, 0.86];
/* under: the flat tone under the strokes, which is laid on a net of some metres and has no edges of its own: what lies on
   the ground in touches (a drift of tulips, the glasswort round a salt lake, the scoured snow) it has as a breath only, and
   the strokes over it have the rest. With the whole of it, it lay between the strokes as sprayed paint */
export function groundAlb(x, z, height, ny, under = false) {
  const ground = W.ground,
    biome = W.biomeDef,
    elevation = height - SEA,
    steep = 1 - ny,
    noiseX = x + W.nx,
    noiseZ = z + W.nz,
    n1 = fbm(noiseX * 0.11, noiseZ * 0.11, 3),
    n2 = valueNoise(noiseX * 0.035 + 3, noiseZ * 0.035),
    n3 = valueNoise(noiseX * 0.9, noiseZ * 0.9),
    n4 = fbm(noiseX * 0.33 + 9, noiseZ * 0.33, 2);
  const rock = mix3(ground.rock, ground.rock2, smooth(0.3, 0.7, n2 + (n1 - 0.5) * 0.6));
  let colour = meadowAlb(x, z);
  if (ground.fold)
    colour = mix3(colour, times(foldAlb(x, z), 0.86 + 0.28 * n1), smooth(5, 15, elevation + (n1 - 0.5) * 6) * (1 - 0.5 * smooth(0.55, 0.7, n4)));
  /* bare earth with hummocks of grass on it (tufts, their colour): past where they are painted one by one a touch in
     five has it, or the far land would be all earth */
  if (ground.tufts)
    colour = mix3(
      colour, ground.tufts,
      biome.drifts
        ? 0.9 * driftAt(W, x, z) * (0.45 + 0.55 * smooth(0.4, 0.62, n3)) * (W.dunes ? 1 - W.dunes.panAt(x, z) : 1)
        : 0.75 * smooth(0.55, 0.7, n3) * smooth(0.34, 0.52, n1) * smooth(1.4, 2.6, elevation)
    );
  /* a pavement of dark pebbles on a gravel plain (pave, its colour), with pale gravel beside it (bareland.js) */
  if (ground.pave) {
    const stony = paved(W, x, z);
    if (stony > 0) colour = mix3(colour, times(ground.pave, 0.8 + 0.4 * n3), stony * 0.88);
  }
  /* heath closes over the ground (heathland.js): its tones bush by bush, and dark between them */
  if (ground.heath && elevation > 0.9) {
    const pick = (n3 * 7.3 + n4 * 5.1) % 1,
      tone = times(heathTone(W, x, z, pick), 0.62 + 0.6 * n1);
    colour = mix3(colour, n3 < 0.4 ? times(tone, 0.6) : tone, Math.min(0.95, biome.heath * 0.68) * smooth(0.9, 2.4, elevation + (n1 - 0.5)));
  }
  const silk = silkAt(x, z);
  if (silk > 0) colour = mix3(colour, SILK_COL, silk * (0.36 + 0.3 * smooth(0.3, 0.7, n1) + 0.24 * smooth(0.45, 0.8, n3)));
  /* a bog in dry country (moor, its colour): green as far as the water reaches, and the dry ground begins where it ends */
  if (ground.moor) colour = mix3(times(ground.moor, 0.75 + 0.5 * n1), colour, smooth(1.5, 3, elevation + (n1 - 0.5) * 1.6));
  if (elevation > W.banks.grass[0] + 0.2)
    for (const field of FIELDS) {
      const amount = fieldMask(field, x, z, elevation);
      /* a field of flowers in touches: most of the ground hardly tinted, one stroke in five with far more, so that it
         is still a field past where its flowers are painted, and near by the ground between them keeps its green */
      const hues = field.low.def.hues,
        touches = hues
        ? 0.45 + 1.1 * smooth(0.4, 0.66, n3) /* a kind of many colours is seen from far as a field of all of them */
        : ground.tufts
        ? 0.1 + 1.3 * smooth(0.58, 0.8, n3) /* on bare earth hardly a veil, and more in the touches */
        : field.touches ? (under ? 0.22 : 0.25 + 0.4 * smooth(0.6, 0.66, n3))
        : field.tint < 0.2 ? 0.6 + 1.7 * smooth(0.52, 0.78, n3) : 0.75 + 0.5 * n4;
      if (amount > 0) colour = mix3(colour, hues ? hues[Math.floor(n1 * 61) % hues.length] : field.col,
        Math.min(1, amount * field.tint * touches));
    }
  /* the flowers that stand in stretches (stand in flora.js: the same sums) are painted one by one only near the eye,
     and from far off their meadow was plain green: a breath of their colour in the ground, and here and there a touch
     that has more of it */
  if (elevation > 0.9 && BLOOMS.length) {
    const woods = smooth(biome.woodAt, biome.woodAt + 0.13, woodAt(W, x, z)) * Math.min(1, biome.cover),
      flowers = (0.1 + 0.3 * smooth(0.5, 0.8, n3)) * (ground.veil || (ground.tufts || ground.tones ? 0.4 : 1)); /* on bare red earth a veil of blue
        is a mauve ground, and a flooded meadow all of which lies as low as a shore went white with burhead */
    for (const bloom of BLOOMS) {
      const patch = fieldAt(W, x, z, bloom.k + 5),
        amount =
          bloom.where === 'wood'
            ? woods * smooth(0.5, 0.6, patch)
            : bloom.where === 'shore'
              ? (1 - smooth(1.6, 3.2, elevation)) * smooth(0.46, 0.56, patch)
              : smooth(0.52, 0.62, patch) * (1 - woods);
      if (amount > 0) colour = mix3(colour, bloom.col, Math.min(1, amount * bloom.amount) * flowers);
    }
  }
  if (elevation > 0) {
    const woods = smooth(biome.woodAt, biome.woodAt + 0.13, woodAt(W, x, z)) * Math.min(1, biome.cover);
    if (UNDER) colour = mix3(colour, rock, 0.7 * Math.max(woods, 0.8 * gardenAt(W, x, z))); /* a reef is rock under its corals */
    else {
      colour = times(colour, 1 - 0.32 * woods);
      /* past what is painted tree by tree, the woods go on as a tone of the ground */
      const outside = smooth(HALF + 60, AREA_HALF - 4, Math.max(Math.abs(x), Math.abs(z)));
      if (outside > 0 && elevation > 0.9)
        colour = mix3(
          colour, CANOPY, outside * woods * (1 - smooth(W.treeline - 12, W.treeline + 6, elevation)) * 0.85
        );
    }
    /* above the trees of a mountain the meadow gives way to stone */
    if (elevation > W.treeline)
      colour = mix3(colour, rock, 0.75 * smooth(W.treeline, W.treeline + 45, elevation + (n2 - 0.5) * 24));
  }
  {
    const band = valueNoise(height * 0.3 + n1 * 3 + W.nx, n2 * 4),
      tone = 1 + (band - 0.5) * 0.5 * smooth(0.1, 0.3, steep);
    colour = mix3(
      colour, [rock[0] * tone * (1 + (n2 - 0.5) * 0.24), rock[1] * tone, rock[2] * tone * (1 - (n2 - 0.5) * 0.3)],
      smooth(0.16, 0.4, steep + (n3 - 0.5) * 0.12)
    );
  }
  colour =
    elevation > 0
      ? mix3(ground.sand, colour, smooth(...W.banks.sand, elevation + (n1 - 0.5) * (W.banks.sand[1] - W.banks.sand[0]) * 1.11))
      : ground.tea /* black water over white sand: amber a man's depth down (amazon.js). Not sooner: a stroke of the
           bed is long, and its tip stands out of the water at the foot of a bank, where it was a dark lump */
        ? mix3(ground.sand, ground.tea, smooth(0.6, 3.4, -elevation + (n1 - 0.5) * 0.3))
      : ground.brine && !ground.moor /* a salt lake: what colours its water lies on its bed as well */
        ? mix3(ground.sand, ground.brine, smooth(0.02, 0.3, -elevation + (n1 - 0.5) * 0.25))
        : mix3(ground.sand, mix3(ground.sand, ground.bed || BED_COLOR, 0.62), smooth(1, 20, -elevation + (n1 - 0.5) * 8));
  if (ground.bank && elevation > 0) colour = bankOver(W, colour, x, z, elevation, n3);
  /* the old beaches of a lake that stood higher (strands, of its region): thin lines of pale shingle, one above another */
  if (biome.strands && elevation > 1.2 && elevation < 6) {
    const step = elevation / 0.62 + (n2 - 0.5) * 0.7,
      line = 1 - smooth(0.1, 0.24, Math.abs(step - Math.floor(step) - 0.5));
    colour = mix3(colour, ground.sand, 0.7 * line * smooth(0.38, 0.55, n1 + 0.25 * (n4 - 0.5)) * (1 - smooth(3, 6, elevation)));
  }
  if (RIMS.length && elevation > 0 && elevation < 1.9)
    for (const rim of RIMS)
      colour = mix3(colour, rim.col, rimAt(rim.low, x, z, elevation) * rim.tint * (under ? 0.5 : 0.5 + 0.5 * smooth(0.35, 0.5, n3)));
  /* dunes: their sand, and the pale clay of the pans between them (world/dunes.js) */
  if (W.dunes && elevation > 0) {
    const pan = W.dunes.panAt(x, z);
    if (pan > 0) colour = mix3(colour, times(ground.pan, 0.9 + 0.2 * n4 - 0.1 * smooth(0.55, 0.75, n1)), pan);
    const sand = sandShare(W.dunes, x, z);
    if (sand > 0) colour = mix3(colour, sandColour(W, x, z, W.dunes.near(x, z)), sand);
  }
  /* bare lava (world/lava.js); under water it is the dark foot of the tongue, till the sand comes over it */
  if (W.lava && elevation > -7) {
    const bare = W.lava.at(x, z) * smooth(-6.5, -2, elevation + (n1 - 0.5) * 5);
    if (bare > 0) colour = mix3(colour, lavaColour(W, x, z, elevation, n3), bare);
  }
  /* a reef round an island (world.js: corals): where the corals stand, the bed is the dark rock they grow on. That is
     how a reef shows from the air, the dark in a pale lagoon, and from much further than its corals are seen one by
     one */
  if (W.reef && elevation < 0) {
    const reef = reefAt(W, x, z, -elevation + (n1 - 0.5) * 0.8);
    if (reef > 0) colour = mix3(colour, W.reef.sea.rock || REEF_ROCK, 0.62 * reef * (0.8 + 0.4 * n3));
  }
  {
    const snowAmount = snowOf(elevation, steep, n1, n2, n3, n4, scouredAt(x, z, elevation) * (under ? 0.6 : 1));
    if (snowAmount > 0) colour = mix3(colour, biome.scour ? driven(x, z) : SNOW, snowAmount * 0.96);
  }
  /* what a colony of penguins has trodden and stained, on the stone and on the snow; and the foot of a berg under water */
  if (W.colony && elevation > 0) {
    const stained = guanoAt(W, x, z);
    if (stained > 0) colour = mix3(colour, mix3(GUANO, GUANO_PALE, n4), stained * (0.55 + 0.3 * n3));
  } else if (W.bergs && W.bergs.length && elevation < 0) {
    const foot = bergFoot(W, x, z);
    if (foot > 0) colour = mix3(colour, BERG_FOOT, foot * 0.85);
  }
  if (elevation > 0) {
    const wet = (1 - smooth(0.05, ground.salt ? 0.3 : 0.8, elevation)) * (1 - 0.6 * (ground.salt || 0));
    if (wet > 0) colour = mix3(colour, [colour[0] * 0.55, colour[1] * 0.57, colour[2] * 0.64], wet);
    /* the ice of a lake that the wind keeps bare ends in a dark rim of frozen mud */
    if (W.snow && biome.scour) colour = mix3(colour, [0.13, 0.125, 0.13], 0.72 * smooth(0.62, 0.22, elevation + (n1 - 0.5) * 0.4));
  }
  /* a reed marsh (a spectacle's: W.reedy): where the beds stand the ground has their colour, for from far off they are
     not painted culm by culm (the same sum as the reeds in flora.js) */
  if (W.reedy && elevation > -0.4 && elevation < 0.9) {
    const reeds = W.low.find(entry => entry.def.kind === 'reed');
    if (reeds)
      colour = mix3(
        colour,
        times(colOf(reeds.def), 0.78 * (0.85 + 0.3 * n4)),
        0.85 *
          smooth(W.reedy - 0.02, W.reedy + 0.05, fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2)) *
          smooth(-0.4, -0.15, elevation)
      );
  }
  return colour;
}

const COMMON = commonGLSL(MAP, GRID);
const renderer = new THREE.WebGLRenderer({
  canvas: canvas, antialias: false, alpha: false, powerPreference: 'high-performance'
});
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.autoClear = false;
renderer.sortObjects = true;
export const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(50, 1, 0.3, 16000);
export const hang = (mesh, order) => {
  mesh.renderOrder = order;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
};
/* when what is under the sea of a world of the land is painted (the corals of a reef round an island, and what swims
   over them): after the ground and its shadows, before the sheet of the sea and the flecks on it, so that the water
   lies over it as it lies over the sand. Painted with the plants of the land it stood on the water */
export const UNDER_THE_SEA = 4.6;
export {COMMON};

/* the height of the ground as a texture for the brush: the water's edge and the surf follow it */
const heights16 = new Uint16Array(GRID * GRID),
  heightTexture = new THREE.DataTexture(heights16, GRID, GRID, THREE.RedFormat, THREE.HalfFloatType);
heightTexture.magFilter = heightTexture.minFilter = THREE.LinearFilter;
uniforms.tH.value = heightTexture;
function uploadHeights() {
  const heights = W.h;
  for (let i = 0; i < heights16.length; i++) heights16[i] = THREE.DataUtils.toHalfFloat(heights[i]);
  heightTexture.needsUpdate = true;
}

/* under the strokes: the ground as flat tone, so no gap between strokes is ever bare. Round the map it goes on over the
   sea bed, in rings further and further out */
const RINGS = [];
{
  let ring = 0,
    stepSize = 6;
  while (ring < 180) {
    ring += 6;
    RINGS.push(ring);
  }
  while (ring < 1150) {
    stepSize *= 1.12;
    ring += stepSize;
    RINGS.push(Math.round(ring));
  }
} /* fine where the land may be painted on (to 180), then wider and wider */
const EDGE_COUNT = RINGS.length,
  TERRAIN_GRID = GRID + 2 * EDGE_COUNT,
  gridAt = i =>
    i < EDGE_COUNT
      ? -HALF - RINGS[EDGE_COUNT - 1 - i]
      : i >= EDGE_COUNT + GRID
        ? HALF + RINGS[i - EDGE_COUNT - GRID]
        : ((i - EDGE_COUNT) * MAP) / (GRID - 1) - HALF;
let terrainMesh = null; /* the ground as flat tone; the far dunes have a skin of the same stuff (duneMesh) */
const terrainPositions = new Float32Array(TERRAIN_GRID * TERRAIN_GRID * 3),
  terrainColours = new Float32Array(TERRAIN_GRID * TERRAIN_GRID * 3),
  terrainGeometry = new THREE.BufferGeometry();
{
  const indices = new Uint32Array((TERRAIN_GRID - 1) * (TERRAIN_GRID - 1) * 6);
  let written = 0;
  for (let j = 0; j < TERRAIN_GRID - 1; j++)
    for (let i = 0; i < TERRAIN_GRID - 1; i++) {
      const corner = j * TERRAIN_GRID + i;
      indices[written++] = corner;
      indices[written++] = corner + TERRAIN_GRID;
      indices[written++] = corner + 1;
      indices[written++] = corner + 1;
      indices[written++] = corner + TERRAIN_GRID;
      indices[written++] = corner + TERRAIN_GRID + 1;
    }
  terrainGeometry.setAttribute('position', new THREE.BufferAttribute(terrainPositions, 3));
  terrainGeometry.setAttribute('color', new THREE.BufferAttribute(terrainColours, 3));
  terrainGeometry.setIndex(new THREE.BufferAttribute(indices, 1));
  terrainMesh = hang(
    new THREE.Mesh(
      terrainGeometry,
      plainMat(
        COMMON,
        /* centroid: the colour is read inside the triangle. Read at the middle of the pixel it is carried on past the
           edge of a triangle that covers only a corner of it: far ground seen flat is all slivers, and past a sliver
           that has one corner in the sun and one in the shade the colour came out negative (to -1.6), or far too bright
           */
        `
          in vec3 color;
          centroid out vec3 vC;
          out vec3 vW;
#ifdef DAY
          in vec3 facing;
#endif
          void main() {
            vC = color;
            vec3 p = position;
            vW = p;
#ifdef DAY
            vec2 shade = shadeOf(tShade, p.xz);
            vC *= relit(facing, shade.x, p.y, shade);
#endif
            p.y = uSea + (p.y - uSea) * uMirror;
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
          }
        `,
        `
          centroid in vec3 vC;
          in vec3 vW;
          void main() {
            if (uMirror < 0. && vW.y < uSea) discard;
            if (uUnder > .5 && vW.y > uTop) discard;
            vec3 color = max(vC, 0.) * (.82 + .36 * texture(tNoise, vW.xz * .021).r);
            color = clouded(bedCol(color), vW.xz) * pools(vW) * groundBack(vW.xz - cameraPosition.xz, uMeadow);
#ifdef SHOWER
            color = wetted(color, vW, 1.);
#endif
            color = hazed(color, vW);
            float amount = smoothstep(0., .25, uWash * 1.25 - texture(tNoise, vW.xz * .0031).g);
            oCol = vec4(wash(color, amount), 1.);
          }
        `,
        {polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2}
      )
    ),
    3
  );
}
/* which way it faces, for a light that goes on: only then */
let terrainFacing = null;
function paintTerrain() {
  if (day && !terrainFacing) {
    terrainFacing = new THREE.BufferAttribute(new Float32Array(TERRAIN_GRID * TERRAIN_GRID * 3), 3);
    terrainGeometry.setAttribute('facing', terrainFacing);
  }
  for (let j = 0; j < TERRAIN_GRID; j++)
    for (let i = 0; i < TERRAIN_GRID; i++) {
      const at = (j * TERRAIN_GRID + i) * 3,
        x = gridAt(i),
        z = gridAt(j),
        height = heightAt(x, z),
        normal = normalAt(x, z),
        albedo = groundAlb(x, z, height, normal[1], true),
        outside = Math.max(Math.abs(x), Math.abs(z)) - HALF;
      const colour = (W.dunes && W.dunes.at(x, z) > 0.6 ? sandLit : lit)(
        albedo, normal, outside > 0 ? (outside < 200 && height > SEA ? sunVis(x, height + 0.4, z) : 1) : shadeAt(x, z),
        height, 0.92
      );
      terrainPositions[at] = x;
      /* far off this net is too coarse for a dune: there it lies under the dunes' own skin */
      terrainPositions[at + 1] =
        W.dunes && outside > AREA_HALF - HALF ? height - Math.min(0.2 * W.dunes.at(x, z), 9) : height;
      terrainPositions[at + 2] = z;
      terrainColours[at] = colour[0];
      terrainColours[at + 1] = colour[1];
      terrainColours[at + 2] = colour[2];
      if (day) terrainFacing.array.set(normal, at);
    }
  if (day) terrainFacing.needsUpdate = true;
  terrainGeometry.attributes.position.needsUpdate = true;
  terrainGeometry.attributes.color.needsUpdate = true;
}

/* DUNES (sands.js): the skin of the far ones, and the strokes along their crests */
const duneLayer = layer(4000);
let duneMesh = null,
  duneLines = null;
function paintDunes() {
  if (duneMesh) {
    scene.remove(duneMesh);
    duneMesh.geometry.dispose();
    duneMesh = null;
  }
  if (duneLines) duneLines.visible = !!W.dunes;
  if (!W.dunes) return;
  const geometry = new THREE.BufferGeometry();
  duneSkin(W, geometry, day);
  duneMesh = hang(new THREE.Mesh(geometry, terrainMesh.material), 3);
  if (!duneLines) duneLines = hang(strokeMesh(duneLayer, groundMaterials[0], 6), 4.25);
  duneStrokes(W, duneLayer, startTime);
  duneLines.sync();
}

/* Three sizes of stroke. The broad ones cover the whole world in one layer. The middle ones belong to a region
   and are painted as the regions come into use; the fine ones only where the eye is close. */
const GROUND_LEVELS = [
  {n: 6, len: [9, 16], wk: [0.3, 0.45], dry: 0.25, v: 0.14, lift: 0.3},
  {n: 14, len: [3.2, 6.5], wk: [0.22, 0.4], dry: 0.5, v: 0.22, lift: 0.2},
  {n: 24, len: [1.2, 2.6], wk: [0.24, 0.42], dry: 0.6, v: 0.28, lift: 0.14}
];
const BROAD_COUNT = GROUND_LEVELS[0].n ** 2,
  MIDDLE_COUNT = GROUND_LEVELS[1].n ** 2,
  FINE_COUNT = GROUND_LEVELS[2].n ** 2,
  broadStrokes = layer(REGION_COUNT * BROAD_COUNT);
broadStrokes.n = REGION_COUNT * BROAD_COUNT;
const groundMaterials = [
  strokeMat(COMMON, ['WORLD', 'GRASS', 'RELIT 1'], {blend: true, minPx: 2}),
  strokeMat(COMMON, ['WORLD', 'LOD', 'GRASS', 'RELIT 1'], {
    blend: true, minPx: 2, uniforms: {uLod: {value: new THREE.Vector2(100, 135)}}
  }),
  strokeMat(COMMON, ['WORLD', 'LOD', 'GRASS', 'RELIT 1'], {
    blend: true, minPx: 2, uniforms: {uLod: {value: new THREE.Vector2(46, 62)}}
  })
];
const broadMesh = hang(strokeMesh(broadStrokes, groundMaterials[0], 4), 4);
hang(
  strokeMesh(layer(1), groundMaterials[1], 4), 4.1
); /* empty: it has the brush of the finer ground built in the first frame (flora.js) */
/* the regions: those of the map, and a rim round it (rim) that is painted only in a world whose land goes on past the
   map (off: not in this one) */
export const regions = [];
for (let k = 0; k < REGION_COUNT; k++) {
  const cx = ((k % REGIONS) + 0.5) * REGION - AREA_HALF,
    cz = (((k / REGIONS) | 0) + 0.5) * REGION - AREA_HALF;
  regions.push({
    k, cx, cz, cy: 0, rad: 44, lo: 0, hi: 0, d: 0, l1: null, l2: null, pl: null, work: null, land: false,
    rim: Math.abs(cx) > HALF || Math.abs(cz) > HALF, off: false
  });
}
function coprime(n) {
  let candidate = Math.round(n * 0.618);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  while (gcd(candidate, n) !== 1) candidate++;
  return candidate;
}
/* which way the sand of the sea bed runs: in long ripples that wander, one way over a wide stretch */
const bedRun = (x, z) => valueNoise((x + W.nx) * 0.012, (z + W.nz) * 0.012) * TAU;
/* which way the brush sweeps over level land: one way over a wide stretch, turning slowly from one stretch to the next
 */
const sweep = (x, z) => fbm((x + W.nz) * 0.006 + 7, (z + W.nx) * 0.006, 2) * TAU * 1.5;
/* a stroke of the ground on a dune: where it lies, clear of the crest (at: clearOf), and whether it is so close under it
   that its light must be reckoned from that side alone; null where there is no dune */
function onDune(x, z, roll, len, width) {
  const place = W.dunes.near(x, z);
  if (place.h < 0.6) return null;
  return {at: clearOf(place, x, z, brushWay(place, roll), len, width), close: place.off < 5};
}
function buildGround(k, lv, strokes, base, early, time) {
  const level = GROUND_LEVELS[lv],
    count = level.n * level.n,
    R = mkRng(k * 131 + lv * 7 + W.seed * 3),
    between = (a, b) => a + (b - a) * R(),
    x0 = (k % REGIONS) * REGION - AREA_HALF,
    z0 = ((k / REGIONS) | 0) * REGION - AREA_HALF,
    cell = REGION / level.n,
    step = coprime(count);
  const sweepAngle = Math.random() * TAU,
    sweepX = Math.cos(sweepAngle),
    sweepZ = Math.sin(sweepAngle);
  /* grass grows in this world: where it covers the ground a stroke is told so (number 28), and the brush turns it paler
     as a gust passes over it (GRASS) */
  const grassy = UNDER
      ? 0
      : Math.min(
          1,
          0.3 +
            (1.4 * W.low.reduce((sum, entry) => sum + (entry.def.kind === 'grass' ? entry.amount : 0), 0)) /
              Math.max(W.low.reduce((s, entry) => s + entry.amount, 0), 1e-6)
        ) * (W.low.some(entry => entry.def.kind === 'grass') ? 1 : 0),
    treeline = W.treeline || 1e9;
  uniforms.uMeadow.value = grassy * (W.snow ? 0.3 : 1);
  for (let order = 0; order < count; order++) {
    let len = between(level.len[0], level.len[1]),
      widthRatio = between(level.wk[0], level.wk[1]);
    const slot = (order * step) % count;
    let x = x0 + ((slot % level.n) + R()) * cell,
      z = z0 + (((slot / level.n) | 0) + R()) * cell;
    /* on a dune the brush goes its own way, and no stroke lies across the crest (sands.js) */
    const sand = W.dunes ? onDune(x, z, R(), len, len * widthRatio) : null;
    if (sand) {
      [x, z, , len] = sand.at;
      widthRatio = sand.at[4] / len;
    }
    /* on bare lava the brush follows its folds, in shorter strokes that each catch the light their own way (lavas.js) */
    const rocky = W.lava && W.lava.at(x, z) > 0.5;
    if (rocky) len *= 0.72;
    /* on heath the brush dabs: short and broad, bush by bush (heathland.js) */
    if (W.biomeDef.heath) {
      len *= 0.7;
      widthRatio *= lerp(1, 1.75, Math.min(1, W.biomeDef.heath / 1.3));
    }
    /* bare sand has the wind's ripples: each stroke lies along one, on the side in the light or the other (sands.js) */
    let ripple = null;
    if (lv && !sand && W.biomeDef.ripples && R() < rippled(W, heightAt(x, z) - SEA, 1 - normalAt(x, z)[1])) {
      const wide = lv > 1 ? 1.9 : 4.6,
        side = R() < 0.5 ? 1 : -1;
      ripple = rippleAt(W, x, z, wide);
      x -= ripple.nx * (ripple.off - side * wide * 0.2);
      z -= ripple.nz * (ripple.off - side * wide * 0.2);
      ripple.side = side;
      len *= 1.2;
      widthRatio = (wide * between(0.26, 0.4)) / len;
    }
    const height = heightAt(x, z),
      flatNormal = sand && sand.close ? faceOf(W.dunes.near(x, z)) : normalAt(x, z),
      normal = ripple ? norm([flatNormal[0] + ripple.nx * ripple.side * 0.36, flatNormal[1],
        flatNormal[2] + ripple.nz * ripple.side * 0.36]) : flatNormal,
      elevation = height - SEA,
      steep = 1 - normal[1];
    /* rock runs down the fall line, sand runs along the water. The rest is swept as the sky is: along the lie of
       the land where it has one, and over level ground one way over a wide stretch, a way that wanders (sweep), each
       stroke a little off it; and a stroke in four is a long one, drawn out and narrower (until step 58 the meadow's
       strokes lay every way and were all of a length) */
    let dx = normal[0],
      dz = normal[2];
    const flatLen = Math.hypot(dx, dz) || 1;
    dx /= flatLen;
    dz /= flatLen;
    const bed = elevation < -1.1,
      run = bed ? bedRun(x, z) : 0,
      fallAngle = Math.atan2(dz, dx),
      lieAngle = 2 * (fallAngle + Math.PI / 2),
      sweepTwice = 2 * sweep(x, z),
      slopeWeight = smooth(0.015, 0.07, steep),
      meadow =
        0.5 *
        Math.atan2(
          slopeWeight * Math.sin(lieAngle) + (1 - slopeWeight) * Math.sin(sweepTwice),
          slopeWeight * Math.cos(lieAngle) + (1 - slopeWeight) * Math.cos(sweepTwice)
        );
    const angle =
      bed && steep < 0.3
        ? run + (R() - 0.5) * 0.8
        : steep > 0.2
          ? fallAngle + (R() - 0.5) * 0.6
          : Math.abs(elevation) < 3
            ? fallAngle + Math.PI / 2 + (R() - 0.5) * 0.3
            : meadow + (R() - 0.5) * (W.ground.heath ? 2.6 : lv ? 0.8 : 0.55);
    const way = ripple ? ripple.way + (R() - 0.5) * 0.12 : sand ? sand.at[2] : rocky && !bed ? W.lava.folds(x,
      z) + (R() - 0.5) * 0.9 : angle;
    dx = Math.cos(way);
    dz = Math.sin(way);
    if (!sand && !rocky && !ripple && !W.ground.heath && !bed && steep <= 0.2 && Math.abs(elevation) >= 3 && R() < 0.25) {
      len *= between(1.5, 2.3);
      widthRatio *= 0.62;
    }
    const halfLen = len / 2,
      bow = (R() - 0.5) * len * 0.16,
      lift = level.lift + len * 0.012,
      tone1 =
        (1 + (R() - 0.5) * level.v) *
        (bed ? 1 + 0.13 * Math.sin((z * Math.cos(run) - x * Math.sin(run)) * 0.9 + normal[0] * 9) : 1),
      tone2 = 1 + (R() - 0.5) * level.v * 1.8,
      tilt = (R() - 0.5) * level.v * 0.6,
      gain = lv ? between(0.9, 1.12) : 1;
    const albedo = groundAlb(x, z, height, normal[1]),
      colour = sand
        ? sandLit(albedo, normal, openAt(x, z), height, gain)
        : lit(
            albedo, rocky && elevation > -0.5 ? heaved(normal, x, z) : normal, W.dunes || W.stacks ? openAt(x,
              z) : shadeAt(x, z), height, gain
          );
    const startX = x - dx * halfLen,
      startZ = z - dz * halfLen,
      endX = x + dx * halfLen,
      endZ = z + dz * halfLen,
      midX = x - dz * bow,
      midZ = z + dx * bow;
    strokes.n = base + order;
    const at = put(
      strokes,
      startX,
      heightAt(startX, startZ) + lift,
      startZ,
      midX,
      heightAt(midX, midZ) + lift,
      midZ,
      endX,
      heightAt(endX, endZ) + lift,
      endZ,
      len * widthRatio,
      [colour[0] * tone1 * (1 + tilt), colour[1] * tone1, colour[2] * tone1 * (1 - tilt)],
      [colour[0] * tone2 * (1 + tilt), colour[1] * tone2, colour[2] * tone2 * (1 - tilt)],
      0,
      early
        ? startTime + (lv ? 2.6 : 1.1) + Math.random() * 2.6
        : time + (((x - x0) * sweepX + (z - z0) * sweepZ + 42) / 84) * 3.2 + Math.random() * 0.8,
      level.dry,
      1,
      R()
    );
    lie(strokes, at, normal);
    if (grassy && elevation > W.banks.grass[0] && steep < 0.4)
      strokes.a[at + 28] =
        grassy *
        (1 + 0.8 * silkAt(x, z)) /* nothing shows the wind as its plumes do */ *
        (W.dunes ? 1 - W.dunes.bareAt(x, z) : rocky ? 0 : 1) *
        smooth(W.banks.grass[0], W.banks.sand[1], elevation) *
        (1 - smooth(0.16, 0.4, steep)) *
        (1 - 0.75 * smooth(treeline, treeline + 45, elevation)) *
        (1 - snowAt(x, z));
  }
  strokes.n = base + count;
}
function fineLayer(region, lv, time) {
  const strokes = layer(lv === 1 ? MIDDLE_COUNT : FINE_COUNT);
  buildGround(region.k, lv, strokes, 0, time - startTime < 7, time);
  return {L: strokes, M: hang(strokeMesh(strokes, groundMaterials[lv], 4), 4 + lv * 0.1)};
}
function regionShape(r) {
  let lo = 1e9,
    hi = -1e9;
  for (let j = 0; j <= 12; j++)
    for (let i = 0; i <= 12; i++) {
      const height = heightAt(r.cx + (i / 12 - 0.5) * REGION, r.cz + (j / 12 - 0.5) * REGION);
      if (height < lo) lo = height;
      if (height > hi) hi = height;
    }
  r.lo = lo;
  r.hi = hi;
  r.cy = (Math.max(lo, SEA - 4) + hi) / 2 + 6;
  r.rad = REGION * 0.72 + (hi - Math.max(lo, SEA - 4)) / 2 + 14;
  r.land = hi > SEA + 0.3;
}

/* =====================================================================
   THE SKY
   Long strokes on a dome, swept round the sun; repainted by the brush for as long as one watches.
   ===================================================================== */
const skyStrokes = layer(9600),
  farStrokes = layer(700),
  SKY_COUNT = 3600;
/* born: when it is laid, if it is not one of the first; round: the how manieth time */
function skyStroke(i, born, round = 0) {
  const R = mkRng(i * 7919 + 11),
    y = -0.02 + Math.pow(R(), 1.55) * 1.0,
    bearing = R() * TAU,
    radius = Math.sqrt(Math.max(1 - y * y, 0)),
    dir = [Math.sin(bearing) * radius, y, -Math.cos(bearing) * radius];
  const sunCos = Math.max(dot(dir, SUN), 0),
    flat = norm(cross(dir, [0, 1, 0])),
    upAxis = cross(flat, dir),
    ring = norm(cross(dir, SUN)),
    pull = Math.pow(sunCos, 2.5) * 0.8,
    turn = 2 * Math.atan2(dot(ring, upAxis), dot(ring, flat)),
    halfway =
      0.5 *
      Math.atan2(
        pull * Math.sin(turn), 1 - pull + pull * Math.cos(turn)
      ); /* halfway from level to round the sun, as lines without a direction */
  let tangent = add(times(flat, Math.cos(halfway)), times(upAxis, Math.sin(halfway)));
  const upward = norm(cross(tangent, dir)),
    tilt = (R() - 0.5) * (0.25 + 0.5 * y);
  tangent = norm(add(times(tangent, Math.cos(tilt)), times(upward, Math.sin(tilt))));
  const len = (0.07 + 0.13 * R()) * (0.7 + 1.1 * Math.max(y, 0)) * (1 - 0.45 * Math.pow(sunCos, 6)),
    width = len * lerp(0.2, 0.34, R()),
    bow = (R() - 0.5) * len * 0.3,
    p0 = norm(addScaled(dir, tangent, -len / 2)),
    p1 = norm(addScaled(dir, upward, bow)),
    p2 = norm(addScaled(dir, tangent, len / 2));
  skyStrokes.n = i;
  const birth = 0.5 + (1 - y) * 1.6 + R() * 1.6;
  put(
    skyStrokes, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], width, [0, 0, 0], [0, 0, 0], 0,
    born === undefined ? birth : born, lerp(0.25, 0.6, R()), 1, R()
  );
  if (day) {
    const stays = 85 + 80 * mkRng(i * 31 + round * 7 + 5)();
    skyStrokes.a.set([stays, round * 0.37], i * STROKE_SIZE + 28);
    skyEnds[i] = (born === undefined ? birth : born) + stays;
  }
}
/* IN A DAY THAT PASSES the sky's strokes go on lying round the sun: when one has dried away (SKY in brush.js) it is laid
   anew, round the sun as it stands then. since: the seconds the world is open */
const skyEnds = new Float64Array(SKY_COUNT),
  skyRound = new Uint16Array(SKY_COUNT);
function renewSky(since) {
  const count = skyStrokes.n;
  for (let i = 0; i < SKY_COUNT; i++)
    if (skyEnds[i] - 1.3 < since) {
      skyStroke(i, Math.max(skyEnds[i], since), ++skyRound[i]);
      skyStrokes.n = count;
      skyMesh.sync(i, 1);
    }
}
/* and the sun and the moon, the last strokes of the layer, are laid every frame where they stand; sun, moon: how far
   each shows */
let discsFrom = 0;
function layDiscs(sun, moon) {
  skyStrokes.n = discsFrom;
  const show = (share, paint) => {
    const from = skyStrokes.n;
    if (share <= 0.004) return;
    paint();
    for (let i = from; i < skyStrokes.n; i++) skyStrokes.a[i * STROKE_SIZE + 23] *= share;
  };
  show(moon, () => {
    const e1 = norm(cross(MOON, [0, 1, 0]));
    paintMoon(mkRng(13), e1, cross(e1, MOON), day.moon, MOON, LOOKS.moon.disc);
  });
  show(sun, () => paintSun(mkRng(13)));
  skyMesh.sync(discsFrom, skyStrokes.n - discsFrom);
}
/* a place in the sky: so far round (bearing), so high (y: the sine of it) */
const skyAt = (bearing, y) => {
  const radius = Math.sqrt(Math.max(1 - y * y, 0));
  return [Math.sin(bearing) * radius, y, -Math.cos(bearing) * radius];
};
/* THE MOON, in one of its shapes. Its lit side faces the sun, which is under the horizon: down and to one side (tilt).
   A full moon and a waxing one are a disc of dabs as the sun is, and the waxing one has a stroke of the sky's own
   colour laid over its dark rim; a half moon and a thin one are strokes that run from horn to horn and are pointed at
   both ends, as a sickle is. x: toward the sun, y: across, in parts of its radius */
function paintMoon(R, e1, e2, moon = W.sky.moon, way = SUN, disc = LIGHT.disc) {
  const
    r = 0.03,
    lit = moon.lit,
    tiltX = Math.sin(moon.tilt),
    tiltY = -Math.cos(moon.tilt),
    place = (x, y) =>
      norm(add(way, add(times(e1, (tiltX * x - tiltY * y) * r), times(e2, (tiltY * x + tiltX * y) * r))));
  const arc = (bulge, width, c1, c2, glow, birth) => {
    const start = place(0, -1.04),
      middle = place(bulge, 0),
      end = place(0, 1.04),
      at = put(
        skyStrokes, start[0], start[1], start[2], middle[0], middle[1], middle[2], end[0], end[1], end[2], width * r,
        c1, c2, 2, birth, 0.12, 1, R()
      );
    more(skyStrokes, at, 0, 0, 0, glow);
    if (day && !glow) skyStrokes.a[at + 30] = 2; /* it goes with the moon (SKY in brush.js) */
  };
  if (lit > 0.6) {
    for (let i = 0; i < 5; i++) {
      const angle = R() * TAU,
        spread = i ? 0.4 : 0,
        scale = i ? 0.52 : 1.08,
        dab = place(Math.cos(angle) * spread, Math.sin(angle) * spread),
        tangent = norm(add(times(e1, Math.cos(angle * 3)), times(e2, Math.sin(angle * 3)))),
        p0 = norm(addScaled(dab, tangent, -r * scale)),
        p2 = norm(addScaled(dab, tangent, r * scale));
      /* one round dab, and on it a few smaller ones a shade darker: its seas */
      put(
        skyStrokes, p0[0], p0[1], p0[2], dab[0], dab[1], dab[2], p2[0], p2[1], p2[2], r * scale * 2,
        i ? times(disc[0], 0.86) : disc[0], i ? times(disc[0], 0.94) : disc[1], 3,
        3.2 + i * 0.12, 0.15, i ? 0.6 : 1, R()
      );
    }
    if (lit < 0.95) arc(-0.9, 0.74, ZERO, ZERO, 0, 4.4);
  } /* the dark rim: painted, and painted again, in the colour the sky has there */
  else {
    const count = lit < 0.3 ? 2 : 3;
    for (let j = 0; j < count; j++)
      arc(
        lerp(1 - 2 * lit, 1, (j + 0.5) / count) * (j === count - 1 ? 0.97 : 1), ((2 * lit) / count) * 1.7 + 0.1,
        disc[j % 2], disc[1], 1, 3.2 + j * 0.3
      );
  }
}
/* THE STARS: soft round lights, each of its own size and brightness, most of them faint. They do not sparkle: a star is
   a mark that stays as it was painted. A third of them stand along one slanting band across the sky, as the Milky Way
   does, and under them lies its light: many small soft patches in clouds with gaps between them, brightest and widest
   round one place along it (toward the galaxy's middle), parted there in two by a dark lane, and a dust of faint stars
   in it (step 33: 26 wide strokes read as grey smudges; even all along it was a beam of smoke, and mauve). A full moon
   drowns most of it. They pale toward the rim of the sky and round the moon, and a cloud that drifts before one
   hides it (the brush). Their colour is the moon's, a little warmer or cooler from one to the next */
function paintStars() {
  /* in a day that passes the sky turns: the stars that are under the land as the world opens are painted as well */
  const round = day ? 2 : 1,
    count = Math.round(1500 * (day ? day.stars : W.sky.stars) * (W.biomeDef.stars || 1)) * round,
    R = mkRng(W.seed * 31 + 7),
    baseColour = LOOKS.moon.disc[0],
    pole = norm([R() - 0.5, 0.3 + R() * 0.45, R() - 0.5]),
    bandX = norm(cross(pole, [0, 1, 0])),
    bandY = cross(pole, bandX);
  /* in a day that passes the stars and the moon go on, and the brush knows where they are */
  const lost = dir =>
    day ? 1 : smooth(0.012, 0.2, dir[1]) * (1 - 0.92 * Math.pow(Math.max(dot(dir, SUN), 0), 9));
  /* where along the band its middle is: the highest place of it, so that it stands in the sky and not under the land */
  const core = Math.atan2(bandY[1], bandX[1]),
    nearCore = angle => Math.exp(-((Math.atan2(Math.sin(angle - core), Math.cos(angle - core)) / 0.8) ** 2)),
    bandAt = (angle, off) =>
      norm(add(add(times(bandX, Math.cos(angle)), times(bandY, Math.sin(angle))), times(pole, off)));
  const drowned = 1 - 0.55 * smooth(0.35, 1, (day ? day.moon : W.sky.moon).lit);
  for (let i = 0; i < 560; i++) {
    const angle = core + (R() + R() + R() - 1.5) * 2.7,
      bulge = nearCore(angle),
      spread = (R() + R() + R() - 1.5) * (0.07 + 0.05 * bulge),
      /* the dark lane: near the middle a patch lies to one side of the band's own line or to the other */
      off = spread + Math.sign(spread || 1) * 0.028 * bulge,
      dir = bandAt(angle, off),
      fade = lost(dir),
      len = 0.03 + 0.055 * R(),
      slant = (R() - 0.5) * 0.7,
      width = (0.026 + 0.036 * R()) * (1 + 0.4 * bulge),
      clouds = smooth(0.36, 0.62, fbm(angle * 3.1 + 40, off * 16 + 7, 3)),
      shade =
        0.05 * drowned * (0.12 + 1.05 * clouds) * (0.6 + 0.8 * R()) * (1 + 0.9 * bulge) *
        Math.exp(-((spread / 0.11) ** 2)),
      roll = R(),
      birth = 2.5 + R() * 3,
      seed = R();
    if (fade < 0.05) continue;
    const tangent = norm(
        add(add(times(bandX, -Math.sin(angle)), times(bandY, Math.cos(angle))), times(pole, slant))
      ),
      p0 = norm(addScaled(dir, tangent, -len)),
      p2 = norm(addScaled(dir, tangent, len)),
      /* a patch is paint over the sky, not light added to it: it has the sky's own colour there with the band's light on
         it, or it reads as smoke before the stars */
      colour = add(
        day ? ZERO : mix3(LIGHT.sky[2], LIGHT.sky[4], smooth(0.05, 0.5, dir[1])),
        multiply(times(baseColour, shade), roll < 0.25 ? [0.98, 0.98, 0.92] : [0.66, 0.94, 1.12])
      );
    const at = put(
      skyStrokes, p0[0], p0[1], p0[2], dir[0], dir[1], dir[2], p2[0], p2[1], p2[2], width, colour, colour, 4, birth,
      0.5, fade * 0.6, seed
    );
    more(skyStrokes, at, 0, 0, 0, 1);
  }
  /* its dust: faint small stars, thick near its middle */
  for (let i = 0; i < 620; i++) {
    const angle = core + (R() + R() + R() - 1.5) * 2.6,
      dir = bandAt(angle, (R() + R() - 1) * (0.09 + 0.05 * nearCore(angle))),
      fade = lost(dir),
      width = 0.0042 + 0.002 * R(),
      colour = times(baseColour, (0.1 + 0.16 * R()) * drowned),
      birth = 3 + R() * 6,
      seed = R();
    if (fade < 0.04) continue;
    const tangent = norm(cross(dir, [0.3, 0.9, 0.2])),
      p0 = norm(addScaled(dir, tangent, -width / 2)),
      p2 = norm(addScaled(dir, tangent, width / 2));
    const at = put(
      skyStrokes, p0[0], p0[1], p0[2], dir[0], dir[1], dir[2], p2[0], p2[1], p2[2], width, colour, colour, 5, birth,
      0.5, fade, seed
    );
    more(skyStrokes, at, 0, 0, 0, 1);
  }
  for (let i = 0; i < count; i++) {
    let dir;
    if (i % 3 === 0) {
      const angle = R() * TAU,
        off = (R() + R() + R() - 1.5) * 0.17;
      dir = norm(add(add(times(bandX, Math.cos(angle)), times(bandY, Math.sin(angle))), times(pole, off)));
    } else dir = skyAt(R() * TAU, day ? R() * 2 - 1 : R());
    /* where the air is thin (stars) more of them are bright, and not only more of them there */
    const brightness = Math.pow(R(), 4.5 / (W.biomeDef.stars || 1)),
      width = 0.0056 + 0.0064 * brightness + 0.0016 * R(),
      hue = R(),
      fade = lost(dir),
      tangent = norm(cross(dir, [0.3, 0.9, 0.2])),
      p0 = norm(addScaled(dir, tangent, -width / 2)),
      p2 = norm(addScaled(dir, tangent, width / 2)),
      birth = 3 + R() * 6,
      seed = R();
    if (fade < 0.04) continue;
    const colour = multiply(
      times(baseColour, 0.2 + 0.8 * brightness),
      hue < 0.2 ? [1.12, 0.94, 0.74] : hue > 0.75 ? [0.84, 0.94, 1.12] : [1, 1, 1]
    );
    const at = put(
      skyStrokes, p0[0], p0[1], p0[2], dir[0], dir[1], dir[2], p2[0], p2[1], p2[2], width, colour, colour, 5, birth,
      0.5, fade, seed
    );
    more(skyStrokes, at, 0, 0, 0, 1);
  }
}
/* RAIN THAT FALLS FAR OFF: under the bank a few veils hang from the cloud to the horizon, each a handful of long
   soft strokes that lean one way, in the colour of the cloud's foot thinned with that of the low sky. They are drawn
   from the cloud downward, and then stay */
/* sky: W.sky, or in a day that passes the sky of the moment: there the rain has its own places among the strokes, and is
   hung in them anew, still unseen, when the next comes (rainOf: for which spell of the weather they hang) */
const RAIN_ROOM = 60;
let rainFrom = 0,
  rainOf = 0;
function hangRain(sky) {
  const count = skyStrokes.n;
  for (let i = 0; i < RAIN_ROOM; i++) skyStrokes.a[(rainFrom + i) * STROKE_SIZE + 23] = 0;
  skyStrokes.n = rainFrom;
  if (sky.rain) paintRain(sky);
  skyStrokes.n = count;
  skyMesh.sync(rainFrom, RAIN_ROOM);
}
function paintRain(sky = W.sky) {
  const bank = sky.bank,
    R = mkRng(W.seed * 53 + 11),
    skyColours = LIGHT.sky,
    count = 2 + Math.round(sky.rain * 3),
    /* the streaks lean with the wind: by as much of it as blows across the way the eye looks at them (toward the right
       there: across), their feet left behind */
    across = WIND.x * Math.cos(bank.az) + WIND.z * Math.sin(bank.az),
    roll = R(),
    lean =
      (Math.abs(across) > 0.15 ? Math.sign(across) : roll < 0.5 ? -1 : 1) *
      lerp(0.25, 0.7, R()) *
      Math.max(Math.abs(across), 0.4);
  for (let streak = 0; streak < count; streak++) {
    const bearing = bank.az + ((streak + 0.5) / count - 0.5) * bank.wide * 1.5 + (R() - 0.5) * 0.15,
      wide = lerp(0.07, 0.17, R()),
      peak = lerp(0.11, 0.21, R()),
      pieces = 6 + Math.floor(R() * 6),
      side = Math.pow(0.5 + 0.5 * Math.cos(bearing - SUNAZ), 1.6),
      low = mix3(skyColours[0], skyColours[1], side);
    for (let i = 0; i < pieces; i++) {
      const angle = bearing + ((i + R()) / pieces - 0.5) * wide,
        y1 = peak * lerp(0.75, 1.1, R()),
        y0 = -0.014,
        p0 = skyAt(angle + lean * y1, y1),
        p2 = skyAt(angle, y0),
        p1 = skyAt(angle + lean * y1 * lerp(0.3, 0.5, R()), (y0 + y1) / 2);
      const pale = lerp(0.25, 0.5, R()),
        tone = lerp(0.9, 1.1, R()),
        colour = day ? [tone, pale, 0] : times(mix3(times(skyColours[5], 0.7), low, pale), tone);
      const at = put(
        skyStrokes, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2],
        lerp(0.018, 0.04, R()) * (wide / 0.1), colour, times(colour, 1.08), 4, 4 + R() * 5, 0.4, lerp(0.4, 0.7, R()),
        R()
      );
      if (day) skyStrokes.a[at + 30] = 1; /* its colour is the sky's of the moment (SKY in brush.js) */
    }
  }
}
function paintSun(R) {
  const discScale = lerp(1.15, 0.7, smooth(10, 36, SUNEL)),
    e1 = norm(cross(SUN, [0, 1, 0])),
    e2 = cross(e1, SUN);
  for (let i = 0; i < 7; i++) {
    const angle = R() * TAU,
      r = i ? 0.012 * discScale : 0,
      dir = norm(add(SUN, add(times(e1, Math.cos(angle) * r), times(e2, Math.sin(angle) * r)))),
      tangent = norm(add(times(e1, Math.cos(angle * 3)), times(e2, Math.sin(angle * 3)))),
      p0 = norm(addScaled(dir, tangent, -0.02 * discScale)),
      p2 = norm(addScaled(dir, tangent, 0.02 * discScale));
    put(
      skyStrokes, p0[0], p0[1], p0[2], dir[0], dir[1], dir[2], p2[0], p2[1], p2[2], 0.034 * discScale, LIGHT.disc[0],
      LIGHT.disc[1], 3, 3.2 + i * 0.12, 0.2, 1, R()
    );
  }
}
function paintSky() {
  skyRound.fill(0);
  for (let i = 0; i < SKY_COUNT; i++) skyStroke(i);
  /* the disc of the sun, the last strokes of the layer: smaller the higher it stands. Behind a closed sky it has none:
     there it is a brightness in the cloud. At night it is the moon, and the stars are out; rain hangs under its bank */
  const R = mkRng(13),
    e1 = norm(cross(SUN, [0, 1, 0])),
    e2 = cross(e1, SUN),
    worldSky = W.sky || {};
  skyStrokes.n = SKY_COUNT;
  if (UNDER);
  else if (day) paintStars(); /* the sun and the moon: layDiscs */
  else if (worldSky.moon) {
    paintMoon(R, e1, e2);
    paintStars();
  } else if (W.light.cloud > -0.21) paintSun(R);
  if (day) {
    rainFrom = skyStrokes.n;
    rainOf = 0;
    if (!UNDER) {
      skyStrokes.n += RAIN_ROOM;
      hangRain(worldSky);
    }
  } else if (!UNDER && worldSky.rain && worldSky.bank) paintRain();
  discsFrom = skyStrokes.n;
  skyMesh.sync();
}
hang(
  new THREE.Mesh(
    new THREE.SphereGeometry(6000, 48, 24),
    plainMat(
      COMMON,
      `
out vec3 vD;
void main() {
  vD = position;
  gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.);
}
`,
      `
in vec3 vD;
void main() {
  vec3 d = normalize(vD);
  d.y *= uMirror;
  vec3 color = skyCol(d, uTime);
  float amount = smoothstep(0., .25, uWash * 1.25 - textureLod(tNoise, d.xz * .3 + d.y * .2, 0.).g);
  oCol = vec4(wash(color, amount), 1.);
}
`,
      {depthTest: false, depthWrite: false}
    )
  ),
  0
);
const skyMesh = hang(
  strokeMesh(skyStrokes, strokeMat(COMMON, ['SKY'], {blend: true, depthTest: false, minPx: 3}), 6), 1
);
const farMesh = hang(
  strokeMesh(farStrokes, strokeMat(COMMON, ['WORLD', 'FAR', 'RELIT 2'], {blend: true, depthTest: false, minPx: 3}), 4), 2
);
/* the plume of a volcano that steams (snowcones.js), laid anew in every frame it is there */
const plumeStrokes = layer(60),
  plumeMesh = hang(strokeMesh(plumeStrokes, strokeMat(COMMON, ['WORLD', 'FAR', 'RELIT 2'], {blend: true, depthTest: false, minPx: 3}), 4), 2.05);
/* the canopy of a rain forest past the last of its trees (forestridges.js) */
const farWood = layer(16),
  farWoodMesh = hang(strokeMesh(farWood, strokeMat(COMMON, ['WORLD', 'LENS 1.', 'CULL', 'RELIT 2'])), 7);
/* far ranges: rows of broad strokes that run along the skyline, the crest first and the foot in the haze last, hardly
   more than a breath of colour. Each world has its own, some none at all. Where a world has real mountains round it
   (W.peaks) those stand there instead. */
function paintFar() {
  const R = mkRng(W.seed * 17 + 3),
    between = (a, b) => a + (b - a) * R();
  farStrokes.n = 0;
  douse();
  if (W.peaks) {
    paintPeaks(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* the heaped clouds over the open sea (cumulus.js) */
  if (W.layout === 'ocean') {
    if (W.biomeDef.cumulus) paintCumulus(farStrokes, W);
    if (W.biomeDef.farberg) paintFarberg(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* the far shore of a river that is kilometres wide, and the clouds that stand over it (farbanks.js) */
  if (W.biomeDef.farbanks) {
    if (W.biomeDef.cumulus) paintCumulus(farStrokes, W);
    paintFarBanks(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* the snow-striped cones of Kamchatka (snowcones.js) */
  if (W.biomeDef.snowcones) {
    paintSnowCones(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* the ice over Iceland and the table mountains before it (icecaps.js) */
  if (W.biomeDef.icecap) {
    paintIceCap(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* the table and the tilted ranges of the Cape (capefolds.js) */
  if (W.biomeDef.capefolds) {
    paintCapeFolds(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* volcanoes (cones.js) */
  if (W.biomeDef.cones) {
    paintCones(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* a row of volcanoes (volcanoes.js) */
  if (W.biomeDef.volcanoes) {
    paintVolcanoes(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* granite towers over a field of ice (towers.js) */
  if (W.biomeDef.towers) {
    paintTowers(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* forested ridges, one behind the other (forestridges.js) */
  if (W.biomeDef.ridges) {
    paintForestRidges(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* low ranges of bare rock, in the colour of that rock (ranges.js) */
  if (W.biomeDef.ranges) {
    paintRanges(farStrokes, W);
    farMesh.sync();
    return;
  }
  /* single hills of granite out on the plain (ranges.js) */
  const inselbergs = W.biomeDef.inselbergs && W.biomeDef.inselbergs[W.layout];
  if (inselbergs) {
    paintInselbergs(farStrokes, W, inselbergs);
    farMesh.sync();
    return;
  }
  for (let ridge = 0; ridge < W.far; ridge++) {
    const range = {
      az: SUNAZ + between(-3.1, 3.1), wd: between(0.3, 0.9), d: between(1700, 3200), h: between(90, 220) * W.farH
    },
      count = Math.max(5, Math.round(range.wd * 24));
    const ridgeHeight = along =>
      along <= 0 || along >= 1
        ? 0
        : range.h *
          Math.pow(Math.sin(Math.PI * along), 0.7) *
          (0.45 + 0.8 * fbm((range.az + (along - 0.5) * range.wd) * 9 + range.d, 3, 3));
    let diff = SUNAZ - range.az;
    diff -= Math.round(diff / TAU) * TAU;
    const sunSide = diff < 0 ? 1 : -1;
    for (const level of [0.9, 0.62, 0.34, 0.1])
      for (let i = 0; i < count; i++) {
        const f0 = (i + R() * 0.7 - 0.4) / count,
          f1 = f0 + between(1.3, 2.1) / count,
          fm = (f0 + f1) / 2,
          h0 = ridgeHeight(f0),
          h1 = ridgeHeight(f1),
          hm = ridgeHeight(fm);
        if (hm < 6) continue;
        const place = (along, y) => {
            const bearing = range.az + (along - 0.5) * range.wd;
            return [Math.sin(bearing) * range.d, SEA - 3 + y, -Math.cos(bearing) * range.d];
          },
          scale = level > 0.2 ? level : level * 0.3,
          start = place(f0, h0 * scale),
          middle = place(fm, hm * scale + (level > 0.2 ? hm * 0.04 * (R() - 0.5) : 0)),
          end = place(f1, h1 * scale);
        const sunny = clamp(0.5 + (sunSide * (h1 - h0)) / (range.h * 0.5), 0, 1),
          k1 = (0.82 + 0.2 * level) * (1 + (R() - 0.5) * 0.12),
          k2 = (0.82 + 0.2 * level) * (1 + (R() - 0.5) * 0.2),
          colour = mix3(LIGHT.far[0], LIGHT.far[1], sunny * 0.6);
        const at = put(
          farStrokes, start[0], start[1], start[2], middle[0], middle[1], middle[2], end[0], end[1], end[2],
          hm * 0.4 + range.h * 0.07, day ? [k1, 0, 0] : times(colour, k1),
          day ? [(h1 - h0) / (range.h * 0.5), 0, k2] : times(colour, k2), 0, 1.6 + R() * 2, 0.4, 1, R()
        );
        more(farStrokes, at, 0, 0, 0.8 + 0.1 * R(), 0);
        if (day) farStrokes.a[at + 30] = 2; /* the brush gives it its colour (FAR) */
      }
  }
  farMesh.sync();
}

/* =====================================================================
   THE WATER
   The sea is a sheet that takes the mirror image; flecks lie on it in rings of growing size that repeat
   round the eye, each fleck with a piece of the mirror image of its own.
   ===================================================================== */
/* the sheet in pieces, small round the land and larger further out. As two triangles of 30 km, which run on behind the
   eye, the card reckoned their depth too coarsely: in one frame of some fifty, as the eye moved, the sheet fell under
   the bed of the shallows and was gone, and the shores flashed (the owner, 2026-12-22, on a frozen lake) */
function seaSheet() {
  const FAR = 15000,
    lines = [0];
  for (let piece = 60; lines[lines.length - 1] < FAR; piece *= 1.5)
    lines.push(Math.min(FAR, lines[lines.length - 1] + piece));
  const across = [...lines.slice(1).reverse().map(line => -line), ...lines],
    count = across.length,
    sheet = new THREE.PlaneGeometry(1, 1, count - 1, count - 1),
    corners = sheet.attributes.position;
  for (let j = 0; j < count; j++)
    for (let i = 0; i < count; i++) corners.setXYZ(j * count + i, across[i], 0, across[j]);
  return sheet;
}
/* the sheet of the open sea, which goes up and down (rolling.js): squares of four metres as far as the eye goes and a
   good way past that, and larger ones out to the horizon, where it is level again */
function rollingSheet() {
  const FAR = 15000,
    lines = [0];
  for (let piece = 4; lines[lines.length - 1] < FAR; piece *= lines[lines.length - 1] < 300 ? 1.012 : 1.35)
    lines.push(Math.min(FAR, lines[lines.length - 1] + piece));
  const across = [...lines.slice(1).reverse().map(line => -line), ...lines],
    count = across.length,
    sheet = new THREE.PlaneGeometry(1, 1, count - 1, count - 1),
    corners = sheet.attributes.position;
  for (let j = 0; j < count; j++)
    for (let i = 0; i < count; i++) corners.setXYZ(j * count + i, across[i], 0, across[j]);
  return sheet;
}
let levelSheet = null,
  wavySheet = null;
const seaMesh = hang(
  new THREE.Mesh(
    seaSheet(),
    (() => {
      const material = plainMat(
        COMMON,
        `
          out vec3 vW;
          void main() {
            vW = vec3(position.x, uSea, position.z);
#ifdef ROLL
            float eyeDist = distance(vW.xz, cameraPosition.xz);
            vW.y += rollAt(vW.xz, 0., 0.).x * smoothstep(520., 330., eyeDist);
#endif
            gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
          }
        `,
        `
          in vec3 vW;
          void main() {
            vec2 screen = (gl_FragCoord.xy + uPiece.xy) / (uRes * uPiece.z);
            vec3 viewDir = normalize(vW - cameraPosition);
            float depth = uSea - groundH(vW.xz);
            vec4 noise = texture(tNoise, (vW.xz - uGale.xy * (uTime * .23)) * .013);
            /* over the shallows the eye sees through to the sand */
            float fresnel = mirrorShare(mix(.34, 1., pow(1. - clamp(-viewDir.y, 0., 1.), 4.)), depth);
            float iceAmount = iceAt(vW.xz, depth);
            /* a cat's paw: where a gust or a puff passes the water is ruffled (not the ice). That is for the flecks to show: on the
               sheet it is a breath and no more, or soft dark bands go over the lake that no brush has painted (the owner, 2026-12-24) */
            float ruffle = gustAt(vW.xz);
            ruffle = clamp(ruffle + puffAt(vW.xz, .8) * (.65 + .35 * ruffle), 0., 1.);
            ruffle *= (1. - iceAmount) * (1. - .7 * max(-uBrine.a, 0.));
#ifdef SHOWER
            ruffle = max(ruffle, .9 * rainAt(vW.xz));
#endif
            vec3 color = mix(waterBody(depth) * (.7 + .3 * max(uBrine.a, 0.)), textureLod(tRefl, screen, 3. * (1. - max(-uBrine.a, 0.))).rgb, fresnel * (1. - .15 * ruffle))
                * (.94 * (1. - .1 * ruffle));
#ifdef ROLL
            float along = distance(vW, cameraPosition),
              low = max(cameraPosition.y - uSea, 1.);
            color = rolledCol(vW, rollAt(vW.xz, 0., along * along * .0016 / low), vec2(.4 + .3 * noise.g, 0.), .25 * ruffle, 3.4);
#endif
            float alpha = 1. - (1. - fresnel) * exp(-max(depth, 0.) * (uClear * mix(.21, .11, shoal(depth)) + 5. * max(uBrine.a, 0.))) * .92;
            /* surf: broken touches of pale paint where the water thins out, sliding in and out with a slow swell */
            vec4 foamNoise = texture(tNoise, (vW.xz - uGale.xy * (uTime * .033)) * .06);
            float lap = .5 + .5 * sin(uTime * .45 + vW.x * .21 + vW.z * .17 + noise.r * 5.),
              reach = .1 + .22 * lap + (noise.g - .5) * .3;
            float foam = smoothstep(reach + .2, reach - .05, depth)
                * smoothstep(.44, .64, foamNoise.r * .65 + foamNoise.b * .35);
            foam *= (1. - iceAmount) * surfAt(vW.xz);
            color = mix(color, uPale * (.85 + .3 * foamNoise.g), foam * .5);
            alpha = max(alpha, foam * .6);
            /* a frozen lake: the ice over all of it, nothing of the mirror */
            vec2 rim = iceEdge(vW.xz, depth);
            color = mix(color * (1. - .55 * rim.y), mix(iceCol(vW.xz), uIceB * .62, rim.x * .8) * (.96 + .08 * noise.b),
                iceAmount);
            alpha = mix(alpha, 1., iceAmount);
            /* the water's edge follows the height of the ground and runs out softly, so it never shows where two
               surfaces cut each other */
            alpha *= smoothstep(0., .1, depth);
            color = hazed(color, vec3(vW.x, uSea, vW.z));
            float amount = smoothstep(0., .25, uWash * 1.25 - texture(tNoise, vW.xz * .0031).g);
            oCol = vec4(wash(color, amount) * alpha, alpha);
          }
        `,
        {depthWrite: false}
      );
      material.blending = THREE.CustomBlending;
      material.blendSrc = THREE.OneFactor;
      material.blendDst = THREE.OneMinusSrcAlphaFactor;
      material.blendSrcAlpha = THREE.OneFactor;
      material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
      return material;
    })()
  ),
  5
);
const waterStrokes = layer(24000);
/* water that hides its bed so much sooner than other water (dark, of a region) is seen from low between the trunks of a swamp */
const DARK_WATER = 4;
/* the last two rings lie near the eye and close together, so that what is mirrored there is painted, stroke by stroke: without them the
   water at one's feet was a bare mirror with a fleck here and there, in every world (the owner, 2026-12-24) */
{
  const R = mkRng(5),
    between = (a, b) => a + (b - a) * R();
  for (const [span, near, far, count, minLen, maxLen] of [
    [100, 0.01, 48, 4000, 1.2, 3.4], [400, 36, 190, 4200, 4.5, 13], [1600, 150, 760, 3200, 17, 50],
    [6400, 600, 3050, 2400, 70, 200], [30, 0.01, 15, 4600, 0.9, 2.3], [90, 9, 42, 5200, 1.5, 3.6]
  ]) {
    for (let i = 0; i < count; i++) {
      const len = between(minLen, maxLen),
        at = put(
          waterStrokes, (R() - 0.5) * span, (R() - 0.5) * span, len, (R() - 0.5) * 0.1, (R() - 0.5) * 0.22, 0, span,
          near, far, len * between(0.09, 0.2), [0, 0, 0], [0, 0, 0], R() < 0.7 ? 2 : 0, 3.4 + R() * 3.2,
          between(0.3, 0.7), 1, R()
        );
      waterStrokes.a[at + 4] = (R() - 0.5) * 0.1;
      waterStrokes.a[at + 5] = (R() - 0.5) * 0.22;
      waterStrokes.a[at + 8] = span;
      waterStrokes.a[at + 9] = near;
      waterStrokes.a[at + 10] = far;
    }
  }
}
const waterMesh = hang(strokeMesh(waterStrokes, strokeMat(COMMON, ['WATER'], {blend: true, minPx: 2}), 4), 6);
/* THE WHITECAPS of the open sea (CAPS): places in a tile that repeats round the eye, each a ragged line of touches along
   the crest and behind it the lace that the crest leaves; when it is white the brush says (capAt in rolling.js). x, y, z of
   the surface they lie on hold where in its whitecap a touch has its place: along the crest, down the wind, how pale */
const capStrokes = layer(9600);
{
  const R = mkRng(11),
    between = (a, b) => a + (b - a) * R();
  for (const [span, near, far, count, size] of [[260, 0.01, 105, 330, 1.35], [900, 70, 360, 560, 3], [3000, 260, 1150, 330, 6.5]])
    for (let i = 0; i < count; i++) {
      const x = (R() - 0.5) * span,
        z = (R() - 0.5) * span,
        big = size * between(0.6, 1.5),
        own = R();
      for (let touch = 0; touch < 8; touch++) {
        const behind = touch > 4,
          along = (behind ? between(-1.5, 1.5) : (touch - 2) * 0.72 + between(-0.25, 0.25)) * big,
          len = big * (behind ? between(0.5, 1) : between(0.75, 1.25)),
          at = put(capStrokes, x, z, len, 0, 0, 0, span, near, far, len * (behind ? between(0.2, 0.34) : between(0.42, 0.66)), [0, 0, 0], [0, 0, 0],
            2, 3.4 + R() * 2, behind ? 0.75 : 0.45, 1, own);
        capStrokes.a[at + 4] = between(-0.12, 0.12);
        capStrokes.a[at + 5] = between(-0.35, 0.35);
        capStrokes.a[at + 8] = span;
        capStrokes.a[at + 9] = near;
        capStrokes.a[at + 10] = far;
        capStrokes.a.set([along, (behind ? between(0.8, 2.4) : between(-0.25, 0.25)) * big, behind ? between(0.35, 0.6) : between(0.85, 1)], at + 20);
      }
    }
}
const capMesh = hang(strokeMesh(capStrokes, strokeMat(COMMON, ['WATER', 'CAPS'], {blend: true, minPx: 1.5}), 4), 6.05);
/* WHAT THE WIND DOES WITH THE FOAM (BLOWN): long pale streaks down the wind, and the spindrift it tears off a crest. The
   third number of the surface: under 1.5 a streak and how pale it is, over it spindrift. Of that a0.z is how long a
   fleck of it lasts, in seconds */
const blownStrokes = layer(5200);
{
  const R = mkRng(23),
    between = (a, b) => a + (b - a) * R(),
    lay = (span, near, far, x, z, long, width, own, extra) => {
      const at = put(blownStrokes, x, z, long, 0, 0, 0, span, near, far, width, [0, 0, 0], [0, 0, 0], 2, 3.4 + R() * 2, 0.6, 1, own);
      blownStrokes.a[at + 4] = between(-0.03, 0.03);
      blownStrokes.a[at + 5] = between(-0.05, 0.05);
      blownStrokes.a[at + 8] = span;
      blownStrokes.a[at + 9] = near;
      blownStrokes.a[at + 10] = far;
      blownStrokes.a.set(extra, at + 20);
    };
  for (const [span, near, far, count, long, width] of [[150, 0.01, 70, 800, 2.8, 0.26], [520, 50, 240, 1300, 13, 0.75], [1900, 180, 900, 1100, 38, 2.2]])
    for (let i = 0; i < count; i++)
      lay(span, near, far, (R() - 0.5) * span, (R() - 0.5) * span, long * between(0.5, 1.5), width * between(0.6, 1.6), R(), [0, 0, between(0.18, 0.42)]);
  for (const [span, near, far, count, size] of [[260, 0.01, 105, 260, 1], [900, 70, 360, 300, 2.2]])
    for (let i = 0; i < count; i++) {
      const x = (R() - 0.5) * span,
        z = (R() - 0.5) * span;
      for (let fleck = 0; fleck < 3; fleck++)
        lay(span, near, far, x, z, between(1.6, 2.6), size * between(0.1, 0.24), R(), [between(-1.5, 1.5) * size, between(-0.4, 0.6), 2]);
    }
}
const blownMesh = hang(strokeMesh(blownStrokes, strokeMat(COMMON, ['WATER', 'CAPS', 'BLOWN'], {blend: true, minPx: 1.2}), 4), 6.04);

/* THE CRACKS IN THE ICE: where a lake is frozen far enough out, long dark lines run over it, a little crooked, now and
   then one forks off, and along some the ice has been pressed up into a pale ridge. They lie there once and for all, as
   the land does */
const CRACK = [0.13, 0.2, 0.26],
  RIDGE = [0.8, 0.83, 0.88],
  crackStrokes = layer(700),
  crackMesh = hang(strokeMesh(crackStrokes, strokeMat(COMMON, ['WORLD', 'RELIT 1'], {blend: true, minPx: 1.4}), 4), 6.1);
crackMesh.visible = false;
/* the crust of a dry salt flat: the net of its ridges (saltcrust.js), shown near by */
const crustStrokes = layer(400),
  crustMesh = hang(
    strokeMesh(
      crustStrokes,
      strokeMat(COMMON, ['WORLD', 'LOD', 'RELIT 1'], {
        blend: true, minPx: 1.2, uniforms: {uLod: {value: new THREE.Vector2(55, 125)}}
      }), 4
    ), 4.1
  );
crustMesh.visible = false;
/* the drifts of flowers, of glasswort and of dry grass in the snow, as touches on the ground (drifts.js) */
const driftStrokes = layer(400),
  driftMesh = hang(strokeMesh(driftStrokes, groundMaterials[0], 4), 4.3);
driftMesh.visible = false;
function paintCracks() {
  crackStrokes.n = 0;
  if (!W.ice || UNDER) return;
  const R = mkRng(W.seed * 43 + 19),
    up = [0, 1, 0],
    y = SEA + 0.06,
    holds = (x, z) => {
      const depth = SEA - heightAt(x, z);
      return depth > 0.15 && depth < W.ice - 0.7;
    },
    mark = (from, to, off, width, albedo, opacity, birth) => {
      const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1,
        aside = [(-(to[1] - from[1]) / long) * off, ((to[0] - from[0]) / long) * off],
        bow = (R() - 0.5) * 0.08,
        x0 = from[0] + aside[0],
        z0 = from[1] + aside[1],
        x2 = to[0] + aside[0],
        z2 = to[1] + aside[1],
        colour = lit(albedo, up, shadeAt((x0 + x2) / 2, (z0 + z2) / 2), SEA + 0.1);
      const at = put(
        crackStrokes, x0, y, z0, (x0 + x2) / 2 - (z2 - z0) * bow, y, (z0 + z2) / 2 + (x2 - x0) * bow, x2, y, z2, width,
        colour, times(colour, 1.1), 2, birth, lerp(0.2, 0.5, R()), opacity, R()
      );
      lie(crackStrokes, at, up);
    };
  const run = (x, z, heading, left, width, birth) => {
    const pressed = R() < 0.45,
      side = R() < 0.5 ? -1 : 1;
    while (left > 0 && crackStrokes.n < 660) {
      const step = lerp(5, 15, R()),
        to = [x + Math.cos(heading) * step, z + Math.sin(heading) * step];
      if (!holds(...to) || !holds((x + to[0]) / 2, (z + to[1]) / 2)) return;
      /* it runs a little past its end, so that two lengths of it join */
      const past = [to[0] + Math.cos(heading) * 0.5, to[1] + Math.sin(heading) * 0.5];
      if (pressed) mark([x, z], past, side * width * 1.5, width * 2.4, RIDGE, 0.7, birth);
      mark([x, z], past, 0, width, CRACK, 0.75, birth);
      if (width > 0.14 && R() < 0.22) {
        const forks = heading + (R() < 0.5 ? -1 : 1) * lerp(0.5, 1.1, R());
        run(...to, forks, left * 0.5, width * 0.6, birth + 0.3);
      }
      [x, z] = to;
      heading += (R() - 0.5) * 0.7;
      left -= step;
      birth += 0.12;
    }
  };
  for (let i = 0; i < 260 && crackStrokes.n < 560; i++) {
    const x = (R() - 0.5) * 420,
      z = (R() - 0.5) * 420;
    if (holds(x, z)) run(x, z, R() * TAU, lerp(30, 110, R()), lerp(0.14, 0.34, R()), startTime + 4 + R() * 2);
  }
}

/* FALLING SNOW: flakes in two boxes that repeat round the eye, the near ones small and few, the further ones larger and
   soft. Each is a touch of pale paint that falls slowly and sways (the brush moves them: SNOW); a world's sky says how
   many of them fall */
const flakeStrokes = layer(12600);
{
  const R = mkRng(9),
    between = (a, b) => a + (b - a) * R();
  for (const [span, near, far, count, minWidth, maxWidth] of [
    [70, 5, 27, 4500, 0.13, 0.25], [230, 21, 96, 8000, 0.42, 0.8]
  ])
    for (let i = 0; i < count; i++) {
      const at = put(
        flakeStrokes, (R() - 0.5) * span, (R() - 0.5) * span, (R() - 0.5) * span, 0, 0, 0, span, near, far,
        between(minWidth, maxWidth), [1, 1, 1], [1, 1, 1], 5, 0, 0.5, between(0.55, 0.95), R()
      ),
        data = flakeStrokes.a;
      data[at + 4] = between(0.1, 0.45);
      data[at + 5] = R() * TAU;
      data[at + 6] = between(0.45, 0.95);
      data[at + 8] = span;
      data[at + 9] = near;
      data[at + 10] = far;
    }
}
const snowMesh = hang(strokeMesh(flakeStrokes, strokeMat(COMMON, ['SNOW'], {blend: true, minPx: 3}), 1), 8.6);
snowMesh.visible = false;
const lightWater = makeBeams(COMMON, hang);
const bergs = makeBergs(COMMON, hang, {
  lit, glowOf, SUN, startTime: () => startTime, under: UNDER_THE_SEA, lightReef, heightAt
});
const towers = makeTowers(COMMON, hang, {glowOf, SUN, startTime: () => startTime, skin: () => terrainMesh.material, scene});
const afloat = makeAfloat(COMMON, hang, {lit, glowOf, startTime: () => startTime});

/* =====================================================================
   THE EASEL
   The picture is painted into a buffer, the mirror image into a smaller one, and the last pass puts it on canvas.
   ===================================================================== */
const targetOptions = {
  type: THREE.HalfFloatType, samples: 4, depthBuffer: true, magFilter: THREE.LinearFilter,
  minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true
};
const picture = new THREE.WebGLRenderTarget(4, 4, targetOptions),
  mirror = new THREE.WebGLRenderTarget(4, 4, targetOptions),
  /* what the eye sees under the water, while the surface of a reef's sea stands on its lens */
  below = new THREE.WebGLRenderTarget(4, 4, targetOptions),
  uLine = {value: -1},
  /* the last pass: what it varnishes (tPic, and tBelow under the water), where it takes the light from that spreads in
     the varnish (the same picture, but the whole one where a piece of a photograph is varnished: glowFrom, how many
     times as fine that is as the standard), which piece this is (its left and lower edge, the size of the whole) */
  varnish = {
    tPic: {value: picture.texture}, tBelow: {value: below.texture}, tGlow: {value: picture.texture},
    tGlowBelow: {value: below.texture}, uGlowLod: {value: 0}, uWhole: {value: new THREE.Vector4(0, 0, 4, 4)}
  };
/* the water takes the mirror image from here. Without this line no water mirrors, and nothing complains: from the
   coral island of 2026-12-21 until later that day every lake and sea was nearly black */
uniforms.tRefl.value = mirror.texture;
const postScene = new THREE.Scene(),
  postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  uVeil = {value: 0};
postScene.add(
  new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: {
        ...varnish, uExpo: uniforms.uExpo, uGlow: uniforms.uGlow, uVeil, uGround, tNoise: uniforms.tNoise, uLine,
        uTime: uniforms.uTime
      },
      depthTest: false,
      depthWrite: false,
      vertexShader: `
void main() {
  gl_Position = vec4(position.xy, 0., 1.);
}
`,
      fragmentShader: /* glsl */ `
layout(location = 0) out highp vec4 oCol;
uniform sampler2D tPic, tBelow, tGlow, tGlowBelow, tNoise;
uniform vec4 uWhole;
uniform float uGlowLod, uExpo, uGlow, uVeil, uLine, uTime;
${GROUND}
/* a picture, and the light that spreads a little in its varnish: the brightest paint glows into what is next to it */
vec3 look(sampler2D t, sampler2D whole, vec2 uv) {
  vec3 glow = (textureLod(whole, uv, uGlowLod + 3.).rgb + textureLod(whole, uv, uGlowLod + 4.).rgb
      + textureLod(whole, uv, uGlowLod + 5.).rgb + textureLod(whole, uv, uGlowLod + 6.5).rgb) * .25;
  return textureLod(t, gl_FragCoord.xy / vec2(textureSize(t, 0)), 0.).rgb + max(glow - .42, 0.) * uGlow;
}
void main() {
  vec2 pixel = gl_FragCoord.xy + uWhole.xy,
    uv = pixel / uWhole.zw;
  vec3 color = look(tPic, tGlow, uv);
  /* the surface of a reef's sea on the lens (uLine: how high on the picture, under 0 when it is not there): under it
     the water, in a line that is a little uneven and slowly moves, as water on glass */
  if (uLine > -.5) {
    float edge = uLine + (texture(tNoise, vec2(uv.x * .31 + uTime * .012, .37)).r - .5) * .07
      + (texture(tNoise, vec2(uv.x * 1.7 - uTime * .02, .71)).g - .5) * .016;
    color = mix(color, look(tBelow, tGlowBelow, uv), smoothstep(.01, -.01, uv.y - edge));
  }
  color *= uExpo;
  /* roll the brightest paint off without bleaching it: the curve works on the strongest channel and the hue is kept */
  float strongest = max(max(color.r, color.g), max(color.b, 1e-4)),
    mapped = strongest * (2.51 * strongest + .03) / (strongest * (2.43 * strongest + .59) + .14);
  color = mix(color / strongest * mapped, vec3(mapped), smoothstep(1.2, 5., strongest) * .55);
  vec2 offset = uv - .5;
  color *= 1. - .3 * pow(dot(offset, offset) * 2., 1.4);
  /* the veil: the ground, which one world goes back to before the next is painted */
  color = mix(color, bareGround(clamp(uv.y, 0., 1.)), uVeil);
  /* a nudge of half a level, another for every pixel and the same in every frame, breaks up the steps of 256 levels in
     smooth dark water */
  float dither = fract(52.9829189 * fract(dot(pixel, vec2(.06711056, .00583715)))) - .5;
  oCol = vec4(pow(clamp(color, 0., 1.), vec3(1. / 2.2)) + dither / 255., 1.);
}
`
    })
  )
);

/* the picture at the screen's own size, up to that of a 1920x1080 screen (on a larger one it is stretched a little); it
   was held to 1.5 megapixels until 2026-12-15, 85% of such a screen */
const size = new THREE.Vector2(),
  PIXELS = 2.1e6;
/* quality: how many of those pixels, side by side, a machine is spared (below 1: setQuality). finer: how many pixels
   stand in the place of one of them, side by side, on a screen that has them (setFiner): the same picture, more finely
   painted, for the brush goes on counting in the standard's (uPiece in brush.js) */
let quality = 1,
  finerWished = 1,
  finer = 1;
/* a phone has three pixels where the picture has one and a half: every pixel of the picture is seen there, and the
   strokes are painted so that it can be (FINE). STRETCH: how many times as wide as its own a pixel of the picture may
   stand on the screen before that is done. A 1920x1080 screen has 1 */
const STRETCH = 1.4;
function standardOf() {
  const width = Math.max(320, innerWidth),
    height = Math.max(240, innerHeight),
    dpr = Math.min(devicePixelRatio || 1, 1.5);
  return {width, height, standard: dpr * Math.min(1, Math.sqrt(PIXELS / (width * height * dpr * dpr)))};
}
/* how many pixels the screen has, side by side, in the place of one of the standard picture. A phone counts as having
   no more: its picture is made for its own screen already (FINE) */
export function finerScreen() {
  const {width, height, standard} = standardOf();
  return width * height < 7e5 ? 1 : (devicePixelRatio || 1) / standard;
}
export function resize() {
  const {width, height, standard} = standardOf();
  finer = Math.max(1, Math.min(finerWished, (devicePixelRatio || 1) / standard));
  fine(devicePixelRatio > standard * finer * STRETCH);
  renderer.setPixelRatio(standard * finer * quality);
  renderer.setSize(width, height, false);
  renderer.getDrawingBufferSize(size);
  picture.setSize(size.x, size.y);
  below.setSize(size.x, size.y);
  mirror.setSize(Math.round(size.x / 2.5 / finer), Math.round(size.y / 2.5 / finer));
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
export function setQuality(value) {
  quality = value;
  resize();
}
export function setFiner(value) {
  finerWished = value;
  resize();
}
/* both at once, and nothing done when they are so already: the canvas goes empty when its size is set */
export function setPixels(share, finerTo = 1) {
  if (share === quality && finerTo === finerWished) return;
  quality = share;
  finerWished = finerTo;
  resize();
}
/* the colours of the ground (coming.js). While some of it lies over the picture they go over into the new ones, so that
   nothing changes colour in one step: somebody may ask for another world while the last is still coming up */
export function groundIn(colours, dt) {
  const share = uVeil.value > 0 && uVeil.value < 1 ? 1 - Math.exp(-dt * 5) : 1;
  uGround.value.forEach((colour, i) => colour.lerp(new THREE.Vector3(...colours[i]), share));
}
export function setVeil(amount) {
  uVeil.value = amount;
}

/* what flora.js and fauna.js hang on the easel: plants(r, early) paints a region's trees and their shadows, a piece at
   a time, and gives its meshes, herbs(t, level, early) the low growth of a tile of land or sea floor, a piece at a
   time, step(dt, time, view) moves and draws the animals, world() is told of a new world, mirror(on) of the mirror pass
   */
export const hooks = {plants: null, herbs: null, step: null, world: null, mirror: null};
/* fewer strokes on far plants: from near to far (x to y, in units as the eye's own lens sees them) the share of its
   strokes a plant keeps goes from all to least (z), and the strokes it keeps grow broader by up to w. The brush (RANK)
   fades each stroke by this; a region draws only the strokes its nearest plant still keeps (its ranks are sorted).
   Until 2026-12-21 it went from 40 to 200, and a wood at 80 to 180 stood thin: at 130 a tree kept six strokes in ten,
   now nearly nine */
export const RANKD = new THREE.Vector4(70, 280, 1 / 3, 0.5);
/* THE SCALE: how far off what grows lets its strokes go, as one number (step 65). 1 is the standard, which is what
   all is made and judged at; at 2 a plant 200 units off has the strokes it has at 100 at the standard; at TOP nearly
   none on the map lets any go; below 1 they go sooner (trees, shrubs and corals only). A lower picture is the higher
   one with strokes left out, never with other strokes. It is painting alone: the world is the same. It may move
   softly at any time (setScale): the strokes fade. builtFor: the scale it is on its way to in this world, by which
   strokes that will never be seen are left out of memory (flora.js) and what the standard is for the trees and for
   the reef round an island; it never builds for less than the standard */
export const TOP = 4;
export let scale = 1;
export const builtFor = {scale: 1, plants: new THREE.Vector4(), reef: new THREE.Vector4(9, 60, 1 / 3, 0.8)};
export function setScale(value, aim = value) {
  scale = clamp(value, 0.1, TOP);
  builtFor.scale = clamp(aim, 1, TOP);
}
/* the same for the corals of a reef round the land (W.reef): a metre high, and thousands stand near the eye when it
   swims among them, so theirs go sooner, as under water */
export const RANKC = new THREE.Vector4(9, 60, 1 / 3, 0.8);
/* and from low over the water they go sooner still: along the surface it is nearly all mirror, and what little shows
   of them cost as much as all the rest while the eye went through (2026-12-21). height: the eye's over the sea, or
   less than nothing when it is under and sees them in full */
const reefRanks = height => {
  const low = height > 0 ? 1 - smooth(1.5, 10, height) : 0;
  RANKC.set(lerp(9, 2, low) * scale, lerp(60, 16, low) * scale, lerp(1 / 3, 0.1, low), lerp(0.8, 1.1, low));
};
/* under water the water hides what is far, and a coral is a metre high: there the strokes go sooner. RANKN, uStand: the
   low growth's near tiles, and what stands for them beyond, never go further than the standard (HERB in brush.js) */
const rankIn = under => {
  if (under) {
    RANKD.set(14, 90, 0.2, 0.7);
    RANKL.set(4, 42, 0.2, 3);
  } else {
    RANKD.set(70, 280, 1 / 3, 0.5);
    RANKL.set(5, 70, 0.25, 2.6);
  }
  builtFor.plants.copy(RANKD);
  RANKN.copy(RANKL);
  RANKD.x *= scale;
  RANKD.y *= scale;
  /* the low growth never gives way: that saves a frame 0.3 to 0.8 ms, and costs a meadow its grass */
  RANKL.x *= Math.max(1, scale);
  RANKL.y *= Math.max(1, scale);
  uniforms.uStand.value.set(RANKN.x, RANKN.y);
};
export const keepAt = (dist, range = RANKD) => 1 - (1 - range.z) * smooth(range.x, range.y, dist);
function ranked(part, lensZoom) {
  const ranks = part.rk,
    box = part.box;
  /* the nearest the middle of one of the region's strokes can be: on the map, so never more than it is */
  const dx = Math.max(0, box[0] - cam.x, cam.x - box[1]),
    dz = Math.max(0, box[2] - cam.z, cam.z - box[3]),
    keep = keepAt((part.d = Math.hypot(dx, dz)) * lensZoom, part.reef ? RANKC : RANKD);
  let lo = 0,
    hi = ranks.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ranks[mid] < keep) lo = mid + 1;
    else hi = mid;
  }
  part.M.geometry.instanceCount = lo;
}
/* is any of it in the picture, or of its image in the water (a piece of a region; a whole one goes by its ball, seen) */
const pieceSeen = (part, mirrored) => {
  const box = part.box;
  scratchBox.min.set(box[0], mirrored ? 2 * SEA - box[5] : box[4], box[2]);
  scratchBox.max.set(box[1], mirrored ? 2 * SEA - box[4] : box[5], box[3]);
  return frustum.intersectsBox(scratchBox);
};
const LOWREACH = 86,
  lowAll = () =>
    UNDER ? LOWREACH * 0.75 : LOWREACH; /* how far the low growth shows with the eye's own lens: less far under water */
const frustum = new THREE.Frustum(),
  projView = new THREE.Matrix4(),
  sphere = new THREE.Sphere();
/* THE LOW GROWTH (herbs.js, under water seabed.js) is painted in tiles, at two levels: 0, a quarter of a region, from
   here to LOWREACH; 1, its fine touches, in tiles a third as wide, painted only where the lens is near (NEARLOW, in
   units as the eye's own lens sees them) and let go when it has left. RANKL is for it what RANKD is for the trees.
   Through a long lens it shows further off, as far as a herd may be looked at (LOWLOD): it comes in there as slowly as
   the lens draws in. A tile is painted a piece at a time (WORKLOW ms a frame), so that a rich one never holds up a
   frame */
export const RANKL = new THREE.Vector4(5, 70, 0.25, 2.6),
  RANKN = RANKL.clone(),
  LOWLOD = new THREE.Vector2(LOWREACH * 0.6, LOWREACH * 0.95);
/* is a tile of fine touches (level: its level) near enough to be painted, at dist through the lens lensZoom. Level 2 is
   the ground close to the eye (sward.js; not under water): it shows to 30, and through a long lens no further than its
   REACH */
const nearBy = (level, dist, lensZoom, far = 1) =>
  level < 2 ? dist * lensZoom < NEARLOW * far : !UNDER && dist * lensZoom < NEARBED * far && dist < lowFar * 0.7 * far;
/* the ground close to the eye is painted before it comes into the picture: what lies beside the picture too, as far as
   some 75 degrees from where the eye looks, or the grass would be seen to grow along its edge as the head turns */
const beside = piece => {
  const x = piece.cx - cam.x,
    z = piece.cz - cam.z;
  return x * viewAhead[0] + z * viewAhead[2] > 0.26 * Math.hypot(x, z) - piece.half * 1.5;
};
const NEARLOW = 17,
  NEARBED = 31,
  WORKLOW = 4,
  FULL_LENS = Math.tan((25 * Math.PI) / 180) / Math.tan((26 * Math.PI) / 180);
let lowFar = LOWREACH;
const tile = (cx, cz, half, level) => ({
  cx,
  cz,
  half,
  k: level,
  lo: 0,
  hi: -1e9,
  d: 1e9,
  o: null,
  work: null,
  sub: level
    ? []
    : [1, 2].flatMap(subLevel =>
        [-1, 0, 1].flatMap(row =>
          [-1, 0, 1].map(col => tile(cx + (col * half * 2) / 3, cz + (row * half * 2) / 3, half / 3, subLevel))
        )
      )
});
/* side by side tiles to a region: 2 on land; 4 under water, where a meadow of sea grass has many strokes and most of
   them are soon too far to show */
const tilesOf = (region, side) =>
  Array.from({length: side * side}, (_, i) =>
    tile(
      region.cx + (((i % side) + 0.5) / side - 0.5) * REGION,
      region.cz + ((((i / side) | 0) + 0.5) / side - 0.5) * REGION, REGION / side / 2, 0
    )
  );
for (const region of regions) region.tiles = tilesOf(region, 2);
export function dropTile(piece) {
  if (piece.o && piece.o.M) {
    scene.remove(piece.o.M);
    piece.o.M.geometry.dispose();
  }
  piece.o = piece.work = null;
  for (const sub of piece.sub) dropTile(sub);
}
/* how near the nearest of a tile can be: a clump stands a little over its edge, a reed some metres over its ground.
   Never more than it is, or a stroke would pop: once it is painted it is measured from the middles of its strokes (box,
   flora.js) */
function tileDist(piece, whole) {
  const box = !whole && piece.o && piece.o.box;
  if (box)
    return Math.hypot(
      Math.max(0, box[0] - cam.x, cam.x - box[1]), Math.max(0, box[2] - cam.y, cam.y - box[3]),
      Math.max(0, box[4] - cam.z, cam.z - box[5])
    );
  return Math.hypot(
    Math.max(0, Math.abs(cam.x - piece.cx) - piece.half - 2), Math.max(0, Math.abs(cam.z - piece.cz) - piece.half - 2),
    Math.max(0, cam.y - piece.hi - 3)
  );
}
const scratchBox = new THREE.Box3();
function tileSeen(piece) {
  const box = piece.o && piece.o.box;
  if (box) {
    scratchBox.min.set(box[0] - 0.7, box[2] - 0.7, box[4] - 0.7);
    scratchBox.max.set(box[1] + 0.7, box[3] + 0.7, box[5] + 0.7);
  } else {
    scratchBox.min.set(piece.cx - piece.half - 1, piece.lo - 0.5, piece.cz - piece.half - 1);
    scratchBox.max.set(piece.cx + piece.half + 1, piece.hi + 3, piece.cz + piece.half + 1);
  }
  return frustum.intersectsBox(scratchBox);
}
function tileShape(piece) {
  piece.lo = 1e9;
  piece.hi = -1e9;
  for (let j = 0; j <= 6; j++)
    for (let i = 0; i <= 6; i++) {
      const height = heightAt(piece.cx + (i / 3 - 1) * piece.half, piece.cz + (j / 3 - 1) * piece.half);
      if (height < piece.lo) piece.lo = height;
      if (height > piece.hi) piece.hi = height;
    }
  for (const sub of piece.sub) {
    sub.lo = piece.lo;
    sub.hi = piece.hi;
  }
}
/* what is still to be painted of a tile, for the nearest of which is painted first: calls owe(tile, how soon) */
function tileOwes(piece, lensZoom, owe) {
  if (piece.hi < -1e8) tileShape(piece);
  /* reeds stand so deep at the most, and where a world has water lilies those lie over deeper water (flora.js) */
  if (piece.hi < SEA - (W.low.some(kind => kind.def.kind === 'lily') ? 2.1 : 0.4)) return;
  const dist = (piece.d = tileDist(piece, true));
  if (!piece.o) {
    if (dist < lowAll() * 1.46 || (dist < lowFar * 1.46 && tileSeen(piece))) owe(piece, dist + 15);
    return;
  }
  if (dist * lensZoom < NEARBED)
    for (const sub of piece.sub)
      if (!sub.o && nearBy(sub.k, (sub.d = tileDist(sub, true)), lensZoom)) {
        if (tileSeen(sub)) owe(sub, sub.d - 28 + sub.k * 8);
        else if (sub.k > 1 && beside(sub)) owe(sub, sub.d + 8);
      }
}
/* paint on it for a while; true when it is done */
function paintTile(piece, early) {
  if (!piece.work) piece.work = hooks.herbs(piece, piece.k, early);
  const deadline = performance.now() + WORKLOW;
  try {
    do {
      const step = piece.work.next();
      if (step.done) {
        piece.o = step.value || {M: null};
        piece.work = null;
        return true;
      }
    } while (performance.now() < deadline);
    return false;
  } catch (error) {
    console.error(error);
    piece.o = {M: null};
    piece.work = null;
    return true;
  }
} /* a tile that fails stays bare; the rest goes on */
/* does anything grow in a region: on its land, or, round an island with a reef, on the bed of its sea. Until 2026-12-21
   only regions with land in them were asked, and all corals further out were never painted */
/* a flooded forest stands where no land shows (W.flood) */
const grows = region => region.land || ((!!W.reef || W.flood > 0) && W.plantsIn[region.k].length > 0);
/* and on the plants of a region, the same way */
function paintPlants(region, early) {
  if (!region.work) region.work = hooks.plants(region, early);
  const deadline = performance.now() + WORKLOW;
  try {
    do {
      const step = region.work.next();
      if (step.done) {
        region.pl = step.value;
        region.work = null;
        return true;
      }
    } while (performance.now() < deadline);
    return false;
  } catch (error) {
    console.error(error);
    region.pl = {Ms: [], parts: [], sm: null};
    region.work = null;
    return true;
  }
}
/* a tile in this frame: how many of its strokes are drawn, the nearer tiles over the further ones. whole: each stroke in
   all its pieces */
function showTile(piece, visible, lensZoom, whole = false, order = 7.5 + 0.3 * Math.max(0, 1 - tileDist(piece) / 260)) {
  const built = piece.o,
    dist = (piece.d = tileDist(piece)),
    wholeDist = tileDist(piece, true);
  if (!built) return;
  if ((piece.k && !nearBy(piece.k, wholeDist, lensZoom, 1.6)) || wholeDist > lowFar * 1.75) {
    dropTile(piece);
    return;
  } /* by the whole tile, as when it was begun, or one with a few plants in its far corner would come and go */
  if (built.M) {
    const mesh = built.M,
      ranks = built.rk,
      keepShare = keepAt(dist * lensZoom, piece.k ? RANKN : RANKL);
    visible = visible && dist < lowFar * 1.5 && tileSeen(piece);
    let lo = 0,
      hi = ranks.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ranks[mid] < keepShare) lo = mid + 1;
      else hi = mid;
    }
    mesh.visible = visible && lo > 0;
    mesh.geometry.instanceCount = lo;
    mesh.coarse(whole || dist * lensZoom < (piece.k ? 8 : 16) ? 0 : 1);
    mesh.renderOrder = order;
  }
  for (const sub of piece.sub) showTile(sub, visible, lensZoom, whole, order + (sub.k > 1 ? -1e-4 : 1e-4));
} /* the ground under what stands on it */

/* a new world on the easel: the light, the land, the sky; the rest is painted region by region in the frames that
   follow */
export function setWorld(world, time) {
  W = world;
  layWater(W);
  beginShadeGrids();
  startTime = time;
  NOW = time;
  uniforms.uT0.value = time;
  uniforms.uSea.value = SEA;
  const landGoesOn = LAYOUTS[world.layout].out;
  UNDER = !!world.under;
  rankIn(UNDER);
  SURF = world.surf || 0;
  attenuation = world.att || 0;
  bedFall = (world.reef && world.reef.sea.fall) || 0.05;
  uniforms.uUnder.value = UNDER ? 1 : 0;
  uniforms.uFlood.value = world.flood > 0 ? 1 : 0;
  uniforms.uClear.value = world.reef ? world.reef.sea.clear || REEF_CLEAR : world.biomeDef.dark || 1;
  uniforms.uRed.value = (world.reef && world.reef.sea.red) || 0;
  uniforms.uBed.value = world.bed;
  uniforms.uOut.value.set(world.out.dx, world.out.dz, world.out.off, world.out.base);
  seaMesh.visible = waterMesh.visible = !UNDER;
  const dark = world.biomeDef.dark >= DARK_WATER;
  /* and it lies sheltered: each stroke has its colour from near where it lies, so that what is mirrored can still be read */
  uniforms.uRipple.value = dark ? 0.28 : 0.8;
  capMesh.visible = blownMesh.visible = false;
  rolling(!!world.rolling);
  if (world.rolling) uniforms.uRollS.value.set(world.rolling.high, world.rolling.caps, world.rolling.streaks, 0);
  if (!levelSheet) levelSheet = seaMesh.geometry;
  seaMesh.geometry = world.rolling ? (wavySheet = wavySheet || rollingSheet()) : levelSheet;
  for (const region of regions) {
    for (const key of ['l1', 'l2', 'pl']) {
      const old = region[key];
      if (old) {
        for (const mesh of old.Ms || [old.M]) {
          scene.remove(mesh);
          mesh.geometry.dispose();
        }
        region[key] = null;
      }
    }
    region.work = null;
    for (const piece of region.tiles) {
      dropTile(piece);
      piece.hi = -1e9;
    }
    const side = UNDER ? 4 : 2;
    if (region.tiles.length !== side * side) region.tiles = tilesOf(region, side);
  }
  BLOOMS = world.under
    ? []
    : world.low
        .filter(entry => entry.def.kind === 'flower' && entry.def.where !== 'field')
        .map(entry => ({k: entry.k, col: colOf(entry.def), amount: entry.amount, where: entry.def.where}));
  {
    const grasses = world.low.filter(entry => entry.def.kind === 'grass');
    SILKS = grasses
      .map((entry, i) => ({col: entry.def.silk, only: grasses.length < 2, first: !i}))
      .filter(silk => silk.col);
    RIMS = world.low
      .filter(entry => entry.def.where === 'rim')
      .map(entry => ({low: entry, col: colOf(entry.def), tint: entry.def.tint}));
  }
  FIELDS = world.low
    .filter(entry => entry.def.where === 'field' || (entry.def.kind === 'cushion' && entry.def.where === 'meadow'))
    .map(entry => ({
      k: entry.k, col: colOf(entry.def), th: lerp(0.6, 0.5, entry.amount) + (entry.def.rare || 0),
      tint: entry.def.tint ? entry.def.tint : entry.def.kind === 'grass' ? 0.55 : entry.def.kind === 'cushion' ? (world.ground.cushions ?? 0.22) : 0.1, low: entry,
      touches: entry.def.touches, tints: entry.def.tints
    }));
  {
    let sum = [0, 0, 0],
      total = 0;
    for (const flora of world.flora) {
      if (flora.def.small) continue;
      const leafColour = flora.leaf
        ? Array.isArray(flora.leaf[0])
          ? flora.leaf[0]
          : flora.leaf
        : mix3(flora.def.trunk, world.ground.grassA, 0.5);
      sum = add(sum, times(leafColour, flora.share));
      total += flora.share;
    }
    CANOPY = total ? times(sum, 0.8 / total) : [0.06, 0.12, 0.05];
  }
  openShower(world);
  setLights();
  bakeShade();
  if (W.dunes || W.stacks) bakeOpen();
  beginDay();
  uploadHeights();
  paintTerrain();
  let base = 0;
  for (const region of regions) {
    region.off = (region.rim && !landGoesOn) || !!LAYOUTS[world.layout].open;
    if (region.off) {
      region.land = false;
      continue;
    }
    regionShape(region);
    buildGround(region.k, 0, broadStrokes, base, true, time);
    base += BROAD_COUNT;
  }
  broadStrokes.n = base;
  broadMesh.sync();
  paintSky();
  paintFar();
  farWood.n = 0;
  if (W.biomeDef.ridges || W.biomeDef.farbanks) paintFarWood(farWood, W);
  if (W.biomeDef.heath) paintHeath(farWood, W, startTime);
  farWoodMesh.sync();
  paintDunes();
  bergs.paint(W);
  towers.paint(W, day);
  afloat.paint(W);
  paintCracks();
  crackMesh.sync();
  crustStrokes.n = 0;
  if (W.lagoon && W.lagoon.crust) paintCrust(crustStrokes, W, startTime);
  if (W.biomeDef.drifts) paintBareGround(crustStrokes, W, startTime);
  crustMesh.sync();
  driftStrokes.n = 0;
  if (W.snow ? W.biomeDef.scour : RIMS.length || FIELDS.some(field => field.touches))
    paintDrifts(driftStrokes, W, startTime, {fields: FIELDS.filter(field => field.touches), rims: RIMS});
  driftMesh.sync();
  driftMesh.visible = driftStrokes.n > 0;
  if (hooks.world) hooks.world(world, time);
  beginShades();
}

function seen(region, mirrored) {
  sphere.center.set(region.cx, mirrored ? 2 * SEA - region.cy : region.cy, region.cz);
  sphere.radius = region.rad;
  return frustum.intersectsSphere(sphere);
}
/* which way the eye looks, from how its head is turned */
export function look() {
  const cosPitch = Math.cos(cam.pitch),
    sinPitch = Math.sin(cam.pitch);
  viewAhead[0] = Math.sin(cam.yaw) * cosPitch;
  viewAhead[1] = sinPitch;
  viewAhead[2] = -Math.cos(cam.yaw) * cosPitch;
}
/* shown: onto the canvas; a photograph is painted behind it. again: what is there already, once more, to measure what
   it takes (pace.js); no work that is still owed is done for it */
export function render(time, dt, shown = true, again = false) {
  NOW = time;
  rankIn(UNDER);
  look();
  if (day) passDay(time);
  /* a reef with land on it: how far is the eye's lens through the surface of its sea? Wholly under, and the picture
     is the water's; with the surface on the lens the picture is the air's, and the water's is painted after it */
  SUNKEN = lightSets ? clamp((SEA + LENS - cam.y) / (2 * LENS), 0, 1) : 0;
  const crossing = SUNKEN > 0 && SUNKEN < 1;
  if (lightSets && DIVED !== SUNKEN >= 1) lightOf((DIVED = SUNKEN >= 1));
  uLine.value = crossing ? -0.1 + 1.2 * SUNKEN : -1;
  /* under water: past this the water has hidden everything */
  const sight = UNDER || DIVED ? 3.4 / uniforms.uHaze.value : 1e9;
  if (camera.fov !== cam.fov) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  /* with the surface on its lens, the air is seen from just over the water */
  const eyeY = crossing ? Math.max(cam.y, SEA + LENS_CLEAR) : cam.y;
  camera.position.set(cam.x, eyeY, cam.z);
  camera.lookAt(cam.x + viewAhead[0], eyeY + viewAhead[1], cam.z + viewAhead[2]);
  camera.updateMatrixWorld();
  uniforms.uTime.value = time;
  uniforms.uGale.value.z = WIND.v * time;
  uniforms.uSurge.value.set(...swellPhases(time));
  if (W.rolling) {
    rollNow(W, time, cam);
    uniforms.uRollS.value.w = calmNow();
    uniforms.uSeen.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  }
  moveShower(time - startTime);
  if (plumeMesh.visible = smoking()) {
    smoke(plumeStrokes, time);
    plumeMesh.sync();
  }
  uniforms.uWash.value = smooth(0, 2.2, time - startTime);
  uniforms.uTone.value = 0.2 + 0.8 * smooth(1.4, 6.5, time - startTime);
  const cosView = Math.cos(
    Math.min(1.5, Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.hypot(1, camera.aspect)) + 0.06)
  );
  if (hooks.step) hooks.step(dt, time, cosView);
  const lensZoom = Math.tan((cam.fov * Math.PI) / 360) / Math.tan((26 * Math.PI) / 180);
  lowFar = lowAll() / Math.min(1, Math.max(lensZoom / FULL_LENS, 0.5));
  LOWLOD.set(lowFar * 0.6, lowFar * 0.95);
  /* painting that is still owed: trees for every region, middle strokes for every region, fine strokes and low growth
     near the eye. A few each frame. */
  {
    const startMs = performance.now(),
      early = time - startTime < 9,
      now = day && holdLight();
    /* what stands still is painted in the light the world opened with */
    if (day) {
      putLight(home);
      isHome = true;
    }
    let fineCount = 0,
      farthest = null,
      farthestDist = 0;
    for (const region of regions) {
      region.d = Math.hypot(region.cx - cam.x, region.cy - cam.y, region.cz - cam.z);
      if (region.l2) {
        fineCount++;
        if (region.d > farthestDist) {
          farthestDist = region.d;
          farthest = region;
        }
      }
    }
    for (let pass = again ? 24 : 0; pass < 24 && performance.now() - startMs < 5; pass++) {
      let best = null,
        bestDist = 1e9,
        what = 0;
      for (const region of regions) {
        if (region.off || region.d > sight + region.rad + 40) continue;
        if (hooks.herbs && region.land && region.l1 && region.d < lowFar * 1.5 + region.rad)
          for (const piece of region.tiles)
            tileOwes(piece, lensZoom, (owed, dist) => {
              if (dist < bestDist) {
                bestDist = dist;
                best = owed;
                what = 5;
              }
            });
        const job =
          !region.pl && grows(region) && hooks.plants
            ? 1
            : !region.l1
              ? 2
              : !region.l2 && region.d < 70 + region.rad * 0.3
                ? 3
                : 0;
        if (!job) continue;
        const score = region.d + (job === 2 ? 60 : job === 1 ? -40 : 0);
        if (score < bestDist) {
          bestDist = score;
          best = region;
          what = job;
        }
      }
      if (!best) break;
      if (what === 5) {
        if (!paintTile(best, early)) break;
      } else if (what === 1) {
        if (!paintPlants(best, early)) break;
      } else if (what === 2) best.l1 = fineLayer(best, 1, time);
      else {
        best.l2 = fineLayer(best, 2, time);
        fineCount++;
      }
    }
    if (fineCount > 26 && farthest && farthest.d > 120) {
      scene.remove(farthest.l2.M);
      farthest.l2.M.geometry.dispose();
      farthest.l2 = null;
    }
    if (day) {
      putLight(now);
      isHome = false;
    }
  }
  projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projView);
  view = {sight, lensZoom, crossing, eyeY};
  ranksFrom();
  paintMirror();
  paintPicture(picture, below);
  if (!shown) return;
  varnish.uGlowLod.value = Math.log2(finer);
  varnish.uWhole.value.set(0, 0, picture.width, picture.height);
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}
/* how the frame is seen: how far the water lets the eye see, how much closer than its own lens the lens is, whether the
   surface of a reef's sea stands on it, and how high it is for what is over that */
let view = null;
/* what is drawn of each plant from here */
function ranksFrom() {
  /* a plant far off is a few pixels: half the pieces to a stroke will do, then a quarter, and fewer strokes (ranked). A
     narrow lens brings it nearer. Of a quarter a pointed stroke is a bare diamond: on a stretched picture (FINE) that
     is large enough to see, and it stays at half; so does it on a giant that stands twice as high as other trees, against
     the sky (canopy, of its region) */
  if (W.reef) reefRanks(DIVED ? -1 : Math.max(cam.y - SEA, 0.01));
  for (const region of regions) if (region.pl) for (const part of region.pl.parts) ranked(part, view.lensZoom);
}
function paintMirror() {
  /* the mirror image: the same world upside down, seen with the same eye; none while no water is in sight */
  snowMesh.visible = crackMesh.visible = crustMesh.visible = false;
  if (!UNDER && !DIVED && waterInSight(camera, projView)) {
    uniforms.uMirror.value = -1;
    seaMesh.visible = waterMesh.visible = capMesh.visible = blownMesh.visible = false;
    uniforms.uRes.value.set(mirror.width, mirror.height);
    uniforms.uPiece.value.set(0, 0, 1);
    broadMesh.coarse(1);
    /* its trees with fewer strokes (thin), and back again below */
    RANKD.x *= insight.thin;
    RANKD.y *= insight.thin;
    ranksFrom();
    if (hooks.mirror) hooks.mirror(true);
    for (const region of regions) {
      if (region.off) continue;
      /* a flooded forest has its image, though its ground lies under the water */
      const visible = (region.hi > SEA || W.flood > 0) && region.d < 420 && seen(region, true);
      if (region.l1) {
        region.l1.M.visible = visible && region.d < 110;
        region.l1.M.coarse(1);
      }
      if (region.l2) region.l2.M.visible = false;
      for (const piece of region.tiles) {
        if (piece.o && piece.o.M) piece.o.M.visible = false;
        for (const sub of piece.sub) if (sub.o && sub.o.M) sub.o.M.visible = false;
      }
      if (region.pl) {
        for (const part of region.pl.parts) {
          /* what stands under the sea has no image in it */
          const mesh = part.M;
          mesh.visible = !part.reef && visible && region.d < 300 && (insight.off || !part.cut || pieceSeen(part, true));
          mesh.coarse(2);
        }
        if (region.pl.sm) region.pl.sm.visible = false;
      }
    }
    renderer.setRenderTarget(mirror);
    renderer.clear();
    renderer.render(scene, camera);
    seaMesh.visible = waterMesh.visible = true;
    capMesh.visible = !!W.rolling && W.rolling.caps > 0;
    blownMesh.visible = !!W.rolling && W.rolling.streaks > 0.05;
    broadMesh.coarse(0);
    rankIn(UNDER);
    ranksFrom();
    if (hooks.mirror) hooks.mirror(false);
  }
}
/* THE PICTURE, as the eye stands, onto the canvases air and, while the surface of a reef's sea stands on the lens, water:
   the live ones, or for a photograph (photo.js) one piece of a finer picture after the other (piece: how far from its
   left and lower edge, and how many of its pixels stand in one of the standard's, side by side). A piece is painted as
   the whole is, and only what falls on it is kept (the canvas's viewport), so that no seam can show; and every stroke
   in all its pieces, however small it is */
function paintPicture(air, water, piece = null) {
  const {sight, lensZoom, crossing, eyeY} = view,
    pieces = level => (piece ? 0 : level);
  if (piece && crossing) {
    camera.position.y = eyeY;
    camera.updateMatrixWorld();
    ranksFrom();
  }
  uniforms.uMirror.value = 1;
  uniforms.uRes.value.set(picture.width / finer, picture.height / finer);
  if (piece) uniforms.uPiece.value.copy(piece);
  else uniforms.uPiece.value.set(0, 0, finer);
  uniforms.uGrain.value = uniforms.uPiece.value.z > 1 ? 0.13 : 0;
  seaMesh.visible = waterMesh.visible = !UNDER && !DIVED;
  /* what the open sea has on it and round it is not seen from below: whitecaps, foam, clouds, an iceberg far off */
  if (W.rolling) {
    capMesh.visible = !DIVED && W.rolling.caps > 0;
    blownMesh.visible = !DIVED && W.rolling.streaks > 0.05;
    farMesh.visible = !DIVED;
  } else farMesh.visible = true;
  /* nor has it a bed in sight: under the eye the water goes on down into the dark (seaCol in brush.js) */
  const bedless = DIVED && !!W.reef.sea.open;
  terrainMesh.visible = !bedless;
  snowMesh.visible = snowFalls && !DIVED;
  crackMesh.visible = crackStrokes.n > 0;
  crustMesh.visible = crustStrokes.n > 0;
  for (const region of regions) {
    if (region.off) continue;
    const visible = !bedless && region.d < sight + region.rad && seen(region, false);
    if (region.l1) {
      region.l1.M.visible = visible && region.d < 135 + region.rad;
      region.l1.M.coarse(0);
    }
    if (region.l2) region.l2.M.visible = visible && region.d < 62 + region.rad;
    if (region.pl) {
      for (const part of region.pl.parts) {
        part.M.visible = visible && part.M.geometry.instanceCount > 0 && (!part.cut || pieceSeen(part));
        part.M.coarse(
          pieces(
            part.reef || (part.cut && UNDER)
              ? part.d * lensZoom < 12
                ? 0
                : part.d * lensZoom < 45
                  ? 1
                  : 2
              : part.cut
                ? part.d * lensZoom < 75
                  ? 0
                  : part.d * lensZoom < (W.biomeDef.canopy ? 420 : 180) || FINE
                    ? 1
                    : 2
                : region.d * lensZoom < 85
                  ? 0
                  : region.d * lensZoom < 190 || FINE
                    ? 1
                    : 2
          )
        );
      }
      if (region.pl.sm) region.pl.sm.visible = visible && region.d < 330;
    }
    for (const t of region.tiles) showTile(t, visible, lensZoom, piece);
  }
  /* from under a reef's sea no sun, moon or star is seen: they are the last strokes of the sky */
  bergs.seen(!DIVED);
  afloat.seen(!DIVED);
  if (lightSets) skyMesh.geometry.instanceCount = DIVED ? Math.min(SKY_COUNT, skyStrokes.n) : skyStrokes.n;
  renderer.setRenderTarget(air);
  renderer.clear();
  if (crossing && !piece) onlyRows(air, uLine.value - EDGE, 1);
  renderer.render(scene, camera);
  air.scissorTest = false;
  if (crossing) {
    /* nothing of the land is seen from under the water, and the corals in full */
    reefRanks(-1);
    for (const region of regions) {
      if (region.pl)
        for (const part of region.pl.parts)
          if (part.reef) ranked(part, lensZoom);
          else part.M.visible = false;
      for (const piece of region.tiles) {
        if (piece.o && piece.o.M) piece.o.M.visible = false;
        for (const sub of piece.sub) if (sub.o && sub.o.M) sub.o.M.visible = false;
      }
    }
    lightOf(true);
    seaMesh.visible = waterMesh.visible = snowMesh.visible = false;
    bergs.seen(false);
    afloat.seen(false);
    skyMesh.geometry.instanceCount = Math.min(SKY_COUNT, skyStrokes.n);
    camera.position.y = Math.min(cam.y, SEA - LENS_CLEAR);
    camera.updateMatrixWorld();
    renderer.setRenderTarget(water);
    renderer.clear();
    if (!piece) onlyRows(water, 0, uLine.value + EDGE);
    renderer.render(scene, camera);
    water.scissorTest = false;
    lightOf(false);
  }
}
/* in the crossing each side of the surface is painted only as far as it is seen, up to the waterline or down to it: both
   whole were 43 ms a frame over a dense reef. EDGE: so much further, for the line is uneven and the glow reaches over it */
const EDGE = 0.16;
function onlyRows(target, from, to) {
  const low = Math.floor(clamp(from, 0, 1) * target.height),
    high = Math.ceil(clamp(to, 0, 1) * target.height);
  target.scissor.set(0, low, target.width, Math.max(high - low, 1));
  target.scissorTest = true;
  renderer.setRenderTarget(target);
}
/* FOR A PHOTOGRAPH (photo.js): the frame that is on the canvas, painted again behind it at the top of the scale. The light
   that spreads in the varnish and the mirror image are taken from that whole frame, at the size they have there; the
   rest is painted anew, piece by piece (paintPiece). Plants that left strokes out of memory (thinned, flora.js) are
   painted again with all of them, dry, in place of the others. A generator, which lets go now and then; it gives what
   puts everything back */
const DRY = 1000;
export function* paintRich() {
  const was = [scale, builtFor.scale],
    swapped = [];
  const back = () => {
    for (const [region, own] of swapped) {
      for (const mesh of region.pl.Ms) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      region.pl = own;
    }
    setScale(...was);
  };
  setScale(TOP);
  /* not while the world is still being painted on: some of those strokes are yet to come */
  if (NOW - startTime > 25)
    for (const region of regions) {
      if (!region.pl || !region.pl.thinned || !seen(region, false)) continue;
      const work = hooks.plants(region, false);
      let step;
      while (!(step = atHome(() => work.next())).done) yield;
      for (const mesh of step.value.Ms) {
        const data = mesh.userData.arr;
        for (let at = 11; at < data.length; at += STROKE_SIZE) data[at] -= DRY;
      }
      for (const mesh of region.pl.Ms) mesh.visible = false;
      swapped.push([region, region.pl]);
      region.pl = step.value;
    }
  render(NOW, 0, false);
  return back;
}
/* is the surface of a reef's sea on the lens: then a piece is painted twice, and needs a canvas more (water) */
export const onLens = () => view.crossing;
/* the piece of a picture of width by height whose left lower corner is at (x, y), painted on air (and water) and
   varnished on out; all three have the size of the piece */
export function paintPiece({air, water, out}, x, y, width, height) {
  for (const canvas of [air, water]) if (canvas) canvas.viewport.set(-x, -y, width, height);
  paintPicture(air, water, new THREE.Vector3(x, y, (width / picture.width) * finer));
  varnish.tPic.value = air.texture;
  varnish.tBelow.value = (water || air).texture;
  varnish.uGlowLod.value = Math.log2(finer);
  varnish.uWhole.value.set(x, y, width, height);
  renderer.setRenderTarget(out);
  renderer.render(postScene, postCam);
  renderer.setRenderTarget(null);
  varnish.tPic.value = picture.texture;
  varnish.tBelow.value = below.texture;
}
export const debug = {
  renderer, scene, camera, reg: regions, U: uniforms, LOOKS, picture, mirror, below, tick: time => passDay(time),
  /* the black light of a day that passes (/check): painted in its own light, and then no light at all */
  dark() {
    const none = look => {
      const colours = v => (typeof v === 'number' || !v ? v : Array.isArray(v[0]) ? v.map(colours) : [0, 0, 0]);
      return {...Object.fromEntries(Object.keys(look).map(key => [key, colours(look[key])])), water: [1e-4, 1e-4, 1e-4]};
    };
    for (const key of ['own', 'late', 'night', 'grey', 'greyNight', 'storm']) palette[key] = none(palette[key]);
    palette.clear = palette.clear.map(stops => stops.map(([height, look]) => [height, none(look)]));
    for (const key in LOOKS) if (LOOKS[key].sun) Object.assign(LOOKS[key], none(LOOKS[key]));
    paintSky(); /* the stars keep the colour they were laid in */
  },
  layers: {SKY: skyStrokes, G0: broadStrokes, WATER: waterStrokes, FARL: farStrokes, FLAKES: flakeStrokes}
};
