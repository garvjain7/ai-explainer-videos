// The timeline: camera, Nib's acts (every floor measured from the same layout the UI is drawn from), cursor, props, captions, chapters, sound events.
import { clamp, lerp, seg, eo, eio, ei, bounce, hash, step, P } from './kit.js';
import { WIN, F } from './ui.js';
import { packetX } from './ui2.js';
export const DUR = 51.5;
const V = (id) => id;

// ---------------- camera: keys {t, x, y, z, e}, e = ease of the segment arriving at this key; whip = motion blur ----------------
const sw = x => { const c = x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; return c; };
const soft = x => x * x * (3 - 2 * x);
const out5 = x => 1 - Math.pow(1 - x, 4);
export const CAM = [
  { t: 0.0, x: 540, y: 880, z: 1.22 },
  { t: 1.75, x: 540, y: 900, z: 1.28, e: soft },
  { t: 2.45, x: 540, y: 1600, z: 1.24, e: sw },
  { t: 3.25, big: 1, x: 640, y: 1780, z: 1.5, e: sw },
  { t: 3.9, x: 640, y: 1800, z: 1.42, e: soft },
  { t: 4.7, x: 600, y: 2420, z: 1.2, e: sw, whip: 1 },
  { t: 5.45, x: 540, y: 2820, z: 1.3, e: sw },
  { t: 6.5, x: 540, y: 2900, z: 1.3, e: soft },
  { t: 6.95, big: 1, x: 580, y: 2720, z: 1.32, e: sw },
  { t: 8.1, big: 1, x: 600, y: 2620, z: 1.25, e: sw },
  { t: 9.9, big: 1, x: 600, y: 2660, z: 1.38, e: soft },
  { t: 12.2, x: 650, y: 2620, z: 1.3, e: soft },
  { t: 13.35, x: 1480, y: 2780, z: 1.25, e: sw, whip: 1 },
  { t: 15.4, x: 1640, y: 2790, z: 1.22, e: soft },
  { t: 16.0, x: 1620, y: 2900, z: 1.3, e: sw },
  { t: 17.4, x: 1820, y: 2910, z: 1.3, e: soft },
  { t: 18.3, x: 1720, y: 3480, z: 1.18, e: sw },
  { t: 18.75, x: 1720, y: 3480, z: 1.2, e: soft },
  { t: 19.45, big: 1, x: 1720, y: 3250, z: 1.55, e: sw },
  { t: 20.75, big: 1, x: 1720, y: 3260, z: 1.5, e: soft },
  { t: 21.4, x: 1720, y: 3400, z: 1.3, e: soft },
  { t: 21.58, x: 1720, y: 3400, z: 1.3, e: soft },
  { t: 21.62, x: 540, y: 2780, z: 1.1, e: soft },   // hard cut hidden under the full pixel wipe
  { t: 22.9, x: 540, y: 2620, z: 1.2, e: soft },
  { t: 24.9, x: 540, y: 2640, z: 1.2, e: soft },
  { t: 26.4, x: 540, y: 2760, z: 1.3, e: sw },
  { t: 27.6, x: 580, y: 2900, z: 1.25, e: soft },
  { t: 28.15, x: 600, y: 3180, z: 1.2, e: sw },
  { t: 29.35, x: 600, y: 3900, z: 1.25, e: sw },
  { t: 30.6, x: 570, y: 4300, z: 1.25, e: soft },
  { t: 32.6, x: 540, y: 4480, z: 1.3, e: sw },
  { t: 34.4, x: 540, y: 4800, z: 1.4, e: sw },
  { t: 35.9, x: 540, y: 4880, z: 1.3, e: soft },
  { t: 36.8, x: 540, y: 5800, z: 1.3, e: sw },
  { t: 37.75, x: 540, y: 6000, z: 1.38, e: sw },
  { t: 38.95, x: 540, y: 6150, z: 1.38, e: soft },
  { t: 39.15, x: 540, y: 6300, z: 1.38, e: sw },
  { t: 40.1, x: 540, y: 6380, z: 1.38, e: soft },
  { t: 40.4, x: 540, y: 6600, z: 1.38, e: sw },
  { t: 41.4, x: 540, y: 6650, z: 1.38, e: soft },
  { t: 41.8, x: 540, y: 6950, z: 1.38, e: sw },
  { t: 42.7, x: 540, y: 6960, z: 1.38, e: soft },
  { t: 43.6, low: 1, x: 540, y: 6390, z: .86, e: sw },
  { t: 46.4, low: 1, x: 540, y: 6400, z: .96, e: soft },
  { t: 51.5, low: 1, x: 540, y: 6400, z: .96, e: soft },
];
export function camAt(t, shutter = 0) {
  t = clamp(t - shutter, 0, DUR); let i = 0; while (i < CAM.length - 1 && t >= CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)]; if (a === b) return { ...a, z: a.low ? a.z : Math.max(1, Math.min(a.big ? 9 : 1.1, a.z * .94)) };
  const k = (b.e || soft)(clamp((t - a.t) / (b.t - a.t)));
  const dr = Math.sin(t * .9) * 5;
  const zl = lerp(a.big ? 9 : 1.1, b.big ? 9 : 1.1, k); return { x: lerp(a.x, b.x, k) + dr, y: lerp(a.y, b.y, k) + dr * .6, z: Math.max((a.low || b.low) ? .75 : 1, Math.min(zl, lerp(a.z, b.z, k) * (a.low && b.low ? 1 : .94))) };
}
export const whipAt = t => { let s = 0; for (let i = 1; i < CAM.length; i++) if (CAM[i].whip && t > CAM[i - 1].t && t < CAM[i].t) s = 1; return s; };
// blur amount from the camera's own speed (only on fast moves)
export function camSpeed(t) { const a = camAt(t - .02), b = camAt(t + .02); return Math.hypot((b.x - a.x) * b.z, (b.y - a.y) * b.z, (b.z - a.z) * 160) / .04; }

