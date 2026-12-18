// Four fictional demo websites, each its own identity, drawn as Canvas functions of state.
// SHILA (architecture) · Ember & Rye (dining) · KOHRA (mountain retreat, responsive) · OSTRA (ceramics) · TPL (generic template, the "problem")
import { back, clamp, seg, lerp, E, eo, ez, eio, F, rr, txt, tw, rise, cover, pill, hash, mix } from './kit.js';

let IM = {};
export const setImages = o => { IM = o; };
export const FA = (w, s, st = 'extra-condensed') => `${st} ${w} ${s}px AR`;   // Archivo, width axis

export const PAL = {
  shila: { bg: '#E8E2D7', ink: '#1C1B19', acc: '#B4532A', soft: '#CFC6B6' },
  ember: { bg: '#2A0E0C', ink: '#F1E6D2', acc: '#E0642B', soft: '#4A1D18' },
  kohra: { bg: '#15231A', ink: '#DCE3DD', acc: '#C9D36A', soft: '#2A3B2F' },
  ostra: { bg: '#F2EFE8', ink: '#1E1F24', acc: '#2638C9', soft: '#A9BDB0' },
};

// ———— shared UI bits ————
export function cursor(c, x, y, s = 1, press = 0) {
  c.save(); c.translate(x, y); c.scale(s * (1 - press * .12), s * (1 - press * .12));
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 34); c.lineTo(8.5, 26.5); c.lineTo(14.5, 40); c.lineTo(20.5, 37.5); c.lineTo(14.5, 24.5); c.lineTo(25, 24.5); c.closePath();
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
  c.fillStyle = '#111'; c.fill(); c.shadowColor = 'transparent';
  c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function hair(c, x0, y0, x1, y1, col, lw = 1.5) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
function arrowNE(c, x, y, s, col, lw = 3) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + s); c.lineTo(x + s, y); c.moveTo(x + s * .25, y); c.lineTo(x + s, y); c.lineTo(x + s, y + s * .75); c.stroke(); c.restore(); }
function arrowR(c, x, y, s, col, lw = 3) { c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s, y); c.moveTo(x + s * .62, y - s * .36); c.lineTo(x + s, y); c.lineTo(x + s * .62, y + s * .36); c.stroke(); c.restore(); }
// clip-rise a multi-line block: lines rise out of their own line box, staggered
function riseLines(c, lines, x, y0, lh, font, col, p, stg = .12, align = 'left', size) {
  lines.forEach((s, i) => { const q = clamp((p - i * stg) / (1 - stg * (lines.length - 1) || 1)); rise(c, s, x, y0 + i * lh, font, col, eo(q), align, 0, size ?? lh); });
}

// ═══════════════ SHILA — architecture & interiors ═══════════════
// mobile page 1080 wide; st: { nav, head, sub, scroll, dim, cur:{x,y,a} }
export function shilaM(c, st = {}) {
  const P = PAL.shila, w = 1080, sc = st.scroll ?? 0;
  if (st.noHero) { c.clearRect(0, 0, w, 3200); c.fillStyle = P.bg; c.fillRect(0, 1920 - sc, w, 3200); } else { c.fillStyle = P.bg; c.fillRect(0, 0, w, 3200); }
  c.save(); c.translate(0, -sc);
  // hero photo, full bleed, with its own slow parallax
  c.save(); c.beginPath(); c.rect(0, 0, w, 1920); c.clip();
  if (!st.noHero) cover(c, IM.sh_corridor, 0, sc * .35, w, 1920, { fx: .42, fy: .5, z: st.z ?? 1.04 });
  const g = c.createLinearGradient(0, 900, 0, 1920); g.addColorStop(0, 'rgba(20,16,12,0)'); g.addColorStop(1, 'rgba(20,16,12,.62)'); c.fillStyle = g; c.fillRect(0, 0, w, 1920);
  const g2 = c.createLinearGradient(0, 0, 0, 320); g2.addColorStop(0, 'rgba(20,16,12,.38)'); g2.addColorStop(1, 'rgba(20,16,12,0)'); c.fillStyle = g2; c.fillRect(0, 0, w, 320);
  c.restore();
  const na = st.nav ?? 1;
  if (na > 0) {
    c.save(); c.globalAlpha = na;
    txt(c, 'SHILA', 64, 132, FA(800, 52, 'semi-condensed'), '#F4EFE6', 'left', 10);
    txt(c, 'MENU', 924, 128, F('DM', 500, 24), '#F4EFE6', 'right', 4);
    c.fillStyle = '#F4EFE6'; c.fillRect(950, 108, 66, 3); c.fillRect(972, 122, 44, 3);
    hair(c, 64, 176, 1016, 176, 'rgba(244,239,230,.35)');
    txt(c, 'ARCHITECTURE & INTERIORS', 64, 228, F('DM', 400, 22), 'rgba(244,239,230,.8)', 'left', 3);
    txt(c, 'PUNE — EST. 2009', 1016, 228, F('DM', 400, 22), 'rgba(244,239,230,.8)', 'right', 3);
    c.restore();
  }
  const hp = st.head ?? 1;
  if (hp > 0) riseLines(c, ['SPACES', 'THAT HOLD', 'LIGHT.'], 58, 880, 196, FA(800, 228), '#F4EFE6', hp, .16, 'left', 200);
  const sp = st.sub ?? 1;
  if (sp > 0) {
    c.save(); c.globalAlpha = sp;
    hair(c, 64, 1370, 64 + 952 * eo(sp), 1370, 'rgba(244,239,230,.5)');
    txt(c, '(01)  Selected work 2019—2026', 64, 1420, F('DM', 400, 24), '#F4EFE6', 'left', 1);
    c.beginPath(); c.arc(960, 1412, 34, 0, 7); c.fillStyle = P.acc; c.fill(); arrowNE(c, 948, 1400, 22, '#fff', 3);
    c.restore();
  }
  // below the fold: work index
  let y = 1990;
  txt(c, 'Selected work', 64, y + 90, FA(800, 120), P.ink);
  txt(c, '(14)', 1016, y + 60, F('DM', 400, 26), P.ink, 'right');
  [[IM.sh_facade, 'Casa Ambar', 'Alibaug — residence'], [IM.sh_slats, 'The Slate House', 'Nashik — retreat']].forEach(([im, n, m], i) => {
    const yy = y + 180 + i * 560; c.save(); c.beginPath(); c.rect(64, yy, 952, 420); c.clip(); cover(c, im, 64, yy, 952, 420, { fy: .45 }); c.restore();
    txt(c, `0${i + 1}`, 64, yy + 476, F('DM', 500, 24), P.acc); txt(c, n, 130, yy + 478, F('MA', 600, 34), P.ink); txt(c, m, 1016, yy + 478, F('DM', 400, 24), 'rgba(28,27,25,.6)', 'right');
  });
  c.restore();
  if (st.dim) { c.fillStyle = `rgba(10,8,6,${st.dim})`; c.fillRect(0, 0, w, 3200); }
}

