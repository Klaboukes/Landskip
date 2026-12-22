// The sound itself: loops of noise made here, each voice a loop through a filter of its own, and all of it into one
// place. Nothing is recorded. The browser runs it beside the thread that paints; the page only moves its levels, some
// ten times a second (sound.js). It runs in an OfflineAudioContext as well: tools/listen.html measures it so.
import {mkRng} from '../world/world.js';
import {VOICES, SILENT, PACE} from './ear.js';

/* THE LOOPS, in seconds: lengths that do not fit into each other, so that together they never come round. Each is
   as loud as the others (1 on the average, as the root of its mean square) */
const LOOPS = {soft: 11.3, deep: 8.9, leaf: 12.7, drop: 9.7};
/* how many samples are made before the page may go on with something else */
const SLICE = 12000;

/* noise that runs on, as a loop: made a little too long, and its end is laid over its beginning, so that it has no
   seam. next: the maker of its samples */
function* running(length, rate, next) {
  const over = Math.floor(rate * 0.4),
    out = new Float32Array(length);
  for (let i = 0; i < rate * 0.1; i++) next();
  for (let i = 0; i < length + over; i++) {
    const value = next();
    if (i < over) out[i] = value * Math.sin((i / over) * (Math.PI / 2));
    else if (i < length) out[i] = value;
    else out[i - length] += value * Math.cos(((i - length) / over) * (Math.PI / 2));
    if (i % SLICE === 0) yield;
  }
  return out;
}
/* noise of many small touches (leaves, drops): so many a second, each a breath of noise that comes on and goes softly,
   so long (seconds, from and to). They are laid round the loop: it has no seam */
function* touches(length, rate, R, many, from, to) {
  const out = new Float32Array(length),
    count = Math.floor((many * length) / rate);
  let made = 0;
  for (let n = 0; n < count; n++) {
    const long = Math.floor((from + (to - from) * R()) * rate),
      loud = 0.35 + 0.65 * R() * R();
    let at = Math.floor(R() * length);
    for (let i = 0; i < long; i++) {
      const part = i / long;
      out[at] += (R() * 2 - 1) * loud * 6.75 * part * (1 - part) * (1 - part);
      if (++at === length) at = 0;
    }
    if ((made += long) > SLICE) {
      made = 0;
      yield;
    }
  }
  return out;
}
/* the four loops for a context, in small parts (a generator, as survey in ear.js) */
export function* makeLoops(context) {
  const R = mkRng(62),
    white = () => R() * 2 - 1,
    rate = context.sampleRate,
    length = name => Math.floor(LOOPS[name] * rate);
  /* soft: as much in every octave (a chain of slow and fast filters); deep: more the lower it is */
  let a = 0,
    b = 0,
    c = 0,
    low = 0;
  const pink = () => {
      const w = white();
      a = 0.99765 * a + w * 0.099046;
      b = 0.963 * b + w * 0.2965164;
      c = 0.57 * c + w * 1.0526913;
      return a + b + c + w * 0.1848;
    },
    brown = () => (low = 0.992 * low + white());
  const makers = {
    soft: () => running(length('soft'), rate, pink), deep: () => running(length('deep'), rate, brown),
    leaf: () => touches(length('leaf'), rate, R, 420, 0.006, 0.03),
    drop: () => touches(length('drop'), rate, R, 1500, 0.0015, 0.006)
  };
  const loops = {};
  for (const [name, make] of Object.entries(makers)) {
    const samples = yield* make();
    let power = 0;
    for (let i = 0; i < samples.length; i++) {
      power += samples[i] * samples[i];
      if (i % (SLICE * 8) === 0) yield;
    }
    const scale = 1 / Math.sqrt(power / samples.length);
    for (let i = 0; i < samples.length; i++) {
      samples[i] *= scale;
      if (i % (SLICE * 8) === 0) yield;
    }
    /* two sides that have nothing to do with each other: the same loop, half a round apart */
    const buffer = context.createBuffer(2, samples.length, rate),
      half = samples.length >> 1;
    for (const [from, to, side, at] of [
      [0, half, 0, 0], [half, samples.length, 0, half], [half, samples.length, 1, 0],
      [0, half, 1, samples.length - half]
    ]) {
      yield;
      buffer.copyToChannel(samples.subarray(from, to), side, at);
    }
    loops[name] = buffer;
    yield;
  }
  return loops;
}

/* THE VOICES. Each: its loop, where in it and how fast it runs, and its filters: [type, Hz, how sharp]. The first one
   is moved by the tone the ear gives; without one it stands */
