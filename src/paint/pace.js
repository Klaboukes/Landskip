// The picture a machine can carry (step 65): how rich it is painted (the scale in paint.js), with how many pixels, and
// whether sixty frames a second hold. It is found by measuring, never by the name of a card.
//
// What gives way, and in which order, was measured on 2026-12-22: first pixels (0.65 of them to a side
// save a quarter of a frame), then strokes of what stands far off. The mirror and the low growth save next to nothing
// and are left alone.
// The number of pixels is set only while the canvas is bare, so that no picture grows soft before one's eyes; strokes
// fade, and may give way at any time. Richer it becomes only as a new world is painted on.
import * as paint from './paint.js';

/* The rungs, from rich to poor. strokes: the scale. pixels: how many of the standard's, side by side. cost: what a
   frame takes, the standard's being 1: the dearest of the worlds measured above the standard, their middle below it */
const RUNGS = [
    {strokes: 4, pixels: 1, cost: 1.42},
    {strokes: 2, pixels: 1, cost: 1.22},
    {strokes: 1, pixels: 1, cost: 1},
    {strokes: 1, pixels: 0.8, cost: 0.85},
    {strokes: 1, pixels: 0.65, cost: 0.77},
    {strokes: 0.6, pixels: 0.65, cost: 0.66},
    {strokes: 0.35, pixels: 0.6, cost: 0.57},
    {strokes: 0.2, pixels: 0.5, cost: 0.5}
  ],
  STANDARD = RUNGS[2],
  /* The rungs above the standard on a screen with more pixels than the standard picture has (finer: how many in the
     place of one, side by side). There finer pixels come before strokes: at 3840x2160 1.5 cost as much as all the
     strokes, and were seen in every edge, where the strokes were hardly seen (2026-12-22) */
  LARGER = [
    {strokes: 4, pixels: 1, finer: 2, cost: 2.2},
    {strokes: 1, pixels: 1, finer: 2, cost: 1.85},
    {strokes: 1, pixels: 1, finer: 1.5, cost: 1.3}
  ],
  /* what strokes alone make of the cost, in a world that has its pixels already */
  STROKES = [[4, 1.42], [2, 1.22], [1, 1], [0.6, 0.88], [0.35, 0.8], [0.2, 0.74]];
/* In milliseconds, of the 33 a frame has at thirty a second. ROOM: what a rung may be expected to take, to be chosen */
const ROOM = 20;
/* from the richest to the poorest, on this screen */
const ladder = () => (paint.finerScreen() > 1.2 ? [...LARGER, ...RUNGS.slice(2)] : RUNGS);
/* what the watcher chose with the key: null is what the machine carries. words: what the panel says of it */
export const CHOICES = [
  {name: 'auto', rung: null, words: 'As rich a picture as this machine carries'},
  {name: 'standard', rung: () => STANDARD, words: 'The standard picture'},
  {name: 'more', rung: () => ladder()[1], words: 'A richer picture'},
  {name: 'all', rung: () => ladder()[0], words: 'The richest picture'},
  {name: 'fewer', rung: () => RUNGS[6], words: 'A lighter picture, for a slow machine'}
];
const CHOICE_KEY = 'paintedworld.strokes',
  COST_KEY = 'paintedworld.cost';
const recall = key => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
};
const remember = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch (e) {}
};
/* ?scale=1 paints on that scale for this visit, and measures nothing (the bench). ?slow=3 paints every frame three
   times more than it is shown, which makes a slow machine of a fast one, to try all this on */
const query = new URLSearchParams(location.search),
  fixed = +query.get('scale') || 0;
export const slow = Math.max(0, Math.round(+query.get('slow') || 0));

let choice = CHOICES.find(entry => entry.name === recall(CHOICE_KEY)) || CHOICES[0],
  /* what a frame of the standard took here, in ms, in the last three worlds that were measured, this one the last */
  costs = (recall(COST_KEY) || '').split(' ').map(Number).filter(cost => cost > 0).slice(-3),
  own = false, // the last of them is this world's
  guess = 0, // before any world was measured: a first guess
  rung = STANDARD,
  aim = 1, // the scale it is on its way to
  sixty = false,
  clock = 0, // the seconds of this world
  bare = false, // the canvas is kept bare, to be asked the first question
  lateTimes = [],
  probe = null;
/* what was found, for the console */
const found = [],
  pixel = new Uint8Array(4);

const costOfStrokes = strokes => STROKES.find(entry => entry[0] <= strokes)[1];
/* what the picture takes that is painted now, the standard's being 1 */
const share = () => (rung.cost * costOfStrokes(aim)) / costOfStrokes(rung.strokes);
/* the richest rung that is expected to fit. With sixty frames asked for none above the standard: there the strokes
   would take the time the frames need */
function carried() {
  /* nor on a guess */
  const rungs = ladder(),
    from = sixty || !costs.length ? rungs.indexOf(STANDARD) : 0;
  return rungs.slice(from).find(entry => entry.cost * known() <= ROOM) || rungs[rungs.length - 1];
}
const wanted = () => (choice.rung ? choice.rung() : carried());
function paintWith(next) {
  rung = next;
  aim = next.strokes;
  paint.setPixels(next.pixels, next.finer);
  paint.setScale(aim);
}
/* what a frame of the standard takes: of three worlds the second dearest, for worlds differ, and once in a while the
   machine was busy with something else; that one is not to make the picture poor for days */
