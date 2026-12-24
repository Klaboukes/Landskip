// THE HOATZIN, a bird that lives on leaves and hardly flies. A few of them sit through the day on a low bough over still
// water, side by side: a heavy brown body on short legs, a thin neck, a head too small for it with a blue face and a ragged
// red-brown crest that never lies down, and a long broad tail, pale at its end, that hangs behind the bough. They look
// about, shift, and now and then one lets its wings hang open to the sun, so that the rust red of its long feathers shows.
// Where they sit is in the world, as with the monkeys over the river (perches in world.js, `low`: a man's height or two over
// the water); proboscis.js paints the bough, fauna.js calls percher for a kind with `plume` in its line. All sizes are in
// shares of the height it has as it sits (def.size), its feet at 0.
import {TAU, lerp, smooth, times, mix3} from '../world/world.js';
import {gustAt} from '../world/wind.js';
import {put} from '../paint/brush.js';
import {lit, SUNH, WIND, cam} from '../paint/paint.js';
import {makeTube, begin, column, core, tint, hash} from './tubes.js';

const PI = Math.PI,
  /* its body, from the root of the tail to the shoulders, and its neck: [along, up, half its height, half its breadth] */
  BODY = [[-0.34, 0.13, 0.05, 0.06], [-0.21, 0.21, 0.145, 0.14], [-0.03, 0.33, 0.2, 0.18], [0.1, 0.48, 0.165, 0.155], [0.14, 0.63, 0.085, 0.085]],
  NECK = [[0.11, 0.54, 0.105, 0.1], [0.16, 0.66, 0.07, 0.068], [0.16, 0.76, 0.053, 0.052], [0.18, 0.86, 0.056, 0.052]],
  body = makeTube(BODY),
  neck = makeTube(NECK);

let layer = null,
  opacity = 1,
  birth = 0,
  seedOf = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  aheadX = 1,
  aheadZ = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0,
  size = 1;
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, push, share) {
  const x = originX + toEyeX * push,
    y = originY + toEyeY * push,
    z = originZ + toEyeZ * push;
  put(
    layer, x + aheadX * along0 - aheadZ * side0, y + up0, z + aheadZ * along0 + aheadX * side0,
    x + aheadX * along1 - aheadZ * side1, y + up1, z + aheadZ * along1 + aheadX * side1,
    x + aheadX * along2 - aheadZ * side2, y + up2, z + aheadZ * along2 + aheadX * side2, width, c1, c2,
    shape, birth, dry, opacity * share, (seedOf + strokeIndex++ * 0.0731) % 1
  );
}
/* the same in shares of its size */
const mark = (a, b, c, width, c1, c2, shape, dry, push, share) =>
  stroke(a[0] * size, a[1] * size, a[2] * size, b[0] * size, b[1] * size, b[2] * size, c[0] * size, c[1] * size, c[2] * size, width * size, c1, c2,
    shape, dry, push, share);
const HAND = {stroke, ink: index => (strokeIndex = index)},
  view = {ahead: 0, over: 0, beside: 1, sunAlong: 0, sunSide: 0},
  detail = {bodyDetail: 0, fineDetail: 0};
