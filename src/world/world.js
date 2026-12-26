// The world: everything that a number decides. makeWorld(seed) gives the same land, the same light, the same
// plants in the same places and the same animals every time, and another world for another number.
// Nothing here draws anything; paint.js paints what this file describes.
import {BIOMES, FLORA, LOW, FAUNA, flightPace, asThere, growsAs, ashore, roosting, asleep} from './nature.js';
import {LANDS, laterLand} from './newlands.js';
import {afloat} from './rafts.js';
import {salmonRun} from './salmonrun.js';
import {PARTS, partsFor, partOf, inPart} from './parts.js';
import {doing, whenOf} from './hours.js';
import {windOf, swellOf} from './wind.js';
import {passers, passages} from './passage.js';
import {crowds} from './crowds.js';
import {spreadOut} from './ponds.js';
import {shoreFolk} from './ashore.js';
import {colony, floes, growlers, haulOut, hunts, iceberg, iceOver, lidOf, offing, openWay} from './icecoast.js';
import {showers} from './shower.js';
import {fungi} from './fungi.js';
import {bandRises, bands} from './bands.js';
import {takeSardines, greatSchool} from './school.js';
import {dunesOf, panTrees} from './dunes.js';
import {drown} from './bayou.js';
import {emerged, layRiver} from './greatriver.js';
import {blockHeaps, nearPlants} from './bareland.js';
import {lavaOf, blocksOf, poolOf} from './lava.js';
import {stacksOf, rubble} from './stacks.js';
import {rollOf, rolls} from './rolling.js';
import {openLife} from './openwater.js';

/* the map is MAP wide and has its heights on a grid; the ground that is painted (AREA, in regions of REGION) reaches
   past it on every side, for the worlds whose land goes on beyond the map */
export const MAP = 480,
  GRID = 257,
  REGION = 60,
  REGIONS = 14,
  REGION_COUNT = REGIONS * REGIONS,
  HALF = MAP / 2,
  AREA = REGIONS * REGION,
  AREA_HALF = AREA / 2,
  TAU = Math.PI * 2,
  SEA = 0;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
/* a colour that was painted in a day that passes has a fourth number (tagOf in paint.js), which goes with it */
export const handOn = (colour, from, other) => {
  if (from.length > 3) colour[3] = from[3];
  else if (other && other.length > 3) colour[3] = other[3];
  return colour;
};
export const mix3 = (a, b, t) =>
    handOn([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], a, b),
  times = (a, k) => handOn([a[0] * k, a[1] * k, a[2] * k], a);
export function mkRng(state) {
  state = state | 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash2(i, j) {
  let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function valueNoise(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y);
  let fx = x - i,
    fy = y - j;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), fx), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), fx), fy);
}
export function fbm(x, y, octaves) {
  let weight = 0.5,
    sum = 0,
    weights = 0;
  for (let k = 0; k < octaves; k++) {
    sum += weight * valueNoise(x, y);
    weights += weight;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.7;
    weight *= 0.5;
  }
  return sum / weights;
}

/* how much smaller the land of a reef is than an island's without one, by shape (off its measure of how far inland a
   place lies) */
const REEF_LAND = {atoll: 0.1, archipelago: 0.12};
/* THE SEA ROUND THE LAND (W.reef: a world whose eye goes under; W.reef.sea is what nature.js says of that sea). Each has
   its own shelf, light and life; what one leaves out is as the coral island has it, for which all of it was made.
   shelf: how deep it lies past the shallows (out), over how much of the way out it gets so deep (by), how uneven it is, how
   far out its edge lies and how much deeper it is past that (edge, drop). slope: from which depth on the life of the
   bed thins out, and where it is gone. dive: see DIVE. high: how much higher the eye goes than over other worlds.
   layouts: the shapes of land that have it (all, if it does not say). where: the name of the sea, in place of the region's.
   depth: how far under the surface things grow on its bed, from and to; life: the same for the homes of its fish.
   less, land: how much smaller its land is than without a sea, for all shapes and for one (REEF_LAND).
   lead: what stands on every bed of it, with its share; trees, treeN: some of these, and how many; between: what grows in
   the gardens alone; meadow, mostGrass: its sea grass, and the most tufts; cells: how close a garden stands (GARDEN);
   deep: which kinds like the depth more (over 1) or less than others; forest: the kelps that rise to the surface (forest).
   fauna, shoals, garden: who swims there: large ones, schools, those of the gardens.
   water: its light, two of the LOOKS mixed (a, b, t) and how thick it is (haze); clear: how far one sees into it from the
   air; fall: how fast the light goes out on the way down; rock: the colour its bed has from the air (all in paint.js) */
/* landFirst: the land is as large as without such a sea (but where land says so), and the eye goes about it as about any land (wideRound: false),
   low passes and all; it only dives besides (the Antarctic, whose land has the penguins).
   open: there is no bed in sight and nothing grows; passing: who comes by in the water, in place of all the lists of a reef (openwater.js);
   red: how much of the red the light loses with every metre down (uRed in brush.js) */
const wideRound = W => !!W.reef && !W.reef.sea.landFirst,
  bedded = W => !!W.reef && !W.reef.sea.open;
const SHELF = {out: 4, by: 0.2, uneven: 2.6, edge: 0.6, drop: 24};
/* THE SHAPES a world can have. The first four have the sea all round: they are for lands that lie by a sea, and no
   part of the Earth that is far from one has them (inland, in parts.js; tools/checks.mjs looks). out: the land goes on
   past the edge of the map, on every side (1) or on one side with the sea on the other (.5). under: the
   eye is under water, and the land is the floor of the sea. reach: how far from the middle the eye may wander.
   saltflat: a plain of salt, as level as water, with an island of rock in it (only a region that has one names it).
   ocean: no land at all, the sea to the horizon on every side (open); the eye looks further ahead there, and more level */
export const LAYOUTS = {
  island: {}, bay: {}, archipelago: {}, atoll: {}, coast: {out: 0.5, reach: 112},
  delta: {out: 0.5, reach: 112}, lakes: {out: 1, reach: 112}, plain: {out: 1, reach: 112}, hills: {out: 1, reach: 112},
  river: {out: 1, reach: 112}, valley: {out: 1, reach: 90}, wetland: {out: 1, reach: 112}, saltflat: {out: 1, reach: 112},
  /* sand dunes round a floor of grass and clay pans (dunes.js) */
  dunes: {out: 1, reach: 84},
  ocean: {open: 1, reach: 128},
  reef: {out: 1, under: 1, reach: 100}, bank: {out: 1, under: 1, reach: 100}
};
/* WHAT HAPPENS in a world: many small things that move as one, in a world the seed gives. A world of that region and
   shape, in one of those seasons, is seen at the hour it happens: every such number gives it, and no other does. It
   can be asked for by its name as well (makeWorld(seed,{scene:'murmuration'}); '#murmuration-7' in the address): then
   the number's world is given that region and shape, and its own season if that is one of them.
   murmuration: starlings that come in to roost over a reed marsh as the sun goes (roost, below; swarm.js moves and
   paints them). seasons: when it happens, and how often each is drawn where the number's own is none of them. open:
   how much less of the land is wood than in other worlds of the region (added to its woodAt): a marsh is open. marsh:
   its land is a reed marsh. cast: the kinds it brings. sky: the sky it has (SKIES).
   Only what can happen in a world as the seed lays it goes here (docs/ROADMAP-LAND.md): the scenes that needed a world
   built for them are gone (the fireflies: tag fireflies-2026-12-20) */
export const SCENES = {
  murmuration: {
    biome: 'temperate', layout: 'wetland', seasons: {autumn: 2, winter: 1}, open: 0.1, marsh: true,
    cast: ['starling', 'peregrine'], sky: 'before', title: 'Starlings come in to roost', where: 'the Somerset Levels'
  }
};

/* the height of the ground at a place on the map, from the grid */
export function hAt(W, x, z) {
  const heights = W.h,
    fx = clamp((x / MAP + 0.5) * (GRID - 1), 0, GRID - 1.001),
    fz = clamp((z / MAP + 0.5) * (GRID - 1), 0, GRID - 1.001),
    i = fx | 0,
    j = fz | 0,
    u = fx - i,
    v = fz - j,
    at = j * GRID + i;
  return (
    (heights[at] * (1 - u) + heights[at + 1] * u) * (1 - v) +
    (heights[at + GRID] * (1 - u) + heights[at + GRID + 1] * u) * v
  );
}
/* ... and anywhere. Past the edge of the map the height at the edge goes over to the sea bed, or, on the side where the
   land goes on, to the level of that land; the brush has the same sum for the water's edge (groundH in brush.js). Where
   that leaves dry land, the broad shapes of the world rise on it: its hills, its mountains (W.rise). */
export function groundAt(W, x, z) {
  if (x >= -HALF && x <= HALF && z >= -HALF && z <= HALF) return hAt(W, x, z);
  const out = W.out,
    cx = clamp(x, -HALF, HALF),
    cz = clamp(z, -HALF, HALF),
    past = Math.hypot(x - cx, z - cz),
    side = smooth(-80, 80, x * out.dx + z * out.dz - out.off);
  /* dunes are known at every place: the floor goes over the edge without them, and they stand on it */
  if (W.dunes) {
    const floor = lerp(out.base, hAt(W, cx, cz) - W.dunes.at(cx, cz), Math.exp(-past / 45));
    return floor + W.rise(x, z) * smooth(0, 70, past) + W.dunes.at(x, z);
  }
  /* so is the sand about the foot of a rock (stacks.js) */
  if (W.stacks) {
    const floor = lerp(out.base, hAt(W, cx, cz) - W.stacks.lift(cx, cz), Math.exp(-past / 45));
    return floor + W.rise(x, z) * smooth(0, 70, past) + W.stacks.lift(x, z);
  }
  const height = lerp(lerp(W.bed, out.base, side), hAt(W, cx, cz), Math.exp(-past / 45)) - past * 0.1 * (1 - side);
  /* between the two, round the water's edge, the ground is that sum alone: there the sea sheet must find the very
     ground the land has */
  return height > 0
    ? height + W.rise(x, z) * smooth(0, 70, past) * smooth(0, 2, height)
    : height < -0.5
      ? height + (fbm(x * 0.03 + W.nx, z * 0.03 + W.nz, 2) - 0.5) * 9 * smooth(0, 50, past) * smooth(-0.5, -4, height)
      : height;
}
export const pick = (R, weights) => {
  const keys = Object.keys(weights);
  let total = 0;
  for (const k of keys) total += weights[k];
  let x = R() * total;
  for (const k of keys) {
    x -= weights[k];
    if (x < 0) return k;
  }
  return keys[keys.length - 1];
};
/* a few of a list, which ones and in which order from the dice */
const some = (R, list, n) => {
  const order = list.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order.slice(0, Math.min(n, order.length));
};
export const draw = (R, range) => range[0] + Math.floor(R() * (range[1] - range[0] + 1));

/* DRY LAND (dry, in nature.js: the desert): no ponds lie on it and no brook runs through it. Where the brook of a plain
   would be, or the lake or river of a valley, is a wash: a bed of sand that has water a few days in the year. WASH: how
   far the land is cut down there; the ground of it stays a metre above the water. A river that comes from far
   (the shape of that name) runs in a desert as well */
const WASH = 0.14;
/* THE LAND. A land signal m says how far inland a place is (above 0: land), shaped by the layout the world drew; the
   height follows from it. Islands go under water well before the edge of the map; a shore, a plain, a valley go on past
   it. The land is gentle where the eye travels: beaches, plains, low hills. Only a mountain valley has steep ground,
   and that stands round it. */
function land(W, R) {
  const heights = (W.h = new Float32Array(GRID * GRID)),
    ox = R() * 900,
    oz = R() * 900,
    layout = W.layout,
    shape = LAYOUTS[layout];
  /* no land at all: a bed far down, level to the horizon (rolling.js has the waves) */
  if (shape.open) {
    W.bed = SEA - 70;
    W.rise = () => 0;
    W.out = {dx: 0, dz: 0, off: 1e6, base: W.bed};
    heights.fill(W.bed);
    return;
  }
  /* a valley opens toward the sun, so that the light comes in through the pass */
  const sunBearing = Math.atan2(-Math.cos(W.light.az), Math.sin(W.light.az)),
    rot = layout === 'valley' ? sunBearing + (R() - 0.5) * 0.6 : R() * TAU,
    cosRot = Math.cos(rot),
    sinRot = Math.sin(rot);
  const halfLength = lerp(185, 228, R()),
    halfWidth = lerp(150, 205, R()),
    bayBearing = R() * TAU,
    bayRadius = lerp(70, 110, R()),
    bayOff = lerp(120, 165, R()),
    ringRadius = lerp(105, 140, R()),
    ringWidth = lerp(26, 40, R()),
    gapBearing = R() * TAU,
    lakeLevel = lerp(0.57, 0.65, R()) - (W.biomeDef.shallow ? 0.085 : 0);
  const islands = [];
  if (layout === 'archipelago') {
    const n = 4 + Math.floor(R() * 4);
    for (let i = 0; i < n; i++) {
      const bearing = R() * TAU,
        off = i ? lerp(60, 170, Math.sqrt(R())) : lerp(0, 50, R());
      islands.push([Math.cos(bearing) * off, Math.sin(bearing) * off, i ? lerp(40, 90, R()) : lerp(85, 120, R())]);
    }
  }
  /* a shore: where it lies. A river: two bends laid over each other, and how wide it is. Ponds, a brook, a mountain
     lake. */
  const coastOff = lerp(-25, 45, R()),
    deltaShore = lerp(5, 35, R()),
    lobeLength = lerp(95, 120, R()),
    lobeWidth = lerp(105, 150, R()),
    deltaHead = deltaShore + lerp(15, 40, R());
  const bend1 = lerp(30, 60, R()),
    bendLength1 = lerp(60, 95, R()),
    bendPhase1 = R() * TAU,
    bend2 = lerp(8, 20, R()),
    bendLength2 = lerp(22, 36, R()),
    bendPhase2 = R() * TAU,
    riverWidth = lerp(7, 13, R());
  const pondLevel = lerp(0.66, 0.75, R()) - (W.biomeDef.shallow ? 0.075 : 0), /* salt lakes are wide */
    brook = R() < 0.6,
    wetLevel = lerp(0.44, 0.52, R());
  const basin = lerp(102, 128, R()),
    basinShape = lerp(0.8, 1.15, R()),
    mountainHeight = lerp(70, 115, R()) * (W.biomeDef.worn || 1),
    secondPass = R() < 0.5 ? sunBearing + lerp(2, 4.2, R()) : null,
    tarn = R() < 0.65,
    tarnBearing = R() * TAU,
    tarnOff = lerp(0, 55, R()),
    tarnRadius = lerp(28, 52, R());
  const arms = [];
  {
    const n = 3 + Math.floor(R() * 3);
    for (let i = 0; i < n; i++) {
      const bearing = lerp(-1.1, 1.1, n > 1 ? i / (n - 1) : 0.5) + (R() - 0.5) * 0.25;
      arms.push([Math.cos(bearing), Math.sin(bearing), R() * TAU, lerp(4, 11, R())]);
    }
  }
  const river = (along, across) => {
    const angle1 = along / bendLength1 + bendPhase1,
      angle2 = along / bendLength2 + bendPhase2,
      slope = (bend1 / bendLength1) * Math.cos(angle1) + (bend2 / bendLength2) * Math.cos(angle2);
    return Math.abs(across - bend1 * Math.sin(angle1) - bend2 * Math.sin(angle2)) / Math.sqrt(1 + slope * slope);
  };
  /* A BRAIDED RIVER (braids, of its region: half how wide its bed is, in metres): a wide flat bed of gravel, and on it a
     few channels that wander from side to side, part and meet again, with banks of stones between them. bedAt: how far
     from the middle of the bed a place lies; braidAt: how high the bed is there, over the water */
  const braids = layout === 'river' && W.biomeDef.braids,
    bedAt = (along, across) => {
      const angle = along / bendLength1 + bendPhase1,
        slope = (bend1 / bendLength1) * Math.cos(angle);
      return (across - bend1 * Math.sin(angle)) / Math.sqrt(1 + slope * slope);
    },
    braidAt = (along, off) => {
      let height =
        0.5 + 0.55 * smooth(0.35, 0.7, fbm(along * 0.028 + ox, off * 0.075 + oz,
          2)) + 0.35 * (valueNoise(along * 0.11 + oz, off * 0.16 + ox) - 0.5);
      for (let k = 0; k < 6; k++) {
        const middle = braids * 1.5 * (fbm(along * 0.0125 + ox + k * 41, k * 17 + oz,
          2) - 0.5) * (k ? 1.25 : 0.8) + (k ? (k - 3) * braids * 0.27 : 0),
          half = (k ? 1 : 3) + (k ? 3 : 2.6) * valueNoise(along * 0.021 + k * 23, oz + k * 7),
          aside = Math.abs(off - middle);
        height = Math.min(height, lerp(k ? -0.7 : -1.4, height, smooth(half * 0.4, half + 3, aside)));
      }
      return height;
    };
  const poolDice = mkRng(W.seed * 6563 + 17),
    poolLength = lerp(70, 105, poolDice()),
    poolStart = poolDice() * TAU,
    poolAt = along => smooth(0.45, 0.85, Math.sin(along / (poolLength / 2.6) + poolStart));
  /* the broad shapes: hills as they were, softer and wider ones for hill country, mountains round a valley, the reefs
     of a sea floor */
  const hillNoise = (x, z) => smooth(0.3, 0.74, fbm(x * 0.0075 + oz, z * 0.0075 + ox, 3));
  /* how much of a mountain stands at a place: none on the valley floor, all of it well outside, little in the passes,
     and less again far away */
  const mountainAt = (x, z) => {
    const off = Math.hypot(x, z * basinShape),
      bearing = Math.atan2(z, x);
    let fromPass = bearing - sunBearing;
    fromPass -= Math.round(fromPass / TAU) * TAU;
    let share = 1 - 0.82 * Math.exp((-fromPass * fromPass) / 0.3);
    if (secondPass !== null) {
      let fromSecond = bearing - secondPass;
      fromSecond -= Math.round(fromSecond / TAU) * TAU;
      share *= 1 - 0.6 * Math.exp((-fromSecond * fromSecond) / 0.2);
    }
    return Math.pow(smooth(basin - 30, basin + 175, off), 1.4) * share * (1 - 0.6 * smooth(520, 1050, off));
  };
  if (layout === 'dunes') dunesOf(W);
  else if (W.biomeDef.rim && W.biomeDef.rim.includes(layout)) dunesOf(W, true);
  if (W.biomeDef.lava) lavaOf(W);
  if (W.biomeDef.stacks && W.biomeDef.stacks.includes(layout)) stacksOf(W);
  const hillShare = {plain: 0.3, delta: 0.3, wetland: 0.1, river: 0.8, dunes: 0.12}[layout] || 1,
    region = W.biomeDef,
    /* bold (of its region): how much higher its hills are than others */
    hillHeight = clamp(W.hill * 1.1, 8, 17) * (region.bold || 1);
  W.rise =
    layout === 'valley'
      ? (x, z) => {
          const mountain = mountainAt(x, z),
            noise = fbm(x * 0.0058 + ox, z * 0.0058 + oz, 4),
            ridge = 1 - Math.abs(2 * noise - 1);
          return (
            W.hill * 0.45 * hillNoise(x, z) * (1 - mountain) + mountainHeight * mountain * (0.4 + 1.15 * ridge * ridge)
          );
        }
      : layout === 'hills'
        ? (x, z) =>
            hillHeight *
            (0.8 * smooth(0.2, 0.82, fbm(x * 0.0085 + oz, z * 0.0085 + ox, 3)) +
              0.2 * fbm(x * 0.021 + ox, z * 0.021 + oz, 2))
        : /* a reef stands where the corals grow (the same noise as the woods of the land) */
          layout === 'reef'
          ? (x, z) =>
              W.hill *
              (0.75 * smooth(region.woodAt - 0.06, region.woodAt + 0.2, woodAt(W, x, z)) + 0.4 * hillNoise(x, z))
          : layout === 'bank'
            ? (x, z) =>
                W.hill *
                (1.5 * Math.exp(-(x * x + z * z) / (150 * 150)) +
                  0.5 * hillNoise(x, z) +
                  0.3 * smooth(region.woodAt - 0.06, region.woodAt + 0.2, woodAt(W, x, z)))
            : (x, z) => W.hill * hillShare * hillNoise(x, z);
  /* bare hills that fold one behind the other past where the eye goes (folds, of its region: how high they are) */
  if (region.folds && layout !== 'valley') {
    const near = W.rise;
    W.rise = (x, z) => {
      const off = Math.hypot(x, z);
      return off < 210
        ? near(x, z)
        : near(x, z) + region.folds * smooth(210, 700, off) * smooth(0.26, 0.88, fbm(x * 0.0042 + ox, z * 0.0042 + oz, 2));
    };
  }
  const rollShare = {delta: 0.5, wetland: 0.4, plain: 0.7, dunes: 0.5}[layout] || 1;
  if (layout === 'saltflat') return saltFlat(W);
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * MAP - HALF,
        z = (j / (GRID - 1)) * MAP - HALF;
      const bentX = x + (fbm(x * 0.008 + ox, z * 0.008 + oz, 3) - 0.5) * 110,
        bentZ = z + (fbm(x * 0.008 + ox + 31, z * 0.008 + oz + 17, 3) - 0.5) * 110,
        turnedX = bentX * cosRot + bentZ * sinRot,
        turnedZ = bentZ * cosRot - bentX * sinRot;
      let inland,
        cut = 9; /* cut: rivers, ponds and lakes, cut into the land after its outline is drawn */
      if (layout === 'archipelago') {
        inland = -1;
        for (const [cx, cz, radius] of islands)
          inland = Math.max(inland, ((1 - Math.hypot(bentX - cx, bentZ - cz) / radius) * radius) / 95);
      } else if (layout === 'atoll') {
        const off = Math.hypot(bentX, bentZ),
          bearing = Math.atan2(bentZ, bentX);
        let fromGap = bearing - gapBearing;
        fromGap -= Math.round(fromGap / TAU) * TAU;
        inland =
          (1 - Math.abs(off - ringRadius) / ringWidth) * 0.42 * (0.55 + 0.75 * fbm(bearing * 1.6 + ox, off * 0.01, 2)) -
          smooth(0.5, 0.15, Math.abs(fromGap)) * 0.6;
        inland = Math.max(
          inland,
          (1 -
            Math.hypot(
              bentX - Math.cos(gapBearing + 2.4) * ringRadius * 0.35,
              bentZ - Math.sin(gapBearing + 2.4) * ringRadius * 0.35
            ) /
              38) *
            0.5
        );
      }
      /* a shore: the land lies on one side, toward (cosRot, sinRot), and goes on past the map there */
      else if (layout === 'coast') inland = (turnedX + coastOff) / 95;
      /* a delta: the shore bulges out into the sea, and the river parts at its head into arms that fan out over it */
      else if (layout === 'delta') {
        const past = turnedX - deltaShore,
          pastHead = turnedX - deltaHead;
        inland = Math.max(past / 95, (1 - Math.hypot(past / lobeLength, turnedZ / lobeWidth)) * 0.55);
        if (pastHead > 0)
          cut =
            (Math.abs(turnedZ - bend2 * Math.sin(pastHead / bendLength2 + bendPhase2) * smooth(0, 50, pastHead)) -
              riverWidth) /
            30;
        for (const [cosArm, sinArm, phase, bend] of arms) {
          const along = turnedZ * sinArm - pastHead * cosArm,
            across = pastHead * sinArm + turnedZ * cosArm;
          if (along > 0)
            cut = Math.min(
              cut,
              (Math.abs(across - bend * Math.sin(along / 26 + phase) * smooth(0, 40, along)) -
                lerp(riverWidth * 0.75, riverWidth * 0.45, smooth(0, 130, along))) /
                30
            );
        }
      } else if (layout === 'river') {
        inland = 1;
        cut = braids ? Math.max(0.03, (Math.abs(bedAt(turnedX, turnedZ)) - braids) / 34) : (river(turnedX,
          turnedZ) - riverWidth) / 34;
      } else if (layout === 'plain') {
        inland = 0.8;
        if (!region.dry) cut = (pondLevel - fbm(x * 0.0095 + ox * 3, z * 0.0095 + oz * 3, 2)) * 2 + 0.05;
        if (brook) cut = Math.min(cut, (river(turnedX, turnedZ) - 3.4) / 34);
      } else if (layout === 'dunes') inland = 1;
      else if (layout === 'hills') {
        inland = 1;
        if (!region.dry) cut = (pondLevel + 0.02 - fbm(x * 0.0095 + ox * 3, z * 0.0095 + oz * 3, 2)) * 2 + 0.05;
      } else if (layout === 'lakes') {
        /* lake country: wide waters with the land going on behind them */
        inland = 1;
        cut = (lakeLevel - fbm(x * 0.0095 + ox * 3, z * 0.0095 + oz * 3, 2)) * 2 + 0.05;
      }
      /* a valley: a lake on its floor, or a river that leaves through the pass; neither cuts into the mountains */
      else if (layout === 'valley') {
        inland = 1;
        cut =
          (tarn && !region.dry
            ? (Math.hypot(bentX - Math.cos(tarnBearing) * tarnOff, bentZ - Math.sin(tarnBearing) * tarnOff) /
                tarnRadius -
                1) *
              0.9
            : (river(turnedX, turnedZ) - riverWidth * 0.7) / 34) +
          mountainAt(x, z) * 5;
      }
      /* a wetland: as much water as land, the water wide and shallow, with a channel through it */
      else if (layout === 'wetland') {
        inland = (fbm(x * 0.016 + ox * 3, z * 0.016 + oz * 3, 3) - wetLevel) * 1.6;
        cut = (river(turnedX, turnedZ) - riverWidth * 0.8) / 34;
      } else if (shape.under) inland = 1;
      else {
        inland = 1 - Math.hypot(turnedX / halfLength, turnedZ / halfWidth);
        if (layout === 'bay')
          inland = Math.min(
            inland,
            (Math.hypot(bentX - Math.cos(bayBearing) * bayOff, bentZ - Math.sin(bayBearing) * bayOff) / bayRadius - 1) *
              0.9
          );
      }
      if (region.dry && layout !== 'river') cut = Math.max(cut, WASH);
      /* a river that seldom runs (pools, of its region): its bed is sand, with a still pool left here and there */
      else if (region.pools && layout === 'river') cut = Math.max(cut, lerp(WASH, -0.24, poolAt(turnedX)));
      /* the bank of a river or a pond rises half as fast as the water in it deepens: a gentle bank, and water deep
         enough to swim in */
      inland = Math.min(
        inland + (fbm(x * 0.021 + ox * 2, z * 0.021 + oz * 2, 3) - 0.5) * 0.34, cut > 0 ? cut * 0.5 : cut
      );
      /* a reef with land on it (W.reef): the land is small, a few low islands, and the picture is the water round
         them (the owner, 2026-12-21) */
      if (W.reef && !shape.out)
        inland -= W.reef.sea.landFirst
          ? W.reef.sea.land[layout] || 0
          : {...REEF_LAND, ...W.reef.sea.land}[layout] || W.reef.sea.less || 0.55;
      if (W.lava) inland -= W.lava.less;
      if (!shape.out) inland = Math.min(inland, (214 - Math.max(Math.abs(x), Math.abs(z))) / 45);
      let height;
      if (inland > 0) {
        const hills = smooth(0.1, 0.6, inland) * W.rise(x, z),
          roll = (fbm(x * 0.045 + ox, z * 0.045 + oz, 2) - 0.5) * 2.2 * rollShare * smooth(0.06, 0.3, inland);
        /* a reed marsh (a spectacle's): the land rises out of the water by a hand's breadth over a wide margin, which
           is where the reeds stand */
        height = W.reedy
          ? 0.5 * smooth(0, 0.05, inland) +
            0.3 * smooth(0.05, 0.32, inland) +
            2.9 * smooth(0.32, 0.8, inland) +
            hills +
            roll * smooth(0.3, 0.6, inland)
          : region.shallow
            ? /* its shore is wide and nearly level: the lake was larger once */
              0.45 * smooth(0, 0.03, inland) + 0.5 * smooth(0.02, 0.12, inland) + 2.8 * smooth(0.09, 0.4, inland) + hills + roll
            : 1.5 * smooth(0, 0.11, inland) + 2.2 * smooth(0.07, 0.45, inland) + hills + roll;
        if (layout === 'atoll') height = Math.min(height, 2.2 + inland * 5);
      } else if (region.shallow)
        /* a salt lake: a man could walk through it, and here and there its bed stands out as an islet of salt */
        height =
          -(0.55 * smooth(0, 0.3, -inland) + region.shallow * smooth(0.2, 1.1, -inland)) +
          (fbm(x * 0.045 + ox, z * 0.045 + oz, 2) - 0.5) * 0.4 * smooth(0, 0.1, -inland) +
          1.5 * smooth(0.6, 0.78, fbm(x * 0.021 + oz, z * 0.021 + ox, 2)) * smooth(0.02, 0.2, -inland);
      else if (layout === 'wetland') height = -(1.3 * -inland + 14 * smooth(0.3, 1.3, -inland));
      /* and round that land lies a wide shelf, four to seven deep, on which the corals grow: uneven, with heads and
         hollows, and at its edge (further out round an atoll, whose lagoon is all shelf) the bed drops to the deep */
      else if (W.reef) {
        const shelf = {...SHELF, ...W.reef.sea.shelf},
          edge = layout === 'atoll' ? 1.3 : shelf.edge;
        height = -(
          1.5 * smooth(0, 0.06, -inland) +
          shelf.out * smooth(0.03, shelf.by, -inland) +
          (fbm(x * 0.045 + ox, z * 0.045 + oz, 2) - 0.5) * shelf.uneven * smooth(0.05, 0.3, -inland) +
          shelf.drop * smooth(edge, edge + 0.45, -inland)
        );
      } else
        height =
          -(3.2 * -inland + 26 * smooth(0.1, 1.1, -inland)) +
          (fbm(x * 0.045 + ox, z * 0.045 + oz, 2) - 0.5) * 1.2 * smooth(0, 0.2, -inland);
      if (braids) {
        const off = bedAt(turnedX, turnedZ);
        height = lerp(braidAt(turnedX, off), Math.max(height, 1), smooth(braids - 3, braids + 9, Math.abs(off)));
      }
      /* a pan is flat, and lies a hand's breadth lower than the land about it */
      if (W.dunes) {
        const pan = W.dunes.panAt(x, z);
        if (pan > 0) height = lerp(height, 3.4, pan);
        if (W.dunes.lake) height = W.dunes.lake.shape(x, z, height) + W.dunes.at(x, z) * W.dunes.lake.reachOf(x, z);
        else height += W.dunes.at(x, z);
      }
      if (W.stacks) height += W.stacks.lift(x, z);
      if (W.lava) height = W.lava.shape(x, z, inland, height);
      heights[j * GRID + i] = SEA + height;
    }
  /* past the edge: the level of the sea bed there is what the edges that lie under water have on average; the land that
     goes on has the level of a plain */
  let sum = 0,
    count = 0;
  for (let i = 0; i < GRID; i++)
    for (const edge of [heights[i], heights[(GRID - 1) * GRID + i], heights[i * GRID], heights[i * GRID + GRID - 1]])
      if (edge < SEA) {
        sum += edge;
        count++;
      }
  W.bed = Math.min(count ? sum / count : SEA - 12, SEA - 12);
  W.out = {
    dx: shape.out === 0.5 ? cosRot : 0, dz: shape.out === 0.5 ? sinRot : 0,
    off: shape.out === 1 ? -1e6 : shape.out ? (layout === 'delta' ? deltaShore : -coastOff) - 32 : 1e6, base: SEA + 3.7
  };
}

