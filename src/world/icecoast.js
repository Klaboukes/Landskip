// THE ICE COAST: what a shore of the Antarctic has besides its land and its plants (antarctic.js). Icebergs that lie
// aground off the shore, floes between them, a colony of penguins on the bare rock by the sea with the way they walk
// to the water, and seals that lie on the ice and the beach. All of it is fixed by the seed, by dice of its own;
// bergs.js paints the ice and icefolk.js the animals. How it was looked up: the nests of gentoos, Adélies and
// chinstraps lie some 0.7 to 1 m apart, on ground free of snow, in groups with bare ways between, and the birds tread
// fixed paths to the sea; colonies have some tens to many thousands of pairs. A berg that has calved from a shelf is
// flat on top with steep walls; one that has turned over is smooth, or worn to points; the ice that shows is about a
// tenth of it, and those near the shore stand on the bottom.
import {
  GRID, HALF, MAP, SEA, TAU, clamp, draw, fbm, gazeAt, groundAt, lerp, mkRng, normalAt, pick, smooth, trackAt
} from './world.js';
import {FAUNA} from './nature.js';
import {viewsOf} from './crowds.js';

/* how well a place shows on the loop of the eye, summed over a round: ahead, neither under the eye nor far off.
   views: [x, z, , look x, look z] */
const worth = (views, x, z, near, far) =>
  views.reduce((sum, [eyeX, eyeZ, , lookX, lookZ]) => {
    const dx = x - eyeX,
      dz = z - eyeZ,
      length = Math.hypot(lookX - eyeX, lookZ - eyeZ) || 1,
      ahead = (dx * (lookX - eyeX) + dz * (lookZ - eyeZ)) / length,
      across = Math.abs(dx * (lookZ - eyeZ) - dz * (lookX - eyeX)) / length;
    return ahead < near || across > ahead * 0.7 ? sum : sum + smooth(near, near * 2, ahead) * smooth(far, far * 0.3, ahead);
  }, 0);

/* THE BERGS. x, z: its middle, r: half as wide as it is at the water, h: how high; kind: table, dome, peak or low
   (what is left of one); turn: which way it lies, tilt: how much higher one side stands; blue: old ice without air in
   it. room: metres between one and the way of the eye, and between two of them; before: so many of them stand where
   the eye has them before it longest, the best of tries places (near: no nearer than that before it); fjord: so many
   times deeper than elsewhere the water is, for the ice of old has dug this coast out; deep: how deep the water is
   where one lies at least, in shares of its height, and at the most. Under each the bed is raised to a shoal (SHOAL
   under the surface), which whales and seals keep off, and over which the water is pale, as it is over the foot of a
   berg */
const BERG = {room: 13, apart: 12, deep: [0.3, 2.2], far: 1.45, before: 6, tries: 700, near: 14, fjord: 2.2},
  SHOAL = 1.05,
  BERGS = {table: 1.2, dome: 1, peak: 1.2, low: 0.8};
