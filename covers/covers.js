// Reel covers (1080×1920), one per film, built from each film's own visuals. render(t): t∈[0,1) Startup India · [1,2) E-commerce · [2,3) Static website.
// Key content sits inside the 3:4 profile-grid crop (y 240–1680) and clear of the Reels UI.
const W = 1080, H = 1920;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const c = cv.getContext('2d');
const load = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error(s)); i.src = s; });
const F = (f, w, s) => `${w} ${s}px ${f}`;
const NAVY = '#0E1B47', Y = '#F5B800';
function trim(im) {
  const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, k.width, k.height).data; let x0 = k.width, y0 = k.height, x1 = 0, y1 = 0;
  for (let y = 0; y < k.height; y += 2) for (let xx = 0; xx < k.width; xx += 2) if (d[(y * k.width + xx) * 4 + 3] > 8) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(k, -x0, -y0); return o;
}
function tint(im, col) { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const x = k.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, k.width, k.height); return k; }
function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(s, x, y, font, col, align = 'left', ls = 0) { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'alphabetic'; c.letterSpacing = ls + 'px'; c.fillText(s, x, y); c.letterSpacing = '0px'; }
function tw(s, font, ls = 0) { c.font = font; c.letterSpacing = ls + 'px'; const w = c.measureText(s).width; c.letterSpacing = '0px'; return w; }
function shadow(fn, col = 'rgba(14,27,71,.22)', blur = 60, dy = 30) { c.save(); c.shadowColor = col; c.shadowBlur = blur; c.shadowOffsetY = dy; fn(); c.restore(); }

await Promise.all([['IS', 400], ['ISi', 400], ['DM', 500], ['MA', 600], ['IN', 600], ['IN', 700], ['PO', 600], ['PO', 700], ['PO', 800]].map(([f, w]) => document.fonts.load(`${w} 40px ${f}`, 'Aa₹≠')));
const I = {};
for (const [k, p] of Object.entries({ cards: 'src/su_cards.png', aurel: 'src/ec_aurel/t_2.jpg', volta: 'src/ec_volta/t_2.jpg', solenne: 'src/ec_solenne/t_2.jpg', daily: 'src/ec_daily/t_2.jpg',
  shila: 'src/st_site/t_1.5.jpg', shila2: 'src/st_site/v2hook_4.15.jpg', ember: 'src/st_site/t_5.5.jpg', kohra: 'src/st_site/t_8.5.jpg', ostra: 'src/st_film/t_21.3.jpg', mono: 'brand/eg-monogram.png', word: 'brand/eg-wordmark.png' })) I[k] = await load(p);
I.mono = trim(I.mono); I.word = trim(I.word); I.wordW = tint(I.word, '#FFFFFF');

// ═══════════ 1 · Startup India — "Registered ≠ Recognised" ═══════════
function startup() {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F6F7FB'); g.addColorStop(1, '#E3E7EF'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(14,27,71,.045)'; c.lineWidth = 1.5; for (let x = 0; x <= W; x += 54) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const wh = 58, ww = I.word.width * wh / I.word.height; c.drawImage(I.word, 80, 262, ww, wh);
  txt('DPIIT · 2026', 1000, 304, F('DM', 500, 26), 'rgba(14,27,71,.55)', 'right', 3);
  // kicker
  const k = 'STARTUP INDIA RECOGNITION', kf = F('DM', 500, 28), kw = tw(k, kf, 4) + 56; rr(80, 372, kw, 58, 29); c.fillStyle = NAVY; c.fill(); txt(k, 108, 411, kf, Y, 'left', 4);
  // headline: registered ≠ recognised
  txt('Registered', 74, 580, F('PO', 800, 140), NAVY, 'left', -4);
  const f2 = F('PO', 800, 136), neq = '≠ ', nw = tw(neq, f2, -4), rw = tw('Recognised', f2, -4);
  c.save(); c.translate(0, 0); c.fillStyle = Y; c.fillRect(74 + nw - 12, 628, rw + 24, 126); c.restore();
  txt(neq, 74, 740, f2, NAVY, 'left', -4); txt('Recognised', 74 + nw, 740, f2, NAVY, 'left', -4);
  // the two certificates, straight from the film
  { const k = document.createElement('canvas'); k.width = I.cards.width; k.height = I.cards.height; const x = k.getContext('2d'); x.drawImage(I.cards, 0, 0);
    x.globalCompositeOperation = 'destination-in'; const fx = x.createLinearGradient(0, 0, k.width, 0); fx.addColorStop(0, 'rgba(0,0,0,0)'); fx.addColorStop(.06, '#000'); fx.addColorStop(.94, '#000'); fx.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = fx; x.fillRect(0, 0, k.width, k.height);
    const fy = x.createLinearGradient(0, 0, 0, k.height); fy.addColorStop(0, 'rgba(0,0,0,0)'); fy.addColorStop(.08, '#000'); fy.addColorStop(.92, '#000'); fy.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = fy; x.fillRect(0, 0, k.width, k.height);
    c.drawImage(k, 30, 812, 1020, 1020 * I.cards.height / I.cards.width); }
  const yb = 812 + 1020 * I.cards.height / I.cards.width;
  // the 2026 fact
  const s1 = 'Turnover limit now ', s2 = '₹200 Cr', ff = F('PO', 700, 44), w1 = tw(s1, ff), w2 = tw(s2, ff), pw = w1 + w2 + 96;
  rr((W - pw) / 2, yb + 34, pw, 96, 48); c.fillStyle = NAVY; c.fill();
  txt(s1, (W - pw) / 2 + 48, yb + 98, ff, '#FFFFFF'); txt(s2, (W - pw) / 2 + 48 + w1, yb + 98, ff, Y);
  txt('Is your startup eligible?', W / 2, yb + 210, F('PO', 700, 52), NAVY, 'center');
}

