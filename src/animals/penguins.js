// A FEW PENGUINS ON A WARMER SHORE (folk: 'penguin'; the Galápagos, New Zealand, the Cape). ashore.js lays them, some
// two to seven in a place; what each does, and its stroll of a few steps, is that of a colony on the ice (posed and
// strollAt in icefolk.js). There a thousand are seen from afar and each is a handful of leaves. Here the eye comes near
// to one, so it has a body: one closed skin from its feet to its nape (tubes.js), dark behind and white before, a head
// that turns on it with a bill and an eye, two flippers and two feet. All sizes are in shares of its height.
// What tells the kinds apart is a word of the kind: band: the dark horseshoe over a white breast, cheek: the white line
// round the face, each with how broad it is; bare: the colour of the bare skin at the bill; crest: that of a brow which
// hangs behind the eye, streaks: pale lines on the cheek under it; stout: how thick the bill is; eye: the iris.
import {SEA, TAU, lerp, mix3, smooth, times} from '../world/world.js';
import {SPOT} from '../world/icecoast.js';
import {put} from '../paint/brush.js';
import {cam, heightAt, lit, SUNH, DIVED, W} from '../paint/paint.js';
import {layStroll, pose, posed, strollAt} from './icefolk.js';
import {makeTube, begin, tint, strip, column, core, cap, mark, onTube, faces, spot, hash} from './tubes.js';

const PI = Math.PI,
  FULL_LIGHT = [1, 1, 1],
  /* its feet stand on the strokes of the ground, which lie a little over it (m) */
  LIFTED = 0.03,
  /* how many of them stroll, a share */
  STROLLS = 0.3,
  /* how far it steps, in shares of its height */
  STEP = 0.23;

/* THE FORM: knots of [along, up, half its depth, half its breadth]. The body goes up, so the back of a ring lies at 0
   and the breast at PI. The skull and the bill go forward from where the head turns */
const BODY = makeTube([
    [-0.045, 0.035, 0.045, 0.055], [-0.012, 0.13, 0.132, 0.142], [0.006, 0.29, 0.17, 0.18], [0.002, 0.46, 0.164, 0.176],
      [-0.012, 0.62, 0.13, 0.148], [-0.01, 0.74, 0.092, 0.104], [0.002, 0.89, 0.08, 0.082]
  ]),
  SKULL = makeTube([
    [-0.099, -0.014, 0.038, 0.038], [-0.059, 0.009, 0.077, 0.069], [0, 0.014, 0.086, 0.075], [0.052, 0.002, 0.066, 0.054],
      [0.095, -0.009, 0.038, 0.032]
  ]),
  BILL = makeTube([
    [0.075, -0.009, 0.032, 0.025], [0.13, -0.012, 0.025, 0.018], [0.186, -0.019, 0.018, 0.012], [0.228, -0.036, 0.007, 0.006]
  ]),
  rest = tube => ({along: Float64Array.from(tube.along), up: Float64Array.from(tube.up), high: Float64Array.from(tube.high)}),
  BODY_REST = rest(BODY),
  SKULL_REST = rest(SKULL),
  BILL_REST = rest(BILL);

/* A STROKE of it: along, up, to its right, in metres, from where it stands (or where its head turns); push brings it
   toward the eye by that share of its height */
