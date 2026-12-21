// Startup Tax Exemption — Swiss Motion. One column of pages on a 6-column grid; the camera scrolls page to page on spoken words.
// Two curves only: E (cubic-bezier(.7,0,.2,1)) for snaps, linear for lines and the exception (the yellow module).
export const W = 1080, H = 1920, OFF = .33, DUR = 42.6;
export const C = { page: '#EEEDE8', paper: '#FFFFFF', ink: '#0E1B47', mute: '#6F7180', g1: '#DEDCD5', g2: '#C9C6BE', g3: '#A9A69E', sig: '#F5B800' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a));
function cubicBezier(x1, y1, x2, y2) {
  const bx = u => 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u, by = u => 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
  return t => { if (t <= 0) return 0; if (t >= 1) return 1; let lo = 0, hi = 1, u = t; for (let i = 0; i < 30; i++) { const x = bx(u); if (Math.abs(x - t) < 1e-6) break; if (x < t) lo = u; else hi = u; u = (lo + hi) / 2; } return by(u); };
}
const E = cubicBezier(.7, 0, .2, 1);
const BEAT = .5, E8 = .25, E16 = .125;
const snap = (t, t1, d = E8) => E(seg(t, t1 - d, t1));
const lin = seg;
const steps = (t, a, b, n) => { const p = seg(t, a, b) * n, i = Math.floor(p); return i >= n ? 1 : (i + E(p - i)) / n; };

// grid: 6 columns, margin 72, gutter 24, module 136; rows pitch 160 from y 200
const M = 72, G = 24, CW = 136, P = 160, Y0 = 200;
const cx = i => M + i * P, cw = n => n * CW + (n - 1) * G, ry = r => Y0 + r * P;

let K = {}, PH = [], WD = [], IM = {};
export function setup(tl, imgs) {
  K = tl.keys; IM = imgs;
  PH = tl.phrases.map(([a, b, s], i) => { const toks = s.split(' '); let hi = false;
    const words = toks.map((w, j) => { const st = w.startsWith('*'); if (st) hi = true; const o = { s: w.replace(/\*/g, ''), t: tl.words[i][j], hi }; if (w.endsWith('*') || w.endsWith('*,') || w.endsWith('*.')) hi = false; return o; });
    return { a: tl.words[i][0], b, words }; });
  for (let i = 0; i < PH.length; i++) PH[i].e = PH[i + 1] ? PH[i + 1].a - .02 : PH[i].b + .6;
}

// ———————————— type ————————————
let g;
function font(w, s) { g.font = `${w} ${s}px Archivo`; g.letterSpacing = s >= 90 ? `${(-s * .022).toFixed(1)}px` : '0px'; }
const tw = s => g.measureText(s).width;
// clip-reveal: rises from below the baseline (p), leaves upward (q)
function rev(s, x, y, w, size, col, p, q = 0, align = 'left') {
  if (p <= 0 || q >= 1) return 0; font(w, size); const ww = tw(s); const x0 = align === 'right' ? x - ww : x;
  g.save(); g.beginPath(); g.rect(x0 - 4, y - size * 1.0, ww + size * .2 + 8, size * 1.28); g.clip();
  g.fillStyle = col; g.fillText(s, x0, y + (1 - p) * size * 1.05 - q * size * 1.3); g.restore(); return ww;
}
// optical flush left for a giant numeral
function giant(s, x, y, w, size, col, p, q = 0) { font(w, size); const m = g.measureText(s); return rev(s, x - m.actualBoundingBoxLeft * 0 + (m.actualBoundingBoxLeft || 0), y, w, size, col, p, q); }
function rule(x, y, len, p, col = C.ink, th = 1.5) { if (p <= 0) return; g.fillStyle = col; g.fillRect(x, y, len * p, th); }
function vrule(x, y, len, p, col = C.ink, th = 1.5) { if (p <= 0) return; g.fillStyle = col; g.fillRect(x, y, th, len * p); }
// block that wipes in from the left (p) and collapses to its midline (k = knife)
function block(x, y, w, h, col, p, k = 0) { if (p <= 0 || k >= 1) return; const hh = h * (1 - k); g.fillStyle = col; g.fillRect(x, y + (h - hh) / 2, w * p, hh); }
// caption row: 1 px rule above, small text
function note(s, x, y, t0, v, col = C.mute, size = 24, w = 500, q = 0) { rule(x, y - size - 14, Math.max(160, (font(w, size), tw(s))), lin(v, t0 - .2, t0 + .2), C.g3, 1); rev(s, x, y, w, size, col, snap(v, t0 + E16, E8), q); }
// knife: a thin line crosses (t0 → t0+.15), then the element collapses (→ t0+.4)
const knifeK = (v, t0) => snap(v, t0 + .4, .25);
function knifeLine(x, y, w, v, t0) { const a = lin(v, t0 - .05, t0 + .12), b = lin(v, t0 + .14, t0 + .3); if (a <= 0 || b >= 1) return; g.fillStyle = C.ink; g.fillRect(x - 20 + (w + 40) * b, y, (w + 40) * (a - b), 2); }

