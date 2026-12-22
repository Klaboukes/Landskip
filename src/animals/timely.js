// IN GOOD TIME. A flock that rises (rising.js, flamingos.js) and a line that passes over (skeins.js) are laid out with
// the world, minutes ahead, for the sky the world opens with. In a day that passes (step 59) it may be night by then,
// or misty, or a storm: then that one does not begin. Asked is the sky at the moment it would begin and at the moment
// it is well under way, and both are known beforehand, for the day is the seed's: so nothing breaks off halfway, and
// the eye does not wait for what will not come (due in main.js). Where no day passes, everything begins as laid out.
import {day, dayAhead, whenAt} from '../paint/paint.js';

let known = new Map(),
  knownFor = null;
/* is it light at both moments (seconds since the world opened), and the weather at both none of these */
export function inTime(from, to, unfit) {
  if (!day) return true;
  if (knownFor !== day || known.size > 400) {
    known = new Map();
    knownFor = day;
  }
  const key = Math.round((from + dayAhead) * 10) + '|' + Math.round((to - from) * 10) + '|' + unfit;
  if (!known.has(key))
    known.set(
      key,
      [from, to].every(time => {
        const {hour, weather} = whenAt(time);
        return hour !== 'night' && !unfit.includes(weather);
      })
    );
  return known.get(key);
}
