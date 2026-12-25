// THE ICE COAST: what a shore of the Antarctic has besides its land and its plants (antarctic.js). Icebergs that lie
// aground off the shore, floes between them, a colony of penguins on the bare rock by the sea with the way they walk
// to the water, and seals that lie on the ice and the beach. All of it is fixed by the seed, by dice of its own;
// bergs.js paints the ice and icefolk.js the animals. How it was looked up: the nests of gentoos, Adélies and
// chinstraps lie some 0.7 to 1 m apart, on ground free of snow, in groups with bare ways between, and the birds tread
// fixed paths to the sea; colonies have some tens to many thousands of pairs. A berg that has calved from a shelf is
// flat on top with steep walls; one that has turned over is smooth, or worn to points; the ice that shows is about a
// tenth of it, and those near the shore stand on the bottom.
import {
  GRID, HALF, MAP, SEA, TAU, clamp, draw, eyeAt, fbm, gazeAt, groundAt, lerp, mkRng, normalAt, pick, smooth, stillRoom,
  trackAt
} from './world.js';
import {FAUNA} from './nature.js';
import {viewsOf} from './crowds.js';

/* how well a place shows on the loop of the eye, summed over a round: ahead, neither under the eye nor far off.
   views: [x, z, , look x, look z] */
export const worth = (views, x, z, near, far) =>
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
    const reach = r * 1.3,
      cell = MAP / (GRID - 1),
      from = at => clamp(Math.floor((at - reach + HALF) / cell), 0, GRID - 1),
      to = at => clamp(Math.ceil((at + reach + HALF) / cell), 0, GRID - 1);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - reach) continue;
    for (let j = from(z); j <= to(z); j++)
      for (let i = from(x); i <= to(x); i++) {
        const off = Math.hypot(i * cell - HALF - x, j * cell - HALF - z) / r,
          at = j * GRID + i;
        W.h[at] = Math.max(W.h[at], lerp(W.h[at], SEA - SHOAL, 1 - smooth(0.84, 1.2, off)));
      }
  }
}
/* how much of the foot of a berg lies at a place, 0 to 1: the bed is ice there (groundAlb in paint.js) */
export function bergFoot(W, x, z) {
  let most = 0;
  for (const berg of W.bergs || []) {
    const off = Math.hypot(berg.x - x, berg.z - z);
    if (off < berg.r * 1.4) most = Math.max(most, 1 - smooth(1, 1.3, off / berg.r));
  }
  return most;
}

/* THE SHAPE OF A FLOE, which the brush paints and everything that swims keeps clear of. No two are alike: a slab with some
   straight sides, longer than it is wide (slim), or, when small, a round pan that rubbed along others (pan); a larger one
   has broken into pieces, each with a height and a depth of its own. Where two were pressed together there is a ridge of
   blocks, a little above the ice and far more below it; where they drifted apart a crack.
   pieces: {corners: [x, z] round its edge, up: how high it stands over the water, deep: how far it goes down};
   ridges: {x, z, dx, dz (its direction), half: half its length, high, deep}; deep: the deepest of it all,
   with what bulges out of its underside (bulge: up to so many times as deep, LUMP in bergs.js) */
