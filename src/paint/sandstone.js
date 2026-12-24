// THE TOWERS, fins and arches of sandstone that world/stacks.js sets on the plain, painted once as a world opens. Each is a
// closed body of faces, so that nothing shines through it and it hides what stands behind; over it go strokes that follow
// the rock: broad ones along each bed, a dark line where a hard bed hangs over a soft one, a light one on its lip, and
// tongues of the brown-black varnish that water has drawn down the walls in thousands of years. A side in the sun is rust,
// one in the shade violet (sandLit in sands.js); one stack throws its shade on the next.
import * as THREE from 'three';
import {SEA, TAU, clamp, fbm, lerp, mix3, mkRng, smooth, times, valueNoise} from '../world/world.js';
import {outAt, skinAt} from '../world/stacks.js';
import {layer, lie, more, put, strokeMat, strokeMesh} from './brush.js';
import {sandLit} from './sands.js';

/* the level the beds are counted from (W.out.base) */
const PLAIN = SEA + 3.7;
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  between3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
  along3 = (p, n, off) => [p[0] + n[0] * off, p[1] + n[1] * off, p[2] + n[2] * off],
  add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  norm = a => {
    const size = Math.hypot(...a) || 1;
    return [a[0] / size, a[1] / size, a[2] / size];
  };
function faceNormal(a, b, c, d, out) {
  const p = minus(c, a),
    q = minus(d, b),
    n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
    size = Math.hypot(...n) || 1,
    sign = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? -1 : 1;
  return n.map(part => (part / size) * sign);
}

