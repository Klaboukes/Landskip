// The window: which world is on the easel, the eye that drifts over it, and the few words that show while the mouse
// moves.
import {makeWorld, kindOf, SCENES, SEA, TAU, clamp, lerp, smooth} from './world/world.js';
import {eye, spot, enter, ride, head, drag, back, park} from './eye/eye.js';
import * as paint from './paint/paint.js';
import {photograph, save} from './paint/photo.js';
import * as pace from './paint/pace.js';
import {lineup} from './plants/flora.js';
import {stand} from './plants/seabed.js';
import {TAN25, clear, through, hidden, sightOf, post} from './eye/sight.js';
import {census, herds, groups} from './animals/fauna.js';
import {shoalBy} from './animals/shoal.js';
import {goesUp} from './animals/rising.js';
import {comesOver} from './animals/skeins.js';
import {visit, visitOf, meet, names, send, tend, space, OWN, ponder, pondering, drop, wheel} from './eye/visit.js';
import {fill, mark, tone, caption, describe, count, say, turnTo, isOnTop, GUEST} from './ui.js';
import {placeNameOf} from './world/places.js';
import * as atlas from './atlas.js';
import * as wait from './wait.js';
import {coloursOf} from './paint/coming.js';
import {uniforms} from './paint/brush.js';
import {nears, shower} from './paint/curtain.js';
import * as sound from './sound/sound.js';

const cam = paint.cam,
  SEED_KEY = 'paintedworld.seed';
let W = null,
  now = 0,
  last = 0,
  veil = 1,
  coming = null, /* the colours of the world last asked for */
  nextWorld = 0; /* next: the number of the world that waits for the canvas to be bare */
const store = {
  get() {
    try {
      return localStorage.getItem(SEED_KEY);
    } catch (e) {
      return null;
    }
  },
  set(value) {
    try {
      localStorage.setItem(SEED_KEY, value);
    } catch (e) {}
  }
};
/* THE ADDRESS. '#57' is world 57. What happens in some worlds (SCENES in world.js) can be asked for by its name before
   the number: '#murmuration-57' is world 57 as a marsh where the starlings roost, '#murmuration' world 1 so. A number
   that gives it of itself needs no name. readAddress: what such words ask for, {seed, scene}, or null; worldTag: the
   words for the world on the easel */
const readAddress = text => {
  const match = /^#?(?:([a-z]+)-?)?(\d*)$/.exec(String(text || ''));
  if (!match || (match[1] && !Object.hasOwn(SCENES, match[1]))) return null;
  const seed = parseInt(match[2], 10);
  return seed > 0 ? {seed: seed, scene: match[1] || null} : match[1] ? {seed: 1, scene: match[1]} : null;
};
const named = world => world.scene && kindOf(world.seed).scene !== world.scene.kind,
  worldTag = world => (named(world) ? world.scene.kind + '-' : '') + world.seed,
  fromHash = () => readAddress(location.hash);

/* THE EYE. It goes round the land on its loop, or where the keys send it and then back (eye.js). Now and then it
   looks closer at something by itself: it leaves its loop a little for a place from which the animals stand clear,
   looks, and comes back (wander, below; the finding is visit.js's, the same as for a click on a name). A world may
   begin off the loop, at a group that the loop never shows (first in world.js): the eye stands there as the world is
   painted, looks closer once the animals have come, and then makes for its loop */
function setEye() {
  const lookState = ownLook;
  lookState.G = null;
  lookState.on = 0;
  lookState.wait = 25;
  lookState.first = null;
  sightOf(W);
  enter(W, stand, post);
  visitOf(W, lists);
  const first = W.eye.first;
  if (first && !lookState.off && OWN.roam > 0) {
    const dx = first.lx - first.x,
      dz = first.lz - first.z;
    park(first.x, first.z, first.y, Math.atan2(dx, -dz), Math.atan2(first.ly - first.y, Math.hypot(dx, dz)));
    lookState.first = groups()[first.g] || null;
  }
  place(0);
}
/* how far off the nearest animals are, birds in the air left out: near them a steered eye does not go faster. Of a
   great group some twelve are looked at, spread over it */
let companyIn = 0;
function nearestAnimal(x, y, z) {
  let nearest = 1e9;
  for (const {g: entry, list} of groups()) {
    if (entry.air) continue;
    for (let i = 0; i < list.length; i += Math.ceil(list.length / 12))
      nearest = Math.min(nearest, Math.hypot(list[i].x - x, list[i].y - y, list[i].z - z) || 1e9);
  }
  return nearest;
}
/* THE CURSOR STEERS while the eye flies ahead or back: its head turns to it (FOLLOW in eye.js). Only once the mouse has
   moved in the flight, or a cursor left at rest in a corner would turn it unasked; and not on an open panel. Sideways,
   up and down the view stays as it is, to set a picture right. steers: the mouse has moved so; rested: for how many
   seconds the eye has not flown */
const cursor = {x: 0, y: 0, steers: false, rested: 0};
const flies = () => eye.push[1] !== 0 && !atlas.isOn() && !(isOpen() && isAwake());
function followed(dt) {
  const flying = flies();
  cursor.rested = flying ? 0 : cursor.rested + dt;
  if (cursor.rested > 1) cursor.steers = false;
  const steers = flying && cursor.steers;
  paint.canvas.classList.toggle('steer', steers);
  if (!steers) return null;
  const perPixel = (2 * TAN25) / visit.zoom / innerHeight;
  return [Math.atan((cursor.x - innerWidth / 2) * perPixel), Math.atan((innerHeight / 2 - cursor.y) * perPixel)];
}
/* AT THE EDGE of what it may visit the eye bends off (alongRim in eye.js), which looks like a fault to whoever does not
   know why: it is said once, and again only when it has been away from there for some seconds. offRim: how many */
