// WHAT STANDS ON BARE LAND, AND WHERE. A desert is mostly empty, and sown evenly over it the little that grows there gives
// the eye nothing to hold. So here it is set near the loop the eye goes, as a painter would set it: plants in groups (near,
// of a region), its grass in drifts (driftAt), and heaps of dark blocks (blocks). By dice of its own, so that nothing else
// of the world changes. A region that names none of these words (nature.js) has none of it.
import {TAU, SEA, HALF, clamp, smooth, lerp, mkRng, fbm} from './world.js';

/* WHERE THE GRASS STANDS on land that is mostly bare (drifts, of a region: 1): 0 to 1. In long loose drifts drawn out along
   the wind; in shallow runnels, thin lines that wander, where what little rain there is runs off; and thick along the foot
   of a dune, where the sand keeps the water. Read for every tuft and for every stroke of the ground, which has its colour
   (paint.js), so that the drift goes on past where its tufts are painted one by one */
export function driftAt(W, x, z) {
  const wind = W.wind || {x: 1, z: 0},
    along = x * wind.x + z * wind.z,
    across = z * wind.x - x * wind.z,
    drift = smooth(0.5, 0.6, fbm(along * 0.011 + W.nx * 1.7, across * 0.034 + W.nz * 1.1, 3)),
    line = Math.abs(fbm(x * 0.0085 + W.nz * 1.3, z * 0.0085 + W.nx * 0.9, 2) - 0.5),
    runnel = 1 - smooth(0.008, 0.03, line);
  let foot = 0;
  if (W.dunes) {
    const sand = W.dunes.at(x, z);
    if (sand > 0) foot = smooth(0, 0.7, sand) * (1 - smooth(3, 8, sand));
  }
  return clamp(Math.max(drift * 0.9, runnel, foot * (0.35 + 0.65 * smooth(0.36, 0.52, fbm(x * 0.05, z * 0.05, 2)))) + 0.035, 0, 1);
}

/* THE STONY PART OF A GRAVEL PLAIN, 0 to 1: a pavement of dark pebbles, close as tiles, which ends within a few steps
   where the pale gravel begins (ground.pave, its colour) */
export function paved(W, x, z) {
  const wide = fbm((x + W.nz) * 0.016 + 3, (z + W.nx) * 0.016 + 5, 3);
  return smooth(0.525, 0.56, wide);
}

/* a place by the loop of the eye: how far along it, and how far in from it (out, below 0): the eye looks in over the land
   more than out. trackAt, offLoop: of world.js */
function byLoop(R, near, far, loopAt, W, inward = 0.72) {
  const angle = R() * TAU,
    [, , radius] = loopAt(angle),
    off = lerp(near, far, Math.pow(R(), 0.8)) * (R() < inward ? 1 : -1),
    from = Math.max(radius - off, 6);
  return [W.mid[0] + Math.cos(angle) * from, W.mid[1] + Math.sin(angle) * from];
}

/* THE PLANTS SET NEAR THE EYE (near, of a region, by the shape of its land): rows of {key, groups: how many, n: how many in
   one [least, most], wide: how far a group goes, room: how far apart two stand, from, to: how far from the loop, high: 1
   where it stands on the crest of the land, against the sky, low: 1
   where the eye comes down (dips, in world.js), and rather on the side it looks to}. Gives [{key, x, z, s, r}] */
export function nearPlants(W, rows, {loopAt, offLoop, groundAt, normalAt, lowAt}) {
  const R = mkRng(W.seed * 6151 + 41),
    set = [];
  for (const {key, groups, n, wide, room, from = 12, to = 46, high = 0, low = 0} of rows)
    for (let g = 0, many = Math.round(lerp(groups[0], groups[1], R())); g < many; g++) {
      let place = null;
      /* of some places by the loop the best: for one that stands on the crest the highest over the land round it */
      for (let k = 0, best = -1e9; k < (low ? 40 : high ? 9 : 3); k++) {
        const [x, z] = byLoop(R, from, to, loopAt, W, low ? 0.86 : 0.72);
        if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 12 || (W.dunes && W.dunes.bareAt(x, z) > 0.4)) continue;
        const here = groundAt(x, z),
          over = here - (groundAt(x + 26, z) + groundAt(x - 26, z) + groundAt(x, z + 26) + groundAt(x, z - 26)) / 4,
          crowd = set.reduce((least, plant) => Math.min(least, Math.hypot(plant.x - x, plant.z - z)), 60),
          worth = (high ? over * 3 : 0) + (low ? lowAt(x, z) * 9 : 0) + crowd * 0.12;
        if (worth > best) [best, place] = [worth, [x, z]];
      }
      if (!place) continue;
      const own = set.length,
        count = Math.round(lerp(n[0], n[1], R())),
        way = R() * TAU;
      for (let tries = 0; tries < count * 14 && set.length < own + count; tries++) {
        /* drawn out one way, and thinning out from its middle */
        const angle = R() * TAU,
          out = wide * Math.pow(R(), 0.7),
          a = Math.cos(angle) * out,
          b = Math.sin(angle) * out * 0.55,
          x = place[0] + Math.cos(way) * a - Math.sin(way) * b,
          z = place[1] + Math.sin(way) * a + Math.cos(way) * b;
        if (offLoop(x, z) < 7 || groundAt(x, z) < SEA + 1 || normalAt(x, z)[1] < 0.88) continue;
        if (W.dunes && W.dunes.bareAt(x, z) > 0.45) continue;
        if (set.some(plant => Math.hypot(plant.x - x, plant.z - z) < room)) continue;
        /* one of them is old and large, and the young ones stand about it */
        set.push({key, x, z, s: set.length === own ? lerp(1.02, 1.18, R()) : lerp(0.6, 1.02, R()), r: R()});
      }
    }
  return set;
}

