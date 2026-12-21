// Page for the Lemo-Opuscar renderer: window.render(t), DUR, EV, TEXTS, READY.
// ?n=<sub-frames> motion blur (default 6) · ?nosub=1 hides captions · ?ss=<ssaa> 3D supersampling · ?site=<name> previews one site design
import { W, H, clamp, F, tw, rr } from './kit.js';
import * as S from './sites.js';
import { initStage } from './stage.js';

const q = new URLSearchParams(location.search);
const N = Math.max(1, +(q.get('n') ?? 6)), NOSUB = q.get('nosub') === '1';
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const ctx = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const oc = off.getContext('2d');
const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
function trim(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let xx = 0; xx < c.width; xx += 2) if (d[(y * c.width + xx) * 4 + 3] > 8) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return o;
}
function tint(im, col) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }

const fams = [['IS', 400], ['ISi', 400], ['SY', 800], ['AR', 800], ['MA', 500], ['MA', 600], ['MA', 700], ['DM', 400], ['DM', 500], ['PO', 600], ['IN', 600], ['IN', 700]];
await Promise.all(fams.map(([f, w]) => document.fonts.load(`${w} 40px ${f}`, 'Aa₹0—')));
await document.fonts.load('extra-condensed 800 40px AR', 'A'); await document.fonts.load('semi-condensed 800 40px AR', 'A');
const PH = ['sh_corridor', 'sh_facade', 'sh_slats', 'er_plates', 'er_bowl', 'er_plate2', 'ko_valley', 'ko_ranges', 'os_pair', 'os_flask', 'os_bowl'];
const imgs = {}; await Promise.all(PH.map(async k => { imgs[k] = await load(`./assets/photos/${k}.jpg`); }));
const mono = trim(await load('./brand/eg-monogram.png')), word = trim(await load('./brand/eg-wordmark.png'));
imgs.mono = mono; imgs.word = word; imgs.wordW = tint(word, '#FFFFFF'); imgs.monoW = tint(mono, '#FFFFFF');
S.setImages(imgs);

