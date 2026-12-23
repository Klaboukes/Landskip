// WHAT A SHOWER DOES IN THE PICTURE (world/shower.js says which world has one and where it is; curtain.js hangs the
// cloud and the rain in the sky). These are sums for the brush, compiled in only where a world has a shower (SHOWER).
// Nothing in them is drawn as a line that falls: the rain is a mass that stands between the eye and what lies behind
// it, with folds that thicken and thin slowly, so that it cannot sparkle. All of it is soft in its place and in its
// time, and every colour in it is the sky's of the moment (uSky): it is right at any hour.
// uShower: where its middle is (x, z), how wide the rain is (radius), how much of it there is. uShowers: how high the
// foot of the cloud is over the sea; how far behind it the ground is dry again, in metres; how wet the ground is where
// it has rained; how hard it blows before it. uFolds: how far the folds of the rain have drifted

/* before the wind (wind.js), which has the gust that runs before it */
export const showerGLSL = /* glsl */ `
#ifdef SHOWER
uniform vec4 uShower, uShowers;
uniform float uFolds;
/* a place as the shower has it: how far before its middle, along the wind, and how far beside it, in radii */
vec2 inShower(vec2 p) {
  vec2 from = (p - uShower.xy) / uShower.z;
  return vec2(dot(from, uGale.xy), dot(from, vec2(-uGale.y, uGale.x)));
}
#endif
`;

