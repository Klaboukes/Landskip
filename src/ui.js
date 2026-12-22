// What lies over the picture: the buttons, the panels that open above them (the animals and the plants each as a strip
// at the side, with the label of one kind on top), and the card that tells what the
// name that was clicked: light frosted glass with dark letters (the style is in index.html).
// main.js says when all of it shows (while the mouse moves) and what a click does. Nothing here touches the world or
// the picture.
import {LORE} from './world/lore.js';
import {sketch, pair, css} from './sketch.js';

/* tools/headless.mjs runs the page without a page: then there is nothing to paint or to point at */
const real = typeof document.createElement === 'function',
  byId = id => document.getElementById(id);

/* THE GLASS is nearly white by day and a pale blue grey at night, so that it does not glare in a dark world. sky: the
   colours of the world's sky (uSky in brush.js) */
export function tone(sky) {
  if (!real) return;
  const brightness = sky.reduce((sum, value) => sum + value, 0) / sky.length,
    t = Math.max(0, Math.min(1, (brightness - 0.1) / 0.1));
  document.documentElement.style.setProperty(
    '--paper',
    [[176, 247], [191, 249], [208, 251]]
      .map(([a, b]) => Math.round(a + (b - a) * t))
      .join()
  );
}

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
    ['Shrubs', def => !low(def)], ['Grasses and reeds', def => def.kind !== 'flower' && def.kind !== 'cushion'],
    ['Flowers and low plants', () => true]
  ];
const SEABED = [
  ['Kelp', def => def.form === 'kelp'], ['Corals and sponges', def => !low(def)],
  ['Sea grass', def => def.kind === 'grass'], ['Small life on the floor', () => true]
];
/* round an island with a reef, what grows under its sea comes before the trees, in three groups: as one it had 22 names,
   more than a screen is high (the owner, 2026-12-21) */
