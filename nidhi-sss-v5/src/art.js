// Original flat poster illustrations for the NIDHI reel: plants, pots, cans, tank, greenhouse, gardener. Pure drawing, no state.
export const C = { sand: '#F0E3C8', mint: '#E3F0E4', cream: '#F3EFE4', ink: '#0E1B47', navy2: '#1B2C6B', sig: '#F5B800', paper: '#F3EFE4', night: '#0A1233',
  g1: '#2FA35F', g2: '#1C7A45', g3: '#8FDB9A', terra: '#D9703A', terra2: '#A84F25', soil: '#5B3A24', water: '#3FA2E6', pipe: '#9DB4D6', skin: '#F1C79B', white: '#FFFFFF', mid: '#7C86B5' };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, k) => a + (b - a) * k;
function bez(x1, y1, x2, y2) {
  const f = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; f(m, x1, x2) < x ? lo = m : hi = m; } return f((lo + hi) / 2, y1, y2); };
}
export const out = bez(.16, 1, .3, 1), inout = bez(.45, 0, .25, 1), lin = x => x;
export const back = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const ease = (t, a, d, e = out) => e(clamp((t - a) / d));
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hexv = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mixc = (a, b, k) => { const A = hexv(a), B = hexv(b); return 'rgb(' + A.map((v, i) => Math.round(mix(v, B[i], clamp(k)))).join(',') + ')'; };

