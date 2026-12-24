// What the wind and the sun draw on bare ground near the eye: long ripples in the sand, side by side, and the plates into
// which the clay of a pan splits as it dries. They are strokes that lie flat, in the layer of the salt crust (paint.js), and
// fade out with the distance (LOD); past that the ground's own strokes stand alone. The land is of dunes.js.
import {TAU, HALF, fbm, handOn, hash2, lerp, mix3, mkRng, smooth, times, trackAt} from '../world/world.js';
import {driftAt, paved} from '../world/bareland.js';
import {lie, put} from './brush.js';
import {SUNH, SUNK, groundAlb, heightAt, lit, normalAt, shadeAt} from './paint.js';

const UP = [0, 1, 0],
  /* metres, one side of a plate of clay; how far one ripple lies from the next */
  PLATE = 3.5,
  RIPPLE = 1.35,
  /* the strokes of the ground lie a hand or two over it, the longest highest (GROUND_LEVELS in paint.js): these lie over them */
  LIFT = 0.55;

export function paintBareGround(strokes, W, from) {
  if (W.layout === 'dunes') ripples(strokes, W, from);
  if (W.dunes && W.dunes.pans.length) plates(strokes, W, from);
}

/* RIPPLES lie across the wind in sheets of a dozen or two, each as one long clean stroke, bent a little as its neighbours
   are; where a sheet ends they run out. Each is two strokes: the crest, a little lighter than the sand, and the hollow
   behind it, a little darker. How much so goes by how low the sun stands */
function ripples(strokes, W, from) {
  const R = mkRng(W.seed * 7043 + 11),
    between = (a, b) => a + (b - a) * R(),
    wind = W.wind,
    acrossX = -wind.z,
    acrossZ = wind.x,
    low = lerp(0.5, 1, SUNK),
    /* which side of a ripple the sun is on */
    sunward = wind.x * SUNH[0] + wind.z * SUNH[2] >= 0 ? 1 : -1;
  for (let sheet = 0; sheet < 34; sheet++) {
    const angle = R() * TAU,
      [, , radius] = trackAt(W, angle),
      off = between(-26, 48),
      midX = W.mid[0] + Math.cos(angle) * (radius - off),
      midZ = W.mid[1] + Math.sin(angle) * (radius - off),
      count = Math.round(between(9, 22)),
      wide = between(9, 19),
      bend = between(-1.4, 1.4),
      phase = R() * TAU;
    for (let k = 0; k < count; k++) {
      const share = (k + 0.5) / count - 0.5,
        /* long in the middle of the sheet and short at its ends, and no two begin side by side */
        half = wide * Math.sqrt(Math.max(1 - 4 * share * share, 0.05)) * between(0.6, 1),
        slide = between(-0.25, 0.25) * wide,
        out = (k - count / 2) * RIPPLE * between(0.92, 1.08),
        at = along => {
          const sway = bend * Math.cos((along / wide) * 1.7 + phase) + 0.3 * Math.sin(along * 0.4 + k * 0.5);
          return [
            midX + wind.x * (out + sway) + acrossX * (slide + along), midZ + wind.z * (out + sway) + acrossZ * (slide + along)
          ];
        },
        ends = [at(-half), at(0), at(half)];
      if (ends.some(([x, z]) => !sandy(W, x, z))) continue;
      const birth = from + 3 + R() * 3.5,
        width = between(0.3, 0.46);
      flat(strokes, ends, wind.x * sunward * -0.4, wind.z * sunward * -0.4, width * 1.25, 1 - 0.17 * low, birth, R);
      flat(strokes, ends, 0, 0, width, 1 + 0.07 * low, birth, R);
    }
  }
}
/* where the wind has sand to draw in: not on clay, on a dune's side or in the hills' stones, and not in the grass */
function sandy(W, x, z) {
  if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 4 || normalAt(x, z)[1] < 0.95) return false;
  if ((W.dunes && W.dunes.panAt(x, z) > 0.1) || driftAt(W, x, z) > 0.5) return false;
  return !W.ground.pave || paved(W, x, z) < 0.3;
}
function flat(strokes, points, dx, dz, width, tone, birth, R) {
  const [x, z] = points[1],
    normal = normalAt(x, z),
    height = heightAt(x, z),
    colour = lit(groundAlb(x, z, height, normal[1]), normal, shadeAt(x, z), height, tone),
    place = ([px, pz]) => [px + dx, heightAt(px + dx, pz + dz) + LIFT, pz + dz],
    at = put(
      strokes, ...place(points[0]), ...place(points[1]), ...place(points[2]), width, colour, handOn(times(colour, 1.03), colour), 1, birth,
      0.2, 0.9, R()
    );
  lie(strokes, at, normal);
}

