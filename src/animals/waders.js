// The waders: cranes, herons, storks, flamingos, ibises and the small waders of the shore, and the big birds that walk
// the plains on two
// legs (an ostrich, a secretarybird, a roadrunner): how each kind is built, how it walks, and how it is painted.
// A kind is built on one of a few frames (a heron, a crane, a stork ...): how long its legs are, how its body is
// carried, how long its neck
// is and how it folds, its head and its bill. A leg is two bones below the body: from the knee, hidden in the feathers,
// down to the heel,
// the joint that bends backward, and from there to the foot. A foot that is down stays where it was put; the body
// travels on over it until
// that leg's turn comes to step. To feed, the bird leans and its neck reaches down until the bill is in the water or on
// the ground.
// The paint follows the masses of the bird: a body, the folded wings on it, the neck in two parts, a head and a bill;
// what only shows from
// near by comes on top of that, the larger the bird stands on the picture.
import {TAU, SEA, lerp, smooth, times, mix3} from '../world/world.js';
import {put, lie} from '../paint/brush.js';
import {heightAt, normalAt, lit, SUNH, LIGHT, cam, WIND} from '../paint/paint.js';
import {liftOf, drift, easeOf, carried, carriedSide, carriedDrop} from './supple.js';

const random = Math.random,
  PI = Math.PI,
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
const hash = (seed, index) => {
  const value = Math.sin((seed * 91 + index) * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

/* THE FRAMES. All in shares of the kind's size (nature.js: the height of a tall wader standing, the length of a small
   one). tib, tar: the bone from the knee to the heel and from the heel to the foot; kh: how high the knee stands, as a
   share of those two; kx: where the knee is under the body, along it; bl, bd, bw: the body's length, depth and half its
   width; tilt: how steeply the body is carried (0 level, more: breast up); lean, drop: how far it tips forward and
   sinks when it feeds;
   nbf, nbu: where the neck leaves the body (along it, up); nl: how long the neck is; nw, nt: how thick at the base and
   under the head; up, rest: where the head is when it looks about and when it rests, from the base of the neck
   (forward, up); bow: how far the neck is folded back when it is shorter than its length; kink: how far each half of it
   bends besides (an S); hl, hd: the head's length and depth; bk, bkw: the bill's length and its width at the base; bc:
   how far the bill curves down (less than 0: up); bill: its form; face, feed: which way the head points when it is up,
   and when it feeds;
   fth: how far down the leg the feathers go; tw: the leg's width; toe: how long the toes are; lat: how far from the
   middle the feet stand; lift: how high a foot is lifted; pace: how fast it walks (times the root of its size, in m/s:
   a crane 0.65 m/s and an ostrich 1.0 at some two steps a second, a heron that hunts 0.3, a secretarybird 0.7); turn:
   how fast it turns; bob: how far its head keeps still while the body walks on (1: it stands still in the air for the
   first part of every step and is then thrust forward, as a heron's, a crane's and an ibis's does); hk: how fast the
   head goes down and up (a heron strikes at more than twice that); pr: how often it probes; mode: how it feeds (stalk,
   peck, probe, sweep, run); tail: short, bustle, long or plume; tln: how long a long tail is (in body lengths), tup:
   how far it is cocked up when the bird stands (a roadrunner's; it lies level when it runs); cap: its crown is a cap
   from the bill to the nape (a night heron's), not a patch; run: how far the body is
   levelled and the neck stretched forward as it goes; str: how long a stride is, in leg lengths (a heron, a crane and a
   stork reach further than the leg alone would let them: the thigh, hidden in the feathers, swings the knee to and
   fro); head: raptor (an eagle's skull over a hooked bill: the secretarybird); crest: crown (golden bristles), quill (a
   secretarybird's), shag (a roadrunner's, raised when it stands); bald: head and neck bare (a marabou). The small
   waders and the roadrunner keep the slow pace they had: at their true one their legs would go fifteen steps a second,
   which is a blur (the owner, 2026-12-16: the true pace is meant for the larger animals). ring: from where
   to where on its neck a collar goes (a jabiru's red one, a screamer's black). Every frame has every number
   (BASE names them all; brisk: how fast it gathers speed and turns): a frame that lacks one costs Firefox time each
   time it is asked for (beasts.js, step 27) */
const BASE = {
  tib: 0.21, tar: 0.2, kh: 0.95, kx: 0.05, bl: 0.42, bd: 0.17, bw: 0.07, tilt: 0.45, lean: 0.5, drop: 0.05, nbf: 0.42,
  nbu: 0.2, nl: 0.5, nw: 0.05, nt: 0.032, up: [0.06, 0.3], rest: [0.02, 0.1], bow: 0.75, kink: 0.12, hl: 0.07, hd: 0.04,
  bk: 0.13, bkw: 0.02, bc: 0, bill: 'spear', face: -0.1, feed: -1.3, fth: 0.35, tw: 0.016, toe: 0.075, lat: 0.04,
  lift: 0.05, pace: 0.32, turn: 0.8, bob: 0.9, hk: 4, pr: 2.2, mode: 'stalk', tail: 'short', tln: 0.7, tup: 0, run: 0,
  str: 1.05, thw: 2.6, head: '', crest: '', cap: 0, bald: 0, brisk: 2,
  ring: [0, 0]
};
const BUILD = {
  heron: {str: 1.33},
  crane: {
    tib: 0.25, tar: 0.25, bl: 0.44, bd: 0.2, bw: 0.085, tilt: 0.12, lean: 0.35, nbf: 0.44, nbu: 0.3, nl: 0.42, nw: 0.06,
    nt: 0.035, up: [0.03, 0.34], rest: [0.06, 0.22], bow: -0.25, kink: 0.04, hl: 0.075, hd: 0.045, bk: 0.1, bkw: 0.024,
    face: -0.18, feed: -1.25, fth: 0.3, tw: 0.018, toe: 0.07, pace: 0.6, bob: 0.8, mode: 'peck', tail: 'bustle',
    str: 1.25
  },
  stork: {
    tib: 0.22, tar: 0.23, bl: 0.47, bd: 0.22, bw: 0.1, tilt: 0.22, lean: 0.4, nbf: 0.42, nbu: 0.3, nl: 0.3, nw: 0.075,
    nt: 0.05, up: [0.07, 0.22], rest: [0.08, 0.13], bow: -0.2, kink: 0.05, hl: 0.075, hd: 0.055, bk: 0.2, bkw: 0.045,
    bill: 'heavy', face: -0.5, feed: -1.35, fth: 0.25, tw: 0.024, toe: 0.07, pace: 0.55, bob: 0.7, mode: 'peck',
    str: 1.25
  },
  /* from the heel to the foot a greater flamingo has 28 (a hen) to 34 cm, and its thigh is feathered a good way down:
     at .28 of its height, and bare to the body, all of them stood on stilts (the owner, 2026-12-26) */
  flamingo: {
    tib: 0.25, tar: 0.24, bl: 0.36, bd: 0.18, bw: 0.085, tilt: 0.05, lean: 0.2, drop: 0.03, nbf: 0.44, nbu: 0.3,
    nl: 0.6, nw: 0.036, nt: 0.03, up: [0.07, 0.38], rest: [-0.02, 0.2], bow: 0.9, kink: 0.2, hl: 0.055, hd: 0.042, bk: 0.085,
    bkw: 0.034, bc: 0.5, bill: 'bent', face: -0.55, feed: -2.3, fth: 0.26, tw: 0.014, toe: 0.05, pace: 0.4, bob: 0.35,
    mode: 'sweep'
  },
  ibis: {
    tib: 0.17, tar: 0.16, bl: 0.44, bd: 0.2, bw: 0.09, tilt: 0.18, lean: 0.5, nbf: 0.42, nbu: 0.25, nl: 0.36, nw: 0.055,
    nt: 0.04, up: [0.1, 0.24], rest: [0.06, 0.14], bow: 0.5, kink: 0.08, hl: 0.07, hd: 0.045, bk: 0.24, bkw: 0.022,
    bc: 0.7, bill: 'curve', face: -0.35, feed: -1.3, fth: 0.35, tw: 0.018, toe: 0.07, pace: 0.45, bob: 0.8, pr: 6,
    str: 1.42, mode: 'probe'
  },
  small: {
    tib: 0.12, tar: 0.15, kx: 0.02, bl: 0.52, bd: 0.25, bw: 0.11, tilt: 0.12, lean: 0.35, drop: 0.04, nbf: 0.42,
    nbu: 0.22, nl: 0.13, nw: 0.12, nt: 0.085, up: [0.07, 0.1], rest: [0.04, 0.03], bow: -0.2, kink: 0.02, hl: 0.1,
    hd: 0.075, bk: 0.1, bkw: 0.02, face: -0.1, feed: -1.05, fth: 0.45, tw: 0.02, toe: 0.065, lat: 0.045, lift: 0.04,
    pace: 0.36, turn: 0.4, bob: 0.14, hk: 1.4, mode: 'probe'
  },
  /* a goose, a swan on the land: short legs under a heavy level body, a long neck; it walks on slowly with its bill in
     the grass, cropping (graze), and looks up now and then */
  goose: {
    tib: 0.1, tar: 0.13, bl: 0.66, bd: 0.29, bw: 0.135, tilt: 0.1, lean: 0.16, drop: 0.02, nbf: 0.4, nbu: 0.3, nl: 0.46,
    nw: 0.085, nt: 0.055, up: [0.07, 0.38], rest: [0.02, 0.17], bow: 0.3, kink: 0.05, hl: 0.1, hd: 0.07, bk: 0.075,
    bkw: 0.045, bill: 'heavy', face: -0.12, feed: -1.1, fth: 0.4, tw: 0.034, toe: 0.09, lat: 0.055, lift: 0.035,
    pace: 0.5, turn: 0.8, bob: 0.35, hk: 3, mode: 'graze'
  },
  swan: {
    tib: 0.08, tar: 0.1, bl: 0.6, bd: 0.25, bw: 0.125, tilt: 0.08, lean: 0.14, drop: 0.02, nbf: 0.42, nbu: 0.3,
    nl: 0.66, nw: 0.07, nt: 0.04, up: [0.06, 0.52], rest: [-0.06, 0.2], bow: 0.22, kink: 0.05, hl: 0.085, hd: 0.052,
    bk: 0.075, bkw: 0.034, bill: 'heavy', face: -0.14, feed: -1.1, fth: 0.4, tw: 0.026, toe: 0.08, lat: 0.05,
    lift: 0.03, pace: 0.45, turn: 0.6, bob: 0.2, hk: 2.4, mode: 'graze'
  },
  ostrich: {
    tib: 0.22, tar: 0.24, kh: 0.93, kx: 0.02, bl: 0.47, bd: 0.33, bw: 0.16, tilt: 0.1, lean: 0.25, nbf: 0.42, nbu: 0.24,
    nl: 0.42, nw: 0.052, nt: 0.034, up: [0.06, 0.36], rest: [0.06, 0.25], bow: -0.4, kink: 0.06, hl: 0.066, hd: 0.045,
    bk: 0.05, bkw: 0.032, bill: 'heavy', face: -0.1, feed: -1.2, fth: 0.55, tw: 0.026, thw: 3.4, toe: 0.06, lat: 0.05,
    pace: 0.78, str: 1.7, bob: 0.14, mode: 'peck', tail: 'plume'
  },
  /* an emu: the ostrich's stride under a shaggy round body that hangs down behind like a haycock, the neck feathered
     and thicker, no plumes. It carries its neck a little forward as it goes */
  emu: {
    tib: 0.2, tar: 0.23, kh: 0.93, kx: 0.02, bl: 0.54, bd: 0.38, bw: 0.18, tilt: 0.3, lean: 0.3, nbf: 0.42, nbu: 0.2,
    nl: 0.36, nw: 0.075, nt: 0.04, up: [0.08, 0.31], rest: [0.09, 0.2], bow: -0.35, kink: 0.06, hl: 0.07, hd: 0.05,
    bk: 0.05, bkw: 0.03, bill: 'heavy', face: -0.12, feed: -1.2, fth: 0.6, tw: 0.026, thw: 3.4, toe: 0.07, lat: 0.05,
    pace: 0.78, str: 1.65, bob: 0.14, mode: 'peck', tail: 'short'
  },
  /* the Australian bustard, of the kori's kin: a heavy level body on stout legs, a long thick neck, and its bill
     held up as if the world were beneath it. It stalks, step by step */
  kori: {
    tib: 0.17, tar: 0.2, bl: 0.58, bd: 0.27, bw: 0.125, tilt: 0.14, lean: 0.28, nbf: 0.42, nbu: 0.28, nl: 0.34, nw: 0.085,
    nt: 0.058, up: [0.06, 0.32], rest: [0.05, 0.26], bow: -0.2, kink: 0.04, hl: 0.085, hd: 0.055, bk: 0.07, bkw: 0.028,
    face: 0.14, feed: -1.1, fth: 0.55, tw: 0.024, thw: 3, toe: 0.05, lat: 0.05, pace: 0.6, str: 1.3, bob: 0.2, mode: 'peck',
    tail: 'long', tln: 0.42, tup: 0.05
  },
  /* a rhea: a haycock of loose feathers on two strong legs, no tail; a slender feathered neck */
  rhea: {
    tib: 0.22, tar: 0.24, kh: 0.93, kx: 0.02, bl: 0.52, bd: 0.31, bw: 0.15, tilt: 0.04, lean: 0.22, nbf: 0.42, nbu: 0.2,
    nl: 0.42, nw: 0.058, nt: 0.036, up: [0.06, 0.35], rest: [0.06, 0.24], bow: -0.4, kink: 0.08, hl: 0.064, hd: 0.044,
    bk: 0.045, bkw: 0.026, bill: 'heavy', face: -0.1, feed: -1.2, fth: 0.7, tw: 0.024, thw: 3.6, toe: 0.055, lat: 0.05,
    pace: 0.75, str: 1.6, bob: 0.14, mode: 'peck', tail: 'short'
  },
  secretary: {
    tib: 0.25, tar: 0.27, bl: 0.42, bd: 0.215, bw: 0.1, tilt: 0.18, lean: 0.3, nbf: 0.42, nbu: 0.28, nl: 0.215,
    nw: 0.088, nt: 0.064, up: [0.07, 0.19], rest: [0.05, 0.13], bow: -0.3, kink: 0.04, hl: 0.1, hd: 0.076, bk: 0.06,
    bkw: 0.044, bill: 'hook', face: -0.12, feed: -1.2, fth: 0.8, tw: 0.02, toe: 0.05, pace: 0.62, bob: 0.5,
    thw: 4, mode: 'peck', tail: 'long', tln: 1.15, head: 'raptor', crest: 'quill'
  },
  roadrunner: {
    tib: 0.12, tar: 0.17, kx: 0.02, bl: 0.6, bd: 0.24, bw: 0.095, tilt: 0.3, run: 0.9, lean: 0.3, nbf: 0.42, nbu: 0.25,
    nl: 0.18, nw: 0.135, nt: 0.1, up: [0.09, 0.14], rest: [0.06, 0.09], bow: -0.3, kink: 0.03, hl: 0.15, hd: 0.1,
    bk: 0.16, bkw: 0.042, bc: 0.3, bill: 'heavy', face: -0.05, feed: -1, fth: 0.45, tw: 0.028, toe: 0.07, lat: 0.05,
    lift: 0.05, pace: 0.4, str: 1.35, turn: 0.4, bob: 0.14, hk: 1.4, mode: 'run', tail: 'long', tln: 1.35, tup: 0.75,
    crest: 'shag'
  },
  /* a sea eagle that sits: upright and heavy, broad shoulders over a wedge of a tail, trousers of feathers down to the
     toes, and an eagle's head drawn in between the shoulders over a bill as deep as the skull. On the ice it walks a
     few steps, and tears at a fish */
  eagle: {
    tib: 0.1, tar: 0.075, kx: 0.02, bl: 0.68, bd: 0.36, bw: 0.17, tilt: 0.95, lean: 0.75, drop: 0.02, nbf: 0.4, nbu: 0.2, nl: 0.17,
    nw: 0.2, nt: 0.15, up: [0.1, 0.13], rest: [0.09, 0.08], bow: -0.1, kink: 0.02, hl: 0.15, hd: 0.125, bk: 0.115, bkw: 0.088, bill: 'hook',
    face: -0.12, feed: -1.15, fth: 0.95, tw: 0.045, thw: 3.1, toe: 0.09, lat: 0.075, lift: 0.04, pace: 0.32, str: 1.3, turn: 0.5, bob: 0.1, hk: 1.6,
    pr: 1, mode: 'peck', tail: 'long', tln: 0.42, tup: -0.35, head: 'raptor'
  },
  /* a grouse, a partridge, a quail: a round heavy body on short legs, a small head on a short neck, a stub of a bill. It
     walks on with its head low, pecking, and stands up to look about */
  /* a bustard: a heavy level body on strong bare legs, a long thick neck held upright, no hind toe */
  bustard: {
    tib: 0.19, tar: 0.21, kx: 0.02, bl: 0.6, bd: 0.27, bw: 0.13, tilt: 0.12, lean: 0.4, drop: 0.03, nbf: 0.38, nbu: 0.2, nl: 0.32,
    nw: 0.1, nt: 0.07, up: [0.05, 0.32], rest: [0.06, 0.14], bow: 0.2, kink: 0.03, hl: 0.1, hd: 0.06, bk: 0.07, bkw: 0.022,
    bill: 'heavy', bc: 0.15, face: -0.05, feed: -1.1, fth: 0.5, tw: 0.026, toe: 0.07, lat: 0.05, lift: 0.05, pace: 0.55, str: 1.35,
    turn: 0.5, bob: 0.2, hk: 2.4, mode: 'peck'
  },
  fowl: {
    tib: 0.13, tar: 0.13, kx: 0.02, bl: 0.74, bd: 0.4, bw: 0.18, tilt: 0.2, lean: 0.4, drop: 0.03, nbf: 0.38, nbu: 0.22, nl: 0.2,
    nw: 0.21, nt: 0.13, up: [0.08, 0.17], rest: [0.05, 0.09], bow: 0.2, kink: 0.03, hl: 0.135, hd: 0.115, bk: 0.05, bkw: 0.04,
    bill: 'heavy', bc: 0.3, face: -0.08, feed: -1.15, fth: 0.5, tw: 0.03, toe: 0.09, lat: 0.055, lift: 0.045, pace: 0.62, str: 1.5,
    turn: 0.6, bob: 0.4, hk: 2.4, mode: 'peck'
  }
};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND = {
  Anser: 'goose', Branta: 'goose', Alopochen: 'goose', Cygnus: 'swan', Ardea: 'heron', Egretta: 'heron',
  Nycticorax: 'heron', Grus: 'crane', Antigone: 'crane', Balearica: 'crane', Ciconia: 'stork', Leptoptilos: 'stork',
  Anastomus: 'stork',
  Phoenicopterus: 'flamingo', Phoeniconaias: 'flamingo', Threskiornis: 'ibis', Plegadis: 'ibis', Nipponia: 'ibis',
  Platalea: 'ibis', Numenius: 'small', Haematopus: 'small', Pluvialis: 'small', Himantopus: 'small',
  Recurvirostra: 'small', Calidris: 'small', Struthio: 'ostrich', Sagittarius: 'secretary', Geococcyx: 'roadrunner',
  Ardeola: 'heron', Nyctanassa: 'heron', Mycteria: 'stork', Eudocimus: 'ibis', Tringa: 'small', Arenaria: 'small', Charadrius: 'small',
  Limosa: 'small', Vanellus: 'small', Porphyrio: 'small', Lagopus: 'fowl', Lyrurus: 'fowl', Perdix: 'fowl', Alectoris: 'fowl',
  Numida: 'fowl', Callipepla: 'fowl', Phasianus: 'fowl', Tympanuchus: 'fowl', Gallus: 'fowl',
  Coua: 'roadrunner', Dromas: 'small', Anhinga: 'heron', Aramus: 'ibis',
  Jabiru: 'stork', Theristicus: 'ibis', Chauna: 'goose', Anhima: 'goose', Hoploxypterus: 'small', Rhea: 'rhea', Jacana: 'small',
  Neotis: 'bustard', Tetrax: 'bustard',
  Tetraogallus: 'fowl',
  Dromaius: 'emu', Ardeotis: 'kori', Ocyphaps: 'fowl', Geophaps: 'fowl',
  Haliaeetus: 'eagle', Phoenicoparrus: 'flamingo', Chloephaga: 'goose', Tinamotis: 'fowl',
  Gallirallus: 'small', Apteryx: 'fowl', Anarhynchus: 'small'
};
const GENERA = {
  /* a jabiru: the tallest of the storks here, a neck that is bare skin, and a bill as heavy as a mason's trowel, turned up */
  Jabiru: {
    bl: 0.45, bd: 0.215, nl: 0.31, nw: 0.085, nt: 0.055, up: [0.07, 0.25], hd: 0.052, bk: 0.21, bkw: 0.056, bc: -0.22, face: -0.3,
    tw: 0.022, ring: [-0.02, 0.24]
  },
  Theristicus: {tib: 0.13, tar: 0.13, bl: 0.52, bd: 0.23, bw: 0.105, nl: 0.27, nw: 0.075, nt: 0.052, bk: 0.2, bkw: 0.022, bc: 0.75, tw: 0.02},
  /* a screamer: as heavy as a goose, high on thick legs, a small head with a ragged crest, a hen's bill */
  Chauna: {
    tib: 0.15, tar: 0.17, bl: 0.6, bd: 0.31, bw: 0.15, tilt: 0.16, nl: 0.27, nw: 0.1, nt: 0.058, up: [0.06, 0.25], rest: [0.03, 0.12],
    hl: 0.085, hd: 0.066, bk: 0.045, bkw: 0.032, toe: 0.12, tw: 0.034, crest: 'quill', ring: [0.42, 0.62], str: 1.75
  },
  /* a horned screamer: heavier still, and in place of the crest one thin quill that stands up from its brow */
  Anhima: {
    tib: 0.14, tar: 0.16, bl: 0.64, bd: 0.32, bw: 0.155, tilt: 0.14, nl: 0.27, nw: 0.1, nt: 0.056, up: [0.08, 0.25], rest: [0.03, 0.12],
    hl: 0.085, hd: 0.066, bk: 0.05, bkw: 0.034, toe: 0.13, tw: 0.036, crest: 'quill', str: 1.7
  },
  /* a jacana: a small hen on stilts, with toes as long as its legs, that share its weight over a leaf */
  Jacana: {
    tib: 0.19, tar: 0.21, bl: 0.52, bd: 0.24, bw: 0.105, tilt: 0.12, nl: 0.19, nw: 0.11, nt: 0.075, up: [0.07, 0.17], rest: [0.05, 0.05],
    hl: 0.1, hd: 0.08, bk: 0.115, bkw: 0.034, bill: 'heavy', tw: 0.02, toe: 0.22, pace: 0.45, mode: 'peck'
  },
  /* an anhinga on its stump: upright, short in the leg, a snake of a neck with a dagger at its end, a long broad tail that
     hangs down. It stands there with its wings held open to dry (openWings) */
  Anhinga: {
    tib: 0.07, tar: 0.08, bl: 0.48, bd: 0.17, bw: 0.075, tilt: 0.78, nl: 0.42, nw: 0.062, nt: 0.042, up: [0.06, 0.33],
      rest: [0.03, 0.14],
    hl: 0.075, hd: 0.045, bk: 0.12, bkw: 0.016, tail: 'long', tln: 0.8, tup: -0.95, tw: 0.024, thw: 2.6, toe: 0.08
  },
  /* a limpkin: a brown wader between a crane and a rail, its long bill a little bent */
  Aramus: {tib: 0.17, tar: 0.19, bl: 0.46, bd: 0.21, nl: 0.3, nw: 0.07, nt: 0.048, bk: 0.17, bkw: 0.026, bc: 0.3,
    tw: 0.022, mode: 'probe'},
  Egretta: {bd: 0.15, bw: 0.06, nw: 0.042, nt: 0.028, bk: 0.12, bkw: 0.016, pace: 0.5, str: 1.55},
  /* a night heron: stocky, on short legs, its thick neck drawn in so that the large head sits on the shoulders */
  Nycticorax: {
    tib: 0.13, tar: 0.14, bl: 0.58, bd: 0.3, bw: 0.125, tilt: 0.38, nl: 0.2, nw: 0.15, nt: 0.115, up: [0.09, 0.1],
    rest: [0.05, 0.04], hl: 0.14, hd: 0.105, bk: 0.14, bkw: 0.038, fth: 0.45, tw: 0.024, str: 1.5, cap: 1
  },
  /* a night heron on longer legs, its neck longer */
  Nyctanassa: {
    tib: 0.17, tar: 0.18, bl: 0.5, bd: 0.23, bw: 0.1, tilt: 0.45, nl: 0.3, nw: 0.09, nt: 0.07, up: [0.08, 0.18], rest: [0.05, 0.06],
    hl: 0.11, hd: 0.085, bk: 0.1, bkw: 0.034, fth: 0.4, tw: 0.02, str: 1.4, cap: 1
  },
  /* the small herons of ponds: hunched and thick in the neck, with a dagger of a bill */
  Ardeola: {
    tib: 0.13, tar: 0.15, bl: 0.54, bd: 0.24, bw: 0.1, tilt: 0.3, nl: 0.32, nw: 0.11, nt: 0.07, up: [0.13, 0.17], rest: [0.08, 0.05],
    hl: 0.12, hd: 0.07, bk: 0.16, bkw: 0.026, tw: 0.02, str: 1.45
  },
  /* its long yellow bill bends down at the tip */
  Mycteria: {bk: 0.23, bkw: 0.04, bc: 0.35, bill: 'curve', nw: 0.06, nt: 0.045, tw: 0.02, mode: 'probe'},
  Eudocimus: {tib: 0.16, tar: 0.16, bk: 0.23, bkw: 0.024},
  /* the shanks: slender, long in the leg, a straight bill longer than the head */
  Tringa: {
    tib: 0.17, tar: 0.2, bl: 0.5, bd: 0.2, bw: 0.09, tilt: 0.14, nl: 0.17, nw: 0.1, nt: 0.065, up: [0.075, 0.14], rest: [0.05, 0.05],
    hl: 0.09, hd: 0.068, bk: 0.155, bkw: 0.018, tw: 0.017
  },
  /* the turnstones: low and stout, a short wedge of a bill */
  Arenaria: {
    tib: 0.09, tar: 0.12, bl: 0.62, bd: 0.29, bw: 0.13, tilt: 0.1, nl: 0.12, nw: 0.15, nt: 0.11, up: [0.08, 0.1], rest: [0.05, 0.04],
    hl: 0.12, hd: 0.095, bk: 0.095, bkw: 0.032, bc: -0.15, tw: 0.024
  },
  Charadrius: {
    tib: 0.1, tar: 0.16, bl: 0.56, bd: 0.27, bw: 0.12, tilt: 0.24, nl: 0.09, nw: 0.14, nt: 0.12, up: [0.05, 0.09], rest: [0.03, 0.04],
    hl: 0.135, hd: 0.115, bk: 0.075, bkw: 0.03, tw: 0.022, mode: 'run'
  },
  Limosa: {
    tib: 0.18, tar: 0.21, bl: 0.48, bd: 0.21, bw: 0.095, tilt: 0.16, nl: 0.2, nw: 0.1, nt: 0.06, up: [0.09, 0.15], rest: [0.06, 0.05],
    hl: 0.085, hd: 0.066, bk: 0.25, bkw: 0.022, bc: -0.18, bill: 'curve', tw: 0.018
  },
  Vanellus: {
    tib: 0.17, tar: 0.21, bl: 0.5, bd: 0.22, bw: 0.1, tilt: 0.26, nl: 0.13, nw: 0.12, nt: 0.09, up: [0.05, 0.13], rest: [0.03, 0.05],
    hl: 0.105, hd: 0.09, bk: 0.075, bkw: 0.026, tw: 0.02, mode: 'run'
  },
  /* a swamphen: a hen's body on long red legs with great toes, a deep red bill with a shield over it */
  Porphyrio: {
    tib: 0.17, tar: 0.19, bl: 0.54, bd: 0.28, bw: 0.125, tilt: 0.2, nl: 0.2, nw: 0.13, nt: 0.09, up: [0.06, 0.18], rest: [0.04, 0.07],
    hl: 0.115, hd: 0.095, bk: 0.085, bkw: 0.056, bill: 'heavy', bc: 0.3, tw: 0.027, toe: 0.13, pace: 0.45, mode: 'peck'
  },
  /* a weka: a brown hen on short strong legs, that carries itself level and flicks its tail */
  Gallirallus: {
    tib: 0.12, tar: 0.13, bl: 0.64, bd: 0.3, bw: 0.14, tilt: 0.12, nl: 0.17, nw: 0.15, nt: 0.1, up: [0.08, 0.13],
      rest: [0.06, 0.05],
    hl: 0.125, hd: 0.1, bk: 0.1, bkw: 0.042, bill: 'heavy', bc: 0.15, tw: 0.034, toe: 0.09, pace: 0.6, mode: 'peck'
  },
  /* a kiwi: a pear of hair without wings or tail, thick legs set far back, a small head low before it, and a bill as
     long as a hand, with which it taps the ground as it goes */
  Apteryx: {
    tib: 0.13, tar: 0.12, kx: -0.04, bl: 0.72, bd: 0.46, bw: 0.2, tilt: 0.3, lean: 0.25, nbf: 0.36, nbu: 0.12, nl: 0.2,
      nw: 0.2, nt: 0.11,
    up: [0.13, 0.04], rest: [0.13, 0], hl: 0.13, hd: 0.1, bk: 0.27, bkw: 0.022, bc: 0.25, bill: 'curve', face: -0.75,
      feed: -1.25, tw: 0.045,
    toe: 0.1, pace: 0.5, bob: 0.2, mode: 'probe'
  },
  /* a wrybill: a plover with a longer bill */
  Anarhynchus: {
    tib: 0.1, tar: 0.16, bl: 0.54, bd: 0.26, bw: 0.115, tilt: 0.22, nl: 0.09, nw: 0.14, nt: 0.12, up: [0.05, 0.09],
      rest: [0.03, 0.04],
    hl: 0.13, hd: 0.11, bk: 0.13, bkw: 0.022, tw: 0.022, mode: 'run'
  },
  /* of the birds of the ground: a pheasant and a junglefowl trail a long tail; a black cock's is short and broad; a
     guineafowl is round-backed, its bare head small on a thin neck; a quail has a plume on its brow */
  Phasianus: {tib: 0.16, tar: 0.16, bl: 0.62, bd: 0.32, nl: 0.27, nw: 0.13, nt: 0.09, up: [0.08, 0.25], tail: 'long', tln: 1.7, tup: 0.12},
  Gallus: {tib: 0.17, tar: 0.17, bl: 0.56, bd: 0.32, nl: 0.27, nw: 0.15, nt: 0.09, up: [0.07, 0.25], tail: 'long', tln: 0.95, tup: 0.6},
  Lyrurus: {bl: 0.68, bd: 0.36, tail: 'long', tln: 0.6, tup: 0.35},
  Numida: {
    tib: 0.17, tar: 0.17, bl: 0.7, bd: 0.4, bw: 0.185, tilt: 0.12, nbu: 0.1, nl: 0.25, nw: 0.1, nt: 0.052, up: [0.1, 0.22], hl: 0.09, hd: 0.075,
    tw: 0.026, str: 1.35
  },
  Callipepla: {crest: 'shag', tilt: 0.3},
  /* pigeons of the dry country, that walk on the ground: a tall thin crest, a small head that nods at every step */
  Ocyphaps: {
    tib: 0.09, tar: 0.1, bl: 0.6, bd: 0.27, bw: 0.13, tilt: 0.14, nl: 0.17, nw: 0.15, nt: 0.09, up: [0.06, 0.14], rest: [0.05, 0.09],
    hl: 0.1, hd: 0.085, bkw: 0.026, tw: 0.022, toe: 0.07, pace: 0.5, bob: 0.9, tail: 'long', tln: 0.85, tup: 0.08, crest: 'shag'
  },
  Geophaps: {
    tib: 0.1, tar: 0.11, bl: 0.68, bd: 0.34, bw: 0.16, tilt: 0.24, nl: 0.17, nw: 0.17, nt: 0.1, up: [0.06, 0.15], rest: [0.05, 0.09],
    hl: 0.11, hd: 0.095, bkw: 0.028, tw: 0.024, toe: 0.07, pace: 0.6, bob: 0.9, tail: 'long', tln: 0.4, tup: 0.1, crest: 'shag'
  },
  /* a coua: a cuckoo that walks, stout and smooth-headed, its broad tail trailed low behind it */
  Coua: {
    bl: 0.58, bd: 0.27, bw: 0.115, tilt: 0.26, bk: 0.1, bkw: 0.036, hl: 0.13, hd: 0.1, tln: 1.25, tup: 0.22, crest: '',
      pace: 0.5, run: 0.4
  },
  /* the crab-plover: a stilt's legs under a stout white body, and a heavy black dagger of a bill */
  Dromas: {
    tib: 0.16, tar: 0.22, bl: 0.5, bd: 0.24, bw: 0.11, tilt: 0.24, nl: 0.15, nw: 0.12, nt: 0.09, up: [0.06, 0.14],
      rest: [0.04, 0.05],
    hl: 0.12, hd: 0.095, bk: 0.14, bkw: 0.042, bill: 'heavy', tw: 0.02, mode: 'run'
  },
  Balearica: {bk: 0.065, bkw: 0.025, crest: 'crown'},
  Leptoptilos: {
    bk: 0.28, bkw: 0.075, bd: 0.24, tilt: 0.35, nl: 0.24, nw: 0.07, up: [0.06, 0.14], rest: [0.06, 0.08], face: -0.7,
    tw: 0.018, thw: 3.4, pace: 0.52, str: 1.32, bald: 1
  },
  Anastomus: {bk: 0.17},
  Phoenicoparrus: {bk: 0.07, bkw: 0.038, tar: 0.26},
  /* a tinamou: a hen without a tail, on a thin neck */
  Tinamotis: {bl: 0.76, bd: 0.42, tilt: 0.12, nl: 0.27, nw: 0.12, nt: 0.075, up: [0.07, 0.23], hl: 0.11, hd: 0.08, bkw: 0.03},
  Phoeniconaias: {bk: 0.075},
  Platalea: {bill: 'spoon', bc: 0, bk: 0.25, bkw: 0.026, mode: 'sweep'},
  Numenius: {
    tib: 0.15, tar: 0.17, bl: 0.5, tilt: 0.14, nl: 0.19, nw: 0.1, nt: 0.06, up: [0.1, 0.145], rest: [0.07, 0.05],
    hl: 0.085, hd: 0.07, bk: 0.27, bkw: 0.022, bc: 0.8, bill: 'curve'
  },
  Haematopus: {bk: 0.16, bkw: 0.028, tar: 0.12, mode: 'probe'},
  Pluvialis: {
    tib: 0.12, tar: 0.17, bl: 0.5, bd: 0.27, bw: 0.12, tilt: 0.3, nl: 0.085, nw: 0.15, nt: 0.12, up: [0.045, 0.085],
    rest: [0.03, 0.04], hl: 0.125, hd: 0.105, bk: 0.085, bkw: 0.03, mode: 'run'
  },
  Himantopus: {
    tib: 0.22, tar: 0.33, bl: 0.48, bd: 0.2, bk: 0.13, bkw: 0.014, nl: 0.17, nw: 0.08, up: [0.07, 0.15], tw: 0.012
  },
  Recurvirostra: {
    tib: 0.17, tar: 0.24, bl: 0.48, bd: 0.2, bk: 0.17, bkw: 0.016, bc: -0.6, bill: 'curve', nl: 0.2, nw: 0.08,
    up: [0.07, 0.17], mode: 'sweep'
  },
  Calidris: {
    tib: 0.1, tar: 0.14, str: 1.25, tilt: 0.08, nl: 0.13, nw: 0.12, nt: 0.085, up: [0.085, 0.105], rest: [0.05, 0.04],
    hl: 0.1, hd: 0.075, bk: 0.17, bkw: 0.022, bc: 0.4, bill: 'curve'
  }
};
/* and what one kind has unlike the others of its genus. A sanderling: a short straight bill, and it runs. At a full run
   its legs would be a blur as well: it goes half a metre a second, with some nine steps */
const SPECIES = {
  /* the smallest crane: a short bill, a slender neck */
  /* a little bustard: for its size it steps out longer than the great ones, on a shorter neck */
  'Tetrax tetrax': {
    pace: 0.74, str: 1.5, nl: 0.17, nw: 0.075, nt: 0.05, up: [0.05, 0.24], hl: 0.095, hd: 0.066, bk: 0.055, ring: [0.22, 0.36]
  },
  'Grus virgo': {bk: 0.055, nw: 0.045, nt: 0.03},
  /* the tallest cranes go no slower for it: they step as often as the others, a little shorter for their legs */
  'Grus japonensis': {str: 1.11},
  'Grus americana': {str: 1.1},
  'Antigone vipio': {str: 1.17},
  /* a takahe: a swamphen that has become a heavy walker, with a bill like a pair of shears */
  'Porphyrio hochstetteri': {
    tib: 0.13, tar: 0.14, bl: 0.6, bd: 0.39, bw: 0.185, tilt: 0.16, nl: 0.19, nw: 0.19, nt: 0.13, up: [0.07, 0.16],
      hl: 0.13, hd: 0.115, bk: 0.095,
    bkw: 0.1, tw: 0.042, toe: 0.1, pace: 0.5
  },
  'Calidris alba': {
    str: 2.6, nl: 0.11, nw: 0.135, up: [0.07, 0.1], bk: 0.125, bkw: 0.026, bc: 0, bill: 'spear', pace: 1.2,
    turn: 3.4, hk: 5, pr: 9, mode: 'surf', brisk: 6
  },
  /* a double-banded plover is of the wrybill's genus (since 2023; it was a Charadrius), and built as the ringed
     plovers are: rounder, with their short bill */
  'Anarhynchus bicinctus': {bl: 0.56, bd: 0.27, bw: 0.12, tilt: 0.24, hl: 0.135, hd: 0.115, bk: 0.075, bkw: 0.03}
};
function makeBuild(def) {
  const genus = def.latin.split(' ')[0],
    kind = KIND[genus] || 'heron',
    build = {...BASE, ...BUILD[kind], ...(GENERA[genus] || {}), ...(SPECIES[def.latin] || {}), kind, genus: genus};
  build.treads = def.treads || 0;
  build.perch = def.perch || 0;
  build.pl = plumage(def, build, false);
  build.plf = def.fem ? plumage(def, build, true) : null;
  /* where the bill comes down when it feeds on level ground, and how far that is from where it stands */
  const pose = new Float64Array(20);
  solve(pose, build, 1, 0, 1, 0, 0, 0, 0);
  build.mr = pose[14];
  return build;
}
/* THE PLUMAGE of a kind, from nature.js: col, and col2 where the kind has it (two: neck, head, wing, flight: the long
   feathers, back, belly, bustle, tail, thigh); bill, face (bare skin), crown, plume (a crest), prim (the long feathers
   of the wing), feet, tip (of a spoonbill's bill, of a roadrunner's tail); stripe (white, from behind a crane's eye
   down its dark neck); and what shows from near by: streak (dark, down the breast), fleck (dark middles of the feathers
   of the back), spangle (pale or golden edges there), patch (on the belly: a dunlin's), brow (over the eye),
   epaulet (the bend of the folded wing: a Steller's sea eagle's), forehead. fem,
   fem2: a hen that is unlike the cock (an ostrich). Every plumage has every colour, null where the kind has none: one
   make-up for all */
function plumage(def, build, female) {
  const twoWords = ' ' + (def.two || '') + ' ',
    hasTwo = word => twoWords.includes(' ' + word + ' '),
    ostrich = build.kind === 'ostrich',
    c1 = female ? def.fem : def.col,
    c2 = female ? def.fem2 || times(def.fem, 0.8) : def.col2 || times(def.col, 0.8),
    skin = ostrich && def.face ? (female ? mix3(def.face, [0.42, 0.38, 0.35], 0.6) : def.face) : null,
    neckTwo = hasTwo('neck') || hasTwo('head') || !!def.neckc,
    /* of an ostrich's wing only the plumes at its end are white */
    wing = hasTwo('wing') && !ostrich ? c2 : times(c1, ostrich ? 1.25 : 0.92),
    belly = def.bellyc || (hasTwo('belly') ? c2 : c1),
    leg = female && ostrich ? mix3(def.legc, [0.42, 0.38, 0.35], 0.6) : def.legc || [0.2, 0.18, 0.15];
  return {
    c1, c2, neck: skin || def.neckc || (neckTwo ? c2 : c1), head: skin || def.neckc || (neckTwo ? c2 : c1),
    cheek: def.cheek || null, nk2: neckTwo, wing, belly,
    back: hasTwo('back') ? c2 : c1, mantle: hasTwo('back') && !hasTwo('wing') ? c2 : null,
    tail: hasTwo('tail') || hasTwo('flight') ? c2 : wing,
    bust: hasTwo('bustle') ? c2 : times(c1, 0.82), thigh: ostrich ? leg : hasTwo('thigh') ? c2 : belly,
    flight: hasTwo('flight'),
    prim: def.prim || (hasTwo('flight') ? c2 : hasTwo('wing') ? times(c2, 0.85) : times(wing, 0.7)),
    /* a small wader's breast is streaked with the colour of its back, only the belly is pale; an oystercatcher's is
       black */
    breast: hasTwo('neck') && build.kind === 'heron' ? c2
      : hasTwo('belly') && (build.kind === 'small' || build.kind === 'roadrunner' || build.kind === 'fowl')
        ? mix3(c1, c2, build.genus === 'Haematopus' ? 0 : 0.45)
        : belly,
    leg, feet: def.feet || leg, joint: def.joint || null,
    bill: def.bill || times(leg, 0.9), face: def.face || null, crown: def.crown || null, plume: def.plume || null,
    collar: def.collar || null, tuft: def.tuft || null, bib: def.bib || null,
    tip: def.tip || null, stripe: def.stripe || null, streak: def.streak || null, fleck: def.fleck || null,
    spangle: def.spangle || null, patch: def.patch || null, brow: def.brow || null,
    epaulet: def.epaulet || null, forehead: def.forehead || null
  };
}
const frame = def => def._w || (def._w = makeBuild(def));
export const wadeFrame = frame;

/* THE POSE, from how far the head is down (reach), how alert it is (alert), and where the bill should come down
   (billHeight: how high, from the feet). Out in pose, along the bird and up, in shares of its size: 0,1 the knee; 2,3
   the middle of the body; 4 its slope; 5,6 the base of the neck; 7,8 the back of the head; 9 which way the head points;
   10,11 the middle of the neck; 12,13 nothing; 14,15 the tip of the bill */
function solve(pose, build, size, reach, alert, billHeight, bob, feedOk, walking, oneLeg = 0) {
  const levelled = build.run * walking;
  const tilt = build.tilt * (1 - levelled) - build.lean * reach,
    cosTilt = Math.cos(tilt),
    sinTilt = Math.sin(tilt),
    kneeAlong = build.kx * build.bl,
    kneeUp = (build.tib + build.tar) * build.kh - build.drop * reach;
  const kneeAlongBody = build.kx * build.bl,
    kneeUpBody = -build.bd * 0.42,
    centerAlong = kneeAlong - (kneeAlongBody * cosTilt - kneeUpBody * sinTilt),
    centerUp = kneeUp - (kneeAlongBody * sinTilt + kneeUpBody * cosTilt);
  const neckAlongBody = build.nbf * build.bl,
    neckUpBody = build.nbu * build.bd,
    baseAlong = centerAlong + neckAlongBody * cosTilt - neckUpBody * sinTilt,
    baseUp = centerUp + neckAlongBody * sinTilt + neckUpBody * cosTilt;
  /* the head looks about, or rests on the shoulders */
  let headAlong = baseAlong + lerp(build.rest[0], build.up[0], alert) + bob,
    headUp = baseUp + lerp(build.rest[1], build.up[1], alert),
    headAngle = lerp(build.face - 0.15, build.face, alert);
  /* a roadrunner that runs stretches its neck forward, low */
  if (levelled > 0) {
    headAlong += levelled * (build.up[0] * 0.9 + build.nl * 0.25);
    headUp -= levelled * build.up[1] * 0.55;
  }
  /* to feed: the bill points down to where it comes down, and the neck reaches as far as it goes without being
     stretched */
  if (reach > 0) {
    const feedAngle = build.feed,
      headReach = build.hl + build.bk * (build.bill === 'bent' ? 0.8 : 1),
      billUp = billHeight - Math.sin(feedAngle) * headReach,
      billRise = billUp - baseUp,
      neckReach = build.nl * 0.86,
      billDx = Math.sqrt(Math.max(neckReach * neckReach - billRise * billRise, (neckReach * 0.25) ** 2)),
      tipAlong = baseAlong + billDx;
    const blend = reach * reach * (3 - 2 * reach);
    headAlong = lerp(headAlong, tipAlong, blend);
    headUp = lerp(headUp, Math.max(billUp, baseUp - neckReach * 0.97), blend);
    headAngle = lerp(headAngle, feedAngle, blend);
  }
  /* asleep on one leg: the neck is laid back in a loop over the shoulders, the head on the back, the bill in the
     feathers */
  if (oneLeg > 0) {
    const blend = oneLeg * oneLeg * (3 - 2 * oneLeg);
    headAlong = lerp(headAlong, centerAlong - 0.02 * build.bl, blend);
    headUp = lerp(headUp, centerUp + build.bd * 0.62, blend);
    headAngle = lerp(headAngle, 2.95, blend);
  }
  /* the neck is shorter than its length: the middle of it is folded out to the side bow says */
  const neckDx = headAlong - baseAlong,
    neckDy = headUp - baseUp,
    neckLength = Math.hypot(neckDx, neckDy) || 1e-6,
    bendOut =
      Math.sqrt(Math.max(0, build.nl * build.nl * 0.25 - neckLength * neckLength * 0.25)) *
      lerp(build.bow, build.kind === 'flamingo' ? -0.4 : -0.62, oneLeg);
  pose[0] = kneeAlong;
  pose[1] = kneeUp;
  pose[2] = centerAlong;
  pose[3] = centerUp;
  pose[4] = tilt;
  pose[5] = baseAlong;
  pose[6] = baseUp;
  pose[7] = headAlong;
  pose[8] = headUp;
  pose[9] = headAngle;
  pose[10] = (baseAlong + headAlong) * 0.5 - (neckDy / neckLength) * bendOut;
  pose[11] = (baseUp + headUp) * 0.5 + (neckDx / neckLength) * bendOut;
  const tipLength = build.hl + build.bk;
  pose[14] = headAlong + Math.cos(headAngle) * tipLength;
  pose[15] = headUp + Math.sin(headAngle) * tipLength;
}

/* A LINE THROUGH THE NECK without a corner: from its base by way of its middle to the head, along and up at t (0 the
   base, 1 the middle, 2 the head). It leaves the breast forward, goes through the middle the way the neck goes as a
   whole, and comes into the head the way that points */
const hose = new Float64Array(12);
function hoseThrough(baseAlong, baseUp, midAlong, midUp, headAlong, headUp, headAngle) {
  const first = Math.hypot(midAlong - baseAlong, midUp - baseUp),
    second = Math.hypot(headAlong - midAlong, headUp - midUp),
    whole = Math.hypot(headAlong - baseAlong, headUp - baseUp) || 1e-6,
    through = (first + second) * 0.5;
  hose[0] = baseAlong;
  hose[1] = baseUp;
  hose[2] = midAlong;
  hose[3] = midUp;
  hose[4] = headAlong;
  hose[5] = headUp;
  hose[6] = first * 0.8;
  hose[7] = first * 0.5;
  hose[8] = ((headAlong - baseAlong) / whole) * through;
  hose[9] = ((headUp - baseUp) / whole) * through;
  hose[10] = Math.cos(headAngle) * second * 0.9;
  hose[11] = Math.sin(headAngle) * second * 0.9;
}
function hoseAt(t, which) {
  const half = t < 1 ? 0 : 2,
    s = half ? t - 1 : t,
    s2 = s * s,
    s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * hose[half + which] + (s3 - 2 * s2 + s) * hose[6 + half + which] +
    (3 * s2 - 2 * s3) * hose[half + 2 + which] + (s3 - s2) * hose[8 + half + which]
  );
}
const hoseAlong = t => hoseAt(t, 0),
  hoseUp = t => hoseAt(t, 1);
/* fold a leg from the knee (kf, ku) to the foot (ff, fu), the heel bending backward: the heel comes out in heelAlong,
   heelUp */
let heelAlong = 0,
  heelUp = 0;
function heel(kneeAlong, kneeUp, footAlong, footUp, upperBone, lowerBone) {
  const dx = footAlong - kneeAlong,
    dy = footUp - kneeUp,
    distance = Math.hypot(dx, dy) || 1e-6,
    reach = Math.min(distance, (upperBone + lowerBone) * 0.999),
    cosAngle = clamp((upperBone * upperBone + reach * reach - lowerBone * lowerBone) / (2 * upperBone * reach), -1, 1),
    sinAngle = Math.sqrt(1 - cosAngle * cosAngle),
    unitX = dx / distance,
    unitY = dy / distance;
  heelAlong = kneeAlong + upperBone * (cosAngle * unitX + sinAngle * unitY);
  heelUp = kneeUp + upperBone * (cosAngle * unitY - sinAngle * unitX);
}

/* THE WALK. Feet are kept in the world, nine numbers each, as the four-legged animals keep theirs (beasts.js): where it
   is (x, z, y), where it was lifted (x, z, y), how far into its swing it is (1: it stands), which of its turns it has
   had, and how high the ground is where it comes down. The two legs take turns by a clock that runs with the ground
   covered */
const PHASE_OFFSET = [0, 0.5];
let homeX = 0,
  homeZ = 0;
function home(animal, size, build, i) {
  const side = (i ? 1 : -1) * build.lat * size,
    forward = build.kx * build.bl * size * 0.5,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h);
  homeX = animal.x + cosHeading * forward - sinHeading * side;
  homeZ = animal.z + sinHeading * forward + cosHeading * side;
}
let groupHidden = true;
function stand(animal, def, size, build) {
  const feet = (animal.ft = new Float32Array(18));
  animal.cycle = random() * 4;
  animal.v = animal.v1 = 0;
  animal.w = 0;
  animal.lookTimer = 0;
  animal.cr = 0;
  animal.al = 1;
  animal.al1 = 1;
  animal.g1 = animal.g = 0;
  animal.gt = 0;
  animal.k = 0;
  animal.ps = new Float64Array(20);
  animal.tu = 0;
  animal.ol = animal.ol1 = 0;
  animal.one = 0;
  animal.still = 0;
  let sumY = 0;
  /* of a flock of flamingos some are asleep already; of any flock that rests (hours.js) nearly all */
  if ((groupHidden || groupRests) && hash(animal.seed, 77) < (groupRests ? 0.85 : build.kind === 'flamingo' ? 0.4 : 0)) {
    animal.grazes = 0;
    animal.al = animal.al1 = animal.alertShown = 0;
    animal.one = animal.ol = animal.ol1 = 1;
    animal.t = (groupRests ? 60 : 15) + (groupRests ? 240 : 60) * hash(animal.seed, 78);
  }
  const spread = (hash(animal.seed, 70) - 0.5) * 0.36 * (build.tib + build.tar) * size;
  for (let i = 0; i < 2; i++) {
    const offset = i * 9,
      shift = (i ? spread : -spread) + (hash(animal.seed, i + 71) - 0.5) * 0.3 * build.lat * size;
    home(animal, size, build, i);
    homeX += Math.cos(animal.h) * shift;
    homeZ += Math.sin(animal.h) * shift;
    feet[offset] = homeX;
    feet[offset + 1] = homeZ;
    feet[offset + 2] = footing(build, homeX, homeZ);
    feet[offset + 6] = 1;
    feet[offset + 7] = Math.floor(animal.cycle - PHASE_OFFSET[i]);
    sumY += feet[offset + 2];
  }
  animal.by = animal.y = sumY / 2;
  animal.mx = animal.x;
  animal.mz = animal.z;
}
function step(animal, size, build, dt, cruise, stride) {
  const feet = animal.ft,
    cosHeading = Math.cos(animal.h),
    sinHeading = Math.sin(animal.h),
    swingTime = (0.42 * stride) / cruise,
    speedShare = Math.min(1, animal.v / cruise),
    halfStride = (stride * (0.55 + 0.45 * speedShare) - animal.v * swingTime) * 0.5 * smooth(0, 0.3, speedShare);
  /* one that has come to a stand with its legs apart draws them together after a moment, one and then the other */
  animal.still = speedShare < 0.04 ? animal.still + dt : 0;
  const gathers = animal.still > 0.8 + 2.5 * animal.r && !build.perch && !animal.one && animal.ol < 0.03;
  let sumY = 0;
  for (let i = 0; i < 2; i++) {
    const offset = i * 9;
    home(animal, size, build, i);
    let swing = feet[offset + 6];
    if (swing >= 1) {
      const due = Math.floor(animal.cycle - PHASE_OFFSET[i]);
      /* its turn has come, or the body has gone too far from it; never both feet off the ground at once */
      if (
        (due > feet[offset + 7] ||
          Math.hypot(feet[offset] - homeX, feet[offset + 1] - homeZ) > (gathers ? 0.19 : 0.5) * stride) &&
        feet[(1 - i) * 9 + 6] >= 1
      ) {
        feet[offset + 7] = due;
        if (gathers) animal.still = 0;
        feet[offset + 3] = feet[offset];
        feet[offset + 4] = feet[offset + 1];
        feet[offset + 5] = feet[offset + 2];
        swing = 0;
        const landAhead = halfStride + animal.v * swingTime;
        feet[offset + 8] = footing(build, homeX + cosHeading * landAhead, homeZ + sinHeading * landAhead);
      } else if (due > feet[offset + 7] + 1) feet[offset + 7] = due - 1;
    }
    if (swing < 1) {
      swing = Math.min(1, swing + dt / swingTime);
      const landAhead = halfStride + animal.v * swingTime * (1 - swing),
        eased = swing * swing * (3 - 2 * swing);
      feet[offset] = feet[offset + 3] + (homeX + cosHeading * landAhead - feet[offset + 3]) * eased;
      feet[offset + 1] = feet[offset + 4] + (homeZ + sinHeading * landAhead - feet[offset + 4]) * eased;
      feet[offset + 2] = feet[offset + 5] + (feet[offset + 8] - feet[offset + 5]) * eased;
      feet[offset + 6] = swing;
    }
    sumY += feet[offset + 2];
  }
  /* the body stands as high as its feet */
  animal.by += (sumY / 2 - animal.by) * Math.min(1, dt * 3);
  animal.y = animal.by;
}

