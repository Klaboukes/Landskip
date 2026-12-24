// What grows: which plant stands where, its shadow on the ground, and the order in which its strokes are let go far
// off. The plants themselves are painted
// elsewhere: trees with a crown on a trunk in trees.js; palms, bamboo, cacti, columns, wands and shrubs in shrubs.js;
// the low growth of the land (grass
// that leans with the wind, reeds along the water, flowers in fields) in herbs.js; what grows under water (corals, sea
// fans, sponges, kelp, sea grass) in
// seabed.js. What is left here paints the boulders and the far forms.
import * as THREE from 'three';
import {
  REGION, REGIONS, AREA_HALF, HALF, TAU, SEA, lerp, smooth, mix3, times, mkRng, woodAt, fieldAt, fbm, handOn, stoneTop,
  inBelt
} from '../world/world.js';
import {STROKE_SIZE, layer, put, lie, more, leafage, strokeMesh, strokeMat} from '../paint/brush.js';
import {lavaBlock, lavaSkin} from '../paint/lavas.js';
import {bankSkin, mossSkin} from '../paint/mosslava.js';
import {tree, HOLDS} from './trees.js';
import {plant} from './shrubs.js';
import {rooted, floor as floorP, scarce} from './seabed.js';
import {sward} from './sward.js';
import {champignon, isLarge, large, lush, ringTurf} from './fungi.js';
import {ringAt} from '../world/fungi.js';
import {driftAt} from '../world/bareland.js';
import {guanoAt} from '../world/icecoast.js';
import {grass as grassP, reed as reedP, flower as flowerP, cushion as cushionP, lily as lilyP} from './herbs.js';
import {
  W, startTime, NOW, heightAt, normalAt, lit, sunVis, shadeAt, SUNK, BACK, groundAlb, meadowAlb, snowAt, fieldMask,
  FIELDS, rimAt, SUN, SUNH, shadowLength, glowOf, faces, HEART, day, SURF, UNDER_THE_SEA, colOf, hooks, hang, COMMON,
  lightReef, RANKD, RANKC, keepAt, builtFor, RANKL, LOWLOD, dropTile, regions, scene
} from '../paint/paint.js';
import {FLORA, LOW, growsAs} from '../world/nature.js';

/* reefMaterial: for the corals of a reef round the land, which the water colours by their depth (SUNK in brush.js) */
const reefMaterial = strokeMat(COMMON, ['WORLD', 'LENS 1.', 'RANK', 'CULL', 'SUNK', 'RELIT 2'], {
  uniforms: {uRank: {value: RANKC}}
});
const treeMaterial = strokeMat(COMMON, ['WORLD', 'STANDS', 'LENS 1.', 'RANK', 'CULL', 'RELIT 2'], {
    uniforms: {uRank: {value: RANKD}}
  }),
  shadeMaterial = strokeMat(COMMON, ['WORLD', 'CAST', 'RELIT 3'], {blend: true, minPx: 2});
const herbMaterial = strokeMat(COMMON, ['WORLD', 'STANDS', 'LENS 1.', 'THIN', 'RANK', 'HERB', 'CULL', 'RELIT 2'], {
  blend: true, minPx: 2, uniforms: {uLod: {value: LOWLOD}, uRank: {value: RANKL}}
});
/* a brush is built when it is first drawn with, which holds up that frame for .1 to .2 s. A mesh without a stroke has
   these built with the rest, while the canvas is bare (in paint.js that of the finer ground) */
for (const material of [treeMaterial, reefMaterial, herbMaterial]) hang(strokeMesh(layer(1), material), 7);
const SNOW_COLOR = [0.92, 0.92, 0.97];

/* the stroke being put down: into layer strokes, at the second birth, with dice of the plant's own. currentRank: what
   the stroke is to the plant's form, 0 its body (a trunk, the one dark stroke of a conifer or a cypress), .4 a limb that
   holds up a crown that would float without it (HOLDS in trees.js), which stays as long, .5 a mass of
   a crown blocked in, which stays nearly as long, 1 what shows of it (a dab of leaf or a light on it, the dark heart of
   a mass of leaf, a bough, a bare limb, twigs), .7 blossom, which goes a little later, 2 a small touch, a little
   sooner, 2.5 a limb inside a crown, which shows only where the leaf has gone, so it goes first, 3 a touch seen only
   near by, first of all. Far off the body stays and the rest thins out */
let strokes = null,
  shadowStrokes = null,
  birth = 0,
  random = Math.random,
  currentRank = 1;
const between = (a, b) => a + (b - a) * random();
/* the brush lent to trees.js, shrubs.js and seabed.js: a stroke with its rank, and this plant's dice; normal: the way
   the surface faces that it lies on (none: it faces the eye), opacity: how far it covers */
const brush = (
  rank, start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow, normal, opacity
) => {
    currentRank = rank;
    const i = stroke(start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow);
    if (normal) lie(strokes, i, normal);
    if (opacity) strokes.a[i + 23] = opacity;
    return i;
  },
  dice = () => random();
/* the brush of the low growth (floor in seabed.js), for what lies between the corals of a reef round the land: how it
   grows with the distance is that of the corals */
const reefFloor = (
  rank, start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow, grow, from, reach, normal
) => brush(rank, start, middle, end, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow, normal);
const capped = colour => {
  const peak = Math.max(colour[0], colour[1], colour[2]);
  if (peak > 1.15) {
    const scale = 1.15 / peak;
    colour[0] *= scale;
    colour[1] *= scale;
    colour[2] *= scale;
  }
  return colour;
};
function stroke(p0, p1, p2, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow) {
  const i = put(
    strokes, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], width, capped(c1), capped(c2), shape, birth,
    dry, 1, random()
  );
  more(strokes, i, swayStart || 0, swayEnd || 0, translucent || 0, glowOf(c1, glow));
  strokes.a[i + 28] = currentRank;
  birth += 0.014;
  return i;
}
/* the strokes of one plant, from..strokes.n, get their ranks: the body first, then the rest in an order of the plant's
   own dice that mixes them, so that a far tree keeps some of each and the colour of the woods stays what it was (with
   the dark hearts kept first the far woods went dark). The ranks run evenly from 0 to 1, so that a plant that keeps a
   third keeps a third of its strokes. A plant of many strokes (a tree of trees.js) keeps no more than TREE_KEPT far
   off: its first TREE_KEPT share the ranks up to the least that is kept, the rest the others. .5: a mass of a crown
   blocked in (trees.js), kept right after the body, so that a far crown keeps its outline. .4: the limbs that hold a
   crown up, between the two and on top of the number a far tree keeps, so that its crown loses nothing to them.
   3: a touch that only shows near by (a tree's fine touches), which goes first of all.
   small: a shrub keeps no more than SHRUB_KEPT, and lets the rest go sooner, between some 80 and 190 units: it is a
   fifth of a tree's height. A coral is as small: CORAL_KEPT; a kelp under water is a tree of several stems, each with its
   foliage: KELP_KEPT; and no stroke under water ranks above .85, or the last of
   them would never show in full, also close by (the fade of RANK runs .15 past the rank). Slot 29: 1 where a stroke may
   grow broader as the others go (not the body: a conifer would grow fat) */
const TREE_KEPT = 16,
  SHRUB_KEPT = 10,
  CORAL_KEPT = 9,
  KELP_KEPT = 54;
function ranks(from, small) {
  const data = strokes.a,
    count = strokes.n - from,
    order = [];
  let holding = 0;
  if (count < 1) return;
  for (let j = 0; j < count; j++) {
    const kind = data[(from + j) * STROKE_SIZE + 28],
      holds = Math.abs(kind - HOLDS) < 0.01;
    if (holds) holding++;
    order.push([
      kind < 0.4 || holds
        ? random() * 0.1 + (holds ? 0.2 : 0)
        : kind < 0.6
          ? 0.5 + random() * 0.1
          : kind < 0.8
            ? 0.8 + random() * 0.8
            : kind < 1.5
              ? 0.8 + random()
              : kind < 2.2
                ? 0.85 + random()
                : kind < 2.8
                  ? 1.2 + random()
                  : 2.2 + random(),
      j
    ]);
  }
  const keepRank = RANKD.z,
    share = Math.min(count * keepRank, small ? (W.under ? CORAL_KEPT : SHRUB_KEPT) : W.under ? KELP_KEPT : TREE_KEPT),
    kept = Math.min(count, share + holding),
    /* the ranks a tree past the map keeps (keepFar) hold the limbs too, on top of its share */
    first = Math.min(kept, share * FAR_SHARE + holding),
    firstRank = keepRank * FAR_SHARE,
    topRank = W.under ? 0.85 : small ? 0.74 : 1;
  order.sort((x, y) => x[0] - y[0]);
  for (let k = 0; k < count; k++) {
    const at = (from + order[k][1]) * STROKE_SIZE;
    data[at + 29] = order[k][0] < 0.5 ? 0 : 1;
    data[at + 28] =
      k + 0.5 < first || first === kept
        ? ((k + 0.5) / first) * firstRank
        : k < kept
          ? firstRank + ((k + 0.5 - first) / (kept - first)) * (keepRank - firstRank)
          : keepRank + ((k - kept + 0.5) / (count - kept)) * (topRank - keepRank);
  }
}
/* a coral has many strokes that show only near by, and a world under water some 13000 plants: where the eye never comes
   near one (its loop wanders no further out than 1.36 times W.ring, nor can it be steered: maxReach in eye.js) the
   strokes that it would never be seen to keep are not kept in memory either, on the scale the region is built for
   (builtFor in paint.js). reef: the coral stands round an island */
const farFrom = (x, z) => Math.hypot(x - W.mid[0], z - W.mid[1]) - W.ring * 1.36;
function prune(from, x, z, reef) {
  const far = farFrom(x, z) / builtFor.scale,
    range = reef ? builtFor.reef : builtFor.plants;
  if (far >= range.x) keepFirst(from, keepAt(far, range) + 0.03);
}
/* of the strokes of one plant, from..strokes.n, only those up to a rank */
function keepFirst(from, limit) {
  const data = strokes.a;
  let j = from;
  for (let i = from; i < strokes.n; i++)
    if (data[i * STROKE_SIZE + 28] <= limit) {
      if (i > j) data.copyWithin(j * STROKE_SIZE, i * STROKE_SIZE, i * STROKE_SIZE + STROKE_SIZE);
      j++;
    }
  if (j < strokes.n) leftOut = true;
  strokes.n = j;
}
/* a tree on land past the edge of the map is never nearer than some 160 units, and most are far further: of what a tree
   keeps at that distance (the ranks up to RANKD.z: TREE_KEPT strokes) it keeps the first FAR_SHARE, its stem, its body
   and the masses of its crown. There are thousands of them, and each stroke of theirs is drawn in every frame that
   looks their way. Above the standard scale it goes over into what a tree keeps at its distance: all of that at 2 */
