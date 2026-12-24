// AN ICEBERG FAR OFF on the open sea (farberg, of its region: how often there is one): an old one, that has turned over and
// melted. Most of them there begin as tables, level and sheer, but such a one is a plank on the skyline, or a building. It
// stands where the eye looks as the world opens, a kilometre and more away, and is painted once, in the light of its world,
// as mountains far off are: two sides that meet at a corner, in strokes up their slopes, and the surf along its foot.
import {mkRng, lerp, clamp, mix3, times, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm} from './paint.js';

const ICE = [0.86, 0.91, 0.95],
  CRACK = [0.42, 0.62, 0.76],
  SURF = [0.9, 0.93, 0.95];

export function paintFarberg(strokes, W) {
  const R = mkRng(W.seed * 67 + 5),
    between = (a, b) => a + (b - a) * R();
  if (R() > W.biomeDef.farberg) return;
  const side = R() < 0.5 ? -1 : 1,
    bearing = (W.sky.gaze || 0) + side * between(0.12, 0.62),
    far = between(750, 1200),
    high = between(52, 84),
    long = between(240, 430),
    turned = between(0.25, 0.8) * side,
    middle = [Math.sin(bearing) * far, -Math.cos(bearing) * far],
    out = [Math.sin(bearing), -Math.cos(bearing)],
    right = [-out[1], out[0]],
    /* its corner that points to the eye, and from there the two walls to the left and the right */
    corner = lerp(-0.3, 0.3, R()),
    walls = [
      {way: -1, long: long * (0.5 + corner), back: Math.sin(0.5 + turned * 0.5)},
      {way: 1, long: long * (0.5 - corner), back: Math.sin(0.5 - turned * 0.5)}
    ],
    air = 0.1 + 0.1 * (far / 1200),
    /* across: metres to the right of the corner; back: metres behind it */
    place = (across, back, up) => [
      middle[0] + right[0] * (across + corner * long) + out[0] * back, SEA + up, middle[1] + right[1] * (across + corner * long) + out[1] * back
    ],
    lay = (a, b, c, width, colour, normal, shape, dry, gain = 1, veiled = 0) => {
      /* ice keeps its own cold white in a light that turns everything else to brass, and it is never a dark thing: the
         sea and the sky throw their light on its walls */
      const warm = mix3(lit(colour, normal, 1, SEA + 30, gain), lit(colour, [0, 1, 0], 1, SEA + 30, gain), 0.5),
        level = warm[0] * 0.3 + warm[1] * 0.5 + warm[2] * 0.2,
        own = mix3(warm, times([0.95, 1, 1.05], level), 0.6);
      more(
        strokes, put(strokes, ...a, ...b, ...c, width, own, times(own, between(0.94, 1.05)), shape, 1 + R() * 2, dry, 1, R()),
        0, 0, Math.min(0.9, air + veiled), glowOf(own, 0)
      );
    };
  /* its height along the skyline: a peak and a lower one, and long slopes down to the water */
  const peak = 2 + Math.floor(R() * 5),
    second = peak > 4 ? peak - 3 : peak + 3,
    steps = Array.from({length: 9}, (_, i) =>
      Math.max(0.12, 1.5 - 0.5 * Math.abs(i - peak), 0.9 - 0.42 * Math.abs(i - second)) * between(0.88, 1.1)),
    topAt = share => high * lerp(steps[Math.floor(share * 7.99)], steps[Math.floor(share * 7.99) + 1], (share * 7.99) % 1);
  for (const wall of walls) {
    const count = Math.max(5, Math.round(wall.long / 17)),
      /* one wall has the light, the other less of it */
      shade = (wall.way < 0) === (side < 0) ? 1 : 0.7,
      normal = norm([-out[0] + right[0] * wall.way * 0.9 * wall.back, 0.12, -out[1] + right[1] * wall.way * 0.9 * wall.back]);
    /* broad strokes up its slopes, each leaning toward the peak, and over them shorter ones */
    for (let i = 0; i < count * 2; i++) {
      const share = ((i % count) + 0.5) / count,
        across = wall.way * wall.long * share,
        back = wall.long * share * wall.back,
        up = topAt(0.5 + 0.5 * wall.way * share) * (i < count ? 1 : between(0.45, 0.75)),
        lean = clamp((lerp(-walls[0].long, walls[1].long, peak / 8) - across) * 0.25, -0.5 * up, 0.5 * up);
      lay(place(across - lean * 0.3, back, -1), place(across + lean * 0.3, back, up * 0.5), place(across + lean, back, up),
        (wall.long / count) * between(2.1, 2.9), mix3(ICE, CRACK, between(0, 0.25)), normal, i < count ? 0 : 2, 0.2, shade * between(0.88, 1.08));
    }
    /* the wall is worn in at the water, and the swell breaks white along it */
    for (let i = 0; i < count; i++) {
      const share = (i + between(0.2, 0.8)) / count,
        half = (wall.long / count) * between(0.6, 0.95),
        across = wall.way * wall.long * share,
        back = wall.long * share * wall.back;
      lay(place(across - half, back, 2.6), place(across, back, 3.4), place(across + half, back, 2.6), 4, times(CRACK, 0.6), normal, 2, 0.3);
      if (R() < 0.75) lay(place(across - half, back - 6, 0.6), place(across, back - 6, between(1.5, 5)), place(across + half, back - 6, 0.4), between(2, 4.5), SURF, [0, 1, 0], 2, 0.4);
    }
  }
}
