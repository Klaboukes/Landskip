// WHO LIES AND STANDS ON THE SHORE OF A LAVA LAND (lava.js; the Galápagos): marine iguanas in heaps on the ledges, sea
// lions on the sand, boobies, penguins and cormorants on the rock, frigatebirds with their pouch blown up on the
// bushes, and up in the wet meadows the tortoises. Laid where the eye comes past, by dice of their own, as the seals of
// an ice coast are (haulOut in icecoast.js); islanders.js moves and paints them. How each lies was looked up: marine
// iguanas rest by the dozen, one against the other and over one another, a few metres from the water; boobies nest a
// wing's reach and more apart; sea lions lie close together, on sand by choice.
import {HALF, SEA, TAU, draw, groundAt, hidden, lerp, mkRng, normalAt} from './world.js';
import {FAUNA} from './nature.js';
import {thinned, worth} from './icecoast.js';

/* where each lies (on, of the kind): lava: how much bare lava there must be, from and to; high: how high above the
   water; level: how level the ground; sea: whether the open water must lie near, within so many metres; r: how wide
   the group lies; apart: how far one lies from the next, in shares of its size; near, far: from where to where before
   the eye it is looked for */
const ON = {
  ledge: {lava: [0.8, 1], high: [0.5, 3], level: 0.88, sea: 11, r: 2.7, apart: 0.42, near: 6, far: 60},
  rock: {lava: [0.8, 1], high: [0.35, 2.6], level: 0.86, sea: 8, r: 3, apart: 1.1, near: 6, far: 55},
  flow: {lava: [0.3, 1], high: [1, 9], level: 0.93, sea: 45, r: 7, apart: 2.6, near: 7, far: 60},
  /* on the stones along any shore, where there is no lava (folk, of its region) */
  rocks: {lava: [0, 1], high: [0.3, 1.25], level: 0.93, sea: 14, r: 5, apart: 0.8, near: 7, far: 80},
  sand: {lava: [0, 0.1], high: [0.25, 1.2], level: 0.96, sea: 13, r: 4.6, apart: 0.62, near: 7, far: 80},
  /* the turf over a shore, where a burrow can be dug; a level spit of stones or sand, close by the water */
  turf: {lava: [0, 0.1], high: [1.9, 12], level: 0.88, sea: 34, r: 5.5, apart: 1.9, near: 5, far: 45},
  shingle: {lava: [0, 0.2], high: [0.25, 1.2], level: 0.96, sea: 13, r: 5.5, apart: 0.75, near: 7, far: 80},
  scrub: {lava: [0, 1], high: [1, 12], level: 0.9, sea: 90, r: 12, apart: 2, near: 7, far: 60, bush: true},
  /* on the topmost flower of a bush that has one to sit on (perch), close by the way of the eye: such a bird is small */
  flowers: {lava: [0, 1], high: [0.6, 40], level: 0.8, sea: 0, r: 9, apart: 2, near: 4, far: 26, bush: true, sits: 1.03},
  dry: {lava: [0, 0.35], high: [1.4, 14], level: 0.95, sea: 0, r: 7, apart: 2.4, near: 6, far: 50},
  meadow: {lava: [0, 0.05], high: [1, 20], level: 0.95, sea: 0, r: 15, apart: 4, near: 8, far: 70}
};
/* no two groups lie nearer to each other than this; none lies further out than the eye can go, less EDGE (visit.js:
   the eye stands off some metres to look at one). Of 514 groups in 160 worlds 48 lay beyond that, a third of the
   Galápagos penguins among them: named in the list, and never to be seen (2026-12-25) */
const CLEAR = 9,
  EDGE = 8;

