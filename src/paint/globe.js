// THE EARTH IN STROKES: the globe one chooses a world from (atlas.js says when it shows, where on the page and what a
// click does). Painted with the brush of the picture (brush.js: its paint, not its light), some two thousand strokes
// that lie on a ball: the sea in long ones, the shallows, the land from its middle outward to its coasts (coasts.js),
// snow and mountains. They are painted on once and then stay: only the ball turns, so nothing on it can flicker. It
// is painted on the canvas of the picture, after the picture, or, where there is no world yet, on a ground of its
// own.
import * as THREE from 'three';
import {layer, put, lie, uniforms, commonGLSL, strokeMesh, strokeMat, GROUND, uGround} from './brush.js';
import {debug} from './paint.js';
import {LANDS, ISLES, LAKES, isLand} from '../world/coasts.js';
import {mkRng, clamp, lerp, smooth, TAU} from '../world/world.js';

const DEG = Math.PI / 180,
  paintOf = text => [1, 3, 5].map(i => (parseInt(text.slice(i, i + 2), 16) / 255) ** 2.2),
  mix = (a, b, t) => a.map((value, i) => lerp(value, b[i], t)),
  scaled = (a, k) => a.map(value => value * k);

/* a place on the ball: east is x, north y, and longitude 0 looks along z; and back again */
const onBall = (lat, lon) => [
  Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)
];
/* the place some degrees north and east of another, near enough for a stroke */
const beside = (lat, lon, north, east) => [
  clamp(lat + north, -89.5, 89.5), lon + east / Math.max(Math.cos(lat * DEG), 0.12)
];

/* THE COLOURS. The sea by how warm it is; the land by its latitude, and by what lies where: a patch is latitude,
   longitude, how far it reaches (degrees), its colour */
const PAINT = {
  deep: '#2f678c', sea: '#3f7f9f', warm: '#3f95aa', cold: '#6b9ab3', shallow: '#86bfc4', forest: '#4a7d4c',
  jungle: '#3b7350', taiga: '#456f59', meadow: '#77995a', steppe: '#a5a76c', savanna: '#b3a563', desert: '#dcbd80',
  pale: '#e6cf9f', tundra: '#8b9d8b', ice: '#f1f5f8', iceblue: '#cadde9', rock: '#8d8390', red: '#cd9468'
};
for (const key in PAINT) PAINT[key] = paintOf(PAINT[key]);
const PATCHES = [
  [23, -6, 13, 'desert'], [23, 8, 13, 'pale'], [22, 22, 13, 'desert'], [22, 32, 8, 'pale'], [22, 46, 13, 'desert'],
  [31, 56, 9, 'desert'], [40, 60, 8, 'pale'], [40, 82, 9, 'desert'], [42, 104, 10, 'desert'], [27, 71, 6, 'desert'],
  [48, 66, 13, 'steppe'], [47, 92, 9, 'steppe'], [47, 40, 9, 'steppe'], [39, 33, 6, 'steppe'], [40, -4, 5, 'steppe'],
  [13, -5, 7, 'savanna'], [12, 12, 7, 'savanna'], [11, 28, 8, 'savanna'], [6, 45, 8, 'desert'], [-3, 36, 8, 'savanna'],
  [-14, 26, 10, 'savanna'], [-23, 20, 9, 'desert'], [-28, 25, 7, 'savanna'], [17, 78, 9, 'savanna'],
  [32, 87, 10, 'rock'], [-24, 130, 13, 'red'], [-25, 141, 9, 'desert'], [-28, 120, 9, 'red'], [-18, 133, 9, 'savanna'],
  [34, -112, 9, 'desert'], [27, -105, 8, 'desert'], [42, -103, 9, 'steppe'], [50, -106, 7, 'steppe'], [42, -114, 7, 'steppe'],
  [-24, -69, 6, 'desert'], [-43, -69, 9, 'steppe'], [-10, -42, 9, 'savanna'], [-18, -52, 9, 'savanna'],
  [-34, -62, 8, 'meadow'], [-2, -62, 15, 'jungle'], [0, 20, 12, 'jungle'], [0, 113, 14, 'jungle'], [15, 101, 10, 'jungle']
];
const ofLatitude = lat => {
  const steps = [
    [-60, 'ice'], [-45, 'meadow'], [-30, 'meadow'], [-12, 'forest'], [8, 'jungle'], [24, 'forest'], [38, 'meadow'], [51, 'forest'],
    [60, 'taiga'], [67, 'taiga'], [72, 'tundra'], [78, 'iceblue'], [84, 'ice']
  ];
  let i = 0;
  while (i < steps.length - 2 && lat > steps[i + 1][0]) i++;
  const [from, a] = steps[i],
    [to, b] = steps[i + 1];
  return mix(PAINT[a], PAINT[b], clamp((lat - from) / (to - from), 0, 1));
};
/* Greenland, but not Iceland; and what lies nearest the poles */
const icy = (lat, lon) =>
  lat < -62 || lat > 79 || (lat > 60 && lon > -57 && lon < -24 && !(lat < 71 && lon > -26));
