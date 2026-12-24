// THE SOCKEYE of a region that has them (salmon, in its REGION: in which seasons, and in which of its shapes): where they
// lie, red, in the clear shallows by the way of the eye, all with their heads up the stream, and the bears that stand in
// the water beside them. All of it is laid here, with dice of its own, so that nothing else of the world changes with it;
// animals/sockeye.js paints the fish.
//   W.salmon   null, or {way: which way their heads point, shoals: [{x, z, fish: [x, z, y (of its back), size, own]}]}
import {FAUNA} from './nature.js';
import {SEA, TAU, hAt, lerp, mkRng, trackAt} from './world.js';

/* shoals: how many, from and to; apart: how far one keeps from the next; deep: the water they lie in; near: how far from
   the way of the eye; wide, long: half of what a shoal measures; most: fish in one */
const RUN = {shoals: [4, 7], apart: 20, deep: [0.3, 1.15], near: [5, 34], wide: 2.6, long: 8, most: 110},
  /* the water a bear stands in, for a fish: over its feet, not up to its belly */
  WADES = [-0.42, -0.16];

export function salmonRun(W) {
  const own = W.biomeDef.salmon;
  W.salmon = null;
  if (!own || W.ice || !own.seasons.includes(W.season) || !own.layouts.includes(W.layout)) return;
  const R = mkRng(W.seed * 7331 + 29),
    depthAt = (x, z) => SEA - hAt(W, x, z),
    fits = depth => depth > RUN.deep[0] && depth < RUN.deep[1],
    shoals = [],
    many = Math.round(lerp(...RUN.shoals, R())),
    up = R() < 0.5 ? 1 : -1;
  for (let tries = 0; tries < 900 && shoals.length < many; tries++) {
    const angle = R() * TAU,
      [trackX, trackZ] = trackAt(W, angle),
      off = lerp(...RUN.near, R()) * (R() < 0.5 ? 1 : -1),
      x = trackX + Math.cos(angle) * off,
      z = trackZ + Math.sin(angle) * off;
    if (!fits(depthAt(x, z)) || shoals.some(shoal => Math.hypot(shoal.x - x, shoal.z - z) < RUN.apart)) continue;
    /* along the bank, as the stream goes: across the slope of the bed */
    const slopeX = depthAt(x + 1.5, z) - depthAt(x - 1.5, z),
      slopeZ = depthAt(x, z + 1.5) - depthAt(x, z - 1.5),
      steep = Math.hypot(slopeX, slopeZ) || 1,
      alongX = (-slopeZ / steep) * up,
      alongZ = (slopeX / steep) * up,
      fish = [];
    for (let k = 0; k < RUN.most * 2 && fish.length < RUN.most; k++) {
      /* thick in the middle, a few stragglers at both ends */
      const along = (R() + R() + R() - 1.5) * 0.9 * RUN.long,
        across = (R() + R() - 1) * RUN.wide,
        fishX = x + alongX * along - alongZ * across,
        fishZ = z + alongZ * along + alongX * across,
        depth = depthAt(fishX, fishZ),
        tight = 0.27;
      if (!fits(depth) || fish.some(other => Math.hypot(other.x - fishX, other.z - fishZ) < tight)) continue;
      /* where it is shallow many go with their backs out of the water */
      const out = depth < 0.62 && R() < 0.4;
      fish.push({x: fishX, z: fishZ, y: out ? 0.035 : -lerp(0.05, Math.min(0.4, depth - 0.22), R()), size: lerp(0.56, 0.72, R()), own: R()});
    }
    if (fish.length > 18) shoals.push({x, z, way: Math.atan2(alongZ, alongX), fish});
  }
  if (!shoals.length) return;
  W.salmon = shoals;
  toTheFish(W, shoals, R);
}

/* the bears of such a world, two at the most, go to the water; a world that had none gets one, unless it is night */
function toTheFish(W, shoals, R) {
  const bears = W.groups.filter(group => group.species.key === 'brownbear' && !group.rest).slice(0, 2);
  if (!bears.length && W.when.hour !== 'night' && !W.groups.some(group => group.species.key === 'brownbear')) {
    const species = {key: 'brownbear', def: FAUNA.brownbear};
    bears.push({species, n: 1, x: 0, z: 0, rad: 3, r: R()});
    W.groups.push(bears[0]);
    W.fauna.push(species);
  }
  bears.forEach((bear, i) => {
    const shoal = shoals[i % shoals.length];
    for (let tries = 0; tries < 400; tries++) {
      const angle = R() * TAU,
        off = 2.5 + tries * 0.04 + R() * 5,
        x = shoal.x + Math.cos(angle) * off,
        z = shoal.z + Math.sin(angle) * off;
      if (!wadeable(hAt(W, x, z) - SEA)) continue;
      Object.assign(bear, {x, z, rad: 2, n: 1, wades: 1});
      return;
    }
  });
}
export const wadeable = above => above > WADES[0] && above < WADES[1];
