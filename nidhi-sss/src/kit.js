// Shared helpers: easing, text, shapes, palette. Everything is a pure function of time.
export const C = {
  navy: '#0E1B47', navy2: '#16285F', ink: '#0E1B47', ink2: '#5A6385', ink3: '#98A0BA', line: '#E3E6F0', surf: '#F4F6FB', white: '#FFFFFF',
  blue: '#2F5BEA', blueL: '#E6ECFD', green: '#14A06A', greenL: '#DDF4EA', red: '#E5484D', redL: '#FDE6E7', amber: '#F59E0B', amberL: '#FEF1D6',
  yellow: '#F5B800', yellowL: '#FFD95A', yellowD: '#E09F00',
};
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = x => x * x * (3 - 2 * x);
export const eo = x => 1 - Math.pow(1 - x, 3);
export const ei = x => x * x * x;
export const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const back = (x, s = 1.7) => { const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
export const bounce = (x, k = 6, z = 4) => 1 - Math.exp(-z * x) * Math.cos(k * x);      // damped spring 0→1 with overshoot
export const P = (t, a, d, e = eo) => e(clamp((t - a) / d));                           // eased progress of a move starting at a lasting d
export const hash = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const step = (arr, t, def) => { let v = def; for (const [a, x] of arr) { if (t >= a) v = x; else break; } return v; };   // step keyframes [[t, value], ...]

export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function fillRR(g, x, y, w, h, r, fill, stroke, lw = 2) { rr(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
export function txt(g, s, x, y, o = {}) {
  const { size = 32, weight = 500, color = C.ink, align = 'left', base = 'alphabetic', font = 'Inter', alpha = 1, ls = 0 } = o;
  g.save(); g.globalAlpha *= alpha; g.font = `${weight} ${size}px ${font}, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = base;
  if (ls) g.letterSpacing = ls + 'px';
  g.fillText(s, x, y); g.restore();
}
export const tw = (g, s, o = {}) => { g.save(); g.font = `${o.weight || 500} ${o.size || 32}px ${o.font || 'Inter'}, sans-serif`; if (o.ls) g.letterSpacing = o.ls + 'px'; const w = g.measureText(s).width; g.restore(); return w; };
export function wrap(g, s, maxW, o = {}) { const words = s.split(' '), lines = []; let cur = ''; for (const w of words) { const t = cur ? cur + ' ' + w : w; if (tw(g, t, o) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
export function line(g, x1, y1, x2, y2, col, lw = 2, dash) { g.save(); g.strokeStyle = col; g.lineWidth = lw; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); }
export function circ(g, x, y, r, fill, stroke, lw = 2) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
export function check(g, x, y, s, col, lw = 5, prog = 1) { g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); const p = [[x - s * .5, y], [x - s * .12, y + s * .4], [x + s * .55, y - s * .4]]; g.moveTo(p[0][0], p[0][1]); const a = Math.min(1, prog * 2), b = Math.max(0, prog * 2 - 1); g.lineTo(lerp(p[0][0], p[1][0], a), lerp(p[0][1], p[1][1], a)); if (b > 0) g.lineTo(lerp(p[1][0], p[2][0], b), lerp(p[1][1], p[2][1], b)); g.stroke(); g.restore(); }
export function lock(g, x, y, s, open, col = C.ink2, wob = 0) {   // padlock centred at x,y, size s
  g.save(); g.translate(x, y); g.rotate(wob); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * .13; g.lineCap = 'round';
  g.beginPath(); const sx = open ? s * .1 : 0; g.arc(sx, -s * .12, s * .26, Math.PI, 0); if (!open) { g.lineTo(s * .26, s * .06); g.moveTo(-s * .26, -s * .12); g.lineTo(-s * .26, s * .06); } else { g.moveTo(-s * .16, -s * .12); g.lineTo(-s * .16, -s * .02); } g.stroke();
  fillRR(g, -s * .38, s * .02, s * .76, s * .52, s * .1, col); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, s * .24, s * .07, 0, 7); g.fill(); g.restore();
}
export function shadow(g, blur, oy, col = 'rgba(4,10,40,.35)') { g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetY = oy; }
export const noShadow = g => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };
export function stripes(g, x, y, w, h, col, gap = 26, lw = 10, alpha = 1) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha *= alpha; g.strokeStyle = col; g.lineWidth = lw; for (let i = -h; i < w + h; i += gap) { g.beginPath(); g.moveTo(x + i, y + h); g.lineTo(x + i + h, y); g.stroke(); } g.restore(); }