function landColour(lat, lon) {
  if (icy(lat, lon)) return PAINT.ice;
  let colour = ofLatitude(lat);
  for (const [atLat, atLon, reach, key] of PATCHES) {
    const far = Math.hypot(lat - atLat, (((lon - atLon + 540) % 360) - 180) * Math.cos(lat * DEG)) / reach;
    if (far < 1.25) colour = mix(colour, PAINT[key], smooth(1.25, 0.6, far));
  }
  return colour;
}
function seaColour(lat, share) {
  const warm = smooth(38, 8, Math.abs(lat)),
    cold = smooth(48, 72, Math.abs(lat));
  return mix(mix(mix(PAINT.deep, PAINT.sea, share), PAINT.warm, warm * (0.3 + 0.4 * share)), PAINT.cold, cold * 0.8);
}

/* THE STROKES. Each through three places, as wide as it is told in degrees; birth: the second it is put down in */
const strokes = layer(5200),
  R = mkRng(64),
  between = (a, b) => a + (b - a) * R();
function stroke([from, over, to], width, colour, {shape = 0, birth = 0, dry = 0.35, opacity = 1, turn = 0.09} = {}) {
  const [a, b, c] = [from, over, to].map(([lat, lon]) => onBall(lat, lon)),
    tone = 1 + (R() - 0.5) * 2 * turn;
  const second = mix(colour, [0.75, 0.78, 0.8], 0.07);
  put(
    strokes, ...a, ...b, ...c, width * DEG, scaled(colour, tone), scaled(second, tone * between(1.02, 1.16)),
    shape, birth, dry, opacity, R()
  );
}
/* places spread evenly over the ball */
const spread = count =>
  Array.from({length: count}, (_, i) => [
    Math.asin(1 - (2 * (i + 0.5)) / count) / DEG + between(-2, 2), ((i * 222.4922) % 360) - 180 + between(-2, 2)
  ]);
