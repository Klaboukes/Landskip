// The deer, and the reindeer: what tells one from another. Their bodies are closed skins of tubes, painted by
// heavies.js (its forms deer, roe and caribou); here are the antlers of each species, the hair of a stag's neck, the
// pale rump and the tail on it, the line along the back and the spots.
// Sizes are in shares of the height at the shoulder, antlers in lengths of the head.
import {lerp, smooth, times, mix3} from '../world/world.js';
import {hash, lightOf, mark, onTube, spot} from './tubes.js';

const PI = Math.PI;

/* THE ANTLERS, one side of each: strokes from the brow, [ahead, up, out] at the beginning, on the way and at the end,
   in a frame that stands level when the head is at rest; then how wide, and the shape of the stroke (0 a beam that goes
   on, 1 a point, 2 a palm). First the beam, then the points on it from below */
const ANTLERS = {
  /* a beam in one bow, two points over the brow, one half way, and a crown */
  red: [
    [0.02, 0.12, 0.08, -0.32, 0.55, 0.4, -0.4, 1.08, 0.62, 0.115, 0],
    [-0.4, 0.98, 0.6, -0.4, 1.35, 0.7, -0.14, 1.75, 0.64, 0.1, 1],
    [0.04, 0.17, 0.1, 0.3, 0.22, 0.2, 0.54, 0.5, 0.22, 0.08, 1],
    [-0.08, 0.32, 0.2, 0.16, 0.44, 0.34, 0.34, 0.72, 0.36, 0.07, 1],
    [-0.38, 0.8, 0.5, -0.12, 0.92, 0.68, 0.06, 1.22, 0.72, 0.075, 1],
    [-0.4, 1.24, 0.66, -0.54, 1.52, 0.7, -0.58, 1.85, 0.62, 0.075, 1],
    [-0.38, 1.3, 0.68, -0.34, 1.58, 0.86, -0.28, 1.86, 0.98, 0.07, 1]
  ],
  /* longer, laid back over the shoulders, with the longest point the fourth */
  elk: [
    [0.02, 0.12, 0.08, -0.42, 0.6, 0.46, -0.82, 1.18, 0.66, 0.125, 0],
    [-0.76, 1.08, 0.64, -1.16, 1.55, 0.7, -1.3, 2.02, 0.56, 0.1, 1],
    [0.04, 0.17, 0.1, 0.34, 0.24, 0.2, 0.62, 0.56, 0.22, 0.085, 1],
    [-0.06, 0.32, 0.2, 0.22, 0.46, 0.36, 0.44, 0.8, 0.38, 0.075, 1],
    [-0.46, 0.74, 0.5, -0.26, 0.98, 0.68, -0.14, 1.3, 0.72, 0.075, 1],
    [-0.8, 1.14, 0.65, -0.74, 1.6, 0.8, -0.6, 2.06, 0.76, 0.09, 1],
    [-1.06, 1.46, 0.69, -1.0, 1.76, 0.78, -0.94, 2.04, 0.74, 0.065, 1]
  ],
  /* a broad blade above, its points behind */
  fallow: [
    [0.02, 0.12, 0.07, -0.26, 0.5, 0.36, -0.28, 0.98, 0.52, 0.1, 0],
    [-0.2, 0.84, 0.46, -0.36, 1.24, 0.62, -0.34, 1.74, 0.6, 0.36, 2],
    [0.04, 0.17, 0.1, 0.26, 0.24, 0.18, 0.44, 0.5, 0.2, 0.07, 1],
    [-0.25, 0.7, 0.43, -0.02, 0.84, 0.56, 0.12, 1.08, 0.58, 0.065, 1],
    [-0.4, 1.06, 0.56, -0.58, 1.08, 0.58, -0.7, 1.0, 0.58, 0.07, 1],
    [-0.44, 1.24, 0.6, -0.62, 1.32, 0.62, -0.74, 1.32, 0.62, 0.065, 1],
    [-0.42, 1.42, 0.62, -0.56, 1.56, 0.63, -0.66, 1.62, 0.62, 0.065, 1]
  ],
  /* four points to a side, narrow */
  sika: [
    [0.02, 0.12, 0.07, -0.28, 0.52, 0.34, -0.32, 0.98, 0.5, 0.1, 0],
    [-0.32, 0.9, 0.48, -0.3, 1.2, 0.54, -0.12, 1.5, 0.48, 0.085, 1],
    [0.04, 0.17, 0.1, 0.24, 0.26, 0.18, 0.38, 0.52, 0.2, 0.07, 1],
    [-0.31, 0.74, 0.44, -0.12, 0.86, 0.56, 0, 1.08, 0.58, 0.065, 1],
    [-0.32, 1.1, 0.52, -0.44, 1.24, 0.52, -0.5, 1.42, 0.48, 0.055, 1]
  ],
  /* a lyre with three points */
  chital: [
    [0.02, 0.12, 0.07, -0.44, 0.56, 0.42, -0.5, 1.18, 0.6, 0.095, 0],
    [-0.5, 1.06, 0.58, -0.48, 1.55, 0.6, -0.24, 1.98, 0.44, 0.085, 1],
    [0.03, 0.16, 0.09, 0.3, 0.32, 0.18, 0.4, 0.7, 0.2, 0.07, 1],
    [-0.5, 1.28, 0.6, -0.62, 1.48, 0.52, -0.66, 1.72, 0.42, 0.06, 1]
  ],
  /* the beam turns forward over the brow, and its points stand upright on it */
  whitetail: [
    [0, 0.13, 0.08, -0.4, 0.4, 0.42, -0.18, 0.7, 0.72, 0.1, 0],
    [-0.26, 0.62, 0.66, 0.1, 0.84, 0.8, 0.46, 0.9, 0.5, 0.085, 1],
    [0, 0.2, 0.13, 0.04, 0.35, 0.17, 0.08, 0.5, 0.17, 0.055, 1],
    [-0.28, 0.48, 0.54, -0.3, 0.82, 0.6, -0.24, 1.18, 0.56, 0.07, 1],
    [-0.06, 0.72, 0.74, -0.04, 0.98, 0.77, 0.02, 1.26, 0.7, 0.065, 1],
    [0.18, 0.82, 0.72, 0.2, 0.98, 0.71, 0.23, 1.14, 0.64, 0.055, 1]
  ],
  /* a huemul's: one short fork, the front point over the brow */
  fork: [
    [0.02, 0.12, 0.07, -0.14, 0.42, 0.22, -0.2, 0.78, 0.3, 0.1, 1],
    [0, 0.24, 0.12, 0.12, 0.42, 0.2, 0.2, 0.62, 0.22, 0.08, 1]
  ],
  /* a fork, and each arm of it a fork again */
  mule: [
    [0, 0.13, 0.08, -0.26, 0.46, 0.38, -0.3, 0.84, 0.6, 0.1, 0],
    [-0.31, 0.74, 0.56, -0.08, 1, 0.8, 0.02, 1.36, 0.74, 0.08, 1],
    [-0.12, 0.98, 0.76, 0.12, 1.1, 0.88, 0.26, 1.34, 0.84, 0.065, 1],
    [-0.3, 0.74, 0.56, -0.52, 1.06, 0.76, -0.5, 1.5, 0.72, 0.08, 1],
    [-0.5, 1.04, 0.74, -0.66, 1.2, 0.88, -0.74, 1.46, 0.86, 0.065, 1]
  ],
  /* short and upright, close together, three points */
  roe: [
    [0, 0.13, 0.07, -0.1, 0.5, 0.15, -0.07, 0.98, 0.17, 0.095, 1],
    [-0.07, 0.48, 0.14, 0.06, 0.6, 0.16, 0.14, 0.8, 0.16, 0.06, 1],
    [-0.08, 0.66, 0.16, -0.17, 0.76, 0.18, -0.24, 0.94, 0.18, 0.055, 1]
  ],
  /* a long bow back and then forward again, a hand of points at its end, and a shovel over the nose */
  caribou: [
    [0, 0.13, 0.08, -0.6, 0.46, 0.4, -0.72, 1.08, 0.68, 0.1, 0],
    [-0.72, 0.96, 0.64, -0.68, 1.55, 0.82, -0.16, 2.0, 0.7, 0.095, 1],
    [0.05, 0.15, 0.07, 0.34, 0.24, 0.1, 0.64, 0.42, 0.05, 0.15, 2],
    [-0.14, 0.26, 0.18, 0.18, 0.46, 0.4, 0.44, 0.8, 0.42, 0.085, 1],
    [0.12, 0.44, 0.37, 0.32, 0.5, 0.46, 0.52, 0.62, 0.52, 0.055, 1],
    [-0.73, 0.98, 0.65, -0.88, 1.1, 0.7, -1.04, 1.3, 0.68, 0.06, 1],
    [-0.62, 1.5, 0.8, -0.62, 1.78, 0.88, -0.54, 2.06, 0.86, 0.07, 1],
    [-0.4, 1.8, 0.78, -0.34, 2.0, 0.86, -0.22, 2.24, 0.84, 0.06, 1]
  ]
};

