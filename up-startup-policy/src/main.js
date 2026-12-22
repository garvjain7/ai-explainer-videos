// UP Startup Policy 2026 · Elbow Grease. Swiss motion grid + extruded map/device. window.render(t) is pure.
import { C, clamp, mix, swiss, out, inout, ease, shade, camera, prism, path, rrect, circle, font, text, rise, rule, tag } from './engine.js';
import { CAPS } from './captions.js';

const W = 1080, H = 1920, DUR = 41.5;
const cv = document.getElementById('c'); const g = cv.getContext('2d');
const P = new URLSearchParams(location.search), SS = +(P.get('ssaa') || 1), NOSUB = P.get('nosub') === '1';
cv.width = W * SS; cv.height = H * SS;
const M = 72;
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const [WORD, MONO] = await Promise.all([img('./brand/eg-wordmark.png'), img('./brand/eg-monogram.png')]);
const face = new FontFace('Archivo', 'url(./fonts/Archivo.ttf)', { weight: '100 900', stretch: '62% 125%' });
await face.load(); document.fonts.add(face);

// ---------------- map ----------------
const MAP = window.MAP;
const bbox = rs => { const a = [1e9, 1e9, -1e9, -1e9]; for (const r of rs) for (const [x, y] of r) { a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); } return a; };
const UB = bbox([MAP.up[0]]), UC = [(UB[0] + UB[2]) / 2, (UB[1] + UB[3]) / 2];
const IB = bbox([MAP.india[0]]), IC = [(IB[0] + IB[2]) / 2, (IB[1] + IB[3]) / 2];
const geo = (lon, lat) => [(lon - 82) * Math.cos(22.5 * Math.PI / 180) * 111, (lat - 22.5) * 111];
const CITIES = [['LUCKNOW', 80.95, 26.85], ['NOIDA', 77.39, 28.54], ['KANPUR', 80.35, 26.45], ['AGRA', 78.01, 27.18], ['VARANASI', 82.97, 25.32], ['GORAKHPUR', 83.37, 26.76], ['PRAYAGRAJ', 81.85, 25.44], ['JHANSI', 78.57, 25.45], ['MEERUT', 77.71, 28.98], ['BAREILLY', 79.42, 28.37]].map(c => [c[0], ...geo(c[1], c[2])]);

function drawIndia(cam, lift, o = {}) {
  const th = 55;
  g.save(); g.globalAlpha = .13; g.fillStyle = C.ink;            // flat offset shadow, one tone
  for (const r of MAP.india) { path(g, r.map(p => { const q = cam.P(p[0], p[1], 0); return [q[0] + 22, q[1] + 30]; })); g.fill(); }
  g.restore();
  for (const r of MAP.india) prism(g, cam, r, 0, th, { top: o.land || C.white, side: '#A9A8A3', stroke: C.ink, lw: 2.2 });
  g.strokeStyle = 'rgba(14,27,71,.30)'; g.lineWidth = 1.2;
  for (const r of MAP.states) { path(g, r.map(p => cam.P(p[0], p[1], th))); g.stroke(); }
  if (lift > 0) {
    g.save(); g.globalAlpha = .22 * clamp(lift); g.fillStyle = C.ink;
    path(g, MAP.up[0].map(p => { const q = cam.P(p[0], p[1], th); return [q[0] + 10, q[1] + 16]; })); g.fill(); g.restore();
  }
  for (const r of MAP.up) prism(g, cam, r, th + 2, th + 6 + lift * 150, { top: C.sig, side: '#B88700', stroke: C.ink, lw: 3 });
  return th + 6 + lift * 150;
}

// ---------------- shared furniture ----------------
function gridLines(color, k = 1) {
  g.strokeStyle = color; g.lineWidth = 1;
  for (let i = 0; i <= 6; i++) { const x = M + i * (W - 2 * M) / 6; g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, H * k); g.stroke(); }
  for (let y = 192; y < H * k; y += 192) { g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); }
}
function header(label, right, dark = false, t = 9, t0 = 0) {
  const c = dark ? C.paper : C.ink, k = ease(t, t0, .4);
  rule(g, M, 196, W - 2 * M, k, c, 4);
  rise(g, label, M, 180, t, t0 + .05, { size: 27, weight: 700, color: c, spacing: 2 });
  rise(g, right, W - M, 180, t, t0 + .1, { size: 27, weight: 700, color: c, align: 'right', spacing: 2 });
}
function captions(t, dark) {
  if (NOSUB || t >= 36.95) return;
  const c = CAPS.find(c => t >= c[0] - .04 && t < c[1] + .06); if (!c) return;
  const words = c[2].split(' '), span = (c[1] - c[0]) * .82, tot = words.reduce((a, w) => a + w.length + 2, 0);
  font(g, 46, 700); g.letterSpacing = '0px';
  const lines = [[]]; let w = 0; const sp = g.measureText(' ').width;
  for (const word of words) { const ww = g.measureText(word).width; if (w + ww > 840 && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push([word, ww]); w += ww + sp; }
  const bw = Math.max(...lines.map(l => l.reduce((a, [, ww]) => a + ww + sp, -sp))), y0 = 1520 - (lines.length - 1) * 29;
  let n = 0, seen = 0; { let a2 = 0; for (const l of lines) { let x = 0; for (const [word, ww] of l) { if (t >= c[0] + span * a2 / tot - .06) seen = Math.max(seen, x + ww); a2 += word.length + 2; x += ww + sp; } } }
  const cw = Math.min(bw, Math.max(seen, 120)) + 52;
  g.fillStyle = 'rgba(14,27,71,.16)'; g.fillRect(M - 8, y0 - 46, cw, lines.length * 60 + 22);
  g.fillStyle = dark ? '#16205A' : C.white; g.fillRect(M - 20, y0 - 58, cw, lines.length * 60 + 22);
  g.fillStyle = C.sig; g.fillRect(M - 20, y0 - 58, 8, lines.length * 60 + 22);
  let acc = 0, y = y0;
  for (const l of lines) {
    let x = M + 6;
    for (const [word, ww] of l) {
      const at = c[0] + span * acc / tot; acc += word.length + 2;
      if (t >= at - .06) rise(g, word, x, y, t, at - .06, { size: 46, weight: 700, color: dark ? C.paper : C.ink, d: .16 });
      x += ww + sp;
    }
    y += 60;
  }
}
const bg = c => { g.fillStyle = c; g.fillRect(0, 0, W, H); };

// ---------------- S1 · the question: India → Uttar Pradesh (0 – 2.2) ----------------
function s1(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  const k = inout(clamp((t - .15) / 2.15));
  const cam = camera({ x: mix(IC[0], UC[0], k), y: mix(IC[1], UC[1], k), pitch: mix(.55, .72, k), yaw: mix(-.06, .08, k), s: mix(.305, .72, k), sy: mix(1080, 1040, k) });
  const zt = drawIndia(cam, out(clamp((t + .15) / 1.0)));
  CITIES.slice(0, 8).forEach(([n, x, y], i) => {
    const a = ease(t, .55 + i * .13, .3, out); if (a <= 0) return;
    const p = cam.P(x, y, zt), r2 = (i === 0 ? 34 : 24) * a, cy = p[1] - 46 * a;
    g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], cy); g.stroke();
    g.fillStyle = C.ink; g.beginPath(); g.arc(p[0], cy - r2, r2, 0, 7); g.fill();
    g.save(); g.translate(p[0], cy - r2); g.scale(r2 / 24, r2 / 24); g.strokeStyle = C.paper; g.fillStyle = C.paper; g.lineWidth = 3;
    if (i % 4 === 0) { g.strokeRect(-7, -12, 14, 24); g.fillRect(-3, 7, 6, 2); }
    else if (i % 4 === 1) { g.beginPath(); g.arc(0, -3, 7, 0, 7); g.stroke(); g.fillRect(-4, 6, 8, 6); }
    else if (i % 4 === 2) { g.fillRect(-11, 2, 6, 9); g.fillRect(-3, -4, 6, 15); g.fillRect(5, -11, 6, 22); }
    else { g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke(); for (let j = 0; j < 6; j++) { g.rotate(Math.PI / 3); g.fillRect(-2, -13, 4, 5); } }
    g.restore();
  });
  if (t > 1.2) { const p = cam.P(CITIES[0][1], CITIES[0][2], zt); tag(g, 'AAPKA STARTUP?', p[0] - 30, p[1] - 205, { size: 34, bg: C.ink, color: C.paper, align: 'center', k: ease(t, 1.2, .25) }); }
  g.fillStyle = C.paper; g.fillRect(0, 0, W, 560); g.fillStyle = 'rgba(14,27,71,.07)'; for (let i = 0; i <= 6; i++) g.fillRect(M + i * 156, 0, 1, 560);
  header('ELBOW GREASE', 'STARTUP FUNDING');
  text(g, 'UTTAR PRADESH', M, 318, { size: 112, weight: 900, max: W - 2 * M });
  rise(g, 'STARTUP?', M, 480, t, .28, { size: 190, weight: 900, max: W - 2 * M });
  rise(g, 'Aapka startup UP mein hai?', M, 548, t, .8, { size: 36, weight: 500 });
}