const shuffled = (list, dice = R) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(dice() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
/* a stroke through a place, that way (from east to north), half so long, a little bowed */
const through = (lat, lon, angle, half, bow = 0) => [
  beside(lat, lon, -Math.sin(angle) * half, -Math.cos(angle) * half),
  beside(lat, lon, Math.cos(angle) * bow, -Math.sin(angle) * bow),
  beside(lat, lon, Math.sin(angle) * half, Math.cos(angle) * half)
];
/* the lie of the coast at a place: how far it is (up to 7 degrees), and which way it runs; land: seen from the land */
function coastAt(lat, lon, land) {
  let far = 7,
    north = 0,
    east = 0;
  for (const reach of [1, 2, 3, 4.5, 6])
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU,
        [atLat, atLon] = beside(lat, lon, Math.sin(angle) * reach, Math.cos(angle) * reach);
      if (isLand(atLat, atLon) === land) continue;
      far = Math.min(far, reach);
      north += Math.sin(angle) / reach;
      east += Math.cos(angle) / reach;
    }
  return {far, angle: Math.atan2(east, -north)};
}
function paintBall() {
  /* the sea: long strokes along the way the winds and the great currents go, slanting to and fro */
  for (const [lat, lon] of shuffled(spread(330))) {
    const angle = 0.32 * Math.sin(lat * 0.09 + lon * 0.03) + between(-0.16, 0.16),
      half = between(8, 15);
    stroke(through(lat, lon, angle, half, between(-1.6, 1.6)), between(6, 10), seaColour(lat, R()), {
      birth: between(0.1, 1.1), dry: 0.3
    });
  }
  /* ice on the sea round the north pole */
  for (let i = 0; i < 26; i++) {
    const way = through(between(80, 89), between(-180, 180), between(0, TAU), between(3, 6));
    stroke(way, between(3, 5), mix(PAINT.iceblue, PAINT.ice, R()), {birth: between(1, 1.6), dry: 0.5});
  }
  /* the shallows: paler, along the coast */
  for (const [lat, lon] of shuffled(spread(5200))) {
    if (isLand(lat, lon) || Math.abs(lat) > 74) continue;
    const coast = coastAt(lat, lon, false);
    if (coast.far > 2 || R() < 0.45) continue;
    stroke(
      through(lat, lon, coast.angle, between(2.5, 4.5)), between(2, 3.2),
      mix(seaColour(lat, 0.8), PAINT.shallow, between(0.35, 0.75)),
      {birth: between(0.9, 1.6), dry: 0.55, opacity: 0.8}
    );
  }
  /* under the land near its coasts, where the strokes above leave gaps: small ones, close together */
  for (const [lat, lon] of shuffled(spread(6500))) {
    if (!isLand(lat, lon)) continue;
    const coast = coastAt(lat, lon, true);
    if (coast.far > (lat > 0 && icy(lat, lon) ? 7 : 4.5)) continue;
    stroke(through(lat, lon, coast.angle, between(0.9, 1.7)), between(1.5, 2.2), landColour(lat, lon), {
      birth: between(1.3, 1.9), dry: 0.2, turn: 0.1
    });
  }
  /* the land: broad in its middle, narrower toward the sea and along it; no stroke runs out over the water */
  for (const [lat, lon] of shuffled(spread(3400))) {
    if (!isLand(lat, lon)) continue;
    const coast = coastAt(lat, lon, true),
      inner = coast.far > 4;
    if (inner && R() < 0.2) continue;
    const swirl = 0.7 * Math.sin(lat * 0.07 + 1.3) + 0.6 * Math.sin(lon * 0.06),
      angle = inner ? swirl + between(-0.3, 0.3) : coast.angle,
      onLand = way => isLand(...beside(lat, lon, Math.sin(angle) * way, Math.cos(angle) * way)),
      width = inner ? between(4.4, 6.4) : clamp(coast.far * 1.7, 1.8, 4),
      reach = sign => {
        let half = 0;
        const most = width * between(1.1, 1.8);
        while (half < most && onLand(sign * (half + 0.9))) half += 0.5;
        return Math.max(half, 0.6);
      },
      ahead = reach(1),
      behind = reach(-1),
      middle = (ahead - behind) / 2,
      [midLat, midLon] = beside(lat, lon, Math.sin(angle) * middle, Math.cos(angle) * middle);
    const way = through(midLat, midLon, angle, (ahead + behind) / 2, inner ? between(-0.8, 0.8) : 0);
    stroke(way, width, landColour(midLat, midLon), {birth: between(1.4, 2.4), dry: 0.25, turn: 0.11});
  }
  /* the coasts: a narrower stroke that goes along every outline, just inside it */
  for (const outline of LANDS) {
    const narrow = areaOf(outline) < NARROW;
    if (narrow) fillNarrow(outline);
    paintCoast(outline, narrow ? 0.5 : 1);
  }
  /* the lakes that are narrower than the map's squares */
  for (const [latA, lonA, lat, lon, latB, lonB, wide] of LAKES)
    stroke([[latA, lonA], [lat, lon], [latB, lonB]], wide, mix(seaColour(lat, 0.5), PAINT.shallow, 0.15), {
      shape: 2, birth: between(2.4, 2.9), dry: 0.15, turn: 0.05
    });
  /* and the mountains, a few dark strokes with a light one on them */
  for (const [lat, lon, angle] of [
    [50, -117, -1], [43, -110, -1.15], [36, -106, -1.4], [57, -126, -0.8], [62, -146, -0.2], [2, -77, 1.1], [-10, -76, -1], [-19, -68, -1],
    [-30, -70, 1.55], [-41, -71, 1.55], [46.4, 9.5, 0.2], [42.6, 1, -0.1], [31, 80, -0.5], [28.5, 88, -0.1], [36, 76, -0.5], [42.6, 44, -0.3],
    [62, 60, 1.5], [54, 60, 1.5], [46, 90, -0.5], [63, 13, 1], [10, 38.5, 1.2], [-29, 29, 0.9], [-33, 149, 1.2], [-5.5, 142, -0.4], [36.5, 137.5, 0.7]
  ]) {
    const half = between(2.4, 3.6);
    stroke(through(lat, lon, angle, half, 0.4), 2.1, mix(PAINT.rock, landColour(lat, lon), 0.25), {
      shape: 2, birth: between(2.2, 2.8), dry: 0.5
    });
    stroke(through(lat + 0.5, lon - 0.4, angle, half * 0.75, 0.4), 1.1, mix(PAINT.ice, PAINT.rock, 0.3), {
      shape: 1, birth: between(2.5, 3), dry: 0.7
    });
  }
  for (let i = 0; i < ISLES.length; i += 3) {
    const [lon, lat, across] = ISLES.slice(i, i + 3);
    stroke(through(lat, lon, between(-0.8, 0.8), across * 0.75), across * 0.95, landColour(lat, lon), {
      shape: 2, birth: between(1.8, 2.5), dry: 0.2
    });
  }
}
/* A NARROW LAND (Great Britain, Japan, New Zealand) would be three of the broad strokes and no shape: it is filled with
   small ones, and its coast is painted half as wide. areaOf: in square degrees */
