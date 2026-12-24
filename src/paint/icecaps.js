// THE ICE CAP over Iceland (icecap, of its region): it lies white and level over everything, a shield of ice so wide that one
// sees no top to it, and before it stand the dark mountains it has not covered, flat as tables, of lava laid bed on bed.
// Between them the ice comes down in tongues to the plain, grey and torn, with the rubble it carries drawn out in dark lines.
// In another part of the sky stands a table volcano by itself, which broke out under the ice of an ice age and has a cap of its
// own; round the rest lie low hills, black and mossy. Now and then steam stands over hot ground out on the plain. It is the
// opposite of the cones of snowcones.js and of the horns of towers.js: here every line lies level. Nobody comes there, so they
// are strokes alone, from the furthest to the nearest.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, LIGHT, SUNAZ, WIND} from './paint.js';
import {steamFrom} from './snowcones.js';

const SNOW = [0.92, 0.93, 0.98],
  /* the same where it turns from the sun, and the old ice of a tongue, where the snow has gone from it */
  SHADE = [0.56, 0.66, 0.86],
  ICE = [0.5, 0.62, 0.74],
  RUBBLE = [0.13, 0.13, 0.145],
  /* the beds of lava, dark and less dark */
  BEDS = [[0.075, 0.075, 0.09], [0.16, 0.135, 0.125]],
  /* the moss and the grass that climb the slopes under the cliffs, by season */
  SLOPES = {
    summer: [[0.15, 0.27, 0.05], [0.27, 0.36, 0.075]], spring: [[0.22, 0.24, 0.08], [0.3, 0.32, 0.1]],
    autumn: [[0.3, 0.25, 0.08], [0.42, 0.24, 0.07]], winter: [[0.4, 0.43, 0.48], [0.76, 0.79, 0.87]]
  };

