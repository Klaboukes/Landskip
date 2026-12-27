// THE PAGE AS A GUEST on a site that shows other people's pages in a window of its own (patch.gg), in a folder of its own:
//   node tools/guest.mjs <folder>      writes it there; in a folder this wrote before it takes its own files away first,
//                                      and leaves what else is there (the patch.json of patch's tool)
// Such a window lets a page load nothing from elsewhere, open no other page and save no file, it has a full screen of its
// own, and it hides the address (read at patch.gg, 2026-12-27). So the copy differs from the page in this:
// - <html data-guest="..."> says that it is a guest, and where its home is (GUEST in ui.js): "copy its link" gives the
//   address at home, and the keys P and F do nothing;
// - the rows for the photograph and the full screen are gone;
// - the two links in the settings are words;
// - what is there for search engines and for shared links is gone: that is about the page at home.
// Nothing else differs, and only what the page asks for goes along, with the licences. Every piece of index.html that is
// changed has to be found as often as is said here, or this stops: change them together.
import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const HOME = 'https://klaboukes.github.io/Landskip/',
  root = fileURLToPath(new URL('../', import.meta.url)),
  target = process.argv[2] && resolve(process.argv[2]);
const stop = text => {
  console.log(text);
  process.exit(1);
};
if (!target) stop('which folder? node tools/guest.mjs <folder>');
/* what the page asks for */
const FILES = [
  'LICENSE', 'src', 'vendor/three', 'fonts/LandskipBrush-Regular.woff2', 'fonts/OFL.txt', 'pictures/ui', 'pictures/wait',
  'pictures/places', 'pictures/favicon.png', 'pictures/touch-icon.png', 'pictures/logo-160.webp', 'pictures/tundra-summer.jpg'
];
/* what is changed in index.html: what is looked for, how often it is there, and what comes in its place */
const CHANGES = [
  [/<html lang="en">/g, 1, `<html lang="en" data-guest="${HOME}">`],
  [/<!-- what a shared link shows[^\n]*\n/g, 1, ''],
  [/<meta (?:property="og:|name="twitter:)[^\n]*\n/g, 10, ''],
  [/<link rel="canonical"[^\n]*\n/g, 1, ''],
  [/<button [^\n]*data-press="[pf]"[^\n]*\n/g, 4, ''],
  [/<hr class="t">\r?\n/g, 1, ''],
  [/<p class="foot"><a [^\n]*<\/a><\/p>/g, 1, '<p class="foot">Source: github.com/Klaboukes/Landskip, GPL-3.0 licence</p>']
];

/* only a folder that is empty, or that this wrote, is written over */
const page = join(target, 'index.html');
if (existsSync(target) && readdirSync(target).length) {
  if (!existsSync(page) || !readFileSync(page, 'utf8').includes(' data-guest="'))
    stop(`${target} holds something else: name an empty folder`);
  for (const own of new Set(['index.html', ...FILES.map(file => file.split('/')[0])]))
    rmSync(join(target, own), {recursive: true, force: true});
}
let html = readFileSync(join(root, 'index.html'), 'utf8');
for (const [piece, times, instead] of CHANGES) {
  const found = html.match(piece)?.length || 0;
  if (found !== times) stop(`index.html has ${piece} ${found} times and not ${times}: see to CHANGES`);
  html = html.replace(piece, instead);
}
mkdirSync(target, {recursive: true});
for (const file of FILES) {
  mkdirSync(dirname(join(target, file)), {recursive: true});
  cpSync(join(root, file), join(target, file), {recursive: true});
}
writeFileSync(page, html);

const written = readdirSync(target, {recursive: true}).map(name => join(target, name)).filter(name => statSync(name).isFile()),
  names = new Set(written.map(name => relative(target, name).split(sep).join('/')));
/* every file the page and its style sheets name has come along */
for (const [file, from] of [['index.html', ''], ['src/atlas.css', 'src/'], ['src/wait.css', 'src/']])
  for (const [, name] of readFileSync(join(target, file), 'utf8').matchAll(/(?:src="|href="|url\()([\w./-]+\.\w+)/g)) {
    const path = new URL(from + name, 'http://guest/').pathname.slice(1);
    if (!names.has(path)) stop(`${file} asks for ${path}, which did not come along: see to FILES`);
  }
const size = written.reduce((sum, name) => sum + statSync(name).size, 0);
console.log(`${written.length} files, ${(size / 1e6).toFixed(1)} MB, in ${target}`);
