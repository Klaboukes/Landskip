// Fish, and what swims as fish do under water (seals, sea lions, whales, dolphins): how each family is built, how it
// swims, and how it
// is painted.
// A kind is built on the frame of its family: the outline of its body (how deep, where it is deepest, how narrow the
// tail stalk), its fins
// (where they stand on the back and the belly, how tall, how far raked back), its tail (forked, a crescent, round,
// square, a shark's with
// the upper lobe long, a lyre, a whale's flat flukes), its head, and where it bends when it swims: a tuna at the
// tail
// alone, a jack in its
// rear half, a shark along most of it; a wrasse, a damselfish, a tang hardly bend and row with their breast fins
// instead, a sea lion flies
// with its fore flippers, a whale and a dolphin bend up and down. The clock of the beat runs with the water covered.
// A school goes round its own stretch of water as one, and weaves: each fish follows the way the one ahead went, so a
// turn runs through the
// school from front to back, and no fish turns faster than it travels. Fish that hover keep to their patch of water:
// each swims to a place
// in it, hangs a while with its fins working, and goes on, turning only as it travels.
// A fish is painted as masses that lie in its own planes: its side in the plane of its back and belly, so that seen
// from above it is a
// narrow back and head-on a thin upright lens; its back from above; its depth across head-on. Its marks (bands,
// stripes, spots, the tips
// of its fins) are in nature.js.
import {TAU, lerp, smooth, times, mix3, WAY_AT, way, wideOf, weave} from '../world/world.js';
import {iceOver} from '../world/icecoast.js';
import {put, lie} from '../paint/brush.js';
import {heightAt, lit, cam, SURF, W, GLINT} from '../paint/paint.js';
import {drift, driftSpeed} from './supple.js';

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

/* THE FRAMES, in shares of the kind's length from the snout (0) to the end of the tail (1); heights in shares of its
   depth (nature.js: deep). plane: 0 it bends from side to side, 1 up and down (a whale); wd: how thick it is, in
   shares of its depth; mx: where it is deepest; tl: how long the tail fin is; ped: how deep the tail stalk is;
   hd: its head (point: a small pointed snout, sn long; jaw: a barracuda's; hump: a humphead wrasse's brow;
   beak: a parrotfish's; mouth: a bass's wide mouth; big: a sheephead's; snout: a shark's; flat: a whale shark's
   broad head; arms: a cuttlefish's, held together before it; seal; blunt: a sperm whale's; melon: a dolphin's; rostrum: a rorqual's); hu: how high the brow rises;
   tail: fork, lunate, lyre, round, trunc, het (a shark's), fluke (a whale's, lying flat), flip (a seal's hind
   flippers), clavus (a sunfish's); tsp: how far its lobes spread (radians), tw: how broad they are; dor, anal: the fins
   on the back and the belly, each [from, to, height, how far behind its base the tip lies]; pen: a pennant (the long
   first spines of a bannerfish), fil: a male's long dorsal spine, thr: the thread off the back of a butterflyfish's
   fin; fins: finlets (a tuna's); scute: the hard scales of a jack's tail stalk; gill: a shark's gill slits; pec: the
   breast fins [where, how long, how far they row; form: sickle, wing, flip]; swing: the fins on the back and the belly
   beat from side to side (a sunfish); web: the fins on the back and the belly are a membrane that runs out of the
   body all along it (the round fish of the reef), and a band across the body ends in a point inside its outline;
   fan: a lionfish's, how many rays stand free on its back and in each breast fin; skirt: a cuttlefish's fin, a hem
   along both sides of its body that runs in waves; round: the body is one round mass; jowl: a grouper's heavy lower jaw, lip and gill
   cover; muz: a sea lion's long muzzle; grazer: a dugong's, its broad upper lip turned down to the grass. How it swims: amp, how far the tail goes to the side (in shares of the
   length); bp, how much of the body bends (more: only the tail); h0, how far the head goes along; kw, how far the wave
   falls behind from head to tail (radians); stride, how far it goes on one beat (in lengths); idle, how fast its fins
   go on when it hangs still; low: how near the floor its middle may come (in lengths);
   tp: how soon the body narrows behind (0.5: late, and full to the tail; less: a slim hind part); nk: how long its
   neck is; barrel: as thick as deep;
   dp: its depth, in shares of the kind's own (deep); spn: how many spines stand free of the first fin's edge (a rockfish);
   rnd: fins with round tips; brb: a nurse shark's barbels; spk: a horn shark's spine before each fin on its back; lob: a
   shark's tail, where it is not the thin blade of a swimmer of the open water: the upper lobe [angle, length, breadth],
   the lower one the same (0: that blade).
   row, how far the breast fins row (they swim, and the tail is held). Of the frames whale and dolphin only how they
   swim counts here: whales and dolphins are painted in whales.js. */