const site = q.get('site');
if (site) {
  // design preview: one site per frame, scaled to fit 1080×1920
  const pv = document.createElement('canvas'), px = pv.getContext('2d');
  const show = (w, h, fn) => { pv.width = w; pv.height = h; fn(px); ctx.fillStyle = '#777'; ctx.fillRect(0, 0, W, H); const s = Math.min(W / w, H / h); ctx.drawImage(pv, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s); };
  const V = {
    shilaM: () => show(1080, 3200, c => S.shilaM(c)), shilaHero: () => show(1080, 1920, c => S.shilaM(c)),
    shilaD: () => show(1600, 1000, c => S.shilaD(c, 'all', { cur: { x: 1300, y: 600 } })),
    services: () => show(1080, 960, c => S.shilaServices(c, 1080, 960, { hover: 1, cur: { x: 560, y: 420 }, img: 1 })),
    emberM: () => show(1080, 3600, c => S.emberM(c, { tab: .4 })), emberHero: () => show(1080, 1920, c => S.emberM(c)),
    emberType: () => show(2400, 1200, c => S.emberType(c)),
    kohraHero0: () => show(1080, 1920, c => S.kohraHero(c, { open: 0, t: 1 })), kohraHero: () => show(1080, 1920, c => S.kohraHero(c, { open: 1, head: 1, t: 1 })),
    kohraD: () => show(1600, 1300, c => S.kohraR(c, 0)), kohraMid: () => show(1600, 1300, c => S.kohraR(c, .5)), kohraM: () => show(1600, 1300, c => S.kohraR(c, 1)),
    ostraD: () => show(1600, 1000, c => S.ostraD(c, { bottleImg: 1 })), ostraMenu: () => show(1600, 1000, c => S.ostraD(c, { menu: 1, hoverItem: 1, img: 1 })),
    ostraProduct: () => show(1080, 960, c => S.ostraProduct(c, 1080, 960, { sw: 0 })),
    tpl: () => show(1600, 1000, c => S.tplD(c)),
  };
  const keys = Object.keys(V);
  window.DUR = keys.length; window.EV = []; window.TEXTS = () => [];
  window.render = t => V[keys[Math.min(keys.length - 1, Math.floor(t))]]();
  window.render(0); window.READY = true;
} else {
  initStage(+(q.get('ss') ?? 1.5));
  const FM = await import('./film.js');
  await FM.init(imgs);
  const TL = await (await fetch('./vo/timeline.json')).json();
  // ———— captions: Poppins SemiBold 44, no box, lower safe area, keyword in the scene's accent ————
  const PH2 = TL.phrases.map(([a, b, s]) => ({ a: a + FM.OFF, b: b + FM.OFF, toks: s.split(/(\*[^*]+\*)/).filter(Boolean).flatMap(part => {
    const hi = part.startsWith('*'); return part.replace(/\*/g, '').split(/(\s+)/).filter(x => x).map(x => ({ s: x, hi })); }) }));
  for (let i = 0; i < PH2.length; i++) { const nx = PH2[i + 1]; PH2[i].e = nx ? (nx.a - PH2[i].b < .7 ? nx.a : PH2[i].b + .3) : PH2[i].b + .3; }   // short gaps: hold, never dip
  const CF = F('PO', 600, 44), CX = 540, CMAX = 800, CLH = 58, CY0 = 1490;   // fixed, centred, inside the Reels safe area
  const layout1 = (p, CMAX) => {
    const lines = [[]]; let wsum = 0;
    for (const t of p.toks) { const ww = tw(ctx, t.s, CF); if (/^\s+$/.test(t.s)) { if (lines.at(-1).length) { lines.at(-1).push({ ...t, w: ww }); wsum += ww; } continue; }
      if (wsum + ww > CMAX && lines.at(-1).length) { while (lines.at(-1).length && /^\s+$/.test(lines.at(-1).at(-1).s)) lines.at(-1).pop(); lines.push([]); wsum = 0; }
      lines.at(-1).push({ ...t, w: ww }); wsum += ww; }
    return lines.map(l => { while (l.length && /^\s+$/.test(l.at(-1).s)) l.pop(); return { toks: l, w: l.reduce((s, t) => s + t.w, 0) }; });
  };
  // balanced wrap: no one-word orphans on the second line
  const LC = new Map(); const layout = p => LC.get(p) ?? (LC.set(p, layout0(p)), LC.get(p));
  const layout0 = p => { const L = layout1(p, CMAX); if (L.length < 2) return L; const tot = L.reduce((s, l) => s + l.w, 0);
    for (let m = tot / L.length; m <= CMAX; m += 20) { const B = layout1(p, m); if (B.length === L.length) return B; } return L; };
  const BK = document.createElement('canvas'); BK.width = W; BK.height = 420; const bk = BK.getContext('2d');
  const caption = (t, out) => {
    const p = PH2.find(p => t >= p.a && t < p.e); if (!p || NOSUB) return;
    const st = FM.capStyle(t - FM.OFF); if (st.hide) return;
    const pin = clamp((t - p.a) / .14), pout = clamp((p.e - t) / .1), a = Math.min(pin, pout), dy = (1 - pin) * 8;
    const L = layout(p), y0 = CY0 - (L.length - 1) * CLH / 2;
    // frosted backing: blurred copy of the frame + a tint, so busy UI lines and photos never fight the words
    const mw = Math.max(...L.map(l => l.w)), bw = mw + 64, bh = L.length * CLH + 34, bx = CX - bw / 2, by = y0 - 44 - 17;
    if (a > 0) {
      bk.clearRect(0, 0, W, 420); bk.filter = 'blur(18px)'; bk.drawImage(cv, 0, by - 60, W, bh + 120, 0, 0, W, bh + 120); bk.filter = 'none';
      ctx.save(); ctx.globalAlpha = a; rr(ctx, bx, by, bw, bh, 26); ctx.clip();
      ctx.drawImage(BK, 0, 60, W, bh, 0, by, W, bh);
      ctx.fillStyle = st.dark ? 'rgba(14,12,10,.58)' : 'rgba(252,249,243,.80)'; ctx.fillRect(bx, by, bw, bh);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = a * .5; rr(ctx, bx + .5, by + .5, bw - 1, bh - 1, 26); ctx.lineWidth = 1; ctx.strokeStyle = st.dark ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.08)'; ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = a; ctx.font = CF; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    L.forEach((l, i) => {
      let x = CX - l.w / 2; const y = y0 + i * CLH + dy;
      for (const tk of l.toks) { ctx.fillStyle = tk.hi ? st.accent : (st.dark ? '#FFFFFF' : (st.ink ?? '#16130F')); ctx.fillText(tk.s, x, y); x += tk.w; }
      out && out.push({ id: 'cap', text: l.toks.map(t => t.s).join(''), x0: CX - l.w / 2, y0: y - 40, x1: CX + l.w / 2, y1: y + 14 });
    });
    ctx.restore();
  };
  const SH = .25 / 30;
  const frame = t => {
    if (N === 1) { ctx.save(); FM.draw(ctx, t - FM.OFF); ctx.restore(); return; }
    for (let i = 0; i < N; i++) {
      const ts = t + ((i + .5) / N - .5) * SH; oc.save(); FM.draw(oc, ts - FM.OFF); oc.restore();
      ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
    }
  };
  window.DUR = FM.DUR;
  window.render = t => { frame(t); caption(t); };
  window.TEXTS = t => { const out = []; caption(t, out); return out; };
  window.EV = FM.events().map(e => ({ ...e, t: +(e.t + FM.OFF).toFixed(3) })).filter(e => e.t >= 0);
  window.render(0);
  window.READY = true;
}
