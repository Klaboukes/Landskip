// The ground close to the eye: what lies and stands between the tufts where the eye comes low over the land. Sprays of
// short grass, each a dry
// upward touch that breaks into blades at its tip, with single blades among them; old leaves and twigs under the trees;
// pebbles, grit and dry
// stalks where little grows; here and there one head of a flower that has its field there. Level 2 of the low growth
// (flora.js sows it, paint.js lays it
// in tiles near the eye). It takes over from the soft turf of herbs.js, which stands for it from some 15 units on, and
// is gone at 30: each mark has a rank of its own
// between NEARBY and 1, so it thickens as the eye comes down and nothing comes on at once.
// Its tones lie close together and its touches are broad: thin blades in strong contrasts made the picture flicker as
// it slid by from low down.
import {TAU, lerp, smooth, clamp, mix3, times, valueNoise, handOn} from '../world/world.js';
import {W, lit, SUNH, GLINT} from '../paint/paint.js';
import {habit} from './herbs.js';
import {rippled, rippleAt} from '../paint/sands.js';

/* how many marks to a step of the ground (1.7 units square): across and along, two at each place where the grass is
   thick. NEARBY: the least rank (RANKL in paint.js: gone at 30 units). REACH: through a long lens it shows less far
   than the tufts do */
const MARKS = 8,
  NEARBY = 0.75,
  REACH = 0.6,
  UP_NORMAL = [0, 1, 0];
const DEAD = [0.3, 0.2, 0.11],
  TWIG = [0.2, 0.15, 0.11],
  STRAW = [0.52, 0.43, 0.24],
  CONE = [0.27, 0.17, 0.1],
  DRIFT = [0.5, 0.47, 0.42],
  SHELL = [[0.86, 0.82, 0.72], [0.8, 0.66, 0.56], [0.2, 0.19, 0.24], [0.9, 0.88, 0.84]];
/* corners: the corners of the step (x, z, the colour of the ground, of the meadow, the way it faces, sun, height over
   the sea, how much wood, how much snow), as flora.js reckons them: [00, 10, 01, 11]; step: for the step: grass (how
   thick, 0 to 1), tall (how high the grass of the place is), stones (how many lie about), heads [{d, col, m}], leaves
   (the trees' leaves: their colour and how long they are), shade(x, z): how deep the shadow of a tree lies there (0 to 1), cones: conifers grow
   in this world, salt: the water below is the sea, wrack: the colour of the weed it leaves, ripe: how far the grass is
   in seed (0 to 1); put: the brush, born(): when the next mark is put down, R: dice, heightAt: the height of the
   ground */
/* where the stones lie: not spread evenly but gathered, in stretches a few steps wide with hardly any between them, and
   in a line along the water where the waves leave them */
const stony = (worldX, worldZ, above) =>
  0.1 +
  1.5 *
    smooth(
      0.57, 0.75,
      valueNoise(worldX * 0.4 + 31, worldZ * 0.4 + 5) * 0.7 + valueNoise(worldX * 1.3, worldZ * 1.3 + 11) * 0.3
    ) +
  1.7 *
    smooth(0.3, 0.5, above) *
    smooth(1, 0.65, above) *
    smooth(0.35, 0.6, valueNoise(worldX * 0.11 + 3, worldZ * 0.11 + 17));