export function iceberg(W) {
  const region = W.biomeDef;
  W.bergs = [];
  if (!region.bergs) return;
  const R = mkRng(W.seed * 6947 + 83),
    angles = Array.from({length: 180}, (_, i) => (i / 180) * TAU),
    lane = angles.map(angle => trackAt(W, angle)),
    views = angles.filter((_, i) => i % 4 === 0).map(angle => {
      const [lookX, lookZ] = gazeAt(W, angle),
        [x, z] = trackAt(W, angle);
      return [x, z, 0, lookX, lookZ];
    }),
    count = draw(R, region.bergs);
  /* one thrown somewhere, broad out to that many metres */
  const thrown = (broad, large) => {
    const kind = pick(R, BERGS),
      size = large ? 0.35 + 0.65 * R() : R() ** 1.7,
      berg = {
        kind, x: (R() - 0.5) * broad, z: (R() - 0.5) * broad,
        r: kind === 'table' ? lerp(13, 32, size) : kind === 'low' ? lerp(3, 9, size) : lerp(7, 21, size), h: 0,
        turn: R() * TAU, tilt: R() * 0.35, blue: R() < 0.16 ? 1 : 0, own: Math.floor(R() * 1e9)
      };
    berg.h = berg.r * {table: 0.42, dome: 0.5, peak: 0.95, low: 0.3}[kind] * lerp(0.75, 1.2, R());
    return berg;
  };
  const stands = berg => {
    if (lane.some(at => Math.hypot(at[0] - berg.x, at[1] - berg.z) < berg.r + BERG.room)) return false;
    for (let k = 0; k < 9; k++) {
      const angle = (k * TAU) / 8,
        reach = k < 8 ? berg.r : 0,
        depth = SEA - groundAt(W, berg.x + Math.cos(angle) * reach, berg.z + Math.sin(angle) * reach);
      if (depth < Math.max(1.3, Math.min(berg.h * BERG.deep[0], BERG.deep[1]))) return false;
    }
    return true;
  };
  const alone = berg =>
    W.bergs.every(other => Math.hypot(other.x - berg.x, other.z - berg.z) > other.r + berg.r + BERG.apart);
  /* deeper water, but at the edge of the map, where the ground goes on by another sum (groundAt) */
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const at = j * GRID + i,
        inside = Math.min(i, j, GRID - 1 - i, GRID - 1 - j);
      if (W.h[at] < SEA) W.h[at] = SEA + (W.h[at] - SEA) * lerp(1, BERG.fjord, smooth(1, 14, inside));
    }
  /* how large it stands before the eye, summed over the round */
  const looms = berg =>
    views.reduce((sum, [eyeX, eyeZ, , lookX, lookZ]) => {
      const dx = berg.x - eyeX,
        dz = berg.z - eyeZ,
        length = Math.hypot(lookX - eyeX, lookZ - eyeZ) || 1,
        ahead = (dx * (lookX - eyeX) + dz * (lookZ - eyeZ)) / length,
        across = Math.abs(dx * (lookZ - eyeZ) - dz * (lookX - eyeX)) / length;
      return ahead < BERG.near + berg.r || across > ahead * 0.6 ? sum : sum + smooth(0.08, 0.6, (2 * berg.r) / ahead);
    }, 0);
  const best = [];
  for (let i = 0; i < BERG.tries; i++) {
    const berg = thrown(MAP * 0.96, true);
    if (stands(berg)) best.push([looms(berg), berg]);
  }
  best.sort((a, b) => b[0] - a[0]);
  for (const [score, berg] of best) if (score > 0 && W.bergs.length < BERG.before && alone(berg)) W.bergs.push(berg);
  for (let tries = 0; tries < 900 && W.bergs.length < count; tries++) {
    const berg = thrown(MAP * BERG.far, false);
    if (alone(berg) && stands(berg)) W.bergs.push(berg);
  }
  /* the shoals: only on the map; further out nobody swims */
  for (const {x, z, r} of W.bergs) {
    const reach = r * 1.5,
      cell = MAP / (GRID - 1),
      from = at => clamp(Math.floor((at - reach + HALF) / cell), 0, GRID - 1),
      to = at => clamp(Math.ceil((at + reach + HALF) / cell), 0, GRID - 1);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - reach) continue;
    for (let j = from(z); j <= to(z); j++)
      for (let i = from(x); i <= to(x); i++) {
        const off = Math.hypot(i * cell - HALF - x, j * cell - HALF - z) / r,
          at = j * GRID + i;
        W.h[at] = Math.max(W.h[at], lerp(W.h[at], SEA - SHOAL, 1 - smooth(0.88, 1.5, off)));
      }
  }
}
/* how much of the foot of a berg lies at a place, 0 to 1: the bed is ice there (groundAlb in paint.js) */
export function bergFoot(W, x, z) {
  let most = 0;
  for (const berg of W.bergs || []) {
    const off = Math.hypot(berg.x - x, berg.z - z);
    if (off < berg.r * 1.5) most = Math.max(most, 1 - smooth(1, 1.45, off / berg.r));
  }
  return most;
}

