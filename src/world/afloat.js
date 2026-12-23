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
  raft: {beds: [8, 13], r: [3, 10], near: [3, 66], apart: 0.95, tries: 14, most: 1500},
  pads: {beds: [5, 9], r: [2, 5], near: [2, 24], apart: 0.8, tries: 9, most: 1500}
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
    const def = LOW[key],
      rule = BEDS[def.float],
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
}