export function sward(put, born, R, heightAt, corners, step) {
  const between = (a, b) => a + (b - a) * R(),
    ground = W.ground,
    [c00, c10, c01, c11] = corners;
  const blend = (field, i, u, v) =>
      (c00[field][i] * (1 - u) + c10[field][i] * u) * (1 - v) + (c01[field][i] * (1 - u) + c11[field][i] * u) * v,
    blendVec = (field, u, v) => [blend(field, 0, u, v), blend(field, 1, u, v), blend(field, 2, u, v)],
    blendNum = (field, u, v) =>
      (c00[field] * (1 - u) + c10[field] * u) * (1 - v) + (c01[field] * (1 - u) + c11[field] * u) * v;
  const randomRank = (power = 1) => NEARBY + (0.995 - 0.06 - NEARBY) * Math.pow(R(), power),
    tip = colour => handOn(
      [colour[0] * 1.12 + 0.006 * GLINT[0], colour[1] * 1.1 + 0.006 * GLINT[1], colour[2] * 1.05], colour
    );
  /* a mark that lies on the ground, length long, the way angle */
  const flat = (rank, x, z, length, angle, width, c1, c2, shape, dry, groundNormal, lift = 0.02, bow = 0) => {
    const dx = (Math.cos(angle) * length) / 2,
      dz = (Math.sin(angle) * length) / 2;
    put(
      rank, [x - dx, heightAt(x - dx, z - dz) + lift, z - dz],
      [x - dz * bow, heightAt(x, z) + lift * 1.3, z + dx * bow], [x + dx, heightAt(x + dx, z + dz) + lift, z + dz],
      width, c1, c2, shape, dry, 0, 0, 0, 0, 0, 0, REACH, groundNormal
    );
  };
  /* a pebble, halfLength its half-length. It lies: wider than it is high, a little sunk, of one tone that is its own
     (some dark, some pale, none far from the ground it lies on). One that is large enough to be seen as a thing has a
     thin shadow beside it on the ground and a touch of light on top; grit is one dab. A cobble (from 20 cm) has a side
     away from the sun as well, and shows as far as the near ground does */
  const pebble = (x, z, y, halfLength, groundColour, groundNormal, lightShare) => {
    const lightUp = [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3],
      shade = (albedo, gain, normal = groundNormal) => lit(albedo, normal, lightShare, y, gain),
      albedo = mix3(
        R() < 0.5 ? ground.rock : ground.rock2, groundColour, halfLength > 0.1 ? between(0.1, 0.4) : between(0.3, 0.65)
      ),
      gain = between(0.78, 1.1),
      bodyColour = shade(albedo, gain, lightUp),
      angle = R() * TAU,
      dx = Math.cos(angle) * halfLength,
      dz = Math.sin(angle) * halfLength,
      height = halfLength * between(0.5, 0.8),
      rank = halfLength > 0.1 ? NEARBY + 0.03 * R() : randomRank(halfLength > 0.06 ? 1.6 : 0.8);
    if (halfLength > 0.04) {
      const shadowColour = lit(groundColour, groundNormal, lightShare * 0.5, y, 0.93),
        offsetX = -SUNH[0] * halfLength * 0.5,
        offsetZ = -SUNH[2] * halfLength * 0.5;
      flat(
        rank - 0.004, x + offsetX, z + offsetZ, halfLength * 1.8, angle, height * 1.15, shadowColour, shadowColour, 3,
        0.1, groundNormal, 0.012
      );
    }
    if (halfLength > 0.1) {
      /* a cobble is a small boulder, and has its planes (flora.js): flat marks, not soft balls. The body goes over it
         three ways, and on it lie four short ones, each as light as the way it looks */
      const darkColour = shade(albedo, gain * 0.9, [-SUNH[0] * 0.35, 0.7, -SUNH[2] * 0.35]);
      let laid = 0;
      const mark = (way, outX, outZ, reach, up, drop, width, colour, dry) => {
        const overX = Math.cos(way) * halfLength * reach,
          overZ = Math.sin(way) * halfLength * reach;
        put(
          rank + 0.001 * laid++, [x + outX - overX, y + height * (up - drop), z + outZ - overZ],
          [x + outX, y + height * up, z + outZ], [x + outX + overX, y + height * (up - drop), z + outZ + overZ],
          height * width, colour, times(colour, 1.08), 0, dry, 0, 0, 0, 0, 0, 0, REACH
        );
      };
      for (let k = 0; k < 3; k++) mark(angle + k * 1.05, 0, 0, k ? 0.6 : 0.85, 0.45, 0.2, 1, darkColour, 0.2);
      for (let k = 3; k >= 0; k--) {
        const way = angle + 0.6 + k * 2.4,
          out = k ? 0.42 : 0.1,
          dirX = Math.cos(way),
          dirZ = Math.sin(way),
          colour = shade(albedo, gain * between(0.96, 1.1), [dirX * out * 1.2, 0.8, dirZ * out * 1.2]);
        mark(
          way + 1.57, dirX * out * halfLength, dirZ * out * halfLength, between(0.36, 0.5), k ? 0.72 : 0.92, 0.12, 0.5,
          colour, 0.4
        );
      }
      return;
    }
    put(
      rank, [x - dx, y + height * 0.3, z - dz], [x, y + height * 0.42, z], [x + dx, y + height * 0.3, z + dz],
      height * 1.35, bodyColour, times(bodyColour, between(0.94, 1.06)), 3, 0.15, 0, 0, 0, 0, 0, 0, REACH
    );
    if (halfLength > 0.055) {
      const lightColour = times(bodyColour, 1.14),
        shiftX = SUNH[0] * halfLength * 0.22,
        shiftZ = SUNH[2] * halfLength * 0.22;
      put(
        Math.min(0.935, rank + 0.004), [x - dx * 0.5 + shiftX, y + height * 0.62, z - dz * 0.5 + shiftZ],
        [x + shiftX, y + height * 0.72, z + shiftZ], [x + dx * 0.5 + shiftX, y + height * 0.6, z + dz * 0.5 + shiftZ],
        height * 0.5, lightColour, tip(lightColour), 3, 0.2, 0, 0, 0, 0, 0, 0, REACH
      );
    }
  };
  /* a stick that lies, length long the way angle: round, so it faces the eye; its light side up. twigs: how many twigs
     it still has */
  const stick = (x, z, length, angle, width, albedo, lightShare, twigs, rank) => {
    const y = heightAt(x, z),
      dx = (Math.cos(angle) * length) / 2,
      dz = (Math.sin(angle) * length) / 2,
      bow = between(-0.12, 0.12) * length,
      colour = lit(albedo, [SUNH[0] * 0.3, 0.85, SUNH[2] * 0.3], lightShare, y, between(0.8, 1.12)),
      pointAt = t => [
        x + dx * t - (dz / length) * bow * (1 - t * t) * 2, 0, z + dz * t + (dx / length) * bow * (1 - t * t) * 2
      ];
    if (width > 0.07) {
      const shadowColour = lit(mix3(albedo, [0.3, 0.27, 0.22], 0.6), UP_NORMAL, lightShare * 0.45, y, 0.8);
      flat(
        rank - 0.004, x - SUNH[0] * width, z - SUNH[2] * width, length * 1.02, angle, width * 2.6, shadowColour,
        shadowColour, 4, 0.1, UP_NORMAL, 0.015
      );
    }
    const p0 = pointAt(-1),
      p1 = pointAt(0),
      p2 = pointAt(1);
    p0[1] = heightAt(p0[0], p0[2]) + width * 0.45;
    p1[1] = heightAt(p1[0], p1[2]) + width * 0.6;
    p2[1] = heightAt(p2[0], p2[2]) + width * 0.4;
    put(rank, p0, p1, p2, width, times(colour, 0.86), colour, 1, 0.4, 0, 0, 0, 0, 0, 0, REACH);
    for (let k = 0; k < twigs; k++) {
      const t = between(-0.5, 0.6),
        branchAngle = angle + (R() < 0.5 ? 1 : -1) * between(0.5, 0.95),
        twigLength = length * between(0.14, 0.3),
        base = pointAt(t),
        end = [base[0] + Math.cos(branchAngle) * twigLength, 0, base[2] + Math.sin(branchAngle) * twigLength];
      base[1] = heightAt(base[0], base[2]) + width * 0.5;
      end[1] = heightAt(end[0], end[2]) + width * 0.3 + twigLength * between(0, 0.25);
      put(
        rank + 0.01, base, [(base[0] + end[0]) / 2, (base[1] + end[1]) / 2 + twigLength * 0.05, (base[2] + end[2]) / 2],
        end, width * 0.5, colour, colour, 1, 0.3, 0, 0, 0, 0, 0, 0, REACH
      );
    }
  };
  /* THE RIPPLES of bare sand, from close by: a soft dark mark in the lee of each crest and a light one on its brow */
  if (W.biomeDef.ripples) {
    const x0 = lerp(c00.x, c10.x, 0.5),
      z0 = lerp(c00.z, c01.z, 0.5),
      normal = blendVec('n', 0.5, 0.5),
      much = rippled(W, blendNum('e', 0.5, 0.5), 1 - normal[1]);
    if (much > 0.2) {
      const WIDE = 0.56,
        groundColour = blendVec('g', 0.5, 0.5);
      born();
      for (let k = 0; k < 4; k++) {
        if (R() > much) continue;
        const x = x0 + between(-0.85, 0.85),
          z = z0 + between(-0.85, 0.85),
          ripple = rippleAt(W, x, z, WIDE),
          light = blendNum('sv', 0.5, 0.5) * (1 - step.shade(x, z)),
          rank = randomRank(0.7),
          side = k % 2 ? 1 : -1,
          off = ripple.off - side * WIDE * 0.2,
          px = x - ripple.nx * off,
          pz = z - ripple.nz * off,
          facing = [normal[0] + ripple.nx * side * 0.46, 0.95, normal[2] + ripple.nz * side * 0.46],
          colour = lit(groundColour, facing, light, heightAt(px, pz), between(0.96, 1.04));
        flat(rank, px, pz, between(1.3, 2.3), ripple.way + between(-0.1, 0.1), WIDE * between(0.24, 0.36), colour,
          times(colour, 1.05), 1, 0.4, normal, 0.03,
          between(-0.05, 0.05));
      }
    }
  }
  /* THE LARGER THINGS THAT LIE, few to a step: cobbles where the stones are gathered, a fallen branch and cones under
     the trees, wood the water has left along its line */
  {
    const above = blendNum('e', 0.5, 0.5),
      snow = blendNum('sn', 0.5, 0.5),
      wood = blendNum('wood', 0.5, 0.5),
      x0 = lerp(c00.x, c10.x, 0.5),
      z0 = lerp(c00.z, c01.z, 0.5),
      groundColour = blendVec('g', 0.5, 0.5),
      groundNormal = blendVec('n', 0.5, 0.5),
      centreLight = blendNum('sv', 0.5, 0.5),
      somewhere = () => [x0 + between(-0.8, 0.8), z0 + between(-0.8, 0.8)];
    if (above > 0.25 && snow < 0.4) {
      born();
      if (
        R() <
        step.stones * 0.55 * stony(x0 + W.nx, z0 + W.nz, above) * (1 - 0.6 * step.grass * smooth(0.7, 2, above))
      ) {
        const count = 1 + Math.floor(R() * 2.6),
          [cx, cz] = somewhere();
        for (let k = 0; k < count; k++) {
          const x = cx + (k ? between(-0.5, 0.5) : 0),
            z = cz + (k ? between(-0.5, 0.5) : 0);
          pebble(
            x, z, heightAt(x, z), between(0.1, 0.2) * (k ? 0.75 : 1), groundColour, groundNormal,
            centreLight * (1 - step.shade(x, z))
          );
        }
      }
      if (wood > 0.25 && R() < 0.2 * wood) {
        const [x, z] = somewhere();
        stick(
          x, z, between(0.6, 1.7), R() * TAU, between(0.035, 0.075), mix3(TWIG, [0.36, 0.31, 0.26], between(0, 0.7)),
          centreLight * (1 - step.shade(x, z)), 1 + Math.floor(R() * 2.5), NEARBY + 0.04 * R()
        );
      }
      if (step.cones && wood > 0.3)
        for (let k = 0; k < 3; k++)
          if (R() < 0.4 * wood) {
            const [x, z] = somewhere(),
              y = heightAt(x, z),
              size = between(0.03, 0.055),
              angle = R() * TAU,
              colour = lit(
                CONE, [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3], centreLight * (1 - step.shade(x, z)), y, between(0.8, 1.2)
              );
            put(
              randomRank(), [x - Math.cos(angle) * size, y + size * 0.28, z - Math.sin(angle) * size],
              [x, y + size * 0.42, z], [x + Math.cos(angle) * size, y + size * 0.28, z + Math.sin(angle) * size],
              size * 0.85, times(colour, 0.85), colour, 2, 0.35, 0, 0, 0, 0, 0, 0, REACH
            );
          }
      /* along the water: driftwood, now and then a whole trunk, bleached; and in stretches heaps of what the water
         carried: on the sea its weed, dark and wet, on a lake old stalks of reed */
      if (above < 1.15 && R() < 0.16 * smooth(0.2, 0.4, above)) {
        const [x, z] = somewhere(),
          big = R() < 0.16;
        if (heightAt(x, z) > 0.2)
          stick(
            x, z, big ? between(1.8, 3.4) : between(0.5, 1.5),
            Math.atan2(groundNormal[0], -groundNormal[2]) + between(-0.5, 0.5),
            big ? between(0.11, 0.18) : between(0.05, 0.1), mix3(DRIFT, groundColour, 0.2), centreLight,
            R() < 0.3 ? 1 : 0, NEARBY + 0.04 * R()
          );
      }
      {
        const driftLine =
          smooth(0.4, 0.55, above) *
          smooth(1, 0.8, above) *
          smooth(0.36, 0.52, valueNoise((x0 + W.nx) * 0.21 + 40, (z0 + W.nz) * 0.21 + 2));
        if (R() < driftLine * (step.salt ? 0.9 : 0.45)) {
          const [cx, cz] = somewhere(),
            shoreAngle = Math.atan2(groundNormal[0], -groundNormal[2]),
            count = 5 + Math.floor(R() * 5),
            albedo = step.salt ? step.wrack : mix3(STRAW, TWIG, between(0.2, 0.6));
          if (step.salt) {
            const darkColour = lit(mix3(albedo, groundColour, 0.5), groundNormal, centreLight, heightAt(cx, cz), 0.8);
            flat(
              NEARBY, cx, cz, between(0.9, 1.3), shoreAngle + between(-0.2, 0.2), between(0.4, 0.6), darkColour,
              darkColour, 4, 0.2, groundNormal, 0.02
            );
          }
          for (let k = 0; k < count; k++) {
            const x = cx + between(-0.4, 0.4),
              z = cz + between(-0.22, 0.22),
              y = heightAt(x, z),
              colour = lit(
                mix3(albedo, groundColour, between(0, 0.2)), groundNormal, centreLight, y, between(0.7, 1.15)
              );
            if (y < 0.12) continue;
            if (step.salt)
              flat(
                NEARBY + 0.1 * R(), x, z, between(0.2, 0.45), shoreAngle + between(-0.9, 0.9), between(0.1, 0.2),
                times(colour, 0.85), k % 3 ? colour : times(colour, 1.4), k % 2 ? 2 : 0, 0.35, groundNormal, 0.03,
                between(-0.35, 0.35)
              );
            else
              flat(
                NEARBY + 0.1 * R(), x, z, between(0.25, 0.6), shoreAngle + between(-0.4, 0.4), between(0.018, 0.04),
                colour, tip(colour), 1, 0.3, groundNormal, 0.03, between(-0.15, 0.15)
              );
          }
        }
      }
    }
  }
  for (let j = 0; j < MARKS; j++)
    for (let i = 0; i < MARKS; i++) {
      const u = (i + R()) / MARKS,
        v = (j + R()) / MARKS,
        above = blendNum('e', u, v);
      if (above < 0.03) continue;
      const x = lerp(c00.x, c10.x, u),
        z = lerp(c00.z, c01.z, v),
        lightShare = blendNum('sv', u, v) * (1 - step.shade(x, z)),
        groundNormal = blendVec('n', u, v),
        wood = blendNum('wood', u, v),
        snow = blendNum('sn', u, v),
        groundColour = blendVec('g', u, v),
        y = heightAt(x, z),
        shade = (albedo, gain, normal = groundNormal) => lit(albedo, normal, lightShare, y, gain);
      born();
      /* it stands in patches a few steps wide, thick and dark or short and light, and within one it leans the same way
       */
      const worldX = x + W.nx,
        worldZ = z + W.nz,
        lean = valueNoise(worldX * 0.16 + 3, worldZ * 0.16 + 9) * 2 * TAU,
        patchNoise =
          valueNoise(worldX * 0.55, worldZ * 0.55) * 0.65 + valueNoise(worldX * 1.7 + 7, worldZ * 1.7) * 0.35,
        patchy = smooth(0.25, 0.75, patchNoise),
        thick =
          step.grass *
          smooth(0.7, 2, above) *
          (1 - 0.55 * wood) *
          (W.snow ? 0.3 * (1 - 0.8 * snow) : 1 - 0.85 * snow) *
          lerp(0.72, 1.08, patchy);
      if (R() < thick) {
        /* a spray of short grass: first its dark foot, broad and low, then the spray itself, then single blades */
        const albedo = W.snow ? [0.5, 0.42, 0.26] : times(blendVec('m', u, v), 1 - 0.3 * wood),
          baseColour = R() < 0.05 ? mix3(albedo, STRAW, 0.35) : albedo,
          height = step.tall * between(0.6, 1.45) * lerp(0.75, 1.3, patchy),
          angle = lean + between(-0.7, 0.7),
          leanLength = height * between(0.25, 0.75),
          leanX = Math.cos(angle) * leanLength,
          leanZ = Math.sin(angle) * leanLength,
          lightUp = [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3],
          tone = lerp(1.07, 0.9, patchy);
        const darkColour = shade(baseColour, between(0.84, 0.92) * tone, lightUp),
          midColour = shade(baseColour, between(0.92, 1.03) * tone, lightUp),
          /* a spray is a dry brush flicked up and out: toward its tip only the fuller bristles still mark, which are
             its blades. With a full brush each was one fat blade, a chip of paint (until 2026-12-23) */
          width = between(0.05, 0.08) + height * 0.09;
        put(
          /* its broad end lies in the ground: standing on it, before the eye, it was a wedge with a blunt foot */
          randomRank(1.6), [x, y - 0.05 - height * 0.2, z], [x + leanX * 0.12, y + height * 0.32, z + leanZ * 0.12],
          [x + leanX * 0.6, y + height * 0.85, z + leanZ * 0.6], width * 1.5, darkColour, times(darkColour, 1.1), 1,
          0.9, 0, height * 0.1, 0.2, 0, 0.4, 0, REACH
        );
        /* three, slim and each leaning its own way, that come to a point: two broad ones side by side, seen from very
           low, were chips whose end was a comb */
        for (let k = 0; k < 3; k++) {
          const bladeX = x + between(-0.16, 0.16),
            bladeZ = z + between(-0.16, 0.16),
            bladeScale = between(0.7, 1.15),
            turn = between(-0.5, 0.5),
            goX = leanX - leanZ * turn,
            goZ = leanZ + leanX * turn;
          put(
            randomRank(1.1), [bladeX, y - 0.04, bladeZ],
            [bladeX + goX * 0.3, y + height * 0.75 * bladeScale, bladeZ + goZ * 0.3],
            [bladeX + goX * 1.2 * bladeScale, y + height * 1.3 * bladeScale, bladeZ + goZ * 1.2 * bladeScale],
            width * 0.62, midColour, tip(midColour), 1, 0.45, 0, height * 0.3, 0.35, 0, 0.4, 0, REACH
          );
        }
        /* from some 16 units, and whole at 8: one or two single blades, thin, of uneven height, in tones close to the
           spray's, so that from near by it is grass and not chips of paint; one in seed where the season has it */
        for (let k = 0, blades = R() < 0.5 ? 2 : 1; k < blades; k++) {
          const bladeAngle = angle + between(-1.3, 1.3),
            bladeHeight = height * between(0.6, 1.8),
            reach = bladeHeight * between(0.15, 0.5),
            bladeX = x + between(-0.17, 0.17),
            bladeZ = z + between(-0.17, 0.17),
            bladeColour = shade(baseColour, between(0.9, 1.12) * tone, lightUp),
            endX = bladeX + Math.cos(bladeAngle) * reach,
            endZ = bladeZ + Math.sin(bladeAngle) * reach;
          put(
            0.84 + 0.095 * R(), [bladeX, y - 0.02, bladeZ],
            [bladeX + (endX - bladeX) * 0.3, y + bladeHeight * 0.62, bladeZ + (endZ - bladeZ) * 0.3],
            [endX, y + bladeHeight, endZ], 0.012 + bladeHeight * 0.035, bladeColour, tip(bladeColour), 1, 0.2, 0,
            bladeHeight * 0.3, 0.4, 0, 0, 0, REACH
          );
          if (!k && bladeHeight > height && R() < step.ripe * 0.45) {
            const headColour = shade(mix3(baseColour, STRAW, 0.6), between(0.95, 1.12), lightUp);
            put(
              0.935, [endX, y + bladeHeight * 0.94, endZ],
              [endX + (endX - bladeX) * 0.12, y + bladeHeight * 1.06, endZ + (endZ - bladeZ) * 0.12],
              [endX + (endX - bladeX) * 0.3, y + bladeHeight * 1.17, endZ + (endZ - bladeZ) * 0.3],
              0.018 + bladeHeight * 0.03, headColour, tip(headColour), 2, 0.3, bladeHeight * 0.3, bladeHeight * 0.36,
              0.4, 0, 0, 0, REACH
            );
          }
        }
        continue;
      }
      /* bare ground: so that no broad stroke of it lies bare, thin soft paint of its own colour, a little lighter or
         darker, and among it a touch of the brush that shows. In one stretch they run much the same way, as a brush
         goes; by the water, where the sand is wet, they are darker and run along the shore. (Touches alone, each with
         its ridge of paint, lay on sand like wood shavings) */
      const wet = smooth(0.32, 0.08, above),
        along = Math.atan2(groundNormal[0], -groundNormal[2]);
      if (R() < 0.6) {
        const gain = between(0.86, 1.1) * (1 - 0.13 * wet),
          colour = shade(groundColour, gain),
          hard = R() < 0.32;
        flat(
          NEARBY + 0.05 * R(), x, z, hard ? between(0.25, 0.6) : between(0.45, 1),
          wet > 0.5 ? along + between(-0.3, 0.3) : lean + between(-0.7, 0.7),
          hard ? between(0.08, 0.17) : between(0.22, 0.45), hard ? times(colour, lerp(1, 1 / gain, 0.5)) : colour,
          times(colour, between(0.97, 1.04)), hard ? 0 : 4, 0.45, groundNormal, 0.025, between(-0.2, 0.2)
        );
      }
      if (snow > 0.45) {
        if (R() < 0.04) {
          const height = between(0.1, 0.28),
            angle = R() * TAU,
            stalkColour = shade(STRAW, 0.8, UP_NORMAL);
          put(
            randomRank(), [x, y - 0.03, z],
            [x + Math.cos(angle) * height * 0.1, y + height * 0.6, z + Math.sin(angle) * height * 0.1],
            [x + Math.cos(angle) * height * 0.4, y + height, z + Math.sin(angle) * height * 0.4], 0.02, stalkColour,
            stalkColour, 1, 0.3, 0, height * 0.2, 0.2, 0, 0, 0, REACH
          );
        }
        continue;
      }
      /* grit: a grain of the ground's stone, seen from near by only */
      if (R() < 0.14 * (1 - thick) * (0.4 + step.stones * 2)) {
        const size = 0.007 + 0.012 * R(),
          colour = shade(
            mix3(R() < 0.5 ? ground.rock : ground.rock2, groundColour, between(0.35, 0.7)), between(0.74, 1.14)
          ),
          angle = R() * TAU;
        put(
          0.82 + 0.115 * R(), [x - Math.cos(angle) * size, y + size * 0.5, z - Math.sin(angle) * size],
          [x, y + size * 0.65, z], [x + Math.cos(angle) * size, y + size * 0.5, z + Math.sin(angle) * size], size * 1.3,
          colour, colour, 3, 0.1, 0, 0, 0, 0, 0, 0, REACH
        );
      }
      /* the line where the water leaves what it carried: bits of stalk and wood, dark, lying along the shore */
      {
        const driftLine =
          smooth(0.48, 0.58, above) *
          smooth(0.82, 0.7, above) *
          smooth(0.3, 0.5, valueNoise(worldX * 0.21 + 40, worldZ * 0.21 + 2));
        if (driftLine > 0 && R() < 0.8 * driftLine) {
          if (step.salt) {
            const colour = shade(mix3(step.wrack, groundColour, between(0.2, 0.5)), between(0.85, 1.3));
            if (R() < 0.35) {
              const darkColour = shade(mix3(step.wrack, groundColour, 0.62), 0.9);
              flat(
                NEARBY, x, z, between(0.6, 1.1), along + between(-0.2, 0.2), between(0.25, 0.4), darkColour, darkColour,
                4, 0.2, groundNormal, 0.02
              );
            }
            flat(
              NEARBY + 0.12 * R(), x, z, between(0.3, 0.7), along + between(-0.35, 0.35), between(0.08, 0.18),
              times(colour, 0.88), colour, R() < 0.4 ? 2 : 0, 0.4, groundNormal, 0.03, between(-0.25, 0.25)
            );
          } else {
            const colour = shade(mix3(TWIG, STRAW, between(0.2, 0.8)), between(0.75, 1.1));
            flat(
              randomRank(), x, z, between(0.15, 0.45), along + between(-0.45, 0.45), between(0.016, 0.04), colour,
              tip(colour), 1, 0.3, groundNormal, 0.03, between(-0.2, 0.2)
            );
          }
          continue;
        }
      }
      /* shells, on a shore of the sea: whole or broken, pale, a few dark ones of mussels; most where the water left its
         line */
      if (step.salt && above < 1.3 && R() < 0.022 + 0.12 * smooth(0.35, 0.5, above) * smooth(1, 0.75, above)) {
        const size = 0.009 + 0.032 * R() * R(),
          colour = shade(SHELL[Math.floor(R() * 4)], between(0.72, 0.98), [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3]),
          angle = R() * TAU;
        put(
          0.8 + 0.135 * R(), [x - Math.cos(angle) * size, y + size * 0.45, z - Math.sin(angle) * size],
          [x, y + size * 0.7, z], [x + Math.cos(angle) * size, y + size * 0.45, z + Math.sin(angle) * size],
          size * 1.25, colour, times(colour, 1.06), R() < 0.5 ? 2 : 3, 0.15, 0, 0, 0, 0, 0, 0, REACH
        );
        continue;
      }
      const roll = R();
      if (roll < wood * 0.8) {
        /* under trees: an old leaf, or a twig */
        if (R() < 0.12) {
          const colour = shade(TWIG, between(0.8, 1.2));
          flat(
            randomRank(), x, z, between(0.2, 0.55), R() * TAU, between(0.018, 0.035), colour, tip(colour), 1, 0.2,
            groundNormal, 0.04, between(-0.3, 0.3)
          );
        } else {
          const kin = step.leaves.length ? step.leaves[Math.floor(R() * step.leaves.length)] : null,
            leaf = kin && R() < step.fresh ? kin : null,
            colour = shade(mix3(leaf ? leaf.colour : DEAD, DEAD, between(0, 0.5)), between(0.75, 1.25)),
            /* as long as the leaves of these trees are, a birch's 5 cm and a sycamore's 14: what walks beside them tells
               their size. Two or three lie where one large one would, or the ground under the trees is bare */
            long = kin ? kin.length : 0.08;
          for (let k = 0; k < (long < 0.07 ? 3 : long < 0.12 ? 2 : 1); k++) {
            const leafX = x + (k ? between(-0.25, 0.25) : 0),
              leafZ = z + (k ? between(-0.25, 0.25) : 0);
            flat(
              randomRank(), leafX, leafZ, long * between(0.75, 1.2), R() * TAU,
              long * between(0.36, 0.56), k ? times(colour, between(0.85, 1.15)) : colour,
              tip(colour), 2, 0.15,
              [groundNormal[0] + between(-0.4, 0.4), groundNormal[1], groundNormal[2] + between(-0.4, 0.4)],
              0.012 + long * 0.1, between(-0.3, 0.3)
            );
          }
        }
      } else if (R() < step.stones * (1 - 0.75 * thick) * stony(worldX, worldZ, above))
        pebble(x, z, y, 0.018 + 0.095 * Math.pow(R(), 3.4), groundColour, groundNormal, lightShare);
      else if (above > 1 && R() < 0.1 + 0.25 * step.grass) {
        const colour = shade(mix3(STRAW, groundColour, 0.4), between(0.8, 1.15));
        flat(
          randomRank(), x, z, between(0.15, 0.4), R() * TAU, between(0.016, 0.03), colour, tip(colour), 1, 0.3,
          groundNormal, 0.03, between(-0.4, 0.4)
        );
      }
    } /* a dry stalk that lies */
  /* single heads of the flowers that have their field here, lower than the clumps */
  for (const head of step.heads)
    for (let k = 0; k < 5; k++) {
      if (R() > head.m * 0.55) continue;
      const u = R(),
        v = R(),
        above = blendNum('e', u, v);
      if (above < 1.1 || blendNum('sn', u, v) > 0.4) continue;
      const x = lerp(c00.x, c10.x, u),
        z = lerp(c00.z, c01.z, v),
        y = heightAt(x, z),
        build = habit(head.d),
        def = head.d,
        height = Math.min(def.h[1], Math.max(def.h[0] * between(0.55, 0.95), step.tall * between(0.8, 1.2)));
      const lightShare = blendNum('sv', u, v) * (1 - step.shade(x, z)),
        angle = R() * TAU,
        leanX = Math.cos(angle) * height * 0.12,
        leanZ = Math.sin(angle) * height * 0.12,
        r = clamp((build.r || 0.02) * 1.7, 0.022, 0.07) * between(0.8, 1.15),
        lightUp = [SUNH[0] * 0.3, 0.9, SUNH[2] * 0.3],
        headColour = lit(head.col, lightUp, lightShare, y, between(0.88, 1.14)),
        stemColour = lit(mix3(build.lc || [0.1, 0.2, 0.05], blendVec('m', u, v), 0.5), lightUp, lightShare, y, 0.8),
        sway = height * 0.2,
        rank = randomRank(0.9);
      born();
      put(
        Math.min(0.935, rank + 0.04), [x, y - 0.02, z], [x + leanX * 0.3, y + height * 0.55, z + leanZ * 0.3],
        [x + leanX, y + height, z + leanZ], 0.008 + height * 0.012, stemColour, stemColour, 1, 0.2, 0, sway, 0.3, 0, 0,
        0, REACH
      );
      if (build.head === 'spike')
        put(
          rank, [x + leanX * 0.6, y + height * 0.62, z + leanZ * 0.6],
          [x + leanX * 0.8, y + height * 0.82, z + leanZ * 0.8], [x + leanX, y + height * 1.04, z + leanZ],
          0.03 + height * 0.05, headColour, tip(headColour), 2, 0.35, sway * 0.6, sway, 0.4, 0.2, 0, 0, REACH
        );
      else
        put(
          rank, [x + leanX - r * 0.6, y + height - r * 0.25, z + leanZ], [x + leanX, y + height + r * 0.1, z + leanZ],
          [x + leanX + r * 0.6, y + height + r * 0.2, z + leanZ], r * 1.6, headColour, tip(headColour), 3, 0.2, sway,
          sway, 0.4, 0.2, 0, 0, REACH
        );
    }
}
