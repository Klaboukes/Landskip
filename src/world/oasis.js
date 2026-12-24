// THE LAKES IN THE SAND of the Sahara (oasis, of a region): in place of the clay pans of dunes.js still water lies on the
// floor between the dunes, fed from below by rain that fell ten thousand years ago. Two shapes: one long lake that lies
// at the foot of the greatest dune, as those of Ubari do; or some narrow ones side by side with tongues of sand between
// them, all one way, as the wind laid them at Ounianga. The sand goes down into the water without a bank, and where it is
// low and damp there is room for reeds and palms. Reckoned from the seed by dice of its own; nothing here draws anything.
import {TAU, clamp, smooth, lerp, mkRng, fbm} from './world.js';

/* toward: the bearing of the dune the water lies under. Gives in(x, z): how far within the water a place is, in metres;
   under 0: how far from it */
export function lakesOf(W, toward) {
  const R = mkRng(W.seed * 6991 + 53),
    between = (a, b) => lerp(a, b, R()),
    rounds = [], /* x, z, radius */
    tongues = R() < 0.42,
    out = between(18, 34),
    midX = Math.cos(toward) * out,
    midZ = Math.sin(toward) * out,
    way = toward + Math.PI / 2 + between(-0.35, 0.35);
  const line = (x, z, length, wide, bend) => {
    const steps = Math.ceil(length / 7);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps - 0.5,
        turn = way + bend * t,
        full = Math.pow(1 - Math.pow(Math.abs(t) * 2, 2.6), 0.5);
      rounds.push([x + Math.cos(turn) * length * t, z + Math.sin(turn) * length * t, wide * lerp(0.35, 1, full) * between(0.86, 1.1)]);
    }
  };
  if (tongues) {
    const count = 3 + Math.floor(R() * 2),
      apart = between(33, 40);
    for (let i = 0; i < count; i++) {
      const aside = (i - (count - 1) / 2) * apart;
      line(
        midX + Math.cos(toward) * aside + Math.cos(way) * between(-16, 16),
          midZ + Math.sin(toward) * aside + Math.sin(way) * between(-16, 16),
        between(74, 122), between(9, 13.5), between(-0.2, 0.2)
      );
    }
  } else {
    line(midX, midZ, between(112, 146), between(22, 31), between(-0.7, 0.7));
    /* and often a small round one behind it */
    if (R() < 0.6) line(-midX * 1.6 + between(-14, 14), -midZ * 1.6 + between(-14, 14), between(18, 34), between(9, 14), 0);
  }
  const reach = Math.max(...rounds.map(([x, z, r]) => Math.hypot(x, z) + r)) + 70;
  const inside = (x, z) => {
    if (x * x + z * z > reach * reach) return -70;
    let most = -70;
    for (const [px, pz, r] of rounds) most = Math.max(most, r - Math.hypot(x - px, z - pz));
    return most < -64 ? most : most + (fbm(x * 0.05 + W.nx, z * 0.05 + W.nz, 2) - 0.5) * 9;
  };
  /* THE LAND ROUND IT: height: how high it would lie without the water. In some stretches the sand comes down quickly and
     the bank is bare, in others it lies wide and low, and there the grove stands */
  const shape = (x, z, height) => {
    const within = inside(x, z);
    if (within > 0) return -3.8 * (1 - Math.exp(-within * 0.06)) - 0.05;
    const off = -within,
      wide = lerp(20, 58, smooth(0.36, 0.62, fbm(x * 0.013 + W.nz, z * 0.013 + W.nx, 2)));
    return off > wide + 14 ? height : lerp(0.045 * off + 0.12, height, smooth(4, wide + 14, off));
  };
  return {rounds, tongues, inside, shape, turn: way, reachOf: (x, z) => smooth(-2, 12, -inside(x, z)), middle: [midX, midZ]};
}
