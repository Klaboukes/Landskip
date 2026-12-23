// THE WAIT for a world: the logo is painted on a ground in the colours of that world (coming.js) while it is made (wait.css
// has how, and why it is the browser that moves it and not this script). Here only when it begins, when it is whole, and
// when it goes.
//
// It begins when a world is asked for, as the ground comes over the picture: a second before the page stands still, and
// the browser has to have taken the animations over by then. A visit with a number in its address begins with it: there
// index.html has set `waits` itself, and `fresh`, and the logo is painted on a plain ground while the scripts still come.
// Once they are there the colours come over that ground (`tinted`), and main.js makes the world when `taken` says that the
// browser has them in hand. Nothing of the canvas shows till then, which has no colour yet.

const root = document.documentElement,
  has = name => root.classList.contains(name),
  WHOLE = 3050, /* milliseconds after which the logo is whole and has stood a moment: the round in wait.css */
  TAKEN = 250, /* milliseconds in which the browser has surely painted a frame of it */
  COVERS = 1150, /* milliseconds in which its colours lie over the whole picture: wait-paint in wait.css */
  TINTS = 1000, /* milliseconds in which the colours come on a visit that begins so: wait-tint in wait.css */
  GOES = 900; /* milliseconds in which it goes: the transition of #wait in wait.css */
/* began, tinted: when, by the page's clock; a visit that begins with the logo began at 0. asked: the colours of a wait that
   has yet to begin */
let began = has('waits') ? 0 : -WHOLE,
  tinted = -TINTS,
  going = 0,
  leaves = false,
  asked = null;

const css = colour => `rgb(${colour.map(part => Math.round(part * 255)).join()})`;
/* colours: of the world that is asked for (coloursOf in coming.js) */
export function begin(colours) {
  if (has('fresh') && has('waits') && !has('tinted')) {
    colourIn(root, colours);
    root.classList.add('tinted');
    tinted = performance.now();
    return;
  }
  /* it is still going from the world before: begun now, its strokes would be gone at once. After that, then */
  if (leaves || going) {
    asked = colours;
    return;
  }
  start(colours);
}
export function colourIn(element, {ground, light, dark}) {
  const set = (name, value) => element.style.setProperty?.(name, value);
  ['--top', '--middle', '--foot'].forEach((name, i) => set(name, css(ground[i])));
  set('--pale', dark ? 1 : 0);
  /* the light in the strokes is white: on a dark ground as much of it would glare */
  set('--strokes', (0.25 + 0.75 * Math.min(1, Math.max(0, (light - 0.25) / 0.35))).toFixed(2));
}
function start(colours) {
  asked = null;
  if (has('waits')) return;
  colourIn(root, colours);
  /* asked for its size, the page notes that the wait before is over. Without it that one's round simply went on, and the logo
     faded in the middle of the new one (Firefox, 2026-12-23) */
  void root.offsetWidth;
  root.classList.add('waits');
  began = performance.now();
}

/* has it begun, and has the browser its animations in hand? Over a picture its colours have to lie as well: the canvas takes
   its new ground in one step as the world is made */
export const taken = () =>
  !asked && (has('fresh') ? performance.now() - tinted >= TAKEN : performance.now() - began >= COVERS);
/* has it been painted whole? Until then the world that is made waits under the ground (main.js) */
export const whole = () =>
  !asked && performance.now() - began >= WHOLE && performance.now() - tinted >= TINTS;

/* the ground lifts. The strokes go on being painted while the logo goes: stopped, they would stand whole at once.
   It goes from the next frame on, not from this one: this may be the frame in which the world was made, and a browser
   counts the time of a transition from the frame's beginning, seconds ago. The logo was gone in one frame (Firefox,
   2026-12-23) */
export function end() {
  asked = null;
  if (leaves || !has('waits')) return;
  leaves = true;
  requestAnimationFrame(() => {
    leaves = false;
    root.classList.add('waited');
    root.classList.remove('waits');
    going = setTimeout(() => {
      going = 0;
      root.classList.remove('waited', 'fresh', 'tinted');
      if (asked) start(asked);
    }, GOES + 100);
  });
}
/* there is no world to wait for */
export const none = () => root.classList.remove('waits', 'fresh');