const SLAB = {
  slim: [0.5, 0.92], sides: [4, 6], pan: 0.18, panTo: 1.6, crack: [0.1, 0.55], ridged: 0.55, ridgeFrom: 2.6,
  deep: [0.45, 1.6], keel: [1.3, 2.7], sail: [0.35, 0.95], bulge: 1.45
};
/* the part of a polygon on one side of a line through (x, z), whose normal points to the side that is kept */
function partOf(corners, x, z, normalX, normalZ) {
  const side = ([cx, cz]) => (cx - x) * normalX + (cz - z) * normalZ,
    part = [];
  corners.forEach((corner, i) => {
    const next = corners[(i + 1) % corners.length],
      a = side(corner),
      b = side(next);
    if (a >= 0) part.push(corner);
    if (a * b < 0) part.push([0, 1].map(k => lerp(corner[k], next[k], a / (a - b))));
  });
  return part;
}
const middleOf = corners => [0, 1].map(k => corners.reduce((sum, corner) => sum + corner[k], 0) / corners.length);
const wideOf = corners => {
  const [x, z] = middleOf(corners);
  return corners.reduce((most, corner) => Math.max(most, Math.hypot(corner[0] - x, corner[1] - z)), 0);
};
function floeAt(W, x, z, r, own) {
  const R = mkRng(own + 77),
    turn = R() * TAU,
    pan = r < SLAB.panTo && R() < SLAB.pan,
    slim = pan ? lerp(0.82, 1, R()) : lerp(...SLAB.slim, R()),
    count = pan ? 10 : SLAB.sides[0] + Math.floor(R() * (SLAB.sides[1] - SLAB.sides[0] + 1)),
    thick = lerp(0.16, 0.42, Math.min(1, r / 6)),
    /* never so deep that it would lie on the bed */
    room = Math.max(0.25, (SEA - groundAt(W, x, z)) * 0.5),
    size = r * 0.94;
  const corners = Array.from({length: count}, (_, i) => {
    const angle = ((i + (pan ? 0.2 : 0.85) * (R() - 0.5)) / count) * TAU,
      out = size * lerp(pan ? 0.95 : 0.84, 1, R()),
      along = Math.cos(angle) * out,
      across = Math.sin(angle) * out * slim;
    return [x + Math.cos(turn) * along - Math.sin(turn) * across, z + Math.sin(turn) * along + Math.cos(turn) * across];
  });
  let parts = [corners];
  const ridges = [],
    cuts = r < 1.4 ? 0 : r < 3 ? (R() < 0.45 ? 1 : 0) : 1 + Math.floor(R() * Math.min(4, r / 2.4));
  for (let cut = 0; cut < cuts; cut++) {
    parts.sort((a, b) => wideOf(b) - wideOf(a));
    const largest = parts.shift(),
      [midX, midZ] = middleOf(largest),
      wide = wideOf(largest),
      bearing = R() * TAU,
      normalX = Math.cos(bearing),
      normalZ = Math.sin(bearing),
      off = (R() - 0.5) * wide * 0.7,
      lineX = midX + normalX * off,
      lineZ = midZ + normalZ * off,
      ridge = r > SLAB.ridgeFrom && R() < SLAB.ridged,
      apart = ridge ? 0 : lerp(...SLAB.crack, R()) / 2;
    for (const way of [1, -1]) {
      const part = partOf(largest, lineX, lineZ, normalX * way, normalZ * way);
      if (part.length > 2) parts.push(part.map(([cx, cz]) => [cx + normalX * way * apart, cz + normalZ * way * apart]));
    }
    if (!ridge) continue;
    /* as long as the line is inside the piece */
    const along = largest.map(([cx, cz], i) => {
      const [nextX, nextZ] = largest[(i + 1) % largest.length],
        a = (cx - lineX) * normalX + (cz - lineZ) * normalZ,
        b = (nextX - lineX) * normalX + (nextZ - lineZ) * normalZ,
        t = a / (a - b);
      return a * b < 0 ? -(lerp(cx, nextX, t) - lineX) * normalZ + (lerp(cz, nextZ, t) - lineZ) * normalX : null;
    }).filter(at => at !== null);
    if (along.length < 2) continue;
    const from = Math.min(...along),
      to = Math.max(...along);
    ridges.push({
      x: lineX - normalZ * (from + to) / 2, z: lineZ + normalX * (from + to) / 2, dx: -normalZ, dz: normalX,
      half: (to - from) / 2, high: lerp(...SLAB.sail, R()), deep: Math.min(room, lerp(...SLAB.keel, R()))
    });
  }
  const pieces = parts.map(part => ({
    corners: part, up: thick * lerp(0.65, 1.4, R()),
    deep: Math.min(room, lerp(...SLAB.deep, Math.min(1, r / 7)) * lerp(0.65, 1.35, R()))
  }));
  const deep = Math.max(...pieces.map(piece => piece.deep * SLAB.bulge + 0.1), ...ridges.map(ridge => ridge.deep + 0.1));
  return {x, z, r, own, thick, pieces, ridges, deep};
}
/* how high the ice stands at a place on a floe, where that lies at least so far (room) from the edge and the cracks; else null */
function iceAt(floe, x, z, room) {
  for (const {corners, up} of floe.pieces) {
    const [midX, midZ] = middleOf(corners);
    let within = 1e9;
    corners.forEach(([fromX, fromZ], i) => {
      const [toX, toZ] = corners[(i + 1) % corners.length],
        long = Math.hypot(toX - fromX, toZ - fromZ) || 1,
        side = (px, pz) => ((toX - fromX) * (pz - fromZ) - (toZ - fromZ) * (px - fromX)) / long;
      within = Math.min(within, side(x, z) * Math.sign(side(midX, midZ)));
    });
    if (within >= room) return SEA + up;
  }
  return null;
}
/* HOW DEEP THE ICE GOES over a place in the sea, in metres under the surface: 0 where the water is open, and rising
   gently toward a floe from a few metres off, so that what swims after it goes down in good time (LID.near) */
