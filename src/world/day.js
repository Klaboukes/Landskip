// A DAY THAT PASSES (step 59): where the sun and the moon stand at any moment of a world's day, fixed by its seed. The
// world opens under its own sky, as it always has (W.light and W.sky): that is the moment its day begins, and from there
// the day goes on, round and round. This file only says where things stand; what light that gives is in daylight.js,
// what an animal does then in hours.js. It throws dice of its own and changes nothing in the world.
import {TAU, SKIES, clamp, lerp, smooth, mkRng} from './world.js';

/* a whole day, in seconds. Around dawn and dusk the sun goes slower than a clock would have it (LINGER), or the best
   light were gone in half a minute; the night goes a little faster */
export const DAY = 1200;
const LINGER = 1.7,
  NIGHT_PACE = 1.25,
  STEPS = 1440;
/* the sun's own light is gone at SET and whole from FULL on, in degrees over the skyline. The moon's comes on between
   NIGHTFALL and DARK: between those two no light comes from any side, and there the one takes the other's place. At
   EVEN the last glow of the west has gone, so that nobody sees the place change */
export const SET = -1.5,
  FULL = 6.5,
  EVEN = -9.5,
  NIGHTFALL = -10.5,
  DARK = -17;
const RAD = Math.PI / 180;

/* how high the sun climbs at noon: by the season, and by how far north a region lies. The tundra's summer has no night
   at all (night: 0 in nature.js): the sun goes round and stays up */
function heights(W, sunNow) {
  const region = W.biomeDef,
    season = region.season[W.season] || {},
    ask = {...region.sky, ...season.sky},
    warm = /^(savanna|tropical|mangrove|reef|deep)$/.test(W.biome);
  let top = warm ? 70 : W.season === 'summer' ? 60 : W.season === 'winter' ? 29 : 46;
  if (region.sunTop) top = region.sunTop + (W.season === 'summer' ? 9 : 0);
  return {top: Math.max(top, sunNow + 2), low: ask.night === 0 ? 4 : -31};
}

/* THE DAY OF A WORLD. sunNow: how high its sun (or its moon) stands as it opens, and bearing: which way, in the terms of
   the light (paint.js). A spectacle keeps the hour it is seen at: it has no day */