/* THE COATS, by species. antlers: which; hers: how large those of a female are; ear: how long; neck: the colour of the
   neck where it has its own, mane, manes: how long the hair of it is on a grown male, and on the others (where
   they have none, their neck has the colour of the body); belly; throat: a
   pale bib; rump: the patch behind, wide: how broad, edge: what lies round it; tail: how long and how broad, top and
   under its two sides, raised: how far it goes up in flight, tip: the end of it; back: the line along the spine; low: a
   pale line along the flank where the spots end */
const NONE = null,
  WHITE = [0.8, 0.77, 0.7],
  DARK = [0.07, 0.05, 0.04];
export const DEER = {
  'Cervus elaphus': {
    antlers: ANTLERS.red, hers: 0, ear: 1.1, neck: [0.22, 0.115, 0.06], mane: 0.13, manes: 0,
    belly: [0.29, 0.175, 0.1], throat: NONE, rump: [0.6, 0.45, 0.28], wide: 1, edge: NONE, tail: [0.13, 0.055],
    top: [0.42, 0.25, 0.13], under: [0.6, 0.45, 0.28], raised: 0.2, tip: NONE, back: NONE, low: NONE
  },
  'Cervus canadensis': {
    antlers: ANTLERS.elk, hers: 0, ear: 1, neck: [0.15, 0.095, 0.06], mane: 0.17, manes: 0.07,
    belly: [0.2, 0.135, 0.085], throat: NONE, rump: [0.72, 0.6, 0.42], wide: 1.25, edge: [0.14, 0.09, 0.055],
    tail: [0.09, 0.05], top: [0.66, 0.53, 0.35], under: [0.72, 0.6, 0.42], raised: 0.1, tip: NONE, back: NONE,
    low: NONE
  },
  'Cervus nippon': {
    antlers: ANTLERS.sika, hers: 0, ear: 0.9, neck: NONE, mane: 0, manes: 0, belly: [0.5, 0.4, 0.3], throat: NONE,
    rump: WHITE, wide: 0.95, edge: DARK, tail: [0.15, 0.05], top: [0.74, 0.7, 0.62], under: WHITE, raised: 0.7,
    tip: NONE, back: [0.12, 0.07, 0.045], low: NONE
  },
  'Dama dama': {
    antlers: ANTLERS.fallow, hers: 0, ear: 0.95, neck: NONE, mane: 0, manes: 0, belly: [0.66, 0.58, 0.47],
    throat: NONE, rump: WHITE, wide: 0.9, edge: DARK, tail: [0.23, 0.05], top: DARK, under: WHITE, raised: 0.8,
    tip: NONE, back: DARK, low: [0.66, 0.56, 0.44]
  },
  'Axis axis': {
    antlers: ANTLERS.chital, hers: 0, ear: 0.9, neck: NONE, mane: 0, manes: 0, belly: WHITE, throat: WHITE,
    rump: [0.78, 0.7, 0.56], wide: 0.6, edge: NONE, tail: [0.27, 0.05], top: [0.46, 0.26, 0.12], under: WHITE,
    raised: 0.8, tip: NONE, back: [0.17, 0.09, 0.05], low: NONE
  },
  /* the sambar: large, dark and rough, its neck maned, its tail long and bushy, black above */
  'Rusa unicolor': {
    antlers: ANTLERS.sika, hers: 0, ear: 1.25, neck: [0.17, 0.115, 0.075], mane: 0.12, manes: 0.03, belly: [0.3, 0.22,
      0.14], throat: NONE,
    rump: [0.42, 0.3, 0.18], wide: 0.5, edge: NONE, tail: [0.22, 0.07], top: [0.09, 0.065, 0.05], under: [0.55, 0.42,
      0.28], raised: 0.7,
    tip: DARK, back: NONE, low: NONE
  },
  'Odocoileus virginianus': {
    antlers: ANTLERS.whitetail, hers: 0, ear: 1.15, neck: NONE, mane: 0, manes: 0, belly: WHITE, throat: WHITE,
    rump: NONE, wide: 0.7, edge: NONE, tail: [0.25, 0.085], top: [0.4, 0.24, 0.12], under: [0.88, 0.86, 0.8],
    raised: 1, tip: NONE, back: NONE, low: NONE
  },
  'Odocoileus hemionus': {
    antlers: ANTLERS.mule, hers: 0, ear: 1.65, neck: NONE, mane: 0, manes: 0, belly: [0.6, 0.54, 0.46],
    throat: [0.68, 0.63, 0.56], rump: [0.78, 0.74, 0.66], wide: 1.05, edge: NONE, tail: [0.25, 0.04],
    top: [0.76, 0.72, 0.64], under: WHITE, raised: 0, tip: DARK, back: NONE, low: NONE
  },
  /* the marsh deer: red as a fox, its shanks black, great ears lined with white */
  'Blastocerus dichotomus': {
    antlers: ANTLERS.mule, hers: 0, ear: 1.6, neck: NONE, mane: 0, manes: 0, belly: [0.62, 0.42, 0.24], throat: [0.8, 0.7, 0.56],
    rump: NONE, wide: 0.8, edge: NONE, tail: [0.16, 0.07], top: [0.6, 0.28, 0.1], under: [0.1, 0.08, 0.07], raised: 0.1, tip: NONE,
    back: NONE, low: NONE
  },
  'Hippocamelus bisulcus': {
    antlers: ANTLERS.fork, hers: 0, ear: 1.5, neck: NONE, mane: 0, manes: 0, belly: [0.42, 0.34, 0.25], throat: NONE,
    rump: [0.62, 0.54, 0.43], wide: 0.8, edge: NONE, tail: [0.1, 0.05], top: [0.27, 0.2, 0.13], under: WHITE, raised: 0.1, tip: NONE,
    back: NONE, low: NONE
  },
  'Capreolus capreolus': {
    antlers: ANTLERS.roe, hers: 0, ear: 1.3, neck: NONE, mane: 0, manes: 0, belly: [0.6, 0.46, 0.32], throat: NONE,
    rump: [0.76, 0.68, 0.55], wide: 0.85, edge: NONE, tail: [0, 0], top: WHITE, under: WHITE, raised: 0, tip: NONE,
    back: NONE, low: NONE
  },
  'Rangifer tarandus': {
    antlers: ANTLERS.caribou, hers: 0.5, ear: 0.62, neck: [0.55, 0.51, 0.45], mane: 0.2, manes: 0.11,
    belly: [0.62, 0.58, 0.51], throat: NONE, rump: [0.78, 0.75, 0.69], wide: 0.95, edge: NONE, tail: [0.12, 0.05],
    top: [0.4, 0.35, 0.3], under: WHITE, raised: 0.9, tip: NONE, back: NONE, low: [0.42, 0.37, 0.31]
  }
};

