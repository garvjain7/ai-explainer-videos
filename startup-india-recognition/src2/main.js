// v2 page: Canvas 2D film on the locked voiceover. Contract for the Lemo-Opuscar renderer: window.render(t), DUR, EV, TEXTS, READY.
// ?n=<sub-frames> motion-blur samples (default 6; 1 = none), ?nosub=1 hides captions.
import { W, H, C, clamp, seg, rr, txt, tw, PO } from './kit.js';
import * as F from './film2.js';

const q = new URLSearchParams(location.search);
const N = Math.max(1, +(q.get('n') ?? 6)), NOSUB = q.get('nosub') === '1';
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv);
const ctx = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const oc = off.getContext('2d');

const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
function tinted(im, col) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
function crop(im) {   // trim transparent margins so layouts measure the visible mark
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let xx = 0; xx < c.width; xx += 2) if (d[(y * c.width + xx) * 4 + 3] > 8) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return o;
}

const TL = await (await fetch('./vo_final/timeline.json')).json();
await Promise.all([[500, 'PO'], [600, 'PO'], [700, 'PO'], [800, 'PO'], [600, 'JB'], [700, 'JB'], [800, 'JB']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`, '₹Aa0')));
const mono = crop(await load('./brand/eg-monogram.png')), word = crop(await load('./brand/eg-wordmark.png'));
F.init({ mono, word, wordW: tinted(word, '#FFFFFF') });

// ———— captions: short phrases, bottom safe area, keyword marked in brand yellow ————
const PH = TL.phrases.map(([a, b, s]) => ({ a: a + F.OFF, b: b + F.OFF, toks: s.split(/(\*[^*]+\*)/).filter(Boolean).flatMap(part => {
  const hi = part.startsWith('*'); return part.replace(/\*/g, '').split(/(\s+)/).filter(x => x).map(x => ({ s: x, hi })); }) }));
for (let i = 0; i < PH.length; i++) { const nx = PH[i + 1]; PH[i].e = nx ? Math.min(nx.a, PH[i].b + .25) : PH[i].b + .3; }
const CF = PO(600, 44), CX = 540, CMAX = 800, CY = 1488, CLH = 58;
function layout(p) {
  const lines = [[]]; let wsum = 0;
  for (const t of p.toks) { const ww = tw(ctx, t.s, CF); if (/^\s+$/.test(t.s)) { if (lines.at(-1).length) { lines.at(-1).push({ ...t, w: ww }); wsum += ww; } continue; }
    if (wsum + ww > CMAX && lines.at(-1).length) { while (lines.at(-1).length && /^\s+$/.test(lines.at(-1).at(-1).s)) lines.at(-1).pop(); lines.push([]); wsum = 0; }
    lines.at(-1).push({ ...t, w: ww }); wsum += ww; }
  return lines.map(l => { while (l.length && /^\s+$/.test(l.at(-1).s)) l.pop(); return { toks: l, w: l.reduce((s, t) => s + t.w, 0) }; });
}
function caption(t, out) {
  const p = PH.find(p => t >= p.a && t < p.e); if (!p || NOSUB) return;
  const pin = clamp((t - p.a) / .16), pout = clamp((p.e - t) / .12), a = Math.min(pin, pout), dy = (1 - pin) * 12;
  const dark = F.darkAt(t - F.OFF), L = layout(p), y0 = CY - (L.length - 1) * CLH / 2 + dy;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round';
  L.forEach((l, i) => {
    let x = CX - l.w / 2; const y = y0 + i * CLH;
    if (!dark) for (const tk of l.toks) { if (tk.hi && !/^\s+$/.test(tk.s)) { rr(ctx, x - 7, y - 38, tk.w + 14, 50, 9); ctx.fillStyle = C.yellow; ctx.fill(); } x += tk.w; }
    x = CX - l.w / 2;
    for (const tk of l.toks) {
      ctx.font = CF; ctx.textAlign = 'left';
      if (dark) { ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(3,7,22,.62)'; ctx.strokeText(tk.s, x, y); ctx.fillStyle = tk.hi ? C.yellow : '#fff'; }
      else { if (!tk.hi) { ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.strokeText(tk.s, x, y); } ctx.fillStyle = C.ink; }
      ctx.fillText(tk.s, x, y); x += tk.w;
    }
    out && out.push({ id: 'cap', text: l.toks.map(t => t.s).join(''), x0: CX - l.w / 2, y0: y - 40, x1: CX + l.w / 2, y1: y + 14 });
  });
  ctx.restore();
}

// ———— one frame: N sub-frames over a 180° shutter, averaged, then the caption on top ————
const SH = .5 / 30;
function frame(t) {
  if (N === 1) { F.draw(ctx, t - F.OFF); return; }
  for (let i = 0; i < N; i++) {
    const ts = t + ((i + .5) / N - .5) * SH; oc.save(); F.draw(oc, ts - F.OFF); oc.restore();
    ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
  }
}
window.DUR = F.DUR;
window.render = t => { ctx.save(); frame(t); ctx.restore(); caption(t); };
window.TEXTS = t => { const out = []; caption(t, out); return out; };
window.EV = F.events().map(e => ({ ...e, t: +(e.t + F.OFF).toFixed(3) })).filter(e => e.t >= 0);
window.render(0);
window.READY = true;
