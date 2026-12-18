// Four fictional demo storefronts, each with its own art direction. Every page draws in 1080×1920 page space;
// the film places it (full frame, inside a phone, in a grid) with a transform. State `s` drives every moving part.
import { W, H, clamp, seg, lerp, E, ez, eo, back, F, rr, arch, txt, tw, rise, cover, shadowed, pill, icMenu, icBag, icSearch, star, check, touch, mix } from './kit.js';

export let I = {};
export const setImages = imgs => { I = imgs; };

// ——————————————————— AUREL · fashion: ecru + espresso, Bodoni editorial ———————————————————
export const AU = { bg: '#EEE7DC', ink: '#2A211B', clay: '#9C6B45', mute: '#8B7D6E', line: 'rgba(42,33,27,.14)' };
export const SW = [['Oat', '#D8C5AA'], ['Cocoa', '#6B4A35'], ['Stone', '#A8A196'], ['Ink', '#2C2B30']];
export const HERO = { x: 48, y: 228, w: 984, h: 1000 };
export function auMast(c, p = 1, dy = 0, col = AU.ink) {
  if (p <= 0) return; c.save(); c.beginPath(); c.rect(0, 120, W, 90); c.clip();
  txt(c, 'AUREL', 540, 196 + dy + (1 - p) * 80, F('BO', 600, 62), col, 'center', 18); c.restore();
}
export function aurel(c, s = {}) {
  const t = s.t ?? 0, b = s.build ?? 1;
  c.fillStyle = AU.bg; c.fillRect(0, 0, W, H);
  // chrome
  if (!s.noMast) auMast(c, s.mastP ?? 1);
  c.save(); c.globalAlpha = b; icMenu(c, 64, 182, AU.ink); icBag(c, 1008, 180, AU.ink);
  if (s.bag) { const k = back(s.bag); c.beginPath(); c.arc(1026, 162, 15 * k, 0, 7); c.fillStyle = AU.clay; c.fill(); if (k > .5) txt(c, '1', 1026, 170, F('IN', 700, 20), '#fff', 'center'); }
  c.restore();
  // hero: rect interpolates from full page (opening) to its slot
  const hr = s.heroRect ?? HERO;
  c.save(); c.beginPath(); c.rect(hr.x, hr.y, hr.w, hr.h); c.clip();
  if (s.strip) { // gallery strip: images side by side, offset in hero widths
    s.strip.forEach((im, i) => cover(c, im, hr.x + (i - s.stripX) * hr.w, hr.y, hr.w, hr.h, { fy: .3, z: s.heroZ ?? 1 }));
  } else cover(c, s.hero ?? I.fa_hero, hr.x, hr.y, hr.w, hr.h, { fy: s.heroFy ?? .3, z: s.heroZ ?? 1 });
  if (s.hero2 && s.rev > 0) { // a variant revealed by a circle growing from the tapped swatch
    c.save(); c.beginPath(); c.arc(s.revX, s.revY, s.rev * 1700, 0, 7); c.clip(); cover(c, s.hero2, hr.x, hr.y, hr.w, hr.h, { fy: .3, z: s.heroZ ?? 1 }); c.restore();
  }
  if (s.wipe2 && s.wipe > 0) { const y = hr.y + hr.h * (1 - s.wipe); c.save(); c.beginPath(); c.rect(hr.x, y, hr.w, hr.h); c.clip(); cover(c, s.wipe2, hr.x, hr.y, hr.w, hr.h, { fy: .3, z: lerp(1.12, 1, s.wipe) * (s.heroZ ?? 1) }); c.restore(); }
  // editorial type on the photo
  const hl = s.head ?? 0;
  if (hl > 0) {
    const g = c.createLinearGradient(0, hr.y + hr.h - 420, 0, hr.y + hr.h); g.addColorStop(0, 'rgba(30,20,12,0)'); g.addColorStop(1, `rgba(30,20,12,${.42 * hl})`); c.fillStyle = g; c.fillRect(hr.x, hr.y, hr.w, hr.h);
    rise(c, 'AW 26 — THE QUIET KNIT', 96, hr.y + hr.h - 270, F('IN', 600, 22), 'rgba(255,255,255,.9)', E(hl, 0, .5, eo), 'left', 5, 24);
    rise(c, 'Soft', 90, hr.y + hr.h - 150, F('BOi', 400, 128), '#fff', E(hl, .1, .6, eo), 'left', -2, 128);
    rise(c, 'by nature.', 90, hr.y + hr.h - 40, F('BOi', 400, 128), '#fff', E(hl, .22, .6, eo), 'left', -2, 128);
  }
  if (s.dots != null) { for (let i = 0; i < 3; i++) { const on = 1 - clamp(Math.abs(s.dots - i)); pill(c, 488 + i * 40 - on * 10, hr.y + hr.h - 40, 14 + on * 20, 10, `rgba(255,255,255,${.5 + on * .5})`); } }
  c.restore();
  // product row
  if (b > 0) {
    c.save(); c.globalAlpha = b; const dy = (1 - b) * 30;
    txt(c, s.name ?? 'Merino Crew', 48, 1298 + dy, F('BO', 500, 48), AU.ink);
    txt(c, s.price ?? '₹4,800', 1032, 1296 + dy, F('IN', 600, 34), AU.ink, 'right');
    const sel = s.sel ?? 0;
    SW.forEach(([n, col], i) => { const x = 70 + i * 64, y = 1366 + dy; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fillStyle = col; c.fill();
      const on = clamp(1 - Math.abs(sel - i)); if (on > 0) { c.beginPath(); c.arc(x, y, 27, 0, 7); c.lineWidth = 2.5; c.strokeStyle = `rgba(42,33,27,${on})`; c.stroke(); } });
    txt(c, SW[Math.round(sel)][0], 70 + 4 * 64 - 6, 1376 + dy, F('IN', 500, 26), AU.mute);
    const ad = s.added ?? 0;
    rr(c, 712, 1330 + dy, 320, 72, 36); c.fillStyle = mix(AU.ink, '#3E6B4A', ad); c.fill();
    if (ad < .5) txt(c, 'Add to bag', 872, 1376 + dy, F('IN', 600, 28), '#fff', 'center');
    else { txt(c, 'Added', 890, 1376 + dy, F('IN', 600, 28), '#fff', 'center'); check(c, 818, 1366 + dy, 30, '#fff', seg(ad, .5, 1), 4); }
    c.restore();
  }
}
// AUREL collection page (navigation target); L = 0 mobile 2-col, 1 desktop 4-col (used by the reflow)
export const COL = () => [[I.fa_hero, 'Merino Crew', '₹4,800'], [I.fa_3, 'Cable Cardigan', '₹6,400'], [I.fa_2, 'Roll Neck', '₹5,200'], [I.fa_stack, 'Lounge Knit', '₹7,800']];
export function aurelGrid(c, x, y, w, h, L = 0, o = {}) {
  // drawn in screen space inside rect (x,y,w,h); the rect is the viewport (phone, desktop window or full frame)
  c.save(); c.beginPath(); rr(c, x, y, w, h, o.r ?? 0); c.clip(); c.fillStyle = AU.bg; c.fillRect(x, y, w, h);
  const u = w / 1080;                       // mobile unit
  const ud = w / 1600;                      // desktop unit
  const U = lerp(u, ud, L);
  // header
  const mastY = lerp(y + 196 * u, y + 70 * ud, L);
  txt(c, 'AUREL', lerp(x + w / 2, x + 60 * ud, L), mastY, F('BO', 600, 62 * U), AU.ink, L > .5 ? 'left' : 'center', 18 * U);
  if (L > 0) { c.save(); c.globalAlpha = L; ['New in', 'Knitwear', 'Outerwear', 'Leather', 'Journal'].forEach((n, i) => txt(c, n, x + 520 * ud + i * 170 * ud, y + 66 * ud, F('IN', i === 1 ? 600 : 500, 24 * ud), i === 1 ? AU.ink : AU.mute)); c.restore(); }
  if (L < 1) { c.save(); c.globalAlpha = 1 - L; icMenu(c, x + 64 * u, y + 182 * u, AU.ink, 34 * u); icBag(c, x + 1008 * u, y + 180 * u, AU.ink, u); c.restore(); }
  else icBag(c, x + w - 60 * ud, y + 60 * ud, AU.ink, ud);
  const hy = lerp(y + 330 * u, y + 200 * ud, L);
  txt(c, 'Knitwear', x + lerp(48 * u, 60 * ud, L), hy, F('BO', 500, lerp(96 * u, 80 * ud, L)), AU.ink);
  txt(c, '24 PIECES · AW 26', x + lerp(48 * u, 60 * ud, L), hy + lerp(54 * u, 46 * ud, L), F('IN', 600, lerp(22 * u, 18 * ud, L)), AU.mute, 'left', 4 * U);
  COL().forEach(([im, n, p], i) => {
    const mx = x + (48 + (i % 2) * 508) * u, my = y + (450 + Math.floor(i / 2) * 760) * u, mw = 476 * u, mh = 620 * u;
    const dx = x + (60 + i * 375) * ud, dy = y + 300 * ud, dw = 355 * ud, dh = 460 * ud;
    const k = clamp(L * 1.25 - i * .08), tx = lerp(mx, dx, ez(k)), ty = lerp(my, dy, ez(k)), tw2 = lerp(mw, dw, ez(k)), th = lerp(mh, dh, ez(k));
    c.save(); rr(c, tx, ty, tw2, th, 6 * U); c.clip(); cover(c, im, tx, ty, tw2, th, { fy: .25 }); c.restore();
    txt(c, n, tx, ty + th + 42 * U, F('BO', 500, 34 * U), AU.ink); txt(c, p, tx + tw2, ty + th + 42 * U, F('IN', 600, 26 * U), AU.mute, 'right');
    if (o.tap === i && o.tapP > 0) { c.save(); c.globalAlpha = Math.sin(o.tapP * Math.PI) * .25; rr(c, tx, ty, tw2, th, 6 * U); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  });
  c.restore();
}

// ——————————————————— VOLTA · electronics: graphite + acid lime, Space Grotesk + mono ———————————————————
export const VO = { bg: '#0B0D10', s1: '#15181D', s2: '#1C2026', line: 'rgba(255,255,255,.08)', lime: '#D4FF3A', tx: '#F2F4F7', mute: '#8A919C' };
let pcv = null;
export function voMast(c, p = 1, dy = 0) {
  if (p <= 0) return; c.save(); c.beginPath(); c.rect(0, 120, W, 90); c.clip(); const y = 194 + dy + (1 - p) * 80;
  txt(c, 'VOLTA', 528, y, F('SG', 700, 52), VO.tx, 'center', 14); c.beginPath(); c.arc(528 + tw(c, 'VOLTA', F('SG', 700, 52), 14) / 2 + 6, y - 6, 7, 0, 7); c.fillStyle = VO.lime; c.fill(); c.restore();
}
export function volta(c, s = {}) {
  const t = s.t ?? 0;
  c.fillStyle = VO.bg; c.fillRect(0, 0, W, H);
  c.save(); c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 1; for (let x = 60; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore();
  if (!s.noMast) voMast(c, s.mastP ?? 1);
  icMenu(c, 64, 182, VO.tx); icBag(c, 1008, 180, VO.tx);
  // product on a lime glow, floating; a light band sweeps it
  const pin = s.pin ?? 1, cx = 540, cy = 690 + Math.sin(t * 1.5) * 10 + (1 - pin) * 500;
  const g = c.createRadialGradient(cx, 700, 10, cx, 700, 470); g.addColorStop(0, `rgba(212,255,58,${.2 * pin})`); g.addColorStop(.55, `rgba(212,255,58,${.05 * pin})`); g.addColorStop(1, 'rgba(212,255,58,0)'); c.fillStyle = g; c.fillRect(0, 200, W, 1000);
  c.save(); c.globalAlpha = .5 * pin; c.beginPath(); c.ellipse(cx, 1010, 260 - Math.sin(t * 1.5) * 12, 26, 0, 0, 7); const sg = c.createRadialGradient(cx, 1010, 0, cx, 1010, 260); sg.addColorStop(0, 'rgba(0,0,0,.9)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg; c.fill(); c.restore();
  const im = I.el_cut, pw = 740 * (s.pz ?? 1), ph = pw * im.height / im.width;
  if (!pcv) { pcv = document.createElement('canvas'); pcv.width = 900; pcv.height = 700; }
  const pc = pcv.getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, 900, 700);
  pc.translate(450, 350); pc.rotate(Math.sin(t * 1.1) * .035 + (s.rot ?? 0)); pc.drawImage(im, -pw / 2, -ph / 2, pw, ph);
  if (s.sweep > 0 && s.sweep < 1) { pc.setTransform(1, 0, 0, 1, 0, 0); pc.globalCompositeOperation = 'source-atop'; const sx = lerp(-300, 1200, s.sweep); const lg = pc.createLinearGradient(sx - 160, 0, sx + 160, 0); lg.addColorStop(0, 'rgba(212,255,58,0)'); lg.addColorStop(.5, 'rgba(240,255,200,.55)'); lg.addColorStop(1, 'rgba(212,255,58,0)'); pc.fillStyle = lg; pc.fillRect(0, 0, 900, 700); pc.globalCompositeOperation = 'source-over'; }
  pc.setTransform(1, 0, 0, 1, 0, 0);
  c.save(); c.globalAlpha = pin; c.drawImage(pcv, cx - 450, cy - 350); c.restore();
  // spec callouts
  const CO = [[-210, -170, 70, 330, '40 mm', 'DYNAMIC DRIVERS', 'left'], [235, -150, 1010, 330, '42 h', 'PLAYBACK', 'right'], [-250, 140, 70, 1090, '−35 dB', 'NOISE CANCELLING', 'left'], [215, 170, 1010, 1090, '6 mics', 'CALL CLARITY', 'right']];
  const det = s.det ?? 0;
  CO.forEach(([px, py, lx, ly, big, small, al], i) => {
    const p = E(det, i * .12, .45, eo); if (p <= 0) return;
    const ax = cx + px, ay = cy + py, bx = al === 'left' ? lx + 210 : lx - 210, by = ly - 20;
    c.save(); c.strokeStyle = VO.lime; c.lineWidth = 2; c.globalAlpha = .9;
    c.beginPath(); c.moveTo(ax, ay); const mxp = lerp(ax, bx, .5); c.lineTo(lerp(ax, mxp, clamp(p * 2)), lerp(ay, by, clamp(p * 2))); if (p > .5) c.lineTo(lerp(mxp, bx, seg(p, .5, 1)), by); c.stroke();
    c.beginPath(); c.arc(ax, ay, 7, 0, 7); c.fillStyle = VO.lime; c.fill(); c.beginPath(); c.arc(ax, ay, 14 + Math.sin(t * 4 + i) * 2, 0, 7); c.globalAlpha = .35; c.stroke(); c.restore();
    rise(c, big, lx, ly, F('SG', 700, 56), VO.tx, seg(p, .35, 1), al, -1, 56); rise(c, small, lx, ly + 34, F('JB', 600, 19), VO.mute, seg(p, .45, 1), al, 3, 20);
  });
  // title + price
  const ti = s.title ?? 1;
  rise(c, 'Arc One', 48, 1200, F('SG', 700, 92), VO.tx, ti, 'left', -2, 92);
  rise(c, 'WIRELESS ANC HEADPHONES', 52, 1244, F('JB', 600, 20), VO.mute, seg(ti, .2, 1), 'left', 4, 22);
  rise(c, '₹12,990', 1032, 1196, F('SG', 600, 46), VO.lime, seg(ti, .1, 1), 'right', 0, 48);
  // compare strip
  const cp = s.cmp ?? 0;
  if (cp > 0) {
    c.save(); c.globalAlpha = clamp(cp * 2); const y0 = 1280 + (1 - eo(cp)) * 40;
    rr(c, 48, y0, 984, 140, 26); c.fillStyle = VO.s1; c.fill(); c.strokeStyle = VO.line; c.lineWidth = 1.5; c.stroke();
    txt(c, 'BATTERY', 84, y0 + 44, F('JB', 600, 18), VO.mute, 'left', 3);
    [['Arc One', 42, VO.lime], ['Arc Lite', 28, '#5B6270']].forEach(([n, v, col], i) => {
      const yy = y0 + 78 + i * 40; txt(c, n, 84, yy + 8, F('SG', 600, 26), i ? VO.mute : VO.tx);
      const bw = 560 * (v / 42) * E(cp, .15 + i * .1, .6, eo); rr(c, 250, yy - 9, Math.max(bw, 1), 14, 7); c.fillStyle = col; c.fill();
      txt(c, v + ' h', 990, yy + 8, F('SG', 700, 28), i ? VO.mute : VO.lime, 'right');
    });
    c.restore();
  }
}

// ——————————————————— solenne · beauty: apricot + terracotta, Fraunces italic, arch photography ———————————————————
export const SO = { bg: '#F6E4D2', ink: '#4A1F17', terra: '#B4552D', mute: '#9A6E5C', blush: '#EFCDB8' };
export function soMast(c, p = 1, dy = 0) {
  if (p <= 0) return; c.save(); c.beginPath(); c.rect(0, 120, W, 95); c.clip();
  txt(c, 'solenne', 540, 196 + dy + (1 - p) * 80, F('FRi', 500, 66), SO.ink, 'center', 1); c.restore();
}
export const ARCH = { x: 150, y: 236, w: 780, h: 830 };
export function solenne(c, s = {}) {
  const t = s.t ?? 0;
  c.fillStyle = SO.bg; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 600, 50, 540, 600, 900); g.addColorStop(0, 'rgba(255,240,226,.9)'); g.addColorStop(1, 'rgba(246,228,210,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!s.noMast) soMast(c, s.mastP ?? 1);
  icMenu(c, 64, 182, SO.ink); icBag(c, 1008, 180, SO.ink);
  const a = ARCH, az = s.archZ ?? 1;
  shadowed(c, () => { arch(c, a.x, a.y, a.w, a.h); c.fillStyle = SO.blush; c.fill(); }, 'rgba(120,50,30,.18)', 60, 30);
  c.save(); arch(c, a.x, a.y, a.w, a.h); c.clip(); cover(c, I.be_jar, a.x, a.y, a.w, a.h, { fx: .5, fy: .55, z: az * (1.02 + Math.sin(t * .6) * .01) }); c.restore();
  arch(c, a.x - 18, a.y - 18, a.w + 36, a.h + 36); c.strokeStyle = 'rgba(180,85,45,.35)'; c.lineWidth = 1.5; c.stroke();
  // texture swatch
  const tp = s.tex ?? 1;
  if (tp > 0) { const k = back(tp), r = 128 * k; c.save(); shadowed(c, () => { c.beginPath(); c.arc(880, 1000, r + 10, 0, 7); c.fillStyle = '#fff'; c.fill(); }, 'rgba(120,50,30,.25)', 40, 18);
    c.beginPath(); c.arc(880, 1000, r, 0, 7); c.clip(); cover(c, I.be_cream, 880 - r, 1000 - r, 2 * r, 2 * r, { z: 1.6 + (s.texZ ?? 0), fx: .5, fy: .5 }); c.restore();
    if (tp > .6) { c.save(); c.globalAlpha = seg(tp, .6, 1); pill(c, 742, 1150, 200, 46, SO.ink); txt(c, 'TEXTURE', 842, 1181, F('IN', 600, 18), '#fff', 'center', 4); c.restore(); } }
  rise(c, 'Glow, slowly.', 64, 1196, F('FRi', 400, 92), SO.ink, s.head ?? 1, 'left', -1, 92);
  const inf = s.info ?? 1;
  if (inf > 0) {
    c.save(); c.globalAlpha = clamp(inf * 2);
    txt(c, 'Ceramide Cloud Cream', 66, 1250, F('IN', 600, 30), SO.ink);
    for (let i = 0; i < 5; i++) star(c, 470 + i * 30, 1240, 12, i < Math.round(lerp(0, 5, E(inf, .1, .6))) ? SO.terra : 'rgba(180,85,45,.25)');
    txt(c, '4.8 · 2.1k reviews', 626, 1250, F('IN', 500, 24), SO.mute);
    ['Ceramides', 'Niacinamide', 'Fragrance-free'].forEach((n, i) => { const p = back(E(inf, .15 + i * .1, .4)); if (p <= 0) return; const w = tw(c, n, F('IN', 600, 23)) + 44, x = [64, 248, 456][i];
      c.save(); c.translate(x + w / 2, 1302); c.scale(p, p); pill(c, -w / 2, -24, w, 48, null, 'rgba(180,85,45,.55)'); txt(c, n, 0, 8, F('IN', 600, 23), SO.terra, 'center'); c.restore(); });
    const sz = s.size ?? 1; rr(c, 64, 1350, 300, 64, 32); c.fillStyle = 'rgba(180,85,45,.12)'; c.fill();
    rr(c, 68 + sz * 146, 1354, 146, 56, 28); c.fillStyle = '#fff'; c.fill();
    txt(c, '30 ml', 141, 1392, F('IN', 600, 24), sz < .5 ? SO.ink : SO.mute, 'center'); txt(c, '50 ml', 287, 1392, F('IN', 600, 24), sz >= .5 ? SO.ink : SO.mute, 'center');
    txt(c, sz >= .5 ? '₹1,450' : '₹990', 410, 1396, F('FR', 600, 42), SO.ink);
    rr(c, 712, 1348, 320, 68, 34); c.fillStyle = SO.terra; c.fill(); txt(c, 'Add to bag', 872, 1392, F('IN', 600, 27), '#fff', 'center');
    c.restore();
  }
}

// ——————————————————— dailydash · essentials: cream + tomato + leaf, Bricolage, chunky tiles ———————————————————
export const DD = { bg: '#FFF7EA', green: '#0F7A3D', tomato: '#FF5A36', sun: '#FFC83D', ink: '#1D2A1F', mute: '#6E7A70', tints: ['#FFE3D6', '#E2F3E6', '#FFF0C2', '#E6ECFF', '#FDE2EC', '#E2F3E6'] };
export const DPROD = () => [[I.es_juice, 'Cold-press OJ', '1 L', '₹120'], [I.es_crate, 'Farm veg box', '3 kg', '₹349'], [I.es_fruit, 'Fruit basket', '2.5 kg', '₹299'], [I.es_veg, 'Market greens', '1 kg', '₹89'], [I.es_orange, 'Fresh squeeze', '500 ml', '₹99'], [I.es_juice2, 'Citrus duo', '2 × 300 ml', '₹149'], [I.es_crate, 'Weekly basket', '5 kg', '₹549'], [I.es_fruit, 'Seasonal fruit', '1.5 kg', '₹199']];
export function ddMast(c, p = 1, dy = 0) {
  if (p <= 0) return; c.save(); c.beginPath(); c.rect(0, 120, W, 90); c.clip(); const y = 194 + dy + (1 - p) * 80;
  txt(c, 'dailydash', 540, y, F('BR', 800, 60), DD.green, 'center', -1); c.beginPath(); c.arc(540 + tw(c, 'dailydash', F('BR', 800, 60), -1) / 2 + 10, y - 8, 9, 0, 7); c.fillStyle = DD.tomato; c.fill(); c.restore();
}
export function daily(c, s = {}) {
  const t = s.t ?? 0;
  c.fillStyle = DD.bg; c.fillRect(0, 0, W, H);
  if (!s.noMast) ddMast(c, s.mastP ?? 1);
  icMenu(c, 64, 182, DD.ink);
  // cart icon with count
  const n = s.count ?? 0; icBag(c, 1008, 180, DD.ink);
  if (n > 0) { const k = 1 + .25 * Math.sin(clamp(s.bump ?? 1) * Math.PI); c.save(); c.translate(1028, 160); c.scale(k, k); c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = DD.tomato; c.fill(); txt(c, String(n), 0, 8, F('BR', 800, 22), '#fff', 'center'); c.restore(); }
  shadowed(c, () => { pill(c, 48, 228, 984, 76, '#fff'); }, 'rgba(60,40,10,.10)', 24, 8);
  icSearch(c, 98, 268, DD.mute); txt(c, 'Search 5,000+ products', 132, 277, F('IN', 500, 28), DD.mute);
  pill(c, 812, 240, 206, 52, DD.sun); txt(c, '⚡ 12 min', 915, 275, F('BR', 800, 26), DD.ink, 'center');
  const cats = ['Fruits', 'Veggies', 'Juices', 'Dairy', 'Bakery'], cs = s.cat ?? 0; let x = 48;
  cats.forEach((cn, i) => { const w = tw(c, cn, F('BR', 700, 28)) + 52, on = clamp(1 - Math.abs(cs - i)); pill(c, x, 330, w, 62, mix('#FFFFFF', DD.green, on), on < .5 ? 'rgba(29,42,31,.12)' : null); txt(c, cn, x + w / 2, 371, F('BR', 700, 28), mix(DD.ink, '#FFFFFF', on), 'center'); x += w + 14; });
  // product grid (scrolls)
  c.save(); c.beginPath(); c.rect(0, 416, W, H - 416); c.clip();
  const sy = s.scroll ?? 0;
  DPROD().forEach(([im, nm, unit, pr], i) => {
    const tx = 48 + (i % 2) * 508, ty = 428 + Math.floor(i / 2) * 480 - sy; if (ty > H || ty < -500) return;
    rr(c, tx, ty, 476, 456, 38); c.fillStyle = DD.tints[i % 6]; c.fill();
    c.save(); rr(c, tx + 18, ty + 18, 440, 270, 28); c.clip(); cover(c, im, tx + 18, ty + 18, 440, 270, { z: 1.05 }); c.restore();
    txt(c, nm, tx + 28, ty + 340, F('BR', 700, 34), DD.ink); txt(c, unit, tx + 28, ty + 376, F('IN', 500, 24), DD.mute); txt(c, pr, tx + 28, ty + 428, F('BR', 800, 38), DD.ink);
    const ad = s.added?.[i] ?? 0, bx = tx + 476 - 68, by = ty + 456 - 66;
    if (ad <= 0) { c.beginPath(); c.arc(bx, by, 36, 0, 7); c.fillStyle = DD.green; c.fill(); c.fillStyle = '#fff'; c.fillRect(bx - 13, by - 2.5, 26, 5); c.fillRect(bx - 2.5, by - 13, 5, 26); }
    else { const w = lerp(72, 190, eo(clamp(ad * 2))); pill(c, bx + 36 - w, by - 36, w, 72, DD.green); if (ad > .4) { c.save(); c.globalAlpha = seg(ad, .4, .8); txt(c, '–', bx + 36 - w + 30, by + 11, F('BR', 800, 34), '#fff', 'center'); txt(c, String(s.qty?.[i] ?? 1), bx + 36 - w / 2, by + 12, F('BR', 800, 32), '#fff', 'center'); txt(c, '+', bx + 6, by + 12, F('BR', 800, 34), '#fff', 'center'); c.restore(); } }
  });
  c.restore();
  // cart bar
  const cb = s.cart ?? 0;
  if (cb > 0) { const y = lerp(1500, 1300, eo(cb)); c.save(); c.globalAlpha = clamp(cb * 3);
    shadowed(c, () => { rr(c, 48, y, 984, 112, 56); c.fillStyle = DD.green; c.fill(); }, 'rgba(15,80,40,.35)', 40, 16);
    txt(c, `${n} item${n === 1 ? '' : 's'}  ·  ${s.total ?? '₹469'}`, 104, y + 68, F('BR', 800, 36), '#fff');
    txt(c, 'View cart  →', 990, y + 68, F('BR', 700, 32), '#fff', 'right'); c.restore(); }
}

// ——————————————————— the generic template every store gets squeezed into ———————————————————
export function template(c, s = {}) {
  c.fillStyle = '#ECEEF1'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#D5D9DF'; c.fillRect(0, 110, W, 120); rr(c, 60, 140, 200, 60, 8); c.fillStyle = '#BFC5CD'; c.fill(); txt(c, 'LOGO', 160, 182, F('IN', 700, 26), '#8D949E', 'center', 4);
  for (let i = 0; i < 3; i++) { rr(c, 700 + i * 110, 158, 80, 24, 6); c.fillStyle = '#BFC5CD'; c.fill(); }
  rr(c, 60, 280, 960, 760, 12); c.fillStyle = '#D5D9DF'; c.fill();
  c.save(); c.translate(540, 660); c.fillStyle = '#BFC5CD'; c.beginPath(); c.moveTo(-170, 110); c.lineTo(-50, -40); c.lineTo(30, 50); c.lineTo(90, -10); c.lineTo(190, 110); c.closePath(); c.fill(); c.beginPath(); c.arc(110, -90, 40, 0, 7); c.fill(); c.restore();
  [[60, 1110, 620], [60, 1170, 420], [60, 1230, 520]].forEach(([x, y, w]) => { rr(c, x, y, w, 30, 8); c.fillStyle = '#CDD2D9'; c.fill(); });
  rr(c, 60, 1300, 960, 100, 14); c.fillStyle = '#7D8DA6'; c.fill(); txt(c, 'BUY NOW', 540, 1364, F('IN', 700, 32), '#EEF1F5', 'center', 4);
}

// ——————————————————— draw any store into a screen rect ———————————————————
export const STORES = { aurel, volta, solenne, daily, template };
export const MASTS = { aurel: auMast, volta: voMast, solenne: soMast, daily: ddMast };
export function placed(c, fn, s, x, y, sc, r = 0, o = {}) {
  c.save(); c.translate(x, y); c.scale(sc, sc);
  if (o.shadow !== false) { c.save(); c.shadowColor = o.shadowCol ?? 'rgba(0,0,0,.35)'; c.shadowBlur = (o.blur ?? 60) / sc; c.shadowOffsetY = (o.dy ?? 30) / sc; rr(c, 0, 0, W, H, r / sc); c.fillStyle = '#000'; c.fill(); c.restore(); }
  c.beginPath(); rr(c, 0, 0, W, H, r / sc); c.clip(); fn(c, s);
  if (o.over) o.over(c);
  c.restore();
}
