// How a fungus is painted: a puffball, a ball of soft white leather on the grass; a fly agaric, a red cap with flecks
// on a white stem, that is an egg when it comes up, then a dome, and in the end nearly flat; a fairy ring champignon, a
// small tan cap on a thin stem, and the green grass of its ring. Where they stand: world/fungi.js.
// A cap and a ball are laid as strips from the crown down, each on its own piece of the surface, so that they are round
// from every side. The two large ones are painted with the trees, whose strokes hide what is behind them: among the
// low growth, which is laid mark over mark, the stem showed through the cap from above, and the grass behind a cap
// lay over it. The small one and its ring are low growth, painted twice as that is (herbs.js): level 0 is what the eye
// sees from where it drifts, level 1 the fine touches that come in through the lens.
import {TAU, lerp, times, mix3, mkRng, handOn} from '../world/world.js';
import {lit, SUNH, norm, GLINT} from '../paint/paint.js';

let lay = null,
  dice = Math.random,
  seen = 1,
  lightY = 0;
const between = (a, b) => a + (b - a) * dice(),
  /* paper-white skin turned from the sun is not black: the sky and the grass light it, so its way is turned half up */
  soft = normal => norm([normal[0] * 0.55, normal[1] * 0.45 + 0.6, normal[2] * 0.55]),
  shade = (albedo, normal, brightness = 1) => lit(albedo, soft(normal), seen, lightY, brightness),
  light = (colour, more = 1.12) => handOn(colour.map((v, i) => v * more + 0.012 * GLINT[i]), colour),
  vary = (colour, spread) => times(colour, 1 + (dice() - 0.5) * spread);
/* a stroke; rank: how far off it lets go (0 to a third: never), normal: of the surface it lies on, else it faces the
   eye */
const stroke = (rank, a, m, b, width, c1, c2, shape, normal, dry = 0.1, sway = 0) =>
  lay(rank, a, m, b, width, c1, c2, shape, dry, 0, sway, 0.08, 0, normal);
/* a round touch, r its half-size, on a surface that faces normal */
function spot(rank, centre, r, c1, c2, normal) {
  const side = norm(Math.abs(normal[1]) > 0.98 ? [1, 0, 0] : [normal[2], 0, -normal[0]]);
  stroke(
    rank, centre.map((v, i) => v - side[i] * r), centre, centre.map((v, i) => v + side[i] * r), r * 2, c1, c2, 3, normal
  );
}
/* A ROUND BODY about centre, wide its half-width, high how far it rises over it (and falls under it). at: the place on it
   at a bearing and an angle down from the crown, facing: the way it faces there */
const roundBody = (centre, wide, high) => ({
  at: (angle, down, out = 1) => [
    centre[0] + Math.cos(angle) * Math.sin(down) * wide * out, centre[1] + Math.cos(down) * high * out,
    centre[2] + Math.sin(angle) * Math.sin(down) * wide * out
  ],
  facing: (angle, down) => norm([
    Math.cos(angle) * Math.sin(down) * high, Math.cos(down) * wide, Math.sin(angle) * Math.sin(down) * high
  ])
});
/* its skin: count strips from an angle (to) up to the crown, darker toward their foot (dusk). They begin at the foot: a
   stroke runs dry where it ends, and a cap had a slot in it above its rim */
