// Butterflies that hang and fly: the monarchs on the firs they winter on (world.js: SCENES, grove).
// THE WAY OF IT. The mass that hangs on a fir is the butterflies themselves: every one is a mark of its own, a shut
// wing wide, and a bough or a trunk is hung with thousands of them, each turned its own way. They hang where the fir
// is painted: along its own boughs, as trees.js lays them (boughWatch), under them in bunches drawn to a point, a row
// of them to a bough, and in sleeves down the trunk; on the side that faces the glade, a little before the tree's own
// marks. A bough is hung so or bare. Under each bunch
// lies one dark mark, the shade between the wings. Most hang and stay. One in five has a place in the open air beside
// its tree as well: where the sun has been on its perch for a while it lifts off and drifts about that place, in
// turns; when the shadow of a cloud has come back it settles again. So a bunch thins as the sun reaches it, and the
// picture shows why they fly. In the sun those that hang open their wings, slowly, and the bunch turns from brown to
// orange. The shadows are the world's own (cloudSh in brush.js): the firs darken and the butterflies settle by the
// same sum, and the shafts of sun that fall between the crowns go out with them.
// No butterfly is moved here: the brush puts each wing where it is, from the time alone (MONARCH in brush.js: moSun,
// moAloft, moAt). sunOn(), aloftAt() and placeAt() below are the same sums, for measuring: change one and the other
// must follow.
import * as THREE from 'three';
import {TAU, lerp, smooth, mix3, mkRng, groundAt} from '../world/world.js';
import {layer, room, put, more, STROKE_SIZE, strokeMesh, strokeMat, uniforms, noiseAt} from '../paint/brush.js';
import {COMMON, hang, lit, SUN, startTime} from '../paint/paint.js';
import {FAUNA} from '../world/nature.js';
import {boughWatch} from '../plants/trees.js';

/* BOB: how far one bobs up and down as it flies, in metres; HUNG: up to which share of a crown's height they hang
   (they keep to the lower and middle boughs, out of the wind); DENSE: how many hang on a square metre of a bunch;
   NEAR: how far from the glade a tree has half the butterflies of one that stands at it, in metres; TOWARD: how far
   toward the glade they hang from where the bough is painted, in metres: a mark at the depth of the tree's own marks
   is hidden by them now and then, as the wind moves both; BAGS: how many bunches hang under a bough, from and to;
   SLEEVES: how many lie round a trunk; UNDER: how many bunches a tree has at the most (each has one dark mark under
   it); SHAFTS: how many shafts of sun fall into the glade, CLEAR: how far each stays from where the eye goes, in
   metres; SOFT: how small a butterfly's mark may get on the picture, in pixels: a smaller one is thinned instead */
export const MONARCHS = {
  BOB: 0.09, HUNG: 0.62, DENSE: 600, NEAR: 12, TOWARD: 0.5, BAGS: [2, 5], SLEEVES: 3, UNDER: 60, SHAFTS: 14,
  CLEAR: 6.5
};
const SOFT = 2.2,
  format = value => value.toFixed(2);
const UNIFORMS = {
  uMoT: {value: new THREE.Vector4()}, uMoA: {value: new THREE.Vector3()}, uMoL: {value: new THREE.Vector3()},
  uMoC: {value: new THREE.Vector3()}, uMoU: {value: new THREE.Vector3()}, uMoB: {value: new THREE.Vector3()}
};
/* the butterflies that fly as well as hang (two marks, the wings), the dark marks under the bunches, and the shafts of
   sun. The layers are small until a world has monarchs: its room is made then. Those that hang and stay (one mark
   each) have a mesh to each tree (plot.mesh), made with the world: a tree that is not on the picture is not drawn, and
   placing a mark is most of what it costs. At any time a third of the colony is before the eye */
const KIND = ['MONARCH', 'MOSPAN ' + format(FAUNA.monarch.span), 'MOBOB ' + format(MONARCHS.BOB)],
  wings = layer(64),
  under = layer(64),
  shafts = layer(MONARCHS.SHAFTS),
  butterflyMat = kinds => strokeMat(COMMON, kinds, {blend: true, minPx: SOFT, uniforms: UNIFORMS}),
  hungMat = butterflyMat([...KIND, 'MOSTAY']),
  wingMesh = hang(strokeMesh(wings, butterflyMat(KIND), 1), 8.55),
  underMesh = hang(strokeMesh(under, strokeMat(COMMON, ['WORLD'], {blend: true, minPx: 2}), 6), 8.3),
  shaftMesh = hang(strokeMesh(shafts, strokeMat(COMMON, ['WORLD', 'SHAFT'], {blend: true, minPx: 2}), 6), 8.4);
