// The zebra and the giraffe: animals whose coat is what one sees of them, so the coat is laid out first. The body is
// one skin from the hock over the haunch, the trunk and the neck to the poll, held between two lines: the back (from
// the hock up the buttock, along the spine and the crest) and the belly (from the front of the hock over the stifle,
// the belly, the breast and the throat). A place on it is u, along those lines (0 the hock, 3 the buttock, 7 the
// withers, 11 the poll), and v, from the back (0) to the belly (1); it bulges to its side, so it is round from any
// side. The masses are strokes along u that keep inside the two lines, so the outline is theirs and nothing sticks out.
// A zebra's stripes run across it, from line to line: they fan over the haunch and the shoulder because the lines do.
// A giraffe is pale, with few and broad dark patches that lie round it as tiles do, over the back as well.
// beasts.js folds the legs, finds the neck and the head and paints the head; the rest of these two is painted here.
import {lerp, smooth, times, mix3} from '../world/world.js';

const KNOTS = 12,
  backAlong = new Float64Array(KNOTS),
  backUp = new Float64Array(KNOTS),
  bellyAlong = new Float64Array(KNOTS),
  bellyUp = new Float64Array(KNOTS),
  bulge = new Float64Array(KNOTS),
  aside = new Float64Array(KNOTS);

/* What the two differ in, in shares of the height at the withers. bulge: how far the skin stands out to the side at
   each knot; neck: half the depth of the neck at four places from the shoulder to the poll; thigh: how broad the leg
   over the hock is; masses: the strokes along the skin, each [from u, by way of u, to u, how many side by side] */
const SHAPES = {
  zebra: {
    bulge: [0.026, 0.036, 0.055, 0.12, 0.15, 0.165, 0.17, 0.15, 0.115, 0.07, 0.058, 0.05],
    neck: [0.185, 0.15, 0.115, 0.088],
    thigh: 0.066,
    breast: 0.7,
    masses: [[4.5, 3.6, 2.3, 4], [3.4, 5.2, 7.5, 5], [6.9, 7.9, 9, 5], [8.6, 9.3, 10.1, 3], [9.8, 10.5, 11.1, 3]]
  },
  giraffe: {
    bulge: [0.018, 0.026, 0.04, 0.09, 0.11, 0.125, 0.13, 0.115, 0.085, 0.055, 0.045, 0.036],
    neck: [0.14, 0.096, 0.07, 0.056],
    thigh: 0.05,
    breast: 0.76,
    masses: [[4.5, 3.6, 2.3, 4], [3.4, 5.2, 7.5, 5], [6.9, 7.9, 9, 4], [8.6, 9.3, 10.1, 3], [9.8, 10.5, 11.1, 3]]
  }
};
/* where along the skin a zebra's stripes lie: up the thigh, over the haunch, the trunk, the shoulder and the neck.
   Every other one (the odd ones) comes only as it stands larger; from further off the others are broader */
const STRIPES = [
  0.45, 0.95, 1.5, 2.05, 2.6, 3.1, 3.6, 4.15, 4.7, 5.2, 5.65, 6.1, 6.55, 7, 7.42, 7.85, 8.3, 8.75, 9.2, 9.65, 10.1,
  10.5, 10.9
];
/* A giraffe's patches, few and broad. Each ring lies round the body from u to u: how many patches in each of its rows,
   how far a row reaches round (degrees) and the rows: how far each lies round from the back (0 the spine, 180 the
   belly). The row over the spine is painted once, the others on both flanks */