/* onHead: a stroke on the head, in its own measure (heavies.js); face: how the head hangs at rest */
export function antlers(own, face, s, light, scale, ink, shade, onHead, share) {
  const base = shade([0.22, 0.155, 0.1], light),
    bone = shade([0.33, 0.25, 0.17], light),
    point = shade([0.62, 0.54, 0.42], light),
    c = Math.cos(face),
    d = Math.sin(face);
  for (let k = 0; k < own.antlers.length; k++) {
    const [a0, b0, z0, a1, b1, z1, a2, b2, z2, width, shape] = own.antlers[k],
      put = (a, b) => c * a * scale + d * (b - 0.12) * scale,
      rise = (a, b) => 0.12 - d * a * scale + c * (b - 0.12) * scale;
    ink(430 + (s < 0 ? 0 : 12) + k);
    onHead(
      put(a0, b0), rise(a0, b0), s * z0 * lerp(0.5, 1, scale), put(a1, b1), rise(a1, b1), s * z1 * scale, put(a2, b2),
      rise(a2, b2), s * z2 * scale, width * lerp(0.7, 1, scale), k ? bone : base, shape === 1 ? point : bone, shape,
      0.15, 0.03 + 0.001 * k, share
    );
  }
}

/* the hair of the neck, that lies back and hangs under the throat: a stag's, and a reindeer's that is nearly white. It
   covers the edge between the colour of the neck and that of the shoulder */
