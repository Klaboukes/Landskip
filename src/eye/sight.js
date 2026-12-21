// What the eye can see from where: whether the land, a tree, a kelp, a coral or the grass stands between it and a
// thing. Nothing here moves or paints. main.js asks it
// when the eye looks closer at a herd, visit.js when it looks for a place to look from. The world is only read, never
// changed.
import {groundAt, SEA, TAU, REGION, REGIONS, AREA_HALF, clamp, lerp} from '../world/world.js';
import {cam} from '../paint/paint.js';
import {grassAt} from '../plants/flora.js';
import {crownFoot} from '../plants/trees.js';
import {stand} from '../plants/seabed.js';
import {tallNow} from '../animals/beasts.js';

let W = null;
export function sightOf(world) {
  W = world;
  postsByRegion = new Map();
}
export const TAN25 = Math.tan((25 * TAU) / 360),
  ground = (x, z) => Math.max(groundAt(W, x, z), SEA);
/* is there nothing between an eye at (eyeX, eyeY, eyeZ) and that place: no rise in the ground, and no tree. A tree
   close to the eye would fill a long lens, so there it may not stand anywhere in the picture; close to the herd it may
   not stand before it. A kelp is not a crown but a stem with its blades, as wide as they reach and it sways (stand in
   seabed.js; a bull kelp is a bare stem up to the float that carries its blades); one that stands to the side of the
   picture leaves the fish in its middle free, and a kelp forest is full of them */
export function clear(x, y, z, zoom, eyeX = cam.x, eyeY = cam.y, eyeZ = cam.z, plants = W.plants) {
  const dx = x - eyeX,
    dz = z - eyeZ,
    distanceSquared = dx * dx + dz * dz,
    distance = Math.sqrt(distanceSquared),
    halfWidth = (distance * TAN25) / zoom;
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    if (ground(eyeX + dx * t, eyeZ + dz * t) > lerp(eyeY, y, t) - 0.5) return false;
  }
  for (const plant of plants) {
    const toPlantX = plant.x - eyeX,
      toPlantZ = plant.z - eyeZ,
      t = (toPlantX * dx + toPlantZ * dz) / distanceSquared;
    if (t < 0.02 || t > 0.97) continue;
    const def = W.flora[plant.species].def,
      kelp = W.under && stand(def),
      rayHeight = lerp(eyeY, y, t),
      radius = kelp
        ? rayHeight < plant.y + kelp[0] * Math.min(def.h[0], W.surf - plant.y)
          ? kelp[2]
          : kelp[1]
        : Math.max(1.5, def.h[1] * 0.4),
      lateral = Math.abs(toPlantX * dz - toPlantZ * dx) / distance,
      topHeight = plant.y + def.h[1] * 1.05;
    if (
      t < 0.8
        ? lateral < radius + t * halfWidth * (kelp ? 0.6 : 2.2) && topHeight > rayHeight - t * halfWidth * 1.2
        : lateral < radius * 0.5 && topHeight > rayHeight
    )
      return false;
  }
  return true;
}
/* how much of the line from a point y0 over an animal's feet to the eye gets through the grass in front of it (grassAt
   in flora.js: how tall the tufts stand there and how many there are), from 1 (all) down. GRASS_COVER: how much of a
   step's width a tuft covers that stands above the line */
const GRASS_COVER = 0.7,
  grassFraction = (lowHeight, highHeight, height) => {
    let covered = 0;
    for (let i = 0; i < 4; i++)
      covered += clamp((1.15 - height / lerp(lowHeight, highHeight, (i + 0.5) / 4)) / 0.45, 0, 1);
    return covered / 4;
  };
export function through(footX, footZ, footY, eyeX, eyeY, eyeZ) {
  const dx = eyeX - footX,
    dz = eyeZ - footZ,
    distance = Math.hypot(dx, dz),
    ux = dx / distance,
    uz = dz / distance,
    slope = (eyeY - footY) / distance;
  let blocked = 0;
  for (let along = 0.25; along < Math.min(distance, 12); along += 0.5) {
    const x = footX + ux * along,
      z = footZ + uz * along,
      clearance = footY + slope * along - ground(x, z);
    if (clearance < 0) return 0;
    if (clearance > 2.6) break;
    const grass = grassAt(x, z);
    if (grass) blocked += GRASS_COVER * grass[2] * grassFraction(grass[0], grass[1], clearance) * 0.5;
  }
  return Math.exp(-blocked);
}
/* a plant as a post: its place, its foot, its height, half the width of its crown, from what height that begins, and
   half the width of its trunk. Under the crown of a tree (where its frame in trees.js puts it, else from CROWN_START of
   its height up, by its form) only its trunk stands; a low palm's fronds rise from the ground; a kelp: its blades */