export function paintIceCap(strokes, W) {
  const R = mkRng(W.seed * 41 + 13),
    between = (a, b) => a + (b - a) * R(),
    words = W.biomeDef.icecap,
    sky = W.sky || {},
    ground = W.ground,
    haze = LIGHT.haze * (sky.thick || 1) * 0.8,
    white = W.season === 'winter' ? 1 : W.season === 'spring' ? 0.35 : 0,
    slope = SLOPES[W.season] || SLOPES.summer,
    /* the ice lies where the sun does not stand behind it */
    middle = SUNAZ + Math.PI + between(-1.1, 1.1),
    place = (bearing, far, y) => [Math.sin(bearing) * far, SEA + y, -Math.cos(bearing) * far],
    /* the way something looks that faces the eye: turned aside, and up */
    faces = (bearing, turn, up) => norm([-Math.sin(bearing + turn), up, Math.cos(bearing + turn)]),
    airAt = (far, height) =>
      Math.min(0.95, 1 - Math.exp(-haze * far * (0.08 + 0.15 * Math.exp(-height / 90))) + (sky.mist || 0) * 0.6 * Math.exp(-height / 90)),
    lay = (points, width, albedo, normal, gain, shape, dry, far, height, vary = 0.07, opacity = 1) => {
      const colour = lit(albedo, normal, 1, SEA + height, gain);
      more(
        strokes,
        put(
          strokes, ...points[0], ...points[1], ...points[2], width, times(colour, 1 + (R() - 0.5) * vary),
          times(colour, 1 + (R() - 0.5) * vary * 1.5), shape, 1.3 + R() * 2.2, dry, opacity, R()
        ),
        0, 0, airAt(far, height), glowOf(colour, 0)
      );
    };

  /* A SHEET OF ICE: how high its crest is at a bearing u of -1 to 1; a long even swell, that falls off at its two ends */
  const sheet = (bearing, half, far, high) => {
    const noise = R() * 900,
      crest = u => high * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.8)), 0.62) * (0.9 + 0.14 * valueNoise(u * 2.6 + noise, 1.5)),
      columns = Math.max(6, Math.round(half * 34)),
      reach = 1.7 / columns;
    /* row under row, from the crest down, each stroke level along the ice */
    for (const [share, thick, tone] of [[0.52, 0.62, 0.62], [0.3, 0.6, 0.85], [0.68, 0.4, 0.36], [0.86, 0.27, 0.12]])
      for (let i = 0; i < columns; i++) {
        const u = lerp(-0.99, 0.99, (i + between(0.3, 0.7)) / columns),
          y = v => crest(v) * share,
          wide = Math.max(8, crest(u) * thick),
          at = v => place(bearing + v * half, far, y(v));
        lay([at(u - reach), at(u), at(u + reach)], wide, mix3(SNOW, SHADE, tone * between(0.6, 1.1)),
          faces(bearing + u * half, clamp((crest(u - 0.05) - crest(u + 0.05)) / 60, -0.8, 0.8), lerp(0.7, 1.5, share)), 1, 0, 0.16, far, y(u), 0.04);
      }
    /* long folds in it, blue, where the ice goes over what lies under */
    for (let i = 0; i < columns * 1.6; i++) {
      const u = between(-0.85, 0.85),
        share = between(0.35, 0.86),
        long = between(0.03, 0.09),
        drop = between(-0.05, 0.05);
      lay([place(bearing + (u - long) * half, far, crest(u - long) * (share + drop)), place(bearing + u * half, far, crest(u) * share),
        place(bearing + (u + long) * half, far, crest(u + long) * (share - drop))], high * between(0.025, 0.06), mix3(SHADE, SNOW, between(0, 0.45)),
        faces(bearing, between(-0.7, 0.7), 0.6), between(0.9, 1.02), 1, 0.45, far, crest(u) * share);
    }
    return crest;
  };

  /* A TABLE: a mountain with a level top, its sides cliffs in beds, a slope of green under them that climbs up its gullies
     in points. half: how wide, as a bearing; cap: how much ice lies on it */
  const table = (bearing, half, far, high, cap) => {
    const noise = R() * 900,
      long = half * far * 2,
      columns = Math.max(7, Math.round(long / 34)),
      ends = clamp(high * 0.85 / long, 0.08, 0.32),
      dip = between(-0.1, 0.1),
      crest = u => {
        if (u <= 0 || u >= 1) return 0;
        return high * Math.pow(smooth(0, ends, u) * smooth(1, 1 - ends, u), 0.8) * (1 + dip * (u - 0.5)) *
          (0.93 + 0.1 * smooth(0.4, 0.6, valueNoise(u * long / 260 + noise, 2.5)));
      },
      spur = u => valueNoise(u * long / 95 + noise, 3.5) + 0.4 * valueNoise(u * long / 40 + noise, 9.5),
      turnAt = u => clamp((spur(u + 12 / long) - spur(u - 12 / long)) * 3.2, -1.1, 1.1),
      at = (u, y, out = 0) => place(bearing + (u - 0.5) * 2 * half, far - out, y),
      face = (u, up) => faces(bearing + (u - 0.5) * 2 * half, turnAt(u), up),
      step = long / columns;
    /* the mass, so that no sky shows through */
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5) / columns,
        reach = 0.95 / columns,
        wide = crest(u) * 0.9;
      if (wide < 5) continue;
      lay([at(u - reach, crest(u - reach * 0.6) * 0.5), at(u, crest(u) * 0.5), at(u + reach, crest(u + reach * 0.6) * 0.5)], wide,
        mix3(BEDS[0], BEDS[1], 0.4), face(u, 0.35), 0.9, 0, 0.12, far, crest(u) * 0.5);
    }
    /* its buttresses, each lit by the way it looks */
    for (let i = 0; i < columns * 1.5; i++) {
      const u = (i + between(0.2, 0.8)) / (columns * 1.5),
        top = crest(u);
      if (top < 16) continue;
      const foot = top * between(0.42, 0.56);
      lay([at(u, top * 0.95), at(u + between(-3, 3) / long, (top + foot) / 2, 8), at(u, foot, 16)], step * between(0.5, 0.95),
        mix3(BEDS[0], BEDS[1], valueNoise(u * 40 + noise, 5.5)), face(u, 0.3), between(0.94, 1.12), 0, 0.3, far, top * 0.7);
    }
    /* the beds, level from end to end, with snow lying on the ledges when it is cold */
    for (const [share, gain] of [[0.9, 0.62], [0.79, 1.35], [0.68, 0.62], [0.58, 1.25]])
      for (let i = 0; i < columns; i++) {
        const u = (i + between(0, 1)) / columns,
          reach = between(0.7, 1.3) / columns,
          top = crest(u);
        if (top < 26 || R() < 0.22) continue;
        lay([at(u - reach, crest(u - reach) * share, 12), at(u, top * share, 12), at(u + reach, crest(u + reach) * share, 12)], high * between(0.025, 0.05),
          white && gain > 1 ? mix3(BEDS[1], SNOW, 0.75 * white) : BEDS[gain > 1 ? 1 : 0], face(u, gain > 1 ? 0.9 : 0.1), gain, 1, 0.5, far, top * share);
      }
    /* the slopes under them */
    for (let i = 0; i < columns * 3.2; i++) {
      const u = between(0.02, 0.98),
        full = crest(u);
      if (full < 6) continue;
      const gullies = valueNoise(u * long / 55 + noise, 7.5),
        top = full * lerp(0.34, 0.74, gullies) * between(0.9, 1.05),
        aside = between(-14, 14) / long,
        patch = smooth(0.3, 0.7, valueNoise(u * long / 120 + noise, 11.5));
      lay([at(u, top, 14), at(u + aside * 0.4, top * 0.45, 40), at(u + aside, -4, 90)], step * between(0.45, 0.85),
        mix3(mix3(slope[0], slope[1], clamp(patch + between(-0.25, 0.25), 0, 1)), BEDS[1], i % 5 ? 0 : 0.6), face(u, 0.8), between(0.92, 1.08), i % 3 ? 1 : 2,
        0.3, far, top * 0.4);
    }
    for (let i = 0; i < columns; i++) {
      const u = (i + 0.5) / columns,
        reach = 1.1 / columns;
      if (crest(u) < 5) continue;
      lay([at(u - reach, 3, 95), at(u, 6, 95), at(u + reach, 3, 95)], high * 0.12 + 7, mix3(slope[0], slope[1], between(0.1, 0.7)), [0, 1, 0],
        between(0.94, 1.03), 0, 0.3, far, 5);
    }
    /* what lies on the top: ice as thick as cap says, else the last of the winter's snow along the edge */
    const thick = high * (cap || 0.035 + 0.05 * white);
    for (let i = 0; i < columns; i++) {
      const u = (i + between(0.35, 0.65)) / columns,
        reach = (cap ? 1.35 : between(0.5, 1)) / columns,
        top = v => crest(v) + (cap ? thick * 0.5 * Math.sin(Math.PI * clamp((v - ends) / (1 - 2 * ends), 0, 1)) : -thick * 0.35);
      if (crest(u) < high * 0.72 || (!cap && !white && R() < 0.5)) continue;
      lay([at(u - reach, top(u - reach), 10), at(u, top(u), 10), at(u + reach, top(u + reach), 10)], thick * between(0.85, 1.2), SNOW, faces(bearing, 0, 1.4),
        1, cap ? 0 : 1, 0.2, far, high, 0.04);
      /* and runs down the first of the gullies */
      if (R() < 0.55 + white) {
        const down = crest(u) * lerp(0.86, 0.62, R() * (cap ? 1 : 0.5 + 0.5 * white));
        lay([at(u, crest(u), 14), at(u, (crest(u) + down) / 2, 14), at(u + between(-6, 6) / long, down, 14)], step * between(0.12, 0.3), SNOW, face(u, 0.8), 1, 1,
          0.25, far, high * 0.9, 0.04);
      }
    }
  };

  /* A TONGUE of the glacier: out of the ice above between two tables, spreading as it comes to the plain. Its strokes run
     the way it flows; it is white above and grey below, with a line or two of rubble down its length */
  const tongue = (bearing, half, far, high) => {
    const bow = between(-0.35, 0.35) * half,
      rocks = [between(-0.45, -0.1), between(0.15, 0.5)],
      at = (aside, down) => {
        const wide = half * lerp(0.5, 1, smooth(0.1, 0.95, down));
        return place(bearing + bow * Math.sin(down * Math.PI) + aside * wide, lerp(far, far * 0.8, down), high * Math.pow(1 - down, 1.25) + 3);
      },
      heightOf = down => high * Math.pow(1 - down, 1.25) + 3,
      iceAt = down => (white === 1 ? mix3(SNOW, ICE, 0.25 * down) : mix3(SNOW, ICE, smooth(0.15, 0.75, down)));
    for (const [from, to] of [[0, 0.46], [0.28, 0.76], [0.56, 1]])
      for (let i = 0; i < 9; i++) {
        const aside = lerp(-1, 1, (i + between(0.3, 0.7)) / 9),
          mid = (from + to) / 2,
          turn = aside * 0.7;
        lay([at(aside, from), at(aside, mid), at(aside, to)], (half * far * 2 * lerp(0.55, 1, mid)) / 9 * 1.9, times(iceAt(mid), between(0.92, 1.04)),
          faces(bearing, turn, 1), 1, 0, 0.18, far, heightOf(mid), 0.05);
      }
    /* torn across, in bows that hang down the middle */
    for (let i = 0; i < 34; i++) {
      const down = between(0.12, 0.93),
        aside = between(-0.8, 0.8),
        long = between(0.08, 0.26);
      lay([at(aside - long, down), at(aside, down + 0.035), at(aside + long, down)], high * between(0.012, 0.03), mix3(SHADE, ICE, R()),
        faces(bearing, between(-0.5, 0.5), 0.3), between(0.66, 0.9), 1, 0.35, far, heightOf(down));
    }
    if (white < 1)
      for (const aside of rocks)
        for (const [from, to] of [[0.3, 0.7], [0.62, 1]])
          lay([at(aside * 0.9, from), at(aside, (from + to) / 2), at(aside * 1.05, to)], half * far * 0.055, RUBBLE, faces(bearing, 0, 1), 1, 1, 0.4, far,
            heightOf(to));
    /* the bank of rubble it has pushed up before it */
    for (let i = 0; i < 7; i++) {
      const aside = lerp(-1.1, 1.1, (i + between(0.2, 0.8)) / 7),
        end = at(aside, 1),
        to = at(aside + 0.24, 1),
        from = at(aside - 0.24, 1);
      lay([[from[0], SEA + 1, from[2]], [end[0], SEA + between(6, 11), end[2]], [to[0], SEA + 1, to[2]]], between(13, 20),
        mix3(RUBBLE, white === 1 ? SNOW : slope[0], white === 1 ? 0.6 : between(0.05, 0.4)), [0, 1, 0], 1, 2, 0.3, far * 0.8, 8);
    }
  };

  /* round the sky, behind all else, the low hills: long, black below the moss */
  const hills = [];
  for (let i = 0; i < 11; i++) {
    const bearing = (i / 11) * TAU + between(-0.2, 0.2);
    hills.push({bearing, far: between(2000, 2700), high: between(34, 92), half: between(0.16, 0.34), tone: R()});
  }
  hills.sort((a, b) => b.far - a.far);
  const half = between(...words.wide) / 2,
    high = between(...words.high),
    far = 3300;
  sheet(middle, half, far, high);

  /* the table volcano by itself, in another part of the sky; and one that is only a shoulder, further round */
  const lone = middle + (R() < 0.5 ? -1 : 1) * (half + between(0.75, 1.3));
  table(lone, between(0.13, 0.17), 2900, between(250, 330), 0.17);
  if (R() < 0.6) table(middle + Math.PI + between(-0.7, 0.7), between(0.12, 0.24), 3000, between(130, 190), 0);
  for (const hill of hills) {
    if (Math.abs(((hill.bearing - middle + Math.PI * 3) % TAU) - Math.PI) < half * 0.95) continue;
    for (let i = 0; i < 8; i++) {
      const share = i / 8,
        reach = hill.half * lerp(1, 0.3, share) * between(0.8, 1),
        aside = (hill.half - reach) * between(-0.7, 0.7),
        y = hill.high * lerp(0.1, 0.68, share),
        albedo = mix3(mix3(slope[0], slope[1], R()), BEDS[1], 0.75 * smooth(0.45, 0.8, hill.tone + between(-0.3, 0.3)));
      lay([place(hill.bearing + aside - reach, hill.far, y * 0.6), place(hill.bearing + aside, hill.far, y), place(hill.bearing + aside + reach, hill.far, y * 0.6)],
        hill.high * between(0.4, 0.62), white === 1 ? mix3(albedo, SNOW, 0.4) : albedo, faces(hill.bearing, between(-0.6, 0.6), 1), between(0.92, 1.06), 2, 0.25,
        hill.far, y);
    }
  }

  /* before the ice: tables and tongues by turns */
  const many = 4 + Math.floor(R() * 2),
    room = (half * 2) / many,
    fronts = [];
  for (let i = 0; i <= many; i++) {
    const bearing = middle - half + room * (i + between(-0.12, 0.12));
    fronts.push([bearing, room * between(0.3, 0.42), between(2550, 2850), high * between(0.42, 0.74) * (i === 0 || i === many ? 0.8 : 1)]);
    if (i < many) tongue(bearing + room * 0.5, room * between(0.17, 0.27), 3050, high * between(0.6, 0.72));
  }
  fronts.sort((a, b) => b[2] - a[2]);
  for (const front of fronts) table(...front, 0);

  /* the ground before their feet, level and dark: outwash of the rivers */
  for (let i = 0; i < 60; i++) {
    const bearing = (i / 60) * TAU + between(-0.04, 0.04),
      reach = between(0.06, 0.1);
    lay([place(bearing - reach, 1900, 2), place(bearing, 1900, between(4, 9)), place(bearing + reach, 1900, 2)], between(12, 20),
      mix3(mix3(ground.sand, BEDS[0], 0.3), slope[Math.floor(R() * 2)], R() < 0.6 ? 0.85 : 0.2), [0, 1, 0], between(0.92, 1.05), 2, 0.3, 1900, 4);
  }

  /* hot ground: steam that stands over the plain, and goes with the wind */
  if (R() < (words.steam || 0)) {
    const bearing = lone + (lone > middle ? 1 : -1) * between(0.35, 0.8),
      off = between(900, 1300),
      across = WIND.x * Math.cos(bearing) + WIND.z * Math.sin(bearing),
      way = Math.abs(across) < 0.3 ? 0.3 * (Math.sign(across) || 1) : across,
      colour = gain => lit([0.86, 0.87, 0.9], faces(bearing, 0, gain), 1, SEA + 40, 1);
    steamFrom({
      at: place(bearing, off, 2), size: between(17, 27), back: colour(1.4), belly: times(colour(-0.5), 0.94),
      wayX: Math.cos(bearing) * way * 0.45, wayZ: Math.sin(bearing) * way * 0.45, air: airAt(off, 50), glow: glowOf(colour(1.4), 0)
    });
  }
}