/* A SANDERLING RUNS WITH THE WAVES: down after the water as it draws back, there it picks along the edge, and up again
   before the next. The whole flock goes by one wave, each a moment earlier or later. every: seconds from wave to wave,
   and where along the shore the wave is (swashAt): those of the slow swell the surf is painted by (lap, in the shader of
   the sea, paint.js), but along one flock the wave comes in nearly at once (along); up: from what part of that the water
   comes; run: how far up the sand they go, in metres */
const SWASH = {every: TAU / 0.45, up: 0.6, run: [0.6, 1.4], along: 0.4},
  swashAt = (x, z, group) =>
    ((lerp(group.x, x, SWASH.along) * 0.21 + lerp(group.z, z, SWASH.along) * 0.17) / TAU);
/* the place nearest x, z that lies height above the water; downX, downZ: the way down from there */
let shoreX = 0,
  shoreZ = 0,
  downX = 0,
  downZ = 0;
function shoreAt(x, z, height) {
  for (let i = 0; i < 6; i++) {
    const normal = normalAt(x, z),
      slope = Math.hypot(normal[0], normal[2]) || 1e-6;
    downX = normal[0] / slope;
    downZ = normal[2] / slope;
    const off = clamp((heightAt(x, z) - SEA - height) / Math.max(slope, 0.02), -0.6, 0.6);
    x += downX * off;
    z += downZ * off;
  }
  shoreX = x;
  shoreZ = z;
}
/* THE WASH IT RUNS FROM: a thin sheet of water that runs up the sand where the flock is, close behind the birds, with a
   line of pale foam at its edge, draws back slower than it came and leaves the sand wet behind it. A few strokes laid on
   the beach, by the same clock as the birds. Once for each flock: the places along the water's edge, each with the way
   down, how the sand lies there, and how much it still counts (less toward both ends) */