function gridLines(v, grow = 1) {
  g.fillStyle = C.g1;
  for (let i = 0; i <= 6; i++) { const x = i === 6 ? W - M : cx(i) - (i ? G / 2 : 0); g.fillRect(Math.round(x), 0, 1, H * grow); }
}
function tag(n, s, v, t0) { note(`${n}   ${s}`, M, 236, t0, v, C.ink, 22, 600); rev('ELBOW GREASE · FUNDING & SCHEMES', W - M, 236, 500, 20, C.mute, snap(v, t0 + .25, E8), 0, 'right'); }
function source(v, t0) { rev('Sec. 140, Income-tax Act, 2025 · Startup India Tax Playbook (May 2026)', M, 1452, 400, 20, C.mute, snap(v, t0 + .3, E8)); }

// ———————————— pages (page-local coordinates, voice time v) ————————————
const PAGES = [
  // 0 — recognition is not exemption
  v => {
    const gr = lin(v, .05, .9); gridLines(v, gr);
    g.fillStyle = C.ink; const d = 10 * (1 - snap(v, .9, E8)); if (v < 1) { g.beginPath(); g.arc(M, Y0, 7, 0, 7); g.fill(); }
    tag('01', 'Recognition vs exemption', v, .6);
    rev('Startup India', M, ry(1) + 40, 500, 34, C.mute, snap(v, K.recognition - .5 + E16, E8));
    // DPIIT module: snaps in on "recognition", drops two rows on "automatically"
    const dy = P * snap(v, K.nahi - .1, E8 + E16 / 2);
    const bx = cx(0), by = ry(2) + dy, bw = cw(3), bh = cw(2) + G;
    block(bx, by, bw, bh, C.ink, snap(v, K.recognition, E8));
    rev('DPIIT', bx + 28, by + 112, 800, 92, '#fff', snap(v, K.recognition + .08, E8));
    rev('recognition', bx + 28, by + 170, 500, 36, '#fff', snap(v, K.recognition + .16, E8));
    // the exemption module: arrives on "tax", is linked, then fails to follow (linear, off grid)
    const ex = cx(3), eyTarget = ry(2), fol = lin(v, K.nahi - .3, K.nahi + .35) * .62; // follows only 62 % of the way, then stops
    const ey = eyTarget + P * fol;
    block(ex, ey, bw, bh, C.sig, snap(v, K.exemption + .1, E8));
    rev('Tax', ex + 28, ey + 112, 800, 92, C.ink, snap(v, K.exemption + .15, E8));
    rev('exemption', ex + 28, ey + 170, 500, 36, C.ink, snap(v, K.exemption + .22, E8));
    rev('Section 140', ex + 28, ey + bh - 28, 500, 24, C.ink, snap(v, K.exemption + .3, E8));
    // link rule: grows on "automatically", knife-cut on "nahi"
    const k = knifeK(v, K.nahi + .1), lp = lin(v, K.automatically - .05 || 4.1, 4.5);
    if (k < 1) { const y1 = by + bh / 2, y2 = ey + bh / 2; g.save(); g.globalAlpha = 1; g.strokeStyle = C.ink; g.lineWidth = 3 * (1 - k); g.beginPath(); g.moveTo(bx + bw, y1); g.lineTo(lerp(bx + bw, ex, lp), lerp(y1, y2, lp)); g.stroke(); g.restore(); }
    knifeLine(bx + bw - 10, (by + ey) / 2 + bh / 2 - 30, G + 20, v, K.nahi + .1);
    // off-grid readout
    const ro = snap(v, K.nahi + .3, E8); if (ro > 0) rev(`y ${ey.toFixed(1)}  ·  off grid`, ex, ey + bh + 34, 500, 22, C.mute, ro);
    // headline
    const hy = ry(6) + 30;
    rev('Recognition', M, hy + 20, 800, 96, C.ink, snap(v, K.nahi + .2, E8));
    rev('is not exemption.', M, hy + 120, 800, 96, C.ink, snap(v, K.nahi + .36, E8));
    note('Section 140 needs IMB certification + eligibility conditions', M, ry(7) + 116, K.nahi + .7, v, C.ink, 24, 600);
  },
  // 1 — Section 140, formerly 80-IAC; eligible entities
  v => {
    gridLines(v); tag('02', 'The provision', v, 6.0);
    rev('Section', M, ry(1) + 10, 600, 40, C.mute, snap(v, K.sec140 - .3, E8));
    // giant 140 climbs in steps, landing on "140"
    const gp = steps(v, K.sec140 - .4, K.sec140, 4);
    giant('140', M - 8, ry(4) + 10, 800, 470, C.ink, gp);
    note('Income-tax Act, 2025', M, ry(4) + 74, K.sec140 + .2, v, C.ink, 26, 600);
    // formerly 80-IAC, then knife-cut (replaced)
    rev('formerly', M, ry(5) + 60, 500, 30, C.mute, snap(v, K.formerly + E16, E8));
    const kk = knifeK(v, 9.75);
    if (kk < 1) { g.save(); g.translate(0, (ry(5) + 180) * kk * 0); const sy = ry(5) + 180, hh = 1 - kk; g.beginPath(); g.rect(0, sy - 120 + 60 * kk, W, 130 * hh + 2); g.clip();
      rev('80-IAC', M, sy, 800, 130, C.g3, snap(v, K.iac + E16, E8)); g.restore(); }
    knifeLine(M, ry(5) + 128, 470, v, 9.75);
    rev('Section 80-IAC, Income-tax Act, 1961 — replaced', M, ry(5) + 120, 500, 24, C.mute, snap(v, 10.1, E8));
    // eligible entities
    rev('Eligible entities', M, ry(6) + 40, 600, 30, C.ink, snap(v, K.eligible + E16, E8));
    const y = ry(6) + 70;
    block(cx(0), y, cw(3), 200, C.ink, snap(v, K.eligible + .2, E8));
    rev('Private Limited', cx(0) + 24, y + 70, 700, 40, '#fff', snap(v, K.eligible + .28, E8));
    rev('Company', cx(0) + 24, y + 118, 700, 40, '#fff', snap(v, K.eligible + .34, E8));
    block(cx(3), y, cw(3), 200, C.ink, snap(v, K.eligible + .42, E8));
    rev('LLP', cx(3) + 24, y + 70, 700, 40, '#fff', snap(v, K.eligible + .5, E8));
    rev('Limited Liability Partnership', cx(3) + 24, y + 170, 500, 22, '#fff', snap(v, K.eligible + .56, E8));
    source(v, 6.2);
  },
  // 2 — 100 % of qualifying business profit
  v => {
    gridLines(v); tag('03', 'The deduction', v, 12.1);
    note('1 cell = 10 % of qualifying business profit', M, ry(1) + 8, K.business + .1, v, C.ink, 26, 600);
    const cs = 172, cg = 19, X = i => M + (i % 5) * (cs + cg), Y = i => ry(4) + Math.floor(i / 5) * (cs + cg);
    let n = 0;
    for (let i = 0; i < 10; i++) {
      const a = snap(v, K.business + .05 + i * .05, E16);
      if (a > 0) { g.fillStyle = C.paper; g.fillRect(X(i), Y(i), cs * a, cs); g.strokeStyle = C.g2; g.lineWidth = 1; g.strokeRect(X(i) + .5, Y(i) + .5, cs * a - 1, cs - 1); }
      const f = snap(v, K.hundred + .08 + i * .06, E16); if (f > 0) n = i + 1;
      if (f > 0) { g.fillStyle = C.sig; g.fillRect(X(i), Y(i) + cs * (1 - f), cs, cs * f); }
      rev(`${(i + 1) * 10}%`, X(i) + 14, Y(i) + 38, 600, 22, f > .5 ? C.ink : C.g3, a);
    }
    // the counter climbs with the cells; hard stop before it
    const val = n * 10;
    giant(`${val}%`, M - 6, ry(3) + 50, 800, 300, C.ink, snap(v, K.hundred + E16, E16));
    rev('deduction', M, ry(6) + 110, 800, 64, C.ink, snap(v, K.deduction + E16, E8));
    rev('on qualifying business profits', M, ry(6) + 160, 500, 30, C.mute, snap(v, K.deduction + .2, E8));
    source(v, 12.3);
  },
  // 3 — any 3 consecutive years within the first 10
  v => {
    gridLines(v); tag('04', 'The window', v, 15.95);
    const R0 = 330, RH = 100;
    for (let i = 0; i < 10; i++) {
      const a = snap(v, 15.9 + i * .04, E16), y = R0 + i * RH;
      rule(M, y, W - 2 * M, a, C.g2, 1);
      rev(`Year ${i + 1}`, M, y + 62, 600, 30, C.ink, a);
      block(cx(2), y + 14, cw(4), RH - 28, C.g1, a);
    }
    rule(M, R0 + 10 * RH, W - 2 * M, snap(v, 16.3, E16), C.g2, 1);
    // the 3-year block: slides linearly ("any"), snaps onto years 4–6 on "years"
    const slide = lin(v, K.teen, K.consecutive + .45), r = v < K.years - E8 ? 6 * slide : lerp(6 * slide, 3, snap(v, K.years, E8));
    const by = R0 + r * RH + 6, on = snap(v, K.teen + .1, E8);
    if (on > 0) { block(cx(2), by, cw(4), 3 * RH - 12, C.sig, on);
      rev('3', cx(2) + 22, by + 250, 800, 260, C.ink, snap(v, K.years + E16, E8));
      rev('consecutive', cx(2) + 200, by + 120, 700, 44, C.ink, snap(v, K.years + .1, E8));
      rev('tax years', cx(2) + 200, by + 172, 700, 44, C.ink, snap(v, K.years + .16, E8));
      rev(v < K.years ? 'any position' : 'example: years 4–6', cx(2) + 200, by + 230, 500, 22, C.ink, on); }
    // incorporation marker and the 10-year frame
    rev('Incorporation  ↓', M, R0 - 22, 600, 26, C.ink, snap(v, K.incorporation + E16, E8));
    const tp = lin(v, K.das - .1, K.das + .3); vrule(cx(1) + CW + 6, R0, 10 * RH, tp, C.ink, 3);
    rev('first', M, R0 + 10 * RH + 70, 500, 34, C.mute, snap(v, K.das + .1, E8));
    rev('10 years', M + 90, R0 + 10 * RH + 70, 800, 54, C.ink, snap(v, K.das + .18, E8));
    source(v, 16.2);
  },
  // 4 — turnover limit ₹100 cr → ₹300 cr (1 module = ₹100 crore)
  v => {
    gridLines(v); tag('05', 'The limit', v, 20.4);
    note('1 module = ₹100 crore turnover', M, ry(1) + 8, K.turnover, v, C.ink, 26, 600);
    const base = 1330, MH = 250;
    rule(M, base, W - 2 * M, snap(v, 20.6, E8), C.ink, 2);
    // old limit
    block(cx(0), base - MH, cw(3), MH, C.g2, snap(v, 21.0, E8));
    rev('earlier', cx(0) + 22, base - MH + 54, 500, 26, C.ink, snap(v, 21.1, E8));
    rev('₹100 cr', cx(0) + 22, base - 40, 800, 60, C.ink, snap(v, 21.2, E8));
    // new limit climbs one module at a time
    const nm = v < K.turnover ? 0 : v < K.badhakar ? 1 : v < K.teensau ? 2 : 3;
    const tgt = steps(v, K.turnover - .2, K.turnover, 1) * 1 + snap(v, K.badhakar + .1, E8) + snap(v, K.teensau + .2, E8);
    const hh = MH * tgt;
    if (tgt > 0) { g.fillStyle = C.sig; g.fillRect(cx(3), base - hh, cw(3), hh); g.fillStyle = C.ink;
      for (let i = 1; i < Math.ceil(tgt); i++) g.fillRect(cx(3), base - MH * i, cw(3), 1.5);
      for (let i = 1; i <= nm; i++) rev(`₹${i}00 cr`, cx(3) + 22, base - MH * (i - 1) - 24, 600, 26, C.ink, snap(v, [K.turnover, K.badhakar + .1, K.teensau + .2][i - 1] + .1, E8)); }
    rev('now', cx(3) + cw(3) - 80, base - hh + 44, 600, 26, C.ink, snap(v, K.crore, E8));
    // giant reading
    giant('₹300 cr', M - 4, ry(2) + 40, 800, 170, C.ink, snap(v, K.crore + E16, E8));
    note('turnover limit · from 1 April 2026', M, ry(2) + 110, K.crore + .25, v, C.ink, 26, 600);
    source(v, 20.6);
  },
  // 5 — the Elbow Grease process
  v => {
    gridLines(v); tag('06', 'How Elbow Grease helps', v, 25.3);
    rev('How Elbow Grease', M, ry(1) + 20, 800, 76, C.ink, snap(v, K.elbow + E16, E8));
    rev('helps', M, ry(1) + 104, 800, 76, C.ink, snap(v, K.elbow + .2, E8));
    const ST = [['Eligibility assessment', K.eligibility], ['DPIIT recognition', K.dpiit], ['Documentation', K.documentation], ['Application submission', K.application], ['Certification process', K.certification]];
    const R0 = ry(2) + 100, RH = 170;
    // the file marker (yellow) steps down the list; lands "on grid" at certification
    let mr = -1; ST.forEach(([, t], i) => { if (v >= t - E8) mr = i; });
    if (mr >= 0) { const prev = Math.max(0, mr - 1), p = snap(v, ST[mr][1], E8); const y = lerp(R0 + prev * RH, R0 + mr * RH, mr ? p : 1);
      g.fillStyle = C.sig; g.fillRect(cx(0), y + 10, cw(1) + (mr === 4 ? (cw(6) - cw(1)) * snap(v, K.certification + .45, E8) : 0), RH - 20); }
    ST.forEach(([s, t], i) => { const y = R0 + i * RH, a = snap(v, t, E8);
      rule(M, y, W - 2 * M, a, C.g2, 1);
      rev(`0${i + 1}`, cx(0) + 14, y + 112, 800, 84, C.ink, a);
      rev(s, cx(1) + 20, y + 98, 700, 44, C.ink, snap(v, t + .08, E8)); });
    rule(M, R0 + 5 * RH, W - 2 * M, snap(v, K.certification + .2, E8), C.g2, 1);
    rev('guidance at every step', cx(1) + 20, R0 + 4 * RH + 140, 500, 24, C.ink, snap(v, K.certification + .5, E8));
  },
];
const SNAPT = [5.5, 12.0, 15.9, 20.3, 25.2];   // thumbnails for the wall
const LAND = [0, 6.1, 12.2, 16.0, 20.45, 25.3]; // page i arrives (voice time)

