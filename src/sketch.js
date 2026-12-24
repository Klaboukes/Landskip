// A kind's portrait for its label (ui.js): a handful of strokes on the page, drawn from the kind's own build and
// pigments (nature.js, and the frame its painter has
// where the build is there: a wader's legs and neck, a duck's body, a whale's depth). It is a sketch beside the picture
// and not the picture: no light falls on it, it
// stands still, and every kind fills its frame whatever its size. A stroke is what the brush has, from start through
// middle to
// end, of one width and one colour; a body may be one filled shape. Nothing here
// touches the world; the same kind gives the same strokes every time (its name is the seed).
import {beastFrame} from './animals/beasts.js';
import {wadeFrame} from './animals/waders.js';
import {crawlFrame} from './animals/crawlers.js';
import {swimFrame} from './animals/swimmers.js';
import {glideFrame} from './animals/gliders.js';
import {whaleFrame, isWhale} from './animals/whales.js';

export const css = colour =>
  `rgb(${colour.map(v => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2))).join()})`;
const first = colour => (Array.isArray(colour) && Array.isArray(colour[0]) ? colour[0] : colour),
  mul = (colour, scale) => colour.map(v => v * scale),
  col = (value, fallback) =>
    Array.isArray(value) && value.length === 3 && typeof value[0] === 'number' ? value : fallback,
  round1 = value => Math.round(value * 10) / 10;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
/* THE TWO COLOURS OF A KIND, as its dabs in the list have them: an animal's coat and its other colour, a plant's leaf
   and bloom this season */
export function pair(W, entry) {
  const def = entry.defs[0],
    now = value => (!value || Array.isArray(value) ? value : value[W.season] || value.all || value.summer);
  let c1, c2;
  if (entry.kind === 'beast') {
    c1 = def.coat || def.col;
    c2 = def.coat2 || def.col2 || def.under || def.belly;
  } else if (entry.kind === 'plant') {
    const record = W.flora.find(item => item.def === def);
    c1 = first(record && record.leaf) || def.trunk;
    c2 = first(record && record.bloom) || c1;
  } else {
    c1 = first(now(def.col)) || W.ground.grassA;
    c2 = ['flower', 'cushion', 'fungus', 'lily'].includes(def.kind) ? W.ground.grassA : c1;
  }
  c1 = col(c1, [0.4, 0.35, 0.3]);
  c2 = col(c2, c1);
  return [c1, c2];
}

let markup = '',
  R = Math.random;
const seededRandom = seed => {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    state ^= state >>> 16;
    return (state >>> 0) / 4294967296;
  };
};
const place = point => round1(point[0]) + ' ' + round1(point[1]);
const stroke = (start, middle, end, width, colour, opacity = 1) => {
  const path = `M${place(start)}Q${place(middle)} ${place(end)}`,
    faint = opacity < 1 ? ` opacity="${opacity}"` : '';
  markup += `<path d="${path}" stroke="${css(colour)}" stroke-width="${round1(Math.max(1.2, width))}"${faint}/>`;
};
const fill = (points, colour, width) => {
  const path = `M${points.map(place).join('L')}Z`,
    paint = css(colour);
  markup += `<path d="${path}" fill="${paint}" stroke="${paint}" stroke-width="${round1(width)}"/>`;
};
const line = (start, end, width, colour, opacity) =>
    stroke(start, [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2], end, width, colour, opacity),
  dot = (point, width, colour, opacity) => line(point, [point[0] + 0.2, point[1]], width, colour, opacity);
/* the frame is 160 by 84; what stands, stands on GY */
const GY = 74,
  DARK = [0.05, 0.045, 0.04],
  BONE = [0.5, 0.44, 0.34],
  WATER = [0.3, 0.42, 0.5],
  SOIL = [0.2, 0.25, 0.28],
  GOLD = [0.9, 0.62, 0.08];
const ground = () => stroke([22, GY + 3], [80, GY + 5], [138, GY + 2], 2.2, SOIL, 0.45);

/* ON FOUR LEGS, from the side, by the frame beasts.js has for its genus: the line of its back and of its belly, where
   the neck leaves the body and how it is carried, the head, where the feet stand, the tail. Along the body (forward)
   and up, in shoulder heights */
