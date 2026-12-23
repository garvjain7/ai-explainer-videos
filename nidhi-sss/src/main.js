import { C, clamp, lerp, seg, P, eo, ei, eio, back, bounce, hash, rr, fillRR, txt, tw, wrap, line, circ, check, shadow, noShadow } from './kit.js';
import { drawNib, glyph, glyphW, glyphH, burst, dust, PX } from './nib.js';
import { WIN, F, wallpaper, drawProto, drawPlan, drawRoad, drawScheme, drawApp, drawToast, sprout, SCH } from './ui.js';
import { drawEG, composer, logoMono, logoWord, IMG, EGT } from './ui2.js';
const EGT_END = EGT.end;
import { DUR, camAt, camSpeed, whipAt, nibAt, landings, PROPS, CURSOR, cursorAt, CAPS, CHAPTERS, WIPES, SPOT, buildEV, TOAST_POS } from './film.js';

const cv = document.getElementById('c'), g = cv.getContext('2d'), Q = new URLSearchParams(location.search);
export const SY = 880;
const SLOT = [WIN.road.x + 660, WIN.road.y + 610];
const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
async function boot() {
  const fonts = [['Inter', './fonts/Inter.ttf', '100 900'], ['Bricolage', './fonts/Bricolage.ttf', '200 800'], ['JetBrains', './fonts/JetBrainsMono.ttf', '100 800']];
  for (const [n, u, w] of fonts) { try { const ff = new FontFace(n, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); } catch (e) { console.warn('font', n); } }
  IMG.mono = await loadImg('./brand/eg-monogram.png'); IMG.word = await loadImg('./brand/eg-wordmark.png');
  window.READY = true;
}
const inView = (W, cam, m = 160) => !(W.x + W.w < cam.x - 540 / cam.z - m || W.x > cam.x + 540 / cam.z + m || W.y + W.h < cam.y - SY / cam.z - m || W.y > cam.y + (1920 - SY) / cam.z + m);

