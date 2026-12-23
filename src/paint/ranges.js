// The low old ranges that stand round the red heart of Australia (ranges, of its region): long walls of bare rock with
// an almost level crest, worn down to a tenth of what they were, cut through here and there by the gorge of a river. A
// cliff above, a slope of fallen stone and spinifex below. The rock has a colour of its own under the light of the
// world, so they burn at evening on the side of the sun and are violet where they stand in their own shade. As with
// the mountains of peaks.js nobody comes there: they are strokes alone, from the furthest to the nearest.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, SUN, LIGHT} from './paint.js';

export function paintRanges(strokes, W) {
  const R = mkRng(W.seed * 29 + 5),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    ground = W.ground,
    haze = LIGHT.haze * (sky.thick || 1),
    first = R() * TAU,
    walls = [];
  for (let i = 0; i < W.far; i++) {
    const far = lerp(3100, 1500, i / Math.max(1, W.far - 1)) * between(0.92, 1.08);
    walls.push({
      bearing: first + (i * TAU) / W.far + between(-0.5, 0.5), wide: between(0.8, 1.7), far,
      high: far * between(0.034, 0.062) * W.farH, noise: R() * 900, gap: between(0.25, 0.75), tilt: between(-0.35, 0.35)
    });
  }
  for (const wall of walls) {
    const columns = Math.round(wall.wide / 0.0125),
      step = (wall.wide / columns) * wall.far,
      /* the crest: level over long stretches, a step down, a tooth; to its two ends it sinks into the plain */
      crest = u =>
        u <= 0 || u >= 1
          ? 0
          : wall.high *
            Math.pow(smooth(0, 0.22, u) * smooth(1, 0.78, u), 0.7) *
            (0.62 + 0.3 * smooth(0.35, 0.6, valueNoise(u * wall.wide * 5 + wall.noise, 1.5)) +
              0.16 * valueNoise(u * wall.wide * 26 + wall.noise, 7.5)) *
            (1 - 0.8 * Math.exp(-Math.pow((u - wall.gap) / 0.012, 2))),
      /* spurs and gullies: how far the face stands out there; the face looks the way that falls off */
      spur = u => valueNoise(u * wall.wide * 17 + wall.noise, 3.5) + 0.4 * valueNoise(u * wall.wide * 45 + wall.noise, 9.5),
      place = (u, y, out = 0) => {
        const bearing = wall.bearing + (u - 0.5) * wall.wide,
          far = wall.far * (1 + wall.tilt * (u - 0.5)) - out;
        return [Math.sin(bearing) * far, SEA + y, -Math.cos(bearing) * far];
      },
      face = (u, up) => {
        const bearing = wall.bearing + (u - 0.5) * wall.wide,
          turn = clamp((spur(u + 0.004) - spur(u - 0.004)) * 5.5, -1.15, 1.15),
          way = bearing + turn;
        return norm([-Math.sin(way), up, Math.cos(way)]);
      },
      lay = (points, width, albedo, normal, gain, shape, dry, height, vary = 0.14) => {
        const colour = lit(albedo, normal, 1, SEA + height, gain),
          /* the air before it: thicker low down, and where mist lies */
          air = Math.min(
            0.95,
            1 - Math.exp(-haze * wall.far * (0.09 + 0.13 * Math.exp(-height / 90))) +
              (sky.mist || 0) * 0.6 * Math.exp(-height / 90)
          );
        more(
          strokes,
          put(
            strokes, ...points[0], ...points[1], ...points[2], width, times(colour, 1 + (R() - 0.5) * vary),
            times(colour, 1 + (R() - 0.5) * vary * 1.6), shape, 1.4 + R() * 2.2, dry, 1, R()
          ),
          0, 0, air, glowOf(colour, 0)
        );
      };
    /* the body of the wall behind all else, so that no sky shows through it */
    for (let i = 0; i < columns; i += 2) {
      const u = (i + 1) / columns,
        high = crest(u);
      if (high < 5) continue;
      const rock = mix3(ground.rock, ground.rock2, 0.3);
      lay(
        [
          place(u - 2.4 / columns, crest(u - 1.6 / columns) * 0.5), place(u, high * 0.5),
          place(u + 2.4 / columns, crest(u + 1.6 / columns) * 0.5)
        ],
        high * 0.86, rock, face(u, 0.3), 0.86, 0, 0.2, high * 0.5
      );
    }
    /* the cliff, in buttresses: broad strokes from the crest down, each lit by the way it looks */
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5 + between(-0.3, 0.3)) / columns,
        high = crest(u);
      if (high < 12) continue;
      const rock = mix3(ground.rock, ground.rock2, valueNoise(u * 60 + wall.noise, 2.5) * 0.9),
        foot = high * between(0.34, 0.5),
        width = step * between(1.3, 2.1);
      lay(
        [place(u, high * 0.96), place(u + between(-0.2, 0.2) / columns, (high + foot) / 2, 8), place(u, foot, 20)],
        width, rock, face(u, 0.25), between(0.94, 1.08), 0, 0.35, high * 0.7
      );
    }
    /* the beds of the rock, that run along it: a ledge in the light, its shade under it */
    for (const [at, gain] of [[0.985, 1.05], [0.9, 1.16], [0.72, 0.8], [0.6, 1.08]])
      for (let i = 0; i < columns; i += at > 0.95 ? 1.5 : 3) {
        const u = (i + between(0, 2)) / columns,
          reach = between(1.6, 3) / columns,
          high = crest(u);
        if (high < 25 || (at < 0.95 && R() < 0.25)) continue;
        lay(
          [place(u - reach, crest(u - reach) * at, 12), place(u, high * at, 12), place(u + reach, crest(u + reach) * at, 12)],
          high * between(0.05, 0.09), ground.rock2, face(u, gain > 1 ? 0.8 : 0.1), gain, 1, 0.6, high * at
        );
      }
    /* the slope of fallen stone under it, with spinifex on it: tongues that run down and out */
    for (let i = 0; i < columns * 2.4; i++) {
      const u = R(),
        high = crest(u);
      if (high < 8) continue;
      const top = high * between(0.38, 0.56),
        aside = between(-1.2, 1.2) / columns,
        albedo = mix3(mix3(ground.grassA, ground.rock, 0.35), ground.tufts || ground.grassB, between(0, 0.22));
      lay(
        [place(u, top, 20), place(u + aside * 0.5, top * 0.42, 50), place(u + aside, -3, 110)], step * between(0.7, 1.3),
        albedo, face(u, 0.75), between(0.94, 1.06), 0, 0.35, top * 0.5
      );
    }
    /* and its foot, where it goes over into the plain */
    for (let i = 0; i < columns; i += 2) {
      const u = i / columns,
        high = crest(u);
      if (high < 4) continue;
      const reach = 2.2 / columns;
      lay(
        [place(u - reach, high * 0.05, 120), place(u, high * 0.08, 120), place(u + reach, high * 0.05, 120)], high * 0.2 + 5,
        mix3(ground.grassA, ground.tufts || ground.grassB, between(0.05, 0.3)), [SUN[0] * 0.2, 0.95, SUN[2] * 0.2], 1, 0, 0.4, 4
      );
    }
  }
}