const FAR_SHARE = 0.5;
function keepFar(from, x, z) {
  const least = RANKD.z * FAR_SHARE,
    {scale, plants} = builtFor;
  keepFirst(from, scale > 1 ? lerp(least, keepAt(farFrom(x, z) / scale, plants) + 0.03, Math.min(1, scale - 1)) : least);
}
/* did a plant of the region that is being painted leave strokes out of memory */
let leftOut = false;
/* a region's strokes in order of rank, so that it can draw only the first of them; the ranks, sorted, go with the mesh
 */
function byRank(strokeLayer) {
  const count = strokeLayer.n,
    data = strokeLayer.a;
  strokeLayer.max = Math.max(1, count);
  const order = new Uint32Array(count).map((_, i) => i),
    sorted = new Float32Array(strokeLayer.max * STROKE_SIZE),
    rankList = new Float32Array(count);
  order.sort((x, y) => data[x * STROKE_SIZE + 28] - data[y * STROKE_SIZE + 28]);
  for (let k = 0; k < count; k++) {
    sorted.set(data.subarray(order[k] * STROKE_SIZE, order[k] * STROKE_SIZE + STROKE_SIZE), k * STROKE_SIZE);
    rankList[k] = sorted[k * STROKE_SIZE + 28];
  }
  strokeLayer.a = sorted;
  return rankList;
}
/* how far the middles of a layer's strokes reach on the map, and a little more for the wind; and from how low to how
   high they go */
function reach(strokeLayer) {
  const data = strokeLayer.a,
    extent = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
  for (let i = 0; i < strokeLayer.n; i++) {
    const at = i * STROKE_SIZE,
      x = data[at + 4] * 0.5 + (data[at] + data[at + 8]) * 0.25,
      z = data[at + 6] * 0.5 + (data[at + 2] + data[at + 10]) * 0.25;
    if (x < extent[0]) extent[0] = x;
    if (x > extent[1]) extent[1] = x;
    if (z < extent[2]) extent[2] = z;
    if (z > extent[3]) extent[3] = z;
    const lowY = Math.min(data[at + 1], data[at + 9]),
      highY = Math.max(data[at + 1], data[at + 9]);
    if (lowY < extent[4]) extent[4] = lowY;
    if (highY > extent[5]) extent[5] = highY;
  }
  return [extent[0] - 4, extent[1] + 4, extent[2] - 4, extent[3] + 4, extent[4] - 1, extent[5] + 2];
}
const vary = (colour, amount) => {
  const gain = 1 + (random() - 0.5) * amount,
    shift = (random() - 0.5) * amount * 0.5;
  return handOn([colour[0] * gain * (1 + shift), colour[1] * gain, colour[2] * gain * (1 - shift)], colour);
};
const oneOf = choice =>
  choice ? (Array.isArray(choice[0]) ? choice[Math.floor(random() * choice.length)] : choice) : null;
/* A BLOCK of dark stone (blockHeaps, in bareland.js): it broke along its joints and has worn since, so it lies in courses,
   not in the round of a boulder: three flat marks one over the other, each a little out of line, dark at the foot and light
   on top, where the desert has varnished it; the same across them, for an eye at its end; and the light on the side toward
   the sun */
function block(rock, lightShare) {
  const s = rock.s,
    turn = random() * TAU,
    foot = heightAt(rock.x, rock.z) + (rock.up || 0),
    tall = s * between(0.6, 0.9),
    stone = times(W.ground.block, between(0.82, 1.2)),
    sunlit = lit(stone, [SUNH[0] * 0.75, 0.5, SUNH[2] * 0.75], lightShare, foot + tall / 2, 1.1),
    dark = mix3(lit(stone, [-SUNH[0] * 0.6, 0.35, -SUNH[2] * 0.6], lightShare * 0.7, foot + tall / 2), sunlit, 0.2),
    top = lit(times(stone, 1.4), [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3], lightShare, foot + tall),
    slant = between(-0.07, 0.07) * s,
    slab = (bearing, up, half, width, colour, dry, sunward = 0) => {
      const dx = Math.cos(bearing) * half,
        dz = Math.sin(bearing) * half,
        x = rock.x + SUNH[0] * sunward + between(-0.05, 0.05) * s,
        z = rock.z + SUNH[2] * sunward + between(-0.05, 0.05) * s;
      stroke(
        [x - dx, foot + up - slant, z - dz], [x, foot + up + width * 0.1, z], [x + dx, foot + up + slant, z + dz], width, colour,
        times(colour, 1.1), 0, dry, 0, 0, 0, 0
      );
    };
  for (const [bearing, share] of [[turn + Math.PI / 2, 0.8], [turn, 1]]) {
    slab(bearing, tall * 0.18, s * 0.6 * share, tall * 0.46, dark, 0.12);
    slab(bearing, tall * 0.5, s * 0.55 * share, tall * 0.46, mix3(dark, sunlit, 0.4), 0.12);
    slab(bearing, tall * 0.8, s * 0.43 * share, tall * 0.34, mix3(sunlit, top, 0.6), 0.25);
  }
  slab(Math.atan2(SUNH[0], -SUNH[2]) + between(-0.3, 0.3), tall * 0.42, s * 0.36, tall * 0.3, sunlit, 0.4, s * 0.3);
}
/* A ROUNDED BOULDER OF PALE GRANITE on a shore (shoreStones, in bareland.js): a whale's back of stone, wide and low or
   standing on its end, worn smooth. Round dabs one over the other, each smaller and higher and further to the sun than the
   one under it, so that the light goes round it; a dark foot where the tide wets it, and a rusty stain that ran down */
function granite(rock, lightShare) {
  const s = rock.s,
    tall = s * lerp(0.62, 1, rock.tall),
    foot = rock.y - tall * 0.2,
    slant = between(-0.12, 0.12) * tall,
    turn = random() * TAU,
    stone = times(W.ground.granite, between(0.88, 1.1)),
    wet = rock.y < SEA + 0.6 ? 0.6 : 0.86,
    dab = (up, half, width, sunward, albedo, normal, gain, dry) => {
      const x = rock.x + SUNH[0] * sunward * s,
        z = rock.z + SUNH[2] * sunward * s,
        y = foot + up * tall,
        dx = Math.cos(turn) * half * s,
        dz = Math.sin(turn) * half * s,
        colour = lit(albedo, normal, lightShare, y, gain);
      stroke([x - dx, y - slant, z - dz], [x, y + 0.05 * tall, z], [x + dx, y + slant, z + dz], width * tall, colour, times(colour, 1.06), 3, dry, 0, 0, 0, 0);
    };
  dab(0.36, 0.42, 0.78, 0, times(stone, wet), [-SUNH[0] * 0.7, 0.15, -SUNH[2] * 0.7], 0.8, 0.08);
  dab(0.52, 0.4, 0.8, 0.02, times(stone, 0.88), [-SUNH[0] * 0.3, 0.45, -SUNH[2] * 0.3], 0.92, 0.1);
  dab(0.62, 0.3, 0.58, 0.1, stone, [SUNH[0] * 0.5, 0.5, SUNH[2] * 0.5], 1, 0.2);
  dab(0.78, 0.2, 0.3, 0.13, times(stone, 1.08), [SUNH[0] * 0.4, 0.85, SUNH[2] * 0.4], 1.05, 0.35);
  if (s < 1.2) return;
  const side = between(-0.22, 0.22),
    [x, z] = [rock.x + SUNH[0] * 0.36 * s + Math.cos(turn) * side * s, rock.z + SUNH[2] * 0.36 * s + Math.sin(turn) * side * s],
    stain = lit(mix3(stone, [0.36, 0.24, 0.14], 0.5), [SUNH[0] * 0.6, 0.4, SUNH[2] * 0.6], lightShare, foot + tall * 0.5);
  stroke([x, foot + tall * 0.78, z], [x, foot + tall * 0.6, z], [x + 0.03 * s, foot + tall * 0.36, z], s * 0.08, stain, stain, 1, 0.6, 0, 0, 0, 0);
}
function boulder(rock, lightShare) {
  if (W.ground.block) return block(rock, lightShare);
  const size = rock.s,
    ground = W.ground,
    count = 1 + Math.floor(random() * 2.4);
  for (let i = 0; i < count; i++) {
    const offsetX = i ? between(-0.6, 0.6) * size : 0,
      offsetZ = i ? between(-0.6, 0.6) * size : 0,
      r = i ? size * between(0.6, 1) * 0.7 : stoneTop(rock),
      centre = [rock.x + offsetX, heightAt(rock.x + offsetX, rock.z + offsetZ) + r * 0.4, rock.z + offsetZ];
    const shadeColour = lit(ground.rock, [-SUNH[0] * 0.6, 0.2, -SUNH[2] * 0.6], lightShare * 0.6, centre[1], 0.85),
      lightColour = lit(
        W.snow ? SNOW_COLOR : ground.rock2, [SUNH[0] * 0.6, 0.7, SUNH[2] * 0.6], lightShare, centre[1], 1.1
      ),
      /* on salt the ground throws light back up into the shade of a stone: as dark as elsewhere it was a hole in the white */
      darkColour = ground.salt ? mix3(shadeColour, lightColour, 0.38) : shadeColour;
    stroke(
      [centre[0] - r * 0.7, centre[1] - r * 0.1, centre[2]], [centre[0], centre[1] + r * 0.05, centre[2]],
      [centre[0] + r * 0.7, centre[1] - r * 0.1, centre[2]], r * 1.05, darkColour, times(darkColour, 1.25), 3, 0.3, 0,
      0, 0, 0
    );
    stroke(
      [centre[0] - r * 0.4 + SUNH[0] * r * 0.25, centre[1] + r * 0.25, centre[2] + SUNH[2] * r * 0.25],
      [centre[0] + SUNH[0] * r * 0.25, centre[1] + r * 0.36, centre[2] + SUNH[2] * r * 0.25],
      [centre[0] + r * 0.4 + SUNH[0] * r * 0.25, centre[1] + r * 0.22, centre[2] + SUNH[2] * r * 0.25], r * 0.5,
      lightColour, times(lightColour, 1.2), 3, 0.5, 0, 0, 0, 0
    );
  }
}
/* the foot of a tree that broke off long ago: grey bare wood, thick at the ground, its top splintered, a dead limb or two,
   and the side the light is on. An owl sits on it: its top is flat and stands where the world says */