/* A PLAIN OF SALT, level to the horizon, and in the middle of it an island: the top of a drowned hill of dark rock,
   higher to one side, with a skirt of stones; further off one or two small ones. flood, of its lagoon: how high the rain
   stands on it, or how far the salt lies above the water under it. Dice of its own */
function saltFlat(W) {
  const R = mkRng(W.seed * 6367 + 11),
    level = -(W.lagoon ? W.lagoon.flood : -0.32),
    islands = [[0, 0, lerp(78, 104, R()), lerp(44, 60, R()), R() * TAU, lerp(11, 16, R())]];
  for (let i = 0, count = 1 + Math.floor(R() * 2); i < count; i++) {
    const bearing = R() * TAU,
      off = lerp(165, 205, R()),
      long = lerp(18, 34, R());
    islands.push([Math.cos(bearing) * off, Math.sin(bearing) * off, long, long * lerp(0.5, 0.8, R()), R() * TAU, long * 0.17]);
  }
  const shiftX = R() * 900,
    shiftZ = R() * 900;
  W.rise = () => 0;
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * MAP - HALF,
        z = (j / (GRID - 1)) * MAP - HALF,
        bend = fbm(x * 0.03 + shiftX, z * 0.03 + shiftZ, 3) - 0.5,
        rough = fbm(x * 0.055 + shiftZ, z * 0.055 + shiftX, 3);
      let height = level + (valueNoise(x * 0.02 + shiftX, z * 0.02 + shiftZ) - 0.5) * 0.06;
      for (const [cx, cz, long, wide, turn, high] of islands) {
        const along = ((x - cx) * Math.cos(turn) + (z - cz) * Math.sin(turn)) / long,
          across = ((z - cz) * Math.cos(turn) - (x - cx) * Math.sin(turn)) / wide,
          inside = 1 - Math.hypot(along, across) + bend * 0.7;
        if (inside > 0)
          height = Math.max(
            height,
            level + 1.3 * smooth(0, 0.09, inside) + high * smooth(0.03, 0.8, inside) * (0.62 + 0.3 * along + 0.55 * rough)
          );
      }
      W.h[j * GRID + i] = SEA + height;
    }
  W.bed = SEA + level;
  W.out = {dx: 0, dz: 0, off: -1e6, base: SEA + level};
}

/* where the eye goes: round the middle of the land (W.mid), in a loop about as wide as the land is (W.ring), and where
   the land goes on past the map no further out than W.reach. main.js sends the eye round it; the animals live where it
   comes. */
function middle(W) {
  const heights = W.h,
    cell = MAP / (GRID - 1);
  let sumX = 0,
    sumZ = 0,
    count = 0,
    spread = 0;
  for (let j = 0; j < GRID; j += 4)
    for (let i = 0; i < GRID; i += 4)
      if (heights[j * GRID + i] > SEA + 0.5) {
        sumX += i * cell - HALF;
        sumZ += j * cell - HALF;
        count++;
      }
  let midX = count ? sumX / count : 0,
    midZ = count ? sumZ / count : 0;
  if (LAYOUTS[W.layout].out) {
    midX = clamp(midX, -45, 45);
    midZ = clamp(midZ, -45, 45);
  }
  for (let j = 0; j < GRID; j += 4)
    for (let i = 0; i < GRID; i += 4)
      if (heights[j * GRID + i] > SEA + 0.5) spread += (i * cell - HALF - midX) ** 2 + (j * cell - HALF - midZ) ** 2;
  W.mid = [midX, midZ];
  /* round a reef with a little land on it the loop is wide: the eye goes out over the corals */
  W.ring = Math.min(clamp((count ? Math.sqrt(spread / count) : 100) * 1.02 + 18, wideRound(W) ? 105 : 80, 165), W.reach);
}

/* the way the ground faces */
export function normalAt(W, x, z) {
  const step = 1.6,
    dx = groundAt(W, x - step, z) - groundAt(W, x + step, z),
    dz = groundAt(W, x, z - step) - groundAt(W, x, z + step),
    length = Math.hypot(dx, 2 * step, dz);
  return [dx / length, (2 * step) / length, dz / length];
}
/* where woods stand (0 to 1) and which kind leads there: two slow noises, the world's own */
export function woodAt(W, x, z) {
  const wood = fbm(x * 0.0105 + W.nx, z * 0.0105 + W.nz, 3);
  return W.glades ? wood - 0.3 * gladeAt(W, x, z) : wood;
}
/* GLADES along the loop of the eye (glades in nature.js: how many), in a region whose woods close over the whole land:
   from high above such a wood is one even green. There the wood stands back, from a little outside the loop to half way
   its middle, which is where the eye looks; and it comes down with the trees (highAt). How much of one there is at a
   place, 0 to 1 */
const GLADE = [0.75, 0.45, 22, 45];
export function gladeAt(W, x, z) {
  if (!W.glades) return 0;
  const angle = Math.atan2(z - W.mid[1], x - W.mid[0]),
    along = smooth(-0.35, 0.3, Math.sin(angle * W.glades + W.eye.p4));
  if (!along) return 0;
  const [, , radius] = trackAt(W, angle),
    off = Math.hypot(x - W.mid[0], z - W.mid[1]) - radius;
  /* glade, of its region: how far one reaches in, as shares of the loop's own width, and out, in metres (GLADE) */
  const [deep, full, edge, end] = W.biomeDef.glade || GLADE;
  return along * smooth(-deep * radius, -full * radius, off) * (1 - smooth(edge, end, off));
}
export function standAt(W, x, z) {
  return fbm(x * 0.006 + W.nz * 1.7, z * 0.006 + W.nx * 1.3, 2);
}
export function fieldAt(W, x, z, k) {
  return fbm(x * 0.014 + W.nx * (2.1 + k), z * 0.014 + W.nz * (1.3 + k * 0.7), 3);
}

/* HOW HIGH UP A MOUNTAIN A KIND STANDS (belts, of its region in nature.js), as a share of the way to where the trees
   end. inBelt: how much of it grows at a height above the water, 0 to 1, in a valley, where the land itself goes up
   through the belts. atHeight: whether it is there at all, in a land that lies at one height (stands) */
export function inBelt(W, key, height) {
  const belts = W.biomeDef.belts,
    belt = belts && W.layout === 'valley' && belts[key];
  if (!belt) return 1;
  const up = height / W.treeline;
  return (belt[0] ? smooth(belt[0] - 0.12, belt[0] + 0.04, up) : 1) * (1 - smooth(belt[1] - 0.04, belt[1] + 0.12, up));
}
export const atHeight = (region, layout, key) => {
  const belt = region.belts && region.belts[key],
    up = region.stands && region.stands[layout];
  return !belt || up === undefined || (up >= belt[0] && up <= belt[1]);
};
/* THE PLANTS. Trees stand in woods and groves with open land between; within a wood one or two kinds lead. Each kind
   keeps to the ground it is known for on Earth: the shore, the wet low land, the dry heights, the open. Where the land
   goes on past the map the plants do too, thinning out toward the edge of what is painted. */
function plant(W, R) {
  const region = W.biomeDef,
    byRegion = (W.plantsIn = Array.from({length: REGION_COUNT}, () => [])),
    reach = LAYOUTS[W.layout].out ? AREA_HALF : HALF;
  let plants = (W.plants = []);
  W.boulders = [];
  W.stubs = [];
  const flora = W.flora,
    kinds = flora.length,
    landKinds = flora.filter(entry => !entry.reef && !entry.garden && !entry.own).length; /* the corals of a reef round the land come after (corals) */
  const place = (x, z, kind, size) => plants.push({x, z, y: groundAt(W, x, z), species: kind, s: size, r: R()});
  /* the shrubs of a thicket stand shoulder to shoulder: each is drawn toward the nearest of a set of places some 13 m
     apart, a third to two thirds of the way, by the place. Sown one to a cell of 4.2 m, as they are, they stood as far
     from each other as they are wide, and from high up a thicket was a sprinkling of dots. None is added or lost. Not
     in a desert (or a region that says apart), where shrubs do stand apart (each keeps the water about it to itself), nor to where the kind does not
     grow, nor onto steep ground */
  const THICKET = 13;
  const gathered = (x, z, def) => {
    if (W.under || W.biome === 'desert' || region.apart) return [x, z];
    const column = Math.floor(x / THICKET),
      row = Math.floor(z / THICKET),
      own = (i, j, k) => hash2(i * 3 + W.seed * 7 + k * 911, j * 5 + k * 577);
    let nearest = 1e9,
      to = [x, z];
    for (let j = row - 1; j <= row + 1; j++)
      for (let i = column - 1; i <= column + 1; i++) {
        const middleX = (i + own(i, j, 0)) * THICKET,
          middleZ = (j + own(i, j, 1)) * THICKET,
          distance = Math.hypot(middleX - x, middleZ - z),
          pull = lerp(0.35, 0.66, own(i, j, 2));
        if (distance < nearest) {
          nearest = distance;
          to = [lerp(x, middleX, pull), lerp(z, middleZ, pull)];
        }
      }
    const height = groundAt(W, ...to) - SEA + W.flood,
      lowest = def.e ? def.e[0] : 0.9,
      highest = def.e ? def.e[1] : 999;
    return height < lowest || height > highest || normalAt(W, ...to)[1] < 0.9 ? [x, z] : to;
  };
  /* where no tree or shrub grows there are the stones alone (below) */
  for (let pass = 0; pass < (kinds ? 2 : 0); pass++) {
    const small = pass === 1,
      cell = small ? 4.2 : 6.2,
      n = Math.floor((2 * reach) / cell),
      treeline = W.treeline + (small ? 25 : 0);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = -reach + (i + R()) * cell,
          z = -reach + (j + R()) * cell,
          roll = R(),
          rollKind = R(),
          rollSize = R();
        /* a flooded forest stands where it stood before the water came (flood: greatriver.js) */
        const height = groundAt(W, x, z) - SEA + W.flood;
        if (height < -0.6 || height > treeline + 6) continue;
        /* among dunes the sand is asked first: most of that land is bare, and how bare is found at the place itself,
           the way the ground faces at four places round it, each of them dear there (dunes.js) */
        if (W.dunes && W.dunes.bareAt(x, z) > 0.55) continue;
        const normal = normalAt(W, x, z);
        if (normal[1] < 0.9) continue;
        if (W.stacks && W.stacks.at(x, z, 1.5)) continue;
        /* on bare lava stand the few that can (rock: how well, 0 to 1); those that stand nowhere else say rockOnly */
        const onLava = W.lava ? W.lava.at(x, z) > 0.5 : false;
        const thin =
          (1 - smooth(HALF + 60, AREA_HALF - 4, Math.max(Math.abs(x), Math.abs(z)))) *
          (1 - smooth(treeline - 12, treeline + 6, height));
        /* no tree right on the way of the eye where it goes low */
        if (!small && W.glades && gladeAt(W, x, z) > 0.2 && offLoop(W, x, z)[0] < 9) continue;
        /* where the trees stand as high as the eye goes, it goes by an avenue between them (aisle, of its region) */
        if (!small && region.aisle && offLoop(W, x, z)[0] < region.aisle) continue;
        /* and no giant so near it that the eye would go through its crown (emergent) */
        const wood = woodAt(W, x, z),
          stand = standAt(W, x, z),
          byTheWay = !small && region.canopy && offLoop(W, x, z)[0] < 24;
        let best = -1,
          total = 0,
          fits = 0;
        const weights = [];
        for (let kind = 0; kind < kinds; kind++) {
          const entry = flora[kind],
            def = entry.def;
          if (entry.reef || entry.garden || entry.own || (def.small || false) !== small || (byTheWay && def.emergent)) {
            weights.push(0);
            continue;
          }
          const lowest = def.e ? def.e[0] : 0.9,
            highest = def.e ? def.e[1] : 999;
          let weight =
            entry.share * smooth(lowest - 0.4, lowest + 0.6, height) * (1 - smooth(highest - 1, highest + 3, height)) *
            inBelt(W, entry.key, height) * (def.wet ? 1 - smooth(...def.wet, height) : 1);
          if (W.lava) weight *= onLava ? def.rock || 0 : def.rockOnly ? 0 : 1;
          /* each kind has its own part of the stand noise, so that a wood is mostly of one or two kinds */
          const middle = (kind + 0.5) / landKinds,
            fromMiddle = Math.abs(stand - (0.3 + 0.4 * middle));
          weight *= 0.25 + 1.6 * Math.exp(-fromMiddle * fromMiddle * 90);
          /* in a wood, or alone in the open */
          const cover = def.bank /* along the water and the washes, wherever they run */
            ? def.bank
            : def.solo
            ? region.cover *
              0.16 *
              def.solo *
              (0.03 +
                (small ? 2.3 : 1.9) * smooth(small ? 0.55 : 0.46, small ? 0.66 : 0.6, fieldAt(W, x, z, kind + 11)))
            : smooth(region.woodAt, region.woodAt + 0.13, wood) * region.cover * (def.cover || 1) +
              (def.stray || 0) * 0.03;
          fits += weight;
          weight *= cover;
          /* in loose knots with gaps between them, not evenly over its ground (knots) */
          if (def.knots) weight *= 1.7 * smooth(0.47, 0.58, fbm(x * 0.024 + W.nx * 2.7, z * 0.024 + W.nz * 3.1, 2));
          weights.push(weight);
          total += weight;
        }
        /* how likely a tree stands here: the cover of the kinds that fit, less where hardly any does */
        /* shrubs stand in thickets with bare ground between them, not sprinkled evenly over it (step 58): thick where
           this noise is high, hardly any elsewhere (alone on a bright meadow, seen from high up, one is a dot), about as many in all */
        const clump = small && region.heath ? region.heath * (0.45 + 1.1 * smooth(0.36, 0.6, fbm(x * 0.03 + W.nz * 2.3, z * 0.03 + W.nx * 1.9, 2)))
          : small ? 0.035 + 2.4 * smooth(0.44, 0.6, fbm(x * 0.036 + W.nz * 2.3, z * 0.036 + W.nx * 1.9, 2)) : 1;
        if (total <= 0 || roll > (total / fits) * clamp(fits / 0.6, 0, 1) * thin * clump) continue;
        let left = rollKind * total;
        for (let kind = 0; kind < kinds; kind++) {
          left -= weights[kind];
          if (left < 0) {
            best = kind;
            break;
          }
        }
        if (best < 0) continue;
        const {room, least, h: tall, w: wide} = flora[best].def;
        /* nor does the crown of a wide one hang over that avenue */
        if (!small && region.aisle && offLoop(W, x, z)[0] < 5 + tall[1] * (wide || 0.3) * 0.7) continue;
        /* a giant keeps its fellows off, some of them farther than others (room, in metres) */
        const near = room && room * (0.55 + rollKind);
        if (room && plants.some(other => other.species === best && Math.hypot(other.x - x, other.z - z) < near))
          continue;
        /* a dome (pond cypress): the tallest stand in the middle, where the water is deepest, and close together */
        if (flora[best].def.domes) {
          const size = 0.5 + 0.62 * smooth(region.woodAt, region.woodAt + 0.1, wood) * (0.78 + 0.3 * rollSize),
            asideX = x + 3.1 * Math.cos(roll * 977),
            asideZ = z + 3.1 * Math.sin(roll * 977);
          place(x, z, best, size);
          if (groundAt(W, asideX, asideZ) - SEA < flora[best].def.wet[1])
            place(asideX, asideZ, best, size * (0.86 + 0.16 * rollKind));
          continue;
        }
        place(
          ...(small ? gathered(x, z, flora[best].def) : [x, z]), best,
          lerp(least || 0.62, 1.12, Math.pow(rollSize, 0.8)) * (0.85 + 0.3 * smooth(region.woodAt, region.woodAt + 0.25, wood))
        );
      }
  }
  if (W.flood) plants = W.plants = emerged(W, plants);
  /* no more than can be painted with ease: a world that would have more has every kind thinned alike */
  const most = W.under ? 20000 : 10000;
  if (plants.length > most) {
    const share = most / plants.length;
    plants = W.plants = plants.filter(plant => plant.r < share);
    for (const plant of plants) plant.r /= share;
  }
  if (bedded(W)) corals(W);
  /* the dead trees of a clay pan stand there and nowhere else (dunes.js) */
  const ownKind = flora.findIndex(entry => entry.own && entry.key === region.panTree);
  if (ownKind >= 0)
    for (const {x, z, s, r} of panTrees(W, (px, pz) => offLoop(W, px, pz)[0] > 8))
      W.plants.push({x, z, y: groundAt(W, x, z), species: ownKind, s, r});
  /* on bare land: what is set in groups by the way of the eye (near, of the region: bareland.js) */
  const helpers = {
    loopAt: angle => trackAt(W, angle), offLoop: (x, z) => offLoop(W, x, z)[0], groundAt: (x, z) => groundAt(W, x, z),
    normalAt: (x, z) => normalAt(W, x, z)
  };
  if (region.near && region.near[W.layout])
    for (const {key, x, z, s, r} of nearPlants(W, region.near[W.layout].filter(row => !row.low), helpers)) {
      let species = flora.findIndex(entry => entry.key === key);
      if (species < 0) {
        const def = FLORA[key];
        species = flora.push({
          key, def, share: 1, leaf: def.leaf[W.season] || def.leaf.all || null, own: true,
          bloom: (def.bloom && (def.bloom[W.season] || def.bloom.all)) || null
        }) - 1;
      }
      W.plants.push({x, z, y: groundAt(W, x, z), species, s, r});
    }
  for (const plant of W.plants)
    byRegion[
      clamp(Math.floor((plant.z + AREA_HALF) / REGION), 0, REGIONS - 1) * REGIONS +
        clamp(Math.floor((plant.x + AREA_HALF) / REGION), 0, REGIONS - 1)
    ].push(plant);
  /* boulders, where the land has them */
  if (region.boulders && W.layout !== 'dunes') {
    const n = Math.floor(((W.lagoon && W.lagoon.boulders) || region.boulders) * (0.6 + 0.8 * R()));
    W.boulders = [];
    for (let i = 0; i < n * 4 && W.boulders.length < n; i++) {
      const x = (R() - 0.5) * MAP * 0.86,
        z = (R() - 0.5) * MAP * 0.86,
        height = hAt(W, x, z) - SEA;
      if (height < (W.layout === 'saltflat' ? 0.8 : -0.3) || height > 60) continue;
      W.boulders.push({x, z, y: hAt(W, x, z), s: lerp(0.6, 2.4, R() * R()), r: R()});
    }
  }
  if (region.blocks && region.blocks[W.layout]) W.boulders.push(...blockHeaps(W, region.blocks[W.layout], helpers));
  if (W.lava) blocksOf(W);
  if (W.stacks) rubble(W);
}

/* THE CORALS OF A REEF ROUND THE LAND (W.reef: an island of the South Seas), seen from above through the water. They
   stand on the bed where the water is as deep as they grow (W.reef.depth), in patches with bare sand between: thick
   where a noise of their own is high, as the patch reefs of a lagoon lie. Within a patch one or two kinds lead, as in a
   wood. Dice of their own: the land and what grows on it stay as the seed had them. reefAt: how much of a reef there
   is at a place where the water is that deep, 0 to 1 (paint.js gives the bed its colour by it). coralAt: how many
   corals stand within r */
const MOST_CORALS = 6500;
/* DOWN THE SLOPE at the edge of the shelf the reef goes on, thinner as the light goes, and is gone at SLOPE.foot: it
   used to stop in one line where the shelf ends (the owner, 2026-12-21: "the ground cover suddenly stops when the water
   gets deeper"). downSlope: how much of it is left at a depth, 0 to 1. Further down it is other kinds: DEEP_KINDS, how
   well each does there against the shelf; the rest, that live by the sun, less and less. SLOPE.level: how steep the
   ground may be (the upward part of its normal) */
const SLOPE = {from: 7.5, foot: 27, level: 0.55},
  DEEP_KINDS = {
    seafan: 3, knotfan: 2.6, seawhip: 2.6, barrelsponge: 2.2, carnation: 2.2, scrollcoral: 1.5, tablecoral: 1.1,
    corallinepink: 1.2, featherstar: 1.5, lyrecoral: 2.6, fingerleather: 0.8, flowerpot: 0.8
  };
const slopeOf = W => (W.reef && W.reef.sea.slope) || SLOPE,
  downSlope = (W, depth) => 1 - smooth(slopeOf(W).from, slopeOf(W).foot, depth),
  /* a coral is painted on a level foot: on a slope a mound (dome) is set in by as much as the ground falls away under
     half its width, or its lower side hung in the water; one on a stem hardly */
  setIn = (def, level, half) =>
    Math.min(half * (Math.sqrt(1 - level * level) / level) * (def.form === 'dome' || def.form === 'shrub' ? 0.95 : 0.25), 1.1),
  /* a sea has its own (deep, in nature.js), and its own depth from which they lead */
  likesDepth = (W, key, depth) => {
    const own = W.reef && W.reef.sea.deep;
    return lerp(1, (own ? own[key] : DEEP_KINDS[key]) || 0.35, smooth(8, 16, depth - slopeOf(W).from + SLOPE.from));
  };
export function reefAt(W, x, z, depth) {
  const [shallow] = W.reef.depth;
  if (depth < shallow - 0.6 || depth > slopeOf(W).foot) return 0;
  return (
    smooth(shallow - 0.6, shallow + 0.4, depth) *
    downSlope(W, depth) *
    Math.max(0.12 + 0.88 * smooth(0.43, 0.54, fieldAt(W, x, z, 23)), gardenAt(W, x, z))
  );
}
function corals(W) {
  const R = mkRng(W.seed * 9173 + 29),
    flora = W.flora,
    first = flora.findIndex(entry => entry.reef),
    /* those of the gardens alone, and the kelps, come after */
    kinds = flora.filter(entry => entry.reef && !entry.garden && !entry.forest).length,
    [shallow] = W.reef.depth,
    cell = 3.4,
    n = Math.floor(MAP / cell);
  let grown = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = -HALF + (i + R()) * cell,
        z = -HALF + (j + R()) * cell,
        roll = R(),
        rollKind = R(),
        rollSize = R(),
        luck = R();
      const depth = SEA - groundAt(W, x, z);
      const level = normalAt(W, x, z)[1];
      if (depth < shallow || depth > slopeOf(W).foot || level < SLOPE.level) continue;
      if (roll > 0.95 * reefAt(W, x, z, depth)) continue;
      const stand = standAt(W, x, z);
      let total = 0;
      const weights = [];
      for (let kind = 0; kind < kinds; kind++) {
        const fromMiddle = Math.abs(stand - (0.3 + (0.4 * (kind + 0.5)) / kinds)),
          weight =
            flora[first + kind].share *
            (0.25 + 1.6 * Math.exp(-fromMiddle * fromMiddle * 90)) *
            likesDepth(W, flora[first + kind].key, depth);
        weights.push(weight);
        total += weight;
      }
      let left = rollKind * total,
        best = kinds - 1;
      for (let kind = 0; kind < kinds; kind++) {
        left -= weights[kind];
        if (left < 0) {
          best = kind;
          break;
        }
      }
      const grownDef = flora[first + best].def;
      grown.push({
        x, z, y: SEA - depth - setIn(grownDef, level, grownDef.h[1] * (grownDef.w || 0.3) * 0.4), species: first + best, s: lerp(0.62, 1.12, Math.pow(rollSize, 0.8)), r: luck, reef: true,
        room: reefRoom(W, depth)
      });
    }
  if (grown.length > MOST_CORALS) {
    const share = MOST_CORALS / grown.length;
    grown = grown.filter(coral => coral.r < share);
    for (const coral of grown) coral.r /= share;
  }
  for (const coral of grown) W.plants.push(coral);
}
export function coralAt(W, x, z, r) {
  let n = 0;
  const fromI = clamp(Math.floor((x - r + AREA_HALF) / REGION), 0, REGIONS - 1),
    toI = clamp(Math.floor((x + r + AREA_HALF) / REGION), 0, REGIONS - 1),
    fromJ = clamp(Math.floor((z - r + AREA_HALF) / REGION), 0, REGIONS - 1),
    toJ = clamp(Math.floor((z + r + AREA_HALF) / REGION), 0, REGIONS - 1);
  for (let j = fromJ; j <= toJ; j++)
    for (let i = fromI; i <= toI; i++)
      for (const plant of W.plantsIn[j * REGIONS + i])
        if (plant.reef && (plant.x - x) ** 2 + (plant.z - z) ** 2 < r * r) n++;
  return n;
}

/* WHAT GROWS WHERE, for the animals that eat it. grownAt: how fully this world's grass grows at a place, 0 to 1,
   against the fullest it grows in this world (a desert's sparse grass counts as full where it is as thick as it gets
   there): none on the sand along the water, none where the ground is steep enough for rock, little on the stone above
   the trees, less in a wood. The same sums as the ground in paint.js (groundAlb) and the grass in flora.js (grassAt):
   change those and this must follow. Snow is left out: what grows is under it, and the herds scrape it open (fauna.js).
   browseAt: how many trees and shrubs stand within r */
export function grownAt(W, x, z) {
  const region = W.biomeDef,
    height = groundAt(W, x, z) - SEA;
  if (height < 0.9) return 0;
  const level = normalAt(W, x, z)[1],
    slope = 1 - level;
  if (level < 0.86) return 0;
  const noiseX = x + W.nx,
    noiseZ = z + W.nz,
    noise = fbm(noiseX * 0.11, noiseZ * 0.11, 3),
    sand = 1 - smooth(0.5, 2.3, height + (noise - 0.5) * 2),
    rock = smooth(0.16, 0.4, slope + (valueNoise(noiseX * 0.9, noiseZ * 0.9) - 0.5) * 0.12);
  const stone =
      height > W.treeline
        ? 0.75 *
          smooth(W.treeline, W.treeline + 45, height + (valueNoise(noiseX * 0.035 + 3, noiseZ * 0.035) - 0.5) * 24)
        : 0,
    wood = smooth(region.woodAt, region.woodAt + 0.13, woodAt(W, x, z)) * Math.min(1, region.cover);
  return (1 - sand) * (1 - rock) * (1 - stone) * (1 - 0.6 * wood) * smooth(0.9, 2, height) * (W.lava ? 1 - W.lava.at(x, z) : 1);
}
export function browseAt(W, x, z, r) {
  let n = 0;
  const fromI = clamp(Math.floor((x - r + AREA_HALF) / REGION), 0, REGIONS - 1),
    toI = clamp(Math.floor((x + r + AREA_HALF) / REGION), 0, REGIONS - 1),
    fromJ = clamp(Math.floor((z - r + AREA_HALF) / REGION), 0, REGIONS - 1),
    toJ = clamp(Math.floor((z + r + AREA_HALF) / REGION), 0, REGIONS - 1);
  for (let j = fromJ; j <= toJ; j++)
    for (let i = fromI; i <= toI; i++)
      for (const plant of W.plantsIn[j * REGIONS + i])
        if (!plant.reef && (plant.x - x) ** 2 + (plant.z - z) ** 2 < r * r) n++;
  return n;
}
/* what an animal on the ground eats: grass (the grazers), browse (the leaves and twigs of trees and shrubs), wood (what
   lies on the floor of a wood: roots, mast); null for the hunters and for those that eat a little of everything */
export const diet = def => (def.form !== 'quad' || def.hunt ? null : def.eats || (def.nograze ? null : 'grass'));