export function neckHair(own, trunk, coat, long, seed, view, ink, shade, share) {
  if (share <= 0) return;
  const colour = own.neck || times(coat, 0.8),
    count = 44;
  for (let k = 0; k < count; k++) {
    const u = lerp(6.1, 8.55, (k * 0.618034 + 0.1 * hash(seed, 860 + k)) % 1),
      round = lerp(-PI, PI, (k + 0.5) / count) + 0.12 * (hash(seed, 890 + k) - 0.5),
      down = 0.5 - 0.5 * Math.cos(round),
      /* short where the neck meets the breast, or it hangs between the fore legs */
      reach = long * lerp(0.6, 0.95, down) * smooth(5.2, 7.2, u) * lerp(0.75, 1.2, hash(seed, 920 + k));
    onTube(trunk, u, round, 0);
    const a = spot[0],
      b = spot[1],
      z = spot[2],
      c = Math.cos(round),
      s = Math.sin(round),
      seen = smooth(-0.25, 0.1, s * view.beside + c * view.over + 0.3 * down * Math.abs(view.beside));
    if (seen <= 0) continue;
    const tone = lerp(0.92, 1.1, hash(seed, 950 + k)) * lightOf(0, c, s),
      hue = shade(colour, tone);
    ink(860 + k);
    mark(
      a + 0.03, b, z * 0.94, a - reach * 0.45, b - reach * 0.22, z * 1.03, a - reach * 0.7, b - reach * 0.95, z, 0.058,
      hue, hue, 1, 0.45, 0.03,
      /* on the sides only a hint of it: lock beside lock is a coat of scales there */
      share * seen * lerp(0.3, 1, down * down)
    );
  }
}

