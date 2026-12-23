// One animal, or one place, from several sides on one sheet. In the pane: `const A=await import('/tools/around.js');
// await A.around([[x, z, how far, how high over it, from which bearing, lens], ...], 'name')` paints a picture of each
// view of the world that stands there now, three beside one another, and gives the path of the sheet. up: how high over
// the ground the eye looks at the place.
export async function around(views, name, {cols = 3, w = 640, h = 400, up = 0.4, settle = 3} = {}) {
  const sheet = document.createElement('canvas'),
    pen = sheet.getContext('2d'),
    rest = () => new Promise(resolve => setTimeout(resolve, 0)),
    {heightAt} = await import('/src/paint/paint.js');
  sheet.width = w * cols;
  sheet.height = h * Math.ceil(views.length / cols);
  for (const [k, [x, z, far, high, bearing, lens = 40, over = up]] of views.entries()) {
    const eyeX = x + Math.cos(bearing) * far,
      eyeZ = z + Math.sin(bearing) * far,
      ground = Math.max(heightAt(x, z), 0),
      /* never in a bank that rises beside it */
      eyeY = Math.max(ground + high, heightAt(eyeX, eyeZ) + 0.5),
      look = () => PW.look(eyeX, eyeY, eyeZ, Math.atan2(x - eyeX, eyeZ - z), Math.atan2(ground + over - eyeY, far), lens);
    for (let i = 0; i < settle; i++) {
      look();
      PW.run(0.6, 10);
      await rest();
    }
    look();
    PW.paint.render(PW.now, 0);
    const from = PW.paint.debug.renderer.domElement,
      wide = Math.min(from.width, (from.height * w) / h),
      tall = (wide * h) / w;
    pen.drawImage(
      from, (from.width - wide) / 2, (from.height - tall) / 2, wide, tall, (k % cols) * w, Math.floor(k / cols) * h, w, h
    );
  }
  const blob = await new Promise(resolve => sheet.toBlob(resolve, 'image/jpeg', 0.9));
  return (await fetch('/shot?name=' + name, {method: 'POST', body: blob})).text();
}
