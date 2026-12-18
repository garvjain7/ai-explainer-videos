// Registered ≠ Recognised — Elbow Grease · Startup India (DPIIT) Recognition reel. One take over a dotted paper mat on a light oak desk, 1080×1920.
// A small voxel founder walks one route from the front of the desk to the back: incorporation → recognition → benefits → the ₹200 Cr ceiling →
// eligibility → two drawers that stay locked → Elbow Grease's three steps → the comment "STARTUP" → the end card.
// The voice clock is in vo.js; every action below is cued to its words.
import * as THREE from 'three';
import { card, pill, rbox } from './world.js';
import { makeMonster } from './voxel.js';
import * as K from './cards.js';
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, V, arc, pop, beatBounce, squash, hops } from './anim.js';
import { VO, CUES, DUR as VDUR } from './vo.js';

export const DUR = VDUR;
export { VO, CUES };
export const GLYPHS = '';
const C = K.COL, TOP = .005, YAX = V(0, 1, 0);

// images: the client's logo files (brand/)
const IMG = {};
export async function preload() {
  const load = (k, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = no; i.src = src; });
  await Promise.all([load('mono', 'brand/eg-monogram.png'), load('word', 'brand/eg-wordmark.png')]);
}

// ── timeline: cue points from the words of each line (proportional position of a word inside its line) ──
const kw = (i, w, f = 0) => { const l = VO[i], k = l.text.indexOf(w); return l.t0 + (l.t1 - l.t0) * (Math.max(0, k) + f * w.length) / l.text.length; };
export const T = {
  stamp: .32, popF: .95, slotQ: VO[1].t0 + .2,
  recIn: VO[2].t0 - .1, recSeat: VO[2].t0 + .45, hopRec: kw(2, 'DPIIT') - .1, neq: kw(2, 'dono') - .1,
  schemes: kw(3, 'government schemes'), funding: kw(3, 'funding'), patent: kw(4, 'patent'), procure: kw(4, 'procurement'),
  meter: VO[5].t0 - .3, lift: [kw(5, 'badhakar'), kw(5, '200 crore') + .15], hit: kw(5, '200 crore') + .15,
  innov: kw(6, 'innovation'), improv: kw(6, 'product'), scal: kw(6, 'scalable'), elig: kw(7, 'eligible'),
  dimIn: VO[7].t1 + .15, tug1: kw(8, 'automatic'), tug2: kw(8, 'tax exemption'), tags: VO[9].t0 + .05, dimOut: VO[9].t1 + .35,
  eg: VO[10].t0 - .35, step1: kw(10, 'eligibility assessment'), step2: kw(10, 'documentation'), step3: kw(10, 'application'),
  wide: VO[11].t0 - .2, phone: VO[12].t0 - .5, type: kw(12, 'STARTUP') - .1, send: VO[12].t1 + .1, endDrop: VO[12].t1 + .55,
};

// ── the desk (x right, z toward the camera; the route runs from the front, z > 0, to the back) ──
export const MAT = [1.32, 4.2];
export const CARDS = {
  inc: { c: V(-.17, 0, 1.36), w: .28, h: .36, yaw: .04 },
  rec: { c: V(.18, 0, 1.36), w: .28, h: .36, yaw: -.035 },
  fund: { c: V(.26, 0, .70), w: .22, h: .16, yaw: -.08 },
  pat: { c: V(-.26, 0, .40), w: .24, h: .18, yaw: .07 },
  ten: { c: V(.26, 0, .20), w: .26, h: .18, yaw: -.05 },
  mbase: { c: V(0, 0, -.13), w: .36, h: .1, yaw: 0 },
  check: { c: V(0, 0, -.88), w: .44, h: .22, yaw: .02 },
  eg: { c: V(-.13, 0, -1.66), w: .30, h: .24, yaw: .04 },
  phone: { c: V(.45, 0, -1.74), w: .17, h: .32, yaw: -.07 },
};
export const at = (n, u, v, y = TOP) => { const d = CARDS[n]; return V(u / 1000 - d.w / 2, y, v / 1000 - d.h / 2).applyAxisAngle(YAX, d.yaw).add(d.c); };
const inCard = (x, z, pad = 0) => Object.entries(CARDS).find(([, d]) => { const q = V(x - d.c.x, 0, z - d.c.z).applyAxisAngle(YAX, -d.yaw); return Math.abs(q.x) < d.w / 2 + pad && Math.abs(q.z) < d.h / 2 + pad; });

// ── pixel art: the founder (12 × 16): dark hair, warm skin, navy blazer, white shirt, a yellow lanyard ──
const FOUNDER = [
  '....HHHH....', '...HHHHHH...', '..HHHHHHHH..', '..HSSSSSSH..', '..SKSSSSKS..', '..SSSSSSSS..', '...SSMMSS...', '....SSSS....',
  '..NNNWWNNN..', '.NNNNWYNNNN.', '.NNNNWYNNNN.', '.SNNNWYNNNS.', '..NNNNNNNN..', '...GGG.GGG..', '...GGG.GGG..', '...BB...BB..'];
