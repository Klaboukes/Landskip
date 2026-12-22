// THE GREAT SCHOOL of a kelp forest: where the seed gives the forest sardines, they are one school of tens of thousands
// that goes round in the open water over the rocks. Nothing of the world is made for it: the land, the light, the plants
// and the eye's loop are what they would be without it. Here is which world has one, how many fish it has, and the
// course it swims; shoal.js puts every fish in its place and paints them.
import {TAU, clamp, lerp, smooth, mkRng, MAP, groundAt, eyeAt} from './world.js';

/* on: false leaves the great school out of every world: the sardines are then a school of some 1500, as any other kind.
   n: how many fish; long, wide, high: half of what the school measures, in metres: 40,000 fish are then some 30 to a
   cubic metre, a good body length apart; pace: how fast they swim (nature.js has the same); guides: how many of them the
   page itself knows the place of, for the eye that is sent to them; round: how many places its course is laid out in;
   clear: how much water it keeps under it and over it */
export const GREAT = {
  on: true, n: [36000, 46000], long: 10, wide: 5.2, high: 3.8, guides: 48, round: 4096, clear: [1.6, 1.4]
};
/* the seconds the eye takes for its loop (eye.js), as begin in world.js counts them */
const LOOP = 780;

/* its groups are taken out of the world before the place is chosen where the eye begins, and greatSchool puts the great
   one in after it: so that its course can be laid where the eye will be looking */
export function takeSardines(W) {
  if (!GREAT.on || !W.under || W.biome !== 'kelp' || W.when.hour === 'night') return null;
  const here = W.groups.filter(group => group.species.key === 'sardine');
  if (!here.length) return null;
  W.groups = W.groups.filter(group => !here.includes(group));
  return here[0];
}

/* THE COURSE: a ring round some middle, a little out of round, on which the school swings from side to side: so it turns
   now this way, now that. A ring of the dice; [x, z] at an angle of it, without the swing (0) or with it (1) */
const ringAt = (ring, angle, swing) => {
  const radius =
    ring.rad * (1 + 0.09 * Math.sin(2 * angle + ring.p1) + 0.05 * Math.sin(3 * angle + ring.p2)) +
    swing * ring.swing * Math.sin(ring.times * angle + ring.p3);
  return [ring.cx + Math.cos(angle) * radius, ring.cz + Math.sin(angle) * radius];
};
/* laid out at even steps of the way: x, y, z and how sharply it turns there (one over the radius, to the right more than
   0), and which way the ring goes there, without the swing (turning), for the lie of the school as a whole. The height:
   as high over the ground as the seed gave the sardines, but clear of what lies under the whole of the school, and of the
   surface */