const OLD_WOOD = [0.27, 0.245, 0.215];
function brokenTrunk(stub, lightShare) {
  const {x, z, tall} = stub,
    foot = heightAt(x, z),
    thick = 0.3 + tall * 0.05,
    darkColour = lit(OLD_WOOD, [-SUNH[0] * 0.7, 0.2, -SUNH[2] * 0.7], lightShare, foot + tall * 0.6),
    lightColour = lit(times(OLD_WOOD, 1.45), [SUNH[0] * 0.8, 0.35, SUNH[2] * 0.8], lightShare, foot + tall * 0.6),
    up = (share, dx = 0, dz = 0) => [x + dx, foot + tall * share, z + dz];
  /* its foot spreads into the ground */
  stroke(up(-0.14), up(0.14), up(0.5), thick * 1.55, darkColour, darkColour, 1, 0.35, 0, 0, 0, 0);
  stroke(up(-0.06), up(0.5), up(1), thick, darkColour, times(darkColour, 1.15), 0, 0.3, 0, 0, 0, 0);
  const sideX = SUNH[0] * thick * 0.24,
    sideZ = SUNH[2] * thick * 0.24;
  stroke(up(-0.08, sideX, sideZ), up(0.5, sideX, sideZ), up(0.97, sideX, sideZ), thick * 0.5, lightColour,
    times(lightColour, 1.1), 0, 0.6, 0, 0, 0, 0);
  /* a tone between the two, so that it is round and not two boards */
  stroke(up(-0.08, sideX * 0.2, sideZ * 0.2), up(0.4, sideX * 0.2, sideZ * 0.2), up(0.94, sideX * 0.2, sideZ * 0.2), thick * 0.34,
    mix3(darkColour, lightColour, 0.45), mix3(darkColour, lightColour, 0.35), 0, 0.6, 0, 0, 0, 0);
  /* the splinters stand to one side of where it sits */
  const bearing = random() * TAU;
  for (let i = 0; i < 3; i++) {
    const angle = bearing + (i - 1) * 0.6,
      out = thick * 0.34,
      dx = Math.cos(angle) * out,
      dz = Math.sin(angle) * out;
    stroke(up(0.84, dx * 0.7, dz * 0.7), up(0.98, dx, dz), up(1, dx * 1.2, dz * 1.2 ).map((v, k) => v + (k === 1 ? between(0.12, 0.34) : 0)),
      thick * 0.3, i % 2 ? lightColour : darkColour, times(darkColour, 1.3), 1, 0.4, 0, 0, 0, 0);
  }
  for (let i = 0; i < 2; i++) {
    const angle = bearing + 2.4 + i * 1.7 + between(-0.3, 0.3),
      long = between(0.5, 1.1),
      from = between(0.45, 0.8);
    stroke(up(from), up(from, Math.cos(angle) * long * 0.55, Math.sin(angle) * long * 0.55).map((v, k) => v + (k === 1 ? 0.1 : 0)),
      up(from, Math.cos(angle) * long, Math.sin(angle) * long).map((v, k) => v + (k === 1 ? long * 0.45 : 0)),
      thick * 0.3, darkColour, times(darkColour, 1.3), 1, 0.4, 0, 0, 0, 0);
  }
}
/* the shadow a thing throws: a soft dark stroke on the ground, away from the sun, in the colour the ground has in the
   shade. tall, longest: how tall the thing is, and the longest its shadow gets (none: one that does not change): in a
   day that passes the light goes round, and the brush lays the shadow by where it stands (CAST) */
function castShade(x, z, length, width, opacity, tall, longest, own) {
  if (!day && shadeAt(x, z) < 0.35) return;
  const startX = x + SUNH[0] * length * 0.12,
    startZ = z + SUNH[2] * length * 0.12,
    endX = x - SUNH[0] * length,
    endZ = z - SUNH[2] * length,
    midX = (startX + endX) / 2,
    midZ = (startZ + endZ) / 2,
    midHeight = heightAt(midX, midZ);
  if (day ? heightAt(x, z) < SEA - 1 : midHeight < SEA + 0.15) return;
  const normal = normalAt(midX, midZ);
  /* over the lip of a river bank it hung in the air, a dark slab (amazon.js) */
  if (W.biomeDef.greatriver && normal[1] < 0.975) return;
  const colour = own || lit(groundAlb(midX, midZ, midHeight, normal[1]), normal, 0, midHeight, 0.8),
    index = put(
      shadowStrokes, startX, heightAt(startX, startZ) + 0.28, startZ, midX, midHeight + 0.3, midZ, endX,
      Math.max(heightAt(endX, endZ), SEA) + 0.28, endZ, width, colour, times(colour, 1.12), 4, birth - 0.3, 0.3,
      opacity, random()
    );
  lie(shadowStrokes, index, normal);
  if (day) shadowStrokes.a.set([x, heightAt(x, z), z, width, tall || 0, longest || 0, tall ? 0 : length], index);
}

/* a plant far off, past the edge of the map where the eye never comes: its dark body and the light on it, two or three
   strokes */
function farForm(x, y, z, height, species, lightShare) {
  const def = species.def,
    leaf = oneOf(species.leaf) || mix3(def.trunk, [0.3, 0.26, 0.22], 0.4),
    bare = !species.leaf,
    sway = height * 0.012,
    width = def.w || 0.3;
  const darkColour = faces(
      lit(leaf, [-SUNH[0] * 0.5, 0.25, -SUNH[2] * 0.5], lightShare * 0.55, y + height * 0.5, 0.82), HEART,
      lightShare * 0.55
    ),
    lightColour = lit(leaf, [SUNH[0] * 0.6, 0.7, SUNH[2] * 0.6], lightShare, y + height * 0.7, 1.08),
    dry = bare ? 0.85 : 0.35;
  if (
    def.form === 'spire' ||
    def.form === 'column' ||
    def.form === 'bamboo' ||
    def.form === 'cactus' ||
    def.form === 'kelp' ||
    def.form === 'wands'
  ) {
    const r = height * Math.min(width, 0.3) * 1.1;
    stroke(
      [x, y, z], [x, y + height * 0.5, z], [x, y + height, z], r * 2, darkColour, vary(times(darkColour, 1.2), 0.15), 1,
      dry, 0, sway, 0.15, 0
    );
    stroke(
      [x + SUNH[0] * r * 0.4, y + height * 0.1, z + SUNH[2] * r * 0.4],
      [x + SUNH[0] * r * 0.45, y + height * 0.5, z + SUNH[2] * r * 0.45],
      [x + SUNH[0] * r * 0.1, y + height * 0.95, z + SUNH[2] * r * 0.1], r, lightColour, times(lightColour, 1.2), 1,
      dry + 0.15, 0, sway, 0.25, 0
    );
    return;
  }
  const low = def.small || def.form === 'dome' || def.form === 'fan',
    r = height * width * 0.5,
    radiusY = low ? height * 0.5 : Math.min(r * 0.8, height * 0.45),
    crownY = low ? y + height * 0.5 : y + height - radiusY;
  if (!low) {
    const trunkColour = lit(def.trunk, [-SUNH[0], 0.2, -SUNH[2]], lightShare, y + height * 0.3);
    stroke(
      [x, y - 0.2, z], [x, y + (crownY - y) * 0.5, z], [x, crownY, z], height * 0.045 + 0.14, trunkColour,
      times(trunkColour, 1.3), 1, 0.3, 0, 0, 0, 0
    );
  }
  stroke(
    [x, crownY - radiusY * 0.8, z], [x, crownY, z], [x, crownY + radiusY * 0.8, z], r * 2.1, darkColour,
    vary(times(darkColour, 1.2), 0.15), W.under ? 3 : leafage(2, r * 2.1, 0.4), dry, sway * 0.8, sway, 0.2, 0
  );
  stroke(
    [x + SUNH[0] * r * 0.35, crownY - radiusY * 0.1, z + SUNH[2] * r * 0.35],
    [x + SUNH[0] * r * 0.35, crownY + radiusY * 0.3, z + SUNH[2] * r * 0.35],
    [x + SUNH[0] * r * 0.3, crownY + radiusY * 0.75, z + SUNH[2] * r * 0.3], r * 1.3, lightColour,
    vary(times(lightColour, 1.15), 0.2), W.under ? 3 : leafage(0, r * 1.3, 0.4), dry + 0.1, sway * 0.8, sway, 0.3, 0
  );
}
/* how high a plant stands (firstRoll: the first of its own dice), and how wide and how long its shadow lies on land */
const highOf = (plant, def, firstRoll) =>
  lerp(def.h[0], def.h[1], plant.s - 0.5 > 0 ? Math.min(1, (plant.s - 0.5) * 1.6) : 0) * (0.9 + 0.2 * firstRoll);
const wideOf = (def, height) =>
  def.form === 'column' ||
  def.form === 'cactus' ||
  def.form === 'wands' ||
  def.form === 'bamboo' ||
  def.form === 'kelp' ||
  def.form === 'fan' ||
  def.form === 'snag'
    ? height * 0.18
    : def.pillar
      ? height * def.pillar * 1.25 /* a baobab that is a column throws the shadow of a post */
      : def.form === 'spire'
      ? height * def.w * 1.5
      : def.form === 'shrub' || def.form === 'dome'
        ? height * def.w * 0.9
        : height * def.w * 1.7;
const longer = def => (def.form === 'shrub' ? 1.1 : 0.95),
  longOf = (def, height) => Math.min(height * shadowLength, 46) * longer(def);
/* what throws a shadow on the land, for a light that goes round (paint.js): each its place, how tall, the longest its
   shadow gets, half how wide it is, how deep */