const WASH = {places: 21, apart: 0.85, comes: 0.04, rises: 0.17, falls: 0.42, reach: 0.95};
function washPlaces(group) {
  const list = [];
  shoreAt(group.x, group.z, 0.01);
  let x = shoreX,
    z = shoreZ;
  const half = (WASH.places - 1) / 2;
  for (const way of [-1, 1]) {
    shoreAt(group.x, group.z, 0.01);
    x = shoreX;
    z = shoreZ;
    for (let k = way < 0 ? 1 : 0; k <= half; k++) {
      if (k > 0) shoreAt(x - downZ * way * WASH.apart, z + downX * way * WASH.apart, 0.01);
      x = shoreX;
      z = shoreZ;
      const place = {
        x, z, downX, downZ, normal: [...normalAt(x - downX * 0.4, z - downZ * 0.4)],
        share: 1 - smooth(0.45, 1, k / (half + 0.5)), run: 0, reach: 0, foam: 0, wet: 0, frontX: 0, frontY: 0, frontZ: 0
      };
      if (way < 0) list.unshift(place);
      else list.push(place);
    }
  }
  return list;
}
export function wash(layer, opacity, birthSecond, group, time) {
  const vx = cam.x - group.x,
    vz = cam.z - group.z,
    shown = opacity * (1 - smooth(70, 110, Math.hypot(vx, vz) * Math.tan((cam.fov * PI) / 360) * 2.14));
  if (shown <= 0.004) return;
  const places = group.wash || (group.wash = washPlaces(group)),
    flat = Math.hypot(vx, vz) || 1,
    sunSide = clamp(0.5 - (0.5 * (vx * SUNH[0] + vz * SUNH[2])) / flat, 0, 1),
    sky = mix3(LIGHT.sky[0], LIGHT.sky[1], sunSide),
    pale = capped([
      LIGHT.pale[0] * LIGHT.tint[0], LIGHT.pale[1] * LIGHT.tint[1], LIGHT.pale[2] * LIGHT.tint[2]
    ]),
    foam = mix3(sky, pale, 0.75);
  for (const [i, place] of places.entries()) {
    const wave = time / SWASH.every + swashAt(place.x, place.z, group) - SWASH.up - WASH.comes,
      since = wave - Math.floor(wave),
      /* each wave runs up in tongues of its own, broader than one place */
      own = hash(0.37, Math.floor(wave) % 97),
      reach = WASH.reach * (0.84 + 0.16 * Math.sin(i * (0.5 + 0.3 * own) + own * TAU));
    const up = clamp(since / WASH.rises, 0, 1),
      down = clamp((since - WASH.rises) / WASH.falls, 0, 1);
    place.run = reach * (since < WASH.rises ? up * (2 - up) : 1 - down * down * (3 - 2 * down));
    /* the foam at the edge is strongest as it comes and thins out as it draws back; the wet sand shines on after it */
    place.foam = smooth(0, 0.04, since) * (1 - smooth(WASH.rises, WASH.rises + WASH.falls * 0.9, since)) * place.share;
    place.wet = smooth(0, WASH.rises, since) * (1 - smooth(WASH.rises + WASH.falls * 0.6, 1, since)) * place.share;
    place.reach = reach * (since < WASH.rises ? up * (2 - up) : 1);
    place.frontX = place.x - place.downX * place.run;
    place.frontZ = place.z - place.downZ * place.run;
    place.frontY = Math.max(heightAt(place.frontX, place.frontZ), SEA) + 0.012;
  }
  const lay = (x0, y0, z0, x1, y1, z1, x2, y2, z2, width, c1, c2, shape, dry, share, seed, normal) => {
    if (share <= 0.004) return;
    lie(
      layer, put(layer, x0, y0, z0, x1, y1, z1, x2, y2, z2, width, c1, c2, shape, birthSecond, dry, shown * share, seed),
      normal
    );
  };
  const sheet = (place, reach, width, colour, share, seed) => {
    const x0 = place.x + place.downX * 0.5,
      z0 = place.z + place.downZ * 0.5,
      x2 = place.x - place.downX * reach,
      z2 = place.z - place.downZ * reach,
      y0 = Math.max(heightAt(x0, z0), SEA) + 0.008,
      y2 = Math.max(heightAt(x2, z2), SEA) + 0.008;
    lay(
      x0, y0, z0, (x0 + x2) / 2, (y0 + y2) / 2 + 0.004, (z0 + z2) / 2, x2, y2, z2, width, colour, colour, 4, 0.2, share,
      seed, place.normal
    );
  };
  for (const [i, place] of places.entries()) {
    const seed = (group.x * 0.013 + i * 0.137 + 1000) % 1;
    sheet(place, place.reach + 0.15, WASH.apart * 2.4, times(sky, 0.62), 0.26 * place.wet, seed);
    sheet(
      place, place.run + 0.08, WASH.apart * 2.4, sky, 0.5 * Math.min(place.foam * 1.6, place.share), (seed + 0.31) % 1
    );
  }
  for (const [i, place] of places.entries()) {
    const last = places[Math.max(0, i - 1)],
      next = places[Math.min(places.length - 1, i + 1)],
      seed = (group.z * 0.017 + i * 0.193 + 1000) % 1;
    lay(
      last.frontX, last.frontY, last.frontZ, place.frontX, place.frontY, place.frontZ, next.frontX, next.frontY,
      next.frontZ, 0.08, foam, pale, 2, 0.5, 0.75 * place.foam, seed, place.normal
    );
  }
}
function runWithWaves(group, animal, def, size, time, fits) {
  if (animal.beat === undefined) animal.beat = swashAt(animal.x, animal.z, group) + animal.r * 0.07;
  const wave = time / SWASH.every + animal.beat,
    comes = wave - Math.floor(wave) > SWASH.up ? 1 : 0,
    turned = comes !== animal.comes;
  if (!turned && (animal.st || animal.t > 0)) return;
  for (let attempt = 0; attempt < 6; attempt++) {
    const angle = random() * TAU,
      off = (turned ? 0.7 : 0.35) * random();
    let x = animal.x + Math.cos(angle) * off,
      z = animal.z + Math.sin(angle) * off;
    /* one that has strayed comes back to its flock */
    const strayed = smooth(group.rad * 0.7, group.rad * 1.3, Math.hypot(x - group.x, z - group.z)) * 0.3;
    x = lerp(x, group.x, strayed);
    z = lerp(z, group.z, strayed);
    shoreAt(x, z, 0.012 + 0.03 * animal.r);
    const up = comes ? lerp(SWASH.run[0], SWASH.run[1], animal.r) : 0;
    x = shoreX - downX * up;
    z = shoreZ - downZ * up;
    if (!fits(def, x, z)) continue;
    if (
      group.list.some(other => {
        const [otherX, otherZ] = other.st ? [other.targetX, other.targetZ] : [other.x, other.z];
        return other !== animal && Math.hypot(otherX - x, otherZ - z) < size * 1.2;
      })
    )
      continue;
    animal.targetX = x;
    animal.targetZ = z;
    animal.st = turned ? 1 : 2;
    break;
  }
  animal.comes = comes;
  animal.grazes = 1;
  animal.cr = 0;
  animal.al = 1;
  animal.t = animal.st ? 0 : 0.6;
}

