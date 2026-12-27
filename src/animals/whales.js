// Whales and dolphins: how each kind is built, how it comes up to breathe and goes down again, and how it is painted.
// A kind is built on the frame of its genus: how deep and broad its body is and where, its head (a rorqual's flat
// pointed one, a gray
// whale's narrow one, a bowhead's great bowed jaw, a sperm whale's box, a beluga's and a dolphin's melon and beak, a
// porpoise's round one),
// its fin on the back (a dolphin's tall and curved, a rorqual's small and far back, a humpback's on its hump; none on a
// bowhead, a gray
// whale, a beluga or a narwhal), its flippers and its flukes; and how it breathes: how many breaths before it dives,
// how much of its back
// shows, how steeply it goes down, whether its flukes lift as it does, whether it leaps, and the blow it makes (a
// humpback's bushy one, a
// fin whale's tall column, a gray whale's heart, a bowhead's V).
// At the surface each animal goes along a way in the water whose height rises to a breath and falls again, and every
// part of its body
// follows the head along it, as a train its rails: so the back rolls through the surface from the head to the tail, and
// on a deep dive the
// back arches and the tail stock, and a humpback's flukes, lift out as it goes down. What is under the water is not
// seen (FLOAT in
// brush.js): the body meets the water in one line. Under water (the deep) the same animals swim with fishes.js and are
// painted whole here.
import {TAU, SEA, WHALE_DEPTH, lerp, smooth, times, mix3} from '../world/world.js';
import {put, lie, pieceOf, uniforms as UNI} from '../paint/brush.js';
import {W, heightAt, lit, cam, LIGHT, SUNH, UNDER, SUNKEN, GLINT, WIND} from '../paint/paint.js';
import {fishFrame} from './fishes.js';
import {spermWhale} from './spermwhale.js';

const random = Math.random,
  PI = Math.PI,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  FULL_LIGHT = [1, 1, 1],
  SEGMENTS = 10;
const capped = colour => {
  const biggest = Math.max(colour[0], colour[1], colour[2]);
  if (biggest > 1.2) {
    const scale = 1.2 / biggest;
    colour[0] *= scale;
    colour[1] *= scale;
    colour[2] *= scale;
  }
  return colour;
};
const hash = x => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/* THE FRAMES. Lengths in shares of the kind's length (nature.js: size), heights in shares of its depth. deep: how deep
   the body is; wd: how broad, in shares of its depth; mx: where it is deepest; h0: how deep the snout is (a sperm
   whale's box: nearly all); ped: the tail stock; tl: how long the flukes are from notch to tip, span: from tip to tip;
   head: its kind (rostrum, narrow, bow, box, melon, round), beak: how long a beak is, ns: where the body begins behind
   it (the crease under the melon), mel: how far the forehead bulges, knob: a humpback's knobs; rag: flukes with a
   ragged edge; dor: the fin on the back [from, to, height, how far behind its base the tip is raked]; hump: a low hump
   before it or in its place; knuck: how many knuckles along the tail stock; ridge: a low ridge on the back; tusk: a
   narwhal's; pec: the flippers [where, how long (of the length), pale]; blow: its kind (bush, column, low, heart, v,
   slant, puff) and bh how tall (metres); hole: where the blowhole is. How it surfaces: v its pace (m/s), a how steeply
   it comes up and goes down to breathe (degrees), show how much of its depth shows at a breath, nb how many
   breaths before a dive, ib the seconds between them, dive how long it stays down, dang how steeply it dives, fl how
   far the tail lifts as it does (radians: the flukes show), leap how often a breath is a leap, lh how high, spin how
   often it turns over in the air. coat: a kind whose dark back runs over a round head into a pale flank along a border
   of its own (COATS: porpoise, sided) */
const BASE = {
  deep: 0.18, wd: 0.95, mx: 0.34, h0: 0.12, ped: 0.1, tl: 0.12, span: 0.25, head: 'rostrum', beak: 0, ns: 0, mel: 0,
  rag: 0, knob: 0, dor: null, hump: 0, knuck: 0, ridge: 0, tusk: 0, pec: [0.27, 0.1, 0], blow: '', bh: 0, hole: 0.2,
  v: 1.6, a: 15, show: 0.3, nb: [3, 5], ib: 14, dive: [50, 80], dang: 35, fl: 0, leap: 0, lh: 0, spin: 0,
  coat: ''
};
const BUILD = {
  humpback: {
    deep: 0.24, mx: 0.36, h0: 0.1, knob: 1, rag: 1, dor: [0.64, 0.7, 0.14, 0.025], hump: 0.12, pec: [0.3, 0.31, 1],
    span: 0.33, blow: 'bush', bh: 4, hole: 0.22, v: 1.7, a: 17, show: 0.33, nb: [3, 5], ib: 13, dive: [55, 85],
    dang: 62, fl: 0.85
  },
  rorqual: {
    deep: 0.16, mx: 0.33, h0: 0.07, dor: [0.7, 0.75, 0.22, 0.05], span: 0.24, blow: 'column', bh: 6, v: 2.6, a: 12,
    show: 0.25, nb: [3, 5], ib: 13, dive: [50, 75], dang: 30
  },
  minke: {
    deep: 0.19, dor: [0.64, 0.69, 0.26, 0.05], blow: 'low', bh: 2, v: 2.2, a: 16, show: 0.27, nb: [2, 4], ib: 9,
    dive: [35, 55]
  },
  gray: {
    deep: 0.21, mx: 0.38, h0: 0.1, head: 'narrow', hump: 0.1, knuck: 8, span: 0.26, blow: 'heart', bh: 3.5, v: 1.9,
    a: 15, show: 0.3, ib: 14, dive: [45, 70], dang: 50, fl: 0.65
  },
  bowhead: {
    deep: 0.31, mx: 0.46, h0: 0.5, ns: 0.15, head: 'bow', span: 0.36, blow: 'v', bh: 5, hole: 0.24, v: 1.2, a: 12, show: 0.42,
    nb: [3, 6], dive: [55, 85], dang: 55, fl: 0.7
  },
  /* the southern right whale: as the bowhead, but with pale crusts on its head (callus, of the kind), broad square paddles */
  right: {deep: 0.29, mx: 0.42, h0: 0.44, span: 0.38, pec: [0.27, 0.14, 0], v: 1.2, bh: 4.5, nb: [4, 6], fl: 0.8, dive: [45, 70]},
  sperm: {
    deep: 0.22, wd: 0.72, mx: 0.22, h0: 0.44, head: 'box', dor: [0.62, 0.7, 0.07, 0.01], span: 0.26,
    pec: [0.3, 0.06, 0], blow: 'slant', bh: 4, hole: 0.02, fl: 0.6
  },
  beluga: {
    deep: 0.24, mx: 0.4, h0: 0.5, ped: 0.2, head: 'melon', beak: 0.025, ns: 0.025, mel: 0.3, ridge: 1, span: 0.2,
    pec: [0.22, 0.1, 0], blow: 'puff', bh: 1.1, hole: 0.12, v: 1.5, a: 18, show: 0.4, nb: [2, 4], ib: 8, dive: [25, 40],
    dang: 30
  },
  narwhal: {
    deep: 0.23, mx: 0.4, h0: 0.42, ped: 0.2, head: 'round', mel: 0.12, ridge: 1, tusk: 1, span: 0.23,
    pec: [0.2, 0.08, 0], blow: 'puff', bh: 1, hole: 0.12, v: 1.5, a: 18, show: 0.36, nb: [2, 4], ib: 8, dive: [25, 40]
  },
  dolphin: {
    deep: 0.24, mx: 0.38, h0: 0.34, ped: 0.19, head: 'melon', beak: 0.065, ns: 0.065, mel: 0.2,
    dor: [0.42, 0.55, 0.32, 0.06], span: 0.27, pec: [0.27, 0.13, 0], hole: 0.12, v: 2.4, a: 18, show: 0.5, nb: [1, 3],
    ib: 6, dive: [10, 20], dang: 30, leap: 0.25, lh: 0.8
  },
  spinner: {
    deep: 0.19, beak: 0.105, ns: 0.105, mel: 0.16, dor: [0.44, 0.55, 0.35, 0.02], v: 2.6, leap: 0.5, lh: 1.1, spin: 1
  },
  whitesided: {
    deep: 0.25, beak: 0.03, ns: 0.03, mel: 0.14, dor: [0.41, 0.55, 0.36, 0.07], v: 2.6, leap: 0.35, lh: 0.9,
    coat: 'sided'
  },
  porpoise: {
    deep: 0.26, mx: 0.42, h0: 0.46, head: 'round', beak: 0, ns: 0, mel: 0.1, dor: [0.43, 0.57, 0.2, -0.02], span: 0.25,
    v: 1.6, a: 20, show: 0.45, nb: [2, 4], ib: 5, dive: [8, 14], leap: 0, coat: 'porpoise'
  },
  /* the killer whale: thick, a round head, broad paddles, and the highest fin of all */
  orca: {
    deep: 0.23, mx: 0.38, h0: 0.44, head: 'round', beak: 0, ns: 0, mel: 0.08, dor: [0.4, 0.53, 0.8, 0.02], span: 0.27,
    pec: [0.25, 0.16, 0], blow: 'puff', bh: 2.2, v: 2.4, a: 16, show: 0.5, nb: [3, 5], ib: 9, dive: [30, 60], dang: 30, leap: 0
  },
  /* Hector's: a stout small one without a beak, its fin round as an ear */
  hector: {coat: '', deep: 0.27, dor: [0.5, 0.72, 0.17, 0.075], v: 1.7, a: 18, show: 0.5, nb: [3, 5], ib: 4,
    dive: [10, 18]},
  /* the boto, the pink dolphin of the Amazon: a full forehead over a long thin beak, no fin but a low ridge along the hind
     half of its back, broad paddles; slow. It rolls up no higher than its back, and never leaps clear (true: 0.4 to 0.9 m/s) */
  boto: {
    deep: 0.25, wd: 1, mx: 0.4, h0: 0.46, ped: 0.2, beak: 0.13, ns: 0.13, mel: 0.34, dor: [0.5, 0.76, 0.13, 0.0], span: 0.3,
    pec: [0.29, 0.18, 0], blow: 'puff', bh: 0.8, v: 0.9, a: 17, show: 0.42, nb: [2, 4], ib: 7, dive: [16, 30], dang: 24, leap: 0
  },
  tucuxi: {deep: 0.24, beak: 0.06, ns: 0.06, mel: 0.16, dor: [0.47, 0.6, 0.24, 0.02], v: 1.7, a: 20, nb: [2, 3], ib: 5, dive: [8, 16],
    leap: 0.12, lh: 0.5},
  irrawaddy: {
    deep: 0.25, mx: 0.4, h0: 0.5, head: 'round', beak: 0, ns: 0, mel: 0.22, dor: [0.56, 0.64, 0.18, 0.05], v: 1.3,
    a: 16, show: 0.4, nb: [2, 3], ib: 6, dive: [10, 18], leap: 0
  }
};
/* which frame a genus is built on (and the frame of its own that it has besides), and a species that differs from its
   genus */
const KIND = {
  Megaptera: ['humpback'], Balaenoptera: ['rorqual'], Eschrichtius: ['gray'], Balaena: ['bowhead'], Eubalaena: ['bowhead', 'right'], Physeter: ['sperm'],
  Delphinapterus: ['beluga'], Monodon: ['narwhal'], Tursiops: ['dolphin'], Delphinus: ['dolphin'],
  Stenella: ['dolphin', 'spinner'], Lagenorhynchus: ['dolphin', 'whitesided'], Phocoena: ['dolphin', 'porpoise'],
  Inia: ['dolphin', 'boto'], Sotalia: ['dolphin', 'tucuxi'], Orcaella: ['dolphin', 'irrawaddy'], Orcinus: ['dolphin', 'orca'], Cephalorhynchus: ['dolphin', 'porpoise', 'hector']
};
const SPEC = {'Balaenoptera acutorostrata': 'minke', 'Balaenoptera bonaerensis': 'minke'};
function makeBuild(def) {
  const genus = def.latin.split(' ')[0],
    names = KIND[genus] || ['dolphin'],
    build = {...BASE};
  for (const name of names) Object.assign(build, BUILD[name]);
  if (SPEC[def.latin]) Object.assign(build, BUILD[SPEC[def.latin]]);
  if (def.deep) build.deep = def.deep;
  build.kind = names[names.length - 1];
  build.genus = genus;
  build.belly = def.col2 || mix3(def.col, FULL_LIGHT, 0.35);
  return build;
}
const frame = def => def._w || (def._w = makeBuild(def));
export const whaleFrame = frame;
export const isWhale = def =>
  def.form === 'whale' || def.form === 'dolphin' || (def.form === 'school' && !!KIND[def.latin.split(' ')[0]]);

/* half the depth of the body at u (in shares of its depth): from the snout it fills out to mx, then tapers to the tail
   stock */
function halfDepth(build, u) {
  const tailStart = 1 - build.tl;
  if (u < build.mx)
    return (
      0.5 * lerp(build.h0, 1, Math.pow(Math.sin(((PI / 2) * Math.max(u - build.ns, 0)) / (build.mx - build.ns)), 0.7))
    );
  if (u < tailStart) {
    const t = (u - build.mx) / (tailStart - build.mx);
    return 0.5 * (1 - (1 - build.ped) * Math.pow(t, 1.6));
  }
  return 0.5 * build.ped;
}
/* half its breadth at u, in metres: the tail stock is narrow from side to side */
const halfWidth = (build, u, depth) =>
  halfDepth(build, u) * depth * build.wd * (u > build.mx ? lerp(1, 0.4, smooth(build.mx, 1 - build.tl, u)) : 1);

/* THE WAY IT GOES. Round a ring of open water that is deep enough along all of it (the largest that fits, near where
   the world put the group), each animal of a group at its own place along it and a little to the side, one following
   the other */