// ---- world ----
function world(g, t, cam) {
  wallpaper(g, cam, t);
  g.save(); g.translate(540, SY); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
  const op = (a, b) => P(t, a, b - a, x => x);
  const st = { proto: { open: 1 }, plan: { open: 1 }, road: { open: op(3.1, 3.7) }, scheme: { open: op(12.4, 13.0) }, app: { open: op(28.3, 29.0) }, eg: { open: op(35.6, 36.2) } };
  if (inView(WIN.proto, cam)) drawProto(g, t, st.proto);
  if (inView(WIN.plan, cam)) drawPlan(g, t, st.plan);
  if (inView(WIN.road, cam)) {
    drawRoad(g, t, st.road);
    const ox = WIN.road.x, oy = WIN.road.y;
    // sprout grows out of the funding gap; tag marks what it is
    if (t > 10.5) { sprout(g, SLOT[0], SLOT[1], P(t, 10.55, 1.6, x => x)); if (t > 11.9 && t < 13.4) { const k = P(t, 11.9, .3, back); g.save(); g.translate(SLOT[0] + 10, SLOT[1] + 76); g.scale(k, k); fillRR(g, -200, -30, 400, 56, 28, C.navy); txt(g, 'NIDHI Seed Support · explore', 0, 9, { size: 24, weight: 800, color: '#FFD95A', align: 'center' }); g.restore(); } }
    drawToast(g, t, TOAST_POS[0], TOAST_POS[1]);
    // the seed itself
    const nib = nibAt(t);
    if (t >= 9.35 && t < 10.56) {
      let sx, sy; const icon = [TOAST_POS[0] + 72, TOAST_POS[1] + 76];
      if (t < 9.7) { const k = eo(clamp((t - 9.35) / .35)); sx = lerp(icon[0], nib.x, k); sy = lerp(icon[1], nib.y - 262, k) - 60 * Math.sin(k * Math.PI); }
      else if (t < 10.3) { sx = nib.x; sy = nib.y - 262; }
      else { const k = ei(clamp((t - 10.3) / .25)); sx = lerp(nib.x, SLOT[0], k); sy = lerp(nib.y - 262, SLOT[1] - 24, k); }
      glyph(g, 'seed', Math.round(sx - 23), Math.round(sy - 23), 1.4);
    }
    if (t > 10.55 && t < 11.1) burst(g, SLOT[0], SLOT[1] - 10, t - 10.55, 12, 80, ['#14A06A', '#2BCB86', '#FFD95A'], 8, .5, 3);
  }
  if (inView(WIN.scheme, cam)) { drawScheme(g, t, st.scheme); if (t > 19.1 && t < 19.8) burst(g, WIN.scheme.x + 490, WIN.scheme.y + 560, t - 19.1, 16, 220, ['#F5B800', '#FFD95A', '#E5484D', '#2F5BEA'], 12, .7, 5); }
  if (inView(WIN.app, cam)) drawApp(g, t, st.app);
  if (inView(WIN.eg, cam)) drawEG(g, t, st.eg);
  // landing dust + one-off bursts
  for (const l of landings) dust(g, l.x, l.y, t - l.t);
  burst(g, WIN.plan.x + 600, WIN.plan.y + 590, t - 3.34, 14, 140, ['#14A06A', '#fff'], 10, .5, 1);
  burst(g, WIN.road.x + 735, WIN.road.y + 300, t - 25.05, 26, 260, ['#F5B800', '#2F5BEA', '#14A06A', '#E5484D', '#fff'], 12, .9, 7);
  burst(g, WIN.road.x + 880, WIN.road.y + 740 + 510, t - 28.2, 10, 90, ['#14A06A', '#fff'], 8, .5, 2);
  burst(g, WIN.eg.x + 765, WIN.eg.y + 128, t - EGT_END, 12, 110, ['#F5B800', '#fff'], 10, .6, 4);
  // Nib
  const n = nibAt(t); if (n.x != null) drawNib(g, n.x, n.y, n.pose);
  // props
  for (const [name, a, b, dx, dy, k, kind] of PROPS) if (t >= a && t < b) {
    const pop = back(clamp((t - a) / .16), 2), fade = clamp((b - t) / .15), s = k * Math.max(.01, pop) * 1.0; const fl = n.pose.flip ? -1 : 1;
    let px = n.x + dx * fl * 1.1, py = n.y + dy * 1.1; if (kind === 'work') py += (Math.floor(t * 7) % 2) * 10; if (name === 'drop') py += ((t * 40) % 20);
    g.save(); g.globalAlpha *= fade; g.translate(px, py); g.scale(s, s); glyph(g, name, -glyphW(name) / 2, -glyphH(name) / 2); g.restore();
  }
  // cursor
  const c = cursorAt(t); if (c) {
    if (c.clickAge) { const [age, cx, cy] = c.clickAge; circ(g, cx, cy, 14 + 90 * age * 2, null, `rgba(47,91,234,${1 - age * 2})`, 5 / cam.z * 1.2); }
    g.save(); g.translate(c.x, c.y); const s = (1.25 / cam.z) * (1 - .12 * c.press); g.scale(s, s); shadow(g, 10, 4, 'rgba(0,0,0,.35)');
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.lineTo(11, 36); g.lineTo(19, 55); g.lineTo(28, 51); g.lineTo(20, 33); g.lineTo(35, 33); g.closePath(); g.fillStyle = '#fff'; g.fill(); noShadow(g); g.lineWidth = 4; g.strokeStyle = C.navy; g.lineJoin = 'round'; g.stroke(); g.restore();
  }
  g.restore();
}
const toScreen = (cam, x, y) => [540 + (x - cam.x) * cam.z, SY + (y - cam.y) * cam.z];

