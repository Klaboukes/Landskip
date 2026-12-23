// THE LIGHT IN THE WATER of a world under water: shafts of sun that slant down from the surface, and the light that
// dances on the surface itself, seen from below. Without them the upper half of every picture down there was one flat
// colour (the owner, 2026-12-23: the kelp forest is dull). Both are long soft strokes laid once in a tile that repeats
// round the eye, and moved and lit by the brush (BEAM in brush.js). They are the world's own light: a grey day has
// hardly any, a night the moon's. A shaft is paint that swells and fades over many seconds; it never blinks.
import {clamp, lerp, mkRng} from '../world/world.js';
import {STROKE_SIZE, layer, put, strokeMat, strokeMesh, uniforms} from './brush.js';

/* how many of each, the tile they stand in, and from how near to how far they are seen */
const SHAFTS = {n: 96, tile: 160, near: 17, far: 78, wide: [1.2, 5], down: [20, 42], sheaf: 4, apart: 13},
  MARKS = {n: 1100, tile: 260, near: 26, far: 128, wide: [0.7, 2], long: [5, 15]};
/* how strong a shaft and a mark are under each kind of sky (seaSky in paint.js) */
const STRONG = {fair: [0.42, 0.8], low: [0.42, 0.6], grey: [0.08, 0.5], night: [0.36, 0.5]};

/* hang: how paint.js puts a mesh in the picture */
export function makeBeams(COMMON, hang) {
  const strokes = layer(SHAFTS.n + MARKS.n),
    R = mkRng(17),
    lay = (sort, kind, long, width, shape, opacity) => {
      const at = put(
        strokes, (R() - 0.5) * sort.tile, (R() - 0.5) * sort.tile, lerp(...long, R()), 0, 0, 0, 0, 0, 0,
        lerp(...width, R()), [kind, 0, 0], [0, 0, 0], shape, 0, 0, lerp(...opacity, R()), R()
      );
      strokes.a.set([0, (R() - 0.5) * 0.3, R()], at + 4);
      strokes.a.set([sort.tile, sort.near, sort.far], at + 8);
      return at;
    };
  /* the shafts stand in sheaves, narrow ones beside wide ones: one alone is a searchlight */
  let first = 0;
  for (let i = 0; i < SHAFTS.n; i++) {
    const at = lay(SHAFTS, 0, SHAFTS.down, SHAFTS.wide, 4, [0.3, 1]);
    if (i % SHAFTS.sheaf === 0) first = at;
    else for (let k = 0; k < 2; k++) strokes.a[at + k] = strokes.a[first + k] + (R() - 0.5) * SHAFTS.apart;
  }
  for (let i = 0; i < MARKS.n; i++) lay(MARKS, 1, MARKS.long, MARKS.wide, 4, [0.35, 1]);
  const mesh = hang(strokeMesh(strokes, strokeMat(COMMON, ['BEAM'], {add: true, minPx: 2}), 6), 8.4);
  mesh.sync();
  mesh.visible = false;
  let laidFor = null;
  /* the light of the world on the easel. W: the world; look: its light (setLight); surface: how high that lies;
     wet: this is the light under the water (in a sea of a world of the land that is one of two: setLights) */
  return function light(W, look, kind, surface, wet) {
    mesh.visible = !!W.under || !!(W.reef && W.reef.sea.roof);
    if (!mesh.visible) return;
    if (!wet) {
      uniforms.uBeam.value.set(surface, 0, 0, 0);
      return;
    }
    const [shaft, mark] = STRONG[kind] || STRONG.fair,
      /* how much light there is: with none at all (the black light of the check) there are none */
      window = look.sky[4],
      sun = look.sun,
      colour = window.map((v, i) => 0.5 * v + 0.42 * sun[i] * clamp(v * 1.6, 0, 1.2));
    /* the marks lie along the crests of the swell */
    if (laidFor !== W) {
      const across = Math.atan2(W.swell.x, -W.swell.z);
      for (let i = SHAFTS.n; i < strokes.n; i++)
        strokes.a[i * STROKE_SIZE + 4] = across + 0.6 * (((i * 0.6180339887) % 1) * 2 - 1);
      mesh.sync();
      laidFor = W;
    }
    uniforms.uBeam.value.set(surface, shaft, mark, 0);
    uniforms.uBeamC.value.set(...colour);
  };
}
