// A page that stands open on this machine, for the owner to look at, paints on and spoils a speed bench. So while a bench runs it holds
// its picture still, and goes on where it was. Only a page from localhost reads this file (main.js), never the public one, and not a page
// inside another: those are the bench's own. The owner goes first: the mouse or a key wakes the page at once, for five minutes from the
// last of them; the bench hears of it and does that run again (bench.ps1).
// tools/serve.py knows whether a bench runs (/turn); a server without it answers with an error, and then nothing is held.
const ASK = 2000, AWAKE = 5 * 60000;

/* hold(true) is to stop the picture, hold(false) to let it go on */
export function stepAside(hold) {
  let bench = false, held = false, woken = -Infinity, drawn = false;
  const settle = () => {
    const wanted = bench && performance.now() - woken > AWAKE;
    if (wanted === held) return;
    held = wanted;
    hold(held);
    console.info(held ? 'A speed bench runs on this machine: the picture is held still until it is done, or the mouse moves' : 'The picture goes on');
  };
  const wake = event => {
    /* a window that moves under a mouse at rest tells of a move as well */
    if (event.type === 'pointermove' && !event.movementX && !event.movementY) return;
    woken = performance.now();
    settle();
  };
  for (const kind of ['pointermove', 'pointerdown', 'wheel', 'keydown']) addEventListener(kind, wake, {capture: true, passive: true});
  const ask = async () => {
    /* painting: awake beside a bench, and not covered or hidden, for then no frame is asked for */
    const painting = bench && !held && drawn;
    drawn = false;
    requestAnimationFrame(() => (drawn = true));
    try {
      const answer = await fetch('/turn' + (painting ? '?painting=1' : ''));
      if (!answer.ok) return;
      ({bench} = await answer.json());
    } catch { bench = false; /* the server is gone: the page goes on without it */ }
    settle();
    setTimeout(ask, ASK);
  };
  ask();
}
