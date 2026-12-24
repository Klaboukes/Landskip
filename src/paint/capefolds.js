// THE MOUNTAINS OF THE CAPE (capefolds, of its region): old hard sandstone, laid down level and then folded. In one part of the
// sky the beds still lie as they were laid: a long table with a wall under its edge, a peak at its one end and a rounded
// head at the other. In the others they were tilted: ranges of teeth, each with a long slope that follows the bed and a
// short steep face where the bed breaks off, and the ledges run up along the slope. The rock is pale grey, stained with
// ochre; heath climbs in tongues to the foot of the walls. When the south-easter blows in summer, a cloth of cloud lies on
// the table and falls over its edge, and is gone halfway down. Nobody comes there: strokes alone, from the furthest to the
// nearest, as with ranges.js.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, LIGHT} from './paint.js';

const PALE = [0.45, 0.42, 0.39],
  OCHRE = [0.5, 0.37, 0.24],
  DARK = [0.2, 0.2, 0.21],
  /* the heath on the slopes, by season */
  HEATH = {
    spring: [[0.17, 0.22, 0.1], [0.27, 0.27, 0.13]], summer: [[0.21, 0.21, 0.11], [0.34, 0.28, 0.15]],
    autumn: [[0.2, 0.2, 0.11], [0.32, 0.25, 0.14]], winter: [[0.14, 0.2, 0.1], [0.22, 0.25, 0.12]]
  };

