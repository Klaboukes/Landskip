// A CROWD THAT RESTS ON A MARSH OR A SHORE and goes up all at once now and then, wheels, and comes down again where it
// was (rising.js moves and paints it). Only birds that do so in such numbers, in the seasons they rest there: snow
// geese on the prairie marshes on their way north and south (nearly all of a flock goes up when an eagle comes over:
// DeSoto Lake, Iowa, J. Raptor Res.), lapwings on the estuaries and wet fields of western Europe from autumn to spring
// (400 to 800 on the Stour from November to March). By day, but not in a storm, nor in mist, that would hide them.
// Nothing is made for it: a world that has a place for them has them. The place is open and nearly level, partly in
// shallow water, away from trees, reeds and other animals, and of all such places the one that the eye on its loop has
// longest before it, not too near, for in the air they need room, and not behind trees. Each bird has a spot of its own
// there. When they go up is fixed with the world too: at moments when the eye, left alone, has them in the picture,
// with minutes of rest between.
import {
  MAP, SEA, TAU, browseAt, draw, eyeAt, fbm, hAt, hidden, mkRng, normalAt, smooth, trackAt
} from './world.js';
import {FAUNA, flightPace} from './nature.js';

/* CROWDS, by kind. in: the region; seasons; n: how many, from and to; room: metres from one bird to the next; height:
   of the ground over the water it rests on, from and to (geese also rest on the open water of a lake) */
export const CROWDS = {
  snowgoose: {in: 'prairie', seasons: ['spring', 'autumn'], n: [260, 760], room: 1.7, height: [-9, 1.5]},
  lapwing: {in: 'temperate', seasons: ['autumn', 'winter', 'spring'], n: [220, 620], room: 1.5, height: [0.04, 2.2]}
};
/* how tight they wheel, as seconds of flight on the radius (rising.js flies it) */
export const TURN = 2.7;
/* LOOP: seconds the eye takes for a round (eye.js). near: how far from the way of the eye the middle of a crowd is at
   least, in metres, besides its own size; least: how long it must show, in steps (STEP); wet: a part of its place, or
   of the ground this far round it, is water; open: how much of the ground there must do; clear: how far from the eye
   the edge of the flock stays, in metres; aloft: about how long they are up; rest: the least from one rising to the
   next; plainly, fair: what a rising must show at least, summed over its steps, and as a share of the best; clearly: how well its
   place shows as it goes up; soonest: when the first may be; most: how many in a round; looks: of how many places it is asked whether trees
   hide them, apart: how far those are from each other at least */
export const UNSEEN = ['storm', 'mist'];
export const LOOP = 780;
const PLACE = {
  near: 24, least: 5, step: 8, wet: 30, open: 0.6, clear: 30, aloft: 70, rest: 190, soonest: 40, most: 4, looks: 14,
  apart: 40, fair: 0.3, plainly: 2.5, clearly: 0.35
};

/* how well a place shows in the picture at each moment of the round, STEP seconds apart: ahead, and as far off as they
   need to wheel in the picture (turn: the radius they do it on, in metres), but small birds not so far as large ones */
export const STEP = 5;
export function shownAt(views, x, z, height, turn) {
  return views.map(([eyeX, eyeZ, eyeY, lookX, lookZ, lookY]) => {
    const dx = x - eyeX,
      dz = z - eyeZ,
      far = Math.hypot(lookX - eyeX, lookZ - eyeZ) || 1,
      ahead = (dx * (lookX - eyeX) + dz * (lookZ - eyeZ)) / far,
      across = Math.abs(dx * (lookZ - eyeZ) - dz * (lookX - eyeX)) / far;
    if (ahead < turn || across > ahead * 0.55) return 0;
    const up = Math.atan2(height + 8 - eyeY, ahead) - Math.atan2(lookY - eyeY, far);
    return Math.abs(up) < 0.36 ? smooth(turn, turn * 2.3, ahead) * smooth(turn * 6, turn * 2.9, ahead) : 0;
  });
}
/* the same with the trees that stand before it (posts: x, z, how high the top is, how wide it is): three lines from the
   eye, to the middle of the place and to both its sides. Once they are up they show over the trees, so a hidden place
   is still worth something */