/* tools: what paint.js lends: the ground's own material (skin), SUN, startTime and glowOf */
export function makeTowers(COMMON, hang, {glowOf, SUN, startTime, skin, scene}) {
  const strokes = layer(400),
    mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['WORLD', 'RELIT 2']), 6), 7);
  let body = null,
    R = mkRng(1),
    W = null,
    positions, colours, facing, day;
  const between = (a, b) => lerp(a, b, R());

  /* the light on a face, with the shade of the stacks between it and the sun */
  const lightOn = (albedo, point, normal, gain = 1) => {
    const from = along3(point, normal, 2.4),
      open = normal[0] * SUN[0] + normal[1] * SUN[1] + normal[2] * SUN[2] > -0.05 ? W.stacks.sun(...from, SUN) : 0;
    return sandLit(albedo, normal, open, point[1], gain);
  };
  /* THE COLOUR OF THE ROCK: a hard bed is rust, a soft one pale; under it all it goes over broadly from one to another;
     and high up, where the rain runs, it is dark with varnish */
  const rockAt = (bed, point, up) => {
    const ground = W.ground,
      broad = fbm(point[0] * 0.02 + bed.tone * 40, point[2] * 0.02 + point[1] * 0.05, 2),
      own = mix3(mix3(ground.rock2, ground.rock, smooth(0.1, 0.8, bed.hard)), ground.rock3, 0.55 * smooth(0.45, 0.75,
        bed.tone) * (0.5 + broad));
    /* thin layers within the bed, darker and paler, at the same height all the way round */
    const layers = valueNoise(point[1] * 0.75, bed.tone * 90) - 0.5;
    return times(
      mix3(mix3(own, ground.varnish, 0.42 * smooth(0.5, 0.78, broad) * smooth(0.25, 0.8, up)),
        layers > 0 ? ground.rock2 : ground.rock3, Math.abs(layers) * 0.75),
      (0.86 + 0.3 * broad) * (1 + layers * 0.34)
    );
  };
  const quad = (a, b, c, d, normal, colour) => {
    for (const p of [a, b, c, a, c, d]) {
      positions.push(...p);
      colours.push(colour[0], colour[1], colour[2]);
      if (day) facing.push(...normal);
    }
  };
  /* the same with a normal and a colour to each corner: the skin of a tower turns to the light without an edge */
  const turning = (corners, normals, tones) => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      positions.push(...corners[i]);
      colours.push(tones[i][0], tones[i][1], tones[i][2]);
      if (day) facing.push(...normals[i]);
    }
  };
  const mark = (from, middle, to, width, albedo, normal, birth, gain = 1, dry = 0.35, shape = 0, vary = 0.08) => {
    const colour = lightOn(albedo, middle, normal, gain),
      at = put(strokes, ...from, ...middle, ...to, width, times(colour, 1 + (R() - 0.5) * vary), times(colour,
        1 + (R() - 0.5) * vary * 1.8), shape,
        birth, dry, 1, R());
    lie(strokes, at, normal);
    more(strokes, at, 0, 0, 0, glowOf(colour, 0));
  };

  /* the levels of a stack: for every bed its foot, its middle and its top */
  function levels(high, coarse) {
    const rows = [];
    W.stacks.beds.forEach((bed, i) => {
      if (bed.from >= high - 0.6) return;
      const to = Math.min(bed.to, high),
        thick = to - bed.from,
        round = bed.hard > 0.5 ? 0.035 : 0;
      for (const [share, less] of coarse ? [[0.02, round], [0.98, round]] : [[0.02, round * 1.3], [0.5, -round * 0.4], [0.98, round]])
        rows.push({bed, i, height: bed.from + thick * share, less, share});
    });
    return rows;
  }

  function tower(one) {
    const far = Math.hypot(one.x, one.z),
      coarse = far > 400,
      size = coarse ? 9 : 3.4,
      sides = Math.round(clamp((4.4 * (one.long + one.wide) * 0.72) / size, coarse ? 8 : 12, coarse ? 14 : 30)),
      rows = levels(one.high, coarse),
      birth = startTime() + 1.6 + R() * 2.6,
      grid = rows.map(({bed, height, less}) =>
        Array.from({length: sides}, (_, k) => {
          const angle = (k / sides) * TAU,
            place = skinAt(one, height, angle, outAt(one, bed, height, angle) - less);
          /* no bed is as level as a shelf */
          return [place[0], PLAIN + place[1] + (valueNoise(angle * 2.2 + one.shift,
            height * 0.3) - 0.5) * (height > one.high * 0.9 ? 2.4 : 0.7), place[2]];
        })
      ),
      axis = height => [one.x + one.leanX * (height / one.high), PLAIN + height, one.z + one.leanZ * (height / one.high)];
    const normals = [];
    for (let r = 0; r + 1 < rows.length; r++) {
      normals.push([]);
      for (let k = 0; k < sides; k++) {
        const n = (k + 1) % sides,
          [a, b, c, d] = [grid[r][k], grid[r][n], grid[r + 1][n], grid[r + 1][k]],
          middle = between3(between3(a, b, 0.5), between3(d, c, 0.5), 0.5),
          ledge = rows[r].i !== rows[r + 1].i,
          centre = axis(rows[r].height),
          outward = ledge
            ? [0, rows[r + 1].bed.out - rows[r + 1].less > rows[r].bed.out - rows[r].less ? -1 : 1, 0]
            : [middle[0] - centre[0], 0.1, middle[2] - centre[2]],
          normal = faceNormal(a, b, c, d, outward);
        normals[r].push(normal);
        if (ledge)
          quad(a, b, c, d, normal, lightOn(rockAt(rows[r].bed, middle, rows[r].height / one.high), middle, normal, 0.8));
      }
      if (rows[r].i !== rows[r + 1].i) continue;
      const round = normals[r].map((own, k) => norm(add(own, normals[r][(k + sides - 1) % sides]))),
        tones = [r, r + 1].map(row =>
          grid[row].map((place, k) => lightOn(rockAt(rows[r].bed, place, rows[row].height / one.high), place, round[k], 0.93))
        );
      for (let k = 0; k < sides; k++) {
        const n = (k + 1) % sides;
        turning(
          [grid[r][k], grid[r][n], grid[r + 1][n], grid[r + 1][k]], [round[k], round[n], round[n], round[k]],
          [tones[0][k], tones[0][n], tones[1][n], tones[1][k]]
        );
      }
    }
    /* its top: from the last ring to the middle, a little higher */
    const last = grid[grid.length - 1],
      peak = axis(one.high + one.wide * 0.16),
      topBed = rows[rows.length - 1].bed;
    for (let k = 0; k < sides; k++) {
      const a = last[k],
        b = last[(k + 1) % sides],
        normal = faceNormal(a, b, peak, peak, [0, 1, 0]);
      quad(a, b, peak, peak, normal, lightOn(rockAt(topBed, a, 1), a, normal, 0.95));
    }

    /* THE STROKES. Along the beds, each as wide as its bed, over some two faces */
    const span = coarse ? 1.5 : 2;
    const across = (r0, r1, k, reach, share) => {
      /* a place between two rows, k faces round */
      const whole = Math.floor(k),
        part = k - whole,
        i = ((whole % sides) + sides) % sides,
        n = (i + 1) % sides;
      return between3(between3(grid[r0][i], grid[r0][n], part), between3(grid[r1][i], grid[r1][n], part), share);
    };
    /* which way the skin faces k faces round: between the middles of the faces it goes over from one to the next */
    const normalNear = (r, k) => {
      const whole = Math.floor(k - 0.5),
        i = ((whole % sides) + sides) % sides;
      return norm(between3(normals[r][i], normals[r][(i + 1) % sides], k - 0.5 - whole));
    };
    rows.forEach((row, r) => {
      if (row.share > 0.4 && !coarse) return;
      if (coarse && row.share > 0.5) return;
      const top = Math.min(r + (coarse ? 1 : 2), rows.length - 1);
      if (top === r) return;
      const thick = rows[top].height - row.height,
        lanes = coarse ? 1 : Math.max(1, Math.round(thick / 3.2));
      for (let lane = 0; lane < lanes; lane++)
        for (let k = R(); k < sides; k += span * 0.6) {
          const share = (lane + 0.5) / lanes + between(-0.06, 0.06),
            at = u => across(r, top, u, 0, clamp(share + between(-0.05, 0.05), 0.05, 0.95)),
            normal = normalNear(coarse ? r : Math.min(share < 0.5 ? r : r + 1, normals.length - 1), k),
            middle = at(k),
            up = row.height / one.high,
            broad = rockAt(row.bed, middle, up),
            lift = p => along3(p, normal, coarse ? 0.12 : 0.24);
          /* no wall is plumb: here it leans back, there it hangs over. Under a sun that stands high, along a wall that is
             plumb, every stroke had the same light, and the tower was cut wood */
          const slope = between(-0.42, 0.5),
            leans = norm([normal[0], normal[1] + slope, normal[2]]);
          mark(lift(at(k - span * 0.55)), lift(middle), lift(at(k + span * 0.55)), (thick / lanes) * between(1.02, 1.3), broad, leans,
            birth + up * 1.6 + R() * 0.6, between(0.93, 1.07));
        }
      /* a hard bed is broken into blocks: a crack down it, and beside that the edge of the next block, in the light */
      if (!coarse && row.bed.hard > 0.5)
        for (let k = R() * 1.6; k < sides; k += between(0.8, 2.3)) {
          const normal = normalNear(Math.min(r, normals.length - 1), k),
            reach = between(0.62, 0.95),
            from = 0.97,
            wide = between(0.3, 0.8) * clamp(one.high / 26, 0.35, 1),
            crack = (share, aside) => along3(across(r, top, k + aside, 0, clamp(from - reach * share, 0.03, 0.97)), normal, 0.27),
            bend = between(-0.07, 0.07);
          mark(crack(0, 0), crack(0.5, bend), crack(1, bend * 1.5), wide, times(W.ground.varnish, 0.55), normal, birth + 2.2 + R(),
            0.8, 0.4, 1);
          mark(crack(0, 0.13), crack(0.5, 0.13 + bend), crack(0.9, 0.13 + bend), wide * between(0.9, 1.6),
            mix3(rockAt(row.bed, crack(0.5, 0), 0), W.ground.rock2, 0.4), norm([normal[0], 0.55, normal[2]]), birth + 2.3 + R(), 1.08, 0.5, 1);
        }
      /* the lines of its layers, as far as the eye comes near */
      if (!coarse)
        for (let y = between(0.6, 1.6); y < thick - 0.3; y += between(1, 2.4)) {
          const share = y / thick;
          for (let k = R() * 3; k < sides; k += between(1.4, 4)) {
            const normal = normalNear(Math.min(share < 0.5 ? r : r + 1, normals.length - 1), k),
              reach = between(0.6, 1.3),
              at = u => along3(across(r, top, u, 0, clamp(share, 0.04, 0.96)), normal, 0.18);
            mark(at(k - reach), at(k), at(k + reach), between(0.14, 0.42), times(rockAt(row.bed, at(k), 0.4),
              between(0.5, 0.74)), normal, birth + 2 + R(), 0.92, 0.5, 1);
          }
        }
      /* where a hard bed lies on a soft one: its shade under it, and the light on its lip */
      if (row.bed.hard > 0.5 && r > 0 && row.height > 1.5)
        for (let k = R() * 2; k < sides; k += coarse ? 2 : between(1.6, 2.6)) {
          const normal = normalNear(r, k),
            low = u => along3(across(r - 1, r, u, 0, 0.55), normal, 0.2);
          mark(low(k - 0.95), low(k), low(k + 0.95), coarse ? 1.7 : between(0.7, 1.3), times(W.ground.varnish, 0.62),
            normal, birth + 2 + R(), 0.8, 0.45, 1);
        }
      if (row.bed.hard > 0.5 && top < rows.length - 1)
        for (let k = R() * 2; k < sides; k += coarse ? 2.4 : between(2, 4.4)) {
          const side = normalNear(r, k),
            normal = [side[0] * 0.7, 0.71, side[2] * 0.7],
            lip = u => along3(across(top - 1, top, u, 0, 0.96), side, 0.22);
          mark(lip(k - 0.9), lip(k), lip(k + 0.9), coarse ? 1.5 : between(0.5, 1), mix3(rockAt(row.bed, lip(k), 0),
            W.ground.rock2, 0.45), normal,
            birth + 2 + R(), 1.08, 0.5, 1);
        }
    });
    /* tongues of varnish from a ledge down over the beds under it, and the joints that part the wall in pillars */
    const down = (k, r0, r1, width, albedo, gain, shape) => {
      /* bed by bed: a single stroke over a ledge would hang in the air before the soft bed under it */
      for (let top = r0; top > r1; ) {
        let foot = top;
        while (foot > r1 && rows[foot - 1].i === rows[top].i) foot--;
        if (foot < top) {
          const mid = Math.round((top + foot) / 2),
            normal = normalNear(Math.min(mid, normals.length - 1), k),
            at = r => along3(across(r, r, k + between(-0.12, 0.12), 0, 0), normal, 0.3);
          mark(at(top), between3(at(top), at(foot), 0.5).map((v, i) => lerp(v, at(mid)[i], foot + 1 < top ? 1 : 0)), at(foot), width, albedo,
            normal, birth + 2.4 + R(), gain, 0.55, shape, 0.14);
        }
        top = foot - 1;
      }
    };
    const tongues = Math.round(sides * (coarse ? 0.5 : 1.3) * clamp(one.high / 40, 0.4, 1.4));
    for (let i = 0; i < tongues; i++) {
      const r0 = Math.floor(between(0.35, 1) * (rows.length - 1)),
        r1 = Math.max(r0 - 2 - Math.floor(R() * (coarse ? 4 : 7)), 0);
      if (r0 - r1 < 2) continue;
      down(R() * sides, r0, r1, between(0.6, 1.9) * (coarse ? 2 : 1), mix3(W.ground.varnish, W.ground.rock, between(0, 0.45)), 0.94, 2);
    }
    for (let j = 0; j < one.joints; j++)
      for (const half of [0, 1]) {
        const angle = ((j + half * 0) * TAU) / one.joints - (2 * one.shift) / one.joints + half * TAU * 0.5,
          k = (((angle / TAU) % 1) + 1) * sides,
          r1 = Math.floor(rows.length * between(0, 0.4)),
          r0 = Math.min(r1 + Math.floor(rows.length * between(0.3, 0.6)), rows.length - 1);
        if (r0 - r1 > 1) down(k, r0, r1, (coarse ? 1.8 : 0.9) * between(0.8, 1.4), times(W.ground.varnish, 0.7), 0.8, 1);
      }
  }

  /* THE SPAN of an arch, between its legs: the same beds go on through it, and it is cut out under them in a round */
  function span(one) {
    const COLUMNS = 14,
      far = Math.hypot(one.x, one.z) > 400,
      birth = startTime() + 2.4 + R() * 2,
      rows = levels(one.high, far),
      under = u => {
        const t = clamp(Math.abs(u) / one.gap, 0, 1);
        return one.spring + (one.rise - one.spring) * Math.sqrt(1 - t * t) + (valueNoise(u * 0.4 + one.shift,
          3.5) - 0.5) * 0.9 - (Math.abs(u) > one.gap ? 40 : 0);
      },
      lip = u => (valueNoise(u * 0.16 + one.shift, 9.5) - 0.5) * 3.4 - 1.4 * Math.exp(-(u * u) / (one.gap * one.gap * 0.5)),
      place = (u, height, side, out) => {
        const aside = side * one.wide * (1 + out + 0.16 * (valueNoise(u * 0.3 + one.shift, height * 0.12 + side * 7) - 0.5));
        return [one.x + u * one.cos - aside * one.sin, PLAIN + height, one.z + u * one.sin + aside * one.cos];
      },
      uAt = i => lerp(-one.reach, one.reach, i / COLUMNS);
    for (const side of [1, -1]) {
      const out = [-one.sin * side, 0, one.cos * side];
      for (let r = 0; r + 1 < rows.length; r++)
        for (let i = 0; i < COLUMNS; i++) {
          const u0 = uAt(i),
            u1 = uAt(i + 1),
            highAt = (row, u) => {
              const share = row === rows.length - 1 ? 1 : rows[row].height > one.high - 5 ? 0.6 : 0,
                raw = rows[row].height + share * lip(u);
              return Math.max(raw, under(u));
            },
            h = [highAt(r, u0), highAt(r, u1), highAt(r + 1, u1), highAt(r + 1, u0)];
          if (h[2] - h[1] < 0.05 && h[3] - h[0] < 0.05) continue;
          const {bed, less} = rows[r],
            next = rows[r + 1],
            corners = [
              place(u0, h[0], side, bed.out - less), place(u1, h[1], side, bed.out - less), place(u1, h[2], side, next.bed.out - next.less),
              place(u0, h[3], side, next.bed.out - next.less)
            ],
            middle = between3(between3(corners[0], corners[1], 0.5), between3(corners[3], corners[2], 0.5), 0.5),
            ledge = rows[r].i !== next.i,
            normal = faceNormal(...corners, ledge ? [0, next.bed.out > bed.out ? -1 : 1, 0] : out),
            albedo = rockAt(bed, middle, rows[r].height / one.high);
          quad(...corners, normal, lightOn(albedo, middle, normal, 0.93));
          if (ledge || i % 1) continue;
          const left = between3(corners[0], corners[3], 0.5),
            right = between3(corners[1], corners[2], 0.5),
            lift = p => along3(p, normal, 0.14);
          mark(lift(between3(left, right, -0.3)), lift(middle), lift(between3(left, right, 1.3)),
            Math.max((h[3] - h[0] + h[2] - h[1]) / 2, 0.5) * 1.25, albedo,
            normal, birth + R(), between(0.94, 1.07), 0.3);
          if (rows[r].share < 0.1 && bed.hard > 0.5 && h[0] > under(u0) + 0.3)
            mark(lift(corners[0]), lift(between3(corners[0], corners[1], 0.5)), lift(corners[1]), between(0.6, 1.1),
              times(W.ground.varnish, 0.62), normal,
              birth + 1 + R(), 0.8, 0.45, 1);
          if (!far)
            for (let line = 0, deep = (h[3] - h[0] + h[2] - h[1]) / 2; line < deep / 1.7; line++) {
              const share = R(),
                a = between3(corners[0], corners[3], share),
                b = between3(corners[1], corners[2], share);
              mark(lift(between3(a, b, -0.25)), lift(between3(a, b, 0.5)), lift(between3(a, b, 1.25)), between(0.14,
                0.4), times(rockAt(bed, a, 0.4), between(0.5, 0.74)),
                normal, birth + 1.4 + R(), 0.92, 0.5, 1);
            }
          if (R() < 0.16)
            mark(lift(between3(corners[3], corners[2], 0.4)), lift(middle), lift(along3(middle, [0, -1, 0], between(2,
              5))), between(0.7, 1.6),
              mix3(W.ground.varnish, W.ground.rock, 0.3), normal, birth + 1.4 + R(), 0.95, 0.5, 2);
        }
    }
    /* its underside and its top */
    for (let i = 0; i < COLUMNS; i++) {
      const u0 = uAt(i),
        u1 = uAt(i + 1);
      if (Math.abs(u0) <= one.gap * 1.02 || Math.abs(u1) <= one.gap * 1.02) {
        const clip = u => under(clamp(u, -one.gap, one.gap)),
          corners = [place(u0, clip(u0), 1, 0.02), place(u1, clip(u1), 1, 0.02), place(u1, clip(u1), -1, 0.02),
            place(u0, clip(u0), -1, 0.02)],
          middle = between3(corners[0], corners[2], 0.5),
          normal = faceNormal(...corners, [one.x - middle[0], -3, one.z - middle[2]]),
          albedo = times(rockAt(W.stacks.beds[1], middle, 0.3), 0.92);
        quad(...corners, normal, lightOn(albedo, middle, normal, 0.86));
        for (const t of [0.2, 0.5, 0.8]) {
          const a = between3(corners[0], corners[3], t),
            b = between3(corners[1], corners[2], t);
          mark(between3(a, b, -0.15), between3(a, b, 0.5), between3(a, b, 1.15), one.wide * 0.9, albedo, normal,
            birth + R(), between(0.8, 0.92), 0.3);
        }
      }
      const top = rows.length - 1,
        out = rows[top].bed.out,
        up = u => rows[top].height + lip(u),
        roof = [place(u0, up(u0), 1, out), place(u1, up(u1), 1, out), place(u1, up(u1), -1, out), place(u0, up(u0), -1, out)],
        normal = faceNormal(...roof, [0, 1, 0]),
        middle = between3(roof[0], roof[2], 0.5);
      quad(...roof, normal, lightOn(rockAt(rows[top].bed, middle, 1), middle, normal, 0.95));
    }
  }

  function paint(world, isDay) {
    if (body) {
      scene.remove(body);
      body.geometry.dispose();
      body = null;
    }
    strokes.n = 0;
    mesh.visible = !!world.stacks;
    if (!world.stacks) return mesh.sync();
    W = world;
    day = isDay;
    R = mkRng(W.seed * 53 + 19);
    [positions, colours, facing] = [[], [], []];
    W.stacks.bodies.forEach(tower);
    W.stacks.spans.forEach(span);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colours), 3));
    if (day) geometry.setAttribute('facing', new THREE.BufferAttribute(new Float32Array(facing), 3));
    body = hang(new THREE.Mesh(geometry, skin()), 3);
    mesh.sync();
  }
  return {paint, strokes};
}