// ---------------- Nib's acts ----------------
const acts = [];
const idle = (t0, t1, at, o = {}) => acts.push({ k: 'idle', t0, t1, at, ...o });
const walk = (t0, t1, a, b, o = {}) => acts.push({ k: 'walk', t0, t1, a, b, ...o });
const jump = (t0, t1, a, b, h, o = {}) => acts.push({ k: 'jump', t0, t1, a, b, h, ...o });
const f = (p, dx = 0, dy = 0) => [p[0] + dx, p[1] + dy];

// S1: working on the prototype, then the plan
idle(0, 1.85, F.casing(790), { look: [[0, 'd'], [1.0, 'l'], [1.5, 'd']], arms: [[0, 'wave']], mouth: [[0, 'flat']], flip: false, work: 1 });
jump(1.85, 2.3, F.casing(790), F.planRow(0, 740), 120, { eyes: [[0, 'neutral']], arms: [[0, 'down'], [1.95, 'up']] });
idle(2.3, 2.5, F.planRow(0, 740), { look: [[0, 'd']] });
jump(2.5, 2.72, F.planRow(0, 740), F.planRow(1, 740), 40);
jump(2.72, 2.95, F.planRow(1, 740), F.planRow(2, 740), 40);
jump(2.95, 3.1, F.planRow(2, 740), F.planRow(3, 740), 40);
jump(3.1, 3.4, F.planRow(3, 740), F.planBtn(), 150, { arms: [[0, 'up']], eyes: [[0, 'wide']] });
idle(3.4, 3.95, F.planBtn(), { eyes: [[0, 'happy']], arms: [[0, 'up']], mouth: [[0, 'smile']], blush: 1, land: 3.4 });
// S2: the gap
jump(3.95, 4.62, F.planBtn(), F.roadPrev(700), 70, { eyes: [[0, 'worried']], arms: [[0, 'down']], mouth: [[0, 'wavy']] });
idle(4.62, 4.78, F.roadPrev(700), { eyes: [[0, 'neutral']], look: [[0, 'd']], mouth: [[0, 'flat']] });
jump(4.78, 5.12, F.roadPrev(700), F.roadBar(840), 50, { eyes: [[0, 'neutral']] });
jump(5.2, 5.55, F.roadBar(840), F.roadRow(1, 780), 40);
idle(5.55, 6.4, F.roadRow(1, 780), { eyes: [[0, 'worried']], arms: [[0, 'out'], [6.0, 'down']], look: [[0, 'r'], [5.9, 'd']], mouth: [[0, 'wavy']], flip: false });
jump(6.4, 6.9, F.roadRow(1, 780), F.roadBar(640), 330, { eyes: [[0, 'wide']], arms: [[0, 'up']] });
idle(6.9, 7.74, F.roadBar(640), { eyes: [[0, 'worried']], arms: [[0, 'out']], look: [[0, 'd'], [7.3, 'u']], mouth: [[0, 'wavy']], land: 6.9 });
// S3: the seed
walk(7.74, 8.1, F.roadBar(640), F.roadBar(310), { eyes: [[0, 'wide']], look: [[0, 'u']], arms: [[0, 'up']], mouth: [[0, 'open']], flip: true });
idle(8.1, 8.28, F.roadBar(310), { eyes: [[0, 'wide']], look: [[0, 'u']], arms: [[0, 'up']], mouth: [[0, 'open']], flip: false });
jump(8.28, 8.72, F.roadBar(310), f(F.roadBar(430), 0, -200), 150, { eyes: [[0, 'wide']], arms: [[0, 'up']] });
idle(8.72, 9.35, f(F.roadBar(430), 0, -200), { eyes: [[0, 'neutral'], [9.1, 'wide']], look: [[0, 'd']], mouth: [[0, 'smile']], arms: [[0, 'down']], land: 8.72 });
walk(9.35, 9.72, f(F.roadBar(430), 0, -200), f(F.roadBar(330), 0, -200), { eyes: [[0, 'wide']], arms: [[0, 'hold']], mouth: [[0, 'open']], flip: true });
jump(9.72, 10.2, f(F.roadBar(330), 0, -200), F.roadBar(560), 120, { arms: [[0, 'hold']], eyes: [[0, 'neutral']] });
idle(10.2, 10.75, F.roadBar(560), { eyes: [[0, 'neutral'], [10.35, 'happy']], arms: [[0, 'down']], mouth: [[0, 'smile']], look: [[0, 'r']], land: 10.2 });
walk(10.75, 11.1, F.roadBar(560), F.roadBar(480), { eyes: [[0, 'happy']], mouth: [[0, 'smile']], flip: true, arms: [[0, 'up']] });
idle(11.1, 12.35, F.roadBar(480), { eyes: [[0, 'happy']], arms: [[0, 'up'], [12.0, 'wave']], mouth: [[0, 'smile']], blush: 1, flip: false });
walk(12.35, 12.95, F.roadBar(480), F.roadBar(880), { eyes: [[0, 'neutral']], look: [[0, 'r']], mouth: [[0, 'smile']] });
// S4: the scheme
jump(12.95, 13.55, F.roadBar(880), F.schemeHead(90), 260, { eyes: [[0, 'neutral']], arms: [[0, 'up']] });
walk(13.55, 15.5, F.schemeHead(90), F.schemeHead(430), { eyes: [[0, 'neutral']], look: [[0, 'd']], mouth: [[0, 'flat']] });
jump(15.5, 15.95, F.schemeHead(430), F.schemeFloor(110), 140, { eyes: [[0, 'neutral']] });
walk(16.0, 17.3, F.schemeFloor(110), F.schemeFloor(910), { eyes: [[0, 'happy'], [16.9, 'neutral']], mouth: [[0, 'smile']], look: [[0, 'r']] });
idle(17.3, 17.72, F.schemeFloor(910), { eyes: [[0, 'neutral']], look: [[0, 'd']] });
jump(17.72, 18.3, F.schemeFloor(910), F.gaugeTypical(490), 120, { eyes: [[0, 'wide']] });
idle(18.3, 19.1, F.gaugeTypical(490), { eyes: [[0, 'wide']], look: [[0, 'u']], mouth: [[0, 'open']], arms: [[0, 'down']], land: 18.3 });
jump(19.1, 19.5, F.gaugeTypical(490), F.gaugeTypical(490), 80, { eyes: [[0, 'happy']], arms: [[0, 'up']] });
idle(19.5, 21.15, F.gaugeTypical(490), { eyes: [[0, 'happy'], [20.9, 'neutral']], arms: [[0, 'up'], [20.85, 'down']], mouth: [[0, 'smile']], look: [[0, 'u']], land: 19.5 });
walk(21.15, 21.5, F.gaugeTypical(490), F.gaugeTypical(420), { eyes: [[0, 'wide']], mouth: [[0, 'smile']], flip: true });
// S5: back at the roadmap (reassembled from pixels under the wipe)
jump(21.45, 22.0, f(F.roadPrev(300), 0, -700), F.roadPrev(300), 1, { arms: [[0, 'up']], eyes: [[0, 'wide']], mouth: [[0, 'open']] });
walk(22.0, 22.8, F.roadPrev(300), F.roadPrev(520), { arms: [[0, 'wave']], eyes: [[0, 'neutral']], look: [[0, 'd']], mouth: [[0, 'smile']], work: 1 });
walk(22.8, 23.5, F.roadPrev(520), F.roadPrev(800), { arms: [[0, 'out']], eyes: [[0, 'wide'], [23.2, 'happy']], look: [[0, 'd']], mouth: [[0, 'smile']] });
walk(23.5, 24.2, F.roadPrev(800), F.roadPrev(640), { arms: [[0, 'wave']], eyes: [[0, 'neutral']], look: [[0, 'd']], mouth: [[0, 'smile']], work: 1, flip: true });
idle(24.2, 25.1, F.roadPrev(640), { arms: [[0, 'down']], eyes: [[0, 'neutral'], [24.8, 'wide']], look: [[0, 'r']], mouth: [[0, 'smile']], flip: false });
jump(25.1, 25.4, F.roadPrev(640), F.roadPrev(640), 70, { arms: [[0, 'up']], eyes: [[0, 'happy']] });
idle(25.4, 26.3, F.roadPrev(640), { arms: [[0, 'up']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], land: 25.4 });
jump(26.3, 26.85, F.roadPrev(640), F.roadBar(520), 40, { arms: [[0, 'up']], eyes: [[0, 'happy']] });
idle(26.85, 27.55, F.roadBar(520), { arms: [[0, 'up']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], blush: 1, look: [[0, 'r']], land: 26.85 });
jump(27.55, 28.2, F.roadBar(520), F.roadRow(3, 680), 60, { arms: [[0, 'up']], eyes: [[0, 'neutral']] });
idle(28.2, 28.62, F.roadRow(3, 680), { arms: [[0, 'up']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], land: 28.2 });
// S6: the proposal
jump(28.62, 29.35, F.roadRow(3, 680), F.appRow(0, 700), 80, { arms: [[0, 'hold']], eyes: [[0, 'neutral']] });
idle(29.35, 30.0, F.appRow(0, 700), { arms: [[0, 'hold']], eyes: [[0, 'neutral']], look: [[0, 'l']], mouth: [[0, 'smile']], land: 29.35 });
idle(30.0, 30.9, F.appRow(0, 700), { arms: [[0, 'up'], [30.5, 'down']], eyes: [[0, 'happy'], [30.55, 'neutral']], mouth: [[0, 'smile'], [30.5, 'flat']], look: [[0, 'r'], [30.6, 'd']] });
idle(30.9, 31.45, F.appRow(0, 700), { arms: [[0, 'out']], eyes: [[0, 'worried']], look: [[0, 'd']], mouth: [[0, 'wavy']] });
jump(31.45, 31.85, F.appRow(0, 700), F.appRow(1, 700), 60, { eyes: [[0, 'worried']] });
idle(31.85, 32.45, F.appRow(1, 700), { arms: [[0, 'out']], eyes: [[0, 'worried']], look: [[0, 'l'], [32.15, 'r']], mouth: [[0, 'wavy']] });
idle(32.45, 33.45, F.appRow(1, 700), { arms: [[0, 'wave']], eyes: [[0, 'neutral']], look: [[0, 'd']], mouth: [[0, 'smile']], work: 1 });
jump(33.45, 33.8, F.appRow(1, 700), F.appRow(2, 700), 60, { eyes: [[0, 'neutral']] });
idle(33.8, 34.45, F.appRow(2, 700), { arms: [[0, 'wave']], eyes: [[0, 'neutral']], look: [[0, 'd']], mouth: [[0, 'smile']], work: 1 });
jump(34.45, 34.85, F.appRow(2, 700), F.appRow(3, 700), 60, { eyes: [[0, 'neutral']] });
idle(34.85, 35.5, F.appRow(3, 700), { arms: [[0, 'out']], eyes: [[0, 'neutral']], look: [[0, 'l']], mouth: [[0, 'smile']] });
idle(35.5, 36.0, F.appRow(3, 700), { arms: [[0, 'up']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], blush: 1 });
// S7: Elbow Grease takes the journey with Nib
const egH = () => [WIN.eg.x + 765, WIN.eg.y + 100], egRow = r => [WIN.eg.x + 720, WIN.eg.y + 250 + 102 + 80 * r], egPanel = (i, x) => [WIN.eg.x + x, WIN.eg.y + 250 + i * 380 + 84];
export const EGF = { egH, egRow, egPanel };
jump(36.0, 36.65, F.appRow(3, 700), egH(), 50, { arms: [[0, 'up']], eyes: [[0, 'wide']] });
idle(36.65, 37.55, egH(), { arms: [[0, 'wave']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], land: 36.65 });
jump(37.55, 37.92, egH(), egRow(0), 60, { eyes: [[0, 'neutral']] });
jump(38.0, 38.2, egRow(0), egRow(1), 20, { eyes: [[0, 'neutral']], look: [[0, 'd']] });
jump(38.25, 38.45, egRow(1), egRow(2), 20, { eyes: [[0, 'neutral']], look: [[0, 'd']] });
jump(38.5, 38.78, egRow(2), egRow(0), 110, { eyes: [[0, 'happy']], arms: [[0, 'up']] });
idle(38.78, 38.98, egRow(0), { eyes: [[0, 'happy']], arms: [[0, 'up']], mouth: [[0, 'smile']], land: 38.78 });
jump(38.98, 39.3, egRow(0), egPanel(1, 660), 80, { eyes: [[0, 'neutral']] });
walk(39.3, 40.0, egPanel(1, 660), egPanel(1, 860), { arms: [[0, 'wave']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], work: 1, look: [[0, 'd']] });
idle(40.0, 40.2, egPanel(1, 860), { arms: [[0, 'up']], eyes: [[0, 'happy']], mouth: [[0, 'smile']] });
// rides the proposal as it is sent: floor = the PDF packet
const pk = t => [WIN.eg.x + packetX(t) + 112 - 30 + 39, WIN.eg.y + 250 + 2 * 380 + 84 + 98];
jump(40.2, 40.52, egPanel(1, 860), pk(40.55), 90, { eyes: [[0, 'neutral']] });
acts.push({ k: 'ride', t0: 40.52, t1: 41.38, fn: pk, arms: [[0, 'up']], eyes: [[0, 'happy']], mouth: [[0, 'open']], look: [[0, 'r']] });
jump(41.38, 41.62, pk(41.4), f(egPanel(2, 700), 0, 0), 60, { eyes: [[0, 'happy']] });
idle(41.62, 41.72, f(egPanel(2, 700), 0, 0), { eyes: [[0, 'happy']], mouth: [[0, 'smile']] });
jump(41.72, 42.0, f(egPanel(2, 700), 0, 0), egPanel(3, 760), 90, { eyes: [[0, 'neutral']] });
idle(42.0, 42.75, egPanel(3, 760), { arms: [[0, 'hold']], eyes: [[0, 'neutral'], [42.4, 'happy']], mouth: [[0, 'flat'], [42.4, 'smile']], tie: 1, land: 42.0, look: [[0, 'r']] });
jump(42.75, 43.1, egPanel(3, 760), egPanel(3, 760), 90, { eyes: [[0, 'happy']], arms: [[0, 'up']], tie: 1 });
idle(43.1, 46.5, egPanel(3, 760), { arms: [[0, 'up'], [45.0, 'wave']], eyes: [[0, 'happy']], mouth: [[0, 'smile']], tie: 1, land: 43.1, blush: 1 });

