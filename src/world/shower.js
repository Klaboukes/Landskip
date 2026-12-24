// A SHOWER THAT CROSSES THE PLAIN: a cloud with a dark foot and a grey curtain of rain under it, that comes up on the
// wind from far off, goes over the land in some minutes and is gone. Nothing is made for it: open land in a season of
// showers, under a sky that leaves room for one, has it by dice of its own (SHOWERS), and nothing else in the world
// hangs on it. It goes the way the wind blows and as fast. The course and the hour are chosen where the eye, left alone
// on its loop, sees it coming, passing and gone, and so that it goes by beside the eye and not over it: from under it
// there is nothing to see but grey. It does not come over while a flock goes up or a line of geese passes.
// Here is when it comes and where it is; rainfall.js (paint/) has what the brush makes of it, curtain.js paints it.
import {TAU, clamp, eyeAt, lerp, mkRng, smooth} from './world.js';
import {LOOP} from './crowds.js';

/* where it may come, by region: in which seasons (on the savanna in the wet one; not where it snows), and share: how
   many of the worlds that could have one do. SHAPES: land that goes on past the map on every side. SKIES: those that
   leave room for it: a grey sky or a storm is one cloud already, and at night and in mist it would not be seen.
   WIND: the least it needs, of the wind's strength: a slower shower takes too long. */
export const SHOWERS = {
  prairie: {seasons: ['spring', 'summer', 'autumn'], share: 0.5}, savanna: {seasons: ['wet'], share: 0.6},
  tundra: {seasons: ['summer', 'autumn'], share: 0.4}, steppe: {seasons: ['spring', 'summer', 'autumn'], share: 0.5},
  amazon: {seasons: ['dry', 'wet'], share: 0.6}
};
const SHAPES = ['lakes', 'plain', 'hills', 'river', 'wetland'],
  SKIES = ['fair', 'before', 'behind', 'noon', 'rain'],
  WIND = 0.5;
export const UNFIT = ['storm', 'mist', 'snow', 'grey'];

/* radius: of the rain on the ground, in metres, and base: how high the foot of the cloud stands over the sea: a low
   shower, so that the eye sees all of it while it is still far off, but some three times as wide as it is high: one as
   wide as high was a stem under a cap, the cloud of a bomb. far: how far off it begins and ends, grows: seconds in which
   it thickens and thins there. aside: how far from the middle of the eye's loop its edge may go by; clear: how much room
   there is at least between its edge and the eye; soonest, latest: when it is nearest, in seconds after the
   world opened, and it comes again every round; least: how much the eye must see of it, in steps (STEP): coming, near by,
   going off, and of the wet land behind it */
const COURSE = {
  radius: [300, 420], base: [200, 250], far: 2500, grows: 70, aside: [50, 300], clear: 45, soonest: 110, latest: 600,
  least: [4, 5, 3, 3]
};
const STEP = 5;
/* a flock stays up this long; a line is over the land this long before and after it is nearest; and so long before and
   after it is nearest the shower is over the land itself */
const ALOFT = 75,
  LINE = 60,
  OVERHEAD = 60;

/* is something else about to happen while it goes over the land? Asked for this round of the eye and the next ones: the
   lines of geese have a round of their own */
function clashes(W, at) {
  const meets = (from, to, period) => {
    for (let round = 0; round < 3; round++) {
      const middle = at + round * LOOP,
        k = Math.round((middle - (from + to) / 2) / period);
      if (Math.abs(middle - (from + to) / 2 - k * period) < OVERHEAD + (to - from) / 2) return true;
    }
    return false;
  };
  return W.groups.some(({crowd, band, pass}) => {
    const flock = crowd || band;
    return (
      (flock && flock.rises.some(rise => meets(rise, rise + ALOFT, flock.period))) ||
      (pass && pass.list.some(line => meets(line.at - LINE, line.at + LINE, pass.period)))
    );
  });
}

/* the shower of a world, if it has one (W.shower): x, z: where its middle is when it is nearest (at); vx, vz: how it
   goes, metres a second; radius, base; from, to: when it begins and is gone, counted from at; period; own: a number for
   its shape */
