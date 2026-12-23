// The founder's workspace, redrawn in code. Every window state is a function of t. Layout also gives Nib his floors (top edges).
import { C, clamp, lerp, seg, P, eo, ei, eio, back, bounce, hash, rr, fillRR, txt, tw, wrap, line, circ, check, lock, shadow, noShadow, stripes, step } from './kit.js';
import { PX, glyph, glyphW, glyphH, burst } from './nib.js';

export const TB = 64;
export const WIN = {
  proto: { x: 60, y: 300, w: 960, h: 820, title: 'AquaSense · Prototype' },
  plan: { x: 60, y: 1220, w: 960, h: 760, title: 'Business Plan.doc' },
  road: { x: 60, y: 2120, w: 960, h: 1480, title: 'Roadmap · AquaSense' },
  scheme: { x: 1220, y: 2520, w: 960, h: 1500, title: 'NIDHI Seed Support Scheme' },
  app: { x: 60, y: 3780, w: 960, h: 1500, title: 'Seed Support · Application' },
  eg: { x: 60, y: 5440, w: 960, h: 1760, title: 'Funding Journey' },
};
const pt = (w, lx, ly) => [WIN[w].x + lx, WIN[w].y + ly];
// floors (top edges) used by the mascot: world [x,y]
export const F = {
  casing: (lx = 700) => pt('proto', lx, 754),
  planBtn: (lx = 740) => pt('plan', lx, 560),
  planRow: (i, lx = 740) => pt('plan', lx, 190 + i * 90),
  roadTitle: (lx = 480) => pt('road', lx, 0),
  roadBar: lx => pt('road', lx, 610),
  roadRow: (i, lx = 700) => pt('road', lx, 740 + i * 170),
  roadPrev: (lx = 480) => pt('road', lx, 90),
  schemeHead: lx => pt('scheme', lx, 90),
  schemeFloor: lx => pt('scheme', lx, 370),
  gaugeTypical: lx => pt('scheme', lx, yOfLakh(25)),
  gaugeTop: lx => pt('scheme', lx, SCH.chartTop),
  appRow: (i, lx = 700) => pt('app', lx, 270 + i * 250),
  egSt: (i, lx) => pt('eg', lx, 250 + i * 380 + 10),
};
export const SCH = { chartTop: 700, chartBot: 1280, colX0: 340, colX1: 640 };
export const yOfLakh = v => SCH.chartBot - (v / 100) * (SCH.chartBot - SCH.chartTop);

// ---------- window chrome ----------
function beginWin(g, W, open = 1, title) {
  g.save(); const s = lerp(.92, 1, eo(open)); g.translate(W.x + W.w / 2, W.y + W.h / 2); g.scale(s, s); g.translate(-W.w / 2, -W.h / 2); g.globalAlpha *= clamp(open * 1.6);
  shadow(g, 70, 34); fillRR(g, 0, 0, W.w, W.h, 28, '#FFFFFF'); noShadow(g);
  g.save(); rr(g, 0, 0, W.w, W.h, 28); g.clip(); g.fillStyle = '#EEF1F9'; g.fillRect(0, 0, W.w, TB); g.fillStyle = '#E1E5F0'; g.fillRect(0, TB - 2, W.w, 2); g.restore();
  circ(g, 40, 32, 9, '#FF6159'); circ(g, 70, 32, 9, '#FFBD2E'); circ(g, 100, 32, 9, '#28C941');
  txt(g, title || W.title, W.w / 2, 42, { size: 26, weight: 600, color: C.ink2, align: 'center' });
}
const endWin = g => g.restore();

