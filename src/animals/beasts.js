// The four-legged animals: how each kind is built, how it walks, and how it is painted.
// A kind is built on one of a few frames (a deer, a horse, a bison, a cat, a dog, a bear ...): where its back and its
// belly run, how
// its neck and head are set on, how thick its legs are. Its legs are chains of bones that fold at the joints, and its
// feet stand on
// the ground: a foot that is down stays where it was put, and the body travels on over it until that leg's turn comes
// to step.
// The paint follows the masses of the animal, as a painter blocks one in: a barrel, a haunch and a shoulder on each
// side, a neck, a
// head, legs in two parts; what only shows from near by comes on top of that, the larger the animal stands on the
// picture.
import {TAU, lerp, smooth, times, mix3} from '../world/world.js';
import {put} from '../paint/brush.js';
import {heightAt, lit, SUNH, cam, W} from '../paint/paint.js';
import {hide} from './hides.js';
import {elephant} from './elephants.js';
import {heavy} from './heavies.js';
import {rooTall} from './kangaroos.js';
import {lemurTall} from './lemurs.js';
import {liftOf, drift, easeOf, carried, carriedSide, carriedDrop, swishOf} from './supple.js';

const random = Math.random,
  PI = Math.PI,
  clamp = (x, low, high) => (x < low ? low : x > high ? high : x),
  FULL_LIGHT = [1, 1, 1];
const capped = colour => {
  const brightest = Math.max(colour[0], colour[1], colour[2]);
  if (brightest > 1.2) {
    const shrink = 1.2 / brightest;
    colour[0] *= shrink;
    colour[1] *= shrink;
    colour[2] *= shrink;
  }
  return colour;
};

/* THE FRAMES. All in shares of the height at the shoulder (for a kind with a hump: the top of the hump). croup: how
   high the rump is; dip: how far the back sags between; tuck: how deep the flank is, as a share of the chest; flare:
   how broad the neck comes out of the shoulders, as a share of the chest (0: it is as broad as that by itself); nbf,
   nbu: where the neck leaves the body (along the body, up); face: which way the face points when the head is up, graze:
   when it is down; hdd: how deep the head is at the brow, as a share of its length; mz: a blunt muzzle, as a share of
   that depth; nk: how thick the neck is at its base, as a share of the chest, nl: how long (times the kind's own), up:
   how steeply it is carried; arm, gask, can: the width of the forearm, the gaskin and the cannon; fh: how high the
   fetlock stands; lat: how far from the middle the feet stand; lift: how high a foot is lifted; pace: how fast it walks
   (times 1.15 times the root of its height, in m/s: the pace the real one walks at when it goes somewhere, a bison 1.5
   m/s, an elephant 1.3, a wolf 1.3), turn: how fast it turns (rad/s); ear: how long its ears are, earup: they stand up;
   hs: a larger head than the kind's own number says; hq, sq: how heavy the haunch and the shoulder are; col: how far
   its legs are columns, straight under it (an elephant's), not folded (a deer's); swn, swt, swf: one that swims: how
   steeply it holds its neck, how far its forehand rides up, and where its face points (a wildebeest: head clear of the
   water, rump awash); str: how long its stride is at a walk, sw: for how much of it a foot is carried; head: a head of
   its own (HEAD below), in place of the one every build has; rump: how far the back falls away to the tail (a hare's
   round rump); wt: how high its shoulders are
   when they are not as high as it is said to stand (a hare crouches: 1 is when it sits up); th, sh, hft: a hind leg
   that stands on the whole of its foot (a hare's, a monkey's, a marmot's): how long thigh, shank and foot are, hipf,
   hipd: where the hip lies (along the body; under the croup), hfo: how far before the hip the ball of the foot
   stands; fj: the joints of a fore leg of its own (bones); ord: the order its feet go in when that is not a walk's (a
   hare: both hind feet, then the fore feet), hop: how far it rocks with that; sit: it sits up where it rests (how
   often), sita: how far its trunk turns up about its hips, sitb, sitd: how far its hips go back and down, sitn: how
   much of the turn its neck takes back, sitv: how fast; hand: where its fore feet go meanwhile (knee: onto its knees,
   hang: before its chest at hgf, hgu from the shoulder; else they stay on the ground);
   furleg: its legs are thick with fur and taper into a broad paw (furLeg);
   wd: how broad its trunk is, as a share of how deep it is; hmp: how much of its hump stands out over the line of its
   back; upfore: it gets up fore legs first, as a dog or a horse does, not rump first as a cow;
   hide: its body, legs, mane and tail are painted by hides.js, in the shape of that name (a zebra, a tiger, a cheetah), an
   elephant's by elephants.js, that of the hippopotamus, the lion, the buffalo, the eland, the swine, the bears, the
   moose, the horses and the deer (heavy), and their heads, by heavies.js */
const BASE_FRAME = {
  croup: 1.02,
  dip: 0.04,
  tuck: 0.78,
  flare: 0.74,
  nbf: 0.4,
  nbu: 0.8,
  face: -0.55,
  graze: -1.35,
  hdd: 0.5,
  mz: 0,
  nk: 0.62,
  nl: 1.3,
  up: 0.95,
  arm: 0.13,
  gask: 0.17,
  can: 0.05,
  fh: 0.07,
  lat: 0.085,
  lift: 0.075,
  pace: 1.05,
  turn: 0.8,
  tail: 'flag',
  ear: 1,
  earup: 1,
  hq: 1,
  sq: 1,
  foot: 'hoof',
  str: 0.9,
  sw: 0.27,
  sitn: 0,
  wd: 0.58,
  hmp: 0.45,
  /* where along the back the hump stands, and half how long it is */
  hpx: 0.2,
  hpw: 0.3,
  upfore: 0,
  /* what only some builds have, named here too: every frame then has the same make-up, and the painter reads one as
     fast as another (step 27: the crossing cost 1 ms more a frame in Firefox without it) */
  dk: 0,
  hs: 0,
  stf: 0,
  hk: 0,
  col: 0,
  swn: 0,
  swt: 0,
  swf: 0,
  wt: 0,
  rump: 0.06,
  head: '',
  hide: '',
  look: null,
  furleg: 0,
  th: 0,
  sh: 0,
  hft: 0,
  hipf: 0,
  hipd: 0,
  hfo: 0,
  fj: null,
  ffx: null,
  fhi: 0,
  ord: null,
  hop: 0,
  sit: 0,
  sita: 0,
  sitb: 0,
  sitd: 0,
  sitv: 0,
  hand: '',
  hgf: 0,
  hgu: 0,
  lied: 0
};
/* THE FACES OF THE HOOFED ANIMALS, by genus (hoofed, in HEAD below, paints them; those of the deer are painted by
   heavies.js, which takes the colours and the pad from here). In head depths: skull, nose: how
   deep the head is at the cheek and at the muzzle; broad, snout: how broad it is there, seen from before; droop: how far
   the nose falls below the line of the face; pad: how large the bare dark nose is (0: a horse has nostrils only). Then
   the colours, null where that part has the colour of the head: muz the end of the muzzle, chin under it, ring round the
   eye, band from the eye to the nose, brow from between the eyes down the bridge */
const BASE_LOOK = {
  skull: 1, nose: 0.54, broad: 0.84, snout: 0.5, droop: 0, pad: 0.3, muz: null, chin: null, ring: null, band: null,
  brow: null, hers: null
};
const LOOKS = {
  Cervus: {muz: [0.15, 0.1, 0.07], chin: [0.5, 0.42, 0.32], ring: [0.44, 0.32, 0.2]},
  Dama: {chin: [0.66, 0.58, 0.46], ring: [0.62, 0.5, 0.36]},
  Axis: {muz: [0.13, 0.08, 0.055], chin: [0.8, 0.75, 0.66], brow: [0.2, 0.11, 0.06]},
  Rangifer: {nose: 0.6, snout: 0.6, pad: 0.14, muz: [0.46, 0.42, 0.37], brow: [0.12, 0.095, 0.075]},
  Capreolus: {skull: 1.02, nose: 0.5, pad: 0.36, muz: [0.12, 0.08, 0.055], chin: [0.8, 0.75, 0.66]},
  Odocoileus: {
    pad: 0.34, muz: [0.4, 0.33, 0.26], chin: [0.84, 0.8, 0.72], ring: [0.62, 0.54, 0.44], brow: [0.15, 0.1, 0.07]
  },
  Blastocerus: {nose: 0.52, pad: 0.36, muz: [0.05, 0.04, 0.035], chin: [0.86, 0.8, 0.7], ring: [0.86, 0.76, 0.6]},
  Eudorcas: {
    skull: 0.96, nose: 0.46, snout: 0.4, pad: 0.24, chin: [0.86, 0.8, 0.7], ring: [0.86, 0.8, 0.7],
    band: [0.07, 0.05, 0.04], brow: [0.42, 0.2, 0.09]
  },
  Aepyceros: {skull: 0.94, nose: 0.46, snout: 0.4, pad: 0.24, chin: [0.84, 0.76, 0.62], ring: [0.84, 0.76, 0.62]},
  Oryx: {
    skull: 1, nose: 0.56, broad: 0.76, snout: 0.48, pad: 0.22, muz: [0.9, 0.88, 0.84], chin: [0.9, 0.88, 0.84],
    band: [0.05, 0.045, 0.045], brow: [0.05, 0.045, 0.045]
  },
  Antidorcas: {
    skull: 0.95, nose: 0.46, snout: 0.4, pad: 0.18, muz: [0.92, 0.9, 0.86], chin: [0.92, 0.9, 0.86],
    ring: [0.92, 0.9, 0.86],
    band: [0.24, 0.11, 0.05], brow: [0.86, 0.82, 0.76]
  },
  Saiga: {skull: 0.98, broad: 0.8, snout: 0.62, chin: [0.88, 0.83, 0.74], ring: [0.86, 0.78, 0.64]},
  /* a buck's face is black but for its lips, and swollen before the eyes; a doe's is as pale as her neck (hers) */
  Pantholops: {
    skull: 0.98, nose: 0.62, snout: 0.54, pad: 0.2, chin: [0.8, 0.75, 0.68], muz: [0.075, 0.06, 0.055], band: [0.06, 0.05, 0.045],
    brow: [0.075, 0.06, 0.055],
    hers: {skull: 0.94, nose: 0.54, snout: 0.48, pad: 0.2, chin: [0.86, 0.82, 0.76], muz: [0.6, 0.52, 0.43], ring: [0.8, 0.74, 0.66]}
  },
  Procapra: {skull: 0.96, nose: 0.48, snout: 0.42, pad: 0.22, chin: [0.84, 0.79, 0.7], muz: [0.7, 0.62, 0.52], ring: [0.76, 0.69, 0.58]},
  Antilocapra: {nose: 0.52, snout: 0.46, muz: [0.12, 0.08, 0.06], chin: [0.88, 0.82, 0.72], brow: [0.15, 0.09, 0.06]},
  Lama: {skull: 0.95, nose: 0.5, broad: 0.76, snout: 0.44, pad: 0.12, muz: [0.17, 0.155, 0.15], brow: [0.2, 0.18, 0.17], chin: [0.6, 0.56, 0.5], ring: [0.5, 0.45, 0.4]},
  Vicugna: {skull: 0.92, nose: 0.44, broad: 0.74, snout: 0.38, pad: 0.12, chin: [0.84, 0.77, 0.66], ring: [0.8, 0.7, 0.55]},
  Ovis: {nose: 0.6, snout: 0.5, pad: 0.12, muz: [0.68, 0.61, 0.52], chin: [0.68, 0.61, 0.52]},
  Capra: {nose: 0.56, snout: 0.46, pad: 0.2, brow: [0.27, 0.19, 0.13]},
  Rupicapra: {nose: 0.54, snout: 0.46, pad: 0.22, chin: [0.74, 0.62, 0.46], band: [0.07, 0.05, 0.04], brow: [0.72, 0.6, 0.44]},
  Capricornis: {broad: 0.9, muz: [0.1, 0.09, 0.09], chin: [0.5, 0.48, 0.46]},
  Bison: {skull: 1, nose: 0.5, broad: 0.86, snout: 0.46, pad: 0.26, muz: [0.035, 0.03, 0.03]},
  Connochaetes: {nose: 0.76, broad: 0.78, snout: 0.72, droop: 0.05, pad: 0.2, muz: [0.035, 0.032, 0.032]}
};
LOOKS.Gazella = {
  skull: 0.95, nose: 0.46, snout: 0.4, pad: 0.22, chin: [0.88, 0.82, 0.72], ring: [0.88, 0.82, 0.72], band: [0.24, 0.13,
    0.07], brow: [0.5, 0.29, 0.15]
};
/* a scimitar oryx has a gemsbok's face without its black: a brown brow and a brown line through the eye */
LOOKS['Oryx dammah'] = {
  ...LOOKS.Oryx, muz: [0.84, 0.79, 0.71], chin: [0.88, 0.84, 0.77], band: [0.36, 0.21, 0.13], brow: [0.36, 0.22, 0.14]
};
LOOKS.Ammotragus = {nose: 0.6, snout: 0.5, pad: 0.12, muz: [0.62, 0.5, 0.36], chin: [0.62, 0.48, 0.32]};
const lookOf = def => {
  const look = {...BASE_LOOK, ...(LOOKS[def.latin] || LOOKS[def.latin.split(' ')[0]])};
  if (look.hers) look.hers = {...BASE_LOOK, ...look.hers};
  return {...look, muz: def.muz || look.muz, ring: def.ring || look.ring};
};

const FRAMES = {
  deer: {head: 'far', hide: 'heavy', up: 0.88, nl: 1.2, nbu: 0.77, dip: 0.025, tuck: 0.84},
  roe: {head: 'far', hide: 'heavy', up: 0.98, nl: 1.16, nbu: 0.77, croup: 1.05, dip: 0.015, tuck: 0.84},
  /* a reindeer carries its head before it, no higher than its back */
  caribou: {head: 'far', hide: 'heavy', up: 0.36, nl: 1.14, nbu: 0.76, croup: 0.99, dip: 0.02, tuck: 0.92, face: -0.62},
  antelope: {
    head: 'hoofed', flare: 0.7, wd: 0.52, str: 1.15, sw: 0.3, pace: 1.15, up: 1.05, arm: 0.11, gask: 0.15, can: 0.042, nk: 0.5, tuck: 0.74},
  /* a gemsbok: heavier than the other antelopes, a straight back, a deep neck, a long black horse's tail */
  oryx: {
    head: 'hoofed', flare: 0.78, wd: 0.56, str: 1.1, sw: 0.29, pace: 1.1, up: 0.8, croup: 1, dip: 0.02, arm: 0.13,
      gask: 0.17, can: 0.045,
    nk: 0.66, tuck: 0.84, tail: 'switch', hdd: 0.47
  },
  /* a saiga: a sheep's barrel on an antelope's thin legs; the neck short and carried level, so that the heavy head hangs
     below the line of the back, at a walk and at a run */
  saiga: {
    head: 'saiga', flare: 0.78, wd: 0.6, str: 1.12, sw: 0.3, pace: 1.12, up: 0.42, nl: 1.05, nbu: 0.74, croup: 1.01, dip: 0.015, arm: 0.105,
    gask: 0.145, can: 0.04, nk: 0.6, tuck: 0.86, face: -0.62, hdd: 0.58, ear: 0.62, tail: 'stub'
  },
  goat: {
    head: 'hoofed', pace: 0.97, up: 0.75, nl: 1.1, croup: 1, dip: 0.01, tuck: 0.92, hdd: 0.55, arm: 0.14, can: 0.055, ear: 0.8, nk: 0.66
  },
  horse: {
    head: 'far', hide: 'heavy', pace: 1.1, up: 0.68, nl: 1.02, croup: 1, dip: 0.05, tuck: 0.9, nbu: 0.83, face: -0.95, hdd: 0.44, mz: 0.62, nk: 0.7,
    arm: 0.15, gask: 0.2, can: 0.06, tail: 'hair', ear: 0.55, upfore: 1
  },
  bison: {
    head: 'hoofed',
    flare: 0,
    up: -0.15, nl: 1, stf: 0.05, hk: 0.45, croup: 0.8, dip: 0, tuck: 0.62, nbu: 0.66, face: -1.15, hdd: 0.78, mz: 0.6,
    nk: 0.95, arm: 0.2, gask: 0.24, can: 0.07, lat: 0.11, tail: 'tuft', ear: 0.5, earup: 0, pace: 0.97, hq: 0.86,
    sq: 1.15, wd: 0.64
  },
  ox: {
    head: 'far', hide: 'heavy', up: 0.15, nl: 1, croup: 0.97, dip: 0.02, tuck: 0.92, nbu: 0.72, face: -0.8, hdd: 0.6, mz: 0.62,
    nk: 0.78, arm: 0.18, gask: 0.2, can: 0.075, lat: 0.11, tail: 'tuft', ear: 1.1, earup: 0, pace: 0.93, wd: 0.68
  },
  /* a yak: the shoulders far over the croup, a broad head hung low before them, short thick legs; its hair hangs from its
     flanks to the knees (heavies.js) */
  yak: {
    head: 'far', hide: 'heavy', up: -0.12, nl: 0.96, croup: 0.84, dip: -0.01, tuck: 0.98, hmp: 0.8, nbu: 0.62, face: -0.98, hdd: 0.6,
    mz: 0.64, nk: 0.92, arm: 0.2, gask: 0.22, can: 0.085, lat: 0.11, tail: 'tuft', ear: 0.7, earup: 0, pace: 0.88, wd: 0.76
  },
  /* a kiang: a wild ass, large in the head, straight in the back */
  kiang: {
    head: 'far', hide: 'heavy', pace: 1.1, up: 0.62, nl: 1, croup: 1.01, dip: 0.03, tuck: 0.93, nbu: 0.82, face: -0.9, hdd: 0.47, mz: 0.62, nk: 0.7,
    arm: 0.15, gask: 0.2, can: 0.06, tail: 'hair', ear: 0.8, upfore: 1
  },
  /* an eland: an antelope with the body of an ox; it carries its head over its back */
  eland: {
    head: 'far', hide: 'heavy', up: 0.62, nl: 1.12, croup: 0.98, dip: 0.02, tuck: 0.9, nbu: 0.74, face: -0.72, hdd: 0.5, mz: 0.62,
    nk: 0.7, arm: 0.16, gask: 0.19, can: 0.066, lat: 0.1, tail: 'tuft', ear: 1.1, earup: 0, pace: 0.93, wd: 0.62
  },
  gnu: {
    head: 'hoofed',
    flare: 0,
    pace: 1.12, up: 0.2, nl: 1.05, croup: 0.8, dip: 0, tuck: 0.66, nbu: 0.72, face: -1.02, hdd: 0.46, mz: 0.66,
    nk: 0.68, arm: 0.12, gask: 0.15, can: 0.045, tail: 'switch', earup: 0, ear: 0.7, hq: 0.8, sq: 1.15, swn: 1.3,
    swt: 0.13, swf: -0.6
  },
  muskox: {
    flare: 0,
    wd: 0.84, hmp: 0.85, up: -0.1, nl: 1, croup: 0.83, dip: 0, tuck: 1, nbf: 0.43, nbu: 0.6, face: -0.72, hdd: 0.8, mz: 0.62, nk: 1,
    arm: 0.24, gask: 0.24, can: 0.11, lat: 0.11, tail: 'none', ear: 0.4, earup: 0, pace: 0.84, head: 'muskox'
  },
  moose: {
    head: 'far', hide: 'heavy', pace: 0.95, dk: 0.88, up: 0.28, nl: 1.2, croup: 0.93, dip: 0.02, tuck: 0.8, nbu: 0.74, face: -0.75, hdd: 0.5, mz: 0.85,
    nk: 0.6, arm: 0.13, gask: 0.17, can: 0.06, ear: 1.1
  },
  elephant: {
    flare: 0,
    up: 0.25, nl: 1, croup: 0.93, dip: 0.035, tuck: 1, nbu: 0.86, face: -1.3, hdd: 0.8, nk: 1, arm: 0.25, gask: 0.27,
    can: 0.17, fh: 0.05, lat: 0.13, lift: 0.05, tail: 'none', pace: 0.63, turn: 0.45, foot: 'pad',
    dk: 0.86, col: 0.9, wd: 0.76, upfore: 1, head: 'elephant', hide: 'elephant'
  },
  /* a zebra: a pony's build, but a round belly, a short thick neck and a mane that stands up */
  zebra: {
    pace: 1.1, up: 0.8, nl: 1.12, croup: 1, dip: 0.045, tuck: 0.94, nbu: 0.8, face: -0.95, hdd: 0.46, mz: 0.62, nk: 0.55,
    arm: 0.15, gask: 0.2, can: 0.056, tail: 'tuft', ear: 0.7, head: 'zebra', hide: 'zebra', upfore: 1
  },
  cat: {
    pace: 1, up: 0.3, nl: 0.85, hs: 1.2, croup: 0.98, dip: 0.03, tuck: 0.74, face: -0.25, hdd: 0.8, mz: 0.56, nk: 0.72,
    arm: 0.17, gask: 0.2, can: 0.1, fh: 0.05, lift: 0.06, tail: 'long', ear: 0.6, foot: 'paw', head: 'far', hide: 'heavy',
    str: 1.08, sw: 0.33, wd: 0.6, upfore: 1
  },
  /* a tiger: long and heavy, a deep neck, thick fore legs */
  tiger: {
    pace: 1, up: 0.3, nl: 0.95, hs: 1.3, croup: 0.95, dip: 0.06, tuck: 0.8, nbu: 0.78, face: -0.25, hdd: 0.8, mz: 0.56,
    nk: 0.6, arm: 0.19, gask: 0.22, can: 0.105, fh: 0.05, lift: 0.06, tail: 'long', ear: 0.6, foot: 'paw', head: 'cat',
    hide: 'tiger', str: 1.08, sw: 0.33, upfore: 1
  },
  /* a lynx: long legs under a short shallow body, the rump higher than the shoulders, large paws, a bobbed tail; a
     bobcat: the same cat nearer to the ground, deeper in the body, its legs and its paws thinner; a cheetah: a deep
     chest and a waist drawn up, thin legs, a small head */
  lynx: {
    flare: 0,
    pace: 1, up: 0.55, nl: 0.76, hs: 1.08, dk: 0.9, croup: 1.08, dip: 0.02, tuck: 0.84, nbu: 0.84, face: -0.25,
    hdd: 0.88, mz: 0.5, nk: 0.9, arm: 0.2, gask: 0.25, can: 0.128, fh: 0.055, lat: 0.1, lift: 0.06, tail: 'bob',
    ear: 0.6, foot: 'paw', head: 'cat', hq: 1.1, str: 1.05, sw: 0.33, furleg: 1.15, wd: 0.7,
    upfore: 1
  },
  bobcat: {
    flare: 0,
    pace: 1, up: 0.5, nl: 0.76, hs: 1, dk: 1.06, croup: 1.04, dip: 0.03, tuck: 0.8, nbu: 0.82, face: -0.25, hdd: 0.84,
    mz: 0.5, nk: 0.74, arm: 0.165, gask: 0.215, can: 0.095, fh: 0.05, lat: 0.09, lift: 0.06, tail: 'bob', ear: 0.6,
    foot: 'paw', head: 'cat', hq: 1.05, str: 1.05, sw: 0.33, furleg: 1, wd: 0.66, upfore: 1
  },
  cheetah: {
    pace: 1, up: 0.45, nl: 0.95, croup: 0.98, dip: 0.045, tuck: 0.56, nbu: 0.84, face: -0.25, hdd: 0.86, mz: 0.5,
    nk: 0.56, arm: 0.12, gask: 0.165, can: 0.065, fh: 0.05, lat: 0.075, lift: 0.06, tail: 'long', ear: 0.45,
    foot: 'paw', head: 'cat', hide: 'cheetah', hq: 0.9, sq: 0.9, str: 1.07, sw: 0.33, upfore: 1
  },
  dog: {
    flare: 0.92,
    dk: 1.12,
    pace: 1.3, up: 0.6, nl: 0.78, croup: 0.97, dip: 0.02, tuck: 0.66, nbu: 0.8, face: -0.2, hdd: 0.6, mz: 0.45,
    nk: 0.86, arm: 0.12, gask: 0.16, can: 0.07, fh: 0.05, tail: 'brush', ear: 0.9, foot: 'paw', head: 'dog',
    str: 1.27, sw: 0.34, wd: 0.64, upfore: 1
  },
  /* a fox no larger than a cat: short legs under a deep coat, grey, with rust on its neck, its ears and its legs */
  /* a bat-eared fox: low on dark legs, a small round head with a short fine muzzle, and ears as long as its face */
  batear: {
    pace: 1.3, up: 0.55, nl: 0.72, croup: 1, dip: -0.01, tuck: 0.78, nbu: 0.8, face: -0.34, hdd: 0.74, mz: 0.4,
    nk: 0.8, arm: 0.12, gask: 0.16, can: 0.07, fh: 0.05, tail: 'brush', ear: 0.9, foot: 'paw', head: 'dog', dk: 1.15,
    flare: 0.9, str: 1.2, sw: 0.34, wd: 0.7, upfore: 1
  },
  islandfox: {
    pace: 1.2, up: 0.6, nl: 0.75, croup: 0.98, dip: 0.02, tuck: 0.74, nbu: 0.8, face: -0.2, hdd: 0.66, mz: 0.42,
    nk: 0.82, arm: 0.14, gask: 0.18, can: 0.085, fh: 0.05, tail: 'brush', ear: 0.85, foot: 'paw', head: 'dog', dk: 1.2,
    flare: 0.9, furleg: 0.95, str: 1.25, sw: 0.34, wd: 0.7, upfore: 1
  },
  hyena: {
    pace: 1.17, up: 0.55, nl: 1.1, croup: 0.8, dip: 0, tuck: 0.7, nbu: 0.8, face: -0.3, hdd: 0.7, mz: 0.6, nk: 0.92,
    arm: 0.14, gask: 0.16, can: 0.08, fh: 0.05, tail: 'tuft', ear: 0.6, foot: 'paw', head: 'dog',
    str: 1.2, sw: 0.32, wd: 0.64, upfore: 1
  },
  bear: {
    flare: 0,
    up: 0.1, nl: 1, croup: 0.98, dip: -0.02, tuck: 0.95, nbu: 0.74, face: -0.35, hdd: 0.75, mz: 0.55, nk: 0.9,
    arm: 0.27, gask: 0.28, can: 0.16, fh: 0.04, lat: 0.1, lift: 0.05, tail: 'none', ear: 0.5, pace: 1.02, foot: 'pad',
    col: 0.35, head: 'far', hide: 'heavy', wd: 0.82, upfore: 1
  },
  pig: {
    flare: 0,
    pace: 1.08, up: -0.1, nl: 1, croup: 0.95, dip: -0.02, tuck: 1, nbu: 0.66, face: -0.6, hdd: 0.62, mz: 0.5, nk: 0.9,
    arm: 0.17, gask: 0.2, can: 0.08, tail: 'none', ear: 0.8, head: 'far', hide: 'heavy', wd: 0.62,
    upfore: 1
  },
  hippo: {
    flare: 0,
    up: 0.06, nl: 1, croup: 0.98, dip: -0.02, tuck: 1.02, nbu: 0.7, face: -0.34, hdd: 0.85, mz: 1, nk: 1, arm: 0.28,
    gask: 0.28, can: 0.2, fh: 0.04, lat: 0.13, lift: 0.04, tail: 'none', ear: 0.4, pace: 0.71, turn: 0.45,
    foot: 'pad', col: 0.7, wd: 0.95, upfore: 1, head: 'far', hide: 'heavy'
  },
  /* a capybara: a barrel on short legs, its rump round and without a tail, hardly a neck, the head carried level */
  capybara: {
    flare: 0,
    up: 0.34, nl: 0.95, croup: 1, dip: -0.06, rump: 0.16, tuck: 1.02, nbu: 0.7, face: -0.2, hdd: 0.6, mz: 0.9, nk: 0.95, arm: 0.2,
    gask: 0.22, can: 0.1, fh: 0.05, lat: 0.11, lift: 0.05, tail: 'none', ear: 0.35, pace: 1.05, turn: 0.7, foot: 'paw', col: 0.6,
    wd: 0.86, upfore: 1, head: 'far', hide: 'heavy'
  },
  /* a hare: a back arched over long hind legs that are folded under it, a round rump, short fore legs, long ears. It
     hops: both hind feet, then the fore feet */
  hare: {
    pace: 1.1,
    up: 0.7,
    nl: 1,
    wt: 0.8,
    croup: 0.95,
    dip: -0.1,
    rump: 0.36,
    flare: 0,
    tuck: 1.05,
    nbf: 0.38,
    nbu: 0.62,
    face: -0.3,
    graze: -0.95,
    hdd: 0.7,
    mz: 0.62,
    nk: 0.9,
    wd: 0.8,
    upfore: 1,
    arm: 0.15,
    gask: 0.16,
    can: 0.1,
    fh: 0.04,
    lat: 0.09,
    lift: 0.1,
    tail: 'scut',
    foot: 'paw',
    head: 'hare',
    hq: 1.25,
    sq: 0.75,
    th: 0.42,
    sh: 0.44,
    hft: 0.42,
    hipf: -0.3,
    hipd: 0.28,
    hfo: 0.33,
    fj: (lengthShare, chestBottom, witherHeight, fetlockHeight) => [
      [0.22 * lengthShare, 0.92 * witherHeight], [0.39 * lengthShare, chestBottom + 0.2],
      [0.19 * lengthShare, chestBottom + 0.02], [0.3 * lengthShare, fetlockHeight + 0.06],
      [0.3 * lengthShare, fetlockHeight]
    ],
    ffx: [0, 0.2, 0.5, -0.6],
    str: 1.3,
    sw: 0.5,
    ord: [0, 0.5, 0.04, 0.58],
    hop: 0.11,
    sit: 0.5,
    sita: 0.38,
    sitb: 0,
    sitd: 0,
    sitn: 0.2,
    sitv: 2.2
  },
  /* a marmot: low, long and stout on short legs, a blunt head, a short bushy tail; it sits bolt upright on its haunches
     to look about, its fore paws before its chest */
  marmot: {
    flare: 0,
    pace: 0.95, up: 0.3, nl: 1, croup: 1, dip: -0.07, rump: 0.3, tuck: 1, nbf: 0.43, nbu: 0.62, face: -0.12, hdd: 0.82,
    mz: 0.72, nk: 0.62, arm: 0.2, gask: 0.2, can: 0.13, fh: 0.05, lat: 0.12, lift: 0.08, tail: 'bush', ear: 0.3,
    foot: 'paw', head: 'marmot', hq: 1.05, sq: 0.9, th: 0.34, sh: 0.34, hft: 0.36, hipf: -0.3, hipd: 0.36, hfo: 0.24,
    fhi: 3.4, str: 1, sit: 0.7, sita: 1.25, sitb: 0, sitd: 0.2, sitn: 0.75, sitv: 2.2, hand: 'hang', hgf: -0.02,
    hgu: -0.84, wd: 0.94, upfore: 1
  },
  /* a pika: an egg of fur on feet that hardly show, a round head without a neck, round ears, no tail */
  pika: {
    flare: 0,
    pace: 1.1, up: 0.5, nl: 0.7, croup: 0.98, dip: -0.16, rump: 0.4, tuck: 1, nbf: 0.4, nbu: 0.6, face: -0.2, hdd: 0.86,
    mz: 0.6, nk: 0.9, arm: 0.2, gask: 0.2, can: 0.13, fh: 0.05, lat: 0.12, lift: 0.1, tail: 'none', ear: 1,
    foot: 'paw', head: 'marmot', hq: 1.05, sq: 0.9, th: 0.34, sh: 0.34, hft: 0.36, hipf: -0.3, hipd: 0.36, hfo: 0.24,
    fhi: 3.4, str: 1, sit: 0.5, sita: 0.6, sitb: 0, sitd: 0.1, sitn: 0.35, sitv: 2.2, wd: 1, upfore: 1
  },
  /* a raccoon dog: short legs under a long coat, a back a little arched, a short muzzle, a short bushy tail that hangs
   */
  tanuki: {
    flare: 0,
    pace: 1, up: 0.3, nl: 0.9, croup: 1, dip: -0.04, rump: 0.12, tuck: 1, nbf: 0.42, nbu: 0.74, face: -0.3, hdd: 0.76,
    mz: 0.5, nk: 0.95, arm: 0.19, gask: 0.22, can: 0.11, fh: 0.05, lat: 0.1, lift: 0.07, tail: 'bush', ear: 0.5,
    foot: 'paw', head: 'tanuki', hq: 1.05, str: 1.05, wd: 0.86, upfore: 1
  },
  /* a monkey: arms as long as its legs, both long and straight under a short body, the feet set down whole; a round
     head with a bare face. It goes hind foot, then the fore foot of the other side, and sits where it rests, hands on
     its knees. A baboon: the shoulders higher than the rump, a long muzzle like a dog's, the tail up from its root and
     then down */
  monkey: {
    flare: 0,
    pace: 1,
    up: 0.5,
    nl: 1,
    croup: 0.97,
    dip: -0.01,
    tuck: 0.86,
    nbf: 0.42,
    nbu: 0.82,
    face: -0.3,
    hdd: 0.95,
    mz: 0.5,
    nk: 0.8,
    arm: 0.14,
    gask: 0.16,
    can: 0.085,
    fh: 0.04,
    lat: 0.08,
    lift: 0.07,
    tail: 'ape',
    ear: 0.4,
    foot: 'paw',
    head: 'ape',
    hs: 1.1,
    wd: 0.72,
    upfore: 1,
    hq: 0.8,
    sq: 0.62,
    th: 0.4,
    sh: 0.41,
    hft: 0.2,
    hipf: -0.33,
    hipd: 0.16,
    hfo: 0.2,
    fj: (lengthShare, chestBottom, witherHeight, fetlockHeight) => [
      [0.25 * lengthShare, 0.92 * witherHeight], [0.39 * lengthShare, chestBottom + 0.16],
      [0.26 * lengthShare, fetlockHeight + (chestBottom + 0.1 - fetlockHeight) * 0.52],
      [0.3 * lengthShare, fetlockHeight + 0.05], [0.3 * lengthShare, fetlockHeight]
    ],
    ffx: [0, 0.2, 0.5, -0.5],
    fhi: 3.2,
    str: 1.05,
    sw: 0.33,
    ord: [0, 0.75, 0.5, 0.25],
    sit: 0.85,
    sita: 0.95,
    sitb: 0.4,
    sitd: 0.5,
    sitn: 0.45,
    sitv: 2,
    hand: 'knee',
    hgf: 0.05,
    hgu: 0.04
  },
  baboon: {
    flare: 0,
    pace: 1.12,
    up: 0.3,
    nl: 1,
    hs: 1.15,
    croup: 0.87,
    dip: 0,
    tuck: 0.8,
    nbf: 0.42,
    nbu: 0.84,
    face: -0.4,
    hdd: 0.7,
    mz: 0.5,
    nk: 0.8,
    arm: 0.125,
    gask: 0.145,
    can: 0.08,
    fh: 0.04,
    lat: 0.085,
    lift: 0.07,
    tail: 'ape',
    ear: 0.4,
    foot: 'paw',
    head: 'ape',
    wd: 0.66,
    upfore: 1,
    hq: 0.8,
    sq: 0.75,
    th: 0.37,
    sh: 0.38,
    hft: 0.21,
    hipf: -0.33,
    hipd: 0.14,
    hfo: 0.2,
    fj: (lengthShare, chestBottom, witherHeight, fetlockHeight) => [
      [0.25 * lengthShare, 0.92 * witherHeight], [0.39 * lengthShare, chestBottom + 0.16],
      [0.26 * lengthShare, fetlockHeight + (chestBottom + 0.1 - fetlockHeight) * 0.52],
      [0.3 * lengthShare, fetlockHeight + 0.05], [0.3 * lengthShare, fetlockHeight]
    ],
    ffx: [0, 0.2, 0.5, -0.5],
    fhi: 3.2,
    str: 1.15,
    sw: 0.35,
    ord: [0, 0.75, 0.5, 0.25],
    sit: 0.8,
    sita: 0.9,
    sitb: 0.36,
    sitd: 0.42,
    sitn: 0.45,
    sitv: 2,
    hand: 'knee',
    hgf: 0.05,
    hgu: 0.04
  }
};
/* which frame a kind is built on, by its genus */
/* a vicuña: the slimmest of the camels. A light level body on long thin legs, a neck as long as its legs that stands
   nearly upright, thin as a pipe, and on it a small wedge of a head with long ears */