const stepV = (arr, t, d) => arr ? step(arr, t, d) : d;
export function nibAt(t) {
  let a = acts.find(a => t >= a.t0 && t < a.t1) || acts[acts.length - 1];
  let x, y, pose = { eyes: 'neutral', arms: 'down', mouth: 'flat', leg: 'stand', sx: 1, sy: 1, flip: false, tip: 'l' };
  const g = (name, d) => stepV(a[name], t, d);
  pose.eyes = g('eyes', 'neutral'); pose.arms = g('arms', 'down'); pose.mouth = g('mouth', 'flat'); pose.look = g('look', '');
  pose.blush = !!a.blush; pose.tie = !!a.tie; pose.ph = Math.floor(t * 8) % 2;
  const air = a.k === 'jump';
  if (a.k === 'idle') { [x, y] = a.at; pose.flip = !!a.flip; pose.bob = Math.floor(t * 3.4) % 2; if (a.work) pose.ph = Math.floor(t * 7) % 2; }
  else if (a.k === 'ride') { [x, y] = a.fn(t); }
  else if (a.k === 'walk') { const u = clamp((t - a.t0) / (a.t1 - a.t0)), k = u * u * (3 - 2 * u) * .35 + u * .65; x = lerp(a.a[0], a.b[0], k); y = lerp(a.a[1], a.b[1], k); pose.leg = Math.floor(t * 9) % 2 ? 'a' : 'b'; pose.flip = a.b[0] < a.a[0] ? true : (a.flip ?? false); pose.sy = Math.floor(t * 9) % 2 ? 1 : .96; pose.bob = Math.floor(t * 6) % 2; }
  else if (air) {
    const cr = Math.min(.14, (a.t1 - a.t0) * .3), u = clamp((t - a.t0 - cr) / (a.t1 - a.t0 - cr));
    if (t < a.t0 + cr) { [x, y] = a.a; pose.sy = .78; pose.sx = 1.14; }
    else { const k = u < .5 ? eo(u * 2) * .5 : .5 + (1 - eo((1 - u) * 2)) * .5; const ux = u * u * (3 - 2 * u); x = lerp(a.a[0], a.b[0], ux * .8 + u * .2); y = lerp(a.a[1], a.b[1], u * u * (3 - 2 * u) * .5 + u * .5) - a.h * 4 * u * (1 - u); pose.leg = 'tuck'; pose.sy = u < .25 ? 1.14 : u > .8 ? .95 : 1.02; pose.sx = u < .25 ? .9 : 1; pose.arms = g('arms', 'up'); pose.flip = a.b[0] < a.a[0] - 4 ? true : false; }
  }
  // landing squash after any jump
  for (const j of acts) if (j.k === 'jump' && t >= j.t1 && t < j.t1 + .26) { const u = (t - j.t1) / .26, d = Math.exp(-5 * u) * Math.cos(u * 11); pose.sy = lerp(1, .8, Math.max(0, d)) * (d < 0 ? 1 - d * .08 : 1); pose.sx = 1 + (1 - pose.sy) * .7; }
  // irregular blink
  if (pose.eyes === 'neutral' && ((t * .83 + hash(Math.floor(t / 3.1)) * 3.1) % 3.1) < .11) pose.eyes = 'blink';
  return { x, y, pose };
}
export const landings = acts.filter(a => a.k === 'jump' && a.h > 0).map(a => ({ t: a.t1, x: a.b[0], y: a.b[1] }));
export const takeoffs = acts.filter(a => a.k === 'jump').map(a => ({ t: a.t0 + .14, x: a.a[0], y: a.a[1] }));