const OFF_RIM = 5;
let offRim = OFF_RIM;
function tellRim(dt) {
  if (eye.rim > 0.5) {
    if (offRim >= OFF_RIM) say('The edge of this world', 4);
    offRim = 0;
  } else if (eye.rim < 0.1) offRim += dt;
}
function place(dt) {
  if (eye.fixed) return;
  tend(dt, now); /* visit.zoom: the lens */
  if (eye.keys && (companyIn -= dt) <= 0) {
    companyIn = 0.3;
    eye.company = nearestAnimal(eye.x, eye.y, eye.z);
  }
  if (ride(dt))
    ownLook.wait = Math.max(
      ownLook.wait, 12
    ); /* it has just left its loop, steered or for a name: no look of its own soon after */
  cam.x = eye.x;
  cam.y = eye.y;
  cam.z = eye.z;
  tellRim(dt);
  wander(dt);
  eye.aim = followed(dt);
  head(dt, 0, 0, visit.zoom);
  cam.yaw = eye.yaw;
  cam.pitch = eye.pitch;
  cam.fov = (2 * Math.atan(TAN25 / visit.zoom) * 360) / TAU;
}

/* IT LOOKS CLOSER BY ITSELF. Back on its loop, after a while (OWN.every), it asks for a kind to look at and a place to
   look from (ponder in visit.js, a few milliseconds a frame); when one is found it goes there as calmly as it drifts
   (eye.calm; CALM in eye.js), looks, and joins its loop again. How far it leaves, how long it looks and how often: OWN
   in visit.js. For measuring, near.on says that it is at a look (from the moment it leaves until the lens opens),
   near.G at which group, near.why why the last one ended; near.off keeps it from looking */
function wander(dt) {
  const lookState = ownLook,
    state = visit;
  if (state.own && !eye.calm) state.own = false; /* someone took over */
  const atLook = state.own && state.ph && state.ph !== 'out' ? 1 : 0;
  if (lookState.on && !atLook) lookState.wait = OWN.every[0] + Math.random() * (OWN.every[1] - OWN.every[0]);
  lookState.on = atLook;
  if (state.own && state.p) {
    lookState.G = state.p.G || null;
    lookState.why = state.why;
  }
  if (lookState.off && (lookState.on || pondering())) drop('off');
  if (!eye.calm) lookState.first = null;
  if (state.ph || state.want || pondering()) return;
  /* at a spectacle it stays with that, and by the great school of a kelp forest (shoal.js) as long as that is near */
  const mayLook = () => !lookState.off && !nextWorld && !W.scene && !shoalBy();
  if (eye.calm) {
    /* out by itself: where the world began, or on its way back, calmly until it is all the way back */
    if (lookState.first && lookState.off)
      lookState.first = null; /* it may not look closer: it does not wait where it began */
    if (lookState.first) {
      if (mayLook() && !eye.pause && now - paint.startTime > OWN.first) {
        ponder(lookState.first, mayLook);
        lookState.first = null;
      }
      return;
    }
    if (eye.goal && eye.goal.park) {
      eye.goal = null;
      eye.idle = 7;
    } /* nothing to look at where the world began: it makes for its loop */
    if (back()) {
      eye.calm = false;
      state.own = false;
    }
  }
  /* it may leave again before its head is all the way back, once it is on its loop and near where the loop has it
   */
  if (
    !mayLook() ||
    !(OWN.roam > 0) ||
    eye.free ||
    eye.pause ||
    eye.keys ||
    eye.held ||
    Math.hypot(eye.px.d, eye.pz.d) > 6 ||
    Math.hypot(eye.gy.d, eye.gp.d) > 0.6
  )
    return;
  if ((lookState.wait -= dt) <= 0) {
    lookState.wait = 7;
    if (!due(now - paint.startTime)) ponder(null, mayLook);
  }
}

/* Is something about to happen in the world, or happening: a flock that rises (crowds.js), a line that passes over
   (passage.js), a shower that crosses the land (nears, curtain.js)? They are laid out for what the eye sees from its
   loop, and a look closer takes it off that for one to three minutes: it does not leave then. It does not turn to them
   either. BEFORE, AFTER: seconds. In a day that passes some do not come (comes: at this time): for those it does not
   wait */
const BEFORE = 130,
  AFTER = {crowd: 60, pass: 15};
function due(time) {
  const near = (at, period, after, comes) => {
    const until = (((at - time) % period) + period) % period,
      ago = period - until;
    return (until < BEFORE && comes(time + until)) || (time > at && ago < after && comes(time - ago));
  };
  return nears(time) || W.groups.some(
    ({crowd, band, pass}) =>
      (crowd && crowd.rises.some(at => near(at, crowd.period, AFTER.crowd, goesUp))) ||
      (band && band.rises.some(at => near(at, band.period, AFTER.crowd, goesUp))) ||
      (pass && pass.list.some(line => near(line.at, pass.period, AFTER.pass, at => comesOver(line, at))))
  );
}

const ownLook = {G: null, first: null, on: 0, wait: 25, why: '', off: false};

/* THE WORDS */
const $ = id => document.getElementById(id);
/* where one is, and the season, the hour and the weather there */
const hereNow = () => (paint.day && paint.hourWords) || W.sub,
  lineUnder = said => placeNameOf(W) + ' · ' + said;
function sayNow(said) {
  $('sub').textContent = lineUnder(said);
  $('now').textContent = said[0].toUpperCase() + said.slice(1);
}
function words() {
  $('title').textContent = W.title;
  sayNow(W.sub);
  describe(W, worldTag(W));
  lists();
  document.title = W.title + ' · Landskip';
  paint.canvas.setAttribute?.(
    'aria-label', `${W.title}, ${lineUnder(W.sub)}. A painted landscape; Tab shows its name and the buttons.`
  );
}
/* the two lists (ui.js writes them). A name is a button: it can be clicked once it is known that the eye can be sent
   there (visit.js reckons that in the first seconds of a world), and is plain text until then, or for good */
