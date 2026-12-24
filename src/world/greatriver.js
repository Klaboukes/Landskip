// THE GREAT RIVER, and the forest it drowns: the land of the Amazon (amazon.js says so with greatriver, one shape of its
// own for each of its layouts). Its forest is flat and no hill stands in it: all there is to it is how high the water is.
// So the land is laid once, as it lies at low water, and in the months of high water all of it goes down by as many metres
// (flood, of a season): the white beaches are gone, and the trees stand up to their crowns in the river, each where it stood.
//   river     a river without a far side: long narrow islands of forest that lie with the stream, sand bars round them, a
//             shore of forest on one hand, open water to the skyline on the other
//   wetland   the forest itself, with the channels through it
//   lakes     a still lake in the forest, wide enough for the sky to lie in it, where the giant lilies grow
// The way of the eye goes over water all along (open: from where to where from it the ground may come up). plants ask how
// high they stand with the flood taken off (W.flood), and what is wholly under water is not painted (emerged).
import {GRID, HALF, MAP, SEA, TAU, clamp, fbm, lerp, mkRng, offLoop, smooth} from './world.js';

/* how the eye goes over it: as over a creek (CREEK in world.js), but that nothing is carved for it here */
const EYE = {half: 14, more: 0, ahead: 0.5, from: -0.95, to: 0.1, over: 3.2, swell: 3, above: [7, 7, 5]};