function quad(def, c1, c2) {
  const build = beastFrame(def),
    length = def.len,
    neckLength = def.neck * build.nl,
    headLength = def.head * (build.hs || 1),
    headX = build.nbf * length + neckLength * Math.cos(build.up),
    headY = build.nbu + neckLength * Math.sin(build.up),
    muzzleX = headX + headLength * Math.cos(build.face),
    muzzleY = headY + headLength * Math.sin(build.face),
    crowned = def.antler || typeof def.horn === 'number',
    front = Math.max(muzzleX, headX, 0.47 * length) + 0.06,
    back = 0.5 * length + 0.16,
    high = Math.max(build.top(0.2), build.top(-0.4), headY + (crowned ? 0.48 : 0.16)),
    scale = Math.min(56, 68 / high, 124 / (front + back)),
    originX = 80 + ((front - back) / 2) * scale,
    place = (x, y) => [originX - x * scale, GY - y * scale],
    dark = mul(c1, 0.6),
    legColour = col(def.legc, mul(c1, 0.8)),
    legWidth = Math.max(2.2, (build.arm + build.can) * 0.5 * scale),
    deep = build.top(0) - build.bot(0),
    backTop = build.top(-0.4),
    forefootX = build.hf[1],
    hindfootX = build.hf[0],
    headDepth = build.hdd * headLength,
    tailX = -0.49 * length,
    tailY = build.top(-0.47) - 0.06;
  const fore = (offset, colour) =>
    stroke(
      place(0.27 * length + offset, build.bot(0.27) + 0.12), place(0.31 * length + offset, build.bot(0.27) * 0.5),
      place(forefootX + offset, 0), legWidth, colour
    );
  const hind = (offset, colour) => {
    if (build.th) {
      stroke(
        place(build.hipf * length + offset, backTop - build.hipd),
        place(build.hipf * length + build.th * 0.9 + offset, 0.14), place(hindfootX - build.hft * 0.7 + offset, 0.05),
        legWidth * 1.6, colour
      );
      line(place(hindfootX - build.hft * 0.7 + offset, 0.04), place(hindfootX + offset, 0.03), legWidth, colour);
    } else
      stroke(
        place(-0.33 * length + offset, build.bot(-0.33) + 0.12),
        place(-0.47 * length + offset, build.bot(-0.33) * 0.55), place(hindfootX + offset, 0), legWidth, colour
      );
  };
  ground();
  fore(-0.07, dark);
  hind(-0.07, dark);
  const tailKind = build.tail,
    tailColour = col(def.mane, dark);
  if (tailKind === 'long' || tailKind === 'ape')
    stroke(place(tailX, tailY), place(tailX - 0.3, tailY - 0.3), place(tailX - 0.5, tailY - 0.08), 2.8, c1);
  else if (tailKind === 'brush' || tailKind === 'bush')
    stroke(
      place(tailX, tailY), place(tailX - 0.22, tailY - 0.12),
      place(tailX - (tailKind === 'bush' ? 0.2 : 0.34), tailY - (tailKind === 'bush' ? 0.28 : 0.4)), legWidth * 1.7, c1
    );
  else if (tailKind === 'hair')
    stroke(place(tailX, tailY), place(tailX - 0.14, tailY - 0.1), place(tailX - 0.1, tailY - 0.62), 3.4, tailColour);
  else if (tailKind === 'tuft' || tailKind === 'switch' || tailKind === 'thin') {
    stroke(place(tailX, tailY), place(tailX - 0.09, tailY - 0.2), place(tailX - 0.05, tailY - 0.5), 1.6, dark);
    if (tailKind !== 'thin') dot(place(tailX - 0.05, tailY - 0.52), 3.6, dark);
  } else if (tailKind !== 'none')
    line(
      place(tailX + 0.02, tailY), place(tailX - 0.06, tailY + (tailKind === 'flag' ? -0.08 : 0.03)), 3,
      tailKind === 'scut' ? c2 : dark
    );
  const stations = [-0.47, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.38, 0.44],
    flare = station => (station < -0.45 || station > 0.42 ? 0.22 * (build.top(station) - build.bot(station)) : 0);
  fill(
    [
      ...stations.map(station => place(station * length, build.top(station) - flare(station))),
      ...stations
        .slice()
        .reverse()
        .map(station => place(station * length, build.bot(station) + flare(station)))
    ],
    c1,
    scale * 0.07
  );
  stroke(
    place(-0.3 * length, build.bot(-0.3) + 0.07), place(0, build.bot(0) + 0.05),
    place(0.3 * length, build.bot(0.3) + 0.07), deep * scale * 0.2, c2
  );
  if (def.mark)
    for (let i = 0; i < 8; i++) {
      const station = -0.36 + R() * 0.68;
      dot(
        place(station * length, build.bot(station) + (build.top(station) - build.bot(station)) * (0.45 + R() * 0.4)),
        deep * scale * 0.13, c2
      );
    }
  fore(0, legColour);
  hind(0, legColour);
  const neckWidth = Math.max(3, build.nk * deep * scale * 0.62);
  line(place(build.nbf * length - 0.08, build.nbu - 0.1), place(headX, headY), neckWidth, c1);
  if (col(def.mane, 0))
    line(place(build.nbf * length - 0.06, build.nbu + 0.06), place(headX - 0.06, headY + 0.02), 2.4, def.mane);
  const earBase = [headX - 0.03, headY + headDepth * 0.4],
    hare = build.head === 'hare',
    earLength = hare ? headLength * 1.05 : 0.13 * build.ear;
  if (def.ears)
    line(
      place(headX - 0.08, headY + 0.04), place(headX - 0.13, headY - 0.28), headLength * scale * 0.55, mul(c1, 0.82)
    );
  else if (build.earup || hare)
    line(
      place(earBase[0], earBase[1]), place(earBase[0] - earLength * 0.35, earBase[1] + earLength),
      Math.max(1.8, earLength * scale * 0.28), dark
    );
  else
    line(
      place(earBase[0], earBase[1]), place(earBase[0] - earLength, earBase[1] - earLength * 0.2),
      Math.max(1.8, earLength * scale * 0.3), dark
    );
  line(place(headX, headY), place(muzzleX, muzzleY), Math.max(3, headDepth * scale * 0.8), c1);
  if (def.trunk)
    stroke(
      place(muzzleX, muzzleY), place(muzzleX + 0.07, muzzleY - 0.3), place(muzzleX - 0.03, 0.12),
      headLength * scale * 0.24, c1
    );
  if (def.antler === 'palm')
    stroke(
      place(earBase[0], earBase[1]), place(headX - 0.1, headY + 0.34), place(headX - 0.34, headY + 0.3), 4.5, BONE
    );
  else if (def.antler) {
    stroke(
      place(earBase[0], earBase[1]), place(headX - 0.22, headY + 0.3), place(headX + 0.02, headY + 0.46), 1.7, BONE
    );
    line(place(headX - 0.1, headY + 0.26), place(headX + 0.1, headY + 0.3), 1.4, BONE);
  } else if (typeof def.horn === 'number') {
    if (def.horn > 1)
      stroke(
        place(earBase[0], earBase[1]), place(headX - 0.24, headY + 0.26), place(headX - 0.2, headY + 0.02), 2.8,
        mul(BONE, 0.6)
      );
    else
      stroke(
        place(earBase[0], earBase[1]), place(headX - 0.1, headY + 0.2), place(headX - 0.03, headY + 0.36), 1.9,
        mul(BONE, 0.5)
      );
  }
}