// ---------------- the product (S5, S6) ----------------
function device(cam, ex, t, z0 = 0, glow = 1) {
  const Z = i => z0 + i * ex;
  const lab = (i, s, x, y, side) => {
    if (ex < 90) return; const k = clamp((ex - 90) / 60), p = cam.P(x, y, Z(i) + 20), x1 = side < 0 ? M : W - M;
    g.globalAlpha = k; g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(x1 + side * -0, p[1]); g.stroke();
    g.fillStyle = C.ink; g.fillRect(p[0] - 6, p[1] - 6, 12, 12);
    text(g, s, x1, p[1] - 12, { size: 30, weight: 800, align: side < 0 ? 'left' : 'right' }); g.globalAlpha = 1;
  };
  // 0 base shell
  prism(g, cam, rrect(0, 0, 440, 320, 70), Z(0), Z(0) + 46, { top: '#24346E', side: C.ink, stroke: C.ink });
  prism(g, cam, rrect(0, 0, 396, 276, 52), Z(0) + 46, Z(0) + 50, { top: '#101C4C' });
  for (const [x, y] of [[-170, 110], [170, 110], [-170, -110], [170, -110]]) prism(g, cam, circle(x, y, 17, 14), Z(0) + 50, Z(0) + 66, { top: '#C9C7BF' });
  lab(0, 'ENCLOSURE', -220, -60, -1);
  // 1 battery
  prism(g, cam, rrect(-30, 0, 300, 200, 26), Z(1) + 30, Z(1) + 72, { top: '#C9C7BF', side: '#8D8B85', stroke: C.ink });
  prism(g, cam, rrect(-30, 0, 220, 130, 14), Z(1) + 72, Z(1) + 75, { top: C.sig });
  prism(g, cam, rrect(146, 0, 26, 76, 8), Z(1) + 40, Z(1) + 60, { top: C.ink });
  lab(1, 'POWER', 170, -40, 1);
  // 2 circuit board
  prism(g, cam, rrect(0, 0, 390, 270, 30), Z(2) + 60, Z(2) + 76, { top: '#1C7A68', side: '#0F4A3F', stroke: C.ink });
  const zt = Z(2) + 76;
  g.strokeStyle = C.sig; g.lineWidth = 3;
  for (const L of [[[-170, -90], [-90, -90], [-50, -40]], [[-170, -40], [-110, -40], [-60, 0]], [[60, 30], [120, 90], [170, 90]], [[60, -20], [170, -20]], [[0, 60], [0, 115], [-120, 115]], [[30, -60], [30, -110], [150, -110]]]) { path(g, L.map(p => cam.P(p[0], p[1], zt)), false); g.stroke(); }
  prism(g, cam, rrect(0, 0, 120, 120, 10), zt, zt + 22, { top: C.ink, side: '#060D26' });
  prism(g, cam, rrect(0, 0, 66, 66, 6), zt + 22, zt + 24, { top: C.sig });
  for (const [x, y, w, h] of [[-140, 60, 56, 34], [-140, 10, 34, 34], [130, 50, 46, 30], [135, -70, 60, 34], [-70, -100, 40, 24], [80, 100, 30, 30]]) prism(g, cam, rrect(x, y, w, h, 4), zt, zt + 14, { top: '#3A3F55', side: '#1B1E2C' });
  lab(2, 'ELECTRONICS', -190, 30, -1);
  // 3 sensor + camera module
  prism(g, cam, rrect(-95, 40, 150, 120, 24), Z(3) + 80, Z(3) + 112, { top: '#E4E2DA', side: '#9C9A93', stroke: C.ink });
  prism(g, cam, circle(-95, 40, 42), Z(3) + 112, Z(3) + 140, { top: C.ink, side: '#060D26' });
  prism(g, cam, circle(-95, 40, 20), Z(3) + 140, Z(3) + 144, { top: '#5A7BD8' });
  prism(g, cam, rrect(100, -40, 130, 100, 20), Z(3) + 80, Z(3) + 104, { top: C.sig, side: '#B88700', stroke: C.ink });
  lab(3, 'SENSORS', 165, -40, 1);
  // 4 screen + software
  prism(g, cam, rrect(0, 0, 440, 320, 70), Z(4) + 92, Z(4) + 118, { top: C.white, side: '#B9B7B0', stroke: C.ink });
  const zs = Z(4) + 119;
  prism(g, cam, rrect(0, 0, 372, 250, 36), Z(4) + 118, zs, { top: C.night });
  const quad = (x, y, w, h, col) => { path(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(p => cam.P(p[0], p[1], zs))); g.fillStyle = col; g.fill(); };
  if (glow > 0) {
    quad(-160, 78, 130 * glow, 18, C.paper); quad(-160, 50, 80 * glow, 12, C.mid);
    for (let i = 0; i < 9; i++) { const h = (26 + [20, 44, 32, 60, 52, 80, 70, 96, 112][i] * glow * (.94 + .06 * Math.sin(t * 5 + i))); quad(-160 + i * 37, -96, 24, h, i === 8 ? C.sig : '#44569E'); }
    quad(90, 66, 70, 34 * glow, C.sig);
  }
  lab(4, 'SOFTWARE', -220, 90, -1);
}

