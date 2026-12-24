// THE SPERM WHALE, painted as one closed skin (tubes.js), as the heavy animals of the land are. In leaves along the
// flank, as the other whales are, it came apart near by: its head frayed, its back wore buttons. What tells it from
// every other whale is its outline: a third of it is the head, a box with a blunt face; under that a jaw as thin as a
// pole; no fin but a low hump far back, and from there a wavy ridge down to the flukes. Its skin is wrinkled along the
// flanks, and its head scratched by the squid it eats.
// The eye may pass one six metres off that is fifteen long, and then sees its head from before and its tail from
// behind at one time: so each part has its own view of the eye (viewAt).
import {lerp, smooth, times, mix3} from '../world/world.js';
import {begin, column, core, fill, hash, lightOf, makeTube, mark, onTube, spot, strip, tint} from './tubes.js';

const PI = Math.PI,
  /* the measure of tubes.js is the height of an animal of the land; here it is this share of the length */
  UNIT = 0.45,
  along = u => (0.5 - u) / UNIT,
  /* [how far from the snout, how high its middle is, half its height, half its breadth], in shares of the length; from
     the tail to the snout, so that a ring begins at the back */
  tubeOf = knots => makeTube(knots.map(([u, up, high, broad]) => [along(u), up / UNIT, high / UNIT, broad / UNIT])),
  TRUNK = tubeOf([
    [0.95, 0.012, 0.015, 0.011], [0.86, 0.008, 0.032, 0.02], [0.75, 0.004, 0.056, 0.038], [0.63, 0, 0.082, 0.062],
    [0.5, -0.003, 0.101, 0.085], [0.38, -0.003, 0.107, 0.092], [0.27, 0, 0.102, 0.088], [0.16, 0.004, 0.099, 0.082],
    [0.07, 0.006, 0.096, 0.076], [0.022, 0.008, 0.088, 0.064], [0, 0.01, 0.066, 0.044]
  ]),
  JAW = tubeOf([
    [0.31, -0.08, 0.02, 0.026], [0.22, -0.097, 0.016, 0.02], [0.13, -0.101, 0.012, 0.015], [0.07, -0.098, 0.008, 0.01]
  ]),
  /* where on the trunk a place lies that is so far from the snout */
  KNOTS = [0.95, 0.86, 0.75, 0.63, 0.5, 0.38, 0.27, 0.16, 0.07, 0.022, 0],
  knotAt = u => {
    let i = 0;
    while (i < KNOTS.length - 2 && KNOTS[i + 1] > u) i++;
    return i + (KNOTS[i] - u) / (KNOTS[i] - KNOTS[i + 1]);
  },
  /* the rows of strips from the tail forward: [begins, middle, ends (knots), how far it lies over the others, where the
     eye is asked for]. They are leaves, thin at both ends, and weave into each other: one with a blunt end stood on the
     flank as a plate */
  ROWS = [
    [4.6, 2.6, 0.25, 0.006, 0.76], [6.2, 4.2, 1.6, 0.008, 0.55], [7.8, 5.6, 3.2, 0.01, 0.38],
    [8.3, 6.8, 4.6, 0.012, 0.24], [8.75, 7.8, 5.9, 0.014, 0.12]
  ],
  ROUND = 9;

/* one whale. hand: how a stroke is laid on its spine; viewAt(u): the eye and the sun as the animal has them there;
   shade: a colour in its light; colours: skin, belly, lip and wet (the sky in a wet back, or nothing) */
