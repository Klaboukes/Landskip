// Pictures of worlds as the eye drifts through them, on one sheet: a row for a world, a column for a place on its loop.
// In the pane: `const T=await import('/tools/tour.js'); T.tour([[89],[212,{sky:'fair'},60]],'kelp')`, then wait until
// `T.state.path` is there. Each row: the seed, what PW.another takes besides, and the seconds of the loop between two
// pictures (60). looks: let the eye look closer by itself as well; without it, it keeps to its loop.
export const state = {done: 0, path: null, error: null};
export async function tour(rows, name, {cols = 3, w = 640, h = 360, looks = false} = {}) {
  Object.assign(state, {done: 0, path: null, error: null});
  const sheet = document.createElement('canvas'),
    pen = sheet.getContext('2d'),
    rest = () => new Promise(resolve => setTimeout(resolve, 0));
  sheet.width = w * cols;
  sheet.height = h * rows.length;
  try {
    for (const [row, [seed, options, step = 60]] of rows.entries()) {
      /* the page opens a world of its own first, which would take the place of ours */
      while (!PW.W) await new Promise(resolve => setTimeout(resolve, 100));
      PW.near.off = !looks;
      PW.another(seed, options || undefined);
      for (let i = 0; i < 200 && !(PW.W && PW.W.seed === seed); i++) {
        PW.run(0.2, 10);
        await rest();
      }
      for (let i = 0; i < 8; i++) {
        PW.run(2.5, 8);
        await rest();
      }
      PW.free();
      for (let col = 0; col < cols; col++) {
        if (col) {
          PW.drift(step, 5);
          for (let i = 0; i < 4; i++) {
            PW.run(1.2, 8);
            await rest();
          }
        }
        PW.paint.render(PW.now, 0);
        const from = PW.paint.debug.renderer.domElement,
          wide = Math.min(from.width, (from.height * w) / h),
          high = (wide * h) / w;
        pen.drawImage(from, (from.width - wide) / 2, (from.height - high) / 2, wide, high, col * w, row * h, w, h);
        pen.font = '15px sans-serif';
        pen.fillStyle = '#fff';
        const {biome, layout, season, sky} = PW.W;
        pen.fillText(`${seed} ${biome} ${layout} ${season} ${sky.kind} y${PW.cam.y.toFixed(0)}`, col * w + 8, row * h + 18);
      }
      state.done++;
    }
    const blob = await new Promise(resolve => sheet.toBlob(resolve, 'image/jpeg', 0.88));
    state.path = await (await fetch('/shot?name=' + name, {method: 'POST', body: blob})).text();
  } catch (error) {
    state.error = String(error.stack);
  }
  PW.near.off = false;
}