/* THE FLOES: flat pieces of sea ice, in fields where the wind has driven them together, with open water between. r:
   half as wide; not in the way of a berg, nor aground on the beach */
const FLOE = {from: 0.7, to: 8.5, most: 230, brash: 1.5};
export function floes(W) {
  const region = W.biomeDef;
  W.floes = [];
  if (!region.floes) return;
  const R = mkRng(W.seed * 7043 + 19),
    more = (region.season[W.season] || {}).floes || 1,
    count = Math.round(draw(R, region.floes) * more),
    cells = new Map(),
    key = (x, z) => Math.floor(x / 20) * 1000 + Math.floor(z / 20);
  for (let tries = 0; tries < count * 14 && W.floes.length < count; tries++) {
    const x = (R() - 0.5) * 2 * FLOE.most,
      z = (R() - 0.5) * 2 * FLOE.most,
      r = lerp(FLOE.from, FLOE.to, R() ** 2.6),
      turn = R() * TAU,
      own = Math.floor(R() * 1e9),
      roll = R(),
      field = fbm(x * 0.013 + W.nz, z * 0.013 + W.nx, 3);
    if (roll > smooth(0.46, 0.62, field)) continue;
    if (SEA - groundAt(W, x, z) < 0.5 + r * 0.12) continue;
    if (W.bergs.some(berg => Math.hypot(berg.x - x, berg.z - z) < berg.r * 1.08 + r)) continue;
    let touches = false;
    for (let j = -1; j <= 1 && !touches; j++)
      for (let i = -1; i <= 1 && !touches; i++)
        touches = (cells.get(key(x + i * 20, z + j * 20)) || []).some(
          other => Math.hypot(other.x - x, other.z - z) < (other.r + r) * 1.04
        );
    if (touches) continue;
    const floe = {x, z, r, turn, own, thick: lerp(0.16, 0.42, Math.min(1, r / 6))};
    W.floes.push(floe);
    cells.set(key(x, z), [...(cells.get(key(x, z)) || []), floe]);
  }
}

const thinned = W => viewsOf(W).filter((_, i) => i % 3 === 0);

/* THE COLONY: on a low rise of bare ground by the sea, where the eye has it before it longest. low, high: how high
   over the water; level: how flat; sea: the furthest it may be to the water; members: so many of them the eye can be
   sent to. It is no even field of birds: it falls apart into breeding groups, some of a few nests and some of hundreds,
   with ragged edges and bare ways between. room: metres from one nest to the next where they lie closest; square: the
   open place where the path to the sea begins; tries: how often a group and a nest look for a place.
   groups: {x, z, a, b (half its length and breadth), cos, sin}; spots: [x, z, which way it faces, 0 to 1 (its own),
   what it is (SPOT), and the way it strolls: places, or null]; path: the way to the water, as places a metre apart,
   from the square to where the water is a metre deep; swim: the round they swim from there, back to the same place;
   walkers: how many are on the way or in the water */
