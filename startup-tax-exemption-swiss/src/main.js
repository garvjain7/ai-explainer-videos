// Page for the Lemo-Opuscar renderer: window.render(t), DUR, EV, TEXTS, READY.  ?n=<sub-frames> motion blur · ?nosub=1
import * as FM from './film.js';
const q = new URLSearchParams(location.search), N = Math.max(1, +(q.get('n') ?? 4)), NOSUB = q.get('nosub') === '1';
const W = 1080, H = 1920;
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.appendChild(cv); const ctx = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const oc = off.getContext('2d');
await Promise.all(['300', '400', '500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Archivo`, 'Aa₹0%')));
const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
function trim(im) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let xx = 0; xx < c.width; xx += 2) if (d[(y * c.width + xx) * 4 + 3] > 8) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return o; }
function tint(im, col) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
const mono = trim(await load('./brand/eg-monogram.png')), word = trim(await load('./brand/eg-wordmark.png'));
const TL = await (await fetch('./vo/timeline.json')).json();
FM.setup(TL, { monoW: tint(mono, '#FFFFFF'), wordW: tint(word, '#FFFFFF'), mono, word });
const SH = .25 / 30;
function frame(t) {
  if (N === 1) { FM.draw(ctx, t - FM.OFF); return; }
  for (let i = 0; i < N; i++) { const ts = t + ((i + .5) / N - .5) * SH; FM.draw(oc, ts - FM.OFF); ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1; }
}
window.DUR = FM.DUR;
window.render = t => { frame(t); if (!NOSUB) FM.captions(ctx, t - FM.OFF); };
window.TEXTS = t => { const out = []; FM.captions(ctx, t - FM.OFF, out); return out; };
window.EV = FM.events().map(e => ({ ...e, t: +(e.t + FM.OFF).toFixed(3) })).filter(e => e.t >= 0);
window.render(0); window.READY = true;