const OVER = 0.25;
export function pastTrees(views, shown, posts, x, z, height, radius) {
  return shown.map((share, i) => {
    if (!share) return 0;
    const [eyeX, eyeZ, eyeY] = views[i],
      far = Math.hypot(x - eyeX, z - eyeZ),
      ux = (x - eyeX) / far,
      uz = (z - eyeZ) / far;
    let open = 3;
    for (const side of [-0.6, 0, 0.6])
      for (const [postX, postZ, top, wide] of posts) {
        const along = (postX - eyeX) * ux + (postZ - eyeZ) * uz;
        if (along < 1 || along > far) continue;
        const across = (postZ - eyeZ) * ux - (postX - eyeX) * uz - (side * radius * along) / far;
        if (Math.abs(across) > wide || top < eyeY + ((height - eyeY) * along) / far) continue;
        open--;
        break;
      }
    return share * (OVER + ((1 - OVER) * open) / 3);
  });
}

/* what the eye sees from its loop, left alone, one view every STEP seconds of a round (eyeAt); the plants as posts, for
   pastTrees */
export function viewsOf(W) {
  const views = [];
  for (let t = 0; t < LOOP; t += STEP) views.push(eyeAt(W, W.eye.dir * TAU * (W.eye.start + t / LOOP)));
  return views;
}
export const postsOf = W =>
  W.plants.filter(plant => !plant.reef).map(plant => {
    const tall = W.flora[plant.species].def.h[1] * (plant.s || 1);
    return [plant.x, plant.z, plant.y + tall, Math.max(0.8, tall * 0.3)];
  });
/* when a flock goes up, in seconds of the round: while the eye has it before it (shown), as long as it is up, and is
   not so near that it would fly into its face. x, z, radius: its place; turn: the radius it wheels on; plain: at which
   moments the ground it stands on is seen, if that is asked: behind a wood nobody sees it go up */
export function risesOf(W, views, shown, x, z, radius, turn, plain) {
  const room = radius * 1.5 + PLACE.clear;
  const worth = shown.map((_, i) => {
      if (plain && !plain[i]) return 0;
      let sum = 0,
        left = true,
        right = true;
      for (let k = -1; k < PLACE.aloft / STEP; k++) {
        const then = (i + k + shown.length) % shown.length,
          dx = views[then][0] - x,
          dz = views[then][1] - z,
          across = -dx * W.wind.z + dz * W.wind.x;
        /* the ground they wheel over, to the one side of the wind or to the other: 2.4 turns up and
           down it, 2.5 across */
        if (Math.abs(dx * W.wind.x + dz * W.wind.z) < 2.4 * turn + room) {
          if (across > -room && across < 2.5 * turn + room) left = false;
          if (across < room && across > -2.5 * turn - room) right = false;
        }
        sum += shown[then];
      }
      return left || right ? sum : 0;
    }),
    rises = [],
    apart = (a, b) => Math.min(Math.abs(a - b), LOOP - Math.abs(a - b));
  /* and one that would show far less than the best of them is left out: that would be a flock seen small and faint */
  const best = Math.max(...worth.slice(PLACE.soonest / STEP));
  while (rises.length < PLACE.most) {
    let next = -1;
    for (let i = PLACE.soonest / STEP; i < worth.length; i++)
      if (worth[i] > (next < 0 ? Math.max(PLACE.plainly, best * PLACE.fair) : worth[next]) && rises.every(at => apart(at, i * STEP) >= PLACE.rest)) next = i;
    if (next < 0) break;
    rises.push(next * STEP);
  }
  return rises.sort((a, b) => a - b);
}

