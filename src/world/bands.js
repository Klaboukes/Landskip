// A BAND OF FLAMINGOS ALONG A SHORE: thousands of lesser flamingos in the shallows of a soda lake of the Rift Valley, or
// some hundreds of greater ones in a lagoon of the Camargue. They wade with their heads down, all slowly the same way
// along the shore, then all back; and now and then a few hundred at one end of the band run, go up, wheel and come down
// again (flamingos.js in animals/ and BAND in brush.js move and paint them). Nothing is made for it: the band lies where
// the water of a world the seed gives is as shallow as they wade, along the stretch of shore that the eye on its loop
// has best before it, now far off, now near.
// How it was looked up: they stand some 0.5 to a square metre (Tuite 2000: 0.755 kg/m2, for a bird of 1.5 to 2 kg),
// mostly in shallow water near the shore; where it is too deep to wade they swim and feed on; flocks of 500 to 1000 and
// far more; they feed by day and by night. Greater flamingos on the salt pans of the Camargue: 16 to 1400 birds, in 10
// to 40 cm of water (Britton and others 1986).
import {MAP, SEA, TAU, clamp, draw, fbm, hAt, lerp, mkRng, smooth} from './world.js';
import {LOOP, UNSEEN, pastTrees, postsOf, risesOf, shownAt, viewsOf} from './crowds.js';
import {FAUNA, flightPace} from './nature.js';

/* BANDS, by the part of a region (parts.js). kind; share: how many of the worlds that have a place for one have it, by
   dice of the world; n: how many birds, from and to; line: how deep the water is along the line the band follows; deep:
   the deepest they go, wading or afloat, dry: how far up the mud; wide: metres to each side of that line at most;
   room: metres from one bird to the next in the thick of it; sheet: how many go up together */
export const BANDS = {
  sodalakes: {
    kind: 'lesserflamingo', share: 0.75, n: [2200, 4200], line: 0.22, deep: 0.6, dry: 0.02, wide: 14, room: 1.3,
    sheet: [220, 420]
  },
  camargue: {
    kind: 'flamingo', share: 0.5, n: [320, 900], line: 0.24, deep: 0.5, dry: 0, wide: 9, room: 1.6, sheet: [60, 160]
  },
  /* the salt lakes of the steppe: Tengiz has the northernmost great colony there is */
  steppe: {
    kind: 'flamingo', share: 0.6, n: [320, 900], line: 0.24, deep: 0.5, dry: 0, wide: 9, room: 1.6, sheet: [60, 160], layouts: ['lakes']
  },
  /* on the red lagoons of the Altiplano (band, of a lagoon in altiplano.js): James's flamingos, that breed there by the
     ten thousand */
  saltlakes: {
    kind: 'jamesflamingo', share: 0.75, n: [900, 2400], line: 0.3, deep: 0.62, dry: 0, wide: 14, room: 1.5, sheet: [120, 300]
  }
};
/* that of this world: by its part, by its lagoon, or by its region where that is all one land (in the shapes it names) */
const bandOf = W => {
  const band = BANDS[W.part ? W.part.key : (W.lagoon && W.lagoon.band) || W.biome];
  return band && (!band.layouts || band.layouts.includes(W.layout)) ? band : null;
};
/* TURN: how tight a sheet wheels, seconds of flight on the radius (as in crowds.js). MARCH: metres the band wades to
   each side of where it lies; PACE: how fast, metres a second */
const TURN = 2.7,
  MARCH = 15,
  PACE = 0.16,
  CELL = 3, /* metres between two samples of the ground, where the line of a depth is looked for */
  ALONG = 2, /* metres from one point of that line to the next */
  MARGIN = 22; /* more than MARCH, and a whole number of ALONG */