export const rainGLSL = /* glsl */ `
#ifdef SHOWER
/* its edge is not a circle: some 0 to 1 that goes with it */
float ragged(vec2 q) {
  return textureLod(tNoise, q * .16 + .37, 0.).g;
}
/* how much it rains on the ground at a place */
float rainAt(vec2 p) {
  vec2 q = inShower(p);
  return uShower.w * smoothstep(1.15, .6, length(q) + (ragged(q) - .5) * .5);
}
/* how dark the land lies under its cloud: that is wider than the rain, and reaches a little over to the side that lies
   away from the light */
float showerSh(vec2 p) {
  vec2 q = inShower(p + normalize(uSun.xz + vec2(1e-5)) * uShower.z * .3);
  return uShower.w * smoothstep(1.4, .8, length(q) + (ragged(q) - .5) * .6);
}
vec3 showered(vec2 p) {
  return mix(vec3(1.), vec3(.44, .5, .62), showerSh(p));
}
/* how wet the ground is: from where the rain has come over it, and behind it dry again little by little */
float wetAt(vec2 p) {
  vec2 q = inShower(p);
  float edge = (ragged(q) - .5) * .5;
  return uShowers.z * smoothstep(.9, .1, q.x + edge) * smoothstep(1.1, .7, abs(q.y) + edge)
      * exp(-max(-q.x - .8, 0.) * uShower.z / uShowers.y);
}
/* wet ground is darker and deeper in its colour, and shines with the low sky before the eye, most toward the light and
   where it is seen flat: there the glow round the sun lies on it, drawn out as on water. Under the cloud there is
   little to shine with. Where the ground holds the water it shines, beside that it is only dark: shining all over it was
   no lighter and no darker than dry ground, and nobody saw it. Looked down on, the pools between show the sky higher up
   and a cloud in it, a little of it still. shine: how much of that this mark has: 1 the ground; what stands on it holds no pools and is darkened less */
vec3 wetted(vec3 color, vec3 p, float shine) {
  float wet = wetAt(p.xz) * smoothstep(uSea - .2, uSea + .1, p.y); /* the bed of a lake is wet as it is */
  if (wet <= .002) return color;
  vec3 ray = normalize(p - cameraPosition);
  float flat1 = 1. - clamp(-ray.y, 0., 1.),
    ground = step(.9, shine),
    holds = ground * smoothstep(.5, .62, textureLod(tNoise, p.xz * .0113 + .19, 0.).b),
    sheen = shine * wet * mix(.16, .05 + 1.15 * holds, ground) * (.24 + .56 * flat1 * flat1 * flat1 * flat1)
        * (1. - .75 * showerSh(p.xz)),
    toSun = max(dot(normalize(ray.xz + vec2(1e-5)), normalize(uSun.xz + vec2(1e-5))), 0.);
  color = max(mix(vec3(dot(color, vec3(.3, .5, .2))), color, 1. + .3 * wet), 0.)
      * mix(vec3(1.), mix(vec3(.64, .67, .65), vec3(.46, .51, .5), ground), wet);
  vec3 above = mix(airCol(vec3(ray.x, .035, ray.z)), mix(uSky[2], uSky[6], .45), smoothstep(.1, .5, -ray.y));
  return color + (above + uSky[7] * (.5 * pow(toSun, 14.))) * sheen;
}
/* the share of a line that lies to one side of a place, for something that is thick in its middle and thins outward */
float passed(float x) {
  return sign(x) * sqrt(max(1. - exp(-1.2732 * x * x), 0.));
}
/* HOW MUCH RAIN STANDS BETWEEN the eye and a place so far off along the map on a way (one long), slope: how fast the
   line of sight climbs. The rain is thickest in the middle and thins outward, so the sum along the line is known, and
   changes softly wherever the eye goes, also into it. The higher, the further on with the wind it hangs. Folds: seen
   from the eye they are upright bands, that hang as the rain does. ahead: how far off it stands */
float rainOn(vec2 way, float far, float slope, out float ahead) {
  vec2 to = uShower.xy - cameraPosition.xz;
  ahead = dot(to, way);
  float up = clamp((cameraPosition.y - uSea + slope * max(ahead, 0.)) / uShowers.x, 0., 1.1);
  to += uGale.xy * (uShowers.x * .5 * up);
  ahead = dot(to, way);
  float aside = (way.x * to.y - way.y * to.x) / uShower.z,
    s = uShower.z * .66;
  if (slope > 0.) far = min(far, max(uShowers.x - cameraPosition.y + uSea, 0.) / slope);
  vec4 folds = textureLod(tNoise, vec2(aside * .21 + uFolds, up * .05 + uFolds * .7), 0.);
  float edge = aside * (1. + (folds.r - .5) * .7);
  return uShower.w * 3.8 * exp(-edge * edge * 1.5) * (.4 + 1.2 * folds.g) * max(passed((far - ahead) / s)
      + passed(ahead / s), 0.) * .5;
}
/* the dark under the foot of the cloud, seen on a way */
vec3 footCol(vec2 way) {
  float toSun = max(dot(way, normalize(uSun.xz + vec2(1e-5))), 0.);
  return mix(uSky[5], uSky[9], toSun * toSun * .35) * .48;
}
/* a colour gone to grey, as light as it was: the grey of this light, with a breath of the sky that lies away from the
   sun. Falling water scatters every colour alike: a shower stands grey before a red sky, and only its rims, where it is
   thin, let the red through */
vec3 greyed(vec3 color, float amount) {
  const vec3 LUMA = vec3(.3, .5, .2);
  vec3 cool = mix(uSky[5], uSky[0], .45);
  return mix(color, dot(color, LUMA) * mix(vec3(1.), cool / max(dot(cool, LUMA), 1e-4), .35), amount);
}
/* the grey of the rain, seen on a way: the dark of a cloud thinned with the low sky behind it */
vec3 rainGrey(vec2 way) {
  float side = clamp(.5 + .5 * dot(way, normalize(uSun.xz + vec2(1e-5))), 0., 1.);
  return greyed(mix(uSky[5] * .54, mix(uSky[0], uSky[1], pow(side, 1.6)), .13), .85);
}
/* and as it is seen from so far off, through the air before it */
vec3 rainCol(vec2 way, float ahead) {
  float air = 1. - exp(-max(ahead - uShower.z, 0.) * uHaze * .28);
  return mix(rainGrey(way), greyed(airCol(vec3(way.x, .03, way.y)), .45), air);
}
#endif
`;