/* THE ANIMALS. Groups with a home: a meadow, a wood, a shore, shallows, open water, a channel, the sea beyond the land,
   the crags, the air; under water all of them swim. A world takes the kinds of its part of the Earth one after another,
   and keeps those that find a home in it: no whales on a meadow, no herds on a reef. A group looks for its home first
   in the band the eye looks across from near by (inside its loop, not at the very middle), then anywhere within the
   loop, and only then in the rest of the map: a herd 200 away is a speck, and one on the far side of a plain that goes
   on past the map is never seen at all. Of the small kinds there are more groups than of the large ones, and a kind
   that is given as keeping to one group (a bear, a pride of lions) stays scarce. */
/* THE LOOP OF THE EYE (main.js follows it): how its ring wanders, which way round; where it starts is chosen last
   (begin). It is part of the world, from a generator of its own, so that what lives under water can be where the eye
   comes: at its true size a fish is not seen from far */
function track(W) {
  const R = mkRng(W.seed * 77 + 5),
    swing1 = lerp(0.1, 0.24, R()) * W.ring,
    swing2 = lerp(0.05, 0.12, R()) * W.ring;
  W.eye = {
    R1: swing1, R2: swing2, p1: R() * TAU, p2: R() * TAU, p3: R() * TAU, p4: R() * TAU, dir: R() < 0.5 ? 1 : -1,
    start: 0, first: null, turn: null, high: null, lift: null
  };
}
export function trackAt(W, angle) {
  const path = W.eye;
  const radius = W.ring + path.R1 * Math.sin(2 * angle + path.p1) + path.R2 * Math.sin(3 * angle + path.p2);
  return [W.mid[0] + Math.cos(angle) * radius, W.mid[1] + Math.sin(angle) * radius, radius];
}
/* A CREEK along the loop of the eye (creeks, in nature.js: the mangrove). From high above, that forest is one even green;
   what it is lies under it: roots, mud and still water. So the water parts the wood along the whole loop, and for the
   better half of it the eye goes down there, a few units over the water, and looks along the creek (creekLow: how far
   down it is, 0 to 1); in between it rises over the crowns. CREEK: half how wide the water is and how much that
   changes, how deep, how far the bare mud slopes up from it at low water, how far the land beside it is made over, how
   high the eye goes (over, and how much more in its swell), on how much of its way it goes down and comes up (from,
     to),
   how far over the crowns it is in between (above: at the least, and in its two swells). A region may have other
   figures of its own, and only in some shapes (layouts): in Borneo it is a river under trees three times as tall */
const CREEK = {
  half: 9.5, more: 4.5, deep: 1.7, mud: 13, rise: 0.75, bank: 34, over: 3.1, swell: 1.3, ahead: 0.44, from: -0.62,
    to: -0.02,
  above: [9, 8, 6], layouts: null
};
export const creekLow = (W, angle) => (W.creek ? smooth(W.creek.from, W.creek.to, Math.sin(angle + W.eye.p4)) : 0);
/* how far a place lies from the loop, and at what angle of it */
export const offLoop = (W, x, z) => {
  const angle = Math.atan2(z - W.mid[1], x - W.mid[0]);
  return [Math.abs(Math.hypot(x - W.mid[0], z - W.mid[1]) - trackAt(W, angle)[2]), angle];
};
function carveCreek(W) {
  const own = W.biomeDef.creeks;
  if (!own || (own.layouts && !own.layouts.includes(W.layout))) return;
  const CREEK_HERE = (W.creek = {...CREEK, ...own});
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * MAP - HALF,
        z = (j / (GRID - 1)) * MAP - HALF,
        [off] = offLoop(W, x, z);
      if (off > CREEK_HERE.half + CREEK_HERE.more + CREEK_HERE.bank) continue;
      const at = j * GRID + i,
        height = W.h[at] - SEA,
        half = CREEK_HERE.half + CREEK_HERE.more * 2 * (fbm(x * 0.021 + W.nz, z * 0.021 + W.nx, 2) - 0.5),
        past = off - half,
        bed = past < 0
          ? -0.12 - CREEK_HERE.deep * (1 - (off / half) ** 2)
          : -0.12 + CREEK_HERE.rise * smooth(0, CREEK_HERE.mud, past) + (fbm(x * 0.09 + W.nx, z * 0.09 + W.nz,
            2) - 0.5) * 0.35 * smooth(0, 5, past);
      /* the open sea and the wide arms of a delta stay as they are: the creek runs out into them */
      const stays = Math.max(smooth(CREEK_HERE.mud, CREEK_HERE.bank, past), smooth(-1.6, -3.2, height));
      W.h[at] = SEA + Math.min(lerp(bed, height, stays), past < 0 ? bed : 1e9);
    }
}
/* how high the eye goes over any place: [height, whether the water there is deep]. A slow rise and fall (sw and sw2, 0
   to 1: swellAt), and always clear of the ground round about. The loop goes by it, and an eye that is steered too
   (eye.js) */
export const swellAt = (W, angle) => [
  0.5 + 0.5 * Math.sin(angle * 2 + W.eye.p3), 0.5 + 0.5 * Math.sin(angle * 5 + W.eye.p4)
];
export function highAt(W, x, z, swell, swell2) {
  const groundOrSea = (x, z) => Math.max(groundAt(W, x, z), SEA);
  /* over the open sea there is nothing to go round: clear of its highest crest, and lower than over land */
  if (LAYOUTS[W.layout].open) return [SEA + W.rollHigh + 4.5 + 6.5 * swell + 4.5 * swell2, false];
  let ground = SEA;
  for (let k = 0; k < 8; k++) {
    const bearing = (k * TAU) / 8;
    ground = Math.max(
      ground, groundOrSea(x + Math.cos(bearing) * 10, z + Math.sin(bearing) * 10),
      groundOrSea(x + Math.cos(bearing) * 22, z + Math.sin(bearing) * 22) - 2
    );
  }
  /* and over the trees where a wood stands, here or close by */
  const region = W.biomeDef;
  let wood = 0;
  for (let k = 0; k < 17; k++) {
    const bearing = (k * TAU) / 8,
      off = k < 8 ? 14 : k < 16 ? 27 : 0,
      px = x + Math.cos(bearing) * off,
      pz = z + Math.sin(bearing) * off;
    wood = Math.max(
      wood,
      smooth(region.woodAt - 0.05, region.woodAt + 0.06, woodAt(W, px, pz)) *
        smooth(-0.7, 0.6, groundAt(W, px, pz) - SEA + W.flood)
    );
  } /* it comes in softly at the water's edge: a wood that began at once was a jolt */
  wood *= Math.min(1, region.cover * 1.5) * W.treeH * 1.2;
  const deep = W.under && W.surf - ground > 55;
  if (W.creek) {
    const [off, angle] = offLoop(W, x, z),
      down = creekLow(W, angle) * (1 - smooth(7, 26, off)),
      {over, swell: rising, above} = W.creek,
      wide = ground + wood + above[0] + above[1] * swell + above[2] * swell2;
    return [lerp(wide, Math.max(SEA + over + rising * swell, groundAt(W, x, z) + 2.6), down), false];
  }
  return [
    deep
      ? ground + 8 + 8 * swell + 6 * swell2
      : W.under
        ? Math.min(ground + 3 + 4 * swell + 3 * swell2, W.surf - 3.5)
        : ground + wood + (
          (9 + 8 * swell + 6 * swell2) * (W.scene ? 0.42 : 1) + (wideRound(W) ? (W.reef.sea.high ?? REEF_HIGH) : 0)
        ) * (1 - 0.5 * gladeAt(W, x, z)),
    deep
  ];
} /* at a spectacle it stays low: the sky is the picture */
/* THE LOOP'S OWN HEIGHT, second by second. highAt is the least height over a place, and it has steps: where the loop
   leaves a wood that stands to the water's edge, it falls by the height of the trees within a few units of its way.
   Off the palm shore of a coral island that was twenty units in four seconds: the eye sank three units a second, and
   the picture tilted 2.3 degrees a second (seed 6, 2026-12-24; two is the most it may). So the loop does not take
   highAt as it comes: it keeps what highAt asks for some seconds to both sides (hold), rises to it and comes down from
   it no steeper than STEEP.slope units a second, and is smoothed, by as much as it was held, so that it is never
   lower than highAt. W.eye.high: that height at each second of the loop (by its angle, as W.eye.turn). Reckoned when
   the land lies and its plants stand, no dice. Not under water, where the surface is over it and the floor under it,
   nor along a creek, where it goes down between the trees on purpose (highAt does both as before) */
const STEEP = {hold: 4, slope: 1.2};
function evenLoop(W) {
  const path = W.eye,
    seconds = 780,
    wrap = i => ((i % seconds) + seconds) % seconds,
    least = new Float64Array(seconds);
  path.high = null;
  if (W.under || W.creek) return;
  let lowest = 1e9,
    highest = -1e9;
  for (let i = 0; i < seconds; i++) {
    const angle = (i / seconds) * TAU,
      [x, z] = trackAt(W, angle);
    least[i] = highAt(W, x, z, ...swellAt(W, angle))[0];
    lowest = Math.min(lowest, least[i]);
    highest = Math.max(highest, least[i]);
  }
  /* (further off than this, nothing on the loop is high enough to be risen to) */
  const reach = Math.min(seconds / 2, STEEP.hold + Math.ceil((highest - lowest) / STEEP.slope));
  let heights = least.map((_, i) => {
    let height = -1e9;
    for (let k = -reach; k <= reach; k++)
      height = Math.max(height, least[wrap(i + k)] - Math.max(0, Math.abs(k) - STEEP.hold) * STEEP.slope);
    return height;
  });
  const half = Math.floor(STEEP.hold / 2);
  for (let pass = 0; pass < 2; pass++)
    heights = heights.map((_, i) => {
      let sum = 0;
      for (let k = -half; k <= half; k++) sum += heights[wrap(i + k)];
      return sum / (2 * half + 1);
    });
  path.high = heights;
}
const wrapAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
/* where it looks at angle of its loop: across the land, to a place that goes ahead of it on a smaller loop; at a
   spectacle, to where that plays, and a little about it */
function plainGaze(W, angle) {
  const path = W.eye,
    scene = W.scene;
  if (scene) return [scene.x + 14 * Math.sin(angle * 2 + path.p2), scene.z + 14 * Math.cos(angle * 3 + path.p4)];
  const out = LAYOUTS[W.layout].out || LAYOUTS[W.layout].open,
    lookAngle = angle + path.dir * ((out ? 2.2 : 0.95) + 0.3 * Math.sin(angle * 3 + path.p4)),
    lookRadius = W.ring * ((out ? 0.45 : wideRound(W) ? 0.6 : 0.3) + 0.14 * Math.sin(angle * 2 + path.p2)),
    acrossX = W.mid[0] + Math.cos(lookAngle) * lookRadius,
    acrossZ = W.mid[1] + Math.sin(lookAngle) * lookRadius;
  if (!W.creek) return [acrossX, acrossZ];
  /* down in a creek it looks along it, to a place on its own way. Between the two the head turns evenly from the one
     bearing to the other, and the place it looks at comes evenly nearer. A place that slid in a straight line from
     across the land to the creek ahead turned the head fastest where that place was nearest: over three degrees a
     second as the eye rose from a slough of the cypress glades (seed 44, 2026-12-24) */
  const [x, z] = trackAt(W, angle),
    [aheadX, aheadZ] = trackAt(W, angle + path.dir * W.creek.ahead),
    low = creekLow(W, angle),
    across = Math.atan2(acrossZ - z, acrossX - x),
    bearing = across + wrapAngle(Math.atan2(aheadZ - z, aheadX - x) - across) * low,
    far = lerp(Math.hypot(acrossX - x, acrossZ - z), Math.hypot(aheadX - x, aheadZ - z), low);
  return [x + Math.cos(bearing) * far, z + Math.sin(bearing) * far];
}
/* THE HEAD TURNS CALMLY all round the loop. PAN: how fast the gaze of the loop may turn at the most, radians a second
   (the picture may pan two degrees a second: the check skill has the limits). Where it would turn faster, its bearing
   is smoothed along the loop, a little more at every pass, until it does not: the head begins to turn sooner and is
   done later, and nowhere does its turn start with a jolt. W.eye.turn: how far that turns the gaze aside at each second
   of the loop (by its angle, not by the way the eye goes round), null where the gaze is calm as it is. onLoop: what
   such a list of the seconds of the loop gives at any angle, by a curve through the four seconds about it, so that
   it has no kink from one second to the next */
const PAN = (1.6 * TAU) / 360;
function calmGaze(W) {
  const path = W.eye,
    seconds = 780,
    wrap = i => (i + seconds) % seconds,
    bearings = [];
  path.turn = null;
  for (let i = 0; i < seconds; i++) {
    const angle = (i / seconds) * TAU,
      [x, z] = trackAt(W, angle),
      [lookX, lookZ] = plainGaze(W, angle);
    bearings.push(Math.atan2(lookZ - z, lookX - x));
  }
  /* how far the head turns in each second, and what one pass of smoothing does to the plain gaze */
  const turns = bearings.map((bearing, i) => wrapAngle(bearings[wrap(i + 1)] - bearing)),
    bends = turns.map((turn, i) => (turn - turns[wrap(i - 1)]) / 4);
  let aside = new Float64Array(seconds);
  /* (the mean turn is a full circle in a whole loop, far under PAN: it always gets there, long before the last pass) */
  for (let pass = 0; pass < 20000; pass++) {
    let fastest = 0;
    for (let i = 0; i < seconds; i++) fastest = Math.max(fastest, Math.abs(turns[i] + aside[wrap(i + 1)] - aside[i]));
    if (fastest <= PAN) break;
    aside = aside.map((_, i) => (aside[wrap(i - 1)] + 2 * aside[i] + aside[wrap(i + 1)]) / 4 + bends[i]);
    path.turn = aside;
  }
}
function onLoop(seconds, angle) {
  const n = seconds.length,
    at = ((((angle / TAU) % 1) + 1) % 1) * n,
    i = Math.floor(at) % n,
    part = at - Math.floor(at),
    before = seconds[(i + n - 1) % n],
    from = seconds[i],
    to = seconds[(i + 1) % n],
    after = seconds[(i + 2) % n],
    square = 2 * before - 5 * from + 4 * to - after,
    cube = 3 * (from - to) + after - before;
  return from + 0.5 * part * (to - before + part * (square + part * cube));
}
export function gazeAt(W, angle) {
  const [lookX, lookZ] = plainGaze(W, angle);
  if (!W.eye.turn) return [lookX, lookZ];
  const [x, z] = trackAt(W, angle),
    turn = onLoop(W.eye.turn, angle),
    cos = Math.cos(turn),
    sin = Math.sin(turn);
  return [x + (lookX - x) * cos - (lookZ - z) * sin, z + (lookX - x) * sin + (lookZ - z) * cos];
}
/* where the eye is at angle of its loop, how high it would be, and the place it looks at: [x, z, height, look x, look
   z, look height] */
/* UNDER WATER it looks a little down on the floor, and three times in a loop up for a while, at the light and at what
   stands against it (lookUp in nature.js: how steeply) */
function lookUpAt(W, angle) {
  const up = W.biomeDef.lookUp || 0;
  return lerp(-0.17, up, up ? smooth(0.15, 0.95, Math.sin(angle * 3 + W.eye.p3)) : 0);
}
/* over the open sea the skyline stands high in the picture, and the sky has the better half of it */
const OPEN_LOOK = -0.055;
export function eyeAt(W, angle) {
  const [x, z] = trackAt(W, angle),
    even = W.eye.high,
    [high, deep] = even ? [onLoop(even, angle), false] : highAt(W, x, z, ...swellAt(W, angle)),
    lift = W.eye.lift ? onLoop(W.eye.lift, angle) : 0,
    want = high + lift,
    [lookX, lookZ] = gazeAt(W, angle),
    out = LAYOUTS[W.layout].out,
    dip = dipAt(W, angle);
  /* on a small loop the gaze would fall steeply on the place it looks at: there it looks across the middle to the far
     side, and no lower than a little under the skyline; in a valley it looks level, at the mountains */
  /* at a spectacle in the sky it looks up a little, so that the skyline lies in the lower third of the picture */
  if (W.scene) return [x, z, want, lookX, lookZ, W.scene.y + 34 + 4 * Math.sin(angle * 2 + W.eye.p1)];
  const lookY = Math.max(
    Math.max(groundAt(W, lookX, lookZ), SEA) + 3,
    want + Math.hypot(lookX - x, lookZ - z) *
      (W.layout === 'valley' ? 0.02 : W.dunes ? (W.layout === 'dunes' ? -0.035 : -0.07) : deep ? 0.05 : W.under ? lookUpAt(W, angle) : LAYOUTS[W.layout].open ? OPEN_LOOK : out ? -0.17 : -9)
  );
  if (W.creek)
    return [x, z, want, lookX, lookZ, lerp(lookY, want - Math.hypot(lookX - x, lookZ - z) * 0.035, creekLow(W, angle))];
  if (!dip) return [x, z, want, lookX, lookZ, lookY];
  /* low over open land (dips): it looks a little down, so that the skyline stays in the upper part of the picture and
     the ground before it fills the lower */
  const y = lerp(want, DIP_HEIGHT + lift, dip),
    /* under a sea with something over the eye to see (ice) it looks less steeply down there (look, in its dive) */
    level = W.reef && W.reef.sea.dive && W.reef.sea.dive.look,
    steep = level === undefined || level === null ? DIP.look : lerp(level, DIP.look, smooth(SEA - 3, SEA + 7, y));
  return [x, z, y, lookX, lookZ, lerp(lookY, y - Math.hypot(lookX - x, lookZ - z) * steep, dip)];
}
/* how far the eye has come down at th of its loop, 0 to 1 (W.eye.dip, laid by dips below); DIP_HEIGHT: how high it is
   there when all the way down */
let DIP_HEIGHT = 0;
export function dipAt(W, angle) {
  const dip = W.eye.dip;
  if (!dip) return 0;
  const n = dip.w.length,
    at = ((((angle / TAU) % 1) + 1) % 1) * n,
    i = at | 0,
    j = (i + 1) % n,
    part = at - i;
  DIP_HEIGHT = lerp(dip.y[i % n], dip.y[j], part);
  return lerp(dip.w[i % n], dip.w[j], part);
}
/* over a reef with a little land on it (W.reef) the eye goes higher and looks at the water before the land, not across
   to the land's middle: from steep above the water is clear and the corals show, where along the water it mirrors
   the sky */
const REEF_HIGH = 10;
/* no more animals in one world than can be painted with ease; under water there is little else to paint */
const IN_THE_AIR = {flock: 1, soar: 1, school: 1, glide: 1, jelly: 1},
  MOST = 900,
  MOST_UNDER_WATER = 9000,
  MOST_ROUND_GARDENS = 3200; /* where gardens bring their own (gardenLife) */
/* how far a group may move from where the dice put it, to stand where its food is */
const NEAR = 60;
/* fish are painted at their true size, and a small fish alone is not seen: of the kinds that school, the smaller the
   fish the larger the school */
/* few large animals: the larger a kind that walks, the fewer of it a world holds. Crowds are for the small */
const few = def => (def.form !== 'quad' ? 1e9 : def.size >= 1.8 ? 8 : def.size >= 1 ? 24 : def.size >= 0.7 ? 40 : 1e9);
/* small life: what a world may have more of without filling it with herds, hunters or great birds that sail (animals) */
const SMALL_UNDER = {quad: 0.5, wader: 0.9, swim: 1, flock: 1e9};
const isSmall = def => !def.hunt && (def.size || 0) < (SMALL_UNDER[def.form] || 0);
const crowd = def =>
  def.n[1] < 12
    ? 1
    : def.form === 'jelly'
      ? 2
      : def.form !== 'school'
        ? 1
        : def.size < 0.15
          ? 5
          : def.size < 0.3
            ? 3.5
            : def.size < 0.6
              ? 2.4
              : def.size < 1.1
                ? 1.5
                : 1;
/* how many groups more than a kind is given, from and to */
function more(def) {
  const size = def.size || def.span || 1,
    alone = def.groups ? def.groups[1] === 1 : def.n[1] <= 2,
    form = def.form; /* alone: a kind that lives alone, or as a pair, or a mother with her young */
  return form === 'whale'
    ? [0, 0]
    : form === 'dolphin' || form === 'soar' || form === 'flock'
      ? [1, 1]
      : form === 'glide'
        ? size >= 3
          ? [0, 1]
          : [1, 1]
        : form === 'jelly'
          ? [1, 2]
          : form === 'school'
            ? size > 3
              ? [0, 0]
              : size >= 0.6
                ? [1, 1]
                : [1, 2]
            : /* on the ground and on the water */
              size >= 1.8
              ? [0, alone ? 0 : 1]
              : size >= 0.7
                ? alone
                  ? [0, 1]
                  : [2, 4]
                : alone
                  ? [1, 2]
                  : [3, 5];
}
/* which way the sea lies from here: the side on which most of the map is water (a bearing, as the sun's) */
function seaward(W) {
  let x = 0,
    z = 0;
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++)
      if (W.h[j * GRID + i] < SEA) {
        x += i - (GRID - 1) / 2;
        z += j - (GRID - 1) / 2;
      }
  return Math.atan2(x, -z);
}
/* THE OPEN SEA: the deep water that runs on to the edge of the map where the sea lies. A lake is not it, however deep:
   no whale in a mountain lake, no gannets over a pond on the plain. null where the land goes on all round, and in a
   part of the Earth that is far from any sea (inland: nature.js, parts.js) */
function seaOf(W) {
  if (LAYOUTS[W.layout].out === 1 || W.biomeDef.inland) return null;
  const heights = W.h,
    out = W.out,
    cell = MAP / (GRID - 1),
    isSea = new Uint8Array(GRID * GRID),
    queue = [],
    flood = (i, j) => {
      const cell = j * GRID + i;
      if (i >= 0 && j >= 0 && i < GRID && j < GRID && !isSea[cell] && heights[cell] < SEA - 3) {
        isSea[cell] = 1;
        queue.push(cell);
      }
    };
  const rim = (i, j) => {
    if ((i * cell - HALF) * out.dx + (j * cell - HALF) * out.dz < out.off) flood(i, j);
  };
  for (let i = 0; i < GRID; i++) {
    rim(i, 0);
    rim(i, GRID - 1);
    rim(0, i);
    rim(GRID - 1, i);
  }
  while (queue.length) {
    const cell = queue.pop(),
      i = cell % GRID,
      j = (cell / GRID) | 0;
    flood(i + 1, j);
    flood(i - 1, j);
    flood(i, j + 1);
    flood(i, j - 1);
  }
  return (x, z) =>
    isSea[
      clamp(Math.round((z + HALF) / cell), 0, GRID - 1) * GRID + clamp(Math.round((x + HALF) / cell), 0, GRID - 1)
    ] === 1;
}
/* WHO IS ABOUT under the sky of this world (doing in hours.js). hidden: a kind that nobody would see now. asNow: what
   the kind is painted as: a flock that roosts stands in the shallows, a fish that sleeps lies low over the bed; the others
   rest as they are (group.rest: they lie down, or tuck in their bill) */
export const hidden = (W, def) => doing(def, W.when) === 'gone' || (def.form === 'flock' && resting(W, def) && !roosting(def)),
  resting = (W, def) => doing(def, W.when) === 'rest',
  asNow = (W, def) =>
    !resting(W, def) ? def : def.form === 'flock' ? roosting(def) : def.form === 'school' ? asleep(def) : def;
/* A HUNTER THAT QUARTERS THE GROUND (def.quarters: an owl, a nightjar): it flies low, so its round is laid over open
   and even land, clear of trees and off the water, near where the eye goes. Of many rounds the best, by dice of its own */
