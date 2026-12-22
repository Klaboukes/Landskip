// The wind: one field that the brush, the weather and the animals all read, so that they cannot disagree.
// A world's wind blows one way, fixed by its seed, as hard as its sky says. Through it travel gusts: bands of stronger
// wind that lie across it and go with it, each with a front that bends, some strong and some hardly there; and between
// and inside them puffs, the small waves that make a field wave and a tree rock. The brush
// has the same sums (gustGLSL below, written from the same numbers): what leans, what is ruffled and what stands facing
// it all ask here. Nothing in this file changes the world.
const TAU = Math.PI * 2,
  smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

/* THE GUSTS, in metres on the map. k1: from one band to the next along the wind (330 m: at 9 m/s one passes every 37
   seconds, and blows for a third of that); k2: the slower wave that makes one gust strong and the next weak; a1, q1 and
   a2, q2, s2: how far and how often a front bends, seen across the wind; q3: how the strength differs across it */
export const GUST = {k1: TAU / 330, k2: TAU / 1190, a1: 30, q1: 0.021, a2: 14, q2: 0.047, s2: 0.011, q3: 0.008};

/* THE PUFFS: the small waves of wind that run through a field of grass, rock a tree and lie on the water as cat's paws,
   between the gusts and inside them. They travel with the wind as the gusts do. k1: from one to the next along the wind
   (46 m: at 9 m/s one passes every five seconds); b1, q1, s1: how far and how often its front bends; k2, t2: a finer
   wave (29 m) whose fronts lie a little askew, so that the puffs come in patches and not as rulers; b2, q2, s2: how its
   fronts bend */
export const PUFF = {
  k1: TAU / 46, b1: 1.9, q1: 0.031, s1: 0.007, k2: TAU / 29, t2: 0.052, b2: 1.4, q2: 0.019, s2: 0.011
};

/* a world's wind, from one throw of its own dice and the strength its sky left it (W.light.wind, some .25 to 1.5):
   az the bearing it blows toward, (x, z) that as a step on the map; k the strength; v how fast it blows and its
   gusts travel, in metres a second; gust: how much of it comes in gusts (none in a light wind: a still day stays still;
   all of it from a strength of 1.1); puff: how much the puffs do (little in a light wind, all from a strength of .9).
   Under water there is no wind: what sways there goes with the swell (below) */
export function windOf(dice, strength, under) {
  const bearing = dice * TAU,
    hard = strength || 0;
  return {
    az: bearing, x: Math.cos(bearing), z: Math.sin(bearing), k: hard, v: under ? 0 : 3 + 6 * hard,
    gust: under ? 0 : smooth(0.4, 1.1, hard), puff: under ? 0 : smooth(0.2, 0.9, hard), under: !!under
  };
}

/* THE GUST BEFORE A SHOWER (shower.js): the air that comes down with the rain runs out before it. Where the shower is (x,
   z), how wide it rains (radius), how hard it blows before it (gust: 0 where there is none); set in every frame by
   curtain.js. A band across the wind, from the edge of the rain to some two radii before it, with a front that bends */
export const FRONT = {x: 0, z: 0, radius: 1, gust: 0};
function frontAt(w, x, z) {
  const ahead = ((x - FRONT.x) * w.x + (z - FRONT.z) * w.z) / FRONT.radius,
    aside = ((z - FRONT.z) * w.x - (x - FRONT.x) * w.z) / FRONT.radius,
    front = ahead + 0.18 * Math.sin(aside * 2.6 + 1);
  return FRONT.gust * smooth(0.5, 1.1, front) * (1 - smooth(1.3, 2.2, front)) * (1 - smooth(0.7, 1.7, Math.abs(aside)));
}

/* how much of a gust blows at (x, z) at a time: 0 in a lull, up to w.gust in the middle of a strong one. It comes on
   and goes as a slow wave */
export function gustAt(w, x, z, t) {
  const before = FRONT.gust && !w.under ? frontAt(w, x, z) : 0;
  if (!w.gust) return before;
  const along = x * w.x + z * w.z - w.v * t,
    across = z * w.x - x * w.z,
    front =
      along + GUST.a1 * Math.sin(across * GUST.q1 + 1.3) + GUST.a2 * Math.sin(across * GUST.q2 + along * GUST.s2 + 4.1),
    band = 0.5 + 0.5 * Math.sin(front * GUST.k1),
    slow = 0.5 + 0.5 * Math.sin(front * GUST.k2 + across * GUST.q3 + 2);
  return Math.max(band * band * band * (0.3 + 0.7 * slow) * w.gust, before);
}

/* how much of a puff blows at (x, z) at a time: 0 between two, up to w.puff in the middle of one. fine: how much the
   finer wave breaks it up (0 to 1) */
export function puffAt(w, x, z, t, fine = 0.6) {
  if (!w.puff) return 0;
  const along = x * w.x + z * w.z - w.v * t,
    across = z * w.x - x * w.z,
    wave = 0.5 + 0.5 * Math.sin(along * PUFF.k1 + PUFF.b1 * Math.sin(across * PUFF.q1 + along * PUFF.s1 + 0.7)),
    finer =
      0.5 +
      0.5 * Math.sin(along * PUFF.k2 + across * PUFF.t2 + PUFF.b2 * Math.sin(across * PUFF.q2 - along * PUFF.s2 + 2.9));
  return wave * wave * (1 - fine + fine * finer) * w.puff;
}

