// What lies over the picture: the panel of the place one is in (its story, and the animals and the plants, each list with
// the label of one kind on top), the panel of the settings and the keys, and the words in the middle. They stand on a wash
// of pale paint (the style is in index.html). main.js says when all of it shows (while the mouse moves) and what a click
// does. Nothing here touches the world or the picture.
import {LORE} from './world/lore.js';
import {bearingsOf, placeOf, rareFirst, storyOf} from './world/places.js';
import {sketch, pair, css} from './sketch.js';

/* tools/headless.mjs runs the page without a page: then there is nothing to paint or to point at */
const real = typeof document.createElement === 'function',
  byId = id => document.getElementById(id);

/* THE PAINT OF THE PANELS is nearly white by day and a pale blue grey at night, so that it does not glare in a dark world,
   and has a little of the air of the world on the easel: the mean of its horizon and of the sky overhead (0 and 4 of uSky
   in brush.js). It is never warmer than a neutral grey: brown is no colour for a panel (the owner, 2026-12-15) */
const AIR_SHARE = 0.18;
export function tone(sky) {
  if (!real) return;
  const brightness = sky.reduce((sum, value) => sum + value, 0) / sky.length,
    t = Math.max(0, Math.min(1, (brightness - 0.1) / 0.1)),
    air = [0, 1, 2].map(i => Math.pow(Math.max(0, (sky[i] + sky[12 + i]) / 2), 1 / 2.2)),
    most = Math.max(...air, 0.01),
    paper = [[176, 247], [191, 249], [208, 251]].map(
      ([a, b], i) => (a + (b - a) * t) * (1 - AIR_SHARE * (1 - air[i] / most))
    );
  paper[2] = Math.max(paper[2], paper[0]);
  paper[1] = Math.max(paper[1], paper[0] * 0.95);
  document.documentElement.style.setProperty('--paper', paper.map(Math.round).join());
}

/* A PANEL HAS LEAVES, one on top at a time; its tabs turn them */
const tabsOf = panel => [...panel.querySelectorAll('[data-leaf]')];
export const isOnTop = leaf => byId(leaf).classList.contains('on');
export function turnTo(leaf) {
  const panel = byId(leaf).closest('.panel'),
    leaves = byId(leaf).parentNode,
    before = leaves.offsetHeight;
  for (const tab of tabsOf(panel)) {
    const on = tab.dataset.leaf === leaf;
    tab.setAttribute('aria-selected', String(on));
    byId(tab.dataset.leaf).classList.toggle('on', on);
  }
  const after = leaves.offsetHeight;
  if (panel.classList.contains('open') && after !== before)
    leaves.animate({height: [before + 'px', after + 'px']}, {duration: 300, easing: 'ease'});
}
if (real) for (const tab of tabsOf(document)) tab.onclick = () => turnTo(tab.dataset.leaf);

/* A WORD IN THE MIDDLE on what a key or a button has done, where that cannot be seen: it goes by itself after some
   seconds, or stays until the next one (0). Meanwhile the caption is out of its way (index.html) */
let sayTimer = 0;
export function say(words, seconds = 2.6) {
  if (!real) return;
  const box = byId('say');
  clearTimeout(sayTimer);
  box.textContent = words;
  box.classList.add('on');
  if (seconds) sayTimer = setTimeout(() => box.classList.remove('on'), seconds * 1000);
}

/* THE PLACE one is in: what is worth knowing of it (stories.js), and three animals of this world to go and see, those
   first that live in the fewest other places. pick(entry): one of them was clicked */
const capital = text => text[0].toUpperCase() + text.slice(1);
export function describe(W, tag) {
  if (!real) return;
  const place = placeOf({biome: W.biome, part: W.part ? W.part.key : null}),
    story = storyOf(W.biome, place),
    paragraphs = byId('place').querySelectorAll('div:first-child > p');
  byId('habout').textContent = W.title;
  byId('lies').textContent = [capital(W.where), bearingsOf(place)].filter(Boolean).join(' · ');
  paragraphs.forEach((paragraph, i) => (paragraph.textContent = story[i] || ''));
  byId('seed').textContent = 'World ' + tag;
}
const LOOKS = 3;
let looksShown = '';
export function count(names, W, pick) {
  if (!real) return;
  const {who, grows} = names,
    said = (list, one, many) => `${list.length} ${list.length === 1 ? one : many}`,
    looks = rareFirst(who.filter(entry => entry.go !== false)).slice(0, LOOKS),
    shows = W.seed + looks.map(entry => entry.name).join(),
    /* a fungus is no plant, though it stands in their list */
    fungi = grows.some(entry => entry.defs[0].kind === 'fungus') ? ' and fungi' : '';
  byId('lives').textContent =
    `${said(who, 'kind of animal', 'kinds of animal')}, ${said(grows, 'kind of plant', 'kinds of plant')}${fungi}`;
  for (const [leaf, list] of [['who', who], ['grows', grows]])
    document.querySelector(`[data-leaf=${leaf}] small`).textContent = list.length;
  if (shows === looksShown) {
    looks.forEach((entry, i) => (byId('looks').children[i].disabled = !entry.go));
    return;
  }
  looksShown = shows;
  byId('place').querySelector('.look').hidden = !looks.length;
  byId('looks').replaceChildren(
    ...looks.map(entry => {
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `<span class="pic">${sketch(W, entry)}</span>${entry.name}`;
      button.disabled = !entry.go;
      button.onclick = () => pick(entry);
      return button;
    })
  );
}
/* the page as a guest on another site (tools/guest.mjs) runs in a window of that site, which hides its address: GUEST is
   the address of its home then, and nothing otherwise */