/* A PENGUIN, upright, its front half turned to one; a downy chick at its feet */
function penguin(def, c1) {
  const front = def.col2,
    dark = mul(c1, 1.5);
  ground();
  stroke([92, 16], [102, 40], [95, GY - 3], 26, c1);
  stroke([86, 25], [82, 46], [87, GY - 4], 19, front);
  line([97, GY - 6], [107, GY - 1], 4, c1);
  stroke([88, 17], [87, 12], [83, 11], 14, c1);
  line([78, 12], [69, 13], 3.4, def.bill);
  stroke([99, 26], [109, 41], [108, 55], 6, dark);
  stroke([77, 27], [70, 40], [70, 51], 5, c1);
  for (const x of [82, 94]) line([x, GY - 1], [x - 9, GY], 4, def.feet);
  if (def.brow) line([84, 6], [90, 6], 4, front);
  if (col(def.crest, 0)) stroke([82, 8], [90, 5], [99, 9], 2.6, def.crest);
  if (def.ring) dot([82, 10], 5, front);
  if (def.strap) {
    dot([80, 14], 9, front);
    stroke([90, 13], [85, 20], [77, 19], 1.6, c1);
  }
  dot([82, 10], 2.4, DARK);
  dot([56, GY - 9], 16, [0.34, 0.34, 0.35]);
  dot([53, GY - 20], 9, [0.2, 0.2, 0.21]);
}
/* WHO LIES AND STANDS ON THE LAVA (islanders.js): an iguana on its rock, a tortoise, a bird that stands */
function lizard(def, c1) {
  ground();
  stroke([92, GY - 9], [128, GY - 11], [154, GY - 2], 7, c1);
  stroke([112, GY - 11], [82, GY - 20], [54, GY - 17], 17, c1);
  stroke([60, GY - 18], [48, GY - 24], [38, GY - 21], 13, def.head);
  for (let i = 0; i < 11; i++) line([52 + i * 6, GY - 25 - 3 * Math.sin(i / 3)], [55 + i * 6, GY - 32 - 2 * Math.sin(i / 3)], 2.6, def.crest);
  for (const [x, out] of [[64, -8], [104, 9]]) stroke([x, GY - 14], [x + out, GY - 9], [x + out * 0.6, GY - 1], 5, mul(c1, 0.8));
  dot([45, GY - 24], 2.4, DARK);
}
function tortoise(def, c1) {
  ground();
  for (const x of [66, 114]) line([x, GY - 22], [x - 2, GY - 1], 13, def.legc);
  stroke([62, GY - 28], [44, GY - 34], [34, GY - 46], 9, def.legc);
  line([36, GY - 47], [27, GY - 45], 10, mul(def.legc, 1.1));
  stroke([54, GY - 20], [90, GY - 62], [128, GY - 20], 34, c1);
  stroke([58, GY - 20], [92, GY - 26], [126, GY - 20], 9, mul(c1, 0.7));
  for (const [x, y] of [[72, 34], [90, 40], [108, 34], [80, 24], [100, 24]]) dot([x, GY - y], 10, def.col2);
  dot([31, GY - 48], 2.4, DARK);
}
function onRock(def, c1) {
  const front = def.under;
  ground();
  stroke([112, 58], [106, GY - 16], [118, GY - 4], 9, c1);
  stroke([84, 24], [98, 42], [94, GY - 10], 24, front);
  stroke([94, 32], [106, 46], [112, GY - 10], 13, def.white ? def.col2 : c1);
  stroke([88, 28], [86, 18], [80, 13], 13, def.head || c1);
  if (def.pouch) dot([72, 30], 24, def.pouch);
  line([76, 13], [58, 17], 4, def.bill);
  for (const x of [86, 98]) line([x, GY - 1], [x - 12, GY], 5, def.feet);
  dot([79, 11], 2.6, DARK);
}
/* A PUFFIN before its burrow: upright, a pale face, and a bill as deep as it is long */
function puffin(def, c1) {
  const front = col(def.under, [0.9, 0.9, 0.9]);
  ground();
  stroke([96, 26], [104, 44], [98, GY - 5], 24, c1);
  stroke([89, 34], [86, 48], [90, GY - 6], 16, front);
  line([100, GY - 8], [110, GY - 2], 4, c1);
  stroke([94, 26], [93, 19], [88, 17], 15, c1);
  dot([84, 20], 11, col(def.head, front));
  stroke([80, 15], [70, 18], [79, 25], 5.5, def.bill);
  for (const x of [86, 97]) line([x, GY - 1], [x - 8, GY], 4, def.feet);
  dot([85, 18], 2.2, DARK);
}
/* every way of lying or standing ashore (`folk` in the rows of the kinds) has its portrait here: tools/checks.mjs draws them all */
const FOLK = {
  sugarbird: onRock, iguana: lizard, landiguana: lizard, tortoise, stands: onRock, stub: onRock, pouch: onRock, penguin, puffin
};
/* A SEAL that lies on the ice */
function hauled(def, c1) {
  ground();
  stroke([140, GY - 5], [92, GY - 30], [44, GY - 12], 27, c1);
  stroke([132, GY - 5], [92, GY - 11], [50, GY - 7], 12, col(def.col2, mul(c1, 1.4)));
  stroke([52, GY - 13], [42, GY - 19], [34, GY - 19], 15, c1);
  line([31, GY - 17], [27, GY - 16], 7, mul(c1, 0.85));
  for (const y of [-2, -9]) line([140, GY - 5], [153, GY + y], 5, mul(c1, 0.75));
  stroke([66, GY - 9], [72, GY - 4], [82, GY - 1], 6, mul(c1, 0.65));
  const blotch = col(def.blotch, mul(c1, 0.7));
  for (let i = 0; i < 12; i++) dot([60 + i * 6, GY - 14 - R() * 12 * Math.sin(((i + 1) / 13) * Math.PI)], 2 + R() * 2, blotch);
  dot([34, GY - 22], 3.4, DARK);
  dot([26, GY - 17], 3, DARK);
}