const FISH = {
  plane: 0, eye: 0.05, wd: 0.45, mx: 0.36, tl: 0.2, ped: 0.12, hd: '', sn: 0, hu: 0, tail: 'fork', tsp: 0.55, tw: 0.32,
  dor: [[0.28, 0.72, 0.25, 0]], anal: [[0.58, 0.76, 0.22, 0]], pen: 0, fil: 0, thr: 0, fins: 0, scute: 0, gill: 0,
  pec: [0.25, 0.15, 0, ''], fan: 0, skirt: 0, swing: 0, web: 0, round: 0, jowl: 0, muz: 0, amp: 0.07, bp: 2, h0: 0.05, kw: 3.5,
  stride: 0.8, idle: 0.3, row: 0, low: 1.2, barrel: 0, tp: 0.42, nk: 0, dp: 1, spn: 0, rnd: 0, brb: 0, spk: 0, lob: 0
};
const damsel = {
  mx: 0.38, wd: 0.38, dor: [[0.26, 0.76, 0.32, 0.04]], anal: [[0.58, 0.78, 0.32, 0.04]], tail: 'fork', tsp: 0.5,
  row: 0.8, amp: 0.035, bp: 2.5, stride: 0.6, idle: 0.5, pec: [0.26, 0.17, 1, '']
};
const disc = {
  mx: 0.45, wd: 0.26, hd: 'point', sn: 0.04, tl: 0.15, web: 1, round: 1, row: 0.75, amp: 0.04, bp: 2.5, stride: 0.6,
  idle: 0.5, pec: [0.3, 0.15, 1, '']
};
const BUILD = {
  fusilier: {
    mx: 0.38, wd: 0.5, dor: [[0.3, 0.74, 0.18, 0]], anal: [[0.6, 0.76, 0.16, 0]], tl: 0.22, tsp: 0.62, amp: 0.08,
    bp: 2.2
  },
  damsel,
  anthias: {...damsel, mx: 0.37, tail: 'lyre', tl: 0.25, tsp: 0.55, tw: 0.26, fil: 1},
  tang: {
    ...disc, dor: [[0.2, 0.86, 0.22, 0]], anal: [[0.48, 0.86, 0.2, 0]], tail: 'lunate', tl: 0.16, tsp: 0.8, tw: 0.24
  },
  banner: {...disc, pen: 1, dor: [[0.3, 0.82, 0.45, 0.03]], anal: [[0.5, 0.84, 0.5, 0.05]], tail: 'trunc', sn: 0.06},
  butterfly: {...disc, dor: [[0.2, 0.85, 0.3, 0.02]], anal: [[0.52, 0.85, 0.32, 0.02]], tail: 'round', thr: 1},
  jack: {
    mx: 0.36, wd: 0.42, ped: 0.06, dor: [[0.3, 0.42, 0.22, 0], [0.46, 0.82, 0.16, 0]], anal: [[0.56, 0.82, 0.15, 0]],
    tl: 0.24, tsp: 0.65, tw: 0.24, amp: 0.08, bp: 2.6, kw: 3, scute: 1, pec: [0.27, 0.22, 0, 'sickle']
  },
  tuna: {
    eye: 0.035, mx: 0.42, wd: 0.72, ped: 0.05, dor: [[0.26, 0.4, 0.16, 0], [0.45, 0.53, 0.32, 0.05]],
    anal: [[0.52, 0.6, 0.3, 0.05]], fins: 7, tail: 'lunate', tl: 0.22, tsp: 1.02, tw: 0.17, amp: 0.06, bp: 6, h0: 0.02,
    kw: 1.6, stride: 0.7, pec: [0.27, 0.16, 0, 'sickle']
  },
  barracuda: {
    eye: 0.035, mx: 0.45, wd: 0.75, hd: 'jaw', dor: [[0.36, 0.43, 0.45, 0.01], [0.66, 0.73, 0.45, 0.02]],
    anal: [[0.68, 0.75, 0.4, 0.02]], tl: 0.15, tsp: 0.62, amp: 0.06, bp: 1.8, pec: [0.22, 0.1, 0, '']
  },
  wrasse: {
    mx: 0.36, wd: 0.45, dor: [[0.24, 0.84, 0.18, 0]], anal: [[0.56, 0.84, 0.18, 0]], tail: 'round', tl: 0.17, tsp: 0.4,
    row: 1, amp: 0.02, bp: 3, stride: 0.55, idle: 0.5, pec: [0.26, 0.14, 1, '']
  },
  batfish: {
    mx: 0.4, wd: 0.2, tl: 0.17, web: 1, round: 1, tail: 'trunc', dor: [[0.24, 0.66, 0.45, 0.1]],
    anal: [[0.42, 0.72, 0.42, 0.08]], row: 0.6, amp: 0.035, bp: 2.5, stride: 0.6, idle: 0.5, pec: [0.3, 0.12, 1, '']
  },
  bass: {
    mx: 0.33, wd: 0.5, hd: 'mouth', dor: [[0.27, 0.8, 0.26, 0.01]], anal: [[0.62, 0.78, 0.28, 0.01]], tail: 'round',
    tl: 0.18, amp: 0.08, bp: 2, pec: [0.3, 0.15, 0.2, '']
  },
  chub: {mx: 0.42, wd: 0.4, dor: [[0.26, 0.8, 0.2, 0]], anal: [[0.58, 0.8, 0.2, 0]], tsp: 0.45, amp: 0.06},
  herring: {mx: 0.4, wd: 0.5, dor: [[0.4, 0.52, 0.28, 0.01]], anal: [[0.68, 0.78, 0.12, 0]], tsp: 0.6, amp: 0.07},
  /* krill: a bowed little body with great black eyes, a fringe of legs under it that never rests, a fan of a tail */
  krill: {
    eye: 0.09, mx: 0.3, wd: 0.6, hd: 'mouth', round: 1, dor: [], anal: [[0.26, 0.74, 0.5, 0.02]], tail: 'trunc', tl: 0.16, tsp: 0.3, amp: 0.04,
    bp: 4, idle: 0.6, pec: [0.2, 0, 0, '']
  },
  /* a soldierfish, a squirrelfish: the great eye of a fish of the night, a blunt head, a spiny fin and a soft one
     behind it, a thin tail stalk and a deep fork */
  squirrel: {
    eye: 0.1, mx: 0.34, wd: 0.42, hd: 'mouth', ped: 0.09, dor: [[0.27, 0.6, 0.2, 0], [0.62, 0.77, 0.34, 0.03]],
    anal: [[0.62, 0.77, 0.3, 0.03]], tail: 'fork', tl: 0.22, tsp: 0.6, tw: 0.26, amp: 0.05, bp: 2.4, idle: 0.45,
    pec: [0.29, 0.16, 0.6, '']
  },
  shark: {
    eye: 0.018, mx: 0.33, wd: 0.8, hd: 'snout', dor: [[0.33, 0.45, 0.8, 0.06], [0.68, 0.73, 0.3, 0.02]],
    anal: [[0.7, 0.74, 0.25, 0.02]], tail: 'het', tl: 0.26, tw: 0.28, amp: 0.09, bp: 1.4, h0: 0.08, kw: 4, gill: 1,
    pec: [0.27, 0.2, 0, 'wing']
  },
  angel: {
    ...disc, dor: [[0.22, 0.9, 0.1, 0.05]], anal: [[0.5, 0.9, 0.12, 0.05]], tail: 'round', tl: 0.16, sn: 0.02
  },
  trigger: {
    ...disc, mx: 0.4, wd: 0.34, hd: 'point', sn: 0.02, eye: 0.04, dor: [[0.58, 0.88, 0.16, 0.02]], anal: [[0.6, 0.88, 0.16, 0.02]],
    tail: 'round', tl: 0.17, swing: 1, amp: 0.025
  },
  lion: {
    mx: 0.32, wd: 0.6, hd: 'mouth', dor: [[0.62, 0.78, 0.5, 0.04]], anal: [[0.62, 0.76, 0.45, 0.04]], tail: 'round', tl: 0.22,
    fan: 9, amp: 0.03, bp: 2.5, stride: 0.5, idle: 0.4, pec: [0.28, 0, 0, '']
  },
  cuttle: {
    eye: 0.045, mx: 0.58, nk: 0.2, round: 1, wd: 1.3, hd: 'arms', dor: [], anal: [], tail: '', tl: 0.03, ped: 0.5, skirt: 1, amp: 0, stride: 0.35,
    idle: 0.8, pec: [0.3, 0, 0, '']
  },
  mola: {
    eye: 0.035, mx: 0.5, wd: 0.3, tl: 0.07, round: 1, hd: 'face', tail: 'clavus', dor: [[0.56, 0.7, 0.5, 0.07]],
    anal: [[0.56, 0.7, 0.5, 0.07]], swing: 1, amp: 0, stride: 0.5, idle: 0.7, pec: [0.36, 0.08, 0.6, '']
  },
  seal: {
    eye: 0.03, mx: 0.38, wd: 1, hd: 'seal', nk: 0.08, tp: 0.4, ped: 0.2, tail: 'flip', tl: 0.15, tsp: 0.16, tw: 0.36,
    dor: [], anal: [], amp: 0.12,
    bp: 2.5, kw: 2.5, stride: 0.9, pec: [0.25, 0.13, 0, 'flip']
  },
  sealion: {
    eye: 0.024, mx: 0.37, wd: 0.95, hd: 'seal', muz: 1, nk: 0.11, tp: 0.36, ped: 0.16, tail: 'flip', tl: 0.14,
    tsp: 0.14, tw: 0.32, dor: [], anal: [],
    row: 1.3, amp: 0.025, bp: 3, stride: 1, pec: [0.28, 0.24, 1.3, 'flip']
  },
  dugong: {
    eye: 0.012, plane: 1, mx: 0.42, wd: 0.95, hd: 'grazer', tail: 'fluke', tl: 0.14, tsp: 1, tw: 0.6, ped: 0.2, dor: [], anal: [],
    amp: 0.06, bp: 2.2, h0: 0.02, kw: 2.2, stride: 0.6, idle: 0.12, pec: [0.27, 0.17, 0, 'flip'], low: 0.32, barrel: 1
  },
  whale: {
    eye: 0.01, plane: 1, mx: 0.33, wd: 0.95, hd: 'rostrum', tail: 'fluke', tl: 0.13, tsp: 1, tw: 0.35,
    dor: [[0.66, 0.71, 0.18, 0.02]], anal: [], amp: 0.06, bp: 2.5, h0: 0.03, kw: 2.5, stride: 1,
    pec: [0.26, 0.12, 0, 'flip']
  },
  dolphin: {
    eye: 0.02, plane: 1, mx: 0.38, wd: 0.9, hd: 'melon', tail: 'fluke', tl: 0.13, tsp: 1, tw: 0.35,
    dor: [[0.42, 0.55, 0.75, 0.07]], anal: [], amp: 0.07, bp: 2.5, h0: 0.03, kw: 2.5, stride: 1,
    pec: [0.27, 0.13, 0, 'flip']
  }
};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND = {
  Caesio: 'fusilier',
  Chromis: 'damsel',
  Hypsypops: 'damsel',
  Pseudanthias: 'anthias',
  Paracanthurus: 'tang',
  Zebrasoma: 'tang',
  Zanclus: 'banner',
  Amphiprion: 'damsel',
  Abudefduf: 'damsel',
  Pomacanthus: 'angel',
  Balistoides: 'trigger',
  Pterois: 'lion',
  Lutjanus: 'chub',
  Forcipiger: 'butterfly',
  Sepia: 'cuttle',
  Ascarosepion: 'cuttle',
  Heniochus: 'banner',
  Chaetodon: 'butterfly',
  Caranx: 'jack',
  Seriola: 'jack',
  Trachurus: 'jack',
  Thunnus: 'tuna',
  Sphyraena: 'barracuda',
  Cetoscarus: 'wrasse',
  Cheilinus: 'wrasse',
  Bodianus: 'wrasse',
  Halichoeres: 'wrasse',
  Platax: 'batfish',
  Paralabrax: 'bass',
  Stereolepis: 'bass',
  Epinephelus: 'bass',
  Girella: 'chub',
  Medialuna: 'chub',
  Sardinops: 'herring',
  Carcharhinus: 'shark',
  Triakis: 'shark',
  Prionace: 'shark',
  Rhincodon: 'shark',
  Mola: 'mola',
  Phoca: 'seal',
  Dugong: 'dugong',
  Plectropomus: 'bass',
  Plectorhinchus: 'bass',
  Choerodon: 'wrasse',
  Chaetodontoplus: 'angel',
  Zalophus: 'sealion',
  Arctocephalus: 'sealion',
  Physeter: 'whale',
  Balaenoptera: 'whale',
  Delphinus: 'dolphin',
  /* those of the surface, for a line-up under water (parade in fauna.js): how they swim there */
  Megaptera: 'whale',
  Eschrichtius: 'whale',
  Balaena: 'whale',
  Delphinapterus: 'dolphin',
  Monodon: 'dolphin',
  Tursiops: 'dolphin',
  Stenella: 'dolphin',
  Lagenorhynchus: 'dolphin',
  Phocoena: 'dolphin', Cephalorhynchus: 'dolphin',
  Orcaella: 'dolphin', Inia: 'dolphin', Sotalia: 'dolphin',
  /* the Caribbean */
  Azurina: 'damsel',
  Thalassoma: 'wrasse',
  Haemulon: 'chub',
  Ocyurus: 'fusilier',
  Acanthurus: 'tang',
  Holacanthus: 'angel',
  Balistes: 'trigger',
  Sparisoma: 'wrasse',
  Scarus: 'wrasse',
  Sepioteuthis: 'cuttle',
  Ginglymostoma: 'shark',
  /* the Mediterranean */
  Sarpa: 'chub',
  Diplodus: 'chub',
  Oblada: 'chub',
  Boops: 'fusilier',
  Sparus: 'chub',
  Dentex: 'chub',
  Coris: 'wrasse',
  Symphodus: 'wrasse',
  Serranus: 'bass',
  Anthias: 'anthias',
  Sciaena: 'bass',
  Mullus: 'herring',
  Dicentrarchus: 'bass',
  Monachus: 'seal',
  /* the Antarctic */
  Leptonychotes: 'seal',
  Hydrurga: 'seal',
  Notothenia: 'bass',
  Trematomus: 'bass',
  Champsocephalus: 'herring',
  Pleuragramma: 'herring',
  Euphausia: 'krill',
  /* the Gulf of California */
  Prionurus: 'tang',
  Johnrandallia: 'butterfly',
  Microspathodon: 'damsel',
  Mycteroperca: 'bass',
  Anisotremus: 'chub',
  /* the coast of California */
  Sebastes: 'bass',
  Atherinops: 'herring',
  Embiotoca: 'chub',
  Phanerodon: 'chub',
  Heterodontus: 'shark',
  Ophiodon: 'bass',
  /* out at night (hours.js) */
  Myripristis: 'squirrel',
  Sargocentron: 'squirrel',
  Holocentrus: 'squirrel'
};
const GENERA = {
  /* a leopard seal is long and low, with a great head like a reptile's and long fore flippers; a Weddell seal is a barrel
     with a small head */
  Hydrurga: {mx: 0.4, nk: 0.1, tp: 0.36, pec: [0.3, 0.2, 0.3, 'flip']},
  Leptonychotes: {mx: 0.42, nk: 0.06},
  Myripristis: {hu: 0.08, mx: 0.36},
  Holocentrus: {ped: 0.07, tl: 0.26, dor: [[0.27, 0.6, 0.24, 0], [0.62, 0.75, 0.6, 0.1]]},
  Zanclus: {sn: 0.13, tail: 'lunate', tsp: 0.75, tw: 0.22},
  Hypsypops: {tsp: 0.32, tw: 0.45},
  Amphiprion: {tail: 'round', tl: 0.18, wd: 0.42, dor: [[0.24, 0.8, 0.26, 0.02]]},
  Lutjanus: {mx: 0.34, hd: 'mouth', tsp: 0.4, dor: [[0.27, 0.8, 0.2, 0]], anal: [[0.6, 0.77, 0.24, 0.01]]},
  Forcipiger: {
    sn: 0.2, thr: 0, tl: 0.13, dor: [[0.24, 0.85, 0.16, 0.02]], anal: [[0.54, 0.85, 0.18, 0.02]]
  },
  Zebrasoma: {tail: 'trunc', sn: 0.06, dor: [[0.2, 0.86, 0.36, 0]], anal: [[0.46, 0.86, 0.32, 0]]},
  Caranx: {hu: 0.08, pec: [0.27, 0.26, 0, 'sickle']},
  Trachurus: {mx: 0.38, dor: [[0.3, 0.42, 0.2, 0], [0.46, 0.84, 0.12, 0]], anal: [[0.58, 0.84, 0.11, 0]]},
  Cetoscarus: {hd: 'beak', tail: 'lunate', tsp: 0.55, tw: 0.28, tl: 0.19},
  Cheilinus: {hd: 'hump', hu: 0.18, tl: 0.2, dor: [[0.26, 0.86, 0.2, 0.04]], anal: [[0.56, 0.86, 0.2, 0.04]]},
  Bodianus: {hd: 'big', tail: 'trunc', hu: 0.06},
  Halichoeres: {wd: 0.55, mx: 0.4},
  Medialuna: {tail: 'lunate', tsp: 0.8, tw: 0.22},
  Epinephelus: {
    hu: 0.04, jowl: 1, dor: [[0.27, 0.58, 0.18, 0], [0.58, 0.82, 0.28, 0.02]], anal: [[0.62, 0.8, 0.28, 0.02]]
  },
  /* the first fin on its back is hardly there, folded into a groove; its back is highest at the nape and falls from there
     all the way to a small tail */
  Stereolepis: {
    tail: 'trunc', tl: 0.15, jowl: 1, hu: 0.2, mx: 0.29, wd: 0.62, tp: 0.38, dor: [[0.34, 0.6, 0.05, 0], [0.62, 0.8, 0.3, 0.03]],
    anal: [[0.66, 0.78, 0.26, 0.03]], pec: [0.31, 0.17, 0.3, '']
  },
  Paralabrax: {tail: 'trunc'},
  Plectropomus: {
    mx: 0.36, wd: 0.6, tail: 'trunc', dor: [[0.3, 0.56, 0.12, 0], [0.57, 0.79, 0.24, 0.02]], anal: [[0.62, 0.77, 0.24, 0.02]]
  },
  Plectorhinchus: {
    mx: 0.3, hu: 0.14, tail: 'trunc', dor: [[0.24, 0.56, 0.2, 0.01], [0.57, 0.81, 0.17, 0.01]], anal: [[0.64, 0.76, 0.24, 0.02]]
  },
  Choerodon: {hd: 'big', hu: 0.08, tail: 'trunc', wd: 0.4},
  Rhincodon: {
    hd: 'flat', wd: 1.1, eye: 0.009, mx: 0.3, tl: 0.21, dor: [[0.44, 0.56, 0.5, 0.05], [0.68, 0.72, 0.2, 0.02]],
    anal: [[0.7, 0.73, 0.18, 0.02]], amp: 0.06, bp: 2, stride: 0.45, pec: [0.26, 0.19, 0, 'wing'], lob: [0.8, 1.25, 1.05, -0.8, 0.72, 0.95]
  },
  Prionace: {pec: [0.27, 0.32, 0, 'wing'], dor: [[0.38, 0.48, 0.7, 0.05], [0.7, 0.74, 0.25, 0.01]]},
  Triakis: {
    dor: [[0.36, 0.46, 0.55, 0.03], [0.62, 0.7, 0.45, 0.03]], amp: 0.1, bp: 1.2, lob: [0.42, 1.15, 1.15, -0.62, 0.48, 0.9]
  },
  Physeter: {hd: 'blunt', mx: 0.25, dor: [[0.62, 0.72, 0.1, 0]], pec: [0.24, 0.07, 0, 'flip']},
  Balaenoptera: {dor: [[0.7, 0.74, 0.16, 0.02]], pec: [0.22, 0.1, 0, 'flip']},
  /* those of the four seas that have files of their own (caribbean.js, midsea.js, cortez.js, kelpcoast.js) */
  Thalassoma: {tail: 'lunate', tsp: 0.4, tw: 0.34, mx: 0.4},
  Haemulon: {mx: 0.33, hu: 0.05, hd: 'mouth', tsp: 0.5, dor: [[0.27, 0.8, 0.22, 0]], anal: [[0.62, 0.77, 0.26, 0.02]]},
  Ocyurus: {tl: 0.28, tsp: 0.55, tw: 0.24, dor: [[0.28, 0.76, 0.17, 0]]},
  Acanthurus: {tail: 'lunate', tsp: 0.6, tw: 0.32, dor: [[0.2, 0.9, 0.13, 0]], anal: [[0.46, 0.9, 0.12, 0]]},
  Holacanthus: {dor: [[0.24, 0.92, 0.12, 0.13]], anal: [[0.52, 0.92, 0.14, 0.13]], tail: 'trunc'},
  Balistes: {tail: 'lunate', tsp: 0.7, tw: 0.2, tl: 0.22, dor: [[0.56, 0.84, 0.3, 0.06]], anal: [[0.6, 0.84, 0.24, 0.04]]},
  Sparisoma: {hd: 'beak', tail: 'lunate', tsp: 0.5, tw: 0.3, tl: 0.19},
  Scarus: {hd: 'beak', tail: 'lunate', tsp: 0.5, tw: 0.3, tl: 0.18, hu: 0.05},
  Ginglymostoma: {
    hd: 'nurse', eye: 0.011, wd: 1.05, mx: 0.28, dor: [[0.47, 0.58, 0.46, 0.035], [0.62, 0.71, 0.38, 0.035]],
    anal: [[0.66, 0.73, 0.26, 0.03]], tl: 0.27, ped: 0.2, amp: 0.1, bp: 1.2, pec: [0.24, 0.17, 0, 'wing'], rnd: 1, brb: 1,
    lob: [0.15, 1.12, 1.35, -0.35, 0.45, 0.8]
  },
  Sarpa: {mx: 0.38, tsp: 0.55, dor: [[0.27, 0.8, 0.14, 0]], anal: [[0.62, 0.8, 0.12, 0]], hd: 'point', sn: 0.01},
  Diplodus: {mx: 0.38, wd: 0.32, tsp: 0.55, hd: 'point', sn: 0.02, dor: [[0.26, 0.82, 0.18, 0]], anal: [[0.58, 0.82, 0.16, 0]]},
  Dentex: {hd: 'mouth', mx: 0.33, hu: 0.08, tsp: 0.6},
  Coris: {mx: 0.4, wd: 0.6, dor: [[0.2, 0.84, 0.2, 0]]},
  Sciaena: {hu: 0.16, mx: 0.32, tail: 'trunc', dor: [[0.27, 0.46, 0.3, 0.02], [0.48, 0.82, 0.22, 0.01]]},
  Mullus: {mx: 0.3, hu: 0.1, dor: [[0.28, 0.42, 0.42, 0.02], [0.55, 0.68, 0.26, 0.02]]},
  Dicentrarchus: {tail: 'fork', tsp: 0.5, dor: [[0.3, 0.45, 0.32, 0.01], [0.52, 0.68, 0.28, 0.01]]},
  Prionurus: {tail: 'trunc', dor: [[0.2, 0.86, 0.15, 0]], anal: [[0.48, 0.86, 0.14, 0]]},
  Johnrandallia: {thr: 0, sn: 0.05, dor: [[0.22, 0.9, 0.13, 0.03]], anal: [[0.5, 0.9, 0.13, 0.03]]},
  Mycteroperca: {tail: 'trunc', jowl: 1, dor: [[0.27, 0.56, 0.16, 0], [0.57, 0.8, 0.26, 0.03]], anal: [[0.62, 0.78, 0.26, 0.03]]},
  Anisotremus: {hu: 0.14, mx: 0.32, dor: [[0.25, 0.8, 0.22, 0]]},
  Sebastes: {tail: 'trunc', jowl: 0.6, dor: [[0.25, 0.56, 0.3, 0.02], [0.57, 0.78, 0.28, 0.02]], anal: [[0.62, 0.76, 0.28, 0.02]]},
  Embiotoca: {mx: 0.4, tsp: 0.5, dor: [[0.28, 0.82, 0.18, 0]], anal: [[0.56, 0.82, 0.14, 0]]},
  Phanerodon: {mx: 0.4, tsp: 0.5, dor: [[0.28, 0.82, 0.18, 0]], anal: [[0.56, 0.82, 0.14, 0]]},
  Heterodontus: {
    hd: 'horn', eye: 0.02, dp: 1.2, hu: 0.1, wd: 0.95, mx: 0.23, tp: 0.3, dor: [[0.27, 0.41, 0.62, 0.05], [0.56, 0.67, 0.5, 0.05]],
    anal: [[0.71, 0.76, 0.2, 0.03]], tl: 0.21, ped: 0.14, amp: 0.1, bp: 1.2, pec: [0.25, 0.2, 0, 'wing'], rnd: 1, spk: 1,
    lob: [0.52, 1.1, 1.35, -0.62, 0.72, 1.2]
  },
  Ophiodon: {wd: 0.7, tail: 'trunc', jowl: 1, dor: [[0.24, 0.52, 0.3, 0.01], [0.53, 0.82, 0.3, 0.02]], anal: [[0.56, 0.8, 0.26, 0.02]]}
};
/* KINDS OF ONE GENUS that are told apart by their build: what a kind has besides its genus, by its full name. The
   rockfish: the blue one, that picks at small things in the water in a cloud, is a smooth oval with a small mouth and low
   fins; the black one is longer, a bass; the three that sit about on the rock are deep and stout with a high nape, the
   first fin a crest of spines, highest on the copper one, and broad breast fins. The groupers: the dusky one stout and round
   tailed, the golden one slender with a straight tail, the potato cod a barrel, the leopard and the Gulf grouper long, with
   a low crest */