export const GUEST = document.documentElement?.dataset?.guest || '';
/* its link: the address of the page, which has the number of the world; a guest's leads home */
if (real)
  byId('link').onclick = async event => {
    const button = event.currentTarget,
      link = GUEST ? GUEST + location.hash : location.href;
    let words = 'copied',
      seconds = 2.5;
    try {
      await navigator.clipboard.writeText(link);
    } catch (e) {
      /* a guest has no address bar to look at: there the link itself is shown, long enough to write it down */
      words = GUEST ? link.replace('https://', '') : 'it is in the address bar';
      if (GUEST) seconds = 20;
    }
    button.textContent = words;
    setTimeout(() => (button.textContent = 'copy its link'), seconds * 1000);
  };

/* THE LISTS, under the headings a walker would give them. A kind has a dab of its own colours before its name */
const mammal = def => /(seal|sea lion|whale|dolphin)$/i.test(def.name);
const BEASTS = [
  ['On the land', def => def.form === 'quad' || (def.form === 'wader' && def.hab === 'meadow')],
  ['At the water’s edge', def => def.form === 'wader' || def.form === 'crawl'], ['On the water', def => def.form === 'swim'],
  ['In the air', def => def.form === 'flock' || def.form === 'soar'],
  ['At sea', def => def.form === 'whale' || def.form === 'dolphin'], ['Whales and seals', mammal],
  ['Turtles and rays', def => def.form === 'glide'], ['Jellyfish', def => def.form === 'jelly'], ['Fish', () => true]
];
const low = def => !!def.kind,
  PLANTS = [
    ['Trees', def => !low(def) && !def.small && def.form !== 'cactus'], ['Cacti', def => def.form === 'cactus'],
    ['Shrubs', def => !low(def)], ['Grasses and reeds', def => !['flower', 'cushion', 'fungus', 'lily'].includes(def.kind)],
    ['Fungi and lichens', def => def.kind === 'fungus' || /^(Cladonia|Usnea|Rusavskia) /.test(def.latin)],
    ['Flowers and low plants', () => true]
  ];
const SEABED = [
  ['Kelp', def => def.form === 'kelp'], ['Corals and sponges', def => !low(def)],
  ['Sea grass', def => def.kind === 'grass'], ['Small life on the floor', () => true]
];
/* round an island with a reef, what grows under its sea comes before the trees, in three groups: as one it had 22 names,
   more than a screen is high (the owner, 2026-12-21) */
const SOFT = /(fan|whip|gorgonian|leather|carnation|sponge|anemone|sea plume|sea rod|red coral|worm|soft coral|squirt|crust)/i,
  /* seaweeds that stand as a shrub or a kelp does (weed, in the seas' own files) */
  weed = def => def.form === 'kelp' || !!def.weed;
/* and a reef under water with gardens (W.garden), whose corals are as many */
const REEF_BED = [
  ['Kelp and seaweeds', weed],
  ['Stony corals', def => !low(def) && !SOFT.test(def.name)], ['Soft corals, sponges and anemones', def => !low(def)], ...SEABED.slice(2)
];
const REEF_PLANTS = W => {
  const reef = new Set(W.flora.filter(entry => entry.reef).map(entry => entry.def));
  return [
    ['Kelp and seaweeds', def => reef.has(def) && weed(def)], ['Stony corals', def => reef.has(def) && !low(def) && !SOFT.test(def.name)],
    ['Soft corals, sponges and others', def => reef.has(def) && !low(def)], ['Small life on the reef', def => reef.has(def)],
    ...PLANTS
  ];
};
/* where many kinds of fish live they are told apart as a diver does: the large, those that go in schools, the rest */
const MANY = 10,
  FISH = [
    ['Sharks and large fish', def => def.size >= 0.6], ['Fish in schools', def => def.n[1] >= 30],
    ['Fish among the corals', () => true]
  ];
