// THE BIRDS THAT SIT ON THE PROTEAS (folk 'sugarbird', laid on the flowering bushes by world/ashore.js): the Cape
// sugarbird, brown and streaked, with a tail far longer than itself, and the sunbirds, small and of polished metal.
// Each holds on to the topmost flower, leaning into the wind, its tail blown out behind it like a ribbon; it looks
// round, bows deep and drinks. Where it is and what it does follow from the time alone, as with those of islanders.js.
// Sizes in shares of the body, bill and tail left out.
import {TAU, clamp, lerp, mix3, smooth, times} from '../world/world.js';
import {put} from '../paint/brush.js';
import {cam, lit, GLINT, SUN, WIND} from '../paint/paint.js';

const hash = (seed, i) => {
  const v = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/* bows: how far it leans down to the flower, 0 to 1; look: where its head is turned, in radians */
const act = {bows: 0, look: 0};
function acts(own, time) {
  const long = lerp(4, 9, hash(own, 1)),
    clock = time / long + hash(own, 2) * 9,
    k = Math.floor(clock),
    at = clock - k,
    luck = (i, spell = k) => hash((own + spell * 0.61803) % 1, i),
    ease = 0.55 / long;
  act.look = lerp(luck(3, k - 1) - 0.5, luck(3) - 0.5, smooth(0, ease, at)) * 2;
  /* it drinks: down, a few sips, and up again */
  const drinks = luck(4) < 0.55 ? smooth(0.2, 0.2 + ease, at) * (1 - smooth(0.8, 0.8 + ease, at)) : 0;
  act.bows = drinks * (0.88 + 0.12 * Math.sin(time * 5 + own * TAU));
  act.look *= 1 - drinks;
}

/* how: {birth, opacity} of its group; share: how large it stands on the picture */
export function sugarbird(strokes, animal, def, time, share, sunlight, how) {
  const size = def.size * animal.s,
    own = animal.seed,
    long = def.tail || 1.5;
  acts(own, time);
  /* it faces the wind, more or less */
  const head = Math.atan2(-WIND.z, -WIND.x) + (hash(own, 7) - 0.5) * 1.3,
    ax = Math.cos(head),
    az = Math.sin(head),
    toX = cam.x - animal.x,
    toY = cam.y - animal.y,
    toZ = cam.z - animal.z,
    far = Math.hypot(toX, toY, toZ) || 1,
    eye = [toX / far, toY / far, toZ / far],
    beside = -eye[0] * az + eye[2] * ax,
    before = eye[0] * ax + eye[2] * az,
    mid = smooth(0.012, 0.024, share),
    fine = smooth(0.03, 0.055, share),
    /* the flower it holds on to rocks, and the bird with it */
    rock = Math.sin(time * 1.7 + own * 20) * 0.04 * (0.5 + WIND.k),
    lean = -0.95 * act.bows + rock,
    cosLean = Math.cos(lean),
    sinLean = Math.sin(lean);
  /* a place in the bird's own frame (ahead, up, to its right), turned about its feet as it bows */
  const place = (a, u, s, lift) => {
    const ahead = a * cosLean - u * sinLean,
      up = a * sinLean + u * cosLean;
    return [
      animal.x + (ax * ahead - az * s + eye[0] * lift) * size, animal.y + (up + eye[1] * lift) * size,
      animal.z + (az * ahead + ax * s + eye[2] * lift) * size
    ];
  };
  let index = 0;
  const mark = (p0, p1, p2, width, c1, c2, shape, dry, seen = 1) => {
    index++;
    if (seen > 0.01) put(strokes, ...p0, ...p1, ...p2, width * size, c1, c2, shape, how.birth, dry,
        seen * how.opacity, (own + index * 0.137) % 1);
  };
  const shade = (albedo, gain = 1, up = 0.6) => lit(albedo, [eye[0] * 0.5, up, eye[2] * 0.5], sunlight, animal.y, gain),
    /* polished feathers throw back the light of the sun where they face it */
    gloss = def.gloss ? def.gloss * sunlight * clamp(0.35 + 0.65 * (eye[0] * SUN[0] + eye[2] * SUN[2]), 0, 1) : 0,
    shine = colour => {
      const own_ = times(colour, 1);
      for (let i = 0; i < 3; i++) own_[i] += GLINT[i] * gloss * (0.2 + def.col[i]);
      return own_;
    },
    back = shade(def.col, 1),
    backLight = shine(shade(def.col2 || times(def.col, 1.35), 1.05)),
    breast = shade(def.under, 1.02),
    crown = shine(shade(def.head || def.col, 1.05)),
    dark = shade([0.03, 0.028, 0.026]),
    side = beside > 0 ? 1 : -1;

  /* THE TAIL: ribbons that leave it together and part toward their ends; the wind lifts and swings them */
  const ribbons = def.ribbons || 4,
    blown = clamp(0.35 + 0.4 * WIND.k, 0.3, 0.95),
    tail = shade(def.tailc || def.col, 0.95);
  for (let k = 0; k < ribbons; k++) {
    const spread = (k - (ribbons - 1) / 2) / Math.max(1, ribbons - 1),
      swing = 0.1 * Math.sin(time * 1.9 + own * 30 + k * 0.5) + 0.06 * Math.sin(time * 3.7 + own * 50 + k),
      reach = long * (1 - 0.22 * Math.abs(spread) - 0.1 * hash(own, 20 + k)),
      root = place(-0.2, 0.2, spread * 0.06, -0.02),
      end = [
        root[0] + (WIND.x * blown - ax * 0.25 - az * (spread * 0.32 + swing)) * reach * size,
        root[1] + (-0.62 + 0.5 * blown + swing * 0.7 - 0.12 * Math.abs(spread)) * reach * size,
        root[2] + (WIND.z * blown - az * 0.25 + ax * (spread * 0.32 + swing)) * reach * size
      ],
      middle = [lerp(root[0], end[0], 0.5), lerp(root[1], end[1], 0.5) + reach * size * 0.1, lerp(root[2], end[2],
          0.5)];
    mark(root, middle, end, def.ribbon || 0.11, tail, times(tail, 1.3 - 0.2 * (k % 2)), 1, 0.25,
        k < 2 ? 1 : 0.35 + 0.65 * mid);
  }
  /* the legs, that hold on */
  for (const leg of [-1, 1])
    mark(place(0.02, 0.26, leg * 0.08, 0), place(0.05, 0.1, leg * 0.08, 0), place(0.02, -0.04, leg * 0.07, 0), 0.035,
        dark, dark, 1, 0.2, mid);
  /* the body, from the root of the tail to the shoulder, and the breast before it */
  mark(place(-0.3, 0.14, 0, 0), place(-0.02, 0.4, 0, 0), place(0.2, 0.72, 0, 0), 0.42, back, backLight, 2, 0.15);
  mark(place(-0.16, 0.14, 0, 0.05), place(0.1, 0.36, 0, 0.05 + 0.1 * smooth(-0.2, 0.6, before)), place(0.22, 0.68, 0,
      0.05), 0.3, times(breast, 0.82),
    breast, 2, 0.15);
  if (def.vent) {
    const vent = shade(def.vent, 1.1);
    mark(place(-0.27, 0.1, 0, 0.09), place(-0.2, 0.16, 0, 0.09), place(-0.1, 0.2, 0, 0.09), 0.15, vent, vent, 2, 0.2);
  }
  if (def.band) {
    const band = shade(def.band, 1.1);
    mark(place(0.13, 0.5, -0.12 * side, 0.12), place(0.2, 0.52, 0, 0.15), place(0.13, 0.5, 0.12 * side, 0.12), 0.13,
        band, band, 0, 0.2, 0.3 + 0.7 * mid);
  }
  /* the streaks on its breast */
  if (def.streak && fine > 0)
    for (let k = 0; k < 7; k++) {
      const u = lerp(0.24, 0.6, (k % 4) / 3),
        s = (hash(own, 40 + k) - 0.5) * 0.18,
        a = 0.02 + u * 0.22,
        streak = shade(def.streak);
      mark(place(a - 0.02, u - 0.05, s, 0.17), place(a, u, s, 0.18), place(a + 0.02, u + 0.05, s, 0.17), 0.035,
          streak, streak, 1, 0.3, fine * 0.85);
    }
  /* the wing on the side of the eye, folded, its long feathers darker */
  for (const wing of [-side, side]) {
    const near = wing === side ? 1 : 0,
      show = near ? smooth(0.1, 0.4, Math.abs(beside)) * 0.5 + 0.5 : 0.6,
      quill = shade(def.wing || times(def.col, 0.7), 0.95 + 0.1 * near);
    mark(place(0.16, 0.66, wing * 0.15, 0.06 * near), place(-0.06, 0.42, wing * 0.19, 0.08 * near), place(-0.42,
        0.13, wing * 0.07, 0.05 * near), 0.2,
      near ? backLight : back, quill, 2, 0.2, show);
    if (near)
      mark(place(-0.02, 0.4, wing * 0.19, 0.12), place(-0.2, 0.27, wing * 0.16, 0.12), place(-0.46, 0.1, wing * 0.07,
          0.1), 0.08, quill,
        times(quill, 1.4), 1, 0.4, mid * show);
  }
  /* the head, turned as it looks, and the long bent bill */
  const cos = Math.cos(act.look),
    sin = Math.sin(act.look),
    at = (a, u, s, lift) => place(0.25 + a * cos - s * sin, 0.82 + u, a * sin + s * cos, lift);
  mark(place(0.13, 0.6, 0, 0.03), place(0.2, 0.72, 0, 0.04), at(0.02, 0, 0, 0.05), 0.24, crown, crown, 2, 0.15);
  mark(at(-0.13, -0.01, 0, 0.08), at(0, 0.02, 0, 0.09), at(0.13, -0.01, 0, 0.08), 0.24, crown, times(crown, 1.12), 2,
      0.12);
  const billLong = def.beak || 0.42;
  mark(at(0.08, 0, 0, 0.07), at(0.1 + billLong * 0.55, 0.015, 0, 0.07), at(0.1 + billLong, -0.13, 0, 0.07), 0.06,
      dark, dark, 1, 0.15);
  const look = side * cos * Math.sign(beside * side || 1);
  if (def.cheek) {
    const pale = shade(def.cheek, 1.05);
    mark(at(0.09, -0.07, look * 0.07, 0.15), at(0, -0.09, look * 0.09, 0.16), at(-0.1, -0.12, look * 0.07, 0.15),
        0.05, pale, pale, 1, 0.2, mid);
    mark(at(0.07, -0.12, look * 0.07, 0.15), at(-0.01, -0.15, look * 0.09, 0.16), at(-0.1, -0.19, look * 0.07, 0.15),
        0.035, dark, dark, 1, 0.2, fine);
  }
  if (fine > 0) {
    mark(at(0.015, 0.025, look * 0.09, 0.18), at(0.035, 0.03, look * 0.09, 0.18), at(0.055, 0.025, look * 0.09,
        0.18), 0.045, dark, dark, 2, 0.1, fine);
  }
}
