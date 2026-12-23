// FSSAI Registration & Licensing reel — Swiss Motion + Dark Keynote (the Startup India v2 grammar). Every time below is VOICE time (seconds into
// vo_final/voiceover.mp3, from the supplied word timestamps); OFF = 0, so film time = voice time. main.js maps film time → voice time (w = t − OFF).
import { W, H, C, clamp, seg, lerp, ez, eo, eio, back, E, hash, PO, JB, rr, card, txt, tw, rise, pill, chip, gCheck, gCross, badgeCheck,
  iCoin, iBars, iDocs, iForm, iSend, iSearch, iBoxUp, iLock } from './kit.js';
import { iCloche, iBread, iCup, iPlate, iShop, iScaleUp, iGrid, iLicence, iQuery, iHourglass, iRefresh, iPhone, iMail, iGlobe, iInfo, iWarn, docLic } from './kit2.js';

let IMG = {};
export const OFF = 0, VO_LEN = 50.53, END_HOLD = 0;
export const DUR = +(OFF + VO_LEN + END_HOLD).toFixed(2);
export function init(images) { IMG = images; }

// ———————————————————— backgrounds (same as Startup India v2) ————————————————————
function bgLight(c, n) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F3F5F9'); g.addColorStop(1, '#E6EAF2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(540, 760, 60, 540, 760, 980); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.lineWidth = 1;
  for (let x = 0; x <= W; x += 45) { c.strokeStyle = x % 180 === 0 ? 'rgba(14,27,71,.075)' : 'rgba(14,27,71,.04)'; c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let y = 0; y <= H; y += 45) { c.strokeStyle = y % 180 === 0 ? 'rgba(14,27,71,.075)' : 'rgba(14,27,71,.04)'; c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  if (n) { c.save(); c.font = PO(800, 330); c.textAlign = 'right'; c.lineWidth = 2; c.strokeStyle = 'rgba(14,27,71,.07)'; c.strokeText(String(n).padStart(2, '0'), 1050, 1700); c.restore(); }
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
  const s = ((w * .18) % 1.6) - .3; c.save(); c.globalCompositeOperation = 'lighter';
  const b = c.createLinearGradient(W * s - 400, 0, W * s + 400, H * .6); b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(.5, 'rgba(255,255,255,.035)'); b.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = b; c.fillRect(0, 0, W, H); c.restore();
}
function chrome(c, n, dark) {
  const im = dark ? IMG.wordW : IMG.word; if (im) { const h = 40, ww = h * im.width / im.height; c.drawImage(im, 66, 168, ww, h); }
  txt(c, `${String(n).padStart(2, '0')} / 07`, 1012, 200, JB(700, 20), dark ? 'rgba(255,255,255,.55)' : C.mute, 'right', 3);
}
// ———————————————————— headline system ————————————————————
const HEADS = [
  { a: -0.2, b: 3.18, pill: '01 · FOOD BUSINESS', L: [[['Starting a ', 0]], [['food business', 1], ['?', 0]]], hi: 0.55 },
  { a: 3.30, b: 9.05, pill: '02 · THE RISK', L: [[['Without the right ', 0]], [['FSSAI ', 0], ['licence', 1]]], hi: 5.72 },
  { a: 9.36, b: 16.00, pill: '03 · WHAT CAN STALL', L: [[['Queries and ', 0], ['delays', 1]]], hi: 14.80 },
  { a: 16.14, b: 20.48, pill: '04 · THE RIGHT LICENCE', L: [[['Three ', 0], ['factors', 1], [' decide', 0]]], hi: 17.54 },
  { a: 20.34, la: 20.52, b: 24.92, pill: '04 · THE RIGHT LICENCE', L: [[['Three licence ', 0], ['levels', 1]]], hi: 21.0, dark: 1 },
  { a: 37.40, b: 43.86, pill: '06 · NEW · RENEW · UPGRADE', L: [[['New. Renew. ', 0], ['Upgrade.', 1]]], hi: 41.62 },
  { a: 43.96, b: 47.96, pill: '07 · YOUR TURN', L: [[['Which ', 0], ['licence', 1], [' fits?', 0]]], hi: 46.86 },
];
const HS = 78, HB = 408, HL = 90, HX = 66;
function heads(c, w, which) {
  for (const i of which) {
    const h = HEADS[i]; if (w < h.a - .05 || w > h.b + .05) continue;
    const prev = HEADS[i - 1], next = HEADS[i + 1];
    const pillIn = prev && prev.pill === h.pill && Math.abs(prev.b - h.a) < .2 ? 1 : E(w, h.a, .4);
    const pillOut = next && next.pill === h.pill && Math.abs(next.a - h.b) < .2 ? 0 : E(w, h.b - .3, .3);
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
// small helpers
function reveal(c, x, y, ww, hh, p, fn, drop = 30) { if (p <= 0) return; c.save(); c.beginPath(); c.rect(x - 40, y - 40, ww + 80, (hh + 80) * p); c.clip(); c.translate(0, (1 - p) * drop); fn(); c.restore(); }
function dashRect(c, x, y, w, h, r, p, col, lw = 4) {
  const per = 2 * (w + h - 4 * r) + 2 * Math.PI * r, n = Math.floor(per / 22);
  c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
  const pt = d => {
    const sides = [[x + r, y, 1, 0, w - 2 * r], [x + w, y + r, 0, 1, h - 2 * r], [x + w - r, y + h, -1, 0, w - 2 * r], [x, y + h - r, 0, -1, h - 2 * r]];
    const arcs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
    for (let i = 0; i < 4; i++) { const [sx, sy, dx, dy, l] = sides[i]; if (d <= l) return [sx + dx * d, sy + dy * d]; d -= l; const al = Math.PI / 2 * r; if (d <= al) { const [cx, cy, a0] = arcs[i]; const a = a0 + d / r; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; } d -= al; }
    return [x + r, y];
  };
  for (let i = 0; i < n * p; i++) { const a = pt(i * per / n), b = pt(i * per / n + 11); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  c.restore();
}
function dotted(c, pts, p, col = C.ink, al = .55) {
  if (p <= 0) return; let L = 0; const sl = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); sl.push(d); L += d; }
  let rem = L * p; c.save(); c.strokeStyle = col; c.globalAlpha = al; c.lineWidth = 2.5; c.setLineDash([2, 9]); c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let k = 1; k < pts.length && rem > 0; k++) { const d = Math.min(rem, sl[k - 1]), f = d / sl[k - 1]; c.lineTo(lerp(pts[k - 1][0], pts[k][0], f), lerp(pts[k - 1][1], pts[k][1], f)); rem -= d; }
  c.stroke(); c.restore();
}
const plate = (c, x, y, s, r = 26) => { rr(c, x, y, s, s, r); c.fillStyle = C.tint; c.fill(); };