hooks.throwing = () =>
  W.under
    ? []
    : W.plants.flatMap(plant => {
      if (plant.reef) return [];
      const def = W.flora[plant.species].def,
        height = highOf(plant, def, mkRng(plant.r * 1e9)());
      return [[
        plant.x, plant.z, height * longer(def), 46 * longer(def), Math.max(wideOf(def, height), 0.5) / 2,
        def.form === 'shrub' ? 0.6 : 0.74
      ]];
    });
/* the shadows of the plants that fall within r of (cx, cz), as castShade lays them: shade(x, z) is how deep they lie at
   a place, 0 to 1. What is painted on the ground there after the shadow (sward.js) must take its light from this, or it
   lies lit in the shade */
function shades(cx, cz, r) {
  const bands = [];
  for (const plant of W.plants) {
    if (Math.abs(plant.x - cx) > r + 48 || Math.abs(plant.z - cz) > r + 48) continue;
    const def = W.flora[plant.species].def,
      height = highOf(plant, def, mkRng(plant.r * 1e9)()),
      length = longOf(def, height),
      width = Math.max(wideOf(def, height), 0.5);
    const startX = plant.x + SUNH[0] * length * 0.12,
      startZ = plant.z + SUNH[2] * length * 0.12,
      endX = plant.x - SUNH[0] * length,
      endZ = plant.z - SUNH[2] * length;
    if (
      Math.min(startX, endX) - width > cx + r ||
      Math.max(startX, endX) + width < cx - r ||
      Math.min(startZ, endZ) - width > cz + r ||
      Math.max(startZ, endZ) + width < cz - r ||
      shadeAt(plant.x, plant.z) < 0.35 ||
      heightAt((startX + endX) / 2, (startZ + endZ) / 2) < SEA + 0.15
    )
      continue;
    const dx = endX - startX,
      dz = endZ - startZ,
      span = Math.hypot(dx, dz);
    if (span < 0.01) continue;
    bands.push([startX, startZ, dx / span, dz / span, 1 / span, 2 / width, def.form === 'shrub' ? 0.6 : 0.74]);
  }
  return (x, z) => {
    let clear = 1;
    for (const band of bands) {
      const ax = x - band[0],
        az = z - band[1],
        t = (ax * band[2] + az * band[3]) * band[4];
      if (t <= 0 || t >= 1) continue;
      const u = (ax * band[3] - az * band[2]) * band[5];
      if (u <= -1 || u >= 1) continue;
      const depth = (1 - u * u) * Math.sin(Math.PI * t);
      clear *= 1 - depth * depth * band[6];
    }
    return (1 - clear) * 0.6;
  };
} /* .6: the glaze is thin paint, and lets the lit ground through */
/* in a closed wood (density) the trees stand in each other's shade: the light is in the crowns, and what is below them,
   the trunks and the shrubs between, is in the dark. The more so the lower the sun; not under a closed sky */
function crowded(from, y, height, density, small) {
  const darkness = density * (0.5 * SUNK + 0.5 * BACK);
  if (darkness < 0.03) return;
  const data = strokes.a;
  for (let i = from; i < strokes.n; i++) {
    const at = i * STROKE_SIZE,
      scale = small
        ? 1 - 0.3 * darkness
        : lerp(1 - 0.38 * darkness, 1 + 0.1 * darkness, smooth(0.4, 0.85, (data[at + 5] - y) / height));
    for (const slot of [12, 13, 14, 16, 17, 18]) data[at + slot] *= scale;
  }
}
/* a region's trees, shrubs and boulders, and their shadows. A generator, as hooks.herbs below: paint.js lets it go on
   for some milliseconds a frame (a reef region takes 30), and between two pieces other things are painted, so the
   layers are taken up again; a stroke is born after the region has come to stand (LATE) */
const LATE = 0.35,
  CELLS = 4;
hooks.plants = function* (region, early) {
  if (lineupPlants && lineupPlants.W !== W) lineupPlants = null;
  const source = lineupPlants || W,
    list = source.plantsIn[region.k],
    biome = W.biomeDef;
  let count = 0,
    thinned = false;
  /* under water, where the eye comes near, a region is cut in CELLS by CELLS pieces: all stand close by there and have
     many strokes, and each piece draws only those that its own nearest plant still keeps. On land too (step 36), where
     the eye can come within the 200 units in which a tree lets its strokes go: a piece is also left out when it is not
     in the picture, and has its strokes as fine as its own distance asks (paint.js). In the mangrove that is 1.7 ms of
     a frame */
  const pieces =
      (W.under || !region.rim) &&
      Math.hypot(region.cx - W.mid[0], region.cz - W.mid[1]) - W.ring * 1.36 < (W.under ? 110 : 200)
        ? CELLS
        : 1,
    layers = [],
    reefLayers = [] /* the corals of a reef round the land, apart: they are painted before the sea (UNDER_THE_SEA) */,
    shadowLayer = layer(Math.max(16, list.length * 2 + 8)),
    layerAt = (x, z, layers) => {
      const cellOf = v => Math.min(pieces - 1, Math.max(0, Math.floor((v / REGION + 0.5) * pieces))),
        index = pieces < 2 ? 0 : cellOf(z - region.cz) * pieces + cellOf(x - region.cx);
      return (
        layers[index] ||
        (layers[index] = layer(
          Math.max(
            64,
            Math.ceil(list.length / pieces / pieces) *
              (W.under ? (pieces < 2 ? 12 : 60) : region.rim ? 8 : pieces < 2 ? 26 : 52)
          )
        ))
      );
    };
  for (const placed of list) {
    if (!(count++ % 8) && count > 1) yield;
    strokes = layerAt(placed.x, placed.z, placed.reef ? reefLayers : layers);
    shadowStrokes = shadowLayer;
    leftOut = false;
    random = mkRng(placed.r * 1e9);
    const species = source.flora[placed.species],
      def = species.def,
      height = Math.min(highOf(placed, def, random()), W.under && placed.room ? placed.room : 1e9);
    birth = Math.max(early ? startTime + 4 + random() * 4.5 : 0, NOW + LATE + random() * 1.5);
    const lightShare = sunVis(placed.x, placed.y + height * 0.7, placed.z),
      density = def.solo
        ? 0
        : smooth(biome.woodAt, biome.woodAt + 0.16, woodAt(W, placed.x, placed.z)) * Math.min(1, biome.cover);
    /* a far form is two or three strokes already: it keeps them all (rank 0) */
    /* past the edge of the map, where the eye never comes: under water, and of a shrub, a far form of two or three
       strokes, which keeps them all (rank 0). A tree on land is the tree itself, of which only the first of what a far
       tree keeps is kept (keepFar): through the long lens a far form of two round dabs on a stem stood large, as a
       mushroom, and a spruce's as a crystal (the owner, 2026-12-20) */
    const from = strokes.n,
      past = Math.max(Math.abs(placed.x), Math.abs(placed.z)) > HALF + 70;
    currentRank = 1;
    /* a coral of the reef round an island (world.js: corals), seen from above through the water: painted as on a sea
       floor, and no higher than the water and the way of the eye let it grow (room: world.js). What lies low between
       them (gardens) is painted as the floor of a world under water is near by, with the brush of the corals */
    if (placed.reef) {
      const tall = Math.min(height, placed.room);
      lightReef(1);
      if (def.kind)
        for (const closeUp of [0, 1])
          floorP(
            reefFloor, closeUp, Math.floor(placed.r * 1e9) + 1, def, placed.x, placed.z, tall, colOf(def),
            normalAt(placed.x, placed.z), lightShare, heightAt
          );
      else rooted(brush, dice, placed.x, placed.y, placed.z, tall, species, lightShare);
      lightReef(0);
      ranks(from, def.form !== 'kelp');
      prune(from, placed.x, placed.z, true);
      thinned ||= leftOut;
      continue;
    }
    if (past && (W.under || def.small)) {
      currentRank = 0;
      farForm(
        placed.x, placed.y, placed.z, W.under ? Math.min(height, SURF - 0.7 - placed.y) : height, species, lightShare
      );
    } else {
      if (W.under) rooted(brush, dice, placed.x, placed.y, placed.z, height, species, lightShare);
      else if (!tree(brush, dice, placed.x, placed.y, placed.z, height, species, lightShare, density))
        plant(brush, dice, placed.x, placed.y, placed.z, height, species, lightShare, density);
      currentRank = 1;
      if (!W.under) crowded(from, placed.y, height, density, def.small);
      ranks(from, W.under ? def.form !== 'kelp' : def.small);
      if (W.under) prune(from, placed.x, placed.z);
      else if (past) keepFar(from, placed.x, placed.z);
    }
    thinned ||= leftOut;
    const wide = wideOf(def, height);
    /* under water the sun stands high and its light is spread: a coral has its shade about its foot */
    if (W.under && def.form !== 'kelp')
      castShade(placed.x, placed.z, height * def.w * 0.75 + 0.1, height * def.w * 1.3 + 0.1, 0.62);
    else
      castShade(
        placed.x, placed.z, longOf(def, height), Math.max(wide, 0.5), def.form === 'shrub' ? 0.6 : 0.74,
        height * longer(def), 46 * longer(def)
      );
    /* what grows low between the shrubs of a thicket: a soft dark patch about the foot of each, of the meadow and some
       of its leaf, that runs into those of the next. Without it a thicket seen from high up on a bright meadow was
       dark dots on green. Not in the snow or on sand, where nothing does */
    if (def.form === 'shrub' && species.leaf && !W.snow && !W.under) {
      const albedo = groundAlb(placed.x, placed.z, placed.y, 1),
        green = smooth(0.02, 0.09, albedo[1] - albedo[0]);
      if (green > 0.1) {
        const patch = Math.max(wide, 0.5) * 2.4 + 2.5;
        castShade(
          placed.x, placed.z, patch * 0.75, patch, 0.85 * green, 0, 0,
          lit(mix3(albedo, oneOf(species.leaf), 0.4), [0, 1, 0], shadeAt(placed.x, placed.z), placed.y, 0.5)
        );
      }
    }
  }
  yield;
  shadowStrokes = shadowLayer;
  currentRank = 0;
  if (!lineupPlants && !W.biomeDef.bergs) /* those of an ice coast: bergs.js */
    for (const rock of W.boulders) {
      if (Math.abs(rock.x - region.cx) > REGION / 2 || Math.abs(rock.z - region.cz) > REGION / 2) continue;
      strokes = layerAt(rock.x, rock.z, layers);
      random = mkRng(rock.r * 1e9);
      birth = Math.max(early ? startTime + 3.5 + random() * 3 : 0, NOW + LATE + random());
      if (rock.granite) granite(rock, shadeAt(rock.x, rock.z));
      else if (rock.block) lavaBlock(stroke, W, rock, shadeAt(rock.x, rock.z), random);
      else boulder(rock, shadeAt(rock.x, rock.z));
      castShade(rock.x, rock.z, Math.min(rock.s * 0.9 * shadowLength, 8), rock.s * 1.3, 0.7, rock.s * 0.9, 8);
    }
  /* the skin of bare lava, as far as the eye comes near; and what lies on a bank of black sand */
  const skins = lineupPlants || region.rim ? [] : [W.lava && (W.ground.moss ? mossSkin : lavaSkin), W.ground.bank && bankSkin];
  for (const [which, skin] of skins.entries()) {
    if (!skin) continue;
    const dice = mkRng(region.k * 7919 + W.seed * 13 + 5 + which * 101);
    let layer = null;
    const lay = (...given) => {
      strokes = layer || (layer = layerAt(given[1][0], given[1][2], layers));
      return stroke(...given);
    };
    yield* skin(
      lay, rank => (currentRank = rank), W, region.cx, region.cz, REGION, shadeAt, dice,
      () => {
        layer = null;
        random = dice;
        birth = Math.max(early ? startTime + 3.5 + dice() * 3 : 0, NOW + LATE + dice());
      }
    );
    currentRank = 0;
  }
  /* the stubs an owl sits on (world.js) */
  if (!lineupPlants)
    for (const stub of W.stubs) {
      if (Math.abs(stub.x - region.cx) > REGION / 2 || Math.abs(stub.z - region.cz) > REGION / 2) continue;
      strokes = layerAt(stub.x, stub.z, layers);
      random = mkRng(stub.r * 1e9);
      birth = Math.max(early ? startTime + 3.5 + random() * 3 : 0, NOW + LATE + random());
      brokenTrunk(stub, shadeAt(stub.x, stub.z));
      castShade(stub.x, stub.z, Math.min(stub.tall * shadowLength, 14), 0.5, 0.7, stub.tall, 24);
    }
  /* the puffballs and the fly agarics (fungi.js) */
  const mushrooms = lineupPlants
    ? lineupPlants.low.map(low => ({def: low.d, each: [{x: low.x, z: low.z, h: low.hh, seed: low.id}]}))
    : W.fungi;
  for (const {def, each} of mushrooms) {
    if (!isLarge(def)) continue;
    let dark = null;
    for (const body of each) {
      if (Math.abs(body.x - region.cx) > REGION / 2 || Math.abs(body.z - region.cz) > REGION / 2) continue;
      strokes = layerAt(body.x, body.z, layers);
      random = mkRng(body.seed);
      birth = Math.max(early ? startTime + 7 + random() * 3 : 0, NOW + LATE + random());
      const y = heightAt(body.x, body.z),
        lightShare = shadeAt(body.x, body.z) * (1 - (dark ||= shades(body.x, body.z, 4))(body.x, body.z));
      large(
        brush, body.seed, def, body.x, y, body.z, body.h, colOf(def), meadowAlb(body.x, body.z), lightShare, body.age, body.turn
      );
      castShade(body.x, body.z, Math.min(body.h * shadowLength, 1.2), body.h * 1.1, 0.6, body.h, 1.2);
    }
    if (dark) yield;
  }
  yield;
  const parts = [];
  for (const cellLayers of [layers, reefLayers])
    for (const cellLayer of cellLayers)
      if (cellLayer && cellLayer.n) {
        const rankList = byRank(cellLayer);
        parts.push({
          M: strokeMesh(cellLayer, cellLayers === reefLayers ? reefMaterial : treeMaterial, 8), rk: rankList,
          box: reach(cellLayer), d: 0, cut: pieces > 1, reef: cellLayers === reefLayers
        });
        if (pieces > 1 && !(parts.length % 4)) yield;
      }
  const shadowMesh = hang(strokeMesh(shadowLayer, shadeMaterial, 4), 4.5);
  for (const part of parts) hang(part.M, part.reef ? UNDER_THE_SEA : 7);
  /* thinned: on a higher scale it would have more strokes in memory */
  return {Ms: [...parts.map(part => part.M), shadowMesh], parts, sm: shadowMesh, thinned};
};