FRAMES.vicuna = {
  head: 'hoofed', flare: 0.5, wd: 0.54, str: 1.1, sw: 0.3, pace: 1.1, up: 1.24, nl: 1.24, nk: 0.44, nbf: 0.42, nbu: 0.76, croup: 1, dip: 0.015,
  rump: 0.1, tuck: 0.72, face: -0.3, graze: -1.25, hdd: 0.5, arm: 0.115, gask: 0.165, can: 0.042, ear: 1.05, tail: 'flag'
};
/* a guanaco: the same build a size larger and stouter, the neck thicker, held a little forward, and longer in the face */
FRAMES.guanaco = {
  ...FRAMES.vicuna, wd: 0.6, str: 1.15, pace: 1.2, up: 1.16, nl: 1.18, nk: 0.55, nbf: 0.42, nbu: 0.74, dip: 0.02, rump: 0.08, tuck: 0.78, face: -0.24,
  hdd: 0.52, arm: 0.13, gask: 0.18, can: 0.047, ear: 1
};
/* a viscacha: the round back and the long hind feet of a hare, a blunter head with shorter ears, and a marmot's way of
   sitting upright, on its rock, with its long tail curled behind it */
const {sit, sita, sitb, sitd, sitn, sitv, hand} = FRAMES.marmot;
FRAMES.viscacha = {
  ...FRAMES.hare, sit, sita, sitb, sitd, sitn, sitv, hand, hgf: 0.02, hgu: -0.4, tail: 'curl', wd: 0.9, mz: 0.68, hdd: 0.76, nk: 1.1, can: 0.12,
  dip: -0.13
};
/* a dromedary: the hump is the highest of it, in the middle of the back; the neck is set on low and carried half up, the
   face nearly level; it paces: both legs of a side go forward nearly together */
FRAMES.camel = {
  head: 'far', hide: 'heavy', pace: 0.86, turn: 0.5, up: 0.74, nl: 1, nk: 0.5, nbf: 0.42, nbu: 0.665, croup: 0.83, dip: 0, rump: 0.1,
  tuck: 0.5, hmp: 1, hpx: -0.05, hpw: 0.28, face: -0.24, graze: -1.2, hdd: 0.42, mz: 0.7, wd: 0.42, arm: 0.075,
    gask: 0.09, can: 0.045, fh: 0.05,
  lat: 0.068, lift: 0.06, str: 1.0, sw: 0.32, ord: [0, 0.12, 0.5, 0.62], tail: 'tuft', ear: 0.5, foot: 'paw', hq: 0.8, sq: 0.8
};
const FRAME_OF_GENUS = {
  Camelus: 'camel', Gazella: 'antelope', Ammotragus: 'goat',
  Bison: 'bison', Ovibos: 'muskox', Syncerus: 'ox', Taurotragus: 'eland', Connochaetes: 'gnu', Alces: 'moose',
  Equus: 'horse', Capreolus: 'roe', Rangifer: 'caribou', Loxodonta: 'elephant', Eudorcas: 'antelope', Aepyceros: 'antelope',
  Antilocapra: 'antelope', Ovis: 'goat', Capra: 'goat', Rupicapra: 'goat', Capricornis: 'goat', Ursus: 'bear',
  Vulpes: 'dog', Urocyon: 'islandfox', Canis: 'dog', Lupulella: 'dog', Nyctereutes: 'tanuki',
  Crocuta: 'hyena', Lynx: 'lynx', Panthera: 'cat', Acinonyx: 'cheetah', Sus: 'pig',
  Phacochoerus: 'pig', Dicotyles: 'pig', Hippopotamus: 'hippo', Hydrochoerus: 'capybara', Lepus: 'hare',
  Marmota: 'marmot', Papio: 'baboon', Macaca: 'monkey', Oryctolagus: 'hare', Sylvilagus: 'hare',
  Bos: 'yak', Pantholops: 'antelope', Procapra: 'antelope', Ochotona: 'pika',
  Cynomys: 'marmot', Madoqua: 'antelope', Vicugna: 'vicuna', Lama: 'guanaco', Hippocamelus: 'deer', Lagidium: 'viscacha', Lycalopex: 'dog', Oryx: 'oryx', Antidorcas: 'antelope',
  Otocyon: 'batear', Saiga: 'saiga',
  /* of the rain forest of Borneo (borneo.js) */
  Elephas: 'elephant'
};

/* a leg as a chain of bones, from where they lie when the animal stands (joints: along the body and up). Each
   bone keeps its angle to the line from the first joint to the last; flex is what the joints do besides when the foot
   is carried forward */
function bones(joints, flex, maxBend) {
  const boneCount = joints.length - 1,
    axisAngle = Math.atan2(joints[boneCount][1] - joints[0][1], joints[boneCount][0] - joints[0][0]),
    lengths = [],
    angles = [];
  for (let i = 0; i < boneCount; i++) {
    const dx = joints[i + 1][0] - joints[i][0],
      dy = joints[i + 1][1] - joints[i][1];
    lengths.push(Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx) - axisAngle;
    angles.push(Math.atan2(Math.sin(angle), Math.cos(angle)));
  }
  return {
    n: boneCount, len: lengths, beta: angles, flex, rf: joints[0][0], ru: joints[0][1],
    ff: joints[boneCount][0] + 0.005, hi: maxBend || 2, plant: 0, th: 0, sh: 0, ft: 0, hh: 0
  };
}
function makeFrame(def) {
  const genus = FRAME_OF_GENUS[def.latin.split(' ')[0]] || 'deer',
    kind = genus === 'lynx' && def.bars
      ? 'bobcat'
      : genus === 'horse' && def.under ? 'kiang' : def.mark !== 'stripe' ? genus : genus === 'horse' ? 'zebra' : genus === 'cat' ? 'tiger' : genus,
    build = {...BASE_FRAME, ...FRAMES[kind], kind, look: lookOf(def)},
    lengthShare = def.len,
    hump = def.hump || 0,
    croup = build.croup,
    standHeight = build.wt || 1,
    chestBottom = standHeight - def.deep * (build.dk || 1),
    witherHeight = standHeight - hump * build.hmp;
  /* a winter coat that is long as well as pale (woolly, in the table of its kind): a deeper body on shorter legs, a thick neck */
  if (def.wool) {
    build.nk *= 1.3;
    for (const bone of ['arm', 'gask', 'can']) build[bone] *= 1.14;
  }
  if (def.brush && build.tail !== 'bush') build.tail = 'brush';
  else if (def.tail === 0 && build.tail === 'flag') build.tail = 'stub';
  /* the line of the back and the line of the belly, from the rump (-.5) to the chest (.45) */
  const rump = build.rump || 0;
  build.top = along => {
    const t = clamp((along + 0.47) / 0.72, 0, 1),
      x = (along - build.hpx) / build.hpw,
      bump = Math.max(0, 1 - x * x);
    return (
      lerp(croup, witherHeight, t) -
      build.dip * 4 * t * (1 - t) +
      hump * build.hmp * bump * bump -
      rump * smooth(0.26, 0.5, -along) -
      0.06 * smooth(0.28, 0.5, along)
    );
  };
  /* the chest is deepest between the elbows; from there the belly rises to a flank that is drawn up */
  const flankHeight = build.top(-0.3) - def.deep * (build.dk || 1) * build.tuck,
    waistHeight = flankHeight > chestBottom ? lerp(chestBottom, flankHeight, 0.35) : flankHeight - 0.012;
  build.bot = along =>
    along < 0
      ? lerp(flankHeight, waistHeight, smooth(-0.35, 0, along))
      : lerp(waistHeight, chestBottom, smooth(0, 0.25, along));
  build.br = chestBottom;
  build.lied = Math.min(flankHeight, chestBottom) - 0.042; /* how far it comes down to lie on its belly */
  build.fu = flankHeight;
  build.wt = witherHeight;
  const fetlockHeight = build.fh,
    elbowHeight = chestBottom + 0.03,
    stifleHeight = flankHeight + 0.03 + (build.stf || 0),
    columnShare = build.col || 0;
  /* the fore leg: top of the shoulder blade, point of the shoulder, elbow, knee, fetlock. The hind leg: hip, stifle,
     hock, fetlock */
  build.fore = build.fj
    ? bones(build.fj(lengthShare, chestBottom, witherHeight, fetlockHeight), build.ffx, build.fhi)
    : bones(
        [
          [0.25 * lengthShare, 0.9 * witherHeight], [lerp(0.4, 0.32, columnShare) * lengthShare, chestBottom + 0.2],
          [lerp(0.265, 0.28, columnShare) * lengthShare, elbowHeight],
          [0.285 * lengthShare, fetlockHeight + (elbowHeight - fetlockHeight) * 0.47],
          [0.285 * lengthShare, fetlockHeight]
        ],
        [0, 0.15, 0.45, -0.75],
        build.fhi
      );
  build.hind = build.th
    ? {
      n: 3, len: null, beta: null, flex: null, rf: build.hipf * lengthShare, ru: croup - build.hipd, ff: 0, hi: 0,
      plant: 1, th: build.th, sh: build.sh, ft: build.hft, hh: fetlockHeight
    }
    : bones(
        [
          [-0.33 * lengthShare, croup - 0.17],
          [lerp(-0.25, -0.33, columnShare) * lengthShare, stifleHeight],
          [
            lerp(-0.43, -0.365, columnShare) * lengthShare,
            fetlockHeight + (stifleHeight - fetlockHeight) * (build.hk || 0.5)
          ],
          [lerp(-0.395, -0.355, columnShare) * lengthShare, fetlockHeight]
        ],
        [0.2, -0.3, 0.4]
      );
  build.hf = [
    build.th ? build.hipf * lengthShare + build.hfo : lerp(-0.385, -0.35, columnShare) * lengthShare, build.fore.ff
  ]; /* where the hind feet and the fore feet stand, along the body */
  return build;
}
const frame = def => def._b || (def._b = makeFrame(def));
export const beastFrame = frame;

/* fold a chain so that it reaches from its first joint (rootAlong, rootUp) to (targetAlong, targetUp): all its joints
   bend more, or less, by the same share; carry is how far the foot is into being carried (0 on the ground, 1 at the top
   of its swing). The joints come out in jointsAlong and jointsUp */
const jointsAlong = new Float64Array(5),
  jointsUp = new Float64Array(5);
let endAlong = 0,
  endUp = 0;
function reach(chain, carry, bend) {
  endAlong = 0;
  endUp = 0;
  for (let i = 0; i < chain.n; i++) {
    const angle = bend * (chain.beta[i] + carry * chain.flex[i]);
    endAlong += chain.len[i] * Math.cos(angle);
    endUp += chain.len[i] * Math.sin(angle);
  }
  return Math.hypot(endAlong, endUp);
}
function fold(chain, carry, rootAlong, rootUp, targetAlong, targetUp) {
  const dx = targetAlong - rootAlong,
    dy = targetUp - rootUp,
    dist = Math.hypot(dx, dy);
  let lo = 0,
    hi = chain.hi,
    bend;
  if (reach(chain, carry, 0) <= dist) bend = 0;
  else if (reach(chain, carry, hi) >= dist) bend = hi;
  else {
    for (let it = 0; it < 10; it++) {
      bend = (lo + hi) / 2;
      if (reach(chain, carry, bend) > dist) lo = bend;
      else hi = bend;
    }
    bend = (lo + hi) / 2;
  }
  reach(chain, carry, bend);
  const turnAngle = Math.atan2(dy, dx) - Math.atan2(endUp, endAlong);
  let along = rootAlong,
    up = rootUp;
  jointsAlong[0] = along;
  jointsUp[0] = up;
  for (let i = 0; i < chain.n; i++) {
    const angle = turnAngle + bend * (chain.beta[i] + carry * chain.flex[i]);
    along += chain.len[i] * Math.cos(angle);
    up += chain.len[i] * Math.sin(angle);
    jointsAlong[i + 1] = along;
    jointsUp[i + 1] = up;
  }
}

/* a leg that stands on the whole of its foot: thigh and shank reach from the hip (rootAlong, rootUp) to the heel, the
   knee before them, and the foot lies from the heel to its ball (targetAlong, targetUp): flat while it stands, the heel
   up as it is carried (carry), and up as far as the leg must stretch to reach. The joints come out in jointsAlong and
   jointsUp: hip, knee, heel, ball */
function plant(chain, carry, rootAlong, rootUp, targetAlong, targetUp) {
  const thighLength = chain.th,
    shankLength = chain.sh,
    footLength = chain.ft,
    maxReach = (thighLength + shankLength) * 0.985;
  let footAngle = carry * 0.8,
    heelAlong = 0,
    heelUp = 0,
    dist = 0;
  const placeHeel = angle => {
    heelAlong = targetAlong - footLength * Math.cos(angle);
    heelUp = targetUp + chain.hh + footLength * Math.sin(angle);
    return (dist = Math.hypot(heelAlong - rootAlong, heelUp - rootUp));
  };
  if (placeHeel(footAngle) > maxReach) {
    let lo = footAngle,
      hi = footAngle + 1.5;
    if (placeHeel(hi) <= maxReach)
      for (let it = 0; it < 9; it++) {
        const mid = (lo + hi) / 2;
        if (placeHeel(mid) > maxReach) lo = mid;
        else hi = mid;
      }
    placeHeel(hi);
  }
  if (dist > maxReach) {
    heelAlong = rootAlong + ((heelAlong - rootAlong) * maxReach) / dist;
    heelUp = rootUp + ((heelUp - rootUp) * maxReach) / dist;
    dist = maxReach;
  }
  const span = Math.max(dist, Math.abs(thighLength - shankLength) + 1e-3),
    kneeAngle =
      Math.atan2(heelUp - rootUp, heelAlong - rootAlong) +
      Math.acos(
        clamp((thighLength * thighLength + span * span - shankLength * shankLength) / (2 * thighLength * span), -1, 1)
      );
  jointsAlong[0] = rootAlong;
  jointsUp[0] = rootUp;
  jointsAlong[1] = rootAlong + thighLength * Math.cos(kneeAngle);
  jointsUp[1] = rootUp + thighLength * Math.sin(kneeAngle);
  jointsAlong[2] = heelAlong;
  jointsUp[2] = heelUp;
  jointsAlong[3] = targetAlong;
  jointsUp[3] = targetUp + chain.hh * 0.6;
}

/* THE WALK. Feet are kept in the world, nine numbers each: where it is (x, z, y), where it was lifted (x, z, y), how
   far into its swing it is (1: it stands), which of its turns it has had, and how high the ground is where it comes
   down. The legs take turns by a clock that runs with the ground covered: left hind, left fore, right hind, right fore,
   a quarter apart. */
const WALK_ORDER = [0, 0.25, 0.5, 0.75];
let homeX = 0,
  homeZ = 0;
function home(animal, size, build, lengthShare, leg) {
  const along = build.hf[leg & 1] * size,
    side = (leg < 2 ? -1 : 1) * build.lat * (leg & 1 ? 1 : 1.08) * size,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h);
  homeX = animal.x + cosHeading * along - sinHeading * side;
  homeZ = animal.z + sinHeading * along + cosHeading * side;
}
/* one that chews the cud holds its head up, mostly; a hunter or a hare sleeps with it on the ground, mostly */
function lieDown(animal, def) {
  animal.lies = 1;
  animal.grazes = animal.cr = animal.up = animal.g = 0;
  animal.tw = null;
  animal.napping = random() < (def.hunt || def.size < 0.6 ? 0.65 : 0.2) ? 1 : 0;
}
function stand(animal, def, size, build, rest) {
  const feet = (animal.ft = new Float32Array(36));
  animal.cycle = random() * 8;
  animal.v = animal.v1 = 0;
  animal.w = 0;
  animal.lookTimer = 0;
  animal.cr = 0;
  animal.g1 = animal.g;
  animal.pitch = 0;
  animal.gy = animal.gp = animal.gal = 0;
  animal.sitShare = animal.si1 = 0;
  /* of a herd that rests (hours.js) most lie already; lies: whether it means to lie, napping: with its head down */
  if (rest && animal.seed < 0.85) {
    animal.t = 40 + random() * 260;
    lieDown(animal, def);
  } else if (animal.lies === undefined) animal.lies = 0;
  animal.still = 0;
  animal.napping = animal.napping || 0;
  animal.lieShare = animal.li1 = animal.lies;
  animal.napShare = animal.na1 = animal.napping;
  animal.b = animal.b1 = 0;
  animal.bu = 1;
  animal.tw = null;
  animal.pounceClock = 0;
  animal.hy = 0;
  if (animal.up === undefined) animal.up = 0;
  const order = build.ord || WALK_ORDER;
  floorHeight = animal.fl === undefined ? -1e9 : animal.fl;
  let sumY = 0;
  for (let i = 0; i < 4; i++) {
    const offset = i * 9,
      jitter = (hash(animal.seed, i + 70) - 0.5) * 0.2 * size;
    home(animal, size, build, def.len, i);
    homeX += Math.cos(animal.h) * jitter;
    homeZ += Math.sin(animal.h) * jitter;
    feet[offset] = homeX;
    feet[offset + 1] = homeZ;
    feet[offset + 2] = footGround(homeX, homeZ);
    feet[offset + 6] = 1;
    feet[offset + 7] = Math.floor(animal.cycle - order[i]);
    sumY += feet[offset + 2];
  }
  animal.by = animal.y = sumY / 4;
}
/* FASTER THAN A WALK. Up to its walking pace (walkPace) all is as above. Beyond it the stride grows longer (strideOf),
   the feet are on the ground for less of it (a walk .73 of the stride, a gallop .3), and their order goes over from the
   walk's, through a trot (the feet of a diagonal together), to the gallop's: the two hind feet one after the other,
   then the two fore feet, then all four in the air (gal: 0 a walk, 1 a gallop). The body rocks with it: the forehand up
   as the hind feet land, down on the fore feet, and highest when it is in the air (gy, gp: what the gallop adds to its
   height and its lean). fl: a floor under its feet where the ground is deeper than that: an animal that swims paddles
   on it. */
const GALLOP_ORDER = [0.3, 0.7, 0.42, 0.82];
let floorHeight = -1e9;
const footGround = (x, z) => Math.max(heightAt(x, z), floorHeight);
export const strideOf = (v, walkPace, walkStride) =>
  v > walkPace ? walkStride * (1 + 0.33 * (v / walkPace - 1)) : walkStride * (0.55 + (0.45 * v) / walkPace);
function step(animal, def, size, build, dt, walkPace, walkStride) {
  const feet = animal.ft,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h),
    speedRatio = animal.v / walkPace,
    fast = speedRatio > 1,
    walkShare = Math.min(1, speedRatio),
    gallop = (animal.gal = fast ? smooth(1.3, 3.4, speedRatio) : 0),
    stride = strideOf(animal.v, walkPace, walkStride),
    order = build.ord || WALK_ORDER,
    swingTime = fast
      ? (stride / animal.v) * lerp(build.sw, 0.7, smooth(1, 4.7, speedRatio))
      : (build.sw * walkStride) / walkPace,
    overstep = (stride - animal.v * swingTime) * 0.5 * smooth(0, 0.3, walkShare);
  /* one that has come to a stand with its legs as the last step left them sets them under it after a moment, one by
     one */
  const rests = speedRatio < 0.03 && !animal.lies && !animal.up && !animal.pw && !(animal.pounceClock > 0);
  animal.still = rests ? animal.still + dt : 0;
  let gathers = animal.still > 1 + 3 * animal.r && !build.hop && animal.lieShare < 0.01 && animal.sitShare < 0.01;
  let sumY = 0,
    sumPitch = 0;
  floorHeight = animal.fl === undefined ? -1e9 : animal.fl;
  for (let i = 0; i < 4; i++) {
    const offset = i * 9;
    /* scraping snow away: a fore hoof is lifted, strikes forward and is drawn back, again and again from where it stood
       (pw: how many times) */
    if (animal.pw > 0 && i === animal.pl) {
      const phase = animal.pw % 1,
        push = 0.16 * size * Math.sin(PI * phase);
      feet[offset] = feet[offset + 3] + cosHeading * push;
      feet[offset + 1] = feet[offset + 4] + sinHeading * push;
      feet[offset + 2] = feet[offset + 5];
      feet[offset + 6] = phase;
      sumY += feet[offset + 2];
      sumPitch += (i & 1 ? 1 : -1) * feet[offset + 2];
      continue;
    }
    home(animal, size, build, def.len, i);
    let swing = feet[offset + 6];
    if (swing >= 1) {
      const due = Math.floor(animal.cycle - (gallop > 0 ? lerp(order[i], GALLOP_ORDER[i], gallop) : order[i]));
      /* its turn has come, or the body has gone too far from it */
      if (
        due > feet[offset + 7] ||
        Math.hypot(feet[offset] - homeX, feet[offset + 1] - homeZ) > (gathers ? 0.15 : 0.6) * size
      ) {
        if (gathers) animal.still = 0;
        gathers = false;
        feet[offset + 7] = Math.max(due, feet[offset + 7]);
        feet[offset + 3] = feet[offset];
        feet[offset + 4] = feet[offset + 1];
        feet[offset + 5] = feet[offset + 2];
        swing = 0;
        const lead = overstep + animal.v * swingTime;
        feet[offset + 8] = footGround(homeX + cosHeading * lead, homeZ + sinHeading * lead);
      }
    }
    if (swing < 1) {
      swing = Math.min(1, swing + dt / swingTime);
      const lead = overstep + animal.v * swingTime * (1 - swing),
        ease = swing * swing * (3 - 2 * swing);
      feet[offset] = feet[offset + 3] + (homeX + cosHeading * lead - feet[offset + 3]) * ease;
      feet[offset + 1] = feet[offset + 4] + (homeZ + sinHeading * lead - feet[offset + 4]) * ease;
      feet[offset + 2] = feet[offset + 5] + (feet[offset + 8] - feet[offset + 5]) * ease;
      feet[offset + 6] = swing;
    }
    sumY += feet[offset + 2];
    sumPitch += (i & 1 ? 1 : -1) * feet[offset + 2];
  }
  /* the body stands as high as its feet, and leans as the ground under them does */
  /* the body follows the height of its feet softly; one that runs over ground that falls or rises follows it sooner, or
     it rides high over a slope on legs drawn out long (the herd galloping down the gully of the crossing: the owner,
     2026-12-17). At a walk as it always was */
  const follow = Math.min(1, dt * (3 + 2 * Math.max(0, animal.v - 2)));
  animal.by += (sumY / 4 - animal.by) * follow;
  animal.y = animal.by;
  animal.pitch += (sumPitch / 2 / ((build.hf[1] - build.hf[0]) * size) - animal.pitch) * follow;
  /* one that hops: its rump comes up as the hind feet are carried forward under it */
  if (build.hop) {
    const rock = Math.sin(animal.cycle * TAU);
    animal.gp = -build.hop * walkShare * rock;
    animal.gy = size * build.hop * 0.3 * walkShare * rock * rock;
  } else if (gallop > 0 || animal.gy) {
    const phase = animal.cycle * TAU;
    animal.gy = size * 0.05 * gallop * Math.sin(phase - 0.65 * TAU);
    animal.gp = 0.065 * gallop * Math.cos(phase - 0.05 * TAU);
  }
}

/* IT TRAVELS: to a place it is steered to (targetX, targetZ), at the pace it is asked for (want, metres a second): at a
   walk, a trot or a gallop, as that pace needs. It gathers and loses speed in two eased steps (accel: how fast, per
   second), and turns no tighter than its pace allows. carryHigh: it carries its head high (animal.hu), as one that
   swims does */
export function travel(animal, def, dt, targetX, targetZ, want, accel, carryHigh) {
  const size = def.size * animal.s,
    build = frame(def);
  if (!animal.ft) stand(animal, def, size, build);
  const walkPace = build.pace * 1.15 * Math.sqrt(size),
    walkStride = build.str * size;
  let turnNeeded = Math.atan2(targetZ - animal.z, targetX - animal.x) - animal.h;
  turnNeeded = Math.atan2(Math.sin(turnNeeded), Math.cos(turnNeeded));
  const maxTurn = build.turn + animal.v * 0.3;
  animal.w += (clamp(turnNeeded * 1.6, -maxTurn, maxTurn) - animal.w) * Math.min(1, dt * 3);
  animal.h += animal.w * dt;
  animal.v1 += (want * smooth(-0.2, 0.7, Math.cos(turnNeeded)) - animal.v1) * Math.min(1, dt * accel);
  animal.v += (animal.v1 - animal.v) * Math.min(1, dt * accel * 1.6);
  const distance = animal.v * dt;
  animal.x += Math.cos(animal.h) * distance;
  animal.z += Math.sin(animal.h) * distance;
  animal.cycle +=
    (distance + Math.abs(animal.w) * dt * 0.3 * def.len * size) / strideOf(animal.v, walkPace, walkStride);
  const headEase = Math.min(1, dt * 3.2);
  animal.g1 += (0 - animal.g1) * headEase;
  animal.g += (animal.g1 - animal.g) * headEase;
  animal.hu = (animal.hu || 0) + ((carryHigh || 0) - (animal.hu || 0)) * Math.min(1, dt * 1.6);
  animal.st = 1;
  animal.walk += (1 - animal.walk) * Math.min(1, dt * 1.2);
  if (animal.sitShare > 0) {
    const ease = Math.min(1, dt * 3);
    animal.si1 -= animal.si1 * ease;
    animal.sitShare += (animal.si1 - animal.sitShare) * ease;
  }
  step(animal, def, size, build, dt, walkPace, walkStride);
}

/* HOW HIGH ITS BACK IS AS IT IS NOW, of the height it is said to stand: for the eye's sight test (sight.js, visit.js),
   which took every animal to stand that high. One on all fours has its back at its shoulders or its croup (a hare
   crouches: .8); one that sits up (animal.sitShare) has its shoulders where the turn about its hips carries them, as
   the painting has it (beast: sita, sitd): a marmot upright is taller than it stands, a baboon on its haunches lower */
export function tallNow(animal, def) {
  if (def.hop) return rooTall(animal);
  if (def.perched) return 1;
  if (def.lemur) return lemurTall(animal);
  const build = def._b;
  if (!build) return 1;
  const onAllFours = Math.max(build.top(0.2), build.top(-0.47)) - build.lied * (animal.lieShare || 0),
    sitShare = animal.sitShare || 0;
  if (sitShare <= 0 || !build.sit) return onAllFours;
  const sitAngle = build.sita * sitShare,
    hind = build.hind,
    topHeight =
      hind.ru +
      (0.25 * def.len - hind.rf) * Math.sin(sitAngle) +
      (build.top(0.2) - hind.ru) * Math.cos(sitAngle) -
      build.sitd * sitShare;
  return Math.max(topHeight, onAllFours * (1 - sitShare));
}

/* WHAT IT DOES: it rests, and grazes if its kind does, moving on a step or two with its head down; then it walks to
   another place on its group's ground. It starts and stops slowly, and turns no faster than it walks. fits(def, x, z)
   says whether its kind may stand there */
