// NIDHI Seed Support · Elbow Grease · v5. Original plant-growth illustration film. window.render(t) is pure.
import { C, clamp, mix, ease, out, inout, back, hash, mixc, mk } from './art.js';
import { CAPS } from './captions.js';
import { buildEV } from './ev.js';

const W = 1080, H = 1920, DUR = 51.5, GY = 1480, M = 72;
const cv = document.getElementById('c'); const g = cv.getContext('2d');
const P = new URLSearchParams(location.search), SS = +(P.get('ssaa') || 1), NOSUB = P.get('nosub') === '1';
cv.width = W * SS; cv.height = H * SS;
const face = new FontFace('Archivo', 'url(./fonts/Archivo.ttf)', { weight: '100 900', stretch: '62% 125%' });
await face.load(); document.fonts.add(face);
const A = mk(g), tx = A.tx, INK = C.ink;

// ---------------- headline system ----------------
// segments marked *like this* get the yellow marker. Each line: [text, tStart]
function hl(items, t, dark, o = {}) {
  for (const it of items) {
    const [t0, t1, lines] = it; if (t < t0 || t >= t1) continue;
    const sc = it[3] || 1; let size = 132 * sc;
    g.font = `800 ${size}px Archivo`; g.fontStretch = 'condensed'; g.letterSpacing = (-size * .02) + 'px';
    const plain = s => s.replace(/\*/g, ''); let fit = 1;
    for (const [s] of lines) { const w = g.measureText(plain(s)).width; fit = Math.min(fit, (W - 2 * M) / w); }
    size = Math.floor(size * fit); g.font = `800 ${size}px Archivo`; g.fontStretch = 'condensed'; g.letterSpacing = (-size * .02) + 'px';
    const exit = ease(t, t1 - .2, .2, inout);
    lines.forEach(([s, ts], i) => {
      const y = 250 + i * size * .98 + (o.y0 || 0), k = ease(t, ts, .42), segs = s.split('*'), Wd = segs.map(q => g.measureText(q).width);
      if (k <= 0) return; g.save(); g.beginPath(); g.rect(0, y - size * .92, W, size * 1.22); g.clip();
      const dy = (1 - k) * size * 1.15 - exit * size * 1.2; let x = M;
      segs.forEach((seg, j) => {
        if (j % 2) { const hk = ease(t, ts + .22, .38); g.fillStyle = C.sig; g.fillRect(x - 10, y - size * .82 + dy, (Wd[j] + 20) * hk, size * .98); }
        g.font = `800 ${size}px Archivo`; g.fontStretch = 'condensed'; g.letterSpacing = (-size * .02) + 'px';
        g.textAlign = 'left'; g.fillStyle = dark ? (j % 2 ? INK : C.paper) : INK; g.fillText(seg, x, y + dy); x += Wd[j];
      });
      g.restore();
    });
  }
}

// ---------------- chrome ----------------
function ground(dark) {
  g.fillStyle = dark ? '#070D26' : INK; g.fillRect(0, GY + 20, W, H - GY - 20);
  for (let i = 0; i < 60; i++) { g.fillStyle = dark ? 'rgba(80,100,190,.16)' : 'rgba(120,140,220,.14)'; g.beginPath(); g.arc(hash(i) * W, GY + 60 + hash(i + 70) * (H - GY - 80), 3 + hash(i + 9) * 4, 0, 7); g.fill(); }
  g.fillStyle = C.g1; g.fillRect(0, GY - 2, W, 26);
  g.fillStyle = C.g2; g.beginPath(); for (let x = 0; x <= W + 24; x += 24) { g.lineTo(x, GY + 24); g.lineTo(x + 12, GY + 36); } g.lineTo(W + 24, GY + 20); g.lineTo(0, GY + 20); g.closePath(); g.fill();
  g.fillStyle = INK; g.fillRect(0, GY - 5, W, 4);
}
function footer(dark) {
  tx('ELBOW GREASE  ·  NIDHI SEED SUPPORT', M, 1880, { size: 22, weight: 700, color: dark ? '#7F8CC8' : '#7F8CC8', spacing: 2 });
}
function captions(t) {
  if (NOSUB) return; const c = CAPS.find(c => t >= c[0] - .04 && t < c[1] + .08); if (!c) return;
  const words = c[2].split(' '), span = (c[1] - c[0]) * .82, tot = words.reduce((a, w) => a + w.length + 2, 0), size = 64;
  g.font = `700 ${size}px Archivo`; g.fontStretch = 'normal'; g.letterSpacing = '0px'; const sp = g.measureText(' ').width, lines = [[]]; let w = 0;
  for (const word of words) { const ww = g.measureText(word).width; if (w + ww > W - 2 * M && lines.at(-1).length) { lines.push([]); w = 0; } lines.at(-1).push([word, ww]); w += ww + sp; }
  const y0 = lines.length > 1 ? 1610 : 1650; let acc = 0, y = y0;
  const fade = 1 - ease(t, c[1] + .0, .08, inout);
  g.save(); g.globalAlpha = fade;
  for (const l of lines) {
    let x = M;
    for (const [word, ww] of l) {
      const at = c[0] + span * acc / tot - .06; acc += word.length + 2;
      if (t >= at) { const k = ease(t, at, .2), fresh = t < at + .38;
        g.save(); g.beginPath(); g.rect(0, y - size * .9, W, size * 1.2); g.clip();
        tx(word, x, y + (1 - k) * size * 1.1, { size, weight: 700, color: fresh ? C.sig : C.paper }); g.restore(); }
      x += ww + sp;
    }
    y += 78;
  }
  g.restore();
}
function sky(col) { g.fillStyle = col; g.fillRect(0, 0, W, H); }
function sun(x, y, r, t, k = 1) {
  if (k <= 0) return; for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14 + t * .25; g.beginPath(); g.moveTo(x + Math.cos(a - .09) * r * 1.2, y + Math.sin(a - .09) * r * 1.2); g.lineTo(x + Math.cos(a) * r * (1.55 + .1 * (i % 2)), y + Math.sin(a) * r * (1.55 + .1 * (i % 2))); g.lineTo(x + Math.cos(a + .09) * r * 1.2, y + Math.sin(a + .09) * r * 1.2); g.closePath(); g.fillStyle = C.sig; g.fill(); }
  g.beginPath(); g.arc(x, y, r, 0, 7); A.fs(C.sig, 6);
}
const along = (p, k) => { const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), tot = L.reduce((a, b) => a + b, 0); let d = clamp(k) * tot; const o = [p[0]]; for (let i = 0; i < L.length; i++) { if (d >= L[i]) { o.push(p[i + 1]); d -= L[i]; } else { const u = d / L[i]; o.push([p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u]); break; } } return o; };
const poly = (p, w, col, cap = 'round') => { g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; g.lineCap = cap; g.stroke(); };