/* the lines on which the water is so deep, each a list of points ALONG apart, ring: does it close on itself */
function linesOf(W, depth) {
  const n = Math.floor((MAP - 16) / CELL),
    from = -(n * CELL) / 2,
    heights = new Float32Array((n + 1) * (n + 1)),
    level = SEA - depth,
    links = new Map();
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) heights[j * (n + 1) + i] = hAt(W, from + i * CELL, from + j * CELL) - level;
  const points = new Map(),
    /* where the line crosses a side of a cell: a side has a number of its own */
    cross = (i, j, up) => {
      const at = j * (n + 1) + i,
        key = at * 2 + (up ? 1 : 0);
      if (!points.has(key)) {
        const a = heights[at],
          b = heights[up ? at + n + 1 : at + 1],
          share = a / (a - b);
        points.set(key, [from + (i + (up ? 0 : share)) * CELL, from + (j + (up ? share : 0)) * CELL]);
      }
      return key;
    },
    join = (a, b) => {
      for (const [p, q] of [[a, b], [b, a]]) links.set(p, [...(links.get(p) || []), q]);
    };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const at = j * (n + 1) + i,
        a = heights[at] > 0,
        b = heights[at + 1] > 0,
        c = heights[at + n + 2] > 0,
        d = heights[at + n + 1] > 0,
        sides = [];
      if (a !== b) sides.push(cross(i, j, false));
      if (b !== c) sides.push(cross(i + 1, j, true));
      if (d !== c) sides.push(cross(i, j + 1, false));
      if (a !== d) sides.push(cross(i, j, true));
      for (let k = 0; k + 1 < sides.length; k += 2) join(sides[k], sides[k + 1]);
    }
  const lines = [],
    used = new Set(),
    walk = start => {
      const line = [];
      let at = start,
        ring = false;
      while (at !== undefined) {
        used.add(at);
        line.push(points.get(at));
        const ways = links.get(at),
          next = ways.find(key => !used.has(key));
        if (next === undefined) ring = line.length > 3 && ways.includes(start);
        at = next;
      }
      return {line, ring};
    };
  /* first those that end somewhere, from an end, then the rings */
  for (const ends of [true, false])
    for (const [key, ways] of links) {
      if (used.has(key) || (ends && ways.length > 1)) continue;
      const found = walk(key);
      if (found.line.length * CELL > 60) lines.push({ring: found.ring, points: even(found.line, found.ring)});
    }
  return lines;
}
/* the same line with its points ALONG apart, its corners rounded (over some 10 m), so that a band can follow it */
function even(line, ring) {
  const closed = ring ? [...line, line[0]] : line,
    points = [];
  let left = 0;
  for (let i = 0; i + 1 < closed.length; i++) {
    const [ax, az] = closed[i],
      [bx, bz] = closed[i + 1],
      length = Math.hypot(bx - ax, bz - az);
    for (; left < length; left += ALONG) {
      const share = left / length;
      points.push([lerp(ax, bx, share), lerp(az, bz, share)]);
    }
    left -= length;
  }
  return [0, 1].map(k => soft(points.map(point => point[k]), ring, 5)).reduce((xs, zs) => xs.map((x, i) => [x, zs[i]]));
}
/* a list of numbers smoothed, wide: over how many to each side */
function soft(values, ring, wide) {
  const n = values.length;
  return values.map((_, i) => {
    let sum = 0,
      weight = 0;
    for (let k = -2 * wide; k <= 2 * wide; k++) {
      const at = ring ? (i + k + 2 * n) % n : clamp(i + k, 0, n - 1),
        share = Math.exp((-k * k) / (wide * wide));
      sum += values[at] * share;
      weight += share;
    }
    return sum / weight;
  });
}

/* of each point of a line: which way is across (the left of its way on), how far the band can reach to either side:
   while the water is neither too deep nor dry, no reeds stand in it, and not so far on the hollow side of a bend that
   those of one place would stand among those of the next */
function widthsOf(W, band, line) {
  const {points, ring} = line,
    n = points.length,
    at = i => points[ring ? (i + 2 * n) % n : clamp(i, 0, n - 1)],
    reeds = W.low.some(entry => entry.def.kind === 'reed'),
    fits = (x, z) => {
      const height = hAt(W, x, z) - SEA;
      return (
        height < band.dry && height > -band.deep &&
        !(reeds && fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52) - 0.02)
      );
    },
    across = points.map((_, i) => {
      const a = at(i - 2),
        b = at(i + 2),
        length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
    }),
    sides = [1, -1].map(side =>
      points.map(([x, z], i) => {
        const before = across[ring ? (i + n - 3) % n : Math.max(i - 3, 0)],
          after = across[ring ? (i + 3) % n : Math.min(i + 3, n - 1)],
          /* how fast the line bends to this side: one part in so many metres */
          bend = (-side * ((after[0] - before[0]) * -across[i][1] + (after[1] - before[1]) * across[i][0])) /
            (6 * ALONG),
          most = Math.min(band.wide, bend < 0 ? 0.75 / -bend : 1e9);
        let wide = 0;
        while (wide < most && fits(x + across[i][0] * side * wide, z + across[i][1] * side * wide)) wide += 0.5;
        return wide;
      })
    ).map(list => soft(list, ring, 4));
  return {across, left: sides[0], right: sides[1]};
}

