// Elbow Grease window (the four services as four different interactions) and the comment composer / end card.
import { C, clamp, lerp, seg, P, eo, ei, eio, back, bounce, hash, rr, fillRR, txt, tw, line, circ, check, shadow, noShadow, stripes } from './kit.js';
import { WIN, TB } from './ui.js';
import { glyph, burst } from './nib.js';
export const IMG = {};
const trim = (im, b) => ({ im, b });

function beginWin(g, W, open, title) {
  g.save(); const s = lerp(.92, 1, eo(open)); g.translate(W.x + W.w / 2, W.y + W.h / 2); g.scale(s, s); g.translate(-W.w / 2, -W.h / 2); g.globalAlpha *= clamp(open * 1.6);
  shadow(g, 70, 34); fillRR(g, 0, 0, W.w, W.h, 28, '#FFFFFF'); noShadow(g);
  g.save(); rr(g, 0, 0, W.w, W.h, 28); g.clip(); g.fillStyle = '#EEF1F9'; g.fillRect(0, 0, W.w, TB); g.fillStyle = '#E1E5F0'; g.fillRect(0, TB - 2, W.w, 2); g.restore();
  circ(g, 40, 32, 9, '#FF6159'); circ(g, 70, 32, 9, '#FFBD2E'); circ(g, 100, 32, 9, '#28C941');
  txt(g, title, W.w / 2, 42, { size: 26, weight: 600, color: C.ink2, align: 'center' });
}
export function logoMono(g, x, y, h, a = 1) { const im = IMG.mono; if (!im) return; const b = [89, 29, 1216, 831], s = h / (b[3] - b[1]); g.save(); g.globalAlpha *= a; g.drawImage(im, b[0], b[1], b[2] - b[0], b[3] - b[1], x, y, (b[2] - b[0]) * s, h); g.restore(); return (b[2] - b[0]) * s; }
export function logoWord(g, x, y, h, white = false, a = 1) {
  const im = IMG.word; if (!im) return 0; const b = [56, 144, 1544, 406], s = h / (b[3] - b[1]), w = (b[2] - b[0]) * s;
  if (!white) { g.save(); g.globalAlpha *= a; g.drawImage(im, b[0], b[1], b[2] - b[0], b[3] - b[1], x, y, w, h); g.restore(); return w; }
  const k = IMG.wordWhite || (IMG.wordWhite = (() => { const c = document.createElement('canvas'); c.width = b[2] - b[0]; c.height = b[3] - b[1]; const q = c.getContext('2d'); q.drawImage(im, b[0], b[1], c.width, c.height, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); return c; })());
  g.save(); g.globalAlpha *= a; g.drawImage(k, x, y, w, h); g.restore(); return w;
}