const MADE = {
  air: ['soft', 0, 1, [['lowpass', 400, 0.4], ['highpass', 45, 0.5]]],
  leaves: ['leaf', 0, 1, [['bandpass', 1150, 0.7], ['lowpass', 2800, 0.4]]],
  needles: ['soft', 4, 1, [['bandpass', 800, 0.7]]],
  grass: ['soft', 5.5, 1.17, [['bandpass', 4800, 0.6], ['highpass', 1800, 0.5]]],
  reeds: ['leaf', 6, 0.79, [['bandpass', 2600, 0.9], ['highpass', 900, 0.5]]],
  surf: ['soft', 7, 1.09, [['lowpass', 1500, 0.3], ['highpass', 160, 0.5]]],
  boom: ['deep', 0, 1, [['lowpass', 150, 0.5], ['highpass', 38, 0.5]]],
  lap: ['soft', 2, 0.87, [['bandpass', 520, 1.1]]],
  rain: ['drop', 0, 1, [['bandpass', 2200, 0.4], ['lowpass', 6000, 0.4]]],
  under: ['deep', 3, 0.83, [['lowpass', 220, 0.6], ['highpass', 34, 0.5]]],
  stir: ['soft', 9, 0.71, [['bandpass', 430, 0.9]]]
};
/* what sounds below the surface itself: all else goes through the water when the eye is under it */
const BELOW = new Set(['under', 'stir']);
/* between two steps of the page a level glides: so many seconds to two thirds of the way */
const GLIDE = 0.15;

/* THE SWITCH. Turned on, the sound begins so far down (FAINT, dB) that a quiet room covers it, and comes up by so many
   decibels a second (RISE). Turned off, it sinks as steadily, by itself, for a hidden page has no more frames to move
   it in: GOES seconds to a third. After GONE seconds nothing is left of it */
const FAINT = -26,
  RISE = 5.5,
  GOES = 1.6,
  SINKS = 8.686 / GOES;
export const GONE = 12;

/* all voices, playing, into out. set(now, when): what calm in ear.js gives, from a moment of the context's own clock
   on; open and shut: the switch */
export function makeVoices(context, loops, out) {
  const water = context.createBiquadFilter(),
    all = context.createGain(),
    voices = {};
  all.gain.value = 0;
  all.connect(out);
  water.type = 'lowpass';
  water.frequency.value = 18000;
  water.Q.value = 0.3;
  water.connect(all);
  for (const voice of VOICES) {
    const [loop, offset, speed, filters] = MADE[voice],
      source = context.createBufferSource(),
      gain = context.createGain(),
      side = context.createStereoPanner();
    source.buffer = loops[loop];
    source.loop = true;
    source.playbackRate.value = speed;
    gain.gain.value = 0;
    let last = source,
      moved = null;
    for (const [type, frequency, sharp] of filters) {
      const filter = context.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = frequency;
      filter.Q.value = sharp;
      last.connect(filter);
      last = filter;
      moved = moved || filter;
    }
    last.connect(gain).connect(side).connect(BELOW.has(voice) ? all : water);
    source.start(0, offset);
    voices[voice] = {gain: gain.gain, side: side.pan, tone: moved.frequency};
  }
  let set = {},
    rising = false,
    up = -1e3 /* how far the switch is open, dB, at the moment told last */,
    told = 0;
  /* only what has changed enough to be heard is told to the browser */
  const move = (key, param, value, least, when) => {
    if (set[key] !== undefined && Math.abs(set[key] - value) <= least) return;
    set[key] = value;
    param.setTargetAtTime(value, when, GLIDE);
  };
  return {
    open(when) {
      if (rising) return;
      up = Math.max(up - SINKS * (when - told), FAINT);
      rising = true;
      told = when;
    },
    shut(when) {
      if (rising) all.gain.setTargetAtTime(0, when, GOES);
      rising = false;
      told = when;
    },
    set(now, when) {
      if (rising && up < 0) {
        up = Math.min(up + RISE * Math.min(when - told, PACE.longest), 0);
        all.gain.setTargetAtTime(Math.pow(10, up / 20), when, GLIDE);
        told = when;
      }
      for (const voice of VOICES) {
        const level = now.level[voice],
          loud = level <= SILENT + 1 ? 0 : Math.pow(10, level / 20);
        move(voice, voices[voice].gain, loud, loud * 0.004, when);
        if (!loud) continue;
        move(voice + ' side', voices[voice].side, now.side[voice], 0.004, when);
        if (now.tone[voice]) move(voice + ' tone', voices[voice].tone, now.tone[voice], now.tone[voice] * 0.004, when);
      }
      move('dull', water.frequency, now.dull, now.dull * 0.004, when);
    }
  };
}