// ———————————— camera ————————————
function camY(v) { let y = 0; for (let i = 1; i < LAND.length; i++) y = lerp(y, i * H, snap(v, LAND[i], BEAT)); return y; }
// wall: 3 × 2 tiles of all six pages
const TS = .285, TW = W * TS, TH = H * TS, TG = 24, WX = (W - 3 * TW - 2 * TG) / 2, WY = 300;
const tile = i => [WX + (i % 3) * (TW + TG), WY + Math.floor(i / 3) * (TH + TG)];
const thumbs = [];
function thumb(i) {
  if (thumbs[i]) return thumbs[i];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const sg = g; g = c.getContext('2d'); g.fillStyle = C.page; g.fillRect(0, 0, W, H); PAGES[i](SNAPT[i]); g = sg; return (thumbs[i] = c);
}

// ———————————— end card ————————————
function endCard(v) {
  const t0 = K.end ? 37.85 : 37.85, wp = snap(v, t0 + .3, BEAT); if (wp <= 0) return;
  g.fillStyle = C.sig; g.fillRect(0, 0, W * snap(v, t0 + .15, E8 + E16), H);
  g.fillStyle = C.ink; g.fillRect(0, 0, W * wp, H);
  if (wp < 1) return;
  g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i <= 6; i++) g.fillRect(Math.round(i === 6 ? W - M : cx(i) - (i ? G / 2 : 0)), 0, 1, H);
  const a = k => snap(v, t0 + .45 + k * .1, E8);
  const mo = IM.monoW, mh = 120, mw = mo.width * mh / mo.height;
  if (a(0) > 0) { g.save(); g.beginPath(); g.rect(M, ry(1) - 40, 700, 220); g.clip(); g.drawImage(mo, M, ry(1) - 40 + (1 - a(0)) * 140, mw, mh); const ww = 380, wh = IM.wordW.height * ww / IM.wordW.width; g.drawImage(IM.wordW, M + mw + 28, ry(1) - 40 + (mh - wh) / 2 + (1 - a(0)) * 140, ww, wh); g.restore(); }
  rev('Explore your', M, ry(3) + 20, 800, 92, '#fff', a(1)); rev('startup’s tax', M, ry(3) + 116, 800, 92, '#fff', a(1.4)); rev('benefits.', M, ry(3) + 212, 800, 92, C.sig, a(1.8));
  const rows = [['T', '+91 72400 22271'], ['E', 'connect@elbowgrease.in'], ['W', 'www.elbowgrease.in']];
  rows.forEach(([k, s], i) => { const y = ry(5) + 80 + i * 84; rule(M, y - 50, cw(5), a(2.5 + i * .4), 'rgba(255,255,255,.25)', 1); rev(k, M, y, 700, 30, C.sig, a(2.5 + i * .4)); rev(s, M + 70, y, 600, 40, '#fff', a(2.6 + i * .4)); });
  rev('Elbow Grease Business Solutions Pvt. Ltd.', M, ry(8) + 40, 500, 26, 'rgba(255,255,255,.75)', a(5));
  rev('Subject to statutory eligibility, certification and', M, ry(8) + 100, 500, 26, '#fff', a(5.5));
  rev('applicable tax provisions.', M, ry(8) + 136, 500, 26, '#fff', a(5.5));
}
// the final page (after the wall): yellow wipe, then the invitation
function finalPage(v) {
  const t0 = K.apne - .1, p = snap(v, t0, BEAT); if (p <= 0) return false;
  g.fillStyle = C.page; g.fillRect(0, H * (1 - p), W, H * p);
  g.fillStyle = C.sig; g.fillRect(0, H * (1 - p) - 24, W, 24);
  if (p < 1) return false;
  gridLines(v); tag('07', 'Your next step', v, t0 + .2);
  block(cx(0), ry(1), cw(2), cw(2), C.sig, snap(v, t0 + .4, E8));
  rev('Explore your', M, ry(4) + 10, 800, 104, C.ink, snap(v, K.apne + .3, E8));
  rev('startup’s', M, ry(4) + 120, 800, 104, C.ink, snap(v, K.available, E8));
  rev('tax benefits.', M, ry(4) + 230, 800, 104, C.ink, snap(v, K.benefits || 36.6, E8));
  rev('with Elbow Grease', M, ry(6) + 160, 600, 44, C.mute, snap(v, K.explore + .2, E8));
  return true;
}

