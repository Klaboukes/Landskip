// LAVA: young volcano land by the sea (lava, of its region: how much of the land is bare lava, by shape; the Galápagos
// ask for it). It came down in tongues, and between them lies older ground where things grow, and sand in the coves. On
// the tongues the ground is black and brown, folded and heaved, and it ends in the water with a ledge as high as a man,
// not with a beach; blocks have broken off it, and out in the shallows its last rocks stand dry. Everything here is
// reckoned from the seed by dice of its own; nothing here draws anything (paint/lavas.js does).
import {TAU, SEA, MAP, GRID, smooth, lerp, mkRng, fbm, valueNoise, hAt} from './world.js';

/* W.lava = {at: how much of a place is bare lava, 0 to 1; shape: the height of the land there; folds: the way the
   ropes of its skin run; sand: which sand lies in the coves; blocks: laid when the land is there (blocksOf)} */
export function lavaOf(W) {
  const words = W.biomeDef.lava,
    share = words.share[W.layout];
  if (share === undefined) return;
  const R = mkRng(W.seed * 9341 + 37),
    shiftX = R() * 900,
    shiftZ = R() * 900,
    long = lerp(0.8, 1.2, R()),
    /* the tongues are drawn out one way, down from where they broke out */
    way = R() * TAU,
    cosWay = Math.cos(way),
    sinWay = Math.sin(way);
  const field = (x, z) => {
    const along = x * cosWay + z * sinWay,
      across = z * cosWay - x * sinWay,
      bend = (fbm(x * 0.021 + shiftZ, z * 0.021 + shiftX, 2) - 0.5) * 46;
    return fbm(along * 0.0075 * long + shiftX, (across + bend) * 0.0145 * long + shiftZ, 3);
  };
  /* from where on in that noise it is lava: so that the share is what the region says, whatever the noise does here */
  const values = [];
  for (let i = 0; i < 900; i++) values.push(field((R() - 0.5) * MAP * 0.8, (R() - 0.5) * MAP * 0.8));
  values.sort((a, b) => a - b);
  const from = share >= 1 ? -1 : values[Math.floor((1 - share) * 899)];
  const at = (x, z) => {
    const value = field(x, z) - from;
    if (value < -0.06) return 0;
    if (value > 0.06) return 1;
    return smooth(-0.004, 0.02, value + (fbm(x * 0.13 + shiftX, z * 0.13 + shiftZ, 2) - 0.5) * 0.07);
  };
  /* the way its skin was pushed as it stiffened: the ropes lie in bows across it */
  const folds = (x, z) => fbm(x * 0.03 + shiftZ, z * 0.03 + shiftX, 2) * TAU * 1.6;
  const swells = (x, z) => valueNoise(x * 0.11 + shiftX, z * 0.11 + shiftZ),
    slabs = (x, z) => valueNoise(x * 0.24 + shiftZ, z * 0.24 + shiftX);
  /* inland: how far inland a place lies, as the land has it (below 0: in the sea) */
  const shape = (x, z, inland, height) => {
    const lava = at(x, z);
    /* in the coves the sand runs out far under clear water */
    if (height < 0) height *= lerp(words.shallow || 0.6, 1, Math.max(0.75 * lava, smooth(0.45, 0.9, -inland)));
    if (!lava) return height;
    const swell = swells(x, z),
      slab = slabs(x, z);
    /* the ledge at the water, broken and uneven; behind it the swells of the flow */
    const ledge = (0.55 + 1.15 * swell + 0.5 * slab) * smooth(-0.05, -0.012, inland),
      heaved = 1.5 * swell * swell + 0.45 * slab;
    let raised = height + lava * lerp(ledge, heaved, smooth(0.02, 0.16, inland));
    /* the last rocks of a tongue stand in the shallows off its foot */
    const rocks =
      lava * smooth(0.6, 0.72, fbm(x * 0.075 + shiftX, z * 0.075 + shiftZ, 2)) *
      smooth(-0.42, -0.2, inland) * (1 - smooth(-0.08, -0.04, inland));
    if (rocks > 0) raised = lerp(raised, Math.max(raised, 0.35 + 0.9 * slab), rocks);
    return raised;
  };
  let left = R() * Object.values(words.sands).reduce((sum, [weight]) => sum + weight, 0),
    sand = null;
  for (const [weight, colour] of Object.values(words.sands)) {
    if (left >= 0) sand = colour;
    left -= weight;
  }
  W.ground = {...W.ground, sand};
  /* less: how much smaller the land is than elsewhere in that shape: the shore is the picture */
  W.lava = {at, shape, folds, share, less: (words.less || {})[W.layout] || 0};
}

