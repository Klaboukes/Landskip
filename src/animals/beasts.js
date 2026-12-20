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
   high the rump is; dip: how far the back sags between; tuck: how deep the flank is, as a share of the chest; nbf, nbu:
   where the neck leaves the body (along the body, up); face: which way the face points when the head is up, graze: when
   it is down; hdd: how deep the head is at the brow, as a share of its length; mz: a blunt muzzle, as a share of that
   depth; nk: how thick the neck is at its base, as a share of the chest, nl: how long (times the kind's own), up: how
   steeply it is carried; arm, gask, can: the width of the forearm, the gaskin and the cannon; fh: how high the fetlock
   stands; lat: how far from the middle the feet stand; lift: how high a foot is lifted; pace: how fast it walks (times
   1.15 times the root of its height, in m/s: the pace the real one walks at when it goes somewhere, a bison 1.5 m/s, an
   elephant 1.3, a wolf 1.3), turn: how fast it turns (rad/s); ear: how long its ears are, earup: they stand up; hs: a
   larger head than the kind's own number says; hq, sq: how heavy the haunch and the shoulder are; col: how far its legs
   are columns, straight under it (an elephant's), not folded (a deer's); swn, swt, swf: one that swims: how steeply it
   holds its neck, how far its forehand rides up, and where its face points (a wildebeest: head clear of the water, rump
   awash); str: how long its stride is at a walk, sw: for how much of it a foot is carried; head: a head of its own
   (HEAD below), in place of the one every build has; rump: how far the back falls away to the tail (a hare's round
   rump); wt: how high its shoulders are when they are not as high as it is said to stand (a hare crouches: 1 is when it
   sits up); th, sh, hft: a hind leg that stands on the whole of its foot (a hare's, a monkey's, a marmot's): how long
   thigh, shank and foot are, hipf, hipd: where the hip lies (along the body; under the croup), hfo: how far before the
   hip the ball of the foot stands; fj: the joints of a fore leg of its own (bones); ord: the order its feet go in when
   that is not a walk's (a hare: both hind feet, then the fore feet), hop: how far it rocks with that; sit: it sits up
   where it rests (how often), sita: how far its trunk turns up about its hips, sitb, sitd: how far its hips go back and
   down, sitn: how much of the turn its neck takes back, sitv: how fast; hand: where its fore feet go meanwhile (knee:
   onto its knees, hang: before its chest at hgf, hgu from the shoulder; else they stay on the ground) */
const BASE_FRAME = {
  croup: 1.02,
  dip: 0.03,
  tuck: 0.78,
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
  rump: 0,
  head: '',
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
  hgu: 0
};
const FRAMES = {
  deer: {},
  antelope: {pace: 1.15, up: 1.05, arm: 0.11, gask: 0.15, can: 0.042, nk: 0.5, tuck: 0.74},
  goat: {
    pace: 0.97, up: 0.75, nl: 1.1, croup: 1, dip: 0.01, tuck: 0.92, hdd: 0.55, arm: 0.14, can: 0.055, ear: 0.8, nk: 0.66
  },
  horse: {
    pace: 1.1, up: 0.8, nl: 1.15, croup: 1, dip: 0.05, tuck: 0.9, nbu: 0.83, face: -0.95, hdd: 0.44, mz: 0.62, nk: 0.7,
    arm: 0.15, gask: 0.2, can: 0.06, tail: 'hair', ear: 0.55
  },
  bison: {
    up: -0.15, nl: 1, stf: 0.05, hk: 0.45, croup: 0.8, dip: 0, tuck: 0.62, nbu: 0.66, face: -1.15, hdd: 0.78, mz: 0.6,
    nk: 0.95, arm: 0.2, gask: 0.24, can: 0.07, lat: 0.11, tail: 'tuft', ear: 0.5, earup: 0, pace: 0.97, hq: 0.86,
    sq: 1.15
  },
  ox: {
    up: 0.15, nl: 1, croup: 0.97, dip: 0.02, tuck: 0.92, nbu: 0.72, face: -0.8, hdd: 0.6, mz: 0.62, nk: 0.78, arm: 0.18,
    gask: 0.2, can: 0.075, lat: 0.11, tail: 'tuft', ear: 1.1, earup: 0, pace: 0.93
  },
  gnu: {
    pace: 1.12, up: 0.2, nl: 1.05, croup: 0.8, dip: 0, tuck: 0.66, nbu: 0.72, face: -1.02, hdd: 0.46, mz: 0.66,
    nk: 0.68, arm: 0.12, gask: 0.15, can: 0.045, tail: 'switch', earup: 0, ear: 0.7, hq: 0.8, sq: 1.15, swn: 1.3,
    swt: 0.13, swf: -0.6
  },
  muskox: {
    up: -0.1, nl: 1, croup: 0.9, dip: 0, tuck: 1, nbf: 0.43, nbu: 0.6, face: -0.72, hdd: 0.8, mz: 0.62, nk: 1,
    arm: 0.24, gask: 0.24, can: 0.11, lat: 0.11, tail: 'none', ear: 0.4, earup: 0, pace: 0.84, head: 'muskox'
  },
  moose: {
    pace: 0.95, up: 0.5, nl: 1.2, croup: 0.93, dip: 0.02, tuck: 0.8, nbu: 0.74, face: -0.75, hdd: 0.5, mz: 0.85,
    nk: 0.6, arm: 0.13, gask: 0.17, can: 0.06, ear: 1.1
  },
  elephant: {
    up: 0.25, nl: 1, croup: 0.93, dip: 0.035, tuck: 1, nbu: 0.86, face: -1.3, hdd: 0.8, nk: 1, arm: 0.25, gask: 0.27,
    can: 0.17, fh: 0.05, lat: 0.13, lift: 0.05, tail: 'thin', pace: 0.63, turn: 0.45, foot: 'pad', dk: 0.86, col: 0.9
  },
  giraffe: {
    up: 1.25, nl: 1.05, croup: 0.8, dip: 0, tuck: 0.7, nbu: 0.9, face: -0.45, hdd: 0.5, nk: 0.75, arm: 0.14, gask: 0.17,
    can: 0.062, tail: 'tuft', ear: 0.8, pace: 0.66, head: 'giraffe', hs: 1.15
  },
  cat: {
    pace: 1, up: 0.3, nl: 0.85, hs: 1.2, croup: 0.98, dip: 0.03, tuck: 0.74, face: -0.25, hdd: 0.8, mz: 0.56, nk: 0.72,
    arm: 0.17, gask: 0.2, can: 0.1, fh: 0.05, lift: 0.06, tail: 'long', ear: 0.6, foot: 'paw', head: 'cat', str: 1.08,
    sw: 0.33
  },
  /* a lynx: long legs under a short body, the rump higher than the shoulders, large paws, a bobbed tail; a cheetah: a
     deep chest and a waist drawn up, thin legs, a small head */
  lynx: {
    pace: 1, up: 0.55, nl: 0.72, hs: 1.08, croup: 1.07, dip: 0.02, tuck: 0.82, nbu: 0.83, face: -0.25, hdd: 0.88,
    mz: 0.5, nk: 0.86, arm: 0.2, gask: 0.25, can: 0.13, fh: 0.055, lat: 0.1, lift: 0.06, tail: 'bob', ear: 0.6,
    foot: 'paw', head: 'cat', hq: 1.1, str: 1.05, sw: 0.33
  },
  cheetah: {
    pace: 1, up: 0.45, nl: 0.95, croup: 0.98, dip: 0.045, tuck: 0.56, nbu: 0.84, face: -0.25, hdd: 0.86, mz: 0.5,
    nk: 0.56, arm: 0.12, gask: 0.165, can: 0.065, fh: 0.05, lat: 0.075, lift: 0.06, tail: 'long', ear: 0.45,
    foot: 'paw', head: 'cat', hq: 0.9, sq: 0.9, str: 1.07, sw: 0.33
  },
  dog: {
    pace: 1.3, up: 0.55, nl: 1.1, croup: 0.97, dip: 0.02, tuck: 0.66, nbu: 0.82, face: -0.2, hdd: 0.6, mz: 0.45,
    nk: 0.66, arm: 0.12, gask: 0.16, can: 0.07, fh: 0.05, tail: 'brush', ear: 0.9, foot: 'paw', head: 'dog'
  },
  hyena: {
    pace: 1.17, up: 0.55, nl: 1.1, croup: 0.8, dip: 0, tuck: 0.7, nbu: 0.8, face: -0.3, hdd: 0.7, mz: 0.6, nk: 0.92,
    arm: 0.14, gask: 0.16, can: 0.08, fh: 0.05, tail: 'tuft', ear: 0.6, foot: 'paw', head: 'dog'
  },
  bear: {
    up: 0.1, nl: 1, croup: 0.98, dip: -0.02, tuck: 0.95, nbu: 0.74, face: -0.35, hdd: 0.75, mz: 0.55, nk: 0.9,
    arm: 0.27, gask: 0.28, can: 0.16, fh: 0.04, lat: 0.1, lift: 0.05, tail: 'none', ear: 0.5, pace: 1.02, foot: 'pad',
    col: 0.35, head: 'bear'
  },
  pig: {
    pace: 1.08, up: -0.1, nl: 1, croup: 0.95, dip: -0.02, tuck: 1, nbu: 0.66, face: -0.6, hdd: 0.62, mz: 0.5, nk: 0.9,
    arm: 0.17, gask: 0.2, can: 0.08, tail: 'thin', ear: 0.8, head: 'pig'
  },
  hippo: {
    up: -0.05, nl: 1, croup: 0.98, dip: -0.02, tuck: 1.02, nbu: 0.7, face: -0.5, hdd: 0.85, mz: 1, nk: 1, arm: 0.28,
    gask: 0.28, can: 0.2, fh: 0.04, lat: 0.13, lift: 0.04, tail: 'thin', ear: 0.4, pace: 0.71, turn: 0.45, foot: 'pad',
    col: 0.7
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
    tuck: 1.05,
    nbf: 0.38,
    nbu: 0.62,
    face: -0.3,
    graze: -0.95,
    hdd: 0.7,
    mz: 0.62,
    nk: 0.9,
    arm: 0.12,
    gask: 0.16,
    can: 0.085,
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
    pace: 0.95, up: 0.3, nl: 1, croup: 1, dip: -0.07, rump: 0.3, tuck: 1, nbf: 0.43, nbu: 0.62, face: -0.12, hdd: 0.82,
    mz: 0.72, nk: 0.62, arm: 0.2, gask: 0.2, can: 0.13, fh: 0.05, lat: 0.12, lift: 0.08, tail: 'bush', ear: 0.3,
    foot: 'paw', head: 'marmot', hq: 1.05, sq: 0.9, th: 0.34, sh: 0.34, hft: 0.36, hipf: -0.3, hipd: 0.36, hfo: 0.24,
    fhi: 3.4, str: 1, sit: 0.7, sita: 1.25, sitb: 0, sitd: 0.2, sitn: 0.75, sitv: 2.2, hand: 'hang', hgf: 0.28,
    hgu: -0.42
  },
  /* a raccoon dog: short legs under a long coat, a back a little arched, a short muzzle, a short bushy tail that hangs
   */
  tanuki: {
    pace: 1, up: 0.3, nl: 0.9, croup: 1, dip: -0.04, rump: 0.12, tuck: 1, nbf: 0.42, nbu: 0.74, face: -0.3, hdd: 0.76,
    mz: 0.5, nk: 0.95, arm: 0.19, gask: 0.22, can: 0.11, fh: 0.05, lat: 0.1, lift: 0.07, tail: 'bush', ear: 0.5,
    foot: 'paw', head: 'tanuki', hq: 1.05, str: 1.05
  },
  /* a monkey: arms as long as its legs, both long and straight under a short body, the feet set down whole; a round
     head with a bare face. It goes hind foot, then the fore foot of the other side, and sits where it rests, hands on
     its knees. A baboon: the shoulders higher than the rump, a long muzzle like a dog's, the tail up from its root and
     then down */
  monkey: {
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
const FRAME_OF_GENUS = {
  Bison: 'bison', Ovibos: 'muskox', Syncerus: 'ox', Taurotragus: 'ox', Connochaetes: 'gnu', Alces: 'moose',
  Equus: 'horse', Loxodonta: 'elephant', Giraffa: 'giraffe', Eudorcas: 'antelope', Aepyceros: 'antelope',
  Antilocapra: 'antelope', Ovis: 'goat', Capra: 'goat', Rupicapra: 'goat', Capricornis: 'goat', Ursus: 'bear',
  Vulpes: 'dog', Canis: 'dog', Lupulella: 'dog', Nyctereutes: 'tanuki', Crocuta: 'hyena', Lynx: 'lynx', Panthera: 'cat',
  Acinonyx: 'cheetah', Sus: 'pig', Phacochoerus: 'pig', Dicotyles: 'pig', Hippopotamus: 'hippo', Lepus: 'hare',
  Marmota: 'marmot', Papio: 'baboon', Macaca: 'monkey'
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
  const kind = FRAME_OF_GENUS[def.latin.split(' ')[0]] || 'deer',
    build = {...BASE_FRAME, ...FRAMES[kind], kind},
    lengthShare = def.len,
    hump = def.hump || 0,
    croup = build.croup,
    standHeight = build.wt || 1,
    chestBottom = standHeight - def.deep * (build.dk || 1),
    witherHeight = standHeight - hump * 0.45;
  if (def.brush && build.tail !== 'bush') build.tail = 'brush';
  else if (def.tail === 0 && build.tail === 'flag') build.tail = 'stub';
  /* a zebra's tail is a thin dock with a dark tuft, not a horse's fall of hair */
  if (def.mark === 'stripe' && kind === 'horse') build.tail = 'tuft';
  /* the line of the back and the line of the belly, from the rump (-.5) to the chest (.45) */
  const rump = build.rump || 0;
  build.top = along => {
    const t = clamp((along + 0.47) / 0.72, 0, 1),
      x = (along - 0.2) / 0.3,
      bump = Math.max(0, 1 - x * x);
    return (
      lerp(croup, witherHeight, t) -
      build.dip * 4 * t * (1 - t) +
      hump * 0.45 * bump * bump -
      rump * smooth(0.26, 0.5, -along)
    );
  };
  const flankHeight = build.top(-0.3) - def.deep * (build.dk || 1) * build.tuck,
    waistHeight = Math.min(flankHeight, chestBottom) - 0.012;
  build.bot = along =>
    along < 0
      ? lerp(flankHeight, waistHeight, smooth(-0.35, 0, along))
      : lerp(waistHeight, chestBottom, smooth(0, 0.3, along));
  build.br = chestBottom;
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
function stand(animal, def, size, build) {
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
      if (due > feet[offset + 7] || Math.hypot(feet[offset] - homeX, feet[offset + 1] - homeZ) > 0.6 * size) {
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
  const build = def._b;
  if (!build) return 1;
  const onAllFours = Math.max(build.top(0.2), build.top(-0.47)),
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
    build = frame(def);
  if (!animal.ft) stand(animal, def, size, build);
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
    /* one that sits up comes down on its four feet before it moves on; in snow it lifts its head first, so that its
       mouth never leaves the patch while it is down */
    if (animal.sitShare > 0.03) {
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
   enough, and stands before it with its mouth at the leaves: a giraffe looks up into a crown, a moose or a deer takes
   what is level with its face or lower. group.twigs (fauna.js): what stands within its ground, each [x, z, its foot,
   how high its leaf begins, how high it goes, half its width]. It walks straight up to the side that is nearest to it.
   reachUp: the neck and the face for a mouth that high (in shares of its height): reachNeck, reachFace, and how far
   before it the mouth is then, reachMouth */
let reachNeck = 0,
  reachFace = 0,
  reachMouth = 0;
function reachUp(def, build, height) {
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

/* where a giraffe's neck stroke ends, in lengths of its neck from the shoulder to the jaw; and the neck as it was last
   painted, for the patches that lie on it: where it begins, how far it runs to the jaw, how far it bows */
const NECK_PAST = 1.12;
let neckFromAlong = 0,
  neckFromUp = 0,
  neckRunAlong = 0,
  neckRunUp = 0,
  neckBowOut = 0;
/* how much of a marked coat is its second pigment, for the one colour it has from afar: a zebra is half black, a
   giraffe more patch than line */
const MARK_SHARE = {stripehorse: 0.48, patch: 0.55};
/* how many strokes of hair lie along the flank of one that stands large: four rows of them */
const COAT_HAIRS = 24;

export function beast(layer, baseOpacity, born, animal, def, time) {
  if (def.wint && W.season === 'winter')
    def =
      def._wd ||
      (def._wd = {
        ...def, coat: def.wint, coat2: def.wint, _b: undefined, _wd: undefined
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
  originX = animal.x;
  originY = animal.by + (animal.gy || 0);
  originZ = animal.z;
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
  const coat = def.mark
      ? mix3(def.coat, def.coat2, (MARK_SHARE[def.mark + kind] || MARK_SHARE[def.mark] || 0.3) * (1 - midDetail))
      : def.coat,
    secondColour = /* a zebra is half black: far off a grey, not a pale horse */ def.mark
      ? coat
      : def.pale
        ? times(coat, 1.15)
        : def.coat2;
  const isBison = kind === 'bison',
    isGnu = kind === 'gnu',
    capeAlbedo = isBison ? times(mix3(def.coat, def.coat2, 0.9), 1.2) : coat,
    hindAlbedo = isBison ? mix3(def.coat, def.coat2, 0.35) : coat,
    headAlbedo = isBison ? times(def.coat, 0.6) : isGnu ? times(def.coat, 0.3) : def.darkneck || coat,
    legAlbedo = def.legc || times(def.coat, isBison ? 0.5 : 0.68);
  const bodyColour1 = shade(hindAlbedo, nearShade),
    bodyColour2 = shade(isBison ? hindAlbedo : secondColour, nearShade),
    capeColour1 = shade(capeAlbedo, nearShade),
    capeColour2 = shade(isBison ? times(capeAlbedo, 0.8) : secondColour, nearShade),
    headColour1 = shade(headAlbedo, nearShade),
    headColour2 = shade(def.darkneck || isBison || isGnu ? headAlbedo : secondColour, nearShade),
    legColour = shade(legAlbedo, nearShade * 0.92),
    farLegColour = shade(legAlbedo, farShade),
    underColour = mix3(
      shade(def.pale ? mix3(def.coat, def.coat2, 0.5) : hindAlbedo, nearShade * 0.66),
      shadeUnder(def.pale ? mix3(def.coat, def.coat2, 0.5) : hindAlbedo, 0.9), 0.22
    );
  const farBodyColour = shade(hindAlbedo, farShade),
    farCapeColour = shade(capeAlbedo, farShade),
    darkColour = shade(times(headAlbedo, 0.32), nearShade),
    paleColour = def.pale ? shade(def.coat2, nearShade) : null;
  pitch = animal.pitch + (animal.gp || 0) + (animal.hu || 0) * (build.swt || 0.1);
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
      footDx = feet[offset] - animal.x,
      footDz = feet[offset + 1] - animal.z,
      swing = feet[offset + 6],
      swingLift = swing < 1 ? Math.sin(PI * swing) : 0;
    let along = (footDx * aheadX + footDz * aheadZ) / size,
      up = (feet[offset + 2] - originY) / size + build.lift * swingLift * (1 + 2.2 * gallop) - along * pitch;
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
    }
    if (chain.plant) plant(chain, swingLift * (1 + 0.9 * gallop), rootAlong, rootUp, along, up);
    else
      fold(
        chain, swingLift * (1 + 0.9 * gallop), rootAlong, rootUp,
        along - (isFore ? 0.005 : 0.012) * lengthShare + build.fh * 0.5 * swingLift, up + build.fh
      );
    for (let j = 0; j <= chain.n; j++) {
      legAlong[i * 5 + j] = jointsAlong[j] * size;
      legUp[i * 5 + j] = jointsUp[j] * size;
      legSide[i * 5 + j] = lerp(rootSide, (-footDx * aheadZ + footDz * aheadX) / size, j / chain.n) * size;
    }
    footAlong[i] = along * size;
    footUp[i] = up * size;
    footSide[i] = -footDx * aheadZ + footDz * aheadX;
  }
  const far = bodyDetail <= 0;
  /* THE BODY: a barrel from the rump to the chest */
  strokeIndex = 0;
  {
    const q0 = -0.45,
      q1 = -0.02,
      q2 = 0.4;
    stroke(
      -0.49 * bodyLength, (topLine(q0) + bottomLine(q0)) * 0.5 * size, 0, q1 * bodyLength,
      (topLine(q1) + bottomLine(q1)) * 0.5 * size, 0, 0.44 * bodyLength, (topLine(q2) + bottomLine(q2)) * 0.5 * size, 0,
      (topLine(q1) - bottomLine(q1)) * size * 1.1, bodyColour1, bodyColour2, 2, 0.25, 0, 1
    );
  }
  /* a muskox's long hair: its body reaches down over its legs */
  if (kind === 'muskox')
    stroke(
      -0.46 * bodyLength, (bottomLine(-0.45) + 0.03) * size, 0, -0.02 * bodyLength, (bottomLine(0) + 0.02) * size, 0,
      0.43 * bodyLength, (bottomLine(0.4) + 0.03) * size, 0, 0.24 * size, bodyColour1, bodyColour1, 2, 0.3, 0, 1
    );
  /* the hump over the shoulders */
  if (hump > 0.04) {
    const humpWidth = (0.16 + hump * 0.8) * size;
    stroke(
      -0.1 * bodyLength, (topLine(-0.1) - 0.05) * size, 0, 0.2 * bodyLength, size - humpWidth * 0.5, 0,
      0.47 * bodyLength, (build.nbu + 0.02) * size, 0, humpWidth, capeColour1, capeColour2, 2, 0.3, 0, 1
    );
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
      Math.sin(animal.cycle * 2 * TAU + 1) * 0.03 * Math.min(1, (animal.v * 3) / size) * (1 - gallop) -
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
    neckAngle =
      lerp(neckAngleBrowse, neckAngleGraze, grazeShare) +
      nod * (1 - browse) +
      headRaise * (Math.max(neckAngleUp, build.swn || 0.92) - neckAngleUp) -
      sitTurn * build.sitn,
    faceAngle =
      lerp(faceAngleBrowse, build.graze, grazeShare) + headRaise * ((build.swf || -0.12) - build.face) - sitTurn,
    faceCos = Math.cos(faceAngle),
    faceSin = Math.sin(faceAngle);
  const pollAlong = (neckBaseAlong + neckLength * Math.cos(neckAngle)) * size,
    pollUp = (neckBaseUp + neckLength * Math.sin(neckAngle)) * size,
    headLengthMetres = headLength * size,
    headDepthMetres = headDepth * size,
    headMidAlong = pollAlong + faceSin * headDepthMetres * 0.3,
    headMidUp = pollUp - faceCos * headDepthMetres * 0.3; /* the poll, and the middle of the head below it */
  strokeIndex = 4;
  {
    const neckStartAlong = (neckBaseAlong - 0.09) * size,
      neckStartUp = (neckBaseUp - 0.04) * size,
      jawAlong = headMidAlong + faceCos * headLengthMetres * 0.1,
      jawUp = headMidUp + faceSin * headLengthMetres * 0.1,
      neckDx = jawAlong - neckStartAlong,
      neckDu = jawUp - neckStartUp,
      neckLen = Math.hypot(neckDx, neckDu) || 1,
      neckBow = neckLength * size * 0.07 * (1 - grazeShare);
    /* the neck is a stroke that thins to a point past the head: the head hides the point. On a giraffe's neck that
       point was a thorn half a metre long over its head: there the stroke ends just past the jaw (NECK_PAST), and a
       second one of half the width carries the upper neck to the head */
    const past = kind === 'giraffe' ? NECK_PAST : 1.3;
    neckFromAlong = neckStartAlong;
    neckFromUp = neckStartUp;
    neckRunAlong = neckDx;
    neckRunUp = neckDu;
    neckBowOut = neckBow;
    stroke(
      neckStartAlong, neckStartUp, 0, neckStartAlong + neckDx * past * 0.5 - (neckDu / neckLen) * neckBow,
      neckStartUp + neckDu * past * 0.5 + (neckDx / neckLen) * neckBow, 0, neckStartAlong + neckDx * past,
      neckStartUp + neckDu * past, 0, build.nk * bodyDepth, capeColour1, headColour1, 1, 0.25, 0, 1
    );
    if (kind === 'giraffe')
      stroke(
        neckStartAlong + neckDx * 0.5 - (neckDu / neckLen) * neckBow * 0.98,
        neckStartUp + neckDu * 0.5 + (neckDx / neckLen) * neckBow * 0.98, 0,
        neckStartAlong + neckDx * 0.76 - (neckDu / neckLen) * neckBow * 0.87,
        neckStartUp + neckDu * 0.76 + (neckDx / neckLen) * neckBow * 0.87, 0, neckStartAlong + neckDx * 1.02,
        neckStartUp + neckDu * 1.02, 0, build.nk * bodyDepth * 0.5, mix3(capeColour1, headColour1, 0.5), headColour1,
        0, 0.25, 0, 1
      );
    if (build.head) {
      headOriginAlong = headMidAlong;
      headOriginUp = headMidUp;
      headCos = faceCos;
      headSin = faceSin;
      headLengthScale = headLengthMetres;
      headDepthScale = headDepthMetres;
      HEAD[build.head](
        animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail,
        fineDetail
      );
    } else {
      stroke(
        headMidAlong - faceCos * headLengthMetres * 0.12, headMidUp - faceSin * headLengthMetres * 0.12, 0,
        headMidAlong + faceCos * headLengthMetres * 0.5, headMidUp + faceSin * headLengthMetres * 0.5, 0,
        headMidAlong + faceCos * headLengthMetres * 1.18, headMidUp + faceSin * headLengthMetres * 1.18, 0,
        headDepthMetres * 1.05, headColour1, headColour2, 1, 0.25, 0.02, 1
      );
      if (build.mz > 0)
        stroke(
          headMidAlong + faceCos * headLengthMetres * 0.62, headMidUp + faceSin * headLengthMetres * 0.62, 0,
          headMidAlong + faceCos * headLengthMetres * 0.82, headMidUp + faceSin * headLengthMetres * 0.82, 0,
          headMidAlong + faceCos * headLengthMetres * 1.02, headMidUp + faceSin * headLengthMetres * 1.02, 0,
          headDepthMetres * build.mz, headColour1, headColour2, 3, 0.3, 0.03, 1
        );
    }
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
      colour = nearSide ? legColour : farLegColour,
      upperColour = nearSide ? (isFore ? capeColour1 : bodyColour1) : isFore ? farCapeColour : farBodyColour;
    strokeIndex = 10 + i * 6;
    if (far) {
      stroke(
        legAlong[base + upperJoint], legUp[base + upperJoint], legSide[base + upperJoint], legAlong[base + lowerJoint],
        legUp[base + lowerJoint], legSide[base + lowerJoint], footAlong[i], footUp[i], footSide[i],
        build.can * size * 1.5, colour, colour, 1, 0.3, 0, 1
      );
      continue;
    }
    const boneAlong = legAlong[base + lowerJoint] - legAlong[base + upperJoint],
      boneUp = legUp[base + lowerJoint] - legUp[base + upperJoint];
    stroke(
      legAlong[base + upperJoint], legUp[base + upperJoint], legSide[base + upperJoint],
      legAlong[base + upperJoint] + boneAlong * 0.55, legUp[base + upperJoint] + boneUp * 0.55,
      (legSide[base + upperJoint] + legSide[base + lowerJoint]) * 0.5, legAlong[base + lowerJoint] + boneAlong * 0.14,
      legUp[base + lowerJoint] + boneUp * 0.14, legSide[base + lowerJoint], (isFore ? build.arm : build.gask) * size,
      upperColour, colour, 1, 0.3, 0, 1
    );
    if (build.foot === 'pad') {
      stroke(
        legAlong[base + upperJoint] + boneAlong * 0.35, legUp[base + upperJoint] + boneUp * 0.35,
        lerp(legSide[base + upperJoint], legSide[base + lowerJoint], 0.35), legAlong[base + lowerJoint],
        legUp[base + lowerJoint], legSide[base + lowerJoint], footAlong[i] + build.can * size * 0.06,
        footUp[i] - 0.02 * size, footSide[i], build.can * size * 1.1, colour, colour, 0, 0.1, 0, 1
      );
      stroke(
        footAlong[i] - build.can * size * 0.6, footUp[i] + build.can * size * 0.2, footSide[i],
        footAlong[i] + build.can * size * 0.05, footUp[i] + build.can * size * 0.26, footSide[i],
        footAlong[i] + build.can * size * 0.75, footUp[i] + build.can * size * 0.2, footSide[i],
        build.can * size * 0.46, colour, colour, 2, 0.2, 0.005, 1
      );
      continue;
    }
    stroke(
      legAlong[base + lowerJoint], legUp[base + lowerJoint], legSide[base + lowerJoint],
      (legAlong[base + lowerJoint] + legAlong[base + lastJoint]) * 0.5,
      (legUp[base + lowerJoint] + legUp[base + lastJoint]) * 0.5,
      (legSide[base + lowerJoint] + legSide[base + lastJoint]) * 0.5, legAlong[base + lastJoint],
      legUp[base + lastJoint], legSide[base + lastJoint], build.can * size, colour, colour, 0, 0.3, 0, 1
    );
    if (build.foot === 'paw')
      stroke(
        legAlong[base + lastJoint] - build.can * size * 0.3, legUp[base + lastJoint], legSide[base + lastJoint],
        footAlong[i] + build.can * size * 0.2, footUp[i] + build.fh * size * 0.5, footSide[i],
        footAlong[i] + build.can * size * 1.1, footUp[i] + build.fh * size * 0.3, footSide[i], build.can * size * 1.05,
        colour, colour, 2, 0.3, 0, 1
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
  /* the haunch and the shoulder of each side: they go with the leg under them */
  for (let flank = -1; flank <= 1; flank += 2) {
    const nearSide = flank === side,
      hindLeg = flank < 0 ? 0 : 2,
      foreLeg = hindLeg + 1,
      flankWidth = (size * 0.3 * def.deep * (build.dk || 1)) / 0.46;
    strokeIndex = 40 + (flank + 1) * 2;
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
        0.3, 0, bodyDetail
      );
    } else {
      const w = flankWidth * build.hq,
        fromAlong = -0.33 * bodyLength,
        fromUp = (topLine(-0.33) - 0.02) * size,
        toAlong = legAlong[hindLeg * 5 + 2],
        toUp = legUp[hindLeg * 5 + 2],
        toSide = legSide[hindLeg * 5 + 2]; /* from the croup down the back of the thigh to the hock */
      stroke(
        fromAlong, fromUp, flank * build.lat * size * 0.8, -0.48 * bodyLength + w * 0.42,
        lerp(topLine(-0.45) * size, toUp, 0.45), (flank * build.lat * size * 0.8 + toSide) * 0.5, toAlong + w * 0.05,
        toUp + w * 0.1, toSide, w, nearSide ? bodyColour1 : farBodyColour, nearSide ? bodyColour2 : farBodyColour, 2,
        0.3, 0, bodyDetail
      );
    }
    {
      turn(0.15 * bodyLength, (topLine(0.15) - 0.08) * size);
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
      -0.47 * bodyLength, topLine(-0.47) * size - w * 0.5, 0, -0.08 * bodyLength, topLine(-0.08) * size - w * 0.5, 0,
      0.32 * bodyLength, topLine(0.32) * size - w * 0.5, 0, w, shade(hindAlbedo, Math.min(nearShade * 1.12, 1.15)),
      bodyColour2, 2, 0.3, 0.01, bodyDetail
    );
  }
  /* the belly, in its own shade; the face, so that the head has a front as well as a side */
  strokeIndex = 50;
  {
    const w = (topLine(0) - bottomLine(0)) * size * 0.2;
    stroke(
      -0.4 * bodyLength, bottomLine(-0.4) * size + w * 0.6, 0, 0, bottomLine(0) * size + w * 0.55, 0, 0.38 * bodyLength,
      bottomLine(0.38) * size + w * 0.6, 0, w, underColour, underColour, 2, 0.45, 0.02, bodyDetail
    );
  }
  if (!build.head)
    stroke(
      headMidAlong + faceCos * headLengthMetres * 0.35 - faceSin * headDepthMetres * 0.5,
      headMidUp + faceSin * headLengthMetres * 0.35 + faceCos * headDepthMetres * 0.5, 0,
      headMidAlong + faceCos * headLengthMetres * 0.35, headMidUp + faceSin * headLengthMetres * 0.35, 0,
      headMidAlong + faceCos * headLengthMetres * 0.35 + faceSin * headDepthMetres * 0.5,
      headMidUp + faceSin * headLengthMetres * 0.35 - faceCos * headDepthMetres * 0.5, 0, headDepthMetres * 0.9,
      headColour1, headColour2, 3, 0.3, 0.01, bodyDetail
    );
  /* THE TAIL */
  {
    const tailRootAlong = -0.47 * bodyLength,
      tailRootUp = (build.croup - 0.07) * size,
      tailSwing = Math.sin(time * 1.3 + animal.ph) * size * 0.04,
      tailKind = build.tail,
      tailColour = shade(def.mane || times(def.coat, 0.6), nearShade);
    strokeIndex = 54;
    if (tailKind === 'tuft' || tailKind === 'thin')
      stroke(
        tailRootAlong, tailRootUp, 0, tailRootAlong - 0.05 * size,
        tailRootUp - (tailKind === 'thin' ? 0.14 : 0.26) * size, tailSwing, tailRootAlong - 0.035 * size,
        tailRootUp - (tailKind === 'thin' ? 0.3 : 0.5) * size, tailSwing * 2, size * 0.035, tailColour, tailColour, 1,
        0.4, 0, bodyDetail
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
        tailRootAlong - 0.075 * size - stream * 0.34, tailRootUp - 0.43 * size + stream * 0.24, tailSwing * 1.5,
        tailRootAlong - 0.06 * size - stream * 0.52, tailRootUp - 0.64 * size + stream * 0.3, tailSwing * 2,
        size * 0.075, tailColour, tailColour, 2, 0.45, 0, bodyDetail
      );
    } else if (tailKind === 'hair')
      stroke(
        tailRootAlong, tailRootUp, 0, tailRootAlong - 0.1 * size, tailRootUp - 0.24 * size, tailSwing,
        tailRootAlong - 0.07 * size, tailRootUp - 0.62 * size, tailSwing * 2, size * 0.13, tailColour, tailColour, 1,
        0.45, 0, bodyDetail
      );
    else if (tailKind === 'brush')
      stroke(
        tailRootAlong + 0.03 * size, tailRootUp - 0.03 * size, 0, tailRootAlong - 0.2 * size, tailRootUp - 0.14 * size,
        tailSwing, tailRootAlong - 0.44 * size, tailRootUp - 0.3 * size, tailSwing * 2, bodyDepth * 0.5, bodyColour1,
        times(bodyColour1, 1.2), 2, 0.3, 0, bodyDetail
      );
    else if (tailKind === 'long')
      stroke(
        tailRootAlong, tailRootUp, 0, tailRootAlong - 0.24 * size, tailRootUp - 0.4 * size, tailSwing,
        tailRootAlong - 0.46 * size, tailRootUp - 0.3 * size, tailSwing * 2, size * 0.06, bodyColour1, bodyColour1, 0,
        0.3, 0, bodyDetail
      );
    else if (tailKind === 'bob')
      stroke(
        tailRootAlong + 0.04 * size, tailRootUp + 0.01 * size, 0, tailRootAlong - 0.035 * size,
        tailRootUp - 0.04 * size, tailSwing * 0.4, tailRootAlong - 0.07 * size, tailRootUp - 0.15 * size,
        tailSwing * 0.8, size * 0.1, bodyColour1, bodyColour1, 0, 0.3, 0, bodyDetail
      );
  }
  if (midDetail <= 0) return;
  /* NEAR BY. The pale rump and belly of the kinds that have them */
  if (def.pale) {
    strokeIndex = 62;
    stroke(
      -0.5 * bodyLength, (build.croup - 0.1) * size, 0, -0.5 * bodyLength, (build.croup - 0.22) * size, 0,
      -0.46 * bodyLength, (build.croup - 0.38) * size, 0, bodyDepth * 0.42, paleColour, paleColour, 3, 0.4, 0.16,
      midDetail
    );
    stroke(
      -0.32 * bodyLength, (bottomLine(-0.32) + 0.05) * size, 0, 0, (bottomLine(0) + 0.04) * size, 0, 0.3 * bodyLength,
      (bottomLine(0.3) + 0.05) * size, 0, bodyDepth * 0.3, paleColour, paleColour, 2, 0.5, 0.16, midDetail
    );
  }
  /* the short tail, pale under it on the kinds with a pale rump */
  if (build.tail === 'flag' || build.tail === 'stub') {
    const tailColour = def.pale ? paleColour : shade(times(def.coat, 0.72), nearShade),
      tailRootAlong = -0.47 * bodyLength,
      tailRootUp = (build.croup - 0.07) * size,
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
      tailRootUp = (build.croup - 0.07) * size,
      tailSwing = Math.sin(time * 1.3 + animal.ph) * size * 0.04;
    strokeIndex = 67;
    stroke(
      tailRootAlong - 0.04 * size, tailRootUp - 0.42 * size, tailSwing * 1.7, tailRootAlong - 0.035 * size,
      tailRootUp - 0.5 * size, tailSwing * 2, tailRootAlong - 0.03 * size, tailRootUp - 0.6 * size, tailSwing * 2.3,
      size * 0.075, darkColour, darkColour, 2, 0.4, 0, midDetail
    );
  }
  /* THE HEAD: ears, a dark nose, an eye */
  if (!build.head) {
    const earLength = 0.42 * headLength * (def.ear || 1) * build.ear * size,
      earColour = shade(times(headAlbedo, 0.8), nearShade),
      browAlong = headMidAlong - faceCos * headLengthMetres * 0.03 - faceSin * headDepthMetres * 0.2,
      browUp = headMidUp - faceSin * headLengthMetres * 0.03 + faceCos * headDepthMetres * 0.2;
    strokeIndex = 70;
    if (!def.ears)
      for (let s = -1; s <= 1; s += 2) {
        if (build.earup)
          stroke(
            browAlong, browUp, s * headDepthMetres * 0.2,
            browAlong - faceCos * earLength * 0.15 - faceSin * earLength * 0.5,
            browUp - faceSin * earLength * 0.15 + faceCos * earLength * 0.5,
            s * (headDepthMetres * 0.22 + earLength * 0.2),
            browAlong - faceCos * earLength * 0.3 - faceSin * (earLength * 0.95 + headDepthMetres * 0.25),
            browUp - faceSin * earLength * 0.3 + faceCos * (earLength * 0.95 + headDepthMetres * 0.25),
            s * (headDepthMetres * 0.22 + earLength * 0.38), earLength * 0.5, headColour1, earColour, 1, 0.35, 0.03,
            midDetail
          );
        else
          stroke(
            browAlong, browUp + headDepthMetres * 0.1, s * headDepthMetres * 0.25, browAlong - earLength * 0.1,
            browUp + headDepthMetres * 0.12, s * (headDepthMetres * 0.25 + earLength * 0.5),
            browAlong - earLength * 0.15, browUp + headDepthMetres * 0.08,
            s * (headDepthMetres * 0.25 + earLength * 0.95), earLength * 0.45, headColour1, earColour, 1, 0.35, 0.03,
            midDetail
          );
      }
    strokeIndex = 74;
    stroke(
      headMidAlong + faceCos * headLengthMetres * 0.84, headMidUp + faceSin * headLengthMetres * 0.84, 0,
      headMidAlong + faceCos * headLengthMetres * 0.93, headMidUp + faceSin * headLengthMetres * 0.93, 0,
      headMidAlong + faceCos * headLengthMetres * 1.02, headMidUp + faceSin * headLengthMetres * 1.02, 0,
      Math.max(headDepthMetres * build.mz * 0.75, headDepthMetres * 0.3), darkColour, darkColour, 3, 0.4, 0.05,
      midDetail
    );
    stroke(
      headMidAlong + faceCos * headLengthMetres * 0.27 - faceSin * headDepthMetres * 0.16,
      headMidUp + faceSin * headLengthMetres * 0.27 + faceCos * headDepthMetres * 0.16, side * headDepthMetres * 0.2,
      headMidAlong + faceCos * headLengthMetres * 0.31 - faceSin * headDepthMetres * 0.16,
      headMidUp + faceSin * headLengthMetres * 0.31 + faceCos * headDepthMetres * 0.16, side * headDepthMetres * 0.2,
      headMidAlong + faceCos * headLengthMetres * 0.35 - faceSin * headDepthMetres * 0.15,
      headMidUp + faceSin * headLengthMetres * 0.35 + faceCos * headDepthMetres * 0.15, side * headDepthMetres * 0.2,
      headLengthMetres * 0.085, darkColour, darkColour, 3, 0.3, 0.06, fineDetail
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
  if (kind === 'elephant') {
    const nailColour = shade([0.6, 0.56, 0.5], nearShade);
    for (let i = 0; i < 4; i++) {
      strokeIndex = 84 + i * 3;
      for (let k = -1; k <= 1; k++) {
        const along = footAlong[i] + (k * 0.04 + 0.05) * size;
        stroke(
          along, footUp[i] + 0.006 * size, footSide[i], along, footUp[i] + 0.02 * size, footSide[i], along,
          footUp[i] + 0.034 * size, footSide[i], size * 0.028, nailColour, nailColour, 3, 0.3, 0.05, midDetail
        );
      }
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
    if (!build.head) {
      const jawColour = shade(times(headAlbedo, 0.78), nearShade * 0.92),
        bridgeColour = shade(headAlbedo, Math.min(nearShade * 1.16, 1.15)),
        onHead = (x, y) => headMidAlong + faceCos * headLengthMetres * x - faceSin * headDepthMetres * y,
        upHead = (x, y) => headMidUp + faceSin * headLengthMetres * x + faceCos * headDepthMetres * y,
        fromSide = largeDetail * (1 - faceOn);
      strokeIndex = 546;
      stroke(
        onHead(0.02, -0.3), upHead(0.02, -0.3), 0, onHead(0.34, -0.36), upHead(0.34, -0.36), 0, onHead(0.78, -0.24),
        upHead(0.78, -0.24), 0, headDepthMetres * 0.36, jawColour, jawColour, 2, 0.45, 0.03, fromSide
      );
      stroke(
        onHead(0.16, 0.36), upHead(0.16, 0.36), 0, onHead(0.5, 0.3), upHead(0.5, 0.3), 0, onHead(0.84, 0.2),
        upHead(0.84, 0.2), 0, headDepthMetres * 0.2, bridgeColour, bridgeColour, 2, 0.5, 0.03, fromSide
      );
    }
  }
  extras(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade, {
    pf: pollAlong, pu: pollUp, c0f: headMidAlong, c0u: headMidUp, cf: faceCos, sf: faceSin, HL: headLengthMetres,
    HD: headDepthMetres, ph: faceAngle, g: grazeShare, nbF: neckBaseAlong, nbU: neckBaseUp, ch1: headColour1,
    cdk: darkColour, coat, headA: headAlbedo, cb1: bodyColour1, large: largeDetail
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
const HEAD = {
  /* a cat: a round skull, a short blunt muzzle set low on it, a small dark nose, ears round and wide apart. A lynx
     has tufts on its ears and a ruff under its cheeks; a cheetah a dark line from the eye to the mouth; a tiger white
     cheeks and dark bars over the brow */
  cat(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const kind = build.kind,
      isLynx = kind === 'lynx',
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
    const earHeight = isLynx ? 0.92 : 0.78;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 206 + (s + 1) * 4;
      headStroke(
        0.04, 0.28, s * 0.3, -0.01, 0.3 + (earHeight - 0.3) * 0.55, s * 0.4, -0.05, earHeight, s * 0.43,
        isLynx ? 0.3 : 0.36, headColour1, earColour, 2, 0.35, 0.03, midDetail
      );
      if (isLynx) {
        const tuftScale = def.bars ? 0.6 : 1;
        headStroke(
          -0.045, earHeight - 0.06, s * 0.43, -0.07, earHeight - 0.06 + 0.16 * tuftScale, s * 0.44, -0.1,
          earHeight - 0.06 + 0.3 * tuftScale, s * 0.45, 0.075, blackColour, blackColour, 1, 0.4, 0.035, midDetail
        );
        headStroke(
          0.36, -0.08, s * 0.38, 0.27, -0.34, s * 0.5, 0.16, -0.58, s * 0.46, 0.7, headColour1, ruffColour, 2, 0.4,
          0.026, midDetail
        );
        if (fineDetail > 0)
          headStroke(
            0.25, -0.3, s * 0.53, 0.2, -0.42, s * 0.53, 0.15, -0.55, s * 0.49, 0.07, earColour, earColour, 1, 0.4, 0.03,
            fineDetail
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
      if (isTiger)
        headStroke(
          0.33, -0.24, s * 0.47, 0.27, -0.34, s * 0.5, 0.22, -0.47, s * 0.46, 0.06, blackColour, blackColour, 1, 0.3,
          0.035, fineDetail
        );
    }
    if (isTiger)
      for (let i = 0; i < 3; i++)
        headStroke(
          0.06 + i * 0.13, 0.4, -0.2, 0.09 + i * 0.13, 0.47, 0, 0.06 + i * 0.13, 0.4, 0.2, 0.065, blackColour,
          blackColour, 2, 0.3, 0.04, fineDetail
        );
  },
  /* a dog (wolf, fox, jackal): a skull with a stop before it, a long muzzle that tapers to a dark nose, pricked ears,
     larger on the small kinds. A hyena on the same skull: a blunt dark muzzle and round ears */
  /* a giraffe: a long face that is deep at the poll and thins to full dark lips, a jaw under it,
     two short horns with dark tufts, ears held out to the side below them, a large dark eye, small patches down the
     cheek */
  giraffe(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const blackColour = shade(BLACK, nearShade),
      jawColour = shade(times(headAlbedo, 0.82), nearShade * 0.92),
      lipColour = shade(mix3(headAlbedo, def.coat2, 0.5), nearShade),
      hornColour = shade(times(headAlbedo, 0.8), nearShade),
      tuftColour = shade(times(def.coat2, 0.5), nearShade),
      earColour = shade(times(headAlbedo, 1.12), nearShade),
      patchColour = shade(mix3(headAlbedo, def.coat2, 0.75), nearShade),
      fromSide = 1 - faceOn;
    strokeIndex = 240;
    headStroke(-0.12, 0.02, 0, 0.4, 0.02, 0, 1.04, -0.12, 0, 0.96, headColour1, headColour2, 1, 0.25, 0.02, 1);
    if (bodyDetail <= 0) return;
    headStroke(
      0, -0.3, 0, 0.36, -0.37, 0, 0.8, -0.27, 0, 0.5, jawColour, jawColour, 2, 0.35, 0.025, bodyDetail * fromSide
    );
    headStroke(
      0.2, 0, -0.42, 0.26, 0.04, 0, 0.2, 0, 0.42, 0.95, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail * faceOn
    );
    headStroke(0.78, -0.14, 0, 0.89, -0.17, 0, 1, -0.21, 0, 0.48, lipColour, lipColour, 3, 0.3, 0.035, bodyDetail);
    if (midDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 246 + (s + 1) * 3;
      headStroke(
        0, 0.2, s * 0.3, -0.1, 0.3, s * 0.7, -0.24, 0.36, s * 1.05, 0.34, headColour1, earColour, 2, 0.35, 0.03,
        midDetail
      );
      headStroke(
        0.08, 0.3, s * 0.2, 0.04, 0.62, s * 0.24, 0, 0.95, s * 0.26, 0.2, headColour1, hornColour, 0, 0.3, 0.04,
        midDetail
      );
      headStroke(
        0.01, 0.88, s * 0.26, 0, 0.99, s * 0.26, -0.01, 1.1, s * 0.26, 0.24, tuftColour, tuftColour, 3, 0.3, 0.045,
        midDetail
      );
    }
    strokeIndex = 256;
    headStroke(
      0.9, 0, side * 0.12, 0.93, 0, side * 0.12, 0.96, -0.02, side * 0.12, 0.1, blackColour, blackColour, 3, 0.4, 0.05,
      midDetail
    );
    if (fineDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        0.3, 0.14, s * 0.4, 0.34, 0.15, s * 0.41, 0.38, 0.13, s * 0.4, 0.17, blackColour, blackColour, 3, 0.3, 0.06,
        fineDetail
      );
    for (let k = 0; k < 3; k++)
      headStroke(
        0.03 + k * 0.2, -0.08 - k * 0.07, side * 0.3, 0.1 + k * 0.2, -0.1 - k * 0.07, side * 0.3, 0.17 + k * 0.2,
        -0.1 - k * 0.06, side * 0.3, 0.26 - k * 0.03, patchColour, patchColour, 3, 0.3, 0.045, fineDetail * fromSide
      );
  },
  dog(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const isHyena = build.kind === 'hyena',
      blackColour = shade(BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, isHyena ? 0.42 : 1.18), nearShade),
      earColour = shade(times(headAlbedo, isHyena ? 0.6 : 0.5), nearShade),
      muzzleWidth = build.mz * (isHyena ? 1 : lerp(0.82, 1, clamp((def.size - 0.4) / 0.4, 0, 1))),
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
        0.3, -0.06, 0, 0.66, -0.1, 0, 1, -0.15, 0, muzzleWidth * 1.55, headColour1, muzzleColour, 0, 0.3, 0.03, 1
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
          0.06, 0.2, s * 0.26, 0, 0.28 + 0.4 * earScale, s * 0.36, -0.05, 0.28 + 0.72 * earScale, s * 0.4, 0.36,
          headColour1, earColour, 2, 0.35, 0.03, midDetail
        );
    }
    strokeIndex = 212;
    headStroke(0.94, -0.1, 0, 0.99, -0.14, 0, 1.04, -0.22, 0, 0.17, blackColour, blackColour, 2, 0.4, 0.05, midDetail);
    if (fineDetail > 0)
      for (let s = -1; s <= 1; s += 2)
        headStroke(
          0.37, 0.1, s * 0.33, 0.4, 0.105, s * 0.34, 0.43, 0.09, s * 0.33, 0.085, blackColour, blackColour, 3, 0.3,
          0.06, fineDetail
        );
  },
  /* a pig: one long wedge from the high poll down to a flat disc of a snout, ears that stand up at the back; a boar's
     tusks turn up from the lower jaw (tusk in nature.js: 1 the grown male's, 2 a warthog's, long and on both sexes) */
  pig(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const blackColour = shade(BLACK, nearShade),
      darkColour = shade(times(headAlbedo, 0.62), nearShade),
      earColour = shade(times(headAlbedo, 0.7), nearShade),
      earHeight = 0.3 + 0.6 * (def.ear || 1) * build.ear;
    strokeIndex = 200;
    headStroke(-0.24, 0.03, 0, 0.3, 0, 0, 1.06, -0.2, 0, 1.08, headColour1, headColour2, 1, 0.25, 0.02, 1);
    headStroke(0.4, -0.14, 0, 0.72, -0.18, 0, 1.01, -0.22, 0, build.mz * 0.8, headColour1, darkColour, 0, 0.3, 0.03, 1);
    if (bodyDetail <= 0) return;
    headStroke(
      0.14, 0.02, -0.48, 0.2, 0.05, 0, 0.14, 0.02, 0.48, 1.06, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    headStroke(
      0.97, -0.22, -0.19, 1, -0.22, 0, 0.97, -0.22, 0.19, 0.4, darkColour, darkColour, 3, 0.3, 0.035 + 0.02 * faceOn,
      bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 206 + (s + 1) * 2;
      headStroke(
        0.05, 0.22, s * 0.3, -0.03, 0.48, s * 0.4, -0.1, earHeight, s * 0.44, 0.3, headColour1, earColour, 2, 0.35,
        0.03, midDetail
      );
    }
    strokeIndex = 212;
    headStroke(
      1, -0.06, 0, 1.01, -0.22, 0, 1, -0.38, 0, 0.09, darkColour, darkColour, 0, 0.4, 0.045, midDetail * (1 - faceOn)
    );
    if (fineDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        0.3, 0.14, s * 0.36, 0.33, 0.145, s * 0.37, 0.36, 0.13, s * 0.36, 0.075, blackColour, blackColour, 3, 0.3, 0.06,
        fineDetail
      );
    if (def.tusk > 1 || (def.tusk && animal.male && animal.s > 0.8)) {
      const ivoryColour = shade([0.8, 0.76, 0.62], nearShade),
        tuskScale = def.tusk > 1 ? 1.6 : 1;
      strokeIndex = 218;
      for (let s = -1; s <= 1; s += 2)
        headStroke(
          0.74, -0.34, s * 0.26, 0.76, -0.34 + 0.14 * tuskScale, s * (0.3 + 0.1 * tuskScale), 0.7,
          -0.34 + 0.3 * tuskScale, s * (0.3 + 0.16 * tuskScale), 0.07, ivoryColour, ivoryColour, 1, 0.3, 0.05,
          fineDetail
        );
    }
  },
  /* a bear: a broad skull, a short muzzle set low before it, paler on the black bears, small round ears wide apart. A
     polar bear's head is longer and has no stop */
  bear(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const isPolar = def.latin === 'Ursus maritimus',
      blackColour = shade(BLACK, nearShade),
      muzzleColour = shade(def.muz || times(headAlbedo, 1.15), nearShade),
      earColour = shade(times(headAlbedo, 0.75), nearShade);
    strokeIndex = 200;
    headStroke(-0.26, 0, 0, 0.14, 0.1, 0, 0.66, -0.03, 0, 1.08, headColour1, headColour2, 2, 0.25, 0.02, 1);
    if (isPolar)
      headStroke(
        0.25, -0.03, 0, 0.64, -0.08, 0, 1, -0.13, 0, build.mz * 1.7, headColour1, muzzleColour, 0, 0.3, 0.03, 1
      );
    else
      headStroke(
        0.46, -0.1, 0, 0.72, -0.13, 0, 0.96, -0.16, 0, build.mz * 1.6, mix3(headColour1, muzzleColour, 0.5),
        muzzleColour, 0, 0.3, 0.03, 1
      );
    if (bodyDetail <= 0) return;
    headStroke(
      0.24, 0, -0.54, 0.3, 0.04, 0, 0.24, 0, 0.54, 1.12, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    headStroke(
      0.8, -0.18, -0.25, 0.85, -0.18, 0, 0.8, -0.18, 0.25, build.mz * 0.9, muzzleColour, muzzleColour, 3, 0.3,
      0.035 + 0.02 * faceOn, bodyDetail * faceOn
    );
    if (midDetail <= 0) return;
    for (let s = -1; s <= 1; s += 2) {
      strokeIndex = 206 + (s + 1) * 2;
      headStroke(
        0, 0.36, s * 0.42, -0.02, 0.46, s * 0.47, -0.04, 0.56, s * 0.5, 0.3, headColour1, earColour, 3, 0.35, 0.03,
        midDetail
      );
    }
    strokeIndex = 212;
    headStroke(0.9, -0.08, 0, 0.95, -0.11, 0, 0.99, -0.18, 0, 0.2, blackColour, blackColour, 2, 0.4, 0.05, midDetail);
    if (fineDetail > 0)
      for (let s = -1; s <= 1; s += 2)
        headStroke(
          0.42, 0.1, s * 0.3, 0.45, 0.105, s * 0.31, 0.48, 0.09, s * 0.3, 0.07, blackColour, blackColour, 3, 0.3, 0.06,
          fineDetail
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
        (z0 + z2) * 0.5, 0.02 + earAlong, 0.3 + earUp, z2, 0.42, headColour1, earColour, 2, 0.3, liftBase, bodyDetail
      );
      if (midDetail > 0)
        headStroke(
          0.02 + earAlong * 0.82, 0.3 + earUp * 0.82, lerp(z0, z2, 0.82), 0.02 + earAlong * 0.91, 0.3 + earUp * 0.91,
          lerp(z0, z2, 0.91), 0.02 + earAlong, 0.3 + earUp, z2, 0.22, blackColour, blackColour, 2, 0.35,
          liftBase + 0.006, midDetail
        );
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
  /* a monkey: a round head of fur about a bare face that slopes from the brow to the mouth (a macaque's is red or
     pink); a baboon's muzzle is long and dark, under a heavy brow */
  ape(
    animal, def, build, shade, nearShade, side, headColour1, headColour2, headAlbedo, bodyDetail, midDetail, fineDetail
  ) {
    const isBaboon = build.kind === 'baboon',
      blackColour = shade(BLACK, nearShade),
      faceColour = shade(def.face || times(headAlbedo, 0.6), nearShade),
      faceColour2 = shade(times(def.face || times(headAlbedo, 0.6), 0.8), nearShade);
    strokeIndex = 200;
    headStroke(-0.26, 0.04, 0, 0.14, 0.14, 0, 0.62, 0, 0, 1.04, headColour1, headColour2, 2, 0.25, 0.02, 1);
    /* the bare face is flat on the front of the head: narrow from beside it, broad from before it */
    if (isBaboon)
      headStroke(0.4, -0.08, 0, 0.72, -0.14, 0, 1.02, -0.2, 0, 0.5, faceColour, faceColour2, 0, 0.3, 0.03, 1);
    else {
      headStroke(
        0.46, 0.22, 0, 0.56, -0.03, 0, 0.6, -0.32, 0, lerp(0.22, 0.62, faceOn), faceColour, faceColour2, 2, 0.3, 0.03, 1
      );
      headStroke(0.5, -0.15, 0, 0.61, -0.19, 0, 0.71, -0.25, 0, 0.3, faceColour, faceColour2, 0, 0.3, 0.032, 1);
    }
    if (bodyDetail <= 0) return;
    headStroke(
      0.12, 0.05, -0.5, 0.18, 0.1, 0, 0.12, 0.05, 0.5, 1.12, headColour1, headColour2, 3, 0.3, 0.012 + 0.03 * faceOn,
      bodyDetail
    );
    if (isBaboon)
      headStroke(
        0.9, -0.19, -0.21, 0.95, -0.19, 0, 0.9, -0.19, 0.21, 0.46, faceColour, faceColour2, 3, 0.3,
        0.035 + 0.02 * faceOn, bodyDetail * faceOn
      );
    if (midDetail <= 0) return;
    /* a baboon's brow; small ears at the sides of the head; the eyes, close together */
    strokeIndex = 206;
    if (isBaboon)
      headStroke(
        0.36, 0.25, -0.3, 0.43, 0.29, 0, 0.36, 0.25, 0.3, 0.13, shade(times(headAlbedo, 0.55), nearShade), headColour1,
        0, 0.35, 0.04 + 0.02 * faceOn, midDetail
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
    if (isBaboon)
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
    for (let s = -1; s <= 1; s += 2)
      headStroke(
        0.02, 0.1, s * 0.47, 0, 0.18, s * 0.52, -0.02, 0.26, s * 0.48, 0.15, headColour1, darkColour, 2, 0.35, 0.03,
        midDetail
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
    beardColour = shade(def.beard || times(headParts.headA, 0.7), nearShade),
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
  strokeIndex = 114; /* rooted in the neck, along its under side */
  {
    const pointAt = (t, drop) => {
        const offset = bodyDepth * build.nk * 0.3 * (1 - 0.4 * t) + drop;
        return [
          neckStartAlong + neckDx * t + (neckDu / neckLen) * offset,
          neckStartUp + neckDu * t - (neckDx / neckLen) * offset
        ];
      },
      [rootAlong, rootUp] = pointAt(0.2, -size * 0.03),
      [midAlong, midUp] = pointAt(0.62, size * 0.065),
      [tipAlong, tipUp] = pointAt(1.04, -size * 0.015);
    stroke(
      rootAlong, rootUp, 0, midAlong, midUp, 0, tipAlong, tipUp, 0, size * 0.075, beardColour, beardColour, 2, 0.55,
      0.05, midDetail * (1 - (animal.hu || 0))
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

/* a plains zebra: its stripes lie round the body, not in its middle plane: each runs from the spine out over the flank
   to the belly, so that it is striped from behind and from above as well. Narrow and upright on the barrel, fanning
   forward at the shoulder; over the haunch they leave the spine, bend back and run level to the buttock; bars across
   the legs down to the hooves; the neck's stripes run up through a short upright mane; a dark muzzle. Every other
   stripe comes with midDetail and the ones between with fineDetail, the first growing narrower as those come: far off
   there are few, and the brush thins them to a grey. The flank turned from the eye is left out (vis), each stroke keeps
   its own seed */
function zebraCoat(
  animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts
) {
  const {
    pf: pollAlong, pu: pollUp, c0f: headMidAlong, c0u: headMidUp, cf: faceCos, sf: faceSin, HL: headLengthMetres,
    HD: headDepthMetres
  } = headParts,
    topLine = build.top,
    bottomLine = build.bot,
    seed = animal.seed,
    headRaise = animal.hu || 0,
    dry = 1 - headRaise,
    stripeColour = shade(def.coat2, nearShade),
    /* a stripe gives out toward its point, as paint does at the end of a stroke */
    fadeColour = shade(mix3(def.coat2, def.coat, 0.06), nearShade),
    farStripeColour = shade(def.coat2, 0.64),
    halfWidth = size * 0.13,
    eyeSide = (-aheadZ * toEyeX + aheadX * toEyeZ) / size,
    eyeUp = toEyeY / size,
    widthScale = lerp(1, 0.62, fineDetail);
  /* the mane's line from the withers to the poll, and the neck's from its root to the head */
  const witherAlong = 0.22 * bodyLength + 0.06 * size,
    witherUp = (topLine(0.22) - 0.02) * size,
    maneEndAlong = pollAlong - headLengthMetres * 0.02,
    maneEndUp = pollUp + headLengthMetres * 0.04,
    maneMidAlong = (witherAlong + maneEndAlong) * 0.5 - bodyDepth * build.nk * 0.05,
    maneMidUp = (witherUp + maneEndUp) * 0.5 + bodyDepth * build.nk * 0.05,
    ctrlAlong = 2 * maneMidAlong - 0.5 * (witherAlong + maneEndAlong),
    ctrlUp = 2 * maneMidUp - 0.5 * (witherUp + maneEndUp),
    maneLen = Math.hypot(maneEndAlong - witherAlong, maneEndUp - witherUp) || 1,
    maneNormalAlong = -(maneEndUp - witherUp) / maneLen,
    maneNormalUp = (maneEndAlong - witherAlong) / maneLen;
  const neckBaseAlong = headParts.nbF * size,
    neckBaseUp = headParts.nbU * size,
    neckDx = headMidAlong - neckBaseAlong,
    neckDu = headMidUp - neckBaseUp,
    neckLen = Math.hypot(neckDx, neckDu) || 1,
    neckSideAlong = -neckDu / neckLen,
    neckSideUp = neckDx / neckLen,
    neckHalfWidth = bodyDepth * build.nk * 0.5,
    maneHeight = size * 0.05;
  {
    const maneColour = shade(mix3(def.coat, def.coat2, 0.3), nearShade),
      outset = size * 0.022;
    strokeIndex = 390;
    stroke(
      witherAlong + maneNormalAlong * outset, witherUp + maneNormalUp * outset, 0,
      maneMidAlong + maneNormalAlong * outset, maneMidUp + maneNormalUp * outset, 0,
      maneEndAlong + maneNormalAlong * outset, maneEndUp + maneNormalUp * outset, 0, size * 0.06, maneColour,
      maneColour, 0, 0.45, 0.05, midDetail
    );
  }
  for (let flank = -1; flank <= 1; flank += 2) {
    const vis = smooth(-0.12, 0.22, flank * eyeSide + eyeUp * 0.7);
    if (vis <= 0) continue;
    const liftBase = 0.06 + 0.1 * vis,
      midOpacity = midDetail * vis,
      fineOpacity = fineDetail * vis,
      flankBit = flank > 0 ? 1 : 0,
      /* from before or behind the stripes of both flanks lie over one another: thinner, or they clot to black */
      stripeDepth = bodyDepth * lerp(1, 0.5, faceOn);
    /* the barrel: seven broad marks, each loaded at the spine and running out to a point at the belly, as the brush
       leaves it; no two of a width or a length, the hind ones leaning back toward the haunch. One that swims: no
       further down than the water */
    for (let i = 0; i < 7; i++) {
      if (midOpacity <= 0) break;
      const along = lerp(0.265, -0.085, i / 6) + (hash(seed, i) - 0.5) * 0.016,
        topY = topLine(along) * size,
        bottomY = lerp(bottomLine(along), lerp(topLine(along), bottomLine(along), 0.3), headRaise) * size,
        reach = lerp(0.78, 1.05, hash(seed, i + 9)),
        dx = (along - 0.1) * (along > 0.1 ? 0.45 : 0.9) * bodyLength * reach;
      strokeIndex = 300 + i * 2 + flankBit;
      stroke(
        along * bodyLength, topY - 0.004 * size, flank * halfWidth * 0.12, along * bodyLength + dx * 0.22,
        lerp(topY, bottomY, 0.45 * reach), flank * halfWidth, along * bodyLength + dx, lerp(topY, bottomY, reach),
        flank * halfWidth * 0.7, stripeDepth * 0.15 * (0.78 + 0.44 * hash(seed, i + 17)), stripeColour, fadeColour, 1,
        0.25, liftBase, midOpacity
      );
      /* between two of them, here and there, a thin one that gives out halfway down */
      if (fineOpacity > 0 && i < 6 && hash(seed, i + 60) < 0.5) {
        const between = along - 0.029;
        strokeIndex = 320 + i * 2 + flankBit;
        stroke(
          between * bodyLength, topLine(between) * size, flank * halfWidth * 0.12, between * bodyLength + dx * 0.1,
          lerp(topY, bottomY, 0.2), flank * halfWidth * 0.8, between * bodyLength + dx * 0.25,
          lerp(topY, bottomY, 0.42), flank * halfWidth, stripeDepth * 0.07, stripeColour, fadeColour, 1, 0.35, liftBase,
          fineOpacity * dry
        );
      }
    }
    /* the haunch: five broad ones, loaded at the buttock and thinning forward to a point in the flank, where they
       wedge in under the barrel's last */
    for (let i = 0; i < 5; i++) {
      const share = midOpacity * dry;
      if (share <= 0) break;
      const v = i / 4,
        startAlong = lerp(-0.125, -0.18, v),
        fromAlong = startAlong * bodyLength,
        fromUp = lerp(topLine(startAlong), lerp(topLine(startAlong), bottomLine(startAlong), 0.78), v) * size,
        toAlong = lerp(-0.41, -0.45, Math.sin(v * PI)) * bodyLength,
        toUp = lerp(build.croup - 0.07, build.croup - 0.5, v) * size;
      strokeIndex = 340 + i * 2 + flankBit;
      stroke(
        toAlong, toUp, flank * halfWidth * 0.3, lerp(fromAlong, toAlong, 0.45), lerp(fromUp, toUp, 0.72),
        flank * halfWidth * 1.05, fromAlong, fromUp, flank * halfWidth * lerp(0.15, 1, Math.min(1, v * 2.5)),
        stripeDepth * lerp(0.18, 0.27, Math.sin(v * PI)) * (0.85 + 0.3 * hash(seed, i + 30)), stripeColour, fadeColour,
        1, 0.25, liftBase, share
      );
    }
    /* the shoulder: three that fork off before the first of the barrel, down to the breast and the elbow */
    for (let k = 0; k < 3; k++) {
      const share = midOpacity * dry;
      if (share <= 0) break;
      const fromAlong = (0.32 + k * 0.04) * bodyLength,
        fromUp = (0.88 - k * 0.2) * size,
        toAlong = (0.45 - k * 0.02) * bodyLength,
        toUp = (0.7 - k * 0.18) * size;
      strokeIndex = 330 + k * 2 + flankBit;
      stroke(
        fromAlong, fromUp, flank * halfWidth * 0.9, (fromAlong + toAlong) * 0.5, (fromUp + toUp) * 0.5 + 0.01 * size,
        flank * halfWidth, toAlong, toUp, flank * halfWidth * 0.35,
        stripeDepth * 0.16 * (0.85 + 0.3 * hash(seed, k + 70)), stripeColour, fadeColour, 1, 0.25, liftBase, share
      );
    }
    /* and three upright ones over the shoulder blade, from the withers to the elbow: without them a white wedge lies
       between the neck's stripes and the barrel's */
    for (let k = 0; k < 3; k++) {
      const share = midOpacity * dry;
      if (share <= 0) break;
      const fromAlong = (0.305 + k * 0.038) * bodyLength,
        fromUp = (topLine(0.27) - 0.035 - k * 0.07) * size,
        toAlong = fromAlong + 0.03 * bodyLength,
        toUp = (0.56 - k * 0.015) * size;
      strokeIndex = 336 + k * 2 + flankBit;
      stroke(
        fromAlong, fromUp, flank * halfWidth * 0.5, (fromAlong + toAlong) * 0.5 - 0.01 * bodyLength,
        (fromUp + toUp) * 0.5, flank * halfWidth, toAlong, toUp, flank * halfWidth * 0.8,
        stripeDepth * 0.13 * (0.85 + 0.3 * hash(seed, k + 80)), stripeColour, fadeColour, 1, 0.25, liftBase, share
      );
    }
    /* the neck: seven, each from the top of the mane to the throat */
    for (let i = 0; i < 7; i++) {
      if (midOpacity <= 0) break;
      const t = lerp(0.1, 0.96, i / 6) + (hash(seed, i + 40) - 0.5) * 0.03,
        v = 1 - t,
        maneAlong = witherAlong * v * v + ctrlAlong * 2 * v * t + maneEndAlong * t * t + maneNormalAlong * maneHeight,
        maneUp = witherUp * v * v + ctrlUp * 2 * v * t + maneEndUp * t * t + maneNormalUp * maneHeight,
        neckHalf = neckHalfWidth * lerp(1, 0.55, t) * 0.92,
        neckAlong = neckBaseAlong + neckDx * t - neckSideAlong * neckHalf,
        neckUp = neckBaseUp + neckDu * t - neckSideUp * neckHalf;
      strokeIndex = 360 + i * 2 + flankBit;
      stroke(
        maneAlong, maneUp, 0, (maneAlong + neckAlong) * 0.5 + (neckDx / neckLen) * bodyDepth * 0.03,
        (maneUp + neckUp) * 0.5 + (neckDu / neckLen) * bodyDepth * 0.03, flank * size * 0.06 * lerp(1, 0.65, t),
        neckAlong, neckUp, flank * size * 0.02,
        stripeDepth * lerp(0.17, 0.12, t) * (0.82 + 0.36 * hash(seed, i + 52)), stripeColour, fadeColour, 1, 0.25,
        liftBase + 0.005, midOpacity
      );
    }
    /* the cheek */
    if (fineOpacity > 0)
      for (let k = 0; k < 4; k++) {
        const headShare = 0.08 + k * 0.15,
          facePointAlong = headMidAlong + faceCos * headLengthMetres * headShare,
          facePointUp = headMidUp + faceSin * headLengthMetres * headShare,
          cheekRadius = headDepthMetres * 0.45 * (1 - 0.35 * headShare);
        strokeIndex = 440 + k * 2 + flankBit;
        stroke(
          facePointAlong - faceSin * cheekRadius, facePointUp + faceCos * cheekRadius, 0,
          facePointAlong + faceCos * headLengthMetres * 0.03, facePointUp + faceSin * headLengthMetres * 0.03,
          flank * headDepthMetres * 0.3, facePointAlong + faceSin * cheekRadius * 0.8,
          facePointUp - faceCos * cheekRadius * 0.8, flank * headDepthMetres * 0.12, headLengthMetres * 0.045,
          stripeColour, stripeColour, 2, 0.3, 0.045, fineOpacity
        );
      }
  }
  /* bars across the legs, bowed outward so that they show from before and from behind too; the legs of the far side in
     its shade */
  for (let i = 0; i < 4; i++) {
    const isFore = i & 1,
      base = i * 5,
      upperJoint = isFore ? 2 : 1,
      lowerJoint = upperJoint + 1,
      lastJoint = isFore ? 4 : 3,
      legFlank = i < 2 ? -1 : 1,
      colour = legFlank === side ? stripeColour : farStripeColour,
      opacity = (legFlank === side ? 1 : 0.75) * dry;
    if (opacity <= 0) continue;
    for (let k = 0; k < 5; k++) {
      const share = (k & 1 ? fineDetail : midDetail) * opacity;
      if (share <= 0) continue;
      const t = 0.08 + k * 0.2,
        pointAlong = lerp(legAlong[base + upperJoint], legAlong[base + lowerJoint], t),
        pointUp = lerp(legUp[base + upperJoint], legUp[base + lowerJoint], t),
        pointSide = lerp(legSide[base + upperJoint], legSide[base + lowerJoint], t),
        w = (isFore ? build.arm : build.gask) * size * 0.5 * (1 - 0.55 * t);
      strokeIndex = 400 + i * 10 + k;
      stroke(
        pointAlong - w, pointUp + w * 0.2, pointSide, pointAlong, pointUp, pointSide + legFlank * w * 0.7,
        pointAlong + w, pointUp + w * 0.2, pointSide, w * (k & 1 ? 0.3 : 0.5 * widthScale), colour, colour, 2, 0.3,
        0.04, share
      );
    }
    if (fineDetail > 0)
      for (let k = 0; k < 3; k++) {
        const t = 0.2 + k * 0.3,
          pointAlong = lerp(legAlong[base + lowerJoint], legAlong[base + lastJoint], t),
          pointUp = lerp(legUp[base + lowerJoint], legUp[base + lastJoint], t),
          pointSide = lerp(legSide[base + lowerJoint], legSide[base + lastJoint], t),
          w = build.can * size * 0.6;
        strokeIndex = 405 + i * 10 + k;
        stroke(
          pointAlong - w, pointUp, pointSide, pointAlong, pointUp, pointSide + legFlank * w, pointAlong + w, pointUp,
          pointSide, w * 0.55, colour, colour, 0, 0.3, 0.03, fineDetail * opacity
        );
      }
  }
  /* bars across the breast, where the eye is before it, and across the rump, rising to the root of the tail, where it
     is behind: the flanks' stripes are edge-on to such an eye */
  {
    const toward = (aheadX * toEyeX + aheadZ * toEyeZ) / size,
      opacity = midDetail * smooth(0.25, 0.7, Math.abs(toward)) * dry,
      before = toward > 0,
      endAlong = (before ? 0.43 : -0.42) * bodyLength,
      midAlong = (before ? 0.47 : -0.49) * bodyLength;
    if (opacity > 0)
      for (let k = 0; k < 4; k++) {
        const height = (before ? 0.55 + k * 0.08 : build.croup - 0.16 - k * 0.1) * size,
          rise = (before ? 0.01 : 0.05) * size;
        strokeIndex = 452 + k;
        stroke(
          endAlong, height, -halfWidth * 0.85, midAlong, height + rise, 0, endAlong, height, halfWidth * 0.85,
          bodyDepth * (before ? 0.11 : 0.15) * (0.85 + 0.3 * hash(seed, k + 90)), stripeColour, fadeColour, 2, 0.25,
          0.1, opacity
        );
      }
  }
  /* the dark muzzle; the dark line along the spine, where the eye is over it */
  strokeIndex = 450;
  stroke(
    headMidAlong + faceCos * headLengthMetres * 0.87, headMidUp + faceSin * headLengthMetres * 0.87, 0,
    headMidAlong + faceCos * headLengthMetres * 0.95, headMidUp + faceSin * headLengthMetres * 0.95, 0,
    headMidAlong + faceCos * headLengthMetres * 1.03, headMidUp + faceSin * headLengthMetres * 1.03, 0,
    headDepthMetres * build.mz * 0.74, stripeColour, stripeColour, 3, 0.35, 0.055, midDetail
  );
  {
    const opacity = midDetail * smooth(0.15, 0.6, eyeUp);
    if (opacity > 0)
      stroke(
        -0.46 * bodyLength, topLine(-0.46) * size, 0, -0.1 * bodyLength, topLine(-0.1) * size, 0, 0.26 * bodyLength,
        topLine(0.26) * size, 0, bodyDepth * 0.05, stripeColour, stripeColour, 2, 0.3, 0.17, opacity
      );
  }
}

/* dark rings along a long tail (a tiger's, a cheetah's), and its dark tip: where the tail's stroke runs */
function rings(build, size, bodyLength, time, animal, markColour, midDetail) {
  const tailRootAlong = -0.47 * bodyLength,
    tailRootUp = (build.croup - 0.07) * size,
    tailSwing = Math.sin(time * 1.3 + animal.ph) * size * 0.04,
    startAlong = tailRootAlong,
    startUp = tailRootUp,
    midAlong = tailRootAlong - 0.24 * size,
    midUp = tailRootUp - 0.4 * size,
    endAlong = tailRootAlong - 0.46 * size,
    endUp = tailRootUp - 0.3 * size;
  for (let k = 0; k < 5; k++) {
    const along = k < 4 ? 0.3 + k * 0.18 : 0.98,
      v = 1 - along,
      pointAlong =
        startAlong * v * v + (2 * midAlong - 0.5 * (startAlong + endAlong)) * 2 * v * along + endAlong * along * along,
      pointUp = startUp * v * v + (2 * midUp - 0.5 * (startUp + endUp)) * 2 * v * along + endUp * along * along,
      pointSide = tailSwing * 2 * along * along + (2 * tailSwing - tailSwing) * 2 * v * along;
    stroke(
      pointAlong - size * 0.012, pointUp, pointSide, pointAlong, pointUp, pointSide, pointAlong + size * 0.012, pointUp,
      pointSide, size * (k < 4 ? 0.058 : 0.07), markColour, markColour, 3, 0.3, 0.03, midDetail
    );
  }
}
/* a lynx, a bobcat: a black tip to the bobbed tail, dark flecks over the back and the thighs, and the bobcat's barred
   legs */
function lynxCoat(
  animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade
) {
  const topLine = build.top,
    bottomLine = build.bot,
    fleckColour = shade(def.fleck || times(def.coat, 0.4), nearShade),
    blackColour = shade(BLACK, nearShade),
    seed = animal.seed,
    tailRootAlong = -0.47 * bodyLength,
    tailRootUp = (build.croup - 0.07) * size,
    tailSwing = Math.sin(time * 1.3 + animal.ph) * size * 0.04;
  strokeIndex = 170;
  stroke(
    tailRootAlong - 0.055 * size, tailRootUp - 0.09 * size, tailSwing * 0.5, tailRootAlong - 0.065 * size,
    tailRootUp - 0.125 * size, tailSwing * 0.7, tailRootAlong - 0.072 * size, tailRootUp - 0.16 * size, tailSwing * 0.8,
    size * 0.1, blackColour, blackColour, 0, 0.35, 0.012, midDetail
  );
  if (fineDetail <= 0) return;
  const fleckCount = def.bars ? 30 : 22,
    w = bodyDepth * 0.085;
  for (let i = 0; i < fleckCount; i++) {
    const along = lerp(-0.46, 0.4, hash(seed, i)),
      heightShare = lerp(0.2, 0.9, hash(seed, i + 20)),
      height = lerp(bottomLine(along), topLine(along), heightShare) * size;
    stroke(
      along * bodyLength - w * 0.3, height, 0, along * bodyLength, height + w * 0.04, 0, along * bodyLength + w * 0.3,
      height, 0, w * (0.7 + 0.5 * hash(seed, i + 40)), fleckColour, fleckColour, 3, 0.3, 0.16, fineDetail * 0.85
    );
  }
  for (let i = 0; i < 4; i++) {
    const base = i * 5,
      upperJoint = i & 1 ? 2 : 1,
      nearSide = (i < 2 ? -1 : 1) === side;
    if (!nearSide || !(def.bars || !(i & 1))) continue;
    for (let k = 0; k < 3; k++) {
      const t = 0.15 + k * 0.3,
        pointAlong = lerp(legAlong[base + upperJoint], legAlong[base + upperJoint + 1], t),
        pointUp = lerp(legUp[base + upperJoint], legUp[base + upperJoint + 1], t),
        pointSide = lerp(legSide[base + upperJoint], legSide[base + upperJoint + 1], t),
        barWidth = (i & 1 ? build.arm : build.gask) * size * 0.45 * (1 - 0.5 * t);
      stroke(
        pointAlong - barWidth, pointUp + barWidth * 0.25, pointSide, pointAlong, pointUp, pointSide,
        pointAlong + barWidth, pointUp + barWidth * 0.25, pointSide, barWidth * 0.6, fleckColour, fleckColour, 2, 0.3,
        0.04, fineDetail
      );
    }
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
    tailSwing = Math.sin(time * 1.1 + animal.ph) * size * 0.03 * (1 - sitShare),
    tailLength = def.tail === 0 ? 0.14 : isBaboon ? 1 : 0.62,
    groundUp = animal.by - originY + 0.03 * size;
  strokeIndex = 170;
  turn(-0.47 * bodyLength, (build.croup - 0.06) * size);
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
      (midUp + tipUp) * 0.5 + 0.04 * size, tailSwing, tipAlong, tipUp, tailSwing * 1.6, size * 0.05, bodyColour1,
      bodyColour1, 1, 0.3, 0, 1
    );
  } else {
    const tipAlong = rootAlong - lerp(0.2, 0.5, sitShare) * size * tailLength,
      tipUp = lerp(rootUp - 0.52 * size * tailLength, Math.max(groundUp, rootUp - 0.52 * size * tailLength), sitShare);
    stroke(
      rootAlong + 0.03 * size, rootUp, 0, rootAlong - 0.14 * size * tailLength,
      lerp(rootUp - 0.12 * size * tailLength, (rootUp + tipUp) * 0.5 - 0.02 * size, sitShare), tailSwing * 0.5,
      tipAlong, tipUp, tailSwing * 1.5, size * (tailLength < 0.3 ? 0.07 : 0.05), bodyColour1, bodyColour1,
      tailLength < 0.3 ? 0 : 1, 0.3, 0, 1
    );
  }
  sitting = was;
  if (def.face && midDetail > 0) {
    const skinColour = shade(times(def.face, 0.85), nearShade);
    strokeIndex = 174;
    stroke(
      -0.485 * bodyLength, (build.croup - 0.14) * size, 0, -0.49 * bodyLength, (build.croup - 0.2) * size, 0,
      -0.475 * bodyLength, (build.croup - 0.27) * size, 0, bodyDepth * 0.2, skinColour, skinColour, 2, 0.4, 0.02,
      midDetail
    );
  }
}
/* a short bushy tail (a marmot's, a raccoon dog's), dark at its end; under one that sits upright it lies on the ground
 */
function bushTail(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, bodyColour1) {
  const sitShare = build.sit ? animal.sitShare || 0 : 0,
    tailSwing = Math.sin(time * 1.2 + animal.ph) * size * 0.03 * (1 - sitShare),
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
    tipUp = lerp(rootUp - tailLength * (isTanuki ? 0.85 : 0.2), groundUp, sitShare),
    midAlong = (rootAlong + tipAlong) * 0.5 - tailLength * 0.06,
    midUp = (rootUp + tipUp) * 0.5 + tailLength * (isTanuki ? 0 : 0.08) * (1 - sitShare);
  stroke(
    rootAlong + 0.06 * size, rootUp + 0.02 * size, 0, midAlong, midUp, tailSwing * 0.5, tipAlong, tipUp,
    tailSwing * 1.4, bodyDepth * (isTanuki ? 0.5 : 0.42), bodyColour1, times(bodyColour1, 0.8), 2, 0.3, 0, 1
  );
  if (midDetail > 0)
    stroke(
      lerp(midAlong, tipAlong, 0.55), lerp(midUp, tipUp, 0.55), tailSwing, lerp(midAlong, tipAlong, 0.8),
      lerp(midUp, tipUp, 0.8), tailSwing * 1.2, tipAlong, tipUp, tailSwing * 1.4, bodyDepth * (isTanuki ? 0.3 : 0.26),
      tipColour, tipColour, 2, 0.35, 0.012, midDetail
    );
  sitting = was;
}
/* a raccoon dog: dark along the back and across the shoulders, a dark throat and chest */
function tanukiCoat(animal, def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade) {
  const topLine = build.top,
    bottomLine = build.bot,
    backColour = shade(times(def.coat, 0.4), nearShade),
    chestColour = shade(def.mask || BLACK, nearShade);
  strokeIndex = 176;
  stroke(
    -0.36 * bodyLength, (topLine(-0.36) - 0.06) * size, 0, -0.05 * bodyLength, (topLine(-0.05) - 0.05) * size, 0,
    0.26 * bodyLength, (topLine(0.26) - 0.06) * size, 0, bodyDepth * 0.14, backColour, backColour, 2, 0.4, 0.02,
    midDetail * 0.8
  );
  stroke(
    0.22 * bodyLength, (topLine(0.22) - 0.05) * size, 0, 0.25 * bodyLength,
    lerp(bottomLine(0.25), topLine(0.25), 0.6) * size, 0, 0.29 * bodyLength,
    lerp(bottomLine(0.29), topLine(0.29), 0.3) * size, 0, bodyDepth * 0.14, backColour, backColour, 1, 0.4, 0.02,
    midDetail * 0.8
  );
  stroke(
    0.36 * bodyLength, (bottomLine(0.36) + 0.06) * size, 0, 0.42 * bodyLength, (bottomLine(0.42) + 0.05) * size, 0,
    0.47 * bodyLength, (bottomLine(0.45) + 0.12) * size, 0, bodyDepth * 0.22, chestColour, chestColour, 2, 0.4, 0.015,
    midDetail
  );
}
/* a muskox: long hair that hangs from its flanks nearly to the ground, a pale saddle behind the hump, and horns that
   come down beside the cheeks from a broad base and turn up at the tip */
function muskoxCoat(
  animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, bodyColour1
) {
  const topLine = build.top,
    bottomLine = build.bot,
    seed = animal.seed,
    saddleColour = shade(def.saddle || times(def.coat2, 2.4), nearShade),
    hairColour = shade(times(def.coat, 0.8), nearShade),
    flankSide = side * build.lat * size * 1.15;
  strokeIndex = 170;
  stroke(
    -0.32 * bodyLength, (topLine(-0.32) - 0.07) * size, 0, -0.15 * bodyLength, (topLine(-0.15) - 0.06) * size, 0,
    0.02 * bodyLength, (topLine(0.02) - 0.08) * size, 0, bodyDepth * 0.3, saddleColour, saddleColour, 3, 0.25, 0.03,
    midDetail
  );
  for (let i = 0; i < 11; i++) {
    const along = lerp(-0.45, 0.43, i / 10) + (hash(seed, i) - 0.5) * 0.03,
      sway = Math.sin(animal.cycle * TAU * 2 + i * 1.3) * 0.012 * size * Math.min(1, (animal.v * 2) / size),
      hairTop = lerp(bottomLine(along), topLine(along), 0.55) * size,
      hairBottom = (0.11 + 0.09 * hash(seed, i + 9)) * size;
    stroke(
      along * bodyLength, hairTop, flankSide * 0.6, along * bodyLength - 0.01 * size + sway * 0.5,
      (hairTop + hairBottom) * 0.5, flankSide, along * bodyLength - 0.025 * size + sway, hairBottom, flankSide,
      bodyDepth * (0.3 + 0.12 * hash(seed, i + 20)), bodyColour1, i % 2 ? bodyColour1 : hairColour, 1, 0.3, 0.012,
      midDetail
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
  const hornStroke = (x0, y0, z0, x1, y1, z1, x2, y2, z2, w, colour, shape) => {
    for (let s = -1; s <= 1; s += 2)
      stroke(
        skullAlong(x0, y0), skullUp(x0, y0), s * z0 * headLengthMetres, skullAlong(x1, y1), skullUp(x1, y1),
        s * z1 * headLengthMetres, skullAlong(x2, y2), skullUp(x2, y2), s * z2 * headLengthMetres, w, colour, colour,
        shape, 0.4, 0.04, midDetail
      );
  };
  if (def.horn) {
    const darkColour = shade([0.1, 0.085, 0.07], 1),
      paleColour = shade([0.42, 0.34, 0.24], 1);
    strokeIndex = 90;
    if (kind === 'bison')
      hornStroke(0.02, -0.08, 0.26, 0.02, 0.04, 0.5, -0.02, 0.3, 0.44, headLengthMetres * 0.11, darkColour, 1);
    else if (kind === 'ox' && def.horn > 1)
      hornStroke(0, 0.02, 0.1, -0.06, -0.04, 0.62, -0.1, 0.36, 0.8, headLengthMetres * 0.17, darkColour, 1);
    else if (kind === 'ox')
      hornStroke(0, 0.1, 0.1, -0.3, 0.5, 0.16, -0.62, 0.92, 0.2, headLengthMetres * 0.09, darkColour, 1);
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
      if (def.latin.startsWith('Ovis'))
        hornStroke(0, 0.12, 0.12, -0.5, 0.3, 0.42, -0.2, -0.22, 0.5, headLengthMetres * 0.2, paleColour, 1);
      else hornStroke(0, 0.12, 0.1, -0.5, 0.78, 0.26, -1.05, 0.42, 0.42, headLengthMetres * 0.13, paleColour, 1);
    } else if (kind === 'goat')
      hornStroke(0.02, 0.1, 0.1, 0, 0.5, 0.14, -0.2, 0.62, 0.18, headLengthMetres * 0.07, darkColour, 1);
    else hornStroke(0.02, 0.1, 0.1, -0.2, 0.62, 0.3, -0.1, 1.2, 0.2, headLengthMetres * 0.07 + 0.012, darkColour, 1);
  }
  if (def.antler && grown) {
    const antlerColour = shade([0.36, 0.3, 0.21], nearShade),
      antlerWidth = size * 0.025 + 0.02;
    strokeIndex = 96;
    if (def.antler === 'palm') {
      hornStroke(-0.02, 0.06, 0.14, -0.08, 0.3, 0.5, -0.1, 0.55, 0.85, antlerWidth * 1.4, antlerColour, 0);
      hornStroke(-0.5, 0.6, 0.9, -0.1, 0.62, 1.0, 0.36, 0.74, 0.9, headLengthMetres * 0.34, antlerColour, 2);
      hornStroke(-0.3, 0.66, 0.95, -0.38, 0.9, 1.0, -0.42, 1.1, 1.0, antlerWidth, antlerColour, 1);
      hornStroke(0.1, 0.68, 0.95, 0.16, 0.9, 1.0, 0.24, 1.08, 1.0, antlerWidth, antlerColour, 1);
      hornStroke(0.3, 0.7, 0.9, 0.42, 0.86, 0.95, 0.52, 1.0, 0.95, antlerWidth, antlerColour, 1);
    } else {
      hornStroke(-0.02, 0.1, 0.14, -0.35, 0.85, 0.5, 0.05, 1.45, 0.7, antlerWidth, antlerColour, 1);
      hornStroke(-0.18, 0.6, 0.4, 0.08, 0.75, 0.5, 0.34, 1.0, 0.5, antlerWidth * 0.8, antlerColour, 1);
      hornStroke(-0.22, 0.9, 0.55, -0.4, 1.1, 0.62, -0.52, 1.38, 0.62, antlerWidth * 0.75, antlerColour, 1);
      hornStroke(0, 0.2, 0.16, 0.2, 0.3, 0.2, 0.4, 0.52, 0.22, antlerWidth * 0.75, antlerColour, 1);
    }
  }
  /* the neck from the withers to the poll, for what grows along it */
  const witherAlong = 0.22 * bodyLength,
    witherUp = (topLine(0.22) - 0.02) * size;
  if (kind === 'gnu')
    gnuCoat(animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, nearShade, shade, headParts);
  else if (kind === 'lynx')
    lynxCoat(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, fineDetail, side, nearShade, shade);
  else if (kind === 'hare') hareCoat(animal, def, build, size, bodyLength, midDetail, nearShade, shade);
  else if (build.tail === 'ape')
    apeCoat(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, headParts.cb1);
  else if (build.tail === 'bush') {
    bushTail(animal, def, build, size, bodyLength, bodyDepth, time, midDetail, nearShade, shade, headParts.cb1);
    if (kind === 'tanuki') tanukiCoat(animal, def, build, size, bodyLength, bodyDepth, midDetail, nearShade, shade);
  } else if (kind === 'muskox')
    muskoxCoat(
      animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts.cb1
    );
  else if (def.mane && !(kind === 'horse' && def.mark)) {
    const maneColour = shade(def.mane, nearShade);
    strokeIndex = 110; /* not a zebra's: zebraCoat paints its mane, striped */
    stroke(
      witherAlong + size * 0.06, witherUp, 0,
      (witherAlong + size * 0.06 + pollAlong) * 0.5 - bodyDepth * build.nk * 0.05,
      (witherUp + pollUp) * 0.5 + bodyDepth * build.nk * 0.05, 0, pollAlong - headLengthMetres * 0.02,
      pollUp + headLengthMetres * 0.04, 0, size * 0.07, maneColour, maneColour, 0, 0.45, 0.05, midDetail
    );
    if (kind === 'horse' && !def.mark)
      stroke(
        pollAlong - headLengthMetres * 0.05, pollUp + headLengthMetres * 0.08, 0,
        pollAlong + faceCos * headLengthMetres * 0.18 - faceSin * headDepthMetres * 0.3,
        pollUp + faceSin * headLengthMetres * 0.18 + faceCos * headDepthMetres * 0.3, side * headDepthMetres * 0.1,
        pollAlong + faceCos * headLengthMetres * 0.36 - faceSin * headDepthMetres * 0.2,
        pollUp + faceSin * headLengthMetres * 0.36 + faceCos * headDepthMetres * 0.2, side * headDepthMetres * 0.15,
        size * 0.06, maneColour, maneColour, 1, 0.5, 0.07, midDetail
      );
  }
  if (kind === 'bison' || (kind === 'goat' && def.horn > 1 && def.latin.startsWith('Capra'))) {
    const beardColour = shade(times(headParts.headA, 0.7), nearShade),
      beardAlong = headMidAlong + faceCos * headLengthMetres * 0.72 + faceSin * headDepthMetres * 0.32,
      beardUp = headMidUp + faceSin * headLengthMetres * 0.72 - faceCos * headDepthMetres * 0.32,
      beardLength = headLengthMetres * (kind === 'bison' ? 0.5 : 0.3);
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
      midDetail
    );
    /* large on the picture, the mane is more than one dab: locks that hang from its crest, dark and light by turns */
    const locks = headParts.large;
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
  if (def.trunk) {
    const swing = Math.sin(time * 0.5 + animal.ph) * size * 0.05,
      c1 = headParts.ch1,
      ivoryColour = shade([0.8, 0.76, 0.62], 1),
      tipAlong = headMidAlong + faceCos * headLengthMetres * 0.95,
      tipUp = headMidUp + faceSin * headLengthMetres * 0.95;
    strokeIndex = 120;
    stroke(
      headMidAlong + faceCos * headLengthMetres * 0.5, headMidUp + faceSin * headLengthMetres * 0.5, 0,
      tipAlong + headLengthMetres * 0.14, (tipUp + size * 0.12) * 0.5, swing * 0.5,
      tipAlong + headLengthMetres * 0.04 + swing, size * 0.1, 0, size * 0.125, c1, times(c1, 0.9), 1, 0.3, 0.02, 1
    );
    stroke(
      tipAlong + headLengthMetres * 0.04 + swing, size * 0.11, 0, tipAlong + headLengthMetres * 0.1 + swing,
      size * 0.05, 0, tipAlong + headLengthMetres * 0.2 + swing, size * 0.085, 0, size * 0.045, c1, c1, 1, 0.3, 0.02,
      midDetail
    );
    stroke(
      pollAlong - headLengthMetres * 0.16, pollUp - headLengthMetres * 0.03, 0, pollAlong + headLengthMetres * 0.04,
      pollUp + headLengthMetres * 0.05, 0, pollAlong + faceCos * headLengthMetres * 0.3 + headLengthMetres * 0.2,
      pollUp + faceSin * headLengthMetres * 0.3 + headLengthMetres * 0.04, 0, headLengthMetres * 0.3,
      shade(times(headParts.headA, 1.16), nearShade), c1, 2, 0.3, 0.03, midDetail
    );
    for (let s = -1; s <= 1; s += 2)
      stroke(
        tipAlong - headLengthMetres * 0.1, tipUp + headLengthMetres * 0.12, s * headDepthMetres * 0.2,
        tipAlong + headLengthMetres * 0.14, tipUp - headLengthMetres * 0.12, s * headDepthMetres * 0.26,
        tipAlong + headLengthMetres * 0.42, tipUp - headLengthMetres * 0.06, s * headDepthMetres * 0.3, size * 0.035,
        ivoryColour, ivoryColour, 1, 0.3, 0.05, midDetail
      );
  }
  if (def.ears) {
    const earColour = shade(times(headParts.headA, 1.3), nearShade),
      earShade = shade(times(headParts.headA, 0.55), nearShade);
    strokeIndex = 124;
    for (let s = -1; s <= 1; s += 2) {
      stroke(
        pollAlong - headLengthMetres * 0.04, pollUp + headLengthMetres * 0.03, s * headDepthMetres * 0.4,
        pollAlong - headLengthMetres * 0.52, pollUp - headLengthMetres * 0.3, s * headDepthMetres * 0.7,
        pollAlong - headLengthMetres * 0.26, pollUp - headLengthMetres * 0.98, s * headDepthMetres * 0.5,
        headLengthMetres * 0.66, earColour, times(earColour, 0.8), 2, 0.3, s === side ? 0.08 : -0.02, 1
      );
      if (s === side)
        stroke(
          pollAlong + headLengthMetres * 0.02, pollUp + headLengthMetres * 0.08, s * headDepthMetres * 0.4,
          pollAlong - headLengthMetres * 0.14, pollUp - headLengthMetres * 0.36, s * headDepthMetres * 0.56,
          pollAlong - headLengthMetres * 0.12, pollUp - headLengthMetres * 0.84, s * headDepthMetres * 0.5,
          headLengthMetres * 0.07, earShade, earShade, 1, 0.4, 0.09, midDetail
        );
    }
  }
  if (kind === 'moose') {
    const bellColour = shade(times(def.coat, 0.8), nearShade);
    strokeIndex = 128;
    stroke(
      headMidAlong + faceCos * headLengthMetres * 0.3 + faceSin * headDepthMetres * 0.5,
      headMidUp + faceSin * headLengthMetres * 0.3 - faceCos * headDepthMetres * 0.5, 0,
      headMidAlong + faceCos * headLengthMetres * 0.3 + faceSin * headDepthMetres * 0.5,
      headMidUp + faceSin * headLengthMetres * 0.3 - faceCos * headDepthMetres * 0.5 - headLengthMetres * 0.2, 0,
      headMidAlong + faceCos * headLengthMetres * 0.3 + faceSin * headDepthMetres * 0.5 + headLengthMetres * 0.02,
      headMidUp + faceSin * headLengthMetres * 0.3 - faceCos * headDepthMetres * 0.5 - headLengthMetres * 0.42, 0,
      headLengthMetres * 0.14, bellColour, bellColour, 1, 0.5, 0.03, midDetail
    );
  }
  /* THE MARKS of the coat, in its second pigment: stripes, spots, or the patches of a giraffe, each animal its own */
  if (def.mark) {
    const markColour = shade(def.coat2, nearShade),
      seed = animal.seed,
      neckBaseAlong = headParts.nbF * size,
      neckBaseUp = headParts.nbU * size,
      neckDx = headMidAlong - neckBaseAlong,
      neckDu = headMidUp - neckBaseUp,
      neckLen = Math.hypot(neckDx, neckDu) || 1,
      neckSideAlong = -neckDu / neckLen,
      neckSideUp = neckDx / neckLen,
      neckHalfWidth = bodyDepth * build.nk * 0.5;
    strokeIndex = 140;
    if (def.mark === 'stripe' && kind === 'horse')
      zebraCoat(
        animal, def, build, size, bodyLength, bodyDepth, midDetail, fineDetail, side, nearShade, shade, headParts
      );
    else if (def.mark === 'stripe') {
      const stripeCount = 11,
        isTiger = kind === 'cat';
      if (isTiger) {
        const tigerStripes = 17;
        for (let i = 0; i < tigerStripes; i++) {
          const r1 = hash(seed, i),
            r2 = hash(seed, i + 9),
            r3 = hash(seed, i + 23),
            r4 = hash(seed, i + 31),
            along = lerp(-0.47, 0.43, (i + 0.1 + r1 * 0.8) / tigerStripes),
            topY = topLine(along) * size,
            bottomY = bottomLine(along) * size,
            down = r3 > 0.28,
            startShare = down ? 0 : lerp(0.45, 0.68, r2),
            endShare = down ? lerp(0.38, 0.9, r2) : 0.97,
            startY = lerp(topY, bottomY, startShare) - (down ? 0.012 * size : 0),
            endY = lerp(topY, bottomY, endShare),
            lean =
              ((along < -0.15 ? -0.11 : along > 0.2 ? 0.07 : -0.02) * (endShare - startShare) + (r4 - 0.5) * 0.05) *
              bodyLength,
            bow = (r1 - 0.5) * 0.07 * bodyLength,
            w = bodyDepth * lerp(0.045, 0.105, r4);
          stroke(
            along * bodyLength, startY, 0, along * bodyLength + lean * 0.5 + bow, (startY + endY) * 0.5, 0,
            along * bodyLength + lean, endY, 0, w, markColour, markColour, down ? 1 : 2, 0.25, 0.16, midDetail
          );
          if (down && r1 > 0.6)
            stroke(
              along * bodyLength + lean * 0.4 + bow * 0.8, lerp(startY, endY, 0.4), 0,
              along * bodyLength + lean * 0.7 + bow + bodyDepth * 0.06, lerp(startY, endY, 0.68), 0,
              along * bodyLength + lean + bodyDepth * 0.13, lerp(startY, endY, 0.96), 0, w * 0.5, markColour,
              markColour, 1, 0.25, 0.16, midDetail
            );
        }
        rings(build, size, bodyLength, time, animal, markColour, midDetail);
      } else
        for (let i = 0; i < stripeCount; i++) {
          const along = lerp(-0.46, 0.42, i / (stripeCount - 1)) + (hash(seed, i) - 0.5) * 0.03,
            slant = (along - 0.0) * -0.1 * bodyLength,
            topY = topLine(along) * size,
            bottomY =
              lerp(bottomLine(along), lerp(topLine(along), bottomLine(along), 0.3), animal.hu || 0) *
              size; /* one that swims: no further down than the water */
          stroke(
            along * bodyLength + slant * 0.4, topY - 0.01 * size, 0, along * bodyLength, (topY + bottomY) * 0.5, 0,
            along * bodyLength - slant, bottomY + 0.03 * (topY - bottomY), 0,
            bodyDepth * 0.1 * (0.8 + 0.5 * hash(seed, i + 9)), markColour, markColour, 2, 0.25, 0.16, midDetail
          );
        }
      for (let i = 0; i < 5; i++) {
        const t = 0.16 + i * 0.17 + (isTiger ? (hash(seed, i + 50) - 0.5) * 0.09 : 0),
          pointAlong = neckBaseAlong + neckDx * t,
          pointUp = neckBaseUp + neckDu * t,
          w = neckHalfWidth * lerp(1, 0.55, t) * (isTiger ? 0.6 + 0.5 * hash(seed, i + 55) : 1);
        stroke(
          pointAlong - neckSideAlong * w, pointUp - neckSideUp * w, 0,
          pointAlong + (neckDx / neckLen) * bodyDepth * 0.04, pointUp + (neckDu / neckLen) * bodyDepth * 0.04, 0,
          pointAlong + neckSideAlong * w, pointUp + neckSideUp * w, 0, bodyDepth * (isTiger ? 0.06 : 0.085), markColour,
          markColour, 2, 0.25, 0.16, midDetail
        );
      }
      for (let i = 0; i < 4; i++) {
        const base = i * 5,
          upperJoint = i & 1 ? 2 : 1,
          nearSide = (i < 2 ? -1 : 1) === side;
        if (!nearSide) continue;
        for (let k = 0; k < 3; k++) {
          const t = 0.2 + k * 0.3,
            pointAlong = lerp(legAlong[base + upperJoint], legAlong[base + upperJoint + 1], t),
            pointUp = lerp(legUp[base + upperJoint], legUp[base + upperJoint + 1], t),
            pointSide = lerp(legSide[base + upperJoint], legSide[base + upperJoint + 1], t),
            w = (i & 1 ? build.arm : build.gask) * size * 0.5 * (1 - 0.6 * t);
          stroke(
            pointAlong - w, pointUp + w * 0.25, pointSide, pointAlong, pointUp, pointSide, pointAlong + w,
            pointUp + w * 0.25, pointSide, w * 0.7, markColour, markColour, 2, 0.3, 0.04, midDetail
          );
        }
      }
    } else if (def.mark === 'patch') {
      /* a giraffe: patches that cover it as a net does, with the pale coat as lines between them. A Masai giraffe's
         are jagged, as a vine leaf: each is three broad pointed strokes laid across one another, every arm its own
         length, no two patches alike (star). Far off, where its arms would be a pixel wide, a patch is one dab; and
         from before or behind, where they lie along the animal and would be slivers. They lie in
         rows set off from one another over the body, two abreast up the neck along the neck's own curve, down all
         four legs to the hooves, growing smaller, and across the breast and the rump for an eye before or behind */
      const dabShare = midDetail * Math.max(1 - fineDetail, faceOn),
        starShare = fineDetail * (1 - faceOn),
        farColour = shade(def.coat2, 0.64),
        star = (along, up, out, radius, index, colour, lift) => {
          strokeIndex = 600 + index * 4;
          if (dabShare > 0)
            stroke(
              along, up - radius * 0.7, out, along, up, out, along, up + radius * 0.7, out, radius * 1.4, colour,
              colour, 3, 0.3, lift, dabShare
            );
          if (starShare <= 0) return;
          const turned = hash(seed, index + 300) * PI;
          for (let arm = 0; arm < 3; arm++) {
            const angle = turned + (arm * PI) / 3 + (hash(seed, index * 3 + arm + 400) - 0.5) * 0.5,
              back = radius * (0.74 + 0.4 * hash(seed, index * 5 + arm + 500)),
              fore = radius * (0.74 + 0.4 * hash(seed, index * 7 + arm + 600)),
              armAlong = Math.cos(angle),
              armUp = Math.sin(angle);
            stroke(
              along - armAlong * back, up - armUp * back, out, along + armAlong * (fore - back) * 0.5,
              up + armUp * (fore - back) * 0.5, out, along + armAlong * fore, up + armUp * fore, out, radius * 1.3,
              colour, colour, 2, 0.3, lift, starShare
            );
          }
        };
      const columns = 7,
        rows = 4,
        cell = (0.86 * bodyLength) / columns;
      for (let i = 0; i < columns * rows; i++) {
        const row = i % rows,
          column = (i - row) / rows,
          along = -0.43 + ((column + (row & 1 ? 0.5 : 0) + (hash(seed, i) - 0.5) * 0.2) * cell) / bodyLength,
          top = topLine(along),
          bottom = bottomLine(along),
          height = lerp(bottom, top, (row + 0.5 + (hash(seed, i + 20) - 0.5) * 0.16) / rows) * size,
          deep = ((top - bottom) * size) / rows;
        star(
          along * bodyLength, height, 0, Math.min(cell, deep) * (0.53 + 0.08 * hash(seed, i + 40)), i, markColour, 0.16
        );
      }
      {
        const runLen = Math.hypot(neckRunAlong, neckRunUp) || 1,
          aheadAlong = neckRunAlong / runLen,
          aheadUp = neckRunUp / runLen,
          neckWidth = build.nk * bodyDepth,
          pairs = 9,
          /* which way is to the right on the picture, along the animal and out to its side: the two columns lie
             across the neck as the eye sees it, from beside it in the plane it is painted in, from before it out to
             either side */
          eyeFlat = Math.hypot(toEyeX, toEyeZ) || 1,
          rightAlong = (-toEyeZ * aheadX + toEyeX * aheadZ) / eyeFlat,
          rightOut = (toEyeZ * aheadZ + toEyeX * aheadX) / eyeFlat,
          inPlane = (-aheadUp * rightAlong < 0 ? -1 : 1) * Math.abs(rightAlong),
          halfAt = t => neckWidth * 0.5 * Math.max(0.5, 1 - (0.9 * t * t) / (NECK_PAST * NECK_PAST)),
          bowAt = t => (neckBowOut * 2.4 * t * (1 - t / NECK_PAST)) / NECK_PAST;
        for (let i = 0; i < pairs * 2; i++) {
          const column = i & 1,
            t = 0.04 + ((i >> 1) + column * 0.5) * (0.92 / pairs) + (hash(seed, i + 100) - 0.5) * 0.015,
            halfAcross = halfAt(t),
            across = (column - 0.5) * halfAcross * 0.9,
            offset = across * inPlane + bowAt(t);
          star(
            neckFromAlong + neckRunAlong * t - aheadUp * offset, neckFromUp + neckRunUp * t + aheadAlong * offset,
            across * rightOut,
            Math.min(runLen * (0.5 / pairs), halfAcross * 0.5) * (0.96 + 0.16 * hash(seed, i + 120)), 40 + i,
            markColour, 0.16
          );
        }
        /* the mane: short, upright and dark, along the nape from the withers to the poll */
        const maneColour = shade(mix3(def.coat, def.coat2, 0.7), nearShade),
          maneAlong = t => neckFromAlong + neckRunAlong * t - aheadUp * (halfAt(t) * 0.96 + bowAt(t)),
          maneUp = t => neckFromUp + neckRunUp * t + aheadAlong * (halfAt(t) * 0.96 + bowAt(t));
        strokeIndex = 590;
        for (let k = 0; k < 2; k++)
          stroke(
            maneAlong(0.2 + k * 0.37), maneUp(0.2 + k * 0.37), 0, maneAlong(0.4 + k * 0.37), maneUp(0.4 + k * 0.37), 0,
            maneAlong(0.6 + k * 0.37), maneUp(0.6 + k * 0.37), 0, size * 0.022, maneColour, maneColour, 0, 0.45, 0.05,
            midDetail * (1 - faceOn)
          );
      }
      /* the legs, near and far: three down the upper leg, three small ones down the cannon to the hoof */
      for (let i = 0; i < 4; i++) {
        const isFore = i & 1,
          base = i * 5,
          upper = base + (isFore ? 2 : 1),
          last = base + (isFore ? 4 : 3),
          nearSide = (i < 2 ? -1 : 1) === side,
          colour = nearSide ? markColour : farColour,
          limb = (isFore ? build.arm : build.gask) * size;
        for (let k = 0; k < 6; k++) {
          const lower = k > 2,
            from = lower ? upper + 1 : upper,
            to = lower ? last : upper + 1,
            t = lower ? 0.2 + (k - 3) * 0.28 : 0.1 + k * 0.3;
          star(
            lerp(legAlong[from], legAlong[to], t), lerp(legUp[from], legUp[to], t), lerp(legSide[from], legSide[to], t),
            lower ? build.can * size * (0.42 - 0.05 * (k - 3)) : limb * (0.42 - 0.07 * k), 60 + i * 6 + k, colour, 0.04
          );
        }
      }
      /* across the breast, or the rump, where the eye is before it or behind */
      {
        const toward = (aheadX * toEyeX + aheadZ * toEyeZ) / size,
          share = smooth(0.62, 0.9, Math.abs(toward)),
          end = toward > 0 ? 0.47 * bodyLength : -0.49 * bodyLength,
          high = toward > 0 ? 0.86 : build.croup - 0.04,
          broad = bodyDepth * 0.24;
        if (share > 0 && midDetail > 0)
          for (let i = 0; i < 8; i++) {
            const row = i >> 1,
              across = ((i & 1) - 0.5 + (row & 1 ? 0.5 : 0) * ((i & 1) * 2 - 1) * 0.6) * broad;
            strokeIndex = 700 + i * 4;
            stroke(
              end, (high - 0.06 - row * 0.115) * size, across - broad * 0.2, end,
              (high - 0.06 - row * 0.115) * size + broad * 0.03, across, end, (high - 0.06 - row * 0.115) * size,
              across + broad * 0.2, broad * 0.42 * (0.85 + 0.3 * hash(seed, i + 700)), markColour, markColour, 3, 0.3,
              0.1, midDetail * share
            );
          }
      }
    } else {
      /* spots: a cheetah's many small ones; a deer's pale ones in rows along its flank; a hyena's few dark blots. A dab
         as long as it is wide is round: a shorter one hangs as a drop */
      const isCheetah = kind === 'cheetah',
        inRows = !isCheetah && build.foot === 'hoof',
        spotCount = isCheetah ? (fineDetail > 0 ? 70 : 26) : inRows ? 36 : 24,
        w = bodyDepth * (isCheetah ? 0.07 : inRows ? 0.075 : 0.105);
      for (let i = 0; i < spotCount; i++) {
        const row = i % 4,
          along = isCheetah
            ? lerp(-0.47, 0.43, (i * 0.618034 + hash(seed, i) * 0.3) % 1)
            : inRows
              ? lerp(-0.44, 0.4, (((i - row) / 4 + 0.25 * row + hash(seed, i) * 0.5) / (spotCount / 4)) % 1)
              : lerp(-0.44, 0.4, (((i - row) / 4 + 0.25 * row + hash(seed, i) * 0.7) / Math.ceil(spotCount / 4)) % 1),
          heightShare = isCheetah
            ? lerp(0.1, 0.92, (i * 0.754878 + hash(seed, i + 20) * 0.25) % 1)
            : inRows
              ? lerp(0.3, 0.86, (row + 0.2 + hash(seed, i + 20) * 0.6) / 4)
              : lerp(0.2, 0.9, (row + hash(seed, i + 20)) / 4),
          height = lerp(bottomLine(along), topLine(along), heightShare) * size,
          width = w * (0.75 + 0.5 * hash(seed, i + 40));
        stroke(
          along * bodyLength - width * 0.55, height, 0, along * bodyLength, height + w * 0.04, 0,
          along * bodyLength + width * 0.55, height, 0, width, markColour, markColour, 3, 0.3, 0.16, midDetail
        );
      }
      /* a cheetah: spots down the thighs and the shoulders, and dark rings toward the end of its tail */
      if (isCheetah) {
        strokeIndex = 190;
        for (let i = 0; i < 4; i++) {
          const base = i * 5,
            upperJoint = i & 1 ? 2 : 1,
            nearSide = (i < 2 ? -1 : 1) === side;
          if (!nearSide) continue;
          for (let k = 0; k < 4; k++) {
            const t = -0.25 + k * 0.3,
              offset = (hash(seed, i * 4 + k + 60) - 0.5) * (i & 1 ? build.arm : build.gask) * size * 0.7,
              pointAlong = lerp(legAlong[base + upperJoint], legAlong[base + upperJoint + 1], t) + offset,
              pointUp = lerp(legUp[base + upperJoint], legUp[base + upperJoint + 1], t),
              pointSide = lerp(legSide[base + upperJoint], legSide[base + upperJoint + 1], t);
            stroke(
              pointAlong - w * 0.2, pointUp, pointSide, pointAlong, pointUp, pointSide, pointAlong + w * 0.2, pointUp,
              pointSide, w * 0.6, markColour, markColour, 3, 0.3, 0.04, midDetail
            );
          }
        }
        rings(build, size, bodyLength, time, animal, markColour, midDetail);
      }
    }
  }
}
