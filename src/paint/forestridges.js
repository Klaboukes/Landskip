// The ridges behind a rain forest (ridges, of its region): long gentle hills under trees, one behind the other, the
// nearest deep green with the round heads of single crowns along its crest and giants that stand out of it, the next one
// blue-green, the last hardly more than a breath on the sky. The air between them does that, and in the morning the mist
// that lies at the foot of each and parts it from the one before. Nobody comes there: strokes alone, from the furthest
// to the nearest, as with the mountains of peaks.js.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, groundAt, offLoop, HALF, TAU,
  SEA} from '../world/world.js';
import {put, more, leafage} from './brush.js';
import {lit, glowOf, norm, LIGHT, SUNH} from './paint.js';

/* the greens of far crowns, darker than the same tree near by: one sees the shade between them too */
const GREENS = [[0.055, 0.13, 0.05], [0.07, 0.155, 0.05], [0.045, 0.12, 0.06], [0.1, 0.16, 0.055], [0.085, 0.17,
  0.075]];

/* THE FOREST BETWEEN THE LAST TREES AND THE FIRST RIDGE: the plants of a world thin out toward the edge of what is
   painted, and past that the ground lay bare, a field as far as the hills. There, and wherever far from the way of the
   eye no tree of the world stands, the canopy goes on in five marks a tree: the dark under it down to the ground, the
   bushes at its foot, its crown, and two boughs in the light. In the mist and the light of the world,
     as the trees are */
const UNDERWOOD = [0.045, 0.085, 0.035],
  CELL = 15,
  OUT = 605 /* up to the foot of the first ridge */,
  CLEAR = 92 /* this far off the eye's way, or a tree of five marks would be found out */,
  ROOM = 9;
export function paintFarWood(strokes, W) {
  const R = mkRng(W.seed * 41 + 7),
    between = (a, b) => a + (b - a) * R();
  strokes.n = 0;
  const count = Math.ceil(OUT / CELL),
    /* on a coast the beach stays free, in a swamp they stand down to the water */
    lowest = SEA + (W.layout === 'coast' ? 2.2 : 0.45) - W.flood,
    taken = new Set(),
    cellOf = (x, z) => `${Math.floor(x / ROOM)} ${Math.floor(z / ROOM)}`;
  for (const plant of W.plants) if (!W.flora[plant.species].def.small) taken.add(cellOf(plant.x, plant.z));
  for (let j = -count; j <= count; j++)
    for (let i = -count; i <= count; i++) {
      const x = (i + between(-0.45, 0.45)) * CELL,
        z = (j + between(-0.45, 0.45)) * CELL,
        roll = R(),
        off = Math.hypot(x, z),
        inside = Math.max(Math.abs(x), Math.abs(z)) < HALF + 20;
      /* beside a great river the water is open, and one sees a long way: there they stand past the edge of the map alone */
      if (off > OUT || (inside && W.biomeDef.farbanks) || (inside && (offLoop(W, x, z)[0] < CLEAR || taken.has(cellOf(x, z))))) continue;
      const ground = groundAt(W, x, z);
      if (ground < lowest) continue;
      const pick = valueNoise(x * 0.02 + 40, z * 0.02 + W.seed) * (GREENS.length - 1.01),
        k = Math.floor(pick),
        leaf = times(mix3(GREENS[k], GREENS[Math.floor(R() * GREENS.length)], 0.5), between(0.85, 1.35)),
        half = CELL * between(0.5, 0.82),
        top = ground + between(19, 31),
        middle = top - half * 0.62,
        /* across the line of sight, for an eye that goes round the middle of the world: its crown is an arch along that */
        off0 = Math.hypot(x - W.mid[0], z - W.mid[1]) || 1,
        sideX = -(z - W.mid[1]) / off0,
        sideZ = (x - W.mid[0]) / off0,
        arch = (from, foot, height, rise, long) => [
          [from[0] - sideX * long, foot, from[1] - sideZ * long], [from[0], height + rise, from[1]],
            [from[0] + sideX * long, foot, from[1] + sideZ * long]
        ],
        mark = (start, mid, end, width, albedo, normal, gain, shape) => {
          const colour = lit(albedo, normal, 1, mid[1], gain);
          more(
            strokes,
            put(
              strokes, ...start, ...mid, ...end, width, times(colour, between(0.92, 1.08)), times(colour, between(0.95,
                1.2)), leafage(shape, width, 0.9),
              1.5 + R() * 2.5, 0.35, 1, R()
            ),
            0.1, 0.25, 0.2, glowOf(colour, 0)
          );
        };
      mark(
        [x, ground - 1, z], [x, lerp(ground, middle, 0.5), z], [x, middle, z], half * 2.3, UNDERWOOD, [-SUNH[0] * 0.5,
          0.2, -SUNH[2] * 0.5], 0.7, 0
      );
      mark(
        [x, ground - 1, z], [x, ground + half * 0.35, z], [x, ground + half * 0.8, z], half * 2.6, times(leaf, 0.8),
          [-SUNH[0] * 0.5, 0.5, -SUNH[2] * 0.5], 0.7, 0
      );
      mark(
        ...arch([x, z], middle - half * 0.3, middle, half * 0.2, half * 1.05), half * 1.5, leaf, [-SUNH[0] * 0.5, 0.45,
          -SUNH[2] * 0.5], 0.8, 2
      );
      /* nearer by its crown is made of more: boughs all over it, or it would be found out as an egg */
      const boughs = inside && offLoop(W, x, z)[0] < 165 ? 8 : 2;
      for (let m = 0; m < boughs; m++) {
        if (m > 1) {
          const turn = m * 2.4 + roll * 9,
            up = between(-0.35, 0.75),
            out = half * Math.sqrt(1 - Math.min(0.9, up * up)) * between(0.7, 0.98),
            at = [x + Math.cos(turn) * out, middle + half * 0.72 * up, z + Math.sin(turn) * out],
            facing = norm([Math.cos(turn), 0.3 + up, Math.sin(turn)]),
            sunny = facing[0] * SUNH[0] + facing[2] * SUNH[2];
          mark(
            [at[0], at[1] - half * 0.2, at[2]], at, [at[0], at[1] + half * 0.2, at[2]], half * between(0.6, 0.85),
            times(leaf, between(0.75, 1.1)), facing, lerp(0.72, 1.1, 0.5 + 0.5 * sunny), 3
          );
          continue;
        }
        const aside = (m ? 0.5 : -0.35) * half + between(-1, 1),
          lightX = x + SUNH[0] * half * 0.4 - SUNH[2] * aside,
          lightZ = z + SUNH[2] * half * 0.4 + SUNH[0] * aside,
          y = middle + half * between(0.1, 0.45);
        mark(
          ...arch([lightX, lightZ], y - half * 0.06, y, half * 0.12, half * between(0.4, 0.6)), half * between(0.5,
            0.7), leaf,
          /* its rim is of leaves where one may see it, not the smooth end of a stroke */
          norm([SUNH[0] * 0.6, 0.75, SUNH[2] * 0.6]), between(0.98, 1.16), boughs > 2 ? 3 : 0
        );
      }
    }
}