const LID = {near: 3.4, half: 240};
export const lidOf = (floes, x, z) => {
  let deep = 0;
  for (const floe of floes) {
    const off = Math.hypot(floe.x - x, floe.z - z) - floe.r;
    if (off < LID.near) deep = Math.max(deep, floe.deep * (1 - smooth(0.4, LID.near, off)));
  }
  return deep;
};
/* the same for the whole sea, a value to a metre: for the many that ask each frame (iceOver). Laid as soon as there are
   floes, and again when some have come or gone: who is given a place in the sea after that asks it too (roomAt in
   world.js) */
function layLid(W) {
  const n = LID.half * 2;
  W.lid = new Float32Array(n * n);
  for (const floe of W.floes) {
    const reach = Math.ceil(floe.r + LID.near);
    for (let j = Math.max(0, Math.floor(floe.z) - reach + LID.half); j <= Math.min(n - 1, Math.floor(floe.z) + reach + LID.half); j++)
      for (let i = Math.max(0, Math.floor(floe.x) - reach + LID.half); i <= Math.min(n - 1, Math.floor(floe.x) + reach + LID.half); i++)
        W.lid[j * n + i] = Math.max(W.lid[j * n + i], lidOf([floe], i - LID.half, j - LID.half));
  }
}
export function iceOver(W, x, z) {
  if (!W.lid) return 0;
  const n = LID.half * 2,
    atX = x + LID.half,
    atZ = z + LID.half,
    i = Math.floor(atX),
    j = Math.floor(atZ);
  if (i < 0 || j < 0 || i > n - 2 || j > n - 2) return 0;
  const at = j * n + i,
    u = atX - i;
  return lerp(lerp(W.lid[at], W.lid[at + 1], u), lerp(W.lid[at + n], W.lid[at + n + 1], u), atZ - j);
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
    const floe = floeAt(W, x, z, r, own);
    W.floes.push(floe);
    cells.set(key(x, z), [...(cells.get(key(x, z)) || []), floe]);
  }
  layLid(W);
}

export const thinned = W => viewsOf(W).filter((_, i) => i % 3 === 0);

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
  W.floes = W.floes.filter(floe => W.colony.swim.every(([sx, sz]) => Math.hypot(sx - floe.x, sz - floe.z) > floe.r + LANE));
  const kind = {key, def};
  W.fauna.push(kind);
  W.groups.push({
    species: kind, n: Math.min(COLONY.members, spots.length), air: false, x: main.x, z: main.z,
    rad: Math.min(main.a, 6), ph: 0, colony: W.colony
  });
}
/* where they swim they keep a lane open, so wide to both sides: they dive no deeper than a man's height there, and a floe
   goes as deep */