function skinOf({at, facing}, wide, to, count, turn, colour, options = {}) {
  const {rank = 0.05, spread = 0.07, dusk = 0.82, edge = colour, hoop = 0, even = 0} = options,
    /* the foot of the skin at a bearing. even: how far its light is that of the whole ball: on white, strips on either
       side of the edge of the light stood beside each other as grey and white blocks */
    whole = shade(edge, [0, 1, 0], dusk),
    footTone = (angle, down, bright) => mix3(shade(edge, facing(angle, down), dusk * bright), whole, even);
  /* under them a hoop round its girth (hoop: how high, in metres): the strips have round ends, and between two of them
     one saw into the cap */
  if (hoop)
    for (let i = 0; i < 12; i++) {
      const angle = turn + (i * TAU) / 12,
        girth = Math.min(1.42, to * 0.62),
        tone = footTone(angle, to * 0.75, 1.03);
      stroke(
        rank - 0.02, at(angle - 0.4, girth, 0.92), at(angle, girth, 0.92), at(angle + 0.4, girth, 0.92), hoop, tone, tone, 0,
        norm([Math.cos(angle), 0.15, Math.sin(angle)]), 0
      );
    }
  for (let i = 0; i < count; i++) {
    const angle = turn + ((i + between(-0.12, 0.12)) * TAU) / count,
      tone = vary(colour, spread);
    stroke(
      rank + 0.2 * ((i * 0.618) % 1), at(angle, to), at(angle, to * 0.55, 1.01), at(angle + 3, to * 0.06, 0.94),
      ((wide * TAU) / count) * 1.5, footTone(angle, to * 0.85, 1),
      mix3(shade(tone, facing(angle, to * 0.35), 1.03), shade(tone, [0, 1, 0], 1), even), 0,
      facing(angle, to * 0.58), 0.05
    );
  }
  const crown = shade(colour, [SUNH[0] * 0.3, 1, SUNH[2] * 0.3], 1.04);
  spot(rank + 0.02, at(0, 0, 0.985), wide * 0.36, crown, light(crown, 1.05), [0, 1, 0]);
}
/* blades of the grass it came up through, against its foot */
function blades(x, y, z, r, height, albedo, count) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + between(-0.35, 0.35),
      outX = Math.cos(angle),
      outZ = Math.sin(angle),
      tall = height * between(0.55, 1.25),
      lean = between(0, 0.5) * tall,
      colour = shade(vary(albedo, 0.3), [0, 1, 0], between(0.85, 1.05));
    stroke(
      0.4 + 0.3 * dice(), [x + outX * r, y - 0.02, z + outZ * r],
      [x + outX * (r + lean * 0.3), y + tall * 0.6, z + outZ * (r + lean * 0.3)],
      [x + outX * (r + lean), y + tall, z + outZ * (r + lean)],
      0.008 + height * 0.1, colour, light(colour), 1, undefined, 0.3, tall * 0.1
    );
  }
}

/* A PUFFBALL, height high and a little wider: white and smooth when young, tanned and cracked when old */
const TAN = [0.55, 0.42, 0.25];
function puffball(x, y, z, height, colour, albedo, age, turn) {
  const wide = height * 0.56,
    high = height * 0.53,
    centre = [x, y + height * 0.46, z],
    old = Math.max(0, age - 0.6) * 2.5,
    skin = mix3(colour, TAN, old * 0.5),
    body = roundBody(centre, wide, high),
    dim = shade(skin, [0, -0.6, 0], 0.8);
  /* the ball itself, a little smaller, so that no gap shows between the strips */
  stroke(
    0, [x, centre[1] - high * 0.95, z], centre, [x, centre[1] + high * 0.93, z], wide * 1.88, dim, dim, 3, undefined, 0
  );
  skinOf(body, wide, 2.25, 11, turn, skin, {dusk: 0.84, spread: 0.03, hoop: high * 1.2, even: 0.6});
  /* the leather: broad touches round the crown, across the strips, which alone looked like a peeled orange from above;
     and on an old one the scales it cracks into */
  for (let i = 0; i < 14 + old * 12; i++) {
    const angle = turn + i * 2.4,
      down = i < 14 ? 1.35 * Math.sqrt((i + 0.6) / 14) : 0.3 + Math.sqrt(dice()),
      normal = body.facing(angle, down),
      isScale = i >= 14,
      reach = isScale ? between(0.1, 0.2) : between(0.4, 0.6) / Math.max(0.5, Math.sin(down)),
      own = isScale ? mix3(skin, TAN, 0.35) : times(skin, between(0.98, 1.03)),
      bright = lerp(1.04, 0.93, down / 1.35),
      tone = mix3(shade(own, normal, bright), shade(own, [0, 1, 0], bright), 0.5);
    stroke(
      isScale ? 0.5 + 0.3 * dice() : 0.27 + 0.02 * i, body.at(angle - reach, down + 0.04, 1.012),
      body.at(angle, down, 1.02), body.at(angle + reach, down + between(-0.06, 0.1), 1.012),
      height * (isScale ? between(0.04, 0.07) : between(0.24, 0.32)),
      tone, tone, 0, normal, isScale ? 0.35 : 0.2
    );
  }
  blades(x, y, z, wide * 0.72, height * 0.3, albedo, 11);
}