// desktop page 1600×1000, drawn by layer for the exploded view: 'bg','img','type','nav','ui'
export function shilaD(c, layer, st = {}) {
  const P = PAL.shila, W = 1600, H = 1000;
  if (layer === 'bg' || layer === 'all') {
    c.fillStyle = P.bg; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = .5; c.strokeStyle = P.soft; c.lineWidth = 1; for (let i = 1; i < 12; i++) hair(c, i * W / 12, 0, i * W / 12, H, 'rgba(28,27,25,.07)'); c.restore();
    txt(c, '2026', 1560, 975, F('DM', 400, 18), 'rgba(28,27,25,.45)', 'right', 2);
  }
  if (layer === 'img' || layer === 'all') {
    c.save(); c.beginPath(); c.rect(700, 130, 840, 760); c.clip(); cover(c, IM.sh_corridor, 700, 130, 840, 760, { fx: .45 }); c.restore();
    c.save(); c.beginPath(); c.rect(520, 610, 250, 330); c.clip(); cover(c, IM.sh_slats, 520, 610, 250, 330); c.restore();
  }
  if (layer === 'type' || layer === 'all') {
    ['SPACES', 'THAT HOLD', 'LIGHT.'].forEach((s, i) => txt(c, s, 56, 330 + i * 150, FA(800, 176), P.ink));
    txt(c, 'Architecture & interiors shaped around', 60, 700, F('MA', 500, 22), 'rgba(28,27,25,.75)');
    txt(c, 'daylight, material and quiet.', 60, 732, F('MA', 500, 22), 'rgba(28,27,25,.75)');
    txt(c, '(01) CASA AMBAR — ALIBAUG', 60, 860, F('DM', 500, 16), P.acc, 'left', 2);
  }
  if (layer === 'nav' || layer === 'all') {
    txt(c, 'SHILA', 60, 72, FA(800, 38, 'semi-condensed'), P.ink, 'left', 8);
    ['Work', 'Studio', 'Journal', 'Contact'].forEach((s, i) => txt(c, s, 560 + i * 130, 70, F('MA', 600, 19), P.ink));
    pill(c, 1350, 40, 190, 46, P.acc); txt(c, 'Start a project', 1445, 70, F('MA', 600, 17), '#fff', 'center');
    hair(c, 60, 104, 1540, 104, 'rgba(28,27,25,.2)');
  }
  if (layer === 'ui' || layer === 'all') {
    const r = st.rot ?? 0; c.save(); c.translate(1500, 820); c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fillStyle = P.ink; c.fill();
    c.font = F('DM', 500, 14); c.fillStyle = '#F4EFE6'; c.textAlign = 'center'; const s = 'VIEW PROJECT • VIEW PROJECT • ';
    for (let i = 0; i < s.length; i++) { c.save(); c.rotate(r + i * Math.PI * 2 / s.length); c.fillText(s[i], 0, -56); c.restore(); }
    arrowNE(c, -12, -12, 24, '#F4EFE6', 3); c.restore();
    if (st.cur) cursor(c, st.cur.x, st.cur.y, 1.3);
  }
}

