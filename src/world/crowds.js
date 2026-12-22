// A CROWD THAT RESTS ON A MARSH OR A SHORE and goes up all at once now and then, wheels, and comes down again where it
// was (rising.js moves and paints it). Only birds that do so in such numbers, in the seasons they rest there: snow
// geese on the prairie marshes on their way north and south (nearly all of a flock goes up when an eagle comes over:
// DeSoto Lake, Iowa, J. Raptor Res.), lapwings on the estuaries and wet fields of western Europe from autumn to spring
// (400 to 800 on the Stour from November to March). By day, in any weather but a storm.
// Nothing is made for it: a world that has a place for them has them. The place is open and nearly level, partly in
// shallow water, away from trees, reeds and other animals, and of all such places the one that the eye on its loop has
// longest before it, not too near. Each bird has a spot of its own there. When they go up is fixed with the world too:
// at moments when the eye, left alone, has them in the picture, with minutes of rest between.
import {
  MAP, SEA, TAU, browseAt, draw, eyeAt, fbm, hAt, hidden, mkRng, normalAt, smooth, trackAt
} from './world.js';
import {FAUNA} from './nature.js';

/* CROWDS, by kind. in: the region; seasons; n: how many, from and to; room: metres from one bird to the next; height:
   of the ground over the water it rests on, from and to (geese also rest on the open water of a lake) */
export const CROWDS = {
  snowgoose: {in: 'prairie', seasons: ['spring', 'autumn'], n: [260, 760], room: 1.7, height: [-9, 1.5]},
  lapwing: {in: 'temperate', seasons: ['autumn', 'winter', 'spring'], n: [220, 620], room: 1.5, height: [0.04, 2.2]}
};
/* LOOP: seconds the eye takes for a round (eye.js). near: how far from the way of the eye the middle of a crowd is at
   least, in metres, besides its own size; wet: a part of its place, or of the ground this far round it, is water;
   aloft: about how long they are up; rest: the least from one rising to the next; soonest: when the first may be; open:
   how much of the ground there must do */
const LOOP = 780,
  PLACE = {near: 24, step: 8, wet: 30, open: 0.6, aloft: 60, rest: 190, soonest: 40, most: 4};

/* how well a place shows in the picture at each moment of the round, STEP seconds apart */
const STEP = 5;
function shownAt(views, x, z, height) {
  return views.map(([eyeX, eyeZ, eyeY, lookX, lookZ, lookY]) => {
    const dx = x - eyeX,
      dz = z - eyeZ,
      far = Math.hypot(lookX - eyeX, lookZ - eyeZ) || 1,
      ahead = (dx * (lookX - eyeX) + dz * (lookZ - eyeZ)) / far,
      across = Math.abs(dx * (lookZ - eyeZ) - dz * (lookX - eyeX)) / far;
    if (ahead < 40 || across > ahead * 0.55) return 0;
    const up = Math.atan2(height + 8 - eyeY, ahead) - Math.atan2(lookY - eyeY, far);
    return Math.abs(up) < 0.36 ? smooth(330, 90, ahead) : 0;
  });
}

