// THE CLOUD OF A SHOWER AND THE RAIN UNDER IT, as strokes that are laid once, about the middle of the shower, and carried
// over the land by the brush (rainfall.js); and the shower as it is from frame to frame. What stands behind the rain is
// veiled by it: the land and all on it as the haze veils it (hazeOf in brush.js), the sky by a dome of its own here. All
// of it is there from the moment its world opens, unseen, so that no frame has anything to make when it begins.
import * as THREE from 'three';
import {TAU, SEA, lerp, mkRng, smooth} from '../world/world.js';
import {FRONT} from '../world/wind.js';
import {NEAR, UNFIT, showerAt} from '../world/shower.js';
import {inTime} from '../animals/timely.js';
import {STROKE_SIZE, layer, plainMat, put, showery, strokeMat, strokeMesh, uniforms} from './brush.js';
import {COMMON, hang} from './paint.js';

/* how many strokes: the foot of the cloud, its side, the rain. dries: seconds until most of the wet is gone; gust: how
   hard it blows before it, beside the strongest gust of a hard wind (1) */
const FOOT = 150,
  SIDE = 300,
  RAIN = 46,
  DRIES = 110,
  GUST = 1;

/* the shower of the world on the easel as it is now, for the sound as well: x, z, rain (0 to 1), radius. off: for
   measuring the same view without it */
export const shower = {rain: 0, x: 0, z: 0, radius: 1, off: false};
let course = null,
  meshes = null,
  strokes = null;

function paintCloud(own) {
  const R = mkRng(own * 1e6 + 5),
    [cloud, rain] = strokes,
    lay = (to, x, y, z, width, long, tilt, bow, kind, tone, light, shape, dry, opacity) => {
      const at = put(to, x, y, z, 0, 0, 0, 0, 0, 0, width, [tone, light, 0], [0, 0, 0], shape, 0, dry, opacity, R());
      to.a.set([long, tilt, bow], at + 4);
      to.a.set([kind, 0, 0], at + 8);
    };
  cloud.n = rain.n = 0;
  /* its heads: three or four domes, so that its top is no single heap */
  const heads = Array.from({length: 4}, (_, i) => {
    const angle = own * TAU + (i * TAU) / 4 + R();
    return [Math.cos(angle) * 0.75, Math.sin(angle) * 0.75, lerp(0.7, 1.25, R())];
  });
  const top = (x, z) =>
    Math.max(
      ...heads.map(([hx, hz, high]) => high * Math.sqrt(Math.max(0, 1 - ((x - hx) ** 2 + (z - hz) ** 2) / 1.35)))
    );
  /* the side first, from its rim up over the heads, then the foot over it: seen from below and beside, the foot stands
     before what is behind it */
  const side = [];
  for (let i = 0; i < SIDE * 3 && side.length < SIDE; i++) {
    const angle = R() * TAU,
      out = Math.sqrt(lerp(0.2, 1, R())) * 1.75,
      x = Math.cos(angle) * out,
      z = Math.sin(angle) * out,
      high = top(x, z);
    if (high < 0.12) continue;
    side.push([x, 1 + high * Math.pow(R(), 0.8), z, high]);
  }
  side.sort((a, b) => a[1] - b[1]);
  for (const [x, y, z, high] of side) {
    const up = (y - 1) / high;
    lay(
      cloud, x, y, z, lerp(0.2, 0.36, R()), lerp(0.5, 0.95, R()) * lerp(1.1, 0.8, up), (R() - 0.5) * 0.7,
      lerp(0, 0.16, R()), 1, lerp(0.92, 1.08, R()), smooth(0.05, 1, up) * lerp(0.7, 1.1, R()), 0, lerp(0.25, 0.5, R()),
      lerp(0.7, 0.95, R())
    );
  }
  for (let i = 0; i < FOOT; i++) {
    const angle = R() * TAU,
      out = Math.sqrt(R()) * 1.7;
    lay(
      cloud, Math.cos(angle) * out, 1 + R() * 0.1, Math.sin(angle) * out, lerp(0.13, 0.24, R()), lerp(0.6, 1.2, R()),
      (R() - 0.5) * 0.16, (R() - 0.5) * 0.08, 0, lerp(0.88, 1.06, R()), 0.1 * R(), 0, lerp(0.25, 0.5, R()),
      lerp(0.7, 0.95, R())
    );
  }
  /* the rain: half of it soft glazes, half with the marks of the bristles, which end under the ground. None runs dry:
     paint that broke off along the bristles blinked as the rain went on (some 60 pixels of 0.92 million a frame) */
  for (let i = 0; i < RAIN; i++) {
    const angle = R() * TAU,
      out = Math.sqrt(R()) * 0.85,
      soft = i % 2 > 0,
      opacity = soft ? lerp(0.22, 0.42, R()) : lerp(0.12, 0.26, R());
    lay(
      rain, Math.cos(angle) * out, lerp(0, 0.12, R()), Math.sin(angle) * out, lerp(0.16, 0.36, R()), 1, 0,
      (R() - 0.5) * 0.12, 2, lerp(0.78, 1.2, R()), 0, soft ? 4 : 2, 0, opacity
    );
    if (!soft) rain.a[(rain.n - 1) * STROKE_SIZE + 9] = 0.22;
  }
}

