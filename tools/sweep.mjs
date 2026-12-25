// What a frame takes in every land, and what is left of the budget there: one world of each, at four places along the
// eye's loop, and at the dearest of them what each layer takes (bench.html, &places=4), one world to a window.
//   node tools/sweep.mjs tibet namib       those lands (their keys in nature.js), a minute and a half each
//   node tools/sweep.mjs all               all of them: most of an hour, in which the laptop does little else
// SELDOM: never as a part of a check, and all of it only when the owner asks (the check skill, "Speed", which also has what
// it gave the last time). A change is measured old against new on the one or two worlds it touches (bench.ps1).
// The server must run (tools/serve.py; its port in PORT, or 8765). Each world takes a turn of its own on this machine
// (turns.mjs), so that other sessions come between.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {makeWorld} from '../src/world/world.js';

/* The same worlds every time, so that one sweep can be set beside the last: of the two that were timed of each land on
   2026-12-25 the dearer one. A number that has come to give another land is replaced by the first that gives this one */
const WORLDS = {
  aotearoa: 7, alpine: 942, altiplano: 140, amazon: 954, antarctic: 602, boreal: 1087, borneo: 1172, cypress: 769, desert: 20,
  fynbos: 828, galapagos: 380, iceland: 260, japan: 80, kamchatka: 723, kelp: 356, kelpcoast: 528, madagascar: 69,
  mangrove: 29, mediterranean: 943, namib: 183, openocean: 32, pantanal: 297, patagonia: 673, prairie: 529, redcentre: 272,
  reef: 779, sahara: 667, savanna: 1079, steppe: 658, temperate: 361, tibet: 420, tropical: 226, tundra: 1156
};
/* milliseconds: what the heaviest world may take, and what of it always stays spare (ROADMAP.md, "The budget") */
const MOST = 25, SPARE = 4;

const asked = process.argv.slice(2), lands = asked[0] === 'all' ? Object.keys(WORLDS) : asked;
const unknown = lands.filter(land => !WORLDS[land]);
if (!lands.length || unknown.length) {
  console.error(unknown.length ? `no such land: ${unknown.join(', ')}` : 'node tools/sweep.mjs all | <land> ...');
  console.error(`the lands: ${Object.keys(WORLDS).join(' ')}`);
  process.exit(2);
}

function worldOf(land) {
  if (makeWorld(WORLDS[land]).biome === land) return WORLDS[land];
  for (let seed = 1; seed < 2000; seed++) if (makeWorld(seed).biome === land) return seed;
  throw new Error(`no world of ${land} below 2000`);
}

const bench = fileURLToPath(new URL('bench.ps1', import.meta.url)), rows = [];
for (const land of lands) {
  const seed = worldOf(land);
  const run = spawnSync('pwsh', ['-NoProfile', '-File', bench, `${seed}&places=4`], {encoding: 'utf8'});
  const line = run.stdout.split('\n').find(text => text.includes('bench: ')) || run.stdout + run.stderr;
  const [, ms, at, places, layers] = line.match(/ ([\d.]+)ms dearest at (\d+)s of ([\d. ]+), ([a-z\d. -]+?) —/) || [];
  const state = line.match(/\| (ON BATTERY|NOT QUIET|quiet)/)?.[1] || 'no figure';
  console.log(ms ? `${land} ${seed}: ${ms} ms at ${at} s, ${state} (${places.trim()}; ${layers})` : `${land} ${seed}: no figure\n${line.trim()}`);
  if (ms) rows.push({land, seed, ms: +ms, at, places, layers, state});
}

rows.sort((a, b) => a.ms - b.ms);
console.log(`\n| Land | World | Dearest, ms | Left under ${MOST - SPARE} | Four places | Of which |\n| --- | --- | --- | --- | --- | --- |`);
for (const {land, seed, ms, at, places, layers, state} of rows)
  console.log(`| ${land} | ${seed}${+at ? ` at ${at} s` : ''} | ${ms.toFixed(1)}${state === 'quiet' ? '' : ` (${state})`} | ${(MOST - SPARE - ms).toFixed(1)} | ${places} | ${layers} |`);