function overOpen(W, group) {
  const R = mkRng(W.seed * 6841 + 17 + W.groups.length * 7),
    [midX, midZ] = W.mid;
  let best = null,
    bestScore = -1e9;
  for (let tries = 0; tries < 48; tries++) {
    const bearing = R() * TAU,
      off = W.ring * lerp(0.1, 0.9, R()),
      x = midX + Math.cos(bearing) * off,
      z = midZ + Math.sin(bearing) * off;
    let trees = 0,
      wet = 0,
      low = 1e9,
      high = -1e9;
    for (let k = 0; k < 20; k++) {
      const angle = (k * TAU) / 20,
        radius = group.rad * (1 + 0.12 * Math.sin(angle * 2 + group.r * 6) + 0.05 * Math.cos(angle * 3 + group.r * 9)),
        px = x + Math.cos(angle) * radius,
        pz = z + Math.sin(angle) * radius,
        height = groundAt(W, px, pz);
      trees += Math.min(3, browseAt(W, px, pz, 4));
      wet += height < SEA ? 1 : 0;
      low = Math.min(low, Math.max(height, SEA));
      high = Math.max(high, height);
    }
    const score = -trees - wet * 0.7 - Math.max(0, high - low - 3) * 0.8 - (off / W.ring) * 2;
    if (score > bestScore) {
      bestScore = score;
      best = [x, z];
    }
  }
  [group.cx, group.cz] = best;
}
function animals(W, R) {
  const worldDice = R,
    foodDice = mkRng(W.seed * 131 + 17),
    groups = (W.groups = []),
    region = W.biomeDef,
    scene = W.scene,
    [midX, midZ] = scene ? scene.at : W.mid,
    ring = scene
      ? 80
      : W.ring /* at a spectacle the others live between the eye and where it plays, wider than the eye goes */,
    lim = MAP * 0.42,
    most = region.gardens ? MOST_ROUND_GARDENS : W.under ? MOST_UNDER_WATER : MOST;
  W.fauna = [];
  let animals = 0;
  /* what the land feeds: where little grows, and under snow, there are fewer herds on it, and smaller ones */
  const lean = W.snow ? 1 : region.lean || 0;
  /* hunters and herds stand apart: no bear lies among the caribou */
  const apart = (x, z, hunts) => {
    let nearest = 1e9;
    for (const group of groups)
      if (!group.air && group.species.def.form === 'quad' && !!group.species.def.hunt !== hunts)
        nearest = Math.min(nearest, Math.hypot(group.x - x, group.z - z));
    return nearest;
  };
  /* open land: outside the woods, and where the woods are thin (a savanna, a desert, the tundra) among their trees as
     well */
  const open = (x, z) => region.cover <= 0.6 || woodAt(W, x, z) < region.woodAt + 0.04;
  /* the food it stands on (diet): a herd of grazers where the grass grows over most of its ground, a browser among
     trees or shrubs, what forages in a wood among its trees; a wader in shallows that lie still, where the shore is too
     flat for surf (brush.js: surf only where it slopes) */
  const fed = (def, hab, x, z, radius) => {
    const food = diet(def);
    if (food === 'grass') {
      if (grownAt(W, x, z) < 0.6) return false;
      let sum = 0;
      for (let k = 0; k < 6; k++) {
        const bearing = (k * TAU) / 6;
        sum += grownAt(W, x + Math.cos(bearing) * radius * 0.6, z + Math.sin(bearing) * radius * 0.6);
      }
      return sum / 6 >= 0.6;
    }
    if (food === 'browse') return browseAt(W, x, z, radius + 6) >= 3;
    if (food === 'wood') return browseAt(W, x, z, radius + 4) >= 5;
    /* not under the trees, where the eye would not see them, nor where waders stand already: still shallows may be few,
       and every flock of a world would gather in the one there is */
    if (hab === 'shallows')
      return (
        Math.hypot(hAt(W, x + 1.2, z) - hAt(W, x - 1.2, z), hAt(W, x, z + 1.2) - hAt(W, x, z - 1.2)) < 0.05 &&
        !browseAt(W, x, z, 6) &&
        !groups.some(
          group => !group.air && group.species.def.hab === 'shallows' && Math.hypot(group.x - x, group.z - z) < 25
        )
      );
    return true;
  };
  /* how far a place is from the loop of the eye */
  const loop = [];
  for (let i = 0; i < 120; i++) loop.push(trackAt(W, (i / 120) * TAU));
  const fromLoop = (x, z) => {
    let nearest = 1e9;
    for (const place of loop) nearest = Math.min(nearest, (place[0] - x) ** 2 + (place[1] - z) ** 2);
    return Math.sqrt(nearest);
  };
  const toSea = (W.toSea = seaOf(W));
  const find = (hab, def, radius, R = worldDice, near = null) => {
    if (hab === 'sea' && !toSea) return null;
    for (let tries = 0; tries < 340; tries++) {
      let x, z;
      if (near) {
        const bearing = R() * TAU,
          off = near[2] * Math.sqrt(R());
        x = near[0] + Math.cos(bearing) * off;
        z = near[1] + Math.sin(bearing) * off;
        if (
          Math.abs(x) > lim ||
          Math.abs(z) > lim ||
          fromLoop(x, z) > near[3] ||
          groups.some(group => !group.air && group.species === near[4] && Math.hypot(group.x - x, group.z - z) < 25)
        )
          continue;
      } else if (tries < 260) {
        const bearing = R() * TAU,
          off = tries < 180 ? ring * Math.sqrt(lerp(0.06, 0.8, R())) : (ring + 25) * Math.sqrt(R());
        x = midX + Math.cos(bearing) * off;
        z = midZ + Math.sin(bearing) * off;
        if (Math.abs(x) > lim || Math.abs(z) > lim) continue;
      } else {
        x = (R() - 0.5) * lim * 2;
        z = (R() - 0.5) * lim * 2;
      }
      const height = hAt(W, x, z) - SEA,
        normal = normalAt(W, x, z);
      const ok =
        hab === 'meadow'
          ? height > 1.2 && height < W.treeline + 20 && normal[1] > 0.96 && open(x, z)
          : hab === 'wood'
            ? height > 1.5 && height < W.treeline && normal[1] > 0.95
            : hab === 'crag'
              ? height > 16 && normal[1] > 0.78 && normal[1] < 0.95
              : hab === 'pasture' /* the grass between the crags, never the floor of the valley */
                ? height > 10 && height < W.treeline + 60 && normal[1] > 0.93
                : hab === 'shore'
                  ? height > 0.5 && height < 2.6 && normal[1] > 0.97
                  : hab === 'bank' /* where the trees by the water stand, flooded or not (greatriver.js) */
                    ? height + W.flood > 1 && height + W.flood < 6
                  : hab === 'shallows'
                    ? !W.ice && height < -0.12 && height > -0.55
                    : hab === 'pool' /* still water by the way the eye goes: an alligator's */
                      ? height < -0.32 && height > -4 && fromLoop(x, z) < 38
                    : hab === 'water'
                      ? height < -Math.max(1.1, W.ice + 0.7) && height > -9 && Math.hypot(x, z) < 200
                      : hab === 'channel'
                        ? height < -3.4
                        : hab === 'sea'
                          ? height < -9 && toSea(x, z)
                          : false;
      if (ok && (!def || fed(def, hab, x, z, radius))) return [x, z];
    }
    return null;
  };
  const has = {},
    can = hab =>
      hab === 'sea'
        ? !!toSea
        : hab in has
          ? has[hab]
          : (has[hab] =
              !!find(hab)); /* the sea may lie just off the map, and its birds come over the land all the same */
  const gone =
    (region.season[W.season] || {}).away ||
    []; /* the kinds that are away this season: birds that have flown, animals asleep, whales in other seas */
  const here = key => {
      const def = FAUNA[key];
      return (
        !def.laid && (!def.lands || def.lands.includes(W.layout)) && (!def.when || def.when.includes(W.season)) &&
          !gone.includes(key) && !hidden(W, def) &&
        atHeight(region, W.layout, key) && !(scene && scene.cast.includes(key))
      );
    },
    /* cranes on their way: passages, below */
    passing = key => FAUNA[key].passing && !resting(W, FAUNA[key]);
  /* the groups of one kind, laid by these dice. close: small life, laid by the loop of the eye, as the animals of the shore
     are: a partridge more than 30 m off is a speck of 8 px. Of some places the first that is near enough for its size, or
     else the nearest; not where another group stands. A flock has the middle of its round inside the loop, so that it
     comes by */
  const settle = (key, R, close = false) => {
    const awake = asThere(key, W),
      def = asNow(W, awake),
      rest = resting(W, awake),
      kind = {key, def: def},
      air = IN_THE_AIR[def.form];
    if (awake.needs && !can(awake.needs)) return;
    /* a kind of which hardly any are left (seldom: the share of its worlds that have it), and then a single group */
    if (def.seldom && mkRng(W.seed * 131 + 7)() > def.seldom) return;
    /* cranes that fly by day and cranes that stand are the same birds on their roost */
    if (rest && def.form === 'wader' && W.fauna.some(other => other.def.latin === def.latin)) return;
    const walks = def.form === 'quad',
      thin = walks ? lean : 0,
      groupCount = def.seldom
        ? 1
        : (def.groups ? draw(R, def.groups) : 1) + Math.round(draw(R, more(def)) * (1 - 0.8 * thin)),
      big = (def.size || def.span || 1) >= 1.8,
      spread = Math.min(80, ring * 0.7),
      crowding = W.under ? crowd(def) : 1;
    let placed = 0,
      mine = 0;
    /* no kind takes more than a quarter of what a world may hold: the kinds that come after it have their share */
    for (
      let made = 0;
      made < groupCount && animals < most && mine < Math.min(most * 0.25, few(def) * (1 - 0.5 * thin));
      made++
    ) {
      const n = Math.max(
        1,
        Math.round(
          (def.n[0] + Math.floor(Math.pow(R(), big ? 1.5 : 1) * (def.n[1] - def.n[0] + 1))) *
            crowding *
            (def.size >= 0.7 ? 1 - 0.3 * thin : 1)
        )
      );
      if (air) {
        animals += n;
        mine += n;
        const phase = R() * TAU;
        let radius = def.rad
            ? lerp(def.rad[0], def.rad[1], R())
            : def.form === 'soar'
              ? lerp(30, 70, R())
              : lerp(90, 190, R()),
          cx = midX + (R() - 0.5) * 2 * spread,
          cz = midZ + (R() - 0.5) * 2 * spread;
        if (close && !def.rad) {
          const [trackX, trackZ] = trackAt(W, R() * TAU),
            inward = lerp(0.35, 0.8, R());
          radius = lerp(70, 120, R());
          cx = lerp(midX, trackX, inward);
          cz = lerp(midZ, trackZ, inward);
        }
        /* under water: what hangs over one place, or sails round one, has that place on the loop of the eye or a little
           inside it, where it looks; a school that travels goes round the middle on a loop as wide as the eye's, and
           crosses its way again and again */
        if (W.under) {
          const [trackX, trackZ, trackRadius] = trackAt(W, R() * TAU),
            share = 1 + lerp(-18, 6, R()) / trackRadius,
            roll1 = R(),
            roll2 = R(),
            roll3 = R();
          if (def.hover || def.form !== 'school') {
            cx = midX + (trackX - midX) * share;
            cz = midZ + (trackZ - midZ) * share;
          } else if (def.rad[1] <= 120) {
            cx = midX + (roll1 - 0.5) * 24;
            cz = midZ + (roll2 - 0.5) * 24;
            radius = W.ring * lerp(0.78, 1.02, roll3);
          }
        }
        groups.push({
          species: kind, n, air: true, cx, cz, rad: radius, ph: phase,
          alt: def.alt ? lerp(def.alt[0], def.alt[1], R()) : lerp(18, 40, R()), dir: R() < 0.5 ? 1 : -1, r: R(),
          ...(rest ? {rest} : {})
        });
        placed++;
        if (def.quarters) overOpen(W, groups.at(-1));
        continue;
      }
      /* of some places the one furthest from the other sort; a group that finds none clear of it is not there */
      const clear = def.hunt ? 80 : 60,
        nearEnough = 14 + 30 * def.size;
      let place = null,
        far = -1,
        nearest = 1e9;
      for (let tries = 0; tries < 16; tries++) {
        const found = find(def.hab, null, 0, R) || (def.hab === 'crag' ? find('pasture', null, 0, R) : null);
        if (!found) break;
        const off = walks ? apart(found[0], found[1], !!def.hunt) : 1e9;
        if (close) {
          const taken = groups.some(
              group => !group.air && Math.hypot(group.x - found[0], group.z - found[1]) < group.rad + 10
            ),
            away = fromLoop(found[0], found[1]) + (taken ? 60 : 0);
          if (off < clear || away >= nearest) continue;
          nearest = away;
          far = off;
          place = found;
          if (away < nearEnough) break;
          continue;
        }
        if (off > far) {
          far = off;
          place = found;
        }
        if (off > 80) break;
      }
      if (!place || far < clear) break;
      animals += n;
      mine += n;
      /* then where its food is, if there is such a place near by (NEAR), no further from the loop of the eye than it
         stood, not on another group of its kind, and no nearer the other sort: found with dice of their own (foodDice),
         so that how many there are and the rest of the world stay as they were */
      const radius = Math.max(5, Math.sqrt(n) * 4.45 * (def.spread || 1)),
        near = [place[0], place[1], NEAR, fromLoop(place[0], place[1]) + 15, kind];
      if (!fed(def, def.hab, place[0], place[1], radius))
        for (const times of [1, 2]) {
          let better = null,
            betterFar = -1;
          near[2] = NEAR * times; /* and if there is none, a little further */
          for (let tries = 0; tries < 16; tries++) {
            const found =
              find(def.hab, def, radius, foodDice, near) ||
              (def.hab === 'crag' ? find('pasture', def, radius, foodDice, near) : null);
            if (!found) break;
            const off = walks ? apart(found[0], found[1], !!def.hunt) : 1e9;
            if (off > betterFar) {
              betterFar = off;
              better = found;
            }
            if (off > 80) break;
          }
          if (better && betterFar >= Math.min(far, 80)) {
            place = better;
            break;
          }
        }
      /* not on top of another herd of its kind: to a place clear of it, near by, further off, or anywhere; a herd that
         finds none is not there */
      if (walks) {
        const clash = (x, z) =>
          groups.some(
            group =>
              !group.air &&
              group.species === kind &&
              Math.hypot(group.x - x, group.z - z) < group.rad + radius * 1.25 + 3
          );
        if (clash(place[0], place[1])) {
          let moved = null;
          for (let tries = 0; tries < 48 && !moved; tries++) {
            const found = find(
              def.hab,
              def,
              radius,
              foodDice,
              tries < 32
                ? [
                  place[0], place[1], NEAR * (tries < 16 ? 1 : 2),
                  fromLoop(place[0], place[1]) + (tries < 16 ? 15 : 40), kind
                ]
                : null
            );
            if (found && !clash(found[0], found[1]) && apart(found[0], found[1], !!def.hunt) >= Math.max(70, clear))
              moved = found;
          }
          if (!moved) {
            animals -= n;
            mine -= n;
            R();
            R();
            continue;
          }
          place = moved;
        }
      }
      groups.push({
        species: kind, n, x: place[0], z: place[1],
        rad: def.form === 'whale' ? 40 : Math.max(5, Math.sqrt(n) * lerp(3.4, 5.5, R()) * (def.spread || 1)), r: R(),
        ...(rest ? {rest} : {})
      });
      placed++;
    }
    if (placed) W.fauna.push(kind);
  };
  const kinds = some(R, region.fauna.filter(here), 999).filter(key => !passing(key)),
    want = draw(R, region.faunaN);
  /* the animal a region is known for comes first, by dice of its own, so that it has a place (star, of its region) */
  if (region.star && !scene && here(region.star)) settle(region.star, mkRng(W.seed * 5381 + 77), true);
  for (const key of kinds) {
    if (W.fauna.length >= want) break;
    if (key !== region.star) settle(key, R);
  }
  /* THE SMALL LIFE BESIDES (the owner, 2026-12-23: the land had far less in it than the sea). After the rest and by dice of
     their own, so that the herds, the hunters and the great birds are as many as they were, and stand where they stood:
     kinds that the region has for this alone (smallLife), and the small ones of its fauna that were not drawn. Fewer
     where little grows. Not at a spectacle, where the picture is another's */
  if (region.smallLife && !scene) {
    const smallDice = mkRng(W.seed * 7879 + 43),
      others = [...new Set([...region.smallLife, ...region.fauna.filter(key => isSmall(FAUNA[key]))])].filter(here),
      wantSmall = Math.round(draw(smallDice, region.smallN) * (1 - 0.3 * lean)),
      before = W.fauna.length;
    for (const key of some(smallDice, others, 999)) {
      if (W.fauna.length >= before + wantSmall) break;
      if (!passing(key) && !W.fauna.some(kind => kind.def.latin === FAUNA[key].latin)) settle(key, smallDice, true);
    }
  }
  /* the kinds of a spectacle: in the list of who lives here, each with a group that holds none: where they are is the
     spectacle's own (swarm.js) */
  if (scene)
    for (const key of scene.cast) {
      const kind = {key, def: FAUNA[key]};
      W.fauna.push(kind);
      groups.push({
        species: kind, n: 0, air: true, cast: true, cx: scene.x, cz: scene.z, rad: 120, ph: 0, alt: 50, dir: 1, r: 0.5
      });
    }
  if (!W.under) {
    spreadOut(W, groups);
    onLand(W, groups, find, apart);
  }
  /* who goes over on its way elsewhere (passage.js): the lines are laid once the wind is known (makeWorld) */
  W.passers = passers(W, groups, key => gone.includes(key) || hidden(W, FAUNA[key]));
  if (bedded(W)) {
    offTheReef(W, groups);
    reefLife(W, groups);
  }
}
/* THE GREAT WHALES keep off the reef. A humpback comes to such islands to calve, and rests close by, but in the deep
   water past the edge of the shelf: in four to seven metres over the corals, where its round used to take it, it could
   not dive (the owner, 2026-12-21: "are humpback whales really swimming in shallow coral reefs?"). So its round is laid
   where the sea is WHALE_DEPTH deep or more all along it, as near the way of the eye as there is such water; where there
   is none, there are no whales. The dolphins stay: spinners do rest in a lagoon by day. Reckoned, no dice */
export const WHALE_DEPTH = 16;
function offTheReef(W, groups) {
  const loop = [];
  for (let i = 0; i < 90; i++) loop.push(trackAt(W, (i / 90) * TAU));
  const deepRound = (x, z) => {
    for (const radius of [21, 28, 36])
      for (let k = 0; k < 20; k++)
        if (SEA - groundAt(W, x + Math.cos((k * TAU) / 20) * radius, z + Math.sin((k * TAU) / 20) * radius) < WHALE_DEPTH)
          return false;
    return true;
  };
  const places = [];
  for (let x = -230; x <= 230; x += 10)
    for (let z = -230; z <= 230; z += 10)
      if (SEA - groundAt(W, x, z) >= WHALE_DEPTH && deepRound(x, z)) {
        let near = 1e9;
        for (const at of loop) near = Math.min(near, Math.hypot(at[0] - x, at[1] - z));
        places.push([x, z, near]);
      }
  places.sort((a, b) => a[2] - b[2] || a[0] - b[0] || a[1] - b[1]);
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i];
    if (group.species.def.form !== 'whale') continue;
    if (places.length) [group.x, group.z] = places[0];
    else {
      groups.splice(i, 1);
      if (!groups.some(other => other.species === group.species)) W.fauna = W.fauna.filter(kind => kind !== group.species);
    }
  }
}
/* WHO LIVES ON THE SHORE (shore.js): crabs, mudskippers, sanderlings. By dice of their own and after all the rest, so
   that the land, the other animals and the eye's loop are what the seed gave without them. They are small, so each
   group lies as near the loop of the eye as its kind of shore comes, and sooner where the eye comes down low (dips);
   never two on one place, nor under trees. A kind of the sea's shore stands only where the ground goes down to the
   open sea (toSea); the Sundarbans are a forest in the tide, and there any water's edge will do. others: groups that are
   there already, whose places are taken */
const SHORE = {step: 3, apart: 9, down: [6, 14, 26, 45, 70, 100], near: 26};
function shoreLife(W, groups, others = []) {
  const kinds = W.under || W.scene || W.ice ? null : W.biomeDef.shore;
  if (!kinds) return;
  const R = mkRng(W.seed * 6967 + 11),
    tidal = W.biome === 'mangrove',
    /* a bed of reeds would hide them: the same sum as in flora.js (sow), with a margin */
    reeds = (x, z) => fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > (W.reedy || 0.52) - 0.02,
    reach = Math.max(W.reach, W.ring * 1.36) - 12,
    lim = MAP * 0.45,
    loop = [],
    places = [];
  if (!tidal && !W.toSea) return;
  for (let i = 0; i < 90; i++) {
    const angle = (i / 90) * TAU;
    loop.push([...trackAt(W, angle), dipAt(W, angle)]);
  }
  for (let x = -lim; x <= lim; x += SHORE.step)
    for (let z = -lim; z <= lim; z += SHORE.step) {
      const height = hAt(W, x, z) - SEA;
      if (height < 0.03 || height > 1.3 || Math.hypot(x - W.mid[0], z - W.mid[1]) > reach || reeds(x, z)) continue;
      const normal = normalAt(W, x, z),
        slope = Math.hypot(normal[0], normal[2]);
      if (slope < 0.003 || slope > 0.3) continue;
      const downhill = off => [x + (normal[0] / slope) * off, z + (normal[2] / slope) * off];
      if (!SHORE.down.slice(0, 3).some(off => groundAt(W, ...downhill(off)) < SEA - 0.1)) continue;
      if (!tidal && !SHORE.down.some(off => W.toSea(...downhill(off)))) continue;
      let nearest = 1e9;
      for (const [trackX, trackZ, , dip] of loop)
        nearest = Math.min(nearest, Math.abs(Math.hypot(trackX - x, trackZ - z) - SHORE.near * 0.5) - 25 * dip);
      places.push({x, z, height, slope, nearest});
    }
  const taken = others.filter(group => group.species.def.band).map(group => [group.x, group.z]);
  for (const [key, seasons] of kinds) {
    if (seasons && !seasons.includes(W.season)) continue;
    const def = FAUNA[key];
    if (hidden(W, def)) continue;
    const kind = {key, def},
      fit = places
        .filter(place => place.height >= def.at[0] && place.height <= def.at[1] && place.slope <= (def.flat || 0.3))
        /* a crab of the rock (rock) keeps to the lava */
        .filter(place => !def.rock || (W.lava && W.lava.at(place.x, place.z) > 0.8))
        .map(place => ({...place, score: place.nearest + 24 * R()}))
        .sort((a, b) => a.score - b.score);
    let wanted = draw(R, def.groups),
      placed = 0;
    for (const {x, z} of fit) {
      if (placed >= wanted) break;
      if (taken.some(other => Math.hypot(other[0] - x, other[1] - z) < SHORE.apart + def.rad)) continue;
      if (browseAt(W, x, z, (tidal ? 0.6 : 1) * def.rad + 1)) continue;
      if ([0, 1, 2, 3].some(k => reeds(x + Math.cos(k * 1.571) * def.rad, z + Math.sin(k * 1.571) * def.rad))) continue;
      const n = draw(R, def.n);
      groups.push({species: kind, n, x, z, rad: def.rad * Math.sqrt(n / def.n[1]), r: R(), rest: resting(W, def)});
      taken.push([x, z]);
      placed++;
    }
    if (placed) W.fauna.push(kind);
  }
}
/* WHAT SWIMS OVER A REEF ROUND THE LAND (W.reef), seen from above: some of the reef's kinds, by dice of their own, so
   that the animals of the land stay as the seed had them. Each group keeps to one stretch of water, between the middle
   of the land and the loop of the eye, where it looks: the small fish that hover over a patch of corals, a few larger
   ones that go round over it, and the turtles and rays in the open water beside it. A place serves when the water is
   deep enough for the kind there and all round as far as it goes (room): no fish may come up through the sand of the
   shallows. They swim as they do in a world under water (fishes.js, gliders.js), with the surface of the sea over
   them. MOST_ON_REEF: no more of them than can be painted with ease beside the land */
const MOST_ON_REEF = 1500,
  NEAR_THE_SURFACE = 60;
/* is the water at a place as deep as that, there and all round as far as the radius and a little beyond? Under ice
   (icecoast.js) it is the water between the ice and the bed that counts: a seal whose round led under a floe in the
   shallows had the ice pressing it down into the bed. floe: one that is not yet laid, to ask what it would leave */
function roomAt(W, x, z, radius, depth, floe) {
  const tooShallow = (atX, atZ) =>
    groundAt(W, atX, atZ) > SEA - depth - Math.max(iceOver(W, atX, atZ), floe ? lidOf([floe], atX, atZ) : 0);
  if (tooShallow(x, z)) return false;
  for (const ring of [0.55, 1.1])
    for (let k = 0; k < 8; k++) {
      const bearing = (k * TAU) / 8;
      if (tooShallow(x + Math.cos(bearing) * radius * ring, z + Math.sin(bearing) * radius * ring)) return false;
    }
  return true;
}
/* what one of the reef asks of the water: [how far round its place, how deep]. A ray or a turtle goes far, and is asked
   only about its middle */
const waterFor = (def, radius) => {
  const size = def.size || def.span || 1;
  return def.form === 'glide' ? [6, 4.5 + size * 0.3] : [radius, 2.6 + size * 0.7];
};
/* would a group of the reef keep that with one more floe over it (openWay in icecoast.js)? */
export function stillRoom(W, group, floe) {
  const [radius, depth] = waterFor(group.species.def, group.rad);
  if (Math.hypot(group.cx - floe.x, group.cz - floe.z) > radius * 1.1 + floe.r + 4) return true;
  return roomAt(W, group.cx, group.cz, radius, depth, floe);
}
function reefLife(W, groups) {
  const R = mkRng(W.seed * 4409 + 31),
    region = W.reef.sea,
    deepest = region.depth[1] + 1.5 /* the fish keep to where the corals are: deeper down none is seen from the air */,
    lim = MAP * 0.44;
  const shown = keys => keys.filter(key => !hidden(W, FAUNA[key])),
    kinds = [
      ...some(R, shown(region.fauna), draw(R, region.faunaN)), ...some(R, shown(region.shoals), draw(R, region.shoalN))
    ];
  let swimmers = 0;
  for (const key of kinds) {
    const def = asNow(W, FAUNA[key]),
      rest = resting(W, FAUNA[key]),
      kind = {key, def},
      size = def.size || def.span || 1,
      glides = def.form === 'glide',
      groupCount = def.groups ? draw(R, def.groups) : 1;
    let placed = 0;
    for (let made = 0; made < groupCount; made++) {
      const n = def.n[0] + Math.floor(R() * (def.n[1] - def.n[0] + 1)),
        radius = def.hover ? lerp(def.rad[0], def.rad[1], R()) : glides ? lerp(26, 44, R()) : lerp(8, 16, R()),
        /* the large ones pass close under the surface, whatever the depth of the bed (NEAR_THE_SURFACE: higher over
           it than any water here is deep, and the surface holds them down): there the eye sees them from the air */
        alt = lerp(def.alt[0], def.alt[1], R()) + (def.hover || size < 1 ? 0 : NEAR_THE_SURFACE),
        phase = R() * TAU,
        dir = R() < 0.5 ? 1 : -1,
        luck = R(),
        [round, depth] = waterFor(def, radius);
      let place = null;
      /* first where the eye looks from near by: inside its loop and a little outside it; then anywhere */
      for (let tries = 0; tries < 400 && !place; tries++) {
        const [trackX, trackZ] = trackAt(W, R() * TAU),
          share = lerp(0.3, 1.25, R()),
          spread = tries < 260 ? 30 : 2 * lim,
          x = (tries < 260 ? W.mid[0] + (trackX - W.mid[0]) * share : 0) + (R() - 0.5) * spread,
          z = (tries < 260 ? W.mid[1] + (trackZ - W.mid[1]) * share : 0) + (R() - 0.5) * spread;
        if (Math.abs(x) > lim || Math.abs(z) > lim) continue;
        if (!roomAt(W, x, z, round, depth)) continue;
        if (!glides && groundAt(W, x, z) < SEA - deepest) continue;
        if (!glides && coralAt(W, x, z, radius + 4) < 4) continue;
        if (groups.some(group => group.reef && Math.hypot(group.cx - x, group.cz - z) < (glides ? 30 : 14))) continue;
        place = [x, z];
      }
      if (!place || swimmers + n > MOST_ON_REEF) break;
      swimmers += n;
      groups.push({
        species: kind, n, air: true, reef: true, cx: place[0], cz: place[1], rad: radius, ph: phase, alt, dir, r: luck,
        ...(rest ? {rest} : {})
      });
      placed++;
    }
    if (placed) W.fauna.push(kind);
  }
}
/* THE ROOST OF A MURMURATION, and where the eye stands to see it (dice of their own). The bed: the place near the
   middle of the marsh with the most reed about it. The eye: on a small loop some way off, with water between it and the
   bed for the cloud to lie in and no wood in the way; it looks at the bed, and the sun goes down behind that (skyOf).
   W.scene: x, z, y the bed and the height of its reed tops; ux, uz the way from the eye to the bed; at where the other
   animals live; n how many starlings; way: how the cloud wanders over the bed (across the view, along it, up: two
   swings each, and where each stands in its swing); cy how long one flock takes from coming in to being down, far from
   which side the first comes, len how long the cloud is; hunts: when in such a round the falcon goes at it. swarm.js
   has what they mean */
function roost(W) {
  const sceneDice = mkRng(W.seed * 5273 + 43),
    region = W.biomeDef,
    reed = (x, z) => {
      const height = groundAt(W, x, z) - SEA;
      return height > -0.4 && height < 0.9 && fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) > W.reedy ? 1 : 0;
    };
  let bedX = 0,
    bedZ = 0,
    best = -1;
  for (let i = 0; i < 80; i++) {
    const x = (sceneDice() - 0.5) * 110,
      z = (sceneDice() - 0.5) * 110;
    let reeds = 4 * reed(x, z);
    for (let k = 0; k < 24; k++) {
      const bearing = (k * TAU) / 12,
        off = k < 12 ? 14 : 30;
      reeds += reed(x + Math.cos(bearing) * off, z + Math.sin(bearing) * off);
    }
    if (reeds > best) {
      best = reeds;
      bedX = x;
      bedZ = z;
    }
  }
  const distance = lerp(165, 188, sceneDice()),
    firstBearing = sceneDice() * TAU,
    trees = W.plants.filter(plant => W.flora[plant.species].def.h[1] >= 4),
    wood = (x, z) =>
      groundAt(W, x, z) > SEA + 0.9 ? smooth(region.woodAt - 0.05, region.woodAt + 0.08, woodAt(W, x, z)) : 0;
  let eyeBearing = firstBearing,
    bestScore = -1e9;
  for (let i = 0; i < 24; i++) {
    const bearing = firstBearing + (i * TAU) / 24,
      atX = bedX + Math.cos(bearing) * distance,
      atZ = bedZ + Math.sin(bearing) * distance;
    if (Math.abs(atX) > 198 || Math.abs(atZ) > 198) continue;
    let wet = 0,
      woods = 0;
    for (let k = 1; k <= 12; k++) {
      const t = k / 13,
        x = lerp(atX, bedX, t),
        z = lerp(atZ, bedZ, t);
      wet += groundAt(W, x, z) < SEA - 0.1 ? 1 / 12 : 0;
      woods += wood(x, z) / 12;
    }
    for (let k = 0; k < 8; k++) {
      const bearing = (k * TAU) / 8;
      woods += wood(atX + Math.cos(bearing) * 32, atZ + Math.sin(bearing) * 32) / 8;
    }
    let nearTrees = 0;
    for (const tree of trees) {
      const dx = tree.x - atX,
        dz = tree.z - atZ,
        off = Math.hypot(dx, dz);
      if (off < 90 && (dx * (bedX - atX) + dz * (bedZ - atZ)) / (off * distance) > 0.3) nearTrees += 0.12;
      if (off < 45) nearTrees += 0.05;
    }
    const score = -Math.abs(wet - 0.5) - 2.5 * woods - nearTrees - (groundAt(W, atX, atZ) < SEA - 1.5 ? 0.3 : 0);
    if (score > bestScore) {
      bestScore = score;
      eyeBearing = bearing;
    }
  }
  const eyeX = bedX + Math.cos(eyeBearing) * distance,
    eyeZ = bedZ + Math.sin(eyeBearing) * distance;
  W.mid = [eyeX, eyeZ];
  W.ring = lerp(30, 40, sceneDice());
  W.scene = {
    kind: W.scene.kind,
    cast: W.scene.cast,
    x: bedX,
    z: bedZ,
    y: Math.max(groundAt(W, bedX, bedZ), SEA) + 2,
    ux: -Math.cos(eyeBearing),
    uz: -Math.sin(eyeBearing),
    at: [lerp(eyeX, bedX, 0.4), lerp(eyeZ, bedZ, 0.4)],
    n: Math.round(lerp(80000, 100000, sceneDice())),
    way: [
      lerp(48, 58, sceneDice()), lerp(20, 26, sceneDice()), lerp(30, 38, sceneDice()), lerp(16, 22, sceneDice()),
      lerp(44, 52, sceneDice()), lerp(14, 19, sceneDice()), lerp(6, 9, sceneDice()), sceneDice() * TAU,
      sceneDice() * TAU, sceneDice() * TAU, sceneDice() * TAU, sceneDice() * TAU
    ],
    cy: lerp(330, 390, sceneDice()),
    far: sceneDice() * TAU,
    len: lerp(135, 170, sceneDice()),
    hunts: [lerp(0.15, 0.38, sceneDice()), lerp(0.62, 0.85, sceneDice())]
  };
}
/* GEESE AND SWANS ON THE LAND, with dice of their own. Some of the swans and the Egyptian geese stand on the grass by
   the water instead of swimming; and a flock in a V may have a place on its way where it comes down to graze for some
   minutes and goes up again (g.land: at, how far along its way that is, in metres from where it starts; every: how far
   it flies between two such stops; stay: how many seconds it stays; fliers.js follows it) */
