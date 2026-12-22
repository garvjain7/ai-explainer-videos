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
  drawIndia(cam, out(clamp((t + .15) / 1.0)));
  g.fillStyle = C.paper; g.fillRect(0, 0, W, 560); g.fillStyle = 'rgba(14,27,71,.07)'; for (let i = 0; i <= 6; i++) g.fillRect(M + i * 156, 0, 1, 560);
  header('ELBOW GREASE', 'STARTUP FUNDING');
  text(g, 'UTTAR PRADESH', M, 318, { size: 112, weight: 900, max: W - 2 * M });
  rise(g, 'STARTUP?', M, 480, t, .28, { size: 190, weight: 900, max: W - 2 * M });
  rise(g, 'Aapka startup UP mein hai?', M, 548, t, .8, { size: 36, weight: 500 });
}

// ---------------- S2 · funding gap vs growth (2.2 – 6.45) ----------------
function s2(t) {
  bg(C.sig); gridLines('rgba(14,27,71,.10)');
  header('THE ROADBLOCK', '01', false, t, 2.2);
  const go = ease(t, 5.95, .5);
  // growth line: stalls at the wall, breaks through after the cut
  const pts = [[M, 1300], [240, 1235], [380, 1255], [520, 1170]], after = [[520, 1170], [660, 1090], [760, 1110], [1000, 820]];
  const draw = (p, k, w) => {
    if (k <= 0) return; const seg = p.length - 1; g.strokeStyle = C.ink; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(...p[0]);
    let end = p[0]; for (let i = 0; i < seg; i++) { const kk = clamp(k * seg - i); if (kk <= 0) break; end = [mix(p[i][0], p[i + 1][0], kk), mix(p[i][1], p[i + 1][1], kk)]; g.lineTo(...end); } g.stroke();
    if (!(p === pts && go > 0)) g.fillStyle = C.ink, g.fillRect(end[0] - 17, end[1] - 17, 34, 34);
  };
  draw(pts, ease(t, 2.3, 2.6, inout), 16);
  if (go > 0) { draw(pts, 1, 16); draw(after, ease(t, 6.0, .42, out), 16); }
  rise(g, 'BUSINESS', M, 450, t, 2.25, { size: 190, weight: 900, max: W - 2 * M });
  const gs = mix(1, 1.0, go);
  rise(g, 'GROWTH', M, 640, t, 4.45, { size: 228 * gs, weight: 900, max: W - 2 * M });
  if (t < 4.75) { g.globalAlpha = .14 * ease(t, 2.4, .3); text(g, 'GROWTH', M, 640, { size: 228, weight: 900, max: W - 2 * M }); g.globalAlpha = 1; }
  // the wall: an extruded bar that slams in on "funding", cut on "mat"
  const inK = ease(t, 2.5, .36, out), cut = ease(t, 5.62, .14, x => x), fall = ease(t, 5.76, .55, x => x * x);
  if (inK > 0) {
    const half = (x0, x1, dir) => {
      g.save(); const cx = (x0 + x1) / 2; g.translate(cx + dir * fall * 260, 930 + fall * 900); g.rotate(dir * fall * .7);
      const w = x1 - x0; g.beginPath(); g.rect(-w / 2, -140, w + 30, 320); g.clip();
      g.fillStyle = '#060D26'; g.beginPath(); g.moveTo(-w / 2, 110); g.lineTo(w / 2, 110); g.lineTo(w / 2 + 26, 136); g.lineTo(-w / 2 + 26, 136); g.fill();
      g.fillStyle = C.ink; g.fillRect(-w / 2, -110, w, 220);
      text(g, 'FUNDING KI KAMI', 540 - cx, 26, { size: 96, weight: 900, color: C.paper, align: 'center', max: 880 });
      g.restore();
    };
    g.save(); g.translate((1 - inK) * -1150, 0);
    if (t < 5.76) { half(40, 1040, 0); if (cut > 0) { g.strokeStyle = C.paper; g.lineWidth = 7; g.beginPath(); g.moveTo(610, 760); g.lineTo(mix(610, 470, cut), mix(760, 1100, cut)); g.stroke(); } }
    else { half(40, 540, -1); half(540, 1040, 1); }
    g.restore();
  }
}

