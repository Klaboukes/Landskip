// The towers of southern Patagonia (towers, of its region): granite that came up as a plug into dark slate and was left
// standing when the ice took the slate away. Two groups of them stand on the horizon, never in the eye's way: monoliths
// with blunt tops and horns with a cap of slate still on them (as Paine), and one great shield among needles (as Fitz
// Roy). They are no cones and no pyramids: walls that go straight up, a lit side and a shaded side with a sharp edge
// between them, ice in every cleft. Each group stands on a mountain of its own, with a white field under the walls,
// spurs
// of black slate between tongues of ice, and woods at its foot; and beside it a glacier comes down to the lake and ends
// there in a blue wall. Round that side of the sky lie the snows of the ice field, on the other the low tablelands of
// the
// steppe. Long clouds in the form of a lens stand over the peaks: they hang where they are, however hard it blows.
// All of it is strokes, from the furthest to the nearest.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, eyeAt, SEA, TAU} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, LIGHT, SUNAZ, CANOPY} from './paint.js';

const SNOW = [0.92, 0.93, 0.97],
  ICE = [0.6, 0.77, 0.92],
  BLUE = [0.16, 0.43, 0.7], /* ice pressed until there is no air in it: the front of a glacier, a crevasse */
  GRANITE = [[0.66, 0.54, 0.44], [0.58, 0.46, 0.38], [0.5, 0.42, 0.37]],
  STAIN = [0.27, 0.22, 0.2], /* where water runs down the wall */
  SLATE = [[0.105, 0.098, 0.11], [0.155, 0.135, 0.135], [0.21, 0.175, 0.155]];

/* THE TWO GROUPS. towers, each: s: how far aside of the middle, h: how high, both in shares of the height of the
   group; w: half as wide at its foot; top: how much of that is left at its top; bend: how its sides run up to it (1
   straight, under 1 a wall that turns in late); edge: where the edge between its two sides lies, -1 to 1; cap: from how high it
   is slate; step: where a shoulder juts out on one of its sides (over 0 the right one), and how high it goes; rime: a
   mushroom of ice on its top. mounts: the mountains of ice beside them: where, how high, half how wide */
const GROUPS = {
  paine: {
    towers: [
      {s: -0.33, h: 0.88, w: 0.16, top: 0.3, bend: 0.8, edge: -0.2, step: [-1, 0.52]},
      {s: -0.05, h: 1, w: 0.19, top: 0.24, bend: 0.72, edge: 0.25, step: [1, 0.66]},
      {s: 0.22, h: 0.75, w: 0.18, top: 0.3, bend: 0.9, edge: 0.05, step: [1, 0.4]},
      {s: 0.47, h: 0.62, w: 0.15, top: 0.12, bend: 0.9, edge: 0.3},
      {s: 0.84, h: 0.76, w: 0.25, top: 0.05, bend: 1.05, edge: -0.25, cap: 0.62},
      {s: 1.17, h: 0.67, w: 0.2, top: 0.06, bend: 1.1, edge: 0.2, cap: 0.6}
    ],
    mounts: [[-1.12, 0.66, 0.62], [-0.72, 0.58, 0.4], [1.6, 0.44, 0.5], [0.3, 0.5, 0.9]]
  },
  fitzroy: {
    towers: [
      {s: -1.22, h: 0.62, w: 0.075, top: 0.3, bend: 0.8, edge: 0.2, rime: 1},
      {s: -1.05, h: 0.74, w: 0.09, top: 0.3, bend: 0.75, edge: -0.1, rime: 1},
      {s: -0.88, h: 0.57, w: 0.08, top: 0.2, bend: 0.85, edge: 0.1, rime: 1},
      {s: -0.6, h: 0.46, w: 0.15, top: 0.1, bend: 1.1, edge: 0},
      {s: -0.33, h: 0.8, w: 0.2, top: 0.06, bend: 0.95, edge: 0.3},
      {s: -0.17, h: 0.62, w: 0.16, top: 0.1, bend: 1, edge: 0.1},
      {s: 0.06, h: 1, w: 0.37, top: 0.17, bend: 0.62, edge: 0.18},
      {s: 0.44, h: 0.66, w: 0.2, top: 0.08, bend: 1, edge: -0.2},
      {s: 0.62, h: 0.71, w: 0.13, top: 0.07, bend: 0.85, edge: 0.2},
      {s: 0.82, h: 0.47, w: 0.2, top: 0.08, bend: 1.1, edge: 0}
    ],
    mounts: [[-1.75, 0.5, 0.5], [1.2, 0.56, 0.5], [0, 0.46, 1], [-1.05, 0.42, 0.5]]
  }
};