// ---------------- props attached to Nib: [name, t0, t1, dx, dy (px from feet centre), scale] ----------------
export const PROPS = [
  ['spanner', 0.05, 1.85, 66, -96, .9, 'work'], ['spark', 3.5, 3.95, 74, -200, 1], ['excl', 7.76, 8.5, 0, -250, 1], ['ques', 6.95, 7.74, 24, -250, 1], ['drop', 7.1, 7.74, 96, -150, .8],
  ['drop', 5.6, 6.35, 96, -150, .8], ['spark', 11.2, 12.4, 90, -190, 1], ['spark', 12.1, 12.7, -80, -170, .8], ['spark', 19.3, 21.0, 100, -200, 1.1], ['spark', 26.9, 27.5, -90, -190, 1],
  ['bulb', 29.0, 29.9, 0, -245, 1.2], ['drop', 31.0, 31.8, 96, -150, .8], ['ques', 31.9, 32.45, 24, -250, 1], ['spark', 35.6, 36.1, 90, -200, 1], ['spark', 38.8, 39.2, 90, -190, .9],
  ['spark', 43.6, 44.4, 100, -200, 1], ['spark', 45.0, 45.8, -100, -180, .9], ['spanner', 22.0, 22.8, 66, -96, .9, 'work'], ['spanner', 23.5, 24.2, -66, -96, .9, 'work'],
];
export const SEED_HELD = [9.55, 10.3];   // seed is carried above Nib's head, then dropped into the gap