const PATCHES = [
  {from: 1.35, to: 3, count: 2, reach: 52, rows: [64, 118]},
  {from: 3.05, to: 7.8, count: 5, reach: 50, rows: [0, 50, 96, 142]},
  {from: 7.8, to: 11.05, count: 5, reach: 82, rows: [44, 126]}
];
const hash = (seed, i) => {
  const v = Math.sin((seed * 91 + i) * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/* the marks lie this far over the masses, toward the eye: a mass is as flat as the picture where it is broad, and a
   mark that runs round the body would dip under it between two rows */
const MARK_LIFT = 0.11;

/* a line through its knots, without corners */
function along(line, u) {
  const i = Math.max(0, Math.min(KNOTS - 2, Math.floor(u))),
    t = Math.max(0, Math.min(1, u - i)),
    p1 = line[i],
    p2 = line[i + 1],
    p0 = i > 0 ? line[i - 1] : 2 * p1 - p2,
    p3 = i < KNOTS - 2 ? line[i + 2] : 2 * p2 - p1;
  return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
}
/* the place (u, v) of the skin of one flank: into place[at], as along, up and to its right */
const place = new Float64Array(9);
function find(u, v, flank, at) {
  const across = 2 * v - 1;
  place[at] = lerp(along(backAlong, u), along(bellyAlong, u), v);
  place[at + 1] = lerp(along(backUp, u), along(bellyUp, u), v);
  place[at + 2] =
    flank * (along(aside, u) + along(bulge, u) * Math.sqrt(Math.max(0, 1 - across * across)));
}
const depthAt = u =>
  Math.hypot(along(backAlong, u) - along(bellyAlong, u), along(backUp, u) - along(bellyUp, u));

/* A TILE of the skin, from u0 to u2 and as far round as from round0 to round1 (0 the spine, PI the belly, the left flank
   below 0): a stroke along its middle, in place[0..8]. A stroke faces the eye, so its width is what the eye has of the
   tile (tileWidth): from above a trunk is as narrow as it is, from the side as deep. tileFacing: how far it is turned to
   the eye (1 square to it, below 0 away); tileUp: how far to the sky */
let tileWidth = 0,
  tileFacing = 0,
  tileUp = 0;
function ring(u, round, at) {
  find(u, (1 - Math.cos(round)) * 0.5, round < 0 ? -1 : 1, at);
}
const edge = new Float64Array(3);
function tile(u0, u1, u2, round0, round1, lean, ahead, over, beside) {
  const middle = (round0 + round1) * 0.5;
  ring(u1, round0, 0);
  edge[0] = place[0];
  edge[1] = place[1];
  edge[2] = place[2];
  ring(u1, round1, 3);
  const downAlong = place[3] - edge[0],
    downUp = place[4] - edge[1],
    downSide = place[5] - edge[2];
  ring(u0, middle - lean, 0);
  ring(u1, middle, 3);
  ring(u2, middle + lean, 6);
  const runAlong = place[6] - place[0],
    runUp = place[7] - place[1],
    runSide = place[8] - place[2],
    outAlong = runSide * downUp - runUp * downSide,
    outUp = runAlong * downSide - runSide * downAlong,
    outSide = runUp * downAlong - runAlong * downUp,
    area = Math.hypot(outAlong, outUp, outSide) || 1,
    facing = outAlong * ahead + outUp * over + outSide * beside,
    toEye = runAlong * ahead + runUp * over + runSide * beside,
    seenLength = Math.sqrt(Math.max(1e-6, runAlong * runAlong + runUp * runUp + runSide * runSide - toEye * toEye));
  tileFacing = facing / area;
  tileUp = outUp / area;
  tileWidth = Math.min(Math.abs(facing) / seenLength, Math.hypot(downAlong, downUp, downSide));
}

/* the two lines for one flank, in metres: its own hind leg pulls the thigh along as it walks */
function layOut(shape, build, size, bodyLength, hindLeg, hand, parts) {
  const {legAlong, legUp, legSide} = hand,
    base = hindLeg * 5,
    stifleAlong = legAlong[base + 1],
    stifleUp = legUp[base + 1],
    hockAlong = legAlong[base + 2],
    hockUp = legUp[base + 2],
    half = shape.thigh * size,
    top = x => build.top(x) * size,
    bottom = x => build.bot(x) * size,
    croup = build.croup * size;
  const knot = (i, a, b, c, d) => {
    backAlong[i] = a;
    backUp[i] = b;
    bellyAlong[i] = c;
    bellyUp[i] = d;
  };
  knot(0, hockAlong - half * 0.62, hockUp + half * 0.3, hockAlong + half * 0.5, hockUp);
  const shankAlong = (stifleAlong + hockAlong) * 0.5,
    shankUp = (stifleUp + hockUp) * 0.5;
  knot(1, shankAlong - half * 1.15, shankUp + half * 0.3, shankAlong + half * 0.95, shankUp - half * 0.2);
  knot(2, -0.475 * bodyLength, croup - 0.34 * size, stifleAlong + half * 0.9, stifleUp - half * 0.1);
  knot(3, -0.5 * bodyLength, croup - 0.19 * size, -0.22 * bodyLength, bottom(-0.22));
  knot(4, -0.455 * bodyLength, croup - 0.055 * size, -0.145 * bodyLength, bottom(-0.145));
  knot(5, -0.27 * bodyLength, top(-0.27), -0.05 * bodyLength, bottom(-0.05));
  knot(6, 0, top(0), 0.115 * bodyLength, bottom(0.115));
  knot(7, 0.22 * bodyLength, top(0.22), 0.3 * bodyLength, bottom(0.3) + 0.015 * size);
  /* the neck: across it from its own middle line, which bows a little toward the crest */
  const fromAlong = parts.neckAlong,
    fromUp = parts.neckUp,
    neckDx = parts.pollAlong - fromAlong,
    neckDu = parts.pollUp - fromUp,
    neckLength = Math.hypot(neckDx, neckDu) || 1,
    outAlong = -neckDu / neckLength,
    outUp = neckDx / neckLength;
  const crest = (i, t, deep) => {
    const out = shape.neck[deep] * size;
    backAlong[i] = fromAlong + neckDx * t + outAlong * out;
    backUp[i] = fromUp + neckDu * t + outUp * out;
  };
  const throat = (i, t, deep) => {
    const out = shape.neck[deep] * size;
    bellyAlong[i] = fromAlong + neckDx * t - outAlong * out;
    bellyUp[i] = fromUp + neckDu * t - outUp * out;
  };
  crest(8, 0.2, 0);
  crest(9, 0.45, 1);
  crest(10, 0.73, 2);
  crest(11, 1, 3);
  bellyAlong[8] = 0.47 * bodyLength;
  bellyUp[8] = shape.breast * size;
  throat(9, 0.36, 1);
  throat(10, 0.68, 2);
  throat(11, 0.95, 3);
  for (let i = 0; i < KNOTS; i++) {
    bulge[i] = shape.bulge[i] * size;
    aside[i] = 0;
  }
  aside[0] = Math.abs(legSide[base + 2]);
  aside[1] = Math.abs(legSide[base + 1] + legSide[base + 2]) * 0.5;
  aside[2] = build.lat * size * 0.85;
  aside[3] = build.lat * size * 0.35;
}

/* how much of its patches a giraffe shows, by how large it stands */
export const patchesShown = midDetail => smooth(0.2, 1, midDetail);

/* the hide of one animal. hand (beasts.js) holds its brush and where the bones of its legs are; view: how the eye has
   it (side: the flank turned to it; ahead, beside, over: how far the eye is before it, to its right, above it); how
   large it stands: bodyDetail, midDetail, fineDetail; shade(albedo, factor) puts a colour in the light */
export function hide(animal, def, build, size, bodyLength, time, hand, view, detail, nearShade, shade, parts) {
  const {stroke, ink, legAlong, legUp, legSide, footAlong, footUp, footSide} = hand,
    {side, ahead, over, beside} = view,
    {bodyDetail, midDetail, fineDetail} = detail,
    isZebra = build.hide === 'zebra',
    /* how far it is seen end-on: only there do the strokes along its trunk give way to the breast or the rump */
    faceOn = smooth(0.96, 0.995, Math.abs(ahead)),
    shape = SHAPES[build.hide],
    seed = animal.seed,
    /* how much of its patches a giraffe shows: until then it is the one colour that they and the lines between make */
    patchShare = isZebra ? 0 : patchesShown(midDetail),
    pale = def.coat,
    ground = parts.coat,
    trunkShare = bodyDetail * (1 - faceOn),
    farShade = 0.64,
    /* the light on the flank turned away, for an eye that looks down over the back: what the near one has not */
    beyondShade = Math.min(1, 1.74 - nearShade);
  /* how far round from the spine the eye sees the skin of a flank at u: to the belly from the side, a little way on the
     flank turned away from above. A stripe ends there, or it would show through the body */
  const roundSeen = (u, flank) =>
    Math.atan2((Math.max(0, over) * 2) / depthAt(u), (-flank * beside) / Math.max(1e-6, along(bulge, u)));
  const line = (u0, v0, u1, v1, u2, v2, flank, width, c1, c2, form, dry, lift, share) => {
    find(u0, v0, flank, 0);
    find(u1, v1, flank, 3);
    find(u2, v2, flank, 6);
    stroke(
      place[0], place[1], place[2], place[3], place[4], place[5], place[6], place[7], place[8], width, c1, c2, form,
      dry,
      lift, share
    );
  };
  for (let flank = -1; flank <= 1; flank += 2) {
    /* the flank turned away is painted only where the eye still sees something of it */
    const seen = smooth(-0.4, -0.1, flank * beside + over);
    if (seen <= 0) continue;
    const isNear = flank === side,
      flankShade = isNear ? nearShade : lerp(beyondShade, nearShade, faceOn),
      bit = flank > 0 ? 1 : 0;
    layOut(shape, build, size, bodyLength, flank < 0 ? 0 : 2, hand, parts);
    /* THE MASSES: rows of strokes round the body, each in the light it has by how far it is turned to the sky */
    ink(20 + bit * 60);
    for (let m = 0; m < shape.masses.length; m++) {
      const [u0, u1, u2, rows] = shape.masses[m],
        share = m < 3 ? trunkShare : bodyDetail,
        step = Math.PI / rows;
      if (share <= 0) continue;
      for (let r = 0; r < rows; r++) {
        const uneven = (hash(seed, m * 7 + r + 30) - 0.5) * 0.5;
        const first = flank > 0 ? r * step : -(r + 1) * step;
        tile(u0 + uneven, u1, u2 + uneven, first, first + step, 0, ahead, over, beside);
        const turned = smooth(-0.12, 0.12, tileFacing);
        ink(20 + bit * 60 + m * 6 + r);
        if (turned <= 0) continue;
        const colour = shade(ground, flankShade * lerp(0.66, 1.16, smooth(-0.95, 0.85, tileUp)));
        stroke(
          place[0], place[1], place[2], place[3], place[4], place[5], place[6], place[7], place[8],
          tileWidth * 1.3 + size * 0.025, colour, colour, 0, 0.12, 0.02, share * turned
        );
      }
    }
    /* the thigh runs down into the hock */
    for (let r = 0; r < 3; r++) {
      const colour = shade(ground, flankShade * lerp(1.02, 0.82, r / 2));
      line(
        2.9, 0.29 + r * 0.22, 1.4, 0.26 + r * 0.24, 0.05, 0.36 + r * 0.14, flank, depthAt(2.6) * 0.5, colour, colour, 1,
        0.15, 0.018, trunkShare
      );
    }
    line(
      1.7, 0.5, 0.9, 0.5, -0.05, 0.5, flank, shape.thigh * size * 1.15, shade(ground, flankShade * 0.92),
      shade(ground, flankShade * 0.88), 0, 0.12, 0.021, bodyDetail
    );
    if (isZebra) stripes(flank, bit, flankShade, seen);
    else patches(flank, bit, flankShade, seen);
  }

  /* A ZEBRA'S STRIPES: each is one mark loaded at the back and drawn out to a point toward the belly, as broad as the
     room it has there; on the neck as broad below as above, and on through the mane. No two alike */
  function stripes(flank, bit, flankShade, seen) {
    const dark = shade(def.coat2, flankShade),
      thin = shade(mix3(def.coat2, def.coat, 0.07), flankShade);
    for (let i = 0; i < STRIPES.length; i++) {
      const u = STRIPES[i] + (hash(seed, i) - 0.5) * 0.12,
        onNeck = u > 8,
        onLeg = u < 2.3,
        share =
          (i & 1 ? fineDetail : midDetail) *
          seen *
          (onNeck || onLeg ? 1 : 1 - faceOn);
      if (share <= 0) continue;
      const room = Math.hypot(
          along(backAlong, u + 0.25) - along(backAlong, u - 0.25), along(backUp, u + 0.25) - along(backUp, u - 0.25)
        ),
        /* a stroke faces the eye: along a trunk seen at a slant the room between two is less, and so is each */
        slant = onNeck
          ? 1
          : onLeg
            ? lerp(1, 0.4, Math.max(0, over))
            : lerp(0.3, 1, Math.min(1, Math.hypot(beside, Math.max(0, over)) * 1.08)),
        broad = room * slant * (i & 1 ? 1 : lerp(1.6, 1, fineDetail)) * lerp(0.92, 1.18, hash(seed, i + 40)),
        reach = onNeck ? lerp(0.84, 0.95, hash(seed, i + 20)) : onLeg ? 1 : lerp(0.88, 1, hash(seed, i + 20)),
        start = onNeck ? -0.3 * smooth(8, 8.6, u) : u > 2.3 ? -0.07 * (1 - smooth(3.7, 4.3, u)) : 0,
        inSight = onLeg ? Math.PI : roundSeen(u, flank),
        end = Math.min(Math.acos(1 - 2 * reach), inSight),
        /* over the haunch they bow up and back, on the trunk hardly */
        bow = u > 2.3 && u < 5 ? -0.16 : 0.03;
      ink(200 + i * 2 + bit);
      line(
        u, start, u + bow, (1 - Math.cos(end * 0.54)) * 0.5, u + (hash(seed, i + 60) - 0.5) * 0.12,
        (1 - Math.cos(end)) * 0.5, flank,
        broad * (onNeck ? 0.5 : onLeg ? 0.5 : 0.7), dark, thin, onNeck || onLeg ? 0 : 1, 0.2, MARK_LIFT,
        share * smooth(0.15, 0.6, end)
      );
      /* here and there one forks near the belly */
      if (u > 4.9 && u < 7.6 && hash(seed, i + 80) < 0.55) {
        ink(260 + i * 2 + bit);
        line(
          u + 0.2, 0.98, u + 0.2, 0.75, u + 0.03, 0.42, flank, broad * 0.3, dark, thin, 1, 0.25, MARK_LIFT,
          fineDetail * seen * (1 - faceOn) * smooth(2.2, 2.8, inSight)
        );
      }
    }
  }

  /* A GIRAFFE'S PATCHES: one broad mark of the brush each, dark on the pale coat, lying round the body as the skin does,
     over the back as well. The rows are set off from one another as bricks are; no two alike */
  function patches(flank, bit, flankShade, seen) {
    if (patchShare <= 0) return;
    for (let p = 0; p < PATCHES.length; p++) {
      const {from, to, count, reach, rows} = PATCHES[p],
        long = (to - from) / count,
        ofRing = patchShare * (p === 1 ? 1 - faceOn : 1);
      if (ofRing <= 0) continue;
      for (let r = 0; r < rows.length; r++) {
        if (rows[r] === 0 && flank !== side) continue;
        for (let k = 0; k < count; k++) {
          const own = p * 100 + r * 20 + k + (rows[r] === 0 ? 0 : bit * 300),
            u = from + (k + (r & 1 ? 0.72 : 0.28) + (hash(seed, own) - 0.5) * 0.24) * long,
            half = long * lerp(0.42, 0.52, hash(seed, own + 1000)),
            middle = (flank * (rows[r] + (hash(seed, own + 2000) - 0.5) * 9) * Math.PI) / 180,
            wide = ((reach * Math.PI) / 360) * lerp(0.88, 1.08, hash(seed, own + 3000)),
            lean = (hash(seed, own + 4000) - 0.5) * 0.3;
          tile(u - half, u, u + half, middle - wide, middle + wide, lean, ahead, over, beside);
          const turned = smooth(0.05, 0.3, tileFacing);
          if (turned <= 0) continue;
          const colour = shade(
            times(def.coat2, lerp(0.88, 1.12, hash(seed, own + 5000))),
            flankShade * lerp(0.72, 1.2, smooth(-0.95, 0.85, tileUp))
          );
          ink(300 + own);
          stroke(
            place[0], place[1], place[2], place[3], place[4], place[5], place[6], place[7], place[8], tileWidth, colour,
            colour, 0, 0.3, MARK_LIFT, ofRing * turned * (rows[r] === 0 ? 1 : seen)
          );
        }
      }
    }
  }

  /* THE LEGS below the skin: the forearm as two strokes that draw together at the knee, a thin cannon with its joints,
     the pastern and the hoof */
  const legGround = isZebra ? ground : mix3(ground, pale, 0.75 * patchShare),
    markAlbedo = def.coat2,
    /* across the picture, along the animal and out to its side: a leg is as good as round, so its bars lie as the eye
       has them */
    flat = Math.hypot(ahead, beside) || 1,
    acrossAlong = beside / flat,
    acrossOut = -ahead / flat;
  for (let i = 0; i < 4; i++) {
    const isFore = i & 1,
      base = i * 5,
      knee = base + (isFore ? 3 : 2),
      fetlock = base + (isFore ? 4 : 3),
      isNear = (i < 2 ? -1 : 1) === side,
      tone = isNear ? nearShade : lerp(farShade, nearShade * 0.95, faceOn),
      colour = shade(legGround, tone * 0.97),
      under = shade(legGround, tone * 0.8),
      mark = shade(markAlbedo, tone),
      cannon = build.can * size;
    ink(1100 + i * 40);
    if (isFore) {
      /* rooted under the shoulder, not at the elbow: a leg that reaches out has its elbow before the breast */
      const elbow = base + 2,
        arm = build.arm * size,
        rootAlong = lerp(legAlong[elbow], 0.27 * bodyLength, 0.7),
        rootUp = (build.br + 0.11) * size;
      for (let k = -1; k <= 1; k += 2)
        stroke(
          rootAlong + k * arm * 0.3, rootUp, legSide[elbow],
          lerp(legAlong[elbow], legAlong[knee], 0.5) + k * arm * 0.17, lerp(legUp[elbow], legUp[knee], 0.45),
          lerp(legSide[elbow], legSide[knee], 0.5), legAlong[knee] + k * cannon * 0.06, legUp[knee] - cannon * 0.2,
          legSide[knee], arm * 0.47, k > 0 ? colour : under, k > 0 ? colour : under, 0, 0.12, 0.003 * (k + 1), 1
        );
    } else if (!isNear || faceOn > 0) {
      /* the hind leg of the flank that is not painted: from the haunch down to the hock */
      const hip = base,
        stifle = base + 1,
        gaskin = build.gask * size,
        share = isNear ? faceOn : 1;
      stroke(
        lerp(legAlong[hip], legAlong[stifle], 0.5), legUp[stifle] + 0.12 * size, legSide[stifle],
        lerp(legAlong[stifle], legAlong[knee], 0.42), lerp(legUp[stifle], legUp[knee], 0.42), legSide[stifle],
        legAlong[knee], legUp[knee] - cannon * 0.5, legSide[knee], gaskin * 1.25, under, under, 1, 0.12, 0, share
      );
      stroke(
        legAlong[stifle], legUp[stifle], legSide[stifle], lerp(legAlong[stifle], legAlong[knee], 0.5),
        lerp(legUp[stifle], legUp[knee], 0.5), legSide[stifle], legAlong[knee], legUp[knee] - cannon * 0.3,
        legSide[knee],
        gaskin * 0.42, under, under, 0, 0.12, 0, share
      );
    }
    const midAlong = (legAlong[knee] + legAlong[fetlock]) * 0.5,
      midUp = (legUp[knee] + legUp[fetlock]) * 0.5,
      midSide = (legSide[knee] + legSide[fetlock]) * 0.5;
    stroke(
      legAlong[knee], legUp[knee] + cannon * 0.5, legSide[knee], midAlong, midUp, midSide, legAlong[fetlock],
      legUp[fetlock] - cannon * 0.4, legSide[fetlock], cannon, colour, colour, 0, 0.12, 0.006, 1
    );
    /* the joints are a little thicker than the bone between them */
    stroke(
      legAlong[knee], legUp[knee] + cannon * 0.95, legSide[knee], legAlong[knee], legUp[knee], legSide[knee],
      legAlong[knee], legUp[knee] - cannon * 0.95, legSide[knee], cannon * 1.35, colour, colour, 2, 0.12, 0.008,
      bodyDetail
    );
    const toeAlong = footAlong[i] + build.fh * size * 0.32;
    stroke(
      legAlong[fetlock] - cannon * 0.1, legUp[fetlock] + cannon * 0.5, legSide[fetlock],
      (legAlong[fetlock] + toeAlong) * 0.5, (legUp[fetlock] + footUp[i]) * 0.5 + cannon * 0.1, footSide[i],
      toeAlong, footUp[i] + cannon * 0.2, footSide[i], cannon * 1.12, colour, colour, 0, 0.12, 0.007, 1
    );
    const hoof = shade(isZebra ? def.coat2 : times(def.coat2, 0.6), tone);
    stroke(
      footAlong[i] - cannon * 0.35, footUp[i] + cannon * 0.42, footSide[i], footAlong[i] + cannon * 0.35,
      footUp[i] + cannon * 0.42, footSide[i], footAlong[i] + cannon * 1.15, footUp[i] + cannon * 0.32, footSide[i],
      cannon * 0.85, hoof, hoof, 0, 0.12, 0.012, midDetail
    );
    /* THE MARKS ON THE LEGS: a zebra's bars, bowed round the bone; a giraffe's patches, smaller toward the hoof */
    ink(1120 + i * 40);
    const from = isFore ? base + 2 : knee;
    if (isZebra) {
      const bar = (a, b, t, half, thick, share) => {
        const x = lerp(legAlong[a], legAlong[b], t),
          y = lerp(legUp[a], legUp[b], t),
          z = lerp(legSide[a], legSide[b], t);
        stroke(
          x - half * acrossAlong, y + half * 0.15, z - half * acrossOut, x, y - half * 0.12, z, x + half * acrossAlong,
          y + half * 0.15, z + half * acrossOut, thick, mark, mark, 2, 0.2, 0.05, share
        );
      };
      if (!isFore && (!isNear || faceOn > 0))
        for (let k = 0; k < 4; k++)
          bar(
            base + 1, knee, k * 0.24 - 0.05, build.gask * size * lerp(0.42, 0.2, k / 3),
            size * lerp(0.036, 0.024, k / 3),
            (k & 1 ? fineDetail : midDetail) * (isNear ? faceOn : 1)
          );
      if (isFore)
        for (let k = 0; k < 5; k++)
          bar(
            from, knee, 0.02 + k * 0.2, build.arm * size * lerp(0.52, 0.3, k / 4) * lerp(1, 0.8, faceOn),
            size * lerp(0.036, 0.024, k / 4),
            k & 1 ? fineDetail : midDetail
          );
      for (let k = 0; k < 5; k++) bar(knee, fetlock, 0.08 + k * 0.2, cannon * 0.62, size * 0.02, fineDetail);
    } else {
      const patch = (a, b, t, half, share) => {
        const x = lerp(legAlong[a], legAlong[b], t),
          y = lerp(legUp[a], legUp[b], t),
          z = lerp(legSide[a], legSide[b], t),
          turned = (hash(seed, i * 11 + t * 7) - 0.5) * half;
        stroke(
          x - turned * 0.4, y + half * 1.25, z, x + turned * 0.4, y, z, x, y - half * 1.25, z,
          half * 1.9, mark, mark, 0, 0.2, 0.03, share
        );
      };
      if (isFore)
        for (let k = 0; k < 4; k++)
          patch(from, knee, -0.08 + k * 0.27, build.arm * size * lerp(0.42, 0.24, k / 3), patchShare);
      for (let k = 0; k < 4; k++) patch(knee, fetlock, 0.12 + k * 0.23, cannon * lerp(0.4, 0.26, k / 3), patchShare);
    }
  }

  /* FROM BEFORE OR BEHIND the skin is seen end-on: there the breast or the rump is one round mass with its marks lying
     across it */
  const endShare = smooth(0.42, 0.72, Math.abs(ahead));
  if (endShare > 0) {
    const before = ahead > 0,
      end = (before ? lerp(0.26, 0.4, endShare) : lerp(-0.3, -0.42, endShare)) * bodyLength,
      /* it comes out of the body as the eye goes round, not beside it */
      out = (before ? lerp(0.3, 0.46, endShare) : lerp(-0.36, -0.49, endShare)) * bodyLength,
      half = shape.bulge[before ? 7 : 4] * size,
      low = (before ? build.br + 0.03 : build.croup - 0.4) * size,
      high = (before ? 1 : build.croup - 0.02) * size,
      colour = shade(ground, nearShade * 0.96);
    ink(1300);
    stroke(
      end, high, 0, out, (low + high) * 0.5, 0, end, low, 0, half * lerp(1.5, 2.1, faceOn), colour,
      shade(ground, nearShade * 0.78), 2,
      0.15, 0.03, endShare * bodyDetail
    );
    /* the shoulders, and the neck that comes down into them */
    const join = smooth(0.78, 0.92, Math.abs(ahead)) * bodyDetail;
    if (join > 0) {
      const neck = depthAt(9.4) * 0.86,
        middle = u => (along(backAlong, u) + along(bellyAlong, u)) * 0.5,
        middleUp = u => (along(backUp, u) + along(bellyUp, u)) * 0.5,
        shoulder = 0.24 * bodyLength,
        dim = shade(ground, nearShade * 0.88);
      stroke(
        shoulder, 1.02 * size, 0, shoulder, 0.8 * size, 0, shoulder, (build.br + 0.04) * size, 0, half * 2, dim, dim, 0,
        0.12, 0.004, join
      );
      stroke(
        middle(9.6), middleUp(9.6), 0, middle(8.8), middleUp(8.8), 0, before ? out : shoulder,
        before ? lerp(low, high, 0.45) : 0.86 * size, 0, neck, colour, colour, 0, 0.12, before ? 0.034 : 0.012, join
      );
      /* from behind the withers stand over the rump, with marks of their own */
      if (!before)
        for (let k = 0; k < 3; k++) {
          const height = (0.93 + k * 0.075) * size,
            reach = half * lerp(0.8, 0.42, k / 2),
            /* a zebra's lie right across, a giraffe's broad patches left and right by turns */
            middle = isZebra ? 0 : reach * (k & 1 ? -0.42 : 0.42),
            wide = isZebra ? reach : reach * 0.55,
            c = shade(def.coat2, nearShade * 0.92);
          stroke(
            shoulder, height - 0.02 * size, middle - wide, shoulder,
            height + (hash(seed, k + 910) - 0.2) * 0.03 * size, middle, shoulder, height - 0.02 * size, middle + wide,
            size * (isZebra ? 0.036 : 0.075), c, c, isZebra ? 2 : 0, 0.2, 0.07,
            join * faceOn * (isZebra ? midDetail : patchShare)
          );
        }
    }
    const marks = 5,
      markColour = shade(def.coat2, nearShade),
      share = endShare * (isZebra ? midDetail : patchShare),
      gap = (high - low) / marks,
      wide = half * lerp(0.62, 1, faceOn),
      reachAt = t => wide * Math.sin(Math.PI * lerp(0.22, 0.85, t)) * 0.95,
      fall = (before ? -0.03 : 0.045) * size;
    for (let k = 0; k < marks; k++) {
      const t = (k + 0.5) / marks,
        height = lerp(high, low, lerp(0.16, 0.92, t)),
        reach = reachAt(t);
      ink(1310 + k * 6);
      if (isZebra) {
        stroke(
          end, height + fall * 0.2, -reach, out, height + fall, 0, end, height + fall * 0.2, reach, gap * 0.5,
          markColour,
          markColour, 2, 0.2, 0.09, share
        );
        continue;
      }
      /* a giraffe's patches again, two and one by turns */
      const across = k & 1 ? 1 : 2;
      for (let s = 0; s < across; s++) {
        const x = across === 1 ? (hash(seed, k + 950) - 0.5) * 0.3 * reach : (s - 0.5) * reach * 1.02,
          long = reach * (across === 1 ? 0.4 : 0.36) * lerp(0.85, 1.1, hash(seed, k * 2 + s + 970)),
          tilt = (hash(seed, k * 2 + s + 990) - 0.5) * gap * 0.4;
        stroke(
          out, height - tilt, x - long, out, height, x, out, height + tilt, x + long, gap * 0.8, markColour, markColour,
          0, 0.2, 0.09, share
        );
      }
    }
  }

  /* THE MANE: short and upright from the withers to the poll. A zebra's is pale with its stripes running on through it
     and dark at the tips, a giraffe's a brown brush */
  layOut(shape, build, size, bodyLength, side < 0 ? 0 : 2, hand, parts);
  {
    const height = (isZebra ? 0.068 : 0.024) * size,
      colour = shade(isZebra ? times(def.coat, 0.86) : mix3(def.coat, def.coat2, 0.6), nearShade),
      tip = shade(mix3(def.coat2, def.coat, 0.12), nearShade);
    const crest = (u0, u1, u2, out, width, c, dry, lift, share) => {
      const step = (u, at) => {
        const du = along(backUp, u + 0.1) - along(backUp, u - 0.1),
          da = along(backAlong, u + 0.1) - along(backAlong, u - 0.1),
          len = Math.hypot(du, da) || 1;
        place[at] = along(backAlong, u) - (du / len) * out;
        place[at + 1] = along(backUp, u) + (da / len) * out;
      };
      step(u0, 0);
      step(u1, 3);
      step(u2, 6);
      stroke(
        place[0], place[1], 0, place[3], place[4], 0, place[6], place[7], 0, width, c, c, 0, dry, lift, share
      );
    };
    ink(1400);
    for (let k = 0; k < 3; k++) {
      const u = 7.75 + k * 1.05;
      crest(u, u + 0.6, u + 1.2, height * 0.12, height * lerp(1.6, 0.9, faceOn), colour, 0.3, 0.012, bodyDetail);
      if (isZebra) crest(u + 0.1, u + 0.6, u + 1.2, height * 0.86, height * 0.22, tip, 0.6, 0.02, fineDetail * 0.8);
    }
  }

  /* the dark line down a zebra's spine, for an eye that looks down on it */
  if (isZebra && over > 0.25) {
    ink(1420);
    const inside = size * 0.006,
      spine = [7.5, 5.9, 4.3];
    stroke(
      along(backAlong, spine[0]), along(backUp, spine[0]) - inside, 0, along(backAlong, spine[1]),
      along(backUp, spine[1]) - inside, 0, along(backAlong, spine[2]), along(backUp, spine[2]) - inside, 0,
      size * 0.014,
      shade(def.coat2, nearShade), shade(def.coat2, nearShade), 2, 0.35, 0.05,
      midDetail * (1 - faceOn) * smooth(0.25, 0.6, over)
    );
  }

  /* THE TAIL: a thin dock and a dark tuft at the hock */
  {
    const rootAlong = -0.475 * bodyLength,
      rootUp = (build.croup - 0.09) * size,
      swing = Math.sin(time * 1.3 + animal.ph) * size * 0.04,
      long = isZebra ? 1 : 0.92,
      dock = shade(ground, nearShade * 0.86),
      tuft = shade(times(def.coat2, isZebra ? 1 : 0.4), nearShade);
    ink(1410);
    stroke(
      rootAlong, rootUp, 0, rootAlong - 0.055 * size, rootUp - 0.13 * size * long, swing * 0.5, rootAlong - 0.05 * size,
      rootUp - 0.34 * size * long, swing, size * 0.026, dock, dock, 0, 0.2, 0.004, bodyDetail
    );
    stroke(
      rootAlong - 0.052 * size, rootUp - 0.28 * size * long, swing * 0.9, rootAlong - 0.055 * size,
      rootUp - 0.42 * size * long, swing * 1.4, rootAlong - 0.03 * size, rootUp - 0.6 * size * long, swing * 2,
      size * 0.062, tuft, tuft, 2, 0.4, 0.008, bodyDetail
    );
  }
}
