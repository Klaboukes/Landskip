// THE LIGHT IN THE WATER of a world under water: the light that dances on the surface, seen from below, and the pools of
// sun that lie on what grows under it (pools in brush.js). Until 2026-12-23 shafts of sun stood in the water between the
// two: soft beams of added light, with no brush in them, and to the owner they did not belong in this picture. So the
// light is not painted in the water but on what it falls on: where a kelp, a fish or the floor stands in the sun it is
// bright and warm, and beside it in the shade of the canopy.
// The marks on the surface are strokes of thick pale paint, laid once in a tile that repeats round the eye and moved by
// the brush (BEAM in brush.js). None fades: each grows broad and thin again over many seconds, as a wave's back does.
// They are the world's own light: a grey day has hardly any, a night the moon's.
import {clamp, lerp, mkRng} from '../world/world.js';
import {layer, put, strokeMat, strokeMesh, uniforms} from './brush.js';

/* how many, the tile they lie in, from how near to how far they are seen, and how wide and long they are */
const MARKS = {n: 3400, tile: 260, near: 30, far: 125, wide: [0.35, 1.15], long: [2.5, 9]};
/* under each kind of sky (seaSky in paint.js): how broad the marks grow, and how far sun and shade stand apart */
const STRONG = {fair: [1, 1], low: [0.85, 0.9], grey: [0.35, 0.25], night: [0.7, 0.5]};

/* hang: how paint.js puts a mesh in the picture */
export function makeBeams(COMMON, hang) {
  const strokes = layer(MARKS.n),
    R = mkRng(17);
  for (let i = 0; i < MARKS.n; i++) {
    const at = put(
      strokes, (R() - 0.5) * MARKS.tile, (R() - 0.5) * MARKS.tile, lerp(...MARKS.long, R()), 0, 0, 0, 0, 0, 0,
      lerp(...MARKS.wide, R() * R()), [0, 0, 0], [0, 0, 0], 1, 0, lerp(0.35, 0.75, R()), 1, R()
    );
    strokes.a.set([(R() - 0.5) * 0.7, (R() - 0.5) * 0.3], at + 4); /* nearly level on the picture, as the sky's are */
    strokes.a.set([MARKS.tile, MARKS.near, MARKS.far], at + 8);
    strokes.a.set([0, -1, 0], at + 20); /* it lies on the surface */
  }
  const mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['BEAM'], {blend: true, minPx: 2}), 6), 1.5);
  mesh.sync();
  mesh.visible = false;
  /* the light of the world on the easel. W: the world; look: its light (setLight); surface: how high that lies;
     wet: this is the light under the water (in a sea of a world of the land that is one of two: setLights) */
  return function light(W, look, kind, surface, wet) {
    mesh.visible = !!W.under || !!(W.reef && W.reef.sea.roof);
    const [broad, apart] = STRONG[kind] || STRONG.fair;
    /* pools (in nature.js): how much of the sun a canopy keeps from what is under it */
    uniforms.uPools.value.set(W.under ? (W.biomeDef.pools || 0) * apart : 0, surface);
    if (!mesh.visible) return;
    if (!wet) {
      uniforms.uBeam.value.set(surface, 0);
      return;
    }
    const window = look.sky[4],
      sun = look.sun,
      colour = window.map((v, i) => v + 0.3 * sun[i] * clamp(v * 1.6, 0, 1.2));
    uniforms.uBeam.value.set(surface, broad);
    uniforms.uBeamC.value.set(...colour);
  };
}