export function courseOf(W, ring) {
  const fine = 1440,
    places = GREAT.round,
    points = [],
    along = [0];
  for (let i = 0; i <= fine; i++) {
    const angle = (ring.dir * i * TAU) / fine;
    points.push(ringAt(ring, angle, 1));
    if (i) along.push(along[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  }
  const length = along[fine],
    height = heights(W, ring, points),
    at = new Float32Array(places * 4),
    lie = new Float32Array(places);
  let j = 0,
    before = 0;
  for (let i = 0; i < places; i++) {
    const want = (length * i) / places;
    while (along[j + 1] < want) j++;
    const t = (want - along[j]) / (along[j + 1] - along[j]),
      angle = (ring.dir * (j + t) * TAU) / fine,
      [x, z] = ringAt(ring, angle, 1),
      [x0, z0] = ringAt(ring, angle - ring.dir * 0.002, 0),
      [x1, z1] = ringAt(ring, angle + ring.dir * 0.002, 0);
    at[i * 4] = x;
    at[i * 4 + 1] = lerp(height[j], height[(j + 1) % fine], t);
    at[i * 4 + 2] = z;
    let bearing = Math.atan2(z1 - z0, x1 - x0);
    if (i) bearing = before + Math.atan2(Math.sin(bearing - before), Math.cos(bearing - before));
    lie[i] = before = bearing;
  }
  /* how sharply it turns, over some two metres to each side */
  const step = Math.max(1, Math.round((2 * places) / length)),
    ds = (step * length) / places;
  for (let i = 0; i < places; i++) {
    const a = ((i - step + places) % places) * 4,
      b = i * 4,
      c = ((i + step) % places) * 4,
      vx = (at[c] - at[a]) / 2 / ds,
      vz = (at[c + 2] - at[a + 2]) / 2 / ds,
      ax = (at[c] - 2 * at[b] + at[a]) / ds / ds,
      az = (at[c + 2] - 2 * at[b + 2] + at[a + 2]) / ds / ds;
    at[b + 3] = vx * az - vz * ax;
  }
  return {length, at, lie};
}
function heights(W, ring, points) {
  const count = points.length - 1,
    foot = new Float64Array(count),
    out = new Float64Array(count),
    [under, over] = GREAT.clear;
  for (let i = 0; i < count; i += 8) {
    const [x, z] = points[i];
    let ground = groundAt(W, x, z);
    for (let k = 0; k < 10; k++) {
      const off = k < 5 ? 5 : 10,
        bearing = (k * TAU) / 5;
      ground = Math.max(ground, groundAt(W, x + Math.cos(bearing) * off, z + Math.sin(bearing) * off));
    }
    const low = ground + GREAT.high + under,
      high = W.surf - GREAT.high - over;
    foot[i] = Math.min(Math.max(ground + ring.alt * 0.8, low), high);
  }
  for (let i = 0; i < count; i++) {
    const from = i - (i % 8);
    foot[i] = lerp(foot[from], foot[(from + 8) % count], (i % 8) / 8);
  }
  /* and it rises and sinks slowly: a thirtieth of the round to each side is taken together, twice */
  const wide = Math.round(count / 30);
  for (const [source, target] of [[foot, out], [out, foot]]) {
    let sum = 0;
    for (let k = -wide; k <= wide; k++) sum += source[(k + count) % count];
    for (let i = 0; i < count; i++) {
      target[i] = sum / (2 * wide + 1);
      sum += source[(i + wide + 1) % count] - source[(i - wide + count) % count];
    }
  }
  return foot;
}

/* THE SCHOOL OF THIS WORLD, dice of its own. Of some rings the one that the eye, on its loop as it is, sees best in its
   first ten minutes, and best of all in the first of them: some of it from afar and some from near by, and never so that
   it goes through the middle of the school. The group it gives has `great`: how many fish, the ring, where on it the
   school is when the world opens (share of the round) and what its own swells and swings begin with (far) */
export function greatSchool(W, was) {
  const R = mkRng(W.seed * 6733 + 19),
    pace = was.species.def.speed,
    looks = [];
  for (let second = 10; second <= 600; second += 10) {
    const [x, z, y, lookX, lookZ] = eyeAt(W, W.eye.dir * (W.eye.start + second / LOOP) * TAU),
      far = Math.hypot(lookX - x, lookZ - z) || 1;
    looks.push([x, y, z, (lookX - x) / far, (lookZ - z) / far, second]);
  }
  let best = null,
    bestWorth = -1e9;
  for (let i = 0; i < 240; i++) {
    const off = R() * TAU,
      out = Math.sqrt(R()) * 75,
      rad = lerp(30, 52, R()),
      ring = {
        cx: W.mid[0] + Math.cos(off) * out, cz: W.mid[1] + Math.sin(off) * out, rad, dir: R() < 0.5 ? 1 : -1,
        swing: lerp(3.6, 5, R()), times: Math.round((TAU * rad) / 62), p1: R() * TAU, p2: R() * TAU, p3: R() * TAU,
        alt: was.alt
      },
      at = R(),
      about = TAU * rad * 1.05;
    let near = 0,
      afar = 0,
      through = 0,
      dry = 0;
    for (let k = 0; k < 12; k++) {
      const [x, z] = ringAt(ring, (k * TAU) / 12, 1);
      if (Math.abs(x) > MAP * 0.44 || Math.abs(z) > MAP * 0.44) dry += 3;
      dry += smooth(0, 3, 2 * GREAT.high + GREAT.clear[0] + GREAT.clear[1] - (W.surf - groundAt(W, x, z)));
    }
    for (const [x, y, z, aheadX, aheadZ, second] of looks) {
      const [schoolX, schoolZ] = ringAt(ring, ring.dir * (at + (second * pace) / about) * TAU, 1),
        dx = schoolX - x,
        dz = schoolZ - z,
        distance = Math.hypot(dx, dz) || 1,
        inView = smooth(0.62, 0.88, (dx * aheadX + dz * aheadZ) / distance),
        early = second < 170 ? 2.5 : second < 320 ? 1.5 : 1;
      through += smooth(15, 9, distance);
      near += early * inView * smooth(12, 16, distance) * smooth(32, 24, distance);
      afar += early * inView * smooth(24, 32, distance) * smooth(66, 48, distance);
    }
    const worth = Math.min(near, 14) + 0.8 * Math.min(afar, 16) + 0.15 * (near + afar) - 3 * through - 4 * dry;
    if (worth > bestWorth) {
      bestWorth = worth;
      best = {ring, at};
    }
  }
  const {ring, at} = best;
  W.groups.push({
    species: was.species, n: GREAT.guides, air: true, cx: ring.cx, cz: ring.cz, rad: ring.rad, ph: at * TAU, alt: was.alt,
    dir: 1, r: was.r, great: {n: Math.round(lerp(GREAT.n[0], GREAT.n[1], R())), ring, at, far: R() * TAU}
  });
}
