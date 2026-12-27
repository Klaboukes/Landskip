// What guards the rules and needs no browser. GitHub runs it on every pull request (.github/workflows/checks.yml); by hand:
//   node tools/checks.mjs          everything, with seeds 1 to 50
//   node tools/checks.mjs 300      the same with seeds 1 to 300
// 1. Every module under src/ and tools/ parses, and the page's own find each other: what one imports, another exports.
//    And a world of every region is painted for some seconds, without a screen (headless.mjs): a name that a painter uses and nothing gives
//    is not seen by the parser (a merge lost two of them so, 2026-12-24). A painter that is seldom called is not reached so either:
//    unknown.mjs reads every module for such names.
//    And three worlds with water of its own colour are opened in a day that passes (a setting): what the brush is told there are numbers it can
//    use. Every such lake was a red blaze for two days, for nothing here opened a world so (2026-12-26).
//    And index.html lists, for the browser to fetch at once, the modules that main.js imports and no other (preload.mjs).
//    And the copy of the page for another site can be made of index.html as it is now (guest.mjs).
//    And the page's styles and scripts keep to what a Firefox 115 knows: no :has(), no ARIA set as a property of an element.
//    And the portrait of every kind is drawn (sketch.js): one that fails leaves the panel of its world without its pictures
//    (three penguins and the puffin ashore did, 2026-12-24).
// 2. A seed fixes the world: each is made twice, the second time in the opposite order, so that a world that leans on the one made
//    before it shows as well. Math.random is taken away the whole time: a world that asks for it fails.
//    The first time it is listened to as well (src/sound/ear.js): every voice has a level that can be played, and the world is the same as one
//    nobody listened to.
//    And in 300 of them, and in some of those made a night, no group is there at an hour or in a weather in which its kind would not be
//    (hours.js; --about), and no kind of PLAIN, a short list kept here apart from hours.js so that a slip there shows.
//    The seeds are shared out over several processes that run side by side (--worlds, --about, --scenes: this file calls itself).
// 3. Every kind in nature.js has its name, its scientific name and its line in lore.js, and every kind a region names exists.
//    Every line of the lore belongs to a kind and ends as a sentence does: one that is broken over two lines in its file is cut
//    off on the label at the break (three of Galápagos were, 2026-12-24).
// 4. The globe (places.js): every region has a name, a story (stories.js) and a mark on it, every part of a region one mark, on land or in the sea as it
//    should be; and 50 numbers it finds for a mark and a season give worlds of that place and season.
// Every fault is printed, and one fault is enough to fail.
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, readdirSync, readFileSync, rmSync} from 'node:fs';
import {availableParallelism, tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {takeTurn} from './turns.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
/* a part of the worlds, for the process that asked: --worlds <from> <to>, --about <from> <to> <made>, or --scenes <seeds>; it answers in one line of JSON */
const part = /^--(worlds|about|scenes)$/.test(process.argv[2]) ? process.argv[2].slice(2) : null;
/* --about: the seeds up to this one have been looked at as they were made twice, and are made a night here */
const made = Number(process.argv[5] || 0);
const seeds = part === 'about' ? Number(process.argv[4]) : part ? Number(process.argv.at(-1)) : Number(process.argv[2] || 50);
if (!(seeds >= 1)) throw new Error('how many seeds? node tools/checks.mjs 50');
const found = [];
const fault = text => { found.push(text); if (!part) console.log('FAULT  ' + text); };
/* node with these words; an object as the last one: what is added to its environment */
const node = (...args) => new Promise(done => {
  const env = typeof args.at(-1) === 'object' ? {...process.env, ...args.pop()} : process.env;
  const run = spawn(process.execPath, args, {cwd: root, env}), out = {stdout: '', stderr: ''};
  for (const pipe of ['stdout', 'stderr']) run[pipe].setEncoding('utf8').on('data', text => { out[pipe] += text; });
  run.on('error', error => done({...out, status: -1, stderr: String(error)}));
  run.on('close', status => done({...out, status}));
});

/* half the machine's cores at the most, and never more than eight: the laptop stays usable */
const HANDS = Math.max(2, Math.min(8, Math.floor(availableParallelism() / 2)));
/* the jobs, so many at a time, their answers in the order they were given */
async function shareOut(jobs) {
  const answers = [];
  let next = 0;
  const hand = async () => { while (next < jobs.length) { const i = next++; answers[i] = await jobs[i](); } };
  await Promise.all(Array.from({length: HANDS}, hand));
  return answers;
}

/* what went wrong and the first places it passed through */
const where = error => error.stack.split('\n').slice(0, 4).join('\n');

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

/* a part of the worlds, in a process of its own. Math.random goes before world.js is read, so that a copy of it made there is the empty one too */
if (part) {
  Math.random = () => { throw new Error('Math.random was asked for: a seed must fix the world'); };
  const first = new Map();
  try {
    const {makeWorld, kindOf, eyeAt, guestsAt, SCENES, LAYOUTS} = await import('../src/world/world.js');
    const {survey, heard, calm} = await import('../src/sound/ear.js');
    const {surgeAt} = await import('../src/world/wind.js');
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
    /* who is about. PLAIN: what nobody doubts, by the genus: not seen on the wing or on its feet by night, and not by day */
    const {doing, whenOf} = await import('../src/world/hours.js'), {FAUNA, BIOMES} = await import('../src/world/nature.js'), {partsFor} = await import('../src/world/parts.js');
    const PLAIN = {
      night: ['Gyps', 'Aquila', 'Buteo', 'Falco', 'Apus', 'Tachymarptis', 'Hirundo', 'Merops', 'Larus', 'Sturnus', 'Corvus', 'Psittacula', 'Papio', 'Phacochoerus', 'Marmota', 'Chromis', 'Pseudanthias'],
      day: ['Tyto', 'Strix', 'Caprimulgus', 'Chordeiles', 'Pipistrellus', 'Tadarida', 'Eidolon', 'Pteropus', 'Noctilio', 'Myripristis', 'Sargocentron', 'Holocentrus']
    };
    const aboutIn = (seed, world) => {
      const {when} = world, at = `world ${seed} (${when.hour}, ${when.weather})`;
      if ((world.sky.kind === 'night') !== (when.hour === 'night')) fault(`${at} has the sky ${world.sky.kind}`);
      /* far from any sea there is no water to the horizon, but for the great lake before a delta */
      if (world.biomeDef.inland && LAYOUTS[world.layout].out !== 1 && world.layout !== 'delta') fault(`${at}: ${world.biome}, ${world.layout}, far from any sea`);
      for (const group of world.groups) {
        if (group.cast) continue; /* a spectacle has the sky it asks for */
        const def = FAUNA[group.species.key], does = doing(def, when);
        /* far from any sea nothing lives that needs one */
        if (world.biomeDef.inland && ((def.form === 'crawl' && !def.gator) || def.hab === 'swash' || def.needs === 'sea')) fault(`${at}: ${def.name}, far from any sea`);
        if (does === 'gone') fault(`${at}: ${def.name} would not be there`);
        if ((does === 'rest') !== !!group.rest) fault(`${at}: ${def.name} should ${does === 'rest' ? 'rest' : 'be about'}`);
        if ((PLAIN[when.hour] || []).includes(def.latin.split(' ')[0])) fault(`${at}: ${def.name}, of all animals`);
      }
    };
    /* in a day that passes others come at other hours (guestsAt): who comes would be there then, the same ones each time, and the world stays as it is */
    const guestsIn = (seed, world) => {
      const before = marks(world), masses = world.groups.filter(group => group.crowd || group.band || group.great);
      for (const sky of ['noon', 'night']) {
        const came = guestsAt(world, sky), when = whenOf(sky);
        for (const group of came) {
          const def = FAUNA[group.species.key];
          if (doing(def, when) === 'gone' || (PLAIN[when.hour] || []).includes(def.latin.split(' ')[0])) fault(`world ${seed}: ${def.name} would not come (${sky})`);
          if (world.part && world.part.not.includes(group.species.key)) fault(`world ${seed} (${world.part.key}): ${def.name} does not live there (${sky})`);
          if (masses.some(mass => mass.species.def.latin === def.latin)) fault(`world ${seed}: more of ${def.name} would come beside its crowd, band or great school (${sky})`);
        }
        if (JSON.stringify(came) !== JSON.stringify(guestsAt(world, sky))) fault(`world ${seed} has not the same guests the second time (${sky})`);
      }
      const after = marks(world), differ = Object.keys(before).filter(part => before[part] !== after[part]);
      if (differ.length) fault(`world ${seed} is changed by its guests: ${differ.join(', ')}`);
    };
    /* every kind lives in the part of the region the world lies in (parts.js), and that part has worlds of this shape, in
       this season */
    const atHome = (seed, world) => {
      const {biome, part, layout, season} = world, region = BIOMES[biome];
      if (!part) return;
      const at = `world ${seed} (${biome}, ${part.key})`, off = part.not.concat(...[(part.away || {})[season] || []]);
      if (!partsFor(biome, layout, season).includes(part)) fault(`${at} is a ${layout} in ${season}`);
      const there = new Set([...world.flora, ...world.low].map(kind => kind.key));
      for (const group of world.groups) there.add(group.species.key);
      for (const key of there) if (off.includes(key)) fault(`${at} has "${key}", which does not live there`);
      if (part.own) return;
      for (const kind of world.low) if (!region.low.includes(kind.key)) fault(`${at} has "${kind.key}", which its region has not`);
    };
    /* a shower that crosses the land (shower.js): only over open land, not in snow, at night, in mist or under a closed sky; it
       goes as the wind does, comes and goes softly, and keeps off the eye on its loop */
    const {SHOWERS, showerAt} = await import('../src/world/shower.js');
    const showerOf = (seed, world) => {
      const {shower, wind} = world, at = `world ${seed} (${world.biome}, ${world.layout}, ${world.sky.kind})`;
      if (!shower) return;
      if (!SHOWERS[world.biome] || !SHOWERS[world.biome].seasons.includes(world.season) || LAYOUTS[world.layout].out !== 1 || world.snow || world.scene || !['fair', 'before', 'behind', 'noon', 'rain'].includes(world.sky.kind)) fault(`${at} would not have a shower`);
      if (Math.hypot(shower.vx - wind.x * wind.v, shower.vz - wind.z * wind.v) > 1e-6) fault(`${at}: its shower does not go with the wind`);
      let was = 0, near = 1e9;
      for (let time = 0; time < 1560; time += 1) {
        const now = showerAt(shower, time), [x, z] = eyeAt(world, world.eye.dir * Math.PI * 2 * (world.eye.start + time / 780));
        if (time && Math.abs(now.rain - was) > 0.04) fault(`${at}: its shower comes or goes at once, at ${time} s`);
        if (now.rain > 0) near = Math.min(near, Math.hypot(now.x - x, now.z - z) - shower.radius);
        was = now.rain;
      }
      if (!(near > 40)) fault(`${at}: its shower comes over the eye (${near.toFixed(0)} m)`);
    };
    const listenTo = (seed, world) => {
      const steps = survey(world);
      let step, was = null;
      do step = steps.next(); while (!step.done);
      for (let k = 0; k < 12; k++) {
        const [x, z, y, lookX, lookZ] = eyeAt(world, k * 0.52);
        was = calm(was, heard(step.value, {x, y, z, yaw: Math.atan2(lookX - x, z - lookZ)}, k * 7), 0.1);
        const {level, side, tone, dull} = was;
        if (!Object.values(level).every(value => value >= -120 && value < 0) || !Object.values(side).every(value => Math.abs(value) <= 1) || ![dull, ...Object.values(tone)].every(value => value > 20 && value < 20000)) {
          fault(`world ${seed} cannot be played: ${JSON.stringify(was)}`);
          return;
        }
      }
    };
    const make = (seed, listen) => {
      try {
        const world = makeWorld(seed);
        windOf(seed, world);
        if (listen) listenTo(seed, world);
        showerOf(seed, world);
        aboutIn(seed, world);
        atHome(seed, world);
        return marks(world);
      } catch (error) { fault(`world ${seed} cannot be made: ${where(error)}`); return null; }
    };
    if (part === 'worlds') {
      const from = Number(process.argv[3]), to = seeds;
      for (let seed = from; seed <= to; seed++) first.set(seed, make(seed, true));
      for (let seed = to; seed >= from; seed--) {
        const one = first.get(seed), two = one && make(seed);
        if (!two) continue;
        const parts = new Set([...Object.keys(one), ...Object.keys(two)]), differ = [...parts].filter(part => one[part] !== two[part]);
        if (differ.length) fault(`world ${seed} is not the same the second time: ${differ.join(', ')}`);
      }
      /* under another sky the wind blows harder or softer, and the same way: its bearing is the seed's */
      for (let seed = from; seed <= to; seed++) {
        if (seed % 5 !== 1) continue;
        try {
          const fair = makeWorld(seed, {sky: 'fair'}).wind, other = makeWorld(seed, {sky: 'grey'}).wind;
          if (fair.az !== other.az) fault(`world ${seed}: the wind blows another way under another sky`);
        } catch (error) { fault(`world ${seed} cannot be made under another sky: ${where(error)}`); }
      }
    } else if (part === 'about') {
      for (let seed = Number(process.argv[3]); seed <= seeds; seed++) for (const sky of seed <= made ? ['night'] : [undefined]) {
        if (sky && seed % 6) continue;
        try {
          const world = makeWorld(seed, {sky});
          if (sky && world.when.hour !== 'night') fault(`world ${seed} at night has the hour ${world.when.hour}`);
          showerOf(seed, world);
          aboutIn(seed, world);
          if ((seed % 6 === 0 || world.groups.some(group => group.crowd || group.band || group.great)) && !world.scene) guestsIn(seed, world);
          atHome(seed, world);
        } catch (error) { fault(`world ${seed} cannot be made (${sky || 'its own sky'}): ${where(error)}`); }
      }
    } else {
      /* what happens in some worlds (SCENES in world.js): a seed that gives it of itself gives the same world when it is asked for by name */
      for (let seed = 1, met = 0; seed <= 6000 && met < 3; seed++) {
        const scene = kindOf(seed).scene;
        if (!scene) continue;
        met++;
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
    }
  } catch (error) { fault(`src/world/world.js cannot be read: ${error.stack}`); }
  process.stdout.write(JSON.stringify({found, marks: [...first]}), () => process.exit(0));
  await new Promise(() => {});
}

/* not beside a speed bench, of whatever session (turns.mjs): it would spoil the figures. The parts above run within this turn */
await takeTurn('shared', 'checks');

/* 1. the modules */
const modules = ['src', 'tools'].flatMap(folder => readdirSync(root + folder, {recursive: true})
  .filter(file => /\.m?js$/.test(file)).map(file => folder + '/' + file.replaceAll('\\', '/')));
const parsed = await shareOut(modules.map(file => () => node('--check', file)));
parsed.forEach((run, i) => { if (run.status !== 0) fault(`${modules[i]} does not parse:\n${run.stderr}`); });
if (!found.length) {
  const run = await node('--expose-internals', 'tools/unknown.mjs');
  if (run.status !== 0) fault(`a name that nothing gives (tools/unknown.mjs):\n${run.stdout}${run.stderr}`);
}
if (!found.length) {
  /* the list in index.html that has the browser fetch them at once: a module that is not on it comes a round late, one that is on it
     and is no longer imported is fetched for nothing, or is not there */
  const run = await node('--expose-internals', 'tools/preload.mjs', '--check');
  if (run.status !== 0) fault(`index.html does not list the page's modules as they are (tools/preload.mjs):\n${run.stdout}${run.stderr}`);
  const folder = mkdtempSync(join(tmpdir(), 'landskip-guest-')), guest = await node('tools/guest.mjs', folder);
  if (guest.status !== 0) fault(`the page as a guest cannot be made (tools/guest.mjs):\n${guest.stdout}${guest.stderr}`);
  rmSync(folder, {recursive: true, force: true});
}
/* what a Firefox before 121 does not know, and the long-kept 115 is still about: :has() in the styles, and before 119 ARIA as a property of an
   element, which is then set and changes nothing on the page. A class that the script sets and setAttribute do the same everywhere */
for (const file of ['index.html', ...readdirSync(root + 'src').filter(file => file.endsWith('.css')).map(file => 'src/' + file), ...modules.filter(file => file.startsWith('src/'))]) {
  const old = file.endsWith('.js') ? /\.aria[A-Z]\w*\s*=(?!=)/ : /:has\([^)]/;
  readFileSync(root + file, 'utf8').split('\n').forEach((line, i) => {
    if (old.test(line)) fault(`${file}:${i + 1} needs a newer browser than the page asks for: ${old.exec(line)[0]} (a class set by the script, or setAttribute)`);
  });
}
if (!found.length) {
  /* it starts, and every picture the shaders look into is there: an empty one draws black and says nothing (the mirror
     image of the water was lost so for an afternoon, 2026-12-21) */
  const pictures = `const U = globalThis.PW.paint.debug.U; PW.run(1, 5);
    const empty = Object.keys(U).filter(key => /^t[A-Z]/.test(key) && !U[key].value);
    if (empty.length) { console.error('no picture in ' + empty.join(', ')); process.exit(1); }
    process.exit(0)`;
  const run = await node('--import', './tools/headless.mjs', '--eval', pictures);
  if (run.status !== 0) fault(`the page does not start (tools/headless.mjs):\n${run.stderr || run.error}`);
}
if (!found.length) {
  const portraits = `for (let i = 0; !PW.W && i < 600; i++) { PW.run(0.2, 5); await new Promise(rest => setTimeout(rest, 0)); }
    const {sketch} = await import('./src/sketch.js'), {FAUNA, FLORA, LOW} = await import('./src/world/nature.js');
    for (const [table, list, kind] of [['FAUNA', FAUNA, 'beast'], ['FLORA', FLORA, 'plant'], ['LOW', LOW, 'low']])
      for (const [key, def] of Object.entries(list)) {
        let drawn = '';
        try { drawn = sketch(PW.W, {defs: [def], kind, name: def.name}); } catch (error) { console.log(table + '.' + key + ': ' + error.message); continue; }
        if (!drawn.includes('<path')) console.log(table + '.' + key + ': no stroke');
        else if (/NaN|undefined/.test(drawn)) console.log(table + '.' + key + ': a stroke without a place or a colour');
      }
    process.exit(0)`;
  const run = await node('--import', './tools/headless.mjs', '--input-type=module', '--eval', portraits);
  if (run.status !== 0 || run.stderr) fault(`the portraits cannot be drawn (src/sketch.js):\n${(run.stderr || String(run.error)).slice(0, 1500)}`);
  for (const line of run.stdout.split('\n').map(line => line.trim()).filter(Boolean)) fault(`no portrait of ${line} (src/sketch.js)`);
}
if (!found.length) {
  /* the share of its own colour is what the world says, and nothing the brush is told is no number */
  const passing = `const until = async there => {
      for (let i = 0; !there() && i < 600; i++) { PW.run(0.2, 5); await new Promise(rest => setTimeout(rest, 0)); }
    };
    const {U} = PW.paint.debug;
    await until(() => PW.W);
    for (const [seed, options] of [[450262], [599534], [7, {biome: 'altiplano'}]]) {
      PW.another(seed, options);
      await until(() => PW.W.seed === seed);
      PW.run(2, 5);
      const share = PW.W.ground.own || 0;
      if (!PW.paint.day) console.log(seed + ': its day does not pass');
      if (!share) console.log(seed + ': its water has no colour of its own any more: another seed is needed here');
      if (U.uBrine.value.w !== share) console.log(seed + ': uBrine takes ' + U.uBrine.value.w + ' for the share ' + share);
      for (const key in U) {
        const value = U[key].value, numbers = typeof value === 'number' ? [value] : value && value.toArray && !value.isTexture ? value.toArray() : [];
        if (!numbers.every(Number.isFinite)) console.log(seed + ': ' + key + ' is ' + numbers);
      }
    }
    process.exit(0)`;
  const run = await node('--import', './tools/headless.mjs', '--input-type=module', '--eval', passing, {PWSEARCH: '?day=1'});
  if (run.status !== 0 || run.stderr) fault(`a world in a day that passes is not painted:\n${(run.stderr || String(run.error)).slice(0, 1500)}`);
  for (const line of run.stdout.split('\n').map(line => line.trim()).filter(Boolean)) fault(`in a day that passes, world ${line} (paint.js)`);
}
console.log(`${modules.length} modules read`);
if (!found.length) {
  const {BIOMES} = await import('../src/world/nature.js'), regions = Object.keys(BIOMES), began = performance.now(), hands = Math.min(4, HANDS);
  const painted = keys => `const until = async there => {
      for (let i = 0; !there() && i < 600; i++) { PW.run(0.2, 5); await new Promise(rest => setTimeout(rest, 0)); }
    };
    await until(() => PW.W);
    for (const biome of ${JSON.stringify(keys)}) {
      PW.another(7, {biome});
      await until(() => PW.W.biome === biome && PW.W.seed === 7);
      PW.run(3, 5);
      console.log(PW.W.biome);
    }
    process.exit(0)`;
  const parts = Array.from({length: hands}, (_, hand) => regions.filter((_, i) => i % hands === hand));
  const runs = await shareOut(parts.map(keys => () => node('--import', './tools/headless.mjs', '--input-type=module', '--eval', painted(keys))));
  for (const [i, run] of runs.entries()) {
    const done = run.stdout.split('\n').map(line => line.trim()).filter(Boolean), left = parts[i].filter(key => !done.includes(key));
    if (run.status !== 0 || run.stderr || left.length) fault(`a world of ${left[0] || parts[i].join(', ')} is not painted:\n${run.stderr.slice(0, 1500)}`);
  }
  console.log(`a world of each of ${regions.length} regions painted in ${((performance.now() - began) / 1000).toFixed(0)} s`);
}

/* 2. the worlds: each process has a run of seeds and the first one of the next run, so that every world is still made once after the
   seed before it and once after the seed behind it; what two processes made of the same seed must agree as well */
const began = performance.now(), size = Math.ceil(seeds / HANDS), runs = [];
for (let from = 1; from <= seeds; from += size) runs.push(['--worlds', from, Math.min(seeds, from + size)]);
runs.push(['--scenes', seeds]);
/* who is about: always over 300 seeds or more, in smaller parts so that no process waits long for the last */
const lived = Math.max(300, seeds);
for (let from = 1; from <= lived; from += 25) runs.push(['--about', from, Math.min(lived, from + 24), seeds]);
const all = new Map();
for (const [i, run] of (await shareOut(runs.map(run => () => node('tools/checks.mjs', ...run.map(String))))).entries()) {
  let answer;
  try { answer = JSON.parse(run.stdout); } catch { fault(`${runs[i].join(' ')} gave no answer:\n${run.stderr || run.stdout}`); continue; }
  answer.found.forEach(fault);
  for (const [seed, one] of answer.marks) {
    if (!one) continue;
    const other = all.get(seed) || one, differ = Object.keys({...one, ...other}).filter(key => one[key] !== other[key]);
    if (differ.length) fault(`world ${seed} is not the same in another process: ${differ.join(', ')}`);
    all.set(seed, one);
  }
}
/* the open sea has no land: one floor lies under all of its worlds */
const openSea = marks({layout: 'ocean'}).layout, lands = [...all.values()].filter(one => one.layout !== openSea).map(one => one.h);
if (new Set(lands).size < lands.length) fault('two seeds gave the same land');
if (all.size < seeds) fault(`only ${all.size} of ${seeds} worlds were made`);
console.log(`${seeds} worlds made twice in ${((performance.now() - began) / 1000).toFixed(0)} s, ${HANDS} at a time`);

/* 3. the kinds */
try {
  const {FLORA, LOW, FAUNA, BIOMES} = await import('../src/world/nature.js');
  const {LORE} = await import('../src/world/lore.js');
  const {PARTS, partsFor} = await import('../src/world/parts.js');
  const ranges = readFileSync(new URL('../docs/RANGES.md', import.meta.url), 'utf8').replaceAll('\r', '');
  /* every kind that the lists of a region name, on its land, in its sea and in its gardens */
  const kindsOf = of => {
    const keys = [...(of.trees || []), ...(of.shrubs || []), ...(of.low || []), ...Object.keys(of.float || {}), ...(of.fauna || []), ...(of.smallLife || []), ...(of.shore || []).map(([key]) => key), ...(of.panTree ? [of.panTree] : [])];
    for (const sea of [of.reef, of.gardens]) if (sea) {
      keys.push(...(sea.trees || []), ...(sea.fauna || []), ...(sea.shoals || []), ...sea.garden.flatMap(([kinds]) => kinds), ...(sea.passing || []).flatMap(([kinds]) => kinds));
      keys.push(...[...(sea.lead || []), ...sea.between, ...(sea.forest ? sea.forest.kelps : [])].map(([key]) => key));
      keys.push(...[sea.meadow, sea.host, sea.guest, sea.grazer && sea.grazer[0]].filter(Boolean));
    }
    return new Set(keys);
  };
  /* the cards of the globe say them */
  for (const [region, of] of Object.entries(BIOMES)) for (const season of Object.keys(of.seasons)) if (!of.season[season]?.name) fault(`${region}: ${season} has no name`);
  const tables = {FLORA, LOW, FAUNA};
  let kinds = 0;
  /* the lists of hours.js name kinds that exist, each once */
  const {KEEPS, SKY, HABITS} = await import('../src/world/hours.js');
  const kept = Object.values(KEEPS).flat();
  for (const key of [...kept, ...Object.values(SKY).flat()]) if (!Object.hasOwn(FAUNA, key)) fault(`hours.js names "${key}", which is not in nature.js`);
  for (const key of new Set(kept.filter((key, i) => kept.indexOf(key) !== i))) fault(`hours.js names "${key}" twice`);
  for (const [key, def] of Object.entries(FAUNA)) if (!HABITS[def.habit]) fault(`FAUNA.${key} has no hour (hours.js)`);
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
    named(region, 'smallLife', of.smallLife, FAUNA);
    for (const place of [of, ...(PARTS[region] || []).map(part => part.own || {})])
      named(region, 'shore', (place.shore || []).map(([key]) => key), FAUNA);
    if (of.gardens) {
      const {between, garden, host, guest, grazer} = of.gardens;
      named(region, 'gardens.between', [...between.map(([key]) => key), host].filter(Boolean), {...FLORA, ...LOW});
      named(region, 'gardens.garden', [...garden.flatMap(([keys]) => keys), guest, grazer && grazer[0]].filter(Boolean), FAUNA);
    }
    for (const [season, its] of Object.entries(of.season)) named(region, `season.${season}.away`, its.away, FAUNA);
    /* the parts of a region (parts.js): each names kinds that its region has, and shapes and seasons of it, and there is one
       for every shape in every season */
    const parts = PARTS[region] || [], everywhere = kindsOf(of);
    for (const part of parts) {
      const own = part.own || {};
      named(region, `${part.key}.trees`, own.trees, FLORA);
      named(region, `${part.key}.shrubs`, own.shrubs, FLORA);
      named(region, `${part.key}.low`, own.low, LOW);
      named(region, `${part.key}.fauna`, own.fauna, FAUNA);
      named(region, `${part.key}.smallLife`, own.smallLife, FAUNA);
      for (const key of [...part.not, ...Object.values(part.away || {}).flat()]) if (!everywhere.has(key)) fault(`${region}, ${part.key}: "${key}" is not on the lists of the region`);
      for (const layout of part.layouts || []) if (!(layout in of.layouts)) fault(`${region}, ${part.key}: the region has no ${layout}`);
      for (const season of [...(part.seasons || []), ...Object.keys(part.away || {})]) if (!(season in of.seasons)) fault(`${region}, ${part.key}: the region has no ${season}`);
    }
    if (parts.length) for (const layout of Object.keys(of.layouts)) for (const season of Object.keys(of.seasons)) if (!partsFor(region, layout, season).length) fault(`${region}: no part has a ${layout} in ${season}`);
    /* where each was looked up (docs/RANGES.md): a line for every kind of every region, and no line for one that is not there */
    const written = new Set((ranges.split(`\n## ${region}\n`)[1] || '').split('\n## ')[0].split('\n').map(line => (/^\| ([a-z]+) \|/.exec(line) || [])[1]).filter(Boolean)),
      all = new Set([...everywhere, ...parts.filter(part => part.own).flatMap(part => [...kindsOf(part.own)])]);
    written.delete('key');
    for (const key of all) if (!written.has(key)) fault(`docs/RANGES.md has no line for "${key}" under ${region}`);
    for (const key of written) if (!all.has(key)) fault(`docs/RANGES.md has "${key}" under ${region}, which that region has not`);
    /* the seas round the land: what grows there may be of either table of plants */
    const plants = {...FLORA, ...LOW};
    for (const sea of [of.reef, ...parts.map(part => part.own && part.own.reef)]) {
      if (!sea) continue;
      const grown = [...(sea.lead || []), ...sea.between, ...(sea.forest ? sea.forest.kelps : [])].map(([key]) => key);
      named(region, 'reef (plants)', [...sea.trees, ...grown, sea.meadow, sea.host].filter(Boolean), plants);
      const swum = [...sea.fauna, ...sea.shoals, ...sea.garden.flatMap(([keys]) => keys), ...(sea.passing || []).flatMap(([keys]) => keys), sea.guest];
      named(region, 'reef (animals)', swum.filter(Boolean), FAUNA);
    }
  }
  /* the lore is read a line a kind: the second half of a line that was wrapped comes out as a kind of its own */
  const known = new Set(Object.values(tables).flatMap(list => Object.values(list).map(kind => kind.name)));
  for (const [name, told] of LORE) {
    if (!known.has(name)) fault(`lore.js has a line for "${name.trim().slice(0, 60)}", which is no kind (a line broken in two?)`);
    else if (!/[.?!][’”)]?$/.test(told)) fault(`the lore of "${name}" breaks off: "…${told.slice(-40)}"`);
  }
  console.log(`${kinds} kinds in ${Object.keys(BIOMES).length} regions read`);
} catch (error) { fault(`the lists of kinds cannot be read: ${error.stack}`); }