const WHITE = [0.9, 0.87, 0.78];
/* A CAP ON A STEM. age: 0 an egg just up, 1 old and nearly flat */
function agaric(x, y, z, height, colour, albedo, age, turn) {
  const wide = height * lerp(0.26, 0.52, Math.min(1, age * 1.25)),
    high = wide * lerp(1.35, 0.36, Math.sqrt(age)),
    top = y + Math.max(height * lerp(0.35, 0.95, Math.min(1, age * 1.6)) - high * 0.6, height * 0.12),
    centre = [x + Math.cos(turn) * height * 0.05, top, z + Math.sin(turn) * height * 0.05],
    thick = wide * lerp(0.75, 0.32, Math.min(1, age * 1.5)),
    /* an old cap fades to orange, washed by rain */
    red = mix3(colour, [0.85, 0.27, 0.04], Math.max(0, age - 0.6) * 0.9),
    rim = mix3(red, [0.88, 0.32, 0.05], 0.3),
    body = roundBody(centre, wide, high),
    stemHigh = top - y,
    dim = shade(WHITE, [-SUNH[0], 0.1, -SUNH[2]], 0.8),
    bright = shade(WHITE, [SUNH[0], 0.6, SUNH[2]], 0.95);
  /* the stem, its lit side, and the bulb it stands on */
  stroke(
    0.03, [x, y - 0.01, z], [x, y + stemHigh / 2, z], [centre[0], top + high * 0.2, centre[2]], thick, dim, dim, 0,
    undefined, 0
  );
  stroke(
    0.35, [x + SUNH[0] * thick * 0.22, y, z + SUNH[2] * thick * 0.22],
    [x + SUNH[0] * thick * 0.22, y + stemHigh / 2, z + SUNH[2] * thick * 0.22],
    [centre[0] + SUNH[0] * thick * 0.22, top, centre[2] + SUNH[2] * thick * 0.22], thick * 0.62, bright, bright, 0,
    undefined, 0.1
  );
  stroke(
    0.3, [x, y - thick * 0.4, z], [x, y + thick * 0.2, z], [x, y + thick * 0.85, z], thick * 1.65, dim, bright, 3,
    undefined, 0
  );
  /* the skirt that hangs from the stem */
  if (age > 0.35)
    for (let i = 0; i < 6; i++) {
      const angle = turn + (i * TAU) / 6,
        outX = Math.cos(angle),
        outZ = Math.sin(angle),
        hang = (out, down) => [x + outX * thick * out, y + stemHigh * 0.8 - thick * down, z + outZ * thick * out],
        tone = shade(WHITE, [outX, 0.4, outZ], 0.96);
      stroke(
        0.6 + 0.03 * i, hang(0.42, 0), hang(0.72, 0.22), hang(0.86, 0.7), thick * 1.05, tone, times(tone, 0.9), 0,
        norm([outX, 0.35, outZ])
      );
    }
  /* the gills, white under the cap; then the cap, with its own red behind the strips, and its rim all round */
  const inner = shade(times(red, 0.8), [0, 0.4, 0], 0.9),
    inside = share => [centre[0], top + high * share, centre[2]];
  stroke(0.04, inside(0.12), inside(0.5), inside(0.94), wide * 1.6, inner, inner, 3, undefined, 0);
  spot(0.25, [centre[0], top + high * 0.03, centre[2]], wide * 0.95, dim, dim, [0, -1, 0]);
  skinOf(body, wide, 1.9, 9, turn, red, {spread: 0.1, dusk: 0.9, edge: rim, hoop: high * 0.7});
  for (let i = 0; i < 9; i++) {
    const angle = turn + ((i + 0.5) * TAU) / 9,
      tone = shade(vary(rim, 0.08), body.facing(angle, 1.35), 0.94);
    stroke(
      0.32 + 0.02 * i, body.at(angle - 0.42, 1.5, 1.005), body.at(angle, 1.5, 1.03), body.at(angle + 0.42, 1.5, 1.005),
      Math.max(wide * 0.13, high * 0.2), tone, tone, 0, norm([Math.cos(angle), 0.35, Math.sin(angle)]), 0.05
    );
  }
  /* the white flecks: scraps of the veil, closer on a young one, small toward the rim */
  const count = 20;
  for (let i = 0; i < count; i++) {
    const angle = i * 2.4 + between(-0.25, 0.25),
      down = 1.36 * Math.sqrt((i + 0.35) / count),
      normal = body.facing(angle, down),
      tone = shade(WHITE, normal, 1.02);
    spot(
      i % 2 ? 0.75 : 0.45, body.at(angle, down, 1.035),
      wide * between(0.05, 0.085) * (1.2 - 0.35 * down) * lerp(1.35, 1, age), tone, light(tone, 1.04), normal
    );
  }
  blades(x, y, z, thick * 0.9, height * 0.3, albedo, 7);
}
const LARGE = {Calvatia: puffball, Amanita: agaric};
export const isLarge = def => !!LARGE[def.latin.split(' ')[0]];
/* A LARGE FUNGUS at (x, z), height high, painted with the brush of the trees; albedo: the colour of the meadow round it;
   age, turn: as it was laid (fungi.js of the world), or by its seed */
export function large(brush, seed, def, x, y, z, height, colour, albedo, seenValue, age, turn) {
  lay = brush;
  seen = seenValue;
  lightY = y;
  dice = mkRng(seed);
  const ownAge = dice(),
    ownTurn = dice() * TAU;
  LARGE[def.latin.split(' ')[0]](x, y, z, height, colour, albedo, age ?? ownAge, turn ?? ownTurn);
}

