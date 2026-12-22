// Birds in the air: the flocks (geese in a V, pelicans in a line, gulls and terns in a loose crowd, swifts, swallows
// and starlings in a
// cloud that wheels) and the large birds that soar, circling on the warm air: how each kind is built, how it flies, and
// how it is painted.
// A kind is built on a frame by its genus (a goose, a gull, a tern, a crane, a heron, a vulture, an eagle, a buzzard, a
// kite ...): the body,
// the neck and how it is carried (stretched out, drawn in on the shoulders), the head and the bill, the tail and its
// form, the legs that a
// crane trails behind it, and the wing. A wing is two parts, the arm from the shoulder to the wrist and the hand from
// the wrist to the tip,
// with the bend between them: a gull's wrist is pushed forward and its hand swept back, a vulture's wing is a broad
// plank with its long
// feathers spread at the tip like fingers. It beats, or is held, as its kind flies: a goose rows on and on, a gull
// glides between a few
// beats, a vulture sails with its wings held up in a shallow V and beats them only now and then, a stork or a flamingo
// flies with its neck
// and legs stretched out. A wing goes down slower than it comes up, its hand follows the arm a little later, and on the
// way up the hand
// folds back.
// Where a bird is, is a function of the time alone: a flock goes round its own loop and each bird keeps its place in
// the flock's shape; a
// bird that soars circles. Which way it heads, how it banks into a turn and how it climbs follow from that path, so
// none turns faster than
// its way bends, and a bird out of sight needs nothing done.
// Wings and tail are flat: their strokes lie in their plane, tilted a little toward the eye (as a ray's in gliders.js),
// so that from the
// side a wing is a thin bent line and from below its whole outline. The upper side and the underside of a wing have
// colours of their own,
// and which shows goes by which faces the eye.
import {TAU, lerp, smooth, times, mix3} from '../world/world.js';
import {put, lie} from '../paint/brush.js';
import {heightAt, lit, cam, WIND} from '../paint/paint.js';
import {flightPace} from '../world/nature.js';

const PI = Math.PI,
  clamp = (x, a, b) => (x < a ? a : x > b ? b : x),
  FULL_LIGHT = [1, 1, 1];
const capped = colour => {
  const peak = Math.max(colour[0], colour[1], colour[2]);
  if (peak > 1.2) {
    const scale = 1.2 / peak;
    colour[0] *= scale;
    colour[1] *= scale;
    colour[2] *= scale;
  }
  return colour;
};

/* THE FRAMES. All in shares of the kind's span (nature.js: from one wing tip to the other). THE BODY. bb, bf: how far
   the body goes back from the shoulders (to the root of the tail) and forward (to the breast); bd, bw: half its depth
   and half its width; nl, na, nw: the neck's length, how far it is raised (radians), its thickness; tuck: the
   neck is drawn in, the head on the shoulders (a heron, a pelican); hl, hd: the head's length and depth; bk, bkw, bc:
   the bill's length, its depth, how far it bends down; bill: its form (spear, goose, hook, heavy, dagger, bent, pouch);
   tl, tw, tail: the tail's length, half its width at the end, its form (square, fan, wedge, fork, deep: a
   frigatebird's, pins: long middle feathers, swallow: long outer ones, diamond); pin: how long those are; lg: how far
   the legs reach past the tail.
   THE WING. rw: where it leaves the body (out from the middle); ar: the arm's share of the rest of the half span, the
   hand has the rest; c0, c1, c2: how broad it is at the body, at the wrist and at the tip; fing, fl: how many long
   feathers are spread at its tip, and how long they are; af, hb: how far the arm is swept forward and the hand back
   (radians: the bend at the wrist). HOW IT FLIES. hold: how the arm is raised when it glides, and the hand from the arm
   (radians: more than 0 up, a V; a gull's hand down); mid, amp, hamp: the middle of the beat, how far the arm beats up
   and down, and the hand besides; lag: how much later in the beat the hand follows; fold: how far the hand folds back
   on the way up; down: the share of a beat that goes to the stroke down; fq: beats a second for a span of 1 m (a larger
   bird of the frame beats slower, by the root of its span). For the larger birds it is the beat of the real one: a
   greylag 4 times a second, a herring gull 2.7, a cormorant 4.6, a heron and a crane 2.6, a vulture 2.4. The small ones
   (SMALL) really beat 7 to 13 times a second; that is not painted (the owner, 2026-12-16: true wing beats for every
   bird would be overdone, the true pace is meant for the larger animals). They beat 3 times a second at the most, and
   far off less deeply, or they would sparkle. mode: row (beats on), flap (beats and glides in turn), soar (sails, a few
   beats now and then); gl: the share of the time it glides; fg: how quickly beating and gliding take turns; rock: how
   far it rocks from side to side as it sails (a turkey vulture); form: the shape a flock keeps (line: one behind the
   other; else as the kind says, a V or a loose crowd). How fast it flies is in nature.js (AIR) */
const BASE = {
  bb: 0.13, bf: 0.07, bd: 0.05, bw: 0.045, nl: 0.04, na: 0, nw: 0.035, tuck: 0, hl: 0.05, hd: 0.035, bk: 0.03,
  bkw: 0.012, bc: 0, bill: 'spear', tl: 0.12, tw: 0.05, tail: 'square', pin: 0, lg: 0, rw: 0.04, ar: 0.42, c0: 0.2,
  c1: 0.19, c2: 0.08, fing: 0, fl: 0, af: 0.08, hb: 0.2, hold: [0.04, -0.02], mid: 0.08, amp: 0.5, hamp: 0.25, lag: 0.1,
  fold: 0.3, down: 0.6, fq: 4, mode: 'row', gl: 0, fg: 0.35, rock: 0, form: '', ears: 0
},
  SMALL = {small: 1, swift: 1, swallow: 1, beeeater: 1, dove: 1, parakeet: 1, nightjar: 1, bat: 1};
