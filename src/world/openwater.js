// WHO SWIMS UNDER THE OPEN SEA, where the eye goes down through its surface (open, in the reef of a region: openocean.js).
// There is no bed in sight and nothing that grows: the water itself is the place, blue on every side, and what lives there
// comes by. So the kinds are laid along the ways the eye swims (dives in world.js), before it on the side it looks to, each
// at the depth it keeps there: the great ones further off, where all of them is seen, the small near by. Dice of their own,
// so that the sea above, its birds and its whales are what the seed gave.
import {mkRng, lerp, clamp, TAU, SEA, groundAt} from './world.js';

/* how far under the surface each may swim, from and to: the eye is some eight metres down */
const DEPTH = {small: [4, 13], great: [9, 17], jelly: [3, 12]},
  /* the most that swim about one way: more than this no eye tells apart */
  MOST = 900;

/* hidden, asNow, resting: as world.js has them for the hour and the weather of this world */
export function openLife(W, {hidden, asNow, resting}, FAUNA) {
  const R = mkRng(W.seed * 6151 + 71),
    {ways = [], sea} = W.reef;
  ways.forEach(swum => {
    let count = 0,
      placed = 0;
    const phase = R();
    for (const [keys, [least, most]] of sea.passing) {
      const about = keys.filter(key => !hidden(W, FAUNA[key]));
      if (!about.length) continue;
      const groups = least + Math.floor(R() * (most - least + 1)),
        first = Math.floor(R() * about.length);
      for (let made = 0; made < groups; made++) {
        const key = about[(first + made) % about.length],
          def = asNow(W, FAUNA[key]),
          size = def.size || def.span,
          great = size >= 6,
          n = def.n[0] + Math.floor(R() * (def.n[1] - def.n[0] + 1));
        if (count + n > MOST) continue;
        count += n;
        /* spread evenly over the time it is down, not by chance, or for half a minute there is nothing but blue. A round
           of theirs goes past before the eye: its middle lies that much further off */
        const at = swum[Math.floor((0.12 + 0.76 * ((phase + placed++ * 0.618) % 1)) * (swum.length - 1))],
          [x, z, , aheadX, aheadZ] = at,
          radius = def.form === 'jelly' ? lerp(8, 15, R()) : great ? lerp(26, 36, R()) : clamp(size * 7, 9, 20) * lerp(0.8, 1.2, R()),
          off = (great ? 16 + size * 0.7 : 7 + size * 1.6) + radius * lerp(0.5, 0.95, R()),
          aside = (R() - 0.5) * 16,
          [high, low] = DEPTH[great ? 'great' : def.form === 'jelly' ? 'jelly' : 'small'],
          cx = x + aheadX * off - aheadZ * aside,
          cz = z + aheadZ * off + aheadX * aside;
        let kind = W.fauna.find(entry => entry.key === key);
        if (!kind) W.fauna.push((kind = {key, def}));
        W.groups.push({
          species: kind, n, air: true, reef: true, cx, cz, rad: radius, ph: R() * TAU,
          alt: SEA - lerp(high, low, R()) - groundAt(W, cx, cz), dir: R() < 0.5 ? 1 : -1, r: R(), ...(resting(W, FAUNA[key]) ? {rest: true} : {})
        });
      }
    }
  });
}