export function paintForestRidges(strokes, W) {
  const R = mkRng(W.seed * 37 + 11),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    mist = sky.mist || 0,
    haze = LIGHT.haze * (sky.thick || 1),
    count = Math.max(3, W.far) + 1,
    /* where the sea lies there are none: they stand about the way the land goes on */
    landward = W.out && (W.out.dx || W.out.dz) ? Math.atan2(W.out.dx, -W.out.dz) : null;
  for (let i = count - 1; i >= 0; i--) {
    const near = i === 0,
      far = 560 * Math.pow(1.6, i) * between(0.95, 1.08),
      /* how high they stand against the sky goes up slowly, one behind the other */
      high = far * lerp(0.075, 0.115, i / count) * (0.75 + 0.25 * W.farH) * between(0.9, 1.12) + 26,
      wide = landward === null ? TAU : 2.3,
      middle = landward === null ? R() * TAU : landward,
      noise = R() * 900,
      crownWide = Math.max(17, far * 0.013),
      columns = Math.round((wide * far) / (crownWide * 1.15)),
      bearingOf = u => middle + (u - 0.5) * wide,
      ends = u => (landward === null ? 1 : smooth(0, 0.16, u) * smooth(1, 0.84, u)),
      /* long backs and saddles; on a full round the noise is read along a circle, so that it closes */
      wave = (u, times, more) => {
        const angle = bearingOf(u);
        return valueNoise(Math.cos(angle) * times + noise + more, Math.sin(angle) * times + noise);
      },
      crest = u => high * ends(u) * (0.2 + 0.72 * smooth(0.22, 0.8, wave(u, 2.1, 0)) + 0.2 * wave(u, 6.5, 40)),
      spur = u => wave(u, 13, 80) + 0.4 * wave(u, 31, 120),
      place = (u, y, out = 0) => {
        const bearing = bearingOf(u),
          off = far - out;
        return [Math.sin(bearing) * off, SEA + y, -Math.cos(bearing) * off];
      },
      facing = (u, up) => {
        const bearing = bearingOf(u),
          way = bearing + clamp((spur(u + 0.002) - spur(u - 0.002)) * 7, -1.1, 1.1);
        return norm([-Math.sin(way), up, Math.cos(way)]);
      },
      /* the air before a place that high on it: the mist fills its foot and thins out upward */
      airAt = height =>
        clamp(
          1 - Math.exp(-haze * far * 0.36) * (1 - Math.min(0.97, mist * 1.25) * Math.exp(-height / (high * 0.36))) *
            Math.exp(-mist * far * 0.00035), 0, 0.965
        ),
      lay = (start, mid, end, width, albedo, normal, gain, shape, dry, height, vary = 0.2) => {
        const colour = lit(albedo, normal, 1, SEA + height, gain);
        more(
          strokes,
          put(
            strokes, ...start, ...mid, ...end, width, times(colour, 1 + (R() - 0.5) * vary), times(colour,
              1 + (R() - 0.5) * vary * 1.5),
            shape, 1.4 + R() * 2.2, dry, 1, R()
          ),
          0, 0, airAt(height), glowOf(colour, 0)
        );
      },
      green = u => {
        const at = valueNoise(u * 60 * wide + noise, i * 7.7) * (GREENS.length - 1.01),
          k = Math.floor(at);
        return mix3(GREENS[k], GREENS[k + 1], at - k);
      };
    /* the body, in rows from the crest down: broad strokes that run down and aside, as spurs do */
    const bodyStep = near ? 3 : 2.4,
      bodyWide = crownWide * 1.15 * bodyStep;
    for (const [from, to] of [[0.99, 0.6], [0.72, 0.3], [0.42, -0.06]])
      for (let c = 0; c < columns; c += bodyStep) {
        const u = (c + between(0, bodyStep)) / columns,
          top = crest(u);
        if (top < 6) continue;
        const aside = ((spur(u) > 0.7 ? 1 : -1) * between(0.3, 1.2) * bodyStep) / columns;
        lay(
          place(u, top * from), place(u + aside * 0.4, top * lerp(from, to, 0.5), 10), place(u + aside, top * to, 20),
            bodyWide * between(1.25, 1.7),
          green(u), facing(u, 0.55), between(0.8, 0.94), 0, 0.3, top * lerp(from, to, 0.5)
        );
      }
    /* crowns on its face: the light side of single trees and of groups, fewer and paler as it lies further */
    const crowns = columns * [2.2, 1.3, 0.7, 0.35][Math.min(i, 3)];
    for (let c = 0; c < crowns; c++) {
      const u = R(),
        top = crest(u),
        at = Math.pow(R(), 0.7);
      if (top < 10) continue;
      const height = top * lerp(0.12, 0.95, at),
        size = crownWide * between(0.55, 1.05),
        half = (size * 0.55) / (far * wide);
      lay(
        place(u - half, height - size * 0.12, 24), place(u, height + size * 0.2, 24), place(u + half,
          height - size * 0.1, 24), size * 0.62,
        mix3(green(u), GREENS[Math.floor(R() * GREENS.length)], 0.6), facing(u, 0.85), between(0.98, 1.22),
          near ? leafage(0, size, 4) : 0, 0.45, height, 0.3
      );
    }
    /* the crest: crown beside crown, and now and then a giant over them, a pale stem and a flat airy head */
    for (let c = 0; c < columns; c++) {
      const u = (c + between(0.1, 0.9)) / columns,
        top = crest(u);
      if (top < 10) continue;
      const size = crownWide * between(0.75, 1.35),
        half = (size * 0.5) / (far * wide);
      lay(
        place(u - half, top - size * 0.22), place(u, top + size * 0.24), place(u + half, top - size * 0.22),
          size * 0.8, green(u),
        facing(u, 0.7), between(0.9, 1.05), near ? leafage(2, size, 4) : 2, 0.3, top
      );
      if (i < 3 && R() < 0.05) {
        const tall = lerp(26, 40, R()) * (1 + i * 0.25),
          head = tall * between(0.42, 0.62),
          reach = head / 2 / (far * wide);
        lay(
          place(u, top - 6), place(u, top + tall * 0.4), place(u, top + tall * 0.85), 1.6 + i * 1.1, [0.42, 0.4, 0.35],
            facing(u, 0.3), 0.95, 0,
          0.3, top + tall * 0.5
        );
        for (let k = 0; k < 3; k++) {
          const off = (k - 1) * reach * 0.62,
            lift = k === 1 ? 0.96 : between(0.76, 0.88);
          lay(
            place(u + off - reach * 0.5, top + tall * lift - head * 0.08), place(u + off,
              top + tall * lift + head * 0.1),
            place(u + off + reach * 0.5, top + tall * lift - head * 0.06), head * 0.3, green(u), facing(u, 0.7), 1,
              near ? leafage(2, head * 0.5, 3) : 2,
            0.4, top + tall
          );
        }
      }
    }
  }
}