// ---- overlays ----
function chapterPill(g, t) {
  const ch = CHAPTERS.find(c => t >= c[0] && t < c[1]); if (!ch || t > 46.4) return; const a = clamp((t - ch[0]) / .25) * clamp((ch[1] - t) / .15 + .0001);
  const label = ch[3], w = 64 + tw(g, label, { size: 28, weight: 700 }) + 40, x = 1080 - 48 - w + (1 - eo(clamp((t - ch[0]) / .3))) * 40, y = 188;
  g.save(); g.globalAlpha *= clamp(a * 1.4); fillRR(g, x, y, w, 62, 31, 'rgba(10,16,48,.62)', 'rgba(255,255,255,.28)', 2); circ(g, x + 31, y + 31, 22, C.yellow); txt(g, ch[2], x + 31, y + 41, { size: 24, weight: 800, color: C.navy, align: 'center' }); txt(g, label, x + 66, y + 41, { size: 28, weight: 700, color: '#fff' }); g.restore();
}
function caption(g, t) {
  let c = null; for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0] && t < (CAPS[i + 1] ? Math.max(CAPS[i][1] + .12, Math.min(CAPS[i + 1][0], CAPS[i][1] + .45)) : 51.5)) c = CAPS[i]; if (!c) return;
  let size = 46; const font = o => ({ size: o, weight: 700 }); while (tw(g, c[2], font(size)) > 900 && size > 32) size -= 2;
  const w = tw(g, c[2], font(size)) + 72, x = (1080 - w) / 2, y = 1520, k = clamp((t - c[0]) / .1);
  g.save(); g.globalAlpha *= k; fillRR(g, x, y + (1 - k) * 8, w, 96, 48, 'rgba(10,16,48,.74)', 'rgba(255,255,255,.22)', 2); txt(g, c[2], 540, y + 64 + (1 - k) * 8, { size, weight: 700, color: '#fff', align: 'center' }); g.restore();
}
function vignette(g, t, cam) {
  const [a, b, c, d] = SPOT; const s = t < a || t > d ? 0 : t < b ? eo((t - a) / (b - a)) : t < c ? 1 : 1 - eio((t - c) / (d - c)); if (s <= 0) return;
  const [sx, sy] = toScreen(cam, WIN.scheme.x + 490, WIN.scheme.y + 700 - 90); const gr = g.createRadialGradient(sx, sy, 190, sx, sy, 760); gr.addColorStop(0, 'rgba(8,14,44,0)'); gr.addColorStop(1, `rgba(8,14,44,${.78 * s})`); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
}
function wipe(g, t, cam) {
  for (const w of WIPES) {
    if (t < w.t0 || t > w.t1) continue; const inn = t < w.cut; const cover = inn ? eio(clamp((t - w.t0) / (w.cut - w.t0 - .06))) : 1 - eio(clamp((t - (w.cut + .04)) / (w.t1 - w.cut - .04)));
    const nb = nibAt(inn ? w.t0 : w.cut + .05); const o = inn ? toScreen(camAt(w.t0), nb.x, nb.y - 70) : [540, 420]; const B = 72;
    g.save(); for (let by = 0; by < 1920; by += B) for (let bx = 0; bx < 1080; bx += B) {
      const d = Math.hypot(bx + B / 2 - o[0], by + B / 2 - o[1]) / 1500, th = clamp(d * .75 + hash(bx * .13 + by * .71) * .25); if (cover > th) { const s = clamp((cover - th) * 5); g.fillStyle = w.col; g.fillRect(bx + B / 2 - B / 2 * s, by + B / 2 - B / 2 * s, B * s + .5, B * s + .5); }
    } g.restore();
  }
}
function endCard(g, t) {
  const t0 = 46.8; if (t < t0) return;
  const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, '#0E1B47'); bg.addColorStop(1, '#0A1233'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < 1920; y += 90) for (let x = 0; x < 1080; x += 90) g.fillRect(x, y, 4, 4); g.restore();
  const A = (a, d = .35) => P(t, a, d), pop = (a) => back(clamp((t - a) / .4), 1.6);
  // logo
  g.save(); g.globalAlpha *= A(47.0); const lk = pop(47.0); g.translate(540, 300); g.scale(lk, lk); const mw = 92 * 1.5; logoMono(g, -300, -46, 92); logoWord(g, -170, -28, 56, true); g.restore();
  // headline
  const h1 = A(47.35), h2 = A(47.55); txt(g, 'Explore NIDHI funding', 540, 470 + 30 * (1 - h1), { size: 74, weight: 800, color: '#fff', align: 'center', font: 'Bricolage', alpha: h1 });
  txt(g, 'for your startup.', 540, 556 + 30 * (1 - h2), { size: 74, weight: 800, color: C.yellow, align: 'center', font: 'Bricolage', alpha: h2 });
  // CTA pill: early, large, held
  const ck = pop(47.55); g.save(); g.translate(715, 744); const pu = t > 48.3 ? 1 + .025 * Math.sin((t - 48.3) * 6) : 1; g.scale(ck * pu, ck * pu); g.globalAlpha *= clamp((t - 47.55) * 6); shadow(g, 30, 14, 'rgba(0,0,0,.4)'); fillRR(g, -300, -62, 600, 124, 62, C.yellow); noShadow(g);
  txt(g, 'Comment', -250, 14, { size: 40, weight: 700, color: C.navy }); txt(g, '“NIDHI”', 30, 22, { size: 76, weight: 900, color: C.navy, font: 'Bricolage' }); g.restore();
  // composer (typing lands on the spoken word)
  g.save(); g.globalAlpha *= A(48.2); composer(g, 100, 905, 880, t, 50.92); g.restore();
  // Nib on the composer's top edge
  const k = 1.4, nx = 220, ny = 905; const jump = P(t, 46.95, .5, x => x); const air = (1 - jump) * -700; const fall = t < 47.45; let pose = { eyes: 'happy', mouth: 'smile', arms: t < 50.3 ? (t > 49.7 ? 'wave' : 'down') : 'up', leg: fall ? 'tuck' : 'stand', tie: true, blush: true, bob: Math.floor(t * 3.4) % 2, ph: Math.floor(t * 6) % 2 };
  if (t > 47.45 && t < 47.7) { const u = (t - 47.45) / .25, d = Math.exp(-5 * u) * Math.cos(u * 11); pose.sy = lerp(1, .8, Math.max(0, d)); pose.sx = 1 + (1 - pose.sy) * .7; }
  if (t >= 50.92) pose.arms = 'up'; if (t > 50.3 && t < 50.92) { pose.look = 'u'; pose.eyes = 'neutral'; }
  g.save(); g.translate(nx, ny + air); g.scale(k, k); drawNib(g, 0, 0, pose); if (t > 51.0) { const hk = back(clamp((t - 51.0) / .2), 2); g.save(); g.translate(120, -150); g.scale(hk, hk); glyph(g, 'heart', -28, -28, 1); g.restore(); } g.restore();
  // cursor clicks the composer
  if (t > 49.5 && t < 51.5) { const kk = eio(clamp((t - 49.6) / .6)), cx = lerp(900, 300, kk), cy = lerp(1160, 960, kk); const pr = Math.max(0, 1 - Math.abs(t - 50.3) / .1); if (t > 50.3 && t < 50.8) circ(g, 300, 960, 20 + 130 * (t - 50.3) * 2, null, `rgba(245,184,0,${1 - (t - 50.3) * 2})`, 5); g.save(); g.translate(cx, cy); g.scale(1.3 * (1 - .12 * pr), 1.3 * (1 - .12 * pr)); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.lineTo(11, 36); g.lineTo(19, 55); g.lineTo(28, 51); g.lineTo(20, 33); g.lineTo(35, 33); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = C.navy; g.stroke(); g.restore(); }
  // contacts
  const rows = [['Call', '+91 72400 22271'], ['Email', 'connect@elbowgrease.in'], ['Web', 'www.elbowgrease.in']]; rows.forEach(([a, b], i) => { const kk = A(48.5 + i * .18); g.save(); g.globalAlpha *= kk; txt(g, a, 150, 1112 + i * 78, { size: 28, weight: 700, color: C.yellow, ls: 2 }); txt(g, b, 290, 1114 + i * 78, { size: 46, weight: 700, color: '#fff' }); g.restore(); });
  // disclaimer
  const dsc = 'NIDHI Seed Support is routed through recognised incubators. Eligibility, selection and approval rest with the incubator and DST; funding is not guaranteed. Elbow Grease assists with preparation and is not affiliated with DST. AquaSense is a fictional example.';
  const ls = wrap(g, dsc, 860, { size: 25, weight: 500 }); ls.forEach((l, i) => txt(g, l, 540, 1372 + i * 36, { size: 25, weight: 500, color: '#9FB1E8', align: 'center', alpha: A(49.0) }));
}

// ---- frame ----
function frame(t) {
  g.clearRect(0, 0, 1080, 1920);
  const N = Q.get('n') ? +Q.get('n') : 1; const fast = camSpeed(t) > 1100 || whipAt(t);
  if (fast) { const S = 7, sh = .1; for (let j = 0; j < S; j++) { g.globalAlpha = 1 / (j + 1); world(g, t, camAt(t, sh * (j / (S - 1) - .5) * -1 - sh * .5 * 0 + 0)); } g.globalAlpha = 1; }
  else world(g, t, camAt(t));
  const cam = camAt(t); vignette(g, t, cam); wipe(g, t, cam); endCard(g, t); chapterPill(g, t); caption(g, t);
}
window.DUR = DUR; window.EV = buildEV(); window.TEXTS = () => []; window.READY = false;
window.render = t => frame(t);
boot();