// ═══════════ 2 · E-commerce — four stores, four identities ═══════════
function ecom() {
  c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  const gw = 6, tw2 = (W - gw) / 2, th = (H - gw) / 2;
  [['aurel', 0, 0], ['volta', 1, 0], ['solenne', 0, 1], ['daily', 1, 1]].forEach(([k, i, j]) => {
    const x = i * (tw2 + gw), y = j * (th + gw); c.save(); c.beginPath(); c.rect(x, y, tw2, th); c.clip();
    const s = Math.max(tw2 / 1080, th / 1920); c.drawImage(I[k], x + (tw2 - 1080 * s) / 2, y + (th - 1920 * s) / 2, 1080 * s, 1920 * s); c.restore(); });
  // industry tags
  [['01  FASHION', 36, 268], ['02  ELECTRONICS', 36 + tw2 + gw, 268], ['03  BEAUTY', 36, 1300], ['04  ESSENTIALS', 36 + tw2 + gw, 1300]].forEach(([s, x, y]) => {
    const f = F('DM', 500, 24), w = tw(s, f, 2) + 36; rr(x, y - 36, w, 52, 26); c.fillStyle = 'rgba(14,27,71,.88)'; c.fill(); txt(s, x + 18, y - 1, f, '#FFFFFF', 'left', 2); });
  // the question, on a navy panel
  const px = 70, py = 690, pw = W - 140, ph = 570;
  shadow(() => { rr(px, py, pw, ph, 36); c.fillStyle = NAVY; c.fill(); }, 'rgba(0,0,0,.45)', 70, 30);
  rr(px, py, pw, ph, 36); c.strokeStyle = 'rgba(245,184,0,.9)'; c.lineWidth = 4; c.stroke();
  txt('CUSTOM E-COMMERCE WEBSITES', W / 2, py + 92, F('DM', 500, 28), Y, 'center', 4);
  txt('Every store is different.', W / 2, py + 216, F('PO', 800, 70), '#FFFFFF', 'center', -1);
  txt('Why should the', W / 2, py + 316, F('PO', 800, 70), '#FFFFFF', 'center', -1);
  txt('websites look the same?', W / 2, py + 416, F('PO', 800, 70), Y, 'center', -1);
  const wh = 40, ww = I.wordW.width * wh / I.wordW.height; c.drawImage(I.wordW, (W - ww) / 2, py + ph - 70, ww, wh);
}

// ═══════════ 3 · Static website — "your first impression" ═══════════
function stat(v2 = false) {
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#F5F1EA'); g.addColorStop(1, '#E6DFD3'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(W * .75, 300, 50, W * .75, 300, 1100); r.addColorStop(0, 'rgba(255,252,245,.7)'); r.addColorStop(1, 'rgba(255,252,245,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H);
  // paper grain
  const d = c.getImageData(0, 0, W, H), p = d.data; let s = 7; for (let i = 0; i < p.length; i += 4) { s = (s * 16807) % 2147483647; const n = (s / 2147483647 - .5) * 10; p[i] += n; p[i + 1] += n; p[i + 2] += n; } c.putImageData(d, 0, 0);
  txt('STATIC WEBSITE DESIGN', 80, 300, F('DM', 500, 28), '#7A6650', 'left', 6); c.fillStyle = '#B4532A'; c.fillRect(80, 322, 64, 4);
  const mh = 54, mw = I.mono.width * mh / I.mono.height; c.drawImage(I.mono, W - 80 - mw, 256, mw, mh);
  // letterpress headline: ink pressed into the sheet
  const press = (str, x, y, font) => { c.save(); c.font = font; c.textAlign = 'left';
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(str, x + 2, y + 3); c.fillStyle = 'rgba(60,40,20,.35)'; c.fillText(str, x - 1.5, y - 2); c.fillStyle = '#1D1A16'; c.fillText(str, x, y); c.restore(); };
  press('Your website is', 76, 470, F('IS', 400, 110));
  press('your first', 76, 590, F('IS', 400, 110));
  c.save(); c.font = F('ISi', 400, 176); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('impression.', 68, 763); c.fillStyle = '#B4532A'; c.fillText('impression.', 66, 760); c.restore();
  // a fan of four art-directed sites from the film
  const cards = [[v2 ? 'shila2' : 'shila', -12, 235, 1275], ['ember', -4, 425, 1225], ['ostra', 4, 650, 1225], ['kohra', 12, 845, 1275]];
  const cw = 340, ch = 604;
  cards.forEach(([k, a, x, y]) => { c.save(); c.translate(x, y); c.rotate(a * Math.PI / 180);
    shadow(() => { rr(-cw / 2, -ch / 2, cw, ch, 26); c.fillStyle = '#000'; c.fill(); }, 'rgba(40,28,14,.35)', 50, 26);
    rr(-cw / 2, -ch / 2, cw, ch, 26); c.clip(); const sc = cw / 1080; c.drawImage(I[k], -cw / 2, -ch / 2, 1080 * sc, 1920 * sc); c.restore(); });
  txt('Make that impression count.', W / 2, 1668, F('ISi', 400, 58), '#1D1A16', 'center');
}

const COVERS = [startup, ecom, () => stat(false), () => stat(true)];
window.DUR = 4; window.EV = []; window.TEXTS = () => [];
window.render = t => { c.save(); COVERS[Math.min(3, Math.floor(t))](); c.restore(); };
window.render(0); window.READY = true;
