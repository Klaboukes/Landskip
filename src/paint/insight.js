// Can the eye see any water? The mirror image is the whole land painted a second time, 1 to 3 ms of a frame, and it was
// painted in every frame: in a quarter of the views no water showed at all, for the land lay before it (2026-12-25: 87 of
// 384 views in 24 worlds). All water lies on one level (SEA), so it is a sum: the places where the ground lies under it, and
// the land between each of them and the eye.
// It may say that water is seen where none is (that costs time), never the other way: then a pond would come into sight with
// an old image in it. So the land that hides is taken lower than it is, the eye higher and the picture wider. Only to leave
// out of the image what cannot show in the water that is seen was tried as well, and saved nothing.
import * as THREE from 'three';
import {MAP, GRID, HALF, SEA, TAU, groundAt} from '../world/world.js';

/* the map in squares of SPAN of its heights to a side. WET: ground so little above the water counts as water. LIFT: how
   much higher than it stands the eye is taken to be */
const SPAN = 2, SQUARES = (GRID - 1) / SPAN, SIZE = MAP / SQUARES, WET = 0.2, LIFT = 0.5;
/* past the map: so many ways round, and how far out on each */
const WAYS = 96, OUT = [240, 260, 285, 315, 350, 395, 450, 520, 610, 730, 900, 1200, 1700, 2600, 4200, 8000];
/* the places are looked at anew by turns, all of them in so many frames; all at once where the eye has gone further than
   JUMP since the last frame (another world, a look from the console) */
const TURNS = 10, JUMP = 1.5;

/* thin: in the mirror image the trees let their strokes go from this share of the distance on: the ripples break them up
   there (0.7 to 1.2 ms where a wood stands by water). In the picture itself it shows: a tall tree far off against the
   sky turned to rags. off: the mirror is painted always, and whole, as it was before: to set the two side by side (with
   thin at 1) */
export const insight = {off: false, thin: 0.6};

const hides = new Float32Array(SQUARES * SQUARES); // how high the land surely stands in a square and all round it
let places = [], // where water is: {x, z, half: half its width, seen: whether no land stands before it}
  turn = 0,
  always = true;
const last = new THREE.Vector3(1e9, 0, 0);

/* a new world: where its water is */
export function layWater(W) {
  const heights = W.h, low = new Float32Array(SQUARES * SQUARES);
  places = [];
  last.x = 1e9;
  /* the open sea is all water, and on a plain of salt the crust itself mirrors */
  always = !!W.rolling || W.layout === 'saltflat';
  if (always || W.under) return;
  for (let j = 0; j < SQUARES; j++)
    for (let i = 0; i < SQUARES; i++) {
      let least = 1e9;
      for (let v = 0; v <= SPAN; v++)
        for (let u = 0; u <= SPAN; u++) least = Math.min(least, heights[(j * SPAN + v) * GRID + i * SPAN + u]);
      low[j * SQUARES + i] = least;
      if (least < SEA + WET)
        places.push({x: (i + 0.5) * SIZE - HALF, z: (j + 0.5) * SIZE - HALF, half: SIZE / 2, seen: true});
    }
  for (let j = 0; j < SQUARES; j++)
    for (let i = 0; i < SQUARES; i++) {
      let least = 1e9;
      for (let v = Math.max(j - 1, 0); v <= Math.min(j + 1, SQUARES - 1); v++)
        for (let u = Math.max(i - 1, 0); u <= Math.min(i + 1, SQUARES - 1); u++)
          least = Math.min(least, low[v * SQUARES + u]);
      hides[j * SQUARES + i] = least;
    }
  for (let way = 0; way < WAYS; way++)
    OUT.forEach((from, ring) => {
      const to = OUT[ring + 1] || from * 1.5, middle = ((way + 0.5) / WAYS) * TAU, far = (from + to) / 2;
      let least = 1e9;
      for (let k = 0; k < 6; k++) {
        const angle = ((way + ((k * 0.37) % 1)) / WAYS) * TAU, there = from + ((to - from) * (k + 0.5)) / 6;
        least = Math.min(least, groundAt(W, Math.cos(angle) * there, Math.sin(angle) * there));
      }
      const half = Math.max((to - from) / 2, (far * Math.PI) / WAYS);
      if (least < SEA + WET) places.push({x: Math.cos(middle) * far, z: Math.sin(middle) * far, half, seen: true});
    });
}

/* does no land of the map surely stand before it? */
function inSight(place, eye) {
  const eyeY = eye.y + LIFT, x = place.x - eye.x, z = place.z - eye.z,
    far = Math.hypot(x, z), steps = Math.floor((far - place.half) / SIZE);
  for (let k = 1; k < steps; k++) {
    const t = (k * SIZE) / far,
      i = Math.floor((eye.x + x * t + HALF) / SIZE),
      j = Math.floor((eye.z + z * t + HALF) / SIZE);
    if (i < 0 || j < 0 || i >= SQUARES || j >= SQUARES) {
      if (t > 0.5) break;
      continue;
    }
    if (hides[j * SQUARES + i] > eyeY + (SEA - eyeY) * t) return false;
  }
  return true;
}

const at = new THREE.Vector4();
export function waterInSight(camera, projView) {
  if (always || insight.off) return true;
  const eye = camera.position, jumped = last.distanceTo(eye) > JUMP, scale = camera.projectionMatrix.elements;
  last.copy(eye);
  turn = (turn + 1) % TURNS;
  for (let k = jumped ? 0 : turn; k < places.length; k += jumped ? 1 : TURNS) places[k].seen = inSight(places[k], eye);
  for (const {x, z, half, seen} of places) {
    if (!seen) continue;
    at.set(x, SEA, z, 1).applyMatrix4(projView);
    const round = half * 1.5;
    if (at.w < -round) continue;
    if (at.w < round * 2) return true;
    /* how far its middle may stand outside the picture while an edge of it is in */
    const near = at.w - round;
    if (Math.abs(at.x) < at.w * 1.08 + round * (scale[0] + 1) * (at.w / near) &&
      Math.abs(at.y) < at.w * 1.08 + round * (scale[5] + 1) * (at.w / near)) return true;
  }
  return false;
}