/* THE LINE-UP (the kind skill): the named kinds (keys of FLORA) in a row from (x, z) along x (or options.a: the way the
   row runs, in radians from x toward z), in place of this world's plants, as they are in season options.season (the
   world's own if not given). options.n of each, side by side along z, options.gap apart (else by the widest crown);
   options.s how tall, 0 to 1 between the kind's least and greatest height (.8). Low plants (keys of LOW: grasses,
   reeds, flowers, cushions) stand as a patch of options.n (7) each, options.gap (2) apart. Only what is painted
   changes: the world is as it was, and lineup() with no kinds, or a reload, gives the world's own plants back. It gives
   where each kind stands */
let lineupPlants = null;
export function lineup(keys, x = 0, z = 0, options = {}) {
  const out = [];
  lineupPlants = null;
  if (keys && keys.length) {
    const season = options.season || W.season,
      count = options.n || 1,
      cosA = Math.cos(options.a || 0),
      sinA = Math.sin(options.a || 0);
    let along = 0;
    const height = 0.5 + (options.s === undefined ? 0.8 : options.s) / 1.6,
      leafOf = def =>
        def.leaf
          ? season in def.leaf
            ? def.leaf[season]
            : def.leaf.all !== undefined
              ? def.leaf.all
              : def.leaf.summer !== undefined
                ? def.leaf.summer
                : Object.values(def.leaf)[0]
          : null;
    lineupPlants = {W, plantsIn: W.plantsIn.map(() => []), flora: [], low: []};
    for (const key of keys) {
      const lowDef = LOW[key] && growsAs(key, {season, biome: W.biome, snow: W.snow});
      if (lowDef) {
        const gap = options.gap || 2,
          count = options.n || 7;
        along += gap * 0.5;
        for (let j = 0; j < count; j++) {
          const angle = j * 2.4,
            fromCentre = gap * 0.36 * Math.sqrt(j / count),
            plantX = x + cosA * along + Math.cos(angle) * fromCentre,
            plantZ = z + sinA * along + Math.sin(angle) * fromCentre;
          lineupPlants.low.push({
            d: lowDef,
            x: plantX,
            z: plantZ,
            hh: lerp(
              lowDef.h[0], lowDef.h[1], options.s === undefined ? 0.5 + 0.5 * ((j * 0.618 + 0.3) % 1) : options.s
            ),
            id: out.length * 101 + j * 7 + 1
          });
        }
        out.push({k: key, x: +(x + cosA * along).toFixed(1), z: +(z + sinA * along).toFixed(1), h: lowDef.h});
        along += gap * 0.5;
        continue;
      }
      const def = FLORA[key];
      if (!def) continue;
      const index = lineupPlants.flora.length,
        width = def.h[1] * (def.w || 0.3) * 2.2,
        gap = options.gap || Math.max(width, 3);
      lineupPlants.flora.push({
        key: key, def: def, share: 1, leaf: leafOf(def),
        bloom: (def.bloom && (def.bloom[season] || def.bloom.all)) || null
      });
      along += gap * 0.5;
      for (let j = 0; j < count; j++) {
        const across = (j - (count - 1) / 2) * gap,
          plantX = x + cosA * along - sinA * across,
          plantZ = z + sinA * along + cosA * across,
          plant = {
            x: plantX, z: plantZ, y: heightAt(plantX, plantZ), species: index, s: height,
            r: ((index * 7.13 + j * 3.1) * 0.618) % 1
          };
        lineupPlants.plantsIn[
          Math.min(REGIONS - 1, Math.max(0, Math.floor((plantZ + AREA_HALF) / REGION))) * REGIONS +
            Math.min(REGIONS - 1, Math.max(0, Math.floor((plantX + AREA_HALF) / REGION)))
        ].push(plant);
      }
      out.push({k: key, x: +(x + cosA * along).toFixed(1), z: +(z + sinA * along).toFixed(1), h: def.h});
      along += gap * 0.5;
    }
  }
  for (const region of regions) for (const tile of region.tiles) dropTile(tile);
  for (const region of regions)
    if (region.pl) {
      for (const mesh of region.pl.Ms) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      region.pl = null;
    }
  for (const region of regions) region.work = null;
  return out;
}
/* THE LOW GROWTH, a tile of it (paint.js) at a level (herbs.js, which paints each plant; under water seabed.js): one
   plant or clump to a step of the ground or so. Grass takes the colour of the meadow it stands in; reeds stand in beds
   along the water; flowers where their kind has its fields (paint.js tints the ground there), in the open, under the
   trees or along the shore. Each step has dice of its own, so both levels find the same plants. It is a generator:
   paint.js lets it go on for some milliseconds a frame, and between two pieces other things are painted (so the brush
   is set again). */
const LOW_STEPS = 36,
  STEP_SIZE = REGION / LOW_STEPS,
  RIPE = {spring: 0.25, wet: 0.7, summer: 0.9, winter: 0.6};
const layOn = (
  rank, p0, p1, p2, width, c1, c2, shape, dry, swayStart, swayEnd, translucent, glow, grow, from, reachTo, normal
) => {
  const i = put(
    strokes, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], width, capped(c1), capped(c2), shape, birth,
    dry, 1, random()
  ),
    data = strokes.a;
  more(strokes, i, swayStart, swayEnd, translucent, glowOf(c1, glow));
  if (normal) lie(strokes, i, normal);
  data[i + 28] = rank;
  data[i + 29] = grow;
  data[i + 30] = from;
  data[i + 31] = reachTo;
  birth += 0.014;
};
/* WHAT STANDS ON ONE STEP OF THE GROUND (ci, cj: which step), by dice of its own, so that the painter finds the same
   plants at both levels, and the eye (plots, below) the same as the painter. begin(x, z, normal, above) is called once
   where anything may grow at all: the step's middle, the way the ground faces, its height; then out(kind, its dice, x,
   z, how high) for each plant. lowKinds: the grasses of the meadow (a world has two, each with its own stretches), the
   reed, the flowers and cushions, and which way what is planted in rows runs */
