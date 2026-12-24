// THE BIRDS ON THE WATER, SPREAD OVER IT. Each kind looks for water by itself (animals in world.js), and in a world with
// one pond they all found the same one: on 2026-12-23 the owner showed 29 pelicans and 170 ducks in the middle of a pond
// of 80 metres, and in 300 seeds there were ponds with six times as many to the square metre. So once all are drawn
// they are laid out again, with dice of their own:
// - a piece of water holds as many birds as it has room for (ROOM). One group of each kind comes before a second of any; a
//   group that finds no room goes to other water near by that has it, or is smaller, or is not there;
// - each group has a part of the water to itself, and a kind that feeds in the shallows (FEEDS) lies along the edge, not
//   over the deep;
// - of the kinds that do so (LOAFS) a part of a group sits on the bank, by the water, where no grass or reed hides them
//   (group.bank: x, z, rad, n: how many of the group; swimmers.js, sit).
// Nothing else of the world changes with it.
import {GRID, MAP, SEA, TAU, browseAt, clamp, fbm, grownAt, hAt, lerp, mkRng, normalAt, trackAt} from './world.js';

/* metres from one height of the map to the next; asked for as it is needed, since world.js is still being read when this file is */
const cellSize = () => MAP / (GRID - 1),
  genusOf = def => def.latin.split(' ')[0];

/* FEEDS: how deep the water is at least where a kind swims, in metres, by its genus: what tips up or dabbles feeds in the
   shallows, just past the reeds; a pelican wades its bill through half a metre; what dives needs more. The others, and
   all in a frozen world, keep to DEEP */
const DEEP = 0.9,
  FEEDS = {
    Anas: 0.4, Spatula: 0.4, Mareca: 0.4, Aix: 0.4, Dendrocygna: 0.4, Tadorna: 0.4, Alopochen: 0.4, Fulica: 0.5, Cygnus: 0.5,
    Pelecanus: 0.6, Netta: 0.6, Aythya: 0.8
  };
export const swimsFrom = def => FEEDS[genusOf(def)] || DEEP;
/* who sits on the bank between meals. Not a loon or a grebe, whose legs hardly carry them on land, nor the ducks of the
   open sea */
const LOAFS = new Set([
  'Anas', 'Spatula', 'Mareca', 'Aix', 'Dendrocygna', 'Tadorna', 'Alopochen', 'Fulica', 'Cygnus', 'Pelecanus', 'Netta', 'Mergus'
]);

/* ROOM: the water one bird has, in square metres: a teal 56, a mallard 67, a pelican or a swan 159. wide: a group's
   round, as a share of the circle its birds have room in, and at the most; gap: metres between two groups; far: how
   much further from the way of the eye than it was a group may be laid; large: water of which one group takes no more
   than a third while other kinds wait */
const ROOM = {least: 40, bySize: 65, wide: 0.85, most: 24, gap: 3, far: 20, share: 1 / 3},
  roomFor = def => ROOM.least + ROOM.bySize * Math.pow(def.size, 1.5);
/* BANK: how high over the water they sit, from and to; often: how many of the groups that could have some there; share:
   of such a group, from and to; each: metres of bank a bird has, in shares of its size; reach: how far
   from the round of those that swim, in metres */
const BANK = {low: 0.06, high: 0.55, often: 0.8, share: [0.3, 0.65], each: 1.9, reach: 28};

/* where reeds stand: the same sum as in flora.js (sow), with a margin */
const reedy = (W, x, z) => fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52) - 0.02;
/* may a bird sit here? By the water, on bare and gentle ground, not in the reeds */
export function sitsAt(W, x, z) {
  const height = hAt(W, x, z) - SEA;
  return (
    height > BANK.low && height < BANK.high && normalAt(W, x, z)[1] > 0.96 && grownAt(W, x, z) < 0.5 &&
    !reedy(W, x, z)
  );
}

