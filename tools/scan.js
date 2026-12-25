// THE PICTURE SCAN, THE BLACK LIGHT AND THE EYE'S PATH, over several worlds in one go (skill `check`, picture.md and
// eye.md say what the numbers mean and may be). In the pane:
// const C = await import('/tools/scan.js'); C.scan([[20, {biome: 'antarctic'}], [3, {biome: 'kelp'}]]); then wait
// until C.state.done is as many as asked for: C.state.rows has a row for each world.
export const state = {done: 0, rows: [], error: null};
const half = v => {
  const e = (v >> 10) & 31,
    f = v & 1023;
  return e === 0 ? 2 ** -14 * (f / 1024) : e === 31 ? 1e9 : 2 ** (e - 15) * (1 + f / 1024);
};
/* a page that is hidden has its timers held back; a message is not */
const rest = () =>
  new Promise(done => {
    const {port1, port2} = new MessageChannel();
    port1.onmessage = () => done();
    port2.postMessage(0);
  });
const buffers = {};
function read(target, out, view) {
  const {width, height} = target,
    n = width * height * 4,
    data = buffers[n] || (buffers[n] = new Uint16Array(n));
  PW.paint.debug.renderer.readRenderTargetPixels(target, 0, 0, width, height, data);
  for (let i = 0; i < n; i++) {
    if ((i & 3) === 3) continue;
    const bits = data[i] & 0x7fff;
    if (bits < 0x211f) continue;
    const value = half(bits);
    if (data[i] & 0x8000) {
      out.neg++;
      if (out.bad.length < 4) out.bad.push([(i >> 2) % width, Math.floor((i >> 2) / width), -value, view]);
    } else {
      if (value > 4) out.over++;
      out.max = Math.max(out.max, value);
    }
  }
}
async function views(W, stops) {
  const out = {neg: 0, over: 0, max: 0, bad: []},
    debug = PW.paint.debug;
  for (let stop = 0; stop < stops; stop++) {
    PW.free();
    PW.drift(780 / stops, 5);
    const {x, y, z} = PW.cam;
    for (const yaw of [0, 1.5, 3, 4.5]) {
      const view = [x, y, z, yaw, -0.2, 50];
      PW.look(...view);
      PW.paint.render(PW.now, 0);
      read(debug.picture, out, view);
      if (!W.under) read(debug.mirror, out, view);
    }
    await rest();
  }
  out.max = +out.max.toFixed(2);
  return out;
}
/* one whole loop of the eye: the most of its speed, acceleration, pan and tilt, and how near the ground it comes */
function path() {
  PW.free();
  PW.eye.pause = false;
  const p = [];
  for (let i = 0; i < 7800; i++) {
    PW.drift(0.1, 10);
    const c = PW.cam;
    p.push([c.x, c.y, c.z, c.yaw, c.pitch, c.y - Math.max(PW.paint.heightAt(c.x, c.z), 0)]);
  }
  const most = {speed: 0, accel: 0, pan: 0, tilt: 0, low: 1e9},
    deg = 180 / Math.PI;
  for (let i = 1; i + 1 < p.length; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]],
      v = [0, 1, 2].map(k => (b[k] - a[k]) * 10),
      w = [0, 1, 2].map(k => (c[k] - b[k]) * 10),
      turn = Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3]));
    most.speed = Math.max(most.speed, Math.hypot(...v));
    most.accel = Math.max(most.accel, Math.hypot(w[0] - v[0], w[1] - v[1], w[2] - v[2]) * 10);
    most.pan = Math.max(most.pan, Math.abs(turn) * 10 * deg);
    most.tilt = Math.max(most.tilt, Math.abs(b[4] - a[4]) * 10 * deg);
    most.low = Math.min(most.low, b[5]);
  }
  for (const key of Object.keys(most)) most[key] = +most[key].toFixed(2);
  return most;
}
export async function scan(list, stops = 8) {
  Object.assign(state, {done: 0, rows: [], error: null});
  try {
    while (!window.PW || !PW.W) await new Promise(done => setTimeout(done, 200));
    for (const [seed, options] of list) {
      PW.another(seed, options);
      for (let i = 0; i < 200 && !(PW.W && PW.W.seed === seed); i++) {
        PW.run(0.2, 10);
        await rest();
      }
      PW.near.off = true;
      await rest();
      const eye = path();
      PW.run(8, 10);
      const seen = await views(PW.W, stops),
        {LOOKS} = PW.paint.debug,
        none = [0, 0, 0],
        light = PW.W.light;
      LOOKS.black = {
        name: 'black', el: 24, sun: none, amb: none, bnc: none, sky: Array.from({length: 11}, () => none), disc: [none, none],
        far: [none, none], tint: none, water: [1e-4, 1e-4, 1e-4], haze: 0.0017, pale: none
      };
      light.a = light.b = 'black';
      /* the moon and the stars are lights themselves, with a colour of their own (paintStars in paint.js): out as well */
      const disc = LOOKS.moon.disc;
      LOOKS.moon.disc = [none, none];
      PW.paint.setWorld(PW.W, PW.now - 30);
      PW.run(9, 10);
      const black = await views(PW.W, stops);
      LOOKS.moon.disc = disc;
      state.rows.push({seed, biome: PW.W.biome, layout: PW.W.layout, eye, seen, black: black.max, blackBad: black.over + black.neg});
      state.done++;
    }
  } catch (error) {
    state.error = String(error.stack || error);
  }
}