// ---------------- S3 · the policy + who is eligible (6.45 – 11.4) ----------------
function s3(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('OFFICIAL STATE POLICY', '02', false, t, 6.55);
  const up = ease(t, 6.6, .9, out), move = ease(t, 9.0, .6);
  const cam = camera({ x: UC[0], y: UC[1], pitch: .7, yaw: mix(-.5, .06, up), s: mix(1.45, mix(1.12, .44, move), up), sx: mix(540, 862, move), sy: mix(960, mix(1130, 440, move), up) });
  for (const r of MAP.up) prism(g, cam, r, 0, 90, { top: C.sig, side: '#B88700', stroke: C.ink, lw: 3 });
  CITIES.slice(0, 6).forEach(([n, x, y], i) => {
    const k = ease(t, 7.3 + i * .22, .3, out); if (k <= 0 || t >= 9.0) return; const p = cam.P(x, y, 90), q = cam.P(x, y, 90 + 90 * k);
    g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.fillStyle = C.ink; g.fillRect(q[0] - 8, q[1] - 8, 16, 16);
    text(g, n, q[0] + 14, q[1] + 6, { size: 22, weight: 800 });
  });
  const y = mix(0, -20, move);
  rise(g, 'UTTAR PRADESH', M, 290 + y, t, 6.62, { size: 56, weight: 800 });
  rise(g, 'STARTUP', M, 420 + y, t, 6.85, { size: mix(150, 112, move), weight: 900 });
  rise(g, 'POLICY', M, 555 + y - move * 35, t, 7.2, { size: mix(150, 112, move), weight: 900 });
  if (move < .5) rise(g, '2026', M, 700, t, 8.35, { size: 170, weight: 900, t1: 9.0 }); else rise(g, '2026', M, 630, t, 9.3, { size: 104, weight: 900, color: C.ink });
  const rows = [['INCORPORATED IN UTTAR PRADESH', 'ya UP policy ke eligible operations'], ['DPIIT + StartinUP REGISTERED', 'dono portals par registration'], ['INNOVATIVE IDEA / CONCEPT', 'stage ke hisaab se incentives'], ['INCUBATOR RECOMMENDATION*', 'StartinUP-recognised incubator se']];
  rows[0][1] = 'UP mein registered startup';
  if (t > 9.35) tag(g, 'ELIGIBLE STARTUPS KE LIYE', M, 706, { size: 30, bg: C.sig, color: C.ink, k: ease(t, 9.4, .3) });
  rows.forEach(([a, b], i) => {
    const t0 = 9.6 + i * .28, yy = 815 + i * 138;
    rule(g, M, yy, W - 2 * M, ease(t, t0 - .1, .35), C.ink, 3);
    rise(g, '0' + (i + 1), M, yy + 70, t, t0, { size: 52, weight: 900, color: '#B88700' });
    rise(g, a, M + 118, yy + 58, t, t0, { size: 40, weight: 800, max: 800 });
    rise(g, b, M + 118, yy + 104, t, t0 + .08, { size: 28, weight: 500, color: '#4A5273' });
  });
  rise(g, '*Scaling stage ya usse aage: incubation zaroori nahi', M, 1392, t, 10.5, { size: 27, weight: 600, color: '#4A5273' });
}