function lists() {
  const pick = entry => {
    if (!nextWorld) send(entry);
    togglePanel();
  };
  fill('fauna', names.who, W, pick);
  fill('flora', names.grows, W, pick);
  count(names, W, pick);
}
/* ?sky=night in the address gives every world of this visit that sky (SKIES in world.js: fair, before, behind, noon,
   grey, mist, rain, storm, snow, night), for looking at one; PW.sky('mist') opens the world that is on the easel again
   under it. Neither shows on the page */
/* ?view=low or high: every world of this visit opens on that view, where it has room for it (dips in world.js), in
   place of the one its seed gives. */
const askSky = new URLSearchParams(location.search).get('sky'),
  askView = new URLSearchParams(location.search).get('view');
/* A DAY THAT PASSES (step 59; day.js): the sun goes on from where the seed has it, down and up again in twenty minutes,
   in place of standing still. Off until it is turned on (in the settings), which is kept; ?day=1 or 0 in the address asks
   for it for that visit alone. DAY_STANDARD: what it is for who has never chosen. A world is painted for the one or the
   other: turned on or off, the next world has it, and the one on the easel stays as it is (the owner, 2026-12-22) */
const DAY_KEY = 'paintedworld.day',
  DAY_STANDARD = false,
  askDay = new URLSearchParams(location.search).get('day');
let dayPasses = (() => {
    if (askDay) return askDay !== '0';
    try {
      const kept = localStorage.getItem(DAY_KEY);
      return kept ? kept === '1' : DAY_STANDARD;
    } catch (e) {
      return DAY_STANDARD;
    }
  })();
/* a setting that is on or off, on its row */
const showSwitch = (id, on) => $(id).setAttribute('aria-checked', String(on)),
  showDay = () => showSwitch('passing', dayPasses);
function setDay(on) {
  dayPasses = on;
  showDay();
  try {
    localStorage.setItem(DAY_KEY, on ? '1' : '0');
  } catch (e) {}
}
function openWorld(seed) {
  const options = {...nextOptions};
  if (askView && !options.view) options.view = askView;
  W = makeWorld(seed, options);
  nextOptions = {};
  store.set(worldTag(W));
  noteSeen(W);
  lap = 0;
  lastEyeTime = null;
  if (location.hash.slice(1) !== worldTag(W)) history.replaceState(null, '', '#' + worldTag(W));
  paint.letDayPass(dayPasses);
  paint.setWorld(W, now);
  openedNow = now;
  if (tried) setFps(wished, false);
  pace.opens(wished > 30);
  setEye();
  words();
  tone(uniforms.uSky.value);
  sound.enter(W);
}
/* A NEW WORLD UNLIKE THE LAST ONES: a number is drawn until its region is none of the last six seen and its shape
   (LAYOUTS) neither of the last two; the worlds seen are kept between visits. Only which number is drawn is
   chosen this way: a number still gives the same world. If no such number comes up in some hundreds of throws, the
   shape is let go, then the region. HAPPENS_ONE_IN: one new world in so many is a number in whose world something
   happens (SCENES in world.js: the starlings), if none of the worlds seen last was: such numbers are one in some
   hundreds, and left to chance it would hardly be seen */
const SEEN_KEY = 'paintedworld.seen',
  REGIONS_AVOIDED = 6,
  SHAPES_AVOIDED = 2,
  HAPPENS_ONE_IN = 14;
let worldsSeen = (() => {
  try {
    const a = JSON.parse(localStorage.getItem(SEEN_KEY));
    return Array.isArray(a) ? a.filter(Array.isArray) : [];
  } catch (e) {
    return [];
  }
})();
function noteSeen(world) {
  worldsSeen = [[world.biome, world.layout, world.scene ? world.scene.kind : null], ...worldsSeen].slice(
    0, REGIONS_AVOIDED
  );
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(worldsSeen));
  } catch (e) {}
}
function freshSeed() {
  const roll = () => 1 + Math.floor(Math.random() * 999983),
    regionsSeen = worldsSeen.map(x => x[0]),
    layoutsSeen = worldsSeen.slice(0, SHAPES_AVOIDED).map(x => x[1]);
  if (Math.random() < 1 / HAPPENS_ONE_IN && !worldsSeen.some(x => x[2]))
    for (let i = 0; i < 20000; i++) {
      const seed = roll();
      if (kindOf(seed).scene) return {seed: seed};
    }
  for (let i = 0; i < 600; i++) {
    const seed = roll(),
      kind = kindOf(seed);
    if (regionsSeen.includes(kind.biome)) continue;
    if (i < 300 && layoutsSeen.includes(kind.layout)) continue;
    return {seed: seed};
  }
  return {seed: roll()};
}
/* opt may name a biome, a layout, a season or a part of the region (parts.js) to have in that world, for looking at one
   kind: PW.another(7,{biome:'reef',layout:'bank'}), PW.another(7,{biome:'japan',part:'sado'}) */
let nextOptions = {};
/* ON BY ITSELF: once the eye has gone its loop round (eye.period, counted only while it goes along it), another
   world is painted, when the eye is back on its loop and nobody is looking at the page's own things or steering. The
   watcher may stay in every world (the settings), which is kept */
const AUTO_KEY = 'paintedworld.moveon';
let lap = 0,
  lastEyeTime = null,
  onward = (() => {
    try {
      return localStorage.getItem(AUTO_KEY) !== '0';
    } catch (e) {
      return true;
    }
  })();