/* A BIRD ON LONG LEGS, by the frame waders.js has for its genus */
function wader(def, c1) {
  if (def.laid) return penguin(def, c1);
  const build = wadeFrame(def),
    leg = build.tib + build.tar,
    scale = Math.min(
      62 / (leg + build.bd + Math.max(build.up[1], 0.1) + build.hd),
      104 / (build.bl + build.up[0] + build.hl + build.bk)
    ),
    cx = 88,
    legTopY = GY - leg * scale * 0.96,
    cy = legTopY - build.bd * scale * 0.35,
    bodyLength = build.bl * scale,
    bodyDepth = build.bd * scale,
    legColour = col(def.legc, DARK),
    legWidth = Math.max(1.5, build.tw * scale * 1.4);
  ground();
  line([cx + 2, legTopY], [cx + 4, GY], legWidth, mul(legColour, 0.7));
  stroke(
    [cx - 3, legTopY], [cx - 3 + build.tib * scale * 0.3, GY - build.tar * scale], [cx - 5, GY], legWidth, legColour
  );
  line([cx - 5, GY], [cx - 5 - build.toe * scale, GY], legWidth * 0.8, legColour);
  stroke(
    [cx + bodyLength * 0.5, cy + bodyLength * 0.14], [cx, cy + bodyDepth * 0.1],
    [cx - bodyLength * 0.42, cy - bodyLength * 0.1], bodyDepth * 1.05, c1
  );
  stroke(
    [cx + bodyLength * 0.5, cy + bodyLength * 0.1], [cx + bodyLength * 0.1, cy - bodyDepth * 0.3],
    [cx - bodyLength * 0.2, cy - bodyLength * 0.06], bodyDepth * 0.5, col(def.col2, mul(c1, 0.78))
  );
  if (col(def.prim, 0))
    line(
      [cx + bodyLength * 0.55, cy + bodyLength * 0.16], [cx + bodyLength * 0.3, cy + bodyLength * 0.08],
      bodyDepth * 0.35, def.prim
    );
  const neckBase = [cx - bodyLength * 0.38, cy - bodyDepth * 0.3],
    head = [neckBase[0] - build.up[0] * scale - 2, neckBase[1] - build.up[1] * scale],
    slack = Math.max(0, build.nl - Math.hypot(build.up[0], build.up[1])) * scale * build.bow;
  stroke(
    neckBase, [(neckBase[0] + head[0]) / 2 + slack * 0.9 + 2, (neckBase[1] + head[1]) / 2], head,
    Math.max(2.4, (build.nw + build.nt) * scale * 0.6), col(def.neckc, c1)
  );
  const headEnd = [head[0] - build.hl * scale * 0.8, head[1] + build.hl * scale * 0.1];
  line(head, headEnd, Math.max(3.4, build.hd * scale * 1.3), col(def.head, c1));
  if (col(def.crown, 0))
    dot(
      [head[0] - build.hl * scale * 0.3, head[1] - build.hd * scale * 0.55], Math.max(2.6, build.hd * scale * 0.7),
      def.crown
    );
  stroke(
    headEnd, [headEnd[0] - build.bk * scale * 0.5, headEnd[1] + 1],
    [headEnd[0] - build.bk * scale, headEnd[1] + 2 + build.bc * scale], Math.max(1.4, build.bkw * scale),
    col(def.bill, DARK)
  );
}

/* A CRAB, seen from before, by the frame crawlers.js has: its legs, its back, its eyes and claws; a hermit in its shell, and a
   mudskipper from the side */
function crawl(def, c1) {
  if (def.laid) return (FOLK[def.folk] || hauled)(def, c1);
  const build = crawlFrame(def),
    marks = col(def.back2, mul(c1, 0.6)),
    legColour = col(def.legs, c1),
    clawColour = col(def.claw, c1),
    scale = 96,
    cx = 80,
    cy = GY - build.cy * scale * 1.05;
  ground();
  if (build.fish) {
    stroke([124, GY - 5], [90, GY - 9], [52, GY - 13], 11, c1);
    line([56, GY - 14], [50, GY - 13], 17, c1);
    line([70, GY - 9], [64, GY - 1], 5, legColour);
    for (let i = 0; i < 4; i++) line([74 + i * 5, GY - 17], [78 + i * 7, GY - 34 + i * 3], 4,
      i % 2 ? def.blue : clawColour);
    dot([52, GY - 24], 6, DARK);
    for (let i = 0; i < 6; i++) dot([60 + i * 9, GY - 10 + (i % 2) * 3], 2.4, def.blue);
    return;
  }
  for (const side of [-1, 1])
    for (let leg = 0; leg < build.pairs; leg++) {
      const out = 0.5 - leg * 0.05,
        knee = [cx + side * (out * 0.72 + 0.02) * scale, GY - (build.knee + leg * 0.03) * scale];
      stroke([cx + side * build.cw * scale * 0.8, cy], knee, [cx + side * (out + 0.03) * scale, GY - leg * 1.5], 3,
        legColour);
    }
  if (build.house) {
    const [shell, band] = def.shell[0];
    dot([cx + 14, GY - 46], 24, mul(shell, 0.85));
    dot([cx + 2, GY - 32], 46, shell);
    for (let i = 0; i < 3; i++) stroke([cx - 17, GY - 26 - i * 9], [cx + 4, GY - 32 - i * 9], [cx + 22,
      GY - 26 - i * 9], 2.6, band);
    dot([cx - 4, GY - 14], 20, DARK);
  }
  line([cx - build.cw * scale * 0.8, cy], [cx + build.cw * scale * 0.8, cy], build.ch * scale * 1.15, c1);
  line([cx - build.cw * scale * 0.4, cy - 3], [cx + build.cw * scale * 0.4, cy - 3], 2.4, marks);
  for (const side of [-1, 1]) {
    const eye = [cx + side * build.gap * scale * 1.3, cy - (build.ch * 0.5 + build.stalk) * scale - 2];
    line([cx + side * build.gap * scale, cy - 3], eye, 2, clawColour);
    dot(eye, 4.6, DARK);
    /* the one claw of a male fiddler, held up */
    if (build.boast && side > 0) stroke([cx + 20, cy], [cx + 34, cy - 14], [cx + 28, cy - 36], 12, clawColour);
    else stroke([cx + side * build.cw * scale * 0.7, cy + 3], [cx + side * 16, GY - 9], [cx + side * 7, GY - 3], 5.5,
      clawColour);
  }
}

