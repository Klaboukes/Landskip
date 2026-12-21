// What guards the rules and needs no browser. GitHub runs it on every pull request (.github/workflows/checks.yml); by hand:
//   node tools/checks.mjs          everything, with seeds 1 to 50
//   node tools/checks.mjs 300      the same with seeds 1 to 300
// 1. Every module under src/ and tools/ parses, and the page's own find each other: what one imports, another exports.
// 2. A seed fixes the world: each is made twice, the second time in the opposite order, so that a world that leans on the one made
//    before it shows as well. Math.random is taken away the whole time: a world that asks for it fails.
// 3. Every kind in nature.js has its name, its scientific name and its line in lore.js, and every kind a region names exists.
// Every fault is printed, and one fault is enough to fail.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const seeds = Number(process.argv[2] || 50);
if (!(seeds >= 1)) throw new Error('how many seeds? node tools/checks.mjs 50');
let faults = 0;
const fault = text => { faults++; console.log('FAULT  ' + text); };
const node = (...args) => spawnSync(process.execPath, args, {cwd: root, encoding: 'utf8'});

/* what went wrong and the first places it passed through */
const where = error => error.stack.split('\n').slice(0, 4).join('\n');

/* 1. the modules */
const modules = ['src', 'tools'].flatMap(folder => readdirSync(root + folder, {recursive: true})
  .filter(file => /\.m?js$/.test(file)).map(file => folder + '/' + file.replaceAll('\\', '/')));
for (const file of modules) {
  const run = node('--check', file);
  if (run.status !== 0) fault(`${file} does not parse:\n${run.stderr}`);
}
if (!faults) {
  /* it starts, and every picture the shaders look into is there: an empty one draws black and says nothing (the mirror
     image of the water was lost so for an afternoon, 2026-12-21) */
  const pictures = `const U = globalThis.PW.paint.debug.U; PW.run(1, 5);
    const empty = Object.keys(U).filter(key => /^t[A-Z]/.test(key) && !U[key].value);
    if (empty.length) { console.error('no picture in ' + empty.join(', ')); process.exit(1); }
    process.exit(0)`;
  const run = node('--import', './tools/headless.mjs', '--eval', pictures);
  if (run.status !== 0) fault(`the page does not start (tools/headless.mjs):\n${run.stderr || run.error}`);
}
console.log(`${modules.length} modules read`);

/* 2. the worlds. Math.random goes before world.js is read, so that a copy of it made there is the empty one too */
Math.random = () => { throw new Error('Math.random was asked for: a seed must fix the world'); };

/* a mark for each part of a world (its land, its plants, its animals ...), so that a fault says where it is. What begins with _ is
   a note a kind keeps of itself once it is asked for (ashore in nature.js), not the world */
