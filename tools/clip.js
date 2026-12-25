// CLIPS OF THE PICTURE (step 38): so many seconds of a world as a silent film of 1920x1080 at 30 frames a second. Each
// frame is painted by itself and handed to tools/clip.py, which has a film made of them: however long a frame takes, none
// is dropped. Nothing of the page is on it: only the canvas is taken. In the page, with tools/clip.py running:
//   const {clip} = await import('/tools/clip.js');
//   await clip('maple', {seed: 21, seconds: 25, from: 0});
// The page is opened with ?scale=1 in its address: a clip shows the standard picture, not what this machine carries (65).
// The canvas must be 1920x1080: 1536x864 on a screen of 1.25 pixels to one, 1920x1080 on one of 1. It must stay so: the
// preview pane goes back to its own size when Claude's turn ends, and the film then stops with an error.
const TO = 'http://localhost:8790/',
  RATE = 30;

/* a frame, sent again if it or its answer got lost on the way (it happens once in some hundreds) */
async function send(i, pixels) {
  for (let tries = 0; ; tries++) {
    try {
      return await fetch(`${TO}frame?n=${i}`, {method: 'POST', body: pixels});
    } catch (error) {
      if (tries === 5) throw error;
      await new Promise(done => setTimeout(done, 300));
    }
  }
}

/* seed: the world, from its number; skip: seconds of its drift that are gone over without painting; from: seconds that
   are painted before the film begins (0: it begins with the bare canvas, and the world is painted on); own: may the eye
   look closer by itself; before: something to do just before the film (send the eye to a herd, say) */
export async function clip(name, {seed, seconds = 20, from = 18, skip = 0, own = false, before = null}) {
  const {PW} = window,
    {renderer} = PW.paint.debug,
    canvas = renderer.domElement,
    gl = renderer.getContext(),
    pixels = new Uint8Array(1920 * 1080 * 4);
  /* the page's own frames stand still: a second of the film is a second of the world */
  window.requestAnimationFrame = () => 0;
  if (canvas.width !== 1920 || canvas.height !== 1080) throw new Error(`the canvas is ${canvas.width}x${canvas.height}`);
  if (PW.pace.state().fixed !== 1) throw new Error('open the page with ?scale=1');
  PW.near.off = !own;
  PW.another(seed);
  while (!PW.W || PW.W.seed !== seed) PW.run(1 / RATE, RATE);
  if (skip) PW.drift(skip);
  if (from) PW.run(from, RATE);
  if (before) await before(PW);
  await fetch(`${TO}begin?name=${name}`, {method: 'POST'});
  for (let i = 0; i < seconds * RATE; i++) {
    PW.run(1 / RATE, RATE);
    if (canvas.width !== 1920 || canvas.height !== 1080) throw new Error(`the page changed its size at frame ${i}`);
    /* the pixels as they are, upside down; toBlob waits for a moment without work, which a hidden page hardly has */
    renderer.setRenderTarget(null);
    gl.readPixels(0, 0, 1920, 1080, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const answer = await send(i, pixels);
    if (!answer.ok) throw new Error(await answer.text());
  }
  return (await fetch(`${TO}end`, {method: 'POST'})).text();
}