const BUILD = {
  small: {c0: 0.2, c1: 0.18, c2: 0.06, af: 0.15, hb: 0.32, tl: 0.13, amp: 0.55, fq: 3},
  goose: {
    bb: 0.14, bf: 0.11, bd: 0.06, bw: 0.055, nl: 0.13, na: 0.04, nw: 0.03, hl: 0.055, hd: 0.035, bk: 0.035, bkw: 0.016,
    bill: 'goose', tl: 0.06, tw: 0.04, rw: 0.05, c0: 0.19, c1: 0.17, c2: 0.05, af: 0.1, hb: 0.3, hold: [0.02, -0.04],
    mid: 0, amp: 0.45, hamp: 0.28, fold: 0.35, fq: 5
  },
  /* a large gull: a heavy body, a stout bill, long wings bent at the wrist, the hand swept back to a point; a hooded
     gull (GENERA) is slighter, its wings narrower and more bent, its bill thin */
  gull: {
    bb: 0.12, bf: 0.085, bd: 0.055, bw: 0.05, nl: 0.03, nw: 0.04, hl: 0.055, hd: 0.04, bk: 0.04, bkw: 0.015, tl: 0.095,
    tw: 0.05, rw: 0.035, ar: 0.45, c0: 0.16, c1: 0.14, c2: 0.035, af: 0.3, hb: 0.55, hold: [0.13, -0.2], mid: 0.1,
    amp: 0.45, hamp: 0.3, lag: 0.12, fold: 0.5, fq: 3.2, mode: 'flap', gl: 0.5, fg: 0.7
  },
  tern: {
    bb: 0.1, bf: 0.07, bd: 0.035, bw: 0.035, nl: 0.03, hl: 0.045, hd: 0.03, bk: 0.045, bkw: 0.009, bc: 0.1, tl: 0.16,
    tw: 0.06, tail: 'fork', rw: 0.03, ar: 0.42, c0: 0.12, c1: 0.11, c2: 0.02, af: 0.3, hb: 0.65, hold: [0.1, -0.16],
    mid: 0.12, amp: 0.65, hamp: 0.3, lag: 0.12, fold: 0.5, fq: 3.6, mode: 'flap', gl: 0.3, fg: 0.9
  },
  crane: {
    bb: 0.12, bf: 0.08, bd: 0.055, bw: 0.05, nl: 0.2, na: -0.03, nw: 0.025, hl: 0.04, hd: 0.025, bk: 0.09, bkw: 0.016,
    bill: 'heavy', tl: 0.08, tw: 0.05, lg: 0.18, rw: 0.04, c0: 0.22, c1: 0.22, c2: 0.13, fing: 6, fl: 0.06, af: 0.03,
    hb: 0.06, hold: [0.03, 0.03], mid: 0.04, amp: 0.4, hamp: 0.2, fold: 0.2, fq: 3.8
  },
  heron: {
    bb: 0.12, bf: 0.06, bd: 0.05, bw: 0.045, tuck: 1, nl: 0.06, na: 0.9, nw: 0.04, hl: 0.05, hd: 0.03, bk: 0.06,
    bkw: 0.012, tl: 0.07, tw: 0.05, lg: 0.12, c0: 0.2, c1: 0.21, c2: 0.12, af: 0.05, hb: 0.1, hold: [-0.02, -0.14],
    mid: -0.02, amp: 0.55, hamp: 0.25, fq: 3.6
  },
  vulture: {
    bb: 0.12, bf: 0.08, bd: 0.06, bw: 0.06, nl: 0.04, na: -0.1, nw: 0.03, hl: 0.04, hd: 0.03, bk: 0.025, bkw: 0.015,
    bill: 'hook', tl: 0.1, tw: 0.07, rw: 0.05, ar: 0.4, c0: 0.27, c1: 0.28, c2: 0.2, fing: 7, fl: 0.09, af: 0.04,
    hb: 0.06, hold: [0.09, 0.07], mid: 0.1, amp: 0.32, hamp: 0.15, fold: 0.15, fq: 3.8, mode: 'soar', gl: 0.98, fg: 0.12
  },
  eagle: {
    bb: 0.12, bf: 0.09, bd: 0.06, bw: 0.055, nl: 0.06, nw: 0.035, hl: 0.06, hd: 0.04, bk: 0.035, bkw: 0.02,
    bill: 'hook', tl: 0.11, tw: 0.06, tail: 'wedge', rw: 0.05, c0: 0.25, c1: 0.26, c2: 0.16, fing: 6, fl: 0.075,
    af: 0.03, hb: 0.06, hold: [0.05, 0.03], mid: 0.06, amp: 0.35, hamp: 0.15, fold: 0.2, fq: 4, mode: 'soar', gl: 0.97,
    fg: 0.12
  },
  buzzard: {
    nl: 0.03, hl: 0.05, hd: 0.04, bk: 0.025, bkw: 0.016, bill: 'hook', tl: 0.16, tw: 0.08, tail: 'fan', c0: 0.26,
    c1: 0.27, c2: 0.15, fing: 5, fl: 0.055, af: 0.05, hb: 0.1, hold: [0.12, 0], mid: 0.08, amp: 0.45, fq: 3.9,
    mode: 'soar', gl: 0.9, fg: 0.2
  },
  kite: {
    nl: 0.03, hl: 0.05, bk: 0.022, bkw: 0.014, bill: 'hook', tl: 0.2, tw: 0.08, tail: 'fork', c0: 0.2, c1: 0.2,
    c2: 0.09, fing: 5, fl: 0.05, af: 0.2, hb: 0.38, hold: [0.03, -0.13], mid: 0.02, amp: 0.4, fq: 3.6, mode: 'soar',
    gl: 0.9, fg: 0.2
  },
  osprey: {
    nl: 0.03, hl: 0.05, bk: 0.025, bkw: 0.016, bill: 'hook', tl: 0.14, tw: 0.05, c0: 0.17, c1: 0.16, c2: 0.07, fing: 4,
    fl: 0.045, af: 0.32, hb: 0.55, hold: [0.12, -0.17], mid: 0.08, amp: 0.45, fq: 4.2, mode: 'soar', gl: 0.85, fg: 0.2
  },
  falcon: {
    bb: 0.11, bd: 0.05, bw: 0.045, bk: 0.02, bkw: 0.012, bill: 'hook', tl: 0.19, tw: 0.045, c0: 0.16, c1: 0.14,
    c2: 0.03, af: 0.2, hb: 0.5, hold: [0.03, -0.04], amp: 0.35, hamp: 0.2, fq: 5, mode: 'flap', gl: 0.5, fg: 0.5
  },
  frigate: {
    bb: 0.1, bd: 0.035, bw: 0.035, nl: 0.03, hl: 0.045, bk: 0.06, bkw: 0.01, bill: 'hook', tl: 0.3, tw: 0.05,
    tail: 'deep', c0: 0.13, c1: 0.12, c2: 0.025, af: 0.36, hb: 0.85, hold: [0.05, -0.1], amp: 0.3, fq: 3.5,
    mode: 'soar', gl: 0.97, fg: 0.12
  },
  booby: {
    bb: 0.12, bf: 0.1, bw: 0.05, nl: 0.05, hl: 0.05, bk: 0.06, bkw: 0.016, bill: 'dagger', tl: 0.13, tw: 0.035,
    tail: 'wedge', c0: 0.14, c1: 0.13, c2: 0.03, af: 0.1, hb: 0.3, hold: [0.02, -0.05], amp: 0.4, fq: 4.7, mode: 'flap',
    gl: 0.6, fg: 0.5
  },
  pelican: {
    bb: 0.12, bf: 0.08, bd: 0.06, bw: 0.06, tuck: 1, nl: 0.04, na: 0.5, nw: 0.045, hl: 0.05, hd: 0.035, bk: 0.16,
    bkw: 0.025, bill: 'pouch', tl: 0.06, tw: 0.05, c0: 0.23, c1: 0.22, c2: 0.13, fing: 4, fl: 0.035, af: 0.04, hb: 0.08,
    hold: [0.02, -0.03], mid: 0.04, amp: 0.38, fq: 4, mode: 'flap', gl: 0.6, fg: 0.3, form: 'line'
  },
  cormorant: {
    bb: 0.12, bf: 0.09, nl: 0.13, na: 0.08, nw: 0.025, hl: 0.05, hd: 0.03, bk: 0.04, bkw: 0.01, bill: 'hook', tl: 0.14,
    tw: 0.05, tail: 'wedge', c0: 0.18, c1: 0.17, c2: 0.06, af: 0.1, hb: 0.25, amp: 0.45, fq: 5.4
  },
  /* a crow: broad wings held straight out, the tip blunt with its long feathers spread, the head and its heavy bill
     well before the wing, a long round tail. All that a gull is not */
  corvid: {
    bb: 0.14, bf: 0.08, bd: 0.055, bw: 0.05, nl: 0.05, nw: 0.04, hl: 0.06, hd: 0.042, bk: 0.045, bkw: 0.018,
    bill: 'heavy', tl: 0.17, tw: 0.05, tail: 'fan', rw: 0.045, ar: 0.44, c0: 0.22, c1: 0.23, c2: 0.13, fing: 5,
    fl: 0.055, af: 0.04, hb: 0.08, hold: [0.03, -0.03], amp: 0.5, hamp: 0.25, fq: 3.9
  },
  owl: {
    bb: 0.12, bf: 0.08, bd: 0.07, bw: 0.07, nl: 0.02, nw: 0.1, hl: 0.07, hd: 0.07, bk: 0.015, bkw: 0.015, bill: 'hook', tl: 0.11,
    tw: 0.07, c0: 0.25, c1: 0.26, c2: 0.15, fing: 4, fl: 0.035, af: 0.04, hb: 0.12, hold: [0.02, -0.02], amp: 0.5,
    fq: 3.5, mode: 'flap', gl: 0.4, fg: 0.3
  },
  skua: {
    bb: 0.11, bd: 0.045, bw: 0.045, bk: 0.025, bill: 'hook', tl: 0.12, tw: 0.04, tail: 'pins', pin: 0.22, c0: 0.15,
    c1: 0.14, c2: 0.03, af: 0.2, hb: 0.5, hold: [0.04, -0.06], amp: 0.4, fq: 4.1, mode: 'flap', gl: 0.5, fg: 0.5
  },
  shearwater: {
    bb: 0.11, bd: 0.04, bw: 0.04, bk: 0.035, bkw: 0.01, bill: 'hook', tl: 0.08, tw: 0.04, c0: 0.12, c1: 0.11, c2: 0.03,
    af: 0.05, hb: 0.18, hold: [-0.04, -0.06], mid: 0, amp: 0.3, hamp: 0.05, fold: 0.08, fq: 3.9, mode: 'flap', gl: 0.8,
    fg: 0.5
  },
  tropicbird: {
    bk: 0.05, bkw: 0.014, bill: 'dagger', tl: 0.08, tw: 0.04, tail: 'pins', pin: 0.45, c0: 0.15, c1: 0.14, c2: 0.035,
    af: 0.12, hb: 0.35, amp: 0.45, fq: 4.4
  },
  swift: {
    bb: 0.1, bf: 0.06, bd: 0.04, bw: 0.04, nl: 0, hl: 0.05, hd: 0.04, bk: 0.01, bkw: 0.01, tl: 0.12, tw: 0.05,
    tail: 'fork', ar: 0.32, c0: 0.13, c1: 0.11, c2: 0.02, af: 0.35, hb: 1, hold: [0.02, -0.05], mid: 0.02, amp: 0.3,
    hamp: 0.1, fold: 0.15, fq: 3, mode: 'flap', gl: 0.5, fg: 1
  },
  swallow: {
    bb: 0.1, bf: 0.06, bd: 0.04, bw: 0.04, nl: 0, hl: 0.05, hd: 0.04, bk: 0.01, bkw: 0.01, tl: 0.2, tw: 0.05,
    tail: 'swallow', pin: 0.12, ar: 0.35, c0: 0.16, c1: 0.13, c2: 0.025, af: 0.3, hb: 0.8, hold: [0.02, -0.05],
    amp: 0.45, hamp: 0.2, fold: 0.3, fq: 3, mode: 'flap', gl: 0.5, fg: 1
  },
  beeeater: {
    bk: 0.04, bkw: 0.01, bc: 0.2, tl: 0.2, tw: 0.04, tail: 'pins', pin: 0.12, c0: 0.18, c1: 0.16, c2: 0.04, af: 0.18,
    hb: 0.45, amp: 0.4, fq: 3, mode: 'flap', gl: 0.5, fg: 0.8
  },
  dove: {c0: 0.19, c1: 0.17, c2: 0.05, af: 0.12, hb: 0.35, tl: 0.18, tw: 0.06, tail: 'fan', amp: 0.5, fq: 3},
  parakeet: {
    c0: 0.18, c1: 0.16, c2: 0.04, af: 0.15, hb: 0.4, tl: 0.28, tw: 0.03, tail: 'wedge', bk: 0.02, bkw: 0.018,
    bill: 'hook', amp: 0.45, fq: 3
  },
  /* a nightjar: long wings and a long tail, a large flat head with hardly a bill; it beats slowly and sails, silent */
  nightjar: {
    bb: 0.13, bf: 0.07, bd: 0.045, bw: 0.045, nl: 0, hl: 0.07, hd: 0.045, bk: 0.01, bkw: 0.01, tl: 0.2, tw: 0.055,
    tail: 'fan', ar: 0.38, c0: 0.16, c1: 0.15, c2: 0.035, af: 0.22, hb: 0.5, hold: [0.2, 0.02], mid: 0.12, amp: 0.55,
    hamp: 0.2, fold: 0.3, fq: 3, mode: 'flap', gl: 0.4, fg: 0.6
  },
  /* a bat: the wing is skin, broad from the body to the wrist and bent there, its back edge drawn in to the feet; no
     neck, no bill, hardly a tail, and two ears. It never sails. A great fruit bat (fruitbat) rows on like a crow */
  bat: {
    bb: 0.11, bf: 0.05, bd: 0.05, bw: 0.045, nl: 0, hl: 0.06, hd: 0.05, bk: 0.008, bkw: 0.012, tl: 0.05, tw: 0.03,
    tail: 'wedge', ar: 0.42, c0: 0.25, c1: 0.27, c2: 0.03, af: 0.2, hb: 0.4, amp: 0.65, hamp: 0.3, fold: 0.5, fq: 3,
    ears: 0.05
  },
  fruitbat: {
    bb: 0.12, bf: 0.06, bd: 0.05, bw: 0.05, nl: 0.02, nw: 0.045, hl: 0.06, hd: 0.04, bk: 0.02, bkw: 0.016, tl: 0.02,
    tw: 0.02, tail: 'wedge', ar: 0.44, c0: 0.24, c1: 0.27, c2: 0.05, af: 0.18, hb: 0.38, amp: 0.55, hamp: 0.25,
    fold: 0.4, fq: 3, ears: 0.022
  },
  lapwing: {c0: 0.2, c1: 0.25, c2: 0.22, af: 0.04, hb: 0.08, ar: 0.4, tl: 0.08, tw: 0.05, amp: 0.7, hamp: 0.4, fq: 3.3}
};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND = {
  Anser: 'goose', Branta: 'goose', Larus: 'gull', Leucophaeus: 'gull', Chroicocephalus: 'gull', Sterna: 'tern',
  Gygis: 'tern', Onychoprion: 'tern', Anous: 'tern', Grus: 'crane', Antigone: 'crane', Ciconia: 'crane',
  Phoeniconaias: 'crane', Phoenicopterus: 'crane', Bubulcus: 'heron', Ardea: 'heron', Egretta: 'heron', Gyps: 'vulture',
  Cathartes: 'vulture', Gypaetus: 'vulture', Haliaeetus: 'eagle', Aquila: 'eagle', Icthyophaga: 'eagle',
  Terathopius: 'eagle', Buteo: 'buzzard', Parabuteo: 'buzzard', Milvus: 'kite', Haliastur: 'kite', Pandion: 'osprey',
  Falco: 'falcon', Fregata: 'frigate', Morus: 'booby', Sula: 'booby', Pelecanus: 'pelican', Phalacrocorax: 'cormorant',
  Microcarbo: 'cormorant',
  Corvus: 'corvid', Pyrrhocorax: 'corvid', Bubo: 'owl', Stercorarius: 'skua', Calonectris: 'shearwater',
  Phaethon: 'tropicbird', Apus: 'swift', Tachymarptis: 'swift', Hirundo: 'swallow', Merops: 'beeeater', Zenaida: 'dove',
  Psittacula: 'parakeet', Vanellus: 'lapwing', Thalasseus: 'tern', Gymnogyps: 'vulture', Urile: 'cormorant',
  /* what flies at night (hours.js) */
  Tyto: 'owl', Strix: 'owl', Caprimulgus: 'nightjar', Chordeiles: 'nightjar', Pipistrellus: 'bat', Tadarida: 'bat',
  Noctilio: 'bat', Eidolon: 'fruitbat', Pteropus: 'fruitbat'
};
const GENERA = {
  Ciconia: {nl: 0.15, mode: 'soar', gl: 0.95, fg: 0.12},
  Phoeniconaias: {
    bb: 0.1, bd: 0.045, bw: 0.04, nl: 0.28, na: -0.08, nw: 0.016, bk: 0.05, bkw: 0.018, bc: 0.5, bill: 'bent', tl: 0.05,
    lg: 0.3, c0: 0.15, c1: 0.14, c2: 0.04, fing: 0, af: 0.08, hb: 0.2, amp: 0.45, fq: 4
  },
  Cathartes: {
    hold: [0.27, 0.04], rock: 0.12, tl: 0.14, c0: 0.22, c1: 0.23, c2: 0.15, fing: 6, fl: 0.07, hd: 0.025, hl: 0.035
  },
  Gypaetus: {
    c0: 0.2, c1: 0.19, c2: 0.08, fing: 3, fl: 0.04, af: 0.15, hb: 0.32, tl: 0.24, tw: 0.06, tail: 'diamond',
    hold: [0.03, -0.06]
  },
  Aquila: {tail: 'square', tl: 0.15, hold: [0.12, 0.03], nl: 0.04, bk: 0.028},
  Icthyophaga: {tl: 0.1, hold: [0.14, 0.02]},
  Terathopius: {
    tl: 0.04, tw: 0.06, tail: 'square', hold: [0.24, 0.02], rock: 0.15, c0: 0.24, c1: 0.25, c2: 0.12, fing: 4, fl: 0.05,
    af: 0.12, hb: 0.3, nl: 0.03, hd: 0.045
  },
  Parabuteo: {tl: 0.2, tw: 0.07, tail: 'square', hold: [0.04, 0]},
  Haliastur: {tail: 'fan', tl: 0.15},
  Chroicocephalus: {
    bd: 0.042, bw: 0.04, hl: 0.045, hd: 0.032, bk: 0.03, bkw: 0.009, c0: 0.13, c1: 0.115, c2: 0.025, af: 0.33, hb: 0.64,
    ar: 0.42, tl: 0.1, tw: 0.045, hold: [0.1, -0.17], fq: 3.4
  },
  Leucophaeus: {
    bd: 0.042, bw: 0.04, hl: 0.045, hd: 0.032, bk: 0.03, bkw: 0.009, c0: 0.13, c1: 0.115, c2: 0.025, af: 0.33, hb: 0.64,
    ar: 0.42, tl: 0.1, tw: 0.045, hold: [0.1, -0.17], fq: 3.4
  },
  Gygis: {tail: 'fork', tl: 0.12},
  /* a barn owl: slighter, its wings longer and narrower than those of an owl of the woods, its tail short */
  Tyto: {bd: 0.06, bw: 0.06, hl: 0.065, hd: 0.075, c0: 0.22, c1: 0.23, c2: 0.13, tl: 0.09, gl: 0.45},
  Strix: {c0: 0.27, c1: 0.28, c2: 0.17, fing: 5, tl: 0.13, hl: 0.08, hd: 0.08},
  Chordeiles: {tl: 0.15, tail: 'fork', hb: 0.62, c2: 0.025},
  Tadarida: {c0: 0.2, c1: 0.2, hb: 0.5, tl: 0.09},
  Anous: {tail: 'wedge', tl: 0.14, tw: 0.04},
  /* a chough: the wing broadest at the wrist, its tip deeply fingered, a small head with a thin bill; it sails and
     tumbles more than a crow */
  /* the small birds that fly in a cloud. A starling: a stout body, a short square tail, wings broad at the body and
     pointed: a small star. A quelea: short broad wings, a thick bill. A red-winged blackbird: broad wings and a long
     round tail. A snow bunting: long pointed wings, a notched tail */
  Sturnus: {
    bb: 0.13, bf: 0.09, bd: 0.055, bw: 0.05, hl: 0.055, hd: 0.04, bk: 0.045, bkw: 0.012, tl: 0.085, tw: 0.04, ar: 0.4,
    c0: 0.21, c1: 0.17, c2: 0.02, af: 0.1, hb: 0.42, amp: 0.5
  },
  Quelea: {
    bb: 0.13, bf: 0.08, bd: 0.06, bw: 0.055, hl: 0.055, hd: 0.048, bk: 0.026, bkw: 0.022, bill: 'heavy', tl: 0.11,
    tw: 0.04, ar: 0.46, c0: 0.21, c1: 0.21, c2: 0.06, af: 0.06, hb: 0.2, amp: 0.6
  },
  Agelaius: {
    bb: 0.14, bf: 0.08, bd: 0.055, bw: 0.05, hl: 0.055, hd: 0.04, bk: 0.038, bkw: 0.015, tl: 0.2, tw: 0.05, tail: 'fan',
    ar: 0.45, c0: 0.21, c1: 0.2, c2: 0.06, af: 0.07, hb: 0.24, amp: 0.55
  },
  Plectrophenax: {
    bb: 0.13, bf: 0.08, hl: 0.05, hd: 0.04, bk: 0.016, bkw: 0.018, bill: 'heavy', tl: 0.13, tw: 0.045, tail: 'fork',
    c0: 0.19, c1: 0.16, c2: 0.03, af: 0.14, hb: 0.46
  },
  Pyrrhocorax: {
    bk: 0.03, bkw: 0.01, bc: 0.15, bill: 'spear', hl: 0.05, hd: 0.036, nl: 0.035, tl: 0.15, tw: 0.055, c0: 0.2,
    c1: 0.25, c2: 0.15, fing: 6, fl: 0.07, af: 0.07, hb: 0.12, hold: [0.06, -0.02]
  }
};
function makeFrame(def) {
  const genus = def.latin.split(' ')[0],
    kind = KIND[genus] || 'small',
    build = {...BASE, ...BUILD[kind], ...(GENERA[genus] || {}), kind, genus: genus};
  /* what one kind has of its own (a raven's wedge of a tail) */
  if (def.fr) Object.assign(build, def.fr);
  /* the kind's own share of gliding; a bird that soars and has no frame for it sails and beats in turn as it circles */
  if (def.glide !== undefined) {
    build.gl = def.glide;
    if (build.mode === 'row' && def.glide > 0) build.mode = 'flap';
  }
  if (def.form === 'soar' && build.mode === 'row') {
    build.mode = 'flap';
    build.gl = Math.max(build.gl, 0.6);
  }
  if (build.mode === 'row') build.gl = 0;
  build.form = build.form || (def.swirl ? 'swirl' : def.vee ? 'vee' : 'crowd');
  /* how often it beats: a larger bird as the real one does, a small one never more than 3 times a second */
  build.small = !!SMALL[kind];
  build.hz = build.fq / Math.sqrt(def.span);
  if (build.small) build.hz = Math.min(3, build.hz);
  return build;
}
const frame = def => def._f || (def._f = makeFrame(def));
export const flyFrame = frame;