// ---------- wallpaper ----------
export function wallpaper(g, cam, t) {
  const SY = 880;
  const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#0E1B47'); gr.addColorStop(1, '#16316F'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
  // world-anchored dot grid gives parallax on camera moves
  g.save(); g.fillStyle = 'rgba(255,255,255,.10)'; const sp = 120 * cam.z, ox = ((-cam.x * cam.z + 540) % sp + sp) % sp, oy = ((-cam.y * cam.z + SY) % sp + sp) % sp;
  for (let y = oy - sp; y < 1920 + sp; y += sp) for (let x = ox - sp; x < 1080 + sp; x += sp) g.fillRect(x - 2, y - 2, 4, 4); g.restore();
  const rg = g.createRadialGradient(540, 700, 100, 540, 900, 1300); rg.addColorStop(0, 'rgba(70,110,220,.28)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 1080, 1920);
}

// ---------- the product (AquaSense: a water-quality sensor, fictional) ----------
// st: asm 0..1 (parts snapped), noise 0..1, test 0..1, chip 0..1, live 0..1
function wave(g, x, y, w, h, noise, t, col) {
  g.save(); g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= 40; i++) { const k = i / 40, base = Math.sin(k * 9 + t * 2) * .35, nz = (hash(i * 3.1 + Math.floor(t * 6) * .37) - .5) * 1.5 * noise; const v = base * (1 - .3 * noise) + nz; const px = x + k * w, py = y + h / 2 + v * h * .5; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore();
}
export function device(g, cx, cy, st, t, s = 1) {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  const asm = st.asm ?? 1;
  // beaker + water
  const bx = 250, by = -40, bw = 120, bh = 170, test = st.test || 0;
  g.save(); rr(g, bx, by, bw, bh, 14); g.fillStyle = '#F3F8FF'; g.fill(); g.strokeStyle = '#B9C7E6'; g.lineWidth = 5; g.stroke();
  g.save(); rr(g, bx + 4, by + 4, bw - 8, bh - 8, 12); g.clip(); const lvl = by + 52; g.fillStyle = test > .45 ? '#8FD7F5' : '#A9C9E8'; g.fillRect(bx, lvl, bw, bh); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(bx + 14, lvl + 20, 8, 70); g.restore(); g.restore();
  // body panels: dashed wireframe until each part snaps in
  const parts = [[-250, -105, 150, 220, 26], [-95, -105, 150, 220, 8], [60, -105, 110, 220, 26]];
  parts.forEach(([x, y, w, h, r], i) => {
    const k = clamp((asm - i * .3) / .34), drop = (1 - eo(k)) * -60;
    if (k <= 0) { g.save(); g.setLineDash([12, 10]); g.strokeStyle = '#7C93D6'; g.lineWidth = 3; rr(g, x, y, w, h, r); g.stroke(); g.restore(); }
    else { g.save(); g.translate(0, drop); g.globalAlpha *= clamp(k * 2); fillRR(g, x, y, w, h, r, ['#1C2F78', '#233A8C', '#1C2F78'][i]); g.restore(); }
  });
  // screen
  if (asm > .55) { g.save(); g.globalAlpha *= clamp((asm - .55) * 4); fillRR(g, -228, -78, 190, 120, 14, '#0A1233'); wave(g, -216, -64, 166, 92, st.noise ?? 0, t, '#4FE0B0'); g.restore(); }
  if (asm > .8) { g.save(); g.globalAlpha *= clamp((asm - .8) * 5); circ(g, -42 + 20, 70, 8, C.green); circ(g, -12 + 20, 70, 8, '#6D84CF'); g.restore(); }
  // probe into the beaker
  if (asm > .9) { const dip = test > 0 ? eo(clamp(test * 2)) : 0; g.save(); g.strokeStyle = '#5B6EA8'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 20); g.lineTo(240 + 0, 20); g.lineTo(310, 20 + 30 * dip - 40 + 40 * (1 - dip)); g.lineTo(310, by + 40 + 60 * dip); g.stroke(); g.restore(); }
  // chip module
  if ((st.chip || 0) > 0) { const k = st.chip, y0 = -105 - 90 * (1 - eo(k)); g.save(); fillRR(g, 90, y0 - 30, 70, 30, 6, '#F59E0B'); for (let i = 0; i < 4; i++) g.fillRect(98 + i * 15, y0 - 38, 7, 8); g.restore(); }
  // test readouts
  if (test > .5) { const k = clamp((test - .5) * 3); g.save(); g.globalAlpha *= k; fillRR(g, 200, -150, 220, 54, 14, C.greenL); txt(g, 'pH 7.2  PASS', 310, -114, { size: 28, weight: 700, color: C.green, align: 'center' }); g.restore(); }
  g.restore();
}
function previewPanel(g, x, y, w, h, st, t, title) {
  fillRR(g, x, y, w, h, 24, '#EEF3FB');
  g.save(); rr(g, x, y, w, h, 24); g.clip(); g.strokeStyle = '#DCE5F5'; g.lineWidth = 2; for (let i = x; i < x + w; i += 45) line(g, i, y, i, y + h, '#DCE5F5', 2); for (let j = y; j < y + h; j += 45) line(g, x, j, x + w, j, '#DCE5F5', 2); g.restore();
  txt(g, title, x + 28, y + 50, { size: 26, weight: 700, color: C.ink2, ls: 1 });
  device(g, x + w / 2 - 40, y + h / 2 + 24, st, t, w > 800 ? 1 : .9);
  if ((st.live || 0) > 0) {   // product page goes live
    const k = back(clamp(st.live), 1.4); g.save(); g.translate(x + w - 255, y + h / 2); g.scale(k, k); g.globalAlpha *= clamp(st.live * 3);
    shadow(g, 40, 18); fillRR(g, -190, -170, 380, 340, 26, '#fff'); noShadow(g); fillRR(g, -190, -170, 380, 90, 26, C.navy); g.fillStyle = '#fff'; g.fillRect(-190, -110, 380, 4);
    txt(g, 'AquaSense', -164, -108, { size: 33, weight: 800, color: '#fff' });
    fillRR(g, 40, -142, 130, 46, 23, C.green); circ(g, 66, -119, 7, '#fff'); txt(g, 'LIVE', 86, -105, { size: 26, weight: 800, color: '#fff' });
    device(g, 0, -10, { asm: 1, noise: 0 }, t, .5); txt(g, 'Water quality, measured.', 0, 98, { size: 26, weight: 600, color: C.ink2, align: 'center' });
    fillRR(g, -120, 118, 240, 40, 20, C.blue); txt(g, 'Learn more', 0, 146, { size: 26, weight: 700, color: '#fff', align: 'center' }); g.restore();
  }
}

