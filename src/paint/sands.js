// THE SAND OF THE DUNES (world/dunes.js): its colour, how the brush runs over it, and the crest, a clean edge between the
// side in the sun and the side in the shade. paint.js asks here for its ground strokes near a dune; what it does not
// reach, past the ground that is painted stroke by stroke, stands here as a skin of its own with strokes on it.
import * as THREE from 'three';
import {TAU, AREA_HALF, clamp, smooth, lerp, mix3, times, handOn, mkRng, fbm, valueNoise} from '../world/world.js';
import {put, lie} from './brush.js';
import {SUN, lit, shadeAt, sunVis, heightAt, groundAlb} from './paint.js';

/* how much of the ground's colour is the dune's (0 to 1): a hem of sand lies about its foot */
export const sandShare = (dunes, x, z) => smooth(0.15, 1.6, dunes.at(x, z) + (fbm(x * 0.07, z * 0.07, 2) - 0.5) * 1.6);

/* THE COLOUR OF THE SAND: apricot at the foot, redder up the dune where the grains lie longer in the sun, and paler
   along the crest, where the wind turns them over. It goes over in broad patches, not in bands */
export function sandColour(W, x, z, place) {
  const ground = W.ground,
    wide = fbm((x + W.nx) * 0.009, (z + W.nz) * 0.009, 2),
    fine = fbm((x + W.nz) * 0.05, (z + W.nx) * 0.05, 2),
    red = smooth(0.1, 0.95, 0.75 * smooth(4, 60, place.h) + 0.9 * (wide - 0.3) + 0.25 * (fine - 0.5)),
    colour = mix3(ground.dune, ground.dune2, red),
    crest = place.h > 3 ? 1 - smooth(0, 7, place.off) : 0;
  return times(mix3(colour, ground.dune, 0.5 * crest), 0.92 + 0.16 * fine);
}

/* THE WIND'S RIPPLES on level sand (ripples, of a region): long low waves across the wind, that wander and run into each
   other. Gives how far a place lies from the nearest crest, down the wind (off), which way that is (nx, nz), and the way
   the crest runs (way). wide: from one crest to the next, in metres */
export function rippleAt(W, x, z, wide) {
  const wind = W.wind,
    u = (px, pz) =>
      px * wind.x + pz * wind.z + wide * (3.4 * valueNoise(px * 0.055 + W.nx,
        pz * 0.055 + W.nz) + 1.1 * valueNoise(px * 0.19 + W.nz, pz * 0.19 + W.nx)),
    here = u(x, z),
    step = 0.4,
    dx = (u(x + step, z) - here) / step,
    dz = (u(x, z + step) - here) / step,
    size = Math.hypot(dx, dz) || 1;
  return {off: (here - Math.round(here / wide) * wide) / size, nx: dx / size, nz: dz / size, way: Math.atan2(dx, -dz)};
}
/* whether the sand at a place is rippled: not by the water, nor where a hill of it is steep */
export const rippled = (W, elevation, steep) => (W.biomeDef.ripples ? smooth(0.5, 1.1, elevation) * (1 - smooth(0.06, 0.16, steep)) : 0);

/* the way a face of the dune looks, reckoned from the crest and not from the ground round the place: at the crest the
   two sides must not run into one. place: what dunes.near gives */
export function faceOf(place) {
  const t = clamp((place.off * place.slope) / (Math.max(place.top, 0.1) * 1.28), 0, 1),
    steep = place.slope * Math.pow(1 - t, 0.28),
    /* the crest itself goes down as well as the side does; that part is small, and left out */
    length = Math.hypot(steep, 1);
  return [(place.nx * steep) / length, 1 / length, (place.nz * steep) / length];
}

/* THE WAY OF THE BRUSH on a dune: along the crest where it is near, and from there it turns down the side in long sweeps,
   steeper down the lee, where the sand slides, than down the windward side. roll: 0 to 1 */
