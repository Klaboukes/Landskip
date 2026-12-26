// WHAT LIES ON THE WATER (world/rafts.js says where): painted once as a world opens, as the ice of the sea is (bergs.js).
//   plate   the leaf of a giant water lily: a round floor, its strokes laid round it, with a rim that stands up,
//           red-brown outside and pale green within; ribs from its middle; here and there a flower, white, or pink on its
//           second day
//   raft    water hyacinth and its like: a dark mat, on it a cushion of leaves that stand up and lean out, and spikes of
//           flowers over them
//   pads    small round leaves, flat, one stroke each, with flowers a hand above the water
//   weed    seaweed that drifts (sargassum, torn kelp): a flat dark tangle, on it golden sprigs that lie every way, and
//           the small round floats that carry it
// Each has the detail it can show: the eye goes a way that is known, so what lies far from that is painted with a stroke
// or two (off, of its place).
import {SEA, TAU, lerp, mkRng, smooth, times, mix3} from '../world/world.js';
import {layer, lie, more, put, strokeMat, strokeMesh} from '../paint/brush.js';

const UP = [0, 1, 0];
/* how much of its detail a thing has that lies so far off the way of the eye: 1 all, 0 the least */
const near = (off, from, to) => 1 - smooth(from, to, off);

/* tools: what paint.js lends: lit, glowOf, startTime (a function: when this world began to be painted) */
export function makeAfloat(COMMON, hang, {lit, glowOf, startTime}) {
  const strokes = layer(6000),
    mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['WORLD', 'RELIT 2']), 6), 7);
  let R = mkRng(1);
  const between = (a, b) => lerp(a, b, R()),
    vary = (colour, by) => colour.map(part => part * between(1 - by, 1 + by));
  /* one stroke. normal: the way the surface faces that it lies on; none: it faces the eye, and light tells the way it is
     lit by all the same */
  const mark = (from, middle, to, width, albedo, light, birth, {dry = 0.25, shape = 0, flat = null, sway = 0, tone = 0.1, sun = 1} = {}) => {
    const colour = lit(albedo, light, sun, Math.max(from[1], SEA + 0.1), between(0.95, 1.05)),
      other = times(colour, between(1 - tone, 1 + tone)),
      at = put(strokes, ...from, ...middle, ...to, width, colour, other, shape, birth, dry, 1, R());
    if (flat) lie(strokes, at, flat);
    more(strokes, at, 0, sway, 0, glowOf(colour, 0));
  };

  /* A GREAT ROUND LEAF, r half as wide */
  function plate(def, place, birth) {
    const {x, z, r, off} = place,
      detail = near(off, 16, 46),
      young = r < def.wide * 0.33,
      green = vary(young ? mix3(def.leaf, def.rim, 0.35) : def.leaf, 0.13),
      /* a bird that walks on it has its feet at 0.06 (footing in waders.js): the floor stays under that */
      y = SEA + 0.024 + R() * 0.012,
      along = R() * TAU,
      parts = detail > 0.6 ? 7 : detail > 0.1 ? 6 : 5,
      on = (angle, radius, up = 0) => [x + Math.cos(angle) * radius, y + up, z + Math.sin(angle) * radius],
      /* a stroke that goes round the leaf from one bearing to another, its middle at radius */
      round = (from, to, radius, up) => [on(from, radius, up), on((from + to) / 2, radius, up), on(to, radius, up)];
    /* the floor goes round as the leaf does: its middle, and strokes round that, each begun over the torn end of the one
       before. Laid in straight rows every row ran dry at the rim: water showed within it, and green lay outside.
       Each lies a little higher than the last: two in one plane flicker through each other as the eye turns */
    mark(on(along, -r * 0.62), on(along, 0), on(along, r * 0.62), r * 1.24, vary(green, 0.03), UP, birth, {
      dry: 0, shape: 3, flat: UP, tone: 0.05
    });
    for (let i = 0; i < parts; i++) {
      const from = along + ((i - 0.3) / parts) * TAU,
        to = from + (2.1 / parts) * TAU;
      mark(
        ...round(from, to, r * 0.665, 0.003 * (i + 1)), r * 0.79, vary(green, 0.045), UP, birth + 0.06 + i * 0.03,
        {dry: 0, flat: UP, tone: 0.07}
      );
    }
    /* its ribs, a little paler, from the middle to the rim */
    if (detail > 0.35)
      for (let i = 0; i < 9; i++) {
        const angle = along + (i / 9) * TAU + between(-0.08, 0.08);
        mark(
          on(angle, r * 0.04, 0.026), on(angle, r * 0.45, 0.028), on(angle, r * between(0.8, 0.92), 0.028), r * 0.04,
          times(green, 1.17), UP, birth + 0.35, {shape: 1, flat: UP, dry: 0.15, tone: 0.05}
        );
      }
    /* the rim: from outside red-brown, from within the green of the leaf with the light through it. It is thin and the
       light comes through, so its dark side is not black, and no piece stands off sharply from the next */
    if (young && detail < 0.5) return;
    const arcs = detail > 0.45 ? 10 : 6,
      high = lerp(def.h[0], def.h[1], R()) * smooth(def.wide * 0.2, def.wide * 0.5, r);
    for (let i = 0; i < arcs; i++) {
      const a0 = ((i - 0.2) / arcs) * TAU,
        a1 = ((i + 0.5) / arcs) * TAU,
        a2 = ((i + 1.2) / arcs) * TAU,
        out = [Math.cos(a1) * 0.8, 0.5, Math.sin(a1) * 0.8],
        inward = [-out[0] * 0.75, 0.8, -out[2] * 0.75],
        /* every other piece stands a finger further out, so that two that overlap are not in one plane (as above) */
        apart = (i % 2) * 0.012,
        outer = r + apart,
        inner = r - 0.02 - apart,
        bulge = 1 / Math.cos((a2 - a0) / 4) ** 0.1,
        uneven = between(0.92, 1.08);
      mark(
        on(a0, outer, high * 0.45), on(a1, outer * bulge, high * 0.5 * uneven), on(a2, outer, high * 0.45), high * 1.25,
        vary(mix3(def.rim, def.leaf, 0.2 + 0.14 * R()), 0.05), out, birth + 0.25, {dry: 0.04, flat: [out[0], 0, out[2]]}
      );
      mark(
        on(a0, inner, high * 0.5), on(a1, inner * bulge, high * 0.55 * uneven), on(a2, inner, high * 0.5), high * 1.15,
        vary(times(green, 1.2), 0.05), inward, birth + 0.3, {dry: 0.04, flat: [-out[0], 0, -out[2]]}
      );
    }
  }
  /* its flower: petals in two rounds, the inner ones upright */
  function lily(def, x, z, size, birth) {
    const colour = R() < 0.6 ? def.col : def.second,
      y = SEA + 0.05;
    for (const [petals, spread, rise, tone] of [[8, 1, 0.45, 0.94], [6, 0.55, 0.85, 1.04]])
      for (let i = 0; i < petals; i++) {
        const angle = ((i + spread * 0.5) / petals) * TAU + between(-0.1, 0.1),
          dx = Math.cos(angle) * size * spread,
          dz = Math.sin(angle) * size * spread;
        mark(
          [x + dx * 0.1, y, z + dz * 0.1], [x + dx * 0.7, y + size * rise * 0.45, z + dz * 0.7], [x + dx, y + size * rise, z + dz], size * 0.5,
          times(colour, tone), [dx / size, 0.7, dz / size], birth + i * 0.02, {shape: 2, dry: 0.15, tone: 0.05}
        );
      }
    mark([x, y + size * 0.2, z], [x, y + size * 0.35, z], [x, y + size * 0.55, z], size * 0.5, mix3(def.second, def.col, 0.3), UP, birth + 0.3, {shape: 2});
  }

  /* A CUSHION OF LEAVES on its dark mat */
  function cushion(def, place, birth) {
    const {x, z, r, off, rim} = place,
      detail = near(off, 9, 36),
      y = SEA + 0.03,
      tall = lerp(def.h[0], def.h[1], R()) * lerp(1, 0.6, rim),
      green = vary(def.leaf, 0.12),
      turn = R() * TAU,
      dx = Math.cos(turn) * r * 1.05,
      dz = Math.sin(turn) * r * 1.05,
      lettuce = !def.col;
    mark([x - dx, y, z - dz], [x, y + 0.02, z], [x + dx, y, z + dz], r * 1.7, times(green, lettuce ? 0.8 : 0.5), UP, birth, {dry: 0.35, flat: UP, tone: 0.2});
    const leaves = Math.round(lerp(3, lettuce ? 8 : 10, detail)),
      stretch = lerp(1.6, 1, detail);
    for (let i = 0; i < leaves; i++) {
      const angle = turn + i * 2.4 + between(-0.3, 0.3),
        out = Math.sqrt((i + 0.4) / leaves),
        baseX = x + Math.cos(angle) * r * out * 0.8,
        baseZ = z + Math.sin(angle) * r * out * 0.8,
        lean = lettuce ? 0.9 : lerp(0.15, 0.75, out),
        long = tall * between(0.75, 1.1) * (lettuce ? 1.1 : 1),
        reachX = Math.cos(angle) * long * lean,
        reachZ = Math.sin(angle) * long * lean,
        up = long * Math.sqrt(1 - lean * lean * 0.8),
        facing = [Math.cos(angle) * 0.55, 0.75, Math.sin(angle) * 0.55];
      mark(
        [baseX, y, baseZ], [baseX + reachX * 0.4, y + up * 0.62, baseZ + reachZ * 0.4], [baseX + reachX, y + up, baseZ + reachZ],
        long * (lettuce ? 0.62 : 0.5) * stretch, vary(times(green, lerp(1.16, 0.88, out)), 0.1), facing, birth + 0.15 + i * 0.03,
        {shape: 2, dry: 0.25, sway: 0.02, tone: 0.16}
      );
    }
    return tall;
  }
  /* a spike of flowers over it: a few broken touches, the upper ones paler */
  function spike(def, place, tall, birth) {
    const angle = R() * TAU,
      off = place.r * between(0, 0.7),
      x = place.x + Math.cos(angle) * off,
      z = place.z + Math.sin(angle) * off,
      detail = near(place.off, 14, 46),
      touches = detail > 0.5 ? 6 : detail > 0.1 ? 3 : 2,
      size = lerp(0.1, 0.085, detail),
      foot = SEA + tall * between(0.75, 1);
    for (let i = 0; i < touches; i++) {
      const round = i * 2.4 + angle,
        up = foot + (i / touches) * 0.2,
        wide = 0.05 * (1 - (i / touches) * 0.6),
        dx = Math.cos(round) * wide,
        dz = Math.sin(round) * wide;
      mark(
        [x + dx - size * 0.5, up, z + dz], [x + dx, up + size * 0.35, z + dz], [x + dx + size * 0.5, up + size * 0.1, z + dz + size * 0.2],
        size * (touches < 4 ? 1.5 : 1), vary(mix3(def.col, [0.95, 0.9, 1], (i / touches) * 0.35), 0.06), [Math.cos(round) * 0.5, 0.7, Math.sin(round) * 0.5], birth + 0.5 + i * 0.03,
        {shape: 2, dry: 0.3, sway: 0.02}
      );
    }
  }
  function smallLeaf(def, place, birth) {
    const {x, z, r} = place,
      turn = R() * TAU,
      dx = Math.cos(turn) * r * 1.15,
      dz = Math.sin(turn) * r * 1.15,
      y = SEA + 0.025;
    mark([x - dx, y, z - dz], [x, y, z], [x + dx, y, z + dz], r * 2.1, vary(def.leaf, 0.16), UP, birth, {shape: 2, dry: 0.1, flat: UP, tone: 0.16});
    if (R() > 0.09 * def.often) return;
    for (let i = 0; i < 3; i++) {
      const angle = turn + (i / 3) * TAU,
        px = Math.cos(angle) * 0.05,
        pz = Math.sin(angle) * 0.05;
      mark([x, y + def.h[1], z], [x + px * 0.6, y + def.h[1] + 0.02, z + pz * 0.6], [x + px, y + def.h[1] + 0.03, z + pz], 0.055, def.col, [px * 4, 0.9, pz * 4], birth + 0.3, {shape: 2});
    }
  }

  /* A MAT OF WEED, awash: under it the dark of what hangs in the water. Drawn out the way the wind has it (wind) */
  function weed(def, place, birth, wind) {
    const {x, z, r, off} = place,
      detail = near(off, 14, 60),
      y = SEA + 0.03,
      turn = Math.atan2(wind.z, wind.x) + between(-0.35, 0.35),
      long = r * between(1.1, 1.7),
      dx = Math.cos(turn) * long,
      dz = Math.sin(turn) * long,
      sprigs = Math.round(lerp(5, 15, detail) * between(0.8, 1.2)),
      pieces = detail > 0.5 ? 1 : 2;
    /* one patch of the dark, or two that lie ragged beside each other: a large one in one stroke was a plank */
    for (let piece = 0; piece < pieces; piece++) {
      const share = pieces > 1 ? 0.55 : 1,
        away = pieces > 1 ? (piece - 0.5) * between(0.7, 1.1) : 0,
        askew = pieces > 1 ? between(-0.35, 0.35) * r : 0,
        /* near by the sprigs make its edge, and the dark lies within */
        inner = share * lerp(1, 0.72, detail),
        mx = x + dx * away - (dz / long) * askew,
        mz = z + dz * away + (dx / long) * askew;
      mark([mx - dx * inner, y, mz - dz * inner], [mx + between(-0.25, 0.25) * r, y, mz + between(-0.25, 0.25) * r], [mx + dx * inner, y, mz + dz * inner],
        r * between(0.9, 1.4) * lerp(1, inner, 0.7), vary(times(def.leaf, 0.62), 0.14), UP, birth, {dry: 0.6, shape: 2, flat: UP, tone: 0.2});
    }
    for (let i = 0; i < sprigs; i++) {
      const angle = turn + between(-1.5, 1.5) * lerp(0.4, 1, detail),
        spot = lerp(-1, 1, (i + R()) / sprigs),
        aside = between(-0.4, 0.4) * r,
        px = x + dx * spot - (dz / long) * aside,
        pz = z + dz * spot + (dx / long) * aside,
        reach = lerp(r * 0.5, def.frond, detail) * between(0.7, 1.25),
        up = between(0.02, 0.07) * detail + 0.02,
        colour = vary(mix3(def.leaf, def.col, R()), 0.12);
      mark([px, y + 0.01, pz], [px + Math.cos(angle) * reach * 0.55, y + up, pz + Math.sin(angle) * reach * 0.55 + between(-0.05, 0.05)],
        [px + Math.cos(angle) * reach, y + 0.015, pz + Math.sin(angle) * reach], reach * between(0.24, 0.42), colour, [Math.cos(angle) * 0.2, 0.95, Math.sin(angle) * 0.2],
        birth + 0.15 + i * 0.03, {shape: R() < 0.6 ? 2 : 1, dry: 0.35, flat: UP, tone: 0.18});
      /* its floats */
      if (detail > 0.55 && R() < 0.5) {
        const bx = px + Math.cos(angle) * reach * between(0.3, 0.8),
          bz = pz + Math.sin(angle) * reach * between(0.3, 0.8);
        mark([bx - 0.02, y + up + 0.015, bz], [bx, y + up + 0.03, bz], [bx + 0.02, y + up + 0.015, bz], 0.045, times(def.col, 1.25), UP, birth + 0.5, {shape: 2, tone: 0.05});
      }
    }
  }

  function paint(W) {
    strokes.n = 0;
    for (const {def, places} of W.afloat || [])
      for (const place of places) {
        R = mkRng(place.own);
        const birth = startTime() + 3 + 0.03 * Math.min(place.off, 60) + R() * 2.5;
        if (def.float === 'weed') weed(def, place, birth, W.wind);
        else if (def.float === 'plate') {
          plate(def, place, birth);
          if (R() < def.often && place.r > def.wide * 0.35) {
            const angle = R() * TAU,
              off = place.r + 0.2;
            lily(def, place.x + Math.cos(angle) * off, place.z + Math.sin(angle) * off, between(0.13, 0.19), birth + 0.5);
          }
        } else if (def.float === 'raft') {
          const tall = cushion(def, place, birth);
          if (def.col && R() < def.often) for (let i = R() < 0.4 ? 2 : 1; i > 0; i--) spike(def, place, tall, birth);
        } else smallLeaf(def, place, birth);
      }
    mesh.visible = strokes.n > 0;
    mesh.sync();
  }
  return {paint, seen: on => (mesh.visible = on && strokes.n > 0), strokes};
}
