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
      return (
        stands *
        lerp(0.5, 1.1, smooth(0.25, 0.7, valueNoise((x / r) * 1.7 + peaks.x, (z / r) * 1.7 + peaks.z))) *
        lerp(1, lowSun, Math.exp((-offset * offset) / 0.3))
      );
    };
  /* Or they stand along one side alone, as one long wall (peaks.wall: which way, and how far to both sides). From so far
     a range is a chain of pyramids grown together, each with an edge towards the eye, a face in the light and one in the
     shadow; out of the noise that makes the mountains round a valley it came out as a bank of cloud, or a heap of
     boulders. Each: where its top is, how high, and which way its edges run */
  const chain = [];
  if (peaks.wall) {
    const dice = mkRng(Math.floor(Math.abs(peaks.x) * 4096) + 7),
      {az, wide} = peaks.wall;
    for (let off = -wide; off < wide; off += lerp(0.055, 0.17, dice())) {
      const ends = smooth(wide, wide * 0.55, Math.abs(off)),
        great = dice() < 0.25 ? 1.4 : 1;
      for (const [near, share] of [[lerp(2560, 2760, dice()), 1], [lerp(2180, 2330, dice()), 0.48]]) {
        const bearing = az + off + (dice() - 0.5) * 0.05 + (share < 1 ? 0.05 : 0),
          turn = bearing + lerp(-0.3, 0.3, dice());
        chain.push({
          near, bearing,
          x: Math.sin(bearing) * near, z: -Math.cos(bearing) * near,
          top: peaks.h * share * great * lerp(0.5, 1, dice()) * lerp(0.3, 1, ends),
          turn, alongX: Math.sin(turn), alongZ: -Math.cos(turn), fall: lerp(0.58, 0.8, dice())
        });
      }
    }
  }
  let under = 0; /* how far the last place asked of the range lies under the top it belongs to */
  const range = (x, z) => {
    let height = 0;
    for (const top of chain) {
      const dx = x - top.x,
        dz = z - top.z;
      const down = top.fall * (Math.abs(dx * top.alongX + dz * top.alongZ) + Math.abs(dx * top.alongZ - dz * top.alongX));
      if (top.top - down > height) {
        height = top.top - down;
        under = down;
      }
    }
    /* spurs and gullies down its faces */
    const rough = smooth(0, 90, height) * smooth(0, 60, under) * 50;
    return height + rough * (ridged(x * 0.0052 + peaks.z, z * 0.0052 + peaks.x) - 0.4);
  };
  const high = (x, z) => {
    const dist = Math.hypot(x, z),
      ridgeNoise = peaks.wall ? 0 : ridged(x * 0.00135 + peaks.x, z * 0.00135 + peaks.z);
    /* before the wall, and on the sides where it does not stand, soft bare hills one behind the other */
    if (folds)
      return (
        1.5 * folds * smooth(NEAR - 250, 1700, dist) *
          lerp(0.3, 1, smooth(0.25, 0.7, valueNoise(x * 0.0009 + peaks.z, z * 0.0009))) *
          smooth(0.22, 0.88, fbm(x * 0.0026 + peaks.z, z * 0.0026 + peaks.x, 2)) +
        (dist > 1300 ? range(x, z) : 0)
      );
    return (
      (75 * smooth(NEAR, 1400, dist) * (0.5 + 0.5 * valueNoise(x * 0.004 + peaks.z, z * 0.004 + peaks.x)) +
        peaks.h * smooth(1350, 2700, dist) * (0.16 + 1.1 * ridgeNoise)) *
      side(x, z, dist)
    );
  };
  const marks = [],
    skyline = new Float32Array(720).fill(-1),
    /* the highest that was met at each bearing, and how far off (the skyline leaves out what one stroke alone reached);
       and what is painted there: the sum of its colours and of the air before them, and of how many strokes */
    highest = new Float32Array(720).fill(-1),
    highestAt = new Float32Array(720),
    paint = Array.from({length: 720}, () => [0, 0, 0, 0, 0]),
    haze = LIGHT.haze * (sky.thick || 1);
  const airBefore = (radius, height) =>
    Math.min(
      0.95,
      1 -
        Math.exp(-haze * radius * (0.1 + 0.17 * Math.exp(-height / 110))) +
        (sky.mist || 0) * 0.6 * Math.exp(-height / 90)
    );
  /* the top of a pyramid: two strokes up to it that end in a point, one on the face to the left of the edge that comes towards
     the eye and one on the face to the right. The round ends of the other strokes made knobs of the tops */
  const tip = top => {
    if (top.top < 60 || high(top.x, top.z) > top.top * 1.12 + 40) return;
    for (const s of [-1, 1]) {
      const way = top.turn + Math.PI + s * 0.38,
        [wayX, wayZ] = [Math.sin(way), -Math.cos(way)],
        face = top.turn + Math.PI + s * 0.8,
        fall = top.fall * 1.41,
        long = Math.min(0.5 * top.top, 165) * (0.85 + 0.3 * R()),
        slopeLen = Math.hypot(1, fall * 1.9),
        normal = [(Math.sin(face) * fall * 1.9) / slopeLen, 1 / slopeLen, (-Math.cos(face) * fall * 1.9) / slopeLen],
        rise = high(top.x, top.z) + 6,
        white = mix3(SNOW, times(ground.rock, 0.62), 0.12 * R()),
        shaded = lit(white, normal, 1, SEA + rise, 1),
        air = airBefore(top.near, rise),
        at = share => [top.x + wayX * long * share, rise - fall * long * share, top.z + wayZ * long * share];
      marks.push([at(1), at(0.5), at(0), long * 0.6, 0, times(shaded, 0.96), shaded, 2.6 + R(), 0.25, R(), air, 1]);
    }
  };
  for (let ring = NEAR, step; ring < FAR; ring += step) {
    step = lerp(32, 58, (ring - NEAR) / (FAR - NEAR));
    for (const top of chain) if (top.near >= ring && top.near < ring + step) tip(top);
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
        summit = peaks.wall && radius > 1700 ? smooth(110, 15, under) : 0,
        bucket = Math.floor((bearing / TAU) * 720) % 720,
        elevation = height / radius;
      crest[bucket] = Math.max(crest[bucket], elevation);
      if (elevation > highest[bucket]) {
        highest[bucket] = elevation;
        highestAt[bucket] = radius;
      }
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
        crag = peaks.wall && radius > 1700 ? 1 : 0,
        lean = 1 + 0.9 * crag,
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
          !W.snow
            ? 0
            : folds
              ? 0.5 * smooth(0.4, 0.6, valueNoise(x * 0.02, z * 0.02 + 4))
              : lerp(0.45, 0.95, smooth(peaks.tree - 30, peaks.tree + 20, altitude))
        ) *
        (1 -
          /* on the wall rock shows in dark ribs, fewer where it is highest: there it is ice */
          (peaks.wall ? 0.9 - 0.4 * smooth(peaks.snow + 60, peaks.snow + 230, altitude) : 0.85) *
            smooth(
              peaks.wall ? 0.24 : 0.34, peaks.wall ? 0.38 : 0.52,
              steep + (crag ? 0.42 * (valueNoise(bearing * 95, height * 0.011 + 3) - 0.56) : (jitter3 - 0.5) * 0.12)
            ));
      colour = mix3(colour, SNOW, snowAmount);
      const slope = Math.hypot(slopeX, slopeZ) || 1,
        shaded = lit(colour, normal, sunlit, SEA + height, 1),
        tone1 = 0.93 + 0.14 * jitter1,
        tone2 = 0.9 + 0.2 * jitter2;
      /* the air before it: thicker low down, and where mist lies */
      const air = airBefore(radius, height);
      [...shaded, air, 1].forEach((share, k) => (paint[bucket][k] += share));
      const birth = 1.2 + (1 - (radius - NEAR) / (FAR - NEAR)) * 2.2 + born;
      /* the list is laid down from its end: over the broad stroke one down the slope from there, a little aside */
      if (slope > 0.25 && jitter3 < 0.75 && summit < 0.6) {
        const length = radius * lerp(0.02, 0.042, jitter1) * (1 - 0.35 * summit),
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
      if (summit < 0.85) {
        const halfLength = radius * (crag ? 0.013 : 0.017) * (1 - 0.6 * summit),
          ridgePoint = along => [x - negCosB * along, high(x - negCosB * along, z + sinB * along), z + sinB * along],
          width = step * Math.min(slope, 2.4) * 1.15 + radius * (crag ? 0.01 : 0.014) * (1 - summit);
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
  /* A GROUND COAT, last in the list and so the first to be laid: on the steepest faces the strokes do not meet, and the
     sky stood in the gaps as blue holes. Broad strokes down from a little under the highest point at each bearing, as far
     off as that point (or they would come out beside it as the eye moves), in the colour of what is painted over them, a
     little in shadow */
  const dice = mkRng(W.seed * 29 + 3);
  for (let band = 0; band < 720; band++) {
    const round = [-3, -2, -1, 0, 1, 2, 3].map(k => (band + k + 720) % 720),
      top = 0.97 * Math.min(...round.slice(2, 5).map(k => highest[k])),
      sum = round.reduce((all, k) => all.map((value, i) => value + paint[k][i]), [0, 0, 0, 0, 0]);
    if (top < 0.045 || !sum[4]) continue;
    const bearing = ((band + dice()) / 720) * TAU,
      radius = highestAt[band],
      at = elevation => [Math.sin(bearing) * radius, elevation * radius, -Math.cos(bearing) * radius],
      colour = [0, 1, 2].map(i => (sum[i] / sum[4]) * lerp(0.84, 0.94, dice()));
    marks.push([
      at(0.02), at(0.02 + top * 0.45), at(top), radius * 0.022, 0, colour, times(colour, 1.05), 1.2 + 0.6 * dice(), 0.1,
      dice(), sum[3] / sum[4]
    ]);
  }
  marks.reverse();
  /* each lies lower by the half of its own width (drop), or it would lift the skyline */
  for (const own of marks) {
    const [start, middle, end, width, drop, c1, c2, birth, dry, seed, air, shape] = own;
    more(
      strokes,
      put(
        strokes, start[0], SEA + start[1] - drop, start[2], middle[0], SEA + middle[1] - drop, middle[2], end[0],
        SEA + end[1] - drop, end[2], width, c1, c2, shape || 0, birth, dry, 1, seed
      ),
      0,
      0,
      air,
      glowOf(c1, 0)
    );
  }
}