// ———————————————————— scenes 1–3: the food business, the risk, what stalls (one light page) ————————————————————
const BIZ = [
  { t: 0.10, title: 'Cloud kitchen', sub: 'DELIVERY-LED', icon: iCloche },
  { t: 1.06, title: 'Bakery', sub: 'BREADS & SWEETS', icon: iBread },
  { t: 1.70, title: 'Café', sub: 'BEVERAGES & BITES', icon: iCup },
  { t: 2.38, title: 'Restaurant', sub: 'DINE-IN & TAKEAWAY', icon: iPlate },
];
const BT = i => ({ x: i % 2 ? 545 : 70, y: i < 2 ? 590 : 950, w: 465, h: 330 });
function drawBiz(c, w, T, i) {
  const R = BT(i), pt = E(w, T.t - .06, .46, eo), gone = E(w, 2.96 + i * .05, .45, eio);
  if (pt <= 0 || gone >= 1) return;
  const cx = R.x + R.w / 2, cy = R.y + R.h / 2;
  c.save(); c.translate(lerp(cx, 540, gone), lerp(cy, 930, gone)); const k = lerp(1, .35, gone); c.scale(k, k); c.globalAlpha = 1 - gone; c.translate(-cx, -cy);
  c.save(); c.beginPath(); c.rect(R.x - 40, R.y - 40, R.w + 80, (R.h + 80) * pt); c.clip(); c.translate(0, (1 - pt) * 30);
  card(c, R.x, R.y, R.w, R.h, { r: 30 });
  plate(c, R.x + 30, R.y + 30, 150, 32); const ip = back(E(w, T.t + .14, .42)); c.save(); c.translate(R.x + 105, R.y + 105); c.scale(ip, ip); T.icon(c, -52, -52, 104, C.ink, C.yellow, w * 2); c.restore();
  txt(c, String(i + 1).padStart(2, '0'), R.x + R.w - 32, R.y + 58, JB(700, 22), C.mute, 'right', 2);
  rise(c, T.title, R.x + 32, R.y + 252, 44, PO(700, 44), C.ink, E(w, T.t + .08, .4));
  rise(c, T.sub, R.x + 34, R.y + 296, 17, JB(700, 17), C.mute, E(w, T.t + .16, .4), 0, 'left', 3);
  c.restore(); c.restore();
}
const SC = { x: 90, y: 590, w: 900, h: 700 };   // the business card (scene 2)
function sBusiness(c, w) {
  const p = E(w, 3.32, .52, eo), kn = seg(w, 9.04, 9.2), coll = E(w, 9.2, .22);
  if (p <= 0 || coll >= 1) return;
  const shake = w > 8.44 && w < 8.9 ? Math.sin((w - 8.44) * 95) * 10 * (1 - seg(w, 8.44, 8.9)) : 0;
  const { x, y, w: ww, h } = SC;
  c.save(); c.translate(shake, 0); c.translate(540, y + h / 2); c.scale(1, 1 - coll); c.translate(-540, -(y + h / 2));
  reveal(c, x, y, ww, h, p, () => {
    card(c, x, y, ww, h, { r: 34 });
    plate(c, x + 40, y + 40, 116, 28); const ip = back(E(w, 3.55, .4)); c.save(); c.translate(x + 98, y + 98); c.scale(ip, ip); iShop(c, -42, -42, 84); c.restore();
    txt(c, 'Your food business', x + 184, y + 92, PO(700, 44), C.ink); txt(c, 'GETTING READY TO OPEN', x + 186, y + 128, JB(700, 17), C.mute, 'left', 3);
    c.fillStyle = C.line; c.fillRect(x + 40, y + 188, ww - 80, 1.5);
    // the empty FSSAI slot
    const sx = x + 50, sy = y + 236, sw = ww - 100, sh = 230, bad = E(w, 8.10, .3);
    dashRect(c, sx, sy, sw, sh, 24, E(w, 3.34, .8, t => t), bad > .5 ? C.red : '#9AA8C8');
    rise(c, 'FSSAI REGISTRATION / LICENCE', x + ww / 2, sy + 74, 22, JB(700, 22), bad > .5 ? C.red : C.mute, E(w, 4.08, .45), E(w, 8.2, .2), 'center', 4);
    rise(c, 'REQUIRED BEFORE YOU START', x + ww / 2, sy + 110, 17, JB(700, 17), C.mute, E(w, 4.8, .45), E(w, 8.3, .2), 'center', 3);
    const q = E(w, 5.0, .45), qo = E(w, 8.30, .2);
    if (q > 0 && qo < 1) { c.save(); c.translate(x + ww / 2, sy + 158 + Math.sin(w * 4) * 5); const k = back(q) * (1 - qo) * .8; c.scale(k, k);
      c.shadowColor = 'rgba(245,184,0,.45)'; c.shadowBlur = 26; c.beginPath(); c.arc(0, 0, 54, 0, 7); c.fillStyle = C.yellow; c.fill(); c.shadowColor = 'transparent'; txt(c, '?', 0, 24, PO(800, 70), C.ink, 'center'); c.restore(); }
    // opening-day strip: setup → staff → menu → open; moves while the slot stays empty
    const ty = y + 590, tx0 = x + 100, tx1 = x + ww - 100, pr = E(w, 6.18, 1.15, eio), labs = ['SETUP', 'STAFF', 'MENU', 'OPEN'];
    const sp = E(w, 5.9, .4); if (sp > 0) { c.save(); c.globalAlpha = sp; c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = '#E3E8F1'; c.beginPath(); c.moveTo(tx0, ty); c.lineTo(tx1, ty); c.stroke();
      c.strokeStyle = C.yellow; c.beginPath(); c.moveTo(tx0, ty); c.lineTo(lerp(tx0, tx1, pr), ty); c.stroke();
      labs.forEach((l, k) => { const nx = lerp(tx0, tx1, k / 3), on = pr >= k / 3 - .001; c.beginPath(); c.arc(nx, ty, 17, 0, 7); c.fillStyle = on ? (k === 3 ? (bad > .5 ? C.red : C.ink) : C.ink) : '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = on ? (k === 3 && bad > .5 ? C.red : C.ink) : '#C3CDE6'; c.stroke();
        txt(c, l, nx, ty + 56, JB(700, 16), k === 3 && bad > .5 ? C.red : C.ink2, 'center', 3); });
      c.restore(); }
  });
  // the stamp
  const sp = E(w, 8.44, .26, eo);
  if (sp > 0) { c.save(); c.translate(x + ww / 2 - 6, y + 236 + 115); c.rotate(-.1); const k = lerp(1.7, 1, sp); c.scale(k, k); c.globalAlpha = clamp(sp * 4) * .95;
    c.lineWidth = 8; c.strokeStyle = C.red; rr(c, -250, -62, 500, 124, 18); c.stroke(); c.lineWidth = 3; rr(c, -236, -49, 472, 98, 11); c.stroke();
    txt(c, 'LEGAL RISK', 0, 22, PO(800, 64), C.red, 'center', 4);
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 44; i++) { c.beginPath(); c.arc((hash(i) - .5) * 480, (hash(i + 50) - .5) * 110, 1 + hash(i + 9) * 2.6, 0, 7); c.fill(); } c.restore(); }
  c.restore();
  if (kn > 0 && coll < 1) { c.save(); c.strokeStyle = C.ink; c.lineWidth = 3; c.globalAlpha = 1 - coll; c.beginPath(); c.moveTo(60, y + h / 2); c.lineTo(lerp(60, 1020, kn), y + h / 2); c.stroke(); c.restore(); }
}
const AC = { x: 90, y: 560, w: 900, h: 566 };   // the application (scene 3)
function sApplication(c, w) {
  const p = E(w, 9.40, .52, eo); if (p <= 0) return;
  const { x, y, w: ww, h } = AC;
  reveal(c, x, y, ww, h, p, () => {
    card(c, x, y, ww, h, { r: 34 });
    plate(c, x + 36, y + 30, 92, 24); iForm(c, x + 52, y + 46, 60);
    txt(c, 'FSSAI application', x + 152, y + 76, PO(700, 40), C.ink); txt(c, 'ONLINE FORM · LICENCE TYPE & DOCUMENTS', x + 154, y + 108, JB(700, 15), C.mute, 'left', 3);
    c.fillStyle = C.line; c.fillRect(x + 36, y + 142, ww - 72, 1.5);
    // row A: licence category — picked wrongly
    txt(c, 'LICENCE CATEGORY', x + 40, y + 190, JB(700, 16), C.mute, 'left', 4);
    const cat = E(w, 9.72, .4), bad = E(w, 10.12, .3);
    const fy = y + 208; rr(c, x + 40, fy, ww - 80, 76, 16); c.fillStyle = bad > .5 ? 'rgba(216,70,75,.07)' : '#F6F8FC'; c.fill(); c.lineWidth = bad > .5 ? 3 : 1.5; c.strokeStyle = bad > .5 ? C.red : '#D5DBE8'; c.stroke();
    if (cat > 0) { c.save(); c.globalAlpha = cat; txt(c, 'Basic Registration', x + 70, fy + 49, PO(600, 30), C.ink); c.restore(); }
    if (bad > 0) { c.save(); c.translate(x + ww - 70, fy + 38); const k = back(bad); c.scale(k, k); const lab = 'Wrong category', f = PO(700, 22), cw = tw(c, lab, f) + 70;
      rr(c, -cw, -26, cw + 30, 52, 26); c.fillStyle = C.red; c.fill(); gCross(c, -cw + 14, -18, 36, '#fff', bad); txt(c, lab, -cw + 54, 8, f, '#fff'); c.restore(); }
    // row B: documents — three in, two missing
    txt(c, 'DOCUMENTS', x + 40, y + 342, JB(700, 16), C.mute, 'left', 4);
    for (let k = 0; k < 5; k++) { const dx = x + 40 + k * 74, dy = y + 360, have = k < 3, t0 = 10.62 + k * .12, dp = E(w, t0, .35, eo);
      if (have) { if (dp > 0) { c.save(); c.translate(dx, dy + (1 - dp) * 40); c.globalAlpha = dp; rr(c, 0, 0, 58, 76, 8); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#B6C2DB'; c.stroke(); c.fillStyle = '#DCE3F0'; for (const yy of [18, 30, 42]) c.fillRect(11, yy, 36, 5); c.restore();
          badgeCheck(c, dx + 50, dy + 8, 14, E(w, t0 + .25, .3), C.green, '#fff'); } }
      else { const ep = E(w, 10.98, .4); if (ep > 0) { c.save(); c.globalAlpha = ep; rr(c, dx, dy, 58, 76, 8); c.setLineDash([6, 7]); c.lineWidth = 3; c.strokeStyle = bad > 0 ? '#E6A93A' : '#B6C2DB'; c.stroke(); txt(c, '?', dx + 29, dy + 52, PO(800, 36), '#E6A93A', 'center'); c.restore(); } } }
    const inc = E(w, 11.56, .35); if (inc > 0) { c.save(); c.translate(x + ww - 40, y + 398); const k = back(inc); c.scale(k, k); const lab = 'Incomplete', f = PO(700, 22), cw = tw(c, lab, f) + 56;
      rr(c, -cw, -26, cw, 52, 26); c.fillStyle = 'rgba(245,184,0,.18)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = C.yellow; c.stroke(); txt(c, lab, -cw + 26, 8, f, '#8A6800'); c.restore(); }
    txt(c, '3 / 5', x + ww - 40, y + 342, JB(700, 18), C.mute, 'right', 3);
    // row C: submit
    const press = w > 13.22 && w < 13.46 ? .94 : 1, sub = E(w, 13.20, .35);
    if (sub > 0) { c.save(); c.translate(x + ww / 2, y + 484); c.scale(press, press); rr(c, -ww / 2 + 40, -34, ww - 80, 68, 34); c.fillStyle = w > 13.46 ? C.green : C.ink; c.fill();
      txt(c, w > 13.46 ? 'Submitted' : 'Submit application', 0, 10, PO(700, 28), '#fff', 'center'); c.restore(); }
  });
  // the two consequences
  const tiles = [{ x: 70, t: 13.98, title: 'Queries raised', sub: 'Clarifications sought', k: 'q' }, { x: 545, t: 14.74, title: 'Delays', sub: 'Processing takes longer', k: 'd' }];
  tiles.forEach((T, i) => {
    const R = { x: T.x, y: 1166, w: 445, h: 222 }, a = T.t, pc = seg(w, a - .5, a - .1), pt = E(w, a - .06, .42, eo);
    dotted(c, [[x + ww / 2, y + h], [x + ww / 2, 1146], [R.x + R.w / 2, 1146], [R.x + R.w / 2, R.y]], pc);
    reveal(c, R.x, R.y, R.w, R.h, pt, () => {
      card(c, R.x, R.y, R.w, R.h, { r: 28 }); plate(c, R.x + 24, R.y + 24, 104, 26);
      const ip = back(E(w, a + .12, .4)); c.save(); c.translate(R.x + 76, R.y + 76); c.scale(ip, ip);
      if (T.k === 'q') iQuery(c, -38, -38, 76, C.ink, C.yellow, Math.sin(w * 7) * .08 * clamp(1 - (w - a) / 1.4)); else iHourglass(c, -38, -38, 76, C.ink, C.yellow, E(w, a + .2, 1.6, t => t) % 1);
      c.restore();
      txt(c, T.title, R.x + 26, R.y + 178, PO(700, 32), C.ink); txt(c, T.sub, R.x + 26, R.y + 210, PO(500, 20), C.mute);
      if (T.k === 'q') ['Is the category right?', 'Please attach the proof'].forEach((s, k) => { const rp = E(w, a + .25 + k * .22, .32); if (rp <= 0) return; c.save(); c.globalAlpha = rp; c.translate((1 - rp) * 20, 0);
        rr(c, R.x + 156, R.y + 26 + k * 46, 262, 38, 19); c.fillStyle = C.tint; c.fill(); txt(c, s, R.x + 172, R.y + 51 + k * 46, PO(600, 17), C.ink2); c.restore(); });
      else { const bp = seg(w, a + .2, a + 1.3), bx0 = R.x + 156, by0 = R.y + 72; rr(c, bx0, by0, 262, 16, 8); c.fillStyle = '#E3E8F1'; c.fill();
        rr(c, bx0, by0, 262 * clamp(bp * .52), 16, 8); c.fillStyle = C.blue2; c.fill();
        const ex = E(w, a + .9, .9, eio); c.save(); c.strokeStyle = C.red; c.lineWidth = 4; c.setLineDash([2, 9]); c.lineCap = 'round'; c.beginPath(); c.moveTo(bx0 + 262 * .52, by0 + 8); c.lineTo(bx0 + 262 * .52 + 105 * ex, by0 + 8); c.stroke(); c.restore();
        rise(c, 'WAITING…', bx0, by0 + 56, 16, JB(700, 16), C.mute, E(w, a + .5, .4), 0, 'left', 4); }
    });
    const wp = E(w, a + .62, .32); if (wp > 0) { c.save(); c.translate(R.x + R.w - 40, R.y + R.h - 40); const k = back(wp); c.scale(k, k); iWarn(c, -22, -22, 44); c.restore(); }
  });
}
function sStory(c, w) {
  const n = w < 3.3 ? 1 : w < 9.36 ? 2 : 3;
  bgLight(c, n); chrome(c, n); heads(c, w, [0, 1, 2]);
  BIZ.forEach((T, i) => drawBiz(c, w, T, i));
  sBusiness(c, w); sApplication(c, w);
}
// ———————————————————— scene 4a: three factors decide the licence ————————————————————
const FACT = [
  { t: 16.20, title: 'Kind of business', sub: 'Restaurant · bakery · café · cloud kitchen', icon: iShop },
  { t: 17.54, title: 'Annual turnover', sub: 'Yearly revenue of the business', icon: iCoin },
  { t: 18.52, title: 'Operating scale', sub: 'Size and scope of operations', icon: iScaleUp },
];
const FY = i => 540 + i * 222;
function sFactors(c, w) {
  bgLight(c, 4); chrome(c, 4); heads(c, w, [3]);
  FACT.forEach((F, i) => {
    const p = E(w, F.t - .08, .46, eo), x = 70, y = FY(i), ww = 940, h = 188; if (p <= 0) return;
    c.save(); c.beginPath(); c.rect(x - 40, y - 40, (ww + 80) * p, h + 90); c.clip(); c.translate(-(1 - p) * 60, 0);
    card(c, x, y, ww, h, { r: 32 }); plate(c, x + 28, y + 24, 140, 32);
    const ip = back(E(w, F.t + .1, .4)); c.save(); c.translate(x + 98, y + 94); c.scale(ip, ip); F.icon(c, -48, -48, 96, C.ink, C.yellow); c.restore();
    rise(c, F.title, x + 200, y + 92, 46, PO(700, 46), C.ink, E(w, F.t, .4)); rise(c, F.sub, x + 202, y + 138, 23, PO(500, 23), C.mute, E(w, F.t + .1, .4));
    txt(c, String(i + 1).padStart(2, '0'), x + ww - 34, y + 54, JB(700, 22), C.mute, 'right', 2);
    c.restore();
    if (i > 0) { const op = E(w, F.t - .1, .3); if (op > 0) chip(c, 'AND', 540, y - 17, op, { font: JB(700, 16), ls: 3, h: 38, pad: 18 }); }
  });
  // together they decide the level
  const dp = E(w, 19.54, .5); if (dp > 0) { const y0 = FY(2) + 188; dotted(c, [[540, y0 + 8], [540, y0 + 50]], dp, C.ink, .55);
    chip(c, 'decide your licence level', 540, y0 + 96, E(w, 19.76, .4), { fill: C.yellow, color: C.ink, font: PO(700, 28), h: 64, pad: 30, shadow: 1, icon: (c2, x, y, s) => gCheck(c2, x, y, s, C.ink, 1) }); }
}
// ———————————————————— scene 4b: the three licence levels (dark keynote stage) ————————————————————
const LV = [
  { t: 20.62, name: 'Basic Registration', band: 'UP TO ₹1.5 CR', tag: '01' },
  { t: 21.96, name: 'State Licence', band: 'ABOVE ₹1.5 CR · UP TO ₹50 CR', tag: '02' },
  { t: 22.92, name: 'Central Licence', band: 'ABOVE ₹50 CR', tag: '03' },
];
const LC = { x: 80, y: 540, w: 920, h: 730 };
function sLevels(c, w) {
  bgDark(c, 1 + .3 * E(w, 22.9, .6)); chrome(c, 4, 1); heads(c, w, [4]);
  const cam = 1 + .03 * E(w, 20.6, 4.3, t => t); c.save(); c.translate(540, 900); c.scale(cam, cam); c.translate(-540, -900);
  const { x, y, w: cw, h: ch } = LC, ce = E(w, 20.40, .5, eo);
  if (ce > 0) {
    const hw = cw / 2 * lerp(.6, 1, ce), hh = ch / 2 * lerp(.05, 1, ce), cx = x + cw / 2, cy = y + ch / 2;
    c.save(); rr(c, cx - hw, cy - hh, hw * 2, hh * 2, 36); c.clip();
    card(c, x, y, cw, ch, { r: 36, dark: 1, fill: '#121D44', grad: (() => { const gg = c.createLinearGradient(0, y, 0, y + ch); gg.addColorStop(0, 'rgba(255,255,255,.05)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); return gg; })() });
    txt(c, 'ANNUAL TURNOVER · BANDS', x + 54, y + 80, JB(700, 20), 'rgba(255,255,255,.62)', 'left', 4);
    txt(c, 'RESTAURANTS · BAKERIES · SIMILAR · FROM 1 APR 2026', x + 54, y + 110, JB(700, 14), 'rgba(255,255,255,.38)', 'left', 3);
    // gauge: three bands, a knob moves to each as it is named
    const gx = x + 54, gw = cw - 108, gy = y + 170, segs = [[0, .27], [.27, .72], [.72, 1]], gap = 6, tt = [20.96, 22.26, 23.52, 24.95];
    const act = w < tt[1] ? 0 : w < tt[2] ? 1 : 2, all = E(w, 23.95, .4);
    segs.forEach(([a, b], i) => { const sx0 = gx + gw * a + (i ? gap / 2 : 0), sx1 = gx + gw * b - (i < 2 ? gap / 2 : 0), shown = w > tt[i] - .2; const on = shown && (act === i || all > 0);
      rr(c, sx0, gy, sx1 - sx0, 26, 13); c.fillStyle = on ? (i === 0 ? '#3E5BE0' : i === 1 ? C.sky : C.yellow) : 'rgba(255,255,255,.08)'; c.globalAlpha = on ? (act === i ? 1 : .55 + .45 * (1 - all)) : 1; c.fill(); c.globalAlpha = 1; });
    const kx = [gx + gw * .135, gx + gw * .495, gx + gw * .86], kp = w < tt[1] ? 0 : w < tt[2] ? E(w, tt[1] - .1, .45) + 1 : E(w, tt[2] - .1, .45) + 2;
    const kpos = kp <= 1 ? lerp(kx[0], kx[1], kp) : lerp(kx[1], kx[2], kp - 1), kc = [`91,123,255`, `91,123,255`, `245,184,0`][act];
    if (w > tt[0] - .3) { c.save(); c.globalAlpha = E(w, tt[0] - .3, .3) * (1 - all); c.shadowColor = `rgba(${kc},.9)`; c.shadowBlur = 26; c.beginPath(); c.arc(kpos, gy + 13, 20, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    for (const [v, lab, al] of [[0, '₹0', 'left'], [.27, '₹1.5 Cr', 'center'], [.72, '₹50 Cr', 'center']]) txt(c, lab, gx + gw * v, gy + 70, JB(700, 20), 'rgba(255,255,255,.55)', al);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 54, y + 280, cw - 108, 1.5);
    // the three levels
    LV.forEach((L, i) => {
      const p = E(w, L.t - .12, .42, eo); if (p <= 0) return; const ry = y + 320 + i * 132, rh = 112, lit = act === i && all < .5, glow = all > 0 ? .5 + .5 * all : 0;
      c.save(); c.globalAlpha = p; c.translate((1 - p) * 50, 0);
      rr(c, x + 54, ry, cw - 108, rh, 24); c.fillStyle = lit ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.04)'; c.fill();
      c.lineWidth = lit ? 3 : 1.5; c.strokeStyle = lit ? C.yellow : glow > 0 ? `rgba(245,184,0,${.25 * glow})` : 'rgba(255,255,255,.1)'; c.stroke();
      txt(c, L.tag, x + 88, ry + 66, JB(800, 26), lit ? C.yellow : 'rgba(255,255,255,.4)', 'left', 2);
      txt(c, L.name, x + 164, ry + 56, PO(700, 40), '#fff'); txt(c, L.band, x + 166, ry + 90, JB(700, 16), lit ? C.yellow2 : 'rgba(255,255,255,.5)', 'left', 3);
      if (lit) { c.beginPath(); c.arc(x + cw - 108, ry + rh / 2, 22, 0, 7); c.fillStyle = C.yellow; c.fill(); gCheck(c, x + cw - 130, ry + rh / 2 - 22, 44, C.ink, 1, 6); }
      c.restore();
    });
    c.restore();
  }
  rise(c, 'INDICATIVE · CRITERIA VARY BY KIND OF BUSINESS', 540, 1326, 19, JB(700, 19), 'rgba(255,255,255,.6)', E(w, 24.02, .4), E(w, 24.9, .1), 'center', 3);
  rise(c, 'IMPORTERS & E-COMMERCE: CENTRAL AT ANY TURNOVER', 540, 1364, 19, JB(700, 19), 'rgba(255,255,255,.42)', E(w, 24.3, .4), E(w, 24.9, .1), 'center', 3);
  c.restore();
}
// ———————————————————— scene 5: Elbow Grease handles it (navy brand page) ————————————————————
const STEPS = [
  { t: 32.20, title: 'Category selection', sub: 'The right licence for your business', icon: iGrid },
  { t: 34.10, title: 'Documentation', sub: 'Checklist, proofs and forms', icon: iDocs },
  { t: 35.10, title: 'Filing', sub: 'Online application, end to end', icon: iForm },
  { t: 35.84, title: 'Licence', sub: 'Follow-up through to the licence stage', icon: iLicence },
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
function sBrand(c, w) {
  bgNavy(c, w);
  const din = E(w, 25.40, .5, eo), sh = E(w, 31.98, .5);
  const cx = lerp(540, 132, sh), cy = lerp(700, 318, sh), r = lerp(160, 62, sh) * back(din);
  if (din > 0) { c.save(); c.beginPath(); c.arc(cx, cy, Math.max(1, r * 1.2), 0, 7); c.clip(); logoDisc(c, cx, cy, r, E(w, 25.6, .7)); c.restore(); }
  // a slow orbit around the mark while the process is described: dashed ring + three travelling points
  const orb = E(w, 26.0, .5) * (1 - E(w, 31.7, .3));
  if (orb > 0) { c.save(); c.globalAlpha = orb * .9; c.translate(cx, cy); c.setLineDash([3, 14]); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 215, 0, 7); c.stroke(); c.setLineDash([]);
    for (let k = 0; k < 3; k++) { const an = (w - 26) * .9 + k * Math.PI * 2 / 3; c.beginPath(); c.arc(Math.cos(an) * 215, Math.sin(an) * 215, 9, 0, 7); c.fillStyle = C.yellow; c.shadowColor = 'rgba(245,184,0,.8)'; c.shadowBlur = 16; c.fill(); } c.restore(); }
  const wm = IMG.wordW; if (wm) { const ww = lerp(640, 330, sh), wh = ww * wm.height / wm.width, wx = lerp(540 - ww / 2, 214, sh), wy = lerp(900, 318 - wh / 2, sh), p = E(w, 25.62, .5);
    c.save(); c.beginPath(); c.rect(wx - 10, wy - 10, ww + 20, wh + 20); c.clip(); c.drawImage(wm, wx, wy + (1 - p) * (wh + 30), ww, wh); c.restore(); }
  // "complete FSSAI registration and licensing" — two chips, then the process is closed off as handled
  const co = 1 - E(w, 31.92, .28);
  if (co > 0) { c.save(); c.globalAlpha = co;
    const a = E(w, 29.00, .4), b = E(w, 29.94, .4);
    rise(c, 'THE COMPLETE PROCESS', 540, 1066, 19, JB(700, 19), 'rgba(255,255,255,.6)', E(w, 27.66, .45), 0, 'center', 4);
    if (a > 0) chip(c, 'FSSAI registration', 310, 1140, a, { fill: 'rgba(255,255,255,.1)', stroke: 'rgba(255,255,255,.35)', lw: 1.5, font: PO(600, 30), h: 70, pad: 32 });
    if (b > 0) chip(c, 'FSSAI licensing', 750, 1140, b, { fill: 'rgba(255,255,255,.1)', stroke: 'rgba(255,255,255,.35)', lw: 1.5, font: PO(600, 30), h: 70, pad: 32 });
    const hl = E(w, 30.90, .5); if (hl > 0) { c.fillStyle = C.yellow; rr(c, 130, 1198, 820 * ez(hl), 6, 3); c.fill(); }
    const hp = E(w, 31.30, .36); if (hp > 0) chip(c, 'Handled by Elbow Grease', 540, 1268, hp, { fill: C.yellow, color: C.ink, font: PO(700, 28), h: 64, pad: 30, shadow: 1, icon: (c2, x, y, s) => gCheck(c2, x, y, s, C.ink, 1) });
    c.restore(); }
  // the journey: four steps, a yellow line through them
  const lx = 170, y0 = 450, st = 210, hh = 184, ys = STEPS.map((_, i) => y0 + i * st + hh / 2);
  c.save(); c.strokeStyle = C.yellow; c.lineWidth = 6; c.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const lp = E(w, STEPS[k + 1].t - .5, .32, t => t); if (lp > 0) { c.beginPath(); c.moveTo(lx, ys[k]); c.lineTo(lx, lerp(ys[k], ys[k + 1], lp)); c.stroke(); } } c.restore();
  STEPS.forEach((S, i) => {
    const p = E(w, S.t - .06, .42, eo); if (p <= 0) return;
    const x = 70, y = y0 + i * st, ww = 940;
    c.save(); c.beginPath(); c.rect(x - 40, y - 40, (ww + 80) * p, hh + 90); c.clip(); c.translate(-(1 - p) * 60, 0);
    const glow = w > 36.96 ? Math.max(0, 1 - (w - 36.96) * 2) : 0;
    card(c, x, y, ww, hh, { r: 30, dark: 1, shadow: 1.2, border: i === 3 && glow > 0 ? `rgba(245,184,0,${.3 + .7 * glow})` : 'rgba(14,27,71,.05)', lw: 1.5 });
    c.beginPath(); c.arc(x + 100, y + hh / 2, 62, 0, 7); c.fillStyle = C.tint; c.fill(); S.icon(c, x + 58, y + hh / 2 - 42, 84, C.ink, C.yellow);
    txt(c, `STEP 0${i + 1}`, x + 196, y + 64, JB(700, 17), C.mute, 'left', 4); txt(c, S.title, x + 194, y + 112, PO(700, 40), C.ink); txt(c, S.sub, x + 196, y + 148, PO(500, 21), C.mute);
    const mx = x + ww - 96, my = y + hh / 2;
    if (i === 0) { const pr = E(w, S.t + .3, .85, eio); c.lineWidth = 9; c.beginPath(); c.arc(mx, my, 46, 0, 7); c.strokeStyle = '#E4E9F3'; c.stroke();
      c.beginPath(); c.arc(mx, my, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); c.strokeStyle = pr >= 1 ? C.green : C.blue2; c.lineCap = 'round'; c.stroke();
      if (pr < 1) txt(c, `${Math.round(pr * 100)}%`, mx, my + 8, JB(800, 22), C.ink, 'center'); else gCheck(c, mx - 30, my - 30, 60, C.green, E(w, S.t + 1.15, .3), 7); }
    if (i === 1) { for (let k = 0; k < 3; k++) { const dp = E(w, S.t + .25 + k * .14, .3, eo); if (dp <= 0) continue; c.save(); c.translate(mx - 30 + k * 16 + (1 - dp) * 70, my - 44 + k * 8); c.globalAlpha = dp;
        rr(c, 0, 0, 56, 72, 8); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#B6C2DB'; c.stroke(); c.fillStyle = '#DCE3F0'; for (const yy of [18, 30, 42]) c.fillRect(10, yy, 34, 5); c.restore(); }
      badgeCheck(c, mx + 50, my - 52, 18, E(w, S.t + .8, .3), C.green, '#fff'); }
    if (i === 2) { const pr = E(w, S.t + .2, .5, eio), done = E(w, 35.80, .2); rr(c, mx - 78, my - 44, 156, 14, 7); c.fillStyle = '#E4E9F3'; c.fill(); rr(c, mx - 78, my - 44, 156 * pr, 14, 7); c.fillStyle = C.blue2; c.fill();
      const press = w > 35.62 && w < 35.80 ? .92 : 1; c.save(); c.translate(mx, my + 14); c.scale(press, press); rr(c, -78, -22, 156, 48, 24); c.fillStyle = done > .5 ? C.green : C.ink; c.fill();
      txt(c, done > .5 ? 'Filed' : 'Submit', done > .5 ? 10 : 0, 10, PO(700, 22), '#fff', 'center'); if (done > .5) gCheck(c, -52, -16, 32, '#fff', 1, 4); c.restore(); }
    if (i === 3) { const sp = E(w, 36.46, .4), cw2 = 250; rr(c, mx - cw2 + 58, my - 26, cw2, 52, 26); c.fillStyle = 'rgba(245,184,0,.16)'; c.fill(); c.lineWidth = 2; c.strokeStyle = C.yellow; c.stroke();
      txt(c, 'Subject to approval', mx - cw2 + 58 + cw2 / 2, my + 7, PO(600, 20), '#8A6800', 'center'); if (sp > 0) badgeCheck(c, mx + 40, my - 44, 20, sp); }
    c.restore();
  });
  const tp = E(w, 36.46, .45); if (tp > 0) { const s1 = 'Handled ', s2 = 'end to end', f = PO(700, 40), tot = tw(c, s1 + s2, f); let x = 540 - tot / 2;
    c.save(); c.beginPath(); c.rect(0, 1316, W, 70); c.clip(); const dy = (1 - tp) * 50; txt(c, s1, x, 1366 + dy, f, '#fff'); x += tw(c, s1, f); txt(c, s2, x, 1366 + dy, f, C.yellow); c.restore(); }
}
// ———————————————————— scene 6: new · existing · upgrade — three different transformations ————————————————————
const RY = i => 520 + i * 244, RW = { x: 70, w: 940, h: 220 };
function lane(c, w, i, t0, fn, icon, title, sub) {
  const p = E(w, t0 - .08, .46, eo); if (p <= 0) return;
  const { x, w: ww, h } = RW, y = RY(i);
  c.save(); c.beginPath(); c.rect(x - 40, y - 40, (ww + 80) * p, h + 90); c.clip(); c.translate(-(1 - p) * 60, 0);
  card(c, x, y, ww, h, { r: 32 }); plate(c, x + 28, y + 28, 164, 34); const ip = back(E(w, t0 + .1, .4)); c.save(); c.translate(x + 110, y + 110); c.scale(ip, ip); icon(c, -50, -50, 100, C.ink, C.yellow); c.restore();
  rise(c, title, x + 226, y + 100, 48, PO(700, 48), C.ink, E(w, t0, .4)); rise(c, sub, x + 228, y + 144, 21, PO(500, 21), C.mute, E(w, t0 + .1, .4));
  fn(x + ww - 200, y + h / 2); c.restore();
}
function sTrans(c, w) {
  bgLight(c, 6); chrome(c, 6); heads(c, w, [5]);
  const cam = 1 + .025 * ez(seg(w, 39.5, 43.9)); c.save(); c.translate(540, 900); c.scale(cam, cam); c.translate(-540, -900);
  // NEW: an empty slot is filled — the licence sheet rises into it and is sealed
  lane(c, w, 0, 37.58, (cx, cy) => {
    const sw = 130, sh = 170, sx = cx - sw / 2, sy = cy - sh / 2, d = E(w, 38.02, .6, eo), dash = E(w, 37.62, .5, t => t);
    c.save(); c.globalAlpha = 1 - d * .7; dashRect(c, sx - 8, sy - 8, sw + 16, sh + 16, 14, dash, '#9AA8C8', 3); c.restore();
    if (d > 0) { c.save(); c.beginPath(); c.rect(sx - 30, sy - 30, sw + 60, sh + 40); c.clip(); c.translate(sx, sy + (1 - d) * (sh + 50)); c.scale(sw / 600, sh / 780); card(c, 0, 0, 600, 780, { r: 18, blur: 80, dy: 36 }); docLic(c, 600, 780, seg(w, 39.0, 39.4)); c.restore(); }
    const np = E(w, 39.40, .36); if (np > 0) { c.save(); c.translate(cx - 122, cy - 70); const k = back(np); c.scale(k, k); const f = JB(800, 17), cw = tw(c, 'NEW', f, 3) + 36; pill(c, -cw / 2, -19, cw, 38, C.yellow); txt(c, 'NEW', 0, 6, f, C.ink, 'center', 3); c.restore(); }
  }, iLicence, 'New licence', 'First-time registration or licence');
  // EXISTING → RENEW: the licence stays, its status is re-checked (arrow turns, status flips)
  lane(c, w, 1, 39.98, (cx, cy) => {
    const sw = 130, sh = 170, sx = cx - sw / 2 + 36, sy = cy - sh / 2, flip = E(w, 41.45, .3), rot = E(w, 41.0, .85, eio) * Math.PI * 2;
    c.save(); c.translate(sx, sy); c.scale(sw / 600, sh / 780); card(c, 0, 0, 600, 780, { r: 18, blur: 80, dy: 36 }); docLic(c, 600, 780, 1); c.restore();
    const ra = E(w, 41.0, .2) * (1 - E(w, 41.85, .25)); if (ra > 0) { c.save(); c.globalAlpha = ra; iRefresh(c, sx + sw / 2 - 90, sy + sh / 2 - 90, 180, C.blue2, rot); c.restore(); }
    const k = flip < .5 ? 1 - flip * 2 : (flip - .5) * 2, on = flip > .5, f = JB(800, 17), lab = on ? 'ACTIVE' : 'CHECK', cw = 112;
    c.save(); c.translate(cx - 110, cy - 66); c.scale(1, Math.max(.02, k)); rr(c, -cw / 2, -19, cw, 38, 19); c.fillStyle = on ? C.green : 'rgba(245,184,0,.2)'; c.fill(); if (!on) { c.lineWidth = 2; c.strokeStyle = C.yellow; c.stroke(); }
    txt(c, lab, 0, 6, f, on ? '#fff' : '#8A6800', 'center', 3); c.restore();
  }, (c2, x, y, sz, col) => iRefresh(c2, x, y, sz, col, 0), 'Renew', 'Existing licence · annual fee & status');
  // UPGRADE: the business moves up one licence level
  lane(c, w, 2, 41.50, (cx, cy) => {
    const bars = [{ h: 50, l: 'REG' }, { h: 92, l: 'STATE' }, { h: 140, l: 'CENTRAL' }], bw = 64, g = 14, x0 = cx - (3 * bw + 2 * g) / 2, base = cy + 62;
    bars.forEach((b, k) => { const p = E(w, 41.6 + k * .14, .4, eo); if (p <= 0) return; const bx0 = x0 + k * (bw + g), hh = b.h * p;
      rr(c, bx0, base - hh, bw, hh, 10); c.fillStyle = k === 1 && w > 42.3 ? C.yellow : '#DDE3EF'; c.fill(); c.lineWidth = 3; c.strokeStyle = C.ink; c.stroke();
      txt(c, b.l, bx0 + bw / 2, base + 26, JB(700, 13), C.ink2, 'center', 2); });
    const hop = E(w, 41.95, .55, eio); if (hop > 0 || w > 41.6) { const sx0 = x0 + bw / 2, sx1 = x0 + bw + g + bw / 2, tx = lerp(sx0, sx1, hop), ty = lerp(base - 50 - 16, base - 92 - 16, hop) - Math.sin(hop * Math.PI) * 34;
      c.save(); c.shadowColor = 'rgba(14,27,71,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.beginPath(); c.arc(tx, ty, 17, 0, 7); c.fillStyle = C.ink; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 4; c.strokeStyle = C.yellow; c.stroke(); c.restore(); }
  }, iBars, 'Upgrade', 'Move up to the right licence level');
  // the standing note, then the invitation
  const np = E(w, 41.30, .4); if (np > 0) { c.save(); c.globalAlpha = np; iInfo(c, 74, 1250, 36, C.blue2);
    txt(c, 'Per FSSAI’s Mar 2026 FAQ, licences are perpetual · annual fee must be paid on time', 122, 1277, PO(500, 22), C.ink2); c.restore(); }
  const cp = E(w, 42.86, .42); if (cp > 0) chip(c, 'Connect with Elbow Grease', 540, 1372, cp, { fill: C.yellow, color: C.ink, font: PO(700, 32), h: 74, pad: 34, shadow: 1, icon: (c2, x, y, s) => iSend(c2, x, y, s, C.ink) });
  c.restore();
}
// ———————————————————— scene 7: your turn ————————————————————
const ASK = { x: 110, y: 560, w: 860, h: 660 };
function sAsk(c, w) {
  bgLight(c, 7); chrome(c, 7); heads(c, w, [6]);
  const p = E(w, 44.10, .45, eo); if (p <= 0) return;
  const { x, y, w: ww, h } = ASK;
  reveal(c, x, y, ww, h, p, () => {
    card(c, x, y, ww, h, { r: 34 });
    txt(c, 'FSSAI CHECK', x + 44, y + 70, JB(700, 19), C.mute, 'left', 4); txt(c, 'Your food business', x + 44, y + 122, PO(700, 40), C.ink);
    c.fillStyle = C.line; c.fillRect(x + 44, y + 152, ww - 88, 1.5);
    [['Kind of business', 44.62], ['Annual turnover', 45.44], ['Operating scale', 46.10], ['Licence level to apply for', 46.86]].forEach(([s, t0], k) => {
      const rp = E(w, t0, .35); if (rp <= 0) return; const ry = y + 232 + k * 106;
      c.save(); c.globalAlpha = rp; rr(c, x + 44, ry - 34, 48, 48, 13); c.lineWidth = 3; c.strokeStyle = '#B9C3D9'; c.stroke();
      const qa = E(w, t0 + .35, .3); if (qa > 0) { c.globalAlpha = rp * qa; txt(c, '?', x + 68, ry + 2, PO(800, 32), C.yellow, 'center'); } c.restore();
      rise(c, s, x + 116, ry, 32, PO(600, 32), C.ink, rp); rr(c, x + 116, ry + 22, 280 - k * 30, 10, 5); c.fillStyle = '#E6EBF4'; c.fill(); });
  });
  const q = E(w, 46.86, .42); if (q > 0) { c.save(); c.translate(x + ww - 30, y + 20); const k = back(q); c.scale(k, k); c.rotate(.12 * (1 - q));
    c.shadowColor = 'rgba(245,184,0,.5)'; c.shadowBlur = 30; c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fillStyle = C.yellow; c.fill(); c.shadowColor = 'transparent'; txt(c, '?', 0, 30, PO(800, 88), C.ink, 'center'); c.restore(); }
}
// ———————————————————— scene 8: the closing card ————————————————————
const CONTACT = [{ s: '+91 72400 22271', ic: iPhone, t: 48.92 }, { s: 'connect@elbowgrease.in', ic: iMail, t: 49.02 }, { s: 'www.elbowgrease.in', ic: iGlobe, t: 49.12 }];
function sCTA(c, w) {
  bgNavy(c, w);
  const din = E(w, 48.16, .45); if (din <= 0) return;
  logoDisc(c, 540, 400, 118 * back(din), E(w, 48.3, .5));
  const wm = IMG.wordW; if (wm) { const ww = 560, wh = ww * wm.height / wm.width, wx = 540 - ww / 2, wy = 560, p = E(w, 48.32, .4); c.save(); c.beginPath(); c.rect(wx - 10, wy - 10, ww + 20, wh + 20); c.clip(); c.drawImage(wm, wx, wy + (1 - p) * (wh + 30), ww, wh); c.restore(); }
  // the comment box: FSSAI is typed, then sent
  const bp = E(w, 48.46, .4, eo); if (bp > 0) {
    const x = 110, y = 700, ww = 860, h = 112, hw = ww / 2 * lerp(.3, 1, bp); c.save(); rr(c, 540 - hw, y, hw * 2, h, 56); c.clip();
    const sent = E(w, 50.12, .26);
    card(c, x, y, ww, h, { r: 56, border: sent > 0 ? C.yellow : 'rgba(255,255,255,.2)', lw: sent > 0 ? 4 : 1.5, shadow: 1.3, dark: 1 });
    c.beginPath(); c.arc(x + 56, y + 56, 33, 0, 7); c.fillStyle = C.tint; c.fill(); c.beginPath(); c.arc(x + 56, y + 47, 11, 0, 7); c.fillStyle = '#8D9AC0'; c.fill(); c.beginPath(); c.arc(x + 56, y + 76, 18, Math.PI, 0); c.fill();
    const word = 'FSSAI', n = Math.min(5, Math.max(0, Math.floor((w - 49.46) / .085) + 1)), s = w < 49.46 ? '' : word.slice(0, n);
    if (!s) txt(c, 'Add a comment…', x + 112, y + 70, PO(500, 30), '#9AA6C4'); else txt(c, s, x + 112, y + 72, PO(800, 38), C.ink, 'left', 2);
    if (w < 50.1 && (w * 2.2) % 1 < .6) { const cxp = x + 116 + (s ? tw(c, s, PO(800, 38), 2) : 0); c.fillStyle = C.blue2; c.fillRect(cxp, y + 34, 3, 44); }
    const press = w > 50.02 && w < 50.14 ? .86 : 1; c.save(); c.translate(x + ww - 60, y + 56); c.scale(press, press);
    c.beginPath(); c.arc(0, 0, 38, 0, 7); c.fillStyle = sent > .5 ? C.green : C.yellow; c.fill(); if (sent > .5) gCheck(c, -24, -24, 48, '#fff', sent, 6); else iSend(c, -22, -22, 44, C.ink); c.restore();
    c.restore();
  }
  const cp = E(w, 48.52, .42); if (cp > 0) { c.save(); c.translate(540, 905); const k = back(cp); c.scale(k, k);
    c.shadowColor = 'rgba(245,184,0,.45)'; c.shadowBlur = 40; pill(c, -380, -54, 760, 108, C.yellow); c.shadowColor = 'transparent';
    txt(c, 'Comment “FSSAI”', 0, 19, PO(800, 54), C.ink, 'center', -1);
    const sp = ((w - 49.6) / 2.4) % 1; if (w > 49.6 && sp < .5) { c.save(); rr(c, -380, -54, 760, 108, 54); c.clip(); c.globalCompositeOperation = 'lighter'; const sx = lerp(-520, 520, sp * 2); const g = c.createLinearGradient(sx - 90, 0, sx + 90, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-380, -54, 760, 108); c.restore(); }
    c.restore(); }
  rise(c, 'for FSSAI registration & licensing help', 540, 1010, 32, PO(500, 32), 'rgba(255,255,255,.92)', E(w, 48.66, .4), 0, 'center');
  // contacts
  const px = 150, pw = 780, py = 1054, rowH = 62;
  const pp = E(w, 48.86, .4); if (pp > 0) { c.save(); c.globalAlpha = pp; rr(c, px, py, pw, rowH * 3 + 24, 28); c.fillStyle = 'rgba(255,255,255,.07)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.14)'; c.stroke(); c.restore(); }
  CONTACT.forEach((K, i) => { const p = E(w, K.t, .35); if (p <= 0) return; const ry = py + 12 + i * rowH;
    c.save(); c.globalAlpha = p; c.translate((1 - p) * 24, 0); c.beginPath(); c.arc(px + 58, ry + rowH / 2, 22, 0, 7); c.fillStyle = C.yellow; c.fill(); K.ic(c, px + 58 - 12, ry + rowH / 2 - 12, 24, C.ink);
    txt(c, K.s, px + 104, ry + rowH / 2 + 10, PO(600, 30), '#fff'); c.restore(); });
  ['Independent business consultancy. Not affiliated with FSSAI or the Government of India.', 'Licence issue is subject to FSSAI approval.'].forEach((s, k) =>
    rise(c, s, 540, 1340 + k * 28, 18, PO(500, 18), 'rgba(255,255,255,.58)', E(w, 49.26 + k * .07, .4), 0, 'center'));
}
// ———————————————————— the cut: which scene(s) and how they meet ————————————————————
function clipCircle(c, cx, cy, r) { c.beginPath(); c.arc(cx, cy, Math.max(.1, r), 0, 7); c.clip(); }
function wipeEdge(c, x0, y0, x1, y1) { c.save(); c.strokeStyle = C.yellow; c.lineWidth = 10; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); }
const HUBF = { x: 540, y: 1222 };   // the "decide your licence level" chip: the dark stage expands out of it
export function draw(c, w) {
  if (w < 16.10) return sStory(c, w);
  // 3 → 4a: hard pan up — the factors page slides in from the right
  if (w < 16.56) { const p = E(w, 16.10, .46); c.save(); c.translate(-W * p, 0); sStory(c, w); c.restore(); c.save(); c.translate(W * (1 - p), 0); sFactors(c, w); c.restore(); return; }
  if (w < 20.26) return sFactors(c, w);
  // 4a → 4b: the dark stage expands out of the "licence level" chip
  if (w < 20.80) { sFactors(c, w); const p = E(w, 20.26, .54); c.save(); clipCircle(c, HUBF.x, HUBF.y, p * 2300); sLevels(c, w); c.restore(); return; }
  if (w < 25.00) return sLevels(c, w);
  // 4b → 5: the navy brand page rises from the bottom
  if (w < 25.44) { sLevels(c, w); const p = E(w, 25.00, .44), y = H * (1 - p); c.save(); c.beginPath(); c.rect(0, y, W, H - y); c.clip(); sBrand(c, w); c.restore(); wipeEdge(c, 0, y, W, y); return; }
  if (w < 37.20) return sBrand(c, w);
  // 5 → 6: the light page slides in from the left
  if (w < 37.64) { sBrand(c, w); const p = E(w, 37.20, .42), x = W * p; c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); sTrans(c, w); c.restore(); wipeEdge(c, x, 0, x, H); return; }
  if (w < 43.90) return sTrans(c, w);
  // 6 → 7: hard pan by one page
  if (w < 44.36) { const p = E(w, 43.90, .46); c.save(); c.translate(-W * p, 0); sTrans(c, w); c.restore(); c.save(); c.translate(W * (1 - p), 0); sAsk(c, w); c.restore(); return; }
  if (w < 47.96) return sAsk(c, w);
  // 7 → 8: the checklist card expands into the closing frame
  if (w < 48.46) { sAsk(c, w); const p = E(w, 47.96, .48, eio); const x = lerp(ASK.x, 0, p), y = lerp(ASK.y, 0, p), ww = lerp(ASK.w, W, p), hh = lerp(ASK.h, H, p);
    c.save(); rr(c, x, y, ww, hh, lerp(34, 0, p)); c.clip(); sCTA(c, w); c.restore(); return; }
  return sCTA(c, w);
}
// is the caption area (y ≈ 1488) on a dark background at voice time w?
export function darkAt(w) {
  if (w >= 20.26 && w < 25.0) return w > 20.42;
  if (w >= 25.0 && w < 37.2) return true;
  if (w >= 37.2 && w < 37.64) return W * E(w, 37.2, .42) < 520;
  if (w >= 47.96) return w > 48.22;
  return false;
}
// ———————————————————— sound events (voice time) ————————————————————
export function events() {
  const ev = [], e = (t, type, o = {}) => ev.push({ t, type, ...o });
  e(-0.10, 'rise'); BIZ.forEach((T, i) => { e(T.t - .06, 'tile', { k: i }); });
  e(2.98, 'swish'); e(3.34, 'pop', { k: 0, big: 1 }); e(3.34, 'draw', { d: .8 }); e(4.08, 'tick', { k: 0 }); e(5.02, 'pop', { k: 2, big: 1 }); e(5.90, 'slide'); e(7.30, 'ping', { k: 0 });
  e(8.10, 'error'); e(8.44, 'stamp'); e(9.06, 'knife');
  e(9.42, 'slide'); e(9.72, 'tick', { k: 1 }); e(10.12, 'error'); [0, 1, 2].forEach(k => e(10.62 + k * .12, 'paper')); e(10.98, 'pop', { k: 3 }); e(11.56, 'chime'); e(13.22, 'click'); e(13.46, 'ding');
  e(13.60, 'draw', { d: .36 }); e(13.98, 'tile', { k: 0 }); e(14.40, 'draw', { d: .36 }); e(14.74, 'tile', { k: 1 }); e(15.36, 'error');
  e(16.08, 'whoosh'); FACT.forEach((F, i) => { e(F.t - .08, 'tile', { k: i }); if (i) e(F.t - .1, 'pop', { k: 4 + i }); }); e(19.76, 'chime');
  e(20.26, 'whoosh', { big: 1 }); e(20.62, 'thunk', { k: 0 }); e(20.96, 'tick', { k: 0 }); e(21.96, 'thunk', { k: 1 }); e(22.26, 'tick', { k: 1 }); e(22.92, 'thunk', { k: 2 }); e(23.52, 'hit'); e(24.02, 'tick', { k: 2 }); e(24.30, 'tick', { k: 3 });
  e(25.00, 'whoosh'); e(25.40, 'brand'); e(27.66, 'shimmer'); e(29.00, 'pop', { k: 1 }); e(29.94, 'pop', { k: 3 }); e(30.90, 'swish'); e(31.30, 'chime');
  e(31.98, 'swish'); STEPS.forEach((S, i) => e(S.t - .06, 'tile', { k: i })); e(33.30, 'ding'); e(34.40, 'paper'); e(34.50, 'paper'); e(35.62, 'click'); e(35.80, 'ding'); e(36.46, 'seal'); e(36.60, 'shimmer');
  e(37.18, 'whoosh'); e(37.58, 'tile', { k: 0 }); e(38.02, 'slide'); e(39.00, 'seal'); e(39.40, 'pop', { k: 2 }); e(39.98, 'tile', { k: 1 }); e(41.00, 'swish'); e(41.45, 'toggle', { k: 0 }); e(41.50, 'tile', { k: 2 }); e(41.95, 'pop', { k: 1 }); e(42.40, 'ping', { k: 1 }); e(42.86, 'pop', { k: 4, big: 1 });
  e(43.88, 'whoosh'); e(44.10, 'tile', { k: 0 }); [0, 1, 2, 3].forEach(k => e(44.62 + k * .6, 'tick', { k: k })); e(46.86, 'pop', { k: 5, big: 1 });
  e(47.96, 'expand'); e(48.16, 'brand'); e(48.52, 'pop', { k: 0, big: 1 }); [0, 1, 2].forEach(k => e(48.92 + k * .1, 'tick', { k: k })); for (let i = 0; i < 5; i++) e(49.46 + i * .085, 'key'); e(50.04, 'click'); e(50.12, 'send');
  return ev.sort((a, b) => a.t - b.t);
}
