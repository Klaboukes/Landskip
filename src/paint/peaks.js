// The mountains that stand far off round a land that is gentle itself (W.peaks in world.js): the Alps behind a pasture
// or a river in
// the foothills. Nobody comes there, so they are no part of the ground: they are strokes alone, laid down the slopes of
// a height of their
// own from the furthest to the nearest, behind everything else. The eye moves so little against how far off they are
// that the order holds.
import {mkRng, valueNoise, fbm, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, foldAlb, SUN, SUNAZ, SUNEL, LIGHT, CANOPY} from './paint.js';
const NEAR = 950,
  FAR = 3500,
  SNOW = [0.92, 0.92, 0.97];
export function paintPeaks(strokes, W) {
  const peaks = W.peaks,
    folds = W.biomeDef.folds,
    fold = W.ground.fold,
    R = mkRng(W.seed * 23 + 9),
    sky = W.sky || {},
    ground = W.ground;
  /* a ridge is where the noise turns: sharp above, wide below; the finer ridges stand on the higher ground */
  const ridged = (x, z) => {
    let total = 0,
      amplitude = 0.56,
      weight = 1;
    for (let octave = 0; octave < 4; octave++) {
      const ridge = 1 - Math.abs(2 * valueNoise(x, z) - 1),
        sharp = ridge * ridge * weight;
      total += amplitude * sharp;
      weight = clamp(sharp * 1.7, 0.15, 1);
      amplitude *= 0.5;
      const nextX = x * 1.66 + z * 1.2 + 7.3;
      z = z * 1.66 - x * 1.2 + 3.1;
      x = nextX;
    }
    return total;
  };
  /* lower on some sides than on others, and toward a low sun so low that it stands clear above them */
  const lowSun = clamp((SUNEL - 4) / 13, 0.2, 1),
    side = (x, z, r) => {
      let offset = Math.atan2(x, -z) - SUNAZ;
      offset -= Math.round(offset / TAU) * TAU;
      /* where they stand across a strait, one side is the open sea (open: which way, and how far to both sides): toward
         it they come down to the water in capes */
      let stands = 1;
      if (peaks.open) {
        let off = Math.atan2(x, -z) - peaks.open.az;
        off = Math.abs(off - Math.round(off / TAU) * TAU);
        off += 0.5 * (valueNoise((x / r) * 4 + peaks.z, (z / r) * 4 + r * 0.0011) - 0.5);
        stands = smooth(peaks.open.wide, peaks.open.wide + 0.55, off);
      }
      /* or they stand along one side alone, as a wall (wall: which way, and how far to both sides) */
      if (peaks.wall) {
        let off = Math.atan2(x, -z) - peaks.wall.az;
        off = Math.abs(off - Math.round(off / TAU) * TAU);
        return (
          smooth(peaks.wall.wide, peaks.wall.wide - 0.5, off) *
          lerp(0.78, 1.12, smooth(0.25, 0.7, valueNoise((x / r) * 2.6 + peaks.x, (z / r) * 2.6 + peaks.z)))
        );
      }
      return (
        stands *
        lerp(0.5, 1.1, smooth(0.25, 0.7, valueNoise((x / r) * 1.7 + peaks.x, (z / r) * 1.7 + peaks.z))) *
        lerp(1, lowSun, Math.exp((-offset * offset) / 0.3))
      );
    };
  const high = (x, z) => {
    const dist = Math.hypot(x, z),
      ridgeNoise = peaks.wall
        ? ridged(x * 0.0021 + peaks.x, z * 0.0021 + peaks.z) /* closer together, so sharper */
        : ridged(x * 0.00135 + peaks.x, z * 0.00135 + peaks.z);
    /* before the wall, and on the sides where it does not stand, soft bare hills one behind the other */
    if (folds)
      return (
        1.5 * folds * smooth(NEAR - 250, 1700, dist) * lerp(0.3, 1, smooth(0.25, 0.7, valueNoise(x * 0.0009 + peaks.z, z * 0.0009))) *
          smooth(0.22, 0.88, fbm(x * 0.0026 + peaks.z, z * 0.0026 + peaks.x, 2)) +
        peaks.h * smooth(1900, 2700, dist) * (0.14 + 1.3 * Math.pow(ridgeNoise, 1.45)) * side(x, z, dist)
      );
    return (
      (75 * smooth(NEAR, 1400, dist) * (0.5 + 0.5 * valueNoise(x * 0.004 + peaks.z, z * 0.004 + peaks.x)) +
        peaks.h * smooth(1350, 2700, dist) * (0.16 + 1.1 * ridgeNoise)) *
      side(x, z, dist)
    );
  };
  const marks = [],
    skyline = new Float32Array(720).fill(-1),
    haze = LIGHT.haze * (sky.thick || 1);
  for (let ring = NEAR, step; ring < FAR; ring += step) {
    step = lerp(32, 58, (ring - NEAR) / (FAR - NEAR));
    const count = Math.round((TAU * ring) / (ring * 0.0185)),
      crest = new Float32Array(720).fill(-1);
    for (let i = 0; i < count; i++) {
      const bearing = ((i + R()) / count) * TAU,
        radius = ring + (R() - 0.5) * 50,
        sinB = Math.sin(bearing),
        negCosB = -Math.cos(bearing),
        x = sinB * radius,
        z = negCosB * radius,
        height = high(x, z),
        bucket = Math.floor((bearing / TAU) * 720) % 720,
        elevation = height / radius;
      crest[bucket] = Math.max(crest[bucket], elevation);
      const jitter1 = R(),
        jitter2 = R(),
        jitter3 = R(),
        seed = R(),
        born = R();
      if (height < 4 || elevation < skyline[bucket] - 0.045)
        continue; /* well behind what stands nearer: the strokes there lie lower than their place */
      const eps = 16,
        slopeX = (high(x + eps, z) - high(x - eps, z)) / (2 * eps),
        slopeZ = (high(x, z + eps) - high(x, z - eps)) / (2 * eps),
        slopeLen = Math.hypot(slopeX, 1, slopeZ),
        /* a wall of snow is told from a bank of cloud by its edges: finer strokes along its crests, a deeper shadow */
        crag = peaks.wall && radius > 1900 ? 1 : 0,
        lean = 1 + 0.7 * crag,
        leanLen = Math.hypot(slopeX * lean, 1, slopeZ * lean),
        normal = [(-slopeX * lean) / leanLen, 1 / leanLen, (-slopeZ * lean) / leanLen];
      let sunlit = 1;
      for (let k = 1; k < 9; k++) {
        const reach = k * k * 9 + 20;
        sunlit = Math.min(
          sunlit,
          clamp((height + SUN[1] * reach - high(x + SUN[0] * reach, z + SUN[2] * reach)) / (reach * 0.12) + 0.6, 0, 1)
        );
      }
      /* what lies there: woods, meadow, rock, snow; where each begins wanders with the ground */
      const wander = (valueNoise(x * 0.012, z * 0.012) - 0.5) * 70,
        steep = 1 - 1 / slopeLen,
        altitude = height + wander;
      let colour = mix3(times(CANOPY, 0.9), ground.grassA, smooth(0.45, 0.7, valueNoise(x * 0.008 + 5, z * 0.008)));
      colour = mix3(colour, ground.grassB, smooth(peaks.tree - 25, peaks.tree + 15, altitude));
      /* no woods on bare hills: each fold has a colour of its own, that goes over into the next one's */
      if (fold) colour = foldAlb(x, z);
      colour = mix3(
        colour,
        times(mix3(ground.rock, ground.rock2, jitter3), 0.62),
        Math.max(
          smooth(peaks.tree + 10, peaks.tree + 75, altitude),
          smooth(0.22, 0.4, steep) * smooth(peaks.tree * 0.5, peaks.tree, altitude)
        )
      );
      const snowAmount =
        Math.max(
          smooth(peaks.snow - 30, peaks.snow + 35, altitude),
          W.snow ? (folds ? 0.5 * smooth(0.4, 0.6, valueNoise(x * 0.02, z * 0.02 + 4)) : lerp(0.45, 0.95, smooth(peaks.tree - 30, peaks.tree + 20, altitude))) : 0
        ) *
        (1 -
          /* on the wall rock shows in dark ribs, fewer where it is highest: there it is ice */
          (peaks.wall ? 0.9 - 0.4 * smooth(peaks.snow + 60, peaks.snow + 230, altitude) : 0.85) *
            smooth(peaks.wall ? 0.24 : 0.34, peaks.wall ? 0.38 : 0.52, steep + (jitter3 - 0.5) * 0.12));
      colour = mix3(colour, SNOW, snowAmount);
      const slope = Math.hypot(slopeX, slopeZ) || 1,
        shaded = lit(colour, normal, sunlit, SEA + height, 1),
        tone1 = 0.93 + 0.14 * jitter1,
        tone2 = 0.9 + 0.2 * jitter2;
      /* the air before it: thicker low down, and where mist lies */
      const air = Math.min(
        0.95,
        1 -
          Math.exp(-haze * radius * (0.1 + 0.17 * Math.exp(-height / 110))) +
          (sky.mist || 0) * 0.6 * Math.exp(-height / 90)
      );
      const birth = 1.2 + (1 - (radius - NEAR) / (FAR - NEAR)) * 2.2 + born;
      /* the list is laid down from its end: over the broad stroke one down the slope from there, a little aside */
      if (slope > 0.25 && jitter3 < 0.75) {
        const length = radius * lerp(0.02, 0.042, jitter1),
          width = length * lerp(0.3, 0.5, jitter2),
          downX = -slopeX / slope - negCosB * (jitter1 - 0.5) * 0.8,
          downZ = -slopeZ / slope + sinB * (jitter1 - 0.5) * 0.8,
          reach = length / Math.hypot(1, slope),
          pointAt = along => [x + downX * along, high(x + downX * along, z + downZ * along), z + downZ * along],
          gain = 1.02 + 0.14 * (jitter2 - 0.5);
        marks.push([
          pointAt(reach * 0.25), pointAt(reach * 0.7), pointAt(reach * 1.15), width, width * 0.5,
          times(shaded, gain * tone1), times(shaded, gain * tone2), birth + 0.5, 0.3 + 0.3 * jitter2, (seed + 0.37) % 1,
          air
        ]);
      }
      /* under it a broad stroke along the ridge, that follows its crest and leaves no sky behind it */
      {
        const halfLength = radius * (crag ? 0.012 : 0.017),
          ridgePoint = along => [x - negCosB * along, high(x - negCosB * along, z + sinB * along), z + sinB * along],
          width = step * Math.min(slope, 2.4) * 1.15 + radius * (crag ? 0.006 : 0.014);
        marks.push([
          ridgePoint(-halfLength), [x, height, z], ridgePoint(halfLength), width, width * 0.42, times(shaded, tone1),
          times(shaded, tone2), birth, 0.2 + 0.2 * jitter2, seed, air
        ]);
      }
    }
    for (let band = 0; band < 720; band++)
      skyline[band] = Math.max(
        skyline[band], Math.min(crest[band], Math.max(crest[(band + 1) % 720], crest[(band + 719) % 720]))
      );
  }
  marks.reverse();
  /* each lies lower by the half of its own width (drop), or it would lift the skyline */
  for (const own of marks) {
    const [start, middle, end, width, drop, c1, c2, birth, dry, seed, air] = own;
    more(
      strokes,
      put(
        strokes, start[0], SEA + start[1] - drop, start[2], middle[0], SEA + middle[1] - drop, middle[2], end[0],
        SEA + end[1] - drop, end[2], width, c1, c2, 0, birth, dry, 1, seed
      ),
      0,
      0,
      air,
      glowOf(c1, 0)
    );
  }
}
