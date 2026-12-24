// The animals: a few strokes each, painted again every frame where they are by then. Herds graze and amble over the
// open land,
// birds cross the sky in lines or sail on the air, waders stand in the shallows, swans and ducks paddle on the water,
// and far out a whale shows
// its back now and then. Under water fish go round in schools or hang over a coral, rays and turtles glide, jellyfish
// drift.
// Nobody is in a hurry.
import {onPads} from '../world/rafts.js';
import {wadeable} from '../world/salmonrun.js';
import {sockeye} from './sockeye.js';
import {TAU, SEA, MAP, lerp, smooth, times, mix3, mkRng, grownAt, diet, guestsAt, isAbout} from '../world/world.js';
import {doing, whenOf} from '../world/hours.js';
import {homing} from '../world/passage.js';
import {layer, put, lie, strokeMesh, strokeMat, uniforms} from '../paint/brush.js';
import {crownFoot} from '../plants/trees.js';
import {
  W, startTime, heightAt, normalAt, lit, shadeAt, groundAlb, snowAt, SUNH, shadowLength, UNDER, DIVED, SUNKEN, day, atHome,
  lightReef, SURF, cam, viewAhead, UNDER_THE_SEA, hooks, hang, COMMON, LIGHT, WIND, hourNow, skyNow, isEvening
} from '../paint/paint.js';
import {FAUNA, ashore} from '../world/nature.js';
import {sitsAt, swimsFrom} from '../world/ponds.js';
import {amble, beast, feed, mouth, reachTop, travel} from './beasts.js';
import {bound, roo} from './kangaroos.js';
import {boughs, sitter, takeSeats} from './proboscis.js';
import {percher} from './hoatzin.js';
import {lemur, lope} from './lemurs.js';
import {wade, wader, wash} from './waders.js';
import {paddle, swimmer, waterline} from './swimmers.js';
import {awashAt, surfacer} from './surfacers.js';
import {crawl, crawler, groundBed} from './crawlers.js';
import {idle, gator} from './gators.js';
import {glide, glider, pulse, jelly, glideSpeed} from './gliders.js';
import {school, swim, fish, fishSpeed, crowded} from './fishes.js';
import {birdAt, fly, flier, heading, lead, RUNS_OUT, sinceTouch, stops} from './fliers.js';
import {surface, cetacean, blows, water, splash, shade, SHOWS, underSpine, isWhale, whaleFrame} from './whales.js';
import {swarmWorld, swarmStep, swarm} from './swarm.js';
import {clearSkeins, paintSkein, hangSkeins, skein, farBird} from './skeins.js';
import {clearCrowds, paintCrowd, hangCrowds, crowdAt, sinceAlarm} from './rising.js';
import {paintColony, paintHauled} from './icefolk.js';
import {paintPenguins} from './penguins.js';
import {paintIslanders} from './islanders.js';
import {bandWorld, flamingos, membersOf, paintBand} from './flamingos.js';
import {shoalWorld, shoalStep, shoal, shoalAway} from './shoal.js';

/* animals and birds are painted at their true size: far off they are small, or hidden, and the eye looks closer now and
   then (main.js) */
const SIZE_SCALE = 1,
  BIRD_SCALE = 1;
const bodyMaterial = strokeMat(COMMON, ['WORLD', 'FORM']),
  softMaterial = strokeMat(COMMON, ['WORLD'], {blend: true, minPx: 2});
const bodyLayer = layer(3000),
  shadowLayer = layer(600),
  blowLayer = layer(300);
const bodyMesh = hang(strokeMesh(bodyLayer, bodyMaterial, 6), 7.2),
  shadowMesh = hang(strokeMesh(shadowLayer, softMaterial, 4), 4.6),
  /* what stands in the water, a bear among the salmon: painted before its sheet, which lies over the legs */
  wadingLayer = layer(40),
  wadingMesh = hang(strokeMesh(wadingLayer, bodyMaterial, 6), UNDER_THE_SEA),
  blowMesh = hang(strokeMesh(blowLayer, softMaterial, 4), 7.3);
/* the birds on the water, cut where they meet it (FLOAT), and what the water takes from them: a wake, rings. That lies
   on the water, after it is painted, and not in its mirror */
const swimmerLayer = layer(1500),
  waterLayer = layer(800),
  swimmerMesh = hang(strokeMesh(swimmerLayer, strokeMat(COMMON, ['WORLD', 'FORM', 'FLOAT']), 6), 7.2),
  waterMesh = hang(strokeMesh(waterLayer, softMaterial, 4), 6.5);
/* the jellyfish, in a layer the water shows through, painted after the bodies */
const jellyLayer = layer(1500),
  jellyMesh = hang(strokeMesh(jellyLayer, strokeMat(COMMON, ['WORLD', 'FORM'], {blend: true, minPx: 2}), 6), 7.25);
/* turtles and rays: large on the picture through the lens, so their strokes are drawn in finer pieces */
const glideLayer = layer(600),
  glideMesh = hang(strokeMesh(glideLayer, bodyMaterial, 10), 7.2);
/* fish: their bodies bend as they swim, so their strokes too are drawn in finer pieces */
const fishLayer = layer(12000),
  fishMesh = hang(strokeMesh(fishLayer, bodyMaterial, 12), 7.2);
/* the wings and tails of birds in the air: flat, so their strokes have no round body (fliers.js) */
const wingLayer = layer(2000),
  wingMesh = hang(strokeMesh(wingLayer, strokeMat(COMMON, ['WORLD']), 6), 7.2);
/* whales and dolphins at the surface, cut where they meet the water (whales.js); their blows are soft, in blowLayer */
const whaleLayer = layer(1500),
  whaleMesh = hang(strokeMesh(whaleLayer, strokeMat(COMMON, ['WORLD', 'FORM', 'FLOAT', 'BREACH']), 8), 7.2);
/* crabs and mudskippers (crawlers.js), in a layer of their own: a crowd of them is there or not at all; their shadows and burrows
   lie on the ground with the other shadows */
const crawlLayer = layer(1200),
  crawlMesh = hang(strokeMesh(crawlLayer, bodyMaterial, 6), 7.2);
const random = Math.random,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const capped = colour => {
  const peak = Math.max(colour[0], colour[1], colour[2]);
  if (peak > 1.2) {
    const scale = 1.2 / peak;
    colour[0] *= scale;
    colour[1] *= scale;
    colour[2] *= scale;
  }
  return colour;
};
const UP_NORMAL = [0, 0.85, 0];

/* the stroke being put down: all of an animal's strokes keep their own seed, so its paint does not crawl as it moves */
let opacity = 1,
  birth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  distance = 0,
  now = 0,
  sightRange = 1e9; /* sightRange: under water, how far off a thing can still be seen */