/* THE RUMP: a pale patch on both sides of the tail, down to between the thighs, that shows as a rim from the side, with
   what lies round it. The tail over it hangs close to it, and goes up in flight, its white side out */
export function rump(own, def, build, time, animal, view, parts, ink, shade, detail) {
  const along = -0.518 * def.len,
    up = build.top(-0.47) - 0.045,
    behind = -view.ahead,
    /* from the side it is a rim, no more */
    broad = lerp(0.075, 0.125, smooth(0, 0.6, behind)) * own.wide;
  for (let s = -1; own.rump && s <= 1; s += 2) {
    const seen = detail.bodyDetail * smooth(-0.3, 0.12, behind + 0.45 * s * view.beside),
      light = lightOf(-0.5, 0.25, 0.5 * s);
    if (seen <= 0) continue;
    if (own.edge) {
      const edge = shade(own.edge, light);
      ink(214 + s);
      mark(
        along + 0.034, up + 0.012, s * 0.014, along + 0.004, up - 0.13, s * 0.078 * own.wide, along + 0.034, up - 0.33,
        s * 0.06 * own.wide, broad * 1.1, edge, edge, 2, 0.25, 0.078,
        seen * detail.midDetail * smooth(-0.2, 0.3, behind)
      );
    }
    const pale = shade(own.rump, light);
    ink(217 + s);
    mark(
      along + 0.03, up - 0.01, s * 0.012, along - 0.012, up - 0.13, s * 0.043 * own.wide, along + 0.02, up - 0.31,
      s * 0.045 * own.wide, broad * 1.12, pale, pale, 2, 0.12, 0.092, seen
    );
  }
  const [long, wide] = own.tail;
  if (!long) return;
  const flies = own.raised * parts.gallop,
    sway = Math.sin(time * 1.7 + animal.ph) * Math.max(0, Math.sin(time * 0.37 + animal.ph * 2)) * 0.02,
    /* from the croup's end: down along the rump, or up and back */
    midAlong = along - lerp(0.03, 0.05, flies),
    midUp = up + lerp(-0.4, 0.42, flies) * long,
    endAlong = along - lerp(0.022, 0.075, flies),
    endUp = up + lerp(-1, 0.95, flies) * long,
    light = lightOf(-0.4, 0.4, 0),
    under = shade(own.under, light),
    top = shade(own.top, light);
  ink(224);
  mark(
    along + 0.012, up + 0.012, 0, midAlong, midUp, sway * 0.5, endAlong, endUp - 0.012, sway, wide * 1.45, under, under,
    2, 0.25, 0.094, detail.bodyDetail
  );
  ink(225);
  mark(
    along + 0.014, up + 0.022, 0, midAlong - 0.004, midUp + 0.012, sway * 0.5, endAlong, endUp + 0.02, sway, wide, top,
    top, 2, 0.25, 0.1, detail.bodyDetail * (1 - 0.92 * smooth(0.25, 0.8, flies) * smooth(-0.1, 0.3, behind))
  );
  if (own.tip) {
    const tip = shade(own.tip, light);
    ink(226);
    mark(
      lerp(midAlong, endAlong, 0.4), lerp(midUp, endUp, 0.4), sway * 0.7, endAlong - 0.004, lerp(midUp, endUp, 0.75),
      sway, endAlong, endUp - 0.03, sway, wide * 0.95, tip, tip, 2, 0.25, 0.104, detail.midDetail
    );
  }
}

