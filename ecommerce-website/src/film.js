// The commercial, scene by scene, on the locked voiceover (vo/timeline.json). w = voice time; film time = w + OFF.
import { W, H, clamp, seg, lerp, E, ez, eo, eio, ei, back, spring, hash, mix, F, rr, arch, txt, tw, rise, riseLetters, cover, shadowed, pill, check, touch, star, icBag, icSearch } from './kit.js';
import * as S from './stores.js';
const { AU, VO, SO, DD, HERO, ARCH } = S;

export const OFF = .3, VO_LEN = 57.97, DUR = +(OFF + VO_LEN + 2.73).toFixed(2);   // 61.0 s: 2.7 s branded hold after the last word
let I = {}, pg = null, pgc = null;
export function init(imgs) { I = imgs; pg = document.createElement('canvas'); pg.width = W; pg.height = H; pgc = pg.getContext('2d'); }

const EG = { navy: '#0E1B47', navy2: '#1E3A8A', yellow: '#F5B800' };
const FULL = { x: 0, y: 0, w: W, h: H };
const lr = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });

function stage(c, tone = 0) {   // dark keynote stage: near-black, a soft lift, hairline grid
  const g = c.createRadialGradient(540, 620, 60, 540, 760, 1350); g.addColorStop(0, mix('#1D2026', '#2A1F18', tone)); g.addColorStop(1, mix('#08090B', '#0C0907', tone));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function ground(c, a, b, cy = 760) { const g = c.createRadialGradient(540, cy, 60, 540, cy, 1500); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function mastRoll(c, from, to, w, a, b) {   // outgoing wordmark leaves upward, incoming rises in
  const po = E(w, a, .2, ei), pi = E(w, b, .3, eo);
  if (po < 1) S.MASTS[from](c, 1, -90 * po);
  if (pi > 0) S.MASTS[to](c, pi);
}

// ———————————————— 0 · Opening: a product behind glass → the glass is a browser → a store is built around it (0 – 5.1) ————————————————
const YB = { bg: '#F7F5F1', ink: '#121417', mute: '#80858D', blue: '#2F55D4', chrome: '#E9E6E1' };
const PANE0 = { x: 20, y: 36, w: 1040, h: 1849 }, BWIN = { x: 108, y: 160, w: 864, h: 1536 };
const PROD_PG = { x: 800, y: 905, h: 710 };          // product position on the page (page space), sized by height
function cursorArrow(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shadowed(c, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.lineTo(10, 30); c.lineTo(18, 48); c.lineTo(25, 45); c.lineTo(17, 27); c.lineTo(31, 27); c.closePath(); c.fillStyle = '#111'; c.fill(); }, 'rgba(0,0,0,.3)', 10, 4);
  c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
function ybPage(c, w) {   // the draft storefront, page space 1080 × 1920, product excluded
  c.fillStyle = YB.bg; c.fillRect(0, 0, W, H);
  // browser chrome + the address being typed
  const cp = E(w, 1.7, .5, eo); c.save(); c.globalAlpha = cp; c.fillStyle = YB.chrome; c.fillRect(0, 0, W, 132);
  ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.beginPath(); c.arc(56 + i * 34, 66, 11, 0, 7); c.fillStyle = col; c.fill(); });
  pill(c, 210, 38, 660, 56, '#FFFFFF'); const url = 'yourbrand.store', n = Math.floor(clamp((w - 1.95) / .045, 0, url.length));
  c.font = F('IN', 500, 28); const uw = tw(c, url, F('IN', 500, 28)), ux = 540 - uw / 2;
  c.strokeStyle = YB.mute; c.lineWidth = 2.5; rr(c, ux - 36, 56, 18, 15, 3); c.stroke(); c.beginPath(); c.arc(ux - 27, 56, 6, Math.PI, 0); c.stroke();
  txt(c, url.slice(0, n), ux, 76, F('IN', 500, 28), YB.ink); if (n < url.length && Math.floor(w * 4) % 2 === 0) { c.fillStyle = YB.blue; c.fillRect(ux + tw(c, url.slice(0, n), F('IN', 500, 28)) + 2, 50, 3, 34); }
  c.restore();
  // layout guides while the page is being composed
  const gp = E(w, 2.56, .35) * (1 - E(w, 3.85, .45)); if (gp > 0) { c.save(); c.globalAlpha = gp;
    for (let i = 0; i < 6; i++) { const x = 64 + i * 162, h = (H - 132) * E(w, 2.56 + i * .03, .4, eo); c.fillStyle = 'rgba(47,85,212,.06)'; c.fillRect(x, 132, 138, h); c.strokeStyle = 'rgba(47,85,212,.3)'; c.lineWidth = 1.5; c.strokeRect(x, 132, 138, h); }
    txt(c, '6 COLUMNS  ·  24 GUTTER  ·  64 MARGIN', 64, 300, F('JB', 600, 20), YB.blue, 'left', 3); c.restore(); }
  // navigation
  const np = E(w, 2.75, .5, eo);
  rise(c, 'yourbrand', 64, 232, F('SG', 700, 46), YB.ink, np, 'left', -1, 48);
  if (np > .5) { c.beginPath(); c.arc(64 + tw(c, 'yourbrand', F('SG', 700, 46), -1) + 10, 224, 7 * back(seg(np, .5, 1)), 0, 7); c.fillStyle = YB.blue; c.fill(); }
  ['Shop', 'Home', 'Journal'].forEach((m, i) => rise(c, m, 470 + i * 140, 230, F('IN', 500, 28), YB.mute, E(w, 2.82 + i * .05, .45, eo), 'left', 0, 30));
  c.save(); c.globalAlpha = np; icBag(c, 1010, 214, YB.ink); c.restore();
  const bg = E(w, 4.3, .35, back); if (bg > 0) { c.save(); c.translate(1030, 194); c.scale(bg, bg); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = YB.blue; c.fill(); txt(c, '1', 0, 8, F('IN', 700, 21), '#fff', 'center'); c.restore(); }
  c.fillStyle = `rgba(18,20,23,${.1 * np})`; c.fillRect(64, 276, 952 * np, 1.5);
  // headline
  rise(c, 'Made to', 60, 470, F('SG', 700, 132), YB.ink, E(w, 3.0, .6, eo), 'left', -4, 132);
  rise(c, 'be held.', 60, 600, F('SG', 700, 132), YB.blue, E(w, 3.1, .6, eo), 'left', -4, 132);
  // product information
  const ip = E(w, 3.35, .5, eo);
  rise(c, 'Amber Bottle', 64, 1340, F('IN', 600, 44), YB.ink, ip, 'left', -.5, 46);
  rise(c, '₹1,290', 1016, 1340, F('SG', 700, 52), YB.ink, E(w, 3.42, .5, eo), 'right', -1, 54);
  rise(c, 'Hand-blown glass  ·  cork stopper  ·  250 ml', 64, 1392, F('IN', 500, 30), YB.mute, E(w, 3.5, .5, eo), 'left', 0, 32);
  [['#C27A1E', 1], ['#5E5852', 0], ['#DCE4E2', 0]].forEach(([col, on], i) => { const p = back(E(w, 3.55 + i * .06, .35)); if (p <= 0) return;
    c.save(); c.translate(88 + i * 62, 1462); c.scale(p, p); c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(18,20,23,.2)'; c.lineWidth = 1.5; c.stroke();
    if (on) { c.beginPath(); c.arc(0, 0, 29, 0, 7); c.strokeStyle = YB.ink; c.lineWidth = 2.5; c.stroke(); } c.restore(); });
  // the call to action draws itself, gets clicked, confirms
  const bp = E(w, 3.7, .45, eo); if (bp > 0) { const ck = E(w, 4.2, .3, eo), press = Math.sin(seg(w, 4.12, 4.32) * Math.PI) * .03, bw = 952 * bp;
    c.save(); c.translate(540, 1580); c.scale(1 - press, 1 - press); c.translate(-540, -1580);
    rr(c, 64, 1520, bw, 120, 60); c.fillStyle = mix(YB.ink, YB.blue, ck); c.fill();
    if (bp > .8) { c.save(); c.globalAlpha = seg(bp, .8, 1);
      if (ck < .5) txt(c, 'Add to cart', 540, 1594, F('IN', 600, 38), '#fff', 'center');
      else { check(c, 400, 1580, 34, '#fff', seg(ck, .5, 1), 5); txt(c, 'Added to cart', 568, 1594, F('IN', 600, 38), '#fff', 'center'); } c.restore(); }
    c.restore(); }
}
function prodAt(c, x, y, ph, w, a = 1) {   // the real product (sized by height), with a contact shadow
  const im = I.hook, pw = ph * im.width / im.height, k = ph / 760, bob = Math.sin(w * 1.4) * 6 * k;
  c.save(); c.globalAlpha = .5 * a; c.beginPath(); c.ellipse(x, y + ph * .5 + 6 * k, pw * .62, 22 * k, 0, 0, 7);
  const sg = c.createRadialGradient(x, y + ph * .5, 0, x, y + ph * .5, pw * .62); sg.addColorStop(0, 'rgba(70,40,10,.75)'); sg.addColorStop(1, 'rgba(70,40,10,0)'); c.fillStyle = sg; c.fill(); c.restore();
  c.save(); c.globalAlpha = a; c.translate(x, y + bob); c.rotate(Math.sin(w * .9) * .02); c.drawImage(im, -pw / 2, -ph / 2, pw, ph);
  const gl = seg(w, 1.15, 2.0); if (gl > 0 && gl < 1) { c.globalCompositeOperation = 'source-atop'; } c.restore();
}
function sOpen(c, w) {
  ground(c, '#F1EEE9', '#C9C2B7', 700);
  const f = E(w, 1.5, .85, eio), R0 = lr(PANE0, BWIN, f), k = R0.w / W;
  const pa = E(w, 1.08, .3);
  if (pa > 0) { // the glass pane: invisible until touched, then it becomes the browser window
    c.save(); c.globalAlpha = pa;
    shadowed(c, () => { rr(c, R0.x, R0.y, R0.w, R0.h, 34 * k + 6); c.fillStyle = `rgba(247,245,241,${.25 + .75 * f})`; c.fill(); }, `rgba(60,45,30,${.12 + .2 * f})`, 80, 40);
    c.restore();
    if (f > 0) { c.save(); c.beginPath(); rr(c, R0.x, R0.y, R0.w, R0.h, 34 * k + 6); c.clip(); c.globalAlpha = f; c.translate(R0.x, R0.y); c.scale(k, k); ybPage(c, w); c.restore(); }
    c.save(); c.globalAlpha = pa; rr(c, R0.x, R0.y, R0.w, R0.h, 34 * k + 6); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.stroke(); c.restore();
  }
  // product: free in the room, then settled into its slot on the page
  const px = lerp(540, BWIN.x + PROD_PG.x * .8, f), py = lerp(870, BWIN.y + PROD_PG.y * .8, f), ph = lerp(1120, PROD_PG.h * .8, f);
  prodAt(c, px, py, ph * (1 + .03 * seg(w, 0, 1.1)), w);
  // the touch lands on glass, not on the product
  const tp = seg(w, 1.04, 1.9); if (tp > 0 && tp < 1) { c.save(); for (let i = 0; i < 3; i++) { const q = clamp(tp * 1.4 - i * .18); if (q <= 0 || q >= 1) continue; c.globalAlpha = (1 - q) * .7; c.beginPath(); c.arc(560, 860, 30 + q * 420, 0, 7); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3 * (1 - q) + 1; c.stroke(); } c.restore(); }
  const pr = seg(w, .9, 1.4); if (pr > 0 && pr < 1) { const s2 = Math.sin(pr * Math.PI); c.save(); c.globalAlpha = s2 * .9; c.beginPath(); c.arc(560, 860, 34 - 8 * s2, 0, 7); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(30,30,30,.35)'; c.stroke(); c.restore(); }
  const gp = seg(w, 1.2, 2.1); if (gp > 0 && gp < 1) { c.save(); c.beginPath(); rr(c, R0.x, R0.y, R0.w, R0.h, 34 * k + 6); c.clip(); const gx = lerp(-900, 1900, eio(gp)); const gg = c.createLinearGradient(gx - 260, 0, gx + 260, 600); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.5, 'rgba(255,255,255,.4)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.restore(); }
  // a cursor walks to the button and clicks
  const cm = E(w, 3.78, .4, eio), cx = lerp(980, 560, cm), cy = lerp(1880, BWIN.y + 1580 * .8 + 6, cm), cv = seg(w, 3.72, 3.82) * (1 - seg(w, 4.55, 4.62));
  if (cv > 0) { c.save(); c.globalAlpha = cv; cursorArrow(c, cx, cy, 1 - .12 * Math.sin(seg(w, 4.12, 4.32) * Math.PI)); c.restore(); }
}
// the draft page re-themes into a real brand: AUREL is painted down over it as the window opens to full screen
function auFashion(w) { const st = aurelFashion(w); st.wipe = 1; st.hero = I.fa_hero; st.heroFy = .3; return st; }
function sToAurel(c, w) {
  ground(c, '#F1EEE9', '#C9C2B7', 700);
  const tp = E(w, 4.6, .52, eio), r = lr(BWIN, FULL, tp), k = r.w / W, sy = lerp(-40, H + 40, E(w, 4.6, .5, ez));
  shadowed(c, () => { rr(c, r.x, r.y, r.w, r.h, 34 * k * (1 - tp)); c.fillStyle = YB.bg; c.fill(); }, 'rgba(60,45,30,.3)', 80, 40);
  c.save(); c.beginPath(); rr(c, r.x, r.y, r.w, r.h, 34 * k * (1 - tp)); c.clip(); c.translate(r.x, r.y); c.scale(k, k);
  c.save(); c.beginPath(); c.rect(0, sy, W, H); c.clip(); ybPage(c, 4.6); prodAt(c, PROD_PG.x, PROD_PG.y, PROD_PG.h, w); c.restore();
  c.save(); c.beginPath(); c.rect(0, 0, W, sy); c.clip(); S.aurel(c, auFashion(w)); c.restore();
  if (sy > 0 && sy < H) { const g = c.createLinearGradient(0, sy - 60, 0, sy); g.addColorStop(0, 'rgba(156,107,69,0)'); g.addColorStop(1, 'rgba(156,107,69,.55)'); c.fillStyle = g; c.fillRect(0, sy - 60, W, 60); c.fillStyle = AU.clay; c.fillRect(0, sy - 3, W, 3); }
  c.restore();
}

// ———————————————— 1 · Fashion (4.75 – 7.5) ————————————————
function aurelFashion(w, extra = {}) {
  return { t: w, hero: I.fa_knit, heroFy: .5, wipe2: I.fa_hero, wipe: E(w, 4.9, .62, ez), heroZ: 1 + .05 * seg(w, 4.9, 7.5),
    head: seg(w, 5.62, 6.7), sel: E(w, 6.3, .25), hero2: I.fa_2, rev: E(w, 6.36, .7, ez), revX: 134, revY: 1366, ...extra };
}
function sFashion(c, w) { S.aurel(c, auFashion(w)); touch(c, 134, 1366, w, 6.32); }

// ———————————————— 2 · Electronics (7.0 – 9.45), entered through a circle that opens from the product ————————————————
function voltaState(w) { return { t: w, pin: E(w, 7.08, .75, eo), sweep: seg(w, 7.55, 8.45), title: E(w, 7.42, .55, eo), det: seg(w, 8.14, 9.0), cmp: E(w, 8.5, .6) }; }
function sToVolta(c, w) {
  const p = E(w, 7.0, .5, ez);
  c.save(); const z = 1 + .06 * p; c.translate(540, 690); c.scale(z, z); c.translate(-540, -690); const st = auFashion(w); st.noMast = true; S.aurel(c, st); c.restore();
  c.save(); c.beginPath(); c.arc(540, 690, p * 1500, 0, 7); c.clip(); const z2 = lerp(1.1, 1, p); c.translate(540, 690); c.scale(z2, z2); c.translate(-540, -690); S.volta(c, { ...voltaState(w), noMast: true }); c.restore();
  c.save(); c.beginPath(); c.arc(540, 690, p * 1500, 0, 7); c.lineWidth = 3; c.strokeStyle = `rgba(212,255,58,${.6 * (1 - p)})`; c.stroke(); c.restore();
  mastRoll(c, 'aurel', 'volta', w, 7.0, 7.24);
}
// ———————————————— 3 · Beauty (8.95 – 10.95), entered through an arch that grows out of the product ————————————————
function soState(w) { return { t: w, archZ: lerp(1.14, 1, E(w, 9.0, 1.6, eo)), head: E(w, 9.3, .6, eo), tex: E(w, 9.5, .5), info: seg(w, 9.92, 10.7), size: E(w, 10.3, .3) }; }
function sToSolenne(c, w) {
  const p = E(w, 8.98, .48, ez);
  c.save(); const z = 1 - .25 * p; c.translate(540, 690); c.scale(z, z); c.translate(-540, -690); S.volta(c, { ...voltaState(w), noMast: true }); c.restore();
  const aw = lerp(120, 4200, Math.pow(p, 1.6)), ah = aw * 1.06; c.save(); arch(c, 540 - aw / 2, 650 - ah * .42, aw, ah); c.clip(); S.solenne(c, { ...soState(w), noMast: true }); c.restore();
  mastRoll(c, 'volta', 'solenne', w, 8.98, 9.2);
}
// ———————————————— 4 · Essentials (10.6 – 14.4): the page snaps up, fast browsing, quick add ————————————————
function ddState(w) {
  const a4 = E(w, 12.3, .5, eo), a5 = E(w, 13.5, .5, eo); const n = (w > 12.7 ? 1 : 0) + (w > 13.86 ? 1 : 0);
  return { t: w, scroll: lerp(0, 950, E(w, 11.0, 1.15, eio)), cat: E(w, 11.5, .3), added: { 4: a4, 5: a5 }, count: n, bump: w > 13.86 ? seg(w, 13.86, 14.1) : seg(w, 12.7, 12.95), cart: E(w, 12.92, .5), total: n > 1 ? '₹248' : '₹99' };
}
function flyItem(c, im, x0, y0, x1, y1, p, r = 46) { if (p <= 0 || p >= 1) return; const q = eio(p), x = lerp(x0, x1, q), y = lerp(y0, y1, q) - Math.sin(q * Math.PI) * 160, rr2 = r * (1 - .55 * q);
  c.save(); shadowed(c, () => { c.beginPath(); c.arc(x, y, rr2 + 4, 0, 7); c.fillStyle = '#fff'; c.fill(); }, 'rgba(0,0,0,.25)', 20, 8); c.beginPath(); c.arc(x, y, rr2, 0, 7); c.clip(); cover(c, im, x - rr2, y - rr2, 2 * rr2, 2 * rr2); c.restore(); }
function sDaily(c, w) {
  const st = ddState(w); S.daily(c, st);
  touch(c, 456, 828, w, 12.3); touch(c, 964, 828, w, 13.5);
  flyItem(c, I.es_orange, 290, 560, 1008, 180, seg(w, 12.34, 12.72)); flyItem(c, I.es_juice2, 790, 560, 1008, 180, seg(w, 13.52, 13.88));
}
function sToDaily(c, w) {
  const p = E(w, 10.6, .42, ez);
  c.save(); c.translate(0, -H * p); S.solenne(c, soState(w)); c.restore();
  c.save(); c.translate(0, H * (1 - p)); S.daily(c, ddState(w)); c.restore();
}

// ———————————————— 5 · Four stores, four behaviours → then every one squeezed into the same template (14.1 – 20.6) ————————————————
const GS = .4972, GX = 543, GY = 965;   // four stores, edge to edge, 6 px gutters
const SL = [{ k: 'aurel', x: 0, y: 0 }, { k: 'volta', x: GX, y: 0 }, { k: 'solenne', x: 0, y: GY }, { k: 'daily', x: GX, y: GY }];
function gridState(k, w) {
  if (k === 'aurel') return { t: w, hero: I.fa_hero, sel: E(w, 15.62, .25), hero2: I.fa_2, rev: E(w, 15.66, .6), revX: 134, revY: 1366, strip: w > 16.8 ? [I.fa_2, I.fa_3] : null, stripX: E(w, 16.85, .6), heroZ: 1.02 };
  if (k === 'volta') return { t: w * 1.4, det: 1, cmp: 1, title: 1, pin: 1, sweep: seg(w, 16.8, 17.6), rot: Math.sin(seg(w, 16.8, 18) * Math.PI) * .12 };
  if (k === 'solenne') return { t: w, tex: 1, info: 1, head: 1, size: E(w, 16.9, .3), texZ: E(w, 15.95, .6) * .6 };
  return { t: w, scroll: lerp(0, 980, E(w, 16.8, 1.0, eio)), cat: E(w, 17.0, .3) * 2, added: { 4: E(w, 16.12, .5, eo) }, count: w > 16.5 ? 1 : 0, cart: 0 };
}
const TOUCH = { aurel: [134, 1366, 15.62], volta: [330, 520, 15.78], solenne: [880, 1000, 15.94], daily: [456, 828, 16.1] };
function drawCard(c, k, st, x, y, sc, w, o = {}) {
  S.placed(c, S.STORES[k], st, x, y, sc, o.r ?? 0, { shadow: o.r ? undefined : false, over: cc => {
    if (TOUCH[k] && w < 17) { const [tx, ty, t0] = TOUCH[k]; cc.save(); cc.translate(tx, ty); cc.scale(1.7, 1.7); touch(cc, 0, 0, w, t0); cc.restore(); }
    if (o.scan != null && o.scan > 0) { // the template overwrites the page as a scan line passes
      const yS = H * o.scan; cc.save(); cc.beginPath(); cc.rect(0, 0, W, yS); cc.clip(); S.template(cc); cc.restore();
      if (o.scan < 1) { const g = cc.createLinearGradient(0, yS - 90, 0, yS + 6); g.addColorStop(0, 'rgba(160,190,255,0)'); g.addColorStop(1, 'rgba(190,210,255,.85)'); cc.fillStyle = g; cc.fillRect(0, yS - 90, W, 96); }
    }
    if (o.dim) { cc.fillStyle = `rgba(0,0,0,${o.dim})`; cc.fillRect(0, 0, W, H); }
  }, shadowCol: 'rgba(0,0,0,.55)', blur: 50, dy: 24 });
}
function sGrid(c, w) {
  c.fillStyle = '#0B0C0E'; c.fillRect(0, 0, W, H);
  const zp = E(w, 19.5, .75, eio), kz = lerp(1, .3, zp);        // camera pulls out into the wall of identical templates
  const pin = E(w, 20.42, .5, ez);                                 // …then everything but the centre template falls away
  c.save(); c.translate(540, 960); c.scale(kz, kz); c.translate(-540, -960);
  if (zp > 0) { // the wall: clones of the template around the four cards
    for (let gx = -4; gx <= 5; gx++) for (let gy = -3; gy <= 4; gy++) { if (gx >= 0 && gx <= 1 && gy >= 0 && gy <= 1) continue;
      const x = gx * GX, y = gy * GY, d = Math.hypot(gx - .5, gy - .5), a = E(w, 19.5 + d * .05, .35, eo) * (1 - pin);
      if (a <= 0) continue; c.save(); c.globalAlpha = a; S.placed(c, S.template, {}, x, y, GS, 0, { shadow: false }); c.restore(); }
  }
  SL.forEach((s, i) => {
    let x = s.x, y = s.y, sc = GS, al = 1;
    if (s.k === 'daily') { const p = E(w, 14.06, .7, eio); x = lerp(0, s.x, p); y = lerp(0, s.y, p); sc = lerp(1, GS, p); }
    else { const p = E(w, 14.2 + i * .09, .7, eo); const from = [[-600, 0], [GX, -1000], [-600, GY]][i]; x = lerp(from[0], s.x, p); y = lerp(from[1], s.y, p); al = clamp(p * 3); }
    if (pin > 0) { al *= 1 - pin; }
    if (al <= 0) return;
    c.save(); c.globalAlpha = al; drawCard(c, s.k, gridState(s.k, w), x, y, sc, w, { scan: E(w, 18.98 + i * .07, .5, ez) }); c.restore();
  });
  c.restore();
}

// ———————————————— 6 · "Template mein fit nahi karte": the product won't squeeze in; the template shatters (20.4 – 24.1) ————————————————
const TPL = { x: 270, y: 290, s: .5 };                    // the surviving template, screen placement
const SLOT = { x: 270 + 60 * .5, y: 290 + 280 * .5, w: 960 * .5, h: 760 * .5 };
const PHOTO = { x: 330, y: 470, w: 420, h: 630 };          // the product photograph at its natural proportion
const SHARDS = (() => { const out = [], nx = 4, ny = 6; const jx = (i, j) => (i === 0 || i === nx) ? 0 : (hash(i * 7 + j * 13) - .5) * 120, jy = (i, j) => (j === 0 || j === ny) ? 0 : (hash(i * 3 + j * 17 + 5) - .5) * 140;
  const P = (i, j) => [i * W / nx + jx(i, j), j * H / ny + jy(i, j)];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push({ pts: [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], cx: (i + .5) * W / nx, cy: (j + .5) * H / ny, r: hash(i * 31 + j * 7) });
  return out; })();
function egWord(c, w, a0, x = 540, y = 150, h = 60) { // the Elbow Grease wordmark, white, small
  const p = E(w, a0, .5, eo); if (p <= 0) return; const ww = h * I.wordW.width / I.wordW.height;
  c.save(); c.beginPath(); c.rect(x - ww / 2 - 10, y - h / 2 - 6, ww + 20, h + 12); c.clip(); c.globalAlpha = p; c.drawImage(I.wordW, x - ww / 2, y - h / 2 + (1 - p) * h, ww, h); c.restore();
}
function sBreak(c, w) {
  stage(c);
  const ein = E(w, 20.42, .5, ez);   // the centre template rises out of the wall
  const ts0 = GS * .3, ts = lerp(ts0, TPL.s, ein), tx = lerp(540 - W * ts0, TPL.x, ein), ty = lerp(960 - H * ts0, TPL.y, ein);
  const sq = seg(w, 22.55, 23.22), brk = seg(w, 23.24, 24.0);
  const shake = sq > 0 && brk <= 0 ? Math.sin(w * 90) * 5 * sq : 0;
  if (brk <= 0) S.placed(c, S.template, {}, tx + shake, ty, ts, 26, { shadowCol: 'rgba(0,0,0,.5)' });
  else SHARDS.forEach(sh => { const p = eo(brk), dx = (sh.cx - 540) * p * 1.1, dy = (sh.cy - 760) * p * 1.1 + 600 * brk * brk, rot = (sh.r - .5) * 2.4 * p;
    c.save(); c.globalAlpha = 1 - seg(brk, .45, 1); c.translate(TPL.x, TPL.y); c.scale(TPL.s, TPL.s); c.translate(sh.cx + dx, sh.cy + dy); c.rotate(rot); c.translate(-sh.cx, -sh.cy);
      c.beginPath(); sh.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.save(); c.clip(); S.template(c); c.restore(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.stroke(); c.restore(); });
  // the product photograph: drops toward the slot, is forced into it, then springs back to its own shape
  const dp = E(w, 21.9, .6, eo); if (dp > 0) {
    let r = { ...PHOTO, y: lerp(-700, SLOT.y - 40, dp) };
    if (sq > 0) r = lr({ ...PHOTO, y: SLOT.y - 40 }, SLOT, ez(clamp(sq * 1.25)));
    if (brk > 0) { const sp = spring(brk, 9, .45); r = lr(SLOT, PHOTO, sp); }
    shadowed(c, () => { c.fillStyle = '#000'; c.fillRect(r.x, r.y, r.w, r.h); }, 'rgba(0,0,0,.5)', 50, 26);
    c.drawImage(I.fa_hero, 0, I.fa_hero.height * .06, I.fa_hero.width, I.fa_hero.height * .88, r.x, r.y, r.w, r.h);   // drawn stretched on purpose while squeezed
  }
  egWord(c, w, 20.62);
}

// ———————————————— 7 · "…business ke around": the store is designed around the product (24.0 – 28.1) ————————————————
const PB = { x: 260, y: 300, w: 560, h: 840 };
const SAMP = [[.5, .72, 0], [.46, .16, 1], [.1, .1, 2]];   // sample points on the photo → swatch index
function sBuild(c, w) {
  stage(c);
  const g0 = E(w, 24.0, .9, eio); let pr = lr(PHOTO, PB, g0);
  const fl = E(w, 26.28, .75, eo), toHero = E(w, 26.7, .62, ez);
  if (toHero > 0) pr = lr(PB, HERO, toHero);
  if (fl > 0) { c.save(); c.beginPath(); c.arc(400, 1262, fl * 2300, 0, 7); c.clip(); S.aurel(c, { t: w, build: E(w, 27.22, .4, eo), heroRect: pr, hero: I.fa_hero, heroFy: .3, mastP: E(w, 26.5, .5, eo), head: seg(w, 27.3, 28.0) }); c.restore(); }
  if (fl < 1) { c.save(); if (fl > 0) { c.beginPath(); c.rect(0, 0, W, H); c.arc(400, 1262, fl * 2300, 0, 7, true); c.clip('evenodd'); }
    shadowed(c, () => { c.fillStyle = '#000'; c.fillRect(pr.x, pr.y, pr.w, pr.h); }, 'rgba(0,0,0,.5)', 60, 30); c.beginPath(); c.rect(pr.x, pr.y, pr.w, pr.h); c.clip(); cover(c, I.fa_hero, pr.x, pr.y, pr.w, pr.h, { fy: .3 }); c.restore(); }
  // construction lines from the photo's edges out to the frame
  const gl = E(w, 25.15, .55, eo), gf = 1 - E(w, 26.7, .35);
  if (gl > 0 && gf > 0) { c.save(); c.globalAlpha = gf; c.strokeStyle = fl > .3 ? 'rgba(156,107,69,.55)' : 'rgba(232,201,160,.55)'; c.lineWidth = 1.5;
    const L = (x0, y0, x1, y1, d) => { const p = E(w, 25.15 + d, .55, eo); c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, p), lerp(y0, y1, p)); c.stroke(); };
    L(pr.x, pr.y, -20, pr.y, 0); L(pr.x + pr.w, pr.y, W + 20, pr.y, .03); L(pr.x, pr.y + pr.h, -20, pr.y + pr.h, .06); L(pr.x + pr.w, pr.y + pr.h, W + 20, pr.y + pr.h, .09);
    L(pr.x, pr.y, pr.x, -20, .02); L(pr.x + pr.w, pr.y, pr.x + pr.w, -20, .05); L(pr.x, pr.y + pr.h, pr.x, 1440, .08); L(pr.x + pr.w, pr.y + pr.h, pr.x + pr.w, 1440, .11);
    c.setLineDash([6, 8]); L(540, pr.y - 60, 540, -20, .12); L(540, pr.y + pr.h + 60, 540, 1440, .14); c.setLineDash([]);
    [[pr.x, pr.y], [pr.x + pr.w, pr.y], [pr.x, pr.y + pr.h], [pr.x + pr.w, pr.y + pr.h]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6 * gl, 0, 7); c.fillStyle = c.strokeStyle; c.fill(); });
    txt(c, `${Math.round(pr.w)} × ${Math.round(pr.h)}`, 540, pr.y - 22, F('JB', 600, 20), fl > .3 ? AU.clay : 'rgba(232,201,160,.85)', 'center', 3); c.restore(); }
  // colour sampled from the product itself → the store's palette
  SAMP.forEach(([fx, fy, si], i) => {
    const t0 = 25.48 + i * .2, rp = E(w, t0, .35, back), mv = E(w, t0 + .32, .5, eo), mg = E(w, 26.72, .55, ez); if (rp <= 0) return;
    const sx = pr.x + pr.w * fx, sy = pr.y + pr.h * fy, col = S.SW[si][1];
    const px = lerp(400 + i * 140, 70 + si * 64, mg), py = lerp(1262, 1366, mg), pr2 = lerp(36, 19, mg);
    if (mv < 1 || mg <= 0) { c.save(); c.globalAlpha = 1 - mv; c.beginPath(); c.arc(sx, sy, 34 * rp, 0, 7); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(sx, sy, 22 * rp, 0, 7); c.fillStyle = col; c.fill(); c.restore(); }
    if (mv > 0) { const x = lerp(sx, px, mv), y = lerp(sy, py, mv) - Math.sin(mv * Math.PI) * 80;
      c.save(); c.globalAlpha = 1 - E(w, 27.25, .3); c.beginPath(); c.arc(x, y, pr2 + 5, 0, 7); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.beginPath(); c.arc(x, y, pr2, 0, 7); c.fillStyle = col; c.fill(); c.restore();
      if (mg <= 0 && mv >= 1) txt(c, ['OAT', 'COCOA', 'STONE'][i], px, 1340, F('JB', 600, 18), 'rgba(232,201,160,.9)', 'center', 3); }
  });
}