// ---------- 1. prototype ----------
export function drawProto(g, t, st) {
  const W = WIN.proto; beginWin(g, W, st.open ?? 1);
  const asm = P(t, 0.1, 2.9, x => x); const bar = lerp(.62, .88, clamp(t / 3.0));
  previewPanel(g, 30, 90, 900, 430, { asm: .35 + .62 * asm, noise: .6, test: 0 }, t, 'LIVE PREVIEW · v0.8');
  txt(g, 'Build progress', 30, 566, { size: 28, weight: 700 }); txt(g, Math.round(bar * 100) + '%', 930, 566, { size: 28, weight: 700, align: 'right', color: C.blue });
  fillRR(g, 30, 580, 900, 28, 14, C.line); fillRR(g, 30, 580, 900 * bar, 28, 14, C.blue);
  const rows = [['Probe module', 'done'], ['Display firmware', 'done'], ['Casing', 'wip']];
  rows.forEach(([n, s], i) => {
    const y = 650 + i * 52 + (i === 2 ? 52 : 0) * 0; const yy = 640 + i * 56 + (i === 2 ? 14 : 0);
    fillRR(g, 30, yy, 900, 48, 14, i === 2 ? C.blueL : C.surf);
    txt(g, n, 130, yy + 33, { size: 28, weight: 600 });
    if (s === 'done') { circ(g, 66, yy + 24, 15, C.green); check(g, 66, yy + 25, 14, '#fff', 4); txt(g, 'Done', 910, yy + 33, { size: 26, weight: 600, color: C.green, align: 'right' }); }
    else { circ(g, 66, yy + 24, 15, null, C.blue, 4); g.save(); g.translate(66, yy + 24); g.rotate(t * 5); g.strokeStyle = C.blue; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 15, 0, 1.6); g.stroke(); g.restore(); txt(g, 'Tightening…', 910, yy + 33, { size: 26, weight: 600, color: C.blue, align: 'right' }); }
  });
  endWin(g);
}
// ---------- 2. business plan ----------
export function drawPlan(g, t, st) {
  const W = WIN.plan; beginWin(g, W, st.open ?? 1);
  fillRR(g, 30, 90, 900, 650, 22, '#FAFBFE', C.line);
  txt(g, 'AquaSense — Business Plan', 64, 154, { size: 38, weight: 800 });
  const secs = ['Problem', 'Market', 'Revenue model', 'Budget & milestones'], tk = [2.3, 2.58, 2.84, 3.0];
  secs.forEach((s, i) => {
    const y = 190 + i * 90, k = P(t, tk[i], .22, eo);
    txt(g, (i + 1) + '', 70, y + 50, { size: 28, weight: 800, color: C.ink3 }); txt(g, s, 110, y + 40, { size: 30, weight: 700 });
    for (let j = 0; j < 2; j++) fillRR(g, 110, y + 54 + j * 14, (j ? 360 : 520) * (.5 + .5 * hash(i + j)), 8, 4, C.line);
    circ(g, 880, y + 36, 22, k > 0 ? C.greenL : C.surf, k > 0 ? C.green : C.line, 3); if (k > 0) check(g, 880, y + 37, 20, C.green, 5, k);
  });
  // "Mark as ready" button + READY stamp
  const press = P(t, 3.34, .12, x => x) * (1 - P(t, 3.5, .2, x => x)), done = t > 3.34;
  fillRR(g, 540, 560 + 8 * press, 380, 90 - 8 * press, 22, done ? C.green : C.blue); txt(g, done ? 'Ready ✓' : 'Mark as ready', 730, 618 + 8 * press, { size: 34, weight: 800, color: '#fff', align: 'center' });
  const sk = P(t, 3.36, .35, x => bounce(x, 8, 5));
  if (t > 3.34) { g.save(); g.translate(330, 590); g.rotate(-.14); const s = lerp(2.2, 1, clamp(sk)); g.scale(s, s); g.globalAlpha *= clamp((t - 3.34) * 10);
    g.strokeStyle = C.green; g.lineWidth = 10; rr(g, -200, -62, 400, 124, 18); g.stroke(); txt(g, 'READY', 0, 28, { size: 90, weight: 900, color: C.green, align: 'center', ls: 6 }); g.restore(); }
  endWin(g);
}

