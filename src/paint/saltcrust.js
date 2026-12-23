// The crust of a salt flat in the dry season: as the brine under it dries, the salt splits into plates of some metres with
// five or six sides, and where two meet it is pushed up into a ridge a hand high. So the plain is a net without end. Each
// ridge is two strokes that lie flat on the ground: the white of it, and its shade on the side away from the sun. They
// are painted round the island alone, where the eye passes, and fade out with the distance (LOD).
import {SEA, clamp, hash2, lerp, mix3, mkRng, times} from '../world/world.js';
import {lie, put} from './brush.js';
import {SUNH, SUNK, heightAt, lit, shadeAt} from './paint.js';

const SIDE = 3.1, /* metres, one side of a plate */
  REACH = 150,
  WHITE = [0.95, 0.94, 0.92],
  SHADE = [0.5, 0.49, 0.52];

export function paintCrust(strokes, W, from) {
  const R = mkRng(W.seed * 41 + 3),
    up = [0, 1, 0],
    [midX, midZ] = W.mid,
    row = SIDE * 1.5,
    column = SIDE * Math.sqrt(3),
    /* a corner of the honeycomb, pushed out of its place by its own dice so that no two plates are alike */
    corner = (i, j, lower) => {
      const a = hash2(i * 2 + (lower ? 1 : 0) + W.seed * 3, j),
        b = hash2(i * 2 + (lower ? 1 : 0), j + W.seed * 5);
      return [
        midX + (i + (j & 1 ? 0.5 : 0)) * column + (a - 0.5) * SIDE * 0.95,
        midZ + j * row + (lower ? SIDE * 0.5 : -SIDE * 0.5) + (b - 0.5) * SIDE * 0.95
      ];
    },
    crust = (x, z) => {
      const above = heightAt(x, z) - SEA;
      return above > 0.1 && above < 0.6;
    },
    ridge = (a, b) => {
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2;
      if (Math.hypot(x - midX, z - midZ) > REACH || !crust(...a) || !crust(...b)) return;
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        bow = (R() - 0.5) * 0.5,
        bentX = x - ((b[1] - a[1]) / long) * bow,
        bentZ = z + ((b[0] - a[0]) / long) * bow,
        width = lerp(0.2, 0.42, R()),
        seen = shadeAt(x, z),
        birth = from + 3.5 + R() * 3,
        /* how much of a shade it throws: none where it runs toward the sun */
        across = Math.abs((b[0] - a[0]) * SUNH[2] - (b[1] - a[1]) * SUNH[0]) / long,
        mark = (off, high, wide, albedo, normal, gain, opacity) => {
          const colour = lit(albedo, normal, seen, SEA + 0.4, gain),
            dx = -SUNH[0] * off,
            dz = -SUNH[2] * off,
            at = put(
              strokes, a[0] + dx, heightAt(...a) + high, a[1] + dz, bentX + dx, heightAt(x, z) + high, bentZ + dz, b[0] + dx,
              heightAt(...b) + high, b[1] + dz, wide, colour, times(colour, 1.05), 0, birth, lerp(0.25, 0.6, R()), opacity, R()
            );
          lie(strokes, at, up);
        };
      mark(width * 0.62, 0.03, width * (0.9 + 0.8 * across), mix3(WHITE, SHADE, clamp(0.35 + 0.65 * across * SUNK, 0, 1)), up, 0.86, 0.75);
      mark(0, 0.05, width, WHITE, [SUNH[0] * 0.45, 0.9, SUNH[2] * 0.45], 1.08, 0.95);
    },
    rows = Math.ceil(REACH / row),
    columns = Math.ceil(REACH / column);
  for (let j = -rows; j <= rows; j++)
    for (let i = -columns; i <= columns; i++) {
      const low = corner(i, j, true),
        odd = j & 1 ? 1 : 0;
      ridge(corner(i, j, false), low);
      ridge(low, corner(i + odd, j + 1, false));
      ridge(low, corner(i + odd - 1, j + 1, false));
    }
}