/* WHAT IT DOES: it stands and looks about, or rests; it feeds, as its kind does: a heron stands still over the water
   with its neck drawn forward and now and then strikes; a crane or a stork pecks, an ibis or a small wader probes, a
   flamingo or a spoonbill sweeps its bill through the water; between, it walks on a few steps. Then it stalks to
   another place on its group's ground. It starts and stops slowly, and turns no faster than it walks. fits(def, x, z)
   says whether its kind may stand there. In snow (food) a bird that feeds on the land feeds only where the ground is
   bare: food (fauna.js) holds those stretches */
/* how fast it walks, in metres a second */
const cruiseOf = (build, size) => build.pace * Math.sqrt(size);
/* a flock that sleeps through this hour, each on one leg; an ostrich does not stand so */
const rests = (group, def) => !!group.g.rest && !def.latin.startsWith('Struthio');
let groupRests = false;
export function wade(group, animal, def, dt, fits, food, time) {
  const size = def.size * animal.s,
    build = frame(def);
  if (!animal.ft) {
    groupHidden = !group.show;
    groupRests = rests(group, def);
    stand(animal, def, size, build);
  }
  /* run: it has just come down out of the air and runs out its speed (landed, in fauna.js): that says where it is, and
     the legs keep up with it, in steps the longer the faster it goes */
  const run = animal.run,
    cruise = Math.max(cruiseOf(build, size), run ? run.v : 0),
    stride =
      (build.tib + build.tar) * size * build.str * (run ? 1 + 1.6 * smooth(1, 3.5, run.v / cruiseOf(build, size)) : 1),
    land = def.hab !== 'shallows',
    snow = !!(food && food.on && land);
  let wantSpeed = 0;
  /* one that sits on its stump stays there */
  if (build.perch) {
    animal.t = 9;
    animal.st = animal.grazes = 0;
  }
  if (run) animal.t = 1;
  animal.t -= dt;
  if (build.mode === 'surf' && !group.show) runWithWaves(group, animal, def, size, time, fits);
  if (animal.st) {
    const toX = animal.targetX - animal.x,
      toZ = animal.targetZ - animal.z,
      distance = Math.hypot(toX, toZ);
    if (distance < 0.15 * size || animal.t < -60) {
      if (build.mode === 'surf') animal.t = 0.7 + random() * 1.6;
      else if (animal.st === 1) {
        animal.grazes = def.nograze ? 0 : random() < 0.8 ? 1 : 0;
        animal.cr = animal.grazes ? 1 + ((random() * 5) | 0) : 0;
        animal.t = animal.grazes ? 3 + random() * 8 : 8 + random() * 30;
        animal.al = animal.grazes || random() < 0.6 ? 1 : 0;
        /* a flamingo that has fed enough sleeps where it stands, on one leg */
        const resting = rests(group, def);
        if (random() < (resting ? 0.85 : build.kind === 'flamingo' ? 0.35 : 0)) {
          animal.grazes = 0;
          animal.cr = 0;
          animal.al = 0;
          animal.one = 1;
          animal.t = resting ? 90 + random() * 240 : 35 + random() * 70;
        }
      } else animal.t = animal.cr > 0 ? 3 + random() * 7 : 6 + random() * 20;
      animal.st = 0;
      if (snow) animal.fd = 1;
    } else {
      let turnNeeded = Math.atan2(toZ, toX) - animal.h;
      turnNeeded = Math.atan2(Math.sin(turnNeeded), Math.cos(turnNeeded));
      const wantTurn = clamp(turnNeeded * 0.6 * build.brisk, -build.turn, build.turn);
      animal.w += (wantTurn - animal.w) * Math.min(1, dt * build.brisk);
      wantSpeed =
        cruise *
        (animal.st === 2 ? (build.mode === 'run' ? 1.2 : 0.5) : 1) *
        smooth(0.25, 0.9, Math.cos(turnNeeded)) *
        Math.min(1, 0.2 + distance / (1.2 * size));
      if ((animal.lookTimer -= dt) <= 0) {
        animal.lookTimer = 0.4;
        const lookAhead = (animal.v * 3.6) / build.brisk + 0.3 * size;
        if (!fits(def, animal.x + Math.cos(animal.h) * lookAhead, animal.z + Math.sin(animal.h) * lookAhead)) {
          animal.st = 0;
          animal.t = 3 + random() * 6;
          wantSpeed = 0;
          if (snow) animal.fd = 1;
        }
      }
    }
  } else if (animal.t <= 0) {
    /* in snow it lifts its head before it moves on, so that its bill never leaves the bare ground while it is down */
    if (snow && animal.g > 0.15) {
      animal.grazes = 0;
      animal.t = 0.3;
    } else if (animal.ol > 0.03) {
      animal.one = 0;
      animal.al = 1;
      animal.t = 0.3;
    } /* awake: the head up and the foot down before it walks */
    else {
      animal.t = 3;
      if (snow) food.done(animal);
      const billReach = build.mr * size;
      if (animal.cr > 0) {
        animal.cr--;
        const angle = animal.h + (random() - 0.5) * 1.4,
          spread = (0.4 + random() * 0.8) * size,
          x = animal.x + Math.cos(angle) * spread,
          z = animal.z + Math.sin(angle) * spread;
        let clear = fits(def, x, z);
        if (
          clear &&
          snow &&
          food.snow(x + Math.cos(angle) * billReach, z + Math.sin(angle) * billReach) >= 0.3 &&
          !food.at(group, animal, x + Math.cos(angle) * billReach, z + Math.sin(angle) * billReach)
        )
          clear = false;
        if (clear) {
          animal.targetX = x;
          animal.targetZ = z;
          animal.st = 2;
          animal.t = 0;
        }
      } else {
        const barePatch = snow && random() < 0.85 ? food.bare(group) : null,
          bareRadius = barePatch ? Math.max(0, barePatch.r * 0.7 - billReach - 0.3 * size) : 0;
        for (let k = 0; k < 6; k++) {
          const angle = random() * TAU,
            spread = Math.sqrt(random()) * (barePatch ? bareRadius : group.rad),
            x = (barePatch ? barePatch.x : group.x) + Math.cos(angle) * spread,
            z = (barePatch ? barePatch.z : group.z) + Math.sin(angle) * spread,
            keep = size * (build.mode === 'stalk' ? 3 : 1.3);
          let clear = fits(def, x, z);
          /* not where another of its group stands or is going */
          if (clear)
            for (const other of group.list)
              if (
                other !== animal &&
                (Math.hypot(other.x - x, other.z - z) < keep ||
                  (other.st && Math.hypot(other.targetX - x, other.targetZ - z) < keep))
              ) {
                clear = false;
                break;
              }
          if (clear) {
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
  /* a bird that stands and rests turns to face the wind, as birds do, so that it does not lift their feathers: slowly,
     with small steps, once the wind is more than a breath; not one that feeds (its bill is at its food), nor a flamingo
     asleep on one leg, nor one that holds still to be looked at */
  if (!animal.st) {
    let windTurn = 0;
    if (!animal.grazes && !animal.one && animal.ol < 0.03 && WIND.k > 0.4 && !WIND.under && !group.show &&
      !build.perch) {
      const turnToWind = Math.atan2(Math.sin(WIND.az + Math.PI - animal.h), Math.cos(WIND.az + Math.PI - animal.h));
      windTurn = clamp(turnToWind * 0.5, -0.3, 0.3) * Math.min(build.turn, 1) * smooth(0.1, 0.3, Math.abs(turnToWind));
    }
    animal.w += (windTurn - animal.w) * Math.min(1, dt * 2.5);
  }
  animal.h += animal.w * dt;
  animal.v1 += (wantSpeed - animal.v1) * Math.min(1, dt * build.brisk);
  animal.v += (animal.v1 - animal.v) * Math.min(1, dt * build.brisk);
  let moved = animal.v * dt;
  if (run) {
    moved = Math.hypot(run.x - animal.x, run.z - animal.z);
    animal.x = run.x;
    animal.z = run.z;
    animal.h = run.h;
    animal.v = animal.v1 = run.v;
    animal.w = 0;
  } else {
    animal.x += Math.cos(animal.h) * moved;
    animal.z += Math.sin(animal.h) * moved;
  }
  animal.cycle +=
    (moved + Math.abs(animal.w) * dt * 0.25 * size) / (stride * (0.55 + 0.45 * Math.min(1, animal.v / cruise)));
  animal.walk += ((animal.st === 1 ? 1 : 0) - animal.walk) * Math.min(1, dt * 1.2);
  /* in snow it looks at the ground under its bill once it has come to a stand: it feeds only at bare ground that is
     open */
  if (animal.fd && animal.st === 0 && animal.v < 0.03 * size && Math.abs(animal.w) < 0.03) {
    animal.fd = 0;
    food.done(animal);
    animal.snw = 0;
    if (animal.grazes) {
      const billX = animal.x + Math.cos(animal.h) * build.mr * size,
        billZ = animal.z + Math.sin(animal.h) * build.mr * size;
      if (food.snow(billX, billZ) >= 0.3) {
        animal.snw = 1;
        const patch = food.at(group, animal, billX, billZ);
        if (patch && patch.bare) {
          food.use(animal, patch);
          animal.cr = Math.min(animal.cr, 2);
        } else {
          animal.grazes = 0;
          animal.cr = 0;
        }
      }
    }
  }
  /* how far the head is down: by the way its kind feeds */
  const feeding =
    animal.grazes &&
    !def.nograze &&
    animal.st !== 1 &&
    (!snow || (animal.st === 0 && !animal.fd && (!animal.snw || (animal.pat && animal.pat.o >= 0.7))));
  let wantReach = 0;
  if (feeding) {
    const mode = build.mode;
    animal.k -= dt;
    /* a heron watches the water for a long while and then reaches down; a crane pecks with its head down and looks up
       now and then; a plover runs a little way with its head up, stops and pecks; an ibis probes, a flamingo sweeps */
    const switchReach = (downSpan, upSpan) => {
      if (animal.k <= 0) {
        animal.rch = !animal.rch;
        animal.k = animal.rch ? downSpan[0] + random() * downSpan[1] : upSpan[0] + random() * upSpan[1];
      }
      return animal.rch;
    };
    if (mode === 'stalk') wantReach = animal.st ? 0.3 : switchReach([1.2, 0.8], [5, 12]) ? 1 : 0.42;
    else if (mode === 'peck') wantReach = animal.st ? (snow ? 0 : 0.6) : switchReach([4, 6], [1.6, 0.5]) ? 1 : 0.25;
    else if (mode === 'graze') wantReach = animal.st ? 0.96 : switchReach([8, 12], [1.8, 2.4]) ? 1 : 0.02;
    else if (mode === 'run') wantReach = animal.st ? 0 : switchReach([1.4, 0.4], [2, 3]) ? 1 : 0.05;
    else if (mode === 'surf') wantReach = animal.st ? 0.3 : 0.86 + 0.14 * Math.sin(time * build.pr + animal.ph * 5);
    else if (mode === 'probe') wantReach = animal.st ? 0.85 : 0.88 + 0.12 * Math.sin(time * build.pr + animal.ph * 5);
    else wantReach = 1;
  }
  if (snow && animal.st) wantReach = 0;
  /* the head goes down and up as fast as its kind's does; a heron's strike is the fastest thing it does */
  const reachRate = Math.min(1, dt * (build.mode === 'stalk' && wantReach > 0.9 ? build.hk * 2.2 : build.hk));
  animal.g1 += (wantReach - animal.g1) * reachRate;
  animal.g += (animal.g1 - animal.g) * reachRate;
  {
    const rate = Math.min(1, dt * 1.5);
    animal.ol1 += ((animal.one && !animal.st ? 1 : 0) - animal.ol1) * rate;
    animal.ol += (animal.ol1 - animal.ol) * rate;
    if (animal.ol < 0.002 && !animal.one) animal.ol = 0;
  }
  const alertRate = Math.min(1, dt * 0.6);
  animal.al1 += ((animal.al || animal.st || feeding ? 1 : 0) - animal.al1) * alertRate;
  animal.alertShown =
    (animal.alertShown === undefined ? 1 : animal.alertShown) +
    (animal.al1 - (animal.alertShown === undefined ? 1 : animal.alertShown)) * alertRate;
  step(animal, size, build, dt, cruise, stride);
  /* the pose: the head keeps still in the air while the body walks on, for the first four tenths of a step, and is then
     thrust forward to where it belongs (bob); where the bill comes down: the water, or the ground */
  const stepPhase = (animal.cycle * 2) % 1,
    push = clamp((stepPhase - 0.4) / 0.6, 0, 1),
    bob =
      (build.bob *
        stride *
        0.5 *
        (push * push * push * (push * (push * 6 - 15) + 10) - stepPhase + 0.3) *
        Math.min(1, animal.v / cruise) *
        (1 - animal.g)) /
      size;
  const billGap =
    Math.max(heightAt(animal.mx, animal.mz), SEA) -
    animal.by -
    (heightAt(animal.mx, animal.mz) < SEA ? 0.012 * size : 0);
  animal.tu += (billGap / size - animal.tu) * Math.min(1, dt * 2);
  animal.go = smooth(0.15, 0.8, animal.v / cruise);
  /* the neck of one that is awake is never quite still: it sinks a little and is drawn up again */
  const awake = animal.alertShown * (1 - 0.2 * (0.5 + 0.5 * drift(time, animal.seed, 4, 0.4)) * (1 - 0.6 * animal.go));
  solve(animal.ps, build, 1, animal.g, awake, animal.tu, bob, 1, animal.go, animal.ol);
  const billAlong = animal.ps[14] * size;
  animal.mx = animal.x + Math.cos(animal.h) * billAlong;
  animal.mz = animal.z + Math.sin(animal.h) * billAlong;
}

/* THE PAINT. A stroke through three points, each given along the bird, up, and to its right, in metres from where it
   stands; lift brings it toward the eye by that share of the bird's size, so that what lies on the body is painted over
   it */
let strokes = null,
  baseOpacity = 1,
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
  toEyeZ = 0;
/* THE HEAD TURNED ASIDE: while the head is painted (turning) all of it is turned about the top of the neck (turnAlong,
   turnSide) by a little */
let turning = false,
  turnAlong = 0,
  turnSide = 0,
  turnCos = 1,
  turnSin = 0,
  turnedAlong = 0,
  turnedSide = 0;
function turnHead(along, side) {
  const x = along - turnAlong,
    z = side - turnSide;
  turnedAlong = turnAlong + x * turnCos - z * turnSin;
  turnedSide = turnSide + x * turnSin + z * turnCos;
}
function stroke(along0, up0, side0, along1, up1, side1, along2, up2, side2, width, c1, c2, shape, dry, lift, opacity) {
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  if (turning) {
    turnHead(along0, side0);
    along0 = turnedAlong;
    side0 = turnedSide;
    turnHead(along1, side1);
    along1 = turnedAlong;
    side1 = turnedSide;
    turnHead(along2, side2);
    along2 = turnedAlong;
    side2 = turnedSide;
  }
  return put(
    strokes, originX + aheadX * along0 - aheadZ * side0 + liftX, originY + up0 + liftY,
    originZ + aheadZ * along0 + aheadX * side0 + liftZ, originX + aheadX * along1 - aheadZ * side1 + liftX,
    originY + up1 + liftY, originZ + aheadZ * along1 + aheadX * side1 + liftZ,
    originX + aheadX * along2 - aheadZ * side2 + liftX, originY + up2 + liftY,
    originZ + aheadZ * along2 + aheadX * side2 + liftZ, width, c1, c2, shape, birth, dry, baseOpacity * opacity,
    (strokeSeed + strokeIndex++ * 0.0731) % 1
  );
}
/* a stroke that lies flat against the bird, not turned to the eye: a folded wing on its side (sign: which side), seen
   from the front only by its edge; faceUp and faceOut say how far its face looks up and out */
const flatNormal = [0, 0, 0];
function flat(index, sign, faceOut, faceUp) {
  flatNormal[0] = -aheadZ * sign * faceOut;
  flatNormal[1] = faceUp;
  flatNormal[2] = aheadX * sign * faceOut;
  const length = Math.hypot(flatNormal[0], flatNormal[1], flatNormal[2]);
  flatNormal[0] /= length;
  flatNormal[1] /= length;
  flatNormal[2] /= length;
  lie(strokes, index, flatNormal);
}
const legKnee = new Float64Array(6),
  legHeel = new Float64Array(6),
  legFoot = new Float64Array(6),
  legLift = new Float64Array(2),
  TOES_TWO = [0, 0.3],
  TOES_THREE = [-0.5, 0, 0.5];

/* where a foot of it comes down: on the ground, on the stump it sits on (perch: how high that is), or, of one that walks on lily pads (treads), on what lies on the water */
const footing = (build, x, z) => build.perch ? Math.max(heightAt(x, z),
  SEA) + build.perch : (build.treads ? Math.max(heightAt(x, z), SEA + 0.06) : heightAt(x, z));

/* how many feathers cover the folded wing of one that stands large: two rows of them */
const WING_FEATHERS = 12;

/* THE STUMP it sits on: what is left of a cypress, standing in the water, broken off, wider at its foot */
const DEAD_WOOD = [0.24, 0.215, 0.18];
function stump(build, def, unit, shade, tone, masses, fine) {
  const STUMP = def.snag || DEAD_WOOD;
  const top = -0.005 * unit,
    foot = -build.perch - 0.25,
    wide = 0.19;
  strokeIndex = 260;
  stroke(0, foot, 0, 0, (top + foot) * 0.5, 0, 0.02, top + 0.02, 0, wide, shade(times(STUMP, 0.62), tone),
    shade(STUMP, tone * 0.85), 0, 0.2, -0.05, 1);
  stroke(0, foot, 0, 0, foot + 0.3, 0, 0, foot + 0.62, 0, wide * 1.75, shade(times(STUMP, 0.5), tone),
    shade(times(STUMP, 0.7), tone), 1, 0.2, -0.04, 1);
  for (let k = 0; k < 4; k++) {
    const angle = k * 1.57 + 0.5,
      out = wide * 0.42,
      colour = shade(times(STUMP, k & 1 ? 0.55 : 1.15), tone);
    stroke(
      Math.cos(angle) * out * 1.6, foot, Math.sin(angle) * out * 1.6, Math.cos(angle) * out, (top + foot) * 0.5,
        Math.sin(angle) * out,
      Math.cos(angle) * out * 0.7, top + 0.05 + 0.05 * (k % 3), Math.sin(angle) * out * 0.7, wide * 0.3, colour, colour,
        1, 0.4, -0.02, k < 2 ? masses : fine
    );
  }
}
/* THE WINGS HELD OPEN to dry: from the shoulder up to the wrist, out along the hand, and all the long feathers hanging
   from that line side by side; over them a band of silver, the coverts. The wind stirs them a little */
const LONG_FEATHERS = 9;
function openWings(animal, colours, unit, alongAt, upAt, ratio, shade, side, time, masses, fine) {
  const shoulderAlong = alongAt(0.3, ratio * 0.2),
    shoulderUp = upAt(0.3, ratio * 0.2),
    silver = shade(colours.spangle || colours.c1, 1);
  for (let sign = -1; sign <= 1; sign += 2) {
    const tone = sign === side ? 1 : 0.82,
      arm = share => [
        shoulderAlong - unit * (0.03 + 0.05 * share),
          shoulderUp + unit * (0.13 * Math.sin(Math.min(1, share * 1.9) * 1.7) - 0.05 * share * share),
        sign * unit * (0.06 + 0.56 * share)
      ];
    for (let k = 0; k < LONG_FEATHERS; k++) {
      const share = (k + 0.4) / LONG_FEATHERS,
        [along, up, out] = arm(share),
        long = unit * (0.36 + 0.06 * Math.sin(share * 3) - 0.06 * share),
        fan = unit * lerp(-0.05, 0.2, share * share),
        stir = Math.sin(time * 1.7 + k * 0.7 + animal.seed * 9) * unit * 0.006,
        dark = shade(colours.prim, tone * (k & 1 ? 0.9 : 1.15));
      strokeIndex = 280 + k + (sign + 1) * 12;
      stroke(
        along, up, sign * (Math.abs(out)), along - unit * 0.02 + stir, up - long * 0.5, out + sign * fan * 0.5,
          along - unit * 0.05 + stir * 2, up - long,
        out + sign * fan, unit * 0.092, dark, dark, k > 5 ? 1 : 0, 0.3, -0.012, masses
      );
    }
    for (let k = 0; k < 5; k++) {
      const [along, up, out] = arm((k + 0.5) / 5.6);
      strokeIndex = 330 + k + (sign + 1) * 6;
      stroke(
        along, up - unit * 0.015, out - sign * unit * 0.05, along, up - unit * 0.05, out, along, up - unit * 0.1,
          out + sign * unit * 0.045, unit * 0.055,
        times(silver, tone * (k & 1 ? 0.85 : 1)), times(silver, tone * 0.7), 2, 0.5, -0.004, masses
      );
    }
    const [a0, u0, s0] = arm(0),
      [a1, u1, s1] = arm(0.45),
      [a2, u2, s2] = arm(1),
      edge = shade(times(colours.c1, 1.2), tone);
    strokeIndex = 350 + sign;
    stroke(a0, u0, s0, a1, u1 + unit * 0.012, s1, a2, u2, s2, unit * 0.05, edge, edge, 1, 0.2, 0.004, masses);
  }
}

export function wader(layer, opacity, birthSecond, animal, def, time) {
  const size = def.size * animal.s,
    build = frame(def),
    pose = animal.ps,
    colours = animal.male || build.plf === null ? build.pl : build.plf,
    walking = animal.go || 0;
  strokes = layer;
  baseOpacity = opacity;
  birth = birthSecond;
  strokeSeed = animal.seed;
  aheadX = Math.cos(animal.h);
  aheadZ = Math.sin(animal.h);
  turning = false;
  /* THE BODY IS NOT ON RAILS (supple.js): as it walks it rises over the leg that carries it, sinks between two steps
     and leans over the foot that is down; as it stands its weight goes slowly from the one leg to the other, and it
     breathes. The feet stay where they are, and the head is kept steadier than the body: the neck gives */
  const loose = build.perch ? 0 : 1,
    idle = loose * (1 - walking) * size,
    rides = loose * easeOf((2 * cruiseOf(build, size)) / ((build.tib + build.tar) * size * build.str), 2.4);
  carried(
    animal.ft, 0, 1, animal.x, animal.z, aheadX, aheadZ, build.kx * build.bl * size * 0.5,
    (build.tib + build.tar) * size
  );
  const swaySide = rides * carriedSide * 0.5 + idle * 0.016 * drift(time, animal.seed, 1, 0.5),
    swayAlong = idle * 0.012 * drift(time, animal.seed, 2, 0.4),
    swayUp = -rides * carriedDrop * 0.85 + idle * 0.0025 * Math.sin((time * 1.5) / Math.sqrt(size) + animal.ph);
  originX = animal.x + aheadX * swayAlong - aheadZ * swaySide;
  originY = animal.by + swayUp;
  originZ = animal.z + aheadZ * swayAlong + aheadX * swaySide;
  const vx = cam.x - animal.x,
    vy = cam.y - animal.by - size * 0.6,
    vz = cam.z - animal.z,
    dist = Math.hypot(vx, vy, vz) || 1;
  toEyeX = (vx / dist) * size;
  toEyeY = (vy / dist) * size;
  toEyeZ = (vz / dist) * size;
  /* how large it stands on the picture: showMasses the masses, showDetail what shows from some 16 px of bird, showFine
     from 40 px, showLarge from 85 px: one the eye looks closer at */
  const screenShare = ((size / dist) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    showMasses = smooth(0.008, 0.013, screenShare),
    showDetail = smooth(0.02, 0.036, screenShare),
    showFine = smooth(0.05, 0.09, screenShare),
    showLarge = smooth(0.11, 0.2, screenShare),
    far = showMasses <= 0;
  const side = -aheadZ * vx + aheadX * vz < 0 ? -1 : 1; /* which side is turned to the eye: 1 its right */
  /* how far the eye is before it or behind it (0: beside it). What lies along the bird is a sliver then: its head is
     painted across */
  const facing = (aheadX * vx + aheadZ * vz) / (Math.hypot(vx, vz) || 1),
    frontShare = smooth(0.7, 0.94, Math.abs(facing)),
    before = facing > 0 ? frontShare : 0,
    behind = facing < 0 ? frontShare : 0;
  /* THE LIGHT, as on the four-legged animals: the side turned to the eye is in the sun or in the shade, the far wing
     darker, the belly in shade */
  const groundY = animal.by,
    seen = animal.sv,
    light = lit(FULL_LIGHT, [SUNH[0] * 0.35, 0.75, SUNH[2] * 0.35], seen, groundY + size, 0.86),
    lightUnder = lit(FULL_LIGHT, [-SUNH[0] * 0.4, 0.1, -SUNH[2] * 0.4], seen * 0.3, groundY);
  const sunShare = 0.5 + 0.5 * side * (-aheadZ * SUNH[0] + aheadX * SUNH[2]),
    nearShade = lerp(0.76, 1.04, sunShare),
    farShade = 0.66;
  const shade = (albedo, level) =>
      capped([albedo[0] * light[0] * level, albedo[1] * light[1] * level, albedo[2] * light[2] * level]),
    shadeUnder = (albedo, level) => [
      albedo[0] * lightUnder[0] * level, albedo[1] * lightUnder[1] * level, albedo[2] * lightUnder[2] * level
    ];
  /* THE PLUMAGE (plumage, above) */
  const c1 = colours.c1,
    neckAlbedo = colours.neck,
    headAlbedo = colours.head,
    wingAlbedo = colours.wing,
    bellyAlbedo = colours.belly,
    legAlbedo = colours.leg;
  const backColour = shade(colours.back, nearShade),
    bellyColour = shade(bellyAlbedo, nearShade),
    nearWingColour = shade(wingAlbedo, nearShade),
    farWingColour = shade(wingAlbedo, farShade),
    neckColour = shade(neckAlbedo, nearShade),
    headColour = shade(headAlbedo, nearShade),
    legColour = shade(legAlbedo, nearShade * 0.92),
    farLegColour = shade(legAlbedo, farShade),
    underColour = mix3(shade(bellyAlbedo, nearShade * 0.62), shadeUnder(bellyAlbedo, 0.9), 0.25),
    billColour = shade(colours.bill, nearShade),
    darkColour = shade(times(headAlbedo, 0.18), nearShade);
  /* THE POSE, from wade: the knee, the body, the neck, the head */
  const unit = size,
    kneeAlong = pose[0] * unit,
    kneeUp = pose[1] * unit,
    centerAlong = pose[2] * unit,
    centerUp = pose[3] * unit,
    tilt = pose[4],
    cosTilt = Math.cos(tilt),
    sinTilt = Math.sin(tilt),
    baseAlong = pose[5] * unit,
    baseUp = pose[6] * unit,
    /* what the head does not follow of what the body does: all of it with the bill at its food, none asleep */
    steady = lerp(0.65, 1, animal.g) * (1 - (animal.ol || 0)),
    headAlong = pose[7] * unit - swayAlong * steady,
    headUp = pose[8] * unit - swayUp * steady,
    headAngle = pose[9] + 0.05 * drift(time, animal.seed, 5, 0.6) * (1 - (animal.ol || 0)),
    midAlong = pose[10] * unit - swayAlong * steady * 0.5,
    midUp = pose[11] * unit - swayUp * steady * 0.5;
  const bodyLength = build.bl * unit,
    bodyDepth = build.bd * unit,
    halfWidth = build.bw * unit,
    alongAt = (x, height) => centerAlong + (x * cosTilt - height * sinTilt) * bodyLength,
    upAt = (x, height) =>
      centerUp +
      (x * sinTilt + height * cosTilt) * bodyLength; /* a place on the body: along it and up, in shares of its length */
  const ratio = bodyDepth / bodyLength,
    headCos = Math.cos(headAngle),
    headSin = Math.sin(headAngle),
    headLength = build.hl * unit,
    headDepth = build.hd * unit,
    oneLeg = animal.ol || 0,
    billLength = build.bk * unit * (1 - 0.75 * oneLeg);
  /* sweeping, the head goes from side to side, now wider and now less; and it is held where it is while the body
     sways */
  const sweep =
    (build.mode === 'sweep' ? drift(time, animal.seed, 3, 0.95) * 0.085 * unit * animal.g : 0) - swaySide * steady;
  /* it looks aside, holds that a while, and looks another way */
  const glance = 2.6 * drift(time, animal.seed, 6, 0.42),
    looks = (0.5 * glance / Math.sqrt(1 + glance * glance)) * (1 - animal.g) * (1 - oneLeg) * (1 - 0.6 * walking);
  /* THE LEGS: from the knee down to the heel and the foot. The knee goes a little way with the foot, forward and back:
     the thigh that swings it is hidden in the feathers */
  const feet = animal.ft,
    kneeSway = (build.tib + build.tar) * unit * 0.12;
  for (let i = 0; i < 2; i++) {
    const offset = i * 9,
      footDx = feet[offset] - originX,
      footDz = feet[offset + 1] - originZ,
      swing = feet[offset + 6],
      lifted = swing < 1 ? liftOf(swing) : i === (animal.seed < 0.5 ? 0 : 1) ? oneLeg : 0,
      tucked = swing < 1 ? 0 : oneLeg * (i === (animal.seed < 0.5 ? 0 : 1) ? 1 : 0),
      footAlong = lerp(footDx * aheadX + footDz * aheadZ, kneeAlong + 0.02 * unit, tucked),
      footUp = lerp(
        feet[offset + 2] - originY + build.lift * unit * lifted * (1 - tucked), kneeUp - 0.15 * unit, tucked
      ),
      footSide = -footDx * aheadZ + footDz * aheadX,
      kneeHere = kneeAlong + clamp((footAlong - kneeAlong) * 0.25, -kneeSway, kneeSway);
    heel(kneeHere, kneeUp, footAlong, footUp, build.tib * unit, build.tar * unit);
    legKnee[i * 3] = kneeHere;
    legKnee[i * 3 + 1] = kneeUp;
    legKnee[i * 3 + 2] = (i ? 1 : -1) * build.lat * unit * 0.7;
    legHeel[i * 3] = heelAlong;
    legHeel[i * 3 + 1] = heelUp;
    legHeel[i * 3 + 2] = lerp(legKnee[i * 3 + 2], footSide, 0.5);
    legFoot[i * 3] = footAlong;
    legFoot[i * 3 + 1] = footUp;
    legFoot[i * 3 + 2] = footSide;
    legLift[i] = lifted;
  }
  for (let i = 0; i < 2; i++) {
    const nearSide = (i ? 1 : -1) === side,
      colour = nearSide ? legColour : farLegColour,
      base = i * 3;
    strokeIndex = 40 + i * 8;
    if (far) {
      stroke(
        legKnee[base], legKnee[base + 1], legKnee[base + 2], legHeel[base], legHeel[base + 1], legHeel[base + 2],
        legFoot[base], legFoot[base + 1], legFoot[base + 2], build.tw * unit * 1.2, colour, colour, 1, 0.3, 0, 1
      );
      continue;
    }
    const legKneeAlong = legKnee[base],
      legKneeUp = legKnee[base + 1],
      heelDx = legHeel[base] - legKneeAlong,
      heelDy = legHeel[base + 1] - legKneeUp;
    /* the feathered top of the leg (an ostrich's bare thigh), then the bare bone to the heel, and the shank to the foot
     */
    flat(
      stroke(
        legKneeAlong + (centerAlong - legKneeAlong) * 0.3, legKneeUp + (centerUp - legKneeUp) * 0.3,
        legKnee[base + 2] * 0.8, legKneeAlong + heelDx * build.fth * 0.4, legKneeUp + heelDy * build.fth * 0.4,
        legKnee[base + 2], legKneeAlong + heelDx * build.fth, legKneeUp + heelDy * build.fth,
        lerp(legKnee[base + 2], legHeel[base + 2], build.fth), build.tw * unit * build.thw,
        nearSide ? shade(colours.thigh, nearShade) : shade(colours.thigh, farShade),
        build.fth > 0.7 ? shade(colours.thigh, nearSide ? nearShade : farShade) : colour, 2, 0.3, 0, showMasses
      ),
      i ? 1 : -1,
      1,
      0
    );
    /* from before or behind the thigh against the body is seen by its edge: there it is painted as broad as it is, or
       the legs hang loose under the bird */
    if (frontShare > 0) {
      const thighColour = shade(colours.thigh, (nearSide ? nearShade : lerp(farShade, nearShade, 0.6)) * 0.94);
      strokeIndex = 56 + i;
      stroke(
        legKneeAlong + (centerAlong - legKneeAlong) * 0.6, legKneeUp + (centerUp - legKneeUp) * 0.6,
        legKnee[base + 2] * 0.9, legKneeAlong + heelDx * build.fth * 0.35, legKneeUp + heelDy * build.fth * 0.35,
        legKnee[base + 2], legKneeAlong + heelDx * build.fth * 1.1, legKneeUp + heelDy * build.fth * 1.1,
        lerp(legKnee[base + 2], legHeel[base + 2], build.fth), build.tw * unit * build.thw, thighColour, thighColour, 1,
        0.3, 0, showMasses * frontShare
      );
      strokeIndex = 41 + i * 8;
    }
    stroke(
      legKneeAlong + heelDx * build.fth * 0.7, legKneeUp + heelDy * build.fth * 0.7,
      lerp(legKnee[base + 2], legHeel[base + 2], build.fth * 0.7), legKneeAlong + heelDx * 0.8,
      legKneeUp + heelDy * 0.8, lerp(legKnee[base + 2], legHeel[base + 2], 0.8), legHeel[base], legHeel[base + 1],
      legHeel[base + 2], build.tw * unit * 1.15, colour, colour, 0, 0.3, 0, 1
    );
    stroke(
      legHeel[base], legHeel[base + 1], legHeel[base + 2], (legHeel[base] + legFoot[base]) * 0.5,
      (legHeel[base + 1] + legFoot[base + 1]) * 0.5, (legHeel[base + 2] + legFoot[base + 2]) * 0.5, legFoot[base],
      legFoot[base + 1], legFoot[base + 2], build.tw * unit * 0.9, colour, colour, 0, 0.3, 0, 1
    );
    /* a Chilean flamingo's heels are red on legs of grey, and that is seen from as far as the legs are */
    if (colours.joint !== null) {
      const red = shade(colours.joint, nearSide ? nearShade : farShade),
        up = 0.16,
        low = 0.13;
      strokeIndex = 46 + i * 8;
      stroke(
        legHeel[base] - heelDx * up, legHeel[base + 1] - heelDy * up,
        lerp(legHeel[base + 2], legKnee[base + 2], up), legHeel[base], legHeel[base + 1], legHeel[base + 2],
        lerp(legHeel[base], legFoot[base], low), lerp(legHeel[base + 1], legFoot[base + 1], low),
        lerp(legHeel[base + 2], legFoot[base + 2], low), build.tw * unit * 1.75, red, red, 2, 0.2, 0.004, 1
      );
      strokeIndex = 42 + i * 8;
    }
    /* near by: the heel, and the toes, spread on the ground, or hanging as the foot is carried */
    if (showDetail > 0) {
      const jointColour = colours.joint !== null ? shade(colours.joint, nearSide ? nearShade : farShade) : colour;
      stroke(
        legHeel[base] - build.tw * unit * 0.4, legHeel[base + 1], legHeel[base + 2], legHeel[base],
        legHeel[base + 1] - build.tw * unit * 0.2, legHeel[base + 2], legHeel[base] + build.tw * unit * 0.4,
        legHeel[base + 1], legHeel[base + 2], build.tw * unit * 1.6, jointColour, jointColour, 3, 0.3, 0.01, showDetail
      );
      if (feet[i * 9 + 2] > SEA - 0.03) {
        const liftNow = legLift[i],
          toeLength = build.toe * unit * (1 - 0.45 * liftNow),
          ankleAlong = legFoot[base],
          ankleUp = legFoot[base + 1] + build.tw * unit * 0.2,
          ankleSide = legFoot[base + 2],
          toeDrop = liftNow * toeLength * 0.6,
          toeColour = shade(colours.feet, nearSide ? nearShade * 0.92 : farShade);
        const toes = build.kind === 'ostrich' ? TOES_TWO : TOES_THREE;
        for (const toeAngle of toes)
          stroke(
            ankleAlong, ankleUp, ankleSide, ankleAlong + Math.cos(toeAngle) * toeLength * 0.5, ankleUp - toeDrop * 0.5,
            ankleSide + Math.sin(toeAngle) * toeLength * 0.5, ankleAlong + Math.cos(toeAngle) * toeLength,
            ankleUp - toeDrop, ankleSide + Math.sin(toeAngle) * toeLength, build.tw * unit * 0.8, toeColour, toeColour,
            1, 0.3, 0, showDetail
          );
        /* a goose's and a swan's are webbed: the skin between the toes, flat on the ground */
        if (build.kind === 'goose' || build.kind === 'swan') {
          strokeIndex = 230 + i;
          stroke(
            ankleAlong + toeLength * 0.95, ankleUp - toeDrop, ankleSide, ankleAlong + toeLength * 0.6,
            ankleUp - toeDrop * 0.6, ankleSide, ankleAlong - toeLength * 0.1, ankleUp, ankleSide, toeLength * 0.95,
            times(toeColour, 0.88), times(toeColour, 0.88), 1, 0.2, 0, showDetail
          );
          strokeIndex = 47 + i * 8;
        }
        if (build.kind !== 'ostrich')
          stroke(
            ankleAlong, ankleUp, ankleSide, ankleAlong - toeLength * 0.18, ankleUp - toeDrop * 0.3, ankleSide,
            ankleAlong - toeLength * 0.35, ankleUp - toeDrop * 0.5, ankleSide, build.tw * unit * 0.7, toeColour,
            toeColour, 1, 0.3, 0, showDetail
          );
      }
    }
  }
  if (build.perch) stump(build, def, unit, shade, nearShade, showMasses, showFine);
  if (def.dries) openWings(animal, colours, unit, alongAt, upAt, ratio, shade, side, time, showMasses, showDetail);
  /* THE BODY: an egg from the tail to the breast, and the breast across it, so that it has a front as well as a side */
  strokeIndex = 0;
  stroke(
    alongAt(-0.5, 0), upAt(-0.5, 0), 0, alongAt(-0.02, ratio * 0.06), upAt(-0.02, ratio * 0.06), 0,
    alongAt(0.46, ratio * 0.05), upAt(0.46, ratio * 0.05), 0, bodyDepth * 1.02, backColour, bellyColour, 2, 0.25, 0, 1
  );
  if (far) {
    strokeIndex = 10;
    stroke(
      baseAlong, baseUp, 0, midAlong, midUp, 0, headAlong, headUp, sweep, build.nw * unit * 1.1, neckColour, neckColour,
      1, 0.3, 0, 1
    );
    strokeIndex = 12;
    stroke(
      headAlong - headCos * headLength * 0.2, headUp - headSin * headLength * 0.2, sweep,
      headAlong + headCos * headLength * 0.5, headUp + headSin * headLength * 0.5, sweep,
      headAlong + headCos * (headLength + billLength), headUp + headSin * (headLength + billLength), sweep, headDepth,
      headColour, billColour, 1, 0.3, 0, 1
    );
    return;
  }
  /* seen from before or behind, the body along it is a sliver: there it is painted across, as broad as the bird is.
     From before a round breast between the bends of the two folded wings; from behind the wings themselves, that lie
     over the back and meet over the tail */
  if (frontShare > 0) {
    const share = frontShare * showMasses,
      frontColour = shade(before > 0 ? colours.breast : wingAlbedo, nearShade * 0.95);
    strokeIndex = 8;
    stroke(
      centerAlong, upAt(0, ratio * 0.56), 0, centerAlong, centerUp, 0, centerAlong, upAt(0, -ratio * 0.52), 0,
      halfWidth * lerp(1.2, 2.3, frontShare), before > 0 ? mix3(backColour, frontColour, 0.6) : backColour,
      before > 0 ? bellyColour : frontColour, 2, 0.25, 0.004, share
    );
    for (let sign = -1; sign <= 1; sign += 2) {
      const wingColour = shade(wingAlbedo, lerp(farShade, nearShade, sign === side ? 0.92 : 0.5));
      strokeIndex = 240 + (sign + 1) * 2;
      if (before > 0)
        stroke(
          alongAt(0.3, ratio * 0.42), upAt(0.3, ratio * 0.42), sign * halfWidth * 0.5, alongAt(0.16, ratio * 0.08),
          upAt(0.16, ratio * 0.08), sign * halfWidth * 1.02, alongAt(0, -ratio * 0.4), upAt(0, -ratio * 0.4),
          sign * halfWidth * 0.72, halfWidth * 0.56, wingColour, times(wingColour, 0.9), 2, 0.3, 0.026, share
        );
      else {
        stroke(
          alongAt(0.3, ratio * 0.34), upAt(0.3, ratio * 0.34), sign * halfWidth * 0.42, alongAt(-0.1, ratio * 0.1),
          upAt(-0.1, ratio * 0.1), sign * halfWidth * 0.68, alongAt(-0.6, -ratio * 0.12), upAt(-0.6, -ratio * 0.12),
          sign * halfWidth * 0.1, halfWidth * 1.08, wingColour, times(wingColour, 0.94), 2, 0.3, 0.026, share
        );
        if (build.tail !== 'plume' && build.tail !== 'bustle')
          stroke(
            alongAt(-0.3, ratio * 0.02), upAt(-0.3, ratio * 0.02), sign * halfWidth * 0.34, alongAt(-0.5, -ratio * 0.06),
            upAt(-0.5, -ratio * 0.06), sign * halfWidth * 0.2, alongAt(-0.72, -ratio * 0.14), upAt(-0.72, -ratio * 0.14),
            sign * halfWidth * 0.06, halfWidth * 0.4, shade(colours.prim, nearShade * 0.95),
            shade(colours.prim, nearShade * 0.85), 1, 0.3, 0.032, share
          );
      }
    }
  }
  strokeIndex = 1;
  stroke(
    baseAlong, baseUp, 0, alongAt(0.36, -ratio * 0.12), upAt(0.36, -ratio * 0.12), 0, alongAt(0.22, -ratio * 0.42),
    upAt(0.22, -ratio * 0.42), 0, bodyLength * 0.3, shade(colours.breast, nearShade), bellyColour, 2, 0.3, 0.01,
    showMasses * (1 - behind)
  );
  strokeIndex = 2;
  stroke(
    alongAt(-0.34, -ratio * 0.36), upAt(-0.34, -ratio * 0.36), 0, alongAt(0, -ratio * 0.44), upAt(0, -ratio * 0.44), 0,
    alongAt(0.3, -ratio * 0.36), upAt(0.3, -ratio * 0.36), 0, bodyDepth * 0.42, underColour, underColour, 2, 0.45,
    0.015, showMasses * (1 - 0.7 * behind)
  );
  /* a dark patch on the belly (a dunlin's in summer) */
  if (colours.patch) {
    const bellyPatchColour = shade(colours.patch, nearShade * 0.9),
      patchSide = side * halfWidth * (1 - before);
    strokeIndex = 58;
    stroke(
      alongAt(-0.2, -ratio * 0.2), upAt(-0.2, -ratio * 0.2), patchSide * 0.3, alongAt(0.02, -ratio * 0.36),
      upAt(0.02, -ratio * 0.36), patchSide * 0.35, alongAt(0.25, -ratio * 0.24), upAt(0.25, -ratio * 0.24),
      patchSide * 0.3, bodyDepth * 0.46, bellyPatchColour, bellyPatchColour, 2, 0.35, 0.017, showMasses * (1 - behind)
    );
    /* from before it lies across, low between the legs */
    if (before > 0)
      stroke(
        alongAt(0.2, -ratio * 0.24), upAt(0.2, -ratio * 0.24), -halfWidth * 0.6, alongAt(0.2, -ratio * 0.34),
        upAt(0.2, -ratio * 0.34), 0, alongAt(0.2, -ratio * 0.24), upAt(0.2, -ratio * 0.24), halfWidth * 0.6,
        bodyDepth * 0.36, bellyPatchColour, bellyPatchColour, 2, 0.35, 0.03, showMasses * before
      );
  }
  /* the folded wings, on each side, from the shoulder to the tips over the tail; the long feathers at their end */
  for (let sign = -1; sign <= 1; sign += 2) {
    const nearSide = sign === side,
      wingSide = sign * halfWidth * 0.7;
    strokeIndex = 3 + (sign + 1);
    flat(
      stroke(
        alongAt(0.32, ratio * 0.12), upAt(0.32, ratio * 0.12), wingSide, alongAt(-0.12, ratio * 0.2),
        upAt(-0.12, ratio * 0.2), wingSide * 1.1, alongAt(-0.66, ratio * -0.02), upAt(-0.66, ratio * -0.02),
        wingSide * 0.5, bodyDepth * 0.56, nearSide ? nearWingColour : farWingColour,
        nearSide ? times(nearWingColour, 1.06) : farWingColour, 2, 0.3, nearSide ? 0.02 : 0, showMasses
      ),
      sign,
      0.6,
      0.8
    );
    if (build.tail !== 'plume') {
      const flightFeathers = colours.flight,
        primStart = flightFeathers ? 0.12 : -0.1;
      flat(
        stroke(
          alongAt(primStart, ratio * 0.1), upAt(primStart, ratio * 0.1), wingSide * 1.05,
          alongAt((primStart - 0.72) * 0.5, ratio * 0.08), upAt((primStart - 0.72) * 0.5, ratio * 0.08), wingSide,
          alongAt(-0.72, ratio * -0.06), upAt(-0.72, ratio * -0.06), wingSide * 0.5,
          bodyDepth * (flightFeathers ? 0.4 : 0.26), shade(colours.prim, nearSide ? nearShade : farShade),
          shade(colours.prim, (nearSide ? nearShade : farShade) * 0.9), 1, 0.3, nearSide ? 0.03 : 0.005,
          flightFeathers ? showMasses : showDetail
        ),
        sign,
        0.6,
        0.8
      );
    }
  }
  /* white shoulders: the small feathers at the bend of the folded wing, an oval that lies along its edge */
  if (colours.epaulet !== null)
    for (let sign = -1; sign <= 1; sign += 2) {
      const nearSide = sign === side,
        white = shade(colours.epaulet, nearSide ? nearShade : farShade),
        out = sign * halfWidth * (0.78 + 0.2 * frontShare);
      for (let k = 0; k < 3; k++) {
        const x = 0.35 - k * 0.04,
          y = ratio * (0.29 - k * 0.12);
        strokeIndex = 276 + k + (sign + 1) * 2;
        stroke(alongAt(x + 0.03, y + ratio * 0.02), upAt(x + 0.03, y + ratio * 0.02), out * 0.9, alongAt(x - 0.09, y + ratio * 0.05),
          upAt(x - 0.09, y + ratio * 0.05), out, alongAt(x - 0.24 + k * 0.04, y - ratio * 0.01), upAt(x - 0.24 + k * 0.04, y - ratio * 0.01), out * 0.96,
          bodyDepth * 0.27, white, times(white, 0.95), k === 1 ? 0 : 2, 0.35, nearSide ? 0.038 : 0.008, showMasses);
      }
    }
  /* the back, in the light from above: it comes down to the folded wing, that lies over its edge. A back of another
     colour than the wing (a night heron's) is a mantle that lies over the wing */
  strokeIndex = 6;
  {
    const mantle = colours.mantle !== null;
    stroke(
      alongAt(-0.44, ratio * 0.24), upAt(-0.44, ratio * 0.24), 0, alongAt(-0.05, ratio * 0.34),
      upAt(-0.05, ratio * 0.34), 0, alongAt(0.38, ratio * 0.2), upAt(0.38, ratio * 0.2), 0,
      bodyDepth * (mantle ? 0.52 : 0.44),
      shade(mantle ? colours.mantle : mix3(colours.back, wingAlbedo, 0.5), Math.min(nearShade * 1.1, 1.15)),
      mantle ? shade(colours.mantle, nearShade) : nearWingColour, 2, 0.3, mantle ? 0.031 : 0.012, showMasses
    );
  }
  /* NEAR BY, on the plumage of the side turned to the eye: the dark middles and the pale or golden edges of the
     feathers of the back and the folded wing, in rows; streaks down the breast */
  if (showDetail > 0 && (colours.fleck !== null || colours.spangle !== null)) {
    const fleckColour = colours.fleck !== null ? shade(colours.fleck, nearShade) : null,
      spangleColour = colours.spangle !== null ? shade(colours.spangle, nearShade * 1.05) : null,
      rowSide = side * halfWidth * 0.72;
    strokeIndex = 60;
    for (let k = 0; k < 9; k++) {
      const row = k % 3,
        x = 0.24 - ((k / 3) | 0) * 0.24 - row * 0.07 + (hash(animal.seed, 80 + k) - 0.5) * 0.05,
        height = ratio * (0.3 - row * 0.14),
        colour = k % 2 && spangleColour !== null ? spangleColour : fleckColour !== null ? fleckColour : spangleColour;
      stroke(
        alongAt(x, height), upAt(x, height), rowSide, alongAt(x - 0.045, height - ratio * 0.02),
        upAt(x - 0.045, height - ratio * 0.02), rowSide, alongAt(x - 0.09, height - ratio * 0.06),
        upAt(x - 0.09, height - ratio * 0.06), rowSide, bodyDepth * 0.11, colour, colour, 1, 0.35, 0.034,
        showDetail * (1 - 0.85 * frontShare)
      );
    }
  }
  /* LARGE ON THE PICTURE: the folded wing is one flat mark there. The feathers that cover it, in two rows that lie back
     over one another, each a little lighter or darker than the next (flat strokes: pointed ones side by side are a row
     of lumps); and soft feathers down the breast */
  if (showLarge > 0 && frontShare < 1) {
    const fromSide = showLarge * (1 - frontShare),
      featherSide = side * halfWidth * 0.76;
    for (let k = 0; k < WING_FEATHERS; k++) {
      const row = k & 1,
        x = lerp(0.2, -0.36, ((k >> 1) + row * 0.5) / (WING_FEATHERS / 2)) + (hash(animal.seed, 120 + k) - 0.5) * 0.03,
        height = ratio * (lerp(0.2, 0.1, smooth(-0.1, -0.5, x)) + (row ? -0.13 : 0.08)),
        tone = nearShade * ((k >> 1) & 1 ? 0.92 : 1.05) * (0.97 + 0.06 * hash(animal.seed, 140 + k)),
        colour = shade(wingAlbedo, Math.min(tone, 1.15));
      strokeIndex = 200 + k;
      stroke(
        alongAt(x, height), upAt(x, height), featherSide, alongAt(x - 0.08, height - ratio * 0.015),
        upAt(x - 0.08, height - ratio * 0.015), featherSide, alongAt(x - 0.16, height - ratio * 0.06),
        upAt(x - 0.16, height - ratio * 0.06), featherSide, bodyDepth * 0.17, colour, colour, 0, 0.5, 0.036,
        fromSide * 0.6
      );
    }
    for (let k = 0; k < 5; k++) {
      const t = (k + 0.5) / 5,
        x = lerp(0.4, 0.24, t) + (hash(animal.seed, 160 + k) - 0.5) * 0.04,
        height = ratio * lerp(0.2, -0.3, t),
        colour = shade(colours.breast, Math.min(nearShade * (k & 1 ? 0.9 : 1.08), 1.15));
      strokeIndex = 220 + k;
      stroke(
        alongAt(x, height), upAt(x, height), featherSide * 0.4, alongAt(x - 0.03, height - ratio * 0.07),
        upAt(x - 0.03, height - ratio * 0.07), featherSide * 0.4, alongAt(x - 0.08, height - ratio * 0.13),
        upAt(x - 0.08, height - ratio * 0.13), featherSide * 0.4, bodyDepth * 0.13, colour, colour, 1, 0.5, 0.024,
        fromSide * 0.5
      );
    }
  }
  if (showDetail > 0 && colours.streak !== null) {
    const streakColour = shade(colours.streak, nearShade);
    strokeIndex = 70;
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.5) / 6,
        x = lerp(0.4, 0.2, t) + (hash(animal.seed, 90 + k) - 0.5) * 0.04,
        height = ratio * lerp(0.28, -0.34, t),
        /* from before they are on both sides of the breast */
        streakSide = halfWidth * lerp(side * (k % 2 ? 0.5 : 0.22), (k % 2 ? 1 : -1) * (0.2 + 0.09 * k), before);
      stroke(
        alongAt(x, height), upAt(x, height), streakSide, alongAt(x - 0.012, height - ratio * 0.07),
        upAt(x - 0.012, height - ratio * 0.07), streakSide, alongAt(x - 0.03, height - ratio * 0.14),
        upAt(x - 0.03, height - ratio * 0.14), streakSide, bodyDepth * 0.06, streakColour, streakColour, 1, 0.35, 0.03,
        showDetail * (1 - behind)
      );
    }
  }
  /* THE TAIL: short; a crane's bustle of long feathers that droops over it; an ostrich's plumes; a long tail held out,
     or cocked up when the bird stands (a roadrunner's) */
  strokeIndex = 7;
  {
    const tailColour = shade(colours.tail, nearShade);
    if (build.tail === 'bustle') {
      const bustleColour = shade(colours.bust, nearShade);
      stroke(
        alongAt(-0.15, ratio * 0.3), upAt(-0.15, ratio * 0.3), 0, alongAt(-0.62, ratio * 0.32),
        upAt(-0.62, ratio * 0.32), 0, alongAt(-0.74, -ratio * 0.5), upAt(-0.74, -ratio * 0.5), 0, bodyDepth * 0.55,
        bustleColour, times(bustleColour, 0.85), 2, 0.3, 0.03, showMasses
      );
      stroke(
        alongAt(-0.3, ratio * 0.2), upAt(-0.3, ratio * 0.2), side * halfWidth * 0.3, alongAt(-0.66, ratio * 0.1),
        upAt(-0.66, ratio * 0.1), side * halfWidth * 0.4, alongAt(-0.7, -ratio * 0.75), upAt(-0.7, -ratio * 0.75),
        side * halfWidth * 0.3, bodyDepth * 0.3, times(bustleColour, 0.8), times(bustleColour, 0.7), 1, 0.35, 0.04,
        showDetail
      );
    } else if (build.tail === 'plume') {
      /* a tuft of loose plumes that hang over one another; the same, smaller, at the end of each wing; and the dark
         ones that hang from its flank */
      const plumes = (count, x, height, reach, drop, plumeSide, width, colour, lift, share) => {
        for (let k = 0; k < count; k++) {
          const t = count > 1 ? k / (count - 1) : 0.5,
            rootX = x + 0.13 * (0.5 - t),
            rootY = ratio * (height - 0.16 * t),
            endX = rootX - reach * (1 - 0.35 * Math.abs(t - 0.4)),
            endY = rootY - ratio * drop * (0.5 + t);
          stroke(
            alongAt(rootX, rootY), upAt(rootX, rootY), plumeSide,
            alongAt(rootX - reach * 0.55, rootY + ratio * (0.08 - 0.1 * t)),
            upAt(rootX - reach * 0.55, rootY + ratio * (0.08 - 0.1 * t)), plumeSide, alongAt(endX, endY),
            upAt(endX, endY), plumeSide, bodyDepth * width, times(colour, k & 1 ? 0.88 : 1.04), colour, 2, 0.6,
            lift + k * 0.002, share
          );
        }
      };
      plumes(4, -0.36, 0.26, 0.3, 0.42, 0, 0.26, tailColour, 0.012, showMasses);
      plumes(3, -0.16, 0.02, 0.3, 0.3, side * halfWidth * 0.8, 0.22, shade(colours.prim, nearShade), 0.034,
        showMasses * (1 - 0.8 * frontShare));
      plumes(3, 0.3, -0.24, 0.34, 0.16, side * halfWidth * 0.6, 0.26, shade(colours.c1, nearShade * 1.1), 0.028,
        showDetail * (1 - frontShare));
    } else if (build.tail === 'long') {
      const tailAngle = build.tup * (1 - walking) + 0.04,
        tailLength = build.tln,
        cosAngle = Math.cos(tailAngle),
        sinAngle = Math.sin(tailAngle),
        x0 = -0.4,
        y0 = ratio * 0.1,
        cocked = build.tup > 0;
      /* a roadrunner's is a loose bundle of long feathers, spread a little: the middle ones the longest and darkest, the
         outer ones shorter, each with a pale end */
      const feathers = cocked ? 3 : 1;
      for (let k = 0; k < feathers; k++) {
        const outer = feathers === 1 ? 0 : k === 2 ? 0 : k ? 1 : -1,
          reach = tailLength * (outer ? 0.9 : 1),
          spread = outer * 0.07,
          cosHere = Math.cos(tailAngle + spread),
          sinHere = Math.sin(tailAngle + spread),
          outSide = outer * halfWidth,
          tone = outer ? 0.95 : cocked ? 0.62 : 1,
          alongTail = t => alongAt(x0 - reach * t * cosHere, y0 + reach * t * sinHere),
          upTail = t => upAt(x0 - reach * t * cosHere, y0 + reach * t * sinHere);
        strokeIndex = k === feathers - 1 ? 7 : 250 + k * 2;
        stroke(
          alongTail(0), upTail(0), outSide * 0.1, alongTail(0.5), upTail(0.5), outSide * 0.45, alongTail(1), upTail(1),
          outSide * 0.85, bodyDepth * (cocked ? 0.27 : 0.4), times(tailColour, tone), times(tailColour, tone * 0.85),
          cocked ? 2 : 1, 0.35, outer ? 0 : 0.008, showMasses
        );
        if (colours.tip !== null && outer && showDetail > 0) {
          const tipColour = shade(colours.tip, nearShade * 0.95);
          stroke(
            alongTail(0.8), upTail(0.8), outSide * 0.72, alongTail(0.9), upTail(0.9), outSide * 0.8, alongTail(1),
            upTail(1), outSide * 0.86, bodyDepth * 0.13, tipColour, tipColour, 2, 0.35, 0.006, showDetail
          );
        }
      }
    } else
      stroke(
        alongAt(-0.4, ratio * 0.05), upAt(-0.4, ratio * 0.05), 0, alongAt(-0.55, -ratio * 0.02),
        upAt(-0.55, -ratio * 0.02), 0, alongAt(-0.68, -ratio * 0.1), upAt(-0.68, -ratio * 0.1), 0, bodyDepth * 0.36,
        tailColour, tailColour, 1, 0.35, 0, showMasses
      );
  }
  /* THE NECK: thick where it leaves the body; in one curve, or in two parts that each bend a little (an S) and overlap
   */
  {
    const kink = build.kink,
      neckWidth = build.nw * unit,
      neckThin = build.nt * unit,
      neckEndColour = colours.nk2 ? shade(neckAlbedo, nearShade * 1.04) : neckColour,
      neckHeadColour = build.bald ? shade(colours.face || c1, nearShade) : neckEndColour,
      neckTopColour = build.bald ? shade(colours.face || c1, nearShade) : headColour,
      baseColour = colours.stripe !== null ? shade(c1, nearShade) : neckColour;
    strokeIndex = 10;
    const smoothNeck = build.kind === 'flamingo';
    if (smoothNeck) {
      /* a flamingo's is a hose: one line without a corner, forward out of the breast, back, and over into the head */
      hoseThrough(baseAlong, baseUp, midAlong, midUp, headAlong, headUp, headAngle);
      const [a0, u0, a1, u1] = [hoseAlong(0.22), hoseUp(0.22), hoseAlong(0.6), hoseUp(0.6)];
      stroke(
        alongAt(0.3, ratio * 0.05), upAt(0.3, ratio * 0.05), 0, a0, u0, 0, a1, u1, sweep * 0.1, neckWidth * 1.35,
        baseColour, baseColour, 2, 0.25, 0.004, 1
      );
      for (let k = 0; k < 4; k++) {
        const from = Math.max(0, k / 2 - 0.06),
          to = Math.min(2, k / 2 + 0.56),
          middle = (from + to) / 2,
          aside = at => sweep * (at / 2) ** 1.4;
        stroke(
          hoseAlong(from), hoseUp(from), aside(from), hoseAlong(middle), hoseUp(middle), aside(middle), hoseAlong(to),
          hoseUp(to), aside(to), lerp(neckWidth * 0.94, neckThin, (k + 0.5) / 4), k < 3 ? neckColour : neckEndColour,
          k < 3 ? neckEndColour : neckTopColour, 0, 0.15, 0.006 + k * 0.0006, 1
        );
      }
    } else stroke(
      alongAt(0.3, ratio * 0.05), upAt(0.3, ratio * 0.05), 0, baseAlong + (midAlong - baseAlong) * 0.15,
      baseUp + (midUp - baseUp) * 0.15, 0, baseAlong + (midAlong - baseAlong) * 0.45, baseUp + (midUp - baseUp) * 0.45,
      sweep * 0.1, neckWidth * 1.35, build.bald ? shade(c1, nearShade) : baseColour, baseColour, 2, 0.25, 0.004, 1
    );
    if (colours.stripe !== null) {
      /* a crane's neck: the grey of the body below, dark above, and from behind the eye a white stripe down the back of
         it. Places on its curve: t from the body to the head */
      const controlAlong = 2 * midAlong - 0.5 * (baseAlong + headAlong),
        controlUp = 2 * midUp - 0.5 * (baseUp + headUp),
        neckAlongAt = t => (1 - t) * (1 - t) * baseAlong + 2 * t * (1 - t) * controlAlong + t * t * headAlong,
        neckUpAt = t => (1 - t) * (1 - t) * baseUp + 2 * t * (1 - t) * controlUp + t * t * headUp,
        stripeColour = shade(colours.stripe, nearShade),
        stripeBack = -neckThin * 0.34;
      stroke(
        baseAlong, baseUp, 0, neckAlongAt(0.27), neckUpAt(0.27), sweep * 0.1, neckAlongAt(0.55), neckUpAt(0.55),
        sweep * 0.3, neckWidth * 0.9, baseColour, baseColour, 0, 0.15, 0.006, 1
      );
      stroke(
        neckAlongAt(0.4), neckUpAt(0.4), sweep * 0.2, neckAlongAt(0.7), neckUpAt(0.7), sweep * 0.6, headAlong, headUp,
        sweep, (neckWidth + neckThin) * 0.46, neckColour, neckHeadColour, 0, 0.15, 0.008, 1
      );
      strokeIndex = 16;
      stroke(
        neckAlongAt(0.98) + stripeBack, neckUpAt(0.98) + neckThin * 0.1, sweep + side * neckThin * 0.2,
        neckAlongAt(0.74) + stripeBack, neckUpAt(0.74), sweep * 0.7 + side * neckThin * 0.2,
        neckAlongAt(0.48) + stripeBack * 0.6, neckUpAt(0.48), sweep * 0.4 + side * neckThin * 0.2, neckThin * 0.62,
        stripeColour, stripeColour, 1, 0.3, 0.014, showMasses
      );
    } else if (colours.bib !== null) {
      /* the black runs from the face down the front of the neck and hangs before the breast; the back of the neck has the
         grey of the body */
      const long = Math.hypot(headAlong - baseAlong, headUp - baseUp),
        grey = shade(c1, nearShade);
      stroke(
        baseAlong, baseUp, 0, midAlong - neckThin * 0.3, midUp, sweep * 0.4, headAlong, headUp, sweep, (neckWidth + neckThin) * 0.5,
        grey, grey, 0, 0.15, 0.006, 1
      );
      stroke(
        baseAlong + neckWidth * 0.3, baseUp - long * 0.02, 0, midAlong + neckThin * 0.2, midUp, sweep * 0.4, headAlong, headUp, sweep,
        (neckWidth + neckThin) * 0.42, neckColour, neckHeadColour, 0, 0.15, 0.008, 1
      );
      strokeIndex = 17;
      stroke(
        midAlong * 0.4 + baseAlong * 0.6 + neckThin * 0.4, midUp * 0.4 + baseUp * 0.6, 0, baseAlong + neckWidth * 0.85, baseUp - long * 0.06,
        0, baseAlong + neckWidth * 0.75, baseUp - long * 0.42, 0, neckWidth * 0.75, neckColour, neckColour, 1, 0.35, 0.02, showMasses
      );
    } else if (smoothNeck) {
      /* painted above */
    } else if (kink < 0.07)
      stroke(
        baseAlong, baseUp, 0, midAlong, midUp, sweep * 0.4, headAlong, headUp, sweep, (neckWidth + neckThin) * 0.5,
        neckColour, neckHeadColour, 0, 0.15, 0.006, 1
      );
    else {
      const firstDx = midAlong - baseAlong,
        firstDy = midUp - baseUp,
        secondDx = headAlong - midAlong,
        secondDy = headUp - midUp;
      stroke(
        baseAlong, baseUp, 0, (baseAlong + midAlong) * 0.5 + firstDy * kink, (baseUp + midUp) * 0.5 - firstDx * kink,
        sweep * 0.15, midAlong + secondDx * 0.18, midUp + secondDy * 0.18, sweep * 0.45, neckWidth * 0.92, neckColour,
        neckEndColour, 0, 0.15, 0.006, 1
      );
      stroke(
        midAlong - firstDx * 0.18, midUp - firstDy * 0.18, sweep * 0.35, (midAlong + headAlong) * 0.5 - secondDy * kink,
        (midUp + headUp) * 0.5 + secondDx * kink, sweep * 0.7, headAlong, headUp, sweep, (neckWidth + neckThin) * 0.45,
        neckEndColour, neckTopColour, 0, 0.15, 0.008, 1
      );
    }
  }
  if (colours.collar !== null && showMasses > 0) {
    const [from, to] = build.ring,
      collarColour = shade(colours.collar, nearShade),
      along = t => (t < 0.5 ? lerp(baseAlong, midAlong, t * 2) : lerp(midAlong, headAlong, t * 2 - 1)),
      up = t => (t < 0.5 ? lerp(baseUp, midUp, t * 2) : lerp(midUp, headUp, t * 2 - 1)),
      middle = (from + to) / 2;
    strokeIndex = 17;
    stroke(
      along(from), up(from), sweep * 0.05, along(middle), up(middle), sweep * 0.25, along(to), up(to), sweep * 0.45,
      lerp(build.nw, build.nt, middle) * unit * 1.12, collarColour, times(collarColour, 0.9), 0, 0.15, 0.011, showMasses
    );
  }
  const headSide = sweep,
    headAlongAt = (x, height) => headAlong + (x * headCos - height * headSin) * headLength,
    headUpAt = (x, height) => headUp + (x * headSin + height * headCos) * headLength,
    shownHeadColour = build.bald ? shade(colours.face || c1, nearShade) : headColour,
    raptor =
      build.head === 'raptor'; /* a place on the head: forward from the back of the skull, and up, in head lengths */
  turning = true;
  turnAlong = headAlong;
  turnSide = headSide;
  turnCos = Math.cos(looks);
  turnSin = Math.sin(looks);
  /* THE HEAD: a skull, an eagle's deeper and rounder; from before or behind it is painted across */
  strokeIndex = 12;
  if (raptor)
    stroke(
      headAlongAt(-0.3, 0.04), headUpAt(-0.3, 0.04), headSide, headAlongAt(0.35, 0.12), headUpAt(0.35, 0.12), headSide,
      headAlongAt(0.98, -0.02), headUpAt(0.98, -0.02), headSide, headDepth * 1.12, shownHeadColour, shownHeadColour, 2,
      0.25, 0.012, 1
    );
  else
    stroke(
      headAlongAt(-0.25, 0), headUpAt(-0.25, 0), headSide, headAlongAt(0.4, 0.04), headUpAt(0.4, 0.04), headSide,
      headAlongAt(1.02, -0.05), headUpAt(1.02, -0.05), headSide, headDepth * 1.05, shownHeadColour, shownHeadColour, 2,
      0.25, 0.012, 1
    );
  if (frontShare > 0) {
    strokeIndex = 18;
    stroke(
      headAlongAt(0.4, 0.04), headUpAt(0.4, 0.04), headSide - headDepth * 0.62, headAlongAt(0.42, 0.1),
      headUpAt(0.42, 0.1), headSide, headAlongAt(0.4, 0.04), headUpAt(0.4, 0.04), headSide + headDepth * 0.62,
      headDepth * 1.02, shownHeadColour, shownHeadColour, 2, 0.25, 0.0125, frontShare
    );
    /* under it, where it stands before the breast, the shade of the chin: a head on short legs is lost in the breast
       without it */
    if (before > 0 && build.nl < 0.3)
      stroke(
        headAlongAt(0.1, -0.45), headUpAt(0.1, -0.45), headSide - headDepth * 0.5, headAlongAt(0.1, -0.62),
        headUpAt(0.1, -0.62), headSide, headAlongAt(0.1, -0.45), headUpAt(0.1, -0.45), headSide + headDepth * 0.5,
        headDepth * 0.42, times(neckColour, 0.72), times(neckColour, 0.72), 2, 0.3, 0.0118, before * showMasses * 0.8
      );
  }
  if (colours.forehead !== null) {
    const white = shade(colours.forehead, nearShade * 1.05);
    strokeIndex = 19;
    stroke(headAlongAt(0.4, 0.44), headUpAt(0.4, 0.44), headSide, headAlongAt(0.72, 0.38), headUpAt(0.72, 0.38), headSide, headAlongAt(0.96, 0.14),
      headUpAt(0.96, 0.14), headSide, headDepth * 0.3, white, white, 2, 0.3, 0.0135, showDetail);
  }
  /* the bill: along the head, curved down (an ibis) or up (an avocet), bent (a flamingo), broad at its end (a
     spoonbill), deep at its root and hooked (a secretarybird) */
  {
    const billBase = 0.9,
      billShare = billLength / headLength,
      billWidth = build.bkw * unit;
    strokeIndex = 13;
    if (build.bill === 'bent') {
      const billTipColour = shade([0.05, 0.04, 0.04], nearShade),
        billMid = billBase + billShare * 0.5,
        bendAngle = -0.9,
        bendAlong = billMid + Math.cos(bendAngle) * billShare * 0.55,
        bendUp = Math.sin(bendAngle) * billShare * 0.55;
      stroke(
        headAlongAt(billBase - 0.1, -0.02), headUpAt(billBase - 0.1, -0.02), headSide,
        headAlongAt(billBase + billShare * 0.25, -0.03), headUpAt(billBase + billShare * 0.25, -0.03), headSide,
        headAlongAt(billMid, -0.06), headUpAt(billMid, -0.06), headSide, billWidth, billColour, billColour, 0, 0.3,
        0.015, 1
      );
      stroke(
        headAlongAt(billMid - 0.05, -0.06), headUpAt(billMid - 0.05, -0.06), headSide,
        headAlongAt((billMid + bendAlong) * 0.5, (-0.06 + bendUp) * 0.5),
        headUpAt((billMid + bendAlong) * 0.5, (-0.06 + bendUp) * 0.5), headSide, headAlongAt(bendAlong, bendUp),
        headUpAt(bendAlong, bendUp), headSide, billWidth * 0.85, billColour, billTipColour, 1, 0.3, 0.018, 1
      );
    } else if (build.bill === 'hook') {
      const billTipColour = shade(times(colours.bill, 0.3), nearShade);
      stroke(
        headAlongAt(billBase - 0.22, 0.0), headUpAt(billBase - 0.22, 0.0), headSide,
        headAlongAt(billBase + billShare * 0.4, 0.0), headUpAt(billBase + billShare * 0.4, 0.0), headSide,
        headAlongAt(billBase + billShare * 0.88, -0.14), headUpAt(billBase + billShare * 0.88, -0.14), headSide,
        billWidth * 1.2, billColour, billColour, 1, 0.3, 0.015, 1
      );
      stroke(
        headAlongAt(billBase + billShare * 0.5, 0.02), headUpAt(billBase + billShare * 0.5, 0.02), headSide,
        headAlongAt(billBase + billShare * 0.92, -0.08), headUpAt(billBase + billShare * 0.92, -0.08), headSide,
        headAlongAt(billBase + billShare * 0.9, -0.5), headUpAt(billBase + billShare * 0.9, -0.5), headSide,
        billWidth * 0.6, billColour, billTipColour, 1, 0.3, 0.018, 1
      );
    } else {
      /* from before the bill is short, and as broad as it is */
      const billCurve = build.bc * billShare * 0.18,
        width = (build.bill === 'heavy' ? billWidth * 1.05 : billWidth) * (1 + 0.35 * before);
      stroke(
        headAlongAt(billBase - 0.15, 0), headUpAt(billBase - 0.15, 0), headSide,
        headAlongAt(billBase + billShare * 0.5, -billCurve), headUpAt(billBase + billShare * 0.5, -billCurve), headSide,
        headAlongAt(billBase + billShare, -billCurve * 2.6), headUpAt(billBase + billShare, -billCurve * 2.6), headSide,
        width, billColour, times(billColour, 0.92), 1, 0.3, 0.015, 1
      );
      if (build.bill === 'spoon') {
        /* it broadens from the middle on into a flat spoon, that may be pale at its end */
        const along = (from, to, broad, colour, lift, share) =>
          stroke(
            headAlongAt(billBase + billShare * from, 0), headUpAt(billBase + billShare * from, 0), headSide,
            headAlongAt(billBase + billShare * (from + to) * 0.5, 0.02),
            headUpAt(billBase + billShare * (from + to) * 0.5, 0.02), headSide,
            headAlongAt(billBase + billShare * to, 0), headUpAt(billBase + billShare * to, 0), headSide,
            billWidth * broad, colour, colour, 2, 0.2, lift, share
          );
        along(0.2, 0.95, 0.95, billColour, 0.016, showMasses);
        along(0.6, 1.08, 2.1, billColour, 0.02, showMasses);
        if (colours.tip !== null) along(0.88, 1.09, 1.3, shade(colours.tip, nearShade), 0.024, showDetail);
      }
    }
  }
  /* what tells the kind from far: the bare orange face of a secretarybird and the black quills behind its head; a
     roadrunner's shaggy crest, up when it stands and laid back as it runs */
  if (raptor && colours.face !== null) {
    const faceColour = shade(colours.face, nearShade);
    for (let sign = -1; sign <= 1; sign += 2) {
      const share = sign === side ? 1 - behind : before,
        faceSide = headSide + sign * headDepth * lerp(0.3, 0.4, before);
      if (share <= 0) continue;
      strokeIndex = sign === side ? 19 : 39;
      stroke(
        headAlongAt(0.36, -0.04), headUpAt(0.36, -0.04 + 0.3 * before), faceSide, headAlongAt(0.7, 0.05),
        headUpAt(0.7, 0.05), faceSide, headAlongAt(1.04, 0.04), headUpAt(1.04, 0.04 - 0.34 * before), faceSide,
        headDepth * lerp(0.66, 0.42, before), faceColour, faceColour, 2, 0.3, 0.03, showMasses * share
      );
    }
  }
  if (build.crest === 'quill' && colours.plume !== null) {
    const quillColour = shade(colours.plume, nearShade);
    strokeIndex = 28;
    for (let k = 0; k < 5; k++) {
      const angle = headAngle + PI - 0.4 + k * 0.24,
        quillLength = headLength * (1.25 + 0.35 * hash(animal.seed, 50 + k)),
        rootAlong = headAlongAt(-0.05, 0.2 - k * 0.06),
        rootUp = headUpAt(-0.05, 0.2 - k * 0.06),
        /* they stand out to both sides as well: a fan behind the head from before */
        quillSide = headSide + (k - 2) * headDepth * 0.1,
        quillOut = (((k * 2) % 5) - 2) * headDepth * 0.42;
      stroke(
        rootAlong + Math.cos(angle) * quillLength, rootUp + Math.sin(angle) * quillLength, quillSide + quillOut,
        rootAlong + Math.cos(angle) * quillLength * 0.5,
        rootUp + Math.sin(angle) * quillLength * 0.5 + quillLength * 0.04, quillSide + quillOut * 0.45, rootAlong,
        rootUp, quillSide,
        headDepth * 0.3, quillColour, quillColour, 1, 0.4, 0.02, showMasses
      );
    }
  }
  if (build.crest === 'shag' && colours.plume !== null) {
    const shagColour = shade(colours.plume, nearShade);
    strokeIndex = 28;
    for (let k = 0; k < 4; k++) {
      const angle = headAngle + PI * 0.5 + 0.3 + k * 0.2 + walking * 0.85,
        shagLength = headLength * (0.62 - 0.07 * k),
        rootAlong = headAlongAt(0.5 - k * 0.14, 0.36),
        rootUp = headUpAt(0.5 - k * 0.14, 0.36),
        shagSide = headSide + (k % 2 ? 1 : -1) * headDepth * 0.12;
      stroke(
        rootAlong, rootUp, shagSide, rootAlong + Math.cos(angle) * shagLength * 0.5,
        rootUp + Math.sin(angle) * shagLength * 0.5, shagSide, rootAlong + Math.cos(angle) * shagLength,
        rootUp + Math.sin(angle) * shagLength, shagSide, headDepth * 0.34, shagColour, shagColour, 1, 0.4, 0.02,
        showMasses
      );
    }
  }
  if (showDetail <= 0) return;
  /* NEAR BY. The face: a bare patch of skin, a red crown, a crest of plumes, a crown of golden bristles; a pouch under
     a marabou's neck */
  const headPoint = (x, height) => [headAlongAt(x, height), headUpAt(x, height)];
  strokeIndex = 20;
  if (colours.face !== null && !build.bald && !raptor) {
    const p0 = headPoint(0.55, -0.05),
      p1 = headPoint(0.75, -0.08),
      p2 = headPoint(0.95, -0.1);
    stroke(
      p0[0], p0[1], headSide, p1[0], p1[1], headSide, p2[0], p2[1], headSide, headDepth * 0.75,
      shade(colours.face, nearShade), shade(colours.face, nearShade), 3, 0.3, 0.03, showDetail
    );
  }
  if (colours.crown !== null && build.cap) {
    const capColour = shade(colours.crown, nearShade);
    stroke(
      headAlongAt(-0.3, -0.05), headUpAt(-0.3, -0.05), headSide, headAlongAt(0.3, 0.3), headUpAt(0.3, 0.3), headSide,
      headAlongAt(1.05, 0.05), headUpAt(1.05, 0.05), headSide, headDepth * 0.6, capColour, capColour, 2, 0.3, 0.035,
      showDetail
    );
  } else if (colours.crown !== null && build.crest !== 'crown') {
    const p0 = headPoint(0.2, 0.35),
      p1 = headPoint(0.45, 0.42),
      p2 = headPoint(0.75, 0.32);
    stroke(
      p0[0], p0[1], headSide, p1[0], p1[1], headSide, p2[0], p2[1], headSide, headDepth * 0.5,
      shade(colours.crown, nearShade), shade(colours.crown, nearShade), 3, 0.3, 0.035, showDetail
    );
  }
  if (build.crest === 'crown' && colours.crown !== null) {
    const crownColour = shade(colours.crown, nearShade);
    strokeIndex = 22;
    for (let k = 0; k < 5; k++) {
      const angle = 0.6 + k * 0.42,
        root = headPoint(0.3, 0.4),
        crownLength = headLength * 0.75;
      stroke(
        root[0], root[1], headSide + (k - 2) * headDepth * 0.06,
        root[0] + Math.cos(headAngle + angle) * crownLength * 0.5,
        root[1] + Math.sin(headAngle + angle) * crownLength * 0.5, headSide + (k - 2) * headDepth * 0.12,
        root[0] + Math.cos(headAngle + angle) * crownLength, root[1] + Math.sin(headAngle + angle) * crownLength,
        headSide + (k - 2) * headDepth * 0.2, headDepth * 0.35, crownColour, times(crownColour, 0.85), 1, 0.4, 0.03,
        showDetail
      );
    }
  }
  if (colours.plume !== null && build.crest === '') {
    const plumeColour = shade(colours.plume, nearShade);
    strokeIndex = 28;
    for (let k = 0; k < 2; k++) {
      const root = headPoint(0.05, 0.3 - k * 0.1),
        plumeLength = headLength * 1.3,
        angle = headAngle + PI - 0.25 - k * 0.18;
      stroke(
        root[0], root[1], headSide, root[0] + Math.cos(angle) * plumeLength * 0.5,
        root[1] + Math.sin(angle) * plumeLength * 0.5 + plumeLength * 0.05, headSide,
        root[0] + Math.cos(angle) * plumeLength, root[1] + Math.sin(angle) * plumeLength, headSide, headDepth * 0.22,
        plumeColour, plumeColour, 1, 0.4, 0.02, showDetail
      );
    }
  }
  if (build.genus === 'Leptoptilos') {
    const pouchColour = shade(colours.face || [0.75, 0.55, 0.5], nearShade);
    strokeIndex = 33;
    turning = false;
    stroke(
      baseAlong + unit * 0.02, baseUp - unit * 0.02, 0, baseAlong + unit * 0.06, baseUp - unit * 0.08, 0,
      baseAlong + unit * 0.04, baseUp - unit * 0.13, 0, build.nw * unit * 1.1, pouchColour, times(pouchColour, 0.9), 3,
      0.3, 0.02, showDetail
    );
    turning = true;
  }
  /* a pale stripe over the eye (a golden plover's) */
  if (colours.brow !== null) {
    const browColour = shade(colours.brow, nearShade);
    for (let sign = -1; sign <= 1; sign += 2) {
      const share = sign === side ? 1 - behind : before,
        browSide = headSide + sign * headDepth * 0.3,
        slant = sign * headDepth * 0.2 * before;
      if (share <= 0) continue;
      strokeIndex = sign === side ? 34 : 53;
      stroke(
        headAlongAt(0.2, 0.24), headUpAt(0.2, 0.24), browSide + slant, headAlongAt(0.5, 0.3), headUpAt(0.5, 0.3),
        browSide, headAlongAt(0.85, 0.2), headUpAt(0.85, 0.2), browSide - slant, headDepth * 0.2, browColour, browColour,
        2, 0.3, 0.036, showDetail * share
      );
    }
  }
  /* a Canada goose: the white patch from its chin up behind the eye */
  if (colours.cheek !== null) {
    const cheekColour = shade(colours.cheek, nearShade),
      cheekSide = headSide + side * headDepth * 0.34;
    strokeIndex = 38;
    stroke(
      headAlongAt(0.5, -0.4), headUpAt(0.5, -0.4), cheekSide, headAlongAt(0.3, -0.18), headUpAt(0.3, -0.18), cheekSide,
      headAlongAt(0.14, 0.16), headUpAt(0.14, 0.16), cheekSide, headDepth * 0.5, cheekColour, cheekColour, 2, 0.3,
      0.036, showDetail
    );
  }
  /* a demoiselle: a white plume from behind the eye, that hangs over the nape, and long black feathers from the throat
     down before the breast */
  if (colours.tuft !== null) {
    const tuftColour = shade(colours.tuft, nearShade),
      tuftSide = headSide + side * headDepth * 0.36;
    strokeIndex = 56;
    stroke(
      headAlongAt(0.36, 0.05), headUpAt(0.36, 0.05), tuftSide, headAlongAt(-0.1, 0.02), headUpAt(-0.1, 0.02), tuftSide,
      headAlongAt(-0.62, -0.75), headUpAt(-0.62, -0.75), tuftSide * 0.9, headDepth * 0.5, tuftColour, tuftColour, 1, 0.35, 0.038, showDetail
    );
  }
  /* the eye */
  for (let sign = -1; sign <= 1; sign += 2) {
    /* from before it has two */
    const share = sign === side ? 1 - behind : before,
      eyePoint = headPoint(0.42, 0.12),
      eyeSide = headSide + sign * headDepth * lerp(0.32, 0.4, before);
    if (share <= 0) continue;
    strokeIndex = sign === side ? 36 : 37;
    stroke(
      eyePoint[0] - headLength * 0.02, eyePoint[1], eyeSide, eyePoint[0], eyePoint[1], eyeSide,
      eyePoint[0] + headLength * 0.02, eyePoint[1], eyeSide, headDepth * 0.24, darkColour, darkColour, 3, 0.3, 0.04,
      showFine * share
    );
  }
}
