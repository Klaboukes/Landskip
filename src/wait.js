// THE WAIT for a world: the logo is painted on the pale ground while the world is made (wait.css has how, and why it is
// the browser that moves it and not this script). Here only when it begins, when it is whole, and when it goes.
//
// It begins when a world is asked for, as the ground comes over the picture: a second before the page stands still, and
// the browser has to have taken the animations over by then. For the first world of a visit that is too late, for it is
// made in the first frame: there index.html has set `waits` itself, as soon as it saw a number in the address.

const root = document.documentElement,
  WHOLE = 2950, /* milliseconds after which the logo is whole and has stood a moment: the round in wait.css */
  GOES = 900; /* milliseconds in which it goes: the transition of #wait in wait.css */
/* began: when, by the page's clock; a visit that begins with the logo began at 0 */
let began = root.classList.contains('waits') ? 0 : -WHOLE,
  going = 0,
  leaves = false,
  asked = false;

/* after: so many milliseconds from now (the globe of the opening takes longer to go than a world does: begun at once,
   the first stroke was painted over the last of it) */
export function begin(after = 0) {
  /* or it is still going from the world before: begun now, its strokes would be gone at once. After that, then */
  if (after || leaves || going) {
    asked = true;
    if (after) setTimeout(() => asked && !leaves && !going && start(), after);
    return;
  }
  start();
}
function start() {
  asked = false;
  if (root.classList.contains('waits')) return;
  root.classList.add('waits');
  began = performance.now();
}

/* has it been painted whole? Until then the world that is made waits under the ground (main.js). asked: it has yet to
   begin */
export const whole = () => !asked && performance.now() - began >= WHOLE;

/* the ground lifts. The strokes go on being painted while the logo goes: stopped, they would stand whole at once.
   It goes from the next frame on, not from this one: this may be the frame in which the world was made, and a browser
   counts the time of a transition from the frame's beginning, seconds ago. The logo was gone in one frame (Firefox,
   2026-12-23) */
export function end() {
  asked = false;
  if (leaves || !root.classList.contains('waits')) return;
  leaves = true;
  requestAnimationFrame(() => {
    leaves = false;
    root.classList.add('waited');
    root.classList.remove('waits');
    going = setTimeout(() => {
      going = 0;
      root.classList.remove('waited');
      if (asked) start();
    }, GOES + 100);
  });
}