/* WHERE IT IS: a function of the time alone. A flock goes round its loop (path), which bends no tighter than two thirds
   of its width; each bird keeps its place in the flock's shape: lag metres behind the leader along the loop, lat to the
   side of it, up above it. A V: the leader in front, the others in two arms behind it, a second V behind the first when
   there are many; a line: one behind the other, a little to one side; a crowd: loosely, each drifting slowly in its
   place; birds that wheel: the place they wheel about goes slowly round the loop, and each flies its own circle about
   it, no tighter than its pace lets it bank; the small ones (starlings, swallows, swifts, queleas, buntings) at 6 m/s,
   as they did. A bird that soars circles on its own, slowly drifting, higher than the one before it */
const pathPoint = [0, 0];
/* A FLOCK THAT COMES DOWN (g.land, world.js): how far along its way it is at a time. It flies on at its pace, slows
   over the last SLOW seconds before its place, stands there for g.land.stay, and is off again. All of it follows from
   the time alone, so that the eye can reckon with it. Out in stopTimes: 0 how long until it stands (or 0), 1 how long
   since it left, 2 which stop this is, counted from 0 (-1 while none is near), 3 how long it has stood */
const SLOW = 9,
  OFF = 7,
  DOWN = 17,
  CLIMB = 20,
  ramp = u => u * u * u - (u * u * u * u) / 2,
  stopTimes = [1e9, 1e9, -1, 0];