function onLand(W, G, find, apart) {
  const landDice = mkRng(W.seed * 7393 + 51),
    region = W.biomeDef,
    many = {},
    wood = (x, z) => woodAt(W, x, z) > region.woodAt - 0.02 && region.cover > 0.6;
  const grassy = (x, z, r) => {
    let sum = 0;
    for (let k = 0; k < 7; k++) {
      const bearing = (k * TAU) / 6,
        off = k < 6 ? r : 0;
      sum += grownAt(W, x + Math.cos(bearing) * off, z + Math.sin(bearing) * off);
    }
    return sum / 7;
  };
  for (const group of G) if (!group.air) many[group.species.key] = (many[group.species.key] || 0) + 1;
  for (const group of G) {
    const def = group.species.def,
      onFoot = ashore(def),
      roll = landDice();
    if (!onFoot) continue;
    if (def.form === 'swim') {
      if (roll > (def.size < 1 ? 0.6 : many[group.species.key] > 1 ? 0.45 : 0.25)) continue;
      const radius = Math.max(4, Math.sqrt(group.n) * 3);
      for (let tries = 0; tries < 24; tries++) {
        const found = find('meadow', null, radius, landDice, [group.x, group.z, 75, 1e9, null]);
        if (!found) break;
        if (
          hAt(W, found[0], found[1]) > SEA + 6 ||
          wood(found[0], found[1]) ||
          grassy(found[0], found[1], radius) < 0.6 ||
          browseAt(W, found[0], found[1], radius) > 1 ||
          apart(found[0], found[1], true) < 15
        )
          continue;
        group.species = {key: group.species.key, def: onFoot};
        group.x = found[0];
        group.z = found[1];
        group.rad = radius;
        group.ashore = true;
        delete group.bank;
        break;
      }
    } else if (def.form === 'flock' && def.vee && !W.snow) {
      let best = null,
        bestScore = -1e9;
      const length = group.rad * TAU,
        midX = group.cx,
        midZ = group.cz,
        shifts = [[0, 0]];
      for (let i = 0; i < 7; i++) {
        const bearing = landDice() * TAU,
          off = 20 + 35 * landDice();
        shifts.push([Math.cos(bearing) * off, Math.sin(bearing) * off]);
      }
      /* its whole loop may lie a little to one side, if it finds such a place then */
      const width = Math.sqrt(group.n) * def.span * 1.2;
      for (let i = 0; i < 72 * shifts.length; i++) {
        const angle = (i / 72) * TAU,
          [shiftX, shiftZ] = shifts[(i / 72) | 0],
          onLoop = along => {
            const turned = angle + along / group.rad,
              radius =
                group.rad * (1 + 0.12 * Math.sin(turned * 2 + group.r * 6) + 0.05 * Math.cos(turned * 3 + group.r * 9));
            return [midX + shiftX + Math.cos(turned) * radius, midZ + shiftZ + Math.sin(turned) * radius];
          };
        /* the ground under the whole flock as it stands, behind its leader, and no trees where it comes in low and goes
           out low */
        let ok = true,
          sum = 0;
        for (let j = 0; j <= 4 && ok; j++) {
          const place = onLoop(((-group.dir * j) / 4) * group.n * 0.5 * def.span * 1.5),
            height = groundAt(W, place[0], place[1]) - SEA;
          if (height < 1.2) {
            ok = false;
            break;
          }
          const grass = grassy(place[0], place[1], width * 0.5);
          sum += grass;
          if (
            height < 1.2 ||
            grass < 0.45 ||
            normalAt(W, place[0], place[1])[1] < 0.965 ||
            browseAt(W, place[0], place[1], width * 0.5 + 5)
          )
            ok = false;
        }
        for (const j of [-38, -22, 22, 38])
          if (ok) {
            const place = onLoop(group.dir * j);
            if (browseAt(W, place[0], place[1], 5)) ok = false;
          }
        if (!ok) continue;
        const stop = onLoop(0);
        if (
          Math.abs(stop[0]) > MAP * 0.44 ||
          Math.abs(stop[1]) > MAP * 0.44 ||
          G.some(
            other =>
              !other.air &&
              Math.hypot(other.x - stop[0], other.z - stop[1]) < (other.species.def.hunt ? 60 : other.rad + 12)
          )
        )
          continue;
        const [fromMidX, fromMidZ] = [stop[0] - W.mid[0], stop[1] - W.mid[1]],
          score =
            sum * 0.3 - Math.abs(Math.hypot(fromMidX, fromMidZ) / W.ring - 0.7) * 2 - Math.hypot(shiftX, shiftZ) * 0.01;
        if (score > bestScore) {
          bestScore = score;
          best = [angle, shiftX, shiftZ];
        }
      }
      if (best !== null) {
        group.cx += best[1];
        group.cz += best[2];
        let at = group.dir * (best[0] - group.ph) * group.rad;
        at -= Math.floor(at / length) * length;
        while (at < 420) at += length;
        group.land = {at, every: length * Math.max(2, Math.round(2600 / length)), stay: lerp(150, 260, landDice())};
      }
    }
  }
}

/* WHERE A SCHOOL GOES. Round its own stretch of water on a loop (rounder than the loop a flock of birds flies), and on
   that loop it weaves: wide and slow for a fast fish, so that none is pulled round hard. way() gives the place on the
   loop at th and how it runs there (first and second change with th), into WAY_AT; weave() how it weaves, wideOf() how
   wide a school of n fish
   of size S is. It is here for the eye, which begins where a school will be in its picture (begin); fishes.js moves the
   fish along it */
export const WAY_AT = new Float64Array(6);
export function way(school, weaving, angle) {
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    radius = school.rad,
    angle2 = 2 * angle + school.r * 6,
    angle3 = 3 * angle + school.r * 9,
    sin2 = Math.sin(angle2),
    cos2 = Math.cos(angle2),
    sin3 = Math.sin(angle3),
    cos3 = Math.cos(angle3);
  const wobble = weaving.w,
    radiusX = radius * (1 + wobble * sin2),
    radiusZ = radius * (1 + wobble * cos3),
    weave1 = weaving.k1 * angle + weaving.p1,
    weave2 = weaving.k2 * angle + weaving.p2,
    sinWeave1 = Math.sin(weave1),
    cosWeave1 = Math.cos(weave1),
    sinWeave2 = Math.sin(weave2),
    cosWeave2 = Math.cos(weave2);
  WAY_AT[0] = school.cx + cos * radiusX + weaving.A * sinWeave1;
  WAY_AT[1] = school.cz + sin * radiusZ + weaving.A * 0.8 * cosWeave2;
  WAY_AT[2] = -sin * radiusX + cos * radius * 2 * wobble * cos2 + weaving.A * weaving.k1 * cosWeave1;
  WAY_AT[3] = cos * radiusZ - sin * radius * 3 * wobble * sin3 - weaving.A * 0.8 * weaving.k2 * sinWeave2;
  WAY_AT[4] =
    -cos * radiusX -
    4 * sin * radius * wobble * cos2 -
    cos * radius * 4 * wobble * sin2 -
    weaving.A * weaving.k1 * weaving.k1 * sinWeave1;
  WAY_AT[5] =
    -sin * radiusZ -
    6 * cos * radius * wobble * sin3 -
    sin * radius * 9 * wobble * cos3 -
    weaving.A * 0.8 * weaving.k2 * weaving.k2 * cosWeave2;
}
export const wideOf = (n, size) => (n > 2 ? Math.cbrt(n) * size * 1.2 + size * 0.5 : size * 0.4 * n);
export function weave(school, def, n) {
  const speed = def.speed || 1.5,
    wave = clamp(4 * Math.max((speed * speed) / 0.3, 4 * wideOf(n, def.size), 8 * def.size), 30, 300);
  return {
    w: 0.12 * Math.min(1, 2.2 / speed), A: 0.025 * wave, k1: (TAU * school.rad) / wave,
    k2: ((TAU * school.rad) / wave) * 0.63, p1: school.r * 11, p2: school.r * 17
  };
}

/* WHERE THE EYE BEGINS. Of the places along its own loop the one whose first half minute holds the most of the world:
   land and sky and some water, plants near by and further off, flowers on the ground, and above all the ground of a
   herd, a flock on the water or a school, near enough to be seen. The picture is reckoned with, not painted: where the
   eye is and looks (eyeAt), 16 by 9, through its own lens. No dice are thrown, so nothing else of the world hangs on
   it. STOPS: how many places are looked at, ten seconds apart, as the eye goes */
const STOPS = 78,
  LENS_HEIGHT = Math.tan((25 * TAU) / 360),
  LENS_WIDTH = (LENS_HEIGHT * 16) / 9;
/* what the picture at angle holds: worth, for all that stands still, and what is needed to reckon with a school that
   swims by */
const holds = (W, angle, sizes) => holdsAt(W, eyeAt(W, angle), sizes);
/* the same for an eye at any place: [x, z, height, look x, look z, look height] */
function holdsAt(W, [x, z, y, lookX, lookZ, lookY], sizes) {
  const dx = lookX - x,
    dz = lookZ - z,
    far = Math.hypot(dx, dz) || 1,
    aheadX = dx / far,
    aheadZ = dz / far,
    pitch = clamp(Math.atan2(lookY - y, far), -1.2, 0.9),
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    under = W.under;
  /* a place on the picture: across and up, from -1 to 1, and how far before the eye */
  const inPicture = (px, py, pz) => {
    const dx = px - x,
      dz = pz - z,
      ahead = dx * aheadX + dz * aheadZ,
      above = py - y,
      deep = ahead * cosPitch + above * sinPitch;
    return [
      (dz * aheadX - dx * aheadZ) / (deep * LENS_WIDTH), (above * cosPitch - ahead * sinPitch) / (deep * LENS_HEIGHT),
      deep
    ];
  };
  /* the land: seven lines of sight beside each other, each from near to far. What rises over all before it shows: land
     or water; what is left over them is sky */
  let water = 0,
    sky = 0,
    bare = 0,
    bloom = 0,
    low = 1,
    high = -1;
  for (let column = 0; column < 7; column++) {
    const side = (((column + 0.5) / 7) * 2 - 1) * LENS_WIDTH,
      wayX = aheadX * cosPitch - aheadZ * side,
      wayZ = aheadZ * cosPitch + aheadX * side,
      wayLength = Math.hypot(wayX, wayZ);
    let top = -1;
    for (let off = 10; off < (under ? 90 : 800) && top < 1; off *= 1.3) {
      const px = x + (wayX / wayLength) * off,
        pz = z + (wayZ / wayLength) * off,
        height = groundAt(W, px, pz),
        shown = inPicture(px, under ? height : Math.max(height, SEA), pz);
      if (shown[2] <= 0 || shown[1] <= top) continue;
      const gain = Math.min(shown[1], 1) - top;
      top += gain;
      if (height < SEA && !under) water += gain;
      else if (off < 80 && !under) {
        let flowers = 0;
        if (height > 1.3)
          for (const low of W.low)
            if (!low.def.floor && (low.def.where === 'field' || low.def.kind === 'cushion'))
              flowers = Math.max(flowers, smooth(0.52, 0.62, fieldAt(W, px, pz, low.k)));
        bloom += gain * flowers;
        if (height < 1.2) bare += gain;
      }
    }
    sky += 1 - top;
    low = Math.min(low, top);
    high = Math.max(high, top);
  }
  water /= 14;
  sky /= 14;
  bare /= 14;
  bloom /= 14;
  /* the plants: how much of the picture those near by take, how many stand further off, and whether one stands against
     the lens (a kelp is a stem, and does not) */
  const reach = under ? 60 : 170,
    nearBy = under ? 28 : 75,
    crownsNear = [];
  let near = 0,
    count = 0,
    further = 0,
    wall = 0,
    crowns = 0,
    tall = 0;
  for (let r = 0; r < REGION_COUNT; r++) {
    const plants = W.plantsIn[r];
    if (!plants.length) continue;
    const fromX = ((r % REGIONS) + 0.5) * REGION - AREA_HALF - x,
      fromZ = (((r / REGIONS) | 0) + 0.5) * REGION - AREA_HALF - z;
    if (fromX * fromX + fromZ * fromZ > (reach + 43) ** 2 || fromX * aheadX + fromZ * aheadZ < -43) continue;
    for (const plant of plants) {
      const dx = plant.x - x,
        dz = plant.z - z,
        ahead = dx * aheadX + dz * aheadZ;
      if (ahead < 1 || ahead > reach) continue;
      const aside = dz * aheadX - dx * aheadZ;
      if (Math.abs(aside) > ahead * 1.1 + 6) continue;
      const sizes3 = sizes[plant.species],
        height = plant.s > 0.5 ? lerp(sizes3[0], sizes3[1], Math.min(1, (plant.s - 0.5) * 1.6)) : sizes3[0],
        above = plant.y + height * 0.5 - y,
        deep = ahead * cosPitch + above * sinPitch;
      if (deep < 1) continue;
      const across = aside / (deep * LENS_WIDTH),
        up = (above * cosPitch - ahead * sinPitch) / (deep * LENS_HEIGHT),
        halfHeight = (height / (deep * LENS_HEIGHT)) * 0.5,
        halfWidth = ((height * sizes3[2]) / (deep * LENS_WIDTH)) * 0.5;
      if (Math.abs(across) > 1 + halfWidth || up - halfHeight > 1 || up + halfHeight < -1) continue;
      crownsNear.push([dx, dz, height * sizes3[2] * 0.5, plant.y, height]);
      /* big: the share of the picture that it takes */
      const big =
        ahead < nearBy
          ? ((Math.min(across + halfWidth, 1) - Math.max(across - halfWidth, -1)) *
              (Math.min(up + halfHeight, 1) - Math.max(up - halfHeight, -1))) /
            4
          : 0;
      if (!under || height < 5) {
        wall = Math.max(wall, big);
        crowns += big;
      }
      if (Math.abs(across) > 0.97) continue;
      if (ahead < nearBy) {
        near += Math.min(big, 0.02);
        count++;
        if (up + halfHeight > 0.1) tall++;
      } else further++;
    }
  }
  /* is the ground at (px, py, pz) in the picture, and does nothing stand before it */
  const sees = (px, py, pz) => {
    const shown = inPicture(px, py, pz);
    if (shown[2] < 5 || Math.abs(shown[0]) > 0.95 || Math.abs(shown[1]) > 0.95) return 0;
    const dx = px - x,
      dz = pz - z,
      d2 = dx * dx + dz * dz;
    for (let i = 2; i < 12; i++) {
      const t = i / 12;
      if (groundAt(W, x + dx * t, z + dz * t) > lerp(y, py, t)) return 0;
    }
    for (const [crownX, crownZ, radius, foot, height] of crownsNear) {
      const t = (crownX * dx + crownZ * dz) / d2;
      if (t < 0.03 || t > 0.97) continue;
      const rayY = lerp(y, py, t);
      if (
        rayY < foot + height &&
        rayY > foot + height * 0.25 &&
        Math.abs(crownX * dz - crownZ * dx) < radius * Math.sqrt(d2)
      )
        return 0;
    }
    return (
      ((smooth(1, 0.75, Math.abs(shown[0])) * smooth(1, 0.8, Math.abs(shown[1]))) / shown[2]) *
      (under ? Math.exp(-d2 * (W.att / 1.2) ** 2) : 1)
    );
  }; /* under water what is far is hidden by the water */
  let worth;
  if (under)
    worth =
      0.8 * Math.min(1, count / 4) +
      1.8 * smooth(0, 0.35, Math.sqrt(near)) +
      0.6 * smooth(4, 40, further) +
      0.5 * smooth(0, 3, tall) +
      0.5 * smooth(0.05, 0.3, high - low) -
      2.5 * smooth(0.6, 0.75, sky);
  else
    worth =
      0.8 * Math.min(1, count / 4) +
      1.1 * smooth(0, 0.09, near) +
      0.5 * smooth(5, 60, further) +
      0.7 * smooth(0, 0.12, bloom) +
      0.6 * smooth(0, 0.06, water) -
      2 * smooth(0.22, 0.5, water) -
      3 * smooth(0.42, 0.54, sky) -
      smooth(0.12, 0.35, bare) +
      0.4 * smooth(0.05, 0.4, high - low) -
      1.6 * smooth(0.2, 0.6, crowns);
  return {
    x, y, z, fx: aheadX, fz: aheadZ, worth, sees, some: count, water, sky,
    wall: under ? 0.6 * smooth(0.1, 0.3, wall) : smooth(0.05, 0.13, wall)
  };
}
/* how well a group shows there, 0 to 1: by how large one of it stands on the picture (less than half at some 10 px of
   768, in full from 35), or, of a crowd, the crowd */
const shows = (group, seen) => {
  const def = group.species.def,
    large = seen * (def.size || def.span || 1) * clamp(Math.sqrt(group.n) / 2.5, 1, 6);
  return 0.4 * smooth(0.0085, 0.014, large) + 0.6 * smooth(0.014, 0.045, large);
};
/* the way a flock on the wing (path in fliers.js, at the pace its kind flies; birds that wheel: the place they wheel
   about) or a school goes: where it is some seconds after the world opens */
const there = (group, seconds) => {
  const def = group.species.def;
  if (def.form === 'school') {
    way(group, weave(group, def, group.n), group.ph + (group.dir * seconds * (def.speed || 1.5)) / group.rad);
    return [WAY_AT[0], WAY_AT[1]];
  }
  const angle = group.ph + (group.dir * seconds * flightPace(def) * (def.swirl ? 0.2 : 1)) / group.rad,
    radius = group.rad * (1 + 0.12 * Math.sin(angle * 2 + group.r * 6) + 0.05 * Math.cos(angle * 3 + group.r * 9));
  return [group.cx + Math.cos(angle) * radius, group.cz + Math.sin(angle) * radius];
};
const COUNT = {
  whale: 0.2, dolphin: 0.5, glide: 0.5, soar: 0.22, flock: 0.22, school: 0.7
}; /* a whale is under water most of the time, a ray somewhere on its round, and birds in the sky are soon gone */
function begin(W) {
  const under = W.under,
    sizes = W.flora.map(kind => [kind.def.h[0], kind.def.h[1], kind.def.w || 0.3]),
    stops = [],
    dir = W.eye.dir,
    still = [],
    moving = [];
  for (const group of W.groups) {
    const def = group.species.def;
    (group.air && !def.hover && (def.form === 'school' || def.form === 'flock') ? moving : still).push(group);
  }
  const height = (group, x, z) => {
      const ground = groundAt(W, x, z);
      return under
        ? Math.min(ground + group.alt, W.surf - 2)
        : group.reef
          ? Math.min(ground + group.alt, SEA - 1.5)
          : group.air
          ? Math.max(ground, SEA) * 0.75 + group.alt
          : Math.max(ground, SEA) + group.species.def.size * 0.5;
    },
    unseen = (group, held, x, z) => {
      const count = group.species.def.hover ? 1 : COUNT[group.species.def.form] || 1;
      return 1 - count * 0.85 * shows(group, held.sees(x, height(group, x, z), z));
    };
  for (let i = 0; i < STOPS; i++) {
    const held = holds(W, ((dir * i) / STOPS) * TAU, sizes);
    held.none = held.down = 1;
    for (const group of still) {
      const hidden = unseen(group, held, group.air ? group.cx : group.x, group.air ? group.cz : group.z);
      held.none *= hidden;
      if (under || !group.air) held.down *= hidden;
    }
    stops.push(held);
  }
  /* what the eye passes close by on its way from one stop to the next, on the side it looks to: a crown as high as it
     goes, a kelp that would hang across the picture */
  for (let i = 0; i < STOPS; i++) {
    const here = stops[i],
      next = stops[(i + 1) % STOPS],
      vx = next.x - here.x,
      vz = next.z - here.z,
      length2 = vx * vx + vz * vz || 1,
      y = Math.min(here.y, next.y);
    for (let r = 0; r < REGION_COUNT; r++) {
      if (
        Math.abs(((r % REGIONS) + 0.5) * REGION - AREA_HALF - here.x) > REGION / 2 + 35 ||
        Math.abs((((r / REGIONS) | 0) + 0.5) * REGION - AREA_HALF - here.z) > REGION / 2 + 35
      )
        continue;
      for (const plant of W.plantsIn[r]) {
        const plantSize = sizes[plant.species];
        if (plantSize[1] < 5) continue;
        const t = clamp(((plant.x - here.x) * vx + (plant.z - here.z) * vz) / length2, 0, 1),
          px = plant.x - here.x - vx * t,
          pz = plant.z - here.z - vz * t,
          off = Math.hypot(px, pz);
        if (
          off < (under ? 7 : plantSize[1] * plantSize[2] * 0.5 + 9) &&
          plant.y + lerp(plantSize[0], plantSize[1], clamp((plant.s - 0.5) * 1.6, 0, 1)) > y - 3 &&
          px * lerp(here.fx, next.fx, t) + pz * lerp(here.fz, next.fz, t) > off * 0.5
        )
          here.wall = Math.max(here.wall, 0.5);
      }
    }
  }
  let best = -1e9;
  for (let i = 0; i < STOPS; i++) {
    let sum = 0;
    /* as the land is laid on, when the animals have come, and at half a minute */
    for (const [later, weight] of [[0, 0.2], [1, 0.5], [3, 0.3]]) {
      const held = stops[(i + later) % STOPS];
      let unseenAll = held.none,
        unseenDown = held.down;
      for (const group of moving) {
        const place = there(group, later * 10),
          hidden = unseen(group, held, place[0], place[1]);
        unseenAll *= hidden;
        if (under) unseenDown *= hidden;
      }
      sum += weight * (held.worth + 2.7 * (1 - unseenAll));
      /* and above all neither may be missing when the picture is first whole: plants near by, a group in view, and not
         only in the sky (unseenDown) */
      if (later === 1)
        sum +=
          1.2 * smooth(1, 5, held.some) +
          0.5 * smooth(0.05, 0.5, 1 - unseenAll) +
          1.2 * smooth(0.02, 0.25, 1 - unseenDown);
    }
    /* and at no moment of it a crown against the lens */
    let wall = 0;
    for (let k = 0; k < 4; k++) wall = Math.max(wall, stops[(i + k) % STOPS].wall);
    sum -= 2.5 * wall;
    if (sum > best) {
      best = sum;
      W.eye.start = i / STOPS;
    }
  }
  /* how large the largest animal on the ground or the water stands in view when the picture is first whole, as a share
     of the picture's height times 2 LENS_HEIGHT (.012: some 10 px of 768). Birds in the sky do not count: they are soon
     gone, and not always where they were reckoned */
  /* At night, when fewer are about to make up for it, a whale or a dolphin does not count either (it is under water most
     of the time), nor a ray or a turtle seen through the surface */
  const night = W.when.hour === 'night' && !under,
    unsure = {whale: 1, dolphin: 1, glide: 1, school: 1};
  const firstView = stops[(Math.round(W.eye.start * STOPS) + 1) % STOPS];
  let largest = 0;
  for (const group of W.groups) {
    const def = group.species.def,
      place = moving.includes(group)
        ? there(group, 10)
        : [group.air ? group.cx : group.x, group.air ? group.cz : group.z],
      large = firstView.sees(place[0], height(group, place[0], place[1]), place[1]) * (def.size || def.span || 1);
    if ((!group.air || under) && !(night && unsure[def.form])) largest = Math.max(largest, large);
  }
  /* and one that is only just large enough is not enough by moonlight */
  if (night) largest *= 0.75;
  W.eye.sought = night && largest < FIRST.under;
  first(W, largest, sizes);
  if (W.eye.sought && !W.eye.first) overhead(W, firstView);
  for (const group of W.groups) if (group.species.def.quarters) stoops(W, group);
}
/* how high the foremost stone of a boulder stands over the ground (boulder in flora.js) */
export const stoneTop = rock => rock.s * (0.6 + 0.4 * ((rock.r * 7.31) % 1));
const STUB_OWLS = /^(Tyto|Strix) /; /* a snowy owl hunts over open ground and sits on it, or on a stone */
const STONE_TOP = 0.88; /* its painted top, in shares of that */
/* THOSE THAT SIT IN A TREE (perched, in the line of a kind; proboscis.js): each troop gets a tree of its own, beside the
   way of the eye and rather where that goes low,
     with as little as may be standing before it; under its crown two or three
   boughs that go out to the side, seen from there, and on them the seats, all turned to the open. Where no tree will do
   there is no troop. By dice of its own, so that nothing else in a world changes */
function perches(W) {
  const taken = [],
    kinds = []; /* of what kind each of those troops is */
  W.groups = W.groups.filter(group => {
    if (!group.species.def.perched) return true;
    /* two troops at the most, along a river or a shore: far from the water there are none */
    if (taken.length > (W.biomeDef.troops || 2) - 1 || (!W.creek && W.layout !== 'coast')) return false;
    /* and of a kind that has a number of its own no more than that (troops, of the kind) */
    const most = group.species.def.troops;
    if (most && kinds.filter(kind => kind === group.species).length >= most) return false;
    const R = mkRng(W.seed * 4421 + 19 + taken.length),
      [nearest, furthest] = group.species.def.perched;
    let best = null,
      bestScore = -1e9;
    for (const plant of W.plants) {
      const {def} = W.flora[plant.species];
      if (def.small || def.form !== 'round' || def.h[1] < 14) continue;
      if (taken.some(own => Math.hypot(own.x - plant.x, own.z - plant.z) < 70)) continue;
      const [off, angle] = offLoop(W, plant.x, plant.z);
      if (off < nearest || off > furthest || R() < 0.4) continue;
      const tall = lerp(def.h[0], def.h[1], clamp((plant.s - 0.5) * 1.6, 0, 1));
      if (tall < 13) continue;
      const [eyeX, eyeZ] = trackAt(W, angle),
        /* some sit low over the water (low, of the kind); in a flooded forest all of it is counted from there */
        low = group.species.def.low,
        up = (low ? lerp(...low, R()) : clamp(tall * 0.4, 5.5, 12)) + (W.flood ? Math.max(0, SEA - plant.y) : 0);
      /* how many crowns lie across the line from the eye to the seats: from where it is nearest, and from a little before
         that and after it. The eye is a man's height or two over the water there */
      let before = 0;
      for (const aside of [-0.13, 0, 0.13]) {
        const [fromX, fromZ] = trackAt(W, angle + aside),
          fromY = Math.max(groundAt(W, fromX, fromZ), SEA) + 4,
          alongX = plant.x - fromX,
          alongZ = plant.z - fromZ,
          squared = alongX * alongX + alongZ * alongZ;
        for (const other of W.plants) {
          const t = ((other.x - fromX) * alongX + (other.z - fromZ) * alongZ) / squared;
          if (other === plant || t < 0.05 || t > 1.05) continue;
          const {h: size, w: across} = W.flora[other.species].def,
            gap = Math.hypot(fromX + alongX * t - other.x, fromZ + alongZ * t - other.z);
          if (gap > 3 + size[1] * across * 0.5) continue;
          const height = lerp(size[0], size[1], clamp((other.s - 0.5) * 1.6, 0, 1)),
            line = lerp(fromY, plant.y + up + 1, t) - other.y;
          if (line < height + 0.5 && line > height * 0.3 - 1.5) before++;
        }
      }
      const score = 2 * creekLow(W, angle) - 0.35 * before - Math.abs(off - 20) / 40 + 0.4 * R();
      if (score > bestScore) {
        bestScore = score;
        best = {plant, up, eyeX, eyeZ, thick: tall * 0.012 + 0.06};
      }
    }
    if (!best) return false;
    taken.push(best.plant);
    kinds.push(group.species);
    const {plant, up, eyeX, eyeZ, thick} = best,
      facing = Math.atan2(eyeZ - plant.z, eyeX - plant.x),
      perch = {boughs: [], seats: []};
    for (let b = 0; perch.seats.length < group.n && b < 4; b++) {
      const way = facing + (b % 2 ? -1 : 1) * lerp(0.95, 1.3, R()),
        long = lerp(3, 4.4, R()),
        foot = plant.y + up + b * lerp(1.1, 1.7, R()),
        wide = lerp(0.16, 0.21, R()),
        from = [plant.x + Math.cos(facing) * thick, foot, plant.z + Math.sin(facing) * thick],
        to = [plant.x + Math.cos(way) * long, foot + long * lerp(0.08, 0.2, R()), plant.z + Math.sin(way) * long];
      perch.boughs.push({from, to, wide, r: R()});
      /* the male sits by himself */
      const seats = b ? 3 : 1 + (R() < 0.5 ? 1 : 0);
      for (let k = 0; k < seats && perch.seats.length < group.n; k++) {
        const t = 0.34 + (0.58 * (k + lerp(0.35, 0.65, R()))) / seats,
          male = !perch.seats.length;
        perch.seats.push({
          x: lerp(from[0], to[0], t), z: lerp(from[2], to[2], t),
          y: lerp(from[1], to[1], t) - Math.sin(Math.PI * t) * wide * 0.7 + wide * 0.42,
          h: facing + (R() < 0.5 ? -1 : 1) * lerp(0.15, 1.75, R()), s: male ? 1 : lerp(0.74, 0.84, R()), male
        });
      }
    }
    Object.assign(group, {perch, x: plant.x, z: plant.z, n: perch.seats.length, rad: 5});
    return true;
  });
  W.fauna = W.fauna.filter(kind => !kind.def.perched || W.groups.some(group => group.species === kind));
}
/* WHERE A HUNTER THAT QUARTERS THE GROUND COMES DOWN (group.stoop; fliers.js follows it): it drops into the grass on what
   it heard or saw there, sits a while, and goes on. at, every: how far along its way, in metres, the first time and
   from one to the next; spots: the places in turn, a third of its round apart: x, z, and top, how high the stone is that
   it sits on, where one stands beside its way (0: on the ground). Each on dry and even land, clear of trees, and rather
   where little grows, or it is lost in the grass. By dice of its own, when its round has its place */