// ---------- 3. roadmap ----------
export const STAGES = [['Build', 'Prototype to v1'], ['Test', 'Field testing'], ['Improve', 'Better technology'], ['Launch', 'Go to market']];
// roadmap state helpers (times): unlock k at STG_T[k]
export const STG_T = [21.85, 22.78, 23.5, 24.9];       // each stage turns on when the voice names it
export function drawRoad(g, t, st) {
  const W = WIN.road; if ((st.open ?? 1) <= 0) return; beginWin(g, W, st.open ?? 1);
  // device preview state through the film
  const asm = t < 21.7 ? .1 : P(t, 21.8, .9, x => x) * .9 + .1;
  const test = P(t, 22.78, 1.0, x => x), noise = t < 23.5 ? .75 : lerp(.75, 0, P(t, 23.9, .8, x => x)), chip = P(t, 23.5, .6, x => x), live = P(t, 25.05, .8, x => x);
  previewPanel(g, 30, 90, 900, 420, { asm: t < 21.7 ? 0 : Math.min(1, asm / .9), noise, test, chip, live }, t, 'PREVIEW');
  // "with seed support" ribbon: conditional, never implied as awarded
  const rb = P(t, 21.7, .4, back); if (t > 21.7) { g.save(); g.globalAlpha *= clamp(rb * 2); fillRR(g, 540, 104, 374, 46, 23, C.amberL, C.amber, 2); txt(g, 'IF SEED SUPPORT FOLLOWS', 727, 136, { size: 22, weight: 800, color: '#B26B00', align: 'center', ls: 1 }); g.restore(); }
  // budget bar
  txt(g, 'Budget', 30, 576, { size: 28, weight: 800 });
  const gx0 = 30 + 900 * .3;
  fillRR(g, 30, 610, 900, 36, 18, C.line);
  fillRR(g, 30, 610, 900 * .3, 36, 18, C.blue); txt(g, 'In hand', 38 + 10, 600, { size: 22, weight: 700, color: C.blue });
  g.save(); rr(g, gx0, 610, 900 - 900 * .3, 36, 18); g.clip(); const gapA = t < 21.7 ? 1 : 1; stripes(g, gx0, 610, 630, 36, C.red, 22, 8, .55 + .25 * Math.sin(t * 6) * (t > 6.5 && t < 7.8 ? 1 : 0)); g.restore();
  const gapLabel = t < 12.0 ? 'Funding gap' : 'NIDHI seed support · explore'; if (t < 7.7 || t > 12.3) { }
  if (t < 10.3) txt(g, 'Funding gap', 600, 600, { size: 22, weight: 800, color: C.red, align: 'center', alpha: P(t, 6.4, .3) });
  // stage rows
  STAGES.forEach(([n, sub], i) => {
    const y = 740 + i * 170, on = t > STG_T[i], k = P(t, STG_T[i], .5, x => x);
    const done = i === 0 ? (t > 22.6) : (i === 1 ? t > 23.7 : i === 2 ? t > 24.8 : t > 26.6);
    const unlockedNow = i === 0 || on;
    fillRR(g, 30, y, 900, 150, 24, on || i === 0 ? '#F2F6FF' : C.surf, on ? C.blue : C.line, on ? 3 : 2);
    circ(g, 100, y + 75, 36, unlockedNow ? C.blue : '#D8DCE9'); txt(g, (i + 1) + '', 100, y + 88, { size: 38, weight: 800, color: '#fff', align: 'center' });
    txt(g, n, 170, y + 70, { size: 44, weight: 800, color: unlockedNow ? C.ink : C.ink3 }); txt(g, sub, 170, y + 112, { size: 28, weight: 500, color: C.ink2 });
    // status
    if (!unlockedNow) { const wob = t > 5.5 && t < 6.5 && i === 1 ? Math.sin(t * 32) * .3 * (1 - seg(t, 5.5, 6.5)) : 0; lock(g, 860, y + 60, 56, false, '#8A92B0', wob); }
    else if (done) { circ(g, 860, y + 75, 34, C.green); check(g, 860, y + 77, 30, '#fff', 7, P(t, [22.6, 23.7, 24.8, 26.6][i], .3, x => x)); }
    else { const pr = i === 0 ? P(t, 21.75, .9, x => x) : P(t, STG_T[i], 1.0, x => x); fillRR(g, 560, y + 62, 270, 22, 11, C.line); fillRR(g, 560, y + 62, 270 * pr, 22, 11, C.blue); }
    if (!unlockedNow && t > 4.2) txt(g, 'needs funding', 760, y + 118, { size: 22, weight: 700, color: C.ink3, align: 'right', alpha: P(t, 4.4 + i * .25, .3) });
  });
  // next-level flag on Launch
  const fl = P(t, 28.0, .5, back); if (t > 28) { g.save(); g.translate(880, 740 + 3 * 170 - 6); g.scale(fl, fl); line(g, 0, 0, 0, -80, C.ink, 5); g.fillStyle = C.green; g.beginPath(); g.moveTo(0, -80); g.lineTo(70, -60); g.lineTo(0, -40); g.fill(); g.restore(); txt(g, 'Next level', 860, 740 + 3 * 170 - 100, { size: 22, weight: 800, color: C.green, align: 'right', alpha: fl }); }
  endWin(g);
}
// seed + sprout in the budget gap (world-space helper drawn inside road window transform by film)
export function sprout(g, x, y, k) {   // x,y = base on the bar top; k 0..1 growth
  const h = 24 + 66 * eo(k), PXs = 10; g.save(); g.fillStyle = '#14A06A';
  const n = Math.floor(h / PXs); for (let i = 0; i < n; i++) g.fillRect(x - 5, y - (i + 1) * PXs, PXs, PXs + .5);
  const leaf = (dx, dy, sz) => { for (let a = 0; a < sz; a++) for (let b = 0; b <= a; b++) { g.fillStyle = (a + b) % 3 === 0 ? '#2BCB86' : '#14A06A'; g.fillRect(x + dx * (5 + a * PXs) - (dx < 0 ? PXs : 0), y - h + dy * PXs - b * PXs + 0, PXs, PXs); } };
  if (k > .35) { const s = Math.min(1, (k - .35) / .3); leaf(-1, 4, Math.ceil(3 * s)); leaf(1, 6, Math.ceil(3 * s)); }
  if (k > .8) { g.fillStyle = '#FFD95A'; g.fillRect(x - 5, y - h - 2 * PXs, PXs, PXs); g.fillRect(x - 5 - PXs, y - h - PXs, PXs, PXs); g.fillRect(x - 5 + PXs, y - h - PXs, PXs, PXs); g.fillRect(x - 5, y - h, PXs, PXs); }
  g.restore();
}
// notification toast (drops in from above the budget bar)
export const TOAST = { x: 560, w: 560, h: 200 };
export function drawToast(g, t, wx, wy) {   // wx,wy: world coords of the toast's top-left (final)
  const drop = t < 8.12 ? (1 - eo(clamp((t - 7.74) / .4))) * -520 : 0; const out = P(t, 9.95, .35, ei); if (t < 7.74 || t > 10.35) return;
  const pressed = P(t, 9.3, .1, x => x) * (1 - P(t, 9.42, .12, x => x));
  g.save(); g.translate(wx, wy + drop - out * 160); g.globalAlpha *= (1 - out); shadow(g, 50, 24, 'rgba(4,10,40,.45)');
  fillRR(g, 0, 0, TOAST.w, TOAST.h, 30, '#fff'); noShadow(g);
  fillRR(g, 24, 28, 96, 96, 22, C.greenL); glyph(g, t > 9.35 ? 'seed' : 'seed2', 24 + 48 - 15 * 1.4, 28 + 48 - 15 * 1.4, 1.4);
  txt(g, 'NIDHI Seed Support', 140, 66, { size: 34, weight: 800 }); txt(g, 'Scheme · DST · NSTEDB', 140, 104, { size: 26, weight: 500, color: C.ink2 });
  fillRR(g, 24, 140 + 3 * pressed, 160, 46 - 3 * pressed, 23, pressed > 0 ? '#2149C4' : C.blue); txt(g, 'Explore', 104, 172 + 3 * pressed, { size: 26, weight: 800, color: '#fff', align: 'center' });
  g.restore();
}