function distanceAt(entry, speed, t) {
  const landing = entry.land;
  if (!landing) return t * speed;
  const period = landing.stay + OFF / 2 + landing.every / speed + SLOW / 2,
    into = t - (landing.at / speed + SLOW / 2),
    stop = Math.max(0, Math.floor((into + (period - landing.stay) / 2) / period)),
    local = into - stop * period,
    stopPoint = landing.at + stop * landing.every;
  stopTimes[0] = local < 0 ? -local : local < landing.stay ? 0 : 1e9;
  stopTimes[1] =
    local > landing.stay ? local - landing.stay : local >= 0 ? 0 : stop > 0 ? local + period - landing.stay : 1e9;
  stopTimes[2] = stop;
  stopTimes[3] = local >= 0 && local < landing.stay ? local : 0;
  if (local < -SLOW) return stop ? stopPoint - speed * (-local - SLOW / 2) : t * speed;
  if (local < 0) return stopPoint - speed * SLOW * ramp(-local / SLOW);
  if (local < landing.stay) return stopPoint;
  const since = local - landing.stay;
  return since < OFF ? stopPoint + speed * OFF * ramp(since / OFF) : stopPoint + speed * (since - OFF / 2);
}
/* where a flock is in that: into stopTimes, for fauna.js */
export function stops(group, def, t) {
  distanceAt(group.g, speed(group, def), t);
  return stopTimes;
}
/* does it come down, or stand, within so many seconds of that time */
export function lands(group, def, t, secs) {
  const pace = speed(group, def);
  for (let later = 0; later <= secs; later += 5) {
    distanceAt(group.g, pace, t + later);
    if (stopTimes[0] < 6) return true;
  }
  return false;
}
/* how much of its height it has at that time, 0 on the ground; each bird a little sooner or later than the next */
const aloftNow = animal =>
  Math.min(
    smooth(0.4 + animal.r, DOWN, stopTimes[0]),
    stopTimes[1] > 1e8 ? 1 : smooth(0.2 + animal.r * 1.2, CLIMB, stopTimes[1])
  );
export const heading = (group, def, t, out = pathPoint) => {
  const entry = group.g,
    bearing = entry.ph + (entry.dir * distanceAt(entry, speed(group, def), t)) / entry.rad;
  path(entry, bearing, out);
  const x = out[0],
    z = out[1];
  path(entry, bearing + entry.dir * 0.01, out);
  return Math.atan2(out[1] - z, out[0] - x);
};
function path(entry, bearing, out) {
  const radius = entry.round
    ? entry.rad
    : entry.rad * (1 + 0.12 * Math.sin(bearing * 2 + entry.r * 6) + 0.05 * Math.cos(bearing * 3 + entry.r * 9));
  out[0] = entry.cx + Math.cos(bearing) * radius;
  out[1] = entry.cz + Math.sin(bearing) * radius;
}
function place(group, def, build, animal, i, t, out) {
  const entry = group.g,
    size = def.span * (animal.s || 1),
    count = group.list.length,
    speed = group.v,
    wheelSpeed = build.small ? Math.min(6, speed) : speed;
  if (def.form === 'soar' && !group.show) {
    /* no circle tighter than it can bank into at its pace (35 degrees) */
    /* it hangs into the wind: on the side of its circle where it flies against the wind it goes slowly over the ground,
       and with the wind behind it fast (by windShare of its pace: the wind against its own speed, a third at the most).
       Its circle is as much wider as its fastest stretch needs */
    const windShare = Math.min(0.33, (0.4 * WIND.v) / Math.max(speed, 1)),
      circle = Math.max(
        16, (speed * speed * (1 + windShare) * (1 + windShare)) / 6.7, entry.rad * (0.4 + 0.6 * animal.r)
      ),
      direction = animal.male ? 1 : -1,
      angleBase = animal.ph + (direction * t * speed) / circle,
      angle = angleBase + windShare * Math.sin(angleBase - WIND.az + (direction * Math.PI) / 2);
    out[0] = entry.cx + (animal.r2 - 0.5) * 50 + Math.sin(t * 0.008 + animal.ph) * 15 + Math.cos(angle) * circle;
    out[2] = entry.cz + (animal.seed - 0.5) * 50 + Math.cos(t * 0.011 + animal.ph) * 15 + Math.sin(angle) * circle;
    out[1] = group.y + i * 5 + Math.sin(t * 0.07 + animal.ph) * 4;
    return;
  }
  let lag = 0,
    lateral = 0,
    rise = 0;
  const form = build.form;
  if (form === 'vee') {
    const inV = i % 13,
      vRow = Math.floor(i / 13),
      rank = Math.ceil(inV / 2),
      side = inV % 2 ? 1 : -1;
    lag = rank * size * 1.5 + vRow * size * 10 + Math.sin(t * 0.11 + animal.ph * 2) * size * 0.25;
    lateral =
      side * rank * size * 1.1 + (vRow % 2 ? 1 : -1) * vRow * size * 3 + Math.sin(t * 0.13 + animal.ph) * size * 0.2;
    rise = Math.sin(t * 0.2 + animal.ph) * size * 0.25 + vRow * size * 0.6;
  } else if (form === 'line') {
    const side = entry.r < 0.5 ? 1 : -1;
    lag = i * size * 1.3 + Math.sin(t * 0.1 + animal.ph * 2) * size * 0.2;
    lateral = side * i * size * 0.4 + Math.sin(t * 0.12 + animal.ph) * size * 0.15;
    rise = Math.sin(t * 0.17 + animal.ph) * size * 0.15;
  } else if (form === 'swirl') {
    /* the middle of the cloud goes slowly round the loop; each bird circles it at its pace, in a circle it can bank
       into at that pace (some 35 degrees at the tightest). The small ones (wheelSpeed) wheel at 6 m/s as they did, not
       at the 10 to 12 they fly: a bird 40 cm wide can be shown large only from within 38 m, and at 11 m/s it is gone
       from there in three seconds, so no eye that keeps its limits could look at one (visit.js; tried on 2026-12-16, as
       one cloud too: the names lost their link) */
    const bearing = entry.ph + (entry.dir * t * speed * 0.2) / entry.rad;
    if (group.show === 1) {
      out[0] = entry.cx;
      out[2] = entry.cz;
    } else {
      path(entry, bearing, pathPoint);
      out[0] = pathPoint[0];
      out[2] = pathPoint[1];
    }
    if (count > 1 || !group.show) {
      const baseRadius = Math.max(18, (wheelSpeed * wheelSpeed) / 6.7) * (1 + 1.45 * animal.r),
        circle = baseRadius * (1 + 0.1 * Math.sin(t * 0.05 + animal.ph)),
        direction = animal.male ? 1 : -1,
        angle = animal.ph + (direction * t * wheelSpeed) / baseRadius;
      out[0] += Math.cos(angle) * circle;
      out[2] += Math.sin(angle) * circle;
      out[1] = group.y + (animal.r2 - 0.5) * 16 + Math.sin(t * 0.25 + animal.ph) * 2.5;
    } else out[1] = group.y;
    return;
  } else if (count > 1) {
    lag = (animal.r - 0.5) * count * size * 0.9 + Math.sin(t * 0.07 + animal.ph) * size * 1.5;
    lateral = (animal.r2 - 0.5) * Math.sqrt(count) * size * 3 + Math.sin(t * 0.21 + animal.ph) * size;
    rise = (animal.seed - 0.5) * Math.sqrt(count) * size * 1.2 + Math.sin(t * 0.3 + animal.ph * 3) * size * 0.6;
  }
  /* the line-up holding still (parade): the leader where it was put, the others in their places behind it */
  if (group.show === 1) {
    const showFacing = entry.h || 0,
      cosFacing = Math.cos(showFacing),
      sinFacing = Math.sin(showFacing);
    out[0] = entry.cx - cosFacing * lag - sinFacing * lateral;
    out[2] = entry.cz - sinFacing * lag + cosFacing * lateral;
    out[1] = group.y + rise;
    return;
  }
  const coming = entry.land && !group.show,
    distance = coming ? distanceAt(entry, speed, t) : t * speed,
    aloft = coming ? aloftNow(animal) : 1,
    bearing = entry.ph + (entry.dir * (distance - lag)) / entry.rad;
  if (coming && stopTimes[0] === 0 && stopTimes[1] === 0) rise = 0;
  path(entry, bearing, pathPoint);
  const x = pathPoint[0],
    z = pathPoint[1];
  path(entry, bearing + entry.dir * 0.01, pathPoint);
  const facing = Math.atan2(pathPoint[1] - z, pathPoint[0] - x);
  out[0] = x - Math.sin(facing) * lateral;
  out[2] = z + Math.cos(facing) * lateral;
  out[1] = group.y + rise;
  /* coming down or going up: between its height and the ground under it; and from where it had walked to, back to its
     place in the V */
  if (coming) {
    if (animal.ox && stopTimes[1] < 14) {
      const leave = 1 - smooth(0, 14, stopTimes[1]);
      out[0] += animal.ox * leave;
      out[2] += animal.oz * leave;
    }
    if (aloft < 1) {
      const groundY = Math.max(heightAt(out[0], out[2]), 0) + size * 0.14;
      out[1] = lerp(groundY, out[1], aloft);
    }
  }
}

/* each bird of the group, where it is at this time, which way it heads, how fast, how it climbs and banks; and how its
   wings go: the beat (cl, in beats) and how far it beats (am, 0: held still, gliding). From three places a tenth of a
   second apart */
const P0 = [0, 0, 0],
  P1 = [0, 0, 0],
  P2 = [0, 0, 0],
  EPS = 0.1;
const speed = (group, def) => (group.v = group.g.v || flightPace(def));
/* where the flock's loop has its leader at this time (the middle of a cloud that wheels), for the height of the ground
   under it */
export function lead(group, def, time, out) {
  const entry = group.g,
    pace = speed(group, def) * (def.swirl ? 0.2 : 1);
  path(entry, entry.ph + (entry.dir * (group.show ? time * pace : distanceAt(entry, pace, time))) / entry.rad, out);
  return out;
}
/* where bird i of the group will be at a time to come, with the flock at height y: for the eye, which goes to where it
   will pass (visit.js) */