const LANE = 3;
/* THE ROUND THEY SWIM, from the end of the path out over deep water and back to it: places a metre or so apart, each with
   how deep it is there. The longest that has water enough all along, straight out or a little to one side */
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
        round.push([x, z, deep]);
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
        if (floe.r > HAUL.floe) places.push({x: floe.x, z: floe.z, r: floe.r * 0.75, floe});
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
        many = place.floe ? Math.min(draw(R, def.n), Math.floor(place.r / 1.6)) : draw(R, def.n);
      for (let tries = 0; tries < 120 && hauled.length < many; tries++) {
        const angle = R() * TAU,
          off = Math.sqrt(R()) * place.r,
          x = place.x + Math.cos(angle) * off,
          z = place.z + Math.sin(angle) * off,
          /* on a floe they lie whole on one piece of it, not over a crack */
          height = place.floe ? iceAt(place.floe, x, z, def.size * 0.55) - SEA : groundAt(W, x, z) - SEA;
        if (place.floe ? height < 0 : height < 0.3 || height > 2.4) continue;
        if (hauled.some(other => Math.hypot(other[0] - x, other[1] - z) < def.size * 0.75)) continue;
        /* nor in a stone */
        if (W.boulders.some(rock => Math.hypot(rock.x - x, rock.z - z) < rock.s + def.size * 0.5)) continue;
        hauled.push([x, z, SEA + height, R() * TAU, R()]);
      }
      if (!hauled.length) continue;
      left--;
      taken.push([place.x, place.z]);
      if (!W.fauna.includes(kind)) W.fauna.push(kind);
      W.groups.push({species: kind, n: hauled.length, air: false, x: place.x, z: place.z, rad: place.r, ph: 0, hauled});
    }
  }
}

/* THE GREAT BERGS IN THE OFFING: on the side where the sea is open (W.peaks.open) some flat ones, broken off an ice shelf,
   stand on the horizon, small with distance. So far out nothing swims or walks: they are there to be seen */
const OFFING = {from: 460, to: 1900, high: [16, 38], wide: [1.6, 5]};
export function offing(W) {
  W.offing = [];
  const {open} = W.peaks || {};
  if (!open || !W.biomeDef.offing) return;
  const R = mkRng(W.seed * 7433 + 11),
    count = draw(R, W.biomeDef.offing);
  for (let i = 0; i < count; i++) {
    const bearing = open.az + ((i + R()) / count * 2 - 1) * open.wide * 0.95,
      off = lerp(OFFING.from, OFFING.to, R() ** 0.8),
      h = lerp(...OFFING.high, R());
    W.offing.push({
      kind: R() < 0.75 ? 'table' : 'peak', x: Math.sin(bearing) * off, z: -Math.cos(bearing) * off,
      r: h * lerp(...OFFING.wide, R() ** 1.5), h, turn: R() * TAU, tilt: R() * 0.12, blue: 0, own: Math.floor(R() * 1e9)
    });
  }
}

/* WHAT A GLACIER HAS LET GO on a lake (growlers, of its region: how many, from and to): blocks of blue ice, few and
   small, blown together toward the lee shore. They stand clear of the way of the eye and of the birds on the water. deep: the
   water one needs, in shares of its height; knots: how many heaps they lie in, wide: how wide one is */
