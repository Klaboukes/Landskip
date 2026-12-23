// A LINE OF GEESE OR CRANES THAT PASSES OVER: from the haze on one side of the sky into the haze on the other, high, on
// its way elsewhere. Which kinds, when and from where is the world's (passage.js); here is how the line holds together,
// where each bird of it is, and how it is painted.
// The line is a string of birds, laid out once for each passage, some close and some with a gap between them. It is
// bent about its point: one part of the string is one arm, the rest the other. The point goes slowly to and fro along
// the string, so one arm grows as the other shortens, and birds come up to the point, lead, and go over into the other
// arm; near an end of the string it is hardly a V but one long slanting line. The arms open and close a little, waves
// run down them from the point to the last bird, and the string draws out and gathers. A large flock flies as two or
// three such strings, one behind another. Where a bird is follows from the time alone. It heads the way it flies
// through the air, at its kind's pace, and the wind carries it off that way: in a side wind it comes over at a slant.
import {TAU, lerp, mix3, smooth, mkRng} from '../world/world.js';
import {layer, strokeMesh, strokeMat} from '../paint/brush.js';
import {COMMON, LIGHT, SUNH, hang, cam, lit, startTime} from '../paint/paint.js';
import {flier, flyFrame} from './fliers.js';
import {inTime} from './timely.js';

/* metres. FROM, TO: how far before the middle of the world a line begins, and how far past it it ends: out there the
   last of it is long out of sight. GONE: how far off a bird is not painted at all, DIM: from where on it is thinner.
   Between the two it is a speck of a pixel in the haze that comes on over a quarter of a minute */
export const SKEIN = {FROM: 2050, TO: 2400, GONE: 1800, DIM: 1050};
/* STEP: from one bird to the next along an arm, in spans; OPEN: how far an arm stands off the way they fly, in radians
   (40 degrees; film and radar gave 28 to 124 for the two arms together: Gould and Heppner 1974, Williams and others
   1976); ROUND: how blunt the point is, in birds; MOST: the most birds in one string */
const STEP = 1.55,
  OPEN = 0.7,
  ROUND = 1.3,
  MOST = 38;
/* against the sky a bird is dark, whatever its colours: the eye is set to the bright sky (as for the starlings,
   swarm.js). DARK: what it keeps of its light, a dark kind and a white one: at half its light a snow goose was exactly
   as pale as the sky above the horizon, and gone. But where the sky behind it is darker than the bird itself (higher up,
   or away from the sun) a white one is white, with its black hands (paler). TILT: how far the wings of a bird far off are turned to the eye. Seen
   from the side or from behind a wing that beats shows its upper side and its underside in turn, a dark flick each
   time, which a line of a third of a pixel would lose */
const DARK = [0.4, 0.3],
  TILT = 0.75,
  /* and how much more paint a bird has out there (BOLD) than its lines of less than a pixel would leave of it; from
     NEAR on, all of it at FULL */
  BOLD = 2.8,
  NEAR = 90,
  FULL = 260;
const sin = Math.sin,
  cos = Math.cos;

/* far off a bird is thinner paint, and that takes a layer whose paint can be thin (blend) */
const birdLayer = layer(1200),
  birdMesh = hang(strokeMesh(birdLayer, strokeMat(COMMON, ['WORLD'], {blend: true, minPx: 1.6}), 6), 7.3);

/* the strings of a passage: for each its birds, how far along the string each is (at, in steps), how long it is, and
   its own numbers: where the point lies, how fast it wanders, how the arms open, where the string flies in the flock */
const known = new WeakMap();
function stringsOf(line) {
  if (known.has(line)) return known.get(line);
  const R = mkRng(Math.floor(line.own * 1e6) + 5),
    count = Math.max(1, Math.ceil(line.n / MOST)),
    strings = [];
  let left = line.n;
  for (let s = 0; s < count; s++) {
    const birds = s === count - 1 ? left : Math.round((line.n / count) * lerp(0.8, 1.2, R())),
      at = [0];
    left -= birds;
    for (let i = 1; i < birds; i++) at.push(at[i - 1] + (R() < 0.08 ? lerp(1.7, 2.6, R()) : lerp(0.85, 1.2, R())));
    const long = at[birds - 1],
      rest = lerp(0.22, 0.78, R());
    strings.push({
      at, long, point: long * rest, swing: long * lerp(0.2, 0.32, R()), turn: TAU / lerp(150, 230, R()),
      phase: R() * TAU,
      open: OPEN * lerp(0.8, 1.2, R()), wave: R() * TAU, deep: lerp(0.7, 1.3, R()),
      back: s === 0 ? 0 : strings[s - 1].back + strings[s - 1].long * lerp(0.25, 0.5, R()) + 7,
      aside: s === 0 ? 0 : (s % 2 ? 1 : -1) * lerp(6, 20, R()), high: s === 0 ? 0 : lerp(-3, 5, R())
    });
  }
  known.set(line, strings);
  return strings;
}

