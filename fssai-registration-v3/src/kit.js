// Drawing kit for the v2 film (Canvas 2D, 1080×1920): easing, type, cards, icons, documents.
// Swiss grammar (precise snaps, clip reveals, knife cuts) + keynote UI surfaces for the dark scenes.
export const W = 1080, H = 1920;
export const C = {
  page: '#EEF1F6', page2: '#E3E8F1', paper: '#FFFFFF', ink: '#0E1B47', ink2: '#33406B', mute: '#7B86A6', line: '#DCE2EE', tint: '#EDF1FA',
  blue: '#1E3A8A', blue2: '#2D56C9', sky: '#5B7BFF', yellow: '#F5B800', yellow2: '#FFD34D', green: '#1E9B6A', red: '#D8464B',
  d0: '#050A1C', d1: '#0A1330', d2: '#111E47', d3: '#1A2A5E',
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, p) => a + (b - a) * p;
function bez(x1, y1, x2, y2) {
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 10; i++) {
      const fx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
      const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
      if (Math.abs(d) < 1e-6) break; t = clamp(t - fx / d);
    }
    return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  };
}
export const ez = bez(.7, 0, .2, 1);        // the Swiss snap
export const eo = bez(.16, 1, .3, 1);       // UI out-expo
export const eio = bez(.65, 0, .35, 1);
export const back = p => { p = clamp(p); const s = 1.35; return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2; };
export const E = (t, a, d, f = ez) => f(seg(t, a, a + d));
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const PO = (w, s) => `${w} ${s}px PO`;
export const JB = (w, s) => `${w} ${s}px JB`;

