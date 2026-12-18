// The one take: [t, target (Vector3 | subject), dist, az, el, fov, target offset?, {ease}?] and impact shakes [t, amp, decay].
// az 0 = camera on the +z side looking toward −z (cards read upright); el in radians; fov is vertical (portrait frame).
import { T } from './film.js';
import { VO, DUR } from './vo.js';
const R = { ease: 1 }, F = 50;
export const KEYS = [
  // 1 hook: macro on the stamp, then slide to the empty slot
  [0.0, 'stamp', .42, .3, .78, F],
  [T.stamp + .35, 'stamp', .44, .26, .8, F, null, R],
  [T.slotQ + .2, 'pair', 1.26, .05, .95, F],
  [T.recIn, 'pair', 1.24, .03, .98, F, null, R],
  // 2 rise to read both certificates
  [T.recSeat + .5, 'pair', 1.22, 0, 1.15, F],
  [T.schemes - 1.1, 'pair', 1.18, .02, 1.17, F, null, R],
  // 3 benefits: a whip per keyword, banking into the turn
  [T.schemes - .5, 'schemes', .64, .4, .72, F],
  [T.funding - .45, 'schemes', .62, .3, .74, F, null, R],
  [T.funding - .05, 'fund', .44, -.35, .62, F],
  [T.patent - .45, 'fund', .44, -.28, .64, F, null, R],
  [T.patent - .05, 'pat', .46, .3, .74, F],
  [T.procure - .45, 'pat', .46, .24, .76, F, null, R],
  [T.procure - .05, 'ten', .62, -.35, .74, F],
  [T.meter - .2, 'ten', .62, -.28, .76, F, null, R],
  // 4 the ceiling lifts: low on the meter, crane up with the bar
  [T.meter + .45, 'meterLow', .78, .05, .14, F],
  [T.lift[0], 'meterLow', .74, .02, .16, F],
  [T.hit, 'bar', .62, -.02, .18, F],
  [T.innov - 1.6, 'bar', .64, -.04, .2, F, null, R],
  // 5 eligibility: crane over the meter, then pan across the three objects; rise to read the checklist
  [T.innov - 1.0, 'meterTop', .56, .15, 1.25, F],
  [T.innov - .15, 'bulbP', .6, .3, 1.25, F],
  [T.improv - .25, 'gearP', .58, .1, 1.22, F],
  [T.scal - .25, 'stairP', .6, -.2, 1.2, F],
  [T.scal + .5, 'stairP', .6, -.25, 1.2, F, null, R],
  [T.elig - .2, 'check', .86, 0, 1.36, F],
  [T.dimIn + .3, 'check', .84, .02, 1.38, F, null, R],
  // 6 the turn: slow push on the cabinet in the lamp pool
  [T.dimIn + 1.2, 'cab', .72, .22, .38, F],
  [T.tags + .6, 'cab', .56, .12, .36, F],
  [T.eg - .3, 'cab', .54, .1, .38, F, null, R],
  // 7 Elbow Grease: settle over the card and the three steps
  [T.eg + .5, 'eg', 1.02, -.1, 1.3, F],
  [T.step3 + .6, 'eg', .98, -.02, 1.33, F],
  [T.wide - .1, 'eg', .98, 0, 1.33, F, null, R],
  // 8 the curtain call: crane up and back over the whole desk
  [T.wide + 1.6, 'wide', 3.8, 0, 1.06, F],
  [T.phone, 'wide', 3.75, .02, 1.08, F, null, R],
  // the comment, then the end card lands
  [T.phone + 1.0, 'phone', .56, -.08, 1.12, F],
  [T.endDrop - .1, 'phone', .54, -.06, 1.15, F, null, R],
  [T.endDrop + .55, 'end', 1.34, 0, 1.53, F],
  [DUR, 'end', 1.3, 0, 1.54, F],
];
export const SHAKES = [[T.stamp, .004, 9], [T.hit, .003, 8], [T.endDrop + .3, .003, 9]];