// SHILA desktop, every part animating on its own clock (t = seconds); used by the 'immersive layouts' beat
export function shilaBuild(c, t) {
  const P = PAL.shila, k = (a, d = .45, f = eo) => f(clamp((t - a) / d));
  shilaD(c, 'bg');
  // nav items drop in one by one
  txt(c, 'SHILA', 60, 72, FA(800, 38, 'semi-condensed'), P.ink, 'left', 8);
  ['Work', 'Studio', 'Journal', 'Contact'].forEach((s, i) => { const q = k(.05 + i * .06, .35); c.save(); c.globalAlpha = q; txt(c, s, 560 + i * 130, 70 - (1 - q) * 18, F('MA', 600, 19), P.ink); c.restore(); });
  const bq = k(.3, .4); c.save(); c.translate(1445, 63); c.scale(.6 + .4 * back(bq), .6 + .4 * back(bq)); c.globalAlpha = bq; pill(c, -95, -23, 190, 46, P.acc); txt(c, 'Start a project', 0, 7, F('MA', 600, 17), '#fff', 'center'); c.restore();
  hair(c, 60, 104, 60 + 1480 * k(0, .7), 104, 'rgba(28,27,25,.2)');
  // hero image: mask wipes up while the photo settles from 1.18×
  const iq = k(.0, .75, ez); c.save(); c.beginPath(); c.rect(700, 130 + 760 * (1 - iq), 840, 760 * iq); c.clip(); cover(c, IM.sh_corridor, 700, 130, 840, 760, { fx: .45, z: 1.18 - .18 * eo(clamp(t / 1.2)) }); c.restore();
  const sq = k(.35, .55, ez); c.save(); c.beginPath(); c.rect(520, 610, 250 * sq, 330); c.clip(); cover(c, IM.sh_slats, 520, 610, 250, 330); c.restore();
  // headline lines rise through their own masks, staggered
  ['SPACES', 'THAT HOLD', 'LIGHT.'].forEach((s, i) => { const q = k(.12 + i * .1, .5); c.save(); c.beginPath(); c.rect(40, 330 + i * 150 - 150, 900, 170); c.clip(); txt(c, s, 56, 330 + i * 150 + (1 - q) * 160, FA(800, 176), P.ink); c.restore(); });
  const pq = k(.55, .4); c.save(); c.globalAlpha = pq; txt(c, 'Architecture & interiors shaped around', 60, 700, F('MA', 500, 22), 'rgba(28,27,25,.75)'); txt(c, 'daylight, material and quiet.', 60, 732, F('MA', 500, 22), 'rgba(28,27,25,.75)'); c.restore();
  // project counter ticks over
  const n = Math.min(14, Math.floor(k(.4, .7) * 14) + 1); txt(c, `(${String(n).padStart(2, '0')}) CASA AMBAR — ALIBAUG`, 60, 860, F('DM', 500, 16), P.acc, 'left', 2);
  // rotating badge pops in, cursor finds it
  const uq = k(.6, .45); if (uq > 0) { c.save(); c.translate(1500, 820); c.scale(back(uq), back(uq)); c.translate(-1500, -820); shilaD(c, 'ui', { rot: t * 1.4 }); c.restore(); }
  const cq = k(.7, .5); if (cq > 0) cursor(c, lerp(1300, 1470, cq), lerp(600, 790, cq), 1.3);
}

// services list with hover image reveal (any w×h), st: { hover (float index), cur:{x,y}, p (reveal) }
export function shilaServices(c, w, h, st = {}) {
  const P = PAL.shila; c.fillStyle = P.bg; c.fillRect(0, 0, w, h);
  const p = st.p ?? 1;
  txt(c, '(03)  SERVICES', 60, 110, F('DM', 500, 24), P.acc, 'left', 3);
  txt(c, 'What we make', w - 60, 110, F('MA', 500, 24), 'rgba(28,27,25,.6)', 'right');
  const rows = ['Architecture', 'Interiors', 'Landscape', 'Restoration'], ims = [IM.sh_facade, IM.sh_corridor, IM.sh_slats, IM.sh_facade];
  const rh = (h - 170) / rows.length;
  rows.forEach((s, i) => {
    const y = 160 + i * rh, q = eo(clamp(p * 1.6 - i * .2)), hv = clamp(1 - Math.abs((st.hover ?? -9) - i));
    hair(c, 60, y, 60 + (w - 120) * q, y, 'rgba(28,27,25,.25)');
    c.save(); c.globalAlpha = q;
    txt(c, `0${i + 1}`, 60, y + rh * .62, F('DM', 500, 22), mix('#8A8174', P.acc, hv));
    { let fs = Math.min(rh * .78, 150); const mw = w - 330; c.font = FA(800, fs); const m = c.measureText('ARCHITECTURE').width; if (m > mw) fs *= mw / m; txt(c, s.toUpperCase(), 150 + hv * 24, y + rh * .74, FA(800, fs), mix(P.ink, P.acc, hv)); }
    arrowNE(c, w - 100 - hv * 8, y + rh * .3, 34, mix('#8A8174', P.acc, hv), 3);
    c.restore();
  });
  // floating hover image follows the cursor
  const hv = st.hover ?? -9, k = clamp(1 - Math.abs(hv - Math.round(hv)) * 0), idx = Math.round(hv);
  if (st.cur && idx >= 0 && idx < 4 && (st.img ?? 0) > 0) {
    const a = st.img, iw = 300 * (.8 + .2 * a), ih = 380 * (.8 + .2 * a), x = st.cur.x + 40, y = st.cur.y - ih * .5;
    c.save(); c.globalAlpha = a; c.beginPath(); c.rect(x, y + ih * (1 - eo(a)), iw, ih * eo(a)); c.clip(); cover(c, ims[idx], x, y, iw, ih); c.restore();
  }
  if (st.cur) cursor(c, st.cur.x, st.cur.y, 1.25);
}