/* THE BLOCKS that broke off: many along the ledge, where the sea works at it, some on the flows. They go with the other
   boulders of the world (block: painted as broken lava, not as a round stone) */
export function blocksOf(W) {
  const R = mkRng(W.seed * 9413 + 11),
    want = W.biomeDef.lava.blocks;
  let shore = 0,
    inner = 0;
  for (let tries = 0; tries < 9000 && (shore < want[0] || inner < want[1]); tries++) {
    const x = (R() - 0.5) * MAP * 0.92,
      z = (R() - 0.5) * MAP * 0.92,
      roll = R(),
      own = R();
    if (W.lava.at(x, z) < 0.6) continue;
    const height = hAt(W, x, z) - SEA,
      edge = height > -0.7 && height < 1.7 && [[7, 0], [-7, 0], [0, 7], [0, -7]].some(([dx, dz]) => hAt(W, x + dx,
        z + dz) < SEA - 0.4);
    if (edge ? shore >= want[0] : height < 0.6 || inner >= want[1]) continue;
    if (edge) shore++;
    else inner++;
    W.boulders.push({x, z, y: SEA + height, s: lerp(0.4, edge ? 1.9 : 1.1, roll * roll), r: own, block: true});
  }
}

/* A LAGOON behind the beach (lagoon, of the region: how often, by shape): brackish, still and hardly a hand deep,
   where the flamingos wade. Laid into old ground, not into lava, where the eye comes past; dice of its own */
export function lagoonOf(W, offLoop) {
  const often = (W.biomeDef.lagoon || {})[W.layout] || 0,
    R = mkRng(W.seed * 9521 + 3);
  if (R() >= often) return;
  let best = null;
  for (let tries = 0; tries < 500; tries++) {
    const x = (R() - 0.5) * MAP * 0.7,
      z = (R() - 0.5) * MAP * 0.7,
      r = lerp(17, 27, R()),
      long = lerp(1, 1.5, R()),
      way = R() * TAU,
      off = offLoop(W, x, z)[0];
    let low = 1e9,
      high = -1e9,
      lava = 0;
    for (let k = 0; k < 12; k++) {
      const height = hAt(W, x + Math.cos((k * TAU) / 12) * r * 1.35 * long,
        z + Math.sin((k * TAU) / 12) * r * 1.35 * long);
      low = Math.min(low, height);
      high = Math.max(high, height);
      lava += W.lava.at(x + Math.cos((k * TAU) / 12) * r, z + Math.sin((k * TAU) / 12) * r);
    }
    if (low < 0.7) continue;
    const score = -Math.abs(off - r - 14) * 0.12 - (high - low) * 0.6 - high * 0.25 - lava * 0.15;
    if (!best || score > best.score) best = {x, z, r, long, way, score};
  }
  if (!best || best.score < -5) return;
  W.lagoon = best;
  const cosWay = Math.cos(best.way),
    sinWay = Math.sin(best.way);
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1) - 0.5) * MAP - best.x,
        z = (j / (GRID - 1) - 0.5) * MAP - best.z,
        ragged = 1 + 0.35 * (fbm((x + best.x) * 0.05, (z + best.z) * 0.05, 2) - 0.5),
        out = Math.hypot((x * cosWay + z * sinWay) / best.long, z * cosWay - x * sinWay) / (best.r * ragged);
      if (out > 2.2) continue;
      const cell = j * GRID + i,
        floor = SEA + lerp(-0.42, -0.12, smooth(0.3, 0.95, out)),
        /* a flat shore round it, and then the ground as it was */
        shore = SEA + 0.18 + 0.75 * smooth(1, 1.7, out);
      W.h[cell] = out < 1 ? floor : lerp(Math.min(W.h[cell], lerp(floor, shore, smooth(1, 1.12, out))), W.h[cell],
        smooth(1.15, 2.2, out));
    }
}