// ———————————————— 8 · Discovery → checkout (27.9 – 33.95) ————————————————
const DESK = { x: 60, y: 520, w: 960, h: 600 }, PHN = { x: 300, y: 250, w: 480, h: 1040 };
function shutter(c, w, t0, from, to) {   // eight bands slide across in turn, alternating sides
  from(c);
  for (let i = 0; i < 8; i++) { const p = E(w, t0 + i * .02, .27, ez); if (p <= 0) continue; const y = i * H / 8, dir = i % 2 ? 1 : -1;
    c.save(); c.beginPath(); c.rect(dir > 0 ? W * (1 - p) : 0, y, W * p, H / 8 + 1); c.clip(); to(c); c.restore(); }
}
function voDisplay(w) { const d1 = E(w, 28.22, .5, ez), d2 = E(w, 28.88, .5, ez); return { t: w, pin: 1, title: 1, det: 0, cmp: 0, rot: .3 * d1 - .5 * d2 * (1 - E(w, 29.5, .4, eio) * .4), pz: 1 + .05 * Math.sin(Math.PI * d1) }; }
function sGallery(c, w) {
  const vs = voDisplay(w);
  if (w < 28.37) return shutter(c, w, 27.95, cc => sBuild(cc, w), cc => S.volta(cc, vs));
  S.volta(c, vs);
  // a 360° ring under the product; its knob follows the drag
  const ra = E(w, 28.1, .5, eo); if (ra > 0) { c.save(); c.globalAlpha = ra; c.strokeStyle = 'rgba(212,255,58,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(540, 1040, 330 * ra, 42, 0, 0, 7); c.stroke();
    const ang = Math.PI / 2 + vs.rot * 3.2, kx = 540 + Math.cos(ang) * 330, ky = 1040 + Math.sin(ang) * 42; c.beginPath(); c.arc(kx, ky, 11, 0, 7); c.fillStyle = VO.lime; c.fill();
    c.beginPath(); c.ellipse(540, 1040, 330, 42, 0, Math.PI / 2, ang, ang < Math.PI / 2); c.strokeStyle = VO.lime; c.lineWidth = 4; c.stroke();
    txt(c, '360°  ·  DRAG TO TURN', 540, 1112, F('JB', 600, 20), 'rgba(212,255,58,.8)', 'center', 4); c.restore(); }
  const dr = (a, d, x0, x1) => { const p = seg(w, a, a + d); if (p <= 0 || p >= 1) return; const x = lerp(x0, x1, ez(p)); c.save(); c.globalAlpha = Math.sin(p * Math.PI); c.beginPath(); c.arc(x, 760, 34, 0, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.restore(); };
  dr(28.16, .55, 340, 760); dr(28.82, .55, 800, 300);
  // detail loupe: the page itself, magnified
  const lp = back(E(w, 29.2, .4)) * (1 - E(w, 29.8, .14, ez)); if (lp > 0) { const r = 210 * lp, lx = 700, ly = 600;
    c.save(); shadowed(c, () => { c.beginPath(); c.arc(lx, ly, r + 6, 0, 7); c.fillStyle = VO.lime; c.fill(); }, 'rgba(0,0,0,.6)', 50, 20);
    c.beginPath(); c.arc(lx, ly, r, 0, 7); c.clip(); c.translate(lx, ly); c.scale(2.6, 2.6); c.translate(-lx, -ly + 10); S.volta(c, { ...vs, det: 0 }); c.restore();
    if (lp > .8) { c.save(); c.globalAlpha = seg(lp, .8, 1); pill(c, lx - 90, ly + r + 22, 180, 44, VO.lime); txt(c, 'PROTEIN LEATHER', lx, ly + r + 51, F('JB', 700, 16), VO.bg, 'center', 2); c.restore(); } }
}
const SUG = () => [[I.es_orange, 'Oranges', 'Nagpur  ·  1 kg', '₹89'], [I.es_juice, 'Orange juice', 'Cold-press  ·  1 L', '₹120'], [I.es_juice2, 'Orange duo', '2 × 300 ml', '₹149']];
function ddSearch(w) { return { t: w, scroll: lerp(0, 230, E(w, 30.92, .4, eio)), cat: lerp(1, 0, E(w, 30.86, .3)), added: {}, count: 0 }; }
function sNav(c, w) {
  const cr = E(w, 29.9, .42, ez);
  if (cr < 1) { S.volta(c, voDisplay(w)); c.save(); c.beginPath(); c.arc(98, 266, cr * 2300, 0, 7); c.clip(); }
  S.daily(c, ddSearch(w));
  const fo = E(w, 30.0, .3, eo), q = 'Orang', n = Math.floor(clamp((w - 30.1) / .065, 0, 5)), dp = E(w, 30.3, .35, eo) * (1 - E(w, 30.82, .22, ez)), picked = w > 30.82;
  // the search field takes focus and the query is typed
  if (fo > 0) { pill(c, 48, 228, 984, 76, '#fff', null); c.save(); rr(c, 48, 228, 984, 76, 38); c.lineWidth = 3; c.strokeStyle = `rgba(15,122,61,${fo})`; c.stroke(); c.restore(); icSearch(c, 98, 268, DD.green);
    const shown = picked ? 'Oranges' : q.slice(0, n); txt(c, shown, 132, 278, F('IN', 600, 30), DD.ink);
    if (!picked && Math.floor(w * 4) % 2 === 0) { c.fillStyle = DD.green; c.fillRect(134 + tw(c, shown, F('IN', 600, 30)), 248, 3, 38); }
    if (picked) { c.save(); c.globalAlpha = E(w, 30.82, .2); c.beginPath(); c.arc(986, 266, 20, 0, 7); c.fillStyle = 'rgba(29,42,31,.1)'; c.fill(); c.strokeStyle = DD.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(979, 259); c.lineTo(993, 273); c.moveTo(993, 259); c.lineTo(979, 273); c.stroke(); c.restore(); }
    else { pill(c, 812, 240, 206, 52, DD.sun); txt(c, '⚡ 12 min', 915, 275, F('BR', 800, 26), DD.ink, 'center'); } }
  // suggestions
  if (dp > 0) { c.save(); c.fillStyle = `rgba(29,42,31,${.28 * dp})`; c.fillRect(0, 316, W, H - 316);
    const h = 4 * 112 + 24; c.beginPath(); c.rect(0, 316, W, (h + 40) * dp); c.clip();
    shadowed(c, () => { rr(c, 48, 322, 984, h, 30); c.fillStyle = '#fff'; c.fill(); }, 'rgba(20,40,20,.25)', 40, 16);
    SUG().forEach(([im, nm, sub, pr], i) => { const y = 334 + i * 112, hov = i === 0 ? E(w, 30.6, .15) : 0, ip = E(w, 30.34 + i * .05, .3, eo);
      c.save(); c.globalAlpha = ip; if (hov) { rr(c, 60, y, 960, 104, 22); c.fillStyle = `rgba(226,243,230,${hov})`; c.fill(); }
      c.save(); rr(c, 76, y + 14, 76, 76, 18); c.clip(); cover(c, im, 76, y + 14, 76, 76); c.restore();
      const hw = tw(c, 'Orang', F('BR', 700, 32)); txt(c, 'Orang', 178, y + 52, F('BR', 800, 32), DD.green); txt(c, nm.slice(5), 178 + hw, y + 52, F('BR', 700, 32), DD.ink);
      txt(c, sub, 178, y + 86, F('IN', 500, 24), DD.mute); txt(c, pr, 990, y + 64, F('BR', 800, 32), DD.ink, 'right'); c.restore(); });
    const y3 = 334 + 3 * 112; c.save(); c.globalAlpha = E(w, 30.5, .3, eo); txt(c, 'See all 24 results in', 82, y3 + 62, F('IN', 500, 27), DD.mute);
    txt(c, 'Fruits  →', 82 + tw(c, 'See all 24 results in ', F('IN', 500, 27)), y3 + 62, F('BR', 800, 27), DD.green); c.restore(); c.restore(); }
  touch(c, 540, 266, w, 30.0, 'rgba(29,42,31,.55)'); touch(c, 300, 386, w, 30.72, 'rgba(29,42,31,.55)');
  // the matching tile is picked out
  const hl = E(w, 31.0, .3, back) * (1 - E(w, 31.6, .2)); if (hl > 0) { const ty = 428 + 2 * 480 - 230; c.save(); c.globalAlpha = clamp(hl); rr(c, 48 - 8 * hl, ty - 8 * hl, 476 + 16 * hl, 456 + 16 * hl, 44); c.lineWidth = 6; c.strokeStyle = DD.green; c.stroke(); c.restore(); }
  if (cr < 1) c.restore();
}
function sReflow(c, w) {
  ground(c, '#F2EDE6', '#CDC4B6', 700);
  const p1 = E(w, 31.3, .62, eio), L1 = E(w, 31.42, .55, ez), p2 = E(w, 32.03, .62, eio), L2 = E(w, 32.05, .6, ez);
  const r = p2 > 0 ? lr(DESK, PHN, p2) : lr(FULL, DESK, p1), L = p2 > 0 ? 1 - L2 : L1, rad = p2 > 0 ? lerp(18, 56, p2) : 18 * p1;
  const chrome = p1 * (1 - p2), bez = p2;
  if (chrome > 0) { c.save(); c.globalAlpha = chrome; shadowed(c, () => { rr(c, r.x, r.y - 52, r.w, r.h + 52, 18); c.fillStyle = '#FBFAF8'; c.fill(); }, 'rgba(70,50,30,.3)', 70, 30);
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach((col, i) => { c.beginPath(); c.arc(r.x + 26 + i * 22, r.y - 26, 7, 0, 7); c.fillStyle = col; c.fill(); });
    pill(c, r.x + r.w / 2 - 170, r.y - 40, 340, 30, 'rgba(0,0,0,.06)'); txt(c, 'aurel.store', r.x + r.w / 2, r.y - 19, F('IN', 500, 18), 'rgba(0,0,0,.55)', 'center'); c.restore(); }
  if (bez > 0) { c.save(); c.globalAlpha = bez; shadowed(c, () => { rr(c, r.x - 14, r.y - 14, r.w + 28, r.h + 28, rad + 14); c.fillStyle = '#0A0A0B'; c.fill(); }, 'rgba(70,50,30,.35)', 80, 36); c.restore(); }
  const tapP = seg(w, 32.72, 33.0);
  S.aurelGrid(c, r.x, r.y, r.w, r.h, L, { r: rad, tap: 0, tapP });
  if (w > 32.6) { touch(c, 427, 598, w, 32.76); }
  // bottom sheet → pay → placed
  const sh = E(w, 32.86, .42, eo); if (sh > 0) {
    c.save(); c.beginPath(); rr(c, r.x, r.y, r.w, r.h, rad); c.clip();
    c.fillStyle = `rgba(20,14,10,${.35 * sh})`; c.fillRect(r.x, r.y, r.w, r.h);
    const y0 = lerp(r.y + r.h, r.y + r.h - 470, sh), x0 = r.x;
    rr(c, x0, y0, r.w, 520, 36); c.fillStyle = '#FBF8F3'; c.fill(); pill(c, x0 + r.w / 2 - 30, y0 + 14, 60, 8, 'rgba(42,33,27,.2)');
    c.save(); rr(c, x0 + 30, y0 + 50, 110, 140, 10); c.clip(); cover(c, I.fa_hero, x0 + 30, y0 + 50, 110, 140, { fy: .3 }); c.restore();
    txt(c, 'Merino Crew', x0 + 160, y0 + 92, F('BO', 500, 34), AU.ink); txt(c, 'Oat · Size M', x0 + 160, y0 + 128, F('IN', 500, 20), AU.mute); txt(c, '₹4,800', x0 + 160, y0 + 172, F('IN', 600, 24), AU.ink);
    c.fillStyle = AU.line; c.fillRect(x0 + 30, y0 + 220, r.w - 60, 1.5);
    txt(c, 'Total', x0 + 30, y0 + 268, F('IN', 500, 22), AU.mute); txt(c, '₹4,800', x0 + r.w - 30, y0 + 268, F('IN', 700, 24), AU.ink, 'right');
    const pay = E(w, 33.36, .22), ok = E(w, 33.58, .3, back), bw = lerp(r.w - 60, 76, pay), bx = x0 + r.w / 2 - bw / 2, by = y0 + 310;
    rr(c, bx, by, bw, 76, 38); c.fillStyle = mix(AU.ink, '#2E7D4F', ok); c.fill();
    if (pay < .3) txt(c, 'Pay ₹4,800', x0 + r.w / 2, by + 48, F('IN', 600, 26), '#fff', 'center');
    else if (ok <= 0) { c.save(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(x0 + r.w / 2, by + 38, 16, w * 12, w * 12 + 4.2); c.stroke(); c.restore(); }
    else { check(c, x0 + r.w / 2, by + 38, 34 * ok, '#fff', clamp(ok), 5); c.save(); c.globalAlpha = clamp(ok); txt(c, 'Order placed', x0 + r.w / 2, by + 122, F('BO', 500, 34), AU.ink, 'center'); c.restore(); }
    c.restore();
  }
  touch(c, 540, PHN.y + PHN.h - 470 + 348, w, 33.36);
  const lv = E(w, 31.3, .36, ei); if (lv < 1) { c.save(); c.translate(-W * lv, 0); S.daily(c, ddSearch(w)); c.restore(); }
}

// ———————————————— 9 · Every element has a purpose: the page separates into its layers (33.9 – 36.3) ————————————————
const BANDS = [[100, 314, 'SEARCH'], [314, 410, 'NAVIGATE'], [410, 1296, 'DISCOVER'], [1296, 1424, 'CONVERT']];
function pagePhone(w) { pgc.setTransform(1, 0, 0, 1, 0, 0); S.daily(pgc, { t: w, scroll: 0, cat: 0, added: { 0: 1 }, count: 1, cart: 1, total: '₹120' }); }
function sPurpose(c, w, phone = PHN) {
  ground(c, '#1B3A27', '#06110A', 700); pagePhone(w);
  const sc = phone.w / W, sep = E(w, 34.02, .6, eo) * (1 - E(w, 35.5, .45, ez));
  c.save(); c.globalAlpha = 1 - sep; shadowed(c, () => { rr(c, phone.x - 14, phone.y - 14, phone.w + 28, phone.h + 28, 70); c.fillStyle = '#0A0A0B'; c.fill(); }, 'rgba(0,0,0,.6)', 80, 36); c.restore();
  c.save(); c.globalAlpha = 1 - sep; c.beginPath(); rr(c, phone.x, phone.y, phone.w, phone.h, 56); c.clip(); c.drawImage(pg, phone.x, phone.y, phone.w, phone.h);
  const wp = E(w, 33.92, .3, ez); if (wp < 1) { c.beginPath(); c.rect(phone.x, phone.y, phone.w, phone.h * (1 - wp)); c.clip(); c.translate(phone.x, phone.y); c.scale(phone.w / W, phone.w / W); S.aurel(c, { t: w, hero: I.fa_hero, heroFy: .3, head: 1 }); }
  c.restore();
  if (sep <= 0) { // the checkout sheet still sits on the page for a moment, then slides away
    return; }
  BANDS.forEach(([a, b, lab], i) => {
    const off = (i - 1.5) * sep, ly = phone.y + a * sc + off * 120 + 70 * sep, lx = phone.x - 70 * sep + off * 24;
    c.save(); c.translate(lx, ly); c.transform(1, -.14 * sep, 0, 1, 0, 0);
    shadowed(c, () => { c.fillStyle = DD.bg; c.fillRect(0, 0, phone.w, (b - a) * sc); }, 'rgba(0,0,0,.55)', 40, 20);
    c.drawImage(pg, 0, a, W, b - a, 0, 0, phone.w, (b - a) * sc);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.strokeRect(0, 0, phone.w, (b - a) * sc); c.restore();
    const lp = E(w, 34.4 + i * .18, .4, eo) * (1 - E(w, 35.4, .2)); if (lp <= 0) return;
    const yy = ly + (b - a) * sc / 2 - .14 * sep * phone.w, x0 = lx + phone.w + 16;
    c.save(); c.globalAlpha = lp; c.strokeStyle = 'rgba(255,200,61,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + 90 * lp, yy); c.stroke();
    c.beginPath(); c.arc(x0, yy, 5, 0, 7); c.fillStyle = DD.sun; c.fill(); c.restore();
    rise(c, lab, x0 + 106, yy + 9, F('JB', 600, 24), '#FFF7EA', lp, 'left', 4, 26); rise(c, '0' + (i + 1), x0 + 106, yy - 24, F('JB', 600, 16), 'rgba(255,200,61,.85)', lp, 'left', 3, 18);
  });
}

// ———————————————— 10 · Behind the storefront: listings, inventory, orders, your workflow (36.2 – 43.0) ————————————————
const AD = { bg: '#111317', s1: '#181B21', s2: '#20242B', line: 'rgba(255,255,255,.07)', tx: '#EEF0F3', mute: '#878E99', mint: '#5BE3A8', clay: '#E0A979', amber: '#F2B84B' };
const WIN = { x: 48, y: 170, w: 984, h: 1250 };
const ROWS = () => [[I.fa_hero, 'Merino Crew', 'YB-KN-014', '₹4,800', 24], [I.el_white, 'Arc One', 'YB-AU-001', '₹12,990', 12], [I.be_jar, 'Cloud Cream', 'YB-SK-210', '₹990', 9], [I.es_orange, 'Fresh Squeeze', 'YB-JU-118', '₹99', 4], [I.be_serum, 'Glow Serum', 'YB-SK-118', '₹1,450', 31], [I.es_crate, 'Farm Veg Box', 'YB-VG-031', '₹349', 17]];
function thumb(c, im, x, y, w, h, r = 12) { c.save(); rr(c, x, y, w, h, r); c.clip(); cover(c, im, x, y, w, h, { fy: .3 }); c.restore(); }
function sAdmin(c, w) {
  ground(c, '#171A20', AD.bg, 700);
  const mv = E(w, 36.25, .8, eio), small = { x: 70, y: 200, w: 260, h: 563 }, ph = lr(PHN, small, mv);
  const ex = E(w, 37.32, .62, eio), win = lr(small, WIN, ex);
  if (ex < 1) { // the storefront steps aside…
    c.save(); shadowed(c, () => { rr(c, ph.x - 8, ph.y - 8, ph.w + 16, ph.h + 16, 40 * ph.w / 480 + 8); c.fillStyle = '#0A0A0B'; c.fill(); }, 'rgba(0,0,0,.6)', 60, 30);
    pagePhone(w); c.beginPath(); rr(c, ph.x, ph.y, ph.w, ph.h, 56 * ph.w / 480); c.clip(); c.drawImage(pg, ph.x, ph.y, ph.w, ph.h); c.restore(); }
  if (ex <= 0) return;
  // …and its back office expands out of it
  c.save(); shadowed(c, () => { rr(c, win.x, win.y, win.w, win.h, 28); c.fillStyle = AD.bg; c.fill(); }, 'rgba(0,0,0,.6)', 70, 30);
  rr(c, win.x, win.y, win.w, win.h, 28); c.strokeStyle = `rgba(255,255,255,${.09 * (1 - ex) + .04})`; c.lineWidth = 1.5; c.stroke(); c.beginPath(); rr(c, win.x, win.y, win.w, win.h, 28); c.clip();
  const ca = E(w, 37.7, .35); c.globalAlpha = ca;
  const X = WIN.x, Y = WIN.y;
  // sidebar
  c.fillStyle = AD.s1; c.fillRect(X, Y, 110, WIN.h); rr(c, X + 27, Y + 34, 56, 56, 14); c.fillStyle = YB.blue; c.fill(); txt(c, 'y', X + 55, Y + 72, F('SG', 700, 38), '#fff', 'center');
  const tab = w < 39.1 ? 0 : w < 40.0 ? 1 : 2, tp = w < 39.1 ? 0 : w < 40.0 ? E(w, 39.1, .3) : 1 + E(w, 40.0, .3);
  for (let i = 0; i < 5; i++) { const y = Y + 150 + i * 90, on = clamp(1 - Math.abs(tp - i)); rr(c, X + 31, y, 48, 48, 12); c.fillStyle = on > .5 ? 'rgba(224,169,121,.18)' : 'rgba(255,255,255,.05)'; c.fill();
    c.fillStyle = on > .5 ? AD.clay : AD.mute; c.fillRect(X + 43, y + 17, 24, 3); c.fillRect(X + 43, y + 24, 18, 3); c.fillRect(X + 43, y + 31, 22, 3); }
  // tabs
  const TABS = ['Products', 'Inventory', 'Orders']; let tx = X + 150; const tpos = [];
  TABS.forEach((n, i) => { const on = clamp(1 - Math.abs(tp - i)); txt(c, n, tx, Y + 82, F('IN', 600, 30), mix(AD.mute, AD.tx, on)); const ww = tw(c, n, F('IN', 600, 30)); tpos.push([tx, ww]); tx += ww + 44; });
  const ia = Math.floor(tp), fr = tp - ia, a0 = tpos[Math.min(ia, 2)], a1 = tpos[Math.min(ia + 1, 2)];
  rr(c, lerp(a0[0], a1[0], ez(fr)), Y + 100, lerp(a0[1], a1[1], ez(fr)), 4, 2); c.fillStyle = AD.clay; c.fill();
  c.fillStyle = AD.line; c.fillRect(X + 130, Y + 120, WIN.w - 150, 1.5);
  pill(c, X + WIN.w - 210, Y + 46, 180, 52, AD.clay); txt(c, '+  Product', X + WIN.w - 120, Y + 80, F('IN', 600, 22), '#1B130D', 'center');
  // products / inventory table
  const tOut = E(w, 40.02, .35, ez);
  if (tOut < 1) { c.save(); c.translate(-300 * tOut, 0); c.globalAlpha *= 1 - tOut;
    const inv = E(w, 39.12, .5, eo);
    txt(c, 'PRODUCT', X + 150, Y + 168, F('JB', 600, 16), AD.mute, 'left', 3); txt(c, 'PRICE', X + 640, Y + 168, F('JB', 600, 16), AD.mute, 'right', 3); txt(c, inv > .5 ? 'STOCK' : 'STATUS', X + 940, Y + 168, F('JB', 600, 16), AD.mute, 'right', 3);
    ROWS().forEach(([im, n, sku, pr, stock], i) => {
      const p = E(w, 38.12 + i * .07, .45, eo); if (p <= 0) return; const y = Y + 196 + i * 150, dx = (1 - p) * 160;
      c.save(); c.globalAlpha *= clamp(p * 2); c.translate(dx, 0);
      rr(c, X + 136, y, WIN.w - 166, 132, 18); c.fillStyle = i === 0 && w > 39.4 && w < 40.1 ? 'rgba(91,227,168,.07)' : AD.s1; c.fill();
      thumb(c, im, X + 154, y + 16, 100, 100);
      txt(c, n, X + 278, y + 58, F('IN', 600, 28), AD.tx); txt(c, sku, X + 278, y + 94, F('JB', 600, 18), AD.mute, 'left', 1);
      txt(c, pr, X + 640, y + 74, F('IN', 600, 26), AD.tx, 'right');
      if (inv < 1) { c.save(); c.globalAlpha *= 1 - inv; pill(c, X + 820, y + 46, 120, 40, 'rgba(91,227,168,.14)'); txt(c, 'Active', X + 880, y + 73, F('IN', 600, 20), AD.mint, 'center'); c.restore(); }
      if (inv > 0) { let s = stock; if (i === 0) s = 24 - (w > 39.55 ? 1 : 0) - (w > 39.86 ? 1 : 0);
        const low = s < 6, bw = 150 * Math.min(1, s / 30) * E(w, 39.15 + i * .05, .5, eo); c.save(); c.globalAlpha *= inv;
        rr(c, X + 700, y + 62, 150, 10, 5); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); rr(c, X + 700, y + 62, Math.max(bw, 1), 10, 5); c.fillStyle = low ? AD.amber : AD.mint; c.fill();
        const bump = i === 0 ? Math.max(Math.sin(seg(w, 39.55, 39.75) * Math.PI), Math.sin(seg(w, 39.86, 40.06) * Math.PI)) : 0;
        txt(c, String(s), X + 942, y + 78 - bump * 6, F('IN', 700, 30), low ? AD.amber : AD.tx, 'right');
        if (low) { pill(c, X + 700, y + 86, 64, 28, 'rgba(242,184,75,.16)'); txt(c, 'LOW', X + 732, y + 106, F('JB', 700, 14), AD.amber, 'center', 2); }
        if (i === 0 && bump > 0) { c.beginPath(); c.arc(X + 880, y + 68, 6 + bump * 6, 0, 7); c.fillStyle = `rgba(91,227,168,${bump})`; c.fill(); }
        c.restore(); }
      c.restore();
    });
    c.restore(); }
  // orders board
  const kb = E(w, 40.06, .45, eo);
  if (kb > 0) { c.save(); c.translate(300 * (1 - kb), 0); c.globalAlpha *= kb;
    const COLS = [['New', AD.clay], ['Packed', '#8FB4FF'], ['Shipped', AD.mint]], cx0 = X + 136, cw = 262, gap = 18;
    const m1 = E(w, 40.4, .5, eio), m2 = E(w, 40.95, .5, eio);
    // each card's (column, slot) before, after the first move, after the second
    const CARDS = [['#YB-1047', I.be_serum, '₹1,450', [0, 0], [1, 2], [1, 1]], ['#YB-1048', I.el_white, '₹12,990', [0, 1], [0, 0], [0, 0]], ['#YB-1049', I.es_juice, '₹120', [0, 2], [0, 1], [0, 1]],
      ['#YB-1044', I.be_jar, '₹990', [1, 0], [1, 0], [2, 2]], ['#YB-1045', I.es_fruit, '₹299', [1, 1], [1, 1], [1, 0]], ['#YB-1041', I.fa_hero, '₹4,800', [2, 0], [2, 0], [2, 0]], ['#YB-1042', I.es_orange, '₹89', [2, 1], [2, 1], [2, 1]]];
    const cnt = [[3, 2, 2], [2, 3, 2], [2, 2, 3]][m2 > .5 ? 2 : m1 > .5 ? 1 : 0];
    COLS.forEach(([n, col], i) => { const x = cx0 + i * (cw + gap); rr(c, x, Y + 150, cw, 1000, 20); c.fillStyle = 'rgba(255,255,255,.025)'; c.fill();
      c.beginPath(); c.arc(x + 26, Y + 192, 7, 0, 7); c.fillStyle = col; c.fill(); txt(c, n, x + 44, Y + 201, F('IN', 600, 26), AD.tx); txt(c, String(cnt[i]), x + cw - 22, Y + 201, F('IN', 600, 24), AD.mute, 'right'); });
    const P = ([col, sl]) => [cx0 + col * (cw + gap) + 12, Y + 230 + sl * 160];
    const draws = CARDS.map(([id, im, amt, s0, s1, s2]) => { const a = P(s0), b = P(s1), d = P(s2); let x = lerp(a[0], b[0], m1), y = lerp(a[1], b[1], m1); x = lerp(x, d[0], m2); y = lerp(y, d[1], m2);
      const lift = Math.max(s0[0] !== s1[0] ? Math.sin(m1 * Math.PI) : 0, s1[0] !== s2[0] ? Math.sin(m2 * Math.PI) : 0); y -= lift * 50;
      const st = (m2 > .5 ? s2 : m1 > .5 ? s1 : s0)[0]; return { id, im, amt, x, y, lift, st }; }).sort((p, q) => p.lift - q.lift);
    draws.forEach(({ id, im, amt, x, y, lift, st }) => {
      c.save(); if (lift > 0) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40 * lift; c.shadowOffsetY = 20 * lift; }
      rr(c, x, y, cw - 24, 144, 16); c.fillStyle = lift > 0 ? AD.s2 : AD.s1; c.fill(); c.restore();
      thumb(c, im, x + 14, y + 18, 70, 108, 10); txt(c, id, x + 98, y + 56, F('JB', 700, 20), AD.tx, 'left', 1); txt(c, amt, x + 98, y + 92, F('IN', 600, 22), AD.mute);
      pill(c, x + 98, y + 106, 74, 24, ['rgba(224,169,121,.18)', 'rgba(143,180,255,.18)', 'rgba(91,227,168,.18)'][st]);
      txt(c, ['NEW', 'PACKED', 'SHIPPED'][st], x + 135, y + 123, F('JB', 700, 11), [AD.clay, '#8FB4FF', AD.mint][st], 'center', 1);
    });
    c.restore(); }
  // your workflow: switches for this business's own rules
  const wf = E(w, 41.1, .5, eo);
  if (wf > 0) { const y0 = lerp(Y + WIN.h, Y + WIN.h - 420, wf); c.save(); c.globalAlpha *= clamp(wf * 2);
    shadowed(c, () => { rr(c, X + 130, y0, WIN.w - 150, 440, 26); c.fillStyle = AD.s2; c.fill(); }, 'rgba(0,0,0,.5)', 50, -10);
    txt(c, 'YOUR WORKFLOW', X + 170, y0 + 64, F('JB', 600, 18), AD.mute, 'left', 4);
    [['GST invoices on every order', 41.5], ['Cash on delivery for metros', 41.76], ['Stock across 2 warehouses', 42.02]].forEach(([n, t0], i) => {
      const y = y0 + 130 + i * 90, on = E(w, t0, .25, back); txt(c, n, X + 170, y + 10, F('IN', 600, 28), AD.tx);
      pill(c, X + WIN.w - 140, y - 22, 90, 50, mix('#3A3F48', AD.mint, clamp(on))); c.beginPath(); c.arc(X + WIN.w - 115 + 40 * on, y + 3, 19, 0, 7); c.fillStyle = '#fff'; c.fill(); });
    c.restore(); }
  c.restore();
}