/* where the two groups stand: the great one where the eye looks longest on its way round, and most of all as the world
   opens; aside of the sun, so that its walls have a lit and a shaded side. The other to that side of it where the eye
   looks more. Gives the bearing of the first and the side of the second (-1 or 1) */
function placeOf(W) {
  if (!W.eye) return [SUNAZ + 1.3, 1];
  const {start, dir, first} = W.eye,
    turn = angle => angle - Math.round(angle / TAU) * TAU,
    LOOKS = 96,
    looks = Array.from({length: LOOKS}, (_, i) => {
      const [x, , z, lookX, lookZ] = [...eyeAt(W, (start + i / LOOKS) * dir * TAU)];
      return [Math.atan2(lookX - x, -(lookZ - z)), 0.35 + 1.6 * Math.exp(-i / 9)];
    }),
    seen = bearing => looks.reduce((sum, [at, worth]) => sum + worth * smooth(0.62, 0.2, Math.abs(turn(at - bearing))),
      0);
  if (first) looks.push([Math.atan2(first.lx - first.x, -(first.lz - first.z)), 4]);
  let best = null;
  for (let i = 0; i < 48; i++) {
    const at = (i / 48) * TAU,
      worth = seen(at) * smooth(0.45, 0.75, Math.abs(turn(at - SUNAZ)));
    if (!best || worth > best[1]) best = [at, worth];
  }
  return [best[0], seen(best[0] + 1.4) > seen(best[0] - 1.4) ? 1 : -1];
}