export function ring(group, def, build, length) {
  const needDepth =
      def.hab === 'channel' ? 1.6 : length >= 5 ? (W.reef && def.form === 'whale' ? WHALE_DEPTH : 4) : 2.5,
    baseRadius = def.hab === 'channel' ? 14 : length >= 5 ? lerp(45, 70, random()) : lerp(30, 50, random());
  /* among floes (icecoast.js) it needs a round with no ice over it, or it would come up through one: there it looks further
     from its place, and for smaller rounds */
  /* only the floes a round can reach are looked at (the furthest try lies 98 from the group, the widest round is 70),
     and the looking stops at the first round that fits whole: no later one of its size can pass it. With every floe
     and every try this held the picture still for up to half a second when the animals came */
  const reach = 98 + Math.max(baseRadius, length * 1.6) + 1.5 + length * 0.3 + 1,
    near = (W.floes || []).filter(floe => Math.hypot(floe.x - group.x, floe.z - group.z) < reach + floe.r),
    ice = near.length ? near : null,
    margin = 1.5 + length * 0.3,
    openAt = (x, z) => heightAt(x, z) < SEA - needDepth && !(ice && ice.some(floe => Math.hypot(floe.x - x, floe.z - z) < floe.r + margin));
  let best = null,
    bestScore = -1;
  /* how much of the round lies open; left as soon as it can no longer pass the best one so far */
  const fit = (cx, cz, radius, bonus) => {
    let closed = 0;
    for (let k = 0; k < 48; k++) {
      const t = (k / 48) * TAU;
      if (!openAt(cx + Math.cos(t) * radius, cz + Math.sin(t) * radius) && (48 - ++closed) / 48 + bonus <= bestScore) return -1;
    }
    return (48 - closed) / 48;
  };
  for (const shrink of [1, 0.8, 0.62, 0.48, 0.36, 0.26]) {
    const radius = Math.max(baseRadius * shrink, length * 1.6);
    for (let tryIndex = 0; tryIndex < (W.floes && W.floes.length ? 90 : 7); tryIndex++) {
      const angle = tryIndex < 7 ? (tryIndex * TAU) / 6 : tryIndex * 2.4,
        off = tryIndex < 7 ? (tryIndex ? radius * 0.6 : 0) : tryIndex * 1.1,
        cx = group.x + Math.cos(angle) * off,
        cz = group.z + Math.sin(angle) * off,
        score = fit(cx, cz, radius, shrink * 0.001) + shrink * 0.001;
      if (score > bestScore) {
        bestScore = score;
        best = [cx, cz, radius];
      }
      if (bestScore >= 1) break;
    }
    if (bestScore >= 1) break;
  }
  return {cx: best[0], cz: best[1], R: best[2], dir: random() < 0.5 ? 1 : -1, a0: random() * TAU, need: needDepth};
}
/* where on its way a place X is (into wayPoint: x, z, and which way it heads); lat: how far to the side */
const wayPoint = [0, 0, 0];
function wayAt(route, along, lateral) {
  if (route.line) {
    if (route.x0 === undefined) route.x0 = along;
    along -= route.x0;
    wayPoint[0] = route.cx + Math.cos(route.h) * along - Math.sin(route.h) * lateral;
    wayPoint[1] = route.cz + Math.sin(route.h) * along + Math.cos(route.h) * lateral;
    wayPoint[2] = route.h;
    return;
  }
  const bearing = route.a0 + (route.dir * along) / route.R,
    r = route.R + lateral * route.dir;
  wayPoint[0] = route.cx + Math.cos(bearing) * r;
  wayPoint[1] = route.cz + Math.sin(bearing) * r;
  wayPoint[2] = bearing + (route.dir * PI) / 2;
}

/* THE HEIGHTS ALONG THE WAY, shared by a group: keys, each the end of a stretch [x, y, q0, q1, type]. In a stretch the
   height goes from the last key's to this one's, its slope rising smoothly to the most it takes over q0 of it, and
   falling back to level over q1: so neither the slope nor how fast it bends ever jumps. Type 2 is the stretch down into
   a dive. A leap is five keys that know each other by the same id (lid): 3 a run down to gather speed, 1 up and out to
   the top (y for one that leaps, yr for one that rolls), 4 down and in, 5 up to just under the surface again. In the
   air it goes as a thing thrown: at an even pace over the water (vx) along a parabola that gravity bends (pa: 1 the
   parabola ends the stretch, 2 it begins it; its first fifth or so, as the body leaves the water, is rounded:
   ARC_ROUND) */
const ARC_ROUND = 0.25,
  ARC_SLOPE = 1 / (2 * ARC_ROUND - ARC_ROUND * ARC_ROUND),
  ARC_CURVE = 2 * ARC_SLOPE * ARC_ROUND,
  arc = t => {
    const rounded = 1 - ARC_ROUND;
    return t < rounded
      ? (ARC_CURVE * t * t) / 2
      : (ARC_CURVE * rounded * rounded) / 2 + t - rounded - (ARC_SLOPE * (ARC_ROUND ** 3 - (1 - t) ** 3)) / 3;
  },
  ARC_TOTAL = arc(1),
  GRAVITY = 9.81;
const ease = x => x * x * x - (x * x * x * x) / 2;
function profile(t, rampIn, rampOut, parabola) {
  const easeIn = parabola === 2 ? arc : ease,
    easeOut = parabola === 1 ? arc : ease,
    areaIn = parabola === 2 ? ARC_TOTAL : 0.5,
    areaOut = parabola === 1 ? ARC_TOTAL : 0.5,
    middle = 1 - rampIn - rampOut;
  let grown;
  if (t < rampIn) grown = rampIn * easeIn(t / rampIn);
  else if (t <= 1 - rampOut) grown = rampIn * areaIn + t - rampIn;
  else grown = rampIn * areaIn + middle + rampOut * (areaOut - easeOut((1 - t) / rampOut));
  return grown / (rampIn * areaIn + middle + rampOut * areaOut);
}
/* a bout: some breaths, then a dive and a long stretch down, and up again to just under the surface */
function bout(group, build, depth, length, show) {
  const keys = group.keys,
    last = keys[keys.length - 1];
  let x = last.x;
  const slope = Math.tan((build.a * PI) / 180),
    cruiseY = -(depth * 0.5 + 0.5 + 0.05 * length),
    peakY = -depth * 0.5 + build.show * depth,
    diveY = -(length * 0.6 + 5),
    climbLength = (cruiseY - diveY) / (0.5 * Math.tan(0.35));
  const key = (dx, y, rampIn = 0.5, rampOut = 0.5, t = 0, rollY = y, extra) => {
    x += Math.max(dx, 0.5);
    keys.push({x, y, q0: rampIn, q1: rampOut, t, yr: rollY, id: group.kid++, ...extra});
  };
  if (last.y < cruiseY - 0.5) key(climbLength, cruiseY);
  const breathCount = show ? 2 : build.nb[0] + Math.floor(random() * (build.nb[1] - build.nb[0] + 1));
  for (let i = 0; i < breathCount; i++) {
    const lastBreath = i === breathCount - 1,
      breathRun = (peakY - cruiseY) / (0.5 * slope),
      leap = build.leap > 0 && !lastBreath,
      apexY = depth * 0.5 + build.lh * (0.8 + 0.4 * random());
    key(
      Math.max(
        0.5, (show ? build.ib * 0.6 : build.ib * (0.8 + 0.4 * random())) * build.v - (leap ? 16 : 2 * breathRun)
      ),
      cruiseY
    );
    /* a leap, at 45 degrees out of the water: the pace is what carries it as high as apexY */
    if (leap) {
      const leapUp = 4,
        leapStart = 0.6,
        leapY = -(leapUp / 2 + leapStart),
        parabolaHeight = apexY / ARC_TOTAL,
        leapRun = leapUp + leapStart + parabolaHeight,
        leapExtra = {lid: group.kid, vx: Math.sqrt((GRAVITY * parabolaHeight) / ARC_CURVE), pw: parabolaHeight};
      key(4.5, leapY, 0.5, 0.5, 3, cruiseY, leapExtra);
      key(leapRun, apexY, leapUp / leapRun, parabolaHeight / leapRun, 1, peakY, {...leapExtra, pa: 1});
      key(leapRun, leapY, parabolaHeight / leapRun, leapUp / leapRun, 4, cruiseY, {...leapExtra, pa: 2});
      key(5, cruiseY, 0.5, 0.5, 5, cruiseY, leapExtra);
      continue;
    }
    key(breathRun, lastBreath ? peakY + 0.12 * depth : peakY);
    if (!lastBreath) key(breathRun, cruiseY);
    else {
      /* the dive: from level it bends down quickly (over some third of its length), then goes straight down */
      const dy = peakY + 0.12 * depth - diveY,
        tanDive = Math.tan((build.dang * PI) / 180),
        bendRadius = (Math.max(0.9 * length, 6) * build.dang * PI) / 180;
      let dx = dy / tanDive / 0.7,
        rampIn = 0.3;
      for (let k = 0; k < 4; k++) {
        rampIn = clamp(bendRadius / dx, 0.05, 0.65);
        dx = dy / tanDive / (1 - rampIn / 2 - 0.125);
      }
      group.dv.push(x);
      key(dx, diveY, rampIn, 0.25, 2);
      key((show ? 8 : build.dive[0] + random() * (build.dive[1] - build.dive[0])) * build.v - dx - climbLength, diveY);
    }
  }
}
/* where its way takes it in so many seconds (into o: x, z, and how fast it goes there, x and z) */
export function sails(group, animal, seconds, out) {
  const build = frame(group.d),
    along = animal.X + build.v * 0.95 * seconds - group.d.size * 0.2;
  wayAt(group.rt, along, animal.lat);
  out[0] = wayPoint[0];
  out[1] = wayPoint[1];
  out[2] = Math.cos(wayPoint[2]) * build.v;
  out[3] = Math.sin(wayPoint[2]) * build.v;
  return out;
}
/* when this animal will show at the surface in the seconds to come, for the eye that waits for it (visit.js): of each
   breath how many seconds from now, and where */
export function breaths(group, animal, secs) {
  const build = frame(group.d),
    length = group.d.size,
    depth = build.deep * length,
    keys = group.keys,
    list = [];
  if (!keys) return list;
  while (keys[keys.length - 1].x < animal.X + secs * build.v * 1.2) bout(group, build, depth, length, false);
  let t = 0,
    x = animal.X,
    y = keys[animal.keyIndex - 1] ? keys[animal.keyIndex - 1].y : keys[animal.keyIndex].y;
  for (let i = animal.keyIndex; i < keys.length && t < secs; i++) {
    const key = keys[i];
    if (leapsAt(animal, key)) {
      const x0 = keys[i - 1] ? keys[i - 1].x : x;
      for (let j = 0; j < 8; j++)
        t +=
          (key.x - x) / 8 / lerp(build.v, key.vx, leapPace(key, (lerp(x, key.x, (j + 0.5) / 8) - x0) / (key.x - x0)));
    } else t += Math.hypot(key.x - x, i > animal.keyIndex ? keyY(animal, key) - y : 0) / build.v;
    x = key.x;
    y = keyY(animal, key);
    if (y > -depth * 0.5) {
      wayAt(group.rt, x - length * 0.3, animal.lat);
      list.push([t, wayPoint[0], wayPoint[1]]);
    }
  }
  return list;
}
/* the height of the way at X for this animal: from its keys (kp: the stretch it is in) */
function yAt(group, animal, along) {
  const keys = group.keys;
  while (animal.keyIndex < keys.length - 1 && keys[animal.keyIndex].x <= along) animal.keyIndex++;
  const nextKey = keys[animal.keyIndex],
    prevKey = keys[animal.keyIndex - 1] || nextKey;
  if (nextKey === prevKey || along >= nextKey.x) return keyY(animal, nextKey);
  const t = clamp((along - prevKey.x) / (nextKey.x - prevKey.x), 0, 1);
  return lerp(keyY(animal, prevKey), keyY(animal, nextKey), profile(t, nextKey.q0, nextKey.q1, nextKey.pa));
}
/* the same anywhere along the way, for the body: the stretch found by halving */
function yAny(group, animal, along) {
  const keys = group.keys;
  let lo = 0,
    hi = keys.length - 1;
  if (along >= keys[hi].x) return keyY(animal, keys[hi]);
  if (along <= keys[0].x) return keyY(animal, keys[0]);
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (keys[mid].x <= along) lo = mid;
    else hi = mid;
  }
  const prevKey = keys[lo],
    nextKey = keys[hi],
    t = (along - prevKey.x) / (nextKey.x - prevKey.x);
  return lerp(keyY(animal, prevKey), keyY(animal, nextKey), profile(t, nextKey.q0, nextKey.q1, nextKey.pa));
}
/* does this animal leap at this key; and how much of the pace of a leap it has, t of the way along the stretch to it */
const leapsAt = (animal, key) => key.lid !== undefined && hash(animal.seed * 97.1 + key.lid * 13.7) < animal.lp;
const leapPace = (key, t) => (key.t === 3 ? smooth(0, 1, t) : key.t === 5 ? 1 - smooth(0, 1, t) : 1);
const keyY = (animal, key) => (key.lid !== undefined && !leapsAt(animal, key) ? key.yr : key.y);

/* WHAT ONE ANIMAL DOES at the surface, each frame: the group goes on along its way; each animal keeps the heights its
   head has passed (ty, and the length along them, tA), and its body is laid along them, each part as far behind the
   head as it is along the body. Out: the spine, from the snout (0) to the tips of the flukes (N), in animal.P, with
   which way is forward (animal.F), up (animal.U) and to its right (animal.R) at each place */
