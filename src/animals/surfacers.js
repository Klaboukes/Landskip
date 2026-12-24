// What lies at the surface of the open sea, and what bursts out of it (awash, of a kind that swims): a loggerhead turtle that
// rows along with its back out of the water and lifts its head to breathe, a sunfish that lies on its side to get warm, a
// Portuguese man o' war under its sail, and flying fish. All of it but the fish is slow; the fish are not: they leave the
// water at some sixteen metres a second, sail low over the waves on stiff wings for a few seconds, and drop back in.
// Where each is, is a sum of the time alone, so nothing has to be kept and none can jump. The waves lift all of it (ROLL in
// brush.js), and what is under the level of the water is not painted (FLOAT).
import {TAU, SEA, clamp, lerp, mix3, smooth, times} from '../world/world.js';
import {put, uniforms} from '../paint/brush.js';
import {cam, lit, SUNH, WIND} from '../paint/paint.js';

const hash = value => {
  const large = Math.sin(value * 12.9898 + 4.1) * 43758.5453;
  return large - Math.floor(large);
};
/* the hand: strokes in the animal's own measure (ahead, up, aside), from where it is and the way it points */
let layer = null,
  born = 0,
  seen = 1,
  index = 0,
  own = 0,
  size = 1;
const at = [0, 0, 0],
  way = [1, 0];
const place = ([ahead, up, aside]) => [
  at[0] + (way[0] * ahead - way[1] * aside) * size, at[1] + up * size, at[2] + (way[1] * ahead + way[0] * aside) * size
];
const facing = ([ahead, up, aside]) => {
  const long = Math.hypot(ahead, up, aside) || 1;
  return [(way[0] * ahead - way[1] * aside) / long, up / long, (way[1] * ahead + way[0] * aside) / long];
};
/* normal: the way that piece of it faces, for its light; share: how much of it is there (detail that comes with nearness) */
function stroke(from, middle, to, width, albedo, normal, shape = 2, share = 1, gain = 1) {
  if (share <= 0.01) return;
  const colour = lit(albedo, facing(normal), 1, Math.max(at[1], SEA) + 0.1, gain);
  put(layer, ...place(from), ...place(middle), ...place(to), width * size, colour, times(colour, 0.9), shape, born, 0.15, seen * share,
    (own + index++ * 0.137) % 1);
}
/* how fast each goes: metres a second (tools/paces.mjs) */
export const AWASH = {turtle: 0.35, sunfish: 0.12, sail: 0.15, flying: 16};
const FLIGHT = {pace: 16, slows: 1.25, every: 13, lasts: [2.4, 5.6], high: [0.5, 1.5]};