/* ROUNDED STONES ALONG A SHORE (shoreStones, of a region: {bay: how many heaps}): granite that the sea has worn, in heaps
   half in the water and half on the sand, great ones leaning together with small ones about them, none in the way of the eye.
   Gives stones as W.boulders has them, with granite: painted as such (flora.js), tall: 0 a low back, 1 on its end */
export function shoreStones(W, heaps, {offLoop, groundAt}) {
  const R = mkRng(W.seed * 9473 + 31),
    stones = [],
    lay = (x, z, s) => {
      const y = groundAt(x, z);
      if (offLoop(x, z) < 8 + s || y < SEA - 1.3 || y > SEA + 2.2) return;
      if (stones.some(stone => Math.hypot(stone.x - x, stone.z - z) < (stone.s + s) * 0.46)) return;
      stones.push({x, z, y, s, r: R(), tall: R(), granite: 1});
    };
  for (let tries = 0, made = 0; tries < heaps * 160 && made < heaps; tries++) {
    const x = (R() - 0.5) * HALF * 1.9,
      z = (R() - 0.5) * HALF * 1.9,
      height = groundAt(x, z) - SEA,
      off = offLoop(x, z);
    /* most of them where the eye comes by */
    if (height < -0.5 || height > 1 || off < 12 || (off > 60 && R() < 0.8)) continue;
    if (stones.some(stone => stone.first && Math.hypot(stone.x - x, stone.z - z) < 17)) continue;
    const before = stones.length,
      size = lerp(2.4, 5, R());
    lay(x, z, size);
    if (stones.length === before) continue;
    made++;
    stones[before].first = 1;
    for (let k = 0, many = 5 + Math.floor(R() * 7); k < many; k++) {
      const angle = R() * TAU,
        out = size * lerp(0.6, 2.6, R());
      lay(x + Math.cos(angle) * out, z + Math.sin(angle) * out, size * lerp(0.16, 0.75, R() * R()));
    }
  }
  return stones;
}
/* HEAPS OF BLOCKS (blocks, of a region: {of: how many heaps by the shape of the land}): dark stone that broke along its
   joints where it lay. A heap is a crest of large blocks with others piled on them, and small ones that rolled off, down the
   slope. Gives stones as W.boulders has them, with up: how high a block lies on the others */
export function blockHeaps(W, heaps, {loopAt, offLoop, groundAt}) {
  const R = mkRng(W.seed * 8887 + 29),
    blocks = [];
  for (let tries = 0, made = 0; tries < heaps * 8 && made < heaps; tries++) {
    /* half of them by the way of the eye, the others anywhere */
    const [x, z] = made < heaps * 0.5 ? byLoop(R, 15, 60, loopAt, W) : [(R() - 0.5) * HALF * 1.85, (R() - 0.5) * HALF * 1.85],
      way = R() * TAU,
      size = lerp(1.2, 3, R() * R()),
      long = size * lerp(1.1, 2.4, R()),
      many = 5 + Math.floor(R() * 5);
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 8 || offLoop(x, z) < 11 || groundAt(x, z) < SEA + 1) continue;
    if (blocks.some(block => block.first && Math.hypot(block.x - x, block.z - z) < 24)) continue;
    made++;
    const lay = (along, across, s, up, first = 0) => {
      const px = x + Math.cos(way) * along - Math.sin(way) * across,
        pz = z + Math.sin(way) * along + Math.cos(way) * across;
      if (offLoop(px, pz) > 7) blocks.push({x: px, z: pz, y: groundAt(px, pz) + up, s, r: R(), up, first});
    };
    for (let k = 0; k < many; k++) {
      const share = many > 1 ? k / (many - 1) - 0.5 : 0,
        /* no two alike: one or two great ones, and those that fill in between */
        s = size * lerp(1.15, 0.55, Math.abs(share) * 2) * lerp(0.5, 1.2, R());
      lay((share * 2 + (R() - 0.5) * 0.4) * long, (R() - 0.5) * size * 1.7, s, 0, k ? 0 : 1);
      /* and one on top of two, toward the middle of the heap */
      if (Math.abs(share) < 0.34)
        lay(
          share * 2 * long + size * 0.4, (R() - 0.5) * size * 0.6, size * lerp(0.45, 0.8, R()), size * lerp(0.4, 0.65, R())
        );
    }
    for (let k = 0; k < many * 0.8; k++) {
      const angle = R() * TAU,
        out = long * lerp(0.7, 2.1, R());
      lay(Math.cos(angle) * out, Math.sin(angle) * out * 0.7, size * lerp(0.14, 0.4, R()), 0);
    }
  }
  return blocks;
}
