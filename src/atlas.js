// THE EARTH TO CHOOSE A WORLD FROM: a painted globe (globe.js) with the regions marked where they lie (places.js), and a
// card of the one that is chosen at the right. One click on a mark says which region, a second one which season, and a
// world of it is painted. The names of them all stood beside it until there were too many (the owner, 2026-12-24): now they
// come when they are asked for (All places), written on the painted air, and the globe goes a little aside. Out of sight
// they are there for the keyboard and for who listens to a page: Tab goes from place to place, and the globe turns along. It is one screen, and it comes twice: who comes without a number
// in the address begins on it, on a painted ground of its own; and inside a world (G, or its icon) it stands over the
// picture, which goes pale behind it, with a way back. How it looks is in atlas.css. main.js opens it, gives it its turn
// in every frame, and paints the world it asks for; nothing here makes one.
import {drawGlobe, facing, push, turn, view} from './paint/globe.js';
import {GOOD, NAMES, PLACES, REGIONS, about, nameOf, pictureOf, placeOf, placesOf, seedFor} from './world/places.js';
import {clamp, kindOf} from './world/world.js';

/* WHAT THE OWNER MAY WANT OTHERWISE. LEFT_ALONE: seconds after which the globe picks a region by itself, if nobody has
   touched anything (0: it never does); inside a world it goes back to that. ALWAYS: a visit without a number begins on the globe, a later one too; false: it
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
    const kept = JSON.parse(localStorage.getItem(GIVEN_KEY));
    if (Array.isArray(kept)) given = kept;
  } catch (e) {}

/* page: what main.js gives: choose(seed, scene): paint that world; fresh(): a number as N draws it; shapes(): those
   of the worlds seen last; here(): region and part of the world on the easel; title(): its name; waits(): is another
   world on its way */
let page = null,
  stage = '' /* '', 'open': it stands before any world, 'leaving' */,
  over = false /* it stands over the picture of a world */,
  since = 0,
  idle = 0,
  leaving = 0,
  shown = 0 /* over a picture: how much of it is there */,
  last = null /* the last world of an earlier visit: {seed, scene} (the words of an address, main.js) */,
  lastPlace = null;
/* what is chosen, and what is pointed at: {biome, place}; place: a mark, or null for a region by its name; shows: the
   mark the ball then turns to */
let picked = null,
  pointed = null;
const sizes = PLACES.map(() => 1),
  same = (a, b) => (a && a.biome) === (b && b.biome) && (a && a.place) === (b && b.place),
  holds = (choice, place) => !!choice && choice.biome === place.biome && (!choice.place || choice.place === place);

/* the name over it, #brand, stands in index.html: it is there before this script */
const PARTS = `
<div id="ball"><span id="tag"></span></div>
<div id="earth" class="wash none" role="region" aria-label="Choose a place on the Earth">
<ul class="places">${REGIONS
  .map(biome => `<li><button type="button" data-biome="${biome}">${NAMES[biome]}</button></li>`)
  .join('')}</ul>
<div class="ask"><h2>Where shall it be?</h2><p>Every mark is a real place, with the plants and animals that live there.
Choose one, and a season.</p></div>
<div class="place wash"><div class="view"></div><h2></h2><p class="story"></p><p class="where"></p><p class="who"></p>
<p class="worlds"></p><div class="seasons"></div><p class="near"></p></div>
<div class="ways"><button type="button" id="again"></button><button type="button" id="anywhere">Anywhere</button><button type="button" id="all" aria-expanded="false">All places</button></div></div>`;
const capital = text => text[0].toUpperCase() + text.slice(1);
let earth, ball, tag;