function marks(world) {
  const out = {};
  for (const part of Object.keys(world)) {
    const hash = createHash('sha1'), met = new Map();
    const add = value => {
      if (ArrayBuffer.isView(value)) hash.update(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
      else if (value && typeof value === 'object') {
        if (met.has(value)) { hash.update('again' + met.get(value) + ';'); return; }
        met.set(value, met.size);
        const entries = value instanceof Map || value instanceof Set ? [...value] : null;
        if (entries) { hash.update('entries' + entries.length + ';'); entries.forEach(add); return; }
        const keys = Object.keys(value).filter(key => key[0] !== '_');
        hash.update((Array.isArray(value) ? 'list' : 'object') + keys.length + ';');
        for (const key of keys) { hash.update(key + ':'); add(value[key]); }
      } else hash.update(typeof value + String(value) + ';');
    };
    add(world[part]);
    out[part] = hash.digest('hex');
  }
  return out;
}

try {
  const {makeWorld, kindOf, SCENES} = await import('../src/world/world.js');
  const {surgeAt} = await import('../src/world/wind.js');
  const first = new Map(), began = performance.now();
  /* the wind (wind.js): every world has one; the step it blows on the map is one long; on land it has a speed, under water none */
  const windOf = (seed, world) => {
    const wind = world.wind;
    if (!wind || !(Math.abs(Math.hypot(wind.x, wind.z) - 1) < 1e-9) || !(wind.k >= 0) || wind.under !== world.under || (wind.v > 0) === world.under || !(wind.puff >= 0 && wind.puff <= 1) || (world.under && wind.puff > 0)) {
      fault(`world ${seed} has no wind that can blow: ${JSON.stringify(wind)}`);
    }
    /* the swell runs the way the wind blows, and carries the water less far the deeper it is */
    const swell = world.swell;
    if (!swell || swell.az !== wind.az || !(swell.h > 0) || !(surgeAt(swell, 5) > surgeAt(swell, 60)) || !(surgeAt(swell, 0) < 2)) {
      fault(`world ${seed} has no swell that can run: ${JSON.stringify(swell)}`);
    }
    return wind;
  };
  const make = seed => {
    try {
      const world = makeWorld(seed);
      windOf(seed, world);
      return marks(world);
    } catch (error) { fault(`world ${seed} cannot be made: ${where(error)}`); return null; }
  };
  for (let seed = 1; seed <= seeds; seed++) first.set(seed, make(seed));
  for (let seed = seeds; seed >= 1; seed--) {
    const one = first.get(seed), two = one && make(seed);
    if (!two) continue;
    const parts = new Set([...Object.keys(one), ...Object.keys(two)]), differ = [...parts].filter(part => one[part] !== two[part]);
    if (differ.length) fault(`world ${seed} is not the same the second time: ${differ.join(', ')}`);
  }
  /* under another sky the wind blows harder or softer, and the same way: its bearing is the seed's */
  for (let seed = 1; seed <= seeds; seed += 5) {
    try {
      const fair = makeWorld(seed, {sky: 'fair'}).wind, other = makeWorld(seed, {sky: 'grey'}).wind;
      if (fair.az !== other.az) fault(`world ${seed}: the wind blows another way under another sky`);
    } catch (error) { fault(`world ${seed} cannot be made under another sky: ${where(error)}`); }
  }
  /* what happens in some worlds (SCENES in world.js): a seed that gives it of itself gives the same world when it is asked for by name */
  for (let seed = 1, found = 0; seed <= 6000 && found < 3; seed++) {
    const scene = kindOf(seed).scene;
    if (!scene) continue;
    found++;
    try {
      const own = makeWorld(seed), one = marks(own), two = marks(makeWorld(seed, {scene}));
      if (!own.scene || own.scene.kind !== scene) fault(`world ${seed} should have a ${scene} and has none`);
      const differ = Object.keys(one).filter(part => one[part] !== two[part]);
      if (differ.length) fault(`world ${seed} is not the world ${scene}-${seed}: ${differ.join(', ')}`);
    } catch (error) { fault(`world ${seed} (${scene}) cannot be made: ${where(error)}`); }
  }
  /* and asked for by name in any other seed: each made twice as well */
  for (const scene of Object.keys(SCENES)) for (let seed = 1; seed <= seeds; seed += 10) {
    try {
      const world = makeWorld(seed, {scene}), one = marks(world), two = marks(makeWorld(seed, {scene}));
      windOf(seed, world);
      if (!world.scene || world.scene.kind !== scene) fault(`world ${scene}-${seed} has no ${scene}`);
      const differ = Object.keys(one).filter(part => one[part] !== two[part]);
      if (differ.length) fault(`world ${scene}-${seed} is not the same the second time: ${differ.join(', ')}`);
    } catch (error) { fault(`world ${scene}-${seed} cannot be made: ${where(error)}`); }
  }
  const lands = [...first.values()].filter(Boolean).map(one => one.h);
  if (new Set(lands).size < lands.length) fault('two seeds gave the same land');
  console.log(`${seeds} worlds made twice in ${((performance.now() - began) / 1000).toFixed(0)} s`);
} catch (error) { fault(`src/world/world.js cannot be read: ${error.stack}`); }

/* 3. the kinds */
try {
  const {FLORA, LOW, FAUNA, BIOMES} = await import('../src/world/nature.js');
  const {LORE} = await import('../src/world/lore.js');
  const tables = {FLORA, LOW, FAUNA};
  let kinds = 0;
  for (const [table, list] of Object.entries(tables)) for (const [key, kind] of Object.entries(list)) {
    kinds++;
    if (!kind.name) fault(`${table}.${key} has no name`);
    else if (!LORE.get(kind.name)) fault(`${table}.${key}: "${kind.name}" has no line in lore.js`);
    /* a genus and a species; a hybrid has a × between them */
    if (!/^[A-Z][a-z]+ (× ?)?[a-z]/.test(kind.latin || '')) fault(`${table}.${key} has no scientific name: "${kind.latin || ''}"`);
  }
  const named = (region, list, keys, table) => {
    for (const key of keys || []) if (!Object.hasOwn(table, key)) fault(`${region}.${list} names "${key}", which is not in nature.js`);
  };
  for (const [region, of] of Object.entries(BIOMES)) {
    named(region, 'trees', of.trees, FLORA);
    named(region, 'shrubs', of.shrubs, FLORA);
    named(region, 'low', of.low, LOW);
    named(region, 'fauna', of.fauna, FAUNA);
    if (of.gardens) {
      const {between, garden, host, guest, grazer} = of.gardens;
      named(region, 'gardens.between', [...between.map(([key]) => key), host].filter(Boolean), {...FLORA, ...LOW});
      named(region, 'gardens.garden', [...garden.flatMap(([keys]) => keys), guest, grazer && grazer[0]].filter(Boolean), FAUNA);
    }
    for (const [season, its] of Object.entries(of.season)) named(region, `season.${season}.away`, its.away, FAUNA);
    for (const ocean of of.oceans || []) {
      named(region, `oceans (${ocean.where})`, ocean.not, FAUNA);
      const own = ocean.own || {};
      named(region, `${ocean.key}.trees`, own.trees, FLORA);
      named(region, `${ocean.key}.shrubs`, own.shrubs, FLORA);
      named(region, `${ocean.key}.low`, own.low, LOW);
      named(region, `${ocean.key}.fauna`, own.fauna, FAUNA);
    }
    /* the seas round the land: what grows there may be of either table of plants */
    const plants = {...FLORA, ...LOW};
    for (const sea of [of.reef, ...(of.oceans || []).map(ocean => ocean.reef)]) {
      if (!sea) continue;
      const grown = [...(sea.lead || []), ...sea.between, ...(sea.forest ? sea.forest.kelps : [])].map(([key]) => key);
      named(region, 'reef (plants)', [...sea.trees, ...grown, sea.meadow, sea.host].filter(Boolean), plants);
      const swum = [...sea.fauna, ...sea.shoals, ...sea.garden.flatMap(([keys]) => keys), sea.guest];
      named(region, 'reef (animals)', swum.filter(Boolean), FAUNA);
    }
  }
  console.log(`${kinds} kinds in ${Object.keys(BIOMES).length} regions read`);
} catch (error) { fault(`the lists of kinds cannot be read: ${error.stack}`); }

console.log(faults ? `${faults} fault${faults > 1 ? 's' : ''}` : 'all is well');
process.exitCode = faults ? 1 : 0;
