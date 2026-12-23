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
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  between3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* tools: what paint.js lends: lit, glowOf, SUN, startTime (a function: when this world began to be painted) */
export function makeBergs(COMMON, hang, {lit, glowOf, SUN, startTime}) {
  const strokes = layer(12000),
    mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['WORLD', 'RELIT 2']), 8), 7);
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
      wall = it.blue ? OLD : ICE;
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
  function floe(it) {
    R = mkRng(it.own);
    const rows = Math.round(clamp(it.r * 1.7, 2, 13)),
      sides = Math.round(clamp(5 + it.r, 6, 13)),
      cosT = Math.cos(it.turn),
      sinT = Math.sin(it.turn),
      birth = startTime() + 2.5 + R() * 3,
      y = SEA + it.thick,
      at = (along, across, height) => [it.x + cosT * along - sinT * across, height, it.z + sinT * along + cosT * across];
    const edge = Array.from({length: sides}, () => it.r * between(0.84, 1.06)),
      corner = (side, grow, height) => {
        const angle = ((side % sides) / sides) * TAU,
          radius = edge[side % sides] * grow;
        return at(Math.cos(angle) * radius, Math.sin(angle) * radius, height);
      };
    /* the wet slush it lies in, its edge, and the snow on it */
    for (let side = 0; side < sides; side++) {
      const from = corner(side, 1.06, SEA + 0.035),
        to = corner(side + 1, 1.06, SEA + 0.035);
      mark(from, between3(from, to, 0.5), to, it.r * 0.22 + 0.18, times(FOOT, 1.15), UP, birth, 0.4);
    }
    for (let side = 0; side < sides; side++) {
      const from = corner(side, 1, SEA + it.thick * 0.5),
        to = corner(side + 1, 1, SEA + it.thick * 0.5),
        middle = between3(from, to, 0.5),
        far = Math.hypot(middle[0] - it.x, middle[2] - it.z) || 1;
      mark(
        from, middle, to, it.thick * 1.5, ICE, [(middle[0] - it.x) / far, 0, (middle[2] - it.z) / far], birth + 0.2,
        0.15
      );
    }
    mark(
      at(-it.r * 0.8, 0, y - 0.05), at(0, 0, y - 0.05), at(it.r * 0.8, 0, y - 0.05), it.r * 1.5, SNOW, UP, birth + 0.3,
      0
    );
    for (let row = 0; row < rows; row++) {
      const across = (((row + 0.5) / rows) * 2 - 1) * it.r * 0.94,
        half = Math.sqrt(Math.max(it.r ** 2 - across ** 2, 0)) * between(0.8, 1.02);
      mark(
        at(-half, across, y), at(0, across + between(-0.1, 0.1) * it.r, y + 0.03), at(half, across, y),
        ((it.r * 2) / rows) * 1.75, mix3(SNOW, ICE, R() * 0.3), UP, birth + 0.4 + R() * 0.4, 0.22
      );
    }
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
    const face = (a, b, c, d, rows) => {
      let normal = cross(minus(c, a), minus(d, b));
      const size = Math.hypot(...normal) || 1,
        middle = between3(between3(a, b, 0.5), between3(d, c, 0.5), 0.5),
        away = (middle[0] - rock.x) * normal[0] + (middle[2] - rock.z) * normal[2] + normal[1] * wide;
      normal = normal.map(part => (part / size) * (away < 0 ? -1 : 1));
      const tall = Math.hypot(...minus(between3(d, c, 0.5), between3(a, b, 0.5)));
      for (let row = 0; row < rows; row++) {
        const share = (row + 0.5) / rows,
          from = between3(a, d, share),
          to = between3(b, c, share);
        let albedo = times(own, between(0.85, 1.2));
        if (capped && normal[1] > 0.55) albedo = SNOW;
        else if (sat && normal[1] > 0.3 && R() < 0.5) albedo = mix3(albedo, LICHEN, 0.6);
        mark(
          between3(from, to, -0.08), between3(from, to, 0.5), between3(from, to, 1.08), (tall / rows) * 1.6, albedo,
          normal, birth + R() * 0.6
        );
      }
    };
    for (let side = 0; side < sides; side++) {
      const next = (side + 1) % sides;
      face(foot[side], foot[next], shoulder[next], shoulder[side], 2);
      face(shoulder[side], shoulder[next], crown, crown, 1);
    }
  }
  return W => {
    strokes.n = 0;
    if (W.biomeDef.bergs) for (const rock of W.boulders) stone(W, rock);
    if (W.bergs && W.floes) {
      W.bergs.forEach(berg);
      W.floes.forEach(floe);
      brash(W);
    }
    mesh.visible = strokes.n > 0;
    mesh.sync();
  };
}