function build() {
  strokes = [layer(FOOT + SIDE), layer(RAIN)];
  const dome = paint => new THREE.Mesh(
    new THREE.SphereGeometry(6000, 24, 12),
    plainMat(
      COMMON,
      `
out vec3 vD;
void main() {
  vD = position;
  gl_Position = uShower.w > 0. ? projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.)
      : vec4(2., 2., 2., 1.);
}
`,
      `
in vec3 vD;
void main() {
  vec3 d = normalize(vD);
  d.y *= uMirror;
  float flat1 = max(length(d.xz), 1e-3);
  vec2 way = d.xz / flat1;
  ${paint}
}
`,
      {
        depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor
      }
    )
  );
  /* what stands behind the rain, veiled; and the foot of the cloud as one dark tone, under its strokes */
  const rain = dome(`
  float ahead,
    veil = 1. - exp(-rainOn(way, 1e5, d.y / flat1, ahead));
  if (veil < .002) discard;
  oCol = vec4(rainCol(way, ahead) * veil, veil);`),
    foot = dome(`
  if (d.y < .02) discard;
  float far = max(uShowers.x - cameraPosition.y + uSea, 1.) * flat1 / d.y;
  vec2 q = inShower(cameraPosition.xz + way * far);
  float cover = uShower.w * .9 * smoothstep(1.7, 1.25, length(q) + (ragged(q) - .5) * .5);
  if (cover < .002) discard;
  float air = .92 * (1. - exp(-far * uHaze * .3));
  oCol = vec4(mix(footCol(way), airCol(vec3(way.x, .03, way.y)), air) * cover, cover);`);
  const curtain = depthTest => strokeMat(COMMON, ['CURTAIN'], {blend: true, depthTest, minPx: 3});
  /* the cloud over the sky and the far ranges and under the land; the rain before all that stands behind it */
  meshes = [
    hang(strokeMesh(strokes[0], curtain(false), 6), 2.5), hang(strokeMesh(strokes[1], curtain(true), 8), 8.55),
    hang(foot, 2.4), hang(rain, 2.6)
  ];
}

/* a new world on the easel */
export function openShower(W) {
  course = W.shower || null;
  shower.rain = 0;
  FRONT.gust = 0;
  if (course && !meshes) build();
  showery(!!course);
  if (meshes) for (const mesh of meshes) mesh.visible = !!course;
  if (!course) return;
  shower.radius = course.radius;
  paintCloud(course.own);
  meshes[0].sync();
  meshes[1].sync();
}

/* does the one come that is nearest at that second: in a day that passes, not by night or in weather that has no room for
   it. Asked for the moments it comes up, goes over and goes off */
export const comesBy = turn =>
  inTime(Math.max(0, turn + course.from), turn, UNFIT) && inTime(turn, turn + course.to * 0.6, UNFIT);
/* is it about to come before the eye, or there (due in main.js) */
export function nears(time) {
  if (!course) return false;
  const next = course.at + Math.max(0, Math.ceil((time - course.at - NEAR.after) / course.period)) * course.period;
  return next - time < NEAR.before && comesBy(next);
}

/* every frame; time: seconds since the world opened */
export function moveShower(time) {
  if (!course) return;
  showerAt(course, time, shower);
  if (shower.off || !comesBy(shower.turn)) shower.rain = 0;
  /* one that is there as the world opens is painted on with it */
  shower.rain *= smooth(3, 12, time);
  const {x, z, radius, rain, since} = shower;
  uniforms.uShower.value.set(x, z, radius, rain);
  uniforms.uShowers.value.set(course.base, DRIES * Math.hypot(course.vx, course.vz), rain, GUST * rain);
  uniforms.uFolds.value = course.own + since * 0.0011;
  Object.assign(FRONT, {x, z, radius, gust: GUST * rain});
}