const NARROW = 90;
function areaOf(outline) {
  let sum = 0,
    lat = 0;
  for (let i = 0; i < outline.length; i += 2) {
    const j = (i + 2) % outline.length;
    sum += outline[i] * outline[j + 1] - outline[j] * outline[i + 1];
    lat += outline[i + 1] / (outline.length / 2);
  }
  return (Math.abs(sum) / 2) * Math.cos(lat * DEG);
}
function fillNarrow(outline) {
  const lons = outline.filter((_, i) => i % 2 === 0),
    lats = outline.filter((_, i) => i % 2),
    step = 1.15;
  for (let lat = Math.min(...lats); lat < Math.max(...lats); lat += step)
    for (let lon = Math.min(...lons); lon < Math.max(...lons); lon += step / Math.cos(lat * DEG)) {
      const at = beside(lat, lon, between(-0.35, 0.35), between(-0.35, 0.35));
      if (!isLand(...at)) continue;
      const {angle} = coastAt(...at, true);
      stroke(through(...at, angle, between(0.7, 1.15)), between(0.95, 1.4), landColour(...at), {
        birth: between(1.7, 2.4), dry: 0.2, turn: 0.13
      });
    }
}
function paintCoast(outline, scale = 1) {
  const points = [];
  for (let i = 0; i < outline.length; i += 2) {
    const j = (i + 2) % outline.length,
      [lonA, latA, lonB, latB] = [outline[i], outline[i + 1], outline[j], outline[j + 1]],
      steps = Math.max(1, Math.round(Math.hypot((lonB - lonA) * Math.cos(latA * DEG), latB - latA) / (1.4 * scale)));
    if (latA < -84 || latB < -84) continue;
    for (let k = 0; k < steps; k++) points.push([lerp(latA, latB, k / steps), lerp(lonA, lonB, k / steps)]);
  }
  /* inward: to the side of the outline where the land is */
  const inside = points.map(([lat, lon], i) => {
    const before = points[(i + points.length - 1) % points.length],
      after = points[(i + 1) % points.length],
      north = after[0] - before[0],
      east = (after[1] - before[1]) * Math.cos(lat * DEG),
      len = Math.hypot(north, east) || 1,
      [a, b] = [0.75 * scale, -0.75 * scale].map(way => beside(lat, lon, (east / len) * way, (-north / len) * way));
    return isLand(...a) ? a : isLand(...b) ? b : [lat, lon];
  });
  const SPAN = 4;
  for (let i = 0; i < inside.length; i += 3) {
    const at = k => inside[(i + k) % inside.length],
      [from, over, to] = [at(0), at(SPAN / 2), at(SPAN)];
    if (Math.abs(from[1] - to[1]) > 60) continue;
    stroke([from, over, to], between(1.5, 2.1) * scale, landColour(...over), {
      birth: between(2, 2.7), dry: 0.15, turn: 0.12
    });
  }
}
paintBall();

/* THE BRUSH ON A BALL. A stroke's three places are turned with the ball (uTurn) and it is laid on its skin, so that
   it is foreshortened toward the rim and goes round it; seen straight on, without a vanishing point. What lies flat
   on the picture instead (a5.x: the marks, the rim, the ground) has its places in half-heights of what is painted.
   The light comes from the upper left, as on all the paint here, and stays there while the ball turns */
/* its own and not the world's (LIGHT in paint.js): like the panels the globe is laid over the picture, and as easy to
   read in a world at night */