const GROWLER = {deep: 1.2, room: 8, knots: 3, wide: 42, kinds: {low: 0.7, peak: 1.7, dome: 0.7}, tries: 900};
export function growlers(W) {
  /* calved: where the glacier ends in the lake itself they are larger: how wide the widest is (half), and how few are so */
  const {growlers: range, calved: [widest, seldom] = [5.2, 2.2]} = W.biomeDef;
  if (!range || !W.lagoon || W.lagoon.key === 'clear' || W.ice > 50) return;
  const R = mkRng(W.seed * 7717 + 37),
    count = draw(R, range),
    lane = Array.from({length: 180}, (_, i) => trackAt(W, (i / 180) * TAU)),
    birds = W.groups.filter(group => group.species.def.form === 'swim'),
    depthAt = (x, z) => SEA - groundAt(W, x, z),
    knots = [];
  for (let i = 0; i < 400 && knots.length < GROWLER.knots; i++) {
    const x = (R() - 0.5) * MAP * 0.95,
      z = (R() - 0.5) * MAP * 0.95;
    /* a lake's lee: open water here, and the shore not far down the wind */
    if (depthAt(x, z) > 2.2 && [30, 55, 80].some(off => depthAt(x + W.wind.x * off, z + W.wind.z * off) < 0))
      knots.push([x, z]);
  }
  if (!knots.length) return;
  const laid = [];
  for (let i = 0; i < GROWLER.tries && laid.length < count; i++) {
    const [middleX, middleZ] = knots[Math.floor(R() ** 1.5 * knots.length)],
      far = GROWLER.wide * R() ** 0.7,
      angle = R() * TAU,
      x = middleX + Math.cos(angle) * far,
      z = middleZ + Math.sin(angle) * far,
      kind = pick(R, GROWLER.kinds),
      r = lerp(0.8, widest, R() ** seldom),
      h = r * {low: 0.42, peak: 0.95, dome: 0.6}[kind] * lerp(0.8, 1.2, R()),
      own = Math.floor(R() * 1e9),
      turn = R() * TAU,
      tilt = R() * 0.5,
      blue = 0.08 + 0.5 * R();
    if (depthAt(x, z) < Math.max(0.8, h * GROWLER.deep)) continue;
    if (lane.some(at => Math.hypot(at[0] - x, at[1] - z) < r + GROWLER.room)) continue;
    if (laid.some(other => Math.hypot(other.x - x, other.z - z) < other.r + r + 1.5)) continue;
    if (birds.some(group => Math.hypot(group.x - x, group.z - z) < Math.max(group.r, group.rad || 0) + r + 5)) continue;
    laid.push({kind, x, z, r, h, turn, tilt, blue, own});
  }
  W.offing.push(...laid);
}

/* WHERE THE EYE GOES DOWN THROUGH THE SURFACE and comes up again there is open water: no floe stands on its lens. room:
   metres kept clear, near: how close to the surface that counts. (A dive is not laid through a floe with a seal on it) */
const CROSSING = {room: 5, near: 3.2};
export function openWay(W) {
  if (!W.eye.dives || !W.floes) return;
  const seconds = 780,
    crossed = [];
  for (const [middle, wide] of W.eye.dives)
    for (let k = -Math.round(wide); k <= wide; k++) {
      const [x, z, high] = eyeAt(W, (W.eye.dir * (middle + k) * TAU) / seconds);
      if (Math.abs(high - SEA) < CROSSING.near) crossed.push([x, z]);
    }
  const open = floe => crossed.every(([x, z]) => Math.hypot(floe.x - x, floe.z - z) > floe.r + CROSSING.room);
  W.floes = W.floes.filter(open);
  /* and in between a roof: a field of floes over the way it swims and before it, with leads of open water through which
     the light falls (lid: how many, in antarctic.js) */
  const R = mkRng(W.seed * 7687 + 41);
  for (const way of W.reef.ways) {
    const middle = way.slice(Math.floor(way.length * 0.25), Math.ceil(way.length * 0.75));
    let left = W.reef.sea.lid || 0;
    for (let tries = 0; tries < 1500 && left > 0; tries++) {
      const [x, z, , toX, toZ] = middle[Math.floor(R() * middle.length)],
        ahead = lerp(-8, 46, R()),
        aside = (R() - 0.5) * 60,
        /* some great ones first, then smaller and smaller between them */
        r = lerp(1, tries < 40 ? 12 : 7, R() ** (tries < 40 ? 0.8 : 1.6)) * (tries < 200 ? 1 : 0.6),
        floe = {x: x + toX * ahead - toZ * aside, z: z + toZ * ahead + toX * aside, r};
      if (SEA - groundAt(W, floe.x, floe.z) < 2.2 || !open(floe)) continue;
      if (W.bergs.some(berg => Math.hypot(berg.x - floe.x, berg.z - floe.z) < berg.r * 1.12 + r)) continue;
      if (W.floes.some(other => Math.hypot(other.x - floe.x, other.z - floe.z) < (other.r + r) * 1.05)) continue;
      /* not over the water where those of the colony come and go */
      if (W.colony && W.colony.swim.some(([swimX, swimZ]) => Math.hypot(swimX - floe.x, swimZ - floe.z) < r + LANE)) continue;
      const laid = floeAt(W, floe.x, floe.z, r, Math.floor(R() * 1e9));
      /* nor where it would leave one that swims there too little water between the ice and the bed: the seals and
         the swarms off the shore were there first (reefLife in world.js) */
      if (W.groups.some(group => group.reef && !stillRoom(W, group, laid))) continue;
      W.floes.push(laid);
      left--;
    }
  }
  layLid(W);
}