const COLONY = {
  low: 1, high: 12, level: 0.94, sea: 62, room: 0.66, members: 36, deep: 1.05, step: 7, least: 90, square: 3.6,
  tries: 500, darts: 26
};
/* one on its nest, one that stands at its nest, the mate beside it, and one that idles about */
export const SPOT = {nest: 0, stands: 1, mate: 2, idle: 3};
/* how far out in a group a place lies: 0 its middle, 1 its edge, which the ragged noise bends in and out */
const outIn = (group, x, z, ragged) => {
  const dx = x - group.x,
    dz = z - group.z;
  return Math.hypot((dx * group.cos + dz * group.sin) / group.a, (dz * group.cos - dx * group.sin) / group.b) + ragged;
};
const raggedAt = (W, x, z) => (fbm(x * 0.21 + W.nx, z * 0.21 + W.nz, 2) - 0.5) * 1.5;
/* places that are taken, in cells of a metre: is any nearer than so much (up to two metres)? */
function places() {
  const cells = new Map(),
    cell = (i, j) => i * 4096 + j;
  return {
    add(x, z) {
      const at = cell(Math.floor(x), Math.floor(z));
      if (cells.has(at)) cells.get(at).push(x, z);
      else cells.set(at, [x, z]);
    },
    near(x, z, room) {
      const wide = Math.ceil(room);
      for (let j = -wide; j <= wide; j++)
        for (let i = -wide; i <= wide; i++) {
          const there = cells.get(cell(Math.floor(x) + i, Math.floor(z) + j));
          if (there) for (let k = 0; k < there.length; k += 2)
            if (Math.hypot(there[k] - x, there[k + 1] - z) < room) return true;
        }
      return false;
    }
  };
}
export function colony(W) {
  const region = W.biomeDef;
  W.colony = null;
  if (!region.colony) return;
  const R = mkRng(W.seed * 7121 + 37),
    key = pick(R, region.colony),
    def = FAUNA[key],
    n = draw(R, def.n),
    radius = COLONY.room * Math.sqrt(n / Math.PI) * 1.7,
    views = thinned(W),
    fits = (x, z) => {
      const height = groundAt(W, x, z) - SEA;
      return height > COLONY.low && height < COLONY.high && normalAt(W, x, z)[1] > COLONY.level;
    },
    /* the nearest water deep enough to go under, straight on */
    toWater = (x, z) => {
      for (let off = 6; off < COLONY.sea; off += 2)
        for (let k = 0; k < 24; k++) {
          const angle = (k / 24) * TAU,
            endX = x + Math.cos(angle) * off,
            endZ = z + Math.sin(angle) * off;
          if (groundAt(W, endX, endZ) < SEA - COLONY.deep) return [angle, off];
        }
      return null;
    };
  let best = null;
  const limit = MAP * 0.42;
  for (let x = -limit; x <= limit; x += COLONY.step)
    for (let z = -limit; z <= limit; z += COLONY.step) {
      if (!fits(x, z)) continue;
      let good = 0;
      for (let k = 0; k < 16; k++) {
        const angle = (k / 8) * TAU,
          off = radius * (k < 8 ? 0.45 : 0.85);
        if (fits(x + Math.cos(angle) * off, z + Math.sin(angle) * off)) good++;
      }
      if (good < 9) continue;
      const score = worth(views, x, z, 9, 120) * (0.4 + (0.6 * good) / 16);
      if (score > 1.2 && (!best || score > best.score)) {
        const water = toWater(x, z);
        if (water) best = {x, z, score, water};
      }
    }
  if (!best) return;
  const {x, z, water: [angle, off]} = best,
    path = [],
    bow = (R() - 0.5) * 0.35;
  for (let at = 0; at <= off + 1; at++) {
    const aside = Math.sin((at / off) * Math.PI) * off * bow;
    path.push([x + Math.cos(angle) * at - Math.sin(angle) * aside, z + Math.sin(angle) * at + Math.cos(angle) * aside]);
  }
  /* neither on the path nor on the square before it */
  const open = (atX, atZ) =>
      fits(atX, atZ) && Math.hypot(atX - x, atZ - z) > COLONY.square &&
      path.every(([wayX, wayZ]) => Math.hypot(atX - wayX, atZ - wayZ) > 1.15),
    groups = breedingGroups(R, n, radius, x, z, open),
    taken = places(),
    spots = [];
  for (const group of groups) nests(W, R, group, open, taken, spots);
  if (spots.length < COLONY.least) return;
  idlers(R, groups, path, fits, taken, spots, Math.round(spots.length * lerp(0.14, 0.24, R())));
  /* the eye is sent to the largest group, and to those in the middle of it */
  const main = groups[0];
  spots.sort((a, b) => Math.hypot(a[0] - main.x, a[1] - main.z) - Math.hypot(b[0] - main.x, b[1] - main.z));
  const r = spots.reduce((most, spot) => Math.max(most, Math.hypot(spot[0] - x, spot[1] - z)), 0) + 2;
  W.colony = {
    x, z, r, groups, spots, path, swim: swimRound(W, path), square: COLONY.square,
    walkers: Math.round(spots.length * lerp(0.08, 0.13, R())),
    chicks: W.season === 'summer'
  };
  const kind = {key, def};
  W.fauna.push(kind);
  W.groups.push({
    species: kind, n: Math.min(COLONY.members, spots.length), air: false, x: main.x, z: main.z,
    rad: Math.min(main.a, 6), ph: 0, colony: W.colony
  });
}
/* THE ROUND THEY SWIM, from the end of the path out over deep water and back to it: places a metre or so apart, each with
   how deep it is there and whether ice lies over it. The longest that has water enough all along, straight out or a
   little to one side */