/* where one is at a time; for a flying fish also how it flies: whether it is out, since how long and for how long yet */
const flight = {out: false, since: 0, left: 0, up: 0, climbs: 0};
export function awashAt(group, animal, def, i, time) {
  const seed = animal.seed * 97 + i * 7.3,
    home = animal.home || (animal.home = [animal.x, animal.z]);
  if (def.awash === 'flying') {
    /* the school breaks out of the water every quarter of a minute or so, at another place each time, all one way */
    const clock = time / FLIGHT.every + group.g.r * 5,
      burst = Math.floor(clock),
      bearing = hash(burst * 3.7 + group.g.r * 31) * TAU,
      from = hash(burst * 5.1 + group.g.r * 17) * TAU,
      off = 26 * Math.sqrt(hash(burst * 9.3 + group.g.r)),
      late = 1.7 * hash(seed + burst) ** 1.5,
      lasts = lerp(...FLIGHT.lasts, hash(seed * 1.7 + burst)),
      t = (clock - burst) * FLIGHT.every - 0.6 - late,
      heading = bearing + (hash(seed * 2.3 + burst) - 0.5) * 0.75,
      gone = clamp(t, -0.6, lasts + 0.5),
      along = FLIGHT.pace * gone - 0.5 * FLIGHT.slows * Math.max(gone, 0) ** 2,
      bends = 0.0016 * along * along * (hash(seed * 4.1) - 0.5) * 2,
      startX = group.x + Math.cos(from) * off + (home[0] - group.x) * 0.55,
      startZ = group.z + Math.sin(from) * off + (home[1] - group.z) * 0.55,
      high = lerp(...FLIGHT.high, hash(seed * 3.1 + burst));
    animal.h = heading + 0.0032 * along * (hash(seed * 4.1) - 0.5) * 2;
    animal.x = startX + Math.cos(heading) * along - Math.sin(heading) * bends;
    animal.z = startZ + Math.sin(heading) * along + Math.cos(heading) * bends;
    /* up in half a second, level for as long as it is fast enough, and down in the last */
    const height = x => high * smooth(0, 0.7, x) * (1 - smooth(lasts - 1.3, lasts, x)) * (1 - 0.25 * (x / lasts)) - 0.12 * (1 - smooth(-0.1, 0.25, x) * smooth(lasts + 0.1, lasts - 0.15, x));
    flight.out = t > -0.3 && t < lasts + 0.35;
    flight.since = t;
    flight.left = lasts - t;
    flight.up = height(t);
    flight.climbs = (height(t + 0.05) - height(t - 0.05)) / 0.1;
    return flight;
  }
  if (def.awash === 'sail') {
    /* it goes with the wind, and a little aside of it: some lean to the left and some to the right. After four hundred
       seconds it is sixty metres on and begins again where it came from: it is let go under over the last quarter of a
       minute and comes up over the first, or it would jump back in one frame */
    const gone = (time + seed * 40) % 400,
      reach = AWASH.sail * (gone - 200);
    animal.shows = smooth(0, 15, gone) * (1 - smooth(385, 400, gone));
    animal.h = Math.atan2(WIND.z, WIND.x) + (animal.r < 0.5 ? 0.7 : -0.7) + 0.12 * Math.sin(time * 0.21 + seed);
    animal.x = home[0] + WIND.x * reach;
    animal.z = home[1] + WIND.z * reach;
    return flight;
  }
  /* the others go round in wide rings, out and in */
  const wide = def.awash === 'turtle' ? 15 : 6,
    angle = (AWASH[def.awash] / wide) * time * (animal.r < 0.5 ? 1 : -1) + seed,
    ring = wide * (1 + 0.16 * Math.sin(angle * 2 + seed));
  animal.x = home[0] + Math.cos(angle) * ring;
  animal.z = home[1] + Math.sin(angle) * ring;
  animal.h = angle + (animal.r < 0.5 ? Math.PI / 2 : -Math.PI / 2);
  return flight;
}

/* A LOGGERHEAD: a broad heart of a shell, red-brown, its keel and the seams of its plates; a great blunt head, yellow at
   the cheek, that comes up for a breath now and then; the front flippers reach out and row under it */
