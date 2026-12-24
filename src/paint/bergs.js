// THE ICE ON THE SEA (icecoast.js says where it lies): icebergs and floes, painted once as a world opens. A berg is a
// body with faces: rings of places from the water up to its top, drawn in and raised by its kind, uneven by dice of
// its own, and over each face between them some broad strokes that lie on it, in the light that face has. So it has a
// sunny side and a blue one from wherever the eye is, and nothing is drawn as an outline. Snow lies on what faces up;
// the walls are ice, bluer toward the water; where the sea has eaten into the foot runs a band of green-blue.
import {SEA, TAU, clamp, fbm, lerp, mix3, mkRng, smooth, times} from '../world/world.js';
import {layer, lie, more, put, strokeMat, strokeMesh} from './brush.js';

const SNOW = [0.92, 0.93, 0.97],
  ICE = [0.66, 0.8, 0.94],
  OLD = [0.24, 0.42, 0.8], /* ice pressed so long that no air is left in it */
  FOOT = [0.25, 0.52, 0.74],
  CRACK = [0.2, 0.46, 0.68],
  LICHEN = [0.62, 0.3, 0.05];
/* THE FORMS, from the water up: [how far out, how high], as shares of the half width and the height; ragged: how
   uneven; aside: how far the top stands from the middle, ridged: how much its walls go up and down round it, in a few
   spurs */
const FORMS = {
  table: {rings: [[1, -0.1], [0.985, 0.42], [0.95, 0.95], [0.88, 1], [0.45, 1.03], [0, 1.04]], ragged: 0.1, aside: 0},
  dome: {rings: [[1, -0.1], [0.97, 0.3], [0.82, 0.62], [0.52, 0.88], [0.22, 0.98], [0, 1]], ragged: 0.16, aside: 0.18},
  peak: {rings: [[1, -0.08], [0.93, 0.16], [0.72, 0.34], [0.46, 0.58], [0.2, 0.84], [0, 1]], ragged: 0.42, aside: 0.34, ridged: 0.55},
  low: {rings: [[1, -0.2], [0.94, 0.45], [0.6, 0.85], [0, 1]], ragged: 0.3, aside: 0.15}
};
/* UNDER THE WATER, in a sea the eye dives into (roof, in antarctic.js). A berg goes on down as it is, a wall of ice to the bed it
   stands on: how deep (a share of the way down) and how far out (of its half width). Ice lets the
   day through, so it glows, most at its thin edge, blue-white, and brown where algae grow on it. lets: how much of the
   light on its top comes out below, at the edge, in the middle, and from the wall of a berg */
const KEEL = [[0, 0.99], [0.1, 1.07], [0.32, 1.13], [0.62, 1.18], [1.04, 1.25]],
  GLOW = [0.4, 0.8, 1.0],
  ALGAE = [0.42, 0.36, 0.16],
  LETS = {edge: 1.05, middle: 0.56, wall: 0.6},
  NEAR = 52; /* metres from the way of the eye under water: there the underside of a floe is painted in full */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  norm = a => times(a, 1 / (Math.hypot(...a) || 1)),
  between3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* tools: what paint.js lends: lit, glowOf, SUN, startTime (a function: when this world began to be painted) */
