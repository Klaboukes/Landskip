// WHERE THE FUNGI STAND. A mushroom does not grow in stretches as the flowers do: the fly agaric lives on the roots of
// birches, spruces and pines and comes up round their feet, the fairy ring champignon spreads from one point through a
// pasture, year after year, so that it stands in a ring, and a puffball or a few of them lie in open grass. So each has
// its places laid here, when the world is made, where the eye on its way has them nearest before it: a mushroom farther
// off is a speck. Dice of their own: they change nothing else of the world. plants/fungi.js paints them; where each
// kind lives: docs/RANGES.md.
import {
  SEA, TAU, atHeight, browseAt, draw, eyeAt, groundAt, inBelt, lerp, mkRng, normalAt, smooth, trackAt, woodAt
} from './world.js';
import {LOW} from './nature.js';

/* chance: in how many of the worlds that could have it a kind is there; groups: how many places it has, from and to;
   each: how many stand together; inward: how far inside the way of the eye, in metres (it looks inward).
   hosts: the trees it lives with; ring: how wide its rings are, as a radius */
const PLACES = {
  puffball: {chance: 0.6, groups: [4, 7], each: [1, 5], inward: [7, 38]},
  fairyring: {chance: 0.65, groups: [3, 6], inward: [10, 40], ring: [1.6, 5]},
  flyagaric: {
    chance: 0.85, groups: [12, 22], each: [2, 7], inward: [3, 45], hosts: ['Betula', 'Picea', 'Pinus', 'Abies', 'Larix']
  }
};
/* how near a place comes before the eye on its loop (views), in metres; FAR where it never does */
const FAR = 400;
function nearest(views, x, y, z) {
  let least = FAR;
  for (const [eyeX, eyeZ, eyeY, lookX, lookZ, lookY] of views) {
    const dx = x - eyeX,
      dz = z - eyeZ,
      far = Math.hypot(lookX - eyeX, lookZ - eyeZ) || 1,
      ahead = (dx * (lookX - eyeX) + dz * (lookZ - eyeZ)) / far;
    if (ahead < 4 || ahead > least || Math.abs(dx * (lookZ - eyeZ) - dz * (lookX - eyeX)) / far > ahead * 0.6) continue;
    if (Math.abs(Math.atan2(y - eyeY, ahead) - Math.atan2(lookY - eyeY, far)) < 0.38)
      least = Math.min(least, Math.hypot(ahead, y - eyeY));
  }
  return least;
}
/* open grass, level and dry: above the beach, no wood over it, no tree or boulder within clear metres */
function openAt(W, x, z, clear) {
  const region = W.biomeDef;
  return (
    groundAt(W, x, z) - SEA > 2 &&
    normalAt(W, x, z)[1] > 0.955 &&
    woodAt(W, x, z) < region.woodAt + 0.04 &&
    !browseAt(W, x, z, clear) &&
    !(W.boulders || []).some(stone => Math.hypot(stone.x - x, stone.z - z) < stone.s + clear)
  );
}
/* how strong a ring is at a bearing, 0 to 1: it is broken here and there, where a stone or a path stopped it */
export const ringAt = (group, bearing) =>
  smooth(-0.5, -0.05, Math.sin(bearing * 2 + group.p1) * 0.6 + Math.sin(bearing * 3 + group.p2) * 0.5);

/* W.fungi: the places, each {key, def, x, z, h (the tallest there), w (how wide the whole of it is), r (the radius of a
   ring, else 0), each: [{x, z, h, age (0 just up, 1 old), turn, seed}]} */