/* does a line come over that is nearest at this time? In a day that passes not by night, nor in weather they do not travel
   in, both as it comes up out of the haze and as it is nearest */
const UNFIT = ['mist', 'storm', 'rain', 'snow'];
export const comesOver = (line, time) =>
  inTime(Math.max(0, time - SKEIN.FROM / Math.hypot(line.vx, line.vz)), time, UNFIT);

/* the line that is over at this time, or null: into passing [the line, how many seconds until it is nearest] */
const passing = [null, 0];
function lineAt(pass, time) {
  passing[0] = null;
  for (const line of pass.list) {
    let since = (time - line.at) % pass.period;
    if (since < -pass.period / 2) since += pass.period;
    else if (since > pass.period / 2) since -= pass.period;
    const way = since * Math.hypot(line.vx, line.vz);
    if (way > -SKEIN.FROM && way < SKEIN.TO && comesOver(line, time - since)) {
      passing[0] = line;
      passing[1] = since;
      return line;
    }
  }
  return null;
}

/* where bird i of a string is at a time (since: seconds from when the line is nearest), into out. fx, fz: the way it
   heads */
function place(line, string, i, bird, size, since, fx, fz, out) {
  const point = string.point + string.swing * sin(since * string.turn + string.phase),
    from = string.at[i] - point,
    off = Math.hypot(from, ROUND),
    along = off - ROUND,
    side = from / off,
    swings = 0.16 * sin(since * 0.031 + string.wave) + 0.14 * side * sin(since * 0.023 + 2 * string.wave),
    open = string.open * (1 + swings),
    drawn = STEP * size * (1 + 0.07 * sin(since * 0.05 - along * 0.16 + string.phase)),
    /* the waves: none at the point, three spans at the end of a long arm */
    high = size * string.deep * 3 * (1 - Math.exp(-along * 0.045)),
    wave = high * sin(along * 0.33 - since * 0.21 + string.wave + side * 1.3),
    own = bird.ph,
    lag = drawn * along * cos(open) + string.back * size + 0.45 * wave + 0.2 * size * sin(since * 0.17 + own * 2),
    lateral = drawn * from * sin(open) + string.aside * size + wave + 0.16 * size * sin(since * 0.21 + own),
    up =
      string.high * size +
      0.022 * along * size * sin(since * 0.043 + string.phase) +
      0.35 * wave +
      0.2 * size * sin(since * 0.33 + own * 3);
  out[0] = line.x + line.vx * since - fx * lag - fz * lateral;
  out[1] = line.y + 4 * sin(since * 0.017 + string.wave) + up;
  out[2] = line.z + line.vz * since - fz * lag + fx * lateral;
}

/* the birds of a group that passes over, at a time: each where it is, which way it heads and how fast it flies through
   the air (v), how it banks and beats. Gives how many are over: 0 between two lines, and else the first so many of the
   list. From three places a tenth of a second apart, as in fliers.js */
const P0 = [0, 0, 0],
  P1 = [0, 0, 0],
  P2 = [0, 0, 0],
  EPS = 0.1;
