// THE TREES OF A CYPRESS SWAMP. A bald cypress stands in the water on a foot three times as wide as its trunk, folded
// in
// deep flutes like a curtain; round it stand its knees, blunt cones of its own root that come up out of the water. The
// trunk goes up straight and bare, and high above it holds its boughs out level, so that an old one is flat on top; its
// leaf is fine as a feather and lies on the boughs in thin plates. From all of them hangs grey moss. The pond cypress
// is
// the same tree made slender, with a smaller foot and boughs that turn up.
// Spanish moss (mossOn) hangs in the live oak as well: long grey curtains, each fast at its bough while its end swings.
// Painted with the hand of trees.js, as dryland.js is.
import {SEA, TAU, lerp, times, mix3} from '../world/world.js';
import {W, lit, SUNH, add, norm, heightAt} from '../paint/paint.js';
import {stroke, wood, twigs, lump, hanging, HOLDS} from './trees.js';

let R = Math.random;
const between = (a, b) => a + (b - a) * R();
const vary = (colour, amount) => times(colour, 1 + (R() - 0.5) * amount);
const raise = (p, amount) => [p[0], p[1] + amount, p[2]];
const oneOf = colours => (colours ? (Array.isArray(colours[0]) ? colours[Math.floor(R() * colours.length)] : colours) : null);

const MOSS = [0.245, 0.27, 0.215];
/* A CURTAIN OF MOSS from a place on a bough, long metres long: a handful of thin strands side by side along the bough
   (way, its bearing), each of its own length, so that its lower edge is ragged and the light comes through it */
function curtain(from, way, long, sunlight, rank) {
  const tone = lit(vary(MOSS, 0.2), norm([SUNH[0] * 0.5, 0.25, SUNH[2] * 0.5]), sunlight, from[1], between(0.85, 1.1)),
    strands = 3 + Math.floor(R() * 2),
    broad = long * between(0.18, 0.34);
  for (let i = 0; i < strands; i++) {
    const off = ((i + 0.5) / strands - 0.5) * broad + between(-0.05, 0.05),
      down = long * (i === strands >> 1 ? 1 : between(0.35, 0.85)),
      drift = between(-0.05, 0.05) * down,
      root = [from[0] + Math.cos(way) * off, from[1], from[2] + Math.sin(way) * off],
      colour = times(tone, between(0.78, 1.22));
    hanging(i === strands >> 1 ? rank : rank + 1, raise(root, down * 0.12),
      [root[0] + drift * 0.4, root[1] - down * 0.46, root[2]],
      [root[0] + drift, root[1] - down, root[2] + drift], 0.07 + down * between(0.075, 0.11), colour,
        vary(times(colour, 1.15), 0.12), 1, 0.55,
      down * 0.08);
  }
}
/* moss in a crown that another painter made (a live oak): it hangs from the under side of its boughs, all round */
export function mossOn(dice, x, y, z, height, def, sunlight, build) {
  R = dice;
  const count = Math.round(def.moss * between(6, 12)),
    half = height * def.w * 0.5 * (build.cw || 1),
    foot = 1 - (build.deep || 0.6);
  for (let i = 0; i < count; i++) {
    const angle = R() * TAU,
      off = half * Math.sqrt(between(0.08, 0.95)),
      up = y + height * lerp(foot + 0.12, foot + 0.3, 1 - (off / half) ** 2) + height * between(-0.05, 0.08);
    curtain([x + Math.cos(angle) * off, up, z + Math.sin(angle) * off], angle, Math.min(height * between(0.1, 0.24),
      up - y - 0.8), sunlight * 0.75,
      i < 4 ? 1 : 2);
  }
}

/* THE FOOT: a body that narrows from the water up, and round it the flutes, broad at the water, drawn in to the trunk,
     with a dark fold between each two. Each stands out as it is lit, so the foot is round from any side */
