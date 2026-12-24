// STACKS: towers, fins and arches of old sandstone that stand up out of a plain of sand, as in the Tassili n'Ajjer and the
// Ennedi (stacks, of a region: in which shapes of land). They are what the weather has left of one great plate of rock, so
// the same beds run through all of them, at the same height: hard ones that stand out and soft ones that are eaten away
// (BEDS). A stack is a body of rings, one or two for every bed; an arch is two of them and the span between (paint/sandstone.js
// paints them). They stand in groups round the way of the eye, and here and there one in the middle that it goes round.
// Everything here is reckoned from the seed by dice of its own; nothing here draws anything.
import {AREA_HALF, TAU, clamp, smooth, lerp, mkRng, fbm, groundAt, valueNoise} from './world.js';

/* FROM: no nearer to the middle than this, in metres, stands what the eye does not go round; SKIRT: how far the sand lies
   against a foot, and how high */
const FROM = 176,
  SKIRT = [26, 3.4];

/* the beds from the ground up: from and to in metres over the plain, how far one stands out (out, in shares of the
   half width) and what it is of (hard: 0 to 1) */
function bedsOf(R) {
  const beds = [],
    between = (a, b) => lerp(a, b, R());
  let y = -3,
    hard = false;
  while (y < 150) {
    const thick = hard ? between(4.5, 11) : between(1.6, 4.2);
    beds.push({from: y, to: y + thick, hard: hard ? between(0.6, 1) : between(0, 0.35), tone: R(),
      out: hard ? between(-0.02, 0.05) : -between(0.07, 0.17)});
    y += thick;
    hard = !hard;
  }
  return beds;
}

