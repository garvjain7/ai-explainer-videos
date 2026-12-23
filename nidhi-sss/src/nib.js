// Nib: an original mascot of big square pixels. One grid (PX world units), crisp edges, half-pixel stepped position.
import { C } from './kit.js';
export const PX = 11;
const COL = { o: '#0E1B47', y: '#F5B800', l: '#FFD95A', d: '#E09F00', w: '#FFFFFF', r: '#E5484D', b: '#2F5BEA', g: '#14A06A', c: '#4FC3F7', k: '#8A5A2B', s: '#9AA3B8', n: '#16285F', m: '#FF9AA2' };

const inBody = (c, r) => {
  if (r < 0 || r > 11 || c < 0 || c > 13) return false;
  if (r === 0 || r === 11) return c >= 2 && c <= 11;
  if (r === 1 || r === 10) return c >= 1 && c <= 12;
  return true;
};
const EYES = {
  neutral: (M, dx, dy) => { for (const c of [3, 9]) for (let r = 4; r <= 6; r++) { M(c + dx, r + dy, 'o'); M(c + 1 + dx, r + dy, 'o'); } },
  blink: (M, dx, dy) => { for (const c of [3, 9]) { M(c + dx, 5 + dy, 'o'); M(c + 1 + dx, 5 + dy, 'o'); } },
  wide: (M, dx, dy) => { for (const c of [3, 9]) { for (let r = 3; r <= 6; r++) { M(c + dx, r + dy, 'o'); M(c + 1 + dx, r + dy, 'o'); } M(c + dx, 4 + dy, 'w'); } },
  happy: (M) => { for (const c of [2, 9]) { M(c, 5, 'o'); M(c + 1, 4, 'o'); M(c + 2, 5, 'o'); } },
  shut: (M) => { for (const c of [3, 9]) { M(c, 5, 'o'); M(c + 1, 5, 'o'); } },
  worried: (M) => { EYES.neutral(M, 0, 1); M(3, 3, 'o'); M(4, 2, 'o'); M(9, 2, 'o'); M(10, 3, 'o'); },
};
const MOUTH = {
  flat: (M) => { M(6, 8, 'o'); M(7, 8, 'o'); },
  smile: (M) => { M(5, 8, 'o'); M(6, 9, 'o'); M(7, 9, 'o'); M(8, 8, 'o'); },
  open: (M) => { M(6, 8, 'o'); M(7, 8, 'o'); M(6, 9, 'o'); M(7, 9, 'o'); },
  wavy: (M) => { M(5, 9, 'o'); M(6, 8, 'o'); M(7, 9, 'o'); M(8, 8, 'o'); },
  none: () => { },
};

function build(p) {
  const cells = new Map(), M = (c, r, k) => cells.set(c + ',' + r, k);
  for (let r = 0; r <= 11; r++) for (let c = 0; c <= 13; c++) if (inBody(c, r)) M(c, r, r >= 9 ? 'd' : 'y');
  M(2, 1, 'l'); M(3, 1, 'l'); M(1, 2, 'l'); M(2, 2, 'l'); M(1, 3, 'l');
  for (let r = 0; r <= 11; r++) for (let c = 0; c <= 13; c++) if (inBody(c, r) && (!inBody(c - 1, r) || !inBody(c + 1, r) || !inBody(c, r - 1) || !inBody(c, r + 1))) M(c, r, 'o');
  // antenna
  const bob = p.bob || 0;
  M(6, -1, 'o'); M(6, -2 + bob, 'o'); const tip = p.tip || 'l'; M(6, -3 + bob, tip); M(7, -3 + bob, tip); M(5, -3 + bob, 'o'); M(8, -3 + bob, 'o'); M(6, -4 + bob, 'o'); M(7, -4 + bob, 'o');
  // arms (outer navy column + inner yellow column)
  const arm = (side, mode, ph) => {
    const o = side < 0 ? -2 : 15, i = side < 0 ? -1 : 14;
    if (mode === 'down') for (let r = 6; r <= 8; r++) { M(o, r, 'o'); M(i, r, 'y'); }
    else if (mode === 'up') for (let r = 2; r <= 6; r++) { M(o, r, 'o'); M(i, r, 'y'); }
    else if (mode === 'wave') { const sh = ph ? 0 : 1; for (let r = 3 + sh; r <= 6; r++) { M(o + (ph ? side : 0), r, 'o'); M(i, r, 'y'); } }
    else if (mode === 'out') for (let r = 5; r <= 6; r++) { M(o - side, r, 'o'); M(i - side, r, 'y'); M(i, r, 'y'); M(o, r, 'o'); }
    else if (mode === 'hold') for (let r = 3; r <= 7; r++) { M(o, r, 'o'); M(i, r, 'y'); }
  };
  arm(-1, p.armL || p.arms || 'down', p.ph); arm(1, p.armR || p.arms || 'down', p.ph);
  // legs
  const leg = p.leg || 'stand';
  const L = (c, rows) => { for (const r of rows) { M(c, r, 'o'); M(c + 1, r, 'o'); } };
  if (leg === 'stand') { L(3, [12, 13]); L(9, [12, 13]); }
  else if (leg === 'a') { L(3, [12, 13]); L(9, [12]); }
  else if (leg === 'b') { L(3, [12]); L(9, [12, 13]); }
  else if (leg === 'tuck') { L(3, [12]); L(9, [12]); }
  else if (leg === 'wide') { L(2, [12, 13]); L(10, [12, 13]); }
  // face
  const ey = p.eyes || 'neutral'; const dx = p.look === 'l' ? -1 : p.look === 'r' ? 1 : 0, dy = p.look === 'u' ? -1 : p.look === 'd' ? 1 : 0;
  (EYES[ey] || EYES.neutral)(M, dx, dy);
  (MOUTH[p.mouth || 'flat'])(p.tie ? (c, r, k) => M(c, r - 1, k) : M);
  if (p.tie) { M(5, 10, 'w'); M(8, 10, 'w'); M(6, 10, 'r'); M(7, 10, 'r'); M(6, 11, 'r'); M(7, 11, 'r'); }
  if (p.blush) { M(2, 7, 'm'); M(11, 7, 'm'); }
  return cells;
}

