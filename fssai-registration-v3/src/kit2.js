// FSSAI additions to the Startup India v2 drawing kit: food-business icons, licence document, status glyphs. Same grammar (100-unit icon box, ink line + yellow accent).
import { C, clamp, seg, lerp, ez, back, rr, txt, tw, PO, JB, gCheck } from './kit.js';

function bx(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineCap = 'round'; c.lineJoin = 'round'; f(); c.restore(); }
const stroke = (c, col, w) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };

export function iCloche(c, x, y, s, col = C.ink, acc = C.yellow) {   // cloud kitchen: serving dome + a cloud
  bx(c, x, y, s, () => {
    c.fillStyle = acc; c.beginPath(); c.arc(70, 22, 9, 0, 7); c.arc(82, 25, 7, 0, 7); c.arc(59, 26, 7, 0, 7); c.rect(59, 25, 23, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(42, 68, 30, Math.PI, 0); c.closePath(); c.fill(); stroke(c, col, 6);
    c.beginPath(); c.arc(42, 33, 5, 0, 7); c.fillStyle = col; c.fill();
    c.beginPath(); c.moveTo(6, 72); c.lineTo(78, 72); stroke(c, col, 7);
    c.beginPath(); c.moveTo(16, 86); c.lineTo(68, 86); stroke(c, col, 5);
    c.beginPath(); c.moveTo(26, 62); c.bezierCurveTo(28, 52, 34, 48, 42, 46); stroke(c, 'rgba(14,27,71,.18)', 4);
  });
}
export function iBread(c, x, y, s, col = C.ink, acc = C.yellow) {   // bakery: scored loaf
  bx(c, x, y, s, () => {
    c.fillStyle = acc; c.beginPath(); c.moveTo(12, 74); c.bezierCurveTo(2, 50, 16, 24, 50, 24); c.bezierCurveTo(84, 24, 98, 50, 88, 74); c.closePath(); c.fill(); stroke(c, col, 6);
    for (const xx of [34, 50, 66]) { c.beginPath(); c.moveTo(xx - 5, 40); c.lineTo(xx + 5, 56); stroke(c, col, 5); }
    rr(c, 12, 74, 76, 14, 6); c.fillStyle = '#fff'; c.fill(); stroke(c, col, 5);
  });
}
export function iCup(c, x, y, s, col = C.ink, acc = C.yellow, steam = 0) {   // café: cup, saucer, steam
  bx(c, x, y, s, () => {
    c.beginPath(); c.moveTo(14, 86); c.lineTo(80, 86); stroke(c, col, 6);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(18, 40); c.lineTo(70, 40); c.lineTo(66, 70); c.quadraticCurveTo(64, 82, 52, 82); c.lineTo(36, 82); c.quadraticCurveTo(24, 82, 22, 70); c.closePath(); c.fill(); stroke(c, col, 6);
    c.fillStyle = acc; c.beginPath(); c.moveTo(20.5, 42); c.lineTo(67.5, 42); c.lineTo(66.5, 52); c.lineTo(21.5, 52); c.closePath(); c.fill();
    c.beginPath(); c.arc(72, 54, 12, -Math.PI / 2, Math.PI / 2); stroke(c, col, 6);
    c.globalAlpha = .55 + .45 * Math.sin(steam * 3); for (const xx of [32, 44, 56]) { c.beginPath(); c.moveTo(xx, 30); c.bezierCurveTo(xx + 7, 24, xx - 7, 18, xx, 10); stroke(c, col, 4); } c.globalAlpha = 1;
  });
}
export function iPlate(c, x, y, s, col = C.ink, acc = C.yellow) {   // restaurant: plate, fork, knife
  bx(c, x, y, s, () => {
    c.beginPath(); c.arc(50, 54, 26, 0, 7); c.fillStyle = '#fff'; c.fill(); stroke(c, col, 6);
    c.beginPath(); c.arc(50, 54, 14, 0, 7); c.fillStyle = acc; c.fill(); stroke(c, col, 3);
    for (const xx of [8, 15, 22]) { c.beginPath(); c.moveTo(xx, 22); c.lineTo(xx, 40); stroke(c, col, 4); }
    c.beginPath(); c.moveTo(8, 40); c.quadraticCurveTo(15, 52, 22, 40); stroke(c, col, 4); c.beginPath(); c.moveTo(15, 48); c.lineTo(15, 88); stroke(c, col, 6);
    c.fillStyle = col; c.beginPath(); c.moveTo(88, 20); c.bezierCurveTo(98, 34, 98, 52, 88, 58); c.closePath(); c.fill(); c.beginPath(); c.moveTo(88, 20); c.lineTo(88, 88); stroke(c, col, 6);
  });
}
export function iShop(c, x, y, s, col = C.ink, acc = C.yellow) {   // storefront with striped awning
  bx(c, x, y, s, () => {
    c.fillStyle = '#fff'; rr(c, 16, 44, 68, 44, 4); c.fill(); stroke(c, col, 6);
    c.save(); c.beginPath(); c.moveTo(8, 20); c.lineTo(92, 20); c.lineTo(88, 46); c.lineTo(12, 46); c.closePath(); c.clip();
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : acc; c.fillRect(8 + i * 14, 18, 14, 30); } c.restore();
    c.beginPath(); c.moveTo(8, 20); c.lineTo(92, 20); c.lineTo(88, 46); c.lineTo(12, 46); c.closePath(); stroke(c, col, 6);
    rr(c, 24, 58, 20, 30, 3); c.fillStyle = col; c.fill(); rr(c, 54, 58, 22, 16, 3); c.fillStyle = '#E3E8F1'; c.fill(); stroke(c, col, 3);
  });
}
export function iScaleUp(c, x, y, s, col = C.ink, acc = C.yellow) {   // operating scale: nested squares growing
  bx(c, x, y, s, () => {
    c.fillStyle = '#fff'; rr(c, 8, 8, 84, 84, 10); c.fill(); stroke(c, col, 5);
    c.fillStyle = '#E3E8F1'; rr(c, 26, 30, 50, 52, 8); c.fill(); stroke(c, col, 5);
    c.fillStyle = acc; rr(c, 42, 54, 24, 28, 6); c.fill(); stroke(c, col, 5);
    c.beginPath(); c.moveTo(60, 38); c.lineTo(82, 16); c.moveTo(66, 16); c.lineTo(82, 16); c.lineTo(82, 32); stroke(c, col, 5);
  });
}
export function iGrid(c, x, y, s, col = C.ink, acc = C.yellow) {   // category selection: 2×2 with one picked
  bx(c, x, y, s, () => {
    [[12, 12, 0], [54, 12, 1], [12, 54, 0], [54, 54, 0]].forEach(([xx, yy, on]) => { rr(c, xx, yy, 34, 34, 8); c.fillStyle = on ? acc : '#fff'; c.fill(); stroke(c, col, 5); });
    gCheck(c, 54, 12, 34, col, 1, 5);
  });
}
export function iLicence(c, x, y, s, col = C.ink, acc = C.yellow) {   // small licence sheet + ribbon seal
  bx(c, x, y, s, () => {
    c.fillStyle = '#fff'; rr(c, 14, 8, 64, 84, 8); c.fill(); stroke(c, col, 5);
    c.fillStyle = C.blue; c.fillRect(16.5, 10.5, 59, 16); for (const yy of [40, 52]) { c.beginPath(); c.moveTo(26, yy); c.lineTo(62, yy); stroke(c, col, 4); }
    c.beginPath(); c.arc(62, 74, 16, 0, 7); c.fillStyle = acc; c.fill(); stroke(c, col, 4); gCheck(c, 48, 60, 28, col, 1, 4);
  });
}
export function iQuery(c, x, y, s, col = C.ink, acc = C.yellow, wob = 0) {   // a query raised: speech bubble with ?
  bx(c, x, y, s, () => {
    c.translate(50, 50); c.rotate(wob); c.translate(-50, -50);
    c.fillStyle = acc; c.beginPath(); c.moveTo(14, 16); c.lineTo(86, 16); c.quadraticCurveTo(92, 16, 92, 24); c.lineTo(92, 58); c.quadraticCurveTo(92, 66, 84, 66); c.lineTo(52, 66); c.lineTo(34, 86); c.lineTo(36, 66); c.lineTo(16, 66); c.quadraticCurveTo(8, 66, 8, 58); c.lineTo(8, 24); c.quadraticCurveTo(8, 16, 14, 16); c.closePath(); c.fill(); stroke(c, col, 6);
    txt(c, '?', 50, 56, PO(800, 50), col, 'center');
  });
}
export function iHourglass(c, x, y, s, col = C.ink, acc = C.yellow, p = 0) {   // delay: sand running down
  bx(c, x, y, s, () => {
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(24, 10); c.lineTo(76, 10); c.lineTo(76, 22); c.lineTo(54, 50); c.lineTo(76, 78); c.lineTo(76, 90); c.lineTo(24, 90); c.lineTo(24, 78); c.lineTo(46, 50); c.lineTo(24, 22); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = acc; const top = 14 + 32 * p; c.fillRect(20, top, 60, 38 - 32 * p + 2); c.fillRect(46, 50, 8, 40 * clamp(p * 3)); c.fillRect(20, 90 - 38 * p, 60, 40); c.restore();
    c.beginPath(); c.moveTo(24, 10); c.lineTo(76, 10); c.lineTo(76, 22); c.lineTo(54, 50); c.lineTo(76, 78); c.lineTo(76, 90); c.lineTo(24, 90); c.lineTo(24, 78); c.lineTo(46, 50); c.lineTo(24, 22); c.closePath(); stroke(c, col, 6);
    c.beginPath(); c.moveTo(18, 10); c.lineTo(82, 10); c.moveTo(18, 90); c.lineTo(82, 90); stroke(c, col, 7);
  });
}
export function iRefresh(c, x, y, s, col = C.ink, rot = 0) {
  bx(c, x, y, s, () => {
    c.translate(50, 50); c.rotate(rot); c.beginPath(); c.arc(0, 0, 34, -Math.PI * .1, Math.PI * 1.35); stroke(c, col, 9);
    const a = Math.PI * 1.35, px = Math.cos(a) * 34, py = Math.sin(a) * 34; c.fillStyle = col; c.beginPath(); c.moveTo(px - 18, py - 8); c.lineTo(px + 14, py - 10); c.lineTo(px + 6, py + 20); c.closePath(); c.fill();
  });
}
export function iPhone(c, x, y, s, col = C.ink) {
  bx(c, x, y, s, () => { c.fillStyle = col; c.beginPath(); c.moveTo(22, 14); c.quadraticCurveTo(14, 16, 16, 28); c.quadraticCurveTo(24, 62, 60, 84); c.quadraticCurveTo(76, 90, 82, 80); c.lineTo(84, 70); c.lineTo(68, 58); c.lineTo(58, 66); c.quadraticCurveTo(42, 58, 34, 42); c.lineTo(42, 34); c.lineTo(30, 16); c.closePath(); c.fill(); });
}
export function iMail(c, x, y, s, col = C.ink) {
  bx(c, x, y, s, () => { rr(c, 10, 22, 80, 56, 8); stroke(c, col, 7); c.beginPath(); c.moveTo(14, 28); c.lineTo(50, 54); c.lineTo(86, 28); stroke(c, col, 7); });
}
export function iGlobe(c, x, y, s, col = C.ink) {
  bx(c, x, y, s, () => { c.beginPath(); c.arc(50, 50, 38, 0, 7); stroke(c, col, 7); c.beginPath(); c.ellipse(50, 50, 16, 38, 0, 0, 7); stroke(c, col, 5); c.beginPath(); c.moveTo(12, 50); c.lineTo(88, 50); c.moveTo(18, 30); c.lineTo(82, 30); c.moveTo(18, 70); c.lineTo(82, 70); stroke(c, col, 5); });
}
export function iInfo(c, x, y, s, col = C.ink) {
  bx(c, x, y, s, () => { c.beginPath(); c.arc(50, 50, 40, 0, 7); stroke(c, col, 7); c.beginPath(); c.arc(50, 30, 5, 0, 7); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(50, 46); c.lineTo(50, 74); stroke(c, col, 9); });
}
export function iWarn(c, x, y, s, col = C.red) {
  bx(c, x, y, s, () => { c.beginPath(); c.moveTo(50, 10); c.lineTo(92, 84); c.lineTo(8, 84); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 8; c.strokeStyle = col; c.stroke(); c.beginPath(); c.moveTo(50, 36); c.lineTo(50, 60); stroke(c, '#fff', 9); c.beginPath(); c.arc(50, 72, 4.5, 0, 7); c.fillStyle = '#fff'; c.fill(); });
}

