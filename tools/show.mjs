// Opens the world in Firefox for the owner to look at, but not in the middle of a speed bench, of whatever session: it waits its turn
// (turns.mjs), and keeps benches off for two minutes more, so that the world paints itself on. After that a page left open holds still
// while a bench runs (aside.js).
//   node tools/show.mjs 8779             the page this worktree's server (tools/serve.py) has on port 8779
//   node tools/show.mjs 8779 29          world 29; or anything else an address may have: '?sky=mist#29'
// It may have to wait for longer than ten minutes: start it in the background.
import {spawnSync} from 'node:child_process';
import {takeTurn} from './turns.mjs';

const [port, asked = ''] = process.argv.slice(2);
if (!(Number(port) > 0)) throw new Error('on which port? node tools/show.mjs 8779 29');
const address = `http://localhost:${port}/${/^[?#]/.test(asked) || !asked ? asked : '#' + asked}`;
const served = await fetch(address).catch(() => null);
if (!served?.ok) throw new Error(`nothing is served at ${address} (tools/serve.py; PORT)`);
await takeTurn('shared', `showing ${address}`);
/* the shell that starts Firefox ends at once: should this command be stopped, Firefox is not among what goes with it */
const run = spawnSync('pwsh', ['-NoProfile', '-Command', 'Start-Process firefox $env:SHOW'], {env: {...process.env, SHOW: address}, stdio: 'inherit'});
if (run.status !== 0) throw new Error(`Firefox did not open ${address}`);
console.log(`opened ${address}; benches wait two minutes more`);
await new Promise(done => setTimeout(done, 120000));