export const EGT = { s: [37.85, 39.12, 40.45, 41.84], end: 42.9 };
export const packetX = t => lerp(150, 760, eio(clamp((t - 40.55) / .75)));
export function drawEG(g, t, st) {
  const W = WIN.eg; if ((st.open ?? 1) <= 0) return; beginWin(g, W, st.open ?? 1, 'Funding Journey');
  // header
  const hk = P(t, 36.3, .5, back); g.save(); g.translate(30, 96); g.scale(hk, hk); logoMono(g, 0, 0, 84); logoWord(g, 120, 12, 52); g.restore();
  { const rk = P(t, EGT.end, .4, back), rd = t > EGT.end; g.save(); g.translate(765, 128); g.scale(rd ? lerp(1, 1, rk) : 1, rd ? lerp(1, 1, rk) : 1); fillRR(g, -165, -28, 330, 56, 28, rd ? C.green : C.navy); txt(g, rd ? 'Prepared to apply' : 'Guided journey', 0, 10, { size: 28, weight: 800, color: rd ? '#fff' : '#FFD95A', align: 'center' }); g.restore(); }
  txt(g, 'from the right incubator to the interview', 30, 214, { size: 28, weight: 600, color: C.ink2, alpha: P(t, 36.7, .3) });
  const prog = clamp((t - 37.8) / 5.0);
  line(g, 70, 290, 70, 250 + 3 * 380 + 40, C.line, 6); line(g, 70, 290, 70, 290 + (250 + 3 * 380 + 40 - 290) * prog, C.blue, 6);
  const titles = ['Incubator selection', 'Pitch deck preparation', 'Application submission', 'Interview grooming'];
  titles.forEach((n, i) => {
    const y0 = 250 + i * 380, on = t > EGT.s[i] - .1, done = t > (i < 3 ? EGT.s[i + 1] - .15 : EGT.end);
    circ(g, 70, y0 + 40, 30, done ? C.green : on ? C.blue : '#D8DCE9'); if (done) check(g, 70, y0 + 42, 26, '#fff', 6); else txt(g, (i + 1) + '', 70, y0 + 52, { size: 34, weight: 800, color: '#fff', align: 'center' });
    txt(g, n, 122, y0 + 54, { size: 40, weight: 800, color: on ? C.ink : C.ink3 });
    const px = 112, pw = 818, py = y0 + 84, ph = 270; fillRR(g, px, py, pw, ph, 22, on ? '#F6F8FE' : '#FAFAFD', on ? '#CFD9F7' : C.line, 2);
    if (i === 0) {   // match the startup to the right incubator
      const names = [['Hydro-Tech TBI', 'Water & environment'], ['AgriFood STEP', 'Agri & food'], ['MedDevice TBI', 'Healthcare']];
      const sc = clamp((t - 37.95) / .6), chosen = t > 38.55;
      names.forEach(([a, b], r) => {
        const ry = py + 18 + r * 80, hot = r === 0 ? chosen : false, scan = !chosen && on && Math.floor(sc * 3) === r && sc < 1;
        fillRR(g, px + 20, ry, pw - 40, 68, 16, hot ? C.greenL : scan ? C.blueL : '#fff', hot ? C.green : C.line, hot ? 3 : 2);
        txt(g, a, px + 44, ry + 31, { size: 28, weight: 800, color: on ? C.ink : C.ink3 }); txt(g, b, px + 44, ry + 58, { size: 22, weight: 500, color: C.ink2 });
        if (hot) { txt(g, 'Best sector fit', px + pw - 44, ry + 44, { size: 26, weight: 800, color: C.green, align: 'right' }); }
        else { const f = [.9, .35, .2][r] * (on ? clamp((t - 38.0 - r * .1) / .5) : 0); fillRR(g, px + pw - 250, ry + 26, 200, 16, 8, C.line); fillRR(g, px + pw - 250, ry + 26, 200 * f * (chosen ? .6 : 1), 16, 8, '#9DB2F3'); }
      });
      // startup token slides to the chosen row
      const tk = eo(clamp((t - 38.2) / .45)); const tx = lerp(px + 380, px + 400, 0), ty = lerp(py + 8, py + 18, tk);
      if (on) { g.save(); g.globalAlpha *= clamp((t - 37.9) * 6); fillRR(g, px + pw - 330 - 150 * 0, py + 18 + 0 * 80 + 12, 0, 0, 1); g.restore(); }
    }
    if (i === 1) {   // deck: draft -> polished by a sweeping polish pass
      for (let j = 0; j < 3; j++) {
        const sx = px + 30 + j * 262, sy = py + 40, w = 236, h = 150, ps = 39.2 + j * .26, k = clamp((t - ps) / .3), pol = k >= 1;
        g.save(); fillRR(g, sx, sy, w, h, 14, '#fff', pol ? '#9DB2F3' : C.line, 2);
        if (!pol) { g.save(); g.translate(sx + w / 2, sy + h / 2); g.rotate(on ? Math.sin(t * 9 + j) * .01 : 0); g.translate(-w / 2, -h / 2); for (let r = 0; r < 4; r++) fillRR(g, 16, 18 + r * 28, (r % 2 ? 140 : 190) * (.7 + .3 * hash(j * 7 + r)), 14, 7, '#E3E6F0'); g.restore(); }
        else { fillRR(g, sx, sy, w, 40, 14, [C.navy, C.blue, C.navy][j]); g.fillStyle = '#fff'; g.fillRect(sx, sy + 26, w, 14); fillRR(g, sx + 16, sy + 58, 120, 12, 6, C.line); [.4, .65, .9].forEach((b, q) => fillRR(g, sx + 150 + q * 24, sy + 130 - 60 * b, 16, 60 * b, 4, q === 2 ? C.blue : '#B8C6F0')); fillRR(g, sx + 16, sy + 84, 100, 12, 6, C.line); }
        if (k > 0 && k < 1) { g.save(); rr(g, sx, sy, w, h, 14); g.clip(); const gr = g.createLinearGradient(sx + w * k - 60, 0, sx + w * k + 60, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(160,190,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(sx, sy, w, h); g.restore(); }
        g.restore(); if (t > ps + .3 && t < ps + .8) burst(g, sx + w - 20, sy + 12, t - ps - .3, 6, 40, ['#FFD95A', '#fff'], 8, .5, j);
      }
      txt(g, t > 40.1 ? 'Deck ready to present' : 'Draft → polished', px + 30, py + 236, { size: 26, weight: 700, color: t > 40.1 ? C.green : C.ink2 });
    }
    if (i === 2) {   // proposal travels to the incubator inbox
      fillRR(g, px + 30, py + 38, 150, 190, 16, '#fff', C.line, 2); for (let r = 0; r < 5; r++) fillRR(g, px + 48, py + 60 + r * 28, 114, 10, 5, C.line); txt(g, 'Proposal', px + 105, py + 214, { size: 22, weight: 700, color: C.ink2, align: 'center' });
      fillRR(g, px + pw - 190, py + 70, 160, 120, 16, '#fff', C.line, 2); g.strokeStyle = C.ink3; g.lineWidth = 4; g.beginPath(); g.moveTo(px + pw - 186, py + 78); g.lineTo(px + pw - 110, py + 140); g.lineTo(px + pw - 34, py + 78); g.stroke(); txt(g, 'Incubator', px + pw - 110, py + 214, { size: 22, weight: 700, color: C.ink2, align: 'center' });
      const k = clamp((t - 40.55) / .75), sent = t > 41.35; line(g, px + 200, py + 130, px + pw - 210, py + 130, C.line, 10); line(g, px + 200, py + 130, px + 200 + (pw - 410) * eio(k), py + 130, C.blue, 10);
      if (!sent) { const x = packetX(t) + px - 30; fillRR(g, x, py + 98, 78, 62, 12, C.blue); txt(g, 'PDF', x + 39, py + 140, { size: 24, weight: 900, color: '#fff', align: 'center' }); }
      if (sent) { const kk = P(t, 41.35, .3, back); g.save(); g.translate(px + pw / 2, py + 224); g.scale(kk, kk); fillRR(g, -170, -28, 340, 52, 26, C.greenL); txt(g, 'Submitted · receipt sent', 0, 8, { size: 26, weight: 800, color: C.green, align: 'center' }); g.restore(); }
    }
    if (i === 3) {   // mock panel interview
      const q = P(t, 41.95, .3, back);
      for (let j = 0; j < 3; j++) { const x = px + 30 + j * 262; fillRR(g, x, py + 24, 236, 108, 16, '#E8ECF8'); circ(g, x + 118, py + 62, 24, '#B6C0DD'); g.fillStyle = '#B6C0DD'; g.beginPath(); g.ellipse(x + 118, py + 130, 44, 34, 0, Math.PI, 0); g.fill(); txt(g, 'Panel ' + (j + 1), x + 118, py + 122, { size: 20, weight: 700, color: C.ink2, align: 'center' }); }
      if (t > 41.9) { g.save(); g.translate(px + 400, py + 150); g.scale(q, q); fillRR(g, -170, -26, 340, 48, 24, C.navy); txt(g, '“Why this startup?”', 0, 8, { size: 26, weight: 700, color: '#fff', align: 'center' }); g.restore(); }
      const cf = lerp(.3, .92, eio(clamp((t - 42.0) / .6))); txt(g, 'Confidence', px + 30, py + 236, { size: 24, weight: 700, color: C.ink2 }); fillRR(g, px + 190, py + 218, 560, 22, 11, C.line); fillRR(g, px + 190, py + 218, 560 * cf, 22, 11, cf > .8 ? C.green : C.blue);
    }
  });

  // Elbow Grease travels down the rail with the journey (professional support at every step)
  if (t > 43.0 && t < 46.7) {
    const u = clamp((t - 43.1) / 3.1), ry = lerp(290, 290 + 3 * 380, eio(u)), a = clamp((t - 43.0) * 4) * clamp((46.7 - t) * 4);
    g.save(); g.globalAlpha *= a; line(g, 70, 290, 70, ry, C.yellow, 10);
    titles.forEach((n, i) => { const y0 = 250 + i * 380, d = ry - (y0 + 40); if (d > -20) { const k = clamp((d + 20) / 140); fillRR(g, 122, y0 + 64, tw(g, n, { size: 40, weight: 800 }) * k, 7, 3, C.yellow); } });
    circ(g, 70, ry, 40, '#fff', C.yellow, 8); const w = 48; logoMono(g, 70 - w * .72 / 1, ry - 16, 32); g.restore();
  }
  g.restore();
}

// comment composer used on the end card
export function composer(g, x, y, w, t, typedFrom) {
  fillRR(g, x, y, w, 96, 48, '#fff'); circ(g, x + 48, y + 48, 26, C.yellow); circ(g, x + 48, y + 48, 26, null, C.navy, 3);
  const word = 'NIDHI'; const n = clamp(Math.floor((t - typedFrom) / .075) + 1, 0, 5); const s = t >= typedFrom ? word.slice(0, n) : '';
  if (!s) txt(g, 'Add a comment…', x + 96, y + 62, { size: 34, weight: 500, color: C.ink3 }); else txt(g, s, x + 96, y + 62, { size: 38, weight: 800, color: C.ink });
  const caret = Math.floor(t * 2.2) % 2 === 0; if (caret && t < typedFrom + .9) g.fillRect(x + 96 + (s ? tw(g, s, { size: 38, weight: 800 }) : 0) + 3, y + 28, 3, 40);
  fillRR(g, x + w - 150, y + 20, 124, 56, 28, s.length >= 5 ? C.blue : '#C9D2F2'); txt(g, 'Post', x + w - 88, y + 58, { size: 28, weight: 800, color: '#fff', align: 'center' });
}