const beasts = list => {
  const others = BEASTS.slice(0, -1),
    fish = list.filter(entry => !others.some(heading => heading[1](entry.defs[0])));
  return fish.length > MANY ? [...others, ...FISH] : BEASTS;
};
const dab = (W, entry) => {
  const [c1, c2] = pair(W, entry),
    touches = [c1, c1.map(v => v * 0.6), c2].map(colour => `<i style="background:${css(colour)}"></i>`);
  return `<span class="dab">${touches.join('')}</span>`;
};
/* a name in a list, and a group of them under its heading, which folds */
const nameRow = (W, entry) => `<li><button type="button">${dab(W, entry)}<span>${entry.name}</span></button></li>`;
const groupRows = (W, group, i, heading) => {
  const fold = `<button type="button" class="fold"><span>${heading}</span><span>${group.length}</span></button>`,
    names = group.map(entry => nameRow(W, entry)).join('');
  return `<section data-g="${i}"><h3>${fold}</h3><ul>${names}</ul></section>`;
};
const rows = new Map();
let litEntry = null,
  doingWhat = '';
/* a list is written once for a world; after that only what can be clicked changes, as visit.js finds it out.
   pick(entry): a
   name was clicked. Of a long list one group is open at a time (its heading opens it); a list of ALL names or fewer
   shows them all. The mouse on a name, or the keyboard, puts that kind on the label, and a click sends the eye; a
   finger's first tap puts it on the label and its second sends the eye */
const ALL = 9;
export function fill(id, list, W, pick) {
  const box = byId(id);
  let strip = rows.get(id);
  if (strip?.L !== list) {
    const headings = id === 'fauna' ? beasts(list) : W.garden ? REEF_BED : W.under ? SEABED : W.reef ? REEF_PLANTS(W) : PLANTS,
      groups = headings.map(() => []);
    for (const entry of list) groups[headings.findIndex(heading => heading[1](entry.defs[0]))].push(entry);
    const entries = groups.flat();
    clearTimeout(strip?.tm);
    strip = {
      L: list, w: W, es: entries, gi: groups.flatMap((group, index) => group.map(() => index)), li: [], secs: [],
      lab: real ? box.parentNode.querySelector('.label') : box, cur: null, want: null, shown: null, html: '',
      pics: new Map(), all: entries.length <= ALL, line: undefined, tm: 0, cx: -99, cy: -99
    };
    rows.set(id, strip);
    box.classList.toggle('all', strip.all);
    strip.lab.innerHTML = '';
    box.innerHTML = groups
      .map((group, i) => (group.length ? groupRows(W, group, i, headings[i][0]) : ''))
      .join('');
    box.querySelectorAll('section').forEach(section => {
      const groupIndex = +section.dataset.g;
      strip.secs[groupIndex] = section;
      section.querySelector('.fold').onclick = event => {
        strip.cx = event.clientX;
        strip.cy = event.clientY;
        unfold(strip, groupIndex);
      };
    });
    box.querySelectorAll('li').forEach((item, i) => {
      strip.li[i] = item;
      const entry = entries[i];
      item.addEventListener('click', () => {
        if (!entry.go || (touch() && strip.cur !== entry)) show(strip, entry, true);
        else pick(entry);
      });
      item.addEventListener('pointermove', event => {
        if (
          event.pointerType === 'mouse' &&
          Math.abs(event.clientX - strip.cx) + Math.abs(event.clientY - strip.cy) > 3
        ) {
          strip.cx = -99;
          show(strip, entry);
        }
      });
      item.addEventListener('focusin', event => {
        if (event.target.matches(':focus-visible')) show(strip, entry, true);
      });
    });
    if (real) {
      show(strip, entries.includes(litEntry) ? litEntry : entries[0], true);
      watch(strip);
    }
  }
  strip.li.forEach((item, i) => {
    const entry = strip.es[i];
    item.querySelector('button').disabled = !entry.go;
    item.classList.toggle('no', entry.go === false);
    item.classList.toggle('at', entry === litEntry);
  });
  again();
  /* room for the label's last line as long as some kind has one; taken away again only while the strip is not looked at
   */
  if (real) {
    const line = touch() || strip.es.some(entry => !entry.go);
    if (strip.line === undefined || (line !== strip.line && !box.closest('.panel').classList.contains('open'))) {
      strip.line = line;
      fit(strip);
    }
  }
}
/* THE LABEL of a list: the kind it tells of (strip.cur). When the mouse has rested on another name for a moment the new
   label fades in over the old one, which fades out under it: the label is never empty. now: at once. A heading that was
   clicked moves the names under a mouse that lies still: that is no pointing at one, and nothing changes until the
   mouse moves (cx, cy) */