export function brushWay(place, roll) {
  const along = Math.atan2(place.tz, place.tx),
    down = Math.atan2(place.nz, place.nx);
  let turn = down - along;
  turn -= Math.round(turn / TAU) * TAU;
  const away = smooth(2, 20, place.off),
    lee = smooth(0.42, 0.56, place.slope),
    share = away * lerp(0.34, 0.72, lee) + (roll - 0.5) * 0.22 * (0.3 + away);
  return along + turn * share;
}

/* =====================================================================
   WHAT IS LAID ON THE DUNES BESIDES THE GROUND'S OWN STROKES
   ===================================================================== */
/* the ground is painted stroke by stroke as far as this from the middle, on either axis; past it the dunes are a skin */
const EDGE = AREA_HALF - 24,
  outside = (x, z) => Math.max(Math.abs(x), Math.abs(z)) > EDGE;
/* where the rows of a skin lie, as shares of the way from the crest to the foot */
const ROWS = [0, 0.1, 0.26, 0.48, 0.74, 1.02];

/* HOW MUCH OF THE SUN a place past the map gets by the dunes between: read from a net of its own, for on the map alone
   the ground's own is known (shadeAt). Laid anew with every world that has dunes (bakeOpen) */
const NET = 141,
  net = new Float32Array(NET * NET),
  ACROSS = 2 * AREA_HALF + 60;
export function bakeOpen() {
  for (let j = 0; j < NET; j++)
    for (let i = 0; i < NET; i++) {
      const x = (i / (NET - 1) - 0.5) * ACROSS,
        z = (j / (NET - 1) - 0.5) * ACROSS;
      net[j * NET + i] = Math.max(Math.abs(x), Math.abs(z)) < 230 ? 1 : sunVis(x, heightAt(x, z) + 0.5, z);
    }
}
export function openAt(x, z) {
  const far = Math.max(Math.abs(x), Math.abs(z));
  if (far < 238) return shadeAt(x, z);
  if (far > ACROSS / 2 - 1) return sunVis(x, heightAt(x, z) + 0.5, z);
  const fx = (x / ACROSS + 0.5) * (NET - 1),
    fz = (z / ACROSS + 0.5) * (NET - 1),
    i = fx | 0,
    j = fz | 0,
    u = fx - i,
    v = fz - j,
    k = j * NET + i;
  return (net[k] * (1 - u) + net[k + 1] * u) * (1 - v) + (net[k + NET] * (1 - u) + net[k + NET + 1] * u) * v;
}
/* the light on a dune's side at a place. The hills between it and the sun are looked for from a little down the side,
   and a face that is turned away lies in its own shade */
function sideLit(albedo, place, x, z, height, gain = 1) {
  const normal = faceOf(place),
    clear = Math.max(3 - place.off, 0),
    px = x + place.nx * clear,
    pz = z + place.nz * clear,
    open = openAt(px, pz);
  return [sandLit(albedo, normal, open, height, gain), normal];
}
/* SAND IN THE LIGHT AND IN THE SHADE: a side that the sun only grazes is darker than elsewhere on the land, so that the
   form of the dune shows; and in the shade red sand is violet, for there it has the sky's light alone and a painter sees
   that before the red: its colour goes over to a grey one, which takes the colour of what light there is */
const SHADE = [0.42, 0.36, 0.42];
export function sandLit(albedo, normal, open, height, gain = 1) {
  const to = normal[0] * SUN[0] + normal[1] * SUN[1] + normal[2] * SUN[2],
    sun = open * smooth(-0.04, 0.08, to) * lerp(0.5, 1, smooth(0.05, 0.7, to));
  return lit(mix3(albedo, SHADE, 0.62 * (1 - smooth(0, 0.5, sun))), normal, sun, height, gain);
}