const LIGHT = [-0.46, 0.5, 0.73];
const own = {
  uTime: {value: 0}, uRes: {value: new THREE.Vector2(1, 1)},
  uMirror: {value: 1}, uUnder: {value: 0}, uTop: {value: 1e9},
  uSea: {value: -1e9}, uRelief: {value: 2.4}, uGlint: {value: new THREE.Vector3(0.05, 0.05, 0.05)},
  uTurn: {value: new THREE.Matrix3()}, uZoom: {value: 1}
};
const material = strokeMat(commonGLSL(1000, 2), ['WORLD'], {blend: true, depthTest: false, uniforms: own, apart: true});
material.vertexShader = /* glsl */ `
in vec4 a0;
in vec4 a1;
in vec4 a2;
in vec4 a3;
in vec4 a4;
in vec4 a5;
uniform float uTime, uZoom;
uniform vec2 uRes;
uniform mat3 uTurn;
/* the same list as in brush.js: what its fragment shader takes in */
out vec2 vUV;
flat out vec3 vC1;
flat out vec3 vC2;
flat out vec3 vOld;
flat out vec4 vP;
flat out vec4 vQ;
flat out float vPx;
out float vY;
out float vPf;
float prof(float t, float shape) {
  if (shape < .5 || shape > 2.5) return 1.;
  if (shape < 1.5) return (1. - .9 * t * t) * smoothstep(-.03, .07, t);
  return pow(max(sin(3.14159265 * t), 0.), .62);
}
void main() {
  float t = position.x,
    s = 1. - t,
    width = a0.w,
    shape = a3.w,
    op = a5.w,
    profile = prof(t, shape);
  vec3 p = a0.xyz * s * s + a1.xyz * 2. * s * t + a2.xyz * t * t,
    way = mix(a1.xyz - a0.xyz, a2.xyz - a1.xyz, t) + vec3(1e-5, 2e-5, 0.),
    lit = vec3(1.);
  if (a5.x < .5) {
    vec3 normal = normalize(p);
    p = uTurn * normalize(normal + normalize(cross(normal, way)) * (position.y * width * .5 * profile));
    /* what is round the rim is drawn in to it, and has faded by then */
    if (p.z < 0.) p.xy = normalize(p.xy + 1e-6);
    vec3 middle = uTurn * normalize(a0.xyz + 2. * a1.xyz + a2.xyz);
    op *= smoothstep(-.1, .16, middle.z);
    float sun = dot(middle, vec3(${LIGHT.map(v => v.toFixed(3)).join()}));
    lit = mix(vec3(.3, .39, .55), vec3(1.1, 1.07, 1.), smoothstep(-.45, .75, sun));
  } else p.xy += normalize(vec2(-way.y, way.x)) * (position.y * width * .5 * profile);
  float size = width * uRes.y * .5 * uZoom,
    len = (length(a1.xyz - a0.xyz) + length(a2.xyz - a1.xyz) + length(a2.xyz - a0.xyz)) * .5,
    dur = .35 + .5 * fract(a1.w * 37.7);
  gl_Position = op <= .004 ? vec4(2., 2., 2., 1.) : vec4(p.xy * uZoom * vec2(uRes.y / uRes.x, 1.), 0., 1.);
  vUV = vec2(position.y * profile, t);
  vPf = profile;
  vC1 = a3.rgb * lit;
  vC2 = a4.rgb * lit;
  vOld = vec3(0.);
  vPx = size;
  vY = 1e3;
  vP = vec4(len / width, a1.w, (uTime - a2.w) / dur, 0.);
  vQ = vec4(shape, a4.w, op, 0.);
}
`;
const nobody = new THREE.Camera();
const sceneOf = (...meshes) => {
  const scene = new THREE.Scene();
  meshes.forEach((mesh, i) => {
    mesh.renderOrder = i;
    mesh.frustumCulled = false;
    scene.add(mesh);
  });
  return scene;
};
const flat = (list, x0, y0, xm, ym, x1, y1, width, colour, second, shape, birth, dry, opacity, seed) => {
  const n = put(list, x0, y0, 0, xm, ym, 0, x1, y1, 0, width, colour, second, shape, birth, dry, opacity, seed);
  lie(list, n, [1, 0, 0]);
};
/* under the strokes: the ball in one tone of the sea, lit as they are, so that no gap between them is bare */
const FILL = 0.94, /* how much of its square the ball fills */
  core = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, transparent: true,
      uniforms: {uOn: {value: 0}, tNoise: uniforms.tNoise},
      vertexShader: 'out vec2 vAt; void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: /* glsl */ `