const between3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function percher(strokes, baseOpacity, born, animal, def, time) {
  const seed = animal.seed;
  layer = strokes;
  opacity = baseOpacity;
  birth = born;
  seedOf = seed;
  size = def.size * (0.7 + 0.3 * animal.s);
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  originX = animal.x;
  originY = animal.y;
  originZ = animal.z;
  const viewX = cam.x - animal.x,
    viewY = cam.y - animal.y - size * 0.4,
    viewZ = cam.z - animal.z,
    eyeDist = Math.hypot(viewX, viewY, viewZ) || 1,
    screenSize = ((size / eyeDist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    bodyDetail = smooth(0.009, 0.015, screenSize),
    fineDetail = smooth(0.03, 0.055, screenSize);
  toEyeX = (viewX / eyeDist) * size;
  toEyeY = (viewY / eyeDist) * size;
  toEyeZ = (viewZ / eyeDist) * size;
  view.ahead = (aheadX * viewX + aheadZ * viewZ) / eyeDist;
  view.beside = (-aheadZ * viewX + aheadX * viewZ) / eyeDist;
  view.over = viewY / eyeDist;
  view.sunAlong = aheadX * SUNH[0] + aheadZ * SUNH[2];
  view.sunSide = -aheadZ * SUNH[0] + aheadX * SUNH[2];
  detail.bodyDetail = bodyDetail;
  detail.fineDetail = fineDetail;
  const light = lit([1, 1, 1], [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], animal.sv, animal.y + size, 0.95),
    shade = (albedo, factor) => {
      const colour = [albedo[0] * light[0] * factor, albedo[1] * light[1] * factor, albedo[2] * light[2] * factor],
        shrink = Math.min(1, 1.2 / Math.max(...colour, 1e-6));
      return times(colour, shrink);
    },
    {col, neckc, bellyc, flight, crest, face, tip} = def,
    near = Math.sign(view.beside || 1),
    sunward = lerp(0.78, 1.06, 0.5 + 0.5 * near * view.sunSide);
  begin(animal, size, HAND, view, detail, shade);

  /* WHAT IT DOES: it looks to one side and to the other, slowly; and by spells its wings hang open */
  const glance = Math.sin(time * 0.33 + seed * 40) + 0.6 * Math.sin(time * 0.19 + seed * 90),
    turn = 1.05 * smooth(0.2, 1, Math.abs(glance)) * Math.sign(glance) * (animal.asleep ? 0 : 1),
    bob = 0.012 * Math.sin(time * 0.8 + seed * 20),
    open = smooth(0.45, 0.9, Math.sin(time * 0.05 + seed * 70)) * (animal.asleep ? 0 : 1),
    wind = gustAt(WIND, animal.x, animal.z, time) * 0.05,
    sunk = animal.asleep ? 0.16 : 0;
  NECK.forEach(([along, up], k) => {
    neck.along[k] = along + (k > 1 ? bob * (k - 1) : 0);
    neck.up[k] = up - (sunk * k) / 3;
  });
  const cosTurn = Math.cos(turn),
    sinTurn = Math.sin(turn),
    headUp = 0.9 - sunk,
    onHead = (x, y, s = 0) => [0.2 + 2 * bob + x * cosTurn - s * sinTurn, headUp + y, x * sinTurn + s * cosTurn];

  /* THE TAIL: long and broad, behind the bough; its end is pale */
  strokeIndex = 1;
  const root = [-0.3, 0.14, 0],
    end = [-0.66 - wind, -0.5 + 0.02 * Math.sin(time * 0.7 + seed * 9), wind * 0.6];
  for (const fan of [-1, 1, 0]) {
    const aside = fan * 0.11,
      last = [end[0], end[1] + 0.03 * Math.abs(fan), end[2] + aside],
      dark = shade(times(col, fan ? 0.72 : 0.86), sunward);
    mark(root, between3(root, last, 0.5), last, 0.19, dark, times(dark, 0.92), 0, 0.15, 0.002, 1);
    const pale = shade(tip, sunward);
    mark(between3(root, last, 0.86), between3(root, last, 0.95), between3(root, last, 1.03), 0.19, pale, times(pale, 0.95), 0, 0.2, 0.006, bodyDetail);
  }
  /* its feet on the bough */
  const foot = shade([0.12, 0.09, 0.085], 1);
  for (const side of [-1, 1]) mark([-0.03, 0.2, side * 0.07], [0, 0.09, side * 0.07], [0.02, -0.02, side * 0.07], 0.05, foot, foot, 1, 0.2, 0, bodyDetail);

  /* THE BODY: brown above, buff below, the neck streaked buff */
  wing(-near);
  const front = smooth(-0.1, 0.55, view.ahead) /* how much one sees of its breast, and how much of its back */;
  tint(mix3(col, bellyc, 0.2 + 0.5 * front));
  core(body, 0, 2, 4, 1, 20, 0.95);
  tint(mix3(times(col, 1.15), bellyc, 0.12 + 0.88 * front));
  column(body, 0, 2, 4, 24, 1, 0.012, bodyDetail, 1.25, 0);
  tint(neckc);
  core(neck, 0, 1.4, 3, 1, 34, 0.95);
  column(neck, 0, 1.5, 3, 38, 1, 0.016, bodyDetail, 1.2, 0);
  for (let k = 0; k < 6 && fineDetail > 0; k++) {
    const up = lerp(0.36, 0.72, k / 5),
      dark = shade(times(col, 0.8), 1);
    strokeIndex = 46 + k;
    mark([0.13, up + 0.07, near * 0.05], [0.15, up, near * 0.07], [0.13, up - 0.06, near * 0.06], 0.02, dark, dark, 1, 0.3, 0.05, fineDetail * 0.8 * smooth(0.45, 0.8, Math.abs(view.beside)));
  }
  wing(near);
  head();

  /* A WING: folded along the body, or let open, so that the long feathers fan out and down beside the bough. It goes over from
     the one to the other in some seconds, every feather on its own way */
  function wing(side) {
    const tone = side === near ? sunward : 0.7,
      shoulder = [0.09, 0.47, side * 0.13],
      own = 60 + (side > 0 ? 30 : 0);
    strokeIndex = own;
    for (let k = 0; k < 6; k++) {
      const share = k / 5,
        shut = [-0.38 + 0.13 * share, 0.05 + 0.02 * share, side * (0.1 + 0.03 * share)],
        spread = [-0.42 + 0.5 * share, -0.02 + 0.03 * share + 0.03 * Math.sin(time * 0.9 + k), side * (0.42 + 0.34 * share)],
        last = between3(shut, spread, open),
        rust = shade(mix3(flight, col, 0.25 * (k & 1) + 0.35 * (1 - open)), tone * lerp(0.92, 1.05, share)),
        from = between3(shoulder, [-0.06, 0.4, side * 0.15], share);
      mark(from, between3(from, last, 0.5), last, 0.13, rust, times(rust, 0.9), 0, 0.15, 0.02 + 0.002 * k, k < 3 ? 1 : bodyDetail);
    }
    const cover = shade(col, tone),
      pale = shade(mix3(col, tip, 0.55), tone),
      elbow = between3([-0.14, 0.31, side * 0.17], [-0.1, 0.36, side * 0.3], open),
      wrist = between3([-0.3, 0.16, side * 0.13], [-0.12, 0.24, side * 0.46], open);
    mark([0.13, 0.5, side * 0.11], elbow, wrist, 0.27, cover, times(cover, 0.92), 2, 0.2, 0.036, 1);
    /* the pale edges of its coverts: two thin lines along the wing */
    for (let k = 0; k < 5; k++) {
      const at = between3([0.06, 0.45, side * 0.15], between3(elbow, wrist, 0.85), (k + 0.6) / 5),
        drop = 0.035 * (k & 1 ? 1 : -1);
      mark([at[0] + 0.05, at[1] + drop + 0.02, at[2]], [at[0], at[1] + drop - 0.012, at[2]], [at[0] - 0.06, at[1] + drop - 0.055, at[2]], 0.02,
        pale, pale, 1, 0.3, 0.05, fineDetail * 0.85);
    }
  }
  /* THE HEAD: small; the crest stands up from it in ragged spikes, whichever way it looks */
  function head() {
    const skin = shade(face, sunward),
      brown = shade(neckc, sunward);
    strokeIndex = 130;
    for (let k = 0; k < 7; k++) {
      const lean = lerp(-0.25, 0.09, k / 6),
        long = 0.19 + 0.07 * hash(seed, k),
        colour = shade(times(crest, 0.85 + 0.3 * hash(seed, k + 9)), sunward);
      mark(onHead(-0.035 + 0.012 * k, 0.025), onHead(-0.05 + lean * 0.55 - wind * 0.4, 0.05 + long * 0.55), onHead(-0.05 + lean - wind, 0.05 + long * (1 - Math.abs(lean) * 0.5)),
        0.036, colour, times(colour, 0.85), 1, 0.25, 0.02, k < 4 ? 1 : bodyDetail);
    }
    mark(onHead(-0.075, 0.01), onHead(0, 0.02), onHead(0.07, 0), 0.115, brown, brown, 2, 0.15, 0.03, 1);
    mark(onHead(-0.02, 0.012), onHead(0.03, 0.012), onHead(0.075, 0), 0.075, skin, skin, 2, 0.1, 0.045, bodyDetail);
    const bill = shade([0.2, 0.19, 0.2], sunward);
    mark(onHead(0.055, 0.004), onHead(0.1, 0.004), onHead(0.14, -0.022), 0.05, bill, bill, 1, 0.1, 0.04, bodyDetail);
    for (const side of [-1, 1]) {
      const seen = smooth(0, 0.3, side * (view.beside * cosTurn - view.ahead * sinTurn));
      if (seen * fineDetail <= 0) continue;
      const eye = shade([0.5, 0.06, 0.04], 1);
      mark(onHead(0.022, 0.016, side * 0.04), onHead(0.034, 0.018, side * 0.042), onHead(0.046, 0.016, side * 0.04), 0.024, eye, eye, 0, 0, 0.07, seen * fineDetail);
    }
  }
}
