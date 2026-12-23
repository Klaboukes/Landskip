// The short ways to write a kind: nature.js and the seas (caribbean.js, midsea.js, cortez.js, kelpcoast.js, shore.js) write their
// plants and animals with these. What each number and each mark means is said in nature.js, above the kinds of its family.
export const rgb = (r, g, b) => [r, g, b];

/* the short way to write a plant: tree(name, latin, form, height from, to, crown, leaf, trunk, what else), shrub the
   same for a shrub; evergreen: a leaf that is the same all year, deciduous: a leaf of summer and of autumn, light green
   in spring and gone in winter */
export const tree = (name, latin, form, h0, h1, wide, leaf, trunk, more = {}) => ({
  name, latin, form, h: [h0, h1], w: wide, leaf, trunk, ...more
});
export const shrub = (name, latin, h0, h1, wide, leaf, more = {}) => ({
  name, latin, form: 'shrub', small: true, h: [h0, h1], w: wide, leaf, trunk: rgb(0.15, 0.11, 0.09), solo: 2, ...more
});
export const evergreen = c => ({all: c}),
  deciduous = (summer, autumn) => ({
    spring: rgb(summer[0] * 2.6 + 0.05, summer[1] * 1.9 + 0.05, summer[2] * 1.5 + 0.02), summer: summer, autumn: autumn, winter: 0
  });
/* the short way to write a flower, a cushion and a grass; when: the seasons it shows in (null: all) */
export const flower = (name, latin, h0, h1, col, when, where, more = {}) => ({
  name, latin, kind: 'flower', h: [h0, h1], col, ...(when ? {when} : {}), where, ...more
});
export const cushion = (name, latin, h0, h1, col, when, where, more = {}) => ({
  name, latin, kind: 'cushion', h: [h0, h1], col, ...(when ? {when} : {}), where, ...more
});
/* a mushroom: h how high it stands, where: with trees (wood) or in open grass (meadow); fungi.js says how it grows */
export const fungus = (name, latin, h0, h1, col, when, where, more = {}) => ({
  name, latin, kind: 'fungus', h: [h0, h1], col, when, where, ...more
});
export const grass = (name, latin, h0, h1, more = {}) => ({name, latin, kind: 'grass', h: [h0, h1], where: 'meadow', ...more});
/* the animals: what their numbers mean stands above FAUNA in nature.js */
export const quad = (name, latin, size, n, hab, coat, coat2, more = {}) => ({
  name, latin, form: 'quad', size, n, hab, coat, coat2, len: 1.12, deep: 0.46, leg: 0.54, neck: 0.4, na: 0.55,
  head: 0.32, ...more
});
export const flock = (name, latin, span, n, col, more = {}) => ({name, latin, form: 'flock', span, n, col, ...more});
export const soarer = (name, latin, span, col, more = {}) => ({name, latin, form: 'soar', span, n: [1, 3], col, ...more});
export const wader = (name, latin, size, n, col, more = {}) => ({
  name, latin, form: 'wader', size, n, col, hab: 'shallows', ...more
});
export const swimmer = (name, latin, size, n, col, more = {}) => ({
  name, latin, form: 'swim', size, n, col, hab: 'water', ...more
});
export const fish = (name, latin, size, n, col, more = {}) => ({
  name, latin, form: 'school', size, n, col, rad: [40, 120], ...more
});
export const glider = (name, latin, span, n, col, more = {}) => ({
  name, latin, form: 'glide', span, n, col, rad: [30, 70], ...more
});
export const crawler = (name, latin, size, n, col, more = {}) => ({
  name, latin, form: 'crawl', size, n, col, hab: 'shore', ...more
});
export const jelly = (name, latin, size, n, col, more = {}) => ({
  name, latin, form: 'jelly', size, n, col, rad: [14, 34], ...more
});