function buttress(x, line, z, top, flare, spread, thick, flutes, bark, fair, body, sunlight) {
  /* where two marks lie in one plane, end over end, they have one colour: which of them is in front changes with every
     breath of wind, and with two colours that was a flicker on the trunk */
  stroke(0, [x, line - flare * 0.22, z], [x, line + flare * 0.42, z], top, spread * 0.86, times(body, 0.72), body, 1,
    0.12);
  const turn = R() * TAU;
  for (let i = 0; i < flutes; i++) {
    const angle = turn + (i / flutes) * TAU + between(-0.16, 0.16),
      out = spread * 0.5 * between(0.82, 1.2),
      tall = flare * between(0.85, 1.35),
      ridge = (dir, far, rise, near) => [
        [x + Math.cos(dir) * far * 1.1, line - tall * 0.18, z + Math.sin(dir) * far * 1.1],
        [x + Math.cos(dir) * lerp(near, far, 0.26), line + rise * 0.34, z + Math.sin(dir) * lerp(near, far, 0.26)],
        [x + Math.cos(dir) * near, line + rise, z + Math.sin(dir) * near]
      ],
      normal = norm([Math.cos(angle), 0.35, Math.sin(angle)]),
      colour = lit(mix3(bark, fair, 0.45), normal, sunlight, line + 1, between(0.92, 1.08));
    stroke(0.9, ...ridge(angle, out, tall, thick * 0.38), spread * 0.27, colour, vary(times(colour, 1.1), 0.1), 1,
      0.22);
    const fold = angle + Math.PI / flutes,
      dark = lit(times(bark, 0.42), norm([Math.cos(fold), 0.2, Math.sin(fold)]), sunlight * 0.5, line + 1);
    stroke(2, ...ridge(fold, out * 0.82, tall * 0.8, thick * 0.4), spread * 0.09, dark, dark, 1, 0.3);
    /* as far as the water stands in a wet year it is dark */
    const wet = lit(times(bark, 0.5), normal, sunlight, line, 0.95),
      foot = [x + Math.cos(angle) * out * 1.03, line - 0.16, z + Math.sin(angle) * out * 1.03];
    stroke(2, foot, raise(foot, 0.25), [x + Math.cos(angle) * out * 0.86, line + between(0.55, 1),
      z + Math.sin(angle) * out * 0.86],
      spread * 0.12, wet, times(wet, 1.12), 1, 0.4);
  }
}
/* the foot of a tree that trees.js made: a tupelo's is swollen as a cypress's is, smoother and lower */
export function swollen(dice, x, y, z, height, def, sunlight) {
  R = dice;
  const line = Math.max(y, SEA),
    flare = height * between(0.1, 0.15),
    fair = times(def.trunk, 1.35),
    body = lit(def.trunk, norm([SUNH[0] * 0.2, 0.2, SUNH[2] * 0.2]), sunlight, line + 1);
  buttress(x, line, z, [x, line + flare * 1.35, z], flare, height * 0.1 * def.swollen, height * 0.034, 5, def.trunk,
    fair, body, sunlight);
}
/* def (cypress.js): stem, how thick the trunk is over its foot (of its height); foot: how much wider that is where it
   stands in the water; knees: how many; moss: how much hangs in it; slender: a pond cypress */
