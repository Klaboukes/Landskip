// WHAT LIES ON THE WATER of a region that has it (float, in its REGION: the kinds, and how readily each is there): beds
// of giant water lilies, rafts of water hyacinth, beds of small round leaves. Where they lie is laid here, with dice of
// their own, so that nothing else of the world changes with them; plants/afloat.js paints them. They lie along the way
// of the eye, where the water has the depth each kind likes (deep, of the kind), in beds with open water between:
//   W.afloat   null, or for each kind {key, def, places}: a place is one leaf (plate, pads) or one cushion of leaves
//              (raft): x, z, r (half as wide as it is), off (metres from the way of the eye), own (dice of its own),
//              rim (how near the edge of its bed it lies, 0 to 1)
import {LOW} from './nature.js';
import {SEA, TAU, fbm, hAt, lerp, mkRng, offLoop, smooth, trackAt} from './world.js';

/* THE BEDS, by how a kind is painted. beds: how many, from and to; r: how wide a bed is, half of it; near: how far from
   the way of the eye they lie, from and to; apart: how far one leaf keeps from the next, in shares of their two half
   widths; every: how much of a bed is grown over; most: how many leaves or cushions in all */
const BEDS = {
  plate: {beds: [7, 11], r: [6, 17], near: [4, 62], apart: 1.02, tries: 9, most: 620},
  raft: {beds: [8, 13], r: [3, 10], near: [3, 66], apart: 0.95, tries: 14, most: 1000},
  pads: {beds: [5, 9], r: [2, 5], near: [2, 24], apart: 0.8, tries: 9, most: 1100}
};
const HALF = 178; /* metres from the middle: nothing lies further out */

export function afloat(W) {
  const kinds = W.biomeDef.float;
  W.afloat = null;
  if (!kinds || W.ice) return;
  const R = mkRng(W.seed * 6961 + 53),
    between = (a, b) => lerp(a, b, R()),
    taken = [],
    found = [];
  for (const [key, often] of Object.entries(kinds)) {
    if (LOW[key].float === 'weed') {
      if (R() < often) found.push({key, def: LOW[key], places: windrows(W, LOW[key], R)});
      continue;
    }
    const def = LOW[key],
      /* a kind may lie in larger or closer beds than its like (lies) */
      rule = {...BEDS[def.float], ...def.lies},
      places = [],
      here = R() < often,
      fits = (x, z) => {
        const depth = SEA - hAt(W, x, z);
        return depth > def.deep[0] && depth < def.deep[1];
      };
    if (!here) continue;
    const beds = Math.round(between(...rule.beds)),
      shift = R() * 200;
    for (let tries = 0, laid = 0; tries < 420 && laid < beds; tries++) {
      const [trackX, trackZ, radius] = trackAt(W, R() * TAU),
        aside = lerp(...rule.near, Math.pow(R(), 1.5)) * (R() < 0.66 ? -1 : 1),
        out = (radius + aside) / (radius || 1),
        x = W.mid[0] + (trackX - W.mid[0]) * out,
        z = W.mid[1] + (trackZ - W.mid[1]) * out,
        r = between(...rule.r),
        long = between(1, 1.7),
        turn = R() * TAU,
        cosT = Math.cos(turn),
        sinT = Math.sin(turn);
      if (Math.max(Math.abs(x), Math.abs(z)) > HALF - r || !fits(x, z)) continue;
      if (taken.some(bed => Math.hypot(bed.x - x, bed.z - z) < (bed.r + r) * 0.8)) continue;
      const cell = Math.max(def.wide * 1.1, 0.1),
        grid = new Map(),
        cellOf = (px, pz) => Math.floor(px / cell) + ',' + Math.floor(pz / cell),
        count = Math.round((Math.PI * r * r * rule.tries) / (def.wide * def.wide * (def.float === 'raft' ? 4 : 1)) / 3);
      let own = 0;
      for (let i = 0; i < count && places.length < rule.most; i++) {
        const angle = R() * TAU,
          off = Math.sqrt(R()),
          u = Math.cos(angle) * off * r * long,
          v = (Math.sin(angle) * off * r) / long,
          px = x + u * cosT - v * sinT,
          pz = z + u * sinT + v * cosT,
          /* the edge of a bed is torn, and inside it lie gaps of open water */
          grown = fbm(px * 0.16 + shift, pz * 0.16 + shift * 0.7, 2) - 0.36 - 0.3 * smooth(0.45, 1, off),
          half = (def.wide / 2) * (def.float === 'raft' ? between(1.6, 2.2) : lerp(0.45, 1.2, Math.pow(R(), 0.6))),
          roll = R();
        if (grown < 0 || !fits(px, pz)) continue;
        const ci = Math.floor(px / cell),
          cj = Math.floor(pz / cell),
          span = def.float === 'raft' ? 3 : 2;
        let room = true;
        for (let a = -span; room && a <= span; a++)
          for (let b = -span; room && b <= span; b++)
            for (const other of grid.get(ci + a + ',' + (cj + b)) || [])
              if (Math.hypot(other.x - px, other.z - pz) < (other.r + half) * rule.apart * (def.float === 'raft' ? 0.62 : 1)) {
                room = false;
                break;
              }
        if (!room) continue;
        const place = {x: px, z: pz, r: half, off: offLoop(W, px, pz)[0], own: Math.floor(roll * 1e9), rim: 1 - smooth(0, 0.14, grown)},
          at = cellOf(px, pz);
        if (!grid.has(at)) grid.set(at, []);
        grid.get(at).push(place);
        places.push(place);
        own++;
      }
      if (own > 3) {
        taken.push({x, z, r});
        laid++;
      }
    }
    if (places.length) found.push({key, def, places});
  }
  if (found.length) W.afloat = found;
  settleOnPads(W, R);
}