export function birdAt(group, def, i, time, y, out) {
  const oldY = group.y;
  speed(group, def);
  group.y = y;
  place(group, def, frame(def), group.list[i], i, time, out);
  group.y = oldY;
  return out;
}
export function fly(group, def, time) {
  const build = frame(def),
    entry = group.g,
    coming = entry.land && !group.show;
  speed(group, def);
  let groupHeading = 0,
    untilStand = 0,
    sinceOff = 1e9;
  if (coming) {
    groupHeading = heading(group, def, time);
    untilStand = stopTimes[0];
    sinceOff = stopTimes[1];
  }
  for (let i = 0; i < group.list.length; i++) {
    const animal = group.list[i];
    place(group, def, build, animal, i, time - EPS, P0);
    place(group, def, build, animal, i, time, P1);
    place(group, def, build, animal, i, time + EPS, P2);
    animal.x = P1[0];
    animal.y = P1[1];
    animal.z = P1[2];
    const vx = (P2[0] - P0[0]) / (2 * EPS),
      vy = (P2[1] - P0[1]) / (2 * EPS),
      vz = (P2[2] - P0[2]) / (2 * EPS),
      accelX = (P2[0] - 2 * P1[0] + P0[0]) / (EPS * EPS),
      accelZ = (P2[2] - 2 * P1[2] + P0[2]) / (EPS * EPS),
      flatSpeed = Math.hypot(vx, vz);
    if (coming && flatSpeed < 5) {
      const moveHeading = flatSpeed > 0.05 ? Math.atan2(vz, vx) : groupHeading,
        share = smooth(1, 5, flatSpeed);
      animal.h =
        groupHeading + Math.atan2(Math.sin(moveHeading - groupHeading), Math.cos(moveHeading - groupHeading)) * share;
      animal.w = flatSpeed > 0.3 ? ((vx * accelZ - vz * accelX) / (flatSpeed * flatSpeed)) * share : 0;
    } else if (flatSpeed > 0.3) {
      animal.h = Math.atan2(vz, vx);
      animal.w = (vx * accelZ - vz * accelX) / (flatSpeed * flatSpeed);
    } else {
      animal.h = entry.h || 0;
      animal.w = 0;
    }
    animal.v = flatSpeed;
    animal.pitch = clamp(Math.atan2(vy, Math.max(flatSpeed, 1)), -0.3, 0.3);
    /* it banks into its turn as much as the turn needs, and a turkey vulture or a bateleur rocks as it sails */
    animal.ro =
      clamp(Math.atan((flatSpeed * animal.w) / 9.8), -0.6, 0.6) +
      build.rock * (Math.sin(time * 0.5 + animal.ph * 3) + 0.5 * Math.sin(time * 1.3 + animal.ph * 5));
    /* the beat. In a line each bird beats and glides when the one before it did */
    const beatTime = build.form === 'line' ? time - (i * 1.3 * def.span) / Math.max(group.v, 1) : time;
    animal.cycle = beatTime * build.hz + animal.ph;
    animal.am =
      build.mode === 'row' || build.gl <= 0
        ? 1
        : build.gl >= 1
          ? 0
          : smooth(-0.15, 0.15, Math.sin(beatTime * build.fg + animal.ph * 5) - (2 * build.gl - 1));
    /* down on held wings, and at the last it stands up on its tail and beats against its own fall */
    if (coming && untilStand < DOWN) {
      animal.am *= 1 - 0.9 * smooth(DOWN, DOWN - 3, untilStand) * smooth(2.2, 4, untilStand);
      animal.pitch += 0.55 * smooth(3.4, 1.2, untilStand) * smooth(-0.1, 0.6, untilStand);
    } else if (coming && sinceOff < CLIMB) animal.pitch += 0.2 * smooth(0, 1, sinceOff) * smooth(6, 2, sinceOff);
  }
}

/* THE PAINT. A stroke through three points, each given along the bird, up from it and to its right, in metres; lift
   brings it toward the eye by that share of the bird's span, so that what lies on the body is painted over it. layOn()
   makes the last stroke lie flat in the plane its normal gives, tilted a little toward the eye so that edge-on it is a
   thin line and never nothing */
let strokes = null,
  bodyStrokes = null,
  flatStrokes = null,
  strokeOpacity = 1,
  strokeBirth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0;
const ahead = [1, 0, 0],
  upward = [0, 1, 0],
  rightward = [0, 0, 1],
  toEye = [0, 0, 1],
  normal = [0, 0, 0];
function basis(heading, pitch, roll) {
  const cosHeading = Math.cos(heading),
    sinHeading = Math.sin(heading),
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    cosRoll = Math.cos(roll),
    sinRoll = Math.sin(roll),
    u0 = -cosHeading * sinPitch,
    u1 = cosPitch,
    u2 = -sinHeading * sinPitch,
    r0 = -sinHeading,
    r2 = cosHeading;
  ahead[0] = cosHeading * cosPitch;
  ahead[1] = sinPitch;
  ahead[2] = sinHeading * cosPitch;
  rightward[0] = r0 * cosRoll - u0 * sinRoll;
  rightward[1] = -u1 * sinRoll;
  rightward[2] = r2 * cosRoll - u2 * sinRoll;
  upward[0] = u0 * cosRoll + r0 * sinRoll;
  upward[1] = u1 * cosRoll;
  upward[2] = u2 * cosRoll + r2 * sinRoll;
}
function stroke(f0, u0, s0, f1, u1, s1, f2, u2, s2, width, c1, c2, shape, dry, lift, opacity) {
  const index = strokeIndex++;
  if (opacity <= 0.004) return -1;
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  return put(
    strokes, originX + ahead[0] * f0 + upward[0] * u0 + rightward[0] * s0 + liftX,
    originY + ahead[1] * f0 + upward[1] * u0 + rightward[1] * s0 + liftY,
    originZ + ahead[2] * f0 + upward[2] * u0 + rightward[2] * s0 + liftZ,
    originX + ahead[0] * f1 + upward[0] * u1 + rightward[0] * s1 + liftX,
    originY + ahead[1] * f1 + upward[1] * u1 + rightward[1] * s1 + liftY,
    originZ + ahead[2] * f1 + upward[2] * u1 + rightward[2] * s1 + liftZ,
    originX + ahead[0] * f2 + upward[0] * u2 + rightward[0] * s2 + liftX,
    originY + ahead[1] * f2 + upward[1] * u2 + rightward[1] * s2 + liftY,
    originZ + ahead[2] * f2 + upward[2] * u2 + rightward[2] * s2 + liftZ, width, c1, c2, shape, strokeBirth, dry,
    strokeOpacity * opacity, (strokeSeed + index * 0.0731) % 1
  );
}
/* the same through three points given as arrays */
const strokeThrough = (p, middle, q, width, c1, c2, shape, dry, lift, opacity) =>
  stroke(p[0], p[1], p[2], middle[0], middle[1], middle[2], q[0], q[1], q[2], width, c1, c2, shape, dry, lift, opacity);
/* a normal given along, up and right, in the world (into normal), and how far it faces the eye */
function setNormal(alongPart, upPart, sidePart) {
  normal[0] = ahead[0] * alongPart + upward[0] * upPart + rightward[0] * sidePart;
  normal[1] = ahead[1] * alongPart + upward[1] * upPart + rightward[1] * sidePart;
  normal[2] = ahead[2] * alongPart + upward[2] * upPart + rightward[2] * sidePart;
  return normal[0] * toEye[0] + normal[1] * toEye[1] + normal[2] * toEye[2];
}
const tiltedNormal = [0, 0, 0];
function layOn(index, direction, tilt = 0.22) {
  if (index < 0) return;
  const facing = setNormal(direction[0], direction[1], direction[2]),
    lean = facing < 0 ? -tilt : tilt;
  tiltedNormal[0] = normal[0] + toEye[0] * lean;
  tiltedNormal[1] = normal[1] + toEye[1] * lean;
  tiltedNormal[2] = normal[2] + toEye[2] * lean;
  const length = Math.hypot(tiltedNormal[0], tiltedNormal[1], tiltedNormal[2]);
  tiltedNormal[0] /= length;
  tiltedNormal[1] /= length;
  tiltedNormal[2] /= length;
  lie(strokes, index, tiltedNormal);
}
/* dim: what a bird keeps of the light it has, where it is painted against the bright sky (animal.dim, skeins.js; 1: all) */
let dim = 1;
const shade = (albedo, light, scale = 1) =>
  capped([
    albedo[0] * light[0] * scale * dim, albedo[1] * light[1] * scale * dim, albedo[2] * light[2] * scale * dim
  ]);
const lightNormal = [0, 0, 0];
/* the light on a surface that faces along, up and right (in the air, always in the sun) */
function lightAt(alongPart, upPart, sidePart) {
  setNormal(alongPart, upPart, sidePart);
  lightNormal[0] = normal[0];
  lightNormal[1] = normal[1];
  lightNormal[2] = normal[2];
  return lit(FULL_LIGHT, lightNormal, 1, originY);
}
/* how large it stands on the picture, by its span: levelBody the masses, levelFins what shows from some 16 px,
   levelDetail from 40 px */
let levelBody = 0,
  levelFins = 0,
  levelDetail = 0;
function setLevels(size, distance) {
  const screenShare = ((size / distance) * 0.4663) / Math.tan((cam.fov * PI) / 360);
  levelBody = smooth(0.008, 0.013, screenShare);
  levelFins = smooth(0.02, 0.036, screenShare);
  levelDetail = smooth(0.05, 0.09, screenShare);
}

/* THE PLUMAGE, from nature.js: col the back and the upper wing, under the belly and the lining of the wing below, fore
   the upper wing along its front edge (a greylag's pale forewing), flight the long feathers of the wing (above, and
   below unless flightu says), tip the tips of the long feathers of the hand, head and tailc (or pale for both: an
   eagle's), bill, legc, carpal (a dark patch at the wrist below) */
function plumage(def) {
  if (def._fp) return def._fp;
  const colour = def.col,
    under = def.under || colour,
    flight = def.flight || times(colour, 0.85);
  return (def._fp = {
    cov: colour, fore: def.fore || colour, und: under, fl: flight,
    flu: def.flightu || def.flight || mix3(colour, under, 0.5), hand: def.flight || colour,
    handu: def.flightu || def.flight || mix3(colour, under, 0.5), tip: def.tip || null,
    hd: def.head || def.pale || colour, tl: def.tailc || def.pale || colour,
    tlu: def.tailc || def.pale || mix3(colour, under, 0.4), bill: def.bill || [0.16, 0.14, 0.13],
    leg: def.legc || [0.2, 0.17, 0.15], carpal: def.carpal || null, face: def.face || null
  });
}

/* the wing's beat: beatAt is 1 at the top and -1 at the bottom, down in the share downShare of the beat and up in
   the rest; upShareAt how far into the way up */
const beatAt = (phase, downShare) => {
  phase -= Math.floor(phase);
  return phase < downShare
    ? Math.cos((PI * phase) / downShare)
    : -Math.cos((PI * (phase - downShare)) / (1 - downShare));
};
const upShareAt = (phase, downShare) => {
  phase -= Math.floor(phase);
  return phase < downShare ? 0 : Math.sin((PI * (phase - downShare)) / (1 - downShare));
};
/* a wing, its joints along, up and right in metres: the shoulder (shoulder), the wrist (wrist), the tip (wingTip); its
   broadness there (broad); the line back across the arm and the hand (armBack, handBack), and their normals, up
   (armNormal, handNormal) */