function swimRound(W, path) {
  const [endX, endZ] = path[path.length - 1],
    [beforeX, beforeZ] = path[path.length - 3],
    out = Math.atan2(endZ - beforeZ, endX - beforeX);
  let best = null;
  for (const long of [40, 32, 25, 18, 12])
    for (const aside of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
      const round = [],
        n = Math.round(long * 2.3),
        wide = long * 0.3 + 1.5;
      let shallow = 0;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          far = long * Math.sin(Math.PI * t),
          side = wide * Math.sin(TAU * t) * Math.sin(Math.PI * t),
          bearing = out + aside * smooth(0, 0.5 * long, far),
          x = endX + Math.cos(bearing) * far - Math.sin(bearing) * side,
          z = endZ + Math.sin(bearing) * far + Math.cos(bearing) * side,
          deep = SEA - groundAt(W, x, z);
        if (deep < 0.85) shallow++;
        round.push([x, z, deep, W.floes.some(floe => Math.hypot(floe.x - x, floe.z - z) < floe.r + 1.6)]);
      }
      if (!shallow) return round;
      if (!best || shallow / n < best.share) best = {round, share: shallow / n};
    }
  return best.round;
}
/* the groups: the first is large, the others of any size, most of them small; near the middle first, then further out */
function breedingGroups(R, n, radius, x, z, open) {
  const groups = [];
  let left = n;
  for (let i = 0; i < COLONY.tries && left > 0; i++) {
    const size = Math.min(left, groups.length ? 5 + 9 * R() + 0.28 * n * R() ** 2.8 : n * lerp(0.2, 0.32, R())),
      round = COLONY.room * Math.sqrt(size / Math.PI) * 1.45,
      long = Math.sqrt(lerp(1, 2.6, R())),
      turn = R() * TAU,
      bearing = R() * TAU,
      off = COLONY.square + round * 0.7 + radius * 1.5 * Math.sqrt(R()) * (0.12 + (0.88 * i) / COLONY.tries),
      group = {
        x: x + Math.cos(bearing) * off, z: z + Math.sin(bearing) * off, a: round * long, b: round / long,
        cos: Math.cos(turn), sin: Math.sin(turn), round, size: Math.round(size), faces: R() * TAU
      },
      way = lerp(0.2, 3.4, R());
    if (!open(group.x, group.z)) continue;
    if (groups.some(other => Math.hypot(other.x - group.x, other.z - group.z) < other.round + round + way)) continue;
    groups.push(group);
    left -= size;
  }
  return groups;
}
/* the nests of one group, thrown down one by one where there is room: closer here, further apart there, thinner to the
   edge. By one in four stands the mate */
