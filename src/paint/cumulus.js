// The clouds of the trade winds (cumulus, of its region): heaped clouds with a flat foot, all at one height, that stand over
// the open sea in rows to the horizon, small and close together far off, and here and there a tower that has grown through
// the others. Where there is no land they are the only thing that stands up in the picture, so they are painted one by one:
// each is a heap of balls, and over all of it dabs in rows, lit by the ball that stands foremost there and laid round it, so
// that it is one mass with heads on it; under them the foot in its own shade. They stand before the sky of brush.js, whose flat clouds are thinner
// there (clouds, of the region).
import {mkRng, clamp, lerp, smooth, mix3, times, TAU, SEA} from '../world/world.js';
import {put, more} from './brush.js';
import {lit, glowOf, norm, SUN, SUNAZ} from './paint.js';

const WHITE = [0.95, 0.95, 0.96],
  /* how far off they are painted; how large each is there goes by how far it really is (km) */
  STAND = 3500,
  /* how high the foot of them all is, in km */
  FOOT = 0.62;

export function paintCumulus(strokes, W) {
  const R = mkRng(W.seed * 41 + 19),
    between = (a, b) => a + (b - a) * R(),
    {n, towers} = W.biomeDef.cumulus,
    sky = W.sky || {},
    closed = {grey: 0, storm: 0, snow: 0, mist: 0, rain: 0.5}[sky.kind] ?? 1,
    clouds = [];
  if (!closed) return;
  const add = (bearing, far, wide, high) => clouds.push({bearing, far, wide, high, noise: R() * 900});
  /* the towers: one where the eye finds it soon, not before a low sun, the others anywhere */
  const count = Math.round(between(...towers) * closed),
    first = SUNAZ + (R() < 0.5 ? -1 : 1) * between(0.75, 1.5);
  for (let i = 0; i < count; i++) add(i ? first + (i * TAU) / count + between(-0.4, 0.4) : first, between(8.5, 13), between(2.6, 4), between(2, 3.1));
  const small = Math.round(between(...n) * closed);
  for (let i = 0; i < small; i++) {
    const far = lerp(11, 34, Math.pow(R(), 0.8));
    add((i / small) * TAU + between(-0.25, 0.25), far, between(1.6, 4.6) * lerp(0.8, 1.3, far / 34), between(0.5, 1.25));
  }
  clouds.sort((a, b) => b.far - a.far);
  const sunny = lit(WHITE, SUN, 1, SEA + 60, 1);
  for (const {bearing, far, wide, high} of clouds) {
    const scale = STAND / far,
      out = [Math.sin(bearing), -Math.cos(bearing)],
      side = [Math.cos(bearing), Math.sin(bearing)],
      half = wide * 0.5,
      air = clamp(1 - Math.exp(-far * 0.017), 0, 0.6),
      /* along: km to the right of its middle, up: km over the sea */
      place = ([along, up]) => [
        out[0] * STAND + side[0] * along * scale, SEA + up * scale, out[1] * STAND + side[1] * along * scale
      ],
      /* the way a piece of it faces: to the right, up, and toward the eye */
      faces = (right, up, near) => norm([side[0] * right - out[0] * near, up, side[1] * right - out[1] * near]),
      lay = (a, b, c, width, normal, gain, shape, dry, deeper = 0) => {
        /* light goes on through a cloud: the side in the shade has a good part of it */
        const own = lit(WHITE, normal, 1, SEA + 60, 1),
          colour = times(mix3(own, sunny, 0.17), gain);
        more(
          strokes,
          put(strokes, ...place(a), ...place(b), ...place(c), width * scale, times(colour, between(0.97, 1.03)),
            times(colour, between(0.94, 1.05)), shape, 1 + R() * 2.4, dry, 1, R()),
          0, 0, Math.min(0.92, air + deeper), glowOf(own, 0)
        );
      };
    /* ITS SHAPE: heads that grow out of one mass, each a pile of balls that get smaller upward; between them and along
       its foot smaller ones. x, y: where (km), r: how large, front: how far it stands out toward the eye */
    const balls = [],
      heads = Math.max(2, Math.round(wide / between(0.8, 1.2))),
      /* its highest head stands well within it, and it goes down to both its ends: else it ended in a wall */
      tallest = Math.round(lerp(0.3, 0.7, R()) * (heads - 1));
    for (let head = 0; head < heads; head++) {
      const at = lerp(-0.62, 0.62, heads > 1 ? head / (heads - 1) : 0.5) * half + between(-0.08, 0.08) * wide,
        apart = Math.abs(head - tallest),
        tall = high * (apart ? (apart > 1 ? between(0.25, 0.48) : between(0.52, 0.76)) : 1),
        lean = between(-0.1, 0.24) * tall,
        foot = (wide / heads) * between(0.62, 0.8),
        steps = Math.max(3, Math.round(tall / 0.24));
      for (let step = 0; step < steps; step++) {
        const up = step / (steps - 1),
          r = lerp(Math.min(foot, tall * 0.6), Math.min(foot * 0.42, tall * 0.24), Math.pow(up, 0.8)) * between(0.8, 1.1);
        for (const aside of step && r > 0.16 ? [-0.55, 0.5] : [0])
          balls.push({x: at + lean * up + (aside + between(-0.25, 0.25)) * r, y: FOOT + (tall - r) * up, r, front: between(-0.3, 0.3) * r});
      }
    }
    for (let i = 0, count = Math.round(wide * 4); i < count; i++) {
      const x = lerp(-0.96, 0.96, (i + 0.5) / count) * half,
        r = lerp(0.2, 0.09, Math.abs(x) / half) * between(0.7, 1.25);
      balls.push({x, y: FOOT + r * between(0.1, 0.5), r, front: r * between(0.2, 0.9)});
    }
    /* THE PAINT: dabs in rows over all of it from the top down, each lit as the ball is that stands foremost there, and
       laid round that ball. A little finer along the skyline of it, where its outline is made */
    const cell = Math.max(0.105, 38 / scale),
      top = Math.max(...balls.map(ball => ball.y + ball.r)),
      reach = Math.max(...balls.map(ball => Math.abs(ball.x) + ball.r));
    for (let y = top; y > FOOT - cell * 0.4; y -= cell * 0.72)
      for (let x = -reach + R() * cell; x < reach; x += cell) {
        const px = x + between(-0.4, 0.4) * cell,
          py = Math.max(y + between(-0.35, 0.35) * cell, FOOT + cell * 0.1);
        let foremost = null,
          depth = -1e9;
        for (const ball of balls) {
          const inside = ball.r * ball.r - (px - ball.x) ** 2 - (py - ball.y) ** 2;
          if (inside <= 0) continue;
          const stands = Math.sqrt(inside) + ball.front;
          if (stands > depth) {
            depth = stands;
            foremost = ball;
          }
        }
        if (!foremost) continue;
        const right = (px - foremost.x) / foremost.r,
          up = (py - foremost.y) / foremost.r,
          near = Math.sqrt(Math.max(1 - right * right - up * up, 0)),
          rim = 1 - near,
          /* along its foot they lie level */
          flat = smooth(1.6, 0.5, (py - FOOT) / cell),
          turn = lerp(Math.atan2(up, right) + Math.PI / 2 + between(-0.45, 0.45), Math.PI, flat),
          long = cell * between(0.8, 1.35) * lerp(1, 0.75, rim),
          tx = Math.cos(turn) * long,
          ty = Math.sin(turn) * long * 0.8,
          low = smooth(0.42, 0, py - FOOT),
          bow = cell * 0.22 * rim;
        lay(
          [px - tx - right * bow, Math.max(py - ty - up * bow, FOOT)], [px + right * bow, py + up * bow], [px + tx - right * bow, Math.max(py + ty - up * bow, FOOT)],
          cell * between(1.7, 2.2) * lerp(1, 0.8, rim), faces(right * 1.15, up + 0.12 - 0.5 * low, near * 0.8), (1 - 0.22 * low) * between(0.97, 1.04),
          R() < 0.35 ? 0 : 2, 0.2, 0.08 * low
        );
      }
    /* the foot: flat, in the shade, a little ragged at its ends */
    const rows = 4 + Math.round(wide * 1.6);
    for (let i = 0; i < rows; i++) {
      const x = lerp(-half, half, (i + 0.5) / rows) * 0.86 + between(-0.05, 0.05) * wide,
        long = wide * between(0.1, 0.17);
      lay([x - long, FOOT + 0.01], [x, FOOT + between(0.01, 0.04)], [x + long, FOOT + 0.01], between(0.07, 0.11), faces(0, -0.5, 0.8), between(0.8, 0.88), 2, 0.3, 0.06);
    }
  }
}