const CROWN_START = {round: 0.3, birch: 0.4, pine: 0.5, baobab: 0.55, umbrella: 0.75, palm: 0.6};
export const tall = plant => {
  const def = W.flora[plant.species].def;
  return Math.min(lerp(def.h[0], def.h[1], plant.s > 0.5 ? Math.min(1, (plant.s - 0.5) * 1.6) : 0), plant.room || 1e9);
};
export function post(plant) {
  const def = W.flora[plant.species].def,
    kelp = (W.under || (plant.reef && def.form === 'kelp')) && stand(def);
  if (kelp) {
    const height = Math.min(tall(plant), (W.under ? W.surf : SEA) - plant.y);
    return [plant.x, plant.z, plant.y, height, kelp[1], plant.y + kelp[0] * height, kelp[2], plant];
  }
  /* a coral of a reef round the land is one mass from its foot up, as under water, not a crown on a trunk */
  const plantHeight = tall(plant),
    sea = W.under || plant.reef,
    crownFrame = def.small || sea ? null : crownFoot(def),
    crownStart = def.small || sea ? 0 : crownFrame ? crownFrame[0] : def.low ? 0 : CROWN_START[def.form] || 0;
  return [
    plant.x, plant.z, plant.y, plantHeight, Math.max(sea ? 0.15 : 0.4, plantHeight * (def.w || 0.3) * 0.6),
    plant.y + plantHeight * crownStart,
    crownFrame ? Math.max(0.2, plantHeight * crownFrame[1] * 0.5) : Math.max(0.2, plantHeight * 0.03), plant
  ];
}
/* do grass or the plants that stand by them hide the animals of a herd, seen from (eyeX, eyeY, eyeZ): two fifths of
   their height up must be seen through the grass, and the line to the middle of each pass the plants by. A plant is a
   post of its height and crown, as for a picture (portrait in main.js) */
export function hidden(herd, eyeX, eyeY, eyeZ, plants = W.plants) {
  const standingHeight = herd.size * 1.15,
    posts = [];
  /* heightNow: each animal as high as it is in the posture it has now (tallNow in beasts.js) */
  let heightNow = standingHeight;
  for (const plant of plants)
    if (Math.hypot(plant.x - herd.x, plant.z - herd.z) <= herd.r + 14 && W.flora[plant.species])
      posts.push(post(plant));
  const swims = herd.G.d.form === 'swim',
    blockedAt = (footX, footZ, footY) => {
      if (!W.under && !swims && through(footX, footZ, footY + heightNow * 0.4, eyeX, eyeY, eyeZ) < 0.55) return true;
      const chestY = footY + heightNow * 0.5,
        dx = eyeX - footX,
        dz = eyeZ - footZ,
        distance = Math.hypot(dx, dz),
        ux = dx / distance,
        uz = dz / distance,
        slope = (eyeY - chestY) / distance;
      for (const [postX, postZ, postFoot, postHeight, postRadius, crownStart, trunkRadius] of posts) {
        const along = (postX - footX) * ux + (postZ - footZ) * uz;
        if (along < 0 || along > 16) continue;
        const rayHeight = chestY + slope * along;
        if (rayHeight < postFoot - 0.2 || rayHeight > postFoot + postHeight) continue;
        if (
          Math.abs((postX - footX) * uz - (postZ - footZ) * ux) <
          (rayHeight < crownStart ? trunkRadius : postRadius) + herd.size * 0.3
        )
          return true;
      }
      return false;
    };
  /* each animal where it stands, and one that walks also where it is going (no further than a few of its lengths) */
  for (let i = 0; i < herd.mem.length && i < 24; i++) {
    const animal = herd.mem[i];
    heightNow = standingHeight * tallNow(animal, herd.G.d);
    if (blockedAt(animal.x, animal.z, swims ? SEA : Math.max(animal.y, SEA)))
      return true; /* one that wades or swims: from the water up */
    if (animal.st > 0 && animal.targetX !== undefined) {
      const goalDx = animal.targetX - animal.x,
        goalDz = animal.targetZ - animal.z,
        goalDistance = Math.hypot(goalDx, goalDz),
        reach = Math.min(1, (herd.size * 4) / (goalDistance || 1)),
        x = animal.x + goalDx * reach,
        z = animal.z + goalDz * reach;
      if (goalDistance > 0.5 && blockedAt(x, z, swims ? SEA : ground(x, z))) return true;
    }
  }
  return false;
}