const LATIN = {
  'Sebastes mystinus': {
    hd: 'small', jowl: 0, mx: 0.38, tp: 0.47, dor: [[0.28, 0.56, 0.15, 0.01], [0.57, 0.79, 0.2, 0.02]], anal: [[0.6, 0.77, 0.2, 0.01]]
  },
  'Sebastes melanops': {dp: 0.84, jowl: 0.6, mx: 0.35, dor: [[0.27, 0.55, 0.2, 0.01], [0.56, 0.78, 0.24, 0.02]]},
  'Sebastes atrovirens': {
    hu: 0.1, mx: 0.32, spn: 6, dor: [[0.24, 0.56, 0.32, 0.02], [0.58, 0.77, 0.3, 0.03]], pec: [0.29, 0.2, 0.4, '']
  },
  'Sebastes caurinus': {
    hu: 0.16, mx: 0.3, wd: 0.56, spn: 6, dor: [[0.22, 0.55, 0.42, 0.02], [0.58, 0.77, 0.36, 0.04]], pec: [0.29, 0.21, 0.4, '']
  },
  'Sebastes serriceps': {
    hu: 0.14, mx: 0.3, wd: 0.56, spn: 6, dor: [[0.22, 0.55, 0.36, 0.02], [0.58, 0.77, 0.32, 0.03]], pec: [0.29, 0.21, 0.4, '']
  },
  'Epinephelus marginatus': {dp: 1.06, hu: 0.12, mx: 0.31, wd: 0.58},
  'Epinephelus costae': {dp: 0.9, hu: 0, mx: 0.36, tail: 'trunc', jowl: 0.7},
  'Epinephelus tukula': {dp: 1.05, hu: 0.08, mx: 0.35, wd: 0.62, tp: 0.46},
  'Mycteroperca rosacea': {dp: 0.94, mx: 0.35, jowl: 0.8, tl: 0.2},
  /* the creole wrasse is a hogfish by its name (it was Clepticus) and none by its build: slender, small-headed,
     with a sickle of a tail, a fish of the open water over the reef */
  'Bodianus parrae': {hd: FISH.hd, hu: FISH.hu, tail: 'lunate', tsp: 0.6, tw: 0.26, wd: 0.5},
  'Mycteroperca jordani': {dp: 0.94, mx: 0.38, tp: 0.46, dor: [[0.28, 0.58, 0.09, 0], [0.59, 0.8, 0.24, 0.03]], tl: 0.17}
};
function makeFrame(def) {
  const genus = def.latin.split(' ')[0],
    kind = KIND[genus] || 'chub',
    build = {...FISH, ...BUILD[kind], ...(GENERA[genus] || {}), ...(LATIN[def.latin] || {}), kind, genus: genus};
  /* which of the kind's colours its belly is: its second colour, unless that is for its marks */
  const marks = def.mk || [],
    marksUseCol2 = marks.some(mark => !Array.isArray(mark[mark.length - 1]));
  build.mk = marks;
  build.sp = []; /* where the loose spots of each mark lie (loose) */
  build.rests = def.asleep ? 1 : 0;
  /* one that sleeps (asleep in nature.js) lies on its belly on the floor, its fins hardly moving */
  if (def.asleep) {
    build.low = Math.max(0.06, (def.deep || 0.3) * 0.56);
    build.idle *= 0.25;
  }
  build.tm = marks.find(mark => mark[0] === 't') || null;
  build.belly = def.belly || (def.col2 && !marksUseCol2 ? def.col2 : mix3(def.col, [1, 1, 1], 0.14));
  return build;
}
const frame = def => def._f || (def._f = makeFrame(def));
export const fishFrame = frame;
/* how fast it travels, for the eye, which follows only what it can follow calmly */
export const fishSpeed = def => (def.hover ? hoverPace(def) : def.speed || 1.5);
const hoverPace = def => Math.min((def.speed || 1) * 0.4, def.size * 1.6);

/* A SCHOOL THAT LINGERS. Barracuda and jacks hang in the water in a school by day, batfish and amberjack come up to a
   diver and circle, bannerfish, blacksmith, halfmoon and opaleye hang in the water where it brings them food: such a
   school, when the eye comes within 30 m of it, slows to a drift of .2 m/s while the eye stays within 45 m and a minute
   or so after (four minutes at the most), then goes on, and not again for some minutes. Its pace eases in two stages,
   over some ten seconds: the eye can look closer at it (main.js), as it cannot at a school going by at its pace */
const LINGER = {
  Haemulon: 1, Prionurus: 1, Sarpa: 1, Caranx: 1, Seriola: 1, Sphyraena: 1, Platax: 1, Heniochus: 1, Chromis: 1,
  Girella: 1, Medialuna: 1
},
  DRIFT = 0.2;
function linger(group, def, time, dt) {
  if (group.pace === undefined) {
    group.pace = group.pace1 = 1;
    group.lin = 0;
    group.lt = -1e9;
    group.gap = 0;
    group.wt = time;
  }
  let want = 1;
  if (LINGER[frame(def).genus] && !def.hover && !group.show && group.ox !== undefined) {
    const distance = Math.hypot(group.ox - cam.x, group.oz - cam.z, (group.y === null ? cam.y : group.y) - cam.y);
    if (group.lin > 0) {
      group.lin -= dt;
      group.lon += dt;
      if (distance < 45 && group.lon < 240) group.lin = Math.max(group.lin, 20);
      if (distance > 60) group.lin = 0;
      if (group.lin <= 0) {
        group.lt = time;
        group.gap = 150 + random() * 150;
      }
    } else if (distance < 30 && time - group.lt > group.gap) {
      group.lin = 60 + random() * 40;
      group.lon = 0;
    }
    if (group.lin > 0) want = Math.min(1, DRIFT / (def.speed || 1.5));
  }
  const ease = Math.min(1, dt / 4.5);
  group.pace1 += (want - group.pace1) * ease;
  group.pace += (group.pace1 - group.pace) * ease;
  /* the clock of its slow sways goes with its pace, so that a fish that drifts does not slide about as fast as one that
     swims on */
  group.wt += Math.min(dt, 0.1) * group.pace;
}
/* the school as a whole, each frame: where its middle is (into o: x, z, how far it reaches), how high it swims */
export function school(group, def, time, dt, out) {
  const entry = group.g,
    size = def.size,
    count = group.list.length;
  linger(group, def, time, dt);
  const speed = (def.speed || 1.5) * group.pace;
  if (!group.m) {
    const normalSpeed = def.speed || 1.5;
    group.len = Math.cbrt(count) * size * 2.6 + size * 2;
    group.wid = wideOf(count, size);
    group.m = weave(entry, def, count);
    group.th = entry.ph + (entry.dir * time * normalSpeed) / entry.rad;
  }
  /* it goes on along its way at its pace, however the way bends */
  let middleX = entry.cx,
    middleZ = entry.cz;
  if (!def.hover && !group.show) {
    way(entry, group.m, group.th);
    group.vm = Math.hypot(WAY_AT[2], WAY_AT[3]) || 1;
    group.th += (entry.dir * speed * Math.min(dt, 0.1)) / group.vm;
    way(entry, group.m, group.th);
    group.vm = Math.hypot(WAY_AT[2], WAY_AT[3]) || 1;
    middleX = WAY_AT[0];
    middleZ = WAY_AT[1];
  }
  group.ox = middleX;
  group.oz = middleZ;
  /* hovering fish all face a little into the water that goes by, and that turns slowly */
  group.cur = entry.ph + Math.sin(time * 0.011 + entry.r * 5) * 1.4;
  if (!group.show) {
    const levelY = Math.min(heightAt(middleX, middleZ) + entry.alt, SURF - 1.5 - size * 0.5);
    group.y = group.y === null ? levelY : group.y + (levelY - group.y) * Math.min(1, dt * 0.3);
  }
  out[0] = middleX;
  out[1] = middleZ;
  out[2] = group.len + (def.hover ? entry.rad : 0);
}

/* THE BED GOES BEFORE THE ICE. belly: how far over the bed the middle of a fish stays at the least, half as deep as its
   body is; it makes for no height lower than that, though a floe hold it down from above: under one in the shallows a
   leopard seal swam metres deep in the bed. And where the bed rises before it faster than it climbs, it rides up over
   it (keepOff): its height does not jump, it only stops sinking. Its own rise is then what it climbs by, so that it
   points its nose up the slope. Only the surface goes before the bed (topOf): over a shoal it comes up until its back
   is all but at the surface, higher than it swims in open water; where there is no water for it even so, it is hidden
   in the sand, not out in the air */
const bellyOf = (def, size) => size * (def.deep || 0.3) * 0.5 + 0.05,
  topOf = (size, belly) => SURF - Math.min(1.2 + size * 0.3, 2 * belly + 0.15);
function keepOff(animal, size, belly, heightBefore, step) {
  const lowest = Math.min(heightAt(animal.x, animal.z) + belly, topOf(size, belly));
  if (animal.y >= lowest) return;
  animal.y = lowest;
  /* no faster than a slope as steep as it is long would lift it at its pace, or it shot up out of a hollow */
  if (step > 0) animal.vy = Math.max(animal.vy, Math.min((lowest - heightBefore) / step, animal.v || 0));
}
/* WHAT ONE FISH DOES. In a school that travels it keeps its place: so far behind the front, so far to the
   side and up, each changing slowly, on the way the school goes. Its heading and how sharply it turns are those of
   the way at its place. Low over the floor it keeps clear of it on a damped spring. fresh: the school was out of sight,
   and the fish is put where it is now */
export function swim(group, animal, def, dt, time, fresh) {
  const build = frame(def),
    size = def.size * animal.s,
    entry = group.g;
  fresh = fresh || animal.am === undefined;
  if (group.show) return show(group, animal, def, build, size, dt);
  if (def.hover) return hover(group, animal, def, build, size, dt, time, fresh);
  const speed = def.speed || 1.5,
    direction = entry.dir,
    clock = group.wt,
    lag = (animal.r - 0.5) * group.len + Math.sin(clock * 0.031 + animal.ph * 3) * Math.min(size * 1.5, 2),
    along = group.th - (direction * lag) / group.vm;
  way(entry, group.m, along);
  const vx = WAY_AT[2] * direction,
    vz = WAY_AT[3] * direction,
    pathSpeed = Math.hypot(vx, vz) || 1,
    headingX = vx / pathSpeed,
    headingZ = vz / pathSpeed,
    curvature = ((WAY_AT[2] * WAY_AT[5] - WAY_AT[3] * WAY_AT[4]) * direction) / (pathSpeed * pathSpeed * pathSpeed);
  /* a school's fish have their places by chance; great ones (whales) swim beside each other, half their length apart, or
     two of them went through each other: each further in on the round they go, away from the eye outside it */
  if (animal.beside === undefined) {
    const count = group.list.length;
    animal.beside =
      def.size >= 6 && count > 1 ? direction * (group.list.indexOf(animal) + 0.2) * def.size * 0.55
        : (animal.r2 - 0.5) * group.wid * 2;
  }
  /* nor does it keep that place as if it were tied to the others: it comes on a little and falls back, and strays to
     one side and back, a small one quicker than a great one; and it points where it goes, not where the school goes
     */
  const quick = Math.min(1.2, 0.55 / Math.sqrt(size)),
    strays = Math.min(size * 0.28, 0.5),
    surge = strays * drift(clock, animal.seed, 3, quick * 0.8),
    lateral =
      animal.beside + Math.sin(clock * 0.047 + animal.ph) * Math.min(size * 1.2, 1.5) +
      strays * drift(clock, animal.seed, 2, quick),
    aside = strays * driftSpeed(clock, animal.seed, 2, quick),
    curveScale = 1 - curvature * lateral;
  animal.x = WAY_AT[0] - headingZ * lateral + headingX * surge;
  animal.z = WAY_AT[1] + headingX * lateral + headingZ * surge;
  animal.h = Math.atan2(headingZ, headingX) + Math.atan2(aside, speed);
  animal.k = curvature / Math.max(curveScale, 0.2);
  animal.v = ((speed * group.pace * pathSpeed) / group.vm) * curveScale;
  const rise =
    (animal.seed - 0.5) * Math.min(group.wid * 1.2, 4) +
    Math.sin(clock * 0.06 + animal.ph * 3) * Math.min(size * 0.6, 1) +
    strays * 0.6 * drift(clock, animal.seed, 4, quick * 0.7);
  let targetY = group.y + rise;
  /* the floor here and a little ahead */
  if ((animal.ft -= dt) <= 0 || animal.fy === undefined) {
    animal.ft = 0.5 + animal.r * 0.4;
    const lookAhead = 2 + speed * 1.5;
    animal.fy = Math.max(
      heightAt(animal.x, animal.z), heightAt(animal.x + headingX * lookAhead, animal.z + headingZ * lookAhead)
    );
  }
  animal.fs =
    animal.fs === undefined || fresh ? animal.fy : animal.fs + (animal.fy - animal.fs) * Math.min(1, dt * 1.2);
  /* low over the floor: well clear of it; the height it makes for moves no faster than .3 m/s */
  if (entry.alt < 8) targetY = Math.max(targetY, animal.fs + size * 0.8);
  /* under the ice, where there is any over it; but never so low that its belly would be in the bed */
  const belly = bellyOf(def, size);
  targetY = Math.max(
    Math.min(targetY, SURF - Math.max(1.2, iceOver(W, animal.x, animal.z) + 0.5) - size * 0.3),
    Math.min(animal.fs + belly, topOf(size, belly))
  );
  if (fresh) {
    animal.y = animal.targetY = targetY;
    animal.vy = 0;
    if (animal.am === undefined) {
      animal.cycle = animal.r * 3;
      animal.am = 1;
      animal.pitch = 0;
    }
  }
  const omega = 1.1,
    step = Math.min(dt, 0.1),
    heightBefore = animal.y;
  animal.targetY += clamp((targetY - animal.targetY) * 0.6, -0.3, 0.3) * step;
  animal.vy += (omega * omega * (animal.targetY - animal.y) - 2 * omega * animal.vy) * step;
  animal.y += animal.vy * step;
  keepOff(animal, size, belly, heightBefore, step);
  gait(animal, build, size, animal.v, speed, dt);
}
/* the clock of the beat runs with the water covered, and the fins go on slowly when it hangs; it does not beat as
   hard all the time, but some beats long, and then lets itself glide (told by its own beats, so that a small fish
   does so oftener); it points its nose where it climbs or sinks */
function gait(animal, build, size, speed, cruise, dt) {
  animal.cycle += (Math.max(speed, cruise * build.idle) * dt) / (build.stride * size);
  const targetAmount =
      (0.45 + 0.55 * clamp(speed / cruise, 0, 1)) * (0.92 + 0.55 * drift(animal.cycle, animal.seed, 1, 0.75)),
    ease = Math.min(1, dt * 0.8);
  animal.am += (targetAmount - animal.am) * Math.min(1, dt * 1.6);
  const pitch = clamp(Math.atan2(animal.vy || 0, Math.max(speed, 0.05)) * 0.7, -0.4, 0.4);
  animal.pitch += (pitch - animal.pitch) * ease;
}
/* WHERE ONE LIES DOWN TO SLEEP: of a number of places in its group's patch, each with a way to lie, the one where its body
   is clear of the corals and of the others that lie there, on the most level floor. How far a coral reaches is reckoned
   as world.js does where it sows them */
const BERTHS = 48;
function berth(group, animal, size) {
  const {cx, cz, rad} = group.g,
    /* the corals of the patch, [x, z, how far each reaches] */
    corals =
      group.corals ||
      (group.corals = W.plants
        .filter(
          plant =>
            plant.reef && W.flora[plant.species].key !== W.reef.sea.meadow &&
            Math.hypot(plant.x - cx, plant.z - cz) < rad + size + 3
        )
        .map(plant => {
          const def = W.flora[plant.species].def,
            tall = Math.min(lerp(def.h[0], def.h[1], clamp((plant.s - 0.5) * 1.6, 0, 1)), plant.room || 1e9);
          return [plant.x, plant.z, tall * (def.w || 0.3) * 0.5];
        })),
    taken = group.berths || (group.berths = []);
  let best = null,
    least = 1e9;
  for (let k = 0; k < BERTHS && least > 0.05; k++) {
    const angle = random() * TAU,
      reach = Math.sqrt(random()) * rad * 0.9,
      x = cx + Math.cos(angle) * reach,
      z = cz + Math.sin(angle) * reach,
      heading = random() * TAU,
      ahead = [Math.cos(heading) * size * 0.5, Math.sin(heading) * size * 0.5],
      /* how near a place comes to the line of the body, from the snout to the tail */
      toBody = (atX, atZ) => {
        const along = clamp(((atX - x) * ahead[0] + (atZ - z) * ahead[1]) / (size * size * 0.25), -1, 1);
        return Math.hypot(atX - x - ahead[0] * along, atZ - z - ahead[1] * along);
      };
    let cost = Math.max(0, Math.abs(heightAt(x + ahead[0], z + ahead[1]) - heightAt(x - ahead[0], z - ahead[1])) / size - 0.15);
    for (const [coralX, coralZ, wide] of corals) cost += Math.max(0, wide + size * 0.14 + 0.05 - toBody(coralX, coralZ));
    for (const [otherX, otherZ] of taken) cost += Math.max(0, size * 0.8 - toBody(otherX, otherZ));
    if (cost < least) {
      least = cost;
      best = [x, z, heading];
    }
  }
  taken.push(best);
  [animal.x, animal.z, animal.h] = best;
}
/* A FISH THAT HOVERS: it swims to a place in its group's patch, best one ahead of it and into the water that goes by,
   hangs a while and goes on. Speed and turn are eased in two stages, it turns no sharper than a circle of three times
   its length and only as it travels; the height it makes for moves no faster than a quarter of its pace */