// ---------- 4. scheme (DST) ----------
export function drawScheme(g, t, st) {
  const W = WIN.scheme; if ((st.open ?? 1) <= 0) return; beginWin(g, W, st.open ?? 1);
  // header band
  fillRR(g, 30, 90, 900, 140, 24, C.navy);
  // pillars glyph (generic building, not an emblem)
  g.fillStyle = '#7C93D6'; g.beginPath(); g.moveTo(58, 134); g.lineTo(110, 108); g.lineTo(162, 134); g.closePath(); g.fill(); for (let i = 0; i < 4; i++) fillRR(g, 66 + i * 26, 140, 14, 52, 3, '#B9C7E6'); g.fillRect(58, 194, 104, 10);
  const words = [['Department', 13.04], ['of', 13.56], ['Science', 13.72], ['&', 14.04], ['Technology', 14.18]]; let x = 196; words.forEach(([w, tt]) => { const a = P(t, tt, .2, eo); txt(g, w, x, 150, { size: 35, weight: 800, color: '#fff', alpha: a }); x += tw(g, w + ' ', { size: 35, weight: 800 }); });
  txt(g, 'Government of India · NSTEDB', 196, 186, { size: 26, weight: 500, color: '#B9C7E6', alpha: P(t, 14.6, .3) });
  txt(g, 'NIDHI Seed Support', 196, 218, { size: 30, weight: 700, color: '#FFD95A', alpha: P(t, 14.9, .3) });
  // eligibility floor + 3 gates
  fillRR(g, 30, 370, 900, 22, 11, C.surf);
  const gx = [190, 480, 770], gl = ['Registered in India', 'Innovative', 'Incubated'], gt = [16.2, 16.7, 17.2];
  gx.forEach((x, i) => { const on = t > gt[i], k = P(t, gt[i], .3, back); g.save(); g.globalAlpha *= P(t, 15.6, .3); fillRR(g, x - 54, 252, 108, 118, 16, on ? C.greenL : '#F7F8FC', on ? C.green : C.line, 3); circ(g, x, 298, 26, on ? C.green : '#fff', on ? null : C.line, 3); if (on) { g.save(); g.translate(x, 300); g.scale(k, k); check(g, 0, 0, 26, '#fff', 6); g.restore(); } txt(g, gl[i], x, 424, { size: 24, weight: 700, color: on ? C.green : C.ink2, align: 'center' }); g.restore(); });
  txt(g, 'Seed support per startup', 480, 462, { size: 30, weight: 800, color: C.ink2, align: 'center', alpha: P(t, 17.6, .4) });
  // gauge
  const g0 = P(t, 17.9, .5);
  if (g0 > 0) {
    g.save(); g.globalAlpha *= g0; const top = SCH.chartTop, bot = SCH.chartBot, x0 = SCH.colX0, x1 = SCH.colX1;
    [[0, '₹0'], [25, '₹25 lakh'], [50, '₹50 lakh'], [75, '₹75 lakh']].forEach(([v, l]) => { const y = yOfLakh(v); line(g, 150, y, x0 - 10, y, C.line, 2); txt(g, l, 140, y + 8, { size: 24, weight: 600, color: C.ink3, align: 'right' }); });
    fillRR(g, x0, top, x1 - x0, bot - top, 14, '#F7F8FC', C.line, 3);
    // typical band 0..25 lakh
    const y25 = yOfLakh(25), y10 = yOfLakh(10);
    g.save(); rr(g, x0, top, x1 - x0, bot - top, 14); g.clip(); g.fillStyle = '#BFE9D4'; g.fillRect(x0, y25, x1 - x0, bot - y25); g.fillStyle = C.green; g.fillRect(x0, y25, x1 - x0, 8); g.fillStyle = '#8ED8B6'; g.fillRect(x0, y10, x1 - x0, 6); g.restore();
    txt(g, 'Usually ₹10–25 lakh', x1 + 24, y25 + 70, { size: 28, weight: 700, color: C.green, alpha: P(t, 18.1, .3) });
    // exceptional zone: tape stripes
    const ex = P(t, 18.38, .35, back); if (t > 18.34) { g.save(); g.globalAlpha *= clamp(ex * 2); rr(g, x0 + 3, top + 3, x1 - x0 - 6, y25 - top - 6, 12); g.clip(); stripes(g, x0, top, x1 - x0, y25 - top, '#F5B800', 40, 18, .55); g.fillStyle = 'rgba(14,27,71,.06)'; g.fillRect(x0, top, x1 - x0, y25 - top); g.restore();
      const cy = top + (y25 - top) * .36; g.save(); g.translate((x0 + x1) / 2, cy); g.scale(lerp(1.6, 1, clamp(ex)), lerp(1.6, 1, clamp(ex))); g.rotate(-.04); fillRR(g, -156, -62, 312, 124, 18, C.navy); lock(g, 0, -20, 52, false, '#FFD95A'); txt(g, 'EXCEPTIONAL', 0, 30, { size: 30, weight: 900, color: '#fff', align: 'center', ls: 2 }); txt(g, 'CASES ONLY', 0, 58, { size: 30, weight: 900, color: '#FFD95A', align: 'center', ls: 2 }); g.restore(); }
    // ceiling line + number
    const ce = P(t, 19.1, .45, x => bounce(x, 7, 5)), ceL = P(t, 19.1, .3, eo);
    if (t > 19.05) { line(g, x0 - 40, top, x1 + 40 * ceL, top, C.ink, 6); g.save(); g.translate((x0 + x1) / 2, top - 120); g.scale(lerp(.4, 1, clamp(ce)), lerp(.4, 1, clamp(ce))); g.globalAlpha *= clamp((t - 19.05) * 8);
      const up = P(t, 20.0, .25, back); txt(g, 'UP TO', 0, -50 - 6 * (1 - up), { size: 44, weight: 900, color: C.red, align: 'center', ls: 8 }); line(g, -112, -34 + 2, 112, -34 + 2, C.red, 5 * clamp(up));
      txt(g, '₹1 CRORE', 0, 76, { size: 128, weight: 900, color: C.ink, align: 'center' }); g.restore();
      txt(g, '(₹100 lakh)', x1 + 24, top + 10, { size: 26, weight: 700, color: C.ink2, alpha: P(t, 19.6, .3) }); }
    // conditions
    const cd = P(t, 20.85, .4); if (cd > 0) { g.save(); g.globalAlpha *= cd; fillRR(g, 30, 1330, 900, 140, 22, C.amberL, null); txt(g, 'Through a recognised incubator', 66, 1384, { size: 32, weight: 800, color: '#8A5200' }); txt(g, 'Selection and approval rest with the incubator and DST', 66, 1430, { size: 27, weight: 600, color: '#8A5200' }); g.restore(); }
    g.restore();
  }
  endWin(g);
}

