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
import {TAU, SEA, lerp, smooth, times, mix3} from '../world/world.js';
import {put, lie} from '../paint/brush.js';
import {heightAt, lit, cam, WIND} from '../paint/paint.js';
import {ashore, flightPace} from '../world/nature.js';
import {drift, heaveOf, spells} from './supple.js';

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
   other; else as the kind says, a V or a loose crowd). How fast it flies is in nature.js (AIR). ears: a bat, and how
   long they are; swerve: how far one that hunts insects throws itself from its circle, after one and the next (m); sits:
   how steeply it sits (radians: an owl upright, a nightjar along the ground); hen: the breast of the females where it is
   not the male's (a frigatebird's); angled: the wing has a sharp bend at the wrist (a gull's), not one curve; wave: how far the front edge of a broad wing stands forward at the
   wrist (a vulture's); b1, b2: how broad it is halfway the arm and halfway the hand, where its back edge is no plain
   curve: it bulges at the feathers of the arm and is drawn in at the body and before the fingers (an eagle's; c2 is then
   its breadth where the fingers begin). 0: a plain curve. gape: the colour of the bare skin at the root of the bill and round
   the eye (a macaw's). whir: how many times a second it beats, where that is a blur (an auk's) */
const BASE = {
  bb: 0.13, bf: 0.07, bd: 0.05, bw: 0.045, nl: 0.04, na: 0, nw: 0.035, tuck: 0, hl: 0.05, hd: 0.035, bk: 0.03,
  bkw: 0.012, bc: 0, bill: 'spear', tl: 0.12, tw: 0.05, tail: 'square', pin: 0, lg: 0, rw: 0.04, ar: 0.42, c0: 0.2,
  c1: 0.19, c2: 0.08, fing: 0, fl: 0, af: 0.08, hb: 0.2, hold: [0.04, -0.02], mid: 0.08, amp: 0.5, hamp: 0.25, lag: 0.1,
  fold: 0.3, down: 0.6, fq: 4, mode: 'row', gl: 0, fg: 0.35, rock: 0, form: '', ears: 0, swerve: 0, sits: 0, hen: null,
  angled: 0, wave: 0, b1: 0, b2: 0, gape: null, whir: 0
},
  SMALL = {small: 1, swift: 1, swallow: 1, beeeater: 1, dove: 1, parakeet: 1, nightjar: 1, bat: 1, auk: 1};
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
    amp: 0.45, hamp: 0.3, lag: 0.12, fold: 0.5, fq: 3.2, mode: 'flap', gl: 0.5, fg: 0.7, angled: 1
  },
  tern: {
    bb: 0.1, bf: 0.07, bd: 0.035, bw: 0.035, nl: 0.03, hl: 0.045, hd: 0.03, bk: 0.045, bkw: 0.009, bc: 0.1, tl: 0.16,
    tw: 0.06, tail: 'fork', rw: 0.03, ar: 0.42, c0: 0.12, c1: 0.11, c2: 0.02, af: 0.3, hb: 0.65, hold: [0.1, -0.16],
    mid: 0.12, amp: 0.65, hamp: 0.3, lag: 0.12, fold: 0.5, fq: 3.6, mode: 'flap', gl: 0.3, fg: 0.9,
    angled: 1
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
    hb: 0.06, hold: [0.09, 0.07], mid: 0.1, amp: 0.32, hamp: 0.15, fold: 0.15, fq: 3.8, mode: 'soar', gl: 0.98,
    fg: 0.12, wave: 0.03
  },
  /* an eagle: the arm goes a little forward to the wrist and the hand back from it, the long feathers of the arm bulge
     the back edge. How much is each kind's own (SPECIES) */
  eagle: {
    bb: 0.12, bf: 0.09, bd: 0.06, bw: 0.055, nl: 0.035, nw: 0.05, hl: 0.06, hd: 0.044, bk: 0.035, bkw: 0.02,
    bill: 'hook', tl: 0.11, tw: 0.06, tail: 'wedge', rw: 0.05, ar: 0.45, c0: 0.2, b1: 0.245, c1: 0.235, b2: 0.21,
    c2: 0.18, fing: 6, fl: 0.075, af: 0.16, hb: 0.14, hold: [0.05, 0.03], mid: 0.06, amp: 0.35, hamp: 0.15, fold: 0.2,
    fq: 4, mode: 'soar', gl: 0.97, fg: 0.12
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
    mode: 'soar', gl: 0.97, fg: 0.12, angled: 1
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
    bb: 0.12, bf: 0.08, bd: 0.07, bw: 0.07, nl: 0.02, nw: 0.1, hl: 0.07, hd: 0.07, bk: 0.012,
    bkw: 0.012, bill: 'hook', tl: 0.11, tw: 0.07, c0: 0.25, c1: 0.26, c2: 0.15, fing: 4, fl: 0.035, af: 0.04,
    hb: 0.12, hold: [0.02, -0.02], amp: 0.5,
    fq: 3.5, mode: 'flap', gl: 0.4, fg: 0.3, sits: 1.1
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
  /* an auk: a stout bird that is all body, with small narrow wings that whir, and hardly a tail. Its beat is too quick to
     follow: each wing is painted twice, thinly, one a little behind the other (whir), as the smear a quick wing leaves */
  auk: {
    bb: 0.19, bf: 0.13, bd: 0.095, bw: 0.085, nl: 0.05, nw: 0.075, hl: 0.075, hd: 0.055, bk: 0.055, bkw: 0.016, bill: 'dagger', tl: 0.06,
    tw: 0.045, tail: 'wedge', ar: 0.4, c0: 0.135, c1: 0.115, c2: 0.035, af: 0.05, hb: 0.3, amp: 0.4, hamp: 0.1, fold: 0.12, fq: 3,
    whir: 6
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
  /* a cockatoo: broad round wings, a large blunt head with a hooked bill, a broad tail. A galah rows along with deep
     quick strokes and tips from side to side; a black cockatoo beats slowly, as if it were heavier than it is */
  cockatoo: {
    bb: 0.14, bf: 0.09, bd: 0.062, bw: 0.056, hl: 0.07, hd: 0.066, c0: 0.23, c1: 0.22, c2: 0.09, af: 0.1, hb: 0.28, tl: 0.17,
    tw: 0.06, tail: 'fan', bk: 0.022, bkw: 0.022, bill: 'hook', amp: 0.55, fq: 3
  },
  /* a great macaw: a long body that runs out in a tail as long again, a large head with a deep hooked bill, broad wings
     that end in a point; it rows on, with quick beats that do not go deep */
  macaw: {
    bb: 0.13, bf: 0.085, bd: 0.055, bw: 0.05, nl: 0.02, nw: 0.055, hl: 0.075, hd: 0.064, bk: 0.05, bkw: 0.036, bill: 'macaw', tl: 0.38,
    tw: 0.042, tail: 'wedge', ar: 0.42, c0: 0.2, c1: 0.2, c2: 0.055, fing: 3, fl: 0.025, af: 0.12, hb: 0.36, hold: [0.02, -0.06],
    mid: 0.04, amp: 0.42, hamp: 0.22, fold: 0.3, fq: 4.2
  },
  /* a toucan: a bill as long as its body, short round wings; some quick beats, and then it glides, sinking a little */
  toucan: {
    bb: 0.16, bf: 0.09, bd: 0.075, bw: 0.065, nl: 0.045, nw: 0.07, hl: 0.085, hd: 0.075, bk: 0.24, bkw: 0.07, bill: 'great', tl: 0.24,
    tw: 0.055, tail: 'square', ar: 0.42, c0: 0.26, c1: 0.25, c2: 0.13, fing: 5, fl: 0.035, af: 0.05, hb: 0.14, hold: [0.02, -0.05],
    amp: 0.5, hamp: 0.25, fq: 4, mode: 'flap', gl: 0.45, fg: 0.9
  },
  /* a hornbill: a long neck and a great bill that curves down, on it a casque; broad wings with deep fingers, a long tail.
     Some slow, heavy beats, and then it sails. casque: how high that stands over the bill, and whether it turns up */
  hornbill: {
    bb: 0.15, bf: 0.1, bd: 0.062, bw: 0.058, nl: 0.075, na: 0.06, nw: 0.045, hl: 0.07, hd: 0.052, bk: 0.155, bkw: 0.036, bc: 0.35,
    bill: 'casque', casque: [0.055, 1], tl: 0.24, tw: 0.075, tail: 'fan', ar: 0.42, c0: 0.25, c1: 0.27, c2: 0.17, fing: 6, fl: 0.06,
      af: 0.05,
    hb: 0.12, hold: [0.05, -0.02], amp: 0.5, hamp: 0.25, fq: 3.4, mode: 'flap', gl: 0.45, fg: 0.45
  },
  /* a nightjar: long wings and a long tail, a large flat head with hardly a bill; it beats slowly and sails, silent */
  nightjar: {
    bb: 0.13, bf: 0.07, bd: 0.045, bw: 0.045, nl: 0, hl: 0.07, hd: 0.045, bk: 0.01, bkw: 0.01, tl: 0.2, tw: 0.055,
    tail: 'fan', ar: 0.38, c0: 0.16, c1: 0.15, c2: 0.035, af: 0.22, hb: 0.5, hold: [0.2, 0.02], mid: 0.12, amp: 0.55,
    hamp: 0.2, fold: 0.3, fq: 3, mode: 'flap', gl: 0.4, fg: 0.6, sits: 0.1
  },
  /* a bat: the wing is skin, broad from the body to the wrist and bent there, its back edge drawn in to the feet; no
     neck, no bill, hardly a tail, and two ears. It never sails. A great fruit bat (fruitbat) rows on like a crow */
  bat: {
    bb: 0.11, bf: 0.05, bd: 0.05, bw: 0.045, nl: 0, hl: 0.06, hd: 0.05, bk: 0.008, bkw: 0.012, tl: 0.05, tw: 0.03,
    tail: 'wedge', ar: 0.42, c0: 0.25, c1: 0.27, c2: 0.03, af: 0.2, hb: 0.4, amp: 0.65, hamp: 0.3, fold: 0.5, fq: 3,
    ears: 0.05, swerve: 0.55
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
  Phoeniconaias: 'crane', Phoenicopterus: 'crane', Ardea: 'heron', Egretta: 'heron', Gyps: 'vulture',
  Cathartes: 'vulture', Gypaetus: 'vulture', Haliaeetus: 'eagle', Aquila: 'eagle', Icthyophaga: 'eagle',
  Terathopius: 'eagle', Buteo: 'buzzard', Parabuteo: 'buzzard', Milvus: 'kite', Haliastur: 'kite', Pandion: 'osprey',
  Falco: 'falcon', Fregata: 'frigate', Morus: 'booby', Sula: 'booby', Pelecanus: 'pelican', Phalacrocorax: 'cormorant',
  Microcarbo: 'cormorant',
  Corvus: 'corvid', Pyrrhocorax: 'corvid', Bubo: 'owl', Stercorarius: 'skua', Calonectris: 'shearwater',
  Phaethon: 'tropicbird', Apus: 'swift', Tachymarptis: 'swift', Hirundo: 'swallow', Merops: 'beeeater', Zenaida: 'dove',
  Psittacula: 'parakeet', Vanellus: 'lapwing', Thalasseus: 'tern', Gymnogyps: 'vulture', Urile: 'cormorant',
  Columba: 'dove', Patagioenas: 'dove', Ducula: 'dove', Streptopelia: 'dove', Spilopelia: 'dove', Trichoglossus: 'parakeet',
  Coloeus: 'corvid', Rissa: 'gull', Chlidonias: 'tern', Fulmarus: 'shearwater', Ardenna: 'shearwater',
  /* of the open sea (openocean.js) */
  Puffinus: 'shearwater', Diomedea: 'shearwater', Thalassarche: 'shearwater', Phoebetria: 'shearwater', Pachyptila: 'shearwater', Procellaria: 'shearwater', Bulweria: 'shearwater', Hydrobates: 'shearwater',
  Macronectes: 'shearwater', Pagodroma: 'shearwater', Daption: 'shearwater', Oceanites: 'shearwater', Leucocarbo: 'cormorant', Chionis: 'dove', Uria: 'auk', Alle: 'auk', Fratercula: 'auk',
  Delichon: 'swallow', Progne: 'swallow', Tachycineta: 'swallow', Petrochelidon: 'swallow', Ptyonoprogne: 'swallow', Aeronautes: 'swift',
  Coracopsis: 'cockatoo', Agapornis: 'parakeet', Falculea: 'corvid', Phedina: 'swallow', Polyboroides: 'buzzard',
  Melopsittacus: 'parakeet', Eolophus: 'cockatoo', Cacatua: 'cockatoo', Calyptorhynchus: 'cockatoo', Nymphicus: 'parakeet',
  /* what flies at night (hours.js) */
  Tyto: 'owl', Strix: 'owl', Caprimulgus: 'nightjar', Chordeiles: 'nightjar', Eurostopodus: 'nightjar', Pipistrellus: 'bat', Tadarida: 'bat',
  Ara: 'macaw', Amazona: 'parakeet', Brotogeris: 'parakeet', Cacicus: 'pigeon', Hydropsalis: 'nightjar', Busarellus: 'buzzard',
  Anodorhynchus: 'macaw', Ramphastos: 'toucan', Myiopsitta: 'parakeet', Rynchops: 'tern', Phaetusa: 'tern', Nannopterum: 'cormorant',
  Rostrhamus: 'kite', Elanoides: 'kite',
  Noctilio: 'bat', Eidolon: 'fruitbat', Pteropus: 'fruitbat',
  /* of the dry south of Africa (namib.js) */
  Torgos: 'vulture', Melierax: 'buzzard', Pterocles: 'dove',
  /* of the steppe (steppe.js) */
  Circus: 'buzzard', Ichthyaetus: 'gull',
  Caracara: 'buzzard', Enicognathus: 'parakeet',
  Vultur: 'vulture', Geranoaetus: 'buzzard', Orochelidon: 'swallow', Systellura: 'nightjar',
  /* of the rain forest of Borneo (borneo.js) */
  Buceros: 'hornbill', Anthracoceros: 'hornbill', Aerodramus: 'swift', Spilornis: 'buzzard',
  /* of New Zealand (aotearoa.js) */
  Nestor: 'cockatoo', Hemiphaga: 'dove'
};
const GENERA = {
  /* a kea and a kaka: heavy parrots with a short tail, broad wings and a long hooked bill. A great pigeon with a small
     head on a deep breast. A tui and a bellbird: slim, the bill thin and bent. A fantail: half of it is its
     fan */
  Nestor: {nl: 0.035, hl: 0.062, hd: 0.05, bk: 0.036, bkw: 0.018, bd: 0.062, bw: 0.058, c0: 0.22, c1: 0.22, c2: 0.1,
    tl: 0.15, tw: 0.055, amp: 0.45},
  Hemiphaga: {bd: 0.082, bw: 0.074, hl: 0.05, hd: 0.036, c0: 0.24, c1: 0.23, c2: 0.09, tl: 0.21, tw: 0.055, amp: 0.55},
  Prosthemadera: {bb: 0.14, bf: 0.085, bd: 0.057, bw: 0.052, hl: 0.055, hd: 0.042, bk: 0.045, bkw: 0.01, bc: 0.5,
    tl: 0.23, tw: 0.05, tail: 'fan', c0: 0.22, c1: 0.2, c2: 0.07},
  Anthornis: {bb: 0.14, bf: 0.085, bd: 0.055, bw: 0.05, hl: 0.055, hd: 0.042, bk: 0.038, bkw: 0.01, bc: 0.4, tl: 0.22,
    tw: 0.045, tail: 'fork', c0: 0.2, c1: 0.18, c2: 0.055},
  Rhipidura: {bb: 0.13, bf: 0.085, bd: 0.055, bw: 0.05, hl: 0.06, hd: 0.052, bk: 0.018, bkw: 0.012, tl: 0.4, tw: 0.17,
    tail: 'fan', c0: 0.22, c1: 0.2, c2: 0.09, amp: 0.6},
  Anthracoceros: {casque: [0.04, 0], bk: 0.135, bkw: 0.034, fq: 3.6},
  Spilornis: {c0: 0.24, c1: 0.25, c2: 0.17, hold: [0.17, 0.05], tl: 0.14, tw: 0.075, tail: 'fan', hd: 0.05},
  /* a skimmer: a bill like a knife, its lower half the longer; long wings that it holds and beats above its back, to keep
     them clear of the water */
  Rynchops: {
    bk: 0.09, bkw: 0.02, bill: 'skim', tl: 0.09, tw: 0.045, c0: 0.12, c1: 0.115, c2: 0.024, bd: 0.042, bw: 0.042, hold: [0.2, -0.1],
    mid: 0.3, amp: 0.4, fq: 3
  },
  Phaetusa: {tl: 0.1, tw: 0.05, bk: 0.066, bkw: 0.017, bd: 0.042, bw: 0.04, c0: 0.14, c1: 0.13, c2: 0.03, fq: 3},
  Rostrhamus: {tail: 'square', tl: 0.17, tw: 0.075, c0: 0.25, c1: 0.255, c2: 0.13, af: 0.1, hb: 0.2, hold: [0, -0.1], bk: 0.032, gl: 0.6, fg: 0.4},
  Anodorhynchus: {gape: [0.98, 0.78, 0.07]}, Ara: {gape: [0.93, 0.91, 0.87], tl: 0.42},
  Ciconia: {nl: 0.15, mode: 'soar', gl: 0.95, fg: 0.12},
  Phoeniconaias: {
    bb: 0.1, bd: 0.045, bw: 0.04, nl: 0.28, na: -0.08, nw: 0.016, bk: 0.05, bkw: 0.018, bc: 0.5, bill: 'bent', tl: 0.05,
    lg: 0.3, c0: 0.15, c1: 0.14, c2: 0.04, fing: 0, af: 0.08, hb: 0.2, amp: 0.45, fq: 4
  },
  /* a condor: the wing as broad at the hand as at the body, held flat, its fingers long and spread */
  Vultur: {c0: 0.29, c1: 0.3, c2: 0.24, fing: 7, fl: 0.11, ar: 0.41, hold: [0.05, 0.05], tl: 0.12, tw: 0.07, nl: 0.045, hd: 0.034},
  Cathartes: {
    hold: [0.27, 0.04], rock: 0.12, tl: 0.14, c0: 0.22, c1: 0.23, c2: 0.15, fing: 6, fl: 0.07, hd: 0.025, hl: 0.035
  },
  Gypaetus: {
    c0: 0.2, c1: 0.19, c2: 0.08, fing: 3, fl: 0.04, af: 0.15, hb: 0.32, tl: 0.24, tw: 0.06, tail: 'diamond',
    hold: [0.03, -0.06]
  },
  Terathopius: {
    tl: 0.04, tw: 0.06, tail: 'square', hold: [0.24, 0.02], rock: 0.15, c0: 0.17, b1: 0.235, c1: 0.2, b2: 0.14,
    c2: 0.085, fing: 4, fl: 0.05, af: 0.2, hb: 0.3, nl: 0.03, hd: 0.045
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
  /* a marsh tern: broader in the wing than the terns of the sea, its tail hardly forked */
  Chlidonias: {c0: 0.145, c1: 0.135, c2: 0.03, tl: 0.11, bk: 0.036},
  Rissa: {c0: 0.14, c1: 0.125, c2: 0.028, bd: 0.05, bk: 0.03, bkw: 0.011},
  /* a fulmar: thick in the neck, its wings held stiff and straight, broader than a shearwater's */
  Fulmarus: {bd: 0.055, bw: 0.055, nw: 0.055, hl: 0.055, hd: 0.048, c0: 0.15, c1: 0.14, c2: 0.04, hold: [0, -0.02]},
  /* its large kin of the south: long narrow wings, a heavy bill; the small petrels: rounder, the wing short and broad */
  Macronectes: {bd: 0.05, bw: 0.05, nw: 0.045, hl: 0.055, hd: 0.042, bk: 0.05, bkw: 0.018, c0: 0.12, c1: 0.11, c2: 0.035, fq: 3.9},
  /* the albatrosses: the wing very long and narrow, held stiff and a little down, the body heavy, a great pale bill; the light-
     mantled one slimmer, with a long pointed tail. They sail on it and hardly ever beat it */
  Diomedea: {bb: 0.1, bd: 0.05, bw: 0.05, nl: 0.035, nw: 0.045, hl: 0.055, hd: 0.042, bk: 0.052, bkw: 0.02, tl: 0.055, tw: 0.045, ar: 0.55, c0: 0.085, c1: 0.075, c2: 0.026, hb: 0.13, hold: [0.02, -0.09], gl: 1, fq: 4.4},
  Thalassarche: {bb: 0.1, bd: 0.047, bw: 0.047, nw: 0.044, hl: 0.055, hd: 0.043, bk: 0.052, bkw: 0.018, tl: 0.07, tw: 0.045, ar: 0.54, c0: 0.095, c1: 0.083, c2: 0.028, hb: 0.14, hold: [0.02, -0.09], gl: 1, fq: 4.5},
  Phoebetria: {bb: 0.1, bd: 0.042, bw: 0.042, hl: 0.05, hd: 0.04, bk: 0.046, bkw: 0.014, tl: 0.125, tw: 0.03, tail: 'wedge', ar: 0.53, c0: 0.092, c1: 0.08, c2: 0.024, hb: 0.17, hold: [0.02, -0.1], gl: 1, fq: 4},
  Procellaria: {bd: 0.048, bw: 0.048, bk: 0.038, bkw: 0.013, c0: 0.125, c1: 0.115, c2: 0.034, gl: 0.86, fq: 4.5},
  Pachyptila: {bd: 0.055, bw: 0.052, bk: 0.03, bkw: 0.013, c0: 0.15, c1: 0.14, c2: 0.038, tl: 0.1, gl: 0.6, fq: 4.8},
  Bulweria: {bd: 0.036, bw: 0.036, bk: 0.026, tl: 0.13, tw: 0.025, tail: 'wedge', c0: 0.12, c1: 0.11, c2: 0.03, gl: 0.7, fq: 4.4},
  Pagodroma: {bd: 0.05, bw: 0.05, bk: 0.022, c0: 0.15, c1: 0.135, c2: 0.035, gl: 0.45, fq: 5},
  Daption: {bd: 0.055, bw: 0.055, bk: 0.025, c0: 0.15, c1: 0.14, c2: 0.04, fq: 4.6},
  Oceanites: {bd: 0.05, bw: 0.045, bk: 0.025, c0: 0.17, c1: 0.15, c2: 0.04, gl: 0.4, fq: 4.6},
  Chionis: {bd: 0.065, bw: 0.06, c0: 0.2, c1: 0.18, tl: 0.13},
  /* the martins: the tail short, with a notch in it and no streamers */
  Delichon: {tl: 0.13, tail: 'fork', pin: 0, c0: 0.17, c1: 0.14},
  Progne: {tl: 0.14, tail: 'fork', pin: 0, bd: 0.05, bw: 0.05, c0: 0.18, c1: 0.15},
  Tachycineta: {tl: 0.11, tail: 'fork', pin: 0, c0: 0.17, c1: 0.14},
  Petrochelidon: {tl: 0.12, tail: 'square', pin: 0, c0: 0.19, c1: 0.165, c2: 0.04},
  Ptyonoprogne: {tl: 0.12, tail: 'square', pin: 0, bd: 0.05, bw: 0.05, c0: 0.19, c1: 0.17, c2: 0.035},
  /* pigeons: the large ones deep in the breast; a turtle dove's tail is long and round */
  Columba: {bd: 0.065, bw: 0.06, c0: 0.2, c1: 0.18, tl: 0.17},
  Patagioenas: {bd: 0.062, bw: 0.057, tl: 0.17},
  Ducula: {bd: 0.07, bw: 0.065, c0: 0.22, c1: 0.2, c2: 0.07, tl: 0.17},
  Streptopelia: {tl: 0.2, tw: 0.065}, Spilopelia: {tl: 0.23, tw: 0.06},
  Trichoglossus: {bd: 0.055, bw: 0.05, tl: 0.2, tw: 0.035, c0: 0.17, c1: 0.14, c2: 0.03},
  Coloeus: {hl: 0.055, bk: 0.028, bkw: 0.015, tl: 0.15, c0: 0.2, c1: 0.2, c2: 0.1, fing: 4, fl: 0.04},
  /* a swallow-tailed kite: long thin wings, and a tail as deeply forked as a swallow's, as long as half its span */
  Elanoides: {tail: 'deep', tl: 0.27, tw: 0.045, c0: 0.16, c1: 0.15, c2: 0.04, fing: 0, af: 0.24, hb: 0.6, gl: 0.95},
  Fregata: {hen: [0.86, 0.85, 0.82]},
  /* a barn owl: slighter, its wings longer and narrower than those of an owl of the woods, its tail short */
  Tyto: {bd: 0.06, bw: 0.06, hl: 0.065, hd: 0.075, c0: 0.22, c1: 0.23, c2: 0.13, tl: 0.09, gl: 0.45},
  Strix: {c0: 0.27, c1: 0.28, c2: 0.17, fing: 5, tl: 0.13, hl: 0.08, hd: 0.08},
  Chordeiles: {tl: 0.15, tail: 'fork', hb: 0.62, c2: 0.025, swerve: 0.8},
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
  /* a rosy starling is built as one; the larks of the steppe: broad wings, a stout bill */
  Pastor: {
    bb: 0.13, bf: 0.09, bd: 0.055, bw: 0.05, hl: 0.055, hd: 0.04, bk: 0.038, bkw: 0.014, tl: 0.095, tw: 0.04, ar: 0.4, c0: 0.21,
    c1: 0.17, c2: 0.02, af: 0.1, hb: 0.42, amp: 0.5
  },
  Melanocorypha: {bb: 0.13, bf: 0.08, bd: 0.052, bw: 0.05, hl: 0.05, hd: 0.042, bk: 0.026, bkw: 0.018, tl: 0.13, tw: 0.05, c0: 0.23, c1: 0.21, c2: 0.045},
  Alauda: {bb: 0.13, bf: 0.075, bd: 0.046, bw: 0.046, hl: 0.046, hd: 0.036, bk: 0.024, bkw: 0.011, tl: 0.14, tw: 0.045, c0: 0.21, c1: 0.2, c2: 0.05},
  /* a harrier: slender, long narrow wings held up in a V as it glides, a long tail */
  Circus: {bd: 0.04, bw: 0.036, hl: 0.042, hd: 0.034, bk: 0.018, tl: 0.21, tw: 0.045, c0: 0.16, c1: 0.17, c2: 0.06, fing: 4, hold: [0.24, 0.08], gl: 0.62,
    fg: 0.35},
  /* a sandgrouse: a pigeon's body on long pointed wings, two thin feathers for a tail */
  Pterocles: {bd: 0.075, bw: 0.07, hl: 0.05, hd: 0.045, bk: 0.02, c0: 0.17, c1: 0.145, c2: 0.03, tl: 0.2, tw: 0.035, tail: 'diamond',
    gl: 0.05},
  /* the lappet-faced vulture: the broadest wings of all, a short tail, a huge bill */
  Torgos: {c0: 0.225, c1: 0.24, c2: 0.14, fing: 7, fl: 0.08, hold: [0.08, 0.02], hl: 0.045, hd: 0.035, bk: 0.03, bkw: 0.02, tl: 0.11},
  /* a chanting goshawk: long in the wing for its kin, and in the tail */
  Melierax: {tl: 0.23, tw: 0.055, c0: 0.17, c1: 0.16, c2: 0.07, hold: [0.12, 0.03]},
  Philetairus: {
    bb: 0.13, bf: 0.08, bd: 0.06, bw: 0.055, hl: 0.055, hd: 0.05, bk: 0.026, bkw: 0.02, bill: 'heavy', tl: 0.1,
    tw: 0.04, ar: 0.46, c0: 0.2, c1: 0.17, c2: 0.06, af: 0.06, hb: 0.2, amp: 0.6
  },
  Onychognathus: {bb: 0.14, bf: 0.09, bd: 0.055, bw: 0.05, hl: 0.055, hd: 0.042, bk: 0.036, bkw: 0.012, tl: 0.17, ar: 0.42, c0: 0.2,
    c1: 0.18, c2: 0.05},
  Quelea: {
    bb: 0.13, bf: 0.08, bd: 0.06, bw: 0.055, hl: 0.055, hd: 0.048, bk: 0.026, bkw: 0.022, bill: 'heavy', tl: 0.11,
    tw: 0.04, ar: 0.46, c0: 0.2, c1: 0.17, c2: 0.06, af: 0.06, hb: 0.2, amp: 0.6
  },
  /* a budgerigar: small and slender, pointed in wing and tail; a zebra finch: a quelea, smaller and shorter; a black
     cockatoo: the longer tail */
  Melopsittacus: {bd: 0.05, bw: 0.045, hl: 0.055, hd: 0.046, c0: 0.17, c1: 0.14, c2: 0.03, tl: 0.27, tw: 0.026},
  Taeniopygia: {
    bb: 0.14, bf: 0.09, bd: 0.066, bw: 0.06, hl: 0.06, hd: 0.052, bk: 0.026, bkw: 0.024, bill: 'heavy', tl: 0.12, tw: 0.04,
    ar: 0.46, c0: 0.21, c1: 0.18, c2: 0.06, af: 0.06, hb: 0.2, amp: 0.6
  },
  /* of Madagascar. The vasa: a black parrot with a small pale bill, a long neck and a long tail, slow as a crow. A
     lovebird: a stump of a parrot, hardly any tail. The sickle-billed vanga: a white bird with black wings and a long
     thin bill bent down like a sickle. A drongo: slim, its long tail forked and turned out. A fody: a stout finch. A
     hoopoe: broad round wings, a long thin bill. The martin: short-tailed. The harrier-hawk: broad wings,
       a small head */
  Coracopsis: {nl: 0.045, hl: 0.055, hd: 0.048, bk: 0.02, bkw: 0.02, bd: 0.055, bw: 0.05, c0: 0.2, c1: 0.2, c2: 0.1,
    tl: 0.23, tw: 0.055, amp: 0.45},
  Agapornis: {bd: 0.062, bw: 0.056, hl: 0.065, hd: 0.058, c0: 0.18, c1: 0.16, c2: 0.03, tl: 0.13, tw: 0.04, tail: 'fan',
    amp: 0.55},
  Falculea: {bill: 'spear', bk: 0.12, bkw: 0.016, bc: 1.1, hl: 0.055, hd: 0.042, tl: 0.17, fing: 4, fl: 0.04, c1: 0.21,
    c2: 0.1},
  Dicrurus: {bb: 0.13, bd: 0.05, bw: 0.045, hl: 0.055, hd: 0.044, bk: 0.03, tl: 0.27, tw: 0.055, tail: 'fork', c0: 0.2,
    c1: 0.18, c2: 0.05},
  Foudia: {
    bb: 0.14, bf: 0.09, bd: 0.062, bw: 0.056, hl: 0.06, hd: 0.05, bk: 0.028, bkw: 0.022, bill: 'heavy', tl: 0.13,
      tw: 0.04, ar: 0.46,
    c0: 0.2, c1: 0.18, c2: 0.06, af: 0.06, hb: 0.2, amp: 0.6
  },
  Upupa: {bd: 0.05, bw: 0.045, hl: 0.055, hd: 0.036, bk: 0.075, bkw: 0.009, bc: 0.2, tl: 0.17, tw: 0.05, c0: 0.25,
    c1: 0.27, c2: 0.13, hb: 0.12, af: 0.06, amp: 0.6},
  Phedina: {tl: 0.12, tail: 'square', pin: 0, bd: 0.05, bw: 0.05, c0: 0.18, c1: 0.16, c2: 0.035},
  Polyboroides: {hl: 0.04, hd: 0.028, nl: 0.03, c0: 0.24, c1: 0.26, c2: 0.17, tl: 0.2, tw: 0.075, tail: 'fan',
    hold: [0.05, 0]},
  Calyptorhynchus: {tl: 0.23, tw: 0.065, c0: 0.22, c1: 0.21, c2: 0.11, amp: 0.45},
  Nymphicus: {hl: 0.055, hd: 0.046, c0: 0.17, c1: 0.15, c2: 0.035, tl: 0.26, tw: 0.03},
  Agelaius: {
    bb: 0.14, bf: 0.08, bd: 0.055, bw: 0.05, hl: 0.055, hd: 0.04, bk: 0.038, bkw: 0.015, tl: 0.2, tw: 0.05, tail: 'fan',
    ar: 0.45, c0: 0.21, c1: 0.2, c2: 0.06, af: 0.07, hb: 0.24, amp: 0.55
  },
  Lamprotornis: {bb: 0.14, bf: 0.09, bd: 0.06, bw: 0.055, hl: 0.06, hd: 0.045, bk: 0.036, bkw: 0.012, tl: 0.12, ar: 0.42, c0: 0.22, c1: 0.2, c2: 0.06},
  Spodiopsar: {bb: 0.13, bf: 0.09, bd: 0.057, bw: 0.052, hl: 0.055, hd: 0.04, bk: 0.045, bkw: 0.012, tl: 0.09, tw: 0.04, c0: 0.21, c1: 0.175, c2: 0.025, af: 0.1, hb: 0.4},
  Acridotheres: {bb: 0.13, bf: 0.09, bd: 0.057, bw: 0.052, hl: 0.056, hd: 0.042, bk: 0.036, bkw: 0.013, tl: 0.13, tail: 'fan', c0: 0.22, c1: 0.21, c2: 0.08},
  /* a thrush: long in the tail, straight in the wing; it flaps and closes its wings by turns */
  Turdus: {bb: 0.14, bf: 0.085, bd: 0.055, bw: 0.05, hl: 0.05, hd: 0.038, bk: 0.03, bkw: 0.01, tl: 0.21, tw: 0.045, c0: 0.2, c1: 0.18, c2: 0.055},
  /* a magpie, small and slim: half of it is tail */
  Cyanopica: {bb: 0.14, bf: 0.08, bd: 0.052, bw: 0.046, hl: 0.06, hd: 0.045, bk: 0.036, bkw: 0.014, tl: 0.42, tw: 0.045, tail: 'wedge', c0: 0.21, c1: 0.18, c2: 0.05},
  Eremophila: {bb: 0.13, bf: 0.075, bd: 0.045, bw: 0.045, hl: 0.045, hd: 0.034, bk: 0.02, bkw: 0.01, tl: 0.17, c0: 0.2, c1: 0.18, c2: 0.04},
  Plectrophenax: {
    bb: 0.13, bf: 0.08, hl: 0.05, hd: 0.04, bk: 0.016, bkw: 0.018, bill: 'heavy', tl: 0.13, tw: 0.045, tail: 'fork',
    c0: 0.19, c1: 0.16, c2: 0.03, af: 0.14, hb: 0.46
  },
  Pyrrhocorax: {
    bk: 0.03, bkw: 0.01, bc: 0.15, bill: 'spear', hl: 0.05, hd: 0.036, nl: 0.035, tl: 0.15, tw: 0.055, c0: 0.2,
    c1: 0.25, c2: 0.15, fing: 6, fl: 0.07, af: 0.07, hb: 0.12, hold: [0.06, -0.02]
  }
};
/* and what one kind of a genus has of its own: the eagles, told apart by their outline from below.
   The white-tailed: wings like a barn door, hardly narrower anywhere, a heavy bill, a short wedge of a tail. The bald:
   longer and more even wings held flat, a round tail. The golden: narrow at the body, its back edge an S, its wings in a
   shallow V, a longer tail. Steller's: a paddle, broadest in the middle, a long wedge of a tail and a huge bill. The
   African fish eagle: broad blunt wings and a very short round tail. The white-bellied: bulging most, in a V.
   And the cranes. The sandhill: a shorter neck, bill and legs, slimmer wings, and a stroke up that is a quick flick. The
   white-naped: the longest neck and legs, and a narrow hand */
const SPECIES = {
  /* a great skua: a heavy bird, broad in the wing, its tail a short wedge without the long pins of the smaller ones */
  'Stercorarius skua': {tail: 'wedge', pin: 0, tl: 0.095, tw: 0.055, bd: 0.062, bw: 0.06, c0: 0.165, c1: 0.15, c2: 0.04, fq: 3.6},
  /* a little auk: hardly any neck, and a stub of a bill */
  'Alle alle': {bk: 0.022, bkw: 0.02, nl: 0.025, hl: 0.085, hd: 0.065},
  /* a puffin on the wing: a stub of a bird behind a deep bill */
  'Fratercula arctica': {bk: 0.06, bkw: 0.05, hl: 0.095, hd: 0.08, bb: 0.18, tl: 0.05},
  /* a wedge-tailed eagle: long in the wing, that it holds up in a V, and long in the tail, which comes to a point */
  'Aquila audax': {
    c0: 0.19, b1: 0.22, c1: 0.215, b2: 0.2, c2: 0.16, fing: 7, hold: [0.16, 0.04], tl: 0.2, tw: 0.065, tail: 'diamond'
  },
  'Antigone canadensis': {
    nl: 0.165, nw: 0.024, hl: 0.042, hd: 0.028, bk: 0.062, bkw: 0.013, lg: 0.14, c0: 0.2, c1: 0.2, c2: 0.12, fl: 0.055,
    down: 0.7, amp: 0.36
  },
  'Antigone vipio': {
    nl: 0.245, nw: 0.026, hl: 0.044, hd: 0.028, bk: 0.085, lg: 0.215, c0: 0.23, c1: 0.215, c2: 0.115, fl: 0.065
  },
  'Haliaeetus albicilla': {
    c0: 0.205, b1: 0.25, c1: 0.246, b2: 0.228, c2: 0.2, fing: 7, af: 0.14, hb: 0.12, hold: [0.03, 0.01], nl: 0.045,
    bk: 0.045, bkw: 0.026, tl: 0.085, tw: 0.07
  },
  'Haliaeetus leucocephalus': {
    c0: 0.19, b1: 0.212, c1: 0.21, b2: 0.195, c2: 0.165, af: 0.12, hb: 0.13, hold: [0.01, 0.01], nl: 0.038, bk: 0.04,
    bkw: 0.023, tl: 0.125, tw: 0.065, tail: 'fan'
  },
  'Icthyophaga vociferoides': {
    c0: 0.2, b1: 0.25, c1: 0.245, b2: 0.21, c2: 0.175, af: 0.15, hb: 0.15, hold: [0.04, 0.01], tl: 0.085, tw: 0.065,
    tail: 'fan'
  },
  'Aquila chrysaetos': {
    c0: 0.155, b1: 0.235, c1: 0.222, b2: 0.19, c2: 0.168, af: 0.2, hb: 0.17, hold: [0.17, 0.03], nl: 0.035, hl: 0.052,
    bk: 0.028, bkw: 0.017, tl: 0.17, tw: 0.065, tail: 'fan'
  },
  'Haliaeetus pelagicus': {
    c0: 0.17, b1: 0.262, c1: 0.27, b2: 0.225, c2: 0.16, af: 0.17, hb: 0.17, hold: [0.1, 0.03], nl: 0.035, bk: 0.055,
    bkw: 0.034, tl: 0.155, tw: 0.075
  },
  'Icthyophaga vocifer': {
    c0: 0.2, b1: 0.25, c1: 0.25, b2: 0.215, c2: 0.18, af: 0.15, hb: 0.15, hold: [0.04, 0.01], tl: 0.075, tw: 0.065,
    tail: 'fan'
  },
  'Icthyophaga leucogaster': {
    c0: 0.165, b1: 0.28, c1: 0.25, b2: 0.195, c2: 0.145, af: 0.22, hb: 0.24, hold: [0.24, 0.02], nl: 0.028, tl: 0.085,
    tw: 0.06
  }
};
function makeFrame(def) {
  const genus = def.latin.split(' ')[0],
    kind = KIND[genus] || 'small',
    build = {...BASE, ...BUILD[kind], ...(GENERA[genus] || {}), ...(SPECIES[def.latin] || {}), kind, genus: genus};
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
  if (build.small) build.hz = build.whir || Math.min(3, build.hz);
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
/* do the bats throw themselves about: not for the eye, which follows the middle of it (birdAt) */
let swerves = true;
/* A FLOCK THAT COMES DOWN (g.land, world.js): how far along its way it is at a time. It flies on at its pace, slows
   over the last 9 seconds before its place, stands there for g.land.stay, and is off again, at its pace after 7 (FLOCK_STOPS). All of
   it follows from the time alone, so that the eye can reckon with it. Out in stopTimes: 0 how long until it stands (or 0), 1 how long
   since it left, 2 which stop this is, counted from 0 (-1 while none is near), 3 how long it has stood, 4 the clock of
   this stop: 0 when it stands, less before.
   The birds do not come to a stand together: each has its own time after that of the flock (lateBy), the front of the V
   first. One that is late slows down as much sooner as it stops later, and so comes to the same place. TOUCH seconds
   before it stands still its feet reach the ground, and it runs out what speed it has left (landed, in fauna.js) */
const FLOCK_STOPS = [9, 7],
  HUNTER_STOPS = [2.6, 2.4],
  DOWN = 17,
  CLIMB = 20,
  ramp = u => u * u * u - (u * u * u * u) / 2,
  TOUCH = 3,
  stopTimes = [1e9, 1e9, -1, 0, -1e9];
const lateBy = (animal, i) => TOUCH + Math.ceil((i % 13) / 2) * 0.65 + Math.floor(i / 13) * 1.3 + animal.r * 0.8;
/* how long until this bird stands still: 0 when it does, 1e9 when it has gone again */
const untilStill = (entry, animal, i) =>
  stopTimes[4] >= entry.land.stay ? 1e9 : Math.max(0, lateBy(animal, i) - stopTimes[4]);
/* how long its feet have been on the ground, when the flock has stood for so long; less than 0: not yet */
export const sinceTouch = (animal, i, stood) => stood - lateBy(animal, i) + TOUCH;
export const RUNS_OUT = TOUCH;
function distanceAt(entry, speed, t, late = 0) {
  const landing = entry.land || entry.stoop;
  if (!landing) return t * speed;
  const [SLOW, OFF] = entry.land ? FLOCK_STOPS : HUNTER_STOPS,
    period = landing.stay + OFF / 2 + landing.every / speed + SLOW / 2,
    into = t - (landing.at / speed + SLOW / 2),
    stop = Math.max(0, Math.floor((into + (period - landing.stay) / 2) / period)),
    local = into - stop * period,
    stopPoint = landing.at + stop * landing.every;
  stopTimes[0] = local < 0 ? -local : local < landing.stay ? 0 : 1e9;
  stopTimes[1] =
    local > landing.stay ? local - landing.stay : local >= 0 ? 0 : stop > 0 ? local + period - landing.stay : 1e9;
  stopTimes[2] = stop;
  stopTimes[3] = local >= 0 && local < landing.stay ? local : 0;
  stopTimes[4] = local;
  const slows = SLOW + 2 * late;
  if (local < -SLOW - late) return stop ? stopPoint - speed * (-local - SLOW / 2) : t * speed;
  if (local < late) return stopPoint - speed * slows * ramp((late - local) / slows);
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
/* A HUNTER THAT DROPS ON ITS PREY (g.stoop, world.js): an owl or a nightjar glides, checks and drops into the grass
   within three seconds, sits there or on a stone beside its way, and goes on. It keeps the same clock as a flock that comes
   down. Out in hunterTimes: 0 how long until it sits (0: it does; 1e9: gone again), 1 how long since it left; the second
   of two a little after the first. Returned: how far along its way it is */
const hunterTimes = [1e9, 1e9];
function hunterAt(entry, speed, animal, i, t) {
  const late = i ? 0.6 + animal.r : 0,
    distance = distanceAt(entry, speed, t, late),
    local = stopTimes[4];
  hunterTimes[0] = local >= entry.stoop.stay ? 1e9 : Math.max(0, late - local);
  hunterTimes[1] = local >= 0 && local < late ? 1e9 : stopTimes[1];
  return distance;
}
/* how far it is down from its height, and how far it has folded its wings, 0 to 1 */
const hunterAloft = () => Math.min(smooth(0.15, 2.3, hunterTimes[0]), smooth(0.1, 3.6, hunterTimes[1])),
  hunterSits = () =>
    hunterTimes[0] < 1e8
      ? 1 - smooth(0, 0.6, hunterTimes[0])
      : hunterTimes[1] > 0 ? 1 - smooth(0, 0.4, hunterTimes[1]) : 0;
/* how much of its height it has at that time, 0 on the ground; each bird a little sooner or later than the next. The
   first of a V starts down first and the ends of its arms last, or it would sink as one stiff thing */
const aloftNow = (entry, animal, i) => {
  const comes = smooth(TOUCH, DOWN + 2 - Math.ceil((i % 13) / 2) * 0.5 + animal.r2, untilStill(entry, animal, i)),
    stands = stopTimes[4] >= 0 && stopTimes[4] < entry.land.stay;
  return stands || stopTimes[1] > 1e8
    ? comes
    : Math.min(comes, smooth(0.2 + animal.r * 1.2, CLIMB, stopTimes[1]));
};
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
/* A BIRD OF THE OPEN SEA IN THE WIND (arcs, of its kind: every so many seconds, how far to either side, how low, how high):
   an albatross or a shearwater hardly beats its wings. It comes down along the lee of the waves, low over the water, swings
   round into the wind and is lifted by it, and tips over again at the top, on and on. Its lean follows from the bends, as
   any bird's does */
function place(group, def, build, animal, i, t, out) {
  placed(group, def, build, animal, i, t, out);
  if (!def.arcs || group.show) return;
  const [every, aside, low, high] = def.arcs,
    turn = (t / every) * TAU + animal.seed * TAU,
    fromX = out[0] - group.g.cx,
    fromZ = out[2] - group.g.cz,
    off = Math.hypot(fromX, fromZ) || 1,
    /* the bends are never quite alike */
    swing = aside * (0.8 + 0.2 * Math.sin(turn * 0.37 + animal.ph)) * Math.sin(turn);
  out[0] += (fromX / off) * swing;
  out[2] += (fromZ / off) * swing;
  out[1] = SEA + low + (high - low) * (0.5 - 0.5 * Math.cos(turn + 0.6)) * (0.75 + 0.25 * Math.sin(turn * 0.29 + animal.seed * 9));
}
function placed(group, def, build, animal, i, t, out) {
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
      if (build.swerve && swerves) {
        const far = build.swerve,
          own = animal.ph * 3;
        out[0] += far * (Math.sin(t * 1.7 + own) + 0.6 * Math.sin(t * 2.9 + own * 2.3));
        out[2] += far * (Math.sin(t * 1.5 + own * 1.7) + 0.6 * Math.sin(t * 3.1 + own));
        out[1] += far * 0.7 * (Math.sin(t * 1.9 + own * 1.3) + 0.4 * Math.sin(t * 3.4 + own * 0.7));
      }
    } else out[1] = group.y;
    return;
  } else if (count > 1) {
    /* (two that hunt together keep their places, or they would drift where they sit) */
    const sways = entry.stoop ? 0 : t;
    lag = (animal.r - 0.5) * count * size * 0.9 + Math.sin(sways * 0.07 + animal.ph) * size * 1.5;
    lateral = (animal.r2 - 0.5) * Math.sqrt(count) * size * 3 + Math.sin(sways * 0.21 + animal.ph) * size;
    rise = (animal.seed - 0.5) * Math.sqrt(count) * size * 1.2 + Math.sin(sways * 0.3 + animal.ph * 3) * size * 0.6;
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
    hunting = entry.stoop && !group.show,
    distance = coming
      ? distanceAt(entry, speed, t, lateBy(animal, i))
      : hunting ? hunterAt(entry, speed, animal, i, t) : t * speed,
    stop = stopTimes[2],
    aloft = coming ? aloftNow(entry, animal, i) : 1,
    bearing = entry.ph + (entry.dir * (distance - lag)) / entry.rad;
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
  if (hunting) {
    const high = hunterAloft(),
      spots = entry.stoop.spots,
      spot = spots[((stop % spots.length) + spots.length) % spots.length],
      /* aside to the stone it will sit on, and from there back to its way */
      aside = spot.top ? 1 - Math.min(smooth(0, 6, hunterTimes[0]), smooth(0, 7, hunterTimes[1])) : 0;
    if (aside > 0) {
      path(entry, entry.ph + (entry.dir * (entry.stoop.at + stop * entry.stoop.every)) / entry.rad, pathPoint);
      out[0] += (spot.x - pathPoint[0]) * aside;
      out[2] += (spot.z - pathPoint[1]) * aside;
    }
    if (high < 1) {
      const seat = spot.top
        ? heightAt(spot.x, spot.z) + spot.top
        : Math.max(heightAt(out[0], out[2]), 0);
      out[1] = lerp(seat + sitsAt(build) * size, out[1], high);
    }
  }
}
/* how high the middle of one that sits is over what it sits on, in spans */
const sitsAt = build => 0.045 + 0.13 * Math.sin(build.sits);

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
  swerves = false;
  place(group, def, frame(def), group.list[i], i, time, out);
  swerves = true;
  group.y = oldY;
  return out;
}
export function fly(group, def, time) {
  const build = frame(def),
    entry = group.g,
    coming = entry.land && !group.show,
    hunting = entry.stoop && !group.show;
  speed(group, def);
  let groupHeading = 0,
    sinceOff = 1e9;
  if (coming) {
    groupHeading = heading(group, def, time);
    if (stopTimes[4] >= entry.land.stay || stopTimes[4] < 0) sinceOff = stopTimes[1];
  } else if (hunting) groupHeading = heading(group, def, time);
  for (let i = 0; i < group.list.length; i++) {
    const animal = group.list[i];
    let untilStand = 1e9;
    if (coming) {
      distanceAt(entry, group.v, time);
      untilStand = untilStill(entry, animal, i);
    }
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
    if ((coming || hunting) && flatSpeed < 5) {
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
      clamp(Math.atan((flatSpeed * animal.w) / 9.8), def.arcs ? -0.85 : -0.6, def.arcs ? 0.85 : 0.6) +
      build.rock * (Math.sin(time * 0.5 + animal.ph * 3) + 0.5 * Math.sin(time * 1.3 + animal.ph * 5));
    /* the beat, a little quicker and a little slower by turns. In a line each bird beats and glides when the one
       before it did */
    const beatTime = build.form === 'line' ? time - (i * 1.3 * def.span) / Math.max(group.v, 1) : time;
    animal.cycle = beatTime * build.hz + animal.ph + 0.3 * drift(beatTime, animal.seed, 1, 0.8);
    animal.am =
      build.mode === 'row' || build.gl <= 0
        ? 1
        : build.gl >= 1
          ? 0
          : smooth(-0.15, 0.15, Math.sin(spells(beatTime, animal.ph, build.fg)) - (2 * build.gl - 1));
    /* it does not beat as deep every time; and what sails sets its wings anew all the time */
    animal.am *= 0.93 + 0.12 * drift(beatTime, animal.seed, 2, 0.9);
    animal.ro += 0.045 * (1 - animal.am) * drift(time, animal.seed, 3, 0.9);
    animal.sit = 0;
    if (hunting) {
      hunterAt(entry, group.v, animal, i, time);
      const until = hunterTimes[0];
      animal.sit = hunterSits();
      /* it glides in, tips over and drops, and throws up its wings at the last */
      animal.am *= 1 - 0.95 * smooth(5, 3.6, until) * smooth(0.3, 1, until);
      animal.am = Math.max(animal.am, until > 1e8 ? smooth(4, 2, hunterTimes[1]) : 0);
      animal.pitch = Math.atan2(vy, Math.max(flatSpeed, 2.5));
      animal.pitch = clamp(animal.pitch, -0.75, 0.45) + 0.9 * smooth(1.1, 0.3, until) * (until < 1e8 ? 1 : 0);
      animal.pitch = lerp(animal.pitch, build.sits, animal.sit);
      animal.ro *= 1 - animal.sit;
    }
    /* down on held wings, and at the last it stands up on its tail and beats against its own fall */
    if (coming && untilStand < DOWN) {
      animal.am *= 1 - 0.9 * smooth(DOWN, DOWN - 3, untilStand) * smooth(TOUCH + 1.6, TOUCH + 3.6, untilStand);
      animal.pitch += 0.55 * smooth(TOUCH + 2.6, TOUCH + 0.6, untilStand) * smooth(TOUCH - 1.2, TOUCH, untilStand);
    } else if (coming && sinceOff < CLIMB) animal.pitch += 0.2 * smooth(0, 1, sinceOff) * smooth(6, 2, sinceOff);
    if (coming && build.kind === 'goose') {
      /* geese whiffle: some of them roll from side to side on the way down, to lose height sooner */
      if (animal.r2 > 0.45 && untilStand < DOWN)
        animal.ro +=
          0.75 * Math.sin(untilStand * (1.9 + 0.5 * animal.seed) + animal.ph) * smooth(DOWN - 2, DOWN - 6, untilStand) *
          smooth(TOUCH + 2.5, TOUCH + 5, untilStand);
      /* the feet come down before the ground does, and give way to those it runs on; they are drawn up again soon after
         it is off */
      animal.feet = Math.max(
        smooth(TOUCH + 4, TOUCH + 1.5, untilStand) * smooth(TOUCH - 0.4, TOUCH - 0.1, untilStand),
        smooth(2.4, 0.8, sinceOff)
      );
    }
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
const unit = (x, y, z) => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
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
   eagle's), bill, legc, carpal (a dark patch at the wrist below), lining (the fore half of the wing below,
   where it has not the colour of the belly). A crane's long neck: head is the colour of it, stripe
   runs from the eye down both its sides, and cap lies on the crown */
function plumage(def) {
  if (def._fp) return def._fp;
  const colour = def.col,
    under = def.under || colour,
    flight = def.flight || times(colour, 0.85),
    /* the feet a goose lets down are those it walks on */
    walks = frame(def).kind === 'goose' && !def.legc ? ashore(def) : null;
  return (def._fp = {
    cov: colour, fore: def.fore || colour, und: under, lin: def.lining || under, fl: flight,
    flu: def.flightu || def.flight || mix3(colour, under, 0.5), hand: def.flight || colour,
    handu: def.flightu || def.flight || mix3(colour, under, 0.5), tip: def.tip || null,
    hd: def.head || def.pale || colour, tl: def.tailc || def.pale || colour,
    tlu: def.tailc || def.pale || mix3(colour, under, 0.4), bill: def.bill || [0.16, 0.14, 0.13],
    leg: def.legc || (walks && walks.legc) || [0.2, 0.17, 0.15], carpal: def.carpal || null, face: def.face || null,
    stripe: def.stripe || null, cap: def.cap || null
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
/* a wing, its joints along, up and right in metres: the shoulder (shoulder), the wrist (wrist), the tip (wingTip);
   the line back across the arm and the hand (armBack, handBack), and their normals, up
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
/* how far the edges of the arm and the hand run on past the wrist to meet, in shares of half their breadth */
let pastWrist = 0;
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
  /* a broad wing begins before the shoulders, so that its back edge meets the body at the root of the tail */
  shoulder[0] = Math.max(0, build.c0 * 0.9 - build.bb - 0.05) * size;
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
  pastWrist = Math.min(0.6, Math.tan((armForward + handSweep) * 0.5));
  chord(armDirection, armBack, armNormal);
  chord(handDirection, handBack, handNormal);
}
/* THE WING IS ONE SHEET, from the middle of the body over the wrist to the tip, or to where the fingers begin (at the
   share handEnd of the hand). Three places along it (0 the body, 0.5 the wrist, 1 the end): the bone there (boneLine),
   and from the bone back, as long as the wing is broad there (broadLine). A place on it, wingSpot, is t along and s
   back, 0 the front edge and 1 the back edge, on the curve a stroke itself makes through three points: so whatever is
   painted on the sheet, from wherever to wherever, keeps to the same two edges. An angled wing is two flat pieces that
   meet at the wrist: the arm as broad all along, the hand narrowing as a flick does */
const boneLine = [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
  broadLine = [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
  sheetNormal = [0, 0, 0];
let angledBroad = 0;
/* AN EAGLE'S WING (build.b1): its front edge bends at the wrist, and its back edge is a curve through five breadths,
   from the body to where the fingers begin: no single stroke makes it, so what is laid along it is laid in two, the arm
   and the hand (edgedWing) */
const breadths = [0, 0, 0, 0, 0],
  FRONT_OF_BONE = 0.022;
let edged = false,
  frontOfBone = 0;
function layOutEdged(build, size, handEnd) {
  layOutWing(build.rw * size, 0, 0, 0, handEnd);
  edged = true;
  frontOfBone = FRONT_OF_BONE * size;
  breadths[0] = build.c0 * size;
  breadths[1] = build.b1 * size;
  breadths[2] = build.c1 * size;
  breadths[3] = build.b2 * size;
  breadths[4] = build.c2 * size;
}
/* how broad it is at t: a smooth curve through the five */
function breadthAt(t) {
  const place = clamp(t, 0, 1) * 4,
    i = Math.min(3, Math.floor(place)),
    u = place - i,
    p = breadths[i],
    q = breadths[i + 1],
    before = i ? breadths[i - 1] : 2 * p - q,
    after = i < 3 ? breadths[i + 2] : 2 * q - p;
  return p + 0.5 * u * (q - before + u * (2 * before - 5 * p + 4 * q - after + u * (3 * (p - q) + after - before)));
}
function edgedSpot(t, s, out) {
  const atBody = (1 - t) * (1 - 2 * t),
    atWrist = 4 * t * (1 - t),
    atEnd = t * (2 * t - 1),
    onArm = t <= 0.5,
    along = onArm ? 2 * t : 2 * t - 1,
    from = boneLine[onArm ? 0 : 1],
    to = boneLine[onArm ? 1 : 2],
    handShare = smooth(0.2, 0.8, t),
    behind = s * breadthAt(t) - frontOfBone;
  /* the bone half way between one curve and two straight pieces: a bend at the wrist that is not a corner */
  for (let i = 0; i < 3; i++)
    out[i] =
      0.5 * (atBody * boneLine[0][i] + atWrist * boneLine[1][i] + atEnd * boneLine[2][i]) +
      0.5 * lerp(from[i], to[i], along) + lerp(armBack[i], handBack[i], handShare) * behind;
  return out;
}
function layOutWing(rootOffset, broadBody, broadWrist, broadEnd, handEnd, wave = 0) {
  angledBroad = 0;
  edged = false;
  const wristBack = Math.hypot(armBack[0] + handBack[0], armBack[1] + handBack[1], armBack[2] + handBack[2]) || 1,
    normalLength =
      Math.hypot(armNormal[0] + handNormal[0], armNormal[1] + handNormal[1], armNormal[2] + handNormal[2]) || 1;
  for (let i = 0; i < 3; i++) {
    boneLine[0][i] = shoulder[i] - armDirection[i] * rootOffset;
    boneLine[1][i] = wrist[i] - armBack[i] * wave;
    boneLine[2][i] = lerp(wrist[i], wingTip[i], handEnd);
    broadLine[0][i] = armBack[i] * broadBody;
    broadLine[1][i] = ((armBack[i] + handBack[i]) / wristBack) * broadWrist;
    broadLine[2][i] = handBack[i] * broadEnd;
    sheetNormal[i] = (armNormal[i] + handNormal[i]) / normalLength;
  }
}
function wingSpot(t, s, out) {
  if (edged) return edgedSpot(t, s, out);
  if (angledBroad) {
    const onArm = t <= 0.5,
      along = onArm ? 2 * t : 2 * t - 1,
      from = boneLine[onArm ? 0 : 1],
      to = boneLine[onArm ? 1 : 2],
      backLine = onArm ? armBack : handBack,
      behind = angledBroad * (onArm ? 1 : 1 - 0.9 * along * along) * (s - 0.1);
    for (let i = 0; i < 3; i++) out[i] = lerp(from[i], to[i], along) + backLine[i] * behind;
    return out;
  }
  const atBody = (1 - t) * (1 - 2 * t),
    atWrist = 4 * t * (1 - t),
    atEnd = t * (2 * t - 1),
    back = s - 0.1;
  for (let i = 0; i < 3; i++)
    out[i] =
      atBody * (boneLine[0][i] + broadLine[0][i] * back) + atWrist * (boneLine[1][i] + broadLine[1][i] * back) +
      atEnd * (boneLine[2][i] + broadLine[2][i] * back);
  return out;
}
const spot0 = [0, 0, 0],
  spot1 = [0, 0, 0],
  spot2 = [0, 0, 0];
/* a stroke on the sheet of the wing, from (t0, s0) to (t1, s1) */
function onWing(t0, s0, t1, s1, width, c1, c2, shape, dry, lift, opacity, tilt) {
  wingSpot(t0, s0, spot0);
  wingSpot((t0 + t1) * 0.5, (s0 + s1) * 0.5, spot1);
  wingSpot(t1, s1, spot2);
  layOn(strokeThrough(spot0, spot1, spot2, width, c1, c2, shape, dry, lift, opacity), sheetNormal, tilt);
}
/* the sheet of an eagle's wing: three flat strokes along the arm and three along the hand, one with the front edge, one
   with the back edge, one between; those of the hand begin on the arm, under it, so that no seam shows */
const strokeMiddle = [0, 0, 0];
function edgedWing(armColour, handColour, lift, seed) {
  for (let half = 1; half >= 0; half--) {
    const t0 = half ? 0.4 : 0,
      t1 = half ? 1.03 : 0.58,
      middle = (t0 + t1) * 0.5,
      width = breadthAt(middle) * 0.5,
      inset = width * 0.47;
    for (let j = 0; j < 3; j++) {
      strokeIndex = seed + half * 3 + j;
      for (let end = 0; end < 3; end++) {
        const t = end === 0 ? t0 : end === 1 ? middle : t1,
          broad = breadthAt(t),
          s = j === 0 ? inset / broad : j === 1 ? 0.5 : 1 - inset / broad;
        edgedSpot(t, s, end === 0 ? spot0 : end === 1 ? strokeMiddle : spot2);
      }
      layOn(
        strokeThrough(
          spot0, strokeMiddle, spot2, width, armColour, half ? handColour : armColour, 0, 0.1,
          lift + (half ? 0 : 0.001), levelBody
        ), half ? handNormal : armNormal
      );
    }
  }
}
/* an angled wing: the arm, and the hand as a flick, each run on past the wrist as far as their front edges need to meet
   in a point there */
function angledWing(broad, armColour, handColour, lift) {
  const past = broad * 0.5 * pastWrist;
  wingSpot(0, 0.5, spot0);
  wingSpot(0.5, 0.5, spot2);
  for (let i = 0; i < 3; i++) spot2[i] += armDirection[i] * past * 0.75;
  midPoint(spot0, spot2, spot1);
  layOn(strokeThrough(spot0, spot1, spot2, broad, armColour, armColour, 0, 0.1, lift, levelBody), armNormal);
  wingSpot(0.5001, 0.5, spot0);
  wingSpot(1, 0.5, spot2);
  /* a flick is not yet at its full width where it starts */
  for (let i = 0; i < 3; i++) spot0[i] -= handDirection[i] * past + (spot2[i] - spot0[i]) * 0.1;
  midPoint(spot0, spot2, spot1);
  layOn(
    strokeThrough(spot0, spot1, spot2, broad * 1.04, armColour, handColour, 1, 0.1, lift + 0.001, levelBody), handNormal
  );
}
/* A BAT'S WING IS SKIN between long bones: the arm, and from the wrist three fingers, to the tip, to the back edge
   between, and straight back. The skin is a strip along the arm and one along the longest finger, the front edge, bent
   at the wrist; and along the back edge a web from finger end to finger end and in to the ankle, each drawn in a
   little between its two ends. Near by the bones show, a shade lighter */
const fingerEnds = [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
  ankle = [0, 0, 0],
  webIn = [0, 0, 0],
  webNormal = [0, 0, 0];
/* a web from p to q, its outer edge through both, drawn in between by hollow; pointed: it runs out in a point at q */
function web(p, q, width, hollow, colour, lift, pointed) {
  let length2 = 0,
    share = 0;
  for (let i = 0; i < 3; i++) {
    length2 += (q[i] - p[i]) ** 2;
    share += (wrist[i] - p[i]) * (q[i] - p[i]);
  }
  share /= length2 || 1;
  for (let i = 0; i < 3; i++) webIn[i] = wrist[i] - p[i] - (q[i] - p[i]) * share;
  const inward = Math.hypot(webIn[0], webIn[1], webIn[2]) || 1;
  for (let i = 0; i < 3; i++) {
    webIn[i] /= inward;
    spot0[i] = p[i] + webIn[i] * width * 0.5;
    spot2[i] = q[i] + webIn[i] * width * (pointed ? 0.05 : 0.5);
    spot1[i] = (spot0[i] + spot2[i]) * 0.5 + webIn[i] * hollow;
  }
  const along = Math.sqrt(length2) || 1;
  for (let i = 0; i < 3; i++) {
    const a = (i + 1) % 3,
      b = (i + 2) % 3;
    webNormal[i] = ((q[a] - p[a]) * webIn[b] - (q[b] - p[b]) * webIn[a]) / along;
  }
  layOn(strokeThrough(spot0, spot1, spot2, width, colour, colour, pointed ? 1 : 0, 0.1, lift, levelBody), webNormal);
}
function batWing(build, size, sign, skinColour, boneColour, lift) {
  const broad = build.c1 * size,
    handLength = (0.5 - build.rw) * size * (1 - build.ar),
    frontBroad = broad * 0.52,
    past = frontBroad * 0.5 * pastWrist,
    seed = strokeIndex;
  for (let i = 0; i < 3; i++) {
    fingerEnds[0][i] = wingTip[i];
    fingerEnds[1][i] = wrist[i] + handDirection[i] * handLength * 0.84 + handBack[i] * broad * 0.46;
    fingerEnds[2][i] = wrist[i] + armDirection[i] * broad * 0.08 + armBack[i] * broad * 0.92;
  }
  /* a flat stroke frays at its end: this one runs on under the body, as that of the arm does under the hand */
  ankle[0] = -(build.bb + 0.035) * size;
  ankle[1] = 0;
  ankle[2] = -sign * build.bw * size;
  /* the front edge: the arm, then the longest finger; and the middle of the hand */
  for (let i = 0; i < 3; i++) {
    const behind = armBack[i] * frontBroad * 0.36;
    spot0[i] = shoulder[i] - armDirection[i] * build.rw * size + behind;
    spot2[i] = wrist[i] + armDirection[i] * (past + size * 0.03) + behind * 1.25;
  }
  midPoint(spot0, spot2, spot1);
  layOn(strokeThrough(spot0, spot1, spot2, frontBroad, skinColour, skinColour, 0, 0.1, lift, levelBody), armNormal);
  for (let i = 0; i < 3; i++) {
    spot0[i] = wrist[i] - handDirection[i] * past + handBack[i] * frontBroad * 0.36;
    spot2[i] = wingTip[i];
  }
  midPoint(spot0, spot2, spot1);
  layOn(
    strokeThrough(spot0, spot1, spot2, frontBroad, skinColour, skinColour, 1, 0.1, lift + 0.001, levelBody), handNormal
  );
  for (let i = 0; i < 3; i++) {
    spot0[i] = wrist[i] - (handBack[i] + armBack[i]) * broad * 0.02;
    spot2[i] = wrist[i] + ((fingerEnds[1][i] + fingerEnds[2][i]) * 0.5 - wrist[i]) * 0.8;
  }
  midPoint(spot0, spot2, spot1);
  layOn(
    strokeThrough(spot0, spot1, spot2, broad * 0.62, skinColour, skinColour, 0, 0.1, lift + 0.001, levelBody),
    sheetNormal
  );
  web(fingerEnds[2], ankle, broad * 0.6, broad * 0.13, skinColour, lift, false);
  web(fingerEnds[1], fingerEnds[2], broad * 0.46, broad * 0.09, skinColour, lift + 0.001, false);
  web(fingerEnds[1], fingerEnds[0], broad * 0.42, broad * 0.05, skinColour, lift + 0.001, true);
  strokeIndex = seed + 6;
  for (let i = 0; i < 3; i++) spot0[i] = shoulder[i];
  layOn(
    strokeThrough(
      spot0, midPoint(spot0, wrist, spot1), wrist, size * 0.02, boneColour, boneColour, 0, 0.2, lift + 0.006, levelFins
    ), armNormal
  );
  /* a small bat shows its arm and its longest finger only */
  for (let j = 0; j < (build.small ? 1 : 3); j++)
    layOn(
      strokeThrough(
        wrist, midPoint(wrist, fingerEnds[j], spot1, 0.46), midPoint(wrist, fingerEnds[j], spot2, 0.92), size * 0.014,
        boneColour, boneColour, 1, 0.2, lift + 0.006, levelFins
      ), j < 2 ? handNormal : armNormal
    );
}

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
  /* sheds: of one that has touched down, the body has gone over into that of the bird that stands there (landed, in
     fauna.js); the wings beat on */
  const bodyOpacity = opacity * (1 - (animal.sheds || 0));
  strokeOpacity = bodyOpacity;
  strokeBirth = birth;
  strokeSeed = animal.seed;
  strokeIndex = 0;
  dim = animal.dim || 1;
  /* THE WINGS CARRY IT: as they push down the body goes up, and it sinks as they come up again. The head on its neck is
     kept steadier than that */
  const heaves = heaveOf(beatAt(animal.cycle - 0.07, build.down), build.hz, size, animal.am * (1 - (animal.sit || 0)));
  originX = animal.x;
  originY = animal.y + heaves;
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
  /* one that sits: its spread wings go, and the folded ones come along its sides; an upright one is fluffed up. What of
     it is seen is lit as what faces the eye */
  const sits = animal.sit || 0,
    spread = 1 - smooth(0.3, 0.9, sits),
    folded = smooth(0.1, 0.7, sits),
    stout = 1 + 0.28 * folded * Math.min(1, build.sits),
    facing = folded > 0 ? lit(FULL_LIGHT, unit(toEye[0], toEye[1] + 0.5, toEye[2]), 1, originY) : null,
    lightHere = (up, right) => (facing ? mix3(lightAt(0, up, right), facing, folded) : lightAt(0, up, right)),
    topLight = lightHere(1, 0),
    bellyLight = lightHere(-1, 0),
    sideLight = lightHere(0.2, side),
    bellySideLight = mix3(bellyLight, sideLight, 0.6);
  /* far off, small birds beat their wings less far, or they would sparkle; a large one beats as far as it does */
  const damp = build.small ? lerp(0.45, 1, levelBody) : 1;
  /* THE BODY: along it, as deep as it is from the side and as wide as it is from below or above; head-on, across. The
     far mark of a bird is this and its two wings, and runs from the tail to the bill so that its length is there; near
     by its parts take over */
  const backLength = build.bb * size,
    frontLength = build.bf * size,
    halfDepth = build.bd * size * stout,
    halfWidth = build.bw * size * stout,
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
  const owl = build.kind === 'owl';
  let neckX, neckY, headX, headY, headAngle;
  if (build.tuck) {
    neckX = frontLength + build.nl * size * 0.25;
    neckY = halfDepth * 0.9;
    headX = neckX + build.hl * size * 0.3;
    headY = neckY - heaves * 0.35;
    headAngle = -0.05;
  } else {
    neckX = frontLength * 0.85 + Math.cos(build.na) * build.nl * size;
    neckY = halfDepth * 0.15 + Math.sin(build.na) * build.nl * size - heaves * 0.6;
    /* (one that sits on the ground draws its head in) */
    headX = neckX + build.hl * size * (owl ? 0.2 : 0.55 - 0.45 * folded);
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
  const passes = build.whir ? 2 : 1;
  strokeOpacity = opacity * spread * (build.whir ? 0.78 : 1);
  for (let pass = 0; pass < 2 * passes && spread > 0; pass++) {
    const k = Math.floor(pass / passes),
      wingSign = k ? side : -side;
    wing(build, size, wingSign, animal.cycle + (pass % passes) * 0.045, animal.am, damp);
    const broadBody = build.c0 * size,
      broadWrist = build.c1 * size,
      broadTip = build.c2 * size,
      fingers = build.fing,
      blunt = fingers > 0 || build.c2 > 0.06 || build.ears > 0,
      handEnd = blunt ? 0.72 : 1,
      /* a pointed wing is one long flick: it is as broad as that stroke is, at the wrist and at the tip too */
      flick = Math.max(broadBody, broadWrist * 1.15);
    if (build.b1) layOutEdged(build, size, handEnd);
    else if (blunt)
      layOutWing(
        build.rw * size, broadBody * (0.88 - 3.6 * build.wave), broadWrist * 0.95 + 0.7 * build.wave * size,
        lerp(broadWrist, broadTip, handEnd) * (fingers ? 0.92 : 0.7), handEnd, build.wave * size
      );
    else layOutWing(build.rw * size, flick, flick * 0.775, flick * 0.1, 1);
    if (build.angled) angledBroad = Math.max(broadBody, broadWrist);
    /* which side of it faces the eye, and the light on it */
    const wingFacing = setNormal(armNormal[0], armNormal[1], armNormal[2]),
      wingLight =
        wingFacing >= 0
          ? lit(FULL_LIGHT, [normal[0], normal[1], normal[2]], 1, originY)
          : mix3(lit(FULL_LIGHT, [-normal[0], -normal[1], -normal[2]], 1, originY), sideLight, 0.6),
      upperShown = wingFacing >= 0,
      wingDim = k ? 1 : 0.86;
    /* a bat's wing is one skin (build.ears: a bat) */
    const foreColour = shade(build.ears ? colours.fl : upperShown ? colours.fore : colours.lin, wingLight, wingDim),
      flightColour = shade(upperShown ? colours.fl : colours.flu, wingLight, wingDim),
      handColour = shade(upperShown ? colours.hand : colours.handu, wingLight, wingDim),
      tipColour = colours.tip ? shade(colours.tip, wingLight, wingDim) : handColour,
      wingColour = mix3(foreColour, flightColour, 0.4);
    const wingLift = k ? 0.012 : 0;
    strokeIndex = 2 + k * 20;
    if (blunt) {
      /* far: the wing as one mark; nearer by its bands take over */
      onWing(
        0, 0.5, 1.25, 0.5, (broadBody + broadWrist) * 0.46, wingColour, colours.tip ? tipColour : wingColour, 1, 0.25,
        wingLift, Math.max(farShare, 0.02), animal.tilt
      );
    } else if (build.angled) {
      /* far: one mark from the body to the tip; nearer by the arm and the hand take over */
      wingSpot(0, 0.45, spot0);
      wingSpot(0.5, 0.4, spot1);
      wingSpot(1, 0.5, spot2);
      layOn(
        strokeThrough(
          spot0, spot1, spot2, angledBroad * 0.95, wingColour, colours.tip ? tipColour : wingColour, 1, 0.25, wingLift,
          Math.max(1 - levelBody, 0.02)
        ), sheetNormal, animal.tilt
      );
      if (levelBody > 0) angledWing(angledBroad, flightColour, handColour, wingLift);
    } else {
      /* a pointed wing is one mark at every distance, and with it one clean edge before and behind */
      onWing(
        0, 0.5, 1, 0.5, flick, mix3(wingColour, flightColour, levelBody),
        mix3(colours.tip ? tipColour : wingColour, handColour, levelBody), 1, 0.2, wingLift, 1, animal.tilt
      );
    }
    if (levelBody <= 0) continue;
    if (build.ears) {
      strokeIndex = 3 + k * 20;
      batWing(
        build, size, wingSign, flightColour, shade(mix3(colours.fl, colours.und, 0.25), wingLight, wingDim), wingLift
      );
      continue;
    }
    /* a broad wing in bands, side by side, each running on from the body over the wrist to where the fingers begin: the
       last of them is the back edge */
    /* the white tips of the long feathers, a pale hem along the back of the wing (hem: its colour) */
    if (def.hem) {
      strokeIndex = 180 + k;
      onWing(0.16, 0.97, 0.98, 0.95, 0.045 * size, shade(def.hem, above ? topLight : bellySideLight), shade(def.hem,
        above ? topLight : bellySideLight), 0, 0.2, wingLift + 0.004, levelBody);
    }
    if (edged) edgedWing(flightColour, handColour, wingLift, 140 + k * 20);
    else if (blunt) {
      const broadest = Math.max(broadBody, broadWrist),
        bands = broadest > 0.21 * size ? 3 : 2,
        share = 1.42 / bands;
      for (let j = 0; j < bands; j++) {
        strokeIndex = 3 + k * 20 + j;
        const s = share / 2 + (1 - share) * (j / (bands - 1));
        onWing(0, s, 1.02, s, broadest * share, flightColour, handColour, 0, 0.1, wingLift, levelBody);
      }
    }
    /* the coverts along the front (the lining below), narrowing toward the hand */
    strokeIndex = 6 + k * 20;
    onWing(
      0, 0.27, build.angled ? 0.6 : 0.84, 0.2, (blunt ? broadBody : angledBroad || flick) * 0.5, foreColour,
      times(foreColour, 1.04), 1, 0.2, wingLift + 0.008, levelBody
    );
    /* NEAR BY: the long feathers, each from its rounded tip on the back edge in to the middle of the wing, where it
       ends under the coverts: broad enough to overlap, so that the edge is one line, a little scalloped. Toward the tip
       they fan out. Not on the small birds: a clean outline */
    if (levelFins > 0 && !build.small) {
      const count = 9,
        last = blunt ? 1 : 0.9,
        step = ((last - 0.13) / count) * (0.5 - build.rw) * size * (0.4 + 0.6 * handEnd);
      for (let j = 0; j < count; j++) {
        const t = 0.13 + ((last - 0.13) * (j + 0.5)) / count,
          broad = edged
            ? breadthAt(t)
            : blunt ? lerp(broadWrist, broadTip, Math.max(0, t - 0.5)) : (angledBroad || flick) * (1 - 0.9 * t * t),
          colour = t < 0.5 ? flightColour : handColour,
          /* on an angled wing each keeps to its own side of the wrist */
          inner = angledBroad && t > 0.5 ? Math.max(0.501, t - 0.17) : t * 0.9;
        strokeIndex = 100 + k * 20 + j;
        onWing(
          t, 0.98, inner, 0.36, Math.min(step * 1.9, broad * (angledBroad ? 0.48 : 0.62)),
          times(colour, j % 2 ? 1 : 0.94), times(colour, 0.94), 1, 0.2, wingLift + 0.004, levelFins
        );
      }
    }
    /* the dark tips of the long feathers (a gull's, a snow goose's) */
    if (colours.tip && !blunt) {
      strokeIndex = 11 + k * 20;
      onWing(
        0.7, 0.5, 1.01, 0.5, angledBroad ? angledBroad * 0.84 : flick * 0.54, tipColour, tipColour, 1, 0.15,
        wingLift + 0.012, levelBody
      );
    }
    /* the end of a blunt wing: long feathers spread like fingers, each narrowing to its tip, those in the middle the
       longest and the last ones no longer than the back edge they join; or closed (a heron's, a lapwing's), side by
       side with round ends */
    if (blunt) {
      const count = fingers || 3,
        broadBase = edged ? broadTip : lerp(broadWrist, broadTip, handEnd),
        reach = (build.fl + (1 - handEnd) * (0.5 - build.rw) * (1 - build.ar)) * size;
      for (let j = 0; j < count; j++) {
        const s = j / (count - 1),
          angle = fingers ? -0.06 + s * 0.72 : -0.1 + s * 0.95,
          cosAngle = Math.cos(angle),
          sinAngle = Math.sin(angle),
          length =
            reach *
            (fingers ? 0.6 + 0.42 * Math.sin(PI * (0.2 + 0.74 * s)) : 0.35 + 0.65 * Math.sin(PI * (0.14 + 0.72 * s))),
          root = -broadBase * 0.45,
          /* the finger bends up a little at its end as the air lifts it */
          bend = fingers ? length * 0.1 * (1 - animal.am) : 0;
        wingSpot(1, 0.06 + 0.84 * s, spot1);
        for (let i = 0; i < 3; i++) {
          const direction = handDirection[i] * cosAngle + handBack[i] * sinAngle;
          spot0[i] = spot1[i] + direction * root;
          spot2[i] = spot1[i] + direction * length + handNormal[i] * bend;
        }
        midPoint(spot0, spot2, spot1);
        strokeIndex = 12 + k * 20 + j;
        layOn(
          fingers
            ? strokeThrough(
              spot0, spot1, spot2, (broadBase / count) * 1.15, handColour, tipColour, 2, 0.15, wingLift + 0.003,
              levelBody
            )
            : strokeThrough(
              spot2, spot1, spot0, (broadBase / count) * 1.9, tipColour, handColour, 1, 0.15, wingLift + 0.003,
              levelBody
            ), handNormal
        );
      }
    }
    /* below: a dark patch at the wrist (an osprey's, a buzzard's); on a nighthawk's narrow hand a pale bar across it */
    if (colours.carpal && !upperShown && levelFins > 0) {
      const patchColour = shade(colours.carpal, wingLight, wingDim);
      strokeIndex = 19 + k * 20;
      if (build.small)
        onWing(0.68, 0.05, 0.65, 0.95, size * 0.035, patchColour, patchColour, 0, 0.3, wingLift + 0.011, levelFins);
      else
        onWing(
          0.42, 0.25, 0.6, 0.2, broadWrist * 0.35, patchColour, patchColour, 2, 0.3, wingLift + 0.011, levelFins
        );
    }
  }
  strokes = bodyStrokes;
  if (levelBody <= 0) return;
  strokeOpacity = bodyOpacity;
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
  /* a hen's breast of her own (a frigatebird's is white) */
  if (build.hen && !animal.male) {
    const breastColour = shade(build.hen, bellySideLight);
    strokeIndex = 56;
    stroke(
      -backLength * 0.3, -halfDepth * 0.4, 0, frontLength * 0.35, -halfDepth * 0.45, 0, frontLength * 1.05,
      -halfDepth * 0.1, 0, lerp(halfDepth, halfWidth * 1.7, upSeen), breastColour, breastColour, 2, 0.25, 0.034,
      levelBody * (1 - smooth(0, 0.5, facingUp))
    );
  }
  /* ONE THAT SITS: its feet, and the folded wings down its two sides from the shoulder to over the tail; of the far one
     as much as the body leaves to be seen */
  if (folded > 0) {
    const lean = animal.pitch || 0,
      downF = -Math.sin(lean),
      downU = -Math.cos(lean),
      reach = sitsAt(build) * size,
      foldedColour = mix3(shade(colours.cov, sideLight), shade(colours.fl, sideLight), 0.35),
      legColour = shade(mix3(colours.und, colours.leg, 0.35), sideLight, 0.85),
      sideSeen = smooth(0.25, 0.6, Math.abs(facingRight));
    for (let k = 0; k < 2; k++) {
      const sign = k ? side : -side,
        out = sign * halfWidth * 0.78,
        lift = k ? 0.0335 : lerp(0.0335, -0.02, sideSeen);
      strokeIndex = 170 + k * 4;
      if (build.sits > 0.5)
        stroke(
          downF * reach * 0.35, downU * reach * 0.35, sign * halfWidth * 0.4, downF * reach * 0.7, downU * reach * 0.7,
          sign * halfWidth * 0.42, downF * reach + size * 0.012, downU * reach, sign * halfWidth * 0.45, size * 0.035,
          legColour, legColour, 0, 0.2, 0.01, folded * levelBody
        );
      stroke(
        frontLength * 0.75, halfDepth * 0.35, out * 0.8, -backLength * 0.35, halfDepth * 0.3, out,
        -backLength - tailLength * 0.55, halfDepth * 0.25, out * 0.35, halfDepth * 1.35, foldedColour,
        times(foldedColour, 0.82), 2, 0.25, lift, folded * levelBody
      );
      stroke(
        frontLength * 0.6, halfDepth * 0.6, out * 0.75, 0, halfDepth * 0.6, out * 0.95, -backLength * 0.7,
        halfDepth * 0.45, out * 0.8, halfDepth * 0.8, shade(colours.fore, sideLight),
        shade(colours.fore, sideLight, 0.92), 2, 0.3, lift + 0.0005, folded * levelFins
      );
    }
  }
  /* the neck and the head on it, the bill; a tucked neck bulges under the chin */
  const neckColour = build.tuck ? bodyColour : headColour,
    billColour = shade(colours.bill, sideLight);
  if (owl) {
    /* no neck: the shoulders run on into a head as broad as they are */
    strokeIndex = 52;
    stroke(
      -backLength * 0.35, halfDepth * 0.1, 0, headX * 0.4, halfDepth * 0.2, 0, headX + headLength * 0.5,
      headY + headDepth * 0.05, 0, headDepth * 1.7, bodyColour, mix3(bodyColour, headColour, 0.5), 2, 0.2, 0.032,
      levelBody
    );
  } else if (build.nl > 0) {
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
    billY, 0, headDepth * (owl ? 1.45 : 1.35), headColour, headColour, owl ? 3 : 2, 0.25, 0.033, levelBody
  );
  if (colours.stripe) {
    const stripeColour = shade(colours.stripe, sideLight),
      out = build.nw * size * 0.45;
    strokeIndex = 57;
    stroke(
      headX - headLength * 0.05, headY + headDepth * 0.15, side * out, lerp(frontLength, headX, 0.55),
      lerp(halfDepth * 0.25, headY, 0.55) + build.nw * size * 0.15, side * out, frontLength * 0.8, halfDepth * 0.45,
      side * out, build.nw * size * 0.85, stripeColour, stripeColour, 2, 0.2, 0.0345,
      levelBody * (1 - smooth(0.8, 0.97, upSeen))
    );
  }
  if (colours.cap) {
    const capColour = shade(colours.cap, sideLight);
    strokeIndex = 58;
    stroke(
      headX - headLength * 0.3, headY + headDepth * 0.42, 0, headX + headLength * 0.05, headY + headDepth * 0.5, 0,
      headX + headLength * 0.45, headY + headDepth * 0.15, 0, headDepth * 0.55, capColour, capColour, 2, 0.2, 0.0355,
      levelFins * (above ? 1 : 1 - smooth(0.5, 0.8, upSeen))
    );
  }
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
    } else if (build.bill === 'macaw') {
      /* it curves over and down to its point; under it the lower half, short */
      stroke(
        billX - headLength * 0.05, billY - billWidth * 0.35, 0, billX + billLength * 0.25, billY - billWidth * 0.6, 0,
        billX + billLength * 0.35, billY - billWidth * 0.95, 0, billWidth * 0.8, times(billColour, 0.8), billColour, 2, 0.2, 0.0335,
        levelBody
      );
      stroke(
        billX - headLength * 0.22, billY + billWidth * 0.3, 0, billX + billLength * 0.95, billY + billWidth * 0.35, 0,
        billX + billLength * 0.75, billY - billWidth * 1.5, 0, billWidth * 1.15, billColour, times(billColour, 0.85), 1, 0.2, 0.034,
        levelBody
      );
    } else if (build.bill === 'great') {
      /* a toucan's: deep, orange, its ridge redder, a black band at its root and a black spot at its end */
      const dark = shade([0.03, 0.03, 0.035], sideLight),
        red = shade([0.86, 0.2, 0.03], sideLight),
        at = (share, drop) => [billX + (tipX - billX) * share, billY + (tipY - billY) * share - drop * billWidth],
        part = (p0, p1, p2, width, c1, shape, lift, opacity) =>
          stroke(p0[0], p0[1], 0, p1[0], p1[1], 0, p2[0], p2[1], 0, width, c1, times(c1, 0.92), shape, 0.2, lift, opacity);
      part(at(-0.04, 0.05), at(0.5, 0), at(0.98, 0.5), billWidth, billColour, 2, 0.034, levelBody);
      part(at(0, -0.05), at(0.35, 0.02), at(0.75, 0.15), billWidth * 1.02, billColour, 2, 0.0342, levelBody);
      part(at(0.05, -0.36), at(0.5, -0.38), at(0.9, 0.05), billWidth * 0.24, red, 2, 0.0346, levelFins);
      part(at(0.8, 0.1), at(0.92, 0.3), at(1, 0.75), billWidth * 0.62, dark, 2, 0.0348, levelBody);
      part(at(0.01, -0.45), at(-0.01, 0.05), at(0.01, 0.5), billLength * 0.09, dark, 0, 0.035, levelFins);
    } else if (build.bill === 'casque') {
      /* the bill, pale, bent down to its point; on its root the casque, red to yellow, that turns up at its end like a
         horn (a rhinoceros hornbill's) or runs level to a blunt end (a pied hornbill's) */
      const [high, turned] = build.casque,
        tall = high * size,
        horn = shade(def.casque || colours.bill, sideLight),
        hornEnd = shade(def.casque2 || colours.bill, sideLight),
        root = shade(def.casque ? mix3(def.casque, colours.bill, 0.45) : colours.bill, sideLight);
      stroke(
        billX - headLength * 0.25, billY - billWidth * 0.1, 0, billX + billLength * 0.5, billY + billWidth * 0.12, 0, billX + billLength,
        billY - billWidth * 1.15, 0, billWidth * 1.3, root, billColour, 1, 0.2, 0.034, levelBody
      );
      stroke(
        billX - headLength * 0.5, billY + billWidth * 0.75, 0, billX + billLength * 0.22, billY + billWidth * 0.95 + tall * 0.15, 0,
        billX + billLength * (turned ? 0.52 : 0.58), billY + billWidth * (turned ? 1.1 : 0.7) + tall * turned, 0,
          tall * (turned ? 0.62 : 0.8), horn,
        hornEnd, turned ? 2 : 0, 0.2, 0.0345, levelBody
      );
      if (def.casqueline) {
        const line = shade(def.casqueline, sideLight);
        stroke(
          billX - headLength * 0.1, billY + billWidth * 0.5, 0, billX + billLength * 0.2, billY + billWidth * 0.6, 0,
            billX + billLength * 0.42,
          billY + billWidth * 0.62, 0, billWidth * 0.26, line, line, 2, 0.2, 0.0352, levelFins
        );
      }
    } else if (build.bill === 'skim') {
      const dark = shade([0.04, 0.035, 0.035], sideLight),
        blade = (length, drop, colour, end, lift) =>
          stroke(
            billX - headLength * 0.2, billY - drop * billWidth * 0.4, 0, billX + billLength * length * 0.5,
            billY - drop * billWidth * 0.7, 0, billX + billLength * length, billY - drop * billWidth, 0, billWidth * 1.2, colour, end, 1,
            0.2, lift, levelBody
          );
      blade(1.2, 0.6, billColour, dark, 0.034);
      blade(0.85, -0.2, billColour, dark, 0.0345);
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
    } else if (form !== 'pins') {
      /* a fan, a square end, a wedge: feathers from their round ends in to the root, where they meet; the middle one
         the longest but in the square one */
      const wide = form === 'fan' ? 1 : form === 'square' ? 0.85 : 0.72,
        shorter = form === 'fan' ? 0.06 : form === 'square' ? -0.02 : 0.28;
      /* a bat has no more than the middle one */
      for (let j = build.ears ? 2 : 0; j < 3; j++) {
        const sign = j === 2 ? 0 : 1 - 2 * j;
        tailStroke(
          t1 + tailLength * (sign ? shorter : 0), sign * tailWidth * 0.55 * wide, (t0 + t1) * 0.5,
          sign * tailWidth * 0.36 * wide, t0, sign * tailWidth * 0.1, tailWidth * wide * 1.3, 1, sign ? 0.02 : 0.021
        );
      }
    }
    /* a black band across a white tail, near its end (band: its colour) */
    if (def.band) {
      const bandColour = above ? shade(def.band, topLight) : shade(def.band, bellySideLight),
        at = lerp(t0, t1, 0.72),
        reach = tailWidth * 1.02;
      strokeIndex = 68;
      layOn(
        stroke(
          at + tailLength * 0.05, 0, -reach, at, 0, 0, at + tailLength * 0.05, 0, reach, tailLength * 0.24, bandColour, bandColour, 0, 0.2,
            0.024,
          levelBody
        ), tailUp
      );
    }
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
  /* the feet of a goose that comes down, let down and held out before it (fly) */
  if (animal.feet > 0.01) {
    const legColour = shade(colours.leg, sideLight),
      down = animal.feet;
    strokeIndex = 72;
    for (let sign = -1; sign <= 1; sign += 2) {
      const hipX = -backLength * 0.25,
        out = halfWidth * 0.5 * sign,
        footX = lerp(-backLength * 0.6, backLength * 0.3, down),
        footY = -halfDepth * (0.8 + 1.1 * down);
      stroke(
        hipX, -halfDepth * 0.6, out, (hipX + footX) * 0.5 - backLength * 0.06, (footY - halfDepth * 0.6) * 0.5, out,
        footX, footY, out, 0.018 * size, legColour, legColour, 0, 0.25, 0.022, levelFins * smooth(0, 0.3, down)
      );
      stroke(
        footX - 0.008 * size, footY, out, footX + 0.016 * size, footY + 0.008 * size, out, footX + 0.045 * size,
        footY + 0.022 * size, out, 0.032 * size, legColour, legColour, 2, 0.25, 0.023, levelFins * smooth(0, 0.3, down)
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
  if (colours.face && !owl) {
    const faceColour = shade(colours.face, sideLight);
    strokeIndex = 80;
    stroke(
      headX - headLength * 0.25, headY, 0, headX, headY + headDepth * 0.05, 0, headX + headLength * 0.45, billY, 0,
      headDepth * 1.2, faceColour, faceColour, 2, 0.3, 0.035, levelFins
    );
  }
  if (owl) {
    /* the disc of the face: flat, looking ahead, a shade paler than the head; from the side its edge is the front of
       the head. The two eyes in it look ahead too */
    const discColour = shade(colours.face || mix3(colours.hd, colours.und, 0.6), sideLight, 1.05),
      eyeColour = times(shade(colours.hd, sideLight), 0.12),
      /* one that sits looks level, whatever its body does, and turns its head from side to side; places on the face by
         how far before the head, how far up it and how far to its right */
      nod = sits * (animal.pitch || 0),
      turn = sits * 0.9 * clamp(1.8 * Math.sin(time * 0.37 + animal.ph) * Math.cos(time * 0.13 + animal.ph * 3), -1, 1),
      gaze = [Math.cos(nod) * Math.cos(turn), -Math.sin(nod) * Math.cos(turn), Math.sin(turn)],
      crown = [Math.sin(nod), Math.cos(nod), 0],
      across = [-Math.cos(nod) * Math.sin(turn), Math.sin(nod) * Math.sin(turn), Math.cos(turn)],
      onFace = (before, up, right, out) => {
        for (let k = 0; k < 3; k++)
          out[k] = (k === 0 ? headX : k === 1 ? headY : 0) + gaze[k] * before + crown[k] * up + across[k] * right;
        return out;
      },
      faceAt = headLength * 0.36,
      eyesSeen = levelDetail * smooth(0.1, 0.4, setNormal(gaze[0], gaze[1], gaze[2]));
    strokes = flatStrokes;
    strokeIndex = 80;
    layOn(
      strokeThrough(
        onFace(faceAt, headDepth * 0.62, 0, spot0), onFace(faceAt + headLength * 0.05, 0, 0, spot1),
        onFace(faceAt - headLength * 0.05, -headDepth * 0.62, 0, spot2), headDepth * 1.3, discColour, discColour, 3, 0.2,
        0.034, levelFins
      ), gaze, 0.3
    );
    strokes = bodyStrokes;
    for (let sign = -1; sign <= 1; sign += 2) {
      strokeIndex = 83 + sign;
      const out = sign * headDepth * 0.27,
        tall = 0.06 + 0.09 * sits;
      strokeThrough(
        onFace(faceAt, headDepth * (0.14 + tall), out, spot0), onFace(faceAt, headDepth * 0.14, out, spot1),
        onFace(faceAt, headDepth * (0.14 - tall), out, spot2), headDepth * 0.24, eyeColour, eyeColour, 3, 0.3, 0.04,
        eyesSeen
      );
    }
    return;
  }
  if (build.gape) {
    /* the bare skin of a macaw: a curve behind the lower half of its bill, and a ring round the eye */
    const skin = shade(build.gape, sideLight),
      out = side * headDepth * 0.42;
    strokeIndex = 84;
    stroke(
      headX + headLength * 0.3, headY - headDepth * 0.02, out, headX + headLength * 0.24, headY - headDepth * 0.25, out,
      headX + headLength * 0.36, headY - headDepth * 0.48, out, headDepth * 0.2, skin, skin, 2, 0.2, 0.0362, levelFins
    );
    stroke(
      headX - headLength * 0.02, headY + headDepth * 0.24, out, headX + headLength * 0.1, headY + headDepth * 0.26, out,
      headX + headLength * 0.22, headY + headDepth * 0.24, out, headDepth * 0.5, skin, skin, 3, 0.2, 0.0365,
      levelFins * (1 - smooth(0.6, 0.9, upSeen))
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