/* A BIRD ON THE WATER, by the frame swimmers.js has */
function swim(def, c1) {
  const build = swimFrame(def),
    scale = Math.min(150, 58 / (build.bh + build.up[1] + build.hd), 100 / build.bl),
    bodyLength = build.bl * scale,
    bodyHeight = build.bh * scale,
    waterY = 64,
    x0 = 86 - bodyLength / 2,
    x1 = x0 + bodyLength,
    midX = (x0 + x1) / 2,
    headColour = col(def.col2, c1);
  stroke(
    [x1 - bodyHeight * 0.4, waterY - bodyHeight * 0.45], [midX, waterY - bodyHeight * 0.6],
    [x0 + bodyHeight * 0.4, waterY - bodyHeight * 0.42], bodyHeight, c1
  );
  line(
    [x1 - bodyHeight * 0.3, waterY - bodyHeight * 0.6],
    [x1 + build.tl * scale * 0.8, waterY - bodyHeight * 0.6 - build.tup * build.tl * scale], bodyHeight * 0.35,
    col(def.tailc, mul(c1, 0.8))
  );
  stroke(
    [x1 - bodyHeight * 0.6, waterY - bodyHeight * 0.75], [midX, waterY - bodyHeight],
    [x0 + bodyHeight * 0.9, waterY - bodyHeight * 0.7], bodyHeight * 0.4, col(def.back, mul(c1, 0.8))
  );
  const neckBase = [x0 + build.nbf * bodyLength * 0.5, waterY - bodyHeight * 0.75],
    head = [neckBase[0] - build.up[0] * scale, neckBase[1] - build.up[1] * scale],
    slack = Math.max(0, build.nl - Math.hypot(build.up[0], build.up[1])) * scale * build.bow;
  stroke(
    neckBase, [(neckBase[0] + head[0]) / 2 + slack * 0.8, (neckBase[1] + head[1]) / 2], head,
    Math.max(3, (build.nw + build.nt) * scale * 0.45), headColour
  );
  const headEnd = [head[0] - build.hl * scale * 0.7, head[1] + 1];
  line(head, headEnd, Math.max(4, build.hd * scale * 0.95), headColour);
  line(
    headEnd, [headEnd[0] - build.bk * scale, headEnd[1] + 1.5], Math.max(1.6, build.bkw * scale * 1.2),
    col(def.bill, [0.5, 0.4, 0.12])
  );
  stroke([x0 - 14, waterY + 1], [midX, waterY + 3], [x1 + 16, waterY], 3, WATER, 0.8);
  stroke([x0 - 2, waterY + 7], [midX, waterY + 8], [x1 + 6, waterY + 6], 2, WATER, 0.5);
}

/* A BIRD IN THE AIR, as it comes towards the eye: long level wings with fingers on one that soars, a gull's bent wing
   on the others */
function bird(def, c1) {
  const soaring = def.form === 'soar',
    wingWidth = soaring ? 12 : 8,
    tipColour = col(def.tip, col(def.flight, mul(c1, 0.5))),
    underColour = col(def.under, c1),
    cy = 44;
  for (const side of [-1, 1]) {
    if (soaring) {
      stroke([80 + side * 8, cy + 2], [80 + side * 36, cy - 6], [80 + side * 66, cy - 10], wingWidth, c1);
      for (let k = 0; k < 3; k++)
        line([80 + side * 64, cy - 10 + k], [80 + side * (72 + k * 1.5), cy - 16 + k * 5], 1.8, tipColour);
    } else {
      stroke([80 + side * 6, cy + 2], [80 + side * 26, cy - 22], [80 + side * 56, cy - 2], wingWidth, c1);
      line([80 + side * 50, cy - 6], [80 + side * 58, cy], wingWidth * 0.6, tipColour);
    }
  }
  line([84, cy + 8], [90, cy + 15], soaring ? 9 : 6, col(def.tailc, mul(c1, 0.85)));
  line([76, cy], [84, cy + 7], soaring ? 13 : 10, underColour);
  dot([71, cy - 3], soaring ? 8 : 7, col(def.head, underColour));
  line([67, cy - 4], [63, cy - 3], 2, col(def.bill, DARK));
}

/* A WHALE, A DOLPHIN OR A SEAL, whole, as under water */
function whale(def, c1, c2) {
  const build = whaleFrame(def),
    depth = clamp(build.deep * 130, 14, 34),
    cy = 40;
  stroke([128, cy + 2], [140, cy - 4], [146, cy - 12], 4, c1);
  stroke([128, cy + 2], [141, cy + 5], [147, cy + 12], 4, c1);
  line([84, cy], [128, cy + 2], depth * 0.42, c1);
  stroke([24 + depth / 2, cy + 1], [60, cy - 3], [96, cy], depth, c1);
  stroke(
    [28 + depth / 2, cy + depth * 0.3], [60, cy + depth * 0.36], [98, cy + depth * 0.2], depth * 0.3, col(def.col2, c2)
  );
  if (build.dor || def.form === 'dolphin')
    stroke([86, cy - depth * 0.4], [92, cy - depth * 0.95], [97, cy - depth * 0.4], 3.5, mul(c1, 0.8));
  stroke([50, cy + depth * 0.3], [56, cy + depth * 0.8], [66, cy + depth * 0.85], 4, col(def.flip, mul(c1, 0.8)));
  if (build.beak) line([24, cy + 3], [15, cy + 4], 4, c1);
  dot([32 + depth * 0.2, cy], 1.6, DARK);
}

function fish(def, c1, c2) {
  const depth = clamp((def.deep || 0.3) * 110, 12, 56),
    cy = 42,
    tailColour = col(def.tail, mul(c1, 0.8));
  stroke([122, cy], [132, cy - depth * 0.2], [140, cy - depth * 0.42 - 3], 3.5, tailColour);
  stroke([122, cy], [132, cy + depth * 0.2], [140, cy + depth * 0.42 + 3], 3.5, tailColour);
  line([84, cy], [122, cy], depth * 0.4, c1);
  stroke([30 + depth / 2, cy], [60, cy - 2], [92, cy], depth, c1);
  stroke([52, cy - depth * 0.5], [70, cy - depth * 0.72], [92, cy - depth * 0.4], 3, mul(c1, 0.75));
  stroke(
    [34 + depth / 2, cy + depth * 0.3], [60, cy + depth * 0.38], [92, cy + depth * 0.22], depth * 0.26,
    col(def.belly, c2)
  );
  if (col(def.col2, 0))
    stroke([40 + depth / 2, cy - depth * 0.05], [66, cy - depth * 0.1], [100, cy], depth * 0.16, def.col2);
  dot([33 + depth * 0.25, cy - depth * 0.08], 2.2, DARK);
}

/* A TURTLE OR A RAY, from above */
function glide(def, c1) {
  const build = glideFrame(def);
  if (build.type === 'turtle') {
    const shellColour = col(def.shell, c1),
      markColour = col(def.mark, mul(shellColour, 0.6));
    stroke([64, 30], [48, 22], [38, 10], 7, c1);
    stroke([64, 54], [50, 62], [42, 76], 7, c1);
    line([104, 32], [114, 26], 5, c1);
    line([104, 52], [114, 58], 5, c1);
    line([52, 42], [40, 42], 11, c1);
    line([66, 42], [100, 42], 36, shellColour);
    for (let i = 0; i < 6; i++) dot([68 + (i % 3) * 15 + (i > 2 ? -4 : 4), i > 2 ? 50 : 34], 5, markColour, 0.8);
    return;
  }
  line([80, 50], [84, 82], 1.8, c1);
  for (const side of [-1, 1]) {
    stroke([80 + side * 6, 34], [80 + side * 40, 26], [80 + side * 70, 50], 15, c1);
    stroke([80 + side * 8, 46], [80 + side * 40, 48], [80 + side * 66, 52], 8, c1);
    if (build.ceph) line([80 + side * 7, 16], [80 + side * 9, 8], 4, c1);
  }
  line([80, 24], [80, 52], 24, c1);
  if (col(def.patch, 0)) for (const side of [-1, 1]) line([80 + side * 12, 30], [80 + side * 26, 30], 6, def.patch);
}

