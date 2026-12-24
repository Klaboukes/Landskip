// NAMES THAT NOTHING GIVES: a name used in a module that is neither declared there, nor imported, nor the browser's own.
//   node --expose-internals tools/unknown.mjs          every module under src/
// The parser does not see such a name, and a painter that is seldom called does not either until its world comes: a merge lost two
// imports so (2026-12-24). checks.mjs runs this. Each name is printed with its place, and one is enough to fail.
// The parser is the one node has inside it (acorn), which is what --expose-internals is for: the project has no packages.
import {createRequire} from 'node:module';
import {readdirSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const {parse} = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
const root = fileURLToPath(new URL('../', import.meta.url));

/* what the browser gives and node does not. A name the page begins to use is added here once, when this first asks for it */
const BROWSER = `window document location history localStorage navigator screen top self innerWidth innerHeight devicePixelRatio
  requestAnimationFrame cancelAnimationFrame addEventListener removeEventListener dispatchEvent matchMedia getComputedStyle
  Image ImageData Path2D OffscreenCanvas createImageBitmap FontFace MutationObserver ResizeObserver
  Node Element HTMLElement PointerEvent KeyboardEvent AudioContext StereoPannerNode`.split(/\s+/);
/* PW is what main.js hangs on the window for the tools (window.PW) */
const known = new Set([...Object.getOwnPropertyNames(globalThis), ...BROWSER, 'undefined', 'PW']);

const isNode = value => !!value && typeof value.type === 'string';
const children = node => Object.values(node).flat().filter(isNode);
const isFunction = node => /Function/.test(node.type);

/* the names a pattern gives: {a, b: [c], ...rest} gives a, c and rest */
function given(pattern) {
  if (!pattern) return [];
  switch (pattern.type) {
    case 'Identifier': return [pattern.name];
    case 'ObjectPattern': return pattern.properties.flatMap(part => given(part.type === 'RestElement' ? part : part.value));
    case 'ArrayPattern': return pattern.elements.flatMap(given);
    case 'AssignmentPattern': return given(pattern.left);
    case 'RestElement': return given(pattern.argument);
    default: return [];
  }
}
/* the names a list of statements declares, for all of the block they stand in */
function declared(statements) {
  return statements.flatMap(statement => {
    const node = /^Export/.test(statement.type) && statement.declaration ? statement.declaration : statement;
    if (node.type === 'VariableDeclaration') return node.declarations.flatMap(one => given(one.id));
    if (node.type === 'FunctionDeclaration' || node.type === 'ClassDeclaration') return node.id ? [node.id.name] : [];
    if (node.type === 'ImportDeclaration') return node.specifiers.map(one => one.local.name);
    return [];
  });
}
/* a var holds in the whole function, however deep it stands */
function vars(node) {
  const own = node.type === 'VariableDeclaration' && node.kind === 'var' ? declared([node]) : [];
  return own.concat(children(node).filter(child => !isFunction(child)).flatMap(vars));
}

/* the names used under this node and declared in none of the scopes round it, given to tell(name, line) */
function look(node, scopes, tell) {
  if (!node) return;
  const go = child => look(child, scopes, tell);
  const within = (names, nodes) => nodes.forEach(child => look(child, [new Set(names), ...scopes], tell));
  switch (node.type) {
    case 'Identifier':
      if (!known.has(node.name) && !scopes.some(scope => scope.has(node.name))) tell(node.name, node.loc.start.line);
      return;
    case 'MemberExpression':
      go(node.object);
      if (node.computed) go(node.property);
      return;
    case 'Property':
    case 'PropertyDefinition':
    case 'MethodDefinition':
      if (node.computed) go(node.key);
      go(node.value);
      return;
    case 'LabeledStatement':
      go(node.body);
      return;
    case 'BreakStatement':
    case 'ContinueStatement':
    case 'ImportDeclaration':
    case 'ExportAllDeclaration':
    case 'MetaProperty':
      return;
    case 'ExportNamedDeclaration':
      if (node.declaration) go(node.declaration);
      else if (!node.source) node.specifiers.forEach(one => go(one.local));
      return;
    case 'Program':
      within([...vars(node), ...declared(node.body)], node.body);
      return;
    case 'BlockStatement':
    case 'StaticBlock':
      within(declared(node.body), node.body);
      return;
    case 'SwitchStatement':
      go(node.discriminant);
      within(declared(node.cases.flatMap(one => one.consequent)), node.cases);
      return;
    case 'ForStatement':
    case 'ForInStatement':
    case 'ForOfStatement':
      within(declared([node.init || node.left].filter(Boolean)), children(node));
      return;
    case 'CatchClause':
      within(given(node.param), [node.body]);
      return;
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      within(['arguments', ...given(node.id), ...node.params.flatMap(given), ...vars(node.body)], [...node.params, node.body]);
      return;
    case 'ClassExpression':
      within(given(node.id), [node.superClass, node.body].filter(Boolean));
      return;
    default:
      children(node).forEach(go);
  }
}

const files = readdirSync(root + 'src', {recursive: true}).filter(file => /\.js$/.test(file))
  .map(file => 'src/' + file.replaceAll('\\', '/'));
let unknown = 0;
for (const file of files) {
  const tree = parse(readFileSync(root + file, 'utf8'), {ecmaVersion: 'latest', sourceType: 'module', locations: true});
  look(tree, [], (name, line) => { unknown++; console.log(`${file}:${line} uses "${name}", which nothing gives`); });
}
if (!unknown) console.log(`${files.length} modules use no name that nothing gives`);
process.exitCode = unknown ? 1 : 0;
