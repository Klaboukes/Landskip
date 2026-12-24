// AN ICEBERG FAR OFF on the open sea (farberg, of its region: how often there is one). In the Southern Ocean most of them are
// tables: a piece of an ice shelf, level on top, with a sheer wall all round, forty metres and more over the water and
// hundreds long. It stands where the eye looks as the world opens, a kilometre and more away, and is painted once, in the
// light of its world, as mountains far off are: two walls that meet at a corner, each in upright strokes, blue where it is
// cracked, the snow on it, and the surf along its foot.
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
    high = between(46, 68),
    long = between(300, 560),
    thick = long * between(0.35, 0.6),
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
      /* ice keeps its own cold white in a light that turns everything else to brass */
      const warm = lit(colour, normal, 1, SEA + 30, gain),
        level = warm[0] * 0.3 + warm[1] * 0.5 + warm[2] * 0.2,
        own = mix3(warm, times([0.95, 1, 1.05], level), 0.6);
      more(
        strokes, put(strokes, ...a, ...b, ...c, width, own, times(own, between(0.94, 1.05)), shape, 1 + R() * 2, dry, 1, R()),
        0, 0, Math.min(0.9, air + veiled), glowOf(own, 0)
      );
    };
  /* its height along the skyline. A table: level, with a step here and there where a piece has gone. An old one has turned
     over and melted: a peak and a lower one, and long slopes down to the water */
  const old = R() < 0.4,
    peak = 2 + Math.floor(R() * 5),
    second = peak > 4 ? peak - 3 : peak + 3,
    steps = Array.from({length: 9}, (_, i) => old
      ? Math.max(0.12, 1.5 - 0.5 * Math.abs(i - peak), 0.9 - 0.42 * Math.abs(i - second)) * between(0.88, 1.1)
      : R() < 0.4 ? between(0.72, 0.9) : between(0.95, 1.04)),
    topAt = share => high * lerp(steps[Math.floor(share * 7.99)], steps[Math.floor(share * 7.99) + 1], (share * 7.99) % 1);
  /* the snow on it, seen nearly from the side: a thin pale band behind the edge */
  for (let i = 0; i < 9 && !old; i++) {
    const across = lerp(-walls[0].long, walls[1].long, (i + 0.5) / 9) * 0.9,
      half = long * between(0.07, 0.1);
    lay(place(across - half, thick * 0.6, high * 0.78), place(across, thick * 0.6, high * between(0.79, 0.84)), place(across + half, thick * 0.6, high * 0.78),
      high * 0.42, ICE, [0, 1, 0], 2, 0.2, 0.9);
  }
  for (const wall of walls) {
    const count = Math.max(5, Math.round(wall.long / 17)),
      /* one wall has the light, the other less of it */
      shade = (wall.way < 0) === (side < 0) ? 1 : 0.7,
      normal = norm([-out[0] + right[0] * wall.way * 0.9 * wall.back, 0.12, -out[1] + right[1] * wall.way * 0.9 * wall.back]);
    /* the whole of it first, in level rows, so that its edge is a clean one */
    const pieces = 4;
    for (let row = 0; row < 3 && !old; row++)
      for (let i = 0; i < pieces; i++) {
        const share = (i + 0.5) / pieces,
          half = (wall.long * 0.6) / pieces,
          across = wall.way * wall.long * share,
          back = wall.long * share * wall.back,
          up = topAt(0.5 + 0.5 * wall.way * share) * (0.8 - row * 0.3),
          tall = topAt(0.5 + 0.5 * wall.way * share) * 0.4;
        lay(place(across - half, back, up), place(across, back, up), place(across + half, back, up), tall, mix3(ICE, CRACK, 0.1 + 0.08 * row), normal, 0, 0.1, shade * between(0.94, 1.04));
      }
    /* an old one: broad strokes up its slopes, each leaning toward the peak, and over them shorter ones */
    for (let i = 0; i < count * 2 && old; i++) {
      const share = ((i % count) + 0.5) / count,
        across = wall.way * wall.long * share,
        back = wall.long * share * wall.back,
        up = topAt(0.5 + 0.5 * wall.way * share) * (i < count ? 1 : between(0.45, 0.75)),
        lean = clamp((lerp(-walls[0].long, walls[1].long, peak / 8) - across) * 0.25, -0.5 * up, 0.5 * up);
      lay(place(across - lean * 0.3, back, -1), place(across + lean * 0.3, back, up * 0.5), place(across + lean, back, up),
        (wall.long / count) * between(2.1, 2.9), mix3(ICE, CRACK, between(0, 0.25)), normal, i < count ? 0 : 2, 0.2, shade * between(0.88, 1.08));
    }
    for (let i = 0; i < count && !old; i++) {
        const share = (i + between(0.2, 0.8)) / count,
          across = wall.way * wall.long * share,
          back = wall.long * share * wall.back,
          top = topAt(0.5 + 0.5 * wall.way * share) * between(0.6, 1),
          foot = top * between(0.05, 0.5),
          lean = between(-2, 2),
          cracked = R() < 0.16;
        lay(place(across + lean, back, foot), place(across, back, (foot + top) / 2), place(across + between(-1.5, 1.5), back, top * 0.94),
          cracked ? between(4, 9) : between(9, 18), cracked ? CRACK : mix3(ICE, CRACK, between(0, 0.4)), normal, 2,
          0.25, shade * between(0.86, 1.1));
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