export function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// a raised surface: two soft shadows (ambient + contact), fill, hairline border
export function card(c, x, y, w, h, o = {}) {
  const r = o.r ?? 28, a = o.shadow ?? 1;
  c.save();
  if (a > 0) {
    rr(c, x, y, w, h, r);
    c.shadowColor = o.dark ? `rgba(0,0,0,${.45 * a})` : `rgba(14,27,71,${.11 * a})`; c.shadowBlur = o.blur ?? 46; c.shadowOffsetY = o.dy ?? 22;
    c.fillStyle = o.fill ?? C.paper; c.fill();
    c.shadowColor = o.dark ? `rgba(0,0,0,${.3 * a})` : `rgba(14,27,71,${.07 * a})`; c.shadowBlur = 6; c.shadowOffsetY = 2; c.fill();
    c.shadowColor = 'transparent';
  }
  rr(c, x, y, w, h, r); c.fillStyle = o.fill ?? C.paper; c.fill();
  if (o.grad) { c.fillStyle = o.grad; c.fill(); }
  if (o.border !== false) { c.lineWidth = o.lw ?? 1.5; c.strokeStyle = o.border ?? (o.dark ? 'rgba(255,255,255,.09)' : 'rgba(14,27,71,.07)'); c.stroke(); }
  if (o.dark) { c.save(); rr(c, x, y, w, h, r); c.clip(); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, y, w, 1.5); c.restore(); }
  c.restore();
}
export function txt(c, s, x, y, font, color, align = 'left', ls = 0) {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.letterSpacing = ls ? ls + 'px' : '0px'; c.fillText(s, x, y); c.letterSpacing = '0px';
}
export function tw(c, s, font, ls = 0) { c.font = font; c.letterSpacing = ls ? ls + 'px' : '0px'; const w = c.measureText(s).width; c.letterSpacing = '0px'; return w; }
// text rising out of a clip line (p 0→1 in, q 0→1 out upward)
export function rise(c, s, x, y, size, font, color, p, q = 0, align = 'left', ls = 0) {
  if (p <= 0 || q >= 1) return;
  const w = tw(c, s, font, ls), x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  c.save(); c.beginPath(); c.rect(x0 - 20, y - size * 1.02, w + 40, size * 1.32); c.clip();
  txt(c, s, x, y + (1 - p) * size * 1.15 - q * size * 1.25, font, color, align, ls); c.restore();
}
export function pill(c, x, y, w, h, fill, stroke, lw = 2) { rr(c, x, y, w, h, h / 2); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } }
// a label pill centred at (cx, cy) that pops in with p (back ease) — returns its width
export function chip(c, s, cx, cy, p, o = {}) {
  if (p <= 0) return 0;
  const font = o.font ?? PO(600, 26), h = o.h ?? 52, pad = o.pad ?? 26, icon = o.icon ? h * .62 : 0;
  const w = tw(c, s, font, o.ls ?? 0) + pad * 2 + (icon ? icon + 10 : 0);
  c.save(); c.translate(cx, cy); const k = o.noBack ? ez(p) : back(p); c.scale(k, k); c.globalAlpha *= clamp(p * 3);
  if (o.shadow) { c.shadowColor = 'rgba(14,27,71,.18)'; c.shadowBlur = 20; c.shadowOffsetY = 8; }
  pill(c, -w / 2, -h / 2, w, h, o.fill ?? C.ink, null); c.shadowColor = 'transparent';
  if (o.stroke) pill(c, -w / 2, -h / 2, w, h, null, o.stroke, o.lw ?? 2);
  let tx = -w / 2 + pad;
  if (icon) { o.icon(c, tx, -icon / 2, icon); tx += icon + 10; }
  txt(c, s, tx, h * .19, font, o.color ?? '#fff', 'left', o.ls ?? 0);
  c.restore(); return w;
}
// ———— small glyphs (s = box size, drawn at x, y top-left) ————
export function gCheck(c, x, y, s, col = '#fff', p = 1, lw) {
  if (p <= 0) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = lw ?? s * .14; c.strokeStyle = col;
  const P = [[.2, .53], [.42, .74], [.82, .3]], L1 = Math.hypot(.22, .21), L2 = Math.hypot(.4, .44), L = L1 + L2, d = p * L;
  c.beginPath(); c.moveTo(x + P[0][0] * s, y + P[0][1] * s);
  if (d <= L1) { const k = d / L1; c.lineTo(x + lerp(P[0][0], P[1][0], k) * s, y + lerp(P[0][1], P[1][1], k) * s); }
  else { c.lineTo(x + P[1][0] * s, y + P[1][1] * s); const k = (d - L1) / L2; c.lineTo(x + lerp(P[1][0], P[2][0], k) * s, y + lerp(P[1][1], P[2][1], k) * s); }
  c.stroke(); c.restore();
}
export function gCross(c, x, y, s, col, p = 1) {
  c.save(); c.lineCap = 'round'; c.lineWidth = s * .14; c.strokeStyle = col; const a = clamp(p * 2), b = clamp(p * 2 - 1);
  c.beginPath(); c.moveTo(x + .26 * s, y + .26 * s); c.lineTo(x + lerp(.26, .74, a) * s, y + lerp(.26, .74, a) * s);
  if (b > 0) { c.moveTo(x + .74 * s, y + .26 * s); c.lineTo(x + lerp(.74, .26, b) * s, y + lerp(.26, .74, b) * s); } c.stroke(); c.restore();
}
export function badgeCheck(c, cx, cy, r, p, fill = C.yellow, col = C.ink) {
  if (p <= 0) return; c.save(); c.translate(cx, cy); const k = back(p); c.scale(k, k);
  c.shadowColor = 'rgba(14,27,71,.22)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = fill; c.fill(); c.shadowColor = 'transparent';
  gCheck(c, -r, -r, 2 * r, col, clamp(p * 1.6 - .4), r * .26); c.restore();
}
export function rosette(c, cx, cy, r, fill, stroke, n = 26) {
  c.beginPath();
  for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr2 = i % 2 ? r * .9 : r; c.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); }
  c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.lineWidth = 2; c.strokeStyle = stroke; c.stroke(); }
}
// ———— icons, drawn in a 100-unit box scaled to s ————
function box(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineCap = 'round'; c.lineJoin = 'round'; f(); c.restore(); }
export function iBuilding(c, x, y, s, col = C.ink, acc = C.yellow) {
  box(c, x, y, s, () => {
    c.fillStyle = acc; c.beginPath(); c.moveTo(50, 10); c.lineTo(88, 32); c.lineTo(12, 32); c.closePath(); c.fill();
    c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    c.fillStyle = col; for (const cx of [22, 41, 59, 78]) { rr(c, cx - 4.5, 40, 9, 38, 2); c.fill(); }
    rr(c, 10, 82, 80, 9, 3); c.fill(); c.beginPath(); c.arc(50, 24, 3.5, 0, 7); c.fillStyle = col; c.fill();
  });
}
export function iCoin(c, x, y, s, col = C.ink, acc = C.yellow) {
  box(c, x, y, s, () => {
    c.fillStyle = acc; c.beginPath(); c.arc(50, 52, 38, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
    c.beginPath(); c.arc(50, 52, 28, 0, 7); c.lineWidth = 2.5; c.stroke();
    txt(c, '₹', 50, 68, PO(800, 44), col, 'center');
  });
}
export function iPatent(c, x, y, s, col = C.ink, acc = C.yellow, spin = 0) {
  box(c, x, y, s, () => {
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(18, 8); c.lineTo(64, 8); c.lineTo(82, 26); c.lineTo(82, 92); c.lineTo(18, 92); c.closePath(); c.fill();
    c.lineWidth = 6; c.strokeStyle = col; c.stroke(); c.beginPath(); c.moveTo(64, 8); c.lineTo(64, 26); c.lineTo(82, 26); c.stroke();
    c.save(); c.translate(50, 58); c.rotate(spin); c.fillStyle = acc; c.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 15 : 21; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.restore();
  });
}
export function iTender(c, x, y, s, col = C.ink, acc = C.yellow) {
  box(c, x, y, s, () => {
    c.fillStyle = '#fff'; rr(c, 16, 8, 62, 84, 8); c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
    c.lineWidth = 5; for (const [yy, l] of [[28, 38], [42, 30], [56, 34]]) { c.beginPath(); c.moveTo(28, yy); c.lineTo(28 + l, yy); c.stroke(); }
    c.beginPath(); c.arc(72, 74, 19, 0, 7); c.fillStyle = acc; c.fill(); c.lineWidth = 5; c.stroke(); gCheck(c, 55, 57, 34, col, 1, 5);
  });
}
export function iBulb(c, x, y, s, col = C.ink, acc = C.yellow, on = 1) {
  box(c, x, y, s, () => {
    if (on > 0) { c.save(); c.globalAlpha = on; c.strokeStyle = acc; c.lineWidth = 6;
      for (let i = 0; i < 7; i++) { const a = -Math.PI + i / 6 * Math.PI, r0 = 36, r1 = 36 + 12 * on; c.beginPath(); c.moveTo(50 + Math.cos(a) * r0, 40 + Math.sin(a) * r0); c.lineTo(50 + Math.cos(a) * r1, 40 + Math.sin(a) * r1); c.stroke(); }
      c.restore(); }
    c.beginPath(); c.arc(50, 40, 24, Math.PI * .8, Math.PI * 2.2); c.lineTo(62, 70); c.lineTo(38, 70); c.closePath();
    c.fillStyle = on > 0 ? `rgba(245,184,0,${.25 + .75 * on})` : '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
    c.lineWidth = 6; c.beginPath(); c.moveTo(40, 80); c.lineTo(60, 80); c.moveTo(43, 90); c.lineTo(57, 90); c.stroke();
  });
}
export function iBoxUp(c, x, y, s, col = C.ink, acc = C.yellow, p = 1) {
  box(c, x, y, s, () => {
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(14, 44); c.lineTo(50, 60); c.lineTo(86, 44); c.lineTo(86, 82); c.lineTo(50, 96); c.lineTo(14, 82); c.closePath(); c.fill();
    c.lineWidth = 6; c.strokeStyle = col; c.stroke(); c.beginPath(); c.moveTo(50, 60); c.lineTo(50, 96); c.stroke();
    c.beginPath(); c.moveTo(14, 44); c.lineTo(50, 30); c.lineTo(86, 44); c.stroke();
    const yy = 30 - 22 * p; c.strokeStyle = acc; c.lineWidth = 8; c.beginPath(); c.moveTo(50, 40); c.lineTo(50, yy); c.stroke();
    c.beginPath(); c.moveTo(38, yy + 12); c.lineTo(50, yy); c.lineTo(62, yy + 12); c.stroke();
  });
}
export function iBars(c, x, y, s, col = C.ink, acc = C.yellow, p = 1) {
  box(c, x, y, s, () => {
    const hs = [24, 40, 58, 80];
    hs.forEach((h, i) => { const k = clamp(p * 4 - i * .8); const hh = h * ez(k); c.fillStyle = i === 3 ? acc : col; rr(c, 12 + i * 21, 92 - hh, 15, hh, 3); c.fill(); });
    if (p > .7) { const k = ez(seg(p, .7, 1)); c.strokeStyle = acc; c.lineWidth = 6; c.beginPath(); c.moveTo(10, 60); c.lineTo(lerp(10, 86, k), lerp(60, 14, k)); c.stroke(); }
  });
}
export function iLock(c, x, y, s, col = C.ink, acc = C.yellow, open = 0, body = '#fff') {
  box(c, x, y, s, () => {
    c.lineWidth = 8; c.strokeStyle = col; c.beginPath(); const lift = 14 * open; c.arc(50, 40 - lift, 18, Math.PI, 0); c.lineTo(68, 52 - lift * (1 - open)); c.moveTo(32, 40 - lift); c.lineTo(32, 52 - lift); c.stroke();
    rr(c, 20, 48, 60, 46, 10); c.fillStyle = body; c.fill(); c.lineWidth = 6; c.stroke();
    c.beginPath(); c.arc(50, 68, 6, 0, 7); c.fillStyle = col; c.fill(); c.fillRect(47.5, 70, 5, 12);
  });
}
export function iSearch(c, x, y, s, col = C.ink, acc = C.yellow) {
  box(c, x, y, s, () => {
    c.fillStyle = '#fff'; rr(c, 10, 8, 56, 72, 8); c.fill(); c.lineWidth = 5; c.strokeStyle = col; c.stroke();
    for (const yy of [24, 38, 52]) { c.beginPath(); c.moveTo(20, yy); c.lineTo(48, yy); c.stroke(); }
    c.beginPath(); c.arc(64, 62, 17, 0, 7); c.fillStyle = 'rgba(245,184,0,.35)'; c.fill(); c.lineWidth = 6; c.stroke();
    c.lineWidth = 9; c.beginPath(); c.moveTo(76, 75); c.lineTo(90, 90); c.stroke();
  });
}
export function iDocs(c, x, y, s, col = C.ink, acc = C.yellow, p = 1) {
  box(c, x, y, s, () => {
    for (let i = 0; i < 3; i++) {
      const k = ez(clamp(p * 3 - i)); c.save(); c.translate(50, 54); c.rotate((i - 1) * .22 * k); c.translate(-50, -54);
      c.fillStyle = i === 2 ? acc : '#fff'; rr(c, 26, 12, 48, 64, 6); c.fill(); c.lineWidth = 5; c.strokeStyle = col; c.stroke();
      c.lineWidth = 4; for (const yy of [30, 42, 54]) { c.beginPath(); c.moveTo(36, yy); c.lineTo(64, yy); c.stroke(); } c.restore();
    }
  });
}
export function iForm(c, x, y, s, col = C.ink, acc = C.yellow) {
  box(c, x, y, s, () => {
    c.fillStyle = '#fff'; rr(c, 12, 10, 76, 80, 10); c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
    c.lineWidth = 4; for (const yy of [30, 46]) { rr(c, 24, yy - 7, 52, 12, 4); c.stroke(); }
    rr(c, 24, 62, 52, 16, 8); c.fillStyle = acc; c.fill(); c.stroke();
  });
}
export function iSend(c, x, y, s, col = C.ink) {
  box(c, x, y, s, () => { c.fillStyle = col; c.beginPath(); c.moveTo(18, 22); c.lineTo(86, 50); c.lineTo(18, 78); c.lineTo(28, 52); c.closePath(); c.fill(); });
}
export function iPercent(c, x, y, s, col = C.ink, acc = C.yellow) {
  box(c, x, y, s, () => {
    c.beginPath(); c.arc(50, 50, 40, 0, 7); c.fillStyle = acc; c.fill(); c.lineWidth = 6; c.strokeStyle = col; c.stroke();
    c.lineWidth = 7; c.beginPath(); c.moveTo(34, 68); c.lineTo(66, 32); c.stroke();
    c.beginPath(); c.arc(36, 36, 6, 0, 7); c.arc(64, 64, 6, 0, 7); c.fillStyle = col; c.fill();
  });
}
// ———— documents (local coords 0..600 × 0..780) ————
function guilloche(c, w, h, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 1.2;
  for (let k = 0; k < 16; k++) { c.beginPath(); for (let x = 30; x <= w - 30; x += 8) { const y = 260 + k * 22 + Math.sin(x / 38 + k * .7) * 9 + Math.sin(x / 13 + k) * 2; x === 30 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  c.restore();
}
function corners(c, w, h, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 1.5;
  for (const [x, y, a] of [[40, 40, 0], [w - 40, 40, Math.PI / 2], [w - 40, h - 40, Math.PI], [40, h - 40, -Math.PI / 2]])
    for (let i = 1; i <= 4; i++) { c.beginPath(); c.arc(x, y, i * 9, a, a + Math.PI / 2); c.stroke(); }
  c.restore();
}
function bars(c, rows, x0, col) { for (const [lab, y, l] of rows) { txt(c, lab, x0, y, JB(600, 17), C.mute, 'left', 3); rr(c, x0 + 150, y - 15, l, 16, 8); c.fillStyle = col; c.fill(); } }
function signature(c, x, y, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y);
  c.bezierCurveTo(x + 20, y - 40, x + 35, y + 20, x + 55, y - 12); c.bezierCurveTo(x + 70, y - 34, x + 80, y + 14, x + 100, y - 4); c.bezierCurveTo(x + 115, y - 16, x + 130, y + 6, x + 150, y - 6); c.stroke();
  c.lineWidth = 1.5; c.strokeStyle = C.line; c.beginPath(); c.moveTo(x - 6, y + 22); c.lineTo(x + 170, y + 22); c.stroke(); c.restore();
}
export function docInc(c, w, h, stampP = 0) {
  rr(c, 0, 0, w, h, 18); c.fillStyle = '#FFFEFB'; c.fill();
  c.save(); rr(c, 0, 0, w, h, 18); c.clip(); guilloche(c, w, h, 'rgba(30,58,138,.055)'); c.restore();
  c.lineWidth = 4; c.strokeStyle = C.ink; rr(c, 22, 22, w - 44, h - 44, 8); c.stroke();
  c.lineWidth = 1.2; c.strokeStyle = '#97A6CC'; rr(c, 32, 32, w - 64, h - 64, 4); c.stroke(); corners(c, w, h, '#C3CDE6');
  txt(c, 'CERTIFICATE OF', w / 2, 118, JB(700, 20), C.mute, 'center', 7);
  txt(c, 'INCORPORATION', w / 2, 170, PO(800, 44), C.ink, 'center', 1);
  txt(c, 'Companies Act, 2013', w / 2, 210, PO(500, 22), C.mute, 'center');
  c.fillStyle = C.yellow; c.fillRect(w / 2 - 36, 236, 72, 5);
  txt(c, 'Your Company Pvt. Ltd.', w / 2, 312, PO(700, 36), C.blue, 'center');
  bars(c, [['CIN', 392, 260], ['DATE', 438, 150], ['STATE', 484, 200]], 80, '#DDE3EF');
  signature(c, 80, 660, C.ink); txt(c, 'REGISTRAR OF COMPANIES', 76, 712, JB(600, 13), C.mute, 'left', 2);
  rosette(c, w - 120, h - 120, 62, '#E8EDF8', '#A7B6DA'); c.beginPath(); c.arc(w - 120, h - 120, 40, 0, 7); c.lineWidth = 2; c.strokeStyle = '#A7B6DA'; c.stroke();
  txt(c, 'MCA', w - 120, h - 112, JB(800, 20), '#7F92C2', 'center', 3);
  if (stampP > 0) {   // the REGISTERED imprint: slams from 1.5× with a tilt, ink specks
    c.save(); c.translate(w * .43, 568); c.rotate(-.13); const k = lerp(1.55, 1, ez(clamp(stampP * 1.6))); c.scale(k, k); c.globalAlpha = clamp(stampP * 4) * .93;
    c.lineWidth = 7; c.strokeStyle = C.green; rr(c, -175, -48, 350, 96, 16); c.stroke(); c.lineWidth = 2.5; rr(c, -163, -37, 326, 74, 10); c.stroke();
    txt(c, 'REGISTERED', 0, 17, PO(800, 46), C.green, 'center', 3);
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((hash(i) - .5) * 340, (hash(i + 50) - .5) * 90, 1 + hash(i + 9) * 2.6, 0, 7); c.fill(); }
    c.restore();
  }
}
export function docRec(c, w, h, sealP = 1) {
  rr(c, 0, 0, w, h, 18); c.fillStyle = '#FFFFFF'; c.fill();
  c.save(); rr(c, 0, 0, w, h, 18); c.clip();
  const g = c.createLinearGradient(0, 0, w, 150); g.addColorStop(0, C.blue); g.addColorStop(1, C.blue2); c.fillStyle = g; c.fillRect(0, 0, w, 150);
  c.globalAlpha = .1; c.strokeStyle = '#fff'; c.lineWidth = 1; for (let i = -10; i < 30; i++) { c.beginPath(); c.moveTo(i * 30, 150); c.lineTo(i * 30 + 150, 0); c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = C.yellow; c.fillRect(0, 150, w, 7); guilloche(c, w, h, 'rgba(30,58,138,.04)'); c.restore();
  txt(c, 'DPIIT', 52, 82, PO(800, 46), '#fff', 'left', 2); txt(c, 'STARTUP INDIA · RECOGNITION', 54, 116, JB(700, 15), 'rgba(255,255,255,.82)', 'left', 4);
  txt(c, 'Certificate of', w / 2, 232, PO(500, 26), C.mute, 'center');
  txt(c, 'Recognition', w / 2, 296, PO(800, 58), C.ink, 'center');
  txt(c, 'Your Company Pvt. Ltd.', w / 2, 360, PO(700, 30), C.blue, 'center');
  const cw = tw(c, 'RECOGNISED STARTUP', JB(700, 16), 4) + 44; pill(c, w / 2 - cw / 2, 384, cw, 40, 'rgba(245,184,0,.14)', C.yellow, 2);
  txt(c, 'RECOGNISED STARTUP', w / 2, 410, JB(700, 16), '#9A7400', 'center', 4);
  bars(c, [['CERT. NO.', 488, 230], ['SECTOR', 532, 170], ['ISSUED', 576, 140]], 70, '#DDE3EF');
  signature(c, 70, 680, C.ink);
  if (sealP > 0) { c.save(); c.translate(w - 125, h - 125); const k = back(sealP); c.scale(k, k); c.rotate(-.4 * (1 - sealP));
    rosette(c, 0, 0, 66, C.yellow, '#C99700'); c.beginPath(); c.arc(0, 0, 44, 0, 7); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); gCheck(c, -30, -30, 60, C.ink, clamp(sealP * 1.5 - .3), 7); c.restore(); }
}