const known = () => (costs.length < 3 ? Math.max(guess, ...costs) : [...costs].sort((a, b) => a - b)[1]);
function learn(cost, how) {
  if (own) costs.pop();
  costs = [...costs, cost].slice(-3);
  own = true;
  guess = 0;
  remember(COST_KEY, costs.map(each => each.toFixed(1)).join(' '));
  found.push(how + ' ' + cost.toFixed(1));
}

/* THE MEASURE: the same frame some times over, and the card waited for once, at the end; for in the running picture
   the processor and the card work side by side, and a frame that is waited for by itself reads the sum of the two (24
   ms for the mangrove's 10). That takes a tenth of a second, so it is done when the canvas is bare and still, between
   two worlds: nobody sees it. */
function finish() {
  const gl = paint.debug.renderer.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
}
const BATCH = 8;
function measured(paintAgain) {
  let best = 1e9;
  finish();
  /* the first time wakes the card */
  for (let i = 0; i < 2 && best > 1; i++) {
    const began = performance.now(),
      frames = best > 60 && i ? 2 : BATCH;
    for (let k = 0; k < frames; k++) paintOnce(paintAgain);
    finish();
    best = Math.min(best, (performance.now() - began) / frames);
  }
  return best;
}
const paintOnce = paintAgain => {
  for (let i = 0; i <= slow; i++) paintAgain();
};
/* a world is left, with the canvas bare: the next one is chosen for by what this one took */
export function leaves(paintAgain) {
  if (choice.rung || fixed || clock < SETTLED) return;
  learn(measured(paintAgain) / share(), 'left');
}
/* a world is laid on the bare canvas: the one moment at which pixels change, and at which it may become richer */
export function opens(wishSixty) {
  sixty = wishSixty;
  clock = 0;
  own = false;
  lateTimes = [];
  probe = null;
  if (fixed) {
    paint.setScale(fixed);
    return;
  }
  paintWith(wanted());
  bare = !choice.rung && !costs.length;
}
/* A machine never measured is asked what the bare ground and the sky take, before anything is seen of its first world:
   BARE_SHARE of a standard frame, more or less (6.9 ms of the mangrove's 10 here). It is a rough guess, on the side of
   the full picture: the world itself is measured when it is left. The canvas stays bare meanwhile (main.js) */
const BARE_SHARE = 0.6;
export const holdsCanvas = () => bare;
export function asks(paintAgain) {
  bare = false;
  if (!paintAgain) return;
  guess = measured(paintAgain) / BARE_SHARE;
  found.push('bare ' + guess.toFixed(1));
  paintWith(carried());
}

/* After each frame of the page: gap, how long after the one before it came; late, whether that was too long; began,
   when the page set to work on it. Once the world is painted on (SETTLED), and frames keep coming late (LATE of them
   in three seconds), the next few are waited for, and if they are slow in themselves (SLOW: the processor and the
   card one after the other) the strokes far off give way, a step at a time. They do not come back in that world */
const SETTLED = 9,
  LATE = 8,
  SLOW = 26,
  POOREST = STROKES[STROKES.length - 1][0];
export function painted(gap, late, began, paintAgain) {
  for (let i = 0; i < slow; i++) paintAgain();
  clock += gap / 1000;
  if (fixed || clock < SETTLED) return;
  if (late && gap < 240) lateTimes.push(clock);
  lateTimes = lateTimes.filter(at => clock - at < 3);
  if (probe) {
    finish();
    probe.push(performance.now() - began);
    if (probe.length < 6) return;
    const took = probe.sort((a, b) => a - b)[1],
      next = STROKES.find(entry => entry[0] < aim);
    probe = null;
    lateTimes = [];
    if (took < SLOW) return;
    found.push('late, ' + took.toFixed(0) + ' at ' + aim);
    /* it took more than was expected of it: the next world begins at least a rung poorer */
    if (!choice.rung) learn(Math.max(known(), (ROOM + 0.5) / share()), 'late');
    aim = next[0];
  } else if (lateTimes.length >= LATE && paint.scale === aim && aim > POOREST) probe = [];
}
/* the scale on its way: a quarter of itself in a second, so that strokes fade and none go */
const PACE = 0.25;
export function move(dt) {
  if (fixed || paint.scale === aim) return;
  const step = Math.exp(PACE * dt);
  paint.setScale(aim > paint.scale ? Math.min(aim, paint.scale * step) : Math.max(aim, paint.scale / step), aim);
}
/* the next choice, by the key. The strokes go there softly; the pixels follow with the next world */
export function choose() {
  choice = CHOICES[(CHOICES.indexOf(choice) + 1) % CHOICES.length];
  remember(CHOICE_KEY, choice.name);
  aim = wanted().strokes;
  probe = null;
}
export const words = () => choice.words;
/* for the counter, and for the console */
export const state = () => ({
  fixed, choice: choice.name, strokes: +paint.scale.toFixed(2), aim, pixels: rung.pixels * (rung.finer || 1), known: +known().toFixed(1), found
});