// ———— the licence sheet (illustrative, not an official form): local 0..600 × 0..780 ————
function sig(c, x, y, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x + 20, y - 40, x + 35, y + 20, x + 55, y - 12); c.bezierCurveTo(x + 70, y - 34, x + 80, y + 14, x + 100, y - 4); c.bezierCurveTo(x + 115, y - 16, x + 130, y + 6, x + 150, y - 6); c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = C.line; c.beginPath(); c.moveTo(x - 6, y + 22); c.lineTo(x + 170, y + 22); c.stroke(); c.restore();
}
function rosette2(c, cx, cy, r, fill, stk, n = 26) {
  c.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r2 = i % 2 ? r * .9 : r; c.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); }
  c.closePath(); c.fillStyle = fill; c.fill(); if (stk) { c.lineWidth = 2; c.strokeStyle = stk; c.stroke(); }
}
export function docLic(c, w, h, sealP = 1, label = 'FOOD SAFETY LICENCE') {
  rr(c, 0, 0, w, h, 18); c.fillStyle = '#FFFFFF'; c.fill();
  c.save(); rr(c, 0, 0, w, h, 18); c.clip();
  const g = c.createLinearGradient(0, 0, w, 150); g.addColorStop(0, C.blue); g.addColorStop(1, C.blue2); c.fillStyle = g; c.fillRect(0, 0, w, 150);
  c.globalAlpha = .1; c.strokeStyle = '#fff'; c.lineWidth = 1; for (let i = -10; i < 30; i++) { c.beginPath(); c.moveTo(i * 30, 150); c.lineTo(i * 30 + 150, 0); c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = C.yellow; c.fillRect(0, 150, w, 7); c.restore();
  txt(c, 'FOOD SAFETY', 52, 80, PO(800, 42), '#fff', 'left', 2); txt(c, 'LICENCE · REGISTRATION', 54, 116, JB(700, 15), 'rgba(255,255,255,.82)', 'left', 4);
  txt(c, 'Certificate of', w / 2, 232, PO(500, 26), C.mute, 'center'); txt(c, 'Licence', w / 2, 296, PO(800, 60), C.ink, 'center');
  txt(c, 'Your Food Business', w / 2, 360, PO(700, 32), C.blue, 'center');
  const cw = tw(c, 'ILLUSTRATIVE SAMPLE', JB(700, 16), 4) + 44; rr(c, w / 2 - cw / 2, 384, cw, 40, 20); c.fillStyle = 'rgba(245,184,0,.14)'; c.fill(); c.lineWidth = 2; c.strokeStyle = C.yellow; c.stroke();
  txt(c, 'ILLUSTRATIVE SAMPLE', w / 2, 410, JB(700, 16), '#9A7400', 'center', 4);
  for (const [lab, y, l] of [['LIC. NO.', 488, 230], ['KIND', 532, 170], ['VALID', 576, 140]]) { txt(c, lab, 70, y, JB(600, 17), C.mute, 'left', 3); rr(c, 220, y - 15, l, 16, 8); c.fillStyle = '#DDE3EF'; c.fill(); }
  sig(c, 70, 680, C.ink);
  if (sealP > 0) { c.save(); c.translate(w - 125, h - 125); const k = back(sealP); c.scale(k, k); c.rotate(-.4 * (1 - sealP));
    rosette2(c, 0, 0, 66, C.yellow, '#C99700'); c.beginPath(); c.arc(0, 0, 44, 0, 7); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); gCheck(c, -30, -30, 60, C.ink, clamp(sealP * 1.5 - .3), 7); c.restore(); }
}