export function surface(group, def, time, dt) {
  const build = frame(def),
    length = def.size;
  if (!group.rt) {
    group.rt = group.show
      ? {line: 1, cx: group.x, cz: group.z, h: group.list[0].h || 0, dir: 1, need: 2.5}
      : ring(group, def, build, length);
    group.keys = [{x: -4 * length, y: -(length * 0.6 + 5), q0: 0.5, q1: 0.5, t: 0, yr: -(length * 0.6 + 5), id: 0}];
    group.kid = 1;
    group.dv = [];
    group.X = 0;
    bout(group, build, build.deep * length, length, !!group.show);
    group.X = group.show
      ? group.keys[1].x + 2
      : group.keys[1].x + random() * (group.keys[group.keys.length - 1].x - group.keys[1].x);
    const gap = length >= 5 ? length * 1.7 : length * 1.4;
    group.list.forEach((animal, i) => {
      animal.off = group.show ? 0 : i * gap * (0.8 + 0.4 * random()) + (length < 5 ? random() * 6 : 0);
      animal.lat = group.show ? 0 : i ? (random() - 0.5) * (length >= 5 ? length * 0.9 : 7) : 0;
      animal.lp = group.leap ? 1 : build.leap;
      animal.keyIndex = 1;
      animal.dX = length / 600;
      animal.trailCount = 0;
      animal.tx0 = 0;
      animal.ty = new Float32Array(1600);
      animal.trackLength = new Float64Array(1600);
      animal.P = new Float32Array(3 * SEGMENTS + 3);
      animal.F = new Float32Array(3 * SEGMENTS + 3);
      animal.U = new Float32Array(3 * SEGMENTS + 3);
      animal.R = new Float32Array(3 * SEGMENTS + 3);
      animal.yb = -9;
      animal.ysn = -9;
      animal.blows = [];
      animal.marks = [];
      animal.spl = [];
      animal.top = -9;
      animal.X = group.X - animal.off;
    });
  }
  /* each goes on at its pace along the way, slower over the ground where it goes down a slope (its pace is along the
     way). One that has leapt is ahead of its place in the pod: it goes a little slower until the others are up with it,
     and they a little faster */
  let mean = 0;
  for (const animal of group.list) mean += (animal.X + animal.off) / group.list.length;
  if (!group.hold)
    for (const animal of group.list) {
      const slope =
          animal.trailCount > 1 ? (animal.ty[animal.trailCount - 1] - animal.ty[animal.trailCount - 2]) / animal.dX : 0,
        want =
          build.v * (build.leap > 0 && !group.show ? 1 - clamp((animal.X + animal.off - mean) * 0.06, -0.3, 0.3) : 1),
        rate = Math.min(1, Math.min(dt, 0.1) * 0.7);
      /* its pace along the way eased in two stages, so that not even how fast it speeds up jumps; over the ground it
         goes slower where the way is steep */
      if (animal.vv === undefined) animal.vv = animal.v1 = want;
      animal.v1 += (want - animal.v1) * rate;
      animal.vv += (animal.v1 - animal.vv) * rate;
      let v = animal.vv / Math.sqrt(1 + slope * slope);
      const nextKey = group.keys[animal.keyIndex],
        prevKey = group.keys[animal.keyIndex - 1];
      if (prevKey && leapsAt(animal, nextKey) && animal.xm !== undefined) {
        /* it is the middle of the body that flies as a thing thrown, not the snout */
        const j = clamp(Math.floor((animal.xm - animal.tx0) / animal.dX), 0, animal.trailCount - 2),
          middleSlope = (animal.ty[j + 1] - animal.ty[j]) / animal.dX;
        v = lerp(
          v, nextKey.vx * Math.sqrt((1 + middleSlope * middleSlope) / (1 + slope * slope)),
          leapPace(nextKey, clamp((animal.X - prevKey.x) / (nextKey.x - prevKey.x), 0, 1))
        );
      }
      animal.X += v * Math.min(dt, 0.1);
    }
  let rearX = 1e9,
    frontX = -1e9;
  for (const animal of group.list) {
    rearX = Math.min(rearX, animal.X);
    frontX = Math.max(frontX, animal.X);
  }
  /* more keys ahead of the first, fewer behind the last */
  const lead = frontX + 3 * length;
  while (group.keys[group.keys.length - 1].x < lead) bout(group, build, build.deep * length, length, !!group.show);
  if (
    group.keys.length > 60 &&
    group.list.every(a => a.keyIndex > 45)
  ) /* a leap is five keys close together: enough of them stay for the tail, and for the dives behind it */
  {
    group.keys.splice(0, 30);
    for (const animal of group.list) animal.keyIndex -= 30;
    group.dv = group.dv.filter(x => x > rearX - length * 20);
  }
  for (const animal of group.list) follow(group, animal, def, build, length, time);
}
function follow(group, animal, def, build, length, time) {
  const along = animal.X,
    step = animal.dX,
    route = group.rt;
  if (animal.trailCount === 0) {
    animal.tx0 = along - 1.3 * length;
    animal.keyIndex = 1;
    animal.ty[0] = yAt(group, animal, animal.tx0);
    animal.trackLength[0] = 0;
    animal.trailCount = 1;
  }
  while (animal.tx0 + (animal.trailCount - 1) * step < along + step) {
    if (animal.trailCount >= 1600) {
      animal.ty.copyWithin(0, 800);
      animal.trackLength.copyWithin(0, 800);
      animal.tx0 += 800 * step;
      animal.trailCount -= 800;
    }
    const cell = animal.trailCount,
      y = yAt(group, animal, animal.tx0 + cell * step);
    animal.ty[cell] = y;
    animal.trackLength[cell] = animal.trackLength[cell - 1] + Math.hypot(step, y - animal.ty[cell - 1]);
    animal.trailCount++;
  }
  const points = animal.P,
    forwards = animal.F,
    ups = animal.U,
    rights = animal.R,
    headIndex = (along - animal.tx0) / step,
    headCell = Math.min(Math.floor(headIndex), animal.trailCount - 2),
    headFrac = headIndex - headCell,
    headLength = lerp(animal.trackLength[headCell], animal.trackLength[headCell + 1], headFrac);
  let j = headCell,
    top = -9;
  for (let i = 0; i <= SEGMENTS; i++) {
    const lengthAt = headLength - (i / SEGMENTS) * length;
    if (animal.trackLength[j] > lengthAt) {
      let lo = 0,
        hi = j;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (animal.trackLength[m] > lengthAt) hi = m;
        else lo = m;
      }
      j = lo;
    }
    const frac = clamp(
      (lengthAt - animal.trackLength[j]) / (animal.trackLength[j + 1] - animal.trackLength[j] || 1), 0, 1
    ),
      alongAt = animal.tx0 + (j + frac) * step,
      y = yAny(group, animal, alongAt);
    if (group.show === 1) route.x0 = 0;
    wayAt(route, group.show === 1 ? alongAt - along : alongAt, animal.lat);
    points[i * 3] = wayPoint[0];
    points[i * 3 + 1] = SEA + y;
    points[i * 3 + 2] = wayPoint[1];
    if (i === 5) animal.xm = alongAt;
  }
  /* the tail on a deep dive: it straightens out from the tail stock and lifts as the body goes down, so that the flukes
     rise from the water and slide down into it */
  if (build.fl > 0) {
    const bendAt = 7,
      alongBend = animal.xm - 0.2 * length;
    let w = 0;
    for (const diveX of group.dv)
      w = Math.max(
        w,
        smooth(diveX - 0.4 * length, diveX + 0.15 * length, alongBend) *
          (1 - smooth(diveX + 2 * length, diveX + 3 * length, alongBend))
      );
    if (w > 0) {
      const base = bendAt * 3,
        dx = points[base - 3] - points[base + 3],
        dy = points[base - 2] - points[base + 4],
        dz = points[base - 1] - points[base + 5],
        run = Math.hypot(dx, dz) || 1e-6,
        pitch = Math.atan2(dy, run) - build.fl * w,
        bend = pitch > -1 ? pitch : -1 - 0.45 * Math.tanh((-1 - pitch) / 0.45),
        cosBend = Math.cos(bend),
        sinBend = Math.sin(bend);
      for (let i = bendAt + 1; i <= SEGMENTS; i++) {
        const back = ((i - bendAt) / SEGMENTS) * length,
          index = i * 3;
        points[index] = lerp(points[index], points[base] - (dx / run) * cosBend * back, w);
        points[index + 1] = lerp(points[index + 1], points[base + 1] - sinBend * back, w);
        points[index + 2] = lerp(points[index + 2], points[base + 2] - (dz / run) * cosBend * back, w);
      }
    }
  }
  /* over the bed: where the water is shallower than its dive is deep (the shelf of a reef), it goes along over the
     bottom with room for its belly and flippers, and no higher for that than where it cruises. From the air nobody saw
     that it swam through the sand; an eye under the sea does (the owner, 2026-12-21) */
  const room = build.deep * length * 0.9 + 0.5,
    cruise = SEA - (build.deep * length * 0.5 + 0.5 + 0.05 * length);
  for (let i = 0; i <= SEGMENTS; i++) {
    const index = i * 3,
      lowest = Math.min(heightAt(points[index], points[index + 2]) + room, cruise);
    if (points[index + 1] < lowest + 1) {
      /* eased over the last metre, so that its way has no kink where it meets the bed */
      const over = Math.max(points[index + 1] - lowest, 0);
      points[index + 1] = lowest + 0.5 * (over * over + 1);
    }
  }
  frames(animal, build, length);
  /* a spinner dolphin turns over in the air */
  if (build.spin && animal.lp > 0) {
    const keys = group.keys;
    let turn = 0;
    for (let k = Math.max(1, animal.keyIndex - 3); k < keys.length && keys[k - 1].x < animal.xm + length; k++) {
      const key = keys[k];
      if (key.t === 1 && leapsAt(animal, key)) turn += TAU * smooth(key.x - key.pw, key.x + key.pw, animal.xm);
    }
    if (turn) spin(animal, turn);
  }
  for (let i = 0; i <= SEGMENTS; i++)
    top = Math.max(
      top, points[i * 3 + 1] + Math.abs(ups[i * 3 + 1]) * halfDepth(build, i / SEGMENTS) * build.deep * length
    );
  animal.top = top;
  /* the blow: once each time the blowhole comes out of the water; and where the tail goes down after a roll, a smooth
     patch on the water */
  if (build.blow) {
    const holeIndex = Math.round(build.hole * SEGMENTS),
      holeY = points[holeIndex * 3 + 1] + ups[holeIndex * 3 + 1] * halfDepth(build, build.hole) * build.deep * length;
    if (holeY > SEA - 0.05 && animal.yb <= SEA - 0.05 && ups[holeIndex * 3 + 1] > 0.6 && points[1] < SEA + 0.5) {
      animal.blows.push({
        t: time, x: points[holeIndex * 3], z: points[holeIndex * 3 + 2], fx: forwards[holeIndex * 3],
        fz: forwards[holeIndex * 3 + 2]
      });
      if (animal.blows.length > 3) animal.blows.shift();
    }
    animal.yb = holeY;
  }
  const tailY = points[SEGMENTS * 3 + 1];
  if (length >= 4 && animal.ytl > SEA && tailY <= SEA) {
    animal.marks.push({t: time, x: points[SEGMENTS * 3], z: points[SEGMENTS * 3 + 2], r: length * 0.25});
    if (animal.marks.length > 3) animal.marks.shift();
  }
  animal.ytl = tailY;
  /* a leap ends in a splash: where the snout of one that flew goes back into the water (k: how large, by the animal's
     size) */
  const snoutY = points[1];
  if (animal.ysn > SEA && snoutY <= SEA && forwards[1] < -0.25 && top > SEA + build.deep * length * 0.7) {
    animal.spl.push({
      t: time, x: points[0], z: points[2], fx: forwards[0], fz: forwards[2],
      k: Math.sqrt(length / 2.8) * (0.85 + 0.3 * hash(animal.seed * 53.1 + time))
    });
    if (animal.spl.length > 2) animal.spl.shift();
  }
  animal.ysn = snoutY;
}
/* forward, up and right at each place of the spine */
function frames(animal, build, length) {
  const points = animal.P,
    forwards = animal.F,
    ups = animal.U,
    rights = animal.R;
  for (let i = 0; i <= SEGMENTS; i++) {
    const before = Math.max(i - 1, 0) * 3,
      after = Math.min(i + 1, SEGMENTS) * 3,
      o = i * 3;
    let fx = points[before] - points[after],
      fy = points[before + 1] - points[after + 1],
      fz = points[before + 2] - points[after + 2];
    const norm = Math.hypot(fx, fy, fz) || 1;
    fx /= norm;
    fy /= norm;
    fz /= norm;
    forwards[o] = fx;
    forwards[o + 1] = fy;
    forwards[o + 2] = fz;
    /* up: square to forward, in the upright plane that holds it */
    let ux = -fx * fy,
      uy = 1 - fy * fy,
      uz = -fz * fy;
    const upLen = Math.hypot(ux, uy, uz);
    if (upLen < 1e-3) {
      ux = ups[o - 3] || 0;
      uy = ups[o - 2] || 1;
      uz = ups[o - 1] || 0;
    } else {
      ux /= upLen;
      uy /= upLen;
      uz /= upLen;
    }
    ups[o] = ux;
    ups[o + 1] = uy;
    ups[o + 2] = uz;
    rights[o] = fy * uz - fz * uy;
    rights[o + 1] = fz * ux - fx * uz;
    rights[o + 2] = fx * uy - fy * ux;
  }
}
function spin(animal, turn) {
  const ups = animal.U,
    rights = animal.R,
    cosTurn = Math.cos(turn),
    sinTurn = Math.sin(turn);
  for (let i = 0; i <= SEGMENTS; i++) {
    const o = i * 3;
    for (let k = 0; k < 3; k++) {
      const upValue = ups[o + k],
        rightValue = rights[o + k];
      ups[o + k] = upValue * cosTurn + rightValue * sinTurn;
      rights[o + k] = rightValue * cosTurn - upValue * sinTurn;
    }
  }
}

/* UNDER WATER the animal swims with fishes.js (swim): its spine from where it is and how it heads and pitches, the beat
   of its flukes up and down, and how it curls into a turn */