// ═══════════════ EMBER & RYE — dining room ═══════════════
// mobile page 1080 wide; st: { scroll, b (build 0..1 per element: nav,h1,h2,sub,img,btn), sweep, press, tab, cur }
export function emberM(c, st = {}) {
  const P = PAL.ember, w = 1080, sc = st.scroll ?? 0, b = st.b ?? {};
  const B = k => b[k] ?? 1;
  c.fillStyle = P.bg; c.fillRect(0, 0, w, 4000);
  c.save(); c.translate(0, -sc);
  // subtle warm glow
  const gl = c.createRadialGradient(780, 300, 50, 780, 300, 900); gl.addColorStop(0, 'rgba(224,100,43,.16)'); gl.addColorStop(1, 'rgba(224,100,43,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, 1400);
  if (B('nav') > 0) { c.save(); c.globalAlpha = B('nav');
    txt(c, 'Ember & Rye', 64, 136, F('ISi', 400, 60), P.ink);
    pill(c, 780, 90, 236, 66, null, P.acc); txt(c, 'Reserve', 898, 134, F('MA', 600, 26), P.ink, 'center');
    c.restore(); }
  if (B('h1') > 0) rise(c, 'Slow fire,', 58, 410, F('ISi', 400, 196), P.ink, eo(B('h1')), 'left', -2, 190);
  if (B('h2') > 0) rise(c, 'honest bread.', 58, 600, F('ISi', 400, 196), P.ink, eo(B('h2')), 'left', -2, 190);
  if (B('sub') > 0) { c.save(); c.globalAlpha = B('sub');
    txt(c, 'A wood-fired dining room. Dinner from 7 pm,', 64, 690, F('MA', 500, 30), 'rgba(241,230,210,.72)');
    txt(c, 'bread from the oven at 6.', 64, 734, F('MA', 500, 30), 'rgba(241,230,210,.72)');
    c.restore(); }
  if (B('img') > 0) {
    const q = eo(B('img')), x = 64, y = 800, iw = 952, ih = 920;
    c.save(); c.beginPath(); const top = y + ih * (1 - q); c.moveTo(x, y + ih); c.lineTo(x, Math.max(top, y + iw / 2));
    if (top <= y) c.arc(x + iw / 2, y + iw / 2, iw / 2, Math.PI, 0); else c.lineTo(x + iw, Math.max(top, y + iw / 2));
    c.lineTo(x + iw, y + ih); c.closePath(); c.clip();
    cover(c, IM.er_plates, x, y, iw, ih, { fy: .62, z: 1.08 - .06 * q });
    const sw = st.sweep ?? -1; if (sw > -1 && sw < 2) { const sx = x + iw * (sw * 1.6 - .3); const g = c.createLinearGradient(sx - 220, 0, sx + 220, 0); g.addColorStop(0, 'rgba(255,220,180,0)'); g.addColorStop(.5, 'rgba(255,220,180,.32)'); g.addColorStop(1, 'rgba(255,220,180,0)'); c.fillStyle = g; c.fillRect(x, y, iw, ih); }
    c.restore();
    c.save(); c.globalAlpha = q; txt(c, 'No. 04 — Smoked beetroot, curd, rye crumb', 64, 1770, F('DM', 400, 22), 'rgba(241,230,210,.6)', 'left', 1); c.restore();
  }
  if (B('btn') > 0) { c.save(); c.globalAlpha = B('btn'); const pr = st.press ?? 0, bx = 64, by = 1812, bw = 470 - pr * 10, bh = 96 - pr * 4;
    pill(c, bx + pr * 5, by + pr * 2, bw, bh, P.acc); txt(c, 'Explore the menu', bx + 52, by + 60, F('MA', 700, 30), '#2A0E0C'); arrowR(c, bx + bw - 92, by + bh / 2, 40, '#2A0E0C', 3.5); c.restore(); }
  // menu section
  let y = 2150;
  txt(c, 'The menu', 64, y + 130, F('IS', 400, 150), P.ink);
  const tabs = ['Starters', 'Mains', 'Desserts'], tb = st.tab ?? 0; let tx = 64; const tws = tabs.map(s => tw(c, s, F('MA', 600, 32)));
  const xs = []; tabs.forEach((s, i) => { xs.push(tx); txt(c, s, tx, y + 240, F('MA', 600, 32), mix('#8C6A5E', P.ink, clamp(1 - Math.abs(tb - i)))); tx += tws[i] + 64; });
  const i0 = Math.floor(tb), f = tb - i0, ux = lerp(xs[i0], xs[Math.min(2, i0 + 1)], f), uw = lerp(tws[i0], tws[Math.min(2, i0 + 1)], f);
  hair(c, 64, y + 272, 1016, y + 272, 'rgba(241,230,210,.18)'); c.fillStyle = P.acc; c.fillRect(ux, y + 268, uw, 5);
  const MENU = [[['Rye sourdough, cultured butter', '240'], ['Smoked beetroot, curd', '420'], ['Charred leeks, walnut', '380']],
    [['Ember-roast chicken, jus', '890'], ['Coal-baked aubergine', '640'], ['Lamb shoulder, flatbread', '1,150']],
    [['Burnt honey custard', '360'], ['Rye & chocolate tart', '390'], ['Poached pear, cream', '340']]];
  for (let k = 0; k < 3; k++) {
    const a = clamp(1 - Math.abs(tb - k) * 1.6); if (a <= 0) continue; const dx = (k - tb) * 70;
    c.save(); c.globalAlpha = a;
    MENU[k].forEach(([n, pr], j) => { const yy = y + 370 + j * 120; txt(c, n, 64 + dx, yy, F('IS', 400, 50), P.ink); txt(c, '₹' + pr, 1016 + dx, yy, F('MA', 600, 30), P.acc, 'right');
      c.setLineDash([2, 10]); hair(c, 64 + dx, yy + 34, 1016 + dx, yy + 34, 'rgba(241,230,210,.25)', 2); c.setLineDash([]); });
    c.restore();
  }
  c.save(); c.beginPath(); c.rect(64, y + 760, 952, 640); c.clip(); cover(c, IM.er_bowl, 64, y + 760, 952, 640); c.restore();
  c.restore();
  if (st.cur) cursor(c, st.cur.x, st.cur.y, 1.5, st.cur.press ?? 0);
}

// type specimen texture for the macro shot (2400×1200): headline + kerning/baseline marks (marks: 0..1)
export function emberType(c, st = {}) {
  const P = PAL.ember, W = 2400, H = 1200; c.fillStyle = P.bg; c.fillRect(0, 0, W, H);
  const gl = c.createRadialGradient(1500, 500, 50, 1500, 500, 1400); gl.addColorStop(0, 'rgba(224,100,43,.14)'); gl.addColorStop(1, 'rgba(224,100,43,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
  const m = st.marks ?? 1, f = F('ISi', 400, 380);
  txt(c, 'Slow fire,', 120, 520, f, P.ink, 'left', -6);
  txt(c, 'honest bread.', 120, 900, f, P.ink, 'left', -6);
  if (m > 0) {
    c.save(); c.globalAlpha = m;
    [520, 900].forEach(by => { hair(c, 80, by, 80 + 2240 * eo(m), by, P.acc, 2); hair(c, 80, by - 175, 80 + 2240 * eo(m), by - 175, 'rgba(224,100,43,.45)', 1.5); });
    // kerning markers between pairs
    c.font = f; c.letterSpacing = '-6px'; const s = 'honest bread.'; let x = 120;
    for (let i = 0; i < s.length - 1; i++) { x += c.measureText(s[i]).width - 6; if (' .'.includes(s[i + 1]) || ' '.includes(s[i])) continue; if (i % 2) continue;
      const a = clamp(m * 3 - i * .12); c.globalAlpha = a; hair(c, x, 930, x, 1000, P.acc, 2); txt(c, `${-(4 + (i * 7) % 11)}`, x, 1040, F('DM', 500, 26), P.acc, 'center'); c.globalAlpha = m; }
    c.letterSpacing = '0px';
    txt(c, 'Instrument Serif Italic — 380 / 0.92 — tracking −6', 120, 160, F('DM', 500, 30), 'rgba(241,230,210,.6)', 'left', 1);
    c.restore();
  }
}

// ═══════════════ KOHRA — mountain retreat ═══════════════
// full-frame mobile hero 1080×1920, st: { open (mask expand 0..1), mist (time), nav, head, cur }
export function kohraHero(c, st = {}) {
  const P = PAL.kohra, w = 1080, h = 1920, op = st.open ?? 1, tm = st.t ?? 0;
  c.fillStyle = P.bg; c.fillRect(0, 0, w, h);
  // text window onto the valley: the O grows until the image is full bleed
  const f = F('SY', 800, 300), word = 'KOHRA';
  c.font = f; const ww = c.measureText(word).width, sx = 1000 / ww, ox = (w - ww * sx) / 2, base = 1060;
  const oc = c.measureText('K').width; const ow = c.measureText('O').width; const ocx = ox + (oc + ow * .075) * sx, ocy = base - 108 * sx;
  const S = 1 + Math.pow(op, 2.4) * 60;
  const off = st._off ?? (st._off = document.createElement('canvas')); off.width = w; off.height = h; const o = off.getContext('2d');
  if (op < .999) o.filter = `brightness(${1.55 - .55 * op}) saturate(1.15)`; cover(o, IM.ko_valley, 0, 0, w, h, { fy: .55, z: 1.18 - .12 * op }); o.filter = 'none';
  // mist parallax
  for (let i = 0; i < 4; i++) { const yy = 700 + i * 260 + Math.sin(tm * .6 + i) * 30, xx = ((tm * (30 + i * 14) + i * 400) % 1600) - 300;
    const g = o.createRadialGradient(xx, yy, 10, xx, yy, 520); g.addColorStop(0, `rgba(236,240,236,${.28 - i * .04})`); g.addColorStop(1, 'rgba(236,240,236,0)'); o.fillStyle = g; o.fillRect(0, 0, w, h); }
  const sh = o.createLinearGradient(0, 1000, 0, h); sh.addColorStop(0, 'rgba(10,20,14,0)'); sh.addColorStop(1, 'rgba(10,20,14,.6)'); o.fillStyle = sh; o.fillRect(0, 0, w, h);
  if (op < .999) {
    o.globalCompositeOperation = 'destination-in';
    o.save(); o.translate(ocx, ocy); o.scale(S, S); o.translate(-ocx, -ocy); o.translate(ox, base); o.scale(sx, sx);
    o.font = f; o.fillStyle = '#000'; o.fillText(word, 0, 0); o.restore(); o.globalCompositeOperation = 'source-over';
  }
  c.drawImage(off, 0, 0);
  const na = st.nav ?? 1; if (na > 0) { c.save(); c.globalAlpha = na;
    txt(c, 'KOHRA', 64, 134, F('SY', 800, 44), P.ink, 'left', 4);
    pill(c, 720, 84, 296, 72, P.acc); txt(c, 'Book a stay', 868, 131, F('MA', 700, 28), P.bg, 'center');
    c.restore(); }
  const hp = st.head ?? 0; if (hp > 0) {
    riseLines(c, ['Above the', 'clouds.'], 60, 1160, 118, F('SY', 800, 104), P.ink, hp, .18, 'left', 130);
    c.save(); c.globalAlpha = eo(clamp(hp * 2 - 1)); txt(c, 'A twelve-room retreat at 2,200 m.', 64, 1340, F('MA', 500, 32), 'rgba(220,227,221,.85)'); c.restore();
  }
  if (op < 1) { c.save(); c.globalAlpha = 1 - op; txt(c, 'MOUNTAIN RETREAT — EST. 2024', 540, 1180, F('DM', 500, 24), 'rgba(220,227,221,.7)', 'center', 5); c.restore(); }
}

// responsive page: k = 0 desktop (1600×1000) … 1 mobile (600×1300). Draws into the top-left vw×vh.
export const kohraSize = k => [lerp(1600, 600, k), lerp(1000, 1300, k)];
export function kohraR(c, k, st = {}) {
  const P = PAL.kohra, [vw, vh] = kohraSize(k), sc = st.scroll ?? 0;
  c.save(); c.beginPath(); c.rect(0, 0, vw, vh); c.clip();
  c.fillStyle = P.bg; c.fillRect(0, 0, vw, vh);
  c.translate(0, -sc);
  const L = (a, b) => lerp(a, b, k);
  // image
  const ix = L(600, 0), iy = 0, iw = L(1000, 600), ih = L(1000, 620);
  c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip(); cover(c, IM.ko_valley, ix, iy, iw, ih, { fy: .5 });
  const g = c.createRadialGradient(ix + iw * .5, iy + ih * .4, 10, ix + iw * .5, iy + ih * .4, iw); g.addColorStop(0, 'rgba(236,240,236,.18)'); g.addColorStop(1, 'rgba(236,240,236,0)'); c.fillStyle = g; c.fillRect(ix, iy, iw, ih); c.restore();
  // logo + nav
  txt(c, 'KOHRA', L(60, 36), L(76, 70), F('SY', 800, L(36, 30)), P.ink, 'left', 3);
  c.save(); c.globalAlpha = clamp(1 - k * 2.5); ['Stays', 'Valley', 'Journal'].forEach((s, i) => txt(c, s, 60 + i * 120, 150, F('MA', 600, 19), 'rgba(220,227,221,.8)')); c.restore();
  c.save(); c.globalAlpha = clamp(k * 2.5 - 1.2); c.fillStyle = P.ink; c.fillRect(vw - 76, 52, 40, 3); c.fillRect(vw - 64, 66, 28, 3); c.restore();
  // headline
  const hs = L(104, 70), hx = L(60, 36), hy = L(420, 740);
  txt(c, 'Above the', hx, hy, F('SY', 800, hs), P.ink, 'left', -1); txt(c, 'clouds.', hx, hy + hs * 1.02, F('SY', 800, hs), P.ink, 'left', -1);
  const py = L(600, 900), ps = L(20, 22);
  txt(c, 'A twelve-room retreat at 2,200 m,', hx, py, F('MA', 500, ps), 'rgba(220,227,221,.75)');
  txt(c, 'wrapped in valley mist.', hx, py + ps * 1.5, F('MA', 500, ps), 'rgba(220,227,221,.75)');
  const bx = L(60, 36), by = L(700, 1000), bw = L(220, 528), bh = L(62, 74);
  pill(c, bx, by, bw, bh, P.acc); txt(c, 'Book a stay', bx + bw / 2, by + bh / 2 + 9, F('MA', 700, L(20, 24)), P.bg, 'center');
  // second image strip (mobile only, below)
  c.save(); c.globalAlpha = clamp(k * 2 - 1); c.beginPath(); c.rect(36, 1120, 528, 340); c.clip(); cover(c, IM.ko_ranges, 36, 1120, 528, 340); c.restore();
  c.save(); c.globalAlpha = clamp(1 - k * 2); txt(c, '(01)  12 rooms   (02)  2,200 m   (03)  Munsiyari', 60, 920, F('DM', 500, 16), P.acc, 'left', 1); c.restore();
  c.restore();
}

// ═══════════════ OSTRA — ceramics studio ═══════════════
// desktop page 1600×1000; st: { mag:{dx,dy,h}, menu (0..1), hoverItem, head, cur, noBottle }
export function ostraD(c, st = {}) {
  const P = PAL.ostra, W = 1600, H = 1000;
  c.fillStyle = P.bg; c.fillRect(0, 0, W, H);
  txt(c, 'Ostra', 60, 78, F('IS', 400, 52), P.acc);
  ['Objects', 'Studio', 'Journal'].forEach((s, i) => txt(c, s, 640 + i * 120, 72, F('MA', 600, 19), P.ink));
  txt(c, 'Visit', 1340, 72, F('MA', 600, 19), P.ink);
  // magnetic menu pill
  const m = st.mag ?? { dx: 0, dy: 0, h: 0 };
  c.save(); c.translate(1490 + m.dx, 64 + m.dy); pill(c, -60, -28, 120, 56, mix(P.ink, P.acc, m.h)); txt(c, 'Menu', 0, 8, F('MA', 600, 19), '#fff', 'center'); c.restore();
  // hero
  const hp = st.head ?? 1;
  riseLines(c, ['Shaped by', 'hand, fired by'], 60, 330, 132, F('IS', 400, 138), P.ink, hp, .14, 'left', 132);
  rise(c, 'patience.', 60, 594, F('ISi', 400, 138), P.acc, eo(clamp(hp * 1.3 - .3)), 'left', 0, 132);
  c.save(); c.globalAlpha = clamp(hp * 2 - 1);
  txt(c, 'Small-batch stoneware, thrown and glazed', 64, 680, F('MA', 500, 22), 'rgba(30,31,36,.7)');
  txt(c, 'in our studio. Each piece is one of one.', 64, 714, F('MA', 500, 22), 'rgba(30,31,36,.7)');
  pill(c, 64, 772, 260, 64, P.ink); txt(c, 'Shop the collection', 194, 812, F('MA', 600, 19), '#fff', 'center');
  c.restore();
  // product stage: celadon disc, the 3D bottle sits in front of it
  c.beginPath(); c.arc(1150, 540, 330, 0, 7); c.fillStyle = P.soft; c.fill();
  txt(c, 'No. 07 — Celadon bottle', 1150, 940, F('DM', 500, 18), P.ink, 'center', 1); txt(c, '₹4,800', 1150, 968, F('DM', 500, 18), P.acc, 'center', 1);
  if (st.bottleImg) { c.save(); c.beginPath(); c.arc(1150, 540, 330, 0, 7); c.clip(); cover(c, IM.os_pair, 820, 210, 660, 660, { fy: .55 }); c.restore(); }
  // full-screen menu overlay
  const mp = st.menu ?? 0;
  if (mp > 0) {
    const yy = -H + H * eo(mp); c.save(); c.beginPath(); c.rect(0, 0, W, H * eo(mp)); c.clip();
    c.fillStyle = P.acc; c.fillRect(0, 0, W, H);
    txt(c, 'Ostra', 60, 78, F('IS', 400, 52), P.bg); txt(c, 'Close', 1490, 72, F('MA', 600, 19), P.bg, 'center');
    const items = ['Objects', 'Studio', 'Journal', 'Visit'], hv = st.hoverItem ?? -9;
    items.forEach((s, i) => { const q = eo(clamp(mp * 1.8 - .5 - i * .12)), hl = clamp(1 - Math.abs(hv - i));
      rise(c, s, 60 + hl * 30, 330 + i * 170, F(hl > .5 ? 'ISi' : 'IS', 400, 168), mix('#C9CEF5', '#FFFFFF', hl), q, 'left', 0, 170);
      c.save(); c.globalAlpha = q * .7; txt(c, `0${i + 1}`, 1000, 290 + i * 170, F('DM', 500, 20), P.bg); c.restore(); });
    const ia = clamp((st.img ?? 0)); if (ia > 0) { c.save(); c.globalAlpha = ia; const r = 230 * eo(ia); c.beginPath(); c.arc(1300, 560, r, 0, 7); c.clip(); cover(c, IM.os_flask, 1070, 330, 460, 460, { fy: .7 }); c.restore(); }
    c.restore();
  }
  if (st.cur) cursor(c, st.cur.x, st.cur.y, 1.25, st.cur.press ?? 0);
}

// product page block (w×h, portrait-ish): st: { p (reveal), sw (swatch float), add (press) }
export function ostraProduct(c, w, h, st = {}) {
  const P = PAL.ostra; c.fillStyle = P.bg; c.fillRect(0, 0, w, h); const p = st.p ?? 1;
  const iw = w * .52; c.save(); c.beginPath(); c.rect(0, 0, iw, h * eo(p)); c.clip(); cover(c, IM.os_pair, 0, 0, iw, h, { fy: .55 }); c.restore();
  const x = iw + 50; c.save(); c.globalAlpha = eo(p);
  txt(c, 'OBJECTS / BOTTLES', x, 120, F('DM', 500, 20), P.acc, 'left', 2);
  txt(c, 'Twin', x, 240, F('IS', 400, 120), P.ink); txt(c, 'bottles', x, 350, F('ISi', 400, 120), P.ink);
  txt(c, '₹7,400 — set of two', x, 420, F('MA', 600, 26), P.ink);
  txt(c, 'Glaze', x, 500, F('DM', 500, 20), 'rgba(30,31,36,.6)', 'left', 1);
  const cols = ['#A9BDB0', '#D9D3C7', '#3C4B8F', '#7C5A44'], sw = st.sw ?? 0;
  cols.forEach((cc, i) => { c.beginPath(); c.arc(x + 28 + i * 74, 550, 24, 0, 7); c.fillStyle = cc; c.fill(); const s = clamp(1 - Math.abs(sw - i)); if (s > 0) { c.beginPath(); c.arc(x + 28 + i * 74, 550, 32, 0, 7); c.strokeStyle = `rgba(30,31,36,${s})`; c.lineWidth = 2.5; c.stroke(); } });
  const ad = st.add ?? 0; pill(c, x, 620 + ad * 3, w - x - 50, 84 - ad * 4, ad > .5 ? P.acc : P.ink); txt(c, ad > .5 ? 'Request sent  ✓' : 'Enquire about this piece', x + (w - x - 50) / 2, 674, F('MA', 700, 26), '#fff', 'center');
  c.restore();
}

// ═══════════════ TEMPLATE — the generic site ═══════════════
export function tplD(c, st = {}) {
  const W = 1600, H = 1000; c.fillStyle = '#F4F5F7'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, 90); c.fillStyle = '#D5D8DD'; c.fillRect(60, 25, 140, 40); txt(c, 'LOGO', 130, 53, F('IN', 700, 20), '#8A9099', 'center');
  ['Home', 'About Us', 'Services', 'Gallery', 'Contact'].forEach((s, i) => txt(c, s, 820 + i * 140, 54, '400 18px Arial', '#555'));
  c.fillStyle = '#C9CDD3'; c.fillRect(0, 90, W, 430);
  // placeholder image icon
  c.save(); c.translate(1180, 300); c.strokeStyle = '#AEB3BA'; c.lineWidth = 6; c.strokeRect(-110, -80, 220, 160); c.beginPath(); c.moveTo(-100, 70); c.lineTo(-30, -10); c.lineTo(20, 40); c.lineTo(50, 10); c.lineTo(100, 70); c.stroke(); c.beginPath(); c.arc(50, -35, 18, 0, 7); c.stroke(); c.restore();
  txt(c, 'Welcome to Our Website', 120, 270, 'bold 56px Arial', '#333');
  txt(c, 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.', 120, 330, '400 22px Arial', '#555');
  txt(c, 'Sed do eiusmod tempor incididunt ut labore.', 120, 362, '400 22px Arial', '#555');
  rr(c, 120, 400, 180, 54, 4); c.fillStyle = '#0D6EFD'; c.fill(); txt(c, 'Learn More', 210, 434, '400 20px Arial', '#fff', 'center');
  txt(c, 'Our Services', 800, 610, 'bold 36px Arial', '#333', 'center');
  [0, 1, 2].forEach(i => { const x = 120 + i * 470 + (i === 1 ? 14 : 0), y = 660 + (i === 2 ? 9 : 0);
    c.fillStyle = '#fff'; c.fillRect(x, y, 420, 300); c.fillStyle = '#DDE0E4'; c.fillRect(x + 20, y + 20, 380, 150);
    c.save(); c.translate(x + 210, y + 95); c.strokeStyle = '#B9BEC5'; c.lineWidth = 4; c.strokeRect(-40, -30, 80, 60); c.restore();
    txt(c, `Service ${i + 1}`, x + 20, y + 215, 'bold 24px Arial', '#333'); txt(c, 'Lorem ipsum dolor sit amet.', x + 20, y + 252, '400 18px Arial', '#777'); });
}
// pinned callout points on the template (page px) for the "quality" beat
export const TPL_MARKS = [[130, 52, 'placeholder logo'], [1180, 300, 'stock layout'], [604, 660, 'off-grid']];

// OSTRA portrait page 1080×1920 (the 3D bottle stands in the disc); st: { head, bottleImg, mag, menu }
export function ostraM(c, st = {}) {
  const P = PAL.ostra, w = 1080;
  c.fillStyle = P.bg; c.fillRect(0, 0, w, 1920);
  txt(c, 'Ostra', 64, 136, F('IS', 400, 66), P.acc);
  txt(c, 'Visit', 760, 128, F('MA', 600, 26), P.ink, 'right');
  pill(c, 840, 84, 176, 70, P.ink); txt(c, 'Menu', 928, 129, F('MA', 600, 26), '#fff', 'center');
  const hp = st.head ?? 1;
  riseLines(c, ['Shaped by', 'hand, fired by'], 60, 380, 150, F('IS', 400, 158), P.ink, hp, .14, 'left', 150);
  rise(c, 'patience.', 60, 680, F('ISi', 400, 158), P.acc, eo(clamp(hp * 1.3 - .3)), 'left', 0, 150);
  c.save(); c.globalAlpha = clamp(hp * 2 - 1);
  txt(c, 'Small-batch stoneware, thrown and glazed', 64, 770, F('MA', 500, 30), 'rgba(30,31,36,.7)');
  txt(c, 'in our studio. Each piece is one of one.', 64, 814, F('MA', 500, 30), 'rgba(30,31,36,.7)');
  c.restore();
  c.beginPath(); c.arc(540, 1230, 360, 0, 7); c.fillStyle = P.soft; c.fill();
  if (st.bottleImg) { c.save(); c.beginPath(); c.arc(540, 1230, 360, 0, 7); c.clip(); cover(c, IM.os_pair, 180, 870, 720, 720, { fy: .55 }); c.restore(); }
  txt(c, 'No. 07 — Celadon bottle', 64, 1700, F('DM', 500, 26), P.ink, 'left', 1); txt(c, '₹4,800', 1016, 1700, F('DM', 500, 26), P.acc, 'right', 1);
  hair(c, 64, 1730, 1016, 1730, 'rgba(30,31,36,.2)');
}