/* how much a place is worth, seen from the loop: a bird is worth more as it stands nearer, but far off it counts as
   well, for the band is to be seen both ways; under the eye itself it is not wanted */
const worthAt = (views, x, z) =>
  views.map(([eyeX, eyeZ, , lookX, lookZ]) => {
    const dx = x - eyeX,
      dz = z - eyeZ,
      far = Math.hypot(lookX - eyeX, lookZ - eyeZ) || 1,
      ahead = (dx * (lookX - eyeX) + dz * (lookZ - eyeZ)) / far,
      across = Math.abs(dx * (lookZ - eyeZ) - dz * (lookX - eyeX)) / far;
    if (ahead < 16 || across > ahead * 0.8) return 0;
    return smooth(16, 34, ahead) * (0.3 + 0.7 * smooth(130, 45, ahead)) * smooth(330, 220, ahead);
  });

/* the band of a world, if it has one: a group of the kind (band in it) in W.groups. Asked for before the eye's
   beginning is laid (begin in world.js); when a sheet goes up is laid once the wind is known (bandRises).
   n and list in fauna.js: MEMBERS of them, that the eye can be sent to; the rest are the brush's alone */
const MEMBERS = 40,
  LONGEST = 210, /* points of the line: a longer band would be a thread */
  LEAST_WIDE = 6, /* metres across, on the whole: narrower, as in a creek, they would be a string of birds */
  LOOKS = 8;
export function bands(W) {
  const band = !W.scene && !W.ice ? bandOf(W) : null;
  if (!band) return;
  const R = mkRng(W.seed * 6047 + 71),
    has = R() < band.share,
    n = draw(R, band.n),
    def = FAUNA[band.kind];
  if (!has) return;
  const views = viewsOf(W).filter((_, i) => i % 2 === 0),
    posts = postsOf(W);
  /* the stretches of shore that hold as many, from every eighth metre on, with room beside each to wade on into */
  const stretches = [],
    margin = MARGIN / ALONG;
  for (const line of linesOf(W, band.line)) {
    const widths = widthsOf(W, band, line),
      count = line.points.length,
      birdsAt = i => ((widths.left[i] + widths.right[i]) * ALONG * 0.9) / (band.room * band.room),
      most = line.ring ? count - 2 * margin : count - margin;
    let worth = 0;
    const worths = line.points.map(([x, z], i) =>
      i % 5 ? worth : (worth = worthAt(views, x, z).reduce((sum, share) => sum + share, 0))
    );
    for (let from = line.ring ? 0 : margin; from < count; from += 4) {
      let birds = 0,
        seen = 0,
        length = 0;
      while (birds < n && length < Math.min(LONGEST, line.ring ? most : most - from)) {
        const i = (from + length++) % count;
        birds += birdsAt(i);
        seen += birdsAt(i) * worths[i];
      }
      const wide = (birds * band.room * band.room) / (length * ALONG * 0.9);
      if (birds >= band.n[0] && wide > LEAST_WIDE)
        stretches.push({score: seen / n, line, widths, from, length});
    }
  }
  /* the best of them, some way from each other, are looked at again, with the trees */
  stretches.sort((a, b) => b.score - a.score);
  let best = null;
  const looked = [];
  for (const stretch of stretches) {
    if (looked.length >= LOOKS || (best && stretch.score < best.score)) break;
    if (looked.some(other => other.line === stretch.line && Math.abs(other.from - stretch.from) < 15)) continue;
    looked.push(stretch);
    const {points} = stretch.line;
    let open = 0,
      all = 0;
    for (let k = 2; k < stretch.length; k += 8) {
      const [x, z] = points[(stretch.from + k) % points.length],
        shown = worthAt(views, x, z),
        past = pastTrees(views, shown, posts, x, z, SEA + 0.5, 6);
      for (let i = 0; i < shown.length; i++) {
        open += past[i];
        all += shown[i];
      }
    }
    stretch.score *= all ? open / all : 0;
    if (!best || stretch.score > best.score) best = stretch;
  }
  if (!best || best.score < 2) return;
  const {line, widths} = best,
    count = line.points.length,
    path = [];
  for (let k = -MARGIN / ALONG; k <= best.length + MARGIN / ALONG; k++) {
    const i = line.ring ? (((best.from + k) % count) + count) % count : clamp(best.from + k, 0, count - 1);
    path.push([...line.points[i], Math.max(widths.left[i], 0.4), Math.max(widths.right[i], 0.4)]);
  }
  /* a place for each: how far along, and how far across as a share of how far the band reaches there. On a net of
     triangles, each bird well off its knot. The band is no ribbon: to either side it swells out to where the water ends
     and draws in to a third of that, it is thick in some places and thin in others, and frayed at its sides and
     ends */
  const spots = [],
    room = band.room * 0.78,
    end = best.length * ALONG;
  for (let row = 0; row * room * 0.87 < end; row++)
    for (let k = -Math.ceil(band.wide / room); k <= band.wide / room; k++) {
      const s = row * room * 0.87 + (R() - 0.5) * room * 0.8,
        off = (k + (row & 1) / 2) * room + (R() - 0.5) * room * 0.8,
        keep = R(),
        [x, z, left, right] = path[clamp(Math.round((s + MARGIN) / ALONG), 0, path.length - 1)],
        share = off > 0 ? off / left : off / right,
        thick = smooth(0.3, 0.68, fbm(s * 0.045 + W.nx, off * 0.12 + W.nz, 2)),
        reach = lerp(0.3, 1.12, smooth(0.34, 0.6, fbm(s * 0.035 + (off > 0 ? 31 : 7), W.nx + (off > 0 ? 3 : 11), 2))),
        frayed = fbm(x * 0.09 + 17, z * 0.09 + share, 2);
      if (Math.abs(share) > reach * (0.72 + 0.56 * frayed) || Math.abs(share) > 1) continue;
      if (keep > smooth(0, 26 * (0.4 + frayed), Math.min(s, end - s)) * (0.3 + 0.9 * thick)) continue;
      spots.push([s + MARGIN, clamp(share, -1, 1)]);
    }
  if (spots.length < band.n[0] * 0.8) return;
  /* no others of the kind stand about beside the band: they are in it */
  W.groups = W.groups.filter(group => group.air || group.species.def.latin !== def.latin);
  const kind = W.fauna.find(entry => entry.key === band.kind) || {key: band.kind, def};
  if (!W.fauna.includes(kind)) W.fauna.push(kind);
  const middle = path[path.length >> 1];
  W.groups.push({
    species: kind, n: MEMBERS, air: false, x: middle[0], z: middle[1], rad: 12, ph: 0,
    band: {
      path, along: ALONG, spots, march: MARCH, pace: PACE, phase: R() * TAU, own: R(), deep: band.deep, period: LOOP,
      rises: [], sheet: null, wind: null
    }
  });
}