/* the marks of the coat on the skin of the trunk: the line along the back, spots in rows on both sides of it, and
   under them the pale line some have */
export function coatMarks(own, def, trunk, seed, view, ink, shade, detail) {
  const alongEye = smooth(0.4, 0.8, Math.hypot(view.beside, view.over));
  if (own.back) {
    const line = shade(own.back, 1);
    ink(960);
    onTube(trunk, 0.7, 0, 0);
    onTube(trunk, 3.4, 0, 3);
    onTube(trunk, 6.9, 0, 6);
    mark(
      spot[0], spot[1] - 0.004, 0, spot[3], spot[4] - 0.004, 0, spot[6], spot[7] - 0.004, 0, 0.03, line, line, 2, 0.35,
      0.03, detail.midDetail * alongEye * 0.85
    );
  }
  for (let s = -1; own.low && s <= 1; s += 2) {
    const line = shade(own.low, lightOf(0, -0.1, s));
    ink(962 + s);
    onTube(trunk, 2, s * 1.95, 0);
    onTube(trunk, 3.7, s * 1.98, 3);
    onTube(trunk, 5.6, s * 1.86, 6);
    mark(
      spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], 0.034, line, line, 2, 0.45, 0.05,
      detail.midDetail * smooth(0.05, 0.4, s * view.beside) * 0.8
    );
  }
  if (def.mark !== 'spot' || detail.fineDetail <= 0) return;
  const ROWS = 5,
    COLUMNS = 13;
  for (let k = 0; k < 2 * ROWS * COLUMNS; k++) {
    const s = k & 1 ? 1 : -1;
    /* the flank that is turned away */
    if (s * view.beside < 0 && view.over < 0.12) continue;
    const place = k >> 1,
      row = place % ROWS,
      column = (place - row) / ROWS,
      own1 = hash(seed, 300 + k),
      own2 = hash(seed, 460 + k),
      /* the first row close beside the line of the back, in step; those below ever looser */
      loose = row / (ROWS - 1),
      u = lerp(0.75, 6.35, (column + 0.5 * (row & 1) + (own1 - 0.5) * lerp(0.25, 0.9, loose)) / COLUMNS),
      round = lerp(0.3, 1.78, loose) + (own2 - 0.5) * 0.2 * (row ? 1 : 0.3),
      facing = s * Math.sin(round) * view.beside + Math.cos(round) * view.over,
      share = detail.fineDetail * smooth(0.12, 0.42, facing);
    if (share <= 0) continue;
    const width = lerp(0.03, 0.044, own2) * (row ? 1 : 0.85),
      colour = shade(def.coat2, lightOf(0, Math.cos(round), s * Math.sin(round)));
    onTube(trunk, u, s * round, 0);
    ink(1000 + k);
    mark(
      spot[0] - 0.012, spot[1], spot[2], spot[0], spot[1], spot[2], spot[0] + 0.012, spot[1], spot[2], width, colour,
      colour, 3, 0.25, 0.045, share
    );
  }
}