function turtle(def, time, seed, mid, fine) {
  const breath = smooth(0.82, 0.95, Math.sin(time * 0.24 + seed)),
    row = time * 0.95 + seed,
    down = Math.sin(row),
    sweep = Math.cos(row),
    head = 0.03 + 0.15 * breath,
    wet = times(def.col, 0.72);
  /* the flippers: laid on the water before it is painted over them, so they are the colour of both */
  for (const side of [-1, 1]) {
    const reach = 0.5 + 0.06 * down,
      ahead = 0.24 + 0.26 * sweep;
    stroke([0.26, 0.015, side * 0.22], [0.3 + ahead * 0.35, 0.02 + 0.05 * Math.max(down, 0), side * 0.44], [0.1 + ahead * 0.5, 0.012, side * (reach + 0.2)], 0.16,
      mix3(def.skin, wet, 0.4), [0, 1, side * 0.3], 2, 0.9);
    stroke([-0.34, 0.012, side * 0.18], [-0.44, 0.015, side * 0.25], [-0.55, 0.01, side * 0.27], 0.11, mix3(def.skin, wet, 0.5), [0, 1, side * 0.2], 2, 0.85 * mid);
  }
  stroke([-0.5, 0.02, 0], [0, 0.03, 0], [0.42, 0.02, 0], 0.72, wet, [0, 0.8, 0], 2);
  for (const side of [-1, 1])
    stroke([-0.44, 0.045, side * 0.08], [-0.02, 0.09, side * 0.21], [0.37, 0.045, side * 0.12], 0.3, def.col, [0, 0.8, side * 0.6], 2);
  stroke([-0.46, 0.06, 0], [0, 0.15, 0], [0.38, 0.075, 0], 0.26, times(def.col, 1.18), [0, 1, 0], 2);
  for (let i = 0; i < 4; i++) {
    const ahead = 0.24 - i * 0.18;
    for (const side of [-1, 1])
      stroke([ahead + 0.02, 0.145, side * 0.03], [ahead - 0.01, 0.12, side * 0.16], [ahead - 0.05, 0.06, side * 0.31], 0.02, times(def.col, 0.5), [0, 1, side * 0.4], 1, fine * 0.8);
  }
  if (breath > 0.02 || mid > 0) {
    stroke([0.34, 0.01, 0], [0.42, 0.02 + head * 0.6, 0], [0.5, head, 0], 0.13, def.skin, [0.1, 0.9, 0.2], 2);
    stroke([0.44, head * 0.9, 0], [0.53, head + 0.03, 0], [0.63, head * 0.92, 0], 0.17, times(def.skin, 0.92), [0, 1, 0], 2);
    for (const side of [-1, 1]) {
      stroke([0.47, head - 0.015, side * 0.06], [0.54, head - 0.01, side * 0.075], [0.62, head - 0.025, side * 0.04], 0.06, def.cheek, [0, 0.3, side], 2, mid);
      stroke([0.545, head + 0.02, side * 0.08], [0.56, head + 0.024, side * 0.082], [0.575, head + 0.02, side * 0.08], 0.022, [0.02, 0.018, 0.016], [0, 0.4, side], 2, fine);
    }
  }
}

/* A SUNFISH on its side: a pale disc under a film of water, cut off behind where other fish have a tail; the long fin of
   its back and the one of its belly lie out to both sides, and the small one of its breast stands up and waves */
function sunfish(def, time, seed, mid, fine) {
  const tilt = 0.5 + 0.5 * Math.sin(time * 0.16 + seed),
    wave = Math.sin(time * 1.15 + seed),
    pale = mix3(def.col, def.col2, 0.4);
  for (const side of [-1, 1])
    stroke([-0.26, 0.012, side * 0.28], [-0.36, 0.02 + 0.05 * tilt * (side > 0), side * 0.5], [-0.42 + 0.05 * wave * side, 0.012, side * 0.74], 0.17, times(def.col, 0.62), [0, 1, 0], 2);
  stroke([-0.4, 0.014, -0.24], [-0.46, 0.016, 0], [-0.4, 0.014, 0.24], 0.15, times(def.col, 0.66), [0, 1, 0], 0);
  stroke([-0.4, 0.02, 0], [0.04, 0.03, 0], [0.5, 0.016, 0], 0.66, times(def.col, 0.85), [0, 1, 0], 2);
  stroke([-0.38, 0.03, 0.05], [0, 0.05 + 0.03 * tilt, 0.06], [0.42, 0.03, 0.02], 0.42, pale, [0, 1, 0.2], 2);
  stroke([-0.3, 0.034, -0.15], [0.02, 0.045, -0.17], [0.32, 0.03, -0.1], 0.14, times(def.col, 1.1), [0, 1, -0.3], 2, mid);
  /* its breast fin */
  stroke([0.1, 0.03, 0.02], [0.06, 0.12, 0.03 + 0.03 * wave], [0.0, 0.2, 0.03 + 0.1 * wave], 0.1, times(def.col, 0.7), [0.3, 0.6, 0.6], 2);
  /* the eye and the small mouth */
  stroke([0.31, 0.045, 0.02], [0.335, 0.05, 0.025], [0.36, 0.045, 0.02], 0.05, [0.03, 0.03, 0.035], [0, 1, 0], 2, mid);
  stroke([0.47, 0.02, -0.03], [0.5, 0.024, 0], [0.47, 0.02, 0.03], 0.03, times(def.col, 0.45), [0, 1, 0], 2, fine);
  for (let i = 0; i < 6; i++) {
    const ahead = -0.28 + 0.1 * i,
      side = 0.24 * (hash(seed + i) - 0.4);
    stroke([ahead, 0.05, side], [ahead + 0.03, 0.055, side + 0.01], [ahead + 0.06, 0.05, side], 0.035, def.col2, [0, 1, 0], 2, fine * 0.7);
  }
}