/* the sheet that goes up now and then: the birds of one end of the band; and when. Rather of the end from which the way
   against the wind leads away from the others, for they run into the wind before they are off, but of the other where
   the eye would see nothing of that. Not at night, nor in a storm or in mist */
export function bandRises(W) {
  const group = W.groups.find(entry => entry.band);
  if (!group || W.when.hour === 'night' || UNSEEN.includes(W.when.weather)) return;
  const {band, species} = group,
    {path, spots} = band,
    R = mkRng(W.seed * 6113 + 5),
    last = path.length - 1,
    near = Math.min(20, last >> 2),
    many = Math.min(draw(R, bandOf(W).sheet), spots.length >> 2),
    turn = flightPace(species.def) * TURN,
    views = viewsOf(W),
    posts = postsOf(W),
    /* how far the way into the wind leads out of the band, at its beginning and at its end */
    out = [[0, near], [last, last - near]].map(
      ([end, inner]) => (path[inner][0] - path[end][0]) * W.wind.x + (path[inner][1] - path[end][1]) * W.wind.z
    ),
    order = spots.map((_, i) => i).sort((a, b) => spots[a][0] - spots[b][0]);
  for (const first of out[0] > out[1] ? [true, false] : [false, true]) {
    const birds = first ? order.slice(0, many) : order.slice(-many),
      from = spots[birds[0]][0],
      to = spots[birds[many - 1]][0],
      [x, z] = path[Math.round((from + to) / 2 / band.along)],
      radius = (to - from) / 2,
      shown = pastTrees(views, shownAt(views, x, z, SEA, turn), posts, x, z, SEA, radius);
    band.rises = risesOf(W, views, shown, x, z, radius, turn);
    if (!band.rises.length) continue;
    band.sheet = {birds, x, z, rad: radius, alarm: R() * TAU};
    band.wind = {...W.wind};
    return;
  }
}
