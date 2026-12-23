// One queue for the whole machine, over all worktrees and sessions: they share one processor and one graphics card, and a speed
// measured while another works is worth nothing. A turn is held alone (a bench) or shared (checks beside checks, never beside a bench).
//   node tools/turns.mjs                                     who has a turn now, and who waits
//   node tools/turns.mjs hold 10 "fungi in the pane"         a turn alone for ten minutes at the most, or until this command is stopped
//   node tools/turns.mjs alone "what it is" -- node x.mjs    a turn alone while that command runs (or: shared)
// tools/bench.ps1, tools/checks.mjs and tools/show.mjs take theirs by themselves. While a command runs alone, pages that stand open hold still
// (aside.js); not during a hold, for then such a page may be what is measured.
//
// Who wants a turn leaves a ticket in the folder landskip-turns of the user's temp folder: 7-alone.lock, a file held open that no other
// may open, and 7-alone.json, which says whose it is. The lowest number goes first, so a bench that waits is not passed by new checks.
// The system closes the file when its holder ends, however it ends: a ticket that can be opened is nobody's.
// Only Windows can hold a file so; elsewhere (GitHub), or where the folder cannot be made, everything runs at once.
import {execFileSync, spawn} from 'node:child_process';
import {closeSync, constants, mkdirSync, openSync, readdirSync, readFileSync, unlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {basename, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const folder = join(tmpdir(), 'landskip-turns');
/* opened for this process alone (libuv's UV_FS_O_EXLOCK, which node passes on but does not name) */
const ALONE = constants.O_RDWR | 0x10000000;
const sleep = ms => new Promise(done => setTimeout(done, ms));
const say = text => console.error(text);
const clock = time => time ? new Date(time).toLocaleTimeString('nl-NL', {hour: '2-digit', minute: '2-digit'}) : '?';
const remove = file => { try { unlinkSync(file); } catch { /* gone, or in another's hand: whoever comes next takes it away */ } };

function isHeld(file) {
  try { closeSync(openSync(file, ALONE)); return false; } catch (error) { return error.code !== 'ENOENT'; }
}

/* the tickets, lowest number first; `works`: nothing before it keeps it waiting */
function tickets() {
  const all = readdirSync(folder).map(file => /^(\d+)-(alone|shared)\.lock$/.exec(file)).filter(Boolean)
    .map(([file, number, kind]) => ({file: join(folder, file), number: Number(number), kind}))
    .sort((a, b) => a.number - b.number);
  const held = all.filter(ticket => isHeld(ticket.file));
  for (const [i, ticket] of held.entries()) {
    ticket.works = !held.slice(0, i).some(other => other.kind === 'alone' || ticket.kind === 'alone');
    try { Object.assign(ticket, JSON.parse(readFileSync(ticket.file.replace('.lock', '.json'), 'utf8'))); } catch { /* being written */ }
  }
  return {all, held};
}

const describe = ticket => `${ticket.who || 'someone'}: ${ticket.what || ticket.kind}, `
  + (ticket.works ? `since ${clock(ticket.since || ticket.asked)}` : `waits since ${clock(ticket.asked)}`);

/* a new ticket behind all others. One at a time through the gate, so that no number is given twice and none lower than one that is held */
async function newTicket(kind, about) {
  let gate;
  while (gate === undefined) {
    try { gate = openSync(join(folder, 'gate'), ALONE | constants.O_CREAT); } catch (error) {
      if (error.code !== 'EBUSY') throw error;
      await sleep(20);
    }
  }
  try {
    const {all, held} = tickets();
    for (const {file} of all.filter(ticket => !held.includes(ticket))) { remove(file.replace('.lock', '.json')); remove(file); }
    const number = Math.max(0, ...all.map(ticket => ticket.number)) + 1, file = join(folder, `${number}-${kind}.lock`);
    const handle = openSync(file, ALONE | constants.O_CREAT | constants.O_EXCL);
    writeFileSync(file.replace('.lock', '.json'), JSON.stringify(about));
    return {number, file, handle};
  } finally { closeSync(gate); }
}

/* waits for a turn and has it until this process ends; at once where there is no queue, or where the process that started this one
   has the turn. bench: pages that stand open hold their picture still meanwhile (aside.js) */
export async function takeTurn(kind, what, bench = false) {
  const had = process.env.LANDSKIP_TURN;
  if (had === 'shared' && kind === 'alone') throw new Error('a turn alone cannot be had inside a shared one');
  if (had || process.platform !== 'win32') return;
  let mine;
  const about = {who: basename(process.cwd()), what, bench, pid: process.pid, asked: Date.now()};
  try {
    const git = ['rev-parse', '--show-toplevel', '--abbrev-ref', 'HEAD'], quietly = {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']};
    const [top, branch] = execFileSync('git', git, quietly).trim().split('\n');
    about.who = `${basename(top)} (${branch})`;
  } catch { /* no git: the folder says enough */ }
  try {
    mkdirSync(folder, {recursive: true});
    mine = await newTicket(kind, about);
  } catch (error) {
    say(`no queue for the machine (${error.message}): going on without`);
    return;
  }
  process.on('exit', () => {
    remove(mine.file.replace('.lock', '.json'));
    closeSync(mine.handle);
    remove(mine.file);
  });
  let told = '';
  for (;;) {
    const {held} = tickets(), before = held.filter(ticket => ticket.number < mine.number);
    if (!before.some(ticket => ticket.kind === 'alone' || kind === 'alone')) break;
    const place = before.filter(ticket => !ticket.works).length + 1;
    const text = [`waiting for a turn on this machine, number ${place} in the queue`, ...before.map(ticket => '  ' + describe(ticket))].join('\n');
    if (text !== told) say(told = text);
    await sleep(500);
  }
  if (told) say(`its turn at ${clock(Date.now())}`);
  writeFileSync(mine.file.replace('.lock', '.json'), JSON.stringify({...about, since: Date.now()}));
  process.env.LANDSKIP_TURN = kind;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [verb, ...rest] = process.argv.slice(2), cut = rest.indexOf('--');
  if (!verb) {
    let held = [];
    try { held = tickets().held; } catch { /* no folder yet: nobody ever came */ }
    console.log(held.length ? held.map(describe).join('\n') : 'nobody has a turn');
  } else if (verb === 'hold' && Number(rest[0]) > 0 && rest[1]) {
    const minutes = Number(rest[0]);
    await takeTurn('alone', rest.slice(1).join(' '));
    console.log(`your turn, until ${clock(Date.now() + minutes * 60000)} or until this command is stopped`);
    await sleep(minutes * 60000);
    console.log('the turn is over');
  } else if ((verb === 'alone' || verb === 'shared') && cut >= 0 && rest[cut + 1]) {
    const command = rest.slice(cut + 1);
    await takeTurn(verb, rest.slice(0, cut).join(' ') || command.join(' '), verb === 'alone');
    /* on Windows node ends what it started when it is killed itself: the command never goes on without its turn */
    const run = spawn(command[0], command.slice(1), {stdio: 'inherit'});
    process.on('SIGINT', () => {}); /* Ctrl+C goes to the command too, and that ends this */
    run.on('error', error => { say(String(error)); process.exit(1); });
    run.on('exit', status => process.exit(status ?? 1));
  } else {
    say('node tools/turns.mjs [hold <minutes> <what for> | alone <what> -- <command> | shared <what> -- <command>]');
    process.exitCode = 2;
  }
}
