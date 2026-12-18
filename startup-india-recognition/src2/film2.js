// The v2 film: eight scenes on the locked voiceover. Every time below is VOICE time (seconds into vo_final/voiceover.mp3),
// taken from vo_final/timeline.json; main.js maps film time → voice time (w = t − OFF).
import { W, H, C, clamp, seg, lerp, ez, eo, eio, back, E, hash, PO, JB, rr, card, txt, tw, rise, pill, chip, gCheck, gCross, badgeCheck, rosette,
  iBuilding, iCoin, iPatent, iTender, iBulb, iBoxUp, iBars, iLock, iSearch, iDocs, iForm, iSend, iPercent, docInc, docRec } from './kit.js';

let IMG = {};
export const OFF = 0.35, VO_LEN = 52.32, END_HOLD = 3.3;
export const DUR = +(OFF + VO_LEN + END_HOLD).toFixed(2);
export function init(images) { IMG = images; }

// ———————————————————— backgrounds ————————————————————
function bgLight(c, n) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F3F5F9'); g.addColorStop(1, '#E6EAF2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(540, 760, 60, 540, 760, 980); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.lineWidth = 1;
  for (let x = 0; x <= W; x += 45) { c.strokeStyle = x % 180 === 0 ? 'rgba(14,27,71,.075)' : 'rgba(14,27,71,.04)'; c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let y = 0; y <= H; y += 45) { c.strokeStyle = y % 180 === 0 ? 'rgba(14,27,71,.075)' : 'rgba(14,27,71,.04)'; c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  if (n) { c.save(); c.font = PO(800, 330); c.textAlign = 'right'; c.lineWidth = 2; c.strokeStyle = 'rgba(14,27,71,.07)'; c.strokeText(String(n).padStart(2, '0'), 1050, 1640); c.restore(); }
}
function bgDark(c, glow = 1) {
  c.fillStyle = C.d0; c.fillRect(0, 0, W, H);
  let r = c.createRadialGradient(540, 420, 40, 540, 640, 1300); r.addColorStop(0, '#1A2C66'); r.addColorStop(.55, '#0B1534'); r.addColorStop(1, '#040817'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  r = c.createRadialGradient(820, 1050, 0, 820, 1050, 700); r.addColorStop(0, `rgba(91,123,255,${.13 * glow})`); r.addColorStop(1, 'rgba(91,123,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.lineWidth = 1;
  for (let x = 0; x <= W; x += 48) { c.strokeStyle = (x / 48) % 4 === 0 ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.028)'; c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let y = 0; y <= H; y += 48) { c.strokeStyle = (y / 48) % 4 === 0 ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.028)'; c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  const v = c.createRadialGradient(540, 960, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}
function bgNavy(c, w) {
  const g = c.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, '#16296E'); g.addColorStop(.6, '#0E1B47'); g.addColorStop(1, '#081131'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(540, 700, 0, 540, 700, 900); r.addColorStop(0, 'rgba(91,123,255,.20)'); r.addColorStop(1, 'rgba(91,123,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.035)';
  for (let x = 0; x <= W; x += 45) { c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let y = 0; y <= H; y += 45) { c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  // a slow diagonal light band
  const s = ((w * .18) % 1.6) - .3; c.save(); c.globalCompositeOperation = 'lighter';
  const b = c.createLinearGradient(W * s - 400, 0, W * s + 400, H * .6); b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(.5, 'rgba(255,255,255,.035)'); b.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = b; c.fillRect(0, 0, W, H); c.restore();
}
// brand chrome: wordmark top-left, chapter counter top-right
function chrome(c, n, dark) {
  const im = dark ? IMG.wordW : IMG.word; if (im) { const h = 40, ww = h * im.width / im.height; c.drawImage(im, 66, 168, ww, h); }
  txt(c, `${String(n).padStart(2, '0')} / 08`, 1012, 200, JB(700, 20), dark ? 'rgba(255,255,255,.55)' : C.mute, 'right', 3);
}
// ———————————————————— headline system ————————————————————
// pill (section label) + one or two lines of bold type with a yellow marker behind the key word
const HEADS = [
  { a: -0.32, b: 1.50, pill: '01 · REGISTERED?', L: [[['Company ', 0], ['registered', 1]]], hi: 0.32 },
  { a: 1.55, b: 4.55, pill: '01 · REGISTERED?', L: [[['But ', 0], ['recognised?', 1]]], hi: 3.40 },
  { a: 4.60, b: 9.78, pill: '02 · THE DIFFERENCE', L: [[['Two ', 0], ['different', 1], [' things', 0]]], hi: 8.70 },
  { a: 9.82, b: 19.38, pill: '03 · THE BENEFITS', L: [[['Recognition ', 0], ['can unlock', 1]]], hi: 12.68 },
  { a: 19.95, la: 22.42, b: 25.70, pill: '04 · 2026 UPDATE', L: [[['Turnover limit ', 0], ['raised', 1]]], hi: 23.70, dark: 1 },
  { a: 26.14, b: 33.84, pill: '05 · ELIGIBILITY', L: [[['Who ', 0], ['may', 1], [' be eligible?', 0]]], hi: 32.60 },
  { a: 34.20, b: 41.30, pill: '06 · CONDITIONS', L: [[['Not ', 0], ['automatic', 1]]], hi: 35.66 },
  { a: 48.56, b: 50.34, pill: '08 · YOUR TURN', L: [[['Is your business', 0]], [['eligible', 1], ['?', 0]]], hi: 49.34 },
];
const HS = 78, HB = 408, HL = 90, HX = 66;
function heads(c, w, which) {
  for (const i of which) {
    const h = HEADS[i]; if (w < h.a - .05 || w > h.b + .05) continue;
    const prev = HEADS[i - 1], next = HEADS[i + 1];
    const pillIn = prev && prev.pill === h.pill && Math.abs(prev.b - h.a) < .2 ? 1 : E(w, h.a, .4);
    const pillOut = next && next.pill === h.pill && Math.abs(next.a - h.b) < .2 ? 0 : E(w, h.b - .3, .3);
    // pill: wipes open from the left, collapses to its left edge
    const pf = JB(700, 19), pw = tw(c, h.pill, pf, 3) + 66, k = pillIn * (1 - pillOut);
    if (k > 0) { c.save(); c.beginPath(); c.rect(HX, 262, pw * ez(k), 50); c.clip(); pill(c, HX, 266, pw, 42, h.dark ? 'rgba(255,255,255,.1)' : C.ink, h.dark ? 'rgba(255,255,255,.18)' : null, 1.5);
      c.beginPath(); c.arc(HX + 24, 287, 6, 0, 7); c.fillStyle = C.yellow; c.fill(); txt(c, h.pill, HX + 42, 294, pf, '#fff', 'left', 3); c.restore(); }
    const la = h.la ?? h.a, pin = E(w, la + .05, .5), pout = E(w, h.b - .32, .32);
    if (pin <= 0 || pout >= 1) continue;
    const f = PO(800, HS), col = h.dark ? '#fff' : C.ink;
    h.L.forEach((line, li) => {
      const y = HB + li * HL, pl = E(w, la + .05 + li * .08, .5);
      let x = HX; c.save(); c.beginPath(); c.rect(HX - 20, y - HS * 1.02, 1000, HS * 1.32); c.clip();
      const dy = (1 - pl) * HS * 1.15 - pout * HS * 1.3;
      for (const [s, hi] of line) {
        const ww = tw(c, s, f, -1.5);
        if (hi) { const ph = E(w, h.hi, .34); if (ph > 0) { rr(c, x - 8, y + dy - HS * .78, (ww + 16) * ph, HS * .98, 10); c.fillStyle = C.yellow; c.fill(); } }
        txt(c, s, x, y + dy, f, hi && E(w, h.hi, .34) > .5 ? C.ink : col, 'left', -1.5); x += ww;
      }
      c.restore();
    });
  }
}
// ———————————————————— scene 1–3: the two documents, then the benefits ————————————————————
const L_ = { x: 285, y: 930, s: .7 }, R_ = { x: 795, y: 930, s: .7 }, DW = 600, DH = 780;
function dashRect(c, x, y, w, h, r, p, col) {   // dashes drawn around the perimeter up to p
  const per = 2 * (w + h - 4 * r) + 2 * Math.PI * r, n = Math.floor(per / 22);
  c.save(); c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
  const pt = d => {   // point at distance d along a rounded rect, clockwise from top-left straight
    const sides = [[x + r, y, 1, 0, w - 2 * r], [x + w, y + r, 0, 1, h - 2 * r], [x + w - r, y + h, -1, 0, w - 2 * r], [x, y + h - r, 0, -1, h - 2 * r]];
    const arcs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (let i = 0; i < 4; i++) { const [sx, sy, dx, dy, l] = sides[i]; if (d <= l) return [sx + dx * d, sy + dy * d]; d -= l; const al = Math.PI / 2 * r; if (d <= al) { const [cx, cy, a0] = arcs[i]; const a = a0 + d / r; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; } d -= al; }
    return [x + r, y];
  };
  for (let i = 0; i < n * p; i++) { const a = pt(i * per / n), b = pt(i * per / n + 11); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  c.restore();
}
function docAt(c, x, y, s, fn, sy = 1, sh = 1) {
  c.save(); c.translate(x, y); c.scale(s, s * sy); c.translate(-DW / 2, -DH / 2);
  card(c, 0, 0, DW, DH, { r: 18, shadow: sh, blur: 60, dy: 30 }); fn(); c.restore();
}
const TILES = [
  { key: 'schemes', t: 12.72, title: 'Government schemes', sub: 'Startup India & ministries', icon: iBuilding },
  { key: 'funding', t: 13.40, title: 'Funding opportunities', sub: 'Investor & fund access', icon: iCoin },
  { key: 'patent', t: 14.40, title: 'Patent benefits', sub: '80% fee rebate · fast-track', icon: iPatent },
  { key: 'procure', t: 15.84, title: 'Procurement relaxations', sub: 'EMD exemption · relaxed criteria', icon: iTender },
];
const TR = (i) => ({ x: i % 2 ? 545 : 70, y: i < 2 ? 872 : 1128, w: 445, h: 232 });
const HUB = { x: 540, y: 628, r: 96 };
function sStory(c, w) {
  const n = w < 4.6 ? 1 : w < 9.8 ? 2 : 3;
  bgLight(c, n); chrome(c, n);
  heads(c, w, [0, 1, 2, 3]);
  const cam = 1 + .03 * ez(seg(w, 11.4, 19.4)); c.save(); c.translate(540, 1110); c.scale(cam, cam); c.translate(-540, -1110);
  // —— the incorporation certificate: rises out of a mask, is stamped, steps left to make room ——
  const pin = E(w, -0.33, .55, eo), pl = E(w, 1.48, .6), knife = seg(w, 9.80, 9.97), coll = E(w, 9.97, .25);
  const shake = w > .55 && w < .9 ? Math.sin((w - .55) * 90) * 9 * (1 - seg(w, .55, .9)) : 0;
  const ix = lerp(540, L_.x, pl) + shake * .4, iy = lerp(955, L_.y, pl) + shake, is = lerp(.92, L_.s, pl);
  if (coll < 1 && pin > 0) {
    c.save(); c.beginPath(); c.rect(0, 0, W, 1345); c.clip();
    docAt(c, ix, iy + (1 - pin) * 900, is * lerp(.96, 1, pin), () => docInc(c, DW, DH, seg(w, .44, .66)), 1 - coll);
    c.restore();
    if (knife > 0 && coll < 1) { c.save(); c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(60, L_.y); c.lineTo(lerp(60, 525, knife), L_.y); c.globalAlpha = 1 - coll; c.stroke(); c.restore(); }
  }
  // labels under the pair
  const lab = (x, t0, t1, title, sub) => { const p = E(w, t0, .45), q = E(w, t1, .3); rise(c, title, x, 1290, 36, PO(700, 36), C.ink, p, q, 'center'); rise(c, sub, x, 1328, 18, JB(700, 17), C.mute, E(w, t0 + .08, .45), q, 'center', 3); };
  { const p = E(w, 1.85, .4) * (1 - E(w, 4.5, .2)); if (p > 0) chip(c, 'Registered', L_.x, 1284, p, { fill: C.green, icon: (c2, x, y, s) => gCheck(c2, x, y, s, '#fff', 1) }); }
  lab(L_.x, 4.62, 9.86, 'Registration', 'MCA · COMPANIES ACT');
  { const p = E(w, 3.40, .4) * (1 - E(w, 5.9, .2)); if (p > 0) chip(c, 'Recognised?', R_.x, 1284, p, { fill: 'rgba(245,184,0,.16)', stroke: C.yellow, color: '#8A6800' }); }
  // —— the empty slot, then the DPIIT certificate rises into it ——
  const sw = DW * R_.s, sh = DH * R_.s, sx = R_.x - sw / 2, sy = R_.y - sh / 2;
  const dIn = E(w, 5.80, .55, eo);
  if (w > 2.15 && dIn < 1) { c.save(); c.globalAlpha = 1 - dIn; dashRect(c, sx, sy, sw, sh, 14, E(w, 2.18, .75, x => x), '#9AA8C8');
    rise(c, 'STARTUP INDIA', R_.x, R_.y - 120, 18, JB(700, 18), C.mute, E(w, 2.5, .4), 0, 'center', 4); c.restore();
    const q = E(w, 3.40, .45), qo = E(w, 5.70, .2); if (q > 0 && qo < 1) { c.save(); c.translate(R_.x, R_.y + Math.sin(w * 4) * 6); const k = back(q) * (1 - qo); c.scale(k, k);
      c.shadowColor = 'rgba(245,184,0,.45)'; c.shadowBlur = 30; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fillStyle = C.yellow; c.fill(); c.shadowColor = 'transparent';
      txt(c, '?', 0, 32, PO(800, 92), C.ink, 'center'); c.restore(); } }
  // rec doc position: slot → centre → morph into the hub badge
  const toC = E(w, 9.95, .5), mo = E(w, 10.95, .5);
  const rx = lerp(R_.x, 540, toC), ry = lerp(R_.y, 905, toC), rs = lerp(R_.s, .78, toC);
  if (dIn > 0 && mo < 1) {
    c.save(); if (toC <= 0) { c.beginPath(); c.rect(sx - 40, sy - 40, sw + 80, sh + 50); c.clip(); }
    if (mo <= 0) docAt(c, rx, ry + (1 - dIn) * (sh + 60), rs, () => docRec(c, DW, DH, seg(w, 7.38, 7.75)));
    c.restore();
  }
  if (mo > 0) {   // morph: rect → circle, paper → navy, contents swap
    const cx = lerp(rx, HUB.x, mo), cy = lerp(ry, HUB.y, mo), ww = lerp(DW * rs, HUB.r * 2, mo), hh = lerp(DH * rs, HUB.r * 2, mo), r = lerp(14, HUB.r, mo);
    c.save(); c.shadowColor = 'rgba(14,27,71,.22)'; c.shadowBlur = 40; c.shadowOffsetY = 16; rr(c, cx - ww / 2, cy - hh / 2, ww, hh, r);
    const k = clamp(mo * 1.6); c.fillStyle = `rgb(${lerp(255, 14, k)},${lerp(255, 27, k)},${lerp(255, 71, k)})`; c.fill(); c.shadowColor = 'transparent';
    if (mo < .3) { c.save(); rr(c, cx - ww / 2, cy - hh / 2, ww, hh, r); c.clip(); c.globalAlpha = 1 - mo / .3; c.translate(cx, cy); c.scale(ww / DW, hh / DH); c.translate(-DW / 2, -DH / 2); docRec(c, DW, DH, 1); c.restore(); }
    if (mo > .35) { const a = seg(mo, .35, .85); c.globalAlpha = a; c.beginPath(); c.arc(cx, cy, r - 9, 0, 7); c.lineWidth = 6; c.strokeStyle = C.yellow; c.stroke();
      gCheck(c, cx - r * .62, cy - r * .62, r * 1.24, '#fff', a, 12); }
    c.restore();
    // the hub keeps a soft pulse while the benefits arrive
    if (mo >= 1) { const pu = (w - 11.5) % 1.2 / 1.2; if (w > 11.5) { c.save(); c.globalAlpha = (1 - pu) * .35; c.beginPath(); c.arc(HUB.x, HUB.y, HUB.r + 10 + pu * 50, 0, 7); c.lineWidth = 3; c.strokeStyle = C.yellow; c.stroke(); c.restore(); } }
    chip(c, 'DPIIT-recognised startup', HUB.x, HUB.y + HUB.r + 46, E(w, 11.36, .4), { font: PO(600, 24), h: 48, fill: '#fff', color: C.ink, shadow: 1 });
  }
  // the "≠" between the two documents
  const ne = E(w, 8.42, .42), neo = E(w, 9.82, .22);
  if (ne > 0 && neo < 1) { c.save(); c.translate(540, 930 - (1 - clamp(ne * 1.4)) * 80); const k = back(ne) * (1 - neo); c.scale(k, k);
    c.shadowColor = 'rgba(14,27,71,.3)'; c.shadowBlur = 30; c.shadowOffsetY = 10; c.beginPath(); c.arc(0, 0, 64, 0, 7); c.fillStyle = C.yellow; c.fill(); c.shadowColor = 'transparent';
    c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); txt(c, '≠', 0, 26, PO(800, 82), C.ink, 'center'); c.restore(); }
  lab(R_.x, 7.42, 9.86, 'Recognition', 'DPIIT · STARTUP INDIA');
  // —— benefits: a connector draws from the hub to each tile, the tile wipes in on its keyword ——
  if (w > 12) TILES.forEach((T, i) => drawTile(c, w, T, i));
  c.restore();
}
function drawTile(c, w, T, i) {
  const R = TR(i), a = T.t, pc = seg(w, a - .38, a - .02), pt = E(w, a - .06, .42, eo);
  // connector: down from the hub label, across, down into the tile
  const x0 = HUB.x, y0 = HUB.y + HUB.r + 72, ym = 846, x1 = R.x + R.w / 2, y1 = R.y;
  // upper tiles: down, across, down; lower tiles: down the gutter between the columns, then sideways into the tile
  const pts = i < 2 ? [[x0, y0], [x0, ym], [x1, ym], [x1, y1]] : [[x0, y0], [x0, ym], [530, ym], [530, R.y + R.h / 2], [i === 2 ? R.x + R.w : R.x, R.y + R.h / 2]];
  if (pc > 0) { let L = 0; const seglen = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seglen.push(d); L += d; }
    let rem = L * pc; c.save(); c.strokeStyle = C.ink; c.globalAlpha = .55; c.lineWidth = 2.5; c.setLineDash([2, 9]); c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length && rem > 0; k++) { const d = Math.min(rem, seglen[k - 1]), f = d / seglen[k - 1]; c.lineTo(lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)); rem -= d; }
    c.stroke(); c.restore(); }
  if (pt <= 0) return;
  c.save(); c.beginPath(); c.rect(R.x - 40, R.y - 40, R.w + 80, (R.h + 80) * pt); c.clip(); c.translate(0, (1 - pt) * 30);
  card(c, R.x, R.y, R.w, R.h, { r: 28 });
  rr(c, R.x + 24, R.y + 24, 104, 104, 26); c.fillStyle = C.tint; c.fill();
  const ip = back(E(w, a + .12, .4)); c.save(); c.translate(R.x + 76, R.y + 76); c.scale(ip, ip);
  T.icon(c, -38, -38, 76, C.ink, C.yellow, T.key === 'patent' ? w * 1.2 : 0); c.restore();
  txt(c, T.title, R.x + 26, R.y + 178, PO(700, T.title.length > 21 ? 27 : 30), C.ink);
  txt(c, T.sub, R.x + 26, R.y + 210, PO(500, 18), C.mute);
  const mx = R.x + 160, my = R.y + 26;
  if (T.key === 'schemes') ['Seed Fund Scheme', 'Fund of Funds', 'Ministry schemes'].forEach((s, k) => {
    const p = E(w, a + .25 + k * .16, .3); if (p <= 0) return; c.save(); c.globalAlpha = p; c.translate((1 - p) * 20, 0);
    rr(c, mx, my + k * 36, 262, 30, 15); c.fillStyle = C.tint; c.fill(); txt(c, s, mx + 14, my + k * 36 + 21, PO(600, 17), C.ink2);
    c.beginPath(); c.arc(mx + 244, my + k * 36 + 14, 9, 0, 7); c.fillStyle = C.green; c.fill(); gCheck(c, mx + 235, my + k * 36 + 5, 18, '#fff', 1, 2.6); c.restore(); });
  if (T.key === 'funding') { const p = seg(w, a + .2, a + 1.1); [36, 54, 72, 98].forEach((h, k) => { const hh = h * ez(clamp(p * 4 - k * .7)); rr(c, R.x + 250 + k * 40, my + 104 - hh, 26, hh, 6); c.fillStyle = k === 3 ? C.yellow : '#C9D3EA'; c.fill(); });
    if (p > .75) { const k = ez(seg(p, .75, 1)); c.save(); c.strokeStyle = C.ink; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(R.x + 250, my + 70); c.lineTo(lerp(R.x + 250, R.x + 400, k), lerp(my + 70, my + 2, k)); c.stroke(); c.restore(); } }
  if (T.key === 'patent') { const p = E(w, a + .25, .8, eio), v = Math.round(80 * p); txt(c, `${v}%`, R.x + R.w - 26, my + 72, PO(800, 66), C.blue, 'right', -2); txt(c, 'FEE REBATE', R.x + R.w - 26, my + 100, JB(700, 14), C.mute, 'right', 3); }
  if (T.key === 'procure') ['Prior turnover', 'Prior experience'].forEach((s, k) => {
    const y = my + 8 + k * 50, on = E(w, 17.52 + k * .2, .25);
    txt(c, s, R.x + 190, y + 24, PO(600, 18), C.ink2);
    const tx = R.x + R.w - 92; rr(c, tx, y + 4, 64, 32, 16); c.fillStyle = on > .5 ? C.yellow : '#D5DBE8'; c.fill();
    c.beginPath(); c.arc(tx + 16 + 32 * on, y + 20, 12, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(14,27,71,.15)'; c.stroke(); });
  c.restore();
  badgeCheck(c, R.x + R.w - 8, R.y + 8, 22, E(w, 18.62 + i * .09, .32));
}
// ———————————————————— scene 4: the 2026 limit (dark keynote stage) ————————————————————
const CARD4 = { x: 80, y: 600, w: 920, h: 700 };
function sLimit(c, w) {
  bgDark(c, 1 + .4 * E(w, 23.7, .6)); chrome(c, 4, 1);
  heads(c, w, [4]);
  const cam = 1 + .035 * E(w, 22.4, 3.3, x => x); c.save(); c.translate(540, 1000); c.scale(cam, cam); c.translate(-540, -1000);
  // giant 2026: digits climb in one by one, then the whole numeral shrinks into the card's tag
  const g = E(w, 22.20, .5), f = PO(800, 300), s = '2026', tot = tw(c, s, f, -8);
  const tagX = CARD4.x + CARD4.w - 100, tagY = CARD4.y + 70;
  if (g < 1) {
    const cx = lerp(540, tagX, g), cy = lerp(1000, tagY, g), k = lerp(1, .1, g);
    c.save(); c.translate(cx, cy); c.scale(k, k); let x = -tot / 2;
    for (let i = 0; i < 4; i++) { const ch = s[i], cw = tw(c, ch, f, -8), p = E(w, 19.86 + i * .06, .42);
      c.save(); c.beginPath(); c.rect(x - 10, -260, cw + 20, 330); c.clip(); txt(c, ch, x, 100 + (1 - p) * 330, f, '#fff', 'left', -8); c.restore(); x += cw; }
    c.restore();
    const q = E(w, 22.1, .3);
    rise(c, 'DPIIT NOTIFICATION · 04 FEB 2026', 540, 780, 20, JB(700, 20), 'rgba(255,255,255,.62)', E(w, 20.3, .45), q, 'center', 4);
    rise(c, 'G.S.R. 108(E)', 540, 1170, 20, JB(700, 20), 'rgba(255,255,255,.45)', E(w, 20.5, .45), q, 'center', 4);
    const rp = E(w, 21.38, .4) * (1 - q); if (rp > 0) chip(c, 'Regular startups', 540, 1250, rp, { fill: 'rgba(255,255,255,.08)', stroke: 'rgba(255,255,255,.35)', lw: 1.5, font: PO(600, 28), h: 58 });
  }
  // the limit card expands from the centre
  const ce = E(w, 22.36, .5, eo);
  if (ce > 0) {
    const { x, y, w: cw, h: ch } = CARD4, hw = cw / 2 * lerp(.55, 1, ce), hh = ch / 2 * lerp(.04, 1, ce), cx = x + cw / 2, cy = y + ch / 2;
    c.save(); rr(c, cx - hw, cy - hh, hw * 2, hh * 2, 36); c.clip();
    card(c, x, y, cw, ch, { r: 36, dark: 1, fill: '#121D44', grad: (() => { const gg = c.createLinearGradient(0, y, 0, y + ch); gg.addColorStop(0, 'rgba(255,255,255,.05)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); return gg; })() });
    txt(c, 'TURNOVER LIMIT', x + 54, y + 84, JB(700, 20), 'rgba(255,255,255,.6)', 'left', 4);
    txt(c, 'REGULAR STARTUPS', x + 54, y + 116, JB(700, 16), 'rgba(255,255,255,.38)', 'left', 4);
    if (g >= 1) { pill(c, tagX - 62, tagY - 26, 124, 52, 'rgba(245,184,0,.12)', C.yellow, 2); txt(c, '2026', tagX, tagY + 11, PO(800, 30), C.yellow, 'center'); }
    // value: 100 → 200 on "badhakar", locks on "200 crore"
    const wf = Math.round((w + OFF) * 30) / 30 - OFF, rp = E(wf, 23.10, .62, eio), v = lerp(100, 200, rp), lock = E(w, 23.70, .35);
    const nf = PO(800, 168), digits = String(Math.round(v)).padStart(3, ' '), slot = tw(c, '0', nf, -4), rw = tw(c, '₹', nf, -4);
    c.save(); const bump = lock > 0 && lock < 1 ? 1 + .06 * Math.sin(lock * Math.PI) : 1; c.translate(x + 54, y + 330); c.scale(bump, bump);
    if (lock > 0) { c.shadowColor = `rgba(245,184,0,${.55 * lock})`; c.shadowBlur = 50; }
    const ncol = lock > .3 ? C.yellow : '#fff'; txt(c, '₹', 0, 0, nf, ncol, 'left', -4);
    for (let k = 0; k < 3; k++) txt(c, digits[k], rw + slot * (k + .5), 0, nf, ncol, 'center');
    txt(c, ' Cr', rw + slot * 3, 0, nf, ncol, 'left', -4); c.restore();
    // the old value, struck through
    const op = E(w, 23.85, .4); if (op > 0) { const s0 = 'earlier ₹100 Cr', ow = tw(c, s0, JB(600, 22), 1); rise(c, s0, x + 56, y + 392, 22, JB(600, 22), 'rgba(255,255,255,.5)', op, 0, 'left', 1);
      const pre = tw(c, 'earlier ', JB(600, 22), 1), sk = E(w, 24.15, .3, x2 => x2); c.save(); c.strokeStyle = C.red; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 56 + pre - 4, y + 384); c.lineTo(x + 56 + pre - 4 + (ow - pre + 6) * sk, y + 384); c.stroke(); c.restore(); }
    // gauge
    const gx = x + 54, gw = cw - 108, gy = y + 470, toX = val => gx + gw * val / 250;
    rr(c, gx, gy, gw, 24, 12); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
    const gr = c.createLinearGradient(gx, 0, toX(v), 0); gr.addColorStop(0, '#3E5BE0'); gr.addColorStop(1, lock > .3 ? C.yellow : C.sky);
    rr(c, gx, gy, toX(v) - gx, 24, 12); c.fillStyle = gr; c.fill();
    c.save(); c.shadowColor = lock > .3 ? 'rgba(245,184,0,.8)' : 'rgba(91,123,255,.8)'; c.shadowBlur = 24; c.beginPath(); c.arc(toX(v), gy + 12, 19, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
    for (const tv of [0, 50, 100, 150, 200, 250]) { const tx = toX(tv); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(tx - 1, gy + 34, 2, 12);
      txt(c, `₹${tv}`, tx, gy + 76, JB(600, 18), tv === 200 && lock > .3 ? C.yellow : 'rgba(255,255,255,.45)', tv === 0 ? 'left' : tv === 250 ? 'right' : 'center'); }
    // light sweep on the lock
    if (lock > 0 && lock < 1) { const sx2 = lerp(x - 300, x + cw + 300, E(w, 23.70, .8, x2 => x2)); c.save(); c.globalCompositeOperation = 'lighter';
      const sg = c.createLinearGradient(sx2 - 160, 0, sx2 + 160, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.12)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(x, y, cw, ch); c.restore(); }
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 54, y + 590, cw - 108, 1.5);
    rise(c, 'IN ANY FINANCIAL YEAR', x + 54, y + 640, 19, JB(700, 19), 'rgba(255,255,255,.6)', E(w, 24.35, .4), 0, 'left', 3);
    rise(c, 'DEEP TECH: ₹300 CR', x + cw - 54, y + 640, 19, JB(700, 19), 'rgba(255,255,255,.4)', E(w, 24.5, .4), 0, 'right', 3);
    c.restore();
  }
  c.restore();
}
// ———————————————————— scene 5: who may be eligible ————————————————————
const ROWS = [
  { t: 27.40, title: 'Innovation', s1: 'New products, processes', s2: 'or services', icon: 'bulb' },
  { t: 28.00, title: 'Improvement', s1: 'Better products, processes', s2: 'or services', icon: 'box' },
  { t: 29.02, title: 'Scalable model', s1: 'High potential for jobs', s2: 'or wealth creation', icon: 'bars' },
];
function rowIcon(c, w, R, x, y, s) {
  if (R.icon === 'bulb') iBulb(c, x, y, s, C.ink, C.yellow, E(w, R.t + .2, .35));
  if (R.icon === 'box') iBoxUp(c, x, y, s, C.ink, C.yellow, E(w, R.t + .15, .5));
  if (R.icon === 'bars') iBars(c, x, y, s, C.ink, C.yellow, E(w, R.t + .1, .9, x2 => x2));
}
function sElig(c, w) {
  bgLight(c, 5); chrome(c, 5); heads(c, w, [5]);
  const cam = 1 + .025 * ez(seg(w, 29.6, 33.9)); c.save(); c.translate(515, 900); c.scale(cam, cam); c.translate(-515, -900);
  const yb = E(w, 26.22, .45), ybo = E(w, 27.12, .3);
  if (yb > 0 && ybo < 1) { c.save(); c.translate(540, 880 - ybo * 120); const k = back(yb) * (1 - ybo); c.scale(k, k); c.globalAlpha = 1 - ybo;
    card(c, -300, -150, 600, 300, { r: 34 }); c.beginPath(); c.arc(-170, 0, 82, 0, 7); c.fillStyle = C.tint; c.fill();
    c.fillStyle = C.ink; rr(c, -222, -26, 104, 72, 12); c.fill(); c.lineWidth = 7; c.strokeStyle = C.ink; rr(c, -196, -46, 52, 26, 8); c.stroke(); c.fillStyle = C.yellow; c.fillRect(-180, -4, 20, 16);
    txt(c, 'YOUR', -50, -16, JB(700, 22), C.mute, 'left', 5); txt(c, 'business', -52, 40, PO(800, 58), C.ink); c.restore(); }
  const rf = E(w, 31.38, .5);
  ROWS.forEach((R, i) => {
    const p = E(w, R.t - .08, .42, eo); if (p <= 0) return;
    const full = { x: 70, y: 522 + i * 262, w: 890, h: 236 }, comp = { x: 70, y: 520 + i * 86, w: 890, h: 74 };
    const x = full.x, y = lerp(full.y, comp.y, rf), h = lerp(full.h, comp.h, rf), ww = full.w;
    c.save(); c.beginPath(); c.rect(x - 40, y - 40, (ww + 80) * p, h + 90); c.clip(); c.translate(-(1 - p) * 60, 0);
    card(c, x, y, ww, h, { r: lerp(30, 22, rf) });
    if (rf < .5) { const a = 1 - rf * 2; c.globalAlpha = a;
      rr(c, x + 28, y + 28, 180, 180, 32); c.fillStyle = C.tint; c.fill(); rowIcon(c, w, R, x + 48, y + 48, 140);
      txt(c, String(i + 1).padStart(2, '0'), x + ww - 34, y + 56, JB(700, 22), C.mute, 'right', 2);
      rise(c, R.title, x + 244, y + 108, 48, PO(700, 48), C.ink, E(w, R.t + .05, .4));
      rise(c, R.s1, x + 246, y + 152, 24, PO(500, 24), C.mute, E(w, R.t + .14, .4)); rise(c, R.s2, x + 246, y + 184, 24, PO(500, 24), C.mute, E(w, R.t + .2, .4)); }
    else { c.globalAlpha = (rf - .5) * 2; rowIcon(c, w, R, x + 18, y + 10, 54); txt(c, R.title, x + 92, y + 48, PO(700, 30), C.ink);
    }
    c.restore();
    if (rf > .6) badgeCheck(c, x + ww - 40, y + 37, 20, E(w, 31.72 + i * .09, .3));
    if (i > 0 && rf < .5) { const op = E(w, R.t - .12, .3) * (1 - rf * 2); if (op > 0) chip(c, 'OR', 196, 522 + i * 262 - 13, op, { font: JB(700, 17), ls: 3, h: 40, pad: 18 }); }
  });
  // also required: entity, age, turnover
  const cp = E(w, 31.72, .45, eo);
  if (cp > 0) {
    const x = 70, y = 800, ww = 890, h = 400; c.save(); c.beginPath(); c.rect(x - 40, y - 30, ww + 80, (h + 80) * cp); c.clip(); c.translate(0, (1 - cp) * 30);
    card(c, x, y, ww, h, { r: 30 });
    txt(c, 'ALSO REQUIRED', x + 40, y + 62, JB(700, 19), C.mute, 'left', 4); c.fillStyle = C.line; c.fillRect(x + 40, y + 84, ww - 80, 1.5);
    [['Pvt Ltd · LLP · Partnership · Co-op', 'Registered in India'], ['Up to 10 years old', 'Deep tech: up to 20 years'], ['Turnover up to ₹200 Cr', 'In any financial year']].forEach(([a, b], k) => {
      const ry = y + 150 + k * 92, tp = E(w, 31.95 + k * .2, .3);
      rr(c, x + 40, ry - 34, 44, 44, 12); c.lineWidth = 3; c.strokeStyle = tp > .2 ? C.green : '#B9C3D9'; c.stroke(); if (tp > 0) { c.fillStyle = `rgba(30,155,106,${tp})`; c.fill(); gCheck(c, x + 40, ry - 34, 44, '#fff', tp, 5); }
      rise(c, a, x + 108, ry - 4, 30, PO(600, 30), C.ink, E(w, 31.85 + k * .2, .4)); rise(c, b, x + 108, ry + 26, 20, PO(500, 20), C.mute, E(w, 31.92 + k * .2, .4));
    });
    c.restore();
    const rp = E(w, 32.62, .4);
    if (rp > 0) chip(c, 'May be eligible for recognition', 515, 1262, rp, { fill: C.yellow, color: C.ink, font: PO(700, 30), h: 70, pad: 32, shadow: 1, icon: (c2, x2, y2, s) => gCheck(c2, x2, y2, s, C.ink, 1) });
  }
  c.restore();
}
// ———————————————————— scene 6: benefits are not automatic ————————————————————
function sCond(c, w) {
  bgLight(c, 6); chrome(c, 6); heads(c, w, [6]);
  const cam = 1 + .03 * ez(seg(w, 38.4, 41.4)); c.save(); c.translate(540, 1050); c.scale(cam, cam); c.translate(-540, -1050);
  const bp = E(w, 34.22, .45);
  if (bp > 0) { c.save(); c.translate(HUB.x, 612); const k = back(bp); c.scale(k * .9, k * .9);
    c.shadowColor = 'rgba(14,27,71,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.beginPath(); c.arc(0, 0, HUB.r, 0, 7); c.fillStyle = C.ink; c.fill(); c.shadowColor = 'transparent';
    c.beginPath(); c.arc(0, 0, HUB.r - 9, 0, 7); c.lineWidth = 6; c.strokeStyle = C.yellow; c.stroke(); gCheck(c, -HUB.r * .62, -HUB.r * .62, HUB.r * 1.24, '#fff', 1, 12); c.restore(); }
  chip(c, 'Recognised startup', HUB.x, 735, E(w, 34.40, .4), { font: PO(600, 24), h: 48, fill: '#fff', color: C.ink, shadow: 1 });
  // the "automatic" switch: flips on, then snaps back off on "nahi hai"
  const tp = E(w, 35.20, .42, eo), on = E(w, 35.66, .28) * (1 - E(w, 37.52, .2)), sh = w > 37.55 && w < 38 ? Math.sin((w - 37.55) * 70) * 10 * (1 - seg(w, 37.55, 38)) : 0;
  if (tp > 0) { const x = 250 + sh, y = 800, ww = 580, h = 104; c.save(); c.beginPath(); c.rect(x - 40, y - 40, ww + 80, (h + 80) * tp); c.clip();
    card(c, x, y, ww, h, { r: 52 }); txt(c, 'Automatic benefits', x + 40, y + 64, PO(600, 30), C.ink);
    const tx = x + ww - 148; rr(c, tx, y + 24, 112, 56, 28); c.fillStyle = on > .5 ? C.yellow : '#D5DBE8'; c.fill();
    c.beginPath(); c.arc(tx + 28 + 56 * on, y + 52, 21, 0, 7); c.fillStyle = '#fff'; c.shadowColor = 'rgba(14,27,71,.25)'; c.shadowBlur = 8; c.fill(); c.restore(); }
  // two locked doors
  const sides = [{ t: 36.30, x: 70, title: 'Funding', sub: 'SCHEMES · INVESTORS', icon: iCoin, rows: ['Scheme or fund criteria', 'Separate application', 'Approval by the fund'] },
    { t: 36.78, x: 545, title: 'Tax exemption', sub: 'SECTION 80-IAC', icon: iPercent, rows: ['IMB certificate', '80-IAC conditions', 'Separate approval'] }];
  const blocked = E(w, 37.60, .3);
  sides.forEach((S, i) => {
    const cx = S.x + 222, dc = seg(w, 35.95 + i * .1, 36.45 + i * .1);
    if (dc > 0) { c.save(); c.strokeStyle = C.ink; c.globalAlpha = .5; c.lineWidth = 2.5; c.setLineDash([2, 9]); c.lineCap = 'round'; c.beginPath(); c.moveTo(540, 904);
      const L1 = 46, L2 = Math.abs(cx - 540), L3 = 40, L = L1 + L2 + L3; let r = dc * L;
      c.lineTo(540, 904 + Math.min(r, L1)); r -= L1; if (r > 0) { c.lineTo(540 + Math.sign(cx - 540) * Math.min(r, L2), 950); r -= L2; } if (r > 0) c.lineTo(cx, 950 + Math.min(r, L3)); c.stroke(); c.restore();
      // a signal dot runs towards the door and stops at the lock
      const dp = E(w, 36.95, .62, eio); if (dp > 0) { const px = lerp(540, cx, clamp(dp * 1.25)), py = dp < .8 ? 950 : lerp(950, 990, (dp - .8) * 5); c.beginPath(); c.arc(px, py, 9, 0, 7); c.fillStyle = blocked > 0 ? C.red : C.yellow; c.fill(); } }
    const p = E(w, S.t - .06, .42, eo); if (p <= 0) return;
    const x = S.x, y = 990, ww = 445, h = lerp(140, 340, E(w, 38.80, .45)), lsh = w > 37.6 && w < 38 ? Math.sin((w - 37.6) * 80) * 5 * (1 - seg(w, 37.6, 38)) : 0;
    c.save(); c.beginPath(); c.rect(x - 40, y - 30, ww + 80, (h + 80) * p); c.clip(); c.translate(0, (1 - p) * 30);
    card(c, x, y, ww, h, { r: 28 }); rr(c, x + 24, y + 24, 92, 92, 24); c.fillStyle = C.tint; c.fill(); S.icon(c, x + 36, y + 36, 68);
    txt(c, S.title, x + 134, y + 70, PO(700, S.title.length > 9 ? 29 : 32), C.ink); txt(c, S.sub, x + 136, y + 100, JB(700, 13), C.mute, 'left', 2);
    iLock(c, x + ww - 76 + lsh, y + 22, 54, blocked > .3 ? C.red : C.ink, C.yellow, 0, '#fff');
    c.beginPath(); rr(c, x, y, ww, h, 28); c.clip();
    c.fillStyle = C.line; c.fillRect(x + 24, y + 136, ww - 48, 1.5);
    const sc = E(w, 39.98 + i * .06, .35); if (sc > 0) chip(c, 'SEPARATE CONDITIONS', x + 24 + 125, y + 170, sc, { font: JB(700, 14), ls: 2, h: 34, pad: 16, fill: 'rgba(245,184,0,.16)', stroke: C.yellow, color: '#8A6800', lw: 1.5 });
    S.rows.forEach((s, k) => { const rp = E(w, 38.92 + i * .08 + k * .14, .35); if (rp <= 0) return; const ry = y + 230 + k * 38;
      c.save(); c.globalAlpha = rp; rr(c, x + 26, ry - 19, 22, 22, 6); c.lineWidth = 2.5; c.strokeStyle = '#9AA8C8'; c.stroke(); c.restore();
      rise(c, s, x + 62, ry, 22, PO(500, 22), C.ink2, rp); });
    c.restore();
  });
  const xp = E(w, 37.60, .35); if (xp > 0) chip(c, 'Not automatic', 540, 950, xp, { fill: C.red, font: PO(700, 26), h: 56, shadow: 1, icon: (c2, x, y, s) => gCross(c2, x, y, s, '#fff', 1) });
  c.restore();
}
// ———————————————————— scene 7: Elbow Grease guides you ————————————————————
const STEPS = [
  { t: 43.30, title: 'Eligibility assessment', sub: 'Criteria check & fit review', icon: iSearch },
  { t: 44.62, title: 'Documentation', sub: 'Proofs, write-up & uploads', icon: iDocs },
  { t: 45.76, title: 'Application', sub: 'Filing on the Startup India portal', icon: iForm },
];
function logoDisc(c, cx, cy, r, ring = 1) {
  if (r < 1) return;
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 40; c.shadowOffsetY = 16;
  const g = c.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#D6DFF2');
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
  if (ring > 0) { c.beginPath(); c.arc(cx, cy, r - r * .05, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); c.lineWidth = r * .06; c.strokeStyle = C.yellow; c.stroke(); }
  const im = IMG.mono; if (im) { const iw = r * 1.42, ih = iw * im.height / im.width; c.drawImage(im, cx - iw / 2, cy - ih / 2 + r * .02, iw, ih); }
  c.restore();
}
function sEG(c, w) {
  bgNavy(c, w);
  const din = E(w, 41.70, .5, eo), sh = E(w, 42.55, .5);
  const cx = lerp(540, 132, sh), cy = lerp(780, 318, sh), r = lerp(170, 62, sh) * back(din);
  if (din > 0) { c.save(); c.beginPath(); c.arc(cx, cy, Math.max(1, r * 1.2), 0, 7); c.clip(); logoDisc(c, cx, cy, r, E(w, 41.9, .6)); c.restore(); }
  const wm = IMG.wordW; if (wm) { const ww = lerp(640, 330, sh), wh = ww * wm.height / wm.width, wx = lerp(540 - ww / 2, 214, sh), wy = lerp(1000, 318 - wh / 2, sh), p = E(w, 41.92, .5);
    c.save(); c.beginPath(); c.rect(wx - 10, wy - 10, ww + 20, wh + 20); c.clip(); c.drawImage(wm, wx, wy + (1 - p) * (wh + 30), ww, wh); c.restore(); }
  // the yellow guide line through the three steps (seen in the gaps between the cards)
  const lx = 170, ys = STEPS.map((_, i) => 480 + i * 262 + 110);
  const l1 = E(w, 44.40, .3, x => x), l2 = E(w, 45.55, .3, x => x);
  c.save(); c.strokeStyle = C.yellow; c.lineWidth = 6; c.lineCap = 'round';
  if (l1 > 0) { c.beginPath(); c.moveTo(lx, ys[0]); c.lineTo(lx, lerp(ys[0], ys[1], l1)); c.stroke(); }
  if (l2 > 0) { c.beginPath(); c.moveTo(lx, ys[1]); c.lineTo(lx, lerp(ys[1], ys[2], l2)); c.stroke(); } c.restore();
  STEPS.forEach((S, i) => {
    const p = E(w, S.t - .06, .42, eo); if (p <= 0) return;
    const x = 70, y = 480 + i * 262, ww = 890, h = 220;
    c.save(); c.beginPath(); c.rect(x - 40, y - 40, (ww + 80) * p, h + 90); c.clip(); c.translate(-(1 - p) * 60, 0);
    const glow = w > 47.0 ? Math.max(0, 1 - Math.abs((w - 47.15) / .8 * 3 - i) ) : 0;
    card(c, x, y, ww, h, { r: 30, dark: 1, shadow: 1.2, border: glow > 0 ? `rgba(245,184,0,${.3 + .7 * glow})` : 'rgba(14,27,71,.05)', lw: glow > 0 ? 3 : 1.5 });
    c.beginPath(); c.arc(x + 100, y + 110, 66, 0, 7); c.fillStyle = C.tint; c.fill(); S.icon(c, x + 56, y + 66, 88, C.ink, C.yellow, E(w, S.t + .2, .5));
    txt(c, `STEP 0${i + 1}`, x + 196, y + 76, JB(700, 17), C.mute, 'left', 4);
    txt(c, S.title, x + 194, y + 126, PO(700, 38), C.ink); txt(c, S.sub, x + 196, y + 164, PO(500, 22), C.mute);
    const mx = x + ww - 96, my = y + 110;
    if (i === 0) { const pr = E(w, S.t + .3, .85, eio); c.lineWidth = 9; c.beginPath(); c.arc(mx, my, 46, 0, 7); c.strokeStyle = '#E4E9F3'; c.stroke();
      c.beginPath(); c.arc(mx, my, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); c.strokeStyle = pr >= 1 ? C.green : C.blue2; c.lineCap = 'round'; c.stroke();
      if (pr < 1) txt(c, `${Math.round(pr * 100)}%`, mx, my + 8, JB(800, 22), C.ink, 'center'); else gCheck(c, mx - 30, my - 30, 60, C.green, E(w, S.t + 1.15, .3), 7); }
    if (i === 1) { for (let k = 0; k < 3; k++) { const dp = E(w, S.t + .25 + k * .14, .3, eo); if (dp <= 0) continue; c.save(); c.translate(mx - 30 + k * 16 + (1 - dp) * 70, my - 44 + k * 8); c.globalAlpha = dp;
        rr(c, 0, 0, 56, 72, 8); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#B6C2DB'; c.stroke(); c.fillStyle = '#DCE3F0'; for (const yy of [18, 30, 42]) c.fillRect(10, yy, 34, 5); c.restore(); }
      badgeCheck(c, mx + 50, my - 52, 18, E(w, S.t + .8, .3), C.green, '#fff'); }
    if (i === 2) { const pr = E(w, S.t + .25, .6, eio), done = E(w, 46.62, .3); rr(c, mx - 78, my - 44, 156, 14, 7); c.fillStyle = '#E4E9F3'; c.fill(); rr(c, mx - 78, my - 44, 156 * pr, 14, 7); c.fillStyle = C.blue2; c.fill();
      const press = w > 46.42 && w < 46.62 ? .92 : 1; c.save(); c.translate(mx, my + 14); c.scale(press, press); rr(c, -78, -22, 156, 48, 24); c.fillStyle = done > .5 ? C.green : C.ink; c.fill();
      txt(c, done > .5 ? 'Filed' : 'Submit', done > .5 ? 10 : 0, 10, PO(700, 22), '#fff', 'center'); if (done > .5) gCheck(c, -52, -16, 32, '#fff', 1, 4); c.restore(); }
    c.restore();
  });
  // the guide: a light runs down the line through every step
  if (w > 47.05) { const gp = ((w - 47.05) / 1.0) % 1.3; if (gp < 1) { const yy = lerp(ys[0], ys[2], eio(gp)); c.save(); c.shadowColor = 'rgba(245,184,0,.9)'; c.shadowBlur = 30; c.beginPath(); c.arc(lx, yy, 12, 0, 7); c.fillStyle = '#FFE58A'; c.fill(); c.restore(); } }
  const tp = E(w, 47.05, .45); if (tp > 0) { const s1 = 'We ', s2 = 'guide', s3 = ' you, step by step', f = PO(700, 40), tot = tw(c, s1 + s2 + s3, f); let x = 540 - tot / 2;
    c.save(); c.beginPath(); c.rect(0, 1230, W, 70); c.clip(); const dy = (1 - tp) * 50;
    txt(c, s1, x, 1280 + dy, f, '#fff'); x += tw(c, s1, f); txt(c, s2, x, 1280 + dy, f, C.yellow); x += tw(c, s2, f); txt(c, s3, x, 1280 + dy, f, '#fff'); c.restore(); }
}
// ———————————————————— scene 8: the question, then the closing ————————————————————
const ASK = { x: 110, y: 590, w: 860, h: 640 };
function sAsk(c, w) {
  bgLight(c, 8); chrome(c, 8); heads(c, w, [7]);
  const p = E(w, 48.45, .45, eo); if (p <= 0) return;
  const { x, y, w: ww, h } = ASK; c.save(); c.beginPath(); c.rect(x - 40, y - 40, ww + 80, (h + 80) * p); c.clip(); c.translate(0, (1 - p) * 30);
  card(c, x, y, ww, h, { r: 34 });
  txt(c, 'ELIGIBILITY CHECK', x + 44, y + 70, JB(700, 19), C.mute, 'left', 4); txt(c, 'Your business', x + 44, y + 122, PO(700, 40), C.ink);
  c.fillStyle = C.line; c.fillRect(x + 44, y + 152, ww - 88, 1.5);
  ['Innovation · improvement · scale', 'Entity type', 'Age of the business', 'Turnover'].forEach((s, k) => { const rp = E(w, 48.62 + k * .1, .35); if (rp <= 0) return; const ry = y + 222 + k * 104;
    c.save(); c.globalAlpha = rp; rr(c, x + 44, ry - 34, 48, 48, 13); c.lineWidth = 3; c.strokeStyle = '#B9C3D9'; c.stroke();
    const qa = E(w, 49.40 + k * .08, .3); if (qa > 0) { c.globalAlpha = rp * qa; txt(c, '?', x + 68, ry + 2, PO(800, 32), C.yellow, 'center'); } c.restore();
    rise(c, s, x + 116, ry, 32, PO(600, 32), C.ink, rp); rr(c, x + 116, ry + 22, 260 - k * 30, 10, 5); c.fillStyle = '#E6EBF4'; c.fill(); });
  c.restore();
  const q = E(w, 49.32, .42); if (q > 0) { c.save(); c.translate(x + ww - 30, y + 20); const k = back(q); c.scale(k, k); c.rotate(.12 * (1 - q));
    c.shadowColor = 'rgba(245,184,0,.5)'; c.shadowBlur = 30; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fillStyle = C.yellow; c.fill(); c.shadowColor = 'transparent'; txt(c, '?', 0, 30, PO(800, 88), C.ink, 'center'); c.restore(); }
}
function sCTA(c, w) {
  bgNavy(c, w);
  const din = E(w, 50.36, .55);
  logoDisc(c, 540, 560, 150 * back(din), E(w, 50.5, .7)); if (din <= 0) return;
  const wm = IMG.wordW; if (wm) { const ww = 660, wh = ww * wm.height / wm.width, wx = 540 - ww / 2, wy = 760, p = E(w, 50.58, .5); c.save(); c.beginPath(); c.rect(wx - 10, wy - 10, ww + 20, wh + 20); c.clip(); c.drawImage(wm, wx, wy + (1 - p) * (wh + 30), ww, wh); c.restore(); }
  // the comment box: STARTUP is typed, then sent
  const bp = E(w, 50.74, .45, eo); if (bp > 0) {
    const x = 110, y = 920, ww = 860, h = 124, hw = ww / 2 * lerp(.3, 1, bp); c.save(); rr(c, 540 - hw, y, hw * 2, h, 62); c.clip();
    const sent = E(w, 51.92, .3);
    card(c, x, y, ww, h, { r: 62, border: sent > 0 ? C.yellow : 'rgba(255,255,255,.2)', lw: sent > 0 ? 4 : 1.5, shadow: 1.3, dark: 1 });
    c.beginPath(); c.arc(x + 62, y + 62, 36, 0, 7); c.fillStyle = C.tint; c.fill(); c.beginPath(); c.arc(x + 62, y + 52, 12, 0, 7); c.fillStyle = '#8D9AC0'; c.fill(); c.beginPath(); c.arc(x + 62, y + 84, 20, Math.PI, 0); c.fill();
    const word = 'STARTUP', n = Math.min(7, Math.max(0, Math.floor((w - 51.0) / .085) + 1)), s = w < 51.0 ? '' : word.slice(0, n);
    if (!s) txt(c, 'Add a comment…', x + 124, y + 76, PO(500, 32), '#9AA6C4'); else txt(c, s, x + 124, y + 78, PO(800, 40), C.ink, 'left', 2);
    if (w < 51.9 && (w * 2.2) % 1 < .6) { const cxp = x + 128 + (s ? tw(c, s, PO(800, 40), 2) : 0); c.fillStyle = C.blue2; c.fillRect(cxp, y + 40, 3, 46); }
    const press = w > 51.78 && w < 51.92 ? .86 : 1; c.save(); c.translate(x + ww - 66, y + 62); c.scale(press, press);
    c.beginPath(); c.arc(0, 0, 42, 0, 7); c.fillStyle = sent > .5 ? C.green : C.yellow; c.fill(); if (sent > .5) gCheck(c, -26, -26, 52, '#fff', sent, 6); else iSend(c, -24, -24, 48, C.ink); c.restore();
    c.restore();
  }
  // the call to action and the disclaimer
  const cp = E(w, 51.40, .45); if (cp > 0) { c.save(); c.translate(540, 1162); const k = back(cp); c.scale(k, k);
    c.shadowColor = 'rgba(245,184,0,.45)'; c.shadowBlur = 40; pill(c, -380, -58, 760, 116, C.yellow); c.shadowColor = 'transparent';
    txt(c, 'Comment “STARTUP”', 0, 20, PO(800, 56), C.ink, 'center', -1);
    const sp = ((w - 52.2) / 2.4) % 1; if (w > 52.2 && sp < .5) { c.save(); rr(c, -380, -58, 760, 116, 58); c.clip(); c.globalCompositeOperation = 'lighter'; const sx = lerp(-520, 520, sp * 2); const g = c.createLinearGradient(sx - 90, 0, sx + 90, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-380, -58, 760, 116); c.restore(); }
    c.restore(); }
  rise(c, 'to check your eligibility', 540, 1282, 36, PO(500, 36), 'rgba(255,255,255,.92)', E(w, 51.62, .45), 0, 'center');
  ['Independent business consultancy.', 'Not affiliated with DPIIT or the Government of India.', 'Recognition is subject to DPIIT approval.'].forEach((s, k) =>
    rise(c, s, 540, 1342 + k * 30, 20, PO(500, 20), 'rgba(255,255,255,.58)', E(w, 52.2 + k * .07, .45), 0, 'center'));
}
// ———————————————————— the cut: which scene(s) and how they meet ————————————————————
function clipCircle(c, cx, cy, r) { c.beginPath(); c.arc(cx, cy, Math.max(.1, r), 0, 7); c.clip(); }
function wipeEdge(c, x0, y0, x1, y1) { c.save(); c.strokeStyle = C.yellow; c.lineWidth = 10; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
export function draw(c, w) {
  // 3 → 4: the dark stage expands out of the hub badge
  if (w < 19.40) return sStory(c, w);
  if (w < 19.92) { sStory(c, w); const p = E(w, 19.40, .52); c.save(); clipCircle(c, HUB.x, HUB.y, p * 2300); sLimit(c, w); c.restore(); return; }
  // 4 → 5: the light page wipes up with a yellow edge
  if (w < 25.68) return sLimit(c, w);
  if (w < 26.12) { sLimit(c, w); const p = E(w, 25.68, .44), y = H * (1 - p); c.save(); c.beginPath(); c.rect(0, y, W, H - y); c.clip(); sElig(c, w); c.restore(); wipeEdge(c, 0, y, W, y); return; }
  // 5 → 6: hard pan by one page
  if (w < 33.84) return sElig(c, w);
  if (w < 34.30) { const p = E(w, 33.84, .46); c.save(); c.translate(-W * p, 0); sElig(c, w); c.restore(); c.save(); c.translate(W * (1 - p), 0); sCond(c, w); c.restore(); return; }
  // 6 → 7: the navy brand page rises from the bottom
  if (w < 41.28) return sCond(c, w);
  if (w < 41.72) { sCond(c, w); const p = E(w, 41.28, .44), y = H * (1 - p); c.save(); c.beginPath(); c.rect(0, y, W, H - y); c.clip(); sEG(c, w); c.restore(); wipeEdge(c, 0, y, W, y); return; }
  // 7 → 8: the light page slides in from the left
  if (w < 48.32) return sEG(c, w);
  if (w < 48.74) { sEG(c, w); const p = E(w, 48.32, .42), x = W * p; c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); sAsk(c, w); c.restore(); wipeEdge(c, x, 0, x, H); return; }
  // 8a → 8b: the checklist card expands into the closing frame
  if (w < 50.32) return sAsk(c, w);
  if (w < 50.80) { sAsk(c, w); const p = E(w, 50.32, .48, eio); const x = lerp(ASK.x, 0, p), y = lerp(ASK.y, 0, p), ww = lerp(ASK.w, W, p), hh = lerp(ASK.h, H, p);
    c.save(); rr(c, x, y, ww, hh, lerp(34, 0, p)); c.clip(); sCTA(c, w); c.restore(); return; }
  return sCTA(c, w);
}
// is the caption area (y ≈ 1480) on a dark background at voice time w?
export function darkAt(w) {
  if (w >= 19.40 && w < 25.68) return w > 19.6;
  if (w >= 25.68 && w < 26.12) return (H * (1 - E(w, 25.68, .44))) > 1500;
  if (w >= 41.28 && w < 48.32) return w > 41.36;
  if (w >= 48.32 && w < 48.74) return W * E(w, 48.32, .42) < 520;
  if (w >= 50.32) return w > 50.55;
  return false;
}
// ———————————————————— sound events (voice time) ————————————————————
export function events() {
  const ev = [], e = (t, type, o = {}) => ev.push({ t, type, ...o });
  e(-0.30, 'rise'); e(.50, 'stamp'); e(1.48, 'swish'); e(1.85, 'pop', { k: 0 }); e(2.18, 'draw', { d: .75 }); e(3.42, 'pop', { k: 2, big: 1 }); e(4.62, 'tick', { k: 0 });
  e(5.80, 'slide'); e(7.40, 'seal'); e(8.42, 'pop', { k: 4, big: 1 }); e(9.80, 'knife'); e(9.95, 'swish'); e(10.95, 'morph'); e(11.36, 'pop', { k: 1 });
  TILES.forEach((T, i) => { e(T.t - .38, 'draw', { d: .36 }); e(T.t - .02, 'tile', { k: i }); });
  e(17.52, 'toggle', { k: 0 }); e(17.72, 'toggle', { k: 1 }); [0, 1, 2, 3].forEach(i => e(18.64 + i * .09, 'tick', { k: i }));
  e(19.38, 'whoosh', { big: 1 }); [0, 1, 2, 3].forEach(i => e(19.88 + i * .06, 'thunk', { k: i })); e(20.30, 'type'); e(21.38, 'pop', { k: 3 });
  e(22.20, 'swish'); e(22.36, 'expand'); e(23.10, 'riser', { d: .62 }); e(23.70, 'hit'); e(24.15, 'knife'); e(24.35, 'tick', { k: 2 });
  e(25.66, 'whoosh'); e(26.22, 'pop', { k: 1 }); ROWS.forEach((R, i) => { e(R.t - .08, 'tile', { k: i }); if (i) e(R.t - .12, 'pop', { k: 5 + i }); }); e(27.62, 'ping', { k: 0 }); e(28.15, 'rise'); e(29.10, 'bars');
  e(31.38, 'swish'); [0, 1, 2].forEach(i => e(31.72 + i * .09, 'tick', { k: i })); e(31.72, 'slide'); [0, 1, 2].forEach(i => e(31.98 + i * .2, 'tick', { k: 3 + i })); e(32.62, 'chime');
  e(33.82, 'whoosh'); e(34.22, 'pop', { k: 0, big: 1 }); e(35.20, 'slide'); e(35.66, 'toggle', { k: 2 }); e(35.95, 'draw', { d: .5 }); e(36.24, 'tile', { k: 0 }); e(36.72, 'tile', { k: 1 });
  e(37.52, 'toggleOff'); e(37.60, 'error'); e(37.62, 'lock'); [0, 1, 2, 3, 4, 5].forEach(i => e(38.92 + (i % 3) * .14 + (i > 2 ? .08 : 0), 'tick', { k: i % 3 })); e(39.98, 'pop', { k: 2 });
  e(41.26, 'whoosh'); e(41.70, 'brand'); e(42.55, 'swish'); STEPS.forEach((S, i) => e(S.t - .06, 'tile', { k: i })); e(44.42, 'ding'); e(44.95, 'paper'); e(45.05, 'paper'); e(46.42, 'click'); e(46.62, 'ding'); e(47.05, 'shimmer');
  e(48.30, 'whoosh'); [0, 1, 2, 3].forEach(i => e(48.62 + i * .1, 'tick', { k: i })); e(49.32, 'pop', { k: 4, big: 1 }); e(50.32, 'expand');
  e(50.50, 'brand'); for (let i = 0; i < 7; i++) e(51.0 + i * .085, 'key'); e(51.40, 'pop', { k: 0, big: 1 }); e(51.84, 'send'); e(52.20, 'tick', { k: 2 });
  return ev.sort((a, b) => a.t - b.t);
}