export function layRiver(W) {
  const how = W.biomeDef.greatriver && W.biomeDef.greatriver[W.layout];
  W.flood = 0;
  if (!how) return;
  const dice = mkRng(W.seed * 9173 + 11),
    between = (a, b) => lerp(a, b, dice()),
    season = W.biomeDef.season[W.season] || {},
    way = dice() * TAU,
    cosW = Math.cos(way),
    sinW = Math.sin(way),
    ox = dice() * 900,
    oz = dice() * 900,
    noise = (x, z, every, depth = 2) => fbm(x / every + ox, z / every + oz, depth) - 0.5;
  W.flood = (season.flood && season.flood[W.layout]) || 0;
  /* the loop of the eye: round the middle of it all, and as wide as this shape has it */
  const wider = how.ring / W.ring;
  W.mid = [0, 0];
  W.ring = how.ring;
  W.eye.R1 *= wider * (how.sway || 1);
  W.eye.R2 *= wider * (how.sway || 1);
  W.creek = {...EYE, ...how.eye};
  W.rise = () => 0;

  /* THE ISLANDS lie with the stream, long and pointed at both ends, in lanes beside each other. u: along the stream, v:
     across it, toward the shore. long, wide: half of each */
  const islands = (how.lanes || []).map(([v, long, wide], i) => ({
      u: between(-90, 90) * (i % 2 ? -1 : 1), v: v + between(-9, 9), long: long * between(0.8, 1.25),
      wide: wide * between(0.8, 1.2), bend: between(-14, 14), phase: dice() * TAU
    })),
    inIsland = (u, v, x, z) => {
      let inside = -1e9;
      for (const one of islands) {
        const along = (u - one.u) / one.long,
          across = Math.abs(v - one.v - one.bend * Math.sin(along * 1.7 + one.phase)),
          half = one.wide * Math.pow(Math.max(0, 1 - along * along), 0.65);
        inside = Math.max(inside, half - across - Math.max(0, Math.abs(along) - 1) * one.long * 0.7);
      }
      return inside + 13 * noise(x, z, 34);
    };
  /* THE BARS of sand beside the way of the eye: low backs that the river leaves as it falls */
  const bars = [];
  for (let i = 0, tries = 0; i < (how.bars || 0) && tries < 60; tries++) {
    const angle = (i / how.bars) * TAU + between(-0.4, 0.4) + W.eye.p1,
      long = between(38, 88),
      wide = between(11, 24),
      side = dice() < 0.6 ? 1 : -1,
      radius = W.ring + W.eye.R1 * Math.sin(2 * angle + W.eye.p1) + W.eye.R2 * Math.sin(3 * angle + W.eye.p2),
      /* it lies with the stream, so where the eye goes across that it must keep further off */
      off = 20 + wide + long * 0.35 * Math.abs(Math.cos(angle - way)),
      x = Math.cos(angle) * (radius + side * off),
      z = Math.sin(angle) * (radius + side * off);
    bars.push({u: x * cosW + z * sinW, v: z * cosW - x * sinW, long, wide, crest: between(0.7, 1.7), bend: between(-10, 10)});
    i++;
  }
  const onBar = (u, v, x, z) => {
    let highest = -1e9;
    for (const bar of bars) {
      const along = (u - bar.u) / bar.long,
        across = (v - bar.v - bar.bend * along * along) / bar.wide,
        out = Math.hypot(along, across) + 0.5 * noise(x, z, 21);
      highest = Math.max(highest, out < 1 ? bar.crest * (1 - out * out) : -(out - 1) * bar.wide * 0.16);
    }
    return highest;
  };
  /* the lake: how far its shore lies from the way of the eye, outward; and an island in the middle of the loop */
  const lakeAt = (x, z) => {
      const off = Math.hypot(x, z),
        angle = Math.atan2(z, x),
        radius = W.ring + W.eye.R1 * Math.sin(2 * angle + W.eye.p1) + W.eye.R2 * Math.sin(3 * angle + W.eye.p2),
        shore = how.shore * (0.62 + 0.55 * Math.sin(angle * 2 + W.eye.p2) * Math.sin(angle + W.eye.p3) + 1.5 * (noise(x, z, 95) + 0.25)),
        isle = how.isle * (0.75 + 1.2 * noise(x, z, 60));
      return Math.max(off - radius - Math.max(26, shore), isle - Math.hypot(x - isleX, z - isleZ));
    },
    isleX = between(-22, 22),
    isleZ = between(-22, 22),
    shoreAt = (how.shore || 0) + (how.lanes ? between(-10, 14) : 0);

  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * MAP - HALF,
        z = (j / (GRID - 1)) * MAP - HALF,
        u = x * cosW + z * sinW,
        v = z * cosW - x * sinW;
      /* how far inland it is, in metres */
      let inland =
        W.layout === 'lakes'
          ? lakeAt(x, z)
          : W.layout === 'wetland'
            ? 26 * (noise(x, z, 62, 3) * 4 + 0.75)
            : Math.max(v - shoreAt - 44 * noise(x, z, 90), inIsland(u, v, x, z));
      /* the beach: in one place wide and level, in another the forest comes down to the river */
      const beach = lerp(how.beach[0], how.beach[1], smooth(0.4, 0.62, fbm(x * 0.013 + oz, z * 0.013 + ox, 2))),
        level = 0.55 * noise(x, z, 15);
      let height =
        inland > 0
          ? 1.9 * Math.pow(clamp(inland / beach, 0, 1), 0.85) + 2.3 * smooth(beach * 0.8, beach + 16, inland) +
            level * smooth(0, beach, inland)
          : Math.max(-how.deep, inland * how.falls + level * smooth(0, -9, inland));
      if (bars.length) height = Math.max(height, onBar(u, v, x, z));
      /* and clear of the way of the eye: there it is deep, and from there it comes up as gently as any beach */
      const [off] = offLoop(W, x, z),
        [near, far] = how.open,
        dry = off + 11 * noise(x, z, 34) - far;
      height = Math.min(height, dry > 0 ? dry * 0.16 : Math.max(-how.deep, (dry * how.deep) / (far - near)));
      W.h[j * GRID + i] = SEA + height - W.flood;
    }
  /* past the edge of the map: the shore goes on, and on the other hand the river */
  W.bed = SEA - 12;
  W.out = how.wide
    ? {dx: -sinW, dz: cosW, off: shoreAt + 60, base: SEA + 4.2 - W.flood}
    : {dx: 0, dz: 0, off: -1e6, base: SEA + 4 - W.flood};
}

/* WHAT STILL STANDS OUT OF THE WATER of the plants of a flooded land: a tree whose top is not well over it is not there to
   see, and would be a dab on the river */
export function emerged(W, plants) {
  return plants.filter(plant => {
    const {h: tall, small} = W.flora[plant.species].def,
      height = lerp(tall[0], tall[1], clamp((plant.s - 0.5) * 1.6, 0, 1)) * 0.9;
    return plant.y + height > SEA + (small ? 0.7 : 3.4);
  });
}