export function underSpine(animal, def) {
  const build = frame(def),
    fishBuild = fishFrame(def),
    size = def.size * animal.s,
    length = size;
  if (!animal.P) {
    animal.P = new Float32Array(3 * SEGMENTS + 3);
    animal.F = new Float32Array(3 * SEGMENTS + 3);
    animal.U = new Float32Array(3 * SEGMENTS + 3);
    animal.R = new Float32Array(3 * SEGMENTS + 3);
  }
  const cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h),
    pitch = animal.pitch || 0,
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    forwardX = cosHeading * cosPitch,
    forwardY = sinPitch,
    forwardZ = sinHeading * cosPitch,
    upX = -cosHeading * sinPitch,
    upY = cosPitch,
    upZ = -sinHeading * sinPitch,
    rightX = -sinHeading,
    rightZ = cosHeading,
    phase = TAU * animal.cycle,
    amount = animal.am,
    curl = clamp((animal.k || 0) * 1.3, -0.5 / size, 0.5 / size);
  for (let i = 0; i <= SEGMENTS; i++) {
    const u = i / SEGMENTS,
      along = size * (0.5 - u),
      lift =
        size *
        fishBuild.amp *
        amount *
        (fishBuild.h0 + (1 - fishBuild.h0) * Math.pow(u, fishBuild.bp)) *
        Math.sin(phase - fishBuild.kw * u),
      bent = size * (u - 0.45),
      sway = curl * bent * bent * 0.5,
      o = i * 3;
    animal.P[o] = animal.x + forwardX * along + upX * lift + rightX * sway;
    animal.P[o + 1] = animal.y + forwardY * along + upY * lift;
    animal.P[o + 2] = animal.z + forwardZ * along + upZ * lift + rightZ * sway;
  }
  frames(animal, build, length);
  animal.top = -1e9;
}

/* THE PAINT. A stroke through three points, each given by how far along the body it is (u, from the snout), how far up
   (v, in shares of its depth) and to its right (w, metres), on the spine; lift brings it toward the eye by that share
   of the length, so that what lies on the body is painted over it. Above the water a stroke that lies wholly under it
   is not put down at all */
let strokes = null,
  opacity = 1,
  birth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0,
  bodyLength = 1,
  bodyDepth = 1,
  paintedAnimal = null,
  paintedBuild = BASE,
  hideBelowWater = false;
const toEye = [0, 0, 1],
  spinePlace = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  P0 = [0, 0, 0],
  P1 = [0, 0, 0],
  P2 = [0, 0, 0],
  normal = [0, 0, 0],
  layNormal = [0, 0, 0];
/* the spine at u (into spinePlace: place, forward, up, right) */
function locate(u) {
  const scaled = clamp(u, 0, 1) * SEGMENTS,
    i = Math.min(Math.floor(scaled), SEGMENTS - 1),
    t = scaled - i,
    o = i * 3,
    points = paintedAnimal.P,
    forwards = paintedAnimal.F,
    ups = paintedAnimal.U,
    rights = paintedAnimal.R,
    beyond = u < 0 ? u * bodyLength : u > 1 ? (u - 1) * bodyLength : 0;
  for (let k = 0; k < 3; k++) {
    spinePlace[3 + k] = lerp(forwards[o + k], forwards[o + 3 + k], t);
    spinePlace[6 + k] = lerp(ups[o + k], ups[o + 3 + k], t);
    spinePlace[9 + k] = lerp(rights[o + k], rights[o + 3 + k], t);
    spinePlace[k] = lerp(points[o + k], points[o + 3 + k], t) - spinePlace[3 + k] * beyond;
  }
}
function bodyPoint(u, v, w, out) {
  locate(u);
  const lift = v * bodyDepth;
  for (let k = 0; k < 3; k++) out[k] = spinePlace[k] + spinePlace[6 + k] * lift + spinePlace[9 + k] * w;
}
function stroke(u0, v0, w0, u1, v1, w1, u2, v2, w2, w, c1, c2, shape, dry, lift, op) {
  const index = strokeIndex++;
  if (op <= 0.004) return -1;
  bodyPoint(u0, v0, w0, P0);
  bodyPoint(u1, v1, w1, P1);
  bodyPoint(u2, v2, w2, P2);
  if (hideBelowWater && Math.max(P0[1], P1[1], P2[1]) + w * 0.5 < SEA) return -1;
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  const placed = put(
    strokes, P0[0] + liftX, P0[1] + liftY, P0[2] + liftZ, P1[0] + liftX, P1[1] + liftY, P1[2] + liftZ, P2[0] + liftX,
    P2[1] + liftY, P2[2] + liftZ, w, c1, c2, shape, birth, dry, opacity * op, (strokeSeed + index * 0.0731) % 1
  );
  /* of a large whale each stroke is a piece of its body only (brush.js): over a dolphin the ripples of light may run */
  if (bodyLength > 6) pieceOf(strokes, placed);
  return placed;
}
/* a direction in the body's own frame at u (forward, up, right), and how far it faces the eye */
function setNormal(u, forwardPart, upPart, sidePart) {
  locate(u);
  for (let k = 0; k < 3; k++)
    normal[k] = spinePlace[3 + k] * forwardPart + spinePlace[6 + k] * upPart + spinePlace[9 + k] * sidePart;
  return normal[0] * toEye[0] + normal[1] * toEye[1] + normal[2] * toEye[2];
}
/* the last stroke lies in that plane, tilted a little toward the eye, so that edge-on it is a thin line and never
   nothing */
function layOn(index, u, forwardPart, upPart, sidePart, tilt = 0.22) {
  if (index < 0) return;
  const facing = setNormal(u, forwardPart, upPart, sidePart),
    signedTilt = facing < 0 ? -tilt : tilt;
  for (let k = 0; k < 3; k++) layNormal[k] = normal[k] + toEye[k] * signedTilt;
  const norm = Math.hypot(layNormal[0], layNormal[1], layNormal[2]);
  layNormal[0] /= norm;
  layNormal[1] /= norm;
  layNormal[2] /= norm;
  lie(strokes, index, layNormal);
}
const side = (index, u) => layOn(index, u, 0, 0, 1),
  flat = (index, u) => layOn(index, u, 0, 1, 0),
  across = (index, u) => layOn(index, u, 1, 0, 0);
const inLight = (albedo, light, strength = 1) =>
  capped([albedo[0] * light[0] * strength, albedo[1] * light[1] * strength, albedo[2] * light[2] * strength]);
function lightAt(u, forwardPart, upPart, sidePart, y) {
  setNormal(u, forwardPart, upPart, sidePart);
  return lit(FULL_LIGHT, [normal[0], normal[1], normal[2]], 1, y);
}
let massShown = 0,
  detailShown = 0,
  fineShown = 0;
/* A BAND ALONG THE WHOLE BODY, in two strokes: its middle lies at v (in shares of the half depth: 0 the middle of the
   flank, 1 the line of the back), and it is thick (in shares of the depth). The hind one is a flick, which tapers as a
   whale's body does; its blunt start lies inside the front one */
function band(v, thick, c1, c2, lift, strength) {
  const build = paintedBuild,
    {ns, mx} = build,
    end = 1 - build.tl + 0.04,
    /* where the round of the head is a stroke of its own (coat) the points of the bands stay inside it */
    start = ns + (build.coat ? 0.045 : -0.015);
  side(
    stroke(
      start, v * halfDepth(build, ns), 0, mx, v * 0.5, 0, 2 * mx - ns, v * halfDepth(build, 2 * mx - ns), 0,
      thick * bodyDepth, c1, c2, 2, 0.15, lift, strength
    ),
    mx
  );
  side(
    stroke(
      mx - 0.1, v * 0.48, 0, 0.6, v * halfDepth(build, 0.6), 0, end, v * 0.5 * build.ped, 0,
      thick * bodyDepth * (thick < 1 ? 0.9 : 0.98), c1, c2, 1, 0.15, lift, strength
    ),
    0.6
  );
}
/* the same from above or below, as broad as the body: v how high it lies */
function plate(v, breadth, c1, c2, lift, strength) {
  const build = paintedBuild,
    {ns, mx} = build,
    end = 1 - build.tl + 0.04;
  flat(
    stroke(
      ns - 0.01, v * halfDepth(build, ns), 0, mx, v * 0.5, 0, 2 * mx - ns, v * halfDepth(build, 2 * mx - ns),
      0, breadth,
      c1, c2, 2, 0.2, lift, strength
    ),
    mx
  );
  flat(
    stroke(
      mx - 0.1, v * 0.48, 0, 0.6, v * halfDepth(build, 0.6), 0, end, v * 0.5 * build.ped, 0, breadth * 0.96, c1, c2, 1,
      0.2, lift, strength
    ),
    0.6
  );
}

/* for a whale painted by spermwhale.js: a stroke by metres ahead of its middle, up and to its right, laid on the bent
   spine; and the eye and the sun as the animal has them at u along it */
const HAND = {
    ink: index => (strokeIndex = index),
    stroke: (a0, u0, s0, a1, u1, s1, a2, u2, s2, w, c1, c2, shape, dry, lift, op) =>
      stroke(
        0.5 - a0 / bodyLength, u0 / bodyDepth, s0, 0.5 - a1 / bodyLength, u1 / bodyDepth, s1, 0.5 - a2 / bodyLength,
        u2 / bodyDepth, s2, w, c1, c2, shape, dry, lift * 0.45, op
      )
  },
  PALE_LIP = [0.62, 0.6, 0.56],
  view = {ahead: 0, over: 0, beside: 1, sunAlong: 0, sunSide: 0};
function viewAt(u) {
  locate(u);
  const vx = cam.x - spinePlace[0],
    vy = cam.y - spinePlace[1],
    vz = cam.z - spinePlace[2],
    dist = Math.hypot(vx, vy, vz) || 1,
    toward = o => (spinePlace[o] * vx + spinePlace[o + 1] * vy + spinePlace[o + 2] * vz) / dist,
    sunward = o => spinePlace[o] * SUNH[0] + spinePlace[o + 1] * SUNH[1] + spinePlace[o + 2] * SUNH[2];
  view.ahead = toward(3);
  view.over = toward(6);
  view.beside = toward(9);
  view.sunAlong = sunward(3);
  view.sunSide = sunward(9);
  return view;
}

/* A WHALE OR A DOLPHIN, where its spine is. Far off a stroke or two along the back; near by its masses (the flank, the
   back from above with the sky on it when it is wet, the paler belly), its head, the fin on its back, flukes,
   flippers, an eye and its marks */