const meshes = [wingMesh, underMesh, shaftMesh];
for (const mesh of meshes) mesh.visible = false;

/* the colony of the world on the easel (null: none); its trees, each with its share of the butterflies and its part
   of the layers; which marks are the first wing of one that flies; how many hang and stay; and the time there: since
   the world opened */
let scene = null,
  plots = [],
  fliers = [],
  staying = 0,
  now = 0;
const sin = Math.sin,
  cos = Math.cos,
  placeKey = (x, z) => x + ',' + z;

/* a new world: each tree of the colony gets its share of the butterflies, the more the nearer it stands to the glade,
   and room for them; they are hung when the tree is painted and its boughs are known (hangOn). And the light, and the
   shafts of sun */
export function monarchsWorld(world) {
  scene = world.scene && world.scene.kind === 'monarchs' ? world.scene : null;
  for (const mesh of meshes) mesh.visible = !!scene;
  wings.n = under.n = shafts.n = 0;
  for (const plot of plots) {
    plot.mesh.removeFromParent();
    plot.mesh.geometry.dispose();
  }
  plots = [];
  fliers = [];
  staying = 0;
  boughWatch.asks = boughWatch.told = null;
  if (!scene) {
    /* the room is given back */
    if (wings.max > 64) {
      wings.a = new Float32Array(64 * STROKE_SIZE);
      wings.max = 64;
    }
    for (const mesh of meshes) mesh.sync(0, 0);
    return;
  }
  const trees = scene.trees,
    byPlace = new Map();
  let weights = 0,
    from = 0;
  for (let k = 0; k < trees.length; k += 6) {
    const weight = 1 / (1 + (Math.hypot(trees[k] - scene.x, trees[k + 1] - scene.z) / MONARCHS.NEAR) ** 2);
    plots.push({x: trees[k], z: trees[k + 1], k: k / 6, weight, fliers: []});
    weights += weight;
  }
  for (const plot of plots) {
    plot.fly = Math.round((scene.n * plot.weight) / weights);
    plot.stay = Math.round((scene.hung * plot.weight) / weights);
    plot.from = from;
    plot.under = plot.k * MONARCHS.UNDER;
    from += plot.fly * 2;
    /* its own mesh, drawn while the tree's crown is on the picture: all of it lies within the tree's height of the
       middle of its trunk */
    const tall = trees[plot.k * 6 + 3],
      foot = groundAt(world, plot.x, plot.z);
    plot.hung = layer(Math.max(plot.stay, 1));
    plot.hung.n = plot.stay;
    plot.mesh = hang(strokeMesh(plot.hung, hungMat, 1), 8.5);
    plot.mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(plot.x, foot + tall * 0.5, plot.z), tall);
    plot.mesh.frustumCulled = true;
    byPlace.set(placeKey(plot.x, plot.z), plot);
  }
  room(wings, from);
  wings.a.fill(0, 0, from * STROKE_SIZE);
  wings.n = from;
  room(under, plots.length * MONARCHS.UNDER);
  under.a.fill(0, 0, plots.length * MONARCHS.UNDER * STROKE_SIZE);
  under.n = plots.length * MONARCHS.UNDER;
  wingMesh.sync();
  underMesh.sync();
  boughWatch.asks = (x, z) => byPlace.has(placeKey(x, z));
  boughWatch.told = (x, z, boughs, tree) => hangOn(world, byPlace.get(placeKey(x, z)), boughs, tree);
  /* the world's light on a wing in the air over the glade: what the sky gives, and what the sun adds to it */
  const def = FAUNA.monarch,
    white = [1, 1, 1],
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
    sunny = [added[0] * level, added[1] * level, added[2] * level],
    R = mkRng(world.seed * 983 + 13);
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
      atEye = scene.up / SUN[1],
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

/* A TREE OF THE COLONY IS PAINTED: its butterflies are hung on it. boughs, tree: as trees.js tells them (boughWatch).
   First the places: sleeves round the trunk below the crown, and of the boughs that do not point away from the glade,
   up to HUNG of the crown, three in four: the bough itself, covered along its outer part, and a row of bunches that
   hang from it, the longest about its middle. As many of them are taken, bough by bough in an order of the tree's
   own, as its share of the butterflies fills at DENSE to the square metre: a tree far from the glade has a few hung
   boughs, not many thin ones. Then each place gets its dark mark and its butterflies; one in so many
   is one that flies. A tree that is painted again is hung again, on the boughs it has then */