// ---------------- shared small drawings ----------------
const box2 = (x, y, w, h, fill, stroke = C.ink, lw = 3, off = 12) => { if (off) { g.fillStyle = 'rgba(14,27,71,.16)'; g.fillRect(x + off, y + off, w, h); } g.fillStyle = fill; g.fillRect(x, y, w, h); if (lw) { g.strokeStyle = stroke; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
const line = (pts, w = 5, col = C.ink) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const along = (p, k) => { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), tot = L.reduce((a, b) => a + b, 0); let d = clamp(k) * tot; const out = [p[0]]; for (let i = 0; i < L.length; i++) { if (d >= L[i]) { out.push(p[i + 1]); d -= L[i]; } else { const u = d / L[i]; out.push([mix(p[i][0], p[i + 1][0], u), mix(p[i][1], p[i + 1][1], u)]); break; } } return out; };
function phone(x, y, s, fill = 1) {            // app prototype: wireframe (fill 0) to finished screen (fill 1)
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(14,27,71,.16)'; g.beginPath(); g.roundRect(-108, -198, 240, 420, 34); g.fill();
  g.beginPath(); g.roundRect(-120, -210, 240, 420, 34); g.fillStyle = C.white; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6; g.setLineDash(fill < .5 ? [16, 10] : []); g.stroke(); g.setLineDash([]);
  const b = (x0, y0, w, h, col) => { if (fill >= .5) { g.fillStyle = col; g.fillRect(x0, y0, w, h); } else { g.strokeStyle = C.mid; g.lineWidth = 3; g.strokeRect(x0, y0, w, h); } };
  b(-96, -176, 192, 58, C.ink); b(-96, -100, 90, 90, C.sig); b(6, -100, 90, 90, '#41559F'); b(-96, 6, 192, 26, '#C9CBD6'); b(-96, 46, 150, 26, '#C9CBD6'); b(-96, 110, 192, 62, C.sig);
  g.restore();
}
function person(x, y, s, col) { if (s <= 0) return; dot(x, y - 20 * s, 13 * s, col); g.fillStyle = col; g.beginPath(); g.roundRect(x - 20 * s, y - 4 * s, 40 * s, 34 * s, [18 * s, 18 * s, 4 * s, 4 * s]); g.fill(); }
const mini = (x, y, s, ex = 0, t = 0) => device(camera({ pitch: .95, yaw: -.32, s, sx: x, sy: y, D: 3500 }), ex, t, 0, 1);

// ---------------- S2 · the barrier stops the growth (2.2 – 6.45) ----------------
function s2(t) {
  bg(C.sig); gridLines('rgba(14,27,71,.10)');
  header('THE ROADBLOCK', '01', false, t, 2.2);
  rise(g, 'BUSINESS', M, 450, t, 2.25, { size: 190, weight: 900, max: W - 2 * M });
  if (t < 6.0) { g.globalAlpha = .15 * ease(t, 2.4, .3); text(g, 'GROWTH', M, 640, { size: 228, weight: 900, max: W - 2 * M }); g.globalAlpha = 1; }
  rise(g, 'GROWTH', M, 640, t, 5.98, { size: 228, weight: 900, max: W - 2 * M });
  const A = [[M, 1395], [240, 1300], [370, 1325], [500, 1190], [590, 1095]], B = [[590, 1095], [690, 860], [790, 885], [950, 690]];
  const go = ease(t, 5.85, .55, out), k = ease(t, 2.3, 1.7, inout);
  // orders travelling up the path; after the block they queue and stall
  const path1 = along(A, k); line(path1, 18);
  if (go <= 0) for (let i = 0; i < 6; i++) { const u = t < 4.0 ? (t * .42 + i * .17) % 1 : mix((4.0 * .42 + i * .17) % 1, .97 - i * .075, ease(t, 4.0, .9, out)); if (u <= k) { const q = along(A, u).at(-1); dot(q[0], q[1], 17, C.paper); dot(q[0], q[1], 9, C.ink); } }
  const tip = path1.at(-1);
  if (go <= 0) { g.fillStyle = C.ink; g.fillRect(tip[0] - 19, tip[1] - 19, 38, 38); }
  if (t > 4.0 && t < 5.7) {                       // impact: the trajectory flattens against the underside
    const push = Math.abs(Math.sin((t - 4.0) * 9)) * Math.exp(-(t - 4.0) * 1.2);
    line([[590, 1095], [mix(590, 870, ease(t, 4.05, .9)), 1097 + push * 16]], 18);
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * .5; line([[590 + Math.cos(a) * 46, 1092 + Math.sin(a) * 20], [590 + Math.cos(a) * (80 + push * 26), 1092 + Math.sin(a) * (30 + push * 8)]], 8, C.paper); }
    tag(g, 'GROWTH RUK GAYI', 625, 1140, { size: 34, k: ease(t, 4.3, .25) });
  }
  if (go > 0) {
    line(along(B, go), 18); const e = along(B, go).at(-1); g.fillStyle = C.ink; g.beginPath(); g.moveTo(e[0] + 34, e[1] - 42); g.lineTo(e[0] + 22, e[1] + 26); g.lineTo(e[0] - 30, e[1] - 12); g.fill();
    for (let i = 0; i < 7; i++) { const u = (t * .55 + i * .14) % 1; if (u < go) { const q = along([...A, ...B.slice(1)], u).at(-1); dot(q[0], q[1], 17, C.paper); dot(q[0], q[1], 9, C.ink); } }
  }
  const inK = ease(t, 2.6, .4, out), cut = ease(t, 5.55, .14, x => x), fall = ease(t, 5.68, .55, x => x * x);
  if (inK > 0 && fall < 1) {
    const half = (x0, x1, dir) => {
      g.save(); const cx = (x0 + x1) / 2; g.translate(cx + dir * fall * 300, 930 + fall * 1050); g.rotate(dir * fall * .7);
      const w = x1 - x0; g.beginPath(); g.rect(-w / 2, -130, w + 30, 290); g.clip();
      g.fillStyle = '#060D26'; g.beginPath(); g.moveTo(-w / 2, 105); g.lineTo(w / 2, 105); g.lineTo(w / 2 + 26, 131); g.lineTo(-w / 2 + 26, 131); g.fill();
      g.fillStyle = C.ink; g.fillRect(-w / 2, -105, w, 210);
      text(g, 'FUNDING KI KAMI', 540 - cx, 30, { size: 96, weight: 900, color: C.paper, align: 'center', max: 880 }); g.restore();
    };
    g.save(); g.translate((1 - inK) * -1150, 0);
    if (t < 5.68) { half(40, 1040, 0); if (cut > 0) line([[660, 760], [mix(660, 520, cut), mix(760, 1100, cut)]], 9, C.paper); } else { half(40, 590, -1); half(590, 1040, 1); }
    g.restore();
  }
}