/* the pieces of water of a world, and which of them each cell of the map is in (-1: land) */
function waters(W) {
  const heights = W.h,
    at = new Int32Array(GRID * GRID).fill(-1),
    pieces = [];
  for (let first = 0; first < at.length; first++) {
    if (at[first] >= 0 || heights[first] >= SEA) continue;
    const piece = {cells: [first], groups: [], taken: 0, bank: null};
    at[first] = pieces.length;
    for (let k = 0; k < piece.cells.length; k++) {
      const cell = piece.cells[k],
        i = cell % GRID;
      for (const next of [i > 0 ? cell - 1 : -1, i < GRID - 1 ? cell + 1 : -1, cell - GRID, cell + GRID])
        if (next >= 0 && next < at.length && at[next] < 0 && heights[next] < SEA) {
          at[next] = pieces.length;
          piece.cells.push(next);
        }
    }
    pieces.push(piece);
  }
  return {at, pieces};
}
const placeOf = cell => [(cell % GRID) * cellSize() - MAP / 2, Math.floor(cell / GRID) * cellSize() - MAP / 2],
  cellAt = (x, z) =>
    clamp(Math.round((z + MAP / 2) / cellSize()), 0, GRID - 1) * GRID +
    clamp(Math.round((x + MAP / 2) / cellSize()), 0, GRID - 1);

export function spreadOut(W, groups) {
  const afloat = groups.filter(group => !group.air && group.species.def.form === 'swim' && !group.species.def.awash);
  if (!afloat.length) return;
  const R = mkRng(W.seed * 8887 + 29),
    {at, pieces} = waters(W),
    ice = W.ice ? W.ice + 0.35 : 0,
    deepFor = def => Math.max(swimsFrom(def), ice),
    /* water a kind may swim on, in square metres, and its cells: no further out than the animals of the world are */
    lim = MAP * 0.42,
    reach = (piece, deep) => {
      const known = (piece.reach = piece.reach || {});
      return (
        known[deep] ||
        (known[deep] = piece.cells.filter(cell => {
          const [x, z] = placeOf(cell);
          return W.h[cell] < SEA - deep && Math.abs(x) < lim && Math.abs(z) < lim;
        }))
      );
    },
    room = (piece, def) => reach(piece, deepFor(def)).length * cellSize() ** 2 - piece.taken,
    loop = Array.from({length: 90}, (_, i) => trackAt(W, (i / 90) * TAU)),
    fromLoop = (x, z) => Math.sqrt(loop.reduce((least, spot) => Math.min(least, (spot[0] - x) ** 2 + (spot[1] - z) ** 2), 1e9));
  /* one group of each kind first, then the second of each, and so on; the large kinds before the small, which find a
     place in what is left */
  const turn = new Map(),
    order = afloat
      .map((group, i) => {
        const nth = turn.get(group.species) || 0;
        turn.set(group.species, nth + 1);
        return {group, i, nth};
      })
      .sort((a, b) => a.nth - b.nth || b.group.species.def.size - a.group.species.def.size || a.i - b.i);
  const gone = new Set();
  for (const {group, nth} of order) {
    const def = group.species.def,
      each = roomFor(def),
      home = pieces[at[cellAt(group.x, group.z)]],
      limit = fromLoop(group.x, group.z) + ROOM.far,
      holds = piece => {
        const free = room(piece, def),
          whole = free + piece.taken;
        return Math.floor(Math.min(free, nth ? free : Math.max(whole * ROOM.share, each * def.n[0])) / each);
      },
      places = [home, ...pieces.filter(piece => piece !== home)].filter(piece => piece && holds(piece) >= def.n[0]);
    let laid = null;
    for (const piece of places) {
      const n = Math.min(group.n, holds(piece));
      laid = lay(W, group, n, piece, reach(piece, deepFor(def)), R, fromLoop, limit, piece === home);
      if (!laid) continue;
      piece.taken += n * each;
      piece.groups.push(group);
      Object.assign(group, laid);
      break;
    }
    if (!laid) gone.add(group);
  }
  for (let i = groups.length - 1; i >= 0; i--) if (gone.has(groups[i])) groups.splice(i, 1);
  W.fauna = W.fauna.filter(kind => kind.def.form !== 'swim' || groups.some(group => group.species === kind));
}

