// The project's own brush laid flat on a clear ground: no eye, no air, no light of a world. For what is painted once and
// kept as a picture: the logo (logo.html), the icons and the wash of the panels (icons.html).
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

/* the brush's own paint (its fragment shader). What that takes in has to be given here too: the list is the one of VS in
   brush.js */
const flatMaterial = () => {
  const material = strokeMat(commonGLSL(1000, 2), ['WORLD'], {blend: true, depthTest: false});
  material.vertexShader = `in vec4 a0; in vec4 a1; in vec4 a2; in vec4 a3; in vec4 a4; in vec4 a5;
uniform vec2 uRes;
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
  p += vec2(-g.y, g.x) * position.y * w * .5;
  gl_Position = vec4(p / 50. - 1., 0., 1.);
  vUV = vec2(position.y, t); vPf = 1.; vC1 = a3.rgb; vC2 = a4.rgb; vOld = vec3(0.);
  vPx = w * uRes.y / 100.; vY = 1e3;
  vP = vec4(len / w, a1.w, 2., 0.); vQ = vec4(a3.w, a4.w, a5.w, 0.);
}`;
  return material;
};

/* one picture of these strokes, the later over the earlier, as a canvas of its own */
export function paintFlat(strokes, size) {
  const laid = layer(strokes.length);
  for (const stroke of strokes) stroke(laid);
  const renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, preserveDrawingBuffer: true});
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0, 0);
  renderer.setSize(size, size);
  uniforms.uRes.value.set(size, size);
  uniforms.uRelief.value = 8;
  uniforms.uMirror.value = 1;
  const scene = new THREE.Scene();
  scene.add(strokeMesh(laid, flatMaterial(), 48));
  renderer.render(scene, new THREE.Camera());
  return renderer.domElement;
}
