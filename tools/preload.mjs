// THE LIST OF THE PAGE'S MODULES in index.html: a <link rel="modulepreload"> for each, so that the browser asks for
// all of them at once. Left to itself it finds them in rounds, each module only when the one that imports it has come:
// five rounds for some 150 files, and three.js, the largest, in the last ones.
//   node tools/preload.mjs            writes the list anew, between the two marks in index.html
//   node tools/preload.mjs --check    says where the list and the modules differ, and fails then (checks.mjs runs this)
// Run it when a module is added, taken away, or imported by another one than before.
//
// Which modules: every one that the page's module script (src/main.js) imports, itself or through another, by an
// import or an export at the head of a file. That is all the page needs before it runs a line: it has no module that
// only some worlds ask for. What is asked for with import() is not followed (tools/aside.js, on the machine it is made
// on only).
// In which order: as the browser would have found them, round by round, so that the list changes little when a file
// does.
// The parser is the one node has inside it (acorn), as in unknown.mjs: the project has no packages. It is what
// --expose-internals is for; without it on the line this starts itself again with it.
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

if (!process.execArgv.includes('--expose-internals')) {
  const again = spawnSync(process.execPath, ['--expose-internals', ...process.argv.slice(1)], {stdio: 'inherit'});
  process.exit(again.status ?? 1);
}
const {parse} = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
const root = new URL('../', import.meta.url),
  pageFile = fileURLToPath(new URL('index.html', root)),
  page = readFileSync(pageFile, 'utf8'),
  check = process.argv.includes('--check');
/* the marks in index.html: the list is all that stands between them */
const OPEN = '<!-- modules -->',
  CLOSE = '<!-- /modules -->';
/* of low priority: the first screen's own files (the font, the logo, the strokes of the wait) are not to share the
   line with a megabyte and a half of scripts. A browser that does not know the word leaves it be */
const link = file => `<link rel="modulepreload" href="${file}" fetchpriority="low">`;

const faults = [];
const fault = text => faults.push(text);
const inRepo = url => url.href.slice(root.href.length);

/* what index.html itself says: the module scripts it starts, and the names it gives to addresses (the import map) */
const entries = [...page.matchAll(/<script type="module" src="([^"]+)">/g)].map(match => match[1]),
  mapAt = page.indexOf('<script type="importmap">'),
  map = mapAt < 0 ? '{"imports":{}}' : page.slice(page.indexOf('>', mapAt) + 1, page.indexOf('</script>', mapAt)),
  names = JSON.parse(map).imports;
if (!entries.length) fault('index.html starts no module script');

/* the files a module names at its head: import ... from, export ... from, export * from */
function importsOf(url) {
  const tree = parse(readFileSync(url, 'utf8'), {ecmaVersion: 'latest', sourceType: 'module'});
  return tree.body
    .filter(statement => /^(Import|ExportNamed|ExportAll)Declaration$/.test(statement.type) && statement.source)
    .map(statement => {
      const name = statement.source.value;
      if (Object.hasOwn(names, name)) return new URL(names[name], root);
      if (!/^\.{0,2}\//.test(name)) fault(`${inRepo(url)} imports "${name}", which the import map does not name`);
      return new URL(name, url);
    });
}
/* round by round from the page's own scripts: the first round is what they name, the next what those name */
const order = [],
  met = new Set(entries.map(entry => new URL(entry, root).href));
for (let round = [...met].map(href => new URL(href)); round.length; ) {
  const next = [];
  for (const url of round) {
    if (!existsSync(url)) {
      fault(`${inRepo(url)} is imported and is not there`);
      continue;
    }
    for (const named of importsOf(url)) {
      if (met.has(named.href)) continue;
      met.add(named.href);
      next.push(named);
      order.push(inRepo(named));
    }
  }
  round = next;
}

const from = page.indexOf(OPEN),
  to = page.indexOf(CLOSE);
if (from < 0 || to < from) fault(`index.html lacks the marks ${OPEN} and ${CLOSE}, between which the list stands`);
else if (check) {
  const listed = [...page.slice(from, to).matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map(match => match[1]),
    wanted = new Set(order),
    have = new Set(listed);
  for (const file of order) if (!have.has(file)) fault(`${file} is imported and not on the list`);
  for (const file of have) if (!wanted.has(file)) fault(`${file} is on the list and nothing imports it`);
  for (const file of have) if (listed.indexOf(file) !== listed.lastIndexOf(file)) fault(`${file} is on the list twice`);
  const written = page.slice(from + OPEN.length, to).replaceAll('\r', '').trim();
  if (!faults.length && written !== order.map(link).join('\n')) fault('the list is not written as this writes it');
  /* an import map that comes after the first module is asked for is passed over by older browsers: three.js would not
     be found */
  if (mapAt > from) fault('the list stands before the import map');
  const outside = page.slice(0, from) + page.slice(to);
  if (outside.includes('rel="modulepreload"')) fault('a modulepreload stands outside the marks');
} else {
  /* the page keeps the line ends it has */
  const end = page.includes('\r\n') ? '\r\n' : '\n',
    anew = page.slice(0, from) + [OPEN, ...order.map(link), ''].join(end) + page.slice(to);
  if (!faults.length && anew !== page) writeFileSync(pageFile, anew);
  if (!faults.length) console.log(`${order.length} modules on the list${anew === page ? ', as they were' : ''}`);
}
for (const text of faults) console.log(text);
if (check && faults.length) console.log('node tools/preload.mjs writes the list anew');
process.exitCode = faults.length ? 1 : 0;