export function dayOf(W, sunNow, bearing) {
  if (W.scene) return null;
  const R = mkRng(W.seed * 7411 + 59),
    rolls = Array.from({length: 24}, R),
    sky = W.sky,
    night = sky.kind === 'night',
    start = night ? 30 : W.under ? (sky.kind === 'low' ? 9 : lerp(34, 48, rolls[0])) : sunNow,
    {top, low} = heights(W, night ? 0 : start),
    base = (top + low) / 2,
    swing = (top - low) / 2,
    sunAt = turn => base + swing * Math.cos(turn),
    turnAt = height => Math.acos(clamp((height - base) / swing, -1, 1));
  /* the time of day along the turn of the sky (0 noon, half a turn midnight) */
  const clock = new Float64Array(STEPS + 1);
  for (let i = 0; i < STEPS; i++) {
    const height = sunAt(((i + 0.5) / STEPS) * TAU),
      slow = 1 + LINGER * Math.exp(-(((height - 1) / 11) ** 2));
    clock[i + 1] = clock[i] + slow / lerp(NIGHT_PACE, 1, smooth(-20, -8, height));
  }
  const turnOf = share => {
      const want = (share - Math.floor(share)) * clock[STEPS];
      let lo = 0,
        hi = STEPS;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (clock[mid] <= want) lo = mid;
        else hi = mid;
      }
      return ((lo + (want - clock[lo]) / (clock[hi] - clock[lo])) / STEPS) * TAU;
    },
    shareOf = turn => {
      const at = (((turn / TAU) % 1) + 1) % 1 * STEPS,
        i = Math.min(STEPS - 1, Math.floor(at));
      return lerp(clock[i], clock[i + 1], at - i) / clock[STEPS];
    };
  /* a light that is named after the morning opens in the morning (hour in world.js), the others in the afternoon; a grey
     or a wet day at either side of noon */
  const named = W.light.a,
    morning = named === 'rose' || named === 'silver' || (/grey|noon|azure|storm/.test(named) || W.under ? rolls[1] < 0.5 : false),
    dark = turnAt(EVEN) /* the turn at which the night has come */,
    half = Math.PI - dark,
    opens = night ? Math.PI - half * 0.62 : morning ? TAU - turnAt(start) : turnAt(start);
  /* THE MOON goes its way over the night as the sun does over the day, highest at midnight. One that is there as the
     world opens goes through the place where it stands then; else it is a full or a waxing one, that is up all night */
  const moon = sky.moon || (rolls[2] < 0.5
      ? {shape: 'full', lit: 1}
      : {shape: 'gibbous', lit: 0.8}),
    shape = {tilt: lerp(0.35, 1.2, rolls[3]) * (rolls[4] < 0.5 ? -1 : 1), ...moon},
    edge = night ? Math.min(12, sunNow * 0.85) : 12,
    fallAt = turn => (1 - Math.cos(turn - Math.PI)) / Math.max(1 - Math.cos(half), 0.05),
    noon = bearing - opens + (night ? Math.PI : 0) /* the moon stands where the sun does not */,
    moonTop = night ? (sunNow - edge * fallAt(opens)) / (1 - fallAt(opens)) : lerp(26, 38, rolls[5]);
  return {
    top, low, opens, start: shareOf(opens), sunAt, turnOf, shareOf, night, home: sunNow, bearing, noon,
    moon: shape, stars: sky.stars || lerp(0.75, 1, rolls[6]) * (1.15 - 0.5 * shape.lit),
    /* the pole the stars go round, over against the sun at noon and as high as the region lies from the equator: low in
       the warm ones */
    pole: wayTo(top >= 66 ? 14 : 48, noon + Math.PI),
    moonAt: turn => moonTop - (moonTop - edge) * fallAt(turn),
    moonNoon: noon + (night ? 0 : lerp(-0.5, 0.5, rolls[7])),
    evening: rolls[8] < 0.62 ? 'golden' : 'jade', dawn: rolls[9] < 0.6 ? 'rose' : 'golden'
  };
}

/* HOW THINGS STAND since seconds after the world opened. turn: how far the sky has turned (0 noon); sun, moon: how high
   each stands, in degrees; sunAz, moonAz: which way; morning: 1 before noon, 0 after it, over within an hour of noon and
   of midnight; own: how much of the light is still the one the world opened with, 1 at first; night: 1 when the last of
   the day has gone; swap: is it the moon that the light comes from */
const OWN_LIGHT = 190;
export function dayAt(day, since) {
  const share = day.start + since / DAY,
    turn = day.turnOf(share),
    sun = day.sunAt(turn),
    round = since - Math.round(since / DAY) * DAY;
  return {
    since, turn, sun, moon: day.moonAt(turn), sunAz: day.noon + turn, moonAz: day.moonNoon + turn - Math.PI,
    morning: turn > Math.PI ? 1 - smooth(TAU - 0.35, TAU, turn) * 0.5 - 0.5 * (1 - smooth(Math.PI, Math.PI + 0.35, turn))
      : 0.5 * (1 - smooth(0, 0.35, turn)) + 0.5 * smooth(Math.PI - 0.35, Math.PI, turn),
    own: 1 - smooth(8, OWN_LIGHT, Math.abs(round)), night: smooth(EVEN + 5, DARK, sun), swap: sun < EVEN
  };
}
/* and the other way round: how many seconds after the world opened the sun first stands so high, going down or coming up;
   null where it never does, as in the summer of the tundra */