export function cetacean(layer, op, birthTime, animal, def, time) {
  const build = frame(def),
    size = def.size * (animal.s || 1),
    depth = size * build.deep;
  strokes = layer;
  opacity = op;
  birth = birthTime;
  strokeSeed = animal.seed;
  strokeIndex = 0;
  paintedAnimal = animal;
  bodyLength = size;
  bodyDepth = depth;
  paintedBuild = build;
  /* to an eye that is under the sea of a reef, or going through its surface, the whole animal is there */
  hideBelowWater = !UNDER && SUNKEN <= 0;
  const mid = 5 * 3,
    vx = cam.x - animal.P[mid],
    vy = cam.y - animal.P[mid + 1],
    vz = cam.z - animal.P[mid + 2],
    dist = Math.hypot(vx, vy, vz) || 1;
  toEye[0] = vx / dist;
  toEye[1] = vy / dist;
  toEye[2] = vz / dist;
  toEyeX = toEye[0] * size;
  toEyeY = toEye[1] * size;
  toEyeZ = toEye[2] * size;
  const screenSize = ((size / dist) * 0.4663) / Math.tan((cam.fov * PI) / 360);
  massShown = smooth(0.008, 0.013, screenSize);
  detailShown = smooth(0.02, 0.036, screenSize);
  fineShown = smooth(0.05, 0.09, screenSize);
  const lightY = UNDER ? animal.P[mid + 1] : SEA + 1,
    eyeSide = setNormal(0.4, 0, 0, 1),
    sideSign = eyeSide < 0 ? -1 : 1,
    facingAhead = Math.abs(setNormal(0.4, 1, 0, 0)),
    facingUp = Math.abs(setNormal(0.4, 0, 1, 0)),
    flukeStart = 1 - build.tl,
    mx = build.mx;
  const lightSide = lightAt(0.4, 0, 0.3, sideSign, lightY),
    lightTop = lightAt(0.4, 0, 1, 0, lightY),
    lightBelly = mix3(lightAt(0.4, 0, -1, 0, lightY), lightSide, 0.55),
    sideColour = inLight(def.col, lightSide);
  /* the back is wet above the water, and has the sky in it */
  const sky = UNDER ? null : mix3(LIGHT.sky[4], LIGHT.sky[3], 0.5),
    topBase = inLight(def.col, lightTop),
    topColour = sky ? mix3(topBase, times(sky, 0.8), 0.16) : topBase,
    midColour = mix3(sideColour, topColour, 0.4),
    bellyColour = inLight(build.belly, lightBelly),
    capeColour = def.cape ? inLight(def.cape, lightSide) : null;
  const finColour = def.finc ? inLight(def.finc, lightSide) : capeColour || times(sideColour, 0.9),
    flukeUnder = def.fu ? inLight(def.fu, lightBelly) : mix3(sideColour, bellyColour, 0.45);
  /* FAR OFF: the back, in two strokes along the bent spine, and the fin on it */
  if (massShown < 1) {
    const w = lerp(depth, halfWidth(build, mx, depth) * 2, facingUp * facingUp),
      fade = 1 - massShown;
    strokeIndex = 0;
    stroke(0, 0, 0, mx, 0, 0, 2 * mx, 0, 0, w, midColour, sideColour, 2, 0.2, 0, fade);
    strokeIndex = 1;
    stroke(mx - 0.1, 0, 0, 0.6, 0, 0, flukeStart + 0.04, 0, 0, w, sideColour, midColour, 1, 0.2, 0, fade);
    if (build.dor) {
      const dorsal = build.dor,
        middle = (dorsal[0] + dorsal[1]) / 2,
        topHalf = halfDepth(build, middle);
      strokeIndex = 2;
      stroke(
        middle, topHalf * 0.5, 0, middle + dorsal[3] * 0.4, topHalf + dorsal[2] * 0.5, 0, dorsal[1] + dorsal[3],
        topHalf + dorsal[2], 0, (dorsal[1] - dorsal[0]) * size, finColour, finColour, 1, 0.3, 0.001,
        fade * smooth(0.004, 0.008, screenSize)
      );
    }
    if (build.fl && animal.P[SEGMENTS * 3 + 1] > SEA) {
      strokeIndex = 3;
      tail(build, size, depth, sideColour, flukeUnder, fade);
    }
  }
  if (massShown <= 0) return;
  if (build.head === 'box') {
    /* a wet skin is darker than a dry one, and shines: grey takes less of the colour of a low sun, or it was wood */
    const bare = mix3(lightSide, lightTop, 0.35),
      grey = (bare[0] + bare[1] + bare[2]) / 3,
      sun = sky ? times(mix3(bare, [grey, grey, grey], 0.5), 0.45) : bare,
      /* the sky in its wet back is light already: it goes in as the colour that this sun makes into it */
      wet = sky && [0, 1, 2].map(k => (sky[k] * 0.8) / Math.max(sun[k], 0.05));
    spermWhale(animal, size, HAND, viewAt, {bodyDetail: massShown, midDetail: detailShown, fineDetail: fineShown},
      (albedo, strength = 1) => inLight(albedo, sun, strength),
      {skin: def.col, belly: build.belly, lip: PALE_LIP, wet});
    return;
  }
  /* THE MASSES. One spindle: every band of it (the whole flank, the back, the belly, a cape) is two long strokes that
     follow the outline, one from the snout, deepest at mx, and one from there that tapers into the tail stock */
  const bodyStart = build.ns;
  strokeIndex = 10;
  band(0, 1.08, midColour, sideColour, 0, massShown);
  const breadth = lerp(1.5, 2.05, facingUp * facingUp) * halfWidth(build, mx, depth),
    below = setNormal(mx, 0, 1, 0) < 0;
  strokeIndex = 15;
  plate(below ? -0.62 : 0.62, breadth, below ? bellyColour : topColour, below ? bellyColour : midColour, 0.003,
    massShown * smooth(0.15, 0.5, facingUp));
  strokeIndex = 18;
  band(-0.6, 0.42, bellyColour, mix3(bellyColour, sideColour, 0.25), 0.004, massShown);
  /* the line of the back: what shows over the water is the solid middle of a stroke, and its edge the outline of the
     back; or the dark cape over it (a spinner's, a white-sided dolphin's, a porpoise's) */
  strokeIndex = 26;
  if (capeColour) band(0.6, 0.46, capeColour, capeColour, 0.005, massShown);
  else band(0.56, 0.48, mix3(sideColour, topColour, 0.45), midColour, 0.002, massShown);
  /* on it, the sky in the wet skin */
  if (sky && detailShown > 0) {
    strokeIndex = 21;
    side(
      stroke(
        bodyStart + 0.12, halfDepth(build, bodyStart + 0.12) * 0.62, 0, 0.42, halfDepth(build, 0.42) * 0.84, 0, 0.8,
        halfDepth(build, 0.8) * 0.75, 0, depth * 0.08, mix3(topColour, times(sky, 1.05), 0.3), topColour, 2,
        0.4, 0.0055,
        detailShown * 0.8
      ),
      0.42
    );
  }
  /* head-on: its depth, across */
  strokeIndex = 23;
  across(
    stroke(
      mx, -0.52, 0, mx - 0.02, 0, 0, mx, 0.52, 0, halfWidth(build, mx, depth) * 2.1, midColour, sideColour, 3,
      0.2, 0.005,
      massShown * smooth(0.75, 0.95, facingAhead)
    ),
    mx
  );
  head(animal, def, build, size, depth, sideColour, topColour, bellyColour, midColour, sideSign, lightSide);
  /* THE FIN on the back, a hump, the knuckles along the tail stock, a ridge */
  if (build.dor) {
    const dorsal = build.dor,
      middle = (dorsal[0] + dorsal[1]) / 2,
      topHalf = halfDepth(build, middle) * 0.9,
      half = dorsal[2] + (build.hump ? build.hump * 0.6 : 0),
      len = (dorsal[1] - dorsal[0]) * size;
    strokeIndex = 30;
    if (build.coat === 'porpoise') lowFin(build, size, topHalf, finColour, sideColour);
    else
      side(
        stroke(
          middle - (dorsal[1] - dorsal[0]) * 0.1, topHalf * 0.45, 0, middle + dorsal[3] * 0.25, topHalf + half * 0.45, 0,
          dorsal[1] + dorsal[3], topHalf + half, 0, len * 1.1, finColour, mix3(finColour, sideColour, 0.25), 1, 0.2,
          0.001, massShown
        ),
        middle
      );
    if (def.fin2) {
      const c2 = inLight(def.fin2, lightSide);
      strokeIndex = 31;
      side(
        stroke(
          middle + 0.02, topHalf + half * 0.1, 0, middle + dorsal[3] * 0.4 + 0.015, topHalf + half * 0.45, 0,
          dorsal[1] + dorsal[3] * 0.85, topHalf + half * 0.85, 0, len * 0.45, c2, c2, 2, 0.3, 0.003, massShown
        ),
        middle
      );
    }
  }
  if (build.hump) {
    const u = build.dor ? build.dor[0] : 0.62,
      t = halfDepth(build, u);
    strokeIndex = 32;
    side(
      stroke(
        u - 0.11, t * 0.7, 0, u - 0.02, t * 0.8 + build.hump * 0.5, 0, u + 0.07, t * 0.7, 0, depth * 0.3, midColour,
        sideColour, 0, 0.25, 0.001, massShown
      ),
      u
    );
  }
  if (build.knuck && detailShown > 0) {
    for (let k = 0; k < build.knuck; k++) {
      const u = lerp(build.hump ? 0.68 : 0.66, flukeStart - 0.04, k / (build.knuck - 1 || 1)),
        t = halfDepth(build, u);
      strokeIndex = 33 + k;
      side(
        stroke(
          u - 0.012, t * 0.95, 0, u, t + 0.1, 0, u + 0.012, t * 0.95, 0, size * 0.022, midColour, sideColour, 3, 0.3,
          0.002, detailShown
        ),
        u
      );
    }
  }
  if (build.ridge && detailShown > 0) {
    strokeIndex = 42;
    side(
      stroke(
        0.48, halfDepth(build, 0.48) * 0.98, 0, 0.6, halfDepth(build, 0.6) + 0.04, 0, 0.74,
        halfDepth(build, 0.74) * 0.98, 0, depth * 0.06, times(midColour, 0.92), sideColour, 1, 0.4, 0.002, detailShown
      ),
      0.6
    );
  }
  tail(build, size, depth, sideColour, flukeUnder, massShown);
  flippers(def, build, size, depth, sideColour, bellyColour, sideSign, lightSide);
  if (build.coat)
    coat(def, build, depth, lightSide, sideColour, bellyColour, capeColour || sideColour, sideSign);
  else marks(animal, def, build, size, depth, lightSide, sideColour, sideSign);
  /* an eye, on the side turned to the eye that looks */
  if (fineShown > 0) {
    const eyeU =
        build.head === 'bow'
          ? 0.31
          : build.head === 'melon' || build.head === 'round'
            ? bodyStart + (build.coat ? 0.085 : 0.07)
            : 0.24,
      eyeV =
        build.head === 'bow'
          ? -0.05
          : build.head === 'melon' || build.head === 'round'
            ? (build.coat ? 0.005 : -0.045)
            : -0.08,
      eyeW = sideSign * halfWidth(build, eyeU, depth) * SKIN,
      r = size * (build.head === 'melon' || build.head === 'round' ? 0.012 : 0.006);
    strokeIndex = 45;
    side(
      stroke(
        eyeU - r / size, eyeV, eyeW, eyeU, eyeV, eyeW, eyeU + r / size, eyeV, eyeW, r * 1.4,
        times(sideColour, 0.25), times(sideColour, 0.2), 3, 0.3, build.coat ? 0.0102 : 0.008,
        fineShown * smooth(0.25, 0.55, Math.abs(eyeSide))
      ),
      eyeU
    );
  }
}

/* The body is two flat masses through its middle, one upright and one level. Seen from a slant (an eye above it, a
   dolphin that turns over in its leap) both are foreshortened, and it is painted narrower than its true round: what
   were put out on the true skin would hang loose beside it. So the marks of the flank lie this far out (of half the
   breadth), and a flipper begins deeper still */
const SKIN = 0.45;

/* THE HEAD, by its kind */
function head(animal, def, build, size, depth, sideColour, topColour, bellyColour, midColour, sideSign, lightSide) {
  const kind = build.head,
    bodyStart = build.ns,
    dark = times(sideColour, 0.55),
    w0 = halfWidth(build, 0.12, depth),
    sideOn = smooth(0.25, 0.55, Math.abs(setNormal(0.15, 0, 0, 1)));
  if (kind === 'rostrum' || kind === 'narrow') {
    /* flat and pointed from above, the ridge before the blowholes, the line of the mouth */
    strokeIndex = 50;
    flat(
      stroke(
        -0.005, build.h0 * 0.4, 0, 0.12, halfDepth(build, 0.12) * 0.85, 0, 0.26, halfDepth(build, 0.26) * 0.9, 0,
        w0 * (kind === 'narrow' ? 1.3 : 1.8), topColour, midColour, 2, 0.3, 0.004, massShown
      ),
      0.12
    );
    strokeIndex = 51;
    side(
      stroke(
        0.17, halfDepth(build, 0.17) * 0.8, 0, 0.2, halfDepth(build, 0.2) * 0.94, 0, 0.23,
        halfDepth(build, 0.23) * 0.85, 0, depth * 0.12, midColour, topColour, 3, 0.3, 0.006, detailShown
      ),
      0.2
    );
    strokeIndex = 52;
    side(
      stroke(
        0.0, -0.02, sideSign * w0 * 0.4 * SKIN, 0.12, -0.12, sideSign * w0 * 0.9 * SKIN, 0.25, -0.16,
        sideSign * halfWidth(build, 0.25, depth) * SKIN, depth * 0.035, dark, dark, 1, 0.4, 0.007, detailShown * sideOn
      ),
      0.12
    );
    if (build.knob && detailShown > 0) {
      for (let k = 0; k < 7; k++) {
        const u = 0.02 + k * 0.025,
          sideways = (k % 2 ? 0.35 : -0.35) * halfWidth(build, u, depth);
        strokeIndex = 53 + k;
        flat(
          stroke(
            u - 0.006, halfDepth(build, u) * 0.95, sideways, u, halfDepth(build, u) * 1.02, sideways, u + 0.006,
            halfDepth(build, u) * 0.95, sideways, size * 0.012, times(topColour, 0.8), sideColour, 3, 0.3, 0.008,
            detailShown
          ),
          u
        );
      }
    }
  } else if (kind === 'bow') {
    /* the bowhead's great head: the crown over the blowholes, the line of the jaw bowed down and up, the white chin */
    strokeIndex = 50;
    side(
      stroke(
        -0.005, -0.06, 0, 0.19, 0.14, 0, 0.46, 0.16, 0, depth * 0.62, midColour, topColour, 2, 0.15, 0.003, massShown
      ),
      0.16
    );
    strokeIndex = 53;
    side(
      stroke(
        0.0, -0.1, 0, 0.17, -0.23, 0, 0.42, -0.2, 0, depth * 0.48, sideColour, midColour, 2, 0.15, 0.0025, massShown
      ),
      0.16
    );
    strokeIndex = 51;
    side(
      stroke(
        0.01, 0.02, sideSign * w0 * 0.5 * SKIN, 0.16, -0.26, sideSign * w0 * 0.95 * SKIN, 0.31, -0.02,
        sideSign * halfWidth(build, 0.31, depth) * SKIN, depth * 0.05, dark, dark, 1, 0.4, 0.007, detailShown * sideOn
      ),
      0.16
    );
    if (def.chin) {
      const colour = inLight(def.chin, lightSide);
      strokeIndex = 52;
      side(
        stroke(
          0.01, -0.1, 0, 0.07, -0.25, 0, 0.19, -0.35, 0, depth * 0.17, colour, times(colour, 0.95), 2, 0.25, 0.006,
          massShown
        ),
        0.07
      );
    }
    /* the crusts of a right whale: on the tip of the snout, in a row back to the blowholes, over the eye and along the jaw */
    if (def.callus) {
      const colour = inLight(def.callus, lightSide);
      [[0.02, -0.02, 0, 0.13], [0.058, 0.09, 0, 0.075], [0.1, 0.19, 0, 0.065], [0.15, 0.28, 0, 0.08], [0.2, 0.08, 0.72, 0.07],
        [0.05, -0.13, 0.5, 0.055], [0.11, -0.25, 0.72, 0.05]].forEach(([u, v, out, wide], i) => {
        strokeIndex = 54 + i;
        side(
          stroke(
            u - 0.017, v - 0.05, sideSign * w0 * out, u, v + 0.01, sideSign * w0 * out, u + 0.015, v + 0.02,
            sideSign * w0 * out,
            depth * wide, colour, times(colour, 0.85), 0, 0.5, 0.009, i < 4 ? massShown : massShown * sideOn
          ),
          u
        );
      });
    }
  } else if (kind === 'melon' || kind === 'round') {
    /* a dolphin's head: the forehead (the melon) rises steeply from the crease behind the beak and runs into the
       back; the beak before it, the upper jaw dark and the lower one paler and a little longer, with the line of the
       mouth between them turning up toward the eye. A porpoise and a narwhal have the forehead without the beak. From
       before: the round of the head, and the beak as a pale dot low in it */
    const beakLength = build.beak,
      beakY = -0.07,
      headOn = smooth(build.coat ? 0.78 : 0.6, build.coat ? 0.95 : 0.9, Math.abs(setNormal(0.1, 1, 0, 0))),
      top = halfDepth(build, bodyStart + 0.12) * 0.92,
      mouthFade = detailShown * sideOn,
      brow = def.cape ? mix3(midColour, inLight(def.cape, lightSide), 0.6) : midColour;
    strokeIndex = 50;
    if (build.coat) roundHead(def, build, size, depth, lightSide, sideColour, bellyColour, sideSign, mouthFade, headOn);
    else
      stroke(
        bodyStart, -0.01, 0, bodyStart + 0.07, build.mel * 0.4, 0, bodyStart + 0.24, 0.07, 0,
        depth * (0.36 + build.h0 * 0.35), brow, topColour, 0, 0.15, 0.003, massShown
      );
    if (beakLength > 0 && !build.coat) {
      const beakWidth = depth * lerp(0.19, 0.105, clamp((beakLength - 0.03) / 0.075, 0, 1)),
        jawColour = def.beakc ? inLight(def.beakc, lightSide) : sideColour,
        lowerColour = mix3(def.beakc ? jawColour : sideColour, bellyColour, 0.6);
      strokeIndex = 51;
      side(
        stroke(
          0.004, beakY, 0, beakLength * 0.5, beakY + 0.005, 0, beakLength + 0.045, beakY + 0.03, 0, beakWidth,
          jawColour, sideColour, 0, 0.2, 0.004, massShown
        ),
        beakLength * 0.5
      );
      strokeIndex = 52;
      side(
        stroke(
          -0.004, beakY - 0.085, 0, beakLength * 0.5, beakY - 0.09, 0, beakLength + 0.05, beakY - 0.1, 0,
          beakWidth * 0.7, lowerColour, mix3(lowerColour, bellyColour, 0.4), 0, 0.2, 0.0035, massShown
        ),
        beakLength * 0.5
      );
    }
    /* the line of the mouth */
    if (!build.coat) {
      strokeIndex = 53;
      side(
        stroke(
          beakLength > 0 ? 0.006 : bodyStart + 0.002, beakY - 0.05, sideSign * w0 * 0.5 * SKIN, bodyStart + 0.03,
          beakY - 0.058, sideSign * w0 * 0.8 * SKIN, bodyStart + 0.062, beakY - 0.02, sideSign * w0 * 0.95 * SKIN,
          depth * 0.028, dark, dark, 1, 0.35, 0.007, mouthFade
        ),
        bodyStart + 0.03
      );
    }
    strokeIndex = 54;
    across(
      stroke(
        bodyStart + 0.03, -0.3, 0, bodyStart + 0.02, 0.02, 0, bodyStart + 0.03, top * 0.95, 0,
        halfWidth(build, bodyStart + 0.1, depth) * 2, midColour, topColour, 3, 0.3, 0.004, massShown * headOn
      ),
      bodyStart + 0.03
    );
    if (beakLength > 0) {
      strokeIndex = 55;
      across(
        stroke(
          0.004, beakY - 0.12, 0, 0, beakY - 0.04, 0, 0.004, beakY + 0.04, 0, depth * 0.17,
          mix3(sideColour, bellyColour, 0.45), sideColour, 3, 0.3, 0.007, massShown * headOn
        ),
        0
      );
    }
  }
  /* a narwhal's tusk, on the left of its upper jaw, held a little up: a male's */
  if (build.tusk && animal.male && def.tusk) {
    const colour = inLight(def.tusk, lightSide, 1.1);
    strokeIndex = 60;
    stroke(
      0.01, -0.02, -depth * 0.12, -0.25, 0.2, -depth * 0.12, -0.52, 0.55, -depth * 0.12, size * 0.018, colour,
      times(colour, 0.9), 1, 0.35, 0.004, massShown
    );
  }
}
/* a porpoise's low three-cornered fin: a flick up its long front edge and one up its short back edge, to one tip,
   and one between them */