const UP_NORMAL = [0, 1, 0];
/* how thick the flowers and cushions of one kind (lowKind, of W.low) stand at a place: in its fields, under the trees,
   along the shore or in stretches of the open */
/* how much of what grows there finds hold: nothing on a dune's sand or on a clay pan (dunes.js), nor on
   bare lava (lava.js) */
const openAt = (x, z) =>
  W.turf && W.turf.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + 1.5) ? 0.12 :
  W.dunes ? 1 - W.dunes.bareAt(x, z) : W.lava ? 1 - W.lava.at(x, z) : W.stacks && W.stacks.at(x, z, 0.6) ? 0 : 1;
const stand = (lowKind, x, z, above, wood) => {
  /* on land that is mostly bare the flowers stand where the grass does, and hardly any between: else they are a pattern */
  const thickness =
    standAnywhere(lowKind, x, z, above, wood) * openAt(x, z) *
    (W.biomeDef.drifts ? 0.05 + 0.75 * smooth(0.25, 0.8, driftAt(W, x, z)) : 1);
  return thickness > 0 ? thickness * inBelt(W, lowKind.key, above) : thickness;
};
function standAnywhere(lowKind, x, z, above, wood) {
  const field = FIELDS.find(other => other.low === lowKind),
    def = lowKind.def;
  if (field) return fieldMask(field, x, z, above) * 1.5; /* its belt too is in there: it colours the ground */
  if (def.floor)
    return def.where === 'shore'
      ? (1 - smooth(1.8, 3.6, above)) * smooth(0.5, 0.6, fieldAt(W, x, z, lowKind.k + 5)) * 0.6
      : (def.where === 'wood' ? wood : 1 - wood) *
          smooth(0.55, 0.65, fieldAt(W, x, z, lowKind.k + 5)) *
          0.5; /* what covers the ground: in stretches, a patch here and there */
  if (def.where === 'rim') return rimAt(lowKind, x, z, above) * 1.2;
  if (def.where === 'wood') return wood * smooth(0.5, 0.6, fieldAt(W, x, z, lowKind.k + 5)) * 1.2;
  if (def.where === 'shore') return (1 - smooth(1.6, 3.2, above)) * smooth(0.46, 0.56, fieldAt(W, x, z, lowKind.k + 5));
  if (def.where === 'water') return 0; /* on the water: lilies (sow) */
  return smooth(0.52, 0.62, fieldAt(W, x, z, lowKind.k + 5)) * (1 - wood) * 0.8;
}
/* a flower that comes in several colours (tints): most have the first; in patches of their own most have the second; and
   one in three has any of them, so that a drift is never of one colour */
function tintAt(def, id, x, z) {
  const roll = (id * 0.6180339887) % 1,
    patch = fbm(x * 0.045 + W.nz * 1.7, z * 0.045 + W.nx * 2.3, 2);
  if (roll < 0.36) return def.tints[Math.floor((roll / 0.36) * def.tints.length)];
  return def.tints[patch > 0.58 ? 1 : 0];
}
function lowKinds() {
  const rowAngle = mkRng(W.seed * 5 + 1)() * TAU;
  return {
    B: W.biomeDef, grasses: W.low.filter(kind => kind.def.kind === 'grass'),
    reed: W.low.find(kind => kind.def.kind === 'reed'), lily: W.low.find(kind => kind.def.kind === 'lily'),
    flowers: W.low.filter(kind => !['grass', 'reed', 'fungus', 'lily'].includes(kind.def.kind)), rc: Math.cos(rowAngle),
    rs: Math.sin(rowAngle)
  };
}
/* THE LILIES lie on still water that is as deep as they like (LILY.deep: from, to), in rafts with open water between:
   how much of a place they cover, 0 to 1 */
const LILY = {deep: [0.42, 2.1], raft: [0.47, 0.56]},
  lilyAt = (x, z, depth) =>
    smooth(LILY.deep[0], LILY.deep[0] + 0.12, depth) * (1 - smooth(LILY.deep[1] - 0.7, LILY.deep[1], depth)) *
    smooth(LILY.raft[0], LILY.raft[1], fbm(x * 0.042 + W.nz * 1.1, z * 0.042 + W.nx * 0.7, 2));
function sow(ci, cj, {B, grasses, reed, lily, flowers, rc, rs}, begin, out) {
  const stepDice = mkRng(Math.imul(ci, 73856093) ^ Math.imul(cj, 19349663) ^ Math.imul(W.seed, 83492791)),
    stepBetween = (a, b) => a + (b - a) * stepDice(),
    newId = () => Math.floor(stepDice() * 1e9) + 1;
  const x = (ci + stepDice()) * STEP_SIZE - AREA_HALF,
    z = (cj + stepDice()) * STEP_SIZE - AREA_HALF,
    height = heightAt(x, z),
    above = height - SEA;
  if (above < -0.4) {
    if (lily && stepDice() < lilyAt(x, z, -above) * 0.9) {
      begin(x, z, UP_NORMAL, above);
      out(lily.def, newId(), x, z, stepBetween(lily.def.h[0], lily.def.h[1]));
    }
    return;
  }
  const normal = normalAt(x, z);
  if (normal[1] < 0.86) return;
  /* on an ice coast nothing grows through the snow, nor where the penguins tread */
  if (B.snowline && (snowAt(x, z) > 0.4 || guanoAt(W, x, z) > 0.25)) return;
  const open = openAt(x, z);
  if (open < 0.02) return;
  begin(x, z, normal, above);
  /* reeds: beds in the shallows and on the wet shore */
  if (reed && above < 0.9) {
    if (fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52) && stepDice() < 0.8) {
      const def = reed.def;
      for (let k = 0; k < 3; k++)
        out(def, newId(), x + stepBetween(-0.7, 0.7), z + stepBetween(-0.7, 0.7), stepBetween(def.h[0], def.h[1]));
    }
  }
  if (above < W.banks.grass[0]) {
    /* below the grass there is only what stands round the water of a salt lake (rimAt in paint.js) */
    for (const lowKind of flowers)
      if (lowKind.def.where === 'rim' && stepDice() < rimAt(lowKind, x, z, above) * 1.2)
        for (let k = 0; k < 2; k++)
          out(
            lowKind.def, newId(), x + stepBetween(-0.8, 0.8), z + stepBetween(-0.8, 0.8),
            stepBetween(lowKind.def.h[0], lowKind.def.h[1])
          );
    return;
  }
  const wood = smooth(B.woodAt, B.woodAt + 0.13, woodAt(W, x, z)) * Math.min(1, B.cover);
  /* under water: sea grass and the crusts in fields of their own, what lies and sits on the floor between the corals */
  if (W.under) {
    for (const lowKind of W.low) {
      const field = FIELDS.find(other => other.low === lowKind),
        thickness = field
          ? fieldMask(field, x, z, above) * 1.5
          : smooth(0.52, 0.62, fieldAt(W, x, z, lowKind.k + 5)) * (1 - wood) * 0.8;
      if (thickness > 0 && stepDice() <= thickness * lowKind.amount * scarce(lowKind.def))
        out(
          lowKind.def, newId(), x + stepBetween(-0.4, 0.4), z + stepBetween(-0.4, 0.4),
          stepBetween(lowKind.def.h[0], lowKind.def.h[1])
        );
    }
    return;
  }
  const grass = grasses[grasses.length > 1 && fieldAt(W, x, z, 7) > 0.5 ? 1 : 0];
  /* tufts and loose flowers stand in patches, thick here and thin there, with ground between that the brush alone
     covers: one to every step of the ground they were a pattern (step 58). Not the fields of flowers, which are meant
     thick */
  const clumps = smooth(0.4, 0.58, fbm(x * 0.085 + W.nx * 1.3, z * 0.085 + W.nz * 1.7, 2)),
    thin = grass && (grass.def.silk || grass.def.close) ? 0.75 : 0.3,
    even = grass && grass.def.dense ? 0.85 : 0,
    /* thin, of a region: how thick the low plants stand, where bushes take their place (heathland.js) */
    patchy = Math.max(even, thin + (1 - thin) * clumps) * (B.drifts ? driftAt(W, x, z) : 1) * (B.thin || 1);
  if (
    grass &&
    stepDice() < (grass.def.sparse || 1) * (1 - 0.6 * wood) * (W.snow ? 0.3 : 1) * smooth(...W.banks.grass, above) * patchy * open
  )
    out(
      grass.def, newId(), x, z,
      stepBetween(grass.def.h[0], grass.def.h[1]) * (0.8 + 0.5 * fbm(x * 0.03 + W.nz, z * 0.03 + W.nx, 2))
    );
  /* a grass that covers the land (dense: how many tufts more to a step): a sea of it, not a meadow */
  for (let k = 0; grass && k < (grass.def.dense || 0); k++)
    if (stepDice() < smooth(...W.banks.grass, above) * (1 - 0.8 * wood) * open)
      out(
        grass.def, newId(), x + stepBetween(-0.85, 0.85), z + stepBetween(-0.85, 0.85),
        stepBetween(grass.def.h[0], grass.def.h[1]) * (0.75 + 0.6 * fbm(x * 0.03 + W.nz, z * 0.03 + W.nx, 2))
      );
  /* feather grass in flower stands closer, and so does a tussock that covers a steppe by itself (close): more of it
     between the tussocks */
  if (grass && (grass.def.silk || grass.def.close) && above > W.banks.grass[1])
    for (let k = 1; k < (grass.def.crowd || 1); k++)
      if (stepDice() < patchy * open * (1 - 0.6 * wood))
        out(
          grass.def, newId(), x + stepBetween(-0.85, 0.85), z + stepBetween(-0.85, 0.85),
          stepBetween(grass.def.h[0], grass.def.h[1])
        );
  for (const lowKind of flowers) {
    const def = lowKind.def,
      thickness = stand(lowKind, x, z, above, wood);
    if (
      thickness <= 0 ||
      stepDice() >
        thickness *
          (def.hues ? 1 : lowKind.amount) *
          (B.thin || 1) *
          (FIELDS.some(other => other.low === lowKind)
            ? 1
            : 0.4 + 0.6 * smooth(0.42, 0.6, fbm(x * 0.085 + W.nz * 1.9 + lowKind.k * 3.1, z * 0.085 + W.nx * 1.1, 2)))
    )
      continue;
    let flowerX = x + stepBetween(-0.4, 0.4),
      flowerZ = z + stepBetween(-0.4, 0.4);
    const plantHeight = stepBetween(def.h[0], def.h[1]);
    if (def.rows) {
      const u = flowerX * rc + flowerZ * rs,
        v = Math.round((flowerZ * rc - flowerX * rs) / 2.3) * 2.3 + stepBetween(-0.12, 0.12);
      flowerX = u * rc - v * rs;
      flowerZ = u * rs + v * rc;
    }
    out(def, newId(), flowerX, flowerZ, plantHeight);
    for (let k = 1; k < (def.crowd || 1); k++)
      out(def, newId(), x + stepBetween(-0.85, 0.85), z + stepBetween(-0.85, 0.85), stepBetween(def.h[0], def.h[1]));
  }
}
/* WHERE THE LOW PLANTS ARE, for the eye that is sent to one (visit.js): a Map of each kind to places where it stands
   ({x, z, h}), spread over the ground within r of the middle of the land. One step of nine is looked at, and all of
   them for a kind that this did not find. A generator: some steps of the ground at a time */