// ---------------- S3 · from the state to the policy document (6.45 – 11.3) ----------------
function s3(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('OFFICIAL STATE POLICY', '02', false, t, 6.55);
  const doc = ease(t, 8.55, .6);
  const up = ease(t, 6.6, .9, out);
  const cam = camera({ x: UC[0], y: UC[1], pitch: mix(.7, .35, doc), yaw: mix(-.5, .04, up), s: mix(1.45, mix(1.1, .42, doc), up), sx: mix(540, 790, doc), sy: mix(960, mix(1110, 620, doc), up) });
  if (doc > 0) box2(M, mix(1900, 430, doc), W - 2 * M, 950, C.white);
  for (const r of MAP.up) prism(g, cam, r, 0, mix(90, 20, doc), { top: C.sig, side: '#B88700', stroke: C.ink, lw: 3 });
  if (doc < .5) CITIES.slice(0, 6).forEach(([n, x, y], i) => { const k = ease(t, 7.2 + i * .18, .3, out); if (k <= 0 || t >= 8.55) return; const p = cam.P(x, y, 90), q = cam.P(x, y, 90 + 90 * k); line([p, q], 3); g.fillStyle = C.ink; g.fillRect(q[0] - 8, q[1] - 8, 16, 16); text(g, n, q[0] + 14, q[1] + 6, { size: 22, weight: 800 }); });
  if (t < 8.55) {
    rise(g, 'UTTAR PRADESH', M, 290, t, 6.62, { size: 56, weight: 800 });
    rise(g, 'STARTUP', M, 420, t, 6.85, { size: 150, weight: 900 });
    rise(g, 'POLICY 2026', M, 560, t, 7.25, { size: 150, weight: 900, max: W - 2 * M });
  } else {
    rise(g, 'UTTAR PRADESH', M, 310, t, 8.65, { size: 56, weight: 800 });
    rise(g, 'STARTUP POLICY 2026', M, 392, t, 8.72, { size: 72, weight: 900, max: W - 2 * M });
  }
  if (doc > .9) {
    text(g, 'ELIGIBLE STARTUPS', M + 48, 540, { size: 34, weight: 800, color: '#4A5273' });
    rule(g, M + 48, 566, 420, ease(t, 9.0, .3), C.ink, 5);
    [['UP mein incorporated', 9.3], ['DPIIT + StartinUP registered', 9.65], ['Incubator recommendation*', 10.0]].forEach(([s, t0], i) => {
      const y = 850 + i * 140, k = ease(t, t0, .25, out); if (k <= 0) return;
      rule(g, M + 48, y - 78, W - 2 * M - 96, k, C.grey, 3);
      g.fillStyle = C.sig; g.fillRect(M + 48, y - 40, 44 * k, 44);
      rise(g, s, M + 120, y, t, t0, { size: 50, weight: 800, max: 770 });
    });
    rise(g, '*Stage ke hisaab se · aur conditions apply', M + 48, 1310, t, 10.3, { size: 30, weight: 600, color: '#4A5273' });
  }
}

// ---------------- S4 · recurring support keeps the startup running (11.3 – 14.25) ----------------
function s4(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('SUSTENANCE ALLOWANCE', '03', false, t, 11.32);
  rise(g, 'HAR MAHINE', M, 300, t, 11.35, { size: 66, weight: 800 });
  rise(g, '₹20,000', M - 6, 530, t, 11.4, { size: 250, weight: 900, max: W - 2 * M });
  rise(g, 'Prototype stage tak · up to 2 years', M, 610, t, 11.8, { size: 40, weight: 700 });
  rise(g, 'Payment har quarter: 3 mahine ek saath', M, 668, t, 12.2, { size: 34, weight: 500, color: '#4A5273' });
  const at = i => [M + (i % 4) * 236, i < 4 ? 760 : 1040];
  const cur = clamp((t - 11.85) / .24, 0, 7);
  for (let i = 0; i < 8; i++) {
    const [x, y] = at(i), on = ease(t, 11.85 + i * .24, .2, out), inK = ease(t, 11.45 + i * .04, .3, out); if (inK <= 0) continue;
    const dy = (1 - inK) * 60;
    box2(x, y + dy, 214, 230, on > .5 ? C.sig : C.white);
    text(g, 'Q' + (i + 1), x + 22, y + 58 + dy, { size: 38, weight: 900 });
    for (let m = 0; m < 3; m++) { const mk = ease(t, 11.85 + i * .24 + m * .06, .16, out); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(x + 22 + m * 60, y + 86 + dy, 48, 48); if (mk > 0) { g.fillStyle = C.ink; g.fillRect(x + 22 + m * 60, y + 86 + dy + 48 * (1 - mk), 48, 48 * mk); } }
    if (on > 0) text(g, '₹60,000', x + 22, y + 196, { size: 40, weight: 900 });
  }
  if (t > 11.85) {                                 // the startup moves along its timeline, kept going by each payment
    const i = Math.floor(cur), u = inout(cur - i), a = at(i), b = at(Math.min(7, i + 1));
    mini(mix(a[0], b[0], u) + 107, mix(a[1], b[1], u) - 4 - Math.sin(Math.PI * u) * 26, .2);
  }
  rise(g, 'Startup chalta rahe, prototype banta rahe', 540, 1350, t, 13.0, { size: 38, weight: 800, align: 'center' });
}