export function baldcypress(dice, x, y, z, height, plant, sunlight) {
  R = dice;
  const {def} = plant,
    leaf = oneOf(plant.leaf),
    slender = def.slender || 0,
    old = !slender && R() < 0.7,
    thick = height * def.stem * between(0.85, 1.25),
    spread = thick * def.foot * between(0.85, 1.2),
    line = Math.max(y, SEA) /* where it comes out of the water */,
    flare = height * between(0.13, 0.19) * (slender ? 0.75 : 1),
    leanAngle = R() * TAU,
    lean = height * between(0, 0.035),
    at = share => [
      x + Math.cos(leanAngle) * lean * share * share, y + height * share, z + Math.sin(leanAngle) * lean * share * share
    ],
    girth = share => thick * (1.04 - 0.62 * share),
    tone = between(0.88, 1.12),
    bark = times(def.trunk, tone),
    fair = times(def.trunk2, tone),
    middleY = y + height * 0.35,
    shaded = lit(bark, norm([-SUNH[0], 0.15, -SUNH[2]]), sunlight, middleY),
    sunny = lit(fair, norm([SUNH[0] * 0.85, 0.3, SUNH[2] * 0.85]), sunlight, middleY),
    body = mix3(shaded, sunny, 0.32);
  /* the trunk: flat marks end over end, on them the side in shade and the side the sun is on */
  const foot = (line - y + flare * 1.05) / height;
  stroke(0, at(foot), at((foot + 0.52) / 2), at(0.52), girth(0.16), body, body, 0, 0.2);
  stroke(0, at(0.49), at(0.72), at(0.97), girth(0.52) * 1.12, body, vary(body, 0.1), 1, 0.25);
  for (const [from, to] of [[0.05, 0.31], [0.29, 0.6]]) {
    const wide = girth((from + to) / 2),
      upper = from > 0.2;
    for (const [out, side, breadth, colour, rank] of [
      /* (they let go before the trunk does: far off it is one mark. With its two sides on it, a wood of thin trunks
         flickered as the eye went by) */
      [-0.24, 0.14, 0.5, mix3(shaded, body, 0.4), 1.4], [0.26, 0.02, 0.46, times(sunny, 1.04), 1.4]
    ]) {
      /* they wind a little about the trunk, as its grain does. Straight up, such a mark lay as far off as the trunk
         itself over its whole length, seen from one side or the other, and the whole trunk flickered */
      const beside = share => {
        const wound = (share - 0.3) * 1.5,
          across = (out * Math.cos(wound) - side * Math.sin(wound)) * wide,
          aside = (out * Math.sin(wound) + side * Math.cos(wound)) * wide;
        return add(at(share), [SUNH[0] * across - SUNH[2] * aside, 0, SUNH[2] * across + SUNH[0] * aside]);
      };
      stroke(rank, beside(from), beside((from + to) / 2), beside(to), wide * breadth, colour,
        upper ? mix3(colour, body, 0.55) : colour, upper ? 1 : 0, 0.4);
    }
  }
  /* its bark hangs in long strips */
  for (let i = 0; i < 5; i++) {
    const angle = R() * TAU,
      from = between(0.12, 0.5),
      long = between(0.05, 0.13),
      out = girth(from) * 0.44,
      facing = Math.cos(angle) * SUNH[0] + Math.sin(angle) * SUNH[2],
      colour = times(facing > 0.1 ? sunny : shaded, between(0.68, 0.85)),
      offset = [Math.cos(angle) * out, 0, Math.sin(angle) * out];
    stroke(3, add(at(from), offset), add(at(from + long / 2), offset), add(at(from + long), offset), thick * 0.09,
      colour, colour, 1, 0.45);
  }
  buttress(x, line, z, at((line - y + flare * 1.5) / height), flare, spread, thick, slender ? 5 : 7, bark, fair, body,
    sunlight);
  /* the knees */
  if (y < SEA + 0.4) {
    const count = Math.round(def.knees * between(0.4, 1.3));
    for (let i = 0; i < count; i++) {
      const angle = R() * TAU,
        off = spread * 0.5 + lerp(0.25, height * 0.16, R() * R()),
        kneeX = x + Math.cos(angle) * off,
        kneeZ = z + Math.sin(angle) * off,
        ground = heightAt(kneeX, kneeZ);
      if (ground < SEA - 0.9 || ground > SEA + 0.6) continue;
      const foot = Math.max(ground, SEA),
        tall = lerp(0.22, height * 0.055, R() * R()) * (off < spread ? 1.25 : 1),
        wide = 0.12 + tall * 0.36,
        slant = between(-0.12, 0.12) * tall,
        dark = lit(times(bark, 0.7), [-SUNH[0] * 0.8, 0.3, -SUNH[2] * 0.8], sunlight, foot + tall * 0.5),
        light = lit(mix3(fair, [0.5, 0.36, 0.26], 0.35), norm([SUNH[0], 0.5, SUNH[2]]), sunlight, foot + tall * 0.5);
      stroke(i < 3 ? 1 : 2, [kneeX, foot - tall * 0.2, kneeZ], [kneeX + slant * 0.3, foot + tall * 0.45, kneeZ],
        [kneeX + slant, foot + tall, kneeZ], wide, dark, vary(times(dark, 1.15), 0.15), 1, 0.2);
      stroke(2, [kneeX + SUNH[0] * wide * 0.2, foot - tall * 0.1, kneeZ + SUNH[2] * wide * 0.2],
        [kneeX + SUNH[0] * wide * 0.17 + slant * 0.3, foot + tall * 0.42, kneeZ + SUNH[2] * wide * 0.17],
        [kneeX + slant, foot + tall * 0.96, kneeZ], wide * 0.5, light, times(light, 1.08), 1, 0.35);
    }
  }
  /* the crown: boughs held out level from the bare trunk up; an old one is widest near its flat top, a young one a cone */
  const half = height * def.w * 0.5,
    clear = slender ? between(0.36, 0.46) : old ? between(0.5, 0.6) : between(0.36, 0.44),
    boughs = slender ? 7 : old ? 8 : 9,
    first = R() * TAU;
  for (let i = 0; i < boughs; i++) {
    const up = (i + 0.4) / boughs,
      share = lerp(clear, 0.95, up),
      angle = first + i * 2.4 + between(-0.35, 0.35),
      reach = half * (old ? 0.62 + 0.5 * Math.sin(up * 2.3) - (up > 0.85 ? 0.35 : 0) : 1.08 - 0.82 * up) * between(0.75,
        1.12),
      dx = Math.cos(angle),
      dz = Math.sin(angle),
      from = at(share - 0.02),
      climb = reach * (slender ? 0.42 : old ? 0.1 : 0.22),
      end = [from[0] + dx * reach, from[1] + climb, from[2] + dz * reach],
      middle = [from[0] + dx * reach * 0.5, from[1] + climb * 0.62 + reach * 0.07, from[2] + dz * reach * 0.5];
    if (leaf) wood(i % 3 ? 1 : HOLDS, from, middle, end, thick * (0.34 - 0.16 * up), bark, sunlight * 0.6, fair);
    else {
      /* bare, against the sky, a bough is one light stroke: the dark under side that wood gives it was a black hook */
      const grey = lit(vary(mix3(bark, fair, 0.35), 0.14),
        norm([SUNH[0] * 0.5 + dx * 0.3, 0.45, SUNH[2] * 0.5 + dz * 0.3]), sunlight, from[1]);
      stroke(0.5, from, middle, end, thick * (0.19 - 0.08 * up), grey, times(grey, 1.05), 1, 0.3);
    }
    const plates = slender ? 2 : 2 + (reach > half * 0.8 ? 1 : 0);
    for (let k = 0; k < plates; k++) {
      const along = [0.96, 0.52, 0.76][k],
        side = [0, -0.16, 0.34][k] * reach * (R() < 0.5 ? -1 : 1),
        size = half * between(0.33, 0.44) * (slender ? 1.05 : 1) * (k ? 0.92 : 1),
        centre = [
          from[0] + dx * reach * along - dz * side, lerp(from[1], end[1], along) + size * 0.16 + reach * 0.05,
          from[2] + dz * reach * along + dx * side
        ];
      if (leaf)
        lump(centre, size, size * (slender ? 0.62 : 0.4),
          norm([dx * (0.4 + 0.5 * along), 0.75, dz * (0.4 + 0.5 * along)]), leaf, sunlight,
          {core: 1, dabs: 3, lights: 2, droop: 0.3, fine: 1}, null, false);
      else twigs(k ? 2 : 1, centre, size * 1.05, times(def.trunk, 0.85), sunlight, 3);
    }
    if (R() < def.moss * (leaf ? 1 : 0.7)) {
      const strands = 1 + Math.floor(R() * 2.4);
      for (let k = 0; k < strands; k++) {
        const along = between(0.3, 0.98),
          root = [from[0] + dx * reach * along, lerp(from[1], end[1], along) + reach * 0.03,
            from[2] + dz * reach * along];
        curtain(root, angle, height * between(0.06, 0.17), sunlight * (leaf ? 0.8 : 1), k ? 2 : 1);
      }
    }
  }
  if (leaf) lump(at(0.985), half * 0.36, half * 0.24, [0, 1, 0], leaf, sunlight, {core: 1, dabs: 4, lights: 2,
    droop: 0.2, fine: 1}, null, false);
  else twigs(1, at(0.96), half * 0.36, times(def.trunk, 0.85), sunlight, 3);
}