function show(strip, entry, now) {
  if (!entry || !real) return;
  if (now || entry === strip.cur) {
    clearTimeout(strip.tm);
    strip.want = null;
    if (now) put(strip, entry);
    return;
  }
  if (entry === strip.want) return;
  clearTimeout(strip.tm);
  strip.want = entry;
  strip.tm = setTimeout(() => {
    strip.want = null;
    put(strip, entry);
  }, 140);
}
function put(strip, entry) {
  strip.cur = entry;
  unfold(strip, strip.gi[strip.es.indexOf(entry)]);
  strip.li.forEach((item, i) => item.classList.toggle('on', strip.es[i] === entry));
  label(strip);
}
function label(strip) {
  const entry = strip.cur;
  if (!entry || !real) return;
  let pic = strip.pics.get(entry);
  if (!pic) strip.pics.set(entry, (pic = sketch(strip.w, entry)));
  const html = `<div class="pic">${pic}</div>` + card(entry);
  if (html === strip.html) return;
  const old = strip.lab.querySelector('.face:not(.out)'),
    same = strip.shown === entry;
  strip.html = html;
  strip.shown = entry;
  if (same && old) {
    old.innerHTML = html;
    return;
  }
  const face = document.createElement('div');
  face.className = 'face';
  face.innerHTML = html;
  if (!old) {
    strip.lab.appendChild(face);
    return;
  }
  old.classList.add('out');
  setTimeout(() => old.remove(), 450);
  face.classList.add('in');
  strip.lab.appendChild(face);
  face.offsetWidth;
  face.classList.remove('in');
}
function unfold(strip, openGroup) {
  if (strip.all) return;
  strip.secs.forEach((section, i) => {
    section.classList.toggle('folded', i !== openGroup);
    section.querySelector('.fold').setAttribute('aria-expanded', String(i === openGroup));
  });
}
/* A STRIP KEEPS ITS SIZE in a world, whichever kind is on its label and whichever group is open, so that no name moves
   under the mouse: the label is as high as its longest text needs, the list as high as with its longest group open */
function size(strip) {
  const labelBox = strip.lab,
    listBox = labelBox.parentNode.querySelector('.cols'),
    kids = [...labelBox.childNodes],
    probe = document.createElement('div');
  probe.className = 'face';
  labelBox.style.minHeight = listBox.style.minHeight = '';
  labelBox.replaceChildren(probe);
  let tallest = 0;
  for (const entry of strip.es) {
    probe.innerHTML =
      '<div class="pic"></div>' +
      card(entry).replace(/<small>.*<\/small>/, '') +
      (strip.line ? '<small>&nbsp;</small>' : '');
    tallest = Math.max(tallest, labelBox.offsetHeight);
  }
  labelBox.replaceChildren(...kids);
  labelBox.style.minHeight = tallest + 1 + 'px';
  if (strip.all) return;
  const was = strip.secs.map(section => section.classList.contains('folded'));
  let listHeight = 0;
  strip.secs.forEach((section, groupIndex) => {
    strip.secs.forEach((other, i) => other.classList.toggle('folded', i !== groupIndex));
    listHeight = Math.max(listHeight, listBox.offsetHeight);
  });
  strip.secs.forEach((section, i) => section.classList.toggle('folded', was[i]));
  listBox.style.minHeight = listHeight + 1 + 'px';
}
/* no screen may need scrolling: a list that does not fit on the screen loses the portrait, and then what is told of
   the kind; and if it is too high even so, the open group stands in two columns, and on
   the smallest screens the headings too (the styles are in index.html). EDGE: what the paint of the panel needs over it */
const LESS = ['nopic', 'nolore', 'wide', 'tight'],
  LESS_WIDE = ['wide', 'nopic', 'nolore', 'tight'] /* where the panel can become wider */,
  EDGE = 24;
/* a panel with a list in two columns is wider (index.html). It is told so here, each time a list changes: the styles
   could ask with :has(), but a Firefox older than 121 does not know that */
