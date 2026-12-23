// The project's own brush laid flat on a clear ground: no eye, no air, no light of a world. For what is painted once and
// kept as a picture: the logo (logo.html), the icons and the wash of the panels (icons.html), the letters (letters.html)
// and what is laid while a world is made (ground.html).
import * as THREE from 'three';
import {STROKE_SIZE, layer, put, lie, uniforms, commonGLSL, strokeMesh, strokeMat} from '../src/paint/brush.js';

const hex = text => [1, 3, 5].map(i => parseInt(text.slice(i, i + 2), 16) / 255);

/* On a canvas of 100 x 100, y up. line: start, middle, end, width, two pigments, dryness, seed. round: a stroke that goes
   round: its middle, how far out the brush goes, from and to which angle, width, two pigments, seed. Its bristles run
   round with it, so that its paint has a body of its own */
export const line = (x0, y0, xm, ym, x1, y1, width, [c1, c2], dry, seed) => laid =>
  put(laid, x0, y0, 0, xm, ym, 0, x1, y1, 0, width, hex(c1), hex(c2), 0, 0, dry, 1, seed);
export const round = (x, y, radius, from, to, width, [c1, c2], seed) => laid => {
  put(laid, x, y, 0, x, y, 0, x, y, 0, width, hex(c1), hex(c2), 0, 0, 0, 1, seed);
  lie(laid, (laid.n - 1) * STROKE_SIZE, [radius, from, to]);
};

/* a stroke that goes through any number of points, for a letter: [[x, y], ..], width, how hard the brush is pressed at
   its start, its middle and its end (1: the whole width), two pigments, dryness, seed; dab: a touch, not a stroke */
const PIECES = 48;
export const path = (points, width, pressed, [c1, c2], dry, seed, dab = false) => laid => {
  const at = i => points[Math.max(0, Math.min(points.length - 1, i))],
    fine = [];
  /* through the points in one smooth line (Catmull-Rom), then in steps of one length */
  for (let i = 0; i < points.length - 1; i++)
    for (let k = 0; k < 40; k++) {
      const t = k / 40,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      fine.push([0, 1].map(j => b[j] + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]
        + t * (3 * (b[j] - c[j]) + d[j] - a[j])))));
    }
  fine.push(at(points.length - 1));
  const gone = [0];
  for (let i = 1; i < fine.length; i++)
    gone.push(gone[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
  const length = gone[gone.length - 1],
    course = [];
  for (let k = 0, i = 0; k <= PIECES; k++) {
    const far = (k / PIECES) * length;
    while (i < fine.length - 2 && gone[i + 1] < far) i++;
    const t = (far - gone[i]) / Math.max(gone[i + 1] - gone[i], 1e-6),
      v = k / PIECES,
      [first, middle, last] = pressed,
      end = v < 0.5 ? first : last,
      press = end + (middle - end) * Math.sin(v * Math.PI);
    course.push(...[0, 1].map(j => fine[i][j] + (fine[i + 1][j] - fine[i][j]) * t), press, 0);
  }
  const courses = (laid.courses = laid.courses || []);
  courses.push(course);
  put(laid, ...course.slice(0, 2), 0, 0, 0, 0, 0, 0, 0, width, hex(c1), hex(c2), dab ? 3 : 0, 0, dry, 1, seed);
  lie(laid, (laid.n - 1) * STROKE_SIZE, [-courses.length, length, 0]);
};

/* the brush's own paint (its fragment shader). What that takes in has to be given here too: the list is the one of VS in
   brush.js */
const flatMaterial = tails => {
  const material = strokeMat(commonGLSL(1000, 2), tails ? ['WORLD', 'TAIL'] : ['WORLD'], {
    blend: true, depthTest: false, uniforms: {tCourse: {value: null}}
  });
  material.vertexShader = `in vec4 a0; in vec4 a1; in vec4 a2; in vec4 a3; in vec4 a4; in vec4 a5;
uniform vec2 uRes;
uniform sampler2D tCourse;
out vec2 vUV; flat out vec3 vC1; flat out vec3 vC2; flat out vec3 vOld; flat out vec4 vP; flat out vec4 vQ;
flat out float vPx; out float vY; out float vPf;
void main() {
  vec2 A = a0.xy, C = a1.xy, B = a2.xy;
  float w = a0.w, t = position.x, s = 1. - t;
  vec2 p = A * s * s + C * 2. * s * t + B * t * t, g = normalize(mix(C - A, B - C, t) + 1e-5);
  float len = (length(C - A) + length(B - C) + length(B - A)) * .5;
  if (a5.x > 0.) {   /* the stroke that goes round */
    float q = mix(a5.y, a5.z, t);
    vec2 d = vec2(cos(q), sin(q));
    p = A + d * a5.x;
    g = vec2(d.y, -d.x);
    len = a5.x * abs(a5.z - a5.y);
  }
  if (a5.x < 0.) {   /* the stroke through many points: its place, and how hard the brush is pressed there */
    int k = int(t * ${PIECES}. + .5), row = int(-a5.x - .5);
    vec4 here = texelFetch(tCourse, ivec2(k, row), 0);
    p = here.xy;
    g = normalize(texelFetch(tCourse, ivec2(min(k + 1, ${PIECES}), row), 0).xy
        - texelFetch(tCourse, ivec2(max(k - 1, 0), row), 0).xy + 1e-5);
    len = a5.y;
    w *= here.z;
  }
  p += vec2(-g.y, g.x) * position.y * w * .5;
  gl_Position = vec4(p / 50. - 1., 0., 1.);
  vUV = vec2(position.y, t); vPf = 1.; vC1 = a3.rgb; vC2 = a4.rgb; vOld = vec3(0.);
  vPx = w * uRes.y / 100.; vY = 1e3;
  vP = vec4(len / w, a1.w, 2., 0.); vQ = vec4(a3.w, a4.w, a5.w, 0.);
}`;
  return material;
};

/* one picture of these strokes, the later over the earlier, as a canvas of its own. All are painted on one easel: a
   browser gives a page some sixteen at most, and an alphabet is more. tails: a straight stroke runs dry at its end,
   bristle by bristle; relief: how much body the paint has */
let renderer = null;
const paints = {};
export function paintFlat(strokes, size, {tails = false, relief = 8} = {}) {
  const laid = layer(strokes.length);
  for (const stroke of strokes) stroke(laid);
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, preserveDrawingBuffer: true});
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.setClearColor(0, 0);
  }
  const paint = (paints[tails] = paints[tails] || flatMaterial(tails));
  renderer.setPixelRatio(1);
  renderer.setSize(size, size);
  uniforms.uRes.value.set(size, size);
  uniforms.uRelief.value = relief;
  uniforms.uMirror.value = 1;
  const rows = laid.courses || [new Array((PIECES + 1) * 4).fill(0)],
    courses = new THREE.DataTexture(
      new Float32Array(rows.flat()), PIECES + 1, rows.length, THREE.RGBAFormat, THREE.FloatType
    );
  courses.needsUpdate = true;
  paint.uniforms.tCourse.value = courses;
  const scene = new THREE.Scene(),
    mesh = strokeMesh(laid, paint, PIECES);
  scene.add(mesh);
  renderer.render(scene, new THREE.Camera());
  const picture = document.createElement('canvas');
  picture.width = picture.height = size;
  picture.getContext('2d').drawImage(renderer.domElement, 0, 0);
  mesh.geometry.dispose();
  courses.dispose();
  return picture;
}