function hangOn(world, plot, boughs, tree) {
  if (!scene || !plot) return;
  const R = mkRng(world.seed * 983 + 13 + plot.k * 7919),
    def = FAUNA.monarch,
    toGlade = Math.hypot(scene.x - plot.x, scene.z - plot.z) || 1,
    gladeX = (scene.x - plot.x) / toGlade,
    gladeZ = (scene.z - plot.z) / toGlade,
    gladeAngle = Math.atan2(gladeZ, gladeX),
    sunFlat = Math.hypot(SUN[0], SUN[2]) || 1,
    radius = tree.trunk * 0.45,
    swayAt = y => tree.sway * Math.pow(Math.min(1.3, Math.max(0, (y - tree.y) / tree.height)), 1.5),
    /* from when its marks are on the picture: after the tree's own. A tree that is painted again keeps the moment it
       had: its butterflies hang where they hung, and must not go and come again */
    fresh = Math.max(startTime + 9 + R() * 3, uniforms.uTime.value + 2 + R() * 2),
    born = plot.born === undefined ? (plot.born = fresh) : plot.born,
    places = [];
  plot.times = (plot.times || 0) + 1;
  for (let i = 0; i < MONARCHS.SLEEVES; i++) {
    const long = lerp(1.6, 3.4, R()),
      lowest = tree.y + 3 + long,
      top = lerp(lowest, Math.max(lowest, tree.foot - 0.4), R());
    places.push({kind: 'sleeve', top, long, area: 3.5 * radius * long * 0.85, order: R() * 0.7});
  }
  for (const bough of boughs) {
    const alongX = bough.end[0] - bough.start[0],
      alongZ = bough.end[2] - bough.start[2],
      length = Math.hypot(alongX, alongZ) || 1,
      facing = (alongX * gladeX + alongZ * gladeZ) / length;
    if (bough.up > MONARCHS.HUNG || facing < -0.35) continue;
    if (R() > 0.75) continue;
    const reach = {bough, dirX: alongX / length, dirZ: alongZ / length},
      order = R() - 0.3 * facing,
      drop = lerp(0.14, 0.3, R()),
      bags = Math.round(lerp(MONARCHS.BAGS[0], MONARCHS.BAGS[1], R()));
    places.push({kind: 'curtain', ...reach, drop, area: length * 0.7 * (drop + 0.25), order});
    for (let bag = 0; bag < bags; bag++) {
      const at = lerp(0.32, 1, (bag + R()) / bags),
        long = lerp(0.45, 1.5, R()) * (0.55 + 0.45 * sin(Math.PI * at)),
        wide = long * lerp(0.14, 0.22, R());
      places.push({kind: 'bag', ...reach, at, long, wide, area: 2.1 * wide * long, order: order + 0.001 * (bag + 1)});
    }
  }
  places.sort((a, b) => a.order - b.order);
  const share = plot.fly + plot.stay,
    taken = [];
  let left = share;
  for (const place of places) {
    if (left < 30 || taken.length >= MONARCHS.UNDER) break;
    place.count = Math.min(left, Math.round(place.area * MONARCHS.DENSE));
    left -= place.count;
    taken.push(place);
  }
  /* a point on a bough, as trees.js draws it */
  const onBough = (bough, u) => {
    const v = 1 - u;
    return [0, 1, 2].map(k => bough.start[k] * v * v + bough.middle[k] * 2 * u * v + bough.end[k] * u * u);
  };
  /* one butterfly's marks: where it hangs, which way its back is turned, how much of the sun reaches it there */
  let flown = 0,
    stayed = 0,
    turn = 0;
  const flyShare = plot.fly / Math.max(share, 1);
  plot.fliers = [];
  const hangOne = (x, y, z, outX, outZ, sun) => {
    turn += flyShare;
    const flies = turn >= 1 && flown < plot.fly;
    if (flies) turn -= 1;
    else if (stayed >= plot.stay) return;
    const backTurn = Math.atan2(outZ, outX) + (R() - 0.5) * 2.6,
      size = lerp(0.9, 1.1, R()),
      own = [R(), R(), R(), R()],
      appears = born + 1.5 + R() * 2.5,
      sunShare = Math.min(1, sun * lerp(0.75, 1.05, R())),
      lean = swayAt(y);
    let homeX = x,
      homeY = y,
      homeZ = z,
      wander = 0;
    if (flies) {
      /* the place it flies about: out from its tree, and for most toward the glade, between the floor of the wood and
         the boughs it hangs under */
      const toMidX = scene.x - x,
        toMidZ = scene.z - z,
        toMid = Math.hypot(toMidX, toMidZ) || 1,
        pull = 0.9 * Math.pow(R(), 0.7),
        wayX = lerp(outX, toMidX / toMid, pull),
        wayZ = lerp(outZ, toMidZ / toMid, pull),
        way = Math.hypot(wayX, wayZ) || 1,
        far = 2 + 8 * Math.pow(R(), 1.5);
      homeX = x + (wayX / way) * far;
      homeZ = z + (wayZ / way) * far;
      wander = lerp(2, 6, R());
      homeY = Math.max(y + lerp(-6, 2, R()), groundAt(world, homeX, homeZ) + 0.9 + 0.5 * wander);
      plot.fliers.push(plot.from + flown * 2);
    }
    const data = flies ? wings.a : plot.hung.a;
    let mark = flies ? plot.from + flown++ * 2 : stayed++;
    for (const side of flies ? [1, -1] : [1]) {
      const offset = mark++ * STROKE_SIZE;
      data.fill(0, offset, offset + STROKE_SIZE);
      data[offset] = x;
      data[offset + 1] = y;
      data[offset + 2] = z;
      data[offset + 3] = size;
      data[offset + 4] = own[0];
      data[offset + 5] = own[1];
      data[offset + 6] = own[2];
      data[offset + 7] = own[3];
      data[offset + 8] = homeX;
      data[offset + 9] = homeY;
      data[offset + 10] = homeZ;
      data[offset + 11] = appears;
      data[offset + 12] = side;
      data[offset + 13] = wander;
      data[offset + 14] = cos(backTurn);
      data[offset + 16] = sin(backTurn);
      data[offset + 19] = 0.35;
      data[offset + 23] = 1;
      data[offset + 24] = sunShare;
      data[offset + 26] = lean;
      data[offset + 28] = plot.x;
      data[offset + 29] = plot.z;
    }
  };
  /* the dark mark under a bunch: the shade between the wings, in the pigment of a shut wing's veins */
  const dark = mix3(def.under, def.vein, 0.8),
    darkWarm = mix3(def.col, def.vein, 0.82);
  let slot = plot.under;
  under.a.fill(0, plot.under * STROKE_SIZE, (plot.under + MONARCHS.UNDER) * STROKE_SIZE);
  const underpaint = (top, middle, bottom, wide, shape, sun) => {
    const total = under.n,
      normal = [gladeX * 0.75, 0.4, gladeZ * 0.75];
    under.n = slot++;
    const base = put(
      under, top[0], top[1], top[2], middle[0], middle[1], middle[2], bottom[0], bottom[1], bottom[2], wide,
      lit(dark, normal, sun, top[1], lerp(0.8, 1.1, R())), lit(darkWarm, normal, sun, top[1], lerp(0.8, 1.1, R())),
      shape, born, 0.5, 0.92, R()
    );
    more(under, base, swayAt(top[1]), swayAt(bottom[1]), 0, 0);
    under.n = total;
  };
  const before = [gladeX * MONARCHS.TOWARD, 0, gladeZ * MONARCHS.TOWARD],
    moved = (point, down) => [point[0] + before[0], point[1] - down, point[2] + before[2]];
  for (const place of taken) {
    if (place.kind === 'sleeve') {
      /* round the trunk, on the half that faces the glade, ragged at its two ends */
      const centre = [plot.x + gladeX * radius * 0.5, 0, plot.z + gladeZ * radius * 0.5];
      underpaint(
        [centre[0], place.top, centre[2]], [centre[0], place.top - place.long * 0.5, centre[2]],
        [centre[0], place.top - place.long, centre[2]], tree.trunk * 0.95, 2, tree.sun * 0.5
      );
      for (let i = 0; i < place.count; i++) {
        let along = R();
        for (let tries = 0; tries < 3 && R() > Math.pow(sin(Math.PI * along), 0.35); tries++) along = R();
        const angle = gladeAngle + (R() - 0.5) * 3.6,
          outX = cos(angle),
          outZ = sin(angle),
          off = radius + 0.02 + 0.04 * R(),
          sun = tree.sun * (0.3 + 0.5 * Math.max(0, (outX * SUN[0] + outZ * SUN[2]) / sunFlat));
        hangOne(plot.x + outX * off, place.top - along * place.long, plot.z + outZ * off, outX, outZ, sun);
      }
    } else if (place.kind === 'curtain') {
      /* the bough itself along its outer two thirds: on it, to both sides of it and a little under it */
      const {bough, drop, dirX, dirZ} = place;
      underpaint(
        moved(onBough(bough, 0.3), drop * 0.3), moved(onBough(bough, 0.65), drop * 0.4),
        moved(onBough(bough, 1), drop * 0.3), drop * 1.5, 2, bough.sun * 0.5
      );
      for (let i = 0; i < place.count; i++) {
        const u = lerp(0.3, 1, R()),
          point = onBough(bough, u),
          aside = (R() - 0.5) * 0.5,
          down = -0.06 + drop * (0.6 + 0.4 * sin((Math.PI * (u - 0.3)) / 0.7)) * R(),
          toSide = aside < 0 ? -1 : 1;
        hangOne(
          point[0] - dirZ * aside + before[0], point[1] - down, point[2] + dirX * aside + before[2], -dirZ * toSide,
          dirX * toSide, bough.sun * 0.55
        );
      }
    } else {
      /* a bunch that hangs from the bough, widest a third of the way down and drawn to a point */
      const {bough, long, wide} = place,
        top = moved(onBough(bough, place.at), 0.05),
        sun = bough.sun * lerp(0.45, 0.8, place.at);
      underpaint(top, [top[0], top[1] - long * 0.4, top[2]], [top[0], top[1] - long, top[2]], wide * 2, 1, sun);
      for (let i = 0; i < place.count; i++) {
        const along = R(),
          off = wide * Math.pow(sin(Math.PI * Math.pow(along, 0.6)), 0.7),
          angle = gladeAngle + (R() - 0.5) * 3.6,
          outX = cos(angle),
          outZ = sin(angle);
        hangOne(top[0] + outX * off, top[1] - along * long, top[2] + outZ * off, outX, outZ, sun);
      }
    }
  }
  /* what is left of its parts of the layers shows nothing */
  wings.a.fill(0, (plot.from + flown * 2) * STROKE_SIZE, (plot.from + plot.fly * 2) * STROKE_SIZE);
  plot.hung.a.fill(0, stayed * STROKE_SIZE, plot.stay * STROKE_SIZE);
  plot.stayed = stayed;
  wingMesh.sync(plot.from, plot.fly * 2);
  plot.mesh.sync();
  underMesh.sync(plot.under, MONARCHS.UNDER);
  fliers = plots.flatMap(one => one.fliers);
  staying = plots.reduce((sum, one) => sum + (one.stayed || 0), 0);
}