export function mk(g) {
  const A = {};
  const INK = C.ink;
  const fs = (col, lw = 6) => { g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); } };
  const tx = (s, x, y, o = {}) => {
    g.font = `${o.weight || 800} ${o.size || 40}px Archivo`; g.fontStretch = o.stretch || 'normal'; g.letterSpacing = (o.spacing || 0) + 'px';
    g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; g.fillStyle = o.color || INK; g.fillText(s, x, y);
  };
  A.fs = fs; A.tx = tx;
  A.at = (x, y, s, r, fn) => { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, s); fn(); g.restore(); };

  A.leaf = (x, y, ang, len, s, col) => {
    if (s <= 0) return; g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
    const w = len * .36; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .45, -w, len, 0); g.quadraticCurveTo(len * .45, w, 0, 0); fs(col, 5);
    g.beginPath(); g.moveTo(len * .06, 0); g.lineTo(len * .78, 0); g.lineWidth = 3; g.strokeStyle = 'rgba(14,27,71,.55)'; g.stroke(); g.restore();
  };
  A.sparkle = (x, y, r, rot = 0, col = C.sig, lw = 4) => {
    if (r <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * .32 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); fs(col, lw); g.restore();
  };
  A.flower = (x, y, r, rot = 0) => {
    if (r <= 0) return; g.save(); g.translate(x, y); g.rotate(rot);
    for (let i = 0; i < 7; i++) { g.save(); g.rotate(i * Math.PI * 2 / 7); g.beginPath(); g.ellipse(r * .62, 0, r * .46, r * .3, 0, 0, 7); fs(C.sig, 4.5); g.restore(); }
    g.beginPath(); g.arc(0, 0, r * .3, 0, 7); fs('#F08A24', 4.5); g.restore();
  };
  // stem curve point
  const qp = (a, b, c, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;
  // plant rooted at (x,y) (soil level). k 0..1.3 growth.
  A.plant = (x, y, k, t, o = {}) => {
    if (k <= 0) return; const Hm = o.h || 300, kk = Math.min(k, 1.3), ht = Hm * kk, sway = Math.sin(t * 1.7 + x * .013) * 5 * Math.min(k, 1);
    const tx_ = x + sway + (o.lean || 0) * kk, ty = y - ht, cx = x + (o.bend === undefined ? 26 : o.bend) * Math.min(k, 1), cy = y - ht * .5, sw = (o.sw || 14) + 7 * Math.min(k, 1);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(cx, cy, tx_, ty);
    g.lineWidth = sw + 10; g.strokeStyle = INK; g.stroke(); g.lineWidth = sw; g.strokeStyle = C.g1; g.stroke();
    const n = o.leaves || 5, L = o.leaf || Hm * .27;
    for (let i = 0; i < n; i++) {
      const u = .2 + i * (.7 / Math.max(1, n - 1)), thr = .08 + i * (.8 / n) * .55, s = clamp((k - thr) / .2); if (s <= 0) continue;
      const bx = qp(x, cx, tx_, u), by = qp(y, cy, ty, u), side = i % 2 ? 1 : -1, wob = Math.sin(t * 2.2 + i * 1.7) * .06;
      A.leaf(bx, by, (side > 0 ? -.55 : Math.PI + .55) + wob * side, L * (1.12 - .55 * u), s * (.7 + .3 * Math.min(1, k)), i % 2 ? C.g1 : C.g2);
    }
    const top = clamp((k - .05) / .25);
    if ((o.flower || 0) > 0) A.flower(tx_, ty - 6, (o.flowerR || 54) * o.flower, t * .4);
    else { A.leaf(tx_, ty + 4, -1.15, L * .55, top, C.g3); A.leaf(tx_, ty + 4, Math.PI + 1.15, L * .55, top, C.g3); }
    return [tx_, ty];
  };
  A.seed = (x, y, s = 1, rot = -.5) => A.at(x, y, s, rot, () => {
    g.beginPath(); g.ellipse(0, 0, 21, 31, 0, 0, 7); fs('#9A6330', 5); g.beginPath(); g.ellipse(-7, -10, 5, 10, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
  });
  A.dome = (x, y, w, dry = 0) => {            // soil mound centred x, base at y
    g.beginPath(); g.moveTo(x - w * .48, y); g.quadraticCurveTo(x, y - 62, x + w * .48, y); g.closePath(); fs(dry ? '#7A5232' : C.soil, 5);
    if (dry) { g.strokeStyle = '#3A2414'; g.lineWidth = 3.5; g.lineCap = 'round'; for (const [a, b, c, d] of [[-.2, -6, -.1, -26], [-.1, -26, .05, -34], [.18, -4, .24, -22], [-.34, -3, -.3, -14]]) { g.beginPath(); g.moveTo(x + a * w, y + b); g.lineTo(x + c * w, y + d); g.stroke(); } }
  };
  // pot centred at x, bottom y. returns rim top y.
  A.pot = (x, y, w, h, o = {}) => {
    const rh = h * .2, bt = y - h + rh, col = o.col || C.terra;
    g.beginPath(); g.moveTo(x - w / 2 + 6, bt); g.lineTo(x + w / 2 - 6, bt); g.lineTo(x + w * .36, y); g.lineTo(x - w * .36, y); g.closePath(); fs(col, 6);
    g.save(); g.clip(); g.fillStyle = 'rgba(14,27,71,.18)'; g.fillRect(x + w * .1, bt, w, h); g.restore();
    g.beginPath(); g.roundRect(x - w / 2 - 8, y - h, w + 16, rh + 4, 8); fs(o.rim || '#E88550', 6);
    if (o.dashed) { g.setLineDash([16, 12]); g.beginPath(); g.moveTo(x - w / 2 + 6, bt); g.lineTo(x - w * .36, y); g.lineTo(x + w * .36, y); g.lineTo(x + w / 2 - 6, bt); g.lineWidth = 5; g.strokeStyle = 'rgba(14,27,71,.7)'; g.stroke(); g.setLineDash([]); }
    return y - h;
  };
  A.plate = (x, y, w, h, s, o = {}) => {                // centred label plate
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    if (o.shadow !== false) { g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 7, w, h, 10); g.fillStyle = 'rgba(14,27,71,.18)'; g.fill(); }
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 10); g.fillStyle = o.bg || C.ink; g.fill();
    if (o.line !== false) { g.lineWidth = 5; g.strokeStyle = o.stroke || INK; g.setLineDash(o.dash ? [14, 9] : []); g.stroke(); g.setLineDash([]); }
    tx(s, 0, 0, { size: o.size || 28, weight: 800, align: 'center', base: 'middle', color: o.fg || C.paper, spacing: o.spacing === undefined ? 1 : o.spacing }); g.restore();
  };
  A.coin = (x, y, r, rot = 0) => {
    g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); fs(C.sig, 5); g.beginPath(); g.arc(0, 0, r * .72, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(14,27,71,.5)'; g.stroke();
    tx('₹', 0, 1, { size: r * 1.15, align: 'center', base: 'middle', weight: 800 }); g.restore();
  };
  A.bulb = (x, y, r, on, t = 0) => {
    if (on > 0) { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * .3, r0 = r * 1.35, r1 = r * (1.7 + .35 * ((i % 2) ? 1 : 0)) * on; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = C.sig; g.stroke(); } }
    g.beginPath(); g.arc(x, y, r, 0, 7); fs(mixc('#E4E1D6', C.sig, on), 5);
    g.beginPath(); g.moveTo(x - r * .2, y + r * .85); g.lineTo(x - r * .2, y + r * .1); g.arc(x, y + r * .1, r * .2, Math.PI, 0); g.lineTo(x + r * .2, y + r * .85); g.lineWidth = 3.5; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke();
    g.beginPath(); g.roundRect(x - r * .42, y + r * .88, r * .84, r * .5, 5); fs(C.mid, 4.5);
  };
  // watering can: centred body at (x,y); tilt in rad (clockwise dips the spout). returns nozzle world pos
  A.can = (x, y, s, tilt) => {
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
    g.lineCap = 'round'; g.beginPath(); g.arc(-92, -2, 52, Math.PI / 2, Math.PI * 1.5); g.lineWidth = 30; g.strokeStyle = INK; g.stroke(); g.lineWidth = 14; g.strokeStyle = C.navy2; g.stroke();
    g.beginPath(); g.moveTo(82, 26); g.lineTo(196, -72); g.lineWidth = 36; g.strokeStyle = INK; g.stroke(); g.lineWidth = 22; g.strokeStyle = C.navy2; g.stroke();
    g.save(); g.translate(196, -72); g.rotate(-.8); g.beginPath(); g.roundRect(-8, -24, 26, 48, 6); fs(C.sig, 5); g.restore();
    g.beginPath(); g.roundRect(-92, -64, 184, 128, 22); fs(C.navy2, 6);
    g.beginPath(); g.ellipse(0, -64, 62, 13, 0, 0, 7); fs('#0A1233', 5);
    g.beginPath(); g.roundRect(-70, -22, 140, 52, 8); g.fillStyle = C.sig; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    tx('NIDHI', 0, 5, { size: 36, align: 'center', base: 'middle' });
    g.restore();
    const c = Math.cos(tilt), sn = Math.sin(tilt), lx = 196 + 8, ly = -72 - 14; return [x + s * (lx * c - ly * sn), y + s * (lx * sn + ly * c)];
  };
  A.drop = (x, y, r = 9, col = C.water) => { g.beginPath(); g.moveTo(x, y - r * 1.9); g.quadraticCurveTo(x + r * 1.1, y - r * .2, x, y + r); g.quadraticCurveTo(x - r * 1.1, y - r * .2, x, y - r * 1.9); g.fillStyle = col; g.fill(); };
  // falling stream from (x0,y0) down to y1 with slight x drift; t time, on=0..1
  A.stream = (x0, y0, y1, t, vx = 0, n = 7, r = 9) => {
    for (let i = 0; i < n; i++) { const p = ((t * 1.35 + i / n) % 1), yy = mix(y0, y1, p * p * .6 + p * .4), xx = x0 + vx * p; A.drop(xx + Math.sin(i * 7) * 6, yy, r * (1 - .25 * p)); }
  };
  A.gardener = (x, y, s, t, o = {}) => A.at(x, y, s, 0, () => {
    const wave = o.wave === undefined ? 1 : o.wave, up = o.up || 0;
    const arm = (sx, th, hand) => { g.save(); g.translate(sx, -232); g.rotate(th); g.beginPath(); g.roundRect(-13, -6, 26, 104, 13); fs(C.paper, 5.5); g.beginPath(); g.arc(0, 112, 15, 0, 7); fs(C.skin, 5); g.restore(); };
    g.beginPath(); g.roundRect(-34, -112, 28, 100, 6); fs(C.navy2, 6); g.beginPath(); g.roundRect(6, -112, 28, 100, 6); fs(C.navy2, 6);
    g.beginPath(); g.roundRect(-42, -22, 38, 22, 8); fs(C.ink, 5); g.beginPath(); g.roundRect(4, -22, 38, 22, 8); fs(C.ink, 5);
    arm(-50, .18 + (o.armL || 0), 0);
    g.beginPath(); g.roundRect(-50, -250, 100, 150, 20); fs(C.navy2, 6);
    g.beginPath(); g.arc(0, -196, 27, 0, 7); fs(C.sig, 5); tx('EG', 0, -195, { size: 25, align: 'center', base: 'middle', weight: 900 });
    arm(50, mix(-.18, -2.35 + Math.sin(t * 7) * .3 * wave, up), 1);
    g.beginPath(); g.arc(0, -290, 44, 0, 7); fs(C.skin, 6);
    g.beginPath(); g.arc(0, -296, 48, Math.PI, 0); g.closePath(); fs(C.sig, 6); g.beginPath(); g.roundRect(8, -306, 66, 14, 7); fs(C.sig, 5);
    g.fillStyle = INK; g.beginPath(); g.arc(-14, -282, 4.5, 0, 7); g.arc(16, -282, 4.5, 0, 7); g.fill();
    g.beginPath(); g.arc(1, -274, 14, .15 * Math.PI, .85 * Math.PI); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke();
  });
  // greenhouse: centre cx, base y, w x h. plant is drawn by caller between back() and front().
  A.ghBack = (cx, y, w, h, lit = 0) => {
    const wh = h * .6, x0 = cx - w / 2;
    g.beginPath(); g.rect(x0, y - wh, w, wh); g.fillStyle = mixc('#D8EFF2', '#FFE9A8', lit); g.fill();
    g.beginPath(); g.moveTo(x0, y - wh); g.lineTo(cx, y - h + 20); g.lineTo(x0 + w, y - wh); g.closePath(); g.fillStyle = mixc('#D8EFF2', '#FFE9A8', lit); g.fill();
  };
  A.ghFront = (cx, y, w, h, lit = 0, door = 0) => {
    const wh = h * .6, x0 = cx - w / 2, cols = 4, cw = w / cols;
    g.fillStyle = 'rgba(160,215,235,.30)'; g.fillRect(x0, y - wh, w, wh); g.beginPath(); g.moveTo(x0, y - wh); g.lineTo(cx, y - h + 20); g.lineTo(x0 + w, y - wh); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 9; g.lineCap = 'round';
    for (const [a, b] of [[.12, .5], [.62, .94]]) { g.beginPath(); g.moveTo(x0 + w * a, y - wh * (1 - a * .2) + 20); g.lineTo(x0 + w * b, y - wh * .3); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.rect(x0, y - wh, w, wh); g.stroke();
    g.beginPath(); g.moveTo(x0 - 18, y - wh + 6); g.lineTo(cx, y - h); g.lineTo(x0 + w + 18, y - wh + 6); g.lineWidth = 9; g.stroke();
    g.lineWidth = 5; for (let i = 1; i < cols; i++) { g.beginPath(); g.moveTo(x0 + i * cw, y - wh); g.lineTo(x0 + i * cw, y); g.stroke(); }
    g.beginPath(); g.moveTo(x0, y - wh * .5); g.lineTo(x0 + w, y - wh * .5); g.stroke();
    for (let i = 0; i < 3; i++) { const a = (i + 1) / 4; g.beginPath(); g.moveTo(cx, y - h + 20); g.lineTo(x0 + w * a, y - wh); g.lineWidth = 4; g.stroke(); }
    g.fillStyle = INK; g.fillRect(x0 - 10, y - 14, w + 20, 20);
  };
  return A;
}