const shoulder = [0, 0, 0],
  wrist = [0, 0, 0],
  wingTip = [0, 0, 0],
  armBack = [0, 0, 0],
  handBack = [0, 0, 0],
  armNormal = [0, 0, 0],
  handNormal = [0, 0, 0],
  armDirection = [0, 0, 0],
  handDirection = [0, 0, 0];
function chord(direction, backLine, upNormal) {
  backLine[0] = direction[0] * direction[0] - 1;
  backLine[1] = direction[0] * direction[1];
  backLine[2] = direction[0] * direction[2];
  let length = Math.hypot(backLine[0], backLine[1], backLine[2]) || 1;
  backLine[0] /= length;
  backLine[1] /= length;
  backLine[2] /= length;
  upNormal[0] = direction[1] * backLine[2] - direction[2] * backLine[1];
  upNormal[1] = direction[2] * backLine[0] - direction[0] * backLine[2];
  upNormal[2] = direction[0] * backLine[1] - direction[1] * backLine[0];
  length = Math.hypot(upNormal[0], upNormal[1], upNormal[2]) || 1;
  if (upNormal[1] < 0) length = -length;
  upNormal[0] /= length;
  upNormal[1] /= length;
  upNormal[2] /= length;
}
function wing(build, size, sign, beat, amount, damp) {
  const downShare = build.down,
    strength = amount * damp,
    armRaise = lerp(build.hold[0], build.mid + build.amp * beatAt(beat, downShare), strength),
    handRaise = lerp(build.hold[1], build.hamp * beatAt(beat - build.lag, downShare) - 0.04, strength),
    foldAmount = strength * build.fold * upShareAt(beat - build.lag * 0.5, downShare);
  const armForward = build.af + foldAmount * 0.25,
    handSweep = build.hb + foldAmount * 0.9,
    handTotal = armRaise + handRaise,
    half = (0.5 - build.rw) * size,
    armLength = half * build.ar,
    handLength = half * (1 - build.ar);
  shoulder[0] = 0;
  shoulder[1] = build.bd * size * 0.35;
  shoulder[2] = sign * build.rw * size;
  armDirection[0] = Math.sin(armForward) * Math.cos(armRaise);
  armDirection[1] = Math.sin(armRaise);
  armDirection[2] = sign * Math.cos(armForward) * Math.cos(armRaise);
  wrist[0] = shoulder[0] + armDirection[0] * armLength;
  wrist[1] = shoulder[1] + armDirection[1] * armLength;
  wrist[2] = shoulder[2] + armDirection[2] * armLength;
  handDirection[0] = -Math.sin(handSweep) * Math.cos(handTotal);
  handDirection[1] = Math.sin(handTotal);
  handDirection[2] = sign * Math.cos(handSweep) * Math.cos(handTotal);
  wingTip[0] = wrist[0] + handDirection[0] * handLength;
  wingTip[1] = wrist[1] + handDirection[1] * handLength;
  wingTip[2] = wrist[2] + handDirection[2] * handLength;
  chord(armDirection, armBack, armNormal);
  chord(handDirection, handBack, handNormal);
  return armLength;
}
/* a place on the wing: at joint J, q of its broadness broad back from the leading edge along the line c (into out) */
const wingPoint = (joint, backLine, broad, share, out) => {
  const back = broad * (share - 0.1);
  out[0] = joint[0] + backLine[0] * back;
  out[1] = joint[1] + backLine[1] * back;
  out[2] = joint[2] + backLine[2] * back;
  return out;
};
const spot0 = [0, 0, 0],
  spot1 = [0, 0, 0],
  spot2 = [0, 0, 0],
  spot3 = [0, 0, 0];
const midPoint = (p, q, out, share = 0.5) => {
  out[0] = lerp(p[0], q[0], share);
  out[1] = lerp(p[1], q[1], share);
  out[2] = lerp(p[2], q[2], share);
  return out;
};