function hover(group, animal, def, build, size, dt, time, fresh) {
  const entry = group.g,
    cruise = hoverPace(def) * Math.sqrt(animal.s),
    maxCurve = 0.35 / size;
  if (animal.v === undefined) {
    const angle = animal.ph * 5.3 + animal.r * 7,
      reach = entry.rad * Math.sqrt(animal.r2) * 0.9;
    animal.x = entry.cx + Math.cos(angle) * reach;
    animal.z = entry.cz + Math.sin(angle) * reach;
    animal.h = group.cur + (random() - 0.5) * 2;
    if (def.asleep) berth(group, animal, size);
    animal.v = animal.v1 = def.asleep ? 0 : cruise * 0.5;
    animal.k = animal.k1 = 0;
    animal.vy = 0;
    animal.go = 1;
    animal.go1 = 1;
    animal.gt = random() * 8;
    animal.cycle = animal.r * 3;
    animal.am = 0.6;
    animal.pitch = 0;
    animal.dy = (animal.seed - 0.5) * entry.alt * 0.8;
    animal.y = null;
    pick(group, animal, size);
  }
  animal.t += dt;
  const toX = animal.targetX - animal.x,
    toZ = animal.targetZ - animal.z,
    distance = Math.hypot(toX, toZ);
  let turn = Math.atan2(toZ, toX) - animal.h;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  if (distance < size * 3 || animal.t > 25 || (distance < size * 9 && Math.abs(turn) > 1.4)) pick(group, animal, size);
  if ((animal.gt -= dt) <= 0) {
    animal.go = animal.go > 0.5 ? 0.12 : 1;
    animal.gt = animal.go > 0.5 ? 4 + random() * 9 : 2 + random() * 5;
  }
  animal.go1 += (animal.go - animal.go1) * Math.min(1, dt * 0.6);
  const targetCurve = clamp(turn * 1.4, -1, 1) * maxCurve,
    /* asleep it stays where it lay down */
    want = def.asleep ? 0 : cruise * animal.go1 * (0.35 + 0.65 * smooth(-0.3, 0.9, Math.cos(turn))),
    speedEase = Math.min(1, dt * 0.9),
    curveEase = Math.min(1, dt * 1.2);
  animal.v1 += (want - animal.v1) * speedEase;
  animal.v += (animal.v1 - animal.v) * speedEase;
  animal.k1 += (targetCurve - animal.k1) * curveEase;
  animal.k += (animal.k1 - animal.k) * curveEase;
  animal.h += animal.k * animal.v * dt;
  animal.x += Math.cos(animal.h) * animal.v * dt;
  animal.z += Math.sin(animal.h) * animal.v * dt;
  let targetY = group.y + animal.dy;
  if (entry.alt < 8) {
    if ((animal.ft = (animal.ft || 0) - dt) <= 0 || animal.fy === undefined) {
      animal.ft = 0.6 + animal.r * 0.4;
      animal.fy = heightAt(animal.x, animal.z);
    }
    const lowest = animal.fy + size * build.low;
    targetY = def.asleep ? lowest : Math.max(targetY, lowest);
  }
  /* under the ice, where there is any over it; but never so low that its belly would be in the bed (one that lies on
     the bed, or hangs right over it, comes as near as it does) */
  const belly = Math.min(bellyOf(def, size), size * build.low);
  targetY = Math.min(targetY, SURF - Math.max(1.2, iceOver(W, animal.x, animal.z) + 0.5) - size * 0.3);
  if (animal.fy !== undefined) targetY = Math.max(targetY, Math.min(animal.fy + belly, topOf(size, belly)));
  if (animal.y === null || animal.y === undefined) {
    animal.y = animal.targetY = targetY;
    animal.vy = 0;
  }
  const step = Math.min(dt, 0.1),
    climbLimit = 0.25 * cruise + 0.01,
    omega = 0.8,
    heightBefore = animal.y;
  animal.targetY += clamp((targetY - animal.targetY) * 0.5, -climbLimit, climbLimit) * step;
  animal.vy += (omega * omega * (animal.targetY - animal.y) - 2 * omega * animal.vy) * step;
  animal.y += animal.vy * step;
  keepOff(animal, size, belly, heightBefore, step);
  gait(animal, build, size, animal.v, cruise, dt);
  /* asleep it lies as the bed does, stretched out, its tail still but for a slow stir */
  if (def.asleep) {
    const reach = size * 0.35,
      slope = Math.atan2(
        heightAt(animal.x + Math.cos(animal.h) * reach, animal.z + Math.sin(animal.h) * reach) -
          heightAt(animal.x - Math.cos(animal.h) * reach, animal.z - Math.sin(animal.h) * reach),
        reach * 2
      ),
      ease = animal.lies ? Math.min(1, dt * 0.8) : 1;
    animal.lies = 1;
    animal.lain = (animal.lain || 0) + (clamp(slope, -0.6, 0.6) - (animal.lain || 0)) * ease;
    animal.pitch = animal.lain;
    animal.am = 0.3;
  }
}
function pick(group, animal, size) {
  const entry = group.g;
  let best = null,
    bestScore = -1e9;
  for (let k = 0; k < 8; k++) {
    const angle = random() * TAU,
      reach = Math.sqrt(random()) * entry.rad,
      x = entry.cx + Math.cos(angle) * reach,
      z = entry.cz + Math.sin(angle) * reach,
      dx = x - animal.x,
      dz = z - animal.z,
      distance = Math.hypot(dx, dz);
    if (distance < size * 6) continue;
    const bearing = Math.atan2(dz, dx),
      score = Math.cos(bearing - animal.h) + 0.7 * Math.cos(bearing - group.cur) + random() * 0.8;
    if (score > bestScore) {
      bestScore = score;
      best = [x, z];
    }
  }
  if (best) {
    animal.targetX = best[0];
    animal.targetZ = best[1];
  } else {
    animal.targetX = entry.cx;
    animal.targetZ = entry.cz;
  }
  animal.t = 0;
  animal.dy = (random() - 0.5) * entry.alt * 0.8;
}
/* in the line-up: it holds its place and swims as if it went at its pace (1), or swims straight on (2) */
function show(group, animal, def, build, size, dt) {
  const cruise = def.hover ? hoverPace(def) : def.speed || 1.5;
  if (animal.v === undefined) {
    animal.v = cruise;
    animal.k = 0;
    animal.cycle = 0;
    animal.am = 1;
    animal.pitch = 0;
    animal.vy = 0;
  }
  if (group.show === 2) {
    animal.x += Math.cos(animal.h) * cruise * dt;
    animal.z += Math.sin(animal.h) * cruise * dt;
  }
  animal.y = animal.y0;
  gait(animal, build, size, cruise, cruise, dt);
}

/* THE PAINT. A stroke through three points, each given by how far along the fish it is (u, from the snout), how far up
   (v, in shares of its depth) and to its right (w, metres), set on the bent spine; lift brings it toward the eye by
   that share of the length, so that what lies on the body is painted over it. layOn() makes the last stroke lie in a
   plane of the fish (along, up, right) at that place, tilted a little toward the eye so that edge-on it is a thin line
   and never nothing */
let strokes = null,
  strokeOpacity = 1,
  strokeBirth = 0,
  strokeSeed = 0,
  strokeIndex = 0,
  originX = 0,
  originY = 0,
  originZ = 0,
  toEyeX = 0,
  toEyeY = 0,
  toEyeZ = 0,
  fishSize = 1,
  fishDepth = 1,
  beatPhase = 0,
  beatAmount = 0,
  bendCurl = 0,
  currentBuild = FISH;
const ahead = [1, 0, 0],
  upward = [0, 1, 0],
  rightward = [0, 0, 1],
  toEye = [0, 0, 1],
  normal = [0, 0, 0],
  tiltedNormal = [0, 0, 0],
  lightNormal = [0, 0, 0];
/* roll: how far it leans to its right */
function basis(heading, pitch, roll) {
  const cosHeading = Math.cos(heading),
    sinHeading = Math.sin(heading),
    cosPitch = Math.cos(pitch),
    sinPitch = Math.sin(pitch),
    cosRoll = Math.cos(roll),
    sinRoll = Math.sin(roll),
    u0 = -cosHeading * sinPitch,
    u2 = -sinHeading * sinPitch;
  ahead[0] = cosHeading * cosPitch;
  ahead[1] = sinPitch;
  ahead[2] = sinHeading * cosPitch;
  upward[0] = u0 * cosRoll - sinHeading * sinRoll;
  upward[1] = cosPitch * cosRoll;
  upward[2] = u2 * cosRoll + cosHeading * sinRoll;
  rightward[0] = -sinHeading * cosRoll - u0 * sinRoll;
  rightward[1] = -cosPitch * sinRoll;
  rightward[2] = cosHeading * cosRoll - u2 * sinRoll;
}
/* the wave of the beat, and the body curled into its turn */
const wave = u =>
  fishSize *
  currentBuild.amp *
  beatAmount *
  (currentBuild.h0 + (1 - currentBuild.h0) * Math.pow(clamp(u, 0, 1.2), currentBuild.bp)) *
  Math.sin(beatPhase - currentBuild.kw * u);
const sideOffsetAt = u => {
    const shift = fishSize * (u - 0.45);
    return (currentBuild.plane ? 0 : wave(u)) + bendCurl * shift * shift * 0.5;
  },
  upOffsetAt = u => (currentBuild.plane ? wave(u) : 0);
const sideSlopeAt = u => (sideOffsetAt(u + 0.02) - sideOffsetAt(u - 0.02)) / (-0.04 * fishSize),
  upSlopeAt = u => (upOffsetAt(u + 0.02) - upOffsetAt(u - 0.02)) / (-0.04 * fishSize);
/* what lies over what: how far each part is brought toward the eye,
in shares of the length. Each stroke bends along the
   body on a curve of its own,
   up to a hundredth of the length beside the next: with less than that between them they cut
   through one another, and the flank showed as patches with square edges */
const FINS = -0.014,
  FLANK = 0.008,
  BACK = 0.018,
  ACROSS = 0.022,
  HEAD = 0.024,
  MARKS = 0.03,
  DETAIL = 0.046;
const P0 = [0, 0, 0],
  P1 = [0, 0, 0],
  P2 = [0, 0, 0];
