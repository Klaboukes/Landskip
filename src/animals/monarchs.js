// Butterflies that hang and fly: the monarchs on the firs they winter on (world.js: SCENES, grove).
// THE WAY OF IT. Two things are painted. The clusters: the mass of butterflies that hang on the boughs and the trunks
// of the colony's firs, wings shut, grey-brown and dull orange as dead leaves. They are paint as a tree's leaf is:
// marks whose flecks are the size of a wing, hung from where a bough is and laid along a trunk, drawn on once, lit by
// the world's light, swaying with the tree. And the butterflies that fly: each has a perch on one of those clusters and a
// place in the open air beside its tree. Where the sun comes through the clouds onto its perch it opens its wings, then
// lifts off and drifts about that place, in turns; when the shadow of a cloud has come back it settles again. So a wave
// of sun that crosses the wood lifts a cloud of orange off each tree as it reaches it: the picture shows why they fly.
// The shadows are the world's own (cloudSh in brush.js): the firs darken and the butterflies settle by the same sum,
// and the shafts of sun that fall between the crowns go out with them.
// No butterfly is moved here: the brush puts each wing where it is, from the time alone (MONARCH in brush.js: moSun,
// moAloft, moAt). sunOn(), aloftAt() and placeAt() below are the same sums, for measuring: change one and the other
// must follow.
import * as THREE from 'three';
import {TAU, lerp, smooth, mix3, mkRng, groundAt} from '../world/world.js';
import {layer, put, more, leafage, STROKE_SIZE, strokeMesh, strokeMat, uniforms, noiseAt} from '../paint/brush.js';
import {COMMON, hang, lit, sunVis, SUN, startTime} from '../paint/paint.js';
import {FAUNA} from '../world/nature.js';

/* MAX: the most butterflies that can fly; BOB: how far one bobs up and down as it flies, in metres; FOOT, TOP: between
   which shares of a fir's height its crown stands (trees.js: SPIRE.oyamel), BLUNT, NARROWS: how that crown narrows
   upward (the same frame); HUNG: up to which share of the crown the clusters hang (they keep to the lower and middle
   boughs, out of the wind); TIERS: on how many levels of a tree boughs are coated, BOUGHS: how many on a level, from
   and to; BAGS: how many clusters hang under a coated bough at the most; SLEEVES: how many lie along its trunk; FLECK:
   how wide one fleck of a cluster's paint is, in metres: a shut wing; SHAFTS: how many shafts of sun fall into the
   glade, CLEAR: how far each stays from where the eye goes, in metres; SOFT: how small a butterfly's mark may get on
   the picture, in pixels: a smaller one is thinned instead */
export const MONARCHS = {
  MAX: 36000, BOB: 0.09, FOOT: 0.34, TOP: 0.93, BLUNT: 0.1, NARROWS: 0.85, HUNG: 0.62, TIERS: 7, BOUGHS: [4, 6],
  BAGS: 3, SLEEVES: 8, FLECK: 0.09, SHAFTS: 14, CLEAR: 6.5
};
const SOFT = 2.2,
  format = value => value.toFixed(2);
const UNIFORMS = {
  uMoT: {value: new THREE.Vector4()}, uMoA: {value: new THREE.Vector3()}, uMoL: {value: new THREE.Vector3()},
  uMoC: {value: new THREE.Vector3()}, uMoU: {value: new THREE.Vector3()}, uMoB: {value: new THREE.Vector3()}
};
/* the wings, two marks a butterfly, the clusters, and the shafts of sun */
const wings = layer(MONARCHS.MAX * 2),
  clusters = layer(2600),
  shafts = layer(MONARCHS.SHAFTS),
  wingMesh = hang(
    strokeMesh(
      wings,
      strokeMat(COMMON, ['MONARCH', 'MOSPAN ' + format(FAUNA.monarch.span), 'MOBOB ' + format(MONARCHS.BOB)], {
        blend: true, minPx: SOFT, uniforms: UNIFORMS
      }),
      2
    ),
    8.5
  ),
  clusterMesh = hang(strokeMesh(clusters, strokeMat(COMMON, ['WORLD', 'LENS 1.', 'CULL']), 6), 7.6),
  shaftMesh = hang(strokeMesh(shafts, strokeMat(COMMON, ['WORLD', 'SHAFT'], {blend: true, minPx: 2}), 6), 8.4);
