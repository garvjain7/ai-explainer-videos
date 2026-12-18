// Captions (DOM, always crisp): phrase cues built by audio/vo_timeline.py from the voice, one keyword per cue in brand yellow.
import { seg, eo } from '/core/lib.js';

export function makeSubs(CUES) {
  const host = document.getElementById('sub'), box = host.querySelector('.box');
  let cur = -2;
  const clean = new URLSearchParams(location.search).has('nosub');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = c => { let s = esc(c.text); for (const k of c.hi || []) s = s.replace(esc(k), `<b>${esc(k)}</b>`); return s; };
  function render(t) {
    if (clean) { host.style.display = 'none'; return; }
    let i = -1; for (let k = 0; k < CUES.length; k++) if (t >= CUES[k].t0 && t < CUES[k].t1) i = k;
    if (i !== cur) { cur = i; if (i >= 0) box.innerHTML = html(CUES[i]); }
    if (i >= 0) {
      const c = CUES[i], a = eo(seg(t, c.t0, c.t0 + .12)), out = c.last ? 1 - seg(t, c.t1 - .15, c.t1) : 1;
      host.style.display = 'flex'; host.style.opacity = Math.min(a, out); host.style.transform = `translateY(${(1 - a) * 14}px)`;
    } else host.style.display = 'none';
  }
  return { render, texts: () => [] };
}