export function crowds(W) {
  if (W.under || W.scene || W.when.hour === 'night' || UNSEEN.includes(W.when.weather)) return;
  const key = Object.keys(CROWDS).find(key => CROWDS[key].in === W.biome && CROWDS[key].seasons.includes(W.season));
  if (!key || !W.biomeDef.fauna.includes(key) || hidden(W, FAUNA[key])) return;
  if (((W.biomeDef.season[W.season] || {}).away || []).includes(key)) return;
  const crowd = CROWDS[key];
  /* ice: geese do not swim on it */
  const lowest = W.ice ? Math.max(0.04, crowd.height[0]) : crowd.height[0];
  const R = mkRng(W.seed * 5381 + 47),
    n = draw(R, crowd.n),
    radius = crowd.room * Math.sqrt(n / Math.PI) * 1.12,
    turn = flightPace(FAUNA[key]) * TURN,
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
    views = viewsOf(W);
  for (const share of [0.4, 0.75, 1])
    for (let k = 0; k < 8; k++)
      ring.push([Math.cos((k * TAU) / 8 + share) * radius * share, Math.sin((k * TAU) / 8 + share) * radius * share]);
  for (let i = 0; i < 120; i++) track.push(trackAt(W, (i / 120) * TAU));
  const places = [];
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
      const shown = shownAt(views, x, z, Math.max(height, 0) + SEA, turn),
        sum = shown.reduce((a, b) => a + b, 0);
      if (sum > PLACE.least) places.push({x, z, shown, sum, height: Math.max(height, 0) + SEA});
    }
  /* the best of them, some way from each other, are looked at again, with the trees */
  places.sort((a, b) => b.sum - a.sum);
  const posts = postsOf(W),
    looked = [];
  let best = null,
    rises = null,
    most = PLACE.least;
  for (const place of places) {
    if (looked.length >= PLACE.looks) break;
    if (looked.some(other => Math.hypot(other.x - place.x, other.z - place.z) < PLACE.apart)) continue;
    looked.push(place);
    const past = pastTrees(views, place.shown, posts, place.x, place.z, place.height, radius),
      /* it is in the picture, not too small, and at least two of the three lines to it are open: as it goes up, and for
         ten seconds after */
      open = past.map((share, i) => share > PLACE.clearly && share >= place.shown[i] * (OVER + (1 - OVER) * 0.6)),
      plain = open.map((_, i) => open[i] && open[(i + 1) % open.length] && open[(i + 2) % open.length]),
      sum = past.reduce((a, b) => a + b, 0);
    if (sum <= most) continue;
    const times = risesOf(W, views, past, place.x, place.z, radius, turn, plain);
    if (!times.length) continue;
    most = sum;
    best = place;
    rises = times;
  }
  if (!best) return;
  const {x, z} = best;
  /* a spot for each: on a net of triangles, each a little off its knot, the nearest to the middle first. The edge of
     the crowd is not a circle, there is open water in it (gaps: they fill last), and some keep apart from the rest
     (strays) */
  const spots = [],
    row = crowd.room * 0.93,
    wide = Math.ceil((radius * 1.9) / row),
    underEye = (spotX, spotZ) => track.some(at => Math.hypot(at[0] - spotX, at[1] - spotZ) < PLACE.near);
  for (let j = -wide; j <= wide; j++)
    for (let i = -wide; i <= wide; i++) {
      const dx = (i + (j & 1) / 2) * crowd.room * 1.07 + (R() - 0.5) * crowd.room * 0.7,
        dz = j * row + (R() - 0.5) * crowd.room * 0.7,
        ragged = (fbm((x + dx) * 0.06 + 40, (z + dz) * 0.06 + 40, 2) - 0.5) * radius * 2.2,
        strays = R() ** 7 * radius,
        gaps = smooth(0.46, 0.56, fbm((x + dx) * 0.11 + 7, (z + dz) * 0.11 + 7, 2));
      const far = Math.hypot(dx, dz);
      const open = R() < 0.05 ? 0 : (1 - gaps) * radius * 1.1;
      if (far > radius * 1.9 || !fits(x + dx, z + dz)) continue;
      if (browseAt(W, x + dx, z + dz, 2.5) || (far > radius && underEye(x + dx, z + dz))) continue;
      spots.push([x + dx, z + dz, far + ragged + strays + open, far]);
    }
  spots.sort((a, b) => a[2] - b[2]);
  spots.length = Math.min(spots.length, n);
  if (spots.length < crowd.n[0]) return;
  /* how large it has become: nine in ten are within it */
  const reach = spots.map(spot => spot[3]).sort((a, b) => a - b)[Math.floor(spots.length * 0.9)];
  const kind = W.fauna.find(entry => entry.key === key) || {key, def: FAUNA[key]};
  if (!W.fauna.includes(kind)) W.fauna.push(kind);
  W.groups.push({
    species: kind, n: spots.length, air: true, cx: x, cz: z, rad: Math.max(radius, reach), ph: 0,
    alt: 30, dir: R() < 0.5 ? 1 : -1, r: R(),
    crowd: {
      period: LOOP, rises, spots: spots.map(spot => spot.slice(0, 2)), alarm: R() * TAU, own: R(), wind: {...W.wind}
    }
  });
}
