// The volcanoes that stand over Kamchatka (snowcones, of its region): steep blue-black cones, ribbed from the lip of the
// crater down with gullies the rain has cut, the barrancos, and in every gully snow, so that a cone is striped like a
// tent. Each stands by itself, the greatest of them high over the land; dark slag under the snow, and round the foot
// green skirts of alder that climb up between the ribs. One of them, now and then, has a plume of steam that goes with
// the wind. The cones of volcanoes.js are the opposite: wide, dry and rust, with a cap. Nobody comes there, so they are
// strokes alone, from the furthest to the nearest: the shape in the air, the ribs and the snow between them, the skirts,
// and before them all the low hills they stand behind.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, LIGHT, SUNAZ, WIND} from './paint.js';

const SNOW = [0.92, 0.93, 0.98],
  /* the same in a gully's own shade: blue, for it sees nothing but the sky */
  SHADE = [0.5, 0.6, 0.82],
  /* the rock of a cone, and the same where it is worn to ash */
  ROCKS = [
    [[0.05, 0.062, 0.1], [0.115, 0.11, 0.135]], [[0.062, 0.056, 0.085], [0.14, 0.1, 0.105]], [[0.045, 0.066, 0.095], [0.095, 0.11, 0.125]]
  ],
  /* the alder and the dwarf pine on the skirts, by season */
  SKIRTS = {
    summer: [[0.085, 0.185, 0.07], [0.13, 0.25, 0.085]], autumn: [[0.2, 0.19, 0.07], [0.42, 0.17, 0.075]],
    winter: [[0.36, 0.4, 0.5], [0.74, 0.77, 0.86]]
  };

/* THE PLUME of the one that smokes: puffs that leave the crater one after the other, are carried off by the wind as fast
   as it blows up there, rise, spread, and are gone; each is two strokes, its lit back and its shaded belly. They take
   the light the world was painted in, as the cone does. vent: where it is, or null */
const PUFFS = 26,
  LASTS = 150,
  UPWIND = 5.5;
let vent = null;
export const smoking = () => !!vent;
/* a land without such cones: nothing smokes */
export const douse = () => {
  vent = null;
};
/* and steam that stands somewhere else (icecaps.js) */
export const steamFrom = where => {
  vent = where;
};
export function smoke(strokes, time) {
  strokes.n = 0;
  if (!vent) return;
  const {at, size, back, belly, wayX, wayZ, glow} = vent,
    every = LASTS / PUFFS,
    newest = Math.floor(time / every);
  /* the oldest first: it is gone when the next takes its place, so none changes its order in sight */
  for (let k = PUFFS - 1; k >= 0; k--) {
    const puff = newest - k,
      age = (time - puff * every) / LASTS,
      own = n => {
        const value = Math.sin(puff * 91.7 + n * 12.9898) * 43758.5453;
        return value - Math.floor(value);
      },
      gone = age * LASTS * UPWIND * lerp(0.92, 1.08, own(1)),
      rise = size * (0.5 * smooth(0, 0.12, age) + 1.5 * Math.pow(age, 0.6)) + size * 0.5 * (own(2) - 0.5) * Math.sqrt(age),
      wide = size * lerp(0.42, 1.9, Math.pow(age, 0.55)) * lerp(0.8, 1.2, own(3)),
      long = wide * lerp(0.75, 1.15, own(4)) + size * 0.25,
      opacity = 0.9 * smooth(0, 0.07, age) * (1 - smooth(0.42, 0.97, age)),
      tilt = lerp(0.1, 0.42, own(5)) * (1 - 0.6 * age),
      place = (along, up) => [at[0] + wayX * (gone + along), at[1] + rise + up, at[2] + wayZ * (gone + along)];
    for (const [colour, drop, share, n] of [[belly, -0.2, 1, 6], [back, 0.17, 0.72, 7]]) {
      const a = place(-long * share, wide * (drop - tilt)),
        b = place(0, wide * (drop + 0.12)),
        c = place(long * share, wide * (drop + tilt * 0.6));
      more(strokes, put(strokes, ...a, ...b, ...c, wide * share, colour, times(colour, 0.95), 2, 0.6, 0.35, opacity, own(n)), 0, 0, vent.air, glow);
    }
  }
}