// draw Nib standing at (x,y) = bottom centre of the feet, world units. pose = {eyes, look, mouth, arms, leg, sx, sy, flip, bob, tie, tip, ph}
export function drawNib(g, x, y, pose = {}, alpha = 1) {
  const sx = pose.sx || 1, sy = pose.sy || 1, flip = pose.flip ? -1 : 1;
  x = Math.round(x / (PX / 2)) * (PX / 2); y = Math.round(y / (PX / 2)) * (PX / 2);
  const cells = build(pose);
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.scale(sx * flip, sy);
  for (const [k, v] of cells) { const [c, r] = k.split(',').map(Number); g.fillStyle = COL[v]; g.fillRect((c - 7) * PX, (r - 14) * PX, PX + .5, PX + .5); }
  g.restore();
}
export const NIB_H = 14 * PX;       // feet to top of body
export const NIB_TOP = 18 * PX;     // feet to top of antenna

// pixel glyphs for props: rows of palette chars, '.' is empty
export const GLYPH = {
  excl: ['rr', 'rr', 'rr', 'rr', '..', 'rr'],
  ques: ['.bbb.', 'b...b', '....b', '..bb.', '..b..', '.....', '..b..'],
  drop: ['.c.', '.c.', 'ccc', 'ccc', '.c.'],
  spark: ['..y..', '..y..', 'yywyy', '..y..', '..y..'],
  heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],
  seed: ['.k.', 'kkk', '.k.'],
  seed2: ['.g.', 'kgk', 'kkk'],
  bulb: ['.yyy.', 'yywyy', 'yyyyy', '.yyy.', '..s..', '..s..'],
  spanner: ['ss..ss', '.ss.ss', '..sss.', '..sss.', '.ss...', 'ss....'],
  star: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '..y..'],
};
export function glyph(g, name, x, y, k = 1, alpha = 1, colMap) {
  const rows = GLYPH[name]; g.save(); g.globalAlpha *= alpha;
  rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '.') return; g.fillStyle = (colMap && colMap[ch]) || COL[ch]; g.fillRect(Math.round(x + c * PX * k), Math.round(y + r * PX * k), PX * k + .5, PX * k + .5); }));
  g.restore();
}
export const glyphW = (name, k = 1) => GLYPH[name][0].length * PX * k;
export const glyphH = (name, k = 1) => GLYPH[name].length * PX * k;

// pixel burst / dust: deterministic particles
export function burst(g, x, y, age, n = 10, spread = 90, col = '#F5B800', size = 8, life = .5, seed = 1) {
  if (age < 0 || age > life) return; const k = age / life;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed, sp = spread * (0.6 + ((i * 37 + seed * 11) % 10) / 12);
    const px = x + Math.cos(a) * sp * (1 - Math.pow(1 - k, 2)), py = y + Math.sin(a) * sp * (1 - Math.pow(1 - k, 2)) + 60 * k * k;
    g.globalAlpha = 1 - k; g.fillStyle = Array.isArray(col) ? col[i % col.length] : col; const s = Math.max(2, size * (1 - k * .5)); g.fillRect(Math.round(px / 4) * 4, Math.round(py / 4) * 4, s, s);
  }
  g.globalAlpha = 1;
}
export function dust(g, x, y, age) {
  if (age < 0 || age > .45) return; const k = age / .45;
  for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { g.globalAlpha = .55 * (1 - k); g.fillStyle = '#C9CEDD'; const s = 12 - 4 * k - i * 3; g.fillRect(Math.round((x + d * (28 + 46 * k + i * 22)) / 4) * 4, Math.round((y - 8 - 22 * k * (i + 1)) / 4) * 4, s, s); }
  g.globalAlpha = 1;
}