export function crowds(W) {
  if (W.under || W.scene || W.ocean || W.when.hour === 'night' || W.when.weather === 'storm') return;
  const key = Object.keys(CROWDS).find(key => CROWDS[key].in === W.biome && CROWDS[key].seasons.includes(W.season));
  if (!key || !W.biomeDef.fauna.includes(key) || hidden(W, FAUNA[key])) return;
  if (((W.biomeDef.season[W.season] || {}).away || []).includes(key)) return;
  const crowd = CROWDS[key];
  /* ice: geese do not swim on it */
  const lowest = W.ice ? Math.max(0.04, crowd.height[0]) : crowd.height[0];
  const R = mkRng(W.seed * 5381 + 47),
    n = draw(R, crowd.n),
    radius = crowd.room * Math.sqrt(n / Math.PI) * 1.12,
    limit = MAP * 0.44 - radius,
    reeds = (x, z) => fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52) - 0.02,
    fits = (x, z) => {
      const height = hAt(W, x, z) - SEA;
      return (
        height > lowest && height < crowd.height[1] && (height < -0.3 || normalAt(W, x, z)[1] > 0.965) &&
        !(height < 0.5 && height > -0.9 && reeds(x, z))
      );
    },
    ring = [[0, 0]],
    track = [],
    views = [];
  for (const share of [0.4, 0.75, 1])
    for (let k = 0; k < 8; k++)
      ring.push([Math.cos((k * TAU) / 8 + share) * radius * share, Math.sin((k * TAU) / 8 + share) * radius * share]);
  for (let i = 0; i < 120; i++) track.push(trackAt(W, (i / 120) * TAU));
  for (let t = 0; t < LOOP; t += STEP) views.push(eyeAt(W, W.eye.dir * TAU * (W.eye.start + t / LOOP)));
  let best = null,
    most = 5;
  for (let x = -limit; x <= limit; x += PLACE.step)
    for (let z = -limit; z <= limit; z += PLACE.step) {
      if (!fits(x, z) || track.some(at => Math.hypot(at[0] - x, at[1] - z) < PLACE.near + radius)) continue;
      const height = hAt(W, x, z) - SEA;
      const wet = ring.some(([dx, dz]) => {
        const more = 1 + PLACE.wet / radius;
        return hAt(W, x + dx * more, z + dz * more) < SEA - 0.05;
      });
      if (!wet) continue;
      if (ring.filter(([dx, dz]) => fits(x + dx, z + dz)).length < ring.length * PLACE.open) continue;
      if (browseAt(W, x, z, radius + 3) > 2) continue;
      /* not among a herd; birds that stand in the shallows or swim there do so among the others */
      const herd = other => !other.air && other.species.def.form === 'quad';
      if (W.groups.some(other => herd(other) && Math.hypot(other.x - x, other.z - z) < radius + (other.rad || 0) +
        5)) continue;
      const shown = shownAt(views, x, z, Math.max(height, 0) + SEA),
        sum = shown.reduce((a, b) => a + b, 0);
      if (sum > most) {
        most = sum;
        best = {x, z, shown};
      }
    }
  if (!best) return;
  const {x, z, shown} = best;
  /* a spot for each: on a net of triangles, each a little off its knot, the nearest to the middle first; the edge of
     the crowd is not a circle */
  const spots = [],
    row = crowd.room * 0.93,
    wide = Math.ceil((radius * 1.6) / row);
  for (let j = -wide; j <= wide; j++)
    for (let i = -wide; i <= wide; i++) {
      const dx = (i + (j & 1) / 2) * crowd.room * 1.07 + (R() - 0.5) * crowd.room * 0.7,
        dz = j * row + (R() - 0.5) * crowd.room * 0.7,
        ragged = (fbm((x + dx) * 0.06 + 40, (z + dz) * 0.06 + 40, 2) - 0.5) * radius * 1.4;
      if (fits(x + dx, z + dz) && !browseAt(W, x + dx, z + dz, 2.5)) spots.push([x + dx, z + dz, Math.hypot(dx, dz) +
        ragged]);
    }
  spots.sort((a, b) => a[2] - b[2]);
  spots.length = Math.min(spots.length, n);
  if (spots.length < crowd.n[0]) return;
  /* when they go up: while the eye has them before it, as long as they are up */
  const worth = shown.map((_, i) => {
      let sum = 0;
      for (let k = -1; k < PLACE.aloft / STEP; k++) sum += shown[(i + k + shown.length) % shown.length];
      return sum;
    }),
    rises = [],
    apart = (a, b) => Math.min(Math.abs(a - b), LOOP - Math.abs(a - b));
  while (rises.length < PLACE.most) {
    let next = -1;
    for (let i = PLACE.soonest / STEP; i < worth.length; i++)
      if (worth[i] > (next < 0 ? 1 : worth[next]) && rises.every(at => apart(at, i * STEP) >= PLACE.rest)) next = i;
    if (next < 0) break;
    rises.push(next * STEP);
  }
  if (!rises.length) return;
  rises.sort((a, b) => a - b);
  const kind = W.fauna.find(entry => entry.key === key) || {key, def: FAUNA[key]};
  if (!W.fauna.includes(kind)) W.fauna.push(kind);
  W.groups.push({
    species: kind, n: spots.length, air: true, cx: x, cz: z, rad: radius, ph: 0, alt: 30, dir: R() < 0.5 ? 1 : -1,
    r: R(),
    crowd: {
      period: LOOP, rises, spots: spots.map(spot => spot.slice(0, 2)), alarm: R() * TAU, own: R(), wind: {...W.wind}
    }
  });
}