layout(location = 0) out highp vec4 oCol;
in vec2 vAt;
uniform float uOn;
uniform sampler2D tNoise;
void main() {
  vec2 at = vAt / ${FILL};
  float r = length(at), n = texture(tNoise, vAt * .11 + .2).r,
    cover = smoothstep(1.004, .985, r) * smoothstep(0., .3, uOn * 1.3 - n);
  float sun = dot(vec3(at, sqrt(max(1. - r * r, 0.))), vec3(${LIGHT.map(v => v.toFixed(3)).join()}));
  vec3 color = vec3(${seaColour(30, 0.4).map(v => v.toFixed(4)).join()})
    * mix(vec3(.3, .39, .55), vec3(1.1, 1.07, 1.), smoothstep(-.45, .75, sun));
  oCol = vec4(color * cover, cover);
}
`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
    })
  );
/* the rim: a breath of air round the ball, a few strokes that go along it and do not turn */
const rim = layer(24);
for (let i = 0; i < 18; i++) {
  const from = (i / 18) * TAU + between(-0.1, 0.1),
    to = from + between(0.45, 0.7),
    middle = (from + to) / 2,
    lit = 0.5 + 0.5 * Math.cos(middle - 2.3),
    at = angle => [Math.cos(angle) * 0.992, Math.sin(angle) * 0.992];
  flat(
    rim, ...at(from), ...at(middle), ...at(to), between(0.018, 0.034), mix(paintOf('#3f6b8d'), paintOf('#dcebf3'), lit),
    mix(paintOf('#4b7899'), paintOf('#eef6fa'), lit), 2, between(0.6, 1.6), 0.6, 0.55 + 0.3 * lit, R()
  );
}

/* THE MARKS: a touch of warm paint on a pale one, where each region lies. They stand on the ball and face the eye,
   and are laid anew each frame, with the same bristles */
const marks = layer(700),
  marksMesh = strokeMesh(marks, material, 8),
  MARK = {pale: paintOf('#fff8ec'), warm: paintOf('#ee6f45'), warm2: paintOf('#f78f5c'), dark: paintOf('#1f3b50')};
const ball = sceneOf(core, strokeMesh(strokes, material, 8), strokeMesh(rim, material, 12), marksMesh);

/* THE GROUND the opening stands on: a still morning air in wide strokes, side by side as in the sky of a picture,
   lighter low down and round the ball. Painted on with the ball and then kept as it is */
const ground = layer(420),
  AIR = {high: paintOf('#8eb0c6'), middle: paintOf('#b3cbd9'), low: paintOf('#cfdee6'), near: paintOf('#dbe7ed')};
let groundScene = null;
function layGround(aspect, x, y, radius) {
  const dice = mkRng(7),
    some = (a, b) => a + (b - a) * dice();
  ground.n = 0;
  const wide = [];
  for (let row = 1.12; row > -1.15; row -= 0.115)
    for (let at = -aspect - some(0.1, 0.8); at < aspect + 0.2; ) {
      const half = some(0.38, 0.75),
        middle = at + half,
        up = row + some(-0.04, 0.04),
        /* set down from the left or from the right */
        hand = dice() < 0.5 ? half : -half,
        slant = Math.sign(hand) * (0.075 * Math.sin(middle * 1.1 + row * 2.2) + some(-0.03, 0.03)),
        air = mix(AIR.middle, up > 0 ? AIR.high : AIR.low, clamp(Math.abs(up) + some(-0.15, 0.15), 0, 1)),
        round = 0.75 * smooth(radius * 2, radius * 0.9, Math.hypot(middle - x, up - y)),
        colour = scaled(mix(air, AIR.near, round), some(0.975, 1.025));
      wide.push([
        middle - hand, up - slant, middle, up + some(-0.02, 0.03), middle + hand, up + slant, some(0.2, 0.32),
        colour, scaled(colour, 1.04), 0, some(0, 0.9), 0.6, 1, dice()
      ]);
      at += half * 1.35;
    }
  for (const one of shuffled(wide, dice)) flat(ground, ...one);
  if (!groundScene) groundScene = sceneOf(strokeMesh(ground, material, 12));
  groundScene.children[0].sync();
}

/* WHAT IS PAINTED IS PUT ON THE CANVAS from two pictures: the ball's, new for each frame, and the ground's */
const target = () => new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, depthBuffer: false, samples: 4}),
  ballPicture = target(),
  groundPicture = target();
const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, transparent: true,
      uniforms: {
        tPic: {value: null}, uShow: {value: 1}, uPlace: {value: new THREE.Vector4(1, 1, 0, 0)}, uBare: {value: 0},
        uGround
      },
      vertexShader: `