/* a place for n birds of this group on this water, clear of the others there; or null. cells: where the kind may swim;
   home: it is the water the group was on, so that the place it had is one of those it may have */
function lay(W, group, n, piece, cells, R, fromLoop, limit, home) {
  const def = group.species.def,
    rad = clamp(Math.sqrt((n * roomFor(def)) / Math.PI) * ROOM.wide, 4, ROOM.most),
    shallow = swimsFrom(def) < DEEP;
  let best = null,
    bestScore = -1e9;
  for (let tries = 0; tries < 60; tries++) {
    const [cornerX, cornerZ] = placeOf(cells[Math.floor(R() * cells.length)]),
      x = tries || !home ? cornerX + (R() - 0.5) * cellSize() : group.x,
      z = tries || !home ? cornerZ + (R() - 0.5) * cellSize() : group.z,
      off = fromLoop(x, z),
      depth = SEA - hAt(W, x, z);
    if (off > limit || depth < swimsFrom(def)) continue;
    let clear = 1e9;
    for (const other of piece.groups) clear = Math.min(clear, Math.hypot(other.x - x, other.z - z) - other.rad - rad);
    /* the circles of two groups may overlap a little on a small pond, their middles may not */
    if (clear < -rad * 0.8) continue;
    const score =
      Math.min(clear, ROOM.gap) * 0.5 - (shallow ? Math.max(0, depth - 1.2) * 1.5 : 0) - off * 0.03 + R() * 1.5;
    if (score > bestScore) {
      bestScore = score;
      best = {n, x, z, rad};
    }
  }
  if (!best) return null;
  if (LOAFS.has(genusOf(def)) && n > 1 && !W.ice && !W.snow && R() < BANK.often) {
    const bank = bankBy(W, best, Math.max(Math.min(2, n - 1), Math.round(n * lerp(...BANK.share, R()))), def, piece, R);
    if (bank) best.bank = bank;
  }
  return best;
}
/* where some of a group sit: the nearest bit of bank that has room for them, not where others sit already */
function bankBy(W, laid, n, def, piece, R) {
  const rad = Math.max(1.5, n * def.size * BANK.each * 0.5);
  let best = null,
    bestOff = laid.rad + BANK.reach;
  for (let tries = 0; tries < 400; tries++) {
    const bearing = R() * TAU,
      off = R() * bestOff,
      x = laid.x + Math.cos(bearing) * off,
      z = laid.z + Math.sin(bearing) * off;
    if (off >= bestOff || !sitsAt(W, x, z) || browseAt(W, x, z, 3)) continue;
    if (piece.groups.some(({bank}) => bank && Math.hypot(bank.x - x, bank.z - z) < bank.rad + rad + 1)) continue;
    /* nor behind reeds, that would hide them */
    let screened = false;
    for (let k = 0; k < 8 && !screened; k++)
      screened = reedy(W, x + Math.cos((k * TAU) / 8) * (rad + 5), z + Math.sin((k * TAU) / 8) * (rad + 5));
    if (screened) continue;
    let open = 0;
    for (let k = 0; k < 24; k++) {
      const angle = (k * TAU) / 24,
        ring = rad * (k & 1 ? 1 : 0.5);
      if (sitsAt(W, x + Math.cos(angle) * ring, z + Math.sin(angle) * ring)) open++;
    }
    if (open < 6) continue; /* a strip along the water is enough */
    best = {x, z, rad, n};
    bestOff = off;
  }
  return best;
}
