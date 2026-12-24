// THE SOCKEYE in the shallows (world/salmonrun.js says where they lie): red fish with green heads, a stroke for the body,
// one for the head, one for the tail. They hold their place against the stream, each drifting a little up and back in it,
// their tails beating slowly. They are painted before the sheet of the water, so that it lies over them; a back that is
// out of the water stands before it.
import {SEA, clamp, mix3, smooth, times} from '../world/world.js';
import {put, more, layer, strokeMesh, strokeMat} from '../paint/brush.js';
import {W, lit, cam, hang, COMMON, UNDER_THE_SEA, startTime} from '../paint/paint.js';

const RED = [0.66, 0.06, 0.035],
  DARK = [0.36, 0.035, 0.03],
  HEAD = [0.12, 0.2, 0.09],
  FAR = 130,
  UP = [0, 1, 0];
const strokes = layer(64),
  mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['WORLD']), 6), UNDER_THE_SEA);
mesh.visible = false;

export function sockeye(time) {
  const shoals = W && W.salmon;
  if (!(mesh.visible = !!shoals)) return;
  strokes.n = 0;
  const opacity = smooth(8, 13, time - startTime);
  if (opacity > 0)
    for (const shoal of shoals) {
      const away = Math.hypot(shoal.x - cam.x, shoal.z - cam.z);
      if (away > FAR + 12) continue;
      const red = lit(RED, UP, 1, SEA),
        dark = lit(DARK, UP, 1, SEA),
        head = lit(HEAD, UP, 1, SEA),
        aheadX = Math.cos(shoal.way),
        aheadZ = Math.sin(shoal.way);
      for (const fish of shoal.fish) swim(fish, time, aheadX, aheadZ, red, dark, head, opacity * (1 - smooth(FAR - 30, FAR, away)));
    }
  mesh.sync();
}
function swim(fish, time, aheadX, aheadZ, red, dark, head, opacity) {
  if (opacity <= 0.01) return;
  const own = fish.own * 97,
    long = fish.size,
    drift = 0.32 * Math.sin(time * 0.19 + own) + 0.16 * Math.sin(time * 0.43 + own * 1.7),
    aside = 0.12 * Math.sin(time * 0.27 + own * 2.3),
    beat = Math.sin(time * (7 + 3 * fish.own) + own * 3.1) * 0.075 * long,
    x = fish.x + aheadX * drift - aheadZ * aside,
    z = fish.z + aheadZ * drift + aheadX * aside,
    y = SEA + fish.y,
    colour = mix3(red, dark, clamp(fish.own * 1.3 - 0.4, 0, 0.8)),
    at = (along, across, up = 0) => [x + aheadX * along * long - aheadZ * across, y + up * long, z + aheadZ * along * long + aheadX * across],
    lay = (a, b, c, width, c1, c2, shape, lift) =>
      more(strokes, put(strokes, ...at(...a), ...at(...b), ...at(...c), width * long, c1, c2, shape, 0, 0.3, opacity, fish.own + lift), 0, 0, 0, 0);
  /* the tail first, then the deep humped body, and the green head over it */
  lay([-0.36, beat * 0.5, 0.01], [-0.48, beat, 0.01], [-0.62, beat * 1.5, 0.01], 0.17, times(dark, 0.8), times(dark, 0.7), 0, 0.1);
  lay([-0.5, beat * 0.9], [0.08, 0, 0.02], [0.46, 0], 0.19, times(colour, 0.92), colour, 2, 0.2);
  lay([0.2, 0, 0.035], [0.36, 0, 0.035], [0.54, 0, 0.02], 0.17, head, head, 2, 0.3);
}