// ———————————— frame ————————————
export function draw(ctx, v) {
  g = ctx; g.textBaseline = 'alphabetic';
  g.fillStyle = C.page; g.fillRect(0, 0, W, H);
  const wallP = snap(v, K.professional + .55, BEAT + E8), cur = 5;
  if (wallP <= 0) {
    const cy = camY(v);
    for (let i = 0; i < PAGES.length; i++) { const oy = i * H - cy; if (oy > -H && oy < H) { g.save(); g.translate(0, oy); g.beginPath(); g.rect(0, 0, W, H); g.clip(); PAGES[i](v); g.restore(); } }
  } else {
    // pull out: page 5 shrinks into its tile on the wall
    const [tx, ty] = tile(cur), s = lerp(1 / TS, 1, wallP);
    g.save(); g.translate(lerp(-tx / TS, 0, wallP) * 1, lerp(-ty / TS, 0, wallP)); g.scale(s, s);
    for (let i = 0; i < 6; i++) { const [x, y] = tile(i); g.save(); g.translate(x, y); g.scale(TS, TS);
      g.fillStyle = C.page; g.fillRect(0, 0, W, H); if (i === cur) PAGES[i](v); else g.drawImage(thumb(i), 0, 0); g.restore();
      g.strokeStyle = C.g2; g.lineWidth = 1 / s; g.strokeRect(x, y, TW, TH); }
    g.restore();
    const lb = snap(v, K.professional + 1.0, E8);
    rev('Section 140 · startup tax exemption', M, 230, 600, 26, C.ink, lb);
    finalPage(v);
  }
  endCard(v);
}

