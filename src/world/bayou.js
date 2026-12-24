// LAND THAT STANDS IN WATER: the floor of a cypress swamp and of a sawgrass marsh. Such land has no hills and hardly a
// shore: for kilometres it lies a hand under the water or a hand over it, and that hand is all the difference there is.
// Where the ground lies a little higher a tree island stands, where it sinks a little a pond with a ring of cypress.
// A region says so with sodden (world.js calls drown once its land is laid):
//   lie      how high the floor lies above the water, in metres (below 0: a swamp that is flooded)
//   fill     how much shallower its open water is made, in metres: a lake there is waded through
//   uneven   how much that differs from place to place
//   hump     how high the hummocks stand out of it, and at: from where to where in their noise (higher: fewer)
//   island   where the woods stand (woodAt): how much higher the tree islands lie, and how much lower the ponds of
// cypress
// What the land had of deep water (its lakes, its rivers) stays as it was.
import {GRID, HALF, MAP, SEA, fbm, lerp, smooth, standAt, woodAt} from './world.js';

export function drown(W) {
  const how = W.biomeDef.sodden;
  if (!how) return;
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * MAP - HALF,
        z = (j / (GRID - 1)) * MAP - HALF,
        at = j * GRID + i,
        height = Math.min(W.h[at] - SEA + (how.fill || 0), Math.max(W.h[at] - SEA, -0.5)),
        land = smooth(-1.3, 0.35, height);
      let floor = how.lie + how.uneven * 2 * (fbm(x * 0.05 + W.nz * 1.3, z * 0.05 + W.nx * 1.9, 2) - 0.5);
      if (how.hump) floor += how.hump * smooth(...how.at, fbm(x * 0.031 + W.nx * 2.7, z * 0.031 + W.nz * 1.1, 3));
      if (how.island) {
        const wood = smooth(W.biomeDef.woodAt - 0.02, W.biomeDef.woodAt + 0.09, woodAt(W, x, z)),
          dry = smooth(0.44, 0.52, standAt(W, x, z));
        floor += wood * lerp(-how.island[1], how.island[0], dry);
      }
      W.h[at] = SEA + lerp(height, floor, land);
    }
  if (W.out.dx === 0 && W.out.dz === 0) W.out.base = SEA + how.lie;
}