// ---------------- S5 · concept to working prototype (14.25 – 16.75) ----------------
function moneyBar(y, a, b, la, lb) {
  const x = M, w = W - 2 * M, wa = w * a.frac;
  box2(x, y, w, 120, C.white);
  g.fillStyle = C.sig; g.fillRect(x, y, wa * a.k, 120); g.fillStyle = C.ink; g.fillRect(x + wa, y, (w - wa) * b.k, 120);
  g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(x, y, w, 120); line([[x + wa, y - 14], [x + wa, y + 134]], 6);
  if (a.k > .4) { text(g, la[0], x + 22, y + 64, { size: 56, weight: 900 }); text(g, la[1], x + 24, y + 102, { size: 26, weight: 700, max: wa - 40 }); }
  if (b.k > .4) { text(g, lb[0], x + wa + 18, y + 64, { size: 56, weight: 900, color: C.paper }); text(g, lb[1], x + wa + 20, y + 102, { size: 26, weight: 700, color: C.paper, max: w - wa - 36 }); }
}
function s5(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('PROTOTYPE GRANT', '04', false, t, 14.27);
  rise(g, 'UP TO', M, 285, t, 14.3, { size: 50, weight: 800 });
  rise(g, '₹10 LAKH', M - 4, 462, t, 14.35, { size: 210, weight: 900, max: W - 2 * M });
  const a = ease(t, 14.6, .5), b = ease(t, 16.0, .35);
  moneyBar(520, { frac: .7, k: a }, { k: b }, ['70%', 'ADVANCE: build shuru'], ['30%', 'REIMBURSEMENT']);
  const fill = ease(t, 15.45, .5, out);
  if (a > 0 && fill < 1) for (let i = 0; i < 8; i++) { const u = ((t - 14.6) * 1.3 + i / 8) % 1, x = i % 2 ? 300 : 780; g.fillStyle = C.sig; g.fillRect(mix(400, x, u) - 9, mix(650, 860, u) - 9, 18, 18); }
  tag(g, fill < .5 ? 'BLUEPRINT' : 'WORKING PROTOTYPE', 540, 700, { size: 36, align: 'center', bg: fill < .5 ? C.ink : C.sig, color: fill < .5 ? C.paper : C.ink, k: ease(t, 14.7, .3) });
  const up = ease(t, 14.3, .5, out);
  g.save(); g.translate(0, (1 - up) * 500);
  if (fill <= 0) {                                 // blueprint of the hardware
    g.setLineDash([14, 10]); g.strokeStyle = C.ink; g.lineWidth = 4;
    for (const [x, y, w, h, r] of [[95, 900, 430, 290, 46], [135, 935, 350, 220, 24]]) { g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); }
    g.setLineDash([]); for (let i = 0; i < 6; i++) line([[165 + i * 50, 1130], [165 + i * 50, 1130 - 40 - i * 18]], 14, '#C9CBD6');
    line([[95, 1225], [525, 1225]], 3); text(g, 'DESIGN v1', 310, 1270, { size: 28, weight: 700, align: 'center' });
  } else mini(310, 1105, .84 * mix(.9, 1, fill), mix(80, 0, ease(t, 15.45, .7, inout)), t);
  phone(810, 1030, .95, fill);
  text(g, 'Hardware', 310, 1330, { size: 34, weight: 800, align: 'center' }); text(g, 'Software*', 810, 1330, { size: 34, weight: 800, align: 'center' });
  g.restore();
  rise(g, '*Technically advanced apps · basic websites / simple apps nahi', 540, 1388, t, 15.6, { size: 26, weight: 600, align: 'center', color: '#4A5273' });
}

// ---------------- S6 · prototype to market, two tranches (16.75 – 20.4) ----------------
function s6(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('SEED CAPITAL ASSISTANCE', '05', false, t, 16.78);
  rise(g, 'UP TO', M, 285, t, 16.82, { size: 50, weight: 800 });
  rise(g, '₹15 LAKH', M - 4, 462, t, 16.86, { size: 210, weight: 900, max: W - 2 * M });
  const a = ease(t, 17.15, .45), b = ease(t, 19.1, .35);
  moneyBar(520, { frac: .5, k: a }, { k: b }, ['50%', 'ADVANCE'], ['50%', 'MILESTONE PAR']);
  if (b <= .4 && a > 0) text(g, 'Milestone ke baad', 772, 596, { size: 32, weight: 800, color: C.mid, align: 'center' });
  // milestone road: test → refine → launch
  const X = 130, Y = [800, 1030, 1270], P1 = ease(t, 17.4, .8, inout), P2 = ease(t, 18.25, .8, inout), P3 = ease(t, 19.15, .55, inout);
  line([[X, 720], [X, Y[2]]], 8, C.grey);
  const head = P3 > 0 ? mix(Y[1], Y[2], P3) : P2 > 0 ? mix(Y[0], Y[1], P2) : mix(720, Y[0], P1);
  line([[X, 720], [X, head]], 8);
  [['TESTING & TRIALS', 'Prototype ko test karo', 17.95], ['PRODUCT REFINE', 'Materials · tools', 18.75], ['MARKET LAUNCH', 'MVP + marketing', 19.6]].forEach(([s, sub, t0], i) => {
    const k = ease(t, t0, .3, out), y = Y[i];
    dot(X, y, 34, k > .5 ? C.ink : C.grey); if (k > .5) line([[X - 15, y], [X - 3, y + 13], [X + 17, y - 13]], 8, C.sig);
    rise(g, s, 200, y - 6, t, 17.0 + i * .12, { size: 46, weight: 900, color: k > .5 ? C.ink : C.mid });
    rise(g, sub, 200, y + 46, t, 17.1 + i * .12, { size: 32, weight: 500, color: '#4A5273' });
  });
  if (t > 19.1) tag(g, 'MILESTONE ✓  →  2nd TRANCHE', 200, 1118, { size: 30, bg: C.sig, color: C.ink, k: ease(t, 19.15, .25) });
  const launch = ease(t, 19.55, .5, out);
  mini(850, mix(810, mix(1040, 1240, P3), P2), .36, 0, t);
  if (launch > 0) for (let i = 0; i < 7; i++) { const an = Math.PI * (-.05 + i * .185); person(850 + Math.cos(an) * 180 * launch, 1270 + Math.sin(an) * 110 * launch, 1.05 * launch, C.ink); }
}