function lowFin(build, size, topHalf, finColour, sideColour) {
  const [from, to, height, rake] = build.dor,
    tipU = to + rake,
    tipV = topHalf + height,
    rootV = topHalf * 0.72;
  const edge = (u, breadth, lift) =>
    side(
      stroke(
        u, rootV, 0, (u + tipU) * 0.5, (rootV + tipV) * 0.5, 0, tipU, tipV, 0, breadth * size, finColour,
        mix3(finColour, sideColour, 0.25), 1, 0.2, lift, massShown
      ),
      u
    );
  edge(from, 0.055, 0.001);
  edge((from + to) * 0.5, 0.075, 0.0009);
  edge(to - 0.035, 0.075, 0.0011);
}
/* A ROUND HEAD whose dark crown runs on into the cape (coat): the front of it is one pale leaf bent round it, from the
   crown to the throat, and over that a dark one from the lip round the brow, so that nothing of it ends in a cut; the
   crown a third, along the back. They lie well apart (lift), or the pale shows through the dark when the head dips.
   From before these are edge-on, and the round of the head (headOn) stands for them.
   Then the short dark beak of a white-sided dolphin, and the mouth, which turns up at its corner */
function roundHead(def, build, size, depth, lightSide, sideColour, bellyColour, sideSign, mouthFade, headOn) {
  const start = build.ns,
    dark = def.cape ? inLight(def.cape, lightSide) : times(sideColour, 0.6),
    lips = times(dark, 0.7),
    pale = mix3(bellyColour, sideColour, 0.12),
    shown = massShown * (1 - 0.96 * headOn),
    cheek = halfWidth(build, start + 0.08, depth) * SKIN * sideSign,
    topAt = u => halfDepth(build, u);
  strokeIndex = 50;
  side(
    stroke(
      start + 0.11, topAt(start + 0.11) * 0.45, 0, start + 0.052, -0.06, 0, start + 0.15, -topAt(start + 0.15) * 0.8,
      0, size * 0.1, pale, pale, 2, 0.15, 0.006, shown
    ),
    start + 0.07
  );
  strokeIndex = 57;
  side(
    stroke(
      start + 0.024, -0.12, 0, start + 0.06, 0.1, 0, start + 0.21, topAt(start + 0.21) * 0.74, 0, size * 0.074, dark,
      dark, 2, 0.15, 0.0068, shown
    ),
    start + 0.07
  );
  strokeIndex = 51;
  side(
    stroke(
      start + 0.02, 0.1, 0, start + 0.13, topAt(start + 0.13) * 0.58, 0, start + 0.38, topAt(start + 0.38) * 0.66, 0,
      depth * 0.32, dark, dark, 2, 0.15, 0.0076, shown
    ),
    start + 0.13
  );
  if (build.beak > 0) {
    strokeIndex = 52;
    side(
      stroke(
        start + 0.1, -0.09, 0, start + 0.035, -0.105, 0, 0, -0.125, 0, depth * 0.2, dark, lips, 2, 0.2, 0.0084,
        shown
      ),
      start
    );
  }
  strokeIndex = 53;
  side(
    stroke(
      build.beak > 0 ? 0.004 : 0.014, -0.125, cheek * 0.5, start + 0.04, -0.155, cheek * 0.8, start + 0.08, -0.085,
      cheek, depth * 0.03, lips, lips, 1, 0.3, 0.0092, mouthFade
    ),
    start + 0.04
  );
  /* from before: the pale throat under the mouth */
  strokeIndex = 56;
  across(
    stroke(
      0.01, -0.47, 0, 0.005, -0.33, 0, 0.01, -0.19, 0, depth * 0.6, pale, mix3(pale, sideColour, 0.3), 3, 0.3, 0.0092,
      massShown * headOn
    ),
    0.01
  );
}
/* THE FLUKES, flat, from the notch out to their tips and swept back; from below (a humpback's) pale */
function tail(build, size, depth, sideColour, flukeUnder, fade) {
  const flukeStart = 1 - build.tl,
    halfSpan = build.span * size * 0.5,
    seenFromBelow = setNormal(flukeStart + build.tl * 0.5, 0, 1, 0) < 0,
    colour = seenFromBelow ? flukeUnder : sideColour;
  for (let k = 0; k < 2; k++) {
    const flukeSign = k ? 1 : -1;
    strokeIndex = 70 + k;
    flat(
      stroke(
        flukeStart - 0.01, 0, flukeSign * halfSpan * 0.08, flukeStart + build.tl * 0.45, 0, flukeSign * halfSpan * 0.6,
        1, 0, flukeSign * halfSpan, build.tl * size * 0.55, colour, mix3(colour, sideColour, 0.3), 1, 0.3, 0.001, fade
      ),
      flukeStart + build.tl * 0.5
    );
  }
  /* the tail stock runs into them */
  strokeIndex = 72;
  side(
    stroke(
      flukeStart - 0.26, 0, 0, flukeStart - 0.1, 0, 0, flukeStart + 0.07, 0, 0, depth * build.ped * 2.2, sideColour,
      sideColour, 2, 0.2, 0, fade
    ),
    flukeStart
  );
  /* a humpback's: broad, and their trailing edge ragged: teeth of unequal length that point back from it, longest near
     the notch */
  const teeth = detailShown * smooth(0.15, 0.4, Math.abs(setNormal(flukeStart + build.tl * 0.5, 0, 1, 0)));
  if (build.rag && teeth > 0)
    for (let k = 0; k < 2; k++) {
      const flukeSign = k ? 1 : -1;
      for (let j = 0; j < 4; j++) {
        const t = (j + 0.6) / 4.5,
          u = lerp(flukeStart + build.tl * 0.4, 1 - build.tl * 0.1, t),
          w = flukeSign * halfSpan * lerp(0.13, 0.84, t),
          toothLength = build.tl * (0.17 - 0.02 * j) * (1 + 0.3 * Math.sin(j * 2.4 + k * 1.3));
        strokeIndex = 61 + k * 4 + j;
        flat(
          stroke(
            u - toothLength * 0.6, 0, w * 0.96, u + toothLength * 0.2, 0, w, u + toothLength, 0, w * 1.02,
            build.tl * size * 0.17, colour, mix3(colour, sideColour, 0.3), 1, 0.3, 0.0012, fade * teeth
          ),
          u
        );
      }
    }
}
/* THE FLIPPERS: a humpback's long and pale */
function flippers(def, build, size, depth, sideColour, bellyColour, sideSign, lightSide) {
  const [u0, len, pale] = build.pec;
  if (len <= 0) return;
  const flipperLength = len * size,
    colour = pale && def.flip ? inLight(def.flip, lightSide) : mix3(sideColour, bellyColour, 0.2);
  for (let k = 0; k < 2; k++) {
    const flipSign = k ? sideSign : -sideSign,
      half = flipSign * halfWidth(build, u0, depth),
      w0 = half * 0.8;
    strokeIndex = 75 + k;
    const index = stroke(
      u0, -0.15, half * 0.2, u0 + len * 0.35, -0.45, w0 + flipSign * flipperLength * 0.45, u0 + len * 0.75, -0.55,
      w0 + flipSign * flipperLength * 0.75, flipperLength * (pale ? 0.2 : 0.4), k ? colour : times(colour, 0.85),
      colour, 2, 0.3, k ? 0.006 : -0.002, detailShown
    );
    layOn(index, u0 + len * 0.3, 0, 1, flipSign * 0.5, 0.3);
  }
}
/* COATS. A leaf along the flank: [from, how high, where its middle is, how high, to, how high, how broad (of the
   depth)]; the heights in shares of the half depth there. A border between dark and pale is a few such leaves that
   overlap, each lower and paler than the one before it: it slants, and is nowhere a line or a cut */
const COATS = {
  /* a porpoise: the pale flank rises from behind the eye to before the fin and sinks again toward the tail */
  porpoise: [[0.11, -0.12, 0.38, 0.22, 0.86, -0.02, 0.3], [0.12, -0.24, 0.36, 0.06, 0.8, -0.16, 0.3],
    [0.12, -0.38, 0.35, -0.12, 0.74, -0.3, 0.28]],
  /* a white-sided dolphin: the grey patch of the chest from the eye to under the fin, and that of the tail */
  sided: [[0.13, -0.16, 0.32, 0.02, 0.62, -0.26, 0.3], [0.16, -0.24, 0.3, -0.14, 0.52, -0.3, 0.26],
    [0.5, 0.36, 0.7, 0.1, 0.9, 0, 0.2]]
};
function coat(def, build, depth, lightSide, sideColour, bellyColour, capeColour, sideSign) {
  const visible = massShown * smooth(0.12, 0.4, Math.abs(setNormal(0.4, 0, 0, 1))),
    sided = build.coat === 'sided',
    grey = sided ? inLight(def.mk[0][5], lightSide, 0.56) : null,
    leaves = COATS[build.coat];
  const leaf = (u0, v0, u1, v1, u2, v2, broad, colour, lift, strength) =>
    side(
      stroke(
        u0, v0 * halfDepth(build, u0), sideSign * halfWidth(build, u0, depth) * 0.3, u1, v1 * halfDepth(build, u1),
        sideSign * halfWidth(build, u1, depth) * 0.3, u2, v2 * halfDepth(build, u2),
        sideSign * halfWidth(build, u2, depth) * 0.3, broad * depth, colour, colour, 2, 0.35, lift, strength
      ),
      u1
    );
  for (let j = 0; j < leaves.length; j++) {
    const [u0, v0, u1, v1, u2, v2, broad] = leaves[j];
    strokeIndex = 80 + j;
    leaf(
      u0, v0, u1, v1, u2, v2, broad, sided ? times(grey, 1 + 0.08 * j) : mix3(sideColour, bellyColour, 0.22 + 0.2 * j),
      0.0062 + 0.0008 * j, visible
    );
  }
  strokeIndex = 90;
  if (sided) {
    /* the pale line from the brow along the back, down into the patch of the tail; the dark line over the belly */
    leaf(0.13, 0.56, 0.36, 0.62, 0.66, 0.2, 0.07, grey, 0.0086, visible);
    leaf(0.08, -0.36, 0.32, -0.46, 0.8, -0.3, 0.05, capeColour, 0.0094, visible);
  } else leaf(0.085, -0.28, 0.17, -0.42, 0.27, -0.6, 0.05, sideColour, 0.0094, visible * detailShown * 0.8);
}
/* THE MARKS, from nature.js: ['s', from, to, how high (of the half depth), how broad (of the depth), colour] a stripe
   or a patch along the flank; ['p', how many, how large (of the depth), from, to, how high from and to, colour] spots;
   jaw (a fin whale's pale right jaw); flip (a minke's band) */