wingMesh.visible = clusterMesh.visible = shaftMesh.visible = false;

/* the colony of the world on the easel (null: none), and the time there: since the world opened, and the picture's
   own, by which the clouds go */
let scene = null,
  now = 0;
const sin = Math.sin,
  cos = Math.cos;

/* a new world: the clusters on the firs of its colony, and every butterfly that flies, with its perch on a cluster and
   the numbers of its own that the brush asks for (brush.js, MONARCH: a0 its perch and its size; a1 three numbers of
   its own: how long its turns in the air are, how much sun it needs, how long it waits; a2 the place in the air it
   flies about; a3 which wing, how far it wanders, and with a4.x the way out from the tree at its perch; a4.w how dry
   the brush is) */
export function monarchsWorld(world) {
  scene = world.scene && world.scene.kind === 'monarchs' ? world.scene : null;
  wingMesh.visible = clusterMesh.visible = shaftMesh.visible = !!scene;
  clusters.n = 0;
  wings.n = 0;
  shafts.n = 0;
  if (!scene) {
    wingMesh.sync(0, 0);
    clusterMesh.sync(0, 0);
    shaftMesh.sync(0, 0);
    return;
  }
  const R = mkRng(world.seed * 983 + 13),
    def = FAUNA.monarch,
    /* a cluster's two pigments: shut wings with their dark veins, and the warmer ones among them */
    shut = mix3(def.under, def.vein, 0.72),
    warm = mix3(mix3(def.under, def.col, 0.6), def.vein, 0.56),
    hung = []; /* every cluster: where it hangs from, where it ends, how wide, the way out from the tree (x, z) */
  const hangOne = (top, end, wide, outX, outZ, light, shape, sway) => {
    const colour = lit(shut, [outX * 0.75, 0.4, outZ * 0.75], light, top[1], lerp(0.85, 1.15, R())),
      colourTwo = lit(warm, [outX * 0.75, 0.4, outZ * 0.75], light, top[1], lerp(0.85, 1.15, R())),
      base = put(
        clusters, top[0], top[1], top[2], (top[0] + end[0]) / 2 + outX * wide * 0.12, (top[1] + end[1]) / 2,
        (top[2] + end[2]) / 2 + outZ * wide * 0.12, end[0], end[1], end[2], wide, colour, colourTwo,
        leafage(shape, wide, MONARCHS.FLECK), startTime + 6 + R() * 6, 0.45, 1, R()
      );
    more(clusters, base, sway(top[1]), sway(end[1]), 0.2, 0);
    hung.push([top, end, wide, outX, outZ]);
  };
  const trees = scene.trees;
  for (let k = 0; k < trees.length; k += 6) {
    const x = trees[k],
      z = trees[k + 1],
      y = trees[k + 2],
      height = trees[k + 3],
      crown = trees[k + 4],
      light = sunVis(x, y + height * 0.7, z),
      /* how far a point of this tree sways with the wind (trees.js: sway) */
      sway = pointY => height * 0.01 * Math.pow(Math.min(1.3, Math.max(0, (pointY - y) / height)), 1.5);
    /* on the boughs of its lower and middle levels: a bough is coated along its length, and sags under them; under it
       hang clusters, widest at the top and drawn to a point below */
    for (let tier = 0; tier < MONARCHS.TIERS; tier++) {
      const share = (MONARCHS.HUNG * (tier + R() * 0.6)) / MONARCHS.TIERS,
        reach = crown * (MONARCHS.BLUNT + (1 - MONARCHS.BLUNT) * Math.pow(1 - share, MONARCHS.NARROWS)),
        tierY = y + height * lerp(MONARCHS.FOOT, MONARCHS.TOP, share),
        boughs = Math.round(lerp(MONARCHS.BOUGHS[0], MONARCHS.BOUGHS[1], R())),
        turn = R() * TAU,
        tierLight = light * (0.72 + 0.28 * share);
      for (let i = 0; i < boughs; i++) {
        const angle = turn + ((i + R() * 0.7) / boughs) * TAU,
          outX = cos(angle),
          outZ = sin(angle),
          from = reach * lerp(0.2, 0.4, R()),
          to = reach * lerp(0.85, 1.05, R()),
          sag = reach * lerp(0.1, 0.22, R()),
          wide = lerp(0.4, 0.7, R()),
          root = [x + outX * from, tierY - sag * 0.2, z + outZ * from],
          tip = [x + outX * to, tierY - sag, z + outZ * to];
        hangOne(root, tip, wide, outX, outZ, tierLight * 0.62, 2, sway);
        const bags = Math.floor(R() * (MONARCHS.BAGS + 1));
        for (let bag = 0; bag < bags; bag++) {
          const along = lerp(0.3, 1, R()),
            long = lerp(0.8, 2.1, R()),
            top = [lerp(root[0], tip[0], along), lerp(root[1], tip[1], along) - 0.1, lerp(root[2], tip[2], along)];
          /* inside the crown it hangs in the tree's own shade */
          hangOne(
            top, [top[0] + outX * 0.12 * long, top[1] - long, top[2] + outZ * 0.12 * long],
            long * lerp(0.26, 0.4, R()), outX, outZ, tierLight * lerp(0.35, 0.8, along), 1, sway
          );
        }
      }
    }
    /* on the trunk, below the crown: sleeves of them, laid along it on every side */
    const trunkWide = height * 0.03 + 0.12;
    for (let i = 0; i < MONARCHS.SLEEVES; i++) {
      const angle = R() * TAU,
        outX = cos(angle),
        outZ = sin(angle),
        long = lerp(1.6, 3.4, R()),
        topY = y + lerp(3.2, height * MONARCHS.FOOT + 1, R()),
        aside = trunkWide * 0.3;
      hangOne(
        [x + outX * aside, topY, z + outZ * aside], [x + outX * aside, topY - long, z + outZ * aside],
        trunkWide * lerp(0.6, 0.95, R()), outX, outZ, light * 0.5, 2, sway
      );
    }
  }
  clusterMesh.sync();
  /* the butterflies that fly: as many on a cluster as it is large */
  let area = 0;
  for (const cluster of hung) area += cluster[2] * (cluster[0][1] - cluster[1][1]);
  const count = Math.min(scene.n, MONARCHS.MAX),
    data = wings.a;
  let made = 0;
  for (const [top, end, wide, outX, outZ] of hung) {
    const share = (wide * (top[1] - end[1])) / area,
      here = Math.min(count - made, Math.round(count * share));
    for (let i = 0; i < here; i++) {
      /* its perch: a place on the cluster, on the side that faces out */
      const along = R(),
        aside = (R() - 0.5) * wide * 0.8 * (1 - 0.8 * along * along),
        perchX = lerp(top[0], end[0], along) - outZ * aside + outX * 0.06,
        perchY = lerp(top[1], end[1], along),
        perchZ = lerp(top[2], end[2], along) + outX * aside + outZ * 0.06;
      /* the place it flies about: out from its tree, and for most toward the glade, between the floor of the wood and
         the boughs it hangs under */
      const toGladeX = scene.x - perchX,
        toGladeZ = scene.z - perchZ,
        toGlade = Math.hypot(toGladeX, toGladeZ) || 1,
        lean = 0.9 * Math.pow(R(), 0.7),
        wayX = lerp(outX, toGladeX / toGlade, lean),
        wayZ = lerp(outZ, toGladeZ / toGlade, lean),
        way = Math.hypot(wayX, wayZ) || 1,
        far = 2 + 8 * Math.pow(R(), 1.5),
        homeX = perchX + (wayX / way) * far,
        homeZ = perchZ + (wayZ / way) * far,
        floor = groundAt(world, homeX, homeZ),
        wander = lerp(2, 6, R()),
        homeY = Math.max(perchY + lerp(-6, 2, R()), floor + 0.9 + 0.5 * wander);
      for (const side of [1, -1]) {
        const offset = (made * 2 + (side > 0 ? 0 : 1)) * STROKE_SIZE;
        data.fill(0, offset, offset + STROKE_SIZE);
        data[offset] = perchX;
        data[offset + 1] = perchY;
        data[offset + 2] = perchZ;
        data[offset + 3] = 1;
        data[offset + 8] = homeX;
        data[offset + 9] = homeY;
        data[offset + 10] = homeZ;
        data[offset + 11] = -1e3;
        data[offset + 12] = side;
        data[offset + 13] = wander;
        data[offset + 14] = outX;
        data[offset + 16] = outZ;
        data[offset + 19] = 0.35;
        data[offset + 23] = 1;
      }
      /* its own numbers, and its size, the same for both wings */
      const size = lerp(0.9, 1.1, R()),
        own = [R(), R(), R(), R()];
      for (let wing = 0; wing < 2; wing++) {
        const offset = (made * 2 + wing) * STROKE_SIZE;
        data[offset + 3] = size;
        data[offset + 4] = own[0];
        data[offset + 5] = own[1];
        data[offset + 6] = own[2];
        data[offset + 7] = own[3];
      }
      made++;
    }
  }
  wings.n = made * 2;
  wingMesh.sync();
  /* the world's light on a wing in the air over the glade: what the sky gives, and what the sun adds to it */
  const white = [1, 1, 1],
    high = scene.y + 12,
    sunDir = [SUN[0], SUN[1], SUN[2]],
    sky = lit(white, [0, 0.3, 0], 0, high),
    both = lit(white, sunDir, 1, high),
    without = lit(white, sunDir, 0, high);
  UNIFORMS.uMoA.value.set(sky[0], sky[1], sky[2]);
  UNIFORMS.uMoL.value.set(both[0] - without[0], both[1] - without[1], both[2] - without[2]);
  UNIFORMS.uMoC.value.set(def.col[0], def.col[1], def.col[2]);
  UNIFORMS.uMoU.value.set(def.under[0], def.under[1], def.under[2]);
  UNIFORMS.uMoB.value.set(def.vein[0], def.vein[1], def.vein[2]);
  UNIFORMS.uMoT.value.set(0, 0, 0, 0);
  now = 0;
  /* the colour of a shaft: what the sun adds to the light of the sky, as bright as the two together */
  const added = [both[0] - without[0], both[1] - without[1], both[2] - without[2]],
    level = Math.max(both[0], both[1], both[2]) / Math.max(added[0], added[1], added[2], 1e-3),
    sunny = [added[0] * level, added[1] * level, added[2] * level];
  /* the shafts of sun that fall between the crowns to the floor of the wood: long soft touches of the world's own light
     along the way the sun shines, drawn from above downward. The brush lets one go while the shadow of a cloud lies
     where it falls (SHAFT in brush.js). None stands where the eye goes: a touch the eye passes through is a wash over
     the whole picture */
  for (let tries = 0; tries < 80 && shafts.n < MONARCHS.SHAFTS && SUN[1] > 0.3; tries++) {
    const angle = R() * TAU,
      away = lerp(6, 22, R()),
      footX = scene.x + cos(angle) * away,
      footZ = scene.z + sin(angle) * away,
      footY = groundAt(world, footX, footZ),
      atEye = 3 / SUN[1],
      long = lerp(22, 30, R()) / SUN[1],
      gain = lerp(0.8, 1, R()),
      bright = [sunny[0] * gain, sunny[1] * gain, sunny[2] * gain],
      dim = [bright[0] * 0.85, bright[1] * 0.85, bright[2] * 0.85];
    if (Math.hypot(footX + SUN[0] * atEye - scene.x, footZ + SUN[2] * atEye - scene.z) < MONARCHS.CLEAR) continue;
    put(
      shafts, footX + SUN[0] * long, footY + SUN[1] * long, footZ + SUN[2] * long, footX + SUN[0] * long * 0.5,
      footY + SUN[1] * long * 0.5, footZ + SUN[2] * long * 0.5, footX, footY, footZ, lerp(1.2, 2.6, R()),
      bright, dim, 4, startTime + 8 + R() * 8, 0.5, lerp(0.1, 0.18, R()), R()
    );
  }
  shaftMesh.sync();
}

