// LAVA as it is painted (world/lava.js says where it lies): its colours, the way the brush goes over it, and the blocks
// that broke off. It is black where it is young and brown as rust where it is older, and what makes it a rock and not a
// dark field is the light: its skin is heaved and folded, so that one stroke takes the sun and the next does not.
import {SEA, TAU, smooth, mix3, times, fbm, valueNoise} from '../world/world.js';
import {lit, SUNH, heightAt} from './paint.js';
import {mossAt, mossOver} from './mosslava.js';

/* what grows on the rock where the waves reach it, and the grey lichen higher up */
const WEED = [0.2, 0.27, 0.06],
  LICHEN = [0.36, 0.34, 0.3],
  WORN = [0.19, 0.19, 0.215];
/* the colour of the lava at a place: elevation above the sea; fine: a grain of 0 to 1 that changes from stroke to
   stroke */
export function lavaColour(W, x, z, elevation, fine) {
  const {lava, lava2} = W.ground,
    old = fbm((x + W.nz) * 0.018, (z + W.nx) * 0.018, 2),
    skin = fbm((x + W.nx) * 0.16, (z + W.nz) * 0.16, 2);
  let colour = mix3(lava, lava2, 0.85 * smooth(0.5, 0.72, old + (skin - 0.5) * 0.4));
  colour = times(colour, 0.6 + 0.8 * fine);
  /* one stroke in some eight is worn smooth, and shines a little */
  if (fine > 0.8) colour = mix3(colour, WORN, 0.6);
  colour = mix3(colour, LICHEN, 0.3 * smooth(0.6, 0.8, skin) * smooth(1.6, 3.4, elevation));
  /* a hem of green weed at the water, which the iguanas come down for */
  const hem = smooth(-0.7, -0.1, elevation) * (1 - smooth(0.12, 0.5, elevation));
  colour = mix3(colour, WEED, 0.62 * hem * smooth(0.3, 0.6, skin));
  return W.ground.moss ? mossOver(W, colour, x, z, elevation, fine) : colour;
}
/* how a stroke on it faces: the ground's own way, tilted by the folds and swells that the grid of the land is too
   coarse for */
export function heaved(normal, x, z) {
  const at = (px, pz) => valueNoise(px * 0.42 + 7, pz * 0.42) + 0.45 * valueNoise(px * 1.15, pz * 1.15 + 5),
    here = at(x, z),
    dx = (at(x + 0.35, z) - here) * 2.4,
    dz = (at(x, z + 0.35) - here) * 2.4,
    nx = normal[0] - dx,
    nz = normal[2] - dz,
    length = Math.hypot(nx, normal[1], nz);
  return [nx / length, normal[1] / length, nz / length];
}

/* A BLOCK of it, flat on top and broken off at its sides: the dark mass, then its faces, each one flat stroke as
   light as the way it looks makes it. stroke: the hand of flora.js; random: its dice */
