// Tiny flat-shaded extrusion engine + easing + type helpers. Everything is a pure function of time.
export const C = { paper: '#EEECE6', ink: '#0E1B47', sig: '#F5B800', grey: '#D6D3CA', mid: '#8B8F9E', white: '#FFFFFF', night: '#0A1233' };

export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, k) => a + (b - a) * k;
// the Swiss curve cubic-bezier(.7,0,.2,1)
function bez(x1, y1, x2, y2) {
  const f = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; f(m, x1, x2) < x ? lo = m : hi = m; } return f((lo + hi) / 2, y1, y2); };
}
export const swiss = bez(.7, 0, .2, 1), out = bez(.16, 1, .3, 1), inout = bez(.45, 0, .25, 1);
export const ease = (t, a, d, e = swiss) => e(clamp((t - a) / d));

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const shade = (c, k) => 'rgb(' + hex(c).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(',') + ')';

// camera: target (x,y,z), pitch from top-down, yaw, scale (px per unit), screen anchor (sx,sy), eye distance D
export function camera(o) {
  const c = Object.assign({ x: 0, y: 0, z: 0, pitch: .6, yaw: 0, s: 1, sx: 540, sy: 960, D: 6000 }, o);
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  c.rot = (x, y) => [(x - c.x) * cy - (y - c.y) * sy, (x - c.x) * sy + (y - c.y) * cy];
  c.P = (x, y, z = 0) => {
    const [X, Y] = c.rot(x, y), Z = z - c.z, up = Y * cp + Z * sp, depth = Y * sp - Z * cp, f = c.D / Math.max(c.D * .25, c.D + depth * c.s);
    return [c.sx + X * c.s * f, c.sy - up * c.s * f, depth];
  };
  return c;
}
const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export function path(g, pts, close = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (close) g.closePath(); }

// extruded plate from a ring of [x,y], between heights z0..z1
export function prism(g, cam, ring, z0, z1, o) {
  const ccw = area(ring) > 0 ? ring : ring.slice().reverse(), n = ccw.length, side = o.side || shade(o.top, -.28), quads = [];
  for (let i = 0; i < n; i++) {
    const a = ccw[i], b = ccw[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nr = [dy / L, -dx / L], ry = nr[0] * Math.sin(cam.yaw) + nr[1] * Math.cos(cam.yaw), rx = nr[0] * Math.cos(cam.yaw) - nr[1] * Math.sin(cam.yaw);
    if (ry >= 0) continue;                                   // faces away
    const p = [cam.P(a[0], a[1], z0), cam.P(b[0], b[1], z0), cam.P(b[0], b[1], z1), cam.P(a[0], a[1], z1)];
    quads.push({ p, d: (p[0][2] + p[1][2]) / 2, k: -.16 * Math.max(0, rx) + .08 * Math.max(0, -rx) });
  }
  quads.sort((a, b) => b.d - a.d);
  for (const q of quads) { path(g, q.p); g.fillStyle = shade2(side, q.k); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 1; g.stroke(); }
  const top = ccw.map(p => cam.P(p[0], p[1], z1));
  path(g, top); g.fillStyle = o.top; g.fill();
  if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw || 2; g.lineJoin = 'round'; g.stroke(); }
  return top;
}
function shade2(c, k) {
  if (c[0] === '#') return shade(c, k);
  const v = c.match(/\d+/g).map(Number);
  return 'rgb(' + v.map(x => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k)).join(',') + ')';
}
export function rrect(x, y, w, h, r, n = 5) {       // rounded rectangle ring centred on (x,y)
  const out = [], q = [[x + w / 2 - r, y + h / 2 - r, 0], [x - w / 2 + r, y + h / 2 - r, 1], [x - w / 2 + r, y - h / 2 + r, 2], [x + w / 2 - r, y - h / 2 + r, 3]];
  for (const [cx, cy, k] of q) for (let i = 0; i <= n; i++) { const a = (k + i / n) * Math.PI / 2; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return out;
}
export const circle = (x, y, r, n = 32) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 2 * Math.PI), y + r * Math.sin(i / n * 2 * Math.PI)]);

// ---------- type ----------
export function font(g, size, weight = 800, stretch = 'normal') { g.font = `${weight} ${size}px Archivo`; g.fontStretch = stretch; g.letterSpacing = size >= 90 ? `${-size * .022}px` : '0px'; }
export function text(g, s, x, y, o = {}) {
  font(g, o.size || 40, o.weight || 800, o.stretch);
  g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = o.color || C.ink;
  if (o.spacing !== undefined) g.letterSpacing = o.spacing + 'px';
  if (o.max) { const w = g.measureText(s).width; if (w > o.max) { font(g, (o.size || 40) * o.max / w, o.weight || 800, o.stretch); } }
  g.fillText(s, x, y);
  return g.measureText(s).width;
}
// clip-reveal: words rise out of a slot below the baseline; leave upward at t1
export function rise(g, s, x, y, t, t0, o = {}) {
  const size = o.size || 40, d = o.d || .34;
  if (t < t0) return;
  const k = ease(t, t0, d, out), k2 = o.t1 ? ease(t, o.t1, .22) : 0;
  if (k2 >= 1) return;
  g.save(); g.beginPath(); g.rect(-400, y - size * .98, 1900, size * 1.28); g.clip();
  text(g, s, x, y + (1 - k) * size * 1.25 - k2 * size * 1.3, o); g.restore();
}
export function rule(g, x, y, w, k, color = C.ink, h = 3) { if (k <= 0) return; g.fillStyle = color; g.fillRect(x, y, w * clamp(k), h); }
export function tag(g, s, x, y, o = {}) {          // solid label block with text; returns width
  const size = o.size || 30; font(g, size, o.weight || 800); g.letterSpacing = '1px';
  const w = g.measureText(s).width + size * 1.1, h = size * 1.75, k = o.k === undefined ? 1 : o.k;
  if (k <= 0) return w;
  const x0 = o.align === 'center' ? x - w / 2 : x;
  g.save(); g.beginPath(); g.rect(x0, y, w * k, h); g.clip();
  g.fillStyle = o.bg || C.ink; g.fillRect(x0, y, w, h);
  g.fillStyle = o.color || C.paper; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x0 + size * .55, y + h / 2 + 2);
  g.restore(); return w;
}