/* A PORTUGUESE MAN O' WAR: a bladder of gas as clear as glass, blue at its foot and violet along it, and over it the crest,
   its sail, pink at the edge; close under the water the blue of what hangs from it */
function sail(def, time, seed, mid, fine) {
  const sway = 0.05 * Math.sin(time * 1.3 + seed);
  stroke([-0.42, 0.01, 0.05], [0, 0.03, 0.08], [0.4, 0.01, 0.04], 0.3, def.under, [0, 1, 0], 2, 0.9);
  stroke([-0.5, 0.05, 0], [0, 0.2, sway * 0.5], [0.52, 0.08, 0], 0.34, def.col, [0, 0.5, 0.7], 2);
  stroke([-0.4, 0.1, 0.02], [0, 0.27, 0.03 + sway], [0.42, 0.13, 0.02], 0.16, def.col2, [0, 0.9, 0.4], 2);
  stroke([-0.34, 0.2, sway], [0.02, 0.45, sway * 1.6], [0.36, 0.22, sway], 0.17, mix3(def.col2, def.crest, 0.45), [0, 0.8, 0.5], 2);
  stroke([-0.28, 0.32, sway * 1.4], [0.02, 0.53, sway * 2], [0.3, 0.33, sway * 1.4], 0.06, def.crest, [0, 1, 0.2], 1, mid);
  for (let i = 0; i < 5; i++) {
    const ahead = -0.24 + i * 0.12;
    stroke([ahead, 0.2, sway], [ahead, 0.31, sway * 1.3], [ahead + 0.01, 0.42, sway * 1.7], 0.02, def.crest, [0, 0.6, 0.6], 1, fine * 0.7);
  }
}

/* A FLYING FISH: dark blue above and silver below, its breast fins spread as wings, the smaller ones of the belly behind
   them, the lower lobe of its tail the longer. As it takes off that lobe is still in the water and beats from side to
   side */
