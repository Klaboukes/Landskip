// The volcanoes that stand round the Galápagos (cones, of its region: how many shields and how many cones, from and
// to). A shield is a very wide, low hill as even as an overturned saucer, cut off flat where its crater fell in; a cone
// of cinders is small and steep, its sides hollow and its top a dent. Mist lies round the shields' shoulders, the green
// of their wet side above and the brown of old flows below. Nobody comes there: they are strokes alone, from the
// furthest to the nearest, as the mountains of peaks.js.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, LIGHT} from './paint.js';

export function paintCones(strokes, W) {
  const R = mkRng(W.seed * 37 + 11),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    ground = W.ground,
    haze = LIGHT.haze * (sky.thick || 1),
    words = W.biomeDef.cones,
    count = ([from, to]) => Math.round(between(from - 0.4, to + 0.4)),
    hills = [];
  const first = R() * TAU,
    shields = Math.max(1, count(words.shields));
  for (let i = 0; i < shields; i++) {
    const far = between(2700, 3600);
    hills.push({
      kind: 'shield', bearing: first + (i * TAU) / shields + between(-0.4, 0.4), far, wide: between(0.62, 1.05),
      high: far * between(0.05, 0.08), noise: R() * 900, flat: between(0.09, 0.15), lean: between(-0.05, 0.05)
    });
  }
  /* the cones stand in a row or two, as they broke out along a crack */
  const row = first + between(0.5, 2.6);
  for (let i = 0, n = count(words.cones); i < n; i++) {
    const far = between(1300, 2300);
    hills.push({
      kind: 'cone', bearing: row + (i - n / 2) * between(0.07, 0.2) + (i % 3 === 2 ? 2.4 : 0), far, wide: between(0.1,
        0.2),
      high: far * between(0.03, 0.06), noise: R() * 900, flat: between(0.09, 0.15), lean: between(-0.12, 0.12)
    });
  }
  hills.sort((a, b) => b.far - a.far);
  for (const hill of hills) {
    const shield = hill.kind === 'shield',
      columns = shield ? 46 : 12;
    /* the outline: u from one foot (0) to the other (1) */
    const crest = u => {
      const off = Math.abs(u - 0.5 - hill.lean) / (0.5 + Math.abs(hill.lean)),
        t = clamp((1 - off) / (1 - hill.flat), 0, 1),
        body = shield ? Math.pow(Math.sin((t * Math.PI) / 2), 1.7) : Math.pow(t, 1.35),
        rough = shield ? 0.05 * (valueNoise(u * 24 + hill.noise, 2.5) - 0.5) : 0.03 * (valueNoise(u * 12 + hill.noise,
          4.5) - 0.5),
        dent = off < hill.flat ? (shield ? 0.035 : 0.13) * (1 - Math.pow(off / hill.flat, 2)) : 0;
      return u <= 0 || u >= 1 ? 0 : hill.high * Math.max(0, body - dent + rough * smooth(0, 0.3, t));
    };
    const place = (u, y, out = 0) => {
        const bearing = hill.bearing + (u - 0.5) * hill.wide,
          far = hill.far - out;
        return [Math.sin(bearing) * far, SEA + y, -Math.cos(bearing) * far];
      },
      /* round as it is, its middle faces the eye and its two ends look away to the sides */
      face = (u, up) => {
        const way = hill.bearing + (u - 0.5) * hill.wide + (u - 0.5) * 2.6 + (valueNoise(u * 34 + hill.noise,
          7.5) - 0.5) * 0.9;
        return norm([-Math.sin(way), up, Math.cos(way)]);
      },
      lay = (points, width, albedo, normal, gain, shape, dry, height, opacity = 1) => {
        const colour = lit(albedo, normal, 1, SEA + height, gain),
          air = Math.min(
            0.95,
            1 - Math.exp(-haze * hill.far * (0.1 + 0.14 * Math.exp(-height / 90))) + (sky.mist ||
              0) * 0.6 * Math.exp(-height / 90)
          );
        more(
          strokes,
          put(
            strokes, ...points[0], ...points[1], ...points[2], width, times(colour, between(0.94, 1.06)), times(colour,
              between(0.9, 1.1)),
            shape, 1.4 + R() * 2.2, dry, opacity, R()
          ),
          0, 0, air, glowOf(colour, 0)
        );
      };
    const wet = [0.1, 0.17, 0.06],
      tone = (u, share) => {
        const low = mix3(ground.lava2, ground.lava, valueNoise(u * 30 + hill.noise, 11.5)),
          green = shield ? smooth(0.25, 0.55, share) * (1 - 0.6 * smooth(0.8, 0.95, share)) : 0.25 * (1 - share);
        return mix3(low, mix3(ground.grassB, wet, shield ? 0.65 : 0.2),
          clamp(green + 0.35 * (valueNoise(u * 52 + hill.noise, share * 7) - 0.4), 0, 1));
      };
    /* the body behind all else, so that no sky shows through it */
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5) / columns,
        high = crest(u),
        reach = 1.2 / columns;
      if (high < 2) continue;
      lay([place(u - reach, crest(u - reach) * 0.5 - 2), place(u, high * 0.5 - 2), place(u + reach,
        crest(u + reach) * 0.5 - 2)], high * 0.96 + 4,
        tone(u, 0.5), face(u, 0.5), 0.95, 0, 0.1, high * 0.5);
    }
    /* its skyline, one even line */
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5) / columns,
        high = crest(u),
        reach = 0.95 / columns;
      if (high < hill.high * 0.06) continue;
      lay([place(u - reach, crest(u - reach) * 0.94, 5), place(u, high * 0.94, 5), place(u + reach,
        crest(u + reach) * 0.94, 5)],
        Math.max(hill.high * 0.1, 5) * Math.min(1, high / (hill.high * 0.3)), tone(u, 0.92), face(u, 0.8), 1.04, 0,
          0.12, high);
    }
    /* flows and gullies: strokes that run down and out from the top, as everything on a volcano does */
    for (let i = 0; i < columns * (shield ? 3.4 : 2.6); i++) {
      const u = between(0.03, 0.97),
        high = crest(u),
        from = between(0.35, 0.95),
        to = from - between(0.25, 0.5),
        out = u + (u - 0.5) * between(0.08, 0.2);
      if (high < hill.high * 0.08) continue;
      lay([place(u, high * from, 14), place((u + out) / 2, high * lerp(from, to, 0.55), 20), place(out,
        Math.max(crest(out) * to, -2), 26)],
        ((hill.wide * hill.far) / columns) * between(0.35, 0.8), tone(u, (from + to) / 2), face(u, 0.55), between(0.9,
          1.12), i % 3 ? 0 : 1, 0.4,
        high * from);
    }
  }
}
