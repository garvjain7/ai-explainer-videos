// Page for the Lemo-Opuscar renderer: window.render(t), DUR, EV, TEXTS, READY.
// ?n=<sub-frames> motion blur samples (default 6; 1 = none) · ?nosub=1 hides captions · ?store=<name> previews one storefront
import { W, H, clamp, F, tw, mix } from './kit.js';
import * as S from './stores.js';
import * as FM from './film.js';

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

const TL = await (await fetch('./vo/timeline.json')).json();
const fams = [['IN', 400], ['IN', 500], ['IN', 600], ['IN', 700], ['SG', 600], ['SG', 700], ['BO', 500], ['BO', 600], ['BOi', 400], ['FR', 600], ['FRi', 400], ['FRi', 500], ['BR', 700], ['BR', 800], ['JB', 600], ['PO', 600], ['PO', 700], ['PO', 800]];
await Promise.all(fams.map(([f, w]) => document.fonts.load(`${w} 40px ${f}`, 'Aa₹0—')));
const PH = ['fa_hero', 'fa_2', 'fa_3', 'fa_coat', 'fa_knit', 'fa_stack', 'fa_pouch', 'el_phones', 'el_buds', 'el_white', 'be_jar', 'be_serum', 'be_cream', 'be_amber', 'es_juice', 'es_juice2', 'es_crate', 'es_fruit', 'es_veg', 'es_orange'];
const imgs = {}; await Promise.all(PH.map(async k => { imgs[k] = await load(`./assets/photos/${k}.jpg`); }));
imgs.el_cut = await load('./assets/cut/el_white2.png'); imgs.hook = await load('./assets/cut/hk_bottle.png');
const mono = trim(await load('./brand/eg-monogram.png')), word = trim(await load('./brand/eg-wordmark.png'));
imgs.mono = mono; imgs.word = word; imgs.wordW = tint(word, '#FFFFFF');
S.setImages(imgs); FM.init(imgs);

// ———— captions: short phrases, lower safe area, keyword in the active scene's accent ————
const PH2 = TL.phrases.map(([a, b, s]) => ({ a: a + FM.OFF, b: b + FM.OFF, toks: s.split(/(\*[^*]+\*)/).filter(Boolean).flatMap(part => {
  const hi = part.startsWith('*'); return part.replace(/\*/g, '').split(/(\s+)/).filter(x => x).map(x => ({ s: x, hi })); }) }));
for (let i = 0; i < PH2.length; i++) { const nx = PH2[i + 1]; PH2[i].e = nx ? Math.min(nx.a, PH2[i].b + .25) : PH2[i].b + .3; }
const CF = F('IN', 600, 44), CX = 540, CMAX = 820, CY = 1530, CLH = 58;
function layout(p) {
  const lines = [[]]; let wsum = 0;
  for (const t of p.toks) { const ww = tw(ctx, t.s, CF); if (/^\s+$/.test(t.s)) { if (lines.at(-1).length) { lines.at(-1).push({ ...t, w: ww }); wsum += ww; } continue; }
    if (wsum + ww > CMAX && lines.at(-1).length) { while (lines.at(-1).length && /^\s+$/.test(lines.at(-1).at(-1).s)) lines.at(-1).pop(); lines.push([]); wsum = 0; }
    lines.at(-1).push({ ...t, w: ww }); wsum += ww; }
  return lines.map(l => { while (l.length && /^\s+$/.test(l.at(-1).s)) l.pop(); return { toks: l, w: l.reduce((s, t) => s + t.w, 0) }; });
}
function caption(t, out) {
  const p = PH2.find(p => t >= p.a && t < p.e); if (!p || NOSUB) return;
  const st = FM.capStyle(t - FM.OFF); if (st.hide) return;
  const pin = clamp((t - p.a) / .14), pout = clamp((p.e - t) / .1), a = Math.min(pin, pout), dy = (1 - pin) * 10;
  const L = layout(p), y0 = CY - (L.length - 1) * CLH / 2 + dy;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.font = CF; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  L.forEach((l, i) => {
    let x = CX - l.w / 2; const y = y0 + i * CLH;
    for (const tk of l.toks) {
      if (st.dark) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.strokeText(tk.s, x, y); ctx.shadowBlur = 0; ctx.fillStyle = tk.hi ? st.accent : '#FFFFFF'; }
      else { ctx.shadowColor = 'rgba(255,255,255,.6)'; ctx.shadowBlur = 10; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.88)'; ctx.strokeText(tk.s, x, y); ctx.shadowBlur = 0; ctx.fillStyle = tk.hi ? st.accent : st.ink ?? '#17120E'; }
      ctx.fillText(tk.s, x, y); x += tk.w;
    }
    out && out.push({ id: 'cap', text: l.toks.map(t => t.s).join(''), x0: CX - l.w / 2, y0: y - 40, x1: CX + l.w / 2, y1: y + 14 });
  });
  ctx.restore();
}
const SH = .25 / 30;   // 90° shutter: crisp, with just enough blur to smooth fast moves
function frame(t) {
  if (N === 1) { FM.draw(ctx, t - FM.OFF); return; }
  for (let i = 0; i < N; i++) {
    const ts = t + ((i + .5) / N - .5) * SH; oc.save(); FM.draw(oc, ts - FM.OFF); oc.restore();
    ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
  }
}
const store = q.get('store');
window.DUR = FM.DUR;
window.render = store ? (t => { ctx.save(); S.STORES[store](ctx, { t }); ctx.restore(); }) : (t => { ctx.save(); frame(t); ctx.restore(); caption(t); });
window.TEXTS = t => { const out = []; caption(t, out); return out; };
window.EV = FM.events().map(e => ({ ...e, t: +(e.t + FM.OFF).toFixed(3) })).filter(e => e.t >= 0);
window.render(0);
window.READY = true;