const heroOpen = S => { g.save(); g.translate(540, GY); g.scale(S, S); g.translate(-540, -GY); }, heroClose = () => g.restore();
// ---------------- headline scripts ----------------
const HL_A = [[.0, 3.86, [['PRODUCT *READY*', .08], ['PLAN *READY*', 1.96]]], [3.86, 6.66, [['THE NEXT', 3.88], ['LEVEL…', 4.3]]], [6.66, 7.74, [['NEXT LEVEL', 6.68], ['NEEDS *FUNDING?*', 6.68]]],
  [7.74, 9.56, [['NIDHI SEED', 7.74], ['SUPPORT *SCHEME*', 8.1]]], [9.56, 13.1, [['COULD BE YOUR', 9.58], ['*OPPORTUNITY*', 11.56]]]];
const HL_B = [[13.04, 16.16, [['DEPARTMENT OF', 13.04], ['SCIENCE & *TECHNOLOGY*', 13.5]]], [16.16, 17.84, [['ELIGIBLE', 16.18], ['INNOVATIVE *STARTUPS*', 16.5]]], [17.84, 19.2, [['IN *SPECIAL*', 17.86], ['CASES', 18.2]]]];
const HL_C = [[19.1, 21.7, [['UP TO', 19.1], ['*₹1 CRORE*', 19.12]], 1]];
const HL_D = [[21.62, 25.9, [['FROM SEED', 21.66], ['TO *LAUNCH*', 22.0]]], [25.9, 29.0, [['WITH FUNDING,', 25.92], ['*INNOVATION* GROWS', 27.06]]]];
const HL_E = [[28.96, 31.26, [['A GOOD', 29.0], ['BUSINESS *IDEA*', 29.3]]], [31.26, 32.3, [['IT’S *NOT*', 31.28], ['ENOUGH', 31.5]]], [32.3, 34.56, [['A STRONG', 32.34], ['*PROPOSAL*', 33.2]]], [34.56, 36.3, [['+ A SHARP', 34.58], ['*PRESENTATION*', 34.9]]]];
const HL_F = [[36.2, 37.86, [['PREP WITH', 36.26], ['*ELBOW GREASE*', 36.5]]], [37.86, 39.12, [['INCUBATOR', 37.88], ['*SELECTION*', 38.1]]], [39.12, 40.46, [['PITCH', 39.14], ['*DECK*', 39.34]]], [40.46, 41.62, [['APPLICATION', 40.48], ['*SUBMISSION*', 40.7]]], [41.62, 42.66, [['INTERVIEW', 41.64], ['*GROOMING*', 41.84]]],
  [42.66, 44.5, [['YOUR FUNDING', 42.68], ['*JOURNEY*', 43.4]]], [44.5, 46.6, [['PROFESSIONAL', 44.52], ['*SUPPORT*', 44.9]]]];
const HL_G = [[46.55, 52, [['READY TO', 46.6], ['EXPLORE *NIDHI?*', 47.0]]]];