export function amble(group, animal, def, dt, fits, food) {
  const size = def.size * animal.s,
    build = frame(def),
    rest = !!group.g && !!group.g.rest;
  if (!animal.ft) stand(animal, def, size, build, rest);
  const walkPace = build.pace * 1.15 * Math.sqrt(size),
    walkStride = build.str * size,
    snow = food && food.on;
  let want = 0;
  animal.t -= dt;
  if (animal.st) {
    const toTargetX = animal.targetX - animal.x,
      toTargetZ = animal.targetZ - animal.z,
      targetDist = Math.hypot(toTargetX, toTargetZ);
    if (targetDist < 0.3 * size || animal.t < -90) {
      animal.hy = 0;
      if (animal.st === 1 && animal.tw) {
        /* at its shrub or tree: it eats there, its head at the leaves */
        animal.up = 0;
        animal.grazes = 0;
        animal.cr = 0;
        animal.t = 12 + random() * 22;
        animal.st = 0;
        if (snow) food.done(animal);
      } else if (animal.st === 1) {
        /* one that sits up does so at some of its rests, a grazer at fewer; the others it grazes at, three in four */
        animal.up = build.sit && !snow && random() < build.sit * (def.nograze ? 1 : 0.45) ? 1 : 0;
        animal.grazes =
          def.nograze || animal.up || (def.eats === 'browse' && def.size > 1.6) ? 0 : random() < 0.75 ? 1 : 0;
        animal.cr = animal.grazes ? 1 + ((random() * 5) | 0) : 0;
        animal.t = animal.grazes ? 2 + random() * 6 : 6 + random() * 30;
      } else {
        animal.t = animal.cr > 0 ? 3 + random() * 8 : 5 + random() * 20;
        if (snow) animal.grazes = 1;
      }
      animal.st = 0;
      if (snow) wait(animal, food);
    } else {
      let turnNeeded = Math.atan2(toTargetZ, toTargetX) - animal.h;
      turnNeeded = Math.atan2(Math.sin(turnNeeded), Math.cos(turnNeeded));
      animal.w += (clamp(turnNeeded * 1.2, -build.turn, build.turn) - animal.w) * Math.min(1, dt * 2);
      want =
        walkPace *
        (animal.st === 2 ? 0.25 : 1 + 0.35 * animal.hy) *
        smooth(0.25, 0.9, Math.cos(turnNeeded)) *
        Math.min(1, 0.2 + targetDist / (1.5 * size));
      /* it looks ahead now and then, and stops in good time where it may not go */
      if ((animal.lookTimer -= dt) <= 0) {
        animal.lookTimer = 0.4;
        const lookAhead = animal.v * 1.8 + 0.3 * size;
        if (!fits(def, animal.x + Math.cos(animal.h) * lookAhead, animal.z + Math.sin(animal.h) * lookAhead)) {
          animal.st = 0;
          animal.t = 3 + random() * 6;
          want = 0;
          if (snow) wait(animal, food);
        }
      }
    }
  } else if (animal.t <= 0) {
    /* one that lies gets up before it walks; one of a herd that rests lies down again after a while on its feet */
    if (animal.lies) {
      animal.lies = animal.napping = 0;
      animal.t = 0.3;
    } else if (animal.lieShare > 0.02) animal.t = 0.2;
    else if (rest && !group.went && !(group.wary > 0) && animal.g < 0.05 && !animal.pat && random() < 0.6) {
      lieDown(animal, def);
      animal.t = 90 + random() * 260;
    }
    /* one that sits up comes down on its four feet before it moves on; in snow it lifts its head first, so that its
       mouth never leaves the patch while it is down */
    else if (animal.sitShare > 0.03) {
      animal.up = 0;
      animal.t = 0.2;
    } else if (animal.b > 0.12) {
      animal.tw = null;
      animal.t = 0.3;
    } /* it lets go of the branch before it walks on */
    else if (snow && (animal.fd || animal.pat || animal.g > 0.2)) {
      if (!animal.fd) {
        food.done(animal);
        animal.grazes = 0;
      }
      animal.t = 0.3;
    } else {
      animal.t = 3;
      animal.tw = null;
      if (
        def.mouse &&
        !isPouncing(animal) &&
        random() < 0.4 &&
        fits(def, animal.x + Math.cos(animal.h) * 3.2 * size, animal.z + Math.sin(animal.h) * 3.2 * size)
      ) {
        animal.pounceClock = 1e-4;
        animal.t = 9;
      } /* a fox has heard something (pounce) */
      else if (twig(group, animal, def, size, build, fits));
      else if (animal.cr > 0) {
        animal.cr--;
        const angle = animal.h + (random() - 0.5) * 1.1,
          dist = (0.6 + random()) * size,
          x = animal.x + Math.cos(angle) * dist,
          z = animal.z + Math.sin(angle) * dist;
        if (fits(def, x, z)) {
          animal.targetX = x;
          animal.targetZ = z;
          animal.st = 2;
          animal.t = 0;
        }
      } else {
        /* a muskox in snow goes to ground that the wind has blown bare, and stands so that its mouth comes down on it
         */
        const barePatch = snow && def.bare && random() < 0.8 ? food.bare(group) : null,
          bareRadius = barePatch ? Math.max(0, barePatch.r * 0.7 - mouth(def, size) - 0.35 * size) : 0;
        for (let k = 0; k < 6; k++) {
          const angle = random() * TAU,
            dist = Math.sqrt(random()) * (barePatch ? bareRadius : group.rad),
            x = (barePatch ? barePatch.x : group.x) + Math.cos(angle) * dist,
            z = (barePatch ? barePatch.z : group.z) + Math.sin(angle) * dist,
            spacing = def.len * size * 1.3;
          let free = fits(def, x, z);
          /* not where another of the herd stands or is going */
          if (free)
            for (const other of group.list)
              if (
                other !== animal &&
                (Math.hypot(other.x - x, other.z - z) < spacing ||
                  (other.st && Math.hypot(other.targetX - x, other.targetZ - z) < spacing))
              ) {
                free = false;
                break;
              }
          if (free) {
            animal.targetX = x;
            animal.targetZ = z;
            animal.st = 1;
            animal.t = 0;
            break;
          }
        }
      }
    }
  }
  if (animal.pounceClock > 0 && pounce(animal, size, dt)) return;
  if (!animal.st) animal.w -= animal.w * Math.min(1, dt * 2.5);
  animal.h += animal.w * dt;
  animal.v1 += (want - animal.v1) * Math.min(1, dt * 2);
  animal.v += (animal.v1 - animal.v) * Math.min(1, dt * 2);
  const distance = animal.v * dt;
  animal.x += Math.cos(animal.h) * distance;
  animal.z += Math.sin(animal.h) * distance;
  animal.cycle +=
    (distance + Math.abs(animal.w) * dt * 0.3 * def.len * size) / strideOf(animal.v, walkPace, walkStride);
  if (animal.hu) animal.hu = Math.max(0, animal.hu - dt * 0.6);
  animal.walk += ((animal.st === 1 ? 1 : 0) - animal.walk) * Math.min(1, dt * 1.2);
  if (build.sit) {
    const k = Math.min(1, dt * build.sitv);
    animal.si1 += ((animal.up && !animal.st && animal.v < 0.03 * size ? 1 : 0) - animal.si1) * k;
    animal.sitShare += (animal.si1 - animal.sitShare) * k;
  }
  if (animal.lies || animal.lieShare > 0) {
    const ease = Math.min(1, dt * 1.3);
    animal.li1 += (animal.lies - animal.li1) * ease;
    animal.lieShare += (animal.li1 - animal.lieShare) * ease;
    animal.na1 += (animal.napping - animal.na1) * ease * 0.6;
    animal.napShare += (animal.na1 - animal.napShare) * ease * 0.6;
    if (animal.lieShare < 0.001 && !animal.lies) animal.lieShare = animal.li1 = animal.napShare = animal.na1 = 0;
  }
  /* in snow it looks for its food once it has come to a stand, where its mouth will be */
  if (animal.fd && animal.st === 0 && animal.v < 0.03 * size && Math.abs(animal.w) < 0.03) {
    animal.fd = 0;
    feed(group, animal, def, size, food);
  }
  /* the head goes down to graze; in snow only where it stands still at a patch that is open */
  /* a hunter near by (group.wary): the head comes up, not all at the same moment, and stays up; a few go on grazing */
  const wary = group.wary > animal.seed * 3 && animal.r < 0.85,
    down =
      !wary &&
      animal.st !== 1 &&
      animal.grazes &&
      !def.nograze &&
      (!snow || (animal.st === 0 && (!animal.snw || (animal.pat && animal.pat.o >= 0.7))));
  const headEase = Math.min(1, dt * 3.2);
  animal.g1 += ((down ? 1 : animal.pounceClock > 0 ? listen(animal) : 0) - animal.g1) * headEase;
  animal.g += (animal.g1 - animal.g) * headEase;
  {
    const branchEase = Math.min(1, dt * 1.8);
    animal.b1 += ((animal.tw && animal.st === 0 && !wary && animal.v < 0.1 * size ? 1 : 0) - animal.b1) * branchEase;
    animal.b += (animal.b1 - animal.b) * branchEase;
  }
  /* it scrapes with a fore hoof while the patch is opening, and ends the stroke it is in when that is done */
  if (snow) {
    const dig = animal.st === 0 && animal.pat && !animal.pat.bare && animal.pat.o < 0.7;
    if (dig && !animal.pw) {
      const leg = animal.seed < 0.5 ? 1 : 3,
        offset = leg * 9;
      if (animal.ft[offset + 6] >= 1) {
        animal.pl = leg;
        animal.ft[offset + 3] = animal.ft[offset];
        animal.ft[offset + 4] = animal.ft[offset + 1];
        animal.ft[offset + 5] = animal.ft[offset + 2];
        animal.pw = 1e-3;
      }
    } else if (animal.pw > 0) {
      const was = animal.pw;
      animal.pw += dt / 0.75;
      if (!dig && Math.floor(animal.pw) > Math.floor(was)) {
        const offset = animal.pl * 9;
        animal.pw = 0;
        animal.ft[offset] = animal.ft[offset + 3];
        animal.ft[offset + 1] = animal.ft[offset + 4];
        animal.ft[offset + 2] = animal.ft[offset + 5];
        animal.ft[offset + 6] = 1;
      }
    }
  }
  step(animal, def, size, build, dt, walkPace, walkStride);
}

/* A BROWSER EATS LEAVES AND TWIGS (eats: browse, nature.js): it goes to a shrub, or to a tree whose boughs hang low
   enough, and stands before it with its mouth at the leaves: a moose or a deer takes
   what is level with its face or lower. group.twigs (fauna.js): what stands within its ground, each [x, z, its foot,
   how high its leaf begins, how high it goes, half its width]. It walks straight up to the side that is nearest to it.
   reachUp: the neck and the face for a mouth that high (in shares of its height): reachNeck, reachFace, and how far
   before it the mouth is then, reachMouth */
let reachNeck = 0,
  reachFace = 0,
  reachMouth = 0;
function reachUp(def, build, height) {
  /* an elephant hardly lifts its head: its trunk goes up to the leaves (elephants.js), and stands as far before it */
  if (build.hide === 'elephant') {
    reachNeck = build.up;
    reachFace = build.face + 0.3 * smooth(0.7, 1.15, height);
    reachMouth = build.nbf * def.len + def.neck * build.nl + 0.55;
    return;
  }
  const neckLength = def.neck * build.nl,
    headLength = def.head * (build.hs || 1),
    restHeight = build.nbu + neckLength * Math.sin(build.up) + headLength * Math.sin(build.face);
  reachFace = clamp(build.face + (height - restHeight) * (height > restHeight ? 1.6 : 0.9), build.graze * 0.75, 0.75);
  reachNeck = Math.asin(clamp((height - build.nbu - headLength * Math.sin(reachFace)) / neckLength, -0.95, 0.985));
  reachMouth = build.nbf * def.len + neckLength * Math.cos(reachNeck) + headLength * Math.cos(reachFace);
}
export const reachTop = (def, size) => {
  const build = frame(def);
  return (build.nbu + def.neck * build.nl * 0.985 + def.head * (build.hs || 1) * 0.6) * size;
};
function twig(group, animal, def, size, build, fits) {
  const twigs = group.twigs;
  if (!twigs || !twigs.length || random() > (def.size > 1.6 ? 0.97 : 0.72)) return false;
  const highest = reachTop(def, size);
  for (let k = 0; k < 24; k++) {
    const item = twigs[(random() * twigs.length) | 0],
      dx = item[0] - animal.x,
      dz = item[1] - animal.z,
      dist = Math.hypot(dx, dz) || 1;
    if (
      item === animal.lt ||
      item[2] + item[3] > animal.y + highest * 0.94 ||
      (k < 18 && def.neck > 0.7 && item[4] < 1.3 * size) ||
      dist > group.rad * 2 + 30 ||
      Math.hypot(item[0] - group.x, item[1] - group.z) > group.rad + 16
    )
      continue;
    const leafLow = item[2] + item[3] - animal.y,
      leafHigh = Math.min(highest, item[2] + item[4] * 0.9 - animal.y);
    if (leafHigh < 0.25 * size) continue;
    const mouthHeight = lerp(
      Math.max(leafLow, 0.3 * size), leafHigh, highest > leafHigh + 0.2 * size ? 0.7 : 0.45 + 0.5 * random()
    );
    reachUp(def, build, mouthHeight / size);
    /* how far from its middle the leaf is at that height: a crown is widest in its middle */
    const crownShare = clamp((mouthHeight - leafLow) / Math.max(0.1, item[4] - item[3]), 0, 1),
      crownHalfWidth = item[5] * Math.sqrt(Math.max(0.25, 1 - (2 * crownShare - 1) ** 2)) * 0.85,
      standOff = crownHalfWidth + reachMouth * size,
      x = item[0] - (dx / dist) * standOff,
      z = item[1] - (dz / dist) * standOff;
    if (!fits(def, x, z)) continue;
    let free = true;
    for (const other of group.list)
      if (
        other !== animal &&
        (Math.hypot(other.x - x, other.z - z) < def.len * size * 1.2 ||
          (other.st && Math.hypot(other.targetX - x, other.targetZ - z) < def.len * size * 1.2))
      ) {
        free = false;
        break;
      }
    if (!free) continue;
    animal.targetX = x;
    animal.targetZ = z;
    animal.st = 1;
    animal.t = 0;
    animal.tw = animal.lt = item;
    animal.bu = mouthHeight / size;
    animal.grazes = 0;
    return true;
  }
  return false;
}
/* A FOX HUNTS MICE BY EAR. It stands still, its head low and its ears on one place, for some seconds; then it leaps, in
   a high bow, and comes down nose first on what it heard; it noses there for a while. animal.pounceClock: how long that
   has gone on. While it is in the air its feet go with it */
const HEAR_TIME = 4,
  LEAP_TIME = 0.62,
  NOSE_TIME = 2.6,
  isPouncing = animal => animal.pounceClock > 0;
const listen = animal =>
  animal.pounceClock < HEAR_TIME ? 0.45 : animal.pounceClock < HEAR_TIME + LEAP_TIME * 0.4 ? 0.2 : 1;
function pounce(animal, size, dt) {
  const was = animal.pounceClock;
  animal.pounceClock += dt;
  animal.t = 2;
  if (animal.pounceClock < HEAR_TIME) {
    animal.st = 0;
    return false;
  }
  const leap = (animal.pounceClock - HEAR_TIME) / LEAP_TIME,
    leapBefore = Math.max(0, (was - HEAR_TIME) / LEAP_TIME),
    feet = animal.ft,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h);
  if (leapBefore < 1) {
    const share = Math.min(1, leap),
      distance = (share - leapBefore) * 2.6 * size,
      startY = animal.by;
    animal.v = animal.v1 = animal.w = 0;
    animal.x += cosHeading * distance;
    animal.z += sinHeading * distance;
    animal.by += (heightAt(animal.x, animal.z) - animal.by) * Math.min(1, dt * 8);
    animal.y = animal.by;
    animal.gy = size * 1.15 * 4 * share * (1 - share);
    animal.gp = share >= 1 ? 0 : 0.5 * Math.cos(PI * share) * Math.sin(PI * share) * 1.6;
    for (let i = 0; i < 4; i++) {
      const offset = i * 9;
      feet[offset] += cosHeading * distance;
      feet[offset + 1] += sinHeading * distance;
      feet[offset + 2] = heightAt(feet[offset], feet[offset + 1]) + animal.gy * 0.86;
      feet[offset + 6] = 1;
    }
    animal.g1 += (listen(animal) - animal.g1) * Math.min(1, dt * 9);
    animal.g += (animal.g1 - animal.g) * Math.min(1, dt * 9);
    if (share >= 1) animal.gy = animal.gp = 0;
    return true;
  }
  if (animal.pounceClock > HEAR_TIME + LEAP_TIME + NOSE_TIME) animal.pounceClock = 0;
  return false;
}

/* where its mouth comes down when it grazes: how far ahead of where it stands, as the head and neck are painted (beast)
 */
export function mouth(def, size) {
  const build = frame(def),
    neckLength = def.neck * build.nl,
    headLength = def.head * (build.hs || 1),
    grazeAngle = Math.asin(
      clamp((0.05 - build.nbu - headLength * Math.sin(build.graze)) / neckLength, -1, Math.sin(build.up))
    );
  return (build.nbf * def.len + neckLength * Math.cos(grazeAngle) + headLength * Math.cos(build.graze)) * size;
}
/* WHAT IT EATS IN SNOW: when it comes to rest wanting to graze, it looks for the ground under its mouth. Where snow
   lies, it grazes only at a patch: one its herd has scraped open before, or else it scrapes a new one, and lowers its
   head when that is open. A muskox (bare) only grazes on ground the wind has blown bare. A hunter does not nose in the
   snow. food (fauna.js) holds the patches */
function wait(animal, food) {
  food.done(animal);
  animal.fd = 1;
  animal.snw = 1;
}
export function feed(group, animal, def, size, food) {
  food.done(animal);
  animal.snw = 0;
  if (!animal.grazes || def.nograze || animal.tw) return;
  const reach = mouth(def, size),
    mouthX = animal.x + Math.cos(animal.h) * reach,
    mouthZ = animal.z + Math.sin(animal.h) * reach;
  if (food.snow(mouthX, mouthZ) < 0.3) return;
  animal.snw = 1;
  const patch = def.hunt
    ? null
    : food.at(group, animal, mouthX, mouthZ) || (def.bare ? null : food.dig(group, mouthX, mouthZ, size));
  if (!patch) {
    animal.grazes = 0;
    animal.cr = 0;
    return;
  }
  food.use(animal, patch);
  animal.cr = Math.min(animal.cr, 2);
  animal.t = Math.max(0, 0.7 - patch.o) * 6 + 1.5 + 5 + random() * 12;
}

/* THE PAINT. A stroke through three points, each given along the body, up, and to its right, in metres from where the
   animal stands; lift brings it toward the eye by that share of the animal's height, so that what lies on the body is
   painted over it */
let strokes = null,
  opacity = 1,
  birth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  aheadX = 1,
  aheadZ = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0,
  pitch = 0,
  rotated = 0,
  sitting = 0,
  rotCos = 1,
  rotSin = 0,
  pivotAlong = 0,
  pivotUp = 0,
  shiftAlong = 0,
  shiftUp = 0,
  turnedAlong = 0,
  turnedUp = 0;
/* FULL_LIGHT THAT SITS UP: its trunk is turned about its hips (pivotAlong, pivotUp) and moved (shiftAlong, shiftUp),
   and all that is painted on the trunk with it (sitting); its legs stand in the world, and are painted with sitting
   off. turn: where a place on the trunk has gone */