export function whenSun(day, height, rises) {
  const swing = (day.top - day.low) / 2,
    share = (height - day.low - swing) / swing;
  if (Math.abs(share) > 1) return null;
  const turn = Math.acos(share),
    away = day.shareOf(rises ? TAU - turn : turn) - day.start;
  return (away - Math.floor(away)) * DAY;
}
/* the few words for the hour (those of hour in world.js are for the light a world opens with) */
export function wordsAt(W, day, at, weather) {
  if (at.own > 0.5) return W.sub;
  const {sun} = at,
    early = at.morning > 0.5,
    moon = {crescent: 'a thin moon', half: 'a half moon', gibbous: 'a waxing moon', full: 'a full moon'}[day.moon.shape],
    hour =
      sun < -8
        ? 'night, ' + moon
        : sun < -1
          ? early ? 'first light' : 'dusk'
          : sun < 7
            ? early ? 'dawn' : 'last light'
            : sun < 20
              ? early ? 'early morning' : 'evening'
              : sun < 50 && sun < day.top - 4
                ? early ? 'morning' : 'afternoon'
                : 'the middle of the day',
    says = {
      storm: ', before the storm', snow: ', falling snow', rain: ', rain far off', mist: ', mist in the low ground',
      grey: ', a grey sky'
    };
  return (
    (W.biomeDef.season[W.season].name || W.season) + ', ' + hour + (says[weather.kind] || '') +
    (W.under ? ' above' : '')
  );
}
/* the hour of hours.js */
export const hourOf = sun => (sun < -5 ? 'night' : sun < 10 ? 'low' : 'day');

/* THE WEATHER DRIFTS. One spell follows another, each some minutes long, by dice of their own: the first is the weather
   the world opened with, the others are drawn as a world's sky is (SKIES in world.js, more or less often by region and
   season). From one to the next everything goes over in TURNS seconds; a bank of cloud first goes and then the next one
   comes up, so that none ever stands in one place and then in another. Mist is not a spell: it lies in the low ground
   on some mornings, from before dawn until the sun has burnt it off. The wind stays the world's own */