// ---------------- scenes ----------------
function potSet(t, x, y, w, h, o) { A.pot(x, y, w, h, o); }

function sceneA(t) {
  sky(mixc(C.sand, C.mint, ease(t, 7.5, .9, inout))); sun(910, 500, 85, t, 1 - ease(t, 7.5, .9));
  ground(false); heroOpen(1.4);
  const smallX = tt => mix(540, 330, ease(tt, 3.88, .7)) - ease(tt, 7.7, .6, inout) * 620, sRim = GY - 190;
  const sx = smallX(t);
  if (sx > -250) {
    A.pot(sx, GY + 6, 250, 196); A.dome(sx, sRim - 4, 220, 1);
    if (t < 7.9) A.seed(sx - 36, sRim - 40, 1.3 + .03 * Math.sin(t * 3), -.5);
    const flag = (s, t0, y) => { const k = ease(t, t0, .5, back); if (k > 0) A.at(sx + 66, sRim - y, k, 0, () => { poly([[0, 0], [0, y]], 8, INK); A.plate(0, 0, 190, 54, s, { size: 27, bg: C.sig, fg: INK }); }); };
    flag('PRODUCT', .08, 210); flag('PLAN', 1.96, 140);
  }
  const bin = ease(t, 3.88, .8), toC = ease(t, 7.7, .8, inout), bx = mix(1500, 705, bin) + (540 - 705) * toC, bs = mix(1, 1.12, toC), rim = GY + 6 - 340 * bs;
  if (t >= 3.8) {
    A.at(bx, GY + 6, bs, 0, () => { const r = A.pot(0, 0, 400, 340, { dashed: t < 7.7 }); A.dome(0, r - 4, 360, t < 8.8 ? 1 : 0); });
    if (t >= 6.68 && t < 8.0) { const k = ease(t, 6.68, .5, back) * (1 - ease(t, 7.7, .3)); A.at(bx, rim - 150 + Math.sin(t * 4) * 10, k, 0, () => { g.beginPath(); g.arc(0, 0, 80, 0, 7); A.fs(C.sig, 7); tx('?', 0, 6, { size: 116, align: 'center', base: 'middle' }); }); }
    if (t >= 7.9 && t < 9.3) { const k = ease(t, 7.9, .65, inout), x0 = smallX(7.9), y0 = sRim - 40, py = mix(y0, rim - 36, k) - Math.sin(k * Math.PI) * 300; A.seed(mix(x0, bx, k), py, 1.3, -.5 + k * 3); }
    const canIn = ease(t, 7.9, .6), canOut = ease(t, 12.3, .6, inout), tilt = ease(t, 8.3, .5, inout) * .62 - ease(t, 12.0, .3) * .62;
    const kk = t < 8.9 ? 0 : t < 11.56 ? ease(t, 8.9, 2.7, inout) * .5 : .5 + ease(t, 11.56, .9) * .22;
    if (kk > 0) A.plant(bx + 40, rim - 8, kk, t, { h: 430, flower: ease(t, 11.56, .6, back), flowerR: 70, leaves: 6 });
    if (t >= 7.9 && t < 13.0) {
      const cx = mix(-100, 330, canIn) - canOut * 600, cy = mix(700, 800, canIn) - canOut * 160, nz = A.can(cx, cy, .85, tilt);
      if (t > 8.6 && t < 12.0) A.stream(nz[0], nz[1] + 6, rim - 30, t, 4, 8, 9);
    }
    if (t >= 11.56) { const top = [bx + 40, rim - 8 - 430 * .72]; for (let i = 0; i < 6; i++) { const k = ease(t, 11.6 + i * .06, .6), a = i * 1.047 + .3, r = 130 + 30 * (i % 2); A.sparkle(top[0] + Math.cos(a) * r, top[1] - 20 + Math.sin(a) * r, 24 * k * (1 - ease(t, 12.6, .4)), t * 1.4, i % 2 ? C.sig : C.g3, 3.5); } }
  }
  heroClose(); hl(HL_A, t); footer();
}