export function showers(W) {
  const place = SHOWERS[W.biome];
  if (!place || W.scene || W.snow || W.under || !SHAPES.includes(W.layout)) return;
  if (!place.seasons.includes(W.season) || !SKIES.includes(W.sky.kind) || W.wind.k < WIND) return;
  const R = mkRng(W.seed * 7607 + 70),
    has = R() < place.share,
    radius = lerp(...COURSE.radius, R()),
    base = lerp(...COURSE.base, R()),
    own = R();
  if (!has) return;
  const {x: windX, z: windZ, v} = W.wind,
    lasts = Math.min(COURSE.far / v, LOOP / 2 - 5),
    views = [];
  for (let time = 0; time < 2 * LOOP; time += STEP) {
    const [x, z, , lookX, lookZ] = eyeAt(W, W.eye.dir * TAU * (W.eye.start + time / LOOP));
    views.push([x, z, Math.atan2(lookZ - z, lookX - x)]);
  }
  /* how much of what stands there, so wide, the eye has in its picture (some 40 degrees to each side) */
  const shows = (view, x, z, wide) => {
    const dx = x - view[0],
      dz = z - view[1],
      far = Math.hypot(dx, dz) || 1,
      off = Math.atan2(dz, dx) - view[2],
      turned = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
    return smooth(0.72, 0.3, turned - 0.7 * Math.asin(clamp(wide / far, 0, 0.95)));
  };
  let best = null,
    most = 0;
  for (let at = COURSE.soonest; at <= COURSE.latest; at += 2 * STEP) {
    if (clashes(W, at)) continue;
    for (let aside = radius + COURSE.aside[0]; aside <= radius + COURSE.aside[1]; aside += 25)
      for (const side of [-1, 1]) {
        const x = W.mid[0] - windZ * aside * side,
          z = W.mid[1] + windX * aside * side,
          seen = [0, 0, 0, 0];
        let clear = true;
        for (let time = Math.max(20, at - lasts); time < at + lasts; time += STEP) {
          const view = views[Math.round(time / STEP)],
            since = time - at,
            showerX = x + windX * v * since,
            showerZ = z + windZ * v * since,
            far = Math.hypot(showerX - view[0], showerZ - view[1]);
          if (far < radius + COURSE.clear) {
            clear = false;
            break;
          }
          const share = shows(view, showerX, showerZ, radius);
          if (far < radius + 260) seen[1] += share;
          else if (since < 0) seen[0] += share * smooth(1700, 900, far);
          else {
            /* it goes off, and the land it has left lies wet in the light again */
            const back = v * since - 2.2 * radius;
            seen[2] += share * smooth(1500, 800, far);
            if (since < 110) seen[3] += shows(view, x + windX * back, z + windZ * back, radius * 0.6);
          }
        }
        if (!clear || seen.some((sum, i) => sum < COURSE.least[i])) continue;
        const worth =
          Math.min(seen[0], 16) + 1.5 * Math.min(seen[1], 14) + 1.5 * Math.min(seen[2], 12) + Math.min(seen[3], 8);
        if (worth > most) {
          most = worth;
          best = {x, z, at};
        }
      }
  }
  if (!best) return;
  W.shower = {
    at: best.at, x: best.x, z: best.z, vx: windX * v, vz: windZ * v, radius, base, from: -lasts, to: lasts,
    period: LOOP, own
  };
}

/* THE SHOWER AT A MOMENT, in seconds after the world opened: x, z: where its middle is; rain: how much of it there is
   (0 to 1); since: seconds from when it is nearest, turn: the time that is, by which it is known whether it comes at all
   in a day that passes. It is there or it is not: between two it is nowhere */
export function showerAt(shower, time, out = {}) {
  const {at, period, from, to} = shower,
    turn = at + Math.max(0, Math.round((time - at) / period)) * period,
    since = time - turn;
  out.x = shower.x + shower.vx * since;
  out.z = shower.z + shower.vz * since;
  out.turn = turn;
  out.since = since;
  out.rain = smooth(from, from + COURSE.grows, since) * smooth(to, to - COURSE.grows, since);
  return out;
}
/* and is it about to come before the eye, or there? Seconds before and after it is nearest: the eye stays on its loop */
export const NEAR = {before: 190, after: 130};
