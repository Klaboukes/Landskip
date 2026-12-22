// THE EARTH TO CHOOSE A WORLD FROM. The opening screen: who comes without a number in the address sees a painted
// globe (globe.js), with the regions marked where they lie (places.js), what this is, the keys and what is
// remembered. One click on a mark or a name says which region, a second one which season, and a world of it is
// painted. Inside a world the same globe is a panel like the others (C, or the button), with the mark of the world
// one is in. How it looks is in atlas.css. main.js opens it, gives it its turn in every frame, and paints the world
// it asks for; nothing here makes one.
import {drawGlobe, facing, push, turn, view} from './paint/globe.js';
import {GOOD, NAMES, PLACES, about, nameOf, pictureOf, placeOf, placesOf, seedFor} from './world/places.js';
import {clamp, kindOf} from './world/world.js';

/* WHAT THE OWNER MAY WANT OTHERWISE. LEFT_ALONE: seconds after which the globe picks a region by itself, if nobody has
   touched anything (0: it never does). ALWAYS: a visit without a number begins on the globe, a later one too; false: it
   begins in the last world, if there was one. GOOD_FIRST: a region or a season that is asked for the first time gives a
   world known to be good (GOOD in places.js), where there is one */
export const LEFT_ALONE = 40,
  ALWAYS = true;
const GOOD_FIRST = true;

/* tools/headless.mjs runs the page without a page: then there is no globe */
const real = typeof document.createElement === 'function',
  root = document.documentElement,
  byId = id => document.getElementById(id);
const GIVEN_KEY = 'paintedworld.given';
let given = [];
if (real)
  try {
    given = JSON.parse(localStorage.getItem(GIVEN_KEY)) || [];
  } catch (e) {}

/* page: what main.js gives: choose(seed, scene): paint that world; fresh(): a number as N draws it; shapes(): those
   of the worlds seen last; here(): region and part of the world on the easel; shown(): is the panel open and seen */
let page = null,
  stage = '' /* '', 'open': it stands before any world, 'leaving' */,
  since = 0,
  idle = 0,
  leaving = 0,
  shown = 0,
  last = null /* the last world of an earlier visit: {seed, scene} (the words of an address, main.js) */,
  lastPlace = null;
/* what is chosen, and what is pointed at: {biome, place}; place: a mark, or null for a region by its name; shows: the
   mark the ball then turns to */
let picked = null,
  pointed = null;
const sizes = PLACES.map(() => 1),
  same = (a, b) => (a && a.biome) === (b && b.biome) && (a && a.place) === (b && b.place),
  holds = (choice, place) => !!choice && choice.biome === place.biome && (!choice.place || choice.place === place);

const PARTS = `
<div id="brand"><img src="pictures/logo.png" width="64" height="64" alt=""><div><h1>Landskip</h1>
<p>A painted world to leave open and look at.</p></div>
<button type="button" id="more" aria-expanded="false" aria-controls="keys"><span class="roomy">Keys and settings</span>
<span class="tight">More</span></button></div>
<div id="ball" class="ui live"><span id="tag"></span></div>
<div id="earth" class="ui live panel none" role="region" aria-label="Choose a place on the Earth">
<ul class="places">${Object.entries(NAMES)
  .map(([biome, name]) => `<li><button type="button" data-biome="${biome}">${name}</button></li>`)
  .join('')}</ul>
<div class="ask"><h2>Where shall it be?</h2><p>Every mark is a real place, with the plants and animals that live there.
Choose one, and a season.</p></div>
<div class="place"><div class="view"></div><h2></h2><p class="where"></p><p class="who"></p><div class="seasons"></div></div>
<div class="ways"><button type="button" id="again"></button><button type="button" id="anywhere">Anywhere</button></div>
<p class="foot"><a href="https://github.com/Klaboukes/Landskip" target="_blank" rel="noopener">Source on GitHub</a>
<a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noopener">GPL-3.0 licence</a></p></div>`;
const capital = text => text[0].toUpperCase() + text.slice(1);
let earth, ball, tag;