const FPAL = { H: '#22252e', S: '#c98f62', K: '#0d0d0d', M: '#9c5c44', N: '#0e1b47', W: '#f4f6fb', Y: '#f5b800', G: '#3b4560', B: '#1a1d26' };
const toArt = (rows, pal) => { const cells = []; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') cells.push([i, j, pal[ch]]); })); return { w: rows[0].length, h: rows.length, cells }; };

// ── card prints ──
function seal(c, x, y, r, col, ring = '#fff') {
  c.save(); c.translate(x, y); c.fillStyle = col;
  c.beginPath(); for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2, rr = k % 2 ? r : r * .86; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill();
  c.strokeStyle = ring; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * .66, 0, 7); c.stroke();
  c.fillStyle = ring; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k / 10 * Math.PI * 2, rr = k % 2 ? r * .2 : r * .45; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill();
  c.restore();
}
const lines = (c, x, y, w, n, gap = 16, col = '#d8dde8') => { for (let k = 0; k < n; k++) { c.fillStyle = col; K.rr(c, x, y + k * gap, w * (k % 3 === 2 ? .62 : 1), 6, 3); c.fill(); } };
function drawInc(c, st) {
  const w = 280, h = 360; c.clearRect(0, 0, w, h);
  c.fillStyle = C.card; K.rr(c, 0, 0, w, h, 12); c.fill(); K.grain(c, w, h, 3);
  c.strokeStyle = C.ink; c.lineWidth = 4; K.rr(c, 10, 10, w - 20, h - 20, 8); c.stroke(); c.lineWidth = 1.2; K.rr(c, 17, 17, w - 34, h - 34, 6); c.stroke();
  K.txt(c, 'CERTIFICATE OF', w / 2, 50, { size: 15, wt: 700, align: 'center', ls: 3 });
  K.txt(c, 'INCORPORATION', w / 2, 76, { size: 25, wt: 800, align: 'center', font: K.SANS });
  K.txt(c, 'Companies Act, 2013', w / 2, 102, { size: 13, wt: 500, align: 'center', col: C.mute });
  K.txt(c, 'Your Company Pvt. Ltd.', w / 2, 140, { size: 18, wt: 700, align: 'center', font: K.SANS, col: C.accent });
  lines(c, 40, 170, 200, 4); K.txt(c, 'CIN · ROC · MCA', 40, 252, { size: 12, wt: 700, col: C.mute, ls: 2 });
  seal(c, 214, 300, 30, '#b9c2d6');
  if (st.reg) {   // the stamp's imprint
    c.save(); c.translate(98, 300); c.rotate(-.12); c.globalAlpha = .92; c.strokeStyle = C.green; c.lineWidth = 4; K.rr(c, -78, -24, 156, 48, 8); c.stroke();
    K.txt(c, 'REGISTERED', 0, 2, { size: 21, wt: 800, col: C.green, align: 'center', font: K.SANS, ls: 1 }); c.restore();
  }
}
function drawRec(c, st) {
  const w = 280, h = 360; c.clearRect(0, 0, w, h);
  c.fillStyle = '#fffaf0'; K.rr(c, 0, 0, w, h, 12); c.fill(); K.grain(c, w, h, 5);
  c.fillStyle = C.accent; K.rr(c, 0, 0, w, 74, 12); c.fill(); c.fillRect(0, 50, w, 24);
  c.fillStyle = C.yellow; c.fillRect(0, 74, w, 6);
  K.txt(c, 'DPIIT', w / 2, 30, { size: 30, wt: 800, align: 'center', font: K.SANS, col: '#fff', ls: 3 });
  K.txt(c, 'STARTUP INDIA', w / 2, 60, { size: 13, wt: 700, align: 'center', col: '#dce4ff', ls: 4 });
  K.txt(c, 'Certificate of', w / 2, 112, { size: 15, wt: 500, align: 'center', col: C.mute, font: K.SANS });
  K.txt(c, 'RECOGNITION', w / 2, 140, { size: 27, wt: 800, align: 'center', font: K.SANS });
  lines(c, 40, 172, 200, 4);
  K.txt(c, 'Recognised Startup', 40, 252, { size: 13, wt: 700, col: C.accent });
  seal(c, 214, 300, 30, C.yellow, '#fffaf0');
}
function drawLabel(c, w, h, title, sub, o = {}) {
  c.clearRect(0, 0, w, h); c.fillStyle = o.bg || C.card; K.rr(c, 0, 0, w, h, 12); c.fill(); K.grain(c, w, h, w + h);
  c.fillStyle = o.band || C.accent; K.rr(c, 0, 0, 12, h, 6); c.fill();
  K.txt(c, title, 30, h * .36, { size: o.size || 26, wt: 800, font: K.SANS, col: o.ink || C.ink });
  if (sub) K.txt(c, sub, 30, h * .72, { size: o.subSize || 13, wt: 600, col: o.sub || C.mute, ls: 1.5 });
}
function drawPatent(c) {
  const w = 240, h = 180; c.clearRect(0, 0, w, h); c.fillStyle = '#1b3fb8'; K.rr(c, 0, 0, w, h, 12); c.fill(); K.grain(c, w, h, 11, null, 'rgba(0,0,0,.06)', 'rgba(255,255,255,.05)');
  c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; for (let x = 12; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 12; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2, r = k % 2 ? 26 : 34; c.lineTo(170 + Math.cos(a) * r, 104 + Math.sin(a) * r); } c.stroke(); c.beginPath(); c.arc(170, 104, 11, 0, 7); c.stroke();
  K.txt(c, 'PATENT', 22, 34, { size: 24, wt: 800, font: K.SANS, col: '#fff', ls: 1 }); K.txt(c, 'FIG. 1', 22, 64, { size: 12, wt: 700, col: '#bcd0ff', ls: 2 });
}
function drawTender(c) {
  const w = 260, h = 180; drawLabel(c, w, h, 'TENDER', '', { band: C.teal });
  K.txt(c, 'PUBLIC PROCUREMENT', 30, 84, { size: 12, wt: 700, col: C.mute, ls: 1.5 });
  lines(c, 30, 108, 190, 3, 15);
}
function drawMeterBase(c) { drawLabel(c, 360, 100, 'TURNOVER LIMIT', 'REGULAR STARTUPS · ANY FINANCIAL YEAR', { size: 24, subSize: 11 }); }
function drawMeter(c, st) {
  const w = 300, h = 440; c.clearRect(0, 0, w, h); c.fillStyle = C.card; K.rr(c, 0, 0, w, h, 16); c.fill(); K.grain(c, w, h, 21);
  c.strokeStyle = C.line; c.lineWidth = 3; K.rr(c, 1.5, 1.5, w - 3, h - 3, 15); c.stroke();
  // scale on the left of the glass column (column sits at x 150–190 in front of the panel); y0 = 400 (₹0) … y = 400 − v·1.24
  for (let v = 0; v <= 250; v += 50) { const y = 400 - v * 1.24; c.fillStyle = C.mute; c.fillRect(118, y - 1, 22, 2); K.txt(c, '₹' + v, 110, y, { size: 15, wt: 700, col: v === 200 && st.lit ? C.accent : C.mute, align: 'right' }); }
  // the readout
  c.fillStyle = C.ink; K.rr(c, 20, 18, w - 40, 64, 12); c.fill();
  K.txt(c, st.val, w / 2, 51, { size: 38, wt: 800, font: K.SANS, col: st.lit ? C.yellow : '#fff', align: 'center' });
  if (st.fine) { K.txt(c, 'Notified 4 Feb 2026', 210, 330, { size: 12, wt: 700, col: C.mute, align: 'left' }); K.txt(c, 'Deep tech:', 210, 352, { size: 12, wt: 700, col: C.mute }); K.txt(c, '₹300 Cr', 210, 372, { size: 14, wt: 800, col: C.ink }); }
}
function drawCheck(c, st) {
  const w = 440, h = 220; K.cardBase(c, w, h, 'eligibility check', '', { headH: 56, tagSize: 15 });
  const rows = ['Innovation · improvement · scalable model', 'Pvt Ltd · LLP · Partnership · Cooperative', 'Up to 10 years old (deep tech: 20)', 'Turnover ≤ ₹200 Cr in every year'];
  rows.forEach((r, k) => { const y = 84 + k * 36; c.strokeStyle = '#b8c0d2'; c.lineWidth = 2.5; K.rr(c, 26, y - 12, 24, 24, 6); c.stroke();
    if (st.n > k) K.tick(c, 38, y, 22, C.green, 4.5); K.txt(c, r, 64, y + 1, { size: 15, wt: 600, font: K.SANS, col: st.n > k ? C.ink : C.mute }); });
}
function drawEG(c) {
  const w = 300, h = 240; c.clearRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a4fd6'); g.addColorStop(1, '#0e1b47'); c.fillStyle = g; K.rr(c, 0, 0, w, h, 16); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 86, 58, 0, 7); c.fill(); c.strokeStyle = C.yellow; c.lineWidth = 5; c.beginPath(); c.arc(w / 2, 86, 58, 0, 7); c.stroke();
  const m = IMG.mono, mw = 92, mh = mw * m.height / m.width; c.drawImage(m, w / 2 - mw / 2, 86 - mh / 2, mw, mh);
  K.txt(c, 'ELBOW GREASE', w / 2, 175, { size: 25, wt: 800, font: K.SANS, col: '#fff', align: 'center', ls: 1 });
  K.txt(c, 'BUSINESS SOLUTIONS', w / 2, 203, { size: 11, wt: 700, col: '#c9d4ff', align: 'center', ls: 4 });
}
function drawDoc(c, n, title, on) {
  const w = 130, h = 160; c.clearRect(0, 0, w, h); c.fillStyle = C.card; K.rr(c, 0, 0, w, h, 10); c.fill(); K.grain(c, w, h, n * 7);
  c.fillStyle = on ? C.yellow : '#e4e8f0'; c.beginPath(); c.arc(28, 30, 16, 0, 7); c.fill(); K.txt(c, String(n), 28, 31, { size: 18, wt: 800, font: K.SANS, align: 'center', col: C.ink });
  K.txt(c, title, 14, 70, { size: 14, wt: 800, font: K.SANS, col: C.ink }); lines(c, 14, 92, 100, 4, 14);
}
function drawPhone(c, st) {
  const w = 170, h = 320; c.clearRect(0, 0, w, h);
  c.fillStyle = C.ink; K.rr(c, 0, 0, w, h, 24); c.fill(); c.fillStyle = '#f6f8fc'; K.rr(c, 7, 7, w - 14, h - 14, 18); c.fill();
  c.fillStyle = C.ink; K.rr(c, w / 2 - 22, 13, 44, 9, 4.5); c.fill();
  // a post above, the comments sheet below
  const g = c.createLinearGradient(0, 30, 0, 130); g.addColorStop(0, '#2a4fd6'); g.addColorStop(1, '#0e1b47'); c.fillStyle = g; K.rr(c, 14, 32, w - 28, 92, 10); c.fill();
  K.txt(c, 'Startup India', w / 2, 66, { size: 14, wt: 700, font: K.SANS, col: '#fff', align: 'center' }); K.txt(c, 'Recognition', w / 2, 86, { size: 14, wt: 700, font: K.SANS, col: C.yellow, align: 'center' });
  c.fillStyle = '#fff'; K.rr(c, 7, 132, w - 14, h - 139, 14); c.fill();
  K.txt(c, 'Comments', w / 2, 150, { size: 12, wt: 700, font: K.SANS, align: 'center' });
  for (let k = 0; k < 3; k++) { const y = 176 + k * 28; c.fillStyle = ['#f2c14e', '#7aa2ff', '#8cc77a'][k]; c.beginPath(); c.arc(24, y, 8, 0, 7); c.fill(); c.fillStyle = '#e3e7ef'; K.rr(c, 38, y - 4, 70 + (k % 2) * 30, 8, 4); c.fill(); }
  if (st.sent) { const y = 260; c.fillStyle = C.yellow; c.beginPath(); c.arc(24, y, 8, 0, 7); c.fill(); K.txt(c, 'STARTUP', 38, y + 1, { size: 13, wt: 800, font: K.SANS, col: C.ink }); }
  c.fillStyle = '#eef1f6'; K.rr(c, 14, h - 46, w - 60, 30, 15); c.fill();
  const typed = st.typed || ''; K.txt(c, typed || 'Add a comment…', 24, h - 30, { size: typed ? 13 : 11, wt: typed ? 800 : 600, font: K.SANS, col: typed ? C.ink : '#98a1b3' });
  if (st.caret) { c.font = `800 13px ${K.SANS}`; const tw = c.measureText(typed).width; c.fillStyle = C.accent; c.fillRect(25 + tw, h - 39, 2, 18); }
  c.fillStyle = st.press ? C.ink : C.accent; c.beginPath(); c.arc(w - 30, h - 31, 15, 0, 7); c.fill(); K.txt(c, '➤', w - 30, h - 30, { size: 13, wt: 800, col: '#fff', align: 'center', font: K.SANS });
}
function drawEnd(c) {
  const w = 500, h = 660; c.clearRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c52dc'); g.addColorStop(.55, '#12236a'); g.addColorStop(1, '#0b1638'); c.fillStyle = g; K.rr(c, 0, 0, w, h, 26); c.fill();
  K.grain(c, w, h, 31, 4000, 'rgba(0,0,0,.08)', 'rgba(255,255,255,.04)');
  c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 168, 108, 0, 7); c.fill(); c.strokeStyle = C.yellow; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, 168, 108, 0, 7); c.stroke();
  const m = IMG.mono, mw = 172, mh = mw * m.height / m.width; c.drawImage(m, w / 2 - mw / 2, 168 - mh / 2, mw, mh);
  K.txt(c, 'ELBOW GREASE', w / 2, 338, { size: 46, wt: 800, font: K.SANS, col: '#fff', align: 'center', ls: 1 });
  K.txt(c, 'BUSINESS SOLUTIONS', w / 2, 380, { size: 17, wt: 700, col: '#c9d4ff', align: 'center', ls: 6 });
  c.fillStyle = C.yellow; K.rr(c, 60, 424, w - 120, 78, 39); c.fill();
  K.txt(c, 'Comment “STARTUP”', w / 2, 464, { size: 33, wt: 800, font: K.SANS, col: C.ink, align: 'center' });
  K.txt(c, 'to check your eligibility', w / 2, 534, { size: 21, wt: 600, font: K.SANS, col: '#fff', align: 'center' });
  ['Independent business consultancy.', 'Not affiliated with DPIIT or the Government of India.', 'Recognition is subject to DPIIT approval.'].forEach((s, k) => K.txt(c, s, w / 2, 576 + k * 21, { size: 14, wt: 500, font: K.SANS, col: '#b4bfe6', align: 'center' }));
}