export function paintCapeFolds(strokes, W) {
  const R = mkRng(W.seed * 37 + 11),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    haze = LIGHT.haze * (sky.thick || 1),
    heath = HEATH[W.season] || HEATH.summer,
    first = R() * TAU,
    walls = [];
  const many = 3 + Math.floor(R() * 2);
  /* the blue ranges behind, long and low on the sky */
  for (let i = 0; i < many; i++)
    walls.push({
      kind: 'fold', bearing: first + ((i + 0.5) * TAU) / many + between(-0.4, 0.4), wide: between(1, 1.7), far: between(3000, 3500),
      high: between(0.05, 0.075), noise: R() * 900, dip: (R() < 0.5 ? -1 : 1) * between(0.25, 0.5), teeth: 5 + Math.floor(R() * 4), back: 1
    });
  const table = first + between(-0.2, 0.2);
  walls.push({kind: 'fold', bearing: table + between(1.7, 2.3), wide: between(0.9, 1.3), far: 2300, high: between(0.075, 0.1), noise: R() * 900,
    dip: between(0.3, 0.6), teeth: 4 + Math.floor(R() * 2)});
  walls.push({kind: 'fold', bearing: table - between(1.6, 2.2), wide: between(0.7, 1.1), far: 2150, high: between(0.06, 0.09), noise: R() * 900,
    dip: -between(0.3, 0.6), teeth: 3 + Math.floor(R() * 2)});
  walls.push({kind: 'table', bearing: table, wide: between(0.62, 0.78), far: 2000, high: between(0.1, 0.122), noise: R() * 900, dip: 0,
    side: R() < 0.5 ? -1 : 1});
  walls.sort((a, b) => b.far - a.far);
  const covered = W.season === 'summer' ? R() < 0.6 : R() < 0.2;

  for (const wall of walls) {
    const high = wall.high * wall.far,
      span = wall.wide * wall.far,
      columns = Math.round(wall.wide / (wall.back ? 0.02 : 0.0115)),
      step = span / columns,
      peaks = [];
    if (wall.kind === 'fold')
      for (let k = 0; k < wall.teeth; k++) {
        const at = (k + 0.5 + between(-0.28, 0.28)) / wall.teeth;
        peaks.push({at, high: between(0.55, 1) * Math.pow(Math.sin(Math.PI * clamp(at, 0.06, 0.94)), 0.5), wide: between(0.75, 1.15) / wall.teeth});
      }
    const rough = u => valueNoise(u * wall.wide * 34 + wall.noise, 7.5) - 0.5,
      crest = u => {
        if (u <= 0 || u >= 1) return 0;
        const ends = smooth(0, 0.07, u) * smooth(1, 0.93, u);
        if (wall.kind === 'table') {
          const v = wall.side > 0 ? u : 1 - u,
            /* the table, the notch and the pointed peak at its one end, the head and its saddle at the other */
            top = smooth(0.25, 0.292, v) * smooth(0.765, 0.735, v) * (0.985 - 0.02 * Math.floor(valueNoise(v * 14 + wall.noise, 2.5) * 3)),
            peak = 0.93 * Math.max(0, 1 - Math.abs(v - 0.845) / 0.115) ** 0.8,
            head = 0.63 * Math.max(0, 1 - Math.abs(v - 0.13) / 0.1) ** 0.62,
            saddle = 0.34 * smooth(0.02, 0.16, v) * smooth(0.99, 0.86, v);
          return high * ends * (Math.max(top, peak + rough(u) * 0.07, head, saddle) + rough(u) * 0.022);
        }
        let most = 0.3;
        for (const {at, high: tall, wide} of peaks) {
          /* the long slope lies on the side the bed dips to, the scarp on the other */
          const off = (u - at) * Math.sign(wall.dip),
            down = off > 0 ? off / (wide * 0.95) : -off / (wide * 0.38);
          most = Math.max(most, tall * (1 - 0.72 * Math.pow(clamp(down, 0, 1.4), 0.85)));
        }
        return high * ends * (most + rough(u) * 0.09);
      },
      /* spurs and gullies: how far the face stands out there; a face looks the way that falls off */
      spur = u => valueNoise(u * wall.wide * 21 + wall.noise, 3.5) + 0.5 * valueNoise(u * wall.wide * 52 + wall.noise, 9.5),
      place = (u, y, out = 0) => {
        const bearing = wall.bearing + (u - 0.5) * wall.wide,
          far = wall.far - out;
        return [Math.sin(bearing) * far, SEA + y, -Math.cos(bearing) * far];
      },
      face = (u, up) => {
        const bearing = wall.bearing + (u - 0.5) * wall.wide,
          turn = clamp((spur(u + 0.004) - spur(u - 0.004)) * 5, -1.1, 1.1),
          way = bearing + turn;
        return norm([-Math.sin(way), up, Math.cos(way)]);
      },
      lay = (points, width, albedo, normal, gain, shape, dry, height, vary = 0.12, thin = 1) => {
        const colour = lit(albedo, normal, 1, SEA + height, gain),
          air = Math.min(0.94, 1 - Math.exp(-haze * wall.far * (0.13 + 0.12 * Math.exp(-height / 90))) + (sky.mist || 0) * 0.6 * Math.exp(-height / 90));
        more(
          strokes,
          put(strokes, ...points[0], ...points[1], ...points[2], width, times(colour, 1 + (R() - 0.5) * vary),
            times(colour, 1 + (R() - 0.5) * vary * 1.6), shape, 1.4 + R() * 2.2, dry, thin, R()),
          0, 0, air, glowOf(colour, 0)
        );
      },
      /* where the wall begins: under it the slope */
      footOf = (u, top) => top * (wall.kind === 'table' ? 0.53 + 0.1 * (spur(u) - 0.7) : 0.4 + 0.22 * (spur(u) - 0.7));
    /* its body, so that no sky shows through it: strokes that stand under the crest and never over it */
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5) / columns,
        top = Math.min(crest(u - 0.45 / columns), crest(u), crest(u + 0.45 / columns));
      if (top < 5) continue;
      lay([place(u, top * 0.985), place(u, top * 0.5), place(u, -4)], step * 2.1, mix3(PALE, heath[0], 0.55), face(u, 0.4), 0.84, 0, 0.12, top * 0.5);
    }
    /* the walls of rock, in buttresses, grey and ochre by turns, the clefts between them dark */
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5 + between(-0.25, 0.25)) / columns,
        top = crest(u);
      if (top < high * 0.36) continue;
      const foot = footOf(u, top) * between(0.94, 1.06),
        ochre = smooth(0.45, 0.75, valueNoise(u * 46 + wall.noise, 2.5)),
        cleft = smooth(0.55, 0.25, spur(u)),
        rock = mix3(mix3(PALE, OCHRE, ochre * 0.8), DARK, cleft * 0.65);
      lay([place(u, top * 0.97), place(u + between(-0.15, 0.15) / columns, (top + foot) / 2, 8), place(u, foot, 20)], step * between(1.1, 1.7), rock,
        face(u, 0.28), between(0.96, 1.1), 0, 0.3, top * 0.75);
    }
    /* the beds: level on the table, along the slope of a fold; each a ledge in the light with its shade under it, broken off
       where a gully cuts it */
    const beds = wall.back ? 3 : 7;
    for (let k = 0; k < beds; k++)
      for (let i = 0; i < columns; i += wall.back ? 3 : 2) {
        const u = (i + between(0, 1.6)) / columns,
          top = crest(u),
          foot = footOf(u, top),
          shareUp = wall.kind === 'table' ? 1 - (k + 0.35) / (beds + 0.8) : 1 - (k + 0.3) / (beds + 0.4),
          y = lerp(foot, top, shareUp),
          reach = between(1.3, 2.6) / columns,
          slope = wall.dip ? -wall.dip * reach * span * (crest(u + reach) < crest(u - reach) === wall.dip > 0 ? 1 : 0.45) : 0;
        if (top < high * 0.4 || R() < 0.3) continue;
        const at = [[u - reach, y - slope * 0.5], [u, y], [u + reach, y + slope * 0.5]].map(([v, level]) => [v, Math.min(level, crest(v) * 0.975)]);
        if (at[0][1] < 0 || at[2][1] < 0) continue;
        const bright = k % 2 === 0;
        lay(at.map(([v, level]) => place(v, level, 14)), high * between(0.02, 0.036), bright ? mix3(PALE, OCHRE, 0.25) : DARK, face(u, bright ? 0.8 : 0.15),
          bright ? 1.2 : 0.95, 1, 0.5, y);
      }
    /* the heath that climbs to the foot of the walls: tongues that run down and out along the spurs */
    for (let i = 0; i < columns * (wall.back ? 1.3 : 2.8); i++) {
      const u = R(),
        top = crest(u);
      if (top < 8) continue;
      const start = footOf(u, top) * between(0.86, 1.16),
        aside = between(-1.5, 1.5) / columns,
        fresh = valueNoise(u * 30 + wall.noise, 4.5);
      lay([place(u, start, 22), place(u + aside * 0.5, start * 0.45, 60), place(u + aside, -4, 130)], step * between(0.75, 1.5),
        mix3(mix3(heath[0], heath[1], fresh), PALE, between(0, 0.14)), face(u, 0.7), between(0.94, 1.08), 0, 0.32, start * 0.5);
    }
    /* THE CLOTH: cloud that lies along the edge and hangs over it in tongues, thinner as they fall */
    if (wall.kind === 'table' && covered && !sky.mist)
      for (let i = 0; i < columns * 2.6; i++) {
        const v = between(0.27, 0.75),
          u = wall.side > 0 ? v : 1 - v,
          top = crest(u),
          fall = i % 3 ? 0 : high * between(0.06, 0.24),
          reach = between(1.4, 3) / columns,
          normal = norm([between(-0.4, 0.4), 0.9, between(-0.4, 0.4)]);
        if (fall)
          lay([place(u - reach * 0.2, top * 1.01, 26), place(u, top - fall * 0.45, 34), place(u + reach * 0.35, top - fall, 40)], high * between(0.05, 0.09),
            [0.86, 0.87, 0.9], normal, between(0.86, 1), 1, 0.55, top, 0.05);
        else
          lay([place(u - reach, top * between(0.99, 1.03), 26), place(u, top * between(1, 1.05), 26), place(u + reach, top * between(0.99, 1.03), 26)],
            high * between(0.05, 0.1), [0.9, 0.91, 0.93], normal, between(0.92, 1.04), 0, 0.4, top, 0.05);
      }
  }
}