/* THE SKIN of the far dunes: each crest with its two sides, as a sheet folded along it. material: the ground's own */
export function duneSkin(W, geometry, day) {
  const positions = [],
    colours = [],
    facing = [],
    indices = [],
    dunes = W.dunes;
  dunes.crests.forEach((points, which) => {
    for (const side of [1, -1]) {
      let before = null;
      points.forEach(([x, z, top], i) => {
        const next = points[Math.min(i + 1, points.length - 1)],
          last = points[Math.max(i - 1, 0)],
          span = Math.hypot(next[0] - last[0], next[1] - last[1]) || 1,
          nx = (side * (next[1] - last[1])) / span,
          nz = (-side * (next[0] - last[0])) / span;
        if (!outside(x, z) || top < 1) {
          before = null;
          return;
        }
        /* how steep this side is, read a little way down it */
        const slope = dunes.near(x + nx * 2, z + nz * 2).slope,
          wide = (top * dunes.foot) / slope,
          row = ROWS.map(share => {
            const off = Math.max(share * wide, 0.05),
              px = x + nx * off,
              pz = z + nz * off,
              height = heightAt(px, pz),
              place = {...dunes.near(px, pz)},
              own = place.which === which || share === 0;
            if (share === 0) Object.assign(place, {off: 0, nx, nz, slope, top});
            const albedo = place.h > 0.8 ? sandColour(W, px, pz, place) : groundAlb(px, pz, height, 0.98),
              [colour, normal] = sideLit(albedo, place, px, pz, height, 0.94);
            positions.push(px, share === 0 ? heightAt(x, z) : height, pz);
            colours.push(colour[0], colour[1], colour[2]);
            facing.push(...normal);
            return {at: positions.length / 3 - 1, own};
          });
        if (before)
          for (let k = 0; k < ROWS.length - 1; k++) {
            const [a, b, c, d] = [before[k], before[k + 1], row[k], row[k + 1]];
            if (!a.own && !b.own && !c.own && !d.own) continue;
            if (side > 0) indices.push(a.at, c.at, b.at, b.at, c.at, d.at);
            else indices.push(a.at, b.at, c.at, b.at, d.at, c.at);
          }
        before = row;
      });
    }
  });
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colours), 3));
  if (day) geometry.setAttribute('facing', new THREE.BufferAttribute(new Float32Array(facing), 3));
  geometry.setIndex(indices);
}

/* the strokes: along every crest a row on either side of it, whose edges meet in the crest; and on the far dunes long
   ones that sweep down their sides */