/* each frame: the time since the world opened, and how far the animals have come onto the picture */
export function monarchsStep(t, opacity) {
  if (!scene) return;
  now = t;
  UNIFORMS.uMoT.value.set(t, opacity, 0, 0);
}

/* HOW MUCH SUN a place has at a time of the picture's own, HOW FAR ONE IS IN THE AIR and WHERE IT IS: the same sums as
   moSun, moAloft and moAt in brush.js. i: which butterfly; clock: the picture's own time, t: since the world opened */
function sunOn(x, z, clock) {
  const gale = uniforms.uGale.value,
    wind = uniforms.uWind.value,
    cloud = uniforms.uCloudS.value,
    first = clock * (1 + 2.2 * wind),
    second = clock * (0.6 + 1.4 * wind),
    noise =
      noiseAt((x - gale.x * first) * 0.0031, (z - gale.y * first) * 0.0031, 0) * 0.66 +
      noiseAt((x - gale.x * second) * 0.0083 + 0.3, (z - gale.y * second) * 0.0083 + 0.3, 1) * 0.34;
  return 1 - smooth(0.5 + cloud, 0.7 + cloud, noise);
}
function aloftAt(i, clock, t) {
  const data = wings.a,
    offset = i * 2 * STROKE_SIZE,
    x = data[offset],
    z = data[offset + 2],
    own = [data[offset + 4], data[offset + 5], data[offset + 6]],
    since = clock - 2 - 9 * own[2],
    sun =
      0.2 *
      (sunOn(x, z, since) + sunOn(x, z, since - 5) + sunOn(x, z, since - 10) + sunOn(x, z, since - 15) +
        sunOn(x, z, since - 20)),
    turnOut = smooth(-0.55, 0.45, sin(TAU * (t / (60 + 70 * own[0]) + own[2] * 7)) + 0.2);
  return smooth(0.12 + 0.23 * own[1], 0.77 + 0.23 * own[1], sun) * turnOut;
}
function placeAt(i, clock, t, out) {
  const data = wings.a,
    offset = i * 2 * STROKE_SIZE,
    turn = data[offset + 4] * TAU,
    pace = 0.8 + 0.5 * data[offset + 6],
    reach = data[offset + 13],
    aloft = aloftAt(i, clock, t);
  const flyX = data[offset + 8] + reach * (sin(t * 0.23 * pace + turn) + 0.45 * sin(t * 0.41 * pace + turn * 3)),
    flyY =
      data[offset + 9] +
      reach * (0.3 * sin(t * 0.29 * pace + turn * 5) + 0.16 * sin(t * 0.53 * pace + turn * 2)) +
      MONARCHS.BOB * sin(t * 8.8 + turn * 9),
    flyZ = data[offset + 10] + reach * (cos(t * 0.19 * pace + turn * 2) + 0.45 * sin(t * 0.37 * pace + turn * 7));
  out[0] = lerp(data[offset], flyX, aloft);
  out[1] = lerp(data[offset + 1], flyY, aloft);
  out[2] = lerp(data[offset + 2], flyZ, aloft);
  out[3] = aloft;
  return out;
}

