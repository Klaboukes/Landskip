// The hippopotamus, the lion, the buffalo, the eland, the swine, the bears, the moose, the horses and the deer: closed
// bodies with hardly a mark on them (what a deer has: deer.js).
// Until 2026-12-23 they were painted as loose leaves, whose points stood out over the back
// and the flank. Now each is laid out in tubes (tubes.js), as the elephant is: the trunk with the neck, four legs and a
// skull. The trunk takes its lines of back and belly from the build in beasts.js, so a boar and a warthog differ by
// their own numbers; what they are told apart by (horns, tusks, a mane) is in the forms below and in the few functions
// after them.
// Sizes are in shares of the height at the shoulder, on the head in lengths of the head.
import {lerp, smooth, times, mix3} from '../world/world.js';
import {
  begin, cap, column, core, fill, hash, lightOf, makeTube, mark, onRing, onTube, ringAt, spot, strip, through, tint,
  unfolded
} from './tubes.js';
import {DEER, antlers, coatMarks, neckHair, rump} from './deer.js';
import {swishOf} from './supple.js';

const PI = Math.PI,
  BLACK = [0.045, 0.04, 0.036];

/* THE TRUNK, from the tail to the breast: where each ring stands (a share of the body's length), how far its back lies
   under the line of the back, how much of the depth it has there, and how much of the breadth */
const TRUNK = [
  [-0.49, 0.2, 0.44, 0.4], [-0.462, 0.06, 0.76, 0.74], [-0.38, 0.008, 0.95, 0.95], [-0.2, 0, 1, 1], [0, 0, 1, 1.04],
  [0.18, 0, 1, 0.98], [0.33, 0.004, 0.94, 0.84]
];
/* THE FORMS. round: how broad the trunk is, as a share of how deep; neck: half the depth of the neck at three places
   from the shoulder to the skull, thin: how broad it is to that; large: the head, to what the build gives it; hind,
   fore: a leg from the hip or the shoulder to the foot, [half its breadth from the side, and from before]; skull:
   from the nape to the nose, [along the face, up from it, half its height, half its breadth]; foot; tail: its kind
   and how long; eye: where it is, and how large; belly: the colour under it, as a share of the coat's; low: how dark
   the legs become toward the foot; fur: how much hair shows; arch: how far the crest of the neck stands up in the
   middle; sock: whether the shanks have a colour of their own (legc) */
const FORMS = {
  hippo: {
    round: 0.86, neck: [0.3, 0.215, 0.13], thin: 0.92, large: 1.22,
    hind: [[0.2, 0.15], [0.23, 0.17], [0.15, 0.13], [0.105, 0.1], [0.098, 0.096], [0.115, 0.115]],
    fore: [[0.2, 0.14], [0.17, 0.14], [0.13, 0.12], [0.105, 0.1], [0.1, 0.096], [0.115, 0.115]],
    skull: [
      [-0.12, 0, 0.27, 0.25], [0.08, 0.01, 0.3, 0.27], [0.3, -0.03, 0.285, 0.23], [0.52, -0.08, 0.28, 0.23],
      [0.75, -0.11, 0.315, 0.3], [0.93, -0.13, 0.305, 0.3], [1.03, -0.14, 0.23, 0.25]
    ],
    foot: 'toes', tail: 'thin', tailLong: 0.24, eye: [0.2, 0.25, 0.17, 0.05], belly: [1.25, 1.1, 1.05], low: 0.86,
    fur: 0, arch: 0, sock: 0
  },
  cat: {
    round: 0.74, neck: [0.2, 0.17, 0.145], thin: 0.86, large: 1,
    hind: [[0.17, 0.1], [0.19, 0.115], [0.1, 0.08], [0.062, 0.055], [0.052, 0.05], [0.06, 0.058]],
    fore: [[0.15, 0.09], [0.115, 0.088], [0.086, 0.075], [0.066, 0.06], [0.056, 0.055], [0.062, 0.062]],
    skull: [
      [-0.16, 0.03, 0.27, 0.24], [0.08, 0.06, 0.335, 0.3], [0.31, 0.03, 0.315, 0.29], [0.51, -0.05, 0.255, 0.23],
      [0.7, -0.08, 0.235, 0.215], [0.85, -0.1, 0.205, 0.19], [0.91, -0.11, 0.14, 0.14]
    ],
    foot: 'paw', tail: 'long', tailLong: 0.7, eye: [0.41, 0.13, 0.2, 0.055], belly: [1.3, 1.36, 1.5], low: 0.98,
    fur: 0.6, arch: 0, sock: 0
  },
  ox: {
    round: 0.74, neck: [0.245, 0.175, 0.115], thin: 0.76, large: 1,
    hind: [[0.15, 0.11], [0.195, 0.13], [0.125, 0.09], [0.068, 0.055], [0.05, 0.047], [0.054, 0.05]],
    fore: [[0.17, 0.11], [0.14, 0.105], [0.095, 0.08], [0.062, 0.056], [0.048, 0.046], [0.054, 0.05]],
    skull: [
      [-0.12, 0.01, 0.2, 0.17], [0.08, 0.03, 0.26, 0.215], [0.32, 0, 0.23, 0.19], [0.6, -0.04, 0.175, 0.145],
      [0.83, -0.065, 0.16, 0.14], [0.97, -0.08, 0.13, 0.125], [1.02, -0.09, 0.07, 0.08]
    ],
    foot: 'hoof', tail: 'tuft', tailLong: 0.52, eye: [0.3, 0.09, 0.185, 0.045], belly: [0.9, 0.9, 0.9], low: 0.8,
    fur: 0.35, arch: 0, sock: 0
  },
  eland: {
    round: 0.7, neck: [0.2, 0.13, 0.085], thin: 0.72, large: 1,
    hind: [[0.13, 0.095], [0.175, 0.115], [0.105, 0.075], [0.054, 0.043], [0.036, 0.034], [0.042, 0.038]],
    fore: [[0.15, 0.09], [0.12, 0.085], [0.074, 0.06], [0.046, 0.042], [0.034, 0.032], [0.042, 0.038]],
    skull: [
      [-0.12, 0, 0.16, 0.12], [0.08, 0.02, 0.215, 0.16], [0.32, -0.02, 0.185, 0.135], [0.6, -0.05, 0.14, 0.1],
      [0.84, -0.07, 0.12, 0.095], [0.96, -0.08, 0.1, 0.085], [1.02, -0.09, 0.055, 0.055]
    ],
    foot: 'hoof', tail: 'tuft', tailLong: 0.5, eye: [0.27, 0.06, 0.135, 0.045], belly: [1.14, 1.18, 1.22], low: 0.92,
    fur: 0.35, arch: 0, sock: 0
  },
  pig: {
    round: 0.7, neck: [0.25, 0.16, 0.1], thin: 0.78, large: 1,
    hind: [[0.14, 0.1], [0.17, 0.115], [0.11, 0.08], [0.056, 0.048], [0.042, 0.04], [0.048, 0.045]],
    fore: [[0.17, 0.1], [0.13, 0.092], [0.08, 0.065], [0.05, 0.046], [0.04, 0.039], [0.048, 0.045]],
    skull: [
      [-0.16, 0.03, 0.24, 0.17], [0.06, 0.03, 0.255, 0.19], [0.3, -0.02, 0.2, 0.15], [0.58, -0.08, 0.14, 0.105],
      [0.82, -0.11, 0.115, 0.085], [0.97, -0.12, 0.1, 0.09], [1.02, -0.12, 0.085, 0.085]
    ],
    foot: 'hoof', tail: 'thin', tailLong: 0.33, eye: [0.3, 0.1, 0.14, 0.036], belly: [0.94, 0.94, 0.94], low: 0.72,
    fur: 0.8, arch: 0, sock: 0
  },
  /* a capybara: the muzzle as deep as the cheek and cut off square, the eye, the ear and the nostril in one line along
     the top, as one that lies in the water needs them */
  capybara: {
    round: 0.88, neck: [0.3, 0.27, 0.235], thin: 0.86, large: 1,
    hind: [[0.19, 0.13], [0.21, 0.15], [0.125, 0.1], [0.075, 0.066], [0.056, 0.052], [0.062, 0.06]],
    fore: [[0.18, 0.12], [0.135, 0.105], [0.09, 0.078], [0.066, 0.06], [0.052, 0.05], [0.06, 0.06]],
    skull: [
      [-0.18, 0, 0.29, 0.27], [0.06, 0.02, 0.345, 0.28], [0.3, 0.005, 0.345, 0.25], [0.54, -0.03, 0.33, 0.225],
      [0.76, -0.05, 0.32, 0.215], [0.9, -0.06, 0.3, 0.2], [0.96, -0.065, 0.24, 0.17]
    ],
    foot: 'paw', tail: 'none', tailLong: 0, eye: [0.36, 0.22, 0.21, 0.042], belly: [1.12, 1.12, 1.1], low: 0.72,
    fur: 0.7, arch: 0, sock: 0
  },
  bear: {
    round: 0.84, neck: [0.255, 0.185, 0.128], thin: 0.92, large: 1.1,
    hind: [[0.17, 0.13], [0.21, 0.15], [0.155, 0.125], [0.112, 0.105], [0.098, 0.095], [0.1, 0.1]],
    fore: [[0.19, 0.13], [0.165, 0.13], [0.135, 0.12], [0.112, 0.108], [0.1, 0.098], [0.1, 0.1]],
    skull: [
      [-0.16, 0.03, 0.29, 0.29], [0.07, 0.07, 0.36, 0.35], [0.26, 0.05, 0.33, 0.31], [0.43, -0.05, 0.225, 0.2],
      [0.6, -0.085, 0.19, 0.165], [0.74, -0.1, 0.17, 0.15], [0.81, -0.105, 0.12, 0.12]
    ],
    foot: 'paw', tail: 'none', tailLong: 0, eye: [0.36, 0.13, 0.19, 0.045], belly: [0.94, 0.94, 0.94], low: 0.84,
    fur: 1, arch: 0, sock: 0
  },
  horse: {
    round: 0.66, neck: [0.215, 0.165, 0.12], thin: 0.54, large: 1,
    hind: [[0.15, 0.1], [0.178, 0.112], [0.086, 0.064], [0.042, 0.036], [0.026, 0.025], [0.038, 0.035]],
    fore: [[0.145, 0.088], [0.105, 0.076], [0.06, 0.05], [0.038, 0.035], [0.025, 0.024], [0.038, 0.035]],
    skull: [
      [-0.1, 0, 0.16, 0.1], [0.1, 0, 0.23, 0.145], [0.32, -0.035, 0.225, 0.135], [0.58, -0.05, 0.15, 0.1],
      [0.82, -0.065, 0.125, 0.092], [0.95, -0.08, 0.115, 0.09], [1.01, -0.09, 0.07, 0.062]
    ],
    foot: 'hoof', tail: 'hair', tailLong: 0.66, eye: [0.29, 0.085, 0.13, 0.046], belly: [1, 1, 1], low: 0.72,
    fur: 0.3, arch: 0.02, sock: 0
  },
  moose: {
    round: 0.6, neck: [0.19, 0.145, 0.11], thin: 0.62, large: 1,
    hind: [[0.13, 0.088], [0.15, 0.098], [0.066, 0.05], [0.036, 0.031], [0.022, 0.021], [0.033, 0.03]],
    fore: [[0.135, 0.082], [0.09, 0.068], [0.05, 0.042], [0.035, 0.031], [0.022, 0.021], [0.033, 0.03]],
    skull: [
      [-0.1, 0.01, 0.15, 0.11], [0.1, 0.02, 0.19, 0.135], [0.34, -0.01, 0.17, 0.115], [0.6, -0.035, 0.15, 0.1],
      [0.82, -0.075, 0.17, 0.115], [0.96, -0.12, 0.155, 0.115], [1.03, -0.16, 0.09, 0.08]
    ],
    foot: 'hoof', tail: 'stub', tailLong: 0.06, eye: [0.29, 0.085, 0.115, 0.036], belly: [0.9, 0.9, 0.9], low: 0.9,
    fur: 0.9, arch: 0, sock: 1
  },
  deer: {
    round: 0.62, neck: [0.17, 0.108, 0.078], thin: 0.72, large: 1,
    hind: [[0.125, 0.085], [0.138, 0.088], [0.058, 0.044], [0.034, 0.029], [0.02, 0.019], [0.03, 0.026]],
    fore: [[0.12, 0.076], [0.074, 0.058], [0.04, 0.035], [0.03, 0.027], [0.02, 0.019], [0.03, 0.026]],
    skull: [
      [-0.1, 0, 0.16, 0.125], [0.1, 0.02, 0.205, 0.155], [0.32, -0.01, 0.18, 0.135], [0.58, -0.045, 0.125, 0.092],
      [0.82, -0.065, 0.1, 0.08], [0.95, -0.075, 0.088, 0.074], [1.01, -0.08, 0.052, 0.05]
    ],
    foot: 'hoof', tail: 'rump', tailLong: 0, eye: [0.28, 0.07, 0.13, 0.05], belly: [1, 1, 1], low: 0.8,
    fur: 0, arch: 0, sock: 0
  }
};
/* a yak is broader and thicker than an ox, all hair. A kiang is a horse with an ass's head and tail. like: whose
   parts (ears, nostrils, a mane) it has where its own are not named */
