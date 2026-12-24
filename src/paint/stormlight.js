// WHAT LIGHT THERE IS IN A HEAVY SKY OVER THE OPEN SEA (stormlight, of its region). A storm over land is a picture because
// the sun still lights the land before it; the sea takes the colour of its sky, and under a closed one it is one dark tone.
// So the cloud has a rent in it, low over the skyline, ragged and wide (rentAt), and what shines through lies on the water
// below it: as a road of strokes that mirror it, and in patches that go over the sea with the wind (rentOn). And on a clear
// night in the far south the southern lights stand in the sky (auroraAt), and in the water. Both are colours the sky and the
// water have there, stroke by stroke: nothing is laid over the picture.
import {mkRng, lerp, mix3, times} from '../world/world.js';

/* uRent: the way it lies (x, z), how much light comes through, how wide (the cosine of half of it); uRentC: that light;
   uAurora: the way of the middle of it (x, z), how strong it is */
export const stormlightGLSL = /* glsl */ `
#ifdef ROLL
uniform vec4 uRent;
uniform vec3 uRentC, uAurora;
/* how much of the rent there is the way d; soft: how far its edge is spread */
float rentAt(vec3 d, float soft) {
  if (uRent.z <= 0.) return 0.;
  vec2 way = normalize(d.xz + vec2(1e-4));
  float aside = way.x * uRent.y - way.y * uRent.x,
    ragged = textureLod(tNoise, vec2(aside * .55 + .3, .17 + uTime * .0005), 0.).r,
    torn = textureLod(tNoise, vec2(aside * 1.9 + .1, .6 + d.y * 2.1 - uTime * .0007), 0.).g,
    within = smoothstep(uRent.w - .1, uRent.w + .14, dot(way, uRent.xy) + (ragged - .5) * .3),
    top = (.015 + .14 * ragged) * within + (torn - .5) * .07;
  return uRent.z * within * smoothstep(top + .022 + soft, top - .03 - soft, d.y);
}
/* its light the way d: brightest a little over the skyline in the middle of it, duller to its edges, where thin cloud
   goes before it, and never one tone */
vec3 rentCol(vec3 d) {
  vec2 way = normalize(d.xz + vec2(1e-4));
  float aside = way.x * uRent.y - way.y * uRent.x,
    veil = textureLod(tNoise, vec2(aside * 2.7 + .4, d.y * 9. + uTime * .0009), 0.).r,
    core = smoothstep(uRent.w - .05, 1., dot(way, uRent.xy));
  return uRentC * mix(vec3(.5, .56, .66), vec3(1.12, 1.04, .9), clamp(.25 + .6 * core + 1.5 * (veil - .5), 0., 1.));
}
/* the light through it that falls on the sea at a place: patches as large as the holes in the cloud, far off under it */
float rentOn(vec2 p) {
  if (uRent.z <= 0.) return 0.;
  vec2 way = p - cameraPosition.xz;
  float far = length(way),
    hole = textureLod(tNoise, (p - uGale.xy * uTime * 5.) * vec2(.0011), 0.).r;
  return uRent.z * smoothstep(60., 330., far) * smoothstep(uRent.w - .12, uRent.w + .2, dot(way / max(far, 1e-3), uRent.xy))
      * smoothstep(.4, .56, hole);
}
/* the southern lights: two folded curtains, each with a sharp foot, green, and rays that go up into violet */
vec3 auroraAt(vec3 d) {
  if (uAurora.z <= 0.) return vec3(0.);
  vec2 way = normalize(d.xz + vec2(1e-4));
  float around = atan(way.x * uAurora.y - way.y * uAurora.x, dot(way, uAurora.xy));
  vec3 light = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float one = float(i),
      fold = around + .3 * sin(around * 2.3 + one * 2.1 + uTime * .013),
      foot = .075 + .13 * one + .045 * sin(fold * 3.1 + uTime * .017 + one * 1.7),
      rays = textureLod(tNoise, vec2(fold * .9, .3 * one + uTime * .0015), 0.).r,
      some = textureLod(tNoise, vec2(fold * .21 + .5 * one, .8 - uTime * .0011), 0.).g,
      up = d.y - foot,
      shine = smoothstep(-.02, .02, up) * exp(-max(up, 0.) * (9. - 5. * rays)) * smoothstep(.3, .62, rays)
          * smoothstep(.24, .46, some) * smoothstep(1.75, .8, abs(around));
    light += shine * (1. - .35 * one) * mix(vec3(.2, 1., .52), vec3(.5, .24, .72), smoothstep(.1, .42, up));
  }
  return light * uAurora.z;
}
/* the clear sky with both, for what mirrors it */
vec3 openSky(vec3 d) {
  return mix(skyBase(d) + auroraAt(d), rentCol(d), rentAt(d, .03));
}
#endif
`;

/* how much light each weather lets through; the lights of a clear night */
const THROUGH = {storm: 1, rain: 0.75, grey: 0.6};
/* set as a world gets its light. running: the day goes by there (day.js), and the weather with it: then there is neither */
export function setStormlight(uniforms, W, look, running) {
  const {stormlight} = W.biomeDef,
    sky = W.sky || {},
    R = mkRng(W.seed * 53 + 31),
    gaze = sky.gaze || 0,
    side = R() < 0.5 ? -1 : 1,
    bearing = sky.kind === 'storm' && sky.bank ? sky.bank.az + side * lerp(0, 0.35, R()) : gaze + side * lerp(0.05, 0.6, R()),
    wide = lerp(0.55, 0.85, R()),
    through = stormlight && !running ? THROUGH[sky.kind] || 0 : 0,
    lights = stormlight && !running && sky.moon && !sky.mist && R() < stormlight.aurora ? lerp(0.75, 1, R()) : 0,
    /* pale as the light of that hour is, and as bright as cloud with the sun on it */
    pale = look.pale.map((value, i) => value * look.tint[i]),
    most = Math.max(...pale, 1e-6),
    /* and no brighter than there is light: with none it is dark */
    bright = stormlight ? stormlight.bright * Math.min(1, most * 1.7) : 0;
  uniforms.uRent.value.set(Math.sin(bearing), -Math.cos(bearing), through, Math.cos(wide));
  uniforms.uRentC.value.set(...times(mix3(times(pale, 1 / most), [0.94, 0.97, 1], 0.45), bright));
  uniforms.uAurora.value.set(Math.sin(gaze), -Math.cos(gaze), lights * 0.2);
}
