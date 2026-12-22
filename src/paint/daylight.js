// The light of a day that passes (step 59; day.js says where the sun and the moon stand). A world's light is one look
// (LOOKS in paint.js); a day goes over from one look to the next by how high the sun stands, and nothing in it is a
// step: the land's strokes, the sky, the water and the mirror all take what this gives, every frame, a little further.
// Between the last of the sun and the first of the moon there is a while without a light from any side (late), in which
// the one takes the other's place.
import {lerp, smooth, mix3, times} from '../world/world.js';
import {EVEN, NIGHTFALL, DARK, SET, FULL, underWater} from '../world/day.js';

const luma = colour => colour[0] * 0.3 + colour[1] * 0.5 + colour[2] * 0.2,
  blend = (a, b, t) => {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const out = {el: lerp(a.el, b.el, t), haze: lerp(a.haze, b.haze, t), net: lerp(net(a), net(b), t)};
    for (const key of ['sun', 'amb', 'bnc', 'tint', 'water', 'pale']) out[key] = mix3(a[key], b[key], t);
    for (const key of ['sky', 'disc', 'far']) out[key] = a[key].map((colour, i) => mix3(colour, b[key][i], t));
    return out;
  },
  net = look => (look.net === undefined ? 1 : look.net),
  /* a look with less light in it: straight from the sun, from the sky, and the sky itself */
  dimmed = (look, sun, sky) => ({
    ...look, sun: times(look.sun, sun), amb: times(look.amb, sky), bnc: times(look.bnc, sky),
    sky: look.sky.map(colour => times(colour, sky)), far: look.far.map(colour => times(colour, sky)),
    water: times(look.water, sky), pale: times(look.pale, lerp(sky, 1, 0.4))
  }),
  dull = (colour, amount) => mix3(colour, Array(3).fill(luma(colour)), amount),
  /* the same from every side: what lies toward the light and what lies away from it have one colour, and there is no
     glow (the order of the colours is with skyBase in brush.js) */
  even = look => {
    const sky = look.sky.slice(),
      none = [0, 0, 0];
    sky[0] = sky[1] = mix3(sky[0], sky[1], 0.4);
    sky[2] = sky[3] = mix3(sky[2], sky[3], 0.3);
    sky[9] = sky[5];
    sky[10] = sky[6];
    sky[7] = sky[8] = none;
    return {...look, sky, sun: none, far: [look.far[0], look.far[0]]};
  };

/* DUSK, and dawn before the sun: it has gone under, and where it went the sky still glows. No light but the sky's: the
   land lies in one soft blue tone. And LATE: the glow is gone, the moon does not shine yet */
const DUSK = {
    el: 0, sun: [0, 0, 0], amb: [0.13, 0.135, 0.27], bnc: [0.022, 0.018, 0.026],
    sky: [
      [0.15, 0.15, 0.29], [0.72, 0.33, 0.19], [0.055, 0.08, 0.25], [0.3, 0.19, 0.32], [0.016, 0.038, 0.155],
      [0.045, 0.045, 0.115], [0.27, 0.19, 0.27], [0.5, 0.18, 0.07], [0.42, 0.18, 0.07], [0.15, 0.07, 0.12],
      [0.68, 0.32, 0.2]
    ],
    disc: [[2.6, 1.2, 0.4], [3.2, 1.5, 0.55]], far: [[0.1, 0.095, 0.19], [0.27, 0.18, 0.25]], tint: [1, 0.88, 0.95],
    water: [0.008, 0.024, 0.05], haze: 0.0021, pale: [0.42, 0.36, 0.4], net: 0.3
  },
  LATE = {
    ...DUSK, amb: [0.062, 0.082, 0.168], bnc: [0.012, 0.014, 0.024],
    sky: [
      [0.045, 0.072, 0.15], [0.045, 0.072, 0.15], [0.017, 0.036, 0.12], [0.017, 0.036, 0.12], [0.007, 0.02, 0.085],
      [0.017, 0.023, 0.055], [0.09, 0.105, 0.185], [0, 0, 0], [0, 0, 0], [0.017, 0.023, 0.055], [0.09, 0.105, 0.185]
    ],
    far: [[0.05, 0.06, 0.125], [0.05, 0.06, 0.125]], tint: [0.6, 0.7, 1.05], water: [0.004, 0.014, 0.034],
    haze: 0.0019, pale: [0.3, 0.3, 0.36], net: 0
  };

/* the looks by how high the sun stands, for the two halves of the day; between two of them some of each */
const along = (stops, height) => {
  let i = 0;
  while (i < stops.length - 2 && height > stops[i + 1][0]) i++;
  return blend(stops[i][1], stops[i + 1][1], smooth(stops[i][0], stops[i + 1][0], height));
};