/* PENGUINS AT THEIR HUNTING, where the eye swims (W.reef.ways): small parties that go round and round in a long loop
   before it, along the bed and under the floes, and up to the surface once in a round for a breath. Without them the eye
   would meet one only by luck. long, wide: half of the loop's length and breadth; off: how far before the eye its middle
   lies; shifts: how far along its way; from, to: how deep they go (never nearer the bed than above); parties: how many
   to a loop, birds: in each. They go under the ice, not through it: aside: how far a bird flies beside the loop at the
   most; below: how much deeper than the ice over it the loop lies; steep: how steeply it may go down to that.
   W.colony.hunts: {ring: places [x, y, z] all round, long: metres round, parties: [{at: where on the round, 0 to 1,
   birds, own}]} */
const HUNT = {
  shapes: [[30, 9.5, 13.5], [24, 8.5, 12.5], [18, 7.5, 11.5], [13, 6, 10]], shifts: [0, 9, -9, 18, -18],
  from: 2.4, to: 7, above: 1.3, least: 3.4, parties: [4, 5], birds: [4, 9], places: 180,
  aside: 2.2, below: 1.35, steep: 0.5
};
export function hunts(W) {
  if (W.colony && W.reef && W.reef.ways) layHunts(W);
  if (W.floes) layLid(W);
}
function layHunts(W) {
  const R = mkRng(W.seed * 7561 + 29);
  W.colony.hunts = [];
  for (const way of W.reef.ways) {
    const [midX, midZ, , toX, toZ] = way[way.length >> 1],
      count = draw(R, HUNT.parties),
      swing = R() * TAU,
      parties = Array.from({length: count}, (_, i) => ({
        at: (i + 0.5 * R()) / count, birds: draw(R, HUNT.birds), own: R()
      }));
    /* the largest loop that has water enough all round, and no berg in it; where the shore is near on one side it lies
       further along the way (shifts), or on the other side of the eye */
    const tries = HUNT.shapes.flatMap(([long, wide, off]) =>
      [1, -1].flatMap(side => HUNT.shifts.map(shift => [long, wide, off * side, shift])));
    for (const [long, wide, off, shift] of tries) {
      const ring = Array.from({length: HUNT.places}, (_, i) => {
        const angle = (i / HUNT.places) * TAU,
          ahead = off + Math.cos(angle) * wide * (1 + 0.16 * Math.sin(angle * 3 + swing)),
          along = Math.sin(angle) * long + shift;
        return [midX + toX * ahead - toZ * along, 0, midZ + toZ * ahead + toX * along];
      });
      const deep = ring.map(([x, , z]) => SEA - groundAt(W, x, z));
      if (deep.some(depth => depth < HUNT.least)) continue;
      if (ring.some(([x, , z]) => W.bergs.some(berg => Math.hypot(berg.x - x, berg.z - z) < berg.r * 1.34 + HUNT.aside))) continue;
      /* where they come up: the place furthest from ice, on the far side of the loop; and round it the water is open */
      let breath = 0,
        most = -1;
      ring.forEach(([x, , z], i) => {
        if (Math.cos((i / HUNT.places) * TAU) < 0.1) return;
        const clear = W.floes.reduce((least, floe) => Math.min(least, Math.hypot(floe.x - x, floe.z - z) - floe.r), 12);
        if (clear > most) [breath, most] = [i, clear];
      });
      const [breathX, , breathZ] = ring[breath],
        lain = W.groups.filter(group => group.hauled);
      W.floes = W.floes.filter(floe => {
        if (lain.some(({cx, cz}) => Math.hypot(cx - floe.x, cz - floe.z) < floe.r)) return true;
        if (Math.hypot(floe.x - breathX, floe.z - breathZ) < floe.r + 5.5) return false;
        /* nor any floe that leaves them no room over the bed */
        return ring.every(([x, , z], i) =>
          Math.hypot(floe.x - x, floe.z - z) > floe.r + LID.near || deep[i] - HUNT.above > floe.deep + HUNT.below + 0.3);
      });
      let depths = ring.map((_, i) => {
        const t = (i / HUNT.places) * TAU,
          fromBreath = Math.abs(((i - breath + HUNT.places * 1.5) % HUNT.places) - HUNT.places / 2) / HUNT.places,
          dives = lerp(HUNT.from, HUNT.to, 0.5 + 0.32 * Math.sin(t * 2 + swing) + 0.18 * Math.sin(t * 5 + swing * 2)),
          floor = Math.min(...[-6, -3, 0, 3, 6].map(k => deep[(i + k + HUNT.places) % HUNT.places])) - HUNT.above;
        return lerp(0.12, Math.min(dives, floor), smooth(0.012, 0.13, fromBreath));
      });
      for (let round = 0; round < 5; round++)
        depths = depths.map((depth, i) =>
          (depths[(i + HUNT.places - 1) % HUNT.places] + depth * 2 + depths[(i + 1) % HUNT.places]) / 4);
      /* and under the ice: how deep it must be there, coming down to it from both sides */
      const step = Math.hypot(ring[1][0] - ring[0][0], ring[1][2] - ring[0][2]),
        ice = ring.map(([x, , z], i) => {
          const [nextX, , nextZ] = ring[(i + 1) % HUNT.places],
            far = Math.hypot(nextX - x, nextZ - z) || 1,
            over = Math.max(...[-1, 0, 1].map(side =>
              lidOf(W.floes, x - ((nextZ - z) / far) * side * HUNT.aside, z + ((nextX - x) / far) * side * HUNT.aside)));
          return over > 0.02 ? over + HUNT.below : 0;
        });
      const under = ice.map((_, i) => {
        let least = 0;
        for (let k = -20; k <= 20; k++)
          least = Math.max(least, ice[(i + k + HUNT.places) % HUNT.places] - Math.max(0, Math.abs(k) - 1) * step * HUNT.steep);
        return least;
      });
      depths = depths.map((depth, i) => Math.max(depth, under[i]));
      for (let round = 0; round < 6; round++)
        depths = depths.map((depth, i) => Math.max(ice[i],
          (depths[(i + HUNT.places - 1) % HUNT.places] + depth * 2 + depths[(i + 1) % HUNT.places]) / 4));
      ring.forEach((place, i) => (place[1] = SEA - depths[i]));
      const round = ring.reduce((sum, at, i) => {
        const next = ring[(i + 1) % HUNT.places];
        return sum + Math.hypot(next[0] - at[0], next[1] - at[1], next[2] - at[2]);
      }, 0);
      W.colony.hunts.push({ring, long: round, parties});
      break;
    }
  }
}