/* 4. the globe: what a click on it asks for is what comes. The numbers are thrown with dice of their own, so that a fault can be found
   again. A mark lies in the sea if its region does, else on land or, for an island too small for an outline (coasts.js), near an isle */
try {
  const {PLACES, NAMES, GOOD, about, pictureOf, storyOf, placeOf, placesOf, seedFor} = await import('../src/world/places.js');
  const {BIOMES} = await import('../src/world/nature.js'), {PARTS} = await import('../src/world/parts.js');
  const {ISLES, isLand} = await import('../src/world/coasts.js'), {makeWorld, kindOf, mkRng, titlesIn} = await import('../src/world/world.js');
  const pictures = new Set(readdirSync(new URL('../pictures/places/', import.meta.url)));
  for (const region of Object.keys(BIOMES)) {
    if (!NAMES[region] || !placesOf(region).length) fault(`the globe has no name or no mark for ${region} (places.js)`);
    const marks = placesOf(region), called = new Set(marks.map(place => place.name));
    if (marks.length > 1 && (called.size < marks.length || called.has(undefined))) fault(`the marks of ${region} need a name each (places.js)`);
    for (const place of [null, ...marks]) if (!pictures.has(pictureOf(region, place))) fault(`a card of ${region} lacks its picture, ${pictureOf(region, place)} (pictures/places)`);
    for (const place of [null, ...marks]) if (storyOf(region, place).filter(Boolean).length !== 2) fault(`${pictureOf(region, place).slice(0, -4)} needs a story in two parts (stories.js)`);
    for (const {key} of PARTS[region] || []) {
      const at = placesOf(region).filter(place => (place.parts || []).includes(key)).length;
      if (at !== 1) fault(`the globe has ${at} marks for ${region}, ${key} (places.js)`);
    }
  }
  for (const {biome, at: [lat, lon]} of PLACES) {
    const isle = ISLES.some((value, i) => i % 3 === 0 && Math.hypot(value - lon, ISLES[i + 1] - lat) < 4);
    if (BIOMES[biome].under || BIOMES[biome].layouts?.ocean ? isLand(lat, lon) : !isLand(lat, lon) && !isle) fault(`the mark of ${biome} (${lat}, ${lon}) lies ${isLand(lat, lon) ? 'on land' : 'in the sea'}`);
  }
  for (const {biome, parts} of PLACES) for (const key of parts || []) if (!(PARTS[biome] || []).some(part => part.key === key)) fault(`places.js names "${key}" in ${biome}, which has no such part`);
  /* the numbers a later land calls its own (newlands.js) lie there: not two lands with the same, and none of the old ones that are kept */
  const {LANDS} = await import('../src/world/newlands.js');
  for (const [key, {PLACE}] of Object.entries(LANDS)) for (const seed of PLACE.good || []) {
    if (kindOf(seed).biome !== key) fault(`${key} calls world ${seed} its own, but that lies in ${kindOf(seed).biome} (newlands.js)`);
  }
  const random = mkRng(64), asked = PLACES.flatMap(place => about(place.biome, place).seasons.map(({key}) => ({biome: place.biome, place, season: key})));
  let right = 0;
  const TIMES = 50;
  for (let i = 0; i < TIMES; i++) {
    const ask = asked[i % asked.length], seed = seedFor(ask, {given: i % 2 ? GOOD : [], random});
    const {biome, season, part, title} = seed ? makeWorld(seed) : {}, kind = kindOf(seed || 1);
    if (biome === ask.biome && season === ask.season && (part ? part.key : null) === kind.part && placeOf(kind) === ask.place) right++;
    else fault(`the globe asked for ${ask.biome} (${ask.place.at}) in ${ask.season} and number ${seed} gives ${biome} in ${season}`);
    /* and the card knows what it may be called */
    if (biome && !titlesIn(biome, season).some(one => one.title === title && one.part === (part ? part.key : null))) fault(`world ${seed} is called "${title}", which titlesIn does not say of ${biome} in ${season}`);
  }
  console.log(`${PLACES.length} marks on the globe, ${asked.length} places and seasons; ${right} of ${TIMES} worlds were the one asked for`);
} catch (error) { fault(`the globe's places cannot be read: ${error.stack}`); }

console.log(found.length ? `${found.length} fault${found.length > 1 ? 's' : ''}` : 'all is well');
process.exitCode = found.length ? 1 : 0;