export function setUp(main) {
  page = main;
  if (!real) return;
  byId('bar').insertAdjacentHTML('beforebegin', PARTS);
  [earth, ball, tag] = ['earth', 'ball', 'tag'].map(byId);
  for (const button of earth.querySelectorAll('[data-biome]')) {
    const choice = {biome: button.dataset.biome, place: null};
    button.onclick = () => pick(choice);
    button.addEventListener('pointerenter', event => event.pointerType === 'mouse' && point(choice));
    button.addEventListener('pointerleave', () => point(null));
    /* by the keyboard alone: a click comes to its button as well, and would then choose twice */
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible') && !(picked && picked.biome === choice.biome)) pick(choice);
    });
  }
  byId('all').onclick = () => list(!root.classList.contains('listed'));
  byId('anywhere').onclick = () => go(page.fresh());
  byId('again').onclick = () => (stage ? go(last.seed, last.scene) : close());
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel'])
    addEventListener(type, () => (idle = 0), {passive: true});
  hand();
  tell();
  /* on a narrow screen the ball stands over the panel, whatever height that has (atlas.css) */
  new ResizeObserver(makeRoom).observe(earth);
  addEventListener('resize', makeRoom);
}
/* the names, there or not */
function list(on) {
  root.classList.toggle('listed', on);
  byId('all').setAttribute('aria-expanded', String(on));
}
/* where there is no room for them beside the card (atlas.css) they go as soon as one is chosen */
const narrow = () => getComputedStyle(earth.querySelector('.place')).position !== 'fixed';
const makeRoom = () => {
  const high = innerHeight - earth.getBoundingClientRect().top;
  root.style.setProperty('--earth', Math.round(high) + 'px');
};

/* THE HAND ON THE BALL: it turns under a finger or a held mouse, and a click takes the mark that is nearest */
const GRASP = 26 /* how near a mark a click must be, in pixels */,
  FINGER = 40; /* and a finger */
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
    least = event.pointerType === 'mouse' ? GRASP : FINGER;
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
    if (narrow()) list(false);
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
/* fetched beforehand, so that a card does not wait for its picture: two megabytes that nobody asked for, so not where
   the visitor saves data or the line is slow (a browser that does not say has them fetched) */
const fetchPictures = () => {
  const line = navigator.connection;
  if (line && (line.saveData || /2g|3g/.test(line.effectiveType))) return;
  if (!earth.querySelector('.view').offsetWidth) return;
  const files = [...Object.keys(NAMES).map(biome => pictureOf(biome)), ...PLACES.map(place => pictureOf(place.biome, place))];
  for (const file of new Set(files)) new Image().src = FOLDER + file;
};
/* marks that lie so near the chosen one that a finger cannot tell them apart have a button on its card */
function closeBy(choice) {
  const place = choice.place || choice.shows,
    name = nameOf(choice.biome, choice.place),
    half = (box().size / 2) * 0.94;
  if (!place) return [];
  const [x, y, z] = facing(place.at);
  const far = other => {
    const [otherX, otherY, otherZ] = facing(other.at);
    return Math.hypot(x - otherX, y - otherY, z - otherZ) * half;
  };
  return PLACES.filter(other => other !== place && nameOf(other.biome, other) !== name && far(other) < FINGER)
    .sort((a, b) => far(a) - far(b))
    .slice(0, 2);
}
/* what one may get: it is not for the visitor to choose, and the card says so. Nothing where all worlds are called
   alike */
function chanceOf({titles, more}) {
  const names = more ? [...titles, 'another'] : titles;
  return names.length < 2 ? '' : `By chance one of these: ${names.slice(0, -1).join(', ')} or ${names.at(-1)}.`;
}
let told = null;
function tell() {
  const choice = pointed || picked,
    text = choice ? about(choice.biome, choice.place) : null,
    card = earth.querySelector('.place'),
    [head, story, where, who, worlds, seasons, near] = [
      'h2', '.story', '.where', '.who', '.worlds', '.seasons', '.near'
    ].map(name => card.querySelector(name));
  for (const button of earth.querySelectorAll('[data-biome]')) {
    button.classList.toggle('on', !!choice && button.dataset.biome === choice.biome);
    button.setAttribute('aria-pressed', String(!!picked && button.dataset.biome === picked.biome));
  }
  if (told && same(told.choice, choice)) return;
  told = {choice};
  earth.classList.toggle('none', !choice);
  /* a card that goes keeps its words while it fades */
  if (!text) return;
  hang(pictureOf(choice.biome, choice.place));
  head.textContent = text.name;
  story.textContent = text.story[0] || '';
  where.textContent = text.where.map(capital).join(' · ');
  who.textContent = text.animals.join(', ');
  worlds.textContent = chanceOf(text.worlds);
  seasons.replaceChildren(
    ...text.seasons.map(({key, name}) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = capital(name);
      button.onclick = () => go(find(choice, key));
      return button;
    })
  );
  const others = closeBy(choice).map(place => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = nameOf(place.biome, place);
    button.onclick = () => pick({biome: place.biome, place});
    return button;
  });
  near.replaceChildren(...(others.length ? ['Close by:', ...others] : []));
  /* four seasons may need two rows, and places close by have one of their own: a low phone has no room then for who
     lives there (atlas.css) */
  card.classList.toggle('crowded', text.seasons.length > 3 || others.length > 0);
}