export function build(ctx) {
  const { world, ev } = ctx, scene = world.scene;
  ctx.fx = { flash: 0, sun: 1, expo: 1 };
  const mat = (col, r = .5, extra = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: r, ...extra });
  const cv = {}, cd = {}, state = {};
  const mk = (n, draw, init, thick = .005, s = 3.4) => { const d = CARDS[n], [c, x] = K.canvas(d.w * 1000, d.h * 1000, s); cv[n] = x; draw(x, init); state[n] = JSON.stringify(init); const g = card(world, c, d.w, d.h, thick); g.position.copy(d.c); g.rotation.y = d.yaw; scene.add(g); cd[n] = g; return g; };
  const re = (n, draw, st) => { const k = JSON.stringify(st); if (k === state[n]) return; state[n] = k; draw(cv[n], st); cd[n].userData.redraw(); };
  mk('inc', drawInc, {}); mk('rec', drawRec, {});
  mk('fund', (c) => drawLabel(c, 220, 160, 'FUNDING', 'SCHEMES · FUNDS', { band: C.yellow }));
  mk('pat', drawPatent, {}); mk('ten', drawTender, {}); mk('mbase', drawMeterBase, {}); mk('check', drawCheck, { n: 0 });
  mk('eg', drawEG, {}, .007); mk('phone', drawPhone, {}, .009);
  const noShadow = m => { m.castShadow = false; m.renderOrder = 3; return m; };

  // the empty slot beside the incorporation card: a dashed outline printed on a clear sheet
  const slot = (() => { const d = CARDS.rec, [c, x] = K.canvas(280, 360, 2); x.setLineDash([14, 10]); x.strokeStyle = '#9aa6bf'; x.lineWidth = 4; K.rr(x, 4, 4, 272, 352, 14); x.stroke();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), new THREE.MeshStandardMaterial({ map: world.tex(c), transparent: true, roughness: .9, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, d.yaw); m.position.copy(d.c).setY(.0005); scene.add(m); return m; })();
  const qPill = noShadow(pill(world, 'RECOGNISED?', { h: .034, size: 40, bg: C.ink, fg: '#fff', font: K.SANS, wt: 800 }));
  const neqPill = noShadow(pill(world, '≠', { h: .05, size: 56, bg: C.yellow, fg: C.ink, font: K.SANS, wt: 800 }));
  const tagInc = noShadow(pill(world, 'MCA · ROC', { h: .026, size: 36, bg: C.ink, fg: '#fff', font: K.MONO, wt: 700 }));
  const tagRec = noShadow(pill(world, 'DPIIT', { h: .026, size: 36, bg: C.accent, fg: '#fff', font: K.MONO, wt: 700 }));

  // the rubber stamp
  const stamp = new THREE.Group(); scene.add(stamp);
  { const blk = new THREE.Mesh(rbox(.11, .028, .06, .006), mat('#3a2a22', .6)); blk.position.y = .014; stamp.add(blk);
    const pad = new THREE.Mesh(rbox(.104, .006, .054, .002), mat(C.green, .7)); pad.position.y = .003; stamp.add(pad);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .05, 20), mat('#2b2f3a', .4)); neck.position.y = .053; stamp.add(neck);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.026, 24, 16), mat(C.yellow, .35)); knob.position.y = .09; knob.scale.y = .8; stamp.add(knob);
    stamp.traverse(o => o.castShadow = true); }
  const stampAt = at('inc', 98, 300, 0);

  // benefits: a schemes tower, coins on the funding card, a sealed patent document rising, a barrier on the tender
  const tower = new THREE.Group(); tower.position.set(-.27, 0, .80); tower.rotation.y = .12; scene.add(tower);
  const towerFronts = [];
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(rbox(.17, .046, .12, .007), mat(C.card, .7)); s.position.y = .023 + k * .05; s.castShadow = s.receiveShadow = true; tower.add(s);
    const f = new THREE.Mesh(rbox(.07, .02, .006, .003), mat(C.ink, .45, { emissive: C.yellow, emissiveIntensity: 0 })); f.position.set(0, .023 + k * .05, .061); tower.add(f); towerFronts.push(f); }
  { const [c, x] = K.canvas(170, 120, 3); drawLabel(x, 170, 120, 'SCHEMES', 'GOVT · STATE', { size: 22, subSize: 11 }); const top = new THREE.Mesh(new THREE.PlaneGeometry(.17, .12), new THREE.MeshStandardMaterial({ map: world.tex(c), roughness: .8 })); top.rotation.x = -Math.PI / 2; top.position.y = .1 + .023 + .0005; tower.add(top); }
  const coins = [...Array(7)].map((_, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .009, 32), mat('#f2b705', .28, { metalness: .65 })); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  const coinBase = at('fund', 160, 92, TOP);
  const doc = new THREE.Group(); scene.add(doc);
  { const sh = new THREE.Mesh(rbox(.1, .004, .13, .002), mat('#fdfcf7', .8)); doc.add(sh); const sl = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .006, 24), mat(C.yellow, .35, { metalness: .3 })); sl.position.set(.025, .004, .04); doc.add(sl);
    const rib = new THREE.Mesh(rbox(.012, .002, .04, .001), mat(C.red, .6)); rib.position.set(.03, .002, .07); doc.add(rib); doc.traverse(o => o.castShadow = true); }
  const docAt = at('pat', 70, 100, 0);
  const barrier = new THREE.Group(); scene.add(barrier);
  const arm = new THREE.Group();
  { const p1 = new THREE.Mesh(rbox(.016, .08, .016, .003), mat(C.ink, .5)); p1.position.set(-.1, .04, 0); barrier.add(p1);
    const p2 = new THREE.Mesh(rbox(.016, .05, .016, .003), mat(C.ink, .5)); p2.position.set(.1, .025, 0); barrier.add(p2);
    arm.position.set(-.1, .07, .012); barrier.add(arm);
    for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(rbox(.034, .014, .008, .002), mat(k % 2 ? '#ffffff' : C.red, .5)); s.position.set(.017 + k * .034, 0, 0); arm.add(s); }
    barrier.traverse(o => o.castShadow = true); barrier.position.copy(at('ten', 130, 150, TOP)); barrier.rotation.y = CARDS.ten.yaw; }
  const bPills = [['SCHEMES', V(-.27, .2, .8), T.schemes, C.accent], ['FUNDING', at('fund', 110, 30, .12), T.funding, C.accent], ['80% PATENT FEE REBATE', at('pat', 120, 20, .13), T.patent, C.accent], ['RELAXED NORMS', at('ten', 80, 160, .1), T.procure, C.accent]]
    .map(([s, p, t0, bg]) => ({ m: noShadow(pill(world, s, { h: .028, size: 40, bg, font: K.SANS, wt: 800 })), p, t0 }));

  // the meter: a standing panel, a glass column, a royal-blue fill and the yellow ceiling bar
  const meter = new THREE.Group(); meter.position.set(0, 0, -.27); scene.add(meter);
  const MW = .3, MH = .44;
  const [mcv, mcx] = K.canvas(300, 440, 3.2); const mtex = world.tex(mcv); let mstate = '';
  { const slab = new THREE.Mesh(rbox(MW, MH, .018, .01), mat(C.card, .7)); slab.position.y = MH / 2; slab.castShadow = slab.receiveShadow = true; meter.add(slab);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(MW, MH), new THREE.MeshStandardMaterial({ map: mtex, roughness: .8 })); face.position.set(0, MH / 2, .0095); meter.add(face);
    const foot = new THREE.Mesh(rbox(.2, .02, .08, .006), mat(C.ink, .5)); foot.position.set(0, .01, -.02); meter.add(foot); }
  const colX = .02, colY0 = MH - .4, colTop = MH - (400 - 250 * 1.24) / 1000;   // world y of ₹0 and of ₹250 on the panel
  const yOf = v => MH - (400 - v * 1.24) / 1000;
  const glass = new THREE.Mesh(rbox(.04, colTop - colY0 + .01, .03, .01), new THREE.MeshStandardMaterial({ color: '#dfe8ff', roughness: .08, transparent: true, opacity: .28, metalness: 0 })); glass.position.set(colX, (colTop + colY0) / 2, .03); meter.add(glass);
  const fill = new THREE.Mesh(rbox(.032, 1, .022, .006), mat(C.accent, .35, { emissive: C.accent, emissiveIntensity: .15 })); fill.position.set(colX, 0, .03); meter.add(fill);
  const ceil = new THREE.Mesh(rbox(.1, .014, .05, .004), mat(C.yellow, .35, { emissive: C.yellow, emissiveIntensity: .1 })); ceil.castShadow = true; meter.add(ceil);
  const drawM = st => { const k = JSON.stringify(st); if (k === mstate) return; mstate = k; drawMeter(mcx, st); mtex.needsUpdate = true; };

  // eligibility: a bulb, a gear, a growing stair; standing tent labels in front
  const tents = [];
  const tent = (text, x, z, yaw = 0) => { const g = new THREE.Group(); const [c, xx] = K.canvas(420, 120, 2); xx.fillStyle = C.card; xx.fillRect(0, 0, 420, 120); K.grain(xx, 420, 120, x * 9 + 3, 1200); xx.fillStyle = C.accent; xx.fillRect(0, 0, 10, 120);
    K.txt(xx, text, 210, 64, { size: 46, wt: 800, font: K.SANS, align: 'center', ls: 1 });
    const face = new THREE.MeshStandardMaterial({ map: world.tex(c), roughness: .8 }), plain = new THREE.MeshStandardMaterial({ color: C.card, roughness: .85 }), TW = .14, TH = .04, lean = .25;
    const f = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, .0012), [plain, plain, plain, plain, face, plain]), b = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, .0012), plain);
    const dz = Math.sin(lean) * TH / 2, hy = Math.cos(lean) * TH / 2; f.position.set(0, hy, dz); f.rotation.x = -lean; b.position.set(0, hy, -dz); b.rotation.x = lean; f.castShadow = b.castShadow = f.receiveShadow = true; g.add(f, b);
    g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g); tents.push(g); return g; };
  tent('INNOVATION', -.27, -.5, .1); tent('IMPROVEMENT', 0, -.5); tent('SCALABLE', .27, -.5, -.1);
  const bulb = new THREE.Group(); bulb.position.set(-.27, 0, -.62); scene.add(bulb);
  const bulbGlass = new THREE.Mesh(new THREE.SphereGeometry(.036, 32, 24), new THREE.MeshStandardMaterial({ color: '#fff6d6', roughness: .15, transparent: true, opacity: .75, emissive: C.yellow, emissiveIntensity: 0 }));
  { bulbGlass.position.y = .085; bulb.add(bulbGlass); const neck = new THREE.Mesh(new THREE.CylinderGeometry(.018, .02, .03, 20), mat('#aab2c3', .3, { metalness: .6 })); neck.position.y = .042; bulb.add(neck);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .026, 24), mat(C.ink, .5)); base.position.y = .013; bulb.add(base); bulb.traverse(o => o.castShadow = true); }
  const gear = new THREE.Group(); gear.position.set(0, .03, -.62); gear.rotation.x = -Math.PI / 2; gear.scale.setScalar(.8); scene.add(gear);
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .018, 32), mat(C.teal, .45)); body.rotation.x = Math.PI / 2; gear.add(body);
    for (let k = 0; k < 10; k++) { const tth = new THREE.Mesh(rbox(.018, .02, .018, .003), mat(C.teal, .45)); const a = k / 10 * Math.PI * 2; tth.position.set(Math.cos(a) * .052, Math.sin(a) * .052, 0); tth.rotation.z = a; gear.add(tth); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .024, 20), mat(C.card, .4)); hub.rotation.x = Math.PI / 2; gear.add(hub); gear.traverse(o => o.castShadow = true); }
  const gstand = new THREE.Mesh(new THREE.CylinderGeometry(.03, .036, .018, 28), mat(C.ink, .5)); gstand.position.set(0, .009, -.62); gstand.castShadow = true; scene.add(gstand);
  const stairs = [...Array(4)].map((_, k) => { const m = new THREE.Mesh(rbox(.034, .03 + k * .028, .06, .005), mat(k === 3 ? C.accent : '#c9d4ef', .5)); m.position.set(.22 + k * .036, (.03 + k * .028) / 2, -.62); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  const eligPill = noShadow(pill(world, 'MAY BE ELIGIBLE', { h: .03, size: 40, bg: C.green, font: K.SANS, wt: 800 }));

  // the cabinet: two drawers that stay shut, each with its own padlock
  const cab = new THREE.Group(); cab.position.set(-.2, 0, -1.12); cab.rotation.y = .14; scene.add(cab);
  const CW = .3, CH = .2, CD = .2, fronts = [];
  { const body = new THREE.Mesh(rbox(CW, CH, CD, .01), mat(C.navy2, .55)); body.position.y = CH / 2; body.castShadow = body.receiveShadow = true; cab.add(body);
    [['FUNDING', .145], ['TAX EXEMPTION', .055]].forEach(([s, y], k) => { const g = new THREE.Group(); g.position.set(0, y, CD / 2 + .004); cab.add(g);
      const fr = new THREE.Mesh(rbox(CW - .03, .078, .012, .006), mat(C.card, .6)); fr.castShadow = true; g.add(fr);
      const [c, x] = K.canvas(270, 78, 3); x.fillStyle = C.card; x.fillRect(0, 0, 270, 78); K.txt(x, s, 20, 40, { size: 22, wt: 800, font: K.SANS }); x.fillStyle = C.mute; x.fillRect(22, 58, 60, 3);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(CW - .03, .078), new THREE.MeshStandardMaterial({ map: world.tex(c), roughness: .7 })); face.position.z = .0065; g.add(face);
      const lock = new THREE.Group(); lock.position.set(.118, 0, .012); g.add(lock);
      const lb = new THREE.Mesh(rbox(.03, .026, .012, .004), mat('#8f98ad', .3, { metalness: .7 })); lock.add(lb);
      const sh = new THREE.Mesh(new THREE.TorusGeometry(.01, .0028, 10, 20, Math.PI), mat('#c9ccd4', .25, { metalness: .8 })); sh.position.y = .013; lock.add(sh); lock.traverse(o => o.castShadow = true);
      fronts.push({ g, lock }); }); }
  const lamp = new THREE.SpotLight(0xffd9a0, 0, 1.6, .55, .6, 1.2); lamp.position.set(-.05, .7, -.82); lamp.target.position.set(-.2, .08, -1.1); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); scene.add(lamp, lamp.target);
  const tagF = noShadow(pill(world, 'Fund / scheme criteria', { h: .026, size: 36, bg: C.ink, font: K.SANS, wt: 700 }));
  const tagT = noShadow(pill(world, 'IMB certificate · Sec 80-IAC', { h: .026, size: 36, bg: C.ink, font: K.SANS, wt: 700 }));

  // Elbow Grease: three step documents beside the EG card
  const STEPS = [['ELIGIBILITY', T.step1], ['DOCUMENTS', T.step2], ['APPLICATION', T.step3]];
  const docs = STEPS.map(([s], k) => { const [c, x] = K.canvas(130, 160, 3); drawDoc(x, k + 1, s, false); const g = card(world, c, .13, .16, .003); g.position.set(.17, 0, -1.81 + k * .17); g.rotation.y = -.05 + k * .04; scene.add(g); return { g, x, s, k }; });
  let docState = [0, 0, 0];
  const stepPills = STEPS.map(([s], k) => noShadow(pill(world, `${k + 1}  ${s}`, { h: .03, size: 40, bg: C.accent, font: K.SANS, wt: 800 })));

  // the end card
  const END_C = V(-.02, 0, -1.76), endCard = new THREE.Group(); scene.add(endCard);
  { const [c, x] = K.canvas(500, 660, 3); drawEnd(x); const g = card(world, c, .5, .66, .008); endCard.add(g); endCard.position.copy(END_C); endCard.rotation.y = .015; }

  // desk props: a pen, sticky notes, a mug, a paper clip, a small plant pot
  {
    const pen = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0065, .15, 20), mat(C.ink, .35)); body.rotation.z = Math.PI / 2; pen.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.0065, .02, 20), mat('#c9ccd4', .3, { metalness: .6 })); tip.rotation.z = -Math.PI / 2; tip.position.x = .085; pen.add(tip);
    const clip = new THREE.Mesh(rbox(.05, .002, .004, .001), mat(C.yellow, .3, { metalness: .4 })); clip.position.set(-.04, .007, 0); pen.add(clip);
    pen.position.set(.48, .0065, 1.05); pen.rotation.y = .9; pen.traverse(o => o.castShadow = true); scene.add(pen);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(rbox(.1, .0016, .1, .002), mat(i === 3 ? '#f7d978' : C.yellow, .85)); n.position.set(-.5, .0008 + i * .0016, .62); n.rotation.y = .25 + i * .03; n.castShadow = n.receiveShadow = true; scene.add(n); }
    const mug = new THREE.Group(); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .046, .1, 40, 1, true), mat(C.ink, .45, { side: THREE.DoubleSide })); cup.position.y = .05; mug.add(cup);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(.046, 40), mat(C.ink, .45)); bottom.rotation.x = -Math.PI / 2; bottom.position.y = .002; mug.add(bottom);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(.047, 40), mat('#5a3b26', .25)); coffee.rotation.x = -Math.PI / 2; coffee.position.y = .085; mug.add(coffee);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.025, .007, 12, 24, Math.PI), mat(C.ink, .45)); handle.rotation.z = -Math.PI / 2; handle.position.set(.05, .05, 0); mug.add(handle);
    mug.position.set(.5, 0, -.5); mug.rotation.y = 2.2; mug.traverse(o => o.castShadow = o.receiveShadow = true); scene.add(mug);
    const pot = new THREE.Group(); const pp = new THREE.Mesh(new THREE.CylinderGeometry(.04, .032, .06, 28), mat('#d8c3a5', .7)); pp.position.y = .03; pot.add(pp);
    for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(.022, 14, 10), mat('#4f8a5b', .6)); const a = k / 7 * 6.28; lf.scale.set(.45, 1.2, .25); lf.position.set(Math.cos(a) * .015, .085, Math.sin(a) * .015); lf.rotation.set(Math.sin(a) * .5, a, Math.cos(a) * .5); pot.add(lf); }
    pot.position.set(-.52, 0, -.15); pot.traverse(o => o.castShadow = true); scene.add(pot);
    const clipM = new THREE.Mesh(new THREE.TorusGeometry(.016, .0016, 8, 30), mat('#c9ccd4', .25, { metalness: .8 })); clipM.rotation.x = -Math.PI / 2; clipM.scale.set(1.8, 1, 1); clipM.position.set(.45, .002, .5); scene.add(clipM);
  }
  // soft window light on the desk
  { const [c, x] = K.canvas(512, 512, 1); x.filter = 'blur(26px)'; x.fillStyle = 'rgba(255,236,205,1)';
    for (const [a, b] of [[60, 60], [270, 60], [60, 270], [270, 270]]) x.fillRect(a, b, 180, 180); x.filter = 'none';
    const lm = new THREE.MeshBasicMaterial({ map: world.tex(c), transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (const [px, pz, s, r] of [[.1, 1.1, 1.0, .5], [-.2, .1, .9, .4], [.15, -1.2, 1.0, .5]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .8), lm); m.rotation.set(-Math.PI / 2, 0, r); m.position.set(px, .0003, pz); m.renderOrder = 1; scene.add(m); } }

  // ── the route: stations the founder walks, yellow dots drawn just ahead of them ──
  const ST = [V(-.1, 0, 1.47), V(.24, 0, 1.48), V(-.08, 0, .86), V(.1, 0, .70), V(-.08, 0, .42), V(.08, 0, .20), V(-.25, 0, -.12), V(-.27, 0, -.42), V(0, 0, -.42), V(.27, 0, -.42), V(.13, 0, -1.03), V(-.13, 0, -1.46), V(.4, 0, -1.5)];
  const ARR = [0, T.hopRec + .45, T.schemes - .1, T.funding - .1, T.patent - .1, T.procure - .1, T.meter + .5, T.innov - .05, T.improv - .05, T.scal - .05, T.dimIn + 1.0, T.step1 - .3, T.wide + .4];
  const LEG = [0, .45, .7, .45, .5, .45, .9, .55, .4, .4, 1.0, .9, .9];
  const ySurf = (x, z) => { const h = inCard(x, z); if (!h) return 0; return h[0] === 'eg' ? .007 : h[0] === 'phone' ? .009 : TOP; };
  const HOPS = [];
  for (let i = 1; i < ST.length; i++) {
    const a = ST[i - 1], b = ST[i], len = a.distanceTo(b), n = Math.max(1, Math.ceil(len / .14)), t1 = ARR[i], t0 = t1 - LEG[i];
    for (let k = 0; k < n; k++) { const pa = a.clone().lerp(b, k / n), pb = a.clone().lerp(b, (k + 1) / n); pa.y = ySurf(pa.x, pa.z); pb.y = ySurf(pb.x, pb.z);
      HOPS.push({ t0: t0 + (t1 - t0) * k / n, t1: t0 + (t1 - t0) * (k + 1) / n - .02, from: pa, to: pb, h: .035 }); }
  }
  const RD = []; let acc = 0;
  for (let i = 1; i < ST.length; i++) { const a = ST[i - 1], b = ST[i], len = a.distanceTo(b); for (let s = .02; s < len; s += .032) { const p = a.clone().lerp(b, s / len); if (!inCard(p.x, p.z, .012) && !(Math.hypot(p.x + .2, p.z + 1.12) < .2) && !(Math.hypot(p.x, p.z + .27) < .1)) RD.push({ p: p.setY(.0016), t: ARR[i] - LEG[i] - .35 + (ARR[i] - (ARR[i] - LEG[i] - .35)) * s / len * .5 }); } }
  const routeMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0062, .0062, .0026, 18), new THREE.MeshStandardMaterial({ color: C.yellow, roughness: .45, emissive: C.yellow, emissiveIntensity: .05 }), RD.length); routeMesh.castShadow = true; scene.add(routeMesh);

  // impact rings
  const RINGS = [{ t: T.stamp, p: stampAt, col: C.green }, { t: T.recSeat, p: CARDS.rec.c, col: C.accent }, { t: T.hit, p: V(0, 0, -.2), col: C.yellow }, { t: T.elig, p: CARDS.check.c, col: C.green }, { t: T.endDrop + .3, p: END_C, col: C.yellow }];
  const rings = RINGS.map(r => { const m = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 96), new THREE.MeshBasicMaterial({ color: r.col, transparent: true, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.position.set(r.p.x, .0007, r.p.z); m.renderOrder = 2; scene.add(m); return { m, r }; });

  // the cast
  const founder = makeMonster(toArt(FOUNDER, FPAL), .0064, 'founder', .85); scene.add(founder.root);

  // ── text meant to be read ──
  const uv = (n, u0, v0, u1, v1, y = TOP) => () => [at(n, u0, v0, y), at(n, u1, v0, y), at(n, u0, v1, y), at(n, u1, v1, y)];
  const pillBox = m => () => { m.updateMatrixWorld(); const hw = m.w / 2, hh = m.geometry.parameters.height / 2; return [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => V(x, y, 0).applyMatrix4(m.matrixWorld)); };
  const endAt = (u, v) => V(u / 1000 - .25, .02, v / 1000 - .33).applyAxisAngle(YAX, .015).add(END_C);
  ctx.read = [
    ['inc', 'CERTIFICATE OF INCORPORATION', 0, T.recIn, uv('inc', 20, 36, 260, 90)],
    ['reg', 'REGISTERED', T.stamp + .3, T.recIn + 1, uv('inc', 20, 276, 176, 324)],
    ['recq', 'RECOGNISED?', T.slotQ + .25, T.recSeat - .1, pillBox(qPill)],
    ['rec', 'DPIIT RECOGNITION', T.recSeat, T.schemes - 1.0, uv('rec', 20, 10, 260, 155)],
    ['meter', '₹200 Cr', T.hit, T.innov - .8, () => { meter.updateMatrixWorld(); return [[-.13, MH - .02], [.13, MH - .02], [-.13, MH - .082], [.13, MH - .082]].map(([x, y]) => V(x, y, .01).applyMatrix4(meter.matrixWorld)); }],
    ['check', 'ELIGIBILITY CHECK', T.elig - .2, T.dimIn + .4, uv('check', 20, 10, 420, 210)],
    ['end', 'ELBOW GREASE Comment STARTUP', T.endDrop + .5, VDUR + 1, () => [endAt(40, 300), endAt(460, 300), endAt(40, 560), endAt(460, 560)]],
  ];

  // ── sound events ──
  ev.push({ t: T.stamp - .22, type: 'drop' }, { t: T.stamp, type: 'stamp' }, { t: T.popF, type: 'pop', k: 0, big: 1 }, { t: T.slotQ, type: 'question' },
    { t: T.recIn, type: 'slide' }, { t: T.recSeat, type: 'seat' }, { t: T.neq, type: 'badge', k: 1 },
    { t: T.schemes, type: 'badge', k: 0 }, ...[0, 1, 2].map(k => ({ t: T.schemes + .1 + k * .125, type: 'drawer', k })),
    { t: T.funding, type: 'badge', k: 1 }, ...[...Array(7)].map((_, k) => ({ t: T.funding + .05 + k * .09, type: 'coin', k })),
    { t: T.patent, type: 'badge', k: 2 }, { t: T.patent + .05, type: 'rise' }, { t: T.procure, type: 'badge', k: 0 }, { t: T.procure + .1, type: 'barrier' },
    { t: T.lift[0], type: 'lift', d: T.lift[1] - T.lift[0] }, { t: T.hit, type: 'hit' }, ...[...Array(6)].map((_, k) => ({ t: T.lift[0] + k * (T.lift[1] - T.lift[0]) / 6, type: 'tickdown', k })),
    { t: T.innov, type: 'ping', k: 0 }, { t: T.improv, type: 'ping', k: 1 }, { t: T.scal, type: 'ping', k: 2 }, ...[0, 1, 2, 3].map(k => ({ t: T.elig - .4 + k * .125, type: 'tick', k })), { t: T.elig, type: 'badge', k: 2 },
    { t: T.dimIn, type: 'dim' }, { t: T.tug1, type: 'rattle' }, { t: T.tug1 + .35, type: 'lock' }, { t: T.tug2, type: 'rattle' }, { t: T.tug2 + .35, type: 'lock' }, { t: T.tags, type: 'badge', k: 0 }, { t: T.tags + .4, type: 'badge', k: 1 }, { t: T.dimOut, type: 'bright' },
    { t: T.eg, type: 'slide' }, { t: T.eg + .45, type: 'seat' }, ...STEPS.map(([, t], k) => ({ t, type: 'step', k })),
    ...[...Array(7)].map((_, k) => ({ t: T.type + k * .1, type: 'key', k })), { t: T.send, type: 'send' }, { t: T.endDrop, type: 'drop' }, { t: T.endDrop + .3, type: 'titleLand' });
  for (const hp of HOPS) ev.push({ t: hp.t0, type: 'hop', k: Math.round(hp.t0 * 8) }, { t: hp.t1, type: 'land', v: .3 });
  // the curtain call: everything hops once from the front to the back
  const CALL = [cd.inc, cd.rec, tower, cd.fund, cd.pat, cd.ten, meter, ...tents, cd.check, cab, cd.eg, cd.phone];
  CALL.forEach((g, k) => ev.push({ t: T.wide + .9 + k * .09, type: k % 4 === 0 ? 'land' : 'dot', k, v: .2 }));

  // camera subjects
  const fpos = () => founder.root.position.clone();
  Object.assign(ctx.subj, {
    stamp: () => stampAt.clone().setY(.02), pair: () => V(.0, .02, 1.33), founder: () => fpos().add(V(0, .045, 0)),
    schemes: () => V(-.2, .05, .8), fund: () => V(.2, .03, .68), pat: () => V(-.2, .03, .4), ten: () => V(.2, .04, .2),
    meterLow: () => V(0, .16, -.27), bar: () => V(0, ceil.position.y - .02, -.27), meterTop: () => V(0, .36, -.27),
    elig: () => V(0, .05, -.62), check: () => V(0, .0, -.88), cab: () => V(-.19, .15, -1.08), eg: () => V(-.03, .01, -1.64), bulbP: () => V(-.27, .06, -.5), gearP: () => V(0, .04, -.5), stairP: () => V(.27, .05, -.5),
    wide: () => V(0, 0, -.1), phone: () => at('phone', 85, 220, .01), end: () => V(-.02, .01, -1.76),
  });

  // ── per frame ──
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = V(1, 1, 1);
  const showPill = (m, p, t0, t1, cam) => { const a = back(seg(globalThis.__t, t0, t0 + .25), 2.2) * (1 - ss(seg(globalThis.__t, t1 - .3, t1))); m.visible = globalThis.__t >= t0 && globalThis.__t < t1; m.scale.setScalar(Math.max(.001, a)); m.position.copy(p); m.face(cam); };
  return t => {
    globalThis.__t = t; const cam = ctx.camera;
    // light: the dip for the conditions beat
    const dim = ss(seg(t, T.dimIn, T.dimIn + .9)) * (1 - ss(seg(t, T.dimOut, T.dimOut + 1.0)));
    ctx.fx.sun = 1 - .72 * dim; ctx.fx.offY = 230 * (1 - ss(seg(t, T.endDrop, T.endDrop + 1.0))); ctx.fx.expo = 1 - .12 * dim; lamp.intensity = 2.2 * dim;
    // the stamp: drops, slams, lifts away
    { const down = ei(seg(t, T.stamp - .25, T.stamp)), up = eo(seg(t, T.stamp + .2, T.stamp + .75));
      stamp.visible = t < T.stamp + .9; stamp.position.copy(stampAt).add(V(.0, .006 + .35 * (1 - down) + .4 * up, 0)); stamp.rotation.y = .04 + .3 * up; }
    re('inc', drawInc, { reg: t >= T.stamp ? 1 : 0 });
    // the slot, then the recognition card slides in
    { const p = eio(seg(t, T.recIn, T.recSeat)); const d = CARDS.rec; cd.rec.visible = t >= T.recIn - .05; cd.rec.position.copy(d.c).add(V(.75 * (1 - p), .03 * arc(p), 0)); cd.rec.rotation.y = d.yaw - .4 * (1 - p);
      slot.visible = t < T.recSeat + .05; }
    showPill(qPill, at('rec', 140, 160, .05), T.slotQ, T.recSeat, cam);
    showPill(neqPill, V(.005, .035, 1.36), T.neq, T.schemes - .6, cam);
    showPill(tagInc, at('inc', 140, 400, .02), T.neq + .3, T.schemes - .6, cam);
    showPill(tagRec, at('rec', 140, 400, .02), T.neq + .45, T.schemes - .6, cam);
    // benefits
    towerFronts.forEach((f, k) => { f.material.emissiveIntensity = t > T.schemes + .1 + k * .125 ? .9 : 0; f.position.z = .061 + .02 * ss(seg(t, T.schemes + .1 + k * .125, T.schemes + .25 + k * .125)) * (1 - ss(seg(t, T.schemes + 1.2, T.schemes + 1.5))); });
    coins.forEach((m, k) => { const t0 = T.funding + .05 + k * .09, p = seg(t, t0 - .25, t0); m.visible = t > t0 - .25; m.position.copy(coinBase).add(V(hash(k) * .004, .0045 + k * .0092 + .3 * (1 - ei(p)), hash(k * 3) * .004)); m.rotation.set(0, k * .7, (1 - p) * .6); });
    { const p = eo(seg(t, T.patent, T.patent + .6)); doc.visible = t > T.patent - .05; doc.position.copy(docAt).add(V(0, .008 + .07 * p + .006 * Math.sin(t * 3) * p, 0)); doc.rotation.set(-.35 * p, .2, .1 * p); }
    arm.rotation.z = 1.25 * back(seg(t, T.procure + .1, T.procure + .55), 1.4);
    bPills.forEach(({ m, p, t0 }) => showPill(m, p, t0, t0 + 2.6, cam));
    // the meter: the ceiling lifts from ₹100 Cr to ₹200 Cr and the fill rises behind it
    { const p = eio(seg(t, ...T.lift)), v = 100 + 100 * p, f = 60 + (190 - 60) * eo(seg(t, T.lift[0] - .4, T.lift[1] + .25));
      ceil.position.set(colX, yOf(v) + .007, .03); fill.scale.y = yOf(f) - colY0; fill.position.y = colY0 + fill.scale.y / 2;
      const scr = t > T.lift[0] && t < T.hit; const shown = t < T.lift[0] ? 100 : t >= T.hit ? 200 : Math.round(100 + 100 * p + (hash(Math.floor(t * 12)) - .5) * 30);
      drawM({ val: `₹${scr ? Math.max(100, Math.min(299, shown)) : shown} Cr`, lit: t >= T.hit ? 1 : 0, fine: t >= T.hit + .4 ? 1 : 0 });
      ceil.material.emissiveIntensity = t > T.hit ? .5 * Math.exp(-(t - T.hit) * 2) + .1 : .1; }
    // eligibility
    bulbGlass.material.emissiveIntensity = 1.4 * ss(seg(t, T.innov, T.innov + .2));
    gear.rotation.z = -Math.max(0, t - T.improv) * 2.4 * (t > T.improv ? 1 : 0);
    stairs[3].scale.y = Math.max(.001, back(seg(t, T.scal, T.scal + .35), 1.8)); stairs[3].position.y = (.03 + 3 * .028) / 2 * stairs[3].scale.y;
    re('check', drawCheck, { n: t < T.elig - .4 ? 0 : Math.min(4, 1 + Math.floor((t - T.elig + .4) / .125)) });
    showPill(eligPill, at('check', 220, -40, .06), T.elig + .1, T.dimIn + .5, cam);
    // the drawers: tugged, they rattle and stay shut; the tags arrive
    fronts.forEach(({ g, lock }, k) => { const t0 = k ? T.tug2 : T.tug1, d = t - t0; g.position.z = CD / 2 + .004 + (d > 0 && d < .45 ? .007 * Math.abs(Math.sin(d * 34)) * (1 - d / .45) : 0); lock.rotation.z = d > 0 && d < .6 ? .3 * Math.sin(d * 28) * (1 - d / .6) : 0; });
    showPill(tagF, V(-.19, .3, -1.09), T.tags, T.eg + .6, cam); showPill(tagT, V(-.19, .255, -1.07), T.tags + .4, T.eg + .6, cam);
    // Elbow Grease: the card slides in, the step documents light up in order
    { const p = eio(seg(t, T.eg, T.eg + .45)), d = CARDS.eg; cd.eg.position.copy(d.c).add(V(-.6 * (1 - p), .03 * arc(p), 0)); cd.eg.visible = t > T.eg - .05; }
    docs.forEach(({ g, x, s, k }) => { const t0 = STEPS[k][1], on = t >= t0 ? 1 : 0; if (docState[k] !== on) { docState[k] = on; drawDoc(x, k + 1, s, !!on); g.userData.redraw(); }
      const p = back(seg(t, T.eg + .3 + k * .12, T.eg + .6 + k * .12), 1.6); g.visible = t > T.eg + .3 + k * .12; g.scale.setScalar(Math.max(.001, p)); g.position.y = d0(t, t0); });
    function d0(t, t0) { const d = t - t0; return d > 0 && d < .3 ? .02 * arc(d / .3) : 0; }
    stepPills.forEach(m => { m.visible = false; });
    // phone: the comment is typed and sent
    { const n = clamp(Math.floor((t - T.type) / .1) + 1, 0, 7); re('phone', drawPhone, { typed: 'STARTUP'.slice(0, n), caret: t > T.type - .4 && t < T.send && Math.floor(t * 3) % 2 === 0 ? 1 : 0, press: t > T.send - .05 && t < T.send + .15 ? 1 : 0, sent: t >= T.send + .1 ? 1 : 0 });
      if (t >= T.send + .1) re('phone', drawPhone, { typed: '', sent: 1 }); }
    // the end card drops onto the desk
    { const p = seg(t, T.endDrop, T.endDrop + .3), d = t - T.endDrop - .3; endCard.visible = t >= T.endDrop; endCard.position.y = .012 + (1 - ei(p)) * .7 + (d > 0 && d < .35 ? .01 * Math.sin(Math.PI * d / .35) * (1 - d / .35) : 0);
      const sq = d > 0 && d < .2 ? 1 - .2 * Math.sin(Math.PI * d / .2) : 1; endCard.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); }
    // the curtain call
    CALL.forEach((g, k) => { const d = t - (T.wide + .9 + k * .09); const base = g === cd.rec || g === cd.eg ? g.position.y : 0; if (g !== cd.rec && g !== cd.eg) g.position.y = d > 0 && d < .4 ? .025 * arc(d / .4) : 0; });
    // route dots pop in just ahead of the founder
    RD.forEach(({ p, t: t0 }, j) => { const s = back(seg(t, t0, t0 + .18), 2); m4.compose(p, q.identity(), one.clone().multiplyScalar(Math.max(1e-4, s))); routeMesh.setMatrixAt(j, m4); });
    routeMesh.instanceMatrix.needsUpdate = true; routeMesh.material.emissiveIntensity = .05 + .4 * Math.max(0, 1 - Math.abs(t - T.wide - 1.2) / 1.0);
    // the founder: a sticker on the certificate that pops up, then walks the route in hops
    { const P0 = pop(t, T.popF, .45, .05), h = hops(t, HOPS, ST[0].clone().setY(TOP));
      const waiting = h.air === null; const bb = waiting && t > T.popF + .5 ? beatBounce(t, T.popF + .5, DUR, .008) : { y: 0, sq: 1 };
      const pos = h.pos.clone(); pos.y += P0.y + bb.y;
      const meterHop = t > T.hit - .05 && t < T.hit + .45 ? .05 * arc(seg(t, T.hit - .05, T.hit + .45)) : 0; pos.y += meterHop;
      const tug = (t > T.tug1 && t < T.tug1 + .45) || (t > T.tug2 && t < T.tug2 + .45) ? .006 * Math.sin((t * 34)) : 0; pos.z += tug;
      let yaw = h.dir && h.air !== null ? clamp(Math.atan2(h.dir.x, h.dir.z), -1.2, 1.2) * .5 : 0;
      if (t > T.lift[0] && t < T.hit + .8) yaw = .15;
      const lookUp = t > T.lift[0] && t < T.hit + .5 ? -.25 : 0;
      founder.set({ pos, vis: true, e: P0.e, hinge: P0.hinge, sq: squash(t, h.lands, h.takeoffs, h.air) * P0.sq * bb.sq, yaw, tiltX: lookUp, scale: t > T.endDrop + .1 ? Math.max(.001, 1 - ss(seg(t, T.endDrop + .1, T.endDrop + .3))) : 1 });
      founder.blink((t % 2.4) < .11 || (t > T.tug1 && t < T.tug1 + .15)); }
    rings.forEach(({ m, r }) => { const d = t - r.t, on = d > 0 && d < 1.1; m.visible = on; if (on) { m.scale.setScalar(.12 + d * .4); m.material.opacity = .55 * (1 - d / 1.1); } });
  };
}