/* FOR MEASURING (PW.census.monarchs). state(n): how much sun the glade has now, and of n butterflies taken evenly how
   many are in the air (more than half way off their perch); pace(n): how fast those of n that are off their perch fly
   now (the middle one, nine in ten, the fastest; metres a second); place(i): where one is, and how far in the air */
export const monarchs = {
  get on() {
    return !!scene;
  },
  state(n = 600) {
    if (!scene) return null;
    const clock = uniforms.uTime.value,
      total = wings.n / 2;
    let aloft = 0;
    for (let k = 0; k < n; k++) if (aloftAt(Math.floor((k * total) / n), clock, now) > 0.5) aloft++;
    return {t: now, n: total, clusters: clusters.n, sun: sunOn(scene.x, scene.z, clock), aloft, of: n};
  },
  pace(n = 400, dt = 0.2) {
    if (!scene) return null;
    const clock = uniforms.uTime.value,
      total = wings.n / 2,
      speeds = [],
      here = [0, 0, 0, 0],
      later = [0, 0, 0, 0];
    for (let k = 0; k < n; k++) {
      const i = Math.floor((k * total) / n);
      placeAt(i, clock, now, here);
      if (here[3] < 0.02) continue;
      placeAt(i, clock + dt, now + dt, later);
      speeds.push(Math.hypot(later[0] - here[0], later[1] - here[1], later[2] - here[2]) / dt);
    }
    speeds.sort((p, q) => p - q);
    return {
      of: speeds.length, middle: speeds[speeds.length >> 1], ninth: speeds[Math.floor(speeds.length * 0.9)],
      most: speeds[speeds.length - 1]
    };
  },
  place(i) {
    return scene ? placeAt(i, uniforms.uTime.value, now, [0, 0, 0, 0]) : null;
  }
};