const showOnward = () => showSwitch('onward', onward);
function setOnward(v) {
  onward = v;
  showOnward();
  try {
    localStorage.setItem(AUTO_KEY, v ? '1' : '0');
  } catch (e) {}
}
/* THE SOUND (src/sound/): off until it is turned on (M, or its icon), which is kept */
const showSound = () => $('bsound').setAttribute('aria-pressed', String(sound.isOn()));
function toggleSound() {
  sound.toggle();
  showSound();
}
function countRound() {
  if (!W || nextWorld || eye.fixed) return;
  const delta = eye.t - lastEyeTime;
  if (lastEyeTime !== null && delta > 0 && delta < 2) lap += delta;
  lastEyeTime = eye.t;
  if (
    onward &&
    lap >= eye.period &&
    !eye.pause &&
    !eye.free &&
    !eye.calm &&
    !eye.hand &&
    !eye.keys &&
    !eye.held &&
    !visit.ph &&
    !atlas.isOn() &&
    !isAwake()
  )
    another();
}
function another(seed, opt) {
  if (nextWorld) return;
  if (isOpen()) togglePanel();
  if (seed) {
    nextWorld = seed;
    nextOptions = opt || {};
  } else {
    nextWorld = freshSeed().seed;
    nextOptions = {};
  }
  if (askSky && !nextOptions.sky) nextOptions = {...nextOptions, sky: askSky};
  /* the canvas goes to a ground in the colours of that world, and on it the logo is painted while it is made (wait.js) */
  coming = coloursOf(nextWorld, nextOptions);
  wait.begin(coming);
}

/* what stands over the picture shows as long as the mouse moves and some three seconds after; an open panel, which
   is read with the mouse at rest, some fifteen (a finger does not move over the page: six, and twenty). An
   open panel that has gone shows again with the rest. PANELS: each with what opens it */
let wakeTimer = 0;
const PANELS = {about: 'babout', more: 'bmore'},
  isOpen = panel => (panel ? [panel] : Object.keys(PANELS)).some(id => $(id).classList.contains('open')),
  isAwake = () => document.body.classList.contains('awake');
const isTouch = () => document.body.classList.contains('touch');
/* stirredAt: when somebody last did something, the beginning of the visit included; staysUntil: what shows may not go
   before */
let wokeAt = 0,
  stirredAt = performance.now(),
  staysUntil = 0;
function awake(atLeast = 0) {
  const t = performance.now();
  if (!isAwake()) wokeAt = t;
  if (!atLeast) stirredAt = t;
  staysUntil = Math.max(staysUntil, t + atLeast);
  document.body.classList.add('awake');
  clearTimeout(wakeTimer);
  wakeTimer = setTimeout(
    () => document.body.classList.remove('awake'),
    Math.max(staysUntil - t, isTouch() ? (isOpen() ? 20000 : 6000) : isOpen() ? 15000 : 3200)
  );
}
/* A WORLD OPENS: its name, its region and its season show by themselves, and stay long enough to be read (the owner,
   2026-12-23): they came with the mouse alone, three seconds, and whoever asked for a world with a key or a click had
   lost them before the ground had lifted. Only for somebody who is there: a world that comes by itself after a round,
   with nobody at the mouse, keeps its picture clear. While the logo is painted nothing stands over it (wait.css) */
const GREETS = 9000,
  IS_THERE = 20000;
function greet() {
  if (performance.now() - stirredAt < IS_THERE) awake(GREETS);
}
/* the tap that wakes the buttons is not yet a tap on one of them. And a button that was clicked does not keep the
   keyboard: the next Space would click it again, in place of holding the eye */