/* THE SWELL: the long waves of the sea, which carry the water under them to and fro, and with it all that is soft and
   grows on the bed. Two trains of nearly one length run along the swell's bearing, so that sets of higher waves come and
   go, some forty seconds from one set to the next (never still between them: a2), and a third, shorter and weaker, comes in askew. Each: k by the
   metre (84, 61 and 37 m from crest to crest), w by the second (a wave every 8.6, 7 and 5.3), a how strong; bend, q:
   how far and how often a crest bends, seen along it; own, qx, qz: how far one plant is behind the next, so that a
   meadow does not go as one board */
export const SWELL = {
  k1: TAU / 84, w1: TAU / 8.6, k2: TAU / 61, w2: TAU / 7, a2: 0.35, k3: TAU / 37, w3: TAU / 5.3, a3: 0.3, bend: 5,
  q: 0.045, own: 0.4, qx: 0.83, qz: 0.61
};

/* a world's swell: it runs the way its wind blows, which raised it; h: how high its waves are, in metres. It comes
   from far, so there is some also where the wind is light */
export const swellOf = wind => ({az: wind.az, x: wind.x, z: wind.z, h: 0.8 + 0.6 * Math.min(wind.k, 1.4)});

/* how far the water goes to either side in the highest waves of a set, in metres, depth under the surface: over half
   a metre where a reef grows, a hand or two in the deep */
export const surgeAt = (swell, depth) => swell.h * (0.16 + 0.5 * Math.exp(-Math.max(depth, 0) / 22));

/* the three trains at a time, as angles: kept within one round, so that they stay exact however long a world is open */
export const swellPhases = t => [(SWELL.w1 * t) % TAU, (SWELL.w2 * t) % TAU, (SWELL.w3 * t) % TAU];

/* the bearing a bird turns to when it stands or lies facing the wind */
export const upwind = w => w.az + Math.PI;

/* the same sums for the brush (lee: the band right behind a puff, where what it bent over lies in its own shade).
   uGale: the way it blows (x, z), how far it has blown since time 0 (v times the time), how much of it comes in gusts;
   uPuff: how much the puffs do */
const glsl = x => x.toFixed(6);
export const gustGLSL = /* glsl */ `
#ifdef SHOWER
float frontAt(vec2 p) {
  vec2 q = inShower(p);
  float front = q.x + .18 * sin(q.y * 2.6 + 1.);
  return uShowers.w * smoothstep(.5, 1.1, front) * (1. - smoothstep(1.3, 2.2, front))
      * (1. - smoothstep(.7, 1.7, abs(q.y)));
}
#endif
float gustAt(vec2 p) {
  float along = dot(p, uGale.xy) - uGale.z,
    across = dot(p, vec2(-uGale.y, uGale.x)),
    front = along + ${glsl(GUST.a1)} * sin(across * ${glsl(GUST.q1)} + 1.3)
        + ${glsl(GUST.a2)} * sin(across * ${glsl(GUST.q2)} + along * ${glsl(GUST.s2)} + 4.1),
    band = .5 + .5 * sin(front * ${glsl(GUST.k1)}),
    slow = .5 + .5 * sin(front * ${glsl(GUST.k2)} + across * ${glsl(GUST.q3)} + 2.);
#ifdef SHOWER
  return max(band * band * band * (.3 + .7 * slow) * uGale.w, frontAt(p));
#else
  return band * band * band * (.3 + .7 * slow) * uGale.w;
#endif
}
float puffAt(vec2 p, float fine, out float lee) {
  float along = dot(p, uGale.xy) - uGale.z,
    across = dot(p, vec2(-uGale.y, uGale.x)),
    phase = along * ${glsl(PUFF.k1)} + ${glsl(PUFF.b1)}
        * sin(across * ${glsl(PUFF.q1)} + along * ${glsl(PUFF.s1)} + .7),
    wave = .5 + .5 * sin(phase),
    finer = .5 + .5 * sin(along * ${glsl(PUFF.k2)} + across * ${glsl(PUFF.t2)}
        + ${glsl(PUFF.b2)} * sin(across * ${glsl(PUFF.q2)} - along * ${glsl(PUFF.s2)} + 2.9)),
    behind = .5 + .5 * sin(phase + 1.5);
  lee = behind * behind * (1. - fine + fine * finer) * uPuff;
  return wave * wave * (1. - fine + fine * finer) * uPuff;
}
float puffAt(vec2 p, float fine) {
  float lee;
  return puffAt(p, fine, lee);
}
/* the swell under water: which way what hangs in the water is carried at a place, on the map, and how far, 1 at the
   most (uSwell: the way it runs; uSurge: the phases of its three trains). late: how far behind the water a thing is */
vec2 swellAt(vec2 p, float late) {
  vec2 aside = vec2(-uSwell.y, uSwell.x);
  float across = dot(p, aside),
    along = dot(p, uSwell) + ${glsl(SWELL.bend)} * sin(across * ${glsl(SWELL.q)} + 1.);
  late += ${glsl(SWELL.own)} * sin(p.x * ${glsl(SWELL.qx)} + p.y * ${glsl(SWELL.qz)});
  float main = sin(along * ${glsl(SWELL.k1)} - uSurge.x + late)
        + ${glsl(SWELL.a2)} * sin(along * ${glsl(SWELL.k2)} - uSurge.y + late),
    askew = ${glsl(SWELL.a3)} * sin((along * .6 + across * .8) * ${glsl(SWELL.k3)} - uSurge.z + late);
  return (uSwell * (main + .6 * askew) + aside * (.8 * askew)) * ${glsl(1/(1+0.55+0.3))};
}
`;