function stoops(W, group) {
  const R = mkRng(W.seed * 9133 + 7 + W.groups.indexOf(group)),
    pace = flightPace(group.species.def),
    round = TAU * group.rad,
    from = pace * lerp(26, 40, R());
  let best = null,
    bestScore = 0;
  /* an owl where trees grow has an old stub to sit on, the foot of a tree that broke long ago, at one of its places */
  const stubs = STUB_OWLS.test(group.species.def.latin) && W.plants.length > 300;
  for (let k = 0; k < 24; k++) {
    const at = from + (k * round) / 72,
      spots = [];
    let score = 0;
    for (let j = 0; j < 3; j++) {
      const [x, z] = there(group, (at + (j * round) / 3) / pace),
        heights = [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dz]) => groundAt(W, x + dx, z + dz)),
        low = Math.min(...heights);
      if (low < SEA + 0.25 || Math.max(...heights) - low > 1.6 || browseAt(W, x, z, 3)) continue;
      const stone =
        !stubs &&
        group.n === 1 &&
        W.boulders.find(rock => rock.s > 0.8 && rock.s < 2 && Math.hypot(rock.x - x, rock.z - z) < 9);
      spots.push(stone ? {j, x: stone.x, z: stone.z, top: stoneTop(stone) * STONE_TOP} : {j, x, z, top: 0});
      score += stone ? 1.8 : 1 + 0.6 * (1 - grownAt(W, x, z));
    }
    if (score > bestScore) {
      bestScore = score;
      best = {at, spots};
    }
  }
  if (!best) return;
  if (stubs) {
    /* the one the eye's way passes neither too near nor too far, the stub never in its way */
    const gaps = best.spots.map(({x, z}) => {
      let nearest = 1e9;
      for (let i = 0; i < 240; i++) {
        const [eyeX, eyeZ] = trackAt(W, (i / 240) * TAU);
        nearest = Math.min(nearest, Math.hypot(eyeX - x, eyeZ - z));
      }
      return nearest;
    });
    let chosen = -1;
    gaps.forEach((gap, i) => {
      const {x, z} = best.spots[i];
      if (gap > 14 && browseAt(W, x, z, 9) < 3 && (chosen < 0 || gap < gaps[chosen])) chosen = i;
    });
    if (chosen >= 0) {
      const spot = best.spots[chosen],
        tall = lerp(2.4, 3.8, R());
      W.stubs.push({x: spot.x, z: spot.z, tall, r: R()});
      spot.top = tall;
    }
  }
  /* all three places in turn, or, where not all are fit, the one that is, a round or two later again */
  const all = best.spots.length === 3,
    rounds = Math.max(1, Math.round((pace * 60) / round));
  group.stoop = {
    at: best.at + (all ? 0 : (best.spots[0].j * round) / 3),
    every: round * (rounds + (all ? 1 / 3 : 0)),
    stay: lerp(12, 24, R()),
    spots: all ? best.spots : [best.spots[0]]
  };
}
/* A NIGHT THAT BEGINS WITH NOBODY IN VIEW, on the loop or off it (a coral island, whose gulls are on their roost): one
   of the flocks that are out then goes over just as the picture is whole. Its round keeps its size and is laid so that
   it passes before the eye, no further from the middle of the world than such rounds are. Of many ways to lay it the
   one that keeps it longest in view, not too small. Reckoned, no dice */
function overhead(W, view) {
  let best = null,
    bestScore = 0;
  for (const group of W.groups) {
    const def = group.species.def;
    if (def.form !== 'flock' || !group.n || group.land) continue;
    const was = [group.cx, group.cz, group.ph],
      far = clamp(def.span / 0.022, 16, 60);
    for (let k = 0; k < 144; k++) {
      const off = far * [1, 0.75, 0.55][k % 3];
      group.ph = (k / 144) * TAU;
      group.cx = group.cz = 0;
      const [x, z] = there(group, 13);
      group.cx = view.x + view.fx * off - x;
      group.cz = view.z + view.fz * off - z;
      if (Math.hypot(group.cx - W.mid[0], group.cz - W.mid[1]) > Math.max(80, W.ring)) continue;
      let score = 0,
        crowns = 0;
      for (let second = 10; second <= 22; second += 2) {
        const place = there(group, second),
          height = Math.max(groundAt(W, place[0], place[1]), SEA) * (def.quarters ? 1 : 0.8) + group.alt;
        score += smooth(0.008, 0.016, view.sees(place[0], height, place[1]) * def.span) * (second < 15 ? 2 : 1);
      }
      /* one that flies low keeps clear of the trees, all the way round */
      for (let second = 0; def.quarters && second < 48; second += 2) {
        const place = there(group, second);
        crowns += Math.min(3, browseAt(W, place[0], place[1], 4));
      }
      if (score - crowns * 0.5 > bestScore) {
        bestScore = score - crowns * 0.5;
        best = [group, group.cx, group.cz, group.ph];
      }
    }
    [group.cx, group.cz, group.ph] = was;
  }
  if (best) [best[0].cx, best[0].cz, best[0].ph] = best.slice(1);
}
/* how high a coral stands at the most on a bed so deep: on the deeper shelf it leaves the water over it free, where the
   eye swims; in the shallows it grows to near the surface. The painting (flora.js) and the dive go by the same */
export const reefRoom = (W, depth) => Math.max(depth - diveOf(W).deep - 1.1, depth * 0.3);
/* UNDER THE SEA OF A REEF with a little land on it (W.reef). Once or twice on its loop the eye comes down through the
   surface where the shelf is deep enough, swims a minute over the corals and rises again: laid as the low passes
   over land are (W.eye.dip: how far down, and how high it is when all the way down), so that the eye follows it the
   same way. DIVE: how far under the surface it swims (deep), how far over the bed and over a coral it keeps at the
   least (floor, coral), how near the surface it may be driven by them at the most (top), how many such stretches a
   loop has (times), how many seconds it is down (stay) and takes to come down or to rise (ramp), and how far apart
   their middles are (apart). Reckoned, no dice; where the loop finds no such water it stays up */
export const DIVE = {deep: 2.6, floor: 1.6, coral: 1, top: 1.5, times: 2, stay: 44, ramp: 50, apart: 200};
const diveOf = W => ({...DIVE, ...(W.reef && W.reef.sea.dive)});
/* taken: the seconds the eye has other business (dips): [the middle, how far to both sides] */
function dives(W, taken = []) {
  const DIVE = diveOf(W),
    path = W.eye,
    seconds = 780,
    wrap = i => ((i % seconds) + seconds) % seconds,
    gap = (a, b) => Math.min(wrap(a - b), seconds - wrap(a - b)),
    CELL = 8,
    cells = new Map(),
    key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL),
    way = [],
    least = new Float64Array(seconds);
  for (const plant of W.plants) {
    if (!plant.reef) continue;
    const at = key(plant.x, plant.z);
    if (!cells.has(at)) cells.set(at, []);
    cells.get(at).push(plant);
  }
  /* the bed in its way at each second of the loop, and how many corals lie about it there. The corals are not in its
     way: those under it grow no higher than it leaves them (room, below) */
  const corals = new Float64Array(seconds),
    fertile = new Float64Array(seconds);
  for (let i = 0; i < seconds; i++) {
    const [x, z] = trackAt(W, (path.dir * i * TAU) / seconds);
    way.push([x, z]);
    let height = groundAt(W, x, z) + DIVE.floor;
    for (let k = 0; k < 6; k++)
      height = Math.max(
        height, groundAt(W, x + Math.cos((k * TAU) / 6) * 3.5, z + Math.sin((k * TAU) / 6) * 3.5) + DIVE.floor
      );
    for (let dx = -3; dx <= 3; dx++)
      for (let dz = -3; dz <= 3; dz++)
        for (const coral of cells.get(key(x + dx * CELL, z + dz * CELL)) || []) {
          if (Math.hypot(coral.x - x, coral.z - z) < 24) corals[i]++;
        }
    /* how much of the bed on the side it looks to lies where corals grow (gardens) */
    const [lookX, lookZ] = gazeAt(W, (path.dir * i * TAU) / seconds),
      far = Math.hypot(lookX - x, lookZ - z) || 1;
    for (const ahead of [2, 9, 16, 23])
      for (const aside of [-7, 0, 7]) {
        const toX = (lookX - x) / far,
          toZ = (lookZ - z) / far,
          depth = SEA - groundAt(W, x + toX * ahead - toZ * aside, z + toZ * ahead + toX * aside);
        if (depth > W.reef.depth[0] + 1 && depth < W.reef.depth[1] - 0.8) fertile[i] += 1 / 12;
      }
    least[i] = height;
  }
  /* how high it would swim: over what comes in the next seconds and what has just been, in a slow line */
  const over = new Float64Array(seconds),
    heights = new Float64Array(seconds);
  for (let i = 0; i < seconds; i++) {
    let height = SEA - DIVE.deep;
    for (let k = -9; k <= 9; k++) height = Math.max(height, least[wrap(i + k)]);
    over[i] = height;
  }
  for (let i = 0; i < seconds; i++) {
    let sum = 0;
    for (let k = -9; k <= 9; k++) sum += over[wrap(i + k)];
    heights[i] = sum / 19;
  }
  /* a stretch: all of it, and the last of the way down and the first of the way up, where it is near the water
     already, over water that lets it under */
  const startSecond = Math.round(path.start * seconds),
    seals = W.groups.filter(group => group.hauled),
    swimmers = W.colony ? W.colony.swim : [];
  const stretchesOf = (half, later, ramp, top) => {
    const reach = half + 4 + ramp * 0.3,
      stretches = [];
    for (let i = 0; i < seconds; i += 3) {
      let fits =
          gap(i, startSecond + 30) > half + ramp + later &&
          taken.every(([middle, wide]) => gap(i, middle) > half + 4 + ramp + wide),
        score = 0;
      for (let k = -Math.round(reach); fits && k <= reach; k++) {
        const at = wrap(i + k);
        if (heights[at] > SEA - top || over[at] > SEA - top * 0.8) fits = false;
        /* not down through the floe of a seal */
        if (seals.some(({x, z}) => Math.hypot(way[at][0] - x, way[at][1] - z) < 15)) fits = false;
        /* corals and homes of fish count, and most of all that the bed can bear a garden */
        if (Math.abs(k) <= half) score += corals[at] * 0.2 + 60 * fertile[at];
      }
      if (!fits) continue;
      /* in the open sea one stretch is as good as another, but best where whales or dolphins are */
      if (W.reef.sea.open) {
        score += 400;
        for (const group of W.groups)
          if (group.species.def.hab === 'sea' && Math.hypot(group.x - way[i][0], group.z - way[i][1]) < 70) score += 100;
      }
      /* where the penguins swim */
      if (swimmers.some(([x, z]) => Math.hypot(way[i][0] - x, way[i][1] - z) < 45)) score += 600;
      /* and where a berg stands before it, down to the bed */
      for (const berg of W.bergs || []) {
        const off = Math.hypot(way[i][0] - berg.x, way[i][1] - berg.z) - berg.r;
        if (off < 32) score += 250;
      }
      for (const group of W.groups)
        if (group.reef) {
          const [x, z] = way[i];
          if (Math.hypot(group.cx - x, group.cz - z) < 45 + group.rad) score += 200;
        }
      stretches.push({i, score});
    }
    return stretches;
  };
  let half = 0,
    ramp = DIVE.ramp,
    stretches = [];
  /* not in the first minute; and where the loop has no such water for so long, a shorter dive, or one that comes sooner
     (later: how many seconds after the beginning it starts down at the least), or one that goes down in less time (quick:
     in what share of it), or, in a sea where it swims deep, one that keeps nearer the surface (top) */
  const {top} = DIVE;
  for (const [share, later, quick, high = top] of [
    [1, 60, 1], [0.6, 60, 1], [0.3, 60, 1], [0.6, 10, 1], [0.3, 10, 1], [0.6, 10, 0.68], [0.3, 10, 0.68], [0.1, 5, 0.68],
    [0.3, 10, 0.68, 1.5], [0.05, 0, 0.6, 1.4]
  ]) {
    half = (DIVE.stay * share) / 2;
    ramp = DIVE.ramp * quick;
    stretches = stretchesOf(half, later, ramp, high);
    if (stretches.length) break;
  }
  const got = [];
  const best = stretches.reduce((most, stretch) => Math.max(most, stretch.score), 0);
  for (const stretch of stretches.sort((a, b) => b.score - a.score || a.i - b.i))
    if (
      stretch.score > best * 0.45 &&
      got.length < DIVE.times &&
      got.every(other => gap(other.i, stretch.i) >= DIVE.apart)
    )
      got.push(stretch);
  if (!got.length) return;
  const depths = new Float64Array(seconds),
    loopHeights = new Float64Array(seconds);
  for (let i = 0; i < seconds; i++) {
    let depth = 0;
    for (const stretch of got) depth = Math.max(depth, 1 - smooth(half + 4, half + 4 + ramp, gap(i, stretch.i)));
    const at = path.dir > 0 ? i : wrap(-i);
    depths[at] = depth;
    loopHeights[at] = heights[i];
  }
  path.dip = {w: depths, y: loopHeights, at: got.map(stretch => stretch.i), dive: true};
  path.dives = got.map(stretch => [stretch.i, half + 4 + ramp]);
  /* the way it swims, second by second, with the ends where it still comes down or rises: [x, z, how high, the way it
     looks]; and what stands under it is kept low */
  W.reef.ways = got.map(stretch => {
    const swum = [];
    for (let k = -Math.round(half + ramp * 0.6); k <= half + ramp * 0.6; k++) {
      const at = wrap(stretch.i + k),
        [x, z] = way[at],
        [lookX, lookZ] = gazeAt(W, (path.dir * at * TAU) / seconds),
        far = Math.hypot(lookX - x, lookZ - z) || 1;
      swum.push([x, z, heights[at], (lookX - x) / far, (lookZ - z) / far]);
    }
    return swum;
  });
  for (const plant of W.plants) if (plant.reef) plant.room = Math.min(plant.room, underWay(W, plant.x, plant.z) - plant.y);
}
/* how high a coral may stand at a place for the eye that swims by there (dives): far from its way as high as it will */
function underWay(W, x, z) {
  let top = 1e9;
  for (const swum of reefOf(W).ways)
    for (const [wayX, wayZ, height] of swum) {
      const apart = Math.hypot(wayX - x, wayZ - z);
      if (apart < 9) top = Math.min(top, height - DIVE.coral + 1.6 * smooth(4.5, 9, apart));
    }
  return top;
}
/* THE GARDENS OF THE REEF. Seen from the air a reef is a few thousand corals wide apart on the sand, and that is enough
   there; to an eye that swims among them it was an empty floor (the owner, 2026-12-21: "very empty and sparse"). So
   where the eye goes under (dives), and about the homes of the fish, which it is sent to, the bed is grown over as a
   living reef is: great corals side by side, smaller ones, fans, anemones and crusts between them, and here and there
   a patch of sand, where sea grass stands and goes to and fro with the swell (meadows). Each kind has its own drifts, as the plants of a border have. Dice of their own, after all the
   rest of the world. GARDEN: how far it reaches about the way of the eye and about a home of fish (way, home), how far
   on before the eye its middle lies (ahead), the steps of the great and of the small (cells) and of the tufts of sea grass (grass), no more than most of
   them (mostUnder on a reef under water, where the eye sees far), and mostGrass. gardenAt: how much of a garden there is at a place, 0 to 1 */
const GARDEN = {way: 31, ahead: 11, home: 15, cells: [2.5, 1.3], most: 10000, step: 2, grass: 1.5, mostGrass: 1100, mostUnder: 5800};
const GARDEN_SIDE = MAP / GARDEN.step;
export function gardenAt(W, x, z) {
  const beds = (reefOf(W) || {}).beds;
  if (!beds) return 0;
  const u = (x + HALF) / GARDEN.step - 0.5,
    v = (z + HALF) / GARDEN.step - 0.5,
    i = Math.floor(u),
    j = Math.floor(v);
  if (i < 0 || j < 0 || i >= GARDEN_SIDE - 1 || j >= GARDEN_SIDE - 1) return 0;
  const at = j * GARDEN_SIDE + i;
  return lerp(
    lerp(beds[at], beds[at + 1], u - i), lerp(beds[at + GARDEN_SIDE], beds[at + GARDEN_SIDE + 1], u - i), v - j
  );
}
/* IN A REEF UNDER WATER (nature.js: gardens; the Great Barrier Reef) the eye is always among them: three stretches of its
   loop are gardens, evenly round it from a place of the world's own, and between them lie the open sand and the
   meadows. It gives the ways the eye swims through them, as those of a reef round the land (dives) */
const STRETCHES = {n: 3, half: 46};
function stretches(W) {
  const seconds = 780,
    from = mkRng(W.seed * 3301 + 19)();
  return Array.from({length: STRETCHES.n}, (_, stretch) => {
    const swum = [];
    for (let k = -STRETCHES.half; k <= STRETCHES.half; k++) {
      const [x, z, y, lookX, lookZ] = eyeAt(W, W.eye.dir * TAU * (from + stretch / STRETCHES.n + k / seconds)),
        far = Math.hypot(lookX - x, lookZ - z) || 1;
      swum.push([x, z, y, (lookX - x) / far, (lookZ - z) / far]);
    }
    return swum;
  });
}
/* the reef a world has: round its land, or, under water, all of it that is garden */
const reefOf = W => W.reef || W.garden;
function gardens(W) {
  const R = mkRng(W.seed * 7043 + 37),
    flora = W.flora,
    under = W.under,
    reef = reefOf(W),
    surface = under ? W.surf : SEA,
    shallow = under ? 0 : reef.depth[0],
    meadow = under ? null : reef.sea.meadow,
    beds = new Float32Array(GARDEN_SIDE * GARDEN_SIDE),
    sand = new Float32Array(GARDEN_SIDE * GARDEN_SIDE),
    spots = [];
  reef.ways = reef.ways || [];
  for (const swum of reef.ways)
    for (let i = 0; i < swum.length; i += 5) {
      const [x, z, , lookX, lookZ] = swum[i];
      spots.push([x + lookX * GARDEN.ahead, z + lookZ * GARDEN.ahead, GARDEN.way]);
    }
  for (const group of W.groups)
    if (group.reef && group.species.def.form === 'school')
      spots.push([group.cx, group.cz, Math.min(group.rad, 14) + GARDEN.home]);
  for (const [spotX, spotZ, reach] of spots) {
    const from = v => clamp(Math.floor((v - reach * 1.45 + HALF) / GARDEN.step), 0, GARDEN_SIDE - 1),
      to = v => clamp(Math.ceil((v + reach * 1.45 + HALF) / GARDEN.step), 0, GARDEN_SIDE - 1);
    for (let j = from(spotZ); j <= to(spotZ); j++)
      for (let i = from(spotX); i <= to(spotX); i++) {
        const x = -HALF + (i + 0.5) * GARDEN.step,
          z = -HALF + (j + 0.5) * GARDEN.step,
          apart = Math.hypot(x - spotX, z - spotZ),
          /* the slope falls away before the eye and is seen from further than the level bed */
          wide = !under && groundAt(W, x, z) < SEA - slopeOf(W).from ? 1.45 : 1,
          near = 1 - smooth(reach * 0.55 * wide, reach * wide, apart),
          at = j * GARDEN_SIDE + i;
        if (near > beds[at]) beds[at] = near;
      }
  }
  /* the bare sand in it: patches some five metres wide */
  for (let j = 0; j < GARDEN_SIDE; j++)
    for (let i = 0; i < GARDEN_SIDE; i++) {
      const at = j * GARDEN_SIDE + i;
      if (!beds[at]) continue;
      const x = -HALF + (i + 0.5) * GARDEN.step,
        z = -HALF + (j + 0.5) * GARDEN.step;
      const grown = smooth(0.27, 0.36, fbm(x * 0.12 + W.nz * 1.3, z * 0.12 + W.nx * 1.7, 2));
      sand[at] = beds[at] * (1 - grown);
      beds[at] *= grown;
    }
  reef.beds = beds;
  const kindsOf = pass =>
    flora
      .map((entry, index) => ({entry, index, def: entry.def}))
      .filter(({entry}) => !entry.forest)
      .filter(({entry, def}) => (under || entry.reef) && entry.key !== meadow && !(def.form === 'kelp' && def.h[1] > 8))
      .filter(({entry, def}) => (pass === 0 ? !entry.garden && def.h[1] >= 1.3 : !!entry.garden || def.h[1] < 1.7));
  const CELL = 4,
    great = new Map(),
    key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL);
  /* does a great coral stand there already? */
  const taken = (x, z, r) => {
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++)
        for (const other of great.get(key(x + dx * CELL, z + dz * CELL)) || [])
          if (Math.hypot(other[0] - x, other[1] - z) < other[2] + r) return true;
    return false;
  };
  const stands = (x, z, r) => {
    const at = key(x, z);
    if (!great.has(at)) great.set(at, []);
    great.get(at).push([x, z, r]);
  };
  const widthOf = (def, s, room) =>
    Math.min(lerp(def.h[0], def.h[1], clamp((s - 0.5) * 1.6, 0, 1)), room) * (def.w || 0.3) * 0.5;
  for (const plant of W.plants)
    if (plant.reef || under) stands(plant.x, plant.z, 0.7 * widthOf(flora[plant.species].def, plant.s, plant.room || 9));
  let grown = [];
  for (let pass = 0; pass < 2; pass++) {
    const cell = ((!under && reef.sea.cells) || GARDEN.cells)[pass],
      n = Math.floor(MAP / cell),
      kinds = kindsOf(pass);
    if (!kinds.length) continue;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = -HALF + (i + 0.5) * cell + (R() - 0.5) * cell,
          z = -HALF + (j + 0.5) * cell + (R() - 0.5) * cell,
          roll = R(),
          rollKind = R(),
          rollSize = R(),
          luck = R(),
          bed = gardenAt(W, x, z);
        if (bed <= 0 || roll > bed * 0.96) continue;
        const depth = surface - groundAt(W, x, z),
          level = normalAt(W, x, z)[1];
        if (depth < shallow || (!under && roll > bed * 0.96 * downSlope(W, depth)) || level < SLOPE.level) continue;
        let total = 0;
        const weights = kinds.map(({entry, index}) => {
          const drift = smooth(0.46, 0.64, fbm(x * 0.13 + index * 17.3 + W.nx, z * 0.13 - index * 11.9 + W.nz, 2)),
            /* plates shade what grows under them: fewer of those, or a garden is a room full of tables; and a barrel
               sponge stands by itself, or it is a yard full of drums */
            weight = entry.share * (0.06 + drift) * (entry.def.form === 'umbrella' ? 0.4 : under && entry.key === 'barrelsponge' ? 0.12 : 1) *
              /* a whole reef lies deeper than the shelf of an island, and the stone corals go down with it */
              likesDepth(W, entry.key, under ? Math.min(depth - 9, 13) : depth);
          total += weight;
          return weight;
        });
        let left = rollKind * total,
          best = kinds.length - 1;
        for (let k = 0; k < kinds.length; k++) {
          left -= weights[k];
          if (left < 0) {
            best = k;
            break;
          }
        }
        const {index, def} = kinds[best],
          s = lerp(0.55, 1.12, Math.pow(rollSize, pass ? 1 : 1.3)),
          sunk = setIn(def, level, widthOf(def, s, 9)),
          y = surface - depth - sunk,
          room = Math.min(
            under ? 9 : Math.max(depth - diveOf(W).deep + 0.3, reefRoom(W, depth)) + sunk, underWay(W, x, z) - y
          ),
          r = widthOf(def, s, room);
        if (room < 0.3 || taken(x, z, r * (pass ? 0.35 : 0.7))) continue;
        if (!pass) stands(x, z, r * 0.7);
        grown.push({x, z, y, species: index, s, r: luck, room, ...(under ? {} : {reef: true})});
      }
  }
  const most = under ? GARDEN.mostUnder : GARDEN.most;
  if (grown.length > most) {
    const share = most / grown.length;
    grown = grown.filter(coral => coral.r < share);
    for (const coral of grown) coral.r /= share;
  }
  if (!under && reef.sea.meadow) grown.push(...meadows(W, sand, taken));
  /* under water the meadows are sown with the rest of the floor */
  if (under ? W.biomeDef.gardens.forest : reef.sea.forest) grown.push(...forest(W));
  for (const coral of grown) {
    W.plants.push(coral);
    W.plantsIn[
      clamp(Math.floor((coral.z + AREA_HALF) / REGION), 0, REGIONS - 1) * REGIONS +
        clamp(Math.floor((coral.x + AREA_HALF) / REGION), 0, REGIONS - 1)
    ].push(coral);
  }
}
/* A FOREST OF KELP round the land (forest, in nature.js; the coast of California): it stands on the bed from where the
   water is depth[0] deep to where it is depth[1], in stands with open water between them, every so many metres (every),
   no more than most of them. Each reaches the surface and lies over there: from the air its canopy is the brown on the
   water. The way the eye swims (dives) goes between them: none stands within CLEARING of it. In a world under water
   (gardens.forest) they stand along the loop of the eye, thinner the further from it (GROVES: from where, to where),
   for what stands further off the water hides; the loop itself is a lane between them. Dice of its own */
const CLEARING = 3.1,
  GROVES = [42, 105];
function forest(W) {
  const R = mkRng(W.seed * 3929 + 67),
    under = W.under,
    surface = under ? W.surf : SEA,
    {depth: [from, to] = [0, 1e9], every, most} = under ? W.biomeDef.gardens.forest : W.reef.sea.forest,
    lane = under ? Array.from({length: 720}, (_, i) => trackAt(W, (i / 720) * TAU)) : [],
    kinds = W.flora.map((entry, index) => ({entry, index})).filter(({entry}) => entry.forest),
    n = Math.floor(MAP / every);
  let kelps = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = -HALF + (i + R()) * every,
        z = -HALF + (j + R()) * every,
        roll = R(),
        rollKind = R(),
        s = lerp(0.85, 1.12, R()),
        luck = R(),
        depth = surface - groundAt(W, x, z);
      if (depth < from || depth > to) continue;
      const grove = smooth(0.47, 0.56, fieldAt(W, x, z, 31));
      let stand;
      if (under) {
        const off = lane.reduce((least, at) => Math.min(least, Math.hypot(at[0] - x, at[1] - z)), 1e9);
        if (off < CLEARING + 1.2) continue;
        stand = (0.1 + 0.9 * grove) * lerp(1, 0.12, smooth(GROVES[0], GROVES[1], off));
      } else
        stand = smooth(from, from + 1.5, depth) * (1 - smooth(to - 4, to, depth)) *
          Math.max(grove, 0.75 * gardenAt(W, x, z));
      if (roll > stand) continue;
      if (!under && W.reef.ways.some(swum => swum.some(at => Math.hypot(at[0] - x, at[1] - z) < CLEARING))) continue;
      let total = 0;
      const weights = kinds.map(({entry}, k) => {
        const weight = entry.share * (0.15 + smooth(0.42, 0.6, fieldAt(W, x, z, 41 + k * 3)));
        total += weight;
        return weight;
      });
      let left = rollKind * total,
        kind = 0;
      while (kind < kinds.length - 1 && (left -= weights[kind]) >= 0) kind++;
      kelps.push({
        x, z, y: surface - depth, species: kinds[kind].index, s, r: luck, ...(under ? {} : {reef: true}), room: depth
      });
    }
  if (kelps.length > most) {
    const share = most / kelps.length;
    kelps = kelps.filter(kelp => kelp.r < share);
    for (const kelp of kelps) kelp.r /= share;
  }
  return kelps;
}
/* SEA GRASS in the gardens: tufts close together on the patches of sand (sand: how much of one there is, on the steps of
   the beds), and here and there in drifts between the corals, never under a great one (taken). It lives by the sun: none
   down the slope. Dice of its own: the corals stand as they stood without it */
function meadows(W, sand, taken) {
  const R = mkRng(W.seed * 4817 + 71),
    species = W.flora.findIndex(entry => entry.reef && entry.key === W.reef.sea.meadow),
    mostGrass = W.reef.sea.mostGrass || GARDEN.mostGrass,
    [shallow] = W.reef.depth,
    n = Math.floor(MAP / GARDEN.grass);
  let tufts = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = -HALF + (i + R()) * GARDEN.grass,
        z = -HALF + (j + R()) * GARDEN.grass,
        roll = R(),
        s = lerp(0.5, 1.12, R()),
        luck = R(),
        at = Math.floor((z + HALF) / GARDEN.step) * GARDEN_SIDE + Math.floor((x + HALF) / GARDEN.step),
        bed = gardenAt(W, x, z);
      if (!(sand[at] > 0 || bed > 0)) continue;
      const drift = smooth(0.52, 0.62, fbm(x * 0.09 + W.nz * 2.1, z * 0.09 + W.nx * 0.7, 2));
      if (roll > sand[at] * 0.85 + bed * drift * 0.7) continue;
      const depth = SEA - groundAt(W, x, z);
      if (depth < shallow || depth > slopeOf(W).from + 3 || normalAt(W, x, z)[1] < 0.86 || taken(x, z, 0.5)) continue;
      tufts.push({x, z, y: SEA - depth, species, s, r: luck, reef: true, room: Math.max(depth - 1, 0.5)});
    }
  if (tufts.length > mostGrass) {
    const share = mostGrass / tufts.length;
    tufts = tufts.filter(tuft => tuft.r < share);
    for (const tuft of tufts) tuft.r /= share;
  }
  return tufts;
}
/* WHO LIVES IN THE GARDENS, by dice of their own: along each way the eye swims, on the side it looks to and out as far
   as the water is clear, clouds of small fish over the coral heads, schools, and by ones and twos the large and the
   strange (nature.js: garden, each [the kinds, how many groups of them a way has]); and clownfish, each family in its own
   anemone. No fish has its home where the eye comes through. MOST_IN_GARDENS: no more of them in all */
const MOST_IN_GARDENS = 6400,
  MOST_IN_EACH = 1200; /* in each of the gardens of a reef under water, which has three */