let layer = null,
  opacity = 1,
  birth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  aheadX = 1,
  aheadZ = 0,
  roll = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0;
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, push, share) {
  if (share <= 0.01) return;
  const x = originX + toEyeX * push,
    y = originY + toEyeY * push,
    z = originZ + toEyeZ * push,
    s0 = side0 + up0 * roll,
    s1 = side1 + up1 * roll,
    s2 = side2 + up2 * roll;
  put(
    layer, x + aheadX * along0 - aheadZ * s0, y + up0, z + aheadZ * along0 + aheadX * s0,
    x + aheadX * along1 - aheadZ * s1, y + up1, z + aheadZ * along1 + aheadX * s1,
    x + aheadX * along2 - aheadZ * s2, y + up2, z + aheadZ * along2 + aheadX * s2, width, c1, c2,
    shape, birth, dry, opacity * share, (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}
const HAND = {stroke, ink: index => (strokeIndex = index)},
  view = {ahead: 0, over: 0, beside: 1, sunAlong: 0, sunSide: 0},
  detail = {bodyDetail: 1, fineDetail: 0};

/* a line on the skin of a tube through three places [u, round], faded where the skin turns away from the eye */
function line(tube, from, middle, to, width, colour, own, lift, share, shape = 0) {
  onTube(tube, middle[0], middle[1], 3);
  const seen = share * smooth(-0.05, 0.3, faces());
  if (seen <= 0) return;
  onTube(tube, from[0], from[1], 0);
  onTube(tube, to[0], to[1], 6);
  strokeIndex = own;
  mark(spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], width, colour, colour, shape, 0.12,
    lift, seen);
}
/* which way a frame looks that points to heading: what it sees of the eye and the sun */
function turnFrame(heading, vx, vy, vz, dist) {
  aheadX = Math.cos(heading);
  aheadZ = Math.sin(heading);
  view.ahead = (aheadX * vx + aheadZ * vz) / dist;
  view.beside = (-aheadZ * vx + aheadX * vz) / dist;
  view.over = vy / dist;
  view.sunAlong = aheadX * SUNH[0] + aheadZ * SUNH[2];
  view.sunSide = -aheadZ * SUNH[0] + aheadX * SUNH[2];
}

function penguin(strokes, bird, def, time, screenSize) {
  const size = def.size * bird.s,
    vx = cam.x - bird.x,
    vy = cam.y - bird.y - size * 0.55,
    vz = cam.z - bird.z,
    dist = Math.hypot(vx, vy, vz) || 1;
  layer = strokes;
  strokeSeed = bird.seed;
  originX = bird.x;
  originY = bird.y;
  originZ = bird.z;
  toEyeX = (vx / dist) * size;
  toEyeY = (vy / dist) * size;
  toEyeZ = (vz / dist) * size;
  const limbs = smooth(0.012, 0.022, screenSize),
    body = (detail.bodyDetail = smooth(0.018, 0.034, screenSize)),
    fine = (detail.fineDetail = smooth(0.04, 0.075, screenSize)),
    large = smooth(0.09, 0.16, screenSize),
    light = lit(FULL_LIGHT, [SUNH[0] * 0.4, 0.65, SUNH[2] * 0.4], bird.sun, bird.y + size * 0.5, 0.96),
    shade = (albedo, tone) => {
      const colour = [albedo[0] * light[0] * tone, albedo[1] * light[1] * tone, albedo[2] * light[2] * tone],
        shrink = Math.min(1, 1.15 / Math.max(colour[0], colour[1], colour[2], 1e-6));
      return times(colour, shrink);
    },
    dark = def.col,
    white = def.col2,
    {look, call, bend, preen, shake, beat} = pose,
    tends = Math.abs(preen),
    way = Math.sign(preen),
    go = bird.go || 0,
    step = (bird.walked || 0) / (STEP * size),
    breath = 1 + 0.012 * Math.sin(time * 1.1 + bird.seed * 40);
  turnFrame(bird.h, vx, vy, vz, dist);
  roll = 0.13 * go * Math.sin(step * PI) + 0.06 * shake * Math.sin(time * 26);

  /* the neck goes where the head is: out and down as it bends to the ground, up as it calls, to one side as it preens */
  const headAlong = 0.035 * go + 0.17 * bend - 0.03 * tends + 0.01 * call,
    headUp = 0.045 * call - 0.2 * bend - 0.11 * tends,
    headSide = 0.09 * preen;
  for (let k = 0; k < BODY.n; k++) {
    const goes = smooth(0.4, 0.9, BODY_REST.up[k]);
    BODY.along[k] = BODY_REST.along[k] + headAlong * goes;
    BODY.up[k] = BODY_REST.up[k] + headUp * goes;
    BODY.side[k] = headSide * goes * goes;
    BODY.high[k] = BODY_REST.high[k] * (k > 0 && k < 4 ? breath : 1);
  }
  begin(bird, size, HAND, view, detail, shade);

  /* the tail, a short stiff wedge that all but touches the ground */
  const back = shade(dark, 1.05),
    foot = shade(def.feet, 1);
  strokeIndex = 1;
  mark(-0.1, 0.13, 0, -0.145, 0.075, 0, -0.19, 0.012, 0, 0.075, back, times(back, 0.85), 1, 0.1, -0.01, limbs);
  /* its feet, one before the other as it goes */
  for (const leg of [-1, 1]) {
    const lifts = go * Math.max(0, Math.sin(step * PI + (leg > 0 ? 0 : PI))) * 0.05,
      forth = 0.05 * go * Math.cos(step * PI + (leg > 0 ? 0 : PI));
    strokeIndex = 5 + leg * 2;
    mark(-0.03 + forth, 0.05 + lifts, leg * 0.062, 0.03 + forth, 0.03 + lifts, leg * 0.07, 0.085 + forth, 0.012 + lifts,
      leg * 0.078, 0.062, foot, foot, 0, 0.1, 0.01, limbs);
    for (let toe = -1; toe <= 1; toe++) {
      strokeIndex = 10 + leg * 3 + toe;
      mark(0.05 + forth, 0.022 + lifts, leg * 0.075 + toe * 0.012, 0.09 + forth, 0.014 + lifts, leg * 0.08 + toe * 0.026,
        0.125 + forth, 0.004 + lifts, leg * 0.084 + toe * 0.038, 0.02, foot, times(foot, 0.75), 1, 0.1, 0.014, fine);
    }
  }

  /* THE BODY: dark all round, and the white of the front laid on it */
  tint(dark);
  /* one leaf from the tail to the nape gives it its round hem and its shoulders, and the strips lie on that */
  const half = lerp(BODY.high[2], BODY.broad[2], Math.abs(view.ahead));
  strokeIndex = 20;
  mark(BODY.along[0], 0.0, 0, BODY.along[2], 0.36, 0, BODY.along[5], BODY.up[5] + 0.04, BODY.side[5], half * 2.05, back, back, 2, 0.08,
    -0.02, 1);
  core(BODY, 0.6, 2.8, 5.6, 0.72, 21, 1);
  column(BODY, 0.45, 2.6, 4.6, 24, 1.08, 0, 1, 1.08, 2);
  /* the neck: whole under its strips, which run up into the head and end in points on the shoulders */
  core(BODY, 3.9, 5, 6, 1, 22, 1.05);
  column(BODY, 2.9, 4.7, 6, 30, 1.08, 0.006, 1, 1.2, 2);
  tint(white);
  const WIDE = 1.12, /* how far round it reaches from the middle of the breast, radians */
    TOP = 4.8;
  strip(BODY, 0.1, 2.3, TOP, PI - WIDE, PI + WIDE, 36, 0.98, 0.05, 1, 1.14, 0, 2);
  for (let k = 0; k < 5; k++) {
    /* the middle ones last and highest: the white ends in a round under the throat */
    const at = [-2, 2, -1, 1, 0][k],
      middle = PI + (at * WIDE) / 2.5;
    strip(BODY, 0.22 + 0.12 * Math.abs(at), 2.3, TOP - 0.13 * at * at, middle - WIDE / 3.9, middle + WIDE / 3.9, 40 + k,
      1 - 0.02 * Math.abs(at), 0.053 + 0.002 * k, fine, 1.25, -at * 0.08, 2);
  }
  /* the horseshoe on the breast, and its two legs down the flanks */
  if (def.band) {
    const line1 = shade(dark, 1.15),
      broad = 0.04 * def.band;
    for (const wing of [-1, 1]) {
      line(BODY, [0.9, PI + wing * 0.92], [2.3, PI + wing * 0.84], [3.75, PI + wing * 0.8], broad, line1, 50 + wing, 0.07, limbs);
      line(BODY, [3.6, PI + wing * 0.84], [4.12, PI + wing * 0.62], [4.3, PI - wing * 0.05], broad, line1, 54 + wing, 0.072, limbs);
    }
    /* a few dark dots, each bird its own */
    for (let k = 0; k < 5; k++) {
      const u = lerp(1.4, 3.5, hash(bird.seed, 60 + k)),
        round = PI + 0.55 * (hash(bird.seed, 70 + k) * 2 - 1);
      line(BODY, [u - 0.04, round], [u, round], [u + 0.05, round + 0.03], 0.013, line1, 60 + k, 0.072, large, 2);
    }
  }
  /* the feathers of its back: a few touches of the light on it */
  if (fine > 0) {
    const pale = shade(mix3(dark, white, 0.1), 1.15);
    for (let k = 0; k < 12; k++) {
      const u = 1.1 + 0.31 * k + 0.2 * hash(bird.seed, 80 + k),
        round = (hash(bird.seed, 95 + k) * 2 - 1) * 1.5;
      line(BODY, [u + 0.1, round], [u - 0.25, round * 1.02], [u - 0.6, round * 1.05], 0.014, pale, 70 + k, 0.012, fine * 0.28, 0);
    }
  }

  /* THE FLIPPERS lie along its sides: broad from beside, a thin edge from before. Out as it walks, beating as it calls */
  const flap = beat * (0.5 + 0.5 * Math.sin(time * 9 + bird.seed * 20)),
    held = 0.03 + 0.07 * go + 0.1 * beat + 0.12 * flap + 0.12 * shake,
    flat = Math.abs(view.beside);
  for (const wing of [-1, 1]) {
    const near = smooth(-0.35, 0.35, wing * view.beside),
      lift = lerp(-0.02, 0.066, near),
      colour = shade(dark, lerp(0.85, 1.3, near)),
      broad = lerp(0.05, 0.105, flat),
      tipUp = 0.27 + 0.2 * flap + 0.08 * beat,
      shoulder = 0.13;
    strokeIndex = 90 + wing * 3;
    mark(-0.012 + headAlong * 0.3, 0.665 + headUp * 0.25, wing * shoulder, -0.03, 0.48, wing * (0.178 + held * 0.75), -0.065, tipUp,
      wing * (0.168 + held * 1.9), broad, colour, times(colour, 0.9), 2, 0.1, lift, limbs);
    /* its pale hind edge */
    const edge = shade(mix3(dark, white, 0.26), lerp(0.8, 1.05, near));
    mark(-0.05, 0.56, wing * (0.16 + held * 0.4), -0.068, 0.44, wing * (0.18 + held * 0.9), -0.08, tipUp + 0.03,
      wing * (0.17 + held * 1.85), 0.012, edge, edge, 1, 0.15, lift + 0.004, fine * near * flat * 0.8);
  }

  /* THE HEAD, in a frame of its own: where it turns to, and how it points up or down */
  const turn = bird.h + look + way * tends * 1.75,
    pitch = 1.15 * call - 0.85 * bend - tends * (0.65 + 0.12 * Math.sin(time * 9 + bird.seed * 30)) - 0.04,
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    seatAlong = (0.012 + headAlong) * size,
    seatUp = (0.905 + headUp) * size,
    seatSide = headSide * size + seatUp * roll;
  originX += aheadX * seatAlong - aheadZ * seatSide;
  originY += seatUp;
  originZ += aheadZ * seatAlong + aheadX * seatSide;
  roll = 0;
  turnFrame(turn, vx, vy, vz, dist);
  for (const [tube, form, thick] of [[SKULL, SKULL_REST, 1], [BILL, BILL_REST, def.stout || 1]])
    for (let k = 0; k < tube.n; k++) {
      tube.along[k] = form.along[k] * cosPitch - form.up[k] * sinPitch;
      tube.up[k] = form.along[k] * sinPitch + form.up[k] * cosPitch;
      tube.high[k] = form.high[k] * thick;
    }
  begin(bird, size, HAND, view, detail, shade);
  tint(dark);
  /* one round that holds from every side, and the strokes of the skull over it */
  strokeIndex = 100;
  const crown = shade(dark, 1.08);
  mark(0, 0.081, 0, 0.002, 0.009, 0, 0, -0.07, 0, 0.147, crown, crown, 2, 0.1, -0.01, 1);
  mark(-0.085 * cosPitch, -0.085 * sinPitch, 0, 0, 0.007, 0, 0.08 * cosPitch, 0.08 * sinPitch, 0, 0.145, crown, crown, 2, 0.1, 0, 1);
  column(SKULL, 0.1, 2, 3.9, 104, 1.12, 0.012, body, 1.08, 0);
  cap(SKULL, 2.2, 110, 1.1, 0.012, body);
  tint(def.bill);
  column(BILL, 0, 1.4, 3, 116, 1.1, 0.02, limbs, 1.05, 1);
  cap(BILL, 1, 122, 1, 0.02, limbs);

  /* THE FACE */
  const pale = shade(white, 1);
  for (const side of [-1, 1]) {
    const own = 130 + (side > 0 ? 20 : 0);
    if (def.cheek) {
      const wide = 0.024 * def.cheek;
      /* from the bill over the eye, round the cheek, and to the throat */
      line(SKULL, [3.3, side * 1.0], [2.3, side * 0.72], [1.15, side * 1.15], wide, pale, own, 0.026, body);
      line(SKULL, [1.25, side * 1.0], [0.95, side * 1.75], [1.75, side * 2.35], wide * 1.15, pale, own + 1, 0.026, body);
      line(SKULL, [1.55, side * 2.2], [2.5, side * 2.6], [3.3, side * 3.05], wide * 1.2, pale, own + 2, 0.024, body);
    }
    if (def.bare) {
      const skin = shade(def.bare, 1);
      line(SKULL, [2.75, side * 1.25], [3.3, side * 1.35], [3.95, side * 1.6], 0.026, skin, own + 3, 0.024, body, 2);
    }
    if (def.crest) {
      const yellow = shade(def.crest, 1.05);
      line(SKULL, [3.8, side * 0.95], [2.7, side * 0.8], [1.3, side * 0.95], 0.026, yellow, own + 4, 0.026, body);
      /* behind the eye it hangs free in loose plumes */
      onTube(SKULL, 1.6, side * 0.95, 0);
      onTube(SKULL, 0.6, side * 1.15, 3);
      const plume = body * smooth(-0.35, 0.1, faces());
      for (let k = 0; k < 3; k++) {
        strokeIndex = own + 5 + k;
        mark(spot[0], spot[1], spot[2], spot[3] - 0.012, spot[4] + 0.004 - k * 0.008, spot[5] + side * 0.008,
          spot[3] - 0.055 + k * 0.012, spot[4] - 0.035 - k * 0.018, spot[5] + side * (0.02 + k * 0.004), 0.02 - k * 0.003, yellow,
          yellow, 1, 0.15, 0.024, plume * (k ? fine : 1));
      }
    }
    if (def.streaks)
      for (let k = 0; k < 4; k++)
        line(SKULL, [2.75 - k * 0.1, side * (1.6 + k * 0.17)], [2.3 - k * 0.1, side * (1.62 + k * 0.17)],
          [1.7 - k * 0.1, side * (1.68 + k * 0.17)], 0.008, pale, own + 9 + k, 0.025, fine * 0.75);
    /* the eye, with the light in it */
    const iris = shade(def.eye || [0.24, 0.1, 0.06], 1.1),
      black = shade([0.02, 0.02, 0.022], 1);
    line(SKULL, [2.6, side * 1.27], [2.75, side * 1.27], [2.92, side * 1.27], 0.021, iris, own + 14, 0.03, fine, 2);
    line(SKULL, [2.68, side * 1.27], [2.76, side * 1.27], [2.84, side * 1.27], 0.012, black, own + 15, 0.032, fine, 2);
    line(SKULL, [2.8, side * 1.16], [2.84, side * 1.16], [2.88, side * 1.16], 0.005, pale, own + 16, 0.034, large, 2);
  }
}

/* A GROUP OF THEM. The way one strolls is a straight one of a few metres, where the ground is level and no block lies */
function wayFrom(x, z, own) {
  const from = heightAt(x, z);
  for (let tries = 0; tries < 12; tries++) {
    const angle = hash(own, 70 + tries) * TAU,
      far = lerp(1.6, 4, hash(own, 90 + tries));
    let clear = true;
    for (let k = 1; k <= 8 && clear; k++) {
      const toX = x + (Math.cos(angle) * far * k) / 8,
        toZ = z + (Math.sin(angle) * far * k) / 8,
        high = heightAt(toX, toZ);
      clear = high > SEA + 0.25 && Math.abs(high - from) < 0.12 * far &&
        !W.boulders.some(rock => Math.hypot(rock.x - toX, rock.z - toZ) < rock.s * 0.85 + 0.25);
    }
    if (clear) return [[x, z], [x + Math.cos(angle) * far, z + Math.sin(angle) * far]];
  }
  return null;
}
export function paintPenguins(group, def, time, tools) {
  /* an eye under water sees nothing of those on land */
  if (DIVED) return;
  birth = tools.birth;
  opacity = tools.opacity;
  group.g.hauled.forEach(([x, z, y, h, own], i) => {
    const bird = group.list[i];
    if (!bird) return;
    if (bird.lain !== group.g) {
      Object.assign(bird, {
        x, y: y + LIFTED, z, h, h0: h, seed: own, lain: group.g, s: lerp(0.92, 1.06, hash(own, 3)), what: SPOT.stands, legs: null,
        sx: 1e9, sz: 0, sun: undefined, go: 0, walked: 0
      });
      const way = hash(own, 38) < STROLLS && wayFrom(x, z, own);
      if (way) layStroll(bird, way);
    }
    if (bird.legs) {
      strollAt(bird, time);
      bird.y += LIFTED;
    }
    bird.by = bird.y;
    if (!tools.visible(bird.x, bird.y + def.size * 0.5, bird.z, 420)) return;
    const dist = Math.hypot(cam.x - bird.x, cam.y - bird.y, cam.z - bird.z);
    posed(bird, time);
    tools.mark(bird.x, bird.y, bird.z, def.size, def.size);
    if (bird.legs || bird.sun === undefined || tools.day) bird.sun = bird.sv = tools.shadeAt(bird.x, bird.z);
    if (dist < 90) tools.shadow(bird, def.size * 0.3, def.size);
    penguin(tools.bodyLayer, bird, def, time, (def.size * tools.scale) / dist);
  });
}
