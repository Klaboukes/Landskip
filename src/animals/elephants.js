// The elephant. It has no coat and no marks: what one sees of it is one heavy closed mass, a skull that runs on into
// the trunk, and two ears like sails. So it is painted as TUBES: a line through the middle of a part, and how high and
// how broad the part is at each place along it. Barrel, legs, skull and trunk are such tubes, and strokes lie along
// them, each as wide as the eye has its place: nothing stands out over the outline, and there is no gap to see through.
// The light comes from the way each patch of skin faces, so the parts are round from every side.
// An ear is a sheet: it hangs from a hinge down the side of the skull and lies back over the neck and the shoulder.
// All sizes are in shares of the height at the shoulder. beasts.js folds the legs and says where the skull is.
import {lerp, smooth, times, mix3} from '../world/world.js';
import {drift, spells, swishOf} from './supple.js';
import {
  begin, column, core, fill, hash, lightOf, makeTube, mark, onTube, spot, strip, through, tint
} from './tubes.js';

const PI = Math.PI;

/* THE BARREL, from the root of the tail to the neck. An African elephant is high at the shoulder, hollow behind it,
   high again over the hips, and falls away to the tail; its belly comes down toward the hind legs */
const BARREL = [
    [-0.53, 0.66, 0.06, 0.05], [-0.49, 0.665, 0.15, 0.14], [-0.39, 0.68, 0.25, 0.22], [-0.2, 0.675, 0.292, 0.262],
    [0, 0.66, 0.287, 0.275], [0.2, 0.68, 0.292, 0.255], [0.36, 0.71, 0.29, 0.205], [0.5, 0.745, 0.24, 0.16],
    [0.62, 0.79, 0.18, 0.13]
  ],
  /* the skull, from the poll (0, 0) as the head is carried: the crown, the brow, the face, and a little way
     down the trunk, so that the one runs on into the other */
  SKULL = [
    [0.02, -0.055, 0.13, 0.115], [0.095, -0.055, 0.172, 0.15], [0.175, -0.1, 0.175, 0.152], [0.235, -0.2, 0.135, 0.125],
    [0.268, -0.32, 0.088, 0.086], [0.298, -0.46, 0.06, 0.058]
  ],
  /* the jaw, under it, from the throat to the point of the lip */
  JAW = [[-0.06, -0.12, 0.15, 0.12], [0.07, -0.2, 0.125, 0.11], [0.15, -0.3, 0.08, 0.07], [0.225, -0.42, 0.02, 0.025]],
  TRUNK_HIGH = [0.1, 0.074, 0.054, 0.041, 0.032, 0.024, 0.016],
  /* the rim of an ear, from the top of its hinge round to the foot of it: back from the hinge, and up from the poll */
  EAR_RIM = [
    [0, 0.075], [0.1, 0.095], [0.22, 0.07], [0.315, 0], [0.34, -0.1], [0.3, -0.24], [0.215, -0.37], [0.115, -0.47],
    [0.04, -0.44], [0, -0.3]
  ];
const barrel = makeTube(BARREL),
  skull = makeTube(SKULL),
  jaw = makeTube(JAW),
  trunk = makeTube(TRUNK_HIGH.map(high => [0, 0, high, high * 0.95])),
  thigh = makeTube([[0, 0, 0.12, 0.09], [0, 0, 0.18, 0.13], [0, 0, 0.125, 0.11], [0, 0, 0.083, 0.083],
    [0, 0, 0.078, 0.08], [0, 0, 0.09, 0.09]]),
  foreleg = makeTube([[0, 0, 0.15, 0.09], [0, 0, 0.125, 0.105], [0, 0, 0.1, 0.095], [0, 0, 0.078, 0.082],
    [0, 0, 0.074, 0.078], [0, 0, 0.088, 0.088]]);

/* THE TRUNK keeps its length and bends along it. Its way at a place t from the root (0) to the tip (1), as an angle
   from straight down, forward of it: it leaves the face as the face runs (face), hangs, and its end curls forward
   (curl); to the mouth it rolls up under itself until the tip is between the lips (toMouth 1). To the leaves of a tree it
   swings out before the face and up (raised: the angle its end has then, past PI / 2 is up) */
