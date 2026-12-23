export function buildEV() {
  const ev = [], add = (t, type, o = {}) => ev.push({ t, type, ...o });
  const many = (type, ts, o = {}) => ts.forEach((t, i) => add(t, type, { i, ...o }));
  // scene 1
  add(0.0, 'thunk'); add(0.1, 'clack'); add(1.88, 'thunk'); many('clack', [1.98, 2.34]); many('tss', [2.4, 2.6, 2.8], { d: .35 }); add(3.88, 'clack'); add(3.9, 'whoosh', { d: .6 }); add(4.4, 'tss', { d: .8 }); many('clack', [5.0, 5.26]);
  add(6.62, 'thunk'); add(6.68, 'hit'); add(7.5, 'rise', { d: .26 }); add(7.9, 'impact'); many('clack', [8.34, 8.6, 8.98]); add(9.6, 'whoosh', { d: .5 }); add(9.9, 'thunk'); many('clack', [10.0, 10.4]); add(9.2, 'tss', { d: .8 });
  add(11.3, 'thunk'); add(11.56, 'clack'); add(12.4, 'slap');
  // scene 2
  add(13.0, 'impact'); many('clack', [13.04, 13.56, 14.18]); for (let k = 0; k < 14; k++) add(13.3 + k * .07, 'tick', { i: k % 6 }); for (let k = 0; k < 12; k++) add(14.9 + k * .05, 'tick', { i: 2 + k % 4 });
  add(16.1, 'tss', { d: 1.5 }); many('clack', [16.18, 16.68, 17.16]); [16.3, 16.5, 16.7, 16.85, 17.0, 17.2, 17.3, 17.4].forEach(t => add(t, 'snick')); many('clack', [17.86, 18.34]); add(17.9, 'glide', { d: 1.0 });
  add(19.1, 'impact', { big: 1 }); add(19.12, 'bling'); add(19.46, 'clack'); add(19.9, 'clack'); add(20.4, 'tss', { d: .5 }); add(20.66, 'clack'); add(21.2, 'slap');
  // scene 4
  add(21.62, 'clack'); add(21.94, 'clack'); add(22.5, 'thunk'); add(22.7, 'clack'); for (let k = 0; k < 24; k++) add(22.9 + k * .02, 'tick', { i: k % 5 }); add(22.84, 'thunk'); add(23.3, 'buzz'); add(23.46, 'clack'); add(23.62, 'thunk'); add(23.96, 'clack'); add(23.9, 'tss', { d: .7 });
  add(24.82, 'thunk'); add(24.84, 'clack'); add(25.0, 'rise', { d: .9 }); add(26.1, 'thunk'); add(25.95, 'tss', { d: 1.0 }); add(26.95, 'whoosh', { d: 1.2 }); add(27.06, 'clack'); add(27.98, 'clack'); add(28.0, 'tss', { d: .5 }); add(28.4, 'slap');
  // scene 5
  many('clack', [29.4, 30.28, 30.66]); add(31.56, 'snick'); add(31.7, 'thunk'); add(31.86, 'thunk'); add(32.1, 'tss', { d: .35 }); many('clack', [32.58, 33.02, 33.34]); many('clack', [33.2, 33.36, 33.52, 33.68, 33.84]); add(34.0, 'thunk'); add(34.52, 'clack');
  for (let k = 0; k < 11; k++) add(34.7 + k * .12, 'tick', { i: k % 6 }); add(35.7, 'slap');
  // scene 6
  add(36.26, 'brand'); add(37.88, 'thunk'); add(38.18, 'tss', { d: .5 }); add(38.7, 'stamp'); add(39.14, 'thunk'); for (let i = 0; i < 6; i++) add(39.45 + i * .035, 'clack', { i }); many('tss', [40.58, 40.7, 40.84, 40.96], { d: .22 }); add(41.0, 'stamp'); add(41.3, 'whoosh', { d: .3 });
  many('clack', [41.74, 42.04, 42.34]); [41.9, 42.2, 42.5].forEach(t => add(t, 'tss', { d: .2 })); add(42.68, 'clack'); [42.72, 43.2, 43.7, 44.3].forEach((t, i) => add(t, 'ping', { i })); add(43.62, 'thunk'); add(44.52, 'clack'); add(45.08, 'clack'); add(45.3, 'bling'); add(46.0, 'slap');
  // scene 7
  add(46.5, 'impact'); many('clack', [46.58, 47.56, 47.9, 48.2]); many('tick', [48.9, 49.04, 49.18]); add(49.7, 'thunk'); add(50.06, 'clack'); many('key', [50.92, 51.04, 51.16, 51.28, 51.4]);
  return ev;
}