/* under: how paint.js hangs what lies under the sea, lightReef: the light there (paint.js) */
export function makeBergs(COMMON, hang, {lit, glowOf, SUN, startTime, under, lightReef, heightAt}) {
  const strokes = layer(17000),
    mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['WORLD', 'RELIT 2']), 8), 7);
  const deepStrokes = layer(9000),
    deepMesh = hang(strokeMesh(deepStrokes, strokeMat(COMMON, ['WORLD', 'CULL', 'SUNK', 'THROUGH', 'RELIT 2']), 6), under);
  let R = mkRng(1);
  const between = (a, b) => lerp(a, b, R());
  /* one stroke that lies on a face */
  const mark = (from, middle, to, width, albedo, normal, birth, dry = 0.25, shape = 0) => {
    const facing = normal[0] * SUN[0] + normal[1] * SUN[1] + normal[2] * SUN[2],
      colour = lit(albedo, normal, smooth(-0.12, 0.3, facing), Math.max(from[1], SEA + 0.1), between(0.95, 1.05)),
      other = times(colour, between(0.93, 1.07)),
      at = put(strokes, ...from, ...middle, ...to, width, colour, other, shape, birth, dry, 1, R());
    lie(strokes, at, normal);
    more(strokes, at, 0, 0, 0, glowOf(colour, 0));
  };
  function berg(it) {
    R = mkRng(it.own);
    const form = FORMS[it.kind],
      sides = Math.round(clamp(7 + it.r * 0.42, 8, 19)),
      topX = Math.cos(it.turn) * it.r * form.aside,
      topZ = Math.sin(it.turn) * it.r * form.aside,
      birth = startTime() + 2 + R() * 3,
      shift = R() * 100,
      spurs = 2 + Math.floor(R() * 2),
      wall = it.blue > 0 && it.blue < 1 ? mix3(ICE, OLD, it.blue) : it.blue ? OLD : ICE;
    const places = form.rings.map(([out, up], ring) =>
      Array.from({length: sides}, (_, side) => {
        const angle = it.turn + ((side + (ring % 2) * 0.3) / sides) * TAU,
          grain = fbm(Math.cos(angle) * 1.4 + shift, Math.sin(angle) * 1.4 + ring * 0.35, 2),
          uneven = 1 + form.ragged * 2 * (grain - 0.5),
          notch = 1 + form.ragged * between(-0.4, 0.4),
          ridge = 1 + (form.ridged || 0) * (up > 0.1 && out ? 0.7 * Math.cos(angle * spurs + shift) - 0.15 : 0),
          radius = it.r * out * uneven * notch * (ring ? 1 : 1.02),
          slant = 1 + it.tilt * Math.cos(angle - it.turn) * out,
          high = it.h * up * slant * (ring > 1 && out ? lerp(1, uneven, 0.7) : 1) * ridge,
          leans = clamp(up, 0, 1);
        return [
          it.x + Math.cos(angle) * radius + topX * leans, SEA + high, it.z + Math.sin(angle) * radius + topZ * leans
        ];
      })
    );
    for (let ring = 0; ring + 1 < places.length; ring++)
      for (let side = 0; side < sides; side++) {
        const next = (side + 1) % sides,
          a = places[ring][side],
          b = places[ring][next],
          c = places[ring + 1][next],
          d = places[ring + 1][side];
        let normal = cross(minus(c, a), minus(d, b));
        const size = Math.hypot(...normal) || 1;
        normal = normal.map(part => part / size);
        const middle = between3(between3(a, b, 0.5), between3(d, c, 0.5), 0.5),
          outward = (middle[0] - it.x - topX) * normal[0] + (middle[2] - it.z - topZ) * normal[2] + normal[1] * it.r;
        if (outward < 0) normal = normal.map(part => -part);
        const tall = (Math.hypot(...minus(d, a)) + Math.hypot(...minus(c, b))) / 2,
          rows = Math.round(clamp(tall / 1.5, 2, 5)),
          snowy = smooth(0.35, 0.72, normal[1]);
        /* the face as one, under its strokes: between them one saw the dark of the far side, as specks */
        {
          const left = between3(a, d, 0.5),
            right = between3(b, c, 0.5),
            sink = between3(left, right, 0.5).map((at, k) => at - normal[k] * 0.08),
            under = mix3(wall, SNOW, snowy);
          mark(between3(left, right, -0.12), sink, between3(left, right, 1.12), tall * 1.45, under, normal, birth, 0);
        }
        for (let row = 0; row < rows; row++) {
          const share = (row + 0.5) / rows,
            left = between3(a, d, share),
            right = between3(b, c, share),
            from = between3(left, right, -0.1),
            to = between3(left, right, 1.1),
            bow = between(-0.12, 0.12) * (tall / rows),
            centre = between3(from, to, 0.5).map((at, k) => at + normal[k] * bow),
            height = centre[1] - SEA,
            low = 1 - smooth(0, it.h * 0.75, height);
          let albedo = mix3(wall, times(wall, 0.82), low * 0.7);
          albedo = mix3(albedo, SNOW, Math.max(snowy, it.blue ? 0 : 0.35 * R() * (1 - low)));
          if (height < 0.95) albedo = mix3(albedo, FOOT, 0.75);
          mark(from, centre, to, (tall / rows) * 1.75, albedo, normal, birth + R());
        }
      }
    /* cracks down the walls, that show the blue inside */
    const cracks = it.kind === 'low' ? 1 : Math.round(sides * 0.6);
    for (let i = 0; i < cracks; i++) {
      const side = Math.floor(R() * sides),
        ring = it.kind === 'table' ? 1 : 1 + Math.floor(R() * 2),
        a = places[ring][side],
        d = places[ring + 1][side],
        out = [a[0] - it.x, 0, a[2] - it.z],
        far = Math.hypot(...out) || 1,
        normal = [out[0] / far, 0, out[2] / far],
        off = 0.14,
        lift = at => [at[0] + normal[0] * off, at[1], at[2] + normal[2] * off];
      mark(
        lift(d), lift(between3(d, a, 0.5)), lift(between3(d, a, between(0.8, 1.2))), between(0.2, 0.55), CRACK, normal,
        birth + 1.2, 0.4, 1
      );
    }
  }
  const UP = [0, 1, 0];
  /* THE PIECES OF A FLOE (floeAt in icecoast.js), painted in rows from side to side of the piece, so that nothing of it
     stands out past its edge and no gap is left in it. rows: calls at(from, to, share) with the ends of each row; along:
     which way the rows run */
  function rowsOf(corners, along, most, at) {
    const cosT = Math.cos(along),
      sinT = Math.sin(along),
      turned = corners.map(([x, z]) => [x * cosT + z * sinT, z * cosT - x * sinT]),
      low = Math.min(...turned.map(corner => corner[1])),
      high = Math.max(...turned.map(corner => corner[1])),
      rows = Math.max(2, Math.ceil((high - low) / most)),
      tall = (high - low) / rows;
    for (let row = 0; row < rows; row++) {
      const v = low + (row + 0.5) * tall,
        cuts = [];
      turned.forEach(([u0, v0], i) => {
        const [u1, v1] = turned[(i + 1) % turned.length];
        if (v0 < v !== v1 < v) cuts.push(lerp(u0, u1, (v - v0) / (v1 - v0)));
      });
      if (cuts.length < 2) continue;
      const from = Math.min(...cuts),
        to = Math.max(...cuts);
      at([from * cosT - v * sinT, from * sinT + v * cosT], [to * cosT - v * sinT, to * sinT + v * cosT], tall, to - from);
    }
  }
  /* its sides, one after the other, in faces no longer than most: where each begins and ends, and which way it faces */
  function sidesOf(corners, at, most = 1e9) {
    const midX = corners.reduce((sum, corner) => sum + corner[0], 0) / corners.length,
      midZ = corners.reduce((sum, corner) => sum + corner[1], 0) / corners.length;
    corners.forEach(([x, z], i) => {
      const [toX, toZ] = corners[(i + 1) % corners.length],
        long = Math.hypot(toX - x, toZ - z);
      if (long < 0.05) return;
      const way = ((x + toX) / 2 - midX) * (toZ - z) - ((z + toZ) / 2 - midZ) * (toX - x) < 0 ? -1 : 1;
      const faces = Math.max(1, Math.round(long / most)),
        place = share => [lerp(x, toX, share), lerp(z, toZ, share)];
      for (let face = 0; face < faces; face++)
        at(place(face / faces), place((face + 1) / faces), [(way * (toZ - z)) / long, (-way * (toX - x)) / long], long / faces);
    });
  }
  /* THE BLOCKS OF A RIDGE, tilted slabs shoved over one another: at(middle, half its length, how thick, direction, tilt) */
  function blocksOf(ridge, spacing, at) {
    const count = Math.max(2, Math.round((ridge.half * 2) / spacing));
    for (let i = 0; i < count; i++) {
      const off = ((i + 0.5 + between(-0.35, 0.35)) / count) * 2 - 1,
        aside = between(-0.45, 0.45),
        /* highest and deepest somewhere in the middle, and nothing even about it */
        share = (1 - 0.65 * off * off) * between(0.45, 1.05);
      at(ridge.x + ridge.dx * ridge.half * off - ridge.dz * aside, ridge.z + ridge.dz * ridge.half * off + ridge.dx * aside, share);
    }
  }
  const FACE = 1.7; /* metres: about so long is a face of a floe's broken edge */
  function floe(it) {
    R = mkRng(it.own);
    const birth = startTime() + 2.5 + R() * 3,
      small = it.r < 1.6;
    for (const {corners, up} of it.pieces) {
      const along = R() * TAU,
        top = SEA + up,
        dip = between(-0.03, 0.03);
      /* the wet slush it lies in, its edge, and the snow on it */
      sidesOf(corners, ([x, z], [toX, toZ], [outX, outZ], long) => {
        const broken = between(-0.08, 0.1);
        mark(
          [x + outX * 0.05, SEA + 0.035, z + outZ * 0.05], [(x + toX) / 2 + outX * 0.12, SEA + 0.035, (z + toZ) / 2 + outZ * 0.12],
          [toX + outX * 0.05, SEA + 0.035, toZ + outZ * 0.05], Math.min(it.r * 0.12, long * 0.3) + 0.16, times(FOOT, 1.15), UP, birth, 0.4
        );
        mark(
          [x, SEA + up * 0.5, z], [(x + toX) / 2 + outX * broken, SEA + up * 0.5, (z + toZ) / 2 + outZ * broken],
          [toX, SEA + up * 0.5, toZ], up * 1.35, mix3(ICE, OLD, R() * 0.6), [outX, broken * 2, outZ], birth + 0.2, 0.12
        );
        /* and along that edge a strip of its top, which the rows of snow run up to: so all of it ends where the ice does */
        const wide = Math.min(0.5, 0.16 + it.r * 0.12);
        mark(
          [x - outX * wide * 0.45, top - 0.015, z - outZ * wide * 0.45],
          [(x + toX) / 2 - outX * wide * 0.4, top - 0.01, (z + toZ) / 2 - outZ * wide * 0.4],
          [toX - outX * wide * 0.45, top - 0.015, toZ - outZ * wide * 0.45], wide, mix3(SNOW, ICE, R() * 0.4), UP, birth + 0.3, 0
        );
      }, FACE);
      rowsOf(corners, along, clamp(it.r * 0.4, 0.4, 1.5), ([x, z], [toX, toZ], tall, long) => {
        const inset = Math.min(0.2, long * 0.12) / (long || 1),
          a = [lerp(x, toX, inset), top, lerp(z, toZ, inset)],
          b = [lerp(toX, x, inset), top, lerp(toZ, z, inset)];
        mark(a, between3(a, b, 0.5), b, tall * 1.5, SNOW, UP, birth + 0.3, 0);
        /* blown snow lies over it in low drifts, some of it thin over the ice */
        const drifts = Math.max(1, Math.round(long / 3.2));
        for (let drift = 0; drift < drifts; drift++) {
          const share = (drift + between(0.3, 0.7)) / drifts,
            half = between(0.5, 0.75) / drifts,
            mid = between3(a, b, share);
          mid[1] += 0.03 + dip * 0.5;
          mark(
            between3(a, b, Math.max(0, share - half)), mid, between3(a, b, Math.min(1, share + half)), tall * between(0.8, 1.5),
            R() < 0.2 ? mix3(SNOW, OLD, 0.45) : mix3(SNOW, ICE, R() * 0.4), [between(-0.2, 0.2), 0.97, between(-0.2, 0.2)],
            birth + 0.4 + R() * 0.4, 0.3
          );
        }
      });
      /* a small pan has a rim, from rubbing along the others */
      if (small && corners.length > 7)
        sidesOf(corners, ([x, z], [toX, toZ], [outX, outZ]) =>
          mark(
            [x - outX * 0.1, top + 0.05, z - outZ * 0.1], [(x + toX) / 2 - outX * 0.08, top + 0.07, (z + toZ) / 2 - outZ * 0.08],
            [toX - outX * 0.1, top + 0.05, toZ - outZ * 0.1], 0.16 + it.r * 0.06, SNOW, [outX * 0.3, 0.95, outZ * 0.3], birth + 0.8, 0.2
          ));
    }
    for (const ridge of it.ridges)
      blocksOf(ridge, 0.75, (x, z, share) => {
        const turn = R() * TAU,
          half = between(0.25, 0.65),
          high = SEA + it.thick + ridge.high * share,
          foot = SEA + it.thick * 0.7,
          dx = Math.cos(turn) * half,
          dz = Math.sin(turn) * half,
          leans = between(-0.2, 0.2);
        for (const way of [1, -1]) {
          const offX = -Math.sin(turn) * 0.16 * way,
            offZ = Math.cos(turn) * 0.16 * way,
            mid = (high + foot) / 2;
          mark(
            [x - dx + offX, mid - leans, z - dz + offZ], [x + offX, mid, z + offZ], [x + dx + offX, mid + leans, z + dz + offZ],
            (high - foot) * 1.1, mix3(ICE, OLD, R() * 0.6), [-Math.sin(turn) * way, 0.25, Math.cos(turn) * way], birth + 0.9, 0.1
          );
        }
        mark([x - dx, high - leans, z - dz], [x, high + 0.02, z], [x + dx, high + leans, z + dz], 0.42, SNOW, UP, birth + 1, 0.15);
      });
  }
  /* one stroke of ice that the light comes through: it has that of a face turned up, as deep as it lies, and lets so
     much of it out; facing: which way it is turned */
  const glows = (from, middle, to, width, albedo, facing, lets, birth, dry = 0.2, shape = 0) => {
    const colour = lit(albedo, [SUN[0] * 0.4, 0.9, SUN[2] * 0.4], 1, Math.min(middle[1], SEA - 0.05), lets * between(0.94, 1.06));
    /* what comes through ice has lost its red, whatever the colour of the day */
    colour[0] *= 0.74;
    colour[1] *= 0.95;
    colour[2] *= 1.14;
    const at = put(
        deepStrokes, ...from, ...middle, ...to, width, colour, times(colour, between(0.92, 1.1)), shape, birth, dry, 1, R()
      );
    lie(deepStrokes, at, facing);
    more(deepStrokes, at, 0, 0, 0, glowOf(colour, 0));
  };
  /* THE WALL OF A BERG UNDER WATER: fluted from top to bottom where air streamed up along it and melt ran down, with hollows like
     the prints of thumbs between, and eaten in just under the water, where the sea is warmest. Its shape is one sum
     (surface), so that body, flutes and hollows agree and no seam shows where two strokes meet */
  const FLUTE = {deep: 0.1, notch: 0.05};
  function keel(it) {
    R = mkRng(it.own + 5);
    const round = it.r * 1.15 * TAU,
      shift = R() * 100,
      birth = startTime() + 3 + R() * 3,
      wall = mix3(it.blue ? OLD : ICE, GLOW, 0.55),
      out = down => {
        const at = KEEL.findIndex(([share]) => share >= down);
        if (at <= 0) return KEEL[at < 0 ? KEEL.length - 1 : 0][1];
        const [[from, near], [to, far]] = [KEEL[at - 1], KEEL[at]];
        return lerp(near, far, (down - from) / (to - from));
      },
      /* flutes run down, so they change fast along the wall and slowly with the depth */
      relief = (angle, y) => {
        const x = Math.cos(angle) * it.r,
          z = Math.sin(angle) * it.r;
        return 0.6 * fbm(x * 0.34 + shift + y * 0.05, z * 0.34 + y * 0.03, 2) +
          0.4 * fbm(x * 0.6 + y * 0.45, z * 0.6 - y * 0.4 + shift, 2) - 0.32;
      },
      surface = (angle, down, fluting = 1) => {
        const far = it.r * 1.27,
          bed = Math.max(heightAt(it.x + Math.cos(angle) * far, it.z + Math.sin(angle) * far), SEA - 26),
          y = lerp(SEA, bed, down),
          waist = FLUTE.notch * smooth(0.2, 0.9, SEA - y) * (1 - smooth(1.4, 3.2, SEA - y)),
          radius = it.r * (out(down) - waist + FLUTE.deep * 2 * fluting * smooth(0, 1, SEA - y) * relief(angle, y));
        return [it.x + Math.cos(angle) * radius, y, it.z + Math.sin(angle) * radius];
      },
      facingAt = (angle, down) => {
        const turn = 0.35 / it.r,
          drop = 0.02,
          across = minus(surface(angle + turn, down), surface(angle - turn, down)),
          along = minus(surface(angle, down + drop), surface(angle, Math.max(0, down - drop))),
          facing = cross(across, along),
          size = Math.hypot(...facing) || 1,
          away = Math.cos(angle) * facing[0] + Math.sin(angle) * facing[2] < 0 ? -1 : 1;
        return facing.map(part => (part / size) * away);
      },
      /* the strokes themselves lie flat on a plain round wall, or neighbours would gape: the relief is in their light */
      plain = (angle, facing) => {
        const lies = [Math.cos(angle) + facing[0] * 0.35, facing[1] * 0.35, Math.sin(angle) + facing[2] * 0.35],
          size = Math.hypot(...lies);
        return lies.map(part => part / size);
      },
      /* the light on it: from the side of the sun, and pale near the water, where the day comes into it */
      sunny = facing => 0.5 + 0.85 * clamp(0.4 + 0.75 * (facing[0] * SUN[0] + facing[2] * SUN[2]) + 0.35 * facing[1], 0, 1),
      colourAt = y => mix3(wall, SNOW, 0.55 * (1 - smooth(0.5, 9, SEA - y))),
      /* nothing of it stands out of the water: seen from the air it has the dark of the deep */
      under = (from, middle, to, width) => {
        const over = Math.max(from[1], middle[1], to[1]) + width * 0.55 - (SEA - 0.04);
        return over > 0 ? [from, middle, to].map(([x, y, z]) => [x, y - over, z]) : [from, middle, to];
      },
      deep = SEA - surface(0, 1)[1],
      sides = Math.round(clamp(round / 2.6, 10, 34)),
      rings = Math.round(clamp(deep / 2.4, 3, 7));
    /* the body, without a gap: a plain round shape inside the deepest flute, and outside the mound of the bed it stands on */
    for (let ring = 0; ring < rings; ring++)
      for (let side = 0; side < sides; side++) {
        const down = ((ring + 0.5) / rings) * 1.04,
          angle = ((side + (ring % 2) * 0.5) / sides) * TAU,
          half = (0.72 / sides) * TAU,
          facing = facingAt(angle, down),
          width = (deep / rings) * 1.75;
        glows(
          ...under(surface(angle - half, down, 0), surface(angle, down, 0), surface(angle + half, down, 0), width), width,
          colourAt(SEA - deep * down), [Math.cos(angle), 0, Math.sin(angle)], LETS.wall * 0.82 * sunny(facing), birth, 0
        );
      }
    /* the flutes and the hollows, each with the light of the way it is turned */
    const columns = Math.round(clamp(round / 1.15, 16, 64)),
      rows = Math.round(clamp(deep / 1.7, 4, 9)),
      /* on a great berg the strokes are larger, not more */
      large = Math.max(1, round / columns / 1.5);
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const angle = ((column + between(0.05, 0.95)) / columns) * TAU,
          down = ((row + between(0.05, 0.95)) / rows) * 1.02,
          fluted = R() < 0.5,
          long = fluted ? (large * between(0.7, 1.4)) / deep : (large * between(0.6, 1.2)) / it.r,
          leans = between(-0.5, 0.5) / it.r,
          facing = facingAt(angle, down),
          width = large * (fluted ? between(0.9, 1.7) : between(0.7, 1.5)),
          top = width / deep,
          albedo = colourAt(SEA - deep * down),
          [from, to] = fluted
            ? [surface(angle - leans, Math.max(top, down - long)), surface(angle + leans, Math.max(top, Math.min(1.04, down + long)))]
            : [surface(angle - long, down + between(-0.02, 0.02)), surface(angle + long, down + between(-0.02, 0.02))];
        glows(
          ...under(from, surface(angle, down), to, width), width, R() < 0.1 ? mix3(albedo, SNOW, 0.4) : albedo, plain(angle, facing),
          LETS.wall * sunny(facing) * between(0.9, 1.12), birth + R(), 0.45
        );
      }
  }
  const DOWN = [0, -1, 0];
  /* THE UNDERSIDE OF A FLOE: no flat plate, but a land of its own upside down. How deep it goes at a place: swells and
     hollows (lump), thinner where the sea has eaten at its edge. What bulges faces the light on one side and lies in its
     own shade on the other; thin ice lets more of the day through than thick. near: is it where the eye swims? There it
     has all of this, and elsewhere, seen through the water from above, only its body */
  const LUMP = {wide: 0.42, fine: 1.3, high: 0.55};
  function underside(it, near) {
    R = mkRng(it.own + 5);
    const birth = startTime() + 3 + R() * 3,
      shift = R() * 100,
      brown = R() < 0.6 ? between(0.3, 0.75) : 0;
    const relief = (x, z) =>
      1 + LUMP.high * 2 * (0.68 * fbm(x * LUMP.wide + shift, z * LUMP.wide, 2) + 0.32 * fbm(x * LUMP.fine, z * LUMP.fine + shift, 2) - 0.5);
    for (const {corners, deep} of it.pieces) {
      const under = (x, z) => SEA - Math.max(0.12, deep * relief(x, z)),
        facing = (x, z) => {
          const slopeX = (under(x + 0.25, z) - under(x - 0.25, z)) / 0.5,
            slopeZ = (under(x, z + 0.25) - under(x, z - 0.25)) / 0.5,
            size = Math.hypot(slopeX, 1, slopeZ);
          return [slopeX / size, -1 / size, slopeZ / size];
        },
        /* what comes through: more where it is thin, and on the side of a bulge that is turned to the sun */
        through = (x, z, normal) =>
          lerp(LETS.edge, LETS.middle, smooth(0.25, 1.7, SEA - under(x, z))) *
          (1 + 0.75 * (normal[0] * SUN[0] + normal[2] * SUN[2])),
        shade = (x, z) => {
          const grown = brown * smooth(0.5, 0.68, fbm(x * 0.5 + shift * 2, z * 0.5, 2));
          return mix3(mix3(GLOW, SNOW, 0.35 * smooth(1, 0.3, SEA - under(x, z))), ALGAE, grown);
        };
      /* the body: all of it, without a gap, a little higher than what is laid over it */
      rowsOf(corners, R() * TAU, near ? clamp(it.r * 0.3, 0.35, 0.9) : 2, ([x, z], [toX, toZ], tall, long) => {
        const steps = near ? Math.max(1, Math.round(long / 2.6)) : 1;
        for (let step = 0; step < steps; step++) {
          const place = share => {
              const at = [lerp(x, toX, share), lerp(z, toZ, share)];
              return [at[0], under(...at) + 0.1, at[1]];
            },
            over = steps > 1 ? 0.12 / steps : 0,
            mid = place((step + 0.5) / steps),
            normal = facing(mid[0], mid[2]);
          glows(
            place(Math.max(0, step / steps - over)), mid, place(Math.min(1, (step + 1) / steps + over)), tall * 1.7,
            shade(mid[0], mid[2]), normal, through(mid[0], mid[2], normal), birth, 0
          );
        }
      });
      /* its sides, from the water down to that: whole behind, and over it broken faces in two rows, the lower one bent
         inward, as the sea wears the edge round */
      const {length} = corners,
        midX = corners.reduce((sum, corner) => sum + corner[0], 0) / length,
        midZ = corners.reduce((sum, corner) => sum + corner[1], 0) / length;
      sidesOf(corners, ([x, z], [toX, toZ], [outX, outZ], long) => {
        const level = (x, z, share, out) => {
            const foot = SEA - under(lerp(x, midX, 0.04), lerp(z, midZ, 0.04));
            return [x + outX * out, SEA - 0.03 - foot * share, z + outZ * out];
          },
          tall = SEA - under((x + toX) / 2, (z + toZ) / 2),
          sunny = 1 + 0.35 * (outX * SUN[0] + outZ * SUN[2]),
          past = near ? 0 : Math.min(0.2, 0.12 / long),
          back = near ? -0.24 : 0,
          from = [lerp(x, toX, -past), lerp(z, toZ, -past)],
          to = [lerp(x, toX, 1 + past), lerp(z, toZ, 1 + past)];
        glows(
          level(...from, 0.5, back), level((x + toX) / 2, (z + toZ) / 2, 0.5, back), level(...to, 0.5, back), tall * 1.15,
          GLOW, [outX * 0.85, -0.5, outZ * 0.85], LETS.edge * 0.78 * sunny, birth, 0
        );
      }, near ? 2.4 : 1e9);
      if (near)
        for (const [share, high, out, bend, bright] of [[0.74, 0.66, -0.08, -0.75, 0.74], [0.27, 0.6, 0.05, -0.25, 1.05]])
          sidesOf(corners, ([x, z], [toX, toZ], [outX, outZ], long) => {
            const tall = SEA - under((x + toX) / 2, (z + toZ) / 2),
              shove = between(-0.05, 0.12),
              y = SEA - 0.03 - tall * share,
              leans = between(-0.06, 0.06) * long,
              sunny = 1 + 0.35 * (outX * SUN[0] + outZ * SUN[2]);
            if (R() < 0.06) return;
            glows(
              [x + outX * out, y - leans, z + outZ * out], [(x + toX) / 2 + outX * (out + shove), y, (z + toZ) / 2 + outZ * (out + shove)],
              [toX + outX * out, y + leans, toZ + outZ * out], tall * high * between(0.85, 1.2), mix3(GLOW, SNOW, between(0, 0.4)),
              [outX, bend, outZ], LETS.edge * bright * between(0.82, 1.12) * sunny, birth + R(), 0.2
            );
          }, between(0.7, 1.1));
      if (!near) continue;
      /* the hollows and bulges themselves: short strokes along the slope, light and dark */
      rowsOf(corners, R() * TAU, clamp(it.r * 0.2, 0.3, 0.6), ([x, z], [toX, toZ], tall, long) => {
        const steps = Math.max(1, Math.round(long / 1.5));
        for (let step = 0; step < steps; step++) {
          const share = (step + between(0.25, 0.75)) / steps,
            midX = lerp(x, toX, share),
            midZ = lerp(z, toZ, share),
            normal = facing(midX, midZ),
            half = Math.min(between(0.35, 0.85), long * 0.3),
            /* across the slope, as the water has worn it */
            flat = Math.hypot(normal[0], normal[2]) || 1,
            dx = (-normal[2] / flat) * half,
            dz = (normal[0] / flat) * half,
            y = under(midX, midZ);
          glows(
            [midX - dx, y + 0.02, midZ - dz], [midX + normal[0] * 0.1, y - 0.02, midZ + normal[2] * 0.1], [midX + dx, y + 0.02, midZ + dz],
            tall * between(0.8, 1.5), shade(midX, midZ), normal, through(midX, midZ, normal) * between(0.8, 1.25), birth + R(), 0.4
          );
        }
      });
      /* where the brine ran out as it froze, ice hangs down in thin tubes */
      const [first, , third] = corners;
      for (let i = Math.floor(R() * Math.min(5, 1 + it.r) - 1); i > 0; i--) {
        const x = lerp(first[0], third[0], between(0.15, 0.85)),
          z = lerp(first[1], third[1], between(0.15, 0.85)),
          y = under(x, z),
          long = between(0.2, 0.8);
        glows(
          [x, y + 0.05, z], [x + 0.02, y - long * 0.5, z], [x + 0.04, y - long, z + 0.03], 0.09, SNOW, [SUN[0], -0.2, SUN[2]], LETS.edge,
          birth + 1, 0.1, 1
        );
      }
    }
    /* the keel of a ridge: blocks that hang down in a heap, each face with a light of its own */
    for (const ridge of it.ridges)
      blocksOf(ridge, near ? 0.62 : 2, (x, z, share) => {
        const turn = R() * TAU,
          half = between(0.35, 0.85),
          thick = between(0.14, 0.32),
          foot = SEA - Math.max(0.5, ridge.deep * share),
          head = SEA - 0.2,
          mid = (head + foot) / 2,
          dx = Math.cos(turn) * half,
          dz = Math.sin(turn) * half,
          leans = between(-0.35, 0.35) * half,
          own = between(0.6, 1.1),
          colour = mix3(GLOW, SNOW, R() * 0.35);
        for (const way of [1, -1]) {
          const nx = -Math.sin(turn) * way,
            nz = Math.cos(turn) * way;
          glows(
            [x - dx + nx * thick, mid - leans, z - dz + nz * thick], [x + nx * thick, mid, z + nz * thick],
            [x + dx + nx * thick, mid + leans, z + dz + nz * thick], head - foot, colour, [nx, -0.2, nz],
            lerp(LETS.middle, LETS.edge, 0.45) * own * (1 + 0.5 * (nx * SUN[0] + nz * SUN[2])), birth + 0.4, 0.08
          );
        }
        glows(
          [x - dx, foot - leans, z - dz], [x, foot - 0.02, z], [x + dx, foot + leans, z + dz], thick * 2.4, colour, DOWN,
          LETS.middle * own * 0.8, birth + 0.5, 0.1
        );
      });
  }
  /* the small pieces between the floes: a dab each */
  function brash(W) {
    R = mkRng(W.seed * 7043 + 23);
    for (const near of W.floes)
      for (let i = 0; i < 2; i++) {
        const angle = R() * TAU,
          off = near.r * between(1.2, 2.6) + between(0.3, 3),
          x = near.x + Math.cos(angle) * off,
          z = near.z + Math.sin(angle) * off,
          half = between(0.12, 0.5),
          turn = R() * TAU,
          dx = Math.cos(turn) * half,
          dz = Math.sin(turn) * half;
        mark(
          [x - dx, SEA + 0.05, z - dz], [x, SEA + 0.08, z], [x + dx, SEA + 0.05, z + dz], half * 1.3, SNOW, UP,
          startTime() + 4 + R() * 2, 0.3, 2
        );
      }
  }
  /* THE STONES OF THE LAND: bare rock is most of what one sees there, so each has faces as a berg has: a ring at the
     ground, one of shoulders, and a top; snow lies on some, and the orange lichen where birds sit */
  function stone(W, rock) {
    R = mkRng(Math.floor(rock.r * 1e9) + 7);
    const sides = 5 + Math.floor(R() * 3),
      wide = rock.s * between(0.6, 0.85),
      high = rock.s * between(0.55, 1),
      turn = R() * TAU,
      birth = startTime() + 3.5 + R() * 3,
      ground = W.ground,
      own = mix3(ground.rock, ground.rock2, R()),
      capped = R() < (W.snow ? 0.9 : 0.25),
      sat = R() < 0.35,
      round = (out, up, off) =>
        Array.from({length: sides}, (_, side) => {
          const angle = turn + ((side + off) / sides) * TAU,
            radius = wide * out * between(0.8, 1.15);
          return [
            rock.x + Math.cos(angle) * radius, rock.y + high * up * between(0.85, 1.12), rock.z + Math.sin(angle) * radius
          ];
        }),
      foot = round(1, -0.12, 0),
      shoulder = round(0.8, 0.62, 0.3),
      crown = [rock.x + between(-0.2, 0.2) * wide, rock.y + high, rock.z + between(-0.2, 0.2) * wide];
    /* a face is laid in short marks side by side, more of them on a large stone: as one or two marks as broad as the
       face, a stone near the eye was a flat black disc */
    const face = (a, b, c, d) => {
      let normal = cross(minus(c, a), minus(d, b));
      const size = Math.hypot(...normal) || 1,
        middle = between3(between3(a, b, 0.5), between3(d, c, 0.5), 0.5),
        away = (middle[0] - rock.x) * normal[0] + (middle[2] - rock.z) * normal[2] + normal[1] * wide;
      normal = normal.map(part => (part / size) * (away < 0 ? -1 : 1));
      const tall = Math.hypot(...minus(between3(d, c, 0.5), between3(a, b, 0.5))),
        long = Math.hypot(...minus(b, a)),
        rows = Math.round(clamp(tall / 0.34, 2, 5)),
        columns = Math.round(clamp(long / 0.62, 1, 3)),
        facing = normal[0] * SUN[0] + normal[1] * SUN[1] + normal[2] * SUN[2],
        /* the snow round it lights the side in the shade from below */
        lifted = 1 + (W.snow ? 0.9 : 0.4) * (1 - smooth(-0.2, 0.35, facing));
      /* under them one mark over the whole face, a little further in: or the snow behind shows between them */
      const inward = p => [lerp(p[0], rock.x, 0.07), p[1] - 0.03 * high, lerp(p[2], rock.z, 0.07)],
        left = inward(between3(a, d, 0.5)),
        right = inward(between3(b, c, 0.5));
      mark(left, between3(left, right, 0.5), right, tall * 1.1, capped && normal[1] > 0.55 ? SNOW : times(own, 0.9 * lifted), normal, birth, 0.05);
      for (let row = 0; row < rows; row++)
        for (let column = 0; column < columns; column++) {
          const share = (row + between(0.35, 0.65)) / rows,
            from = between3(a, d, share),
            to = between3(b, c, share),
            start = (column - between(0.1, 0.3)) / columns,
            end = (column + 1 + between(0.1, 0.3)) / columns,
            slip = between(-0.12, 0.12) * tall,
            bent = normal.map(part => part + between(-0.16, 0.16)),
            first = between3(from, to, start),
            last = between3(from, to, end);
          first[1] -= slip;
          last[1] += slip;
          let albedo = times(own, between(0.86, 1.18) * lifted);
          if (capped && normal[1] > 0.55) albedo = SNOW;
          else if (sat && normal[1] > 0.3 && R() < 0.5) albedo = mix3(albedo, LICHEN, 0.6);
          mark(
            first, between3(first, last, 0.5), last, (tall / rows) * between(1.35, 1.75), albedo, norm(bent),
            birth + R() * 0.6, 0.35
          );
        }
    };
    for (let side = 0; side < sides; side++) {
      const next = (side + 1) % sides;
      face(foot[side], foot[next], shoulder[next], shoulder[side]);
      face(shoulder[side], shoulder[next], crown, crown);
    }
  }
  /* sees: is the picture that of an eye in the air? One under water sees nothing of what stands above it */
  const seen = sees => (mesh.visible = sees && strokes.n > 0);
  const paint = W => {
    strokes.n = 0;
    if (W.biomeDef.bergs) for (const rock of W.boulders) stone(W, rock);
    if (W.bergs && W.floes) {
      W.bergs.forEach(berg);
      W.floes.forEach(floe);
      brash(W);
    }
    if (W.offing) W.offing.forEach(berg);
    mesh.visible = strokes.n > 0;
    mesh.sync();
    deepStrokes.n = 0;
    if (W.reef && W.reef.sea.roof) {
      /* in the light of the water; the brush takes that from it again for an eye in the air (SUNK) */
      lightReef(1);
      W.bergs.forEach(keel);
      const ways = (W.reef.ways || []).map(way => way.filter((_, i) => i % 8 === 0));
      for (const it of W.floes) underside(it, ways.some(way => way.some(([x, z]) => Math.hypot(x - it.x, z - it.z) < NEAR + it.r)));
      lightReef(0);
    }
    deepMesh.visible = deepStrokes.n > 0;
    deepMesh.sync();
  };
  return {paint, seen};
}