function jelly(def, c1) {
  const ringColour = col(def.ring, mul(c1, 0.8));
  for (let i = 0; i < 5; i++) {
    const x = 62 + i * 9;
    stroke([x, 36], [x + (R() - 0.5) * 14, 52], [x + (R() - 0.5) * 10, 68 + R() * 8], 1.8, ringColour, 0.7);
  }
  stroke([54, 36], [80, -2], [106, 36], 15, c1, 0.9);
  stroke([58, 37], [80, 42], [102, 37], 4, ringColour, 0.8);
}
const BEAST = {quad, wader, crawl, swim, flock: bird, soar: bird, whale, dolphin: whale, school: fish, glide, jelly};

/* a crown, or a bush: dabs of leaf about a middle, the dark ones under, the light ones high */
function dabs(cx, cy, halfWidth, halfHeight, leaf, count, width) {
  const light = leaf.map(v => v * 1.35 + 0.02),
    dark = mul(leaf, 0.62);
  for (let i = 0; i < count; i++) {
    const angle = R() * 6.283,
      r = Math.sqrt(R()) * 0.8,
      x = cx + Math.cos(angle) * halfWidth * r,
      y = cy + Math.sin(angle) * halfHeight * r,
      length = width * (0.5 + R() * 0.5),
      tilt = (R() - 0.5) * 5;
    line(
      [x - length * 0.5, y - tilt], [x + length * 0.5, y + tilt], width * (0.75 + R() * 0.5),
      i < count * 0.3 ? dark : y < cy - halfHeight * 0.2 ? light : leaf
    );
  }
}
const blooms = (cx, cy, halfWidth, halfHeight, colour, count) => {
  for (let i = 0; i < count; i++)
    dot([cx + (R() - 0.5) * halfWidth * 1.7, cy + (R() - 0.5) * halfHeight * 1.7], 3.4, colour);
};

/* A TREE, A SHRUB, A CORAL: by its form; leafColour: its leaf this season (none: bare), bloomColour: its bloom,
   trunkColour: its trunk */
