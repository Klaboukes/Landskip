// DUNES: long smooth hills of sand with a sharp crest, which stand round and beyond a gentle floor of grass and clay
// pans, as the mountains stand round a valley (the shape `dunes` in LAYOUTS, world.js; the Namib asks for it). A dune is
// its crest: a line that sweeps down from a summit in one long curve, and from that line the sand falls away on both
// sides, gently where the wind comes from and steeply in its lee. So the crest is one clean edge however it is looked at,
// and the brush can lay its strokes along it (paint/sands.js). Everything here is reckoned from the seed by dice of its
// own; nothing here draws anything.
import {TAU, clamp, smooth, lerp, mkRng, fbm} from './world.js';
import {windOf} from './wind.js';
import {lakesOf} from './oasis.js';

/* FLOOR: how far from the middle the floor goes that the eye travels over; LEE, WINDWARD: how steep the two sides of a
   dune are just under the crest, as its slope: sand slides at 0.67, and is gentler where the wind packs it. No crest climbs as
   steeply as that itself, or it would be lost in the side of its own summit;
   FOOT: a face is steepest at the crest and runs out on the floor (the power of that curve) */
const FLOOR = [112, 158],
  LEE = 0.66,
  WINDWARD = 0.5,
  FOOT = 1.28;
/* the crests are found through cells this wide, out to where the ground ends (RINGS in paint.js) */
const CELL = 24,
  REACH = 1440,
  CELLS = (2 * REACH) / CELL;

/* one crest: from a place, on a bearing that swings as it goes, as a line of points a step apart, each with the height
   of the crest there. tall(share of the way): that height */
function crest(from, bearing, length, step, swing, tall) {
  const count = Math.max(4, Math.round(length / step)),
    points = [];
  let [x, z] = from;
  for (let i = 0; i <= count; i++) {
    const along = i / count,
      way = bearing + swing(along);
    points.push([x, z, Math.max(tall(along), 0)]);
    x += (Math.cos(way) * length) / count;
    z += (Math.sin(way) * length) / count;
  }
  return points;
}

/* the dunes of a world: W.dunes = {crests, at, near, panAt, bareAt}. rim: they stand on the horizon alone, over one half of
   it, where a plain ends against the sand */