document.addEventListener(
  'click',
  e => {
    if (e.detail) e.target.closest('button')?.blur();
    if (e.detail && isTouch() && !atlas.isOn() && performance.now() - wokeAt < 450 && e.target.closest('.ui')) {
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
for (const eventName of ['touchstart', 'focusin']) addEventListener(eventName, () => awake(), {passive: true});
/* a mouse that steers does not bring the buttons over the picture (followed) */
addEventListener(
  'mousemove',
  e => {
    const moved = Math.hypot(e.clientX - cursor.x, e.clientY - cursor.y);
    cursor.x = e.clientX;
    cursor.y = e.clientY;
    if (!isTouch() && flies()) {
      stirredAt = performance.now();
      if (moved > 0) cursor.steers = true;
    } else awake();
  },
  {passive: true}
);
document.documentElement.addEventListener?.('mouseleave', () => {
  cursor.steers = false;
});
/* one panel at a time; what opens it puts it away as well, unless it asks for another leaf of it, and shows one that was
   open and had gone. No id: the open one is put away. The body says which one is open (with-about, with-more), for the
   styles that put away what it lies over: they could ask with :has(), but a Firefox older than 121 does not know that.
   And what is said of a button is set as an attribute: the same Firefox, older than 119, has no ariaExpanded to set */
function togglePanel(id, leaf) {
  const seen = !!id && isOpen(id) && (isAwake() || atlas.isOn()),
    opening = !!id && !(seen && (!leaf || isOnTop(leaf)));
  if (opening && leaf) turnTo(leaf);
  for (const [panel, opener] of Object.entries(PANELS)) {
    const isShown = opening && panel === id;
    $(panel).classList.toggle('open', isShown);
    document.body.classList.toggle('with-' + panel, isShown);
    $(opener).setAttribute('aria-expanded', String(isShown));
  }
  awake();
}
$('bnew').onclick = () => another();
/* a click beside an open panel puts it away, but not the end of a drag. The buttons do what they say */
{
  let x = 0,
    y = 0,
    beside = false;
  /* beside is known as the button goes down: a row that opens the other panel has closed its own by the time of
     the click */
  addEventListener(
    'pointerdown',
    e => {
      x = e.clientX;
      y = e.clientY;
      beside = !e.target.closest?.('.panel.open, #bar, #name');
    },
    true
  );
  addEventListener('click', e => {
    if (e.detail && isOpen() && beside && Math.hypot(e.clientX - x, e.clientY - y) < 8) togglePanel();
  });
}
function toEarth() {
  if (isOpen()) togglePanel();
  if (W && !nextWorld) atlas.toggle();
}
function holdStill() {
  eye.pause = !eye.pause;
  space();
  /* the eye drifts so slowly that nobody sees it stop: it has to be said */
  say(eye.pause ? 'Standing still' : 'Drifting on');
}
$('babout').onclick = () => togglePanel('about');
$('bearth').onclick = toEarth;
$('bhold').onclick = holdStill;
$('bsound').onclick = toggleSound;
$('bmore').onclick = () => togglePanel('more', isOpen('more') ? null : 'settings');
$('onward').onclick = () => setOnward(!onward);
$('passing').onclick = () => setDay(!dayPasses);
$('pace').onclick = () => setFps(wished > 30 ? 30 : 60);
$('strokes').onclick = () => {
  pace.choose();
  showStrokes();
};
/* THE KEYS. Those that steer go by their place on the keyboard (code), so that they lie the same under the hand where
   the letters do not; the others by their letter, or by their place where the keyboard writes no Latin ones. With Ctrl,
   Alt or the Windows key a key is the browser's. The letters move the eye, the arrows turn its head.
   keysDown: those held now */
const RIGHT = 0,
  AHEAD = 1,
  UP = 2,
  TURN = 3,
  TILT = 4,
  STEER = {
    KeyW: [AHEAD, 1], KeyS: [AHEAD, -1], KeyD: [RIGHT, 1], KeyA: [RIGHT, -1], KeyE: [UP, 1], KeyQ: [UP, -1],
    ArrowUp: [TILT, 1], ArrowDown: [TILT, -1], ArrowRight: [TURN, 1], ArrowLeft: [TURN, -1]
  },
  keysDown = new Set();
function steer() {
  const sums = [0, 0, 0, 0, 0];
  for (const code of keysDown) {
    const [way, amount] = STEER[code];
    sums[way] = clamp(sums[way] + amount, -1, 1);
  }
  eye.tilt = sums.pop();
  eye.turn = sums.pop();
  eye.push = sums;
  eye.keys = keysDown.size > 0;
}
/* what Space will do next, on its icon */
let holdShown = null;
const showHold = () => {
  if (holdShown === eye.pause) return;
  holdShown = eye.pause;
  $('bhold').setAttribute('aria-pressed', String(holdShown));
  $('bhold').setAttribute('aria-label', holdShown ? 'Drift on' : 'Hold still');
};
const letAllGo = () => {
  keysDown.clear();
  steer();
};
/* few, for what is done often; all that is set once is in the settings (the owner, 2026-12-22) */
const KEYS = {
  n: () => another(),
  g: toEarth,
  i: () => togglePanel('about'),
  h: () => togglePanel('more', 'keys'),
  '?': () => togglePanel('more', 'keys'),
  escape: () => {
    if (isOpen()) togglePanel();
    else atlas.escape();
  },
  ' ': holdStill,
  p: () => takePhoto(),
  m: () => {
    toggleSound();
    awake();
  },
  f: () => {
    const none = () => say('This browser does not allow a full screen');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(none);
    else none();
  }
};
/* where the page is a guest it may save no file, and the full screen is its host's */
if (GUEST) for (const key of ['p', 'f']) delete KEYS[key];
addEventListener('keydown', e => {
  stirredAt = performance.now();
  if (e.key === 'Tab') awake();
  if (e.ctrlKey || e.altKey || e.metaKey) {
    letAllGo();
    return;
  }
  const key = e.key.length > 1 || /[ a-z?]/i.test(e.key) ? e.key.toLowerCase() : e.code.slice(3).toLowerCase();
  /* a button that Tab has come to is clicked by these */
  if ((key === ' ' || key === 'enter') && e.target?.closest?.('button, a')) return;
  if (atlas.isOn() && !atlas.allows(key)) return;
  if (STEER[e.code]) {
    keysDown.add(e.code);
    steer();
    e.preventDefault();
    return;
  }
  if (KEYS[key] && !e.repeat) KEYS[key]();
  if (key === ' ') e.preventDefault();
});
/* a row with a key does what its key does (on a phone two of them are in the settings); a cross puts its panel away */
for (const button of document.querySelectorAll?.('[data-press]') || [])
  button.onclick = () => KEYS[button.dataset.press]();
for (const button of document.querySelectorAll?.('.shut') || []) button.onclick = () => togglePanel();
addEventListener('keyup', e => {
  if (keysDown.delete(e.code)) steer();
});
/* a key let go while another window has the keyboard is never heard of */
addEventListener('blur', letAllGo);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) letAllGo();
});
addEventListener('hashchange', () => {
  const asked = fromHash();
  if (asked && (!W || location.hash.slice(1) !== worldTag(W)))
    another(asked.seed, asked.scene ? {scene: asked.scene} : null);
});
{
  const canvas = paint.canvas;
  /* one finger, or the left button, drags; a button that opens a menu is never heard to come up again. Two fingers draw
     the lens in as they part, as many times as they part, and open it as they close; meanwhile they do not drag. The one
     that stays drags on from where it lies. fingers: where each of them is, by its number, or the mouse */
  const fingers = new Map(),
    LEAST = 60 /* pixels: two that lie nearer count as so far apart, or a hair between them would be a leap of the lens */,
    apart = () => {
      const [one, other] = fingers.values();
      return Math.max(LEAST, Math.hypot(one.x - other.x, one.y - other.y));
    };
  canvas.addEventListener('pointerdown', e => {
    if (atlas.isOn() || fingers.size === 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    fingers.set(e.pointerId, {x: e.clientX, y: e.clientY});
    eye.held = true;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', e => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    if (e.pointerType === 'mouse' && !(e.buttons & 1)) return release(e);
    const before = fingers.size === 2 ? apart() : 0,
      moveX = e.clientX - finger.x,
      moveY = e.clientY - finger.y;
    finger.x = e.clientX;
    finger.y = e.clientY;
    if (before) {
      const drawn = Math.log(apart() / before);
      if (drawn) wheel(drawn);
      return;
    }
    const radiansPerPixel = (cam.fov * Math.PI) / 180 / innerHeight;
    drag(-moveX * radiansPerPixel, moveY * radiansPerPixel);
  });
  const release = e => {
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    eye.held = false;
    canvas.classList.remove('drag');
  };
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(end, release);
}
/* the wheel: the lens. A notch of a mouse is some 100 (Firefox may count it in lines), a finger on a pad sends many
   small ones; with Ctrl it is the browser's own */
paint.canvas.addEventListener(
  'wheel',
  e => {
    if (e.ctrlKey || atlas.isOn()) return;
    e.preventDefault();
    wheel(-clamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 300 : 1), -240, 240) * 0.0016);
  },
  {passive: false}
);
/* a canvas that is given another size is empty until it is painted: the next tick paints, also one that thirty frames a
   second would pass over (emptied) */