const TURNS = 100;
export function weatherOf(W, day) {
  const sky = W.sky,
    region = W.biomeDef,
    season = region.season[W.season] || {},
    under = !!W.under,
    often = kind =>
      SKIES[kind] *
      [region.sky, season.sky].reduce((share, more) => (more && more[kind] !== undefined ? share * more[kind] : share), 1),
    chances = {
      fair: 4.5, grey: often('grey') * 1.3, rain: under ? 0 : often('rain'), storm: under ? 0 : often('storm'),
      snow: under || !W.snow ? 0 : often('snow')
    },
    R = mkRng(W.seed * 3371 + 59),
    mistier = Math.min(1.6, often('mist') / SKIES.mist),
    misty = !under && R() < 0.5 * mistier && W.light.wind < 1.1 ? lerp(0.45, 0.85, R()) : 0,
    mistHigh = sky.mist ? sky.mistH : lerp(2.6, 5, R()),
    spells = [
      {
        kind: {grey: 'grey', rain: 'rain', storm: 'storm', snow: 'snow'}[sky.kind] || 'fair', from: 0,
        to: lerp(210, 380, R()), grey: {grey: 1, snow: 1, rain: 0.25}[sky.kind] || 0, storm: sky.kind === 'storm' ? 1 : 0,
        rain: sky.rain, snow: sky.snow, thick: sky.thick, cloud: W.light.cloud, mist: sky.mist, bank: sky.bank
      }
    ];
  const spell = k => {
    while (spells.length <= k) {
      const last = spells[spells.length - 1],
        dice = mkRng(W.seed * 3371 + spells.length * 977 + 61),
        from = last.to,
        to = from + lerp(230, 420, dice()),
        middle = dayAt(day, (from + to) / 2),
        may = {...chances, [last.kind]: last.kind === 'fair' ? chances.fair * 0.5 : 0};
      /* the wall of a storm is seen by a low sun that stands over against it; else it is rain far off */
      if (middle.sun < 4 || middle.sun > 34) {
        may.rain += may.storm;
        may.storm = 0;
      }
      let roll = dice() * Object.values(may).reduce((sum, share) => sum + share, 0),
        kind = 'fair';
      for (const name in may) {
        if (roll < may[name]) {
          kind = name;
          break;
        }
        roll -= may[name];
      }
      const next = {kind, from, to, grey: 0, storm: 0, rain: 0, snow: 0, thick: 1, cloud: 0, mist: 0, bank: null},
        a = dice(),
        b = dice(),
        c = dice();
      if (kind === 'fair') next.cloud = lerp(-0.08, 0.09, a);
      else if (kind === 'grey') Object.assign(next, {grey: 1, cloud: lerp(-0.36, -0.25, a)});
      else if (kind === 'rain')
        Object.assign(next, {
          grey: 0.25, cloud: lerp(-0.08, 0, a), rain: lerp(0.6, 1, b),
          bank: {az: c * TAU, wide: lerp(0.5, 0.8, dice()), amt: 1}
        });
      else if (kind === 'storm')
        Object.assign(next, {
          storm: 1, cloud: lerp(-0.2, -0.1, a), bank: {az: middle.sunAz + Math.PI, wide: lerp(1.9, 2.3, b), amt: 1}
        });
      else
        Object.assign(next, {
          grey: 1, cloud: lerp(-0.46, -0.34, a), snow: lerp(0.5, 0.95, b), thick: lerp(1.8, 2.8, c),
          bank: {az: 0, wide: 3.2, amt: 0.7}
        });
      spells.push(next);
    }
    return spells[k];
  };
  const none = {az: 0, wide: 1, amt: 0};
  let k = 0;
  return {
    mists: !under && (misty > 0 || sky.mist > 0),
    /* out: what the light, the sky and the sound ask of W.sky, as it is since seconds after the world opened; at: dayAt */
    at(since, at) {
      while (since >= spell(k).to) k++;
      while (k && since < spells[k].from) k--;
      const now = spells[k],
        next = spell(k + 1),
        turn = clamp((since - now.to + TURNS) / TURNS, 0, 1),
        over = smooth(0, 1, turn),
        goes = turn < 0.5,
        stands = goes ? 1 - smooth(0, 0.5, turn) : smooth(0.5, 1, turn),
        holder = goes ? now : next,
        bank = holder.bank || none,
        dawn = misty * at.morning * smooth(-14, -4, at.sun) * (1 - smooth(10, 26, at.sun)),
        out = {...sky, spell: goes ? k : k + 1, veils: holder.rain ? stands * stands : 0, mistH: mistHigh};
      for (const key of ['grey', 'storm', 'snow', 'thick', 'cloud']) out[key] = lerp(now[key], next[key], over);
      out.rain = holder.rain;
      out.bank = {az: bank.az, wide: bank.wide, amt: bank.amt * stands};
      out.mist = Math.min(1, lerp(now.mist, next.mist, over) + dawn * (1 - out.snow));
      out.kind =
        out.storm > 0.5
          ? 'storm'
          : out.snow > 0.25
            ? 'snow'
            : out.veils > 0.4
              ? 'rain'
              : out.grey > 0.5
                ? 'grey'
                : out.mist > 0.4
                  ? 'mist'
                  : 'fair';
      return out;
    },
    spell
  };
}

/* the way to a light that stands so high (degrees) on such a bearing: a step on the map */
export const wayTo = (height, bearing, out = [0, 0, 0]) => {
  const flat = Math.cos(height * RAD);
  out[0] = Math.sin(bearing) * flat;
  out[1] = Math.sin(height * RAD);
  out[2] = -Math.cos(bearing) * flat;
  return out;
};
/* and how high it seems to stand to an eye under water: its light is bent toward the upright as it comes in, so that a
   sun at the skyline stands at some 41 degrees */
export const underWater = height => Math.acos(Math.cos(Math.max(height, 0) * RAD) / 1.33) / RAD;