export function* plots(r) {
  const found = new Map(),
    kinds = lowKinds(),
    [midX, midZ] = W.mid,
    stepOf = v => Math.floor((v + AREA_HALF) / STEP_SIZE),
    fromI = Math.max(0, stepOf(midX - r)),
    toI = Math.min(REGIONS * LOW_STEPS - 1, stepOf(midX + r)),
    fromJ = Math.max(0, stepOf(midZ - r)),
    toJ = Math.min(REGIONS * LOW_STEPS - 1, stepOf(midZ + r));
  for (const kind of W.low) found.set(kind.def, []);
  /* what lies on the water has its places already (world/rafts.js) */
  for (const {def, places} of W.afloat || [])
    found.set(def, places.filter((place, i) => i % 7 === 0).map(place => ({x: place.x, z: place.z, h: def.h[1], w: place.r * 3, few: 1})));
  /* the fungi stand where the world has laid them. A ring is looked at whole; of a troop the tallest, with a little room
     round it: with the whole troop in the picture each was a speck */
  for (const group of W.fungi)
    if (Math.hypot(group.x - midX, group.z - midZ) <= r) {
      const one = isLarge(group.def) ? group.each.reduce((a, b) => (a.h > b.h ? a : b)) : group;
      found.get(group.def).push({x: one.x, z: one.z, h: one.h, w: one.w || Math.max(0.5, one.h * 1.3), few: 1});
    }
  for (const full of [0, 1]) {
    if (full && ![...found].some(([def, v]) => def.kind !== 'fungus' && v.length < 3)) break;
    const stride = full ? 1 : 3;
    let count = 0;
    for (let j = fromJ; j <= toJ; j += stride)
      for (let i = fromI; i <= toI; i += stride) {
        if (Math.hypot((i + 0.5) * STEP_SIZE - AREA_HALF - midX, (j + 0.5) * STEP_SIZE - AREA_HALF - midZ) > r)
          continue;
        if (!(++count % 12)) yield;
        sow(
          i,
          j,
          kinds,
          () => {},
          (def, id, x, z, height) => {
            const list = found.get(def);
            if (!full || list.few || list.length < 3) {
              if (full) list.few = 1;
              list.push({x, z, h: height});
            }
          }
        );
      }
  }
  return found;
}
/* THE GROUND CLOSE TO THE EYE (sward.js): level 2, a tile of it. The colours, the light and what grows are reckoned at
   the corners of the steps and run over between them */
/* how far down the slope the open sea is looked for from a shore, and the colour of what it leaves there: sargassum in
   the trade winds, the brown ribbons of sea grass by the Mediterranean, wrack in cold water */
const DOWN = [12, 25, 45, 70, 100],
  WRACK = {
    tropical: [0.3, 0.2, 0.06], mangrove: [0.3, 0.2, 0.06], desert: [0.3, 0.2, 0.06], mediterranean: [0.24, 0.18, 0.09],
    sahara: [0.86, 0.79, 0.69] /* no weed there: the crust of salt a lake leaves as it dries */
  };
/* how long a fallen leaf is, in metres: the blade, or the leaflet where a leaf falls apart; by the species, else its genus */
const LEAF_LENGTH = {
  Betula: 0.05, Sorbus: 0.055, Populus: 0.055, 'Populus deltoides': 0.09, Alnus: 0.08, Salix: 0.08, Quercus: 0.1,
  'Quercus ilex': 0.05, 'Quercus suber': 0.05, 'Quercus agrifolia': 0.045, 'Quercus macrocarpa': 0.18,
  'Quercus crispula': 0.14, Fagus: 0.08, Crataegus: 0.045, Fraxinus: 0.075, Prunus: 0.09, Carpinus: 0.08, Acer: 0.07,
  'Acer pseudoplatanus': 0.14, Tilia: 0.06, Malus: 0.06, Ilex: 0.07, Vachellia: 0.03, Adansonia: 0.1, Balanites: 0.035,
  Kigelia: 0.13, Sclerocarya: 0.05, Ficus: 0.1, 'Ficus carica': 0.18, Terminalia: 0.2, Artocarpus: 0.35,
  Heliotropium: 0.16, Barringtonia: 0.3, Thespesia: 0.12, Pisonia: 0.2, Olea: 0.055, Ceratonia: 0.05, Arbutus: 0.08,
  Cercis: 0.09, Platanus: 0.17, Punica: 0.06, Parkinsonia: 0.025, Prosopis: 0.025, Olneya: 0.025, Chilopsis: 0.11,
  Bursera: 0.025, Magnolia: 0.12, Cinnamomum: 0.09, Diospyros: 0.13, Zelkova: 0.08, Cercidiphyllum: 0.07,
  Amelanchier: 0.04, Heritiera: 0.15, Avicennia: 0.09, Rhizophora: 0.13, Excoecaria: 0.07, Sonneratia: 0.08,
  Bruguiera: 0.15, Aesculus: 0.12, Lyonothamnus: 0.11
};
/* roomFor: how high grass may stand at a place, as a share (short round the fungi) */
function* nearGround(steps, startI, startJ, ownDice, strokeLayer, roomFor) {
  const kinds = lowKinds(),
    {B, grasses} = kinds,
    corners = steps + 1,
    grid = [],
    leaves = [];
  for (const species of W.flora) {
    /* no leaf falls from a conifer or a cactus */
    if (species.def.small || !species.leaf || ['spire', 'pine', 'column', 'cactus'].includes(species.def.form)) continue;
    const latin = species.def.latin,
      length = LEAF_LENGTH[latin] || LEAF_LENGTH[latin.split(' ')[0]] || 0.08;
    for (const colour of Array.isArray(species.leaf[0]) ? species.leaf : [species.leaf]) leaves.push({colour, length});
  }
  for (let j = 0; j < corners; j++)
    for (let i = 0; i < corners; i++) {
      const x = (startI + i) * STEP_SIZE - AREA_HALF,
        z = (startJ + j) * STEP_SIZE - AREA_HALF,
        height = heightAt(x, z),
        normal = normalAt(x, z);
      grid.push({
        x, z, e: height - SEA, n: normal, sv: shadeAt(x, z), g: groundAlb(x, z, height, normal[1]), m: meadowAlb(x, z),
        sn: snowAt(x, z), wood: smooth(B.woodAt, B.woodAt + 0.13, woodAt(W, x, z)) * Math.min(1, B.cover)
      });
    }
  const born = () => {
      birth = NOW + ownDice() * 4;
    },
    cones = W.flora.some(species => species.def.form === 'spire'),
    shadowAt = shades(
      (startI + steps / 2) * STEP_SIZE - AREA_HALF, (startJ + steps / 2) * STEP_SIZE - AREA_HALF,
      (steps * STEP_SIZE) / 2 + 0.5
    ),
    stones = Math.min(0.4, 0.05 + (B.boulders || 10) / 300),
    wrack = WRACK[W.biome] || [0.17, 0.13, 0.05];
  for (let j = 0; j < steps; j++)
    for (let i = 0; i < steps; i++) {
      if (!(i % 2)) yield;
      strokes = strokeLayer;
      random = ownDice;
      const corner = grid[j * corners + i],
        four = [
          corner, grid[j * corners + i + 1], grid[j * corners + corners + i], grid[j * corners + corners + i + 1]
        ];
      if (Math.max(corner.e, four[3].e) < 0.03 || corner.n[1] < 0.86) continue;
      const x = corner.x + STEP_SIZE / 2,
        z = corner.z + STEP_SIZE / 2,
        slope = Math.hypot(corner.n[0], corner.n[2]),
        salt =
          corner.e < 1.5 &&
          W.toSea &&
          slope > 0.004 &&
          DOWN.some(distance => W.toSea(x + (corner.n[0] / slope) * distance, z + (corner.n[2] / slope) * distance))
            ? 1
            : 0,
        grass = grasses[grasses.length > 1 && fieldAt(W, x, z, 7) > 0.5 ? 1 : 0],
        heads = [];
      for (const lowKind of kinds.flowers)
        if (lowKind.def.kind === 'flower') {
          const thickness = stand(lowKind, x, z, corner.e, corner.wood) * lowKind.amount;
          if (thickness > 0.03) heads.push({d: lowKind.def, col: colOf(lowKind.def), m: Math.min(1, thickness)});
        }
      sward(layOn, born, ownDice, heightAt, four, {
        /* spinifex stands on bare earth: no short grass grows between (bare). Under heath there is little */
        grass: grass ? Math.min(1, (grass.def.sparse || 1) * 0.95) * (grass.def.bare ? 0 : 1) * openAt(x, z) * (B.heath ? 0.4 : 1) : 0,
        tall:
          (grass ? Math.min(0.36, Math.max(0.12, (grass.def.h[0] + grass.def.h[1]) * 0.24)) : 0.12) *
          Math.max(0.45, roomFor(x, z)),
        stones, heads,
        leaves, shade: shadowAt, cones, salt, wrack, ripe: W.snow ? 0 : RIPE[W.season] || 1,
        fresh: W.season === 'autumn' ? 0.85 : 0.15
      });
    }
}
/* the green band of a fairy ring, the part of it that lies within a tile; near by, tufts of the meadow's own grass in
   it, short and dark. ground: the colour, the slope and the light that begin has found there */