export function skein(group, def, time) {
  const line = lineAt(group.g.pass, time);
  if (!line) return 0;
  const since = passing[1],
    build = flyFrame(def),
    pace = Math.hypot(line.vx - line.wx, line.vz - line.wz),
    fx = (line.vx - line.wx) / pace,
    fz = (line.vz - line.wz) / pace;
  let k = 0;
  for (const string of stringsOf(line))
    for (let i = 0; i < string.at.length; i++) {
      const bird = group.list[k++];
      place(line, string, i, bird, def.span, since - EPS, fx, fz, P0);
      place(line, string, i, bird, def.span, since, fx, fz, P1);
      place(line, string, i, bird, def.span, since + EPS, fx, fz, P2);
      const vx = (P2[0] - P0[0]) / (2 * EPS) - line.wx,
        vy = (P2[1] - P0[1]) / (2 * EPS),
        vz = (P2[2] - P0[2]) / (2 * EPS) - line.wz,
        ax = (P2[0] - 2 * P1[0] + P0[0]) / (EPS * EPS),
        az = (P2[2] - 2 * P1[2] + P0[2]) / (EPS * EPS);
      bird.x = P1[0];
      bird.y = P1[1];
      bird.z = P1[2];
      bird.v = Math.hypot(vx, vz);
      bird.h = Math.atan2(vz, vx);
      bird.w = (vx * az - vz * ax) / (bird.v * bird.v);
      bird.pitch = Math.atan2(vy, bird.v);
      bird.ro = Math.max(-0.5, Math.min(0.5, Math.atan((vx * az - vz * ax) / bird.v / 9.8)));
      bird.cycle = time * build.hz * (0.97 + 0.06 * bird.r) + bird.ph;
      bird.am = 1;
    }
  return k;
}

/* how light a colour is; and the clear sky seen that way (skyBase in brush.js, without the glow round the sun) */
const lightness = colour => 0.3 * colour[0] + 0.55 * colour[1] + 0.15 * colour[2];
function skyThere(x, y, z) {
  const sky = LIGHT.sky,
    flat = Math.hypot(x, z) || 1,
    side = 0.5 + (0.5 * (x * SUNH[0] + z * SUNH[2])) / flat / (Math.hypot(SUNH[0], SUNH[2]) || 1),
    low = mix3(sky[0], sky[1], Math.max(side, 0) ** 1.6),
    middle = mix3(sky[2], sky[3], Math.max(side, 0) ** 1.3 * 0.9);
  return mix3(mix3(low, middle, smooth(0, 0.13, y)), sky[4], smooth(0.05, 0.5, y));
}
/* what a line keeps of its light: 1 where it is lighter than the sky behind it. From the one to the other quickly, for
   between them it is as light as the sky; one answer for the whole line, or it would come apart */
function dimOf(group, def, count) {
  const dark = lerp(DARK[0], DARK[1], smooth(0.5, 0.9, def.col[1]));
  if (def.col[1] < 0.6 || !count) return dark;
  let x = 0,
    y = 0,
    z = 0;
  for (let i = 0; i < count; i++) {
    x += group.list[i].x / count;
    y += group.list[i].y / count;
    z += group.list[i].z / count;
  }
  const dx = x - cam.x,
    dy = y - cam.y,
    dz = z - cam.z,
    far = Math.hypot(dx, dy, dz) || 1,
    own = lit(def.col, [-dx / far, 0.2, -dz / far], 1, y),
    paler = lightness(own) / Math.max(lightness(skyThere(dx / far, dy / far, dz / far)), 1e-4);
  return lerp(dark, 1.1, smooth(1.12, 1.3, paler));
}
/* painted: every bird in the thin layer, by how far off it is. seen: is this place in the picture (fauna.js) */
export const clearSkeins = () => (birdLayer.n = 0);
export function paintSkein(group, def, time, opacity, seen) {
  const count = skein(group, def, time),
    dim = dimOf(group, def, count);
  for (let i = 0; i < count; i++) {
    const bird = group.list[i],
      distance = Math.hypot(bird.x - cam.x, bird.y - cam.y, bird.z - cam.z);
    if (distance > SKEIN.GONE || !seen(bird, distance)) continue;
    bird.dim = dim;
    farBird(bird, def, time, opacity * (1 - smooth(SKEIN.DIM, SKEIN.GONE, distance)), distance);
  }
}
/* one bird far off against the sky, in thin paint: also the falcon at a murmuration (swarm.js), which in the paint of
   the birds near by was not there at all, its lines less than a pixel wide */
export function farBird(bird, def, time, opacity, distance) {
  bird.tilt = TILT;
  flier(birdLayer, birdLayer, opacity * lerp(1, BOLD, smooth(NEAR, FULL, distance)), startTime - 60, bird, def, time);
}
export const hangSkeins = () => {
  birdMesh.visible = birdLayer.n > 0;
  birdMesh.sync();
};