export function paintTowers(strokes, W) {
  const R = mkRng(W.seed * 41 + 13),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    ground = W.ground,
    haze = LIGHT.haze * (sky.thick || 1),
    whiter = W.snow ? 1 : W.season === 'spring' ? 0.45 : W.season === 'autumn' ? 0.25 : 0,
    steppe = mix3(ground.grassA, ground.grassB, 0.5),
    [middle, away] = placeOf(W);

  /* a scene that stands far off: s metres aside of its bearing, y over the water, near metres before it */
  const scene = (bearing, far) => {
    const place = (s, y, near = 0) => {
        const at = bearing + s / far;
        return [Math.sin(at) * (far - near), SEA + y, -Math.cos(at) * (far - near)];
      },
      out = [Math.sin(bearing), -Math.cos(bearing)],
      side = [Math.cos(bearing), Math.sin(bearing)],
      /* which way a wall looks: across, up, and toward the eye */
      looks = (across, up, toward) =>
        norm([side[0] * across - out[0] * toward, up, side[1] * across - out[1] * toward]),
      faces = (turn, up) => looks(Math.sin(turn), up, Math.cos(turn)),
      lay = (from, mid, to, width, albedo, normal, {gain = 1, shape = 0, dry = 0.2, vary = 0.08, clear = 1} = {}) => {
        const height = Math.max(0, mid[1]),
          colour = lit(albedo, normal, 1, SEA + height + 1, gain),
          air = Math.min(
            0.95,
            1 - Math.exp(-haze * far * clear * (0.1 + 0.16 * Math.exp(-height / 80))) +
              (sky.mist || 0) * 0.6 * Math.exp(-height / 90)
          );
        more(
          strokes,
          put(
            strokes, ...place(...from), ...place(...mid), ...place(...to), width, times(colour, 1 + (R() - 0.5) * vary),
            times(colour, 1 + (R() - 0.5) * vary * 1.6), shape, 1.3 + R() * 2.2, dry, 1, R()
          ),
          0, 0, air, glowOf(colour, 0)
        );
      };
    return {looks, faces, lay};
  };
  /* a ridge is where the noise turns */
  const ridge = (x, y) => {
    const n = 1 - Math.abs(2 * valueNoise(x, y) - 1);
    return n * n;
  };
  /* A MOUNTAIN SIDE that falls off toward the eye, from its crest (a height for each place s along it) to the plain, in
     spurs and gullies: laid row by row from behind, along the slope and down it, each stroke in the light its place
     has.
     half: how far it reaches to both sides, deep: how far it comes toward the eye; colour: what lies at a place (s, how
     high, how steep, how far down), or null for its own white and slate */
  function slopes({faces, lay, looks}, {crest, half, deep, wave, noise, columns, rows, level, woods, channel}) {
    const heightAt = (s, d) => {
        const down = d / deep,
          top = crest(s);
        if (top <= 0) return 0;
        const spur = ridge(s / wave + noise + 0.35 * down, down * 1.3 + noise),
          fine = ridge((s / wave) * 2.7 + noise, down * 3 + noise + 7),
          fall = Math.pow(Math.max(0, 1 - down), 1.7);
        let height = top * fall * lerp(1, 0.34 + 1.05 * spur + 0.3 * fine, smooth(0, 0.22, down));
        if (channel) {
          const [middleAt, wide, high, foot] = channel,
            inside = smooth(1.25, 0.8, Math.abs(s - middleAt - wide * 0.7 * Math.sin(down * 3)) / (wide * (0.75 +
              0.5 * down)));
          if (inside > 0) height = lerp(height, foot + (high - foot) * Math.pow(Math.max(0, 1 - down), 1.15), inside);
        }
        return height;
      },
      iceAt = (s, d) => {
        if (!channel) return 0;
        const down = d / deep,
          [middleAt, wide] = channel;
        return smooth(1.05, 0.85, Math.abs(s - middleAt - wide * 0.7 * Math.sin(down * 3)) / (wide * (0.75 +
          0.5 * down)));
      };
    const step = (2 * half) / columns,
      long = deep / rows;
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const s = -half + (column + R()) * step,
          d = (row + R() * 0.8) * long,
          height = heightAt(s, d);
        if (height < 5) continue;
        const eps = step * 0.35,
          across = (heightAt(s + eps, d) - heightAt(s - eps, d)) / (2 * eps),
          along = (heightAt(s, d + eps) - heightAt(s, Math.max(0, d - eps))) / (d < eps ? eps + d : 2 * eps),
          normal = looks(-across * 2.1, 0.7, -along * 1.3),
          steep = Math.hypot(across, along),
          ice = iceAt(s, d),
          high = height / level + 0.16 * (valueNoise(s / wave * 2.2 + noise, d * 0.01) - 0.5),
          roll = R();
        /* snow above, but where it is too steep to lie; bare slate, scree lower down; woods and grass at the foot */
        const snow = smooth(0.5, 0.66, high + 0.26 * whiter - 0.55 * smooth(0.5, 1.15, steep + (roll - 0.5) * 0.5) +
          0.12),
          scree = smooth(0.42, 0.2, high);
        let colour = mix3(SLATE[Math.floor(roll * 2.99)], mix3(ground.rock2, SLATE[2], 0.4), scree * 0.8);
        if (woods) {
          const line = smooth(0.2, 0.13, high),
            wood = valueNoise(s / wave * 1.6 + noise, d * 0.004 + 3) > 0.4;
          colour = mix3(colour, wood ? times(CANOPY, 0.75 + 0.6 * roll) : mix3(steppe, ground.rock2, 0.3), line);
        }
        colour = mix3(colour, W.snow ? mix3(SNOW, colour, 0.25) : SNOW,
          Math.max(snow, W.snow ? 0.62 * (1 - 0.5 * smooth(0.5, 1.4, steep)) : 0));
        if (ice > 0.5) colour = mix3(mix3(SNOW, ICE, 0.35 + 0.6 * roll), BLUE,
          0.35 * smooth(0.35, 0.95, d / deep) * roll);
        const slack = 0.5 * step;
        /* along the slope, so that nothing shows through; then one down it */
        const reach = step * 1.15;
        lay([s - reach, heightAt(s - reach, d) - slack * 0.5, d], [s, height - slack * 0.5, d],
          [s + reach, heightAt(s + reach, d) - slack * 0.5, d],
          Math.max(step * 0.8, (heightAt(s, Math.max(0, d - long)) - height) * 1.25), colour, normal,
            {dry: 0.18, vary: 0.1});
        if (roll < 0.8) {
          const reachDown = long * between(0.7, 1.3),
            aside = clamp(-across, -1, 1) * reachDown * 0.7,
            mark = ice > 0.5 ? mix3(ICE, SNOW, R()) : colour;
          lay([s, height, d], [s + aside * 0.5, heightAt(s + aside * 0.5, d + reachDown * 0.5), d + reachDown * 0.5],
            [s + aside, heightAt(s + aside, d + reachDown), d + reachDown], step * between(0.3, 0.6), mark, normal,
            {shape: roll < 0.4 ? 1 : 0, dry: 0.35, gain: between(0.94, 1.1)});
        }
      }
    if (channel) front({faces, lay}, channel, deep, heightAt);
  }

  /* where a glacier ends: a wall of ice over the lake, blocks and towers side by side, blue in the cracks; and the
     crevasses that run across it above */
  function front({faces, lay}, [middleAt, wide, high, foot], deep, heightAt) {
    const centre = down => middleAt + wide * 0.7 * Math.sin(down * 3),
      half = down => wide * (0.75 + 0.5 * down) * 0.95;
    for (let i = 0; i < 90; i++) {
      const down = lerp(0.12, 0.96, Math.sqrt(R())),
        u = between(-0.85, 0.85),
        s = centre(down) + u * half(down),
        reach = half(down) * between(0.07, 0.2),
        y = heightAt(s, down * deep) + 1.5,
        bow = high * 0.012 * (1 + down);
      lay([s - reach, y - bow * (1 + u), down * deep], [s, y + bow * 0.4, down * deep],
        [s + reach, y - bow * (1 - u), down * deep], high * between(0.008, 0.022) * (0.6 + down),
        mix3(ICE, BLUE, R()), faces(u * 0.5, 0.35), {shape: 2, dry: 0.4, vary: 0.06});
    }
    const COUNT = 52;
    for (let i = 0; i < COUNT; i++) {
      const u = lerp(-1.02, 1.02, (i + between(0.2, 0.8)) / COUNT),
        s = centre(1) + u * half(1),
        top = foot * between(0.88, 1.16) * (1 - 0.4 * u * u);
      lay([s, top, deep], [s + between(-2, 2), top * 0.45, deep], [s, -9, deep], (half(1) / COUNT) * between(2.6, 4.4),
        mix3(ICE, BLUE, 0.1 + 0.6 * R()),
        faces(between(-0.8, 0.8), 0.08), {dry: 0.25, vary: 0.08});
      if (i % 2) lay([s, top * 0.95, deep], [s, top * 0.5, deep], [s + 1, -6, deep], (half(1) / COUNT) * 0.9, BLUE,
        faces(0, 0.1), {shape: 1, dry: 0.3, gain: 0.75});
    }
  }

  lenses(strokes, W, R, middle);

  /* THE ICE FIELD behind: one long broken crest of white, that falls off to both ends */
  {
    const far = 3500,
      own = scene(middle + away * 0.35, far),
      half = far * 1.55,
      noise = R() * 900,
      tall = far * between(0.06, 0.08) * (0.8 + 0.2 * W.farH);
    slopes(own, {
      half, deep: 620, wave: 330, noise, columns: 150, rows: 5, level: tall * 0.62,
      crest: s =>
        tall * smooth(1, 0.55, Math.abs(s) / half) *
        (0.32 + 0.5 * ridge(s / 520 + noise, 1.5) + 0.28 * ridge(s / 210 + noise, 4.5) + 0.1 * ridge(s / 85 + noise,
          8.5))
    });
  }
  /* THE TABLELANDS on the side of the steppe: long, level and low, one step behind another, blue with distance */
  for (let i = 0; i < 10; i++) {
    const far = lerp(3300, 2100, i / 9),
      {faces, lay} = scene(middle + Math.PI + between(-1.5, 1.5), far),
      high = far * between(0.008, 0.02),
      half = between(380, 900);
    for (let k = 0; k < 10; k++) {
      const s = lerp(-0.85, 0.85, (k + 0.5) / 10) * half,
        end = 1 - Math.pow(Math.abs(s) / half, 4),
        reach = half * 0.2;
      lay([s - reach, high * end * 0.4], [s, high * end * 0.56], [s + reach, high * end * 0.42], high * end * 0.9,
        mix3(steppe, ground.rock2, 0.2 + 0.4 * R()),
        faces((s / half) * 0.9, 0.5), {shape: 2, dry: 0.25, clear: 1.5});
    }
  }

  const great = R() < 0.55 ? 'paine' : 'fitzroy';
  massif(middle + away * between(1.2, 1.55), between(3000, 3200), between(0.095, 0.125),
    great === 'paine' ? 'fitzroy' : 'paine', false);
  massif(middle, between(2600, 2750), between(0.185, 0.215), great, true);

  /* ONE GROUP: tall: how high, in shares of how far off it is; leads: the one that has the glacier */
  function massif(bearing, far, tall, kind, leads) {
    const own = scene(bearing, far),
      high = far * tall,
      mirrored = R() < 0.5 ? -1 : 1,
      noise = R() * 900,
      towers = GROUPS[kind].towers.map(peak => ({
        ...peak, s: peak.s * mirrored * high * between(0.96, 1.04), h: peak.h * high * between(0.95, 1.04),
          w: peak.w * high * between(0.95, 1.1),
        edge: peak.edge * mirrored, flip: mirrored, lean: between(-0.06, 0.06) * high
      })),
      mounts = GROUPS[kind].mounts.map(([s, h, w]) => [s * mirrored * high, h * high * between(0.93, 1.05), w * high]),
      half = high * 2.7,
      crest = s => {
        let top = high * 0.24 * smooth(1, 0.5, Math.abs(s) / half);
        for (const [at, tops, wide] of mounts) {
          const off = Math.hypot((s - at) / wide, 0.11) - 0.11; /* no needle at its top */
          if (off < 1.3) top = Math.max(top, tops * Math.pow(Math.max(0, 1 - off / 1.3), 1.1) + top * 0.3);
        }
        /* under a tower the ground goes up to its foot */
        for (const peak of towers) top = Math.max(top, peak.h * 0.52 * smooth(high * 0.42, high * 0.08,
          Math.abs(s - peak.s)));
        return top * (0.86 + 0.22 * ridge((s / high) * 2.6 + noise, 2.5) + 0.04 * ridge((s / high) * 7 + noise,
          6.5)) * smooth(1, 0.85, Math.abs(s) / half);
      };
    for (const peak of [...towers].sort((a, b) => b.h - a.h)) tower(own, peak, crest(peak.s) * 0.8, high);
    slopes(own, {
      crest: s => crest(s) * 0.93, half, deep: 1000, wave: high * 0.42, noise, columns: leads ? 84 : 56,
        rows: leads ? 13 : 9, level: high * 0.52, woods: true,
      channel: leads ? [-mirrored * high * 1.95 * (kind === 'paine' ? 1 : -1), high * 0.24, high * 0.27, 25] : null
    });
  }

  /* A TOWER: its two sides in strokes that run up it, those on the outline along it, then what lies on them */
  function tower({faces, lay}, peak, foot, high) {
    const tall = peak.h - foot,
      wave = R() * 90,
      widthAt = t => peak.w * lerp(peak.top, 1, Math.pow(1 - clamp(t, 0, 1), peak.bend)) * (1 +
        0.3 * (valueNoise(t * 5 + wave, 4.5) - 0.5)),
      [juts, jutsTo] = peak.step ? [peak.step[0] * (peak.flip || 1), peak.step[1]] : [0, 0],
      at = (u, t) => {
        const out = u * juts > 0 ? 1 + 0.55 * smooth(jutsTo + 0.05, jutsTo - 0.07, t) : 1;
        return [peak.s + peak.lean * t + u * out * widthAt(t), foot + tall * t];
      },
      slant = u => 1 - (peak.top > 0.2 ? 0.16 : 0.02) * (1 + u * Math.sign(peak.edge || 1)) * 0.5,
        /* its top is aslant */
      own = GRANITE[Math.floor(R() * 3)],
      stoneAt = t =>
        peak.cap && t > peak.cap + 0.05 * (R() - 0.5) ? SLATE[R() < 0.7 ? 0 : 1] : mix3(own,
          GRANITE[Math.floor(R() * 3)], 0.5 * R()),
      rows = 4,
      lanes = peak.w > high * 0.2 ? 5 : 3;
    for (const side of [-1, 1]) {
      const from = peak.edge;
      for (let row = 0; row < rows; row++)
        for (let lane = 0; lane < lanes; lane++) {
          const t0 = row / rows - 0.05,
            last = row === rows - 1,
            pointed = last && peak.top < 0.2,
            u = lerp(from, side, (lane + 0.5) / lanes),
            t1 = last ? slant(u) * (pointed ? 1 - 0.3 * Math.abs(u - peak.edge) : 1) : (row + 1.12) / rows,
            tm = (t0 + t1) / 2,
            width = ((Math.abs(side - from) * widthAt(tm)) / lanes) * (pointed ? 1.9 : 1.3),
            inset = lane === lanes - 1 ? 1 - Math.min(0.4, (width * 0.36) / Math.max(1, widthAt(tm))) : 1;
          lay(at(u * inset, t0), at(u * inset, tm), at(u * (pointed ? 0.3 : inset), t1), width, stoneAt(tm),
            faces(side * lerp(0.75, 1.15, (lane + 0.5) / lanes), 0.1),
              {shape: pointed ? 1 : 0, dry: 0.14, vary: 0.07, clear: 0.8});
        }
      /* the wall is not even: buttresses that catch the light, and long stains and cracks that run straight down it */
      for (let k = 0; k < 8; k++) {
        const u = lerp(from, side, between(0.12, 0.88)),
          t1 = between(0.45, 0.94) * slant(u),
          t0 = t1 - between(0.2, 0.45),
          dark = k % 2;
        lay(at(u, t1), at(u * 1.01, (t0 + t1) / 2), at(u * 1.02, Math.max(-0.05, t0)),
          peak.w * (dark ? between(0.05, 0.1) : between(0.12, 0.2)),
          dark ? mix3(STAIN, own, 0.25) : stoneAt((t0 + t1) / 2), faces(side * (dark ? 1.05 : between(0.45, 0.85)),
            0.12), {shape: 1, dry: 0.4, clear: 0.8});
      }
    }
    /* snow on its ledges, aslant as they run, and a cap of rime on those that catch the storms */
    for (let k = 0; k < 4 + 5 * whiter; k++) {
      const u = between(-0.6, 0.6),
        t = between(0.1, 0.75),
        reach = between(0.12, 0.3),
        drop = between(-0.035, 0.035);
      lay(at(u - reach, t - drop), at(u, t), at(u + reach, t + drop), tall * between(0.012, 0.024), SNOW,
        faces(0, 0.75), {shape: 2, dry: 0.45, clear: 0.8});
    }
    if (peak.rime) {
      const wide = widthAt(1) * 1.5;
      lay([peak.s + peak.lean - wide, peak.h * 0.985], [peak.s + peak.lean, peak.h * 1.02],
        [peak.s + peak.lean + wide, peak.h * 0.98], tall * 0.1, SNOW,
        faces(0.2, 0.6), {shape: 2, dry: 0.15});
    }
    /* ice in the cleft at each side of its foot, that hangs down out of the notch */
    for (const side of [-1, 1]) {
      const [s, y] = at(side * 0.92, between(0.12, 0.3));
      lay([s, y], [s + side * peak.w * 0.1, y - tall * 0.16], [s + side * peak.w * 0.26, y - tall * 0.42],
        peak.w * between(0.2, 0.34), R() < 0.65 ? SNOW : ICE,
        faces(side * 0.3, 0.6), {shape: 1, dry: 0.25, vary: 0.05});
    }
  }
}