let emptied = false;
addEventListener('resize', () => {
  if (still) resized = true;
  else {
    paint.resize();
    emptied = true;
  }
});
/* A PHOTOGRAPH (P, or its row in the panel; photo.js): the moment that is on the canvas, painted finer and saved
   as a file, whose name says which world it is. The picture stands still for the seconds that takes (still), and then goes on as if no
   time had passed: no step of the eye is longer for it. resized: the window was, meanwhile */
let still = false,
  resized = false;
const photoRows = busy => {
  for (const row of document.querySelectorAll('[data-press=p]')) row.disabled = busy;
};
async function takePhoto() {
  if (still || !W) return;
  if (nextWorld || veil > 0) {
    say('First the world has to be painted');
    return;
  }
  still = true;
  photoRows(true);
  say('Painting the photograph…', 0);
  let done = false;
  try {
    const sheet = await photograph(),
      name = `Landskip world ${worldTag(W)}, ${W.title}, ${W.where}.jpg`.replace(/[\\/:*?"<>|]+/g, ' ');
    if (sheet) done = !!(await save(sheet, name));
  } catch (error) {
    console.error(error);
  } finally {
    still = false;
    previousStamp = accumulated = owed = lastPainted = 0;
    photoRows(false);
    say(done ? 'The photograph is saved' : 'The photograph could not be made on this machine', done ? 4 : 9);
    if (resized) {
      paint.resize();
      emptied = true;
    }
    resized = false;
  }
}

/* THE FRAMES: thirty a second is enough for a slow picture, and leaves the machine to other work. Time is counted while
   the page is shown; a hidden page stands still. A machine with power to spare can be given sixty (in the settings),
   which it keeps where they come (wished): if too many are late for some seconds the world goes on at thirty (tried),
   and the next one is tried at sixty again. ?fps=60 in the address asks for a rate for that visit alone. */
const FPS_KEY = 'paintedworld.fps',
  fpsOf = v => Math.min(120, Math.max(10, +v || 30)),
  askFps = new URLSearchParams(location.search).get('fps');
let wished = fpsOf(
    askFps ||
      (() => {
        try {
          return localStorage.getItem(FPS_KEY);
        } catch (e) {
          return null;
        }
      })()
  ),
  fps = wished,
  frameMs = 1000 / fps,
  accumulated = 0,
  owed = 0,
  previousStamp = 0,
  tried = false;
function setFps(rate, keep = true) {
  wished = fpsOf(rate);
  tried = false;
  setRate(wished);
  if (keep)
    try {
      localStorage.setItem(FPS_KEY, String(wished));
    } catch (e) {}
}
function setRate(rate) {
  fps = rate;
  frameMs = 1000 / fps;
  accumulated = owed = 0;
  gaps.length = 0;
  showSwitch('pace', wished > 30);
  if (!document.querySelector) return;
  $('pace').querySelector('small').textContent = wished > fps ? 'too many for this world: here ' + fps : '';
}
/* does the frame that is painted now come late? tick: how often the screen asks for one, the quickest it has been seen
   to; a frame can only come on a tick. lastPainted: when the one before it came */
let tick = 40,
  lastPainted = 0;
const ticks = [],
  gaps = [];
function countTick(gap) {
  ticks.push(gap);
  if (ticks.length < 31) return;
  tick = clamp(Math.min(tick, ticks.sort((a, b) => a - b)[15]), 4, 40);
  ticks.length = 0;
}
const isLate = gap => gap > Math.ceil((frameMs - 1) / tick - 0.05) * tick * 1.1 + 0.5;
/* more than thirty asked for: one in eight late over four seconds, once the world is painted on, and it is not to be */
const SETTLED = 9;
function holdsRate(gap, late) {
  if (fps <= 30 || now - openedNow < SETTLED || gap > 240) return;
  gaps.push(late);
  if (gaps.length > fps * 4) gaps.shift();
  if (gaps.length >= fps * 3 && gaps.filter(Boolean).length > gaps.length / 8) {
    tried = true;
    setRate(30);
  }
}
const showStrokes = () => {
  if (document.querySelector) $('strokes').querySelector('span').textContent = pace.words();
};
/* on the machine it is made on, a page that stands open holds still while a speed bench runs (tools/aside.js), and goes on
   from the same moment. Not a page inside another: that is the bench's own */
let held = false;
if (['localhost', '127.0.0.1'].includes(location.hostname) && top === self && !GUEST)
  import('../tools/aside.js').then(({stepAside}) =>
    stepAside(wanted => {
      held = wanted;
      previousStamp = owed = lastPainted = 0;
      sound.rest(held);
    })
  );
function frame(stamp) {
  requestAnimationFrame(frame);
  if (still || held) return;
  if (!previousStamp) previousStamp = stamp;
  const elapsed = Math.min(stamp - previousStamp, 250);
  if (elapsed) countTick(elapsed);
  previousStamp = stamp;
  accumulated += elapsed;
  owed += elapsed;
  if (accumulated < frameMs - 1 && !emptied) return;
  emptied = false;
  /* the world is given the time that went by since it was last given any, and no more. `accumulated` only says when a
     frame is due: what it keeps over for the next frame was given to the world already, and was given twice where the
     screen's beat is not a whole part of the frame's (59.94 Hz, 50, 75, 144), so that all of it went up to half again
     as fast as it should and fell back in one frame */
  const dt = Math.min(owed, 100) / 1000;
  owed = 0;
  /* the page stands still from the frame in which a world is made: not before the logo is being painted. That is later than
     the ground on the first world of a visit, and on one asked for while the ground still lifted from the last.
     The globe goes on moving: it has its own time to go */
  if (nextWorld && !atlas.isOn() && (!W || veil + dt / 1.1 >= 1) && !wait.taken()) {
    lastPainted = 0;
    return;
  }
  accumulated = accumulated > frameMs * 3 ? 0 : Math.max(0, accumulated - frameMs);
  /* the canvas is bare: what a frame takes here is measured, of the world that is left, or of one just laid on */
  if (nextWorld && W && veil + dt / 1.1 >= 1) pace.leaves(paintAgain);
  if (pace.holdsCanvas()) pace.asks(veil > 0.9 ? paintAgain : null);
  /* the world is made, and the logo not yet whole: the world waits under the ground with its clock standing still, so
     that it is painted on from its first stroke when the ground lifts. Only here, in the frames of the screen: a world
     that is stepped by hand (PW.run, the checks) does not wait */
  if (W && !nextWorld && veil >= 1 && !wait.whole()) {
    lastPainted = 0;
    return;
  }
  if (W && !nextWorld && veil >= 1) greet(); /* the ground lifts from this frame on */
  const began = performance.now();
  step(dt);
  const gap = lastPainted ? stamp - lastPainted : 0,
    late = isLate(gap);
  lastPainted = stamp;
  if (!W || nextWorld) return;
  holdsRate(gap, late);
  /* strokes go before sixty frames: while more than thirty are asked for, late ones cost the rate and no strokes */
  pace.painted(gap, late && fps <= 30, began, paintAgain);
}
const paintAgain = () => paint.render(now, 0, true, true);
let tonedAt = 0,
  openedNow = 0;
/* THE EARTH (atlas.js) stands before the first world of a visit without a number, and has the canvas until one is chosen;
   later it is painted over the picture, which goes pale behind it */
atlas.setUp({
  choose(seed, scene) {
    another(seed, scene ? {scene} : null);
  },
  fresh: () => freshSeed().seed,
  shapes: () => worldsSeen.slice(0, SHAPES_AVOIDED).map(x => x[1]),
  here: () => ({biome: W.biome, part: W.part ? W.part.key : null}),
  title: () => W.title,
  waits: () => !!nextWorld
});
function step(dt) {
  now += dt;
  if (coming) paint.groundIn(coming.ground, dt);
  if (atlas.before(dt, nextWorld)) return;
  pace.move(dt);
  /* another world: the canvas goes to its ground, the new world is laid on it */
  if (nextWorld) {
    veil = Math.min(1, veil + dt / 1.1);
    if (veil >= 1) {
      if (!W) atlas.warm();
      /* a world that cannot be made is not tried again in every frame: the one there was stays, or the page says so */
      const asked = nextWorld;
      nextWorld = 0;
      try {
        openWorld(asked);
      } catch (error) {
        console.error(error);
        if (W) say('That world could not be made', 9);
        else window.sayWhy?.();
      }
    }
  } else if (veil > 0) {
    wait.end(); /* the ground lifts, and the logo goes with it */
    veil = Math.max(0, veil - dt / 1.6);
  }
  paint.setVeil(veil * veil * (3 - 2 * veil));
  place(dt);
  countRound();
  if (PW.chase) PW.chase(cam);
  sound.listen(cam, now, paint.day ? paint.skyNow : null, W && W.shower ? shower : null);
  paint.render(now, dt);
  if (paint.day && now - tonedAt > 2) {
    tonedAt = now;
    tone(uniforms.uSky.value);
    const said = hereNow();
    if ($('sub').textContent !== lineUnder(said)) sayNow(said);
    if (!isOpen() && meet()) lists(); /* not while somebody reads them */
  }
  atlas.after(dt);
  mark(visit.ph && visit.ph !== 'out' ? visit.e : null, visit.ph);
  caption(nextWorld || atlas.isOn() ? null : visit.e, visit.ph, now);
  showHold();
}
setFps(wished, false);
showStrokes();
showOnward();
showDay();
sound.onChange(showSound);
showSound();
try {
  paint.resize();
  {
    const asked = fromHash(),
      was = readAddress(store.get()),
      a = asked || (atlas.ALWAYS ? null : was);
    /* index.html has laid the ground of the globe already if the address has no number */
    for (const name of ['opening', 'earth']) document.documentElement.classList.toggle(name, !a);
    if (a) another(a.seed, a.scene ? {scene: a.scene} : null);
    else {
      wait.none(); /* an address that is no number: index.html took it for one */
      atlas.open(was);
    }
  }
  requestAnimationFrame(frame);
} catch (e) {
  console.error(e);
  window.sayWhy(); /* index.html */
}
/* a phone takes the graphics card away from a page when it is short of memory: what was painted is gone */
$('gl').addEventListener('webglcontextlost', () => window.sayWhy(true));
/* a picture of what the eye sees now, for showing the owner: the server (tools/serve.py) writes it as <name>.jpg
   outside the repo and gives its path back */
async function shot(name) {
  paint.render(now, 0);
  const blob = await new Promise(resolve => paint.debug.renderer.domElement.toBlob(resolve, 'image/jpeg', 0.9));
  return (await fetch('/shot?name=' + encodeURIComponent(name), {method: 'POST', body: blob})).text();
}
/* the eye set before a herd of a kind, for its picture: on the side the sun is, low, at a place the land and the plants
   do not hide it from; o.k the herd (else the one seen best), o.pick the next best place, from the side where it
   can, o.d how far (12 of its heights unless the herd is wide: a longer lens keeps flowers at the eye's feet small),
   o.up how high in the animal's own heights (tall grass hides small kinds from low down), o.fov the lens */
function portrait(name, options = {}) {
  const herdList = herds(),
    matches = herdList.filter(herd => herd.name.toLowerCase().includes(name.toLowerCase()));
  if (!matches.length) return null;
  const heightAt = paint.heightAt,
    sunDirection = paint.SUNH;
  function view(herd) {
    const distance = options.d || Math.max(herd.r * 2.4 + herd.size * 3, herd.size * 12),
      targetY = herd.y + herd.size * 0.55,
      places = [];
    /* trees and shrubs near the herd, each as a post of its height and crown: one across the line of sight hides it as
       a hill does, one in the herd hides some of it from anywhere */
    const posts = [];
    let among = 0;
    for (const plant of W.plants) {
      const apart = Math.hypot(plant.x - herd.x, plant.z - herd.z);
      if (apart > distance + herd.r + 8) continue;
      const entry = W.flora[plant.species];
      if (!entry) continue;
      const def = entry.def,
        plantHeight = lerp(def.h[0], def.h[1], plant.s > 0.5 ? Math.min(1, (plant.s - 0.5) * 1.6) : 0);
      if (plantHeight > herd.size * 0.8 && apart < herd.r + 1) among++;
      posts.push([plant.x, plant.z, plant.y, plantHeight, Math.max(0.4, plantHeight * (def.w || 0.3) * 0.6)]);
    }
    for (const other of herdList)
      if (other.name !== herd.name && !other.up === !herd.up)
        for (const animal of other.mem)
          if (Math.hypot(animal.x - herd.x, animal.z - herd.z) < distance + herd.r)
            posts.push([animal.x, animal.z, animal.y, other.size, other.size * 0.6]); /* and animals of other kinds */
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2,
        x = herd.x + Math.cos(angle) * distance,
        z = herd.z + Math.sin(angle) * distance,
        y = Math.max(Math.max(heightAt(x, z), 0) + 1.2 + herd.size * 0.5, herd.y + herd.size * (options.up || 1.3));
      let block = 0;
      for (let t = 0.15; t < 0.95; t += 0.1)
        if (heightAt(x + (herd.x - x) * t, z + (herd.z - z) * t) > y + (targetY - y) * t - 0.3) block++;
      const vx = herd.x - x,
        vz = herd.z - z,
        end = Math.max(0.3, 1 - (herd.r * 0.6) / distance);
      for (const [postX, postZ, postFoot, postHeight, postRadius] of posts) {
        const along = ((postX - x) * vx + (postZ - z) * vz) / (distance * distance);
        if (along < 0 || along > end) continue;
        const rayY = y + (targetY - y) * along;
        if (
          Math.hypot(x + vx * along - postX, z + vz * along - postZ) < postRadius + herd.size * 0.3 &&
          rayY > postFoot - 0.2 &&
          rayY < postFoot + postHeight
        )
          block += along < 0.4 ? 3 : 2;
      }
      let side = 0;
      for (const member of herd.mem)
        if (member.h !== undefined)
          side += Math.abs(Math.sin(angle - member.h)) / herd.mem.length; /* from the side, where its build shows */
      places.push({
        x,
        y,
        z,
        block,
        sc:
          Math.cos(angle) * sunDirection[0] +
          Math.sin(angle) * sunDirection[2] +
          side * 1.2 -
          block * 5 -
          ((y - herd.y) / distance) * 2
      });
    }
    places.sort((a, b) => b.sc - a.sc);
    return {
      h: herd, d: distance, ty: targetY, c: places, among, sc: places[0].sc - among * 4 + Math.min(herd.n, 6) * 0.3
    };
  }
  /* o.k a herd by its number; else the herd that is seen best */
  const best = options.k !== undefined ? view(matches[options.k]) : matches.map(view).sort((p, q) => q.sc - p.sc)[0],
    {h: herd, d: distance, ty: targetY} = best,
    place = best.c[options.pick || 0],
    toHerdX = herd.x - place.x,
    toHerdZ = herd.z - place.z,
    fov = options.fov || clamp(2 * Math.atan((herd.r * 1.15 + herd.size * 1.6) / distance) * 57.3, 9, 34);
  PW.look(
    place.x, place.y, place.z, Math.atan2(toHerdX, -toHerdZ),
    Math.atan2(targetY - place.y, Math.hypot(toHerdX, toHerdZ)), fov
  );
  PW.run(0.4);
  return {
    name: herd.name, k: matches.indexOf(herd), of: matches.length, n: herd.n, far: Math.round(distance),
    fov: Math.round(fov), hidden: place.block, among: best.among
  };
}
/* for the console: PW.chase=cam=>{...} sets the eye anew before every frame, to keep beside an animal that runs (with
   PW.look first, which holds the eye); PW.run(seconds) paints that much time at once, PW.drift(seconds) only moves the
   eye (for measuring it), PW.live(seconds) the eye and the animals, without painting, PW.send('Moose') is a click on a
   name, PW.another(n) opens world n, PW.another(n,{biome,part,layout,season,sky}) that world as another kind, PW.sky(kind)
   this world under another sky */
window.PW = {
  chase: null,
  visit,
  names: () => names,
  send: n => send([...names.who, ...names.grows].find(e => e.name === n)),
  census,
  herds,
  lineup,
  near: ownLook,
  shot,
  portrait,
  sky(kind) {
    another(W.seed, {
      biome: W.biome, layout: W.layout, season: W.season, part: W.part ? W.part.key : undefined,
      scene: W.scene ? W.scene.kind : undefined, sky: kind || 'fair'
    });
  },
  seeing: {through, hidden, spot, clear},
  look(x, y, z, yaw, pitch, fov) {
    eye.fixed = true;
    cam.x = x;
    cam.y = y;
    cam.z = z;
    cam.yaw = yaw;
    cam.pitch = pitch;
    if (fov) cam.fov = fov;
  },
  free() {
    eye.fixed = false;
    cam.fov = 50;
  },
  paint,
  pace,
  sound,
  eye,
  cam,
  get W() {
    return W;
  },
  get now() {
    return now;
  },
  another,
  run(seconds, rate = 15) {
    for (let i = 0; i < seconds * rate; i++) step(1 / rate);
  },
  drift(seconds, rate = 10) {
    for (let i = 0; i < seconds * rate; i++) place(1 / rate);
  },
  live(seconds, rate = 10) {
    for (let i = 0; i < seconds * rate; i++) {
      now += 1 / rate;
      place(1 / rate);
      paint.look();
      paint.hooks.step(1 / rate, now, 0.5);
    }
  }
};