/* the stacks of a world: W.stacks = {beds, bodies, spans, groups, at, lift, sun} */
export function stacksOf(W) {
  const R = mkRng(W.seed * 7879 + 43),
    between = (a, b) => lerp(a, b, R()),
    beds = bedsOf(R),
    bodies = [],
    spans = [],
    groups = [];
  /* one stack. long, wide: half its length and its width at the foot; high; turn: which way its length lies; taper: how
     much of its width is left at the top; waist: how much is eaten out of its foot (a mushroom); lean: how far its top stands aside */
  const body = (x, z, long, wide, high, turn, more = {}) => {
    const one = {
      x, z, long, wide, high, turn, taper: between(0.5, 0.86), waist: between(0, 0.12), shift: R() * 900,
        leanX: between(-0.05, 0.05) * high,
      leanZ: between(-0.05, 0.05) * high, joints: 2 + Math.floor(R() * 3), ragged: between(0.1, 0.2), ...more
    };
    one.cos = Math.cos(one.turn);
    one.sin = Math.sin(one.turn);
    one.r = Math.max(long, wide);
    bodies.push(one);
    return one;
  };
  /* AN ARCH: a fin with a window in it. gap: half how wide that is; rise: how high */
  const arch = (x, z, gap, rise, turn, scale = 1) => {
    const legs = [between(0.32, 0.46), between(0.55, 0.95)].map(share => share * gap + 1.6 * scale),
      wide = between(3, 4.4) * Math.sqrt(scale) + gap * 0.16,
      high = rise + gap * between(0.28, 0.5) + 2,
      heavy = R() < 0.5 ? 1 : -1,
      cos = Math.cos(turn),
      sin = Math.sin(turn),
      own = {taper: 0.86, waist: 0.03, leanX: 0, leanZ: 0, ragged: 0.09},
      made = [1, -1].map((side, i) => {
        const off = side * heavy * (gap + legs[i] * 0.94);
        return body(x + cos * off, z + sin * off, legs[i], wide * (i ? 1.2 : 1), high * (i ? between(1.02,
          1.25) : between(0.92, 1.02)), turn, own);
      });
    spans.push({x, z, gap, rise, high, wide: wide * 0.86, turn, cos, sin, legs: made, spring: rise * between(0.4, 0.62), shift: R() * 900,
      reach: gap + Math.min(...legs) * 0.9});
  };
  /* a group: some stacks on one line of the old plate, the highest in the middle of it, small ones at its ends */
  const group = (x, z, size, many, turn, withArch) => {
    groups.push({x, z, r: size * 1.3});
    if (withArch) {
      const gap = size * between(0.26, 0.36);
      arch(x, z, gap, gap * between(1.7, 2.5), turn + between(-0.3, 0.3), size / 40);
    }
    for (let i = 0, tries = 0; i < many && tries < many * 14; tries++) {
      const along = between(-1, 1),
        aside = between(-0.5, 0.5),
        high = size * lerp(1.15, 0.3, Math.pow(Math.abs(along), 0.8)) * between(0.6, 1.1),
        fin = R() < 0.4,
        long = fin ? high * between(0.32, 0.6) : high * between(0.16, 0.3) + 1.5,
        wide = fin ? long * between(0.3, 0.45) : long * between(0.7, 1),
        px = x + Math.cos(turn) * along * size * 1.25 - Math.sin(turn) * aside * size,
        pz = z + Math.sin(turn) * along * size * 1.25 + Math.cos(turn) * aside * size;
      if (Math.hypot(px, pz) - long < FROM && Math.hypot(x, z) > FROM) continue;
      /* they may lean shoulder to shoulder, but none stands in the window of an arch */
      if (bodies.some(o => Math.hypot(o.x - px, o.z - pz) < (o.r + long) * 0.72)) continue;
      if (spans.some(o => Math.hypot(o.x - px, o.z - pz) < o.gap * 2.3 + long)) continue;
      body(px, pz, long, wide, high, turn + between(-0.35, 0.35), fin ? {taper: between(0.75, 0.95)} : {});
      i++;
    }
  };
  /* the plate broke along lines that all run one way */
  const grain = R() * TAU,
    open = R() * TAU,
    middle = R();
  /* one in the middle of the loop: most often an arch, or a few towers */
  if (middle < 0.8) group(between(-14, 14), between(-14, 14), between(27, 38), 2 + Math.floor(R() * 3), grain, middle < 0.5);
  const near = 5 + Math.floor(R() * 3),
    withArch = Math.floor(R() * near);
  for (let i = 0; i < near; i++) {
    const bearing = open + 0.7 + ((TAU - 1.4) * (i + between(0.25, 0.75))) / near,
      size = between(38, 74),
      off = FROM + size * between(1, 1.7);
    group(Math.cos(bearing) * off, Math.sin(bearing) * off, size, 4 + Math.floor(R() * 5), grain + between(-0.25, 0.25),
      i === withArch || R() < 0.14);
  }
  /* and the rest of the plate, further off: a broken wall with gaps in it */
  const far = 9 + Math.floor(R() * 5);
  for (let i = 0; i < far; i++) {
    const bearing = open + 0.25 + ((TAU - 0.5) * (i + between(0.1, 0.9))) / far,
      off = between(430, 900),
      size = between(70, 125);
    group(Math.cos(bearing) * off, Math.sin(bearing) * off, size, 4 + Math.floor(R() * 4), grain + between(-0.3, 0.3), R() < 0.1);
  }

  /* how far out the foot of a stack a place is: under 1 inside it */
  const inside = (one, x, z) => {
    const dx = x - one.x,
      dz = z - one.z;
    return Math.hypot((dx * one.cos + dz * one.sin) / one.long, (dz * one.cos - dx * one.sin) / one.wide);
  };
  /* bodies by cells, for the ground is asked for at every place */
  const CELL = 60,
    cells = new Map(),
    key = (i, j) => i * 4096 + j;
  for (const one of bodies) {
    const reach = one.r + SKIRT[0];
    for (let i = Math.floor((one.x - reach) / CELL); i <= Math.floor((one.x + reach) / CELL); i++)
      for (let j = Math.floor((one.z - reach) / CELL); j <= Math.floor((one.z + reach) / CELL); j++) {
        if (!cells.has(key(i, j))) cells.set(key(i, j), []);
        cells.get(key(i, j)).push(one);
      }
  }
  const NONE = [],
    near2 = (x, z) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || NONE;
  /* whether rock stands at a place, with room m round it */
  const at = (x, z, room = 0) => near2(x, z).some(one => inside(one, x, z) < 1 + room / one.wide);
  /* how much higher the ground lies for them: sand that the wind has laid against the foot, more on one side of it; and
     within the rock a step up, so that nothing walks or grows there (it is never seen) */
  const lift = (x, z) => {
    let sand = 0,
      core = 0;
    for (const one of near2(x, z)) {
      const share = inside(one, x, z),
        off = (share - 1) * one.wide,
        tall = SKIRT[1] * clamp(one.high / 40, 0.25, 1.2) * (0.5 + 0.9 * valueNoise(x * 0.03 + one.shift, z * 0.03));
      sand = Math.max(sand, tall * Math.pow(1 - smooth(-2, SKIRT[0] * clamp(one.high / 34, 0.3, 1), off), 1.5));
      core = Math.max(core, clamp((-off - 1.3) * 1.6, 0, 4.5));
    }
    return sand + core;
  };
  /* THE SUN at a place that a stack may stand before: 1, or 0 in the shade. Each is taken as an upright pillar, a little
     slimmer than it is; way: to the sun */
  const solids = [
    ...bodies.map(one => ({...one, low: -9, top: one.high * 0.97, a: one.long * 0.9, b: one.wide * 0.9})),
    ...spans.map(one => ({...one, low: lerp(one.spring, one.rise, 0.75), top: one.high * 0.97, a: one.reach,
      b: one.wide * 0.9, r: one.reach}))
  ];
  const sun = (x, y, z, way) => {
    const flat = Math.hypot(way[0], way[2]) || 1e-6,
      dx = way[0] / flat,
      dz = way[2] / flat,
      climb = Math.max(way[1], 0.01) / flat;
    for (const one of solids) {
      const px = one.x - x,
        pz = one.z - z,
        along = px * dx + pz * dz,
        r = Math.max(one.a, one.b);
      if (along < -r || Math.abs(px * dz - pz * dx) > r || y + climb * (along - r) > one.top) continue;
      /* the ray against the ellipse, in the stack's own measure */
      const ox = -(px * one.cos + pz * one.sin) / one.a,
        oz = -(pz * one.cos - px * one.sin) / one.b,
        wx = (dx * one.cos + dz * one.sin) / one.a,
        wz = (dz * one.cos - dx * one.sin) / one.b,
        a = wx * wx + wz * wz,
        b = ox * wx + oz * wz,
        c = ox * ox + oz * oz - 1,
        d = b * b - a * c;
      if (d <= 0) continue;
      const root = Math.sqrt(d),
        t0 = Math.max((-b - root) / a, 0),
        t1 = (-b + root) / a;
      if (t1 <= t0) continue;
      const y0 = y + climb * t0,
        y1 = y + climb * t1;
      if (y0 < one.top && y1 > one.low) return 0;
    }
    return 1;
  };
  W.stacks = {beds, bodies, spans, groups, at, lift, sun, grain};
}