const SOFT = /(fan|whip|gorgonian|leather|carnation|sponge|anemone|sea plume|sea rod|red coral|worm)/i,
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
   finger's first tap puts it on the label and its second sends the eye. Such a click, and one on a heading, is kept
   from the page, which would put the panel away (main.js) */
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
    point(null);
    box.classList.toggle('all', strip.all);
    strip.lab.innerHTML = '';
    box.innerHTML = groups
      .map((group, i) => (group.length ? groupRows(W, group, i, headings[i][0]) : ''))
      .join('');
    box.querySelectorAll('section').forEach(section => {
      const groupIndex = +section.dataset.g;
      strip.secs[groupIndex] = section;
      section.querySelector('.fold').onclick = event => {
        event.stopPropagation();
        strip.cx = event.clientX;
        strip.cy = event.clientY;
        unfold(strip, groupIndex);
      };
    });
    box.querySelectorAll('li').forEach((item, i) => {
      strip.li[i] = item;
      const entry = entries[i],
        button = item.querySelector('button');
      item.addEventListener('click', event => {
        if (!entry.go || (touch() && strip.cur !== entry)) {
          event.stopImmediatePropagation();
          show(strip, entry, true);
          return;
        }
        if (event.detail) button.blur();
        pick(entry);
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
      hint(item, () => card(entry), true);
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
    if (strip.line === undefined || (line !== strip.line && !box.parentNode.classList.contains('open'))) {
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
    section.querySelector('.fold').ariaExpanded = String(i === openGroup);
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
/* no screen may need scrolling: a strip that does not fit over the buttons loses the portrait, and then what is told of
   the kind; and if it is too high even so, the open group stands in two columns, and on
   the smallest screens the headings too (the styles are in index.html) */
const LESS = ['nopic', 'nolore', 'wide', 'tight'];
function fit(strip) {
  const panel = strip.lab.parentNode,
    over = () => panel.getBoundingClientRect().top < 8;
  panel.classList.remove(...LESS);
  size(strip);
  for (const less of LESS) {
    if (!over()) break;
    panel.classList.add(less);
    size(strip);
  }
}
const watched = new Map();
function watch(strip) {
  const panel = strip.lab.parentNode;
  if (!watched.has(panel)) {
    let pending = 0;
    const soon = () => {
      clearTimeout(pending);
      pending = setTimeout(() => fit(watched.get(panel)), 150);
    };
    if (typeof ResizeObserver === 'function') new ResizeObserver(soon).observe(panel);
    addEventListener('resize', soon);
    document.fonts?.ready.then(soon);
  }
  watched.set(panel, strip);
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
/* THE CAPTION: what the eye is on its way to, by a click or by itself. It fades in as the eye sets off, loses its
   "Going to see" when it is there, and fades out some seconds after, without the mouse: it tells what the picture is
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
    captionBox.innerHTML = `<small>Going to see</small><b>${aim.name}</b>`;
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

/* THE CARD of a name that was clicked: the strip is gone then, and the card stands over the buttons (side) while the
   eye goes there. The buttons have none: they say what they do, and their keys are in the panel of the keys (the owner,
   2026-12-18) */
const tipBox = byId('tip'),
  tipBody = byId('tipbody');
let pointed = null,
  timer = 0,
  leftAt = 0,
  stays = false; /* stays: the card of a name that was clicked; it does not go when the mouse leaves the name */
const touch = () => document.body.classList.contains('touch'),
  isOpen = () => document.querySelector('.panel.open');
const hints = new Map();
function again() {
  for (const R of rows.values()) label(R);
  if (!pointed) return;
  const info = hints.get(pointed);
  tipBody.innerHTML = info.text();
  place(info.side);
}
function place(side) {
  const rect = pointed.getBoundingClientRect(),
    width = tipBox.offsetWidth,
    height = tipBox.offsetHeight,
    MARGIN = 12;
  let x = rect.left + rect.width / 2 - width / 2,
    y = rect.top - height - 14;
  if (side && !isOpen()) {
    const barRect = byId('bar').getBoundingClientRect();
    x = innerWidth > 680 ? barRect.right - width : (innerWidth - width) / 2;
    y = barRect.top - height - 12;
  } /* a name was clicked: the panel is gone, and the card stands over the buttons */
  else if (side) {
    const panelRect = pointed.closest('.panel').getBoundingClientRect();
    if (panelRect.left - width - 12 >= MARGIN) {
      x = panelRect.left - width - 12;
      y = rect.top + rect.height / 2 - height / 2;
    }
  }
  tipBox.style.left = Math.round(Math.max(MARGIN, Math.min(innerWidth - width - MARGIN, x))) + 'px';
  tipBox.style.top = Math.round(Math.max(MARGIN, Math.min(innerHeight - height - MARGIN, y))) + 'px';
}
function point(element) {
  clearTimeout(timer);
  stays = false;
  if (!real || element === pointed) return;
  if (element && !hints.get(element).side && isOpen())
    element = null; /* a card over a button would lie on the open panel */
  if (!element) {
    if (pointed) {
      leftAt = performance.now();
      (pointed.querySelector?.('button') || pointed).removeAttribute('aria-describedby');
    }
    pointed = null;
    tipBox.classList.remove('open');
    return;
  }
  const showTip = () => {
    if (pointed) point(null);
    pointed = element;
    tipBox.classList.toggle('kind', hints.get(element).side);
    again();
    (element.querySelector('button') || element).setAttribute('aria-describedby', 'tip');
    tipBox.classList.add('open');
  };
  if (pointed || performance.now() - leftAt < 250) showTip();
  else timer = setTimeout(showTip, 600);
}
export const rest = () => point(null);
function hint(element, text, side = false) {
  hints.set(element, {text, side});
  if (!side)
    element.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') point(element);
    });
  element.addEventListener('pointerleave', () => {
    if (!stays) point(null);
  });
  if (!side)
    element.addEventListener('focusin', event => {
      if (event.target.matches(':focus-visible')) point(element);
    });
  element.addEventListener('focusout', () => {
    if (!stays) point(null);
  });
  element.addEventListener('click', () => {
    point(null);
    if (side) {
      leftAt = performance.now();
      point(element);
      stays = true;
    }
  });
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
        if (type === 'pointerdown' && pointed && !event.target.closest?.('.cols li')) point(null);
      },
      {capture: true, passive: true}
    );
  if (!document.documentElement.requestFullscreen)
    document.querySelector('[data-press=f]').style.display = 'none'; /* an iPhone has none */
}