export function spermWhale(animal, size, hand, viewAt, detail, shade, colours) {
  const {skin, belly, lip, wet} = colours,
    {bodyDetail, midDetail, fineDetail} = detail,
    seed = animal.seed,
    measure = size * UNIT;
  let view = null;
  const look = u => {
    view = viewAt(u);
    begin(animal, measure, hand, view, detail, shade);
  };
  /* a stroke by places given as [from the snout, up, to the right] in shares of the length */
  const line = (own, a, b, c, width, c1, c2, shape, dry, lift, share) => {
    if (share <= 0) return;
    hand.ink(own);
    mark(
      along(a[0]), a[1] / UNIT, a[2] / UNIT, along(b[0]), b[1] / UNIT, b[2] / UNIT, along(c[0]), c[1] / UNIT,
      c[2] / UNIT, width / UNIT, c1, c2, shape, dry, lift, share
    );
  };
  /* a place on its skin, that far from the snout and that far round (0 the back, PI the belly) */
  const place = (u, round) => {
    onTube(TRUNK, knotAt(u), round, 0);
    return [0.5 - spot[0] * UNIT, spot[1] * UNIT, spot[2] * UNIT];
  };
  const seenAt = round => smooth(0.1, 0.5, Math.cos(round) * view.over + Math.sin(round) * view.beside);

  /* WHAT LIES UNDER THE SKIN, so that no crack in it shows the water behind */
  tint(skin);
  /* (the hind one tapers, as the tail does) */
  look(0.72);
  line(
    100, [0.5, -0.002, 0], [0.73, 0.004, 0], [0.935, 0.012, 0], 0.155, shade(skin, 0.95), shade(skin, 0.92), 1, 0,
    -0.02, bodyDetail
  );
  look(0.42);
  core(TRUNK, 6.8, 5.2, 3.8, 1.02, 101, 0.95);
  for (let k = 0; k < 4; k++) {
    const u = [0.5, 0.37, 0.24, 0.085][k];
    look(u);
    fill(along(u), k === 3 ? 0.01 : 0, (k === 3 ? 0.045 : 0.09) / UNIT, 0.078 / UNIT, 0.066 / UNIT, 103 + k, 0.94);
  }
  /* THE HEAD, a box: five strokes beside each other from the face backward, over what of it the eye sees. A flat
     stroke is round where it is set down, so the face is blunt and its corners are not sharp */
  look(0.1);
  const toward = Math.atan2(view.beside / 0.082, view.over / 0.098),
    turnedTo = Math.sqrt(Math.max(0, 1 - view.ahead * view.ahead)),
    boxed = bodyDetail * smooth(0.2, 0.36, turnedTo) * smooth(-0.95, -0.9, view.ahead);
  for (let k = 0; k < 5; k++) {
    const s = [-1, 1, -0.5, 0.5, 0][k],
      part = (u, share) => {
        const edge = place(u, toward + (s < 0 ? -PI / 2 : PI / 2));
        return [u, 0.006 + (edge[1] - 0.006) * share, edge[2] * share];
      },
      half = Math.hypot(0.098 * view.beside, 0.082 * view.over) / turnedTo,
      tone = Math.pow(lightOf(0, Math.cos(toward + s * 0.9), Math.sin(toward + s * 0.9)), 0.75);
    line(
      120 + k, part(0.022 + 0.008 * s * s, Math.abs(s) * 0.68), part(0.16, Math.abs(s) * 0.7),
      part(0.36, Math.abs(s) * 0.62),
      half * 0.68, shade(skin, tone), shade(skin, tone * 0.97), 0, 0, -0.004 - 0.002 * Math.abs(s), boxed
    );
  }
  /* and one down the face, which makes one edge of their five ends */
  const faceTone = Math.pow(lightOf(0, Math.cos(toward), Math.sin(toward)), 0.75);
  line(
    125, place(0.036, toward - 1.35), place(0.029, toward), place(0.036, toward + 1.35), 0.064 * turnedTo,
    shade(skin, faceTone * 1.02), shade(skin, faceTone * 0.98), 2, 0, 0.012,
    boxed * smooth(0.25, 0.5, turnedTo)
  );

  /* THE SKIN */
  for (let m = 0; m < ROWS.length; m++) {
    const [from, middle, to, over, u] = ROWS[m],
      step = (2 * PI) / ROUND;
    look(u);
    /* for an eye before it or behind it what lies along it is a sliver on its edge: there rounds across stand for it */
    const share = bodyDetail * (1 - smooth(wet ? 0.88 : 0.945, wet ? 0.96 : 0.98, Math.abs(view.ahead)));
    for (let r = 0; r < ROUND; r++) {
      const uneven = (hash(seed, m * 17 + r) - 0.5) * 0.4,
        first = (r - 0.5 + 0.5 * (m & 1)) * step,
        turned = Math.cos(first + step * 0.5),
        coat = mix3(skin, belly, (m ? 0.8 : 0.2) * smooth(-0.2, -0.95, turned)),
        /* the light goes softly round so large a body: a strip is not much darker than the one beside it */
        soft = Math.pow(lightOf(0, turned, Math.sin(first + step * 0.5)), -0.25);
      tint(wet ? mix3(coat, wet, (m ? 0.16 : 0.07) * smooth(0.1, 0.9, turned)) : coat);
      strip(
        TRUNK, from + uneven * 0.5, middle, to + (m ? uneven : 0), first, first + step, 10 + m * ROUND + r, soft, over,
        share, 1.75, 0, 2
      );
    }
  }
  tint(skin);
  /* the tail stock: two solid strokes, the lit half and the shaded one, over the points of the strips; they end within
     the flukes. Less of the sky is in it than in the broad back */
  look(0.84);
  const hide = wet ? mix3(skin, wet, 0.05) : skin;
  for (let k = 0; k < 2; k++) {
    const up = k ? 1 : -1,
      tone = Math.pow(lightOf(0, k ? 0.55 : -0.3, view.beside < 0 ? -0.8 : 0.8), 0.75);
    line(
      56 + k, [0.64, up * 0.03, 0], [0.82, 0.007 + up * 0.016, 0], [0.948, 0.012, 0],
      lerp(0.054, 0.046, view.over * view.over) * (1 - 0.4 * smooth(0.8, 1, Math.abs(view.ahead))),
      shade(hide, tone), shade(hide, tone * 0.97), 2, 0, 0.011, bodyDetail
    );
  }
  /* THE FLUKES: two broad triangles that grow out of the stock, nearly straight behind, a notch between them. They lie
     flat, so a stroke of theirs is as broad as the eye has it from there, and from the side no more than their edge */
  look(0.93);
  const flat = (own, a, b, c, width, tone, shape, lift, share, begins = 1) => {
    const run = [along(c[0]) - along(a[0]), (c[2] - a[2]) / UNIT],
      long = Math.hypot(run[0], run[1]),
      toEye = (run[0] * view.ahead + run[1] * view.beside) / long,
      seen = Math.min(1, Math.abs(view.over) / Math.sqrt(Math.max(0.02, 1 - toEye * toEye))),
      colour = shade(hide, tone);
    line(
      own, a, b, c, Math.max(width * seen, Math.min(width, 0.011)), times(colour, begins), times(colour, 0.95), shape,
      0.1, lift, share
    );
  };
  const above = view.over >= 0,
    flukeTone = Math.pow(lightOf(0, above ? 0.9 : -0.35, 0), 0.75) * (above ? 1.15 : 1);
  for (let k = 0; k < 2; k++) {
    const s = k ? 1 : -1;
    /* the root, as long as the flukes are deep, so that they have no waist; the mass; its two edges, the hind one
       nearly straight; each ends at a place of its own, or their ends together were a knob on the tip */
    flat(140 + k, [0.862, 0.012, s * 0.004], [0.92, 0.012, s * 0.026], [0.972, 0.012, s * 0.04], 0.062, flukeTone, 2,
      0.012, bodyDetail);
    flat(142 + k, [0.915, 0.012, s * 0.008], [0.945, 0.012, s * 0.062], [0.978, 0.01, s * 0.128], 0.082, flukeTone, 1,
      0.013, bodyDetail);
    flat(144 + k, [0.944, 0.012, s * 0.014], [0.965, 0.012, s * 0.06], [0.984, 0.01, s * 0.139], 0.038,
      flukeTone * 0.97, 2, 0.014, bodyDetail);
    flat(146 + k, [0.86, 0.012, s * 0.008], [0.925, 0.012, s * 0.068], [0.981, 0.01, s * 0.136], 0.04,
      flukeTone * 1.05, 2, 0.015, bodyDetail);
  }
  /* what pulls them runs out over them from the stock, on the side of it that is seen, and covers where the skin ends;
     for an eye beside it these would lie over the back as ropes */
  const skinAt = u => place(u, above ? 0 : PI)[1] + (above ? 0.003 : -0.003),
    pulling = bodyDetail * smooth(0.2, 0.5, Math.abs(view.over));
  for (let k = 0; k < 3; k++) {
    const s = [-1, 1, 0][k];
    flat(148 + k, [0.76, skinAt(0.76), s * 0.014], [0.87, skinAt(0.87), s * 0.012],
      [s ? 0.957 : 0.945, above ? 0.015 : 0.009, s * 0.045], s ? 0.034 : 0.044, flukeTone * (s ? 0.97 : 1), 2, 0.018,
      pulling, above ? 1.22 : 1);
  }
  /* FOR AN EYE BEFORE IT OR BEHIND IT: rounds as high and as broad as it is there, so close that no eye sees between
     them, and on the foremost a few strokes from its brow down */
  const round = (u, own, tone, lift) => {
    look(u);
    /* a round seen aslant is as much narrower: so the face stands where it is from every side */
    const ahead = Math.abs(view.ahead),
      share = bodyDetail * smooth(0.2, 0.34, ahead);
    if (share <= 0) return;
    /* its rim is soft: what shows of it is a good eighth smaller than what is laid. Seen along the body it is
       larger, toward the narrow tail most, or the strips of the skin stand round it as a ghost while they fade */
    const top = place(u, 0),
      bottom = place(u, PI),
      middle = (top[1] + bottom[1]) / 2,
      along = smooth(0.8, 0.93, ahead),
      more = 1.13 + along * (0.15 * smooth(0.05, 0.12, u) + 0.13 * smooth(0.4, 0.72, u)),
      tall = (top[1] - middle) * more,
      wide = 2 * place(u, PI / 2)[2] * more * ahead;
    line(
      own, [u, middle + tall, 0], [u, middle, 0], [u, middle - tall, 0], wide, shade(skin, tone * lightOf(0, 0.55, 0)),
      shade(skin, tone * lightOf(0, -0.25, 0)), 3, 0, lift, share
    );
  };
  for (let k = 0; k < 10; k++) round(0.042 + 0.0875 * k, 126 + k, 0.97, 0.012);
  look(0.04);
  const headOn = midDetail * smooth(0.82, 0.95, view.ahead);
  for (let k = 0; k < 4; k++) {
    const s = [-0.8, 0.75, -0.3, 0.33][k],
      top = place(0.045, s * 0.8),
      bottom = place(0.045, PI - s * 0.8),
      tone = 0.99 + 0.08 * (hash(seed, 700 + k) - 0.5);
    line(
      61 + k, [0.03, top[1] * 0.8, top[2] * 0.95], [0.012, 0.008, s * 0.05], [0.03, bottom[1] * 0.75, bottom[2] * 0.95],
      0.03, shade(skin, tone * lightOf(0, 0.55, 0)), shade(skin, tone * lightOf(0, -0.1, 0)), 2, 0.5, 0.026,
      headOn * 0.8
    );
  }

  /* THE JAW, under the head, and its pale lip */
  look(0.18);
  const near = view.beside < 0 ? -1 : 1,
    fromSide = smooth(0.12, 0.45, Math.abs(view.beside));
  tint(mix3(skin, belly, 0.9));
  column(JAW, 0, 1.6, 3, 66, 1.05, 0.016, bodyDetail, 1.3, 0);
  const lipColour = shade(lip, 0.95);
  line(
    70, [0.072, -0.0925, near * 0.012], [0.17, -0.0895, near * 0.022], [0.275, -0.07, near * 0.05], 0.0085, lipColour,
    shade(mix3(lip, skin, 0.6), 0.9), 2, 0.3, 0.12, midDetail * fromSide
  );

  /* THE FLIPPERS: short broad paddles */
  look(0.36);
  for (let k = 0; k < 2; k++) {
    const s = k ? near : -near,
      colour = shade(skin, lightOf(0, 0.3, s) * 0.9);
    line(
      72 + k, [0.325, -0.05, s * 0.066], [0.365, -0.088, s * 0.108], [0.412, -0.118, s * 0.128], 0.044, colour,
      times(colour, 0.9), 2, 0.12, 0, bodyDetail
    );
  }

  /* THE HUMP, and the ridge that runs on from it in waves, each lower than the one before */
  look(0.68);
  const crest = u => place(u, 0)[1],
    backColour = shade(wet ? mix3(skin, wet, 0.1) : skin, lightOf(0, 0.8, 0) * 0.94),
    rootColour = shade(skin, lightOf(0, 0.4, 0) * 0.96);
  line(
    74, [0.575, crest(0.575) - 0.014, 0], [0.655, crest(0.655) + 0.006, 0], [0.725, crest(0.725) - 0.012, 0], 0.036,
    rootColour, backColour, 2, 0.1, 0.002, bodyDetail
  );
  for (let k = 0; k < 5; k++) {
    const u = 0.725 + k * 0.035,
      high = lerp(0.0035, 0.001, k / 4);
    line(
      75 + k, [u - 0.03, crest(u - 0.03) - 0.007, 0], [u, crest(u) + high, 0], [u + 0.026, crest(u + 0.026) - 0.007, 0],
      0.0165, rootColour, backColour, 2, 0.1, 0.0015, midDetail
    );
  }

  /* THE EYE, low, just over the corner of the mouth, in a fold */
  if (fineDetail > 0) {
    look(0.27);
    const round = near > 0 ? 2.05 : 2 * PI - 2.05,
      share = fineDetail * smooth(0.25, 0.55, Math.abs(view.beside)),
      dark = shade(skin, 0.3),
      fold = shade(skin, 0.62);
    line(
      82, place(0.258, round - near * 0.1), place(0.272, round - near * 0.16), place(0.29, round - near * 0.06), 0.005,
      fold, fold, 2, 0.3, 0.02, share
    );
    line(83, place(0.2685, round), place(0.272, round), place(0.2755, round), 0.0075, dark, dark, 3, 0.1, 0.022, share);
    /* THE WRINKLES of its skin, along the flank behind the head, a dark one and beside it a light edge */
    look(0.52);
    for (let k = 0; k < 12; k++) {
      const u = lerp(0.36, 0.62, hash(seed, 500 + k)),
        long = lerp(0.07, 0.13, hash(seed, 520 + k)),
        r = lerp(0.45, 2.3, (k + 0.6 * hash(seed, 540 + k)) / 12),
        turn = near > 0 ? r : 2 * PI - r,
        wave = (hash(seed, 560 + k) - 0.5) * 0.14,
        colour = shade(skin, lightOf(0, Math.cos(r), near * Math.sin(r)) * (k % 3 ? 0.78 : 1.26));
      line(
        90 + k, place(u - long, turn), place(u, turn + wave), place(u + long, turn), 0.0062, colour, colour, 2, 0.4,
        0.019, fineDetail * seenAt(turn) * 0.8
      );
    }
    /* and the SCRATCHES on its head, pale and thin */
    look(0.14);
    for (let k = 0; k < 6; k++) {
      const u = lerp(0.07, 0.24, hash(seed, 600 + k)),
        r = lerp(0.8, 2.1, hash(seed, 620 + k)),
        turn = near > 0 ? r : 2 * PI - r,
        long = lerp(0.015, 0.04, hash(seed, 640 + k)),
        lean = (hash(seed, 660 + k) - 0.5) * 0.7,
        colour = shade(mix3(skin, lip, 0.42), lightOf(0, Math.cos(r), near * Math.sin(r)));
      line(
        110 + k, place(u - long, turn - lean), place(u, turn + 0.05), place(u + long, turn + lean), 0.0026, colour,
        colour, 1, 0.5, 0.02, fineDetail * seenAt(turn) * 0.75
      );
    }
  }
}