/* THE PLATES OF A CLAY PAN: a net of cracks, thin and dark, wider where the clay is thick. The mesh is a honeycomb with
   every corner pushed out of its place; toward the rim of the pan the cracks give out, and some are missing, so that
   plates run together into broad ones */
function plates(strokes, W, from) {
  const R = mkRng(W.seed * 7057 + 13),
    row = PLATE * 1.5,
    column = PLATE * Math.sqrt(3),
    corner = (i, j, lower) => {
      const a = hash2(i * 2 + (lower ? 1 : 0) + W.seed * 3, j),
        b = hash2(i * 2 + (lower ? 1 : 0), j + W.seed * 5);
      return [
        (i + (j & 1 ? 0.5 : 0)) * column + (a - 0.5) * PLATE * 1.1,
        j * row + (lower ? PLATE * 0.5 : -PLATE * 0.5) + (b - 0.5) * PLATE * 1.1
      ];
    },
    crack = (a, b) => {
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2;
      const clay = W.dunes.panAt(x, z);
      if (clay < 0.9 || R() < 0.06) return;
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        bow = (R() - 0.5) * 0.7,
        thick = smooth(0.4, 0.58, fbm(x * 0.035 + 7, z * 0.035 + 2, 2)),
        height = heightAt(x, z),
        colour = lit(times(mix3(groundAlb(x, z, height, 1), W.ground.sand, 0.5), 0.46), UP, shadeAt(x, z), height, 0.9),
        birth = from + 3 + R() * 3,
        /* it runs on a little past its two corners, or the net has gaps in it */
        past = 0.05,
        end = (from, to) => [from[0] + (from[0] - to[0]) * past, from[1] + (from[1] - to[1]) * past],
        [start, stop] = [end(a, b), end(b, a)],
        line = (width, tone) => {
          const at = put(
            strokes, start[0], heightAt(...start) + LIFT, start[1], x - ((b[1] - a[1]) / long) * bow, height + LIFT,
            z + ((b[0] - a[0]) / long) * bow, stop[0], heightAt(...stop) + LIFT, stop[1], width, tone,
            handOn(times(tone, 1.08), tone), 0, birth, 0.08, 0.92, R()
          );
          lie(strokes, at, UP);
        },
        width = lerp(0.17, 0.32, thick);
      line(width, colour);
    };
  for (const [px, pz, wide] of W.dunes.pans) {
    /* the pans run together: each crack belongs to the first that holds it */
    const reach = wide * 1.2,
      own = (x, z) => W.dunes.pans.find(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r * 1.2)[2] === wide;
    for (let j = Math.floor((pz - reach) / row); j <= (pz + reach) / row; j++)
      for (let i = Math.floor((px - reach) / column); i <= (px + reach) / column; i++) {
        const low = corner(i, j, true),
          odd = j & 1 ? 1 : 0;
        if (Math.hypot(low[0] - px, low[1] - pz) > reach || !own(...low)) continue;
        crack(corner(i, j, false), low);
        crack(low, corner(i + odd, j + 1, false));
        crack(low, corner(i + odd - 1, j + 1, false));
      }
  }
}