export function setUp(main) {
  page = main;
  if (!real) return;
  byId('bar').insertAdjacentHTML('beforebegin', PARTS);
  [earth, ball, tag] = ['earth', 'ball', 'tag'].map(byId);
  /* a click in it is not a click beside it, which would put the panel away (main.js) */
  for (const box of [earth, ball]) box.addEventListener('click', event => event.stopPropagation());
  for (const button of earth.querySelectorAll('[data-biome]')) {
    const choice = {biome: button.dataset.biome, place: null};
    button.onclick = () => pick(choice);
    button.addEventListener('pointerenter', event => event.pointerType === 'mouse' && point(choice));
    button.addEventListener('pointerleave', () => point(null));
  }
  byId('anywhere').onclick = () => go(page.fresh());
  byId('again').onclick = () => go(last.seed, last.scene);
  byId('more').onclick = event => {
    event.stopPropagation();
    more();
  };
  /* a setting may be changed there, and is then read there: a click in it leaves it open */
  addEventListener('click', event => !event.target.closest?.('#keys') && more(false));
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel'])
    addEventListener(type, () => (idle = 0), {passive: true});
  hand();
  tell();
  /* on a narrow screen the ball stands over the panel, whatever height that has (atlas.css) */
  new ResizeObserver(makeRoom).observe(earth);
  addEventListener('resize', makeRoom);
}
const makeRoom = () => {
  const high = innerHeight - earth.getBoundingClientRect().top;
  root.style.setProperty('--earth', Math.round(high) + 'px');
};

/* THE HAND ON THE BALL: it turns under a finger or a held mouse, and a click takes the mark that is nearest */
const GRASP = 26; /* how near a mark a click must be, in pixels; a finger 40 */
const box = () => {
  const rect = ball.getBoundingClientRect(),
    size = Math.floor(Math.min(rect.width, rect.height));
  return {x: rect.left + (rect.width - size) / 2, y: rect.top + (rect.height - size) / 2, size};
};
const spotOf = place => {
  const [x, y, z] = facing(place.at),
    square = box(),
    half = (square.size / 2) * 0.94;
  return {x: square.x + square.size / 2 + x * half, y: square.y + square.size / 2 - y * half, z};
};
function nearest(event) {
  let best = null,
    least = event.pointerType === 'mouse' ? GRASP : 40;
  for (const place of PLACES) {
    const spot = spotOf(place),
      far = Math.hypot(spot.x - event.clientX, spot.y - event.clientY);
    if (spot.z > 0.12 && far < least) {
      least = far;
      best = place;
    }
  }
  return best && {biome: best.biome, place: best};
}
function hand() {
  let from = null,
    moved = 0;
  ball.addEventListener('pointerdown', event => {
    from = event;
    moved = 0;
    ball.setPointerCapture(event.pointerId);
  });
  ball.addEventListener('pointermove', event => {
    if (!from) {
      if (event.pointerType === 'mouse') point(nearest(event));
      return;
    }
    const [across, down] = [event.clientX - from.clientX, event.clientY - from.clientY],
      degrees = 57.3 / ((box().size / 2) * 0.94);
    moved += Math.hypot(across, down);
    if (moved > 5) {
      if (!view.held) point(null);
      view.held = true;
      view.goal = null;
      push(-across * degrees, down * degrees, Math.max(event.timeStamp - from.timeStamp, 8) / 1000);
    }
    from = event;
  });
  const release = event => {
    if (from && moved <= 5 && event.type === 'pointerup') {
      const choice = nearest(event);
      if (choice) pick(choice);
      else pick(null);
    }
    from = null;
    view.held = false;
  };
  ball.addEventListener('pointerup', release);
  ball.addEventListener('pointercancel', release);
  ball.addEventListener('pointerleave', () => !from && point(null));
}

/* what is pointed at is told as long as it is; a click keeps it, and the ball turns to it. Clicked again: a world of
   it in any season */
function point(choice) {
  if (same(choice, pointed)) return;
  pointed = choice;
  tell();
}
function pick(choice) {
  if (choice && same(choice, picked)) {
    go(find(choice));
    return;
  }
  picked = choice;
  pointed = null;
  view.goal = null;
  if (choice) {
    /* of several marks the one that needs the shortest turn */
    const places = choice.place ? [choice.place] : placesOf(choice.biome),
      way = place => -facing(place.at)[2],
      place = [...places].sort((a, b) => way(a) - way(b))[0],
      [lat, lon] = place.at;
    view.goal = {lat, lon};
    picked = {...choice, shows: place};
  }
  tell();
}
function find(choice, season) {
  const seed = seedFor({...choice, season}, {shapes: page.shapes(), given: GOOD_FIRST ? given : GOOD});
  if (GOOD.includes(seed) && !given.includes(seed)) {
    given.push(seed);
    try {
      localStorage.setItem(GIVEN_KEY, JSON.stringify(given));
    } catch (e) {}
  }
  return seed;
}
function go(seed, scene) {
  if (seed && stage !== 'leaving') page.choose(seed, scene);
}
/* THE PICTURE ON THE CARD, of a world that lies there, as this page paints them (pictures/places): one of each region,
   and one of each mark with a name of its own. A new one comes up over the one before it */