function gardenLife(W) {
  const R = mkRng(W.seed * 6473 + 53),
    under = W.under,
    reef = reefOf(W),
    region = under ? W.biomeDef.gardens : reef.sea,
    /* those that are about: a list none of whose kinds is, falls away */
    lists = region.garden
      .map(([keys, many]) => [keys.filter(key => !hidden(W, FAUNA[key])), many])
      .filter(([keys]) => keys.length),
    /* host and guest: an anemone and the fish that live in it, where the sea has such */
    guest = region.guest,
    anemone = guest ? W.flora.findIndex(entry => (under || entry.reef) && entry.key === region.host) : -1,
    /* how deep the water may be over a home; and how much deeper than on a coral island the eye swims by it */
    [shallowest, deepest] = region.life || [3.4, 11],
    lower = under ? 0 : diveOf(W).deep - DIVE.deep;
  let count = 0,
    most = MOST_IN_GARDENS;
  const settle = (key, x, z, n, radius, alt, more = {}) => {
    if (count + n > most && key !== guest) return; /* a handful, and they come last: they are always there */
    count += n;
    let kind = W.fauna.find(entry => entry.key === key);
    if (!kind) W.fauna.push((kind = {key, def: asNow(W, FAUNA[key])}));
    W.groups.push({
      species: kind, n, air: true, ...(under ? {} : {reef: true}), cx: x, cz: z, rad: radius, ph: R() * TAU, alt,
      dir: R() < 0.5 ? 1 : -1, r: R(), ...(resting(W, FAUNA[key]) ? {rest: true} : {}), ...more
    });
  };
  const wayFrom = (x, z) => {
    let least = 1e9;
    for (const swum of reef.ways) for (const at of swum) least = Math.min(least, Math.hypot(at[0] - x, at[1] - z));
    return least;
  };
  reef.ways.forEach((swum, way) => {
    /* each way has its share */
    most = under ? MOST_IN_EACH * (way + 1) : (MOST_IN_GARDENS * (way + 1)) / reef.ways.length;
    const homes = [],
      phase = R();
    let placed = 0;
    for (const [keys, [least, most]] of lists) {
      const groups = least + Math.floor(R() * (most - least + 1)),
        order = some(R, keys, keys.length);
      for (let made = 0; made < groups; made++) {
        const key = order[made % order.length],
          def = asNow(W, FAUNA[key]),
          size = def.size || def.span,
          school = def.n[1] >= 12,
          n = def.n[0] + Math.floor(R() * (def.n[1] - def.n[0] + 1)),
          radius = def.form === 'glide' ? lerp(14, 22, R()) : def.hover ? lerp(def.rad[0], def.rad[1], R()) * (school ? 0.36 : 0.5) : lerp(6, 11, R()),
          clear = def.hover ? radius + 1.2 : 2;
        /* spread evenly along the way, not by chance, or for half a minute there are none to be seen */
        const along = (phase + placed++ * 0.618) % 1;
        for (let tries = 0; tries < 60; tries++) {
          const [x0, z0, , lookX, lookZ] =
              swum[clamp(Math.floor((along + (R() - 0.5) * (0.04 + tries * 0.01)) * swum.length), 0, swum.length - 1)],
            /* the small by themselves are seen only from near by */
            far = clear + 0.5 + (school || size > 0.6 ? 14 : 6) * Math.pow(R(), 1.8),
            aside = (R() - 0.5) * 10,
            x = x0 + lookX * far - lookZ * aside,
            z = z0 + lookZ * far + lookX * aside,
            depth = (under ? W.surf : SEA) - groundAt(W, x, z);
          if ((!under && (depth < shallowest || depth > deepest)) || wayFrom(x, z) < clear) continue;
          /* what goes round needs water all along its round, which reaches a little past its radius: beside an island a
             school went through the sand of the shallows, and a sea lion over the beach. Under a roof of ice those that
             keep to a patch need it too, all over their patch */
          const travels = !def.hover && def.form !== 'glide',
            roofed = !!(W.floes && W.floes.length);
          if (!under && (travels || roofed) && !roomAt(W, x, z, radius * 1.12 + 1.5, 1.2 + (size || 0.3))) continue;
          /* nor inside a berg, which goes down to the bed */
          if (W.bergs && W.bergs.some(berg => Math.hypot(berg.x - x, berg.z - z) < berg.r * 1.34 + Math.min(radius, 8))) continue;
          /* the clouds stand apart; one or two fish by themselves go about among them */
          const reach = school ? Math.min(radius, 5) : 0;
          if (homes.some(home => Math.hypot(home[0] - x, home[1] - z) < 3 + (home[2] && reach ? (home[2] + reach) * 0.6 : 0)))
            continue;
          homes.push([x, z, reach]);
          /* under the sea of an island they hang by its surface; on a reef that lies deeper, as high over it as the kind does */
          const down = lerp(1.7, school ? 2.7 : 3.6, R()) + size * 0.5 + (lower ? lower * lerp(0.4, 1.3, R()) : 0),
            low = Math.min((def.alt || [2, 5])[0], 5);
          if (def.asleep) settle(key, x, z, n, radius, def.alt[0]);
          else settle(key, x, z, n, radius, Math.max(under ? lerp(low, Math.min((def.alt || [2, 5])[1], 8), R()) : depth - down, 0.8));
          break;
        }
      }
    }
    /* the clownfish: in the anemones nearest the way */
    if (anemone < 0) return;
    const near = W.plants
      .filter(plant => plant.species === anemone)
      .map(plant => [plant, wayFrom(plant.x, plant.z)])
      .filter(entry => entry[1] < 16)
      .sort((a, b) => a[1] - b[1] || a[0].x - b[0].x);
    const kept = [];
    for (const [plant] of near) {
      if (kept.length >= 6 || kept.some(other => Math.hypot(other.x - plant.x, other.z - plant.z) < 3)) continue;
      kept.push(plant);
      const def = FAUNA[guest];
      settle(guest, plant.x, plant.z, def.n[0] + Math.floor(R() * (def.n[1] - def.n[0] + 1)), 0.75, 0.75);
    }
  });
}
/* WHO GRAZES THE MEADOWS (nature.js: grazer), beside the eye's loop and out of the gardens: of many places the one where
   the sea grass grows thickest */
function grazers(W) {
  const [key, [least, most]] = W.biomeDef.gardens.grazer,
    R = mkRng(W.seed * 2659 + 83),
    def = asNow(W, FAUNA[key]),
    fields = W.low.filter(low => low.def.kind === 'grass'),
    homes = [];
  if (!fields.length) return;
  const kind = {key, def},
    groups = least + Math.floor(R() * (most - least + 1));
  for (let made = 0; made < groups; made++) {
    let best = null,
      score = 0;
    for (let tries = 0; tries < 200; tries++) {
      const [x0, z0, , lookX, lookZ] = eyeAt(W, R() * TAU),
        far = Math.hypot(lookX - x0, lookZ - z0) || 1,
        out = lerp(12, 30, R()),
        x = x0 + ((lookX - x0) / far) * out,
        z = z0 + ((lookZ - z0) / far) * out;
      if (homes.some(home => Math.hypot(home[0] - x, home[1] - z) < 70)) continue;
      let grass = 0;
      for (let k = 0; k < 9; k++) {
        const px = x + (k ? Math.cos(k * 0.785) * 9 : 0),
          pz = z + (k ? Math.sin(k * 0.785) * 9 : 0);
        grass +=
          /* the sum the meadow is sown by (FIELDS and fieldMask in paint.js) */
          Math.max(...fields.map(low => smooth(0, 0.07, fieldAt(W, px, pz, low.k) - lerp(0.6, 0.5, low.amount)))) *
          (1 - gardenAt(W, px, pz)) *
          (1 - smooth(W.biomeDef.woodAt - 0.02, W.biomeDef.woodAt + 0.1, woodAt(W, px, pz)));
      }
      if (grass > score) {
        score = grass;
        best = [x, z];
      }
    }
    if (!best || score < 4) break;
    homes.push(best);
    if (!made) W.fauna.push(kind);
    W.groups.push({
      species: kind, n: def.n[0] + Math.floor(R() * (def.n[1] - def.n[0] + 1)), air: true, cx: best[0], cz: best[1],
      rad: lerp(def.rad[0], def.rad[1], R()), ph: R() * TAU, alt: lerp(def.alt[0], def.alt[1], R()), dir: 1, r: R()
    });
  }
}
/* LOW OVER OPEN LAND. Now and then on its loop the eye comes down from where it sees far to where it sees the grass,
   and rises again before the trees. A world opens on the one view or the other (view: 'low' or 'high'), by a die of its
   own; the rest is reckoned. DIP: how many worlds open low, where they have room for it (low), how high over the ground
   it goes there, how many such stretches a loop has at the most, how many seconds it is down (stay) and takes to come
   down or to rise (ramp), how far apart their middles are at the least (apart), how high it may be at the most for it
   to count as low (most), how steeply it looks down (look: so much for every metre ahead), and how much slower it goes
   there (slow), for what is near slides by the faster. Nothing where no stretch is open enough: over a closed wood it
   stays up */
export const DIP = {low: 0.5, over: 5, times: 3, stay: 50, ramp: 65, apart: 190, most: 8.5, look: 0.115, slow: 0.35};
/* THE STANDS IT COMES DOWN BY (near, of a region, its rows with low): plants whose flowers are worth a closer look, set
   beside the stretches of the loop where the eye is down. After the dips, so that they do not send it up again */
function standsByDips(W) {
  const rows = W.biomeDef.near && W.biomeDef.near[W.layout];
  if (!rows || !W.eye.dip) return;
  const helpers = {
    loopAt: angle => trackAt(W, angle), offLoop: (x, z) => offLoop(W, x, z)[0], groundAt: (x, z) => groundAt(W, x, z),
    normalAt: (x, z) => normalAt(W, x, z), lowAt: (x, z) => dipAt(W, Math.atan2(z - W.mid[1], x - W.mid[0]))
  };
  for (const {key, x, z, s, r} of nearPlants(W, rows.filter(row => row.low), helpers)) {
    const species = W.flora.findIndex(entry => entry.key === key),
      cell = v => clamp(Math.floor((v + AREA_HALF) / REGION), 0, REGIONS - 1);
    if (species < 0) continue;
    const plant = {x, z, y: groundAt(W, x, z), species, s, r, stand: 1};
    W.plants.push(plant);
    W.plantsIn[cell(z) * REGIONS + cell(x)].push(plant);
  }
}
function dips(W, view) {
  const path = W.eye,
    both = !!W.reef && !wideRound(W);
  path.dip = path.dives = null;
  /* nor over a reef: from low down the water is a mirror, and the corals are seen from steep above. There it goes
     under instead */
  if (W.reef && !both) dives(W);
  if (W.under || W.scene || (W.reef && !both) || W.creek || W.layout === 'valley') return;
  const seconds = 780,
    sizes = W.flora.map(kind => [kind.def.h[0], kind.def.h[1], kind.def.w || 0.3]),
    loop = [],
    need = new Float64Array(seconds),
    wrap = i => ((i % seconds) + seconds) % seconds,
    groundOrSea = (x, z) => Math.max(groundAt(W, x, z), SEA + W.rollHigh),
    tall = [];
  for (const plant of W.plants) {
    const plantSize = sizes[plant.species],
      height = plant.s > 0.5 ? lerp(plantSize[0], plantSize[1], Math.min(1, (plant.s - 0.5) * 1.6)) : plantSize[0];
    if (height > 2) tall.push([plant.x, plant.z, height * plantSize[2] * 0.5 + 5, plant.y + height + 3]);
  }
  /* the least height at each second of the loop (here in the order the eye goes): over the ground, and over what stands
     close by its way */
  for (let i = 0; i < seconds; i++) {
    const place = trackAt(W, ((path.dir * i) / seconds) * TAU);
    loop.push(place);
    let ground = groundOrSea(place[0], place[1]);
    for (let k = 0; k < 12; k++) {
      const bearing = (k * TAU) / 6,
        off = k < 6 ? 4 : 10;
      ground = Math.max(
        ground, groundOrSea(place[0] + Math.cos(bearing) * off, place[1] + Math.sin(bearing) * off) - (k < 6 ? 0 : 1)
      );
    }
    need[i] = ground + DIP.over;
    for (const crown of tall) {
      const dx = crown[0] - place[0],
        dz = crown[1] - place[1];
      if (dx * dx + dz * dz < crown[2] * crown[2]) need[i] = Math.max(need[i], crown[3]);
    }
  }
  /* that, held for a while to both sides, with no slope over a third of a metre a second, and smooth */
  let heights = need.map((_, i) => {
    let highest = -1e9;
    for (let k = -70; k <= 70; k++)
      highest = Math.max(highest, need[wrap(i + k)] - Math.max(0, Math.abs(k) - 12) * 0.33);
    return highest;
  });
  for (let pass = 0; pass < 3; pass++)
    heights = heights.map((_, i) => {
      let sum = 0;
      for (let k = -6; k <= 6; k++) sum += heights[wrap(i + k)];
      return sum / 13;
    });
  /* what each ten seconds of the loop would show from down there */
  const steps = seconds / 10,
    views = [];
  for (let step = 0; step < steps; step++) {
    const i = step * 10,
      angle = ((path.dir * i) / seconds) * TAU,
      [lookX, lookZ] = gazeAt(W, angle),
      [x, z] = loop[i],
      held = holdsAt(
        W, [x, z, heights[i], lookX, lookZ, heights[i] - Math.hypot(lookX - x, lookZ - z) * DIP.look], sizes
      );
    let none = 1;
    for (const group of W.groups) {
      if (group.air) continue;
      none *=
        1 - shows(group, held.sees(group.x, groundOrSea(group.x, group.z) + group.species.def.size * 0.5, group.z));
    }
    views.push({
      open: heights[i] - groundOrSea(x, z) < DIP.most && held.wall < 0.4,
      s: held.worth + 2 * (1 - none) - 2 * held.wall, none,
      good: held.some > 3 && held.water < 0.34 && held.sky < 0.46 && none < 0.8
    });
  }
  const stay = DIP.stay / 10,
    stretches = [];
  for (let step = 0; step < steps; step++) {
    let sum = 0,
      ok = true;
    for (let k = 0; k <= stay; k++) {
      const view = views[(step + k) % steps];
      ok = ok && view.open;
      sum += view.s / (stay + 1);
    }
    if (ok)
      stretches.push({
        i: step * 10,
        s: sum,
        open:
          views[(step + 1) % steps].good && views[(step + 2) % steps].good
            ? sum + 1.5 * (1 - views[(step + 1) % steps].none)
            : -1e9
      });
  }
  const gap = (a, b) => {
      const off = wrap(a - b);
      return Math.min(off, seconds - off);
    },
    half = DIP.stay / 2,
    got = [];
  /* it opens low only on a picture that has what a beginning should: plants near by, a group in view, not mostly water
     or sky (good). Where there is none it opens high */
  const opening = stretches.reduce((a, b) => (b.open > a.open ? b : a), {open: -1e8});
  if (view === 'low' && opening.s !== undefined) {
    got.push(opening);
    path.start = wrap(opening.i) / seconds;
    path.first = null;
  } else view = 'high';
  /* where it both dives and has land to go low over: the dive comes first, but for the opening, and the other low
     passes keep clear of it */
  const low = stretch => [wrap(stretch.i + half), half + 4 + DIP.ramp];
  /* (not under the open sea at night: there is nothing down there but the dark, and the picture is above) */
  if (both && !(W.reef.sea.open && W.when.hour === 'night')) dives(W, got.map(low));
  const dive = path.dip,
    dry = stretch =>
      (path.dives || []).every(([middle, wide]) => gap(low(stretch)[0], middle) > wide + half + 4 + DIP.ramp);
  /* a world that opens high stays so for its first minute */
  const startSecond = Math.round(path.start * seconds),
    clear = stretch => view === 'low' || gap(stretch.i + half, startSecond + 30) > half + DIP.ramp + 30;
  for (const stretch of stretches.sort((a, b) => b.s - a.s))
    if (got.length < DIP.times && got.every(other => gap(other.i, stretch.i) >= DIP.apart) && clear(stretch) && dry(stretch))
      got.push(stretch);
  if (!got.length) return;
  const depths = new Float64Array(seconds),
    loopHeights = new Float64Array(seconds);
  for (let i = 0; i < seconds; i++) {
    let depth = 0;
    for (const stretch of got)
      depth = Math.max(depth, 1 - smooth(half + 4, half + 4 + DIP.ramp, gap(i, stretch.i + half)));
    const at = path.dir > 0 ? i : wrap(-i),
      dives = !!dive && dive.w[at] > 0;
    depths[at] = dives ? dive.w[at] : depth;
    loopHeights[at] = dives ? dive.y[at] : heights[i];
  }
  path.dip = {w: depths, y: loopHeights, at: got.map(stretch => stretch.i), dive: !!dive};
}
/* OVER THE CROWNS BY ITS WAY. The loop is laid before anything grows. It goes high enough over a wood (highAt), but a
   tree that stands alone in the open is no wood: where one rose as high as the eye went, the eye passed through the rim
   of its crown (a sycamore fig and a marula of the savanna, seeds 23 and 25, 2026-12-24). So where a tree stands by its
   way and the eye is not well over its top, it rises over it and sinks again behind it, as gently as it comes down to a
   low stretch. OVER: how far past the rim of a crown its way still counts as by it (aside), how far over its top it
   goes (top), for how many seconds of the loop before and behind it is all the way up (hold), and how many more it
   takes to rise or to sink (ramp). W.eye.lift: how much higher than its loop that puts it at each second (by the
   angle, as W.eye.turn), null where nothing stands by its way. Reckoned when the loop has its low stretches, no dice.
   A plant is here the post that sight.js makes of it (tall, post: how high, and half the width of its crown): change
   one and the other must follow. Not under water, where what stands in its way is kelp (known: ROADMAP-LATER.md),
   nor along a creek, where the trees keep off its way themselves (aisle) */
const OVER = {aside: 4, top: 3, hold: 6, ramp: 30};
function overCrowns(W) {
  const path = W.eye,
    seconds = 780,
    wrap = i => ((i % seconds) + seconds) % seconds,
    way = [],
    needs = new Float64Array(seconds);
  path.lift = null;
  if (W.under || W.creek) return;
  /* on its way down to a dive, in it and on its way up it does not rise for a tree: it would come up out of the water
     (dives counts the seconds the way the eye goes) */
  const dives = path.dives || [],
    diving = i => dives.some(([middle, wide]) => Math.min(wrap(i - middle), wrap(middle - i)) < wide);
  for (let i = 0; i < seconds; i++) way.push(diving(wrap(path.dir * i)) ? null : eyeAt(W, (i / seconds) * TAU));
  let found = false;
  for (const plant of W.plants) {
    if (plant.reef) continue;
    const def = W.flora[plant.species].def,
      grown = plant.s > 0.5 ? Math.min(1, (plant.s - 0.5) * 1.6) : 0,
      height = Math.min(lerp(def.h[0], def.h[1], grown), plant.room || 1e9),
      reach = Math.max(0.4, height * (def.w || 0.3) * 0.6) + OVER.aside,
      top = plant.y + height + OVER.top;
    /* (offLoop measures along the line from the middle: never twice as far as the plant truly is from the loop) */
    if (offLoop(W, plant.x, plant.z)[0] > 2 * reach + 4) continue;
    for (let i = 0; i < seconds; i++) {
      if (!way[i]) continue;
      const [x, z, y] = way[i];
      if (y > top || (plant.x - x) ** 2 + (plant.z - z) ** 2 > reach * reach) continue;
      needs[i] = Math.max(needs[i], top - y);
      found = true;
    }
  }
  if (!found) return;
  const lifts = new Float64Array(seconds),
    slope = OVER.hold + OVER.ramp;
  for (let i = 0; i < seconds; i++) {
    if (!needs[i]) continue;
    for (let k = -slope; k <= slope; k++) {
      const at = wrap(i + k);
      lifts[at] = Math.max(lifts[at], needs[i] * (1 - smooth(OVER.hold, slope, Math.abs(k))));
    }
  }
  /* and where the rise over one runs into the rise over the next, no kink; what is left of it where a dive begins goes
     as the eye goes down */
  path.lift = lifts.map((_, i) => {
    let sum = 0;
    for (let k = -2; k <= 2; k++) sum += lifts[wrap(i + k)];
    return (sum / 5) * (diving(wrap(path.dir * i)) ? 1 - path.dip.w[i] : 1);
  });
}
/* A WORLD THAT BEGINS OFF THE LOOP. Where the best place on the loop shows no group on the ground or the water (a coral
   island: its waders stand on the shore, and the loop looks across the middle), the eye begins at such a group instead:
   at a place near it, as near its own loop as may be, from which the picture holds what a beginning should (holdsAt:
   the group in view, plants near by, not mostly water or sky), and looks at it. It looks closer once the animals have
   come, and then makes for its loop (main.js; the eye leaves its loop by itself anyway: OWN in visit.js). Reckoned, no
   dice. W.eye.first: {x, z, y: where it stands, lx, lz, ly: what it looks at, g: which group}, or null. FIRST: how
   small the largest animal on the ground or the water in the loop's own first picture must stand for that beginning to
   be given up (as begin reckons it: .012 is some 10 px of 768); how many of the animal's heights off it stands; how
   high over the animal, as a share of how far off; how much water and sky the picture may hold; how many plants near by
   it needs */
const FIRST = {under: 0.01215, far: [20, 28, 38, 14], up: 0.17, water: 0.34, sky: 0.45, plants: 4};
function first(W, largest, sizes) {
  W.eye.first = null;
  if (W.under || W.scene || largest >= FIRST.under) return;
  const reach = Math.max(W.reach, W.ring * 1.36) - 8;
  let best = null,
    bestScore = -1e9;
  const loop = [];
  for (let i = 0; i < 120; i++) loop.push(trackAt(W, (i / 120) * TAU));
  const fromLoop = (x, z) => {
    let nearest = 1e9;
    for (const place of loop) nearest = Math.min(nearest, (place[0] - x) ** 2 + (place[1] - z) ** 2);
    return Math.sqrt(nearest);
  };
  for (let at = 0; at < W.groups.length; at++) {
    const group = W.groups[at],
      def = group.species.def,
      form = def.form;
    if (group.air || (form !== 'quad' && form !== 'wader' && form !== 'swim')) continue;
    const size = def.size,
      groupY = Math.max(groundAt(W, group.x, group.z), SEA) + size * 0.5;
    for (const far of FIRST.far)
      for (let turn = 0; turn < 16; turn++) {
        const distance = clamp(size * far, 12, 80),
          bearing = (turn / 16) * TAU,
          x = group.x + Math.cos(bearing) * distance,
          z = group.z + Math.sin(bearing) * distance;
        if (Math.hypot(x - W.mid[0], z - W.mid[1]) > reach) continue;
        /* clear of the ground round about, as an eye that is sent somewhere is (lowest in eye.js) */
        let lowest = Math.max(groundAt(W, x, z), SEA) + 2.2;
        for (let k = 0; k < 6; k++)
          lowest = Math.max(
            lowest, groundAt(W, x + Math.cos((k * TAU) / 6) * 3, z + Math.sin((k * TAU) / 6) * 3) + 1.6
          );
        const y = Math.max(lowest, groupY + FIRST.up * distance);
        if ((y - groupY) / distance > 0.45) continue;
        const view = holdsAt(W, [x, z, y, group.x, group.z, groupY], sizes),
          seen = view.sees(group.x, groupY, group.z);
        if (!seen || view.water > FIRST.water || view.sky > FIRST.sky || view.some < FIRST.plants || view.wall > 0.3)
          continue;
        /* and no crown about the place itself */
        let free = true;
        for (let r = 0; r < REGION_COUNT && free; r++) {
          if (
            Math.abs(((r % REGIONS) + 0.5) * REGION - AREA_HALF - x) > REGION / 2 + 12 ||
            Math.abs((((r / REGIONS) | 0) + 0.5) * REGION - AREA_HALF - z) > REGION / 2 + 12
          )
            continue;
          for (const plant of W.plantsIn[r]) {
            const plantSize = sizes[plant.species],
              height =
                plant.s > 0.5 ? lerp(plantSize[0], plantSize[1], Math.min(1, (plant.s - 0.5) * 1.6)) : plantSize[0];
            if (plant.y + height > y - 1.5 && Math.hypot(plant.x - x, plant.z - z) < height * plantSize[2] * 0.6 + 3) {
              free = false;
              break;
            }
          }
        }
        if (!free) continue;
        const score =
          view.worth + 2.7 * shows(group, seen) - 0.012 * fromLoop(x, z) - Math.abs(far / FIRST.far[0] - 1) * 0.4;
        if (score > bestScore) {
          bestScore = score;
          best = {x, z, y, lx: group.x, lz: group.z, ly: groupY, g: at};
        }
      }
  }
  W.eye.first = best;
}

/* THE SKY. What weather a world has, where its sun stands, or that it is night: from dice of its own, thrown after all
   the rest, so that the land, what lives on it, every place and the loop of the eye are what the seed gave without it.
   SKIES: how often each kind comes; a region and a season say how much more or less often there (sky in nature.js), and
   snow falls only where it lies. Under water (SEAS) the sky shows as the light that comes through the surface. fair the
   looks as the first dice drew them, the sun anywhere
   before a low sun before the eye as the world opens: the land stands dark against it
   behind a low sun behind the eye: the land lit, the sky that lies away from the sun
   noon a high sun, short shadows, heaped clouds
   grey a sky closed with cloud, soft light and hardly a shadow
   mist mist that lies in the low ground
   rain rain that falls far off, under a bank of cloud
   storm the sky before a storm: a dark bank, the land still in the sun
   snow falling snow
   night a moon in one of its shapes, stars, the land lit by them
   It changes the light the first dice drew (W.light) and says the rest in W.sky: sun (where it stands as the world
   opens: before, behind, side, high), mist (how thick, 0 to 1) and mistH (how high it reaches), bank (heavy cloud on
   one side of the sky: its bearing az, how far round it reaches, how much), rain, snow (how much falls), moon (its
   shape, how much of it is lit, how it is tilted), stars, thick (how many times thicker the air is). NIGHT is the one
   switch for nights: 0, and there are none. */
export const NIGHT = 1,
  SKIES = {fair: 2, before: 1.2, behind: 1.2, noon: 1, grey: 1, mist: 1, rain: 1, storm: 0.8, snow: 3.5, night: 1.1},
  SEAS = {fair: 2.4, low: 1.4, grey: 0.45, night: 0.5};
const LOWSUN = ['golden', 'rose', 'ember', 'jade'],
  SOFT = ['rose', 'silver', 'golden', 'jade'],
  MOONS = {crescent: 0.17, half: 0.5, gibbous: 0.8, full: 1};
/* which kind it is, thrown before anything of the world is laid that hangs on it: who is about (hours.js). The rest of
   the sky (skyOf) waits for the place where the eye begins */