// ---------------- S7 · ₹50 lakh: an exceptional path with a fixed end (20.4 – 25.9) ----------------
function s7(t) {
  bg(C.night); gridLines('rgba(238,236,230,.07)');
  header('THE EXCEPTION', '06', true, t, 20.45);
  const st = ease(t, 20.55, .22, x => x);
  if (st > 0) { const s = mix(1.5, 1, out(st)); g.save(); g.translate(540, 370); g.scale(s, s); g.strokeStyle = C.sig; g.lineWidth = 9; g.strokeRect(-468, -92, 936, 184); text(g, 'SPECIAL CASES ONLY', 0, 30, { size: 90, weight: 900, color: C.sig, align: 'center', max: 870 }); g.restore(); }
  rise(g, 'UP TO', M, 560, t, 21.85, { size: 58, weight: 800, color: C.paper });
  rise(g, '₹50 LAKH', M - 4, 750, t, 21.95, { size: 224, weight: 900, color: C.sig, max: W - 2 * M });
  const x0 = 90, x1 = 990, x15 = x0 + (x1 - x0) * .3, y = 850, h = 120;
  const a = ease(t, 20.85, .5), b = ease(t, 22.3, .9, inout);
  if (a > 0) {
    g.fillStyle = '#41559F'; g.fillRect(x0, y, (x15 - x0) * a, h); g.fillStyle = '#243066'; g.fillRect(x0 + 16, y + h, (x15 - x0) * a, 18);
    line([[x15, y - 22], [x15, y + h + 40]], 6, C.paper);
    text(g, '₹15 LAKH', x0 + 20, y + 75, { size: 46, weight: 900, color: C.paper, max: x15 - x0 - 36 });
    text(g, 'Normal limit', x0, y + h + 70, { size: 30, weight: 700, color: C.paper });
  }
  if (b > 0) {                                     // the extra range: outlined, not filled, because it is only considered
    const w = (x1 - x15) * b;
    g.save(); g.beginPath(); g.rect(x15, y, w, h); g.clip(); for (let i = -4; i < 22; i++) { const x = x15 + i * 40 + (t * 18 % 40); line([[x, y + h], [x + 90, y]], 10, 'rgba(245,184,0,.45)'); } g.restore();
    g.strokeStyle = C.sig; g.lineWidth = 6; g.setLineDash([18, 12]); g.strokeRect(x15, y, w, h); g.setLineDash([]);
    if (b > .98) { line([[x1, y - 30], [x1, y + h + 40]], 10, C.sig); text(g, '₹50 LAKH · MAXIMUM', x1, y + h + 70, { size: 30, weight: 800, color: C.sig, align: 'right' }); }
  }
  rise(g, 'Seed capital: exceptional evaluation', M, 1105, t, 23.35, { size: 36, weight: 700, color: C.paper });
  [['Case-to-case review', 23.8], ['SRCE recommendation', 24.35], ['PIU approval', 24.95]].forEach(([s, t0], i) => {
    const yy = 1185 + i * 80, k = ease(t, t0, .3, out);
    if (i && k > 0) line([[104, yy - 66], [104, yy - 66 + 52 * k]], 6, C.sig);
    if (k > 0) dot(104, yy - 14, 24 * k, C.sig); if (k > .5) text(g, String(i + 1), 104, yy - 4, { size: 28, weight: 900, align: 'center' });
    rise(g, s, 154, yy, t, t0, { size: 42, weight: 800, color: C.paper });
  });
  if (t > 25.3) tag(g, 'GUARANTEE NAHI', 700, 1250, { size: 28, bg: C.paper, color: C.night, k: ease(t, 25.3, .25) });
}

// ---------------- S8 · consultancy: assess → plan → proposal (25.9 – 33.7) ----------------
function s8(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('ELBOW GREASE CONSULTANCY', '07', false, t, 25.93);
  const step = t < 29.05 ? 0 : t < 30.45 ? 1 : 2;
  ['ASSESSMENT', 'FUNDING PLAN', 'PROPOSAL'].forEach((s, i) => {
    const x = M + i * 320, on = step === i && t > 27.3, done = step > i;
    g.fillStyle = on ? C.sig : done ? C.ink : C.grey; g.fillRect(x, 232, 296 * ease(t, 26.0 + i * .08, .4), 14);
    rise(g, `${i + 1}. ${s}`, x, 292, t, 26.1 + i * .08, { size: 30, weight: 800, color: on || done ? C.ink : C.mid });
  });
  if (t < 27.3) {
    rise(g, 'ELBOW GREASE', M, 600, t, 26.0, { size: 130, weight: 900, t1: 27.15, max: W - 2 * M });
    rise(g, 'aapke startup ko samajhta hai', M, 690, t, 26.2, { size: 52, weight: 600, t1: 27.15 });
    const k = ease(t, 26.1, .6, out); g.drawImage(MONO, 180 + (1 - k) * 900, 800, 720, 480);
  } else if (t < 29.05) {
    const k = ease(t, 27.3, .35, out); g.save(); g.translate((1 - k) * 1100, 0);
    text(g, 'Aap kahan khade hain?', M, 420, { size: 68, weight: 900, max: W - 2 * M });
    box2(M, 480, W - 2 * M, 820, C.white);
    mini(230, 610, .3, 0, t);
    text(g, 'STARTUP PROFILE', 400, 590, { size: 40, weight: 900 }); text(g, 'Example review', 400, 640, { size: 30, weight: 600, color: C.mid });
    rule(g, M + 40, 700, W - 2 * M - 80, 1, C.ink, 4);
    [['UP incorporation', 'REVIEWED', C.ink, C.paper], ['DPIIT + StartinUP', 'REVIEWED', C.ink, C.paper], ['Business stage', 'REVIEWED', C.ink, C.paper], ['Incubator recommendation', 'GAP', C.sig, C.ink], ['Funding requirement', 'TO PLAN', C.sig, C.ink]].forEach(([s, st, bgc, fg], i) => {
      const y = 790 + i * 106, at = 27.6 + i * .24;
      const scan = ease(t, at, .12) - ease(t, at + .24, .12); if (scan > 0) { g.fillStyle = 'rgba(245,184,0,.3)'; g.fillRect(M + 8, y - 56, (W - 2 * M - 16) * scan, 88); }
      text(g, s, M + 40, y, { size: 38, weight: 700, max: 560 });
      tag(g, st, 740, y - 40, { size: 28, bg: bgc, color: fg, k: ease(t, at + .12, .18) });
      rule(g, M + 40, y + 34, W - 2 * M - 80, 1, C.grey, 2);
    });
    g.restore();
  } else if (t < 30.45) {
    const k = ease(t, 29.05, .35, out); g.save(); g.translate((1 - k) * 1100, 0);
    text(g, 'Har zaroorat ke liye sahi route', M, 420, { size: 62, weight: 900, max: W - 2 * M });
    [['Prototype tak chalna', 'Sustenance · ₹20,000 / month'], ['Prototype banana', 'Grant · up to ₹10 lakh'], ['Market mein utarna', 'Seed capital · up to ₹15 lakh']].forEach(([need, scheme], i) => {
      const y = 490 + i * 290, a = ease(t, 29.15 + i * .2, .3, out), b = ease(t, 29.4 + i * .2, .3, out);
      if (a <= 0) return;
      box2(M, y, 560 * a, 100, C.white); if (a > .9) text(g, need, M + 30, y + 64, { size: 42, weight: 800, max: 500 });
      if (b > 0) line([[150, y + 100], [150, y + 100 + 72 * b]], 7); if (b > .5) line([[147, y + 172], [210, y + 172]], 7);
      if (b > 0) { box2(210, y + 120, 798 * b, 104, C.sig); if (b > .9) text(g, scheme, 236, y + 187, { size: 40, weight: 900, max: 740 }); }
    });
    g.restore();
  } else {
    text(g, 'Sab kuch, ek proposal mein', M, 420, { size: 66, weight: 900, max: W - 2 * M });
    // the three results converge into one document
    const join = ease(t, 30.55, .75, inout), grow = ease(t, 31.3, .5);
    if (join < 1) ['Profile + gaps', 'Funding plan', 'Milestones'].forEach((s, i) => { const x = mix([80, 390, 700][i], 390, join), y = mix([560, 900, 560][i], [560, 780, 1000][i], join); box2(x, y, 300, 190, i === 1 ? C.sig : C.white); text(g, s, x + 150, y + 108, { size: 34, weight: 900, align: 'center', max: 270 }); });
    else {
      const h = mix(630, 830, grow), w = mix(320, 720, grow), x = 540 - w / 2, y = mix(560, 465, grow);
      box2(x, y, w, h, C.white, C.ink, 4, 22);
      g.fillStyle = C.ink; g.fillRect(x, y, w, 100 * grow); if (grow > .8) text(g, 'STARTUP PROPOSAL', x + 34, y + 66, { size: 44, weight: 900, color: C.paper });
      [['Problem & solution', 31.75], ['Eligibility profile', 31.95], ['Funding requirement', 32.15], ['Development milestones', 32.35], ['Market plan', 32.55]].forEach(([s, t0], i) => {
        const yy = y + 185 + i * 128, k2 = ease(t, t0, .25, out); if (k2 <= 0 || grow < 1) return;
        g.fillStyle = C.sig; g.fillRect(x + 34, yy - 34, 12, 74 * k2);
        rise(g, s, x + 70, yy, t, t0, { size: 40, weight: 800 });
        g.fillStyle = '#C9CBD6'; g.fillRect(x + 70, yy + 24, (w - 130) * k2, 12);
      });
    }
    if (t > 32.7) { const k3 = ease(t, 32.7, .35); g.fillStyle = C.ink; g.fillRect(0, 1318, W * k3, 92); rise(g, 'PROFESSIONAL CONSULTANCY', 540, 1385, t, 32.8, { size: 62, weight: 900, color: C.sig, align: 'center', max: 940 }); }
  }
}

