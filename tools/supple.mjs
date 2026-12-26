// Does a kind move as a living body does, or on rails? Every kind stood in the line-up and set going, and what is painted of it followed for some seconds:
//   node tools/supple.mjs                      the table: a line that starts with ! walks or beats its wings with a body that hardly stirs
//   node tools/supple.mjs flamingo,bison       these kinds alone
//   node tools/supple.mjs 2/6                 the second of six parts of all kinds: six at once take a minute
//   PWROOT=file:///C:/source/Landskip/ node tools/supple.mjs     another checkout, to compare with (see headless.mjs, which this loads by itself)
// up, side, on: how far the middle of all its strokes goes up and down, from side to side, and ahead and back, seen from where the animal is said to be, in hundredths of its size: twice the spread
// round its slow trend. jolt: the largest change of that middle's acceleration from one frame to the next (30 a second), in m/s² for an animal a metre large. slip: how far a foot that is down moves, m.
import {registerHooks} from 'node:module';
/* the layers of fauna.js, which the page does not give away */
registerHooks({load(url, context, next) {
  const loaded = next(url, context);
  if (!url.endsWith('/paint/brush.js')) return loaded;
  const source = String(loaded.source).replace(/export function layer\(max\) \{\s*return (\{[^}]*\});/, (all, made) =>
    `export function layer(max) {\n  const made = ${made};\n  if (new Error().stack.includes('fauna.js')) (globalThis.LAYERS ||= []).push(made);\n  return made;`);
  return {...loaded, source};
}});
await import('./headless.mjs');
const {PW, LAYERS} = globalThis,
  STROKE = 32, FPS = 30, SECONDS = 8,
  given = process.argv[2] || '',
  part = /^(\d+)\/(\d+)$/.exec(given),
  asked = given && !part ? given.split(',') : null,
  STIRS = ['quad', 'wader', 'flock'],   /* one that sails, or lies on the mud, may hold still */
  LAND = {quad: 1, wader: 1, crawl: 1}, SEA = {school: 1, glide: 1, jelly: 1};
if (!LAYERS) throw new Error('no layers: has layer() in brush.js been written anew?');
PW.pause?.();
const kinds = Object.entries(PW.census.kinds).filter(([key, def]) => (!asked || asked.includes(key)) && !def.laid && !def.awash && !def.asleep)
  .filter((kind, i) => !part || i % +part[2] === part[1] - 1);

/* the middle of all strokes, each counted by the paint it lays; the shadow and the water left out by their low opacity count little */
function middle() {
  let sum = 0, x = 0, y = 0, z = 0;
  for (const {a, n} of LAYERS)
    for (let i = 0; i < n; i++) {
      const at = i * STROKE, long = Math.hypot(a[at + 8] - a[at], a[at + 9] - a[at + 1], a[at + 10] - a[at + 2]),
        paint = a[at + 23] * a[at + 3] * (long + a[at + 3]);
      sum += paint;
      x += paint * (a[at] + a[at + 4] * 2 + a[at + 8]) / 4;
      y += paint * (a[at + 1] + a[at + 5] * 2 + a[at + 9]) / 4;
      z += paint * (a[at + 2] + a[at + 6] * 2 + a[at + 10]) / 4;
    }
  return sum ? [x / sum, y / sum, z / sum] : null;
}
/* twice the spread of a row round its own mean over a second and a half to either side */
function stirs(row) {
  const wide = 1.5 * FPS;
  let sum = 0, count = 0;
  for (let i = wide; i < row.length - wide; i += 3) {
    let mean = 0;
    for (let j = i - wide; j <= i + wide; j += 3) mean += row[j];
    sum += (row[i] - mean / (Math.floor((2 * wide) / 3) + 1)) ** 2;
    count++;
  }
  return 2 * Math.sqrt(sum / count);
}
function jolts(row, size) {
  let most = 0;
  for (let i = 3; i < row.length; i++) most = Math.max(most, Math.abs(row[i] - 3 * row[i - 1] + 3 * row[i - 2] - row[i - 3]));
  return (most * FPS * FPS) / size;
}
function follow(key, def) {
  const x = -60, z = 105,
    animal = PW.census.parade([key], x, z, {walk: true, up: def.span ? 25 : 12, rad: 60})[0];
  if (!animal) return null;
  const size = (def.size || def.span) * (animal.s || 1),
    tall = def.form === 'crawl' ? 0.2 : 0.5,
    look = () => {
      /* beside it, always as far off, so that no stroke comes or goes with the distance */
      const out = size * 9, h = animal.h || 0, base = animal.by ?? animal.y ?? 0;
      PW.look(animal.x - Math.sin(h) * out, base + size * tall, animal.z + Math.cos(h) * out, Math.atan2(Math.sin(h), Math.cos(h)), 0, 12);
    };
  look();
  for (let i = 0; i < 4 * FPS; i++) PW.live(1 / FPS, FPS);
  const rows = [[], [], []], feet = animal.ft instanceof Float32Array ? animal.ft : null;
  let slip = 0, held = null;
  for (let i = 0; i < SECONDS * FPS; i++) {
    look();
    PW.live(1 / FPS, FPS);
    const at = middle();
    if (!at) return null;
    const cos = Math.cos(animal.h || 0), sin = Math.sin(animal.h || 0), dx = at[0] - animal.x, dz = at[2] - animal.z;
    rows[0].push(at[1] - (animal.by ?? animal.y ?? 0));
    rows[1].push(dz * cos - dx * sin);
    rows[2].push(dx * cos + dz * sin);
    if (feet) {
      if (held)
        for (let f = 0; f < feet.length; f += 9)
          if (feet[f + 6] >= 1 && held[f + 6] >= 1) slip = Math.max(slip, Math.hypot(feet[f] - held[f], feet[f + 1] - held[f + 1]));
      held = feet.slice();
    }
  }
  return {move: rows.map(row => (100 * stirs(row)) / size), jolt: Math.max(...rows.map(row => jolts(row, size))), slip: feet ? slip : null, v: animal.v || 0};
}
const show = value => value.toFixed(2).padStart(6);
let stiff = 0;
console.log('  kind                 form     m/s     up   side     on   jolt   slip');
for (const under of [false, true]) {
  PW.another(7, under ? {biome: 'reef', layout: 'bank', sky: 'noon'} : {biome: 'tundra', layout: 'plain', season: 'summer'});
  PW.run(15, 10);
  for (const [key, def] of kinds) {
    if (!!SEA[def.form] !== under || !(LAND[def.form] || under || def.form === 'flock' || def.form === 'soar')) continue;
    let found = null;
    try { found = follow(key, def); } catch (error) { console.log('x', key, error.message); continue; }
    if (!found) { console.log('? ', key.padEnd(20), def.form, 'nothing painted'); continue; }
    const [up, side, on] = found.move, bad = STIRS.includes(def.form) && Math.max(up, side) < 0.25;
    if (bad) stiff++;
    console.log(`${bad ? '!' : ' '} ${key.padEnd(20)} ${def.form.padEnd(6)} ${show(found.v)} ${show(up)} ${show(side)} ${show(on)} ${show(found.jolt)} ${found.slip === null ? '' : show(found.slip)}`);
  }
}
console.log(`${stiff} on rails`);
process.exit(0);