function skyKind(W, ask) {
  let askMoon;
  const skyDice = mkRng(W.seed * 4817 + 29),
    region = W.biomeDef,
    season = region.season[W.season] || {},
    under = W.under,
    valley = W.layout === 'valley',
    rolls = [];
  for (let i = 0; i < 24; i++) rolls.push(skyDice());
  const weights = {...(under ? SEAS : SKIES)};
  if (!under && !W.snow) weights.snow = 0;
  if (valley)
    weights.before =
      weights.behind = 0; /* a valley opens toward its sun (land): there the sun stays where the first dice put it */
  for (const more of [region.sky, season.sky])
    if (more) for (const key in more) if (key in weights) weights[key] *= more[key];
  weights.night *= NIGHT;
  let kind = pick(() => rolls[0], weights);
  /* what happens here has the sky it is seen under: a murmuration the sun going down behind the roost */
  if (W.scene) kind = SCENES[W.scene.kind].sky;
  /* asked for by name, to look at one ('night:half' also names the moon): under water the skies of the land show as the
     light they would give */
  if (ask) {
    const [named, namedMoon] = String(ask).split(':');
    ask = named;
    if (namedMoon) askMoon = namedMoon;
    const meant = under
      ? {noon: 'fair', before: 'low', behind: 'low', mist: 'grey', rain: 'grey', storm: 'grey', snow: 'grey'}[ask] ||
        ask
      : ask === 'low'
        ? 'before'
        : ask;
    if (meant in weights) kind = meant;
  }
  return {kind, askMoon, rolls};
}
function skyOf(W, {kind, askMoon, rolls}) {
  const region = W.biomeDef,
    season = region.season[W.season] || {},
    under = W.under,
    light = W.light,
    valley = W.layout === 'valley';
  const sky = (W.sky = {
    kind, sun: under ? 'high' : 'side', mist: 0, mistH: 6, bank: null, rain: 0, snow: 0, moon: null, stars: 0, thick: 1
  });
  /* one of some looks: the one the first dice drew if it is among them, else by how often the region has each */
  const looks = {...region.looks, ...(season.looks || {})},
    lookFrom = (list, current, roll) => {
      if (list.includes(current)) return current;
      const allowed = {};
      for (const look of list) if (looks[look]) allowed[look] = looks[look];
      return Object.keys(allowed).length ? pick(() => roll, allowed) : list[0];
    };
  /* which way the eye looks as the world opens (firstGaze; in a world that begins off its loop: at the group it begins
     at), and which way its gaze turns from there (turns): a sun before the eye stands a little ahead of the gaze, and
     comes into the picture */
  const startAngle = W.eye ? W.eye.dir * W.eye.start * TAU : 0,
    gazeBearing = angle => {
      if (!W.eye) return 0; /* lightOf */
      const view = eyeAt(W, angle);
      return Math.atan2(view[3] - view[0], -(view[4] - view[1]));
    },
    first = W.eye && W.eye.first,
    firstGaze = first ? Math.atan2(first.lx - first.x, -(first.lz - first.z)) : gazeBearing(startAngle),
    turns = Math.sin(gazeBearing(startAngle + (W.eye ? W.eye.dir : 1) * 0.25) - firstGaze) < 0 ? -1 : 1;
  if (region.rolling) sky.gaze = firstGaze; /* what stands on the skyline of the open sea stands before the eye (farberg.js) */
  /* and low enough to stand in it: the picture ends some 13 degrees over the skyline (paint.js adds el to the look's
     own height, and never goes under 7.5) */
  const before = () => {
      light.az = firstGaze + turns * lerp(0.12, 0.5, rolls[1]);
      light.el = kind === 'night' ? lerp(-15, -8, rolls[12]) : lerp(-9, -3, rolls[12]);
      sky.sun = 'before';
    },
    behind = () => {
      light.az = firstGaze + Math.PI + turns * lerp(-0.3, 0.5, rolls[1]);
      sky.sun = 'behind';
    };
  /* how likely mist is here, against elsewhere: a grey day or a night has some now and then, seldom in a desert */
  const mistier = Math.min(
    1.6,
    [region.sky, season.sky].reduce((share, more) => (more && more.mist !== undefined ? share * more.mist : share), 1)
  );
  const moon = () => {
    const shape = askMoon in MOONS ? askMoon : pick(() => rolls[2], {crescent: 1, half: 1.2, gibbous: 1.2, full: 1.4});
    sky.moon = {shape, lit: MOONS[shape], tilt: lerp(0.35, 1.2, rolls[9]) * (rolls[10] < 0.5 ? -1 : 1)};
    sky.stars = lerp(0.75, 1, rolls[11]) * (1.15 - 0.5 * MOONS[shape]);
  };
  if (under) {
    if (kind === 'night') moon();
    else if (kind === 'low') sky.sun = 'low';
  } else if (kind === 'before' || kind === 'behind') {
    light.a = lookFrom(LOWSUN, light.a, rolls[2]);
    light.b = lookFrom(LOWSUN, light.b, rolls[3]);
    light.el = Math.min(light.el, 1.5);
    if (kind === 'before') before();
    else behind();
    if (W.scene && kind === 'before') {
      light.el = lerp(-13, -8, rolls[12]);
      sky.thick = 0.6;
    }
  } else if (kind === 'noon') {
    light.b = light.a === 'azure' || light.a === 'silver' ? light.a : 'azure';
    light.a = 'noon';
    light.t = lerp(0, 0.3, rolls[2]);
    light.el = (rolls[3] - 0.5) * 14;
    light.cloud = lerp(-0.09, 0.05, rolls[4]);
    sky.sun = 'high';
  } else if (kind === 'grey') {
    light.b = light.a;
    light.a = 'grey';
    light.t = lerp(0.04, 0.26, rolls[2]);
    light.el = (rolls[3] - 0.5) * 16;
    light.cloud = lerp(-0.36, -0.22, rolls[4]);
    if (rolls[5] < 0.3 * mistier) {
      sky.mist = lerp(0.25, 0.45, rolls[6]);
      sky.mistH = lerp(3, 6, rolls[7]);
    }
  } else if (kind === 'mist') {
    light.a = lookFrom(SOFT, light.a, rolls[2]);
    light.b = lookFrom(SOFT, light.b, rolls[3]);
    light.cloud = lerp(0, 0.1, rolls[4]);
    light.wind *= 0.5;
    sky.mist = lerp(0.7, 1, rolls[6]);
    sky.mistH = lerp(2.6, 5, rolls[7]);
    if (rolls[5] < 0.55 && !valley) before();
  }
  /* rain far off stands where the eye looks as the world opens, and the storm's bank too: the sun is behind the eye or
     beside it, and lights the land before them */
  else if (kind === 'rain') {
    light.b = 'grey';
    light.t = lerp(0.15, 0.35, rolls[2]);
    light.cloud = lerp(-0.08, 0, rolls[4]);
    if (!valley) light.az = firstGaze + turns * lerp(0, 0.45, rolls[5]) + Math.PI + (rolls[8] - 0.5) * 2.2;
    sky.bank = {
      az: valley ? light.az + Math.PI + (rolls[8] - 0.5) : firstGaze + turns * lerp(0.1, 0.5, rolls[5]),
      wide: lerp(0.5, 0.8, rolls[6]), amt: 1
    };
    sky.rain = lerp(0.6, 1, rolls[7]);
  } else if (kind === 'storm') {
    light.b = lookFrom(LOWSUN, light.a, rolls[2]);
    light.a = 'storm';
    light.t = lerp(0.04, 0.24, rolls[3]);
    light.el = (rolls[9] - 0.5) * 5;
    light.cloud = lerp(-0.2, -0.1, rolls[4]);
    light.wind = Math.min(light.wind * 1.35, 1.5);
    if (!valley) light.az = firstGaze + turns * lerp(0.1, 0.5, rolls[5]) + Math.PI + (rolls[8] - 0.5) * 1.1;
    sky.bank = {az: light.az + Math.PI, wide: lerp(1.9, 2.3, rolls[6]), amt: 1};
  } else if (kind === 'snow') {
    light.b = light.a === 'rose' || light.a === 'silver' ? light.a : 'silver';
    light.a = 'grey';
    light.t = lerp(0.15, 0.38, rolls[2]);
    light.el = (rolls[3] - 0.5) * 12 - 8;
    light.cloud = lerp(-0.46, -0.32, rolls[4]);
    light.wind *= 0.6;
    sky.snow = lerp(0.55, 1, rolls[6]);
    sky.thick = lerp(2, 3, rolls[7]);
    sky.bank = {az: 0, wide: 3.2, amt: 0.7};
  } /* a snow sky is one even grey, darker than the land under it: a bank all round */
  /* a night: the moon is the light. A thin moon stands lower; now and then mist lies under it; more often than not it
     stands before the eye as the world opens */
  else if (kind === 'night') {
    moon();
    light.a = light.b = 'moon';
    light.t = 0;
    light.el = lerp(-9, 13, rolls[3]) - (sky.moon.lit < 0.3 ? 5 : 0);
    light.cloud = lerp(0.03, 0.17, rolls[4]);
    if (rolls[5] < 0.25 * mistier) {
      sky.mist = lerp(0.4, 0.7, rolls[6]);
      sky.mistH = lerp(2.6, 5, rolls[7]);
    }
    if (rolls[8] < 0.6 && !valley) before();
  }
  /* high up the air is thin, and what is far stands clear (air, of its region) */
  if (W.biomeDef.air) sky.thick = (sky.thick || 1) * W.biomeDef.air;
  /* the sun stays low over the tundra */
  if (region.sunTop && kind !== 'night') light.top = region.sunTop;
  /* high up the air is thin (air, of its region: how thick against elsewhere) */
  if (region.air) sky.thick = (sky.thick || 1) * region.air;
}
/* the few words for the light: the hour, and the weather where it has some */
const HOUR = {
  golden: 'golden evening', rose: 'rose dawn', silver: 'silver morning', ember: 'last light', jade: 'jade evening',
  azure: 'clear afternoon', puna: 'thin clear air', noon: 'high noon', grey: 'a grey day', storm: 'before the storm', moon: 'night',
  lagoon: 'bright shallows', blue: 'clear blue water', green: 'green-gold light', emerald: 'emerald water',
  indigo: 'the blue deep'
};
function hour(W) {
  /* where the starlings come in to roost it is evening, whatever the light is named after */
  const sky = W.sky,
    name = (W.scene && {rose: 'rose evening', silver: 'silver evening'}[W.light.a]) || HOUR[W.light.a] || W.light.a,
    moon = sky.moon
      ? {crescent: 'a thin moon', half: 'a half moon', gibbous: 'a waxing moon', full: 'a full moon'}[sky.moon.shape]
      : '';
  if (W.under)
    return (
      name +
      (sky.kind === 'low'
        ? ', a low sun'
        : sky.kind === 'grey'
          ? ', a grey sky above'
          : sky.kind === 'night'
            ? ', ' + moon + ' above'
            : '')
    );
  return sky.kind === 'night'
    ? 'night, ' + moon + (sky.mist ? ', mist' : '')
    : sky.kind === 'snow'
      ? 'falling snow'
      : sky.kind === 'rain'
        ? name + ', rain far off'
        : sky.kind === 'mist'
          ? name + ', mist in the low ground'
          : name + (sky.mist ? ', mist' : '');
}

/* WHO ELSE IS THERE AT ANOTHER HOUR of a day that passes (day.js), or in other weather. The groups this world would have
   had under a sky of that kind, laid on its land by dice of their own; and of those the ones that cannot be there under
   its own sky: what is out only at night, a goose that stands in the shallows, a parrotfish asleep. A herd among the
   world's own herds, or a hunter near them, is left out, and so is one on the ground of a crowd that rests there
   (crowds.js). Where the world has a crowd, a band of flamingos or a great school, no others of that kind come: they are
   all in it. It changes nothing in the world */
export function guestsAt(W, sky) {
  const other = {...W, when: whenOf(sky)};
  animals(other, mkRng(W.seed * 9341 + (sky === 'night' ? 7 : 3)));
  shoreLife(other, other.groups, W.groups);
  if (W.garden || bedded(W)) gardenLife(other);
  else if (W.reef) openLife(other, {hidden, asNow, resting}, FAUNA);
  if (W.biomeDef.gardens && W.biomeDef.gardens.grazer) grazers(other);
  const herds = W.groups.filter(group => group.species.def.form === 'quad'),
    masses = W.groups.filter(group => group.crowd || group.band || group.great),
    among = group =>
      masses.some(
        ({species, crowd, cx, cz, rad}) =>
          species.def.latin === group.species.def.latin ||
          (crowd && group.species.def.form === 'quad' && Math.hypot(cx - group.x, cz - group.z) < rad + group.rad + 5)
      ),
    crowds = group =>
      group.species.def.form === 'quad' &&
      herds.some(herd => {
        const apart = Math.hypot(herd.x - group.x, herd.z - group.z),
          hunted = !herd.species.def.hunt !== !group.species.def.hunt;
        return apart < (hunted ? 90 : herd.rad + group.rad);
      });
  return other.groups.filter(
    group => !isAbout(FAUNA[group.species.key], group.species.def, W.when) && !crowds(group) && !among(group)
  );
}
/* is a group of this kind, painted as shown, there at that hour in that weather? A flock that roosts is another group
   than the flock on the wing, and a school asleep another than the one that swims (asNow); a goose painted as one that
   walks is there whenever its kind is */
export function isAbout(def, shown, when) {
  if (hidden({when}, def)) return false;
  const bodies = [def, def.form === 'flock' && roosting(def), def.form === 'school' && asleep(def)];
  return asNow({when}, def) === shown || !bodies.includes(shown);
}
/* one world from one number. opt may name a biome, a layout, a season or a part of the region (parts.js) to have instead of
   the one the dice gave, or a sky (SKIES): for looking at a kind of world */
/* the first throws of a seed: its region, season and shape. kindOf gives them without making the world, for choosing a
   seed unlike the worlds seen last (freshSeed in main.js) */
const weightsOf = among =>
  Object.fromEntries(Object.entries(BIOMES).filter(([key]) => among(key)).map(([key, region]) => [key, region.weight || 1]));
function dice(seed, opt = {}) {
  const R = mkRng(seed * 9973 + 7),
    drawn = {R, nx: R() * 900, nz: R() * 900},
    asked = SCENES[opt.scene];
  drawn.biome = pick(R, weightsOf(key => !LANDS[key]));
  drawn.biome = laterLand(seed, weightsOf(key => LANDS[key]), weightsOf(key => !LANDS[key])) || drawn.biome;
  if (BIOMES[opt.biome]) drawn.biome = opt.biome;
  if (asked) drawn.biome = asked.biome;
  const region = BIOMES[drawn.biome],
    /* a part that is asked for has its own shapes and seasons */
    askedPart = (PARTS[drawn.biome] || []).find(part => part.key === opt.part),
    only = (weights, keys) =>
      askedPart && keys ? Object.fromEntries(Object.entries(weights).filter(([key]) => keys.includes(key))) : weights;
  drawn.season = pick(R, only(region.seasons, askedPart && askedPart.seasons));
  if (asked && !(drawn.season in asked.seasons)) drawn.season = pick(mkRng(seed * 5273 + 41), asked.seasons);
  if (opt.season in region.seasons) drawn.season = opt.season;
  drawn.layout = pick(R, only(region.layouts, askedPart && askedPart.layouts));
  if (LAYOUTS[opt.layout]) drawn.layout = opt.layout;
  if (asked) drawn.layout = asked.layout;
  /* what happens there (SCENES): what was asked for by name, or what this region, shape and season have of themselves */
  const happens = key => {
    const scene = SCENES[key];
    return scene.biome === drawn.biome && scene.layout === drawn.layout && drawn.season in scene.seasons;
  };
  drawn.scene = asked ? opt.scene : Object.keys(SCENES).find(happens) || null;
  return drawn;
}
/* in which part of its region it lies (dice of its own): a part has some of the kinds of the region and not the others
   (parts.js) */
const partDrawn = (seed, {biome, layout, season}) => partOf(biome, layout, season, mkRng(seed * 3571 + 9)());
export function kindOf(seed, scene) {
  seed = seed >>> 0 || 1;
  const drawn = dice(seed, {scene}),
    {biome, season, layout} = drawn,
    part = partDrawn(seed, drawn);
  return {biome, season, layout, scene: drawn.scene, part: part && part.key};
}
const BANKS = {sand: [0.5, 2.3], grass: [0.9, 2]};
/* a world as far as its light and the colours of its ground, before any land is laid */
function begun(seed, opt) {
  const drawn = dice(seed, opt),
    R = drawn.R,
    W = {seed, nx: drawn.nx, nz: drawn.nz};
  W.biome = drawn.biome;
  W.part =
    partsFor(drawn.biome, drawn.layout, drawn.season).find(part => part.key === opt.part) || partDrawn(seed, drawn);
  const here = inPart(BIOMES[drawn.biome], W.part),
    region = (W.biomeDef = drawn.scene ? {...here, woodAt: here.woodAt + SCENES[drawn.scene].open} : here);
  W.season = drawn.season;
  const season = region.season[W.season] || {};
  W.layout = drawn.layout;
  const shape = LAYOUTS[W.layout];
  W.hill = lerp(region.hill[0], region.hill[1], R());
  W.rollHigh = rollOf(region);
  W.under = !!shape.under;
  W.reach = shape.reach || 165;
  /* a spectacle: which, and the kinds it brings; its marsh has more reed than another (W.reedy: from where in the noise
     the beds stand; flora.js and paint.js ask) */
  if (drawn.scene) {
    W.scene = {kind: drawn.scene, cast: SCENES[drawn.scene].cast};
    if (SCENES[drawn.scene].marsh) W.reedy = 0.42;
  }
  /* the light: one look with some of a second in it, a sun of its own height and bearing, more or less cloud */
  const looks = {...region.looks, ...(season.looks || {})},
    first = pick(R, looks),
    others = {...looks};
  delete others[first];
  W.light = {
    a: first, b: Object.keys(others).length ? pick(R, others) : first, t: lerp(0, 0.45, R()), el: (R() - 0.5) * 7,
    az: R() * TAU, cloud: lerp(-0.07, 0.1, R()), wind: lerp(0.5, 1.3, R()) * (region.wind || 1)
  };
  W.ground = {...region.ground, ...((region.grounds && region.grounds[W.layout]) || {}), ...(season.ground || {})};
  if (region.lagoons) lagoon(W, region.lagoons);
  W.snow = season.snow || 0;
  /* how far up its shores the sand goes, and from where to where the grass comes in, in metres above the water: a flooded
     plain (banks, of a region or a season) is green down to its edge */
  W.banks = {...BANKS, ...region.banks, ...((region.grounds && region.grounds[W.layout]) || {}).banks, ...season.banks};
  W.ice = region.under ? 0 : season.ice || 0;
  return {W, R, region, season};
}
/* A LAGOON OF ONE COLOUR (lagoons, of a region): which of them this world has, by dice of its own. Each gives its ground
   what it has of its own (ground), and may name its world (title). own: how much of its colour the water shows against
   the sky that lies in it, 0 to 1; under 0: so still and thin a sheet that it is all mirror (paint.js, uBrine) */
const lagoonsFor = (lagoons, layout, season) =>
  Object.entries(lagoons || {}).filter(
    ([, one]) => (!one.layouts || one.layouts.includes(layout)) && (!one.season || one.season === season)
  );
function lagoon(W, lagoons) {
  const open = lagoonsFor(lagoons, W.layout, W.season);
  if (!open.length) return;
  const key = pick(mkRng(W.seed * 7451 + 31), Object.fromEntries(open.map(([name, one]) => [name, one.weight || 1])));
  W.lagoon = {key, ...lagoons[key]};
  W.ground = {...W.ground, ...(W.lagoon.ground || {})};
  /* who does not live by it: nothing feeds in the green one, and there is no grass on the plain of salt */
  if (W.lagoon.not) {
    const lives = keys => keys.filter(one => !W.lagoon.not.includes(one)),
      region = W.biomeDef;
    W.biomeDef = {...region, fauna: lives(region.fauna), smallLife: lives(region.smallLife || [])};
  }
  if (W.lagoon.still) W.light.wind *= 1 - W.lagoon.still;
}
/* what a world is called: by its lagoon, else by its shape, else by its region */
const titleOf = (region, layout, water) =>
  (water && water.title) || (region.titles && region.titles[layout]) || region.title;
/* WHAT THE WORLDS OF A REGION ARE CALLED in one season, without making any: for each part and shape the title, and how
   often the dice give it (chance; all of them together are 1). part: its key, or null where the region is one land */
export function titlesIn(biome, season) {
  const region = BIOMES[biome],
    total = list => list.reduce((sum, weight) => sum + weight, 0),
    shapes = Object.entries(region.layouts),
    every = total(shapes.map(([, weight]) => weight)),
    found = [];
  for (const [layout, weight] of shapes) {
    const parts = partsFor(biome, layout, season),
      all = total(parts.map(part => part.weight || 1)),
      happens = Object.values(SCENES).find(
        scene => scene.biome === biome && scene.layout === layout && season in scene.seasons
      );
    for (const part of parts.length ? parts : [null]) {
      const here = inPart(region, part),
        waters = lagoonsFor(here.lagoons, layout, season).map(([, one]) => one),
        chance = (weight / every) * (part ? (part.weight || 1) / all : 1),
        share = total(waters.map(one => one.weight || 1));
      for (const water of waters.length ? waters : [null])
        found.push({
          title: happens ? happens.title : titleOf(here, layout, water),
          part: part && part.key,
          chance: water ? (chance * (water.weight || 1)) / share : chance
        });
    }
  }
  return found;
}
/* WHAT LIGHT A WORLD WILL HAVE, and what ground, found without making it, by the same dice: what is laid on the screen
   while it is made has its colours (coming.js). There is no eye yet, so which way the sun stands is not known */
export function lightOf(seed, opt = {}) {
  const {W} = begun(seed >>> 0 || 1, opt);
  skyOf(W, skyKind(W, opt.sky));
  return W;
}
export function makeWorld(seed, opt = {}) {
  seed = seed >>> 0 || 1;
  const {W, R, region, season} = begun(seed, opt),
    layout = W.layout,
    shape = LAYOUTS[layout];
  W.far = Math.round(lerp(region.far[0], region.far[1], R())) + (layout === 'valley' ? 4 : 0);
  W.farH = lerp(0.6, 1.3, R()) * (layout === 'valley' ? 1.5 : 1);
  /* in a mountain valley: how high the trees go, and from where the snow lies all year (in winter it lies everywhere)
   */
  W.treeline = layout === 'valley' ? lerp(46, 64, R()) : 1e9;
  W.snowline = layout === 'valley' ? lerp(78, 112, R()) - (W.season === 'summer' ? 0 : 18) : 1e9;
  /* an ice coast: bare ground by the sea, and snow from a little way up all summer */
  if (region.snowline) W.snowline = lerp(region.snowline[0], region.snowline[1], mkRng(seed * 7307 + 3)());
  if (region.dry) W.snowline = 1e9; /* no snow stays on the mountains of a desert */
  /* where the life of a region's sea is painted (reef, in nature.js), the world is that sea with its land in it (W.reef;
     land, corals and reefLife): in the shapes that lie by the sea (its layouts) */
  const sea = region.reef;
  W.reef = sea && !W.scene && (!sea.layouts || sea.layouts.includes(layout)) ? {depth: sea.depth, sea} : null;
  land(W, R);
  middle(W);
  track(W);
  layRiver(W);
  W.glades = (typeof region.glades === 'object' ? region.glades[layout] : region.glades) || 0;
  drown(W);
  carveCreek(W);
  calmGaze(W);
  if (W.lava) poolOf(W, offLoop);
  /* the ice off the shore of the Antarctic, and later who lies and stands there (icecoast.js) */
  iceberg(W);
  floes(W);
  /* under water: how far above the highest ground the surface lies, and how fast the light goes out on the way down */
  if (W.under) {
    let highest = -1e9;
    for (let i = 0; i < W.h.length; i++) if (W.h[i] > highest) highest = W.h[i];
    W.surf = highest + lerp(region.under.over[0], region.under.over[1], R());
    W.att = region.under.att;
  }
  /* who lives here: some of the kinds this part of the Earth has, in shares of their own */
  const leafOf = def =>
    def.leaf
      ? W.season in def.leaf
        ? def.leaf[W.season]
        : def.leaf.all !== undefined
          ? def.leaf.all
          : def.leaf.summer
      : null;
  /* always: the trees without which it would not be that place, first of all */
  const trees = [
      ...(region.always || []).filter(key => atHeight(region, layout, key)),
      ...some(R, region.trees.filter(key => atHeight(region, layout, key) && !(region.always || []).includes(key)), draw(R, region.treeN))
    ],
    alwaysShrubs = region.alwaysShrubs || [],
    shrubs = [
      ...alwaysShrubs,
      ...some(
        R, (region.shrubs || []).filter(key => atHeight(region, layout, key) && !alwaysShrubs.includes(key)), draw(R, region.shrubN || [2, 4])
      )
    ];
  W.flora = [...trees, ...shrubs].map((key, i) => {
    const def = FLORA[key];
    return {
      key: key, def: def, share: lerp(0.35, 1, R()) * (i === 0 ? 1.6 : 1), leaf: leafOf(def),
      bloom: (def.bloom && (def.bloom[W.season] || def.bloom.all)) || null
    };
  });
  if (region.panTree && W.dunes && W.dunes.pans.length)
    W.flora.push({key: region.panTree, def: FLORA[region.panTree], share: 1, leaf: null, bloom: null, own: true});
  /* the corals of a reef round the land, after the plants of the land and by dice of their own */
  if (W.reef) {
    const reefDice = mkRng(seed * 5639 + 13);
    const grow = (key, share, garden, more = {}) => {
      const def = FLORA[key] || LOW[key];
      W.flora.push({
        key: key, def: def, share, leaf: def.col || leafOf(def), bloom: (def.bloom && def.bloom.all) || null, reef: true,
        garden, ...more
      });
    };
    /* what leads on the bed of every such sea (lead: the sea grass of the Mediterranean), and some of the rest */
    for (const [key, share] of sea.lead || []) grow(key, share, false);
    for (const key of some(reefDice, sea.trees, draw(reefDice, sea.treeN))) grow(key, lerp(0.35, 1, reefDice()), false);
    /* and what grows between them, in the gardens alone (gardens): softer corals, fans, sponges, what lies on the bed */
    for (const [key, share] of sea.between) grow(key, share * lerp(0.7, 1.3, reefDice()), true);
    if (sea.meadow) grow(sea.meadow, 1, true);
    for (const [key, share] of sea.forest ? sea.forest.kelps : []) grow(key, share, true, {forest: true});
  }
  /* and what the gardens of a reef under water have besides the kinds drawn for it, by dice of their own */
  if (region.gardens) {
    const gardenDice = mkRng(seed * 5639 + 13);
    for (const [key, share] of region.gardens.forest ? region.gardens.forest.kelps : []) {
      const def = FLORA[key];
      W.flora.push({key, def, share, leaf: def.col || leafOf(def), bloom: null, garden: true, forest: true});
    }
    for (const [key, share] of region.gardens.between) {
      const roll = lerp(0.7, 1.3, gardenDice()),
        def = FLORA[key] || LOW[key];
      if (W.flora.some(entry => entry.key === key)) continue;
      W.flora.push({
        key, def, share: share * roll, leaf: def.col || leafOf(def), bloom: (def.bloom && def.bloom.all) || null, garden: true
      });
    }
  }
  const lows = (region.low || []).filter(key => {
      const def = growsAs(key, W);
      return (!def.when || def.when.includes(W.season)) && atHeight(region, layout, key);
    }),
    /* the fungi have places of their own (fungi.js) */
    isBase = key => LOW[key].kind === 'grass' || ['reed', 'fungus', 'lily'].includes(LOW[key].kind),
    flowers = lows.filter(key => !isBase(key) && !LOW[key].floor),
    floorDice = mkRng(W.seed * 7 + 3),
    floor = some(floorDice, lows.filter(key => LOW[key].floor), 4);
  /* the ground cover: two of the grasses, one kind of reed, and a handful of the flowers */
  const base = [
    ...some(R, lows.filter(key => LOW[key].kind === 'grass'), 2),
    ...some(R, lows.filter(key => LOW[key].kind === 'reed'), 1),
    ...lows.filter(key => LOW[key].kind === 'lily') /* wherever there is still water for them */
  ];
  /* what a season of this region is known for comes whatever the dice say (alwaysLow): a grass in the place of one of the
     two that were drawn, a flower before the others */
  const asked = ((region.alwaysLow && region.alwaysLow[W.season]) || []).filter(key => lows.includes(key)),
    drawn = [...base, ...some(R, flowers, draw(R, region.flowerN || [4, 6]))],
    grown = !asked.length
      ? drawn
      : [
        ...[...asked.filter(isBase), ...base.filter(key => LOW[key].kind === 'grass' && !asked.includes(key))].slice(0, 2),
        ...base.filter(key => LOW[key].kind !== 'grass'), ...asked.filter(key => !isBase(key)),
        ...drawn.filter(key => !isBase(key) && !asked.includes(key))
      ];
  W.low = grown.map((key, i) => ({
    key: key, def: growsAs(key, W), k: i, amount: lerp(0.6, 1, R())
  }));
  /* and what covers the ground between them, by dice of its own: it changes nothing else of the world */
  for (const key of floor) W.low.push({key: key, def: growsAs(key, W), k: W.low.length, amount: lerp(0.6, 1, floorDice())});
  W.treeH = 0;
  for (const kind of W.flora)
    if (!kind.def.small && !kind.def.solo && !kind.def.emergent && !kind.reef) W.treeH = Math.max(W.treeH,
      kind.def.h[1] * 0.9);
  plant(W, R);
  if (W.scene) {
    roost(W);
    track(W);
    calmGaze(W);
  } /* where it plays is found once the land lies, and the eye's loop is laid where it is seen from */
  evenLoop(W);
  /* mountains far off round land that is gentle itself (peaks.js paints them): how high they go, and from where there
     are no trees and the snow stays. Dice of their own */
  W.peaks = null;
  const strait = region.peaks && region.peaks.strait ? region.peaks : null;
  if (region.peaks && (strait || shape.out === 1) && layout !== 'valley') {
    const peakDice = mkRng(seed * 6151 + 41);
    W.peaks = {
      x: peakDice() * 900, z: peakDice() * 900, h: lerp(470, 640, peakDice()), tree: lerp(105, 140, peakDice()),
      snow: lerp(330, 390, peakDice()) - (W.season === 'summer' ? 0 : 90)
    };
    /* mountains across the water, white to the shore (antarctic.js) */
    if (region.peaks.wall) {
      /* a single wall of them along one side of the land, on which the sun of the seed falls from aside (tibet.js) */
      for (const part of ['h', 'tree', 'snow']) W.peaks[part] = lerp(...region.peaks[part], peakDice());
      W.peaks.wall = {
        az: W.light.az + (peakDice() < 0.5 ? -1 : 1) * lerp(1, 1.8, peakDice()), wide: lerp(...region.peaks.wall.wide, peakDice())
      };
    }
    if (strait) {
      for (const part of ['h', 'tree', 'snow']) W.peaks[part] = lerp(...strait[part], peakDice());
      W.peaks.open = {az: seaward(W), wide: lerp(...strait.open, peakDice())};
    }
  }
  const drawnSky = skyKind(W, opt.sky);
  W.when = whenOf(drawnSky.kind);
  animals(W, R);
  colony(W);
  haulOut(W);
  if (W.lava || region.folk) shoreFolk(W);
  offing(W);
  if (region.gardens) {
    W.garden = {ways: stretches(W)};
    gardens(W);
    gardenLife(W);
    if (region.gardens.grazer) grazers(W);
  }
  bands(W);
  perches(W);
  /* the great school of a kelp forest is laid where the eye will be looking, so once that is known (school.js) */
  const sardines = takeSardines(W);
  begin(W);
  if (sardines) greatSchool(W, sardines);
  /* low over the land or high; but a night whose beginning was laid where somebody is about keeps that (begin) */
  const low = mkRng(seed * 4271 + 23)() < DIP.low && !(W.when.hour === 'night' && W.eye.sought);
  dips(W, opt.view === 'low' || opt.view === 'high' ? opt.view : low ? 'low' : 'high');
  overCrowns(W);
  standsByDips(W);
  if (W.reef && !bedded(W)) openLife(W, {hidden, asNow, resting}, FAUNA);
  if (bedded(W)) {
    openWay(W);
    gardens(W);
    gardenLife(W);
    hunts(W);
  }
  shoreLife(W, W.groups);
  skyOf(W, drawnSky);
  /* the wind: which way it blows is the seed's (dice of its own, so under another sky it blows the same way); how hard,
     the sky has said by now */
  W.wind = windOf(mkRng(seed * 8123 + 61)(), W.light.wind, W.under);
  W.swell = swellOf(W.wind);
  rolls(W);
  growlers(W);
  passages(W, W.passers, W.hill);
  afloat(W);
  salmonRun(W);
  crowds(W);
  bandRises(W);
  showers(W);
  fungi(W);
  W.title = titleOf(region, layout, W.lagoon);
  W.sub = [season.name || W.season, hour(W)].join(', ');
  W.where = (W.reef && W.part && W.part.bySea) || region.where;
  if (W.scene) {
    W.title = SCENES[W.scene.kind].title;
    W.where = SCENES[W.scene.kind].where;
  }
  return W;
}
