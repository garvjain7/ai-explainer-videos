// Drawing kit for the e-commerce commercial (Canvas 2D, 1080×1920): easing, type, images, surfaces.
export const W = 1080, H = 1920;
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
export const ez = bez(.7, 0, .2, 1);      // decisive snap
export const eo = bez(.16, 1, .3, 1);     // UI out-expo
export const eio = bez(.65, 0, .35, 1);   // camera
export const ei = bez(.5, 0, .9, .4);     // accelerate out
export const back = (p, s = 1.4) => { p = clamp(p); return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2; };
export const spring = (p, k = 7, z = .38) => { p = clamp(p); return 1 - Math.exp(-z * k * p) * Math.cos(k * p * Math.sqrt(1 - z * z) * 1.6); };
export const E = (t, a, d, f = ez) => f(seg(t, a, a + d));
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const mix = (a, b, p) => { const A = hx(a), B = hx(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], p))).join(',')})`; };
function hx(c) { if (c.startsWith('rgb')) return c.match(/\d+/g).slice(0, 3).map(Number); const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
// fonts: IN Inter, SG Space Grotesk, BO Bodoni Moda (+ BOi italic), FR Fraunces (+ FRi), BR Bricolage, JB mono, PO Poppins
export const F = (fam, w, s) => `${w} ${s}px ${fam}`;

export function rr(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function arch(c, x, y, w, h) { const r = w / 2; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); }
export function txt(c, s, x, y, font, color, align = 'left', ls = 0) {
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.letterSpacing = ls ? ls + 'px' : '0px'; c.fillText(s, x, y); c.letterSpacing = '0px';
}
export function tw(c, s, font, ls = 0) { c.font = font; c.letterSpacing = ls ? ls + 'px' : '0px'; const w = c.measureText(s).width; c.letterSpacing = '0px'; return w; }
// text rising out of a clip line: p 0→1
export function rise(c, s, x, y, font, color, p, align = 'left', ls = 0, size = 80) {
  if (p <= 0) return; c.save(); const w = tw(c, s, font, ls) + 20, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x - 10;
  c.beginPath(); c.rect(x0 - 10, y - size * 1.15, w + 20, size * 1.45); c.clip();
  txt(c, s, x, y + (1 - p) * size * 1.2, font, color, align, ls); c.restore();
}
// per-letter rise, staggered
export function riseLetters(c, s, x, y, font, color, t0, t, stg = .035, dur = .5, align = 'center', ls = 0, size = 80) {
  const tot = tw(c, s, font, ls); let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  for (let i = 0; i < s.length; i++) { const ch = s[i], cw = tw(c, ch, font, ls); const p = E(t, t0 + i * stg, dur, eo); rise(c, ch, cx, y, font, color, p, 'left', 0, size); cx += cw; }
}
// image drawn to cover a rect, with focus point and zoom
export function cover(c, im, x, y, w, h, o = {}) {
  if (!im) return; const fx = o.fx ?? .5, fy = o.fy ?? .5, z = o.z ?? 1;
  const iw = im.width, ih = im.height, s = Math.max(w / iw, h / ih) * z, dw = iw * s, dh = ih * s;
  const dx = x + (w - dw) * fx, dy = y + (h - dh) * fy;
  c.drawImage(im, dx, dy, dw, dh);
}
export function shadowed(c, fn, col = 'rgba(20,14,8,.22)', blur = 50, dy = 26) {
  c.save(); c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetY = dy; fn(); c.restore();
}
export function pill(c, x, y, w, h, fill, stroke) { rr(c, x, y, w, h, h / 2); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } }
export function icMenu(c, x, y, col, w = 34) { c.fillStyle = col; c.fillRect(x, y - 7, w, 3); c.fillRect(x, y + 5, w * .62, 3); }
export function icBag(c, x, y, col, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
  rr(c, -15, -10, 30, 28, 4); c.stroke(); c.beginPath(); c.arc(0, -10, 8, Math.PI, 0); c.stroke(); c.restore();
}
export function icSearch(c, x, y, col, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(-3, -3, 10, 0, 7); c.stroke(); c.beginPath(); c.moveTo(4, 4); c.lineTo(12, 12); c.stroke(); c.restore(); }
export function star(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fillStyle = col; c.fill(); }
export function check(c, x, y, s, col, p = 1, lw = 6) {
  if (p <= 0) return; c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
  const pts = [[-.42, .02], [-.12, .3], [.44, -.3]]; const L1 = Math.hypot(.3, .28), L2 = Math.hypot(.56, .6), tot = L1 + L2, d = p * tot;
  c.beginPath(); c.moveTo(x + pts[0][0] * s, y + pts[0][1] * s);
  if (d <= L1) { const k = d / L1; c.lineTo(x + lerp(pts[0][0], pts[1][0], k) * s, y + lerp(pts[0][1], pts[1][1], k) * s); }
  else { c.lineTo(x + pts[1][0] * s, y + pts[1][1] * s); const k = (d - L1) / L2; c.lineTo(x + lerp(pts[1][0], pts[2][0], k) * s, y + lerp(pts[1][1], pts[2][1], k) * s); }
  c.stroke(); c.restore();
}
// a touch: finger contact dot with a ring that expands
export function touch(c, x, y, t, t0, col = 'rgba(255,255,255,.9)') {
  const p = seg(t, t0 - .14, t0 + .5); if (p <= 0 || p >= 1) return;
  const press = seg(t, t0 - .14, t0), rel = seg(t, t0, t0 + .5);
  c.save(); c.globalAlpha = (1 - rel) * .95;
  c.beginPath(); c.arc(x, y, 30 - press * 6 + rel * 4, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  c.lineWidth = 3; c.strokeStyle = col; c.stroke();
  if (rel > 0) { c.globalAlpha = (1 - rel) * .8; c.beginPath(); c.arc(x, y, 30 + rel * 70, 0, 7); c.lineWidth = 2.5; c.stroke(); }
  c.restore();
}