/* the picture upside down in the water: nothing of this is in it. The wood has no water where the eye goes, and each
   butterfly placed a second time is a tenth of a frame */
export function monarchsMirror(mirrored) {
  for (const mesh of meshes) mesh.visible = !!scene && !mirrored;
  for (const plot of plots) plot.mesh.visible = !mirrored;
}

/* each frame: the time since the world opened, and how far the animals have come onto the picture */
export function monarchsStep(t, opacity) {
  if (!scene) return;
  now = t;
  UNIFORMS.uMoT.value.set(t, opacity, 0, 0);
}

/* HOW MUCH SUN a place has at a time of the picture's own, HOW FAR ONE IS IN THE AIR and WHERE IT IS: the same sums as
   moSun, moAloft and moAt in brush.js (without the lean of its bough in the wind). i: which of those that fly; clock:
   the picture's own time, t: since the world opened */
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
    offset = fliers[i] * STROKE_SIZE,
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
    offset = fliers[i] * STROKE_SIZE,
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

/* FOR MEASURING (PW.census.monarchs). state(n): how many fly and how many hang and stay, on how many trees of the
   colony so far (hangs: how many times a tree was hung, more than trees where one was painted again), how much sun
   the glade has now, and of n of those that fly, taken evenly, how many are in the air (more than half way off their
   perch); pace(n): how fast those of n that are off their perch fly now (the middle
   one, nine in ten, the fastest; metres a second); place(i): where one is, and how far in the air */
export const monarchs = {
  get on() {
    return !!scene;
  },
  state(n = 600) {
    if (!scene) return null;
    const clock = uniforms.uTime.value,
      total = fliers.length;
    let aloft = 0;
    for (let k = 0; k < n && total; k++) if (aloftAt(Math.floor((k * total) / n), clock, now) > 0.5) aloft++;
    return {
      t: now, n: total, hung: staying, trees: plots.filter(plot => plot.stayed).length,
      hangs: plots.reduce((sum, plot) => sum + (plot.times || 0), 0), sun: sunOn(scene.x, scene.z, clock), aloft, of: n
    };
  },
  pace(n = 400, dt = 0.2) {
    if (!scene) return null;
    const clock = uniforms.uTime.value,
      total = fliers.length,
      speeds = [],
      here = [0, 0, 0, 0],
      later = [0, 0, 0, 0];
    for (let k = 0; k < n && total; k++) {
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
    return scene && fliers.length ? placeAt(i, uniforms.uTime.value, now, [0, 0, 0, 0]) : null;
  }
};