function spin(along, up) {
  const dAlong = along - pivotAlong,
    dUp = up - pivotUp;
  turnedAlong = pivotAlong + dAlong * rotCos - dUp * rotSin + shiftAlong;
  turnedUp = pivotUp + dAlong * rotSin + dUp * rotCos + shiftUp;
}
function turn(along, up) {
  if (rotated) spin(along, up);
  else {
    turnedAlong = along;
    turnedUp = up;
  }
}
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, lift, share) {
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  if (sitting) {
    spin(along0, up0);
    along0 = turnedAlong;
    up0 = turnedUp;
    spin(along1, up1);
    along1 = turnedAlong;
    up1 = turnedUp;
    spin(along2, up2);
    along2 = turnedAlong;
    up2 = turnedUp;
  }
  put(
    strokes, originX + aheadX * along0 - aheadZ * side0 + liftX, originY + up0 + along0 * pitch + liftY,
    originZ + aheadZ * along0 + aheadX * side0 + liftZ, originX + aheadX * along1 - aheadZ * side1 + liftX,
    originY + up1 + along1 * pitch + liftY, originZ + aheadZ * along1 + aheadX * side1 + liftZ,
    originX + aheadX * along2 - aheadZ * side2 + liftX, originY + up2 + along2 * pitch + liftY,
    originZ + aheadZ * along2 + aheadX * side2 + liftZ, width, c1, c2, shape, birth, dry, opacity * share,
    (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}
const legAlong = new Float64Array(20),
  legUp = new Float64Array(20),
  legSide = new Float64Array(20),
  footAlong = new Float64Array(4),
  footUp = new Float64Array(4),
  footSide = new Float64Array(4);
const hash = (seed, i) => {
  const v = Math.sin((seed * 91 + i) * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/* how much of a marked coat is its second pigment, for the one colour it has from afar: a zebra is half black */
const MARK_SHARE = {stripezebra: 0.48};
/* the builds whose neck begins deep inside the body */
const DEEP_NECK = {
  monkey: 1, baboon: 1, muskox: 1, tanuki: 1, lynx: 1, bobcat: 1, dog: 1, batear: 1, islandfox: 1
};
/* the red of an island fox, on its neck, its ears and its legs */
const RUST = [0.4, 0.235, 0.135];
/* how many strokes of hair lie along the flank of one that stands large: four rows of them */
const COAT_HAIRS = 24;

/* what hides.js paints with, and what it is told of one animal */
const HIDE_HAND = {
    stroke, ink: index => (strokeIndex = index), legAlong, legUp, legSide, footAlong, footUp, footSide
  },
  hideParts = {coat: null, neckAlong: 0, neckUp: 0, pollAlong: 0, pollUp: 0},
  hideView = {side: 1, ahead: 0, beside: 0, over: 0, sunAlong: 0, sunSide: 0},
  hideDetail = {bodyDetail: 0, midDetail: 0, fineDetail: 0, largeDetail: 0};
/* what heavies.js is told: where the neck leaves the body and where the skull is, which way the face points; and what
   elephants.js is told: where its skull is and how it is tilted, where it is when the head is carried high */
const LONG_NECK = {horse: 1, kiang: 1, moose: 1, deer: 1, roe: 1, caribou: 1};
const heavyParts = {
  neckAlong: 0, neckUp: 0, headAlong: 0, headUp: 0, faceCos: 1, faceSin: 0, headLong: 0, ground: 0, lying: 0,
  gallop: 0
};
const elephantParts = {
  pollAlong: 0, pollUp: 0, restAlong: 0, restUp: 0, tilt: 0, ground: 0, graze: 0, browse: 0, leaf: 1, lying: 0
};

/* THE LEGS OF ONE THAT LIES, in place of where fold or plant put them (jointsAlong, jointsUp; share: how far it lies;
   the ground is at ground, and falls by slope along the body). A hoofed animal has its fore legs folded under its chest,
   the hoof back by the elbow (stretched: one of them lies out before it, as a cow has it now and then); one with paws
   lays its fore legs out before it. The hind legs are folded at its side: the stifle forward, the hock behind it on the
   ground, the foot forward again. The bones keep the length they have */
function foldUnder(chain, isFore, build, lengthShare, ground, slope, share, stretched) {
  const put = (joint, along, up) => {
    jointsAlong[joint] = lerp(jointsAlong[joint], along, share);
    jointsUp[joint] = lerp(jointsUp[joint], up + ground - along * slope, share);
  };
  if (isFore) {
    const forearm = chain.len[2],
      cannon = chain.len[3],
      paws = build.foot !== 'hoof',
      out = paws || stretched,
      elbow = chain.rf + (paws ? 0.05 : 0.01) * lengthShare;
    put(1, chain.rf + 0.13 * lengthShare, 0.17);
    put(2, elbow, paws ? 0.06 : 0.09);
    put(3, elbow + forearm * 0.95, paws ? 0.05 : stretched ? 0.075 : 0.05);
    put(4, elbow + forearm * 0.95 + cannon * (out ? 0.95 : -0.95), 0.025);
  } else {
    const shank = chain.plant ? chain.sh : chain.len[1],
      foot = chain.plant ? chain.ft : chain.len[2],
      stifle = chain.rf + 0.19 * lengthShare,
      hock = stifle - shank * 0.93;
    put(1, stifle, 0.13);
    put(2, hock, 0.045);
    put(3, hock + foot * 0.95, 0.025);
  }
}
/* A LEG THICK WITH FUR (a lynx's), leg: which of the four. Two leaves, one inside the other, so that no end of a stroke
   shows at a joint: the forearm or the gaskin, from high inside the body onto the joint (a mark that went on down the
   shank would cut the corner of a leg that is folded), and the shank, from inside that one through the joint and down
   to the ankle; then a broad paw that lies flat on the ground */
function furLeg(leg, build, size, upperColour, lowerColour) {
  const isFore = leg & 1,
    base = leg * 5,
    upper = base + (isFore ? 2 : 1),
    lower = upper + 1,
    last = base + (isFore ? 4 : 3),
    thick = build.can * size,
    paw = thick * build.furleg,
    middleColour = mix3(upperColour, lowerColour, 0.25),
    between = (from, to, share, places) => lerp(places[from], places[to], share);
  stroke(
    isFore ? legAlong[upper] - 0.02 * size : between(upper, base, 0.8, legAlong),
    isFore ? legUp[upper] + 0.2 * size : between(upper, base, 0.8, legUp), legSide[upper],
    between(upper, lower, 0.3, legAlong), between(upper, lower, 0.3, legUp), between(upper, lower, 0.3, legSide),
    between(upper, lower, 1.2, legAlong), between(upper, lower, 1.2, legUp), legSide[lower],
    (isFore ? build.arm : build.gask) * size * 1.08, upperColour, middleColour, 2, 0.2, 0, 1
  );
  stroke(
    between(lower, upper, 0.75, legAlong), between(lower, upper, 0.75, legUp), between(lower, upper, 0.75, legSide),
    legAlong[lower], legUp[lower], legSide[lower], footAlong[leg], footUp[leg] + 0.01 * size, legSide[last],
    thick * 1.25, upperColour, lowerColour, 2, 0.12, 0, 1
  );
  /* the paw: from beside it long and low, from before it as broad as it is */
  stroke(
    footAlong[leg] - paw * 0.55, footUp[leg] + paw * 0.36, footSide[leg], footAlong[leg] + paw * 0.15,
    footUp[leg] + paw * 0.42, footSide[leg], footAlong[leg] + paw * 0.95, footUp[leg] + paw * 0.3, footSide[leg],
    paw * 0.74, lowerColour, lowerColour, 3, 0.25, 0.004, 1
  );
  stroke(
    footAlong[leg] + paw * 0.5, footUp[leg] + paw * 0.36, footSide[leg] - paw * 0.6, footAlong[leg] + paw * 0.7,
    footUp[leg] + paw * 0.4, footSide[leg], footAlong[leg] + paw * 0.5, footUp[leg] + paw * 0.36,
    footSide[leg] + paw * 0.6, paw * 0.74, lowerColour, lowerColour, 3, 0.25, 0.01, faceOn
  );
}
export function beast(layer, baseOpacity, born, animal, def, time) {
  if (def.wint && W.season === 'winter')
    def =
      def._wd ||
      (def._wd = {
        ...def, coat: def.wint, coat2: def.wint, _b: undefined, _wd: undefined,
        ...(def.woolly ? {deep: def.deep * def.woolly, wool: def.woolly, legc: mix3(def.legc || def.coat, def.wint, 0.5)} : {})
      }); /* a coat that turns white in winter */
  const size = def.size * animal.s,
    build = frame(def),
    lengthShare = def.len,
    bodyLength = lengthShare * size,
    bodyDepth = def.deep * (build.dk || 1) * size,
    topLine = build.top,
    bottomLine = build.bot,
    hump = def.hump || 0,
    kind = build.kind;
  strokes = layer;
  opacity = baseOpacity;
  birth = born;
  strokeSeed = animal.seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  /* one that lies is lower by as much as its belly is off the ground; groundUp: where the ground is, from there */
  /* how far its fore legs and its hind legs have folded: a cow goes down on its knees first and gets up rump first, so in
     between its rump is the higher end; one with paws, or a horse, has its forehand the higher */
  const lieShare = animal.lieShare || 0,
    lieEarly = lerp(lieShare, smooth(0, 0.62, lieShare), 0.7),
    lieLate = lerp(lieShare, smooth(0.38, 1, lieShare), 0.7),
    lieFore = build.upfore ? lieLate : lieEarly,
    lieHind = build.upfore ? lieEarly : lieLate,
    /* up: how the body leans then; down: where the ground is from there, under its middle */
    lieLean = (build.lied * (lieHind - lieFore)) / (build.hf[1] - build.hf[0]),
    lieGround = build.lied * lieHind + lieLean * build.hf[0];
  /* THE TRUNK IS NOT ON RAILS (supple.js): at a walk the shoulders and the croup each rise over the leg that carries
     them and sink between two steps, a quarter of a stride apart, so that the back rocks, and they lean over the feet
     that are down; as it stands its weight goes slowly from side to side, and it breathes. The feet stay where they
     are. At a gallop the body has its own way of going (step), and one that lies, sits up or swims does none of this
     */
  const loose =
      (1 - (animal.gal || 0)) * (1 - lieShare) * (1 - (animal.sitShare || 0)) * (1 - (animal.hu || 0)) *
      (build.hop || animal.pounceClock > 0 ? 0 : 1),
    goes = Math.min(1, animal.v / (0.3 * size)),
    rides = loose * easeOf((build.pace * 1.15) / (build.str * Math.sqrt(size)), 1.8);
  carried(animal.ft, 1, 3, animal.x, animal.z, aheadX, aheadZ, build.hf[1] * size, build.fore.ru * size);
  const foreSide = carriedSide,
    foreDrop = carriedDrop;
  carried(animal.ft, 0, 2, animal.x, animal.z, aheadX, aheadZ, build.hf[0] * size, build.hind.ru * size);
  const swayPitch = (rides * 0.6 * (carriedDrop - foreDrop)) / ((build.hf[1] - build.hf[0]) * size),
    swayUp =
      -rides * 0.6 * foreDrop - swayPitch * build.hf[1] * size +
      loose * 0.002 * size * Math.sin((time * 1.6) / Math.sqrt(size) + animal.ph),
    swaySide =
      rides * 0.13 * (carriedSide + foreSide) + loose * ((1 - goes) * 0.012 * size * drift(time, animal.seed, 1, 0.4));
  originX = animal.x - aheadZ * swaySide;
  originY = animal.by + (animal.gy || 0) - lieGround * size + swayUp;
  originZ = animal.z + aheadX * swaySide;
  const viewX = cam.x - animal.x,
    viewY = cam.y - animal.by - size * 0.6,
    viewZ = cam.z - animal.z,
    eyeDist = Math.hypot(viewX, viewY, viewZ) || 1;
  toEyeX = (viewX / eyeDist) * size;
  toEyeY = (viewY / eyeDist) * size;
  toEyeZ = (viewZ / eyeDist) * size;
  /* how large it stands on the picture: bodyDetail the masses of the body, midDetail what shows from 16 px of body,
     fineDetail from 40 px, largeDetail from 85 px: one the eye looks closer at */
  const screenSize = ((size / eyeDist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    bodyDetail = smooth(0.008, 0.013, screenSize),
    midDetail = smooth(0.02, 0.036, screenSize),
    fineDetail = smooth(0.05, 0.09, screenSize),
    largeDetail = smooth(0.11, 0.2, screenSize);
  const side = -aheadZ * viewX + aheadX * viewZ < 0 ? -1 : 1;
  faceOn = smooth(
    0.75, 0.96, Math.abs(aheadX * viewX + aheadZ * viewZ) / eyeDist
  ); /* which flank is turned to the eye: 1 its right */
  /* THE LIGHT: the flank that is turned to the eye is in the sun, or it is the shaded one; what is under the body, and
     the legs of the far side, are darker */
  const baseY = animal.by,
    seen = animal.sv,
    lightMain = lit(FULL_LIGHT, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], seen, baseY + size, 0.86),
    lightUnder = lit(FULL_LIGHT, [-SUNH[0] * 0.4, 0.1, -SUNH[2] * 0.4], seen * 0.3, baseY);
  const sunShare = 0.5 + 0.5 * side * (-aheadZ * SUNH[0] + aheadX * SUNH[2]),
    nearShade = lerp(0.74, 1.04, sunShare),
    farShade = 0.64;
  const shade = (albedo, factor) =>
      capped([albedo[0] * lightMain[0] * factor, albedo[1] * lightMain[1] * factor, albedo[2] * lightMain[2] * factor]),
    shadeUnder = (albedo, factor) => [
      albedo[0] * lightUnder[0] * factor, albedo[1] * lightUnder[1] * factor, albedo[2] * lightUnder[2] * factor
    ];
  /* THE COAT. A coat with marks is the mix of its two pigments from afar; near by it is plain, and the marks are
     painted on it */
  const coat = def.mark ? mix3(def.coat, def.coat2,
    (MARK_SHARE[def.mark + kind] || 0.3) * (1 - midDetail)) : def.coats ? def.coats[Math.floor(hash(animal.seed,
    3) * def.coats.length)] : def.coat,
    secondColour = /* a zebra is half black: far off a grey, not a pale horse */ def.mark
      ? coat
      : def.pale || kind === 'islandfox' || kind === 'goat'
        ? times(coat, 1.15)
        : def.coat2;
  const isBison = kind === 'bison',
    isIslandFox = kind === 'islandfox',
    isGnu = kind === 'gnu',
    capeAlbedo = isBison ? times(mix3(def.coat, def.coat2, 0.9), 1.2) : coat,
    hindAlbedo = isBison ? mix3(def.coat, def.coat2, 0.35) : coat,
    headAlbedo = isBison
      ? times(def.coat, 0.6)
      : isGnu
        ? times(def.coat, 0.3)
        : def.darkneck || coat,
    legAlbedo = isIslandFox ? RUST : def.legc || times(def.coat, isBison ? 0.5 : 0.68);
  const bodyColour1 = shade(hindAlbedo, nearShade),
    bodyColour2 = shade(isBison ? hindAlbedo : secondColour, nearShade),
    capeColour1 = shade(capeAlbedo, nearShade),
    capeColour2 = shade(isBison ? times(capeAlbedo, 0.8) : secondColour, nearShade),
    headColour1 = shade(headAlbedo, nearShade),
    headColour2 = shade(
      def.darkneck || isBison || isGnu ? headAlbedo : kind === 'goat' && !def.pale ? def.coat2 : secondColour, nearShade
    ),
    legColour = shade(legAlbedo, nearShade * 0.92),
    /* the far side is the darker one to an eye beside it; seen from before or behind there is no far side */
    farLegColour = mix3(shade(legAlbedo, farShade), shade(legAlbedo, nearShade * 0.92), faceOn * 0.75),
    underColour = mix3(
      shade(def.pale ? mix3(def.coat, def.coat2, 0.5) : hindAlbedo, nearShade * 0.66),
      shadeUnder(def.pale ? mix3(def.coat, def.coat2, 0.5) : hindAlbedo, 0.9), 0.22
    );
  const farBodyColour = mix3(shade(hindAlbedo, farShade), bodyColour1, faceOn * 0.75),
    farCapeColour = mix3(shade(capeAlbedo, farShade), capeColour1, faceOn * 0.75),
    darkColour = shade(times(headAlbedo, 0.32), nearShade),
    paleColour = def.pale ? shade(def.coat2, nearShade) : null;
  pitch = animal.pitch + (animal.gp || 0) + (animal.hu || 0) * (build.swt || 0.1) + lieLean + swayPitch;
  const gallop = animal.gal || 0; /* one that swims lies in the water with its forehand high */
  /* THE LEGS: fold each from its root on the body to where its foot is */
  const feet = animal.ft,
    sitShare = build.sit ? animal.sitShare || 0 : 0,
    isSitting = sitShare > 0.002 ? 1 : 0;
  if (isSitting) {
    const sitAngle = build.sita * sitShare;
    rotCos = Math.cos(sitAngle);
    rotSin = Math.sin(sitAngle);
    pivotAlong = build.hind.rf * size;
    pivotUp = build.hind.ru * size;
    shiftAlong = -build.sitb * sitShare * size;
    shiftUp = -build.sitd * sitShare * size;
  }
  rotated = sitting = isSitting;
  for (let i = 0; i < 4; i++) {
    const offset = i * 9,
      isFore = i & 1,
      chain = isFore ? build.fore : build.hind,
      footDx = feet[offset] - originX,
      footDz = feet[offset + 1] - originZ,
      swing = feet[offset + 6],
      swingLift = liftOf(swing);
    let along = (footDx * aheadX + footDz * aheadZ) / size,
      up = (feet[offset + 2] - originY) / size + build.lift * swingLift * (1 + 2.2 * gallop) - along * pitch;
    let footOut = -footDx * aheadZ + footDz * aheadX;
    const rootSide = (i < 2 ? -1 : 1) * build.lat * (isFore ? 1 : 1.08);
    turn(chain.rf * size, chain.ru * size);
    const rootAlong = turnedAlong / size,
      rootUp = turnedUp / size;
    /* one that sits up takes its hands off the ground: onto its knees, or before its chest */
    if (isFore && isSitting && build.hand) {
      const handShare = smooth(0.05, 0.7, sitShare);
      let targetAlong, targetUp;
      if (build.hand === 'knee') {
        targetAlong = legAlong[(i - 1) * 5 + 1] / size + build.hgf;
        targetUp = legUp[(i - 1) * 5 + 1] / size + build.hgu;
      } else {
        turn((chain.rf + build.hgf) * size, (chain.ru + build.hgu) * size);
        targetAlong = turnedAlong / size;
        targetUp = turnedUp / size;
      }
      along = lerp(along, targetAlong, handShare);
      up = lerp(up, targetUp, handShare);
      /* hands that hang before the chest are held close together */
      if (build.hand === 'hang') footOut = lerp(footOut, (i < 2 ? -1 : 1) * 0.055 * size, handShare);
    }
    if (chain.plant) plant(chain, swingLift * (1 + 0.9 * gallop), rootAlong, rootUp, along, up);
    else
      fold(
        chain, swingLift * (1 + 0.9 * gallop), rootAlong, rootUp,
        along - (isFore ? 0.005 : 0.012) * lengthShare + build.fh * 0.5 * swingLift, up + build.fh
      );
    const legLies = isFore ? lieFore : lieHind;
    if (legLies > 0)
      foldUnder(
        chain, isFore, build, lengthShare, lieGround, lieLean, legLies,
        animal.seed < 0.42 && i === (animal.seed < 0.2 ? 1 : 3)
      );
    for (let j = 0; j <= chain.n; j++) {
      legAlong[i * 5 + j] = jointsAlong[j] * size;
      legUp[i * 5 + j] = jointsUp[j] * size;
      legSide[i * 5 + j] = lerp(rootSide, footOut / size, j / chain.n) * size;
    }
    footAlong[i] = lerp(along, jointsAlong[chain.n], legLies) * size;
    footUp[i] = lerp(up, lieGround + 0.012 - jointsAlong[chain.n] * lieLean, legLies) * size;
    footSide[i] = footOut;
  }
  const far = bodyDetail <= 0;
  /* HOW FAR THE TRUNK IS SEEN END-ON. What lies along it is no more than the butt of a stroke there, a shard across the
     animal: it gives way (alongShare) to masses that stand across the body (acrossShare) */
  const eyeAhead = (aheadX * viewX + aheadZ * viewZ) / eyeDist,
    eyeOver = viewY / eyeDist,
    trunkEnd = isSitting ? eyeAhead * rotCos + eyeOver * rotSin : eyeAhead,
    acrossShare = build.hide ? 0 : smooth(0.86, 0.945, Math.abs(trunkEnd)) * bodyDetail,
    alongShare = build.hide ? 1 : 1 - smooth(0.94, 0.982, Math.abs(trunkEnd)) * bodyDetail;
  /* THE BODY, in two masses: the chest, hung from the withers and drawn up behind the ribs, and the loins, from there to
     the croup. A mass is a leaf whose two ends lie above its middle, so that the back stays level and the belly is
     round. From afar, and under a hide, the first is the whole barrel, from the rump to the chest */
  strokeIndex = 0;
  /* near by an elephant is painted whole by elephants.js, and what is as heavy by heavies.js: what stands for them from
     afar gives way to that */
  const isTubes = build.hide === 'elephant' || build.hide === 'heavy',
    afar = isTubes ? 1 - smooth(0.6, 1, bodyDetail) : 1;
  if (afar > 0) {
    const split = build.hide ? 0 : bodyDetail,
      within = (along, share) => lerp(bottomLine(along), topLine(along), share) * size,
      hindEnd = lerp(-0.49, -0.3, split),
      middle = lerp(-0.02, 0.1, split),
      foreEnd = lerp(0.44, 0.475, split);
    stroke(
      hindEnd * bodyLength, within(hindEnd, lerp(0.5, 0.62, split)), 0, middle * bodyLength, within(middle, 0.5), 0,
      foreEnd * bodyLength, within(foreEnd, lerp(0.5, 0.6, split)), 0,
      (topLine(middle) - bottomLine(middle)) * size *
        (build.hide ? lerp(1, 0.6, Math.max(faceOn, smooth(0, 0.8, viewY / eyeDist))) : 1.1),
      mix3(bodyColour1, bodyColour2, 0.2 * split), bodyColour2, 2, 0.25, 0, alongShare * afar
    );
    if (split > 0) {
      strokeIndex = 161;
      stroke(
        -0.5 * bodyLength, within(-0.5, 0.6), 0, -0.17 * bodyLength, within(-0.17, 0.5), 0, 0.16 * bodyLength,
        within(0.16, 0.6), 0, (topLine(-0.17) - bottomLine(-0.17)) * size * 1.1, bodyColour1,
        mix3(bodyColour1, bodyColour2, 0.65), 2, 0.25, 0, split * alongShare
      );
      strokeIndex = 1; /* what follows keeps its brush marks when this one comes in */
    }
  }
  /* the trunk from before or behind: the shoulders, the barrel and the rump, one behind the other, each a round as broad
     as it is there, in the light at the top and in its own shade below; the nearer the eye the paler */
  if (acrossShare > 0)
    for (let k = -1; k <= 1; k++) {
      const place = k * 0.32,
        top = topLine(place) * size,
        bottom = bottomLine(place) * size,
        reach = (top - bottom) * 0.07,
        near = trunkEnd > 0 ? k : -k,
        swell = near > 0 ? Math.sign(trunkEnd) * 0.1 * bodyLength : 0,
        albedo = k > 0 ? capeAlbedo : hindAlbedo;
      strokeIndex = 162 + k;
      stroke(
        place * bodyLength, top + reach * 0.6, 0, place * bodyLength + swell, (top + bottom) * 0.5, 0,
        place * bodyLength, bottom - reach, 0, (top - bottom) * build.wd * (near > 0 ? 1.16 : k ? 1.02 : 1.1),
        shade(albedo, nearShade * (1 + 0.05 * near)), shade(albedo, nearShade * (0.8 + 0.05 * near)), 3, 0.22, 0,
        acrossShare
      );
      /* the coat on the nearest one, as brush marks that fan out from the back: a round alone is a ball of mist */
      for (let j = 0; near > 0 && midDetail > 0 && j < 5; j++) {
        const spread = (j - 2) / 2,
          half = (top - bottom) * build.wd * 0.5,
          tone = nearShade * (1.04 - 0.1 * Math.abs(spread) + (hash(animal.seed, j + 210) - 0.5) * 0.1);
        strokeIndex = 780 + j;
        stroke(
          place * bodyLength + swell, top - (0.04 + 0.1 * Math.abs(spread)) * (top - bottom), spread * half * 0.35,
          place * bodyLength + swell * 1.6, lerp(top, bottom, 0.45), spread * half * 0.78, place * bodyLength + swell,
          bottom + (0.08 + 0.12 * Math.abs(spread)) * (top - bottom), spread * half * 0.74, half * 0.5,
          shade(albedo, tone), shade(albedo, tone * 0.86), 2, 0.5, 0.004, acrossShare * midDetail * 0.7
        );
      }
    }
  strokeIndex = 1;
  /* a muskox's long hair: its body reaches down over its legs */
  if (kind === 'muskox')
    stroke(
      -0.46 * bodyLength, (bottomLine(-0.45) + 0.03) * size, 0, -0.02 * bodyLength, (bottomLine(0) + 0.02) * size, 0,
      0.43 * bodyLength, (bottomLine(0.4) + 0.04) * size, 0, 0.17 * size, bodyColour1, bodyColour1, 2, 0.3, 0, alongShare
    );
  /* the hump over the shoulders */
  if (hump > 0.04) {
    const humpWidth = (0.16 + hump * 0.8) * size;
    stroke(
      -0.1 * bodyLength, (topLine(-0.1) - 0.05) * size, 0, 0.2 * bodyLength, size - humpWidth * 0.5, 0,
      0.47 * bodyLength, (build.nbu + 0.02) * size, 0, humpWidth, capeColour1, capeColour2, 2, 0.3, 0, alongShare
    );
  }
  /* a marmot that sits bolt upright is a pear: broad where it sits, its thighs out to both sides */
  if (build.hand === 'hang' && isSitting) {
    const seatUp = lieGround * size + (animal.by - originY) + 0.02 * size,
      seatAlong = pivotAlong + shiftAlong;
    sitting = 0;
    strokeIndex = 168;
    stroke(
      seatAlong + 0.05 * size, seatUp - 0.08 * size, 0, seatAlong + 0.1 * size, seatUp + 0.42 * size, 0,
      seatAlong + 0.02 * size, seatUp + 1.15 * size, 0, bodyDepth * 1.42, bodyColour1, bodyColour2, 2, 0.25, 0.01,
      sitShare
    );
    sitting = 1;
  }
  /* THE NECK AND THE HEAD: up when it looks about, down in the grass when it grazes */
  const grazeShare = animal.g,
    neckLength = def.neck * build.nl,
    headLength = def.head * (build.hs || 1),
    headDepth = build.hdd * headLength,
    neckBaseAlong = build.nbf * lengthShare,
    neckBaseUp = build.nbu,
    neckAngleUp = build.up,
    neckAngleGraze = Math.asin(
      clamp((0.05 - neckBaseUp - headLength * Math.sin(build.graze)) / neckLength, -1, Math.sin(neckAngleUp))
    );
  /* it nods as it walks, twice a stride; at a gallop once, the head going down as the fore feet land; a head carried
     high (headRaise: one that swims) */
  const headRaise = animal.hu || 0,
    nod =
      Math.sin(animal.cycle * 2 * TAU + 1) * 0.04 * Math.min(1, (animal.v * 3) / size) * (1 - gallop) -
      Math.cos(animal.cycle * TAU - 0.05 * TAU) * 0.09 * gallop * (1 - headRaise),
    sitTurn = isSitting ? build.sita * sitShare : 0,
    browse = animal.b || 0,
    browsing =
      browse > 0.01
        ? (reachUp(
          def, build, animal.bu + 0.035 * Math.sin(time * 1.7 + animal.ph) * (1 + Math.sin(time * 0.43 + animal.ph * 3))
        ),
          1)
        : 0,
    neckAngleBrowse = browsing ? lerp(neckAngleUp, reachNeck, browse) : neckAngleUp,
    faceAngleBrowse = browsing ? lerp(build.face, reachFace, browse) : build.face,
    napShare = animal.napShare || 0,
    stirs = (1 - napShare) * (1 - gallop) * (1 - browse) * (1 - headRaise),
    /* a bison, an ox, a muskox: the head hangs below the back; lying down it has to be held up, or it is in the ground */
    hangsHead = build.foot === 'hoof' && build.up < 0.3,
    neckAngleNap = napShare
      ? Math.asin(clamp((lieGround + headDepth * 0.55 - neckBaseUp) / neckLength, -1, Math.sin(neckAngleUp)))
      : 0,
    neckAngle =
      lerp(lerp(neckAngleBrowse, neckAngleGraze, grazeShare), neckAngleNap, napShare) +
      nod * (1 - browse) +
      /* the neck gives as the shoulders rock; awake it is carried now a little higher, now lower */
      -0.8 * swayPitch +
      stirs * 0.055 * drift(time, animal.seed, 4, 0.45) * (1 - grazeShare) +
      headRaise * (Math.max(neckAngleUp, build.swn || 0.92) - neckAngleUp) +
      /* one that lies awake looks about over its paws */
      (build.foot !== 'hoof' ? 0.45 : hangsHead ? 0.5 : 0.1) * lieShare * (1 - napShare) * (1 - grazeShare) -
      sitTurn * build.sitn,
    faceAngle =
      lerp(lerp(faceAngleBrowse, build.graze, grazeShare), -0.1, napShare) +
      (hangsHead ? 0.45 : 0) * lieShare * (1 - napShare) * (1 - grazeShare) +
      stirs * (0.05 * drift(time, animal.seed, 5, 0.6) * (1 - grazeShare) +
        0.06 * drift(time, animal.seed, 6, 2.6) * grazeShare) +
      headRaise * ((build.swf || -0.12) - build.face) -
      sitTurn,
    faceCos = Math.cos(faceAngle),
    faceSin = Math.sin(faceAngle);
  /* a heavy animal with its head on the ground puts it out before its feet: its short neck straight down is folded
     under its breast. A horse, a moose and the deer have a neck long enough */
  const hasShortNeck = build.hide === 'heavy' && !LONG_NECK[kind],
    putOut = hasShortNeck ? 0.2 * (1 - (1 - grazeShare) * (1 - napShare)) : 0,
    pollAlong = (neckBaseAlong + putOut + neckLength * Math.cos(neckAngle)) * size,
    pollUp = (neckBaseUp + neckLength * Math.sin(neckAngle)) * size,
    headLengthMetres = headLength * size,
    headDepthMetres = headDepth * size,
    headMidAlong = pollAlong + faceSin * headDepthMetres * 0.3,
    headMidUp = pollUp - faceCos * headDepthMetres * 0.3; /* the poll, and the middle of the head below it */
  strokeIndex = 4;
  {
    /* a thick neck on a round back begins deep inside it, or its blunt end stands out behind the shoulders */
    const isDeep = DEEP_NECK[kind] === 1,
      neckStartAlong = (neckBaseAlong - (isDeep ? 0.24 : 0.09)) * size,
      neckStartUp = (neckBaseUp - (isDeep ? 0.1 : 0.04)) * size,
      /* a dog's neck takes the colour the trunk has at its shoulders, where that is the paler one */
      neckColour =
        kind === 'dog' && def.coat2[1] > def.coat[1]
          ? mix3(capeColour1, bodyColour2, 0.75)
          : def.darkneck ? mix3(capeColour1, headColour1, 0.7) : capeColour1,
      jawAlong = headMidAlong + faceCos * headLengthMetres * 0.1,
      jawUp = headMidUp + faceSin * headLengthMetres * 0.1,
      neckDx = jawAlong - neckStartAlong,
      neckDu = jawUp - neckStartUp,
      neckLen = Math.hypot(neckDx, neckDu) || 1,
      neckBow = neckLength * size * 0.07 * (1 - grazeShare);
    /* the neck is a stroke that thins to a point past the head: the head hides the point. Under a hide it is only what
       is seen from afar, and ends at the jaw */
    const past = build.hide ? 1.02 : 1.3,
      /* a neck held out toward the eye is seen end-on as the trunk is */
      neckSeen =
        1 -
        smooth(0.93, 0.985, Math.abs((neckDx * eyeAhead + neckDu * eyeOver) / neckLen)) * (build.hide ? 0 : bodyDetail);
    stroke(
      neckStartAlong, neckStartUp, 0, neckStartAlong + neckDx * past * 0.5 - (neckDu / neckLen) * neckBow,
      neckStartUp + neckDu * past * 0.5 + (neckDx / neckLen) * neckBow, 0, neckStartAlong + neckDx * past,
      neckStartUp + neckDu * past, 0, build.nk * bodyDepth, neckColour, headColour1, 1, 0.25, 0, neckSeen * afar
    );
    /* and it broadens into the shoulders: a mass from inside the chest, broadest where the neck leaves it */
    if (build.flare && bodyDetail > 0 && !build.hide) {
      const fromAlong = (neckBaseAlong - 0.09) * size,
        fromUp = (neckBaseUp - 0.04) * size,
        dx = jawAlong - fromAlong,
        du = jawUp - fromUp;
      strokeIndex = 160;
      stroke(
        fromAlong - 0.24 * size, fromUp - 0.12 * size, 0, fromAlong + dx * 0.05 - 0.01 * size,
        fromUp + du * 0.05 - 0.05 * size, 0, fromAlong + dx * 0.66, fromUp + du * 0.66, 0, build.flare * bodyDepth,
        def.darkneck ? mix3(capeColour1, headColour1, 0.7) : kind === 'dog' ? neckColour : capeColour1,
        headColour1, 2, 0.25, 0, bodyDetail * neckSeen
      );
      strokeIndex = 5;
    }
    headOriginAlong = headMidAlong;
    headOriginUp = headMidUp;
    headCos = faceCos;
    headSin = faceSin;
    headLengthScale = headLengthMetres;
    headDepthScale = headDepthMetres;
    /* headcoat: the head alone has a colour of its own, not the neck */
    const own = def.headcoat && shade(def.headcoat, nearShade);
    HEAD[build.head](
      animal, def, build, shade, nearShade, side, own || headColour1, own || headColour2, def.headcoat || headAlbedo,
      bodyDetail, midDetail,
      fineDetail, afar
    );
  }
  /* from afar a leg is one line */
  const farLeg = (i, share) => {
    const upper = i * 5 + (i & 1 ? 2 : 1),
      colour = (i < 2 ? -1 : 1) === side ? legColour : farLegColour;
    strokeIndex = 10 + i * 6;
    stroke(
      legAlong[upper], legUp[upper], legSide[upper], legAlong[upper + 1], legUp[upper + 1], legSide[upper + 1],
      footAlong[i], footUp[i], footSide[i], build.can * size * 1.5, colour, colour, 1, 0.3, 0, share
    );
  };
  /* a zebra, a tiger, a cheetah: all but the head is painted as one hide (hides.js); an elephant (elephants.js) and what is as
     heavy (heavies.js) whole */
  if (build.hide && !far) {
    const parts = hideParts;
    parts.coat = coat;
    parts.neckAlong = neckBaseAlong * size;
    parts.neckUp = neckBaseUp * size;
    parts.pollAlong = headMidAlong;
    parts.pollUp = headMidUp;
    hideView.side = side;
    hideView.ahead = (aheadX * viewX + aheadZ * viewZ) / eyeDist;
    hideView.beside = (-aheadZ * viewX + aheadX * viewZ) / eyeDist;
    hideView.over = viewY / eyeDist;
    hideDetail.bodyDetail = bodyDetail;
    hideDetail.midDetail = midDetail;
    hideDetail.fineDetail = fineDetail;
    hideDetail.largeDetail = largeDetail;
    hideView.sunAlong = aheadX * SUNH[0] + aheadZ * SUNH[2];
    hideView.sunSide = -aheadZ * SUNH[0] + aheadX * SUNH[2];
    if (isTubes && afar > 0) for (let i = 0; i < 4; i++) farLeg(i, afar);
    if (build.hide === 'heavy') {
      const own = heavyParts;
      own.neckAlong = neckBaseAlong;
      own.neckUp = neckBaseUp;
      own.headAlong = headMidAlong / size;
      own.headUp = headMidUp / size;
      own.faceCos = faceCos;
      own.faceSin = faceSin;
      own.headLong = headLength;
      own.ground = lieGround;
      own.lying = lieShare;
      own.gallop = gallop;
      heavy(animal, def, build, size, time, HIDE_HAND, hideView, hideDetail, shade, own);
      return;
    }
    if (kind === 'elephant') {
      const skull = elephantParts;
      skull.pollAlong = pollAlong / size;
      skull.pollUp = pollUp / size;
      skull.restAlong = neckBaseAlong + neckLength * Math.cos(neckAngleUp);
      skull.restUp = neckBaseUp + neckLength * Math.sin(neckAngleUp);
      skull.tilt = faceAngle - build.face;
      skull.ground = lieGround;
      skull.graze = grazeShare;
      skull.browse = browse;
      skull.leaf = animal.bu;
      skull.lying = lieShare;
      elephant(animal, def, build, size, time, HIDE_HAND, hideView, hideDetail, shade, skull);
      return;
    }
    hide(
      animal, def, build, size, bodyLength, time, HIDE_HAND, hideView, hideDetail, nearShade, shade, parts
    );
    return;
  }
  /* THE LEGS, each in two parts and a foot. From afar a leg is one line */
  sitting = 0;
  for (let i = 0; i < 4; i++) {
    const isFore = i & 1,
      base = i * 5,
      lastJoint = isFore ? 4 : 3,
      upperJoint = isFore ? 2 : 1,
      lowerJoint = upperJoint + 1,
      nearSide = (i < 2 ? -1 : 1) === side,
      /* hands that hang before a pale chest are dark, both of them */
      isHand = isFore && isSitting && build.hand === 'hang',
      colour = isHand
        ? mix3(nearSide ? legColour : farLegColour, darkColour, 0.55 * sitShare)
        : nearSide ? legColour : farLegColour,
      upperColour = nearSide ? (isFore ? capeColour1 : bodyColour1) : isFore ? farCapeColour : farBodyColour;
    strokeIndex = 10 + i * 6;
    if (build.furleg && !far) {
      /* a cat's feet are as pale as its flanks, an island fox's legs are red */
      if (isIslandFox) furLeg(i, build, size, mix3(upperColour, colour, 0.55), colour);
      else furLeg(i, build, size, upperColour, mix3(colour, upperColour, 0.5));
      continue;
    }
    if (far) {
      farLeg(i, 1);
      continue;
    }
    /* the arms of a marmot that sits upright: from before, their bones lie one behind the other and make a jagged patch.
       There each is a forearm down the chest and a small dark hand; from behind there is nothing of them */
    const legShown = isHand ? 1 - faceOn * sitShare : 1;
    if (isHand && faceOn > 0) {
      const own = i === 1 ? -1 : 1,
        shown = faceOn * sitShare * smooth(0.2, 0.6, eyeAhead);
      strokeIndex = 440 + i * 2;
      stroke(
        footAlong[i] - 0.06 * size, footUp[i] + 0.44 * size, own * 0.27 * size, footAlong[i], footUp[i] + 0.2 * size,
        own * 0.2 * size, footAlong[i] + 0.02 * size, footUp[i] - 0.02 * size, own * 0.07 * size, 0.17 * size,
        times(upperColour, 0.9), times(upperColour, 0.74), 2, 0.3, 0.06, shown
      );
      stroke(
        footAlong[i] + 0.02 * size, footUp[i] + 0.07 * size, own * 0.1 * size, footAlong[i] + 0.03 * size,
        footUp[i] - 0.01 * size, own * 0.07 * size, footAlong[i] + 0.02 * size, footUp[i] - 0.1 * size,
        own * 0.055 * size, 0.09 * size, colour, colour, 2, 0.25, 0.09, shown
      );
      strokeIndex = 13 + i * 6;
    }
    const boneAlong = legAlong[base + lowerJoint] - legAlong[base + upperJoint],
      boneUp = legUp[base + lowerJoint] - legUp[base + upperJoint],
      isPad = build.th > 0 && !isFore,
      /* the forearm and the gaskin grow out of the body, and thin out on the cannon below the joint: it is one leg */
      rise = isPad ? 0 : 0.25,
      down = isPad ? 0 : 0.3;
    stroke(
      lerp(legAlong[base + upperJoint], legAlong[base + upperJoint - 1], rise),
      lerp(legUp[base + upperJoint], legUp[base + upperJoint - 1], rise), legSide[base + upperJoint],
      legAlong[base + upperJoint] + boneAlong * 0.55, legUp[base + upperJoint] + boneUp * 0.55,
      (legSide[base + upperJoint] + legSide[base + lowerJoint]) * 0.5,
      isPad
        ? legAlong[base + lowerJoint] + boneAlong * 0.14
        : lerp(legAlong[base + lowerJoint], legAlong[base + lastJoint], down),
      isPad
        ? legUp[base + lowerJoint] + boneUp * 0.14
        : lerp(legUp[base + lowerJoint], legUp[base + lastJoint], down),
      legSide[base + lowerJoint], (isFore ? build.arm : build.gask) * size * (1 - 0.3 * lieShare), upperColour, colour,
      1, 0.3, 0, legShown
    );
    stroke(
      legAlong[base + lowerJoint], legUp[base + lowerJoint], legSide[base + lowerJoint],
      (legAlong[base + lowerJoint] + legAlong[base + lastJoint]) * 0.5,
      (legUp[base + lowerJoint] + legUp[base + lastJoint]) * 0.5,
      (legSide[base + lowerJoint] + legSide[base + lastJoint]) * 0.5, lerp(legAlong[base + lastJoint], footAlong[i], 0.4),
      lerp(legUp[base + lastJoint], footUp[i], 0.4), legSide[base + lastJoint], build.can * size, colour, colour, 0,
      0.3, 0, legShown
    );
    if (build.foot === 'paw')
      stroke(
        legAlong[base + lastJoint] - build.can * size * 0.3, legUp[base + lastJoint], legSide[base + lastJoint],
        footAlong[i] + build.can * size * 0.2, footUp[i] + build.fh * size * 0.5, footSide[i],
        footAlong[i] + build.can * size * 1.1, footUp[i] + build.fh * size * 0.3, footSide[i], build.can * size * 1.05,
        colour, colour, 2, 0.3, 0, legShown
      );
    else
      stroke(
        legAlong[base + lastJoint], legUp[base + lastJoint], legSide[base + lastJoint],
        (legAlong[base + lastJoint] + footAlong[i]) * 0.5, (legUp[base + lastJoint] + footUp[i]) * 0.5, footSide[i],
        footAlong[i] + build.fh * size * 0.15, footUp[i], footSide[i], build.can * size * 1.3, colour, colour, 0, 0.3,
        0, 1
      );
  }
  if (far) {
    sitting = isSitting;
    return;
  }
  const besideEye = (-aheadZ * viewX + aheadX * viewZ) / eyeDist,
    /* seen end-on a thigh is not as broad as from the side */
    endOn = lerp(1, 0.62, smooth(0.55, 0.95, Math.abs(aheadX * viewX + aheadZ * viewZ) / eyeDist));
  /* the haunch and the shoulder of each side: they go with the leg under them */
  for (let flank = -1; flank <= 1; flank += 2) {
    const nearSide = flank === side,
      /* the tops of the far ones lie lower, or an eye above it sees them stand out over the back */
      sunk = 0.35 * smooth(0.05, -0.5, flank * besideEye),
      hindLeg = flank < 0 ? 0 : 2,
      foreLeg = hindLeg + 1,
      flankWidth = (size * 0.3 * def.deep * (build.dk || 1)) / 0.46;
    strokeIndex = 40 + (flank + 1) * 2; /* three strokes to a side at most */
    if (build.th) {
      const w = flankWidth * build.hq,
        fromAlong = legAlong[hindLeg * 5],
        fromUp = legUp[hindLeg * 5],
        toAlong = legAlong[hindLeg * 5 + 1],
        toUp = legUp[hindLeg * 5 + 1],
        toSide = legSide[hindLeg * 5 + 1]; /* a leg folded under it: the thigh, from the hip forward to the knee */
      stroke(
        fromAlong - w * 0.3, fromUp + w * 0.22, flank * build.lat * size * 0.8, (fromAlong + toAlong) * 0.5 - w * 0.06,
        (fromUp + toUp) * 0.5 + w * 0.1, (flank * build.lat * size * 0.8 + toSide) * 0.5, toAlong + w * 0.16,
        toUp - w * 0.1, toSide, w, nearSide ? bodyColour1 : farBodyColour, nearSide ? bodyColour2 : farBodyColour, 2,
        0.3, 0, bodyDetail * alongShare
      );
      /* from before or behind: down the side of the body to the knee */
      if (alongShare < 1) {
        const tone = nearSide ? nearShade : lerp(farShade, nearShade, 0.6);
        strokeIndex = 786 + (flank + 1) / 2;
        stroke(
          fromAlong, fromUp + w * 0.3, flank * build.lat * size * 0.9, (fromAlong + toAlong) * 0.5,
          (fromUp + toUp) * 0.5, flank * build.lat * size * 1.25, toAlong, toUp - w * 0.35, toSide, w * 0.72,
          shade(hindAlbedo, tone * 1.02), shade(hindAlbedo, tone * 0.82), 2, 0.3, 0, bodyDetail * (1 - alongShare)
        );
      }
    } else {
      const w = flankWidth * build.hq,
        side0 = flank * build.lat * size * 0.8,
        joint = hindLeg * 5,
        stifleAlong = legAlong[joint + 1],
        stifleUp = legUp[joint + 1],
        hockAlong = legAlong[joint + 2],
        hockUp = legUp[joint + 2],
        /* how far the leg has carried the thigh from where it hangs as the animal stands */
        carried = stifleAlong - lerp(-0.25, -0.33, build.col) * bodyLength,
        c1 = nearSide ? bodyColour1 : farBodyColour,
        c2 = nearSide ? bodyColour2 : farBodyColour;
      /* the buttock, from under the croup down the back of the thigh to the hock */
      stroke(
        -0.41 * bodyLength, topLine(-0.41) * size - w * (0.6 + sunk), side0,
        -0.49 * bodyLength + w * 0.34 + carried * 0.2, lerp(topLine(-0.45) * size, hockUp, 0.42),
        (side0 + legSide[joint + 2]) * 0.5, hockAlong + w * 0.05, hockUp + w * 0.1, legSide[joint + 2],
        w * (build.furleg && !isIslandFox ? 0.84 : 0.62), c1, build.furleg ? mix3(c1, c2, 0.3) : c2, 2, 0.3, 0,
        bodyDetail * (1 - lieHind)
      );
      /* the thigh, from the croup, as broad as from the stifle to the buttock, down into the gaskin, whose colour it
         takes on; legs of another colour (a musk ox's) keep it to themselves */
      stroke(
        -0.35 * bodyLength, topLine(-0.35) * size - w * (0.55 + sunk), side0, -0.37 * bodyLength + carried * 0.5,
        lerp(topLine(-0.37) * size, stifleUp, 0.7), (side0 + legSide[joint + 1]) * 0.5,
        lerp(stifleAlong, hockAlong, 0.6), lerp(stifleUp, hockUp, 0.6), legSide[joint + 2], w * 1.1 * endOn, c1,
        mix3(
          c1, nearSide ? legColour : farLegColour,
          def.legc ? 0.08 : isIslandFox ? 0.35 : build.furleg ? 0 : 0.6
        ), 2, 0.3, 0.004, bodyDetail * (1 - lieHind)
      );
      /* of one that lies the haunch is one mass with the rump, from the croup forward and down to the stifle on the
         ground, and the buttock behind it goes down to the hock */
      if (lieHind > 0) {
        strokeIndex = 164 + (flank + 1);
        stroke(
          -0.47 * bodyLength, topLine(-0.45) * size - w * 0.42, side0, -0.49 * bodyLength + w * 0.26,
          lerp(topLine(-0.45) * size, hockUp, 0.5), side0, -0.4 * bodyLength + w * 0.1, hockUp + w * 0.02,
          legSide[joint + 2], w * 0.72, c1, mix3(c1, c2, 0.4), 2, 0.3, 0, bodyDetail * lieHind
        );
        stroke(
          -0.44 * bodyLength, topLine(-0.44) * size - w * (0.34 + sunk), side0, lerp(-0.4 * bodyLength, stifleAlong, 0.48),
          lerp(topLine(-0.36) * size, stifleUp, 0.52), side0, stifleAlong + w * 0.12, stifleUp - w * 0.12,
          legSide[joint + 1], w * 1.02 * endOn, c1, mix3(c1, c2, 0.4), 2, 0.3, 0.004, bodyDetail * lieHind
        );
      }
    }
    {
      strokeIndex = 40 + (flank + 1) * 2 + (build.th ? 1 : 2); /* its own marks, whatever the haunch was painted with */
      turn(0.16 * bodyLength, topLine(0.16) * size - flankWidth * build.sq * (0.34 + sunk));
      const fromAlong = turnedAlong,
        fromUp = turnedUp,
        toAlong = legAlong[foreLeg * 5 + 2],
        toUp = legUp[foreLeg * 5 + 2],
        toSide = legSide[foreLeg * 5 + 2];
      stroke(
        fromAlong, fromUp, flank * build.lat * size * 0.8, (fromAlong + toAlong) * 0.5 + (0.07 * size * def.deep) / 0.5,
        (fromUp + toUp) * 0.5 + 0.02 * size, (flank * build.lat * size * 0.8 + toSide) * 0.5, toAlong,
        toUp - 0.03 * size, toSide, flankWidth * build.sq * 0.88, nearSide ? capeColour1 : farCapeColour,
        nearSide ? capeColour2 : farCapeColour, 2, 0.3, 0, bodyDetail
      );
    }
  }
  sitting = isSitting;
  /* the line of the back, in the light from above */
  strokeIndex = 48;
  {
    const w = (topLine(0) - bottomLine(0)) * size * 0.36;
    stroke(
      -0.43 * bodyLength, topLine(-0.43) * size - w * 0.6, 0, -0.08 * bodyLength, topLine(-0.08) * size - w * 0.5, 0,
      0.32 * bodyLength, topLine(0.32) * size - w * 0.5, 0, w, shade(hindAlbedo, Math.min(nearShade * 1.12, 1.15)),
      bodyColour2, 2, 0.3, 0.01, bodyDetail * alongShare
    );
  }
  /* the belly, in its own shade; the face, so that the head has a front as well as a side */
  strokeIndex = 50;
  {
    /* one that sits bolt upright shows it: broad, and in the light */
    const upright = build.hand === 'hang' ? sitShare : 0,
      w = (topLine(0) - bottomLine(0)) * size * lerp(0.2, 0.62, upright),
      bellyColour = upright ? mix3(underColour, shade(def.coat2, nearShade * 1.05), upright) : underColour;
    stroke(
      -0.34 * bodyLength, bottomLine(-0.34) * size + w * 0.85, 0, 0, bottomLine(0) * size + w * 0.55, 0,
      0.32 * bodyLength, bottomLine(0.32) * size + w * 0.9, 0, w, bellyColour, bellyColour, 2, 0.45, 0.02,
      bodyDetail * alongShare
    );
  }
  /* THE TAIL */
  {
    const tailRootAlong = -0.47 * bodyLength,
      tailRootUp = (topLine(-0.47) - 0.03) * size,
      tailSwing = swishOf(time, animal) * size * 0.04,
      tipSwing = swishOf(time, animal, 0.25) * size * 0.04,
      tailKind = build.tail,
      tailColour = shade(def.mane || times(def.coat, 0.6), nearShade),
      /* of one that lies the tail is on the ground: no lower than that */
      floor = lieHind > 0 ? (lieGround - lieLean * -0.55 * lengthShare + 0.03) * size : -1e9,
      onFloor = up => (up < floor ? lerp(up, floor, lieHind) : up);
    strokeIndex = 54;
    if (tailKind === 'tuft')
      stroke(
        tailRootAlong, tailRootUp, 0, tailRootAlong - 0.05 * size, onFloor(tailRootUp - 0.26 * size), tailSwing,
        tailRootAlong - lerp(0.035, 0.2, lieHind) * size, onFloor(tailRootUp - 0.5 * size), tipSwing * 2, size * 0.035,
        tailColour, tailColour, 1, 0.4, 0, bodyDetail
      );
    else if (tailKind === 'switch') {
      const stream = gallop * size; /* at a gallop it streams out behind */
      stroke(
        tailRootAlong, tailRootUp, 0, tailRootAlong - 0.05 * size - stream * 0.08,
        tailRootUp - 0.14 * size + stream * 0.05, tailSwing * 0.5, tailRootAlong - 0.06 * size - stream * 0.2,
        tailRootUp - 0.3 * size + stream * 0.16, tailSwing, size * 0.04, tailColour, tailColour, 1, 0.4, 0, bodyDetail
      );
      stroke(
        tailRootAlong - 0.055 * size - stream * 0.14, tailRootUp - 0.22 * size + stream * 0.11, tailSwing * 0.8,
        tailRootAlong - 0.075 * size - stream * 0.34, tailRootUp - 0.43 * size + stream * 0.24, tipSwing * 1.5,
        tailRootAlong - 0.06 * size - stream * 0.52, tailRootUp - 0.64 * size + stream * 0.3, tipSwing * 2,
        size * 0.075, tailColour, tailColour, 2, 0.45, 0, bodyDetail
      );
    }
    else if (tailKind === 'brush')
      stroke(
        tailRootAlong + 0.03 * size, tailRootUp - 0.03 * size, 0, tailRootAlong - 0.2 * size, tailRootUp - 0.14 * size,
        tailSwing, tailRootAlong - 0.44 * size, tailRootUp - 0.3 * size, tipSwing * 2, bodyDepth * 0.5, bodyColour1,
        times(bodyColour1, 1.2), 2, 0.3, 0, bodyDetail
      );
    else if (tailKind === 'long')
      stroke(
        tailRootAlong, tailRootUp, 0, tailRootAlong - 0.24 * size, onFloor(tailRootUp - 0.4 * size), tailSwing,
        tailRootAlong - lerp(0.46, 0.62, lieHind) * size, onFloor(tailRootUp - lerp(0.3, 0.42, lieHind) * size),
        tipSwing * lerp(2, 3, lieHind), size * 0.06, bodyColour1, bodyColour1, 0,
        0.3, 0, bodyDetail
      );
    else if (tailKind === 'bob')
      stroke(
        tailRootAlong + 0.1 * size, tailRootUp - 0.1 * size, 0, tailRootAlong - 0.03 * size,
        tailRootUp - 0.1 * size, tailSwing * 0.4, tailRootAlong - 0.075 * size, tailRootUp - 0.25 * size,
        tailSwing * 0.8, size * 0.1, bodyColour1, bodyColour1, 0, 0.1, 0, bodyDetail
      );
  }
  if (midDetail <= 0) return;
  /* NEAR BY. The pale rump and belly of the kinds that have them */
  if (def.pale) {
    strokeIndex = 62;
    /* the rump: broad to an eye behind it, from the side no more than the edge of the buttock */
    const behind = smooth(0.15, 0.85, -(aheadX * viewX + aheadZ * viewZ) / eyeDist);
    stroke(
      -0.45 * bodyLength, (topLine(-0.47) - 0.09) * size, 0, -0.482 * bodyLength, (topLine(-0.47) - 0.2) * size, 0,
      -0.46 * bodyLength, (topLine(-0.47) - 0.34) * size, 0, bodyDepth * lerp(kind === 'saiga' ? 0.09 : 0.17, 0.46, behind), paleColour,
      paleColour, 2, 0.4, lerp(0.09, 0.16, behind), midDetail
    );
    /* the belly: it passes under the thigh and the shoulder, so that its two ends are not seen */
    const w = (topLine(0) - bottomLine(0)) * size * 0.24,
      bellyColour = mix3(paleColour, bodyColour1, 0.25);
    stroke(
      -0.38 * bodyLength, bottomLine(-0.38) * size + w * 0.9, 0, 0, bottomLine(0) * size + w * 0.38, 0,
      0.34 * bodyLength, bottomLine(0.34) * size + w * 0.7, 0, w, bellyColour, bellyColour, 2, 0.6, 0.045,
      midDetail * alongShare
    );
  }
  /* a wild goat, an ibex, a chamois: the coat passes into a paler belly, with a dark line between the two */
  if (kind === 'goat' && !def.pale) {
    const w = (topLine(0) - bottomLine(0)) * size * 0.26,
      paler = shade(times(def.coat, 1.35), nearShade),
      line = shade(times(def.coat, 0.5), nearShade);
    strokeIndex = 62;
    stroke(
      -0.36 * bodyLength, bottomLine(-0.36) * size + w * 0.8, 0, 0, bottomLine(0) * size + w * 0.4, 0,
      0.34 * bodyLength, bottomLine(0.34) * size + w * 0.7, 0, w, paler, paler, 2, 0.6, 0.04,
      midDetail * alongShare * 0.8
    );
    stroke(
      -0.34 * bodyLength, bottomLine(-0.34) * size + w * 1.25, 0, 0, bottomLine(0) * size + w * 0.92, 0,
      0.32 * bodyLength, bottomLine(0.32) * size + w * 1.2, 0, w * 0.34, line, line, 2, 0.6, 0.045,
      midDetail * alongShare * 0.8
    );
  }
  /* the short tail, pale under it on the kinds with a pale rump */
  if (build.tail === 'flag' || build.tail === 'stub') {
    const tailColour = def.pale ? paleColour : shade(times(def.coat, 0.72), nearShade),
      tailRootAlong = -0.465 * bodyLength,
      tailRootUp = (topLine(-0.47) - 0.07) * size,
      tailScale = build.tail === 'stub' ? 0.5 : 1;
    strokeIndex = 66;
    stroke(
      tailRootAlong, tailRootUp, 0, tailRootAlong - 0.04 * size * tailScale, tailRootUp - 0.1 * size * tailScale, 0,
      tailRootAlong - 0.045 * size * tailScale, tailRootUp - 0.22 * size * tailScale, 0, size * 0.04 + bodyDepth * 0.07,
      tailColour, tailColour, 1, 0.4, 0.17, midDetail
    );
  }
  if (build.tail === 'tuft') {
    const tailRootAlong = -0.47 * bodyLength,
      tailRootUp = (topLine(-0.47) - 0.03) * size,
      tailSwing = swishOf(time, animal) * size * 0.04,
      tipSwing = swishOf(time, animal, 0.25) * size * 0.04,
      out = lieHind * 0.18 * size,
      floor = lieHind > 0 ? (lieGround + lieLean * 0.55 * lengthShare + 0.035) * size : -1e9,
      onFloor = up => (up < floor ? lerp(up, floor, lieHind) : up);
    strokeIndex = 67;
    stroke(
      tailRootAlong - 0.04 * size - out * 0.7, onFloor(tailRootUp - 0.42 * size), tipSwing * 1.7,
      tailRootAlong - 0.035 * size - out, onFloor(tailRootUp - 0.5 * size), tipSwing * 2,
      tailRootAlong - 0.03 * size - out * 1.4, onFloor(tailRootUp - 0.6 * size), tipSwing * 2.3,
      size * 0.075, darkColour, darkColour, 2, 0.4, 0, midDetail
    );
  }
  /* hooves */
  if (build.foot === 'hoof') {
    const hoofColour = shade(times(legAlbedo, 0.4), nearShade);
    for (let i = 0; i < 4; i++) {
      strokeIndex = 80 + i;
      stroke(
        footAlong[i] - build.fh * size * 0.1, footUp[i] + build.fh * size * 0.6, footSide[i], footAlong[i],
        footUp[i] + build.fh * size * 0.3, footSide[i], footAlong[i] + build.fh * size * 0.15, footUp[i], footSide[i],
        build.can * size * 1.45, hoofColour, hoofColour, 0, 0.3, 0.02, midDetail
      );
    }
  }
  /* LARGE ON THE PICTURE. The masses alone are flat marks with pointed ends there. The coat as hair that lies back
     along the flank, lighter where the back turns up to the light and darker toward the belly, so that the barrel is
     round; under the head a jaw in shade, and light along the bridge of the nose */
  if (largeDetail > 0) {
    const alongFlank = largeDetail * (1 - faceOn),
      flankSide = side * build.lat * size * 0.8,
      hairLength = 0.13 * bodyLength,
      seed = animal.seed;
    for (let i = 0; alongFlank > 0 && i < COAT_HAIRS; i++) {
      const row = i % 4,
        column = (i - row) / 4,
        place = lerp(-0.34, 0.28, (column + 0.5 * (row & 1) + hash(seed, i + 60) * 0.5) / (COAT_HAIRS / 4)),
        level = lerp(0.22, 0.82, (row + hash(seed, i + 80)) / 4),
        top = topLine(place),
        bottom = bottomLine(place),
        up = lerp(bottom, top, level) * size,
        droop = (0.5 - level) * 0.05 * size - 0.012 * size,
        albedo = place > 0.08 ? capeAlbedo : hindAlbedo,
        tone = nearShade * (0.9 + 0.2 * level + (hash(seed, i + 100) - 0.5) * 0.08),
        colour = shade(albedo, Math.min(tone, 1.15));
      strokeIndex = 500 + i;
      stroke(
        place * bodyLength + hairLength * 0.5, up - droop, flankSide, place * bodyLength,
        up + (top - bottom) * size * 0.012, flankSide, place * bodyLength - hairLength * 0.5, up + droop, flankSide,
        (top - bottom) * size * 0.11, colour, colour, 1, 0.55, 0.012, alongFlank * 0.55
      );
    }
  }
  extras(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade, {
    pf: pollAlong, pu: pollUp, c0f: headMidAlong, c0u: headMidUp, cf: faceCos, sf: faceSin, HL: headLengthMetres,
    HD: headDepthMetres, ph: faceAngle, g: grazeShare, nbF: neckBaseAlong, nbU: neckBaseUp, ch1: headColour1,
    cdk: darkColour, coat, headA: headAlbedo, cb1: bodyColour1, large: largeDetail, end: trunkEnd, across: acrossShare,
    alongShare
  });
}

/* A HEAD OF ITS OWN (a cat's here): painted from the skull out, in the head's own measure: x along the face in head
   lengths (0 under the poll, 1 the nose), y up from that line in head depths, z out to the side in head depths, and a
   width in head depths too. The masses first, then what lies across them, so that the head has its breadth from before;
   then what shows from near by */
let headOriginAlong = 0,
  headOriginUp = 0,
  headCos = 1,
  headSin = 0,
  headLengthScale = 1,
  headDepthScale = 1,
  faceOn = 0;
/* faceOn: how far the eye is before it or behind it, not beside it: there what lies across the head comes before what
   runs along it, and only there the dab across the muzzle is painted: from beside it that dab is a ring at the end of
   the nose */
const BLACK = [0.05, 0.045, 0.04];
function headStroke(x0, y0, z0, x1, y1, z1, x2, y2, z2, width, c1, c2, shape, dry, lift, share) {
  stroke(
    headOriginAlong + headCos * headLengthScale * x0 - headSin * headDepthScale * y0,
    headOriginUp + headSin * headLengthScale * x0 + headCos * headDepthScale * y0, z0 * headDepthScale,
    headOriginAlong + headCos * headLengthScale * x1 - headSin * headDepthScale * y1,
    headOriginUp + headSin * headLengthScale * x1 + headCos * headDepthScale * y1, z1 * headDepthScale,
    headOriginAlong + headCos * headLengthScale * x2 - headSin * headDepthScale * y2,
    headOriginUp + headSin * headLengthScale * x2 + headCos * headDepthScale * y2, z2 * headDepthScale,
    width * headDepthScale, c1, c2, shape, dry, lift, share
  );
}
/* a macaque's head. The face is painted twice: across the head for an eye before it, down the front of the head for one
   beside it, the one passing into the other as the eye goes round (front) */
function macaqueHead(
  def, shade, nearShade, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
) {
  const blackColour = shade(BLACK, nearShade),
    /* hair grows thin over a macaque's red skin: in the full red its face is a blot */
    skin = mix3(def.face, headAlbedo, 0.3),
    faceColour = shade(skin, nearShade),
    muzzleColour = shade(times(skin, 0.9), nearShade),
    lineColour = shade(times(skin, 0.45), nearShade),
    rimColour = shade(times(headAlbedo, 1.2), nearShade),
    browColour = shade(times(headAlbedo, 0.86), nearShade),
    earColour = shade(mix3(def.face, headAlbedo, 0.65), nearShade),
    eyeLength = Math.hypot(toEyeX, toEyeZ) || 1,
    eyeAhead = (aheadX * toEyeX + aheadZ * toEyeZ) / eyeLength,
    eyeSide = (-aheadZ * toEyeX + aheadX * toEyeZ) / eyeLength,
    /* where the eye is: before the face, beside it, or behind the head, where none of the face shows */
    front = smooth(0.15, 0.8, eyeAhead),
    notBehind = smooth(-0.8, -0.3, eyeAhead),
    beside = (1 - front) * notBehind;
  strokeIndex = 200;
  /* the skull, round from every side */
  headStroke(-0.3, 0.06, 0, 0.1, 0.1, 0, 0.5, 0.06, 0, 1.06, headColour1, headColour2, 3, 0.2, 0.02, 1);
  /* the face down the front of it, from the brow to the chin */
  headStroke(
    0.34, 0.3, 0, 0.5, -0.05, 0, 0.38, -0.44, 0, 0.36, faceColour, faceColour, 3, 0.2, 0.028,
    lerp(1, beside, bodyDetail)
  );
  if (bodyDetail <= 0) return;
  headStroke(
    0.1, 0.05, -0.56, 0.16, 0.08, 0, 0.1, 0.05, 0.56, 1.1, headColour1, headColour2, 3, 0.2, 0.025,
    bodyDetail * Math.max(front, 1 - notBehind)
  );
  headStroke(
    0.36, -0.02, -0.47, 0.4, 0, 0, 0.36, -0.02, 0.47, 0.98, rimColour, rimColour, 3, 0.35, 0.045,
    bodyDetail * front * 0.8
  );
  headStroke(
    0.44, -0.07, -0.37, 0.48, -0.07, 0, 0.44, -0.07, 0.37, 0.8, faceColour, faceColour, 3, 0.2, 0.06, bodyDetail * front
  );
  /* the muzzle: short, blunt, low on the face */
  strokeIndex = 205;
  headStroke(
    0.3, -0.2, 0, 0.49, -0.21, 0, 0.68, -0.25, 0, 0.42, faceColour, muzzleColour, 3, 0.2, 0.03, bodyDetail * beside
  );
  headStroke(
    0.54, -0.24, -0.23, 0.58, -0.24, 0, 0.54, -0.24, 0.23, 0.38, muzzleColour, muzzleColour, 3, 0.2, 0.07,
    bodyDetail * front
  );
  if (midDetail <= 0) return;
  for (let s = -1; s <= 1; s += 2) {
    /* of what is on the far side of the head nothing shows past its edge */
    const cheekSeen = smooth(-0.55, -0.1, s * eyeSide) * notBehind * smooth(0.8, 0.4, toEyeY / eyeLength),
      eyeSeen = smooth(-0.95, -0.72, s * eyeSide) * notBehind;
    strokeIndex = 210 + (s + 1) * 4;
    headStroke(
      0.02, 0.12, s * 0.54, 0.02, 0.02, s * 0.6, 0.04, -0.1, s * 0.54, 0.17, earColour, earColour, 2, 0.3, 0.03,
      midDetail * cheekSeen
    );
    /* the pale fur of the cheek, behind the face */
    headStroke(
      0.18, 0.2, s * 0.42, 0.24, -0.12, s * 0.5, 0.14, -0.46, s * 0.36, 0.36, headColour1, rimColour, 3, 0.45, 0.03,
      midDetail * cheekSeen * 0.6
    );
    headStroke(
      0.43, 0.13, s * 0.17, 0.47, 0.1, s * 0.18, 0.49, 0.05, s * 0.17, 0.1, blackColour, blackColour, 3, 0.2, 0.09,
      midDetail * eyeSeen
    );
  }
  strokeIndex = 226;
  headStroke(
    0.38, 0.2, -0.34, 0.48, 0.32, 0, 0.38, 0.2, 0.34, 0.15, browColour, browColour, 2, 0.3, 0.07, midDetail * front
  );
  headStroke(
    0.3, 0.3, 0, 0.45, 0.28, 0, 0.52, 0.14, 0, 0.12, browColour, browColour, 2, 0.3, 0.04, midDetail * beside * 0.8
  );
  if (fineDetail <= 0) return;
  /* the nostrils and the line of the mouth */
  headStroke(
    0.6, -0.14, -0.06, 0.62, -0.16, 0, 0.6, -0.14, 0.06, 0.06, lineColour, lineColour, 2, 0.3, 0.09,
    fineDetail * front * 0.8
  );
  headStroke(
    0.54, -0.33, -0.17, 0.6, -0.31, 0, 0.54, -0.33, 0.17, 0.045, lineColour, lineColour, 2, 0.3, 0.09,
    fineDetail * front * 0.8
  );
  headStroke(
    0.47, -0.33, 0, 0.58, -0.31, 0, 0.67, -0.28, 0, 0.045, lineColour, lineColour, 2, 0.3, 0.06,
    fineDetail * beside * 0.7
  );
}
const HEAD = {
  /* that of the heavy ones from afar: near by heavies.js paints it (afar: how much of this) */
  far(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail,
    afar
  ) {
    if (afar <= 0) return;
    strokeIndex = 200;
    headStroke(-0.2, 0.04, 0, 0.4, 0, 0, 1.12, -0.12, 0, 1, headColour1, headColour2, 1, 0.25, 0.02, afar);
    headStroke(0.4, -0.08, 0, 0.72, -0.1, 0, 1, -0.12, 0, build.mz, headColour1, headColour2, 0, 0.25, 0.03, afar);
  },
  /* an elephant's from afar: the skull, the trunk and an ear; near by elephants.js paints it (afar: how much of this) */
  elephant(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail,
    afar
  ) {
    if (afar <= 0) return;
    strokeIndex = 200;
    headStroke(-0.2, 0, 0, 0.4, 0, 0, 1.9, 0.1, 0, 0.95, headColour1, headColour2, 1, 0.25, 0.02, afar);
    headStroke(
      0, 0, side * 0.5, 0.3, -0.7, side * 0.7, 0.9, -0.5, side * 0.6, 0.8, headColour1, headColour2, 2, 0.25, 0.05, afar
    );
  },
  /* a cat: a round skull, a short blunt muzzle set low on it, a small dark nose, ears round and wide apart. A lynx
     has tufts on its ears and a pointed ruff on its cheeks (a bobcat's are short); a cheetah a dark line from the eye
     to the mouth; a tiger white cheeks and dark bars over the brow */
  cat(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const kind = build.kind,
      isLynx = kind === 'lynx' || kind === 'bobcat',
      isCheetah = kind === 'cheetah',
      isTiger = def.mark === 'stripe',
      muzzle = build.mz,
      blackColour = shade(BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, 1.25), nearShade),
      ruffColour = shade(mix3(headAlbedo, def.muz || headAlbedo, 0.55), nearShade),
      earColour = shade(times(headAlbedo, isLynx || isTiger ? 0.4 : 0.72), nearShade),
      muzzleEnd = isLynx || isCheetah ? 0.88 : 0.97;
    strokeIndex = 200;
    headStroke(-0.2, 0, 0, 0.2, 0.1, 0, 0.7, -0.03, 0, 1.04, headColour1, headColour2, 2, 0.25, 0.02, 1);
    headStroke(
      0.46, -0.19, 0, (0.46 + muzzleEnd) * 0.5, -0.2, 0, muzzleEnd, -0.19, 0, muzzle,
      mix3(headColour1, muzzleColour, 0.4), muzzleColour, 0, 0.3, 0.03, 1
    );
    if (bodyDetail <= 0) return;
    headStroke(
      0.3, 0, -0.5, 0.37, 0.04, 0, 0.3, 0, 0.5, 1.1, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn, bodyDetail
    );
    headStroke(
      muzzleEnd - 0.17, -0.21, -0.29, muzzleEnd - 0.11, -0.2, 0, muzzleEnd - 0.17, -0.21, 0.29, muzzle * 0.85,
      muzzleColour, muzzleColour, 3, 0.3, 0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    /* a tiger's white cheeks and the white over its eyes: none of it shows from behind the head */
    const cheekSeen = smooth(-0.75, -0.3, (aheadX * toEyeX + aheadZ * toEyeZ) / (Math.hypot(toEyeX, toEyeZ) || 1));
    if (isTiger)
      for (let s = -1; s <= 1; s += 2) {
        strokeIndex = 230 + (s + 1);
        headStroke(
          0.4, 0.02, s * 0.36, 0.34, -0.2, s * 0.38, 0.32, -0.46, s * 0.26, 0.26, muzzleColour, muzzleColour, 2, 0.35,
          0.03 + 0.015 * faceOn, midDetail * 0.9 * cheekSeen
        );
        headStroke(
          0.42, 0.24, s * 0.16, 0.44, 0.25, s * 0.25, 0.42, 0.2, s * 0.36, 0.13, muzzleColour, muzzleColour, 2, 0.35,
          0.05, midDetail * cheekSeen * lerp(0.35, 0.85, faceOn)
        );
      }
    const earHeight = isLynx ? 0.92 : isTiger ? 0.68 : 0.78;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 206 + (s + 1) * 4;
      headStroke(
        0.04, 0.28, s * 0.3, -0.01, 0.3 + (earHeight - 0.3) * 0.55, s * 0.4, -0.05, earHeight, s * 0.43,
        isLynx ? 0.3 : 0.36, headColour1, earColour, 2, 0.35, 0.03, midDetail
      );
      if (isLynx) {
        const isBobcat = kind === 'bobcat',
          tuftLength = isBobcat ? 0.13 : 0.4,
          ruffLength = isBobcat ? 0.14 : 0.4;
        headStroke(
          -0.04, earHeight - 0.12, s * 0.43, -0.055, earHeight - 0.12 + tuftLength * 0.5, s * 0.44, -0.08,
          earHeight - 0.12 + tuftLength, s * 0.46, 0.075, blackColour, blackColour, 1, 0.4, 0.035, midDetail
        );
        /* the ruff: long hair from under the ear and from the cheek, that comes to a point below the jaw */
        headStroke(
          0.15, 0.24, s * 0.36, 0.17, -0.16, s * 0.56, 0.09, -0.4 - ruffLength, s * 0.52, 0.8, headColour1,
          mix3(headColour1, ruffColour, 0.5), 1, 0.3, 0.024, midDetail
        );
        headStroke(
          0.27, 0.02, s * 0.36, 0.25, -0.26, s * 0.52, 0.13, -0.38 - ruffLength * 0.9, s * 0.5, 0.42, headColour1,
          ruffColour, 1, 0.3, 0.027, midDetail
        );
        if (fineDetail > 0)
          headStroke(
            0.1, -0.12, s * 0.57, 0.1, -0.3, s * 0.6, 0.08, -0.34 - ruffLength * 0.8, s * 0.56, 0.07, earColour,
            earColour, 2, 0.4, 0.03, fineDetail * 0.7
          );
      }
    }
    strokeIndex = 216;
    headStroke(
      muzzleEnd - 0.1, 0.0, 0, muzzleEnd - 0.04, -0.03, 0, muzzleEnd + 0.015, -0.1, 0, 0.19, blackColour, blackColour,
      2, 0.4, 0.05, midDetail
    );
    if (fineDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      headStroke(
        0.45, 0.13, s * 0.31, 0.48, 0.135, s * 0.32, 0.51, 0.12, s * 0.31, 0.09, blackColour, blackColour, 3, 0.3, 0.06,
        fineDetail
      );
      if (isCheetah)
        headStroke(
          0.52, 0.08, s * 0.31, 0.65, -0.08, s * 0.3, 0.78, -0.28, s * 0.26, 0.065, blackColour, blackColour, 1, 0.3,
          0.06, fineDetail
        );
      /* a tiger's face: two bars down its white cheek, and over the brow three short ones on each side, that do not meet
         in the middle: across it they stand up as one dark comb to an eye before it */
      if (isTiger) {
        for (let k = 0; k < 2; k++)
          headStroke(
            0.36 - k * 0.12, 0.06 - k * 0.02, s * (0.4 + k * 0.05), 0.3 - k * 0.1, -0.12, s * (0.46 + k * 0.03),
            0.27 - k * 0.1, -0.32, s * (0.36 + k * 0.03), 0.06, blackColour, blackColour, 1, 0.3, 0.035 + 0.03 * faceOn,
            fineDetail * cheekSeen
          );
        for (let k = 0; k < 3; k++)
          headStroke(
            0.12 + k * 0.1, 0.42 - k * 0.07, s * 0.09, 0.12 + k * 0.1, 0.4 - k * 0.075, s * 0.2, 0.12 + k * 0.1,
            0.32 - k * 0.08, s * 0.32, 0.055, blackColour, blackColour, 1, 0.3, 0.04 + 0.03 * faceOn, fineDetail
          );
      }
    }
  },
  /* a dog (wolf, fox, jackal): a skull with a stop before it, a long muzzle that tapers to a dark nose, pricked ears,
     larger on the small kinds. A hyena on the same skull: a blunt dark muzzle and round ears */
  /* a deer, an antelope, a goat: one skull, on which LOOKS says how deep, how broad and what colour. From
     beside it, it narrows from the round cheek to a blunt muzzle; from before it is as broad as the real one between the
     eyes, and narrows to the nose */
  hoofed(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const look = (!animal.male && build.look.hers) || build.look,
      fromSide = 1 - faceOn,
      skullWidth = lerp(look.skull, look.broad, faceOn),
      noseWidth = lerp(look.nose, look.snout, faceOn),
      eyeOut = look.broad * 0.42,
      drop = look.droop,
      blackColour = shade(BLACK, nearShade),
      muzzleColour = look.muz ? shade(look.muz, nearShade) : headColour2,
      eyeLength = Math.hypot(toEyeX, toEyeZ) || 1,
      /* what is on the front of the face does not show from behind the head */
      notBehind = smooth(-0.75, -0.3, (aheadX * toEyeX + aheadZ * toEyeZ) / eyeLength);
    strokeIndex = 240;
    /* the skull with the cheek, and the nose before it, blunt at its end */
    headStroke(-0.18, 0.04, 0, 0.16, 0, 0, 0.72, -0.05 - drop * 0.4, 0, skullWidth, headColour1, headColour2, 2, 0.2, 0.02, 1);
    headStroke(
      0.16, 0.06, 0, 0.56, 0, 0, 0.94, -0.05 - drop, 0, (noseWidth * 2 + skullWidth) / 3, headColour1, headColour2, 0,
      0.2, 0.022, 1
    );
    if (bodyDetail <= 0) return;
    /* from before, the head stands out against the neck and the chest, which have its colour: a shade round it */
    const roundColour = shade(headAlbedo, nearShade * 0.66);
    headStroke(
      0.02, 0, 0, 0.55, -0.12 - drop, 0, 1.12, -0.2 - drop, 0, look.snout + 0.34, roundColour, roundColour, 3, 0.3, 0.012,
      bodyDetail * faceOn * notBehind * 0.8
    );
    headStroke(
      0.74, -0.04 - drop * 0.8, 0, 0.88, -0.06 - drop, 0, 1.03, -0.08 - drop, 0, noseWidth * 1.08, muzzleColour,
      muzzleColour, 3, 0.25, 0.03, bodyDetail
    );
    /* the breadth between the eyes, from before */
    headStroke(
      0.2, 0.1, -look.broad * 0.45, 0.24, 0.12, 0, 0.2, 0.1, look.broad * 0.45, 0.8, headColour1, headColour2, 3, 0.25,
      0.03, bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    strokeIndex = 244;
    /* the jaw in shade, light along the bridge of the nose */
    const jawColour = shade(headAlbedo, nearShade * 0.8),
      browColour = look.brow
        ? shade(look.brow, nearShade)
        : shade(headAlbedo, Math.min(nearShade * 1.12, 1.15));
    headStroke(
      0, -0.2 * look.skull, 0, 0.2, -0.33 * look.skull, 0, 0.56, -0.24 * look.skull - drop * 0.3, 0, 0.3 * look.skull,
      jawColour, jawColour, 2, 0.25, 0.026, midDetail * fromSide
    );
    headStroke(
      0.12, 0.38 * look.skull, 0, 0.44, 0.27 * look.skull, 0, 0.84, 0.36 * look.nose - 0.05 - drop, 0,
      lerp(0.17, 0.42 * look.broad, faceOn), browColour, mix3(browColour, headColour2, 0.4), 2, 0.25, 0.03 + 0.03 * faceOn,
      midDetail * notBehind * (look.brow ? 1 : 0.7)
    );
    if (look.chin) {
      const chinColour = shade(look.chin, nearShade);
      headStroke(
        0.5, -0.2 * look.skull - drop, 0, 0.72, -0.27 * look.nose - 0.08 - drop, 0, 0.98,
        -0.34 * look.nose - 0.07 - drop, 0, 0.24 * look.nose + 0.06, chinColour, chinColour, 2, 0.25, 0.034,
        midDetail * notBehind * fromSide
      );
    }
    /* the ears: a leaf each, out to the side and up, or level (an ox); pale inside to an eye before it */
    if (!def.ears) {
      const earLength = (0.42 * (def.ear || 1) * build.ear) / build.hdd,
        earColour = shade(times(headAlbedo, 0.72), nearShade),
        innerColour = shade(mix3(headAlbedo, look.chin || times(headAlbedo, 1.5), 0.5), nearShade),
        earBack = build.earup ? 0.1 : 0.06,
        earRise = build.earup ? 0.8 : 0.1,
        earOut = build.earup ? 0.56 : 0.95;
      for (let s = -1; s <= 1; s += 2) {
        const rootZ = s * look.broad * 0.34;
        strokeIndex = 252 + (s + 1) * 2;
        headStroke(
          -0.02, 0.2, rootZ, -0.02 - earBack * 0.5, 0.3 + earLength * earRise * 0.5, rootZ + s * earLength * earOut * 0.55,
          -0.02 - earBack, 0.3 + earLength * earRise, rootZ + s * earLength * earOut, earLength * 0.46, headColour1,
          earColour, 2, 0.25, 0.03, midDetail
        );
        headStroke(
          0, 0.3 + earLength * earRise * 0.16, rootZ + s * earLength * earOut * 0.2, -0.02 - earBack * 0.5,
          0.3 + earLength * earRise * 0.5, rootZ + s * earLength * earOut * 0.55, -0.02 - earBack * 0.9,
          0.3 + earLength * earRise * 0.86, rootZ + s * earLength * earOut * 0.88, earLength * 0.22, innerColour,
          innerColour, 2, 0.3, 0.04, midDetail * faceOn * notBehind
        );
      }
    }
    /* the bare nose, across the end of the muzzle */
    strokeIndex = 260;
    if (look.pad > 0)
      headStroke(
        0.92, 0.27 * look.nose - drop, 0, 0.99, 0.14 * look.nose - 0.04 - drop, 0, 1.03, -0.05 * look.nose - 0.06 - drop, 0,
        look.pad * lerp(0.75, 1.15, faceOn), blackColour, blackColour, 2, 0.25, 0.045 + 0.02 * faceOn,
        midDetail * notBehind
      );
    if (fineDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      const eyeSeen = fineDetail * notBehind;
      strokeIndex = 264 + (s + 1) * 5;
      if (look.ring) {
        const ringColour = shade(look.ring, nearShade);
        headStroke(
          0.19, 0.15, s * eyeOut * 0.97, 0.28, 0.15, s * eyeOut, 0.39, 0.1, s * eyeOut * 0.93, 0.21, ringColour,
          ringColour, 2, 0.3, 0.05, eyeSeen * lerp(0.8, 0.35, faceOn)
        );
      }
      if (look.band) {
        const bandColour = shade(look.band, nearShade);
        headStroke(
          0.28, 0.1, s * eyeOut, 0.55, 0, s * lerp(look.broad, look.snout, 0.5) * 0.46, 0.86, -0.07, s * look.snout * 0.44,
          0.17, bandColour, bandColour, 1, 0.25, 0.055, eyeSeen
        );
      }
      headStroke(
        0.23, 0.15, s * eyeOut, 0.28, 0.165, s * eyeOut * 1.02, 0.33, 0.13, s * eyeOut, 0.15, blackColour, blackColour, 2,
        0.2, 0.065, eyeSeen
      );
      /* the nostril */
      headStroke(
        0.88, 0.14 * look.nose - 0.02 - drop, s * look.snout * 0.3, 0.92, 0.1 * look.nose - 0.05 - drop,
        s * look.snout * 0.34, 0.95, -0.05 - drop, s * look.snout * 0.32, 0.1, blackColour, blackColour, 2, 0.25, 0.06,
        eyeSeen * 0.9
      );
    }
    /* the line of the mouth */
    headStroke(
      0.7, -0.2 * look.nose - 0.05 - drop, 0, 0.84, -0.24 * look.nose - 0.06 - drop, 0, 1, -0.2 * look.nose - 0.08 - drop, 0,
      0.05, blackColour, blackColour, 1, 0.3, 0.05, fineDetail * fromSide * 0.75
    );
  },
  /* A SAIGA: a short high skull, and before it the nose, blown up like a cushion: it bulges out over the face from
     between the eyes, hangs down over the mouth like a short trunk and ends in two wide nostrils that look at the ground.
     Folds run across it. The mouth and the pale chin lie behind it */
  saiga(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const look = build.look,
      fromSide = 1 - faceOn,
      male = animal.male ? 1 : 0.84,
      eyeLength = Math.hypot(toEyeX, toEyeZ) || 1,
      notBehind = smooth(-0.75, -0.3, (aheadX * toEyeX + aheadZ * toEyeZ) / eyeLength),
      noseAlbedo = mix3(headAlbedo, [0.62, 0.52, 0.42], 0.35),
      noseColour = shade(noseAlbedo, nearShade),
      noseLight = shade(noseAlbedo, Math.min(nearShade * 1.16, 1.2)),
      noseDark = shade(noseAlbedo, nearShade * 0.7),
      blackColour = shade(BLACK, nearShade),
      out = animal.male ? 1.02 : 0.95,
      hang = 0.7 * male;
    strokeIndex = 240;
    headStroke(-0.2, 0.02, 0, 0.14, 0.02, 0, 0.62, -0.1, 0, lerp(look.skull, look.broad, faceOn), headColour1, headColour2, 2, 0.2, 0.02, 1);
    /* the nose: out from the brow, over, and down */
    headStroke(
      0.16, 0.04, 0, 0.72, 0.12, 0, out - 0.08, -hang * 0.8, 0, lerp(1, 0.84, faceOn) * male, noseColour, noseColour, 0, 0.2, 0.024, 1
    );
    headStroke(
      0.3, 0.14, 0, 0.74, 0.12, 0, out - 0.02, -0.2, 0, lerp(0.96, 0.86, faceOn) * male, noseColour, noseColour, 2, 0.2, 0.025, 1
    );
    if (bodyDetail <= 0) return;
    /* from before: the bulge, broader than the brow, darker round its edge and light down its middle */
    const roundColour = shade(headAlbedo, nearShade * 0.6);
    headStroke(
      0.05, 0, 0, 0.6, -0.1, 0, 1.12, -0.5, 0, look.snout + 0.44, roundColour, roundColour, 3, 0.3, 0.012,
      bodyDetail * faceOn * notBehind * 0.85
    );
    /* its blunt end, that hangs */
    headStroke(
      out - 0.2, -hang * 0.2, 0, out - 0.12, -hang * 0.66, 0, out - 0.12, -hang * 1.1, 0, 0.76 * male, noseColour, noseDark, 0, 0.2,
      0.028, bodyDetail
    );
    if (midDetail <= 0) return;
    const chinColour = shade(look.chin, nearShade * 0.95),
      jawColour = shade(headAlbedo, nearShade * 0.78);
    strokeIndex = 246;
    headStroke(0.02, -0.24, 0, 0.24, -0.36, 0, 0.56, -0.32, 0, 0.3, jawColour, jawColour, 2, 0.25, 0.025, midDetail * fromSide);
    headStroke(0.42, -0.34, 0, 0.62, -0.46, 0, 0.82, -0.52, 0, 0.24, chinColour, chinColour, 2, 0.25, 0.022, midDetail * fromSide);
    /* the light along the top of the bulge, and the shade under it where it lies against the cheek */
    headStroke(
      0.26, 0.34, 0, 0.68, 0.46 * male, 0, out + 0.02, -hang * 0.1, 0, lerp(0.16, 0.34, faceOn), noseLight, noseLight, 2, 0.3,
      0.036 + 0.02 * faceOn, midDetail * notBehind
    );
    headStroke(
      0.44, -0.02, 0, 0.62, -0.18, 0, 0.8, -hang * 0.92, 0, 0.11, noseDark, noseDark, 1, 0.3, 0.036, midDetail * fromSide
    );
    /* the ears: short and round, out to the side */
    const earLength = (0.42 * (def.ear || 1) * build.ear) / build.hdd,
      earColour = shade(times(headAlbedo, 0.78), nearShade);
    for (let s = -1; s <= 1; s += 2) {
      const rootZ = s * look.broad * 0.36;
      strokeIndex = 252 + (s + 1) * 2;
      headStroke(
        -0.06, 0.2, rootZ, -0.12, 0.3 + earLength * 0.3, rootZ + s * earLength * 0.4, -0.17, 0.3 + earLength * 0.6,
        rootZ + s * earLength * 0.72, earLength * 0.62, headColour1, earColour, 2, 0.25, 0.03, midDetail
      );
    }
    /* the nostrils: two dark mouths at the end, side by side, that look down */
    strokeIndex = 260;
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        out - 0.12, -hang * 0.96, s * 0.17, out + 0.02, -hang * 0.98, s * 0.19, out + 0.14, -hang * 0.77, s * 0.17,
        0.19 * male, blackColour, blackColour, 2, 0.2, 0.05, midDetail * notBehind
      );
    if (fineDetail <= 0) return;
    /* the folds across it */
    for (let k = 0; k < 3; k++) {
      const x = 0.6 + 0.15 * k,
        top = 0.36 - 0.17 * k - 0.05 * k * k;
      strokeIndex = 266 + k;
      headStroke(
        x + 0.05, top, side * 0.16, x, top - 0.2, side * 0.3, x - 0.03, top - 0.42, side * 0.28, 0.045, noseDark, noseDark, 1, 0.3, 0.045,
        fineDetail * 0.9 * notBehind
      );
    }
    for (let s = -1; s <= 1; s += 2) {
      const eyeOut = look.broad * 0.43;
      strokeIndex = 272 + (s + 1) * 3;
      const ringColour = shade(look.ring, nearShade);
      headStroke(
        0.12, 0.15, s * eyeOut * 0.97, 0.22, 0.17, s * eyeOut, 0.33, 0.11, s * eyeOut * 0.93, 0.25, ringColour, ringColour, 2, 0.3, 0.05,
        fineDetail * notBehind * 0.7
      );
      headStroke(
        0.17, 0.16, s * eyeOut, 0.225, 0.18, s * eyeOut * 1.02, 0.28, 0.14, s * eyeOut, 0.16, blackColour, blackColour, 2, 0.2, 0.065,
        fineDetail * notBehind
      );
    }
  },
  /* a zebra: deep and round at the jaw, a straight nose, a blunt dark muzzle; upright round ears with dark tips; fine
     stripes, round the cheek and lengthwise down the nose */
  zebra(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const darkColour = shade(def.coat2, nearShade),
      muzzleColour = shade(mix3(def.coat2, def.coat, 0.08), nearShade),
      jawColour = shade(headAlbedo, nearShade * 0.84),
      bridgeColour = shade(headAlbedo, Math.min(nearShade * 1.08, 1.15)),
      fromSide = 1 - faceOn;
    strokeIndex = 240;
    /* the skull and the cheek, then the nose to the muzzle */
    headStroke(-0.16, 0.04, 0, 0.2, -0.02, 0, 0.62, -0.06, 0, 1.02, headColour1, headColour2, 2, 0.15, 0.02, 1);
    headStroke(0.1, 0.06, 0, 0.5, 0, 0, 0.92, -0.08, 0, 0.62, headColour1, headColour2, 0, 0.15, 0.022, 1);
    if (bodyDetail <= 0) return;
    headStroke(
      0.02, -0.22, 0, 0.22, -0.3, 0, 0.5, -0.24, 0, 0.46, jawColour, jawColour, 2, 0.2, 0.026, bodyDetail * fromSide
    );
    headStroke(0.1, 0.34, 0, 0.45, 0.24, 0, 0.84, 0.12, 0, 0.2, bridgeColour, bridgeColour, 0, 0.2, 0.026, bodyDetail);
    headStroke(
      0.18, 0, -0.42, 0.24, 0.04, 0, 0.18, 0, 0.42, 0.95, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail * faceOn
    );
    headStroke(0.76, -0.07, 0, 0.88, -0.1, 0, 1.0, -0.13, 0, 0.56, muzzleColour, muzzleColour, 3, 0.25, 0.04, midDetail);
    if (midDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 250 + (s + 1) * 3;
      headStroke(
        0.02, 0.2, s * 0.2, -0.05, 0.62, s * 0.32, -0.06, 1.0, s * 0.36, 0.36, headColour1, headColour2, 2, 0.2, 0.03,
        midDetail
      );
      headStroke(
        -0.055, 0.78, s * 0.35, -0.062, 0.9, s * 0.36, -0.06, 1.01, s * 0.36, 0.18, darkColour, darkColour, 2, 0.2, 0.04,
        midDetail
      );
    }
    if (fineDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 262 + (s + 1) * 8;
      headStroke(
        0.27, 0.13, s * 0.34, 0.31, 0.14, s * 0.35, 0.35, 0.12, s * 0.34, 0.15, darkColour, darkColour, 3, 0.3, 0.06,
        fineDetail
      );
      /* round the cheek, down from the eye */
      for (let k = 0; k < 4; k++)
        headStroke(
          -0.02 + k * 0.14, 0.3 - k * 0.09, s * 0.3, 0.07 + k * 0.14, -0.08 - k * 0.04, s * 0.36, 0.02 + k * 0.14,
          -0.42 + k * 0.05, s * 0.2, 0.1, darkColour, darkColour, 2, 0.2, 0.045, fineDetail
        );
      /* down the nose */
      for (let k = 0; k < 2; k++)
        headStroke(
          0.36 + k * 0.04, 0.26 - k * 0.14, s * (0.1 + k * 0.12), 0.56, 0.18 - k * 0.12, s * (0.1 + k * 0.1), 0.8,
          0.08 - k * 0.08, s * (0.08 + k * 0.08), 0.075, darkColour, darkColour, 2, 0.2, 0.045, fineDetail
        );
    }
  },
  dog(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const isHyena = build.kind === 'hyena',
      /* a bat-eared fox: its muzzle is half as long, its ears broad ovals, dark inside and at the rim, and a mask */
      isBatear = build.kind === 'batear',
      blackColour = shade(BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, isHyena ? 0.42 : 1.18), nearShade),
      earColour = shade(build.kind === 'islandfox' ? RUST : times(headAlbedo, isHyena ? 0.6 : 0.5), nearShade),
      muzzleWidth = build.mz * (isHyena ? 1 : lerp(0.82, 1, clamp((def.size - 0.4) / 0.4, 0, 1))),
      /* a corsac: a short face, and broad ears */
      snub = def.snub || 0,
      earScale = (def.ear || clamp(1.75 - def.size * 1.2, 0.9, 1.45)) * build.ear;
    strokeIndex = 200;
    headStroke(-0.2, 0, 0, 0.14, 0.1, 0, 0.54, -0.03, 0, 0.98, headColour1, headColour2, 2, 0.25, 0.02, 1);
    if (isHyena)
      headStroke(
        0.3, -0.08, 0, 0.64, -0.12, 0, 0.98, -0.16, 0, muzzleWidth * 1.5, mix3(headColour1, muzzleColour, 0.45),
        muzzleColour, 0, 0.3, 0.03, 1
      );
    else
      headStroke(
        0.16, -0.03, 0, isBatear ? 0.56 : 0.72 - snub * 0.5, -0.105, 0, isBatear ? 0.9 : 1.24 - snub, -0.19, 0, muzzleWidth * 1.75,
        isBatear ? mix3(headColour1, blackColour, 0.45) : headColour1, isBatear ? blackColour : muzzleColour, 1, 0.25, 0.03, 1
      );
    if (bodyDetail <= 0) return;
    headStroke(
      0.22, 0, -0.46, 0.28, 0.04, 0, 0.22, 0, 0.46, 1.02, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    headStroke(
      0.8, -0.17, -0.2, 0.86, -0.17, 0, 0.8, -0.17, 0.2, muzzleWidth * 0.8, muzzleColour, muzzleColour, 3, 0.3,
      0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    /* a Tibetan fox: cheeks so full of fur that its face is square, as broad at the jaw as at the ears */
    if (def.square) {
      const cheekColour = shade(def.square, nearShade);
      for (let s = -1; s <= 1; s += 2) {
        strokeIndex = 214 + s;
        headStroke(
          0.1, 0.34, s * 0.4, 0.2, -0.1, s * 0.66, 0.2, -0.56, s * 0.4, 0.62, headColour1, cheekColour, 2, 0.3, 0.026, bodyDetail
        );
      }
    }
    if (midDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 206 + (s + 1) * 2;
      if (isHyena)
        headStroke(
          0.04, 0.22, s * 0.36, 0, 0.45, s * 0.46, -0.03, 0.7, s * 0.5, 0.44, headColour1, earColour, 2, 0.35, 0.03,
          midDetail
        );
      else
        headStroke(
          0.06, 0.2, s * 0.26, 0, 0.28 + 0.4 * earScale, s * 0.36, -0.05, 0.28 + 0.72 * earScale, s * 0.4, isBatear ? 0.62 : 0.36 + snub * 0.6,
          headColour1, isBatear ? blackColour : earColour, 2, 0.35, 0.03, midDetail
        );
    }
    strokeIndex = 212;
    const nose = isBatear ? -0.26 : -snub * 0.45;
    headStroke(0.94 + nose, -0.1, 0, 0.99 + nose, -0.14, 0, 1.04 + nose, -0.22, 0, 0.17, blackColour, blackColour, 2, 0.4, 0.05, midDetail);
    if (fineDetail > 0)
      for (let s = -1; s <= 1; s += 2)
        headStroke(
          0.37, 0.1, s * 0.33, 0.4, 0.105, s * 0.34, 0.43, 0.09, s * 0.33, 0.085, blackColour, blackColour, 3, 0.3,
          0.06, fineDetail
        );
  },
  /* a hare: a long head with a full cheek, a large eye set high on its side, and long ears with black tips: up when it
     looks about, laid back as it feeds or goes */
  hare(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const blackColour = shade(BLACK, nearShade),
      earRaise = clamp(0.75 - animal.g * 0.6 - animal.walk * 0.3 + (animal.sitShare || 0) * 0.7, 0, 1),
      earLength = (0.42 * (def.ear || 2.3)) / build.hdd,
      /* a jackrabbit's ears are the largest there are, broad as well as long: it sheds its heat through them */
      earWidth = (def.ear || 0) > 3.2 ? 0.6 : 0.42,
      innerColour = shade(mix3(headAlbedo, [0.62, 0.42, 0.34], 0.45), nearShade * 0.95),
      earColour = shade(times(headAlbedo, 0.8), nearShade);
    strokeIndex = 200;
    headStroke(-0.2, 0.02, 0, 0.22, 0.12, 0, 0.74, -0.05, 0, 1.02, headColour1, headColour2, 2, 0.25, 0.02, 1);
    headStroke(0.46, -0.06, 0, 0.7, -0.08, 0, 0.94, -0.12, 0, build.mz, headColour1, headColour2, 0, 0.3, 0.03, 1);
    if (bodyDetail <= 0) return;
    /* the ears: the one on the far side a little before the other, so that both show from beside it */
    for (let s = -1; s <= 1; s += 2) {
      const earAngle = Math.min(2, lerp(1.45, 0.05, earRaise) - Math.atan2(headSin, headCos)) - (s === side ? 0 : 0.22),
        earAlong = -Math.sin(earAngle) * build.hdd * earLength,
        earUp = Math.cos(earAngle) * earLength,
        z0 = s * 0.22,
        z2 = s * (0.22 + 0.22 * earRaise),
        liftBase = s === side ? 0.03 : 0.004;
      strokeIndex = 204 + (s + 1) * 2;
      headStroke(
        0.02, 0.3, z0, 0.02 + earAlong * 0.5 - 0.03 * earRaise, 0.3 + earUp * 0.5 + 0.05 * (1 - earRaise),
        (z0 + z2) * 0.5, 0.02 + earAlong, 0.3 + earUp, z2, earWidth, headColour1, earColour, 2, 0.3, liftBase, bodyDetail
      );
      if (midDetail > 0 && !def.plainear)
        headStroke(
          0.02 + earAlong * 0.82, 0.3 + earUp * 0.82, lerp(z0, z2, 0.82), 0.02 + earAlong * 0.91, 0.3 + earUp * 0.91,
          lerp(z0, z2, 0.91), 0.02 + earAlong, 0.3 + earUp, z2, 0.22, blackColour, blackColour, 2, 0.35,
          liftBase + 0.006, midDetail
        );
      if (midDetail > 0 && faceOn > 0 && aheadX * toEyeX + aheadZ * toEyeZ > 0) {
        strokeIndex = 214 + s;
        headStroke(
          0.02 + earAlong * 0.2, 0.3 + earUp * 0.2, lerp(z0, z2, 0.2), 0.02 + earAlong * 0.5, 0.3 + earUp * 0.5,
          lerp(z0, z2, 0.5), 0.02 + earAlong * 0.82, 0.3 + earUp * 0.82, lerp(z0, z2, 0.82), earWidth * 0.5, innerColour,
          innerColour, 2, 0.3, liftBase + 0.005, midDetail * faceOn
        );
      }
    }
    strokeIndex = 210;
    headStroke(
      0.3, 0, -0.48, 0.36, 0.04, 0, 0.3, 0, 0.48, 1.1, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    headStroke(
      0.8, -0.1, -0.28, 0.86, -0.1, 0, 0.8, -0.1, 0.28, build.mz, headColour1, headColour2, 3, 0.3,
      0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        0.36, 0.2, s * 0.42, 0.41, 0.2, s * 0.43, 0.46, 0.19, s * 0.42, 0.19, blackColour, blackColour, 3, 0.3, 0.06,
        midDetail
      );
    headStroke(
      0.88, 0.04, 0, 0.925, 0.0, 0, 0.96, -0.07, 0, 0.15, shade(times(headAlbedo, 0.45), nearShade), blackColour, 2,
      0.4, 0.05, fineDetail
    );
  },
  /* a monkey: a round head of fur with a bare face (a macaque's is red or pink) that fills the front of it, in a rim of
     pale fur: a brow, the eyes close under it, a short blunt muzzle that is part of the face (macaqueHead); a baboon's
     muzzle is long and dark, under a heavy brow */
  ape(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    if (build.kind !== 'baboon') {
      macaqueHead(def, shade, nearShade, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail);
      return;
    }
    const blackColour = shade(BLACK, nearShade),
      faceColour = shade(def.face, nearShade),
      faceColour2 = shade(times(def.face, 0.8), nearShade);
    strokeIndex = 200;
    headStroke(-0.26, 0.04, 0, 0.14, 0.14, 0, 0.62, 0, 0, 1.04, headColour1, headColour2, 2, 0.25, 0.02, 1);
    headStroke(0.4, -0.08, 0, 0.72, -0.14, 0, 1.02, -0.2, 0, 0.5, faceColour, faceColour2, 0, 0.3, 0.03, 1);
    if (bodyDetail <= 0) return;
    headStroke(
      0.12, 0.05, -0.5, 0.18, 0.1, 0, 0.12, 0.05, 0.5, 1.12, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    headStroke(
      0.9, -0.19, -0.21, 0.95, -0.19, 0, 0.9, -0.19, 0.21, 0.46, faceColour, faceColour2, 3, 0.3, 0.035 + 0.02 * faceOn,
      bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    /* the brow; small ears at the sides of the head; the eyes, close together */
    strokeIndex = 206;
    headStroke(
      0.36, 0.25, -0.3, 0.43, 0.29, 0, 0.36, 0.25, 0.3, 0.13, shade(times(headAlbedo, 0.55), nearShade), headColour1, 0,
      0.35, 0.04 + 0.02 * faceOn, midDetail
    );
    for (let s = -1; s <= 1; s += 2) {
      headStroke(
        0.14, 0.12, s * 0.48, 0.12, 0.03, s * 0.52, 0.14, -0.07, s * 0.48, 0.12, faceColour2, faceColour2, 2, 0.35,
        0.022, midDetail
      );
      headStroke(
        0.49, 0.1, s * 0.15, 0.52, 0.1, s * 0.16, 0.55, 0.09, s * 0.15, 0.1, blackColour, blackColour, 3, 0.3, 0.07,
        midDetail
      );
    }
    if (fineDetail <= 0) return;
    headStroke(
      0.93, -0.13, 0, 0.98, -0.15, 0, 1.02, -0.2, 0, 0.16, blackColour, blackColour, 2, 0.4, 0.05, fineDetail
    );
  },
  /* a marmot: a broad blunt head, dark over the crown and pale about the nose, small round ears set low */
  marmot(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const blackColour = shade(BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, 1.3), nearShade),
      darkColour = shade(times(headAlbedo, 0.42), nearShade);
    strokeIndex = 200;
    headStroke(-0.22, 0, 0, 0.26, 0.1, 0, 0.84, -0.03, 0, 1.04, headColour1, headColour2, 2, 0.25, 0.02, 1);
    headStroke(0.52, -0.08, 0, 0.74, -0.1, 0, 0.95, -0.12, 0, build.mz, headColour1, muzzleColour, 0, 0.3, 0.03, 1);
    if (bodyDetail <= 0) return;
    headStroke(
      0.28, 0, -0.5, 0.34, 0.04, 0, 0.28, 0, 0.5, 1.1, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    headStroke(
      0.78, -0.1, -0.3, 0.83, -0.1, 0, 0.78, -0.1, 0.3, build.mz * 0.9, muzzleColour, muzzleColour, 3, 0.3,
      0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    strokeIndex = 206;
    headStroke(-0.1, 0.33, 0, 0.26, 0.4, 0, 0.64, 0.2, 0, 0.36, darkColour, darkColour, 2, 0.35, 0.035, midDetail);
    headStroke(
      0.2, 0.34, -0.3, 0.26, 0.38, 0, 0.2, 0.34, 0.3, 0.3, darkColour, darkColour, 3, 0.35, 0.03 + 0.02 * faceOn,
      midDetail
    );
    const isPika = build.kind === 'pika';
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        0.02, isPika ? 0.2 : 0.1, s * 0.47, 0, isPika ? 0.42 : 0.18, s * 0.52, -0.02, isPika ? 0.66 : 0.26,
        s * 0.48, isPika ? 0.44 : 0.15,
        headColour1, darkColour, 2, 0.35, 0.03, midDetail
      );
    headStroke(0.9, -0.03, 0, 0.935, -0.06, 0, 0.965, -0.11, 0, 0.2, blackColour, blackColour, 2, 0.4, 0.05, midDetail);
    if (fineDetail > 0)
      for (let s = -1; s <= 1; s += 2)
        headStroke(
          0.42, 0.14, s * 0.42, 0.455, 0.14, s * 0.43, 0.49, 0.13, s * 0.42, 0.12, blackColour, blackColour, 3, 0.3,
          0.06, fineDetail
        );
  },
  /* a raccoon dog: a broad face with long fur at the cheeks, a short pointed muzzle, pale, and over each eye a dark
     patch that runs down and back to the cheek; pale above the eyes, small round ears */
  tanuki(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const blackColour = shade(def.mask || BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, 1.5), nearShade),
      darkColour = shade(times(headAlbedo, 0.4), nearShade);
    strokeIndex = 200;
    headStroke(-0.22, 0.02, 0, 0.2, 0.12, 0, 0.66, -0.02, 0, 1.04, headColour1, headColour2, 2, 0.25, 0.02, 1);
    headStroke(
      0.44, -0.1, 0, 0.68, -0.14, 0, 0.94, -0.19, 0, build.mz, mix3(headColour1, muzzleColour, 0.5), muzzleColour, 0,
      0.3, 0.03, 1
    );
    if (bodyDetail <= 0) return;
    headStroke(
      0.24, -0.02, -0.58, 0.3, 0.03, 0, 0.24, -0.02, 0.58, 1.08, headColour1, headColour2, 3, 0.3,
      0.012 + 0.03 * faceOn, bodyDetail
    );
    headStroke(
      0.72, -0.16, -0.22, 0.78, -0.16, 0, 0.72, -0.16, 0.22, build.mz * 0.9, muzzleColour, muzzleColour, 3, 0.3,
      0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    strokeIndex = 206;
    headStroke(
      0.3, 0.3, -0.32, 0.37, 0.34, 0, 0.3, 0.3, 0.32, 0.2, muzzleColour, muzzleColour, 3, 0.35, 0.03 + 0.02 * faceOn,
      midDetail
    );
    for (let s = -1; s <= 1; s += 2) {
      headStroke(
        0.54, 0.12, s * 0.2, 0.42, 0.02, s * 0.4, 0.24, -0.22, s * 0.54, 0.22, blackColour, blackColour, 2, 0.35,
        0.04 + 0.012 * faceOn, midDetail
      );
      headStroke(
        0.02, 0.3, s * 0.36, -0.02, 0.47, s * 0.44, -0.05, 0.62, s * 0.44, 0.3, headColour1, darkColour, 2, 0.35, 0.03,
        midDetail
      );
    }
    headStroke(0.86, -0.11, 0, 0.9, -0.135, 0, 0.94, -0.18, 0, 0.17, blackColour, blackColour, 2, 0.4, 0.05, midDetail);
  },
  /* a muskox: a broad head carried low in its long hair, pale about the nose */
  muskox(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const blackColour = shade(BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, 3), nearShade);
    strokeIndex = 200;
    headStroke(-0.2, 0, 0, 0.3, 0.07, 0, 0.82, -0.02, 0, 1.04, headColour1, headColour2, 2, 0.25, 0.02, 1);
    headStroke(0.6, -0.04, 0, 0.82, -0.05, 0, 1.03, -0.06, 0, build.mz, headColour1, muzzleColour, 0, 0.3, 0.03, 1);
    if (bodyDetail <= 0) return;
    headStroke(
      0.3, 0, -0.5, 0.35, 0.03, 0, 0.3, 0, 0.5, 1.1, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn, bodyDetail
    );
    headStroke(
      0.9, -0.06, -0.28, 0.95, -0.06, 0, 0.9, -0.06, 0.28, build.mz, muzzleColour, muzzleColour, 3, 0.3,
      0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    if (fineDetail <= 0) return;
    strokeIndex = 206;
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        0.5, 0.12, s * 0.4, 0.53, 0.12, s * 0.41, 0.56, 0.11, s * 0.4, 0.09, blackColour, blackColour, 3, 0.3, 0.06,
        fineDetail
      );
    headStroke(
      0.97, 0.02, -0.14, 1, -0.02, 0, 0.97, 0.02, 0.14, 0.12, blackColour, blackColour, 2, 0.4, 0.05 + 0.02 * faceOn,
      fineDetail
    );
  }
};

/* a wildebeest: a lank black mane along the neck and over the withers, a pale beard down its throat (the white-bearded
   ones of East Africa), dark stripes down its neck and shoulders */
function gnuCoat(animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, nearShade, shade, headParts) {
  const {
    pf: pollAlong, pu: pollUp, c0f: headMidAlong, c0u: headMidUp, cf: faceCos, sf: faceSin, HL: headLengthMetres,
    HD: headDepthMetres
  } = headParts,
    topLine = build.top,
    bottomLine = build.bot,
    maneColour = shade(def.mane || [0.035, 0.032, 0.03], nearShade),
    beardColour = shade(times(mix3(def.beard || times(headParts.headA, 0.7), def.coat, 0.75), 0.8), nearShade),
    seed = animal.seed;
  const witherAlong = 0.24 * bodyLength,
    witherUp = (topLine(0.24) - 0.03) * size,
    maneMidAlong = (witherAlong + pollAlong) * 0.5,
    maneMidUp = (witherUp + pollUp) * 0.5 + bodyDepth * build.nk * 0.02;
  strokeIndex = 110;
  stroke(
    0.08 * bodyLength, (topLine(0.08) - 0.01) * size, 0, 0.17 * bodyLength, (topLine(0.17) - 0.005) * size, 0,
    witherAlong + size * 0.03, witherUp + size * 0.005, 0, size * 0.04, maneColour, maneColour, 1, 0.45, 0.05, midDetail
  );
  stroke(
    witherAlong, witherUp, 0, maneMidAlong, maneMidUp, 0, pollAlong - headLengthMetres * 0.02,
    pollUp + headLengthMetres * 0.02, 0, size * 0.045, maneColour, maneColour, 1, 0.45, 0.05, midDetail
  );
  stroke(
    witherAlong + size * 0.02, witherUp - size * 0.05, 0, maneMidAlong + size * 0.01, maneMidUp - size * 0.05, 0,
    pollAlong - headLengthMetres * 0.04, pollUp - headLengthMetres * 0.08, 0, size * 0.09, maneColour,
    shade(times(def.coat, 0.45), nearShade), 2, 0.5, 0.045, midDetail
  );
  /* the beard: from the jaw, and on down the throat */
  const neckStartAlong = (headParts.nbF - 0.09) * size,
    neckStartUp = (headParts.nbU - 0.04) * size,
    jawAlong = headMidAlong + faceCos * headLengthMetres * 0.1,
    jawUp = headMidUp + faceSin * headLengthMetres * 0.1,
    neckDx = jawAlong - neckStartAlong,
    neckDu = jawUp - neckStartUp,
    neckLen = Math.hypot(neckDx, neckDu) || 1;
  strokeIndex = 114; /* locks of it, rooted in the under side of the neck and hanging loose, no two alike */
  for (let i = 0; i < 4; i++) {
    const t = lerp(0.3, 0.95, i / 3),
      offset = bodyDepth * build.nk * 0.3 * (1 - 0.4 * t) - size * 0.02,
      rootAlong = neckStartAlong + neckDx * t + (neckDu / neckLen) * offset,
      rootUp = neckStartUp + neckDu * t - (neckDx / neckLen) * offset,
      hang = size * lerp(0.11, 0.2, hash(seed, i + 50));
    stroke(
      rootAlong + size * 0.02, rootUp, 0, rootAlong, rootUp - hang * 0.5, 0, rootAlong - size * 0.025, rootUp - hang, 0,
      size * 0.055, i & 1 ? times(beardColour, 0.8) : beardColour, beardColour, 1, 0.55, 0.03,
      midDetail * (1 - (animal.hu || 0))
    );
  }
  /* the stripes */
  const stripeColour = shade(times(def.coat, 0.5), nearShade);
  strokeIndex = 140;
  for (let i = 0; i < 7; i++) {
    const along = lerp(0.0, 0.4, i / 6) + (hash(seed, i) - 0.5) * 0.03,
      topY = topLine(along) * size,
      bottomY = bottomLine(along) * size,
      stripeLength = lerp(0.5, 0.72, hash(seed, i + 9));
    stroke(
      along * bodyLength + 0.01 * bodyLength, topY - 0.03 * size, 0, along * bodyLength,
      lerp(topY, bottomY, stripeLength * 0.5), 0, along * bodyLength - 0.012 * bodyLength,
      lerp(topY, bottomY, stripeLength), 0, bodyDepth * lerp(0.04, 0.065, hash(seed, i + 17)), stripeColour,
      stripeColour, 2, 0.25, 0.16, fineDetail * (1 - (animal.hu || 0))
    );
  }
} /* not on one that swims: they would stand out of the water */

/* a lynx, a bobcat: a blunt black end to the bobbed tail, dark flecks that lie round the back and the flanks (few and
   faint on a lynx, many on a bobcat), and the bobcat's barred legs */
function lynxCoat(
  animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade
) {
  const topLine = build.top,
    bottomLine = build.bot,
    isBobcat = build.kind === 'bobcat',
    fleckAlbedo = def.fleck || times(def.coat, 0.4),
    fleckColour = shade(mix3(fleckAlbedo, def.coat, isBobcat ? 0.15 : 0.45), nearShade),
    blackColour = shade(BLACK, nearShade),
    seed = animal.seed,
    tailRootAlong = -0.47 * bodyLength,
    tailRootUp = (topLine(-0.47) - 0.03) * size,
    tailSwing = swishOf(time, animal) * size * 0.04,
    tipSwing = swishOf(time, animal, 0.25) * size * 0.04;
  strokeIndex = 170;
  stroke(
    tailRootAlong - 0.052 * size, tailRootUp - 0.18 * size, tailSwing * 0.6, tailRootAlong - 0.066 * size,
    tailRootUp - 0.22 * size, tailSwing * 0.7, tailRootAlong - 0.078 * size, tailRootUp - 0.275 * size, tailSwing * 0.8,
    size * 0.08, blackColour, blackColour, 3, 0.25, 0.012, midDetail
  );
  if (fineDetail <= 0) return;
  const fleckCount = isBobcat ? 44 : 18,
    fleckWidth = bodyDepth * (isBobcat ? 0.052 : 0.055),
    halfWidth = bodyDepth * 0.27,
    eyeSide = (-aheadZ * toEyeX + aheadX * toEyeZ) / size,
    eyeUp = toEyeY / size;
  for (let flank = -1; flank <= 1; flank += 2)
    for (let i = 0; i < fleckCount; i++) {
      const own = flank > 0 ? i : i + 300,
        row = i % 4,
        along = lerp(-0.45, 0.34, (((i - row) / 4 + 0.25 * row + hash(seed, own) * 0.8) / (fleckCount / 4)) % 1),
        heightShare = lerp(0.24, 0.9, (row + hash(seed, own + 20)) / 4),
        upward = 2 * heightShare - 1,
        outward = Math.sqrt(1 - upward * upward),
        /* how far this place of the skin is turned to the eye */
        facing = flank * outward * eyeSide + upward * eyeUp,
        share = fineDetail * smooth(0.25, 0.55, facing) * (isBobcat ? 0.9 : 0.6);
      if (share <= 0) continue;
      const height = lerp(bottomLine(along), topLine(along), heightShare) * size,
        out = flank * outward * halfWidth,
        width = fleckWidth * (0.7 + 0.5 * hash(seed, own + 40)) * lerp(0.7, 1, facing);
      strokeIndex = 700 + own;
      stroke(
        along * bodyLength - width, height - width * 0.15, out, along * bodyLength, height, out,
        along * bodyLength + width, height + width * 0.15, out, width, fleckColour, fleckColour, 3, 0.3, 0.16, share
      );
    }
  if (!isBobcat) return;
  for (let leg = 0; leg < 4; leg++) {
    if ((leg < 2 ? -1 : 1) !== side) continue;
    const isFore = leg & 1,
      upper = leg * 5 + (isFore ? 2 : 1),
      boneAlong = legAlong[upper + 1] - legAlong[upper],
      boneUp = legUp[upper + 1] - legUp[upper],
      boneLength = Math.hypot(boneAlong, boneUp) || 1;
    strokeIndex = 180 + leg * 5;
    for (let k = 0; k < 4; k++) {
      /* across the bone as the eye has it, and no longer than the leg is broad there (furLeg: it narrows downward) */
      const t = 0.12 + k * 0.26,
        reach = lerp(isFore ? build.arm : build.gask, build.can, 0.25 + 0.75 * t) * size * 0.4,
        beside = Math.abs(eyeSide),
        acrossAlong = (-boneUp / boneLength) * reach * beside,
        acrossUp = (boneAlong / boneLength) * reach * beside,
        acrossSide = ((-side * (aheadX * toEyeX + aheadZ * toEyeZ)) / size) * reach,
        pointAlong = legAlong[upper] + boneAlong * t,
        pointUp = legUp[upper] + boneUp * t,
        pointSide = lerp(legSide[upper], legSide[upper + 1], t);
      stroke(
        pointAlong - acrossAlong, pointUp - acrossUp, pointSide - acrossSide,
        pointAlong + (boneAlong / boneLength) * reach * 0.16, pointUp + (boneUp / boneLength) * reach * 0.16, pointSide,
        pointAlong + acrossAlong, pointUp + acrossUp, pointSide + acrossSide, size * 0.03,
        fleckColour, fleckColour, 2, 0.3, 0.04, fineDetail * 0.85
      );
    }
  }
}
/* an island fox: grey hair with pale and dark in it over the back; the rust of its neck, its low flanks and the roots
   of its legs laid over that in short strokes, more of them and redder the lower they lie, so that the one colour
   passes into the other; a white throat and a white line under the belly; black along the top of the tail, rust
   under it */
function islandfoxCoat(
  animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade, headParts
) {
  const topLine = build.top,
    bottomLine = build.bot,
    seed = animal.seed,
    fromSide = 1 - faceOn,
    flankSide = side * build.lat * size * 0.8,
    whiteColour = shade([0.7, 0.67, 0.61], nearShade),
    blackColour = shade(times(def.coat, 0.22), nearShade),
    rusty = (share, tone) => shade(mix3(def.coat, RUST, clamp(share, 0, 1)), nearShade * tone);
  /* the flank, from the elbow to the thigh */
  for (let i = 0; fromSide > 0 && i < 30; i++) {
    const row = i % 3,
      along = lerp(-0.4, 0.36, ((i - row) / 3 + 0.33 * row + hash(seed, i) * 0.6) / 10),
      level = lerp(0.1, 0.56, (row + hash(seed, i + 40) * 0.9) / 3),
      height = lerp(bottomLine(along), topLine(along), level) * size,
      length = bodyLength * lerp(0.06, 0.1, hash(seed, i + 80));
    strokeIndex = 600 + i;
    stroke(
      along * bodyLength + length, height + 0.012 * size, flankSide, along * bodyLength, height, flankSide,
      along * bodyLength - length, height - 0.02 * size, flankSide, bodyDepth * 0.13,
      rusty(1.15 - 1.6 * level, 0.96 + 0.1 * hash(seed, i + 120)), rusty(0.9 - 1.6 * level, 1), 2, 0.5, 0.02,
      midDetail * fromSide * lerp(0.8, 0.45, level / 0.56)
    );
  }
  /* the side of the neck, from behind the ear into the shoulder */
  const neckAlong = headParts.nbF * size - 0.06 * size,
    neckUp = headParts.nbU * size - 0.1 * size;
  for (let i = 0; fromSide > 0 && i < 12; i++) {
    const t = ((i % 4) + 0.2 + hash(seed, i + 160) * 0.6) / 4,
      down = ((i - (i % 4)) / 4 - 0.7) * 0.075 * size,
      fromAlong = lerp(headParts.c0f, neckAlong, t),
      fromUp = lerp(headParts.c0u, neckUp, t) - down,
      reach = 0.1 * size;
    strokeIndex = 640 + i;
    stroke(
      fromAlong + reach * 0.6, fromUp + reach * 0.35, flankSide, fromAlong, fromUp, flankSide, fromAlong - reach * 0.7,
      fromUp - reach * 0.6, flankSide, 0.085 * size, rusty(1.1 - 0.35 * t, 1.02), rusty(0.75 - 0.5 * t, 1), 2, 0.5,
      0.03, midDetail * fromSide * 0.7
    );
  }
  /* the roots of the legs: from the grey of the shoulder and the thigh into the rust below */
  for (let leg = 0; leg < 4; leg++) {
    if ((leg < 2 ? -1 : 1) !== side) continue;
    const isFore = leg & 1,
      upper = leg * 5 + (isFore ? 2 : 1),
      topAlong = isFore ? 0.2 * bodyLength : -0.36 * bodyLength,
      topUp = lerp(bottomLine(isFore ? 0.2 : -0.36), topLine(isFore ? 0.2 : -0.36), 0.5) * size;
    for (let k = 0; k < 5; k++) {
      const aside = ((k % 3) - 1) * 0.035 * size,
        t = 0.15 + k * 0.13;
      strokeIndex = 660 + leg * 6 + k;
      stroke(
        lerp(topAlong, legAlong[upper], t) + aside, lerp(topUp, legUp[upper], t), legSide[upper],
        legAlong[upper] + aside * 0.7, legUp[upper] + 0.03 * size, legSide[upper],
        lerp(legAlong[upper], legAlong[upper + 1], 0.2 + k * 0.1), lerp(legUp[upper], legUp[upper + 1], 0.2 + k * 0.1),
        legSide[upper], 0.06 * size, rusty(0.15 + 0.1 * k, 1), rusty(0.9, 0.95), 2, 0.5, 0.03,
        midDetail * fromSide * 0.7
      );
    }
  }
  strokeIndex = 170;
  /* white: the throat, down to the breast, and under the belly */
  stroke(
    headParts.c0f + headParts.HL * 0.22, headParts.c0u - headParts.HD * 0.42, 0,
    lerp(headParts.c0f, 0.45 * bodyLength, 0.6) + 0.03 * size, lerp(headParts.c0u, bottomLine(0.42) * size, 0.45), 0,
    0.42 * bodyLength, (bottomLine(0.42) + 0.1) * size, 0, lerp(0.11, 0.2, faceOn) * size, whiteColour, rusty(0.3, 1.2),
    2, 0.4, 0.03 + 0.05 * faceOn, midDetail
  );
  /* from before: rust on both sides of the white */
  for (let i = 0; faceOn > 0 && i < 8; i++) {
    const s = i & 1 ? 1 : -1,
      out = s * (0.06 + 0.016 * (i >> 1)) * size,
      drop = (i >> 1) * 0.045 * size;
    strokeIndex = 690 + i;
    stroke(
      headParts.c0f, headParts.c0u - headParts.HD * 0.3 - drop, out * 0.8,
      lerp(headParts.c0f, 0.45 * bodyLength, 0.5), lerp(headParts.c0u, bottomLine(0.42) * size, 0.45) - drop, out,
      0.42 * bodyLength, (bottomLine(0.42) + 0.12) * size - drop, out * 0.8, 0.065 * size, rusty(1, 1),
      rusty(0.6, 1), 2, 0.5, 0.07, midDetail * faceOn * 0.7
    );
  }
  stroke(
    -0.3 * bodyLength, (bottomLine(-0.3) + 0.06) * size, 0, 0, (bottomLine(0) + 0.04) * size, 0, 0.3 * bodyLength,
    (bottomLine(0.3) + 0.06) * size, 0, 0.04 * size, whiteColour, whiteColour, 2, 0.5, 0.045, midDetail * 0.7
  );
  /* the tail: its line runs as the brush's does in beast */
  const rootAlong = -0.47 * bodyLength,
    rootUp = (topLine(-0.47) - 0.03) * size,
    tailSwing = swishOf(time, animal) * size * 0.04,
    tipSwing = swishOf(time, animal, 0.25) * size * 0.04;
  stroke(
    rootAlong - 0.06 * size, rootUp - 0.13 * size, 0, rootAlong - 0.18 * size, rootUp - 0.21 * size, tailSwing,
    rootAlong - 0.38 * size, rootUp - 0.31 * size, tipSwing * 1.8, bodyDepth * 0.17, rusty(0.7, 1), rusty(0.9, 0.95),
    2, 0.5, 0.012, midDetail * 0.8
  );
  stroke(
    rootAlong + 0.02 * size, rootUp + 0.005 * size, 0, rootAlong - 0.22 * size, rootUp - 0.03 * size, tailSwing,
    rootAlong - 0.45 * size, rootUp - 0.29 * size, tipSwing * 2, bodyDepth * 0.13, blackColour, blackColour, 2, 0.4,
    0.02, midDetail
  );
  /* the grizzle: hairs with pale and with dark tips */
  for (let i = 0; fineDetail > 0 && fromSide > 0 && i < 32; i++) {
    const row = i % 4,
      along = lerp(-0.42, 0.36, ((i - row) / 4 + 0.25 * row + hash(seed, i + 200) * 0.6) / 8),
      level = lerp(0.45, 0.86, (row + hash(seed, i + 240)) / 4),
      height = lerp(bottomLine(along), topLine(along), level) * size,
      length = 0.045 * size,
      colour = shade(times(def.coat, i & 1 ? 1.38 : 0.62), nearShade);
    strokeIndex = 720 + i;
    stroke(
      along * bodyLength + length, height + 0.006 * size, flankSide, along * bodyLength, height, flankSide,
      along * bodyLength - length, height - 0.012 * size, flankSide, 0.02 * size, colour, colour, 2, 0.5, 0.03,
      fineDetail * fromSide * 0.5
    );
  }
  /* a white cheek under the eye */
  for (let s = -1; s <= 1; s += 2) {
    strokeIndex = 760 + s;
    headStroke(
      0.1, -0.24, s * 0.34, 0.32, -0.26, s * 0.3, 0.6, -0.22, s * 0.18, 0.15, whiteColour, whiteColour, 2, 0.45, 0.04,
      midDetail * lerp(0.7, 0.45, faceOn)
    );
  }
}
/* a hare: its scut, white, and dark on top where its kind has that */
function hareCoat(animal, def, build, size, bodyLength, midDetail, nearShade, shade) {
  const tailRootAlong = -0.45 * bodyLength,
    tailRootUp = (build.top(-0.45) - 0.06) * size,
    scutColour = shade(def.scutw || [0.8, 0.78, 0.74], nearShade);
  strokeIndex = 170;
  stroke(
    tailRootAlong + 0.1 * size, tailRootUp - 0.05 * size, 0, tailRootAlong + 0.01 * size, tailRootUp + 0.02 * size, 0,
    tailRootAlong - 0.07 * size, tailRootUp + 0.1 * size, 0, size * 0.12, scutColour, scutColour, 2, 0.35, 0.01,
    midDetail
  );
  /* white under the belly, from the breast to the thigh */
  stroke(
    -0.3 * bodyLength, (build.bot(-0.3) + 0.07) * size, 0, 0, (build.bot(0) + 0.03) * size, 0, 0.24 * bodyLength,
    (build.bot(0.24) + 0.05) * size, 0, size * 0.075, scutColour, scutColour, 2, 0.45, 0.035, midDetail * (1 - faceOn)
  );
  if (def.scut) {
    const tipColour = shade(def.scut, nearShade);
    stroke(
      tailRootAlong + 0.09 * size, tailRootUp - 0.01 * size, 0, tailRootAlong + 0.01 * size, tailRootUp + 0.055 * size,
      0, tailRootAlong - 0.06 * size, tailRootUp + 0.125 * size, 0, size * 0.06, tipColour, tipColour, 2, 0.35, 0.02,
      midDetail
    );
  }
}
/* a monkey: its tail, and the bare skin under it. A baboon carries its tail up from the root and lets the rest hang; a
   rhesus macaque's hangs, a Japanese macaque has a stub. One that sits has it on the ground behind it */
function apeCoat(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, bodyColour1) {
  const isBaboon = build.kind === 'baboon',
    sitShare = animal.sitShare || 0,
    tailSwing = swishOf(time, animal) * size * 0.03 * (1 - sitShare),
    tipSwing = swishOf(time, animal, 0.25) * size * 0.03 * (1 - sitShare),
    tailLength = def.tail === 0 ? 0.14 : isBaboon ? 1 : 0.62,
    groundUp = animal.by - originY + 0.03 * size;
  strokeIndex = 170;
  turn(-0.44 * bodyLength, (build.top(-0.44) - 0.09) * size);
  const rootAlong = turnedAlong,
    rootUp = turnedUp,
    was = sitting;
  sitting = 0;
  if (isBaboon) {
    const midAlong = rootAlong - lerp(0.1, 0.16, sitShare) * size,
      midUp = lerp(rootUp + 0.12 * size, groundUp + 0.03 * size, sitShare),
      tipAlong = rootAlong - lerp(0.15, 0.45, sitShare) * size,
      tipUp = lerp(rootUp - 0.3 * size, groundUp, sitShare);
    stroke(
      rootAlong + 0.03 * size, rootUp - 0.02 * size, 0, (rootAlong + midAlong) * 0.5 - 0.02 * size,
      (rootUp + midUp) * 0.5 + 0.03 * size * (1 - sitShare), tailSwing * 0.3, midAlong, midUp, tailSwing * 0.5,
      size * 0.06, bodyColour1, bodyColour1, 0, 0.3, 0, 1
    );
    stroke(
      midAlong + 0.01 * size, midUp + 0.01 * size, tailSwing * 0.5, (midAlong + tipAlong) * 0.5 - 0.05 * size,
      (midUp + tipUp) * 0.5 + 0.04 * size, tailSwing, tipAlong, tipUp, tipSwing * 1.6, size * 0.05, bodyColour1,
      bodyColour1, 1, 0.3, 0, 1
    );
  } else {
    const tipAlong = rootAlong - lerp(0.2, 0.5, sitShare) * size * tailLength,
      tipUp = lerp(rootUp - 0.52 * size * tailLength, Math.max(groundUp, rootUp - 0.52 * size * tailLength), sitShare);
    stroke(
      rootAlong + 0.03 * size, rootUp, 0, rootAlong - 0.14 * size * tailLength,
      lerp(rootUp - 0.12 * size * tailLength, (rootUp + tipUp) * 0.5 - 0.02 * size, sitShare), tailSwing * 0.5,
      tipAlong, tipUp, tipSwing * 1.5, size * (tailLength < 0.3 ? 0.07 : 0.05), bodyColour1, bodyColour1,
      tailLength < 0.3 ? 0 : 1, 0.3, 0, 1
    );
  }
  sitting = was;
  if (def.face && midDetail > 0) {
    const skinColour = shade(isBaboon ? times(def.face, 0.85) : mix3(def.face, def.coat, 0.4), nearShade);
    strokeIndex = 174;
    stroke(
      -0.455 * bodyLength, (build.croup - 0.17) * size, 0, -0.465 * bodyLength, (build.croup - 0.23) * size, 0,
      -0.45 * bodyLength, (build.croup - 0.3) * size, 0, bodyDepth * 0.15, skinColour, skinColour, 2, 0.4, 0.02,
      midDetail
    );
  }
}
/* a short bushy tail (a marmot's, a raccoon dog's), dark at its end; under one that sits upright it lies on the ground
 */
function bushTail(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, bodyColour1) {
  const sitShare = build.sit ? animal.sitShare || 0 : 0,
    tailSwing = swishOf(time, animal) * size * 0.03 * (1 - sitShare),
    tipSwing = swishOf(time, animal, 0.25) * size * 0.03 * (1 - sitShare),
    isTanuki = build.kind === 'tanuki',
    tailLength = (isTanuki ? 0.62 : 0.75) * size,
    groundUp = animal.by - originY + 0.04 * size,
    tipColour = shade(times(def.coat, 0.3), nearShade);
  strokeIndex = 170;
  turn(-0.46 * bodyLength, (build.top(-0.46) - 0.1) * size);
  const rootAlong = turnedAlong,
    rootUp = turnedUp,
    was = sitting;
  sitting = 0;
  const tipAlong = rootAlong - tailLength * (isTanuki ? 0.5 : 0.95),
    tipUp = Math.max(lerp(rootUp - tailLength * (isTanuki ? 0.85 : 0.2), groundUp, sitShare), groundUp),
    midAlong = (rootAlong + tipAlong) * 0.5 - tailLength * 0.06,
    midUp = (rootUp + tipUp) * 0.5 + tailLength * (isTanuki ? 0 : 0.08) * (1 - sitShare);
  stroke(
    rootAlong + 0.06 * size, rootUp + 0.02 * size, 0, midAlong, midUp, tailSwing * 0.5, tipAlong, tipUp,
    tipSwing * 1.4, bodyDepth * (isTanuki ? 0.5 : 0.42), bodyColour1, times(bodyColour1, 0.8), 2, 0.3, 0, 1
  );
  if (midDetail > 0)
    stroke(
      lerp(midAlong, tipAlong, 0.35), lerp(midUp, tipUp, 0.35), tailSwing, lerp(midAlong, tipAlong, 0.72),
      lerp(midUp, tipUp, 0.72), tipSwing * 1.2, lerp(midAlong, tipAlong, 1.08), lerp(midUp, tipUp, 1.08),
      tipSwing * 1.4, bodyDepth * (isTanuki ? 0.27 : 0.22),
      tipColour, tipColour, 2, 0.35, 0.012, midDetail
    );
  sitting = was;
}
/* a viscacha's tail: as long as its body, thick with coarse hair, rolled up at the end where it goes about; where it sits
   it hangs down over the edge of the stone */
function curlTail(animal, def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade) {
  const sitShare = animal.sitShare || 0,
    groundUp = animal.by - originY + 0.05 * size,
    long = 1.5 * size,
    colour = shade(times(def.coat, 0.82), nearShade),
    dark = shade(def.tailc || times(def.coat, 0.35), nearShade);
  strokeIndex = 170;
  turn(-0.46 * bodyLength, (build.top(-0.46) - 0.12) * size);
  const rootAlong = turnedAlong,
    rootUp = turnedUp,
    was = sitting;
  sitting = 0;
  const kneeAlong = rootAlong - long * lerp(0.5, 0.3, sitShare),
    kneeUp = lerp(rootUp - 0.12 * size, groundUp + 0.02 * size, sitShare),
    tipAlong = rootAlong - long * lerp(0.44, 0.62, sitShare),
    tipUp = lerp(rootUp + 0.42 * size, groundUp + 0.08 * size, sitShare),
    wide = bodyDepth * 0.26;
  stroke(rootAlong + 0.08 * size, rootUp + 0.02 * size, 0, (rootAlong + kneeAlong) / 2, lerp(rootUp, kneeUp, 0.4), 0, kneeAlong, kneeUp, 0,
    wide, colour, times(colour, 0.85), 2, 0.4, 0, 1);
  stroke(kneeAlong + 0.12 * size, lerp(kneeUp, rootUp, 0.25), 0, kneeAlong - 0.16 * size, lerp(kneeUp, tipUp, 0.4), 0, tipAlong, tipUp, 0,
    wide * 1.15, dark, times(dark, 1.3), 2, 0.5, 0.01, 1);
  sitting = was;
}
/* a vicuña's bib: long white hair that hangs from its breast between the fore legs, and the white of its belly */
function vicunaCoat(def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade) {
  const white = shade(def.coat2, nearShade),
    shaded = shade(times(def.coat2, 0.78), nearShade),
    breastUp = lerp(build.bot(0.3), build.top(0.3), 0.42) * size,
    foot = (build.bot(0.3) - 0.13) * size;
  strokeIndex = 170;
  for (const [out, colour, wide] of [[0.39, shaded, 0.15], [0.43, white, 0.14], [0.36, white, 0.12]])
    stroke(
      out * bodyLength, breastUp, 0, (out + 0.015) * bodyLength, lerp(breastUp, foot, 0.5), 0, (out - 0.03) * bodyLength,
      foot + (0.43 - out) * size * 0.5, 0, wide * size, colour, times(colour, 0.93), 2, 0.5, 0.05, midDetail
    );
}
/* a raccoon dog: dark along the back and in a broad saddle over the shoulders, straw-coloured long hair on its flanks and
   out from its cheeks, a dark throat and chest */
function tanukiCoat(
  animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts
) {
  const topLine = build.top,
    bottomLine = build.bot,
    seed = animal.seed,
    along = headParts.alongShare,
    flankSide = side * build.lat * size,
    backColour = shade(times(def.coat, 0.55), nearShade),
    chestColour = shade(def.mask || BLACK, nearShade);
  strokeIndex = 176;
  stroke(
    -0.4 * bodyLength, (topLine(-0.4) - 0.06) * size, 0, -0.05 * bodyLength, (topLine(-0.05) - 0.05) * size, 0,
    0.3 * bodyLength, (topLine(0.3) - 0.06) * size, 0, bodyDepth * 0.12, backColour, backColour, 2, 0.55, 0.015,
    midDetail * 0.45 * along
  );
  stroke(
    0.17 * bodyLength, (topLine(0.17) - 0.04) * size, 0, 0.23 * bodyLength,
    lerp(bottomLine(0.23), topLine(0.23), 0.62) * size, 0, 0.27 * bodyLength,
    lerp(bottomLine(0.27), topLine(0.27), 0.2) * size, 0, bodyDepth * 0.3, backColour, backColour, 1, 0.5, 0.02,
    midDetail * 0.5 * along
  );
  /* the throat and the breast: under the neck from beside it, between the fore legs from before */
  stroke(
    0.3 * bodyLength, (bottomLine(0.3) + 0.1) * size, 0, 0.36 * bodyLength, (bottomLine(0.36) + 0.12) * size, 0,
    0.42 * bodyLength, (bottomLine(0.42) + 0.27) * size, 0, bodyDepth * lerp(0.2, 0.34, faceOn), chestColour,
    chestColour, 2, 0.4, 0.015, midDetail
  );
  /* the long hair: it hangs back and down over the flank, straw and dark by turns, in thin strands, and on the back the
     tips of it are dark */
  for (let i = 0; along > 0 && i < 30; i++) {
    const row = i % 3,
      place = lerp(-0.42, 0.36, ((i - row) / 3 + 0.33 * row + 0.5 * hash(seed, i + 30)) / 10),
      from = lerp(bottomLine(place), topLine(place), 0.95 - 0.28 * row - 0.1 * hash(seed, i + 90)) * size,
      hang = lerp(0.14, 0.24, hash(seed, i + 50)) * size,
      tone = hash(seed, i + 70),
      colour = row
        ? shade(mix3(def.coat, def.coat2, 0.2 + 0.8 * tone), nearShade * lerp(1.08, 0.94, row / 2))
        : shade(times(def.coat, lerp(0.62, 0.95, tone)), nearShade);
    strokeIndex = 700 + i;
    stroke(
      place * bodyLength + 0.05 * size, from, flankSide, place * bodyLength + 0.01 * size, from - hang * 0.45, flankSide,
      place * bodyLength - 0.1 * size, from - hang, flankSide, bodyDepth * 0.13, colour, colour, 2, 0.7, 0.02,
      midDetail * along * 0.6
    );
  }
}
/* a muskox: long hair that hangs from its flanks nearly to the ground in locks, no two of a length and none beginning
   where the next does; a woolly hump, browner than the rest, with a pale saddle behind it; horns that come down beside
   the cheeks from a broad base and turn up at the tip */
const MUSKOX_LOCKS = 26;
function muskoxCoat(
  animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts
) {
  const topLine = build.top,
    bottomLine = build.bot,
    seed = animal.seed,
    along = headParts.alongShare,
    saddleColour = shade(mix3(def.saddle || times(def.coat2, 2.4), def.coat2, 0.4), nearShade),
    lying = animal.lieShare || 0,
    lowest = (lying * build.lied + 0.05) * size,
    woolAlbedo = mix3(def.coat2, def.saddle || def.coat2, 0.22),
    tones = [0.75, 1, 1.35].map(tone => shade(times(def.coat, tone), nearShade));
  /* the saddle: a patch of short pale hair over the back, that gives out in strands on the flank */
  strokeIndex = 170;
  stroke(
    -0.4 * bodyLength, (topLine(-0.4) - 0.13) * size, 0, -0.17 * bodyLength, (topLine(-0.17) - 0.085) * size, 0,
    0.07 * bodyLength, (topLine(0.07) - 0.14) * size, 0, bodyDepth * 0.16, saddleColour, saddleColour, 2, 0.65, 0.03,
    midDetail * along * 0.8
  );
  for (let i = 0; along > 0 && i < 14; i++) {
    /* locks of it hang down over the dark hair, long and short, paler and darker: it has no edge of its own */
    const place = lerp(-0.42, 0.08, (i + 0.8 * hash(seed, i + 180)) / 14),
      top = (topLine(place) - lerp(0.055, 0.1, hash(seed, i + 210))) * size,
      colour = shade(mix3(def.saddle || def.coat2, def.coat2, lerp(0.3, 0.9, hash(seed, i + 200))), nearShade);
    strokeIndex = 760 + i;
    stroke(
      place * bodyLength + 0.05 * size, top, side * 0.05 * size, place * bodyLength + 0.01 * size, top - 0.05 * size,
      side * 0.09 * size, place * bodyLength - 0.05 * size, top - lerp(0.09, 0.27, hash(seed, i + 190)) * size,
      side * 0.12 * size, bodyDepth * 0.1, colour, colour, 1, 0.6, 0.034, midDetail * along * 0.7
    );
  }
  for (let flank = -1; flank <= 1; flank += 2) {
    const share = flank === side ? 1 : headParts.across;
    if (share <= 0) continue;
    /* first what the hair is as a whole, then locks on it: strands, each thin, that hang from all heights */
    for (let i = 0; i < MUSKOX_LOCKS; i++) {
      const own = i + (flank > 0 ? 0 : 60),
        isUnder = i < 6,
        place = isUnder
          ? lerp(-0.4, 0.37, (i + 0.5 * hash(seed, own)) / 5.5)
          : lerp(-0.47, 0.42, ((i * 0.618034 + hash(seed, own) * 0.06) % 1)),
        sway = Math.sin(animal.cycle * TAU * 2 + i * 1.3) * 0.012 * size * Math.min(1, (animal.v * 2) / size),
        startShare = isUnder ? 0.62 : lerp(0.32, 0.74, hash(seed, own + 70)),
        hairTop = lerp(bottomLine(place), topLine(place), startShare - 0.9 * place * place) * size,
        hairBottom = isUnder
          ? lowest + (0.03 + 0.06 * hash(seed, own + 9)) * size
          : Math.max(lowest + 0.12 * hash(seed, own + 9) * size, hairTop - lerp(0.32, 0.55, hash(seed, own + 9)) * size),
        back = lerp(0.02, 0.09, hash(seed, own + 30)) * size,
        flankSide = flank * build.lat * size * (isUnder ? 1.1 : 1.3),
        colour = isUnder ? tones[1] : tones[(hash(seed, own + 40) * 2.99) | 0];
      strokeIndex = 600 + own;
      stroke(
        place * bodyLength + 0.02 * size, hairTop, flankSide * 0.75, place * bodyLength + 0.015 * size + sway * 0.5,
        lerp(hairTop, hairBottom, 0.5), flankSide, place * bodyLength - back + sway, hairBottom, flankSide,
        bodyDepth * (isUnder ? 0.34 : lerp(0.07, 0.13, hash(seed, own + 20))), colour, colour, isUnder ? 0 : 1,
        isUnder ? 0.5 : 0.6, isUnder ? 0.012 : 0.022, midDetail * share
      );
    }
  }
  /* the wool of the hump, that falls to both sides of it, before and behind */
  for (let i = 0; along > 0 && i < 8; i++) {
    const t = i / 7,
      from = lerp(0.06, 0.32, t),
      to = lerp(-0.03, 0.44, t),
      colour = shade(times(woolAlbedo, lerp(0.8, 1.3, hash(seed, i + 150))), nearShade);
    strokeIndex = 740 + i;
    stroke(
      from * bodyLength, (topLine(from) - 0.03) * size, 0, lerp(from, to, 0.45) * bodyLength,
      (topLine(from) - 0.13) * size, side * 0.05 * size, to * bodyLength,
      (Math.min(topLine(from), topLine(clamp(to, -0.47, 0.45))) - lerp(0.22, 0.36, hash(seed, i + 160))) * size,
      side * 0.09 * size, bodyDepth * 0.12, colour, colour, 1, 0.55, 0.035, midDetail * along * 0.8
    );
  }
  /* from before: the hair of its breast hangs between its fore legs */
  if (headParts.across > 0 && headParts.end > 0)
    for (let i = 0; i < 5; i++) {
      strokeIndex = 750 + i;
      const out = (i - 2) * 0.075 * size;
      stroke(
        0.42 * bodyLength, 0.56 * size, out * 0.8, 0.45 * bodyLength, 0.36 * size, out, 0.42 * bodyLength,
        Math.max(lowest, lerp(0.14, 0.24, hash(seed, i + 170)) * size), out, 0.13 * size, tones[(i * 2) % 3],
        tones[(i * 2) % 3], 1, 0.5, 0.02, midDetail * headParts.across
      );
    }
}
/* THE DARK BAND along the flank of a springbok and a gemsbok, between the colour of the back and the white of the belly:
   it begins behind the elbow and runs up into the groin */
function flankMarks(def, build, size, bodyLength, detail, nearShade, shade) {
  const deep = (build.top(0) - build.bot(0)) * size,
    band = shade(def.flank, nearShade),
    white = shade(def.belly || def.coat2, nearShade * 0.94),
    /* a gemsbok has it at the edge of the belly, a springbok halfway up its side */
    high = def.pale ? 0.14 : 0,
    under = along => build.bot(along) * size + deep * high;
  strokeIndex = 520;
  stroke(
    -0.36 * bodyLength, under(-0.36) + deep * 0.14, 0, 0, under(0) + deep * 0.07, 0, 0.33 * bodyLength,
      under(0.33) + deep * 0.14, 0,
    deep * (0.2 + high * 1.6), white, white, 2, 0.4, 0.05, detail
  );
  stroke(
    -0.37 * bodyLength, under(-0.37) + deep * 0.36, 0, -0.02 * bodyLength, under(0) + deep * 0.2, 0, 0.35 * bodyLength,
    under(0.35) + deep * 0.33, 0, deep * 0.17, band, times(band, 1.15), 0, 0.35, 0.055, detail
  );
}
/* WHAT MAKES A GEMSBOK: black above the knee and the hock and white below it, a black line down the throat, a black patch over the
   root of the tail, and the mask: a white face, black over its bridge, and black from the horn through the eye to the jaw */
function oryxMarks(animal, def, size, bodyLength, bodyDepth, midDetail, nearShade, shade, headParts, topLine) {
  const black = shade(def.flank, nearShade),
    white = shade([0.9, 0.88, 0.84], nearShade),
    fromSide = 1 - faceOn;
  /* over the upper leg: on the bones as they lie this moment, so that it goes with the stride */
  for (let i = 0; i < 4; i++) {
    const at = i * 5,
      isFore = i & 1,
      from = isFore ? 0.35 : 0.55,
      a = [0, 1].map(j => [legAlong[at + 1 + j], legUp[at + 1 + j], legSide[at + 1 + j]]),
      start = a[0].map((value, k) => lerp(value, a[1][k], from - 0.35));
    strokeIndex = 524 + i;
    stroke(
      ...start, lerp(a[0][0], a[1][0], 0.45), lerp(a[0][1], a[1][1], 0.45), lerp(a[0][2], a[1][2], 0.45), ...a[1],
      size * (isFore ? 0.075 : 0.09), black, times(black, 1.2), 0, 0.35, 0.03, midDetail
    );
  }
  strokeIndex = 530;
  stroke(
    -0.24 * bodyLength, topLine(-0.24) * size - bodyDepth * 0.05, 0, -0.38 * bodyLength,
      topLine(-0.38) * size - bodyDepth * 0.04, 0,
    -0.475 * bodyLength, topLine(-0.47) * size - bodyDepth * 0.12, 0, bodyDepth * 0.13, black, black, 1, 0.4, 0.05,
      midDetail
  );
  const {pf: pollAlong, pu: pollUp, HL: long} = headParts,
    chestAlong = 0.45 * bodyLength,
    chestUp = (topLine(0.3) - 0.3) * size;
  strokeIndex = 531;
  stroke(
    pollAlong + long * 0.12, pollUp - long * 0.42, 0, lerp(pollAlong, chestAlong, 0.5) + long * 0.03,
      lerp(pollUp - long * 0.4, chestUp, 0.5) - long * 0.04, 0,
    chestAlong, chestUp, 0, bodyDepth * 0.075, black, black, 1, 0.4, 0.05, midDetail * fromSide
  );
  /* the mask */
  strokeIndex = 532;
  headStroke(0.1, -0.02, 0, 0.45, -0.06, 0, 0.98, -0.1, 0, 0.62, white, white, 2, 0.25, 0.036, midDetail);
  headStroke(0.02, 0.3, 0, 0.16, 0.02, 0, 0.3, -0.36, 0, 0.24, black, black, 0, 0.3, 0.045, midDetail * fromSide);
  headStroke(0.36, 0.26, 0, 0.56, 0.16, 0, 0.76, 0.05, 0, lerp(0.26, 0.42, faceOn), black, black, 2, 0.3, 0.05,
    midDetail);
}

/* a scimitar oryx is nearly white, but for its neck and its breast: they are rust, that runs out on the shoulder */
function rustNeck(def, size, bodyLength, bodyDepth, midDetail, nearShade, shade, headParts, topLine) {
  const rust = shade(def.neckc, nearShade),
    light = shade(mix3(def.neckc, def.coat, 0.22), nearShade),
    {pf: pollAlong, pu: pollUp, HL: long} = headParts,
    chestAlong = 0.42 * bodyLength,
    chestUp = (topLine(0.3) - 0.2) * size;
  strokeIndex = 534;
  for (let k = 0; k < 3; k++) {
    /* from the throat to the crest: three broad touches side by side down the neck, that close to one mass */
    const t = k / 2,
      drop = lerp(0.34, 0.1, t) * long,
      from = [pollAlong - long * 0.1 * t, pollUp - drop],
      to = [chestAlong - bodyLength * (0.02 + 0.13 * t), chestUp + bodyDepth * (0.02 + 0.24 * t)];
    for (let s = -1; s <= 1; s += 2)
      stroke(
        from[0], from[1], s * long * 0.1, lerp(from[0], to[0], 0.5), lerp(from[1], to[1], 0.5) - long * 0.06,
          s * bodyDepth * 0.13, to[0], to[1],
        s * bodyDepth * 0.17, bodyDepth * 0.3, rust, light, 0, 0.55, 0.045, midDetail
      );
  }
}
/* an aoudad's hair: it falls from the throat and the breast to the knees, and hangs in chaps round the fore legs */
function chaps(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, headParts) {
  const {pf: pollAlong, pu: pollUp, HL: long} = headParts,
    grown = animal.male ? 1 : 0.6,
    chestAlong = 0.43 * bodyLength,
    chestUp = (build.top(0.3) - 0.36) * size;
  strokeIndex = 540;
  for (let k = 0; k < 9; k++) {
    const t = k / 8,
      colour = shade(times(def.fringe, 0.86 + 0.28 * hash(animal.seed, 60 + k)), nearShade),
      along = lerp(pollAlong + long * 0.12, chestAlong, t),
      up = lerp(pollUp - long * 0.42, chestUp, t),
      fall = size * lerp(0.1, 0.27, t) * grown,
      sway = Math.sin(time * 1.2 + animal.ph + k * 0.7) * 0.006;
    stroke(
      along - long * 0.05, up + size * 0.03, ((k % 3) - 1) * bodyDepth * 0.05, along + size * 0.012, up - fall * 0.5,
        ((k % 3) - 1) * bodyDepth * 0.06,
      along - size * 0.02 + sway, up - fall, ((k % 3) - 1) * bodyDepth * 0.05, size * 0.09, colour, times(colour, 1.1),
        1, 0.45, 0.03, midDetail
    );
  }
  for (const i of [1, 3])
    for (let k = 0; k < 3; k++) {
      const at = i * 5,
        colour = shade(times(def.fringe, 0.9 + 0.12 * k), nearShade),
        x = lerp(legAlong[at + 2], legAlong[at + 3], 0.1 + 0.2 * k),
        y = lerp(legUp[at + 2], legUp[at + 3], 0.1 + 0.2 * k);
      stroke(
        x, y + size * 0.05, legSide[at + 2], x + size * 0.03, y - size * 0.06, legSide[at + 2] * 1.05, x - size * 0.015,
          y - size * 0.2 * grown,
        legSide[at + 2], size * 0.085, colour, times(colour, 1.1), 1, 0.45, 0.035, midDetail
      );
    }
}

/* what a kind has besides: horns and antlers, a mane, a beard, a trunk, the marks of its coat */
function extras(
  animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade, headParts
) {
  const {
    pf: pollAlong, pu: pollUp, c0f: headMidAlong, c0u: headMidUp, cf: faceCos, sf: faceSin, HL: headLengthMetres,
    HD: headDepthMetres
  } = headParts,
    topLine = build.top,
    bottomLine = build.bot,
    kind = build.kind,
    grown = animal.male && animal.s > 0.8;
  /* a place on the skull: back (-) or forward along the animal, up, and out to the side, turning with the head as it is
     lowered */
  const headTilt = headParts.ph - build.face,
    tiltCos = Math.cos(headTilt),
    tiltSin = Math.sin(headTilt),
    skullAlong = (x, y) => pollAlong + (x * tiltCos - y * tiltSin) * headLengthMetres,
    skullUp = (x, y) => pollUp + (x * tiltSin + y * tiltCos) * headLengthMetres;
  const hornStroke = (x0, y0, z0, x1, y1, z1, x2, y2, z2, w, colour, shape, share = 1) => {
    for (let s = -1; s <= 1; s += 2)
      stroke(
        skullAlong(x0, y0), skullUp(x0, y0), s * z0 * headLengthMetres, skullAlong(x1, y1), skullUp(x1, y1),
        s * z1 * headLengthMetres, skullAlong(x2, y2), skullUp(x2, y2), s * z2 * headLengthMetres, w, colour, colour,
        shape, 0.4, 0.04, midDetail * share
      );
  };
  if (def.horn) {
    const darkColour = shade([0.1, 0.085, 0.07], 1),
      paleColour = shade([0.42, 0.34, 0.24], 1);
    strokeIndex = 90;
    if (kind === 'bison')
      hornStroke(0.02, -0.08, 0.26, 0.02, 0.04, 0.5, -0.02, 0.3, 0.44, headLengthMetres * 0.11, darkColour, 1);
    else if (kind === 'gnu') {
      const hornScale = animal.male ? 1 : 0.84,
        gnuHornColour = shade([0.05, 0.045, 0.04], nearShade);
      hornStroke(
        0.03, 0.03, 0.07, 0.04, -0.03, 0.26 * hornScale, 0.05, -0.1, 0.44 * hornScale, headLengthMetres * 0.16,
        gnuHornColour, 1
      );
      hornStroke(
        0.05, -0.1, 0.42 * hornScale, 0.04, 0.08 * hornScale, 0.58 * hornScale, -0.07, 0.36 * hornScale,
        0.44 * hornScale, headLengthMetres * 0.11, gnuHornColour, 1
      );
    } /* out and down from the boss, then up and in */
    else if (kind === 'muskox') {
      const baseColour = shade(def.boss || [0.4, 0.36, 0.28], nearShade);
      hornStroke(-0.03, 0.05, 0.06, -0.06, -0.16, 0.46, 0.08, -0.5, 0.5, headLengthMetres * 0.22, baseColour, 1);
      hornStroke(0.06, -0.46, 0.5, 0.2, -0.6, 0.56, 0.36, -0.4, 0.62, headLengthMetres * 0.09, darkColour, 1);
    } else if (def.horn > 1) {
      /* a ram's horn is brown, darker than its coat: in the colour of the belly it was lost against dry ground */
      const ramHornColour = shade([0.17, 0.13, 0.09], nearShade);
      if (def.latin.startsWith('Ammotragus')) {
        /* out from the brow, back, and in again over the shoulders: smooth, and pale as its coat is */
        const share = animal.male ? 1 : 0.7,
          colour = shade([0.3, 0.22, 0.14], nearShade);
        hornStroke(0.02, 0.1, 0.09, -0.18, 0.4 * share, 0.62 * share, -0.66 * share, 0.34 * share, 0.86 * share,
          headLengthMetres * 0.19, colour, 0);
        hornStroke(-0.58 * share, 0.36 * share, 0.85 * share, -1.02 * share, 0.2 * share, 0.84 * share, -1.2 * share, 0.06, 0.48 * share,
          headLengthMetres * 0.12, colour, 1);
      } else if (def.latin.startsWith('Ovis'))
        hornStroke(0, 0.12, 0.12, -0.5, 0.3, 0.42, -0.2, -0.22, 0.5, headLengthMetres * 0.2, ramHornColour, 1);
      else hornStroke(0, 0.12, 0.1, -0.5, 0.78, 0.26, -1.05, 0.42, 0.42, headLengthMetres * 0.13, ramHornColour, 1);
    } else if (kind === 'goat')
      hornStroke(0.02, 0.1, 0.1, 0, 0.5, 0.14, -0.2, 0.62, 0.18, headLengthMetres * 0.07, darkColour, 1);
    else if (def.latin === 'Oryx dammah') {
      /* a scimitar's: up from the brow and back over the shoulders in one long bow */
      hornStroke(0.05, 0.1, 0.08, -0.34, 0.95, 0.16, -1.22, 1.42, 0.25, headLengthMetres * 0.095 + 0.008, darkColour, 0);
      hornStroke(-1.08, 1.37, 0.235, -1.72, 1.6, 0.3, -2.3, 1.42, 0.32, headLengthMetres * 0.07 + 0.007, darkColour, 1);
    } else if (kind === 'oryx')
      /* two rapiers, almost as long as its leg, in the line of the face and hardly apart */
      hornStroke(0.04, 0.1, 0.08, -0.62, 0.95, 0.16, -1.38, 1.72, 0.27, headLengthMetres * 0.085 + 0.008, darkColour,
        1);
    else if (kind === 'saiga') {
      /* a buck's alone: amber and nearly clear, upright, bent a little out and in again, with rings up to the smooth
         dark tip */
      if (animal.male) {
        const amber = shade([0.72, 0.47, 0.2], 1),
          ring = shade([0.4, 0.24, 0.1], 1),
          tip = shade([0.2, 0.13, 0.08], 1);
        hornStroke(0.05, 0.12, 0.11, -0.1, 0.46, 0.2, -0.24, 0.8, 0.24, headLengthMetres * 0.12, amber, 0);
        hornStroke(-0.21, 0.74, 0.235, -0.31, 0.98, 0.25, -0.34, 1.2, 0.19, headLengthMetres * 0.085, tip, 1);
        for (let k = 0; k < 4; k++) {
          const u = 0.14 + 0.21 * k,
            x = lerp(0.03, -0.24, u),
            y = lerp(0.16, 0.8, u),
            z = 0.12 + 0.17 * u - 0.05 * u * u;
          strokeIndex = 94 + k * 2;
          hornStroke(x - 0.05, y - 0.015, z, x, y, z + 0.004, x + 0.05, y + 0.015, z, headLengthMetres * 0.04, ring, 0, fineDetail);
        }
      }
    } else if (def.latin.startsWith('Antidorcas')) {
      /* a lyre: up and out, and the tips turned in */
      const share = animal.male ? 1 : 0.72;
      hornStroke(0.02, 0.1, 0.09, -0.1, 0.5 * share, 0.26, -0.16, 0.92 * share, 0.34, headLengthMetres * 0.09 + 0.01,
        darkColour, 0);
      hornStroke(-0.14, 0.84 * share, 0.33, -0.12, 1.12 * share, 0.36, -0.02, 1.2 * share, 0.2,
        headLengthMetres * 0.055 + 0.01, darkColour, 1);
    } else if (def.latin.startsWith('Pantholops')) {
      /* two thin rods, longer than its face twice over, nearly upright, a little back and the points forward again */
      if (animal.male) {
        hornStroke(0.02, 0.12, 0.09, -0.3, 0.98, 0.2, -0.36, 1.72, 0.3, headLengthMetres * 0.075 + 0.007, darkColour, 0);
        hornStroke(-0.35, 1.45, 0.265, -0.33, 1.95, 0.33, -0.2, 2.3, 0.33, headLengthMetres * 0.05 + 0.006, darkColour, 1);
      }
    } else if (def.latin.startsWith('Procapra')) {
      /* close together and straight up, then back in a bow */
      if (animal.male)
        hornStroke(0.05, 0.12, 0.07, 0.02, 0.8, 0.14, -0.62, 1.12, 0.24, headLengthMetres * 0.08 + 0.008, darkColour, 1);
    } else hornStroke(0.02, 0.1, 0.1, -0.2, 0.62, 0.3, -0.1, 1.2, 0.2, headLengthMetres * 0.07 + 0.012, darkColour, 1);
  }
  /* a dark line down the front of the fore legs (shins: a chiru buck) */
  if (def.shins && animal.male)
    for (const i of [1, 3]) {
      const at = i * 5,
        colour = shade(def.shins, nearShade * 1.1);
      strokeIndex = 524 + i;
      stroke(
        legAlong[at + 2] + size * 0.012, legUp[at + 2], legSide[at + 2],
        legAlong[at + 3] + size * 0.016, legUp[at + 3], legSide[at + 3],
        legAlong[at + 4] + size * 0.01, legUp[at + 4], legSide[at + 4], size * 0.034, colour, colour, 0, 0.3, 0.03, midDetail
      );
    }
  /* the neck from the withers to the poll, for what grows along it */
  const witherAlong = 0.22 * bodyLength,
    witherUp = (topLine(0.22) - 0.02) * size;
  if (def.flank) flankMarks(def, build, size, bodyLength, midDetail * headParts.alongShare, nearShade, shade);
  if (def.latin === 'Oryx dammah') rustNeck(def, size, bodyLength, bodyDepth, midDetail, nearShade, shade, headParts, topLine);
  else if (kind === 'oryx') oryxMarks(animal, def, size, bodyLength, bodyDepth, midDetail, nearShade, shade, headParts,
    topLine);
  if (def.fringe) chaps(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, headParts);
  if (kind === 'gnu')
    gnuCoat(animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, nearShade, shade, headParts);
  else if (kind === 'lynx' || kind === 'bobcat')
    lynxCoat(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade);
  else if (kind === 'islandfox')
    islandfoxCoat(
      animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade, headParts
    );
  else if (kind === 'hare') hareCoat(animal, def, build, size, bodyLength, midDetail, nearShade, shade);
  else if (build.tail === 'ape')
    apeCoat(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, headParts.cb1);
  else if (build.tail === 'bush') {
    bushTail(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, headParts.cb1);
    if (kind === 'tanuki')
      tanukiCoat(
        animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts
      );
  } else if (build.tail === 'curl') curlTail(animal, def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade);
  else if (kind === 'vicuna' || kind === 'guanaco') vicunaCoat(def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade);
  else if (kind === 'muskox')
    muskoxCoat(
      animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts
    );
  if (kind === 'bison' || (kind === 'goat' && def.horn > 1 && def.latin.startsWith('Capra'))) {
    const beardColour = shade(times(headParts.headA, 0.7), nearShade),
      /* its root lies inside the chin: a pointed stroke that begins under it hangs loose */
      beardAlong = headMidAlong + faceCos * headLengthMetres * 0.66 + faceSin * headDepthMetres * 0.12,
      beardUp = headMidUp + faceSin * headLengthMetres * 0.66 - faceCos * headDepthMetres * 0.12,
      beardLength = headLengthMetres * (kind === 'bison' ? 0.62 : 0.38);
    strokeIndex = 114;
    stroke(
      beardAlong, beardUp, 0, beardAlong - headLengthMetres * 0.03, beardUp - beardLength * 0.5, 0,
      beardAlong - headLengthMetres * 0.02, beardUp - beardLength, 0,
      headLengthMetres * (kind === 'bison' ? 0.3 : 0.16), beardColour, beardColour, 1, 0.5, 0.03, midDetail
    );
  }
  /* a bison's wool: over the brow, and down the forelegs */
  if (kind === 'bison') {
    const woolColour = shade(times(headParts.headA, 0.8), nearShade);
    strokeIndex = 116;
    stroke(
      pollAlong - headLengthMetres * 0.2, pollUp - headLengthMetres * 0.05, 0, pollAlong + headLengthMetres * 0.02,
      pollUp + headLengthMetres * 0.1, 0,
      pollAlong + faceCos * headLengthMetres * 0.3 - faceSin * headDepthMetres * 0.35,
      pollUp + faceSin * headLengthMetres * 0.3 + faceCos * headDepthMetres * 0.35, 0, headLengthMetres * 0.5,
      woolColour, woolColour, 3, 0.4, 0.04, midDetail
    );
  }
  if (def.ruff && grown) {
    const ruffColour = shade(def.ruff, nearShade);
    strokeIndex = 118;
    stroke(
      witherAlong + size * 0.05, witherUp - bodyDepth * 0.1, 0, (witherAlong + pollAlong) * 0.5 + size * 0.02,
      (witherUp + pollUp) * 0.5 - bodyDepth * 0.12, 0, headMidAlong - headLengthMetres * 0.05,
      headMidUp - headDepthMetres * 0.55, 0, bodyDepth * 0.95, ruffColour, times(ruffColour, 1.25), 3, 0.35, 0.05,
      midDetail * headParts.alongShare
    );
    /* from before it stands round the face, from behind over the shoulders */
    if (headParts.across > 0) {
      const ringAlong = lerp(witherAlong, headMidAlong - headLengthMetres * 0.05, headParts.end > 0 ? 0.75 : 0.45);
      strokeIndex = 570;
      stroke(
        ringAlong, headMidUp + headDepthMetres * 0.95, 0, ringAlong, headMidUp - headDepthMetres * 0.1, 0, ringAlong,
        headMidUp - headDepthMetres * 1.35, 0, bodyDepth * 0.92, times(ruffColour, 1.15), times(ruffColour, 0.85), 3, 0.4,
        0.01, midDetail * headParts.across
      );
    }
    /* large on the picture, the mane is more than one dab: locks that hang from its crest, dark and light by turns */
    const locks = headParts.large * headParts.alongShare;
    if (locks > 0) {
      const midAlong = (witherAlong + pollAlong) * 0.5 + size * 0.02,
        midUp = (witherUp + pollUp) * 0.5 - bodyDepth * 0.12,
        reach = bodyDepth * 0.44;
      for (let k = 0; k < 7; k++) {
        const angle = lerp(0.35, 2.75, (k + hash(animal.seed, 200 + k) * 0.6) / 7),
          fromAlong = midAlong + Math.cos(angle) * reach * 0.75,
          fromUp = midUp + Math.sin(angle) * reach * 0.6,
          colour = times(ruffColour, k & 1 ? 0.84 : 1.14);
        strokeIndex = 560 + k;
        stroke(
          fromAlong, fromUp, 0, fromAlong - reach * 0.1, fromUp - reach * 0.5, 0, fromAlong - reach * 0.06,
          fromUp - reach * 1.05, 0, reach * 0.24, colour, colour, 1, 0.5, 0.06, locks * 0.6
        );
      }
    }
  }
  if (def.mark === 'spot') spots(animal, def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade, headParts);
}

/* THE SPOTS of the coat, in its second pigment, each animal its own (stripes, and a cheetah's spots: hides.js; a
   deer's: deer.js): a hyena's dark blots, no two of a size, on its neck and its thighs as well. They lie
   round the body on both flanks, not in its middle: from above or from behind those would stand in one line down the
   spine. A dab as long as it is wide is round: a shorter one hangs as a drop; it lies across the picture, or from before
   it is a dash */
function spots(animal, def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade, headParts) {
  const topLine = build.top,
    bottomLine = build.bot,
    markColour = shade(def.coat2, nearShade),
    faintColour = shade(mix3(def.coat2, def.coat, 0.4), nearShade),
    seed = animal.seed,
    spotCount = 24,
    w = bodyDepth * 0.105,
    halfWidth = bodyDepth * 0.27,
    eyeSide = (-aheadZ * toEyeX + aheadX * toEyeZ) / size,
    eyeAhead = (aheadX * toEyeX + aheadZ * toEyeZ) / size,
    eyeUp = toEyeY / size,
    level = Math.hypot(eyeSide, eyeAhead) || 1,
    acrossAlong = Math.abs(eyeSide) / level,
    acrossOut = (eyeSide < 0 ? 1 : -1) * eyeAhead / level,
    dab = (own, along, height, out, width, share) => {
      if (share <= 0) return;
      const half = width * 0.55,
        colour = hash(seed, own + 60) < 0.35 ? faintColour : markColour;
      strokeIndex = own;
      stroke(
        along - half * acrossAlong, height, out - half * acrossOut, along, height + w * 0.04, out,
        along + half * acrossAlong, height, out + half * acrossOut, width, colour, colour, 3, 0.3, 0.16, share
      );
    },
    sized = own => 0.55 + 0.85 * hash(seed, own + 40);
  for (let flank = -1; flank <= 1; flank += 2) {
    for (let i = 0; i < spotCount; i++) {
      const own = flank > 0 ? i : i + 300,
        row = i % 4,
        along = lerp(
          -0.44, 0.4,
          (((i - row) / 4 + 0.25 * row + hash(seed, own) * 0.7) / (spotCount / 4)) % 1
        ),
        heightShare = lerp(0.2, 0.94, (row + hash(seed, own + 20)) / 4),
        upward = 2 * heightShare - 1,
        outward = Math.sqrt(1 - upward * upward),
        /* how far this place of the skin is turned to the eye */
        facing = flank * outward * eyeSide + upward * eyeUp;
      dab(
        140 + own, along * bodyLength, lerp(bottomLine(along), topLine(along), heightShare) * size,
        flank * outward * halfWidth, w * sized(own) * lerp(0.7, 1, facing),
        midDetail * smooth(0.25, 0.55, facing) * lerp(0.35, 1, headParts.alongShare)
      );
    }
    /* the thigh, down to over the hock, and the neck: they go with the leg and with the head */
    const leg = (flank < 0 ? 0 : 2) * 5,
      seen = midDetail * smooth(0.1, 0.45, flank * eyeSide),
      thighSpots = 8;
    for (let i = 0; i < thighSpots; i++) {
      const own = 800 + i + (flank > 0 ? 0 : 20),
        t = lerp(0.12, 0.9, (i + 0.5 * hash(seed, own)) / thighSpots),
        aside = (((i * 0.618) % 1) - 0.5) * lerp(0.3, 0.1, t) * size;
      dab(
        own, lerp(-0.38 * bodyLength, (legAlong[leg + 1] + legAlong[leg + 2]) * 0.5, t) + aside,
        lerp(topLine(-0.38) * size - w, (legUp[leg + 1] + legUp[leg + 2]) * 0.5, t), flank * halfWidth * 0.8,
        w * sized(own) * 0.85, seen
      );
    }
    for (let i = 0; i < 7; i++) {
      const own = 850 + i + (flank > 0 ? 0 : 20),
        t = lerp(0.05, 0.8, (i + 0.5 * hash(seed, own)) / 7),
        down = (((i * 0.618) % 1) - 0.4) * bodyDepth * 0.42;
      dab(
        own, lerp(headParts.nbF * size, headParts.c0f, t) + down * 0.4, lerp(headParts.nbU * size, headParts.c0u, t) - down,
        flank * halfWidth * lerp(0.8, 0.55, t), w * sized(own) * 0.75, seen
      );
    }
    /* from behind they lie down both sides of the rump, from before down both shoulders */
    const rear = headParts.end < 0;
    for (let i = 0; headParts.across > 0 && i < 9; i++) {
      const own = 900 + i + (flank > 0 ? 0 : 20) + (rear ? 0 : 50),
        t = lerp(0.1, rear ? 0.98 : 0.8, (i + 0.6 * hash(seed, own)) / 9),
        place = rear ? -0.34 : 0.34,
        out = lerp(0.42, 1, ((i * 0.618) % 1) * 0.75 + 0.25 * hash(seed, own + 10)) * Math.sin(PI * lerp(0.3, 0.75, t));
      dab(
        own, place * bodyLength * 1.2, lerp(topLine(place), bottomLine(place) - 0.06, t) * size,
        flank * out * bodyDepth * build.wd * 0.5, w * sized(own) * 0.85, midDetail * headParts.across
      );
    }
  }
}