// ---------------- cursor: [t, x, y] world waypoints; clicks [t, x, y] ----------------
const toastTL = [WIN.road.x + 380, WIN.road.y + 610 - 200 - 0];   // top-left of the toast in the world (resting)
export const TOAST_POS = toastTL;
const lockPos = [WIN.road.x + 860, WIN.road.y + 740 + 170 + 60];
export const CURSOR = {
  path: [[4.7, lockPos[0] + 260, lockPos[1] - 160], [5.4, lockPos[0], lockPos[1]], [6.15, lockPos[0] + 40, lockPos[1] + 10], [6.5, lockPos[0] + 220, lockPos[1] - 120],
    [8.6, toastTL[0] + 640, toastTL[1] - 200], [9.25, toastTL[0] + 104, toastTL[1] + 168], [9.5, toastTL[0] + 110, toastTL[1] + 170], [10.2, toastTL[0] + 500, toastTL[1] - 140]],
  show: [[4.7, 6.5], [8.6, 10.2]],
  clicks: [[5.5, lockPos[0], lockPos[1]], [9.3, toastTL[0] + 104, toastTL[1] + 168]],
};
export function cursorAt(t) {
  const p = CURSOR.path; let on = CURSOR.show.some(([a, b]) => t >= a && t <= b); if (!on) return null;
  let i = 0; while (i < p.length - 1 && t >= p[i + 1][0]) i++; const a = p[i], b = p[Math.min(i + 1, p.length - 1)]; if (a === b) return { x: a[1], y: a[2], press: 0 };
  const k = eio(clamp((t - a[0]) / (b[0] - a[0]))); const press = CURSOR.clicks.reduce((m, c) => Math.max(m, Math.max(0, 1 - Math.abs(t - c[0] - .05) / .09)), 0);
  return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), press, clickAge: CURSOR.clicks.map(c => [t - c[0], c[1], c[2]]).find(c => c[0] >= 0 && c[0] < .5) };
}

