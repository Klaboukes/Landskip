/* SUPPLE: what a living body does that a thing on rails does not. One set of sums for every family, so that all of
   them move by one rule: - a foot leaves the ground softly, is highest early in its way and is set down softly
   (liftOf); - a body rides on its feet: it is highest over a straight leg and lowest between two steps, and it leans
   over the feet that carry it (carried); - what stirs without a purpose (a tail, a head that looks about, the sway of
   one that stands) keeps no time: it is slow and quick by turns (drift); - what beats rests now and then, for no two
   spells the same (spells); - a wing that pushes down lifts the body (heaveOf). All of it is told from where the
   animal is and what time it is: nothing here is kept, and nothing changes the world. What a body adds is added where
   it is painted, never to where the animal is said to be: the eye follows that. */
const PI = Math.PI;

/* how high a foot is on its way (swing: 0 it leaves the ground, 1 it comes down): from 0 up to 1 and back, with no
   speed at either end. A half round, which it was, kicks off and stamps down. The top comes at .42: a foot is drawn
   up quickly and put down with care */
export function liftOf(swing) {
  if (swing <= 0 || swing >= 1) return 0;
  const rise = Math.sin(PI * Math.pow(swing, 0.8));
  return rise * rise;
}

/* A slow stir with no beat to it: three waves whose lengths share no measure, each animal with its own (own: its
   seed, 0 to 1; which: another number for each thing of it that stirs). rate: how fast, in radians a second. Between
   -1 and 1, mostly within half of that. driftSpeed is how fast it goes at that moment, a second */
const FIRST = 0.55,
  SECOND = 0.3,
  THIRD = 0.15;
export function drift(time, own, which, rate) {
  const at = own * 91.7 + which * 17.3,
    pace = rate * (0.85 + 0.3 * (own * 7.13 + which * 0.37 - Math.floor(own * 7.13 + which * 0.37)));
  return (
    FIRST * Math.sin(time * pace + at) + SECOND * Math.sin(time * pace * 1.618 + at * 2.3) +
    THIRD * Math.sin(time * pace * 2.879 + at * 3.7)
  );
}
export function driftSpeed(time, own, which, rate) {
  const at = own * 91.7 + which * 17.3,
    pace = rate * (0.85 + 0.3 * (own * 7.13 + which * 0.37 - Math.floor(own * 7.13 + which * 0.37)));
  return pace * (
    FIRST * Math.cos(time * pace + at) + SECOND * 1.618 * Math.cos(time * pace * 1.618 + at * 2.3) +
    THIRD * 2.879 * Math.cos(time * pace * 2.879 + at * 3.7)
  );
}

/* A clock for what comes and goes in spells (a bird that beats and glides), in radians: it runs on, never back, now
   slower and now faster, so that the sine of it is as often high as a plain sine is but no two spells are as long */
export const spells = (time, own, rate) =>
  time * rate + own * 5 + 1.1 * Math.sin(time * rate * 0.43 + own * 13) + 0.8 * Math.sin(time * rate * 0.27 + own * 29);

/* THE BODY OVER ONE PAIR OF FEET. feet: as they are kept, nine numbers each (waders.js, beasts.js): x, z, height, and
   at 6 how far into its swing it is. left, right: which two; along: how far before the animal the pair belongs, in
   metres; leg: how long the leg is. A foot bears as much as it stands: none at the top of its swing. Out:
   carriedSide, how far to the right the middle of what bears it lies; carriedDrop, how much lower the top of the leg
   is than over a straight one (a leg that leans reaches less high) */
export let carriedSide = 0,
  carriedDrop = 0;
export function carried(feet, left, right, x, z, aheadX, aheadZ, along, leg) {
  let borne = 0.05,
    side = 0,
    drop = 0;
  for (let k = 0; k < 2; k++) {
    const offset = (k ? right : left) * 9,
      dx = feet[offset] - x,
      dz = feet[offset + 1] - z,
      bears = 1 - liftOf(feet[offset + 6]),
      reach = dx * aheadX + dz * aheadZ - along;
    borne += bears;
    side += bears * (dz * aheadX - dx * aheadZ);
    drop += bears * Math.min(reach * reach, leg * leg * 0.36);
  }
  carriedSide = side / borne;
  carriedDrop = drop / (borne * 2 * leg);
}

/* how much of that is seen in one that steps so often a second: a crane rocks as it stalks, a ptarmigan that patters
   along holds its body still over its feet. slow: how often a step goes that is still taken at leisure */
export const easeOf = (steps, slow) => 1.25 / (1 + (steps / slow) ** 2);

/* how far a beating wing lifts the body, in metres, up from where it hangs: beat is where the wing is (1 its top, -1
   its bottom), hz how often it beats, span the bird from tip to tip, amount how much of a full beat it is. What the
   beat can lift falls with the square of how often it comes: a pelican heaves, a starling does not */
export const heaveOf = (beat, hz, span, amount) => -beat * amount * Math.min(0.03 * span, 5.5 / (39.5 * hz * hz));

/* A TAIL, about -1 to 1: it swings with the hips at a walk, once a stride, and stirs at no set time when the animal
   stands; the end of it does so a little later than the root (late: seconds) */
export function swishOf(time, animal, late = 0) {
  const size = animal.s || 1,
    goes = Math.min(1, ((animal.v || 0) * 1.6) / size);
  return (
    1.35 * drift(time - late, animal.seed, 7, 1.25) * (1 - 0.4 * goes) +
    0.55 * goes * Math.sin(((animal.cycle || 0) - late * 0.45) * PI * 2)
  );
}