/* CLOUDS LIKE A LENS (lenses, of its region: how many piles of them): plates laid one on another, long and smooth,
   sharp at
   both ends, pale on top and grey-blue below. They stand over the lee of the peaks. Not under a sky that is closed */
function lenses(strokes, W, R, middle) {
  const between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    count = Math.round(between(...(W.biomeDef.lenses || [0, 0])));
  if (['grey', 'mist', 'rain', 'storm', 'snow'].includes(sky.kind)) return;
  const FAR = 3900,
    piles = [],
    side = R() < 0.5 ? -1 : 1;
  for (let i = 0; i < count; i++)
    piles.push({
      bearing: middle + (i ? between(-1.9, 1.9) : side * between(0.22, 0.5)),
        up: i ? between(0.12, 0.28) : between(0.19, 0.24),
      half: between(0.15, 0.26) * (i ? 0.85 : 1.15), plates: 2 + Math.floor(R() * 2), tilt: between(-0.03, 0.03)
    });
  piles.sort((a, b) => b.up - a.up);
  for (const {bearing, up, half, plates, tilt} of piles) {
    /* none before the sun: there it is a dark thing in the brightest place */
    if (Math.cos(bearing - SUNAZ) > 0.86) continue;
    for (let plate = 0; plate < plates; plate++) {
      const wide = half * lerp(1, 0.55, plate / Math.max(1, plates - 1)) * between(0.9, 1.1),
        thick = wide * between(0.13, 0.17),
        y0 = up + plate * thick * 0.95,
        aside = between(-0.05, 0.05),
        at = (s, y) => {
          const way = bearing + aside + s;
          return [Math.sin(way) * FAR, SEA + (y + tilt * s * 3) * FAR, -Math.cos(way) * FAR];
        },
        lay = (s0, s1, y, bow, width, albedo, lift, opacity) => {
          const way = bearing + aside + (s0 + s1) / 2,
            normal = norm([-Math.sin(way) * 0.5, lift, Math.cos(way) * 0.5]),
            colour = lit(albedo, normal, 1, SEA + y * FAR, sky.kind === 'night' ? 0.45 : 1);
          more(
            strokes,
            put(
              strokes, ...at(s0, y), ...at((s0 + s1) / 2, y + bow), ...at(s1, y), width * FAR, colour,
                times(colour, between(0.96, 1.04)), 2,
              1.2 + R() * 2, 0.12, opacity, R()
            ),
            0, 0, 0.3, glowOf(colour, 0)
          );
        };
      /* its shaded belly, its body, and the light along its back */
      lay(-wide * 0.9, wide * 0.9, y0 - thick * 0.1, -thick * 0.08, thick * 0.95, [0.72, 0.75, 0.84], -0.2, 0.9);
      lay(-wide * 0.6, wide * 0.6, y0 - thick * 0.05, 0, thick * 1.1, [0.78, 0.8, 0.88], 0, 0.9);
      lay(-wide, wide, y0 + thick * 0.12, thick * 0.3, thick * 0.95, [0.78, 0.8, 0.86], 0.2, 0.92);
      lay(-wide * 0.82, wide * 0.86, y0 + thick * 0.34, thick * 0.34, thick * 0.42, [0.95, 0.95, 0.97], 0.9, 0.9);
      for (let k = 0; k < 3; k++) {
        const s = between(-0.6, 0.4) * wide,
          long = between(0.25, 0.5) * wide;
        lay(s, s + long, y0 + thick * between(-0.1, 0.3), thick * 0.08, thick * between(0.08, 0.16),
          k % 2 ? [0.74, 0.77, 0.86] : [0.94, 0.94, 0.97],
          k % 2 ? 0 : 0.8, 0.6);
      }
    }
  }
}