// ---------------- captions and chapters ----------------
export const CAPS = [
  [0.08, 1.94, 'Product par kaam chal raha hai,'], [1.96, 3.82, 'business plan bhi taiyaar hai…'], [3.88, 6.40, 'lekin startup ko agle level tak le jaane ke liye'], [6.68, 7.70, 'funding chahiye?'],
  [7.74, 9.36, 'Toh NIDHI Seed Support Scheme'], [9.58, 11.52, 'aapke startup ke liye ek behtareen'], [11.56, 13.02, 'opportunity ho sakti hai.'],
  [13.04, 14.86, 'Department of Science and Technology ki'], [14.92, 15.82, 'is scheme ke tahat,'], [16.18, 17.78, 'eligible innovative startups ko'], [17.86, 18.86, 'special cases mein'],
  [19.10, 20.32, '₹1 crore tak ki'], [20.38, 21.62, 'funding mil sakti hai.'],
  [21.66, 23.22, 'Product development, testing,'], [23.46, 25.48, 'technology improvement ya market launch'], [25.92, 27.02, 'funding ke saath apne'], [27.06, 28.94, 'innovation ko aage badhaiye.'],
  [29.00, 31.18, 'Lekin sirf ek achha business idea'], [31.28, 32.26, 'hona kaafi nahi.'], [32.34, 33.84, 'Ek strong funding proposal'], [34.02, 36.20, 'aur sahi presentation bhi zaroori hai.'],
  [36.26, 37.76, 'Elbow Grease Business Solutions,'], [37.88, 38.84, 'incubator selection,'], [39.14, 40.14, 'pitch deck preparation,'], [40.48, 41.50, 'application submission'], [41.64, 42.60, 'aur interview grooming'],
  [42.68, 44.48, 'tak aapki funding journey mein'], [44.52, 46.54, 'professional support provide karta hai.'],
  [46.60, 48.18, 'Apne startup ke liye NIDHI funding'], [48.24, 49.74, 'explore karna chahte hain?'], [49.78, 51.36, 'Neeche comment karein “NIDHI”.'],
];
export const CHAPTERS = [[0, 3.85, '01', 'Build'], [3.85, 7.72, '02', 'The gap'], [7.72, 13.03, '03', 'The seed'], [13.03, 21.64, '04', 'The scheme'], [21.64, 28.97, '05', 'Progress'], [28.97, 36.23, '06', 'The proposal'], [36.23, 46.57, '07', 'Support']];
export const WIPES = [{ t0: 21.3, t1: 22.0, cut: 21.62, col: '#F5B800' }, { t0: 46.45, t1: 47.2, cut: 46.8, col: '#0E1B47' }];
export const SPOT = [19.0, 19.2, 20.75, 21.2];     // vignette freeze on the ₹1 crore number: in, full, hold-end, out