/* the last of what lies between the eye and a thing (hazeOf in brush.js) */
export const throughRain = /* glsl */ `
#ifdef SHOWER
  if (uShower.w > 0.) {
    vec2 flatRay = p.xz - cameraPosition.xz;
    float flatDist = max(length(flatRay), .1),
      ahead;
    vec2 way = flatRay / flatDist;
    float veil = exp(-rainOn(way, flatDist, (p.y - cameraPosition.y) / flatDist, ahead));
    keep *= veil;
    added = mix(rainCol(way, min(ahead, flatDist)), added, veil);
  }
#endif
`;

/* A STROKE OF THE CLOUD OR OF THE RAIN (curtain.js lays them): a0 = its place from the middle of the shower: along the
   wind and across it in radii of the rain, and in between how high, in heights of the cloud's foot; its width in radii;
   a1 = its length in radii, how it is tilted, how it bends; a2.x = 0 the foot of the cloud, 1 its side, 2 the rain;
   a2.y = how far a stroke of the rain goes on under the ground, so that its point is not seen;
   a3 = how light its tone is, and how much of the cloud's light side it has. The page moves none of them */
export const curtainGLSL = /* glsl */ `
  {
    vec3 q = a0.xyz;
    float kind = a2.x,
      R = uShower.z;
    op *= smoothstep(seed * .6, seed * .6 + .4, uShower.w);
    vec2 aside = vec2(-uGale.y, uGale.x),
      out2 = uGale.xy * q.x + aside * q.z;
    vec3 middlePoint = vec3(uShower.x + out2.x * R, uSea + q.y * uShowers.x, uShower.y + out2.y * R),
      toIt = middlePoint - cameraPosition;
    vec2 way = normalize(toIt.xz + vec2(1e-3));
    float eyeDist = length(toIt);
    vec3 right = vec3(-way.y, 0., way.x);
    width = a0.w * R;
    vec3 along = right * cos(a1.y) + vec3(0., sin(a1.y), 0.),
      over = -right * sin(a1.y) + vec3(0., cos(a1.y), 0.);
    float half1 = a1.x * R * .5;
    if (kind > 1.5) {
      /* the rain hangs from the cloud and trails behind it */
      vec3 hang = vec3(uGale.x, 0., uGale.y) * (uShowers.x * .5);
      start = middlePoint + hang + vec3(0., uShowers.x * (.95 - q.y), 0.);
      end = middlePoint - vec3(0., uShowers.x * (q.y + a2.y), 0.);
      middle = (start + end) * .5 + right * a1.z * R;
      op *= smoothstep(40., 140., eyeDist);
    } else {
      start = middlePoint - along * half1;
      end = middlePoint + along * half1;
      middle = middlePoint + over * a1.z * R;
      /* the side of the cloud that lies away from the eye is not seen */
      if (kind > .5) op *= smoothstep(-.1, .4, dot(normalize(out2 + vec2(1e-4)), -way));
    }
    if (op <= .004) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    birth = -1e3;
    vec2 sun = normalize(uSun.xz + vec2(1e-5));
    float toSun = max(dot(way, sun), 0.);
    vec3 dark = footCol(way),
      bright = mix(uSky[6], uSky[10], toSun * toSun);
    float lit = clamp(a3.y * (.55 + .45 * dot(normalize(out2 + vec2(1e-4)), sun)), 0., 1.);
    c1 = (kind > 1.5 ? rainGrey(way) : mix(dark, bright, lit)) * a3.x;
    float air = 1. - exp(-eyeDist * uHaze * (.3 + .7 * exp(-max(q.y, .1) * uShowers.x * .022)));
    c1 = mix(c1, greyed(airCol(vec3(way.x, .03, way.y)), kind > 1.5 ? .45 : 0.), air * .92);
    c2 = c1 * 1.06;
  }
`;