function paintRing(group, within, begin, level, {grasses}, ground) {
  const ringDice = mkRng(group.each[0].seed),
    grass = grasses[0],
    step = 0.3 / group.r;
  for (let bearing = 0, i = 0; bearing < TAU; bearing += step, i++) {
    const off = group.r + (ringDice() - 0.5) * 0.4,
      id = 1 + Math.floor(ringDice() * 1e9),
      tall = 0.13 + 0.1 * ringDice(),
      strength = ringAt(group, bearing),
      x = group.x + Math.cos(bearing) * off,
      z = group.z + Math.sin(bearing) * off;
    if (strength < 0.15 || !within(x, z)) continue;
    begin(x, z, normalAt(x, z), heightAt(x, z) - SEA);
    const [albedo, normal, lightShare] = ground();
    if (!level)
      ringTurf(
        layOn, id, x, z, -Math.sin(bearing), Math.cos(bearing), i % 2 ? 0.7 : 0.95, albedo, strength, lightShare, normal,
        heightAt
      );
    if (level && grass) {
      const green = lush(albedo, strength);
      grassP(layOn, level, id, grass.def, x, z, tall, green, normal, lightShare, heightAt, 0, green);
    }
  }
}
hooks.herbs = function* (tile, level, early) {
  const strokeLayer = layer(level > 1 ? 5000 : level ? 4000 : 2500),
    biome = W.biomeDef,
    steps = Math.round((tile.half * 2) / STEP_SIZE),
    startI = Math.round((tile.cx + AREA_HALF) / STEP_SIZE - steps / 2),
    startJ = Math.round((tile.cz + AREA_HALF) / STEP_SIZE - steps / 2),
    ripeness = RIPE[W.season] || 1,
    ownDice = mkRng(startI * 31 + startJ * 977 + level * 7 + W.seed);
  strokes = strokeLayer;
  random = ownDice;
  const kinds = lowKinds(),
    {rc, rs} = kinds;
  /* one plant, by its kind */
  const paintOne = (def, id, x, z, height, colour, albedo, normal, lightShare) =>
    W.under
      ? floorP(layOn, level, id, def, x, z, height, colour, normal, lightShare, heightAt)
      : def.kind === 'grass'
        ? grassP(
          layOn, level, id, def, x, z, height, colour || albedo, normal, lightShare, heightAt, ripeness,
          level ? albedo : groundAlb(x, z, heightAt(x, z), normal[1])
        )
        : def.kind === 'reed'
          ? reedP(layOn, level, id, def, x, z, height, colour, lightShare, heightAt, ripeness)
          : def.kind === 'cushion'
            ? cushionP(
              layOn, level, id, def, x, z, height, colour, albedo || colour, lightShare, heightAt, def.rows ? rc : undefined, rs,
              W.ground.rock2 || W.ground.rock
            )
            : def.kind === 'fungus'
              ? isLarge(def) || champignon(layOn, level, id, x, z, height, colour, lightShare, heightAt)
              : def.kind === 'lily'
                ? lilyP(layOn, level, id, x, SEA, z, height, colour, lightShare)
                : flowerP(layOn, level, id, def, x, z, height, colour, albedo, lightShare, heightAt);
  if (lineupPlants && lineupPlants.W !== W) lineupPlants = null;
  if (lineupPlants && level < 2)
    for (const lowPlant of lineupPlants.low)
      if (Math.abs(lowPlant.x - tile.cx) <= tile.half && Math.abs(lowPlant.z - tile.cz) <= tile.half) {
        birth = NOW + random();
        paintOne(
          lowPlant.d, lowPlant.id, lowPlant.x, lowPlant.z, lowPlant.hh,
          lowPlant.d.tints ? lowPlant.d.tints[lowPlant.id % lowPlant.d.tints.length] : colOf(lowPlant.d),
          meadowAlb(lowPlant.x, lowPlant.z), normalAt(lowPlant.x, lowPlant.z), shadeAt(lowPlant.x, lowPlant.z)
        );
      }
  /* a tuft under a tree stands in its shade, as the short grass of sward.js does */
  let normal = UP_NORMAL,
    lightShare = 1,
    albedo = 0;
  const shadowAt = W.under || level > 1 || lineupPlants ? null : shades(tile.cx, tile.cz, tile.half + 0.5),
    begin = (x, z, groundNormal, above) => {
      normal = groundNormal;
      lightShare = shadeAt(x, z);
      if (shadowAt) lightShare *= 1 - shadowAt(x, z);
      birth = Math.max(early ? startTime + 7 + random() * 3.5 : 0, NOW + random() * 1.2);
      albedo = above < W.banks.grass[0] || W.under ? 0 : W.snow ? [0.5, 0.42, 0.26] : meadowAlb(x, z);
    }; /* by the clock of this frame: the tile may have been begun some frames ago */
  /* the fungi whose place reaches into this tile: nothing stands on them, and the grass round them is short. They like
     grazed turf, and in tall grass none was seen */
  const fungi = lineupPlants
      ? []
      : W.fungi.filter(
        group =>
          Math.abs(group.x - tile.cx) < tile.half + group.w + 3 && Math.abs(group.z - tile.cz) < tile.half + group.w + 3
      ),
    roomFor = (x, z) => {
      let share = 1;
      for (const group of fungi) {
        const off = Math.hypot(x - group.x, z - group.z);
        if (group.r) share = Math.min(share, lerp(0.42, 1, smooth(group.r + 0.8, group.r + 3, off)));
        else if (off < group.w + 3)
          for (const body of group.each) {
            const clear = Math.hypot(x - body.x, z - body.z);
            if (clear < 0.15 + body.h) return 0;
            share = Math.min(share, lerp(0.45, 1, smooth(0.6 + body.h, 2.4 + body.h, clear)));
          }
      }
      return share;
    };
  if (level > 1) {
    if (!lineupPlants) yield* nearGround(steps, startI, startJ, ownDice, strokeLayer, roomFor);
  } else if (!lineupPlants)
    for (let j = 0; j < steps; j++)
      for (let i = 0; i < steps; i++) {
        if (!(i % 3)) {
          yield;
          strokes = strokeLayer;
          random = ownDice;
        }
        sow(startI + i, startJ + j, kinds, begin, (def, id, x, z, height) => {
          const share = fungi.length ? roomFor(x, z) : 1;
          const tall = def.kind === 'grass' ? height * share : height;
          if (share) paintOne(def, id, x, z, tall, def.tints ? tintAt(def, id, x, z) : colOf(def), albedo, normal, lightShare);
        });
      }
  if (level < 2)
    for (const group of fungi) {
      yield;
      strokes = strokeLayer;
      random = ownDice;
      const within = (x, z) =>
        x >= tile.cx - tile.half && x < tile.cx + tile.half && z >= tile.cz - tile.half && z < tile.cz + tile.half;
      if (group.r) paintRing(group, within, begin, level, kinds, () => [albedo, normal, lightShare]);
      for (const body of isLarge(group.def) ? [] : group.each)
        if (within(body.x, body.z)) {
          begin(body.x, body.z, normalAt(body.x, body.z), heightAt(body.x, body.z) - SEA);
          champignon(
            layOn, level, body.seed, body.x, body.z, body.h, colOf(group.def), lightShare, heightAt, body.age, body.turn
          );
        }
    }
  const count = strokeLayer.n;
  if (!count) return {M: null};
  yield;
  strokeLayer.max = count;
  const rankList = byRank(strokeLayer),
    box = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9],
    data = strokeLayer.a; /* where the middles of its strokes are, and a little more for the wind */
  for (let k = 0; k < count; k++)
    for (let axis = 0, at = k * STROKE_SIZE; axis < 3; axis++) {
      const middle = data[at + axis] * 0.25 + data[at + 4 + axis] * 0.5 + data[at + 8 + axis] * 0.25;
      if (middle - 0.5 < box[axis * 2]) box[axis * 2] = middle - 0.5;
      if (middle + 0.5 > box[axis * 2 + 1]) box[axis * 2 + 1] = middle + 0.5;
    }
  return {box, M: hang(strokeMesh(strokeLayer, herbMaterial, 4), 7.5), rk: rankList};
};
/* the grass of the meadow at (x, z) as the eye reckons it when it looks closer (sight.js): [the least and the most a
   tuft is tall there, the share of steps of the ground that have a tuft]. The same sums as the grass and the reeds in
   sow above: change one and the other must follow. REEDS: what share of a step three culms with their leaf close,
   against a tuft of grass */
const REEDS = 0.55;
export function grassAt(x, z) {
  if (!W || W.under) return null;
  const above = heightAt(x, z) - SEA;
  /* a bed of reeds, which hides a wader that stands behind it */
  if (above < 0.9 && (above < W.banks.grass[0] || fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52))) {
    if (above < -0.4 || fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) <= (W.reedy || 0.52)) return null;
    const reedKind = W.low.find(kind => kind.def.kind === 'reed');
    return reedKind ? [reedKind.def.h[0], reedKind.def.h[1], REEDS] : null;
  }
  if (normalAt(x, z)[1] < 0.86) return null;
  const grasses = W.low.filter(kind => kind.def.kind === 'grass' && kind.def.where !== 'field');
  if (!grasses.length) return null;
  const def = grasses[grasses.length > 1 && fieldAt(W, x, z, 7) > 0.5 ? 1 : 0].def,
    biome = W.biomeDef,
    wood = smooth(biome.woodAt, biome.woodAt + 0.13, woodAt(W, x, z)) * Math.min(1, biome.cover);
  const share = (def.sparse || 1) * (1 - 0.6 * wood) * (W.snow ? 0.3 : 1) * smooth(...W.banks.grass, above) * openAt(x, z),
    tall = 0.8 + 0.5 * fbm(x * 0.03 + W.nz, z * 0.03 + W.nx, 2);
  return share > 0 ? [def.h[0] * tall, def.h[1] * tall, share] : null;
}