/* WEED IN ROWS (weed: sargassum, torn kelp): under a steady wind the water of the open sea turns over in long rolls that lie
   side by side along it, and all that floats is swept together where two of them meet. So it lies in long lines down the
   wind, broken here and there, some twenty to forty metres from one to the next (rows, of the kind: how far apart, from and
   to; thick: how much of a line is grown over). near: more and smaller mats, further off fewer and larger ones */
function windrows(W, def, R) {
  const between = (a, b) => lerp(a, b, R()),
    {x: windX, z: windZ} = W.wind,
    places = [],
    shift = R() * 700;
  for (let row = -HALF - R() * 20; row < HALF && places.length < def.most; row += between(...def.rows)) {
    const own = R() * 300;
    for (let along = -HALF * 1.3; along < HALF * 1.3 && places.length < def.most; along += between(0.5, 1.5)) {
      const bend = 7 * (fbm(along * 0.013 + own, shift, 2) - 0.5) + 1.6 * (fbm(along * 0.07 + own, shift, 2) - 0.5),
        grown = smooth(0.62 - 0.3 * def.thick, 0.78 - 0.3 * def.thick, fbm(along * 0.022 + own * 1.7, shift + 40, 2));
      if (R() > grown) continue;
      const aside = row + bend + (R() + R() - 1) * (0.5 + 1.5 * grown * def.thick),
        x = windX * along - windZ * aside,
        z = windZ * along + windX * aside;
      if (Math.max(Math.abs(x), Math.abs(z)) > HALF) continue;
      const off = offLoop(W, x, z)[0],
        far = smooth(20, 90, off);
      if (R() < far * 0.8) continue;
      places.push({
        x, z, r: def.wide * lerp(0.25, 0.75, R() ** 1.6) * (1 + 0.9 * far), off, own: Math.floor(R() * 1e9), rim: 0
      });
    }
  }
  return places;
}

/* WHO WALKS ON THEM (treads, of a kind: a jacana): its groups are moved to a bed the eye comes by, on the leaves that
   bear a bird. W.pads: those leaves by the square of PAD_CELL metres they lie in, or null */
const PAD_CELL = 3;
const squareOf = (x, z) => Math.floor(x / PAD_CELL) + ',' + Math.floor(z / PAD_CELL);
function settleOnPads(W, R) {
  W.pads = null;
  const walkers = W.groups.filter(group => group.species.def.treads),
    of = float => (W.afloat || []).filter(kind => kind.def.float === float).flatMap(kind => kind.places),
    plates = of('plate'),
    /* on the great plates one sees it; between the leaves of a raft it is half hidden */
    leaves = plates.length > 30 ? plates : of('raft');
  if (!walkers.length || leaves.length < 30) return;
  W.pads = new Map();
  for (const leaf of leaves) {
    const square = squareOf(leaf.x, leaf.z);
    if (!W.pads.has(square)) W.pads.set(square, []);
    W.pads.get(square).push(leaf);
  }
  const near = leaves.filter(leaf => leaf.off > 5 && leaf.off < 26 && leaf.rim < 0.5),
    from = near.length ? near : leaves;
  for (const group of walkers) {
    const leaf = from[Math.floor(R() * from.length)];
    group.x = leaf.x;
    group.z = leaf.z;
  }
}
export function onPads(W, x, z) {
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const leaf of W.pads.get(squareOf(x + i * PAD_CELL, z + j * PAD_CELL)) || [])
        if (Math.hypot(leaf.x - x, leaf.z - z) < leaf.r * 0.9) return true;
  return false;
}