/* what has fallen off them and lies about their feet: heaps of blocks on the side the wind keeps clear of sand */
export function rubble(W) {
  const R = mkRng(W.seed * 9391 + 71);
  for (const one of W.stacks.bodies) {
    if (Math.hypot(one.x, one.z) > AREA_HALF - 40) continue;
    const many = Math.round(lerp(2, 9, R()) * clamp(one.high / 34, 0.4, 1.6)),
      side = R() * TAU;
    for (let i = 0; i < many; i++) {
      const angle = side + (R() - 0.5) * 2.6,
        out = 1.06 + (0.1 + 0.5 * R() * R()) * clamp(9 / one.wide, 0.5, 2),
        [x, , z] = skinAt(one, 0, angle, out);
      if (W.stacks.at(x, z)) continue;
      W.boulders.push({x, z, y: groundAt(W, x, z), s: lerp(0.5, 2.6, R() * R()) * clamp(one.high / 40, 0.6, 1.2), r: R()});
    }
  }
}

/* HOW FAR OUT A STACK GOES at a height over the plain and on a bearing of its own (0: along its length): its bed, its joints
   (upright cracks that part it into pillars), and what the wind has taken off its foot. In shares of its half width */
export function outAt(one, bed, height, angle) {
  const up = clamp(height / one.high, 0, 1),
    joint = Math.pow(Math.abs(Math.cos(angle * one.joints * 0.5 + one.shift)), 10),
    grain = fbm(Math.cos(angle) * 1.7 + one.shift, Math.sin(angle) * 1.7 + height * 0.045, 2) - 0.5,
    foot = one.waist * (1 - smooth(0.02, 0.22, up)),
    /* the top is worn round */
    crown = 1 - 0.42 * Math.pow(smooth(0.8, 1, up), 1.6);
  return (lerp(1, one.taper, Math.pow(up, 1.2)) + bed.out - foot) * (1 + 2 * one.ragged * grain) * (1 - 0.13 * joint) * crown;
}
/* a place on its skin: height over the plain, angle, out (outAt) */
export function skinAt(one, height, angle, out) {
  /* squarer than an ellipse: joints cut it in flat faces */
  const c = Math.cos(angle),
    s = Math.sin(angle),
    square = 1 / Math.pow(Math.pow(Math.abs(c), 2.7) + Math.pow(Math.abs(s), 2.7), 1 / 2.7),
    along = c * square * one.long * out,
    aside = s * square * one.wide * out,
    up = height / one.high;
  return [
    one.x + along * one.cos - aside * one.sin + one.leanX * up, height,
    one.z + along * one.sin + aside * one.cos + one.leanZ * up
  ];
}