// ---------------- S9 · the same startup, now a business (33.7 – 36.95) ----------------
function s9(t) {
  bg(C.sig); gridLines('rgba(14,27,71,.10)');
  header('UTTAR PRADESH', '08', false, t, 33.75);
  const k = ease(t, 33.7, 3.2, inout);
  const cam = camera({ x: UC[0], y: UC[1], pitch: .8, yaw: mix(.2, -.1, k), s: 1.32, sx: 540, sy: 1080 });
  for (const r of MAP.up) prism(g, cam, r, 0, 40, { top: '#F8D566', side: '#C99700', stroke: 'rgba(14,27,71,.5)', lw: 2 });
  rise(g, 'APNE BUSINESS KO', M, 340, t, 33.8, { size: 78, weight: 800 });
  rise(g, 'AGLA MAUKA', M, 505, t, 34.9, { size: 168, weight: 900, max: W - 2 * M });
  rise(g, 'DIJIYE.', M, 665, t, 35.9, { size: 168, weight: 900 });
  const R = [[190, 1290], [500, 1100], [820, 910]], p = ease(t, 34.1, 2.0, inout);
  line(along(R, p), 16);
  const lab = (s, i, t0) => { if (t > t0) tag(g, s, R[i][0], R[i][1] + 76, { size: 30, align: 'center', k: ease(t, t0, .25) }); };
  if (t > 33.95) {                                 // idea: a sketch
    g.setLineDash([12, 9]); g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.roundRect(100, 1230, 180, 120, 26); g.stroke(); g.beginPath(); g.roundRect(125, 1255, 130, 70, 12); g.stroke(); g.setLineDash([]); lab('IDEA', 0, 34.1);
  }
  if (p > .45) { mini(500, 1090, .38 * ease(t, 34.9, .4, out) + .001, 0, t); lab('PRODUCT', 1, 35.0); }
  if (p > .95) {
    const b = ease(t, 36.0, .4, out);
    mini(820, 900, .42 * b + .001, 0, t); phone(960, 800, .34 * b + .001, 1);
    for (let i = 0; i < 6; i++) person(700 + i * 62, 1085 + (i % 2) * 34, 1.15 * ease(t, 36.1 + i * .06, .25, out), C.ink);
    if (t > 36.15) tag(g, 'BUSINESS', 850, 1150, { size: 30, align: 'center', k: ease(t, 36.15, .25) });
  }
}

// ---------------- S10 · end card (36.95 – end) ----------------
function s10(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.06)');
  const a = ease(t, 36.98, .5, out);
  g.save(); g.beginPath(); g.rect(0, 190, W, 700); g.clip();
  g.drawImage(MONO, 290, 215 + (1 - a) * 260, 500, 333); g.drawImage(WORD, M, 545 + (1 - ease(t, 37.15, .5, out)) * 400, W - 2 * M, (W - 2 * M) / 3);
  g.restore();
  rule(g, M, 900, W - 2 * M, ease(t, 37.5, .4), C.ink, 4);
  rise(g, 'UP startup funding par professional consultancy', 540, 975, t, 37.7, { size: 38, weight: 700, align: 'center', max: W - 2 * M });
  const b = ease(t, 39.45, .35, out), pulse = 1 + .035 * Math.max(0, Math.sin((t - 40.5) * 9)) * (t > 40.5 ? Math.exp(-(t - 40.5) * 2.2) : 0);
  if (b > 0) {
    g.save(); g.translate(540, 1115); g.scale(pulse, pulse);
    g.fillStyle = C.ink; g.fillRect(-452 + 14, -92 + 16, 904 * b, 184); g.fillStyle = C.sig; g.fillRect(-452, -92, 904 * b, 184);
    g.beginPath(); g.rect(-452, -92, 904 * b, 184); g.clip();
    text(g, 'Comment “UP”', 0, 36, { size: 104, weight: 900, align: 'center', max: 840 }); g.restore();
  } else rise(g, 'CONNECT WITH US', 540, 1145, t, 38.0, { size: 74, weight: 900, align: 'center', t1: 39.35 });
  [['+91 72400 22271', 37.55], ['connect@elbowgrease.in', 37.7], ['www.elbowgrease.in', 37.85]].forEach(([s, t0], i) => rise(g, s, 540, 1300 + i * 64, t, t0, { size: 44, weight: 700, align: 'center' }));
  g.globalAlpha = ease(t, 38.9, .4);
  text(g, 'Private consultancy, not a government body. Incentives are subject to', 540, 1520, { size: 24, weight: 500, align: 'center', color: '#4A5273' });
  text(g, 'eligibility, evaluation and approval under the UP Startup Policy 2026.', 540, 1554, { size: 24, weight: 500, align: 'center', color: '#4A5273' });
  g.globalAlpha = 1;
}