export function fungi(W) {
  W.fungi = [];
  if (W.under || W.snow) return;
  const kinds = (W.biomeDef.low || []).filter(key => PLACES[key] && atHeight(W.biomeDef, W.layout, key));
  const views = kinds.length ? Array.from({length: 156}, (_, i) => eyeAt(W, (i / 156) * TAU)) : [];
  for (const key of kinds) {
    const def = LOW[key],
      place = PLACES[key],
      R = mkRng(W.seed * 6173 + 17 + Object.keys(PLACES).indexOf(key) * 389),
      between = (a, b) => lerp(a, b, R());
    if (!def.when.includes(W.season) || R() > place.chance) continue;
    const want = draw(R, place.groups),
      found = [],
      apart = (x, z, least) => !W.fungi.some(other => Math.hypot(other.x - x, other.z - z) < least),
      one = (x, z, age) => ({x, z, h: between(def.h[0], def.h[1]), age, turn: R() * TAU, seed: 1 + Math.floor(R() * 1e9)}),
      add = (x, z, w, each, more = {}) => {
        const group = {key, def, x, z, w, h: Math.max(...each.map(body => body.h)), r: 0, each, ...more};
        found.push(group);
        W.fungi.push(group);
      };
    if (place.hosts) {
      /* the trees it lives with that the eye comes by, those that stand free first: under a closed crown none is seen */
      const trees = [];
      for (const plant of W.plants) {
        const tree = W.flora[plant.species].def;
        if (tree.small || !place.hosts.includes(tree.latin.split(' ')[0])) continue;
        const angle = Math.atan2(plant.z - W.mid[1], plant.x - W.mid[0]),
          inside = trackAt(W, angle)[2] - Math.hypot(plant.x - W.mid[0], plant.z - W.mid[1]);
        if (inside < place.inward[0] || inside > place.inward[1]) continue;
        trees.push({
          plant, angle,
          rank: R() * 20 + 5 * browseAt(W, plant.x, plant.z, 6) +
            nearest(views, plant.x, groundAt(W, plant.x, plant.z), plant.z)
        });
      }
      trees.sort((a, b) => a.rank - b.rank);
      for (const {plant, angle} of trees) {
        if (found.length >= want) break;
        /* on the side of the way of the eye, some steps from the trunk */
        const bearing = angle + between(-1.1, 1.1),
          off = between(1.6, 3.6),
          x = plant.x + Math.cos(bearing) * off,
          z = plant.z + Math.sin(bearing) * off;
        if (groundAt(W, x, z) - SEA < 1.2 || normalAt(W, x, z)[1] < 0.9 || !apart(x, z, 5) || browseAt(W, x, z, 0.8)) continue;
        const each = [],
          count = draw(R, place.each);
        for (let i = 0; i < count; i++) {
          const turn = i * 2.4 + R(),
            out = 0.3 * Math.sqrt(i) * between(0.8, 1.5);
          each.push(one(x + Math.cos(turn) * out, z + Math.sin(turn) * out, R()));
        }
        add(x, z, 1.3, each);
      }
    } else {
      const spots = [];
      for (let i = 0; i < 180; i++) {
        const angle = R() * TAU,
          [trackX, trackZ] = trackAt(W, angle),
          inward = between(...place.inward),
          x = trackX - Math.cos(angle) * inward,
          z = trackZ - Math.sin(angle) * inward;
        spots.push({x, z, rank: R() * 20 + nearest(views, x, groundAt(W, x, z), z)});
      }
      spots.sort((a, b) => a.rank - b.rank);
      for (const {x, z} of spots) {
        if (found.length >= want) break;
        if (inBelt(W, key, groundAt(W, x, z) - SEA) < 0.5) continue;
        if (place.ring) {
          const r = between(...place.ring),
            group = {r, p1: R() * TAU, p2: R() * TAU},
            each = [];
          if (!apart(x, z, 14)) continue;
          let open = openAt(W, x, z, 1.2);
          for (let k = 0; k < 8 && open; k++)
            open = openAt(W, x + Math.cos((k * TAU) / 8) * r, z + Math.sin((k * TAU) / 8) * r, 1.2);
          if (!open) continue;
          /* its mushrooms stand on the outer edge of the green, close together */
          for (let bearing = 0; bearing < TAU; bearing += between(0.16, 0.5) / r) {
            if (R() > ringAt(group, bearing)) continue;
            const out = r + between(0.02, 0.3);
            each.push(one(x + Math.cos(bearing) * out, z + Math.sin(bearing) * out, R()));
          }
          if (each.length > 8) add(x, z, r * 2 + 0.8, each, group);
          continue;
        }
        if (!apart(x, z, 9) || !openAt(W, x, z, 1.6)) continue;
        const each = [],
          count = draw(R, place.each),
          bend = R() * TAU;
        /* a few of them lie along a bow, a piece of a ring of their own */
        for (let k = 0; k < count; k++) {
          const along = (k - (count - 1) / 2) * between(0.75, 1.05);
          each.push(one(
            x + Math.cos(bend) * along - Math.sin(bend) * along * along * 0.12 + between(-0.15, 0.15),
            z + Math.sin(bend) * along + Math.cos(bend) * along * along * 0.12 + between(-0.15, 0.15), R()
          ));
        }
        add(x, z, Math.max(0.9, count * 0.8), each);
      }
    }
    /* it is among the names of this world only if it found a place */
    if (found.length) W.low.push({key, def, k: W.low.length, amount: 1});
  }
}