const TRUNK_LONG = 0.67,
  TRUNK_STEPS = 24;
const trunkWay = (t, face, curl, toMouth) =>
  lerp(face * (1 - smooth(0, 0.4, t)) + curl * smooth(0.3, 1, t), face - 3.9 * smooth(0.35, 0.95, t), toMouth);
const raisedWay = (t, face, raised) => lerp(face, raised, smooth(0, 0.55, t));
/* the angle with which the raised tip is just so far above the root (rise): halved nine times, as the curl below */
function raiseFor(face, rise) {
  let low = 0,
    high = 2.9;
  for (let n = 0; n < 9; n++) {
    const raised = (low + high) / 2;
    let up = 0;
    for (let i = 0; i < TRUNK_STEPS; i++)
      up -= (Math.cos(raisedWay((i + 0.5) / TRUNK_STEPS, face, raised)) * TRUNK_LONG) / TRUNK_STEPS;
    if (up < rise) low = raised;
    else high = raised;
  }
  return (low + high) / 2;
}
/* the curl with which the hanging tip is just so far below the root (drop): half as much and half again, until it fits
   */
function curlFor(face, drop) {
  let low = 0,
    high = 1.7;
  for (let n = 0; n < 9; n++) {
    const curl = (low + high) / 2;
    let down = 0;
    for (let i = 0; i < TRUNK_STEPS; i++)
      down += (Math.cos(trunkWay((i + 0.5) / TRUNK_STEPS, face, curl, 0)) * TRUNK_LONG) / TRUNK_STEPS;
    if (down > drop) low = curl;
    else high = curl;
  }
  return (low + high) / 2;
}

/* one elephant. hand, view and detail as for hides.js (view.sunAlong, view.sunSide: the sun as the animal has it);
   parts: the poll (pollAlong, pollUp), how far the face is tilted from how it is carried (tilt), where
   the ground is under it (ground), how far its head is down to feed (graze), how far it is feeding at a tree (browse) and
   how high the leaves are there (leaf), and how far it lies (lying) */