function place(u, v, right, out) {
  const along = fishSize * (0.5 - u),
    sideways = sideOffsetAt(u) + right,
    rise = v * fishDepth + upOffsetAt(u);
  out[0] = originX + ahead[0] * along + upward[0] * rise + rightward[0] * sideways;
  out[1] = originY + ahead[1] * along + upward[1] * rise + rightward[1] * sideways;
  out[2] = originZ + ahead[2] * along + upward[2] * rise + rightward[2] * sideways;
}
function stroke(u0, v0, w0, u1, v1, w1, u2, v2, w2, width, c1, c2, shape, dry, lift, opacity) {
  const index = strokeIndex++;
  if (opacity <= 0.004) return -1;
  place(u0, v0, w0, P0);
  place(u1, v1, w1, P1);
  place(u2, v2, w2, P2);
  const liftX = toEyeX * lift,
    liftY = toEyeY * lift,
    liftZ = toEyeZ * lift;
  return put(
    strokes, P0[0] + liftX, P0[1] + liftY, P0[2] + liftZ, P1[0] + liftX, P1[1] + liftY, P1[2] + liftZ, P2[0] + liftX,
    P2[1] + liftY, P2[2] + liftZ, width, c1, c2, shape, strokeBirth, dry, strokeOpacity * opacity,
    (strokeSeed + index * 0.0731) % 1
  );
}
function setNormal(alongPart, upPart, sidePart) {
  normal[0] = ahead[0] * alongPart + upward[0] * upPart + rightward[0] * sidePart;
  normal[1] = ahead[1] * alongPart + upward[1] * upPart + rightward[1] * sidePart;
  normal[2] = ahead[2] * alongPart + upward[2] * upPart + rightward[2] * sidePart;
  return normal[0] * toEye[0] + normal[1] * toEye[1] + normal[2] * toEye[2];
}
function layOn(index, alongPart, upPart, sidePart, tilt = 0.22) {
  if (index < 0) return;
  const facing = setNormal(alongPart, upPart, sidePart),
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
/* in its side plane, flat from above, across head-on: at u */
const laySide = (index, u) => layOn(index, -sideSlopeAt(u), 0, 1),
  layFlat = (index, u) => layOn(index, -upSlopeAt(u), 1, 0),
  layAcross = (index, u) => layOn(index, 1, 0, sideSlopeAt(u));
const shade = (albedo, light, scale = 1) =>
  capped([albedo[0] * light[0] * scale, albedo[1] * light[1] * scale, albedo[2] * light[2] * scale]);
function lightAt(alongPart, upPart, sidePart) {
  setNormal(alongPart, upPart, sidePart);
  lightNormal[0] = normal[0];
  lightNormal[1] = normal[1];
  lightNormal[2] = normal[2];
  return lit(FULL_LIGHT, lightNormal, 1, originY);
}
let levelBody = 0,
  levelFins = 0,
  levelDetail = 0;
function setLevels(size, distance, detail) {
  const screenShare = ((size / distance) * 0.4663) / Math.tan((cam.fov * PI) / 360),
    detailShare = screenShare * detail;
  levelBody = smooth(0.008, 0.013, detailShare);
  levelFins = smooth(0.02, 0.036, detailShare);
  levelDetail = smooth(0.05, 0.09, detailShare);
  return screenShare;
}
/* IN A LARGE SCHOOL a fish gets its masses and fins later: a dozen strokes each for thousands of fish is more than a
   frame has time for, and so many are not seen one by one. Of a school of n fish that fills the picture, some .213
   cbrt(n)/ks² are in it when one is ks of the picture's height long: it gets its masses once that is 600 or fewer (a
   school of 2500 from 66 px on a screen 960 high, where a fish alone has them from 12), and is the one stroke and its
   tail until then. Up to 500 fish every one is painted as a fish alone */
export const crowded = count =>
  count <= 500 ? 1 : lerp(1, 0.013 / Math.sqrt((0.213 * Math.cbrt(count)) / 600), smooth(500, 900, count));
/* where along a stroke (0 to 1) the share x of its length lies, if its middle stands at the share middle */
function strokeShareAt(x, middle) {
  const bend = 2 * middle - 0.5;
  if (Math.abs(bend - 0.5) < 0.01) return x;
  return (Math.sqrt(Math.max(bend * bend + (1 - 2 * bend) * x, 0)) - bend) / (1 - 2 * bend);
}
/* where the front mass ends: a round fish is one mass, from the snout to the root of the tail */
const frontEnd = build => (build.round ? 1.02 - build.tl : Math.min(build.mx + (build.mx - build.nk) * 0.85, 0.85));
/* half the depth of the body at u, as the masses paint it: the front one deepest at mx, the hind one tapering to the
   tail stalk; before them a neck, if it has one */
function halfDepthAt(u) {
  const build = currentBuild,
    tailStart = 1 - build.tl,
    deepest = build.mx,
    start = build.nk,
    end = frontEnd(build);
  let height = 0;
  if (u > start && u < end) {
    const t = strokeShareAt((u - start) / (end - start), (deepest - start) / (end - start));
    height = Math.pow(Math.max(Math.sin(PI * t), 0), 0.62);
  }
  if (start && u < deepest) height = Math.max(height, 0.35 + (0.4 * clamp(u, 0, deepest)) / deepest);
  if (!build.round && u > deepest && u <= tailStart) {
    const t = strokeShareAt((u - deepest) / (tailStart - deepest), build.tp);
    height = Math.max(height, 0.87 * (1 - 0.9 * t * t));
  } else if (u > deepest) height = Math.max(height, 0.1);
  return 0.5 * height;
}

/* A FISH. Far off one stroke, and its tail; near by its masses, its fins and tail, the breast fins, an eye, its marks
 */
/* melt: how far a fish right before the lens has gone (0 to 1). It does not fade as it is, for then each mass shows
   through the next: a stroke of its colour comes in under it, unseen; its marks, fins and masses sink into that; and
   that one soft shape fades */
export function fish(layer, opacity, birth, animal, def, time, quality = 1, melt = 0) {
  if (melt >= 1) return;
  const build = frame(def),
    size = def.size * animal.s,
    depth = size * (def.deep || 0.3) * build.dp;
  strokes = layer;
  strokeOpacity = opacity;
  strokeBirth = birth;
  strokeSeed = animal.seed;
  strokeIndex = 0;
  originX = animal.x;
  originY = animal.y;
  originZ = animal.z;
  currentBuild = build;
  fishSize = size;
  fishDepth = depth;
  beatPhase = TAU * animal.cycle;
  beatAmount = animal.am;
  bendCurl = clamp((animal.k || 0) * 1.3, -0.5 / size, 0.5 / size);
  /* it leans into its turn, and is never quite upright for long; one asleep on the bed lies as it lies */
  basis(
    animal.h, animal.pitch || 0,
    animal.lies ? 0 : clamp((animal.k || 0) * size * 1.4, -0.3, 0.3) + 0.09 * drift(time, animal.seed, 5, 0.8)
  );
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
  const screenShare = setLevels(size, distance, quality),
    facingUp = setNormal(0, 1, 0),
    facingAhead = setNormal(1, 0, 0),
    facingRight = setNormal(0, 0, 1),
    upSeen = Math.abs(facingUp),
    aheadSeen = Math.abs(facingAhead),
    rightSeen = Math.abs(facingRight),
    rightSign = facingRight < 0 ? -1 : 1,
    tailStart = 1 - build.tl,
    thickness = build.wd * depth;
  const sideLight = lightAt(0, 0.3, rightSign),
    sideColour = shade(def.col, sideLight),
    tailColour = def.tail ? shade(def.tail, sideLight) : times(sideColour, 0.85);
  const under = melt > 0 ? smooth(0, 0.3, melt) : 0,
    whole = Math.max(1 - levelBody, under) * (melt > 0 ? 1 - smooth(0.6, 1, melt) : 1);
  if (melt > 0) {
    const left = 1 - smooth(0.3, 0.68, melt);
    levelBody *= left;
    levelFins *= left;
    levelDetail *= left;
    if (under > 0) {
      strokeIndex = 90;
      layAcross(
        stroke(
          build.mx, -0.42, 0, build.mx, 0, 0, build.mx, 0.42, 0, thickness, sideColour, sideColour, 2, 0.1, 0,
          whole * smooth(0.75, 0.95, aheadSeen)
        ),
        build.mx
      );
    }
  }
  /* FAR OFF: a stroke along it, as deep as it shows from here, and its tail */
  if (whole > 0) {
    const width = lerp(depth, thickness, upSeen * upSeen);
    strokeIndex = 0;
    stroke(
      tailStart, 0, 0, build.mx + 0.05, 0, 0, -0.01, 0, 0, width * 0.95,
      mix3(sideColour, shade(build.belly, sideLight, 0.85), 0.3), sideColour, 2, 0.3, 0, whole
    );
    strokeIndex = 1;
    if (screenShare > 0.005 && build.tail && build.tail !== 'clavus')
      stroke(
        tailStart - 0.04, 0, 0, tailStart + build.tl * 0.5, 0, 0, 1, 0, 0, build.tl * size * (build.plane ? 0.5 : 0.9),
        tailColour, tailColour, 1, 0.35, 0, whole * smooth(0.005, 0.008, screenShare)
      );
  }
  if (levelBody <= 0) return;
  const topLight = lightAt(0, 1, 0),
    bellyLight = mix3(lightAt(0, -1, 0), sideLight, 0.7),
    topColour = shade(def.col, topLight),
    bellyColour = shade(build.belly, bellyLight),
    blendColour = mix3(sideColour, topColour, 0.35),
    finColour = def.finc ? shade(def.finc, sideLight) : mix3(sideColour, bellyColour, 0.25);
  build.cs = sideColour;
  build.tipc = build.tm ? shade(build.tm[1], sideLight) : null;
  const deepest = build.mx,
    tailSeen = 1 - smooth(0.82, 0.97, aheadSeen),
    brow = build.hu;
  /* THE MASSES. The side: behind, tapering to the tail stalk; over its blunt beginning the front mass, deepest at mx
     and pointed both ways, so that the flank runs on from head to tail; the darker back over it, and the paler belly.
     A round fish is the front mass alone, a sunfish has a second across it */
  strokeIndex = 2;
  if (!build.round)
    laySide(
      stroke(
        deepest - 0.02, brow * 0.2, 0, lerp(deepest, tailStart, build.tp), 0, 0, tailStart + 0.01, 0, 0, depth * 0.84,
        sideColour, blendColour, 1, 0.25, 0, levelBody
      ),
      (deepest + tailStart) / 2
    );
  strokeIndex = 3;
  laySide(
    stroke(
      build.nk, brow * 0.3, 0, deepest, brow * 0.4, 0, frontEnd(build), 0, 0, depth * (1 + brow * 0.4), sideColour,
      blendColour, 2, 0.12, FLANK, levelBody
    ),
    deepest
  );
  /* (a sunfish is a disc: a mass along it and one across, in one colour; its back and belly lie inside its edge) */
  if (build.tail === 'clavus') {
    const radius = halfDepthAt(deepest) * 0.74;
    strokeIndex = 6;
    laySide(
      stroke(
        0.47, -0.44, 0, 0.5, 0, 0, 0.47, 0.44, 0, size * 0.84, sideColour, blendColour, 2, 0.12, FLANK + 0.002, levelBody
      ),
      0.5
    );
    strokeIndex = 4;
    laySide(
      stroke(
        0.14, radius * 0.45, 0, 0.5, radius * 0.95, 0, 0.84, radius * 0.45, 0, depth * 0.2, topColour, blendColour, 2,
        0.3, BACK, levelBody
      ),
      0.5
    );
    strokeIndex = 5;
    laySide(
      stroke(
        0.16, -radius * 0.45, 0, 0.5, -radius * 0.95, 0, 0.84, -radius * 0.45, 0, depth * 0.2, bellyColour,
        mix3(bellyColour, sideColour, 0.2), 2, 0.3, BACK + 0.001, levelBody
      ),
      0.5
    );
  } else {
    const u0 = 0.1 + build.nk,
      u1 = lerp(deepest, tailStart, 0.4),
      u2 = tailStart - 0.06,
      h1 = halfDepthAt(u1),
      h2 = halfDepthAt(u2);
    strokeIndex = 4;
    laySide(
      stroke(
        u0, halfDepthAt(u0) * 0.55 + brow * 0.4, 0, u1, h1 * 0.56 + brow * 0.2, 0, u2, h2 * 0.4, 0, depth * 0.4,
        topColour, blendColour, 2, 0.3, BACK, levelBody
      ),
      u1
    );
    strokeIndex = 5;
    laySide(
      stroke(
        u0 + 0.04, -halfDepthAt(u0 + 0.04) * 0.6, 0, u1, -h1 * 0.62, 0, u2, -h2 * 0.4, 0, depth * 0.34, bellyColour,
        mix3(bellyColour, sideColour, 0.4), 2, 0.12, BACK + 0.001, levelBody
      ),
      u1
    );
  }
  /* from above its back, as broad as it is thick; head-on its depth, across */
  {
    const below = facingUp < 0;
    strokeIndex = 7;
    layFlat(
      stroke(
        0.02, 0, 0, deepest, 0.06, 0, tailStart, 0, 0, thickness, below ? bellyColour : topColour,
        below ? bellyColour : mix3(topColour, sideColour, 0.3), 2, 0.3, ACROSS,
        levelBody * smooth(0.3, 0.65, upSeen) * tailSeen
      ),
      deepest
    );
    strokeIndex = 8;
    layAcross(
      stroke(
        deepest, -0.47, 0, deepest - 0.02, 0, 0, deepest, 0.47 + brow * 0.4, 0, thickness * 1.05, blendColour,
        sideColour, 2, 0.3, ACROSS + 0.001, levelBody * smooth(0.8, 0.97, aheadSeen)
      ),
      deepest
    );
  }
  /* a dugong is a barrel, as deep as it is thick: one mass that faces the eye from wherever it is seen, and a paler
     belly low on it. Its side and its back in planes of their own stood out of each other with square ends */
  if (build.barrel) {
    const flank = mix3(sideColour, topColour, 0.6 * upSeen);
    strokeIndex = 6;
    stroke(
      0.06, 0, 0, deepest, 0.03, 0, tailStart, 0, 0, depth * 1.02, flank, mix3(flank, topColour, 0.3), 2, 0.2, ACROSS,
      levelBody
    );
    strokeIndex = 98;
    laySide(
      stroke(
        0.18, -0.26, 0, deepest, -0.34, 0, tailStart - 0.08, -0.14, 0, depth * 0.3, mix3(sideColour, bellyColour, 0.6), sideColour,
        2, 0.4, HEAD, levelBody * (1 - smooth(0.2, 0.6, upSeen))
      ),
      deepest
    );
  }
  if (build.tail) {
    strokeIndex = 9;
    laySide(
      stroke(
        tailStart - 0.12, 0, 0, tailStart - 0.05, 0, 0, tailStart + 0.02, 0, 0,
        Math.max(build.ped * depth, size * 0.012), sideColour, sideColour, 0, 0.3, 0.004, levelBody
      ),
      tailStart - 0.05
    );
  }
  head(animal, def, build, size, depth, sideColour, topColour, bellyColour, blendColour, rightSign, rightSeen);
  tail(build, size, depth, tailColour, finColour, tailSeen);
  /* THE FINS on the back and the belly */
  for (let k = 0; k < build.dor.length; k++) {
    strokeIndex = 20 + k * 2;
    fin(build.dor[k], 1, finColour, k);
  }
  for (let k = 0; k < build.anal.length; k++) {
    strokeIndex = 26 + k * 2;
    fin(build.anal[k], -1, finColour, k);
  }
  if (build.fan) rays(build, size, depth, finColour, shade(def.col2, sideLight), rightSign, time);
  if (build.skirt) hem(size, depth, thickness, finColour, rightSign, time, animal);
  if (build.pen) {
    const ridge = halfDepthAt(0.33) * 0.8;
    strokeIndex = 30;
    laySide(
      stroke(
        0.33, ridge, 0, 0.45, ridge + 0.8, 0, 0.82, ridge + 1.15, 0, size * 0.1, mix3(sideColour, GLINT, 0.15),
        sideColour, 1, 0.35, FINS + 0.003, levelBody
      ),
      0.5
    );
  }
  if (build.fil && animal.male) {
    const ridge = halfDepthAt(0.3);
    strokeIndex = 31;
    laySide(
      stroke(
        0.3, ridge, 0, 0.33, ridge + 0.45, 0, 0.38, ridge + 0.9, 0, size * 0.02, finColour, finColour, 1, 0.4,
        FINS + 0.003,
        levelBody
      ),
      0.32
    );
  }
  if (levelFins <= 0) return marks(animal, def, build, size, depth, sideLight, sideColour, rightSeen, time);
  /* NEAR BY: the breast fins, rowing or held; an eye on the side turned to it */
  pecs(build, size, depth, mix3(finColour, sideColour, 0.3), rightSign, time);
  if (build.thr) {
    const t = halfDepthAt(0.82);
    strokeIndex = 39;
    laySide(
      stroke(
        0.8, t + 0.15, 0, 0.9, t + 0.12, 0, 1.0, t - 0.1, 0, size * 0.012, finColour, finColour, 1, 0.4, FINS + 0.003,
        levelFins
      ),
      0.9
    );
  }
  if (build.fins) {
    const colour = def.finc ? finColour : times(sideColour, 0.9);
    for (let k = 0; k < build.fins; k++) {
      const u = 0.62 + (k * (tailStart - 0.64)) / build.fins,
        top = halfDepthAt(u);
      strokeIndex = 40 + k * 2;
      laySide(
        stroke(
          u - 0.008, top, 0, u, top + 0.18, 0, u + 0.012, top + 0.14, 0, size * 0.012, colour, colour, 1, 0.4,
          FINS + 0.003,
          levelFins
        ),
        u
      );
      strokeIndex = 41 + k * 2;
      laySide(
        stroke(
          u - 0.008, -top, 0, u, -top - 0.18, 0, u + 0.012, -top - 0.14, 0, size * 0.012, colour, colour, 1, 0.4,
          FINS + 0.003,
          levelFins
        ),
        u
      );
    }
  }
  if (build.scute) {
    strokeIndex = 56;
    laySide(
      stroke(
        tailStart - 0.22, 0, rightSign * thickness * 0.45, tailStart - 0.12, 0.02, rightSign * thickness * 0.4,
        tailStart, 0, rightSign * thickness * 0.3, depth * 0.07, mix3(sideColour, bellyColour, 0.6), sideColour, 0, 0.4,
        MARKS, levelFins * smooth(0.2, 0.5, rightSeen)
      ),
      tailStart - 0.12
    );
  }
  if (build.gill) {
    const gillColour = times(sideColour, 0.6);
    for (let k = 0; k < 5; k++) {
      const u = 0.2 + k * 0.022;
      strokeIndex = 57 + k;
      laySide(
        stroke(
          u, -0.15, rightSign * thickness * 0.48, u + 0.004, 0.02, rightSign * thickness * 0.5, u + 0.008, 0.18,
          rightSign * thickness * 0.48, size * 0.006, gillColour, gillColour, 1, 0.4, DETAIL,
          levelDetail * smooth(0.3, 0.6, rightSeen)
        ),
        u
      );
    }
  }
  {
    /* (a dugong's head is narrower than its body) */
    const eyeOut = thickness * (build.barrel ? 0.55 : 1),
      eyeU =
        build.hd === 'face'
          ? 0.14
          : build.hd === 'point'
            ? 0.07 + build.sn * 0.6
            : build.hd === 'blunt'
              ? 0.12
              : build.hd === 'arms'
                ? 0.24
                : build.hd === 'flat'
                  ? 0.055
                : build.plane
                  ? 0.11
                  : build.kind === 'seal' || build.kind === 'sealion'
                    ? 0.06
                    : 0.085,
      eyeV = build.hd === 'blunt' ? -0.15 : build.plane ? -0.05 : build.hd === 'horn' ? 0.27 : build.hd === 'flat' ? -0.04 : 0.1 + brow * 0.5,
      eyeRadius = Math.min(depth * 0.3, size * build.eye),
      /* (from far below or above it would stand beside the head) */
      visible = levelFins * smooth(0.25, 0.55, rightSeen) * (1 - smooth(0.35, 0.55, Math.abs(setNormal(0, 1, 0))));
    const eyeHalf = (eyeRadius / size) * 0.7;
    strokeIndex = 63;
    laySide(
      stroke(
        eyeU - eyeHalf, eyeV, rightSign * eyeOut * 0.48, eyeU, eyeV, rightSign * eyeOut * 0.5, eyeU + eyeHalf,
        eyeV, rightSign * eyeOut * 0.48, eyeRadius * 1.4, mix3(sideColour, bellyColour, 0.6),
        mix3(sideColour, bellyColour, 0.5), 3, 0.3, DETAIL + 0.002, visible * levelDetail
      ),
      eyeU
    );
    strokeIndex = 64;
    laySide(
      stroke(
        eyeU - eyeHalf * 0.65, eyeV, rightSign * eyeOut * 0.5, eyeU, eyeV, rightSign * eyeOut * 0.52,
        eyeU + eyeHalf * 0.65, eyeV, rightSign * eyeOut * 0.5, eyeRadius * 0.9, times(sideColour, 0.15),
        times(sideColour, 0.12), 3, 0.3, DETAIL + 0.004, visible
      ),
      eyeU
    );
    /* head-on: an eye on each side, and of one with a wide mouth the mouth across, turned down at its corners, and the
       pale chin under it */
    const before = levelFins * smooth(0.8, 0.95, facingAhead);
    if (before > 0 && !build.plane && FACES[build.hd]) {
      const wide = FACES[build.hd];
      for (let k = -1; k < 2; k += 2) {
        const half = (eyeRadius / depth) * 0.45;
        strokeIndex = 482 + k;
        layAcross(
          stroke(
            0.03, eyeV - half, k * thickness * 0.33, 0.03, eyeV, k * thickness * 0.34, 0.03, eyeV + half, k * thickness * 0.33,
            eyeRadius * 0.8, times(sideColour, 0.15), times(sideColour, 0.12), 3, 0.3, DETAIL + 0.004, before
          ),
          0.03
        );
      }
      if (wide > 0) {
        strokeIndex = 484;
        layAcross(
          stroke(
            0, -0.25, -thickness * wide * 0.8, -0.01, -0.21, 0, 0, -0.25, thickness * wide * 0.8, depth * 0.17,
            mix3(sideColour, bellyColour, 0.6), mix3(sideColour, bellyColour, 0.5), 2, 0.2, DETAIL, before
          ),
          0
        );
        strokeIndex = 485;
        layAcross(
          stroke(
            0, -0.2, -thickness * wide, -0.01, -0.09, 0, 0, -0.2, thickness * wide, depth * 0.035, times(sideColour, 0.45),
            times(sideColour, 0.45), 1, 0.3, DETAIL + 0.003, before
          ),
          0
        );
      }
    }
  }
  marks(animal, def, build, size, depth, sideLight, sideColour, rightSeen, time);
}
/* how wide the mouth is head-on, by the kind of head, in shares of half the thickness; -1: eyes alone; none: nothing */
const FACES = {'': -1, point: -1, small: -1, beak: -1, mouth: 0.36, big: 0.3, hump: 0.3};

/* THE HEAD, by its kind: a pointed snout, a barracuda's jaw, a humphead's brow, a parrotfish's beak, a bass's wide
   mouth, a shark's or a whale shark's, a seal's round head (a whale's and a dolphin's are whales.js's) */
function head(animal, def, build, size, depth, sideColour, topColour, bellyColour, blendColour, rightSign, rightSeen) {
  const headKind = build.hd,
    thickness = build.wd * depth,
    dark = times(sideColour, 0.55),
    /* from well above the line of the mouth lies under the head: painted, it hung beside it like a whisker */
    mouthSeen = 1 - smooth(0.45, 0.7, setNormal(0, 1, 0));
  if (headKind === 'point') {
    strokeIndex = 18;
    laySide(
      stroke(
        0.12, -0.02, 0, 0.05 - build.sn * 0.4, -0.05, 0, -build.sn, -0.08, 0, depth * 0.24, sideColour, blendColour, 1,
        0.3, 0.002, levelBody
      ),
      0.05
    );
  } else if (headKind === 'face') {
    /* a sunfish's: a small blunt snout from under the disc, and the little mouth in it, always open */
    strokeIndex = 18;
    laySide(
      stroke(
        -0.012, 0.0, 0, 0.11, 0.02, 0, 0.26, 0.03, 0, depth * 0.17, sideColour, blendColour, 1, 0.12, 0,
        levelBody
      ),
      0.05
    );
    strokeIndex = 17;
    laySide(
      stroke(
        0.0, -0.012, 0, 0.014, -0.014, 0, 0.032, -0.02, 0, depth * 0.026, dark, dark, 2, 0.2, DETAIL, levelFins
      ),
      0.02
    );
  } else if (headKind === 'jaw') {
    strokeIndex = 18;
    laySide(
      stroke(
        -0.02, -0.1, 0, 0.06, -0.12, 0, 0.16, -0.14, 0, depth * 0.35, mix3(sideColour, bellyColour, 0.5), sideColour, 1,
        0.3, 0.002, levelBody
      ),
      0.08
    );
  } else if (headKind === 'hump') {
    /* a humphead wrasse's: the forehead rises steeply from the mouth to the hump over the eye and runs into the back
       (from above it is the head, broad, and no lump of its own); thick pale lips, the upper and the lower, with the
       dark of the mouth between them */
    const sideSeen = smooth(0.2, 0.5, rightSeen),
      lip = mix3(bellyColour, sideColour, 0.25);
    strokeIndex = 18;
    laySide(
      stroke(
        0.0, -0.06, 0, 0.085, 0.4, 0, 0.42, 0.27, 0, depth * 0.52, mix3(sideColour, topColour, 0.2), blendColour, 2, 0.12, FLANK + 0.002,
        levelBody * sideSeen
      ),
      0.1
    );
    strokeIndex = 17;
    layFlat(
      stroke(
        0.0, 0.3, 0, 0.1, 0.42, 0, 0.27, 0.42, 0, thickness * 0.95, topColour, blendColour, 2, 0.3, HEAD + 0.002,
        levelBody * smooth(0.35, 0.7, Math.abs(setNormal(0, 1, 0)))
      ),
      0.1
    );
    strokeIndex = 19;
    laySide(
      stroke(
        -0.014, -0.045, 0, 0.018, -0.02, 0, 0.075, -0.035, 0, depth * 0.1, lip, mix3(lip, sideColour, 0.5), 2, 0.2,
        HEAD + 0.002,
        levelBody * levelFins
      ),
      0.02
    );
    strokeIndex = 16;
    laySide(
      stroke(
        -0.01, -0.12, 0, 0.022, -0.155, 0, 0.09, -0.15, 0, depth * 0.11, lip, mix3(lip, sideColour, 0.5), 2, 0.2,
        HEAD + 0.002,
        levelBody * levelFins
      ),
      0.02
    );
    strokeIndex = 15;
    laySide(
      stroke(
        -0.004, -0.08, rightSign * thickness * 0.2, 0.03, -0.09, rightSign * thickness * 0.4, 0.075, -0.1,
        rightSign * thickness * 0.48, depth * 0.03, dark, dark, 1, 0.4, DETAIL, levelFins * sideSeen * mouthSeen
      ),
      0.03
    );
  } else if (headKind === 'arms') {
    /* a cuttlefish's: the head a mass of its own before the mantle, and from it the arms, held together to a blunt
       point that droops a little */
    strokeIndex = 18;
    laySide(
      stroke(
        0.17, 0.02, 0, 0.26, 0.06, 0, 0.36, 0.02, 0, depth * 0.72, sideColour, blendColour, 3, 0.25, HEAD + 0.001,
        levelBody
      ),
      0.26
    );
    for (let k = 0; k < 5; k++) {
      const spread = (k - 2) / 2,
        colour = k % 2 ? mix3(sideColour, bellyColour, 0.35) : blendColour;
      strokeIndex = 11 + k;
      stroke(
        0.26, spread * 0.22 - 0.02, spread * thickness * 0.2, 0.12, spread * 0.24 - 0.08, spread * thickness * 0.24,
        0.0 + Math.abs(spread) * 0.03, spread * 0.1 - 0.24, spread * thickness * 0.1, depth * 0.24, colour, sideColour, 1,
        0.3, HEAD + 0.002 + k * 0.0005, levelBody
      );
    }
  } else if (headKind === 'beak') {
    strokeIndex = 18;
    laySide(
      stroke(
        -0.01, -0.02, 0, 0.01, -0.03, 0, 0.04, -0.04, 0, depth * 0.2,
        mix3(bellyColour, [0.9 * GLINT[0], 0.95 * GLINT[1], 0.9 * GLINT[2]], 0.3), bellyColour, 3, 0.3, HEAD + 0.002,
        levelBody
      ),
      0.02
    );
  } else if (headKind === 'mouth' || headKind === 'big') {
    strokeIndex = 18;
    laySide(
      stroke(
        0.01, -0.06, rightSign * thickness * 0.3, 0.08, -0.13, rightSign * thickness * 0.45, 0.15, -0.18,
        rightSign * thickness * 0.45, depth * 0.04, dark, dark, 1, 0.4, DETAIL,
        levelFins * smooth(0.25, 0.55, rightSeen) * mouthSeen
      ),
      0.08
    );
    if (headKind === 'big') {
      strokeIndex = 19;
      laySide(
        stroke(
          0.03, -0.18, 0, 0.09, -0.27, 0, 0.18, -0.29, 0, depth * 0.22, bellyColour, bellyColour, 2, 0.3,
          HEAD + 0.002, levelBody
        ),
        0.1
      );
    }
    /* a grouper's and a giant sea bass's head, a third of the fish: the lower jaw heavy and longer than the upper, the
       thick lip over the mouth, the edge of the gill cover behind */
    if (build.jowl) {
      const sideSeen = smooth(0.25, 0.55, rightSeen),
        lip = mix3(sideColour, bellyColour, 0.45);
      strokeIndex = 19;
      laySide(
        stroke(
          -0.01, -0.12, 0, 0.07, -0.22, 0, 0.22, -0.28, 0, depth * (0.08 + 0.12 * build.jowl), lip, mix3(lip, sideColour, 0.4), 2, 0.3,
          HEAD + 0.001,
          levelBody
        ),
        0.06
      );
      strokeIndex = 17;
      laySide(
        stroke(
          -0.004, -0.03, 0, 0.03, -0.06, 0, 0.1, -0.1, 0, depth * 0.1, mix3(sideColour, bellyColour, 0.25), sideColour,
          1, 0.3, HEAD + 0.002, levelBody * levelFins
        ),
        0.03
      );
      strokeIndex = 16;
      laySide(
        stroke(
          0.27, 0.3, rightSign * thickness * 0.4, 0.315, 0.0, rightSign * thickness * 0.5, 0.26, -0.33,
          rightSign * thickness * 0.4, size * 0.014, dark, dark, 1, 0.4, DETAIL, levelFins * sideSeen
        ),
        0.29
      );
    }
  } else if (headKind === 'small') {
    /* a plankton picker's: a short rounded snout and a small mouth at the very end of it */
    strokeIndex = 18;
    laySide(
      stroke(
        0.0, -0.03, 0, 0.03, -0.06, 0, 0.055, -0.1, 0, depth * 0.035, dark, dark, 1, 0.4, DETAIL,
        levelFins * smooth(0.25, 0.55, rightSeen)
      ),
      0.03
    );
  } else if (headKind === 'nurse' || headKind === 'horn') {
    /* a shark of the bed: the head blunt, as broad as the body, set down round at the snout. A nurse shark's is low and
       flat, two barbels hanging before its small mouth; a horn shark's short and high like a pig's, with a ridge over
       the eye */
    const horned = headKind === 'horn',
      aboveSeen = smooth(0.25, 0.6, Math.abs(setNormal(0, 1, 0))),
      sideSeen = smooth(0.25, 0.55, rightSeen);
    strokeIndex = 18;
    laySide(
      stroke(
        horned ? 0.022 : 0.016, horned ? -0.05 : -0.05, 0, 0.09, horned ? 0.05 : 0.01, 0, 0.25, 0.03, 0, depth * (horned ? 0.72 : 0.66),
        sideColour, blendColour, 0, 0.08, FLANK + 0.002, levelBody
      ),
      0.1
    );
    strokeIndex = 19;
    layFlat(
      stroke(
        0.016, 0.1, 0, 0.09, 0.2, 0, 0.27, 0.2, 0, thickness * (horned ? 0.86 : 0.95), topColour, blendColour, 0, 0.08, HEAD + 0.002,
        levelBody * aboveSeen
      ),
      0.1
    );
    strokeIndex = 17;
    laySide(
      stroke(
        horned ? 0.028 : 0.02, -0.2, rightSign * thickness * 0.3, horned ? 0.045 : 0.035, -0.26, rightSign * thickness * 0.42, 0.075, -0.25,
        rightSign * thickness * 0.46, depth * 0.05, dark, dark, 1, 0.4, DETAIL,
        /* it lies right under the snout: out of sight sooner than another's */
        levelFins * sideSeen * (1 - smooth(0.12, 0.35, setNormal(0, 1, 0)))
      ),
      0.04
    );
    if (horned)
      for (let k = -1; k < 2; k += 2) {
        strokeIndex = 15 + (k + 1) / 2;
        stroke(
          0.06, 0.2, k * thickness * 0.24, 0.11, 0.42, k * thickness * 0.26, 0.19, 0.36, k * thickness * 0.2, depth * 0.2, topColour,
          blendColour, 2, 0.3, k === rightSign ? HEAD : FLANK, levelBody
        );
      }
    if (build.brb)
      for (let k = -1; k < 2; k += 2) {
        strokeIndex = 15 + (k + 1) / 2;
        /* from in the snout, or they hang loose under it; no lower than the belly, for it lies on the bed */
        stroke(
          0.045, -0.08, k * thickness * 0.13, 0.012, -0.24, k * thickness * 0.17, 0.008, -0.42, k * thickness * 0.19, size * 0.012,
          mix3(sideColour, dark, 0.25), mix3(sideColour, dark, 0.7), 1, 0.15, DETAIL, levelFins
        );
      }
  } else if (headKind === 'flat') {
    /* a whale shark's from the side: as deep before as behind, blunt, the jaw paler under it */
    strokeIndex = 17;
    laySide(
      stroke(
        -0.004, -0.02, 0, 0.1, 0, 0, 0.27, 0, 0, depth * 0.6, blendColour, sideColour, 0, 0.12, HEAD, levelBody * smooth(0.2, 0.5, Math.abs(setNormal(0, 0, 1)))
      ),
      0.1
    );
    strokeIndex = 16;
    laySide(
      stroke(
        0.0, -0.2, 0, 0.12, -0.27, 0, 0.3, -0.33, 0, depth * 0.17, mix3(bellyColour, sideColour, 0.25), bellyColour, 2, 0.2,
        HEAD + 0.001, levelBody * smooth(0.2, 0.5, Math.abs(setNormal(0, 0, 1)))
      ),
      0.1
    );
    strokeIndex = 18;
    layFlat(
      stroke(
        0.0, 0.08, 0, 0.09, 0.13, 0, 0.28, 0.16, 0, thickness * 0.92, topColour, blendColour, 0, 0.2, HEAD + 0.002,
        levelBody * smooth(0.25, 0.6, Math.abs(setNormal(0, 1, 0)))
      ),
      0.1
    );
    strokeIndex = 19;
    laySide(
      stroke(
        -0.008, -0.1, -thickness * 0.4, -0.012, -0.1, 0, -0.008, -0.1, thickness * 0.4, depth * 0.06,
        times(sideColour, 0.35), times(sideColour, 0.35), 1, 0.4, DETAIL,
        levelFins * smooth(0.5, 0.8, Math.abs(setNormal(1, 0, 0)))
      ),
      0
    );
  } else if (headKind === 'grazer') {
    /* a dugong's: small for the body and run into it with no neck, bent down to a broad flat upper lip, the nostrils on
       top of it */
    strokeIndex = 18;
    laySide(
      stroke(
        0.0, -0.1, 0, 0.1, -0.03, 0, 0.29, 0.02, 0, depth * 0.62, sideColour, blendColour, 2, 0.3, FLANK, levelBody
      ),
      0.1
    );
    strokeIndex = 19;
    laySide(
      stroke(
        0.085, -0.02, 0, 0.03, -0.15, 0, 0.012, -0.32, 0, depth * 0.42, mix3(sideColour, bellyColour, 0.45),
        mix3(sideColour, bellyColour, 0.2), 0, 0.15, HEAD + 0.002, levelBody
      ),
      0.02
    );
    strokeIndex = 17;
    laySide(
      stroke(
        0.085, -0.31, 0, 0.065, -0.27, 0, 0.04, -0.25, 0, size * 0.01, dark, dark, 1, 0.3, DETAIL, levelFins
      ),
      0.05
    );
    /* from before: the lip across, wider than high */
    strokeIndex = 16;
    layAcross(
      stroke(
        0.01, -0.24, -thickness * 0.27, -0.004, -0.2, 0, 0.01, -0.24, thickness * 0.27, depth * 0.32,
        mix3(sideColour, bellyColour, 0.45), sideColour, 2, 0.25, HEAD + 0.003,
        levelBody * smooth(0.45, 0.8, Math.abs(setNormal(1, 0, 0)))
      ),
      0.0
    );
  } else if (headKind === 'seal') {
    /* a seal's: a small round skull, a short muzzle low on it and the dark nose, on a neck that grows out of the
       shoulders; a sea lion's (muz) long, on a long neck, with a dog's muzzle */
    const muzzle = build.muz,
      noseU = muzzle ? -0.05 : -0.022;
    strokeIndex = 16;
    laySide(
      stroke(
        0.33, 0, 0, 0.17, 0.04, 0, 0, 0.1, 0, depth * (muzzle ? 0.76 : 0.82), sideColour, blendColour, 1,
        0.2, FINS, levelBody
      ),
      0.2
    );
    strokeIndex = 18;
    laySide(
      stroke(
        -0.02, 0.05, 0, 0.06, 0.1, 0, muzzle ? 0.2 : 0.24, 0.08, 0, depth * (muzzle ? 0.44 : 0.52), blendColour,
        sideColour, 2, 0.3, BACK - 0.002, levelBody
      ),
      0.08
    );
    strokeIndex = 19;
    laySide(
      stroke(
        0.06, 0.05, 0, 0.01, 0.04, 0, noseU - 0.012, 0.02, 0, depth * (muzzle ? 0.3 : 0.36),
        mix3(sideColour, bellyColour, 0.3), sideColour, 1, 0.3, HEAD + 0.002, levelBody
      ),
      0
    );
    strokeIndex = 17;
    laySide(
      stroke(
        noseU - 0.012, 0.045, 0, noseU - 0.006, 0.04, 0, noseU + 0.002, 0.035, 0, depth * 0.07, dark, dark, 3, 0.3,
        DETAIL,
        levelFins
      ),
      0
    );
  }
}
/* A FIN on the back (up 1) or the belly (-1): [from, to, height, how far back its tip lies]. A tall one is a stroke
   from its base up to its tip, broad at the base; a long low one lies along the back. A sunfish's beat from side to
   side with the tail's clock */
function fin(span, direction, colour, index) {
  const [from, to, height, rake] = span,
    middle = (from + to) / 2,
    depthFrom = halfDepthAt(from) * 0.75,
    depthTo = halfDepthAt(to) * 0.75,
    depthMiddle = halfDepthAt(middle) * 0.75,
    length = (to - from) * fishSize,
    tall = height * fishDepth > length * 0.7,
    swing = currentBuild.swing ? Math.sin(beatPhase) * height * fishDepth * 0.5 : 0,
    tipColour = currentBuild.tipc;
  /* a membrane: its foot lies under the masses of the body, so that no water shows between the fin and the back. A
     long one is one mass that follows the back from where the fin begins to the tail stalk; a tall one a mass from
     inside the body out to its tip */
  if (currentBuild.web) {
    const c2 = mix3(colour, currentBuild.cs || colour, 0.2),
      halfDepthMiddle = halfDepthAt(middle);
    if (tall)
      laySide(
        stroke(
          lerp(from, to, 0.25), direction * halfDepthMiddle * 0.25, 0, middle + rake * 0.6,
          direction * (halfDepthMiddle * 0.85 + height * 0.5), 0, to + rake,
          direction * (halfDepthMiddle * 0.8 + height * 1.05), 0, length * 1.1, colour, c2, 2, 0.3, FINS, levelBody
        ),
        middle
      );
    else
      laySide(
        stroke(
          from, direction * halfDepthAt(from) * 0.8, 0, middle + rake * 0.7,
          direction * (halfDepthMiddle * 0.82 + height * 0.42), 0, to + rake,
          direction * (halfDepthAt(to) * 0.8 + rake), 0,
          (halfDepthMiddle * 0.45 + height) * fishDepth, colour, c2, 2, 0.3, FINS, levelBody
        ),
        middle
      );
    return;
  }
  if (tall) {
    const laid = stroke(
      middle, direction * depthMiddle * 0.9, 0, middle + rake * 0.4, direction * (depthMiddle + height * 0.6),
      swing * 0.4, to + rake, direction * (depthMiddle + height * 1.1), swing, length * (currentBuild.rnd ? 1.05 : 0.95), colour,
      mix3(colour, currentBuild.cs || colour, 0.2), currentBuild.rnd ? 2 : 1, 0.3, FINS, levelBody
    );
    laySide(laid, middle);
    /* a horn shark's spine, pale, at the front of each fin on its back */
    if (currentBuild.spk && direction > 0) {
      strokeIndex = 486 + index;
      laySide(
        stroke(
          from + 0.012, depthMiddle * 0.95, 0, from + 0.018, depthMiddle + height * 0.36, 0, from + 0.034, depthMiddle + height * 0.66, 0,
          fishSize * 0.016, mix3(colour, [GLINT[0] * 0.8, GLINT[1] * 0.78, GLINT[2] * 0.7], 0.45), colour, 1, 0.2, FINS + 0.004, levelFins
        ),
        from
      );
    }
    if (tipColour) {
      strokeIndex++;
      laySide(
        stroke(
          to + rake * 0.75, direction * (depthMiddle + height * 0.78), swing * 0.8, to + rake * 0.88,
          direction * (depthMiddle + height * 0.9), swing * 0.9, to + rake, direction * (depthMiddle + height), swing,
          length * 0.35, tipColour, tipColour, 1, 0.3, FINS + 0.004, levelFins
        ),
        to
      );
    }
  } else {
    const laid = stroke(
      from, direction * (depthFrom + height * 0.05), 0, middle, direction * (depthMiddle + height * 0.62), swing * 0.5,
      to + rake, direction * (depthTo + height * 0.15), swing, height * fishDepth * 1.25, colour,
      mix3(colour, currentBuild.cs || colour, 0.2), 2, 0.3, FINS, levelBody
    );
    laySide(laid, middle);
    /* the spines of a rockfish's first fin stand out of its skin, each leaning back a little: a crest with points */
    if (direction > 0 && index === 0 && currentBuild.spn) {
      const count = currentBuild.spn;
      for (let k = 0; k < count; k++) {
        const t = (k + 0.4) / count,
          u = lerp(from, to, t),
          foot = halfDepthAt(u) * 0.8,
          tip = foot + height * (0.72 + 0.62 * Math.sin(PI * lerp(0.25, 0.9, t)));
        strokeIndex = 490 + k;
        laySide(
          stroke(
            u, foot, 0, u + 0.012, lerp(foot, tip, 0.5), 0, u + 0.034, tip, 0, fishSize * 0.026, colour,
            mix3(colour, currentBuild.cs || colour, 0.5), 1, 0.25, FINS + 0.002, levelFins
          ),
          u
        );
      }
    }
  }
}
/* A LIONFISH'S RAYS: on its back a row of tall spines, each with a scrap of skin, and on each side the breast fin, a fan of
   long rays spread out and back that hardly stirs. They are what the fish is seen by, so they come with its body */
function rays(build, size, depth, colour, pale, rightSign, time) {
  const count = build.fan,
    stir = Math.sin(time * 0.9 + strokeSeed * 9) * 0.05;
  for (let k = 0; k < count; k++) {
    const t = k / (count - 1),
      u = lerp(0.24, 0.58, t),
      top = halfDepthAt(u) * 0.8,
      tall = 0.95 * Math.sin(PI * lerp(0.28, 0.85, t));
    strokeIndex = 400 + k;
    laySide(
      stroke(
        u, top, 0, u + 0.02, top + tall * 0.55, 0, u + 0.06 + stir * 0.3, top + tall, 0, size * 0.026, k % 2 ? pale : colour,
        mix3(colour, pale, 0.5), 1, 0.35, FINS, levelBody
      ),
      u
    );
  }
  for (let side = 0; side < 2; side++) {
    const sign = side ? rightSign : -rightSign;
    for (let k = 0; k < count; k++) {
      const t = k / (count - 1),
        angle = lerp(1.0, -1.15, t) + stir,
        reach = 0.4 * (1 - 0.25 * Math.abs(t - 0.4)),
        back = Math.cos(angle) * reach * 0.8,
        up = (Math.sin(angle) * reach * size) / depth,
        out = sign * size * reach * 0.62;
      strokeIndex = 420 + side * 20 + k;
      stroke(
        0.27, -0.1, sign * build.wd * depth * 0.4, 0.27 + back * 0.5, -0.1 + up * 0.55, out * 0.65, 0.27 + back, -0.1 + up, out,
        size * 0.036, times(k % 2 ? pale : colour, side ? 1 : 0.8), times(mix3(colour, pale, 0.4), side ? 1 : 0.8), 1, 0.3,
        side ? DETAIL + 0.006 : FINS, levelBody
      );
    }
  }
}
/* A CUTTLEFISH'S HEM: the thin fin along each side of the mantle, that runs in waves from front to back */
function hem(size, depth, thickness, colour, rightSign, time, animal) {
  const PARTS = 5;
  for (let side = 0; side < 2; side++) {
    const sign = side ? rightSign : -rightSign,
      wide = (u, k) => sign * (thickness * 0.5 * Math.sqrt(Math.max(Math.sin(PI * clamp((u - 0.3) / 0.72, 0, 1)), 0)) + size * 0.045 * k),
      lifted = u => -0.14 + 0.07 * Math.sin(TAU * animal.cycle * 0.5 - u * 16);
    for (let k = 0; k < PARTS; k++) {
      const u0 = lerp(0.36, 0.86, k / PARTS),
        u2 = lerp(0.36, 1.0, (k + 1.25) / (PARTS + 0.25)),
        u1 = (u0 + u2) / 2;
      strokeIndex = 460 + side * 8 + k;
      stroke(
        u0, lifted(u0), wide(u0, 0.9), u1, lifted(u1), wide(u1, 1), u2, lifted(u2), wide(u2, 0.9), size * 0.06, colour,
        times(colour, side ? 1.06 : 0.85), 2, 0.3, side ? MARKS : FINS, levelBody
      );
    }
  }
}
/* THE TAIL, at the end of the bent spine: two lobes, a crescent, a fan, a square, a shark's upper lobe and its small
   lower one, a whale's flukes lying flat, a seal's hind flippers held together, a sunfish's clavus */
function tail(build, size, depth, colour, finColour, tailSeen) {
  const tailStart = 1 - build.tl,
    tailLength = build.tl,
    form = build.tail,
    spread = build.tsp,
    lobeWidth = build.tw * tailLength * size,
    tipColour = build.tipc;
  strokeIndex = 10;
  const lobe = (angle, length, width, index, shape = 2, bow = 0.15) => {
    const endU = tailStart + tailLength * length * Math.cos(angle),
      endV = (tailLength * length * Math.sin(angle) * size) / depth,
      midU = tailStart + tailLength * length * 0.5 * Math.cos(angle * (1 - bow)),
      midV = (tailLength * length * 0.5 * Math.sin(angle * (1 + bow)) * size) / depth;
    strokeIndex = index;
    laySide(
      stroke(
        tailStart - 0.05, 0, 0, midU, midV, 0, endU, endV, 0, width, colour, mix3(colour, finColour, 0.3),
        shape, 0.3, FINS, levelBody
      ),
      midU
    );
    if (tipColour) {
      strokeIndex = index + 4;
      laySide(
        stroke(
          lerp(tailStart, endU, 0.7), endV * 0.7, 0, lerp(tailStart, endU, 0.85), endV * 0.85, 0, endU, endV, 0,
          width * 0.6, tipColour, tipColour, 1, 0.3, FINS + 0.004, levelFins
        ),
        endU
      );
    }
  };
  if (form === 'fork' || form === 'lyre') {
    lobe(spread, 1.05, lobeWidth * 1.15, 10);
    lobe(-spread, 1.05, lobeWidth * 1.15, 11);
    if (form === 'lyre' && levelFins > 0) {
      lobe(spread * 0.8, 1.5, lobeWidth * 0.35, 12, 1, 0.3);
      lobe(-spread * 0.8, 1.5, lobeWidth * 0.35, 13, 1, 0.3);
    }
  } else if (form === 'lunate') {
    lobe(spread, 1.05, lobeWidth * 1.1, 10, 2, -0.25);
    lobe(-spread, 1.05, lobeWidth * 1.1, 11, 2, -0.25);
    strokeIndex = 12;
    laySide(
      stroke(
        tailStart - 0.03, 0, 0, tailStart + tailLength * 0.15, 0, 0, tailStart + tailLength * 0.3, 0, 0, depth * 0.18,
        colour, colour, 2, 0.3, FINS, levelBody
      ),
      tailStart
    );
  } else if (form === 'round') {
    lobe(0.2, 1, tailLength * size * 0.6, 10, 2, 0.05);
    lobe(-0.2, 1, tailLength * size * 0.6, 11, 2, 0.05);
  } else if (form === 'trunc') {
    /* a fan: set down broad at its hind edge and drawn in to the stalk */
    strokeIndex = 10;
    laySide(
      stroke(
        1, 0, 0, tailStart + tailLength * 0.38, 0, 0, tailStart - 0.05, 0, 0, tailLength * size * 1.1, colour,
        mix3(colour, finColour, 0.3), 1, 0.2, FINS, levelBody
      ),
      tailStart + tailLength * 0.5
    );
  } else if (form === 'het' && build.lob) {
    const [angle, long, broad, angleLow, longLow, broadLow] = build.lob;
    lobe(angle, long, lobeWidth * broad, 10, 2, 0.1);
    lobe(angleLow, longLow, lobeWidth * broadLow, 11, 2, 0.1);
  } else if (form === 'het') {
    lobe(0.62, 1.25, lobeWidth * 0.8, 10, 2, 0.1);
    lobe(-0.75, (build.lo || 0.45) * 1.1, lobeWidth * 0.85, 11, 2, 0.1);
  } else if (form === 'fluke') {
    /* lying flat: each half runs out and back from the stalk to its tip, and the hind edge between them is notched; seen
       from the side it is a thin blade, laid as such, or the animal would end in a point */
    const reach = spread * tailLength * size * 1.15;
    for (let half = -1; half < 2; half += 2) {
      strokeIndex = 10 + (half + 1) / 2;
      layFlat(
        stroke(
          tailStart - 0.03, 0, 0, tailStart + tailLength * 0.5, 0, half * reach * 0.42, tailStart + tailLength * 0.98, 0,
          half * reach, lobeWidth, colour, mix3(colour, finColour, 0.3), 2, 0.25, FINS, levelBody
        ),
        tailStart + tailLength * 0.5
      );
    }
    strokeIndex = 12;
    laySide(
      stroke(
        tailStart - 0.05, 0, 0, tailStart + tailLength * 0.4, 0, 0, tailStart + tailLength * 0.95, 0, 0, depth * 0.16, colour,
        colour, 1, 0.3, FINS, levelBody
      ),
      tailStart
    );
  } else if (form === 'flip') {
    lobe(spread, 1, lobeWidth, 10, 2, 0.05);
    lobe(-spread, 1, lobeWidth, 11, 2, 0.05);
  } else if (form === 'clavus') {
    /* a rim that lies against the hind edge of the disc, its own edge in lobes */
    strokeIndex = 10;
    laySide(
      stroke(
        0.74, -0.38, 0, 0.92, 0, 0, 0.74, 0.38, 0, size * 0.15, colour, mix3(colour, finColour, 0.3), 2, 0.2, FINS, levelBody
      ),
      tailStart
    );
    for (let k = 0; k < 4; k++) {
      const v = (k - 1.5) * 0.15,
        edge = 0.965 - v * v * 1.9,
        slope = v * 0.3;
      strokeIndex = 11 + k;
      laySide(
        stroke(
          edge - 0.02 + slope, v - 0.1, 0, edge, v, 0, edge - 0.02 - slope, v + 0.1, 0, size * 0.07, colour,
          mix3(colour, finColour, 0.3), 2, 0.2, FINS - 0.001, levelFins
        ),
        tailStart
      );
    }
  }
}
/* THE BREAST FINS: from behind the gill, out and back; a wrasse's and a damselfish's row, a sea lion's fly, a shark's
   are held out like wings. Each lies in its own plane: the line out along it and the line along the fish */
function pecs(build, size, depth, colour, rightSign, time) {
  const [u0, length, row, form] = build.pec;
  if (length <= 0) return;
  const thickness = build.wd * depth,
    finLength = length * size,
    rowPhase = beatPhase * (build.row ? 1 : 0.5),
    rowAmount = row * (0.5 + 0.5 * beatAmount);
  for (let k = 0; k < 2; k++) {
    const sign = k ? rightSign : -rightSign,
      near = k === 1;
    strokeIndex = 33 + k * 3;
    let psi, phi;
    if (form === 'wing') {
      psi = 1.05;
      phi = build.rests ? -0.12 : -0.4; /* one that lies on the bed has them flat on it */
    } else if (form === 'flip' && !build.plane) {
      /* a seal's and a sea lion's hang below the body, where they show; the sea lion's fly up and down */
      psi = 0.95;
      phi = -0.8 + rowAmount * 0.4 * Math.sin(rowPhase);
    } else if (form === 'flip') {
      psi = 0.75;
      phi = -0.35;
    } else {
      psi = 0.35 + rowAmount * 0.5 * (1 + Math.sin(rowPhase));
      phi = -0.15 + rowAmount * 0.35 * Math.sin(rowPhase + 1.2);
    }
    const reachAlong = -Math.cos(psi) * Math.cos(phi),
      reachOut = Math.sin(psi) * Math.cos(phi) * sign,
      reachUp = Math.sin(phi),
      v0 = build.barrel ? -0.1 : build.plane ? -0.25 : -0.12,
      w0 = sign * thickness * (build.barrel ? 0.2 : 0.3);
    const tipU = u0 - (reachAlong * finLength) / size,
      tipV = v0 + (reachUp * finLength) / fishDepth,
      tipW = w0 + reachOut * finLength,
      midU = u0 - (reachAlong * finLength * 0.5) / size,
      midV = v0 + (reachUp * finLength * 0.5) / fishDepth,
      midW = w0 + reachOut * finLength * 0.5;
    const index = stroke(
      u0, v0, w0, midU, midV + (form === 'sickle' ? 0.04 : 0), midW, tipU, tipV, tipW,
      form === 'sickle' || (form === 'wing' && !build.rnd) ? finLength * 0.32 : finLength * 0.45, times(colour, near ? 1 : 0.85),
      colour, form === 'sickle' || (form === 'wing' && !build.rnd) ? 1 : 2, 0.3, near ? DETAIL - 0.004 : FINS, levelFins
    );
    /* its plane: out along it, crossed with the line along the fish */
    const reachLength = Math.hypot(reachOut, reachUp);
    if (reachLength < 0.05) layOn(index, 0, 1, 0);
    else layOn(index, 0, reachOut / reachLength, -reachUp / reachLength, 0.3);
    if (currentBuild.tipc && form === 'wing') {
      strokeIndex++;
      stroke(
        lerp(u0, tipU, 0.75), lerp(v0, tipV, 0.75), lerp(w0, tipW, 0.75), lerp(u0, tipU, 0.88), lerp(v0, tipV, 0.88),
        lerp(w0, tipW, 0.88), tipU, tipV, tipW, finLength * 0.2, currentBuild.tipc, currentBuild.tipc, 1, 0.3,
        near ? DETAIL - 0.002 : FINS + 0.001, levelFins
      );
    }
  }
}
/* THE MARKS, from nature.js: b a band across (from, to, how far its top lies behind its foot), v bars on the back
   (how many, from, to), s a stripe along (from, to, how high in shares of the half depth, how broad in shares of the
   depth), d a stripe aslant (from: where, how high; to: where, how high; how broad), p spots (how many, how large, from, to, how high from and to), r the body behind u in the colour, h the head
   before u, t the tips of the fins. m: mottling, vague blotches as p has spots (how many, how large, from, to, how high from
   and to, how strong, how long for their breadth; less than 0: upright); k: the short dark upright line on each scale of a great
   wrasse (how many, from, to, how high from and to). h that ends before 0.06 is the lips. The colour last, else col2 */
/* WHERE LOOSE SPOTS LIE, a list of [u, v, how large] worked out once for a mark: each is the best of some thirty places,
   the one furthest from those already there, so that they neither stand in rows nor clump; the eye is kept free */
function loose(build, j, n, broad, from, to, low, high, deepShare) {
  if (build.sp[j]) return build.sp[j];
  let state = 7919 * (j + 1) + 131 * n + Math.round(from * 977 + to * 3571);
  const dice = () => {
      state = (state * 48271) % 2147483647;
      return state / 2147483647;
    },
    list = [];
  for (let i = 0; i < 9; i++) dice();
  for (let k = 0; k < n; k++) {
    let best = null,
      bestApart = -1;
    if (low === high) best = [lerp(from, to, (k + 0.5 + (dice() - 0.5) * 0.4) / n), low * halfDepthAt(lerp(from, to, (k + 0.5) / n)), 1];
    else
      for (let i = 0; i < 30; i++) {
        const u = lerp(from, to, dice()),
          half = halfDepthAt(u),
          v = lerp(low, high, dice()) * half;
        let apart = Math.min(1, Math.hypot(u - 0.085, (v - 0.12) * deepShare) * 1.3);
        if (Math.abs(v) > Math.max(half * 0.9 - broad * 0.5, half * 0.3)) apart *= 0.05;
        for (const [otherU, otherV] of list) apart = Math.min(apart, Math.hypot(u - otherU, (v - otherV) * deepShare));
        if (apart > bestApart) {
          bestApart = apart;
          best = [u, v, 0];
        }
      }
    if (!best[2]) best[2] = lerp(0.72, 1.25, dice());
    best.push(dice());
    list.push(best);
  }
  return (build.sp[j] = list);
}
function marks(animal, def, build, size, depth, sideLight, sideColour, rightSeen, time) {
  const list = build.mk;
  if (!list.length) return;
  const visible = smooth(0.12, 0.4, rightSeen),
    tailStart = 1 - build.tl;
  for (let j = 0; j < list.length; j++) {
    const mark = list[j],
      last = mark[mark.length - 1],
      colour = shade(Array.isArray(last) ? last : def.col2 || times(def.col, 0.4), sideLight),
      kind = mark[0],
      /* each mark lies a hair over the one before it: a white band on a black one at the same place fought with it */
      over = j * 0.0007;
    strokeIndex = 70 + j * 8;
    if (kind === 'b' && mark[1] > 0) {
      /* a band lies round the body: it ends on the outline and bows with it, forward on the shoulder and back toward
         the tail. A flat stroke is round where it is set down and runs dry where it ends: a broad band is set down at
         both ends, the second stroke from the top over the dry end of the first. That of a bannerfish runs on into its
         fins. A band that is only the edge of the next one stays under it */
      const lean = (mark[3] || 0) / 2,
        width = mark[2] - mark[1],
        u = (mark[1] + mark[2]) / 2,
        bow = clamp((u - build.mx) * 0.14, -0.04, 0.018),
        reach = shift => Math.min(halfDepthAt(u + shift - width / 3), halfDepthAt(u + shift + width / 3)) * 0.9,
        next = list[j + 1],
        edging = next && next[0] === 'b' && next[1] > mark[1] && next[2] < mark[2],
        foot = reach(-lean - bow) + (build.pen && u > 0.5 ? 0.12 : 0),
        top = reach(lean - bow) + (build.pen ? 0.14 : 0) - (edging ? 0.05 : 0);
      laySide(
        stroke(
          u - lean - bow, -foot, 0, u, 0, 0, u + lean - bow, top, 0, width * size, colour, times(colour, 1.05), 0, 0.05,
          MARKS + over, levelBody * visible
        ),
        u
      );
      if (width > 0.065 && !edging) {
        strokeIndex++;
        laySide(
          stroke(
            u + lean - bow, top + 0.02, 0, u + lean * 0.3, top * 0.3, 0, u - lean * 0.5 - bow * 0.3, -foot * 0.5, 0,
            width * size * 1.03, colour, times(colour, 1.05), 0, 0.05, MARKS + 0.0004 + over, levelFins * visible
          ),
          u
        );
      }
    } else if (kind === 'v') {
      const n = mark[1];
      for (let k = 0; k < n; k++) {
        const u = lerp(mark[2], mark[3], k / (n - 1 || 1)),
          halfDepth = halfDepthAt(u);
        strokeIndex = 70 + j * 8 + (k % 8);
        if (k >= 8) strokeIndex = 200 + j * 16 + k;
        laySide(
          stroke(
            u + 0.015, halfDepth * (mark[5] ? 0.72 : 0.95), 0, u - 0.004, halfDepth * 0.4, 0, u - 0.012, -halfDepth * 0.1, 0, size * (mark[5] || 0.022),
            colour, colour, 1, 0.4, MARKS + over, levelFins * visible
          ),
          u
        );
      }
    } else if (kind === 's') {
      const u = (mark[1] + mark[2]) / 2,
        height = mark[3],
        breadth = mark[4];
      laySide(
        stroke(
          mark[1], height * halfDepthAt(mark[1]), 0, u, height * halfDepthAt(u), 0, mark[2],
          height * halfDepthAt(mark[2]), 0, breadth * depth, colour, times(colour, 1.06), 1, 0.35, MARKS + over,
          levelBody * visible
        ),
        u
      );
    } else if (kind === 'd') {
      const u = (mark[1] + mark[3]) / 2,
        v = ((mark[2] + mark[4]) / 2) * halfDepthAt(u) + 0.03;
      laySide(
        stroke(
          mark[1], mark[2] * halfDepthAt(mark[1]), 0, u, v, 0, mark[3], mark[4] * halfDepthAt(mark[3]), 0, mark[5] * depth,
          colour, times(colour, 1.06), 1, 0.25, MARKS + over, levelBody * visible
        ),
        u
      );
    } else if (kind === 'p' && mark[1] > 2) {
      const list = loose(build, j, mark[1], mark[2], mark[3], mark[4], mark[5], mark[6], depth / size);
      for (let k = 0; k < list.length; k++) {
        const [u, v, large] = list[k],
          r = mark[2] * depth * large,
          reach = (r / size) * 0.5;
        strokeIndex = 300 + j * 40 + k;
        laySide(
          stroke(
            u - reach, v, 0, u, v, 0, u + reach, v, 0, r * 0.9, colour, times(colour, 1.08), 3, 0.3, MARKS + 0.001 + over,
            levelFins * visible
          ),
          u
        );
      }
    } else if (kind === 'm') {
      const list = loose(build, j, mark[1], mark[2], mark[3], mark[4], mark[5], mark[6], depth / size),
        tone = mix3(sideColour, colour, mark[7]);
      for (let k = 0; k < list.length; k++) {
        /* two dabs, the second smaller and half over the first: a blot of no form, where one long stroke is a leaf */
        const [u, v, large, lie] = list[k],
          r = mark[2] * depth * large,
          apart = Math.abs(mark[8]) - 0.75,
          angle = list.length > 1 ? (lie - 0.5) * 2.4 + (mark[8] < 0 ? PI / 2 : 0) : 0.1;
        for (let part = 0; part < 2; part++) {
          const across = r * (part ? 0.72 : 1),
            shift = part ? apart * 0.62 : -apart * 0.3,
            atU = u + (Math.cos(angle) * r * shift) / size,
            atV = v + (Math.sin(angle) * r * shift) / depth,
            reach = (across / size) * 0.5;
          strokeIndex = 300 + j * 40 + k + part * 20;
          laySide(
            stroke(
              atU - reach, atV, 0, atU, atV, 0, atU + reach, atV, 0, across * 0.92, tone, tone, 3, 0.3, MARKS + over,
              levelFins * visible
            ),
            atU
          );
        }
      }
    } else if (kind === 'k') {
      const list = loose(build, j, mark[1], 0.1, mark[2], mark[3], mark[4], mark[5], depth / size);
      for (let k = 0; k < list.length; k++) {
        const [u, v, large] = list[k],
          tall = 0.055 * large;
        strokeIndex = 300 + j * 40 + k;
        laySide(
          stroke(u - 0.003, v - tall, 0, u + 0.004, v, 0, u - 0.003, v + tall, 0, size * 0.011, colour, colour, 1, 0.3, MARKS + over, levelFins * visible),
          u
        );
      }
    } else if (kind === 'p') {
      const n = mark[1],
        r = mark[2] * depth;
      for (let k = 0; k < n; k++) {
        /* these two steps spread points evenly over a plane; each is pushed a little aside, or they stood in rows */
        const u = lerp(mark[3], mark[4], clamp(((k * 0.7549 + 0.13) % 1) + 0.05 * Math.sin(k * 7.3), 0, 1)),
          high = clamp(((k * 0.5698 + 0.29) % 1) + 0.09 * Math.sin(k * 4.1), 0, 1),
          half = halfDepthAt(u),
          inside = Math.max(half * 0.88 - mark[2] / 2, 0),
          v = clamp(lerp(mark[5], mark[6], high) * half, -inside, inside);
        strokeIndex = 300 + j * 40 + k;
        const reach = (r / size) * 0.5;
        laySide(
          stroke(
            u - reach, v, 0, u, v, 0, u + reach, v, 0, r * 0.9, colour, times(colour, 1.08), 3, 0.3,
            MARKS + 0.001 + over,
            levelFins * visible
          ),
          u
        );
      }
    } else if (kind === 'r') {
      const u = mark[1],
        halfDepth = halfDepthAt(u);
      laySide(
        stroke(
          u, 0, 0, (u + tailStart) / 2, 0, 0, tailStart + 0.01, 0, 0, halfDepth * depth * 1.95, colour,
          times(colour, 1.04), 1, 0.3, HEAD + 0.004 + over, levelBody * visible
        ),
        (u + tailStart) / 2
      );
    } else if (kind === 'h' && mark[1] < 0.06) {
      /* lips alone: the upper and the lower, thin along the mouth */
      for (let k = 0; k < 2; k++) {
        const v = build.hd === 'mouth' ? -0.08 : -0.05;
        strokeIndex = 70 + j * 8 + k;
        laySide(
          stroke(
            -0.006, v + (k ? 0.03 : -0.045), 0, mark[1] * 0.6, v + (k ? 0.03 : -0.08), 0, mark[1] * 1.7, v - (k ? 0.02 : 0.11), 0, depth * 0.06,
            colour, colour, 2, 0.2, DETAIL + 0.001 * k, levelFins * visible
          ),
          0.02
        );
      }
    } else if (kind === 'h' || kind === 'b') {
      /* the head; a band that begins at the snout is one too */
      const u = kind === 'b' ? mark[2] : mark[1],
        snout = build.hd === 'point' ? -build.sn * 0.8 : 0;
      laySide(
        stroke(
          snout, snout, 0, u * 0.55, 0.02, 0, u, 0, 0, halfDepthAt(u * 0.55) * 1.95 * depth, colour, times(colour,
          1.04), 2,
          0.3, HEAD + 0.004 + over, levelBody * visible
        ),
        u * 0.5
      );
    }
  }
}
