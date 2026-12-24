// EVERY KIND ON A FEW SHEETS, a small picture of each, side by side: not to judge one kind by (that is sheet.js), but to
// see which of many is painted as if by another hand. In the pane, in a world with nothing in the way (sheet.md):
//   const C = await import('/tools/contact.js'); C.animals('quads', keys, x, z); C.plants('trees', keys, x, z);
// They go on by themselves; C.state.done says how many are taken, C.state.paths where the sheets are (48 kinds each).
import {one, aim, label, send, eyeOn, crownOf, clear} from './sheet.js';
import {FAUNA, FLORA, LOW} from '../src/world/nature.js';
import * as trees from '../src/plants/trees.js';

export const state = {done: 0, of: 0, paths: [], failed: [], error: null, stop: false};
const canvas = () => PW.paint.debug.renderer.domElement,
  /* by a message, not by a timer: a page that is hidden has those held back */
  channel = new MessageChannel(),
  rest = () => new Promise(done => {
    channel.port1.onmessage = done;
    channel.port2.postMessage(0);
  });

/* a sheet for every cols x rows kinds; show(key) sets the eye before one and gives its name */
async function sheets(name, keys, show, {cols = 8, rows = 6, w = 250, h = 190, mag = 1}) {
  Object.assign(state, {done: 0, of: keys.length, paths: [], failed: [], error: null, stop: false});
  try {
    for (let first = 0; first < keys.length && !state.stop; first += cols * rows) {
      const some = keys.slice(first, first + cols * rows),
        sheet = document.createElement('canvas'),
        pen = sheet.getContext('2d');
      sheet.width = w * cols;
      sheet.height = h * Math.ceil(some.length / cols);
      for (const [i, key] of some.entries()) {
        const left = (i % cols) * w,
          top = Math.floor(i / cols) * h;
        try {
          const told = show(key);
          PW.paint.render(PW.now, 0);
          const from = canvas(),
            scale = from.height / 768 / mag;
          pen.imageSmoothingQuality = 'high';
          pen.drawImage(
            from, (from.width - w * scale) / 2, (from.height - h * scale) / 2, w * scale, h * scale, left, top, w, h
          );
          label(pen, told, left + 2, top + 2);
        } catch (error) {
          state.failed.push(key + ': ' + error.message);
        }
        state.done++;
        await rest();
      }
      state.paths.push(await send(sheet, `${name}-${1 + first / (cols * rows)}`));
    }
  } catch (error) {
    state.error = String(error.stack);
  }
}

/* how many pixels high (or long, or from tip to tip) each family stands */
const TALL = {quad: 88, wader: 120, swim: 150, flock: 190, soar: 190, crawl: 170, school: 190, glide: 170, jelly: 70, whale: 220, dolphin: 220};
export async function animals(name, keys, x, z, options = {}) {
  const back = clear(options);
  await sheets(name, keys, key => {
    const kind = FAUNA[key],
      air = kind.form === 'flock' || kind.form === 'soar',
      px = options.px || TALL[kind.form] || 150,
      animal = one(key, x, z, {sec: 1.2, beat: options.beat, ...(air && {alt: Math.max(20, kind.span * 60)}), ...options});
    aim(animal, kind, options.way === undefined ? 1.15 : options.way, options.up === undefined ? (air ? -0.5 : 0.14) : options.up, px, 8, 0);
    return key;
  }, options);
  back();
}
export async function plants(name, keys, x, z, options = {}) {
  await sheets(name, keys, key => {
    const kind = FLORA[key] || LOW[key],
      [stands] = PW.lineup([key], x, z, {season: options.season || PW.W.season, s: 0.8}),
      ground = PW.paint.heightAt(stands.x, stands.z);
    if (LOW[key]) {
      const high = Array.isArray(kind.h) ? kind.h[1] : kind.h || 0.4,
        far = options.far || Math.max(3.2, high * 4.5);
      eyeOn(stands, ground + high * 0.4, far, 1, Math.max(1, high * 1.4), 34);
      PW.run(options.sec || 5, 10);
      eyeOn(stands, ground + high * 0.4, far, 1, Math.max(1, high * 1.4), 34);
    } else {
      const high = kind.h[0] + (kind.h[1] - kind.h[0]) * 0.8,
        broad = Math.max(high, (kind.r ? (kind.r[1] || kind.r) : 0.4) * high * 1.2, 0.7),
        far = options.far || broad * 1.5 + 0.8;
      eyeOn(stands, ground + high * 0.5, far, 1, Math.max(0.9, high * 0.42), 50);
      PW.run(options.sec || 6, 10);
      eyeOn(stands, ground + high * 0.5, far, 1, Math.max(0.9, high * 0.42), 50);
    }
    return `${key} ${kind.form || ''}`;
  }, {mag: options.mag || 0.45, ...options});
}