// ---------------- S4 · ₹20,000 a month (11.4 – 14.35) ----------------
function s4(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('SUSTENANCE ALLOWANCE', '03', false, t, 11.42);
  rise(g, 'HAR MAHINE', M, 305, t, 11.5, { size: 66, weight: 800 });
  const n = Math.round(20000 * out(clamp((t - 11.7) / .75)) / 500) * 500;
  if (t > 11.7) text(g, '₹' + Math.max(500, n).toLocaleString('en-IN'), M - 6, 530, { size: 250, weight: 900, max: W - 2 * M });
  rise(g, 'Prototype stage tak · quarterly disbursement', M, 605, t, 12.6, { size: 36, weight: 600 });
  // 24 months as extruded tiles, filling quarter by quarter
  const cam = camera({ pitch: .78, yaw: -.16, s: 1, sx: 540, sy: 1020, D: 3200 });
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells.push({ i: r * 6 + c, x: (c - 2.5) * 148, y: (1.5 - r) * 156 });
  cells.sort((a, b) => cam.P(b.x, b.y)[2] - cam.P(a.x, a.y)[2]);
  for (const c of cells) {
    const inK = ease(t, 11.55 + (c.i % 6 + Math.floor(c.i / 6)) * .035, .35, out); if (inK <= 0) continue;
    const q = Math.floor(c.i / 3), fill = ease(t, 12.25 + q * .2, .22, out), h = 14 + fill * 46;
    const top = prism(g, cam, rrect(c.x, c.y, 128 * inK, 134 * inK, 12), 0, h, { top: fill > .5 ? C.sig : C.white, side: fill > .5 ? '#B88700' : '#B9B7B0', stroke: C.ink, lw: 2.5 });
    const p = cam.P(c.x, c.y, h);
    if (inK > .9) text(g, String(c.i + 1), p[0], p[1] + 13, { size: 36, weight: 800, align: 'center', color: fill > .5 ? C.ink : C.mid });
  }
  if (t > 12.9) tag(g, 'UP TO 24 MONTHS', 540, 1340, { size: 46, align: 'center', k: ease(t, 12.95, .35) });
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

function s5(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('PROTOTYPE GRANT', '04', false, t, 14.36);
  rise(g, 'UP TO', M, 290, t, 14.4, { size: 50, weight: 800 });
  rise(g, '₹10 LAKH', M - 4, 470, t, 14.45, { size: 210, weight: 900, max: W - 2 * M });
  rise(g, 'One-time · 70% advance + 30% reimbursement', M, 540, t, 15.0, { size: 34, weight: 600 });
  const close = ease(t, 15.2, 1.25, inout), ex = mix(128, 0, close), inK = ease(t, 14.36, .55, out);
  const cam = camera({ pitch: 1.0, yaw: mix(-.75, -.32, ease(t, 14.36, 2.8, inout)), s: mix(.88, 1.22, close), sx: 540, sy: mix(1230, 1060, close) + (1 - inK) * 500, D: 3500 });
  device(cam, ex, t, 0, ease(t, 16.25, .5, out));
  if (t > 16.3) tag(g, 'HARDWARE YA SOFTWARE PROTOTYPE', 540, 1290, { size: 36, align: 'center', k: ease(t, 16.32, .3), bg: C.sig, color: C.ink });
  rise(g, 'Evaluation: Startup Review Committee of Experts', 540, 1410, t, 16.45, { size: 26, weight: 600, align: 'center', color: '#4A5273' });
}

// S6 · the same product goes to market: into its box, then a launch run
function box(cam, x, y, lid, k = 1) {
  prism(g, cam, rrect(x, y, 540 * k, 420 * k, 24), 0, 14, { top: '#C99A3A', side: '#8A6418', stroke: C.ink });
  const wall = (cx, cy, w, h) => prism(g, cam, rrect(cx, cy, w, h, 4), 14, 14 + 130 * k, { top: '#E9BD55', side: '#B3852A', stroke: C.ink });
  wall(x, y + 200, 540, 20); wall(x - 260, y, 20, 380);
  if (lid > 0) device(camera({ x: cam.x, y: cam.y, z: cam.z, pitch: cam.pitch, yaw: cam.yaw, s: cam.s, sx: cam.sx, sy: cam.sy - (1 - lid) * 700, D: cam.D }), 0, 0, 20, 1);
  wall(x + 260, y, 20, 380); wall(x, y - 200, 540, 20);
}
function s6(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('SEED CAPITAL ASSISTANCE', '05', false, t, 17.12);
  rise(g, 'UP TO', M, 290, t, 17.15, { size: 50, weight: 800 });
  rise(g, '₹15 LAKH', M - 4, 470, t, 17.25, { size: 210, weight: 900, max: W - 2 * M });
  rise(g, 'Do tranches · 50% advance + 50% milestones par', M, 540, t, 17.9, { size: 34, weight: 600 });
  const launch = ease(t, 18.75, .75);
  const cam = camera({ pitch: .95, yaw: mix(-.42, -.2, ease(t, 17.1, 3.4, inout)), s: mix(1.05, .52, launch), sx: 540, sy: mix(1060, 990, launch), D: 3500 });
  if (launch > 0) {
    // the run: finished boxes roll out on a lane toward the market
    const lane = [[-1500, -330], [1500, -330], [1500, 330], [-1500, 330]]; path(g, lane.map(p => cam.P(p[0], p[1], 0))); g.fillStyle = C.grey; g.fill();
    for (let i = -6; i < 7; i++) { const x = i * 230 + ((t * 260) % 230); path(g, [[x, -14], [x + 90, -14], [x + 130, 0], [x + 90, 14], [x, 14], [x + 40, 0]].map(p => cam.P(p[0], p[1] - 285, 1))); g.fillStyle = C.ink; g.fill(); }
    const shift = ease(t, 18.9, 1.45, inout) * 640;
    for (let i = 3; i >= -2; i--) {
      const x = -i * 640 + shift, k = i === 0 ? 1 : ease(t, 18.85 + Math.abs(i) * .12, .4, out);
      if (k > 0) { box(cam, x, 0, 1, k); if (k > .95) { prism(g, cam, rrect(x, 0, 560, 440, 24), 150, 176, { top: C.ink, side: '#060D26' }); prism(g, cam, rrect(x, 0, 250, 170, 16), 176, 179, { top: C.sig }); } }
    }
  } else box(cam, 0, 0, ease(t, 17.15, .7, out), 1);
  ['RAW MATERIALS', 'TOOLS', 'TRIALS', 'MARKETING'].forEach((s, i) => {
    const t0 = 18.3 + i * .26, x = M + (i % 2) * 480, y = 1270 + Math.floor(i / 2) * 76;
    rule(g, x, y, 440, ease(t, t0 - .1, .3), C.ink, 3);
    rise(g, s, x, y + 52, t, t0, { size: 40, weight: 800 });
  });
  if (t > 19.5) tag(g, 'MVP → MARKET LAUNCH', M, 620, { size: 40, k: ease(t, 19.55, .3), bg: C.sig, color: C.ink });
}

// ---------------- S7 · ₹50 lakh, the exception (20.42 – 26.15) ----------------
function s7(t) {
  bg(C.night); gridLines('rgba(238,236,230,.07)');
  header('THE EXCEPTION', '06', true, t, 20.45);
  const st = ease(t, 20.55, .22, x => x);
  if (st > 0) {
    const s = mix(1.5, 1, out(st));
    g.save(); g.translate(540, 370); g.scale(s, s); g.strokeStyle = C.sig; g.lineWidth = 9; g.strokeRect(-468, -92, 936, 184);
    text(g, 'SPECIAL CASES ONLY', 0, 30, { size: 90, weight: 900, color: C.sig, align: 'center', max: 870 }); g.restore();
  }
  // the bar fills the grid to ₹15 lakh, then breaks out of the frame
  const a = ease(t, 20.9, .5), b = ease(t, 21.95, .75), unit = 468 / 15, w15 = 468 * a, w = w15 + (b > 0 ? b * unit * 35 : 0);
  const cam = camera({ x: mix(0, 260, ease(t, 21.9, 3.6, inout)), pitch: .95, yaw: -.22, s: mix(1.04, .9, b), sx: mix(540, 500, b), sy: 1080, D: 3000 });
  if (a > 0) {
    prism(g, cam, rrect(-468 + w15 / 2, 0, w15 + 1, 190, 4), 0, 90, { top: '#41559F', side: '#243066' });
    if (b > 0) prism(g, cam, rrect(-468 + 468 + (w - 468) / 2, 0, w - 468 + 1, 190, 4), 0, 90, { top: C.sig, side: '#B88700' });
    if (b > .2) for (let j = 0; j < 9; j++) { const x = ((t * 230 + j * 150) % 1350); if (x > w - 468 - 70) continue;
      path(g, [[x, -46], [x + 34, -46], [x + 66, 0], [x + 34, 46], [x, 46], [x + 32, 0]].map(q => cam.P(q[0] + 20, q[1], 91))); g.fillStyle = C.night; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
    const m = cam.P(0, -95, 0), e = cam.P(-468, -95, 0);
    text(g, '0', e[0], e[1] + 60, { size: 30, weight: 700, color: C.mid });
    if (a > .9) { const p = cam.P(0, -95, 90); g.strokeStyle = C.paper; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(p[0], p[1] - 200); g.lineTo(m[0], m[1] + 20); g.stroke(); g.setLineDash([]); text(g, '₹15 LAKH LIMIT', m[0], m[1] + 66, { size: 32, weight: 800, color: C.paper, align: 'center' }); }
  }
  if (t > 21.9) {
    const n = Math.round(15 + 35 * out(clamp((t - 21.95) / .7)));
    rise(g, 'UP TO', M, 545, t, 21.9, { size: 58, weight: 800, color: C.paper });
    rise(g, '₹' + n + ' LAKH', M - 4, 735, t, 21.95, { size: 224, weight: 900, color: C.sig, max: W - 2 * M });
  } else rise(g, '₹15 LAKH SE AAGE?', M, 700, t, 21.0, { size: 82, weight: 900, color: C.paper, t1: 21.75 });
  rise(g, 'Seed capital assistance', M, 805, t, 23.35, { size: 46, weight: 600, color: C.paper });
  [['CASE-TO-CASE BASIS', 23.9], ['SRCE RECOMMENDATION', 24.5], ['PIU APPROVAL', 25.0]].forEach(([s, t0], i) => {
    if (t > t0) tag(g, s, M, 1215 + i * 60, { size: 29, bg: C.paper, color: C.night, k: ease(t, t0, .25) });
  });
  if (t > 24.8) { rise(g, 'Guarantee', 690, 1275, t, 24.85, { size: 34, weight: 700, color: C.sig }); rise(g, 'nahi', 690, 1319, t, 24.95, { size: 34, weight: 700, color: C.sig }); }
}

// ---------------- S8 · what Elbow Grease does (26.15 – 33.75) ----------------
function sheet(cam, x, y, z, w, h, top = C.white) { prism(g, cam, rrect(x, y, w, h, 10), z, z + 12, { top, side: '#B9B7B0', stroke: C.ink, lw: 2.5 }); return z + 12; }
function onSheet(cam, z, x, y, w, h, col) { path(g, [[x, y], [x + w, y], [x + w, y - h], [x, y - h]].map(p => cam.P(p[0], p[1], z))); g.fillStyle = col; g.fill(); }
function s8(t) {
  bg(C.paper); gridLines('rgba(14,27,71,.07)');
  header('ELBOW GREASE CONSULTANCY', '07', false, t, 26.18);
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const step = t < 29.05 ? 0 : t < 30.35 ? 1 : 2;
  // progress rail: the three stages
  ['ELIGIBILITY', 'FUNDING', 'PROPOSAL'].forEach((s, i) => {
    const x = M + i * 320, on = step === i && t > 27.3, done = step > i || t > 31.7;
    g.fillStyle = on && t <= 31.7 ? C.sig : done ? C.ink : C.grey; g.fillRect(x, 232, 296 * ease(t, 26.3 + i * .1, .4), 14);
    rise(g, `${i + 1}. ${s}`, x, 292, t, 26.4 + i * .1, { size: 32, weight: 800, color: on || done ? C.ink : C.mid });
  });
  const swap = a => ease(t, a, .4);
  if (t < 27.45) {
    rise(g, 'AAPKA', M, 640, t, 26.3, { size: 190, weight: 900, t1: 27.3 });
    rise(g, 'BUSINESS.', M, 830, t, 26.45, { size: 190, weight: 900, t1: 27.3, max: W - 2 * M });
    rise(g, 'Sahi scheme. Sahi taiyari.', M, 930, t, 26.7, { size: 52, weight: 600, t1: 27.3 });
    const k = ease(t, 26.5, .7, out); g.drawImage(MONO, 260 + (1 - k) * 900, 990, 560, 373);
  } else if (t < 29.05 + .0) {
    const k = ease(t, 27.45, .4, out);
    g.save(); g.translate((1 - k) * 1100, 0);
    text(g, 'Kya aap eligible hain?', M, 420, { size: 68, weight: 900, max: W - 2 * M });
    const card = (y) => { g.fillStyle = C.ink; g.fillRect(M + 18, y + 20, W - 2 * M, 800); g.fillStyle = C.white; g.fillRect(M, y, W - 2 * M, 800); g.strokeStyle = C.ink; g.lineWidth = 3; g.strokeRect(M, y, W - 2 * M, 800); };
    card(490);
    text(g, 'STARTUP PROFILE REVIEW', M + 48, 578, { size: 36, weight: 800, color: '#4A5273' });
    rule(g, M + 48, 605, W - 2 * M - 96, 1, C.ink, 4);
    [['UP incorporation / operations', 27.75], ['DPIIT recognition', 28.0], ['StartinUP registration', 28.22], ['Business stage', 28.45], ['Incubator recommendation', 28.68]].forEach(([s, t0], i) => {
      const y = 700 + i * 116, c = ease(t, t0, .22, out);
      g.strokeStyle = C.ink; g.lineWidth = 4; g.strokeRect(M + 48, y - 46, 58, 58);
      if (c > 0) { g.fillStyle = C.sig; g.fillRect(M + 48, y - 46, 58 * c, 58); g.strokeStyle = C.ink; g.lineWidth = 9; g.beginPath(); g.moveTo(M + 60, y - 18); g.lineTo(M + 74, y - 3); if (c > .5) g.lineTo(M + 97, y - 32); g.stroke(); }
      text(g, s, M + 138, y - 4, { size: 42, weight: 700, max: 720 });
    });
    g.restore();
  } else if (t < 30.35) {
    const k = ease(t, 29.05, .38, out);
    g.save(); g.translate((1 - k) * 1100, 0);
    text(g, 'Kitni funding, kis liye?', M, 420, { size: 68, weight: 900, max: W - 2 * M });
    const cam = camera({ pitch: .62, yaw: mix(-.14, 0, ease(t, 29.05, 1.3, inout)), s: 1, sx: 540, sy: 940, D: 3600 });
    // funding requirement as a budget: four labelled bars (example split)
    [['PROTOTYPE', 1.0, '#41559F'], ['TRIALS', .62, C.ink], ['TOOLS', .46, '#8B8F9E'], ['MARKETING', .78, C.sig]].forEach(([s, v, col], i) => {
      const y = 330 - i * 225, gr = ease(t, 29.15 + i * .12, .55, out), wd = 90 + 780 * v * gr;
      prism(g, cam, rrect(-440 + wd / 2, y - 30, wd, 86, 10), 0, 60, { top: col, stroke: C.ink, lw: 2.5 });
      const p = cam.P(-436, y + 38, 60); text(g, s, p[0], p[1], { size: 40, weight: 900 });
    });
    text(g, 'Illustrative budget plan', 540, 1385, { size: 30, weight: 600, align: 'center', color: '#4A5273' });
    g.restore();
  } else {
    const k = ease(t, 30.35, .4, out), lay = ease(t, 30.45, 1.3, inout), done = ease(t, 31.65, .5), cu = ease(t, 32.15, 1.5, inout);
    g.save(); g.translate((1 - k) * 1100, 0);
    text(g, 'Proposal, taiyaar karne mein madad', M, 420, { size: 68, weight: 900, max: W - 2 * M });
    const cam = camera({ pitch: mix(.9, .55, lay), yaw: mix(-.45, 0, lay), s: mix(.9, 1.02, lay) + .42 * cu, sx: 540 + 40 * cu, sy: 870 - 20 * cu, D: 3400 });
    g.save(); g.beginPath(); g.rect(0, 462, W, 963); g.clip();
    const names = ['MARKET PLAN', 'BUDGET & MILESTONES', 'PROTOTYPE PLAN', 'PROBLEM & SOLUTION'];
    let z = sheet(cam, 0, 0, 0, 640, 820, C.ink);
    for (let i = 0; i < 4; i++) { const d = ease(t, 30.45 + i * .2, .4, out); if (d <= 0) continue; z = sheet(cam, (1 - d) * (i % 2 ? 900 : -900), 0, z + (1 - d) * 120 + 4, 600, 780); }
    if (lay > .2) {
      onSheet(cam, z, -250, 345, 300, 34, C.ink); onSheet(cam, z, -250, 292, 180, 16, C.sig);
      names.slice().reverse().forEach((s, i) => {
        const y = 180 - i * 138, r = ease(t, 30.9 + i * .2, .35, out); if (r <= 0) return;
        const p = cam.P(-250, y, z); text(g, s, p[0], p[1], { size: 31 * (mix(.9, 1.02, lay) + .42 * cu), weight: 900 });
        for (let l = 0; l < 3; l++) onSheet(cam, z, -250, y - 26 - l * 28, (l === 2 ? 300 : 500) * r, 10, '#B9BBC6');
      });
    }
    g.restore(); g.restore();
    if (done > 0) { g.fillStyle = C.ink; g.fillRect(0, 1225, W * done, 190); rise(g, 'PROFESSIONAL', 540, 1310, t, 31.75, { size: 76, weight: 900, color: C.paper, align: 'center' }); rise(g, 'CONSULTANCY', 540, 1388, t, 31.95, { size: 76, weight: 900, color: C.sig, align: 'center' }); }
  }
  g.restore();
}

// ---------------- S9 · the next opportunity (33.7 – 36.95) ----------------
function s9(t) {
  bg(C.sig); gridLines('rgba(14,27,71,.10)');
  header('UTTAR PRADESH', '08', false, t, 33.75);
  const k = ease(t, 33.7, 3.2, inout);
  const cam = camera({ x: UC[0], y: UC[1], pitch: mix(.35, .82, k), yaw: mix(.3, -.14, k), s: mix(.95, 1.1, k), sx: 540, sy: 1140 });
  for (const r of MAP.up) prism(g, cam, r, 0, 80, { top: C.paper, side: '#8E8C86', stroke: C.ink, lw: 3 });
  const hub = CITIES[0], h = cam.P(hub[1], hub[2], 80);
  CITIES.slice(1).forEach(([n, x, y], i) => {
    const a = ease(t, 34.0 + i * .2, .5, out); if (a <= 0) return; const p = cam.P(x, y, 80);
    const mx = (h[0] + p[0]) / 2, my = (h[1] + p[1]) / 2 - 120;
    g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(h[0], h[1]);
    let q = h; for (let s = 1; s <= 24; s++) { const u = s / 24 * a; q = [(1 - u) ** 2 * h[0] + 2 * (1 - u) * u * mx + u * u * p[0], (1 - u) ** 2 * h[1] + 2 * (1 - u) * u * my + u * u * p[1]]; g.lineTo(q[0], q[1]); } g.stroke();
    g.fillStyle = C.ink; g.fillRect(q[0] - 9, q[1] - 9, 18, 18);
    if (a > .95) prism(g, cam, rrect(x, y, 26, 26, 3), 80, 80 + 40 + 60 * ease(t, 34.6 + i * .18, .6, out), { top: C.ink, side: '#2C3B78' });
  });
  g.fillStyle = C.ink; g.fillRect(h[0] - 14, h[1] - 14, 28, 28);
  rise(g, 'APNE BUSINESS KO', M, 340, t, 33.8, { size: 78, weight: 800 });
  rise(g, 'AGLA MAUKA', M, 505, t, 34.9, { size: 168, weight: 900, max: W - 2 * M });
  rise(g, 'DIJIYE.', M, 665, t, 35.9, { size: 168, weight: 900 });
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
  [['+91 72400 22271', 38.3], ['connect@elbowgrease.in', 38.5], ['www.elbowgrease.in', 38.7]].forEach(([s, t0], i) => rise(g, s, 540, 1300 + i * 64, t, t0, { size: 44, weight: 700, align: 'center' }));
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
const SCENES = [[0, s1, false], [2.2, s2, false, 'iris'], [6.45, s3, false, 'wipeUp'], [11.4, s4, false, 'wipeLeft'], [14.34, s5, false, 'wipeUp'], [17.1, s6, false, 'wipeLeft'], [20.4, s7, true, 'cut'], [26.14, s8, false, 'wipeUp'], [33.68, s9, false, 'iris'], [36.93, s10, false, 'wipeUp']];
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
[2.2, 6.45, 11.4, 14.34, 17.1, 26.14, 33.68, 36.93].forEach(t => ev(t - .06, 'whoosh', { d: .45 }));
ev(.02, 'rise'); ev(.3, 'snap'); ev(2.5, 'slam'); ev(4.45, 'snap'); ev(5.62, 'slice'); ev(5.8, 'fall'); ev(6.02, 'lift');
ev(6.62, 'snap'); ev(6.85, 'snap'); ev(7.2, 'snap'); ev(8.35, 'thunk'); [9.6, 9.88, 10.16, 10.44].forEach((t, i) => ev(t, 'tick', { i }));
ev(11.7, 'count', { d: .7 }); ev(12.45, 'thunk'); for (let q = 0; q < 8; q++) ev(12.25 + q * .2, 'coin', { i: q });
[15.35, 15.65, 15.95, 16.2].forEach((t, i) => ev(t, 'snap', { i })); ev(16.42, 'power');
ev(17.8, 'thud'); ev(19.0, 'belt', { d: 1.3 }); [18.3, 18.56, 18.82, 19.08].forEach((t, i) => ev(t, 'tick', { i }));
ev(20.36, 'slice'); ev(20.58, 'stamp'); ev(20.9, 'count', { d: .45 }); ev(21.95, 'break'); ev(22.6, 'thunk'); [23.9, 24.5, 25.0].forEach(t => ev(t, 'snap'));
[27.75, 28.0, 28.22, 28.45, 28.68].forEach((t, i) => ev(t, 'check', { i })); ev(29.05, 'whoosh', { d: .4 }); [29.2, 29.32, 29.44, 29.56].forEach((t, i) => ev(t, 'tick', { i }));
ev(30.35, 'whoosh', { d: .4 }); [30.5, 30.7, 30.9, 31.1].forEach(t => ev(t, 'paper')); ev(31.7, 'stamp');
for (let i = 0; i < 9; i++) ev(34.05 + i * .2, 'ping', { i }); ev(37.0, 'brand'); ev(39.47, 'thunk'); ev(40.5, 'brand');
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = t => frame(clamp(t, 0, DUR));
window.TEXTS = CAPS.map(c => c[2]);
if (P.get('cover') === '1') window.render = () => { g.setTransform(SS, 0, 0, SS, 0, 0); cover(); };
window.render(+(P.get('t') || 0)); window.READY = true;