// captions: part of the layout — flush left at the margin, each word clip-revealed on its timestamp, leaves upward
export function captions(ctx, v, out) {
  g = ctx; if (v >= 37.85 + .2) return;
  const p = PH.find(p => v >= p.a - .15 && v < p.e); if (!p) return;
  const size = 46, lh = 62, maxw = 860, y0 = 1592; font(600, size);
  font(600, size); const sp = tw(' '); const lines = [[]]; let w = 0; for (const wd of p.words) { font(wd.hi ? 800 : 600, size); const ww = tw(wd.s); if (w + ww > maxw && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push({ ...wd, x: w, w: ww }); w += ww + sp; }
  const q = snap(v, p.e, E16);
  const yb = 1540; // fixed: line 1 always here, line 2 below it
  lines.forEach((l, i) => { const lw = l.at(-1).x + l.at(-1).w, x0 = (W - lw) / 2; l.forEach(wd => rev(wd.s, x0 + wd.x, yb + i * lh, wd.hi ? 800 : 600, size, C.ink, snap(v, wd.t + E16 * .6, E16), q));
    out && out.push({ id: 'cap', text: l.map(w => w.s).join(' '), x0: x0, y0: yb + i * lh - size, x1: x0 + lw, y1: yb + i * lh + 12 }); });
}

// sound events (voice time)
export function events() {
  const ev = [], e = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  e(.05, 'line', { d: .85 }); e(K.recognition, 'block'); e(K.exemption + .1, 'block', { hi: 1 }); e(K.automatically, 'line', { d: .4 });
  e(K.nahi - .1, 'snap'); e(K.nahi + .1, 'knife'); e(K.nahi + .2, 'thunk');
  LAND.slice(1).forEach(t => e(t - BEAT, 'slide', { d: BEAT }));
  for (let i = 0; i < 4; i++) e(K.sec140 - .4 + (i + 1) * .1, 'step', { i }); e(K.sec140, 'thunk'); e(K.iac, 'snap'); e(9.75, 'knife');
  e(K.eligible + .2, 'block'); e(K.eligible + .42, 'block');
  for (let i = 0; i < 10; i++) e(K.business + .05 + i * .05, 'tick', { i });
  e(K.hundred - .45, 'stop', { d: .45 }); for (let i = 0; i < 10; i++) e(K.hundred + .08 + i * .06, 'fill', { i }); e(K.hundred + .7, 'thunk');
  for (let i = 0; i < 10; i++) e(15.9 + i * .04, 'tick', { i });
  e(K.teen, 'glide', { d: K.consecutive + .45 - K.teen }); e(K.years, 'block', { hi: 1 }); e(K.das + .1, 'line', { d: .4 });
  e(21.0, 'block'); e(K.turnover, 'block', { hi: 1 }); e(K.badhakar + .1, 'step', { i: 1 }); e(K.teensau + .2, 'step', { i: 2 }); e(K.crore + E16, 'thunk');
  [K.eligibility, K.dpiit, K.documentation, K.application, K.certification].forEach((t, i) => e(t, 'row', { i }));
  e(K.certification + .45, 'land'); e(K.professional + .05, 'slide', { d: .75 }); e(K.apne - .35, 'wipe');
  e(37.85 - .1, 'wipe'); e(37.85 + .6, 'end');
  return ev;
}