// ---------- 5. application ----------
export function drawApp(g, t, st) {
  const W = WIN.app; if ((st.open ?? 1) <= 0) return; beginWin(g, W, st.open ?? 1);
  const filled = [t > 29.9, t > 33.0, t > 33.6, t > 35.0];
  const pct = [29.9, 33.0, 33.65, 34.9].filter(x => t > x).length * 25;
  txt(g, 'AquaSense · Seed Support', 30, 128, { size: 36, weight: 800 });
  const pr = clamp(pct / 100), cx = 850, cy = 140;
  circ(g, cx, cy, 46, null, C.line, 12); g.save(); g.strokeStyle = pct >= 100 ? C.green : C.blue; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); g.stroke(); g.restore(); txt(g, Math.min(100, pct) + '%', cx, cy + 11, { size: 30, weight: 800, align: 'center' });
  const names = ['Idea & innovation', 'Problem & market', 'Budget & milestones', 'Pitch deck'];
  names.forEach((n, i) => {
    const y = 270 + i * 250, fk = [29.9, 33.0, 33.65, 34.9][i], k = P(t, fk, .5, x => x), on = t > fk;
    fillRR(g, 30, y, 900, 220, 24, on ? '#F7FAFF' : '#FBFBFD', on ? C.blue : C.line, on ? 3 : 2);
    if (!on) { g.save(); g.setLineDash([14, 12]); g.strokeStyle = '#C5CBE0'; g.lineWidth = 3; rr(g, 56, y + 78, 848, 112, 16); g.stroke(); g.restore(); txt(g, 'Required · add details', 480, y + 144, { size: 28, weight: 600, color: C.ink3, align: 'center' }); }
    txt(g, n, 60, y + 52, { size: 34, weight: 800, color: on ? C.ink : C.ink2 });
    circ(g, 880, y + 40, 20, on ? C.green : C.redL, on ? null : C.red, 3); if (on) check(g, 880, y + 41, 18, '#fff', 5, k); else txt(g, '!', 880, y + 50, { size: 28, weight: 900, color: C.red, align: 'center' });
    if (on) {
      if (i === 0) { glyph(g, 'bulb', 70, y + 92, 1.6); txt(g, 'Real-time water-quality sensing', 170, y + 140, { size: 30, weight: 700 }); txt(g, 'Low-cost probe + app', 170, y + 180, { size: 26, color: C.ink2 }); }
      if (i === 1) { const bars = [.35, .5, .7, .95]; bars.forEach((b, j) => fillRR(g, 70 + j * 62, y + 186 - 100 * b * eo(k), 44, 100 * b * eo(k), 8, j === 3 ? C.blue : '#B8C6F0')); txt(g, 'Growing demand', 360, y + 136, { size: 30, weight: 700 }); txt(g, 'Clear customer, clear gap', 360, y + 176, { size: 26, color: C.ink2 }); }
      if (i === 2) { ['Prototype', 'Testing', 'Launch'].forEach((m, j) => { const yy = y + 84 + j * 40; txt(g, m, 70, yy + 28, { size: 26, weight: 600 }); fillRR(g, 260, yy + 8, 560 * (.9 - j * .22) * eo(k), 20, 10, j === 0 ? C.green : C.blue); }); }
      if (i === 3) { for (let j = 0; j < 3; j++) { const sk = P(t, 34.95 + j * .16, .3, back); g.save(); g.translate(70 + j * 270 + 120, y + 138); g.scale(sk, sk); fillRR(g, -120, -52, 240, 120, 12, '#fff', C.line, 2); fillRR(g, -120, -52, 240, 28, 12, j === 1 ? C.blue : C.navy); fillRR(g, -100, -6, 140, 10, 5, C.line); fillRR(g, -100, 14, 190, 10, 5, C.line); g.restore(); } }
    }
  });
  // committee verdict bar
  const vy = 1300; let msg = 'Committee: waiting for the proposal', col = C.ink2, bg = C.surf;
  if (t > 30.9 && t < 33.0) { msg = 'Committee: not enough to evaluate'; col = C.red; bg = C.redL; }
  else if (t >= 33.0 && t < 35.4) { msg = 'Committee: reading the proposal…'; col = '#8A5200'; bg = C.amberL; }
  else if (t >= 35.4) { msg = 'Ready for the committee'; col = C.green; bg = C.greenL; }
  fillRR(g, 30, vy, 900, 150, 24, bg); txt(g, msg, 480, vy + 72, { size: 34, weight: 800, color: col, align: 'center' });
  txt(g, 'Seed Support Management Committee', 480, vy + 116, { size: 24, weight: 600, color: C.ink2, align: 'center' });
  endWin(g);
}
