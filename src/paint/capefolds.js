// THE MOUNTAINS OF THE CAPE (capefolds, of its region): old hard sandstone, laid down level and then folded. In one
// part of the sky the beds still lie as they were laid: a long table with a wall under its edge, a peak at its one end
// and a rounded head at the other. In the others they were tilted: ranges of teeth, each with a long slope that
// follows the bed and a short steep face where the bed breaks off, and the ledges run up along the slope. The rock is
// pale grey, stained with ochre; heath climbs in tongues to the foot of the walls. When the south-easter blows in
// summer, a cloth of cloud lies on the table and falls over its edge, and is gone halfway down. Nobody comes there:
// strokes alone, from the furthest to the nearest, as with ranges.js.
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
    walls = [],
    /* how large they stand on the picture (capefolds, of the region), and the larger the nearer */
    grown = W.biomeDef.capefolds,
    near = lerp(1, 0.62, grown - 1);
  const many = 3 + Math.floor(R() * 2);
  /* the blue ranges behind, long and low on the sky */
  for (let i = 0; i < many; i++)
    walls.push({
      kind: 'fold', bearing: first + ((i + 0.5) * TAU) / many + between(-0.4, 0.4), wide: between(1, 1.7),
      far: between(3000, 3500), high: between(0.066, 0.092), noise: R() * 900,
      dip: (R() < 0.5 ? -1 : 1) * between(0.25, 0.5), teeth: 5 + Math.floor(R() * 4), back: 1
    });
  const table = first + between(-0.2, 0.2);
  walls.push({
    kind: 'fold', bearing: table + between(1.7, 2.3), wide: between(0.9, 1.3), far: 2300, high: between(0.105, 0.135),
    noise: R() * 900, dip: between(0.3, 0.6), teeth: 4 + Math.floor(R() * 2)
  });
  walls.push({
    kind: 'fold', bearing: table - between(1.6, 2.2), wide: between(0.7, 1.1), far: 2150, high: between(0.09, 0.12),
    noise: R() * 900, dip: -between(0.3, 0.6), teeth: 3 + Math.floor(R() * 2)
  });
  walls.push({
    kind: 'table', bearing: table, wide: between(0.86, 1.02), far: 2000, high: between(0.14, 0.165), noise: R() * 900,
    dip: 0, side: R() < 0.5 ? -1 : 1
  });
  for (const wall of walls) {
    wall.high *= wall.kind === 'table' ? lerp(1, grown, 0.6) : wall.back ? lerp(1, grown, 0.8) : grown;
    wall.far *= near;
    /* and as much broader, or its peaks were towers */
    if (wall.kind === 'fold') {
      wall.wide *= lerp(1, 1.45, grown - 1);
      if (grown > 1.5) wall.teeth = Math.max(3, wall.teeth - 1);
    } else wall.wide *= lerp(1, 1.3, grown - 1);
  }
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
        peaks.push({at, high: between(0.55, 1) * Math.pow(Math.sin(Math.PI * clamp(at, 0.06, 0.94)), 0.5),
            wide: between(0.75, 1.15) / wall.teeth});
      }
    const rough = u => valueNoise(u * wall.wide * 34 + wall.noise, 7.5) - 0.5,
      crest = u => {
        if (u <= 0 || u >= 1) return 0;
        const ends = smooth(0, 0.07, u) * smooth(1, 0.93, u);
        if (wall.kind === 'table') {
          const v = wall.side > 0 ? u : 1 - u,
            /* the table, the notch and the pointed peak at its one end, the head and its saddle at the other */
            beyond = Math.max(0.31 - v, v - 0.7),
            top = (beyond < 0 ? 1 : beyond < 0.012 ? lerp(1, 0.6,
                beyond / 0.012) : 0.6 * Math.exp((0.012 - beyond) / 0.075)) *
              (0.985 - 0.02 * Math.floor(valueNoise(v * 14 + wall.noise, 2.5) * 3)),
            peak = 0.94 * Math.exp(-Math.pow(Math.abs(v - 0.8) / 0.062, 0.95)),
            head = 0.6 * Math.exp(-Math.pow(Math.abs(v - 0.15) / 0.062, 1.5)),
            saddle = 0.2 * smooth(0, 0.2, v) * smooth(1, 0.8, v);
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
      spur = u => valueNoise(u * wall.wide * 21 + wall.noise,
          3.5) + 0.5 * valueNoise(u * wall.wide * 52 + wall.noise, 9.5),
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
    /* its body, so that no sky shows through it: broad strokes along it, bed over bed, that keep under the crest */
    for (const level of [0.8, 0.62, 0.44, 0.26, 0.1])
      for (let i = 0; i < columns; i++) {
        const u = (i + 0.5) / columns,
          reach = 1.6 / columns,
          top = Math.min(crest(u - reach), crest(u - reach / 2), crest(u), crest(u + reach / 2), crest(u + reach)),
          own = v => Math.min(crest(v), top * 1.12) * level;
        if (top < 5) continue;
        lay([place(u - reach, own(u - reach)), place(u, top * level), place(u + reach, own(u + reach))], top * 0.37,
          mix3(PALE, heath[0], smooth(0.95, 0.35, level)), face(u, 0.45), 0.9, 0, 0.03, top * level);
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
      /* where the skyline falls away steeply (a peak, the end of the table) an upright stroke would stand there as a
         pillar with a round head: there the strokes lie down along the slope, close under it, one over the other */
      const fall = crest(u + 0.6 / columns) - crest(u - 0.6 / columns),
        steep = Math.abs(fall) > top * 0.055;
      if (steep) {
        const down = fall < 0 ? 1 : -1;
        for (const under of [0.86, 0.68, 0.5]) {
          const long = (down * between(1.1, 1.7)) / columns,
            at = v => place(v, crest(v) * under, 6);
          lay([at(u - long * 0.45), at(u + long * 0.2), at(u + long)], Math.max(step * 0.6, top * 0.24), under > 0.6 ? rock : heath[0], face(u, 0.35),
            between(0.95, 1.1), 0, 0.2, top * under);
        }
        continue;
      }
      lay([place(u, top * 0.97), place(u + between(-0.15, 0.15) / columns, (top + foot) / 2, 8), place(u, foot, 20)],
          step * between(1.1, 1.7), rock,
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
          inside = far => Math.min(crest(u - far), crest(u + far)) > y * lerp(1.05, 1.12, clamp(grown - 1, 0, 1)),
          whole = between(1.3, 2.6) / columns,
          /* a ledge ends where the rock does: on a narrow peak it is short, or it would stick out on both sides as an eave */
          reach = [1, 0.7, 0.45, 0.28].map(part => whole * part).find(inside) || 0,
          slope = wall.dip ? -wall.dip * reach * span * (crest(u + reach) < crest(u - reach) === wall.dip > 0 ? 1 : 0.45) : 0;
        if (top < high * 0.4 || R() < 0.3 || !reach) continue;
        const at = [[u - reach, y - slope * 0.5], [u, y], [u + reach, y + slope * 0.5]].map(([v, level]) => [v,
            Math.min(level, crest(v) * 0.975)]);
        if (at[0][1] < 0 || at[2][1] < 0) continue;
        const bright = k % 2 === 0;
        lay(at.map(([v, level]) => place(v, level, 14)), high * between(0.02, 0.036), bright ? mix3(PALE, OCHRE,
            0.25) : DARK, face(u, bright ? 0.8 : 0.15),
          bright ? 1.2 : 0.95, 1, 0.5, y);
      }
    /* the heath that climbs to the foot of the walls: tongues that run down and out along the spurs, short ones, each turned
       its own way; and under them the lower slopes, laid along the hill */
    for (let i = 0; i < columns * (wall.back ? 1.2 : 3.4); i++) {
      const u = R(),
        top = crest(u);
      if (top < 8) continue;
      const start = footOf(u, top) * between(0.5, 1.14),
        lean = (spur(u + 0.006) > spur(u - 0.006) ? -1 : 1) * between(0.4, 2.6) / columns,
        down = start * between(0.35, 0.6),
        fresh = valueNoise(u * 30 + wall.noise, 4.5);
      lay([place(u, start, 22), place(u + lean * 0.45, (start + down) / 2, 40), place(u + lean, down, 60)],
          step * between(0.8, 1.5),
        mix3(mix3(heath[0], heath[1], fresh), PALE, between(0, 0.12)), face(u, 0.7), between(0.95, 1.06), 0, 0.32,
            start * 0.6);
    }
    for (let i = 0; i < columns * (wall.back ? 0.8 : 2); i++) {
      const u = R(),
        top = crest(u),
        level = R() * 0.3,
        reach = between(1.4, 3) / columns;
      if (top < 5) continue;
      const own = v => Math.min(crest(v), top * 1.3) * level - 3;
      lay([place(u - reach, own(u - reach), 90), place(u, own(u) + 2, 90), place(u + reach, own(u + reach), 90)],
          top * between(0.07, 0.13) + 4,
        mix3(heath[0], heath[1], valueNoise(u * 40 + wall.noise, level * 30)), face(u, 0.85), between(0.95, 1.06), 0,
            0.35, top * level);
    }
    /* THE CLOTH: cloud that lies along the edge and hangs over it in tongues, thinner as they fall */
    if (wall.kind === 'table' && covered && !sky.mist)
      for (let i = 0; i < columns * 2.4; i++) {
        const v = between(0.3, 0.715),
          u = wall.side > 0 ? v : 1 - v,
          top = crest(u),
          pours = smooth(0.42, 0.7, valueNoise(v * 24 + wall.noise, 6.5)),
          falls = i % 2 === 0 && R() < pours,
          reach = between(1.6, 3.4) / columns,
          shaded = R(),
          albedo = mix3([0.9, 0.9, 0.92], [0.66, 0.7, 0.8], shaded * 0.7),
          normal = norm([between(-0.4, 0.4), 0.8, between(-0.4, 0.4)]);
        if (falls) {
          /* a tongue, slantwise with the wind, thin at its end */
          const fall = high * between(0.05, 0.17) * pours,
            aside = (wall.side * between(0.6, 1.8)) / columns;
          lay([place(u - aside * 0.4, top * 1.008, 26), place(u + aside * 0.3, top - fall * 0.35, 34),
              place(u + aside, top - fall, 40)],
            high * between(0.035, 0.06), albedo, normal, between(0.88, 1), 2, 0.45, top, 0.05);
        } else
          lay([place(u - reach, crest(u - reach) * between(0.975, 1.005), 26), place(u, top * between(0.99, 1.025), 26),
            place(u + reach, crest(u + reach) * between(0.975, 1.005), 26)], high * between(0.03, 0.06), albedo,
                normal, between(0.92, 1.03), 2, 0.4,
          top, 0.05);
      }
  }
}