function plant(def, leafColour, bloomColour, trunkColour) {
  const height = 62,
    top = GY - height,
    bare = !leafColour,
    leaf = leafColour || trunkColour,
    formKey = def.form === 'shrub' || (def.small && !PLANT[def.form]) ? 'shrub' : def.form;
  ground();
  (PLANT[formKey] || PLANT.round)(def, leaf, bloomColour, trunkColour, height, top, bare);
}
const PLANT = {
  spire(def, leaf, bloomColour, trunkColour, height, top, bare) {
    const crownWidth = clamp(def.w * height * 2.2, 34, 60);
    line([80, GY], [80, bare ? top : GY - 12], 3.5, trunkColour);
    for (let i = 0; i < 6; i++) {
      const y = top + 6 + i * 9.5,
        half = (crownWidth * 0.5 * (i + 1.5)) / 7;
      stroke([80 - half, y + 7], [80, y - 5], [80 + half, y + 7], bare ? 1.6 : 8, i % 2 ? leaf : mul(leaf, 0.7));
    }
  },
  column(def, leaf, bloomColour, trunkColour, height, top) {
    const crownWidth = clamp(def.w * height * 2, 14, 22);
    line([80, GY], [80, GY - 8], 3.5, trunkColour);
    line([80, GY - 8], [80, top + crownWidth / 2], crownWidth, mul(leaf, 0.8));
    line([77, GY - 12], [78, top + 10], crownWidth * 0.35, leaf.map(v => v * 1.3 + 0.01));
  },
  pine(def, leaf, bloomColour, trunkColour, height, top) {
    const crownWidth = clamp(def.w * height * 1.4, 30, 80);
    line([80, GY], [78, top + 16], 4, trunkColour);
    line([79, GY - 30], [78, top + 16], 3, col(def.trunk2, trunkColour));
    for (let i = 0; i < 3; i++) {
      const y = top + 6 + i * 9,
        half = crownWidth * 0.5 * (0.6 + 0.4 * R()) * (i ? 1 : 0.6);
      stroke([78 - half, y + 2], [78, y - 5], [78 + half, y + 2], 8, i ? leaf : leaf.map(v => v * 1.3 + 0.01));
    }
  },
  round(def, leaf, bloomColour, trunkColour, height, top, bare) {
    const crownWidth = clamp(def.w * height * 1.3, 34, 116),
      trunk2 = col(def.trunk2, 0);
    line([80, GY], [80, GY - height * 0.5], Math.max(3.4, crownWidth * 0.08), trunkColour);
    if (trunk2) for (let i = 0; i < 4; i++) line([78.5, GY - 6 - i * 7], [81, GY - 6 - i * 7], 1.5, trunk2);
    for (const side of [-1, 1])
      stroke(
        [80, GY - height * 0.36], [80 + side * crownWidth * 0.12, GY - height * 0.5],
        [80 + side * crownWidth * 0.3, GY - height * 0.72], 2.4, trunkColour
      );
    if (bare) {
      for (let i = 0; i < 7; i++) {
        const side = (i - 3) / 3;
        stroke(
          [80 + side * crownWidth * 0.1, GY - height * 0.5], [80 + side * crownWidth * 0.25, GY - height * 0.7],
          [80 + side * crownWidth * 0.42, top + 4 + Math.abs(side) * 14], 1.5, trunkColour
        );
      }
      return;
    }
    dabs(
      80, GY - height * 0.62, crownWidth * 0.5, height * 0.36, leaf, trunk2 || def.airy ? 11 : 15,
      clamp(crownWidth * 0.3, 11, 20)
    );
    if (bloomColour) blooms(80, GY - height * 0.62, crownWidth * 0.5, height * 0.36, bloomColour, 8);
  },
  umbrella(def, leaf, bloomColour, trunkColour, height, top) {
    const crownWidth = clamp(def.w * height * 1.4, 60, 118);
    line([80, GY], [80, GY - height * 0.5], 4, trunkColour);
    for (const side of [-1, 1])
      stroke(
        [80, GY - height * 0.45], [80 + side * crownWidth * 0.12, top + 22], [80 + side * crownWidth * 0.36, top + 12],
        2.6, trunkColour
      );
    stroke([80 - crownWidth / 2, top + 12], [80, top + 2], [80 + crownWidth / 2, top + 12], 9, mul(leaf, 0.7));
    stroke(
      [80 - crownWidth * 0.4, top + 8], [80, top], [80 + crownWidth * 0.4, top + 8], 5, leaf.map(v => v * 1.3 + 0.01)
    );
  },
  baobab(def, leaf, bloomColour, trunkColour, height, top, bare) {
    line([80, GY - 6], [80, top + 24], 24, trunkColour);
    for (let i = 0; i < 5; i++) {
      const end = [80 + (i - 2) * 15, top + 5 + Math.abs(i - 2) * 3];
      line([80 + (i - 2) * 5, top + 20], end, 4, trunkColour);
      if (!bare) dot(end, 9, leaf);
    }
  },
  palm(def, leaf, bloomColour, trunkColour, height, top) {
    stroke([84, GY], [78, GY - 30], [80, top + 10], def.stout ? 6 : 3.5, trunkColour);
    for (let i = 0; i < 7; i++) {
      const angle = -2.8 + i * 0.41,
        cosAngle = Math.cos(angle),
        sinAngle = Math.sin(angle);
      stroke(
        [80, top + 10], [80 + cosAngle * 20, top + 10 + sinAngle * 22 - 6],
        [80 + cosAngle * 32, top + 14 + (1 - Math.abs(sinAngle)) * 14], 3, i % 2 ? leaf : mul(leaf, 0.7)
      );
    }
  },
  bamboo(def, leaf, bloomColour, trunkColour, height, top) {
    for (let i = 0; i < 4; i++) {
      const x = 66 + i * 9;
      stroke([x, GY], [x + 2, GY - 30], [x + (i - 1.5) * 3, top + 4], 2.2, trunkColour);
    }
    dabs(80, top + 18, 24, 16, leaf, 10, 9);
  },
  cactus(def, leaf, bloomColour, trunkColour, height, top) {
    if (def.many) {
      for (let i = 0; i < 6; i++) {
        const side = i - 2.5;
        stroke(
          [80 + side * 3, GY], [80 + side * 7, GY - 24], [80 + side * 9, top + 10 + Math.abs(side) * 5], 5,
          i % 2 ? trunkColour : mul(trunkColour, 0.8)
        );
      }
      return;
    }
    stroke([80, GY - 20], [64, GY - 20], [64, GY - 38], 6, mul(trunkColour, 0.85));
    stroke([80, GY - 30], [95, GY - 30], [95, GY - 50], 6, mul(trunkColour, 0.85));
    line([80, GY], [80, top + 6], 9, trunkColour);
    line([78, GY - 4], [78, top + 10], 2, trunkColour.map(v => v * 1.3 + 0.01));
  },
  wands(def, leaf, bloomColour, trunkColour, height, top) {
    for (let i = 0; i < 7; i++) {
      const end = [80 + (i - 3) * 13, top + 4 + Math.abs(i - 3) * 5];
      stroke([80, GY], [80 + (i - 3) * 4, GY - 30], end, 2.2, i % 2 ? trunkColour : leaf);
      if (bloomColour) dot(end, 4.5, bloomColour);
    }
  },
  shrub(def, leaf, bloomColour, trunkColour, height, top, bare) {
    const halfWidth = clamp(def.w * 20 + 14, 22, 46);
    for (let i = 0; i < 3; i++)
      stroke(
        [80 + (i - 1) * 3, GY], [80 + (i - 1) * 8, GY - 10], [80 + (i - 1) * halfWidth * 0.5, GY - 22], 1.8, trunkColour
      );
    if (bare) {
      for (let i = 0; i < 6; i++)
        line(
          [80 + (i - 2.5) * halfWidth * 0.2, GY - 12],
          [80 + (i - 2.5) * halfWidth * 0.36, GY - 30 + Math.abs(i - 2.5) * 3], 1.4, trunkColour
        );
      return;
    }
    dabs(80, GY - 20, halfWidth, 13, leaf, 13, 11);
    if (bloomColour) blooms(80, GY - 20, halfWidth, 13, bloomColour, 8);
  },
  dome(def, leaf) {
    line([62, GY - 8], [98, GY - 8], 18, mul(leaf, 0.8));
    stroke([54, GY - 2], [80, GY - 48], [106, GY - 2], 26, leaf);
    stroke([64, GY - 16], [78, GY - 34], [92, GY - 22], 8, leaf.map(v => v * 1.3 + 0.02), 0.8);
  },
  fan(def, leaf) {
    for (let i = 0; i < 9; i++) {
      const angle = -2.62 + i * 0.262;
      stroke(
        [80, GY], [80 + Math.cos(angle) * 24, GY + Math.sin(angle) * 30],
        [80 + Math.cos(angle) * 44 + (R() - 0.5) * 6, GY + Math.sin(angle) * 56], 1.8, i % 2 ? leaf : mul(leaf, 0.75)
      );
    }
    stroke([56, GY - 22], [80, GY - 38], [104, GY - 22], 1.4, leaf);
    stroke([48, GY - 36], [80, GY - 56], [112, GY - 36], 1.4, leaf);
  },
  kelp(def, leaf, bloomColour, trunkColour, height, top) {
    for (let i = 0; i < 3; i++) {
      const x = 68 + i * 12,
        middle = [x + (R() - 0.5) * 26, GY - 34],
        end = [x + (R() - 0.5) * 14, top - 4];
      stroke([x, GY], middle, end, 2.4, mul(leaf, 0.8));
      for (let k = 1; k < 6; k++) {
        const t = k / 6,
          pointX = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * middle[0] + t * t * end[0],
          pointY = (1 - t) * (1 - t) * GY + 2 * t * (1 - t) * middle[1] + t * t * end[1],
          side = k % 2 ? 1 : -1;
        line([pointX, pointY], [pointX + side * 9, pointY - 4], 3.4, leaf);
      }
    }
  }
};

