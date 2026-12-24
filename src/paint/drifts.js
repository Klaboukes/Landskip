// Drifts: what stands so thick on the land that from far off it is a colour. A field of wild tulips, the rim of glasswort round a
// salt lake, and the dry grass that stands through the thin snow of a winter steppe. Near the eye flora.js paints them one by
// one; here are the touches that go on where that ends, out to the edge of the painted land. Each is one short stroke with
// edges that lies on the ground; they crowd toward the middle of a drift and grow few toward its edge, and the ground
// shows between them. As a tint in the ground alone they were red mist (2026-12-24).
import {AREA_HALF, SEA, fieldAt, lerp, mkRng, smooth, times} from '../world/world.js';
import {lie, put} from './brush.js';
import {fieldMask, heightAt, lit, normalAt, rimAt, scouredAt, shadeAt} from './paint.js';

const TRIES = 110000,
  MOST = 26000,
  STALKS = [[0.44, 0.31, 0.14], [0.33, 0.21, 0.1], [0.56, 0.42, 0.21]];

export function paintDrifts(strokes, W, from, {fields, rims}) {
  const R = mkRng(W.seed * 6151 + 29),
    between = (a, b) => a + (b - a) * R(),
    [midX, midZ] = W.mid;
  for (let i = 0; i < TRIES && strokes.n < MOST; i++) {
    /* more of them within the loop of the eye than far out */
    const bearing = R() * Math.PI * 2,
      off = (AREA_HALF + 40) * Math.pow(R(), 0.72),
      x = midX + Math.cos(bearing) * off,
      z = midZ + Math.sin(bearing) * off,
      chance = R(),
      pick = R();
    if (Math.max(Math.abs(x), Math.abs(z)) > AREA_HALF - 6) continue;
    /* where no drift is, nothing dearer is asked */
    if (!W.snow && !rims.length && !fields.some(field => fieldAt(W, x, z, field.k) > field.th)) continue;
    const height = heightAt(x, z),
      above = height - SEA;
    if (above < 0.05) continue;
    let albedo = null,
      size = 1;
    if (W.snow) {
      const bare = scouredAt(x, z, above);
      if (chance < bare * 0.42 + 0.015) albedo = STALKS[(pick * 3) | 0];
      size = 0.8;
    } else {
      for (const rim of rims)
        if (chance < 0.75 * rimAt(rim.low, x, z, above)) {
          albedo = times(rim.col, lerp(0.6, 1.25, pick));
          size = 0.9;
        }
      for (const field of fields) {
        /* how deep in the drift: its edge is where the field begins, its middle where the noise is highest */
        const deep = smooth(field.th, field.th + 0.2, fieldAt(W, x, z, field.k)),
          tints = field.tints || [field.col];
        if (chance < fieldMask(field, x, z, above) * lerp(0.12, 1, deep))
          albedo = pick < 0.8 || tints.length < 3 ? times(tints[0], lerp(0.75, 1.15, pick / 0.8)) : tints[pick < 0.93 ? 1 : 2];
      }
    }
    if (!albedo) continue;
    /* a brush that is loaded once puts down several, side by side. Close under the way of the eye they are as small as a few
       flowers together, for there the flowers themselves stand among them */
    const far = smooth(8, 230, Math.abs(Math.hypot(x - midX, z - midZ) - W.ring)),
      spread = lerp(1.6, 8, far),
      count = 5 + Math.floor(R() * 7);
    for (let k = 0; k < count; k++) touch(x + between(-spread, spread), z + between(-spread, spread), albedo, size, far);
  }
  function touch(x, z, albedo, size, far) {
    const height = heightAt(x, z);
    if (height - SEA < 0.05) return;
    const normal = normalAt(x, z),
      long = between(0.5, 1.15) * size * lerp(0.4, 4, Math.sqrt(far)),
      way = W.snow ? Math.atan2(W.wind.z, W.wind.x) + between(-0.35, 0.35) : between(-0.5, 0.5) + fieldAt(W, x, z, 11) * 6,
      dx = Math.cos(way) * long * 0.5,
      dz = Math.sin(way) * long * 0.5,
      bow = between(-0.12, 0.12) * long,
      lift = 0.34 + 0.03 * long,
      colour = lit(times(albedo, between(0.8, 1.15)), normal, shadeAt(x, z), height, 1),
      at = put(
        strokes, x - dx, heightAt(x - dx, z - dz) + lift, z - dz, x - (dz / long) * bow, height + lift, z + (dx / long) * bow, x + dx,
        heightAt(x + dx, z + dz) + lift, z + dz, long * between(0.32, 0.55), colour, times(colour, between(0.86, 1.16)),
        R() < 0.65 ? 0 : 2, from + 2.4 + R() * 3, between(0.2, 0.5), 1, R()
      );
    lie(strokes, at, normal);
  }
}