// ---------------- cover (?cover=1): readable inside the 3:4 profile crop (y 240–1680) ----------------
function cover() {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  rule(g, M, 300, W - 2 * M, 1, C.ink, 5);
  text(g, 'ELIGIBLE STARTUPS · POLICY 2026', M, 284, { size: 30, weight: 800, spacing: 2 });
  text(g, 'UTTAR PRADESH', M, 430, { size: 112, weight: 900, max: W - 2 * M });
  text(g, 'STARTUP', M, 590, { size: 190, weight: 900, max: W - 2 * M });
  text(g, 'FUNDING?', M, 760, { size: 190, weight: 900, max: W - 2 * M });
  const cam = camera({ x: UC[0], y: UC[1], pitch: .68, yaw: .08, s: .98, sx: 540, sy: 1140 });
  for (const r of MAP.up) prism(g, cam, r, 0, 110, { top: C.sig, side: '#B88700', stroke: C.ink, lw: 3.5 });
  g.fillStyle = C.ink; g.fillRect(M, 1455, W - 2 * M, 150);
  text(g, 'Seed capital up to ₹15 lakh', 540, 1550, { size: 60, weight: 900, color: C.paper, align: 'center', max: 860 });
  g.drawImage(WORD, 350, 1606, 380, 127);
}

// ---------------- timeline + transitions ----------------
const SCENES = [[0, s1, false], [2.2, s2, false, 'iris'], [6.45, s3, false, 'wipeUp'], [11.28, s4, false, 'wipeLeft'], [14.22, s5, false, 'wipeUp'], [16.7, s6, false, 'wipeLeft'], [20.38, s7, true, 'cut'], [25.88, s8, false, 'wipeUp'], [33.68, s9, false, 'iris'], [36.93, s10, false, 'wipeUp']];
const TD = .34;
function frame(t) {
  let i = SCENES.length - 1; while (i > 0 && t < SCENES[i][0]) i--;
  const [t0, fn, dark, tr] = SCENES[i];
  g.setTransform(SS, 0, 0, SS, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
  const k = tr ? swiss(clamp((t - t0) / TD)) : 1;
  if (k < 1) {
    SCENES[i - 1][1](t);
    g.save(); g.beginPath();
    if (tr === 'iris') { const r = k * 1500; g.rect(540 - r, 1040 - r * 1.35, 2 * r, 2.7 * r); }
    else if (tr === 'wipeUp') g.rect(0, H * (1 - k), W, H * k);
    else if (tr === 'wipeLeft') g.rect(W * (1 - k), 0, W * k, H);
    else { g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 2.3 * k - H * .15); g.lineTo(0, H * 2.3 * k - H * .9); g.closePath(); }
    g.clip(); fn(t); g.restore();
    if (tr === 'wipeUp') { g.fillStyle = C.ink; g.fillRect(0, H * (1 - k) - 10, W, 10); }
    if (tr === 'wipeLeft') { g.fillStyle = C.ink; g.fillRect(W * (1 - k) - 10, 0, 10, H); }
    if (tr === 'cut') { g.strokeStyle = C.sig; g.lineWidth = 9; g.beginPath(); g.moveTo(0, H * 2.3 * k - H * .9); g.lineTo(W, H * 2.3 * k - H * .15); g.stroke(); }
  } else fn(t);
  captions(t, dark && k >= .6);
}

// ---------------- page contract ----------------
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
[2.2, 6.45, 11.28, 14.22, 16.7, 25.88, 33.68, 36.93].forEach(t => ev(t - .04, 'whoosh', { d: .45 }));
ev(.02, 'rise'); ev(.3, 'snap'); [.55, .81, 1.07, 1.33].forEach((t, i) => ev(t, 'ping', { i })); ev(2.6, 'slam'); ev(4.0, 'thunk'); ev(5.55, 'slice'); ev(5.72, 'fall'); ev(5.9, 'lift');
ev(6.62, 'snap'); ev(6.85, 'snap'); ev(7.25, 'snap'); ev(8.6, 'paper'); [9.3, 9.65, 10.0].forEach((t, i) => ev(t, 'check', { i }));
ev(11.42, 'stamp'); for (let q = 0; q < 8; q++) ev(11.85 + q * .24, 'coin', { i: q });
ev(14.62, 'snap'); ev(15.45, 'power'); ev(16.02, 'thunk');
ev(17.2, 'snap'); [17.95, 18.75, 19.6].forEach((t, i) => ev(t, 'check', { i: i + 2 })); ev(19.12, 'thunk'); ev(19.65, 'power');
ev(20.34, 'slice'); ev(20.58, 'stamp'); ev(21.95, 'thunk'); ev(22.3, 'lift'); ev(23.2, 'snap'); [23.8, 24.35, 24.95].forEach((t, i) => ev(t, 'tick', { i }));
ev(27.3, 'whoosh', { d: .35 }); [27.72, 27.96, 28.2, 28.44, 28.68].forEach((t, i) => ev(t, 'tick', { i })); ev(29.05, 'whoosh', { d: .35 }); [29.4, 29.6, 29.8].forEach((t, i) => ev(t, 'snap', { i }));
ev(30.45, 'whoosh', { d: .4 }); ev(31.3, 'paper'); [31.75, 31.95, 32.15, 32.35, 32.55].forEach(t => ev(t, 'paper')); ev(32.8, 'stamp');
ev(34.1, 'ping', { i: 1 }); ev(35.0, 'ping', { i: 3 }); ev(36.05, 'power'); ev(37.0, 'brand'); ev(39.47, 'thunk'); ev(40.5, 'brand');
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = t => frame(clamp(t, 0, DUR));
window.TEXTS = CAPS.map(c => c[2]);
if (P.get('cover') === '1') window.render = () => { g.setTransform(SS, 0, 0, SS, 0, 0); cover(); };
window.render(+(P.get('t') || 0)); window.READY = true;