export function elephant(animal, def, build, size, time, hand, view, detail, shade, parts) {
  const {ink, legAlong, legUp, legSide, footAlong, footUp, footSide} = hand,
    {bodyDetail, midDetail, fineDetail, largeDetail} = detail,
    {pollAlong, pollUp, tilt, ground, graze, browse, leaf, lying} = parts,
    {ahead: eyeAlong, over: eyeUp, beside: eyeSide} = view,
    seed = animal.seed,
    skin = mix3(def.coat, def.coat2, 0.45),
    grown = smooth(0.6, 0.95, animal.s || 1),
    tiltCos = Math.cos(tilt),
    tiltSin = Math.sin(tilt);
  begin(animal, size, hand, view, detail, shade);
  tint(skin);
  const endOn = Math.abs(eyeAlong) / (Math.hypot(eyeAlong, eyeSide) || 1),
    /* seen from before or behind the strokes along the barrel are slivers: there hoops over its back give the outline
       */
    hooped = smooth(0.8, 0.95, endOn);

  /* THE BARREL. Its fore end goes with the head, so that the neck is never torn from it */
  const headAlong = pollAlong - parts.restAlong,
    headUp = pollUp - parts.restUp;
  for (let i = 6; i < barrel.n; i++) {
    const follow = [0.12, 0.5, 0.95][i - 6];
    barrel.along[i] = BARREL[i][0] + headAlong * follow;
    barrel.up[i] = BARREL[i][1] + headUp * follow;
  }
  fill(-0.3, 0.68, 0.2, 0.25, 0.2, 20, 0.84);
  fill(0, 0.665, 0.3, 0.255, 0.24, 21, 0.84);
  fill(0.28, 0.7, 0.2, 0.26, 0.2, 22, 0.84);
  fill(0.46 + headAlong * 0.4, 0.74 + headUp * 0.4, 0.14, 0.22, 0.15, 23, 0.84);
  /* each from its loaded end; where the first runs dry the second lies over it, and the ear over the end of that */
  core(barrel, 0.9, 3, 5.6, 1.3, 24, 0.86);
  core(barrel, 2.6, 4.6, 6.6, 1.15, 25, 0.86);
  const ROUND = 8;
  for (let m = 0; m < 4; m++) {
    const [u0, u1, u2] = [[0, 1.5, 3.2], [2.2, 3.4, 4.7], [3.9, 5, 6.2], [5.3, 6.5, 8]][m];
    for (let r = 0; r < ROUND; r++) {
      const uneven = (hash(seed, m * 17 + r) - 0.5) * 0.35,
        step = (2 * PI) / ROUND,
        /* each row begins between two of the row before it, and slants as the folds of the skin do */
        first = (r - 0.5 + 0.5 * (m & 1)) * step;
      strip(
        barrel, Math.max(0, u0 + uneven), u1, u2 + uneven, first, first + step, 30 + m * ROUND + r, 1, 0.01 + 0.002 * m,
        bodyDetail, m ? 1.55 : 1.3, (first > PI || first < -0.01 ? 0.16 : -0.16) * (m === 3 ? 0 : 1)
      );
    }
  }
  if (hooped > 0)
    for (let k = 0; k < 3; k++) {
      const u = eyeAlong > 0 ? [4.4, 5.3, 6.1][k] : [3.4, 2.6, 1.7][k],
        band = 0.13;
      for (let s = -1; s <= 1; s += 2) {
        onTube(barrel, u, 0, 0);
        const light = lightOf(eyeAlong * 0.5, 0.75, s * 0.4) * (0.94 + 0.03 * k);
        onTube(barrel, u, s * 0.85, 3);
        onTube(barrel, u, s * 1.9, 6);
        const inUp = band * 0.42;
        ink(74 + k * 2 + (s + 1) / 2);
        mark(
          spot[0], spot[1] - inUp, -s * 0.02, spot[3], spot[4] - inUp * 0.7, spot[5] - s * inUp * 0.7, spot[6], spot[7],
          spot[8] - s * inUp, band, shade(skin, light), shade(skin, light * 0.84), 0, 0.12, 0.012, bodyDetail * hooped
        );
      }
    }

  /* THE LEGS: pillars, broad where they come out of the body, a little thinner at the knee and broad again at the foot.
     Those of the far side stand in the shade of the body */
  for (let i = 0; i < 4; i++) {
    const isFore = i & 1,
      tube = isFore ? foreleg : thigh,
      base = i * 5,
      own = i < 2 ? -1 : 1,
      near = smooth(-0.35, 0.35, own * eyeSide),
      tone = lerp(0.74, 0.97, near),
      joint = (k, a, b, t) => {
        tube.along[k] = lerp(legAlong[a], legAlong[b], t) / size;
        tube.up[k] = lerp(legUp[a], legUp[b], t) / size;
        tube.side[k] = lerp(legSide[a], legSide[b], t) / size;
      };
    if (isFore) {
      joint(1, base + 2, base + 3, 0);
      joint(2, base + 2, base + 3, 0.5);
      joint(3, base + 3, base + 4, 0);
      joint(4, base + 3, base + 4, 0.65);
      tube.along[0] = lerp(0.3, tube.along[1], 0.3);
      tube.up[0] = 0.66;
    } else {
      joint(1, base, base + 1, 0.55);
      joint(2, base + 1, base + 2, 0.35);
      joint(3, base + 2, base + 3, 0);
      joint(4, base + 2, base + 3, 0.65);
      tube.along[0] = lerp(-0.34, tube.along[1], 0.2);
      tube.up[0] = 0.8;
    }
    tube.side[0] = own * (isFore ? 0.115 : 0.1);
    tube.along[5] = footAlong[i] / size + 0.012;
    tube.up[5] = footUp[i] / size + 0.004;
    tube.side[5] = footSide[i] / size;
    const at = 90 + i * 24;
    /* the shank from the foot up, for a stroke is whole where it begins and runs dry where it ends */
    column(tube, 5, 3.6, 1.8, at, tone * 0.96, 0.016, bodyDetail, 1.3, 0);
    column(tube, 0, 1.3, 3.5, at + 4, tone, 0.022, bodyDetail, 1.6, 1);
    if (midDetail <= 0) continue;
    /* the nails, round the front of the foot, on the side the eye is on */
    const nail = shade([0.5, 0.46, 0.4], tone * 0.95);
    for (let k = -1; k <= 1; k++) {
      const turnOut = own * 0.25 + k * 0.72,
        out = Math.cos(turnOut),
        beside = Math.sin(turnOut);
      ink(at + 12 + k);
      mark(
        tube.along[5] + out * 0.083, tube.up[5] + 0.036, tube.side[5] + beside * 0.085, tube.along[5] + out * 0.088,
        tube.up[5] + 0.022, tube.side[5] + beside * 0.09, tube.along[5] + out * 0.09, tube.up[5] + 0.006,
        tube.side[5] + beside * 0.092, 0.026, nail, nail, 3, 0.2, 0.03,
        midDetail * smooth(0.05, 0.4, out * eyeAlong + beside * eyeSide)
      );
    }
    /* the folds at the knee */
    const acrossAlong = eyeSide / (Math.hypot(eyeAlong, eyeSide) || 1),
      acrossOut = -eyeAlong / (Math.hypot(eyeAlong, eyeSide) || 1),
      fold = shade(skin, tone * 0.66);
    for (let k = 0; fineDetail > 0 && k < 3; k++) {
      const u = 2.75 + k * 0.28,
        half = through(tube.high, tube.n, u) * lerp(0.5, 0.75, hash(seed, at + k)),
        x = through(tube.along, tube.n, u),
        y = through(tube.up, tube.n, u),
        z = through(tube.side, tube.n, u);
      ink(at + 16 + k);
      mark(
        x - half * acrossAlong, y + 0.004, z - half * acrossOut, x, y - 0.008, z, x + half * acrossAlong, y + 0.004,
        z + half * acrossOut, 0.009, fold, fold, 2, 0.35, 0.1, fineDetail * 0.6 * near
      );
    }
  }

  /* THE TAIL: from under the hips down to the hocks, a thin rope with a brush of bristles */
  {
    const swing = swishOf(time, animal) * 0.045,
      tipSwing = swishOf(time, animal, 0.25) * 0.045,
      floor = up => Math.max(up, lerp(-1, ground + 0.03, lying)),
      back = -0.575 - 0.12 * lying,
      colour = shade(skin, 0.8),
      dark = shade(times(skin, 0.4), 0.9);
    ink(190);
    mark(
      -0.52, 0.8, 0, back - 0.02, floor(0.63), swing * 0.5, back, floor(0.38), tipSwing * 1.6, 0.036, colour, colour, 0,
      0.2, 0.012, bodyDetail
    );
    mark(
      back, floor(0.45), tipSwing * 1.25, back, floor(0.38), tipSwing * 1.6, back + 0.006, floor(0.28),
      tipSwing * 1.9, 0.042,
      dark, dark, 1, 0.4, 0.014, bodyDetail
    );
  }

  /* THE HEAD, one tube from the crown down the face and on into the trunk: a place on it, tilted as the head is */
  const headA = (x, y) => pollAlong + x * tiltCos - y * tiltSin,
    headU = (x, y) => pollUp + x * tiltSin + y * tiltCos;
  for (let k = 0; k < skull.n; k++) {
    skull.along[k] = headA(SKULL[k][0], SKULL[k][1]);
    skull.up[k] = headU(SKULL[k][0], SKULL[k][1]);
  }
  fill(headA(0.14, -0.1), headU(0.14, -0.1), 0.12, 0.17, 0.12, 200, 0.9);
  core(skull, 0.4, 1.6, 2.9, 0.86, 198, 0.92);
  core(skull, 2.4, 3.4, 4.6, 0.86, 199, 0.92);
  for (let m = 0; m < 3; m++) {
    /* the face and the crown first, in whole strokes; those of the third row run to points over where the two meet */
    const [u0, u1, u2] = [[1.1, 2.8, 5], [0, 1, 2.3], [1.2, 2.4, 3.9]][m];
    for (let r = 0; r < 8; r++)
      strip(
        skull, u0, u1, u2, (r - 0.5 * (m & 1)) * (PI / 4), (r + 1 - 0.5 * (m & 1)) * (PI / 4), 320 + m * 8 + r, 1.04,
        0.022 + 0.005 * m, bodyDetail, [1.4, 1.35, 1.75][m], 0, m >> 1
      );
  }
  /* from before or behind the crown is a dome: one arch from ear to ear, for two halves that meet have corners there,
     that stand up like horns */
  if (hooped > 0)
    for (let k = 0; k < 2; k++) {
      const top = [0.02, 0.066][k],
        colour = shade(skin, lightOf(eyeAlong * 0.6, 0.5 + 0.2 * k, 0) * 1.02);
      ink(222 + k);
      mark(
        headA(0.13, top - 0.15), headU(0.13, top - 0.15), -0.128, headA(0.13, top), headU(0.13, top), 0,
        headA(0.13, top - 0.15), headU(0.13, top - 0.15), 0.128, 0.1, colour, colour, 0, 0.05, 0.045 + 0.002 * k,
        bodyDetail * hooped
      );
    }
  for (let k = 0; k < jaw.n; k++) {
    jaw.along[k] = headA(JAW[k][0], JAW[k][1]);
    jaw.up[k] = headU(JAW[k][0], JAW[k][1]);
  }
  column(jaw, 0, 1.2, 3, 218, 0.92, 0.012, bodyDetail, 1.6, 1);

  /* THE TRUNK: down from the face to near the ground (trunkWay). While it feeds the end gathers on the ground and goes
     up to the mouth and back, again and again; at a tree the same, from the leaves; else it sways */
  {
    const calm = 1.4 * drift(time, animal.seed, 1, 0.55) +
        0.5 * Math.min(1, animal.v || 0) * Math.sin(animal.cycle * Math.PI * 2),
      cycle = (time / 9 + animal.ph) % 1,
      toMouth = Math.max(graze, browse) * (1 - lying) * smooth(0.45, 0.62, cycle) * (1 - smooth(0.74, 0.92, cycle)),
      rootAlong = headA(0.245, -0.215),
      rootUp = headU(0.245, -0.215),
      face = Math.atan2(headA(0.32, -0.46) - rootAlong, rootUp - headU(0.32, -0.46)),
      curl = curlFor(face, rootUp - ground - lerp(0.1, 0.03, graze)) + 0.08 * calm * (1 - graze),
      raised = browse > 0.01 ? raiseFor(face, leaf + 0.03 * Math.sin(time * 1.7 + animal.ph) - rootUp) : 0;
    let along = rootAlong,
      up = rootUp;
    for (let i = 0; i <= TRUNK_STEPS; i++) {
      const k = i / 4,
        t = i / TRUNK_STEPS;
      if (k === Math.floor(k)) {
        trunk.along[k] = along;
        trunk.up[k] = up;
        trunk.side[k] = 0.03 * calm * t * t * (1 - graze);
      }
      const at = t + 0.5 / TRUNK_STEPS,
        hanging = trunkWay(at, face, curl, toMouth),
        way = raised ? lerp(hanging, raisedWay(at, face, raised), browse * (1 - toMouth)) : hanging;
      along += (Math.sin(way) * TRUNK_LONG) / TRUNK_STEPS;
      up -= (Math.cos(way) * TRUNK_LONG) / TRUNK_STEPS;
    }
    column(trunk, 3.8, 5, 6, 226, 0.96, 0.018, bodyDetail, 1.35, 1);
    column(trunk, 2, 3.2, 4.5, 230, 0.98, 0.021, bodyDetail, 1.35, 1);
    column(trunk, 0, 1.3, 2.9, 234, 1.02, 0.024, bodyDetail, 1.35, 1);
    /* its rings: folds across it, closer together toward the end */
    if (fineDetail > 0) {
      const flat = Math.hypot(eyeAlong, eyeSide) || 1,
        fold = shade(skin, 0.62);
      for (let k = 0; k < 9; k++) {
        const u = 0.7 + 4.7 * Math.pow(k / 9, 0.85) + 0.1 * hash(seed, 300 + k),
          runA = through(trunk.along, trunk.n, u + 0.1) - through(trunk.along, trunk.n, u - 0.1),
          runU = through(trunk.up, trunk.n, u + 0.1) - through(trunk.up, trunk.n, u - 0.1),
          run = Math.hypot(runA, runU) || 1,
          half = through(trunk.high, trunk.n, u) * 0.78,
          beside = Math.abs(eyeSide) / flat,
          outA = (-runU / run) * half * beside,
          outU = (runA / run) * half * beside,
          outS = (half * eyeAlong) / flat,
          x = through(trunk.along, trunk.n, u),
          y = through(trunk.up, trunk.n, u),
          z = through(trunk.side, trunk.n, u);
        ink(242 + k);
        mark(
          x - outA, y - outU, z - outS, x + (runA / run) * 0.012, y + (runU / run) * 0.012, z, x + outA, y + outU,
          z + outS, 0.008, fold, fold, 2, 0.35, 0.1, fineDetail * 0.5
        );
      }
    }
  }

  for (let s = -1; s <= 1; s += 2) {
    const near = s * eyeSide;
    /* THE TUSKS: out of the lip beside the trunk, forward and up again */
    const ivory = shade([0.72, 0.67, 0.55], lerp(0.8, 1, smooth(-0.4, 0.4, near))),
      long = (animal.male ? 1 : 0.72) * grown;
    if (long > 0.05) {
      ink(252 + s);
      const x = t => 0.225 + t * long,
        side = t => s * (0.07 + t);
      mark(
        headA(x(0), -0.3), headU(x(0), -0.3), side(0), headA(x(0.13), -0.3 - 0.12 * long),
        headU(x(0.13), -0.3 - 0.12 * long), side(0.035), headA(x(0.3), -0.3 - 0.1 * long),
        headU(x(0.3), -0.3 - 0.1 * long), side(0.02), 0.036, ivory, ivory, 1, 0.15, 0.03, midDetail
      );
    }
    /* THE EYE: small and dark, low on the side of the skull, under a fold of the lid */
    if (fineDetail > 0) {
      const seen = fineDetail * smooth(0.05, 0.3, near + 0.35 * eyeAlong),
        dark = shade([0.05, 0.04, 0.035], 1),
        lid = shade(skin, 0.6);
      ink(256 + s);
      mark(
        headA(0.205, -0.115), headU(0.205, -0.115), s * 0.137, headA(0.22, -0.112), headU(0.22, -0.112), s * 0.137,
        headA(0.235, -0.122), headU(0.235, -0.122), s * 0.135, 0.022, dark, dark, 3, 0.2, 0.05, seen
      );
      mark(
        headA(0.18, -0.115), headU(0.18, -0.115), s * 0.14, headA(0.215, -0.088), headU(0.215, -0.088), s * 0.14,
        headA(0.255, -0.115), headU(0.255, -0.115), s * 0.132, 0.013, lid, lid, 2, 0.3, 0.052, seen * 0.8
      );
    }
    ear(s, near);
  }

  /* AN EAR: a sheet from its hinge to its rim, painted in strokes that sweep round with that rim. It swings
     out from the neck and back, slowly, as an elephant cools itself. When the head is lifted it hangs on, and turns
     about the top of its hinge by a third as much */
  function ear(s, near) {
    const beat = Math.sin(spells(time, animal.seed, 0.95) + 0.25 * s),
      swing = 0.5 + 0.16 * beat * (0.6 + 0.4 * Math.sin(time * 0.23 + animal.ph)),
      out = Math.sin(swing),
      rimCount = EAR_RIM.length,
      hang = tilt > 0 ? tilt * 0.35 : tilt,
      hangCos = Math.cos(hang),
      hangSin = Math.sin(hang),
      hingeSide = up => s * (0.142 - 0.1 * smooth(-0.12, -0.32, up)),
      /* reach: 0 at the hinge, 1 at the rim; q: along the rim. The sheet curls in toward the shoulder at its rim */
      onEar = (reach, q, at) => {
        const i = Math.min(rimCount - 2, Math.floor(q)),
          t = q - i,
          rimBack = lerp(EAR_RIM[i][0], EAR_RIM[i + 1][0], t),
          rimUp = lerp(EAR_RIM[i][1], EAR_RIM[i + 1][1], t),
          hingeUp = lerp(0.075, -0.3, q / (rimCount - 1)),
          /* that of an Asian elephant is smaller: it ends at the neck, and hangs to a point */
          back = rimBack * reach * (def.ears < 1 ? 0.66 : 1),
          up = lerp(hingeUp, rimUp * (def.ears < 1 ? lerp(1, 0.74, smooth(-0.05, -0.3, rimUp)) : 1), reach),
          x = 0.085 - 0.02 * (q / (rimCount - 1)) - back * Math.cos(swing);
        spot[at] = headA(0.085, 0.075) + (x - 0.085) * hangCos - (up - 0.075) * hangSin;
        spot[at + 1] = headU(0.085, 0.075) + (x - 0.085) * hangSin + (up - 0.075) * hangCos;
        spot[at + 2] = hingeSide(hingeUp) + s * (back * out + 0.035 * Math.sin(PI * Math.min(1, reach)));
      },
      /* the sheet faces out from the body and a little forward */
      sheetAlong = out,
      sheetSide = s * Math.cos(swing),
      facing = sheetAlong * eyeAlong + sheetSide * eyeSide,
      light = lightOf(sheetAlong * Math.sign(facing || 1), 0.12, sheetSide * Math.sign(facing || 1)) *
        (facing > 0 ? 1.13 : 0.92),
      seenWide = Math.max(0.16, Math.abs(facing));
    const at = 270 + (s + 1) * 24;
    /* its shade on the neck and the shoulder, under the rim; none at the foot of it, where there is only air behind */
    if (midDetail > 0 && near > 0) {
      const dim = shade(skin, 0.76);
      for (let k = 0; k < 2; k++) {
        const q = 2.6 + k * 1.6;
        onEar(1.04, q, 0);
        onEar(1.05, q + 1.2, 3);
        onEar(1.02, q + 2.4, 6);
        ink(at + 20 + k);
        mark(
          spot[0], spot[1] - 0.012, spot[2] - s * 0.05, spot[3], spot[4] - 0.012, spot[5] - s * 0.05, spot[6],
          spot[7] - 0.012, spot[8] - s * 0.05, 0.05, dim, dim, 2, 0.3, 0.05, midDetail * smooth(0.1, 0.5, near) * 0.8 * (1 - smooth(0.02, 0.2, tilt))
        );
      }
    }
    /* three broad strokes that sweep from the top of the hinge round to its foot, the outermost along the rim, so that
       the edge is whole: more of them read as the ribs of a shell */
    const lift = 0.045 * smooth(-0.1, 0.3, near),
      last = rimCount - 1.02;
    for (let k = 0; k < 3; k++) {
      const reach = [0.03, 0.4, 0.78][k],
        tone = light * [0.95, 1, 1.02][k];
      onEar(reach, 0.3, 0);
      onEar(reach, 4.4, 3);
      onEar(reach, last - 0.4, 6);
      ink(at + k);
      mark(
        spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8],
        [0.13, 0.19, 0.17][k] * lerp(seenWide, 1, 0.25), shade(skin, tone), shade(skin, tone * 0.93), 0, 0.1,
        lift + 0.002 * k, bodyDetail
      );
    }
    /* near by: the folds that run out from the hinge */
    for (let k = 0; largeDetail > 0 && k < 3; k++) {
      const q = 1.8 + k * 2,
        colour = shade(skin, light * 0.86);
      onEar(0.12, q, 0);
      onEar(0.45, q + 0.15, 3);
      onEar(0.8, q + 0.1, 6);
      ink(at + 16 + k);
      mark(
        spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], 0.02 * seenWide, colour,
        colour, 2, 0.4, lift + 0.012, largeDetail * 0.6
      );
    }
  }
}