const FOLDER = 'pictures/places/';
let hung = '';
function hang(file) {
  const frame = earth.querySelector('.view');
  if (hung === file || !frame.offsetWidth) return; /* no room for it on this screen: then it is not fetched either */
  hung = file;
  const picture = new Image();
  picture.alt = '';
  picture.src = FOLDER + file;
  const show = () => {
    if (hung !== file) return;
    const before = [...frame.children];
    frame.append(picture);
    picture.animate({opacity: [0, 1]}, {duration: 450, easing: 'ease'}).onfinish = () =>
      before.forEach(old => old.remove());
  };
  picture.decode().then(show, () => {});
}
/* fetched beforehand, so that a card does not wait for its picture */
const fetchPictures = () => {
  if (!earth.querySelector('.view').offsetWidth) return;
  const files = [...Object.keys(NAMES).map(biome => pictureOf(biome)), ...PLACES.map(place => pictureOf(place.biome, place))];
  for (const file of new Set(files)) new Image().src = FOLDER + file;
};
let told = null;
function tell() {
  const choice = pointed || picked,
    text = choice ? about(choice.biome, choice.place) : null,
    card = earth.querySelector('.place'),
    [head, where, who, seasons] = ['h2', '.where', '.who', '.seasons'].map(name => card.querySelector(name));
  for (const button of earth.querySelectorAll('[data-biome]')) {
    button.classList.toggle('on', !!choice && button.dataset.biome === choice.biome);
    button.ariaPressed = String(!!picked && button.dataset.biome === picked.biome);
  }
  if (told && same(told.choice, choice)) return;
  told = {choice};
  earth.classList.toggle('none', !choice);
  /* a card that goes keeps its words while it fades */
  if (!text) return;
  hang(pictureOf(choice.biome, choice.place));
  head.textContent = text.name;
  where.textContent = text.where.map(capital).join(' · ');
  who.textContent = text.animals.join(', ');
  seasons.replaceChildren(
    ...text.seasons.map(({key, name}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = capital(name);
      button.onclick = () => go(find(choice, key));
      return button;
    })
  );
}

/* the rows of the keys (index.html) that do something before there is a world: what is remembered (data-kept: a new
   setting needs no more than that word on its row) and a few more. The others can be read, not clicked */
const EARLY = ['n', 'f', 'm', 'h', 'escape'];
export const allows = key => EARLY.includes(key) || !!document.querySelector(`#keys [data-press="${key}"][data-kept]`);
const setRows = open => {
  for (const row of document.querySelectorAll('#keys [data-press]')) row.inert = open && !allows(row.dataset.press);
};

/* the keys and what is remembered: on the opening they stand behind a button (H does the same) */
export function more(open = !root.classList.contains('more')) {
  root.classList.toggle('more', open);
  byId('more').ariaExpanded = String(open);
}

/* THE OPENING. lastWorld: that of an earlier visit, or null */
export const isOpening = () => stage !== '';
export function open(lastWorld) {
  stage = 'open';
  since = idle = leaving = 0;
  shown = 1;
  mind(lastWorld);
  root.classList.add('opening');
  document.title = 'Landskip';
  setRows(true);
  makeRoom();
  setTimeout(fetchPictures, 3000);
  /* its first picture is painted here, before the frames begin: with it the brush is made ready, which takes a tenth of a
     second */
  before(0, 0);
}
/* the world to go back to, on its button and in a ring on the globe */
function mind(world) {
  last = world;
  const kind = world ? kindOf(world.seed, world.scene) : null,
    place = (lastPlace = kind && placeOf(kind));
  byId('again').hidden = !kind;
  if (!kind) return;
  const {name, seasons} = about(kind.biome, place),
    season = seasons.find(({key}) => key === kind.season);
  byId('again').textContent = `Last world: ${name}, ${season ? season.name : kind.season}`;
  view.lon = place.at[1] + 25;
}
export const escape = () => (root.classList.contains('more') ? more(false) : pick(null));