function sceneB(t) {
  sky(C.mint); ground(false);
  const tIn = ease(t, 13.04, .7, back), tankX = 70, tankY = 500, tw = 250, th = 380;
  g.save(); g.translate(0, (1 - tIn) * -600);
  for (const lx of [tankX + 40, tankX + tw - 40]) poly([[lx, tankY + th], [lx - 10, GY]], 16, INK);
  poly([[tankX + 40, 1150], [tankX + tw - 40, 1310]], 8, INK); poly([[tankX + tw - 40, 1150], [tankX + 40, 1310]], 8, INK);
  g.beginPath(); g.roundRect(tankX, tankY, tw, th, 28); A.fs('#4C8FD6', 7);
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(tankX + 24, tankY, 30, th); g.fillStyle = 'rgba(14,27,71,.18)'; g.fillRect(tankX + tw - 60, tankY, 60, th); g.restore();
  for (const yy of [tankY + 70, tankY + th - 70]) { g.fillStyle = INK; g.fillRect(tankX, yy, tw, 12); }
  g.beginPath(); g.ellipse(tankX + tw / 2, tankY, 74, 30, 0, Math.PI, 0); A.fs('#4C8FD6', 7);
  tx('DST', tankX + tw / 2, tankY + th / 2 + 50, { size: 112, align: 'center', color: C.paper, stretch: 'condensed', base: 'middle' });
  g.restore();
  // pipe
  const path = [[195, tankY + th], [195, 1030], [1010, 1030]], pk = ease(t, 14.0, .9);
  if (pk > 0) { poly(along(path, pk), 36, INK, 'butt'); poly(along(path, pk), 22, C.pipe, 'butt'); }
  // valve
  const open = ease(t, 16.1, .5, inout);
  if (pk > 0) A.at(195, 960, 1, open * Math.PI / 2, () => { g.beginPath(); g.arc(0, 0, 30, 0, 7); A.fs(open > .5 ? C.g1 : '#D8452E', 6); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 24); g.lineWidth = 6; g.strokeStyle = C.paper; g.stroke(); } });
  // flow along pipe
  if (t >= 16.2) { const fk = ease(t, 16.2, 1.0, inout), fp = along(path, fk); g.save(); g.setLineDash([22, 26]); g.lineDashOffset = -t * 200; poly(fp, 12, C.water, 'butt'); g.restore(); }
  // pots
  const el = [1, 0, 1, 1, 0], px = i => 150 + i * 195;
  for (let i = 0; i < 5; i++) {
    const pin = ease(t, 14.4 + i * .12, .6, back); if (pin <= 0) continue;
    const x = px(i), rim = GY + 6 - 118, sp = i === 3 ? ease(t, 17.86, .6, back) : 0;
    if (sp > 0) { for (let r = 3; r >= 1; r--) { g.beginPath(); g.arc(x, rim - 120, (110 + r * 55) * sp, 0, 7); g.fillStyle = r % 2 ? 'rgba(245,184,0,.30)' : 'rgba(245,184,0,.18)'; g.fill(); } }
    A.at(x, GY + 6, pin, 0, () => { A.pot(0, 0, 150, 118); });
    if (pin > .8) {
      A.dome(x, rim - 4, 138, el[i] ? 0 : 1);
      const gk = el[i] ? ease(t, 16.9 + [0, 0, .3, .0, 0][i] + (i === 3 ? .35 : i === 2 ? .15 : 0), 1.1, inout) * .8 + (i === 3 ? ease(t, 17.9, 1.0) * .35 : 0) : 0;
      if (gk <= 0.02) A.seed(x, rim - 24, .7, .5 + i); else A.plant(x, rim - 8, gk, t, { h: 300, leaves: 5, flower: i === 3 ? ease(t, 18.4, .5, back) : 0, flowerR: 44 });
      // drip nozzle
      const nzy = 1030; if (pk >= 1) { g.fillStyle = el[i] ? C.g1 : '#9AA0B8'; g.fillRect(x - 12, nzy + 10, 24, 30); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x - 12, nzy + 10, 24, 30); if (el[i] && t > 16.4 && t < 18.0) A.stream(x, nzy + 44, rim - 22, t + i, 0, 5, 7); if (!el[i]) { A.at(x, nzy + 60, 1, 0, () => { g.lineWidth = 6; g.strokeStyle = '#D8452E'; g.beginPath(); g.moveTo(-10, -10); g.lineTo(10, 10); g.moveTo(10, -10); g.lineTo(-10, 10); g.stroke(); }); } }
      const bk = el[i] ? ease(t, 16.4 + i * .12, .5, back) : 0;
      if (bk > 0) A.at(x, GY - 52, bk, 0, () => { g.beginPath(); g.arc(0, 0, 28, 0, 7); A.fs(C.g1, 5); g.beginPath(); g.moveTo(-11, 1); g.lineTo(-3, 10); g.lineTo(12, -9); g.lineWidth = 7; g.strokeStyle = C.paper; g.lineCap = 'round'; g.stroke(); });
    }
  }
  if (t >= 17.86) { const k = ease(t, 18.1, .5, back); A.plate(px(3), 1075, 220, 54, 'SPECIAL CASE', { size: 26, bg: C.sig, fg: INK, rot: -.04 }); }
  hl(HL_B, t); footer();
}