const stroke = (start, middle, end, width, c1, c2, shape, dry) =>
  put(
    bodyLayer, start[0], start[1], start[2], middle[0], middle[1], middle[2], end[0], end[1], end[2], width, c1, c2,
    shape, birth, dry, opacity, (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
/* for measuring (PW.census.seen): how many animals stand in the picture of the last frame large enough to be read, 8 px
   or more on a screen 768 high, and how many of those stand clear, at 24 px or more; then the same two for those that
   are not of the air */
const seen = [0, 0, 0, 0];
let frameCos = 0,
  seenRow = 0;
/* HOW LARGE an animal stands on the picture: its size over its distance, times what the lens enlarges (zoom: 1 at the
   eye's wide lens, more when it looks closer; screenSize, of which .012 is 10 px on a screen 768 high). From that
   follows how much of the detail it gets that only shows from near by (detail, 0 to 1: it comes in slowly between 16
   and 30 px of body), and whether it counts as seen. size is what is measured for the count, body what the detail goes
   by: for a bird its body, not its wings. */
let screenSize = 0,
  detail = 0,
  detailIndex = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0,
  toEyeScale = 1,
  zoom = 1;
const mark = (x, y, z, size, body = size) => {
  const vx = x - cam.x,
    vy = y - cam.y,
    vz = z - cam.z,
    dist = Math.hypot(vx, vy, vz),
    apparent = (size / dist) * zoom,
    shiftScale = (-body * 0.12) / dist;
  screenSize = apparent;
  detail = smooth(0.02, 0.036, (body / dist) * zoom);
  detailIndex = 0;
  toEyeScale = 1;
  toEyeX = vx * shiftScale;
  toEyeY = vy * shiftScale;
  toEyeZ = vz * shiftScale;
  if (dist > sightRange * 0.7 || vx * viewAhead[0] + vy * viewAhead[1] + vz * viewAhead[2] < dist * frameCos) return;
  if (apparent > 0.01) seen[seenRow]++;
  if (apparent > 0.03) seen[seenRow + 1]++;
};
/* a stroke of that detail. It has seeds of its own: were it to take its seed from the row of the others, their paint
   would change the moment it came. And it lies a little toward the eye (toEyeX, toEyeY, toEyeZ): a body is a mark that
   faces the eye, and what is laid on the middle of the animal is behind the lower half of it when seen from above */
const strokeNear = (start, middle, end, width, c1, c2, shape, dry) =>
  put(
    bodyLayer, start[0] + toEyeX * toEyeScale, start[1] + toEyeY * toEyeScale, start[2] + toEyeZ * toEyeScale,
    middle[0] + toEyeX * toEyeScale, middle[1] + toEyeY * toEyeScale, middle[2] + toEyeZ * toEyeScale,
    end[0] + toEyeX * toEyeScale, end[1] + toEyeY * toEyeScale, end[2] + toEyeZ * toEyeScale, width, c1, c2, shape,
    birth, dry, opacity * detail, (strokeSeed + 0.41 + detailIndex++ * 0.0531) % 1
  );
const visible = (x, y, z, far, cosView) => {
  const vx = x - cam.x,
    vy = y - cam.y,
    vz = z - cam.z,
    dist = Math.hypot(vx, vy, vz);
  distance = dist;
  return (
    dist < far && (dist < 25 || (vx * viewAhead[0] + vy * viewAhead[1] + vz * viewAhead[2]) / dist > cosView - 0.12)
  );
};

/* may this kind stand or swim here? */
function fits(def, x, z) {
  if (Math.abs(x) > MAP * 0.47 || Math.abs(z) > MAP * 0.47) return false;
  const above = heightAt(x, z) - SEA,
    form = def.form;
  if (form === 'quad')
    return (
      (def.hab === 'shore' ? above > 0.35 && above < 4.5 : def.hab === 'crag' ? above > 8 : above > 0.9) &&
      normalAt(x, z)[1] > (def.hab === 'crag' ? 0.7 : 0.92)
    );
  /* what lives on the shore (shore.js) keeps to its band of it */
  if (def.band) return above > def.band[0] && above < def.band[1];
  /* one that walks on lily pads keeps to them, where there are any */
  if (def.treads && W.pads) return onPads(W, x, z);
  /* a wader in the shallows stands where the water is no deeper than its legs carry it clear; a small one also on the
     wet shore */
  if (form === 'wader')
    return def.hab === 'shore'
      ? above > 0.3 && above < 3
      : def.hab === 'meadow'
        ? above > 0.9 && normalAt(x, z)[1] > 0.92
        : above < (def.size < 0.5 ? 0.25 : -0.03) && above > -Math.min(0.7, 0.36 * def.size);
  if (def.gator) return above < -0.3;
  if (form === 'swim') return above < -Math.max(swimsFrom(def), W.ice ? W.ice + 0.35 : 0);
  return above < -5;
}

/* a bear that fishes keeps to the shallows where the salmon are */
const wadesThere = (def, x, z) => wadeable(heightAt(x, z) - SEA);

let allGroups = [];
hooks.world = world => {
  census.wary.length = census.went.length = 0;
  swarmWorld(world); /* a spectacle's cloud (swarm.js) */
  bandWorld(world); /* a band of flamingos (flamingos.js) */
  shoalWorld(world); /* the great school of a kelp forest (shoal.js) */
  settleIn(world, world.groups, mkRng(world.seed * 31 + 5));
  /* in a day that passes: those of the other hours as well, who are not there yet (WHO COMES AND GOES, below) */
  everyone = null;
  if (!day) return;
  const own = allGroups;
  settleIn(world, [...guestsAt(world, 'noon'), ...guestsAt(world, 'night')], mkRng(world.seed * 31 + 6));
  for (const group of allGroups) group.there = 0;
  everyone = [...own, ...allGroups];
  allGroups = own;
  /* and the flocks that fly in to roost and out again (homing in passage.js), which have a course of their own */
  settleIn(world, homing(world, day, everyone.map(group => group.g)), mkRng(world.seed * 31 + 7));
  own.push(...allGroups);
  everyone.push(...allGroups);
  allGroups = own;
  for (const group of everyone) {
    if (group.of) continue;
    group.there ??= 1;
    group.g = {...group.g}; /* whether it rests changes with the hour, and the world stays as it is */
    group.base = FAUNA[group.g.species.key];
  }
};
/* the animals of these groups, each on its place */
function settleIn(world, entries, R) {
  allGroups = [];
  for (const entry of entries) {
    const def = entry.species.def,
      group = {d: def, g: entry, list: [], x: entry.x, z: entry.z, rad: entry.rad, t: 60 + R() * 120, y: null, pat: []};
    /* a herd that grazes keeps to the grass (world.js, grownAt): it walks and moves on only where it grows. Not one
       that the world could put nowhere else, or it would stand still */
    group.fit =
      !entry.air && diet(def) === 'grass' && grownAt(world, entry.x, entry.z) >= 0.5
        ? (def, x, z) => fits(def, x, z) && grownAt(world, x, z) >= 0.5
        : entry.wades ? wadesThere : fits;
    for (let i = 0; i < entry.n; i++) {
      const animal = {
        s: entry.n > 4 && R() < 0.18 ? 0.64 : lerp(0.88, 1.12, R()), seed: R(), r: R(), r2: R(), male: R() < 0.4,
        h: R() * TAU, t: R() * 20, st: 0, grazes: R() < 0.7 ? 1 : 0, g: 0, walk: 0, ph: R() * TAU, x: 0, z: 0, y: 0,
        targetX: 0, targetZ: 0, sc: null, sn: UP_NORMAL, sx: 1e9, sz: 0, sv: 1
      };
      if (!entry.air && !entry.band && !entry.colony && !entry.hauled) {
        let placed = false;
        for (let k = 0; k < 14 && !placed; k++) {
          const angle = R() * TAU,
            fromCentre = Math.sqrt(R()) * entry.rad;
          animal.x = entry.x + Math.cos(angle) * fromCentre;
          animal.z = entry.z + Math.sin(angle) * fromCentre;
          placed = group.fit(def, animal.x, animal.z);
        }
        if (!placed) {
          animal.x = entry.x + (R() - 0.5) * 3;
          animal.z = entry.z + (R() - 0.5) * 3;
        }
        animal.y = heightAt(animal.x, animal.z);
        animal.g = def.nograze ? 0 : animal.grazes;
      }
      group.list.push(animal);
    }
    if (entry.perch) takeSeats(group);
    if (entry.bank) ontoBank(world, group, entry.bank);
    if (entry.band) group.members = membersOf(entry, entry.n);
    allGroups.push(group);
    if (diet(def) === 'browse') group.twigs = twigs(world, group);
    /* a flock that comes down: the birds it is while it stands on the grass, a group of its own that is empty as long
       as they fly (land, below) */
    if (entry.land) {
      const groundDef = ashore(def);
      group.down = {
        d: groundDef,
        g: {
          species: {key: entry.species.key, def: groundDef}, air: false, x: entry.cx, z: entry.cz, rad: 8, n: entry.n
        },
        of: group,
        list: [],
        x: entry.cx,
        z: entry.cz,
        rad: 8,
        t: 1e9,
        y: null,
        op: 0,
        pat: [],
        fit: fits
      };
      allGroups.push(group.down);
    }
  }
  /* in snow: the ground the wind has blown bare where the muskoxen are, and the patches that those of a herd that graze
     stand at */
  /* what swims: in a world under water painted with the other animals; over a reef round the land, seen from the air,
     after the sheet of the sea and before the flecks on it, which so lie over it (and see throughWater) */
  fishMesh.renderOrder = glideMesh.renderOrder = world.under ? 7.2 : 5.5;
  jellyMesh.renderOrder = world.under ? 7.25 : 5.55;
  FOOD.on = !world.under && (!!world.snow || world.snowline < 1e8);
  if (FOOD.on)
    for (const group of allGroups) {
      const def = group.d;
      if (group.of) continue;
      /* a wader that feeds on the land finds its food where the wind has blown the ground bare, as a muskox does
         (waders.js) */
      if (def.form === 'wader' && def.hab !== 'shallows') {
        bare(group, R, startTime + 4.5);
        for (const animal of group.list) animal.grazes = 0;
        continue;
      }
      if (def.form !== 'quad' || def.nograze) continue;
      if (def.bare) bare(group, R, startTime + 4.5);
      for (const animal of group.list) {
        if (!animal.grazes) continue;
        const size = def.size * animal.s;
        /* a muskox that grazes stands on such ground from the first */
        if (def.bare) {
          const spot = FOOD.bare(group),
            mouthReach = mouth(def, size);
          if (spot) {
            const angle = R() * TAU,
              fromCentre = Math.sqrt(R()) * Math.max(0, spot.r * 0.7 - mouthReach - 0.35 * size),
              x = spot.x + Math.cos(angle) * fromCentre,
              z = spot.z + Math.sin(angle) * fromCentre;
            if (group.fit(def, x, z)) {
              animal.x = x;
              animal.z = z;
              animal.y = heightAt(x, z);
            }
          }
        }
        feed(group, animal, def, size, FOOD);
        animal.g = animal.grazes;
      }
      /* what is there from the first is painted on after the land */
      for (const spot of group.pat) spot.from = Math.max(spot.from, startTime + 4.5);
    }
}
/* those of a group of water birds that sit on the bank (ponds.js): each on a place of its own, clear of the others, most
   of them facing much the same way. By dice of their own. One that finds no place swims with the rest */
function ontoBank(world, group, bank) {
  /* (y: a little over the ground, whose strokes lie on it) */
  const R = mkRng(world.seed * 3271 + Math.round(bank.x * 16) + Math.round(bank.z * 16) * 61),
    facing = R() * TAU,
    seated = [];
  for (const animal of group.list) {
    if (seated.length >= bank.n) break;
    const size = group.d.size * animal.s;
    for (let tries = 0; tries < 40; tries++) {
      const angle = R() * TAU,
        off = Math.sqrt(R()) * bank.rad,
        x = bank.x + Math.cos(angle) * off,
        z = bank.z + Math.sin(angle) * off;
      if (!sitsAt(world, x, z) || seated.some(other => Math.hypot(other.x - x, other.z - z) < size * 1.25)) continue;
      Object.assign(animal, {x, z, y: heightAt(x, z) + 0.03 + 0.05 * size, h: facing + (R() - 0.5) * 2.2, sits: 1});
      seated.push(animal);
      break;
    }
  }
}
/* what a herd of browsers has to eat on its ground: the shrubs, and the trees that hang low enough for it (beasts.js,
   twig): each [x, z, its foot, how high its leaf begins, how high it goes, half its width] */
function twigs(world, group) {
  const found = [],
    reach = group.rad + 16,
    topReach = reachTop(group.d, group.d.size * 1.1);
  for (const plant of world.plants) {
    if (Math.abs(plant.x - group.x) > reach + 55 || Math.abs(plant.z - group.z) > reach + 55) continue;
    const def = world.flora[plant.species].def;
    if (def.form === 'cactus' || (world.season === 'winter' && 0)) continue;
    const height = lerp(def.h[0], def.h[1], plant.s > 0.5 ? Math.min(1, (plant.s - 0.5) * 1.6) : 0),
      crown = def.small ? null : crownFoot(def),
      leafLow = def.small || def.low ? 0.1 * height : crown ? crown[0] * height : 0.4 * height;
    if (height < group.d.size * 0.35 || leafLow > topReach) continue;
    found.push([plant.x, plant.z, plant.y, leafLow, height, Math.max(0.3, height * (def.w || 0.3) * 0.5)]);
  }
  return found;
}
hooks.mirror = mirrored => {
  shadowMesh.visible = !mirrored;
  patchMesh.visible = !mirrored;
  waterMesh.visible = !mirrored;
  jellyMesh.visible = !mirrored;
};

/* WHAT THE HERDS EAT IN WINTER. Where a herd grazes in snow, the snow is scraped away in patches and the lichen and the
   sedge under it show; muskoxen graze where the wind has blown the ground bare. Which animal grazes where is decided in
   amble (beasts.js), with this to ask. A patch opens over six seconds (o: how far, 0 to 1); one that no animal has used
   for a minute is snowed over again in forty-five, a bare stretch only once its herd has gone. None is ever there or
   gone at once. The colours are those of the ground under this world's light */
const patchLayer = layer(800),
  patchMaterial = strokeMat(COMMON, ['WORLD', 'RELIT 1'], {blend: true, minPx: 2}),
  patchMesh = hang(strokeMesh(patchLayer, patchMaterial, 4), 4.55);
const LICHEN = [0.44, 0.46, 0.36],
  STRAW = [0.5, 0.41, 0.25],
  EARTH = [0.15, 0.12, 0.09];
const FOOD = {
  on: false,
  snow: (x, z) => snowAt(x, z),
  /* a patch of the herd under this mouth that this animal may graze at: not a hollow another one stands at already */
  at(group, animal, x, z) {
    for (const spot of group.pat)
      if (
        (spot.bare || !spot.who || spot.who === animal) &&
        (spot.bare || !group.d.bare) &&
        Math.hypot(spot.x - x, spot.z - z) < spot.r * 0.75
      )
        return spot;
    return null;
  },
  dig(group, x, z, size) {
    const def = group.d,
      spot = patch(x, z, (0.55 + 0.15 * random()) * def.len * size, false, def.lichen);
    group.pat.push(spot);
    return spot;
  },
  bare(group) {
    const wanted = group.pat.filter(spot => spot.bare && spot.want);
    return wanted.length ? wanted[(random() * wanted.length) | 0] : null;
  },
  use(animal, spot) {
    animal.pat = spot;
    spot.who = animal;
    spot.want = 1;
  },
  done(animal) {
    const spot = animal.pat;
    if (spot) {
      if (spot.who === animal) spot.who = null;
      spot.used = now;
      animal.pat = null;
    }
  }
};
/* bare ground for a herd of muskoxen, where it has none yet: on the rises of its ground, where the wind takes the snow
   off */
function bare(group, R, from) {
  const def = group.d,
    wanted = Math.ceil(group.list.length / 2) + 1;
  let open = group.pat.filter(
    spot => spot.bare && spot.want && Math.hypot(spot.x - group.x, spot.z - group.z) < group.rad
  ).length;
  for (let attempt = 0; attempt < 12 && open < wanted; attempt++) {
    let best = null,
      bestScore = -1e9;
    for (let candidate = 0; candidate < 5; candidate++) {
      const angle = R() * TAU,
        fromCentre = Math.sqrt(R()) * group.rad * 0.8,
        x = group.x + Math.cos(angle) * fromCentre,
        z = group.z + Math.sin(angle) * fromCentre,
        r = (2.2 + 1.4 * R()) * def.size;
      if (
        !group.fit(def, x, z) ||
        snowAt(x, z) < 0.3 ||
        group.pat.some(spot => Math.hypot(spot.x - x, spot.z - z) < spot.r + r)
      )
        continue;
      const rise =
        heightAt(x, z) - (heightAt(x + 8, z) + heightAt(x - 8, z) + heightAt(x, z + 8) + heightAt(x, z - 8)) / 4;
      if (rise > bestScore) {
        bestScore = rise;
        best = [x, z, r];
      }
    }
    if (best) {
      const spot = patch(best[0], best[1], best[2], true, false);
      spot.from = from;
      group.pat.push(spot);
      open++;
    }
  }
}
/* a new patch, and the strokes it is painted with, lying on the ground. A hollow scraped in the snow: its floor of
   sedge and dry grass (of lichen, for reindeer), the wall toward the sun in shade, the snow thrown out on the far
   rim in the light. Bare ground: sedge, grass and lichen, a stone or two, and tongues of snow over its edge */
const patch = (...args) => atHome(() => paintPatch(...args));
function paintPatch(x, z, radius, isBare, lichen) {
  const height = heightAt(x, z),
    normal = normalAt(x, z),
    shadeValue = shadeAt(x, z),
    ground = W.ground,
    groundAlbedo = groundAlb(x, z, height, normal[1]),
    R = mkRng((random() * 1e9) | 0),
    between = (a, b) => a + (b - a) * R();
  const snowColour = lit(groundAlbedo, normal, shadeValue, height, 0.95),
    shadeColour = lit(groundAlbedo, normal, 0, height, 0.75),
    sedge = lit(mix3(ground.grassB, STRAW, 0.55), normal, shadeValue * 0.8, height),
    grass = lit(mix3(ground.grassA, STRAW, 0.4), normal, shadeValue * 0.8, height),
    lichenColour = lit(LICHEN, normal, shadeValue * 0.85, height),
    earth = lit(mix3(EARTH, ground.grassA, 0.3), normal, shadeValue * 0.7, height),
    rock = lit(ground.rock2, normal, shadeValue, height);
  const strokes = [],
    sunX = SUNH[0],
    sunZ = SUNH[2],
    addStroke = (startX, startZ, midX, midZ, endX, endZ, width, c1, c2, shape, dry, opacity) =>
      strokes.push([
        startX, heightAt(startX, startZ) + 0.12, startZ, midX, heightAt(midX, midZ) + 0.12, midZ, endX,
        heightAt(endX, endZ) + 0.12, endZ, width, c1, c2, shape, dry, opacity, R()
      ]);
  /* a stroke over the patch, its middle at (u, v) from the centre, along angle, length long */
  const strokeAt = (u, v, angle, length, width, c1, c2, shape, dry, opacity) => {
    const cx = x + u,
      cz = z + v,
      dx = (Math.cos(angle) * length) / 2,
      dz = (Math.sin(angle) * length) / 2,
      bend = between(-0.3, 0.3);
    addStroke(cx - dx, cz - dz, cx - dz * bend, cz + dx * bend, cx + dx, cz + dz, width, c1, c2, shape, dry, opacity);
  };
  /* an arc along the rim, at ringScale times the radius, round the side that (ux, uz) points to, spread to each side
     of it */
  const arc = (ux, uz, ringScale, spread, width, c1, c2, opacity, shape = 2) => {
    const bearing = Math.atan2(uz, ux),
      ringPoint = t => [x + Math.cos(bearing + t) * radius * ringScale, z + Math.sin(bearing + t) * radius * ringScale],
      p0 = ringPoint(-spread),
      p1 = ringPoint(0),
      p2 = ringPoint(spread);
    addStroke(p0[0], p0[1], p1[0], p1[1], p2[0], p2[1], width, c1, c2, shape, 0.35, opacity);
  };
  if (!isBare) {
    const angle = between(0, TAU);
    strokeAt(0, 0, angle, radius * 1.9, radius * 1.5, earth, sedge, 4, 0.3, 1);
    strokeAt(
      between(-0.15, 0.15) * radius, between(-0.15, 0.15) * radius, angle + between(-0.4, 0.4), radius * 1.5,
      radius * 0.75, sedge, grass, 2, 0.6, 0.95
    );
    strokeAt(
      between(-0.25, 0.25) * radius, between(-0.25, 0.25) * radius, angle + between(1, 2), radius * 1.1, radius * 0.5,
      lichen ? lichenColour : grass, lichen ? times(lichenColour, 1.1) : sedge, 2, 0.6, 0.9
    );
    arc(sunX, sunZ, 0.78, 0.8, radius * 0.55, shadeColour, times(shadeColour, 1.1), 1, 4);
    arc(-sunX, -sunZ, 1.1, 0.9, radius * 0.26, times(snowColour, 1.06), snowColour, 0.8);
  } else {
    const runAngle = between(0, TAU);
    for (let i = 0; i < 2; i++)
      strokeAt(
        between(-0.2, 0.2) * radius, between(-0.2, 0.2) * radius, runAngle + between(-0.5, 0.5),
        radius * between(1.4, 1.8), radius * between(0.8, 1), i ? sedge : earth, grass, 4, 0.3, 0.9
      );
    for (let i = 0; i < 8; i++) {
      const angle = between(0, TAU),
        fromCentre = Math.sqrt(R()) * radius * 0.55,
        colour = [sedge, grass, lichenColour, sedge, earth, grass, sedge, lichenColour][i];
      strokeAt(
        Math.cos(angle) * fromCentre, Math.sin(angle) * fromCentre, runAngle + between(-0.6, 0.6),
        radius * between(0.6, 1), radius * between(0.24, 0.38), colour, times(colour, 1.1), 2, 0.55, 0.9
      );
    }
    for (let i = 0; i < 3; i++) {
      const angle = between(0, TAU),
        fromCentre = between(0.2, 0.6) * radius;
      strokeAt(
        Math.cos(angle) * fromCentre, Math.sin(angle) * fromCentre, between(0, TAU), radius * 0.14,
        radius * between(0.1, 0.16), rock, times(rock, 1.15), 3, 0.3, 0.95
      );
    }
    for (let i = 0; i < 4; i++) {
      const angle = (i * TAU) / 4 + between(-0.5, 0.5);
      arc(
        Math.cos(angle), Math.sin(angle), between(0.82, 0.98), between(0.4, 0.7), radius * between(0.2, 0.3),
        snowColour, times(snowColour, 1.04), 0.8
      );
    }
  }
  return {
    x, z, y: height, r: radius, n: normal, bare: isBare, o: 0, from: 0, want: 1, who: null, used: now, k: strokes
  };
}
/* each frame: a patch opens, or is snowed over, as it is used or not, and is painted where it may be seen */
function upkeep(group, dt, cosView) {
  const spots = group.pat;
  if (!spots || !spots.length) return;
  let hollows = 0;
  for (let i = spots.length - 1; i >= 0; i--) {
    const spot = spots[i];
    if (spot.who) spot.used = now;
    if (
      spot.want &&
      !spot.who &&
      now - spot.used > (spot.bare ? (Math.hypot(spot.x - group.x, spot.z - group.z) > group.rad + 25 ? 30 : 1e9) : 60)
    )
      spot.want = 0;
    if (spot.want && !spot.bare && ++hollows > group.list.length * 3 + 6 && !spot.who)
      spot.want = 0; /* too many hollows: the oldest are let go */
    spot.o = spot.want ? (now >= spot.from ? Math.min(1, spot.o + dt / 6) : spot.o) : Math.max(0, spot.o - dt / 45);
    if (!spot.want && spot.o <= 0) {
      spots.splice(i, 1);
      continue;
    }
    if (spot.o <= 0 || !visible(spot.x, spot.y, spot.z, 260, cosView)) continue;
    const spotOpacity = spot.o * spot.o * (3 - 2 * spot.o);
    for (const args of spot.k) {
      const index = put(
        patchLayer, args[0], args[1], args[2], args[3], args[4], args[5], args[6], args[7], args[8], args[9], args[10],
        args[11], args[12], birth, args[13], args[14] * spotOpacity, args[15]
      );
      lie(patchLayer, index, spot.n);
    }
  }
}

/* the shadow of an animal on the ground, in the colour the ground has in the shade */
function shadow(animal, bodyLength, size, over = 0.14) {
  /* in a day that passes it comes and goes with the light, and takes its colour from it */
  const strength = day ? uniforms.uCast.value.y * smooth(0.2, 0.45, animal.sv) : 1;
  if (day ? strength < 0.01 : animal.sv < 0.4) return;
  if (!animal.sc || Math.hypot(animal.x - animal.sx, animal.z - animal.sz) > 1.5) {
    const height = heightAt(animal.x, animal.z),
      normal = normalAt(animal.x, animal.z);
    animal.sa = groundAlb(animal.x, animal.z, height, normal[1]);
    animal.sc = lit(animal.sa, normal, 0, height, 0.8);
    animal.sn = normal;
    animal.sx = animal.x;
    animal.sz = animal.z;
  } else if (day) animal.sc = lit(animal.sa, animal.sn, 0, animal.y, 0.8);
  const length = Math.min(size * shadowLength, 11),
    startX = animal.x + SUNH[0] * bodyLength * 0.25,
    startZ = animal.z + SUNH[2] * bodyLength * 0.25,
    endX = animal.x - SUNH[0] * length,
    endZ = animal.z - SUNH[2] * length,
    midX = (startX + endX) / 2,
    midZ = (startZ + endZ) / 2;
  const index = put(
    shadowLayer, startX, animal.y + over, startZ, midX, Math.max(heightAt(midX, midZ), SEA) + over + 0.02, midZ,
    endX, Math.max(heightAt(endX, endZ), SEA) + over, endZ, bodyLength * 0.8, animal.sc, animal.sc, 4, birth, 0.3,
    0.62 * opacity * strength, animal.seed
  );
  lie(shadowLayer, index, animal.sn);
}

/* THE BURROW of those that live in one (burrow in nature.js: how wide its mouth is, in metres): where the world put them,
   a dark mouth in the slope, with the earth and the stones they threw out before it. It is there from near by only */
const DUG_EARTH = [0.34, 0.27, 0.19];
function burrow(group, def, cosView) {
  const {x, z} = group.g,
    height = heightAt(x, z);
  if (!visible(x, height, z, 90, cosView)) return;
  const near = opacity * smooth(85, 50, distance);
  if (near < 0.03) return;
  if (!group.mouth || day) {
    const normal = normalAt(x, z),
      seen = shadeAt(x, z),
      ground = groundAlb(x, z, height, normal[1]),
      earth = DUG_EARTH.map((part, i) => part * 0.75 + ground[i] * 0.25);
    group.mouth = {
      normal, dark: lit(earth.map(part => part * 0.14), normal, seen * 0.2, height), pale: lit(earth, normal, seen, height),
      stone: lit(earth.map(part => part * 0.7), normal, seen, height)
    };
  }
  const {normal, dark, pale, stone} = group.mouth,
    slope = Math.hypot(normal[0], normal[2]),
    /* it opens down the slope */
    downX = slope > 0.02 ? normal[0] / slope : 1,
    downZ = slope > 0.02 ? normal[2] / slope : 0,
    wide = def.burrow;
  const lying = (down, aside, halfLength, width, colour, lift, share, seed) => {
    const spot = t => {
      const atX = x + downX * down - downZ * (aside + t * halfLength),
        atZ = z + downZ * down + downX * (aside + t * halfLength);
      return [atX, heightAt(atX, atZ) + lift, atZ];
    };
    const index = put(
      shadowLayer, ...spot(-1), ...spot(0), ...spot(1), width, colour, colour, 4, birth, 0.4, share * near, seed
    );
    lie(shadowLayer, index, normal);
  };
  lying(wide * 2.6, wide * 0.3, wide * 2.4, wide * 3.2, pale, 0.03, 0.9, 0.21);
  lying(wide * 4.6, -wide * 0.6, wide * 1.7, wide * 2.4, pale, 0.035, 0.75, 0.47);
  lying(wide * 3.4, -wide * 1.1, wide * 0.8, wide * 0.8, stone, 0.04, 0.8, 0.63);
  lying(wide * 4.3, wide * 1.2, wide * 0.6, wide * 0.7, stone, 0.04, 0.8, 0.86);
  lying(0, 0, wide * 0.8, wide * 1.7, dark, 0.045, 1, 0.35);
}

/* those that sit in a tree over the river, on their boughs (proboscis.js) */
function troop(group, def, time, cosView) {
  if (group.perch) boughs(bodyLayer, opacity, birth, group.perch, shadeAt);
  for (const animal of group.list) {
    const size = def.size * animal.s;
    if (!visible(animal.x, animal.y + size * 0.3, animal.z, 330, cosView)) continue;
    mark(animal.x, animal.y, animal.z, size);
    animal.sv = shadeAt(animal.x, animal.z);
    animal.asleep = !!group.g.rest;
    (def.plume ? percher : sitter)(bodyLayer, opacity, birth, animal, def, time);
  }
}
/* THE FOUR-LEGGED ANIMALS: the herd here; how each walks and how it is painted is in beasts.js */
function quads(group, def, time, dt, cosView) {
  if (def.perched) return troop(group, def, time, cosView);
  /* the herd moves on now and then, to a place nearby */
  if (!group.g.rest) group.t -= dt; /* a herd that rests stays where it lies */
  if (day) thirst(group, def);
  if (group.t <= 0 && toDrink(group, def)) group.t = 25 + random() * 20;
  if (group.t <= 0) {
    group.t = 80 + random() * 160;
    /* a hunter goes toward a herd as often as not, though never nearer than 70 */
    let target = null;
    if (def.hunt && random() < 0.6) {
      let nearest = 170;
      for (const other of allGroups)
        if (prey(other, def)) {
          const gap = Math.hypot(other.x - group.x, other.z - group.z);
          if (gap < nearest) {
            nearest = gap;
            target = other;
          }
        }
    }
    for (let k = 0; k < 8; k++) {
      const angle = target
          ? Math.atan2(target.z - group.z, target.x - group.x) + (random() - 0.5) * 1.6
          : random() * TAU,
        /* one that lives in a burrow stays within a run of it */
        reach = def.burrow || group.g.wades ? 3 + random() * 11 : 20 + random() * 35,
        x = (def.burrow || group.g.wades ? group.g.x : group.x) + Math.cos(angle) * reach,
        z = (def.burrow || group.g.wades ? group.g.z : group.z) + Math.sin(angle) * reach;
      /* not toward the hunters, and a hunter not in among a herd */
      if (
        (group.fit || fits)(def, x, z) &&
        !allGroups.some(
          other =>
            other !== group &&
            other.d.form === 'quad' &&
            !other.d.hunt !== !def.hunt &&
            Math.hypot(other.x - x, other.z - z) < 70
        )
      ) {
        if (
          def.hunt !== 1 &&
          allGroups.some(
            other => other !== group && other.d === def && Math.hypot(other.x - x, other.z - z) < other.rad + group.rad
          )
        )
          continue; /* nor on top of another herd of its kind */
        group.x = x;
        group.z = z;
        if (group.twigs) group.twigs = twigs(W, group);
        if (FOOD.on && def.bare) bare(group, random, now);
        break;
      }
    }
  }
  watch(group, def, dt);
  if (def.burrow) burrow(group, def, cosView);
  for (const animal of group.list) {
    const size = def.size * animal.s * SIZE_SCALE;
    if (def.lemur) lope(group, animal, def, dt, group.show ? anywhere : group.fit || fits, group.show ? group.g.v : 0);
    else if (def.hop) bound(group, animal, def, dt, group.show ? anywhere : group.fit || fits, group.show ? group.g.v : 0);
    else if (group.show && group.g.v)
      travel(
        animal, def, dt, animal.x + Math.cos(group.g.h) * 50, animal.z + Math.sin(group.g.h) * 50, group.g.v, 0.7, 0
      );
    else
      amble(
        group, animal, def, dt, group.show ? anywhere : group.fit || fits, group.show ? null : FOOD
      ); /* how it walks, or in a line-up at a pace, and how it is painted: beasts.js */
    if (!visible(animal.x, animal.y + size * 0.6, animal.z, 330, cosView)) continue;
    mark(animal.x, animal.y, animal.z, size);
    animal.sv = shadeAt(animal.x, animal.z);
    const dist = distance;
    (def.lemur ? lemur : def.hop ? roo : beast)(group.g.wades ? wadingLayer : bodyLayer, opacity, birth, animal, def, time);
    if (dist < 200) shadow(animal, def.len * size, size * (1 - 0.45 * (animal.lieShare || 0)));
  }
}
/* A HERD AND ITS HUNTERS. Twice a second a herd looks for a hunter that could take one of it. One that is within WARY
   of its edge is watched: heads go up (group.wary: for how long now; beasts.js). Within CLOSE the herd moves off, all
   of it, at a quick walk, to ground further from the hunter; it does not run: nothing hunts in earnest here */
const WARY = 62,
  CLOSE = 50,
  prey = (group, hunter) =>
    group.d.form === 'quad' &&
    !group.d.hunt &&
    !group.show &&
    group.d.size < hunter.size * 2.7 &&
    group.d.size > hunter.size * 0.35;
function watch(group, def, dt) {
  if (group.show || def.hunt) return;
  group.look = (group.look === undefined ? random() * 0.5 : group.look) - dt;
  group.calm = Math.max(0, (group.calm || 0) - dt);
  if (group.look > 0) {
    if (group.wary > 0) group.wary += dt;
    return;
  }
  group.look = 0.5;
  let nearest = 1e9,
    hunterX = 0,
    hunterZ = 0;
  for (const other of allGroups) {
    if (!other.d.hunt || !prey(group, other.d)) continue;
    for (const hunterAnimal of other.list) {
      const gap = Math.hypot(hunterAnimal.x - group.x, hunterAnimal.z - group.z);
      if (gap < nearest) {
        nearest = gap;
        hunterX = hunterAnimal.x;
        hunterZ = hunterAnimal.z;
      }
    }
  }
  nearest -= group.rad;
  /* it is watched until it has gone well off, or until they have got used to it */
  if (!(group.wary > 0)) {
    if (nearest < WARY && !group.calm) {
      group.wary = 0.01;
      census.wary.push([now - startTime, def.name, nearest]);
    }
  } else if (nearest > WARY * 1.2 || group.wary > 38) {
    group.wary = 0;
    group.calm = 50;
  }
  if (group.wary > 6 && nearest < CLOSE && !group.went) {
    const awayAngle = Math.atan2(group.z - hunterZ, group.x - hunterX);
    for (let k = 0; k < 14; k++) {
      const angle = awayAngle + (random() - 0.5) * (1 + k * 0.15),
        reach = 30 + random() * 25,
        x = group.x + Math.cos(angle) * reach,
        z = group.z + Math.sin(angle) * reach;
      if (
        !(group.fit || fits)(def, x, z) ||
        allGroups.some(
          other =>
            other !== group &&
            other.d.form === 'quad' &&
            (!!other.d.hunt !== !!def.hunt
              ? Math.hypot(other.x - x, other.z - z) < 80
              : other.d === def && Math.hypot(other.x - x, other.z - z) < other.rad + group.rad)
        )
      )
        continue;
      group.x = x;
      group.z = z;
      group.went = 60;
      group.t = Math.max(group.t, 90);
      if (group.twigs) group.twigs = twigs(W, group);
      if (FOOD.on && def.bare) bare(group, random, now);
      census.went.push([now - startTime, def.name, nearest]);
      for (const animal of group.list) {
        animal.cr = 0;
        animal.up = 0;
        animal.hy = 1;
        animal.go1 = 1;
        if (!animal.st) animal.t = Math.min(animal.t, random() * 5);
      }
      break;
    }
    if (!group.went) group.went = 15;
  }
  if (group.went) {
    group.went -= 0.5;
    if (group.went <= 0) group.went = 0;
  }
}
const anywhere = () => true;
/* ONE OF A GREAT HERD THAT STANDS SMALL: its body, its neck and head, and its legs as two touches that swing as it
   goes; one that swims (animal.fl: how high the water is) lies in it to its back, its head held up (the layer the water
   cuts takes the rest away). In the colours of its coat under this light. Made for the thousand wildebeest of the river
   crossing (tag river-crossing-2026-12-17), and kept for the next crowd; nothing uses it now. screenSize: how large it
   stands on the picture, S/distance*.4663/tan(half the lens). Under .02 this alone; from .02 to .027 the whole animal
   (beast) is painted over it, and from .028 to .034 it goes: neither is there or gone at once */
const WHITE = [1, 1, 1];
export function mote(strokes, strokeOpacity, animal, def, size, screenSize) {
  const length = (def.len || 1.2) * size,
    aheadX = Math.cos(animal.h),
    aheadZ = Math.sin(animal.h),
    x = animal.x,
    z = animal.z,
    ground = heightAt(x, z),
    swimming = animal.fl !== undefined && ground < animal.fl,
    y = swimming ? animal.fl : ground,
    seed = animal.seed;
  const colours =
    def._mc ||
    (def._mc = {
      b: def.mark ? mix3(def.coat, def.coat2, 0.3) : def.coat,
      h: def.hump ? times(def.coat, 0.4) : def.mark ? mix3(def.coat, def.coat2, 0.4) : times(def.coat, 0.8),
      l: times(def.coat, 0.6)
    });
  const light = lit(WHITE, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], animal.sv, y + size, 0.86),
    tone = (albedo, scale) =>
      capped([albedo[0] * light[0] * scale, albedo[1] * light[1] * scale, albedo[2] * light[2] * scale]),
    bodyColour = tone(colours.b, 1),
    hump = def.hump || 0;
  put(
    strokes, x - aheadX * 0.47 * length, y + 0.66 * size, z - aheadZ * 0.47 * length, x, y + 0.72 * size, z,
    x + aheadX * 0.42 * length, y + (0.74 + hump * 0.5) * size, z + aheadZ * 0.42 * length, 0.52 * size, bodyColour,
    tone(colours.b, 0.84), 2, birth, 0.25, strokeOpacity, seed
  );
  const headY = y + size * (swimming ? 1.02 : 0.5 + 0.6 * (def.na || 0.4) - (animal.g || 0) * 0.3);
  put(
    strokes, x + aheadX * 0.38 * length, y + 0.84 * size, z + aheadZ * 0.38 * length, x + aheadX * 0.58 * length,
    (y + 0.84 * size + headY) * 0.5 + 0.06 * size, z + aheadZ * 0.58 * length, x + aheadX * 0.76 * length, headY,
    z + aheadZ * 0.76 * length, 0.25 * size, tone(colours.h, 1), tone(colours.h, 0.85), 2, birth, 0.3, strokeOpacity,
    (seed + 0.0731) % 1
  );
  if (!swimming && screenSize > 0.006) {
    const swing = Math.sin((animal.cycle || 0) * TAU) * 0.2 * length * Math.min(1, (animal.v || 0) / 1.4),
      legColour = tone(colours.l, 0.9),
      leg = (along, sign, step) =>
        put(
          strokes, x + aheadX * along, y + 0.52 * size, z + aheadZ * along, x + aheadX * (along + sign * swing * 0.4),
          y + 0.27 * size, z + aheadZ * (along + sign * swing * 0.4), x + aheadX * (along + sign * swing),
          y + 0.02 * size, z + aheadZ * (along + sign * swing), 0.15 * size, legColour, legColour, 2, birth, 0.3,
          strokeOpacity, (seed + step * 0.0731) % 1
        );
    leg(0.31 * length, 1, 2);
    leg(-0.37 * length, -1, 3);
  }
}
/* BIRDS IN THE AIR: a flock goes round its loop in its own shape, a bird that soars circles; where each is, how its
   wings go and how it is painted is in fliers.js. A flock holds its height over the ground below its loop, eased; a
   soaring bird circles over the ground where its group is */
function flock(group, def, time, dt, cosView) {
  const entry = group.g;
  /* a crowd that rests on a marsh and rises now and then (rising.js) */
  if (entry.crowd) {
    paintCrowd(
      group, def, time, opacity,
      bird => {
        if (!visible(bird.x, bird.y, bird.z, 1e9, cosView)) return false;
        mark(bird.x, bird.y, bird.z, def.span, def.span * 0.45);
        return true;
      },
      (x, z) => {
        const height = heightAt(x, z),
          normal = normalAt(x, z);
        return [groundAlb(x, z, height, normal[1]), normal, height];
      }
    );
    return;
  }
  /* one that only passes over (skeins.js) */
  if (entry.pass) {
    paintSkein(group, def, time, opacity, bird => {
      if (!visible(bird.x, bird.y, bird.z, 1e9, cosView)) return false;
      mark(bird.x, bird.y, bird.z, def.span, def.span * 0.45);
      return true;
    });
    return;
  }
  if (group.y === null && group.show) group.y = entry.alt;
  if (group.down && landed(group, def, time)) return;
  flock1(group, def, time, dt, cosView);
}
/* the height a flock makes for over the place its leader is at, and how soon it is there (a share a second): over a rise
   it does not climb all of it; but an owl or a nightjar that quarters the ground keeps a few metres over the grass */
const heightOver = (entry, def, x, z) => Math.max(heightAt(x, z), SEA) * (def.quarters ? 1 : 0.8) + entry.alt,
  follows = def => (def.quarters ? 0.7 : 0.25);
function flock1(group, def, time, dt, cosView) {
  const entry = group.g;
  if (!group.show) {
    lead(group, def, time, leadPoint);
    const targetHeight = heightOver(entry, def, leadPoint[0], leadPoint[1]);
    group.y = group.y === null ? targetHeight : group.y + (targetHeight - group.y) * Math.min(1, dt * follows(def));
    /* too far off to see; whether it is in the view each bird is asked by itself (birds): with the leader out of the
       picture the others may be in the middle of it */
    if (!visible(leadPoint[0], group.y, leadPoint[1], 520 + entry.rad * 0.5, -2)) return;
  }
  birds(group, def, time, cosView);
}
function soar(group, def, time, dt, cosView) {
  const entry = group.g;
  if (group.y === null)
    group.y = group.show ? entry.alt : Math.max(heightAt(entry.cx, entry.cz), SEA) * 0.7 + entry.alt;
  birds(group, def, time, cosView);
}
function birds(group, def, time, cosView) {
  fly(group, def, time);
  const size = def.span * BIRD_SCALE;
  for (const animal of group.list) {
    /* in: of one that comes down or goes up, how much the flying bird still shows (landed, below) */
    const shows = opacity * (animal.in ?? 1);
    if (shows <= 0.004 || !visible(animal.x, animal.y, animal.z, 520, cosView)) continue;
    mark(animal.x, animal.y, animal.z, size, size * 0.45);
    flier(bodyLayer, wingLayer, shows, birth, animal, def, time);
  }
}
const leadPoint = [0, 0];
/* IT COMES DOWN, stands on the grass for some minutes, and goes up again (g.land; fliers.js has the way). On the ground
   each bird is painted and moved as one that walks (waders.js), in the group group.down. They touch down one after the
   other. Where one does, the bird that walks comes in at once under the one that flies, and runs along with it until it
   stands (run); the wings above it beat on a little and then fade. Before they leave they turn and walk the way they
   will fly, and where each has got to by then is where it flies up from (ox, oz: from its place in the V). Never are
   both half there, or the bird would go thin for a moment. True when none of them is in the air */
const COMES = 0.35,
  WINGS = [0.6, 1.3],
  FADE = 0.9;
const finalPlace = [0, 0, 0];
function landed(group, def, time) {
  const down = group.down,
    stopped = stops(group, def, time),
    toLanding = stopped[0],
    sinceLeaving = stopped[1],
    visit = stopped[2],
    stay = group.g.land.stay,
    onGround = toLanding === 0 && sinceLeaving === 0,
    sinceLanding = stopped[3];
  if (onGround && group.stop !== visit) {
    group.stop = visit;
    lead(group, def, time, leadPoint);
    for (const animal of group.list) animal.ox = animal.oz = 0;
    if (group.y === null) group.y = Math.max(heightAt(leadPoint[0], leadPoint[1]), SEA) * 0.8 + group.g.alt;
    /* the ground they will have, once the last of them stands */
    const places = group.list.map((animal, i) => {
      birdAt(group, def, i, time + Math.max(0, RUNS_OUT - sinceTouch(animal, i, sinceLanding)), group.y, finalPlace);
      return [finalPlace[0], finalPlace[2]];
    });
    let radius = 0;
    down.x = places.reduce((sum, place) => sum + place[0], 0) / places.length;
    down.z = places.reduce((sum, place) => sum + place[1], 0) / places.length;
    for (const [x, z] of places) radius = Math.max(radius, Math.hypot(x - down.x, z - down.z));
    down.rad = Math.max(7, radius * 0.9);
    down.list = [];
    group.gone = -1;
  }
  down.left = onGround ? stay - sinceLanding : 0;
  if (onGround) {
    down.op = 1;
    if (down.list.length < group.list.length || down.list.some(animal => animal.run)) fly(group, def, time);
    let flying = false;
    for (const [i, animal] of group.list.entries()) {
      const since = sinceTouch(animal, i, sinceLanding);
      animal.in = 1 - smooth(WINGS[0], WINGS[1], since);
      animal.sheds = smooth(COMES * 0.5, COMES * 1.3, since);
      if (animal.in > 0) flying = true;
      if (since < 0) continue;
      let walker = down.list.find(other => other.fl === animal);
      if (!walker) {
        walker = {
          s: animal.s, seed: animal.seed, r: animal.r, r2: animal.r2, male: animal.male, h: animal.h, ph: animal.ph,
          x: animal.x, z: animal.z, y: heightAt(animal.x, animal.z), t: 0, st: 0, grazes: 0, g: 0, walk: 0, targetX: 0,
          targetZ: 0, sc: null, sn: UP_NORMAL, sx: 1e9, sz: 0, sv: 1, fl: animal, run: {x: 0, z: 0, h: 0, v: 0}
        };
        down.list.push(walker);
      }
      walker.in = smooth(0, COMES, since);
      if (!walker.run) continue;
      if (since < RUNS_OUT) {
        walker.run.x = animal.x;
        walker.run.z = animal.z;
        walker.run.h = animal.h;
        walker.run.v = animal.v;
      } else {
        walker.run = null;
        walker.grazes = animal.r2 < 0.8 ? 1 : 0;
        walker.t = 2 + animal.r * 6;
      }
    }
    if (down.left < 9) {
      const bearing = heading(group, def, time);
      for (const animal of down.list) {
        animal.st = 1;
        animal.t = 0;
        animal.grazes = 0;
        animal.cr = 0;
        animal.targetX = animal.x + Math.cos(bearing) * 30;
        animal.targetZ = animal.z + Math.sin(bearing) * 30;
      }
    }
    return !flying;
  }
  for (const animal of group.list) {
    animal.in = 1;
    animal.sheds = 0;
  }
  if (!down.list.length) return false;
  /* they are off: each from where it stood */
  if (group.gone !== visit) {
    group.gone = visit;
    const leftAt = time - sinceLeaving;
    for (const animal of down.list) animal.fl.ox = animal.fl.oz = 0;
    fly(group, def, leftAt);
    for (const animal of down.list) {
      animal.fl.ox = animal.x - animal.fl.x;
      animal.fl.oz = animal.z - animal.fl.z;
    }
  }
  if ((sinceLeaving >= FADE && sinceLeaving < 1e8) || (toLanding < 1e8 && toLanding > 0)) {
    down.list = [];
    down.op = 0;
    return false;
  }
  for (const animal of group.list) {
    animal.in = smooth(0, COMES, sinceLeaving);
    animal.sheds = 1 - smooth(COMES * 0.7, COMES * 1.4, sinceLeaving);
  }
  down.op = 1 - smooth(COMES, FADE, sinceLeaving);
  return false;
}

/* THE WADERS: the group here; how each walks and feeds and how it is painted is in waders.js */
function waders(group, def, time, dt, cosView) {
  /* the wash of the waves that a flock on the edge of the water runs from (waders.js) */
  if (def.hab === 'swash' && !group.show) wash(waterLayer, opacity, birth, group, time);
  const all = opacity;
  for (const animal of group.list) {
    const size = def.size * animal.s * SIZE_SCALE;
    wade(group, animal, def, dt, group.show ? anywhere : fits, group.show ? null : FOOD, time);
    opacity = all * (animal.in ?? 1);
    if (!visible(animal.x, animal.by + size * 0.5, animal.z, 300, cosView)) continue;
    mark(animal.x, animal.by, animal.z, size, size * 0.8);
    animal.sv = shadeAt(animal.x, animal.z);
    const dist = distance;
    wader(bodyLayer, opacity, birth, animal, def, time);
    if (dist < 160 && animal.by > SEA + 0.03) shadow(animal, size * 0.4, size);
  }
  opacity = all;
}

/* WHAT CRAWLS OVER SAND AND MUD: the group here; what each does, how it walks and how it is painted is in crawlers.js. They
   go on living only within 130 of the eye: further off none is a pixel long, but through the lens */
function crawlers(group, def, time, dt, cosView) {
  const far = Math.max(130, 90 * zoom);
  if (!group.show && !visible(group.x, heightAt(group.x, group.z), group.z, far + group.rad, -1)) return;
  groundBed(shadowLayer, crawlLayer, opacity, birth, group, def);
  for (const animal of group.list) {
    crawl(group, animal, def, dt, group.show ? anywhere : fits, time);
    if (!visible(animal.x, animal.y, animal.z, far, cosView)) continue;
    const size = def.size * animal.s;
    mark(animal.x, animal.y, animal.z, size);
    if (day || !animal.shadeAt || Math.hypot(animal.x - animal.shadeAt[0], animal.z - animal.shadeAt[1]) > 0.4) {
      animal.sv = shadeAt(animal.x, animal.z);
      animal.shadeAt = [animal.x, animal.z];
    }
    crawler(crawlLayer, shadowLayer, opacity, birth, animal, def, time);
  }
}

/* ALLIGATORS (gators.js): on the bank, or on the water and cut where they meet it, as the birds there are */
function gators(group, def, time, dt, cosView) {
  for (const animal of group.list) {
    idle(group, animal, def, dt);
    const length = def.size * animal.s;
    if (!visible(animal.x, animal.by, animal.z, 220, cosView)) continue;
    mark(animal.x, animal.by, animal.z, length * 0.6);
    animal.sv = shadeAt(animal.x, animal.z);
    if (animal.basks) shadow(animal, length * 0.42, length * 0.12, 0.03);
    gator(animal.basks ? bodyLayer : swimmerLayer, waterLayer, opacity, birth, animal, def, time);
  }
}

/* THE BIRDS ON THE WATER: the group here; how each paddles and feeds and how it is painted is in swimmers.js. Its wake
   is painted out to 150 */
function swims(group, def, time, dt, cosView) {
  /* what lies at the surface of the open sea, and what bursts out of it (surfacers.js) */
  if (def.awash) {
    group.list.forEach((animal, i) => {
      const state = awashAt(group, animal, def, i, time);
      if (!visible(animal.x, SEA, animal.z, def.size > 0.5 ? 240 : 170, cosView)) return;
      if (def.awash !== 'flying' || state.out) mark(animal.x, SEA + (def.awash === 'flying' ? state.up : 0), animal.z, def.size, def.size * 0.4);
      surfacer(swimmerLayer, waterLayer, opacity, birth, animal, def, time, state, distance);
    });
    return;
  }
  for (const animal of group.list) {
    const size = def.size * animal.s * SIZE_SCALE;
    paddle(group, animal, def, dt, fits, time);
    const footY = waterline(animal);
    if (!visible(animal.x, footY + size * 0.15, animal.z, 280, cosView)) continue;
    const dist = distance;
    if (animal.dv < 0.985) mark(animal.x, footY, animal.z, size, size * 0.6);
    animal.sv = shadeAt(animal.x, animal.z);
    swimmer(swimmerLayer, waterLayer, opacity, birth, animal, def, time, 1 - smooth(110, 150, dist));
    if (animal.sits && dist < 200) shadow(animal, size * 0.6, size * 0.3, 0.02);
  }
}

/* WHALES AND DOLPHINS at the surface: how each comes up to breathe, blows and dives, and how it is painted, is in
   whales.js. The body is cut where it meets the water (FLOAT); its blow hangs in the air, and the water takes a pale
   line where it breaks the surface and a smooth patch where its tail went down; where a leaping dolphin falls back
   there is a splash; and one that swims just under the surface shows through the water as a shape (shade). Where its
   ring passes over water too shallow for it (a ring that found no room), it is not seen */
function cetaceans(group, def, time, dt, cosView) {
  surface(group, def, time, dt);
  const length = def.size,
    build = whaleFrame(def);
  for (const animal of group.list) {
    const x = animal.P[15],
      z = animal.P[17];
    /* fromBelow: the eye is under the sea of a reef, or its lens is in the surface: the animal is painted whole and
       at any depth, not only where it breaks the surface (the owner, 2026-12-21: "not fully drawn under water") */
    const fromBelow = SUNKEN > 0;
    if (!fromBelow && animal.top <= SEA - SHOWS && !animal.blows.length && !animal.marks.length && !animal.spl.length)
      continue;
    const deep = smooth(-1, -group.rt.need, heightAt(x, z) - SEA);
    if (deep <= 0) continue;
    if (animal.blows.length && visible(x, SEA + build.bh * 0.5, z, 600, cosView - 0.1))
      blows(blowLayer, opacity * deep * (1 - smooth(520, 600, distance)), birth, animal, def, time, WIND.k);
    if (!visible(x, SEA, z, 560, cosView - 0.1)) continue;
    const dist = distance,
      shownOpacity = opacity * deep * (1 - smooth(480, 560, dist));
    /* what shows of it under the water, out to 330; what the water takes, out to 220; the splash of a leap */
    if (dist < 330) shade(waterLayer, shownOpacity * (1 - smooth(260, 330, dist)), birth, animal, def, time);
    if (dist < 220 || animal.spl.length) {
      const vx = cam.x - x,
        vz = cam.z - z,
        flatDist = Math.hypot(vx, vz) || 1,
        sunSide = clamp(0.5 - (0.5 * (vx * SUNH[0] + vz * SUNH[2])) / flatDist, 0, 1),
        horizon = mix3(LIGHT.sky[0], LIGHT.sky[1], Math.pow(sunSide, 1.6));
      if (dist < 220)
        water(waterLayer, shownOpacity * (1 - smooth(160, 220, dist)), birth, animal, def, time, horizon, group.list);
      if (animal.spl.length)
        splash(blowLayer, dist < 260 ? waterLayer : null, shownOpacity, birth, animal, def, time, horizon, group.list);
    }
    if (animal.top <= SEA && !fromBelow) continue;
    mark(x, SEA, z, length, length * build.deep * 2);
    cetacean(whaleLayer, shownOpacity, birth, animal, def, time);
  }
}

/* UNDER WATER. A SCHOOL goes round its own stretch of water as one; the kinds that hover keep to one place. How each
   fish swims and how it is painted is in fishes.js. A school that is out of sight is not moved; when it comes back each
   fish is put where it is by then */
/* FAINT: a fish shorter on the picture than a thousandth of its height (one pixel) is not painted, and comes on up to
   twice that; a school all of whose fish are so far off is not moved either. In the clear water of a reef the eye sees
   further than the map is wide, and thousands of fish no larger than a point each took their time of every frame */
const schoolCentre = [0, 0, 0],
  FAINT = [0.001, 0.0018],
  /* round an island with a reef some thousands live close together about the eye, and there a fish goes at three pixels;
     and one of a cloud gets its masses and its fins at twice the size at which a fish by itself has them */
  FAINT_ON_REEF = [0.003, 0.0048],
  CLOUD_ON_REEF = 0.5;
/* SEEN FROM THE AIR, through the surface of the sea (the fish of a reef round the land): how much of a swimmer shows.
   Most from straight above, where the water mirrors least of the sky, and near the surface; less the deeper it swims,
   and nothing where the eye looks along the water, which is all mirror there. The same sums as the sheet of the sea
   has for the sand under it (paint.js). In a world under water all of it shows, as
   it does to an eye that has gone under; and more of it the further the eye is through the surface, so that nothing
   comes up at once when it is through */
function throughWater(animal) {
  if (UNDER || SUNKEN >= 1) return 1;
  const dx = animal.x - cam.x,
    dy = animal.y - cam.y,
    dz = animal.z - cam.z,
    down = clamp(-dy / (Math.hypot(dx, dy, dz) || 1), 0, 1),
    mirror = lerp(0.34, 1, Math.pow(1 - down, 4));
  return lerp(clamp(1.5 * (1 - mirror) * Math.exp(-Math.max(SEA - animal.y, 0) * 0.12), 0, 1), 1, SUNKEN);
}
function schools(group, def, time, dt, cosView) {
  if (group.g.great) return greatSchool(group, time, dt, cosView);
  const faint = W.reef ? FAINT_ON_REEF : FAINT;
  school(group, def, time, dt, schoolCentre);
  if (
    !group.show &&
    !visible(
      schoolCentre[0], group.y, schoolCentre[1],
      Math.min(sightRange, (def.size * 1.12 * zoom) / faint[0]) + schoolCentre[2], cosView - 0.45
    )
  )
    return;
  const fresh = group.seen === undefined || now - group.seen > 1;
  group.seen = now;
  if (group.q === undefined) group.q = group.show ? 1 : W.reef && group.list.length > 30 ? CLOUD_ON_REEF : crowded(group.list.length);
  const viewAngle = Math.acos(clamp(cosView, -1, 1));
  for (const animal of group.list) {
    swim(group, animal, def, dt, time, fresh);
    animal.px = animal.x;
    animal.py = animal.y;
    animal.pz = animal.z;
    const size = def.size * animal.s,
      vx = animal.x - cam.x,
      vy = animal.y - cam.y,
      vz = animal.z - cam.z,
      dist = Math.hypot(vx, vy, vz),
      screenSize = (size / dist) * zoom;
    if (dist > sightRange || screenSize <= faint[0]) continue;
    /* a fish wholly outside the picture is not painted: through the long lens a school's fish outside it would all be
       painted at their finest */
    if (
      dist > size &&
      (vx * viewAhead[0] + vy * viewAhead[1] + vz * viewAhead[2]) / dist <
        Math.cos(Math.min(Math.PI, viewAngle + Math.asin(Math.min(1, size / dist))))
    )
      continue;
    mark(animal.x, animal.y, animal.z, size, size * Math.max(def.deep || 0.3, 0.3) * 1.6);
    if (group.wh === undefined) group.wh = isWhale(def);
    if (group.wh) {
      underSpine(animal, def);
      cetacean(fishLayer, opacity, birth, animal, def, time);
    } else {
      /* right before the lens a fish goes, as a coral does: at an arm's length it swept over the whole picture in a
         second (2026-12-21). It melts into one soft shape first (melt in fishes.js) */
      const melt = 1 - smooth(0.3 + size * 0.8, 0.9 + size * 1.8, dist),
        shows = opacity * smooth(faint[0], faint[1], screenSize) * throughWater(animal);
      if (shows > 0.02) fish(fishLayer, shows, birth, animal, def, time, group.q, melt);
    }
  }
}
/* the great school (shoal.js): the brush moves and paints its fish; the sea lion that goes about it is painted here */
function greatSchool(group, time, dt, cosView) {
  const lion = (group.lion = shoalStep(group, W, time, dt, opacity, zoom));
  group.seen = now;
  if (!lion || !visible(lion.x, lion.y, lion.z, sightRange, cosView)) return;
  const size = FAUNA.sealion.size;
  mark(lion.x, lion.y, lion.z, size, size * 0.5);
  fish(fishLayer, opacity, birth, lion, FAUNA.sealion, time, 1, 1 - smooth(0.3 + size * 0.8, 0.9 + size * 1.8, distance));
}
/* RAYS AND TURTLES: the group here; how each swims and how it is painted is in gliders.js */
function glides(group, def, time, dt, cosView) {
  group.seen = now;
  for (const animal of group.list) {
    glide(group, animal, def, dt, time, group.show);
    animal.px = animal.x;
    animal.py = animal.y;
    animal.pz = animal.z;
    if (!visible(animal.x, animal.y, animal.z, sightRange, cosView)) continue;
    const size = def.span * animal.s;
    mark(animal.x, animal.y, animal.z, size, size * 0.5);
    glider(glideLayer, opacity * throughWater(animal), birth, animal, def, time);
  }
}
/* JELLYFISH: the group here; how each pulses and drifts and how it is painted is in gliders.js */
function jellies(group, def, time, dt, cosView) {
  group.seen = now;
  for (const animal of group.list) {
    const near =
      animal.y !== undefined && animal.y !== null && visible(animal.x, animal.y, animal.z, sightRange * 0.8, cosView);
    pulse(group, animal, def, dt, time, group.show, near);
    animal.px = animal.x;
    animal.py = animal.y;
    animal.pz = animal.z;
    if (!near) continue;
    mark(animal.x, animal.y, animal.z, def.size * animal.s);
    jelly(jellyLayer, opacity * throughWater(animal), birth, animal, def, time);
  }
}

/* WHO COMES AND GOES in a day that passes. everyone: the groups of all its hours; allGroups are those that are there now,
   and nothing else in this file or in the eye's knows of the others. Now and then each group is asked what its kind does
   by now (hours.js). One whose hour is over goes when nobody sees it: once it is out of the picture; or, where it stands
   small in it (SMALL: its size over its distance, some 7 px of 768; for one that has waited for minutes up to two and a
   half times that), it fades over FADES seconds. Until then it stays, large in the picture as it is. One whose hour has
   come comes in the same way. there: how much of it is there, 0 to 1.
   What has a painter and a course of its own is not asked: a line that passes over, a crowd, a band of flamingos
   (ownWay). They stay, and rise or come by a sky that suits them (timely.js). But the great school goes by night, as the
   other schools of the day do: that is asked of it here, and since it is a body of 20 m its size is not that of a fish
   (largest).
   turns: counts the changes, for the lists of names. staying: the group the eye is at or on its way to */
let everyone = null,
  asked = 0;
const SMALL = 0.009,
  FADES = 12,
  SCHOOL_FADES = 24,
  SCHOOL_FAR = 60, /* metres: from here on it may fade while it is in the picture */
  ASKED = 4; /* so many groups a frame */
const ownWay = ({g}) => !!(g.pass || g.crowd || g.band || g.colony || g.hauled);
export const turnover = {turns: 0, staying: null};
const LAYERS = [
  bodyLayer, shadowLayer, blowLayer, swimmerLayer, waterLayer, jellyLayer, glideLayer, fishLayer, wingLayer, whaleLayer,
  crawlLayer, wadingLayer
];
/* how large the largest of a group stands on the picture, or in the mirror of the water: 0 where none is in it */
function largest(group, time, cosView) {
  const def = group.d,
    air = def.form === 'flock' || def.form === 'soar',
    size = (air ? def.span * 0.45 : def.span || def.size) * zoom;
  if (air && group.y !== null) fly(group, def, time);
  let found = 0;
  if (group.g.great) {
    for (const {x, y, z} of [...group.list, group.lion]) {
      const dist = Math.hypot(x - cam.x, y - cam.y, z - cam.z),
        ahead = (x - cam.x) * viewAhead[0] + (y - cam.y) * viewAhead[1] + (z - cam.z) * viewAhead[2];
      if (dist < sightRange * 1.4 && (dist < 8 || ahead / dist > cosView - 0.3))
        found = Math.max(found, (SMALL * SCHOOL_FAR) / dist);
    }
    return found;
  }
  const haze = UNDER || DIVED ? uniforms.uHaze.value : 0 /* under water it is lost in the blue before it is small */;
  const look = (x, y, z, size) => {
    const vx = x - cam.x,
      vz = z - cam.z,
      ahead = vx * viewAhead[0] + vz * viewAhead[2],
      flat = vx * vx + vz * vz;
    for (const vy of UNDER ? [y - cam.y] : [y - cam.y, 2 * SEA - y - cam.y]) {
      const dist = Math.sqrt(flat + vy * vy);
      if (dist < sightRange && (dist < 4 || (ahead + vy * viewAhead[1]) / dist > cosView - 0.12))
        found = Math.max(found, (size / dist) * Math.exp(-haze * dist));
    }
  };
  for (const animal of group.list) {
    const x = animal.px ?? animal.x;
    const shows = SEA_FORMS[def.form] && animal.y !== undefined ? throughWater(animal) : 1;
    /* of a crab that is in it, the burrow */
    const left = animal.hid > 0.95 ? 0.25 : 1;
    look(x, animal.py ?? animal.y, animal.pz ?? animal.z, size * shows * left);
  }
  if (group.down) for (const animal of group.down.list) look(animal.x, animal.y, animal.z, group.down.d.size * zoom);
  for (const spot of group.pat) if (spot.o > 0) look(spot.x, spot.y, spot.z, spot.r * zoom);
  return found;
}
/* one that is not there yet is moved to where it would be, and what is painted of it is taken away again */
function unpainted(group, time, dt, cosView) {
  const counts = LAYERS.map(layer => layer.n),
    counted = seen.slice(),
    saved = opacity;
  opacity = 0;
  PAINTERS[group.d.form](group, group.d, time, dt, cosView);
  opacity = saved;
  LAYERS.forEach((layer, i) => (layer.n = counts[i]));
  counted.forEach((count, i) => (seen[i] = count));
}
/* it lies down, or gets up, each in its own time: beasts.js, waders.js and swimmers.js go by group.g.rest. One that still
   feeds after a while, though its group rests, is done with it */
function restNow(group, rest) {
  if (!!group.g.rest !== rest) {
    group.g.rest = rest;
    group.drowsy = now + 5;
    if (!rest) for (const animal of group.list) if (animal.t > 60) animal.t = 5 + random() * 70;
  }
  if (!rest || now < group.drowsy) return;
  group.drowsy = now + 30;
  for (const animal of group.list) {
    if (animal.lies || animal.one || animal.tucked || animal.st || random() < 0.3) continue;
    if (animal.pat) FOOD.done(animal);
    animal.grazes = animal.cr = 0;
    animal.t = Math.min(animal.t, 4 + random() * 25);
  }
}
function comeAndGo(time, dt, cosView, atOnce = false) {
  const when = {hour: hourNow, weather: whenOf(skyNow.kind).weather};
  let changed = false,
    tried = false;
  for (let i = 0; i < (atOnce ? everyone.length : ASKED); i++) {
    const group = everyone[asked++ % everyone.length];
    if (group.of || ownWay(group)) continue;
    const isHere = group.g.great ? hourNow !== 'night' : isAbout(group.base, group.d, when);
    group.going = !isHere;
    if (isHere) group.since = undefined;
    if (isHere && !group.g.great) restNow(group, doing(group.base, when) === 'rest');
    if (isHere === group.there > 0 && !group.fading) continue;
    if (group.fading) continue;
    if (atOnce) group.there = isHere ? 1 : 0;
    else if (isHere) {
      if (tried) continue;
      tried = true; /* one a frame: it costs as much as painting it */
      unpainted(group, time, dt, cosView);
      const size = largest(group, time, cosView);
      if (size === 0) group.there = 1;
      else if (size < SMALL) group.fading = group.there = 1e-3;
      else continue;
    } else {
      if (group === turnover.staying || (group.down && group.down === turnover.staying)) continue;
      const size = largest(group, time, cosView);
      group.since ??= now;
      if (size === 0) group.there = 0;
      else if (size < SMALL * Math.min(2.5, 1 + (now - group.since) / 100)) group.fading = 1;
      else continue;
    }
    changed = true;
  }
  for (const group of everyone) {
    if (!group.fading) continue;
    group.there = clamp(group.there + ((group.going ? -1 : 1) * dt) / (group.g.great ? SCHOOL_FADES : FADES), 0, 1);
    if (group.there === (group.going ? 0 : 1)) {
      group.fading = 0;
      changed = true;
    }
  }
  if (!changed) return;
  turnover.turns++;
  allGroups = everyone.filter(group => (group.of || group).there > 0);
}
/* AT DUSK THE HERDS GO TO THE WATER. A herd that grazes or browses, with fresh water within DRINKS of it, moves on toward
   it, STAGE at a time, as it moves on at any hour (quads), and stays there a while. The water is looked for once an
   evening; the sea is none, nor what lies open to it (W.toSea) */
const DRINKS = 130,
  STAGE = 32;
function bank(group, def) {
  const salt = (x, z) => {
    if (!W.toSea) return false;
    for (let i = 0; i < 24; i++) {
      const angle = (i * TAU) / 8,
        reach = [12, 32, 60][(i / 8) | 0];
      if (W.toSea(x + Math.cos(angle) * reach, z + Math.sin(angle) * reach)) return true;
    }
    return false;
  };
  let best = null,
    nearest = DRINKS;
  for (let i = 0; i < 20; i++) {
    const dx = Math.cos((i / 20) * TAU),
      dz = Math.sin((i / 20) * TAU);
    let dry = null;
    for (let reach = 0; reach < nearest; reach += 4) {
      const x = group.x + dx * reach,
        z = group.z + dz * reach;
      if (Math.abs(x) > MAP * 0.47 || Math.abs(z) > MAP * 0.47) break;
      if (group.fit(def, x, z)) dry = [x, z, reach];
      else if (heightAt(x, z) < SEA - 0.2) {
        if (dry && reach - dry[2] < 24 && !salt(x, z)) {
          best = dry;
          nearest = reach;
        }
        break;
      }
    }
  }
  return best;
}
/* asked every frame: is it the evening, and has this herd water to go to? Then it is off within some seconds */
function thirst(group, def) {
  if (hourNow !== 'low') group.bank = undefined;
  else if (group.bank === undefined) {
    group.bank = isEvening && !W.ice && diet(def) && !group.g.rest ? bank(group, def) : null;
    if (group.bank) group.t = Math.min(group.t, random() * 20);
  }
}
/* the herd's ground moves a stage nearer to the water; false where it has no water to go to, or others are in its way */
function toDrink(group, def) {
  if (!group.bank) return false;
  const [x, z] = group.bank,
    apart = Math.hypot(x - group.x, z - group.z),
    step = Math.min(1, STAGE / Math.max(apart, 1)),
    nextX = group.x + (x - group.x) * step,
    nextZ = group.z + (z - group.z) * step;
  const taken = allGroups.some(other => {
    if (other === group || other.d.form !== 'quad') return false;
    const gap = Math.hypot(other.x - nextX, other.z - nextZ);
    return !other.d.hunt !== !def.hunt ? gap < 70 : gap < (other.rad + group.rad) * 0.8;
  });
  if (taken || !group.fit(def, nextX, nextZ)) return false;
  group.x = nextX;
  group.z = nextZ;
  if (group.twigs) group.twigs = twigs(W, group);
  return true;
}

/* what the painters of the ice coast ask for (icefolk.js) */
const lent = cosView => ({
  visible: (x, y, z, far) => visible(x, y, z, far, cosView), mark, shadeAt, shadow, bodyLayer, waterLayer, fishLayer, throughWater, opacity, birth,
  scale: zoom * 0.4663, day,
  /* the sky on the water at a place, as the eye has it before it, and the pale of foam in this light */
  waterColours(x, z) {
    const vx = cam.x - x,
      vz = cam.z - z,
      sunSide = clamp(0.5 - (0.5 * (vx * SUNH[0] + vz * SUNH[2])) / (Math.hypot(vx, vz) || 1), 0, 1),
      sky = mix3(LIGHT.sky[0], LIGHT.sky[1], Math.pow(sunSide, 1.6)),
      foam = [LIGHT.pale[0] * LIGHT.tint[0], LIGHT.pale[1] * LIGHT.tint[1], LIGHT.pale[2] * LIGHT.tint[2]];
    return {sky, pale: capped(mix3(sky, foam, 0.5))};
  }
});
const PAINTERS = {
  quad: quads, flock, soar,
  wader: (group, def, time, dt, cosView) =>
    group.members
      ? paintBand(group, time, opacity)
      : group.g.colony ? paintColony(group, def, time, lent(cosView)) : waders(group, def, time, dt, cosView),
  crawl: (group, def, time, dt, cosView) =>
    def.gator
      ? gators(group, def, time, dt, cosView)
      : group.g.hauled
        ? (def.folk === 'penguin' ? paintPenguins : def.folk ? paintIslanders : paintHauled)(group, def, time, lent(cosView))
        : crawlers(group, def, time, dt, cosView),
  swim: swims, whale: cetaceans, dolphin: cetaceans, school: schools, glide: glides, jelly: jellies
};
hooks.step = (dt, time, cosView) => {
  now = time;
  bodyLayer.n = 0;
  wadingLayer.n = 0;
  shadowLayer.n = 0;
  blowLayer.n = 0;
  patchLayer.n = 0;
  swimmerLayer.n = 0;
  waterLayer.n = 0;
  jellyLayer.n = 0;
  glideLayer.n = 0;
  fishLayer.n = 0;
  wingLayer.n = 0;
  whaleLayer.n = 0;
  crawlLayer.n = 0;
  clearSkeins();
  clearCrowds();
  seen.fill(0);
  frameCos = cosView;
  zoom = 0.4663 / Math.tan((cam.fov * Math.PI) / 360);
  if (!W) return;
  dt = Math.min(dt || 0, 0.1);
  /* the animals come last, when the land has been painted */
  opacity = smooth(startTime + 9.5, startTime + 13.5, time);
  birth = time - 60;
  sightRange = UNDER || DIVED ? 3.2 / uniforms.uHaze.value : 1e9;
  if (FOOD.on && !census.food.off)
    for (const group of allGroups) upkeep(group, dt, cosView); /* off: to measure what the patches cost */
  /* their own time runs from the moment the world opened, so that flocks and schools too are where the seed has them,
     whatever was looked at before */
  sockeye(time);
  if (opacity > 0) {
    if (everyone && now > startTime + 14) comeAndGo(time - startTime, dt, cosView);
    const full = opacity;
    for (const group of allGroups) {
      seenRow = group.g.air ? 0 : 2;
      lightReef(SEA_FORMS[group.d.form] || group.g.colony ? SUNKEN : 0); /* penguins swim, too */
      if (everyone) opacity = full * smooth(0, 1, (group.of || group).there);
      if (group.of) {
        const saved = opacity;
        opacity *= group.op;
        if (group.op > 0) PAINTERS[group.d.form](group, group.d, time - startTime, dt, cosView);
        opacity = saved;
      } else PAINTERS[group.d.form](group, group.d, time - startTime, dt, cosView);
    }
    opacity = full;
    if (everyone && !allGroups.some(group => group.g.great)) shoalAway();
  }
  lightReef(0);
  /* a murmuration (swarm.js): the brush moves the cloud; its falcon is painted here, as any bird in the air */
  {
    const falcon = swarmStep(time - startTime, opacity);
    if (falcon && opacity > 0 && visible(falcon.a.x, falcon.a.y, falcon.a.z, 700, cosView)) {
      seenRow = 0;
      mark(falcon.a.x, falcon.a.y, falcon.a.z, falcon.d.span, falcon.d.span * 0.45);
      const {x, y, z} = falcon.a;
      farBird(falcon.a, falcon.d, time - startTime, opacity, Math.hypot(x - cam.x, y - cam.y, z - cam.z));
    }
  }
  bodyMesh.sync();
  wadingMesh.sync();
  shadowMesh.sync();
  blowMesh.sync();
  patchMesh.sync();
  swimmerMesh.sync();
  waterMesh.sync();
  jellyMesh.sync();
  glideMesh.sync();
  fishMesh.sync();
  wingMesh.sync();
  whaleMesh.sync();
  crawlMesh.sync();
  hangSkeins();
  hangCrowds();
};
/* for the eye, which looks closer at a herd now and then: in each group of the ground and the water, and under water
   each school, the animals that are closest together (members), where they are at this moment, how wide, how large
   their kind is and how fast it travels (a school that lingers, at its pace of the moment; on land and on the water:
   how fast those animals go together at this moment, nothing while they stand and feed), and which way they go together
   (vx, vz). With a group and its animals given: where those are now. A school that is out of sight is not moved, and is
   stale */
const SEA_FORMS = {school: 1, glide: 1, jelly: 1},
  LAND_FORMS = {quad: 1, wader: 1, swim: 1, crawl: 1};
export function herds(only, mem) {
  const found = [];
  for (const group of allGroups) {
    const def = group.d,
      form = def.form,
      underwater = SEA_FORMS[form];
    if (
      !group.list.length ||
      (group.of && !only && group.left < 70) ||
      (only && group !== only) ||
      !(underwater ? UNDER : LAND_FORMS[form] && !group.g.air)
    )
      continue;
    const stale = underwater && group.seen !== now;
    if (stale && !mem) continue;
    const size = (def.size || def.span) * (underwater ? 1 : SIZE_SCALE),
      clusterRadius = Math.max(size * 5, underwater ? 1.5 : 3.5),
      posX = animal => (underwater ? animal.px : animal.x),
      posY = animal => (underwater ? animal.py : form === 'swim' ? waterline(animal) : animal.y),
      posZ = animal => (underwater ? animal.pz : animal.z);
    let members = mem;
    if (!members) {
      const pool = underwater ? group.list.filter(animal => animal.px !== undefined) : group.list,
        step = Math.max(1, Math.floor(pool.length / 24));
      if (!pool.length) continue;
      let best = -1;
      for (let i = 0; i < pool.length; i += step) {
        const animal = pool[i];
        let count = 0;
        for (const other of pool)
          if (
            Math.hypot(posX(animal) - posX(other), posY(animal) - posY(other), posZ(animal) - posZ(other)) <
            clusterRadius
          )
            count++;
        if (count > best) {
          best = count;
          members = animal;
        }
      }
      const centre = members;
      members = pool.filter(
        other =>
          Math.hypot(posX(centre) - posX(other), posY(centre) - posY(other), posZ(centre) - posZ(other)) < clusterRadius
      );
    }
    let x = 0,
      y = 0,
      z = 0,
      r = 0,
      vx = 0,
      vz = 0;
    const n = members.length;
    for (const animal of members) {
      x += posX(animal);
      y += posY(animal);
      z += posZ(animal);
      if (animal.v) {
        vx += Math.cos(animal.h) * animal.v;
        vz += Math.sin(animal.h) * animal.v;
      }
    }
    x /= n;
    y /= n;
    z /= n;
    vx /= n;
    vz /= n;
    for (const animal of members) r = Math.max(r, Math.hypot(posX(animal) - x, posZ(animal) - z));
    found.push({
      G: group,
      mem: members,
      x,
      y,
      z,
      r,
      n,
      size,
      up: underwater ? 0 : size * 0.7,
      spd: !underwater
        ? Math.hypot(vx, vz)
        : form === 'jelly' || form === 'glide'
          ? glideSpeed(def)
          : fishSpeed(def) * (def.hover || group.pace === undefined ? 1 : group.pace),
      far: underwater ? sightRange * 0.2 : 1e9,
      vx,
      vz,
      stale,
      name: def.name
    });
  }
  return found;
}
/* every group with its animals, and the height a group in the air will fly at in the seconds to come, from now on, one
   every st seconds (flock and soar, above): for the eye that is sent to one (visit.js) */
export const groups = () => allGroups;
export function aloft(group, from, n, step) {
  const def = group.d,
    entry = group.g,
    heights = [];
  let y = group.y;
  if (def.form === 'soar') {
    if (y === null) y = Math.max(heightAt(entry.cx, entry.cz), SEA) * 0.7 + entry.alt;
    for (let i = 0; i < n; i++) heights.push(y);
    return heights;
  }
  for (let i = 0; i < n; i++) {
    lead(group, def, from + i * step, leadPoint);
    const targetHeight = heightOver(entry, def, leadPoint[0], leadPoint[1]);
    y = y === null ? targetHeight : y + (targetHeight - y) * (1 - Math.exp(-follows(def) * (i ? step : 0)));
    heights.push(y);
  }
  return heights;
}
export const census = () =>
  allGroups.map(group => ({
    name: group.d.name, form: group.d.form, n: group.list.length, x: group.x, z: group.z,
    air: group.g.air ? [group.g.cx, group.g.cz, group.g.rad, group.g.alt] : null,
    first: group.list[0] && [group.list[0].x, group.list[0].y, group.list[0].z]
  }));
/* for measuring step 35: when a herd saw a hunter, and when it moved off: [second, kind, how far the hunter was from
   its edge] */
census.wary = [];
census.went = [];
census.seen = seen;
census.kinds = FAUNA;
/* the groups that pass over (skeins.js): skein(group, group.d, seconds since the world opened) puts the birds of one where they are
   then, and gives how many are over */
census.passing = () => allGroups.filter(group => group.g.pass);
census.skein = skein;
/* the crowds that rise (rising.js): the same with crowdAt, which gives how many are up; sinceAlarm(group.g.crowd, seconds) says
   how long ago they were alarmed */
census.crowds = () => allGroups.filter(group => group.g.crowd);
census.crowdAt = crowdAt;
census.sinceAlarm = sinceAlarm;
census.swarm = swarm;
/* the band of flamingos (flamingos.js): bandAt(i, seconds since the world opened) says where a bird is then */
census.flamingos = flamingos;
census.shoal = shoal;
/* for measuring step 12: the groups of birds in the air (fly in fliers.js puts each where it is at a given time) */
census.air = () =>
  allGroups.filter(group => (group.d.form === 'flock' && !group.g.pass && !group.g.crowd) || group.d.form === 'soar');
/* for measuring step 15: the groups of whales and dolphins at the surface (surface in whales.js moves them on and lays
   each body) */
census.cet = () => allGroups.filter(group => group.d.form === 'whale' || group.d.form === 'dolphin');
/* for measuring step 9: of the grazers on the ground, how many stand where the grass grows (grownAt half or more), by
   kind [on it, all] */
census.grown = () => {
  const result = {on: 0, all: 0, kinds: {}};
  for (const group of allGroups) {
    if (group.show || group.g.air || diet(group.d) !== 'grass') continue;
    const kind = result.kinds[group.d.name] || (result.kinds[group.d.name] = [0, 0]);
    for (const animal of group.list) {
      const onGrass = grownAt(W, animal.x, animal.z) >= 0.5;
      result.all++;
      kind[1]++;
      if (onGrass) {
        result.on++;
        kind[0]++;
      }
    }
  }
  return result;
};
/* for measuring step 4 (and the waders of step 6): of the four-legged animals and waders with the head down (more than
   half) once they are painted, how many have their mouth where snow lies, how many of those at a patch that is more
   than half open (list: which, and where their mouths are), and the others; the patches (open: each, o is how far it is
   open) */
census.food = () => {
  const result = {down: 0, snow: 0, at: 0, bad: [], patches: 0, open: [], list: []};
  for (const group of allGroups) {
    const def = group.d,
      isWader = def.form === 'wader';
    if ((def.form !== 'quad' && !isWader) || group.show) continue;
    result.patches += group.pat.length;
    for (const spot of group.pat) result.open.push(spot);
    for (const animal of group.list) {
      if (animal.g <= 0.5 || opacity <= 0 || !animal.ft) continue;
      result.down++;
      const mouthReach = isWader ? 0 : mouth(def, def.size * animal.s),
        x = isWader ? animal.mx : animal.x + Math.cos(animal.h) * mouthReach,
        z = isWader ? animal.mz : animal.z + Math.sin(animal.h) * mouthReach;
      if (snowAt(x, z) < 0.3) continue;
      result.snow++;
      if (group.pat.some(spot => spot.o > 0.5 && Math.hypot(spot.x - x, spot.z - z) < spot.r)) {
        result.at++;
        result.list.push([def.name, +x.toFixed(1), +z.toFixed(1)]);
      } else
        result.bad.push({
          name: def.name, x, z, g: animal.g, st: animal.st,
          pat: animal.pat ? [animal.pat.o, Math.hypot(animal.pat.x - x, animal.pat.z - z) / animal.pat.r] : null
        });
    }
  }
  return result;
};
/* for looking at how the kinds are painted: the named four-legged kinds and waders in a row from (x, z), nose to tail
   along x, instead of the animals of this world. options: walk (they walk on), graze (heads down), sit (one that sits
   up does), live (each rests, feeds and walks about within rad), h (which way they face), male, s (how large), gap; up:
   how high over the floor fish, turtles, rays and jellyfish hang; wet: a wader is moved a little along z, or else on
   along x, until it stands in water of that depth (a share of its size, -.17 if true; not a bird of the dry plains). A
   bird on the water is always moved so, until it floats where its kind may swim. It gives the animals back */
const hashOf = i => {
  const value = Math.sin((i * 7.13 + 3.7) * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};
census.parade = (keys, x, z, options = {}) => {
  allGroups = [];
  const out = [];
  let air = 0;
  const x0 = x;
  for (const key of keys) {
    const def = FAUNA[key];
    if (!def) continue;
    /* birds in the air: options.walk flies them one behind the other round a circle about (x, z), rad wide
       (options.rad, 30), up over the ground (options.up, 20), at options.v (6 m/s); else they hold still in a row along
       x, facing options.h, their wings going as they do. options.n of a kind flies as a flock, in its shape */
    if (def.form === 'flock' || def.form === 'soar') {
      const n = options.n || 1,
        rad = options.rad || 30,
        up = options.up !== undefined ? options.up : 20,
        list = [],
        hashAt = (i, salt) => {
          const value = Math.sin((i * 7.13 + salt * 3.7 + air * 1.9) * 12.9898) * 43758.5453;
          return value - Math.floor(value);
        };
      const flying = !!options.walk,
        cx = flying ? x0 : x + def.span * 0.6,
        cz = z;
      for (let i = 0; i < n; i++)
        list.push({
          s: options.s || 1, seed: hashAt(i, 1), r: n > 1 ? hashAt(i, 2) : 0.5, r2: n > 1 ? hashAt(i, 3) : 0.5,
          male: i % 2 === 0, ph: hashAt(i, 4) * TAU, x: cx, y: 0, z: cz, h: options.h || 0
        });
      allGroups.push({
        d: def,
        g: {
          cx, cz, rad, alt: heightAt(cx, cz) + up, air: true, ph: (-air * (options.gap || 14)) / rad, dir: 1, r: 0.5,
          round: 1, v: options.v || 6, h: options.h || 0
        },
        list,
        x: cx,
        z: cz,
        rad: 1,
        t: 1e9,
        y: null,
        show: flying ? 2 : 1,
        pat: []
      });
      out.push(...list);
      air++;
      if (!flying) x += def.span * 1.2 + (options.gap || 0.6);
      continue;
    }
    /* turtles, rays and jellyfish hang at a depth: up over the floor (options.up, else a little more than their own
       size), and hold their place as they swim or pulse (options.walk: they swim straight on) */
    if (def.form === 'glide' || def.form === 'jelly') {
      const isGlider = def.form === 'glide',
        half = isGlider ? def.span * 0.55 : def.size * 0.9,
        up = options.up !== undefined ? options.up : isGlider ? 1.5 + def.span * 0.6 : 1 + def.size * 4;
      x += half;
      const animal = {
        s: options.s || 1, seed: 0.37, r: 0.5, r2: 0.5, male: true, h: options.h || 0, ph: 1, x, z,
        y: heightAt(x, z) + up, t: 0, st: 0
      };
      animal.y0 = animal.y;
      animal.hx = x;
      animal.hz = z;
      animal.hy = animal.y;
      allGroups.push({
        d: def, g: {cx: x, cz: z, rad: options.rad || 1, alt: up, air: true}, list: [animal], x, z, rad: 1, t: 1e9,
        y: null, show: isGlider && options.walk ? 2 : 1, pat: []
      });
      out.push(animal);
      x += half + (options.gap || 0.6);
      continue;
    }
    /* fish hang at a depth too, side by side along x, and swim where they are (options.walk: straight on) */
    /* under water a whale or a dolphin of the surface is swum as a fish is, whole: to look at how it is built */
    if (def.form === 'school' || (UNDER && (def.form === 'whale' || def.form === 'dolphin'))) {
      const fishDef =
          def.form === 'school'
            ? def
            : def._sub || (def._sub = {...def, form: 'school', speed: whaleFrame(def).v, _w: null, _f: null}),
        half = def.size * (options.s || 1) * 0.55,
        up = options.up !== undefined ? options.up : 1.5 + def.size * 0.6;
      x += half;
      const animal = {
        s: options.s || 1, seed: 0.37, r: 0.5, r2: 0.5, male: options.male !== false, h: options.h || 0, ph: 1, x, z,
        y: heightAt(x, z) + up, t: 0, st: 0
      };
      animal.y0 = animal.y;
      allGroups.push({
        d: fishDef, g: {cx: x, cz: z, rad: options.rad || 1, alt: up, air: true, r: 0.5, ph: 0, dir: 1}, list: [animal],
        x, z, rad: 1, t: 1e9, y: animal.y, show: options.walk ? 2 : 1, pat: []
      });
      out.push(animal);
      x += half + (options.gap || 0.6);
      continue;
    }
    /* whales and dolphins swim along x at the surface where the water is deep enough, moved along z or on along x until
       it is: rolling where they are (options.walk: on along their way), breathing twice and diving, again and again;
       options.leap: every breath that may be a leap is one */
    if (def.form === 'whale' || def.form === 'dolphin') {
      const length = def.size,
        half = length * 0.55,
        need = length >= 5 ? 4 : 2.5,
        deepEnough = (u, v) => heightAt(u, v) < SEA - need;
      x += half;
      let placeZ = z,
        i = 0;
      for (; i <= 300; i++) {
        const tryZ = z + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5;
        if (deepEnough(x, tryZ) && deepEnough(x - half, tryZ) && deepEnough(x + half, tryZ)) {
          placeZ = tryZ;
          break;
        }
      }
      if (i > 300)
        for (let j = 0; j <= 600; j++) {
          const tryX = x + j * 0.5;
          if (deepEnough(tryX, z)) {
            x = tryX;
            break;
          }
        }
      const animal = {
        s: 1, seed: hashOf(out.length), r: 0.5, r2: 0.5, male: options.male !== false, h: options.h || 0, ph: 1, x,
        z: placeZ
      };
      const group = {
        d: def, g: {x, z: placeZ, rad: 1, air: false}, list: [animal], x, z: placeZ, rad: 1, t: 1e9, y: null,
        show: options.walk ? 2 : 1, leap: !!options.leap, pat: []
      };
      animal.G = group;
      allGroups.push(group);
      out.push(animal);
      x += half + (options.gap || length * 0.3);
      continue;
    }
    if (def.form !== 'quad' && def.form !== 'wader' && def.form !== 'swim' && def.form !== 'crawl') continue;
    const isWader = def.form === 'wader',
      isSwimmer = def.form === 'swim',
      half = isWader ? def.size * 0.35 : isSwimmer || def.form === 'crawl' ? def.size * 0.5 : def.size * def.len * 0.6;
    x += half;
    let placeZ = z;
    if (isSwimmer) {
      let i = 0;
      for (; i <= 200; i++) {
        const tryZ = z + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.1;
        if (fits(def, x, tryZ)) {
          placeZ = tryZ;
          break;
        }
      }
      if (i > 200)
        for (let j = 0; j <= 400; j++) {
          const tryX = x + j * 0.1;
          if (fits(def, tryX, z)) {
            x = tryX;
            break;
          }
        }
    }
    if (isWader && options.wet && def.hab !== 'meadow') {
      const want = options.wet === true ? -0.17 : options.wet,
        rightDepth = (u, v) => Math.abs((heightAt(u, v) - SEA) / def.size - want) < 0.09;
      let i = 0;
      for (; i <= 120; i++) {
        const tryZ = z + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.1;
        if (rightDepth(x, tryZ)) {
          placeZ = tryZ;
          break;
        }
      }
      if (i > 120)
        for (let j = 0; j <= 300; j++) {
          const tryX = x + j * 0.1;
          if (rightDepth(tryX, z)) {
            x = tryX;
            break;
          }
        }
    }
    const animal = {
      s: options.s || 1, seed: 0.37, r: 0.5, r2: 0.5, male: options.male !== false, h: options.h || 0,
      t: options.live ? 1 : 1e9, st: 0, grazes: options.graze ? 1 : 0, g: options.graze ? 1 : 0,
      up: options.sit ? 1 : 0, lies: options.lie ? 1 : 0, walk: 0, ph: 1, x, z: placeZ, y: heightAt(x, placeZ), targetX: 0, targetZ: 0, sc: null,
      sn: UP_NORMAL, sx: 1e9, sz: 0, sv: 1
    };
    if (isWader || isSwimmer) animal.g = 0;
    if (def.perched) animal.y += def.size * 1.2; /* as on a bough, for its tail */
    if (options.walk) {
      animal.st = 1;
      animal.t = 0;
      animal.targetX = x + Math.cos(animal.h) * 1e4;
      animal.targetZ = placeZ + Math.sin(animal.h) * 1e4;
    }
    allGroups.push({
      d: def,
      g: {
        x, z: placeZ, rad: 1, air: false, species: {def: def}, v: def.form === 'quad' && options.walk ? options.v : 0,
        h: animal.h, rest: !!options.rest
      },
      list: [animal],
      x,
      z: placeZ,
      rad: options.rad || 1,
      t: 1e9,
      y: null,
      show: 1,
      pat: []
    });
    out.push(animal);
    x += half + (options.gap || 0.6);
  }
  return out;
};