export function flier(layer, flatLayer, opacity, birth, animal, def, time) {
  const build = frame(def),
    size = def.span * (animal.s || 1),
    colours = plumage(def);
  bodyStrokes = strokes = layer;
  flatStrokes = flatLayer;
  strokeOpacity = opacity;
  strokeBirth = birth;
  strokeSeed = animal.seed;
  strokeIndex = 0;
  dim = animal.dim || 1;
  originX = animal.x;
  originY = animal.y;
  originZ = animal.z;
  basis(animal.h, animal.pitch || 0, animal.ro || 0);
  const vx = cam.x - animal.x,
    vy = cam.y - animal.y,
    vz = cam.z - animal.z,
    distance = Math.hypot(vx, vy, vz) || 1;
  toEye[0] = vx / distance;
  toEye[1] = vy / distance;
  toEye[2] = vz / distance;
  toEyeX = toEye[0] * size;
  toEyeY = toEye[1] * size;
  toEyeZ = toEye[2] * size;
  setLevels(size, distance);
  const facingUp = setNormal(0, 1, 0),
    facingRight = setNormal(0, 0, 1),
    facingAhead = setNormal(1, 0, 0),
    upSeen = Math.abs(facingUp),
    aheadSeen = Math.abs(facingAhead),
    above = facingUp > 0,
    side = facingRight < 0 ? -1 : 1;
  const topLight = lightAt(0, 1, 0),
    bellyLight = lightAt(0, -1, 0),
    sideLight = lightAt(0, 0.2, side),
    bellySideLight = mix3(bellyLight, sideLight, 0.6);
  /* far off, small birds beat their wings less far, or they would sparkle; a large one beats as far as it does */
  const damp = build.small ? lerp(0.45, 1, levelBody) : 1;
  /* THE BODY: along it, as deep as it is from the side and as wide as it is from below or above; head-on, across. The
     far mark of a bird is this and its two wings, and runs from the tail to the bill so that its length is there; near
     by its parts take over */
  const backLength = build.bb * size,
    frontLength = build.bf * size,
    halfDepth = build.bd * size,
    halfWidth = build.bw * size,
    tailLength = build.tl * size;
  const sideColour = mix3(shade(colours.cov, sideLight), shade(colours.und, bellySideLight), 0.5),
    bodyColour = mix3(
      sideColour, above ? shade(colours.cov, topLight) : shade(colours.und, bellySideLight), smooth(0.2, 0.8, upSeen)
    ),
    headColour = mix3(
      shade(colours.hd, sideLight), above ? shade(colours.hd, topLight) : shade(colours.hd, bellySideLight),
      upSeen * 0.6
    );
  const tailSeen = 1 - smooth(0.8, 0.97, aheadSeen);
  /* the neck and head: stretched out on the line of the body, or drawn in on the shoulders */
  let neckX, neckY, headX, headY, headAngle;
  if (build.tuck) {
    neckX = frontLength + build.nl * size * 0.25;
    neckY = halfDepth * 0.9;
    headX = neckX + build.hl * size * 0.3;
    headY = neckY;
    headAngle = -0.05;
  } else {
    neckX = frontLength * 0.85 + Math.cos(build.na) * build.nl * size;
    neckY = halfDepth * 0.15 + Math.sin(build.na) * build.nl * size;
    headX = neckX + build.hl * size * 0.55;
    headY = neckY + Math.sin(build.na) * build.hl * size * 0.4;
    headAngle = build.na * 0.5;
  }
  const headLength = build.hl * size,
    headDepth = build.hd * size,
    billLength = build.bk * size,
    billAngle = headAngle - build.bc * 0.5,
    billX = headX + headLength * 0.45,
    billY = headY - headDepth * 0.1,
    tipX = billX + Math.cos(billAngle) * billLength,
    tipY = billY + Math.sin(billAngle) * billLength;
  const farShare = 1 - levelFins;
  strokeIndex = 0;
  stroke(
    -backLength - tailLength * 0.5, 0, 0, (frontLength - backLength) * 0.3, halfDepth * 0.15, 0,
    build.tuck ? tipX : headX + headLength * 0.4, build.tuck ? tipY : headY, 0,
    lerp(halfDepth * 2, halfWidth * 2, upSeen) * 0.95, bodyColour, headColour, 2, 0.3, 0.028,
    tailSeen * Math.max(farShare, 0.02)
  );
  /* THE WINGS, the far one first: each from the shoulder to the wrist and on to the tip, bent there. They lie flat: in
     a layer of their own, with no round body to the strokes */
  strokes = flatStrokes;
  for (let k = 0; k < 2; k++) {
    const wingSign = k ? side : -side;
    const armLength = wing(build, size, wingSign, animal.cycle, animal.am, damp);
    const broadBody = build.c0 * size,
      broadWrist = build.c1 * size,
      broadTip = build.c2 * size;
    /* which side of it faces the eye, and the light on it */
    const wingFacing = setNormal(armNormal[0], armNormal[1], armNormal[2]),
      wingLight =
        wingFacing >= 0
          ? lit(FULL_LIGHT, [normal[0], normal[1], normal[2]], 1, originY)
          : mix3(lit(FULL_LIGHT, [-normal[0], -normal[1], -normal[2]], 1, originY), sideLight, 0.6),
      upperShown = wingFacing >= 0,
      wingDim = k ? 1 : 0.86;
    /* a bat's wing is one skin (build.ears: a bat) */
    const foreColour = shade(build.ears ? colours.fl : upperShown ? colours.fore : colours.und, wingLight, wingDim),
      flightColour = shade(upperShown ? colours.fl : colours.flu, wingLight, wingDim),
      handColour = shade(upperShown ? colours.hand : colours.handu, wingLight, wingDim),
      tipColour = colours.tip ? shade(colours.tip, wingLight, wingDim) : handColour,
      wingColour = mix3(foreColour, flightColour, 0.4);
    const wingLift = k ? 0.012 : 0;
    /* far: the wing as one mark */
    strokeIndex = 2 + k * 20;
    {
      wingPoint(shoulder, armBack, broadBody, 0.4, spot0);
      wingPoint(wrist, armBack, broadWrist, 0.42, spot1);
      wingPoint(wingTip, handBack, broadTip, 0.3, spot2);
      const index = strokeThrough(
        spot0, spot1, spot2, (broadBody + broadWrist) * 0.42, wingColour, colours.tip ? tipColour : wingColour, 1, 0.25,
        wingLift, Math.max(farShare, 0.02)
      );
      layOn(index, armNormal, animal.tilt);
    }
    if (levelBody <= 0) continue;
    /* the arm: its long feathers from the body out to a little past the wrist, and over their front half the coverts
       (the lining below). A broad wing is painted in bands along it, side by side, so that no stroke is wider than half
       its length. The bands are as broad at the wrist as at the body (they were flicks that ended in a point there: a
       wing pinched in two at the wrist, seen wherever the bird is too small for its long feathers) */
    const overlap = armLength * 0.07,
      rootOffset = build.rw * size,
      armBroad = (broadBody + broadWrist) * 0.5;
    {
      const bands = Math.min(3, Math.ceil(armBroad / (armLength * 0.6)));
      for (let j = 0; j < bands; j++) {
        const broadShare = (j + 0.5) / bands;
        strokeIndex = 3 + k * 20 + j;
        wingPoint(shoulder, armBack, broadBody, broadShare, spot0);
        spot0[0] -= armDirection[0] * rootOffset;
        spot0[1] -= armDirection[1] * rootOffset;
        spot0[2] -= armDirection[2] * rootOffset;
        wingPoint(wrist, armBack, broadWrist, broadShare, spot2);
        spot2[0] += armDirection[0] * overlap;
        spot2[1] += armDirection[1] * overlap;
        spot2[2] += armDirection[2] * overlap;
        midPoint(spot0, spot2, spot1);
        const index = strokeThrough(
          spot0, spot1, spot2, (armBroad / bands) * 1.3, flightColour, times(flightColour, 0.96), 0, 0.2, wingLift,
          levelBody
        );
        layOn(index, armNormal);
      }
      const foreBands = Math.min(2, Math.ceil((armBroad * 0.45) / (armLength * 0.6)));
      for (let j = 0; j < foreBands; j++) {
        const broadShare = 0.06 + (0.4 * (j + 0.5)) / foreBands;
        strokeIndex = 6 + k * 20 + j;
        wingPoint(shoulder, armBack, broadBody, broadShare, spot0);
        wingPoint(wrist, armBack, broadWrist, broadShare, spot2);
        spot2[0] += armDirection[0] * overlap * 0.5;
        spot2[1] += armDirection[1] * overlap * 0.5;
        spot2[2] += armDirection[2] * overlap * 0.5;
        midPoint(spot0, spot2, spot1);
        const index = strokeThrough(
          spot0, spot1, spot2, ((armBroad * 0.46) / foreBands) * 1.25, foreColour, times(foreColour, 1.04),
          foreBands > 1 ? 0 : 1, 0.2, wingLift + 0.008, levelBody
        );
        layOn(index, armNormal);
      }
    }
    /* the hand: pointed; or blunt with its long feathers spread like fingers at the end, in bands where it is broad; or
       round (a lapwing's, a quelea's): one round dab */
    const fingers = build.fing,
      blunt = fingers > 0 || build.c2 > 0.06,
      handEnd = fingers > 0 ? 0.72 : 1,
      handLength = Math.hypot(wingTip[0] - wrist[0], wingTip[1] - wrist[1], wingTip[2] - wrist[2]),
      handBroad = lerp(broadWrist, broadTip, handEnd * 0.5);
    {
      const round = blunt && !fingers,
        handBands = blunt && fingers > 0 ? Math.min(3, Math.ceil(handBroad / (handLength * handEnd * 0.6))) : 1,
        tipped = colours.tip && !fingers;
      midPoint(wrist, wingTip, spot3, handEnd);
      const endBroad = lerp(broadWrist, broadTip, handEnd);
      for (let j = 0; j < handBands; j++) {
        const broadShare = handBands > 1 ? (j + 0.5) / handBands : 0.45;
        strokeIndex = 8 + k * 20 + j;
        wingPoint(wrist, handBack, broadWrist, broadShare, spot0);
        spot0[0] -= handDirection[0] * overlap * 1.5;
        spot0[1] -= handDirection[1] * overlap * 1.5;
        spot0[2] -= handDirection[2] * overlap * 1.5;
        wingPoint(spot3, handBack, endBroad, handBands > 1 ? broadShare : 0.4, spot2);
        midPoint(spot0, spot2, spot1);
        const index = strokeThrough(
          spot0, spot1, spot2,
          handBands > 1 ? (handBroad / handBands) * 1.35 : round ? (broadWrist + broadTip) * 0.56 : broadWrist * 1.02,
          handColour, tipped ? mix3(handColour, tipColour, 0.3) : handColour, round ? 3 : 1, 0.2, wingLift + 0.002,
          levelBody
        );
        layOn(index, handNormal);
      }
    }
    /* NEAR BY: the long feathers, each from the middle of the wing back to its own tip, side by side along the arm and
       the hand. Each is a flat stroke as broad as one and a half of the step to the next, so that they overlap and the
       back edge of the wing is one line, a little scalloped (they were flicks, each ending in a point: a row of teeth);
       those of the hand fan out a little toward the tip. Not on the small birds: their wing is its bands alone, a clean
       outline */
    if (levelFins > 0 && !build.small) {
      const featherRow = (J0, J1, backLine, direction, broadA, broadB, from, to, colour, lift, fan) => {
        const length = Math.hypot(J1[0] - J0[0], J1[1] - J0[1], J1[2] - J0[2]),
          width = (broadA + broadB) * 0.5 * 0.3,
          count = Math.min(7, Math.max(2, Math.ceil(length / (width * 0.8))));
        for (let j = 0; j < count; j++) {
          const t = from + ((to - from) * (j + 0.5)) / count,
            broad = lerp(broadA, broadB, t),
            fanOffset = fan * t;
          midPoint(J0, J1, spot3, t);
          const dirX = backLine[0] + direction[0] * fanOffset,
            dirY = backLine[1] + direction[1] * fanOffset,
            dirZ = backLine[2] + direction[2] * fanOffset,
            dirLength = Math.hypot(dirX, dirY, dirZ);
          wingPoint(spot3, backLine, broad, 0.42, spot0);
          spot2[0] = spot0[0] + (dirX / dirLength) * broad * 0.62;
          spot2[1] = spot0[1] + (dirY / dirLength) * broad * 0.62;
          spot2[2] = spot0[2] + (dirZ / dirLength) * broad * 0.62;
          midPoint(spot0, spot2, spot1);
          const index = strokeThrough(
            spot0, spot1, spot2, Math.max((length / count) * 1.55, Math.min(width, broad * 0.4) * 1.2),
            j % 2 ? colour : times(colour, 0.95), times(colour, 0.92), 0, 0.2, lift, levelFins
          );
          layOn(index, backLine === armBack ? armNormal : handNormal);
        }
      };
      strokeIndex = 100 + k * 20;
      spot0[0] = wrist[0] + armDirection[0] * overlap;
      spot0[1] = wrist[1] + armDirection[1] * overlap;
      spot0[2] = wrist[2] + armDirection[2] * overlap;
      const wristPoint = [spot0[0], spot0[1], spot0[2]];
      featherRow(
        shoulder, wristPoint, armBack, armDirection, broadBody, broadWrist, 0.1, 1, flightColour, wingLift + 0.004, 0
      );
      const tipPoint =
        fingers > 0 ? midPoint(wrist, wingTip, [0, 0, 0], handEnd) : [wingTip[0], wingTip[1], wingTip[2]];
      featherRow(
        wrist, tipPoint, handBack, handDirection, broadWrist,
        fingers > 0 ? lerp(broadWrist, broadTip, handEnd) : broadTip * 0.5, 0, fingers > 0 ? 1 : 0.92, handColour,
        wingLift + 0.005, 0.35
      );
    }
    /* the dark tips of the long feathers (a gull's, a snow goose's) */
    if (colours.tip && !fingers) {
      strokeIndex = 11 + k * 20;
      midPoint(wrist, wingTip, spot3, 0.55);
      wingPoint(spot3, handBack, lerp(broadWrist, broadTip, 0.55), 0.45, spot0);
      wingPoint(wingTip, handBack, broadTip, 0.4, spot2);
      midPoint(spot0, spot2, spot1);
      const i = strokeThrough(
        spot0, spot1, spot2, lerp(broadWrist, broadTip, 0.6) * 0.95, tipColour, tipColour, 1, 0.3, wingLift + 0.009,
        levelBody
      );
      layOn(i, handNormal);
    }
    /* the fingers */
    if (fingers > 0) {
      const base = midPoint(wrist, wingTip, spot3, handEnd),
        broadBase = lerp(broadWrist, broadTip, handEnd),
        fingerBase = build.fl * size + (1 - handEnd) * (armLength / build.ar) * (1 - build.ar) * 0.6;
      for (let j = 0; j < fingers; j++) {
        const broadShare = fingers > 1 ? j / (fingers - 1) : 0.5,
          angle = -0.12 + broadShare * 0.6,
          cosAngle = Math.cos(angle),
          sinAngle = Math.sin(angle),
          dx = handDirection[0] * cosAngle + handBack[0] * sinAngle,
          dy = handDirection[1] * cosAngle + handBack[1] * sinAngle,
          dz = handDirection[2] * cosAngle + handBack[2] * sinAngle,
          fingerLength = fingerBase * (0.75 + 0.35 * Math.sin(PI * (0.25 + 0.6 * (1 - broadShare))));
        wingPoint(base, handBack, broadBase, 0.1 + 0.8 * broadShare, spot0);
        spot0[0] -= dx * fingerLength * 0.4;
        spot0[1] -= dy * fingerLength * 0.4;
        spot0[2] -= dz * fingerLength * 0.4;
        /* the finger bends up a little at its end as the air lifts it. Each is painted from its rounded tip in to where
           the hand hides it */
        const bend = fingerLength * 0.08 * (1 - animal.am);
        spot2[0] = spot0[0] + dx * fingerLength * 1.4 + handNormal[0] * bend;
        spot2[1] = spot0[1] + dy * fingerLength * 1.4 + handNormal[1] * bend;
        spot2[2] = spot0[2] + dz * fingerLength * 1.4 + handNormal[2] * bend;
        midPoint(spot0, spot2, spot1);
        strokeIndex = 12 + k * 20 + j;
        const index = strokeThrough(
          spot2, spot1, spot0, (broadBase / fingers) * 1.15, tipColour, handColour, 0, 0.15, wingLift + 0.003, levelBody
        );
        layOn(index, handNormal);
      }
    }
    /* below: a dark patch at the wrist (an osprey's, a buzzard's) */
    if (colours.carpal && !upperShown && levelFins > 0) {
      strokeIndex = 19 + k * 20;
      wingPoint(wrist, armBack, broadWrist, 0.3, spot1);
      wingPoint(wrist, armBack, broadWrist, 0.15, spot0);
      spot0[0] -= armDirection[0] * armLength * 0.15;
      spot0[1] -= armDirection[1] * armLength * 0.15;
      spot0[2] -= armDirection[2] * armLength * 0.15;
      spot2[0] = spot1[0] + handDirection[0] * armLength * 0.12;
      spot2[1] = spot1[1] + handDirection[1] * armLength * 0.12;
      spot2[2] = spot1[2] + handDirection[2] * armLength * 0.12;
      const patchColour = shade(colours.carpal, wingLight, wingDim),
        index = strokeThrough(
          spot0, spot1, spot2, broadWrist * 0.35, patchColour, patchColour, 2, 0.3, wingLift + 0.011, levelFins
        );
      layOn(index, armNormal);
    }
  }
  strokes = bodyStrokes;
  if (levelBody <= 0) return;
  /* NEAR BY. The body: its mass, then across it where it is seen head-on or from behind */
  strokeIndex = 50;
  stroke(
    -backLength, halfDepth * 0.05, 0, (frontLength - backLength) * 0.4, halfDepth * 0.2, 0, frontLength,
    halfDepth * 0.15, 0, lerp(halfDepth * 2, halfWidth * 2, upSeen), bodyColour, mix3(bodyColour, sideColour, 0.3), 2,
    0.25, 0.03, levelBody * tailSeen
  );
  strokeIndex = 51;
  stroke(
    0, halfDepth * 0.15, -halfWidth * 0.9, frontLength * 0.2, halfDepth * 0.3, 0, 0, halfDepth * 0.15, halfWidth * 0.9,
    halfDepth * 1.6, bodyColour, sideColour, 3, 0.3, 0.031, levelBody * smooth(0.6, 0.9, aheadSeen)
  );
  /* the neck and the head on it, the bill; a tucked neck bulges under the chin */
  const neckColour = build.tuck ? bodyColour : headColour,
    billColour = shade(colours.bill, sideLight);
  if (build.nl > 0) {
    strokeIndex = 52;
    const neckEndX = neckX + (build.tuck ? 0 : Math.cos(build.na) * headLength * 0.35),
      neckEndY = neckY + (build.tuck ? 0 : Math.sin(build.na) * headLength * 0.35);
    stroke(
      frontLength * 0.6, halfDepth * 0.25, 0, (frontLength * 0.6 + neckEndX) * 0.5,
      (halfDepth * 0.25 + neckEndY) * 0.5 + (build.tuck ? halfDepth * 0.15 : 0), 0, neckEndX, neckEndY, 0,
      build.nw * size * (build.tuck ? 1.6 : 1.2), neckColour, neckColour, build.tuck ? 3 : 0, 0.15, 0.032, levelBody
    );
  }
  if (build.tuck) {
    strokeIndex = 53;
    stroke(
      frontLength * 0.5, -halfDepth * 0.2, 0, neckX, -halfDepth * 0.25, 0, headX, neckY - headDepth * 0.6, 0,
      build.nw * size * 1.3, sideColour, neckColour, 2, 0.3, 0.031, levelBody
    );
  }
  strokeIndex = 54;
  stroke(
    headX - headLength * 0.62, headY + headDepth * 0.05, 0, headX, headY + headDepth * 0.1, 0, headX + headLength * 0.5,
    billY, 0, headDepth * 1.35, headColour, headColour, build.kind === 'owl' ? 3 : 2, 0.25, 0.033, levelBody
  );
  strokeIndex = 55;
  {
    const billWidth = build.bkw * size;
    if (build.bill === 'pouch') {
      stroke(
        billX - headLength * 0.2, billY, 0, (billX + tipX) * 0.5, (billY + tipY) * 0.5, 0, tipX, tipY, 0, billWidth,
        billColour, times(billColour, 0.9), 0, 0.3, 0.034, levelBody
      );
      const pouchColour = shade(def.pouch || colours.bill, sideLight);
      stroke(
        billX, billY - billWidth * 0.6, 0, (billX + tipX) * 0.5, (billY + tipY) * 0.5 - billWidth * 1.4, 0,
        tipX - billLength * 0.1, tipY - billWidth * 0.5, 0, billWidth * 1.6, pouchColour, pouchColour, 2, 0.3, 0.035,
        levelBody
      );
    } else if (build.bill === 'bent') {
      const kinkX = billX + Math.cos(billAngle) * billLength * 0.5,
        kinkY = billY + Math.sin(billAngle) * billLength * 0.5;
      stroke(
        billX - headLength * 0.1, billY, 0, kinkX, kinkY, 0, kinkX + Math.cos(billAngle - 0.9) * billLength * 0.5,
        kinkY + Math.sin(billAngle - 0.9) * billLength * 0.5, 0, billWidth * 1.3, billColour,
        shade(def.billtip || [0.08, 0.06, 0.06], sideLight), 1, 0.3, 0.034, levelBody
      );
    } else
      stroke(
        billX - headLength * 0.15, billY, 0, (billX + tipX) * 0.5, (billY + tipY) * 0.5, 0, tipX,
        tipY - (build.bill === 'hook' ? billLength * 0.35 : 0), 0,
        billWidth * (build.bill === 'heavy' || build.bill === 'goose' ? 1.5 : build.bill === 'hook' ? 1.6 : 1.1),
        billColour, times(billColour, 0.9), 1, 0.3, 0.034, levelBody
      );
  }
  /* the tail, flat; in its form */
  strokes = flatStrokes;
  {
    const tailColour = above ? shade(colours.tl, topLight) : shade(colours.tlu, bellySideLight),
      tailWidth = build.tw * size,
      t0 = -backLength * 0.85,
      t1 = -backLength - tailLength,
      form = build.tail,
      tailUp = [0, 1, 0];
    strokeIndex = 60;
    const tailStroke = (f0, s0, fm, sm, f1, s1, width, shape, lift = 0.02, opacity = levelBody) => {
      const index = stroke(
        f0, 0, s0, fm, 0, sm, f1, 0, s1, width, tailColour, times(tailColour, 0.94), shape, 0.3, lift, opacity
      );
      layOn(index, tailUp);
    };
    if (form === 'fork' || form === 'deep' || form === 'swallow') {
      const spread = form === 'deep' ? 0.8 : 0.9;
      tailStroke(t0, 0, (t0 + t1) * 0.5, 0, t1 * 0.85, 0, tailWidth * 1.1, 2);
      for (let sign = -1; sign <= 1; sign += 2) {
        const length = form === 'swallow' ? tailLength + build.pin * size : tailLength;
        tailStroke(
          t0 + tailLength * 0.2, sign * tailWidth * 0.2, t0 - length * 0.5, sign * tailWidth * 0.6 * spread,
          t0 - length * 1.05, sign * tailWidth * (form === 'deep' ? 0.9 : 1.1),
          tailWidth * (form === 'swallow' ? 0.45 : 0.6), 1
        );
      }
    } else if (form === 'fan' || form === 'square') {
      const fullWidth = tailWidth * (form === 'fan' ? 2.1 : 1.9),
        count = Math.max(1, Math.ceil(fullWidth / (tailLength * 1.1 * 0.6)));
      for (let j = 0; j < count; j++) {
        const offset = count > 1 ? (j / (count - 1) - 0.5) * fullWidth * (1 - 1 / count) : 0;
        tailStroke(
          t0, offset * 0.5, (t0 + t1) * 0.5, offset * 0.8,
          t1 + tailLength * (form === 'fan' ? 0.08 : 0.05) * (1 - Math.abs(offset) / fullWidth), offset,
          (fullWidth / count) * 1.4, 2
        );
      }
    } else if (form === 'wedge') tailStroke(t0, 0, (t0 + t1) * 0.5, 0, t1 - tailLength * 0.1, 0, tailWidth * 1.8, 2);
    else if (form === 'diamond') tailStroke(t0, 0, (t0 + t1) * 0.5, 0, t1 - tailLength * 0.05, 0, tailWidth * 2.2, 2);
    if (form === 'pins') {
      tailStroke(t0, 0, (t0 + t1) * 0.5, 0, t1, 0, tailWidth * 1.6, 2);
      for (let sign = -1; sign <= 1; sign += 2)
        tailStroke(
          t1 + tailLength * 0.2, sign * tailWidth * 0.08, t1 - build.pin * size * 0.5, sign * tailWidth * 0.1,
          t1 - build.pin * size, sign * tailWidth * 0.12, tailWidth * 0.3, 1, 0.021, levelFins
        );
    }
  }
  strokes = bodyStrokes;
  /* the legs stretched out behind (a crane's, a stork's, a flamingo's, a heron's) */
  if (build.lg > 0) {
    const legColour = shade(colours.leg, sideLight),
      legWidth = Math.max(0.012 * size, build.bd * size * 0.18);
    strokeIndex = 70;
    for (let sign = -1; sign <= 1; sign += 2) {
      const f0 = -backLength * 0.4,
        f1 = -backLength - tailLength * 0.3 - build.lg * size;
      stroke(
        f0, -halfDepth * 0.55, sign * halfWidth * 0.3, (f0 + f1) * 0.5, -halfDepth * 0.45, sign * halfWidth * 0.2, f1,
        -halfDepth * 0.3, sign * halfWidth * 0.12, legWidth, legColour, legColour, 0, 0.25, 0.02, levelBody
      );
    }
  }
  if (levelFins <= 0) return;
  /* the ears of a bat */
  if (build.ears) {
    const earColour = shade(times(colours.hd, 0.7), sideLight),
      earLength = build.ears * size;
    for (let sign = -1; sign <= 1; sign += 2) {
      strokeIndex = 83 + sign;
      stroke(
        headX - headLength * 0.1, headY + headDepth * 0.25, sign * headDepth * 0.3, headX - headLength * 0.12,
        headY + headDepth * 0.4 + earLength * 0.5, sign * headDepth * 0.45, headX - headLength * 0.2,
        headY + headDepth * 0.4 + earLength, sign * headDepth * 0.5, headDepth * 0.4, earColour, earColour, 1, 0.3, 0.036,
        levelFins
      );
    }
  }
  /* the eye, and a bare face of its own colour (a turkey vulture's red head) */
  if (colours.face) {
    const faceColour = shade(colours.face, sideLight);
    strokeIndex = 80;
    stroke(
      headX - headLength * 0.25, headY, 0, headX, headY + headDepth * 0.05, 0, headX + headLength * 0.45, billY, 0,
      headDepth * 1.2, faceColour, faceColour, 2, 0.3, 0.035, levelFins
    );
  }
  strokeIndex = 81;
  {
    const eyeColour = times(shade(colours.hd, sideLight), 0.12);
    stroke(
      headX + headLength * 0.05, headY + headDepth * 0.25, side * headDepth * 0.5, headX + headLength * 0.1,
      headY + headDepth * 0.25, side * headDepth * 0.5, headX + headLength * 0.15, headY + headDepth * 0.25,
      side * headDepth * 0.5, headDepth * 0.4, eyeColour, eyeColour, 3, 0.3, 0.037,
      levelDetail * (1 - smooth(0.6, 0.9, upSeen))
    );
  }
}