export function lavaBlock(stroke, W, rock, lightShare, random) {
  const between = (a, b) => a + (b - a) * random(),
    size = rock.s,
    y = heightAt(rock.x, rock.z),
    tint = mix3(W.ground.lava, W.ground.lava2, rock.r * 0.9),
    way = random() * TAU,
    high = size * between(0.5, 0.85),
    corners = [0, 1, 2, 3, 4].map(k => way + (k * TAU) / 5 + between(-0.3, 0.3)),
    place = (angle, out, up) => [rock.x + Math.cos(angle) * size * out, y + up * high,
      rock.z + Math.sin(angle) * size * out];
  const put = (a, b, c, width, normal, gain, shape = 0) => {
    const colour = lit(tint, normal, lightShare, y + high, gain * between(0.92, 1.1));
    stroke(a, b, c, width, colour, times(colour, between(0.95, 1.25)), shape, 0.3, 0, 0, 0, 0);
  };
  /* the mass, across two ways, so that it holds from every side */
  for (const turn of [way, way + 1.4])
    put(place(turn, 0.78, 0.22), [rock.x, y + high * 0.42, rock.z], place(turn + Math.PI, 0.78, 0.18), high * 0.95,
      [-SUNH[0] * 0.5, 0.25, -SUNH[2] * 0.5], 0.62);
  /* its sides, from corner to corner */
  corners.forEach((angle, k) => {
    const next = corners[(k + 1) % 5] + (k === 4 ? TAU : 0),
      middle = (angle + next) / 2;
    /* as straight as it broke: the middle lies on the line between the two corners */
    put(place(angle, 0.86, 0.36), place(middle, 0.7, 0.42), place(next, 0.86, 0.34), high * 0.7,
      [Math.cos(middle) * 0.85, 0.4, Math.sin(middle) * 0.85], 1);
  });
  /* and its top, tilted a little, with a crack */
  const lean = [between(-0.25, 0.25), 0.95, between(-0.25, 0.25)],
    moss = W.ground.moss ? mossAt(W, rock.x, rock.z, y - SEA) : 0;
  if (moss > 0) for (let i = 0; i < 3; i++) tint[i] += (W.ground.moss[i] - tint[i]) * moss * 0.8;
  for (const side of [-0.3, 0.28])
    put(place(way + 0.6, 0.55, 0.86 + side * 0.12), [rock.x + Math.cos(way + 2) * size * side, y + high * 0.95,
      rock.z + Math.sin(way + 2) * size * side],
      place(way + 0.6 + Math.PI, 0.55, 0.84), size * 0.34, lean, 1.12);
}

/* THE SKIN of the lava near the eye, over the strokes of the ground, for a region of the land round (cx, cz):
   where it cooled slowly it lies in ropes, bow within bow; where the crust broke, its plates tilt with a dark gap
   under one edge; long cracks run over it; and where it came down as rubble it is all splinters. ranked(rank): how
   soon what follows is left out far off (flora.js) */