FORMS.yak = {
  ...FORMS.ox,
  like: 'ox', round: 0.8, neck: [0.27, 0.225, 0.155], thin: 0.8,
  hind: [[0.17, 0.13], [0.2, 0.14], [0.125, 0.1], [0.075, 0.065], [0.058, 0.055], [0.066, 0.062]],
  fore: [[0.18, 0.13], [0.15, 0.12], [0.1, 0.09], [0.075, 0.07], [0.058, 0.056], [0.066, 0.062]],
  skull: [
    [-0.12, 0.02, 0.22, 0.22], [0.08, 0.04, 0.3, 0.27], [0.3, 0.005, 0.27, 0.24], [0.54, -0.035, 0.215, 0.19],
    [0.74, -0.055, 0.195, 0.185], [0.88, -0.07, 0.175, 0.175], [0.95, -0.085, 0.1, 0.11]
  ],
  large: 1.14, tail: 'hair', tailLong: 0.66, belly: [0.8, 0.8, 0.8], low: 0.9, fur: 1
};
FORMS.kiang = {
  ...FORMS.horse,
  like: 'horse', neck: [0.215, 0.16, 0.122],
  skull: [
    [-0.1, 0, 0.17, 0.11], [0.1, 0, 0.235, 0.15], [0.32, -0.03, 0.23, 0.14], [0.58, -0.05, 0.165, 0.105],
    [0.82, -0.07, 0.14, 0.1], [0.95, -0.085, 0.13, 0.098], [1.01, -0.095, 0.08, 0.07]
  ],
  tail: 'tuft', tailLong: 0.56, sock: 1, fur: 0.35
};
/* a roe is small, with a short face; a reindeer thick in the neck, blunt in the muzzle, on broad hooves */
FORMS.roe = {
  ...FORMS.deer,
  neck: [0.155, 0.095, 0.075],
  skull: [
    [-0.1, 0, 0.18, 0.14], [0.1, 0.03, 0.235, 0.175], [0.32, 0, 0.205, 0.15], [0.56, -0.045, 0.14, 0.1],
    [0.78, -0.07, 0.112, 0.088], [0.91, -0.08, 0.1, 0.082], [0.97, -0.085, 0.06, 0.056]
  ],
  eye: [0.28, 0.08, 0.145, 0.06]
};
FORMS.caribou = {
  ...FORMS.deer,
  round: 0.66,
  neck: [0.185, 0.135, 0.1],
  hind: [[0.13, 0.09], [0.15, 0.098], [0.072, 0.054], [0.038, 0.033], [0.024, 0.023], [0.042, 0.038]],
  fore: [[0.13, 0.082], [0.09, 0.068], [0.052, 0.043], [0.036, 0.033], [0.024, 0.023], [0.042, 0.038]],
  skull: [
    [-0.1, 0, 0.17, 0.13], [0.1, 0.02, 0.21, 0.16], [0.32, -0.01, 0.19, 0.14], [0.58, -0.035, 0.15, 0.11],
    [0.82, -0.05, 0.132, 0.106], [0.95, -0.06, 0.122, 0.1], [1.02, -0.07, 0.075, 0.07]
  ],
  fur: 0.6
};
/* a dromedary: a narrow deep chest and a flank drawn up high, one hump in the middle of the back, a neck that sinks from
   the breast and rises again (sway: how far its places lie off the straight line, along and up), thighs that stand clear
   of the belly, thin shanks on broad soft feet; a long face with a hanging lip. trunk: rings of its own, close together
   where the hump stands */
FORMS.camel = {
  round: 0.6, neck: [0.112, 0.066, 0.052], thin: 0.74, large: 1, sway: [[0.045, -0.105], [0.062, -0.062], [0, 0]],
  trunk: [
    [-0.485, 0.15, 0.5, 0.42], [-0.44, 0.05, 0.8, 0.7], [-0.31, 0.004, 0.97, 0.88], [-0.175, 0, 1, 1], [-0.045, 0, 1, 1.04],
    [0.13, 0, 1, 1], [0.33, 0.004, 0.96, 0.8]
  ],
  hind: [[0.1, 0.066], [0.098, 0.066], [0.046, 0.038], [0.027, 0.025], [0.018, 0.017], [0.024, 0.023]],
  fore: [[0.095, 0.06], [0.064, 0.048], [0.034, 0.031], [0.031, 0.029], [0.019, 0.018], [0.026, 0.025]],
  skull: [
    [-0.1, 0, 0.17, 0.13], [0.09, 0.03, 0.205, 0.155], [0.32, 0.01, 0.175, 0.13], [0.57, -0.02, 0.135, 0.1],
    [0.8, -0.035, 0.135, 0.105], [0.94, -0.055, 0.135, 0.1], [1.02, -0.085, 0.085, 0.07]
  ],
  foot: 'pad', tail: 'tuft', tailLong: 0.27, eye: [0.27, 0.095, 0.135, 0.056], belly: [1.1, 1.12, 1.14], low: 1.04,
    fur: 0.35, arch: 0, sock: 0
};
/* a warthog's face is broad and flat, and broad again at the end of its nose */
const WARTHOG_BROAD = [1.1, 1.3, 1.45, 1.35, 1.4, 1.35, 1.2];

/* every kind its own tubes, made once and moved for each animal */
const made = new Map();
function tubesOf(def, build) {
  let own = made.get(def);
  if (own) return own;
  const form = FORMS[build.kind],
    isWarthog = def.tusk > 1,
    knots = (form.trunk || TRUNK).map(([x, under, tall, wide]) => {
      const half = ((build.top(x) - build.bot(x)) / 2) * tall,
        deepest = (build.top(0) - build.bot(0)) / 2;
      return [x * def.len, build.top(x) - under - half, half, deepest * form.round * wide];
    });
  own = {
    /* a deer without a row of its own is marked as a red one */
    deer: form.tail === 'rump' ? DEER[def.latin] || DEER['Cervus elaphus'] : null,
    trunk: makeTube([...knots, ...form.neck.map(half => [0, 0, half, half * form.thin])]),
    hind: makeTube(form.hind.map(([a, b]) => [0, 0, a, b])),
    fore: makeTube(form.fore.map(([a, b]) => [0, 0, a, b])),
    skull: makeTube(form.skull),
    broad: form.skull.map((knot, k) => knot[3] * (isWarthog ? WARTHOG_BROAD[k] : 1)),
    mane: makeTube([[0, 0, 0.26, 0.19], [0, 0, 0.32, 0.25], [0, 0, 0.33, 0.27], [0, 0, 0.27, 0.24]])
  };
  made.set(def, own);
  return own;
}

/* one animal. hand, view and detail as for the elephant; parts: where the neck leaves the body (neckAlong, neckUp), the
   middle of the skull at the nape (headAlong, headUp), which way the face points (faceCos, faceSin),
   how long the head is (headLong), where the ground is under it (ground) and how far it lies (lying) */