uniform vec4 uPlace;
out vec2 vAt;
void main() {
  vAt = position.xy * .5 + .5;
  gl_Position = vec4(position.xy * uPlace.xy + uPlace.zw, 0., 1.);
}
`,
      /* uBare: the ground of the picture (the veil in paint.js), on which a world is begun */
      fragmentShader: `
layout(location = 0) out highp vec4 oCol;
in vec2 vAt;
uniform sampler2D tPic;
uniform float uShow, uBare;
${GROUND}
void main() {
  vec4 color = texture(tPic, vAt);
  if (uBare > .5) color = vec4(bareGround(vAt.y), 1.);
  float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
  vec3 seen = pow(clamp(color.rgb / max(color.a, 1e-4), 0., 1.), vec3(1. / 2.2));
  oCol = vec4(seen + dither / 255., 1.) * (color.a * uShow);
}
`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
    })
  ),
  sheetScene = sceneOf(sheet);

/* THE BALL TURNS by itself, slowly (PACE, degrees a second), and more slowly the nearer it comes to standing still
   where it is asked to: under a hand that points at it (still), and at a place it is asked to show (goal). A hand
   turns it as well, and it runs on a little. lat, lon: the place that faces the eye */
const PACE = 2.2,
  REST_LAT = 16; /* it leans over a little: more of the land lies north */
export const view = {lat: REST_LAT, lon: 5, speedLat: 0, speedLon: -PACE, goal: null, still: false, held: false};
const nearestTurn = degrees => ((((degrees + 180) % 360) + 360) % 360) - 180;
export function turn(dt) {
  if (view.held) return;
  let wantLon = view.still ? 0 : -PACE,
    wantLat = clamp((REST_LAT - view.lat) * 0.25, -4, 4);
  if (view.still) wantLat = 0;
  if (view.goal) {
    /* as fast as it can still stop from softly */
    const toLon = nearestTurn(view.goal.lon - view.lon),
      toLat = clamp(view.goal.lat * 0.75 + 6, -40, 58) - view.lat,
      pace = way => Math.sign(way) * Math.min(38, Math.abs(way) * 1.3);
    wantLon = pace(toLon);
    wantLat = pace(toLat);
  }
  const ease = 1 - Math.exp(-dt * (view.goal ? 2.6 : 1.8));
  view.speedLon += (wantLon - view.speedLon) * ease;
  view.speedLat += (wantLat - view.speedLat) * ease;
  view.lon = nearestTurn(view.lon + view.speedLon * dt);
  view.lat = clamp(view.lat + view.speedLat * dt, -75, 80);
}
/* a hand turns it by so many degrees, in so many seconds */
export function push(lon, lat, dt) {
  view.lon = nearestTurn(view.lon + lon);
  view.lat = clamp(view.lat + lat, -75, 80);
  const share = 0.35;
  view.speedLon = lerp(view.speedLon, clamp(lon / dt, -160, 160), share);
  view.speedLat = lerp(view.speedLat, clamp(lat / dt, -160, 160), share);
}
/* where a place stands on the ball as it is now: across and up, -1 to 1 of its radius, and how far it faces the eye */
export function facing([lat, lon]) {
  const [x, y, z] = onBall(lat, lon - view.lon),
    lean = view.lat * DEG;
  return [x, y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean)];
}
function setTurn() {
  const [a, b] = [view.lon * DEG, view.lat * DEG],
    [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
  own.uTurn.value.set(ca, 0, -sa, -sb * sa, cb, -sb * ca, cb * sa, sb, cb * ca);
}

/* list: {at, size (1 as it rests), ring (0 to 1: the world one is in, or was in last), n}; radius: of the ball, in
   pixels */
function layMarks(list, radius, time) {
  marks.n = 0;
  const unit = Math.max(6.2, radius * 0.0235) / radius,
    come = smooth(2.4, 3.4, time);
  for (const {at, size, ring, n} of list) {
    const [xAt, yAt, z] = facing(at),
      seen = smooth(0.05, 0.28, z) * come;
    if (seen <= 0) continue;
    /* toward the edge of the ball it is smaller, and drawn in so far that none of it stands out over the edge */
    const r = unit * size * (0.62 + 0.38 * smooth(0, 0.45, z)),
      inside = Math.min(1, (1 - r * (ring > 0 ? 2.5 : 1.7)) / Math.hypot(xAt, yAt, 1e-6)),
      x = xAt * inside,
      y = yAt * inside,
      dab = (wide, colour, second, seed) =>
        flat(
          marks, x - wide, y + wide * 0.12, x, y, x + wide, y - wide * 0.12, wide * 2, colour, second, 3, -99, 0, seen, seed
        );
    if (ring > 0)
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * TAU + n,
          at6 = k => [x + Math.cos(angle + k) * r * 2.15, y + Math.sin(angle + k) * r * 2.15];
        flat(
          marks, ...at6(-0.12), ...at6(0.55), ...at6(1.2), r * 0.62, MARK.pale, MARK.pale, 0, -99, 0.1, seen * ring,
          (i * 0.31 + n * 0.17) % 1
        );
      }
    dab(r * 1.5, MARK.pale, MARK.pale, (n * 0.37) % 1);
    dab(r * 0.98, MARK.warm, MARK.warm2, (n * 0.61 + 0.2) % 1);
  }
  marksMesh.visible = marks.n > 0;
  marksMesh.sync();
}

/* A FRAME of it. box: the square of the page the ball stands in (x, y, size, in the page's pixels); show: how much of
   it is there, 0 to 1; time: since it was begun; opening: none, or how much of the ground is there: 1 all, 0 the bare
   canvas; over: as much of the ground, over the picture that is on the canvas */
let laid = '',
  groundTime = -1;
export function drawGlobe(asked) {
  const {renderer} = debug,
    wasColour = renderer.getClearColor(new THREE.Color()),
    wasAlpha = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 0);
  paintIt(asked);
  renderer.setClearColor(wasColour, wasAlpha);
}
function paintIt({box, show, time, list, opening = null, over = 0}) {
  const {renderer} = debug,
    ratio = renderer.getPixelRatio(),
    [wide, high] = [innerWidth, innerHeight],
    put2 = (picture, share, x, y, sx, sy, bare = 0) => {
      const {tPic, uShow, uPlace, uBare} = sheet.material.uniforms;
      tPic.value = picture.texture;
      uShow.value = share;
      uPlace.value.set(sx, sy, x, y);
      uBare.value = bare;
      renderer.setRenderTarget(null);
      renderer.render(sheetScene, nobody);
    };
  own.uTime.value = time;
  if (opening !== null || over > 0) {
    const middleX = ((box.x + box.size / 2) * 2 - wide) / high,
      middleY = 1 - ((box.y + box.size / 2) * 2) / high,
      now = [wide, high, ratio, middleX.toFixed(3), middleY.toFixed(3), box.size].join();
    if (now !== laid) {
      laid = now;
      layGround(wide / high, middleX, middleY, box.size / high);
      groundPicture.setSize(Math.round(wide * ratio), Math.round(high * ratio));
      groundTime = -1;
    }
    /* once it is dry it is not painted again */
    if (groundTime < 3) {
      groundTime = time;
      own.uZoom.value = 1;
      own.uRelief.value = 0.8;
      own.uRes.value.set(groundPicture.width, groundPicture.height);
      renderer.setRenderTarget(groundPicture);
      renderer.setClearColor(new THREE.Color(...AIR.middle), 1);
      renderer.clear();
      renderer.setClearColor(0x000000, 0);
      renderer.render(groundScene, nobody);
    }
    if (opening !== null && opening < 1) put2(groundPicture, 1, 0, 0, 1, 1, 1);
    if ((opening ?? over) > 0) put2(groundPicture, opening ?? over, 0, 0, 1, 1);
  }
  if (show <= 0 || box.size < 8) return;
  const pixels = Math.round(box.size * ratio);
  if (ballPicture.width !== pixels) ballPicture.setSize(pixels, pixels);
  setTurn();
  layMarks(list, (box.size / 2) * FILL, time);
  core.material.uniforms.uOn.value = smooth(0, 1.6, time);
  own.uZoom.value = FILL;
  own.uRelief.value = 2.4;
  own.uRes.value.set(pixels, pixels);
  renderer.setRenderTarget(ballPicture);
  renderer.clear();
  renderer.render(ball, nobody);
  /* on whole pixels of the canvas, or the picture would be blurred */
  const [canvasWide, canvasHigh] = [Math.round(wide * ratio), Math.round(high * ratio)],
    left = Math.round(box.x * ratio),
    top = Math.round(box.y * ratio);
  put2(
    ballPicture, show, ((left + pixels / 2) * 2) / canvasWide - 1, 1 - ((top + pixels / 2) * 2) / canvasHigh,
    pixels / canvasWide, pixels / canvasHigh
  );
}
