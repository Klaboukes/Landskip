// The volcanoes that stand on the horizon of the Altiplano (volcanoes, of its region): wide calm cones, each by itself or
// shoulder to shoulder with the next, with long even flanks that run out into the plain, a crater for a top and snow about
// it. They are the opposite of the mountains of peaks.js, which are all ridges. Between them lie low swells of old lava.
// Each has rock of its own: ochre, rust, violet, grey, in tongues that ran down it. Nobody comes there, so they are
// strokes alone, from the furthest to the nearest: the shape in the air first, then its flanks, then the snow.
import {mkRng, valueNoise, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, LIGHT, SUNAZ} from './paint.js';

const SNOW = [0.92, 0.92, 0.97],
  /* the rock of a cone, and that of the tongues on it */
  ROCKS = [
    [[0.42, 0.27, 0.15], [0.3, 0.135, 0.08]], [[0.36, 0.17, 0.1], [0.23, 0.145, 0.15]], [[0.29, 0.2, 0.21], [0.42, 0.28, 0.17]],
    [[0.26, 0.24, 0.245], [0.36, 0.2, 0.13]], [[0.5, 0.36, 0.22], [0.36, 0.2, 0.17]]
  ];

export function paintVolcanoes(strokes, W) {
  const R = mkRng(W.seed * 37 + 11),
    between = (a, b) => a + (b - a) * R(),
    sky = W.sky || {},
    ground = W.ground,
    haze = LIGHT.haze * (sky.thick || 1),
    plain = mix3(ground.grassA, ground.grassB, 0.5),
    cones = [];
  /* the row: on one side of the sky, where the sun does not stand behind it, one cone that leads and others that fall
     off to both sides of it; and a few low ones anywhere */
  const middle = SUNAZ + Math.PI + between(-1.5, 1.5),
    leads = Math.floor(between(1, W.far - 1)),
    cone = (bearing, far, high, broad) =>
      cones.push({
        bearing, far, high, broad, crater: high * between(0.1, 0.24), noise: R() * 900, tilt: between(-0.12, 0.12),
        rock: ROCKS[Math.floor(R() * ROCKS.length)], bend: between(1.35, 1.75), steps: 0
      });
  for (let i = 0, bearing = middle - W.far * 0.24; i < W.far; i++) {
    const far = between(2300, 3300);
    cone(
      bearing, far, far * (i === leads ? between(0.13, 0.16) : between(0.075, 0.125)) * (0.75 + 0.25 * W.farH),
      between(2.7, 3.5)
    );
    bearing += between(0.32, 0.62);
  }
  for (let i = 0; i < 2; i++) cone(middle + Math.PI + between(-1.3, 1.3), between(2600, 3400), between(190, 310), between(3, 3.8));
  /* the swells of old lava, all round */
  for (let i = 0; i < 11; i++) cone((i / 11) * TAU + between(-0.25, 0.25), between(1700, 2300), between(28, 62), between(8, 13));
  cones.sort((a, b) => b.far - a.far);

  for (const {bearing, far, high, broad, crater, noise, tilt, rock, bend} of cones) {
    const foot = high * broad,
      low = high < 70,
      out = [Math.sin(bearing), -Math.cos(bearing)],
      side = [Math.cos(bearing), Math.sin(bearing)],
      /* how high it stands at a distance from its middle: steep under the crater, running out below */
      heightAt = r => (r < crater ? high * (0.955 + 0.045 * (r / crater) ** 2) : high * Math.pow(clamp(1 - (r - crater) / (foot - crater), 0, 1), low ? 1.15 : bend)),
      slopeAt = r => (heightAt(r - 4) - heightAt(r + 4)) / 8,
      /* a place on it: turn 0 is toward the eye, a quarter to each side its edge in the sky */
      place = (turn, r, y = heightAt(r)) => {
        const aside = Math.sin(turn) * r,
          near = Math.cos(turn) * r * 0.5; /* half of how far it comes toward the eye: its foot stays on the horizon */
        return [
          out[0] * (far - near) + side[0] * aside, SEA + y * (1 + (tilt * aside) / foot), out[1] * (far - near) + side[1] * aside
        ];
      },
      /* gullies run straight down it: which way a flank looks changes from one to the next */
      gully = turn => valueNoise(turn * 7 + noise, 2.5) + 0.5 * valueNoise(turn * 17 + noise, 7.5),
      faces = (turn, r) => {
        const way = turn + clamp((gully(turn + 0.03) - gully(turn - 0.03)) * 1.5, -0.6, 0.6),
          steep = Math.min(1.5, slopeAt(r) * 2.3); /* steeper than it is, or its two sides would hardly differ */
        return norm([
          (side[0] * Math.sin(way) - out[0] * Math.cos(way)) * steep, 1, (side[1] * Math.sin(way) - out[1] * Math.cos(way)) * steep
        ]);
      },
      rockAt = (turn, r) => {
        const tongue = smooth(0.42, 0.62, valueNoise(turn * 5 + noise, r / foot * 1.6 + 4.5)),
          own = mix3(rock[0], rock[1], tongue),
          dust = smooth(0.5, 0.05, heightAt(r) / Math.min(high, 170));
        return mix3(own, mix3(plain, own, 0.3), low ? 0.75 : dust);
      },
      lay = (points, width, albedo, normal, gain, shape, dry, height, vary = 0.1, opacity = 1) => {
        const colour = lit(albedo, normal, 1, SEA + height, gain),
          air = Math.min(
            0.95,
            1 - Math.exp(-haze * far * (0.12 + 0.16 * Math.exp(-height / 80))) + (sky.mist || 0) * 0.6 * Math.exp(-height / 90)
          );
        more(
          strokes,
          put(
            strokes, ...points[0], ...points[1], ...points[2], width, times(colour, 1 + (R() - 0.5) * vary),
            times(colour, 1 + (R() - 0.5) * vary * 1.5), shape, 1.3 + R() * 2.2, dry, opacity, R()
          ),
          0, 0, air, glowOf(colour, 0)
        );
      };
    /* a swell: long flat strokes, pointed at both ends, that lie over each other */
    if (low) {
      for (let i = 0; i < 9; i++) {
        const long = foot * lerp(0.95, 0.35, i / 9) * between(0.8, 1),
          aside = (foot - long) * between(-0.7, 0.7),
          y = high * lerp(0.1, 0.62, i / 9),
          at = along => {
            const [x, , z] = place(Math.PI / 2, aside + along * long, 0);
            return [x, SEA + y * (along ? 0.7 : 1), z];
          },
          turn = clamp(aside / foot, -1, 1) + between(-0.3, 0.3);
        lay([at(-1), at(0), at(1)], high * between(0.55, 0.8), rockAt(turn, foot * 0.5), faces(turn, foot * 0.4), between(0.95, 1.06), 2, 0.2, y);
      }
      continue;
    }
    /* the shape: strokes along the line of each flank from the top to the foot, their upper edge that line, and the rows
       under them, so that no sky shows through and the outline is long and even */
    const RUNS = 8;
    for (const edge of [-1, 1])
      for (let run = RUNS - 1; run >= 0; run--) {
        const r0 = lerp(crater * 0.4, foot, Math.pow(run / RUNS, 1.25)),
          r1 = lerp(crater * 0.4, foot, Math.pow((run + 1.25) / RUNS, 1.25)),
          rm = (r0 + r1) / 2,
          wide = Math.max(9, heightAt(rm) * 0.5),
          turn = (edge * Math.PI) / 2,
          drop = r => heightAt(r) - wide * 0.5 * Math.sqrt(1 + slopeAt(r) ** 2);
        lay([place(turn, r0, drop(r0)), place(turn, rm, drop(rm)), place(turn, r1, drop(r1))], wide, rockAt(turn * 0.8, rm),
          faces(turn * 0.8, rm), 1, 0, 0.12, heightAt(rm), 0.05);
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
        lay([place(turn, r0, heightAt(r0) * 0.97), place(turn, rm), place(turn, r1)], wide, rockAt(turn, rm), faces(turn, rm), 1, 0, 0.1,
          heightAt(rm), 0.05);
      }
    /* its flanks: long strokes that run down it, each lit by the way its gully looks and in the rock it lies on */
    for (let i = 0; i < 130; i++) {
      const turn = lerp(-1.4, 1.4, ((i * 0.618034) % 1) * 0.96 + 0.04 * R()),
        t0 = Math.pow(((i * 0.7548777) % 1) * 0.95, 1.25) * 0.78,
        r0 = lerp(crater, foot, t0),
        r1 = Math.min(foot * 0.98, r0 + foot * between(0.16, 0.34)),
        rm = (r0 + r1) / 2,
        wide = Math.max(7, rm * between(0.1, 0.2) * Math.max(0.16, Math.cos(turn)));
      lay(
        [place(turn, r0, heightAt(r0) - wide * 0.3), place(turn + between(-0.03, 0.03), rm), place(turn, r1)], wide, rockAt(turn, rm),
        faces(turn, rm), between(0.93, 1.08), i % 4 ? 0 : 2, between(0.12, 0.4), heightAt(rm)
      );
    }
    /* the snow about its top, that reaches down the gullies: more of it on the side away from the sun's course */
    const line = lerp(205, 250, valueNoise(noise, 3.5));
    if (high > line) {
      const share = (high - line) / high;
      /* a cap that lies closed about the crater, then what runs out of it, long here and short there */
      for (const [count, deepest, broadest] of [[17, 0.3, 2.3], [23, 0.75, 1.25]])
        for (let i = 0; i < count; i++) {
          const turn = lerp(-1.42, 1.42, (i + between(0.2, 0.8)) / count),
            deep = smooth(0.35, 1.1, gully(turn)),
            reach = clamp(share * (0.5 + 1.1 * deep) * between(0.6, 1.15) * deepest * 1.5, 0.03, 0.42),
            r0 = crater * between(0.7, 0.95),
            r1 = lerp(crater, foot, reach),
            rm = (r0 + r1) / 2,
            wide = Math.max(4, ((2.84 * rm) / count) * broadest * between(0.7, 1.25) * Math.max(0.25, Math.cos(turn)));
          lay([place(turn, r0, heightAt(r0) - wide * 0.35), place(turn, rm), place(turn, r1)], wide, SNOW, faces(turn, rm), between(0.95, 1.03),
            i % 2 ? 2 : 0, between(0.12, 0.45), heightAt(rm), 0.05);
        }
    }
    /* the lip of the crater, seen from below: the far rim in shade behind the near one */
    lay([place(-1.5, crater * 1.05, high * 0.972), place(0, crater, high * 0.962), place(1.5, crater * 1.05, high * 0.972)], high * 0.035,
      high > line ? SNOW : rock[1], [0, 1, 0], 0.92, 0, 0.2, high, 0.05);
  }
}