/* THE PALETTES OF ONE WORLD'S DAY. LOOKS: those of paint.js; own: the light the world opens with; day: its day
   (day.js); under: a world under water, with sea(kind): its water under a sky of that kind (seaSky in paint.js); kind:
   the weather its own sky has */
export function palettes(LOOKS, own, day, {under, sea, kind}) {
  const dusk = {...DUSK},
    late = LATE,
    moonShare = lerp(0.62, 1, day.moon.lit),
    skyShare = lerp(0.8, 1, day.moon.lit);
  if (under) {
    const fair = sea('fair'),
      low = sea('low'),
      grey = sea('grey'),
      night = sea('night'),
      gone = even(blend(dimmed(low, 0, 0.2), dimmed(night, 0, 1.3), 0.6));
    gone.net = 0;
    const clear = [[EVEN, gone], [SET, {...dimmed(low, 0.05, 0.42), net: 0.2}], [9, low], [30, fair], [60, fair]];
    return {own, late: gone, night, clear: [clear, clear], grey, greyNight: gone, storm: grey};
  }
  const night = {
      ...LOOKS.moon, sun: times(LOOKS.moon.sun, moonShare), amb: times(LOOKS.moon.amb, skyShare),
      sky: LOOKS.moon.sky.map((colour, i) => (i === 8 ? colour : times(colour, skyShare))),
      far: LOOKS.moon.far.map(colour => times(colour, skyShare))
    },
    red = blend(LOOKS.ember, dusk, 0.25),
    evening = [
      [EVEN, late], [-3, dusk], [3, red], [8, LOOKS.ember], [16, LOOKS[day.evening]],
      [27, blend(LOOKS[day.evening], LOOKS.azure, 0.55)], [39, LOOKS.azure], [58, LOOKS.noon], [90, LOOKS.noon]
    ],
    morning = [
      [EVEN, late], [-3, blend(dusk, dimmed(LOOKS.rose, 0, 0.45), 0.35)], [4, blend(LOOKS.rose, dusk, 0.2)],
      [11, LOOKS[day.dawn]], [23, LOOKS.silver], [39, LOOKS.azure], [58, LOOKS.noon], [90, LOOKS.noon]
    ],
    /* a closed sky at night: hardly a light in it, and none from any side */
    greyNight = even({
      ...late, amb: times(dull(late.amb, 0.4), 1.05), sky: late.sky.map(colour => times(dull(colour, 0.45), 0.8))
    });
  return {own, late, night, clear: [evening, morning], grey: LOOKS.grey, greyNight, storm: LOOKS.storm, kind};
}

/* THE LIGHT AT A MOMENT: at: how things stand then (dayAt in day.js); weather: how far the sky is closed (grey) and how
   far a storm stands in it (storm), 0 to 1. It gives the look, and which way and how high the light stands; moonlit: how
   far the light is the moon's */
export function lightAt(palette, at, weather, {under, night}) {
  const height = at.sun,
    moonlit = smooth(NIGHTFALL, DARK, height) * smooth(1, 7, at.moon),
    straight = smooth(SET, FULL, height);
  let look = blend(along(palette.clear[0], height), along(palette.clear[1], height), at.morning);
  if (weather.grey > 0) {
    const level = smooth(EVEN, 15, height),
      closed = blend(palette.greyNight, blend(palette.grey, look, under ? 0 : 0.16), level);
    look = blend(look, closed, weather.grey);
  }
  if (weather.storm > 0) {
    /* the wall of a storm by a low sun is what the look was made for; by a high one the land has the day's light, and
       at night it is a closed sky */
    const wall = {...palette.storm, sun: mix3(palette.storm.sun, look.sun, smooth(16, 34, height))};
    look = blend(look, blend(palette.greyNight, wall, smooth(EVEN, 9, height)), weather.storm);
  }
  /* the sun's own light goes as it comes down to the skyline; all that is left of it is in the sky */
  if (straight < 1) look = {...look, sun: times(look.sun, straight)};
  if (moonlit > 0) look = blend(look, palette.night, moonlit * (1 - 0.8 * Math.max(weather.grey, weather.storm)));
  /* the light it opened with goes with the sun or the moon that threw it */
  const own = at.own * (night ? moonlit : smooth(-4, 5, height));
  if (own > 0) look = blend(look, palette.own, own);
  const stands = at.swap ? at.moon : at.sun;
  return {
    look, moonlit, straight, az: at.swap ? at.moonAz : at.sunAz,
    el: under ? underWater(stands) : at.swap ? Math.max(stands, 2) : stands
  };
}
/* how far a light is direct at all: the shadows it throws are there only then */
export const throws = look => smooth(0.02, 0.2, luma(look.sun) / (luma(look.sun) + luma(look.amb) + 1e-6));