/* WHAT GROWS LOW: a tuft of grass, reeds, a few flowers, a cushion. colour: its colour this season, grass: the green
   of the world's grass */
function low(def, colour, grass, sea) {
  ground();
  const kind = def.kind;
  if (sea && kind !== 'grass') {
    if (/star/i.test(def.name)) {
      for (let i = 0; i < 5; i++) {
        const angle = -1.571 + i * 1.2566;
        line([80, GY - 22], [80 + Math.cos(angle) * 20, GY - 22 + Math.sin(angle) * 20], 6, colour);
      }
      dot([80, GY - 22], 9, colour);
      return;
    }
    line([60, GY - 5], [100, GY - 5], 11, mul(colour, 0.7));
    stroke([54, GY - 3], [80, GY - 28], [106, GY - 3], 12, colour);
    for (let i = 0; i < 8; i++)
      dot([60 + R() * 40, GY - 5 - R() * 12], 3, colour.map(v => v * 1.4 + 0.05));
    return;
  }
  /* a water lily: leaves that lie flat, and a flower held over them */
  if (kind === 'lily') {
    for (let i = 0; i < 6; i++) line([34 + i * 16, GY - 2 - (i % 2) * 7], [50 + i * 16, GY - 2 - (i % 2) * 7], 5, mul([0.2, 0.34, 0.13], 0.8 + 0.1 * (i % 3)));
    stroke([84, GY - 5], [82, GY - 18], [80, GY - 30], 2, [0.2, 0.26, 0.1]);
    for (let i = 0; i < 7; i++) {
      const angle = -2.75 + i * 0.39;
      line([80, GY - 30], [80 + Math.cos(angle) * 19, GY - 30 + Math.sin(angle) * 19], 5, colour);
    }
    dot([80, GY - 33], 4, GOLD);
    return;
  }
  if (kind === 'fungus') {
    const pale = [0.86, 0.82, 0.72],
      lighter = colour.map(v => v * 1.3 + 0.03);
    if (/^Calvatia/.test(def.latin)) {
      dot([66, GY - 17], 36, mul(colour, 0.72));
      dot([63, GY - 20], 27, colour);
      dot([104, GY - 9], 20, mul(colour, 0.8));
      dot([102, GY - 11], 13, colour);
    } else {
      const flecked = /^Amanita/.test(def.latin);
      for (const [x, tall, wide] of flecked ? [[68, 42, 23], [102, 25, 15]] : [[52, 24, 10], [76, 34, 13], [101, 27, 11]]) {
        line([x, GY], [x, GY - tall], wide * 0.3, pale);
        stroke([x - wide, GY - tall + 3], [x, GY - tall - wide * 0.9], [x + wide, GY - tall + 3], wide * 0.55, colour);
        stroke([x - wide * 0.5, GY - tall - 3], [x, GY - tall - wide * 0.7], [x + wide * 0.3, GY - tall - 4], wide * 0.2, lighter);
        if (flecked)
          for (let i = 0; i < 6; i++) dot([x + (i - 2.5) * wide * 0.3, GY - tall - wide * (0.16 + 0.2 * R())], wide * 0.13, pale);
      }
    }
    for (let i = 0; i < 6; i++) line([48 + i * 13, GY], [46 + i * 13 + R() * 6, GY - 7 - R() * 5], 1.6, grass);
    return;
  }
  if (kind === 'cushion') {
    line([60, GY - 5], [100, GY - 5], 11, mul(grass, 0.75));
    stroke([54, GY - 3], [80, GY - 30], [106, GY - 3], 12, grass);
    for (let i = 0; i < 10; i++) dot([60 + R() * 40, GY - 5 - R() * 12], 3.4, colour);
    return;
  }
  if (kind === 'flower') {
    for (let i = 0; i < 5; i++) {
      const x = 58 + i * 11 + (R() - 0.5) * 6,
        end = [x + (R() - 0.5) * 14, GY - 26 - R() * 26];
      stroke([x, GY], [x + (R() - 0.5) * 6, GY - 18], end, 1.6, grass);
      line([x, GY - 8], [x + (i % 2 ? 7 : -7), GY - 15], 2.6, grass);
      dot(end, 9, colour);
      dot(end, 3, GOLD);
    }
    return;
  }
  const tall = kind === 'reed',
    count = tall ? 6 : 12;
  for (let i = 0; i < count; i++) {
    const x = tall ? 56 + i * 9 : 64 + i * 2.8,
      end = tall
        ? [x + (R() - 0.5) * 10, GY - 48 - R() * 14]
        : [x + (i - count / 2) * 4.5 + (R() - 0.5) * 8, GY - 34 - R() * 24];
    stroke([x, GY], [x + (end[0] - x) * 0.3, GY - 26], end, tall ? 2 : 1.8, i % 3 ? colour : mul(colour, 0.7));
    if (tall && i % 2) line(end, [end[0], end[1] + 9], 4.5, [0.2, 0.11, 0.06]);
    else if (tall) line([x + (end[0] - x) * 0.4, GY - 28], [x + (end[0] - x) * 0.4 + 10, GY - 40], 2, colour);
    if (kind === 'plume' && i % 3 === 0)
      line(end, [end[0] + 3, end[1] - 9], 5, colour.map(v => v * 1.5 + 0.1), 0.9);
  }
}

/* the portrait of a kind of this world, as an svg; the rough edge of its strokes is the page's (the filter in
   index.html) */
export function sketch(W, entry) {
  const def = entry.defs[0],
    [c1, c2] = pair(W, entry);
  markup = '';
  R = seededRandom(entry.name);
  if (entry.kind === 'beast') (isWhale(def) ? whale : BEAST[def.form] || fish)(def, c1, c2);
  /* what lies low among the corals of a reef round the land is in the list of what is planted, but drawn as low */
  else if (entry.kind === 'plant' && !def.kind) {
    const record = W.flora.find(item => item.def === def);
    plant(
      def, col(first(record && record.leaf), null), col(first(record && record.bloom), null),
      col(def.trunk, [0.15, 0.11, 0.09])
    );
  } else low(def, c1, col(W.ground.grassA, [0.12, 0.22, 0.07]), W.under || entry.kind === 'plant');
  const brush = 'fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)"';
  return `<svg viewBox="0 0 160 84" aria-hidden="true"><g ${brush}>${markup}</g></svg>`;
}