function nests(W, R, group, open, taken, spots) {
  const reach = group.a * 1.4;
  let left = group.size;
  for (let i = 0; i < group.size * COLONY.darts && left > 0; i++) {
    const x = group.x + (R() - 0.5) * 2 * reach,
      z = group.z + (R() - 0.5) * 2 * reach,
      out = outIn(group, x, z, raggedAt(W, x, z));
    if (out > 1) continue;
    const loose = smooth(0.38, 0.68, fbm(x * 0.33 + W.nz, z * 0.33 + W.nx, 2)),
      room = COLONY.room * lerp(0.92, 1.9, loose) * (1 + 0.5 * smooth(0.65, 1, out));
    if (taken.near(x, z, room) || !open(x, z)) continue;
    const faces = group.faces + (R() + R() - 1) * 2.6;
    taken.add(x, z);
    spots.push([x, z, faces, R(), R() < 0.72 ? SPOT.nest : SPOT.stands, null]);
    left--;
    if (R() > 0.26) continue;
    const bearing = R() * TAU,
      mateX = x + Math.cos(bearing) * 0.46,
      mateZ = z + Math.sin(bearing) * 0.46;
    if (taken.near(mateX, mateZ, 0.44)) continue;
    taken.add(mateX, mateZ);
    spots.push([mateX, mateZ, bearing + Math.PI + (R() - 0.5), R(), SPOT.mate, null]);
  }
}
/* THOSE THAT IDLE stand in knots of one to nine at the edge of a group or by the path, and most of them stroll from
   place to place there and back, where no nest is in the way */
function idlers(R, groups, path, fits, taken, spots, many) {
  const clear = (fromX, fromZ, toX, toZ) => {
    const steps = Math.ceil(Math.hypot(toX - fromX, toZ - fromZ) / 0.3);
    for (let i = 1; i <= steps; i++) {
      const atX = lerp(fromX, toX, i / steps),
        atZ = lerp(fromZ, toZ, i / steps);
      if (!fits(atX, atZ) || taken.near(atX, atZ, 0.42)) return false;
    }
    return true;
  };
  const idle = [];
  for (let tries = 0; tries < 900 && idle.length < many; tries++) {
    const byPath = R() < 0.25,
      group = groups[Math.floor(R() * groups.length)],
      [wayX, wayZ] = path[Math.floor(R() * path.length * 0.6)],
      bearing = R() * TAU,
      off = byPath ? lerp(1.6, 4, R()) : lerp(1.05, 1.6, R()),
      x = byPath ? wayX + Math.cos(bearing) * off : group.x + Math.cos(bearing) * off * group.a,
      z = byPath ? wayZ + Math.sin(bearing) * off : group.z + Math.sin(bearing) * off * group.b,
      knot = 1 + Math.floor(9 * R() ** 1.8),
      wide = 0.35 * Math.sqrt(knot) + 0.3;
    for (let i = 0; i < knot * 2 && idle.length < many; i++) {
      const angle = R() * TAU,
        from = wide * Math.sqrt(R()) * 1.5,
        atX = x + Math.cos(angle) * from,
        atZ = z + Math.sin(angle) * from;
      if (taken.near(atX, atZ, 0.5) || !fits(atX, atZ)) continue;
      if (path.some(([onX, onZ]) => Math.hypot(onX - atX, onZ - atZ) < 1.1)) continue;
      taken.add(atX, atZ);
      idle.push([atX, atZ, R() * TAU, R(), SPOT.idle, null]);
    }
  }
  for (const spot of idle) {
    spots.push(spot);
    if (R() < 0.25) continue;
    const way = [[spot[0], spot[1]]],
      hops = 1 + Math.floor(R() * 4);
    for (let tries = 0; tries < 24 && way.length <= hops; tries++) {
      const [fromX, fromZ] = way[way.length - 1],
        bearing = R() * TAU,
        off = lerp(0.9, 6, R() ** 1.5),
        toX = fromX + Math.cos(bearing) * off,
        toZ = fromZ + Math.sin(bearing) * off,
        /* past its own place and those it stops at, which are taken by itself */
        startX = fromX + Math.cos(bearing) * 0.45,
        startZ = fromZ + Math.sin(bearing) * 0.45;
      if (!clear(startX, startZ, toX, toZ)) continue;
      taken.add(toX, toZ);
      way.push([toX, toZ]);
    }
    if (way.length > 1) spot[5] = way;
  }
}
/* how much of the ground at a place is trodden and stained by the colony, 0 to 1: most under the groups, less where
   they go about between */