// ———————————————— 11 · Looks good → easier to shop → simpler to run (42.95 – 49.3) ————————————————
function soPage(c, s) {   // solenne, with the bag state drawn over its button
  S.solenne(c, s); const ad = s.added ?? 0, bg = s.bag ?? 0;
  if (ad > 0) { const k = 1 - .04 * Math.sin(clamp(ad * 2) * Math.PI); c.save(); c.translate(872, 1382); c.scale(k, k); rr(c, -160, -34, 320, 68, 34); c.fillStyle = mix(SO.terra, '#5E2414', clamp(ad * 1.5)); c.fill();
    if (ad > .4) { c.globalAlpha = seg(ad, .4, .8); check(c, -70, 0, 26, '#fff', seg(ad, .4, 1), 4); txt(c, 'Added', 20, 10, F('IN', 600, 27), '#fff', 'center'); } c.restore(); }
  if (bg > 0) { const k = back(bg); c.beginPath(); c.arc(1026, 162, 15 * k, 0, 7); c.fillStyle = SO.terra; c.fill(); if (k > .5) txt(c, '1', 1026, 170, F('IN', 700, 20), '#fff', 'center'); }
}
function sGood(c, w) {
  const sq = E(w, 42.95, .25, ei), sl = E(w, 43.18, .14, ei), op = E(w, 43.3, .45, eo);
  if (op <= 0) { ground(c, '#171A20', AD.bg, 700); const hh = WIN.h * Math.max(1 - sq, .004), ww = WIN.w * (1 - sl);
    c.save(); c.fillStyle = sq < 1 ? AD.bg : '#fff'; rr(c, 540 - ww / 2, 795 - hh / 2, ww, hh, Math.min(28, hh / 2)); c.fill(); if (sq >= 1) { c.shadowColor = '#fff'; c.shadowBlur = 30; c.fill(); } c.restore(); return; }
  const sh = E(w, 47.3, .62, eio), k = lerp(1, .56, sh), px = lerp(0, 237.6, sh), py = lerp(0, 112, sh);
  ground(c, '#3A1D14', '#120806', 760);
  const st = { t: w, head: 1, tex: 1, info: 1, size: 0, archZ: 1 + .05 * seg(w, 43.3, 47.3), added: E(w, 46.62, .35), bag: E(w, 46.98, .3) };
  c.save(); c.translate(px, py); c.scale(k, k);
  if (op < 1) { c.beginPath(); c.rect(0, 960 - 960 * op, W, 1920 * op); c.clip(); }
  if (sh > 0) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 60 / k; c.shadowOffsetY = 30 / k; c.fillStyle = SO.bg; c.fillRect(0, 0, W, H); c.shadowColor = 'transparent'; c.beginPath(); rr(c, 0, 0, W, H, 40 * sh / k); c.clip(); }
  soPage(c, st);
  const ls = seg(w, 44.85, 45.7); if (ls > 0 && ls < 1) { c.save(); arch(c, ARCH.x, ARCH.y, ARCH.w, ARCH.h); c.clip(); const gx = lerp(-500, 1600, eio(ls)); const g = c.createLinearGradient(gx - 220, 0, gx + 220, 500); g.addColorStop(0, 'rgba(255,248,235,0)'); g.addColorStop(.5, 'rgba(255,248,235,.32)'); g.addColorStop(1, 'rgba(255,248,235,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
  touch(c, 872, 1382, w, 46.6);
  flyItem(c, I.be_jar, 540, 700, 1008, 180, seg(w, 46.66, 47.0), 60);
  c.restore();
  // the order lands in the back office at the same moment
  const ac = E(w, 47.52, .5, eo); if (ac > 0) {
    const bx = px + 1008 * k, by = py + 180 * k, y0 = lerp(1500, 1222, ac);
    const lp = seg(w, 47.55, 47.82); c.save(); c.setLineDash([6, 9]); c.strokeStyle = 'rgba(91,227,168,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by + 30); c.lineTo(bx, lerp(by + 30, y0, Math.min(1, ac * 1.3))); c.stroke(); c.setLineDash([]);
    if (lp > 0 && lp < 1) { c.beginPath(); c.arc(bx, lerp(by + 30, y0, eio(lp)), 8, 0, 7); c.fillStyle = AD.mint; c.fill(); } c.restore();
    c.save(); c.globalAlpha = clamp(ac * 2); shadowed(c, () => { rr(c, 120, y0, 840, 210, 28); c.fillStyle = AD.s1; c.fill(); }, 'rgba(0,0,0,.55)', 50, 24);
    rr(c, 120, y0, 840, 210, 28); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1.5; c.stroke();
    thumb(c, I.be_jar, 148, y0 + 28, 118, 154, 14);
    txt(c, 'NEW ORDER', 292, y0 + 58, F('JB', 700, 17), AD.mint, 'left', 4); txt(c, '#YB-2031 · Cloud Cream', 292, y0 + 100, F('IN', 600, 30), AD.tx);
    [['Paid ✓', 47.76, AD.mint], ['Stock 9 → 8', 48.08, '#8FB4FF'], ['Ready to pack', 48.5, AD.clay]].forEach(([n, t0, col], i) => { const p = back(E(w, t0, .3)); if (p <= 0) return;
      const fw = tw(c, n, F('IN', 600, 21)) + 36, x = 292 + [0, 128, 320][i]; c.save(); c.translate(x + fw / 2, y0 + 152); c.scale(p, p); pill(c, -fw / 2, -22, fw, 44, 'rgba(255,255,255,.06)', col); txt(c, n, 0, 7, F('IN', 600, 21), col, 'center'); c.restore(); });
    c.restore(); }
}

// ———————————————— 12 · Every brand its own storefront: the four stores converge (49.2 – 52.8) ————————————————
const FAN = [{ k: 'volta', x: 300, rot: -11, from: [-500, 820, -30] }, { k: 'daily', x: 780, rot: 11, from: [1580, 820, 30] }, { k: 'aurel', x: 620, rot: 3.5, from: [620, 2500, 0] }, { k: 'solenne', x: 460, rot: -3.5, from: null }];
const FS = .36;
function fanState(k, w) {
  if (k === 'aurel') return { t: w, hero: I.fa_hero, heroFy: .3, head: 1, added: 1, bag: 1 };
  if (k === 'volta') return { t: w * 1.3, det: 1, cmp: 1, title: 1, pin: 1, sweep: seg(w, 50.9, 51.6) };
  if (k === 'solenne') return { t: w, tex: 1, info: 1, head: 1, size: 0, added: 1, bag: 1 };
  return { t: w, scroll: 300 + 200 * seg(w, 49.5, 52.5), added: { 4: 1 }, count: 1, cart: 1, total: '₹99' };
}
function sConverge(c, w) {
  ground(c, mix('#1A1210', '#16234F', E(w, 50.0, 2.0, eio)), '#05070F', 800);
  const ga = E(w, 51.8, .45, ez);   // gather into one stack
  FAN.forEach((f, i) => {
    let cx, cy, rot, sc = FS;
    const p = f.from ? spring(seg(w, 49.3 + [0, .1, .2][i] * 1.2, 49.3 + [0, .1, .2][i] * 1.2 + .85), 7, .55) : E(w, 49.25, .7, eio);
    if (f.from) { cx = lerp(f.from[0], f.x, p); cy = lerp(f.from[1], 820, p); rot = lerp(f.from[2], f.rot, p); }
    else { const k = lerp(.56, FS, p); sc = k; cx = lerp(237.6 + W * .56 / 2, f.x, p); cy = lerp(112 + H * .56 / 2, 820, p); rot = lerp(0, f.rot, p); }
    const lift = Math.sin(seg(w, 50.88 + i * .14, 51.38 + i * .14) * Math.PI) * 34;
    cx = lerp(cx, 540, ga); cy = lerp(cy - lift, 800, ga); rot = lerp(rot, 0, ga);
    c.save(); c.translate(cx, cy); c.rotate(rot * Math.PI / 180); c.translate(-W * sc / 2, -H * sc / 2);
    S.placed(c, f.k === 'solenne' ? soPage : S.STORES[f.k], fanState(f.k, w), 0, 0, sc, 32, { shadowCol: 'rgba(0,0,0,.6)', blur: 60, dy: 30 }); c.restore();
  });
  // the stack collapses into the Elbow Grease navy
  const nv = E(w, 52.22, .5, eo); if (nv > 0) { c.save(); c.beginPath(); c.arc(540, 800, nv * 1500, 0, 7); c.clip(); sFinale(c, w); c.restore(); }
}

// ———————————————— 13 · Your brand. Your identity. Your online store. → Comment "WEBSITE" (52.6 – end) ————————————————
function finaleBg(c, w) {
  const g = c.createRadialGradient(540, 420 + Math.sin(w * .5) * 40, 40, 540, 900, 1500); g.addColorStop(0, '#24479F'); g.addColorStop(.55, EG.navy); g.addColorStop(1, '#070E2A');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function fitFont(c, s, max, size) { let f = size; while (f > 40 && tw(c, s, F('PO', 800, f), -2) > max) f -= 2; return f; }
function sFinale(c, w) {
  finaleBg(c, w);
  // logo: the monogram disc lands first, the wordmark unrolls beside it
  const lg = E(w, 52.26, .55, back), lx = 158, ly = 250;
  if (lg > 0) { c.save(); c.translate(lx, ly); c.scale(lg, lg); shadowed(c, () => { c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fillStyle = '#fff'; c.fill(); }, 'rgba(0,0,0,.35)', 40, 14);
    c.beginPath(); c.arc(0, 0, 78, 0, 7); c.strokeStyle = EG.yellow; c.lineWidth = 4; c.stroke();
    const mh = 96, mw = mh * I.mono.width / I.mono.height; c.drawImage(I.mono, -mw / 2, -mh / 2, mw, mh); c.restore(); }
  const wp = E(w, 52.6, .6, eo); if (wp > 0) { const h = 92, ww = h * I.wordW.width / I.wordW.height; c.save(); c.beginPath(); c.rect(250, ly - 70, (ww + 20) * wp, 140); c.clip(); c.drawImage(I.wordW, 256, ly - h / 2, ww, h); c.restore(); }
  // three lines, each on its word
  const L = [['Your brand.', 52.72, 560], ['Your identity.', 53.94, 690], ['Your online store.', 55.1, 820]];
  const fs = fitFont(c, 'Your online store.', 900, 100);
  L.forEach(([s, t0, y], i) => {
    if (i < 2) riseLetters(c, s, 90, y, F('PO', 800, fs), '#FFFFFF', t0, w, .03, .5, 'left', -2, fs);
    else { riseLetters(c, 'Your ', 90, y, F('PO', 800, fs), '#FFFFFF', t0, w, .03, .5, 'left', -2, fs); riseLetters(c, 'online store.', 90 + tw(c, 'Your ', F('PO', 800, fs), -2), y, F('PO', 800, fs), EG.yellow, t0 + .12, w, .03, .5, 'left', -2, fs); }
  });
  const rl = E(w, 56.0, .6, eo); if (rl > 0) { c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(90, 905, 900 * rl, 2); }
  // CTA: a comment bubble that types WEBSITE
  const bp = E(w, 56.16, .45, back);
  if (bp > 0) { c.save(); c.translate(0, -100); c.translate(90, 1180); c.scale(bp, bp); c.translate(-90, -1180);
    shadowed(c, () => { rr(c, 90, 1060, 820, 140, 36); c.fillStyle = EG.yellow; c.fill(); c.beginPath(); c.moveTo(130, 1190); c.lineTo(130, 1250); c.lineTo(196, 1196); c.closePath(); c.fill(); }, 'rgba(0,0,0,.35)', 40, 16);
    const f = F('PO', 800, 58), base = 'Comment “'; txt(c, base, 136, 1152, f, EG.navy, 'left', -1); let x = 136 + tw(c, base, f, -1);
    const word = 'WEBSITE'; let typed = 0; for (let i = 0; i < word.length; i++) { const p = E(w, 56.9 + i * .07, .14, eo); if (p <= 0) break; typed = i + 1;
      c.save(); c.globalAlpha = p; txt(c, word[i], x, 1152 + (1 - p) * 14, f, EG.navy, 'left', -1); c.restore(); x += tw(c, word[i], f, -1); }
    if (typed === word.length) { const p = E(w, 57.45, .12); if (p > 0) txt(c, '”', x, 1152, f, EG.navy, 'left'); }
    else if (Math.floor(w * 3) % 2 === 0 || w < 56.9) { c.fillStyle = EG.navy; c.fillRect(x + 4, 1098, 5, 64); }
    // a shimmer passes once the word is in
    const sm = seg(w, 57.7, 58.5); if (sm > 0 && sm < 1) { c.save(); rr(c, 90, 1060, 820, 140, 36); c.clip(); const gx = lerp(0, 1100, sm); const g = c.createLinearGradient(gx - 120, 0, gx + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(90, 1060, 820, 140); c.restore(); }
    c.restore(); }
  const fp = E(w, 56.5, .6, eo); if (fp > 0) { c.save(); c.globalAlpha = fp;
    txt(c, 'Elbow Grease Business Solutions Pvt. Ltd.', 90, 1236, F('IN', 600, 28), 'rgba(255,255,255,.85)'); c.restore(); }
  // contact details: phone, email, website
  const CT = [['phone', '+91 72400 22271'], ['mail', 'connect@elbowgrease.in'], ['web', 'www.elbowgrease.in']];
  CT.forEach(([ic, s], i) => { const p = E(w, 56.7 + i * .12, .5, eo); if (p <= 0) return; const y = 1300 + i * 58 + (1 - p) * 16;
    c.save(); c.globalAlpha = p; c.beginPath(); c.arc(112, y - 9, 22, 0, 7); c.fillStyle = EG.yellow; c.fill();
    contactIcon(c, ic, 112, y - 9); txt(c, s, 150, y, F('IN', 600, 30), '#FFFFFF'); c.restore(); });
  const np = E(w, 57.2, .6, eo); if (np > 0) { c.save(); c.globalAlpha = np; txt(c, 'Storefronts shown are fictional concept designs.', 90, 1490, F('IN', 400, 20), 'rgba(255,255,255,.45)'); c.restore(); }
}
function contactIcon(c, k, x, y) {
  c.save(); c.translate(x, y); c.strokeStyle = EG.navy; c.fillStyle = EG.navy; c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round';
  if (k === 'phone') { c.rotate(-.5); rr(c, -6, -11, 12, 22, 4); c.fill(); c.fillStyle = EG.yellow; c.fillRect(-3.5, -6, 7, 10); }
  else if (k === 'mail') { rr(c, -11, -8, 22, 16, 2.5); c.stroke(); c.beginPath(); c.moveTo(-10, -6); c.lineTo(0, 2); c.lineTo(10, -6); c.stroke(); }
  else { c.beginPath(); c.arc(0, 0, 11, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, 0, 4.5, 11, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.moveTo(-9, -5.5); c.lineTo(9, -5.5); c.moveTo(-9, 5.5); c.lineTo(9, 5.5); c.stroke(); }
  c.restore();
}

// ———————————————— timeline ————————————————
export function draw(c, w) {
  c.setTransform(c.getTransform());
  if (w < 4.6) return sOpen(c, w);
  if (w < 5.12) return sToAurel(c, w);
  if (w < 7.0) return sFashion(c, w);
  if (w < 7.5) return sToVolta(c, w);
  if (w < 8.98) return S.volta(c, voltaState(w));
  if (w < 9.46) return sToSolenne(c, w);
  if (w < 10.6) return S.solenne(c, soState(w));
  if (w < 11.02) return sToDaily(c, w);
  if (w < 14.06) return sDaily(c, w);
  if (w < 20.42) return sGrid(c, w);
  if (w < 24.0) return sBreak(c, w);
  if (w < 27.95) return sBuild(c, w);
  if (w < 29.9) return sGallery(c, w);
  if (w < 31.3) return sNav(c, w);
  if (w < 33.92) return sReflow(c, w);
  if (w < 36.25) return sPurpose(c, w);
  if (w < 42.95) return sAdmin(c, w);
  if (w < 49.25) return sGood(c, w);
  if (w < 52.72) return sConverge(c, w);
  return sFinale(c, w);
}
// caption treatment per moment: dark or light ground, keyword colour of the scene on screen
export function capStyle(w) {
  if (w >= 52.5) return { hide: true };
  if (w < 4.75) return { dark: false, accent: YB.blue };
  if (w < 7.2) return { dark: false, accent: AU.clay };
  if (w < 9.2) return { dark: true, accent: VO.lime };
  if (w < 10.8) return { dark: false, accent: SO.terra };
  if (w < 14.15) return { dark: false, accent: DD.green };
  if (w < 26.5) return { dark: true, accent: w < 20.5 ? '#FFD580' : EG.yellow };
  if (w < 28.0) return { dark: false, accent: AU.clay };
  if (w < 29.95) return { dark: true, accent: VO.lime };
  if (w < 31.35) return { dark: false, accent: DD.green };
  if (w < 33.95) return { dark: false, accent: AU.clay };
  if (w < 36.2) return { dark: true, accent: DD.sun };
  if (w < 43.3) return { dark: true, accent: AD.mint };
  if (w < 47.4) return { dark: false, accent: SO.terra };
  return { dark: true, accent: EG.yellow };
}
// sound events (voice time)
export function events() {
  const ev = [], e = (t, type, o = {}) => ev.push({ t, type, ...o });
  e(1.05, 'glass'); e(1.5, 'whoosh', { k: .5 }); e(1.72, 'slide', { k: .6 }); for (let i = 0; i < 15; i++) e(1.95 + i * .045, 'key', { k: .45 });
  e(2.56, 'draw'); e(2.75, 'swish', { k: .5 }); e(3.0, 'rise'); [3.55, 3.61, 3.67].forEach(t => e(t, 'pop', { k: .5 })); e(3.7, 'slide', { k: .6 }); e(4.18, 'tap'); e(4.3, 'ding'); e(4.6, 'whoosh', { k: .7 }); e(5.62, 'rise'); e(6.32, 'tap'); e(6.36, 'morph');
  e(7.0, 'expand'); e(7.1, 'rise'); e(7.55, 'shimmer'); [8.14, 8.26, 8.38, 8.5].forEach(t => e(t, 'tick')); e(8.5, 'bars');
  e(8.98, 'expand'); e(9.5, 'pop'); e(9.95, 'tick'); [10.07, 10.17, 10.27].forEach(t => e(t, 'pop', { k: .6 })); e(10.3, 'tap');
  e(10.6, 'swish'); e(11.0, 'whoosh', { k: .7 }); e(11.5, 'tick'); e(12.3, 'tap'); e(12.34, 'pop'); e(12.7, 'ding'); e(12.92, 'slide'); e(13.5, 'tap'); e(13.86, 'ding');
  e(14.06, 'whoosh'); [14.2, 14.29, 14.38].forEach(t => e(t, 'swish', { k: .5 })); [15.62, 15.78, 15.94, 16.1].forEach(t => e(t, 'tap', { k: .7 })); e(16.8, 'swish', { k: .6 });
  [18.98, 19.05, 19.12, 19.19].forEach(t => e(t, 'scan')); e(19.5, 'whoosh', { k: .8 }); e(20.42, 'whoosh', { k: .6 }); e(20.62, 'brand');
  e(21.9, 'drop'); e(22.55, 'stretch'); e(23.24, 'shatter'); e(23.3, 'hit');
  e(24.0, 'rise'); e(25.15, 'draw'); [25.48, 25.68, 25.88].forEach(t => e(t, 'pop')); [25.8, 26.0, 26.2].forEach(t => e(t, 'tick')); e(26.28, 'expand'); e(26.5, 'swish', { k: .5 }); e(26.7, 'morph'); e(27.22, 'chime');
  [27.95, 28.01, 28.07, 28.13].forEach(t => e(t, 'swish', { k: .4 })); e(28.2, 'stretch', { k: .4 }); e(28.86, 'stretch', { k: .4 }); e(29.2, 'pop');
  e(29.9, 'expand'); e(30.0, 'tap'); for (let i = 0; i < 5; i++) e(30.1 + i * .065, 'key', { k: .5 }); e(30.3, 'slide', { k: .6 }); e(30.72, 'tap'); e(30.86, 'pop'); e(31.0, 'ding');
  e(31.3, 'whoosh', { k: .7 }); e(31.42, 'morph'); e(32.03, 'morph'); e(32.76, 'tap'); e(32.86, 'slide'); e(33.36, 'tap'); e(33.58, 'ding');
  e(34.02, 'expand'); [34.4, 34.58, 34.76, 34.94].forEach(t => e(t, 'tick')); e(35.5, 'snap');
  e(36.25, 'whoosh', { k: .5 }); e(37.32, 'expand'); [38.12, 38.19, 38.26, 38.33, 38.4, 38.47].forEach(t => e(t, 'tick', { k: .6 })); e(39.12, 'bars'); e(39.55, 'click'); e(39.86, 'click');
  e(40.02, 'swish'); e(40.4, 'slide'); e(40.95, 'slide'); e(41.1, 'slide'); [41.5, 41.76, 42.02].forEach(t => e(t, 'toggle'));
  e(42.95, 'crt'); e(43.3, 'expand'); e(44.85, 'shimmer'); e(46.6, 'tap'); e(46.98, 'pop'); e(47.3, 'whoosh', { k: .5 }); e(47.55, 'ping'); [47.76, 48.08, 48.5].forEach(t => e(t, 'pop', { k: .7 }));
  e(49.25, 'whoosh'); e(49.3, 'swish'); e(49.45, 'swish'); e(49.6, 'swish'); [50.88, 51.02, 51.16, 51.3].forEach(t => e(t, 'tick')); e(51.8, 'riser'); e(52.22, 'expand');
  e(52.26, 'brand'); e(52.72, 'hit', { k: .6 }); e(53.94, 'hit', { k: .5 }); e(55.1, 'hit', { k: .6 }); e(56.16, 'pop'); for (let i = 0; i < 7; i++) e(56.9 + i * .07, 'key'); e(57.7, 'shimmer'); [56.7, 56.82, 56.94].forEach(t => e(t, 'tick', { k: .6 }));
  return ev.sort((a, b) => a.t - b.t);
}