const CELL = 3.3;
export function* lavaSkin(stroke, ranked, W, cx, cz, wide, shade, dice, begin) {
  const {lava, lava2} = W.ground,
    between = (a, b) => a + (b - a) * dice(),
    n = Math.round(wide / CELL),
    line = (points, width, albedo, normal, light, gain, shape = 1, dry = 0.35) => {
      const colour = lit(albedo, normal, light, points[1][1], gain * between(0.9, 1.12));
      stroke(...points, width, colour, times(colour, between(0.9, 1.2)), shape, dry, 0, 0, 0, 0);
    };
  for (let j = 0; j < n; j++) {
    yield;
    for (let i = 0; i < n; i++) {
      const x = cx - wide / 2 + (i + dice()) * CELL,
        z = cz - wide / 2 + (j + dice()) * CELL,
        roll = dice(),
        size = between(0.7, 1.5);
      if (W.lava.at(x, z) < 0.65 || heightAt(x, z) < SEA + 0.15) continue;
      const rubble = smooth(0.52, 0.6, valueNoise(x * 0.045 + W.nx, z * 0.045 + W.nz)),
        light = shade(x, z),
        way = W.lava.folds(x, z) + between(-0.5, 0.5),
        tint = mix3(lava, lava2, 0.7 * smooth(0.4, 0.7, fbm((x + W.nz) * 0.018, (z + W.nx) * 0.018, 2))),
        on = (px, pz, up = 0.05) => [px, heightAt(px, pz) + up, pz],
        toSun = (dx, dz) => (dx * SUNH[0] + dz * SUNH[2] > 0 ? 1 : 0);
      begin();
      ranked(roll < 0.45 ? between(0.2, 0.6) : between(0.5, 1));
      if (rubble > 0.5 ? roll < 0.8 : roll < 0.12) {
        /* rubble: splinters that stick up every way, dark on one side */
        for (let k = 0; k < 4; k++) {
          const angle = dice() * TAU,
            px = x + Math.cos(angle) * size * between(0.2, 1.3),
            pz = z + Math.sin(angle) * size * between(0.2, 1.3),
            lean = dice() * TAU,
            high = size * between(0.2, 0.42),
            dx = Math.cos(lean),
            dz = Math.sin(lean);
          /* straight, from the ground to its tip: bent over, they stood as black hoops */
          line([on(px - dx * high * 0.7, pz - dz * high * 0.7, -0.05), on(px, pz, high * 0.26), on(px + dx * high * 0.7,
            pz + dz * high * 0.7, high * 0.57)],
            high * between(0.7, 1.1), tint, [dx * 0.7, 0.55, dz * 0.7], light, k % 2 ? 0.55 : 1.25, k % 2 ? 1 : 0);
        }
      } else if (roll < 0.62) {
        /* ropes: bows pushed one into the other down the way it flowed */
        const bows = 2 + Math.floor(dice() * 4),
          open = between(0.5, 1.05),
          skew = between(-0.35, 0.35);
        let r = size * between(0.3, 0.6);
        for (let k = 0; k < bows; k++) {
          r += size * between(0.2, 0.4);
          const spread = open * between(0.7, 1.15),
            off = skew * k + between(-0.12, 0.12),
            at = turn => on(x + Math.cos(way + turn + off * 0.4) * r, z + Math.sin(way + turn + off * 0.4) * r,
              0.05 + 0.02 * k),
            facing = [Math.cos(way) * 0.75, 0.6, Math.sin(way) * 0.75],
            sunny = toSun(Math.cos(way), Math.sin(way));
          line([at(-spread), at(0), at(spread)], size * between(0.28, 0.42), tint, facing, light, 1.1 + 0.25 * sunny);
          ranked(between(0.7, 1));
          line([at(-spread * 0.85), at(0), at(spread * 0.85)].map(([px, py, pz]) => [px - Math.cos(way) * size * 0.17,
            py - 0.02, pz - Math.sin(way) * size * 0.17]),
            size * 0.13, times(tint, 0.72), [0, 1, 0], light * 0.4, 0.9);
        }
      } else if (roll < 0.9) {
        /* a plate that tilted as the crust gave way */
        const dx = Math.cos(way),
          dz = Math.sin(way),
          long = size * between(0.7, 1.15),
          rise = size * between(0.14, 0.3),
          bow = between(0.15, 0.4) * size,
          edge = (share, out, up) => on(x + dx * long * share - dz * out, z + dz * long * share + dx * out, up);
        /* the gap under its lip, bowed as the edge is; then the plate itself, a few broad marks from the lip back
           down to the ground */
        line([edge(-1, 0, 0), edge(0, bow, rise * 0.35), edge(1, 0, 0)], rise * 1.2, times(tint, 0.42), [dz, 0.25, -dx],
          light * 0.35, 0.8, 1, 0.3);
        for (let k = 0; k < 3; k++) {
          const back = k * 0.42 * size,
            reach = 0.86 - k * 0.12;
          line([edge(-reach, -back, rise * (0.8 - k * 0.3)), edge(between(-0.1, 0.1), bow * 0.8 - back,
            rise * (1.05 - k * 0.35)), edge(reach, -back, rise * (0.75 - k * 0.3))],
            size * between(0.34, 0.46), tint, [-dz * 0.45, 0.85, dx * 0.45], light, 1.4 - k * 0.14, 0, 0.45);
        }
      } else {
        /* a crack, from corner to corner */
        let px = x,
          pz = z,
          turn = way;
        for (let k = 0; k < 3; k++) {
          const long = size * between(0.5, 1),
            next = [px + Math.cos(turn) * long, pz + Math.sin(turn) * long];
          line([on(px, pz), on((px + next[0]) / 2, (pz + next[1]) / 2), on(...next)], size * between(0.12, 0.24),
            times(tint, 0.42), [0, 1, 0],
            light * 0.3, 0.85, 0, 0.6);
          [px, pz] = next;
          turn += between(0.3, 0.9) * (k % 2 ? 1 : -1);
        }
      }
    }
  }
}