const widen = panel => panel.classList.toggle('wider', !!panel.querySelector('.wide'));
function fit(strip) {
  const leaf = strip.lab.parentNode,
    panel = leaf.closest('.panel');
  if (!panel.offsetWidth) return; /* not on the page now, as while the Earth is there: watch tells when it is */
  const over = () => {
    const {top, bottom} = panel.getBoundingClientRect(),
      head = leaf.parentNode.getBoundingClientRect().top - top;
    return leaf.offsetHeight > bottom - head - parseFloat(getComputedStyle(panel).paddingBottom) - EDGE;
  };
  leaf.classList.remove(...LESS);
  widen(panel);
  size(strip);
  for (const less of innerWidth > 680 ? LESS_WIDE : LESS) {
    if (!over()) break;
    leaf.classList.add(less);
    widen(panel);
    size(strip);
  }
  /* what was taken away first may have room again after the last step */
  for (const back of ['nolore', 'nopic']) {
    if (!leaf.classList.contains(back)) continue;
    leaf.classList.remove(back);
    size(strip);
    if (!over()) continue;
    leaf.classList.add(back);
    size(strip);
  }
}
const watched = new Map();
function watch(strip) {
  const leaf = strip.lab.parentNode;
  if (!watched.has(leaf)) {
    let pending = 0;
    const soon = () => {
      clearTimeout(pending);
      pending = setTimeout(() => fit(watched.get(leaf)), 150);
    };
    if (typeof ResizeObserver === 'function') new ResizeObserver(soon).observe(leaf);
    addEventListener('resize', soon);
    document.fonts?.ready.then(soon);
  }
  watched.set(leaf, strip);
}
/* the kind the eye is sent to, or is looking at (what: its state in visit.js), marked in its list */
export function mark(entry, what) {
  if (entry === litEntry && what === doingWhat) return;
  const other = entry !== litEntry;
  litEntry = entry;
  doingWhat = what;
  for (const R of rows.values()) {
    R.li.forEach((item, i) => item.classList.toggle('at', !!entry && R.es[i] === entry));
    if (other && R.es.includes(entry)) show(R, entry, true);
  }
  again();
}
/* THE CAPTION: what the eye is on its way to, by a click or by itself. It fades in as the eye sets off, its
   "Going to see" grows pale when it is there, and fades out some seconds after, without the mouse: it tells what the picture is
   about to show. Another kind on the way: the one fades out before the other comes */
const captionBox = real ? byId('cap') : null;
let shownCaption = null,
  lastGo = 0,
  gone = 0;
/* t: the page's time, in seconds */
export function caption(entry, phase, t) {
  if (!captionBox) return;
  const visible = captionBox.classList.contains('on');
  if (entry && phase === 'go') lastGo = t;
  const aim = entry && (phase === 'go' || (entry === shownCaption && t - lastGo < 6)) ? entry : null;
  if (aim === shownCaption) {
    if (aim && !visible && t > gone) captionBox.classList.add('on');
    if (aim) captionBox.classList.toggle('there', phase !== 'go');
    return;
  }
  if (visible) {
    captionBox.classList.remove('on');
    gone = t + 1.5;
    return;
  }
  if (t < gone) return;
  shownCaption = aim;
  if (aim) {
    captionBox.classList.remove('there');
    captionBox.innerHTML = `<small>Going to see</small> <b>${aim.name}</b>`;
    captionBox.classList.add('on');
  }
}
/* what is worth knowing of it (lore.js). A last line only where a click would not do what is expected: no place to see
   it from is known yet, or there is none; and for a finger, whose first tap only put the kind on the label. That a
   click on a name sends the eye needs no telling (the owner, 2026-12-18), and the caption says when it is on its way */
function card(entry) {
  const say =
    entry.go === null
      ? 'Looking for a place to see it from…'
      : !entry.go
        ? 'No place here shows it well'
        : touch() && entry !== litEntry
          ? 'Tap, and the eye goes there'
          : '';
  const lore = LORE.get(entry.name) || '';
  return `<h4>${entry.name}</h4><i>${entry.latin}</i><p>${lore}</p>${say && `<small>${say}</small>`}`;
}

const touch = () => document.body.classList.contains('touch');
function again() {
  for (const strip of rows.values()) label(strip);
}

/* a finger or a mouse: what was used last. The words and the sizes on the page go by it */
if (real) {
  const setTouch = touching => document.body.classList.toggle('touch', touching);
  setTouch(matchMedia('(hover:none) and (pointer:coarse)').matches);
  for (const type of ['pointerdown', 'pointermove'])
    addEventListener(
      type,
      event => {
        if (event.pointerType) setTouch(event.pointerType === 'touch');
      },
      {capture: true, passive: true}
    );
  if (!document.documentElement.requestFullscreen) /* an iPhone has none */
    for (const row of document.querySelectorAll('[data-press=f]')) row.style.display = 'none';
}