/* HOW MUCH OF ONE THING SHOWS from a place (shown): five lines of sight, three up its height and one to each side, past
   the land and the plants as posts, and through the grass. around: the posts within r of a place, by the regions they
   stand in (a region's are reckoned once) */
let postsByRegion = new Map();
export function around(x, z, r) {
  const found = [],
    firstI = clamp(Math.floor((x - r + AREA_HALF) / REGION), 0, REGIONS - 1),
    lastI = clamp(Math.floor((x + r + AREA_HALF) / REGION), 0, REGIONS - 1),
    firstJ = clamp(Math.floor((z - r + AREA_HALF) / REGION), 0, REGIONS - 1),
    lastJ = clamp(Math.floor((z + r + AREA_HALF) / REGION), 0, REGIONS - 1);
  for (let j = firstJ; j <= lastJ; j++)
    for (let i = firstI; i <= lastI; i++) {
      const index = j * REGIONS + i;
      let regionPosts = postsByRegion.get(index);
      if (!regionPosts) postsByRegion.set(index, (regionPosts = W.plantsIn[index].map(post)));
      for (const candidate of regionPosts)
        if (Math.abs(candidate[0] - x) < r && Math.abs(candidate[1] - z) < r) found.push(candidate);
    }
  return found;
}
/* target: {x, y its foot, z, h how tall, w how wide, grass: is it seen through the grass, me: a plant, that does not
   hide itself} */
export function shown(target, eyeX, eyeY, eyeZ, posts, rough) {
  const dx = eyeX - target.x,
    dz = eyeZ - target.z,
    distance = Math.hypot(dx, dz) || 1,
    ux = dx / distance,
    uz = dz / distance,
    near = Math.min(target.w, target.h) * 0.4;
  let seen = 0;
  for (let k = 0; k < 5; k++) {
    const sideOffset = k < 3 ? 0 : (k - 3.5) * 0.6 * target.w,
      startX = target.x - uz * sideOffset,
      startZ = target.z + ux * sideOffset,
      rayY = target.y + target.h * (k === 0 ? 0.35 : k === 1 ? 0.6 : k === 2 ? 0.85 : 0.6),
      slope = (eyeY - rayY) / distance;
    let blocked = false;
    for (let along = Math.max(near, 0.4); along < distance && !blocked; along += Math.max(1, distance / 16))
      if (groundAt(W, startX + ux * along, startZ + uz * along) > rayY + slope * along - 0.03) blocked = true;
    for (let i = 0; i < posts.length && !blocked; i++) {
      const candidate = posts[i];
      if (candidate[7] === target.me) continue;
      const along = (candidate[0] - startX) * ux + (candidate[1] - startZ) * uz;
      if (along < 0 || along > distance) continue;
      const lateral = Math.abs((candidate[0] - startX) * uz - (candidate[1] - startZ) * ux),
        wide = candidate[4] * 1.15 + 0.25;
      if (lateral > wide) continue;
      const rayHeight = rayY + slope * along;
      if (
        rayHeight > candidate[2] - 0.2 &&
        rayHeight < candidate[2] + candidate[3] &&
        lateral < (rayHeight < candidate[5] ? candidate[6] : wide)
      )
        blocked = true;
    }
    if (!blocked) seen++;
  }
  return (
    (seen / 5) *
    (rough || !target.grass || W.under || !seen
      ? 1
      : Math.min(1, through(target.x, target.z, target.y + target.h * 0.5, eyeX, eyeY, eyeZ) * 1.15))
  );
}
