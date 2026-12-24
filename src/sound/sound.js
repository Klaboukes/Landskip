// The sound of the page: whether it is on, when it may begin, and what it is told while the eye goes round. What can be
// heard is in ear.js, the sound itself in voices.js.
// The browser makes the sound beside the thread that paints. What the page does for it is little: ten times a second it
// tells it a few levels, and what has to be reckoned first (the loops of noise, the map of a world) is done a few
// milliseconds a frame.
import {survey, heard, calm} from './ear.js';
import {makeLoops, makeVoices, GONE} from './voices.js';

const SOUND_KEY = 'paintedworld.sound',
  TICK = 0.1 /* seconds from one time it is told to the next */,
  SPEND = 4 /* milliseconds of a frame for what has to be reckoned first */;
/* ?sound=silent in the address: on for this visit, and what comes out goes nowhere. For measuring what it costs
   (tools/bench.html) and for trying it where nobody should hear it */
const deaf = new URLSearchParams(location.search).get('sound') === 'silent',
  able = typeof AudioContext === 'function' && typeof StereoPannerNode === 'function';

let on =
    able &&
    (deaf ||
      (() => {
        try {
          return localStorage.getItem(SOUND_KEY) === '1';
        } catch (e) {
          return false;
        }
      })()),
  asked = false /* it has been turned on or off by hand in this visit */,
  context = null,
  voices = null,
  open = false /* the voices are let through */,
  world = null,
  place = null /* the map of what sounds in the world (survey), when it is made */,
  was = null /* what was heard last */,
  last = 0,
  mapping = null,
  making = null /* the work that goes on between frames */,
  asleep = 0,
  changed = () => {};

/* A BROWSER GIVES NO SOUND BEFORE A CLICK OR A KEY. Turned on by hand, that is the click; when it was left on the last
   time it begins at the first one, wherever that is */
const GESTURES = ['pointerdown', 'pointerup', 'click', 'keydown'];
/* did the sound run already when the press that goes on now began? (These two come before begin, which the same press
   may set off) */
let ranBefore = false;
for (const gesture of ['pointerdown', 'keydown'])
  addEventListener(gesture, () => (ranBefore = !!context && context.state === 'running'), {
    capture: true, passive: true
  });
function begin() {
  if (!on || document.hidden) return;
  clearTimeout(asleep);
  if (!context) {
    /* on an iPhone the page's sound is otherwise silent while the ring switch is off, and the icon says it is on */
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    context = new AudioContext({latencyHint: 'playback'});
    context.onstatechange = stay;
    making = (function* () {
      const loops = yield* makeLoops(context);
      yield;
      voices = makeVoices(context, loops, deaf ? context.createMediaStreamDestination() : context.destination);
    })();
    changed();
  }
  if (context.state !== 'running') context.resume().then(stay, () => {});
}
/* while it is on and does not run, a click or a key makes it try again */
function stay() {
  const waiting = on && !(context && context.state === 'running');
  for (const gesture of GESTURES)
    (waiting ? addEventListener : removeEventListener)(gesture, begin, {capture: true, passive: true});
}

/* it goes softly, and only when nothing is left of it does the browser stop making it */
function hush() {
  if (!context) return;
  if (open) voices.shut(context.currentTime);
  open = false;
  clearTimeout(asleep);
  asleep = setTimeout(() => {
    context.suspend();
    was = null;
  }, GONE * 1000);
}

/* on or off by hand. One that was left on the last time and still waits for its first click is off to whoever turns
   it: that turns it on. One that runs is turned off, also in the first seconds, while its voices are still being made */
export const isOn = () => on && (asked || !!context);
export function toggle() {
  if (!able) return;
  on = !(on && ranBefore);
  asked = true;
  try {
    if (!deaf) localStorage.setItem(SOUND_KEY, on ? '1' : '0');
  } catch (e) {}
  if (on) begin();
  else hush();
  stay();
}
/* told when it begins by itself, for the words on the page */
export function onChange(tell) {
  changed = tell;
}

/* a hidden page stands still, and is silent */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hush();
  else if (context) begin();
});
/* the same for a page that holds its picture still (main.js) */
export function rest(held) {
  if (held) hush();
  else if (context) begin();
}
if (on) stay();
if (deaf) begin();

/* another world is on the easel. What sounded goes on until it is known what sounds here, and goes over into it as
   slowly as all else (calm) */
export function enter(W) {
  world = W;
  place = mapping = null;
}

/* every frame: the eye {x, y, z, yaw} and the page's time, which the wind and the waves go by */
/* skyNow: the weather of the moment, in a day that passes (else the world's own); showerNow: the shower that crosses the
   land, where one does (curtain.js) */
let sky = null,
  shower = null;
export function listen(eye, now, skyNow, showerNow = null) {
  sky = skyNow;
  shower = showerNow;
  if (!on || !context || !world) return;
  if (making || !place) {
    const until = performance.now() + SPEND;
    if (!place && !mapping) mapping = survey(world);
    while (performance.now() < until && (mapping || making)) {
      const step = (mapping || making).next();
      if (!step.done) continue;
      if (mapping) {
        place = step.value;
        mapping = null;
      } else making = null;
    }
  }
  if (!voices || !place || context.state !== 'running' || document.hidden) return;
  const when = context.currentTime;
  if (!was || when - last >= TICK) tell(eye, now, when);
}
/* the levels from a moment of the sound's own clock on. (For itself in the bench: there the clock stands still while the
   frames are painted back to back) */
export function tell(eye, now, when) {
  was = calm(was, heard(place, eye, now, sky, shower), when - last);
  last = when;
  if (!open) voices.open(when);
  open = true;
  voices.set(was, when);
}

/* for the console and the bench: how it stands */
export const state = () => ({
  on, open, was, context, ready: !!voices && !!place, runs: context ? context.state : 'none',
  at: context ? context.currentTime : 0
});