function flying(def, time, seed, mid, state) {
  const {since, climbs} = state,
    tip = clamp(climbs / FLIGHT.pace, -0.25, 0.25) + 0.05,
    rise = ahead => ahead * tip,
    taxi = smooth(-0.1, 0.05, since) * smooth(0.75, 0.45, since),
    beat = 0.09 * Math.sin(time * 52 + seed) * taxi,
    spread = smooth(-0.15, 0.2, since) * smooth(-0.15, 0.1, state.left),
    tremble = 0.025 * Math.sin(time * 23 + seed);
  stroke([-0.46, rise(-0.46), beat], [0, 0.035, 0], [0.5, rise(0.5) + 0.01, 0], 0.17, def.col2, [0, 0.1, 0.8], 2);
  stroke([-0.44, rise(-0.44) + 0.03, beat], [0.02, 0.085, 0], [0.47, rise(0.47) + 0.035, 0], 0.11, def.col, [0, 1, 0.1], 2);
  for (const side of [-1, 1]) {
    const out = 0.62 * spread;
    stroke([0.24, rise(0.24) + 0.05, side * 0.06], [0.16, 0.1 + tremble, side * (0.06 + out * 0.55)], [-0.06, 0.08 + 1.6 * tremble, side * (0.08 + out)],
      0.2 * (0.3 + 0.7 * spread), def.wing, [0, 1, side * 0.15], 2, 0.95);
    stroke([0.25, rise(0.25) + 0.055, side * 0.06], [0.2, 0.105 + tremble, side * (0.06 + out * 0.5)], [0.02, 0.085 + 1.6 * tremble, side * (0.08 + out * 0.96)],
      0.035, times(def.col, 1.2), [0, 1, 0], 1, mid);
    stroke([-0.2, rise(-0.2) + 0.03, side * 0.04], [-0.25, 0.03, side * 0.16 * spread], [-0.34, rise(-0.34) + 0.035, side * (0.04 + 0.22 * spread)], 0.1, def.wing, [0, 1, side * 0.2], 2, mid * 0.9);
  }
  stroke([-0.42, rise(-0.42), beat], [-0.5, rise(-0.5) - 0.05, beat * 1.6], [-0.6, rise(-0.6) - 0.13, beat * 2.2], 0.055, def.col, [0, 0.5, 0.6], 1);
  stroke([-0.42, rise(-0.42) + 0.01, beat], [-0.48, rise(-0.48) + 0.05, beat * 1.4], [-0.55, rise(-0.55) + 0.1, beat * 1.8], 0.05, def.col, [0, 0.5, 0.6], 1);
}
/* what its tail leaves on the water as it runs, and where it drops in: a few short touches that open and go thin */
function ruffle(waterLayer, animal, state, seed) {
  const lasts = state.since + state.left,
    way0 = t => FLIGHT.pace * t - 0.5 * FLIGHT.slows * t * t,
    gone = way0(Math.min(state.since, lasts + 0.5));
  for (const [from, count, apart] of [[0, 4, 0.13], [lasts, 2, 0.05]])
    for (let i = 0; i < count; i++) {
      const age = state.since - from - i * apart;
      if (age <= 0 || age > 1.6) continue;
      const back = gone - way0(from + i * apart),
        open = smooth(0, 0.25, age),
        thin = 1 - smooth(0.5, 1.6, age),
        wide = (0.12 + 0.3 * open + 0.2 * age) * (count > 2 ? 0.8 : 1.4),
        x = animal.x - way[0] * Math.max(back, 0),
        z = animal.z - way[1] * Math.max(back, 0),
        colour = lit([0.86, 0.89, 0.92], [SUNH[0] * 0.3, 0.95, SUNH[2] * 0.3], 1, SEA + 0.3, 1);
      put(waterLayer, x + way[1] * wide, SEA + 0.03, z - way[0] * wide, x + way[0] * 0.1, SEA + 0.05, z + way[1] * 0.1, x - way[1] * wide, SEA + 0.03, z + way[0] * wide,
        0.16 * thin * open + 0.001, colour, colour, 2, born, 0.4, seen * smooth(0, 0.2, thin), hash(seed + i));
    }
}

const PAINT = {turtle, sunfish, sail, flying};
/* one of them, painted: bodies: the layer that is cut at the water; water: what lies on it */
export function surfacer(bodies, water, opacity, birth, animal, def, time, state, distance) {
  layer = bodies;
  born = birth;
  seen = opacity * (def.awash === 'sail' ? animal.shows ?? 1 : 1);
  index = 0;
  own = animal.seed;
  size = def.size * animal.s;
  const tall = def.awash === 'flying' ? state.up : 0;
  animal.y = SEA + tall;
  at[0] = animal.x;
  at[1] = animal.y;
  at[2] = animal.z;
  way[0] = Math.cos(animal.h);
  way[1] = Math.sin(animal.h);
  /* how large it stands on the picture, in pixels */
  const pixels = (size / Math.max(distance, 0.5)) * (uniforms.uRes.value.y / 2) / Math.tan((cam.fov * Math.PI) / 360),
    mid = smooth(9, 20, pixels),
    fine = smooth(34, 70, pixels);
  if (def.awash === 'flying') {
    if (distance < 170) ruffle(water, animal, state, own * 31);
    if (!state.out) return;
  }
  PAINT[def.awash](def, time, own * 40, mid, def.awash === 'flying' ? state : fine);
}