export function heavy(animal, def, build, size, time, hand, view, detail, shade, parts) {
  const {ink, legAlong, legUp, legSide, footAlong, footUp, footSide} = hand,
    {bodyDetail, midDetail, fineDetail, largeDetail} = detail,
    {neckAlong, neckUp, headAlong, headUp, faceCos, faceSin, ground, lying} = parts,
    {ahead: eyeAlong, over: eyeUp, beside: eyeSide} = view,
    form = FORMS[build.kind],
    kind = form.like || build.kind,
    isYak = build.kind === 'yak',
    isKiang = build.kind === 'kiang',
    tubes = tubesOf(def, build),
    {trunk, skull, deer} = tubes,
    seed = animal.seed,
    grown = animal.male && animal.s > 0.8,
    isManed = kind === 'cat' && def.ruff && grown,
    /* coats: the colours a kind comes in, one to an animal */
    ownCoat = def.coats ? Math.floor(hash(seed, 3) * def.coats.length) : 0,
    /* and the hair of its mane and tail, that goes with each (manes) */
    maneHair = def.manes ? def.manes[ownCoat] : def.mane,
    coat = def.coats ? def.coats[ownCoat] : kind === 'ox' ? times(mix3(def.coat, def.coat2, 0.8), 1.12)
      : mix3(def.coat, def.coat2, kind === 'eland' ? 0.05 : kind === 'horse' ? 0.1
        /* a spotted one is from afar what its spots and its coat make together */
        : deer ? (def.mark ? 0.22 * (1 - fineDetail) : 0.05) : 0.35),
    maneLong = deer ? (grown ? deer.mane : deer.manes) : 0,
    neckCoat = maneLong && deer.neck ? deer.neck : coat,
    belly = deer ? deer.belly
      : kind === 'horse' ? (def.coats ? times(coat, 1.22) : def.coat2) : [coat[0] * form.belly[0], coat[1] * form.belly[1], coat[2] * form.belly[2]],
    flat = Math.hypot(eyeAlong, eyeSide) || 1,
    headLong = parts.headLong * form.large,
    headA = (x, y) => headAlong + (faceCos * x - faceSin * y) * headLong,
    headU = (x, y) => headUp + (faceSin * x + faceCos * y) * headLong;
  begin(animal, size, hand, view, detail, shade);
  /* a stroke on the head, in its own measure */
  const onHead = (x0, y0, z0, x1, y1, z1, x2, y2, z2, width, c1, c2, shape, dry, lift, share) =>
    mark(
      headA(x0, y0), headU(x0, y0), z0 * headLong, headA(x1, y1), headU(x1, y1), z1 * headLong, headA(x2, y2),
      headU(x2, y2), z2 * headLong, width * headLong, c1, c2, shape, dry, lift, share
    );
  /* how light that side of the head is, and how far the eye sees it */
  const sideLight = s => lerp(0.8, 1.04, smooth(-0.5, 0.5, s * eyeSide)),
    sideSeen = s => smooth(-0.12, 0.2, s * eyeSide + 0.42 * eyeAlong);

  /* THE TRUNK AND THE NECK: the neck runs on to the skull, wherever the head is */
  for (let k = 0; k < 3; k++) {
    const t = [0.22, 0.64, 1.02][k];
    trunk.along[7 + k] = lerp(neckAlong, headAlong, t);
    trunk.up[7 + k] = lerp(neckUp, headUp, t) + (k === 1 ? form.arch : 0);
    if (form.sway) {
      /* with the head down the neck is nearly straight */
      const much = smooth(-0.35, 0.15, headUp - neckUp);
      trunk.along[7 + k] += form.sway[k][0] * much;
      trunk.up[7 + k] += form.sway[k][1] * much;
    }
  }
  /* for an eye before it or behind it what lies along the trunk is a sliver on its edge: there rings stand for it */
  const trunkShare = bodyDetail * (1 - smooth(0.86, 0.96, Math.abs(eyeAlong)));
  const shoulderCoat = neckCoat === coat ? coat : mix3(coat, neckCoat, 0.16);
  const under = (r, m) => {
    const top = m === 3 ? neckCoat : m === 2 ? shoulderCoat : coat;
    /* a deer is pale below only between its legs, in an edge along the flank; its neck is of one colour */
    tint(mix3(top, belly, deer ? (m === 3 ? 0 : smooth(-0.35, -0.75, Math.cos(r))) : smooth(0.1, -0.85, Math.cos(r))));
  };
  tint(coat);
  fill(trunk.along[2], trunk.up[2], 0.15, trunk.high[2] * 0.95, trunk.broad[2] * 0.85, 20, 0.95);
  fill(trunk.along[4], trunk.up[4], 0.24, trunk.high[4] * 0.88, trunk.broad[4] * 0.85, 21, 0.95);
  tint(mix3(coat, neckCoat, 0.7));
  fill(trunk.along[6], trunk.up[6], 0.12, trunk.high[6] * 0.88, trunk.broad[6] * 0.85, 22, 0.95);
  /* nearly as light as the skin: darker, they show between its strips, and from afar the flank looks laid of planks */
  tint(coat);
  core(trunk, 0.8, 3, 5, 1.2, 24, 0.95);
  core(trunk, 3, 5, 7, 1.15, 25, 0.95);
  tint(neckCoat);
  core(trunk, 5.6, 7.4, 9, 1.1, 26, 0.95, true);
  /* and along the back and the belly, where the edge of those runs dry: the whole length, then the croup and the crest
     of the neck, which are rounder than one stroke of that length can bend. [the place of its beginning, middle and
     end, how high the trunk is there, how far out from the middle it lies on the back and on the belly, its ink] */
  for (const [u0, u1, u2, tall, onBack, onBelly, own] of [
    [0.35, 2.8, 6, trunk.high[3], 0.6, 0.7, 28],
    [0.1, 0.9, 2.6, trunk.high[1], 0.7, 0.6, 80],
    [5.4, 7.2, 8.9, trunk.high[7], 0.66, 0.6, 83]
  ])
    for (let s = -1; s <= 1; s += 2) {
      const inside = (u, at) => {
          ringAt(trunk, u);
          onRing(s < 0 ? PI : 0, at, s < 0 ? onBelly : onBack);
        },
        colour = shade(own === 83 ? neckCoat : coat, s < 0 ? 0.82 : 1);
      inside(u0, 0);
      inside(u1, 3);
      inside(u2, 6);
      ink(own + s);
      mark(
        spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], tall * 0.86, colour, colour, 0,
        0, -0.01, trunkShare * unfolded()
      );
    }
  /* small on the picture it is a few broad strokes: every stroke has a rim, and those of narrow ones side by side make
     planks of a flank. The rows come in under them as it grows, and are left out before that */
  const ROUND = 8,
    step = (2 * PI) / ROUND,
    broadly = trunkShare * (1 - largeDetail);
  for (let m = 0; m < 4 && largeDetail > 0; m++) {
    const [u0, u1, u2] = [[0, 1.6, 3.5], [2.3, 3.7, 5.1], [4.2, 5.3, 6.3], [5.4, 7, 9]][m];
    for (let r = 0; r < ROUND; r++) {
      const uneven = (hash(seed, m * 17 + r) - 0.5) * (m === 3 ? 0.9 : 0.4),
        first = (r - 0.5 + 0.5 * (m & 1)) * step,
        /* below, a row ends where the next begins: its point would hang out under the throat */
        end = m > 1 && Math.cos(first + step / 2) < -0.2 ? [5.9, 8.1][m - 2] : Math.min(8.8, u2 + uneven);
      under(first + step / 2, m);
      strip(
        trunk, Math.max(0, u0 + uneven), u1, end, first, first + step, 30 + m * ROUND + r, 1, 0.01 + 0.002 * m,
        trunkShare, m ? 1.55 : 1.3, (first > PI || first < -0.01 ? 0.12 : -0.12) * (m === 3 ? 0 : 1)
      );
    }
  }
  tint(deer ? coat : mix3(coat, belly, 0.15));
  if (broadly > 0) {
    column(trunk, 0, 2.5, 5.3, 930, 1, 0.017, broadly, 1.35, 0);
    if (deer) tint(neckCoat);
    /* a neck of another colour begins at the neck, not on the shoulder */
    const later = neckCoat === coat ? 0 : 1;
    column(trunk, 4.3 + later, 6.3 + 0.7 * later, 8.9, 940, 1, 0.0175, broadly * unfolded(), 1.3, 0);
  }
  tint(coat);
  /* the spine, over the edges of the rows: from above, a crack between two of them lies there */
  strip(trunk, 0.5, 2.1, 4.3, -0.36, 0.36, 76, 1, 0.02, trunkShare, 1.1);
  strip(trunk, 3.6, 5.2, 6.9, -0.36, 0.36, 77, 1, 0.021, trunkShare, 1.1);
  if (eyeAlong < 0) {
    cap(trunk, 5.2, 62, 0.88, 0.004, bodyDetail);
    cap(trunk, 3, 65, 0.94, 0.008, bodyDetail);
    cap(trunk, 1.7, 68, 1, 0.012, bodyDetail);
  } else {
    cap(trunk, 2, 62, 0.88, 0.004, bodyDetail);
    cap(trunk, 5, 65, 0.94, 0.008, bodyDetail);
    tint(mix3(coat, neckCoat, 0.6));
    cap(trunk, 6.3, 68, 1, 0.012, bodyDetail);
    tint(neckCoat);
    cap(trunk, 7.5, 71, 1, 0.014, bodyDetail);
  }
  tint(coat);
  if (kind === 'eland') elandCoat();
  if (deer) paleBelow();
  hair();
  if (isKiang) whiteBelow();
  for (let i = 0; i < 4; i++) leg(i);
  tail();
  if (isYak) skirt();
  if (kind === 'camel') wool();
  if (kind === 'pig') bristles();
  if (isManed) mane();
  if (isKiang) brushMane();
  else if (kind === 'horse') crest();
  if (kind === 'moose') bell();
  if (deer) {
    coatMarks(deer, def, trunk, seed, view, ink, shade, detail);
    if (maneLong) neckHair(deer, trunk, coat, maneLong, seed, view, ink, shade, fineDetail);
    if (deer.throat) bib();
  }
  head();

  /* the pale belly of a deer, for a small one, whose rows of skin are not there yet */
  function paleBelow() {
    const colour = shade(belly, 0.78);
    ink(76);
    onTube(trunk, 1.7, PI, 0);
    onTube(trunk, 3.6, PI, 3);
    onTube(trunk, 5.6, PI, 6);
    mark(
      spot[0], spot[1] + 0.03, 0, spot[3], spot[4] + 0.022, 0, spot[6], spot[7] + 0.03, 0, 0.055, colour, colour, 2,
      0.3, 0.024, midDetail * smooth(0.2, 0.6, Math.abs(eyeSide)) * 0.9
    );
  }
  /* and the white under the throat of some; with the head down it lies between the neck and the legs */
  function bib() {
    const colour = shade(deer.throat, 0.92);
    ink(228);
    onTube(trunk, 8.95, PI, 0);
    onTube(trunk, 8.4, PI, 3);
    onTube(trunk, 7.5, PI, 6);
    mark(
      spot[0], spot[1] + 0.02, 0, spot[3], spot[4] + 0.012, 0, spot[6], spot[7] + 0.01, 0, 0.055, colour, colour, 2,
      0.45, 0.026, midDetail * unfolded() * smooth(-0.05, 0.2, headUp - neckUp)
    );
  }

  /* the coat as hair that lies back along the flank: a little lighter and darker than the skin under it, no more */
  function hair() {
    const share = largeDetail * form.fur * 0.7;
    for (let i = 0; share > 0 && i < 34; i++) {
      const u = lerp(1.4, 7.6, (i * 0.618034) % 1),
        round = lerp(-2.5, 2.5, (i * 0.754878 + 0.1 * hash(seed, 500 + i)) % 1),
        wide = lerp(0.1, 0.2, hash(seed, 540 + i));
      strip(
        trunk, u + 0.32, u, u - 0.34, round - wide, round + wide, 500 + i, i & 1 ? 1.09 : 0.92, 0.03, share, 1,
        round > 0 ? 0.08 : -0.08, 1
      );
    }
  }

  /* A LEG: the shank from the foot up, for a stroke is whole where it begins, and over it the thigh or the upper arm,
     out of the body. That of the far side stands in the shade */
  function leg(i) {
    const isFore = i & 1,
      tube = isFore ? tubes.fore : tubes.hind,
      base = i * 5,
      own = i < 2 ? -1 : 1,
      near = smooth(-0.35, 0.35, own * eyeSide),
      tone = lerp(0.72, 0.98, near),
      at = 90 + i * 30,
      joint = (k, a, b, t) => {
        tube.along[k] = lerp(legAlong[a], legAlong[b], t) / size;
        tube.up[k] = lerp(legUp[a], legUp[b], t) / size;
        tube.side[k] = lerp(legSide[a], legSide[b], t) / size;
      },
      rootAt = isFore ? 0.24 : -0.385,
      foot = tube.broad[5],
      x = footAlong[i] / size,
      y = footUp[i] / size,
      z = footSide[i] / size;
    if (isFore) {
      joint(1, base + 2, base + 1, 0.2);
      joint(2, base + 2, base + 3, 0.42);
      joint(3, base + 3, base + 4, 0);
      joint(4, base + 3, base + 4, 0.6);
    } else {
      joint(1, base, base + 1, 0.6);
      joint(2, base + 1, base + 2, 0.4);
      joint(3, base + 2, base + 3, 0);
      joint(4, base + 2, base + 3, 0.6);
    }
    tube.along[0] = lerp(rootAt * def.len, tube.along[1], isFore ? 0.15 : 0);
    tube.up[0] = build.top(rootAt) - tube.high[0] * (isFore ? 1.25 : 0.95);
    if (!isFore) tube.along[1] = lerp(tube.along[1], tube.along[0], 0.35);
    tube.side[0] = own * trunk.broad[isFore ? 6 : 2] * 0.42;
    tube.side[1] = lerp(tube.side[0], tube.side[1], 0.6);
    tube.along[5] = x;
    tube.up[5] = y + 0.02;
    tube.side[5] = z;
    const upper = coat,
      lower = form.sock || def.stockings ? def.legc : times(coat, form.low);
    tint(lower);
    core(tube, 5, 4, 2.6, 1, at + 10, tone * 0.9);
    /* it ends well under the thigh: higher up, dark patches of it show through */
    column(tube, 5, 4.1, 3.1, at, tone, 0.012, bodyDetail, 1.3, 0, largeDetail);
    tint(mix3(lower, upper, isKiang ? 0.12 : form.sock ? 0.95 : 0.55));
    core(tube, 1.6, 2.6, 3.5, 1, at + 11, tone * 0.9);
    column(tube, 1.3, 2.4, 3.6, at + 4, tone, 0.015, bodyDetail, 1.45, form.sock ? 2 : 0, largeDetail);
    tint(upper);
    column(tube, 0, 1.1, 2.7, at + 14, tone, 0.022, bodyDetail, 1.6, 2, largeDetail);
    /* its strips begin side by side, in a gable on the flank: the round of the haunch or the shoulder goes over that */
    const round = shade(upper, tone * lightOf(0, 0.35, own)),
      wide = Math.hypot(tube.high[0] * eyeSide, tube.broad[0] * eyeAlong) / flat,
      hip = tube.up[0] - tube.high[0] * 0.1;
    ink(at + 19);
    mark(
      tube.along[0], hip + tube.high[0] * 0.98, tube.side[0], tube.along[0], hip, tube.side[0], tube.along[0],
      hip - tube.high[0] * 1.3, tube.side[0], wide * 2.6, round, round, 3, 0.15, 0.03, bodyDetail * near
    );

    /* THE FOOT */
    if (form.foot === 'hoof') {
      const horn = shade([0.075, 0.065, 0.055], tone);
      ink(at + 20);
      mark(
        x - foot * 0.5, y + foot * 1.15, z, x + foot * 0.1, y + foot * 0.6, z, x + foot * 0.55, y + 0.004, z,
        foot * 2.05, horn, horn, 0, 0.1, 0.02, midDetail
      );
    } else if (form.foot === 'pad') {
      /* a broad cushion that spreads on the sand, and two nails on it */
      const sole = shade(times(lower, 0.86), tone),
        nail = shade(times(coat, 0.4), tone);
      ink(at + 20);
      mark(
        x - foot * 1.7, y + foot * 0.5, z, x + foot * 0.4, y + foot * 0.85, z, x + foot * 2.4, y + foot * 0.4, z, foot * 1.5, sole,
        sole, 2, 0.12, 0.018, bodyDetail
      );
      for (let k = -1; fineDetail > 0 && k <= 1; k += 2) {
        ink(at + 22 + k);
        mark(
          x + foot * 1.7, y + foot * 0.8, z + k * foot * 0.6, x + foot * 2.1, y + foot * 0.6, z + k * foot * 0.62, x + foot * 2.35,
          y + foot * 0.2, z + k * foot * 0.6, foot * 0.5, nail, nail, 2, 0.2, 0.03, fineDetail
        );
      }
    } else if (form.foot === 'paw') {
      const pad = shade(lower, tone * 1.04),
        gap = shade(lower, tone * 0.6);
      ink(at + 20);
      mark(
        x - foot * 0.9, y + foot * 0.75, z, x + foot * 0.4, y + foot * 0.72, z, x + foot * 1.75, y + foot * 0.42, z,
        foot * 1.35, pad, pad, 2, 0.1, 0.016, bodyDetail
      );
      /* the toes, or a bear's claws */
      for (let k = -1; fineDetail > 0 && k <= 1; k++) {
        const out = z + k * foot * 0.5;
        ink(at + 22 + k);
        if (kind === 'bear')
          mark(
            x + foot * 1.3, y + foot * 0.5, out, x + foot * 1.6, y + foot * 0.4, out, x + foot * 1.85, y + 0.004, out,
            foot * 0.2, gap, gap, 1, 0.1, 0.03, fineDetail
          );
        else
          mark(
            x + foot * 0.95, y + foot * 0.85, out, x + foot * 1.3, y + foot * 0.6, out, x + foot * 1.45, y + foot * 0.2,
            out, foot * 0.13, gap, gap, 2, 0.2, 0.03, fineDetail * 0.8
          );
      }
    } else {
      const nail = shade(times(coat, 0.55), tone),
        sole = shade(lower, tone);
      ink(at + 24);
      mark(
        x - foot * 0.8, y + 0.045, z, x + foot * 0.3, y + 0.05, z, x + foot * 1.25, y + 0.026, z, 0.085, sole, sole,
        2, 0.1, 0.012, bodyDetail
      );
      for (let k = 0; k < 4; k++) {
        const turned = own * 0.15 + (k - 1.5) * 0.6,
          out = Math.cos(turned),
          beside = Math.sin(turned);
        ink(at + 20 + k);
        mark(
          x + out * foot * 0.9, y + 0.045, z + beside * foot * 0.86, x + out * foot * 1.02, y + 0.028,
          z + beside * foot * 0.95, x + out * foot * 1.1, y + 0.006, z + beside * foot, 0.034, nail, nail, 2, 0.2, 0.02,
          midDetail * smooth(-0.05, 0.35, out * eyeAlong + beside * eyeSide)
        );
      }
    }
  }

  /* THE TAIL: out of the rump under the croup, close behind the haunch, and no lower than the ground it lies on */
  function tail() {
    if (form.tail === 'none') return;
    if (form.tail === 'hair') return hairTail();
    if (form.tail === 'stub') return stub();
    if (form.tail === 'rump') return rump(deer, def, build, time, animal, view, parts, ink, shade, detail);
    const long = form.tailLong,
      swing = swishOf(time, animal) * 0.06 * long,
      tipSwing = swishOf(time, animal, 0.25) * 0.06 * long,
      rootAlong = -0.47 * def.len,
      rootUp = build.top(-0.47) - (form.tail === 'thin' ? 0.12 : 0.07),
      floor = up => (lying > 0 ? Math.max(up, lerp(-1, ground + 0.03, lying)) : up),
      isLong = form.tail === 'long',
      back = -0.5 * def.len - (isLong ? 0.12 : 0.035) - 0.12 * lying,
      tipAlong = isLong ? back - 0.2 : back + 0.01,
      tipUp = floor(rootUp - long * (isLong ? 0.86 : 1)),
      middleUp = floor(rootUp - long * (isLong ? 0.62 : 0.45)),
      thick = isLong ? 0.05 : form.tail === 'thin' ? 0.034 : 0.036,
      rope = shade(coat, 0.86),
      tuft = shade(def.ruff ? times(def.ruff, 0.7) : times(coat, kind === 'hippo' ? 0.6 : 0.3), 0.95);
    ink(214);
    mark(
      rootAlong + 0.03, rootUp + 0.02, 0, back, middleUp, swing * 0.6, tipAlong, tipUp, tipSwing * 1.7, thick, rope,
      rope, 0, 0.15, 0.012, bodyDetail
    );
    const brush = form.tail === 'thin' ? 0.055 : 0.1;
    mark(
      lerp(back, tipAlong, 0.86), lerp(middleUp, tipUp, 0.8), tipSwing * 1.5, tipAlong, tipUp, tipSwing * 1.7,
      tipAlong - (isLong ? 0.09 : -0.008), floor(tipUp - brush * (isLong ? 0.4 : 1.4)), tipSwing * 2, brush * 0.75,
      tuft,
      tuft, 2, 0.35, 0.016, bodyDetail
    );
  }

  /* a moose has next to none: a flap that closes the rump down to the thigh */
  function stub() {
    const colour = shade(coat, 0.86),
      along = -0.47 * def.len,
      up = build.top(-0.47) - 0.07;
    ink(214);
    mark(
      along + 0.03, up + 0.03, 0, along + 0.008, up - 0.14, 0, along + 0.08, up - 0.37, 0, 0.15, colour, colour, 2,
      0.15, 0.004, bodyDetail
    );
  }

  /* a horse's: a short dock that leaves the croup in its own line, and long hair that falls from it to the hocks. At a
     gallop it streams out behind */
  function hairTail() {
    const rootAlong = -0.482 * def.len,
      rootUp = build.top(-0.47) - 0.06,
      floor = up => (lying > 0 ? Math.max(up, lerp(-1, ground + 0.035, lying)) : up),
      flies = parts.gallop,
      sway = swishOf(time, animal) * 0.035,
      tipSway = swishOf(time, animal, 0.25) * 0.035;
    for (let k = 0; k < 7; k++) {
      const own = hash(seed, 900 + k),
        /* from the dock's end the hair spreads; the middle ones hang lowest and lie on top */
        beside = ((k % 2 ? 1 : -1) * Math.ceil(k / 2)) / 3,
        long = form.tailLong * lerp(1.04, 0.8, Math.abs(beside)) * lerp(0.92, 1.06, own),
        /* a yak's is a brush as thick as its thigh */
        out = beside * (isYak ? 0.085 : 0.045),
        back = (isYak ? 0.115 : 0.085) + (isYak ? 0.05 : 0.03) * beside * eyeSide,
        colour = shade(maneHair, lerp(0.82, 1.2, own));
      ink(214 + k);
      mark(
        rootAlong + 0.03, rootUp + 0.01, out * 0.4, rootAlong - back - 0.2 * flies,
        floor(rootUp - long * lerp(0.4, 0.12, flies)), out + sway * 0.5,
        rootAlong - back * lerp(0.75, 1, own) - 0.42 * flies - 0.24 * lying,
        floor(rootUp - long * lerp(1, 0.52, flies)), out * 1.3 + tipSway * 1.6,
        isYak ? 0.15 : 0.1, colour, colour, 1, isYak ? 0.2 : 0.35,
        0.03 - 0.002 * k, bodyDetail
      );
    }
    /* the root of it, over the croup's end */
    const dock = shade(mix3(coat, maneHair, 0.45), 0.95);
    ink(222);
    mark(
      rootAlong + 0.05, rootUp + 0.015, 0, rootAlong - 0.015, rootUp + 0.005, 0, rootAlong - 0.05 - 0.05 * flies,
      rootUp - 0.1 + 0.07 * flies, 0, 0.07, dock, dock, 2, 0.2, 0.02, bodyDetail
    );
  }

  /* A HORSE'S MANE stands on the crest from the withers to the poll, and falls to one side of the neck, with a little
     of it on the other; the forelock lies on the brow */
  function crest() {
    const main = hash(seed, 890) < 0.5 ? -1 : 1;
    tint(maneHair);
    strip(trunk, 6.5, 7.7, 9, -0.36, 0.36, 860, 1, 0.03, bodyDetail, 1.1);
    if (def.upright) return brushMane();
    for (let falls = -1; falls <= 1; falls += 2) locks(falls, falls === main ? 1 : 0.55);
    const lock = shade(maneHair, 1);
    ink(884);
    onHead(-0.05, 0.17, 0, 0.13, 0.245, 0.01, 0.4, 0.17, 0.03, 0.14, lock, lock, 1, 0.35, 0.05, midDetail);
  }
  /* a wild horse's stands up like a brush from the withers to between the ears, and it has no forelock */
  function brushMane() {
    for (let k = 0; k < 22; k++) {
      const u = lerp(6.45, 9, k / 21),
        own = hash(seed, 884 + k),
        long = 0.085 * Math.min(1, 0.45 + 0.1 * k) * lerp(0.94, 1.05, own),
        colour = shade(maneHair, lerp(0.9, 1.25, own));
      onTube(trunk, u, 0, 0);
      ink(840 + k);
      mark(
        spot[0] + 0.012, spot[1] - 0.045, 0, spot[0] + 0.004, spot[1] + long * 0.5, 0, spot[0] - 0.012, spot[1] + long, 0, 0.1, colour,
        colour, 0, 0.4, 0.034, bodyDetail
      );
    }
  }
  /* what of it falls to that side, and how far */
  function locks(falls, share) {
    const seen = smooth(-0.3, 0.12, falls * eyeSide + 0.4 * eyeUp),
      at = falls < 0 ? 860 : 830;
    if (seen <= 0) return;
    /* one mass under the locks, or their points make a comb */
    tint(maneHair);
    strip(
      trunk, 6.7, 7.8, 9, Math.min(0, falls * 0.95 * share), Math.max(0, falls * 0.95 * share), at + 1, 0.92, 0.031,
      bodyDetail * seen, 1.15
    );
    for (let k = 0; k < 13; k++) {
      const u = lerp(6.75, 8.95, (k + 0.4 * hash(seed, 870 + k)) / 12.4),
        own = hash(seed, 884 + k),
        long = lerp(0.1, 0.24, own) * share * Math.min(1, 0.35 + 0.25 * k),
        colour = shade(maneHair, lerp(0.84, 1.22, own) * lightOf(0, 0.4, falls));
      onTube(trunk, u, -falls * 0.12, 0);
      onTube(trunk, u - 0.06, falls * lerp(0.3, 0.8, share), 3);
      ink(at + 10 + k);
      mark(
        spot[0], spot[1] + 0.004, spot[2], spot[3], spot[4] + 0.012, spot[5] * 1.08, spot[3] - 0.03, spot[4] - long,
        spot[5] * 1.16, 0.115, colour, colour, k & 1 ? 2 : 1, 0.45, 0.034, bodyDetail * seen
      );
    }
  }

  /* A KIANG is chestnut above and white below, with a sharp edge between: the white takes the belly and the lower third of
     the flank, and runs on under the neck to the chin. A dark line lies along the back */
  function whiteBelow() {
    for (let s = -1; s <= 1; s += 2) {
      const from = (a, b) => (s > 0 ? [a, b] : [-b, -a]),
        lay = (u0, u1, u2, high, low, own, lean = 0) => {
          tint(times(def.under, 1 - 0.06 * hash(seed, own)));
          strip(trunk, u0, u1, u2, ...from(high, low), own + (s > 0 ? 40 : 0), 1, 0.027, bodyDetail, 1.12, lean * s);
        };
      lay(0.9, 2.9, 4.9, 1.86, 2.5, 640);
      lay(3.2, 4.8, 6.2, 1.9, 2.55, 641);
      lay(1, 3.4, 6, 2.4, 3.14, 642);
      lay(5.9, 7.2, 8.9, 2.02, 2.72, 645);
      lay(6.1, 7.4, 8.9, 2.6, 3.14, 646);
    }
    tint(maneHair);
    strip(trunk, 0.3, 2.1, 4, -0.1, 0.1, 650, 1, 0.032, midDetail, 1, 0, 2);
    strip(trunk, 2.9, 4.9, 6.9, -0.1, 0.1, 651, 1, 0.036, midDetail, 1, 0, 2);
  }
  /* its mane: short, dark and upright, a brush from the withers to the poll */
  function brushMane() {
    tint(maneHair);
    strip(trunk, 6.4, 7.7, 9, -0.3, 0.3, 860, 1, 0.03, bodyDetail, 1.1);
    for (let k = 0; k < 17; k++) {
      const u = lerp(6.5, 9, k / 16),
        own = hash(seed, 870 + k),
        colour = shade(maneHair, lerp(0.85, 1.25, own)),
        long = 0.075 * Math.min(1, 0.45 + 0.13 * k) * lerp(0.92, 1.08, own);
      onTube(trunk, u, 0, 0);
      ink(870 + k);
      mark(
        spot[0] + 0.02, spot[1] - 0.03, 0, spot[0] + 0.004, spot[1] + long * 0.45, 0, spot[0] - 0.02, spot[1] + long, 0, 0.08,
        colour, colour, 0, 0.4, 0.02, midDetail
      );
    }
  }

  /* A YAK'S SKIRT: long hair that hangs from its flanks, its shoulders and its haunches nearly to the hocks, all round. It is
     one dark curtain: broad flat strokes that overlap by half, close in tone to each other and to the body, darker toward the
     hem. The hem is a fringe of locks of the same dark, rooted high inside the curtain, so that only their ends show; over
     the top lies the hair of the back, warmer and lighter. (Pale pointed locks all over the flank read as feathers stuck on
     it, and flickered.) The hair swings in one slow wave along the body, neighbours together. Lying, it is spread on the
     ground */
  function skirt() {
    const floor = up => (lying > 0 ? Math.max(up, lerp(-1, ground + 0.02, lying)) : up),
      sway = u => Math.sin(animal.cycle * 2 * PI * 2 - u * 0.55) * 0.011 * Math.min(1, animal.v * 1.4),
      hemAt = u => 0.215 + 0.035 * Math.cos(u * 1.9 + seed) + 0.05 * smooth(1.1, 0.2, u);
    for (let s = -1; s <= 1; s += 2) {
      const near = smooth(-0.3, 0.3, s * eyeSide),
        at = s < 0 ? 0 : 60,
        light = lerp(0.62, 0.95, near),
        /* from before or behind both sides hang beside the legs; from the side the far one is only its hem */
        seen = lerp(0.85, 1, near) * bodyDetail,
        curtain = 9;
      for (let k = 0; k < curtain; k++) {
        const u = lerp(0.55, 6.5, k / (curtain - 1)),
          grain = 0.95 + 0.1 * hash(seed, 940 + at + k),
          top = shade(coat, light * grain * 0.98),
          foot = shade(coat, light * grain * 0.66),
          hem = floor(hemAt(u) + 0.03);
        onTube(trunk, u, s * 0.95, 0);
        const high = spot[1],
          along = spot[0],
          from = spot[2];
        onTube(trunk, u, s * 1.6, 0);
        ink(960 + at + k);
        /* the odd ones lie over the even ones, each clear of the last by the same step: they never cut into each other */
        mark(
          along, high, from, spot[0], lerp(high, hem, 0.5), spot[2] * 1.02 + sway(u) * 0.3, spot[0] - 0.02 + sway(u), hem,
          spot[2], 0.27, top, foot, 0, 0.12, 0.034 + (k & 1 ? 0.012 : 0) + 0.0012 * k, seen
        );
      }
      if (midDetail <= 0) continue;
      const locks = 17;
      for (let k = 0; k < locks; k++) {
        const own = hash(seed, 1000 + at + k),
          u = lerp(0.35, 6.75, (k + 0.6 * own) / locks),
          /* it begins in the tone the curtain has at its root */
          tone = light * lerp(0.96, 1.04, hash(seed, 1040 + at + k)),
          root = shade(coat, tone * 0.77),
          end = shade(coat, tone * 0.58),
          hem = floor(hemAt(u) - lerp(0, 0.055, hash(seed, 1080 + at + k)));
        onTube(trunk, u, s * 1.6, 0);
        ink(1000 + at + k);
        mark(
          spot[0] + 0.015, lerp(spot[1], hem, 0.25), spot[2] * 1.01, spot[0], lerp(spot[1], hem, 0.66), spot[2] * 1.03,
          spot[0] - 0.035 + sway(u), hem, spot[2], lerp(0.085, 0.125, own), root, end, 1, 0.15, 0.062 + 0.0008 * k,
          midDetail * lerp(0.7, 1, near)
        );
      }
      /* a few long strands down the curtain, hardly lighter or darker than it: the fall of the hair */
      for (let k = 0; fineDetail > 0 && k < 9; k++) {
        const own = hash(seed, 1200 + at + k),
          u = lerp(0.7, 6.3, ((k * 0.618034 + 0.1 * own) % 1)),
          tone = light * (k & 1 ? 0.98 : 0.74),
          colour = shade(coat, tone);
        onTube(trunk, u, s * lerp(0.95, 1.3, own), 0);
        const high = spot[1],
          along = spot[0];
        onTube(trunk, u, s * 1.6, 0);
        ink(1200 + at + k);
        mark(
          along, high, spot[2] * 0.94, spot[0] + 0.005, lerp(high, hemAt(u), 0.4), spot[2] * 1.03, spot[0] - 0.02 + sway(u) * 0.7,
          floor(lerp(high, hemAt(u), 0.8)), spot[2] * 1.02, 0.035, colour, times(colour, 0.8), 1, 0.3, 0.078 + 0.0006 * k,
          fineDetail * near * 0.55
        );
      }
    }
    /* the hair of the back, that parts along the spine and falls over the top of the curtain; warmest along the ridge */
    const warm = mix3(coat, def.coat2, 0.5);
    for (let s = -1; s <= 1; s += 2)
      for (let k = 0; k < 7; k++) {
        /* it lies back from the shoulder to the rump, each lock running out over the next, so that no blunt end shows */
        const u = lerp(6.9, 1.5, k / 6);
        tint(mix3(coat, warm, 0.35));
        strip(trunk, u, u - 1.1, Math.max(0.1, u - 2.7), s * (k & 1 ? 0.3 : 0.55), s * (k & 1 ? 0.95 : 1.2), 1250 + k + (s > 0 ? 8 : 0),
          k & 1 ? 1 : 0.95, 0.066 + 0.002 * k, bodyDetail, 1.35, s * 0.16, 1);
      }
    tint(times(warm, 1.22));
    strip(trunk, 4.6, 3, 1.3, -0.24, 0.24, 1266, 1, 0.082, trunkShare, 1.2, 0, 1);
    strip(trunk, 6.9, 5.4, 3.2, -0.24, 0.24, 1267, 1, 0.085, trunkShare, 1.2, 0, 1);
    tint(coat);
    /* the hair of its breast, between and before the fore legs, and what falls from the hump over the shoulder */
    for (let k = 0; k < 7; k++) {
      const out = (k - 3) * 0.055,
        tone = lerp(0.66, 0.84, hash(seed, 1130 + k)),
        root = shade(coat, tone * 1.1),
        end = shade(coat, tone * 0.82);
      ink(1130 + k);
      mark(
        0.42 * def.len, 0.66, out * 0.9, 0.46 * def.len, 0.45, out * 1.15,
        0.43 * def.len + sway(6.5), floor(lerp(0.2, 0.28, hash(seed, 1140 + k))), out * 1.15,
        0.15, root, end, k & 1 ? 1 : 0, 0.15, 0.02 + 0.002 * k, bodyDetail
      );
    }
  }
  /* its horns: grey, smooth, out to the side from a broad brow, then up and forward, and the points in and back */
  function yakHorn(s, light, own) {
    if (midDetail <= 0) return;
    const scale = grown ? 1.24 : 0.86,
      base = shade([0.15, 0.138, 0.128], light),
      tip = shade([0.055, 0.05, 0.048], light);
    ink(378 + own * 4);
    onHead(
      0.02, 0.2, s * 0.14, -0.04, 0.2, s * 0.44 * scale, 0.05 * scale, 0.36 * scale, s * 0.68 * scale, 0.14,
      base, base, 0, 0.14, 0.05, midDetail
    );
    onHead(
      0.03 * scale, 0.31 * scale, s * 0.64 * scale, 0.06 * scale, 0.66 * scale, s * 0.8 * scale, -0.18 * scale, 0.98 * scale, s * 0.6 * scale,
      0.1, base, tip, 1, 0.14, 0.052, midDetail
    );
    /* the wool between them, that falls over the brow */
    const wool = shade(times(coat, 0.98), light);
    onHead(
      -0.12, 0.24, s * 0.05, 0.08, 0.32, s * 0.09, 0.32, 0.12, s * 0.12, 0.2, wool, wool, 2, 0.5, 0.056, midDetail
    );
  }

  /* A DROMEDARY'S WOOL: longer and darker on the hump, that ends in a tuft, along the crest of the neck and under the throat */
  function wool() {
    if (midDetail <= 0) return;
    const dark = times(def.wool || times(coat, 0.7), 1);
    for (let k = 0; k < 18; k++) {
      const own = hash(seed, 1200 + k),
        u = lerp(3.3, 4.9, (k * 0.618034) % 1),
        round = lerp(-0.75, 0.75, (k * 0.7548777 + 0.1 * own) % 1),
        colour = shade(mix3(coat, dark, lerp(0.35, 0.95, own) * (1 - 0.6 * Math.abs(round))), lightOf(0, 0.9, Math.sign(round) * 0.5));
      onTube(trunk, u, round * 0.55, 0);
      onTube(trunk, u - 0.12, round, 3);
      onTube(trunk, u - 0.3, round * 1.7, 6);
      ink(1200 + k);
      mark(
        spot[0], spot[1] + 0.012, spot[2], spot[3], spot[4] + 0.006, spot[5], spot[6], spot[7], spot[8], lerp(0.035, 0.06, own), colour,
        colour, 1, 0.45, 0.03 + 0.001 * k, midDetail
      );
    }
    for (let k = 0; k < 15; k++) {
      const throat = k > 7,
        share = throat ? (k - 8) / 6 : k / 7,
        u = lerp(8.85, throat ? 7 : 7.2, share),
        own = hash(seed, 1230 + k),
        long = (throat ? 0.03 : 0.025) * lerp(0.7, 1.2, own),
        colour = shade(mix3(coat, dark, lerp(0.35, 0.85, own)), throat ? 0.86 : 1.02);
      onTube(trunk, u, throat ? PI : 0, 0);
      onTube(trunk, u - 0.3, throat ? PI + 0.25 * (own - 0.5) : 0.5 * (own - 0.5), 3);
      ink(1230 + k);
      mark(
        spot[0], spot[1], 0, lerp(spot[0], spot[3], 0.5), lerp(spot[1], spot[4], 0.5) + (throat ? -0.4 : 0.35) * long, spot[5] * 0.5,
        spot[3], spot[4] + (throat ? -1 : 0.25) * long, spot[5], 0.062, colour, colour, 2, 0.45, 0.022, midDetail
      );
    }
  }

  /* a moose's bell: a flap of skin and hair under its throat, longer on a bull */
  function bell() {
    const colour = shade(times(coat, 0.8), 0.95),
      long = grown ? 0.24 : 0.15,
      along = headA(0.2, -0.14),
      up = headU(0.2, -0.14),
      swing = swishOf(time, animal) * 0.008,
      tipSwing = swishOf(time, animal, 0.25) * 0.008;
    ink(224);
    mark(
      along, up, 0, along - 0.012, up - long * 0.5, swing, along + 0.006, up - long, tipSwing * 2, 0.1, colour, colour,
      1, 0.2, 0.03, midDetail
    );
  }

  /* an eland: a few thin pale lines down from the back, a dark line along it, and the fold of skin that hangs from its
     throat to its breast */
  function elandCoat() {
    const pale = shade(times(def.coat2, 1.25), 1),
      dark = shade(times(coat, 0.45), 1),
      s = eyeSide < 0 ? -1 : 1;
    for (let k = 0; midDetail > 0 && k < 9; k++) {
      const u = 1.9 + k * 0.5 + 0.12 * (hash(seed, 600 + k) - 0.5);
      onTube(trunk, u, s * 0.25, 0);
      onTube(trunk, u - 0.05, s * 0.95, 3);
      onTube(trunk, u - 0.02, s * lerp(1.45, 1.95, hash(seed, 620 + k)), 6);
      ink(600 + k);
      mark(
        spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], 0.012, pale, pale, 1, 0.35,
        0.05, midDetail * smooth(0.3, 0.6, Math.abs(eyeSide)) * 0.4
      );
    }
    ink(612);
    mark(
      trunk.along[2], trunk.up[2] + trunk.high[2] - 0.004, 0, trunk.along[4], trunk.up[4] + trunk.high[4] - 0.004, 0,
      trunk.along[6], trunk.up[6] + trunk.high[6] - 0.004, 0, 0.016, dark, dark, 2, 0.4, 0.03, midDetail * 0.7
    );
    const throatAlong = u => through(trunk.along, trunk.n, u),
      throatUp = u => through(trunk.up, trunk.n, u) - through(trunk.high, trunk.n, u) * 0.86,
      fold = shade(times(coat, 0.86), 0.92);
    ink(614);
    mark(
      throatAlong(8.5) - 0.01, throatUp(8.5) + 0.02, 0, throatAlong(7.6) + 0.02, throatUp(7.6) - 0.055, 0,
      throatAlong(6.4), throatUp(6.4) + 0.06, 0, 0.15, fold, fold, 2, 0.15, 0.004, bodyDetail
    );
    mark(
      throatAlong(7.75), throatUp(7.75) - 0.02, 0, throatAlong(7.6) + 0.015, throatUp(7.6) - 0.11, 0,
      throatAlong(7.5) + 0.015, throatUp(7.5) - 0.17, 0, 0.06, dark, dark, 1, 0.4, 0.012, midDetail * (grown ? 1 : 0.4)
    );
  }

  /* the bristles of the swine, from between the ears down the back, each rooted in the skin. A warthog's are long
     and dark and fall to the side; the others have a short crest */
  function bristles() {
    const isWarthog = def.tusk > 1,
      long = isWarthog ? 0.42 : 0.1,
      count = isWarthog ? 24 : 14,
      s = eyeSide < 0 ? -1 : 1;
    for (let k = 0; midDetail > 0 && k < count; k++) {
      const u = lerp(8.7, isWarthog ? 3.4 : 4, k / (count - 1)),
        own = hash(seed, 640 + k),
        fall = long * lerp(0.75, 1.2, own),
        back = lerp(0.9, 1.35, hash(seed, 660 + k)),
        colour = shade(times(coat, isWarthog ? lerp(0.3, 0.42, own) : 0.62), 1);
      onTube(trunk, u, -s * 0.12, 0);
      onTube(trunk, u - back * 0.5, s * fall * 0.45, 3);
      onTube(trunk, u - back, s * fall * 1.1, 6);
      const rise = isWarthog ? 0.045 : 0.034;
      ink(640 + k);
      mark(
        spot[0], spot[1] - 0.012, spot[2], spot[3], spot[4] + rise, spot[5], spot[6], spot[7] + rise * 0.3, spot[8],
        isWarthog ? 0.075 : 0.05, colour, colour, 1, 0.4, 0.05, midDetail
      );
    }
  }

  /* A LION'S MANE: a closed mass round the neck, from the withers and the breast to the ears, and over it locks that
     lie back and hang; the last of them stand round the face as a frame. Dark behind and below, paler at the face */
  function mane() {
    const tube = tubes.mane,
      dark = times(def.ruff, 0.82),
      pale = mix3(def.ruff, def.coat, 0.4);
    for (let k = 0; k < 4; k++) {
      const t = [-0.45, 0.05, 0.6, 1.02][k];
      tube.along[k] = lerp(neckAlong, headAlong, t);
      tube.up[k] = lerp(neckUp, headUp, t) - [0.03, 0.055, 0.035, 0][k];
    }
    tint(dark);
    fill(tube.along[1], tube.up[1], 0.15, 0.28, 0.21, 700, 0.9);
    fill(tube.along[2], tube.up[2], 0.14, 0.29, 0.23, 701, 0.95);
    core(tube, 0, 1.4, 2.9, 1.1, 702, 0.9);
    cap(tube, eyeAlong > 0 ? 2.4 : 0.6, 704, 1, 0.02, bodyDetail);
    for (let row = 0; row < 4; row++) {
      const u = [0.75, 1.45, 2.15, 2.75][row],
        count = [9, 10, 11, 12][row],
        colour = mix3(dark, pale, [0, 0.15, 0.45, 0.9][row]);
      for (let k = 0; k < count; k++) {
        const round = ((k + 0.5 * (row & 1) + 0.3 * (hash(seed, 710 + row * 13 + k) - 0.5)) / count) * 2 * PI,
          s = Math.sin(round),
          c = Math.cos(round);
        onTube(tube, u, round, 0);
        const a = spot[0],
          b = spot[1],
          d = spot[2],
          seen = smooth(-0.35, 0, s * eyeSide + c * eyeUp + 0.55 * eyeAlong * (row === 3 ? 1 : 0.2));
        if (seen <= 0) continue;
        const long = lerp(0.2, 0.28, hash(seed, 760 + row * 13 + k)),
          tone = lerp(0.84, 1.16, hash(seed, 810 + row * 13 + k)) * lightOf(0, c * 0.8, s),
          c1 = shade(colour, tone * 1.05),
          c2 = shade(mix3(colour, dark, 0.6), tone * 0.9);
        ink(710 + row * 13 + k);
        /* out from the skin, back, and down as hair hangs */
        mark(
          a + 0.05, b - c * 0.05, d * 0.8, a - long * 0.42, b + c * 0.045 - 0.04, d * 1.16, a - long * 0.72,
          b + c * 0.01 - long * 0.62, d * 1.12, 0.135, c1, c2, 1, 0.3, 0.024 + row * 0.006, bodyDetail * seen
        );
      }
    }
  }

  /* the colour of the end of its face */
  function muzzleOf() {
    if (kind === 'cat') return mix3(def.coat2, [0.86, 0.8, 0.68], 0.5);
    if (kind === 'hippo') return mix3(coat, [0.56, 0.36, 0.33], 0.12);
    if (kind === 'pig') return times(coat, 0.8);
    if (isYak) return def.muz;
    if (kind === 'capybara') return times(coat, 0.7);
    if (kind === 'ox') return times(coat, 0.7);
    if (kind === 'horse') return def.muz;
    if (kind === 'moose') return mix3(coat, [0.24, 0.2, 0.165], 0.42);
    if (deer) return build.look.muz ? mix3(def.darkneck || coat, build.look.muz, 0.5) : coat;
    if (kind !== 'bear' || def.latin === 'Ursus maritimus') return coat;
    return def.muz || mix3(times(coat, 1.45), [0.45, 0.32, 0.2], 0.14);
  }

  function head() {
    for (let k = 0; k < skull.n; k++) {
      const [x, y, high] = form.skull[k];
      skull.along[k] = headA(x, y);
      skull.up[k] = headU(x, y);
      skull.high[k] = high * headLong;
      skull.broad[k] = tubes.broad[k] * headLong;
    }
    const face = isYak ? times(coat, 0.92) : kind === 'ox' ? times(coat, 1.16) : kind === 'moose' ? times(coat, 1.25) : def.darkneck || coat,
      muzzle = muzzleOf(),
      last = skull.n - 1;
    tint(face);
    fill(headA(0.1, 0.03), headU(0.1, 0.03), 0.2 * headLong, skull.high[1] * 0.86, skull.broad[1] * 0.86, 300, 0.92);
    core(skull, 0.3, 1.8, 3.4, 0.9, 301, 0.92);
    core(skull, 2.6, 4, last, 0.95, 302, 0.92);
    /* a hippopotamus has a muzzle as deep as its cheek, and blunt: strips alone run to a bill */
    if (kind === 'capybara') fill(headA(0.84, -0.055), headU(0.84, -0.055), 0.2 * headLong, skull.high[5], skull.broad[5] * 0.94, 304, 1);
    if (kind === 'hippo')
      fill(headA(0.86, -0.125), headU(0.86, -0.125), 0.19 * headLong, skull.high[5], skull.broad[5] * 0.94, 304, 1);
    /* the face, then the skull over its end; the muzzle takes its own colour. A small one is two strokes, which lie
       over those until they are whole */
    if (largeDetail < 1) {
      column(skull, last, 4.4, 2.4, 950, 1.02, 0.034, bodyDetail * (1 - largeDetail), 1.2, 0, 0);
      column(skull, 0, 1.4, 3.2, 954, 1.02, 0.035, bodyDetail * (1 - largeDetail), 1.2, 0, 0);
    }
    for (let m = 0; m < 3 && largeDetail > 0; m++) {
      const [u0, u1, u2] = [[last, 4.6, 3], [1.6, 2.9, 4.3], [0, 1.1, 2.6]][m];
      for (let r = 0; r < 8; r++) {
        const first = (r - 0.5 * (m & 1)) * (PI / 4),
          /* a cat is pale at its lips and its chin, not on the bridge of its nose */
          below = kind === 'cat' ? smooth(0.75, -0.1, Math.cos(first + PI / 8)) : 1;
        tint(m ? face : mix3(face, muzzle, isYak ? 0.5 : below));
        strip(
          skull, u0, u1, u2, first, first + PI / 4, 310 + m * 8 + r, 1.04, 0.024 + 0.003 * m, bodyDetail, 1.4, 0, 0
        );
      }
    }
    if (eyeAlong > 0) {
      tint(face);
      cap(skull, 1.2, 340, 1.02, 0.028, bodyDetail);
      cap(skull, 2.4, 343, 1.05, 0.03, bodyDetail);
      tint(muzzle);
      cap(skull, 4.5, 346, 1.06, 0.034, bodyDetail);
    } else {
      tint(face);
      cap(skull, 0.6, 340, 0.98, 0.028, bodyDetail);
    }
    if (kind === 'capybara') {
      /* the end of its face, cut off straight: one stroke down it, that closes what the strips leave open */
      const end = shade(muzzle, 0.95);
      ink(305);
      onHead(0.86, 0.19, 0, 0.93, -0.05, 0, 0.84, -0.3, 0, 0.3, end, end, 0, 0.2, 0.034, bodyDetail);
    }
    for (let s = -1; s <= 1; s += 2) features(s);
    middle();
  }

  /* what it has on both sides of its head */
  function features(s) {
    const light = sideLight(s),
      seen = sideSeen(s),
      own = s < 0 ? 0 : 1,
      [eyeX, eyeY, eyeZ, eyeBig] = form.eye,
      broader = tubes.broad[2] / form.skull[2][3],
      z = eyeZ * broader;
    if (fineDetail > 0) {
      const dark = shade(BLACK, 1),
        isDark = kind === 'ox' || kind === 'bear',
        lid = shade(times(coat, kind === 'cat' ? 0.5 : kind === 'moose' ? 2.6 : isDark ? 1.6 : 0.62), light);
      ink(350 + own * 4);
      if (kind === 'hippo') {
        /* its eyes stand up on two knobs, to be over the water with them */
        const knob = shade(times(coat, 0.92), light);
        onHead(
          eyeX - 0.09, eyeY - 0.03, s * z, eyeX, eyeY + 0.035, s * z, eyeX + 0.1, eyeY - 0.05, s * z, 0.12, knob,
          knob, 2, 0.12, 0.045, fineDetail
        );
      }
      /* the mealy ring round the eye of an Exmoor pony */
      const ring = def.ring || (deer && build.look.ring);
      if (ring)
        onHead(
          eyeX - 0.075, eyeY - 0.008, s * (z - 0.01), eyeX, eyeY + 0.002, s * z, eyeX + 0.075, eyeY - 0.016,
          s * (z - 0.01), 0.085, shade(ring, light), shade(ring, light), 2, 0.2, 0.048, fineDetail * seen
        );
      if (kind === 'cat')
        onHead(
          eyeX - 0.05, eyeY + 0.01, s * (z - 0.01), eyeX, eyeY, s * z, eyeX + 0.05, eyeY - 0.03, s * (z - 0.01), 0.09,
          shade([0.5, 0.33, 0.08], 1), shade([0.5, 0.33, 0.08], 1), 2, 0.2, 0.05, fineDetail * seen
        );
      onHead(
        eyeX - eyeBig * 0.6, eyeY, s * z, eyeX, eyeY + 0.004, s * z, eyeX + eyeBig * 0.6, eyeY - 0.004, s * z,
        eyeBig * 1.1, dark, dark, 3, 0.2, 0.058, fineDetail * seen
      );
      onHead(
        eyeX - eyeBig * 1.5, eyeY + eyeBig * 0.1, s * z, eyeX, eyeY + eyeBig * 0.85, s * z, eyeX + eyeBig * 1.6,
        eyeY - eyeBig * 0.3, s * z, eyeBig * 0.6, lid, lid, 2, 0.3, 0.062, fineDetail * seen * 0.9
      );
    }
    ears(s, light, own);
    if (isYak) yakHorn(s, light, own);
    else if (kind === 'ox') buffaloHorn(s, light, own);
    if (kind === 'eland') elandHorn(s, light, own);
    if (kind === 'moose' && grown) palm(s, light, own);
    if (deer && midDetail > 0 && (grown || deer.hers))
      antlers(deer, build.face, s, light, grown ? 1 : deer.hers, ink, shade, onHead, midDetail);
    if (kind === 'pig') swine(s, light, seen, own);
    if (midDetail <= 0) return;
    /* the nostril */
    const hole = shade(BLACK, 1.2),
      [nx, ny, nz, big] = {
        hippo: [0.93, 0.15, 0.14, 0.05], capybara: [0.9, 0.14, 0.13, 0.045], cat: [0.92, -0.02, 0.045, 0.03], ox: [0.99, -0.07, 0.075, 0.055],
        eland: [0.98, -0.05, 0.05, 0.04], pig: [1.035, -0.11, 0.035, 0.035], bear: [0.84, -0.04, 0.03, 0.025],
        camel: [0.97, 0.02, 0.055, 0.045], horse: [0.94, -0.02, 0.07, 0.045], moose: [0.98, -0.07, 0.09, 0.055],
        deer: [0.985, -0.045, 0.045, 0.036], roe: [0.945, -0.045, 0.05, 0.042], caribou: [0.98, -0.04, 0.06, 0.04]
      }[kind];
    ink(362 + own);
    onHead(
      nx - big * 0.6, ny + big * 0.2, s * nz, nx, ny, s * nz, nx + big * 0.4, ny - big * 0.6, s * nz, big, hole, hole,
      2, 0.2, 0.065, fineDetail * seen
    );
  }

  function ears(s, light, own) {
    if (midDetail <= 0) return;
    const twitch = 0.03 * Math.sin(time * 0.7 + animal.ph * 3 + s) * Math.max(0, Math.sin(time * 0.31 + animal.ph)),
      outer = shade(times(coat, kind === 'eland' ? 0.94 : isYak ? 1.05 : kind === 'ox' ? 1.75 : 0.84), light),
      inner = shade(times(coat, kind === 'hippo' ? 0.75 : 0.5), light),
      ear = (x0, y0, z0, x1, y1, z1, x2, y2, z2, width, lift = 0.075) => {
        ink(370 + own * 3);
        onHead(
          x0, y0, s * z0, x1 + twitch, y1, s * z1, x2 + twitch * 2, y2, s * z2, width, outer, outer, 2, 0.15, lift,
          midDetail
        );
        /* the hollow of it, for an eye before it */
        onHead(
          lerp(x0, x1, 0.6) + 0.02, lerp(y0, y1, 0.6), s * lerp(z0, z1, 0.6), x1 + twitch + 0.03, y1, s * z1,
          lerp(x1, x2, 0.75) + twitch * 1.7 + 0.02, lerp(y1, y2, 0.75), s * lerp(z1, z2, 0.75), width * 0.5, inner,
          inner, 2, 0.2, lift + 0.008, fineDetail * smooth(0.2, 0.7, eyeAlong)
        );
      };
    if (kind === 'hippo') ear(-0.02, 0.2, 0.19, -0.05, 0.33, 0.23, -0.06, 0.42, 0.25, 0.14, 0.11);
    else if (kind === 'capybara') ear(0, 0.28, 0.19, -0.04, 0.39, 0.22, -0.07, 0.47, 0.23, 0.18, 0.09);
    else if (kind === 'cat') ear(0, 0.2, 0.2, -0.05, 0.37, 0.28, -0.07, 0.47, 0.29, 0.21);
    else if (isYak) ear(-0.04, -0.02, 0.17, -0.08, -0.1, 0.32, -0.08, -0.22, 0.42, 0.16, 0.1);
    else if (kind === 'ox') ear(-0.02, 0.02, 0.16, -0.07, -0.1, 0.42, -0.06, -0.3, 0.6, 0.24, 0.13);
    else if (kind === 'eland') ear(-0.02, 0.09, 0.1, -0.13, 0.14, 0.28, -0.18, 0.13, 0.46, 0.15);
    else if (isKiang) ear(-0.01, 0.15, 0.07, -0.09, 0.32, 0.12, -0.15, 0.48, 0.12, 0.13);
    else if (kind === 'camel') ear(-0.02, 0.15, 0.1, -0.09, 0.26, 0.17, -0.15, 0.32, 0.17, 0.12);
    else if (kind === 'horse') ear(0, 0.15, 0.07, -0.09, 0.27, 0.1, -0.16, 0.37, 0.095, 0.115);
    else if (kind === 'moose') ear(-0.02, 0.12, 0.1, -0.17, 0.23, 0.2, -0.3, 0.28, 0.27, 0.15);
    else if (deer) {
      const long = deer.ear;
      ear(
        -0.01, 0.12, 0.1, -0.11 - 0.03 * long, 0.13 + 0.13 * long, 0.12 + 0.13 * long, -0.14 - 0.08 * long,
        0.13 + 0.27 * long, 0.12 + 0.25 * long, 0.12 + 0.05 * long
      );
    } else if (kind === 'bear') ear(-0.02, 0.29, 0.24, -0.04, 0.42, 0.29, -0.05, 0.5, 0.3, 0.21, 0.1);
    else {
      const long = (def.ear || 1) * (def.tusk > 1 ? 1.1 : 1.35);
      ear(0.02, 0.15, 0.13, -0.04, 0.15 + 0.2 * long, 0.2, -0.08, 0.15 + 0.38 * long, 0.23, 0.2);
    }
  }

  /* A BUFFALO'S HORNS meet over its brow in a boss, go down past the ears, and out and up again to the points */
  function buffaloHorn(s, light, own) {
    if (midDetail <= 0) return;
    const scale = grown ? 1 : 0.86,
      base = shade([0.2, 0.18, 0.16], light),
      bend = shade([0.13, 0.115, 0.1], light),
      tip = shade([0.075, 0.066, 0.06], light);
    ink(378 + own * 4);
    onHead(
      0.03, 0.02, s * 0.66 * scale, 0, 0.17, s * 0.86 * scale, -0.04, 0.42, s * 0.68 * scale, 0.1, bend, tip, 1, 0.15,
      0.05, midDetail
    );
    onHead(
      0.03, 0.2, s * 0.24, 0.03, 0, s * 0.5 * scale, 0.02, 0.09, s * 0.82 * scale, 0.15, base, bend, 0, 0.12, 0.054,
      midDetail
    );
    onHead(
      0.08, 0.27, s * -0.02, 0.07, 0.275, s * 0.17, 0.04, 0.12, s * 0.33, 0.22, base, base, 0, 0.15, 0.058, midDetail
    );
  }

  /* an eland's go straight back from the brow, in line with the face, with the turn of a screw on their lower half */
  function elandHorn(s, light, own) {
    if (midDetail <= 0) return;
    const long = grown ? 1 : 1.08,
      horn = shade([0.13, 0.105, 0.08], light),
      ridge = shade([0.24, 0.2, 0.16], light),
      x = t => 0.1 - 1.05 * long * t,
      y = t => 0.17 + 0.44 * long * t,
      z = t => s * (0.075 + 0.16 * t);
    ink(378 + own * 8);
    onHead(x(0), y(0), z(0), x(0.5), y(0.5), z(0.5), x(1), y(1), z(1), 0.1, horn, horn, 1, 0.12, 0.04, midDetail);
    for (let k = 0; fineDetail > 0 && k < 4; k++) {
      const t = 0.08 + k * 0.11,
        half = 0.045 - k * 0.005;
      onHead(
        x(t) - half * 0.5, y(t) - half, z(t), x(t) - 0.01, y(t), z(t), x(t) - half * 0.4, y(t) + half * 1.1, z(t),
        0.022, ridge, ridge, 2, 0.25, 0.05, fineDetail * 0.8
      );
    }
  }

  /* A BULL MOOSE'S ANTLERS: a beam out to the side, and on it a broad palm that lies back, with points along its outer
     edge and two before the brow. Set out in a frame that stands level when the head is at rest: ahead, up, out */
  function palm(s, light, own) {
    if (midDetail <= 0) return;
    const bone = shade([0.27, 0.205, 0.13], light),
      edge = shade([0.36, 0.285, 0.19], light),
      point = shade([0.5, 0.42, 0.31], light),
      put = (a0, b0, z0, a1, b1, z1, a2, b2, z2, width, c1, c2, shape, lift) =>
        onHead(
          0.73 * a0 - 0.68 * b0, 0.68 * a0 + 0.73 * b0, s * z0, 0.73 * a1 - 0.68 * b1, 0.68 * a1 + 0.73 * b1, s * z1,
          0.73 * a2 - 0.68 * b2, 0.68 * a2 + 0.73 * b2, s * z2, width, c1, c2, shape, 0.15, lift, midDetail
        );
    ink(430 + own * 12);
    put(0.13, 0.07, 0.06, 0.1, 0.19, 0.28, 0.02, 0.29, 0.56, 0.1, bone, bone, 0, 0.03);
    put(0.34, 0.25, 0.54, -0.06, 0.38, 0.82, -0.52, 0.6, 0.96, 0.37, bone, edge, 2, 0.034);
    for (let k = 0; k < 6; k++) {
      const t = k / 5,
        a = 0.26 - 0.7 * t,
        b = 0.39 + 0.19 * t,
        out = 0.76 + 0.17 * t,
        long = [0.2, 0.25, 0.27, 0.26, 0.23, 0.19][k];
      put(
        a, b, out, a + 0.03 - 0.1 * t, b + long * 0.62, out + 0.07, a + 0.05 - 0.24 * t, b + long * 1.2, out + 0.1,
        0.075, edge, point, 1, 0.038
      );
    }
    put(0.06, 0.24, 0.42, 0.28, 0.24, 0.52, 0.5, 0.36, 0.48, 0.09, bone, point, 1, 0.036);
    put(0.08, 0.2, 0.36, 0.26, 0.16, 0.38, 0.44, 0.24, 0.32, 0.075, bone, point, 1, 0.036);
  }

  /* the beard of a bearded pig (beard: its colour): long pale hair that stands off the cheek and the jaw, and a tuft on
     the bridge of the nose */
  function beard(s, light, seen, own) {
    const hair = shade(def.beard, light),
      tip = shade(times(def.beard, 0.8), light),
      share = midDetail * lerp(0.5, 1, seen);
    ink(360 + own * 10);
    for (let k = 0; k < 6; k++) {
      const along = lerp(0.3, 0.84, k / 5),
        long = lerp(0.3, 0.16, k / 5) * (0.9 + 0.3 * hash(seed, k + own * 7));
      onHead(
        along, -0.05, s * lerp(0.2, 0.12, k / 5), along - 0.05, -0.05 - long * 0.6, s * lerp(0.27, 0.17, k / 5),
          along - 0.13, -0.08 - long,
        s * lerp(0.2, 0.12, k / 5), 0.13, maneHair, tip, 1, 0.35, 0.046, share
      );
    }
    onHead(0.56, 0.1, s * 0.03, 0.64, 0.16, s * 0.07, 0.6, 0.14, s * 0.15, 0.09, maneHair, tip, 1, 0.35, 0.05, share);
  }
  /* the tusks of the swine, out of the lip and up; a warthog has the longer ones, and warts under its eyes */
  function swine(s, light, seen, own) {
    const isWarthog = def.tusk > 1;
    if (def.beard && midDetail > 0) beard(s, light, seen, own);
    if (isWarthog && midDetail > 0) {
      const wart = shade(times(coat, 0.72), light);
      ink(390 + own * 4);
      onHead(
        0.36, 0.03, s * 0.2, 0.41, -0.02, s * 0.3, 0.44, -0.08, s * 0.36, 0.11, wart, wart, 2, 0.15, 0.045, midDetail
      );
      onHead(
        0.62, -0.01, s * 0.13, 0.65, 0.02, s * 0.18, 0.68, 0.01, s * 0.22, 0.07, wart, wart, 2, 0.15, 0.045, midDetail
      );
    }
    if (!(isWarthog || (def.tusk && grown)) || midDetail <= 0) return;
    const ivory = shade([0.78, 0.72, 0.58], light),
      long = isWarthog ? 1 : 0.5;
    ink(392 + own * 4);
    onHead(
      0.78, -0.14, s * 0.1, 0.89, -0.03, s * (0.13 + 0.2 * long), 0.8, -0.14 + 0.36 * long, s * (0.12 + 0.17 * long),
      0.08, ivory, ivory, 1, 0.12, 0.05, midDetail * lerp(0.4, 1, seen)
    );
  }

  /* and what it has in the middle: the end of the nose, the mouth, what lies along the bridge */
  function middle() {
    if (midDetail <= 0) return;
    const dark = shade(BLACK, 1.15),
      line = shade(times(coat, 0.42), 1),
      front = smooth(0.35, 0.8, eyeAlong);
    ink(400);
    if (kind === 'cat') {
      const nose = shade([0.2, 0.12, 0.1], 1);
      onHead(0.83, 0.07, 0, 0.9, 0.01, 0, 0.945, -0.08, 0, 0.13, nose, nose, 2, 0.15, 0.05, midDetail);
      const chin = shade(mix3(muzzleOf(), [0.84, 0.78, 0.66], 0.4), 0.88);
      onHead(0.58, -0.25, 0, 0.74, -0.265, 0, 0.88, -0.23, 0, 0.13, chin, chin, 2, 0.2, 0.04, midDetail);
      /* the mouth: down from the nose, and back along the lip */
      for (let s = -1; s <= 1; s += 2)
        onHead(
          0.93, -0.14, s * 0.01, 0.84, -0.205, s * 0.13, 0.64, -0.2, s * 0.21, 0.028, line, line, 2, 0.25, 0.055,
          fineDetail * sideSeen(s)
        );
    } else if (kind === 'bear') {
      onHead(0.73, 0.045, 0, 0.82, 0.01, 0, 0.85, -0.08, 0, 0.14, dark, dark, 2, 0.15, 0.05, midDetail);
      for (let s = -1; s <= 1; s += 2)
        onHead(
          0.81, -0.19, s * 0.03, 0.7, -0.19, s * 0.12, 0.5, -0.15, s * 0.17, 0.024, line, line, 2, 0.3, 0.055,
          fineDetail * sideSeen(s) * 0.8
        );
      /* the pale moon on the breast of an Asian black bear */
      if (def.latin === 'Ursus thibetanus') {
        const moon = shade([0.78, 0.74, 0.64], 1);
        for (let s = -1; s <= 1; s += 2) {
          onTube(trunk, 6.75, PI - s * 0.08, 0);
          onTube(trunk, 7, PI - s * 0.42, 3);
          onTube(trunk, 7.3, PI - s * 0.8, 6);
          mark(
            spot[0], spot[1], spot[2], spot[3], spot[4], spot[5], spot[6], spot[7], spot[8], 0.05, moon, moon, 1, 0.3,
            0.05, midDetail * smooth(0.25, 0.6, eyeAlong)
          );
        }
      }
    } else if (kind === 'ox' || kind === 'eland') {
      onHead(0.93, 0.03, 0, 1, -0.05, 0, 1.01, -0.14, 0, kind === 'ox' ? 0.17 : 0.11, dark, dark, 2, 0.15, 0.045,
      midDetail);
      if (kind === 'eland') {
        /* the dark tuft on the brow, down to between the eyes */
        const tuft = shade([0.2, 0.12, 0.075], 1);
        onHead(0.04, 0.23, 0, 0.18, 0.21, 0, 0.42, 0.14, 0, 0.13, tuft, tuft, 2, 0.35, 0.036, midDetail);
      }
    } else if (kind === 'pig') {
      const disc = shade(times(coat, 0.62), 1.05);
      onHead(
        1.02, -0.02, 0, 1.045, -0.12, 0, 1.02, -0.22, 0, lerp(0.07, 0.19, front), disc, disc, 0, 0.12, 0.05, midDetail
      );
    }
    if (deer) {
      const {chin, brow, pad} = build.look,
        nose = kind === 'roe' ? 0.92 : 0.965;
      if (brow) {
        const dark1 = shade(mix3(coat, brow, 0.6), 1);
        onHead(0.12, 0.22, 0, 0.36, 0.16, 0, 0.66, 0.075, 0, 0.12, dark1, dark1, 2, 0.35, 0.034, midDetail);
      }
      if (chin) {
        const pale = shade(chin, 0.84);
        ink(403);
        onHead(
          nose - 0.4, -0.185, 0, nose - 0.16, -0.17, 0, nose + 0.01, -0.13, 0, 0.09, pale, pale, 2, 0.25, 0.036,
          midDetail
        );
      }
      ink(404);
      onHead(
        nose - 0.03, 0.005, 0, nose + 0.035, -0.04, 0, nose + 0.05, -0.1, 0, 0.05 + 0.2 * pad, dark, dark, 2, 0.15,
        0.045, midDetail
      );
    }
    if (kind !== 'cat' && kind !== 'bear' && fineDetail > 0) {
      /* the line of the lips; a hippopotamus has a long one, that turns up at its end */
      const [x0, y0, x1, y1, x2, y2] = {
        hippo: [1.02, -0.24, 0.72, -0.27, 0.36, -0.12], capybara: [0.95, -0.21, 0.83, -0.24, 0.66, -0.2], ox: [0.97, -0.17, 0.84, -0.17, 0.68, -0.15],
        eland: [0.98, -0.14, 0.86, -0.14, 0.7, -0.12], pig: [0.98, -0.2, 0.76, -0.2, 0.5, -0.16],
        camel: [1.02, -0.13, 0.86, -0.15, 0.62, -0.1], horse: [0.98, -0.13, 0.87, -0.145, 0.72, -0.13], moose: [1.01,
          -0.24, 0.86, -0.215, 0.64, -0.15],
        deer: [0.97, -0.13, 0.86, -0.135, 0.7, -0.12], roe: [0.93, -0.145, 0.82, -0.15, 0.66, -0.13],
        caribou: [0.98, -0.15, 0.86, -0.155, 0.7, -0.14]
      }[kind];
      for (let s = -1; s <= 1; s += 2) {
        const out = tubes.broad[4] * 0.92;
        ink(410 + s);
        onHead(
          x0, y0, s * out * 0.8, x1, y1, s * out, x2, y2, s * out, kind === 'hippo' ? 0.03 : 0.02, line, line, 2,
          0.3, 0.055, fineDetail * sideSeen(s) * 0.8
        );
      }
    }
  }
}
