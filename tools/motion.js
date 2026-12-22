// MOTION: what of the picture moves, for who can only look at stills. One strip of frames at even times, a map of where
// the picture changed, and the same in numbers, with the effect and without it. In the pane's console, with the world
// painted (PW.run(40)) and the page opened with ?scale=1:
//   const M = await import('/tools/motion.js');
//   PW.look(x, y, z, yaw, pitch);                     the eye held, from the height the eye has; or leave it drifting
//   await M.motion('wind-51', {without: M.noWind});   the strip is written by tools/serve.py; its path is in the answer
// Both are taken at the same moments of one run: each frame is painted, then painted again without the effect. So it
// serves what is switched off by a number of the brush (a uniform, a count of strokes). What is moved by a script that
// remembers (an animal's way) is compared with the older code instead: the same call there, from the same view.
const PW = window.PW,
  RATE = 30;

/* no wind for a moment, neither its gusts nor its puffs: gives back what puts it on again */
export function noWind() {
  const {uWind, uPuff, uGale} = PW.paint.debug.U,
    was = [uWind.value, uPuff.value, uGale.value.w];
  uWind.value = uPuff.value = uGale.value.w = 0;
  return () => ([uWind.value, uPuff.value, uGale.value.w] = was);
}

/* by how many of 255 a pixel must change to count: SEEN from one frame of the strip to the next (as the wind was
   measured on 2026-12-20), FINE from one thirtieth of a second to the next (as the flicker of the check skill) */
const SEEN = 12,
  FINE = 4;

/* what is counted of one row of frames, a thirtieth of a second apart */
class Count {
  constructor(size) {
    this.size = size;
    this.map = new Uint8Array(size);
    this.steps = [];
    this.flickers = [];
    this.shares = [];
  }
  /* one more frame, as its lightness; kept: it is one of the strip */
  add(light, kept) {
    const {size, last, before} = this;
    if (last) {
      let changed = 0,
        back = 0;
      for (let i = 0; i < size; i++) {
        const now = light[i] - last[i];
        if (now < FINE && now > -FINE) continue;
        changed++;
        if (!before) continue;
        const then = last[i] - before[i];
        if ((then >= FINE && now < 0) || (then <= -FINE && now > 0)) back++;
      }
      this.steps.push(changed / size);
      if (before) this.flickers.push(back / size);
    }
    this.before = last;
    this.last = light;
    if (!kept) return;
    if (this.kept) {
      let changed = 0;
      for (let i = 0; i < size; i++)
        if (Math.abs(light[i] - this.kept[i]) > SEEN) {
          changed++;
          this.map[i]++;
        }
      this.shares.push(changed / size);
    }
    this.kept = light;
  }
  answer() {
    const mean = list => list.reduce((sum, v) => sum + v, 0) / Math.max(1, list.length),
      percent = v => +(v * 100).toFixed(2),
      sorted = [...this.steps].sort((a, b) => a - b),
      most = Math.max(...this.steps);
    return {
      moves: percent(mean(this.shares)),
      step: percent(sorted[sorted.length >> 1]),
      most: percent(most),
      mostAt: +((this.steps.indexOf(most) + 1) / RATE).toFixed(2),
      flicker: percent(mean(this.flickers))
    };
  }
}

/* n frames of the strip, gap seconds apart; box: the part of the picture that is looked at, as shares of it from its
   top left (x, y, width, height); without: switches the effect off and gives back what puts it on again.
   The answer, for the picture with the effect and without it, in pixels of a hundred:
     moves    changed from one frame of the strip to the next: is there anything to see?
     step     changed from one thirtieth of a second to the next, the middle one; most, mostAt: the largest, and when.
              One far above the middle is a jolt or a pop
     flicker  went up and came down again, or the other way, within two thirtieths of a second */
export async function motion(name, {n = 8, gap = 1, box = [0, 0, 1, 1], without = null} = {}) {
  const {renderer} = PW.paint.debug,
    canvas = renderer.domElement,
    gl = renderer.getContext(),
    left = Math.round(box[0] * canvas.width),
    top = Math.round(box[1] * canvas.height),
    wide = Math.round(box[2] * canvas.width),
    high = Math.round(box[3] * canvas.height),
    pixels = new Uint8Array(wide * high * 4),
    counts = [new Count(wide * high), without && new Count(wide * high)],
    every = Math.max(1, Math.round(gap * RATE)),
    columns = 4,
    cellWide = 480,
    cellHigh = Math.round((cellWide * high) / wide),
    rows = Math.ceil(n / columns),
    sheet = document.createElement('canvas'),
    pen = sheet.getContext('2d');
  sheet.width = cellWide * columns;
  sheet.height = cellHigh * (rows + 2);
  const lightness = () => {
    gl.readPixels(left, canvas.height - top - high, wide, high, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const light = new Uint8Array(wide * high);
    for (let i = 0, p = 0; i < light.length; i++, p += 4)
      light[i] = (pixels[p] * 3 + pixels[p + 1] * 5 + pixels[p + 2] * 2) / 10;
    return light;
  };
  const label = (text, x, y) => {
    pen.font = '14px sans-serif';
    pen.fillStyle = 'rgba(0,0,0,.6)';
    pen.fillRect(x, y, pen.measureText(text).width + 10, 20);
    pen.fillStyle = '#fff';
    pen.fillText(text, x + 5, y + 15);
  };
  for (let i = 0; i <= (n - 1) * every; i++) {
    const kept = i % every === 0,
      cell = i / every;
    PW.run(1 / RATE, RATE);
    counts[0].add(lightness(), kept);
    if (kept) {
      const x = (cell % columns) * cellWide,
        y = Math.floor(cell / columns) * cellHigh;
      pen.drawImage(canvas, left, top, wide, high, x, y, cellWide, cellHigh);
      label(`${(i / RATE).toFixed(1)} s`, x, y);
    }
    if (without) {
      const back = without();
      PW.paint.render(PW.now, 0, true, true);
      counts[1].add(lightness(), kept);
      back();
    }
  }
  /* the maps: the lighter a place, the more often it changed from one frame of the strip to the next */
  counts.forEach((count, k) => {
    if (!count) return;
    const map = document.createElement('canvas'),
      x = k * 2 * cellWide,
      y = rows * cellHigh;
    map.width = wide;
    map.height = high;
    const ink = map.getContext('2d'),
      image = ink.createImageData(wide, high);
    for (let row = 0, i = 0; row < high; row++)
      for (let column = 0; column < wide; column++, i++) {
        const p = ((high - 1 - row) * wide + column) * 4;
        image.data[p] = image.data[p + 1] = image.data[p + 2] = (255 * count.map[i]) / (n - 1);
        image.data[p + 3] = 255;
      }
    ink.putImageData(image, 0, 0);
    pen.drawImage(map, x, y, cellWide * 2, cellHigh * 2);
    label(k ? 'where it changed, without the effect' : 'where it changed', x, y);
  });
  const blob = await new Promise(done => sheet.toBlob(done, 'image/jpeg', 0.9)),
    path = await (await fetch(`/shot?name=${encodeURIComponent(name)}`, {method: 'POST', body: blob})).text();
  return {path, size: `${wide}x${high}`, gap, with: counts[0].answer(), without: counts[1] && counts[1].answer()};
}