function marks(animal, def, build, size, depth, lightSide, sideColour, sideSign) {
  const list = def.mk || [],
    visible = smooth(0.12, 0.4, Math.abs(setNormal(0.4, 0, 0, 1))),
    /* what lies on its back is not seen from below */
    fromAbove = smooth(-0.1, 0.25, setNormal(0.4, 0, 1, 0));
  for (let j = 0; j < list.length; j++) {
    const mark = list[j],
      last = mark[mark.length - 1],
      colour = inLight(Array.isArray(last) ? last : def.col2 || times(def.col, 0.4), lightSide);
    strokeIndex = 80 + j * 30;
    if (mark[0] === 's') {
      const u = (mark[1] + mark[2]) / 2,
        v = mark[3];
      side(
        stroke(
          mark[1], v * halfDepth(build, mark[1]), sideSign * halfWidth(build, mark[1], depth) * 0.3, u,
          v * halfDepth(build, u), sideSign * halfWidth(build, u, depth) * 0.3, mark[2], v * halfDepth(build, mark[2]),
          sideSign * halfWidth(build, mark[2], depth) * 0.3, Math.min(mark[4], halfDepth(build,
          u) * 1.9) * depth, colour,
          times(colour, 1.05), 2, 0.25,
          0.006, massShown * visible
        ),
        u
      );
    } else if (mark[0] === 'p') {
      const count = mark[1],
        r = mark[2] * depth;
      for (let k = 0; k < count; k++) {
        const u = lerp(mark[3], mark[4], (k * 0.618 + 0.13) % 1),
          v = lerp(mark[5], mark[6], (k * 0.7549 + 0.29) % 1) * halfDepth(build, u),
          half = (r / size) * 0.5;
        strokeIndex = 80 + j * 30 + (k % 30);
        if (v > halfDepth(build, u) * 0.8) {
          flat(
            stroke(
              u - half, halfDepth(build, u) * 0.97, ((k % 3) - 1) * halfWidth(build, u, depth) * 0.5, u,
              halfDepth(build, u) * 1.0, ((k % 3) - 1) * halfWidth(build, u, depth) * 0.5, u + half,
              halfDepth(build, u) * 0.97, ((k % 3) - 1) * halfWidth(build, u, depth) * 0.5, r * 0.9, colour,
              times(colour, 1.06), 3, 0.3, 0.008, detailShown * fromAbove
            ),
            u
          );
        } else
          side(
            stroke(
              u - half, v, sideSign * halfWidth(build, u, depth) * 0.1, u, v,
              sideSign * halfWidth(build, u, depth) * 0.1, u + half, v, sideSign * halfWidth(build, u, depth) * 0.1,
              r * 0.9, colour, times(colour, 1.06), 3, 0.3, 0.007, detailShown * visible
            ),
            u
          );
      }
    }
  }
  if (def.jaw && sideSign > 0) {
    const colour = inLight(def.jaw, lightSide);
    strokeIndex = 78;
    side(
      stroke(
        0.01, -0.1, 0, 0.12, -0.22, 0, 0.25, -0.3, 0, depth * 0.3, colour, colour, 2, 0.3, 0.006, massShown * visible
      ),
      0.12
    );
  }
}

/* THE BLOW: a breath that rises out of the blowhole in a moment, hangs in the air, spreads and drifts off on the wind,
   and is gone in some seconds. Each kind's own: a humpback's bushy, a fin whale's tall and straight, a minke's low and
   faint, a gray whale's heart, a bowhead's V, a sperm whale's slanted forward to the left, a beluga's and a narwhal's
   small puff. Its colour is the light's, on vapour */
export function blows(blowLayer, op, birthTime, animal, def, time, wind) {
  const build = frame(def);
  if (!animal.blows || !animal.blows.length) return;
  const life = 3 + build.bh * 0.75,
    blowHeight = build.bh;
  const litColour = lit([0.88, 0.9, 0.93], [SUNH[0] * 0.3, 0.95, SUNH[2] * 0.3], 1, SEA + blowHeight),
    shadowColour = lit([0.8, 0.83, 0.88], [-SUNH[0] * 0.5, 0.85, -SUNH[2] * 0.5], 1, SEA + blowHeight),
    sky = mix3(LIGHT.sky[0], LIGHT.sky[2], 0.5),
    c1 = capped(mix3(litColour, sky, 0.2)),
    c2 = capped(mix3(shadowColour, sky, 0.3));
  for (let b = 0; b < animal.blows.length; b++) {
    const blow = animal.blows[b],
      age = time - blow.t;
    if (age < 0 || age > life) continue;
    const grown = 1 - Math.pow(1 - Math.min(age / 0.9, 1), 2),
      fade = smooth(0, 0.3, age) * (1 - smooth(life * 0.35, life, age)),
      drift = age * 0.35 * (0.4 + wind),
      dx = WIND.x * drift,
      dz = WIND.z * drift,
      x = blow.x,
      z = blow.z,
      y = SEA - 0.35;
    if (fade <= 0.004) continue;
    const grow = 0.4 + 0.6 * grown + 0.1 * age,
      plumeHeight = blowHeight * (0.25 + 0.75 * grown) + age * 0.1,
      rx = -blow.fz,
      rz = blow.fx,
      sd = (animal.seed * 7.3 + b * 0.37) % 1;
    let id = 0;
    const spray = (x0, y0, z0, x1, y1, z1, x2, y2, z2, w, strength) =>
      put(
        blowLayer, x0, y0, z0, x1, y1, z1, x2, y2, z2, w, c1, c2, 4, birthTime, 0.3, op * fade * strength,
        (sd + id++ * 0.113) % 1
      );
    if (build.blow === 'column') {
      spray(
        x, y, z, x + dx * 0.3, y + plumeHeight * 0.5, z + dz * 0.3, x + dx * 0.6, y + plumeHeight * 0.85, z + dz * 0.6,
        plumeHeight * 0.16 * grow, 0.85
      );
      spray(
        x + dx * 0.5, y + plumeHeight * 0.55, z + dz * 0.5, x + dx * 0.8, y + plumeHeight * 0.85, z + dz * 0.8, x + dx,
        y + plumeHeight * 1.05, z + dz, plumeHeight * 0.28 * grow, 0.7
      );
    } else if (build.blow === 'bush') {
      /* a humpback's: low and broad, a bush of spray: streaks that fan out and up from the blowholes to unequal
         heights, thin enough for the sky to show through them, with no stem and no ball on it (that read as a lamp). It
         spreads as it hangs */
      for (let i = 0; i < 6; i++) {
        const h1 = hash(sd * 91 + i * 7.3),
          a1 = i * 1.2566 + sd * 6.28,
          r = i < 5 ? plumeHeight * (0.3 + 0.07 * age) * (0.7 + 0.5 * h1) : 0,
          hh = plumeHeight * (i < 5 ? 0.62 + 0.34 * h1 : 0.8),
          ax = Math.cos(a1) * r,
          az = Math.sin(a1) * r;
        spray(
          x + ax * 0.1, y, z + az * 0.1, x + ax * 0.5 + dx * 0.4, y + hh * 0.62, z + az * 0.5 + dz * 0.4, x + ax + dx,
          y + hh, z + az + dz, plumeHeight * (i < 5 ? 0.24 : 0.3) * grow, i < 5 ? 0.36 : 0.3
        );
      }
    } else if (build.blow === 'heart' || build.blow === 'v') {
      const spreadOut = build.blow === 'v' ? 0.32 : 0.22,
        heightShare = build.blow === 'v' ? 1 : 0.8;
      for (let s = -1; s <= 1; s += 2) {
        const tx = x + dx + rx * s * plumeHeight * spreadOut,
          tz = z + dz + rz * s * plumeHeight * spreadOut;
        spray(
          x + rx * s * 0.15, y, z + rz * s * 0.15, lerp(x, tx, 0.5), y + plumeHeight * heightShare * 0.5,
          lerp(z, tz, 0.5), tx, y + plumeHeight * heightShare, tz, plumeHeight * 0.2 * grow, 0.8
        );
        spray(
          lerp(x, tx, 0.6), y + plumeHeight * heightShare * 0.7, lerp(z, tz, 0.6), lerp(x, tx, 0.85),
          y + plumeHeight * heightShare * 0.9, lerp(z, tz, 0.85), tx + rx * s * 0.2,
          y + plumeHeight * heightShare * 1.05, tz + rz * s * 0.2, plumeHeight * 0.3 * grow, 0.6
        );
      }
    } else if (build.blow === 'slant') {
      const fx = blow.fx * 0.7 - rx * 0.5,
        fz = blow.fz * 0.7 - rz * 0.5;
      spray(
        x, y, z, x + fx * plumeHeight * 0.35 + dx * 0.3, y + plumeHeight * 0.35, z + fz * plumeHeight * 0.35 + dz * 0.3,
        x + fx * plumeHeight * 0.7 + dx * 0.6, y + plumeHeight * 0.7, z + fz * plumeHeight * 0.7 + dz * 0.6,
        plumeHeight * 0.25 * grow, 0.8
      );
    } else {
      const thin = build.blow === 'low' ? 0.55 : 0.75;
      spray(
        x, y, z, x + dx * 0.4, y + plumeHeight * 0.5, z + dz * 0.4, x + dx * 0.7, y + plumeHeight, z + dz * 0.7,
        plumeHeight * 0.45 * grow, thin
      );
    }
  }
}

/* WHAT THE WATER TAKES: where the body breaks the surface a pale line round it, and where the tail went down a smooth
   patch that spreads and is gone in twenty seconds. Wl lies on the water, and is not in its mirror */
const UP_NORMAL = [0, 1, 0];
/* A POD'S PATCHES DO NOT ADD UP: eight dolphins that go down in one place would leave eight patches of foam, one on the
   other, a grey blot wider than any of them (found in step 29). So each patch is as much fainter as the pod's other
   patches lie on it (list: 'marks' or 'spl'; E how strong one is at an age, R how wide): where they all lie in one
   place together they are as strong as one. One alone keeps what it had, and nothing jumps: a new patch counts from
   nothing, as it shows */
const markStrength = age => (age < 0 || age > 20 ? 0 : smooth(0, 1, age) * (1 - age / 20)),
  markRadius = (patch, age) => patch.r * (1 + age * 0.06),
  foamStrength = age => (age <= 0 || age > 2.2 ? 0 : smooth(0, 0.22, age) * (1 - smooth(0.7, 2.1, age))),
  foamRadius = (landing, age) => (0.45 + 1.15 * smooth(0, 1.5, age)) * landing.k,
  /* and the crown of spray over it, for the half second it stands */
  crownStrength = age => (age <= 0 || age > 1 ? 0 : smooth(0, 0.16, age) * (1 - smooth(0.4, 1, age)));
function share(pod, list, strengthAt, widthAt, x, z, r, time) {
  let total = 0;
  if (pod)
    for (const other of pod)
      for (const patch of other[list]) {
        const age = time - patch.t,
          strength = strengthAt(age);
        if (strength > 0)
          total += strength * (1 - smooth(0.35, 1, Math.hypot(patch.x - x, patch.z - z) / (r + widthAt(patch, age))));
      }
  return Math.max(1, total);
}
export function water(waterLayer, op, birthTime, animal, def, time, hor, pod) {
  const build = frame(def),
    size = def.size,
    depth = size * build.deep,
    points = animal.P,
    ups = animal.U;
  const pale = capped(
    mix3(hor, [LIGHT.pale[0] * LIGHT.tint[0], LIGHT.pale[1] * LIGHT.tint[1], LIGHT.pale[2] * LIGHT.tint[2]], 0.45)
  );
  let id = 0;
  const foam = (x0, z0, x1, z1, x2, z2, w, colour, strength) => {
    if (strength <= 0.004) return;
    const index = put(
      waterLayer, x0, SEA + 0.015, z0, x1, SEA + 0.015, z1, x2, SEA + 0.015, z2, w, colour, colour, 4, birthTime, 0.3,
      op * strength, (animal.seed + id++ * 0.0613) % 1
    );
    lie(waterLayer, index, UP_NORMAL);
  };
  if (animal.top > SEA) {
    let i0 = -1,
      i1 = -1;
    for (let i = 0; i <= SEGMENTS; i++) {
      const y = points[i * 3 + 1],
        reach = halfDepth(build, i / SEGMENTS) * depth * Math.abs(ups[i * 3 + 1]);
      if (y + reach > SEA && y - reach < SEA) {
        if (i0 < 0) i0 = i;
        i1 = i;
      }
    }
    if (i0 >= 0) {
      const middleIndex = (i0 + i1) >> 1,
        w = halfWidth(build, middleIndex / SEGMENTS, depth) * 2.6 + 0.2;
      foam(
        points[i0 * 3], points[i0 * 3 + 2], points[middleIndex * 3], points[middleIndex * 3 + 2], points[i1 * 3],
        points[i1 * 3 + 2], w, pale, 0.24
      );
    }
  }
  for (const m of animal.marks) {
    const age = time - m.t;
    if (age < 0 || age > 20) continue;
    const r = markRadius(m, age),
      strength = (0.13 * markStrength(age)) / share(pod, 'marks', markStrength, markRadius, m.x, m.z, r, time);
    foam(m.x - r, m.z, m.x, m.z + r * 0.2, m.x + r, m.z, r * 1.6, mix3(hor, pale, 0.3), strength);
  }
}