export function dunesOf(W, rim = false) {
  const R = mkRng(W.seed * 6701 + 29),
    between = (a, b) => lerp(a, b, R()),
    /* the wind that built them is the wind of the world (windOf: the same throw) */
    wind = windOf(mkRng(W.seed * 8123 + 61)(), 1, false),
    crests = [],
    scale = between(0.86, 1.18);
  /* a star dune: a summit with three or four arms. One comes down toward the floor, in a long S: that is the one line
     the eye follows up the dune; the others go out to the sides and join it to the next */
  const star = (bearing, off, height, step, front) => {
    const top = [Math.cos(bearing) * off, Math.sin(bearing) * off],
      inward = bearing + Math.PI,
      side = R() < 0.5 ? 1 : -1,
      fall = power => along => height * Math.pow(1 - along, power);
    /* over a shoulder: the crest sinks from the summit, runs nearly level to a lesser one, and then comes down */
    const shoulder = (at, share) => along =>
      height *
      (along < at
        ? lerp(1, share, along / at) - 0.1 * Math.sin((Math.PI * along) / at)
        : share * Math.pow(1 - (along - at) / (1 - at), 1.12));
    const arm = (way, length, bend, power, tall = fall(power)) => {
      const phase = between(-0.4, 0.4);
      crests.push(
        crest(top, way, length, step, along => bend * Math.sin(along * 4.4 + phase) - bend * Math.sin(phase), tall)
      );
    };
    arm(inward + side * between(0.05, 0.4), front, -side * between(0.55, 0.95), between(1.0, 1.12));
    /* one side runs out long and low, the other comes down short: no dune is a pyramid */
    const wide = height * between(3.4, 4.2);
    arm(
      inward + side * between(1.5, 1.95), wide * between(1.3, 1.7), side * between(0.5, 0.95), 1,
      shoulder(between(0.34, 0.5), between(0.56, 0.74))
    );
    arm(inward - side * between(1.45, 1.9), wide * between(0.72, 0.9), -side * between(0.4, 0.8), between(1.05, 1.25));
    if (R() < 0.7) arm(bearing + between(-0.5, 0.5), height * between(2.6, 3.6), between(-0.6, 0.6), 1.2);
  };
  /* long dunes: ridges side by side that all run one way, with a street between them where the floor is. Their crest
     wanders to and fro and rises and falls, and from its high places a spur comes down into the street */
  const long = (across, way, height, step, spurs) => {
    const phase1 = R() * TAU,
      phase2 = R() * TAU,
      wave1 = between(260, 380),
      wave2 = between(110, 150),
      length = 2300,
      points = [],
      sideX = -Math.sin(way),
      sideZ = Math.cos(way);
    const crestAt = along => {
      const off =
        across + 26 * Math.sin((along / wave1) * TAU + phase1) + 7 * Math.sin((along / wave2) * TAU + phase2);
      return [Math.cos(way) * along + sideX * off, Math.sin(way) * along + sideZ * off];
    };
    /* its crest goes from summit to summit in hanging curves, as a rope does: sharp at the summits, never a dome */
    const spans = [];
    for (let at = -length / 2 - 200; at < length / 2 + 400; at += between(150, 270))
      spans.push([at, height * between(0.72, 1.15)]);
    const tallAt = along => {
      let i = 0;
      while (spans[i + 1][0] < along) i++;
      const share = (along - spans[i][0]) / (spans[i + 1][0] - spans[i][0]);
      return lerp(spans[i][1], spans[i + 1][1], share) * (1 - 0.46 * Math.pow(Math.sin(Math.PI * share), 0.8));
    };
    for (let along = -length / 2; along <= length / 2; along += step) points.push([...crestAt(along), tallAt(along)]);
    crests.push(points);
    if (!spurs) return;
    for (const [along] of spans) {
      if (Math.abs(along) > 420) continue;
      const top = tallAt(along),
        side = R() < 0.5 ? 1 : -1,
        inward = way + (across > 0 ? -Math.PI / 2 : Math.PI / 2);
      const bend = between(0.45, 0.8);
      crests.push(
        crest(
          crestAt(along), inward + side * between(0.2, 0.6), Math.abs(across) - between(FLOOR[0] + 18, FLOOR[1]), 8,
          share => -side * bend * Math.sin(share * 4.2), share => top * Math.pow(1 - share, 1.08)
        )
      );
    }
  };
  /* a long low dune of pale sand (oasis, of a region): a crest that goes round part of the floor in one slow curve, from
     summit to summit, and sinks to nothing at both ends; from its summits spurs come down in an S. No pyramids */
  const swell = (bearing, off, height, length, step, spurs) => {
    const bend = between(0.5, 1.1),
      way = bearing + Math.PI / 2 - bend / 2 + between(-0.25, 0.25),
      half = length / 2,
      waves = between(1.6, 3.1),
      phase = R() * TAU,
      from = [Math.cos(bearing) * off - Math.cos(way) * half, Math.sin(bearing) * off - Math.sin(way) * half],
      tall = along =>
        height * Math.pow(Math.sin(Math.PI * clamp(along, 0, 1)),
          0.62) * (0.72 + 0.28 * Math.abs(Math.sin(along * waves * Math.PI + phase))),
      line = crest(from, way, length, step, along => bend * along + 0.24 * Math.sin(along * 7 + phase), tall);
    crests.push(line);
    for (let i = 0; i < spurs; i++) {
      const [x, z, top] = line[Math.floor(line.length * clamp((i + between(0.25, 0.75)) / spurs, 0.15, 0.85))],
        side = R() < 0.5 ? 1 : -1,
        inward = Math.atan2(-z, -x),
        swing = between(0.5, 0.9),
        room = Math.hypot(x, z) - FLOOR[0] - 14;
      if (room > 24)
        crests.push(crest([x, z], inward + side * between(0.3, 0.7), Math.min(room, top * between(3, 4.4)), step,
          along => -side * swing * Math.sin(along * 4.2),
          along => top * 0.96 * Math.pow(1 - along, 1.06)));
    }
  };
  const soft = !rim && W.biomeDef.oasis;
  let greatest = null; /* which way the great dune stands, or the ridge beside a street */
  const streets = !rim && !soft && R() < 0.4,
    /* the way out: where the floor goes on between the dunes and only far ones close it */
    open = R() * TAU;
  if (soft) {
    greatest = open + Math.PI + between(-0.5, 0.5);
    const height = between(72, 96) * scale;
    star(greatest, 150 + height * 2.2, height, 8, 150 + height * 2.2 - between(FLOOR[0], FLOOR[0] + 16));
    const count = 4 + Math.floor(R() * 2);
    for (let i = 0; i < count; i++)
      swell(open + 0.6 + ((TAU - 1.2) * (i + between(0.3, 0.7))) / count, between(214, 270), between(36, 64) * scale,
        between(240, 360), 8, 2);
    for (let i = 0; i < 7; i++)
      swell(open + (TAU * (i + between(-0.3, 0.3))) / 7, between(440, 620), between(64, 108) * scale, between(480, 760), 17, 2);
    for (let i = 0; i < 8; i++)
      swell(open + (TAU * (i + between(-0.3, 0.3))) / 8, between(800, 1020), between(96, 156) * scale, between(760, 1150), 34, 1);
  } else if (rim) {
    for (const [n, near, far, low, high, step] of [[5, 640, 740, 60, 92, 17], [8, 940, 1100, 100, 160, 34]])
      for (let i = 0; i < n; i++) {
        const height = between(low, high) * scale;
        const bearing = open + (Math.PI * 1.15 * (i + between(-0.3, 0.3))) / n;
        star(bearing, between(near, far), height, step, height * between(2.4, 3));
      }
  } else if (streets) {
    const way = open;
    greatest = way + Math.PI / 2;
    for (const side of [1, -1]) {
      long(side * between(272, 312), way, between(54, 78) * scale, 9, true);
      long(side * between(560, 640), way + between(-0.03, 0.03), between(74, 104) * scale, 18, false);
      long(side * between(900, 1000), way, between(100, 135) * scale, 34, false);
    }
  } else {
    const count = 6 + Math.floor(R() * 2),
      gap = between(0.9, 1.5),
      great = Math.floor(R() * count);
    for (let i = 0; i < count; i++) {
      const bearing = open + gap / 2 + ((TAU - gap) * (i + 0.5 + between(-0.16, 0.16))) / count,
        /* one of them is the great dune of the place */
        height = (i === great ? between(88, 112) : between(42, 80)) * scale,
        off = 138 + height * between(2.3, 2.6);
      if (i === great) greatest = bearing;
      star(bearing, off, height, 8, off - between(FLOOR[0] + 16, FLOOR[1] - 8));
    }
    const behind = 8 + Math.floor(R() * 3);
    for (let i = 0; i < behind; i++) {
      const height = between(78, 130) * scale;
      star(open + (TAU * (i + between(-0.25, 0.25))) / behind, between(520, 660), height, 17, height * between(2.4, 3));
    }
    for (let i = 0; i < 11; i++) {
      const height = between(105, 165) * scale;
      star(open + (TAU * (i + between(-0.3, 0.3))) / 11, between(880, 1080), height, 34, height * between(2.4, 3));
    }
  }

  /* PIECES: every crest cut at its points, in a list for each cell the sand below it reaches. A piece: where it begins,
     its way (a unit step) and length, the height of the crest at both ends, which crest it is of; and aside: the sand at
     a place comes down from a little further up the crest than straight across, by so much for every metre off it */
  const pieces = [],
    cells = Array.from({length: CELLS * CELLS}, () => []);
  crests.forEach((points, which) => {
    for (let i = 0; i < points.length - 1; i++) {
      const [x0, z0, h0] = points[i],
        [x1, z1, h1] = points[i + 1],
        length = Math.hypot(x1 - x0, z1 - z0) || 1,
        dx = (x1 - x0) / length,
        dz = (z1 - z0) / length,
        climb = (h1 - h0) / length,
        aside = clamp(climb / Math.sqrt(Math.max(WINDWARD * WINDWARD - climb * climb, 0.01)), -1.6, 1.6) * 0.8,
        reach = (Math.max(h0, h1) * FOOT) / WINDWARD;
      pieces.push({x: x0, z: z0, dx, dz, length, h0, climb, aside, which});
      const cellOf = v => clamp(Math.floor((v + REACH) / CELL), 0, CELLS - 1),
        from = [cellOf(Math.min(x0, x1) - reach), cellOf(Math.min(z0, z1) - reach)],
        to = [cellOf(Math.max(x0, x1) + reach), cellOf(Math.max(z0, z1) + reach)];
      for (let row = from[1]; row <= to[1]; row++)
        for (let column = from[0]; column <= to[0]; column++) {
          /* only the cells it comes to, not the corners of the square round it */
          const midX = (column + 0.5) * CELL - REACH - (x0 + x1) / 2,
            midZ = (row + 0.5) * CELL - REACH - (z0 + z1) / 2;
          if (Math.hypot(midX, midZ) < reach + length / 2 + CELL * 0.72)
            cells[row * CELLS + column].push(pieces.length - 1);
        }
    }
  });
  /* of each cell only the pieces that can be the highest somewhere in it */
  const room = CELL * 0.7072,
    low = new Float64Array(pieces.length);
  cells.forEach((list, cell) => {
    if (!list.length) return;
    const midX = ((cell % CELLS) + 0.5) * CELL - REACH,
      midZ = (Math.floor(cell / CELLS) + 0.5) * CELL - REACH,
      best = new Map();
    for (const k of list) {
      const piece = pieces[k],
        px = midX - piece.x,
        pz = midZ - piece.z,
        across = Math.abs(px * piece.dz - pz * piece.dx),
        along = clamp(px * piece.dx + pz * piece.dz + across * piece.aside, 0, piece.length),
        off = Math.hypot(px - piece.dx * along, pz - piece.dz * along),
        top = piece.h0 + piece.climb * along,
        sandAt = (far, slope) => {
          const t = (far * slope) / (Math.max(top, 0.01) * FOOT);
          return t >= 1 ? 0 : top * Math.pow(1 - t, FOOT);
        };
      low[k] = sandAt(off + room, LEE);
      piece.high = sandAt(Math.max(off - room, 0), WINDWARD) + Math.abs(piece.climb) * piece.length;
      best.set(piece.which, Math.max(best.get(piece.which) || 0, low[k]));
    }
    const most = Math.max(...best.values());
    cells[cell] = list.filter(k => {
      const {high, which} = pieces[k];
      return high > 0 && high >= best.get(which) && high > most - 3;
    });
  });
  /* THE SAND AT A PLACE lies as high as the highest that any piece of a crest sends down to it: so it has no step in it,
     however a crest winds, and it is what sand does. Where two crests come together the hollow between them is rounded
     (HOLLOW). Written into out: h, how high the sand lies over the floor; off, how far off the place of the crest is that
     it comes down from; (nx, nz), the way it comes down; (tx, tz), the way the crest runs there; slope, how steep it is
     under the crest, by how far it faces away from the wind; top, how high the crest is there; which crest */
  const HOLLOW = 2.6,
    found = {h: 0, off: 1e9, nx: 1, nz: 0, tx: 0, tz: 1, slope: 0.5, top: 0, which: -1};
  function seek(x, z, out) {
    out.h = 0;
    out.off = 1e9;
    out.which = -1;
    if (x <= -REACH || x >= REACH || z <= -REACH || z >= REACH) return out;
    const list = cells[Math.floor((z + REACH) / CELL) * CELLS + Math.floor((x + REACH) / CELL)];
    if (!list.length) return out;
    let highest = 0,
      height = 0;
    /* the pieces of one crest follow each other in the list */
    for (let k = 0; k < list.length; ) {
      const which = pieces[list[k]].which;
      let own = 0;
      for (; k < list.length && pieces[list[k]].which === which; k++) {
        const piece = pieces[list[k]],
          px = x - piece.x,
          pz = z - piece.z,
          across = Math.abs(px * piece.dz - pz * piece.dx),
          along = clamp(px * piece.dx + pz * piece.dz + across * piece.aside, 0, piece.length),
          top = piece.h0 + piece.climb * along,
          ax = px - piece.dx * along,
          az = pz - piece.dz * along,
          off = Math.sqrt(ax * ax + az * az) + 1e-6;
        if (top - (off * WINDWARD) / FOOT <= own) continue;
        const lee = (ax * wind.x + az * wind.z) / off,
          slope = lerp(WINDWARD, LEE, smooth(-0.55, 0.55, lee)),
          t = (off * slope) / (top * FOOT);
        if (t >= 1 || top * (1 - t) <= own) continue;
        const sand = top * Math.pow(1 - t, FOOT);
        if (sand <= own) continue;
        own = sand;
        if (sand <= highest) continue;
        highest = sand;
        const left = off > 0.02 ? 1 : 0;
        out.off = off;
        out.nx = left ? ax / off : piece.dz;
        out.nz = left ? az / off : -piece.dx;
        out.tx = piece.dx;
        out.tz = piece.dz;
        out.slope = slope;
        out.top = top;
        out.which = which;
      }
      if (!own) continue;
      const close = Math.max(HOLLOW - Math.abs(own - height), 0) / HOLLOW;
      height = Math.max(height, own) + (height > 0 ? close * close * HOLLOW * 0.25 : 0);
    }
    out.h = height * smooth(FLOOR[0] - 14, FLOOR[0] + 22, Math.hypot(x, z));
    return out;
  }
  /* THE SAME PLACE AGAIN. Who paints a place asks for it time and again (its height, its colour, its light), and the
     ground past the map asks at every place for the place on the map's edge beside it as well (groundAt in world.js).
     The search is the dear part of a world of dunes, so the last two places are kept with what was found there.
     latest: which of the two was asked for last; the other gives way to a new place */
  const kept = [{...found, x: NaN, z: NaN}, {...found, x: NaN, z: NaN}];
  let latest = 0;
  function near(x, z, out = found) {
    let was = kept[latest];
    if (was.x !== x || was.z !== z) {
      latest = 1 - latest;
      was = kept[latest];
      if (was.x !== x || was.z !== z) {
        seek(x, z, was);
        was.x = x;
        was.z = z;
      }
    }
    out.h = was.h;
    out.off = was.off;
    out.which = was.which;
    /* where no crest sends sand, the search writes no more than that: the rest of out stays what it was */
    if (was.which < 0) return out;
    out.nx = was.nx;
    out.nz = was.nz;
    out.tx = was.tx;
    out.tz = was.tz;
    out.slope = was.slope;
    out.top = was.top;
    return out;
  }
  const own = {...found},
    at = (x, z) => near(x, z, own).h;

  /* THE PANS: flat floors of pale clay, white in the sun, where a river that seldom runs ends against the dunes. Each is
     a few rounds run together; panAt: how much of one there is at a place, with an edge that wanders */
  const pans = [],
    lake = W.biomeDef.oasis && !rim ? lakesOf(W, greatest) : null, /* water there instead (oasis.js) */
    panCount = rim || lake ? 0 : 2 + Math.floor(R() * 2);
  for (let i = 0; i < panCount; i++) {
    const bearing = open + Math.PI + (TAU * (i + between(-0.2, 0.2))) / panCount,
      off = between(38, 92),
      wide = between(24, 44),
      way = R() * TAU,
      x = Math.cos(bearing) * off,
      z = Math.sin(bearing) * off;
    for (const [along, share] of [[0, 1], [0.95, 0.72], [-0.8, 0.6]])
      pans.push([x + Math.cos(way) * wide * along, z + Math.sin(way) * wide * along, wide * share]);
  }
  const panAt = (x, z) => {
    let most = -1;
    for (const [px, pz, r] of pans) {
      const off = Math.hypot(x - px, z - pz);
      if (off < r * 1.5) most = Math.max(most, 1 - off / r);
    }
    return most < -0.5 ? 0 : smooth(-0.04, 0.05, most + (fbm(x * 0.06 + W.nx, z * 0.06 + W.nz, 2) - 0.5) * 0.7);
  };
  /* how bare the ground is: nothing grows on a pan, and up a dune the grass thins out and is gone */
  const bareAt = (x, z) => {
    const uneven = (fbm(x * 0.05 + W.nz, z * 0.05 + W.nx, 2) - 0.5) * 6;
    return Math.max(panAt(x, z), smooth(1.2, 8, at(x, z) + uneven));
  };
  W.dunes = {open, crests, pans, near, at, panAt, bareAt, wind, streets, foot: FOOT, lake};
}

/* THE DEAD TREES OF A PAN: a few to a dozen, far apart and uneven, with room round each, as they stood when water still
   came here. free: whether a place is out of the way of the eye */
export function panTrees(W, free) {
  const R = mkRng(W.seed * 9203 + 17),
    trees = [],
    n = 5 + Math.floor(R() * 9);
  for (let tries = 0; tries < 600 && trees.length < n; tries++) {
    const [px, pz, wide] = W.dunes.pans[Math.floor(R() * W.dunes.pans.length)],
      angle = R() * TAU,
      out = wide * 0.95 * Math.sqrt(R()),
      x = px + Math.cos(angle) * out,
      z = pz + Math.sin(angle) * out,
      s = 0.55 + 0.6 * R(),
      r = R(),
      room = 9 + 12 * R();
    if (W.dunes.panAt(x, z) < 0.7 || !free(x, z)) continue;
    if (trees.some(other => Math.hypot(other.x - x, other.z - z) < room)) continue;
    trees.push({x, z, s, r});
  }
  return trees;
}