export function guanoAt(W, x, z) {
  if (!W.colony) return 0;
  const {x: midX, z: midZ, r, path, groups} = W.colony,
    far = Math.hypot(x - midX, z - midZ);
  if (far > r + 70) return 0;
  const ragged = raggedAt(W, x, z);
  let inside = 0.42 * (1 - smooth(0.55, 1.05, far / r + ragged * 0.35)),
    lane = 1e9;
  if (far < r + 6)
    for (const group of groups) inside = Math.max(inside, 1 - smooth(0.8, 1.55, outIn(group, x, z, ragged)));
  for (let i = 0; i < path.length; i += 2) lane = Math.min(lane, Math.hypot(path[i][0] - x, path[i][1] - z));
  return Math.max(inside, 0.75 * (1 - smooth(0.7, 2.2, lane)));
}

/* THE SEALS that lie out of the water: crabeaters on a floe, Weddell seals on the beach or on the snow just above it.
   One to three groups, where the eye comes past, well away from the penguins' path. hauled: [x, z, how high, which
   way it lies, its own] */
const HAUL = {floe: 3.4, near: 7, far: 95, step: 5, clear: 14};
export function haulOut(W) {
  const region = W.biomeDef;
  if (!region.floes) return;
  const R = mkRng(W.seed * 7211 + 5),
    views = thinned(W),
    taken = W.colony ? W.colony.path.map(([x, z]) => [x, z]) : [],
    clear = (x, z) =>
      taken.every(([otherX, otherZ]) => Math.hypot(otherX - x, otherZ - z) > HAUL.clear) &&
      !(W.colony && Math.hypot(W.colony.x - x, W.colony.z - z) < W.colony.r + HAUL.clear);
  for (const key of region.fauna.filter(name => FAUNA[name].laid === 'haul')) {
    const def = FAUNA[key],
      places = [];
    if (def.on === 'floe') {
      for (const floe of W.floes)
        if (floe.r > HAUL.floe) places.push({x: floe.x, z: floe.z, r: floe.r * 0.55, y: SEA + floe.thick, floe});
    } else
      for (let x = -HALF * 0.8; x < HALF * 0.8; x += HAUL.step)
        for (let z = -HALF * 0.8; z < HALF * 0.8; z += HAUL.step) {
          const height = groundAt(W, x, z) - SEA;
          if (height > 0.35 && height < 1.8 && normalAt(W, x, z)[1] > 0.975) places.push({x, z, r: 5});
        }
    for (const place of places) place.score = worth(views, place.x, place.z, HAUL.near, HAUL.far);
    places.sort((a, b) => b.score - a.score);
    let left = R() < 0.75 ? 2 : 1;
    const kind = {key, def};
    for (const place of places) {
      if (!left || place.score < 0.8) break;
      if (!clear(place.x, place.z)) continue;
      const hauled = [],
        many = place.floe ? Math.min(draw(R, def.n), Math.floor(place.r / 1.1)) : draw(R, def.n);
      for (let tries = 0; tries < 60 && hauled.length < many; tries++) {
        const angle = R() * TAU,
          off = Math.sqrt(R()) * place.r,
          x = place.x + Math.cos(angle) * off,
          z = place.z + Math.sin(angle) * off,
          height = groundAt(W, x, z) - SEA;
        if (!place.floe && (height < 0.3 || height > 2.4)) continue;
        if (hauled.some(other => Math.hypot(other[0] - x, other[1] - z) < def.size * 0.75)) continue;
        hauled.push([x, z, place.floe ? place.y : SEA + height, R() * TAU, R()]);
      }
      if (!hauled.length) continue;
      left--;
      taken.push([place.x, place.z]);
      if (!W.fauna.includes(kind)) W.fauna.push(kind);
      W.groups.push({species: kind, n: hauled.length, air: false, x: place.x, z: place.z, rad: place.r, ph: 0, hauled});
    }
  }
}