/* the keys that do something here; the others are of a world one looks at, and their rows in the panel are pale */
const KEYS = ['n', 'f', 'm', 'h', '?', 'escape'];
export const allows = key => KEYS.includes(key) || (key === 'g' && !stage);
const setRows = on => {
  for (const row of document.querySelectorAll('[data-press]')) row.inert = on && !allows(row.dataset.press);
};

/* is it there, before a world or over one? */
export const isOn = () => stage !== '' || over;
/* THE OPENING. lastWorld: that of an earlier visit, or null */
export function open(lastWorld) {
  stage = 'open';
  since = idle = leaving = 0;
  mind(lastWorld);
  root.classList.add('opening', 'earth');
  document.title = 'Landskip: a painted world to look at';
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
/* OVER THE PICTURE OF A WORLD: it opens on the place one is in */
function raise() {
  over = true;
  idle = 0;
  root.classList.remove('leaving');
  root.classList.add('earth');
  setRows(true);
  if (shown > 0) return; /* it was on its way out */
  const place = (lastPlace = placeOf(page.here())),
    [lat, lon] = place.at;
  byId('again').hidden = false;
  byId('again').textContent = 'Back to ' + page.title();
  pointed = view.goal = null;
  picked = {biome: place.biome, place};
  tell();
  makeRoom();
  [view.lat, view.lon] = [clamp(lat * 0.75 + 6, -40, 58), lon];
  view.speedLat = view.speedLon = 0;
  setTimeout(fetchPictures, 1500);
}
function close() {
  over = false;
  root.classList.add('leaving');
}
export function toggle() {
  if (stage) return;
  if (over) close();
  else raise();
}
export function escape() {
  if (isOn() && root.classList.contains('listed')) list(false);
  else if (over) close();
  else if (stage) pick(null);
}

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
  }
  if (stage === 'leaving') {
    if (leaving >= 1) {
      stage = '';
      gone();
      return false;
    }
    leaving = Math.min(1, leaving + dt / LEAVES);
  } else if (LEFT_ALONE && (idle += dt) > LEFT_ALONE) alone();
  const soft = 1 - leaving * leaving * (3 - 2 * leaving);
  turnBall(dt);
  drawGlobe({box: box(), show: soft, time: since, list: marksNow(lastPlace), opening: soft});
  return true;
}
function gone() {
  picked = pointed = view.goal = null;
  root.classList.remove('opening', 'earth', 'leaving');
  list(false);
  setRows(false);
  tell();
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
    /* where the ball fills a small screen the name must not run off it */
    const x = Math.min(spot.x - rect.left, rect.width - tag.offsetWidth);
    tag.style.transform = `translate(${x.toFixed(1)}px, ${(spot.y - rect.top).toFixed(1)}px)`;
  }
  PLACES.forEach((place, i) => {
    const want = holds(pointed, place) ? 1.45 : holds(picked, place) ? 1.35 : 1;
    sizes[i] += (want - sizes[i]) * (1 - Math.exp(-dt * 9));
  });
}
function marksNow(place) {
  return PLACES.map((each, n) => ({at: each.at, size: sizes[n], ring: each === place ? 1 : 0, n}));
}

/* AFTER THE PICTURE: over that of a world. VEIL: how much of the painted ground lies over it then: the world stays to be
   seen, pale. COMES, GOES: in how many seconds; atlas.css has the same for what is not painted */
const DRY = 100 /* seconds: every stroke is long down */,
  VEIL = 0.86,
  COMES = 0.8,
  GOES = 0.6;
export function after(dt) {
  if (!real || stage || (!over && shown <= 0)) return;
  if (over && (page.waits() || (LEFT_ALONE && (idle += dt) > LEFT_ALONE))) close();
  shown = clamp(shown + (over ? dt / COMES : -dt / GOES), 0, 1);
  const soft = shown * shown * (3 - 2 * shown);
  turnBall(dt);
  drawGlobe({box: box(), show: soft, time: DRY, list: marksNow(lastPlace), over: VEIL * soft});
  if (shown <= 0) gone();
}
/* once, on a bare canvas: the brush of the globe is made ready, so that opening it over a world costs no frame */
export function warm() {
  if (real) drawGlobe({box: {x: 0, y: 0, size: 300}, show: 0.001, time: DRY, list: marksNow(null), over: 0.001});
}