export function shoreFolk(W) {
  const region = W.biomeDef,
    R = mkRng(W.seed * 7879 + 23),
    views = thinned(W),
    taken = W.pool ? [[W.pool.x, W.pool.z, W.pool.r]] : [],
    reach = Math.max(W.reach, W.ring * 1.36) - EDGE;
  const wetNear = (x, z, reach) => {
    for (let k = 0; k < 8; k++)
      if (groundAt(W, x + Math.cos((k * TAU) / 8) * reach,
        z + Math.sin((k * TAU) / 8) * reach) < SEA - 0.5) return true;
    return false;
  };
  /* THE LAGOON (poolOf in lava.js): flamingos, stilts and ducks of brackish water stand in it, or there are none */
  const waded = {},
    /* can a wader stand there: in water no deeper than its legs carry it clear, a small one also on the wet shore
       (fits in fauna.js) */
    wades = (def, x, z) => {
      const above = groundAt(W, x, z) - SEA;
      return above < (def.size < 0.5 ? 0.25 : -0.03) && above > -Math.min(0.7, 0.36 * def.size);
    },
    shelf = mkRng(W.seed * 7879 + 29);
  for (const group of W.groups.filter(({species}) => (region.brackish || []).includes(species.key))) {
    /* one party of each kind: there is only the one lagoon */
    if (W.pool && !waded[group.species.key]) {
      waded[group.species.key] = true;
      const angle = R() * TAU,
        off = W.pool.r * 0.3 * R(),
        def = group.species.def;
      group.x = W.pool.x + Math.cos(angle) * off;
      group.z = W.pool.z + Math.sin(angle) * off;
      group.rad = Math.min(group.rad, W.pool.r * 0.5);
      /* the middle of it is too deep for the short-legged: stilts stood there up to their necks, and never moved (seed
         170). Those are put on its shelf, by dice of their own, where they can stand, and keep closer together */
      if (def.form === 'wader' && def.hab === 'shallows' && !wades(def, group.x, group.z))
        for (let tries = 0; tries < 400; tries++) {
          const round = shelf() * TAU,
            out = W.pool.r * lerp(0.3, 1.15, shelf()),
            x = W.pool.x + Math.cos(round) * out,
            z = W.pool.z + Math.sin(round) * out;
          if (!wades(def, x, z)) continue;
          group.x = x;
          group.z = z;
          group.rad = Math.min(group.rad, W.pool.r * 0.25);
          break;
        }
    } else W.groups.splice(W.groups.indexOf(group), 1);
  }
  W.fauna = W.fauna.filter(({key}) => W.pool || !(region.brackish || []).includes(key));
  /* no body lies through a block of lava */
  const blocked = (x, z, reach) => W.boulders.some(rock => Math.abs(rock.x - x) < 3 && Math.hypot(rock.x - x,
    rock.z - z) < rock.s * 0.85 + reach);
  /* the bushes a bird can sit on: low enough, and with their top flat */
  const bushes = W.plants.filter(plant => W.flora[plant.species].def.perch);
  const gone = (region.season[W.season] || {}).away || [];
  for (const key of region.fauna.filter(name => FAUNA[name].laid === 'ashore')) {
    const def = FAUNA[key],
      where = ON[def.on];
    if (gone.includes(key) || (def.when && !def.when.includes(W.season)) || !(def.lands || ['coast', 'bay', 'island',
      'archipelago']).includes(W.layout)) continue;
    /* nor at an hour at which nobody would see it (hours.js): the sunbirds sat on the proteas all night */
    if (hidden(W, def)) continue;
    if (R() > (def.often || 1)) continue;
    const places = [],
      step = 3.5,
      fits = (x, z) => {
        const height = groundAt(W, x, z) - SEA,
          lava = W.lava ? W.lava.at(x, z) : 0;
        return height > where.high[0] && height < where.high[1] && lava >= where.lava[0] && lava <= where.lava[1] &&
          normalAt(W, x, z)[1] > where.level;
      };
    if (where.bush)
      for (const bush of bushes) places.push({x: bush.x, z: bush.z});
    else
      for (let x = -HALF * 0.85; x < HALF * 0.85; x += step)
        for (let z = -HALF * 0.85; z < HALF * 0.85; z += step)
          if (fits(x, z) && (!where.sea || wetNear(x, z, where.sea))) places.push({x, z});
    for (const place of places) place.score = worth(views, place.x, place.z, where.near, where.far) * lerp(0.75, 1,
      R());
    places.sort((a, b) => b.score - a.score);
    let left = draw(R, def.groups || [1, 1]);
    const kind = {key, def};
    for (const place of places) {
      if (!left) break;
      if (Math.hypot(place.x - W.mid[0], place.z - W.mid[1]) > reach) continue;
      if (taken.some(([x, z, r]) => Math.hypot(x - place.x, z - place.z) < r + where.r + CLEAR)) continue;
      const hauled = [],
        many = draw(R, def.n),
        apart = def.size * where.apart;
      if (where.bush) {
        for (const bush of bushes) {
          if (hauled.length >= many || Math.hypot(bush.x - place.x, bush.z - place.z) > where.r) continue;
          const plant = W.flora[bush.species].def,
            /* highOf in flora.js: the first of the bush's own dice says how high it is */
            high = lerp(plant.h[0], plant.h[1], bush.s > 0.5 ? Math.min(1,
              (bush.s - 0.5) * 1.6) : 0) * (0.9 + 0.2 * mkRng(bush.r * 1e9)());
          hauled.push([bush.x, bush.z, groundAt(W, bush.x, bush.z) + high * (where.sits || 0.86), R() * TAU, R()]);
        }
      } else
        for (let tries = 0; tries < many * 14 && hauled.length < many; tries++) {
          const angle = R() * TAU,
            off = Math.sqrt(R()) * where.r,
            x = place.x + Math.cos(angle) * off,
            z = place.z + Math.sin(angle) * off,
            h = R() * TAU,
            own = R();
          if (!fits(x, z) || blocked(x, z, def.size * 0.3) || hauled.some(other => Math.hypot(other[0] - x,
            other[1] - z) < apart)) continue;
          hauled.push([x, z, groundAt(W, x, z), h, own]);
          /* a pair: its mate before it, face to face (they dance) */
          if (def.pairs && own < def.pairs && hauled.length < many) {
            const far = def.size * 1.35,
              mateX = x + Math.cos(h) * far,
              mateZ = z + Math.sin(h) * far;
            if (fits(mateX, mateZ) && !blocked(mateX, mateZ, def.size * 0.3) &&
              !hauled.some(other => Math.hypot(other[0] - mateX, other[1] - mateZ) < apart * 0.4))
              hauled.push([mateX, mateZ, groundAt(W, mateX, mateZ), h + Math.PI, own, 1]);
          }
        }
      if (hauled.length < Math.min(def.n[0], 3)) continue;
      left--;
      taken.push([place.x, place.z, where.r]);
      /* a colony of puffins keeps its turf short: nothing tall stands between them (flora.js) */
      if (def.folk === 'puffin') (W.turf || (W.turf = [])).push([place.x, place.z, where.r]);
      /* the boobies that stand there are of the kind that flies over */
      if (!W.fauna.some(entry => entry.def.latin === def.latin)) W.fauna.push(kind);
      W.groups.push({species: kind, n: hauled.length, air: false, x: place.x, z: place.z, rad: where.r, ph: 0, hauled});
    }
  }
}