function sceneC(t) {
  sky('#FBF0C8'); ground(false);
  const tc = 700, base = GY + 4, gk = ease(t, 19.1, 1.2), s = mix(.1, 1, gk);
  for (let r = 4; r >= 1; r--) { g.beginPath(); g.arc(tc, 840, Math.max(0, (200 + r * 70) * ease(t, 19.1, .8) + 12 * Math.sin(t * 3 + r) * ease(t, 19.1, .8)), 0, 7); g.fillStyle = r % 2 ? 'rgba(245,184,0,.22)' : 'rgba(245,184,0,.12)'; g.fill(); }
  // tree
  A.at(tc, base, s, 0, () => {
    g.beginPath(); g.moveTo(-52, 0); g.quadraticCurveTo(-34, -300, -26, -640); g.lineTo(26, -640); g.quadraticCurveTo(34, -300, 52, 0); g.closePath(); A.fs('#8A5A2B', 6);
    g.beginPath(); g.moveTo(-8, -380); g.lineTo(-120, -520); g.lineTo(-100, -540); g.lineTo(6, -450); g.closePath(); A.fs('#8A5A2B', 5);
    const cs = [[0, -820, 215], [-150, -700, 150], [150, -710, 160], [-90, -960, 140], [100, -950, 150], [0, -600, 120]];
    for (const [x, y, r] of cs) { g.beginPath(); g.arc(x, y, r, 0, 7); A.fs(C.g1, 14); }
    for (const [x, y, r] of cs) { g.beginPath(); g.arc(x, y, r - 3, 0, 7); g.fillStyle = C.g1; g.fill(); }
    g.fillStyle = C.g2; for (const [x, y, r] of [[40, -760, 90], [-120, -640, 70], [140, -660, 70]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = C.g3; for (const [x, y, r] of [[-70, -900, 40], [70, -930, 34], [-160, -740, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  });
  const fr = [[-110, -870], [60, -950], [150, -780], [-150, -740], [0, -760], [-40, -1000], [100, -640]];
  fr.forEach(([x, y], i) => { const k = ease(t, 19.6 + i * .09, .5, back) * gk; if (k > 0) A.coin(tc + x * s, base + y * s, 33 * k, 0); });
  // small plants + sign
  for (let i = 0; i < 3; i++) { const x = 130 + i * 110, k = ease(t, 19.3 + i * .12, .7, back) * .7; A.plant(x, GY - 6, k, t, { h: 230, leaves: 4, sw: 10, bend: 10 }); A.dome(x, GY + 4, 60, 0); }
  const sg = ease(t, 19.9, .6, back);
  if (sg > 0) A.at(250, GY - 250, sg, 0, () => { poly([[0, 50], [0, 238]], 10, INK); A.plate(0, 0, 360, 100, '', { bg: C.paper, shadow: true }); tx('USUALLY', 0, -18, { size: 22, weight: 700, align: 'center', color: C.mid, spacing: 3 }); tx('₹10–25 LAKH', 0, 18, { size: 36, align: 'center' }); });
  const st = ease(t, 20.38, .4, back);
  if (st > 0) A.at(260, GY - 440, st, -.07, () => { g.beginPath(); g.roundRect(-165, -34, 330, 68, 10); g.fillStyle = C.paper; g.fill(); g.setLineDash([14, 9]); g.lineWidth = 5; g.strokeStyle = '#D8452E'; g.stroke(); g.setLineDash([]); tx('NOT GUARANTEED', 0, 2, { size: 30, align: 'center', base: 'middle', color: '#D8452E', spacing: 1 }); });
  const tg = ease(t, 19.5, .5, back);
  if (tg > 0) A.plate(tc - 6, GY - 150, 250, 56, 'SPECIAL CASES', { size: 24, bg: INK, fg: C.sig, rot: .03 });
  hl(HL_C, t); footer();
}

function sceneD(t) {
  sky(C.mint); ground(false);
  const names = ['DEVELOPMENT', 'TESTING', 'IMPROVEMENT', 'LAUNCH'], ts = [21.66, 22.76, 23.46, 24.84], hm = [200, 300, 400, 470], base = [.28, .5, .72, 1];
  const boost = ease(t, 25.92, 1.1, inout) * .28;
  for (let i = 0; i < 4; i++) {
    const x = 170 + i * 247, pin = ease(t, ts[i] - .1, .55, back), rim = GY + 6 - 130;
    if (pin <= 0) continue;
    const gk = ease(t, ts[i], 1.0, inout) * base[i] + boost * (i < 3 ? .8 : .6);
    const top = [x, rim - 8 - hm[i] * gk];
    A.plant(x, rim - 8, gk, t, { h: hm[i], leaves: 3 + i, flower: i === 3 ? ease(t, ts[i] + .6, .5, back) : 0, flowerR: 50, sw: 12 });
    A.at(x, GY + 6, pin, 0, () => { A.pot(0, 0, 170, 130); });
    A.dome(x, rim - 4, 150, 0);
    if (t > ts[i]) { const k = ease(t, ts[i] + .1, .5, back), py = rim - hm[i] * 1.28 - 150; g.save(); g.setLineDash([10, 10]); poly([[x, py + 29], [x, rim - 8 - hm[i] * gk - 130]], 4, INK, 'butt'); g.restore(); A.plate(x, py, 224, 58, names[i], { size: 24, bg: i === 3 ? C.sig : INK, fg: i === 3 ? INK : C.paper }); }
    const bl = ease(t, 27.06 + i * .12, .5, back); if (bl > 0) A.bulb(x, rim - 8 - hm[i] * gk - 90, 30 * bl, 1, t);
  }
  if (t > 25.92 && t < 28.9) { const k = ease(t, 25.92, .5) * (1 - ease(t, 28.4, .5)); g.save(); g.globalAlpha = k; for (let i = 0; i < 4; i++) A.stream(170 + i * 247 - 20, 560, GY - 330, t + i * .3, 40, 6, 8); g.restore(); }
  hl(HL_D, t); footer();
}

function sceneE(t) {
  sky('#EFEBDD'); ground(false); heroOpen(1.25);
  // idea seed alone
  const sx = t < 32.5 ? 300 : mix(300, 700, ease(t, 32.5, .7, inout)), a = ease(t, 29.0, .6, back), sh = t > 31.28 && t < 32.2 ? Math.sin(t * 40) * 6 * (1 - ease(t, 31.28, .9)) : 0;
  const bulbOn = 1 - ease(t, 31.28, .5), potIn = ease(t, 32.34, .7, back);
  const potX = 700, rim = GY + 6 - 230;
  if (t < 33.3) { const kq = clamp((t - 32.5) / .7), eq = kq * kq * (3 - 2 * kq); A.seed(sx + sh, mix(GY - 22, GY - 230 - 34, eq) - Math.sin(eq * Math.PI) * 340, a * 1.4, .6 + (t > 32.5 ? (t - 32.5) * 4 : 0)); }
  if (a > 0 && t < 32.5) A.bulb(300, 1050 - 40 * (1 - a), 62 * a, bulbOn, t);
  if (t >= 32.34) {
    A.at(potX, GY + 6 - (1 - potIn) * 900, 1, 0, () => { A.pot(0, 0, 330, 230); tx('PROPOSAL', 0, -92, { size: 40, align: 'center', color: C.paper, base: 'middle' }); });
    if (potIn > .95) {
      A.dome(potX, rim - 4, 296, 0);
      const gk = ease(t, 33.1, 1.5, inout) * .8 + ease(t, 34.58, 1.0) * .2;
      if (gk > 0) A.plant(potX, rim - 8, gk, t, { h: 460, leaves: 6, flower: ease(t, 34.9, .6, back), flowerR: 64 });
      if (t >= 33.1 && t < 33.4) A.seed(potX, rim - 34, 1, .6);
    }
  }
  const bd = ease(t, 34.58, .7, back);
  if (bd > 0) A.at(330, GY, 1, 0, () => {
    poly([[-110, 0], [-60, -330]], 10, INK); poly([[110, 0], [60, -330]], 10, INK);
    g.save(); g.translate(0, -420 * bd + 80); g.beginPath(); g.roundRect(-190, -150, 380, 300, 14); g.fillStyle = C.paper; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    const bars = [.35, .5, .62, .85]; bars.forEach((b, i) => { const k = ease(t, 35.0 + i * .18, .5, back); g.fillStyle = i === 3 ? C.sig : C.navy2; g.fillRect(-140 + i * 70, 110 - 200 * b * k, 52, 200 * b * k); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-140 + i * 70, 110 - 200 * b * k, 52, 200 * b * k); });
    tx('PRESENTATION', 0, -112, { size: 30, align: 'center', color: INK, spacing: 2 }); g.restore();
  });
  if (t > 31.3 && t < 32.4) { const k = ease(t, 31.3, .4, back) * (1 - ease(t, 32.2, .2)); A.plate(340, 1320, 360, 66, 'ALONE ≠ ENOUGH', { size: 30, bg: '#D8452E', fg: C.paper, rot: -.04 }); }
  heroClose(); hl(HL_E, t); footer();
}

// step objects for scene F (drawn centred at 0,0, ~300 tall)
function objBuilding() { g.beginPath(); g.roundRect(-130, -140, 260, 280, 12); A.fs(C.paper, 7); g.beginPath(); g.roundRect(-130, -140, 260, 56, 12); A.fs(C.navy2, 7); tx('INCUBATOR', 0, -112, { size: 32, align: 'center', base: 'middle', color: C.paper, spacing: 2 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { g.beginPath(); g.roundRect(-100 + c * 72, -60 + r * 78, 50, 56, 6); A.fs(c === 1 && r === 0 ? C.sig : '#BFE3EE', 5); }
  g.beginPath(); g.roundRect(-30, 82, 60, 58, [8, 8, 0, 0]); A.fs(C.navy2, 5); poly([[0, -140], [0, -196]], 7, INK); g.beginPath(); g.moveTo(0, -196); g.lineTo(66, -176); g.lineTo(0, -154); g.closePath(); A.fs(C.sig, 5); }
function objDeck() { for (let i = 2; i >= 0; i--) { g.save(); g.translate(i * 20, -i * 20); g.beginPath(); g.roundRect(-150, -100, 300, 200, 12); A.fs(i === 0 ? C.paper : i === 1 ? '#DCDACF' : '#C3C0B3', 7); g.restore(); }
  g.fillStyle = INK; g.fillRect(-124, -78, 150, 18); g.fillStyle = C.mid; g.fillRect(-124, -46, 100, 10);
  [.4, .6, .5, .9].forEach((b, i) => { g.fillStyle = i === 3 ? C.sig : C.navy2; g.fillRect(-124 + i * 52, 78 - 110 * b, 36, 110 * b); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-124 + i * 52, 78 - 110 * b, 36, 110 * b); }); }
function objForm(t, t0) { g.beginPath(); g.roundRect(-110, -150, 220, 290, 12); A.fs(C.paper, 7); g.fillStyle = INK; g.fillRect(-80, -118, 120, 16);
  for (let i = 0; i < 4; i++) { g.fillStyle = '#C9CBD6'; g.fillRect(-80, -70 + i * 38, 160, 14); }
  const k = ease(t, t0 + .5, .4, back); if (k > 0) A.at(46, 78, k, -.2, () => { g.beginPath(); g.arc(0, 0, 58, 0, 7); g.lineWidth = 8; g.strokeStyle = C.g1; g.stroke(); g.beginPath(); g.arc(0, 0, 49, 0, 7); g.fillStyle = 'rgba(243,239,228,.85)'; g.fill(); tx('SENT', 0, 2, { size: 32, align: 'center', base: 'middle', color: C.g2 }); }); }
function objTalk(t, t0) { const k1 = ease(t, t0 + .1, .45, back), k2 = ease(t, t0 + .5, .45, back);
  A.at(-60, -50, k1, 0, () => { g.beginPath(); g.roundRect(-110, -66, 220, 130, 28); A.fs(C.navy2, 7); g.beginPath(); g.moveTo(-60, 60); g.lineTo(-90, 110); g.lineTo(-20, 62); g.closePath(); A.fs(C.navy2, 6); tx('?', 0, 0, { size: 90, align: 'center', base: 'middle', color: C.paper }); });
  A.at(70, 70, k2, 0, () => { g.beginPath(); g.roundRect(-110, -60, 220, 120, 28); A.fs(C.sig, 7); g.beginPath(); g.moveTo(60, 56); g.lineTo(96, 104); g.lineTo(20, 58); g.closePath(); A.fs(C.sig, 6); g.beginPath(); g.moveTo(-40, 0); g.lineTo(-10, 28); g.lineTo(44, -26); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }); }

function greenhouseScene(t, cx, w, h, plantK, o = {}) {
  A.ghBack(cx, GY + 6, w, h, o.lit || 0);
  if (plantK > 0) A.plant(cx, GY - 14, plantK, t, { h: h * .6, leaves: 6, flower: o.flower || 0, flowerR: 56, leaf: h * .13 });
  if (o.rows) for (const x of o.rows) { A.dome(x, GY - 6, 100, 0); }
  A.ghFront(cx, GY + 6, w, h, o.lit || 0);
}

function sceneF(t) {
  sky(C.mint); ground(false);
  const gx = 600, gw = 620, gh = 540, hS = 1.3;
  const grow = t < 37.88 ? 0 : ease(t, 37.88, 1.0, inout) * .3 + ease(t, 39.14, 1.0, inout) * .18 + ease(t, 40.48, 1.0, inout) * .18 + ease(t, 41.64, 1.0, inout) * .14 + ease(t, 44.52, 1.0) * .2;
  heroOpen(hS);
  const gk = ease(t, 36.3, .8, back);
  if (gk > 0) { g.save(); g.translate(gx, GY); g.scale(1, gk); g.translate(-gx, -GY); const sc = t < 37.88 ? 0 : grow * .8 + .02; A.ghBack(gx, GY + 6, gw, gh, ease(t, 37.88, .6) * .35); if (sc > 0) A.plant(gx, GY - 14, sc, t, { h: gh * .62, leaves: 6, flower: ease(t, 44.7, .6, back), flowerR: 64, leaf: gh * .2, sw: 20 }); A.ghFront(gx, GY + 6, gw, gh, 0); g.restore(); }
  const gd = ease(t, 36.26, .7, back);
  if (gd > 0) A.gardener(222, GY + 4, gd, t, { up: t < 37.8 ? 1 : t < 44.5 ? 0 : 1, wave: 1, armL: t > 39 ? -.4 : 0 });
  [42.72, 43.2, 43.7, 44.3].forEach((c0, i) => { const k = (t - c0) / .6; if (k > 0 && k < 1) { const e = k * k * (3 - 2 * k), x = mix(930, gx, e), y = mix(GY - 760 + i * 30, GY - 260, e) - Math.sin(e * Math.PI) * 120; A.coin(x, y, 36 * (1 - .35 * e), 0); } else if (k >= 1 && k < 1.5) A.sparkle(gx, GY - 260, 40 * (1.5 - k) * 2, t * 4, C.sig, 3.5); });
  if (t >= 44.52) for (let i = 0; i < 7; i++) { const k = ease(t, 44.6 + i * .07, .5); A.sparkle(gx + (hash(i) - .5) * 520, GY - 560 + hash(i + 3) * 260, 24 * k * (1 - ease(t, 45.6, .6)), t * 1.2 + i, i % 2 ? C.sig : C.g3, 3.5); }
  heroClose();
  const steps = [[37.88, 39.14, objBuilding], [39.14, 40.48, objDeck], [40.48, 41.64, objForm], [41.64, 44.4, objTalk]];
  for (const [t0, t1, fn] of steps) { const s = ease(t, t0, .5, back) * (1 - ease(t, t1 - .02, .25, inout)); if (s > .02) A.at(560, 600 + Math.sin(t * 2) * 6, s * .92, 0, () => fn(t, t0)); }
  hl(HL_F, t); footer();
}

function sceneG(t) {
  sky(C.night); for (let i = 0; i < 46; i++) { const tw = .5 + .5 * Math.sin(t * 2 + i * 3), x = hash(i) * W, y = 120 + hash(i + 40) * 1200; g.fillStyle = `rgba(243,239,228,${.25 + .5 * tw})`; g.beginPath(); g.arc(x, y, 2 + 2.4 * hash(i + 9), 0, 7); g.fill(); }
  ground(true);
  const gk = ease(t, 46.5, .8, back) * 1.5; g.save(); g.translate(540, GY); g.scale(gk, gk); g.translate(-540, -GY);
  greenhouseScene(t, 540, 560, 470, 1, { flower: 1, lit: .55 }); g.restore();
  for (let i = 0; i < 12; i++) { const x = 220 + hash(i) * 640, y = 1000 + hash(i + 20) * 380 + Math.sin(t * 1.4 + i * 2) * 26; g.fillStyle = `rgba(245,184,0,${.4 + .5 * Math.sin(t * 3 + i)})`; g.beginPath(); g.arc(x + Math.sin(t + i) * 20, y, 5, 0, 7); g.fill(); }
  const pk = ease(t, 49.78, .5, back);
  if (pk > 0) A.at(540, 600, pk * (1 + .03 * Math.sin(t * 6)), 0, () => { g.beginPath(); g.roundRect(-440, -90, 880, 180, 90); A.fs(C.sig, 8); g.beginPath(); g.moveTo(-260, 86); g.lineTo(-330, 170); g.lineTo(-170, 86); g.closePath(); A.fs(C.sig, 8); tx('COMMENT “NIDHI”', 0, 6, { size: 104, align: 'center', base: 'middle', stretch: 'condensed' }); });
  hl(HL_G, t, true);
  const dk = ease(t, 47.4, .6);
  g.save(); g.globalAlpha = dk; tx('+91 72400 22271  ·  www.elbowgrease.in', M, 1786, { size: 34, color: C.sig, weight: 800 });
  ['NIDHI Seed Support is routed via recognised incubators; selection and approval rest with them', 'and DST. Funding is not guaranteed. Elbow Grease assists with preparation and is not', 'affiliated with DST. Illustrations are fictional.'].forEach((s, i) => tx(s, M, 1826 + i * 26, { size: 21, weight: 600, color: '#9AA6D8' })); g.restore();
}

// ---------------- timeline + transitions ----------------
const SCENES = [[0, sceneA], [13.0, sceneB], [19.08, sceneC], [21.6, sceneD], [28.94, sceneE], [36.2, sceneF], [46.5, sceneG]];
const TD = .5;
function frame(t) {
  let i = SCENES.length - 1; while (i > 0 && t < SCENES[i][0]) i--;
  g.setTransform(SS, 0, 0, SS, 0, 0); g.globalAlpha = 1; g.setLineDash([]); g.lineCap = 'butt';
  const k = i > 0 ? ease(t, SCENES[i][0], TD, inout) : 1;
  if (k < 1) {
    SCENES[i - 1][1](t);
    const edge = k * (W + 260) - 130, wv = y => edge + 46 * Math.sin(y / 120 + k * 7);
    g.save(); g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= H; y += 20) g.lineTo(wv(y), y); g.lineTo(0, H); g.closePath(); g.clip(); SCENES[i][1](t); g.restore();
    g.beginPath(); for (let y = 0; y <= H; y += 20) y ? g.lineTo(wv(y), y) : g.moveTo(wv(y), y); g.lineWidth = 34; g.strokeStyle = C.g1; g.stroke(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  } else SCENES[i][1](t);
  captions(t);
}

const EV = buildEV(); SCENES.slice(1).forEach(s => EV.push({ t: s[0] - .04, type: 'whoosh', d: .45 })); EV.sort((a, b) => a.t - b.t);
window.DUR = DUR; window.EV = EV; window.render = t => frame(clamp(t, 0, DUR));
window.TEXTS = CAPS.map(c => c[2]);
window.render(+(P.get('t') || 0)); window.READY = true;