/* THE SPLASH where a leaping dolphin falls back: a crown of spray thrown up and out, most of it ahead, each jet a thing
   thrown (up at its own pace, down again as gravity has it: a metre high at the most and back in the water within a
   second), and the foam it leaves on the water, which spreads and is gone in two seconds. Nothing of it is there at
   once: each jet grows out of the water and thins as it falls. Its colour is the light's, on spray (blowLayer) and on
   foam (waterLayer) */
export function splash(blowLayer, waterLayer, op, birthTime, animal, def, time, hor, pod) {
  const litColour = lit([0.9, 0.92, 0.94], [SUNH[0] * 0.3, 0.95, SUNH[2] * 0.3], 1, SEA + 0.5),
    shadowColour = lit([0.8, 0.83, 0.88], [-SUNH[0] * 0.5, 0.85, -SUNH[2] * 0.5], 1, SEA + 0.5),
    sky = mix3(LIGHT.sky[0], LIGHT.sky[2], 0.5),
    c1 = capped(mix3(litColour, sky, 0.25)),
    c2 = capped(mix3(shadowColour, sky, 0.35));
  const pale = capped(
    mix3(hor, [LIGHT.pale[0] * LIGHT.tint[0], LIGHT.pale[1] * LIGHT.tint[1], LIGHT.pale[2] * LIGHT.tint[2]], 0.5)
  );
  for (let b = 0; b < animal.spl.length; b++) {
    const landing = animal.spl[b],
      age = time - landing.t;
    if (age <= 0 || age > 2.2) continue;
    const scale = landing.k,
      scaleRoot = Math.sqrt(scale),
      sd = (animal.seed * 5.1 + landing.t * 0.137) % 1,
      forwardLength = Math.hypot(landing.fx, landing.fz) || 1,
      fx = landing.fx / forwardLength,
      fz = landing.fz / forwardLength,
      rx = -fz,
      rz = fx;
    /* the body goes on in for a moment: the splash follows it a little */
    const carry = 1.5 * scale * smooth(0, 0.45, age),
      x = landing.x + fx * carry,
      z = landing.z + fz * carry,
      rise = smooth(0, 0.16, age) / share(pod, 'spl', crownStrength, foamRadius, landing.x, landing.z, scale, time);
    for (let j = 0; j < 7; j++) {
      const h1 = hash(sd * 31.7 + j * 7.3),
        h2 = hash(sd * 17.1 + j * 3.9),
        angle = j ? (j - 3.5) * 0.72 + (h1 - 0.5) * 0.5 : 0,
        outSpeed = j ? (0.8 + 1.1 * h2) * scaleRoot : 0.25,
        upSpeed = (j ? 2.7 + 1.5 * h1 : 4.5) * scaleRoot,
        fallTime = upSpeed / 4.9;
      const dx = fx * Math.cos(angle) + rx * Math.sin(angle),
        dz = fz * Math.cos(angle) + rz * Math.sin(angle),
        y = upSpeed * age - 4.9 * age * age,
        outDist = outSpeed * age,
        strength = rise * (1 - smooth(0.45 * fallTime, fallTime, age)) * (j ? 0.62 : 0.7);
      if (age < fallTime)
        put(
          blowLayer, x + dx * outDist * 0.3, SEA - 0.05, z + dz * outDist * 0.3, x + dx * outDist * 0.7, SEA + y * 0.62,
          z + dz * outDist * 0.7, x + dx * outDist, SEA + y, z + dz * outDist, (0.2 + 0.55 * age) * scale, c1, c2, 4,
          birthTime, 0.3, op * strength, (sd + j * 0.113) % 1
        );
      /* and drops flung further than the spray: a thin streak along the way each goes, its head where the drop is and
         its tail where it was a moment before */
      if (j) {
        const outSpeed2 = outSpeed * 1.7,
          upSpeed2 = upSpeed * 1.25,
          fallTime2 = upSpeed2 / 4.9,
          ageBefore = Math.max(age - 0.09, 0),
          yNow = upSpeed2 * age - 4.9 * age * age,
          yBefore = upSpeed2 * ageBefore - 4.9 * ageBefore * ageBefore,
          ageMid = (age + ageBefore) / 2,
          yMid = upSpeed2 * ageMid - 4.9 * ageMid * ageMid,
          streakStrength = rise * (1 - smooth(0.6 * fallTime2, fallTime2, age)) * 0.55;
        if (age < fallTime2)
          put(
            blowLayer, x + dx * outSpeed2 * ageBefore, SEA + yBefore, z + dz * outSpeed2 * ageBefore,
            x + dx * outSpeed2 * ageMid, SEA + yMid, z + dz * outSpeed2 * ageMid, x + dx * outSpeed2 * age, SEA + yNow,
            z + dz * outSpeed2 * age, (0.05 + 0.04 * h2) * scale, c1, c1, 2, birthTime, 0.5, op * streakStrength,
            (sd + 0.5 + j * 0.071) % 1
          );
      }
    }
    const r = foamRadius(landing, age),
      strength = (0.5 * foamStrength(age)) / share(pod, 'spl', foamStrength, foamRadius, landing.x, landing.z, r, time);
    if (waterLayer && strength > 0.004) {
      let index = put(
        waterLayer, x - rx * r, SEA + 0.02, z - rz * r, x + fx * r * 0.25, SEA + 0.02, z + fz * r * 0.25, x + rx * r,
        SEA + 0.02, z + rz * r, r * 1.5, pale, pale, 4, birthTime, 0.3, op * strength, (sd + 0.81) % 1
      );
      lie(waterLayer, index, UP_NORMAL);
      index = put(
        waterLayer, x - fx * r * 0.9, SEA + 0.02, z - fz * r * 0.9, x + rx * r * 0.15, SEA + 0.02, z + rz * r * 0.15,
        x + fx * r * 1.3, SEA + 0.02, z + fz * r * 1.3, r * 1.15, pale, pale, 4, birthTime, 0.3, op * strength * 0.8,
        (sd + 0.93) % 1
      );
      lie(waterLayer, index, UP_NORMAL);
    }
  }
}

/* THE SHAPE UNDER THE WATER. A whale or a dolphin that swims just under the surface, between its breaths and before it
   comes up, shows through clear water as a dark shape (a beluga and a humpback's flippers as a pale one): its body, a
   breath of soft paint and in it a leaf as long and as broad as the animal, that gives it an outline, its tail stock,
   two flukes and two flippers, lying on the water where the eye sees each part through it (the water bends the
   eye's line down, so it lies a little nearer than the animal). How much shows goes by how deep each part lies, and by
   how flat the eye looks over the water (flat, the water mirrors the sky and hides what is in it); its colour is the
   animal's in this light, gone toward the water's own with the depth. So it comes up out of the deep slowly and is
   never there at once. SHOWS: from how deep on anything of it is to be seen */
export const SHOWS = 6;
const seenPoints = [0, 0, 0, 0, 0, 0, 0, 0, 0],
  waterColour = [0, 0, 0];
let highestY = 0;
/* i: which place of the spine, also one between two of them */
function seen(points, rights, i, sideways, slot, eyeHeight, lift) {
  const o = clamp(Math.floor(i), 0, SEGMENTS - 1) * 3,
    part = i - o / 3,
    at = q => lerp(points[o + q], points[o + 3 + q], part) + lerp(rights[o + q], rights[o + 3 + q], part) * sideways,
    px = at(0),
    pz = at(2),
    py = at(1) + lift,
    depthBelow = Math.max(SEA - py, 0),
    ex = cam.x - px,
    ez = cam.z - pz,
    reach = Math.hypot(ex, ez) || 1,
    sinAngle = reach / Math.hypot(reach, eyeHeight),
    sinWater = sinAngle / 1.33,
    tanWater = sinWater / Math.sqrt(1 - sinWater * sinWater),
    shift = (depthBelow * tanWater) / reach;
  seenPoints[slot * 3] = px + ex * shift;
  seenPoints[slot * 3 + 1] = pz + ez * shift;
  if (py > highestY) highestY = py;
  return depthBelow / Math.sqrt(1 - sinWater * sinWater);
}
export function shade(waterLayer, op, birthTime, animal, def, time) {
  const build = frame(def),
    size = def.size,
    depth = size * build.deep,
    points = animal.P,
    rights = animal.R,
    eyeHeight = Math.max(cam.y - SEA, 0.5);
  if (animal.top < SEA - SHOWS) return;
  const dx = cam.x - points[15],
    dz = cam.z - points[17],
    dist = Math.hypot(dx, eyeHeight, dz),
    lookUp = eyeHeight / dist,
    clearness = Math.min(0.75, 1.25 * (1 - lerp(0.34, 1, Math.pow(1 - lookUp, 4)))),
    waterUniform = UNI.uWaterC.value;
  waterColour[0] = waterUniform.x;
  waterColour[1] = waterUniform.y;
  waterColour[2] = waterUniform.z;
  const lightTop = lit(FULL_LIGHT, UP_NORMAL, 1, SEA - 1),
    topColour = inLight(def.col, lightTop),
    airDepth = depth * 0.5;
  let id = 0; /* the light as it is under the surface */
  /* what lies on the water is seen flat from a low eye: a stroke that lies across the eye's line is made a little
     broader, so that the shape keeps some height on the picture (alongStretch: one along the body, acrossStretch: one
     across it). Not by much: made up to four times as broad, a whale was as broad as it is long, a stain without a
     shape */
  const bx = points[0] - points[SEGMENTS * 3],
    bz = points[2] - points[SEGMENTS * 3 + 2],
    cr = (bx * dz - bz * dx) / ((Math.hypot(bx, bz) || 1) * (Math.hypot(dx, dz) || 1)),
    stretch = clamp(0.5 / lookUp, 1, 1.7),
    alongStretch = lerp(1, stretch, cr * cr),
    acrossStretch = lerp(stretch, 1, cr * cr);
  /* a stroke over three places of the spine (i, to the side by s metres): how much of it shows goes by the way through
     the water to each */
  const patch = (i0, s0, i1, s1, i2, s2, w, colour, strength, shape = 4) => {
    highestY = -1e9;
    const onTop = s0 || s2 ? 0 : 1,
      tinted = [0, 0, 0],
      z0 = seen(points, rights, i0, s0, 0, eyeHeight, onTop * halfDepth(build, Math.max(i0, 0) / SEGMENTS) * depth),
      z1 = seen(points, rights, i1, s1, 1, eyeHeight, onTop * halfDepth(build, i1 / SEGMENTS) * depth),
      z2 = seen(points, rights, i2, s2, 2, eyeHeight, onTop * halfDepth(build, i2 / SEGMENTS) * depth),
      zp = (z0 + 2 * z1 + z2) * 0.25,
      t = Math.exp(-0.16 * zp),
      show = Math.min(0.9, 2.2 * strength * clearness * t) * (1 - smooth(airDepth, airDepth * 2.2, highestY - SEA));
    id++;
    if (show <= 0.004) return;
    /* the water takes the red out of its colour first */
    tinted[0] = colour[0] * Math.exp(-0.3 * zp);
    tinted[1] = colour[1] * Math.exp(-0.07 * zp);
    tinted[2] = colour[2] * Math.exp(-0.035 * zp);
    const index = put(
      waterLayer, seenPoints[0], SEA + 0.012, seenPoints[1], seenPoints[3], SEA + 0.012, seenPoints[4], seenPoints[6],
      SEA + 0.012, seenPoints[7], w, mix3(waterColour, tinted, 0.3 + 0.7 * t), mix3(waterColour, tinted, 0.2 + 0.7 * t),
      shape, birthTime, 0.3, op * show, (animal.seed + 0.47 + id * 0.0613) % 1
    );
    lie(waterLayer, index, UP_NORMAL);
  };
  /* a humpback's long flippers are pale: under the water they show first. The body is laid over their
     roots, so that they come out of it */
  if (build.pec[2] && def.flip) {
    const c = inLight(def.flip, lightTop),
      bodyHalf = halfWidth(build, 0.3, depth),
      flipperLength = build.pec[1] * size;
    for (let s = -1; s <= 1; s += 2)
      patch(
        3, s * bodyHalf * 0.45, 4, s * (bodyHalf + flipperLength * 0.5), 5, s * (bodyHalf + flipperLength * 0.8),
        flipperLength * 0.21 * Math.min(acrossStretch, 1.6), c, 0.24, 2
      );
  }
  {
    /* how broad it shows at a place of its spine: its back, and of its flank what the eye sees from the side */
    const broad = u => 2 * (halfWidth(build, u, depth) + 0.7 * halfDepth(build, u) * depth) * alongStretch,
      w = broad(build.mx),
      core = times(topColour, 0.8);
    patch(-0.4, 0, 3.6, 0, 9, 0, w * 1.36, topColour, 0.8);
    patch(0, 0, 4, 0, 10, 0, w * 0.86, core, 0.46, 2);
    patch(5.5, 0, 8, 0, SEGMENTS + 0.4, 0, broad(0.7) * 1.7, core, 0.7);
  }
  {
    const halfSpan = build.span * size * 0.5,
      flukeWidth = build.tl * size * 0.5 * acrossStretch;
    for (let s = -1; s <= 1; s += 2)
      patch(SEGMENTS - 0.7, 0, SEGMENTS - 0.45, s * halfSpan * 0.5, SEGMENTS + 0.1, s * halfSpan, flukeWidth, topColour, 0.7, 2);
  }
  /* the flippers of the others are as dark as they are, and swept back */
  if (!(build.pec[2] && def.flip)) {
    const at = build.pec[0] * SEGMENTS,
      out = halfWidth(build, build.pec[0], depth),
      long = build.pec[1] * size;
    for (let s = -1; s <= 1; s += 2)
      patch(
        at, s * out * 0.6, at + 0.5 * build.pec[1] * SEGMENTS, s * (out + long * 0.45), at + build.pec[1] * SEGMENTS,
        s * (out + long * 0.7), long * 0.36 * Math.min(acrossStretch, 1.4), topColour, 0.5, 2
      );
  }
}