/* ITS TURN IN A FRAME, before the picture's. While it stands before any world it paints the whole canvas, and says so
   (true). waits: a world has been asked for: the globe goes, softly, and when nothing is left of it but the bare
   canvas the world is made, which takes a second in which nothing moves */
const LEAVES = 1.3; /* seconds */
export function before(dt, waits) {
  if (!stage) return false;
  since += dt;
  if (waits && stage === 'open') {
    stage = 'leaving';
    root.classList.add('leaving');
    more(false);
  }
  if (stage === 'leaving') {
    if (leaving >= 1) {
      stage = '';
      shown = 0;
      picked = pointed = view.goal = null;
      root.classList.remove('opening', 'leaving');
      setRows(false);
      tell();
      return false;
    }
    leaving = Math.min(1, leaving + dt / LEAVES);
  } else if (LEFT_ALONE && (idle += dt) > LEFT_ALONE) alone();
  const soft = 1 - leaving * leaving * (3 - 2 * leaving);
  turnBall(dt);
  drawGlobe({box: box(), show: soft, time: since, list: marksNow(lastPlace), opening: soft});
  return true;
}
/* nobody chooses: it turns to a region, and is off a few seconds later. The first time ever it is a world known to be
   good, later one unlike the last (as N does) */
const LOOKS_FOR = 5;
let alonePick = 0;
function alone() {
  if (!alonePick) {
    const good = GOOD.filter(seed => !given.includes(seed));
    alonePick = !last && good.length ? good[Math.floor(Math.random() * good.length)] : page.fresh();
    const kind = kindOf(alonePick);
    picked = null;
    pick({biome: kind.biome, place: placeOf(kind)});
  }
  if (idle > LEFT_ALONE + LOOKS_FOR) go(alonePick);
}
function turnBall(dt) {
  if (idle < LEFT_ALONE) alonePick = 0;
  /* it stands still under a mouse that points at a mark, and where it has been asked to show one */
  view.still = !!pointed && !!pointed.place;
  ball.classList.toggle('mark', view.still);
  turn(dt);
  /* the name beside the mark that is pointed at, or chosen */
  const choice = pointed || picked,
    place = choice && (choice.place || choice.shows),
    spot = place ? spotOf(place) : null,
    rect = ball.getBoundingClientRect();
  tag.classList.toggle('on', !!spot && spot.z > 0.15);
  if (spot) {
    tag.textContent = nameOf(choice.biome, choice.place);
    tag.style.transform = `translate(${(spot.x - rect.left).toFixed(1)}px, ${(spot.y - rect.top).toFixed(1)}px)`;
  }
  PLACES.forEach((place, i) => {
    const want = holds(pointed, place) ? 1.45 : holds(picked, place) ? 1.35 : 1;
    sizes[i] += (want - sizes[i]) * (1 - Math.exp(-dt * 9));
  });
}
function marksNow(place) {
  return PLACES.map((each, n) => ({at: each.at, size: sizes[n], ring: each === place ? 1 : 0, n}));
}

/* AFTER THE PICTURE: the panel inside a world */
const DRY = 100; /* seconds: every stroke is long down */
export function after(dt) {
  if (!real || stage) return;
  const want = page.shown() ? 1 : 0;
  if (!want && shown <= 0) return;
  if (want && shown <= 0) {
    /* it opens on the place one is in */
    const place = placeOf(page.here()),
      [lat, lon] = place.at;
    makeRoom();
    pointed = view.goal = null;
    picked = {biome: place.biome, place};
    tell();
    [view.lat, view.lon] = [clamp(lat * 0.75 + 6, -40, 58), lon];
    view.speedLat = view.speedLon = 0;
  }
  /* as fast as the page's own things come and go (index.html) */
  shown = clamp(shown + (want ? dt / 0.7 : -dt / 0.4), 0, 1);
  turnBall(dt);
  drawGlobe({box: box(), show: shown, time: DRY, list: marksNow(placeOf(page.here()))});
}
/* once, on a bare canvas: the brush of the globe is made ready, so that opening the panel costs no frame */
export function warm() {
  if (real) drawGlobe({box: {x: 0, y: 0, size: 300}, show: 0.001, time: DRY, list: marksNow(null)});
}