/* A FAIRY RING CHAMPIGNON: a small tan cap with a darker knob, on a stem as thin as a straw. In the order of the ranks:
   among the low growth what is laid last lies on top */
export function champignon(brush, level, seed, x, z, height, colour, seenValue, groundAt, age, turn) {
  lay = (rank, a, m, b, width, c1, c2, shape, dry, swayStart, swayEnd, through, glow, normal) =>
    brush(rank, a, m, b, width, c1, c2, shape, dry, swayStart, swayEnd, through, glow, 0.2, 0, 1, normal);
  seen = seenValue;
  dice = mkRng(seed + level * 7919 + 1);
  const y = (lightY = groundAt(x, z)),
    own = mkRng(seed),
    ownAge = own(),
    ownTurn = own() * TAU,
    grown = age === undefined ? ownAge : age,
    leans = turn === undefined ? ownTurn : turn,
    wide = height * lerp(0.38, 0.6, grown),
    high = wide * lerp(0.95, 0.45, grown),
    top = y + height * 0.9 - high * 0.5,
    centre = [x + Math.cos(leans) * height * 0.12, top, z + Math.sin(leans) * height * 0.12],
    tan = mix3(colour, [0.9, 0.78, 0.58], grown * 0.5),
    stem = shade(mix3(tan, WHITE, 0.4), [SUNH[0] * 0.4, 0.5, SUNH[2] * 0.4], 0.85),
    body = roundBody(centre, wide, high);
  if (!level) {
    const thick = Math.max(0.008, wide * 0.22);
    stroke(0.1, [x, y - 0.005, z], [x, (y + top) / 2, z], centre, thick, stem, stem, 0, undefined, 0);
    skinOf(body, wide, 1.8, 4, leans, tan, {rank: 0.12, spread: 0.12});
    return;
  }
  skinOf(roundBody(centre, wide * 1.02, high * 1.02), wide, 1.8, 7, leans, tan, {
    rank: 0.76, edge: mix3(tan, [0.92, 0.84, 0.68], 0.5), spread: 0.1, dusk: 0.92
  });
  const knob = shade(times(tan, 0.78), [0, 1, 0]);
  spot(0.935, body.at(0, 0, 1.04), wide * 0.28, knob, light(knob, 1.05), [0, 1, 0]);
}
/* THE GREEN OF A RING, a piece of it at (x, z) that runs along (dx, dz): the grass there is fed by the fungus, darker
   and thicker than round it. A soft stain on the turf and some short blades, which do not grow broader far off: the
   tufts of the meadow do, and a ring of those was green slabs from 20 m. LUSH: how it changes the colour of the meadow */
const LUSH = [0.05, 0.15, 0.025];
export const lush = (albedo, strength) => mix3(albedo, LUSH, 0.72 * strength);
export function ringTurf(brush, seed, x, z, dx, dz, long, albedo, strength, seenValue, normal, groundAt) {
  seen = seenValue;
  dice = mkRng(seed);
  lightY = groundAt(x, z);
  const colour = shade(vary(lush(albedo, strength), 0.16), normal, between(0.92, 1.06)),
    end = side => {
      const endX = x + dx * long * side,
        endZ = z + dz * long * side;
      return [endX, groundAt(endX, endZ) + 0.03, endZ];
    };
  brush(
    0.02, end(-1), [x, lightY + 0.035, z], end(1), between(0.6, 0.8) * (0.6 + 0.4 * strength), colour, colour, 4, 0.3,
    0, 0, 0.1, 0, 0.2, 0, 1, normal
  );
  for (let i = 0; i < 9; i++) {
    const along = between(-0.3, 0.3),
      out = between(-0.24, 0.24),
      bladeX = x + dx * along - dz * out,
      bladeZ = z + dz * along + dx * out,
      foot = groundAt(bladeX, bladeZ),
      tall = between(0.09, 0.2) * (0.6 + 0.4 * strength),
      lean = [between(-0.5, 0.5) * tall, between(-0.5, 0.5) * tall],
      green = shade(vary(lush(albedo, strength), 0.3), normal, between(0.95, 1.2));
    brush(
      0.35 + 0.05 * i, [bladeX, foot, bladeZ], [bladeX + lean[0] * 0.3, foot + tall * 0.6, bladeZ + lean[1] * 0.3],
      [bladeX + lean[0], foot + tall, bladeZ + lean[1]], 0.022, green, light(green), 2, 0.3, 0, tall * 0.3, 0.35, 0,
      0.2, 0, 1
    );
  }
}