// ---------------- sound events (consumed by foley.py) ----------------
export function buildEV() {
  const ev = [], add = (t, type, o = {}) => ev.push({ t, type, ...o });
  for (const l of landings) add(l.t, 'land', { s: .6 }); for (const o of takeoffs) add(o.t, 'jump');
  for (let t = .3; t < 1.8; t += .31) add(t, 'tick', { i: Math.round(t * 3) % 4 });
  [2.3, 2.58, 2.84, 3.0].forEach((t, i) => add(t, 'check', { i }));
  add(3.34, 'stamp'); add(4.55, 'whoosh', { d: .6 }); add(5.55, 'bonk'); add(5.55, 'click'); add(6.55, 'whoosh', { d: .35 }); add(3.9, 'thud2');
  add(7.76, 'drop'); add(8.12, 'toast'); add(9.3, 'click'); add(9.35, 'seedpop'); add(10.3, 'plant'); [10.6, 11.0, 11.4, 11.8].forEach((t, i) => add(t, 'grow', { i })); add(11.9, 'sparkle');
  add(12.9, 'whoosh', { d: .5 }); [13.04, 13.56, 14.04, 14.18].forEach((t, i) => add(t, 'tick', { i })); [16.2, 16.7, 17.2].forEach((t, i) => add(t, 'gate', { i }));
  add(18.4, 'tape'); add(19.1, 'hit'); add(20.0, 'ping', { i: 5 }); add(20.9, 'ping', { i: 3 });
  add(21.35, 'pixelwipe'); add(22.0, 'pixelin');
  [22.05, 22.35, 22.65].forEach((t, i) => add(t, 'snap', { i })); add(21.85, 'ping', { i: 1 }); add(22.78, 'unlock'); add(23.1, 'splash'); add(23.5, 'unlock'); add(23.55, 'snap', { i: 3 }); add(23.9, 'sweep'); add(24.9, 'unlock'); add(25.05, 'launch'); add(26.6, 'ping', { i: 4 }); add(28.0, 'plantflag');
  add(29.9, 'ping', { i: 2 }); add(30.9, 'buzz'); add(33.0, 'ping', { i: 3 }); add(33.65, 'ping', { i: 4 }); add(34.95, 'paper'); add(35.1, 'paper'); add(35.4, 'chime');
  add(36.3, 'brand'); add(37.95, 'scan'); add(38.55, 'ping', { i: 5 }); [39.2, 39.46, 39.72].forEach((t, i) => add(t, 'polish', { i })); add(40.55, 'send'); add(41.35, 'chime'); add(41.95, 'ping', { i: 2 }); add(42.0, 'tie'); add(42.9, 'ping', { i: 6 });
  add(46.45, 'pixelwipe'); add(47.2, 'brand'); add(50.3, 'click'); [0, 1, 2, 3, 4].forEach(i => add(50.92 + i * .075, 'key', { i }));
  return ev.sort((a, b) => a.t - b.t);
}
