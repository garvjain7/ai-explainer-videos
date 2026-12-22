p='src/main.js'; s=open(p,encoding='utf-8').read(); new=open('tools/scenes_v2.js',encoding='utf-8').read()
i=s.index('// ---------------- S2 '); j=s.index('// ---------------- the product'); m=s.index('// ---------------- S10 ')
device_block=s[j:s.index('function s5(t)',j)]
s=s[:i]+device_block+new+s[m:]
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
# hook: startup activity rises inside UP
r("""  drawIndia(cam, out(clamp((t + .15) / 1.0)));""","""  const zt = drawIndia(cam, out(clamp((t + .15) / 1.0)));
  CITIES.slice(0, 8).forEach(([n, x, y], i) => {
    const a = ease(t, .55 + i * .13, .3, out); if (a <= 0) return;
    const p = cam.P(x, y, zt), r2 = (i === 0 ? 34 : 24) * a, cy = p[1] - 46 * a;
    g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], cy); g.stroke();
    g.fillStyle = C.ink; g.beginPath(); g.arc(p[0], cy - r2, r2, 0, 7); g.fill();
    g.save(); g.translate(p[0], cy - r2); g.scale(r2 / 24, r2 / 24); g.strokeStyle = C.paper; g.fillStyle = C.paper; g.lineWidth = 3;
    if (i % 4 === 0) { g.strokeRect(-7, -12, 14, 24); g.fillRect(-3, 7, 6, 2); }
    else if (i % 4 === 1) { g.beginPath(); g.arc(0, -3, 7, 0, 7); g.stroke(); g.fillRect(-4, 6, 8, 6); }
    else if (i % 4 === 2) { g.fillRect(-11, 2, 6, 9); g.fillRect(-3, -4, 6, 15); g.fillRect(5, -11, 6, 22); }
    else { g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke(); for (let j = 0; j < 6; j++) { g.rotate(Math.PI / 3); g.fillRect(-2, -13, 4, 5); } }
    g.restore();
    if (i === 0 && t > 1.2) tag(g, 'AAPKA STARTUP?', p[0] + 44, cy - 56, { size: 28, bg: C.ink, color: C.paper, k: ease(t, 1.2, .25) });
  });""")
a=s.index('const SCENES = '); b=s.index('const TD = ')
s=s[:a]+"const SCENES = [[0, s1, false], [2.2, s2, false, 'iris'], [6.45, s3, false, 'wipeUp'], [11.28, s4, false, 'wipeLeft'], [14.22, s5, false, 'wipeUp'], [16.7, s6, false, 'wipeLeft'], [20.38, s7, true, 'cut'], [25.88, s8, false, 'wipeUp'], [33.68, s9, false, 'iris'], [36.93, s10, false, 'wipeUp']];\n"+s[b:]
r("[['+91 72400 22271', 38.3], ['connect@elbowgrease.in', 38.5], ['www.elbowgrease.in', 38.7]]","[['+91 72400 22271', 37.55], ['connect@elbowgrease.in', 37.7], ['www.elbowgrease.in', 37.85]]")
a=s.index("[2.2, 6.45, 11.4"); b=s.index("EV.sort(")
s=s[:a]+"""[2.2, 6.45, 11.28, 14.22, 16.7, 25.88, 33.68, 36.93].forEach(t => ev(t - .04, 'whoosh', { d: .45 }));
ev(.02, 'rise'); ev(.3, 'snap'); [.55, .81, 1.07, 1.33].forEach((t, i) => ev(t, 'ping', { i })); ev(2.6, 'slam'); ev(4.0, 'thunk'); ev(5.55, 'slice'); ev(5.72, 'fall'); ev(5.9, 'lift');
ev(6.62, 'snap'); ev(6.85, 'snap'); ev(7.25, 'snap'); ev(8.6, 'paper'); [9.3, 9.65, 10.0].forEach((t, i) => ev(t, 'check', { i }));
ev(11.42, 'stamp'); for (let q = 0; q < 8; q++) ev(11.85 + q * .24, 'coin', { i: q });
ev(14.62, 'snap'); ev(15.45, 'power'); ev(16.02, 'thunk');
ev(17.2, 'snap'); [17.95, 18.75, 19.6].forEach((t, i) => ev(t, 'check', { i: i + 2 })); ev(19.12, 'thunk'); ev(19.65, 'power');
ev(20.34, 'slice'); ev(20.58, 'stamp'); ev(21.95, 'thunk'); ev(22.3, 'lift'); ev(23.2, 'snap'); [23.8, 24.35, 24.95].forEach((t, i) => ev(t, 'tick', { i }));
ev(27.3, 'whoosh', { d: .35 }); [27.72, 27.96, 28.2, 28.44, 28.68].forEach((t, i) => ev(t, 'tick', { i })); ev(29.05, 'whoosh', { d: .35 }); [29.4, 29.6, 29.8].forEach((t, i) => ev(t, 'snap', { i }));
ev(30.45, 'whoosh', { d: .4 }); ev(31.3, 'paper'); [31.75, 31.95, 32.15, 32.35, 32.55].forEach(t => ev(t, 'paper')); ev(32.8, 'stamp');
ev(34.1, 'ping', { i: 1 }); ev(35.0, 'ping', { i: 3 }); ev(36.05, 'power'); ev(37.0, 'brand'); ev(39.47, 'thunk'); ev(40.5, 'brand');
"""+s[b:]
open(p,'w',encoding='utf-8',newline='\n').write(s)