export function duneStrokes(W, strokes, startTime) {
  const dunes = W.dunes,
    R = mkRng(W.seed * 41 + 3),
    between = (a, b) => a + (b - a) * R();
  strokes.n = 0;
  const lay = (from, middle, to, width, colour, normal, dry, birth, v) => {
    const k1 = 1 + (R() - 0.5) * v,
      k2 = 1 + (R() - 0.5) * v * 1.6,
      base = put(
        strokes, from[0], from[1], from[2], middle[0], middle[1], middle[2], to[0], to[1], to[2], width,
        handOn(times(colour, k1), colour), handOn(times(colour, k2), colour), 0, birth, dry, 1, R()
      );
    lie(strokes, base, normal);
  };
  /* the sides of the far dunes */
  dunes.crests.forEach((points, which) => {
    for (let i = 1; i < points.length - 1; i++) {
      const [x, z, top] = points[i];
      if (!outside(x, z) || top < 6) continue;
      const step = Math.hypot(points[i + 1][0] - x, points[i + 1][1] - z);
      for (const side of [1, -1]) {
        const nx = (side * (points[i + 1][1] - z)) / step,
          nz = (-side * (points[i + 1][0] - x)) / step,
          slope = dunes.near(x + nx * 2, z + nz * 2).slope,
          wide = (top * dunes.foot) / slope,
          far = Math.hypot(x, z),
          len = clamp(far * 0.085, 32, 84),
          count = (step * wide * 1.9) / (len * len * 0.2);
        for (let k = Math.floor(count + R()); k > 0; k--) {
          const off = wide * Math.pow(R(), 0.8) * 0.92,
            along = (R() - 0.5) * step,
            px = x + nx * off - nz * along * side,
            pz = z + nz * off + nx * along * side,
            place = {...dunes.near(px, pz)};
          if (place.which !== which || place.h < 3) continue;
          stroke(px, pz, place, len * between(0.7, 1.25), between(0.14, 0.26), 0.55);
        }
      }
    }
  });
  function stroke(x, z, place, len, ratio, dry) {
    const [px, pz, angle, length, width] = clearOf(place, x, z, brushWay(place, R()), len, len * ratio),
      here = dunes.near(px, pz),
      height = heightAt(px, pz),
      [colour, normal] = sideLit(sandColour(W, px, pz, here), here, px, pz, height, between(0.92, 1.06)),
      dx = (Math.cos(angle) * length) / 2,
      dz = (Math.sin(angle) * length) / 2,
      lift = 0.4 + length * 0.02,
      on = (sx, sz) => [sx, heightAt(sx, sz) + lift, sz];
    lay(on(px - dx, pz - dz), on(px, pz), on(px + dx, pz + dz), width, colour, normal, dry, startTime + 1 + R() * 2.4, 0.1);
  }
  /* the crests */
  dunes.crests.forEach((points, which) => {
    for (const side of [1, -1])
      for (let i = 0; i < points.length - 1; ) {
        const [x, z] = points[i],
          far = outside(x, z),
          step = Math.hypot(points[i + 1][0] - x, points[i + 1][1] - z) || 1,
          span = Math.max(2, Math.round(between(14, 24) / step) * (far ? 1 : 1)),
          to = Math.min(i + span, points.length - 1),
          mid = Math.floor((i + to) / 2),
          wide = far ? clamp(Math.hypot(x, z) * 0.0065, 3, 8) : between(1.3, 2.1),
          at = k => {
            const p = points[clamp(k, 0, points.length - 1)],
              a = points[Math.max(k - 1, 0)],
              b = points[Math.min(k + 1, points.length - 1)],
              length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
              nx = (side * (b[1] - a[1])) / length,
              nz = (-side * (b[0] - a[0])) / length,
              px = p[0] + nx * wide * 0.46,
              pz = p[1] + nz * wide * 0.46;
            return {px, pz, nx, nz, top: p[2]};
          },
          a = at(i),
          m = at(mid),
          b = at(to),
          place = {...dunes.near(m.px, m.pz)};
        i = Math.max(i + 1, to - 1);
        if (m.top < 0.9 || place.which !== which || to - mid < 1) continue;
        const fade = smooth(0.6, 5, m.top),
          height = heightAt(m.px, m.pz),
          [colour, normal] = sideLit(sandColour(W, m.px, m.pz, place), place, m.px, m.pz, height, 1.05),
          on = q => [q.px, heightAt(q.px, q.pz) + 0.24, q.pz];
        /* the curve goes through its middle point only if that lies half way: so the middle of the chord's own points */
        lay(on(a), on(m), on(b), wide * lerp(0.45, 1, fade), colour, normal, 0.12, startTime + 2.4 + R() * 2.2, 0.07);
      }
  });
}
/* a stroke that would cross the crest is pushed down its own side until it only touches it; one that lies close under it
   is made narrow besides. Gives where it lies now, its way, its length and its width */
export function clearOf(place, x, z, angle, length, width) {
  if (place.h < 0.5) return [x, z, angle, length, width];
  const room = place.off,
    thin = Math.min(width, 1.1 + room * 1.3),
    slant = Math.abs(Math.cos(angle) * place.nx + Math.sin(angle) * place.nz),
    need = (length / 2) * slant + thin * 0.5 + 0.15,
    push = Math.max(need - room, 0);
  return [x + place.nx * push, z + place.nz * push, angle, length, thin];
}