export function paintSnowCones(strokes, W) {
  const R = mkRng(W.seed * 37 + 11),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    ground = W.ground,
    haze = LIGHT.haze * (sky.thick || 1) * 0.85,
    white = W.snow ? 1 : W.season === 'autumn' ? 0.35 : 0,
    skirt = SKIRTS[W.season] || SKIRTS.summer,
    cones = [];
  vent = null;
  /* the row: one that leads, where the sun does not stand behind it, a second and a third at its sides, smaller for being
     further off, and one alone in another part of the sky; between them, all round, the low green hills */
  const middle = SUNAZ + Math.PI + between(-1.35, 1.35),
    sideways = R() < 0.5 ? -1 : 1,
    cone = (bearing, far, high, broad) =>
      cones.push({
        bearing, far, high, broad, crater: high * between(0.09, 0.16), noise: R() * 900, tilt: between(-0.1, 0.1),
        rock: ROCKS[Math.floor(R() * ROCKS.length)], bend: [between(1.45, 2.05), between(1.45, 2.05)], shoulder: between(-0.11, 0.11), nick: between(-0.8, 0.8), low: false
      });
  const lead = between(2350, 2700);
  cone(middle, lead, lead * between(0.2, 0.27), between(2.1, 2.45));
  cone(middle + sideways * between(0.5, 0.72), between(2900, 3300), between(420, 560), between(2.2, 2.7));
  if (W.far > 3) cone(middle - sideways * between(0.55, 0.95), between(3000, 3500), between(330, 480), between(2.3, 2.9));
  if (W.far > 4) cone(middle + sideways * between(1.15, 1.5), between(3200, 3600), between(300, 420), between(2.4, 3));
  cone(middle + Math.PI + between(-0.9, 0.9), between(2900, 3500), between(300, 470), between(2.3, 2.9));
  const smokes = cones[R() < 0.6 ? 0 : 1];
  for (const own of cones) own.smokes = own === smokes && R() < W.biomeDef.snowcones.plume;
  for (let i = 0; i < 13; i++) {
    const high = between(48, 118);
    cone((i / 13) * TAU + between(-0.22, 0.22), between(1500, 2100), high, between(6, 9));
    cones[cones.length - 1].low = true;
  }
  cones.sort((a, b) => b.far - a.far);

  for (const {bearing, far, high, broad, crater, noise, tilt, rock, bend, shoulder, nick, low, smokes: steams} of cones) {
    const foot = high * broad,
      out = [Math.sin(bearing), -Math.cos(bearing)],
      side = [Math.cos(bearing), Math.sin(bearing)],
      /* its two flanks do not fall alike, and one of them has a shoulder: an older crater, or a flow that stuck */
      heightAt = (r, turn = 0) => {
        if (r < crater) return high;
        const down = clamp((r - crater) / (foot - crater), 0, 1),
          aside = Math.sin(turn);
        if (low) return high * Math.pow(1 - down, 1.1);
        return high * (Math.pow(1 - down, lerp(bend[0], bend[1], 0.5 + 0.5 * aside)) +
          Math.abs(shoulder) * smooth(0.1, 0.9, aside * Math.sign(shoulder)) * smooth(0.12, 0.26, down) * smooth(0.62, 0.3, down));
      },
      slopeAt = (r, turn = 0) => (heightAt(r - 4, turn) - heightAt(r + 4, turn)) / 8,
      /* a place on it: turn 0 is toward the eye, a quarter to each side its edge in the sky */
      place = (turn, r, y = heightAt(r, turn)) => {
        const aside = Math.sin(turn) * r,
          near = Math.cos(turn) * r * 0.5; /* half of how far it comes toward the eye: its foot stays on the horizon */
        return [out[0] * (far - near) + side[0] * aside, SEA + y * (1 + (tilt * aside) / foot), out[1] * (far - near) + side[1] * aside];
      },
      /* which way a flank looks; off: how far it is turned from the way it runs, on the one bank of a gully or the other */
      faces = (turn, r, off = 0) => {
        const way = turn + off,
          steep = Math.min(1.9, slopeAt(r, turn) * 2.6); /* steeper than it is, or its two sides would hardly differ */
        return norm([(side[0] * Math.sin(way) - out[0] * Math.cos(way)) * steep, 1, (side[1] * Math.sin(way) - out[1] * Math.cos(way)) * steep]);
      },
      airAt = height =>
        Math.min(0.95, 1 - Math.exp(-haze * far * (0.1 + 0.17 * Math.exp(-height / 90))) + (sky.mist || 0) * 0.6 * Math.exp(-height / 90)),
      lay = (points, width, albedo, normal, gain, shape, dry, height, vary = 0.08, opacity = 1) => {
        const colour = lit(albedo, normal, 1, SEA + height, gain);
        more(
          strokes,
          put(
            strokes, ...points[0], ...points[1], ...points[2], width, times(colour, 1 + (R() - 0.5) * vary),
            times(colour, 1 + (R() - 0.5) * vary * 1.5), shape, 1.3 + R() * 2.2, dry, opacity, R()
          ),
          0, 0, airAt(height), glowOf(colour, 0)
        );
      };
    /* the low hills: alder and birch in rounded masses, one over the other, their crowns along the crest */
    if (low) {
      for (let i = 0; i < 9; i++) {
        const long = foot * lerp(0.95, 0.35, i / 9) * between(0.8, 1),
          aside = (foot - long) * between(-0.7, 0.7),
          y = high * lerp(0.08, 0.62, i / 9),
          at = along => {
            const [x, , z] = place(Math.PI / 2, aside + along * long, 0);
            return [x, SEA + y * (along ? 0.7 : 1), z];
          },
          turn = clamp(aside / foot, -1, 1) + between(-0.3, 0.3),
          albedo = mix3(mix3(skirt[0], skirt[1], R()), ground.grassA, W.snow ? 0 : 0.3);
        lay([at(-1), at(0), at(1)], high * between(0.5, 0.75), albedo, faces(turn, foot * 0.4), between(0.92, 1.08), 2, 0.25, y);
      }
      const tufts = Math.round(foot / 15);
      for (let i = 0; i < tufts; i++) {
        const aside = foot * between(-0.72, 0.72),
          y = high * (0.9 - 0.75 * Math.pow(Math.abs(aside) / foot, 1.4)) * between(0.3, 0.74),
          wide = between(20, 48),
          [x, , z] = place(Math.PI / 2, aside, 0),
          [x2, , z2] = place(Math.PI / 2, aside + wide * between(0.8, 1.6), 0),
          albedo = mix3(skirt[0], skirt[1], between(0, 0.9));
        lay([[x, SEA + y - 3, z], [(x + x2) / 2, SEA + y + wide * 0.05, (z + z2) / 2], [x2, SEA + y - 5, z2]], wide * 0.5, albedo,
          norm([side[0] * between(-0.6, 0.6), 1, side[1] * between(-0.6, 0.6)]), between(0.85, 1.12), 0, 0.4, y);
      }
      continue;
    }
    /* how far down the snow reaches in a gully, how far up the green: shares of the way from the crater to the foot */
    const snowTo = lerp(0.3, 0.42, valueNoise(noise, 3.5)) + 0.34 * white,
      greenTo = lerp(0.5, 0.6, valueNoise(noise, 9.5)),
      bodyAt = (turn, r) => {
        const share = (r - crater) / (foot - crater),
          worn = mix3(rock[0], rock[1], smooth(0.3, 0.75, valueNoise(turn * 4 + noise, share * 3 + 1.5)));
        let albedo = mix3(worn, skirt[0], smooth(greenTo, greenTo + 0.14, share));
        if (white === 1) albedo = mix3(albedo, SNOW, 0.5 * smooth(snowTo + 0.25, snowTo - 0.1, share));
        return albedo;
      };
    /* the shape: strokes along the line of each flank from the top to the foot, their upper edge that line, and the rows
       under them, so that no sky shows through and the outline is long and even */
    const RUNS = 9;
    for (const edge of [-1, 1])
      for (let run = RUNS - 1; run >= 0; run--) {
        const r0 = lerp(crater * 0.3, foot, Math.pow(run / RUNS, 1.25)),
          r1 = lerp(crater * 0.3, foot, Math.pow((run + 1.25) / RUNS, 1.25)),
          rm = (r0 + r1) / 2,
          turn = (edge * Math.PI) / 2,
          wide = Math.max(9, heightAt(rm, turn) * 0.42),
          drop = r => heightAt(r, turn) - wide * 0.5 * Math.sqrt(1 + slopeAt(r, turn) ** 2);
        lay([place(turn, r0, drop(r0)), place(turn, rm, drop(rm)), place(turn, r1, drop(r1))], wide, bodyAt(turn, rm), faces(turn * 0.8, rm), 1, 0,
          0.12, heightAt(rm), 0.05);
      }
    /* what fills it: broad strokes straight down from under the crater, that spread as it does */
    const FILL = 15;
    for (const [top, end] of [[0.38, 0.98], [0.12, 0.62], [0, 0.3]])
      for (let i = 0; i < FILL; i++) {
        const turn = lerp(-1.3, 1.3, (i + 0.5) / FILL),
          r0 = lerp(crater * 0.8, foot, top),
          r1 = lerp(crater * 0.8, foot, end),
          rm = (r0 + r1) / 2,
          wide = ((2.6 * rm) / FILL) * 1.9 * Math.max(0.3, Math.cos(turn));
        lay([place(turn, r0, heightAt(r0, turn) * 0.97), place(turn, rm), place(turn, r1)], wide, bodyAt(turn, rm), faces(turn, rm), 1, 0, 0.1,
          heightAt(rm), 0.05);
      }
    /* THE RIBS AND THE GULLIES. From the crater down they run out like the ribs of a tent, more of them further down, where
       one gully has become two. Each gully has its snow, a tongue that ends in a point; beside it the bank that looks to
       the sun and the bank that lies in its own shade */
    const RIBS = 19,
      sunny = Math.sign(Math.sin(SUNAZ - bearing) || 1);
    const gully = (turn, from, to, broadness, share) => {
      const r0 = lerp(crater, foot, from) * 0.98,
        r1 = lerp(crater, foot, to),
        rm = lerp(r0, r1, 0.45),
        slim = Math.max(0.2, Math.cos(turn)),
        wide = Math.max(3, broadness * rm * slim),
        bow = between(-0.035, 0.035),
        at = (shift, r, up = 0) => place(turn + shift, r, heightAt(r, turn + shift) + up);
      /* the bank in the shade, then the snow, then the rib that stands beside it, dark, against the snow */
      lay([at(-sunny * 0.4 * broadness, r0), at(-sunny * 0.45 * broadness + bow, rm), at(-sunny * 0.25 * broadness + bow, r1)], wide * 1.15, SHADE, faces(turn, rm, -sunny * 0.9), 0.95, 1, 0.16,
        heightAt(rm), 0.05, share);
      lay([at(0, r0, 1), at(bow, rm, 1), at(bow, r1)], wide * 0.85, SNOW, faces(turn, rm, sunny * 0.7), between(0.97, 1.05), 1, between(0.12, 0.35), heightAt(rm), 0.04, share);
    };
    const rib = (turn, from, to, broadness) => {
      const r0 = lerp(crater, foot, from),
        r1 = lerp(crater, foot, to),
        rm = lerp(r0, r1, 0.55),
        slim = Math.max(0.2, Math.cos(turn)),
        wide = Math.max(2.5, broadness * rm * slim),
        bow = between(-0.03, 0.03),
        albedo = mix3(mix3(bodyAt(turn, rm), rock[0], 0.75), SHADE, white === 1 ? between(0.1, 0.6) : 0);
      lay([place(turn, r0), place(turn + bow, rm), place(turn + bow, r1)], wide, albedo, faces(turn, rm, (R() < 0.5 ? -1 : 1) * 0.6), between(0.85, 1.1), 2, between(0.12, 0.35),
        heightAt(rm));
    };
    /* the top: closed snow about the crater, that parts into the gullies */
    for (let i = 0; i < 13; i++) {
      const turn = lerp(-1.42, 1.42, (i + 0.5) / 13),
        r1 = lerp(crater, foot, between(0.05, 0.1) + 0.05 * white),
        wide = ((2.84 * r1) / 13) * 1.7 * Math.max(0.25, Math.cos(turn));
      lay([place(turn, crater * 0.8, high * 0.965), place(turn, (crater + r1) / 2), place(turn, r1)], wide, SNOW, faces(turn, r1), between(0.96, 1.03), 0, 0.15, high, 0.04);
    }
    for (let i = 0; i < RIBS; i++) {
      const turn = lerp(-1.45, 1.45, (i + between(0.25, 0.75)) / RIBS),
        deep = valueNoise(i * 1.7 + noise, 4.5);
      gully(turn, between(0, 0.03), snowTo * lerp(0.5, 1.25, deep), 0.085 * between(0.8, 1.35), 1);
    }
    for (let i = 0; i < RIBS + 5; i++) {
      const turn = lerp(-1.42, 1.42, (i + between(0.2, 0.8)) / (RIBS + 5));
      rib(turn, between(0.02, 0.1), between(0.3, 0.55), 0.05 * between(0.7, 1.5));
    }
    /* the second gullies, lower down, narrower: long white threads in the dark */
    for (let i = 0; i < RIBS + 7; i++) {
      const turn = lerp(-1.4, 1.4, (i + between(0.1, 0.9)) / (RIBS + 7)),
        from = between(0.12, 0.3),
        to = Math.min(0.9, from + between(0.1, 0.3) + 0.22 * white);
      if (R() < 0.72) gully(turn, from, to, 0.028 * between(0.7, 1.7), 0.95);
      else rib(turn, from, Math.min(0.7, to + 0.1), 0.03 * between(0.8, 1.6));
    }
    /* the skirts of alder, that climb up between the ribs in points: rows of narrow marks, each row over the last */
    const PATCHES = 120;
    for (let i = 0; i < PATCHES; i++) {
      const turn = lerp(-1.47, 1.47, ((i * 0.618034) % 1) * 0.97 + 0.03 * R()),
        low = 1 - i / PATCHES,
        top = greenTo + lerp(0.3, -0.13, low * low) + between(-0.09, 0.09),
        r0 = lerp(crater, foot, Math.min(0.92, top)),
        r1 = lerp(crater, foot, Math.min(1, top + between(0.08, 0.17))),
        rm = (r0 + r1) / 2,
        wide = Math.max(4, rm * between(0.025, 0.06) * Math.max(0.25, Math.cos(turn))),
        patch = smooth(0.35, 0.65, valueNoise(turn * 5 + noise, top * 9 + 2.5));
      lay([place(turn + between(-0.05, 0.05), r1), place(turn, rm), place(turn, r0)], wide, mix3(skirt[0], skirt[1], clamp(patch + between(-0.25, 0.25), 0, 1)),
        faces(turn, rm, between(-0.6, 0.6)), between(0.92, 1.08), i % 3 ? 1 : 2, between(0.2, 0.5), heightAt(rm));
    }
    /* its foot, closed where the slopes run out */
    for (let i = 0; i < 7; i++) {
      const x = lerp(-0.85, 0.85, (i + between(0.3, 0.7)) / 7) * foot,
        long = foot * between(0.14, 0.22),
        y = heightAt(Math.abs(x), Math.sign(x) * 1.5) * 0.12 + 6,
        at = along => place(Math.PI / 2, x + along * long, y * (along ? 0.6 : 1));
      lay([at(-1), at(0), at(1)], y * 1.7 + 8, mix3(skirt[0], skirt[1], between(0.1, 0.6)), [0, 1, 0], between(0.92, 1.04), 2, 0.25, y);
    }
    /* the crater from below: a dent in the lip, its far wall in the shade */
    lay([place(nick - 0.7, crater * 0.85, high * 0.985), place(nick, crater * 0.7, high * 0.968), place(nick + 0.7, crater * 0.85, high * 0.985)], high * 0.026,
      rock[0], [0, 1, 0], 0.9, 2, 0.1, high, 0.05);
    if (steams) {
      const top = place(nick, crater * 0.5, high * 0.985),
        across = WIND.x * side[0] + WIND.z * side[1],
        /* it goes with the wind, as far as that blows across the way the eye looks; never straight at it */
        way = Math.abs(across) < 0.35 ? 0.35 * (Math.sign(across) || 1) : across,
        colour = gain => lit([0.86, 0.87, 0.9], norm([-out[0] * 0.5, gain, -out[1] * 0.5]), 1, SEA + high * 1.1, 1);
      vent = {
        at: top, size: high * between(0.13, 0.19), back: colour(1), belly: times(colour(-0.5), 0.94), wayX: side[0] * way, wayZ: side[1] * way,
        air: airAt(high * 1.1), glow: glowOf(colour(1), 0)
      };
    }
  }
}
