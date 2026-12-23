// THE COLOURS OF THE WORLD TO COME, for what is laid on the screen while it is made (wait.js): its sky at the top, the
// foot of that sky in the middle, its land or its sea below. They are found from the number alone, before anything is
// made (lightOf in world.js), out of the same palettes the world is painted with; but paler, as a thin first coat of paint.
import {lightOf, clamp, lerp, mix3, times} from '../world/world.js';
import {lookOf} from './paint.js';

const SNOW = [0.8, 0.84, 0.92],
  BY_THE_SEA = {island: 0.75, archipelago: 0.8, bay: 0.55, coast: 0.45, delta: 0.35, lakes: 0.35},
  WHITE = [1, 1, 1],
  luma = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b,
  /* as the screen shows a colour of the picture */
  seen = colour => colour.map(part => Math.pow(clamp(part / (part + 0.16), 0, 1), 1 / 1.7)),
  /* closer to grey (under 1) or further from it */
  strong = (colour, amount) => colour.map(part => clamp(lerp(luma(colour), part, amount), 0, 1));

/* {ground: [top, middle, foot], light: how light it is where the name stands,
   dark: is the name to be pale there?}: colours of the screen, 0 to 1 */
export function coloursOf(seed, options) {
  const world = lightOf(seed, options),
    look = lookOf(world),
    [away, sunward, high, highSunward, top] = look.sky,
    land = mix3(world.ground.grassA, world.ground.grassB, 0.5),
    lit = land.map((part, i) => mix3(land, SNOW, world.snow > 0 ? 0.85 : 0)[i] * (look.sun[i] * 0.55 + look.amb[i]));
  const night = world.sky.kind === 'night',
    sea = mix3(high, times(look.water, 3), 0.45),
    bySea = world.snow > 0 ? 0.3 : BY_THE_SEA[world.layout] || 0,
    colours = world.under
      ? [mix3(highSunward, top, 0.3), mix3(away, sunward, 0.5), mix3(high, away, 0.35)]
      : [mix3(high, top, 0.25), mix3(away, sunward, night ? 0.3 : 0.5), mix3(lit, sea, bySea)];
  const ground = colours.map(colour => {
    const shown = seen(colour);
    /* by day a pale coat; a night stays dark, or it would be a flash between two nights */
    return night ? strong(times(shown, 0.86), 0.9) : strong(mix3(shown, WHITE, 0.14), 1.3);
  });
  const light = luma(mix3(ground[1], ground[2], 0.6));
  return {ground, light, dark: night || light < 0.5};
}
